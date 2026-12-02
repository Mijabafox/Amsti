// Sammelfunktion für Wetter, Wechselkurs, Push und Erinnerungs-Zeitgeber
// (Vercel Hobby erlaubt max. 12 Funktionen; die Adressen /api/weather usw. leitet vercel.json hierher um).
const FN = { weather: './_weather.js', fx: './_fx.js', push: './_push.js', cron: './_cron.js' };
module.exports = async function handler(req, res) {
  const u = new URL(req.url, 'http://x');
  const fn = u.searchParams.get('fn') || (u.pathname.match(/^\/api\/(weather|fx|push|cron)\b/) || [])[1];
  if (!FN[fn]) { res.statusCode = 404; res.setHeader('Content-Type', 'application/json'); return res.end('{"error":"unbekannt"}'); }
  return require(FN[fn])(req, res);
};
