// Alle Restaurants / Nachtleben-Orte in Amsterdam aus OpenStreetMap (Overpass API).
// GET /api/places?group=food|night  -> kompakte Liste, von Vercel 24 h zwischengespeichert.
// Daten © OpenStreetMap-Mitwirkende, ODbL.

const MIRRORS = ['https://overpass.kumi.systems/api/interpreter', 'https://overpass-api.de/api/interpreter'];

const FILTERS = {
  food: 'nwr(area.d)["amenity"~"^(restaurant|fast_food)$"]["name"];',
  night: [
    'nwr(area.d)["amenity"~"^(nightclub|stripclub|brothel)$"]["name"];',
    'nwr(area.d)["shop"~"^(erotic|cannabis|smartshop|headshop)$"]["name"];',
    'nwr(area.d)["amenity"="cafe"]["cannabis"]["name"];',
    'nwr(area.d)["amenity"~"^(cafe|bar)$"]["name"~"[Cc]offee ?shop"];'
  ].join('')
};

function query(group) {
  // Rechteck um Amsterdam (schneller als die Stadtgrenze); Nachbarorte fliegen über die PLZ raus.
  return `[out:json][timeout:45][bbox:52.278,4.728,52.431,5.079];
(${FILTERS[group].replace(/\(area\.d\)/g, '')});
out center tags;`;
}

// Stadtteile über die Postleitzahl, sonst über den nächsten Stadtteil-Mittelpunkt
const DISTRICTS = ['Centrum', 'Noord', 'West', 'Nieuw-West', 'Westpoort', 'Zuid', 'Oost', 'Zuidoost'];
const CENTERS = [[52.3728, 4.8936], [52.3990, 4.9270], [52.3760, 4.8630], [52.3600, 4.8030], [52.4000, 4.8300], [52.3460, 4.8710], [52.3600, 4.9400], [52.3100, 4.9700]];
function districtOf(pc, lat, lon) {
  const n = parseInt(String(pc || '').slice(0, 4), 10);
  if (n >= 1011 && n <= 1018) return 0;
  if (n >= 1020 && n <= 1039) return 1;
  if (n >= 1051 && n <= 1058) return 2;
  if (n >= 1059 && n <= 1069) return 3;
  if (n >= 1040 && n <= 1049) return 4;
  if (n >= 1070 && n <= 1083) return 5;
  if (n === 1019 || (n >= 1086 && n <= 1099)) return 6;
  if (n >= 1100 && n <= 1109) return 7;
  let best = 0; let bd = 1e9;
  CENTERS.forEach(([a, b], i) => { const d = (a - lat) ** 2 + ((b - lon) * 0.61) ** 2; if (d < bd) { bd = d; best = i; } });
  return best;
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
  const seen = new Set(); const out = [];
  for (const e of elements) {
    const key = e.type + e.id; if (seen.has(key)) continue; seen.add(key);
    const t = e.tags || {}; const lat = e.lat != null ? e.lat : e.center && e.center.lat; const lon = e.lon != null ? e.lon : e.center && e.center.lon;
    if (!t.name || lat == null) continue;
    const pc = parseInt(String(t['addr:postcode'] || '').slice(0, 4), 10);
    if (pc && (pc < 1011 || pc > 1109)) continue; // nicht Amsterdam
    const addr = [[t['addr:street'], t['addr:housenumber']].filter(Boolean).join(' '), t['addr:postcode']].filter(Boolean).join(', ');
    const web = (t.website || t['contact:website'] || '').trim();
    out.push([
      String(t.name).slice(0, 80), kindOf(t), String(t.cuisine || '').slice(0, 60),
      Math.round(lat * 1e5) / 1e5, Math.round(lon * 1e5) / 1e5,
      addr.slice(0, 80), String(t.opening_hours || '').slice(0, 120),
      /^https?:\/\//.test(web) ? web.slice(0, 200) : '', districtOf(t['addr:postcode'], lat, lon)
    ]);
  }
  return { districts: DISTRICTS, items: out };
}

module.exports = async function handler(req, res) {
  const group = (req.query && req.query.group) || new URL(req.url, 'http://x').searchParams.get('group');
  if (group === 'ping3') {
    const q = '[out:json][timeout:20][bbox:52.36,4.87,52.38,4.91];nwr["amenity"="restaurant"]["name"];out center tags;';
    const hosts = ['https://overpass.kumi.systems/api/interpreter', 'https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass.osm.jp/api/interpreter'];
    const one = async (u, m) => { const t0 = Date.now(); try { const ctrl = new AbortController(); const tm = setTimeout(() => ctrl.abort(), 25000); const r = m === 'GET' ? await fetch(u + '?data=' + encodeURIComponent(q), { signal: ctrl.signal, headers: { 'User-Agent': 'amsti-crew-guide/1.0' } }) : await fetch(u, { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'amsti-crew-guide/1.0' }, signal: ctrl.signal }); const tx = await r.text(); clearTimeout(tm); return [u, m, r.status, Date.now() - t0, tx.length]; } catch (e) { return [u, m, 'ERR', Date.now() - t0, e.message]; } };
    const out = await Promise.all(hosts.flatMap((u) => [one(u, 'GET'), one(u, 'POST')]));
    res.setHeader('Cache-Control', 'no-store'); return res.end(JSON.stringify(out));
  }
  if (group === 'ping2') {
    const q = '[out:json][timeout:50][bbox:52.36,4.87,52.38,4.91];nwr["amenity"="restaurant"]["name"];out center tags;';
    const t0 = Date.now();
    try { const ctrl = new AbortController(); const tm = setTimeout(() => ctrl.abort(), 55000); const r = await fetch(MIRRORS[0], { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'amsti-crew-guide/1.0' }, signal: ctrl.signal }); clearTimeout(tm); const tx = await r.text(); res.setHeader('Cache-Control', 'no-store'); return res.end(JSON.stringify({ status: r.status, ms: Date.now() - t0, len: tx.length, head: tx.slice(0, 300) })); }
    catch (e) { res.setHeader('Cache-Control', 'no-store'); return res.end(JSON.stringify({ err: e.message, ms: Date.now() - t0 })); }
  }
  if (group === 'ping') {
    const out = [];
    for (const url of MIRRORS) {
      const t0 = Date.now();
      try { const ctrl = new AbortController(); const tm = setTimeout(() => ctrl.abort(), 12000); const r = await fetch(url.replace('interpreter', 'status'), { signal: ctrl.signal, headers: { 'User-Agent': 'amsti-crew-guide/1.0' } }); clearTimeout(tm); out.push([url, r.status, Date.now() - t0, (await r.text()).slice(0, 200)]); }
      catch (e) { out.push([url, 'ERR ' + e.message, Date.now() - t0]); }
    }
    res.setHeader('Content-Type', 'application/json'); res.setHeader('Cache-Control', 'no-store'); return res.end(JSON.stringify(out));
  }
  if (!FILTERS[group]) { res.statusCode = 400; return res.end('{"error":"group fehlt"}'); }
  let lastErr = '';
  const deadline = Date.now() + 57000;
  for (const url of MIRRORS) {
    const left = deadline - Date.now(); if (left < 3000) break;
    try {
      const ctrl = new AbortController(); const timer = setTimeout(() => ctrl.abort(), Math.min(left, url.includes('kumi') ? 47000 : 9000));
      const r = await fetch(url, { method: 'POST', body: 'data=' + encodeURIComponent(query(group)), headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'amsti-crew-guide/1.0' }, signal: ctrl.signal });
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
