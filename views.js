/* GLOW UP OS — écrans et actions.
   Pour ajouter une rubrique : une fonction de vue dans V (ou une section de "Plus"),
   ses actions dans A (clics), C (champs modifiés) ou F (formulaires). */

const V = {}, A = {}, C = {}, F = {};
const ui = { tab: 'today', ag: 'cal', calMode: 'month', sel: T(), ref: T(), tf: 'today', body: 'seance', hair: 'plan', food: 'today', fweek: mon(T()),
  more: 'menu', hv: 'day', moving: null, ex: null, bmonth: mk(T()), recF: 'all', shopW: mon(T()), restEnd: 0, wte: null, prompted: false, bp: 'week', bref: T(), flow: null };
const SLOTS = [['b', 'Petit-déjeuner'], ['l', 'Déjeuner'], ['s', 'Collation'], ['d', 'Dîner']];
const IC = {
  play: '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11l9-5.5z" fill="currentColor"/></svg>',
  dots: '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><circle cx="4" cy="9" r="1.6" fill="currentColor"/><circle cx="9" cy="9" r="1.6" fill="currentColor"/><circle cx="14" cy="9" r="1.6" fill="currentColor"/></svg>'
};

/* ---------- petits composants ---------- */
const ring = p => { const c = 2 * Math.PI * 31; return `<svg class="ring" viewBox="0 0 74 74" role="img" aria-label="${p} % de ta journée"><circle cx="37" cy="37" r="31" fill="none" stroke="var(--card)" stroke-width="7" opacity=".75"/><circle cx="37" cy="37" r="31" fill="none" stroke="var(--choco)" stroke-width="7" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - p / 100)}" transform="rotate(-90 37 37)" style="transition:stroke-dashoffset .8s"/><text x="37" y="43" text-anchor="middle" font-family="DM Sans,system-ui,sans-serif" font-size="17" font-weight="600" fill="var(--choco)">${p}%</text></svg>`; };
const tabs = (key, list) => `<div class="tabs">${list.map(([v, l]) => `<button class="chip ${ui[key] === v ? 'on' : ''}" data-a="sub" data-k="${key}" data-v="${v}">${l}</button>`).join('')}</div>`;
const bar = (v, max, cls = '') => `<div class="bar ${cls}"><i style="width:${Math.min(100, pct(v, max))}%"></i></div>`;
const bars = data => { const m = Math.max(1, ...data.map(x => x.v)); return `<div class="bars">${data.map(x => `<div><em>${x.t ?? (x.v || '')}</em><b style="height:${Math.round(x.v / m * 100)}%"></b>${esc(x.l)}</div>`).join('')}</div>`; };
const head = (t, sub) => `<div style="margin:16px 2px 14px"><h1>${t}</h1>${sub ? `<p class="mut">${sub}</p>` : ''}</div>`;
const empty = (t, a, b) => `<div class="empty">${t}${a ? `<br><button class="btn sm" style="margin-top:10px" data-a="${a}">${b}</button>` : ''}</div>`;
function line(pts, unit = 'kg') {
  if (pts.length < 2) return empty('Encore une séance et ta courbe apparaît.');
  const W = 320, H = 150, p = 26, vs = pts.map(x => x.v), max = Math.max(...vs), min = Math.min(...vs), sp = max - min || 1;
  const X = i => p + i * (W - 2 * p) / (pts.length - 1), Y = v => H - p - (v - min) / sp * (H - 2 * p - 10);
  const d = pts.map((x, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(x.v).toFixed(1)).join(' ');
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" role="img" aria-label="Progression"><path d="${d} L${X(pts.length - 1)} ${H - p} L${p} ${H - p}Z" fill="var(--rose)" opacity=".5"/><path d="${d}" fill="none" stroke="var(--choco)" stroke-width="2.5" stroke-linejoin="round"/>${pts.map((x, i) => `<circle cx="${X(i)}" cy="${Y(x.v)}" r="3.5" fill="var(--choco)"/>`).join('')}
  <text x="${p}" y="${H - 6}" font-size="11" fill="var(--mut)">${esc(pts[0].l)}</text><text x="${W - p}" y="${H - 6}" font-size="11" fill="var(--mut)" text-anchor="end">${esc(pts.at(-1).l)}</text>
  <text x="${X(pts.length - 1)}" y="${Y(pts.at(-1).v) - 9}" font-size="12" font-weight="600" fill="var(--choco)" text-anchor="end">${pts.at(-1).v} ${unit}</text></svg>`;
}
const dateTag = d => fD(d, { day: 'numeric', month: 'short' });
const dShort = d => { const x = P(d); return x.getDate() + '/' + (x.getMonth() + 1); };

function taskRow(t, sub) {
  const subs = S.tasks.filter(s => s.parent === t.id), sd = subs.filter(s => s.done).length;
  const late = t.due && t.due < T() && !t.done;
  return `<div class="row" ${sub ? 'style="padding-left:30px"' : ''}><button class="chk ${t.done ? 'on' : ''}" data-a="tDone" data-id="${t.id}" aria-label="Cocher ${esc(t.title)}"></button>
  <div class="grow" data-a="tOpen" data-id="${t.id}" style="cursor:pointer"><div class="t ${t.done ? 'done' : ''}">${esc(t.title)}${t.est ? ` <span class="mut sm">· ${t.est} min</span>` : ''}</div>
  ${sub ? '' : `<div class="chips" style="gap:5px;margin-top:4px"><span class="tag">${CATN[t.cat] || 'Perso'}</span>${t.imp ? '<span class="tag">Important</span>' : ''}${t.urg ? '<span class="tag u">Urgent</span>' : ''}${late ? `<span class="tag late">prévue le ${dateTag(t.due)}</span>` : t.due && t.due !== T() ? `<span class="tag">${dateTag(t.due)}</span>` : ''}${t.time ? `<span class="tag">${t.time}</span>` : ''}${subs.length ? `<span class="tag">${sd}/${subs.length} étapes</span>` : ''}${t.moved ? '<span class="tag">reprogrammée</span>' : ''}</div>`}</div>
  ${t.done ? '' : `<button class="ib" data-a="focusGo" data-id="${t.id}" aria-label="Lancer le focus">${IC.play}</button>`}</div>`;
}
const taskTree = list => list.map(t => taskRow(t) + S.tasks.filter(s => s.parent === t.id).map(s => taskRow(s, 1)).join('')).join('');

/* ================= AUJOURD'HUI ================= */
V.today = () => {
  const d = T(), x = day(d), p = todayItems(d), pc = pct(p.done, p.total), h = new Date().getHours();
  const idx = Math.floor(P(d) / 864e5);
  const q = x.light ? 'Journée allégée : l\'essentiel suffit, et c\'est déjà beaucoup.' : (h >= 15 && pc < 30 && p.total) ? GL.RESCUE[idx % GL.RESCUE.length] : GL.QUOTES[idx % GL.QUOTES.length];
  const hello = h < 5 ? 'Bonne nuit' : h < 12 ? 'Bonjour' : h < 18 ? 'Bel après-midi' : 'Bonsoir';
  const dow = P(d).getDay(), dom = P(d).getDate();
  const recap = dow === 0 ? ['C\'est dimanche', 'Ton bilan de la semaine est prêt.', 'week', T()] : dom <= 3 ? ['Nouveau mois', 'Ton bilan du mois dernier est prêt.', 'month', add(mk(d) + '-01', -1)] : null;
  return `<section class="hero"><div class="date" data-cap>${fD(d, { weekday: 'long', day: 'numeric', month: 'long' })}</div>
  <h1>${hello}${S.profile.name ? ', ' + esc(S.profile.name) : ''}</h1><p class="quote">${esc(q)}</p>
  <div class="prog">${ring(pc)}<div class="grow"><b>${p.done} / ${p.total}</b> <span class="sm">faits aujourd'hui</span>
  <div class="chips" style="margin-top:10px"><button class="btn sm" data-a="organize">${dayDone(d) ? 'Ajouter à ma journée' : 'Raconte-moi ta journée'}</button>
  <button class="btn sm ${x.light ? 'noir' : 'ghost'}" data-a="light">${x.light ? 'Allégée ✓' : 'Journée allégée'}</button></div></div></div></section>
  ${bridgeCard()}${sixCard()}${affirmCard(idx)}
  ${nudge()}
  ${recap ? `<button class="card" data-a="goBilan" data-v="${recap[2]}" data-d="${recap[3]}" style="width:100%;border:0;text-align:left;cursor:pointer;background:var(--choco);color:var(--bg)"><h3 style="color:var(--bg);margin-bottom:4px">${recap[0]}</h3><span class="sm">${recap[1]} Touche pour le voir.</span></button>` : ''}
  ${priosCard(d, x)}${tiles(d, x)}${planCard(d)}`;
};
/* Affirmation du jour : une par jour, en alternant positive / spirituelle / ton ciel. « Une autre » pour changer. */
function affirmCard(idx) {
  const my = (S.profile.myAff || []).map(t => [t, 'mine']), L = GL.AFFIRM, n = L.length, r = idx + (ui.aff || 0);
  const a = my.length && r % 2 === 0 ? my[(r / 2 % my.length + my.length) % my.length] : L[(((idx * 5) + (ui.aff || 0)) % n + n) % n];
  const fam = { pos: 'Positive', spi: 'Spirituelle', ciel: 'Ton ciel', hd: 'Ton design', mine: 'Mes phrases' }[a[1]];
  return `<div class="card affirm"><div class="row" style="align-items:center"><span class="tag">✦ Affirmation · ${fam}</span><button class="btn sm ghost" data-a="affNext" style="margin-left:auto">Une autre</button></div>
  <p class="aff-t">${esc(a[0])}</p>${ui.tab === 'chemin' ? '' : '<button class="btn sm ghost" data-a="nav" data-v="chemin" style="padding-left:0;background:none">Mon chemin ›</button>'}</div>`;
}
/* Safari et l'app installée ont des mémoires séparées sur iPhone : ce pont emporte les données en 2 taps. */
const hasData = () => S.tasks.length || Object.keys(S.days).length || Object.keys(S.months).length || Object.keys(S.weeks).length || Object.keys(S.journal).length;
function bridgeCard() {
  if (S.meta.bridged) return '';
  if (!PUSH.standalone() && hasData()) return `<div class="card" style="background:var(--soft)"><h3>Installer l'app avec tes données</h3><p class="sm" style="margin:4px 0 10px">1. Appuie sur « Copier mes données ». 2. Partager → « Sur l'écran d'accueil ». 3. Ouvre l'app depuis l'icône et appuie sur « Coller mes données ».</p><button class="btn sm" data-a="bridgeCopy">Copier mes données</button></div>`;
  if (PUSH.standalone() && !hasData()) return `<div class="card" style="background:var(--soft)"><h3>Récupérer ce que tu as rempli dans Safari</h3><p class="sm" style="margin:4px 0 10px">Si tu as appuyé sur « Copier mes données » dans Safari, appuie ici puis sur « Coller » si l'iPhone te le demande.</p><div class="acts"><button class="btn sm" data-a="bridgePaste">Coller mes données</button><button class="btn sm ghost" data-a="bridgeNo">Non merci</button></div></div>`;
  return '';
}
function nudge() {
  const d = T(), x = day(d), n = nowMin(), L = [];
  S.events.filter(e => e.date === d && e.start && hm(e.start) >= n && hm(e.start) - n <= 150).forEach(e => L.push([`${KIND[e.kind || 'rdv']} à ${e.start} : ${e.title}${e.place ? ' — ' + e.place : ''}.`, 'evOpen', 'Voir', 1, e.id]));
  if (!dayDone(d) && !skipped('day', d)) L.push(['Tu n\'as pas encore organisé ta journée. Raconte-la-moi en vrac, je trie.', 'organize', 'C\'est parti']);
  const pr = (x.prios || []).map(task).filter(t => t && !t.done);
  if (pr.length && n > 11 * 60 && !S.focus.some(f => f.date === d)) L.push([`« ${pr[0].title} » t'attend. 10 minutes, juste pour voir.`, 'focus10', 'Lancer 10 min', 1, pr[0].id]);
  const late = lateTasks();
  if (late.length) L.push([`${late.length} tâche${late.length > 1 ? 's ont' : ' a'} glissé. Ce n'est pas un échec : on les replace.`, 'replan', 'Replanifier']);
  const s = sessionFor(d);
  if (!Object.values(S.schedule).some(Boolean)) L.push(['Aucune séance de sport n\'est planifiée. Choisis tes jours.', 'goProg', 'Planifier']);
  else if (s && !doneWorkout(d) && n > 15 * 60 && !x.light) L.push([`Ta séance « ${S.program[s]?.short} » t'attend. 20 minutes valent mieux que zéro.`, 'goSeance', 'Y aller']);
  if (n > 14 * 60 && !Object.values(x.meals || {}).some(m => m.ate)) L.push(['Tes repas ne sont pas encore notés. Un tap suffit.', 'tile', 'Mes repas', 0, null, 'food']);
  if (!L.length) return '';
  const [t, a, b, firm, id, v] = L[0];
  return `<div class="nudge ${firm ? 'firm' : ''}"><i class="dot"></i><div class="grow"><div>${esc(t)}</div><button class="btn sm ghost" style="margin-top:8px;background:var(--card)" data-a="${a}" ${id ? `data-id="${id}"` : ''} ${v ? `data-v="${v}"` : ''}>${b}</button></div></div>`;
}
function tiles(d, x) {
  const pr = proteinOf(d), tg = S.profile.protein;
  const hs = x.light ? habitsOn().filter(h => GL.ESSENTIAL.includes(h.id)) : habitsOn(), hn = hs.filter(h => hDone(d, h.id)).length;
  const s = sessionFor(d), w = doneWorkout(d), pr3 = new Set(x.prios || []);
  const wt = openTasks().filter(t => isWork(t) && !t.parent && !pr3.has(t.id) && t.due && t.due <= d).length;
  return `<div class="tiles">
  <button class="tile t-food" data-a="tile" data-v="food"><span>Repas</span><b>${pr} g</b><small>sur ${tg} g de protéines</small>${bar(pr, tg)}</button>
  <button class="tile t-hab" data-a="tile" data-v="hab"><span>Habitudes</span><b>${hn} / ${hs.length}</b><small>${hn === hs.length && hs.length ? 'toutes faites' : 'cochées aujourd\'hui'}</small>${bar(hn, hs.length || 1)}</button>
  <button class="tile t-sport" data-a="goSeance"><span>Sport</span><b>${w ? 'Faite' : S.live ? 'En cours' : s ? esc(S.program[s]?.short || '') : 'Repos'}</b><small>${w ? 'ton corps te remercie' : s ? (x.light ? 'version courte : 20 min' : 'prévue à ' + S.profile.remSport) : 'récupération'}</small></button>
  <button class="tile t-work" data-a="tile" data-v="work"><span>Travail</span><b>${wt} tâche${wt > 1 ? 's' : ''}</b><small>${fmtMin(workMin(d, d))} de focus</small></button>
  ${(() => { const sp = x.spi || {}, n = GL.SPI.filter(([id]) => sp[id]).length; return `<button class="tile t-spi" data-a="tile" data-v="spi" style="grid-column:1/-1;min-height:0"><span>Prière & méditation</span><b>${n} / 5</b><small>${n === 5 ? 'journée complète, bravo' : n ? 'chaque moment compte' : '3 prières, 2 méditations'}</small><div class="spi-dots">${GL.SPI.map(([id, l]) => `<i class="${sp[id] ? 'on' : ''}" title="${l}"></i>`).join('')}</div></button>`; })()}</div>`;
}
const KIND = { rdv: 'RDV', event: 'Event', task: 'Tâche', sport: 'Sport', hair: 'Cheveux' };
function itRow(i) { return `<div class="it k-${i.k} ${i.done ? 'done' : ''}" data-a="${i.a}" ${i.id ? `data-id="${i.id}"` : ''}><span class="tm">${i.t || '—'}</span><span class="grow">${esc(i.l)}${i.end ? ` <span class="sm" style="opacity:.7">→ ${i.end}</span>` : ''}</span><span class="kd">${KIND[i.k]}</span></div>`; }
function planItems(d) {
  const ev = S.events.filter(e => e.date === d).map(e => ({ k: e.kind || 'rdv', t: e.start || '', l: e.title, a: 'evOpen', id: e.id, end: e.end }));
  const ts = S.tasks.filter(t => t.due === d && t.time && !t.parent).map(t => ({ k: 'task', t: t.time, l: t.title, a: 'tOpen', id: t.id, done: t.done }));
  const s = sessionFor(d), sp = s && !S.events.some(e => e.date === d && e.kind === 'sport') ? [{ k: 'sport', t: S.profile.remSport, l: S.program[s]?.short || 'Séance', a: 'goSeance', done: !!doneWorkout(d) }] : [];
  const hr = hairEvents(d, d).map(e => ({ k: 'hair', t: '', l: GL.HAIR.types[e.t].n, a: 'goHair', done: hairDone(d) }));
  return [...ev, ...ts, ...sp, ...hr].sort((a, b) => (a.t || '99').localeCompare(b.t || '99'));
}
function planCard(d) {
  const items = planItems(d), up = S.events.filter(e => e.date > d && e.date <= add(d, 7)).sort((a, b) => (a.date + (a.start || '')).localeCompare(b.date + (b.start || ''))).slice(0, 3);
  return `<div class="card"><h3>Mon planning <button class="ib" data-a="newEvent" data-d="${d}" aria-label="Ajouter">+</button></h3>
  ${items.length ? items.map(itRow).join('') : '<div class="empty">Rien d\'horodaté aujourd\'hui.</div>'}
  ${up.length ? `<p class="mut sm" style="margin:14px 0 2px">Cette semaine</p>${up.map(e => itRow({ k: e.kind || 'rdv', t: fD(e.date, { weekday: 'short' }).replace('.', ''), l: e.title + (e.start ? ' · ' + e.start : ''), a: 'evOpen', id: e.id })).join('')}` : ''}</div>`;
}

/* ---------- « Raconte-moi » : saisie en vrac → tri automatique ---------- */
function flowStart(mode, step = 'dump') {
  const x = day();
  ui.flow = { mode, step, text: '', items: [], prios: [...(x.prios || [])], energy: x.energy || '', light: !!x.light };
  sheet(flowView);
}
const organizeSheet = () => flowStart('day');
function flowView() {
  const f = ui.flow; if (!f) return '';
  const M_ = { day: ['Raconte-moi ta journée', 'rdv kiné 14h\nfinir le devis Studio Lune urgent\nappeler la banque\nsalle 18h\nanniversaire de Léa ce soir'], week: ['Raconte-moi ta semaine', 'réunion client mardi 10h-11h\nposter 3 reels\ncoiffeur jeudi 9h30\nfacture Studio Lune avant vendredi\nbrunch dimanche midi'], month: ['Raconte-moi ton mois', 'shooting client le 12 à 10h\nURSSAF avant le 31\nmariage de Sarah samedi 20\nrelancer les factures\nvacances le 24/02'] };
  if (f.step === 'dump') return `<h2>${M_[f.mode][0]}</h2><p class="mut">Écris tout en vrac : une idée par ligne, ou séparées par des virgules. Je trie pour toi en rendez-vous, events, tâches et sport.</p>
  <div class="tabs" style="margin:12px -18px 6px;padding:2px 18px">${[['day', 'Jour'], ['week', 'Semaine'], ['month', 'Mois']].map(([v, l]) => `<button class="chip ${f.mode === v ? 'on' : ''}" data-a="flowMode" data-v="${v}">${l}</button>`).join('')}</div>
  <textarea id="dump" style="min-height:180px" placeholder="${esc(M_[f.mode][1])}" aria-label="Texte en vrac">${esc(f.text)}</textarea>
  <div class="acts"><button class="btn ghost" data-a="laterPrompt" data-v="${f.mode}">Plus tard</button>${f.mode === 'day' ? '<button class="btn ghost" data-a="flowSkip">Juste mes priorités</button>' : ''}<button class="btn" data-a="flowSort">Trier pour moi</button></div>`;
  if (f.step === 'review') {
    const c = t => f.items.filter(i => i.type === t).length;
    const sum_ = [['rdv', 'rendez-vous'], ['event', 'event'], ['task', 'tâche'], ['sport', 'sport']].filter(([t]) => c(t)).map(([t, l]) => `${c(t)} ${l}${c(t) > 1 && t !== 'sport' ? 's' : ''}`).join(' · ');
    return `<h2>Voilà, c'est trié</h2><p class="mut">${sum_ || 'Rien trouvé'}. Touche un type pour corriger.</p>
    ${f.items.map((it, i) => `<div class="rv k-${it.type}"><div class="chips" style="align-items:center">${[['rdv', 'RDV'], ['event', 'Event'], ['task', 'Tâche'], ['sport', 'Sport']].map(([v, l]) => `<button class="chip ${it.type === v ? 'on' : ''}" style="padding:5px 11px" data-a="flowType" data-i="${i}" data-v="${v}">${l}</button>`).join('')}<span class="grow"></span><button class="ib" data-a="flowDel" data-i="${i}" aria-label="Retirer">×</button></div>
    <input value="${esc(it.title)}" data-c="flowF" data-i="${i}" data-f="title" aria-label="Intitulé">
    <div class="grid2"><input type="date" value="${it.date || ''}" data-c="flowF" data-i="${i}" data-f="date" aria-label="Date"><input type="time" value="${it.time || ''}" data-c="flowF" data-i="${i}" data-f="time" aria-label="Heure"></div>
    ${it.type === 'task' ? `<div class="chips" style="margin-top:8px">${[['pro', 'Pro'], ['perso', 'Perso'], ['admin', 'Admin'], ['facture', 'Facture']].map(([v, l]) => `<button class="chip ${it.cat === v ? 'on' : ''}" style="padding:4px 10px;font-size:13px" data-a="flowCat" data-i="${i}" data-v="${v}">${l}</button>`).join('')}${it.urg ? '<span class="tag u">Urgent</span>' : ''}</div>` : !it.date ? '<p class="sm" style="margin-top:6px">Sans date : rangé dans « Tâches sans date » en attendant.</p>' : ''}</div>`).join('') || '<div class="empty">Je n\'ai rien trouvé à ranger.</div>'}
    <div class="acts"><button class="btn ghost" data-a="flowBack">Modifier le texte</button><button class="btn" data-a="flowSave">Tout ranger</button></div>`;
  }
  const t0 = T(), cands = openTasks().filter(t => !t.parent && (!t.due || t.due <= t0)).sort((a, b) => (b.due === t0) - (a.due === t0) || (b.imp + b.urg) - (a.imp + a.urg)).slice(0, 12);
  const tired = ['Fatiguée', 'Débordée'].includes(f.energy);
  return `<h2>Tes 3 priorités</h2><p class="mut">Qu'est-ce qui compte vraiment aujourd'hui ? Touche jusqu'à 3 tâches.</p>
  <div class="card" style="margin-top:12px">${cands.map(t => { const n = f.prios.indexOf(t.id); return `<div class="row" data-a="flowStar" data-id="${t.id}" style="cursor:pointer"><span class="star ${n >= 0 ? 'on' : ''}">${n >= 0 ? n + 1 : ''}</span><div class="grow">${esc(t.title)}</div><span class="tag">${CATN[t.cat] || ''}</span></div>`; }).join('') || '<div class="empty">Aucune tâche ouverte. Ajoute-en avec « Raconte-moi ».</div>'}</div>
  <label>Comment tu te sens ?</label><div class="chips">${['En forme', 'Normale', 'Fatiguée', 'Débordée'].map(m => `<button class="chip ${f.energy === m ? 'on' : ''}" data-a="flowEnergy" data-v="${m}">${m}</button>`).join('')}</div>
  ${tired || f.light ? `<div class="nudge" style="margin-top:14px"><i class="dot"></i><div class="grow">Journée allégée : une priorité, les habitudes essentielles, sport en version courte. <button class="btn sm ${f.light ? 'noir' : 'ghost'}" style="margin-top:8px;background:${f.light ? '' : 'var(--card)'}" data-a="flowLight">${f.light ? 'Activée ✓' : 'Activer'}</button></div></div>` : ''}
  <div class="acts"><button class="btn" data-a="flowDone">C'est parti</button></div>`;
}

/* ---------- BILANS ---------- */
function donut(segs, center, sub) {
  const tot = sum(segs.map(s => s.v)), r = 44, C = 2 * Math.PI * r; let off = 0;
  const arcs = tot ? segs.filter(s => s.v > 0).map(s => { const len = s.v / tot * C, gap = segs.filter(x => x.v > 0).length > 1 ? 2 : 0; const el = `<circle r="${r}" cx="62" cy="62" fill="none" stroke="${s.c}" stroke-width="17" stroke-dasharray="${Math.max(0, len - gap)} ${C}" stroke-dashoffset="${-off}" transform="rotate(-90 62 62)"/>`; off += len; return el; }).join('') : `<circle r="${r}" cx="62" cy="62" fill="none" stroke="var(--soft)" stroke-width="17"/>`;
  return `<div class="donut"><svg viewBox="0 0 124 124" role="img" aria-label="${esc(sub)}">${arcs}<text x="62" y="63" text-anchor="middle" font-size="${String(center).length > 6 ? 15 : String(center).length > 4 ? 18 : 21}" font-weight="600" fill="var(--choco)" font-family="DM Sans,system-ui,sans-serif">${esc(center)}</text><text x="62" y="80" text-anchor="middle" font-size="10" fill="var(--mut)" font-family="DM Sans,system-ui,sans-serif">${esc(sub)}</text></svg>
  <div class="lg">${segs.map(s => `<div><i style="background:${s.c}"></i>${esc(s.l)}<b>${s.t ?? s.v}</b></div>`).join('')}</div></div>`;
}
const DC = ['var(--choco)', 'var(--rose2)', 'var(--rose)', 'var(--sable)', 'var(--mut)'];
function period(a, e) {
  const t = T(), last = e < t ? e : t, days = [];
  for (let d = a; d <= last; d = add(d, 1)) days.push(d);
  const done = S.tasks.filter(x => x.done && x.doneAt >= a && x.doneAt <= e && !x.parent);
  const openDue = S.tasks.filter(x => !x.done && !x.parent && x.due >= a && x.due <= last);
  const hs = habitsOn(), hPos = hs.length * days.length, hDoneN = sum(days.map(d => hs.filter(h => hDone(d, h.id)).length));
  const ws = S.wlog.filter(x => x.date >= a && x.date <= e), planned = days.filter(d => sessionFor(d)).length;
  const protOk = days.filter(d => proteinOf(d) >= S.profile.protein).length, logged = days.filter(d => Object.values(day(d).meals || {}).some(m => m.ate)).length;
  const fW = focusMin(a, e, true), fAll = focusMin(a, e);
  const moods = [0, 0, 0, 0, 0]; Object.entries(S.journal).forEach(([d, j]) => { if (d >= a && d <= e && j.mood) moods[j.mood - 1]++; });
  const wins = Object.entries(S.journal).filter(([d, j]) => d >= a && d <= e && j.win).map(([d, j]) => j.win);
  const ratios = [done.length + openDue.length ? done.length / (done.length + openDue.length) : null, hPos ? hDoneN / hPos : null, planned ? Math.min(1, ws.length / planned) : null, days.length ? protOk / days.length : null].filter(v => v !== null);
  return { days, done, openDue, hs, hPos, hDoneN, ws, planned, protOk, logged, fW, fAll, moods, wins, score: ratios.length ? Math.round(sum(ratios) / ratios.length * 100) : 0 };
}
V.bilans = () => {
  const mode = ui.bp, ref = ui.bref; let a, e, title;
  if (mode === 'week') { a = mon(ref); e = add(a, 6); title = 'Semaine du ' + fD(a, { day: 'numeric', month: 'long' }); }
  else { a = mk(ref) + '-01'; const x = P(a); e = k(new Date(x.getFullYear(), x.getMonth() + 1, 0)); title = x.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }); }
  const B = period(a, e), future = a > T();
  const cats = ['pro', 'client', 'admin', 'facture', 'perso'].map((c, i) => ({ l: CATN[c], v: B.done.filter(x => (x.cat || 'perso') === c).length, c: DC[i] }));
  const goals = mode === 'week' ? (S.weeks[a]?.goals || []) : [...(S.months[mk(a)]?.perso || []), ...(S.months[mk(a)]?.pro || [])];
  const gd = goals.filter(g => g.done).length;
  const msg = B.score >= 70 ? 'Période solide. Tu peux être fière de toi.' : B.score >= 40 ? 'Une belle base. Garde ce qui a marché, ajuste le reste.' : 'Période plus calme : elle compte aussi. Repars avec une seule intention.';
  const topH = B.hs.map(h => ({ n: h.n, v: B.days.filter(d => hDone(d, h.id)).length })).sort((x, y) => y.v - x.v);
  const moodN = ['Épuisée', 'Bof', 'Correcte', 'Bien', 'Rayonnante'];
  let weeksBars = '';
  if (mode === 'month') { const ws = []; for (let w = mon(a); w <= e; w = add(w, 7)) ws.push(w); weeksBars = `<div class="card"><h3>Semaine après semaine</h3><p class="mut sm">Tâches terminées</p>${bars(ws.map(w => ({ l: dShort(w), v: S.tasks.filter(x => x.done && x.doneAt >= w && x.doneAt <= add(w, 6) && !x.parent).length })))}<p class="mut sm" style="margin-top:12px">Séances de sport</p>${bars(ws.map(w => ({ l: dShort(w), v: S.wlog.filter(x => x.date >= w && x.date <= add(w, 6)).length })))}</div>`; }
  return head('Bilans', 'Ce que tu as construit, en un coup d\'œil.') + tabs('bp', [['week', 'Hebdo'], ['month', 'Mensuel']]) +
    `<div class="sec" style="margin-top:0"><button class="ib" data-a="bNav" data-v="-1" aria-label="Précédent">‹</button><h3 data-cap style="text-align:center">${title}</h3><button class="ib" data-a="bNav" data-v="1" aria-label="Suivant">›</button></div>
  ${future ? `<div class="card">${empty('Cette période n\'a pas encore commencé.')}</div>` : `
  <div class="bhero">${ring(B.score)}<div class="grow"><b style="font-size:15px">Ton équilibre</b><p class="quote" style="font-size:19px;margin-top:4px">${msg}</p></div></div>
  <div class="grid3" style="margin-bottom:14px"><div class="stat"><b>${B.done.length}</b><span>tâches faites</span></div><div class="stat"><b>${B.ws.length}</b><span>séance${B.ws.length > 1 ? 's' : ''}</span></div><div class="stat"><b>${fmtMin(B.fAll)}</b><span>de focus</span></div></div>
  <div class="bgrid">
  <div class="card"><h3>Mes tâches</h3>${donut([{ l: 'Faites', v: B.done.length, c: DC[0] }, { l: 'Encore ouvertes', v: B.openDue.length, c: DC[2] }], pct(B.done.length, B.done.length + B.openDue.length) + '%', 'terminées')}</div>
  <div class="card"><h3>Où est allée mon énergie</h3>${B.done.length ? donut(cats.filter(c => c.v), B.done.length, 'tâches faites') : '<div class="empty">Coche tes premières tâches : je te montrerai où va ton énergie.</div>'}</div>
  <div class="card"><h3>Habitudes</h3>${donut([{ l: 'Cochées', v: B.hDoneN, c: DC[1] }, { l: 'Pas cette fois', v: Math.max(0, B.hPos - B.hDoneN), c: 'var(--soft)' }], pct(B.hDoneN, B.hPos) + '%', 'respectées')}
  ${topH.slice(0, 3).map(h => `<div style="margin-top:10px"><div class="sm" style="display:flex;justify-content:space-between"><span>${esc(h.n)}</span><b>${h.v} j</b></div>${bar(h.v, B.days.length || 1)}</div>`).join('')}</div>
  <div class="card"><h3>Sport</h3>${donut([{ l: 'Séances faites', v: B.ws.length, c: 'var(--noir)' }, { l: 'Prévues, pas faites', v: Math.max(0, B.planned - B.ws.length), c: DC[2] }], B.ws.length + '/' + (B.planned || B.ws.length), 'séances')}</div>
  <div class="card"><h3>Assiette</h3>${donut([{ l: 'Cible protéines atteinte', v: B.protOk, c: DC[0] }, { l: 'Repas notés', v: Math.max(0, B.logged - B.protOk), c: DC[1] }, { l: 'Pas notés', v: Math.max(0, B.days.length - Math.max(B.logged, B.protOk)), c: 'var(--soft)' }], B.protOk + ' j', 'cible atteinte')}</div>
  <div class="card"><h3>Focus</h3>${donut([{ l: 'Travail', v: B.fW, c: DC[0], t: fmtMin(B.fW) }, { l: 'Perso', v: B.fAll - B.fW, c: DC[1], t: fmtMin(B.fAll - B.fW) }], Math.round(B.fAll / 6) / 10 + ' h', 'concentrée')}</div>
  ${goals.length ? `<div class="card"><h3>Objectifs ${mode === 'week' ? 'de la semaine' : 'du mois'}</h3>${donut([{ l: 'Atteints', v: gd, c: DC[0] }, { l: 'En cours', v: goals.length - gd, c: DC[2] }], gd + '/' + goals.length, 'atteints')}${goals.map(g => `<p class="sm" style="margin-top:6px">${g.done ? '✓' : '○'} ${esc(g.t)}</p>`).join('')}</div>` : ''}
  ${sum(B.moods) ? `<div class="card"><h3>Mon humeur</h3>${donut(B.moods.map((v, i) => ({ l: moodN[i], v, c: ['var(--mut)', 'var(--sable)', 'var(--rose)', 'var(--rose2)', 'var(--choco)'][i] })).filter(x => x.v), sum(B.moods), 'jours notés')}</div>` : ''}
  </div>
  ${B.wins.length || B.done.some(x => x.imp) ? `<div class="card" style="margin-top:14px;background:var(--rose)"><h3>Mes victoires</h3>${[...B.wins, ...B.done.filter(x => x.imp).map(x => x.title)].slice(0, 8).map(w => `<p class="sm">✓ ${esc(w)}</p>`).join('')}</div>` : ''}
  <div style="margin-top:14px">${weeksBars}</div>
  <div class="acts" style="margin-top:0"><button class="btn" data-a="${mode === 'week' ? 'askWeek' : 'askMonth'}" ${mode === 'week' ? 'data-v="next"' : ''}>${mode === 'week' ? 'Objectifs de la semaine prochaine' : 'Objectifs du mois'}</button></div>
  <details class="card" style="margin-top:14px"><summary>Tendances sur 8 semaines</summary>${M.stats()}</details>`}`;
};

