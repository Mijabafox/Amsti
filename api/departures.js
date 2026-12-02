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

// Index aller Haltestellenbereiche in Amsterdam: Name -> [Codes], 7 Tage in Upstash
async function index() {
  const c = await redis([['GET', 'ams:ovidx2']]);
  if (c && c[0]) return JSON.parse(c[0]);
  const all = await getJson('/stopareacode', 25000);
  const idx = {};
  for (const [code, v] of Object.entries(all || {})) {
    if (!v) continue;
    const lat = parseFloat(v.Latitude); const lng = parseFloat(v.Longitude);
    const inBox = lat > 52.27 && lat < 52.44 && lng > 4.72 && lng < 5.08;
    if (!inBox && !/amsterdam/i.test(v.TimingPointTown || '')) continue;
    const name = v.TimingPointName || ''; if (!name) continue;
    (idx[name] = idx[name] || []).push(code);
  }
  await redis([['SET', 'ams:ovidx2', JSON.stringify(idx), 'EX', String(7 * 86400)]]);
  return idx;
}

module.exports = async function handler(req, res) {
  const p = new URL(req.url, 'http://x').searchParams;
  try {
    if (p.get('raw')) { // Diagnose: Rohdaten zu einem Namen (vorübergehend)
      const all = await getJson(p.get('src') === 'tpc' ? '/tpc' : '/stopareacode', 25000); const r = norm(p.get('raw'));
      const ent = Object.entries(all || {}); return send(res, { total: ent.length, sample: ent.slice(0, 2), hits: ent.filter(([k, v]) => norm(k + ' ' + JSON.stringify(v)).includes(r)).slice(0, 8) }, 60);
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
    const codes = idx[name].slice(0, 8);
    const data = await getJson('/stopareacode/' + codes.map(encodeURIComponent).join(','), 9000);
    const out = [];
    for (const area of Object.values(data || {})) {
      for (const tp of Object.values(area || {})) {
        for (const ps of Object.values((tp && tp.Passes) || {})) {
          if (!ps || ps.TripStopStatus === 'PASSED' || ps.TripStopStatus === 'ARRIVED') continue;
          const exp = ps.ExpectedDepartureTime || ps.TargetDepartureTime; const plan = ps.TargetDepartureTime || exp;
          if (!exp) continue;
          out.push({ line: ps.LinePublicNumber || '', type: ps.TransportType || '', to: ps.DestinationName50 || '', exp, plan, cancel: ps.TripStopStatus === 'CANCEL', live: ps.TripStopStatus === 'DRIVING' || ps.TripStopStatus === 'ARRIVED' });
        }
      }
    }
    // Duplikate (gleiche Fahrt an mehreren Masten) entfernen, nach Zeit sortieren
    const seen = new Set();
    const list = out.sort((a, b) => a.exp.localeCompare(b.exp)).filter((x) => { const k = x.line + x.to + x.exp; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 14);
    return send(res, { name, fetched: new Date().toISOString(), departures: list }, 20);
  } catch (e) {
    return send(res, { error: String(e.message || e).slice(0, 120) }, 15);
  }
};
