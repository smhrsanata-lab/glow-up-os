/* GLOW UP OS — cœur : utilitaires, stockage, feuilles, focus, rappels.
   Architecture : un état S découpé en modules (tasks, days, wlog…).
   Chaque module est enregistré sur l'appareil (localStorage) et, dans Claude,
   synchronisé dans ta base privée (un document par module). */

/* ---------- utilitaires ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
const pad = n => String(n).padStart(2, '0');
const k = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const P = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d || 1); };
const add = (s, n) => { const d = P(s); d.setDate(d.getDate() + n); return k(d); };
const T = () => k(new Date());
const mon = s => { const d = P(s); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return k(d); };
const mk = s => s.slice(0, 7);
const fD = (s, o) => P(s).toLocaleDateString('fr-FR', o);
const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
const hm = t => { if (!t) return null; const [a, b] = t.split(':').map(Number); return a * 60 + b; };
const eur = n => (+n || 0).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
const sum = a => a.reduce((x, y) => x + (+y || 0), 0);
const fmtMin = m => m >= 60 ? `${Math.floor(m / 60)} h ${pad(m % 60)}` : `${m} min`;
const dayName = s => fD(s, { weekday: 'long' });

/* ---------- état ---------- */
const KEY = 'glowos.v1';
const MODS = ['profile', 'tasks', 'events', 'projects', 'invoices', 'days', 'weeks', 'months', 'habits', 'hlog', 'program', 'schedule',
  'wlog', 'live', 'measures', 'focus', 'worklog', 'groceries', 'fridge', 'myRecipes', 'journal', 'goals', 'ideas', 'budget', 'vision', 'selfcare', 'gk', 'trips', 'hair', 'chemin', 'six', 'meta'];

function defaults() {
  return {
    profile: { name: '', height: 170, weight: 65, protein: 130, water: 8, caTarget: 3000, budgetTarget: 1500, showWeight: false,
      work: 25, brk: 5, longBrk: 15, rest: 90, remMorning: '08:30', remLunch: '13:30', remSport: '17:30', remSupp: '21:30', remSuppOn: true, remSunday: '18:00', remPm: '07:30', remPn: '13:00', remPe: '21:30', remMm: '07:45', remMe: '22:00', remSpiOn: true },
    tasks: [], events: [], projects: [], invoices: [], days: {}, weeks: {}, months: {},
    habits: GL.HABITS.map(([id, n]) => ({ id, n, on: true })), hlog: {},
    program: JSON.parse(JSON.stringify(GL.PROGRAM)), schedule: { ...GL.SCHEDULE },
    wlog: [], live: null, measures: [], focus: [], worklog: [], groceries: [], fridge: [], myRecipes: [],
    journal: {}, gk: {}, trips: [], hair: {}, chemin: null, six: {}, goals: [], ideas: [], budget: [], vision: [], selfcare: [...GL.SELFCARE],
    meta: { at: {}, skip: {}, created: T(), run: null }
  };
}
function load() {
  const d = defaults();
  try { const raw = JSON.parse(localStorage.getItem(KEY) || 'null'); if (raw) for (const m of MODS) if (raw[m] !== undefined) d[m] = raw[m]; } catch (e) { }
  d.profile = { ...defaults().profile, ...d.profile };
  d.meta = { ...defaults().meta, ...d.meta };
  return d;
}
let S = load();
/* Pas de séances ajoutées d'office : le planning sport n'existe que si tu as choisi tes jours toi-même */
if (!S.meta.at.schedule) S.schedule = {};
let LOCAL_OK = true;
const dirty = new Set();
let pushT = null;
function save(...mods) {
  const now = Date.now();
  for (const m of mods) { S.meta.at[m] = now; dirty.add(m); }
  dirty.add('meta');
  try { localStorage.setItem(KEY, JSON.stringify(S)); LOCAL_OK = true; } catch (e) { LOCAL_OK = false; }
  clearTimeout(pushT); pushT = setTimeout(push, 900);
  if (window.schedulePlan) schedulePlan();
}

