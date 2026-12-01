/* Amsterdam Crew-Guide – Frontend
   Daten kommen von /api/state und werden alle paar Sekunden abgeglichen. */
{
  // ---------- Konstanten ----------
  const DAYS = {
    fri: { label: 'Freitag', sub: 'De Wallen & Lichter', title: 'Freitag: Laser-Labyrinth, Grachtenlichter, De Wallen & Coffeeshop', subtitle: 'Nach der Bootsfahrt direkt ins Herz der Innenstadt und ins beleuchtete Rotlichtviertel.' },
    sat: { label: 'Samstag', sub: 'City, Bier & Noord', title: 'Samstag: De Pijp, Bier & Kunst, Innenstadt & Noord-Skyline', subtitle: 'Markt-Brunch, Moco & Heineken, Bummel durch die Innenstadt und abends rüber nach Noord.' },
    sun: { label: 'Sonntag', sub: 'Werft & Arcade', title: 'Sonntag: Street-Art-Werft, Retro-Arcade & Foodhallen', subtitle: 'Entspannter Start nach der Partynacht, Industrie-Vibe in Noord und Streetfood zum Abschluss.' },
    mon: { label: 'Montag', sub: 'Jordaan & Abreise', title: 'Montag: Check-out, Jordaan / Innenstadt & Heimreise', subtitle: 'Entspannter Ausklang ohne Stress vor der Rückfahrt am Mittag.' }
  };
  const FOOD_AREAS = [['all', 'Alle Viertel'], ['centrum', 'Innenstadt & Jordaan'], ['depijp', 'De Pijp'], ['noord', 'Noord / NDSM'], ['west', 'West / Oud-West']];
  const FOOD_CATS = [['all', 'Alle'], ['streetfood', '⚡ Streetfood (< 15 €)'], ['sitdown', '🍻 Sit-down (15–25 €)'], ['brunch', '🥞 Brunch & Süsses']];
  const SHOP_CATS = [['all', 'Alle Spots'], ['lounge', '🛋️ Lounge zum Chillen'], ['quality', '⭐ Top-Qualität & Beratung']];
  const CLUB_AGES = [['all', 'Alle anzeigen'], ['18plus', '✅ Sicher für 19–20 J. (18+)'], ['21plus', '⚠️ Vorsicht (21+)']];
  const HOTEL = { lat: 52.3869, lng: 4.8530, q: 'ibis Amsterdam City West, Transformatorweg 36, 1014 AK Amsterdam' };

  const FORMS = {
    stop: { title: 'Stopp', fields: [
      { k: 'day', label: 'Tag', type: 'select', options: Object.entries(DAYS).map(([k, d]) => [k, d.label]) },
      { k: 'time', label: 'Uhrzeit', type: 'time', req: true },
      { k: 'name', label: 'Name', req: true },
      { k: 'area', label: 'Viertel' },
      { k: 'price', label: 'Preis' },
      { k: 'desc', label: 'Beschreibung', type: 'textarea' },
      { k: 'q', label: 'Ort für die Karte (Name + Adresse)', req: true, hint: 'z. B. «Pllek, TT. Neveritaweg 59, Amsterdam»' }
    ] },
    food: { title: 'Food-Spot', fields: [
      { k: 'name', label: 'Name', req: true },
      { k: 'area', label: 'Viertel (Filter)', type: 'select', options: FOOD_AREAS.slice(1) },
      { k: 'areaLabel', label: 'Ortsangabe' },
      { k: 'cat', label: 'Kategorie', type: 'select', options: FOOD_CATS.slice(1) },
      { k: 'price', label: 'Preis' },
      { k: 'hours', label: 'Öffnungszeiten' },
      { k: 'desc', label: 'Beschreibung', type: 'textarea' },
      { k: 'q', label: 'Ort für die Karte (Name + Adresse)', req: true }
    ] },
    shop: { title: 'Coffeeshop', fields: [
      { k: 'name', label: 'Name', req: true },
      { k: 'cat', label: 'Typ', type: 'select', options: SHOP_CATS.slice(1) },
      { k: 'badge', label: 'Kurz-Label' },
      { k: 'areaLabel', label: 'Ortsangabe' },
      { k: 'payment', label: 'Zahlung' },
      { k: 'desc', label: 'Beschreibung', type: 'textarea' },
      { k: 'q', label: 'Ort für die Karte (Name + Adresse)', req: true }
    ] },
    club: { title: 'Club', fields: [
      { k: 'name', label: 'Name', req: true },
      { k: 'age', label: 'Alter', type: 'select', options: [['18plus', '18+'], ['21plus', '21+']] },
      { k: 'areaLabel', label: 'Ortsangabe' },
      { k: 'music', label: 'Musik' },
      { k: 'desc', label: 'Infos', type: 'textarea' },
      { k: 'q', label: 'Ort für die Karte (Name + Adresse)', req: true }
    ] },
    check: { title: 'Checklisten-Punkt', fields: [{ k: 'text', label: 'Was ist zu tun?', req: true }] },
    member: { title: 'Crew-Mitglied', fields: [{ k: 'name', label: 'Name', req: true }] },
    budget: { title: 'Budget-Posten', fields: [
      { k: 'name', label: 'Was?', req: true, hint: 'z. B. «Shelter-Tickets» oder «Pizza Samstag»' },
      { k: 'cat', label: 'Kategorie', type: 'select', options: [] },
      { k: 'amount', label: 'Betrag in €', req: true, inputmode: 'decimal', hint: 'z. B. 21,50' },
      { k: 'mode', label: 'Betrag gilt …', type: 'select', options: [['pp', 'pro Person'], ['group', 'für die ganze Gruppe (wird geteilt)']] },
      { k: 'paidBy', label: 'Schon bezahlt von', type: 'select', options: [] }
    ] }
  };
  const BUDGET_CATS = [['transit', '🚇 ÖPNV'], ['tickets', '🎟️ Tickets & Attraktionen'], ['food', '🍔 Essen & Snacks'], ['shop', '🌿 Coffeeshops'], ['night', '🪩 Clubs & Drinks'], ['other', '🛍️ Sonstiges']];
  const CAT_COLORS = { transit: '#0F4C5C', tickets: '#D95D39', food: '#E39E21', shop: '#15803D', night: '#2A9D8F', other: '#78716C' };
  FORMS.budget.fields[1].options = BUDGET_CATS;

  const RULES = {
    coffeeshop: { icon: '🌿', label: 'Coffeeshops', tag: '100 € Strassenverbot', title: '🌿 Coffeeshop-Regeln & Kiffverbot in De Wallen',
      points: ['Zutritt ab 18 und nur mit physischem Original-Ausweis (kein Foto auf dem Handy).', 'Maximal 5 Gramm pro Person; in Coffeeshops gibt es keinen Alkohol, viele nehmen nur Bargeld.', 'In De Wallen ist Kiffen auf der Strasse verboten – nach einer Verwarnung kostet es 100 €. Konsumiert in den Lounges und nehmt nichts über die Grenze mit!'] },
    alcohol: { icon: '🍺', label: 'Alkohol & Strasse', tag: 'ca. 95–110 €', title: '🍺 Alkoholverbot auf der Strasse',
      points: ['In De Wallen, am Leidseplein und am Rembrandtplein ist offener Alkohol auf der Strasse verboten (Richtwert ca. 95–110 €).', 'Auf Terrassen nur im Sitzen trinken – stehend mit Drink vor der Bar gibt Ärger.'] },
    bike: { icon: '🚲', label: 'Handy am Rad', tag: 'ca. 170 € + Gebühr', title: '🚲 Fahrrad-Regeln',
      points: ['Handy in der Hand beim Fahren kostet ca. 170 € plus Verwaltungsgebühr – nur Lenkerhalterung nutzen.', 'Ohne Licht ca. 75 €, über Rot ca. 120 €. Als Fussgänger nie auf den roten Radwegen laufen!'] },
    public: { icon: '🚽', label: 'Wildpinkeln / Müll', tag: 'ca. 140–280 €', title: '🚽 Wildpinkeln & Müll',
      points: ['Wildpinkeln wird mit ca. 140–160 € geahndet – nutzt die öffentlichen Urinale im Zentrum.', 'Müll oder Flaschen auf die Strasse werfen kann bis ca. 280 € kosten.'] }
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
  const ui = { tab: 'itinerary', day: store.get('ams_day', 'fri'), foodArea: 'all', foodCat: 'all', shop: 'all', club: 'all', rule: 'coffeeshop', open: new Set(), sel: {} };

  // ---------- Helfer ----------
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const enc = encodeURIComponent;
  const rid = (p) => p + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const gSearch = (q) => 'https://www.google.com/maps/search/?api=1&query=' + enc(q);
  const gEmbed = (q) => 'https://www.google.com/maps?q=' + enc(q) + '&z=16&output=embed';
  const gDir = (a, b, mode) => 'https://www.google.com/maps/dir/?api=1&origin=' + enc(a) + '&destination=' + enc(b) + '&travelmode=' + (mode || 'transit');
  const list = (type) => Object.values(items).filter((i) => i.type === type);
  const byName = (a, b) => String(a.name).localeCompare(String(b.name), 'de');
  const members = () => list('member').sort((a, b) => (a.order || 0) - (b.order || 0));
  const dayStops = (d) => list('stop').filter((s) => s.day === d).sort((a, b) => String(a.time).localeCompare(String(b.time)) || String(a.id).localeCompare(String(b.id)));

  function toast(msg) {
    const t = $('toast'); t.textContent = msg; t.classList.remove('hidden');
    clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.add('hidden'), 2600);
  }
  function setSync(ok, text) {
    const s = $('sync'); s.textContent = '● ' + text;
    s.className = 'shrink-0 text-[11px] font-bold whitespace-nowrap ' + (ok ? 'text-emerald-600' : 'text-red-600');
  }
  function banner(msg) { $('banner').classList.toggle('hidden', !msg); $('banner-text').textContent = msg || ''; }

  // ---------- Dialog ----------
  function openForm(title, fields, values, submitLabel) {
    return new Promise((resolve) => {
      const dlg = $('dlg'); const form = $('dlg-form');
      form.innerHTML = `<h3 class="text-lg font-extrabold text-[#0F4C5C]">${esc(title)}</h3>` + fields.map((f) => {
        const v = values[f.k] == null ? '' : values[f.k];
        const base = 'w-full mt-1 border border-stone-300 rounded-lg px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-[#0F4C5C]';
        let input;
        if (f.type === 'textarea') input = `<textarea name="${f.k}" rows="3" class="${base}">${esc(v)}</textarea>`;
        else if (f.type === 'select') input = `<select name="${f.k}" class="${base} bg-white">${f.options.map(([ov, ol]) => `<option value="${esc(ov)}" ${ov === v ? 'selected' : ''}>${esc(ol)}</option>`).join('')}</select>`;
        else input = `<input name="${f.k}" type="${f.type || 'text'}" value="${esc(v)}" ${f.req ? 'required' : ''} ${f.inputmode ? `inputmode="${f.inputmode}" pattern="[0-9]+([.,][0-9]{1,2})?"` : ''} class="${base}" ${f.k === 'name' || f.k === 'text' ? 'autofocus' : ''} />`;
        return `<label class="block text-sm font-bold text-stone-700">${esc(f.label)}${f.req ? ' *' : ''}${input}${f.hint ? `<span class="block text-[11px] font-normal text-stone-400 mt-0.5">${esc(f.hint)}</span>` : ''}</label>`;
      }).join('') + `<div class="flex justify-end gap-2 pt-2"><button value="cancel" formnovalidate class="px-4 py-2 rounded-lg text-sm font-bold text-stone-600 hover:bg-stone-100">Abbrechen</button><button value="ok" class="px-4 py-2 rounded-lg text-sm font-bold bg-[#0F4C5C] text-white">${esc(submitLabel || 'Speichern')}</button></div>`;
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
      if (j.storage === 'memory') banner('Testmodus: Daten liegen nur im Arbeitsspeicher und gehen beim Neustart verloren.'); else banner('');
      const json = JSON.stringify(j.items);
      if (json !== lastJson) {
        lastJson = json;
        items = Object.fromEntries(j.items.map((i) => [i.id, i]));
        renderAll();
      }
      setSync(true, 'Live');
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
    } catch (e) { toast('Nicht gespeichert: ' + e.message); return false; }
  }

  async function putItem(item) {
    const prev = items[item.id];
    items[item.id] = item; renderAll();
    const res = await send({ op: 'put', item });
    if (!res) { if (prev) items[item.id] = prev; else delete items[item.id]; renderAll(); return false; }
    items[item.id] = res.item; lastJson = ''; load();
    return true;
  }
  async function delItems(ids) {
    const prev = ids.map((id) => items[id]).filter(Boolean);
    ids.forEach((id) => delete items[id]); renderAll();
    const res = await send({ op: 'del', ids });
    if (!res) { prev.forEach((i) => { items[i.id] = i; }); renderAll(); return false; }
    lastJson = ''; load();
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
  async function editItem(type, id) {
    if (!(await askName(false))) return;
    const old = id ? items[id] : null;
    const spec = FORMS[type];
    if (type === 'budget') spec.fields[4].options = [['', '– noch offen –']].concat(members().map((m) => [m.id, m.name]));
    const defaults = { day: ui.day, area: type === 'food' ? 'centrum' : '', cat: type === 'food' ? 'streetfood' : type === 'shop' ? 'lounge' : type === 'budget' ? 'other' : '', age: '18plus', mode: 'pp', paidBy: '' };
    const start = old && type === 'budget' ? Object.assign({}, old, { amount: String(old.amount).replace('.', ',') }) : (old || defaults);
    const v = await openForm((old ? spec.title + ' bearbeiten' : spec.title + ' hinzufügen'), spec.fields, start);
    if (!v) return;
    if (type === 'budget') {
      const n = parseFloat(String(v.amount).replace(/\s/g, '').replace(',', '.'));
      if (!Number.isFinite(n) || n < 0) { toast('Betrag ungültig'); return; }
      v.amount = Math.round(n * 100) / 100;
    }
    const item = Object.assign({}, old || { id: rid(type.slice(0, 2)), type }, v, { by: me.name });
    if (type === 'check') { item.done = old ? !!old.done : false; item.order = old ? old.order : Date.now(); item.by = old ? old.by : ''; }
    if (type === 'member' || type === 'budget') item.order = old && old.order ? old.order : Date.now();
    if ('q' in v && (!old || old.q !== v.q || old.lat == null)) {
      toast('Suche Ort…');
      const pos = await geocode(v.q);
      if (pos) { item.lat = pos.lat; item.lng = pos.lng; }
      else { delete item.lat; delete item.lng; toast('Ort nicht gefunden – Google-Link geht trotzdem, aber kein Pin auf der Karte'); }
    }
    if (type === 'stop') { ui.day = item.day; }
    await putItem(item);
  }
  async function deleteItem(id) {
    const it = items[id]; if (!it) return;
    if (!window.confirm('«' + (it.name || it.text) + '» wirklich löschen?')) return;
    const related = Object.values(items).filter((x) => (x.type === 'comment' || x.type === 'vote') && x.target === id).map((x) => x.id);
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

  // ---------- Bausteine ----------
  function socialBar(it, mapKey) {
    const votes = list('vote').filter((v) => v.target === it.id);
    const up = votes.filter((v) => v.val > 0); const down = votes.filter((v) => v.val < 0);
    const mine = votes.find((v) => v.uid === me.uid);
    const comments = list('comment').filter((c) => c.target === it.id).sort((a, b) => a.ts - b.ts);
    const btn = 'inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition';
    const names = (arr) => esc(arr.map((v) => v.author).join(', ') || 'noch niemand');
    let html = `<div class="flex flex-wrap items-center gap-1.5 pt-2 border-t border-stone-100">
      <button onclick="selectOnMap('${mapKey}','${it.id}')" class="${btn} border-stone-200 hover:bg-stone-50">📍 Karte</button>
      <a href="${esc(gSearch(it.q || it.name))}" target="_blank" rel="noopener" class="${btn} border-stone-200 hover:bg-stone-50">↗ Google Maps</a>
      <button onclick="vote('${it.id}',1)" title="${names(up)}" class="${btn} ${mine && mine.val > 0 ? 'bg-emerald-600 text-white border-emerald-600' : 'border-stone-200 hover:bg-stone-50'}">👍 ${up.length}</button>
      <button onclick="vote('${it.id}',-1)" title="${names(down)}" class="${btn} ${mine && mine.val < 0 ? 'bg-red-600 text-white border-red-600' : 'border-stone-200 hover:bg-stone-50'}">👎 ${down.length}</button>
      <button onclick="toggleComments('${it.id}')" class="${btn} ${ui.open.has(it.id) ? 'bg-stone-800 text-white border-stone-800' : 'border-stone-200 hover:bg-stone-50'}">💬 ${comments.length}</button>
      <span class="flex-1"></span>
      <button onclick="editItem('${it.type}','${it.id}')" class="${btn} border-stone-200 hover:bg-stone-50" title="Bearbeiten">✎</button>
      <button onclick="deleteItem('${it.id}')" class="${btn} border-stone-200 hover:bg-red-50 text-red-700" title="Löschen">🗑</button>
    </div>`;
    if (up.length || down.length) html += `<p class="text-[11px] text-stone-400">👍 ${names(up)}${down.length ? ' • 👎 ' + names(down) : ''}</p>`;
    if (ui.open.has(it.id)) {
      html += `<div class="bg-stone-50 rounded-xl p-3 space-y-2">${comments.map((c) => `
        <div class="text-xs sm:text-sm"><strong class="text-[#0F4C5C]">${esc(c.author || 'Jemand')}</strong> <span class="text-[11px] text-stone-400">${esc(new Date(c.ts).toLocaleString('de-DE', { weekday: 'short', hour: '2-digit', minute: '2-digit' }))}</span>
          ${c.uid === me.uid ? `<button onclick="deleteItem('${c.id}')" class="text-[11px] text-stone-400 underline ml-1">löschen</button>` : ''}
          <p class="text-stone-700">${esc(c.text)}</p></div>`).join('') || '<p class="text-xs text-stone-400">Noch keine Kommentare.</p>'}
        <form onsubmit="addComment(event,'${it.id}')" class="flex gap-2"><input name="c" maxlength="500" placeholder="Kommentar schreiben…" class="flex-1 min-w-0 border border-stone-300 rounded-lg px-3 py-2 text-base" /><button class="px-3 py-2 rounded-lg bg-[#0F4C5C] text-white text-xs font-bold">Senden</button></form>
      </div>`;
    }
    return html;
  }

  function filterBtns(elId, opts, current, onclick, activeCls) {
    $(elId).innerHTML = opts.map(([v, l]) => `<button onclick="${onclick}('${v}')" class="px-3 py-1.5 rounded-lg text-xs font-bold ${v === current ? activeCls : 'bg-stone-100 text-stone-700 hover:bg-stone-200'}">${esc(l)}</button>`).join('');
  }
  window.setDay = (d) => { ui.day = d; store.set('ams_day', d); ui.sel.day = null; renderAll(true); };
  window.setFoodArea = (v) => { ui.foodArea = v; renderAll(true); };
  window.setFoodCat = (v) => { ui.foodCat = v; renderAll(true); };
  window.setShop = (v) => { ui.shop = v; renderAll(true); };
  window.setClub = (v) => { ui.club = v; renderAll(true); };
  window.setRule = (v) => { ui.rule = v; renderRules(); };

  // ---------- Render ----------
  function renderDay() {
    $('day-btns').innerHTML = Object.entries(DAYS).map(([k, d]) => `<button onclick="setDay('${k}')" class="py-2.5 px-2 rounded-xl text-xs sm:text-sm font-extrabold border-2 transition ${k === ui.day ? 'border-[#0F4C5C] bg-[#0F4C5C] text-white' : 'border-stone-200 bg-stone-50 text-stone-700 hover:border-stone-300'}">${d.label}<span class="block text-[11px] font-normal opacity-80">${d.sub}</span></button>`).join('');
    const d = DAYS[ui.day]; const stops = dayStops(ui.day);
    const walk = stops.length > 1 ? 'https://www.google.com/maps/dir/' + stops.map((s) => enc(s.q || s.name)).join('/') : '';
    let html = `<div class="bg-teal-50 border border-teal-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
      <div><h3 class="text-base sm:text-lg font-extrabold text-[#0F4C5C]">${esc(d.title)}</h3><p class="text-xs sm:text-sm text-teal-900 mt-0.5">${esc(d.subtitle)}</p></div>
      ${walk ? `<a href="${esc(walk)}" target="_blank" rel="noopener" class="shrink-0 inline-flex justify-center bg-[#0F4C5C] text-white text-xs font-bold px-3.5 py-2.5 rounded-xl">🧭 Ganze Tagesroute in Google Maps</a>` : ''}</div>`;
    if (!stops.length) html += '<div class="bg-white p-6 rounded-2xl border border-stone-200 text-center text-sm text-stone-500">Noch keine Stopps für diesen Tag.</div>';
    stops.forEach((s, i) => {
      const prev = stops[i - 1];
      html += `<div id="card-${s.id}" class="card bg-white rounded-2xl p-4 border border-stone-200 shadow-sm space-y-2">
        <div class="flex flex-wrap items-center gap-2">
          <span class="bg-[#0F4C5C] text-white text-xs font-extrabold px-2.5 py-1 rounded-lg">${esc(s.time)}</span>
          ${s.area ? `<span class="bg-stone-100 text-stone-600 text-xs font-semibold px-2 py-0.5 rounded-md">📍 ${esc(s.area)}</span>` : ''}
          ${s.price ? `<span class="bg-amber-100 text-amber-900 text-xs font-bold px-2 py-0.5 rounded-md">💶 ${esc(s.price)}</span>` : ''}
        </div>
        <h4 class="text-base font-extrabold text-stone-900">${i + 1}. ${esc(s.name)}</h4>
        ${s.desc ? `<p class="text-xs sm:text-sm text-stone-600 leading-relaxed">${esc(s.desc)}</p>` : ''}
        ${prev ? `<a href="${esc(gDir(prev.q || prev.name, s.q || s.name))}" target="_blank" rel="noopener" class="inline-flex items-center gap-1.5 bg-[#D95D39] hover:bg-[#c24e2c] text-white text-xs font-bold px-3 py-2 rounded-xl">🗺️ Route von «${esc(prev.name.slice(0, 28))}${prev.name.length > 28 ? '…' : ''}»</a>` : ''}
        ${socialBar(s, 'day')}
      </div>`;
    });
    $('day-content-container').innerHTML = html;
  }

  function renderChecklist() {
    const checks = list('check').sort((a, b) => (a.order || 0) - (b.order || 0));
    const done = checks.filter((c) => c.done).length;
    $('header-checklist-badge').textContent = `${done} / ${checks.length} erledigt`;
    $('checklist-container').innerHTML = checks.map((c) => `
      <div class="p-3 rounded-xl border ${c.done ? 'bg-emerald-50 border-emerald-300' : 'bg-stone-50 border-stone-200'} flex items-start gap-2.5">
        <button onclick="toggleCheck('${c.id}')" class="flex-1 text-left flex items-start gap-2.5">
          <span class="text-base mt-0.5">${c.done ? '☑️' : '⬜'}</span>
          <span class="text-xs sm:text-sm font-medium ${c.done ? 'line-through text-emerald-900/70' : 'text-stone-800'}">${esc(c.text)}${c.done && c.by ? `<span class="block no-underline text-[11px] text-emerald-700 font-bold" style="text-decoration:none">✓ ${esc(c.by)}</span>` : ''}</span>
        </button>
        <button onclick="editItem('check','${c.id}')" class="text-xs text-stone-400 hover:text-stone-700" title="Bearbeiten">✎</button>
        <button onclick="deleteItem('${c.id}')" class="text-xs text-stone-400 hover:text-red-600" title="Löschen">🗑</button>
      </div>`).join('') || '<p class="text-sm text-stone-500">Checkliste ist leer.</p>';
  }

  function spotCard(s, mapKey, head, sub, btnCls) {
    return `<div id="card-${s.id}" class="card bg-white rounded-2xl p-4 border ${s.age === '21plus' ? 'border-red-300 bg-red-50/30' : 'border-stone-200'} shadow-sm flex flex-col justify-between gap-2">
      <div>
        <div class="flex items-center justify-between gap-2 mb-1.5">${head}</div>
        <h3 class="text-base font-extrabold text-stone-900">${esc(s.name)}</h3>
        ${sub}
        ${s.desc ? `<p class="text-xs sm:text-sm text-stone-600 mt-2 leading-relaxed">${esc(s.desc)}</p>` : ''}
      </div>
      ${socialBar(s, mapKey)}
    </div>`;
  }
  function filteredFood() { return list('food').filter((s) => (ui.foodArea === 'all' || s.area === ui.foodArea) && (ui.foodCat === 'all' || s.cat === ui.foodCat)).sort(byName); }
  function filteredShops() { return list('shop').filter((s) => ui.shop === 'all' || s.cat === ui.shop).sort(byName); }
  function filteredClubs() { return list('club').filter((s) => ui.club === 'all' || s.age === ui.club).sort((a, b) => String(a.age).localeCompare(String(b.age)) || byName(a, b)); }

  function renderFood() {
    filterBtns('food-area-filters', FOOD_AREAS, ui.foodArea, 'setFoodArea', 'bg-[#0F4C5C] text-white');
    filterBtns('food-cat-filters', FOOD_CATS, ui.foodCat, 'setFoodCat', 'bg-[#D95D39] text-white');
    const f = filteredFood();
    $('food-grid').innerHTML = f.map((s) => spotCard(s, 'food',
      `<span class="text-xs font-bold text-[#0F4C5C] bg-teal-50 px-2.5 py-0.5 rounded-md">📍 ${esc(s.areaLabel || '')}</span><span class="text-xs font-extrabold text-amber-900 bg-amber-100 px-2.5 py-0.5 rounded-md whitespace-nowrap">${esc(s.price || '')}</span>`,
      s.hours ? `<p class="text-[11px] font-semibold text-stone-400 mt-0.5">🕒 ${esc(s.hours)}</p>` : '')).join('') ||
      '<div class="col-span-full bg-white p-6 rounded-2xl border border-stone-200 text-center text-sm text-stone-500">Keine Spots für diese Filterkombi – wählt oben «Alle».</div>';
  }
  function renderNight() {
    filterBtns('shop-filters', SHOP_CATS, ui.shop, 'setShop', 'bg-[#0F4C5C] text-white');
    filterBtns('club-filters', CLUB_AGES, ui.club, 'setClub', 'bg-[#0F4C5C] text-white');
    $('coffeeshops-grid').innerHTML = filteredShops().map((s) => spotCard(s, 'night',
      `<span class="text-xs font-extrabold bg-emerald-100 text-emerald-900 px-2.5 py-0.5 rounded-md">${esc(s.badge || (s.cat === 'quality' ? '⭐ Qualität' : '🛋️ Lounge'))}</span><span class="text-xs font-semibold text-stone-500">💳 ${esc(s.payment || '')}</span>`,
      `<p class="text-[11px] font-semibold text-stone-400">📍 ${esc(s.areaLabel || '')}</p>`)).join('') || '<p class="text-sm text-stone-500">Keine Coffeeshops.</p>';
    $('clubs-grid').innerHTML = filteredClubs().map((s) => spotCard(s, 'night',
      `<span class="text-xs font-extrabold px-2.5 py-0.5 rounded-md ${s.age === '21plus' ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'}">${s.age === '21plus' ? '⚠️ 21+' : '✅ 18+'}</span><span class="text-xs font-semibold text-stone-500">🎵 ${esc(s.music || '')}</span>`,
      `<p class="text-[11px] font-semibold text-stone-400">📍 ${esc(s.areaLabel || '')}</p>`)).join('') || '<p class="text-sm text-stone-500">Keine Clubs.</p>';
  }
  function renderRules() {
    $('rules-tabs').innerHTML = Object.entries(RULES).map(([k, r]) => `<button onclick="setRule('${k}')" class="p-2.5 rounded-xl text-left border-2 ${k === ui.rule ? 'border-[#D95D39] bg-orange-50' : 'border-stone-200 bg-stone-50'}"><span class="text-lg block">${r.icon}</span><span class="text-xs font-extrabold text-stone-800 block mt-1">${r.label}</span><span class="text-[11px] font-bold ${k === ui.rule ? 'text-[#D95D39]' : 'text-stone-500'}">${r.tag}</span></button>`).join('');
    const r = RULES[ui.rule];
    $('rule-detail-box').innerHTML = `<h4 class="font-extrabold text-stone-900 mb-2">${r.title}</h4><ul class="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">${r.points.map((p) => `<li>${p}</li>`).join('')}</ul>`;
  }

  // ---------- Gemeinsames Budget ----------
  const money = (n) => (Math.round(n * 100) / 100).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
  function renderSharedBudget() {
    const crew = members(); const n = crew.length || 3;
    const posts = list('budget').sort((a, b) => BUDGET_CATS.findIndex((c) => c[0] === a.cat) - BUDGET_CATS.findIndex((c) => c[0] === b.cat) || (a.order || 0) - (b.order || 0));
    const pp = (b) => (b.mode === 'group' ? b.amount / n : b.amount);
    const total = (b) => (b.mode === 'group' ? b.amount : b.amount * n);
    const perPerson = posts.reduce((s, b) => s + pp(b), 0);
    const paidPosts = posts.filter((b) => b.paidBy && items[b.paidBy]);
    const paidSum = paidPosts.reduce((s, b) => s + total(b), 0);
    const limit = items.set_limit ? items.set_limit.amount : 0;
    const left = limit - perPerson;
    const pct = limit ? Math.min(100, (perPerson / limit) * 100) : 0;

    // Kategorien
    const byCat = BUDGET_CATS.map(([k, l]) => ({ k, l, v: posts.filter((b) => (b.cat || 'other') === k).reduce((s, b) => s + pp(b), 0) })).filter((c) => c.v > 0);
    const maxCat = Math.max(1, ...byCat.map((c) => c.v));

    // Abrechnung
    let settle = '';
    if (crew.length < 2) settle = '<p class="text-sm text-stone-500">Tragt oben mindestens 2 Crew-Mitglieder ein, dann rechnet die Seite aus, wer wem was schuldet.</p>';
    else if (!paidPosts.length) settle = '<p class="text-sm text-stone-500">Noch nichts bezahlt. Bei einem Posten «Bezahlt?» antippen und eintragen, wer gezahlt hat.</p>';
    else {
      const bal = Object.fromEntries(crew.map((m) => [m.id, 0]));
      paidPosts.forEach((b) => { const t = total(b); bal[b.paidBy] += t; crew.forEach((m) => { bal[m.id] -= t / crew.length; }); });
      const rows = crew.map((m) => `<div class="flex justify-between text-sm py-1"><span>${esc(m.name)}</span><span class="font-bold tabular-nums ${bal[m.id] > 0.004 ? 'text-emerald-700' : bal[m.id] < -0.004 ? 'text-red-700' : 'text-stone-500'}">${bal[m.id] > 0 ? '+' : ''}${money(bal[m.id])}</span></div>`).join('');
      const debt = crew.map((m) => ({ m, v: -bal[m.id] })).filter((x) => x.v > 0.004).sort((a, b) => b.v - a.v);
      const cred = crew.map((m) => ({ m, v: bal[m.id] })).filter((x) => x.v > 0.004).sort((a, b) => b.v - a.v);
      const tx = [];
      let i = 0; let j = 0;
      while (i < debt.length && j < cred.length) {
        const x = Math.min(debt[i].v, cred[j].v);
        tx.push(`<li class="flex items-center justify-between gap-2 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 text-sm"><span><strong>${esc(debt[i].m.name)}</strong> → <strong>${esc(cred[j].m.name)}</strong></span><strong class="tabular-nums whitespace-nowrap">${money(x)}</strong></li>`);
        debt[i].v -= x; cred[j].v -= x;
        if (debt[i].v < 0.005) i++;
        if (cred[j].v < 0.005) j++;
      }
      settle = `<div class="grid grid-cols-1 sm:grid-cols-2 gap-4"><div><p class="text-xs font-bold text-stone-400 mb-1">Kontostand (bezahlt minus Anteil)</p>${rows}</div>
        <div><p class="text-xs font-bold text-stone-400 mb-1">So gleicht ihr aus</p>${tx.length ? `<ul class="space-y-1.5">${tx.join('')}</ul>` : '<p class="text-sm text-emerald-700 font-bold">Alles ausgeglichen ✓</p>'}</div></div>`;
    }

    const catLabel = (k) => (BUDGET_CATS.find((c) => c[0] === k) || BUDGET_CATS[5])[1];
    const rowsHtml = posts.map((b) => {
      const payer = b.paidBy && items[b.paidBy];
      return `<div class="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5 border-b border-stone-100 last:border-0">
        <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${CAT_COLORS[b.cat] || CAT_COLORS.other}"></span>
        <div class="flex-1 min-w-[140px]"><p class="text-sm font-bold text-stone-900">${esc(b.name)}</p><p class="text-[11px] text-stone-400">${esc(catLabel(b.cat))} • ${b.mode === 'group' ? money(b.amount) + ' Gruppe' : money(b.amount) + ' p. P.'}</p></div>
        <span class="text-sm font-extrabold tabular-nums whitespace-nowrap text-[#0F4C5C]">${money(pp(b))}<span class="text-[11px] font-semibold text-stone-400"> p. P.</span></span>
        <button onclick="togglePaid('${b.id}')" class="text-[11px] font-bold px-2.5 py-1.5 rounded-lg border ${payer ? 'bg-emerald-50 border-emerald-300 text-emerald-800' : 'border-stone-200 text-stone-500 hover:bg-stone-50'}">${payer ? '✓ ' + esc(payer.name) + ' hat bezahlt' : 'Bezahlt?'}</button>
        <button onclick="editItem('budget','${b.id}')" class="text-xs text-stone-400 hover:text-stone-700" title="Bearbeiten">✎</button>
        <button onclick="deleteItem('${b.id}')" class="text-xs text-stone-400 hover:text-red-600" title="Löschen">🗑</button>
      </div>`;
    }).join('');

    $('shared-budget').innerHTML = `
      <div class="bg-white rounded-2xl p-4 sm:p-5 border border-stone-200 shadow-sm space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div>
            <h2 class="text-lg sm:text-xl font-extrabold text-[#0F4C5C]">💶 Gemeinsames Budget</h2>
            <p class="text-sm text-stone-600 mt-1">Alle Kosten vor Ort planen, eintragen wer bezahlt hat, und am Ende sauber abrechnen. Für alle sichtbar.</p>
          </div>
          <button onclick="editItem('budget')" class="shrink-0 bg-[#0F4C5C] text-white text-sm font-bold px-4 py-2.5 rounded-xl">＋ Posten</button>
        </div>
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="text-xs font-bold text-stone-400 mr-1">Crew (${crew.length}):</span>
          ${crew.map((m) => `<span class="inline-flex items-center gap-1 bg-teal-50 border border-teal-200 text-teal-900 text-xs font-bold pl-2.5 pr-1 py-1 rounded-full">${esc(m.name)}<button onclick="editItem('member','${m.id}')" class="px-1 text-teal-600" title="Umbenennen">✎</button><button onclick="deleteItem('${m.id}')" class="px-1 text-teal-600" title="Entfernen">✕</button></span>`).join('')}
          <button onclick="editItem('member')" class="text-xs font-bold text-[#0F4C5C] border border-dashed border-[#0F4C5C]/40 px-2.5 py-1 rounded-full">＋ Person</button>
          ${crew.length ? '' : '<span class="text-[11px] text-stone-400">Bis ihr Namen eintragt, wird mit 3 Personen gerechnet.</span>'}
        </div>
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          <div class="bg-stone-50 border border-stone-200 rounded-xl p-3"><span class="text-[11px] text-stone-500 block">Geplant pro Person</span><strong class="text-xl font-extrabold text-[#0F4C5C] tabular-nums">${money(perPerson)}</strong></div>
          <div class="bg-stone-50 border border-stone-200 rounded-xl p-3"><span class="text-[11px] text-stone-500 block">Gesamt für ${n}</span><strong class="text-xl font-extrabold text-[#D95D39] tabular-nums">${money(perPerson * n)}</strong></div>
          <div class="bg-stone-50 border border-stone-200 rounded-xl p-3"><span class="text-[11px] text-stone-500 block">Schon bezahlt</span><strong class="text-xl font-extrabold text-emerald-700 tabular-nums">${money(paidSum)}</strong></div>
          <button onclick="editLimit()" class="text-left bg-stone-50 border border-stone-200 hover:border-[#0F4C5C] rounded-xl p-3"><span class="text-[11px] text-stone-500 block">${limit ? 'Übrig pro Person ✎' : 'Budget-Limit'}</span><strong class="text-xl font-extrabold tabular-nums ${!limit ? 'text-stone-400' : left < 0 ? 'text-red-700' : 'text-emerald-700'}">${limit ? money(left) : '＋ festlegen'}</strong></button>
        </div>
        ${limit ? `<div><div class="flex justify-between text-[11px] font-bold text-stone-500 mb-1"><span>${money(perPerson)} von ${money(limit)} pro Person verplant</span><span>${Math.round((perPerson / limit) * 100)} %</span></div>
          <div class="h-3 bg-stone-100 rounded-full overflow-hidden"><div class="h-full rounded-full ${left < 0 ? 'bg-red-600' : pct > 85 ? 'bg-amber-500' : 'bg-emerald-600'}" style="width:${pct}%"></div></div>
          ${left < 0 ? `<p class="text-xs font-bold text-red-700 mt-1">Ihr liegt ${money(-left)} pro Person über dem Limit.</p>` : ''}</div>` : ''}
        ${byCat.length ? `<div class="space-y-1.5">${byCat.map((c) => `<div class="grid grid-cols-[minmax(0,10rem)_1fr_auto] items-center gap-2 text-xs"><span class="font-semibold text-stone-600 truncate">${c.l}</span><div class="h-2.5 bg-stone-100 rounded-full"><div class="h-full rounded-full" style="width:${(c.v / maxCat) * 100}%;background:${CAT_COLORS[c.k]}"></div></div><span class="font-bold tabular-nums whitespace-nowrap">${money(c.v)}</span></div>`).join('')}</div>` : ''}
      </div>
      <div class="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <div class="lg:col-span-3 bg-white rounded-2xl p-4 sm:p-5 border border-stone-200 shadow-sm">
          <h3 class="text-base font-extrabold text-[#0F4C5C] mb-1">Posten</h3>
          ${rowsHtml || '<p class="text-sm text-stone-500 py-3">Noch keine Posten. Mit «＋ Posten» loslegen.</p>'}
        </div>
        <div class="lg:col-span-2 bg-white rounded-2xl p-4 sm:p-5 border border-stone-200 shadow-sm">
          <h3 class="text-base font-extrabold text-[#0F4C5C] mb-2">🤝 Abrechnung</h3>
          ${settle}
          <p class="text-[11px] text-stone-400 mt-3">Bezahlte Posten werden gleichmässig auf alle Crew-Mitglieder verteilt.</p>
        </div>
      </div>`;
  }

  // ---------- Karten ----------
  const maps = {};
  function mapBlocks() {
    document.querySelectorAll('[data-mapblock]').forEach((el) => {
      const k = el.dataset.mapblock;
      el.innerHTML = `<div class="md:col-span-3 map-box rounded-2xl overflow-hidden border border-stone-200 shadow-sm bg-stone-100" id="map-${k}"></div>
        <div class="md:col-span-2 bg-white rounded-2xl border border-stone-200 shadow-sm flex flex-col overflow-hidden min-h-[300px]">
          <div class="px-3 py-2.5 flex items-center justify-between gap-2 border-b border-stone-100">
            <span class="text-xs font-extrabold text-[#0F4C5C] truncate" id="gtitle-${k}">Google Maps</span>
            <a id="glink-${k}" href="#" target="_blank" rel="noopener" class="shrink-0 text-[11px] font-bold text-[#D95D39] underline">In App öffnen ↗</a>
          </div>
          <iframe id="gframe-${k}" class="flex-1 w-full min-h-[260px] border-0" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Google Maps"></iframe>
        </div>`;
    });
  }
  function getMap(k) {
    if (maps[k]) return maps[k];
    const el = $('map-' + k);
    if (!el || !window.L || el.offsetParent === null) return null;
    const m = L.map(el, { scrollWheelZoom: false, tap: true }).setView([52.372, 4.89], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(m);
    L.marker([HOTEL.lat, HOTEL.lng], { icon: L.divIcon({ className: '', html: '<div class="pin" style="background:#1F2937"><span>H</span></div>', iconSize: [30, 30], iconAnchor: [15, 30] }), zIndexOffset: -100 })
      .addTo(m).bindPopup('<strong>ibis Amsterdam City West</strong><br>Euer Hotel');
    maps[k] = { map: m, layer: L.layerGroup().addTo(m), markers: {}, sig: '' };
    return maps[k];
  }
  function pointsFor(k) {
    if (k === 'day') return dayStops(ui.day).map((s, i) => ({ it: s, label: String(i + 1), color: '#D95D39' }));
    if (k === 'food') return filteredFood().map((s) => ({ it: s, label: '🍴', color: s.cat === 'sitdown' ? '#0F4C5C' : s.cat === 'brunch' ? '#D97706' : '#D95D39' }));
    return filteredShops().map((s) => ({ it: s, label: '🌿', color: '#15803D' }))
      .concat(filteredClubs().map((s) => ({ it: s, label: '♪', color: s.age === '21plus' ? '#B91C1C' : '#0F766E' })));
  }
  function drawMap(k) {
    const M = getMap(k); if (!M) return;
    const pts = pointsFor(k).filter((p) => typeof p.it.lat === 'number' && typeof p.it.lng === 'number');
    M.layer.clearLayers(); M.markers = {};
    pts.forEach((p) => {
      const sel = ui.sel[k] === p.it.id;
      const mk = L.marker([p.it.lat, p.it.lng], { icon: L.divIcon({ className: '', html: `<div class="pin ${sel ? 'sel' : ''}" style="background:${p.color}"><span>${esc(p.label)}</span></div>`, iconSize: [30, 30], iconAnchor: [15, 30], popupAnchor: [0, -28] }), zIndexOffset: sel ? 500 : 0 });
      mk.bindPopup(`<strong>${esc(p.it.name)}</strong>${p.it.time ? '<br>' + esc(p.it.time) + ' Uhr' : ''}<br><a href="#card-${p.it.id}" onclick="flashCard('${p.it.id}');return false;">Zur Karte im Plan ↓</a>`);
      mk.on('click', () => { ui.sel[k] = p.it.id; showGoogle(k, p.it); });
      mk.addTo(M.layer); M.markers[p.it.id] = mk;
    });
    if (k === 'day' && pts.length > 1) L.polyline(pts.map((p) => [p.it.lat, p.it.lng]), { color: '#0F4C5C', weight: 3, opacity: 0.6, dashArray: '6 6' }).addTo(M.layer);
    const sig = k + ':' + pts.map((p) => p.it.id + p.it.lat + p.it.lng).join('|');
    if (sig !== M.sig) {
      M.sig = sig;
      if (pts.length) M.map.fitBounds(L.latLngBounds(pts.map((p) => [p.it.lat, p.it.lng])), { padding: [30, 30], maxZoom: 15 });
    }
    const cur = pts.find((p) => p.it.id === ui.sel[k]) || pts[0];
    if (cur && $('gframe-' + k).dataset.q !== (cur.it.q || cur.it.name)) showGoogle(k, cur.it);
  }
  function showGoogle(k, it) {
    const q = it.q || it.name; const f = $('gframe-' + k);
    if (f.dataset.q === q) return;
    f.dataset.q = q; f.src = gEmbed(q);
    $('gtitle-' + k).textContent = '📍 ' + it.name; $('glink-' + k).href = gSearch(q);
  }
  function selectOnMap(k, id) {
    const it = items[id]; if (!it) return;
    ui.sel[k] = id; showGoogle(k, it); drawMap(k);
    const M = maps[k];
    if (M && M.markers[id]) { M.map.setView(M.markers[id].getLatLng(), 16); M.markers[id].openPopup(); }
    else toast('Kein Pin für diesen Ort – Google-Ansicht zeigt ihn trotzdem');
    const box = $('map-' + k); if (box) box.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  function flashCard(id) {
    const c = $('card-' + id); if (!c) return;
    c.scrollIntoView({ behavior: 'smooth', block: 'center' });
    c.classList.add('flash'); setTimeout(() => c.classList.remove('flash'), 1600);
  }
  Object.assign(window, { selectOnMap, flashCard });

  function refreshMaps() {
    const k = { itinerary: 'day', food: 'food', nightlife: 'night' }[ui.tab];
    if (!k) return;
    const M = getMap(k); if (M) M.map.invalidateSize();
    drawMap(k);
  }

  // ---------- Tabs ----------
  function switchTab(tab) {
    ui.tab = tab;
    document.querySelectorAll('.tab-section').forEach((el) => el.classList.toggle('hidden', el.id !== 'tab-' + tab));
    document.querySelectorAll('.nav-btn').forEach((b) => {
      const on = b.dataset.tab === tab;
      b.className = 'nav-btn flex-1 sm:flex-none whitespace-nowrap px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition ' + (on ? 'bg-[#0F4C5C] text-white' : 'text-stone-600 hover:bg-stone-100');
    });
    if (location.hash !== '#' + tab) history.replaceState(null, '', '#' + tab);
    if (tab === 'budget') setTimeout(() => { renderBudgetChart(); renderFinesChart(); }, 40);
    setTimeout(refreshMaps, 30);
  }
  window.switchTab = switchTab;

  function renderAll() {
    // Eingaben in offenen Kommentarfeldern nicht verlieren
    const drafts = {};
    document.querySelectorAll('form[onsubmit] input[name=c]').forEach((i) => { const m = i.form.getAttribute('onsubmit').match(/'([^']+)'/); if (m && i.value) drafts[m[1]] = i.value; });
    const focusId = document.activeElement && document.activeElement.name === 'c' ? (document.activeElement.form.getAttribute('onsubmit').match(/'([^']+)'/) || [])[1] : null;
    renderDay(); renderChecklist(); renderFood(); renderNight(); renderSharedBudget();
    document.querySelectorAll('form[onsubmit] input[name=c]').forEach((i) => {
      const m = i.form.getAttribute('onsubmit').match(/'([^']+)'/); if (!m) return;
      if (drafts[m[1]]) i.value = drafts[m[1]];
      if (focusId === m[1]) i.focus();
    });
    refreshMaps();
  }

  // ---------- Budget ----------
  let budgetChart = null; let finesChart = null;
  function wrapLabel(str) {
    if (str.length <= 16) return str;
    const lines = []; let cur = '';
    str.split(' ').forEach((w) => { if ((cur + ' ' + w).trim().length <= 16) cur = (cur + ' ' + w).trim(); else { if (cur) lines.push(cur); cur = w; } });
    if (cur) lines.push(cur); return lines;
  }
  const eur = (n) => n.toFixed(2).replace('.', ',') + ' €';
  function budgetValues() {
    const transit = 21.5;
    let act = 26.95 + 22.75 + 39 + 16.5 + 19.5 + 15;
    if ($('calc-swing').checked) act += 7.5;
    if ($('calc-student').checked) act -= 11;
    const food = parseFloat($('calc-food').value);
    const shop = $('calc-coffeeshop').checked ? 35 : 0;
    const night = $('calc-clubs').checked ? 65 : 15;
    const total = transit + act + food + shop + night;
    $('food-budget-label').textContent = food.toFixed(0) + ' €';
    $('total-pp').textContent = eur(total); $('total-group').textContent = eur(total * 3);
    return [transit, act, food, shop, night];
  }
  function renderBudgetChart() {
    const values = budgetValues();
    if (!window.Chart) return;
    if (budgetChart) { budgetChart.data.datasets[0].data = values; budgetChart.update(); return; }
    budgetChart = new Chart($('budgetChart'), {
      type: 'doughnut',
      data: { labels: ['ÖPNV 72h', 'Attraktionen & Tickets', 'Essen & Snacks', 'Coffeeshops', 'Clubs & Drinks'].map(wrapLabel), datasets: [{ data: values, backgroundColor: ['#0F4C5C', '#D95D39', '#E39E21', '#15803D', '#2A9D8F'], borderWidth: 2, borderColor: '#fff' }] },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 11, weight: 'bold' } } }, tooltip: { callbacks: { title: (i) => [].concat(i[0].label).join(' '), label: (c) => ' ' + eur(c.parsed) + ' pro Person' } } } }
    });
  }
  function renderFinesChart() {
    if (finesChart || !window.Chart) return;
    const labels = ['GVB 72h-Ticket', 'Alkohol Strasse (Zentrum)', 'Kiffen Strasse (De Wallen)', 'Rote Ampel Fahrrad', 'Wildpinkeln', 'Handy am Fahrrad', 'Müll auf die Strasse'];
    finesChart = new Chart($('finesChart'), {
      type: 'bar',
      data: { labels: labels.map(wrapLabel), datasets: [{ label: 'Betrag in €', data: [21.5, 95, 100, 120, 150, 170, 280], backgroundColor: ['#0F4C5C', '#E39E21', '#D95D39', '#D95D39', '#B91C1C', '#B91C1C', '#7F1D1D'], borderRadius: 6 }] },
      options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { callbacks: { title: (i) => [].concat(i[0].label).join(' '), label: (c) => ' ca. ' + eur(c.parsed.x) } } }, scales: { x: { beginAtZero: true, ticks: { callback: (v) => v + ' €', font: { size: 10 } } }, y: { ticks: { font: { size: 10, weight: '600' } } } } }
    });
  }
  ['calc-swing', 'calc-student', 'calc-coffeeshop', 'calc-clubs'].forEach((id) => $(id).addEventListener('change', renderBudgetChart));
  $('calc-food').addEventListener('input', renderBudgetChart);

  // ---------- Start ----------
  $('me-name').textContent = me.name || 'Name setzen';
  mapBlocks(); renderRules(); budgetValues();
  const startTab = (location.hash || '').slice(1);
  switchTab(['itinerary', 'food', 'nightlife', 'budget'].includes(startTab) ? startTab : 'itinerary');
  renderAll();
  load();
  setInterval(() => { if (!document.hidden && !busy) load(); }, 5000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) load(); });
  window.addEventListener('hashchange', () => { const t = location.hash.slice(1); if (t && t !== ui.tab && $('tab-' + t)) switchTab(t); });
}
