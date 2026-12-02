// Wetter für Amsterdam (Open-Meteo, gratis, ohne Schlüssel). Von Vercel 1 h zwischengespeichert.
// GET /api/weather?start=2026-12-04&end=2026-12-07
module.exports = async function handler(req, res) {
  const p = new URL(req.url, 'http://x').searchParams;
  const ok = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d || '');
  const start = ok(p.get('start')) ? p.get('start') : '2026-12-04';
  const end = ok(p.get('end')) ? p.get('end') : '2026-12-07';
  const url = 'https://api.open-meteo.com/v1/forecast?latitude=52.372&longitude=4.893&timezone=Europe%2FAmsterdam'
    + '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,wind_speed_10m_max,sunrise,sunset'
    + '&hourly=temperature_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,wind_speed_10m,wind_gusts_10m,relative_humidity_2m'
    + '&start_date=' + start + '&end_date=' + end;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  try {
    const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 9000);
    const r = await fetch(url, { signal: ctrl.signal, headers: { 'User-Agent': 'amsti-crew-guide/1.0' } }); clearTimeout(t);
    const j = await r.json();
    if (!r.ok || !j.daily) throw new Error((j && j.reason) || 'Status ' + r.status);
    res.statusCode = 200; res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=21600');
    return res.end(JSON.stringify({ fetched: new Date().toISOString(), daily: j.daily, hourly: j.hourly }));
  } catch (e) {
    res.statusCode = 200; res.setHeader('Cache-Control', 'public, s-maxage=300');
    return res.end(JSON.stringify({ error: String(e.message || e).slice(0, 120) }));
  }
};
