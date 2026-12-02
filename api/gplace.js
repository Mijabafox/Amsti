// Google-Bewertung + Foto für einen Spot (Google Places API, New).
// GET /api/gplace?q=Name, Adresse&lat=..&lng=..
// Braucht die Vercel-Variable GOOGLE_PLACES_KEY. Ergebnisse 7 Tage in Upstash, damit es im Gratis-Kontingent bleibt.

const KEY = process.env.GOOGLE_PLACES_KEY;
const R_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const R_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const TTL = 7 * 86400;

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
  res.setHeader('Cache-Control', 'public, s-maxage=' + (maxAge || 3600));
  res.end(JSON.stringify(obj));
}

module.exports = async function handler(req, res) {
  const p = new URL(req.url, 'http://x').searchParams;
  const q = String(p.get('q') || '').trim().slice(0, 160);
  const lat = parseFloat(p.get('lat')); const lng = parseFloat(p.get('lng'));
  if (!KEY) return send(res, { disabled: true }, 300);
  if (q.length < 3) return send(res, { error: 'q fehlt' }, 300);

  const ck = 'ams:gp2:' + q.toLowerCase();
  const cached = await redis([['GET', ck]]);
  if (cached && cached[0]) return send(res, JSON.parse(cached[0]), 86400);

  const body = { textQuery: /amsterdam/i.test(q) ? q : q + ', Amsterdam', languageCode: 'de', maxResultCount: 1 };
  const center = Number.isFinite(lat) && Number.isFinite(lng) ? { latitude: lat, longitude: lng } : { latitude: 52.372, longitude: 4.893 };
  body.locationBias = { circle: { center, radius: Number.isFinite(lat) ? 400 : 12000 } };
  try {
    const r = await fetch('https://places.googleapis.com/v1/places:searchText', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': KEY, 'X-Goog-FieldMask': 'places.id,places.displayName,places.rating,places.userRatingCount,places.googleMapsUri,places.websiteUri,places.photos.name,places.photos.authorAttributions,places.regularOpeningHours.periods,places.regularOpeningHours.weekdayDescriptions' },
      body: JSON.stringify(body)
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return send(res, { error: 'Google ' + r.status + ': ' + ((j.error && j.error.message) || '').slice(0, 160) }, 300);
    const pl = (j.places || [])[0];
    const out = pl ? {
      name: (pl.displayName && pl.displayName.text) || '',
      rating: pl.rating || null, count: pl.userRatingCount || 0,
      maps: pl.googleMapsUri || '', web: pl.websiteUri || '',
      photo: (pl.photos && pl.photos[0] && pl.photos[0].name) || '',
      photoBy: (pl.photos && pl.photos[0] && pl.photos[0].authorAttributions && pl.photos[0].authorAttributions[0] && pl.photos[0].authorAttributions[0].displayName) || '',
      // Öffnungszeiten kompakt: [[TagAuf, StundeAuf, MinAuf, TagZu, StundeZu, MinZu], ...] (Tag 0 = Sonntag)
      hours: ((pl.regularOpeningHours && pl.regularOpeningHours.periods) || []).map((x) => [x.open && x.open.day, x.open && x.open.hour, x.open && x.open.minute, x.close ? x.close.day : null, x.close ? x.close.hour : null, x.close ? x.close.minute : null]),
      hoursText: (pl.regularOpeningHours && pl.regularOpeningHours.weekdayDescriptions) || []
    } : { none: true };
    await redis([['SET', ck, JSON.stringify(out), 'EX', String(TTL)]]);
    return send(res, out, 86400);
  } catch (e) {
    return send(res, { error: String(e.message || e).slice(0, 100) }, 300);
  }
};