function priosCard(d, x) {
  const ts = (x.prios || []).map(task).filter(Boolean).slice(0, x.light ? 1 : 3);
  return `<div class="card"><h3>Mes 3 priorités <button class="ib" data-a="prioEdit">Modifier</button></h3>
  ${ts.length ? ts.map(t => taskRow(t)).join('') : empty('Qu\'est-ce qui compte vraiment aujourd\'hui ?', 'organize', 'Choisir mes priorités')}
  ${x.light && (x.prios || []).length > 1 ? '<p class="mut sm">Journée allégée : une seule priorité. Le reste peut attendre demain.</p>' : ''}</div>`;
}
function progCard(d, x) {
  const items = [...S.events.filter(e => e.date === d).map(e => ({ t: e.start || '', l: e.title, ev: 1, id: e.id, end: e.end })),
  ...S.tasks.filter(t => t.due === d && t.time).map(t => ({ t: t.time, l: t.title, id: t.id, done: t.done }))].sort((a, b) => (a.t || '99').localeCompare(b.t || '99'));
  const s = sessionFor(d);
  return `<div class="card"><h3>Programme du jour <button class="ib" data-a="newEvent" data-d="${d}">+ RDV</button></h3>
  ${x.plan ? `<p class="info">${esc(x.plan)}</p>` : ''}
  ${items.map(i => `<div class="row"><span class="tag" style="min-width:54px;text-align:center">${i.t || '—'}</span><div class="grow ${i.done ? 'mut' : ''}" data-a="${i.ev ? 'evOpen' : 'tOpen'}" data-id="${i.id}" style="cursor:pointer">${esc(i.l)}${i.end ? ` <span class="mut sm">→ ${i.end}</span>` : ''}</div></div>`).join('')}
  ${s ? `<div class="row"><span class="tag" style="min-width:54px;text-align:center">${S.profile.remSport}</span><div class="grow">Sport : ${esc(S.program[s]?.short)}</div></div>` : ''}
  ${!items.length && !s && !x.plan ? '<div class="empty">Rien d\'horodaté aujourd\'hui. Ajoute un rendez-vous ou une heure à tes tâches.</div>' : ''}</div>`;
}
function eventsCard() {
  const t = T(), up = S.events.filter(e => e.date >= t && e.date <= add(t, 7)).sort((a, b) => (a.date + (a.start || '')).localeCompare(b.date + (b.start || '')));
  return `<div class="card"><h3>Mes rendez-vous <button class="ib" data-a="newEvent">+</button></h3>
  ${up.length ? up.slice(0, 5).map(e => `<div class="row" data-a="evOpen" data-id="${e.id}" style="cursor:pointer"><div class="grow"><div class="t">${esc(e.title)}</div><div class="mut sm">${e.date === t ? 'Aujourd\'hui' : fD(e.date, { weekday: 'short', day: 'numeric', month: 'short' })}${e.start ? ' · ' + e.start : ''}${e.place ? ' · ' + esc(e.place) : ''}</div></div></div>`).join('') : '<div class="empty">Aucun rendez-vous dans les 7 prochains jours.</div>'}</div>`;
}
function workCard(d, x) {
  const pr = new Set(x.prios || []);
  const ts = openTasks().filter(t => isWork(t) && !t.parent && !pr.has(t.id) && t.due && t.due <= d).sort((a, b) => (b.urg + b.imp) - (a.urg + a.imp));
  const wm = workMin(d, d);
  return `<div class="card"><h3>Travail <button class="ib" data-a="newTask" data-cat="pro" data-d="${d}">+ Tâche</button></h3>
  ${ts.length ? taskTree(ts.slice(0, 6)) : '<div class="empty">Aucune autre tâche pro prévue aujourd\'hui.</div>'}
  <div class="row"><div class="grow mut sm">Temps de travail concentré aujourd'hui</div><b>${fmtMin(wm)}</b><button class="btn sm" data-a="focusGo">Focus</button></div></div>`;
}
function sportCard(d, x) {
  const s = sessionFor(d), done = doneWorkout(d);
  return `<div class="card"><h3>Sport</h3>${done ? `<p>Séance faite : <b>${esc(S.program[done.day]?.name || '')}</b>. Ton corps te remercie.</p>` :
    S.live ? `<p>Séance en cours : <b>${esc(S.program[S.live.day]?.name)}</b></p><div class="acts"><button class="btn" data-a="goSeance">Reprendre</button></div>` :
      s ? `<p><b>${esc(S.program[s]?.name)}</b></p><p class="mut sm">${S.program[s]?.ex.length} exercices${x.light ? ' · version courte : seulement les 2 premiers exercices, ou 20 min de marche ou de Pilates.' : ''}</p><div class="acts"><button class="btn" data-a="startW" data-v="${s}">Démarrer la séance</button></div>` :
        '<p class="mut">Jour de récupération. Marche, étirements, sommeil : ça fait partie du programme.</p>'}</div>`;
}
function mealsCard(d) {
  const x = day(d), pr = proteinOf(d), tg = S.profile.protein;
  return `<div class="card"><h3>Mes repas <button class="btn sm rose" data-a="whatToEat">Que manger aujourd'hui ?</button></h3>
  ${SLOTS.map(([s, l]) => {
    const m = (x.meals || {})[s] || {}, r = recipe(m.r), name = r ? r.n : m.txt;
    return `<div class="row"><button class="chk ${m.ate ? 'on' : ''}" data-a="mealAte" data-s="${s}" data-d="${d}" aria-label="Mangé" ${name ? '' : 'disabled style="opacity:.35"'}></button>
    <div class="grow" data-a="mealPick" data-s="${s}" data-d="${d}" style="cursor:pointer"><div class="mut sm">${l}</div><div class="t">${name ? esc(name) : '<span class="mut">Choisir…</span>'}</div></div>${r ? `<span class="tag">${r.p} g</span>` : m.p ? `<span class="tag">${+m.p} g</span>` : ''}</div>`;
  }).join('')}
  <label>Protéines mangées : <b>${pr}</b> / ${tg} g</label>${bar(pr, tg)}
  <div class="row" style="margin-top:8px"><div class="grow sm">Protéines hors repas</div><button class="ib" data-a="protAdd" data-v="-10" data-d="${d}">−10</button><button class="ib" data-a="protAdd" data-v="10" data-d="${d}">+10</button></div>
  <div class="row"><div class="grow sm">Eau : <b>${x.water || 0}</b> / ${S.profile.water} verres</div><button class="ib" data-a="water" data-v="-1" data-d="${d}">−</button><button class="ib" data-a="water" data-v="1" data-d="${d}">+</button></div></div>`;
}
function habitsCard(d, x) {
  const hs = x.light ? habitsOn().filter(h => GL.ESSENTIAL.includes(h.id)) : habitsOn();
  const n = hs.filter(h => hDone(d, h.id)).length;
  return `<div class="card"><h3>Habitudes <span class="mut sm">${n}/${hs.length}</span></h3>
  ${hs.map(h => `<div class="row"><button class="chk ${hDone(d, h.id) ? 'on' : ''}" data-a="hab" data-id="${h.id}" data-d="${d}"></button><div class="grow">${esc(h.n)}</div><span class="mut sm">${streak(h.id) ? streak(h.id) + ' j' : ''}</span></div>`).join('')}
  ${x.light ? '<p class="mut sm">Journée allégée : seulement les essentielles.</p>' : ''}</div>`;
}

/* ================= AGENDA ================= */
V.agenda = () => head('Agenda') + tabs('ag', [['cal', 'Calendrier'], ['tasks', 'Tâches'], ['work', 'Travail'], ['goals', 'Objectifs']]) + ({ cal: agCal, tasks: agTasks, work: agWork, goals: agGoals })[ui.ag]();

function dayDots(d) {
  const ev = S.events.filter(x => x.date === d).slice(0, 3), t = S.tasks.filter(x => x.due === d && !x.done && !x.parent).length;
  return `<span class="dots">${ev.map(x => `<i class="k-${x.kind || 'rdv'}"></i>`).join('')}${'<i></i>'.repeat(Math.min(t, 3 - ev.length))}</span>`;
}
function agCal() {
  const m = ui.calMode, mv = ui.moving ? task(ui.moving) : null;
  let title, body;
  if (m === 'month') {
    const first = P(mk(ui.ref) + '-01'); title = first.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
    let d = mon(k(first)); const cells = [];
    for (let i = 0; i < 42; i++) { cells.push(d); d = add(d, 1); if (i >= 34 && mk(d) !== mk(ui.ref)) break; }
    body = `<div class="card"><div class="cal">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(x => `<div class="h">${x}</div>`).join('')}
    ${cells.map(c => `<button data-a="calDay" data-d="${c}" class="${mk(c) !== mk(ui.ref) ? 'o' : ''} ${c === T() ? 'td' : ''} ${c === ui.sel && !mv ? 'sel' : ''} ${mv ? 'tgt' : ''}">${P(c).getDate()}${dayDots(c)}</button>`).join('')}</div></div>` + dayList(ui.sel);
  } else if (m === 'week') {
    const w = mon(ui.ref); title = 'Semaine du ' + fD(w, { day: 'numeric', month: 'long' });
    body = `<div class="wk">${[0, 1, 2, 3, 4, 5, 6].map(i => { const d = add(w, i); return `<div class="d ${d === T() ? 'td' : ''} ${mv ? 'tgt' : ''}"><div class="sec" style="margin:0 0 4px"><b data-a="calDay" data-d="${d}" style="cursor:pointer" data-cap>${fD(d, { weekday: 'long', day: 'numeric' })}</b><button class="ib" data-a="${mv ? 'calDay' : 'newTask'}" data-d="${d}">${mv ? 'Ici' : '+'}</button></div>${dayItems(d, true)}</div>`; }).join('')}</div>`;
  } else {
    title = fD(ui.sel, { weekday: 'long', day: 'numeric', month: 'long' });
    const ev = S.events.filter(e => e.date === ui.sel), ts = S.tasks.filter(t => t.due === ui.sel && !t.parent);
    const untimed = ts.filter(t => !t.time);
    body = `<div class="card">${untimed.length ? '<p class="mut sm">Sans horaire</p>' + untimed.map(t => taskRow(t)).join('') : ''}
    <div class="tl" style="margin-top:14px">${Array.from({ length: 18 }, (_, i) => i + 6).map(h => `<div class="slot"><span>${pad(h)}:00</span>
    ${ev.filter(e => e.start && +e.start.slice(0, 2) === h).map(e => `<div class="ev k-${e.kind || 'rdv'}" data-a="evOpen" data-id="${e.id}">${e.start}${e.end ? '–' + e.end : ''} · ${esc(e.title)}</div>`).join('')}
    ${ts.filter(t => t.time && +t.time.slice(0, 2) === h).map(t => `<div class="ev task" data-a="tOpen" data-id="${t.id}">${t.time} · ${t.done ? '<s>' + esc(t.title) + '</s>' : esc(t.title)}</div>`).join('')}</div>`).join('')}</div>
    <div class="acts"><button class="btn ghost" data-a="newEvent" data-d="${ui.sel}">+ Rendez-vous</button><button class="btn" data-a="newTask" data-d="${ui.sel}">+ Tâche</button></div></div>`;
  }
  return `<div class="chips" style="margin-bottom:12px">${[['month', 'Mois'], ['week', 'Semaine'], ['day', 'Jour']].map(([v, l]) => `<button class="chip ${m === v ? 'on' : ''}" data-a="calMode" data-v="${v}">${l}</button>`).join('')}<button class="chip" data-a="calToday">Aujourd'hui</button></div>
  <div class="legend-k"><span class="it k-rdv">RDV</span><span class="it k-event">Event</span><span class="it k-task">Tâche</span><span class="it k-sport">Sport</span></div>
  ${mv ? `<div class="nudge firm"><i class="dot"></i><div class="grow">Touche un jour pour déplacer « ${esc(mv.title)} ». <button class="btn sm ghost" data-a="moveCancel">Annuler</button></div></div>` : ''}
  <div class="sec" style="margin-top:0"><button class="ib" data-a="calNav" data-v="-1" aria-label="Précédent">‹</button><h3 style="text-align:center" data-cap>${title}</h3><button class="ib" data-a="calNav" data-v="1" aria-label="Suivant">›</button></div>${body}`;
}
function dayItems(d, compact) {
  const ev = S.events.filter(e => e.date === d).sort((a, b) => (a.start || '').localeCompare(b.start || ''));
  const ts = S.tasks.filter(t => t.due === d && !t.parent);
  const s = sessionFor(d), w = doneWorkout(d);
  const out = ev.map(e => itRow({ k: e.kind || 'rdv', t: e.start, l: e.title, a: 'evOpen', id: e.id, end: e.end })).join('') + taskTree(ts) +
    (s ? `<div class="mut sm" style="padding:6px 0">Sport : ${esc(S.program[s]?.short)}${w ? ' — faite' : ''}</div>` : '');
  return out || (compact ? '<div class="mut sm">Libre</div>' : '<div class="empty">Journée libre.</div>');
}
function dayList(d) {
  return `<div class="card"><h3 data-cap>${fD(d, { weekday: 'long', day: 'numeric', month: 'long' })}</h3>${dayItems(d)}
  <div class="acts"><button class="btn ghost sm" data-a="newEvent" data-d="${d}">+ Rendez-vous</button><button class="btn sm" data-a="newTask" data-d="${d}">+ Tâche</button></div></div>`;
}
function agTasks() {
  const t = T(), top = S.tasks.filter(x => !x.parent);
  const F_ = { late: x => !x.done && x.due && x.due < t, today: x => !x.done && x.due === t, up: x => !x.done && x.due > t, nodate: x => !x.done && !x.due, done: x => x.done };
  const list = top.filter(F_[ui.tf]).sort((a, b) => ui.tf === 'done' ? (b.doneAt || '').localeCompare(a.doneAt || '') : (a.due || '').localeCompare(b.due || '') || (b.imp + b.urg) - (a.imp + a.urg));
  const labels = [['late', 'En retard'], ['today', 'Aujourd\'hui'], ['up', 'À venir'], ['nodate', 'Sans date'], ['done', 'Faites']];
  return `<div class="tabs">${labels.map(([v, l]) => `<button class="chip ${ui.tf === v ? 'on' : ''}" data-a="sub" data-k="tf" data-v="${v}">${l} · ${top.filter(F_[v]).length}</button>`).join('')}</div>
  ${ui.tf === 'late' && list.length ? '<p class="info">Ces tâches ont simplement glissé. Reporte-les sans culpabilité, ou découpe-les si elles te paraissent trop grosses.</p>' : ''}
  <div class="card">${list.length ? taskTree(ui.tf === 'done' ? list.slice(0, 40) : list) : empty(ui.tf === 'late' ? 'Rien en retard. Bravo.' : 'Rien ici pour l\'instant.')}</div>
  <button class="btn wide" data-a="newTask">+ Nouvelle tâche</button>`;
}
function agWork() {
  const t = T(), m = mk(t), w = mon(t), p = S.profile;
  const paid = sum(S.invoices.filter(i => i.status === 'paid' && (i.paidAt || i.date || '').startsWith(m)).map(i => i.amount));
  const pending = sum(S.invoices.filter(i => i.status === 'sent').map(i => i.amount));
  const ot = openTasks().filter(x => isWork(x) && !x.parent);
  const Q = [['Urgent & important', 'À faire maintenant', x => x.urg && x.imp], ['Important, pas urgent', 'À planifier', x => !x.urg && x.imp], ['Urgent, pas important', 'À expédier vite', x => x.urg && !x.imp], ['Ni l\'un ni l\'autre', 'Plus tard', x => !x.urg && !x.imp]];
  const ST = { draft: 'Brouillon', sent: 'Envoyée', paid: 'Payée', late: 'En retard' };
  const days = [0, 1, 2, 3, 4, 5, 6].map(i => add(w, i));
  return `<div class="card"><h3>Chiffre d'affaires · ${P(t).toLocaleDateString('fr-FR', { month: 'long' })}</h3>
  <div class="grid2"><div><b style="font-family:var(--sans);font-weight:600;font-size:34px;color:var(--choco)">${eur(paid)}</b><div class="mut sm">encaissé / objectif ${eur(p.caTarget)}</div></div><div><b style="font-family:var(--sans);font-weight:600;font-size:34px;color:var(--choco)">${eur(pending)}</b><div class="mut sm">en attente de paiement</div></div></div>
  <div style="margin-top:10px">${bar(paid, p.caTarget, 'choco')}</div></div>
  <div class="card"><h3>Factures & suivis <button class="ib" data-a="invNew">+</button></h3>
  ${S.invoices.length ? S.invoices.slice().sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 10).map(i => { const late = i.status === 'sent' && i.due && i.due < t; return `<div class="row"><div class="grow" data-a="invEdit" data-id="${i.id}" style="cursor:pointer"><div class="t">${esc(i.client)} · ${eur(i.amount)}</div><div class="mut sm">${esc(i.label || '')}${i.due ? ' · échéance ' + dateTag(i.due) : ''}</div></div><button class="chip ${i.status === 'paid' ? 'on' : ''}" data-a="invCycle" data-id="${i.id}">${late ? 'Relancer' : ST[i.status]}</button></div>`; }).join('') : '<div class="empty">Ajoute tes factures pour suivre ce qui est payé et ce qu\'il faut relancer.</div>'}</div>
  <div class="card"><h3>Projets clients <button class="ib" data-a="projNew">+</button></h3>
  ${S.projects.filter(x => x.status !== 'done').map(pj => { const ts = S.tasks.filter(x => x.proj === pj.id); const dn = ts.filter(x => x.done).length; return `<div class="row" data-a="projOpen" data-id="${pj.id}" style="cursor:pointer"><div class="grow"><div class="t">${esc(pj.name)}</div><div class="mut sm">${esc(pj.client || '')}${pj.deadline ? ' · rendu ' + dateTag(pj.deadline) : ''}${pj.amount ? ' · ' + eur(pj.amount) : ''}</div><div style="margin-top:6px">${bar(dn, ts.length || 1)}</div></div><span class="mut sm">${dn}/${ts.length}</span></div>`; }).join('') || '<div class="empty">Aucun projet en cours.</div>'}</div>
  <div class="card"><h3>Urgent / important</h3><div class="grid2">${Q.map(([a, b, f]) => { const l = ot.filter(f); return `<div style="background:var(--soft);border-radius:16px;padding:12px"><b class="sm">${a}</b><div class="mut sm">${b} · ${l.length}</div>${l.slice(0, 3).map(x => `<div class="sm" data-a="tOpen" data-id="${x.id}" style="cursor:pointer;margin-top:5px">${esc(x.title)}</div>`).join('')}</div>`; }).join('')}</div></div>
  <div class="card"><h3>Admin & échéances (14 jours)</h3>${taskTree(ot.filter(x => x.due && x.due <= add(t, 14)).sort((a, b) => a.due.localeCompare(b.due))) || '<div class="empty">Rien d\'urgent à l\'horizon.</div>'}
  <div class="acts"><button class="btn sm ghost" data-a="newTask" data-cat="admin">+ Admin</button><button class="btn sm ghost" data-a="newTask" data-cat="facture">+ Suivi facture</button></div></div>
  <div class="card"><h3>Temps de travail · semaine <button class="ib" data-a="timeAdd">+</button></h3><b style="font-family:var(--sans);font-weight:600;font-size:30px;color:var(--choco)">${fmtMin(workMin(w, add(w, 6)))}</b>
  ${bars(days.map(d => ({ l: fD(d, { weekday: 'narrow' }), v: workMin(d, d), t: workMin(d, d) ? Math.round(workMin(d, d) / 6) / 10 + 'h' : '' })))}<p class="mut sm">Compté automatiquement avec le mode concentration, plus tes ajouts manuels.</p></div>`;
}
function agGoals() {
  const w = mon(T()), m = mk(T()), wg = S.weeks[w]?.goals || [], mg = S.months[m] || { perso: [], pro: [] };
  const li = (list, kind) => list.map(g => `<div class="row"><button class="chk ${g.done ? 'on' : ''}" data-a="goalChk" data-k="${kind}" data-id="${g.id}"></button><div class="grow t ${g.done ? 'done' : ''}">${esc(g.t)}</div>${g.type ? `<span class="tag">${g.type === 'pro' ? 'Pro' : 'Perso'}</span>` : ''}</div>`).join('');
  return `<div class="card"><h3>Cette semaine <button class="ib" data-a="askWeek">Modifier</button></h3>${wg.length ? li(wg, 'w') : empty('Quels sont tes objectifs cette semaine ?', 'askWeek', 'Les définir')}</div>
  <div class="card"><h3>Ce mois-ci <button class="ib" data-a="askMonth">Modifier</button></h3>
  ${mg.perso.length + mg.pro.length ? `<p class="mut sm">Personnel</p>${li(mg.perso, 'mp')}<p class="mut sm" style="margin-top:10px">Professionnel</p>${li(mg.pro, 'mo')}` : empty('Quels sont tes objectifs personnels et professionnels ce mois-ci ?', 'askMonth', 'Les définir')}</div>
  <button class="btn ghost wide" data-a="goMore" data-v="goals">Mes objectifs à long terme</button>`;
}

/* ================= CORPS ================= */
V.body = () => head('Corps & assiette') + `<div class="seg"><button class="${ui.bm === 'food' || ui.bm === 'hair' ? '' : 'on'}" data-a="sub" data-k="bm" data-v="sport">Sport</button><button class="${ui.bm === 'food' ? 'on' : ''}" data-a="sub" data-k="bm" data-v="food">Assiette</button><button class="${ui.bm === 'hair' ? 'on' : ''}" data-a="sub" data-k="bm" data-v="hair">Cheveux</button></div>` + (ui.bm === 'hair' ? hairView() : ui.bm === 'food' ? foodIn() : '<p class="mut sm" style="margin:0 2px 10px">Recomposition, force, régularité. Pas la balance.</p>' + tabs('body', [['seance', 'Séance'], ['prog', 'Programme'], ['hist', 'Historique'], ['progres', 'Progrès']]) + ({ seance: bSeance, prog: bProg, hist: bHist, progres: bProgress })[ui.body]());
const SAFE = () => `<details class="info"><summary>À valider avec ta kiné ou ton coach</summary>Ce programme est une base modifiable, pas un avis médical. ${esc((S.chemin || {}).safe || '')} Chaque exercice, amplitude et charge doit être validé par les professionnels qui te suivent. Coche « validé » quand c'est fait, remplace ce qui ne te convient pas.</details>`;
function lastFor(name) { for (let i = S.wlog.length - 1; i >= 0; i--) { const e = S.wlog[i].ex.find(x => x.n === name); if (e && e.sets.length) return { date: S.wlog[i].date, sets: e.sets }; } return null; }
const topReps = r => Math.max(...(String(r).match(/\d+/g) || [0]).map(Number));
function bSeance() {
  if (S.live) return liveView();
  const d = T(), s = sessionFor(d), last = S.wlog.at(-1);
  return `${SAFE()}<div class="card"><h3>Aujourd'hui</h3>${doneWorkout(d) ? '<p>Séance déjà faite aujourd\'hui. Récupère bien.</p>' : s ? `<p><b>${esc(S.program[s].name)}</b></p><div class="acts"><button class="btn" data-a="startW" data-v="${s}">Démarrer</button></div>` : '<p class="mut">Jour de récupération prévu. Tu peux quand même lancer une séance ci-dessous.</p>'}</div>
  <div class="sec"><h3>Lancer une séance</h3></div>${Object.entries(S.program).map(([key, p]) => `<div class="card"><div class="row" style="border:0;padding:0"><div class="grow"><div class="t">${esc(p.name)}</div><div class="mut sm">${p.ex.length} exercices · ${p.ex.filter(e => e.ok).length} validés kiné/coach</div></div><button class="btn sm" data-a="startW" data-v="${key}">Go</button></div></div>`).join('')}
  ${last ? `<p class="mut sm">Dernière séance : ${esc(S.program[last.day]?.short || '')} le ${dateTag(last.date)}.</p>` : ''}`;
}
function liveView() {
  const L = S.live, p = S.program[L.day], el = Math.round((Date.now() - L.start) / 60000);
  const rest = Math.max(0, Math.round((ui.restEnd - Date.now()) / 1000));
  return `<div class="card" style="background:var(--choco);color:var(--bg)"><h3 style="color:var(--bg)">${esc(p?.name || '')}</h3><p class="sm">En cours depuis ${el} min · coche chaque série terminée</p>
  <div id="rest" class="sm" style="margin-top:6px">${rest ? `Repos : <b>${rest}</b> s` : ''}</div></div>
  ${L.ex.map((e, i) => { const last = lastFor(e.n), top = topReps(e.r), hit = last && last.sets.length >= e.s && last.sets.every(s => s.r >= top && s.kg > 0);
    return `<div class="card"><h3>${esc(e.n)} ${e.ok ? '<span class="tag">validé</span>' : '<span class="tag u">à valider</span>'}</h3>
    <p class="mut sm">Objectif ${e.s} × ${esc(e.r)} · repos ${e.rest || 0} s${e.alt ? ' · alternative : ' + esc(e.alt) : ''}</p>
    ${last ? `<p class="sm">Dernière fois (${dateTag(last.date)}) : ${last.sets.map(s => `${s.r}×${s.kg || 0}kg`).join(' · ')}</p>` : ''}
    ${hit ? '<p class="info">Tu as atteint le haut de la fourchette à chaque série. Si ta kiné / ton coach est d\'accord, tu peux tenter une charge un peu plus lourde.</p>' : ''}
    <div class="set mut sm"><span>#</span><span>Répétitions</span><span>Charge (kg)</span><span></span></div>
    ${e.sets.map((s, j) => `<div class="set"><span class="mut">${j + 1}</span><input inputmode="numeric" placeholder="${top || ''}" value="${esc(s.r)}" data-c="setV" data-i="${i}" data-j="${j}" data-f="r" aria-label="Répétitions série ${j + 1}"><input inputmode="decimal" placeholder="kg" value="${esc(s.kg)}" data-c="setV" data-i="${i}" data-j="${j}" data-f="kg" aria-label="Charge série ${j + 1}"><button class="chk ${s.ok ? 'on' : ''}" data-a="setOk" data-i="${i}" data-j="${j}" aria-label="Série faite"></button></div>`).join('')}
    <button class="btn sm ghost" data-a="setAdd" data-i="${i}">+ Série</button></div>`; }).join('')}
  <div class="card"><label for="lfeel">Ressenti</label><select id="lfeel" data-c="liveF" data-f="feel">${opt([['', '—'], ['facile', 'Facile'], ['ok', 'Correct'], ['dur', 'Difficile'], ['douleur', 'Inconfort / douleur (à signaler à ma kiné)']], L.feel)}</select>
  <label for="lnote">Notes (sensations, dos, ajustements)</label><textarea id="lnote" data-c="liveF" data-f="note">${esc(L.note || '')}</textarea>
  <div class="acts"><button class="btn ghost" data-a="liveCancel">Abandonner</button><button class="btn" data-a="liveEnd">Terminer la séance</button></div></div>`;
}
function bProg() {
  const WD = [1, 2, 3, 4, 5, 6, 0];
  return `${SAFE()}<div class="card"><h3>Ma semaine type</h3><p class="mut sm" style="margin:-4px 0 6px">Rien n'est ajouté à ton agenda tant que tu ne choisis pas tes jours ici. Fais valider tes exercices par ton coach ou ton kiné.</p><div class="row"><div class="grow">À partir du</div><input type="date" style="width:auto" data-c="schedStart" value="${S.profile.schedStart || nextMonday()}" aria-label="Début du planning"></div>${WD.map(wd => `<div class="row"><div class="grow" data-cap>${new Date(2024, 0, wd === 0 ? 7 : wd).toLocaleDateString('fr-FR', { weekday: 'long' })}</div><select style="width:auto" data-c="sched" data-wd="${wd}" aria-label="Séance">${opt([['', 'Repos'], ...Object.entries(S.program).map(([k2, p]) => [k2, p.short])], S.schedule[wd])}</select></div>`).join('')}
  <p class="mut sm">Conseillé : 2 séances bas du corps, 1 séance haut du corps, des jours de repos entre les deux, Pilates facultatif.</p></div>
  ${Object.entries(S.program).map(([key, p]) => `<div class="card"><h3>${esc(p.name)} <button class="ib" data-a="exNew" data-k="${key}">+</button></h3>
  ${p.ex.map((e, i) => `<div class="row"><button class="chk ${e.ok ? 'on' : ''}" data-a="exVal" data-k="${key}" data-i="${i}" aria-label="Validé par ma kiné"></button><div class="grow" data-a="exEdit" data-k="${key}" data-i="${i}" style="cursor:pointer"><div class="t">${esc(e.n)}</div><div class="mut sm">${e.s} × ${esc(e.r)} · repos ${e.rest} s${e.note ? ' · ' + esc(e.note) : ''}</div></div><button class="ib" data-a="exEdit" data-k="${key}" data-i="${i}" aria-label="Modifier">${IC.dots}</button></div>`).join('')}
  <p class="mut sm">Rond coché = exercice validé par ta kiné / ton coach.</p></div>`).join('')}`;
}
function bHist() {
  if (!S.wlog.length) return `<div class="card">${empty('Ton historique apparaîtra ici après ta première séance.')}</div>`;
  return `<div class="card">${S.wlog.slice().reverse().map(w => `<div class="row" data-a="wOpen" data-id="${w.id}" style="cursor:pointer"><div class="grow"><div class="t">${esc(S.program[w.day]?.name || w.day)}</div><div class="mut sm">${fD(w.date, { weekday: 'short', day: 'numeric', month: 'short' })} · ${w.dur || '?'} min · ${sum(w.ex.map(e => e.sets.length))} séries${w.feel ? ' · ' + esc(w.feel) : ''}</div></div><span class="tag">${Math.round(sum(w.ex.flatMap(e => e.sets.map(s => s.r * s.kg))))} kg</span></div>`).join('')}</div>`;
}
function bProgress() {
  const t = T(), weeks = Array.from({ length: 8 }, (_, i) => add(mon(t), -7 * (7 - i)));
  const names = [...new Set(S.wlog.flatMap(w => w.ex.filter(e => e.sets.some(s => s.kg)).map(e => e.n)))];
  if (!ui.ex || !names.includes(ui.ex)) ui.ex = names[0] || null;
  const pts = ui.ex ? S.wlog.filter(w => w.ex.some(e => e.n === ui.ex)).map(w => ({ l: dateTag(w.date), v: Math.max(0, ...w.ex.find(e => e.n === ui.ex).sets.map(s => +s.kg || 0)) })).filter(x => x.v) : [];
  const recs = names.map(n => ({ n, v: Math.max(...S.wlog.flatMap(w => w.ex.filter(e => e.n === n).flatMap(e => e.sets.map(s => +s.kg || 0)))) })).sort((a, b) => b.v - a.v).slice(0, 6);
  const ms = S.measures.slice().sort((a, b) => a.date.localeCompare(b.date)), lm = ms.at(-1), fm = ms[0];
  const MF = [['waist', 'Taille'], ['hips', 'Hanches'], ['glutes', 'Fessiers'], ['thigh', 'Cuisse'], ['arm', 'Bras'], ...(S.profile.showWeight ? [['weight', 'Poids']] : [])];
  return `<div class="grid3" style="margin-bottom:14px"><div class="stat"><b>${S.wlog.filter(w => w.date.startsWith(mk(t))).length}</b><span>séances ce mois</span></div><div class="stat"><b>${S.wlog.length}</b><span>au total</span></div><div class="stat"><b>${recs.length}</b><span>exercices suivis</span></div></div>
  <div class="card"><h3>Séances par semaine</h3>${bars(weeks.map(w => ({ l: dShort(w), v: S.wlog.filter(x => mon(x.date) === w).length })))}</div>
  <div class="card"><h3>Progression des charges</h3>${names.length ? `<select data-c="exPick" aria-label="Exercice">${opt(names.map(n => [n, n]), ui.ex)}</select>${line(pts)}` : empty('Renseigne tes charges pendant tes séances pour voir ta courbe.')}</div>
  ${recs.length ? `<div class="card"><h3>Meilleures charges</h3>${recs.map(r => `<div class="row"><div class="grow">${esc(r.n)}</div><b>${r.v} kg</b></div>`).join('')}</div>` : ''}
  <div class="card"><h3>Mensurations <button class="ib" data-a="measNew">+</button></h3>
  ${lm ? `<div class="grid3">${MF.filter(([f]) => lm[f]).map(([f, l]) => { const dlt = fm && fm !== lm && fm[f] ? Math.round((lm[f] - fm[f]) * 10) / 10 : null; return `<div class="stat"><b>${lm[f]}</b><span>${l} (${f === 'weight' ? 'kg' : 'cm'})${dlt ? ` · ${dlt > 0 ? '+' : ''}${dlt}` : ''}</span></div>`; }).join('')}</div><p class="mut sm" style="margin-top:8px">Dernière mesure le ${dateTag(lm.date)}${fm !== lm ? ' · évolution depuis le ' + dateTag(fm.date) : ''}.</p>` : empty('Facultatif : tour de fessiers, cuisses, bras, taille. Une fois par mois suffit.')}
  <p class="mut sm">${S.profile.showWeight ? 'Le poids est affiché (modifiable dans Réglages).' : 'Le poids est masqué par défaut : ta progression se lit dans tes charges et tes mesures.'}</p></div>
  <div class="card"><h3>Photos d'évolution</h3><p class="mut sm">Facultatif. Les photos restent uniquement sur cet appareil.</p>
  <label class="btn ghost sm" style="margin:10px 0;width:auto;color:var(--choco)">Ajouter une photo<input type="file" accept="image/*" data-c="photo" hidden></label>
  <div class="photos">${S.measures.filter(m => m.photo).concat((S.meta.photos || []).map(id => ({ photo: id }))).map(m => `<img data-img="${esc(m.photo)}" alt="Photo d'évolution" data-a="photoOpen" data-id="${esc(m.photo)}">`).join('')}</div></div>`;
}

