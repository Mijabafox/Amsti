// Alle Restaurants / Nachtleben-Orte in Amsterdam aus OpenStreetMap (Overpass API).
// GET /api/places?group=food|night  -> kompakte Liste, von Vercel 24 h zwischengespeichert.
// Daten © OpenStreetMap-Mitwirkende, ODbL.

const R_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const R_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
async function redis(cmds) {
  if (!R_URL) return null;
  try {
    const r = await fetch(R_URL.replace(/\/$/, '') + '/pipeline', { method: 'POST', headers: { Authorization: 'Bearer ' + R_TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify(cmds) });
    return r.ok ? (await r.json()).map((x) => x.result) : null;
  } catch (e) { return null; }
}
function sendJson(res, body, fresh) {
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', fresh ? 'public, s-maxage=86400, stale-while-revalidate=604800' : 'public, s-maxage=600');
  res.end(body);
}

const MIRRORS = ['https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];

// Amsterdam in Kacheln (Süd, West, Nord, Ost), damit jede Abfrage schnell bleibt.
const BOX = [52.278, 4.728, 52.431, 5.079];
const TILES = { food: 9, night: 1, transit: 1 };
function tileBox(group, i) {
  const n = Math.sqrt(TILES[group]); const r = Math.floor(i / n); const c = i % n;
  const dl = (BOX[2] - BOX[0]) / n; const dg = (BOX[3] - BOX[1]) / n;
  return [BOX[0] + r * dl, BOX[1] + c * dg, BOX[0] + (r + 1) * dl, BOX[1] + (c + 1) * dg].map((x) => x.toFixed(4)).join(',');
}

const FILTERS = {
  food: 'nwr(area.d)["amenity"~"^(restaurant|fast_food)$"]["name"];',
  night: [
    'nwr(area.d)["amenity"~"^(nightclub|stripclub|brothel)$"]["name"];',
    'nwr(area.d)["shop"~"^(erotic|cannabis|smartshop|headshop)$"]["name"];',
    'nwr(area.d)["amenity"="cafe"]["cannabis"]["name"];',
    'nwr(area.d)["amenity"~"^(cafe|bar)$"]["name"~"[Cc]offee ?shop"];'
  ].join(''),
  // Alle ÖV-Haltestellen: Zug, Metro, Tram, Bus, Fähre
  transit: [
    'nwr(area.d)["railway"~"^(station|halt)$"]["name"];',
    'node(area.d)["railway"="tram_stop"]["name"];',
    'node(area.d)["highway"="bus_stop"]["name"];',
    'nwr(area.d)["amenity"="ferry_terminal"]["name"];'
  ].join('')
};
function transitKind(t) {
  if (t.amenity === 'ferry_terminal') return 'ferry';
  if (t.railway === 'tram_stop') return 'tram';
  if (t.highway === 'bus_stop') return 'bus';
  if (t.station === 'subway' || t.subway === 'yes' || t.station === 'light_rail') return 'metro';
  return 'train';
}
function compactTransit(elements) {
  // Gleiche Haltestelle in beiden Richtungen nur einmal (gleicher Name + Art, nahe beieinander)
  const groups = new Map();
  for (const e of elements) {
    const t = e.tags || {}; const lat = e.lat != null ? e.lat : e.center && e.center.lat; const lon = e.lon != null ? e.lon : e.center && e.center.lon;
    if (!t.name || lat == null) continue;
    const kind = transitKind(t); const key = kind + '|' + String(t.name).toLowerCase();
    const g = groups.get(key);
    if (g && Math.abs(g.lat - lat) < 0.004 && Math.abs(g.lon - lon) < 0.006) { g.n++; g.lat += (lat - g.lat) / g.n; g.lon += (lon - g.lon) / g.n; continue; }
    groups.set(g ? key + '|' + lat.toFixed(3) : key, { name: String(t.name).slice(0, 80), kind, lat, lon, n: 1 });
  }
  const items = [...groups.values()].map((g) => [g.name, g.kind, '', Math.round(g.lat * 1e5) / 1e5, Math.round(g.lon * 1e5) / 1e5, '', '', '', districtOf('', g.lat, g.lon)]);
  return { districts: DISTRICTS, items };
}

function query(group, tile) {
  // Rechteck um Amsterdam (schneller als die Stadtgrenze); Nachbarorte fliegen über die PLZ raus.
  return `[out:json][timeout:45][bbox:${tileBox(group, tile)}];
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
  if (!FILTERS[group]) { res.statusCode = 400; return res.end('{"error":"group fehlt"}'); }
  const tile = parseInt((req.query && req.query.tile) || new URL(req.url, 'http://x').searchParams.get('tile') || '0', 10);
  if (!(tile >= 0 && tile < TILES[group])) { res.statusCode = 400; return res.end('{"error":"tile ungültig"}'); }
  let lastErr = '';
  // 1. Datenbank-Zwischenspeicher (überlebt Deployments)
  const key = 'ams:places:' + group + ':' + tile;
  const cached = await redis([['GET', key], ['GET', key + ':stale']]);
  if (cached && cached[0]) return sendJson(res, cached[0], true);
  const deadline = Date.now() + 55000;
  const plan = [MIRRORS[0], MIRRORS[0], MIRRORS[0], MIRRORS[1], MIRRORS[2]];
  for (let k = 0; k < plan.length; k++) {
    const url = plan[k];
    const left = deadline - Date.now(); if (left < 3000) break;
    try {
      const ctrl = new AbortController(); const timer = setTimeout(() => ctrl.abort(), Math.min(left, url.includes('mail.ru') ? 40000 : 6000));
      const r = await fetch(url, { method: 'POST', body: 'data=' + encodeURIComponent(query(group, tile)), headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'amsti-crew-guide/1.0' }, signal: ctrl.signal });
      clearTimeout(timer);
      if (!r.ok) { lastErr = url.split('/')[2] + ' ' + r.status; if (r.status === 429 || r.status === 504) await new Promise((ok) => setTimeout(ok, 2500 + k * 1500)); continue; }
      const els = (await r.json()).elements || [];
      const data = group === 'transit' ? compactTransit(els) : compact(els);
      const body = JSON.stringify(Object.assign({ group, tile, tiles: TILES[group], fetched: new Date().toISOString() }, data));
      await redis([['SET', key, body, 'EX', '86400'], ['SET', key + ':stale', body]]);
      return sendJson(res, body, true);
    } catch (e) { lastErr = url.split('/')[2] + ' ' + e.message; }
  }
  // 2. OpenStreetMap down: letzten bekannten Stand liefern
  if (cached && cached[1]) return sendJson(res, cached[1], false);
  res.statusCode = 502;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify({ error: 'OpenStreetMap gerade nicht erreichbar (' + lastErr + '). Bitte später nochmal.' }));
};
