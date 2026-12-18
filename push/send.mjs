/* Envoie les notifications dues du plan chiffré (branche push-data).
   Secrets : VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, PLAN_PRIVATE_KEY. */
import webpush from 'web-push';
import crypto from 'node:crypto';
import fs from 'node:fs';

const DIR = process.argv[2] || 'data';
const planFile = `${DIR}/plan.json`, sentFile = `${DIR}/sent.json`;
const LATE = 75 * 60000; // une notification en retard de plus de 75 min n'est plus envoyée
const { VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, PLAN_PRIVATE_KEY, SITE_URL } = process.env;
if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY || !PLAN_PRIVATE_KEY) { console.log('Secrets manquants : rien à faire.'); process.exit(0); }
if (!fs.existsSync(planFile)) { console.log('Pas encore de plan : active les notifications dans l\'app.'); process.exit(0); }

const b = s => Buffer.from(s, 'base64url');
function decrypt(p) {
  const ecdh = crypto.createECDH('prime256v1');
  ecdh.setPrivateKey(b(PLAN_PRIVATE_KEY));
  const key = Buffer.from(crypto.hkdfSync('sha256', ecdh.computeSecret(b(p.epk)), Buffer.alloc(0), Buffer.from('glowos-plan-v1'), 32));
  const ct = b(p.ct), d = crypto.createDecipheriv('aes-256-gcm', key, b(p.iv));
  d.setAuthTag(ct.subarray(ct.length - 16));
  return JSON.parse(Buffer.concat([d.update(ct.subarray(0, ct.length - 16)), d.final()]).toString('utf8'));
}

const { sub, items } = decrypt(JSON.parse(fs.readFileSync(planFile, 'utf8')));
const sent = fs.existsSync(sentFile) ? JSON.parse(fs.readFileSync(sentFile, 'utf8')) : {};
const now = Date.now();
webpush.setVapidDetails(SITE_URL || 'https://github.com', VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);

const due = items.filter(i => i.at <= now && now - i.at < LATE && !sent[i.id]);
let n = 0;
for (const i of due) {
  try {
    await webpush.sendNotification(sub, JSON.stringify({ title: i.title, body: i.body, tag: i.id }), { TTL: 3600, urgency: 'high' });
    sent[i.id] = i.at; n++;
  } catch (e) {
    console.log('Échec', e.statusCode || '', (e.body || e.message || '').toString().slice(0, 200));
    if (e.statusCode === 404 || e.statusCode === 410) { console.log('Abonnement expiré : réactive les notifications dans l\'app.'); break; }
  }
}
for (const [id, at] of Object.entries(sent)) if (now - at > 10 * 864e5) delete sent[id];
fs.writeFileSync(sentFile, JSON.stringify(sent));
console.log(`${items.length} rappels dans le plan, ${due.length} dus, ${n} envoyés.`);