/* ================= ASSIETTE ================= */
const foodIn = () => '<p class="mut sm" style="margin:0 2px 10px">Construire du muscle, sans régime. Valeurs approximatives.</p>' + tabs('food', [['today', 'Aujourd\'hui'], ['week', 'Menu semaine'], ['rec', 'Recettes'], ['fridge', 'Mon frigo'], ['iron', 'Fer'], ['shop', 'Courses']]) + ({ today: fToday, week: fWeek, rec: fRec, fridge: fFridge, iron: fIron, shop: fShop })[ui.food]();
function fToday() {
  return `${mealsCard(T())}<div class="card"><h3>Mes repères</h3>
  <p class="sm">Cible protéines : <b>${S.profile.protein} g / jour</b> (modifiable). Repère courant en prise de muscle : environ 1,6 à 2,2 g par kg de poids de corps, réparti sur la journée.</p>
  <p class="sm">Pas de déficit calorique ici : l'objectif est de maintenir ton poids et de construire du muscle. Mange à ta faim, avec des protéines à chaque repas.</p>
  <p class="sm">Tes compléments : ${esc((S.chemin || {}).supp || '')} Suis les consignes de ton médecin ou pharmacien. L'app te le rappelle seulement si tu l'actives.</p></div>`;
}
function weekProt(d) { return sum(SLOTS.map(([s]) => recipe(day(d).meals?.[s]?.r)?.p || 0)); }
function fWeek() {
  const w = ui.fweek;
  return `<div class="sec" style="margin-top:0"><button class="ib" data-a="fweek" data-v="-7">‹</button><h3>Semaine du ${fD(w, { day: 'numeric', month: 'long' })}</h3><button class="ib" data-a="fweek" data-v="7">›</button></div>
  <div class="acts" style="margin-top:0;margin-bottom:14px"><button class="btn" data-a="genWeek">Compléter la semaine</button><button class="btn ghost" data-a="shopFromMenu" data-w="${w}">Liste de courses</button></div>
  ${[0, 1, 2, 3, 4, 5, 6].map(i => { const d = add(w, i); return `<div class="card"><h3 data-cap>${fD(d, { weekday: 'long', day: 'numeric' })} <span class="mut sm">${weekProt(d)} g prot.</span></h3>
  ${SLOTS.map(([s, l]) => { const m = day(d).meals?.[s] || {}, r = recipe(m.r); return `<div class="row"><div class="grow" data-a="mealPick" data-s="${s}" data-d="${d}" style="cursor:pointer"><div class="mut sm">${l}</div><div class="t">${r ? esc(r.n) : m.txt ? esc(m.txt) : '<span class="mut">—</span>'}</div></div>${r ? `<button class="ib" data-a="mealAlt" data-s="${s}" data-d="${d}" aria-label="Autre idée">↻</button>` : ''}</div>`; }).join('')}</div>`; }).join('')}`;
}
function recRow(r) { return `<div class="row rec" data-a="recOpen" data-id="${r.id}" data-n="${esc(r.n.toLowerCase())}" style="cursor:pointer"><div class="pp">${r.p}<small>g prot.</small></div><div class="grow"><div class="t">${esc(r.n)}</div><div class="mut sm">~${r.k || '?'} kcal · ${r.t || '?'} min${r.fe ? ' · <b>riche en fer</b>' : ''}</div></div></div>`; }
function fRec() {
  const f = ui.recF, list = allRecipes().filter(r => f === 'all' || (f === 'fe' ? r.fe : f === 'mine' ? r.mine : r.slot.includes(f) || (f === 'l' && r.slot.includes('d'))));
  return `<input id="recQ" type="search" placeholder="Chercher une recette, un ingrédient…" aria-label="Chercher" style="margin-bottom:10px">
  <div class="tabs">${[['all', 'Toutes'], ['b', 'Petit-déj'], ['l', 'Déj & dîner'], ['s', 'Collations'], ['fe', 'Riches en fer'], ['mine', 'Mes recettes']].map(([v, l]) => `<button class="chip ${f === v ? 'on' : ''}" data-a="sub" data-k="recF" data-v="${v}">${l}</button>`).join('')}</div>
  <div class="card">${list.map(recRow).join('') || empty('Aucune recette ici.')}</div><button class="btn wide ghost" data-a="recNew">+ Ajouter ma recette</button>`;
}
function ingredients() { const m = new Map(); allRecipes().forEach(r => r.i.forEach(([n, , , c]) => m.set(n, c))); return m; }
function fFridge() {
  const ing = ingredients(), have = new Set(S.fridge);
  const res = allRecipes().map(r => { const own = r.i.filter(x => have.has(x[0])); return { r, own: own.length, miss: r.i.filter(x => !have.has(x[0])).map(x => x[0]) }; })
    .filter(x => x.own).sort((a, b) => b.own / b.r.i.length - a.own / a.r.i.length || b.r.p - a.r.p).slice(0, 10);
  return `<p class="mut">Touche ce que tu as déjà : je te propose les recettes les plus faciles à faire maintenant.</p>
  ${GL.CATS.filter(([c]) => c !== 'hygiene').map(([c, l]) => { const ns = [...ing].filter(([, cc]) => cc === c).map(([n]) => n).sort(); return ns.length ? `<div class="card"><h3>${l}</h3><div class="chips">${ns.map(n => `<button class="chip ${have.has(n) ? 'on' : ''}" data-a="fridge" data-n="${esc(n)}">${esc(n)}</button>`).join('')}</div></div>` : ''; }).join('')}
  <div class="sec"><h3>Idées avec ton frigo</h3>${S.fridge.length ? '<button class="ib" data-a="fridgeClear">Vider</button>' : ''}</div>
  <div class="card">${res.length ? res.map(x => recRow(x.r) + (x.miss.length ? `<p class="mut sm" style="margin:-4px 0 8px 70px">Il manque : ${esc(x.miss.join(', '))}</p>` : '<p class="sm" style="margin:-4px 0 8px 70px">Tu as tout.</p>')).join('') : empty('Sélectionne quelques aliments au-dessus.')}</div>`;
}
function fIron() {
  const I = GL.IRON, li = l => l.map(x => `<div class="row"><div class="grow sm">${esc(x)}</div></div>`).join('');
  return `<div class="info">Informations générales sur l'alimentation. ${esc((S.chemin || {}).iron || 'Si un médecin te suit pour le fer, ses consignes passent en premier.')}</div>
  <div class="card"><h3>Fer de la viande (bien absorbé)</h3>${li(I.heme)}</div><div class="card"><h3>Fer végétal</h3>${li(I.plant)}</div>
  <div class="card" style="background:var(--rose)"><h3>Les bonnes associations</h3>${li(I.boost)}</div><div class="card"><h3>À espacer</h3>${li(I.avoid)}</div>
  <div class="sec"><h3>Recettes riches en fer</h3></div><div class="card">${allRecipes().filter(r => r.fe).map(recRow).join('')}</div>`;
}
function fShop() {
  const w = ui.shopW, list = S.groceries.filter(g => g.w === w), done = list.filter(g => g.done).length;
  return `<div class="tabs">${[[mon(T()), 'Cette semaine'], [add(mon(T()), 7), 'Semaine prochaine']].map(([v, l]) => `<button class="chip ${w === v ? 'on' : ''}" data-a="sub" data-k="shopW" data-v="${v}">${l} · ${S.groceries.filter(g => g.w === v && !g.done).length}</button>`).join('')}</div>
  <form data-f="shopAdd" class="card"><div style="display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:8px"><input name="n" placeholder="Ajouter un produit" required aria-label="Produit"><input name="q" placeholder="Qté" aria-label="Quantité"></div>
  <div style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;margin-top:8px"><select name="cat" aria-label="Catégorie">${opt(GL.CATS)}</select><button class="btn">Ajouter</button></div></form>
  ${list.length ? `<div style="margin:0 2px 12px">${bar(done, list.length, 'choco')}<p class="mut sm">${done} / ${list.length} dans le panier</p></div>` : ''}
  ${GL.CATS.map(([c, l]) => { const it = list.filter(g => g.cat === c).sort((a, b) => a.done - b.done); return it.length ? `<div class="card"><h3>${l}</h3>${it.map(g => `<div class="row"><button class="chk ${g.done ? 'on' : ''}" data-a="shopChk" data-id="${g.id}"></button><div class="grow t ${g.done ? 'done' : ''}">${esc(g.n)}</div><span class="mut sm">${esc(g.q || '')}</span><button class="ib" data-a="shopDel" data-id="${g.id}" aria-label="Supprimer">×</button></div>`).join('')}</div>` : ''; }).join('') || `<div class="card">${empty('Liste vide. Génère-la depuis ton menu de la semaine ou ajoute des produits.')}</div>`}
  <div class="acts"><button class="btn" data-a="shopFromMenu" data-w="${w}">Depuis mon menu</button><button class="btn ghost" data-a="shopCarry">Reporter les non-achetés</button></div>
  ${done ? '<button class="btn ghost wide" style="margin-top:10px" data-a="shopClear">Retirer les produits achetés</button>' : ''}`;
}

/* ================= PLUS ================= */
const MORE = [['six', 'Objectifs 6 mois', 'Mes 4 grands objectifs'], ['budget', 'Budget & épargne', 'Enveloppes, camemberts, dépenses'], ['habits', 'Habitudes', 'Jour, semaine, mois'], ['journal', 'Journal', 'Humeur, victoires, gratitude'], ['goals', 'Objectifs long terme', 'Vision 1 an, 5 ans'],
['ideas', 'Idées & inspirations', 'Tout noter, vite'], ['care', 'Self-care', 'Rituels pour toi'], ['vision', 'Tableau de vision', 'Ce que tu construis'],
['notif', 'Rappels & notifications', 'Ce qui marche vraiment'], ['settings', 'Réglages & sauvegarde', 'Profil, cibles, export']];
V.more = () => {
  if (ui.more === 'six') { ui.tab = 'six'; ui.six = ''; return V.six(); }
  if (ui.more === 'menu') return head('Plus') + `<div class="grid2">${MORE.map(([v, t, d], i) => `<button class="card" data-a="goMore" data-v="${v}" style="text-align:left;border:0;cursor:pointer;margin:0;${i === 0 ? 'background:var(--rose)' : i === 1 ? 'background:var(--choco);color:var(--bg)' : ''}"><h3 style="${i === 1 ? 'color:var(--bg)' : ''}">${t}</h3><span class="sm" style="opacity:.75">${d}</span></button>`).join('')}</div>`;
  const it = MORE.find(m => m[0] === ui.more);
  return `<button class="ib" style="margin-top:12px" data-a="goMore" data-v="menu">‹ Plus</button>` + head(it[1]) + M[ui.more]();
};
const M = {};
V.chemin = () => head('Mon chemin') + M.chemin();
/* ===== Mon chemin : une page calme, en onglets, pour ne pas surcharger ===== */
const lockCard = () => `<form data-f="cheminOpen" class="card" style="background:var(--rose)"><h3>Ouvrir mon espace privé</h3><p class="sm" style="margin:4px 0 10px">Tes objectifs, ton thème, ton Human Design et tes Gene Keys sont protégés. Colle ton code personnel, une seule fois.</p><input name="code" placeholder="XXXX-XXXX-…" autocomplete="off" autocapitalize="characters" spellcheck="false" required aria-label="Code personnel"><button class="btn wide" style="margin-top:10px">Ouvrir</button></form>`;
/* Ouvre un fichier chiffré avec le code personnel */
async function openPack(file, code) {
  const r = await fetch('./' + file, { cache: 'no-cache' }); if (!r.ok) throw new Error('net');
  const e = await r.json(), raw = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('glowup-chemin:' + code.toUpperCase().replace(/[^A-Z0-9]/g, '')));
  const k2 = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64u(e.iv) }, k2, b64u(e.ct))));
}
/* Le code est gardé dans S.chemin (appareil + synchro chiffrée) : on ne le demande qu'une fois */
async function openChemin(code) {
  try { S.chemin = { ...await openPack('chemin.enc.json', code), k: code.trim() }; save('chemin'); sixData = null; R(); toast('C\'est ouvert. Tout est à toi.'); }
  catch (e) { toast(e.name === 'OperationError' ? 'Code incorrect. Copie-le en entier.' : 'Connexion impossible, réessaie avec du réseau.'); }
}

/* ================= OBJECTIFS 6 MOIS ================= */
let sixData = null, sixErr = false, sixBusy = false;
async function loadSix() {
  if (sixData || sixBusy || !S.chemin?.k) return; sixBusy = true;
  try { sixData = await openPack('six.enc.json', S.chemin.k); sixErr = false; } catch (e) { sixErr = true; }
  sixBusy = false; if (ui.tab === 'six' || ui.tab === 'today') R();
}
const sixLog = id => Object.entries(S.six).filter(([x]) => x.startsWith('l:' + id + ':')).map(([x, n]) => ({ d: x.slice(3 + id.length), v: +n })).sort((a, b) => a.d.localeCompare(b.d));
const sixSess = () => S.wlog.filter(w => w.date >= sixData.start).length;
const hairLens = () => Object.entries(S.hair).filter(([x]) => x.startsWith('m:')).map(([x, n]) => ({ d: x.slice(2), v: +n })).sort((a, b) => a.d.localeCompare(b.d));
const nf = n => (+n || 0).toLocaleString('fr-FR');
function sixProg(g) {
  if (g.id === 'hair') { const ev = hairEvents(sixData.start, sixData.end), n = ev.filter(e => hairDone(e.d)).length; return [n, ev.length, `${n} / ${ev.length} soins`]; }
  if (g.id === 'body') { const n = sixSess(); return [n, g.goal, `${n} / ${g.goal} séances`]; }
  const l = sixLog(g.id).at(-1); return [l ? l.v : 0, g.goal, l ? `${nf(l.v)} / ${nf(g.goal)}` : 'À noter'];
}
const sixPic = id => `data:image/jpeg;base64,${sixData.pics[id]}`;
const sixLeft = () => Math.max(0, Math.round((P(sixData.end) - P(T())) / 864e5));
V.six = () => {
  if (!S.chemin?.k) return head('Objectifs 6 mois') + lockCard();
  if (!sixData) { loadSix(); return head('Objectifs 6 mois') + `<div class="card">${sixErr ? empty('Impossible de charger tes objectifs. Vérifie ta connexion.', 'sixRetry', 'Réessayer') : '<p class="mut" style="text-align:center">Je prépare tes objectifs…</p>'}</div>`; }
  const g = sixData.goals.find(x => x.id === ui.six);
  if (g) return sixView(g);
  return head('Objectifs 6 mois', `Jusqu'au ${fD(sixData.end, { day: 'numeric', month: 'long', year: 'numeric' })} · encore ${sixLeft()} jours`)
    + `<div class="six">${sixData.goals.map(x => { const [n, t, l] = sixProg(x); return `<button data-a="sixOpen" data-v="${x.id}"><img src="${sixPic(x.id)}" alt=""><b>${esc(x.t)}</b><span>${l}</span><i style="width:${Math.min(100, pct(n, t))}%"></i></button>`; }).join('')}</div>`;
};
function sixView(g) {
  const [n, t, l] = sixProg(g), lg = g.id === 'hair' ? hairLens() : sixLog(g.id);
  const form = g.ask ? `<form data-f="sixLog" style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;margin-top:12px"><input type="hidden" name="id" value="${g.id}"><input name="v" type="number" inputmode="decimal" step="any" min="0" placeholder="${esc(g.ask)}" required aria-label="${esc(g.ask)}"><button class="btn">Noter</button></form>` : '';
  return `<div class="six1"><img src="${sixPic(g.id)}" alt=""><button class="ib" data-a="sixOpen" data-v="">‹ Mes 4 objectifs</button><h1>${esc(g.t)}</h1></div>
  <div class="card"><h3>Où j'en suis <span class="tag">${l}</span></h3>${bar(n, t, 'choco')}<p class="sm" style="margin-top:12px">${esc(g.why)}</p>
  ${lg.length > 1 ? line(lg.map(x => ({ l: dShort(x.d), v: x.v })), g.unit) : lg.length ? `<p class="mut sm">Départ : ${nf(lg[0].v)} ${g.unit} (${dateTag(lg[0].d)})</p>` : ''}${form}
  ${g.id === 'body' ? '<div class="acts"><button class="btn" data-a="goSeance">Ma séance</button><button class="btn ghost" data-a="goBodyProg">Mes mesures</button></div>' : ''}
  ${g.id === 'hair' ? '<div class="acts"><button class="btn" data-a="goHairSilk">Guide silk press</button><button class="btn ghost" data-a="goHair">Planning</button></div>' : ''}</div>
  ${g.id === 'hair' ? sixHair() : sixMonths(g)}${g.foot ? `<p class="mut sm" style="margin:0 4px 16px">${esc(g.foot)}</p>` : ''}`;
}
function sixMonths(g) {
  const cur = Math.max(0, (P(T()).getFullYear() - 2027) * 12 + P(T()).getMonth());
  return g.months.map((m, i) => { const dn = m.a.filter((_, j) => S.six[`c:${g.id}:${i}:${j}`]).length; return `<details class="card" ${i === cur ? 'open' : ''}><summary><b>${m.m}</b> <span class="tag" style="float:right">${dn}/${m.a.length}</span><br><span class="mut sm">${esc(m.p)}</span></summary>${m.a.map((x, j) => { const key = `c:${g.id}:${i}:${j}`; return `<div class="row"><button class="chk ${S.six[key] ? 'on' : ''}" data-a="sixChk" data-v="${key}" aria-label="Cocher ${esc(x)}"></button><div class="grow"><div class="t ${S.six[key] ? 'done' : ''}">${esc(x)}</div></div></div>`; }).join('')}</details>`; }).join('');
}
/* Cheveux : mois par mois, semaine par semaine */
function sixHair() {
  const H = GL.HAIR, by = {};
  for (let w = mon(sixData.start); w <= sixData.end; w = add(w, 7)) (by[mk(w)] = by[mk(w)] || []).push(w);
  const now = mk(mon(T()));
  return Object.entries(by).map(([m, ws]) => {
    const all = hairEvents(ws[0], add(ws.at(-1), 6)), c = t => all.filter(e => e.t === t).length;
    const sumr = [['silk', 'silk press'], ['oil', 'grand soin'], ['wash', 'lavage']].map(([t, l]) => c(t) ? `${c(t)} ${l}${c(t) > 1 && t !== 'silk' ? (t === 'oil' ? 's' : 's') : ''}`.replace('grand soins', 'grands soins') : '').filter(Boolean).join(' · ');
    return `<details class="card" ${m === now ? 'open' : ''}><summary><b data-cap>${fD(m + '-01', { month: 'long', year: 'numeric' })}</b><br><span class="mut sm">${sumr || 'Bonnet satin et repos'}</span></summary>
    ${ws.map(w => { const ev = hairEvents(w, add(w, 6)); return `<p class="mut sm" style="margin:14px 0 0;font-weight:600">Semaine du ${dateTag(w)} au ${dateTag(add(w, 6))}</p>${ev.length ? ev.map(e => `<div class="row" style="border:0;padding:6px 0"><button class="chk ${hairDone(e.d) ? 'on' : ''}" data-a="hairDone" data-d="${e.d}" aria-label="Cocher ${H.types[e.t].n}"></button><div class="grow" data-a="hairOpen" data-d="${e.d}" data-v="${e.t}" style="cursor:pointer"><div class="t ${hairDone(e.d) ? 'done' : ''}"><i class="hdot h-${e.t}"></i>${H.types[e.t].n}</div><div class="mut sm">${H.types[e.t].s}</div></div><span class="tag">${fD(e.d, { weekday: 'short', day: 'numeric', month: 'short' })}</span></div>`).join('') : '<p class="sm" style="margin:4px 0 0">Pas de lavage : bonnet satin le soir.</p>'}`; }).join('')}</details>`;
  }).join('');
}
const sixCard = () => {
  if (S.chemin?.k && !sixData) loadSix();
  return `<button class="six0" data-a="goSix">${sixData ? sixData.goals.map(g => `<img src="${sixPic(g.id)}" alt="">`).join('') : ''}<b>Objectifs 6 mois</b><span>${sixData ? 'Encore ' + sixLeft() + ' jours ›' : 'Ouvrir ›'}</span></button>`;
};
M.chemin = () => {
  ui.ch = ui.ch || 'aff';
  const t = tabs('ch', [['aff', 'Affirmations'], ['pri', 'Prière'], ['cap', 'Garder le cap'], ['hd', 'Human Design'], ['gk', 'Gene Keys'], ['ciel', 'Mon ciel']]);
  const kv = (a, b) => `<div class="card"><h3>${esc(a)}</h3><p style="margin:6px 0 0">${esc(b)}</p></div>`;
  const note = '<p class="mut sm">' + esc((S.chemin || {}).birth || '') + '. Vérifié avec monhumandesign.fr (26 activations identiques). Une source d\'inspiration pour mieux te connaître, à prendre avec légèreté.</p>';
  let b = '';
  if (!S.chemin && ['cap', 'hd', 'gk', 'ciel'].includes(ui.ch)) return t + lockCard();
  if (ui.ch === 'aff') {
    const fams = [['pos', 'Positives'], ['spi', 'Spirituelles'], ['ciel', 'Ton ciel'], ['hd', 'Ton design']].filter(([f]) => GL.AFFIRM.some(a => a[1] === f));
    b = affirmCard(Math.floor(P(T()) / 864e5)) + (S.chemin ? '' : lockCard()) + fams.map(([f, l]) => `<details class="card"><summary><b>${l}</b> <span class="mut sm">${GL.AFFIRM.filter(a => a[1] === f).length}</span></summary>${GL.AFFIRM.filter(a => a[1] === f).map(a => `<p class="aff-l">${esc(a[0])}</p>`).join('')}</details>`).join('');
  } else if (ui.ch === 'pri') {
    b = prayView();
  } else if (ui.ch === 'cap') {
    b = `<div class="card" style="background:var(--rose)"><h3>Ta boussole</h3><p style="margin:6px 0 0"><b>Satisfaction</b> = tu es alignée. <b>Frustration ou colère</b> = tu as forcé. Juste un signal, jamais un échec.</p></div>` + GL.CAP.map(([h, L]) => `<div class="card"><h3>${esc(h)}</h3>${L.map(x => `<p class="cap-l">${esc(x)}</p>`).join('')}</div>`).join('');
  } else if (ui.ch === 'hd') {
    const H = GL.HD;
    b = `<div class="card" style="background:var(--choco);color:var(--bg)"><span class="sm" style="opacity:.75">Ton type</span><h2 style="color:var(--bg);margin:4px 0">${esc(H.type[0])}</h2><p style="margin:0">${esc(H.type[1])}</p></div>`
      + kv('Stratégie : ' + H.strategy[0], H.strategy[1]) + kv(H.authority[0], H.authority[1])
      + `<div class="grid2"><div class="card" style="margin:0"><span class="sm mut">Alignée</span><h3>${esc(H.signature[0])}</h3></div><div class="card" style="margin:0"><span class="sm mut">Signal d'alerte</span><h3>${esc(H.notself[0])}</h3></div></div>`
      + kv(H.profile[0], H.profile[1])
      + `<details class="card"><summary><b>Tes centres</b></summary><p class="sm mut" style="margin-top:10px">Définis : ton énergie fiable</p>${H.defined.map(([a, c]) => `<p class="cap-l"><b>${esc(a)}</b> : ${esc(c)}</p>`).join('')}<p class="sm mut" style="margin-top:10px">Ouverts : là où tu apprends des autres</p>${H.open.map(([a, c]) => `<p class="cap-l"><b>${esc(a)}</b> : ${esc(c)}</p>`).join('')}</details>`
      + `<details class="card"><summary><b>Tes canaux</b></summary>${H.channels.map(([a, c]) => `<p class="cap-l"><b>${esc(a)}</b> : ${esc(c)}</p>`).join('')}<p class="cap-l"><b>${esc(H.def[0])}</b> : ${esc(H.def[1])}</p><p class="cap-l"><b>${esc(H.cross[0])}</b> : ${esc(H.cross[1])}</p></details>`
      + (() => { const qc = (q, i) => { const k = 'hd' + i, an = (S.gk[k] || []).slice(-1)[0];
          return `<div class="card gk"><span class="tag">${esc(q[0])}</span><p style="margin:10px 0 2px;font-weight:600">${esc(q[1])}</p><p class="mut sm" style="margin:0;font-style:italic">Par exemple : ${esc(q[2])}</p>
          ${an ? `<div class="gk-a"><span class="sm mut">Ta réponse du ${fD(an.d, { day: 'numeric', month: 'long' })}</span><p style="margin:4px 0 0">${esc(an.t)}</p></div>` : ''}
          <button class="btn sm ${an ? 'ghost' : ''}" data-a="gkAns" data-i="${k}" style="margin-top:10px">${an ? 'Répondre à nouveau' : 'Répondre'}</button></div>`; };
        return `<h3 class="sec">Questions pour toi <span class="mut sm" style="font-weight:400">une par semaine</span></h3><p class="mut sm" style="margin:-4px 2px 10px">Pour vivre ton design au quotidien. Pas de bonne réponse : juste remarquer.</p>`
          + GL.HDQ.slice(0, 3).map(qc).join('') + `<details class="card"><summary><b>Plus de questions</b> <span class="mut sm">${GL.HDQ.length - 3}</span></summary>${GL.HDQ.slice(3).map((q, i) => qc(q, i + 3)).join('')}</details>`; })()
      + `<details class="card"><summary><b>Tes variables</b></summary>${H.vars.map(([a, v, c]) => `<p class="cap-l"><b>${esc(a)} : ${esc(v)}</b><br><span class="mut sm">${esc(c)}</span></p>`).join('')}</details>` + note;
  } else if (ui.ch === 'gk') {
    const card = (g, i) => { const an = (S.gk[i] || []).slice(-1)[0];
      return `<div class="card gk"><div class="row" style="align-items:baseline"><h3 style="margin:0">${esc(g[0])}</h3><span class="tag" style="margin-left:auto">Clé ${g[1]}</span></div>
      <p class="mut sm" style="margin:4px 0 0">${esc(g[5])}</p>
      <div class="gk-s"><div><span>Ombre</span><b>${esc(g[2])}</b></div><div><span>Don</span><b>${esc(g[3])}</b></div><div><span>Siddhi</span><b>${esc(g[4])}</b></div></div>
      <p style="margin:12px 0 2px;font-weight:600">${esc(g[6])}</p><p class="mut sm" style="margin:0;font-style:italic">Par exemple : ${esc(g[7])}</p>
      ${an ? `<div class="gk-a"><span class="sm mut">Ta réponse du ${fD(an.d, { day: 'numeric', month: 'long' })}</span><p style="margin:4px 0 0">${esc(an.t)}</p></div>` : ''}
      <button class="btn sm ${an ? 'ghost' : ''}" data-a="gkAns" data-i="${i}" style="margin-top:10px">${an ? 'Répondre à nouveau' : 'Répondre'}</button></div>`; };
    b = `<details class="card" ${S.gk.introSeen ? '' : 'open'}><summary><b>C'est quoi, les Gene Keys ?</b></summary>
      <p class="cap-l">Un chemin pour mieux te connaître, créé par Richard Rudd à partir du Human Design et du Yi King. Ce n'est ni un test ni une prédiction : c'est un outil de réflexion.</p>
      <p class="cap-l">Chaque clé parle d'un même thème à 3 niveaux :<br><b>Ombre</b> : ta réaction automatique quand tu es stressée ou fatiguée.<br><b>Don</b> : ce qui apparaît quand tu remarques l'ombre avec douceur, sans te juger.<br><b>Siddhi</b> : la version la plus lumineuse, comme un idéal.</p>
      <p class="cap-l"><b>Comment t'en servir :</b> choisis une clé par semaine, lis la question et réponds en 2 ou 3 phrases. Il n'y a pas de bonne réponse. Juste remarquer, c'est déjà le travail.</p></details>`
      + '<h3 class="sec">Séquence d\'activation <span class="mut sm" style="font-weight:400">ta mission</span></h3>' + GL.GK.slice(0, 4).map((g, i) => card(g, i)).join('')
      + `<details class="card"><summary><b>Séquence de Vénus</b> <span class="mut sm">relations et cœur</span></summary>${GL.GK.slice(4, 9).map((g, i) => card(g, i + 4)).join('')}</details>`
      + `<details class="card"><summary><b>Séquence de la Perle</b> <span class="mut sm">travail et abondance</span></summary>${GL.GK.slice(9).map((g, i) => card(g, i + 9)).join('')}</details>` + note;
  } else {
    b = `<div class="card">${GL.SKY.map(([p, s, d]) => `<div class="sky"><div class="row"><b>${esc(p)}</b><span class="tag" style="margin-left:auto">${esc(s)}</span></div><p class="mut sm" style="margin:4px 0 0">${esc(d)}</p></div>`).join('')}</div>` + note;
  }
  return t + b;
};
M.habits = () => {
  const t = T(), hs = habitsOn(), v = ui.hv;
  let body;
  if (v === 'day') body = `<div class="card">${hs.map(h => `<div class="row"><button class="chk ${hDone(t, h.id) ? 'on' : ''}" data-a="hab" data-id="${h.id}" data-d="${t}"></button><div class="grow"><div class="t">${esc(h.n)}</div><div class="mut sm">série souple : ${streak(h.id)} j · ce mois : ${monthCount(h.id)} j</div></div></div>`).join('')}</div>`;
  else if (v === 'week') { const w = mon(t), ds = [0, 1, 2, 3, 4, 5, 6].map(i => add(w, i)); body = `<div class="card"><div class="hg"><span></span>${ds.map(d => `<span class="mut sm" style="text-align:center">${fD(d, { weekday: 'narrow' })}</span>`).join('')}${hs.map(h => `<span>${esc(h.n)}</span>${ds.map(d => `<button class="c ${hDone(d, h.id) ? 'on' : ''}" data-a="hab" data-id="${h.id}" data-d="${d}" aria-label="${esc(h.n)} ${d}" ${d > t ? 'disabled style="opacity:.3"' : ''}></button>`).join('')}`).join('')}</div></div>`; }
  else {
    const m = mk(t), first = P(m + '-01'), n = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate(), off = (first.getDay() + 6) % 7;
    body = `<div class="card"><h3 data-cap>${first.toLocaleDateString('fr-FR', { month: 'long' })}</h3><div class="hm">${'<i style="background:none"></i>'.repeat(off)}${Array.from({ length: n }, (_, i) => { const d = m + '-' + pad(i + 1), c = hs.filter(h => hDone(d, h.id)).length, r = hs.length ? c / hs.length : 0; return `<i class="${r >= .8 ? 'l3' : r >= .5 ? 'l2' : r > 0 ? 'l1' : ''}">${i + 1}</i>`; }).join('')}</div></div>
    <div class="card"><h3>Jours réussis ce mois</h3>${hs.map(h => `<div class="row"><div class="grow">${esc(h.n)}</div><b>${monthCount(h.id)}</b></div>`).join('')}</div>`;
  }
  return `<p class="info">La série est « souple » : un jour manqué isolé ne la casse pas. Rater une journée, c'est humain ; on reprend simplement le lendemain.</p>
  ${tabs('hv', [['day', 'Jour'], ['week', 'Semaine'], ['month', 'Mois']])}${body}
  <div class="card"><h3>Mes habitudes</h3>${S.habits.map((h, i) => `<div class="row"><button class="chk ${h.on ? 'on' : ''}" data-a="habOn" data-i="${i}" aria-label="Active"></button><input value="${esc(h.n)}" data-c="habName" data-i="${i}" aria-label="Nom"></div>`).join('')}
  <form data-f="habNew" style="display:flex;gap:8px;margin-top:10px"><input name="n" placeholder="Nouvelle habitude" required><button class="btn">+</button></form></div>`;
};
function weekStats(w) {
  const e = add(w, 6), hs = habitsOn(), ds = [0, 1, 2, 3, 4, 5, 6].map(i => add(w, i)).filter(d => d <= T());
  const hp = pct(sum(ds.map(d => hs.filter(h => hDone(d, h.id)).length)), hs.length * ds.length);
  return { tasks: S.tasks.filter(t => t.done && t.doneAt >= w && t.doneAt <= e), ws: S.wlog.filter(x => x.date >= w && x.date <= e), focus: focusMin(w, e), hp, goals: S.weeks[w]?.goals || [], prot: ds.filter(d => proteinOf(d) >= S.profile.protein).length };
}
M.stats = () => {
  const t = T(), weeks = Array.from({ length: 8 }, (_, i) => add(mon(t), -7 * (7 - i))), cur = weekStats(mon(t));
  const ws = weeks.map(w => ({ w, s: weekStats(w) }));
  const mg = Object.values(S.months).flatMap(m => m.pro || []).filter(g => g.done).length + Object.values(S.weeks).flatMap(w => w.goals || []).filter(g => g.done && g.type === 'pro').length;
  return `<div class="grid2" style="margin-bottom:14px"><div class="stat"><b>${S.wlog.length}</b><span>séances réalisées</span></div><div class="stat"><b>${cur.tasks.length}</b><span>tâches faites cette semaine</span></div>
  <div class="stat"><b>${fmtMin(cur.focus)}</b><span>concentration cette semaine</span></div><div class="stat"><b>${cur.hp}%</b><span>habitudes respectées</span></div>
  <div class="stat"><b>${mg}</b><span>objectifs pro atteints</span></div><div class="stat"><b>${S.tasks.filter(x => x.done).length}</b><span>tâches faites au total</span></div></div>
  <div class="card"><h3>Habitudes respectées (%)</h3>${bars(ws.map(x => ({ l: dShort(x.w), v: x.s.hp, t: x.s.hp + '%' })))}</div>
  <div class="card"><h3>Tâches réalisées</h3>${bars(ws.map(x => ({ l: dShort(x.w), v: x.s.tasks.length })))}</div>
  <div class="card"><h3>Concentration (heures)</h3>${bars(ws.map(x => ({ l: dShort(x.w), v: x.s.focus, t: x.s.focus ? Math.round(x.s.focus / 6) / 10 : '' })))}</div>
  <div class="card"><h3>Séances de sport</h3>${bars(ws.map(x => ({ l: dShort(x.w), v: x.s.ws.length })))}<button class="btn sm ghost" data-a="goBodyProg">Voir mes charges</button></div>`;
};
M.journal = () => {
  const t = T(), j = S.journal[t] || {}, moods = ['Épuisée', 'Bof', 'Correcte', 'Bien', 'Rayonnante'];
  const past = Object.keys(S.journal).filter(d => d !== t).sort().reverse().slice(0, 30);
  return `<form data-f="journal" class="card"><h3 data-cap>${fD(t, { weekday: 'long', day: 'numeric', month: 'long' })}</h3>
  <label>Comment je me sens</label><div class="chips">${moods.map((m, i) => `<label class="chip ${+j.mood === i + 1 ? 'on' : ''}" style="margin:0;color:inherit"><input type="radio" name="mood" value="${i + 1}" ${+j.mood === i + 1 ? 'checked' : ''} hidden>${m}</label>`).join('')}</div>
  <label for="jw">Ma victoire du jour (même petite)</label><input id="jw" name="win" value="${esc(j.win || '')}">
  <label for="jg">Je suis reconnaissante pour…</label><input id="jg" name="grat" value="${esc(j.grat || '')}">
  <label for="jt">Libre</label><textarea id="jt" name="text">${esc(j.text || '')}</textarea>
  <div class="acts"><button class="btn">Enregistrer</button></div></form>
  ${past.length ? `<div class="sec"><h3>Pages précédentes</h3></div><div class="card">${past.map(d => { const x = S.journal[d]; return `<details class="row" style="display:block"><summary>${fD(d, { weekday: 'short', day: 'numeric', month: 'short' })}${x.mood ? ' · ' + moods[x.mood - 1] : ''}</summary>${x.win ? `<p class="sm"><b>Victoire :</b> ${esc(x.win)}</p>` : ''}${x.grat ? `<p class="sm"><b>Gratitude :</b> ${esc(x.grat)}</p>` : ''}${x.text ? `<p class="sm" style="white-space:pre-wrap">${esc(x.text)}</p>` : ''}</details>`; }).join('')}</div>` : ''}`;
};
M.goals = () => `${S.goals.map(g => { const d = g.steps.filter(s => s.done).length; return `<div class="card"><h3>${esc(g.title)} <button class="ib" data-a="goalEdit" data-id="${g.id}">${IC.dots}</button></h3><p class="mut sm">${esc(g.area)} · ${esc(g.horizon)}${g.why ? ' · ' + esc(g.why) : ''}</p>
  <div style="margin:8px 0">${bar(d, g.steps.length || 1, 'choco')}</div>${g.steps.map((s, i) => `<div class="row"><button class="chk ${s.done ? 'on' : ''}" data-a="stepChk" data-id="${g.id}" data-i="${i}"></button><div class="grow t ${s.done ? 'done' : ''}">${esc(s.t)}</div></div>`).join('')}</div>`; }).join('') || `<div class="card">${empty('Où veux-tu être dans 1 an ? Dans 5 ans ? Écris-le, puis découpe en étapes.')}</div>`}
  <button class="btn wide" data-a="goalEdit">+ Nouvel objectif</button>`;
