// Gemeinsamer Speicher für den Crew-Guide (Vercel Serverless Function).
// GET  /api/state            -> alle Einträge
// POST /api/state {op, ...}  -> Eintrag speichern/löschen (Header x-crew-pin nötig)
//
// Speicher: Upstash Redis (über den Vercel Marketplace). Benötigte Env-Variablen
// werden von der Integration automatisch gesetzt (KV_REST_API_URL / KV_REST_API_TOKEN
// oder UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN). Zusätzlich: CREW_PIN.

const SEEDS = require('./_seed.js');
const addsOf = (v) => (Array.isArray(SEEDS[v]) ? SEEDS[v] : SEEDS[v].add || []);
const patchOf = (v) => (Array.isArray(SEEDS[v]) ? {} : SEEDS[v].patch || {});
const removeOf = (v) => (Array.isArray(SEEDS[v]) ? [] : SEEDS[v].remove || []);
const ALL_SEED = (() => {
  const map = {};
  Object.keys(SEEDS).forEach((v) => {
    addsOf(v).forEach((i) => { map[i.id] = Object.assign({}, i); });
    removeOf(v).forEach((id) => { delete map[id]; });
    Object.entries(patchOf(v)).forEach(([id, p]) => { if (map[id]) Object.assign(map[id], p); });
  });
  return Object.values(map);
})();

const KEY = 'ams:items';
const SEEDKEY = 'ams:seeded'; // Version 1 (Altbestand), weitere Versionen: ams:seeded:<v>
const seedKey = (v) => (String(v) === '1' ? SEEDKEY : SEEDKEY + ':' + v);
const TYPES = ['stop', 'food', 'shop', 'club', 'check', 'comment', 'vote', 'member', 'budget', 'setting', 'info', 'area', 'cuisine', 'adult', 'meet', 'loc', 'photo', 'poll', 'pollvote', 'pack', 'packmark', 'voice'];
const ID_RE = /^[A-Za-z0-9_-]{1,120}$/;

const R_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const R_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const USE_MEMORY = !R_URL && process.env.ALLOW_MEMORY === '1'; // nur für lokale Tests

const mem = globalThis.__amsMem || (globalThis.__amsMem = { items: null, seededAll: false });

async function redis(cmds) {
  const r = await fetch(R_URL.replace(/\/$/, '') + '/pipeline', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + R_TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmds)
  });
  if (!r.ok) throw new Error('Redis antwortet mit ' + r.status);
  const out = await r.json();
  return out.map((x) => {
    if (x.error) throw new Error(x.error);
    return x.result;
  });
}

async function ensureSeeds() {
  // Jede Seed-Version genau einmal schreiben; HSETNX überschreibt nie bestehende Einträge.
  if (mem.seededAll) return;
  const versions = Object.keys(SEEDS);
  const flags = await redis(versions.map((v) => ['SET', seedKey(v), '1', 'NX']));
  const cmds = [];
  const patches = [];
  const removes = [];
  versions.forEach((v, i) => {
    if (flags[i] !== 'OK') return;
    removeOf(v).forEach((id) => removes.push(id));
    addsOf(v).forEach((it) => cmds.push(['HSETNX', KEY, it.id, JSON.stringify(it)]));
    Object.entries(patchOf(v)).forEach(([id, p]) => patches.push([id, p]));
  });
  if (cmds.length) await redis(cmds);
  // Ersetzte Einträge in den Papierkorb legen (lassen sich 30 Tage zurückholen)
  if (removes.length) {
    const [vals] = await redis([['HMGET', KEY, ...removes]]);
    const mv = [];
    (vals || []).forEach((v, i) => { if (v) { try { mv.push(['HSET', 'ams:trash', removes[i], JSON.stringify({ item: JSON.parse(v), at: Date.now(), by: 'Plan-Update' })]); } catch (e) { /* kaputt */ } } });
    mv.push(['HDEL', KEY, ...removes]);
    await redis(mv);
  }
  if (patches.length) {
    const cur = await redis(patches.map(([id]) => ['HGET', KEY, id]));
    const sets = [];
    patches.forEach(([id, p], i) => {
      if (!cur[i]) return;
      let old; try { old = JSON.parse(cur[i]); } catch (e) { return; }
      if (old.updatedAt) return; // von der Crew bearbeitet: nicht anfassen
      sets.push(['HSET', KEY, id, JSON.stringify(Object.assign(old, p))]);
    });
    if (sets.length) await redis(sets);
  }
  mem.seededAll = true;
}

async function getAll() {
  if (USE_MEMORY) {
    if (!mem.items) mem.items = Object.fromEntries(ALL_SEED.map((i) => [i.id, i]));
    return Object.values(mem.items);
  }
  await ensureSeeds();
  const [flat] = await redis([['HGETALL', KEY]]);
  const list = [];
  for (let i = 1; i < (flat || []).length; i += 2) {
    try { list.push(JSON.parse(flat[i])); } catch (e) { /* kaputter Eintrag */ }
  }
  return list.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)); // feste Reihenfolge
}

async function put(item) {
  if (USE_MEMORY) { mem.items[item.id] = item; return; }
  await redis([['HSET', KEY, item.id, JSON.stringify(item)]]);
}

