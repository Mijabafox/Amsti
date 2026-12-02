// Push-Erinnerungen: Schlüssel holen, Handy anmelden/abmelden, Test senden.
// Die VAPID-Schlüssel erzeugt der Server beim ersten Aufruf selbst und legt sie in Upstash ab.
const webpush = require('web-push');
const { redis, json, body } = require('./_redis.js');

async function vapid() {
  const [v] = await redis([['GET', 'ams:vapid']]);
  if (v) return JSON.parse(v);
  const k = webpush.generateVAPIDKeys();
  const [ok] = await redis([['SET', 'ams:vapid', JSON.stringify(k), 'NX']]);
  if (ok === 'OK') return k;
  const [again] = await redis([['GET', 'ams:vapid']]); return JSON.parse(again);
}
async function sendTo(sub, payload) {
  const k = await vapid();
  webpush.setVapidDetails('https://amsti.vercel.app', k.publicKey, k.privateKey);
  return webpush.sendNotification(sub, JSON.stringify(payload), { TTL: 1800, urgency: 'high' });
}
const key = (endpoint) => 'sub:' + require('crypto').createHash('sha256').update(endpoint).digest('hex').slice(0, 32);

async function handler(req, res) {
  try {
    if (req.method === 'GET') return json(res, 200, { publicKey: (await vapid()).publicKey });
    const b = await body(req);
    const sub = b.sub; const ep = sub && typeof sub.endpoint === 'string' ? sub.endpoint : '';
    if (!/^https:\/\//.test(ep) || ep.length > 600 || !sub.keys || !sub.keys.p256dh || !sub.keys.auth) return json(res, 400, { error: 'Ungültige Anmeldung' });
    if (b.op === 'sub') {
      await redis([['HSET', 'ams:pushsubs', key(ep), JSON.stringify({ sub: { endpoint: ep, keys: { p256dh: String(sub.keys.p256dh).slice(0, 200), auth: String(sub.keys.auth).slice(0, 100) } }, name: String(b.name || '').slice(0, 30), at: Date.now() })]]);
      return json(res, 200, { ok: true });
    }
    if (b.op === 'unsub') { await redis([['HDEL', 'ams:pushsubs', key(ep)]]); return json(res, 200, { ok: true }); }
    if (b.op === 'test') {
      await sendTo(sub, { title: 'Erinnerungen sind an ✓', body: 'So sieht eine Erinnerung vor einem Stopp aus.', url: '/#plan', tag: 'test' });
      return json(res, 200, { ok: true });
    }
    return json(res, 400, { error: 'Unbekannte Aktion' });
  } catch (e) { return json(res, 500, { error: String(e.message || e).slice(0, 140) }); }
}
module.exports = handler;
module.exports.sendTo = sendTo;