M.ideas = () => `<form data-f="idea" class="card"><textarea name="t" placeholder="Une idée, une inspiration, une offre, un contenu…" required style="min-height:70px"></textarea>
  <div style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;margin-top:8px"><select name="tag" aria-label="Catégorie">${opt(['Business', 'Contenu', 'Corps', 'Perso', 'Inspiration'].map(x => [x, x]))}</select><button class="btn">Noter</button></div></form>
  ${S.ideas.slice().reverse().map(i => `<div class="card"><div class="row" style="border:0;padding:0;align-items:flex-start"><div class="grow"><p style="white-space:pre-wrap;margin:0">${esc(i.t)}</p><p class="mut sm">${esc(i.tag)} · ${dateTag(i.date)}</p></div><button class="ib" data-a="ideaTask" data-id="${i.id}" title="En faire une tâche">→ tâche</button><button class="ib" data-a="ideaDel" data-id="${i.id}" aria-label="Supprimer">×</button></div></div>`).join('')}`;
M.budget = () => { ui.bt = ui.bt || 'plan'; return tabs('bt', [['plan', 'Mon plan du mois'], ['mois', 'Mes dépenses']]) + (ui.bt === 'plan' ? budPlan() : budMonth()); };
function budMonth() {
  const m = ui.bmonth, es = S.budget.filter(b => b.date.startsWith(m)), inn = sum(es.filter(b => b.type === 'in').map(b => b.amount)), out = sum(es.filter(b => b.type === 'out').map(b => b.amount));
  const cats = {}; es.filter(b => b.type === 'out').forEach(b => cats[b.cat] = (cats[b.cat] || 0) + +b.amount);
  const mx = Math.max(1, ...Object.values(cats));
  return `<div class="sec" style="margin-top:0"><button class="ib" data-a="bMonth" data-v="-1">‹</button><h3 data-cap>${P(m + '-01').toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</h3><button class="ib" data-a="bMonth" data-v="1">›</button></div>
  <div class="grid3" style="margin-bottom:14px"><div class="stat"><b>${eur(inn)}</b><span>entrées</span></div><div class="stat"><b>${eur(out)}</b><span>dépenses</span></div><div class="stat"><b>${eur(inn - out)}</b><span>reste</span></div></div>
  <div class="card"><h3>Budget dépenses</h3>${bar(out, S.profile.budgetTarget, out > S.profile.budgetTarget ? 'choco' : '')}<p class="mut sm">${eur(out)} sur ${eur(S.profile.budgetTarget)} prévus</p>
  ${Object.entries(cats).sort((a, b) => b[1] - a[1]).map(([c, v]) => `<div style="margin-top:10px"><div class="sm" style="display:flex;justify-content:space-between"><span>${esc(c)}</span><b>${eur(v)}</b></div><div class="bar"><i style="width:${v / mx * 100}%"></i></div></div>`).join('')}</div>
  <button class="btn wide" data-a="budNew">+ Entrée ou dépense</button>
  <div class="card" style="margin-top:14px">${es.slice().sort((a, b) => b.date.localeCompare(a.date)).map(b => `<div class="row"><div class="grow"><div class="t">${esc(b.label)}</div><div class="mut sm">${dateTag(b.date)} · ${esc(b.cat)}</div></div><b>${b.type === 'in' ? '+' : '−'}${eur(b.amount)}</b><button class="ib" data-a="budDel" data-id="${b.id}" aria-label="Supprimer">×</button></div>`).join('') || empty('Aucun mouvement ce mois-ci.')}</div>`;
}