/* ---------- synchronisation Claude (si disponible) ---------- */
const SYNC = { db: null, uid: null, state: 'local', last: null };
async function initSync() {
  if (!window.claude?.use) { SYNC.state = 'local'; return; }
  try {
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
    if (!db || !user) { SYNC.state = 'local'; return; }
    SYNC.uid = await user.id(); if (!SYNC.uid) { SYNC.state = 'local'; return; }
    SYNC.db = db; SYNC.state = 'loading';
    const base = 'data/users/' + SYNC.uid + '/';
    const timeout = new Promise((_, r) => setTimeout(() => r(new Error('timeout')), 10000));
    const snaps = await Promise.race([Promise.all(MODS.map(m => db.doc(base + m).get())), timeout]);
    let changed = false;
    snaps.forEach((snap, i) => {
      const m = MODS[i];
      if (!snap.exists) { if (S.meta.at[m] || m === 'meta') dirty.add(m); return; }
      const d = snap.data(); const at = d.at || 0;
      if (m === 'meta') { const r = JSON.parse(d.json); S.meta.skip = { ...r.skip, ...S.meta.skip }; if (!S.meta.run && r.run) S.meta.run = r.run; return; }
      if (at > (S.meta.at[m] || 0)) { S[m] = JSON.parse(d.json); S.meta.at[m] = at; changed = true; }
      else if (at < (S.meta.at[m] || 0)) dirty.add(m);
    });
    S.profile = { ...defaults().profile, ...S.profile };
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { }
    SYNC.state = 'ok'; SYNC.last = Date.now();
    if (dirty.size) push();
    if (changed) R();
  } catch (e) { SYNC.state = 'error'; SYNC.err = String(e.message || e); }
}
let pushing = false;
async function push() {
  if (!SYNC.db || SYNC.state === 'loading' || pushing) return;
  pushing = true;
  const base = 'data/users/' + SYNC.uid + '/';
  const mods = [...dirty]; dirty.clear();
  try {
    for (const m of mods) await SYNC.db.doc(base + m).set({ json: JSON.stringify(S[m]), at: S.meta.at[m] || Date.now() });
    SYNC.state = 'ok'; SYNC.last = Date.now();
  } catch (e) { mods.forEach(m => dirty.add(m)); SYNC.state = 'error'; SYNC.err = String(e.message || e); }
  pushing = false;
  if (dirty.size) { clearTimeout(pushT); pushT = setTimeout(push, 3000); }
}

/* ---------- photos (IndexedDB, sur l'appareil uniquement) ---------- */
const IDB = {
  db: null,
  open() { return this.db || (this.db = new Promise((ok, ko) => { const r = indexedDB.open('glowos-media', 1); r.onupgradeneeded = () => r.result.createObjectStore('img'); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); })); },
  async put(id, blob) { const db = await this.open(); return new Promise((ok, ko) => { const t = db.transaction('img', 'readwrite'); t.objectStore('img').put(blob, id); t.oncomplete = ok; t.onerror = () => ko(t.error); }); },
  async get(id) { const db = await this.open(); return new Promise(ok => { const r = db.transaction('img').objectStore('img').get(id); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); }); },
  async del(id) { const db = await this.open(); db.transaction('img', 'readwrite').objectStore('img').delete(id); }
};
async function shrink(file, max = 1000) {
  const img = await createImageBitmap(file);
  const r = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement('canvas'); c.width = img.width * r; c.height = img.height * r;
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return new Promise(ok => c.toBlob(ok, 'image/jpeg', .82));
}
const urlCache = {};
async function fillImages() {
  for (const el of document.querySelectorAll('[data-img]')) {
    const id = el.dataset.img;
    if (!urlCache[id]) { try { const b = await IDB.get(id); if (b) urlCache[id] = URL.createObjectURL(b); } catch (e) { } }
    if (!urlCache[id]) continue;
    if (el.tagName === 'IMG') el.src = urlCache[id]; else { el.style.backgroundImage = `linear-gradient(transparent 40%,rgb(0 0 0/.45)),url(${urlCache[id]})`; el.classList.add('img'); }
  }
}

