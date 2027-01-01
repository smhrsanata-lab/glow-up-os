/* GLOW UP OS — synchronisation entre appareils (PC ⇄ téléphone).
   Version GitHub Pages uniquement (adresse …github.io).
   - Les données de l'app sont CHIFFRÉES sur l'appareil (AES-GCM, clé tirée de ta
     phrase secrète par PBKDF2) puis déposées dans la branche « sync-data » du dépôt,
     avec le même jeton GitHub que les notifications.
   - La phrase secrète ne quitte jamais tes appareils : sans elle, le fichier est illisible,
     même sur un dépôt public.
   - Chaque rubrique (tâches, agenda, jours…) garde la date de sa dernière modification :
     la plus récente gagne. Si les deux appareils ont modifié la même rubrique entre deux
     synchros, les éléments sont fusionnés pour ne rien perdre.
   - Les photos (tableau de vision…) restent sur l'appareil où elles ont été ajoutées. */

const SYNC_MAPS = ['days', 'weeks', 'months', 'hlog', 'journal', 'gk', 'hair', 'six'];
const gzip = async (u8, mode) => {
  if (!window.CompressionStream) return null;
  const st = new Blob([u8]).stream().pipeThrough(mode === 'c' ? new CompressionStream('gzip') : new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(st).arrayBuffer());
};
const UNION_MODS = ['trips'];
const plainObj = v => v && typeof v === 'object' && !Array.isArray(v);

/* Fusion d'une rubrique modifiée des deux côtés : rien n'est perdu
   (au pire, un élément supprimé d'un côté réapparaît). */
function syncMergeVal(m, a, b, la, ra) {
  const [nw, old] = ra > la ? [b, a] : [a, b];
  if (Array.isArray(nw) && Array.isArray(old) && [...nw, ...old].every(x => plainObj(x) && x.id != null)) {
    const ids = new Set(nw.map(x => x.id));
    return [...nw, ...old.filter(x => !ids.has(x.id))];
  }
  if (SYNC_MAPS.includes(m) && plainObj(nw) && plainObj(old)) return { ...old, ...nw };
  return nw;
}