/* ===== Plan du mois : enveloppes ===== */
const ENV_DEF = [['fixe', 'Charges fixes', '#4a2c22', ['Logement', 'Transport', 'Abonnements']], ['courses', 'Courses & maison', '#c98b6b', ['Courses']], ['voyage', 'Voyage', '#e294aa', ['Voyage']], ['loisirs', 'Loisirs & sorties', '#e8b04a', ['Sorties']], ['care', 'Self-care & sport', '#9b86c9', ['Beauté & self-care', 'Sport & santé']], ['shop', 'Shopping', '#6f9fc4', ['Shopping']], ['epargne', 'Épargne de sécurité', '#7fa37a', ['Épargne']]];
const ENV_COLORS = ['#d97b6c', '#5fa8a0', '#b5838d', '#8d99ae', '#c2a878'];
function envs() { if (!S.profile.envs) S.profile.envs = ENV_DEF.map(([id, n, c, cats]) => ({ id, n, c, cats, amt: 0 })); const e = S.profile.envs.find(x => x.id === 'voyage'); if (e) e.amt = +S.profile.tripMonth || 0; return S.profile.envs; }
const monthsUntil = d => { const a = P(T()), b = P(d); return Math.max(1, (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth()); };
function tripSuggest() { const L = S.trips.filter(t => t.end >= T()).map(t => { const rest = Math.max(0, tBud(t) - tSpent(t)), m = monthsUntil(t.start); return { t, rest, m, pm: rest / m }; }).filter(x => x.rest > 0); return { L, tot: sum(L.map(x => x.pm)) }; }
function envSpent(e, m) {
  let s = sum(S.budget.filter(b => b.type === 'out' && b.date.startsWith(m) && (e.cats || []).includes(b.cat)).map(b => +b.amount));
  if (e.id === 'voyage') for (const t of S.trips) { s += sum(t.exp.filter(x => x.d.startsWith(m)).map(x => x.eur)); for (const x of t.tickets || []) if (x.status !== 'est') s += sum(x.pay.filter(p => p.paid && p.d.startsWith(m)).map(p => p.amt)); }
  return s;
}
function budPlan() {
  const E = envs(), inc = +S.profile.income || 0, att = sum(E.map(e => +e.amt || 0)), free = inc - att, m = T().slice(0, 7), sg = tripSuggest();
  const segs = E.filter(e => +e.amt > 0).map(e => ({ l: e.n, v: +e.amt, t: eur(e.amt), c: e.c })).concat(free > 0 ? [{ l: 'Pas encore attribué', v: free, t: eur(free), c: 'var(--soft)' }] : []);
  const ep = E.find(e => e.id === 'epargne'), vo = E.find(e => e.id === 'voyage');
  return `<div class="card"><h3>Mon revenu du mois</h3><form data-f="income" class="row" style="gap:8px"><input name="inc" type="number" inputmode="decimal" min="0" value="${inc || ''}" placeholder="Ex : 1800 €" style="flex:1"><button class="btn sm">OK</button></form><p class="mut sm" style="margin:6px 0 0">Ce qui rentre en moyenne chaque mois. Tu peux le changer quand tu veux.</p></div>
  ${inc || att ? `<div class="card"><h3>Où va mon argent</h3>${donut(segs.length ? segs : [{ l: 'Rien d\'attribué', v: 1, c: 'var(--soft)' }], eur(att), inc ? 'sur ' + eur(inc) : 'attribués')}
  ${inc && free < 0 ? `<p class="sm" style="margin:10px 0 0;color:var(--rose2)">Tes enveloppes dépassent ton revenu de ${eur(-free)}. Pas de panique : baisse une enveloppe, ou étale un voyage sur plus de mois.</p>` : inc && free > 0 ? `<p class="sm" style="margin:10px 0 0">Il te reste ${eur(free)} à attribuer. Une idée : l'épargne de sécurité, même 20 €.</p>` : inc ? '<p class="sm" style="margin:10px 0 0">Chaque euro a une mission ✓</p>' : ''}</div>` : ''}
  ${sg.tot ? `<div class="card" style="background:var(--rose)"><h3>Pour tes voyages</h3><p style="margin:0">D'après tes estimations, mets de côté environ <b>${eur(Math.ceil(sg.tot))} / mois</b>.</p>
    <div class="sm" style="margin-top:6px">${sg.L.map(x => `${esc(x.t.dest)} : ${eur(x.rest)} restants sur ${x.m} mois → ${eur(Math.ceil(x.pm))}/mois`).join('<br>')}</div>
    ${Math.ceil(sg.tot) !== Math.round(+vo.amt) ? `<button class="btn sm" data-a="useTripSug" data-v="${Math.ceil(sg.tot)}" style="margin-top:10px">Mettre ${eur(Math.ceil(sg.tot))} dans l'enveloppe Voyage</button>` : '<p class="sm" style="margin:8px 0 0">Ton enveloppe Voyage suit déjà cette suggestion ✓</p>'}</div>` : ''}
  <form data-f="envs" class="card"><h3>Mes enveloppes par mois</h3>${E.map(e => `<div class="bud-row"><label for="env_${e.id}" style="display:flex;align-items:center;gap:8px"><i style="width:12px;height:12px;border-radius:50%;background:${e.c};display:inline-block"></i>${esc(e.n)}</label><input id="env_${e.id}" name="${e.id}" type="number" inputmode="decimal" min="0" value="${+e.amt || ''}" placeholder="0 €"></div>`).join('')}
    <div class="acts" style="margin-top:10px"><button type="button" class="btn ghost sm" data-a="envNew">+ Enveloppe</button><button class="btn">Enregistrer</button></div></form>
  <div class="card"><h3 data-cap>${fD(m + '-01', { month: 'long' })} : où j'en suis</h3>${E.filter(e => +e.amt > 0 || envSpent(e, m)).map(e => { const s = envSpent(e, m), a = +e.amt || 0, over = a && s > a; return `<div style="margin-top:12px"><div class="sm" style="display:flex;justify-content:space-between;gap:8px"><span style="display:flex;align-items:center;gap:6px"><i style="width:10px;height:10px;border-radius:50%;background:${e.c};display:inline-block"></i>${esc(e.n)}</span><b style="${over ? 'color:var(--rose2)' : ''}">${eur(s)} / ${eur(a)}</b></div><div class="bar"><i style="width:${Math.min(100, a ? s / a * 100 : 100)}%;background:${e.c}"></i></div></div>`; }).join('') || '<p class="mut sm">Remplis tes enveloppes pour suivre ton mois.</p>'}
  <p class="mut sm" style="margin-top:10px">Les dépenses viennent de l'onglet « Mes dépenses » et, pour Voyage, de tes dépenses sur place et des échéances cochées.</p></div>
  ${(+ep.amt || +vo.amt) ? `<div class="card"><h3>Dans 12 mois</h3><div class="grid2">${+ep.amt ? `<div><h2 style="margin:0">${eur(ep.amt * 12)}</h2><span class="sm">d'épargne de sécurité</span></div>` : ''}${+vo.amt ? `<div><h2 style="margin:0">${eur(vo.amt * 12)}</h2><span class="sm">pour voyager</span></div>` : ''}</div><p class="mut sm" style="margin:8px 0 0">Si tu gardes ce rythme chaque mois.</p></div>` : ''}`;
}
F.income = f => { S.profile.income = +f.inc || 0; save('profile'); toast('Revenu noté'); };
F.envs = f => { for (const e of envs()) e.amt = +f[e.id] || 0; S.profile.tripMonth = +(f.voyage || 0); save('profile'); toast('Enveloppes enregistrées'); };
F.envAdd = f => { const E = envs(); E.push({ id: 'e' + uid(), n: f.n.trim(), c: ENV_COLORS[E.length % ENV_COLORS.length], cats: [f.n.trim()], amt: +f.amt || 0 }); save('profile'); toast('Enveloppe ajoutée'); };

M.care = () => `<div class="card" style="background:var(--rose)"><h3>Un moment pour toi</h3><p id="careIdea" class="quote">${esc(ui.care || 'Laisse l\'app choisir un rituel pour aujourd\'hui.')}</p><div class="acts"><button class="btn" data-a="careRand">Choisis pour moi</button>${ui.care ? '<button class="btn ghost" data-a="careDone">Fait</button>' : ''}</div></div>
  <div class="card"><h3>Mes rituels</h3>${S.selfcare.map((s, i) => `<div class="row"><div class="grow">${esc(s)}</div><button class="ib" data-a="careDel" data-i="${i}" aria-label="Retirer">×</button></div>`).join('')}
  <form data-f="careAdd" style="display:flex;gap:8px;margin-top:10px"><input name="n" placeholder="Ajouter un rituel" required><button class="btn">+</button></form></div>`;
M.vision = () => `<p class="mut">Les mots et images de la femme que tu deviens. Les images restent sur cet appareil.</p>
  <div class="vis" style="margin:12px 0">${S.vision.map(v => `<div class="v" ${v.img ? `data-img="${esc(v.img)}"` : ''} data-a="visOpen" data-id="${v.id}" style="cursor:pointer">${esc(v.t)}</div>`).join('')}</div>
  <button class="btn wide" data-a="visNew">+ Ajouter au tableau</button>`;
M.notif = () => {
  const perm = 'Notification' in window ? Notification.permission : 'indisponible';
  const inClaude = !!window.claude?.use;
  return `<div class="card"><h3>1. Rappels dans l'app</h3><p class="sm"><b>Actif.</b> À chaque ouverture, le bandeau « Petits rappels » vérifie : journée non organisée, sport non planifié, repas non renseignés, priorité pas commencée, rendez-vous proche, tâches qui ont glissé. Ils ne s'affichent que quand l'app est ouverte.</p></div>
  <div class="card"><h3>2. Notifications pendant que l'app est ouverte</h3><p class="sm">Rendez-vous (avec ton délai de rappel), rappels horaires des tâches, fin de Pomodoro. Elles fonctionnent seulement si l'app est ouverte à l'écran.</p><p class="mut sm">État : ${perm === 'granted' ? 'autorisées' : perm === 'denied' ? 'refusées dans les réglages' : perm === 'indisponible' ? 'non disponibles dans cette vue' : 'pas encore demandées'}${inClaude ? ' · dans l\'app Claude, le navigateur intégré les bloque souvent : utilise la version installée (PWA).' : ''}</p>
  ${perm === 'default' ? '<button class="btn sm" data-a="notifAsk">Autoriser</button>' : ''}</div>
  <div class="card" style="background:var(--rose)"><h3>3. Vraies alertes, même app fermée</h3>
  <p class="sm"><b>Ce qui fonctionne dès aujourd'hui :</b> exporter tes rappels dans le Calendrier de l'iPhone. C'est lui qui t'enverra de vraies notifications, même téléphone verrouillé : organiser ta journée (${S.profile.remMorning}), noter ton déjeuner (${S.profile.remLunch}), tes séances (${S.profile.remSport}), tes compléments si tu l'actives (${S.profile.remSupp}), objectifs du lundi, bilan du dimanche (${S.profile.remSunday}), objectifs du 1er du mois, et tes rendez-vous à venir.</p>
  <button class="btn" data-a="ics">Télécharger mes rappels (.ics)</button>
  <p class="mut sm" style="margin-top:8px">Sur iPhone : ouvre le fichier, puis « Ajouter tout » dans un calendrier dédié « Glow Up ». Si tu changes tes horaires, supprime ce calendrier et réimporte.</p></div>
  <div class="card"><h3>4. Ouvrir l'app automatiquement</h3><p class="sm">App Raccourcis → Automatisation → Heure de la journée (ex. 8 h 30, tous les jours) → action « Ouvrir les URL » avec l'adresse de ton app → « Exécuter immédiatement ».</p></div>
  ${pushCard()}
  <form data-f="remTimes" class="card"><h3>Mes horaires de rappel</h3><div class="grid2">
  ${[['remMorning', 'Organiser ma journée'], ['remLunch', 'Noter mes repas'], ['remSport', 'Séance de sport'], ['remSupp', 'Compléments'], ['remSunday', 'Bilan du dimanche'], ['remPm', 'Prière du matin'], ['remPn', 'Prière du midi'], ['remPe', 'Prière du soir'], ['remMm', 'Méditation du matin'], ['remMe', 'Méditation du soir']].map(([n, l]) => `<div><label for="${n}">${l}</label><input type="time" id="${n}" name="${n}" value="${S.profile[n]}"></div>`).join('')}</div>
  <label style="display:flex;gap:10px;align-items:center;color:var(--ink)"><input type="checkbox" name="remSuppOn" ${S.profile.remSuppOn ? 'checked' : ''} style="width:auto"> Rappel compléments du soir</label><div class="acts"><button class="btn">Enregistrer</button></div></form>`;
};
function pushCard() {
  const ok = PUSH.supported(), rp = PUSH.repo, on = PUSH.on, at = +lsGet('glowos.planat');
  let body;
  if (!ok || !rp) body = `<p class="sm">Les vraies notifications push fonctionnent dans la version installée depuis GitHub Pages (adresse en <b>…github.io</b>), pas dans l'aperçu Claude.</p>`;
  else if (!PUSH.standalone()) body = `<p class="sm"><b>Étape 0 :</b> ajoute l'app à ton écran d'accueil (Safari → Partager → « Sur l'écran d'accueil »), puis ouvre-la depuis son icône. Sur iPhone, les notifications push n'existent que pour les apps installées (iOS 16.4 ou plus récent).</p>`;
  else body = `${PUSH.token ? `<p class="sm"><b>1. Jeton GitHub</b> : enregistré sur cet appareil. <button class="btn sm ghost" data-a="patDel">Retirer</button></p>` :
    `<form data-f="pat"><p class="sm"><b>1. Jeton GitHub</b> — il permet à l'app de déposer ton plan de rappels chiffré dans ton dépôt. Crée-le sur github.com → Settings → Developer settings → Fine-grained tokens : accès au seul dépôt <b>${esc(rp.repo)}</b>, permissions « Contents : Read and write » et « Actions : Read and write ».</p>
    <label for="pat">Colle ton jeton (il reste sur ce téléphone)</label><input id="pat" name="pat" type="password" autocomplete="off" required><div class="acts"><button class="btn">Enregistrer le jeton</button></div></form>`}
    <p class="sm" style="margin-top:12px"><b>2. Notifications</b> : ${on ? 'actives sur cet appareil.' : 'pas encore activées.'}</p>
    ${on ? `<p class="mut sm">${at ? 'Plan envoyé le ' + new Date(at).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + ' · ' + (lsGet('glowos.plann') || 0) + ' rappels programmés sur 8 jours.' : 'Plan pas encore envoyé.'}</p>` : ''}
    ${PUSH.err ? `<p class="info">${esc(PUSH.err)}</p>` : ''}
    <div class="acts">${on ? `<button class="btn" data-a="pushTest">Notification test</button><button class="btn ghost" data-a="pushSync">Renvoyer le plan</button><button class="btn ghost" data-a="pushOff">Désactiver</button>` : `<button class="btn" data-a="pushOn" ${PUSH.token ? '' : 'disabled style="opacity:.4"'}>Activer les notifications push</button>`}</div>`;
  return `<div class="card" style="background:var(--soft)"><h3>5. Notifications push, app fermée</h3>
  <p class="sm">Envoyées par GitHub Actions même quand l'app est fermée : journée pas organisée, repas pas notés, séance prévue, priorité pas commencée, rendez-vous, rappels de tâches, « tu peux encore sauver ta journée », bilans et objectifs. Ton plan est chiffré avant d'être déposé : personne ne peut le lire, même sur un dépôt public.</p>
  <p class="mut sm">Limite honnête : GitHub lance l'envoi toutes les ~10 minutes, parfois avec 5 à 20 min de retard aux heures chargées. Pour un rendez-vous à la minute près, garde aussi l'export Calendrier. Le plan se met à jour quand tu utilises l'app : ouvre-la au moins une fois tous les 7 jours.</p>${body}</div>`;
}
function syncCard() {
  const head = `<div class="card" style="background:var(--soft)"><h3>Synchro PC ⇄ téléphone</h3>`;
  if (!GSYNC.available()) return head + `<p class="sm">La synchro fonctionne dans la version GitHub Pages (adresse en <b>…github.io</b>), sur le PC comme sur le téléphone, pas dans l'aperçu Claude.</p></div>`;
  const back = lsGet('glowos.beforesync') ? `<button class="btn sm ghost" data-a="syncRestore">Revenir à avant la 1re synchro</button>` : '';
  if (!PUSH.token) return head + `<p class="sm">Tes données passent par ton dépôt GitHub, <b>chiffrées</b> sur l'appareil : personne d'autre ne peut les lire. Il faut le même jeton GitHub sur chaque appareil (celui des notifications convient : « Contents : Read and write » sur le dépôt <b>${esc(PUSH.repo.repo)}</b>).</p>
    <form data-f="pat"><label for="spat">Colle ton jeton GitHub (il reste sur cet appareil)</label><input id="spat" name="pat" type="password" autocomplete="off" required><div class="acts"><button class="btn">Enregistrer le jeton</button></div></form></div>`;
  if (!GSYNC.on) return head + `<p class="sm">Choisis une <b>phrase secrète</b> et tape <b>la même</b> sur ton PC et sur ton téléphone. Elle chiffre tes données et ne quitte jamais tes appareils.</p>
    <p class="mut sm">Garde-la précieusement (gestionnaire de mots de passe, note) : sans elle, la copie synchronisée est illisible. Les données déjà sur tes appareils, elles, restent.</p>
    <form data-f="syncOn"><label for="spw">Phrase secrète (8 caractères minimum)</label><input id="spw" name="pw" type="password" autocomplete="new-password" minlength="8" required>
    <label for="spw2">Retape-la</label><input id="spw2" name="pw2" type="password" autocomplete="new-password" minlength="8" required>
    <div class="acts"><button class="btn">Activer la synchro</button></div></form>${back ? `<div class="acts">${back}</div>` : ''}</div>`;
  return head + `<p class="sm"><b id="syncSt">${esc(GSYNC.status())}</b></p>
  <p class="mut sm">Automatique : à l'ouverture, quelques secondes après chaque modification et toutes les 2 minutes. Si les deux appareils ont modifié la même rubrique, les éléments sont fusionnés. Les photos restent sur l'appareil où tu les as ajoutées.</p>
  <div class="acts"><button class="btn sm" data-a="syncNow">Synchroniser maintenant</button><button class="btn sm ghost" data-a="syncOff">Désactiver ici</button>${back}</div></div>`;
}
M.settings = () => {
  const p = S.profile, st = { ok: 'Synchronisé avec ton compte Claude (privé)', loading: 'Synchronisation…', error: 'Synchro en pause — tes données restent sur cet appareil', local: 'Enregistré sur cet appareil' }[SYNC.state];
  return `<div class="card"><h3>Sauvegarde</h3><p class="sm"><b>${st}</b>${SYNC.last ? ' · ' + new Date(SYNC.last).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : ''}</p>${LOCAL_OK ? '' : '<p class="sm"><b>Attention :</b> l\'appareil refuse l\'enregistrement local. Exporte une sauvegarde.</p>'}
  <p class="mut sm">Pense à exporter une sauvegarde de temps en temps.</p><div class="acts"><button class="btn sm" data-a="export">Exporter (fichier)</button><button class="btn sm ghost" data-a="exportCopy">Copier</button><button class="btn sm ghost" data-a="importOpen">Importer</button></div></div>
  ${syncCard()}
  <form data-f="settings" class="card"><h3>Mon profil & mes cibles</h3>
  <label for="sn">Prénom</label><input id="sn" name="name" value="${esc(p.name)}">
  <div class="grid2"><div><label for="sp">Protéines / jour (g)</label><input id="sp" name="protein" type="number" inputmode="numeric" value="${p.protein}"></div><div><label for="sw">Eau / jour (verres)</label><input id="sw" name="water" type="number" inputmode="numeric" value="${p.water}"></div>
  <div><label for="sca">Objectif CA / mois (€)</label><input id="sca" name="caTarget" type="number" inputmode="numeric" value="${p.caTarget}"></div><div><label for="sb">Budget dépenses / mois (€)</label><input id="sb" name="budgetTarget" type="number" inputmode="numeric" value="${p.budgetTarget}"></div>
  <div><label for="sh">Taille (cm)</label><input id="sh" name="height" type="number" value="${p.height}"></div><div><label for="sr">Repos entre séries (s)</label><input id="sr" name="rest" type="number" value="${p.rest}"></div>
  <div><label for="sf">Pomodoro travail (min)</label><input id="sf" name="work" type="number" value="${p.work}"></div><div><label for="sbr">Pause (min)</label><input id="sbr" name="brk" type="number" value="${p.brk}"></div></div>
  <label style="display:flex;gap:10px;align-items:center;color:var(--ink)"><input type="checkbox" name="showWeight" ${p.showWeight ? 'checked' : ''} style="width:auto"> Afficher le poids dans mes mesures</label>
  <div class="acts"><button class="btn">Enregistrer</button></div></form>
  <div class="card"><h3>Repartir de zéro</h3><p class="mut sm">Efface toutes les données de l'app.</p><button class="btn sm ghost" data-a="resetAsk">Tout effacer…</button></div>`;
};

/* ================= FEUILLES (formulaires) ================= */
function taskForm(t = {}) {
  sheet(`<h2>${t.id ? 'Modifier la tâche' : 'Nouvelle tâche'}</h2><form data-f="task"><input type="hidden" name="id" value="${t.id || ''}"><input type="hidden" name="parent" value="${t.parent || ''}">
  <label for="tt">Quoi ?</label><input id="tt" name="title" value="${esc(t.title || '')}" required>
  <div class="grid2"><div><label for="tc">Catégorie</label><select id="tc" name="cat">${opt(Object.entries(CATN), t.cat || 'pro')}</select></div><div><label for="tp">Projet</label><select id="tp" name="proj">${opt([['', '—'], ...S.projects.map(p => [p.id, p.name])], t.proj)}</select></div>
  <div><label for="td">Échéance</label><input id="td" type="date" name="due" value="${t.due || ''}"></div><div><label for="th">Heure</label><input id="th" type="time" name="time" value="${t.time || ''}"></div>
  <div><label for="tr">Rappel à</label><input id="tr" type="time" name="rem" value="${t.rem || ''}"></div><div><label for="te">Durée estimée (min)</label><input id="te" type="number" inputmode="numeric" name="est" value="${t.est || ''}"></div></div>
  <div class="chips" style="margin-top:14px"><label class="chip ${t.imp ? 'on' : ''}" style="margin:0;color:inherit"><input type="checkbox" name="imp" ${t.imp ? 'checked' : ''}> Important</label><label class="chip ${t.urg ? 'on' : ''}" style="margin:0;color:inherit"><input type="checkbox" name="urg" ${t.urg ? 'checked' : ''}> Urgent</label></div>
  <label for="tn">Note</label><textarea id="tn" name="note" style="min-height:60px">${esc(t.note || '')}</textarea>
  <div class="acts"><button type="button" class="btn ghost" data-a="closeSheet">Annuler</button><button class="btn">Enregistrer</button></div></form>`);
}
F.task = f => {
  const t = f.id ? task(f.id) : { id: uid(), created: T(), done: false, moved: 0 };
  Object.assign(t, { title: f.title.trim(), cat: f.cat, proj: f.proj || null, due: f.due || null, time: f.time || null, rem: f.rem || null, est: +f.est || null, imp: !!f.imp, urg: !!f.urg, note: f.note, parent: f.parent || null });
  if (!f.id) S.tasks.push(t);
  save('tasks'); toast(f.id ? 'Tâche mise à jour' : 'Tâche ajoutée');
};
function eventForm(e = {}) {
  sheet(`<h2>${e.id ? 'Modifier' : 'Nouveau rendez-vous'}</h2><form data-f="event"><input type="hidden" name="id" value="${e.id || ''}">
  <label for="et">Intitulé</label><input id="et" name="title" value="${esc(e.title || '')}" required>
  <label for="ek">Type</label><select id="ek" name="kind">${opt([['rdv', 'Rendez-vous'], ['event', 'Événement'], ['sport', 'Sport']], e.kind || 'rdv')}</select>
  <div class="grid2"><div><label for="ed">Date</label><input id="ed" type="date" name="date" value="${e.date || ui.sel || T()}" required></div><div><label for="er">Rappel</label><select id="er" name="remind">${opt([['0', 'À l\'heure'], ['10', '10 min avant'], ['30', '30 min avant'], ['60', '1 h avant'], ['1440', 'La veille']], e.remind ?? 30)}</select></div>
  <div><label for="es">Début</label><input id="es" type="time" name="start" value="${e.start || ''}"></div><div><label for="ee">Fin</label><input id="ee" type="time" name="end" value="${e.end || ''}"></div></div>
  <label for="ep">Lieu / lien</label><input id="ep" name="place" value="${esc(e.place || '')}">
  <div class="acts"><button type="button" class="btn ghost" data-a="closeSheet">Annuler</button><button class="btn">Enregistrer</button></div></form>`);
}
F.event = f => {
  const e = f.id ? S.events.find(x => x.id === f.id) : { id: uid() };
  Object.assign(e, { title: f.title.trim(), kind: f.kind || 'rdv', date: f.date, start: f.start, end: f.end, place: f.place, remind: +f.remind });
  if (!f.id) S.events.push(e); save('events'); toast('Rendez-vous enregistré');
};
F.organize = f => {
  const d = T(), ids = [];
  [0, 1, 2].forEach(i => {
    const v = (f['p' + i] || '').trim(); if (!v) return;
    let t = openTasks().find(x => x.title === v);
    if (!t) { t = { id: uid(), title: v, cat: f['c' + i], created: d, done: false, moved: 0, imp: true }; S.tasks.push(t); }
    if (!t.due || t.due < d) t.due = d; t.imp = true; t.cat = f['c' + i] || t.cat; ids.push(t.id);
  });
  const light = !!f.light;
  setDay(d, { plan: f.plan, prios: ids, planned: true, energy: f.energy || '', light });
  save('tasks'); toast(light ? 'Journée allégée : on garde l\'essentiel.' : ['Fatiguée', 'Débordée'].includes(f.energy) ? 'Tu peux activer la journée allégée à tout moment, en haut de l\'écran.' : 'Ta journée est prête. Une chose à la fois.');
};
function weekSheet(w) {
  const g = S.weeks[w]?.goals || [];
  sheet(`<h2>Quels sont tes objectifs cette semaine ?</h2><p class="mut">Semaine du ${fD(w, { day: 'numeric', month: 'long' })}. Trois à cinq, réalistes.</p><form data-f="weekGoals"><input type="hidden" name="w" value="${w}">
  ${[0, 1, 2, 3, 4].map(i => `<div style="display:grid;grid-template-columns:minmax(0,1fr) 96px;gap:8px;margin-bottom:8px"><input name="g${i}" value="${esc(g[i]?.t || '')}" placeholder="Objectif ${i + 1}" aria-label="Objectif ${i + 1}"><select name="t${i}" aria-label="Type">${opt([['pro', 'Pro'], ['perso', 'Perso']], g[i]?.type || 'pro')}</select></div>`).join('')}
  <div class="acts"><button type="button" class="btn ghost" data-a="laterPrompt" data-v="week">Plus tard</button><button class="btn">Valider</button></div></form>`);
}
F.weekGoals = f => {
  const old = S.weeks[f.w]?.goals || [];
  const goals = [0, 1, 2, 3, 4].map(i => ({ t: (f['g' + i] || '').trim(), type: f['t' + i] })).filter(g => g.t).map(g => ({ id: old.find(o => o.t === g.t)?.id || uid(), done: old.find(o => o.t === g.t)?.done || false, ...g }));
  S.weeks[f.w] = { goals }; save('weeks'); toast('Objectifs de la semaine enregistrés'); nextPrompt();
};
function monthSheet(m) {
  const g = S.months[m] || { perso: [], pro: [] };
  sheet(`<h2>Quels sont tes objectifs ce mois-ci ?</h2><p class="mut">Un objectif par ligne.</p><form data-f="monthGoals"><input type="hidden" name="m" value="${m}">
  <label for="mp">Personnels (corps, santé, vie perso)</label><textarea id="mp" name="perso">${esc(g.perso.map(x => x.t).join('\n'))}</textarea>
  <label for="mo">Professionnels (clients, CA, projets)</label><textarea id="mo" name="pro">${esc(g.pro.map(x => x.t).join('\n'))}</textarea>
  <div class="acts"><button type="button" class="btn ghost" data-a="laterPrompt" data-v="month">Plus tard</button><button class="btn">Valider</button></div></form>`);
}
F.monthGoals = f => {
  const old = S.months[f.m] || { perso: [], pro: [] };
  const mkL = (txt, prev) => txt.split('\n').map(s => s.trim()).filter(Boolean).map(t => ({ id: prev.find(o => o.t === t)?.id || uid(), t, done: prev.find(o => o.t === t)?.done || false }));
  S.months[f.m] = { perso: mkL(f.perso, old.perso), pro: mkL(f.pro, old.pro) }; save('months'); toast('Objectifs du mois enregistrés'); nextPrompt();
};
function mealSheet(d, s) {
  const m = day(d).meals?.[s] || {}, sl = SLOTS.find(x => x[0] === s)[1];
  const sug = allRecipes().filter(r => r.slot.includes(s)).sort(() => Math.random() - .5).slice(0, 5);
  sheet(`<h2>${sl}</h2><p class="mut" data-cap>${fD(d, { weekday: 'long', day: 'numeric' })}</p>
  <div class="card" style="margin-top:12px">${sug.map(r => `<div class="row rec" data-a="mealSet" data-d="${d}" data-s="${s}" data-id="${r.id}" style="cursor:pointer"><div class="pp">${r.p}<small>g prot.</small></div><div class="grow"><div class="t">${esc(r.n)}</div><div class="mut sm">~${r.k} kcal · ${r.t} min${r.fe ? ' · riche en fer' : ''}</div></div></div>`).join('')}</div>
  <form data-f="meal"><input type="hidden" name="d" value="${d}"><input type="hidden" name="s" value="${s}">
  <label for="mr">Ou choisis dans toutes les recettes</label><select id="mr" name="r">${opt([['', '—'], ...allRecipes().map(r => [r.id, r.n])], m.r)}</select>
  <div style="display:grid;grid-template-columns:minmax(0,1fr) 90px;gap:8px"><div><label for="mt">Ou écris ce que tu manges</label><input id="mt" name="txt" value="${esc(m.r ? '' : m.txt || '')}" placeholder="Ex. restaurant, sandwich poulet"></div><div><label for="mpp">Prot. (g)</label><input id="mpp" name="p" type="number" inputmode="numeric" value="${m.r ? '' : m.p || ''}"></div></div>
  <div class="acts"><button type="button" class="btn ghost" data-a="mealClear" data-d="${d}" data-s="${s}">Vider</button><button class="btn">Enregistrer</button></div></form>`);
}
F.meal = f => { const x = day(f.d); setDay(f.d, { meals: { ...(x.meals || {}), [f.s]: { r: f.r || null, txt: f.r ? '' : f.txt, p: f.r ? 0 : +f.p || 0, ate: x.meals?.[f.s]?.ate || false } } }); };
function suggestDay() {
  const pick = s => { const l = allRecipes().filter(r => r.slot.includes(s)); return l[Math.floor(Math.random() * l.length)]; };
  let best = null;
  for (let i = 0; i < 80; i++) {
    const c = { b: pick('b'), l: pick('l'), s: pick('s'), d: pick('d') };
    if (new Set(Object.values(c).map(r => r.id)).size < 4) continue;
    const p = sum(Object.values(c).map(r => r.p)), fe = Object.values(c).some(r => r.fe);
    const score = Math.abs(S.profile.protein - p) - (fe ? 15 : 0);
    if (!best || score < best.score) best = { c, score, p };
  }
  return best;
}
function wteSheet() {
  const b = ui.wte;
  sheet(`<h2>Que manger aujourd'hui ?</h2><p class="mut">Une journée équilibrée qui vise ta cible de protéines, avec au moins un repas riche en fer.</p>
  <div class="card" style="margin-top:12px">${SLOTS.map(([s, l]) => { const r = b.c[s]; return `<div class="row rec"><div class="pp">${r.p}<small>g prot.</small></div><div class="grow"><div class="mut sm">${l}</div><div class="t">${esc(r.n)}</div><div class="mut sm">~${r.k} kcal${r.fe ? ' · riche en fer' : ''}</div></div><button class="ib" data-a="wteAlt" data-s="${s}" aria-label="Autre idée">↻</button></div>`; }).join('')}
  <p style="margin-top:10px"><b>Total : ~${sum(Object.values(b.c).map(r => r.p))} g de protéines</b> · ~${sum(Object.values(b.c).map(r => r.k))} kcal (approximatif)</p></div>
  <div class="acts"><button class="btn ghost" data-a="whatToEat">Tout changer</button><button class="btn" data-a="wteOk">C'est mon menu du jour</button></div>`);
}
function recSheet(r) {
  sheet(`<h2>${esc(r.n)}</h2><p class="mut">~${r.p} g de protéines · ~${r.k} kcal · ${r.t} min${r.fe ? ' · riche en fer' : ''} · valeurs approximatives</p>
  <div class="card" style="margin-top:12px"><h3>Ingrédients (1 portion)</h3>${r.i.map(([n, q, u]) => `<div class="row"><div class="grow">${esc(n)}</div><span class="mut sm">${q} ${esc(u)}</span></div>`).join('')}</div>
  <div class="card"><h3>Préparation</h3><p>${esc(r.s || '')}</p></div>
  <label>Ajouter à aujourd'hui</label><div class="chips">${SLOTS.map(([s, l]) => `<button class="chip" data-a="mealSet" data-d="${T()}" data-s="${s}" data-id="${r.id}">${l}</button>`).join('')}</div>
  <div class="acts"><button class="btn ghost" data-a="recShop" data-id="${r.id}">Ingrédients → courses</button>${r.mine ? `<button class="btn ghost" data-a="recDel" data-id="${r.id}">Supprimer</button>` : ''}</div>`);
}
function taskSheet(t0) {
  const id = t0.id;
  sheet(() => { const t = task(id); if (!t) return '<div class="empty">Tâche supprimée.</div>';
  const subs = S.tasks.filter(s => s.parent === t.id), pj = S.projects.find(p => p.id === t.proj);
  return `<h2>${esc(t.title)}</h2><p class="mut">${CATN[t.cat] || ''}${pj ? ' · ' + esc(pj.name) : ''}${t.due ? ' · ' + fD(t.due, { weekday: 'long', day: 'numeric', month: 'long' }) : ' · sans date'}${t.time ? ' à ' + t.time : ''}${t.est ? ' · ~' + t.est + ' min' : ''}</p>
  ${t.note ? `<p class="info" style="white-space:pre-wrap">${esc(t.note)}</p>` : ''}
  ${subs.length ? `<div class="card" style="margin-top:12px"><h3>Étapes</h3>${subs.map(s => taskRow(s, 1)).join('')}</div>` : ''}
  ${t.done ? '' : `<div class="card" style="margin-top:12px;background:var(--rose)"><h3>Elle te paraît trop grosse ?</h3><p class="sm">Découpe-la en étapes de 10 à 25 minutes, ou commence juste 10 minutes.</p><div class="acts"><button class="btn" data-a="split" data-id="${t.id}">Découper</button><button class="btn noir" data-a="focus10" data-id="${t.id}">10 min, go</button></div></div>
  <label>Reporter (sans culpabilité)</label><div class="chips"><button class="chip" data-a="later" data-id="${t.id}" data-v="1">Demain</button><button class="chip" data-a="later" data-id="${t.id}" data-v="2">Dans 2 jours</button><button class="chip" data-a="later" data-id="${t.id}" data-v="mon">Lundi prochain</button><button class="chip" data-a="moveStart" data-id="${t.id}">Choisir dans le calendrier</button><button class="chip" data-a="later" data-id="${t.id}" data-v="none">Sans date</button></div>`}
  <div class="acts"><button class="btn ghost" data-a="tEdit" data-id="${t.id}">Modifier</button>${t.done ? '' : `<button class="btn" data-a="focusGo" data-id="${t.id}">Pomodoro</button>`}</div>
  <div class="acts"><button class="btn ghost sm" data-a="subNew" data-id="${t.id}">+ Étape</button><button class="btn ghost sm" data-a="tDel" data-id="${t.id}" id="tdel">Supprimer</button></div>`; });
}
function splitSheet(t) {
  const g = { client: 'pro', pro: 'pro', admin: 'admin', facture: 'facture', perso: 'perso' }[t.cat] || 'pro';
  const steps = GL.SPLIT[g];
  sheet(`<h2>Découper en petites étapes</h2><p class="mut">« ${esc(t.title)} » devient une suite de petites victoires. Ajuste les étapes à ta situation.</p><form data-f="split"><input type="hidden" name="id" value="${t.id}">
  ${[...steps, ['', 15], ['', 15]].map(([s, m], i) => `<div style="display:grid;grid-template-columns:minmax(0,1fr) 84px;gap:8px;margin-top:8px"><input name="s${i}" value="${esc(s)}" placeholder="Étape ${i + 1}" aria-label="Étape ${i + 1}"><select name="m${i}" aria-label="Durée">${opt([10, 15, 20, 25].map(v => [v, v + ' min']), m)}</select></div>`).join('')}
  <div class="acts"><button type="button" class="btn ghost" data-a="closeSheet">Annuler</button><button class="btn">Créer les étapes</button></div></form>`);
}
F.split = f => {
  const t = task(f.id); let n = 0;
  for (let i = 0; i < 9; i++) { const s = (f['s' + i] || '').trim(); if (!s) continue; S.tasks.push({ id: uid(), title: s, cat: t.cat, parent: t.id, due: t.due || T(), est: +f['m' + i], done: false, created: T(), moved: 0, proj: t.proj }); n++; }
  save('tasks'); toast(n + ' étapes créées. Commence par la première, juste celle-là.');
};
function projSheet(p = {}) {
  const ts = p.id ? S.tasks.filter(t => t.proj === p.id && !t.parent) : [];
  sheet(`<h2>${p.id ? esc(p.name) : 'Nouveau projet'}</h2>${p.id ? `<div class="card" style="margin-top:12px"><h3>Tâches <button class="ib" data-a="newTask" data-proj="${p.id}">+</button></h3>${taskTree(ts) || '<div class="empty">Décompose ce projet en tâches.</div>'}</div>` : ''}
  <form data-f="proj"><input type="hidden" name="id" value="${p.id || ''}"><label for="pn">Nom du projet</label><input id="pn" name="name" value="${esc(p.name || '')}" required>
  <div class="grid2"><div><label for="pc">Client</label><input id="pc" name="client" value="${esc(p.client || '')}"></div><div><label for="pa">Montant (€)</label><input id="pa" name="amount" type="number" inputmode="numeric" value="${p.amount || ''}"></div>
  <div><label for="pd">Date de rendu</label><input id="pd" type="date" name="deadline" value="${p.deadline || ''}"></div><div><label for="ps">Statut</label><select id="ps" name="status">${opt([['todo', 'À démarrer'], ['doing', 'En cours'], ['wait', 'En attente client'], ['done', 'Terminé']], p.status || 'doing')}</select></div></div>
  <div class="acts">${p.id ? `<button type="button" class="btn ghost" data-a="projDel" data-id="${p.id}">Supprimer</button>` : ''}<button class="btn">Enregistrer</button></div></form>`);
}
F.proj = f => { const p = f.id ? S.projects.find(x => x.id === f.id) : { id: uid() }; Object.assign(p, { name: f.name, client: f.client, amount: +f.amount || 0, deadline: f.deadline, status: f.status }); if (!f.id) S.projects.push(p); save('projects'); };
function invSheet(i = {}) {
  sheet(`<h2>${i.id ? 'Facture' : 'Nouvelle facture'}</h2><form data-f="inv"><input type="hidden" name="id" value="${i.id || ''}">
  <div class="grid2"><div><label for="ic">Client</label><input id="ic" name="client" value="${esc(i.client || '')}" required></div><div><label for="ia">Montant (€)</label><input id="ia" name="amount" type="number" inputmode="decimal" step="0.01" value="${i.amount || ''}" required></div>
  <div><label for="id_">Date</label><input id="id_" type="date" name="date" value="${i.date || T()}"></div><div><label for="iu">Échéance</label><input id="iu" type="date" name="due" value="${i.due || add(T(), 30)}"></div></div>
  <label for="il">Objet</label><input id="il" name="label" value="${esc(i.label || '')}"><label for="is">Statut</label><select id="is" name="status">${opt([['draft', 'Brouillon'], ['sent', 'Envoyée'], ['paid', 'Payée']], i.status || 'sent')}</select>
  <div class="acts">${i.id ? `<button type="button" class="btn ghost" data-a="invDel" data-id="${i.id}">Supprimer</button>` : ''}<button class="btn">Enregistrer</button></div></form>`);
}
F.inv = f => { const i = f.id ? S.invoices.find(x => x.id === f.id) : { id: uid() }; if (f.status === 'paid' && i.status !== 'paid') i.paidAt = T(); Object.assign(i, { client: f.client, amount: +f.amount, date: f.date, due: f.due, label: f.label, status: f.status }); if (!f.id) S.invoices.push(i); save('invoices'); };
F.time = f => { S.worklog.push({ date: f.date, min: +f.min, label: f.label }); save('worklog'); toast('Temps ajouté'); };
F.exEdit = f => {
  const p = S.program[f.k], e = { n: f.n, s: +f.s || 3, r: f.r, rest: +f.rest || 60, alt: f.alt, note: f.note, ok: !!f.ok };
  if (f.i === '') p.ex.push(e); else p.ex[+f.i] = e; save('program');
};
F.meas = f => { const m = { date: f.date }; ['waist', 'hips', 'glutes', 'thigh', 'arm', 'weight'].forEach(x => { if (f[x]) m[x] = +f[x]; }); S.measures.push(m); save('measures'); toast('Mesures enregistrées'); };
F.journal = f => { S.journal[T()] = { mood: +f.mood || 0, win: f.win, grat: f.grat, text: f.text }; save('journal'); toast('Page du journal enregistrée'); };
F.goal = f => { const g = f.id ? S.goals.find(x => x.id === f.id) : { id: uid() }; const prev = g.steps || []; Object.assign(g, { title: f.title, area: f.area, horizon: f.horizon, why: f.why, steps: f.steps.split('\n').map(s => s.trim()).filter(Boolean).map(t => ({ t, done: prev.find(p => p.t === t)?.done || false })) }); if (!f.id) S.goals.push(g); save('goals'); };
F.idea = f => { S.ideas.push({ id: uid(), t: f.t, tag: f.tag, date: T() }); save('ideas'); toast('Idée notée'); };
F.bud = f => { S.budget.push({ id: uid(), date: f.date, label: f.label, amount: +f.amount, type: f.type, cat: f.cat }); save('budget'); };
F.careAdd = f => { S.selfcare.push(f.n); save('selfcare'); };
F.habNew = f => { S.habits.push({ id: uid(), n: f.n, on: true }); save('habits'); };
F.shopAdd = f => { S.groceries.push({ id: uid(), n: f.n, q: f.q, cat: f.cat, done: false, w: ui.shopW }); save('groceries'); };
F.pat = f => { PUSH.setToken(f.pat); toast('Jeton enregistré sur cet appareil.'); };
F.syncOn = f => {
  const pw = (f.pw || '').normalize('NFC');
  if (pw.length < 8) { toast('8 caractères minimum.'); return false; }
  if (pw !== (f.pw2 || '').normalize('NFC')) { toast('Les deux phrases ne sont pas identiques.'); return false; }
  GSYNC.setup(pw);
};
F.settings = f => { const p = S.profile; Object.assign(p, { name: f.name.trim(), protein: +f.protein || 130, water: +f.water || 8, caTarget: +f.caTarget || 0, budgetTarget: +f.budgetTarget || 0, height: +f.height || 176, rest: +f.rest || 90, work: +f.work || 25, brk: +f.brk || 5, showWeight: !!f.showWeight }); save('profile'); toast('Réglages enregistrés'); };
F.remTimes = f => { Object.assign(S.profile, { remMorning: f.remMorning, remLunch: f.remLunch, remSport: f.remSport, remSupp: f.remSupp, remSunday: f.remSunday, remPm: f.remPm, remPn: f.remPn, remPe: f.remPe, remMm: f.remMm, remMe: f.remMe, remSuppOn: !!f.remSuppOn }); save('profile'); toast('Horaires enregistrés. Réexporte le fichier .ics pour les appliquer au Calendrier.'); };
F.recNew = f => {
  const known = ingredients();
  const i = f.ing.split('\n').map(s => s.trim()).filter(Boolean).map(s => { const m = s.match(/^([\d.,]+)\s*(\S+)?\s+(.+)$/); const n = m ? m[3] : s; return [n, m ? +m[1].replace(',', '.') : 1, m ? m[2] || 'pc' : 'pc', known.get(n) || 'epicerie']; });
  S.myRecipes.push({ id: 'm' + uid(), n: f.n, slot: [f.slot], p: +f.p || 0, k: +f.k || 0, t: +f.t || 0, fe: f.fe ? 1 : 0, i, s: f.s, mine: 1 }); save('myRecipes'); toast('Recette ajoutée');
};
F.vis = f => {
  const v = { id: uid(), t: f.t }; S.vision.push(v); save('vision');
  const file = $('#visFile')?.files?.[0];
  if (file) shrink(file, 1200).then(b => IDB.put('v' + v.id, b)).then(() => { v.img = 'v' + v.id; save('vision'); R(); }).catch(() => toast('Image non enregistrée sur cet appareil'));
};
F.gkAns = f => { (S.gk[f.i] = S.gk[f.i] || []).push({ d: T(), t: f.t.trim() }); save('gk'); toast('Merci. C\'est noté dans ton chemin.'); };
const mergeVal = (cur, inc) => {
  if (Array.isArray(cur) && Array.isArray(inc)) { if (!cur.length) return inc; if (!inc.length) return cur; if (cur.every(x => x && x.id) && inc.every(x => x && x.id)) { const ids = new Set(cur.map(x => x.id)); return cur.concat(inc.filter(x => !ids.has(x.id))); } return cur; }
  if (cur && inc && typeof cur === 'object' && typeof inc === 'object' && !Array.isArray(cur)) { const o = { ...inc }; for (const k in cur) o[k] = k in inc ? mergeVal(cur[k], inc[k]) : cur[k]; return o; }
  return cur == null || cur === '' ? inc : cur;
};
F.import = f => {
  try {
    const d = JSON.parse(f.json); if (!d || typeof d !== 'object' || !d.profile) throw 0;
    const n = Date.now(), rep = !!f.replace, before = S.trips.length;
    try { localStorage.setItem(KEY + '.avant-import', JSON.stringify(S)); } catch (e) { }
    for (const m of MODS) if (d[m] !== undefined && m !== 'meta') { S[m] = rep ? d[m] : mergeVal(S[m], d[m]); S.meta.at[m] = n; }
    S.profile = { ...defaults().profile, ...S.profile }; save(...MODS);
    toast(rep ? 'Sauvegarde importée' : `Données ajoutées sans rien effacer${S.trips.length > before ? ` · ${S.trips.length - before} voyage${S.trips.length - before > 1 ? 's' : ''} récupéré${S.trips.length - before > 1 ? 's' : ''}` : ''}`);
  } catch (e) { toast('Ce texte n\'est pas une sauvegarde Glow Up OS valide.'); return false; }
};



/* ===================== VOYAGES ===================== */
const dd = (a, b) => Math.round((P(b) - P(a)) / 864e5);
const tripOf = id => S.trips.find(t => t.id === id);
/* Billets : les échéances cochées « payées » comptent comme dépenses de transport */
/* Dépenses prévues (billets, logement…) : t.tickets. status 'est' = estimation pas encore réservée. */
const tkCat = x => x.cat || 'transport';
const tkPaid = (t, cat) => sum((t.tickets || []).filter(x => x.status !== 'est' && (!cat || tkCat(x) === cat)).flatMap(x => x.pay.filter(p => p.paid).map(p => p.amt)));
const tItems = (t, cat) => sum((t.tickets || []).filter(x => !cat || tkCat(x) === cat).map(x => x.price));
const TK_KINDS = [['avion', 'Billet d\'avion', 'transport'], ['logement', 'Logement', 'logement'], ['trans', 'Transport sur place (train, voiture…)', 'transport'], ['act', 'Activité, excursion', 'act'], ['assur', 'Assurance, visa', 'autre'], ['shop', 'Shopping', 'shop'], ['autre', 'Autre', 'autre']];
const tSpent = (t, cat) => sum(t.exp.filter(e => !cat || e.cat === cat).map(e => e.eur)) + tkPaid(t, cat);
const eur2 = n => (+n || 0).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR', minimumFractionDigits: (+n || 0) % 1 ? 2 : 0, maximumFractionDigits: 2 });
function ticketsCard(t) {
  const K = t.tickets || [], tot = tItems(t), paid = tkPaid(t), est = sum(K.filter(x => x.status === 'est').map(x => x.price)), sp = tBudF(t);
  const nx = K.filter(x => x.status !== 'est').flatMap(x => x.pay.filter(p => !p.paid).map(p => ({ ...p, l: x.label }))).sort((a, b) => a.d.localeCompare(b.d))[0];
  const kindL = x => (TK_KINDS.find(z => z[0] === (x.kind || 'avion')) || TK_KINDS[0])[1];
  return `<div class="card" style="background:var(--rose)"><span class="sm">Besoin total estimé pour ce voyage</span><h2 style="margin:4px 0">${eur2(tot + sp)}</h2>
  <p class="sm" style="margin:0">Dépenses prévues ${eur2(tot)} + budget sur place ${eur2(sp)}${est ? ` · dont ${eur2(est)} pas encore réservés` : ''}</p></div>
  <div class="card"><h3>Dépenses prévues <button class="btn sm" data-a="tkNew" data-t="${t.id}">+ Ajouter</button></h3>
  ${K.length ? `<div class="grid2" style="margin-bottom:6px"><div><span class="sm mut">Total prévu</span><h3 style="margin:2px 0 0">${eur2(tot)}</h3></div><div><span class="sm mut">Reste à payer</span><h3 style="margin:2px 0 0">${eur2(tot - paid)}</h3></div></div>${bar(paid, tot)}
  ${nx ? `<p class="sm" style="margin:8px 0 0">Prochaine échéance : <b>${eur2(nx.amt)}</b> le ${fD(nx.d, { day: 'numeric', month: 'long' })} (${esc(nx.l)})</p>` : ''}
  ${K.map(x => `<div style="border-top:1px solid var(--line);margin-top:12px;padding-top:10px"><div class="row"><div class="grow"><b>${esc(x.label)}</b> ${x.status === 'est' ? '<span class="tag">Estimation</span>' : ''}<div class="sm mut">${[kindL(x), x.airline, x.flight ? fD(x.flight, { day: 'numeric', month: 'short' }) : '', eur2(x.price), x.n > 1 ? 'en ' + x.n + ' fois' : 'en 1 fois'].filter(Boolean).map(esc).join(' · ')}</div></div><button class="ib" data-a="tkEdit" data-t="${t.id}" data-id="${x.id}">${IC.dots}</button></div>
    ${x.pay.map((p, i) => `<div class="row" style="padding:4px 0">${x.status === 'est' ? '<span class="chk" style="opacity:.25;pointer-events:none"></span>' : `<button class="chk ${p.paid ? 'on' : ''}" data-a="tkPay" data-t="${t.id}" data-id="${x.id}" data-i="${i}" aria-label="Payé"></button>`}<div class="grow sm" style="${p.paid ? 'opacity:.6' : ''}">${x.n > 1 ? 'Échéance ' + (i + 1) + ' · ' : ''}${fD(p.d, { day: 'numeric', month: 'short', year: 'numeric' })}</div><b class="sm">${eur2(p.amt)}</b></div>`).join('')}</div>`).join('')}`
  : '<p class="mut sm" style="margin:0">Ajoute ce que tu paies à l\'avance : billets, logement, excursions, assurance… Pour chaque dépense : en une ou plusieurs fois, réservée ou juste estimée.</p>'}</div>`;
}
function tkSheet(t, x) {
  x = x || {};
  sheet(`<h2>${x.id ? 'Modifier la dépense' : 'Nouvelle dépense prévue'}</h2><form data-f="tk"><input type="hidden" name="t" value="${t.id}"><input type="hidden" name="id" value="${x.id || ''}">
  <label>Type</label><select name="kind">${TK_KINDS.map(([kd, l]) => `<option value="${kd}" ${(x.kind || 'avion') === kd ? 'selected' : ''}>${l}</option>`).join('')}</select>
  <label>Nom</label><input name="label" required value="${esc(x.label || '')}" placeholder="Ex : Paris → ${esc(t.dest)} aller-retour, Airbnb…">
  <div class="row" style="gap:8px"><div style="flex:1"><label>Prestataire</label><input name="airline" value="${esc(x.airline || '')}" placeholder="Facultatif"></div><div style="flex:1"><label>Date</label><input type="date" name="flight" value="${x.flight || t.start}"></div></div>
  <label>Prix total (€)</label><input name="price" type="number" inputmode="decimal" step="0.01" min="0" required value="${x.price || ''}">
  <div class="row" style="gap:8px"><div style="flex:1"><label>Paiement</label><select name="n">${[1, 2, 3, 4, 5, 6, 10, 12].map(n => `<option value="${n}" ${(x.n || 1) === n ? 'selected' : ''}>${n === 1 ? 'En 1 fois' : 'En ' + n + ' fois'}</option>`).join('')}</select></div><div style="flex:1"><label>1er paiement</label><input type="date" name="first" value="${x.first || T()}"></div></div>
  <label>Statut</label><select name="status"><option value="ok" ${x.status !== 'est' ? 'selected' : ''}>Réservé (je paie vraiment)</option><option value="est" ${x.status === 'est' ? 'selected' : ''}>Estimation (pas encore réservé)</option></select>
  <p class="mut sm">En plusieurs fois : une échéance par mois à partir du 1er paiement. Les estimations servent à simuler combien tu paierais chaque mois avant de réserver.</p>
  <div class="acts">${x.id ? `<button type="button" class="btn ghost" data-a="tkDel" data-t="${t.id}" data-id="${x.id}">Supprimer</button>` : ''}<button class="btn">${x.id ? 'Enregistrer' : 'Ajouter'}</button></div></form>`);
}
F.tk = f => {
  const t = tripOf(f.t); t.tickets = t.tickets || [];
  const price = Math.round((+f.price || 0) * 100) / 100, n = Math.max(1, +f.n || 1);
  let tk = f.id && t.tickets.find(x => x.id === f.id);
  const same = tk && tk.price === price && tk.n === n && tk.first === f.first;
  if (!tk) { tk = { id: uid() }; t.tickets.push(tk); }
  const kd = TK_KINDS.find(z => z[0] === f.kind) || TK_KINDS[0], wasEst = tk.status === 'est';
  Object.assign(tk, { kind: kd[0], cat: kd[2], status: f.status, label: f.label.trim(), airline: f.airline.trim(), flight: f.flight, price, n, first: f.first });
  if (!same) { const part = Math.floor(price / n * 100) / 100; tk.pay = Array.from({ length: n }, (_, i) => { const d = P(f.first); d.setMonth(d.getMonth() + i); return { d: k(d), amt: i === n - 1 ? Math.round((price - part * (n - 1)) * 100) / 100 : part, paid: n === 1 && f.status !== 'est' && f.first <= T() }; }); }
  else if (wasEst && f.status !== 'est' && n === 1 && f.first <= T()) tk.pay[0].paid = true;
  save('trips'); toast(f.status === 'est' ? 'Estimation enregistrée' : 'Dépense enregistrée');
};
const tBudF = t => sum(GL.TCATS.map(([c]) => +t.budget[c] || 0));
const tBud = t => tBudF(t) + tItems(t);
function tripDays(t) { const n = dd(t.start, t.end) + 1, now = T(); const left = now < t.start ? n : now > t.end ? 0 : dd(now, t.end) + 1; return { n, left, before: now < t.start ? dd(now, t.start) : 0, dayNo: now >= t.start && now <= t.end ? dd(t.start, now) + 1 : 0 }; }
V.voyage = () => { const t = ui.trip && tripOf(ui.trip); return t ? tripView(t) : tripList(); };

/* Récupérer des voyages depuis les copies de secours gardées sur l'appareil */
function tripBackups() {
  const found = [];
  for (let i = 0; i < localStorage.length; i++) { const key = localStorage.key(i); if (!/^glowos/.test(key) || key === KEY) continue;
    try { const d = JSON.parse(localStorage.getItem(key)); if (d && Array.isArray(d.trips)) for (const t of d.trips) if (t && t.id && t.dest && !S.trips.some(x => x.id === t.id) && !found.some(x => x.id === t.id)) found.push(t); } catch (e) { } }
  return found;
}
function tripList() {
  /* Seules les années qui ont des voyages apparaissent. Sans voyage : l'année à venir (dès décembre, on pense à la suivante). */
  const now = new Date(), cy = String(now.getFullYear() + (now.getMonth() === 11 ? 1 : 0));
  const yrs = [...new Set(S.trips.map(t => t.start.slice(0, 4)))].sort();
  if (!yrs.length) yrs.push(cy);
  const next = S.trips.filter(t => t.end >= T()).sort((a, b) => a.start.localeCompare(b.start))[0];
  if (!yrs.includes(ui.vy)) ui.vy = next ? next.start.slice(0, 4) : yrs[yrs.length - 1];
  const L = S.trips.filter(t => t.start.slice(0, 4) === ui.vy).sort((a, b) => a.start.localeCompare(b.start));
  const nb = sum(L.map(t => tripDays(t).n)), bud = sum(L.map(tBud)), sp = sum(L.map(t => tSpent(t)));
  return head('Mes voyages', 'Destination, budget, préparation et dépenses sur place.') + (yrs.length > 1 ? tabs('vy', yrs.map(y => [y, y])) : '')
    + `<div class="card" style="background:var(--rose)"><span class="sm">Mon année ${ui.vy}</span><div class="grid2" style="margin-top:8px"><div><h2 style="margin:0">${L.length}</h2><span class="sm">voyage${L.length > 1 ? 's' : ''} · ${nb} jour${nb > 1 ? 's' : ''}</span></div><div><h2 style="margin:0">${eur(sp)}</h2><span class="sm">dépensés${bud ? ' sur ' + eur(bud) + ' prévus' : ''}</span></div></div>${bud ? bar(sp, bud) : ''}</div>`
    + payPlanCard()
    + `<button class="btn ghost wide" data-a="goMore" data-v="budget" style="margin-bottom:10px">Voir mon budget & mes enveloppes</button>`
    + (() => { const bk = tripBackups(); return bk.length ? `<div class="card" style="background:var(--soft)"><h3>${bk.length} voyage${bk.length > 1 ? 's' : ''} retrouvé${bk.length > 1 ? 's' : ''}</h3><p class="sm" style="margin:4px 0 10px">Dans une copie de secours de ton téléphone : ${bk.map(t => esc(t.dest)).join(', ')}.</p><button class="btn sm" data-a="tripRecover">Remettre ${bk.length > 1 ? 'ces voyages' : 'ce voyage'}</button></div>` : ''; })()
    + `<button class="btn wide" data-a="tripNew" style="margin-bottom:14px">+ Nouveau voyage</button>`
    + (L.length ? L.map(t => { const D = tripDays(t), b = tBud(t), s = tSpent(t), past = t.end < T();
      return `<button class="card" data-a="tripOpen" data-id="${t.id}" style="width:100%;text-align:left;border:0;cursor:pointer;${past ? 'opacity:.6' : ''}"><div class="row"><h3 style="margin:0">${esc(t.dest)}</h3><span class="tag" style="margin-left:auto">${past ? 'Terminé' : D.dayNo ? 'Jour ' + D.dayNo + '/' + D.n : 'J-' + D.before}</span></div>
      <p class="mut sm" style="margin:4px 0 8px" data-cap>${fD(t.start, { day: 'numeric', month: 'long' })} → ${fD(t.end, { day: 'numeric', month: 'long' })} · ${D.n} jour${D.n > 1 ? 's' : ''}</p>${b ? `<span class="sm">${eur(s)} dépensés sur ${eur(b)}</span>${bar(s, b)}` : '<span class="sm mut">Budget à définir</span>'}</button>`; }).join('')
      : `<div class="card empty">Aucun voyage prévu en ${ui.vy}. Où as-tu envie d'aller ?</div>`)
    + `<details class="card"><summary><b>Conseils pour voyager malin</b></summary>${tipsHtml()}</details>`;
}


/* ===== Prière & méditation ===== */
function spiCard(d) {
  const sp = day(d).spi || {};
  return `<h2>Prière & méditation</h2><p class="mut sm">Coche quand c'est fait. Un moment manqué n'efface rien : tu reprends au suivant.</p>
  ${GL.SPI.map(([id, l]) => `<div class="row" style="padding:6px 0"><button class="chk ${sp[id] ? 'on' : ''}" data-a="spiTog" data-d="${d}" data-v="${id}" aria-label="${l}"></button><div class="grow">${l}</div></div>`).join('')}
  <button class="btn ghost wide" data-a="goPray" style="margin-top:10px">Quoi dire, comment méditer ›</button>`;
}
const prayTo = () => S.profile.prayTo ?? 'Mon Dieu, Univers';
const prayEnd = () => (GL.PRAY_TO.find(p => p[0] === prayTo()) || ['', 'Amen'])[1];
function prayText(mom) {
  const to = prayTo(), sal = to ? to + ', ' : '', g = (S.profile.grat || []).filter(Boolean), it = (S.profile.intent || '').trim();
  const gl = g.length ? 'Merci pour ' + g.join(', pour ') + '. ' : 'Merci pour ce que j\'ai déjà, même les petites choses. ';
  const mf = it ? `Je te remercie d'avance : ${it.replace(/\.$/, '')}, si c'est bon pour moi. ` : '';
  const T_ = {
    m: `${sal}merci pour ce nouveau jour et pour le souffle qui m'habite. ${gl}Aujourd'hui, je t'ouvre ma journée : guide mes pas, mes paroles et mes choix. ${mf}Donne-moi la force de faire ma part avec douceur, et je te confie le reste. ${prayEnd()}.`,
    n: `${sal}je m'arrête un instant au milieu de ma journée. Merci pour ce qui s'est déjà bien passé ce matin. Je dépose ici ce qui me pèse. Aide-moi à garder le calme, la patience et la joie cet après-midi. ${prayEnd()}.`,
    e: `${sal}merci pour cette journée, avec ses joies et ses difficultés. ${gl}Aide-moi à me pardonner ce que je n'ai pas fait au mieux, et à pardonner aux autres. Je te confie mes proches et mes projets. ${mf}Je m'endors en paix. ${prayEnd()}.`
  };
  let s = T_[mom]; if ((to || '').includes(',')) s = s.replace(/je t'ouvre/g, 'je vous ouvre').replace(/Je te /g, 'Je vous ').replace(/je te /g, 'je vous ').replace(/je t'/g, 'je vous '); return s[0].toUpperCase() + s.slice(1);
}
function prayView() {
  const d = T(), sp = day(d).spi || {}, wk = Array.from({ length: 7 }, (_, i) => add(d, i - 6)), to = prayTo(), g = S.profile.grat || ['', '', ''];
  const mom = ui.pmom || (new Date().getHours() < 11 ? 'm' : new Date().getHours() < 17 ? 'n' : 'e');
  return `<div class="card">${spiCard(d).replace(/<h2>.*?<\/h2>/, '<h3>Aujourd\'hui</h3>').replace(/<button class="btn ghost wide" data-a="goPray".*?<\/button>/, '')}
    <div class="spi-week">${wk.map(x => { const s = day(x).spi || {}, n = GL.SPI.filter(([id]) => s[id]).length; return `<div><i style="opacity:${n ? .25 + n * .15 : .12}"></i><span>${fD(x, { weekday: 'narrow' })}</span></div>`; }).join('')}</div><p class="mut sm" style="margin:4px 0 0">Tes 7 derniers jours : plus c'est foncé, plus tu as pris de moments pour toi.</p></div>
  <div class="card"><h3>À qui je m'adresse</h3><div class="chips">${GL.PRAY_TO.map(([p]) => `<button class="chip ${to === p ? 'on' : ''}" data-a="prayTo" data-v="${esc(p)}">${p === 'Mon Dieu, Univers' ? 'Dieu & l\'Univers' : p || 'Sans nom'}</button>`).join('')}</div><p class="mut sm" style="margin:8px 0 0">Choisis ce qui te ressemble. Ça change juste les mots de la prière proposée.</p></div>
  <form data-f="prayIn" class="card"><h3>Ma prière du moment</h3><p class="mut sm" style="margin:-4px 0 8px">Écris tes mercis et ton souhait : l'app compose une prière que tu peux lire telle quelle ou dire avec tes mots.</p>
    <label>Mes 3 mercis</label>${[0, 1, 2].map(i => `<input name="g${i}" value="${esc(g[i] || '')}" placeholder="${['ma santé', 'ma famille', 'ce nouveau projet'][i]}" style="margin-bottom:6px">`).join('')}
    <label>Ce que je souhaite manifester</label><input name="intent" value="${esc(S.profile.intent || '')}" placeholder="Ex : je voyage sereinement et j'ai tout l'argent nécessaire">
    <button class="btn sm" style="margin-top:8px">Composer ma prière</button></form>
  <div class="card" style="background:var(--rose)"><div class="tabs" style="margin:0 0 10px;padding:0">${[['m', 'Matin'], ['n', 'Midi'], ['e', 'Soir']].map(([k, l]) => `<button class="chip ${mom === k ? 'on' : ''}" data-a="sub" data-k="pmom" data-v="${k}">${l}</button>`).join('')}</div>
    <p class="aff-t" style="font-size:20px">${esc(prayText(mom))}</p>
    <button class="btn sm" data-a="spiTog" data-d="${d}" data-v="${{ m: 'pm', n: 'pn', e: 'pe' }[mom]}" ${sp[{ m: 'pm', n: 'pn', e: 'pe' }[mom]] ? 'disabled' : ''}>${sp[{ m: 'pm', n: 'pn', e: 'pe' }[mom]] ? 'Prière faite ✓' : 'J\'ai prié'}</button></div>
  <div class="card"><h3>Comment prier, en 4 étapes</h3>${GL.PRAY_STEPS.map(([h, t]) => `<p class="cap-l"><b>${h}</b><br>${esc(t)}</p>`).join('')}</div>
  <div class="card"><h3>Mes phrases à retenir</h3>${(S.profile.myAff || []).length ? (S.profile.myAff).map(x => `<p class="aff-l" style="font-size:17px;margin:8px 0">« ${esc(x)} »</p>`).join('') : '<p class="mut sm">Colle ici tes phrases de manifestation, une par ligne. Elles apparaîtront aussi sur ton écran d\'accueil, une fois sur deux.</p>'}
    <button class="btn sm ${(S.profile.myAff || []).length ? 'ghost' : ''}" data-a="myAffEdit" style="margin-top:8px">${(S.profile.myAff || []).length ? 'Modifier mes phrases' : 'Ajouter mes phrases'}</button></div>
  <details class="card"><summary><b>Manifester : comment formuler</b></summary>${GL.MANIF.map(([h, t]) => `<p class="cap-l"><b>${h}</b> : ${esc(t)}</p>`).join('')}<p class="sm mut" style="margin-top:12px">Exemples à reprendre :</p>${GL.MANIF_EX.map(x => `<p class="aff-l" style="font-size:17px;margin:8px 0">« ${esc(x)} »</p>`).join('')}</details>
  ${GL.MED.map(([h, du, L], i) => `<details class="card" ${i === (new Date().getHours() < 15 ? 0 : 1) ? 'open' : ''}><summary><b>${h}</b> <span class="mut sm">${du}</span></summary><ol class="med-l">${L.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
    <div class="breath"><i></i><span>Inspire… expire…</span></div>
    <div class="chips" style="margin-top:10px">${[3, 5, 10].map(m => `<button class="chip" data-a="medGo" data-v="${m}" data-k="${i ? 'me' : 'mm'}">${m} min</button>`).join('')}</div><p id="medT${i}" class="sm" style="margin:8px 0 0"></p></details>`).join('')}
  <form data-f="spiRem" class="card"><h3>Mes rappels</h3><label class="row" style="gap:8px;margin:0 0 8px"><input type="checkbox" name="on" ${S.profile.remSpiOn !== false ? 'checked' : ''} style="width:auto"> Recevoir une notification à chaque moment</label>
    <div class="grid2">${GL.SPI.map(([id, l]) => { const n = 'rem' + id[0].toUpperCase() + id[1]; return `<div><label for="${n}2">${l}</label><input type="time" id="${n}2" name="${n}" value="${S.profile[n] || ''}"></div>`; }).join('')}</div>
    <p class="mut sm" style="margin:8px 0 0">Pas de rappel pour un moment déjà coché. Il faut avoir activé les notifications dans Plus › Rappels.</p><button class="btn sm" style="margin-top:8px">Enregistrer</button></form>`;
}
F.spiRem = f => { S.profile.remSpiOn = !!f.on; for (const k of ['remPm', 'remPn', 'remPe', 'remMm', 'remMe']) if (f[k]) S.profile[k] = f[k]; save('profile'); toast('Rappels enregistrés'); };
F.myAff = f => { S.profile.myAff = f.t.split('\n').map(x => x.trim().replace(/^[-•*\d.)\s]+/, '').replace(/^«\s*|\s*»$/g, '')).filter(Boolean); save('profile'); toast('Tes phrases sont enregistrées'); };
F.prayIn = f => { S.profile.grat = [f.g0, f.g1, f.g2].map(x => (x || '').trim()); S.profile.intent = (f.intent || '').trim(); save('profile'); toast('Ta prière est prête'); };
/* ===== Idées & liens d'un voyage ===== */
const IDEA_T = [['heb', 'Hébergement', '🛏'], ['act', 'Activité', '🎟'], ['lieu', 'Lieu à voir', '📍'], ['resto', 'Resto, café', '🍽'], ['trans', 'Transport', '🚆'], ['autre', 'Autre', '✦']];
const IDEA_S = [['idee', 'Idée'], ['fav', 'Coup de cœur'], ['ok', 'Choisi']];
const domainOf = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
const safeUrl = u => { u = (u || '').trim(); if (!u) return ''; if (!/^https?:\/\//i.test(u)) u = 'https://' + u; try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : ''; } catch (e) { return ''; } };
function ideasView(t) {
  const I = t.ideas || [], fl = ui.ifl || 'all', L = I.filter(x => fl === 'all' || x.type === fl).sort((a, b) => IDEA_S.findIndex(s => s[0] === b.st) - IDEA_S.findIndex(s => s[0] === a.st));
  const used = IDEA_T.filter(([k]) => I.some(x => x.type === k));
  return `<button class="btn wide" data-a="ideaNew" data-t="${t.id}" style="margin-bottom:12px">+ Ajouter une idée ou un lien</button>
  ${used.length > 1 ? `<div class="tabs">${[['all', 'Tout'], ...used.map(([k, l]) => [k, l])].map(([k, l]) => `<button class="chip ${fl === k ? 'on' : ''}" data-a="sub" data-k="ifl" data-v="${k}">${l}</button>`).join('')}</div>` : ''}
  ${L.length ? L.map(x => { const ty = IDEA_T.find(z => z[0] === x.type) || IDEA_T[5], st = IDEA_S.find(s => s[0] === x.st) || IDEA_S[0];
    return `<div class="card idea"><div class="row" style="align-items:flex-start"><span style="font-size:20px;line-height:1">${ty[2]}</span><div class="grow"><b>${esc(x.title)}</b><div class="sm mut">${ty[1]}${x.price ? ' · ' + eur2(x.price) : ''}${x.url ? ' · ' + esc(domainOf(x.url)) : ''}</div></div><button class="ib" data-a="ideaEdit" data-t="${t.id}" data-id="${x.id}">${IC.dots}</button></div>
    ${x.note ? `<p class="sm" style="margin:8px 0 0">${esc(x.note)}</p>` : ''}
    <div class="chips" style="margin-top:10px">${x.url ? `<a class="btn sm" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">Ouvrir le lien ↗</a>` : ''}
    ${IDEA_S.map(([k, l]) => `<button class="chip ${x.st === k || (!x.st && k === 'idee') ? 'on' : ''}" data-a="ideaSt" data-t="${t.id}" data-id="${x.id}" data-v="${k}">${k === 'fav' ? '♥ ' : k === 'ok' ? '✓ ' : ''}${l}</button>`).join('')}
    ${x.price && !x.inBud ? `<button class="chip" data-a="ideaBud" data-t="${t.id}" data-id="${x.id}">+ Au budget</button>` : x.inBud ? '<span class="tag">Dans le budget</span>' : ''}</div></div>`; }).join('')
  : `<div class="card empty">Garde ici tes trouvailles : hébergements, activités, lieux, restos… avec le lien, le prix et une note. Marque tes coups de cœur, puis ce que tu choisis.</div>`}
  <p class="mut sm">Astuce : dans Safari ou une appli (Airbnb, Booking, Instagram…), copie le lien avec Partager → Copier, puis colle-le ici. « + Au budget » ajoute le prix en estimation dans tes dépenses prévues.</p>`;
}
function ideaSheet(t, x) {
  x = x || {};
  sheet(`<h2>${x.id ? 'Modifier' : 'Nouvelle idée'}</h2><form data-f="idea2"><input type="hidden" name="t" value="${t.id}"><input type="hidden" name="id" value="${x.id || ''}">
  <label>Type</label><div class="chips">${IDEA_T.map(([k, l, ic], i) => `<label class="chip ${(x.type || 'heb') === k ? 'on' : ''}" style="margin:0;color:inherit"><input type="radio" name="type" value="${k}" ${(x.type || 'heb') === k ? 'checked' : ''}> ${ic} ${l}</label>`).join('')}</div>
  <label>Lien</label><input name="url" type="text" inputmode="url" autocapitalize="off" autocorrect="off" value="${esc(x.url || '')}" placeholder="Colle le lien ici">
  <label>Nom</label><input name="title" value="${esc(x.title || '')}" placeholder="Facultatif si tu mets un lien">
  <label>Prix (€, facultatif)</label><input name="price" type="number" inputmode="decimal" step="0.01" min="0" value="${x.price || ''}">
  <label>Note</label><textarea name="note" placeholder="Pourquoi ça te plaît, horaires, quartier…" style="min-height:70px">${esc(x.note || '')}</textarea>
  <div class="acts">${x.id ? `<button type="button" class="btn ghost" data-a="ideaDel" data-t="${t.id}" data-id="${x.id}">Supprimer</button>` : ''}<button class="btn">${x.id ? 'Enregistrer' : 'Ajouter'}</button></div></form>`);
}
F.idea2 = f => {
  const t = tripOf(f.t); t.ideas = t.ideas || [];
  const url = safeUrl(f.url); if (f.url.trim() && !url) { toast('Ce lien ne semble pas valide.'); return false; }
  const title = f.title.trim() || domainOf(url); if (!title) { toast('Mets au moins un nom ou un lien.'); return false; }
  let x = f.id && t.ideas.find(z => z.id === f.id); if (!x) { x = { id: uid(), st: 'idee' }; t.ideas.push(x); }
  Object.assign(x, { type: f.type || 'autre', url, title, price: +f.price || 0, note: f.note.trim() }); save('trips'); toast('Enregistré');
};
/* Combien je paie chaque mois, tous voyages confondus (échéances pas encore payées) */
function payPlanCard() {
  const P0 = T().slice(0, 7), months = Array.from({ length: 12 }, (_, i) => { const d = P(P0 + '-01'); d.setMonth(d.getMonth() + i); return k(d).slice(0, 7); });
  const M = Object.fromEntries(months.map(m => [m, { ok: 0, est: 0, L: [] }]));
  let late = 0;
  for (const t of S.trips) for (const x of t.tickets || []) for (const p of x.pay) if (!p.paid) { const m = p.d.slice(0, 7); if (m < P0) { if (x.status !== 'est') late += p.amt; continue; } if (M[m]) { M[m][x.status === 'est' ? 'est' : 'ok'] += p.amt; M[m].L.push(`${esc(t.dest)} · ${esc(x.label)}${x.status === 'est' ? ' (estimation)' : ''} : ${eur2(p.amt)}`); } }
  const cap = +S.profile.tripMonth || 0, tot = sum(months.map(m => M[m].ok + M[m].est));
  if (!tot && !late) return '';
  const used = months.filter(m => M[m].ok + M[m].est), maxM = used.reduce((a, m) => M[m].ok + M[m].est > M[a].ok + M[a].est ? m : a, used[0] || months[0]);
  return `<div class="card"><h3>Mes paiements à venir</h3><p class="mut sm" style="margin:-4px 0 8px">Toutes les échéances non payées de tes voyages, mois par mois.</p>
  ${bars(months.map(m => ({ l: fD(m + '-01', { month: 'short' }).replace('.', ''), v: Math.round(M[m].ok + M[m].est), t: M[m].ok + M[m].est ? Math.round(M[m].ok + M[m].est) : '' })))}
  ${late ? `<p class="sm" style="margin:8px 0 0">⚠ ${eur2(late)} d'échéances passées pas encore cochées.</p>` : ''}
  ${used.length ? `<p class="sm" style="margin:8px 0 0">Mois le plus chargé : <b data-cap>${fD(maxM + '-01', { month: 'long', year: 'numeric' })}</b>, ${eur2(M[maxM].ok + M[maxM].est)}.</p>` : ''}
  <form data-f="tripCap" class="row" style="gap:8px;align-items:center;margin-top:10px"><label for="tcap" class="sm" style="flex:1;margin:0">Ce que je peux mettre par mois pour voyager</label><input id="tcap" name="cap" type="number" inputmode="decimal" min="0" value="${cap || ''}" placeholder="€" style="max-width:90px"><button class="btn sm">OK</button></form>
  <details style="margin-top:8px"><summary class="sm"><b>Détail par mois</b></summary>${used.map(m => { const s = M[m].ok + M[m].est, over = cap && s > cap; return `<div style="padding:8px 0;border-bottom:1px solid var(--line)"><div class="row"><b data-cap>${fD(m + '-01', { month: 'long', year: 'numeric' })}</b><b style="margin-left:auto;${over ? 'color:var(--rose2)' : ''}">${eur2(s)}</b></div>${M[m].est ? `<div class="sm mut">dont ${eur2(M[m].est)} estimés</div>` : ''}${over ? `<div class="sm" style="color:var(--rose2)">Dépasse ton budget mensuel de ${eur2(s - cap)}</div>` : cap ? `<div class="sm mut">Il te reste ${eur2(cap - s)} ce mois-ci</div>` : ''}<div class="sm mut">${M[m].L.join('<br>')}</div></div>`; }).join('')}</details></div>`;
}
const tipsHtml = () => GL.TRIP_TIPS.map(([h, L]) => `<h3 style="margin:14px 0 4px">${esc(h)}</h3>${L.map(x => `<p class="cap-l">${esc(x)}</p>`).join('')}`).join('');
function tripView(t) {
  const D = tripDays(t), b = tBud(t), s = tSpent(t);
  ui.vt = ui.vt || 'bud';
  const hd = `<button class="ib" style="margin-top:12px" data-a="tripBack">‹ Voyages</button><div class="card trip-h" style="margin-top:10px"><div class="row"><h2 style="margin:0">${esc(t.dest)}</h2><button class="btn sm" data-a="tripEdit" data-id="${t.id}" style="margin-left:auto;background:var(--bg);color:var(--choco)">Modifier</button></div>
    <p style="margin:6px 0 0;opacity:.85">${fD(t.start, { day: 'numeric', month: 'long' })} → ${fD(t.end, { day: 'numeric', month: 'long' })} · ${D.n} jours · ${t.people} pers.</p>
    <p style="margin:6px 0 0"><b>${t.end < T() ? 'Voyage terminé' : D.dayNo ? 'Jour ' + D.dayNo + ' sur ' + D.n : 'Départ dans ' + D.before + ' jour' + (D.before > 1 ? 's' : '')}</b></p></div>`;
  const tb = tabs('vt', [['bud', 'Budget'], ['ideas', 'Idées & liens'], ['place', 'Sur place'], ['prep', 'Préparer'], ['tips', 'Conseils']]);
  let body = '';
  if (ui.vt === 'bud') {
    body = ticketsCard(t);
    const sug = Math.round((b - (+t.budget.autre || 0)) * 0.1);
    body += `<form data-f="tripBud" class="card"><h3>Budget sur place et autres</h3><p class="mut sm" style="margin:-4px 0 6px">Ce que tu paieras sur place (repas, sorties…). Ne remets pas ici ce qui est déjà dans « Dépenses prévues ».</p><input type="hidden" name="id" value="${t.id}">${GL.TCATS.map(([c, l]) => `<div class="bud-row"><label for="b_${c}">${l}</label><input id="b_${c}" name="${c}" type="number" inputmode="decimal" min="0" step="1" value="${+t.budget[c] || ''}" placeholder="0 €"></div>`).join('')}
      <p class="mut sm" style="margin:10px 0">Conseil : garde environ 10 % pour les imprévus${sug > 0 ? ` (≈ ${eur(sug)})` : ''}.</p><button class="btn wide">Enregistrer le budget</button></form>
      <div class="grid2"><div class="card" style="margin:0"><span class="sm mut">Total voyage</span><h3>${eur(b)}</h3></div><div class="card" style="margin:0"><span class="sm mut">Sur place / jour${t.people > 1 ? ' / pers.' : ''}</span><h3>${eur(tBudF(t) / D.n / (t.people || 1))}</h3></div></div>
      ${s ? `<div class="card" style="margin-top:12px"><h3>Dépensé par catégorie</h3>${donut(GL.TCATS.map(([c, l], i) => ({ l, v: Math.round(tSpent(t, c)), t: eur(tSpent(t, c)), c: DC[i % DC.length] })), eur(s), 'dépensés')}</div>` : ''}`;
  } else if (ui.vt === 'place') {
    const fixed = (+t.budget.transport || 0) + (+t.budget.logement || 0) + tItems(t, 'transport') + tItems(t, 'logement'), spentFixed = tSpent(t, 'transport') + tSpent(t, 'logement');
    const daily = b - fixed, restDaily = daily - (s - spentFixed), perDay = D.left ? restDaily / D.left : 0;
    body = `<div class="card" style="background:var(--rose)"><span class="sm">Tu peux encore dépenser</span><h2 style="margin:4px 0">${b ? eur(Math.max(0, perDay)) + ' / jour' : '—'}</h2><p class="sm" style="margin:0">${b ? `Hors transport et logement · ${D.left} jour${D.left > 1 ? 's' : ''} restant${D.left > 1 ? 's' : ''} · reste ${eur(restDaily)}` : 'Définis ton budget dans l\'onglet Budget.'}</p>${b ? bar(s, b) + `<p class="sm" style="margin:6px 0 0">${eur(s)} dépensés sur ${eur(b)}</p>` : ''}</div>
      ${t.cur && t.rate ? `<div class="card"><h3>Convertisseur</h3><div class="row" style="gap:8px;align-items:center"><input type="number" inputmode="decimal" data-c="conv" data-r="${t.rate}" placeholder="Montant en ${esc(t.cur)}" style="flex:1"><b id="convOut" style="min-width:80px;text-align:right">0 €</b></div><p class="mut sm" style="margin:6px 0 0">Taux noté : 1 € = ${t.rate} ${esc(t.cur)}. Vérifie-le de temps en temps, il change.</p></div>` : ''}
      <form data-f="exp" class="card"><h3>Ajouter une dépense</h3><input type="hidden" name="id" value="${t.id}"><div class="row" style="gap:8px"><input name="amount" type="number" inputmode="decimal" step="0.01" min="0" required placeholder="Montant" style="flex:1"><select name="cur" style="max-width:110px"><option value="EUR">€</option>${t.cur && t.rate ? `<option value="LOC" selected>${esc(t.cur)}</option>` : ''}</select></div>
      <div class="row" style="gap:8px;margin-top:8px"><select name="cat" style="flex:1">${GL.TCATS.map(([c, l]) => `<option value="${c}" ${c === 'food' ? 'selected' : ''}>${l}</option>`).join('')}</select><input name="d" type="date" value="${T() >= t.start && T() <= t.end ? T() : t.start}" style="flex:1"></div>
      <input name="note" placeholder="Note (ex : dîner, taxi…)" style="margin-top:8px"><button class="btn wide" style="margin-top:10px">Ajouter</button></form>
      ${t.exp.length ? `<div class="card"><h3>Mes dépenses</h3>${[...t.exp].sort((a, b) => b.d.localeCompare(a.d)).map(e => `<div class="row"><div class="grow"><b>${eur(e.eur)}</b> <span class="sm mut">${e.cur === 'LOC' ? e.amount + ' ' + esc(t.cur) + ' · ' : ''}${(GL.TCATS.find(c => c[0] === e.cat) || [, ''])[1]}${e.note ? ' · ' + esc(e.note) : ''}</span><div class="sm mut">${fD(e.d, { weekday: 'short', day: 'numeric', month: 'short' })}</div></div><button class="ib" data-a="expDel" data-t="${t.id}" data-id="${e.id}" aria-label="Supprimer">×</button></div>`).join('')}</div>` : ''}`;
  } else if (ui.vt === 'ideas') {
    body = ideasView(t);
  } else if (ui.vt === 'prep') {
    const dn = t.check.filter(c => c.done).length;
    body = `<div class="card"><h3>À préparer <span class="tag">${dn}/${t.check.length}</span></h3>${bar(dn, t.check.length)}${t.check.map((c, i) => `<div class="row"><button class="chk ${c.done ? 'on' : ''}" data-a="tchk" data-t="${t.id}" data-i="${i}" aria-label="Cocher"></button><div class="grow" style="${c.done ? 'text-decoration:line-through;opacity:.6' : ''}">${esc(c.t)}</div><button class="ib" data-a="tchkDel" data-t="${t.id}" data-i="${i}" aria-label="Retirer">×</button></div>`).join('')}
      <form data-f="tchk" style="display:flex;gap:8px;margin-top:10px"><input type="hidden" name="id" value="${t.id}"><input name="t" placeholder="Ajouter (valise, réservation…)" required><button class="btn">+</button></form></div>
      <div class="card"><h3>Notes</h3><form data-f="tnote"><input type="hidden" name="id" value="${t.id}"><textarea name="notes" placeholder="Adresses, idées d'activités, numéros utiles…" style="min-height:90px">${esc(t.notes || '')}</textarea><button class="btn sm" style="margin-top:8px">Enregistrer</button></form></div>`;
  } else body = `<div class="card">${tipsHtml()}</div>`;
  return hd + tb + body;
}
function tripSheet(t) {
  t = t || {};
  sheet(`<h2>${t.id ? 'Modifier le voyage' : 'Nouveau voyage'}</h2><form data-f="trip"><input type="hidden" name="id" value="${t.id || ''}">
  <label>Destination</label><input name="dest" required value="${esc(t.dest || '')}" placeholder="Ex : Marrakech">
  <div class="row" style="gap:8px"><div style="flex:1"><label>Départ</label><input type="date" name="start" required value="${t.start || ''}"></div><div style="flex:1"><label>Retour</label><input type="date" name="end" required value="${t.end || ''}"></div></div>
  <label>Nombre de personnes</label><input type="number" name="people" min="1" value="${t.people || 1}">
  <div class="row" style="gap:8px"><div style="flex:1"><label>Devise locale (facultatif)</label><input name="cur" value="${esc(t.cur || '')}" placeholder="Ex : MAD, USD"></div><div style="flex:1"><label>1 € = combien ?</label><input type="number" name="rate" step="0.0001" min="0" value="${t.rate || ''}" placeholder="Ex : 10.8"></div></div>
  <p class="mut sm">Tes dépenses, billets et checklist sont gardés si tu changes les dates. L'app ne récupère pas les taux de change en direct : note le taux du jour (sur ton appli bancaire par exemple).</p>
  <div class="acts">${t.id ? `<button type="button" class="btn ghost" data-a="tripDel" data-id="${t.id}">Supprimer</button>` : ''}<button class="btn">${t.id ? 'Enregistrer' : 'Créer'}</button></div></form>`);
}
F.trip = f => {
  if (f.end < f.start) { toast('La date de retour est avant le départ.'); return false; }
  let t = f.id && tripOf(f.id);
  if (!t) { t = { id: uid(), budget: {}, exp: [], check: GL.TRIP_CHECK.map(x => ({ t: x, done: false })), notes: '' }; S.trips.push(t); ui.trip = t.id; ui.vt = 'bud'; }
  Object.assign(t, { dest: f.dest.trim(), start: f.start, end: f.end, people: Math.max(1, +f.people || 1), cur: f.cur.trim().toUpperCase(), rate: +f.rate || 0 });
  ui.vy = t.start.slice(0, 4); save('trips'); toast('Voyage enregistré');
};
F.tripBud = f => { const t = tripOf(f.id); GL.TCATS.forEach(([c]) => t.budget[c] = +f[c] || 0); save('trips'); toast('Budget enregistré'); };
F.exp = f => { const t = tripOf(f.id), a = +f.amount; t.exp.push({ id: uid(), d: f.d, cat: f.cat, amount: a, cur: f.cur, eur: f.cur === 'LOC' && t.rate ? a / t.rate : a, note: f.note.trim() }); save('trips'); toast('Dépense notée'); };
F.tchk = f => { tripOf(f.id).check.push({ t: f.t.trim(), done: false }); save('trips'); };
F.tripCap = f => { S.profile.tripMonth = +f.cap || 0; save('profile'); toast('Noté'); };
F.tnote = f => { tripOf(f.id).notes = f.notes; save('trips'); toast('Notes enregistrées'); };
C.conv = el => { const o = $('#convOut'); if (o) o.textContent = eur((+el.value || 0) / +el.dataset.r).replace(/\s?€/, ' €'); };

/* ================= CHEVEUX ================= */
const hairStart = () => S.hair.a || GL.HAIR.start;
function hairEvents(from, to) {
  const H = GL.HAIR, out = [];
  for (let c = hairStart(); c <= to; c = add(c, H.cycle)) for (const [n, t] of H.plan) { const d = add(c, n); if (d >= from && d <= to) out.push({ d, t }); }
  return out;
}
const hairDone = d => !!S.hair['d:' + d];
const hairStep = (d, i) => !!S.hair['s:' + d + ':' + i];
/* Le silk press en cours (jusqu'à 11 jours après), sinon le prochain */
const hairSilk = () => hairEvents(add(T(), -11), add(T(), 140)).find(e => e.t === 'silk')?.d || hairStart();
function hairSteps(d, t) {
  return GL.HAIR.steps[t].map(([n, s, m, i], x) => `<div class="row"><button class="chk ${hairStep(d, i) ? 'on' : ''}" data-a="hairStep" data-d="${d}" data-v="${t}" data-i="${i}" aria-label="Cocher ${esc(n)}"></button><div class="grow"><div class="t ${hairStep(d, i) ? 'done' : ''}" style="font-size:18px;font-weight:600">${x + 1}. ${esc(n)}</div><div class="sm">${esc(s)}</div></div><span class="tag">${m}</span></div>`).join('');
}
function hairView() {
  const list = [['plan', 'Planning'], ['silk', 'Silk press'], ['grow', 'Pousse'], ['prod', 'Produits']];
  return tabs('hair', list) + ({ plan: hPlan, silk: hSilk, grow: hGrow, prod: hProd })[ui.hair || 'plan']();
}
function hPlan() {
  const H = GL.HAIR, w0 = add(mon(T()), 35 * (ui.hw || 0)), end = add(w0, 34), ev = hairEvents(w0, end), by = Object.fromEntries(ev.map(e => [e.d, e]));
  const nx = hairEvents(add(T(), -4), add(T(), 90)).find(e => !hairDone(e.d) && (e.d >= T() || e.t !== 'silk'));
  const when = d => d === T() ? 'Aujourd\'hui' : d === add(T(), 1) ? 'Demain' : fD(d, { weekday: 'long', day: 'numeric', month: 'long' });
  return `${nx ? `<div class="card hnext"><span class="sm" data-cap>${when(nx.d)}</span><h2>${H.types[nx.t].n}</h2><p class="sm">${H.types[nx.t].s}</p><button class="btn rose" data-a="hairOpen" data-d="${nx.d}" data-v="${nx.t}">Voir les étapes</button></div>` : ''}
  <div class="card"><div class="sec" style="margin:0 0 10px"><button class="ib" data-a="hairNav" data-v="-1" aria-label="Mois précédent">‹</button><h3 style="text-align:center">${dateTag(w0)} au ${dateTag(end)}</h3><button class="ib" data-a="hairNav" data-v="1" aria-label="Mois suivant">›</button></div>
  <div class="cal hcal">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(x => `<div class="h">${x}</div>`).join('')}${Array.from({ length: 35 }, (_, i) => { const d = add(w0, i), e = by[d]; return e ? `<button class="h-${e.t} ${d === T() ? 'td' : ''}" data-a="hairOpen" data-d="${d}" data-v="${e.t}" aria-label="${H.types[e.t].n} le ${dateTag(d)}">${hairDone(d) ? '✓' : P(d).getDate()}</button>` : `<span class="${d === T() ? 'td' : ''}">${P(d).getDate()}</span>`; }).join('')}</div></div>
  <div class="card">${ev.length ? ev.map(e => `<div class="row"><button class="chk ${hairDone(e.d) ? 'on' : ''}" data-a="hairDone" data-d="${e.d}" aria-label="Cocher ${H.types[e.t].n}"></button><div class="grow" data-a="hairOpen" data-d="${e.d}" data-v="${e.t}" style="cursor:pointer"><div class="t ${hairDone(e.d) ? 'done' : ''}"><i class="hdot h-${e.t}"></i>${H.types[e.t].n}</div><div class="mut sm">${H.types[e.t].s}</div></div><span class="tag">${fD(e.d, { weekday: 'short', day: 'numeric', month: 'short' })}</span></div>`).join('') : empty('Rien de prévu sur cette période.')}</div>`;
}
function hSilk() {
  const d = hairSilk(), n = GL.HAIR.steps.silk.length, k0 = GL.HAIR.steps.silk.filter(x => hairStep(d, x[3])).length;
  return `<div class="card"><h3>Mon silk press <span class="tag">${dateTag(d)}</span></h3>${bar(k0, n, 'choco')}<p class="mut sm">${k0} / ${n} étapes · environ 4 h avec la pause</p>${hairSteps(d, 'silk')}</div>
  <div class="card"><h3>Changer la date</h3><input type="date" data-c="hairDate" value="${d}" aria-label="Date du silk press"><p class="mut sm">Tout le planning se décale avec.</p></div>`;
}
function hGrow() {
  const m = Object.entries(S.hair).filter(([x]) => x.startsWith('m:')).map(([x, v]) => ({ d: x.slice(2), v: +v })).filter(x => x.v).sort((a, b) => a.d.localeCompare(b.d));
  return `<div class="card"><h3>Ma longueur</h3>${m.length > 1 ? line(m.map(x => ({ l: dShort(x.d), v: x.v })), 'cm') : `<p class="mut sm">${m.length ? `Départ : ${m[0].v} cm le ${dateTag(m[0].d)}. Ta courbe apparaît à la prochaine mesure.` : 'Étire toujours la même mèche et mesure-la une fois par mois.'}</p>`}
  <form data-f="hairLen" style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;margin-top:10px"><input name="cm" type="number" inputmode="decimal" step="0.5" min="1" max="150" placeholder="Longueur en cm" required aria-label="Longueur en cm"><button class="btn">Noter</button></form></div>
  <div class="card"><h3>Pour garder ma longueur</h3>${GL.HAIR.grow.map(([a, b]) => `<div class="row"><div class="grow"><div class="t">${esc(a)}</div><div class="mut sm">${esc(b)}</div></div></div>`).join('')}</div>`;
}
function hProd() {
  const buy = GL.HAIR.buy.map((x, i) => `<div class="row"><button class="chk ${S.hair['b:' + i] ? 'on' : ''}" data-a="hairBuy" data-i="${i}" aria-label="Acheté : ${esc(x)}"></button><div class="grow"><div class="t ${S.hair['b:' + i] ? 'done' : ''}">${esc(x)}</div></div></div>`).join('');
  return `<div class="card" style="background:var(--rose)"><h3>À acheter</h3>${buy}</div><div class="card"><h3>J'ai déjà</h3><div class="chips">${GL.HAIR.have.map(x => `<span class="tag" style="white-space:normal;font-size:13px;padding:6px 12px">${esc(x)}</span>`).join('')}</div></div>`;
}
F.sixLog = f => { if (f.id === 'hair') { S.hair['m:' + T()] = +f.v; save('hair'); } else { S.six['l:' + f.id + ':' + T()] = +f.v; save('six'); } toast('Noté'); };
F.cheminOpen = f => { openChemin(f.code); return false; };
F.hairLen = f => { S.hair['m:' + T()] = +f.cm; save('hair'); toast('Longueur notée'); };
C.hairDate = el => { if (!el.value) return; S.hair.a = el.value; save('hair'); toast('Planning décalé'); R(); };

/* ================= ACTIONS ================= */
const go = (tab, patch = {}) => { if (tab === 'food') { tab = 'body'; patch.bm = 'food'; } else if (tab === 'body' && patch.body) patch.bm = 'sport'; Object.assign(ui, patch); ui.tab = tab; R(false); scrollTo(0, 0); };
Object.assign(A, {
  nav: d => go(d.v, d.v === 'more' ? { more: 'menu' } : {}),
  sub: d => { ui[d.k] = d.v; R(); },
  goSix: () => go('six', { six: '' }),
  sixOpen: d => go('six', { six: d.v }),
  sixRetry: () => { sixErr = false; R(); },
  sixChk: d => { S.six[d.v] = S.six[d.v] ? 0 : 1; save('six'); const o = [...document.querySelectorAll('details')].map(x => x.open); R(); document.querySelectorAll('details').forEach((x, i) => x.open = o[i]); },
  goHairSilk: () => go('body', { bm: 'hair', hair: 'silk' }),
  goHair: () => go('body', { bm: 'hair', hair: 'plan', hw: 0 }),
  hairNav: d => { ui.hw = Math.max(0, (ui.hw || 0) + +d.v); R(); },
  hairDone: d => { S.hair['d:' + d.d] = hairDone(d.d) ? 0 : 1; save('hair'); const o = [...document.querySelectorAll('details')].map(x => x.open); R(); document.querySelectorAll('details').forEach((x, i) => x.open = o[i]); },
  hairOpen: d => { if (d.v === 'silk' && d.d === hairSilk()) { closeSheet(); return go('body', { bm: 'hair', hair: 'silk' }); } sheet(() => `<h2>${GL.HAIR.types[d.v].n}</h2><p class="mut" data-cap>${fD(d.d, { weekday: 'long', day: 'numeric', month: 'long' })}</p>${hairSteps(d.d, d.v)}<div class="acts"><button class="btn" data-a="closeSheet">Fermer</button></div>`); },
  hairStep: d => {
    const key = 's:' + d.d + ':' + d.i; S.hair[key] = S.hair[key] ? 0 : 1;
    const all = GL.HAIR.steps[d.v].every(x => hairStep(d.d, x[3]));
    if (all && !hairDone(d.d)) toast('C\'est fait. Tes cheveux te disent merci.');
    S.hair['d:' + d.d] = all ? 1 : 0; save('hair'); R();
  },
  hairBuy: d => { S.hair['b:' + d.i] = S.hair['b:' + d.i] ? 0 : 1; save('hair'); R(); },
  closeSheet: () => closeSheet(),
  organize: () => organizeSheet(),
  prioEdit: () => flowStart('day', 'prios'),
  flowMode: d => { ui.flow.text = $('#dump')?.value || ''; ui.flow.mode = d.v; refreshSheet(); },
  flowSort: () => { const f = ui.flow; f.text = $('#dump')?.value || ''; if (!f.text.trim()) { toast('Écris quelques mots d\'abord, en vrac.'); return; } f.items = parseDump(f.text, f.mode); f.step = 'review'; refreshSheet(); $('#sheet > div').scrollTop = 0; },
  flowSkip: () => { ui.flow.step = 'prios'; refreshSheet(); },
  flowBack: () => { ui.flow.step = 'dump'; refreshSheet(); },
  flowType: d => { ui.flow.items[+d.i].type = d.v; refreshSheet(); },
  flowCat: d => { ui.flow.items[+d.i].cat = d.v; refreshSheet(); },
  flowDel: d => { ui.flow.items.splice(+d.i, 1); refreshSheet(); },
  flowSave: () => {
    const f = ui.flow, n = saveParsed(f.items);
    toast(`Rangé : ${n.task} tâche${n.task > 1 ? 's' : ''}, ${n.rdv} RDV, ${n.event} event${n.event > 1 ? 's' : ''}${n.sport ? ', ' + n.sport + ' sport' : ''}.`);
    R();
    if (f.mode === 'day') { setDay(T(), { planned: true }); f.step = 'prios'; refreshSheet(); $('#sheet > div').scrollTop = 0; return; }
    closeSheet();
    const m = mk(T()), mg = S.months[m];
    if (f.mode === 'month' && !(mg && mg.perso.length + mg.pro.length)) setTimeout(() => monthSheet(m), 300);
    else if (f.mode === 'week' && !(S.weeks[mon(T())]?.goals || []).length) setTimeout(() => weekSheet(mon(T())), 300);
  },
  flowStar: d => { const p = ui.flow.prios, i = p.indexOf(d.id); if (i >= 0) p.splice(i, 1); else if (p.length < 3) p.push(d.id); else toast('Trois priorités maximum. C\'est ce qui les rend puissantes.'); refreshSheet(); },
  flowEnergy: d => { ui.flow.energy = d.v; refreshSheet(); },
  flowLight: () => { ui.flow.light = !ui.flow.light; refreshSheet(); },
  flowDone: () => {
    const f = ui.flow, d = T();
    f.prios.forEach(id => { const t = task(id); if (t) { if (!t.due || t.due < d) t.due = d; t.imp = true; } });
    setDay(d, { prios: [...f.prios], planned: true, energy: f.energy, light: f.light }); save('tasks');
    closeSheet(); R(); toast(f.light ? 'Journée allégée : on garde l\'essentiel.' : 'Ta journée est prête. Une chose à la fois.');
  },
  tile: d => sheet(() => d.v === 'spi' ? spiCard(T()) : d.v === 'food' ? mealsCard(T()) : d.v === 'hab' ? habitsCard(T(), day()) : workCard(T(), day())),
  bridgeCopy: async () => { try { await navigator.clipboard.writeText(JSON.stringify(S)); toast('Copié. Maintenant : Partager → « Sur l\'écran d\'accueil ».'); } catch (e) { toast('Copie refusée. Utilise Réglages & sauvegarde → Exporter.'); } },
  bridgePaste: async () => { let j = ''; try { j = await navigator.clipboard.readText(); } catch (e) { } if (j && F.import({ json: j }) !== false) { S.meta.bridged = 1; save('meta'); go('today'); } else if (!j) toast('Rien à coller. Retourne dans Safari et appuie sur « Copier mes données ».'); },
  bridgeNo: () => { S.meta.bridged = 1; save('meta'); R(); },
  gkAns: d => { const q = String(d.i).startsWith('hd') ? GL.HDQ[+d.i.slice(2)] : GL.GK[+d.i], g = q.length === 3 ? [q[0], 0, 0, 0, 0, 0, q[1], q[2]] : q; if (!S.gk.introSeen && !String(d.i).startsWith('hd')) { S.gk.introSeen = 1; save('gk'); } sheet(`<h2>${esc(g[0])}</h2><p style="font-weight:600">${esc(g[6])}</p><p class="mut sm" style="font-style:italic">Par exemple : ${esc(g[7])}</p><form data-f="gkAns"><input type="hidden" name="i" value="${d.i}"><textarea name="t" required placeholder="Écris comme ça vient, 2 ou 3 phrases suffisent." style="min-height:120px"></textarea><div class="acts"><button class="btn">Enregistrer</button></div></form>`); },
  tripNew: () => tripSheet(), tripOpen: d => { ui.trip = d.id; ui.vt = 'bud'; R(false); scrollTo(0, 0); }, tripBack: () => { ui.trip = null; R(false); scrollTo(0, 0); },
  tripEdit: d => tripSheet(tripOf(d.id)),
  envNew: () => sheet(`<h2>Nouvelle enveloppe</h2><form data-f="envAdd"><label>Nom</label><input name="n" required placeholder="Ex : Cadeaux, Formation…"><label>Montant par mois (€)</label><input name="amt" type="number" inputmode="decimal" min="0"><p class="mut sm">Les dépenses notées avec ce nom de catégorie y seront comptées.</p><div class="acts"><button class="btn">Ajouter</button></div></form>`),
  useTripSug: d => { S.profile.tripMonth = +d.v; save('profile'); R(); toast('Enveloppe Voyage mise à jour'); },
  tripRecover: () => { const bk = tripBackups(); S.trips.push(...JSON.parse(JSON.stringify(bk))); save('trips'); R(); toast(bk.length + ' voyage' + (bk.length > 1 ? 's remis' : ' remis') + ' ✓'); },
  ideaNew: d => ideaSheet(tripOf(d.t)), ideaEdit: d => { const t = tripOf(d.t); ideaSheet(t, t.ideas.find(x => x.id === d.id)); },
  ideaSt: d => { tripOf(d.t).ideas.find(x => x.id === d.id).st = d.v; save('trips'); R(); },
  ideaBud: d => { const t = tripOf(d.t), x = t.ideas.find(z => z.id === d.id), kd = { heb: ['logement', 'logement'], act: ['act', 'act'], trans: ['trans', 'transport'] }[x.type] || ['autre', 'autre']; t.tickets = t.tickets || []; t.tickets.push({ id: uid(), kind: kd[0], cat: kd[1], status: 'est', label: x.title, airline: '', flight: t.start, price: x.price, n: 1, first: T(), pay: [{ d: T(), amt: x.price, paid: false }] }); x.inBud = 1; save('trips'); R(); toast('Ajouté en estimation au budget'); },
  ideaDel: (d, el) => { if (el.dataset.sure) { const t = tripOf(d.t); t.ideas = t.ideas.filter(x => x.id !== d.id); save('trips'); closeSheet(); R(); toast('Supprimé'); } else { el.dataset.sure = 1; el.textContent = 'Confirmer la suppression'; } },
  spiTog: d => { const x = day(d.d), sp = { ...(x.spi || {}) }; sp[d.v] = !sp[d.v]; setDay(d.d, { spi: sp }); R(); if (sp[d.v]) toast(['Merci pour ce moment pour toi.', 'Belle connexion.', 'C\'est noté, avec douceur.'][Math.floor(Math.random() * 3)]); },
  myAffEdit: () => sheet(`<h2>Mes phrases à retenir</h2><form data-f="myAff"><p class="mut sm">Une phrase par ligne. Elles restent sur ton téléphone.</p><textarea name="t" style="min-height:260px">${esc((S.profile.myAff || []).join('\n'))}</textarea><div class="acts"><button class="btn">Enregistrer</button></div></form>`),
  goPray: () => { closeSheet(); go('chemin', { ch: 'pri' }); },
  prayTo: d => { S.profile.prayTo = d.v; save('profile'); R(); },
  medGo: d => { ui.medEnd = Date.now() + d.v * 60000; ui.medKey = d.k; toast('C\'est parti. Ferme les yeux, je te préviens à la fin.'); },
  tkNew: d => tkSheet(tripOf(d.t)), tkEdit: d => { const t = tripOf(d.t); tkSheet(t, t.tickets.find(x => x.id === d.id)); },
  tkPay: d => { const p = tripOf(d.t).tickets.find(x => x.id === d.id).pay[+d.i]; p.paid = !p.paid; save('trips'); R(); if (p.paid) toast('Échéance payée ✓'); },
  tkDel: (d, el) => { if (el.dataset.sure) { const t = tripOf(d.t); t.tickets = t.tickets.filter(x => x.id !== d.id); save('trips'); closeSheet(); R(); toast('Dépense supprimée'); } else { el.dataset.sure = 1; el.textContent = 'Confirmer la suppression'; } },
  tripDel: (d, el) => { if (el.dataset.sure) { S.trips = S.trips.filter(t => t.id !== d.id); ui.trip = null; save('trips'); closeSheet(); R(); toast('Voyage supprimé'); } else { el.dataset.sure = 1; el.textContent = 'Confirmer la suppression'; } },
  expDel: d => { const t = tripOf(d.t); t.exp = t.exp.filter(e => e.id !== d.id); save('trips'); R(); },
  tchk: d => { const c = tripOf(d.t).check[+d.i]; c.done = !c.done; save('trips'); R(); },
  tchkDel: d => { tripOf(d.t).check.splice(+d.i, 1); save('trips'); R(); },
  affNext: () => { ui.aff = (ui.aff || 0) + 1; R(); },
  goBilan: d => go('bilans', { bp: d.v, bref: d.d || T() }),
  bNav: d => { const v = +d.v; if (ui.bp === 'week') ui.bref = add(ui.bref, 7 * v); else { const x = P(mk(ui.bref) + '-01'); x.setMonth(x.getMonth() + v); ui.bref = k(x); } R(); },
  light: () => { const x = day(); setDay(T(), { light: !x.light }); toast(!x.light ? 'Journée allégée : l\'essentiel suffit aujourd\'hui.' : 'Mode normal'); R(); },
  goProg: () => go('body', { body: 'prog' }), goSeance: () => go('body', { body: 'seance' }), goFood: () => go('food', { food: 'today' }), goBodyProg: () => go('body', { body: 'progres' }),
  goMore: d => go('more', { more: d.v }),
  tDone: d => {
    const t = task(d.id); t.done = !t.done; t.doneAt = t.done ? T() : null;
    if (t.done && t.parent) { const sib = S.tasks.filter(s => s.parent === t.parent); if (sib.every(s => s.done)) toast('Toutes les étapes sont faites. Énorme.'); }
    if (t.done && isWork(t) && !hDone(T(), 'proj')) setHabit(T(), 'proj', true);
    save('tasks'); if (t.done) toast(['Bien joué.', 'Une de moins.', 'Coché. Tu avances.', 'Fière de toi.'][Math.floor(Math.random() * 4)]);
    R();
  },
  tOpen: d => { const t = task(d.id); if (t) taskSheet(t); },
  tEdit: d => taskForm(task(d.id)),
  tDel: (d, el) => { if (el.dataset.sure) { S.tasks = S.tasks.filter(t => t.id !== d.id && t.parent !== d.id); S.days[T()] && (S.days[T()].prios = (S.days[T()].prios || []).filter(x => x !== d.id)); save('tasks', 'days'); closeSheet(); R(); toast('Tâche supprimée'); } else { el.dataset.sure = 1; el.textContent = 'Confirmer la suppression'; } },
  newTask: d => taskForm({ due: d.d || (ui.tab === 'agenda' && ui.calMode !== 'month' ? ui.sel : T()), cat: d.cat || 'pro', proj: d.proj || null }),
  subNew: d => { const p = task(d.id); taskForm({ parent: p.id, cat: p.cat, due: p.due, proj: p.proj }); },
  newEvent: d => eventForm({ date: d.d || T() }),
  evOpen: d => { const e = S.events.find(x => x.id === d.id); if (!e) return; sheet(`<h2>${esc(e.title)}</h2><p class="mut">${KIND[e.kind || 'rdv']} · ${fD(e.date, { weekday: 'long', day: 'numeric', month: 'long' })}${e.start ? ' · ' + e.start : ''}${e.end ? ' – ' + e.end : ''}</p>${e.place ? `<p>${esc(e.place)}</p>` : ''}<div class="acts"><button class="btn ghost" data-a="evDel" data-id="${e.id}">Supprimer</button><button class="btn" data-a="evEdit" data-id="${e.id}">Modifier</button></div>`); },
  evEdit: d => eventForm(S.events.find(x => x.id === d.id)),
  evDel: (d, el) => { if (el.dataset.sure) { S.events = S.events.filter(x => x.id !== d.id); save('events'); closeSheet(); R(); } else { el.dataset.sure = 1; el.textContent = 'Confirmer'; } },
  later: d => {
    const t = task(d.id), td = T();
    t.due = d.v === 'none' ? null : d.v === 'mon' ? add(mon(td), 7) : add(td, +d.v); t.moved = (t.moved || 0) + 1;
    save('tasks'); closeSheet(); R();
    toast(t.due ? `Reportée au ${fD(t.due, { weekday: 'long', day: 'numeric' })}. Reportée, pas abandonnée.` : 'Rangée sans date. Elle t\'attendra.');
  },
  moveStart: d => { ui.moving = d.id; closeSheet(); go('agenda', { ag: 'cal' }); toast('Touche le jour où tu veux la placer'); },
  moveCancel: () => { ui.moving = null; R(); },
  calMode: d => { ui.calMode = d.v; R(); },
  calToday: () => { ui.sel = ui.ref = T(); R(); },
  calNav: d => { const v = +d.v; if (ui.calMode === 'month') { const x = P(ui.ref); x.setDate(1); x.setMonth(x.getMonth() + v); ui.ref = k(x); } else if (ui.calMode === 'week') ui.ref = add(ui.ref, 7 * v); else { ui.sel = add(ui.sel, v); ui.ref = ui.sel; } R(); },
  calDay: d => {
    if (ui.moving) { const t = task(ui.moving); if (t.due && d.d > t.due) t.moved = (t.moved || 0) + 1; t.due = d.d; S.tasks.filter(s => s.parent === t.id && !s.done).forEach(s => s.due = d.d); ui.moving = null; save('tasks'); toast('Déplacée au ' + fD(d.d, { weekday: 'long', day: 'numeric' })); }
    else { ui.sel = d.d; if (ui.calMode === 'week') { ui.calMode = 'day'; ui.ref = d.d; } }
    R();
  },
  replan: () => {
    const l = lateTasks();
    sheet(`<h2>On replace calmement</h2><p class="mut">Ces tâches ont glissé. Choisis pour chacune, ou répartis-les automatiquement sur les prochains jours.</p>
    <div class="card" style="margin-top:12px">${l.map(t => `<div class="row"><div class="grow"><div class="t">${esc(t.title)}</div><div class="mut sm">prévue le ${dateTag(t.due)}</div></div><button class="ib" data-a="later" data-id="${t.id}" data-v="0">Auj.</button><button class="ib" data-a="later" data-id="${t.id}" data-v="1">Dem.</button></div>`).join('')}</div>
    <div class="acts"><button class="btn ghost" data-a="spread">Répartir sur 3 jours</button><button class="btn" data-a="allToday">Tout aujourd'hui</button></div>`);
  },
  spread: () => { lateTasks().forEach((t, i) => { t.due = add(T(), i % 3); t.moved = (t.moved || 0) + 1; }); save('tasks'); closeSheet(); R(); toast('Réparties sur 3 jours. Une à la fois.'); },
  allToday: () => { lateTasks().forEach(t => { t.due = T(); t.moved = (t.moved || 0) + 1; }); save('tasks'); closeSheet(); R(); },
  split: d => splitSheet(task(d.id)),
  focusGo: d => { closeSheet(); startFocus(d.id || null); },
  focus10: d => { closeSheet(); startFocus(d.id || null, 10); },
  fPause: () => { const r = S.meta.run; if (r.paused) { r.end = Date.now() + r.paused; r.paused = null; } else r.paused = r.end - Date.now(); save('meta'); renderFocus(); },
  fPlus: () => { const r = S.meta.run; if (r.paused) r.paused += 300000; else r.end += 300000; r.len += 5; save('meta'); },
  fStop: () => { const r = S.meta.run; if (r.phase === 'work') { const done = r.len - Math.max(0, (r.paused ?? (r.end - Date.now())) / 60000); logFocus(done); } S.meta.run = null; save('meta'); renderFocus(); R(); toast('Session enregistrée. Chaque minute compte.'); },
  fDoneTask: () => { const r = S.meta.run, t = task(r.task); A.fStop(); if (t && !t.done) A.tDone({ id: t.id }); },
  hab: d => { setHabit(d.d, d.id, !hDone(d.d, d.id)); R(); },
  habOn: d => { S.habits[+d.i].on = !S.habits[+d.i].on; save('habits'); R(); },
  water: d => { const x = day(d.d), w = Math.max(0, (x.water || 0) + +d.v); setDay(d.d, { water: w }); if (w >= S.profile.water) setHabit(d.d, 'eau', true); R(); },
  protAdd: d => { const x = day(d.d); setDay(d.d, { prot: Math.max(0, (+x.prot || 0) + +d.v) }); if (proteinOf(d.d) >= S.profile.protein) setHabit(d.d, 'prot', true); R(); },
  mealPick: d => mealSheet(d.d, d.s),
  mealSet: d => { const x = day(d.d); setDay(d.d, { meals: { ...(x.meals || {}), [d.s]: { r: d.id, ate: false } } }); closeSheet(); R(); toast('Ajouté à ' + SLOTS.find(s => s[0] === d.s)[1].toLowerCase()); },
  mealClear: d => { const x = day(d.d), m = { ...(x.meals || {}) }; delete m[d.s]; setDay(d.d, { meals: m }); closeSheet(); R(); },
  mealAte: d => { const x = day(d.d), m = { ...(x.meals || {}) }; if (!m[d.s]) return; m[d.s] = { ...m[d.s], ate: !m[d.s].ate }; setDay(d.d, { meals: m }); if (proteinOf(d.d) >= S.profile.protein) setHabit(d.d, 'prot', true); R(); },
  mealAlt: d => { const x = day(d.d), cur = x.meals?.[d.s]?.r, l = allRecipes().filter(r => r.slot.includes(d.s) && r.id !== cur); const r = l[Math.floor(Math.random() * l.length)]; setDay(d.d, { meals: { ...(x.meals || {}), [d.s]: { r: r.id, ate: false } } }); R(); },
  whatToEat: () => { ui.wte = suggestDay(); wteSheet(); },
  wteAlt: d => { const l = allRecipes().filter(r => r.slot.includes(d.s) && !Object.values(ui.wte.c).includes(r)); ui.wte.c[d.s] = l[Math.floor(Math.random() * l.length)]; wteSheet(); },
  wteOk: () => { const x = day(), m = { ...(x.meals || {}) }; SLOTS.forEach(([s]) => m[s] = { r: ui.wte.c[s].id, ate: m[s]?.ate || false }); setDay(T(), { meals: m }); closeSheet(); R(); toast('Menu du jour enregistré. Bon appétit.'); },
  fweek: d => { ui.fweek = add(ui.fweek, +d.v); R(); },
  genWeek: () => {
    const w = ui.fweek; let n = 0;
    for (let i = 0; i < 7; i++) { const d = add(w, i), x = day(d), m = { ...(x.meals || {}) }; const b = suggestDay(); SLOTS.forEach(([s]) => { if (!m[s]?.r && !m[s]?.txt) { m[s] = { r: b.c[s].id, ate: false }; n++; } }); S.days[d] = { ...x, meals: m }; }
    save('days'); R(); toast(n ? n + ' repas proposés. Touche ↻ pour une alternative.' : 'Ta semaine est déjà complète.');
  },
  shopFromMenu: d => {
    const w = d.w || mon(T()), agg = new Map();
    for (let i = 0; i < 7; i++) { const x = day(add(w, i)); for (const [s] of SLOTS) { const r = recipe(x.meals?.[s]?.r); if (r) r.i.forEach(([n, q, u, c]) => { const key = n + '|' + u; const a = agg.get(key) || { n, q: 0, u, c }; a.q += q; agg.set(key, a); }); } }
    if (!agg.size) { toast('Ton menu de cette semaine est vide. Commence par « Compléter la semaine ».'); return; }
    S.groceries = S.groceries.filter(g => !(g.w === w && g.menu && !g.done));
    for (const a of agg.values()) S.groceries.push({ id: uid(), n: a.n, q: (a.u === 'pc' ? Math.ceil(a.q) : Math.round(a.q * 10) / 10) + ' ' + a.u, cat: a.c, done: false, w, menu: 1 });
    save('groceries'); ui.shopW = w; go('food', { food: 'shop' }); toast(agg.size + ' produits ajoutés depuis ton menu');
  },
  shopChk: d => { const g = S.groceries.find(x => x.id === d.id); g.done = !g.done; save('groceries'); R(); },
  shopDel: d => { S.groceries = S.groceries.filter(x => x.id !== d.id); save('groceries'); R(); },
  shopClear: () => { S.groceries = S.groceries.filter(g => !(g.w === ui.shopW && g.done)); save('groceries'); R(); },
  shopCarry: () => { const nw = add(ui.shopW, 7); let n = 0; S.groceries.forEach(g => { if (g.w === ui.shopW && !g.done) { g.w = nw; n++; } }); S.groceries = S.groceries.filter(g => !(g.w === ui.shopW && g.done)); save('groceries'); R(); toast(n ? n + ' produits reportés à la semaine suivante. Rien n\'est perdu.' : 'Tout a été acheté.'); },
  recOpen: d => recSheet(recipe(d.id)),
  recShop: d => { const r = recipe(d.id); r.i.forEach(([n, q, u, c]) => S.groceries.push({ id: uid(), n, q: q + ' ' + u, cat: c, done: false, w: mon(T()) })); save('groceries'); closeSheet(); toast('Ingrédients ajoutés aux courses'); },
  recDel: d => { S.myRecipes = S.myRecipes.filter(r => r.id !== d.id); save('myRecipes'); closeSheet(); R(); },
  recNew: () => sheet(`<h2>Ma recette</h2><form data-f="recNew"><label for="rn">Nom</label><input id="rn" name="n" required>
    <div class="grid2"><div><label for="rs">Moment</label><select id="rs" name="slot">${opt(SLOTS)}</select></div><div><label for="rp">Protéines (g)</label><input id="rp" name="p" type="number" inputmode="numeric"></div><div><label for="rk">Kcal (approx.)</label><input id="rk" name="k" type="number" inputmode="numeric"></div><div><label for="rt">Temps (min)</label><input id="rt" name="t" type="number" inputmode="numeric"></div></div>
    <label for="ri">Ingrédients (un par ligne, ex. « 150 g Blanc de poulet »)</label><textarea id="ri" name="ing" required></textarea><label for="rst">Préparation</label><textarea id="rst" name="s"></textarea>
    <label style="display:flex;gap:10px;align-items:center;color:var(--ink)"><input type="checkbox" name="fe" style="width:auto"> Riche en fer</label><div class="acts"><button class="btn">Ajouter</button></div></form>`),
  fridge: d => { const i = S.fridge.indexOf(d.n); if (i < 0) S.fridge.push(d.n); else S.fridge.splice(i, 1); save('fridge'); R(); },
  fridgeClear: () => { S.fridge = []; save('fridge'); R(); },
  startW: d => {
    if (S.live && !confirmLive()) return;
    const p = S.program[d.v];
    S.live = { day: d.v, start: Date.now(), ex: p.ex.map(e => { const l = lastFor(e.n); return { ...e, sets: Array.from({ length: e.s }, (_, j) => ({ r: '', kg: l?.sets[j]?.kg || l?.sets.at(-1)?.kg || '', ok: false })) }; }) };
    save('live'); go('body', { body: 'seance' });
  },
  setOk: d => { const s = S.live.ex[+d.i].sets[+d.j]; s.ok = !s.ok; if (s.ok && !s.r) s.r = topReps(S.live.ex[+d.i].r) || ''; if (s.ok) ui.restEnd = Date.now() + (S.live.ex[+d.i].rest || S.profile.rest) * 1000; save('live'); R(); },
  setAdd: d => { const e = S.live.ex[+d.i], l = e.sets.at(-1); e.sets.push({ r: '', kg: l?.kg || '', ok: false }); save('live'); R(); },
  liveCancel: (d, el) => { if (el.dataset.sure) { S.live = null; save('live'); R(); } else { el.dataset.sure = 1; el.textContent = 'Sûre ? Rien ne sera enregistré'; } },
  liveEnd: () => {
    const L = S.live, w = { id: uid(), date: T(), day: L.day, dur: Math.round((Date.now() - L.start) / 60000), feel: L.feel || '', note: L.note || '', ex: L.ex.map(e => ({ n: e.n, sets: e.sets.filter(s => s.ok || s.r).map(s => ({ r: +s.r || 0, kg: +String(s.kg).replace(',', '.') || 0 })) })).filter(e => e.sets.length) };
    S.wlog.push(w); S.live = null; setHabit(T(), 'sport', true); save('wlog', 'live'); R();
    sheet(`<h2>Séance terminée.</h2><p class="quote">${w.dur} minutes pour toi. Ton dos, tes fessiers et ton mental te remercient.</p>${w.feel === 'douleur' ? '<p class="info">Tu as noté un inconfort : parles-en à ta kiné avant de reprendre cet exercice.</p>' : ''}<div class="acts"><button class="btn" data-a="closeSheet">Merci</button></div>`);
  },
  exVal: d => { const e = S.program[d.k].ex[+d.i]; e.ok = !e.ok; save('program'); R(); },
  exNew: d => A.exEdit({ k: d.k, i: '' }),
  exEdit: d => {
    const e = d.i === '' ? { s: 3, r: '10-12', rest: 90 } : S.program[d.k].ex[+d.i];
    sheet(`<h2>${d.i === '' ? 'Nouvel exercice' : 'Modifier l\'exercice'}</h2><form data-f="exEdit"><input type="hidden" name="k" value="${d.k}"><input type="hidden" name="i" value="${d.i}">
    <label for="xn">Exercice</label><input id="xn" name="n" value="${esc(e.n || '')}" required>
    <div class="grid3"><div><label for="xs">Séries</label><input id="xs" name="s" type="number" value="${e.s}"></div><div><label for="xr">Répétitions</label><input id="xr" name="r" value="${esc(e.r)}"></div><div><label for="xp">Repos (s)</label><input id="xp" name="rest" type="number" value="${e.rest}"></div></div>
    <label for="xa">Alternative</label><input id="xa" name="alt" value="${esc(e.alt || '')}"><label for="xo">Consigne de ma kiné / coach</label><textarea id="xo" name="note" style="min-height:60px">${esc(e.note || '')}</textarea>
    <label style="display:flex;gap:10px;align-items:center;color:var(--ink)"><input type="checkbox" name="ok" ${e.ok ? 'checked' : ''} style="width:auto"> Validé par ma kiné / mon coach</label>
    <div class="acts">${d.i !== '' ? `<button type="button" class="btn ghost" data-a="exDel" data-k="${d.k}" data-i="${d.i}">Retirer</button>` : ''}<button class="btn">Enregistrer</button></div></form>`);
  },
  exDel: d => { S.program[d.k].ex.splice(+d.i, 1); save('program'); closeSheet(); R(); },
  wOpen: d => { const w = S.wlog.find(x => x.id === d.id); sheet(`<h2>${esc(S.program[w.day]?.name || w.day)}</h2><p class="mut">${fD(w.date, { weekday: 'long', day: 'numeric', month: 'long' })} · ${w.dur} min${w.feel ? ' · ' + esc(w.feel) : ''}</p>${w.ex.map(e => `<div class="row"><div class="grow">${esc(e.n)}</div><span class="sm">${e.sets.map(s => `${s.r}×${s.kg}`).join(' · ')}</span></div>`).join('')}${w.note ? `<p class="info">${esc(w.note)}</p>` : ''}<div class="acts"><button class="btn ghost" data-a="wDel" data-id="${w.id}">Supprimer</button><button class="btn" data-a="closeSheet">Fermer</button></div>`); },
  wDel: (d, el) => { if (el.dataset.sure) { S.wlog = S.wlog.filter(x => x.id !== d.id); save('wlog'); closeSheet(); R(); } else { el.dataset.sure = 1; el.textContent = 'Confirmer'; } },
  measNew: () => sheet(`<h2>Mes mesures</h2><p class="mut">En cm, toutes facultatives. Mesure au même moment de la journée.</p><form data-f="meas"><label for="md">Date</label><input id="md" type="date" name="date" value="${T()}">
    <div class="grid2">${[['glutes', 'Fessiers'], ['hips', 'Hanches'], ['waist', 'Taille'], ['thigh', 'Cuisse'], ['arm', 'Bras'], ...(S.profile.showWeight ? [['weight', 'Poids (kg)']] : [])].map(([n, l]) => `<div><label for="m${n}">${l}</label><input id="m${n}" name="${n}" type="number" step="0.1" inputmode="decimal"></div>`).join('')}</div><div class="acts"><button class="btn">Enregistrer</button></div></form>`),
  photoOpen: d => sheet(`<img data-img="${esc(d.id)}" alt="" style="width:100%;border-radius:18px"><div class="acts"><button class="btn ghost" data-a="photoDel" data-id="${esc(d.id)}">Supprimer</button><button class="btn" data-a="closeSheet">Fermer</button></div>`) || fillImages(),
  photoDel: d => { S.meta.photos = (S.meta.photos || []).filter(x => x !== d.id); IDB.del(d.id).catch(() => { }); save('meta'); closeSheet(); R(); },
  invNew: () => invSheet(), invEdit: d => invSheet(S.invoices.find(x => x.id === d.id)),
  invCycle: d => { const i = S.invoices.find(x => x.id === d.id), o = ['draft', 'sent', 'paid']; i.status = o[(o.indexOf(i.status) + 1) % 3]; if (i.status === 'paid') { i.paidAt = T(); toast('Payée. Bravo.'); } save('invoices'); R(); },
  invDel: d => { S.invoices = S.invoices.filter(x => x.id !== d.id); save('invoices'); closeSheet(); R(); },
  projNew: () => projSheet(), projOpen: d => projSheet(S.projects.find(x => x.id === d.id)),
  projDel: d => { S.projects = S.projects.filter(x => x.id !== d.id); S.tasks.forEach(t => { if (t.proj === d.id) t.proj = null; }); save('projects', 'tasks'); closeSheet(); R(); },
  timeAdd: () => sheet(`<h2>Ajouter du temps de travail</h2><form data-f="time"><div class="grid2"><div><label for="wd">Date</label><input id="wd" type="date" name="date" value="${T()}"></div><div><label for="wm">Minutes</label><input id="wm" name="min" type="number" inputmode="numeric" required></div></div><label for="wl">Sur quoi ?</label><input id="wl" name="label"><div class="acts"><button class="btn">Ajouter</button></div></form>`),
  askWeek: d => weekSheet(d.v === 'next' ? add(mon(T()), 7) : mon(T())),
  askMonth: () => monthSheet(mk(T())),
  goalChk: d => { const list = d.k === 'w' ? S.weeks[mon(T())].goals : S.months[mk(T())][d.k === 'mp' ? 'perso' : 'pro']; const g = list.find(x => x.id === d.id); g.done = !g.done; save(d.k === 'w' ? 'weeks' : 'months'); if (g.done) toast('Objectif atteint. Savoure.'); R(); },
  laterPrompt: d => { S.meta.skip[d.v + ':' + (d.v === 'day' ? T() : d.v === 'week' ? mon(T()) : mk(T()))] = 1; save('meta'); closeSheet(); toast(d.v === 'day' ? 'D\'accord, je ne te le redemande pas aujourd\'hui. Tu le fais quand tu veux.' : d.v === 'week' ? 'D\'accord, je ne te le redemande pas cette semaine. Tu le fais quand tu veux.' : 'D\'accord, je ne te le redemande pas ce mois-ci. Tu le fais quand tu veux.'); },
  review: d => go('bilans', { bp: d.v, bref: T() }),
  stepChk: d => { const g = S.goals.find(x => x.id === d.id); g.steps[+d.i].done = !g.steps[+d.i].done; save('goals'); R(); },
  goalEdit: d => { const g = d.id ? S.goals.find(x => x.id === d.id) : {}; sheet(`<h2>${g.id ? 'Modifier l\'objectif' : 'Nouvel objectif'}</h2><form data-f="goal"><input type="hidden" name="id" value="${g.id || ''}"><label for="gt">Objectif</label><input id="gt" name="title" value="${esc(g.title || '')}" required>
    <div class="grid2"><div><label for="ga">Domaine</label><select id="ga" name="area">${opt(['Business', 'Corps', 'Finances', 'Perso', 'Bien-être'].map(x => [x, x]), g.area)}</select></div><div><label for="gh">Horizon</label><select id="gh" name="horizon">${opt(['3 mois', '6 mois', '1 an', '3 ans', '5 ans'].map(x => [x, x]), g.horizon || '1 an')}</select></div></div>
    <label for="gw">Pourquoi c'est important pour moi</label><input id="gw" name="why" value="${esc(g.why || '')}"><label for="gs">Étapes (une par ligne)</label><textarea id="gs" name="steps">${esc((g.steps || []).map(s => s.t).join('\n'))}</textarea>
    <div class="acts">${g.id ? `<button type="button" class="btn ghost" data-a="goalDel" data-id="${g.id}">Supprimer</button>` : ''}<button class="btn">Enregistrer</button></div></form>`); },
  goalDel: d => { S.goals = S.goals.filter(x => x.id !== d.id); save('goals'); closeSheet(); R(); },
  ideaDel: d => { S.ideas = S.ideas.filter(x => x.id !== d.id); save('ideas'); R(); },
  ideaTask: d => { const i = S.ideas.find(x => x.id === d.id); taskForm({ title: i.t.slice(0, 120), cat: i.tag === 'Business' || i.tag === 'Contenu' ? 'pro' : 'perso' }); },
  bMonth: d => { const x = P(ui.bmonth + '-01'); x.setMonth(x.getMonth() + +d.v); ui.bmonth = mk(k(x)); R(); },
  budNew: () => sheet(`<h2>Entrée ou dépense</h2><form data-f="bud"><div class="chips"><label class="chip on" style="margin:0;color:inherit"><input type="radio" name="type" value="out" checked> Dépense</label><label class="chip" style="margin:0;color:inherit"><input type="radio" name="type" value="in"> Entrée</label></div>
    <div class="grid2"><div><label for="bl">Libellé</label><input id="bl" name="label" required></div><div><label for="ba">Montant (€)</label><input id="ba" name="amount" type="number" step="0.01" inputmode="decimal" required></div><div><label for="bd">Date</label><input id="bd" type="date" name="date" value="${T()}"></div><div><label for="bc">Catégorie</label><select id="bc" name="cat">${opt(['Courses', 'Logement', 'Transport', 'Sport & santé', 'Beauté & self-care', 'Sorties', 'Shopping', 'Abonnements', 'Voyage', 'Pro', 'Épargne', ...envs().filter(e => e.id.startsWith('e')).map(e => e.n), 'Autre'].map(x => [x, x]))}</select></div></div><div class="acts"><button class="btn">Ajouter</button></div></form>`),
  budDel: d => { S.budget = S.budget.filter(x => x.id !== d.id); save('budget'); R(); },
  careRand: () => { ui.care = S.selfcare[Math.floor(Math.random() * S.selfcare.length)]; R(); },
  careDone: () => { setHabit(T(), 'care', true); ui.care = null; toast('Tu as pris soin de toi aujourd\'hui.'); R(); },
  careDel: d => { S.selfcare.splice(+d.i, 1); save('selfcare'); R(); },
  visNew: () => sheet(`<h2>Tableau de vision</h2><form data-f="vis"><label for="vt">Mot, phrase, intention</label><input id="vt" name="t" required placeholder="Ex. Dos fort, esprit libre"><label for="visFile">Image (facultatif, reste sur cet appareil)</label><input id="visFile" type="file" accept="image/*"><div class="acts"><button class="btn">Ajouter</button></div></form>`),
  visOpen: d => { const v = S.vision.find(x => x.id === d.id); sheet(`<h2>${esc(v.t)}</h2><div class="acts"><button class="btn ghost" data-a="visDel" data-id="${v.id}">Retirer</button><button class="btn" data-a="closeSheet">Fermer</button></div>`); },
  visDel: d => { const v = S.vision.find(x => x.id === d.id); if (v?.img) IDB.del(v.img).catch(() => { }); S.vision = S.vision.filter(x => x.id !== d.id); save('vision'); closeSheet(); R(); },
  notifAsk: async () => { try { await Notification.requestPermission(); } catch (e) { } R(); },
  pushOn: async () => { try { toast('Activation…'); await PUSH.enable(); toast('Notifications push activées.'); } catch (e) { PUSH.err = e.message; toast(e.message); } R(); },
  pushOff: async () => { await PUSH.disable(); toast('Notifications push désactivées sur cet appareil.'); R(); },
  pushSync: async () => { try { await PUSH.upload(true); toast('Plan de rappels envoyé.'); } catch (e) { PUSH.err = e.message; } R(); },
  pushTest: async () => { try { toast('Envoi du test…'); const ok = await PUSH.test(); toast(ok ? 'Test lancé : la notification arrive en 1 à 3 minutes.' : 'Plan envoyé. Le test partira au prochain passage (≤ 15 min). Vérifie la permission « Actions » du jeton.'); } catch (e) { PUSH.err = e.message; toast(e.message); } R(); },
  patDel: () => { PUSH.setToken(null); R(); },
  ics: () => downloadText('glow-up-rappels.ics', buildICS(), 'text/calendar'),
  export: () => downloadText('glow-up-os-sauvegarde-' + T() + '.json', JSON.stringify(S), 'application/json'),
  exportCopy: async () => { try { await navigator.clipboard.writeText(JSON.stringify(S)); toast('Sauvegarde copiée. Colle-la dans Notes ou un mail.'); } catch (e) { toast('Copie refusée par l\'appareil. Utilise « Exporter ».'); } },
  importOpen: () => sheet(`<h2>Importer une sauvegarde</h2><p class="mut">Colle le texte d'une sauvegarde, ou choisis le fichier. Par défaut, rien n'est effacé : ce qui manque est ajouté (voyages, tâches, notes…).</p><form data-f="import"><label class="row" style="gap:8px;margin:0 0 10px"><input type="checkbox" name="replace" style="width:auto"> Tout remplacer par cette sauvegarde</label><input type="file" accept=".json,application/json" data-c="importFile" aria-label="Fichier"><label for="ij">Texte</label><textarea id="ij" name="json" required></textarea><div class="acts"><button class="btn">Importer</button></div></form>`),
  resetAsk: () => sheet(`<h2>Tout effacer ?</h2><p>Toutes tes tâches, séances, habitudes et notes seront supprimées, ici et dans ta synchronisation.</p><div class="acts"><button class="btn ghost" data-a="closeSheet">Annuler</button><button class="btn noir" data-a="reset">Oui, tout effacer</button></div>`),
  reset: () => { const keep = S.meta; S = defaults(); S.meta.skip = {}; save(...MODS); closeSheet(); go('today'); toast('Nouveau départ.'); },
  fab: () => sheet(`<h2>Ajouter</h2><div class="grid2" style="margin-top:12px"><button class="card" data-a="organize" style="border:0;margin:0;text-align:left;cursor:pointer;grid-column:1/-1;background:var(--rose)"><h3>Vider ma tête</h3><span class="sm">Écris en vrac, je trie</span></button>${[['newTask', 'Une tâche'], ['newEvent', 'Un rendez-vous'], ['quickIdea', 'Une idée'], ['budNew', 'Une dépense'], ['timeAdd', 'Du temps de travail'], ['focusGo', 'Lancer un focus']].map(([a, l]) => `<button class="card" data-a="${a}" style="border:0;margin:0;text-align:left;cursor:pointer"><h3>${l}</h3></button>`).join('')}</div>`),
  quickIdea: () => go('more', { more: 'ideas' }) || closeSheet()
});
function confirmLive() { toast('Une séance est déjà en cours : termine-la ou abandonne-la d\'abord.'); go('body', { body: 'seance' }); return false; }

Object.assign(C, {
  flowF: el => { const it = ui.flow?.items[+el.dataset.i]; if (it) it[el.dataset.f] = el.value || null; },
  sched: el => { if (!S.profile.schedStart) { S.profile.schedStart = nextMonday(); save('profile'); } S.schedule[el.dataset.wd] = el.value || null; save('schedule'); R(); },
  schedStart: el => { S.profile.schedStart = el.value || ''; save('profile'); R(); },
  setV: el => { const s = S.live.ex[+el.dataset.i].sets[+el.dataset.j]; s[el.dataset.f] = el.value; save('live'); },
  liveF: el => { S.live[el.dataset.f] = el.value; save('live'); },
  exPick: el => { ui.ex = el.value; R(); },
  habName: el => { S.habits[+el.dataset.i].n = el.value; save('habits'); },
  photo: async el => { const f = el.files[0]; if (!f) return; try { const b = await shrink(f), id = 'p' + uid(); await IDB.put(id, b); S.meta.photos = [...(S.meta.photos || []), id]; save('meta'); R(); toast('Photo ajoutée (sur cet appareil)'); } catch (e) { toast('Impossible d\'enregistrer la photo sur cet appareil.'); } },
  importFile: async el => { const f = el.files[0]; if (f) $('#ij').value = await f.text(); }
});

/* ================= RENDU & DÉMARRAGE ================= */
function capAll(root = document) {
  root.querySelectorAll('[data-cap]').forEach(el => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (n.data.trim()) { n.data = n.data.replace(/\S/, c => c.toUpperCase()); break; } });
}
function R(keep = true) {
  const y = scrollY;
  $('#app').innerHTML = V[ui.tab]();
  document.querySelectorAll('nav.tab button').forEach(b => b.classList.toggle('on', b.dataset.v === ui.tab));
  if (keep) scrollTo(0, y);
  else { const a = $('#app'); a.classList.remove('anim'); void a.offsetWidth; a.classList.add('anim'); setTimeout(() => a.classList.remove('anim'), 450); }
  capAll(); fillImages(); refreshSheet();
}
function nextPrompt() { setTimeout(() => { ui.prompted = false; startupPrompts(true); }, 700); }
/* chain = on enchaîne après une réponse. Sinon : une fenêtre fermée sans réponse = plus de question automatique aujourd'hui */
function startupPrompts(chain) {
  if (ui.prompted) return; ui.prompted = true;
  if (!chain && (S.meta.shown || {}).any === T()) return;
  const t = T(), w = mon(t), m = mk(t), sk = S.meta.skip;
  const mg = S.months[m];
  /* Chaque question n'est posée qu'une fois par jour, même si on ferme la fenêtre sans répondre */
  const sh = S.meta.shown || (S.meta.shown = {});
  const ask = (key, fn) => { if (sh[key] === t) return false; sh[key] = t; sh.any = t; save('meta'); fn(); return true; };
  if (!(mg && mg.perso.length + mg.pro.length) && !sk['month:' + m] && ask('month:' + m, () => flowStart('month'))) return;
  if (!(S.weeks[w]?.goals || []).length && !sk['week:' + w] && ask('week:' + w, () => weekSheet(w))) return;
  if (!dayDone(t) && !sk['day:' + t]) ask('day:' + t, organizeSheet);
}
document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el || el.disabled) return;
  const f = A[el.dataset.a]; if (!f) return;
  if (el.tagName === 'BUTTON' || el.tagName === 'A') e.preventDefault();
  f(el.dataset, el);
});
document.addEventListener('change', e => { const el = e.target.closest('[data-c]'); if (el && C[el.dataset.c]) C[el.dataset.c](el); });
document.addEventListener('submit', e => {
  const f = e.target.closest('form[data-f]'); if (!f) return; e.preventDefault();
  const r = F[f.dataset.f](Object.fromEntries(new FormData(f)), f);
  if (r !== false) { if (f.closest('#sheet')) closeSheet(); else f.reset(); R(); }
});
document.addEventListener('input', e => {
  if (e.target.dataset && e.target.dataset.c === 'conv') C.conv(e.target);
  if (e.target.id === 'recQ') { const q = e.target.value.toLowerCase().trim(); document.querySelectorAll('.rec[data-n]').forEach(r => { const rc = recipe(r.dataset.id); r.style.display = !q || r.dataset.n.includes(q) || rc?.i.some(x => x[0].toLowerCase().includes(q)) ? '' : 'none'; }); }
  const chip = e.target.closest('label.chip'); if (chip && e.target.type === 'radio') chip.parentElement.querySelectorAll('label.chip').forEach(c => c.classList.toggle('on', c.contains(c.querySelector(':checked'))));
});
document.addEventListener('change', e => { const chip = e.target.closest('label.chip'); if (chip && e.target.type === 'checkbox') chip.classList.toggle('on', e.target.checked); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });

