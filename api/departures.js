// Live-Abfahrten (OVapi, Echtzeit des niederländischen ÖV, gratis).
// GET /api/departures?q=Transformatorweg  -> nächste Abfahrten an allen Halten mit diesem Namen in Amsterdam
// GET /api/departures?list=1&s=lei         -> Haltestellennamen für die Suche
// OVapi wird über http aufgerufen (das https-Zertifikat von v0.ovapi.nl passt nicht zum Namen).

const BASE = 'http://v0.ovapi.nl';
const R_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const R_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

async function redis(cmds) {
  if (!R_URL) return null;
  try {
    const r = await fetch(R_URL.replace(/\/$/, '') + '/pipeline', { method: 'POST', headers: { Authorization: 'Bearer ' + R_TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify(cmds) });
    return r.ok ? (await r.json()).map((x) => x.result) : null;
  } catch (e) { return null; }
}
function send(res, obj, maxAge) {
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=' + (maxAge || 20));
  res.end(JSON.stringify(obj));
}
async function getJson(path, ms) {
  const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), ms || 9000);
  try { const r = await fetch(BASE + path, { signal: ctrl.signal, headers: { 'User-Agent': 'amsti-crew-guide/1.0', Accept: 'application/json' } }); if (!r.ok) throw new Error('OVapi ' + r.status); return await r.json(); }
  finally { clearTimeout(t); }
}
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

// Index aller Halte in/um Amsterdam: Name -> { sa: [Haltestellenbereich-Codes], tp: [Haltepunkt-Codes] }, 7 Tage in Upstash.
// Quelle 1: /stopareacode (z. B. Centraal). Quelle 2: Haltepunkte aus OpenStreetMap, weil OVapi
// viele GVB-Halte (Isolatorweg, Transformatorweg …) nicht als Haltestellenbereich führt.
const inBox = (lat, lng) => lat > 52.27 && lat < 52.44 && lng > 4.72 && lng < 5.08;
async function index() {
  const c = await redis([['GET', 'ams:ovidx10']]);
  if (c && c[0]) return JSON.parse(c[0]);
  const idx = {};
  const add = (name, kind, code) => { const e = (idx[name] = idx[name] || { sa: [], tp: [] }); if (!e[kind].includes(code)) e[kind].push(code); };
  const all = await getJson('/stopareacode', 25000);
  for (const [code, v] of Object.entries(all || {})) {
    if (!v || !v.TimingPointName) continue;
    if (!inBox(parseFloat(v.Latitude), parseFloat(v.Longitude)) && !/amsterdam/i.test(v.TimingPointTown || '')) continue;
    add(v.TimingPointName, 'sa', code);
  }
  let osm = 0; let osmErr = '';
  // Quelle 2: Haltepunkte aus OpenStreetMap (ref:IFOPT NL:Q:<Code> = OVapi-TimingPointCode)
  let failed = 0;
  const tile = async (s0, w0, n0, e0) => {
    const ck = 'ams:ovt:' + [s0, w0].join(':');
    const c = await redis([['GET', ck]]); if (c && c[0]) return JSON.parse(c[0]);
    const q = '[out:json][timeout:25];node["ref:IFOPT"](' + [s0, w0, n0, e0].join(',') + ');out tags;';
    for (let k = 0; k < 2; k++) {
      try {
        const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 28000);
        const r = await fetch('https://maps.mail.ru/osm/tools/overpass/api/interpreter', { method: 'POST', signal: ctrl.signal, body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'amsti-crew-guide/1.0' } });
        clearTimeout(t);
        const txt = await r.text(); if (txt[0] !== '{') throw new Error(txt.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120));
        const els = (JSON.parse(txt).elements || []).map((x) => ({ tags: { name: (x.tags || {}).name, 'ref:IFOPT': (x.tags || {})['ref:IFOPT'] } }));
        await redis([['SET', ck, JSON.stringify(els), 'EX', String(21 * 86400)]]);
        return els;
      } catch (e) { osmErr = String(e.message || e).slice(0, 160); }
    }
    failed++;
    return [];
  };
  try {
    const T = [];
    const la = [52.27, 52.33, 52.385, 52.44]; const lo = [4.72, 4.84, 4.95, 5.08];
    for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) T.push(tile(la[i], lo[k], la[i + 1], lo[k + 1]));
    const els = [].concat(...(await Promise.all(T))); osm = els.length;
    for (const e of els) {
      const tg = e.tags || {}; const name = (tg.name || '').replace(/^Amsterdam,\s*/, '').trim(); if (!name) continue;
      String(tg['ref:IFOPT']).split(';').forEach((x) => { const m = x.trim().match(/^NL:Q:(\d+)$/); if (m) add(name, 'tp', m[1]); });
    }
  } catch (e) { osmErr = String(e.message || e).slice(0, 220); }
  // ohne OSM-Daten nur kurz cachen, damit der nächste Aufruf es nochmal versucht
  await redis([['SET', 'ams:ovidx10', JSON.stringify(idx), 'EX', String(osm && !failed ? 7 * 86400 : 120)]]);
  idx._osm = { n: osm, failed, err: osmErr };
  return idx;
}

