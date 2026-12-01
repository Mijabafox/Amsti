// Google-Places-Foto über unseren Server ausliefern (Schlüssel bleibt geheim).
// GET /api/gphoto?name=places/XXX/photos/YYY
const KEY = process.env.GOOGLE_PLACES_KEY;

module.exports = async function handler(req, res) {
  const name = String(new URL(req.url, 'http://x').searchParams.get('name') || '');
  if (!KEY || !/^places\/[A-Za-z0-9_-]+\/photos\/[A-Za-z0-9_-]+$/.test(name)) { res.statusCode = 404; return res.end(''); }
  try {
    const meta = await fetch('https://places.googleapis.com/v1/' + name + '/media?maxWidthPx=900&skipHttpRedirect=true', { headers: { 'X-Goog-Api-Key': KEY } });
    const j = await meta.json();
    if (!meta.ok || !/^https:\/\//.test(j.photoUri || '')) throw new Error('kein Foto');
    const img = await fetch(j.photoUri);
    if (!img.ok) throw new Error('Foto ' + img.status);
    const type = img.headers.get('content-type') || 'image/jpeg';
    if (!/^image\//.test(type)) throw new Error('kein Bild');
    res.statusCode = 200;
    res.setHeader('Content-Type', type);
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=604800');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    return res.end(Buffer.from(await img.arrayBuffer()));
  } catch (e) {
    res.statusCode = 404; res.setHeader('Cache-Control', 'public, s-maxage=3600'); return res.end('');
  }
};