setInterval(() => {
  if (ui.medEnd) { const s = Math.max(0, Math.round((ui.medEnd - Date.now()) / 1000)), txt = s ? `Méditation : ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : ''; document.querySelectorAll('[id^=medT]').forEach(e => e.textContent = txt);
    if (!s) { const k = ui.medKey; ui.medEnd = 0; try { navigator.vibrate?.([200, 100, 200]); } catch (e) { } const x = day(), sp = { ...(x.spi || {}) }; sp[k] = true; setDay(T(), { spi: sp }); R(); toast('Méditation terminée. Prends ton temps pour revenir.'); notify?.('Méditation terminée', 'Prends ton temps pour revenir.'); } }
  const r = $('#rest'); if (r) { const s = Math.max(0, Math.round((ui.restEnd - Date.now()) / 1000)); r.innerHTML = s ? `Repos : <b>${s}</b> s` : (ui.restEnd && Date.now() - ui.restEnd < 3000 ? '<b>C\'est reparti</b>' : ''); if (ui.restEnd && s === 0 && Date.now() - ui.restEnd < 1100) try { navigator.vibrate?.(300); } catch (e) { } }
}, 1000);
setInterval(reminderLoop, 30000);
let lastDay = T();
setInterval(() => { if (T() !== lastDay) { lastDay = T(); ui.prompted = false; R(); startupPrompts(); } }, 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (T() !== lastDay) { lastDay = T(); ui.prompted = false; } R(); startupPrompts(); renderFocus(); } });

Object.assign(A, {
  syncPull: () => { closeSheet(); GSYNC.first('pull'); },
  syncPush: () => { closeSheet(); GSYNC.first('push'); },
  syncCancel: () => { closeSheet(); GSYNC.off(); R(); },
  syncNow: () => { toast('Synchronisation…'); GSYNC.run().then(() => toast(GSYNC.state === 'ok' ? 'Synchronisé' : GSYNC.status())); },
  syncOff: () => { GSYNC.off(); toast('Synchro désactivée sur cet appareil. Tes données y restent.'); R(); },
  syncRestore: () => sheet(`<h2>Revenir en arrière ?</h2><p class="mut">Cet appareil reprend l'état où il était juste avant sa première synchro. Ce retour sera ensuite synchronisé.</p><div class="acts"><button class="btn ghost" data-a="closeSheet">Annuler</button><button class="btn" data-a="syncRestoreGo">Revenir en arrière</button></div>`),
  syncRestoreGo: () => {
    try { const d = JSON.parse(lsGet('glowos.beforesync')); const n = Date.now(); for (const m of MODS) if (m !== 'meta' && d[m] !== undefined) { S[m] = d[m]; S.meta.at[m] = n; } S.profile = { ...defaults().profile, ...S.profile }; save(...MODS.filter(m => m !== 'meta')); closeSheet(); toast('État précédent restauré.'); R(); }
    catch (e) { toast('Copie introuvable sur cet appareil.'); }
  }
});

R(false); renderFocus(); reminderLoop();
setTimeout(startupPrompts, 600);
initSync();
if ('serviceWorker' in navigator && !window.claude && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
