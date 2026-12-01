// Link-Vorschau: liest von einer Website das Vorschaubild (og:image), eine Kurzbeschreibung
// und Links zu Speisekarte bzw. Tickets/Preisen. GET /api/preview?url=https://...
// Ergebnis wird von Vercel 7 Tage zwischengespeichert.

const dns = require('dns').promises;
const net = require('net');

const MAX_BYTES = 1500000;
const MENU_RE = /(menu|menukaart|kaart|speisekarte|carte|eten|food|gerechten|dishes|lunch|dinner|diner)/i;
const TICKET_RE = /(ticket|tickets|prijzen|prices|pricing|tarieven|tarief|entree|admission|eintritt)/i;
const RESERVE_RE = /(reserv|book a table|tafel|boek|book now|booking)/i;
const SKIP_RE = /(facebook|instagram|twitter|tiktok|youtube|linkedin|whatsapp|mailto:|tel:|javascript:|#$)/i;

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
async function fetchHtml(start) {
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
const decode = (s) => String(s || '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&#(\d+);/g, (m, n) => String.fromCharCode(+n)).trim();
function meta(html, names) {
  for (const n of names) {
    const re1 = new RegExp(`<meta[^>]+(?:property|name)=["']${n}["'][^>]*content=["']([^"']+)["']`, 'i');
    const re2 = new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]*(?:property|name)=["']${n}["']`, 'i');
    const m = html.match(re1) || html.match(re2); if (m) return decode(m[1]);
  }
  return '';
}
function abs(href, base) { try { const u = new URL(decode(href), base); return /^https?:$/.test(u.protocol) ? u.href : ''; } catch (e) { return ''; } }
function findLink(html, base, re) {
  const links = [...html.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]{0,200}?)<\/a>/gi)];
  let best = ''; let score = 0;
  for (const [, href, inner] of links) {
    if (SKIP_RE.test(href)) continue;
    const text = decode(inner.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');
    let s = 0;
    if (re.test(text)) s += 2;
    if (re.test(href)) s += 1;
    if (/\.pdf($|\?)/i.test(href) && s) s += 1;
    if (text.length > 40) s -= 1;
    if (s > score) { score = s; best = abs(href, base); }
  }
  return score >= 2 ? best : '';
}

module.exports = async function handler(req, res) {
  const raw = (req.query && req.query.url) || new URL(req.url, 'http://x').searchParams.get('url') || '';
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  try {
    if (!/^https?:\/\//i.test(raw) || raw.length > 400) throw new Error('url fehlt');
    const { html, finalUrl } = await fetchHtml(raw);
    const head = html.slice(0, 300000);
    let image = meta(head, ['og:image:secure_url', 'og:image', 'twitter:image', 'twitter:image:src']);
    if (!image) { const m = head.match(/<link[^>]+rel=["']image_src["'][^>]*href=["']([^"']+)["']/i); if (m) image = m[1]; }
    if (!image) {
      // Kein Vorschaubild festgelegt: erstes richtiges Foto der Seite nehmen (kein Logo/Icon)
      for (const m of html.matchAll(/<img\b[^>]*?(?:data-src|data-lazy-src|src)=["']([^"']+\.(?:jpe?g|webp)(?:\?[^"']*)?)["'][^>]*>/gi)) {
        if (/(logo|icon|sprite|avatar|flag|badge|payment|tripadvisor|award|placeholder|pixel)/i.test(m[0])) continue;
        const w = (m[0].match(/width=["']?(\d+)/i) || [])[1]; if (w && +w < 200) continue;
        image = m[1]; break;
      }
    }
    image = image ? abs(image, finalUrl) : '';
    if (image.startsWith('http://')) image = 'https://' + image.slice(7);
    const out = {
      url: finalUrl,
      title: meta(head, ['og:site_name', 'og:title']).slice(0, 120) || decode((head.match(/<title[^>]*>([^<]{1,200})<\/title>/i) || [])[1] || '').slice(0, 120),
      desc: meta(head, ['og:description', 'description', 'twitter:description']).slice(0, 240),
      image: /^https:\/\//.test(image) ? image : '',
      menu: findLink(html, finalUrl, MENU_RE),
      tickets: findLink(html, finalUrl, TICKET_RE),
      reserve: findLink(html, finalUrl, RESERVE_RE)
    };
    res.statusCode = 200;
    res.setHeader('Cache-Control', 'public, s-maxage=604800, stale-while-revalidate=2592000');
    return res.end(JSON.stringify(out));
  } catch (e) {
    res.statusCode = 200; // kein Fehler für den Browser, einfach keine Vorschau
    res.setHeader('Cache-Control', 'public, s-maxage=86400');
    return res.end(JSON.stringify({ error: String(e.message || e).slice(0, 100) }));
  }
};
