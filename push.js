/* GLOW UP OS — notifications push (version installée depuis GitHub Pages).
   1. Le téléphone s'abonne aux notifications (Web Push, iOS 16.4+ app installée).
   2. L'app calcule les rappels des 8 prochains jours selon tes données
      (journée non organisée, repas non notés, séance, priorité pas commencée,
      rendez-vous, rappels de tâches…), les CHIFFRE, et les dépose dans la
      branche « push-data » de ton dépôt avec ton jeton GitHub.
   3. GitHub Actions (toutes les ~10 min) déchiffre et envoie les notifications dues.
   Quand tu coches / organises, le plan est renvoyé : les rappels devenus inutiles disparaissent. */

const b64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));
const u2b = u8 => { let s = ''; for (const b of u8) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const lsGet = k2 => { try { return localStorage.getItem(k2) || ''; } catch (e) { return ''; } };
const lsSet = (k2, v) => { try { v === null ? localStorage.removeItem(k2) : localStorage.setItem(k2, v); } catch (e) { } };
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };

const PUSH = {
  cfg: window.PUSH_CFG || null,
  status: '', err: '',
  get repo() {
    const h = location.hostname; if (!h.endsWith('.github.io')) return null;
    const owner = h.split('.')[0], seg = location.pathname.split('/').filter(Boolean)[0];
    return { owner, repo: seg && !seg.includes('.') ? seg : h };
  },
  get token() { return lsGet('glowos.pat'); },
  setToken(t) { lsSet('glowos.pat', t ? t.trim() : null); },
  get on() { return lsGet('glowos.push') === '1'; },
  supported() { return !window.claude && !!this.cfg && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; },
  standalone() { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; },
  async sub() { const r = await navigator.serviceWorker.ready; return r.pushManager.getSubscription(); },
  headers() { return { Authorization: 'Bearer ' + this.token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }; },
  api(path) { const { owner, repo } = this.repo; return `https://api.github.com/repos/${owner}/${repo}${path}`; },

  async enable() {
    if (!this.token) throw new Error('Ajoute d\'abord ton jeton GitHub.');
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') throw new Error('Notifications refusées. Réglages iPhone → Notifications → Glow Up.');
    const reg = await navigator.serviceWorker.ready;
    let s = await reg.pushManager.getSubscription();
    if (!s) s = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(this.cfg.vapidPublic) });
    lsSet('glowos.push', '1');
    await this.upload(true);
  },
  async disable() {
    try { const s = await this.sub(); await s?.unsubscribe(); } catch (e) { }
    lsSet('glowos.push', null); lsSet('glowos.planh', null);
  },
  async encrypt(text) {
    const pub = await crypto.subtle.importKey('raw', b64u(this.cfg.planPublic), { name: 'ECDH', namedCurve: 'P-256' }, false, []);
    const eph = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'ECDH', public: pub }, eph.privateKey, 256);
    const hk = await crypto.subtle.importKey('raw', bits, 'HKDF', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(0), info: new TextEncoder().encode('glowos-plan-v1') }, hk, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(text)));
    return { v: 1, epk: u2b(new Uint8Array(await crypto.subtle.exportKey('raw', eph.publicKey))), iv: u2b(iv), ct: u2b(ct) };
  },
  async upload(force, extra = []) {
    if (!this.supported() || !this.on || !this.token || !this.repo) return;
    const s = await this.sub(); if (!s) { this.err = 'Abonnement perdu : réactive les notifications.'; return; }
    const items = [...buildPlan(), ...extra];
    const plain = JSON.stringify({ sub: s.toJSON(), items });
    const h = hash(plain);
    if (!force && h === lsGet('glowos.planh')) return;
    const enc = await this.encrypt(plain);
    const url = this.api('/contents/plan.json');
    const g = await fetch(url + '?ref=' + this.cfg.branch, { headers: this.headers(), cache: 'no-store' });
    if (g.status === 401 || g.status === 403) throw new Error('Jeton GitHub refusé (expiré ou sans accès « Contents »).');
    const sha = g.ok ? (await g.json()).sha : undefined;
    const r = await fetch(url, { method: 'PUT', headers: this.headers(), body: JSON.stringify({ message: 'Mise à jour du plan de rappels', content: btoa(JSON.stringify(enc)), branch: this.cfg.branch, sha }) });
    if (!r.ok) throw new Error('Envoi du plan impossible (GitHub ' + r.status + ').');
    lsSet('glowos.planh', h); lsSet('glowos.planat', String(Date.now())); lsSet('glowos.plann', String(items.length));
    this.err = '';
  },
  async test() {
    const id = 'test' + Date.now();
    await this.upload(true, [{ id, at: Date.now(), title: 'Glow Up OS', body: 'Les notifications fonctionnent. Ton futur toi te remercie.' }]);
    const r = await fetch(this.api('/actions/workflows/' + this.cfg.workflow + '/dispatches'), { method: 'POST', headers: this.headers(), body: JSON.stringify({ ref: 'main' }) });
    return r.ok;
  }
};

