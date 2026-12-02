// Sammelfunktion für Wetter, Wechselkurs, Push und Erinnerungs-Zeitgeber
// (Vercel Hobby erlaubt max. 12 Funktionen; die Adressen /api/weather usw. leitet vercel.json hierher um).
// Feste require-Aufrufe, damit Vercel die Dateien mit einpackt.
const weather = require('./_weather.js');
const fx = require('./_fx.js');
const push = require('./_push.js');
const cron = require('./_cron.js');
const FN = { weather, fx, push, cron };

module.exports = async function handler(req, res) {
  const u = new URL(req.url, 'http://x');
  const fn = u.searchParams.get('fn') || (u.pathname.match(/^\/api\/(weather|fx|push|cron)\b/) || [])[1];
  if (!FN[fn]) { res.statusCode = 404; res.setHeader('Content-Type', 'application/json'); return res.end('{"error":"unbekannt"}'); }
  return FN[fn](req, res);
};
