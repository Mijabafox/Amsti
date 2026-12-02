// Wird während des Trips alle 10 Minuten von GitHub Actions aufgerufen (.github/workflows/erinnerungen.yml).
// Schickt eine Push-Erinnerung für jeden Stopp, der in den nächsten 50 Minuten beginnt (jeder Stopp nur einmal).
const { redis, json } = require('./_redis.js');
const { sendTo } = require('./_push.js');
const DAYS = { fri: '2026-12-04', sat: '2026-12-05', sun: '2026-12-06', mon: '2026-12-07' };

module.exports = async function handler(req, res) {
  try {
    const now = Date.now();
    const [flat, subsFlat] = await redis([['HGETALL', 'ams:items'], ['HGETALL', 'ams:pushsubs']]);
    const stops = [];
    for (let i = 1; i < (flat || []).length; i += 2) { try { const it = JSON.parse(flat[i]); if (it.type === 'stop' && DAYS[it.day] && /^\d{2}:\d{2}$/.test(it.time || '')) stops.push(it); } catch (e) { /* kaputt */ } }
    // Amsterdam im Dezember = UTC+1
    const due = stops.map((s) => ({ s, at: Date.parse(DAYS[s.day] + 'T' + s.time + ':00+01:00') })).filter((x) => x.at - now > 3 * 60000 && x.at - now <= 50 * 60000);
    const subs = [];
    for (let i = 0; i < (subsFlat || []).length; i += 2) { try { subs.push([subsFlat[i], JSON.parse(subsFlat[i + 1])]); } catch (e) { /* kaputt */ } }
    let sent = 0; const gone = [];
    for (const { s, at } of due) {
      const [ok] = await redis([['SET', 'ams:sent:' + s.id + ':' + at, '1', 'NX', 'EX', String(3 * 86400)]]);
      if (ok !== 'OK') continue;
      const mins = Math.round((at - now) / 60000);
      const payload = { title: 'In ' + mins + ' Min.: ' + s.name, body: s.time + ' Uhr' + (s.area ? ' · ' + s.area : '') + (s.price ? ' · ' + s.price : '') + ' – tippen für Route & Infos', url: '/#plan', tag: 'stop-' + s.id };
      for (const [k, v] of subs) {
        try { await sendTo(v.sub, payload); sent++; } catch (e) { if (e && (e.statusCode === 404 || e.statusCode === 410)) gone.push(k); }
      }
    }
    if (gone.length) await redis([['HDEL', 'ams:pushsubs', ...gone]]);
    return json(res, 200, { ok: true, due: due.map((x) => x.s.name), subs: subs.length, sent });
  } catch (e) { return json(res, 500, { error: String(e.message || e).slice(0, 140) }); }
};