// Gelöschtes wandert 30 Tage in den Papierkorb (ausser Votes und Live-Standorte)
const TRASH = 'ams:trash';
const NO_TRASH = ['vote', 'loc', 'pollvote', 'packmark'];
async function del(ids, by) {
  if (USE_MEMORY) {
    mem.trash = mem.trash || {};
    ids.forEach((id) => { const it = mem.items[id]; if (it && !NO_TRASH.includes(it.type)) mem.trash[id] = { item: it, at: Date.now(), by: by || '' }; delete mem.items[id]; });
    return;
  }
  const [vals] = await redis([['HMGET', KEY, ...ids]]);
  const cmds = [];
  (vals || []).forEach((v, i) => {
    if (!v) return; let it; try { it = JSON.parse(v); } catch (e) { return; }
    if (NO_TRASH.includes(it.type)) return;
    cmds.push(['HSET', TRASH, ids[i], JSON.stringify({ item: it, at: Date.now(), by: by || '' })]);
  });
  cmds.push(['HDEL', KEY, ...ids]);
  await redis(cmds);
}
async function trashList() {
  if (USE_MEMORY) return Object.values(mem.trash || {});
  const [flat] = await redis([['HGETALL', TRASH]]);
  const out = []; const old = []; const limit = Date.now() - 30 * 86400000;
  for (let i = 0; i < (flat || []).length; i += 2) { try { const e = JSON.parse(flat[i + 1]); if (e.at < limit) old.push(flat[i]); else out.push(e); } catch (e) { /* kaputt */ } }
  if (old.length) {
    // Fotos und Sprachnachrichten: auch die Dateien endgültig löschen
    const media = old.flatMap((id) => (/^ph_/.test(id) ? ['ams:phf:' + id, 'ams:pht:' + id] : /^vo_/.test(id) ? ['ams:voa:' + id, 'ams:vom:' + id] : []));
    await redis([['HDEL', TRASH, ...old], ...(media.length ? [['DEL', ...media]] : [])]);
  }
  return out.sort((a, b) => b.at - a.at);
}
async function restore(ids) {
  if (USE_MEMORY) { ids.forEach((id) => { const e = (mem.trash || {})[id]; if (e) { mem.items[id] = e.item; delete mem.trash[id]; } }); return; }
  const [vals] = await redis([['HMGET', TRASH, ...ids]]);
  const cmds = [];
  (vals || []).forEach((v, i) => { if (!v) return; try { const e = JSON.parse(v); cmds.push(['HSET', KEY, ids[i], JSON.stringify(e.item)]); } catch (e) { /* kaputt */ } });
  if (cmds.length) { cmds.push(['HDEL', TRASH, ...ids]); await redis(cmds); }
}

async function reset() {
  if (USE_MEMORY) { mem.items = null; return; }
  await redis([['DEL', KEY, ...Object.keys(SEEDS).map(seedKey)]]);
  mem.seededAll = false;
}

function clean(item) {
  if (!item || typeof item !== 'object') return null;
  if (!ID_RE.test(String(item.id || ''))) return null;
  if (!TYPES.includes(item.type)) return null;
  const out = {};
  for (const [k, v] of Object.entries(item)) {
    if (!/^[A-Za-z]{1,20}$/.test(k)) continue;
    if (typeof v === 'string') out[k] = v.slice(0, 1500);
    if (k === 'img' && typeof v === 'string' && v && !/^https:\/\//.test(v) && !/^\/?images\/[\w.-]+$/.test(v)) delete out[k];
    if (k === 'imgLink' && typeof v === 'string' && v && !/^https:\/\//.test(v)) delete out[k];
    if (k === 'web' && typeof v === 'string' && v && !/^https?:\/\/\S+$/.test(v)) delete out[k];
    else if (typeof v === 'number' && Number.isFinite(v)) out[k] = v;
    else if (typeof v === 'boolean') out[k] = v;
  }
  out.updatedAt = Date.now();
  if (JSON.stringify(out).length > 6000) return null;
  return out;
}

function send(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(data));
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') return JSON.parse(req.body || '{}');
  const chunks = [];
  for await (const c of req) chunks.push(c);
  return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
}

module.exports = async function handler(req, res) {
  if (!R_URL && !USE_MEMORY) {
    return send(res, 503, { error: 'Speicher nicht verbunden: Upstash Redis in Vercel unter Storage hinzufügen und neu deployen.' });
  }
  try {
    if (req.method === 'GET') {
      if (new URL(req.url, 'http://x').searchParams.get('trash')) return send(res, 200, { trash: await trashList() });
      const items = await getAll();
      return send(res, 200, { items, storage: USE_MEMORY ? 'memory' : 'redis', pinSet: !!process.env.CREW_PIN });
    }
    if (req.method !== 'POST') return send(res, 405, { error: 'Methode nicht erlaubt' });

    const pin = process.env.CREW_PIN;
    if (!pin) return send(res, 503, { error: 'CREW_PIN ist in Vercel nicht gesetzt.' });
    if (String(req.headers['x-crew-pin'] || '') !== pin) return send(res, 401, { error: 'PIN falsch' });

    const body = await readBody(req);
    if (body.op === 'put') {
      const item = clean(body.item);
      if (!item) return send(res, 400, { error: 'Ungültiger Eintrag' });
      await put(item);
      return send(res, 200, { ok: true, item });
    }
    if (body.op === 'del') {
      const ids = (Array.isArray(body.ids) ? body.ids : [body.id]).filter((id) => ID_RE.test(String(id || ''))).slice(0, 200);
      if (!ids.length) return send(res, 400, { error: 'Keine ID' });
      await del(ids, String(body.by || '').slice(0, 30));
      return send(res, 200, { ok: true });
    }
    if (body.op === 'restore') {
      const ids = (Array.isArray(body.ids) ? body.ids : []).filter((id) => ID_RE.test(String(id || ''))).slice(0, 200);
      if (!ids.length) return send(res, 400, { error: 'Keine ID' });
      await restore(ids);
      return send(res, 200, { ok: true });
    }
    if (body.op === 'reset') {
      await reset();
      return send(res, 200, { ok: true });
    }
    return send(res, 400, { error: 'Unbekannte Aktion' });
  } catch (e) {
    return send(res, 500, { error: 'Serverfehler: ' + e.message });
  }
};
