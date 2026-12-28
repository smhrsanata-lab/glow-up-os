# Glow Up OS

Application personnelle (PWA) : journée, agenda, travail en indépendante, Pomodoro, musculation, nutrition, courses, habitudes, bilans.
Hébergée sur GitHub Pages, installable sur l'écran d'accueil de l'iPhone, utilisable hors connexion.

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | page d'entrée, barre de navigation |
| `app.css` | design (crème, beige, rose poudré, chocolat) |
| `data.js` | recettes, programme sportif, habitudes, messages : **modifiable** |
| `data.js` → `GL.HAIR` | planning et guide Cheveux (Corps → Cheveux) |
| `chemin.enc.json` | thème natal, Human Design, Gene Keys : **chiffré**, s'ouvre avec le code personnel |
| `six.enc.json` | Objectifs 6 mois (textes et photos) : **chiffré**, même code personnel |
| `core.js` | stockage, Pomodoro, rappels, export Calendrier |
| `views.js` | tous les écrans et actions |
| `push.js` / `push-config.js` | notifications push (clés publiques seulement) |
| `sync.js` | synchro chiffrée PC ⇄ téléphone (branche `sync-data`) |
| `sw.js` | hors-ligne + réception des notifications |
| `.github/workflows/push.yml` + `push/send.mjs` | envoi des notifications toutes les ~10 min |

## Données

Les données sont stockées **sur le téléphone** (stockage de l'app installée). Exporte une sauvegarde de temps en temps : Plus → Réglages → Exporter.
Sur iPhone, l'app installée a son propre stockage, distinct de Safari : utilise-la toujours depuis son icône.

## Synchro PC ⇄ téléphone

Plus → Réglages & sauvegarde → **Synchro PC ⇄ téléphone**, à faire sur chaque appareil (version …github.io) :
1. colle le même jeton GitHub (celui des notifications : Contents « Read and write ») ;
2. choisis une **phrase secrète** et tape **la même** sur les deux appareils ;
3. sur le 2e appareil, choisis « Récupérer » pour prendre les données du 1er.

Les données sont chiffrées sur l'appareil avec la phrase secrète (AES-GCM, PBKDF2) puis déposées dans la branche `sync-data` : illisibles sans la phrase, même sur un dépôt public. Synchro à l'ouverture, quelques secondes après chaque modification et toutes les 2 minutes. Si les deux appareils modifient la même rubrique entre deux synchros, les éléments sont fusionnés (au pire, un élément supprimé réapparaît). Les photos restent sur l'appareil où elles ont été ajoutées.

Une fois par jour, les anciennes copies de la branche `sync-data` sont effacées : seule la dernière est gardée, telle quelle (elle contient toutes les données, bilans compris). Pour un filet de sécurité daté, utilise l'export.

## Notifications push

1. L'app calcule tes rappels des 8 prochains jours d'après tes données, les **chiffre** et les dépose dans la branche `push-data` avec ton jeton GitHub.
2. GitHub Actions déchiffre le plan (clé privée dans les secrets) et envoie les notifications dues.
3. Quand tu coches ou organises ta journée, le plan est renvoyé et les rappels devenus inutiles disparaissent.

Secrets du dépôt : `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `PLAN_PRIVATE_KEY`.

Jeton à créer (github.com → Settings → Developer settings → Fine-grained tokens) : accès au seul dépôt de l'app, permissions **Contents : Read and write** et **Actions : Read and write**. Il reste uniquement sur ton téléphone.

Limites : GitHub lance l'envoi toutes les ~10 minutes, parfois avec 5 à 20 min de retard. Une notification en retard de plus de 75 min n'est pas envoyée. Si le dépôt ne reçoit aucune activité pendant 60 jours, GitHub suspend la tâche planifiée : utiliser l'app suffit à l'éviter.
