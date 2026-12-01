// Bild-Proxy: lädt Vorschaubilder fremder Websites über unseren Server (umgeht Hotlink-Sperren)
// und lässt sie 30 Tage von Vercel zwischenspeichern. GET /api/img?url=https://...
const { fetchImage } = require('./_net.js');

module.exports = async function handler(req, res) {
  const raw = (req.query && req.query.url) || new URL(req.url, 'http://x').searchParams.get('url') || '';
  try {
    if (!/^https?:\/\//i.test(raw) || raw.length > 600) throw new Error('url fehlt');
    const img = await fetchImage(raw);
    res.statusCode = 200;
    res.setHeader('Content-Type', img.type);
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=2592000, immutable');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "default-src 'none'");
    return res.end(img.body);
  } catch (e) {
    res.statusCode = 404;
    res.setHeader('Cache-Control', 'public, s-maxage=86400');
    return res.end('');
  }
};
