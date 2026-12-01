// ÖV-Verbindung zwischen zwei Stopps (Google Routes API, Modus TRANSIT).
// GET /api/route?o=lat,lng&d=lat,lng&t=2026-12-04T17:00:00&by=arrive|depart
// Zeit t ist Amsterdamer Ortszeit. Braucht GOOGLE_PLACES_KEY mit freigeschalteter «Routes API».

const KEY = process.env.GOOGLE_PLACES_KEY;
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
  res.setHeader('Cache-Control', 'public, s-maxage=' + (maxAge || 600));
  res.end(JSON.stringify(obj));
}
const ll = (v) => { const m = String(v || '').match(/^(-?\d{1,2}\.\d{2,7}),(-?\d{1,3}\.\d{2,7})$/); return m ? { latitude: +m[1], longitude: +m[2] } : null; };
const mins = (d) => Math.round(parseInt(String(d || '0s'), 10) / 60);

// Amsterdam im Dezember = UTC+1 (Winterzeit)
function toUtc(local) {
  const m = String(local || '').match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4] - 1, +m[5]));
  return d.toISOString();
}

module.exports = async function handler(req, res) {
  const p = new URL(req.url, 'http://x').searchParams;
  if (!KEY) return send(res, { disabled: true }, 300);
  const o = ll(p.get('o')); const d = ll(p.get('d')); const t = toUtc(p.get('t')); const by = p.get('by') === 'depart' ? 'depart' : 'arrive'; const alt = p.get('alt') === '1';
  if (!o || !d || !t) return send(res, { error: 'Parameter fehlen' }, 300);
  if (new Date(t).getTime() < Date.now() - 3600000) return send(res, { error: 'Zeit liegt in der Vergangenheit' }, 3600);

  const ck = 'ams:rt:' + [p.get('o'), p.get('d'), p.get('t'), by, alt ? 'alt' : ''].join('|');
  const cached = await redis([['GET', ck]]);
  if (cached && cached[0]) return send(res, JSON.parse(cached[0]), 3600);

  const body = { origin: { location: { latLng: o } }, destination: { location: { latLng: d } }, travelMode: 'TRANSIT', languageCode: 'de', units: 'METRIC', computeAlternativeRoutes: alt };
  if (by === 'arrive') body.arrivalTime = t; else body.departureTime = t;
  try {
    const r = await fetch('https://routes.googleapis.com/directions/v2:computeRoutes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': KEY, 'X-Goog-FieldMask': 'routes.duration,routes.distanceMeters,routes.legs.steps.travelMode,routes.legs.steps.staticDuration,routes.legs.steps.distanceMeters,routes.legs.steps.transitDetails' + (alt ? ',routes.legs.steps.polyline.encodedPolyline' : '') },
      body: JSON.stringify(body)
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) {
      const msg = ((j.error && j.error.message) || '').slice(0, 200);
      return send(res, { error: 'Google ' + r.status, notEnabled: r.status === 403 && /routes/i.test(msg), msg }, 300);
    }
    const routes = j.routes || [];
    if (!routes.length) { const none = { none: true }; await redis([['SET', ck, JSON.stringify(none), 'EX', '86400']]); return send(res, none, 3600); }
    const conv = (route) => {
      const steps = [];
      for (const st of (route.legs && route.legs[0] && route.legs[0].steps) || []) {
        const pl = alt && st.polyline ? st.polyline.encodedPolyline || '' : '';
        if (st.travelMode === 'TRANSIT' && st.transitDetails) {
          const td = st.transitDetails; const line = td.transitLine || {}; const sd = td.stopDetails || {}; const lv = td.localizedValues || {};
          steps.push({ m: 'T', line: line.nameShort || line.name || '', vehicle: (line.vehicle && line.vehicle.name && line.vehicle.name.text) || '', type: (line.vehicle && line.vehicle.type) || '', color: line.color || '', text: line.textColor || '', head: td.headsign || '', from: (sd.departureStop && sd.departureStop.name) || '', to: (sd.arrivalStop && sd.arrivalStop.name) || '', dep: (lv.departureTime && lv.departureTime.time && lv.departureTime.time.text) || '', arr: (lv.arrivalTime && lv.arrivalTime.time && lv.arrivalTime.time.text) || '', stops: td.stopCount || 0, min: mins(st.staticDuration), pl: pl ? [pl] : [] });
        } else {
          const last = steps[steps.length - 1];
          if (last && last.m === 'W') { last.min += mins(st.staticDuration); last.m_ = (last.m_ || 0) + (st.distanceMeters || 0); if (pl) last.pl.push(pl); }
          else steps.push({ m: 'W', min: mins(st.staticDuration), m_: st.distanceMeters || 0, pl: pl ? [pl] : [] });
        }
      }
      return { min: mins(route.duration), dist: route.distanceMeters || 0, steps: steps.filter((x) => x.m === 'T' || x.min > 0) };
    };
    const out = alt ? { routes: routes.slice(0, 3).map(conv) } : conv(routes[0]);
    await redis([['SET', ck, JSON.stringify(out), 'EX', String(2 * 86400)]]);
    return send(res, out, 3600);
  } catch (e) {
    return send(res, { error: String(e.message || e).slice(0, 100) }, 300);
  }
};
