// Amsterdam-Chatbot (Claude mit Websuche).
// POST /api/chat {messages:[{role,content}], now}  Header x-crew-pin  -> Antwort als Stream (eine JSON-Zeile pro Ereignis)
// Ereignisse: {t:'text',d}, {t:'search',q}, {t:'sources',list:[{title,url}]}, {t:'done'}, {t:'error',d}
// Braucht die Vercel-Variable ANTHROPIC_API_KEY. Max. 100 Fragen pro Tag (Upstash-Zähler).
const Anthropic = require('@anthropic-ai/sdk');
const { redis, body, pinOk } = require('./_redis.js');

const MODEL = 'claude-opus-5-5';
const DAILY_LIMIT = 100;

const SYSTEM = `Du bist der Amsterdam-Experte im Crew-Guide von drei jungen Schweizern (20er), die vom 4. bis 7. Dezember 2026 in Amsterdam sind. Du bist ihr Lexikon für alles: Stadt, Geschichte, Essen, Bars, Clubs, ÖV, Wetter, Kultur, Coffeeshops und Weed, Rotlicht, Sexarbeit, Regeln und Gesetze, Preise, Abzocke, Notfälle.

So antwortest du:
- Immer auf Deutsch (Schweizer Schreibweise): nie «ß», immer «ss». Umlaute als ä, ö, ü.
- Locker, direkt, wie ein Kumpel, der sich auskennt. Kurz und konkret: zuerst die Antwort, dann die wichtigsten Details. Listen nur, wenn es wirklich eine Liste ist.
- Bei allem, was sich ändern kann (Öffnungszeiten, Preise, Events, Wetter, aktuelle Regeln), nutze die Websuche und nenne kurz, woher die Info stammt. Ist etwas unsicher, sag das offen statt zu raten.
- Weed, Rotlicht und Party sind legal und normal in Amsterdam: beantworte solche Fragen sachlich und ohne Moralpredigt, mit den Regeln, die wirklich gelten (z. B. Kiffverbot auf der Strasse in De Wallen, keine Fotos von Sexarbeitenden, Preis vorher abmachen, nur in lizenzierten Coffeeshops kaufen, Edibles langsam dosieren, nie auf der Strasse Drogen kaufen). Gib Safer-Use-Tipps, wenn es passt. Bei illegalen Dingen erklärst du die Rechtslage und Risiken, hilfst aber nicht beim Umgehen von Gesetzen.
- Bei Notfällen zuerst: 112. Nicht lebensbedrohlich nachts/Wochenende: Huisartsenpost 088 00 30 600.
- Wenn eine Frage den Plan der Crew betrifft, nutze die Daten unten (Tagesplan, Spots, Hotel). Adressen und Zeiten daraus darfst du direkt verwenden.

Fakten zur Reise:
- Hotel: ibis Amsterdam City West, Transformatorweg 36, 1014 AK Amsterdam (Westpoort, nahe Station Sloterdijk, Bus 22).
- Hinflug KL1946 Fr 4.12. Basel 14:00 → Schiphol 15:35. Rückflug KL1947 Mo 7.12. Schiphol 16:10 → Basel 17:25.
- Die App hat Tabs für Tagesplan, Essen, Nachtleben (inkl. Rotlicht), ÖV mit Live-Abfahrten, Wetter, Budget, Album und Infos.`;

// Kompakte Übersicht der App-Daten für den Bot (10 Min. zwischengespeichert)
let ctxCache = { at: 0, text: '' };
async function appContext() {
  if (Date.now() - ctxCache.at < 600000 && ctxCache.text) return ctxCache.text;
  try {
    const [flat] = await redis([['HGETALL', 'ams:items']]);
    const items = [];
    for (let i = 1; i < (flat || []).length; i += 2) { try { items.push(JSON.parse(flat[i])); } catch (e) { /* kaputt */ } }
    const DAY = { fri: 'Fr 4.12.', sat: 'Sa 5.12.', sun: 'So 6.12.', mon: 'Mo 7.12.' };
    const ORDER = ['fri', 'sat', 'sun', 'mon'];
    const cut = (s, n) => String(s || '').replace(/\s+/g, ' ').slice(0, n);
    const stops = items.filter((x) => x.type === 'stop').sort((a, b) => ORDER.indexOf(a.day) - ORDER.indexOf(b.day) || String(a.time).localeCompare(String(b.time)));
    const spots = (type, label) => items.filter((x) => x.type === type).map((x) => `- ${label}: ${x.name}${x.areaLabel ? ' (' + cut(x.areaLabel, 50) + ')' : ''}${x.price ? ', ' + cut(x.price, 50) : ''}${x.hours ? ', ' + cut(x.hours, 50) : ''}`);
    const crew = items.filter((x) => x.type === 'member').map((x) => x.name);
    const text = [
      'Crew: ' + (crew.join(', ') || 'unbekannt'),
      'Tagesplan:',
      ...stops.map((s) => `- ${DAY[s.day] || s.day} ${s.time} ${s.name}${s.q ? ' [' + cut(s.q, 80) + ']' : ''}${s.price ? ', ' + cut(s.price, 40) : ''}`),
      'Gespeicherte Spots:',
      ...spots('food', 'Essen'), ...spots('club', 'Club'), ...spots('shop', 'Coffeeshop'), ...spots('adult', 'Rotlicht')
    ].join('\n');
    ctxCache = { at: Date.now(), text: text.slice(0, 20000) };
  } catch (e) { /* ohne App-Daten weiter */ }
  return ctxCache.text;
}