const GSYNC = {
  branch: 'sync-data', file: 'state.json',
  state: '', err: '', busy: false, again: false, t: null, keyCache: null,
  get pw() { return lsGet('glowos.syncpw'); },
  get ready() { return lsGet('glowos.syncready') === '1'; },
  get last() { return +lsGet('glowos.syncat') || 0; },
  available() { return !window.claude && !!PUSH.repo && !!window.crypto?.subtle; },
  get on() { return this.available() && !!PUSH.token && !!this.pw && this.ready; },
  seen() { try { return JSON.parse(lsGet('glowos.syncseen') || '{}'); } catch (e) { return {}; } },

  /* ---------- chiffrement ---------- */
  async key(salt) {
    const s = u2b(salt);
    if (this.keyCache && this.keyCache.s === s && this.keyCache.pw === this.pw) return this.keyCache.k;
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(this.pw.normalize('NFC')), 'PBKDF2', false, ['deriveKey']);
    const k = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 310000 }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    this.keyCache = { s, pw: this.pw, k };
    return k;
  },
  async seal(obj, salt) {
    const raw = new TextEncoder().encode(JSON.stringify(obj));
    const z = await gzip(raw, 'c');
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await this.key(salt), z || raw));
    return { v: 1, kdf: 'pbkdf2-sha256-310000', salt: u2b(salt), iv: u2b(iv), z: z ? 1 : 0, at: Date.now(), ct: u2b(ct) };
  },
  async open(env) {
    let u8;
    try { u8 = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64u(env.iv) }, await this.key(b64u(env.salt)), b64u(env.ct))); }
    catch (e) { const x = new Error('Phrase secrète différente de celle de ton autre appareil : rien n\'a été synchronisé.'); x.badPw = true; throw x; }
    if (env.z) { u8 = await gzip(u8, 'd'); if (!u8) throw new Error('Ce navigateur est trop ancien pour lire la synchro.'); }
    return JSON.parse(new TextDecoder().decode(u8));
  },

  /* ---------- GitHub ---------- */
  async get() {
    const r = await fetch(PUSH.api('/contents/' + this.file + '?ref=' + this.branch), { headers: PUSH.headers(), cache: 'no-store' });
    if (r.status === 404) return null;
    if (r.status === 401 || r.status === 403) throw new Error('Jeton GitHub refusé (expiré, ou sans accès « Contents » au dépôt).');
    if (!r.ok) throw new Error('GitHub ne répond pas (' + r.status + '). Nouvel essai bientôt.');
    const j = await r.json();
    let c = j.content;
    if (!c) { // fichier de plus de 1 Mo : on passe par l'API « blobs »
      const b = await fetch(PUSH.api('/git/blobs/' + j.sha), { headers: PUSH.headers(), cache: 'no-store' });
      if (!b.ok) throw new Error('Lecture de la synchro impossible (' + b.status + ').');
      c = (await b.json()).content;
    }
    return { sha: j.sha, env: JSON.parse(atob(c.replace(/\s/g, ''))) };
  },
  async ensureBranch() {
    const m = await fetch(PUSH.api('/git/ref/heads/main'), { headers: PUSH.headers(), cache: 'no-store' });
    if (!m.ok) throw new Error('Création de la branche de synchro impossible (' + m.status + ').');
    const r = await fetch(PUSH.api('/git/refs'), { method: 'POST', headers: PUSH.headers(), body: JSON.stringify({ ref: 'refs/heads/' + this.branch, sha: (await m.json()).object.sha }) });
    if (!r.ok && r.status !== 422) throw new Error('Création de la branche de synchro impossible (' + r.status + ').');
  },
  /* true = envoyé ; false = quelqu'un a écrit entre-temps (on recommence) */
  async put(env, sha, retried) {
    const r = await fetch(PUSH.api('/contents/' + this.file), { method: 'PUT', headers: PUSH.headers(),
      body: JSON.stringify({ message: 'Synchro Glow Up OS', content: btoa(JSON.stringify(env)), branch: this.branch, sha }) });
    if (r.ok) return true;
    if (r.status === 409) return false;
    const msg = await r.text().catch(() => '');
    if (!retried && (r.status === 404 || r.status === 422) && /branch/i.test(msg)) { await this.ensureBranch(); return this.put(env, sha, true); }
    if (r.status === 422) return false; // sha manquant ou périmé
    if (r.status === 401 || r.status === 403) throw new Error('Jeton GitHub refusé (expiré, ou sans accès « Contents : Read and write »).');
    throw new Error('Envoi de la synchro impossible (GitHub ' + r.status + ').');
  },

  /* Une fois par jour : on efface les anciennes copies de la branche de synchro.
     La dernière copie (qui contient TOUTES tes données, bilans compris) est reprise
     telle quelle, au bit près : seul l'historique des copies précédentes disparaît. */
  async squash() {
    const ref = async () => {
      const r = await fetch(PUSH.api('/git/ref/heads/' + this.branch), { headers: PUSH.headers(), cache: 'no-store' });
      if (!r.ok) throw new Error('ref ' + r.status);
      return (await r.json()).object.sha;
    };
    const head = await ref();
    const c = await fetch(PUSH.api('/git/commits/' + head), { headers: PUSH.headers(), cache: 'no-store' });
    if (!c.ok) throw new Error('commit ' + c.status);
    const cj = await c.json();
    if (!(cj.parents || []).length) { lsSet('glowos.squashat', String(Date.now())); return; }
    const n = await fetch(PUSH.api('/git/commits'), { method: 'POST', headers: PUSH.headers(),
      body: JSON.stringify({ message: 'Synchro Glow Up OS (anciennes copies nettoyées)', tree: cj.tree.sha, parents: [] }) });
    if (!n.ok) throw new Error('nouveau commit ' + n.status);
    const nsha = (await n.json()).sha;
    if (await ref() !== head) return; // l'autre appareil vient d'écrire : on réessaiera plus tard
    const u = await fetch(PUSH.api('/git/refs/heads/' + this.branch), { method: 'PATCH', headers: PUSH.headers(), body: JSON.stringify({ sha: nsha, force: true }) });
    if (u.ok) lsSet('glowos.squashat', String(Date.now()));
  },

  /* ---------- fusion ---------- */
  payload() {
    const mods = {};
    for (const m of MODS) if (m !== 'meta') mods[m] = { at: S.meta.at[m] || 0, d: S[m] };
    return { v: 1, skip: S.meta.skip || {}, mods };
  },
  /* mode : 'pull' = prendre les données du cloud, 'push' = envoyer celles de l'appareil */
  merge(remote, mode, seen) {
    let changed = false, upload = mode === 'push' || !remote;
    if (mode === 'push' || !remote) return { changed, upload };
    const rm = remote.mods || {};
    for (const m of MODS) {
      if (m === 'meta') continue;
      const r = rm[m], la = S.meta.at[m] || 0, ra = r ? r.at || 0 : 0, base = seen[m] || 0;
      /* Voyages : jamais remplacés en bloc, toujours fusionnés (un voyage ne se perd pas) */
      if (UNION_MODS.includes(m) && r && Array.isArray(r.d) && Array.isArray(S[m]) && (ra !== la || mode === 'pull')) {
        const u = syncMergeVal(m, S[m], r.d, la, ra), more = u.length > r.d.length;
        if (u.length !== S[m].length || ra > la) { S[m] = u; changed = true; }
        S.meta.at[m] = more ? Date.now() : Math.max(la, ra); if (more) upload = true; else seen[m] = S.meta.at[m];
        continue;
      }
      if (mode === 'pull') {
        if (r) { S[m] = r.d; S.meta.at[m] = ra; seen[m] = ra; changed = true; } else if (la) upload = true;
        continue;
      }
      if (ra === la) { seen[m] = la; continue; }
      const both = base && la > base && ra > base;
      if (both) { S[m] = syncMergeVal(m, S[m], r.d, la, ra); S.meta.at[m] = Date.now(); changed = upload = true; }
      else if (ra > la) { S[m] = r.d; S.meta.at[m] = ra; seen[m] = ra; changed = true; }
      else upload = true;
    }
    const rs = remote.skip || {}, ls = S.meta.skip || {};
    if (Object.keys(rs).some(x => !(x in ls))) { S.meta.skip = { ...rs, ...ls }; changed = true; }
    if (Object.keys(ls).some(x => !(x in rs))) upload = true;
    return { changed, upload };
  },
  applyLocal() {
    S.profile = { ...defaults().profile, ...S.profile };
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { LOCAL_OK = false; }
    if (window.schedulePlan) schedulePlan();
    this.redraw();
  },
  /* On ne redessine pas l'écran pendant que tu écris (ta saisie serait effacée) */
  redraw() {
    clearTimeout(this.rt);
    const a = document.activeElement, typing = a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName);
    if (typing || document.getElementById('sheet')) { this.rt = setTimeout(() => this.redraw(), 2000); return; }
    if (typeof R === 'function') R();
  },

  async run(mode) {
    if (!(mode ? this.available() && PUSH.token && this.pw : this.on)) return;
    if (this.busy) { this.again = true; return; }
    if (navigator.onLine === false) { this.state = 'offline'; this.show(); return; }
    this.busy = true; clearTimeout(this.t); this.t = null;
    try {
      let sent = false;
      for (let i = 0; i < 4 && !sent; i++) {
        const g = await this.get();
        const remote = g ? await this.open(g.env) : null;
        const salt = g ? b64u(g.env.salt) : crypto.getRandomValues(new Uint8Array(16));
        const seen = this.seen();
        const { changed, upload } = this.merge(remote, i ? undefined : mode, seen);
        lsSet('glowos.syncseen', JSON.stringify(seen));
        if (changed) this.applyLocal();
        if (!upload) { sent = true; break; }
        if (await this.put(await this.seal(this.payload(), salt), g ? g.sha : undefined)) {
          for (const m of MODS) if (m !== 'meta') seen[m] = S.meta.at[m] || 0;
          lsSet('glowos.syncseen', JSON.stringify(seen)); sent = true;
        }
      }
      if (!sent) throw new Error('Tes deux appareils ont écrit en même temps. Nouvel essai bientôt.');
      lsSet('glowos.syncat', String(Date.now())); this.state = 'ok'; this.err = '';
      if (Date.now() - (+lsGet('glowos.squashat') || 0) > 864e5) await this.squash().catch(() => { });
    } catch (e) {
      this.state = 'error'; this.err = e.message || String(e);
      if (!mode && !e.badPw) this.soon(60000);
      if (mode) { this.busy = false; this.show(); throw e; }
    }
    this.busy = false; this.show();
    if (this.again) { this.again = false; this.soon(1500); }
  },
  soon(delay = 6000) {
    if (!this.on) return;
    clearTimeout(this.t); this.t = setTimeout(() => this.run().catch(() => { }), delay);
  },
  status() {
    if (!this.on) return '';
    if (this.busy) return 'Synchronisation…';
    if (this.state === 'error') return 'Synchro en pause : ' + this.err;
    if (this.state === 'offline') return 'Hors connexion : la synchro reprendra toute seule.';
    return this.last ? 'Synchronisé à ' + new Date(this.last).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : 'Pas encore synchronisé';
  },
  show() { const el = document.getElementById('syncSt'); if (el) el.textContent = this.status(); },

  /* ---------- mise en route sur un appareil ---------- */
  async setup(pw) {
    lsSet('glowos.syncpw', pw); lsSet('glowos.syncready', null); lsSet('glowos.syncseen', null); this.keyCache = null;
    toast('Vérification…');
    try {
      const g = await this.get();
      if (!g) { await this.first('push'); return; }
      const remote = await this.open(g.env);
      const n = Object.values(remote.mods || {}).filter(x => x.at).length;
      sheet(`<h2>Des données t'attendent</h2>
        <p class="mut">Ton autre appareil a déjà synchronisé ${n} rubrique(s), la dernière fois le ${new Date(g.env.at || 0).toLocaleString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}.</p>
        <p class="sm"><b>Récupérer</b> : cet appareil prend ces données (conseillé si tu commences ici). <b>Envoyer</b> : les données de cet appareil remplacent celles de l'autre.</p>
        <p class="mut sm">Une copie de ce qu'il y a sur cet appareil est gardée : tu pourras revenir en arrière depuis les Réglages.</p>
        <div class="acts"><button class="btn" data-a="syncPull">Récupérer</button><button class="btn ghost" data-a="syncPush">Envoyer</button></div>
        <button class="btn ghost sm wide" style="margin-top:10px" data-a="syncCancel">Annuler</button>`);
    } catch (e) {
      lsSet('glowos.syncpw', null); this.keyCache = null;
      toast(e.message || 'Synchro impossible.'); if (typeof R === 'function') R();
    }
  },
  async first(mode) {
    try { localStorage.setItem('glowos.beforesync', JSON.stringify(S)); } catch (e) { }
    try {
      await this.run(mode);
      lsSet('glowos.syncready', '1');
      toast(mode === 'pull' ? 'Données récupérées. La synchro est active.' : 'Synchro active : tes données sont envoyées.');
    } catch (e) { toast(e.message || 'Synchro impossible.'); }
    if (typeof R === 'function') R();
  },
  off() { for (const k2 of ['glowos.syncpw', 'glowos.syncready', 'glowos.syncseen', 'glowos.syncat']) lsSet(k2, null); this.keyCache = null; clearTimeout(this.t); this.state = ''; }
};

/* Chaque enregistrement déclenche une synchro quelques secondes plus tard */
const saveLocal = save;
save = function (...mods) { saveLocal(...mods); GSYNC.soon(); };
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if (GSYNC.t) GSYNC.run().catch(() => { }); }
  else GSYNC.soon(400);
});
addEventListener('online', () => GSYNC.soon(400));
addEventListener('focus', () => GSYNC.soon(400));
setInterval(() => { if (!document.hidden && !GSYNC.t) GSYNC.soon(50); }, 120000);
setTimeout(() => GSYNC.soon(0), 1200);
