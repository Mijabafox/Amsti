// Alle Restaurants / Nachtleben-Orte in Amsterdam aus OpenStreetMap (Overpass API).
// GET /api/places?group=food|night  -> kompakte Liste, von Vercel 24 h zwischengespeichert.
// Daten © OpenStreetMap-Mitwirkende, ODbL.

const MIRRORS = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];

const FILTERS = {
  food: 'nwr(area.d)["amenity"~"^(restaurant|fast_food)$"]["name"];',
  night: [
    'nwr(area.d)["amenity"~"^(nightclub|stripclub|brothel)$"]["name"];',
    'nwr(area.d)["shop"~"^(erotic|cannabis|smartshop|headshop)$"]["name"];',
    'nwr(area.d)["amenity"="cafe"]["cannabis"]["name"];',
    'nwr(area.d)["amenity"~"^(cafe|bar)$"]["name"~"[Cc]offee ?shop"];'
  ].join('')
};

function query(group, districts) {
  if (!districts) {
    return `[out:json][timeout:55];
area["name"="Amsterdam"]["admin_level"="8"]["boundary"="administrative"]->.d;
(${FILTERS[group]});
out center tags;`;
  }
  // Pro Stadtteil abfragen, damit jeder Ort seinem Stadtteil zugeordnet werden kann.
  return `[out:json][timeout:55];
area["name"="Amsterdam"]["admin_level"="8"]["boundary"="administrative"]->.a;
rel(area.a)["boundary"="administrative"]["admin_level"="9"];
map_to_area->.ds;
foreach.ds->.d(
  .d out tags;
  (${FILTERS[group]});
  out center tags;
);`;
}

function kindOf(t) {
  if (t.amenity === 'restaurant') return 'restaurant';
  if (t.amenity === 'fast_food') return 'imbiss';
  if (t.amenity === 'nightclub') return 'club';
  if (t.amenity === 'stripclub') return 'strip';
  if (t.amenity === 'brothel') return 'bordell';
  if (t.shop === 'erotic') return 'erotik';
  if (t.shop === 'smartshop' || t.shop === 'headshop') return 'smart';
  return 'coffeeshop';
}

function compact(elements) {
  const districts = []; let cur = -1; const seen = new Set(); const out = [];
  for (const e of elements) {
    if (e.type === 'area') { districts.push((e.tags && e.tags.name) || ''); cur = districts.length - 1; continue; }
    const key = e.type + e.id; if (seen.has(key)) continue; seen.add(key);
    const t = e.tags || {}; const lat = e.lat != null ? e.lat : e.center && e.center.lat; const lon = e.lon != null ? e.lon : e.center && e.center.lon;
    if (!t.name || lat == null) continue;
    const addr = [[t['addr:street'], t['addr:housenumber']].filter(Boolean).join(' '), t['addr:postcode']].filter(Boolean).join(', ');
    const web = (t.website || t['contact:website'] || '').trim();
    out.push([
      String(t.name).slice(0, 80), kindOf(t), String(t.cuisine || '').slice(0, 60),
      Math.round(lat * 1e5) / 1e5, Math.round(lon * 1e5) / 1e5,
      addr.slice(0, 80), String(t.opening_hours || '').slice(0, 120),
      /^https?:\/\//.test(web) ? web.slice(0, 200) : '', cur
    ]);
  }
  return { districts, items: out };
}

module.exports = async function handler(req, res) {
  const group = (req.query && req.query.group) || new URL(req.url, 'http://x').searchParams.get('group');
  if (!FILTERS[group]) { res.statusCode = 400; return res.end('{"error":"group fehlt"}'); }
  let lastErr = '';
  const tries = [];
  MIRRORS.forEach((u) => tries.push([u, true]));
  MIRRORS.forEach((u) => tries.push([u, false]));
  const deadline = Date.now() + 55000;
  for (const [url, withDistricts] of tries) {
    const left = deadline - Date.now(); if (left < 3000) break;
    try {
      const ctrl = new AbortController(); const timer = setTimeout(() => ctrl.abort(), Math.min(left, withDistricts ? 30000 : 25000));
      const r = await fetch(url, { method: 'POST', body: 'data=' + encodeURIComponent(query(group, withDistricts)), headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'amsti-crew-guide/1.0' }, signal: ctrl.signal });
      clearTimeout(timer);
      if (!r.ok) { lastErr = 'Overpass ' + r.status; continue; }
      const data = compact((await r.json()).elements || []);
      if (!data.items.length) { lastErr = 'leer'; continue; }
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Cache-Control', 'public, s-maxage=86400, stale-while-revalidate=604800');
      return res.end(JSON.stringify(Object.assign({ group, fetched: new Date().toISOString() }, data)));
    } catch (e) { lastErr = e.message; }
  }
  res.statusCode = 502;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify({ error: 'OpenStreetMap gerade nicht erreichbar (' + lastErr + '). Bitte später nochmal.' }));
};