/* Rappels des 8 prochains jours, recalculés à chaque changement */
function buildPlan() {
  const p = S.profile, out = [], now = Date.now(), t0 = T();
  const at = (d, time, off = 0) => { const x = P(d); const [h, m] = (time || '09:00').split(':').map(Number); x.setHours(h, m - off, 0, 0); return x.getTime(); };
  const add_ = (key, ts, title, body) => { if (ts > now - 60000 && ts < now + 8 * 864e5) out.push({ id: hash(key), at: ts, title, body }); };
  for (let i = 0; i < 8; i++) {
    const d = add(t0, i), x = day(d), wd = P(d).getDay(), s = sessionFor(d), mg = S.months[mk(d)];
    if (!dayDone(d) && !skipped('day', d)) add_('m' + d, at(d, p.remMorning), 'Organise ta journée', 'Qu\'as-tu prévu aujourd\'hui ? Choisis tes 3 priorités : 5 minutes suffisent.');
    if (p.remSpiOn !== false) for (const [id, l] of GL.SPI) if (!(x.spi || {})[id]) add_('s' + id + d, at(d, p['rem' + id[0].toUpperCase() + id[1]] || '08:00'), l, { pm: 'Prends deux minutes pour dire merci. Les mots sont dans Chemin > Prière.', pn: 'Une petite pause pour te recentrer, même une minute.', pe: 'Dis merci pour ta journée et dépose ce qui te pèse.', mm: '5 respirations et une intention pour ta journée.', me: 'Relâche ton corps et laisse partir la journée.' }[id]);
    if (!Object.values(x.meals || {}).some(m => m.ate)) add_('l' + d, at(d, p.remLunch), 'Et ton déjeuner ?', 'Un tap pour le noter. Pense à tes protéines.');
    if (s && !doneWorkout(d)) add_('s' + d, at(d, p.remSport), 'Séance : ' + (S.program[s]?.short || ''), x.light ? 'Journée allégée : 20 minutes ou une marche, c\'est déjà une victoire.' : '20 minutes valent mieux que zéro. Ton futur toi te remerciera.');
    if (p.remSuppOn) add_('c' + d, at(d, p.remSupp), 'Compléments du soir', 'Selon tes consignes habituelles.');
    if (wd === 0) add_('w' + d, at(d, p.remSunday), 'Ton bilan de la semaine', 'Viens voir tout ce que tu as accompli.');
    if (wd === 1 && !(S.weeks[d]?.goals || []).length && !skipped('week', d)) add_('g' + d, at(d, '08:00'), 'Nouvelle semaine', 'Quels sont tes objectifs cette semaine ?');
    if (d.endsWith('-01') && !(mg && mg.perso.length + mg.pro.length) && !skipped('month', mk(d))) add_('o' + d, at(d, '09:00'), 'Nouveau mois', 'Quels sont tes objectifs personnels et professionnels ce mois-ci ?');
    for (const e of S.events) if (e.date === d && e.start) {
      const r = +e.remind || 0, when = r === 0 ? 'maintenant' : r >= 1440 ? 'demain' : r >= 60 ? 'dans ' + r / 60 + ' h' : 'dans ' + r + ' min';
      add_('e' + e.id + d + e.start + r, at(d, e.start, r), ({ event: 'Event', sport: 'Sport' }[e.kind] || 'Rendez-vous') + ' ' + when, `${e.title} à ${e.start}${e.place ? ' — ' + e.place : ''}`);
    }
    for (const tr of S.trips || []) for (const kt of (tr.tickets || []).filter(x => x.status !== 'est')) kt.pay.forEach((p, i) => { if (!p.paid && p.d === d) add_('tk' + kt.id + i + d, at(d, '09:00'), 'Échéance voyage', `${kt.label} : ${(+p.amt).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })} à payer aujourd'hui.`); });
    for (const t of S.tasks) if (!t.done && t.due === d && t.rem) add_('t' + t.id + d + t.rem, at(d, t.rem), 'Petit rappel', t.title + ' — 10 minutes suffisent pour commencer.');
  }
  const x = day(t0), pr = (x.prios || []).map(task).filter(t => t && !t.done);
  if (pr.length && !S.focus.some(f => f.date === t0)) add_('p' + t0, at(t0, '11:00'), 'Ta priorité t\'attend', `« ${pr[0].title} » : commence par 10 minutes, juste pour voir.`);
  const it = todayItems(t0);
  if (it.total && pct(it.done, it.total) < 30) add_('r' + t0, at(t0, '18:00'), 'Tu peux encore sauver ta journée', 'Choisis une petite victoire. Une seule.');
  if (lateTasks().length) add_('late' + t0, at(t0, '09:30'), 'Quelques tâches ont glissé', 'Pas grave : on les replace calmement, sans culpabiliser.');
  return out.sort((a, b) => a.at - b.at).slice(0, 250);
}

let planT = null;
function schedulePlan(delay = 20000) {
  if (!PUSH.on) return;
  clearTimeout(planT);
  planT = setTimeout(() => PUSH.upload().catch(e => { PUSH.err = e.message; }), delay);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (planT) { clearTimeout(planT); PUSH.upload().catch(() => { }); } } else schedulePlan(3000); });
setTimeout(() => schedulePlan(1000), 2500);
