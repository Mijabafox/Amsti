// Gemeinsame, abgesicherte Abrufe externer Seiten (keine internen Adressen, begrenzte Grösse).
const dns = require('dns').promises;
const net = require('net');

function privateIp(ip) {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number);
    return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
  }
  const v = ip.toLowerCase();
  return v === '::1' || v === '::' || v.startsWith('fc') || v.startsWith('fd') || v.startsWith('fe80') || v.startsWith('::ffff:');
}
async function safeUrl(raw) {
  let u; try { u = new URL(raw); } catch (e) { return null; }
  if (!/^https?:$/.test(u.protocol) || u.username || u.password) return null;
  if (u.port && !['80', '443'].includes(u.port)) return null;
  const host = u.hostname;
  if (/^(localhost|.*\.local|.*\.internal)$/i.test(host)) return null;
  try {
    const addrs = await dns.lookup(host, { all: true });
    if (!addrs.length || addrs.some((a) => privateIp(a.address))) return null;
  } catch (e) { return null; }
  return u;
}
async function fetchHtml(start, MAX_BYTES = 1500000) {
  let url = start;
  for (let hop = 0; hop < 4; hop++) {
    const u = await safeUrl(url); if (!u) throw new Error('Adresse nicht erlaubt');
    const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 8000);
    const r = await fetch(u.href, { redirect: 'manual', signal: ctrl.signal, headers: { 'User-Agent': 'Mozilla/5.0 (compatible; amsti-crew-guide/1.0; link preview)', Accept: 'text/html,application/xhtml+xml', 'Accept-Language': 'de,en;q=0.8,nl;q=0.6' } });
    if (r.status >= 300 && r.status < 400 && r.headers.get('location')) { clearTimeout(t); url = new URL(r.headers.get('location'), u).href; continue; }
    if (!r.ok) { clearTimeout(t); throw new Error('Status ' + r.status); }
    const type = r.headers.get('content-type') || '';
    if (!/html/i.test(type)) { clearTimeout(t); throw new Error('Keine Webseite'); }
    const reader = r.body.getReader(); const chunks = []; let size = 0;
    while (true) { const { done, value } = await reader.read(); if (done) break; size += value.length; chunks.push(value); if (size > MAX_BYTES) { ctrl.abort(); break; } }
    clearTimeout(t);
    return { html: Buffer.concat(chunks.map((c) => Buffer.from(c))).toString('utf8'), finalUrl: u.href };
  }
  throw new Error('Zu viele Weiterleitungen');
}

async function fetchImage(start) {
  let url = start;
  for (let hop = 0; hop < 4; hop++) {
    const u = await safeUrl(url); if (!u) throw new Error('Adresse nicht erlaubt');
    const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 8000);
    const r = await fetch(u.href, { redirect: 'manual', signal: ctrl.signal, headers: { 'User-Agent': 'Mozilla/5.0 (compatible; amsti-crew-guide/1.0)', Accept: 'image/avif,image/webp,image/*,*/*;q=0.5', Referer: u.origin + '/' } });
    if (r.status >= 300 && r.status < 400 && r.headers.get('location')) { clearTimeout(t); url = new URL(r.headers.get('location'), u).href; continue; }
    if (!r.ok) { clearTimeout(t); throw new Error('Status ' + r.status); }
    const type = r.headers.get('content-type') || '';
    if (!/^image\/(jpeg|png|webp|gif|avif)/i.test(type)) { clearTimeout(t); throw new Error('Kein Bild'); }
    const reader = r.body.getReader(); const chunks = []; let size = 0;
    while (true) { const { done, value } = await reader.read(); if (done) break; size += value.length; if (size > 4000000) { ctrl.abort(); throw new Error('Bild zu gross'); } chunks.push(value); }
    clearTimeout(t);
    return { type: type.split(';')[0], body: Buffer.concat(chunks.map((c) => Buffer.from(c))) };
  }
  throw new Error('Zu viele Weiterleitungen');
}

module.exports = { safeUrl, fetchHtml, fetchImage };