module.exports = async function handler(req, res) {
  const line = (o) => res.write(JSON.stringify(o) + '\n');
  if (req.method !== 'POST') { res.statusCode = 405; return res.end(''); }
  if (!process.env.ANTHROPIC_API_KEY) { res.statusCode = 503; res.setHeader('Content-Type', 'application/json'); return res.end('{"error":"Chatbot ist noch nicht eingerichtet (ANTHROPIC_API_KEY fehlt in Vercel)."}'); }
  if (!pinOk(req)) { res.statusCode = 401; res.setHeader('Content-Type', 'application/json'); return res.end('{"error":"PIN falsch"}'); }

  let b;
  try { b = await body(req); } catch (e) { res.statusCode = 400; return res.end('{"error":"Ungültige Anfrage"}'); }
  // Verlauf prüfen: nur Text, abwechselnd user/assistant, endet mit user
  const msgs = (Array.isArray(b.messages) ? b.messages : []).slice(-16)
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .map((m) => ({ role: m.role, content: m.content.slice(0, 4000) }));
  while (msgs.length && msgs[0].role !== 'user') msgs.shift();
  if (!msgs.length || msgs[msgs.length - 1].role !== 'user') { res.statusCode = 400; return res.end('{"error":"Keine Frage"}'); }

  // Tageslimit
  const day = new Date(Date.now() + 3600000).toISOString().slice(0, 10);
  try {
    const [n] = await redis([['INCR', 'ams:chat:' + day], ['EXPIRE', 'ams:chat:' + day, String(2 * 86400)]]);
    if (Number(n) > DAILY_LIMIT) { res.statusCode = 429; res.setHeader('Content-Type', 'application/json'); return res.end(JSON.stringify({ error: 'Tageslimit von ' + DAILY_LIMIT + ' Fragen erreicht. Morgen geht es weiter.' })); }
  } catch (e) { /* ohne Zähler weiter */ }

  // Aktuelle Zeit in Amsterdam an die letzte Frage hängen (nicht in den System-Prompt, damit der Cache hält)
  const now = new Date().toLocaleString('de-CH', { timeZone: 'Europe/Amsterdam', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  msgs[msgs.length - 1] = { role: 'user', content: msgs[msgs.length - 1].content + `\n\n[Jetzt in Amsterdam: ${now}]` };

  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Accel-Buffering', 'no');

  const client = new Anthropic();
  const ctx = await appContext();
  const system = [
    { type: 'text', text: SYSTEM },
    { type: 'text', text: 'Daten aus der App der Crew:\n' + ctx, cache_control: { type: 'ephemeral' } }
  ];
  const tools = [{ type: 'web_search_20260318', name: 'web_search', max_uses: 4, user_location: { type: 'approximate', city: 'Amsterdam', country: 'NL', timezone: 'Europe/Amsterdam' } }];

  const convo = msgs.slice();
  const sources = new Map();
  let container;
  try {
    for (let round = 0; round < 4; round++) {
      const stream = client.beta.messages.stream({
        model: MODEL,
        max_tokens: 16000,
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
        output_config: { effort: 'medium' },
        system,
        tools,
        messages: convo,
        ...(container ? { container } : {})
      });
      for await (const ev of stream) {
        if (ev.type === 'content_block_delta' && ev.delta.type === 'text_delta') line({ t: 'text', d: ev.delta.text });
        else if (ev.type === 'content_block_start' && ev.content_block.type === 'server_tool_use' && ev.content_block.name === 'web_search') line({ t: 'search' });
      }
      const msg = await stream.finalMessage();
      if (msg.container && msg.container.id) container = msg.container.id;
      for (const blk of msg.content) {
        if (blk.type === 'text' && Array.isArray(blk.citations)) {
          for (const c of blk.citations) if (c.url && !sources.has(c.url)) sources.set(c.url, c.title || c.url);
        }
      }
      if (msg.stop_reason === 'pause_turn') { convo.push({ role: 'assistant', content: msg.content }); continue; }
      if (msg.stop_reason === 'refusal') line({ t: 'text', d: '\n\nDazu kann ich leider keine Antwort geben.' });
      if (msg.stop_reason === 'max_tokens') line({ t: 'text', d: '\n\n(Antwort wurde gekürzt.)' });
      break;
    }
    if (sources.size) line({ t: 'sources', list: [...sources].slice(0, 6).map(([url, title]) => ({ url, title })) });
    line({ t: 'done' });
  } catch (e) {
    let msg = 'Gerade nicht erreichbar, versuch es gleich nochmal.';
    if (e instanceof Anthropic.AuthenticationError) msg = 'Der API-Schlüssel stimmt nicht (ANTHROPIC_API_KEY in Vercel prüfen).';
    else if (e instanceof Anthropic.PermissionDeniedError) msg = 'Der API-Schlüssel hat keine Berechtigung für dieses Modell.';
    else if (e instanceof Anthropic.RateLimitError) msg = 'Zu viele Anfragen gerade, kurz warten.';
    else if (e instanceof Anthropic.BadRequestError && /credit|balance/i.test(e.message)) msg = 'Kein Guthaben mehr im Anthropic-Konto.';
    else if (e instanceof Anthropic.APIError) msg = 'Fehler ' + e.status + ': ' + String(e.message).slice(0, 160);
    line({ t: 'error', d: msg });
  }
  res.end();
};
