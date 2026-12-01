// Link-Vorschau: liest von einer Website das Vorschaubild (og:image), eine Kurzbeschreibung
// und Links zu Speisekarte bzw. Tickets/Preisen. GET /api/preview?url=https://...
// Ergebnis wird von Vercel 7 Tage zwischengespeichert.

const { fetchHtml } = require('./_net.js');

const MENU_RE = /(menu|menukaart|kaart|speisekarte|carte|eten|food|gerechten|dishes|lunch|dinner|diner)/i;
const TICKET_RE = /(ticket|tickets|prijzen|prices|pricing|tarieven|tarief|entree|admission|eintritt)/i;
const RESERVE_RE = /(reserv|book a table|tafel|boek|book now|booking)/i;
const SKIP_RE = /(facebook|instagram|twitter|tiktok|youtube|linkedin|whatsapp|mailto:|tel:|javascript:|#$)/i;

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

// Gerichte/Tickets mit Preis aus einer Seite lesen (Heuristik, klappt bei normalen HTML-Karten)
const PRICE = /(?:€|\beur\b|\beuro\b)\s?(\d{1,3}(?:[.,]\d{1,2})?)(?![\d:])|(\d{1,3},\d{2})\s?(?:€|eur|euro)?\s*$/i;
const BAD = /(total|subtotal|bezorg|delivery|verzend|shipping|cookie|gift ?card|cadeau|voucher|newsletter|copyright|©|kvk|btw|iban|tel\.?|phone|\d{4} ?[a-z]{2}\b|geopend|\bopen\b|\buur\b|keuken|kitchen|review|google|rating|online|official|discount|korting|bespaar|\bsave\b|cheaper|goedkoper|t\/m|maandag|dinsdag|woensdag|donderdag|vrijdag|zaterdag|zondag|monday|tuesday|wednesday|thursday|friday|saturday|sunday|weekend|[,;]$|\bvan$|\bis$)/i;
function priceItems(html) {
  const text = decode(html.replace(/<(script|style|noscript|svg|nav|footer|header)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<(br|\/p|\/div|\/li|\/h[1-6]|\/tr|\/td|\/th|\/dt|\/dd|\/span|\/a)[^>]*>/gi, '\n').replace(/<[^>]+>/g, ' '));
  const lines = text.split('\n').map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean);
  const out = []; const seen = new Set();
  const fmt = (p) => '€ ' + p.replace('.', ',').replace(/,(\d)$/, ',$10');
  const okName = (n) => /^[A-Za-zÀ-ÿ0-9'"„]/.test(n) && !/^(from|vanaf|ab|per|price|prices|prijs|prijzen|extra|add|vanaf ca\.?)$/i.test(n) && n.length >= 3 && n.length <= 70 && /[a-zà-ÿ]{3}/i.test(n) && !BAD.test(n) && !PRICE.test(n);
  for (let i = 0; i < lines.length && out.length < 12; i++) {
    const l = lines[i]; const m = l.match(PRICE); if (!m) continue;
    const price = m[1] || m[2]; if (/\d[.:]\d{2}\s?[-–]\s?\d/.test(l)) continue; if (!price || parseFloat(price.replace(',', '.')) > 400 || parseFloat(price.replace(',', '.')) <= 0) continue;
    let name = l.slice(0, m.index).replace(/[\s.·…:\-–|]+$/, '').trim();
    if (!okName(name)) { const prev = (lines[i - 1] || '').trim(); if (okName(prev) && prev.length > name.length) name = prev; }
    if (!okName(name)) continue;
    const key = name.toLowerCase(); if (seen.has(key)) continue; seen.add(key);
    out.push([name.slice(0, 70), fmt(price)]);
  }
  return out.length >= 2 ? out : [];
}
async function itemsFrom(url) {
  if (!url || /\.pdf($|\?)/i.test(url)) return [];
  try { const { html } = await fetchHtml(url, 2500000); return priceItems(html); } catch (e) { return []; }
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
    const [mi, ti] = await Promise.all([itemsFrom(out.menu), itemsFrom(out.tickets)]);
    out.menuItems = mi; out.ticketItems = ti;
    out.menuPdf = /\.pdf($|\?)/i.test(out.menu);
    res.statusCode = 200;
    res.setHeader('Cache-Control', 'public, s-maxage=604800, stale-while-revalidate=2592000');
    return res.end(JSON.stringify(out));
  } catch (e) {
    res.statusCode = 200; // kein Fehler für den Browser, einfach keine Vorschau
    res.setHeader('Cache-Control', 'public, s-maxage=86400');
    return res.end(JSON.stringify({ error: String(e.message || e).slice(0, 100) }));
  }
};
