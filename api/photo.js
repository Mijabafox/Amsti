// Fotoalbum: verkleinerte Fotos (JPEG) in Upstash.
// POST /api/photo {id, full, thumb}  (Base64, PIN nötig)   GET /api/photo?id=..&s=t|f
const { redis, json, body, pinOk } = require('./_redis.js');
const ID = /^ph_[a-z0-9]{6,40}$/;

module.exports = async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const p = new URL(req.url, 'http://x').searchParams; const id = p.get('id') || '';
      if (!ID.test(id)) { res.statusCode = 404; return res.end(''); }
      const [b64] = await redis([['GET', (p.get('s') === 'f' ? 'ams:phf:' : 'ams:pht:') + id]]);
      if (!b64) { res.statusCode = 404; res.setHeader('Cache-Control', 'public, s-maxage=60'); return res.end(''); }
      res.statusCode = 200; res.setHeader('Content-Type', 'image/jpeg'); res.setHeader('Cache-Control', 'public, max-age=31536000, immutable'); res.setHeader('X-Content-Type-Options', 'nosniff');
      return res.end(Buffer.from(b64, 'base64'));
    }
    if (req.method !== 'POST') return json(res, 405, { error: 'Methode nicht erlaubt' });
    if (!pinOk(req)) return json(res, 401, { error: 'PIN falsch' });
    const b = await body(req);
    const strip = (x) => String(x || '').replace(/^data:image\/jpeg;base64,/, '');
    const full = strip(b.full); const thumb = strip(b.thumb);
    if (!ID.test(b.id || '') || !/^[A-Za-z0-9+/=]+$/.test(full) || !/^[A-Za-z0-9+/=]+$/.test(thumb)) return json(res, 400, { error: 'Ungültiges Foto' });
    if (full.length > 950000 || thumb.length > 160000) return json(res, 413, { error: 'Foto zu gross' });
    if (!Buffer.from(full.slice(0, 8), 'base64').slice(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return json(res, 400, { error: 'Kein JPEG' });
    await redis([['SET', 'ams:phf:' + b.id, full], ['SET', 'ams:pht:' + b.id, thumb]]);
    return json(res, 200, { ok: true });
  } catch (e) { return json(res, 500, { error: String(e.message || e).slice(0, 100) }); }
};