/* ---------- UI : toast, feuilles ---------- */
function toast(msg) { document.querySelector('.toast')?.remove(); const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.append(t); setTimeout(() => t.remove(), 2800); }
let sheetFn = null;
function sheet(html) {
  closeSheet();
  if (typeof html === 'function') { sheetFn = html; html = html(); } else sheetFn = null;
  const s = document.createElement('div'); s.className = 'sheet'; s.id = 'sheet';
  s.innerHTML = `<div role="dialog" aria-modal="true"><div class="grab"></div>${html}</div>`;
  s.addEventListener('click', e => { if (e.target === s) closeSheet(); });
  document.body.append(s); document.body.style.overflow = 'hidden'; window.capAll && capAll(s);
  s.querySelector('input:not([type=checkbox]):not([type=hidden]),textarea')?.focus({ preventScroll: true });
}
function refreshSheet() {
  const box = $('#sheet > div'); if (!sheetFn || !box) return;
  const y = box.scrollTop; box.innerHTML = '<div class="grab"></div>' + sheetFn(); box.scrollTop = y; window.capAll && capAll(box);
}
function closeSheet() { sheetFn = null; $('#sheet')?.remove(); document.body.style.overflow = ''; }
const opt = (list, cur) => list.map(([v, l]) => `<option value="${esc(v)}"${String(v) === String(cur ?? '') ? ' selected' : ''}>${esc(l)}</option>`).join('');

/* ---------- accès aux données ---------- */
function day(d = T()) {
  return S.days[d] || { plan: '', prios: [], planned: false, light: false, energy: '', meals: {}, water: 0, prot: 0 };
}
function setDay(d, patch) { S.days[d] = { ...day(d), ...patch }; save('days'); }
/* Journée déjà remplie (organisée, priorités ou plan écrit) */
const dayDone = d => { const x = day(d); return !!(x.planned || (x.prios || []).length || (x.plan || '').trim()); };
/* « Plus tard » choisi : on ne redemande plus pour cette période */
const skipped = (kind, key) => !!(S.meta.skip || {})[kind + ':' + key];
const allRecipes = () => [...GL.RECIPES, ...S.myRecipes];
const recipe = id => allRecipes().find(r => r.id === id);
const task = id => S.tasks.find(t => t.id === id);
const CATN = { pro: 'Pro', client: 'Client', admin: 'Admin', facture: 'Facture / suivi', perso: 'Perso' };
const isWork = t => t.cat !== 'perso';
const openTasks = () => S.tasks.filter(t => !t.done);
const lateTasks = () => openTasks().filter(t => t.due && t.due < T() && !t.parent);
function sessionFor(d) { if (S.profile.schedStart && d < S.profile.schedStart) return null; return S.schedule[P(d).getDay()] || null; }
const nextMonday = () => { let d = add(T(), 1); while (P(d).getDay() !== 1) d = add(d, 1); return d; };
function doneWorkout(d) { return S.wlog.find(w => w.date === d); }
function proteinOf(d) { const x = day(d); return sum(Object.values(x.meals || {}).filter(m => m.ate).map(m => recipe(m.r)?.p || +m.p || 0)) + (+x.prot || 0); }
function habitsOn() { return S.habits.filter(h => h.on); }
function hDone(d, id) { return !!S.hlog[d]?.[id]; }
function setHabit(d, id, v) { S.hlog[d] = { ...(S.hlog[d] || {}), [id]: v }; save('hlog'); }
function focusMin(from, to, workOnly) { return sum(S.focus.filter(f => f.date >= from && f.date <= to && (!workOnly || f.work)).map(f => f.min)); }
function workMin(from, to) { return focusMin(from, to, true) + sum(S.worklog.filter(w => w.date >= from && w.date <= to).map(w => w.min)); }

/* Série souple : un jour manqué isolé ne casse pas la série */
function streak(id) {
  let cur = 0, miss = 0, d = T();
  if (!hDone(d, id)) d = add(d, -1);
  for (let i = 0; i < 400; i++) {
    if (hDone(d, id)) { cur++; miss = 0; } else { miss++; if (miss > 1) break; }
    d = add(d, -1);
  }
  return cur;
}
function monthCount(id, m = mk(T())) { return Object.entries(S.hlog).filter(([d, v]) => d.startsWith(m) && v[id]).length; }

/* ---------- progression du jour ---------- */
function todayItems(d = T()) {
  const x = day(d), items = [];
  const ids = new Set();
  for (const id of x.prios || []) { const t = task(id); if (t) { ids.add(id); items.push(t.done); } }
  for (const t of S.tasks) if (t.due === d && !ids.has(t.id) && !t.parent) items.push(t.done);
  const hs = x.light ? habitsOn().filter(h => GL.ESSENTIAL.includes(h.id)) : habitsOn();
  for (const h of hs) items.push(hDone(d, h.id));
  if (sessionFor(d) && !x.light) items.push(!!doneWorkout(d));
  return { done: items.filter(Boolean).length, total: items.length };
}

