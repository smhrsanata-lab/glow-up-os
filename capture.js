/* GLOW UP OS — tri automatique d'un texte en vrac.
   « rdv kiné mardi 14h, finir le devis urgent, anniversaire de Léa samedi »
   → rendez-vous / event / tâche / sport, avec date, heure et catégorie.
   Fonctionne sur l'appareil, sans IA externe : tout reste modifiable avant d'être rangé. */

const WDAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const MONTHS = [['janv', 1], ['févr', 2], ['fevr', 2], ['fév', 2], ['fev', 2], ['mars', 3], ['avr', 4], ['mai', 5], ['juin', 6], ['juil', 7], ['août', 8], ['aout', 8], ['sept', 9], ['oct', 10], ['nov', 11], ['déc', 12], ['dec', 12]];
const KW = {
  event: /\b(anniv\w*|soir[ée]es?|f[êe]tes?|mariage|concert|expo\w*|vernissage|salon|festival|voyage|vacances|week-?end|brunch|d[îi]ner chez|ap[ée]ro|s[ée]minaire|conf[ée]rence|atelier|spectacle|cin[ée]\w*|th[ée][âa]tre|resto|restaurant|bapt[êe]me|afterwork|pot de d[ée]part|masterclass|webinaire|[ée]v[ée]nement|event|baby ?shower|enterrement|sortie)\b/i,
  rdv: /\b(rdv|rendez[- ]vous|r[ée]union|meeting|call|visio|zoom|appel avec|point avec|m[ée]decin|docteur|dentiste|kin[ée]|ost[ée]o\w*|gyn[ée]co\w*|dermato\w*|ophtalmo\w*|coiffeu\w*|coiffure|esth[ée]ticienne|onglerie|ongles|manucure|banquier|comptable|entretien|d[ée]j(euner)? avec|caf[ée] avec|rencontre avec|consultation|labo(ratoire)?|prise de sang|garage|notaire|avocat)\b/i,
  sport: /\b(salle|sport|s[ée]ance|muscu\w*|pilates|yoga|footing|running|course [àa] pied|gym|fitness|crossfit|natation|piscine|leg day|cardio|entra[îi]nement)\b/i,
  verb: /^(envoyer|appeler|faire|finir|finaliser|pr[ée]parer|[ée]crire|r[ée]diger|relancer|payer|r[ée]pondre|acheter|commander|ranger|r[ée]server|mettre|poster|publier|d[ée]clarer|trier|cr[ée]er|lancer|terminer|v[ée]rifier|imprimer|scanner|nettoyer|laver|cuisiner|r[ée]viser|lire|apprendre|planifier|organiser|contacter|programmer|monter|tourner|filmer|caler|d[ée]poser|r[ée]cup[ée]rer|signer|valider|penser|renvoyer|chercher|trouver|faire le|update|modifier|corriger|retoucher|livrer|facturer|regarder|noter|r[ée]gler)\b/i,
  admin: /\b(urssaf|imp[ôo]ts?|d[ée]claration|assurance|mutuelle|papiers?|admin\w*|caf|dossier|compta\w*|banque|s[ée]cu|contrat|siret|tva|cfe|ameli|pr[ée]fecture)\b/i,
  facture: /\b(factur\w*|devis|paiement|virement|encaiss\w*|impay[ée]s?)\b/i,
  pro: /\b(clients?|projets?|livrables?|maquettes?|shooting|posts?|contenus?|instagram|insta|reels?|tiktok|youtube|newsletter|site|prospect\w*|proposition|offres?|pr[ée]sentation|portfolio|brief|strat[ée]gie|marketing|mails?|e-?mails?|linkedin|business|collab\w*|partenariat|formation|nxtverse|story|stories|carrousel|script|montage|calendrier [ée]ditorial|branding|logo)\b/i,
  perso: /\b(courses|m[ée]nage|lessive|linge|maman|papa|famille|copine|amie?s?|cadeau|appart\w*|maison|cuisine|valise|v[ée]to|chat|chien|skincare|soin|bain|lire|livre|s[œo]eur|fr[èe]re|mamie|papi)\b/i,
  urg: /\b(urgent|asap|au plus vite|vite)\b|!{1,}\s*$/i,
  imp: /\b(important|priorit[ée]|prio)\b/i
};

