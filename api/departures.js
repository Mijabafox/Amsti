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
// Quelle 1: /stopareacode (z. B. Centraal). Quelle 2: Haltepunkte aller GVB-Linien (/line), weil OVapi
// manche GVB-Halte (Isolatorweg, Transformatorweg …) nicht als Haltestellenbereich führt.
const inBox = (lat, lng) => lat > 52.27 && lat < 52.44 && lng > 4.72 && lng < 5.08;
function collectTp(obj, out) {
  if (!obj || typeof obj !== 'object') return;
  if (obj.TimingPointCode && obj.TimingPointName) { out.push(obj); return; }
  for (const v of Object.values(obj)) collectTp(v, out);
}
async function index() {
  const c = await redis([['GET', 'ams:ovidx5']]);
  if (c && c[0]) return JSON.parse(c[0]);
  const idx = {};
  const add = (name, kind, code) => { const e = (idx[name] = idx[name] || { sa: [], tp: [] }); if (!e[kind].includes(code)) e[kind].push(code); };
  const all = await getJson('/stopareacode', 25000);
  for (const [code, v] of Object.entries(all || {})) {
    if (!v || !v.TimingPointName) continue;
    if (!inBox(parseFloat(v.Latitude), parseFloat(v.Longitude)) && !/amsterdam/i.test(v.TimingPointTown || '')) continue;
    add(v.TimingPointName, 'sa', code);
  }
  try {
    const L = (await getJson('/line', 15000)) || {};
    const AMS = /(amsterdam|sloterdijk|centraal|isolator|westpoort|spaarndam|muiderpoort|amstel|ijburg|bijlmer|osdorp|geuzenveld|slotermeer|buikslot|leidseplein|noord|zuid|lelylaan|gein|gaasperplas|haarlemmermeer|westergas|houthaven|elandsgracht|dam\b|museumplein|zoo|nieuwmarkt)/i;
    const lines = Object.keys(L).filter((k) => { const v = L[k] || {}; if (v.TransportType === 'METRO' || v.TransportType === 'BOAT') return true; return (v.TransportType === 'TRAM' || v.TransportType === 'BUS') && AMS.test((v.LineName || '') + ' ' + (v.DestinationName50 || '')); });
    const batches = []; for (let i = 0; i < lines.length; i += 25) batches.push(lines.slice(i, i + 25));
    for (let i = 0; i < batches.length; i += 4) {
      const parts = await Promise.all(batches.slice(i, i + 4).map((b) => getJson('/line/' + b.map(encodeURIComponent).join(','), 15000).catch(() => null)));
      parts.forEach((part) => { const tps = []; collectTp(part, tps); tps.forEach((t) => { const lat = parseFloat(t.Latitude); const lng = parseFloat(t.Longitude); if (!Number.isFinite(lat) || !inBox(lat, lng)) return; add(t.TimingPointName, 'tp', String(t.TimingPointCode)); }); });
    }
  } catch (e) { /* ohne Linien-Halte weiter */ }
  await redis([['SET', 'ams:ovidx5', JSON.stringify(idx), 'EX', String(7 * 86400)]]);
  return idx;
}

module.exports = async function handler(req, res) {
  const p = new URL(req.url, 'http://x').searchParams;
  try {
    if (p.get('osm')) { // vorübergehend: OSM-Tags der Halte ums Hotel
      const q = '[out:json][timeout:20];(node(around:700,52.3869,4.8530)["highway"="bus_stop"];node(around:700,52.3869,4.8530)["public_transport"];node(around:900,52.3884,4.8459)["railway"];);out tags;';
      const r = await fetch('https://maps.mail.ru/osm/tools/overpass/api/interpreter', { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });
      const j = await r.json(); return send(res, (j.elements || []).map((e) => e.tags), 5);
    }
    if (p.get('diag')) { // vorübergehend
      const t0 = Date.now(); let L; try { L = await getJson('/line', 20000); } catch (e) { return send(res, { lineErr: e.message, ms: Date.now() - t0 }, 5); }
      const keys = Object.keys(L || {}); const gvb = keys.filter((k) => (L[k] || {}).TransportType === 'METRO');
      let one = null; try { one = await getJson('/tpc/' + (p.get('tpc') || '30002177'), 15000); } catch (e) { one = { err: e.message }; }
      const tps = []; collectTp(one, tps);
      return send(res, { ms: Date.now() - t0, lines: keys.length, gvb: gvb.length, sample: keys.slice(0, 2).map((k) => [k, L[k]]), gvbSample: gvb.slice(0, 5), oneKeys: Object.keys(one || {}), raw: JSON.stringify(one).slice(0, 1800), tps: tps.slice(0, 3) }, 5);
    }
    const idx = await index();
    if (p.get('list')) {
      const s = norm(p.get('s'));
      const names = Object.keys(idx).filter((n) => !s || norm(n).includes(s)).sort((a, b) => (norm(a).startsWith(s) ? 0 : 1) - (norm(b).startsWith(s) ? 0 : 1) || a.localeCompare(b)).slice(0, 15);
      return send(res, { names }, 86400);
    }
    const q = String(p.get('q') || '').slice(0, 80);
    const nq = norm(q);
    const bare = (n) => norm(n).replace(/^amsterdam /, '');
    const keys = Object.keys(idx);
    const name = keys.find((n) => norm(n) === nq) || keys.find((n) => bare(n) === nq) || keys.find((n) => bare(n).startsWith(nq)) || keys.find((n) => norm(n).includes(nq));
    if (!name) return send(res, { error: 'Haltestelle nicht gefunden', q }, 300);
    const ent = idx[name];
    const calls = [];
    if (ent.sa.length) calls.push(getJson('/stopareacode/' + ent.sa.slice(0, 8).map(encodeURIComponent).join(','), 9000).catch(() => null));
    if (ent.tp.length) calls.push(getJson('/tpc/' + ent.tp.slice(0, 12).map(encodeURIComponent).join(','), 9000).catch(() => null));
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