/* ---------- focus / Pomodoro (horodaté : survit à la mise en veille) ---------- */
let tick = null;
function startFocus(taskId, minutes) {
  const p = S.profile;
  S.meta.run = { task: taskId || null, phase: 'work', len: minutes || p.work, end: Date.now() + (minutes || p.work) * 60000, cycles: 0, paused: null, short: !!minutes };
  save('meta'); renderFocus();
}
function renderFocus() {
  const r = S.meta.run; clearInterval(tick); $('#focus')?.remove();
  if (!r) return;
  const t = r.task ? task(r.task) : null;
  const el = document.createElement('div'); el.className = 'focus'; el.id = 'focus';
  el.innerHTML = `<p class="mut">${r.phase === 'work' ? 'Mode concentration' : 'Pause — respire, bois de l\'eau, bouge un peu'}</p>
  <h2>${t ? esc(t.title) : (r.phase === 'work' ? 'Une seule chose à la fois' : 'Pause')}</h2>
  <div class="time" id="ftime">--:--</div>
  <p class="mut">${r.phase === 'work' ? (r.short ? 'Juste ' + r.len + ' minutes. Tu as le droit de t\'arrêter après.' : 'Cycle ' + (r.cycles + 1) + ' · téléphone retourné, notifications coupées') : 'Prochaine séance de travail ensuite'}</p>
  <div class="acts" style="max-width:420px;width:100%">
    <button class="btn ghost" data-a="fPause">${r.paused ? 'Reprendre' : 'Pause'}</button>
    <button class="btn ghost" data-a="fPlus">+5 min</button>
    <button class="btn rose" data-a="fStop">Terminer</button></div>
  ${t && r.phase === 'work' ? `<button class="btn ghost sm" style="margin-top:14px" data-a="fDoneTask">J'ai fini la tâche</button>` : ''}`;
  document.body.append(el);
  const upd = () => {
    const ms = r.paused ?? (r.end - Date.now());
    const s = Math.max(0, Math.round(ms / 1000));
    const f = $('#ftime'); if (f) f.textContent = `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
    if (!r.paused && ms <= 0) phaseEnd();
  };
  upd(); tick = setInterval(upd, 1000);
}
function logFocus(min) {
  const r = S.meta.run; if (!r || min < 1) return;
  const t = r.task ? task(r.task) : null;
  S.focus.push({ date: T(), min: Math.round(min), task: r.task, work: t ? isWork(t) : true });
  save('focus');
}
function phaseEnd() {
  const r = S.meta.run; if (!r) return;
  try { navigator.vibrate?.([200, 100, 200]); } catch (e) { }
  if (r.phase === 'work') {
    logFocus(r.len); r.cycles++;
    if (r.short) { S.meta.run = null; save('meta'); renderFocus(); R(); sheet(`<h2>Bravo, tu as commencé.</h2><p class="mut">${r.len} minutes de faites. Le plus dur, c'était de démarrer.</p><div class="acts"><button class="btn ghost" data-a="closeSheet">Je m'arrête là</button><button class="btn" data-a="focusGo" data-id="${esc(r.task || '')}">Encore un cycle</button></div>`); return; }
    const long = r.cycles % 4 === 0, len = long ? S.profile.longBrk : S.profile.brk;
    Object.assign(r, { phase: 'break', len, end: Date.now() + len * 60000 });
    notify('Pause méritée', `${r.cycles} cycle(s) de concentration. ${len} minutes de pause.`);
  } else {
    Object.assign(r, { phase: 'work', len: S.profile.work, end: Date.now() + S.profile.work * 60000 });
    notify('On reprend', 'Un nouveau cycle de concentration commence.');
  }
  save('meta'); renderFocus();
}

/* ---------- rappels internes + notifications (app ouverte) ---------- */
const fired = new Set();
function notify(title, body) {
  toast(title + ' — ' + body);
  try { if ('Notification' in window && Notification.permission === 'granted') new Notification(title, { body, icon: 'icon-192.png' }); } catch (e) { }
}
function reminderLoop() {
  const d = T(), n = nowMin();
  for (const e of S.events) if (e.date === d && e.start) {
    const at = hm(e.start) - (+e.remind || 0), key = 'e' + e.id + d;
    if (n >= at && n <= hm(e.start) && !fired.has(key)) { fired.add(key); notify('Rendez-vous', `${e.title} à ${e.start}`); }
  }
  for (const t of S.tasks) if (!t.done && t.due === d && t.rem) {
    const key = 't' + t.id + d;
    if (n >= hm(t.rem) && n <= hm(t.rem) + 30 && !fired.has(key)) { fired.add(key); notify('Petit rappel', `${t.title} — 10 minutes suffisent pour commencer.`); }
  }
}

/* ---------- export .ics (rappels natifs du Calendrier iPhone) ---------- */
function icsDate(d, t) { return d.replace(/-/g, '') + 'T' + (t || '09:00').replace(':', '') + '00'; }
function icsEsc(s) { return String(s).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;'); }
function buildICS() {
  const p = S.profile, out = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//GlowUpOS//FR', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Glow Up OS'];
  const stamp = icsDate(T(), '00:00');
  const ev = (id, title, d, t, dur, rrule, alarm = 0, desc = '') => {
    const end = new Date(P(d)); const [h, m] = (t || '09:00').split(':').map(Number); end.setHours(h, m + dur);
    out.push('BEGIN:VEVENT', 'UID:' + id + '@glowupos', 'DTSTAMP:' + stamp, 'DTSTART:' + icsDate(d, t), 'DTEND:' + icsDate(k(end), pad(end.getHours()) + ':' + pad(end.getMinutes())),
      'SUMMARY:' + icsEsc(title));
    if (desc) out.push('DESCRIPTION:' + icsEsc(desc));
    if (rrule) out.push('RRULE:' + rrule);
    out.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsEsc(title), 'TRIGGER:-PT' + (+alarm || 0) + 'M', 'END:VALARM', 'END:VEVENT');
  };
  const t0 = T();
  ev('morning', 'Organise ta journée — 3 priorités', t0, p.remMorning, 10, 'FREQ=DAILY', 0, 'Ouvre Glow Up OS : tu n\'as pas besoin d\'être parfaite, juste de commencer.');
  ev('lunch', 'Note ton déjeuner (protéines)', t0, p.remLunch, 5, 'FREQ=DAILY');
  ev('week', 'Tes objectifs de la semaine', mon(add(t0, 7)), '08:00', 10, 'FREQ=WEEKLY;BYDAY=MO');
  ev('month', 'Tes objectifs perso & pro du mois', mk(add(t0, 32)) + '-01', '09:00', 15, 'FREQ=MONTHLY;BYMONTHDAY=1');
  if (p.remSpiOn !== false) for (const [id, l] of GL.SPI) ev('spi' + id, l, t0, p['rem' + id[0].toUpperCase() + id[1]] || '08:00', 0, 'FREQ=DAILY', 0, 'Un moment pour toi. Ouvre Glow Up OS > Chemin > Prière si tu veux des mots.');
  ev('sunday', 'Ton bilan de la semaine', add(mon(t0), 6), p.remSunday, 15, 'FREQ=WEEKLY;BYDAY=SU');
  const DAYS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
  for (const [wd, s] of Object.entries(S.schedule)) if (s) {
    let d = t0; while (P(d).getDay() !== +wd) d = add(d, 1);
    ev('sport' + wd, 'Séance : ' + (S.program[s]?.short || s) + ' — même 20 min comptent', d, p.remSport, 60, 'FREQ=WEEKLY;BYDAY=' + DAYS[wd], 0);
  }
  if (p.remSuppOn) ev('supp', 'Compléments du soir (selon tes consignes)', t0, p.remSupp, 5, 'FREQ=DAILY');
  for (const e of S.events) if (e.date >= t0) ev('ev' + e.id, e.title, e.date, e.start || '09:00', e.end && e.start ? Math.max(15, hm(e.end) - hm(e.start)) : 60, '', +e.remind || 0, e.place || '');
  for (const t of S.tasks) if (!t.done && t.due && t.due >= t0 && t.rem) ev('tk' + t.id, '☐ ' + t.title, t.due, t.rem, 15, '', 0);
  out.push('END:VCALENDAR');
  return out.join('\r\n');
}
async function downloadText(filename, data, mime) {
  try {
    const dl = await window.claude?.use?.('downloads');
    if (dl) { await dl.save({ filename, data }); toast('Fichier prêt : ' + filename); return; }
  } catch (e) { toast('Téléchargement refusé ou annulé.'); return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: mime })); a.download = filename;
  document.body.append(a); a.click(); a.remove();
}

try { navigator.storage?.persist?.(); } catch (e) { }