module.exports = async function handler(req, res) {
  const p = new URL(req.url, 'http://x').searchParams;
  try {
    const idx = await index();
    if (p.get('list')) {
      const s = norm(p.get('s'));
      const names = Object.keys(idx).filter((n) => n !== '_osm' && (!s || norm(n).includes(s))).sort((a, b) => (norm(a).startsWith(s) ? 0 : 1) - (norm(b).startsWith(s) ? 0 : 1) || a.localeCompare(b)).slice(0, 15);
      return send(res, idx._osm ? { names, osm: idx._osm } : { names }, idx._osm ? 5 : 86400);
    }
    const q = String(p.get('q') || '').slice(0, 80);
    const nq = norm(q);
    const bare = (n) => norm(n).replace(/^amsterdam /, '');
    const keys = Object.keys(idx).filter((n) => n !== '_osm');
    const name = keys.find((n) => norm(n) === nq) || keys.find((n) => bare(n) === nq) || keys.find((n) => bare(n).startsWith(nq)) || keys.find((n) => norm(n).includes(nq));
    if (!name) return send(res, { error: 'Haltestelle nicht gefunden', q }, 300);
    const ent = idx[name];
    const calls = [];
    if (ent.sa.length) calls.push(getJson('/stopareacode/' + ent.sa.slice(0, 8).map(encodeURIComponent).join(','), 9000).catch(() => null));
    if (ent.tp.length) calls.push(getJson('/tpc/' + ent.tp.slice(0, 16).map(encodeURIComponent).join(','), 9000).catch(() => null));
    const results = await Promise.all(calls);
    const out = [];
    const walk = (o) => {
      if (!o || typeof o !== 'object') return;
      if (o.Passes && typeof o.Passes === 'object') {
        for (const ps of Object.values(o.Passes)) {
          if (!ps || ps.TripStopStatus === 'PASSED' || ps.TripStopStatus === 'ARRIVED') continue;
          const exp = ps.ExpectedDepartureTime || ps.TargetDepartureTime; const plan = ps.TargetDepartureTime || exp;
          if (!exp) continue;
          out.push({ line: ps.LinePublicNumber || '', type: ps.TransportType || '', to: ps.DestinationName50 || '', exp, plan, cancel: ps.TripStopStatus === 'CANCEL', live: ps.TripStopStatus === 'DRIVING' });
        }
        return;
      }
      for (const v of Object.values(o)) walk(v);
    };
    results.forEach(walk);
    // Duplikate (gleiche Fahrt an mehreren Masten) entfernen, nach Zeit sortieren
    const seen = new Set();
    const list = out.sort((a, b) => a.exp.localeCompare(b.exp)).filter((x) => { const k = x.line + x.to + x.exp; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 14);
    return send(res, { name, fetched: new Date().toISOString(), departures: list }, 20);
  } catch (e) {
    return send(res, { error: String(e.message || e).slice(0, 120) }, 15);
  }
};
