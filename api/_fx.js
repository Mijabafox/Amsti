// Wechselkurs EUR -> CHF (Referenzkurs der EZB über frankfurter.app). 6 h zwischengespeichert.
module.exports = async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  try {
    const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 8000);
    const r = await fetch('https://api.frankfurter.app/latest?from=EUR&to=CHF', { signal: ctrl.signal }); clearTimeout(t);
    const j = await r.json();
    const rate = j && j.rates && j.rates.CHF;
    if (!r.ok || !(rate > 0.5 && rate < 2)) throw new Error('kein Kurs');
    res.statusCode = 200; res.setHeader('Cache-Control', 'public, s-maxage=21600, stale-while-revalidate=86400');
    return res.end(JSON.stringify({ rate, date: j.date || '' }));
  } catch (e) {
    res.statusCode = 200; res.setHeader('Cache-Control', 'public, s-maxage=600');
    return res.end(JSON.stringify({ error: String(e.message || e).slice(0, 100) }));
  }
};