function mkDate(dd, mm, yy, base) {
  const b = P(base); let y = yy ? (+yy < 100 ? 2000 + +yy : +yy) : b.getFullYear();
  let d = new Date(y, mm - 1, dd);
  if (!yy && d < new Date(b.getFullYear(), b.getMonth(), b.getDate() - 30)) d = new Date(y + 1, mm - 1, dd);
  return isNaN(d) ? null : k(d);
}
function nextWday(base, wd) { let d = base; for (let i = 0; i < 7; i++) { if (P(d).getDay() === wd) return d; d = add(d, 1); } return base; }

function parseFrag(raw, base) {
  let s = ' ' + raw.replace(/\s+/g, ' ').trim() + ' ';
  let date = null, time = null, end = null, est = null, m;
  const cut = re => { const r = s.match(re); if (r) s = s.replace(r[0], ' '); return r; };
  /* durées « 2h de compta », « 30 min » */
  if ((m = cut(/\b(\d{1,2})\s*h\s*(\d{2})?\s+(?=de\b|d')/i))) est = +m[1] * 60 + (+m[2] || 0);
  else if ((m = cut(/\b(\d{1,3})\s*min(utes?)?\b/i))) est = +m[1];
  /* heures */
  if ((m = cut(/\b(?:de\s+)?(\d{1,2})\s*[h:]\s*(\d{2})?\s*(?:-|–|à|a|jusqu'?[àa])\s*(\d{1,2})\s*[h:]\s*(\d{2})?(?![\d\/])/i))) { time = pad(+m[1]) + ':' + (m[2] || '00'); end = pad(+m[3]) + ':' + (m[4] || '00'); }
  else if ((m = cut(/(?:\b(?:à|a|vers|pour|dès)\s+)?\b(\d{1,2})\s*(?:h|:)\s*(\d{2})?(?![\d\/])/i)) && +m[1] < 24) time = pad(+m[1]) + ':' + (m[2] || '00');
  else if (cut(/\b(?:à|a|vers)?\s*midi\b/i)) time = '12:00';
  /* dates */
  const monthRe = new RegExp('\\b(?:le\\s+)?(\\d{1,2}|1er)\\s+(' + MONTHS.map(x => x[0]).join('|') + ')[a-zéû.]*(?:\\s+(\\d{4}))?', 'i');
  if (cut(/\bapr[èe]s[- ]demain\b/i)) date = add(base, 2);
  else if (cut(/\bdemain( matin| soir| midi)?\b/i)) date = add(base, 1);
  else if (cut(/\b(aujourd'?hui|ce soir|ce matin|ce midi|cet? apr[èe]s?[- ]?midi|cet aprem|tout [àa] l'heure|tantôt)\b/i)) date = base;
  else if ((m = cut(/\b(?:le\s+)?(\d{1,2})[\/.](\d{1,2})(?:[\/.](\d{2,4}))?\b/))) date = mkDate(+m[1], +m[2], m[3], base);
  else if ((m = cut(monthRe))) { const mo = MONTHS.find(x => m[2].toLowerCase().startsWith(x[0]))[1]; date = mkDate(m[1] === '1er' ? 1 : +m[1], mo, m[3], base); }
  else if ((m = cut(/\b(?:(?:ce|le|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)\s+)?(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)(\s+prochain)?\b/i))) { date = nextWday(base, WDAYS.indexOf(m[1].toLowerCase())); if (m[2] && date === base) date = add(date, 7); }
  else if ((m = cut(/\b(?:avant\s+)?le\s+(\d{1,2}|1er)\b/i))) { const b = P(base), dn = m[1] === '1er' ? 1 : +m[1]; let d = new Date(b.getFullYear(), b.getMonth(), dn); if (dn < b.getDate()) d = new Date(b.getFullYear(), b.getMonth() + 1, dn); date = k(d); }
  else if (cut(/\b(?:la )?semaine prochaine\b/i)) date = add(mon(base), 7);
  else if (cut(/\bfin (?:du|de) mois\b/i)) { const b = P(base); date = k(new Date(b.getFullYear(), b.getMonth() + 1, 0)); }
  else if (cut(/\bfin de (?:la )?semaine\b/i)) date = add(mon(base), 4);
  if (date) cut(/\b(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)\b/i);
  cut(/\b(matin|soir|aprem|apr[èe]s-midi)\b/i);
  const low = raw.toLowerCase();
  const urg = KW.urg.test(low), imp = KW.imp.test(low) || urg;
  s = s.replace(/\b(urgent|asap|au plus vite|important|priorit[ée]|prio)\b/gi, ' ').replace(/!+/g, ' ');
  let title = s.replace(/\s+/g, ' ').trim()
    .replace(/^(?:(?:je dois|il faut que je|faut que je|je vais|j'ai|penser à|pense à|ne pas oublier de|ne pas oublier|n'oublie pas de|oublie pas de|et|puis|à|a|le|la|de|du|pour|avant)\s+)+/i, '')
    .replace(/^[\s,;:.\-–—]+|[\s,;:.\-–—]+$/g, '').replace(/\s+(à|a|le|de|du|pour|avant|vers)$/i, '').trim();
  title = title.replace(/^(rdv|rendez[- ]vous)\s+(chez\s+(le\s+|la\s+)?|avec\s+)?/i, '') || title;
  title = title.charAt(0).toUpperCase() + title.slice(1);
  let type = 'task';
  if (KW.event.test(low)) type = 'event';
  else if (KW.rdv.test(low)) type = 'rdv';
  else if (KW.sport.test(low)) type = 'sport';
  else if (KW.verb.test(title)) type = 'task';
  else if (time) type = 'rdv';
  const cat = KW.facture.test(low) ? 'facture' : KW.admin.test(low) ? 'admin' : KW.pro.test(low) ? 'pro' : KW.perso.test(low) ? 'perso' : 'pro';
  return { title, date, time, end, est, type, cat, urg, imp };
}

function parseDump(text, mode, base = T()) {
  const frags = text.split(/\n|;|•|·|\s+puis\s+|\s+et ensuite\s+|,(?!\d)|\s+-\s+/i).map(x => x.trim()).filter(Boolean);
  const out = [];
  for (const f of frags) {
    const it = parseFrag(f, base);
    if ((it.title.replace(/[^a-zà-ÿ]/gi, '').length < 3) && out.length) {
      const p = out.at(-1); p.date = p.date || it.date; p.time = p.time || it.time; p.end = p.end || it.end; continue;
    }
    if (!it.title) continue;
    out.push(it);
  }
  for (const it of out) if (!it.date && mode === 'day') it.date = base;
  return out;
}

/* Range les éléments triés dans l'agenda et les tâches */
function saveParsed(items) {
  const n = { task: 0, rdv: 0, event: 0, sport: 0 };
  for (const it of items) {
    if (!it.title) continue;
    if (it.type === 'task' || !it.date) {
      S.tasks.push({ id: uid(), title: it.title, cat: it.cat || 'pro', due: it.date || null, time: it.time || null, est: it.est || null, imp: !!it.imp, urg: !!it.urg, done: false, created: T(), moved: 0, note: it.type !== 'task' ? 'À dater (' + ({ rdv: 'rendez-vous', event: 'event', sport: 'sport' })[it.type] + ')' : '' });
      n.task++;
    } else {
      S.events.push({ id: uid(), title: it.title, date: it.date, start: it.time || '', end: it.end || '', place: '', kind: it.type, remind: it.type === 'rdv' ? 30 : it.type === 'event' ? 60 : 0 });
      n[it.type]++;
    }
  }
  save('tasks', 'events');
  return n;
}
