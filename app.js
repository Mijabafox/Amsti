/* Amsterdam Crew-Guide – Frontend
   Daten kommen von /api/state und werden alle paar Sekunden abgeglichen. */
{
  // ---------- Konstanten ----------
  const DAYS = {
    fri: { label: 'Freitag', short: 'Fr', date: '2026-12-04', dn: '4', sub: 'De Wallen & Lichter', title: 'Laser, Grachtenlichter & De Wallen' },
    sat: { label: 'Samstag', short: 'Sa', date: '2026-12-05', dn: '5', sub: 'City, Bier & Noord', title: 'De Pijp, Bier & Kunst, Noord-Skyline' },
    sun: { label: 'Sonntag', short: 'So', date: '2026-12-06', dn: '6', sub: 'Werft & Arcade', title: 'Street-Art-Werft, Arcade & Foodhallen' },
    mon: { label: 'Montag', short: 'Mo', date: '2026-12-07', dn: '7', sub: 'Jordaan & Abreise', title: 'Check-out, Jordaan & Heimreise' }
  };
  const LEGACY_AREAS = [['centrum', 'Innenstadt & Jordaan'], ['depijp', 'De Pijp'], ['noord', 'Noord / NDSM'], ['west', 'West / Oud-West']];
  const ADULT_KINDS = [['all', 'Alle'], ['fenster', 'Fenster'], ['show', 'Shows'], ['strip', 'Stripclubs'], ['bordell', 'Bordelle'], ['museum', 'Museen'], ['shop', 'Erotikshops'], ['info', 'Infos']];
  const ADULT_ICON = { fenster: 'info', show: 'sparkles', strip: 'music', bordell: 'building-2', museum: 'ticket', shop: 'star', info: 'info' };
  const FOOD_CATS = [['all', 'Alle'], ['streetfood', 'Streetfood unter 15 €'], ['sitdown', 'Sit-down 15–25 €'], ['brunch', 'Brunch & Süsses']];
  const SHOP_CATS = [['all', 'Alle'], ['lounge', 'Lounge zum Chillen'], ['quality', 'Top-Qualität'], ['smart', 'Smart- & Headshops']];
  const CLUB_AGES = [['all', 'Alle'], ['18plus', 'Sicher ab 18'], ['21plus', 'Erst ab 21']];
  const HOTEL = { lat: 52.3869, lng: 4.8530, q: 'ibis Amsterdam City West, Transformatorweg 36, 1014 AK Amsterdam' };
  const BUDGET_CATS = [['transit', 'ÖPNV'], ['tickets', 'Tickets & Attraktionen'], ['food', 'Essen & Snacks'], ['shop', 'Coffeeshops'], ['night', 'Clubs & Drinks'], ['other', 'Sonstiges']];
  const CAT_COLORS = { transit: '#1D4E89', tickets: '#D2001F', food: '#E8A317', shop: '#13804B', night: '#7C3AED', other: '#8A8580' };

  const IMG = { k: 'img', label: 'Foto-Link (optional)', hint: 'https-Link direkt zu einer Bilddatei (.jpg/.png). Links von Google Maps oder Instagram funktionieren meist nicht, die sperren das Einbetten.' };
  const SRC = { k: 'priceSrc', label: 'Preis-Quelle (optional)', hint: 'z. B. «Speisekarte vor Ort, 05.12.»' };
  const WEB = { k: 'web', label: 'Website (optional)', hint: 'Daraus holt die Seite Vorschaubild, Speisekarte und Ticket-Link.' };
  const FORMS = {
    stop: { title: 'Stopp', fields: [
      { k: 'day', label: 'Tag', type: 'select', options: Object.entries(DAYS).map(([k, d]) => [k, d.label + ' ' + d.dn + '.12.']) },
      { k: 'time', label: 'Uhrzeit', type: 'time', req: true },
      { k: 'name', label: 'Name', req: true },
      { k: 'area', label: 'Viertel' },
      { k: 'price', label: 'Preis' }, SRC,
      { k: 'desc', label: 'Beschreibung', type: 'textarea' },
      { k: 'q', label: 'Ort für die Karte (Name + Adresse)', req: true, hint: 'z. B. «Pllek, TT. Neveritaweg 59, Amsterdam»' }, WEB, IMG
    ] },
    food: { title: 'Food-Spot', fields: [
      { k: 'name', label: 'Name', req: true },
      { k: 'area', label: 'Viertel', type: 'select', options: [] },
      { k: 'cuisine', label: 'Küche', type: 'select', options: [] },
      { k: 'areaLabel', label: 'Ortsangabe' },
      { k: 'cat', label: 'Preisklasse', type: 'select', options: FOOD_CATS.slice(1) },
      { k: 'price', label: 'Preis' }, SRC,
      { k: 'hours', label: 'Öffnungszeiten' },
      { k: 'desc', label: 'Beschreibung', type: 'textarea' },
      { k: 'q', label: 'Ort für die Karte (Name + Adresse)', req: true }, WEB, IMG
    ] },
    shop: { title: 'Coffeeshop', fields: [
      { k: 'name', label: 'Name', req: true },
      { k: 'cat', label: 'Typ', type: 'select', options: SHOP_CATS.slice(1) },
      { k: 'badge', label: 'Kurz-Label' },
      { k: 'areaLabel', label: 'Ortsangabe' },
      { k: 'payment', label: 'Zahlung' },
      { k: 'desc', label: 'Beschreibung', type: 'textarea' },
      { k: 'q', label: 'Ort für die Karte (Name + Adresse)', req: true }, WEB, IMG
    ] },
    club: { title: 'Club', fields: [
      { k: 'name', label: 'Name', req: true },
      { k: 'age', label: 'Alter', type: 'select', options: [['18plus', '18+'], ['21plus', '21+']] },
      { k: 'areaLabel', label: 'Ortsangabe' },
      { k: 'music', label: 'Musik' },
      { k: 'desc', label: 'Infos', type: 'textarea' },
      { k: 'q', label: 'Ort für die Karte (Name + Adresse)', req: true }, WEB, IMG
    ] },
    adult: { title: 'Rotlicht-Eintrag', fields: [
      { k: 'name', label: 'Name', req: true },
      { k: 'kind', label: 'Art', type: 'select', options: ADULT_KINDS.slice(1) },
      { k: 'areaLabel', label: 'Ortsangabe' },
      { k: 'price', label: 'Preis' }, SRC,
      { k: 'hours', label: 'Öffnungszeiten' },
      { k: 'desc', label: 'Beschreibung', type: 'textarea' },
      { k: 'q', label: 'Ort für die Karte (Name + Adresse)', req: true }, WEB, IMG
    ] },
    meet: { title: 'Notfall-Treffpunkt', fields: [{ k: 'name', label: 'Wo trefft ihr euch?', req: true, hint: 'z. B. «Haupteingang Centraal Station» oder «Dam, beim Nationalmonument»' }, { k: 'time', label: 'Uhrzeit (optional)', type: 'time' }, { k: 'desc', label: 'Hinweis (optional)', hint: 'z. B. «Wer den Anschluss verliert, wartet dort max. 30 Min.»' }, { k: 'q', label: 'Ort für die Karte', req: true }] },
    area: { title: 'Viertel', fields: [{ k: 'name', label: 'Name des Viertels', req: true, hint: 'z. B. «Chinatown (Zeedijk)»' }] },
    cuisine: { title: 'Küche', fields: [{ k: 'name', label: 'Art des Essens', req: true, hint: 'z. B. «Pizza», «Sushi», «Vegan»' }] },
    check: { title: 'Checklisten-Punkt', fields: [{ k: 'text', label: 'Was ist zu tun?', req: true }] },
    pack: { title: 'Pack-Punkt', fields: [{ k: 'text', label: 'Was muss mit?', req: true }] },
    member: { title: 'Crew-Mitglied', fields: [{ k: 'name', label: 'Name', req: true }] },
    info: { title: 'Info', fields: [{ k: 'name', label: 'Titel', req: true }, { k: 'tel', label: 'Telefon (optional)', type: 'tel' }, { k: 'text', label: 'Details', type: 'textarea' }] },
    budget: { title: 'Budget-Posten', fields: [
      { k: 'name', label: 'Was?', req: true, hint: 'z. B. «Shelter-Tickets» oder «Pizza Samstag»' },
      { k: 'cat', label: 'Kategorie', type: 'select', options: BUDGET_CATS },
      { k: 'amount', label: 'Betrag in €', req: true, inputmode: 'decimal', hint: 'z. B. 21,50' },
      { k: 'mode', label: 'Betrag gilt …', type: 'select', options: [['pp', 'pro Person'], ['group', 'für die ganze Gruppe (wird geteilt)']] },
      { k: 'paidBy', label: 'Schon bezahlt von', type: 'select', options: [] }
    ] }
  };

  const RULES = {
    coffeeshop: { icon: 'leaf', label: 'Coffeeshops', tag: '100 €', title: 'Coffeeshops & Kiffverbot in De Wallen',
      points: ['Zutritt ab 18 und nur mit physischem Original-Ausweis (kein Foto auf dem Handy).', 'Maximal 5 Gramm pro Person; in Coffeeshops gibt es keinen Alkohol, viele nehmen nur Bargeld.', 'In De Wallen ist Kiffen auf der Strasse verboten – nach einer Verwarnung kostet es 100 €. In den Lounges konsumieren und nichts über die Grenze mitnehmen!'] },
    alcohol: { icon: 'beer', label: 'Alkohol draussen', tag: 'ca. 95–110 €', title: 'Alkoholverbot auf der Strasse',
      points: ['In De Wallen, am Leidseplein und am Rembrandtplein ist offener Alkohol auf der Strasse verboten (Richtwert ca. 95–110 €).', 'Auf Terrassen nur im Sitzen trinken – stehend mit Drink vor der Bar gibt Ärger.'] },
    bike: { icon: 'navigation', label: 'Handy am Rad', tag: 'ca. 170 €', title: 'Fahrrad-Regeln',
      points: ['Handy in der Hand beim Fahren kostet ca. 170 € plus Gebühr – nur Lenkerhalterung nutzen.', 'Ohne Licht ca. 75 €, über Rot ca. 120 €. Als Fussgänger nie auf den roten Radwegen laufen!'] },
    public: { icon: 'triangle-alert', label: 'Wildpinkeln / Müll', tag: 'ca. 140–280 €', title: 'Wildpinkeln & Müll',
      points: ['Wildpinkeln wird mit ca. 140–160 € geahndet – die öffentlichen Urinale im Zentrum nutzen.', 'Müll oder Flaschen auf die Strasse werfen kann bis ca. 280 € kosten.'] }
  };

  // ---------- Zustand ----------
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* egal */ } }
  };
  const me = store.get('ams_me', null) || { uid: 'u' + Math.random().toString(36).slice(2, 10), name: '' };
  store.set('ams_me', me);
  let pin = store.get('ams_pin', '');
  let items = {};
  let lastJson = '';
  let busy = 0;
  const ui = { tab: 'plan', day: store.get('ams_day', 'fri'), foodArea: 'all', foodCat: 'all', foodCuisine: 'all', adult: 'all', q: { food: '', adult: '', shop: '', club: '', plan: '' }, shop: 'all', club: 'all', rule: 'coffeeshop', open: new Set(), sel: {} };
  if (!DAYS[ui.day]) ui.day = 'fri';

  // ---------- Helfer ----------
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const enc = encodeURIComponent;
  const ic = (n, cls) => `<svg class="ic ${cls || 'ic-s'}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const rid = (p) => p + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const gSearch = (q) => 'https://www.google.com/maps/search/?api=1&query=' + enc(q);
  const gEmbed = (q) => 'https://www.google.com/maps?q=' + enc(q) + '&z=16&output=embed';
  const gDir = (a, b, mode) => 'https://www.google.com/maps/dir/?api=1' + (a ? '&origin=' + enc(a) : '') + '&destination=' + enc(b) + '&travelmode=' + (mode || 'transit');
  const safeImg = (u) => (typeof u === 'string' && (/^https:\/\//.test(u) || /^\/?images\/[\w.-]+$/.test(u)) ? u : '');
  const safeHttp = (u) => (typeof u === 'string' && /^https?:\/\/[^\s]+$/.test(u) ? u : '');
  const domainOf = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
  const safeLink = (u) => (typeof u === 'string' && /^https:\/\//.test(u) ? u : '');
  const photo = (it, cls) => { const img = safeImg(it.img); if (!img) return ''; const link = safeLink(it.imgLink); const cr = it.imgCredit ? (link ? `<a class="pcredit" href="${esc(link)}" target="_blank" rel="noopener">${esc(it.imgCredit)}</a>` : `<span class="pcredit">${esc(it.imgCredit)}</span>`) : ''; return `<div class="${cls}w"><img class="${cls}" src="${esc(img)}" alt="${esc(it.name)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.remove()" />${cr}</div>`; };
  const list = (type) => Object.values(items).filter((i) => i.type === type);
  const byName = (a, b) => String(a.name).localeCompare(String(b.name), 'de');
  const byOrder = (a, b) => (a.order || 0) - (b.order || 0);
  const members = () => list('member').sort(byOrder);
  const areaOpts = () => { const a = list('area').sort(byOrder).map((x) => [x.key || x.id, x.name]); return a.length ? a : LEGACY_AREAS; };
  const cuisineOpts = () => list('cuisine').sort(byOrder).map((x) => [x.key || x.id, x.name]);
  const keyItem = (type, key) => list(type).find((x) => (x.key || x.id) === key);
  const dayStops = (d) => list('stop').filter((s) => s.day === d).sort((a, b) => String(a.time).localeCompare(String(b.time)) || String(a.id).localeCompare(String(b.id)));
  const money = (n) => (typeof showChf !== 'undefined' && showChf && fx ? chfNum(n) + ' CHF' : (Math.round(n * 100) / 100).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €');

  // Zeit in Amsterdam als «Minuten seit 1970» (lokale Uhrzeit wie UTC behandelt)
  function amsNowMin() {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Amsterdam', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map((x) => [x.type, x.value]));
    return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute) / 60000;
  }
  function stopMin(s) {
    const d = DAYS[s.day]; if (!d) return null;
    const [y, m, dd] = d.date.split('-').map(Number); const [h, mi] = String(s.time || '00:00').split(':').map(Number);
    return Date.UTC(y, m - 1, dd, h || 0, mi || 0) / 60000;
  }
  const allStops = () => Object.keys(DAYS).flatMap((d) => dayStops(d));

  function toast(msg) {
    const t = $('toast'); t.textContent = msg; t.hidden = false;
    clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 2800);
  }
  function setSync(ok, text) { const s = $('sync'); s.textContent = text; s.className = 'sync ' + (ok ? 'ok' : 'bad'); }
  function banner(msg) { $('banner').hidden = !msg; $('banner').textContent = msg || ''; }

  // ---------- Theme ----------
  function effectiveTheme() { return document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); }
  function applyTheme() { const t = effectiveTheme(); document.querySelectorAll('.theme button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === t))); }
  window.setTheme = (mode) => { document.documentElement.dataset.theme = mode; store.set('ams_theme', mode); applyTheme(); rebuildCharts(); };

  // ---------- Dialog ----------
  function openForm(title, fields, values, submitLabel) {
    return new Promise((resolve) => {
      const dlg = $('dlg'); const form = $('dlg-form');
      form.innerHTML = `<h3 class="h3">${esc(title)}</h3>` + fields.map((f) => {
        const v = values[f.k] == null ? '' : values[f.k];
        let input;
        if (f.type === 'textarea') input = `<textarea name="${f.k}" rows="3">${esc(v)}</textarea>`;
        else if (f.type === 'select') input = `<select name="${f.k}">${f.options.map(([ov, ol]) => `<option value="${esc(ov)}" ${ov === v ? 'selected' : ''}>${esc(ol)}</option>`).join('')}</select>`;
        else input = `<input name="${f.k}" type="${f.type || 'text'}" value="${esc(v)}" ${f.req ? 'required' : ''} ${f.inputmode ? `inputmode="${f.inputmode}" pattern="[0-9]+([.,][0-9]{1,2})?"` : ''} ${f.k === 'name' || f.k === 'text' ? 'autofocus' : ''} />`;
        return `<label>${esc(f.label)}${f.req ? ' *' : ''}${input}${f.hint ? `<small>${esc(f.hint)}</small>` : ''}</label>`;
      }).join('') + `<div class="dlg-actions"><button value="cancel" formnovalidate class="btn">Abbrechen</button><button value="ok" class="btn red">${esc(submitLabel || 'Speichern')}</button></div>`;
      dlg.onclose = () => {
        busy = Math.max(0, busy - 1);
        if (dlg.returnValue !== 'ok') return resolve(null);
        const out = {}; fields.forEach((f) => { out[f.k] = String(form.elements[f.k].value || '').trim(); });
        resolve(out);
      };
      busy++; dlg.returnValue = ''; dlg.showModal();
    });
  }

  async function askName(force) {
    if (me.name && !force) return true;
    const v = await openForm('Wie heisst du?', [{ k: 'name', label: 'Dein Name (für Votes & Kommentare)', req: true }], { name: me.name });
    if (!v || !v.name) return !!me.name;
    me.name = v.name.slice(0, 30); store.set('ams_me', me); $('me-name').textContent = me.name;
    return true;
  }
  async function askPin() {
    const v = await openForm('Crew-PIN', [{ k: 'pin', label: 'PIN zum Bearbeiten (bekommst du von der Crew)', type: 'password', req: true }], {}, 'Weiter');
    if (!v || !v.pin) return false;
    pin = v.pin; store.set('ams_pin', pin); return true;
  }
  window.askName = askName;
  window.forgetPin = () => { pin = ''; store.set('ams_pin', ''); toast('PIN auf diesem Gerät gelöscht'); };

  // ---------- API ----------
  async function load() {
    try {
      const r = await fetch('/api/state', { cache: 'no-store' });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'Fehler ' + r.status);
      banner(j.storage === 'memory' ? 'Testmodus: Daten liegen nur im Arbeitsspeicher und gehen beim Neustart verloren.' : '');
      // Server liefert die Einträge in wechselnder Reihenfolge: sortiert vergleichen, sonst wird alle 5 Sek. alles neu gezeichnet
      const json = JSON.stringify(j.items.slice().sort((x, y) => (x.id < y.id ? -1 : x.id > y.id ? 1 : 0)));
      if (json !== lastJson) { lastJson = json; items = Object.fromEntries(j.items.map((i) => [i.id, i])); applyQueue(); applyPending(); renderAll(); }
      if (r.headers.get('x-offline')) { const d = r.headers.get('date'); setSync(false, 'Offline' + (d ? ' · Stand ' + new Date(d).toLocaleTimeString('de-CH', { hour: '2-digit', minute: '2-digit' }) : '')); $('sync').className = 'sync off'; }
      else { if (pending.size) syncState(); else setSync(true, 'Live'); flushQueue(); }
    } catch (e) {
      setSync(false, 'Offline');
      if (!lastJson) banner('Daten konnten nicht geladen werden: ' + e.message);
    }
  }
  async function send(body, retried) {
    if (!(await askName(false))) return false;
    if (!pin && !(await askPin())) return false;
    try {
      const r = await fetch('/api/state', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-crew-pin': pin }, body: JSON.stringify(body) });
      const j = await r.json().catch(() => ({}));
      if (r.status === 401 && !retried) {
        pin = ''; store.set('ams_pin', ''); toast('PIN falsch');
        if (await askPin()) return send(body, true);
        return false;
      }
      if (!r.ok) throw new Error(j.error || 'Fehler ' + r.status);
      return j;
    } catch (e) {
      if (e instanceof TypeError || !navigator.onLine) {
        const q = store.get('ams_queue', []); q.push(body); store.set('ams_queue', q);
        toast('Offline gespeichert – wird gesendet, sobald wieder Netz da ist');
        return { ok: true, queued: true, item: body.item };
      }
      toast('Nicht gespeichert: ' + e.message); return false;
    }
  }
  // Offline-Änderungen: lokal anwenden und später nachsenden
  function applyQueue() {
    store.get('ams_queue', []).forEach((op) => { if (op.op === 'put' && op.item) items[op.item.id] = op.item; if (op.op === 'del') (op.ids || []).forEach((id) => delete items[id]); });
  }
  let flushing = false;
  async function flushQueue() {
    if (flushing || !pin) return; const q = store.get('ams_queue', []); if (!q.length) return;
    flushing = true; let sent = 0;
    while (q.length) {
      try {
        const r = await fetch('/api/state', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-crew-pin': pin }, body: JSON.stringify(q[0]) });
        if (!r.ok && r.status !== 400) break;
        q.shift(); sent++; store.set('ams_queue', q);
      } catch (e) { break; }
    }
    flushing = false;
    if (sent) { toast(sent + ' Offline-Änderung(en) nachgesendet'); lastJson = ''; load(); }
  }
  // Optimistische Oberfläche: Änderungen erscheinen sofort, der Server bestätigt im Hintergrund.
  // Solange eine Änderung unterwegs ist, wird sie über jeden geladenen Server-Stand gelegt,
  // damit nichts zurückspringt. Bei einem Fehler wird sie wieder zurückgenommen.
  const pending = new Map(); let pendSeq = 0;
  function applyPending() { pending.forEach((p, id) => { if (p.op === 'put') items[id] = p.item; else delete items[id]; }); }
  function syncState() { const s = $('sync'); if (!s) return; if (pending.size) { s.textContent = 'Speichert …'; s.className = 'sync saving'; } else if (s.classList.contains('saving')) setSync(true, 'Live'); }
  let reloadT = null;
  function softReload() { clearTimeout(reloadT); reloadT = setTimeout(() => { lastJson = ''; load(); }, 350); }
  async function putItem(item) {
    const id = item.id; const prev = pending.has(id) ? null : items[id]; const seq = ++pendSeq;
    const prevP = pending.get(id);
    pending.set(id, { seq, op: 'put', item }); items[id] = item; renderAll(); syncState();
    const res = await send({ op: 'put', item });
    const mine = pending.get(id) && pending.get(id).seq === seq;
    if (mine) pending.delete(id);
    if (!res) {
      if (mine) { if (prevP) { pending.set(id, prevP); items[id] = prevP.item; } else if (prev) items[id] = prev; else delete items[id]; renderAll(); }
      syncState(); return false;
    }
    if (mine && res.item) items[id] = res.item;
    syncState(); if (!res.queued) softReload();
    return true;
  }
  async function delItems(ids) {
    const seq = ++pendSeq; const prev = {};
    ids.forEach((id) => { if (items[id]) prev[id] = pending.get(id) || items[id]; pending.set(id, { seq, op: 'del' }); delete items[id]; });
    renderAll(); syncState();
    const res = await send({ op: 'del', ids, by: me.name });
    const mineIds = ids.filter((id) => pending.get(id) && pending.get(id).seq === seq);
    mineIds.forEach((id) => pending.delete(id));
    if (!res) {
      mineIds.forEach((id) => { const p = prev[id]; if (!p) return; if (p.op) { pending.set(id, p); if (p.op === 'put') items[id] = p.item; } else items[id] = p; });
      renderAll(); syncState(); return false;
    }
    syncState(); if (!res.queued) softReload();
    return true;
  }
  async function geocode(q) {
    try {
      const qq = /amsterdam/i.test(q) ? q : q + ', Amsterdam';
      const r = await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&q=' + enc(qq));
      const j = await r.json();
      if (j && j[0]) return { lat: +j[0].lat, lng: +j[0].lon };
    } catch (e) { /* kein Treffer */ }
    return null;
  }

  // ---------- Bearbeiten ----------
  async function editItem(type, id, preset) {
    if (!(await askName(false))) return;
    const old = id ? items[id] : null;
    const spec = FORMS[type];
    if (type === 'budget') spec.fields[4].options = [['', '– noch offen –']].concat(members().map((m) => [m.id, m.name]));
    if (type === 'food') { spec.fields[1].options = areaOpts(); spec.fields[2].options = [['', '– keine –']].concat(cuisineOpts()); }
    const defaults = { day: ui.day, kind: ui.adult !== 'all' ? ui.adult : 'museum', cuisine: ui.foodCuisine !== 'all' ? ui.foodCuisine : '', area: type === 'food' ? (ui.foodArea !== 'all' ? ui.foodArea : (areaOpts()[0] || [''])[0]) : '', cat: type === 'food' ? 'streetfood' : type === 'shop' ? 'lounge' : type === 'budget' ? 'other' : '', age: '18plus', mode: 'pp', paidBy: '' };
    const start = old && type === 'budget' ? Object.assign({}, old, { amount: String(old.amount).replace('.', ',') }) : (old || Object.assign({}, defaults, preset || {}));
    const v = await openForm((old ? spec.title + ' bearbeiten' : spec.title + ' hinzufügen'), spec.fields, start);
    if (!v) return;
    if (type === 'budget') {
      const n = parseFloat(String(v.amount).replace(/\s/g, '').replace(',', '.'));
      if (!Number.isFinite(n) || n < 0) { toast('Betrag ungültig'); return; }
      v.amount = Math.round(n * 100) / 100;
    }
    if ('img' in v && v.img && !safeImg(v.img)) { toast('Foto-Link muss mit https:// beginnen'); v.img = ''; }
    if (old && 'img' in v && v.img !== old.img) { v.imgCredit = ''; v.imgLink = ''; }
    const item = Object.assign({}, old || Object.assign({ id: rid(type.slice(0, 2)), type }, preset || {}), v, { by: me.name });
    if (type === 'check') { item.done = old ? !!old.done : false; item.order = old ? old.order : Date.now(); item.by = old ? old.by : ''; }
    if (['member', 'budget', 'info', 'area', 'cuisine', 'pack'].includes(type)) item.order = old && old.order ? old.order : Date.now();
    if ((type === 'area' || type === 'cuisine') && !item.key) item.key = item.id;
    const ref = old || preset;
    if ('q' in v && (!ref || ref.q !== v.q || ref.lat == null)) {
      toast('Suche Ort…');
      const pos = await geocode(v.q);
      if (pos) { item.lat = pos.lat; item.lng = pos.lng; }
      else { delete item.lat; delete item.lng; toast('Ort nicht gefunden – Google-Link geht trotzdem, nur kein Pin'); }
    }
    if (type === 'stop') ui.day = item.day;
    await putItem(item);
  }
  async function deleteItem(id) {
    const it = items[id]; if (!it) return;
    if (!window.confirm('«' + (it.name || it.text || TYPE_DE[it.type] || 'Eintrag') + '» wirklich löschen?')) return;
    const related = Object.values(items).filter((x) => (x.type === 'comment' || x.type === 'vote' || x.type === 'pollvote' || x.type === 'packmark') && x.target === id).map((x) => x.id);
    await delItems([id, ...related]);
  }
  async function toggleCheck(id) {
    const it = items[id]; if (!it) return;
    if (!(await askName(false))) return;
    await putItem(Object.assign({}, it, { done: !it.done, by: !it.done ? me.name : '' }));
  }
  async function vote(target, val) {
    if (!(await askName(false))) return;
    const vid = 'v_' + target + '_' + me.uid;
    if (items[vid] && items[vid].val === val) return delItems([vid]);
    await putItem({ id: vid, type: 'vote', target, val, author: me.name, uid: me.uid });
  }
  async function addComment(ev, target) {
    ev.preventDefault();
    const input = ev.target.elements.c; const text = input.value.trim();
    if (!text) return;
    if (!(await askName(false))) return;
    input.value = '';
    await putItem({ id: rid('cm'), type: 'comment', target, text, author: me.name, uid: me.uid, ts: Date.now() });
  }
  function toggleComments(id) { ui.open.has(id) ? ui.open.delete(id) : ui.open.add(id); renderAll(); }
  async function editLimit() {
    const cur = items.set_limit;
    const v = await openForm('Budget-Limit pro Person', [{ k: 'amount', label: 'Wie viel will jeder max. ausgeben (in €, ohne Hotel & Anreise)?', req: true, inputmode: 'decimal' }], { amount: cur ? String(cur.amount).replace('.', ',') : '' });
    if (!v) return;
    const n = parseFloat(String(v.amount).replace(',', '.'));
    if (!Number.isFinite(n) || n <= 0) { toast('Betrag ungültig'); return; }
    await putItem({ id: 'set_limit', type: 'setting', amount: Math.round(n * 100) / 100, by: me.name });
  }
  async function togglePaid(id) {
    const it = items[id]; if (!it) return;
    if (it.paidBy) return putItem(Object.assign({}, it, { paidBy: '' }));
    editItem('budget', id);
  }
  Object.assign(window, { editItem, deleteItem, toggleCheck, vote, addComment, toggleComments, editLimit, togglePaid });

  // ---------- Wetter ----------
  const WX = (c) => (c === 0 ? ['sun', 'Klar'] : c <= 2 ? ['cloud-sun', 'Teils bewölkt'] : c === 3 ? ['cloud', 'Bewölkt'] : c <= 48 ? ['cloud-fog', 'Nebel'] : c <= 57 ? ['cloud-drizzle', 'Niesel'] : c <= 67 || (c >= 80 && c <= 82) ? ['cloud-rain', 'Regen'] : c <= 77 || c === 85 || c === 86 ? ['cloud-snow', 'Schnee'] : ['cloud-lightning', 'Gewitter']);
  let wx = store.get('ams_wx', null);
  function wxDay(date) { if (!wx || !wx.daily) return null; const i = wx.daily.time.indexOf(date); if (i < 0) return null; const d = wx.daily; return { code: d.weather_code[i], max: Math.round(d.temperature_2m_max[i]), min: Math.round(d.temperature_2m_min[i]), rain: d.precipitation_probability_max[i], mm: d.precipitation_sum[i], wind: Math.round(d.wind_speed_10m_max[i]) }; }
  function wxHour(date, time) { if (!wx || !wx.hourly) return null; const h = String(time || '').slice(0, 2); const i = wx.hourly.time.indexOf(date + 'T' + h + ':00'); if (i < 0) return null; return { code: wx.hourly.weather_code[i], t: Math.round(wx.hourly.temperature_2m[i]), rain: wx.hourly.precipitation_probability[i] }; }
  function wxRainStart(date) { if (!wx || !wx.hourly) return ''; for (let h = 9; h <= 23; h++) { const i = wx.hourly.time.indexOf(date + 'T' + String(h).padStart(2, '0') + ':00'); if (i >= 0 && wx.hourly.precipitation_probability[i] >= 60) return 'Regen ab ca. ' + h + ' Uhr'; } return 'Tagsüber eher trocken'; }
  function renderWxChip() {
    const el = $('wx-chip'); if (!el) return;
    const iso = new Date(amsNowMin() * 60000).toISOString();
    const h = wxHour(iso.slice(0, 10), iso.slice(11, 13));
    el.innerHTML = h ? `${ic(WX(h.code)[0])}<span>${h.t}°</span>` : `${ic('cloud-sun')}<span class="lbl">Wetter</span>`;
    el.title = h ? 'Jetzt ' + h.t + '°, ' + WX(h.code)[1] + ' · Wetter öffnen' : 'Wetter';
    el.setAttribute('aria-current', String(ui.tab === 'wetter'));
  }
  function loadWeather() {
    fetch('/api/weather?start=2026-12-04&end=2026-12-07').then((r) => r.json()).then((j) => { if (j && j.daily) { wx = j; store.set('ams_wx', j); renderDay(); renderWx(); renderWxChip(); } }).catch(() => {});
  }

  // ---------- Franken ----------
  let fx = store.get('ams_fx', null); let showChf = store.get('ams_chf', false);
  const chfNum = (n) => (Math.round(n * (fx ? fx.rate : 0) * 20) / 20).toLocaleString('de-CH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  function px(str) {
    if (!showChf || !fx || !str) return str;
    const conv = (x) => chfNum(parseFloat(String(x).replace(',', '.')));
    return String(str).replace(/(\d{1,4}(?:[.,]\d{1,2})?)(\s?[–-]\s?(\d{1,4}(?:[.,]\d{1,2})?))?\s?€/g, (m, a, r, b) => conv(a) + (b ? '–' + conv(b) : '') + ' CHF')
      .replace(/€\s?(\d{1,4}(?:[.,]\d{1,2})?)/g, (m, a) => conv(a) + ' CHF').replace(/\bEUR\s?(\d{1,4})(\s?[–-]\s?(\d{1,4}))?/g, (m, a, r, b) => conv(a) + (b ? '–' + conv(b) : '') + ' CHF');
  }
  window.toggleCur = () => {
    if (!fx) { toast('Wechselkurs noch nicht geladen'); loadFx(); return; }
    showChf = !showChf; store.set('ams_chf', showChf); $('cur-btn').setAttribute('aria-pressed', String(showChf));
    toast(showChf ? 'Preise in CHF (1 € = ' + fx.rate.toFixed(4).replace('.', ',') + ' CHF, EZB ' + fx.date + ')' : 'Preise in Euro');
    renderAll(); renderBudgetChart();
  };
  function loadFx() { fetch('/api/fx').then((r) => r.json()).then((j) => { if (j && j.rate) { fx = j; store.set('ams_fx', j); if (showChf) renderAll(); } }).catch(() => {}); }

  // ---------- Öffnungszeiten (Google) ----------
  const WD = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
  function openState(hours, atMin) {
    if (!hours || !hours.length) return null;
    const d = new Date(atMin * 60000); const w = d.getUTCDay() * 1440 + d.getUTCHours() * 60 + d.getUTCMinutes();
    const per = hours.map((h) => { const o = (h[0] || 0) * 1440 + (h[1] || 0) * 60 + (h[2] || 0); let c = h[3] == null ? o + 10080 : h[3] * 1440 + (h[4] || 0) * 60 + (h[5] || 0); if (c <= o) c += 10080; return [o, c]; });
    for (const [o, c] of per) for (const x of [w, w + 10080]) if (x >= o && x < c) { if (c - o >= 10080) return { open: true, text: 'Rund um die Uhr offen' }; const cm = c % 1440; return { open: true, soon: c - x <= 60, text: (c - x <= 60 ? 'Schliesst bald, ' : 'Offen bis ') + String(Math.floor(cm / 60)).padStart(2, '0') + ':' + String(cm % 60).padStart(2, '0') }; }
    let best = null; for (const [o] of per) { const diff = ((o - w) % 10080 + 10080) % 10080; if (best === null || diff < best[0]) best = [diff, o]; }
    if (!best) return { open: false, text: 'Geschlossen' };
    const od = Math.floor((best[1] % 10080) / 1440); const om = best[1] % 1440; const hhmm = String(Math.floor(om / 60)).padStart(2, '0') + ':' + String(om % 60).padStart(2, '0');
    return { open: false, text: 'Geschlossen · öffnet ' + (best[0] < 1440 - (w % 1440) ? '' : WD[od] + ' ') + hhmm };
  }

  // ---------- Website-Vorschau ----------
  const pvCache = new Map(); const pvQueue = []; let pvActive = 0;
  function pvGet(url) {
    if (pvCache.has(url)) return pvCache.get(url);
    const p = new Promise((resolve) => { pvQueue.push([url, resolve]); pvPump(); });
    pvCache.set(url, p); return p;
  }
  function pvPump() {
    while (pvActive < 4 && pvQueue.length) {
      const [url, resolve] = pvQueue.shift(); pvActive++;
      fetch('/api/preview?url=' + enc(url)).then((r) => r.json()).catch(() => ({})).then((d) => { d.done = true; pvCache.set(url, Promise.resolve(d)); pvCache.get(url).v = d; resolve(d); pvActive--; pvPump(); });
    }
  }
  const gpCache = new Map(); let gpOff = false; const gpQueue = []; let gpActive = 0;
  function gpGet(q, lat, lng) {
    if (gpOff) return Promise.resolve({ disabled: true });
    if (gpCache.has(q)) return gpCache.get(q);
    const pr = new Promise((resolve) => { gpQueue.push([q, lat, lng, resolve]); gpPump(); });
    gpCache.set(q, pr); return pr;
  }
  function gpPump() {
    while (gpActive < 3 && gpQueue.length) {
      const [q, lat, lng, resolve] = gpQueue.shift(); gpActive++;
      fetch('/api/gplace?q=' + enc(q) + (lat ? '&lat=' + lat + '&lng=' + lng : '')).then((r) => r.json()).catch(() => ({})).then((d) => {
        if (d.disabled) gpOff = true; const done = Promise.resolve(d); done.v = d; gpCache.set(q, done); resolve(d); gpActive--; gpPump();
      });
    }
  }
  const fmtCount = (n) => Number(n || 0).toLocaleString('de-DE');
  function gpApplyRating(el, d) {
    if (!d) return;
    const maps = safeLink(d.maps); let html = '';
    if (d.rating) html += `<a class="chip star" ${maps ? `href="${esc(maps)}" target="_blank" rel="noopener"` : ''} title="Google-Bewertung">${ic('star')}${esc(String(d.rating).replace('.', ','))} (${fmtCount(d.count)}) Google</a>`;
    const at = el.dataset.at ? +el.dataset.at : amsNowMin();
    const os = openState(d.hours, at);
    if (os) html += `<span class="chip ${os.open ? (os.soon ? 'warn' : 'ok') : 'red'}" title="${esc((d.hoursText || []).join(' · '))}">${ic('clock')}${el.dataset.at ? esc('Um ' + hm(at) + ': ') : ''}${esc(os.text)}</span>`;
    if (html) el.innerHTML = html;
  }
  function imgInto(el, src, credit, creditHref) {
    const kind = el.dataset.pv; const cls = kind === 'card' ? 'cimg' : kind === 'thumb' ? 'thumb' : 'exthumbimg';
    const img = new Image(); img.className = cls; img.alt = ''; img.decoding = 'async';
    img.onload = () => { if (img.naturalWidth < 120) return; el.innerHTML = ''; el.appendChild(img); if (kind !== 'ex' && credit) { const c = document.createElement(creditHref ? 'a' : 'span'); c.className = 'pcredit'; if (creditHref) { c.href = creditHref; c.target = '_blank'; c.rel = 'noopener nofollow'; } c.textContent = credit; el.appendChild(c); } el.classList.add('has'); };
    img.onerror = () => { el.dataset.imgFail = '1'; if (el._fallback) el._fallback(); };
    img.src = src;
  }
  function pvApply(el, d) {
    if (el.dataset.pvDone) return; el.dataset.pvDone = '1';
    const kind = el.dataset.pv;
    if (kind === 'menu' || kind === 'menu-s') {
      const isMenu = (d.menuItems || []).length; const rows = isMenu ? d.menuItems : (d.ticketItems || []);
      if (!rows.length) { el.remove(); return; }
      const src = isMenu ? d.menu : d.tickets; const n = kind === 'menu-s' ? 3 : 5;
      const row = (r) => `<div class="mrow"><span>${esc(r[0])}</span><b>${esc(px(r[1]))}</b></div>`;
      el.innerHTML = `<div class="mhead">${ic(isMenu ? 'utensils' : 'ticket')}${isMenu ? 'Aus der Speisekarte' : 'Preise laut Website'}<a href="${esc(safeHttp(src))}" target="_blank" rel="noopener nofollow">ganz ansehen ↗</a></div>${rows.slice(0, n).map(row).join('')}${rows.length > n && kind === 'menu' ? `<details><summary>${rows.length - n} weitere</summary>${rows.slice(n).map(row).join('')}</details>` : ''}`;
      el.classList.add('has');
      return;
    }
    if (kind === 'links') {
      const b = [];
      if (safeHttp(d.menu)) b.push(`<a class="btn sm" target="_blank" rel="noopener nofollow" href="${esc(d.menu)}">${ic('utensils')}Speisekarte${d.menuPdf ? ' (PDF)' : ''}</a>`);
      if (safeHttp(d.tickets)) b.push(`<a class="btn sm" target="_blank" rel="noopener nofollow" href="${esc(d.tickets)}">${ic('ticket')}Tickets & Preise</a>`);
      if (safeHttp(d.reserve) && d.reserve !== d.tickets) b.push(`<a class="btn sm" target="_blank" rel="noopener nofollow" href="${esc(d.reserve)}">${ic('calendar-days')}Reservieren</a>`);
      el.innerHTML = b.join('');
      return;
    }
    if (!safeLink(d.image)) return;
    imgInto(el, '/api/img?url=' + enc(d.image), 'Bild: ' + domainOf(d.url || el.dataset.url), d.url || el.dataset.url);
  }
  const pvObs = 'IntersectionObserver' in window ? new IntersectionObserver((ents) => ents.forEach((e) => { if (!e.isIntersecting) return; pvObs.unobserve(e.target); const el = e.target; pvGet(el.dataset.url).then((d) => pvApply(el, d)); }), { rootMargin: '300px' }) : null;
  function gpScan(root) {
    (root || document).querySelectorAll('[data-gp]:not([data-gp-done])').forEach((el) => {
      el.dataset.gpDone = '1';
      const run = () => gpGet(el.dataset.q, el.dataset.lat, el.dataset.lng).then((d) => {
        if (el.dataset.gp === 'rating') return gpApplyRating(el, d);
        // Bild: Google-Foto, sonst Website-Vorschau
        if (d && d.photo) { el._fallback = () => { if (el.dataset.url) { el.removeAttribute('data-pv-done'); el.dataset.pv = el.dataset.gpKind; pvGet(el.dataset.url).then((p) => pvApply(el, p)); } }; imgInto(el, '/api/gphoto?name=' + enc(d.photo), 'Foto: ' + (d.photoBy || 'Google') + ' · Google', safeLink(d.maps)); }
        else if (el.dataset.url) pvGet(el.dataset.url).then((p) => pvApply(el, p));
      });
      if (pvObs2) pvObs2.observe(el); else run();
      el._run = run;
    });
  }
  const pvObs2 = 'IntersectionObserver' in window ? new IntersectionObserver((ents) => ents.forEach((e) => { if (!e.isIntersecting) return; pvObs2.unobserve(e.target); e.target._run && e.target._run(); }), { rootMargin: '300px' }) : null;
  function pvScan(root) {
    gpScan(root);
    (root || document).querySelectorAll('[data-pv]:not([data-pv-done]):not([data-gp])').forEach((el) => {
      const c = pvCache.get(el.dataset.url);
      if (c && c.v) { pvApply(el, c.v); return; }
      if (pvObs) pvObs.observe(el); else pvGet(el.dataset.url).then((d) => pvApply(el, d));
    });
  }
  const webBtns = (web) => (web ? `<a class="btn sm" target="_blank" rel="noopener nofollow" href="${esc(web)}">${ic('external-link')}Website</a><span class="pvlinks" data-pv="links" data-url="${esc(web)}"></span>` : '');

  // ---------- Bausteine ----------
  function socialBar(it, mapKey) {
    const votes = list('vote').filter((v) => v.target === it.id);
    const up = votes.filter((v) => v.val > 0); const down = votes.filter((v) => v.val < 0);
    const mine = votes.find((v) => v.uid === me.uid);
    const comments = list('comment').filter((c) => c.target === it.id).sort((a, b) => a.ts - b.ts);
    const names = (arr) => esc(arr.map((v) => v.author).join(', '));
    let html = `<div class="social">
      <button class="btn sm" onclick="selectOnMap('${mapKey}','${it.id}')">${ic('map-pin')}Karte</button>
      <a class="btn sm" href="${esc(gSearch(it.q || it.name))}" target="_blank" rel="noopener">${ic('map')}Maps</a>${webBtns(siteOf(it))}
      <button class="btn sm ${mine && mine.val > 0 ? 'on-ok' : ''}" onclick="vote('${it.id}',1)" aria-label="Dafür">${ic('thumbs-up')}${up.length}</button>
      <button class="btn sm ${mine && mine.val < 0 ? 'on-red' : ''}" onclick="vote('${it.id}',-1)" aria-label="Dagegen">${ic('thumbs-down')}${down.length}</button>
      <button class="btn sm ${ui.open.has(it.id) ? 'on-red' : ''}" onclick="toggleComments('${it.id}')" aria-label="Kommentare">${ic('message-circle')}${comments.length}</button>
      <button class="btn sm" onclick="addPhoto('${it.id}')" aria-label="Foto hinzufügen">${ic('camera')}${photosOf(it.id).length || ''}</button>
      <span class="spacer"></span>
      <button class="iconbtn" onclick="editItem('${it.type}','${it.id}')" title="Bearbeiten" aria-label="Bearbeiten">${ic('pencil')}</button>
      <button class="iconbtn" onclick="deleteItem('${it.id}')" title="Löschen" aria-label="Löschen">${ic('trash-2')}</button>
    </div>`;
    if (up.length || down.length) html += `<div class="voters">${up.length ? 'Dafür: ' + names(up) : ''}${up.length && down.length ? ' · ' : ''}${down.length ? 'Dagegen: ' + names(down) : ''}</div>`;
    if (ui.open.has(it.id)) {
      html += `<div class="comments">${comments.map((c) => `
        <div class="comment"><b>${esc(c.author || 'Jemand')}</b><time>${esc(new Date(c.ts).toLocaleString('de-DE', { weekday: 'short', hour: '2-digit', minute: '2-digit' }))}</time>
          ${c.uid === me.uid ? `<button class="small muted" style="text-decoration:underline;margin-left:6px" onclick="deleteItem('${c.id}')">löschen</button>` : ''}
          <p>${esc(c.text)}</p></div>`).join('') || '<div class="small muted">Noch keine Kommentare.</div>'}
        <form class="cform" onsubmit="addComment(event,'${it.id}')"><input name="c" maxlength="500" placeholder="Kommentar schreiben…" aria-label="Kommentar" /><button class="btn red sm">Senden</button></form>
      </div>`;
    }
    return html;
  }
  function filterBtns(elId, opts, current, fn) {
    $(elId).innerHTML = opts.map(([v, l]) => `<button class="fbtn" aria-pressed="${v === current}" onclick="${fn}('${v}')">${esc(l)}</button>`).join('');
  }
  window.setDay = (d) => { ui.day = d; store.set('ams_day', d); ui.sel.plan = null; renderAll(); };
  window.setFoodArea = (v) => { ui.foodArea = v; renderAll(); };
  window.setFoodCat = (v) => { ui.foodCat = v; renderAll(); };
  window.setFoodCuisine = (v) => { ui.foodCuisine = v; renderAll(); };
  window.setAdult = (v) => { ui.adult = v; renderAll(); };
  window.editKeyed = (type, key) => { const it = keyItem(type, key); if (it) editItem(type, it.id); };
  window.deleteKeyed = async (type, key) => { const it = keyItem(type, key); if (!it) return; const used = list('food').filter((f) => f[type === 'area' ? 'area' : 'cuisine'] === key).length; if (used && !window.confirm(used + ' Spot(s) nutzen das noch. Trotzdem löschen? Die Spots bleiben erhalten.')) return; await delItems([it.id]); if (type === 'area') ui.foodArea = 'all'; else ui.foodCuisine = 'all'; renderAll(); };
  window.setShop = (v) => { ui.shop = v; renderAll(); };
  window.setClub = (v) => { ui.club = v; renderAll(); };
  window.setRule = (v) => { ui.rule = v; renderRules(); };

  // ---------- Hero ----------
  function renderCountdown() {
    const stops = allStops(); const now = amsNowMin();
    const first = stops[0]; const last = stops[stops.length - 1];
    let html = '';
    const startMin = Date.UTC(2026, 11, 4) / 60000;
    const fl = flightCd();
    if (fl) { cdTick(); return renderToday(stops, now, first); }
    if (now < startMin) { const d = Math.ceil((startMin - now) / 1440); html = `<b>${d}</b><span>${d === 1 ? 'Tag' : 'Tage'} bis Amsterdam</span>`; }
    else if (!last || now <= stopMin(last) + 240) { const day = Math.min(4, Math.floor((now - startMin) / 1440) + 1); html = `<b>Tag ${day}</b><span>von 4 – geniesst es</span>`; }
    else html = '<b>Tot ziens</b><span>bis zum nächsten Mal</span>';
    $('countdown').classList.remove('cd'); cdSig = ''; $('countdown').innerHTML = html;
    renderToday(stops, now, first);
  }

  // Countdown bis zum Abflug, sekundengenau. Amsterdam und Basel liegen im Dezember beide auf UTC+1.
  const flightUtc = (f) => { const [y, m, d] = DAYS[f.day].date.split('-').map(Number); const [hh, mm] = String(f.time).split(':').map(Number); return Date.UTC(y, m - 1, d, hh - 1, mm); };
  function flightCd() {
    const fls = allStops().filter((s) => s.flight).map((f) => ({ f, at: flightUtc(f) })).sort((a, b) => a.at - b.at);
    const out = fls[0]; const back = fls[fls.length - 1];
    if (out && Date.now() < out.at) return { ...out, label: 'Hinflug' };
    if (back && back !== out && Date.now() < back.at && back.at - Date.now() < 24 * 3600000) return { ...back, label: 'Rückflug' };
    return null;
  }
  let cdTimer = null; let cdSig = '';
  function cdTick() {
    const el = $('countdown'); if (!el) return;
    const fl = flightCd();
    if (!fl) { clearInterval(cdTimer); cdTimer = null; cdSig = ''; renderCountdown(); return; }
    const ms = Math.max(0, fl.at - Date.now()); const t = Math.floor(ms / 1000);
    const parts = [[Math.floor(t / 86400), 'Tage'], [Math.floor(t / 3600) % 24, 'Std.'], [Math.floor(t / 60) % 60, 'Min.'], [t % 60, 'Sek.']];
    const sig = fl.f.id;
    if (cdSig !== sig) {
      cdSig = sig; el.classList.add('cd');
      el.innerHTML = `<div class="cdlab">${fl.label} ${esc(fl.f.flight)} · ${esc(DAYS[fl.f.day].short)} ${esc(fl.f.time)} Uhr</div><div class="cdrow">${parts.map(([, l], i) => `<div class="cdseg"><b data-i="${i}"></b><span>${l}</span></div>`).join('')}</div>`;
    }
    parts.forEach(([v], i) => { const b = el.querySelector(`b[data-i="${i}"]`); const txt = String(v).padStart(i ? 2 : 1, '0'); if (b && b.textContent !== txt) b.textContent = txt; });
    if (!cdTimer) cdTimer = setInterval(cdTick, 1000);
  }

  function renderToday(stops, now, first) {
    const el = $('today'); if (!el) return;
    if (!stops.length) { el.innerHTML = '<div><div class="kicker">' + ic('clock') + 'Heute</div><div class="t">Noch kein Plan</div></div>'; return; }
    const startMin = stopMin(first);
    const nextIdx = stops.findIndex((s) => stopMin(s) > now);
    const fmtIn = (m) => (m < 60 ? `in ${m} Min.` : m < 1440 ? `in ${Math.floor(m / 60)} Std. ${m % 60 ? (m % 60) + ' Min.' : ''}` : `in ${Math.ceil(m / 1440)} Tagen`);
    let kicker, title, meta, acts;
    if (now < startMin - 12 * 60) {
      const done = list('check').filter((c) => c.done).length; const total = list('check').length;
      kicker = ic('sparkles') + 'Countdown';
      title = `Erster Stopp: Freitag ${esc(first.time)}`;
      meta = `${esc(first.name)} · Checkliste ${done}/${total} erledigt`;
      acts = `<button class="btn" onclick="switchTab('plan');document.getElementById('checklist').scrollIntoView({behavior:'smooth'})">${ic('list-checks')}Checkliste</button><a class="btn red" target="_blank" rel="noopener" href="${esc(gDir('', first.q || first.name))}">${ic('navigation')}Route zum ersten Stopp</a>`;
    } else if (nextIdx === -1) {
      kicker = ic('star') + 'Das wars';
      title = 'Gute Heimreise!'; meta = 'Kommentiert noch eure Highlights bei den Stopps.'; acts = '';
    } else {
      const next = stops[nextIdx]; const prev = stops[nextIdx - 1];
      const mins = stopMin(next) - now;
      kicker = ic('clock') + (prev && now - stopMin(prev) < 180 ? 'Jetzt: ' + esc(prev.name) : 'Als nächstes');
      title = `${esc(DAYS[next.day].short)} ${esc(next.time)} · ${esc(next.name)}`;
      meta = `${fmtIn(mins)}${next.price ? ' · ' + esc(next.price) : ''}`;
      acts = `<button class="btn" onclick="jumpTo('${next.id}')">${ic('arrow-right')}Im Plan</button><a class="btn red" target="_blank" rel="noopener" href="${esc(gDir('', next.q || next.name))}">${ic('navigation')}Route ab hier</a>`;
    }
    el.innerHTML = `<div><div class="kicker">${kicker}</div><div class="t">${title}</div><div class="m">${meta}</div></div><div class="acts">${acts}</div>`;
  }
  window.jumpTo = (id) => { const s = items[id]; if (!s) return; switchTab('plan'); ui.day = s.day; renderAll(); setTimeout(() => flashCard(id), 60); };

  // ---------- Render: Tagesplan ----------
  function renderDay() {
    $('day-btns').innerHTML = Object.entries(DAYS).map(([k, d]) => `<button class="day" aria-pressed="${k === ui.day}" onclick="setDay('${k}')"><div class="dn">${d.short} ${d.dn}.</div><div class="dl">${d.label}${(() => { const w = wxDay(d.date); return w ? ` <span class="dw">${ic(WX(w.code)[0])}${w.max}°</span>` : ''; })()}</div><span class="ds">${esc(d.sub)}</span></button>`).join('');
    const d = DAYS[ui.day]; const now = amsNowMin();
    const pq = (ui.q.plan || '').trim().toLowerCase();
    const stops = pq ? allStops().filter((s) => pq.split(/\s+/).every((w) => (hay(s) + ' ' + DAYS[s.day].label + ' ' + s.time).toLowerCase().includes(w))) : dayStops(ui.day);
    const nextId = (allStops().find((s) => stopMin(s) > now) || {}).id;
    const walk = stops.length > 1 ? 'https://www.google.com/maps/dir/' + stops.map((s) => enc(s.q || s.name)).join('/') : '';
    let html = pq ? `<div class="dayhead"><div><h2 class="h2">Suche im Plan</h2><p class="lead" style="margin:0">${stops.length} Treffer an allen Tagen</p></div></div>` : `<div class="dayhead"><div><h2 class="h2">${esc(d.label)}, ${d.dn}. Dezember</h2><p class="lead" style="margin:0">${esc(d.title)}</p>${(() => { const w = wxDay(d.date); return w ? `<p class="wxline">${ic(WX(w.code)[0])}<b>${esc(WX(w.code)[1])}, ${w.max}° / ${w.min}°</b> · Regen ${w.rain} %${w.mm ? ' (' + String(w.mm).replace('.', ',') + ' mm)' : ''} · Wind bis ${w.wind} km/h · ${esc(wxRainStart(d.date))}${w.rain >= 50 ? ` · ${ic('umbrella')}Schirm einpacken` : ''}</p>` : ''; })()}</div>
      <div class="row">${walk ? `<a class="btn" target="_blank" rel="noopener" href="${esc(walk)}">${ic('route')}Tagesroute</a>` : ''}<button class="btn" onclick="downloadIcs('${ui.day}')">${ic('download')}Kalender</button></div></div>`;
    if (pq) html = html.replace(/<div class="row">[\s\S]*$/, '');
    html += '<div class="stops">';
    if (!stops.length) html += `<div class="empty" style="margin-top:16px">${pq ? 'Nichts im Plan gefunden.' : 'Noch keine Stopps für diesen Tag.'}</div>`;
    stops.forEach((s, i) => { html += stopCard(s, i, pq ? null : stops[i - 1], nextId, pq); });
    html += '</div>';
    if (!pq && stops.length) html += legsSection(stops);
    $('day-content').innerHTML = html;
    rtScan();
  }

  // ---------- ÖV-Verbindungen ----------
  const coordOf = (it) => (typeof it.lat === 'number' ? { lat: it.lat, lng: it.lng } : osmCoords(it.name));
  const hm = (m) => { const d = new Date(m * 60000); return String(d.getUTCHours()).padStart(2, '0') + ':' + String(d.getUTCMinutes()).padStart(2, '0'); };
  const isoLocal = (m) => new Date(m * 60000).toISOString().slice(0, 16) + ':00';
  function legsSection(stops) {
    const legs = [];
    for (let i = 1; i < stops.length; i++) if (!stops[i - 1].flight && !stops[i].flight && !stops[i].offmap) legs.push({ a: stops[i - 1], b: stops[i], t: stopMin(stops[i]) - 5, by: 'arrive', label: 'Ankunft bis ' + stops[i].time });
    const last = stops[stops.length - 1];
    if (last && ui.day !== 'mon') legs.push({ a: last, b: { name: 'Hotel (ibis City West)', q: HOTEL.q, lat: HOTEL.lat, lng: HOTEL.lng }, t: stopMin(last) + 150, by: 'depart', label: 'Heimweg, Abfahrt ca. ' + hm(stopMin(last) + 150), home: true });
    const rows = legs.map((L) => {
      const ca = coordOf(L.a); const cb = coordOf(L.b);
      const link = gDir(L.a.q || L.a.name, L.b.q || L.b.name, 'transit');
      const near = ca && cb && Math.abs(ca.lat - cb.lat) < 0.0012 && Math.abs(ca.lng - cb.lng) < 0.0018;
      const attrs = ca && cb && !near ? `data-rt="${ca.lat.toFixed(5)},${ca.lng.toFixed(5)}|${cb.lat.toFixed(5)},${cb.lng.toFixed(5)}|${isoLocal(L.t)}|${L.by}"` : '';
      return `<div class="leg" ${attrs}>
        <div class="leghead"><b>${esc(L.a.name)}</b>${ic('arrow-right')}<b>${esc(L.b.name)}</b><span class="small muted">${esc(L.label)}</span></div>
        <div class="legbody">${near ? `<span class="lstep walk">${ic('footprints')}Gleich nebenan, zu Fuss</span>` : attrs ? '<span class="small muted">Verbindung wird gesucht …</span>' : '<span class="small muted">Kein Kartenpunkt, nur Link verfügbar.</span>'}</div>
        <a class="btn sm" target="_blank" rel="noopener" href="${esc(link)}">${ic('navigation')}In Google Maps</a>
      </div>`;
    }).join('');
    return `<section class="legs"><div class="row between" style="align-items:flex-end"><div><h3 class="h3">${ic('train-front', 'ic')} ÖV-Verbindungen</h3><p class="small muted" style="margin:0">Verbindung so, dass ihr ca. 5 Min. vor dem nächsten Stopp ankommt. Am Reisetag kurz in der GVB- oder 9292-App gegenchecken (Metro-Umleitung 04.–06.12.).</p></div></div>${rows || '<p class="muted">Nur ein Stopp an diesem Tag.</p>'}<p class="small muted" id="rt-note" hidden></p></section>`;
  }
  const rtCache = new Map(); let rtOff = false;
  function rtIcon(type) { return /SUBWAY|METRO/.test(type) ? 'train-front-tunnel' : /TRAM|LIGHT_RAIL/.test(type) ? 'tram-front' : /FERRY/.test(type) ? 'ship' : /BUS/.test(type) ? 'bus' : 'train-front'; }
  function rtRender(el, d) {
    const body = el.querySelector('.legbody');
    if (!d || d.error || d.disabled || d.none) {
      if (d && (d.disabled || d.notEnabled)) { rtOff = true; const n = $('rt-note'); if (n) { n.hidden = false; n.textContent = 'Live-Verbindungen sind noch nicht aktiv: In Google Cloud muss zusätzlich die «Routes API» eingeschaltet und beim Schlüssel erlaubt werden. Bis dahin hilft der Google-Maps-Knopf.'; } }
      body.innerHTML = `<span class="small muted">${d && d.none ? 'Keine ÖV-Verbindung gefunden, wohl zu Fuss.' : 'Verbindung gerade nicht abrufbar.'}</span>`;
      return;
    }
    const st = d.steps.map((x) => x.m === 'W'
      ? `<span class="lstep walk">${ic('footprints')}${x.min} Min. zu Fuss</span>`
      : `<span class="lstep tr"><span class="lline" style="${x.color ? `background:${esc(x.color)};color:${esc(x.text || '#fff')}` : ''}">${ic(rtIcon(x.type))}${esc(((x.vehicle ? x.vehicle.replace(/Straßenbahn/g, 'Tram').replace(/ß/g, 'ss') + ' ' : '') + x.line))}</span><span><b>${esc(x.dep)}</b> ${esc(String(x.from).replace(/ß/g, 'ss'))} → <b>${esc(x.arr)}</b> ${esc(String(x.to).replace(/ß/g, 'ss'))}${x.head ? ` <span class="muted">(Richtung ${esc(String(x.head).replace(/ß/g, 'ss'))})</span>` : ''}${x.stops ? ` · ${x.stops} Halte` : ''}</span></span>`).join('');
    const tr = d.steps.filter((x) => x.m === 'T');
    body.innerHTML = `<div class="legsum"><b>${d.min} Min.</b>${tr.length ? ` · ${tr.length === 1 ? 'direkt' : (tr.length - 1) + '× umsteigen'}` : ' · nur zu Fuss'}${tr[0] && tr[0].dep ? ` · los um ${esc(tr[0].dep)}` : ''}</div>${st}`;
  }
  function rtScan() {
    document.querySelectorAll('.leg[data-rt]').forEach((el) => {
      const key = el.dataset.rt;
      if (rtOff) { rtRender(el, { disabled: true }); return; }
      if (!rtCache.has(key)) {
        const [o, d, t, by] = key.split('|');
        rtCache.set(key, fetch('/api/route?o=' + o + '&d=' + d + '&t=' + enc(t) + '&by=' + by).then((r) => r.json()).catch(() => ({ error: 'Netz' })));
      }
      rtCache.get(key).then((d) => { if (document.body.contains(el)) rtRender(el, d); });
    });
  }

  function stopCard(s, i, prev, nextId, pq) {
    return `<article class="stop ${s.id === nextId ? 'now' : ''}" id="card-${s.id}">
        <div><div class="time">${esc(s.time)}</div><div class="idx">${i + 1}</div></div>
        <div>
          <div class="body"><div>
            <h4>${esc(s.name)}</h4>
            <div class="meta">${pq ? `<span class="chip price">${esc(DAYS[s.day].short + ' ' + DAYS[s.day].dn + '.')}</span>` : ''}${s.area ? `<span class="chip">${ic('map-pin')}${esc(s.area)}</span>` : ''}${s.price ? `<span class="chip price">${ic('ticket')}${esc(px(s.price))}</span>` : ''}${s.id === nextId ? `<span class="chip warn">${ic('clock')}Als nächstes</span>` : ''}${(() => { const w = wxHour(DAYS[s.day].date, s.time); return w ? `<span class="chip" title="${esc(WX(w.code)[1])}">${ic(WX(w.code)[0])}${w.t}°${w.rain >= 40 ? ' · ' + w.rain + ' %' : ''}</span>` : ''; })()}<span class="gpr" data-gp="rating" data-q="${esc(gq(s))}" ${geo(s)} data-at="${stopMin(s)}">${s.rating ? `<span class="chip star">${ic('star')}${esc(s.rating)}</span>` : ''}</span></div>
            ${s.priceSrc ? `<div class="src">Preis-Quelle: ${esc(s.priceSrc)}</div>` : ''}
            ${s.desc ? `<p>${esc(s.desc)}</p>` : ''}
            ${siteOf(s) ? `<div class="menuex" data-pv="menu" data-url="${esc(siteOf(s))}"></div>` : ''}
            ${photoStrip(s)}
            ${s.flight ? `<a class="btn sm red" style="margin-bottom:10px" target="_blank" rel="noopener" href="https://www.flightradar24.com/data/flights/${esc(String(s.flight).toLowerCase())}">${ic('clock')}Flugstatus live</a>` : ''}
            ${prev && !prev.flight && !s.flight && !s.offmap && !prev.offmap ? `<a class="btn sm red" style="margin-bottom:10px" target="_blank" rel="noopener" href="${esc(gDir(prev.q || prev.name, s.q || s.name))}">${ic('navigation')}Route von ${esc(prev.name.length > 26 ? prev.name.slice(0, 26) + '…' : prev.name)}</a>` : ''}
          </div>${photo(s, 'thumb') || `<div class="thumbw pvthumb" data-pv="thumb" data-gp="img" data-gp-kind="thumb" data-q="${esc(gq(s))}" ${geo(s)} data-url="${esc(siteOf(s))}"></div>`}</div>
          ${socialBar(s, 'plan')}
        </div>
      </article>`;
  }

  function renderChecklist() {
    const checks = list('check').sort(byOrder);
    const done = checks.filter((c) => c.done).length;
    $('check-count').textContent = `${done} von ${checks.length} erledigt.`;
    $('checklist').innerHTML = checks.map((c) => `
      <div class="check ${c.done ? 'done' : ''}">
        <button class="box" onclick="toggleCheck('${c.id}')" aria-label="${c.done ? 'Nicht erledigt' : 'Erledigt'}">${c.done ? ic('check') : ''}</button>
        <button class="tx" onclick="toggleCheck('${c.id}')">${c.done ? `<s>${esc(c.text)}</s>` : esc(c.text)}${c.done && c.by ? `<span class="by">erledigt von ${esc(c.by)}</span>` : ''}</button>
        <button class="iconbtn" onclick="editItem('check','${c.id}')" aria-label="Bearbeiten">${ic('pencil')}</button>
        <button class="iconbtn" onclick="deleteItem('${c.id}')" aria-label="Löschen">${ic('trash-2')}</button>
      </div>`).join('') || '<div class="empty">Checkliste ist leer.</div>';
  }

  // ---------- Render: Spots ----------
  function spotCard(s, mapKey, color, chips, sub) {
    return `<article class="card ${s.age === '21plus' ? 'warn' : ''}" id="card-${s.id}">
      ${photo(s, 'cimg') || `<div class="pvtop" data-pv="card" data-gp="img" data-gp-kind="card" data-q="${esc(gq(s))}" ${geo(s)} data-url="${esc(siteOf(s))}"><div class="cband" style="background:${color}"></div></div>`}
      <div class="cb">
        <div class="meta" style="margin:0">${chips}<span class="gpr" data-gp="rating" data-q="${esc(gq(s))}" ${geo(s)}>${s.rating ? `<span class="chip star">${ic('star')}${esc(s.rating)}</span>` : ''}</span></div>
        <h3>${esc(s.name)}</h3>
        ${sub}
        ${s.priceSrc ? `<div class="src" style="margin:0">Preis-Quelle: ${esc(s.priceSrc)}</div>` : ''}
        ${s.desc ? `<p class="d">${esc(s.desc)}</p>` : '<p class="d"></p>'}
        ${siteOf(s) ? `<div class="menuex" data-pv="menu" data-url="${esc(siteOf(s))}"></div>` : ''}
        ${photoStrip(s)}
        ${socialBar(s, mapKey)}
      </div>
    </article>`;
  }
  const hay = (s) => [s.name, s.desc, s.areaLabel, s.area, s.price, s.hours, s.music, s.badge, s.payment, s.kind, s.age === '21plus' ? '21+' : '18+', (keyItem('cuisine', s.cuisine) || {}).name, (keyItem('area', s.area) || {}).name].filter(Boolean).join(' ').toLowerCase();
  const matchQ = (s, k) => { const q = (ui.q[k] || '').trim().toLowerCase(); return !q || q.split(/\s+/).every((w) => hay(s).includes(w)); };
  const filteredFood = () => list('food').filter((s) => matchQ(s, 'food') && (ui.foodArea === 'all' || s.area === ui.foodArea) && (ui.foodCat === 'all' || s.cat === ui.foodCat) && (ui.foodCuisine === 'all' || s.cuisine === ui.foodCuisine)).sort(byName);
  const filteredAdult = () => list('adult').filter((s) => matchQ(s, 'adult') && (ui.adult === 'all' || s.kind === ui.adult)).sort((a, b) => ADULT_KINDS.findIndex((k) => k[0] === a.kind) - ADULT_KINDS.findIndex((k) => k[0] === b.kind) || byName(a, b));
  const filteredShops = () => list('shop').filter((s) => matchQ(s, 'shop') && (ui.shop === 'all' || s.cat === ui.shop)).sort(byName);
  const filteredClubs = () => list('club').filter((s) => matchQ(s, 'club') && (ui.club === 'all' || s.age === ui.club)).sort((a, b) => String(a.age).localeCompare(String(b.age)) || byName(a, b));
  const FOOD_COL = { streetfood: '#D2001F', sitdown: '#1D4E89', brunch: '#E8A317' };
  const cuName = (k) => (keyItem('cuisine', k) || {}).name || '';
  const foodCard = (s) => spotCard(s, 'food', FOOD_COL[s.cat] || '#D2001F',
    `${s.price ? `<span class="chip price">${esc(px(s.price))}</span>` : ''}${s.cuisine && cuName(s.cuisine) ? `<span class="chip">${ic('utensils')}${esc(cuName(s.cuisine))}</span>` : ''}<span class="chip">${esc((FOOD_CATS.find((c) => c[0] === s.cat) || ['', ''])[1])}</span>`,
    `<div class="where">${ic('map-pin')}${esc(s.areaLabel || '')}${s.hours ? ` · ${ic('clock')}${esc(s.hours)}` : ''}</div>`);
  const adultCard = (s) => spotCard(s, 'night', '#9D174D',
    `<span class="chip">${ic(ADULT_ICON[s.kind] || 'info')}${esc((ADULT_KINDS.find((k) => k[0] === s.kind) || ['', 'Sonstiges'])[1])}</span>${s.price ? `<span class="chip price">${esc(px(s.price))}</span>` : ''}`,
    `<div class="where">${ic('map-pin')}${esc(s.areaLabel || '')}${s.hours ? ` · ${ic('clock')}${esc(s.hours)}` : ''}</div>`);
  const shopCard = (s) => spotCard(s, 'night', '#13804B',
    `<span class="chip ok">${ic(s.cat === 'quality' ? 'star' : 'sofa')}${esc(s.badge || (s.cat === 'quality' ? 'Qualität' : 'Lounge'))}</span>${s.payment ? `<span class="chip">${esc(s.payment)}</span>` : ''}`,
    `<div class="where">${ic('map-pin')}${esc(s.areaLabel || '')}</div>`);
  const clubCard = (s) => spotCard(s, 'night', s.age === '21plus' ? '#141414' : '#7C3AED',
    `<span class="chip ${s.age === '21plus' ? 'red' : 'ok'}">${s.age === '21plus' ? ic('triangle-alert') + 'Erst ab 21' : ic('circle-check') + 'Ab 18'}</span>${s.music ? `<span class="chip">${ic('music')}${esc(s.music)}</span>` : ''}`,
    `<div class="where">${ic('map-pin')}${esc(s.areaLabel || '')}</div>`);
  function cardFor(it) {
    if (!it) return '';
    if (it.type === 'stop') { const ds = dayStops(it.day); const i = ds.findIndex((x) => x.id === it.id); return `<div class="stops">${stopCard(it, i, ds[i - 1] || null, null, false)}</div>`; }
    return { food: foodCard, adult: adultCard, shop: shopCard, club: clubCard }[it.type](it);
  }
  const selOpen = {};
  function showSel(k, id, quiet) {
    const slot = $('sel-' + k); const it = items[id];
    if (!slot) return;
    if (!it) { slot.innerHTML = ''; delete selOpen[k]; return; }
    selOpen[k] = id;
    slot.innerHTML = `<div class="selhead"><span>${ic('map-pin')}Auf der Karte ausgewählt</span><button class="btn sm" onclick="flashCard('${id}')">In der Liste</button><button class="iconbtn" onclick="closeSel('${k}')" aria-label="Schliessen">${ic('x')}</button></div>` + cardFor(it).replace('id="card-' + id + '"', 'id="selcard-' + id + '"');
    pvScan(slot);
    if (!quiet) slot.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  window.closeSel = (k) => { delete selOpen[k]; $('sel-' + k).innerHTML = ''; };

  function renderFood() {
    const manage = (type, key, label) => (key !== 'all' && keyItem(type, key) ? `<button class="fbtn" onclick="editKeyed('${type}','${esc(key)}')" aria-label="${label} umbenennen">${ic('pencil')}</button><button class="fbtn" onclick="deleteKeyed('${type}','${esc(key)}')" aria-label="${label} löschen">${ic('trash-2')}</button>` : '');
    filterBtns('food-area', [['all', 'Alle Viertel']].concat(areaOpts()), ui.foodArea, 'setFoodArea');
    $('food-area').insertAdjacentHTML('beforeend', manage('area', ui.foodArea, 'Viertel') + `<button class="fbtn" onclick="editItem('area')">${ic('plus')}Viertel</button>`);
    filterBtns('food-cuisine', [['all', 'Alle Küchen']].concat(cuisineOpts()), ui.foodCuisine, 'setFoodCuisine');
    $('food-cuisine').insertAdjacentHTML('beforeend', manage('cuisine', ui.foodCuisine, 'Küche') + `<button class="fbtn" onclick="editItem('cuisine')">${ic('plus')}Küche</button>`);
    filterBtns('food-cat', FOOD_CATS, ui.foodCat, 'setFoodCat');
    $('food-grid').innerHTML = filteredFood().map(foodCard).join('') ||
      (ui.q.food ? '<div class="empty">Nichts gefunden. Weiter unten bei «Alle Restaurants in Amsterdam» gibt es mehr.</div>' : '<div class="empty">Keine Spots für diese Filter – oben «Alle» wählen.</div>');
  }
  function renderNight() {
    filterBtns('adult-filters', ADULT_KINDS, ui.adult, 'setAdult');
    $('adult-grid').innerHTML = filteredAdult().map(adultCard).join('') || '<div class="empty">Keine Einträge.</div>';
    filterBtns('shop-filters', SHOP_CATS, ui.shop, 'setShop');
    filterBtns('club-filters', CLUB_AGES, ui.club, 'setClub');
    $('shops-grid').innerHTML = filteredShops().map(shopCard).join('') || '<div class="empty">Keine Coffeeshops.</div>';
    $('clubs-grid').innerHTML = filteredClubs().map(clubCard).join('') || '<div class="empty">Keine Clubs.</div>';
  }
  function renderRules() {
    $('rules').innerHTML = Object.entries(RULES).map(([k, r]) => `<button class="rule" aria-pressed="${k === ui.rule}" onclick="setRule('${k}')">${ic(r.icon, '')}<b>${r.label}</b><em>${r.tag}</em></button>`).join('');
    const r = RULES[ui.rule];
    $('rule-detail').innerHTML = `<b>${r.title}</b><ul>${r.points.map((p) => `<li>${p}</li>`).join('')}</ul>`;
  }

  // ---------- Render: Infos ----------
  function renderInfos() {
    $('infos').innerHTML = list('info').sort(byOrder).map((i) => `
      <div class="info">
        <h3>${esc(i.name)}</h3>
        ${i.tel ? `<a class="tel" href="tel:${esc(String(i.tel).replace(/[^0-9+]/g, ''))}">${ic('phone', 'ic-l')}${esc(i.tel)}</a>` : ''}
        <p>${esc(i.text || '')}</p>
        <div class="row" style="justify-content:flex-end"><button class="iconbtn" onclick="editItem('info','${i.id}')" aria-label="Bearbeiten">${ic('pencil')}</button><button class="iconbtn" onclick="deleteItem('${i.id}')" aria-label="Löschen">${ic('trash-2')}</button></div>
      </div>`).join('') || '<div class="empty">Noch keine Infos.</div>';
    $('ics-btns').innerHTML = `<button class="btn red" onclick="downloadIcs('all')">${ic('download')}Ganzer Trip</button>` + Object.entries(DAYS).map(([k, d]) => `<button class="btn" onclick="downloadIcs('${k}')">${d.short} ${d.dn}.</button>`).join('');
  }

  // ---------- Kalender (.ics) ----------
  function downloadIcs(which) {
    const days = which === 'all' ? Object.keys(DAYS) : [which];
    const icsEsc = (s) => String(s || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/[,;]/g, (c) => '\\' + c);
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//amsti//Crew-Guide//DE', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Amsterdam Crew-Guide',
      'BEGIN:VTIMEZONE', 'TZID:Europe/Amsterdam', 'BEGIN:STANDARD', 'DTSTART:19701025T030000', 'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU', 'TZOFFSETFROM:+0200', 'TZOFFSETTO:+0100', 'END:STANDARD', 'END:VTIMEZONE'];
    days.forEach((d) => {
      const stops = dayStops(d);
      stops.forEach((s, i) => {
        const start = stopMin(s); const nxt = stops[i + 1]; let end = nxt ? stopMin(nxt) : start + 90;
        if (end <= start) end = start + 60;
        const f = (m) => new Date(m * 60000).toISOString().slice(0, 16).replace(/[-:]/g, '') + '00';
        lines.push('BEGIN:VEVENT', 'UID:' + s.id + '@amsti', 'DTSTAMP:' + stamp, 'DTSTART;TZID=Europe/Amsterdam:' + f(start), 'DTEND;TZID=Europe/Amsterdam:' + f(end),
          'SUMMARY:' + icsEsc(s.name), 'LOCATION:' + icsEsc(s.q || ''), 'DESCRIPTION:' + icsEsc([s.price, s.desc, gSearch(s.q || s.name)].filter(Boolean).join('\n')), 'END:VEVENT');
      });
    });
    lines.push('END:VCALENDAR');
    const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = which === 'all' ? 'amsterdam-trip.ics' : 'amsterdam-' + DAYS[which].label.toLowerCase() + '.ics';
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  window.downloadIcs = downloadIcs;

  // ---------- Render: Gemeinsames Budget ----------
  function renderSharedBudget() {
    const crew = members(); const n = crew.length || 3;
    const posts = list('budget').sort((a, b) => BUDGET_CATS.findIndex((c) => c[0] === a.cat) - BUDGET_CATS.findIndex((c) => c[0] === b.cat) || byOrder(a, b));
    const pp = (b) => (b.mode === 'group' ? b.amount / n : b.amount);
    const total = (b) => (b.mode === 'group' ? b.amount : b.amount * n);
    const perPerson = posts.reduce((s, b) => s + pp(b), 0);
    const paidPosts = posts.filter((b) => b.paidBy && items[b.paidBy]);
    const paidSum = paidPosts.reduce((s, b) => s + total(b), 0);
    const limit = items.set_limit ? items.set_limit.amount : 0;
    const left = limit - perPerson;
    const pct = limit ? Math.min(100, (perPerson / limit) * 100) : 0;
    const byCat = BUDGET_CATS.map(([k, l]) => ({ k, l, v: posts.filter((b) => (b.cat || 'other') === k).reduce((s, b) => s + pp(b), 0) })).filter((c) => c.v > 0);
    const maxCat = Math.max(1, ...byCat.map((c) => c.v));

    let settle;
    if (crew.length < 2) settle = '<p class="muted small">Tragt oben mindestens 2 Crew-Mitglieder ein, dann rechnet die Seite aus, wer wem was schuldet.</p>';
    else if (!paidPosts.length) settle = '<p class="muted small">Noch nichts bezahlt. Bei einem Posten «Bezahlt?» antippen und eintragen, wer gezahlt hat.</p>';
    else {
      const bal = Object.fromEntries(crew.map((m) => [m.id, 0]));
      paidPosts.forEach((b) => { const t = total(b); bal[b.paidBy] += t; crew.forEach((m) => { bal[m.id] -= t / crew.length; }); });
      const rows = crew.map((m) => `<div class="bal"><span>${esc(m.name)}</span><b class="num" style="color:${bal[m.id] > 0.004 ? 'var(--ok)' : bal[m.id] < -0.004 ? 'var(--red)' : 'var(--ink-3)'}">${bal[m.id] > 0 ? '+' : ''}${money(bal[m.id])}</b></div>`).join('');
      const debt = crew.map((m) => ({ m, v: -bal[m.id] })).filter((x) => x.v > 0.004).sort((a, b) => b.v - a.v);
      const cred = crew.map((m) => ({ m, v: bal[m.id] })).filter((x) => x.v > 0.004).sort((a, b) => b.v - a.v);
      const tx = []; let i = 0; let j = 0;
      while (i < debt.length && j < cred.length) {
        const x = Math.min(debt[i].v, cred[j].v);
        tx.push(`<div class="tx"><span><b>${esc(debt[i].m.name)}</b> → <b>${esc(cred[j].m.name)}</b></span><b class="num nowrap">${money(x)}</b></div>`);
        debt[i].v -= x; cred[j].v -= x;
        if (debt[i].v < 0.005) i++;
        if (cred[j].v < 0.005) j++;
      }
      settle = `<div class="flabel">So gleicht ihr aus</div>${tx.join('') || '<p style="color:var(--ok);font-weight:700">Alles ausgeglichen</p>'}<div class="flabel">Kontostand (bezahlt minus Anteil)</div>${rows}`;
    }
    const catLabel = (k) => (BUDGET_CATS.find((c) => c[0] === k) || BUDGET_CATS[5])[1];
    const rowsHtml = posts.map((b) => {
      const payer = b.paidBy && items[b.paidBy];
      return `<div class="post"><span class="dot" style="background:${CAT_COLORS[b.cat] || CAT_COLORS.other}"></span>
        <div class="pn"><b>${esc(b.name)}</b><span>${esc(catLabel(b.cat))} · ${money(b.amount)} ${b.mode === 'group' ? 'Gruppe' : 'p. P.'}</span></div>
        <span class="pp">${money(pp(b))} <span class="small muted">p. P.</span></span>
        <button class="btn sm ${payer ? 'on-ok' : ''}" onclick="togglePaid('${b.id}')">${payer ? ic('check') + esc(payer.name) + ' hat bezahlt' : 'Bezahlt?'}</button>
        <button class="iconbtn" onclick="editItem('budget','${b.id}')" aria-label="Bearbeiten">${ic('pencil')}</button>
        <button class="iconbtn" onclick="deleteItem('${b.id}')" aria-label="Löschen">${ic('trash-2')}</button></div>`;
    }).join('');

    $('shared-budget').innerHTML = `
      <div class="row between" style="align-items:flex-end">
        <div><h2 class="h2">Gemeinsames Budget</h2><p class="lead" style="margin:0">Kosten vor Ort planen, eintragen wer bezahlt hat, am Ende sauber abrechnen.</p></div>
        <button class="btn red" onclick="editItem('budget')">${ic('plus')}Posten</button>
      </div>
      <div class="crew" style="margin-top:16px"><span class="small muted" style="font-weight:700;margin-right:4px">Crew</span>
        ${crew.map((m) => `<span class="member">${esc(m.name)}<button onclick="editItem('member','${m.id}')" aria-label="Umbenennen">${ic('pencil')}</button><button onclick="deleteItem('${m.id}')" aria-label="Entfernen">${ic('x')}</button></span>`).join('')}
        <button class="btn sm" onclick="editItem('member')">${ic('plus')}Person</button>
        ${crew.length ? '' : '<span class="small muted">Bis ihr Namen eintragt, wird mit 3 Personen gerechnet.</span>'}
      </div>
      <div class="tiles">
        <div class="tile"><span>Geplant pro Person</span><b>${money(perPerson)}</b></div>
        <div class="tile red"><span>Gesamt für ${n}</span><b>${money(perPerson * n)}</b></div>
        <div class="tile ok"><span>Schon bezahlt</span><b>${money(paidSum)}</b></div>
        <button class="tile ${limit ? (left < 0 ? 'red' : 'ok') : ''}" onclick="editLimit()"><span>${limit ? 'Übrig pro Person' : 'Budget-Limit'} ${ic('pencil')}</span><b>${limit ? money(left) : 'festlegen'}</b></button>
      </div>
      ${limit ? `<div style="margin-bottom:16px"><div class="row between small" style="font-weight:700;margin-bottom:6px"><span>${money(perPerson)} von ${money(limit)} pro Person verplant</span><span>${Math.round((perPerson / limit) * 100)} %</span></div>
        <div class="bar"><i style="width:${pct}%;background:${left < 0 ? 'var(--red)' : pct > 85 ? 'var(--lamp)' : 'var(--ok)'}"></i></div>
        ${left < 0 ? `<p class="small" style="color:var(--red);font-weight:700;margin:6px 0 0">Ihr liegt ${money(-left)} pro Person über dem Limit.</p>` : ''}</div>` : ''}
      <div class="grid2" style="grid-template-columns:minmax(0,3fr) minmax(0,2fr)">
        <div class="panel"><h3 class="h3">Posten</h3>${rowsHtml || '<p class="muted">Noch keine Posten.</p>'}</div>
        <div>
          <div class="panel" style="margin-bottom:16px"><h3 class="h3">Nach Kategorie</h3>${byCat.map((c) => `<div class="catrow"><span>${esc(c.l)}</span><div class="bar"><i style="width:${(c.v / maxCat) * 100}%;background:${CAT_COLORS[c.k]}"></i></div><b>${money(c.v)}</b></div>`).join('') || '<p class="muted small">–</p>'}</div>
          <div class="panel"><h3 class="h3">Abrechnung</h3>${settle}<p class="small muted" style="margin:12px 0 0">Bezahlte Posten werden gleichmässig auf alle verteilt.</p></div>
        </div>
      </div>`;
  }

  // ---------- Karten ----------
  const maps = {};
  function mapBlocks() {
    document.querySelectorAll('[data-mapblock]').forEach((el) => {
      const k = el.dataset.mapblock;
      el.innerHTML = `<div class="mapbox" id="map-${k}"></div>
        <div class="gpanel"><div class="gh"><span id="gtitle-${k}">Google Maps</span><a id="glink-${k}" href="#" target="_blank" rel="noopener">In App öffnen ${ic('external-link')}</a></div>
        <iframe id="gframe-${k}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Google Maps"></iframe></div>`;
    });
  }
  function getMap(k) {
    if (maps[k]) return maps[k];
    const el = $('map-' + k);
    if (!el || !window.L || el.offsetParent === null) return null;
    const m = L.map(el, { scrollWheelZoom: false }).setView([52.372, 4.89], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(m);
    L.marker([HOTEL.lat, HOTEL.lng], { icon: L.divIcon({ className: '', html: '<div class="pin" style="background:#141414"><span>H</span></div>', iconSize: [30, 30], iconAnchor: [15, 30] }), zIndexOffset: -100 })
      .addTo(m).bindPopup('<strong>ibis Amsterdam City West</strong><br>Euer Hotel');
    maps[k] = { map: m, layer: L.layerGroup().addTo(m), markers: {}, sig: '' };
    return maps[k];
  }
  function pointsFor(k) {
    if (k === 'plan') { const pq = (ui.q.plan || '').trim().toLowerCase(); const st = pq ? allStops().filter((s) => pq.split(/\s+/).every((w) => (hay(s) + ' ' + DAYS[s.day].label + ' ' + s.time).toLowerCase().includes(w))) : dayStops(ui.day); return st.map((s, i) => ({ it: s, label: String(i + 1), color: '#D2001F' })).filter((p) => !p.it.offmap); }
    if (k === 'food') return filteredFood().map((s) => ({ it: s, label: '•', color: FOOD_COL[s.cat] || '#D2001F' }));
    return filteredAdult().map((s) => ({ it: s, label: 'R', color: '#9D174D' })).concat(filteredShops().map((s) => ({ it: s, label: 'C', color: '#13804B' })))
      .concat(filteredClubs().map((s) => ({ it: s, label: s.age === '21plus' ? '21' : '18', color: s.age === '21plus' ? '#141414' : '#7C3AED' })));
  }
  function drawMap(k) {
    const M = getMap(k); if (!M) return;
    const pts = pointsFor(k).map((p) => { if (typeof p.it.lat === 'number') return p; const c = osmCoords(p.it.name); return c ? Object.assign({}, p, { it: Object.assign({}, p.it, c) }) : null; }).filter(Boolean);
    M.layer.clearLayers(); M.markers = {};
    pts.forEach((p) => {
      const sel = ui.sel[k] === p.it.id;
      const mk = L.marker([p.it.lat, p.it.lng], { icon: L.divIcon({ className: '', html: `<div class="pin ${sel ? 'sel' : ''}" style="background:${p.color}"><span>${esc(p.label)}</span></div>`, iconSize: [30, 30], iconAnchor: [15, 30], popupAnchor: [0, -28] }), zIndexOffset: sel ? 500 : 0 });
      mk.bindPopup(`<strong>${esc(p.it.name)}</strong>${p.it.time ? '<br>' + esc(p.it.time) + ' Uhr' : ''}`);
      mk.on('click', () => { ui.sel[k] = p.it.id; showGoogle(k, p.it); showSel(k, p.it.id); });
      mk.addTo(M.layer); M.markers[p.it.id] = mk;
    });
    if (k === 'plan') {
      const meet = items['meet_' + ui.day];
      if (meet && typeof meet.lat === 'number') L.marker([meet.lat, meet.lng], { icon: L.divIcon({ className: '', html: '<div class="meetpin">!</div>', iconSize: [30, 30], iconAnchor: [15, 15] }), zIndexOffset: 900 }).addTo(M.layer).bindPopup('<strong>Notfall-Treffpunkt</strong><br>' + esc(meet.name));
      liveLocs().forEach((l) => L.marker([l.lat, l.lng], { icon: L.divIcon({ className: '', html: `<div class="perspin" style="${l.uid === me.uid ? 'background:#13804B' : ''}">${esc((l.name || '?').slice(0, 1).toUpperCase())}</div>`, iconSize: [28, 28], iconAnchor: [14, 14] }), zIndexOffset: 950 }).addTo(M.layer).bindPopup('<strong>' + esc(l.uid === me.uid ? 'Du' : l.name) + '</strong><br>' + esc(ago(l.ts))));
    }
    if (k === 'plan' && pts.length > 1) L.polyline(pts.map((p) => [p.it.lat, p.it.lng]), { color: '#141414', weight: 3, opacity: 0.55, dashArray: '6 6' }).addTo(M.layer);
    const sig = k + ':' + pts.map((p) => p.it.id + p.it.lat + p.it.lng).join('|');
    if (sig !== M.sig) { M.sig = sig; if (pts.length) M.map.fitBounds(L.latLngBounds(pts.map((p) => [p.it.lat, p.it.lng])), { padding: [30, 30], maxZoom: 15 }); }
    const cur = pts.find((p) => p.it.id === ui.sel[k]) || pts[0];
    if (cur) showGoogle(k, cur.it);
  }
  function showGoogle(k, it) {
    const q = it.q || it.name; const f = $('gframe-' + k);
    if (!f || f.dataset.q === q) return;
    f.dataset.q = q; f.src = gEmbed(q);
    $('gtitle-' + k).textContent = it.name; $('glink-' + k).href = gSearch(q);
  }
  function selectOnMap(k, id) {
    const it = items[id]; if (!it) return;
    ui.sel[k] = id; showGoogle(k, it); drawMap(k);
    const M = maps[k];
    if (M && M.markers[id]) { M.map.setView(M.markers[id].getLatLng(), 16); M.markers[id].openPopup(); }
    else toast('Kein Pin für diesen Ort – die Google-Ansicht zeigt ihn trotzdem');
    const box = $('map-' + k); if (box) box.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  function flashCard(id) {
    const c = $('card-' + id); if (!c) return;
    c.scrollIntoView({ behavior: 'smooth', block: 'center' });
    c.classList.add('flash'); setTimeout(() => c.classList.remove('flash'), 1600);
  }
  Object.assign(window, { selectOnMap, flashCard });
  function refreshMaps() {
    if (!['plan', 'food', 'night'].includes(ui.tab)) return;
    const M = getMap(ui.tab); if (M) M.map.invalidateSize();
    drawMap(ui.tab);
  }


  // ---------- Entdecken (OpenStreetMap) ----------
  const CUISINE_DE = { italian: 'Italienisch', pizza: 'Pizza', chinese: 'Chinesisch', japanese: 'Japanisch', sushi: 'Sushi', ramen: 'Ramen', noodle: 'Nudeln', thai: 'Thai', indian: 'Indisch', indonesian: 'Indonesisch', surinamese: 'Surinamisch', dutch: 'Holländisch', regional: 'Regional', french: 'Französisch', burger: 'Burger', steak_house: 'Steak', mexican: 'Mexikanisch', greek: 'Griechisch', turkish: 'Türkisch', lebanese: 'Libanesisch', middle_eastern: 'Orientalisch', kebab: 'Kebab', vietnamese: 'Vietnamesisch', korean: 'Koreanisch', argentinian: 'Argentinisch', spanish: 'Spanisch', tapas: 'Tapas', seafood: 'Fisch & Meeresfrüchte', fish: 'Fisch', fish_and_chips: 'Fish & Chips', vegan: 'Vegan', vegetarian: 'Vegetarisch', sandwich: 'Sandwiches', breakfast: 'Frühstück', chicken: 'Chicken', ice_cream: 'Eis', asian: 'Asiatisch', international: 'International', american: 'Amerikanisch', ethiopian: 'Äthiopisch', moroccan: 'Marokkanisch', portuguese: 'Portugiesisch', falafel: 'Falafel', bagel: 'Bagels', dumpling: 'Dumplings', crepe: 'Crêpes', pancake: 'Pfannkuchen', frites: 'Pommes', fries: 'Pommes', friture: 'Pommes', coffee_shop: 'Café', caribbean: 'Karibisch', peruvian: 'Peruanisch', brazilian: 'Brasilianisch', georgian: 'Georgisch', israeli: 'Israelisch', persian: 'Persisch', pakistani: 'Pakistanisch', nepalese: 'Nepalesisch', tibetan: 'Tibetisch', cantonese: 'Kantonesisch', chicken_wings: 'Chicken Wings', poke: 'Poké', bubble_tea: 'Bubble Tea', donut: 'Donuts', waffle: 'Waffeln', hot_dog: 'Hot Dogs', bbq: 'BBQ', grill: 'Grill', german: 'Deutsch', belgian: 'Belgisch', british: 'Britisch', irish: 'Irisch', local: 'Lokal', salad: 'Salate', soup: 'Suppen', cake: 'Kuchen', mediterranean: 'Mediterran', dim_sum: 'Dim Sum', 'tex-mex': 'Tex-Mex', syrian: 'Syrisch', afghan: 'Afghanisch', eritrean: 'Eritreisch', hawaiian: 'Hawaiianisch', fusion: 'Fusion', fine_dining: 'Fine Dining', wings: 'Chicken Wings', shawarma: 'Shawarma', gyros: 'Gyros', noodles: 'Nudeln', curry: 'Curry', tapas_bar: 'Tapas' };
  const TO_CREW_CUISINE = { steak_house: 'steak', ramen: 'ramen', noodle: 'ramen', dutch: 'traditionell', regional: 'traditionell', burger: 'burger', american: 'burger', chinese: 'asiatisch', japanese: 'asiatisch', thai: 'asiatisch', asian: 'asiatisch', sushi: 'asiatisch', vietnamese: 'asiatisch', korean: 'asiatisch', dumpling: 'asiatisch', cantonese: 'asiatisch', surinamese: 'suriname', indonesian: 'suriname', italian: 'italienisch', pizza: 'italienisch', lebanese: 'orientalisch', middle_eastern: 'orientalisch', turkish: 'orientalisch', kebab: 'orientalisch', falafel: 'orientalisch', breakfast: 'brunch', coffee_shop: 'brunch', pancake: 'brunch', frites: 'snacks', fries: 'snacks', friture: 'snacks', cake: 'suesses', donut: 'suesses', ice_cream: 'suesses' };
  const EX_KINDS = { food: [['all', 'Alle'], ['restaurant', 'Restaurants'], ['imbiss', 'Imbiss & Take-away']], night: [['all', 'Alle'], ['club', 'Clubs'], ['coffeeshop', 'Coffeeshops'], ['smart', 'Smart- & Headshops'], ['erotik', 'Erotikshops'], ['strip', 'Stripclubs'], ['bordell', 'Bordelle']] };
  const EX_COL = { restaurant: '#D2001F', imbiss: '#E8A317', club: '#7C3AED', coffeeshop: '#13804B', smart: '#0E7490', erotik: '#9D174D', strip: '#BE185D', bordell: '#831843' };
  const ex = {};
  function osmCoords(name) { const hit = osmFind(name); return hit ? { lat: hit[3], lng: hit[4] } : null; }
  function osmFind(name) {
    const n = String(name || '').toLowerCase().trim(); if (!n) return null;
    for (const g of ['food', 'night']) {
      const d = ex[g] && ex[g].data; if (!d) continue;
      if (!d.byName) { d.byName = {}; d.items.forEach((it) => { const k = it[0].toLowerCase(); if (!d.byName[k]) d.byName[k] = it; }); }
      const hit = d.byName[n] || d.byName[n.replace(/ amsterdam$/, '')] || d.byName[n.replace(/ smartshop$/, '')];
      if (hit) return hit;
    }
    return null;
  }
  const gq = (it) => String(it.q || it.name || '').slice(0, 150);
  const geo = (it) => (typeof it.lat === 'number' ? `data-lat="${it.lat}" data-lng="${it.lng}"` : '');
  const siteOf = (it) => safeHttp(it.web) || safeHttp((osmFind(it.name) || [])[7] || '');
  const cuisineLabel = (c) => CUISINE_DE[c] || (c ? c.replace(/_/g, ' ').replace(/^./, (m) => m.toUpperCase()) : '');
  const cuisinesOf = (it) => String(it[2] || '').split(/[;,]/).map((x) => x.trim().toLowerCase()).filter(Boolean);
  const kindLabel = (g, k) => (EX_KINDS[g].find((x) => x[0] === k) || ['', ''])[1];

  async function initExplorer(g) {
    if (ex[g]) { if (ex[g].map) setTimeout(() => ex[g].map.invalidateSize(), 30); return; }
    const st = ex[g] = { data: null, kind: 'all', cuisine: 'all', district: 'all', q: '', limit: 30, sel: null, sig: '' };
    $('ex-' + g + '-q').addEventListener('input', (e) => { st.q = e.target.value; st.limit = 30; renderEx(g); });
    $('ex-' + g + '-more').onclick = () => { st.limit += 30; renderEx(g); };
    if (g === 'night') { $('ex-night-cuisine-l').hidden = true; $('ex-night-cuisine').hidden = true; $('ex-night-q').placeholder = 'Suchen, z. B. Bulldog, Club, Damrak …'; }
    const getTile = async (t) => {
      for (let a = 0; a < 2; a++) {
        try { const r = await fetch('/api/places?group=' + g + '&tile=' + t); const j = await r.json().catch(() => ({})); if (r.ok) return j; } catch (e) { /* nochmal */ }
      }
      return null;
    };
    $('ex-' + g + '-status').textContent = 'Wird geladen … (beim ersten Mal bis zu einer Minute)';
    const first = await getTile(0);
    if (!first) { $('ex-' + g + '-status').innerHTML = 'OpenStreetMap antwortet gerade nicht. <button class="btn sm" onclick="retryEx(\'' + g + '\')">Nochmal versuchen</button>'; delete ex[g]; return; }
    st.data = { districts: first.districts, fetched: first.fetched, items: first.items.slice() };
    const todo = Array.from({ length: (first.tiles || 1) - 1 }, (_, k) => k + 1); const rest = [];
    const worker = async () => { while (todo.length) { const t = todo.shift(); rest.push(await getTile(t)); $('ex-' + g + '-status').textContent = 'Wird geladen … ' + (rest.length + 1) + ' von ' + first.tiles; } };
    await Promise.all([worker(), worker()]);
    const seen = new Set(st.data.items.map((it) => it[0] + it[3] + it[4]));
    let missing = 0;
    rest.forEach((j) => { if (!j) { missing++; return; } j.items.forEach((it) => { const k = it[0] + it[3] + it[4]; if (!seen.has(k)) { seen.add(k); st.data.items.push(it); } }); });
    st.missing = missing;
    const el = $('exmap-' + g);
    if (window.L && el) {
      st.map = L.map(el, { scrollWheelZoom: false }).setView([52.372, 4.89], 13);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(st.map);
      st.cluster = L.markerClusterGroup ? L.markerClusterGroup({ chunkedLoading: true, maxClusterRadius: 45, showCoverageOnHover: false }) : L.layerGroup();
      st.map.addLayer(st.cluster);
    }
    renderEx(g);
    renderAll();
  }
  function exFiltered(g, skip) {
    const st = ex[g]; const q = st.q.trim().toLowerCase();
    return st.data.items.map((it, i) => [it, i]).filter(([it]) => (skip === 'kind' || st.kind === 'all' || it[1] === st.kind)
      && (skip === 'cuisine' || st.cuisine === 'all' || cuisinesOf(it).includes(st.cuisine))
      && (skip === 'district' || st.district === 'all' || String(it[8]) === st.district)
      && (!q || (it[0] + ' ' + it[5] + ' ' + cuisinesOf(it).map(cuisineLabel).join(' ') + ' ' + kindLabel(g, it[1])).toLowerCase().includes(q)));
  }
  function counts(arr, fn) { const m = {}; arr.forEach(([it]) => fn(it).forEach((k) => { m[k] = (m[k] || 0) + 1; })); return m; }
  function renderEx(g) {
    const st = ex[g]; if (!st || !st.data) return;
    const kc = counts(exFiltered(g, 'kind'), (it) => [it[1]]);
    $('ex-' + g + '-kind').innerHTML = EX_KINDS[g].filter(([k]) => k === 'all' || kc[k]).map(([k, l]) => `<button class="fbtn" aria-pressed="${k === st.kind}" onclick="setEx('${g}','kind','${k}')">${esc(l)}${k !== 'all' ? ' · ' + kc[k] : ''}</button>`).join('');
    if (g === 'food') {
      const cc = counts(exFiltered(g, 'cuisine'), cuisinesOf);
      const top = Object.entries(cc).sort((a, b) => b[1] - a[1]).slice(0, 28);
      if (st.cuisine !== 'all' && !top.find((x) => x[0] === st.cuisine)) top.push([st.cuisine, cc[st.cuisine] || 0]);
      $('ex-food-cuisine').innerHTML = `<button class="fbtn" aria-pressed="${st.cuisine === 'all'}" onclick="setEx('food','cuisine','all')">Alle</button>` + top.map(([k, n]) => `<button class="fbtn" aria-pressed="${k === st.cuisine}" onclick="setEx('food','cuisine','${esc(k)}')">${esc(cuisineLabel(k))} · ${n}</button>`).join('');
    }
    const dc = counts(exFiltered(g, 'district'), (it) => [String(it[8])]);
    const ds = st.data.districts || [];
    $('ex-' + g + '-district').innerHTML = ds.length ? `<button class="fbtn" aria-pressed="${st.district === 'all'}" onclick="setEx('${g}','district','all')">Ganz Amsterdam</button>` + ds.map((d, i) => [d, String(i)]).filter(([, i]) => dc[i]).sort((a, b) => a[0].localeCompare(b[0], 'de')).map(([d, i]) => `<button class="fbtn" aria-pressed="${i === st.district}" onclick="setEx('${g}','district','${i}')">${esc(d)} · ${dc[i]}</button>`).join('') : '<span class="small muted">Keine Stadtteil-Daten</span>';
    const res = exFiltered(g).sort((a, b) => a[0][0].localeCompare(b[0][0], 'de'));
    $('ex-' + g + '-status').textContent = res.length.toLocaleString('de-DE') + ' Treffer' + (st.data.fetched ? ' · Stand ' + new Date(st.data.fetched).toLocaleDateString('de-DE') : '') + (st.missing ? ' · ' + st.missing + ' Kartenteil(e) gerade nicht erreichbar' : '');
    $('ex-' + g + '-list').innerHTML = res.slice(0, st.limit).map(([it, i]) => {
      const cu = cuisinesOf(it).map(cuisineLabel).join(', ');
      const dname = ds[it[8]] || '';
      const web = /^https?:\/\//.test(it[7]) ? it[7] : '';
      return `<div class="exitem ${st.sel === i ? 'sel' : ''} ${web ? 'hasweb' : ''}" id="ex-${g}-${i}">${web ? `<div class="exthumb" data-pv="ex" data-url="${esc(web)}"></div>` : ''}<div class="exbody"><b>${esc(it[0])}</b>
        <div class="exm">${esc([kindLabel(g, it[1]), cu, it[5] || dname].filter(Boolean).join(' · '))}</div>
        ${it[6] ? `<div class="exm">${ic('clock')} ${esc(it[6])}</div>` : ''}
        ${web ? `<div class="menuex small-m" data-pv="menu-s" data-url="${esc(web)}"></div>` : ''}
        <div class="row"><button class="btn sm" onclick="exFocus('${g}',${i})">${ic('map-pin')}Karte</button><a class="btn sm" target="_blank" rel="noopener" href="${esc(gSearch(it[0] + ', ' + (it[5] || '') + ' Amsterdam'))}">${ic('external-link')}Maps</a>${webBtns(web)}<button class="btn sm red" onclick="exAdd('${g}',${i})">${ic('plus')}Zur Crew-Liste</button></div></div></div>`;
    }).join('') || '<div class="empty">Nichts gefunden.</div>';
    $('ex-' + g + '-more').hidden = res.length <= st.limit;
    pvScan($('ex-' + g + '-list'));
    const sig = st.kind + st.cuisine + st.district + st.q;
    if (st.cluster && sig !== st.sig) {
      st.sig = sig; st.cluster.clearLayers(); st.markers = {};
      const ms = res.map(([it, i]) => {
        const m = L.marker([it[3], it[4]], { icon: L.divIcon({ className: '', html: `<div class="dot-pin" style="background:${EX_COL[it[1]] || '#D2001F'}"></div>`, iconSize: [14, 14], iconAnchor: [7, 7] }) });
        m.bindPopup(`<strong>${esc(it[0])}</strong><br>${esc(it[5] || '')}<br><a href="#" onclick="exShow('${g}',${i});return false;">In der Liste zeigen</a>`);
        m.on('click', () => exShow(g, i));
        st.markers[i] = m; return m;
      });
      if (st.cluster.addLayers) st.cluster.addLayers(ms); else ms.forEach((m) => st.cluster.addLayer(m));
      if (res.length && res.length < 400) st.map.fitBounds(L.latLngBounds(res.map(([it]) => [it[3], it[4]])), { padding: [30, 30], maxZoom: 16 });
    }
  }
  window.retryEx = (g) => { $('ex-' + g + '-status').textContent = 'Wird geladen …'; initExplorer(g); };
  window.setEx = (g, f, v) => { const st = ex[g]; if (!st) return; st[f] = st[f] === v && v !== 'all' ? 'all' : v; st.limit = 30; renderEx(g); };
  window.exFocus = (g, i) => {
    const st = ex[g]; const m = st && st.markers && st.markers[i]; st.sel = i; renderEx(g);
    if (!m) return;
    $('exmap-' + g).scrollIntoView({ behavior: 'smooth', block: 'center' });
    if (st.cluster.zoomToShowLayer) st.cluster.zoomToShowLayer(m, () => m.openPopup()); else { st.map.setView(m.getLatLng(), 17); m.openPopup(); }
  };
  window.exShow = (g, i) => {
    const st = ex[g]; st.sel = i;
    const res = exFiltered(g).sort((a, b) => a[0][0].localeCompare(b[0][0], 'de'));
    const pos = res.findIndex(([, j]) => j === i); if (pos >= st.limit) st.limit = pos + 10;
    renderEx(g); const el = $('ex-' + g + '-' + i); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  window.exAdd = (g, i) => {
    const st = ex[g]; const it = st.data.items[i]; if (!it) return;
    const dname = (st.data.districts || [])[it[8]] || '';
    const dup = Object.values(items).find((x) => ['food', 'club', 'shop', 'adult'].includes(x.type) && String(x.name).toLowerCase() === it[0].toLowerCase());
    if (dup && !window.confirm('«' + it[0] + '» steht schon in eurer Liste. Trotzdem nochmal hinzufügen?')) return;
    const base = { name: it[0], web: safeHttp(it[7]), areaLabel: it[5] || dname, hours: it[6], q: it[0] + ', ' + (it[5] ? it[5] + ', ' : '') + 'Amsterdam', lat: it[3], lng: it[4], priceSrc: '' };
    let type; let preset;
    if (g === 'food') {
      const areaKeys = areaOpts().map((a) => a[0]);
      const dk = { centrum: 'centrum', zuid: 'zuid', noord: 'noord', west: 'west', 'nieuw-west': 'west' }[dname.toLowerCase()];
      const ck = cuisinesOf(it).map((c) => TO_CREW_CUISINE[c]).find((k) => k && keyItem('cuisine', k));
      type = 'food'; preset = Object.assign(base, { area: areaKeys.includes(dk) ? dk : areaKeys[0], cat: it[1] === 'imbiss' ? 'streetfood' : 'sitdown', cuisine: ck || '', desc: cuisinesOf(it).map(cuisineLabel).join(', ') });
    } else if (it[1] === 'club') { type = 'club'; preset = Object.assign(base, { age: '18plus', desc: 'Alterslimit je Event prüfen.' }); }
    else if (it[1] === 'coffeeshop' || it[1] === 'smart') { type = 'shop'; preset = Object.assign(base, { cat: it[1] === 'smart' ? 'smart' : 'lounge', badge: it[1] === 'smart' ? 'Smartshop' : 'Coffeeshop' }); }
    else { type = 'adult'; preset = Object.assign(base, { kind: { erotik: 'shop', strip: 'strip', bordell: 'bordell' }[it[1]] || 'shop' }); }
    editItem(type, null, preset);
  };


  // ---------- ÖV-Reiter: Verbindung suchen ----------
  const STATIONS = [['Amsterdam Centraal', 52.3791, 4.9003, 'train'], ['Station Sloterdijk', 52.3889, 4.8378, 'train'], ['Isolatorweg', 52.3884, 4.8459, 'metro'], ['Dam', 52.3731, 4.8926, 'tram'], ['Nieuwmarkt', 52.3723, 4.9006, 'metro'], ['Leidseplein', 52.3641, 4.8828, 'tram'], ['Rembrandtplein', 52.3663, 4.8968, 'tram'], ['Museumplein', 52.3584, 4.8811, 'tram'], ['De Pijp', 52.3545, 4.8920, 'metro'], ['Buiksloterweg', 52.3836, 4.9017, 'ferry'], ['NDSM-werf', 52.4005, 4.8930, 'ferry'], ['Amsterdam Zuid', 52.3389, 4.8730, 'train'], ['Schiphol Airport', 52.3090, 4.7622, 'train']];
  const TKIND = { train: ['Zug', 'train-front', '#003082'], metro: ['Metro', 'train-front-tunnel', '#E30613'], tram: ['Tram', 'tram-front', '#0063D3'], bus: ['Bus', 'bus', '#6B6B6B'], ferry: ['Fähre', 'ship', '#0090C8'] };
  const TKIND_RANK = { train: 1, metro: 2, ferry: 3, tram: 4, bus: 5 };
  const oev = { by: 'depart', pick: null, map: null, layer: null, ab: null, pins: null, stopLayer: null, val: { from: null, to: null }, routes: [], sel: 0, stops: null, reg: new Map() };
  const TYPE_LABEL = { stop: 'Tagesplan', food: 'Essen', shop: 'Coffeeshop', club: 'Club', adult: 'Rotlicht & Erotik' };
  function oevPlaces() {
    const out = [{ id: 'h', name: 'Hotel ibis City West', sub: 'Euer Hotel', lat: HOTEL.lat, lng: HOTEL.lng, kind: 'hotel', rank: 0 }];
    ['stop', 'food', 'club', 'shop', 'adult'].forEach((t) => list(t).forEach((it) => {
      const c = coordOf(it); if (!c) return;
      out.push({ id: 'it:' + it.id, name: it.name, sub: TYPE_LABEL[t] + (t === 'stop' ? ' · ' + DAYS[it.day].short + ' ' + it.time : ''), lat: c.lat, lng: c.lng, kind: 'spot', rank: 3.5 });
    }));
    const st = oev.stops || STATIONS.map((x) => [x[0], x[3], '', x[1], x[2]]);
    st.forEach((x, i) => out.push({ id: 'st:' + i, name: x[0], sub: (TKIND[x[1]] || ['Halt'])[0], lat: x[3], lng: x[4], kind: x[1], rank: TKIND_RANK[x[1]] || 6 }));
    oev.reg = new Map(out.map((p) => [p.id, p]));
    return out;
  }
  const norm = (x) => String(x || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  function oevFind(q) {
    const nq = norm(q); const words = nq.split(' ').filter(Boolean);
    const all = [...oev.reg.values()].filter((p) => !p.id.startsWith('pt:'));
    if (!words.length) return all.filter((p) => p.rank <= 2).sort((a, b) => a.rank - b.rank).slice(0, 10);
    return all.map((p) => {
      const n = norm(p.name + ' ' + p.sub); if (!words.every((w) => n.includes(w))) return null;
      const nn = norm(p.name); const score = (nn === nq ? 0 : nn.startsWith(nq) ? 1 : nn.split(' ').some((x) => x.startsWith(words[0])) ? 2 : 3) * 10 + p.rank;
      return [score, p];
    }).filter(Boolean).sort((a, b) => a[0] - b[0] || a[1].name.localeCompare(b[1].name, 'de')).slice(0, 12).map((x) => x[1]);
  }
  function oevIcon(p) { return p.kind === 'hotel' ? 'building-2' : p.kind === 'spot' ? 'star' : (TKIND[p.kind] || ['', 'map-pin'])[1]; }
  function oevList(w) {
    const box = $('oev-' + w + '-l'); const res = oevFind($('oev-' + w).value);
    box.innerHTML = res.map((p) => `<button type="button" onmousedown="event.preventDefault()" onclick="oevSet('${w}','${esc(p.id)}')">${ic(oevIcon(p))}<span><b>${esc(p.name)}</b><small>${esc(p.sub)}</small></span></button>`).join('') || '<div class="small muted" style="padding:10px">Nichts gefunden</div>';
    box.hidden = false;
  }
  window.oevSet = (w, id) => {
    const p = oev.reg.get(id); if (!p) return;
    oev.val[w] = p; $('oev-' + w).value = p.name; $('oev-' + w + '-l').hidden = true;
    if (oev.map) oev.map.closePopup(); oevMarkers(); oevHint();
  };
  function oevMarkers() {
    if (!oev.ab) return;
    oev.ab.clearLayers();
    [['from', 'A', '#13804B'], ['to', 'B', '#D2001F']].forEach(([w, l, c]) => {
      const p = oev.val[w]; if (!p) return;
      L.marker([p.lat, p.lng], { icon: L.divIcon({ className: '', html: `<div class="abpin" style="background:${c}">${l}</div>`, iconSize: [30, 30], iconAnchor: [15, 15] }), zIndexOffset: 1000 }).addTo(oev.ab);
    });
  }
  function oevHint() {
    const a = oev.val.from; const b = oev.val.to;
    $('oev-hint').textContent = oev.pick ? 'Tippe jetzt auf die Karte für ' + (oev.pick === 'from' ? 'den Start (A).' : 'das Ziel (B).') : !a ? 'Start eintippen (z. B. «Centraal»), Pin antippen oder auf die Karte tippen.' : !b ? 'Jetzt das Ziel wählen.' : 'Bereit – «Verbindung suchen» drücken.';
  }
  const popHtml = (p) => `<div class="oevpop"><strong>${esc(p.name)}</strong><br><span style="color:#777">${esc(p.sub)}</span><br><button onclick="oevSet('from','${esc(p.id)}')">Von hier (A)</button><button onclick="oevSet('to','${esc(p.id)}')">Hierhin (B)</button></div>`;
  function oevPins() {
    if (!oev.pins) return;
    oev.pins.clearLayers(); if (oev.stopLayer) oev.stopLayer.clearLayers();
    oevPlaces().forEach((p) => {
      let icon; let layer = oev.pins; let z = 0;
      if (p.kind === 'hotel') { icon = L.divIcon({ className: '', html: '<div class="stpin" style="background:#141414">H</div>', iconSize: [22, 22], iconAnchor: [11, 11] }); z = 800; }
      else if (p.kind === 'spot') icon = L.divIcon({ className: '', html: '<div class="dot-pin" style="background:#7A7A7A"></div>', iconSize: [14, 14], iconAnchor: [7, 7] });
      else { const k = TKIND[p.kind] || ['', '', '#1D4E89']; const big = p.rank <= 3; icon = L.divIcon({ className: '', html: `<div class="${big ? 'stpin' : 'stdot'}" style="background:${k[2]}">${big ? (p.kind === 'train' ? 'NS' : p.kind === 'metro' ? 'M' : 'F') : ''}</div>`, iconSize: big ? [22, 22] : [10, 10], iconAnchor: big ? [11, 11] : [5, 5] }); layer = oev.stopLayer || oev.pins; z = big ? 600 : 0; }
      L.marker([p.lat, p.lng], { icon, zIndexOffset: z }).addTo(layer).bindPopup(popHtml(p));
    });
  }
  function initOev() {
    if (!oev.dayInit) {
      oev.dayInit = true;
      const now = amsNowMin(); const today = Object.entries(DAYS).find(([, d]) => { const [y, mo, dd] = d.date.split('-').map(Number); const t = Date.UTC(y, mo - 1, dd) / 60000; return now >= t && now < t + 1440; });
      $('oev-day').innerHTML = `<option value="now">Jetzt</option>` + Object.entries(DAYS).map(([k, d]) => `<option value="${k}">${d.label}, ${d.dn}.12.</option>`).join('');
      $('oev-day').value = today ? 'now' : 'fri';
      ['from', 'to'].forEach((w) => {
        const inp = $('oev-' + w);
        inp.addEventListener('input', () => { oev.val[w] = null; oevMarkers(); oevList(w); oevHint(); });
        inp.addEventListener('focus', () => { inp.select(); oevList(w); });
        inp.addEventListener('blur', () => setTimeout(() => { $('oev-' + w + '-l').hidden = true; if (!oev.val[w]) { const r = oevFind(inp.value); if (inp.value && r[0]) oevSet(w, r[0].id); } }, 150));
        inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); const r = oevFind(inp.value); if (r[0]) oevSet(w, r[0].id); } });
      });
      fetch('/api/places?group=transit&tile=0').then((r) => (r.ok ? r.json() : null)).then((j) => { if (j && j.items && j.items.length) { oev.stops = j.items; oev.sig = ''; oevPins(); $('oev-count').textContent = j.items.length.toLocaleString('de-DE') + ' Haltestellen geladen (Zug, Metro, Tram, Bus, Fähre).'; } }).catch(() => {});
    }
    oevPlaces();
    if (!oev.map && window.L && $('map-oev').offsetParent !== null) {
      const m = oev.map = L.map('map-oev', { scrollWheelZoom: false }).setView([52.372, 4.89], 13);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(m);
      oev.stopLayer = L.markerClusterGroup ? L.markerClusterGroup({ chunkedLoading: true, maxClusterRadius: 40, showCoverageOnHover: false, disableClusteringAtZoom: 16 }) : L.layerGroup();
      m.addLayer(oev.stopLayer);
      oev.pins = L.layerGroup().addTo(m); oevPins();
      oev.layer = L.layerGroup().addTo(m); oev.ab = L.layerGroup().addTo(m);
      m.on('click', (e) => {
        const w = oev.pick || (!oev.val.from ? 'from' : 'to');
        const p = { id: 'pt:' + w, name: 'Punkt auf der Karte (' + (w === 'from' ? 'A' : 'B') + ')', sub: 'frei gewählt', lat: +e.latlng.lat.toFixed(5), lng: +e.latlng.lng.toFixed(5), kind: 'point', rank: 9 };
        oev.reg.set(p.id, p); oev.pick = null; oevSet(w, p.id);
      });
    } else if (oev.map) setTimeout(() => oev.map.invalidateSize(), 30);
    oevMarkers(); oevHint();
  }
  window.oevPick = (w) => { oev.pick = w; oevHint(); if (oev.map) $('map-oev').scrollIntoView({ behavior: 'smooth', block: 'center' }); };
  window.oevSwap = () => { const a = oev.val.from; oev.val.from = oev.val.to; oev.val.to = a; $('oev-from').value = oev.val.from ? oev.val.from.name : ''; $('oev-to').value = oev.val.to ? oev.val.to.name : ''; oevMarkers(); oevHint(); };
  window.oevBy = (b) => { oev.by = b; document.querySelectorAll('#oev-by .fbtn').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.by === b))); };
  window.oevLocate = () => {
    if (!navigator.geolocation) { toast('Standort wird von diesem Browser nicht unterstützt'); return; }
    toast('Suche Standort …');
    navigator.geolocation.getCurrentPosition((pos) => { const p = { id: 'pt:me', name: 'Mein Standort', sub: 'GPS', lat: +pos.coords.latitude.toFixed(5), lng: +pos.coords.longitude.toFixed(5), kind: 'point', rank: 9 }; oev.reg.set(p.id, p); oevSet('from', p.id); if (oev.map) oev.map.setView([p.lat, p.lng], 15); }, () => toast('Standort nicht verfügbar – Freigabe im Browser prüfen'), { enableHighAccuracy: true, timeout: 10000 });
  };
  function decodePl(str) {
    let i = 0; let lat = 0; let lng = 0; const out = [];
    while (i < str.length) {
      let b; let sh = 0; let r = 0; do { b = str.charCodeAt(i++) - 63; r |= (b & 31) << sh; sh += 5; } while (b >= 32); lat += r & 1 ? ~(r >> 1) : r >> 1;
      sh = 0; r = 0; do { b = str.charCodeAt(i++) - 63; r |= (b & 31) << sh; sh += 5; } while (b >= 32); lng += r & 1 ? ~(r >> 1) : r >> 1;
      out.push([lat / 1e5, lng / 1e5]);
    }
    return out;
  }
  function oevDraw(i) {
    oev.sel = i; const rt = oev.routes[i]; if (!oev.layer) return;
    oev.layer.clearLayers(); const all = [];
    (rt.steps || []).forEach((x) => (x.pl || []).forEach((enc_) => { const pts = decodePl(enc_); all.push(...pts); L.polyline(pts, x.m === 'W' ? { color: '#7A7A7A', weight: 4, dashArray: '4 8' } : { color: x.color || '#141414', weight: 6, opacity: 0.9 }).addTo(oev.layer); }));
    if (all.length) oev.map.fitBounds(L.latLngBounds(all), { padding: [30, 30] });
    document.querySelectorAll('.oevcard').forEach((c, k) => c.setAttribute('aria-pressed', String(k === i)));
  }
  window.oevDraw = oevDraw;
  async function oevSearch() {
    const a = oev.val.from; const b = oev.val.to;
    if (!a || !b) { toast('Bitte Start und Ziel wählen'); return; }
    const dv = $('oev-day').value; const [hh, mm] = ($('oev-time').value || '18:00').split(':').map(Number);
    let t;
    if (dv === 'now') t = amsNowMin();
    else { const [y, mo, d] = DAYS[dv].date.split('-').map(Number); t = Date.UTC(y, mo - 1, d, hh, mm) / 60000; }
    const box = $('oev-results'); box.innerHTML = '<div class="empty">Suche Verbindungen …</div>';
    const link = 'https://www.google.com/maps/dir/?api=1&origin=' + a.lat + ',' + a.lng + '&destination=' + b.lat + ',' + b.lng + '&travelmode=transit';
    let d;
    try { d = await (await fetch(`/api/route?o=${a.lat},${a.lng}&d=${b.lat},${b.lng}&t=${enc(isoLocal(t))}&by=${dv === 'now' ? 'depart' : oev.by}&alt=1`)).json(); } catch (e) { d = { error: 'Netz' }; }
    const gm = `<a class="btn" target="_blank" rel="noopener" href="${esc(link)}">${ic('navigation')}In Google Maps öffnen</a>`;
    if (!d || !d.routes) {
      box.innerHTML = `<div class="panel">${d && (d.disabled || d.notEnabled || /403/.test(d.error || '')) ? '<p style="margin:0 0 10px">Live-Verbindungen sind noch nicht aktiv: In Google Cloud muss die <b>Routes API</b> eingeschaltet und beim Schlüssel erlaubt sein.</p>' : d && d.none ? '<p style="margin:0 0 10px">Keine ÖV-Verbindung gefunden – wahrscheinlich ist es zu Fuss schneller.</p>' : '<p style="margin:0 0 10px">Verbindung gerade nicht abrufbar.</p>'}${gm}</div>`;
      return;
    }
    oev.routes = d.routes;
    box.innerHTML = `<div class="row between"><b>${esc(a.name)} → ${esc(b.name)}</b>${gm}</div>` + d.routes.map((rt, i) => {
      const tr = rt.steps.filter((x) => x.m === 'T');
      const fake = document.createElement('div'); fake.innerHTML = '<div class="legbody"></div>'; rtRender(fake, rt);
      return `<button class="oevcard" aria-pressed="${i === 0}" onclick="oevDraw(${i})"><div class="top"><b class="big">${rt.min} Min.</b>${tr[0] ? `<span>${esc(tr[0].dep)} → ${esc(tr[tr.length - 1].arr)}</span>` : '<span>nur zu Fuss</span>'}<span class="muted small">${tr.length ? (tr.length === 1 ? 'direkt' : (tr.length - 1) + '× umsteigen') : ''}</span></div>${fake.querySelector('.legbody').innerHTML.replace(/<div class="legsum">[\s\S]*?<\/div>/, '')}</button>`;
    }).join('');
    oevDraw(0);
  }
  window.oevSearch = oevSearch;


  // ---------- Wetter-Reiter ----------
  const wxUi = { day: null, hour: null };
  let wxChart = null;
  function wxIdx(date, h) { return wx && wx.hourly ? wx.hourly.time.indexOf(date + 'T' + String(h).padStart(2, '0') + ':00') : -1; }
  function renderWx() {
    if (!$('wx-days')) return;
    const now = amsNowMin(); const nd = new Date(now * 60000);
    const todayKey = (Object.entries(DAYS).find(([, d]) => d.date === nd.toISOString().slice(0, 10)) || [])[0];
    if (!wxUi.day) wxUi.day = todayKey || 'fri';
    if (wxUi.hour === null) wxUi.hour = todayKey ? nd.getUTCHours() : 12;
    $('wx-days').innerHTML = Object.entries(DAYS).map(([k, d]) => { const w = wxDay(d.date); return `<button class="fbtn" aria-pressed="${k === wxUi.day}" onclick="wxSetDay('${k}')">${d.short} ${d.dn}.${w ? ' · ' + w.max + '°/' + w.min + '°' : ''}</button>`; }).join('');
    $('wx-hour').value = wxUi.hour; $('wx-hlabel').textContent = String(wxUi.hour).padStart(2, '0') + ':00';
    const date = DAYS[wxUi.day].date; const i = wxIdx(date, wxUi.hour);
    if (!wx || i < 0) { $('wx-big').innerHTML = '<div><div class="desc">Vorhersage wird geladen …</div><div class="when">Braucht beim ersten Mal Internet.</div></div>'; return; }
    const H = wx.hourly; const code = H.weather_code[i]; const [icn, txt] = WX(code);
    const di = wx.daily.time.indexOf(date);
    const rise = di >= 0 && wx.daily.sunrise ? wx.daily.sunrise[di].slice(11, 16) : ''; const set = di >= 0 && wx.daily.sunset ? wx.daily.sunset[di].slice(11, 16) : '';
    const hh = String(wxUi.hour).padStart(2, '0') + ':00';
    const dark = rise && set && (hh < rise || hh > set);
    const val = (k, f) => (H[k] && H[k][i] != null ? f(H[k][i]) : '–');
    $('wx-big').className = 'wxbig ' + (dark ? 'night' : code <= 2 ? 'sun' : code >= 51 ? 'rain' : '');
    $('wx-big').innerHTML = `<div class="top">${ic(dark && code <= 2 ? 'moon' : icn, 'ic')}<div><div class="temp">${Math.round(H.temperature_2m[i])}°</div><div class="desc">${esc(txt)}</div><div class="when">${esc(DAYS[wxUi.day].label)}, ${DAYS[wxUi.day].dn}. Dezember · ${hh} Uhr</div></div></div>
      <div class="wxfacts">
        <div><span>Gefühlt</span><b>${val('apparent_temperature', (x) => Math.round(x) + '°')}</b></div>
        <div><span>Regenrisiko</span><b>${val('precipitation_probability', (x) => x + ' %')}</b></div>
        <div><span>Regenmenge</span><b>${val('precipitation', (x) => String(Math.round(x * 10) / 10).replace('.', ',') + ' mm')}</b></div>
        <div><span>Wind</span><b>${val('wind_speed_10m', (x) => Math.round(x) + ' km/h')}</b></div>
        <div><span>Böen</span><b>${val('wind_gusts_10m', (x) => Math.round(x) + ' km/h')}</b></div>
        <div><span>Luftfeuchte</span><b>${val('relative_humidity_2m', (x) => x + ' %')}</b></div>
      </div>`;
    $('wx-sun').innerHTML = rise ? `<span>${ic('sun')} Aufgang ${esc(rise)}</span><span>${ic('moon')} Untergang ${esc(set)}</span>${(H.precipitation_probability[i] || 0) >= 50 ? `<span style="color:var(--canal);font-weight:700">${ic('umbrella')} Schirm mitnehmen</span>` : ''}` : '';
    const st = dayStops(wxUi.day);
    $('wx-stops').innerHTML = st.length ? '<div class="small muted" style="font-weight:700;margin-bottom:2px">Euer Plan an diesem Tag</div>' + st.map((x) => { const w = wxHour(date, x.time); const near = Math.abs(parseInt(x.time, 10) - wxUi.hour) <= 1; return `<div class="wxstop" style="${near ? 'font-weight:800' : ''}"><b>${esc(x.time)}</b><span style="flex:1">${esc(x.name)}</span>${w ? `<span class="nowrap">${ic(WX(w.code)[0])} ${w.t}°</span>` : ''}</div>`; }).join('') : '';
    $('wx-strip').innerHTML = Array.from({ length: 24 }, (_, h) => { const k = wxIdx(date, h); if (k < 0) return ''; return `<button aria-pressed="${h === wxUi.hour}" onclick="wxSetHour(${h})"><span>${String(h).padStart(2, '0')}:00</span>${ic(WX(H.weather_code[k])[0])}<b>${Math.round(H.temperature_2m[k])}°</b><span class="r">${H.precipitation_probability[k]} %</span></button>`; }).join('');
    const sel = $('wx-strip').querySelector('[aria-pressed="true"]'); if (sel) sel.scrollIntoView({ block: 'nearest', inline: 'center' });
    $('wx-stand').textContent = wx.fetched ? 'Stand ' + new Date(wx.fetched).toLocaleString('de-CH', { weekday: 'short', hour: '2-digit', minute: '2-digit' }) + '.' : '';
    wxDrawChart(date);
  }
  function wxDrawChart(date) {
    if (!window.Chart || ui.tab !== 'wetter') return;
    const H = wx.hourly; const idx = Array.from({ length: 24 }, (_, h) => wxIdx(date, h)).filter((k) => k >= 0);
    const labels = idx.map((k) => H.time[k].slice(11, 16));
    const temps = idx.map((k) => H.temperature_2m[k]); const rain = idx.map((k) => H.precipitation_probability[k]);
    const hl = idx.map((k, n) => (n === wxUi.hour ? '#D2001F' : 'rgba(29,78,137,.35)'));
    if (wxChart) { wxChart.data.labels = labels; wxChart.data.datasets[0].data = temps; wxChart.data.datasets[1].data = rain; wxChart.data.datasets[1].backgroundColor = hl; wxChart.update(); return; }
    chartDefaults();
    wxChart = new Chart($('wxChart'), {
      data: { labels, datasets: [
        { type: 'line', label: 'Temperatur °C', data: temps, borderColor: '#D2001F', backgroundColor: '#D2001F', tension: 0.35, yAxisID: 'y', pointRadius: 0, borderWidth: 3 },
        { type: 'bar', label: 'Regenrisiko %', data: rain, backgroundColor: hl, yAxisID: 'y1', borderRadius: 4 }
      ] },
      options: { responsive: true, maintainAspectRatio: false, interaction: { mode: 'index', intersect: false }, onClick: (e, els) => { if (els[0]) wxSetHour(els[0].index); },
        plugins: { legend: { position: 'bottom', labels: { boxWidth: 10 } } },
        scales: { y: { position: 'left', grace: 1, ticks: { precision: 0, callback: (v) => v + '°' } }, y1: { position: 'right', min: 0, max: 100, grid: { drawOnChartArea: false }, ticks: { stepSize: 25, callback: (v) => v + ' %' } }, x: { ticks: { maxTicksLimit: 8, maxRotation: 0 } } } }
    });
  }
  window.wxSetDay = (k) => { wxUi.day = k; renderWx(); };
  window.wxSetHour = (h) => { wxUi.hour = h; renderWx(); };


  // ---------- Abfahrten live (OVapi) ----------
  const DEP_PRESETS = ['Contactweg', 'Bos en Lommerweg', 'Station Sloterdijk', 'Centraal Station', 'Leidseplein'];
  const DEP_LABEL = { 'Contactweg': 'Contactweg (Bus 22, Hotel)', 'Bos en Lommerweg': 'Bos en Lommerweg (Tram 19, Bus 21)', 'Station Sloterdijk': 'Station Sloterdijk' };
  const DEP_STYLE = { BUS: ['#6B6B6B', 'bus'], TRAM: ['#0063D3', 'tram-front'], METRO: ['#E30613', 'train-front-tunnel'], BOAT: ['#0090C8', 'ship'], TRAIN: ['#003082', 'train-front'] };
  const dep = { name: (/^(Transformatorweg|Isolatorweg)$/.test(store.get('ams_dep', '')) ? '' : store.get('ams_dep', '')) || 'Contactweg', timer: null };
  const localMin = (iso) => { const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) / 60000 : null; };
  function renderDepStops() {
    const names = DEP_PRESETS.includes(dep.name) ? DEP_PRESETS : DEP_PRESETS.concat(dep.name);
    $('dep-stops').innerHTML = names.map((n) => `<button class="fbtn" aria-pressed="${n === dep.name}" onclick="setDep('${esc(n).replace(/'/g, '&#39;')}')">${esc(DEP_LABEL[n] || n)}</button>`).join('');
  }
  async function loadDeps() {
    if (!$('dep-board')) return;
    renderDepStops();
    let d;
    try { d = await (await fetch('/api/departures?q=' + enc(dep.name))).json(); } catch (e) { d = { error: 'Kein Netz' }; }
    if (!d || d.error || !d.departures) { $('dep-board').innerHTML = `<div class="depempty">${esc(d && d.error ? d.error : 'Keine Daten')} – Live-Abfahrten gerade nicht verfügbar.</div>`; return; }
    const now = amsNowMin();
    $('dep-board').innerHTML = d.departures.length ? d.departures.map((x) => {
      const st = DEP_STYLE[x.type] || DEP_STYLE.BUS; const e = localMin(x.exp); const pl = localMin(x.plan); const mins = e - now; const delay = e != null && pl != null ? e - pl : 0;
      const when = mins <= 0 ? 'jetzt' : mins < 60 ? mins + ' Min.' : String(x.exp).slice(11, 16);
      return `<div class="deprow ${x.cancel ? 'cancel' : ''}"><span class="ln" style="background:${st[0]}">${ic(st[1])}${esc(x.line)}</span><span class="to">${esc(x.to)}<small>${esc(String(x.plan).slice(11, 16))}${x.cancel ? ' · fällt aus' : x.live ? ' · live' : ''}</small></span><span class="mn">${esc(when)}${delay > 0 ? `<small>+${delay} Min.</small>` : ''}</span></div>`;
    }).join('') : '<div class="depempty">Gerade keine Abfahrten.</div>';
    $('dep-stand').textContent = esc(d.name) + ' · ' + new Date().toLocaleTimeString('de-CH', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }
  window.setDep = (n) => { dep.name = n; store.set('ams_dep', n); $('dep-q').value = ''; $('dep-l').hidden = true; loadDeps(); };
  function depTimer(on) { clearInterval(dep.timer); dep.timer = on ? setInterval(() => { if (!document.hidden) loadDeps(); }, 30000) : null; if (on) loadDeps(); }
  let depT = null;
  function initDepSearch() {
    const inp = $('dep-q'); if (!inp || inp.dataset.init) return; inp.dataset.init = '1';
    inp.addEventListener('input', () => { clearTimeout(depT); depT = setTimeout(async () => {
      const q = inp.value.trim(); if (q.length < 2) { $('dep-l').hidden = true; return; }
      let r; try { r = await (await fetch('/api/departures?list=1&s=' + enc(q))).json(); } catch (e) { r = {}; }
      $('dep-l').innerHTML = (r.names || []).map((n) => `<button type="button" onmousedown="event.preventDefault()" onclick="setDep('${esc(n).replace(/'/g, '&#39;')}')">${ic('bus')}<span><b>${esc(n)}</b></span></button>`).join('') || '<div class="small muted" style="padding:10px">Nichts gefunden</div>';
      $('dep-l').hidden = false;
    }, 250); });
    inp.addEventListener('blur', () => setTimeout(() => { $('dep-l').hidden = true; }, 150));
  }

  // ---------- Crew: Treffpunkt & Standorte ----------
  const share = { watch: null, last: null, sentAt: 0, until: store.get('ams_share_until', 0), my: null };
  const distM = (a, b) => { const R = 6371000; const t = Math.PI / 180; const dLat = (b.lat - a.lat) * t; const dLng = (b.lng - a.lng) * t; const x = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * t) * Math.cos(b.lat * t) * Math.sin(dLng / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); };
  const ago = (ts) => { const m = Math.round((Date.now() - ts) / 60000); return m < 1 ? 'gerade eben' : m < 60 ? 'vor ' + m + ' Min.' : 'vor ' + Math.round(m / 60) + ' Std.'; };
  const liveLocs = () => list('loc').filter((l) => l.until > Date.now() && typeof l.lat === 'number');
  function renderCrew() {
    const el = $('crewbox'); if (!el) return;
    const d = DAYS[ui.day]; const meet = items['meet_' + ui.day];
    const locs = liveLocs(); const mine = share.watch !== null;
    let html = `<div class="crewrow">${ic('flag')}<b>Notfall-Treffpunkt ${esc(d.short)}:</b>${meet ? `<span>${esc(meet.name)}${meet.time ? ' · ' + esc(meet.time) + ' Uhr' : ''}${meet.desc ? ' · ' + esc(meet.desc) : ''}</span><a class="btn sm" target="_blank" rel="noopener" href="${esc(gDir('', meet.q || meet.name, 'walking'))}">${ic('navigation')}Hin</a>` : '<span class="muted">noch keiner – falls sich jemand verliert oder der Akku leer ist</span>'}<button class="btn sm" onclick="editMeet()">${ic('pencil')}${meet ? 'Ändern' : 'Festlegen'}</button></div>`;
    html += `<div class="crewrow">${ic('users-round')}<b>Wo seid ihr?</b>${locs.length ? '' : '<span class="muted">Niemand teilt gerade seinen Standort.</span>'}<span style="flex:1"></span><button class="btn sm ${mine ? 'on-red' : ''}" onclick="${mine ? 'stopShare()' : 'startShare()'}">${ic('locate-fixed')}${mine ? 'Teilen beenden' : 'Meinen Standort teilen (3 Std.)'}</button></div>`;
    html += locs.map((l) => `<div class="crewrow" style="padding-left:26px"><span class="locdot" style="${l.uid === me.uid ? 'background:#13804B' : ''}"></span><b>${esc(l.uid === me.uid ? 'Du' : l.name || 'Jemand')}</b><span class="muted small">${esc(ago(l.ts))}${share.my && l.uid !== me.uid ? ' · ' + (distM(share.my, l) < 1000 ? Math.round(distM(share.my, l) / 10) * 10 + ' m' : (distM(share.my, l) / 1000).toFixed(1).replace('.', ',') + ' km') + ' von dir' : ''} · bis ${new Date(l.until).toLocaleTimeString('de-CH', { hour: '2-digit', minute: '2-digit' })}</span><a class="btn sm" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${l.lat},${l.lng}">${ic('map')}Karte</a></div>`).join('');
    el.innerHTML = html;
  }
  window.editMeet = () => editItem('meet', items['meet_' + ui.day] ? 'meet_' + ui.day : null, { id: 'meet_' + ui.day, day: ui.day });
  async function sendLoc(pos) {
    const p = { lat: +pos.coords.latitude.toFixed(5), lng: +pos.coords.longitude.toFixed(5) }; share.my = p;
    if (share.last && distM(share.last, p) < 60 && Date.now() - share.sentAt < 120000) return;
    share.last = p; share.sentAt = Date.now();
    await putItem({ id: 'loc_' + me.uid, type: 'loc', name: me.name, uid: me.uid, lat: p.lat, lng: p.lng, acc: Math.round(pos.coords.accuracy || 0), ts: Date.now(), until: share.until });
  }
  function watchLoc() {
    if (share.watch !== null || !navigator.geolocation) return;
    share.watch = navigator.geolocation.watchPosition((pos) => { if (Date.now() > share.until) { stopShare(); return; } sendLoc(pos); }, () => { toast('Standort nicht verfügbar – Freigabe im Browser prüfen'); stopShare(true); }, { enableHighAccuracy: true, maximumAge: 30000, timeout: 20000 });
    renderCrew();
  }
  window.startShare = async () => {
    if (!navigator.geolocation) { toast('Dieser Browser kann keinen Standort teilen'); return; }
    if (!(await askName(false))) return;
    if (!pin && !(await askPin())) return;
    share.until = Date.now() + 3 * 3600000; store.set('ams_share_until', share.until);
    toast('Standort wird 3 Std. mit der Crew geteilt'); watchLoc();
  };
  window.stopShare = (quiet) => {
    if (share.watch !== null) navigator.geolocation.clearWatch(share.watch);
    share.watch = null; share.until = 0; store.set('ams_share_until', 0);
    if (items['loc_' + me.uid]) delItems(['loc_' + me.uid]);
    if (!quiet) toast('Standort wird nicht mehr geteilt');
    renderCrew();
  };

  // ---------- Schnellaktionen: Heimweg, Notfall, Ausgabe ----------
  function renderQuick() {
    const el = $('quickbar'); if (!el) return;
    el.innerHTML = `<button class="qbtn" onclick="goHome()">${ic('house', 'ic')}<span>Heimweg</span></button><button class="qbtn sos" onclick="openSos()">${ic('siren', 'ic')}<span>Notfall</span></button><button class="qbtn" onclick="quickSpend()">${ic('zap', 'ic')}<span>Ausgabe</span></button><button class="qbtn" onclick="addRound()">${ic('beer', 'ic')}<span>Runde</span></button><button class="qbtn" onclick="document.getElementById('polls').scrollIntoView({behavior:'smooth'})">${ic('chart-bar', 'ic')}<span>Abstimmen</span></button>`;
  }
  const getPos = () => new Promise((resolve) => {
    if (!navigator.geolocation) return resolve(null);
    navigator.geolocation.getCurrentPosition((p) => resolve({ lat: +p.coords.latitude.toFixed(5), lng: +p.coords.longitude.toFixed(5) }), () => resolve(null), { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
  });
  window.goHome = async () => {
    const box = $('home-res'); box.hidden = false;
    box.innerHTML = '<div class="panel"><b>Suche deinen Standort …</b></div>';
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    const pos = share.my || await getPos();
    const hotelQ = HOTEL.lat + ',' + HOTEL.lng;
    const gm = (o) => `<a class="btn red" target="_blank" rel="noopener" href="${esc('https://www.google.com/maps/dir/?api=1' + (o ? '&origin=' + o.lat + ',' + o.lng : '') + '&destination=' + hotelQ + '&travelmode=transit')}">${ic('navigation')}In Google Maps</a>`;
    const close = `<button class="iconbtn" onclick="document.getElementById('home-res').hidden=true" aria-label="Schliessen">${ic('x')}</button>`;
    const taxi = `<button class="btn" onclick="openSos(true)">${ic('building-2')}Adresse fürs Taxi</button>`;
    if (!pos) { box.innerHTML = `<div class="panel"><div class="row between"><h3 class="h3" style="margin:0">${ic('house', 'ic')} Heimweg ins Hotel</h3>${close}</div><p class="muted">Standort nicht verfügbar (Freigabe im Browser prüfen). Google Maps nimmt deinen Standort selbst:</p><div class="row">${gm(null)}${taxi}</div></div>`; return; }
    const km = distM(pos, HOTEL) / 1000;
    box.innerHTML = `<div class="panel"><b>Suche Verbindung ins Hotel …</b></div>`;
    let d; try { d = await (await fetch(`/api/route?o=${pos.lat},${pos.lng}&d=${hotelQ}&t=${enc(isoLocal(amsNowMin()))}&by=depart&alt=1`)).json(); } catch (e) { d = { error: 'Netz' }; }
    const h = new Date(amsNowMin() * 60000).getUTCHours();
    const night = h >= 0 && h < 6;
    let body;
    if (km < 0.25) body = '<p style="margin:0">Du bist schon beim Hotel. Gute Nacht!</p>';
    else if (d && d.routes && d.routes.length) {
      body = d.routes.slice(0, 3).map((rt) => {
        const tr = rt.steps.filter((x) => x.m === 'T');
        const fake = document.createElement('div'); fake.innerHTML = '<div class="legbody"></div>'; rtRender(fake, rt);
        return `<div class="oevcard"><div class="top"><b class="big">${rt.min} Min.</b>${tr[0] ? `<span>los ${esc(tr[0].dep)} · an ${esc(tr[tr.length - 1].arr)}</span>` : '<span>nur zu Fuss</span>'}<span class="muted small">${tr.length ? (tr.length === 1 ? 'direkt' : (tr.length - 1) + '× umsteigen') : ''}</span></div>${fake.querySelector('.legbody').innerHTML.replace(/<div class="legsum">[\s\S]*?<\/div>/, '')}</div>`;
      }).join('');
    } else body = `<p class="muted" style="margin:0">${d && d.none ? 'Keine ÖV-Verbindung gefunden.' : 'Verbindung gerade nicht abrufbar.'} Google Maps hilft weiter.</p>`;
    box.innerHTML = `<div class="panel"><div class="row between"><h3 class="h3" style="margin:0">${ic('house', 'ic')} Heimweg ins Hotel <span class="small muted">(${km < 1 ? Math.round(km * 1000) + ' m' : km.toFixed(1).replace('.', ',') + ' km'} Luftlinie)</span></h3>${close}</div>
      ${night ? '<p class="small" style="margin:6px 0 10px"><b>Nachts</b> (ca. 0:30–6 Uhr) fahren nur Nachtbusse (N-Linien). Wenn nichts Sinnvolles kommt: Taxi oder Uber, Adresse über den Knopf unten zeigen.</p>' : ''}
      <div class="oevres">${body}</div><div class="row" style="margin-top:10px">${gm(pos)}${taxi}</div></div>`;
  };

  window.openSos = (taxiOnly) => {
    const infos = list('info').filter((i) => i.tel).sort(byOrder);
    const tel = (n) => String(n).replace(/[^0-9+]/g, '');
    $('sos-in').innerHTML = `
      <div class="sos-hotel">
        <div class="small">Breng me naar dit adres, alstublieft · Bitte hierhin</div>
        <b>ibis Amsterdam City West</b>
        <div class="addr">Transformatorweg 36<br>1014 AK Amsterdam</div>
        <a class="btn" target="_blank" rel="noopener" href="${esc('https://www.google.com/maps/search/?api=1&query=' + enc(HOTEL.q))}">${ic('map')}Karte</a>
      </div>
      ${taxiOnly ? '' : `<a class="sos-112" href="tel:112">${ic('phone', 'ic')}<span><b>112</b> Notruf: Polizei, Feuerwehr, Ambulanz</span></a>
      <div class="sos-list">${infos.filter((i) => tel(i.tel) !== '112').map((i) => `<a href="tel:${esc(tel(i.tel))}"><b>${esc(i.name)}</b><span>${esc(i.tel)}</span></a>`).join('')}</div>
      <div class="row" style="margin-top:10px"><a class="btn" target="_blank" rel="noopener" href="https://www.google.com/maps/search/apotheek/@${HOTEL.lat},${HOTEL.lng},14z">${ic('map-pin')}Apotheke in der Nähe</a><a class="btn" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${enc('OLVG West, Jan Tooropstraat 164, Amsterdam')}">${ic('map-pin')}Spital OLVG West</a></div>
      <p class="small muted" style="margin:10px 0 0">Alle Infos und weitere Nummern findest du im Tab Infos. Diese Karte funktioniert auch ohne Internet.</p>`}
      <button class="btn" style="margin-top:12px;width:100%;justify-content:center" onclick="document.getElementById('sos').close()">Schliessen</button>`;
    $('sos').showModal();
  };

  window.quickSpend = async () => {
    if (!(await askName(false))) return;
    const crew = members();
    if (crew.length < 2) { toast('Zuerst im Budget-Tab die Crew eintragen'); switchTab('budget'); return; }
    const mine = crew.find((m) => m.name.trim().toLowerCase() === String(me.name).trim().toLowerCase());
    const v = await openForm('Schnell-Ausgabe', [
      { k: 'amount', label: 'Betrag in €', req: true, inputmode: 'decimal', hint: 'Wird gleichmässig auf alle verteilt.' },
      { k: 'paidBy', label: 'Wer hat bezahlt?', type: 'select', options: crew.map((m) => [m.id, m.name]) },
      { k: 'name', label: 'Wofür? (optional)', hint: 'z. B. «Pommes», «Taxi», «Runde Bier»' },
      { k: 'cat', label: 'Kategorie', type: 'select', options: BUDGET_CATS }
    ], { paidBy: mine ? mine.id : crew[0].id, cat: 'food' }, 'Eintragen');
    if (!v) return;
    const n = parseFloat(String(v.amount).replace(/\s/g, '').replace(',', '.'));
    if (!Number.isFinite(n) || n <= 0) { toast('Betrag ungültig'); return; }
    const day = DAYS[todayKey()] ? DAYS[todayKey()].short + ' ' : '';
    await putItem({ id: rid('bu'), type: 'budget', name: v.name || (day + 'Ausgabe'), cat: v.cat || 'other', amount: Math.round(n * 100) / 100, mode: 'group', paidBy: v.paidBy, quick: true, order: Date.now(), by: me.name });
    toast('Eingetragen. Abrechnung steht im Budget-Tab');
  };
  function todayKey() { const now = amsNowMin(); const d = new Date(now * 60000).toISOString().slice(0, 10); return Object.keys(DAYS).find((k) => DAYS[k].date === d) || ''; }

  // ---------- Abstimmungen ----------
  function renderPolls() {
    const el = $('polls-list'); if (!el) return;
    const polls = list('poll').sort((a, b) => (b.ts || 0) - (a.ts || 0));
    const votes = list('pollvote');
    el.innerHTML = polls.map((p) => {
      const opts = String(p.opts || '').split('\n').filter(Boolean);
      const vs = votes.filter((v) => v.target === p.id);
      const myV = vs.find((v) => v.uid === me.uid);
      const max = Math.max(1, ...opts.map((_, i) => vs.filter((v) => v.opt === i).length));
      return `<div class="poll">
        <div class="row between"><b class="pq">${esc(p.name)}</b><span class="small muted">${vs.length} ${vs.length === 1 ? 'Stimme' : 'Stimmen'}${p.by ? ' · von ' + esc(p.by) : ''}</span></div>
        ${opts.map((o, i) => { const who = vs.filter((v) => v.opt === i); const top = who.length && who.length === max; return `<button class="popt ${myV && myV.opt === i ? 'mine' : ''} ${top ? 'top' : ''}" onclick="pollVote('${p.id}',${i})"><i style="width:${vs.length ? (who.length / vs.length) * 100 : 0}%"></i><span class="pl">${myV && myV.opt === i ? ic('check') : ''}${esc(o)}</span><span class="pc">${who.length || ''}${who.length ? `<small>${esc(who.map((w) => w.author || '?').join(', '))}</small>` : ''}</span></button>`; }).join('')}
        <div class="row" style="justify-content:flex-end"><button class="iconbtn" onclick="deleteItem('${p.id}')" aria-label="Abstimmung löschen">${ic('trash-2')}</button></div>
      </div>`;
    }).join('') || '<div class="empty">Noch keine Abstimmung. Frag die Crew z. B. «Wo essen wir heute Abend?»</div>';
  }
  window.newPoll = async () => {
    if (!(await askName(false))) return;
    const v = await openForm('Neue Abstimmung', [{ k: 'name', label: 'Frage', req: true, hint: 'z. B. «Wo essen wir heute Abend?»' }, { k: 'opts', label: 'Antworten, eine pro Zeile (2–8)', type: 'textarea', hint: 'z. B.\nRamen Kingdom\nWagamama\nFoodhallen' }], {}, 'Starten');
    if (!v) return;
    const opts = v.opts.split(/\n/).map((x) => x.trim()).filter(Boolean).slice(0, 8);
    if (opts.length < 2) { toast('Mindestens 2 Antworten'); return; }
    await putItem({ id: rid('po'), type: 'poll', name: v.name.slice(0, 200), opts: opts.map((o) => o.slice(0, 80)).join('\n'), by: me.name, ts: Date.now() });
  };
  window.pollVote = async (pid, i) => {
    if (!(await askName(false))) return;
    const vid = 'pv_' + pid + '_' + me.uid;
    if (items[vid] && items[vid].opt === i) return delItems([vid]);
    await putItem({ id: vid, type: 'pollvote', target: pid, opt: i, author: me.name, uid: me.uid });
  };

  // ---------- Packliste pro Person ----------
  function renderPack() {
    const el = $('pack'); if (!el) return;
    const crew = members(); const packs = list('pack').sort(byOrder);
    const has = (p, m) => !!items['pk_' + p.id + '_' + m.id];
    if (!crew.length) { el.innerHTML = '<div class="empty">Tragt zuerst im Budget-Tab die Crew ein, dann hakt jeder hier seine Sachen ab.</div>'; return; }
    const head = `<tr><th></th>${crew.map((m) => { const n = packs.filter((p) => has(p, m)).length; return `<th><span>${esc(m.name)}</span><small>${n}/${packs.length}</small></th>`; }).join('')}<th></th></tr>`;
    const rows = packs.map((p) => `<tr><td class="pt">${esc(p.text)}</td>${crew.map((m) => `<td><button class="pbox ${has(p, m) ? 'on' : ''}" onclick="packToggle('${p.id}','${m.id}')" aria-label="${esc(m.name)}: ${esc(p.text)}">${has(p, m) ? ic('check') : ''}</button></td>`).join('')}<td class="pa"><button class="iconbtn" onclick="editItem('pack','${p.id}')" aria-label="Bearbeiten">${ic('pencil')}</button><button class="iconbtn" onclick="deleteItem('${p.id}')" aria-label="Löschen">${ic('trash-2')}</button></td></tr>`).join('');
    el.innerHTML = packs.length ? `<div class="packwrap"><table class="packtbl">${head}${rows}</table></div>` : '<div class="empty">Packliste ist leer.</div>';
  }
  window.packToggle = async (pid, mid) => {
    const id = 'pk_' + pid + '_' + mid;
    if (items[id]) return delItems([id]);
    await putItem({ id, type: 'packmark', target: pid, member: mid });
  };

  // ---------- Sicherung & Papierkorb ----------
  const TYPE_DE = { stop: 'Stopp', food: 'Food-Spot', shop: 'Coffeeshop', club: 'Club', adult: 'Rotlicht', check: 'Checkliste', comment: 'Kommentar', member: 'Crew', budget: 'Budget', info: 'Info', area: 'Viertel', cuisine: 'Küche', meet: 'Treffpunkt', photo: 'Foto', voice: 'Sprachnachricht', setting: 'Einstellung', poll: 'Abstimmung', pack: 'Packliste' };
  window.downloadBackup = () => {
    const data = { app: 'Amsterdam Crew-Guide', exported: new Date().toISOString(), items: Object.values(items) };
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' }));
    a.download = 'amsterdam-sicherung-' + new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-') + '.json';
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    toast('Sicherung mit ' + data.items.length + ' Einträgen gespeichert');
  };
  async function loadTrash() {
    const el = $('trash'); if (!el) return; el.innerHTML = '<span class="small muted">Lade …</span>';
    let d; try { d = await (await fetch('/api/state?trash=1', { cache: 'no-store' })).json(); } catch (e) { d = {}; }
    const t = (d.trash || []).filter((x) => x.item && x.item.type !== 'loc');
    el.innerHTML = t.length ? t.slice(0, 40).map((x) => `<div class="tr"><span><b>${esc(x.item.name || x.item.text || '(ohne Titel)')}</b><small>${esc(TYPE_DE[x.item.type] || x.item.type)} · gelöscht ${esc(new Date(x.at).toLocaleString('de-CH', { weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }))}${x.by ? ' von ' + esc(x.by) : ''}</small></span><button class="btn sm" onclick="restoreItem('${esc(x.item.id)}')">${ic('history')}Zurückholen</button></div>`).join('') : '<span class="small muted">Papierkorb ist leer.</span>';
  }
  window.loadTrash = loadTrash;
  window.restoreItem = async (id) => { const r = await send({ op: 'restore', ids: [id] }); if (r && !r.queued) { toast('Wiederhergestellt'); lastJson = ''; await load(); loadTrash(); } };

  // ---------- Push-Erinnerungen ----------
  const b64u = (s0) => { const p0 = '='.repeat((4 - (s0.length % 4)) % 4); const raw = atob((s0 + p0).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from([...raw].map((c) => c.charCodeAt(0))); };
  async function pushSub() { try { const reg = await navigator.serviceWorker.ready; return await reg.pushManager.getSubscription(); } catch (e) { return null; } }
  async function renderPush() {
    const box = $('push-btns'); if (!box) return;
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent); const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
      box.innerHTML = ''; $('push-state').textContent = ios && !standalone ? 'Auf dem iPhone zuerst die Seite als App installieren (siehe unten), dann hier aktivieren.' : 'Dieser Browser unterstützt keine Mitteilungen.'; return;
    }
    const sub = await pushSub();
    if (sub && Notification.permission === 'granted') {
      box.innerHTML = `<button class="btn" onclick="testPush()">${ic('bell')}Test senden</button><button class="btn" onclick="disablePush()">${ic('bell-off')}Ausschalten</button>`;
      $('push-state').textContent = 'Erinnerungen sind auf diesem Gerät aktiv ✓';
    } else {
      box.innerHTML = `<button class="btn red" onclick="enablePush()">${ic('bell')}Erinnerungen aktivieren</button>`;
      $('push-state').textContent = Notification.permission === 'denied' ? 'Mitteilungen sind im Browser blockiert – in den Einstellungen der Seite erlauben.' : '';
    }
  }
  window.enablePush = async () => {
    try {
      if (!(await askName(false))) return;
      const perm = await Notification.requestPermission(); if (perm !== 'granted') { renderPush(); return; }
      const reg = await navigator.serviceWorker.ready;
      const { publicKey } = await (await fetch('/api/push')).json();
      const sub = (await reg.pushManager.getSubscription()) || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(publicKey) }));
      const r = await fetch('/api/push', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ op: 'sub', sub: sub.toJSON(), name: me.name }) });
      if (!r.ok) throw new Error('Server ' + r.status);
      toast('Erinnerungen aktiviert'); renderPush();
    } catch (e) { toast('Ging nicht: ' + e.message); renderPush(); }
  };
  window.testPush = async () => { const sub = await pushSub(); if (!sub) return renderPush(); const r = await fetch('/api/push', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ op: 'test', sub: sub.toJSON() }) }); toast(r.ok ? 'Test gesendet – kommt gleich' : 'Test fehlgeschlagen'); };
  window.disablePush = async () => { const sub = await pushSub(); if (sub) { await fetch('/api/push', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ op: 'unsub', sub: sub.toJSON() }) }).catch(() => {}); await sub.unsubscribe().catch(() => {}); } toast('Erinnerungen aus'); renderPush(); };

  // ---------- Fotoalbum ----------
  const uploads = new Map(); // laufende Uploads: id -> {type, url, ts, target, done}
  const thumbSrc = (id) => (uploads.get(id) ? uploads.get(id).url : '/api/photo?id=' + id + '&s=t');
  const photosOf = (id) => list('photo').concat([...uploads.values()].filter((u) => u.type === 'photo' && !items[u.id])).filter((p) => p.target && p.target === id).sort((a, b) => a.ts - b.ts);
  const photoStrip = (it) => { const ps = photosOf(it.id); return ps.length ? `<div class="phstrip">${ps.map((p) => `<button onclick="openPhoto('${p.id}')" aria-label="Foto ansehen" class="${items[p.id] ? '' : 'uploading'}"><img src="${esc(thumbSrc(p.id))}" alt="" loading="lazy" /></button>`).join('')}</div>` : ''; };
  function resizeTo(img, max, q) { const sc = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight)); const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * sc); c.height = Math.round(img.naturalHeight * sc); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); const out = c.toDataURL('image/jpeg', q); c.width = c.height = 0; if (out.length < 100) throw new Error('Bild zu gross für dieses Gerät'); return out; }
  let photoTarget = null;
  window.addPhoto = async (target) => {
    if (!navigator.onLine) { toast('Fotos hochladen geht nur mit Internet'); return; }
    if (!(await askName(false))) return;
    if (!pin && !(await askPin())) return;
    photoTarget = target || ''; $('photo-in').value = ''; $('photo-in').click();
  };
  $('photo-in').addEventListener('change', async (e) => {
    const files = Array.from((e.target.files || [])).slice(0, 20); if (!files.length || photoTarget === null) return;
    const target = photoTarget; photoTarget = null;
    let ok = 0; let bad = 0;
    // Sofort anzeigen: jedes Foto bekommt seine endgültige ID und eine lokale Vorschau
    const jobs = files.map((f, i) => { const id = 'ph_' + Date.now().toString(36) + i + Math.random().toString(36).slice(2, 6); const url = URL.createObjectURL(f); uploads.set(id, { id, type: 'photo', ts: Date.now() + i, url, target, author: me.name }); return { id, f, url }; });
    renderAlbum(); renderDay();
    for (let i = 0; i < jobs.length; i++) {
      const { id, url } = jobs[i];
      try {
        const img = new Image(); img.src = url; await img.decode();
        let full = resizeTo(img, 1600, 0.72); if (full.length > 900000) full = resizeTo(img, 1200, 0.65);
        const thumb = resizeTo(img, 420, 0.7);
        const r = await fetch('/api/photo', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-crew-pin': pin }, body: JSON.stringify({ id, full, thumb }) });
        const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || r.status);
        const it = { id, type: 'photo', author: me.name, uid: me.uid, ts: uploads.get(id).ts }; if (target) it.target = target;
        uploads.get(id).done = true;
        if (!(await putItem(it))) throw new Error('nicht gespeichert');
        ok++;
        // lokale Vorschau noch kurz behalten, damit das Bild nicht flackert
        setTimeout(() => { uploads.delete(id); URL.revokeObjectURL(url); }, 60000);
      } catch (err) {
        bad++; if (files.length === 1) toast('Upload fehlgeschlagen: ' + err.message);
        uploads.delete(id); URL.revokeObjectURL(url); renderAlbum(); renderDay();
      }
    }
    if (files.length > 1) toast(bad ? `${ok} von ${files.length} hochgeladen, ${bad} fehlgeschlagen` : ok + ' Fotos hochgeladen');
    else if (ok) toast('Foto hochgeladen');
  });
  const fmtTs = (ts) => new Date(ts).toLocaleString('de-CH', { weekday: 'short', day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' });
  window.openPhoto = (id) => {
    const p = items[id] || uploads.get(id); if (!p) return; if (!items[id]) { toast('Foto wird noch hochgeladen …'); return; } const t = p.target && items[p.target];
    $('lb-in').innerHTML = `<img src="/api/photo?id=${id}&s=f" alt="" /><div class="lbbar"><span>${t ? esc(t.name) + ' · ' : ''}von ${esc(p.author || 'Jemand')} · ${esc(fmtTs(p.ts))}</span><button class="btn sm ${list('vote').some((v) => v.target === id && v.uid === me.uid && v.val > 0) ? 'on-red' : ''}" onclick="likePhoto('${id}').then(() => openPhoto('${id}'))" aria-label="Gefällt mir">${ic('heart')}${list('vote').filter((v) => v.target === id && v.val > 0).length || ''}</button><a class="btn sm" href="/api/photo?id=${id}&s=f" download="amsterdam-${id}.jpg" aria-label="Herunterladen">${ic('download')}</a><button class="btn sm" onclick="$('lb').close();deleteItem('${id}')" aria-label="Löschen">${ic('trash-2')}</button><button class="btn sm" onclick="$('lb').close()" aria-label="Schliessen">${ic('x')}</button></div>`;
    $('lb').showModal();
  };
  window.$ = $;

  // ---------- Sprachnachrichten ----------
  const REC_MAX = 120;
  const rec = { mr: null, chunks: [], start: 0, timer: null, blob: null, mime: '', dur: 0, url: '' };
  const recMime = () => { if (!window.MediaRecorder) return ''; return ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/webm', 'audio/aac'].find((m) => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) || ''; };
  const mmss = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  function recDraw() {
    const el = $('rec'); if (!el) return;
    if (rec.mr && rec.mr.state === 'recording') {
      const s = (Date.now() - rec.start) / 1000;
      el.innerHTML = `<div class="recrow"><span class="recdot"></span><b class="rectime">${mmss(s)}</b><span class="muted small">von max. ${mmss(REC_MAX)}</span><span style="flex:1"></span><button class="btn red" onclick="recStop()">${ic('square')}Stopp</button></div><div class="bar"><i style="width:${Math.min(100, (s / REC_MAX) * 100)}%;background:var(--red)"></i></div>`;
    } else if (rec.blob) {
      el.innerHTML = `<div class="recrow"><b>Aufnahme (${mmss(rec.dur)})</b></div><audio controls src="${rec.url}" preload="metadata"></audio>
        <label class="flabel" for="rec-title">Titel (optional)</label><input id="rec-title" class="search" maxlength="80" placeholder="z. B. «Grüsse vom Dam» oder «Lustigster Moment heute»" />
        <div class="row" style="margin-top:10px"><button class="btn red" onclick="recSend()">${ic('send')}Senden</button><button class="btn" onclick="recDiscard()">${ic('trash-2')}Verwerfen</button></div>`;
    } else {
      el.innerHTML = `<div class="recrow"><span>Tippe auf Aufnehmen, sprich bis zu 2 Minuten, dann Stopp. Vor dem Senden kannst du es dir anhören.</span></div><div class="row"><button class="btn red" onclick="recStart()" ${rec.starting ? 'disabled' : ''}>${ic('mic')}${rec.starting ? 'Mikrofon wird gestartet …' : 'Aufnehmen'}</button><button class="btn" onclick="recClose()">Abbrechen</button></div>`;
    }
  }
  window.recOpen = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !recMime()) { toast('Dieser Browser kann keine Sprachnachrichten aufnehmen'); return; }
    if (!(await askName(false))) return;
    if (!pin && !(await askPin())) return;
    $('rec').hidden = false; recDraw();
  };
  window.recClose = () => { recDiscard(); $('rec').hidden = true; };
  const REC_BYTES = 1080000; // ca. 1,44 MB Base64, knapp unter der Server-Grenze
  window.recStart = async () => {
    if (rec.starting || (rec.mr && rec.mr.state === 'recording')) return;
    rec.starting = true; recDraw();
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
    catch (e) { rec.starting = false; recDraw(); toast('Kein Zugriff aufs Mikrofon. Freigabe im Browser erlauben.'); return; }
    const mime = recMime();
    rec.chunks = []; rec.size = 0; rec.discarding = false; rec.mime = mime.split(';')[0];
    try { rec.mr = new MediaRecorder(stream, { mimeType: mime, audioBitsPerSecond: 32000 }); }
    catch (e) {
      try { rec.mr = new MediaRecorder(stream); rec.mime = ''; }
      catch (e2) { stream.getTracks().forEach((t) => t.stop()); rec.starting = false; recDraw(); toast('Aufnahme startet nicht in diesem Browser'); return; }
    }
    rec.mr.ondataavailable = (ev) => {
      if (!ev.data || !ev.data.size) return;
      if (!rec.mime && ev.data.type) rec.mime = ev.data.type.split(';')[0];
      rec.chunks.push(ev.data); rec.size += ev.data.size;
      if (rec.size > REC_BYTES) { toast('Maximale Grösse erreicht, Aufnahme gestoppt'); recStop(); }
    };
    rec.mr.onstop = () => {
      stream.getTracks().forEach((t) => t.stop()); clearInterval(rec.timer);
      if (rec.discarding) { rec.discarding = false; rec.chunks = []; recDraw(); return; }
      if (!rec.mime) rec.mime = ((rec.mr && rec.mr.mimeType) || 'audio/mp4').split(';')[0];
      rec.dur = Math.min(REC_MAX, Math.round((Date.now() - rec.start) / 1000));
      rec.blob = new Blob(rec.chunks, { type: rec.mime }); if (rec.url) URL.revokeObjectURL(rec.url); rec.url = URL.createObjectURL(rec.blob);
      recDraw();
    };
    rec.mr.start(1000); rec.start = Date.now(); rec.starting = false;
    rec.timer = setInterval(() => { if ((Date.now() - rec.start) / 1000 >= REC_MAX) recStop(); else recDraw(); }, 500);
    recDraw();
  };
  window.recStop = () => { if (rec.mr && rec.mr.state === 'recording') rec.mr.stop(); };
  window.recDiscard = () => { if (rec.mr && rec.mr.state === 'recording') { rec.discarding = true; rec.mr.stop(); } clearInterval(rec.timer); if (rec.url) URL.revokeObjectURL(rec.url); rec.blob = null; rec.url = ''; rec.chunks = []; recDraw(); };
  window.recSend = async () => {
    if (!rec.blob) return;
    if (!navigator.onLine) { toast('Senden geht nur mit Internet'); return; }
    const title = (($('rec-title') || {}).value || '').trim().slice(0, 80);
    let vid = ''; const blob = rec.blob; let meta = { dur: rec.dur, mime: rec.mime };
    try {
      const audio = await new Promise((resolve, reject) => { const fr = new FileReader(); fr.onload = () => resolve(String(fr.result).split(',')[1] || ''); fr.onerror = reject; fr.readAsDataURL(rec.blob); });
      if (audio.length > 1500000) throw new Error('Aufnahme zu gross');
      const id = 'vo_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      vid = id; const url = rec.url; rec.url = ''; rec.blob = null;
      uploads.set(id, { id, type: 'voice', ts: Date.now(), url, name: title, dur: meta.dur, author: me.name });
      recClose(); setTl(tlFilter);
      const r = await fetch('/api/photo', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-crew-pin': pin }, body: JSON.stringify({ id, audio, mime: meta.mime }) });
      const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || r.status);
      if (!(await putItem({ id, type: 'voice', name: title, dur: meta.dur, mime: meta.mime, author: me.name, uid: me.uid, ts: uploads.get(id).ts }))) throw new Error('nicht gespeichert');
      toast('Sprachnachricht gesendet');
      setTimeout(() => { const u = uploads.get(id); uploads.delete(id); if (u) URL.revokeObjectURL(u.url); }, 60000);
    } catch (err) {
      toast('Senden fehlgeschlagen: ' + err.message);
      if (vid && uploads.get(vid)) { const u = uploads.get(vid); uploads.delete(vid); URL.revokeObjectURL(u.url); renderAlbum(true); }
      // Aufnahme nicht verlieren: zurück in den Rekorder, damit man nochmal senden kann
      if (blob && !rec.blob) { rec.blob = blob; rec.mime = meta.mime; rec.dur = meta.dur; if (rec.url) URL.revokeObjectURL(rec.url); rec.url = URL.createObjectURL(blob); $('rec').hidden = false; recDraw(); }
    }
  };

  // ---------- Album-Zeitleiste ----------
  // Nach dem Abspielen verpasste Änderungen nachholen
  document.addEventListener('ended', (e) => { if (e.target.tagName === 'AUDIO' && tlPending) renderAlbum(); }, true);
  document.addEventListener('pause', (e) => { if (e.target.tagName === 'AUDIO' && tlPending) setTimeout(() => { if (tlPending) renderAlbum(); }, 1500); }, true);
  let tlFilter = 'all';
  window.setTl = (f) => { tlFilter = f; renderAlbum(true); };
  let tlPending = false;
  function renderAlbum(force) {
    const el = $('timeline'); if (!el) return;
    const local = [...uploads.values()].filter((u) => !items[u.id]);
    const photos = list('photo').concat(local.filter((u) => u.type === 'photo')); const voices = list('voice').concat(local.filter((u) => u.type === 'voice'));
    $('tl-filter').innerHTML = [['all', 'Alles', photos.length + voices.length], ['photo', 'Fotos', photos.length], ['voice', 'Sprachnachrichten', voices.length]].map(([k, l, n]) => `<button class="fbtn" aria-pressed="${tlFilter === k}" onclick="setTl('${k}')">${l} <span class="muted">${n}</span></button>`).join('');
    const all = (tlFilter === 'photo' ? photos : tlFilter === 'voice' ? voices : photos.concat(voices)).sort((a, b) => (b.ts || 0) - (a.ts || 0));
    if (!all.length) { el.innerHTML = `<div class="empty">${tlFilter === 'voice' ? 'Noch keine Sprachnachricht.' : 'Noch nichts im Album. Oben Fotos hinzufügen oder eine Sprachnachricht aufnehmen.'}</div>`; return; }
    const dayOf = (ts) => new Date(ts).toLocaleDateString('de-CH', { weekday: 'long', day: 'numeric', month: 'long' });
    let html = ''; let day = ''; let grid = [];
    const flush = () => { if (grid.length) { html += `<div class="albumgrid">${grid.join('')}</div>`; grid = []; } };
    all.forEach((it) => {
      const d = dayOf(it.ts || 0);
      if (d !== day) { flush(); day = d; html += `<h3 class="tlday">${esc(d)}</h3>`; }
      if (it.type === 'photo') {
        const t = it.target && items[it.target];
        const up = !items[it.id];
        grid.push(`<button onclick="openPhoto('${it.id}')" class="${up ? 'uploading' : ''}"><img src="${esc(thumbSrc(it.id))}" alt="" loading="lazy" /><small>${up ? 'wird hochgeladen …' : esc(t ? t.name : it.author || '')}</small></button>`);
      } else {
        flush();
        const up = !items[it.id];
        html += `<div class="voice ${up ? 'uploading' : ''}"><div class="vhead">${ic('mic', 'ic')}<div><b>${esc(it.name || 'Sprachnachricht')}</b><span class="small muted">${up ? 'wird gesendet …' : 'von ' + esc(it.author || 'Jemand') + ' · ' + esc(new Date(it.ts).toLocaleTimeString('de-CH', { hour: '2-digit', minute: '2-digit' }))}${it.dur ? ' · ' + mmss(it.dur) : ''}</span></div><span style="flex:1"></span>${up ? '' : `<a class="iconbtn" href="/api/photo?id=${it.id}" download="amsterdam-${it.id}" aria-label="Herunterladen">${ic('download')}</a><button class="iconbtn" onclick="deleteItem('${it.id}')" aria-label="Löschen">${ic('trash-2')}</button>`}</div><audio controls preload="none" src="${esc(uploads.get(it.id) ? uploads.get(it.id).url : '/api/photo?id=' + it.id)}"></audio></div>`;
      }
    });
    flush();
    // Laufende Wiedergabe nicht durch Neuzeichnen abbrechen
    const playing = Array.from(el.querySelectorAll('audio')).some((a) => !a.paused);
    if (playing && !force) { tlPending = true; return; }
    tlPending = false; el.innerHTML = html;
  }

  // Android: Drive-Ordner direkt in der Drive-App öffnen (im Browser fehlt der Hochladen-Knopf)
  (() => {
    const el = $('drive-link'); if (!el || !/Android/i.test(navigator.userAgent)) return;
    const web = el.href; const path = web.replace(/^https:\/\//, '');
    el.href = 'intent://' + path + '#Intent;scheme=https;package=com.google.android.apps.docs;S.browser_fallback_url=' + encodeURIComponent(web) + ';end';
    el.removeAttribute('target');
  })();
  // ---------- Speicher & Download ----------
  const fmtMB = (b) => (b / 1048576 < 10 ? (b / 1048576).toFixed(1) : Math.round(b / 1048576)).toString().replace('.', ',') + ' MB';
  let stor = null;
  window.loadStorage = async () => {
    const el = $('storage'); if (!el) return;
    if (!navigator.onLine) { el.innerHTML = '<p class="muted small">Ohne Internet nicht verfügbar.</p>'; return; }
    el.innerHTML = '<p class="muted small">Wird berechnet …</p>';
    try { const r = await fetch('/api/photo?stats=1', { cache: 'no-store' }); stor = await r.json(); if (!r.ok) throw new Error(stor.error || r.status); }
    catch (e) { el.innerHTML = `<p class="muted small">Speicher gerade nicht abrufbar (${esc(e.message)}).</p>`; return; }
    renderStorage();
  };
  function renderStorage() {
    const el = $('storage'); if (!el || !stor) return;
    const lim = (stor.limitMB || 250) * 1048576;
    const waste = stor.trash.bytes + stor.orphan.bytes; const wasteN = stor.trash.n + stor.orphan.n;
    const used = stor.photos.bytes + stor.voices.bytes + waste;
    const pc = (b) => Math.max(b ? 0.6 : 0, (b / lim) * 100);
    const live = list('photo').length + list('voice').length;
    el.innerHTML = `
      <div class="row between small" style="font-weight:700;margin:12px 0 6px"><span>${fmtMB(used)} von ${stor.limitMB} MB durch Fotos &amp; Sprachnachrichten</span><span>${Math.round((used / lim) * 100)} %</span></div>
      <div class="stbar"><i style="width:${pc(stor.photos.bytes)}%;background:var(--canal)"></i><i style="width:${pc(stor.voices.bytes)}%;background:var(--red)"></i><i style="width:${pc(waste)}%;background:var(--ink-3)"></i></div>
      <div class="stleg"><span><i style="background:var(--canal)"></i>Fotos: ${stor.photos.n} · ${fmtMB(stor.photos.bytes)}</span><span><i style="background:var(--red)"></i>Sprachnachrichten: ${stor.voices.n} · ${fmtMB(stor.voices.bytes)}</span><span><i style="background:var(--ink-3)"></i>Gelöscht, belegt noch Platz: ${wasteN} · ${fmtMB(waste)}</span></div>
      <p class="small muted" style="margin:8px 0 0">Plan, Budget und Kartendaten brauchen zusätzlich ein paar MB. Die genaue Gesamtzahl steht bei Upstash.</p>
      <div class="row" style="margin-top:12px">
        <button class="btn" onclick="purgeMedia()" ${wasteN ? '' : 'disabled'}>${ic('trash-2')}Papierkorb endgültig leeren${wasteN ? ' (' + fmtMB(waste) + ')' : ''}</button>
        <button class="btn red" onclick="downloadZip()" ${live ? '' : 'disabled'}>${ic('download')}Alles als ZIP (${live})</button>
      </div>
      <p class="small muted" style="margin:8px 0 0">Endgültig leeren löscht nur Fotos und Sprachnachrichten, die schon im Papierkorb liegen. Danach lassen sie sich nicht mehr zurückholen. Andere Einträge im Papierkorb (Tab Infos) bleiben. Nach 30 Tagen passiert das automatisch.</p>
      <div id="zip-prog"></div>`;
  }
  window.purgeMedia = async () => {
    if (!stor) return;
    const n = stor.trash.n + stor.orphan.n;
    if (!window.confirm(n + ' gelöschte Fotos/Sprachnachrichten endgültig entfernen? Das lässt sich nicht rückgängig machen.')) return;
    if (!pin && !(await askPin())) return;
    try {
      const r = await fetch('/api/photo', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-crew-pin': pin }, body: JSON.stringify({ op: 'purge' }) });
      const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || r.status);
      toast(fmtMB(j.bytes || 0) + ' freigegeben'); loadStorage();
    } catch (e) { toast('Ging nicht: ' + e.message); }
  };

  // Minimaler ZIP-Ersteller (ohne Kompression, JPEG und Audio sind schon komprimiert)
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = (u8) => { let c = 0xFFFFFFFF; for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  function zipBlob(files) {
    const parts = []; const central = []; let off = 0; const te = new TextEncoder();
    files.forEach((f) => {
      const name = te.encode(f.name); const crc = crc32(f.data); const d = new Date(f.ts || Date.now());
      const time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1); const date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
      const h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true); h.setUint16(10, time, true); h.setUint16(12, date, true);
      h.setUint32(14, crc, true); h.setUint32(18, f.data.length, true); h.setUint32(22, f.data.length, true); h.setUint16(26, name.length, true); h.setUint16(28, 0, true);
      parts.push(h.buffer, name, f.data);
      const c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true); c.setUint16(12, time, true); c.setUint16(14, date, true);
      c.setUint32(16, crc, true); c.setUint32(20, f.data.length, true); c.setUint32(24, f.data.length, true); c.setUint16(28, name.length, true); c.setUint32(42, off, true);
      central.push(c.buffer, name);
      off += 30 + name.length + f.data.length;
    });
    const cSize = central.reduce((s, p) => s + (p.byteLength || p.length), 0);
    const e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cSize, true); e.setUint32(16, off, true);
    return new Blob([...parts, ...central, e.buffer], { type: 'application/zip' });
  }
  const EXT = { 'audio/webm': 'webm', 'audio/ogg': 'ogg', 'audio/mp4': 'm4a', 'audio/aac': 'aac', 'audio/mpeg': 'mp3' };
  const safeName = (s) => String(s || '').normalize('NFC').replace(/[\\/:*?"<>|\n\r\t]+/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
  let zipping = false;
  window.downloadZip = async () => {
    if (zipping) return;
    const all = list('photo').concat(list('voice')).sort((a, b) => (a.ts || 0) - (b.ts || 0));
    if (!all.length) return;
    zipping = true; const prog = $('zip-prog'); const files = []; let bad = 0; const used = new Set();
    try {
      for (let i = 0; i < all.length; i++) {
        const it = all[i]; if (prog) prog.innerHTML = `<p class="small" style="margin:8px 0 0"><b>Lade ${i + 1} von ${all.length} …</b></p><div class="bar"><i style="width:${(i / all.length) * 100}%;background:var(--ok)"></i></div>`;
        try {
          const r = await fetch('/api/photo?id=' + it.id + (it.type === 'photo' ? '&s=f' : '') + '&dl=1'); if (!r.ok) throw new Error(r.status);
          const data = new Uint8Array(await r.arrayBuffer());
          const d = new Date(it.ts || 0); const stamp = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') + '_' + String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0');
          const t = it.target && items[it.target];
          const label = safeName(it.type === 'voice' ? (it.name || 'Sprachnachricht') : (t ? t.name : '')) ;
          let base = (it.type === 'voice' ? 'Sprachnachrichten/' : 'Fotos/') + [stamp, safeName(it.author), label].filter(Boolean).join('_');
          let n = 2; const ext = it.type === 'voice' ? (EXT[it.mime] || EXT[(r.headers.get('content-type') || '').split(';')[0]] || 'webm') : 'jpg';
          let name = base + '.' + ext; while (used.has(name)) name = base + '_' + n++ + '.' + ext; used.add(name);
          files.push({ name, data, ts: it.ts });
        } catch (e) { bad++; }
      }
      if (!files.length) throw new Error('nichts geladen');
      const blob = zipBlob(files);
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'amsterdam-album-' + new Date().toISOString().slice(0, 10) + '.zip';
      document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
      if (prog) prog.innerHTML = `<p class="small" style="margin:8px 0 0;color:var(--ok);font-weight:700">ZIP mit ${files.length} Dateien (${fmtMB(blob.size)}) erstellt${bad ? `, ${bad} konnten nicht geladen werden` : ''}.</p>`;
    } catch (e) { if (prog) prog.innerHTML = ''; toast('ZIP ging nicht: ' + e.message); }
    finally { zipping = false; }
  };

  // ---------- Runden-Zähler ----------
  const ROUND_KINDS = [['Bier', 'Bier'], ['Shots', 'Shots'], ['Cocktails', 'Cocktails'], ['Wein', 'Wein'], ['Gemischt', 'Gemischt']];
  const rounds = () => list('budget').filter((b) => b.round).sort((a, b) => (b.order || 0) - (a.order || 0));
  function roundStats() {
    const crew = members(); const rs = rounds();
    return crew.map((m) => { const mine = rs.filter((r) => r.paidBy === m.id); return { m, n: mine.length, sum: mine.reduce((s, r) => s + (r.amount || 0), 0) }; });
  }
  function nextPayer() { const st = roundStats(); if (!st.length) return null; return st.slice().sort((a, b) => a.n - b.n || a.sum - b.sum || (a.m.order || 0) - (b.m.order || 0))[0].m; }
  function renderRounds() {
    const el = $('rounds'); if (!el) return;
    const crew = members();
    if (crew.length < 2) { el.innerHTML = `<h2 class="h2">Runden-Zähler</h2><p class="muted">Tragt unten zuerst die Crew ein (mind. 2 Personen).</p>`; return; }
    const st = roundStats(); const nx = nextPayer(); const rs = rounds();
    const maxN = Math.max(1, ...st.map((x) => x.n));
    el.innerHTML = `
      <div class="row between" style="align-items:flex-end"><div><h2 class="h2">Runden-Zähler</h2><p class="lead" style="margin:0">Wer hat welche Runde bezahlt? Jede Runde landet automatisch in der Abrechnung unten.</p></div></div>
      <div class="rnext">${ic('beer', 'ic')}<span>Als Nächstes dran: <b>${esc(nx.name)}</b></span><button class="btn red sm" onclick="addRound('${nx.id}')">${ic('plus')}Runde von ${esc(nx.name)}</button></div>
      <div class="rgrid">${st.map((x) => `<button class="rcard ${x.m.id === nx.id ? 'next' : ''}" onclick="addRound('${x.m.id}')"><b>${esc(x.m.name)}</b><span class="rn">${x.n}</span><span class="small muted">${x.n === 1 ? 'Runde' : 'Runden'} · ${money(x.sum)}</span><i style="width:${(x.n / maxN) * 100}%"></i><span class="radd">${ic('plus')}Runde</span></button>`).join('')}</div>
      ${rs.length ? `<div class="rlist">${rs.slice(0, 8).map((r) => { const p = items[r.paidBy]; return `<div class="rrow"><span>${esc(r.name.replace(/^Runde: /, ''))}</span><span class="muted small">${esc(p ? p.name : '?')} · ${esc(new Date(r.order).toLocaleString('de-CH', { weekday: 'short', hour: '2-digit', minute: '2-digit' }))}</span><b class="num">${money(r.amount)}</b><button class="iconbtn" onclick="deleteItem('${r.id}')" aria-label="Runde löschen">${ic('x')}</button></div>`; }).join('')}${rs.length > 8 ? `<p class="small muted" style="margin:6px 0 0">+ ${rs.length - 8} ältere Runden in der Abrechnung</p>` : ''}</div>` : '<p class="small muted" style="margin:10px 0 0">Noch keine Runde. Tipp auf eine Person, wenn sie zahlt.</p>'}`;
  }
  window.addRound = async (mid) => {
    if (!(await askName(false))) return;
    const crew = members(); if (crew.length < 2) { toast('Zuerst die Crew eintragen'); switchTab('budget'); return; }
    const last = rounds()[0];
    const payer = mid || (nextPayer() || crew[0]).id;
    const v = await openForm('Runde eintragen', [
      { k: 'paidBy', label: 'Wer zahlt die Runde?', type: 'select', options: crew.map((m) => [m.id, m.name]) },
      { k: 'kind', label: 'Was?', type: 'select', options: ROUND_KINDS },
      { k: 'amount', label: 'Betrag in €', req: true, inputmode: 'decimal', hint: 'Wird gleichmässig auf alle verteilt.' }
    ], { paidBy: payer, kind: last ? (last.kind || 'Bier') : 'Bier', amount: last ? String(last.amount).replace('.', ',') : '' }, 'Eintragen');
    if (!v) return;
    const n = parseFloat(String(v.amount).replace(/\s/g, '').replace(',', '.'));
    if (!Number.isFinite(n) || n <= 0) { toast('Betrag ungültig'); return; }
    const p = items[v.paidBy];
    await putItem({ id: rid('bu'), type: 'budget', name: 'Runde: ' + v.kind, kind: v.kind, cat: 'night', amount: Math.round(n * 100) / 100, mode: 'group', paidBy: v.paidBy, round: true, order: Date.now(), by: me.name });
    toast('Prost! Runde von ' + (p ? p.name : '?') + ' eingetragen');
  };

  // ---------- Reise-Rückblick ----------
  window.likePhoto = (id) => vote(id, 1);
  function renderReview() {
    const el = $('review'); if (!el) return;
    const crew = members(); const n = crew.length || 3;
    const stops = allStops(); const photos = list('photo'); const voices = list('voice');
    const votes = list('vote'); const likes = (id) => votes.filter((v) => v.target === id && v.val > 0).length;
    const posts = list('budget'); const paid = posts.filter((b) => b.paidBy && items[b.paidBy]);
    const total = paid.reduce((s, b) => s + (b.mode === 'group' ? b.amount : b.amount * n), 0);
    const st = roundStats(); const king = st.slice().sort((a, b) => b.n - a.n || b.sum - a.sum)[0];
    const roundSum = rounds().reduce((s, r) => s + r.amount, 0);
    const topPhotos = photos.slice().sort((a, b) => likes(b.id) - likes(a.id) || (b.ts || 0) - (a.ts || 0)).slice(0, 9);
    const spots = Object.values(items).filter((x) => ['stop', 'food', 'shop', 'club', 'adult'].includes(x.type));
    const topSpots = spots.map((s) => ({ s, l: likes(s.id) })).filter((x) => x.l > 0).sort((a, b) => b.l - a.l).slice(0, 5);
    const comments = list('comment').length;
    const tile = (label, val, cls) => `<div class="tile ${cls || ''}"><span>${label}</span><b>${val}</b></div>`;
    el.innerHTML = `
      <div class="revhero"><div class="kicker">Amsterdam · 4.–7. Dezember 2026</div><h2>Unser Trip</h2><p>${esc(crew.map((m) => m.name).join(', ') || 'Die Crew')}</p></div>
      <div class="tiles revtiles">
        ${tile('Stopps im Plan', stops.length)}${tile('Fotos', photos.length)}${tile('Sprachnachrichten', voices.length)}${tile('Kommentare', comments)}
        ${tile('Ausgegeben gesamt', money(total), 'red')}${tile('Pro Kopf', money(total / n), 'ok')}${tile('Runden', rounds().length + (roundSum ? ' · ' + money(roundSum) : ''))}${tile('Runden-König', king && king.n ? esc(king.m.name) + ' (' + king.n + ')' : '–')}
      </div>
      <h3 class="h3">Beste Fotos <span class="small muted">(nach Herzen, im Album antippen und ♥ geben)</span></h3>
      ${topPhotos.length ? `<div class="albumgrid">${topPhotos.map((p) => `<button onclick="openPhoto('${p.id}')"><img src="${esc(thumbSrc(p.id))}" alt="" loading="lazy" /><small>${likes(p.id) ? '♥ ' + likes(p.id) + ' · ' : ''}${esc(p.author || '')}</small></button>`).join('')}</div>` : '<p class="muted">Noch keine Fotos.</p>'}
      <h3 class="h3">Lieblingsspots <span class="small muted">(nach Daumen hoch)</span></h3>
      ${topSpots.length ? `<ol class="revspots">${topSpots.map((x) => `<li><b>${esc(x.s.name)}</b> <span class="muted small">${ic('thumbs-up')}${x.l}</span></li>`).join('')}</ol>` : '<p class="muted">Gebt bei Stopps und Spots Daumen hoch, dann erscheinen hier eure Favoriten.</p>'}
      ${voices.length ? `<h3 class="h3">Sprachnachrichten</h3><div class="timeline">${voices.slice().sort((a, b) => a.ts - b.ts).slice(-5).map((v) => `<div class="voice"><div class="vhead">${ic('mic', 'ic')}<div><b>${esc(v.name || 'Sprachnachricht')}</b><span class="small muted">von ${esc(v.author || 'Jemand')}</span></div></div><audio controls preload="none" src="/api/photo?id=${v.id}"></audio></div>`).join('')}</div>` : ''}
      <div class="row" style="margin-top:18px"><button class="btn red" onclick="shareReview()">${ic('share-2')}Rückblick teilen</button><button class="btn" onclick="downloadZip()">${ic('download')}Alle Fotos als ZIP</button></div>`;
  }
  window.shareReview = async () => {
    const url = location.origin + '/#rueckblick';
    try { if (navigator.share) { await navigator.share({ title: 'Unser Amsterdam-Trip', url }); return; } await navigator.clipboard.writeText(url); toast('Link kopiert'); } catch (e) { /* abgebrochen */ }
  };

  // ---------- Chatbot ----------
  const chat = { msgs: store.get('ams_chat', []), busy: false };
  const CHAT_TIPS = ['Welcher Coffeeshop ist nah beim Hotel?', 'Was muss ich im Rotlichtviertel beachten?', 'Wie stark sind Edibles und wie dosiere ich?', 'Wo gibt es jetzt noch was zu essen?', 'Wie komme ich nachts ins Hotel?', 'Was läuft heute Abend an Partys?'];
  // Mini-Markdown: fett, kursiv, Links, Listen, Absätze (alles vorher escaped)
  function md(s) {
    let h = esc(s);
    h = h.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
    h = h.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(^|[\s(])\*([^*\n]+)\*/g, '$1<i>$2</i>');
    h = h.replace(/^#{1,4}\s*(.+)$/gm, '<b>$1</b>');
    h = h.replace(/(?:^|\n)((?:[-•*] .+(?:\n|$))+)/g, (m, block) => '\n<ul>' + block.trim().split('\n').map((l) => '<li>' + l.replace(/^[-•*] /, '') + '</li>').join('') + '</ul>\n');
    h = h.replace(/(?:^|\n)((?:\d+\. .+(?:\n|$))+)/g, (m, block) => '\n<ol>' + block.trim().split('\n').map((l) => '<li>' + l.replace(/^\d+\. /, '') + '</li>').join('') + '</ol>\n');
    return h.split(/\n{2,}/).map((p) => (/^\s*<(ul|ol)>/.test(p) ? p : '<p>' + p.replace(/\n/g, '<br>') + '</p>')).join('');
  }
  function chatRender(scroll) {
    const log = $('chat-log'); if (!log) return;
    log.innerHTML = chat.msgs.length ? chat.msgs.map((m) => `<div class="cmsg ${m.role === 'user' ? 'me' : 'bot'} ${m.err ? 'err' : ''}">${m.role === 'user' ? esc(m.content).replace(/\n/g, '<br>') : md(m.content || '') || (m.searching ? '' : '…')}${m.searching ? `<div class="csearch">${ic('compass')}Sucht im Internet …</div>` : ''}${m.sources && m.sources.length ? `<div class="csrc">${m.sources.map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(String(s.title).slice(0, 60))}</a>`).join('')}</div>` : ''}</div>`).join('')
      : `<div class="cwelcome"><b>Frag mich alles über Amsterdam</b><p>Essen, Bars, Clubs, Coffeeshops, Rotlicht, ÖV, Regeln, Notfälle. Ich suche bei Bedarf live im Internet und kenne euren Tagesplan.</p><div class="ctips">${CHAT_TIPS.map((t) => `<button onclick="chatAsk(this.textContent)">${esc(t)}</button>`).join('')}</div></div>`;
    if (scroll !== false) log.scrollTop = log.scrollHeight;
  }
  window.chatOpen = async () => {
    if (!(await askName(false))) return;
    if (!pin && !(await askPin())) return;
    $('chat').hidden = false; document.body.classList.add('chat-open'); chatRender(); setTimeout(() => $('chat-in').focus(), 50);
  };
  window.chatClose = () => { $('chat').hidden = true; document.body.classList.remove('chat-open'); };
  window.chatClear = () => { if (chat.busy) return; chat.msgs = []; store.set('ams_chat', []); chatRender(); };
  window.chatAsk = (q) => { $('chat-in').value = q; chatSend(); };
  window.chatSend = async (ev) => {
    if (ev) ev.preventDefault();
    const inp = $('chat-in'); const q = inp.value.trim(); if (!q || chat.busy) return;
    if (!navigator.onLine) { toast('Der Chatbot braucht Internet'); return; }
    inp.value = ''; chat.busy = true; $('chat-send').disabled = true;
    chat.msgs.push({ role: 'user', content: q });
    const bot = { role: 'assistant', content: '', sources: [] }; chat.msgs.push(bot); chatRender();
    const history = chat.msgs.filter((m) => m !== bot && !m.err && m.content).slice(-12).map((m) => ({ role: m.role, content: m.content }));
    try {
      const r = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-crew-pin': pin }, body: JSON.stringify({ messages: history }) });
      if (!r.ok) { const j = await r.json().catch(() => ({})); if (r.status === 401) { pin = ''; store.set('ams_pin', ''); } throw new Error(j.error || 'Fehler ' + r.status); }
      const reader = r.body.getReader(); const dec = new TextDecoder(); let buf = ''; let last = 0;
      for (;;) {
        const { value, done } = await reader.read(); if (done) break;
        buf += dec.decode(value, { stream: true });
        let i;
        while ((i = buf.indexOf('\n')) >= 0) {
          const ln = buf.slice(0, i); buf = buf.slice(i + 1); if (!ln.trim()) continue;
          let e; try { e = JSON.parse(ln); } catch (x) { continue; }
          if (e.t === 'text') { bot.content += e.d; bot.searching = false; }
          else if (e.t === 'search') bot.searching = true;
          else if (e.t === 'sources') bot.sources = e.list || [];
          else if (e.t === 'error') { bot.content += (bot.content ? '\n\n' : '') + e.d; bot.err = !bot.content || bot.content === e.d; }
        }
        if (Date.now() - last > 80) { last = Date.now(); chatRender(); }
      }
      if (!bot.content) { bot.content = 'Keine Antwort erhalten, versuch es nochmal.'; bot.err = true; }
    } catch (err) { bot.content = err.message; bot.err = true; }
    bot.searching = false; chat.busy = false; $('chat-send').disabled = false;
    chat.msgs = chat.msgs.slice(-40); store.set('ams_chat', chat.msgs.map((m) => ({ role: m.role, content: m.content, sources: m.sources, err: m.err })));
    chatRender();
  };

  // ---------- Tabs ----------
  const TABS = ['plan', 'food', 'night', 'oev', 'wetter', 'budget', 'album', 'info', 'rueckblick'];
  function switchTab(tab) {
    if (!TABS.includes(tab)) tab = 'plan';
    const changed = ui.tab !== tab; ui.tab = tab;
    TABS.forEach((t) => { $('tab-' + t).hidden = t !== tab; });
    document.querySelectorAll('.tab[data-tab]').forEach((b) => b.setAttribute('aria-current', String(b.dataset.tab === tab)));
    if (location.hash !== '#' + tab) history.replaceState(null, '', '#' + tab);
    if (tab === 'budget') setTimeout(() => { renderBudgetChart(); renderFinesChart(); }, 40);
    setTimeout(refreshMaps, 30);
    if (tab === 'food' || tab === 'night') initExplorer(tab);
    if (tab === 'oev') setTimeout(initOev, 40);
    initDepSearch(); depTimer(tab === 'oev');
    if (tab === 'info') { loadTrash(); renderPush(); }
    if (tab === 'album') loadStorage();
    if (tab === 'rueckblick') renderReview();
    if (tab === 'wetter') setTimeout(renderWx, 40);
    renderWxChip();
    if (changed) { const nav = document.querySelector('.nav'); if (nav && window.scrollY > nav.offsetTop) window.scrollTo({ top: nav.offsetTop, behavior: 'smooth' }); }
  }
  window.switchTab = switchTab;

  function renderAll() {
    const drafts = {}; let focusId = null;
    document.querySelectorAll('.cform input[name=c]').forEach((i) => { const m = i.form.getAttribute('onsubmit').match(/'([^']+)'/); if (m && i.value) drafts[m[1]] = i.value; if (m && document.activeElement === i) focusId = m[1]; });
    renderCountdown(); renderDay(); renderChecklist(); renderFood(); renderNight(); renderSharedBudget(); renderInfos(); renderCrew(); renderAlbum(); renderQuick(); renderPolls(); renderPack(); renderWxChip(); renderRounds(); if (ui.tab === 'rueckblick') renderReview();
    document.querySelectorAll('.cform input[name=c]').forEach((i) => {
      const m = i.form.getAttribute('onsubmit').match(/'([^']+)'/); if (!m) return;
      if (drafts[m[1]]) i.value = drafts[m[1]];
      if (focusId === m[1]) i.focus();
    });
    refreshMaps();
    Object.keys(selOpen).forEach((k) => showSel(k, selOpen[k], true));
    if (oev.dayInit) { const sig = oevPlaces().map((p) => p.id).join(); if (sig !== oev.sig) { oev.sig = sig; oevPins(); oevMarkers(); } }
    pvScan();
  }

  // ---------- Persönlicher Rechner & Charts ----------
  let budgetChart = null; let finesChart = null;
  const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  function budgetValues() {
    const transit = 21.5;
    let act = 26.95 + 22.75 + 39 + 16.5 + 21.5 + 15;
    if ($('calc-swing').checked) act += 7.5;
    if ($('calc-student').checked) act -= 10;
    const food = parseFloat($('calc-food').value);
    const shop = $('calc-coffeeshop').checked ? 35 : 0;
    const night = $('calc-clubs').checked ? 65 : 15;
    const total = transit + act + food + shop + night;
    $('food-budget-label').textContent = food.toFixed(0) + ' €';
    $('total-pp').textContent = money(total); $('total-group').textContent = money(total * 3);
    return [transit, act, food, shop, night];
  }
  function chartDefaults() { if (!window.Chart) return; Chart.defaults.color = css('--ink-2'); Chart.defaults.borderColor = css('--line'); Chart.defaults.font.family = 'Inter, system-ui, sans-serif'; }
  function renderBudgetChart() {
    const values = budgetValues();
    if (!window.Chart) return;
    if (budgetChart) { budgetChart.data.datasets[0].data = values; budgetChart.update(); return; }
    chartDefaults();
    budgetChart = new Chart($('budgetChart'), {
      type: 'doughnut',
      data: { labels: ['ÖPNV', 'Tickets', 'Essen', 'Coffeeshops', 'Clubs & Drinks'], datasets: [{ data: values, backgroundColor: [CAT_COLORS.transit, CAT_COLORS.tickets, CAT_COLORS.food, CAT_COLORS.shop, CAT_COLORS.night], borderWidth: 3, borderColor: css('--paper') }] },
      options: { responsive: true, maintainAspectRatio: false, cutout: '62%', plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 12, weight: '600' } } }, tooltip: { callbacks: { label: (c) => ' ' + money(c.parsed) + ' pro Person' } } } }
    });
  }
  function renderFinesChart() {
    if (finesChart || !window.Chart) return;
    chartDefaults();
    finesChart = new Chart($('finesChart'), {
      type: 'bar',
      data: { labels: ['GVB 72h-Ticket', 'Alkohol draussen', 'Kiffen De Wallen', 'Rot mit dem Rad', 'Wildpinkeln', 'Handy am Rad', 'Müll wegwerfen'], datasets: [{ data: [21.5, 95, 100, 120, 150, 170, 280], backgroundColor: ['#13804B', '#D2001F', '#D2001F', '#D2001F', '#D2001F', '#D2001F', '#141414'], borderRadius: 6 }] },
      options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ' ca. ' + money(c.parsed.x) } } }, scales: { x: { beginAtZero: true, ticks: { callback: (v) => v + ' €' } }, y: { ticks: { font: { size: 12, weight: '600' } } } } }
    });
  }
  function rebuildCharts() {
    if (budgetChart) { budgetChart.destroy(); budgetChart = null; }
    if (finesChart) { finesChart.destroy(); finesChart = null; }
    if (typeof wxChart !== 'undefined' && wxChart) { wxChart.destroy(); wxChart = null; if (ui.tab === 'wetter') renderWx(); }
    if (ui.tab === 'budget') { renderBudgetChart(); renderFinesChart(); }
  }
  ['calc-swing', 'calc-student', 'calc-coffeeshop', 'calc-clubs'].forEach((id) => $(id).addEventListener('change', renderBudgetChart));
  $('calc-food').addEventListener('input', renderBudgetChart);
  ['food', 'adult', 'shop', 'club', 'plan'].forEach((k) => $('q-' + k).addEventListener('input', (e) => { ui.q[k] = e.target.value; if (k === 'food') renderFood(); else if (k === 'plan') renderDay(); else renderNight(); refreshMaps(); pvScan(); }));
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); rebuildCharts(); });
  fetch('images/hero.json').then((r) => (r.ok ? r.json() : null)).then((hc) => { if (!hc) return; $('hero-credit').textContent = String(hc.text || ''); if (safeLink(hc.link)) $('hero-credit').href = hc.link; }).catch(() => {});

  // ---------- Start ----------
  $('me-name').textContent = me.name || 'Name setzen';
  $('cur-btn').setAttribute('aria-pressed', String(showChf));
  loadWeather(); loadFx(); setInterval(loadWeather, 3 * 3600000);
  if (share.until > Date.now()) setTimeout(watchLoc, 1500);
  setInterval(() => { if (liveLocs().length) renderCrew(); }, 60000);
  $('wx-hour').addEventListener('input', (e) => wxSetHour(+e.target.value));
  if ('serviceWorker' in navigator) {
    // Neue Version: einmal automatisch neu laden, sobald der neue Service Worker übernimmt
    const hadCtrl = !!navigator.serviceWorker.controller; let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadCtrl && !reloaded && !busy) { reloaded = true; location.reload(); } });
    navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).then((reg) => { reg.update().catch(() => {}); document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); }); }).catch(() => {});
  }
  window.addEventListener('online', () => { load(); flushQueue(); });
  window.addEventListener('offline', () => { setSync(false, 'Offline'); $('sync').className = 'sync off'; });
  let installEvt = null;
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const showEl = (id) => { const el = $(id); if (el) el.hidden = false; };
  if (standalone) showEl('install-done');
  else if (/iphone|ipad|ipod/i.test(navigator.userAgent)) showEl('install-ios');
  else showEl('install-and');
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; showEl('install-btn'); });
  window.installApp = async () => { if (!installEvt) return; installEvt.prompt(); await installEvt.userChoice.catch(() => {}); installEvt = null; $('install-btn').hidden = true; };
  applyTheme(); mapBlocks(); renderRules(); budgetValues();
  const legacy = { itinerary: 'plan', nightlife: 'night' };
  const h = (location.hash || '').slice(1);
  switchTab(legacy[h] || h || 'plan');
  renderAll();
  load();
  setInterval(() => { if (!document.hidden && !busy) load(); }, 5000);
  setInterval(renderCountdown, 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) load(); });
  window.addEventListener('hashchange', () => { const t = location.hash.slice(1); if (t && t !== ui.tab && TABS.includes(t)) switchTab(t); });
}
