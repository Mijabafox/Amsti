// Fotoalbum und Sprachnachrichten in Upstash.
// Fotos (ph_*): verkleinerte JPEGs.
//   POST /api/photo {id, full, thumb}  (Base64, PIN nötig)   GET /api/photo?id=ph_..&s=t|f
// Sprachnachrichten (vo_*): Audio als Base64, max. ca. 2 Minuten.
//   POST /api/photo {id, audio, mime}  (Base64, darf mit data:audio/...;base64, beginnen, PIN nötig)
//   GET/HEAD /api/photo?id=vo_..  liefert die Audiodaten, unterstützt Range-Anfragen (nötig für iOS Safari)
const { redis, json, pinOk } = require('./_redis.js');
const ID = /^ph_[a-z0-9]{6,40}$/;
const VID = /^vo_[a-z0-9]{6,40}$/;
const MIMES = ['audio/webm', 'audio/ogg', 'audio/mp4', 'audio/aac', 'audio/mpeg'];
const B64 = /^[A-Za-z0-9+/=]+$/;

// Eigener Body-Leser mit etwas mehr Platz, da Sprachnachrichten bis 1,5 MB Base64 gross sein dürfen
async function body(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') return JSON.parse(req.body || '{}');
  const chunks = []; let size = 0;
  for await (const c of req) { size += c.length; if (size > 1700000) throw new Error('zu gross'); chunks.push(c); }
  return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
}

// Sprachnachricht ausliefern, mit Unterstützung für "Range: bytes=..."
async function getVoice(req, res, id) {
  const [b64, mime] = await redis([['GET', 'ams:voa:' + id], ['GET', 'ams:vom:' + id]]);
  if (!b64) { res.statusCode = 404; res.setHeader('Cache-Control', 'public, s-maxage=60'); return res.end(''); }
  const buf = Buffer.from(b64, 'base64'); const size = buf.length;
  res.setHeader('Content-Type', MIMES.includes(mime) ? mime : 'audio/webm');
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Accept-Ranges', 'bytes');
  const head = req.method === 'HEAD';
  const range = String(req.headers.range || '').trim();
  // Unbekannte oder mehrfache Bereiche ignorieren und ganze Datei schicken (erlaubt laut HTTP)
  const m = range ? /^bytes=(\d*)-(\d*)$/.exec(range) : null;
  if (m) {
    let start = NaN; let end = NaN;
    if (m && (m[1] !== '' || m[2] !== '')) {
      if (m[1] === '') { const n = parseInt(m[2], 10); start = Math.max(0, size - n); end = size - 1; if (n === 0) start = NaN; }
      else { start = parseInt(m[1], 10); end = m[2] === '' ? size - 1 : Math.min(parseInt(m[2], 10), size - 1); }
    }
    if (!(start >= 0 && start <= end && start < size)) {
      res.statusCode = 416; res.setHeader('Content-Range', 'bytes */' + size); return res.end('');
    }
    res.statusCode = 206;
    res.setHeader('Content-Range', 'bytes ' + start + '-' + end + '/' + size);
    res.setHeader('Content-Length', String(end - start + 1));
    return res.end(head ? undefined : buf.subarray(start, end + 1));
  }
  res.statusCode = 200; res.setHeader('Content-Length', String(size));
  return res.end(head ? undefined : buf);
}

// Sprachnachricht speichern
async function postVoice(res, b) {
  const audio = String(b.audio || '').replace(/^data:audio\/[A-Za-z0-9.+-]+(;[^,]*)?;base64,/, '');
  const mime = String(b.mime || '').split(';')[0].trim().toLowerCase();
  if (!MIMES.includes(mime)) return json(res, 400, { error: 'Audioformat nicht erlaubt' });
  if (!B64.test(audio) || audio.length < 200) return json(res, 400, { error: 'Ungültige Sprachnachricht' });
  if (audio.length > 1500000) return json(res, 413, { error: 'Sprachnachricht zu lang' });
  await redis([['SET', 'ams:voa:' + b.id, audio], ['SET', 'ams:vom:' + b.id, mime]]);
  return json(res, 200, { ok: true });
}

module.exports = async function handler(req, res) {
  try {
    if (req.method === 'GET' || req.method === 'HEAD') {
      const p = new URL(req.url, 'http://x').searchParams; const id = p.get('id') || '';
      if (VID.test(id)) return await getVoice(req, res, id);
      if (req.method === 'HEAD') return json(res, 405, { error: 'Methode nicht erlaubt' });
      if (!ID.test(id)) { res.statusCode = 404; return res.end(''); }
      const [b64] = await redis([['GET', (p.get('s') === 'f' ? 'ams:phf:' : 'ams:pht:') + id]]);
      if (!b64) { res.statusCode = 404; res.setHeader('Cache-Control', 'public, s-maxage=60'); return res.end(''); }
      res.statusCode = 200; res.setHeader('Content-Type', 'image/jpeg'); res.setHeader('Cache-Control', 'public, max-age=31536000, immutable'); res.setHeader('X-Content-Type-Options', 'nosniff');
      return res.end(Buffer.from(b64, 'base64'));
    }
    if (req.method !== 'POST') return json(res, 405, { error: 'Methode nicht erlaubt' });
    if (!pinOk(req)) return json(res, 401, { error: 'PIN falsch' });
    const b = await body(req);
    if (VID.test(b.id || '')) return await postVoice(res, b);
    const strip = (x) => String(x || '').replace(/^data:image\/jpeg;base64,/, '');
    const full = strip(b.full); const thumb = strip(b.thumb);
    if (!ID.test(b.id || '') || !B64.test(full) || !B64.test(thumb)) return json(res, 400, { error: 'Ungültiges Foto' });
    if (full.length > 950000 || thumb.length > 160000) return json(res, 413, { error: 'Foto zu gross' });
    if (!Buffer.from(full.slice(0, 8), 'base64').slice(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return json(res, 400, { error: 'Kein JPEG' });
    await redis([['SET', 'ams:phf:' + b.id, full], ['SET', 'ams:pht:' + b.id, thumb]]);
    return json(res, 200, { ok: true });
  } catch (e) { return json(res, 500, { error: String(e.message || e).slice(0, 100) }); }
};
