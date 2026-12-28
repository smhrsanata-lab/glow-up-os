/* GLOW UP OS — contenu de référence (modifiable).
   Recettes : valeurs nutritionnelles APPROXIMATIVES par portion.
   Programme : base de travail à faire valider par ta kiné / ton coach. */
window.GL = window.GL || {};

/* Catégories de la liste de courses */
GL.CATS = [
  ['viandes', 'Viandes & œufs'], ['feculents', 'Féculents'], ['legumes', 'Légumes'],
  ['fruits', 'Fruits'], ['laitiers', 'Produits laitiers'], ['epicerie', 'Épicerie'], ['hygiene', 'Hygiène']
];

/* i = [nom, quantité, unité, catégorie] — slot : b petit-déj, l déjeuner, d dîner, s collation */
GL.RECIPES = [
  { id: 'r1', n: 'Overnight oats skyr & fruits rouges', slot: ['b'], p: 35, k: 480, t: 5, fe: 0,
    i: [['Flocons d\'avoine', 60, 'g', 'feculents'], ['Skyr', 200, 'g', 'laitiers'], ['Lait', 100, 'ml', 'laitiers'], ['Fruits rouges', 100, 'g', 'fruits'], ['Graines de chia', 10, 'g', 'epicerie']],
    s: 'Mélange avoine, skyr, lait et chia la veille. Ajoute les fruits rouges le matin.' },
  { id: 'r2', n: 'Omelette épinards & feta, pain complet', slot: ['b', 'd'], p: 30, k: 450, t: 10, fe: 1,
    i: [['Œufs', 3, 'pc', 'viandes'], ['Épinards', 80, 'g', 'legumes'], ['Feta', 30, 'g', 'laitiers'], ['Pain complet', 60, 'g', 'feculents'], ['Tomates', 1, 'pc', 'legumes']],
    s: 'Fais tomber les épinards à la poêle, verse les œufs battus, ajoute la feta. Tomate en accompagnement (vitamine C).' },
  { id: 'r3', n: 'Pancakes protéinés avoine-banane', slot: ['b'], p: 28, k: 500, t: 15, fe: 0,
    i: [['Flocons d\'avoine', 50, 'g', 'feculents'], ['Œufs', 2, 'pc', 'viandes'], ['Bananes', 1, 'pc', 'fruits'], ['Fromage blanc', 150, 'g', 'laitiers'], ['Sirop d\'érable', 10, 'ml', 'epicerie']],
    s: 'Mixe avoine, œufs et banane. Cuis de petits pancakes. Sers avec le fromage blanc et un filet de sirop.' },
  { id: 'r4', n: 'Tartines œufs brouillés & avocat', slot: ['b'], p: 24, k: 470, t: 10, fe: 0,
    i: [['Œufs', 3, 'pc', 'viandes'], ['Avocats', 0.5, 'pc', 'fruits'], ['Pain complet', 70, 'g', 'feculents'], ['Citrons', 0.25, 'pc', 'fruits']],
    s: 'Brouille les œufs à feu doux. Écrase l\'avocat avec du citron sur le pain grillé.' },
  { id: 'r5', n: 'Bowl fromage blanc, granola & kiwi', slot: ['b', 's'], p: 30, k: 420, t: 3, fe: 0,
    i: [['Fromage blanc', 250, 'g', 'laitiers'], ['Granola', 40, 'g', 'epicerie'], ['Kiwis', 2, 'pc', 'fruits']],
    s: 'Fromage blanc, granola, kiwi en morceaux. Prêt en 3 minutes.' },
  { id: 'r6', n: 'Porridge cacao, graines de courge & orange', slot: ['b'], p: 25, k: 520, t: 8, fe: 1,
    i: [['Flocons d\'avoine', 60, 'g', 'feculents'], ['Lait', 250, 'ml', 'laitiers'], ['Cacao non sucré', 10, 'g', 'epicerie'], ['Graines de courge', 20, 'g', 'epicerie'], ['Oranges', 1, 'pc', 'fruits'], ['Skyr', 100, 'g', 'laitiers']],
    s: 'Cuis l\'avoine dans le lait avec le cacao. Ajoute skyr et graines de courge. L\'orange à côté aide l\'absorption du fer végétal.' },
  { id: 'r7', n: 'Wrap œufs, poulet & crudités', slot: ['b', 'l'], p: 38, k: 520, t: 10, fe: 0,
    i: [['Tortillas complètes', 1, 'pc', 'feculents'], ['Œufs', 2, 'pc', 'viandes'], ['Blanc de poulet', 80, 'g', 'viandes'], ['Salade', 30, 'g', 'legumes'], ['Poivrons', 0.5, 'pc', 'legumes']],
    s: 'Œufs brouillés + poulet émincé + crudités dans une tortilla tiède.' },
  { id: 'r8', n: 'Bowl bœuf, riz, haricots verts & poivrons', slot: ['l', 'd'], p: 45, k: 650, t: 20, fe: 1,
    i: [['Bœuf haché 5%', 150, 'g', 'viandes'], ['Riz basmati', 70, 'g', 'feculents'], ['Haricots verts', 150, 'g', 'legumes'], ['Poivrons', 1, 'pc', 'legumes'], ['Sauce soja', 15, 'ml', 'epicerie']],
    s: 'Saisis le bœuf avec ail et soja. Riz + haricots verts vapeur + poivron cru (vitamine C).' },
  { id: 'r9', n: 'Poulet rôti, patate douce & brocolis', slot: ['l', 'd'], p: 45, k: 600, t: 35, fe: 0,
    i: [['Blanc de poulet', 170, 'g', 'viandes'], ['Patates douces', 250, 'g', 'feculents'], ['Brocolis', 200, 'g', 'legumes'], ['Huile d\'olive', 10, 'ml', 'epicerie'], ['Paprika', 1, 'càc', 'epicerie']],
    s: 'Tout au four 200 °C, 25-30 min, avec huile, paprika, sel, poivre.' },
  { id: 'r10', n: 'Chili con carne aux haricots rouges', slot: ['l', 'd'], p: 42, k: 640, t: 35, fe: 1,
    i: [['Bœuf haché 5%', 150, 'g', 'viandes'], ['Haricots rouges', 120, 'g', 'epicerie'], ['Tomates concassées', 200, 'g', 'epicerie'], ['Poivrons', 1, 'pc', 'legumes'], ['Oignons', 1, 'pc', 'legumes'], ['Riz basmati', 50, 'g', 'feculents']],
    s: 'Fais revenir oignon et poivron, ajoute le bœuf, les tomates, les haricots, épices chili. Mijote 20 min.' },
  { id: 'r11', n: 'Wok bœuf, brocolis, poivrons & nouilles', slot: ['l', 'd'], p: 40, k: 620, t: 20, fe: 1,
    i: [['Bœuf (rumsteck)', 150, 'g', 'viandes'], ['Nouilles de blé', 70, 'g', 'feculents'], ['Brocolis', 150, 'g', 'legumes'], ['Poivrons', 1, 'pc', 'legumes'], ['Sauce soja', 15, 'ml', 'epicerie'], ['Gingembre', 5, 'g', 'legumes']],
    s: 'Lamelles de bœuf saisies à feu vif, légumes croquants, nouilles, soja et gingembre.' },
  { id: 'r12', n: 'Salade lentilles, poulet, poivron & persil', slot: ['l'], p: 42, k: 560, t: 15, fe: 1,
    i: [['Lentilles cuites', 200, 'g', 'epicerie'], ['Blanc de poulet', 120, 'g', 'viandes'], ['Poivrons', 1, 'pc', 'legumes'], ['Persil', 10, 'g', 'legumes'], ['Citrons', 0.5, 'pc', 'fruits'], ['Huile d\'olive', 10, 'ml', 'epicerie']],
    s: 'Lentilles + poulet grillé + poivron + persil, vinaigrette citron. Le citron et le poivron apportent de la vitamine C.' },
  { id: 'r13', n: 'Curry poulet, pois chiches & épinards', slot: ['l', 'd'], p: 42, k: 620, t: 30, fe: 1,
    i: [['Blanc de poulet', 150, 'g', 'viandes'], ['Pois chiches', 100, 'g', 'epicerie'], ['Épinards', 100, 'g', 'legumes'], ['Lait de coco light', 100, 'ml', 'epicerie'], ['Pâte de curry', 15, 'g', 'epicerie'], ['Riz basmati', 50, 'g', 'feculents']],
    s: 'Poulet doré, pâte de curry, coco, pois chiches, épinards en fin de cuisson. Avec du riz.' },
  { id: 'r14', n: 'Pâtes complètes bolognaise maison', slot: ['l', 'd'], p: 38, k: 650, t: 30, fe: 1,
    i: [['Bœuf haché 5%', 130, 'g', 'viandes'], ['Pâtes complètes', 80, 'g', 'feculents'], ['Tomates concassées', 200, 'g', 'epicerie'], ['Carottes', 1, 'pc', 'legumes'], ['Oignons', 0.5, 'pc', 'legumes'], ['Parmesan', 10, 'g', 'laitiers']],
    s: 'Sauce bœuf, tomates, carotte râpée, oignon, 20 min. Sur les pâtes, parmesan.' },
  { id: 'r15', n: 'Bowl quinoa, poulet, edamame & crudités', slot: ['l'], p: 45, k: 600, t: 20, fe: 1,
    i: [['Quinoa', 60, 'g', 'feculents'], ['Blanc de poulet', 130, 'g', 'viandes'], ['Edamame', 80, 'g', 'legumes'], ['Concombre', 0.5, 'pc', 'legumes'], ['Carottes', 1, 'pc', 'legumes'], ['Sauce soja', 10, 'ml', 'epicerie']],
    s: 'Quinoa, poulet tranché, edamame, crudités, sauce soja-sésame.' },
  { id: 'r16', n: 'Tacos bœuf, guacamole & salsa', slot: ['d'], p: 36, k: 640, t: 20, fe: 1,
    i: [['Bœuf haché 5%', 140, 'g', 'viandes'], ['Tortillas maïs', 3, 'pc', 'feculents'], ['Avocats', 0.5, 'pc', 'fruits'], ['Tomates', 1, 'pc', 'legumes'], ['Oignons rouges', 0.5, 'pc', 'legumes'], ['Citrons verts', 1, 'pc', 'fruits']],
    s: 'Bœuf épicé, guacamole citron vert, salsa tomate-oignon. Version maison de l\'envie fast-food.' },
  { id: 'r17', n: 'Burger maison & potatoes au four', slot: ['d'], p: 40, k: 720, t: 30, fe: 1,
    i: [['Steak haché 5%', 1, 'pc', 'viandes'], ['Pains burger complets', 1, 'pc', 'feculents'], ['Pommes de terre', 250, 'g', 'feculents'], ['Cheddar', 1, 'tranche', 'laitiers'], ['Salade', 20, 'g', 'legumes'], ['Tomates', 1, 'pc', 'legumes']],
    s: 'Potatoes au four 25 min. Steak à la poêle, cheddar fondu, crudités. L\'envie de fast-food, version maison.' },
  { id: 'r18', n: 'Pizza tortilla poulet & mozzarella', slot: ['d'], p: 38, k: 560, t: 15, fe: 0,
    i: [['Tortillas complètes', 1, 'pc', 'feculents'], ['Blanc de poulet', 100, 'g', 'viandes'], ['Mozzarella', 60, 'g', 'laitiers'], ['Sauce tomate', 50, 'g', 'epicerie'], ['Champignons', 60, 'g', 'legumes'], ['Roquette', 20, 'g', 'legumes']],
    s: 'Tortilla + sauce tomate + poulet + mozza + champignons, 10 min au four. Roquette à la sortie.' },
  { id: 'r19', n: 'Steak, dahl de lentilles corail & salade', slot: ['d'], p: 50, k: 640, t: 25, fe: 1,
    i: [['Bœuf (steak)', 150, 'g', 'viandes'], ['Lentilles corail', 60, 'g', 'epicerie'], ['Lait de coco light', 50, 'ml', 'epicerie'], ['Salade', 50, 'g', 'legumes'], ['Tomates', 1, 'pc', 'legumes']],
    s: 'Lentilles corail cuites 15 min avec coco et curry. Steak saisi. Salade-tomate.' },
  { id: 'r20', n: 'Poêlée poulet, courgettes, champignons & semoule', slot: ['l', 'd'], p: 40, k: 560, t: 20, fe: 0,
    i: [['Blanc de poulet', 150, 'g', 'viandes'], ['Courgettes', 1, 'pc', 'legumes'], ['Champignons', 100, 'g', 'legumes'], ['Semoule complète', 60, 'g', 'feculents'], ['Huile d\'olive', 10, 'ml', 'epicerie']],
    s: 'Poulet et légumes à la poêle, herbes de Provence. Semoule gonflée à l\'eau chaude.' },
  { id: 'r21', n: 'Bouillon bœuf, légumes & vermicelles', slot: ['d'], p: 35, k: 480, t: 25, fe: 1,
    i: [['Bœuf (rumsteck)', 130, 'g', 'viandes'], ['Vermicelles de riz', 60, 'g', 'feculents'], ['Bouillon de bœuf', 1, 'cube', 'epicerie'], ['Pousses de soja', 60, 'g', 'legumes'], ['Coriandre', 5, 'g', 'legumes'], ['Citrons verts', 0.5, 'pc', 'fruits']],
    s: 'Bouillon parfumé (gingembre, badiane), lamelles de bœuf crues ajoutées dans le bol brûlant, vermicelles, herbes, citron vert.' },
  { id: 'r22', n: 'Salade César poulet, sauce yaourt', slot: ['l'], p: 42, k: 520, t: 15, fe: 0,
    i: [['Blanc de poulet', 150, 'g', 'viandes'], ['Salade romaine', 100, 'g', 'legumes'], ['Yaourt grec', 80, 'g', 'laitiers'], ['Parmesan', 15, 'g', 'laitiers'], ['Pain complet', 30, 'g', 'feculents']],
    s: 'Poulet grillé, romaine, croûtons maison, sauce yaourt-parmesan-citron.' },
  { id: 'r23', n: 'Boulettes de bœuf, sauce tomate, épinards & riz', slot: ['l', 'd'], p: 40, k: 640, t: 30, fe: 1,
    i: [['Bœuf haché 5%', 150, 'g', 'viandes'], ['Sauce tomate', 150, 'g', 'epicerie'], ['Épinards', 100, 'g', 'legumes'], ['Riz basmati', 60, 'g', 'feculents'], ['Œufs', 1, 'pc', 'viandes']],
    s: 'Boulettes (bœuf + œuf + herbes) mijotées dans la tomate, épinards en fin de cuisson.' },
  { id: 'r24', n: 'Frittata légumes & chèvre', slot: ['d'], p: 30, k: 450, t: 25, fe: 0,
    i: [['Œufs', 4, 'pc', 'viandes'], ['Courgettes', 1, 'pc', 'legumes'], ['Poivrons', 0.5, 'pc', 'legumes'], ['Chèvre frais', 40, 'g', 'laitiers'], ['Salade', 50, 'g', 'legumes']],
    s: 'Légumes poêlés, œufs battus, chèvre, finis au four 10 min. Salade verte.' },
  { id: 'r25', n: 'Skyr, miel & amandes', slot: ['s'], p: 20, k: 250, t: 2, fe: 0,
    i: [['Skyr', 150, 'g', 'laitiers'], ['Miel', 10, 'g', 'epicerie'], ['Amandes', 15, 'g', 'epicerie']], s: 'Tout dans un bol.' },
  { id: 'r26', n: 'Smoothie banane, beurre de cacahuète & lait', slot: ['s', 'b'], p: 24, k: 420, t: 3, fe: 0,
    i: [['Lait', 300, 'ml', 'laitiers'], ['Bananes', 1, 'pc', 'fruits'], ['Beurre de cacahuète', 15, 'g', 'epicerie'], ['Skyr', 100, 'g', 'laitiers']],
    s: 'Mixe tout. Tu peux ajouter une dose de protéine en poudre si tu en utilises.' },
  { id: 'r27', n: 'Œufs durs, crudités & houmous', slot: ['s'], p: 18, k: 300, t: 10, fe: 0,
    i: [['Œufs', 2, 'pc', 'viandes'], ['Carottes', 1, 'pc', 'legumes'], ['Concombre', 0.5, 'pc', 'legumes'], ['Houmous', 50, 'g', 'epicerie']], s: 'Œufs cuits 9 min, bâtonnets de légumes, houmous.' },
  { id: 'r28', n: 'Cottage cheese & ananas', slot: ['s'], p: 20, k: 220, t: 2, fe: 0,
    i: [['Cottage cheese', 180, 'g', 'laitiers'], ['Ananas', 80, 'g', 'fruits']], s: 'Simple, frais, protéiné.' },
  { id: 'r29', n: 'Galettes de riz, fromage frais & poulet', slot: ['s'], p: 20, k: 250, t: 3, fe: 0,
    i: [['Galettes de riz', 3, 'pc', 'feculents'], ['Fromage frais', 40, 'g', 'laitiers'], ['Blanc de poulet', 60, 'g', 'viandes'], ['Concombre', 0.25, 'pc', 'legumes']], s: 'Tartine et c\'est prêt.' },
  { id: 'r30', n: 'Energy balls avoine, cacahuète & graines de courge', slot: ['s'], p: 10, k: 260, t: 15, fe: 1,
    i: [['Flocons d\'avoine', 40, 'g', 'feculents'], ['Beurre de cacahuète', 20, 'g', 'epicerie'], ['Graines de courge', 15, 'g', 'epicerie'], ['Miel', 10, 'g', 'epicerie'], ['Cacao non sucré', 5, 'g', 'epicerie']],
    s: 'Mélange, forme des boules, 30 min au frais. Se garde 5 jours.' },
  { id: 'r31', n: 'Edamame grillés & clémentine', slot: ['s'], p: 17, k: 230, t: 8, fe: 1,
    i: [['Edamame', 150, 'g', 'legumes'], ['Clémentines', 2, 'pc', 'fruits']], s: 'Edamame poêlés au sel et piment. Les agrumes apportent la vitamine C.' }
];

/* Aliments riches en fer — informations générales, à compléter avec ton médecin. */
GL.IRON = {
  heme: ['Bœuf (steak, haché, rumsteck)', 'Cuisse de poulet (plus riche en fer que le blanc)', 'Œufs (jaune)'],
  plant: ['Lentilles, pois chiches, haricots rouges', 'Graines de courge, sésame', 'Épinards, persil, légumes verts', 'Quinoa, flocons d\'avoine', 'Tofu, edamame', 'Cacao non sucré'],
  boost: ['Associe le fer végétal à une source de vitamine C au même repas : poivron cru, agrumes, kiwi, tomate, persil, brocoli.', 'Le fer de la viande (fer héminique) est mieux absorbé : il aide aussi à absorber le fer végétal du même repas.'],
  avoid: ['Thé et café réduisent l\'absorption du fer : garde-les à distance des repas riches en fer (environ 1 h avant ou après).', 'Le calcium (laitages) en grande quantité au même repas peut réduire l\'absorption : varie les associations.', 'Si tu prends du fer, suis la consigne de ton médecin ou pharmacien pour l\'horaire.']
};

/* Programme 3 jours + Pilates. Charges laissées vides : tu les renseignes. */
GL.PROGRAM = {
  A: { name: 'Fessiers & bas du corps — force', short: 'Bas du corps 1', ex: [
    { n: 'Hip thrust (barre ou machine)', s: 4, r: '8-10', rest: 120, alt: 'Pont fessier au sol lesté' },
    { n: 'Squat gobelet ou presse à cuisses', s: 3, r: '8-10', rest: 120, alt: 'Presse à cuisses' },
    { n: 'Soulevé de terre roumain haltères', s: 3, r: '10', rest: 90, alt: 'Leg curl allongé' },
    { n: 'Fentes arrière', s: 3, r: '10 / jambe', rest: 90, alt: 'Step-up sur banc' },
    { n: 'Abduction machine', s: 3, r: '15', rest: 60, alt: 'Abduction élastique' },
    { n: 'Dead bug', s: 3, r: '8 / côté', rest: 45, alt: 'Respiration + gainage au sol' }
  ] },
  B: { name: 'Dos, épaules & bras + sangle', short: 'Haut du corps', ex: [
    { n: 'Tirage vertical poulie', s: 4, r: '10', rest: 90, alt: 'Tirage vertical prise neutre' },
    { n: 'Rowing assis poulie ou machine', s: 3, r: '10-12', rest: 90, alt: 'Rowing poitrine appuyée' },
    { n: 'Face pull', s: 3, r: '15', rest: 60, alt: 'Oiseau à la poulie' },
    { n: 'Développé épaules haltères assis', s: 3, r: '10', rest: 90, alt: 'Machine développé épaules' },
    { n: 'Élévations latérales', s: 3, r: '12-15', rest: 60, alt: 'Élévations à la poulie' },
    { n: 'Curl biceps haltères', s: 3, r: '12', rest: 60, alt: 'Curl poulie' },
    { n: 'Extension triceps poulie', s: 3, r: '12', rest: 60, alt: 'Dips banc assistés' },
    { n: 'Pallof press', s: 3, r: '10 / côté', rest: 45, alt: 'Gainage latéral genoux' }
  ] },
  C: { name: 'Fessiers & cuisses — volume', short: 'Bas du corps 2', ex: [
    { n: 'Presse à cuisses pieds hauts', s: 4, r: '12', rest: 90, alt: 'Squat gobelet' },
    { n: 'Hip thrust unilatéral ou pont fessier', s: 3, r: '12 / jambe', rest: 75, alt: 'Pont fessier unilatéral au sol' },
    { n: 'Kickback poulie', s: 3, r: '15 / jambe', rest: 60, alt: 'Kickback à quatre pattes' },
    { n: 'Leg curl', s: 3, r: '12', rest: 60, alt: 'Pont fessier pieds sur ballon' },
    { n: 'Leg extension', s: 3, r: '12', rest: 60, alt: 'Fente statique' },
    { n: 'Abduction machine', s: 3, r: '20', rest: 45, alt: 'Marche latérale élastique' },
    { n: 'Gainage latéral', s: 3, r: '30 s / côté', rest: 45, alt: 'Bird dog' }
  ] },
  P: { name: 'Pilates & mobilité (facultatif)', short: 'Pilates', ex: [
    { n: 'Séance Pilates / mobilité', s: 1, r: '30-45 min', rest: 0, alt: 'Marche active 30 min' }
  ] }
};
/* Jours : 0 dim, 1 lun … 6 sam */
GL.SCHEDULE = { 1: 'A', 3: 'B', 5: 'C', 6: 'P' };

GL.HABITS = [
  ['sport', 'Faire du sport'], ['prot', 'Manger assez de protéines'], ['eau', 'Boire de l\'eau'],
  ['supp', 'Compléments selon mes consignes'], ['sleep', 'Dormir suffisamment'], ['proj', 'Travailler sur mes projets'],
  ['learn', 'Lire ou apprendre'], ['care', 'Prendre soin de moi']
];
GL.ESSENTIAL = ['eau', 'prot', 'sleep', 'care'];

GL.SELFCARE = ['Masque visage & 10 min sans écran', 'Bain ou longue douche chaude', 'Marche de 20 min dehors', 'Étirements doux 10 min', 'Appeler une personne que j\'aime', 'Écrire 3 choses dont je suis fière', 'Manucure maison', 'Coucher 30 min plus tôt', 'Playlist + rangement d\'un seul tiroir', 'Lire 15 pages au calme'];

GL.QUOTES = [
  'Tu n\'as pas besoin d\'être parfaite, tu as juste besoin de commencer.',
  '20 minutes aujourd\'hui valent mieux que zéro.',
  'Ton futur toi te remerciera.',
  'Une petite victoire à la fois. C\'est comme ça que tout se construit.',
  'La discipline, c\'est se souvenir de ce que tu veux vraiment.',
  'Tu construis quelque chose de solide. Continue.',
  'Fais-le à moitié s\'il le faut, mais fais-le.',
  'Ta régularité vaut plus que ton intensité.',
  'Aujourd\'hui compte, même s\'il n\'est pas parfait.',
  'Commence petit. Termine fière.'
];
GL.RESCUE = [
  'Tu peux encore sauver ta journée. Choisis une petite victoire.',
  'Rien n\'est perdu. 10 minutes sur une seule tâche, et tu repars.',
  'Journée chargée ? On garde l\'essentiel, et c\'est déjà beaucoup.'
];

/* Découpage anti-procrastination : étapes de 10 à 25 min selon le type de tâche */
GL.SPLIT = {
  pro: [['Ouvrir le dossier et écrire en une phrase le résultat attendu', 10], ['Lister les sous-parties et ce qui manque', 15], ['Produire un premier jet imparfait de la partie 1', 25], ['Avancer la partie 2', 25], ['Relire, corriger, envoyer ou ranger', 15]],
  admin: [['Rassembler les documents nécessaires', 10], ['Remplir la première moitié', 20], ['Remplir le reste', 20], ['Vérifier et envoyer / classer', 10]],
  facture: [['Vérifier les heures / livrables à facturer', 10], ['Créer la facture', 15], ['Envoyer avec un message court', 10]],
  perso: [['Définir la toute première action', 10], ['Faire cette action', 20], ['Décider de la suivante et la planifier', 10]]
};

/* Affirmations d'entrée. [texte, famille] — familles : pos (positive), spi (spirituelle), ciel (thème astral).
   Ne jamais écrire ici de date, d'heure ou de lieu de naissance : ce code est public. L'astrologie est ici une source d'inspiration, pas une prédiction. */
GL.AFFIRM = [
  ['Je suis en sécurité dans mon corps et dans ma vie. Je peux avancer doucement.', 'pos'],
  ['Je n\'ai pas besoin d\'être parfaite pour être fière de moi aujourd\'hui.', 'pos'],
  ['Chaque petite action compte. Je construis ma vie un geste à la fois.', 'pos'],
  ['Je mérite le repos autant que la réussite.', 'pos'],
  ['Mon corps est fort, il a traversé beaucoup. Je le remercie et je le respecte.', 'pos'],
  ['Je choisis le progrès, pas la pression.', 'pos'],
  ['Je peux recommencer à n\'importe quel moment de la journée.', 'pos'],
  ['Ce que je fais aujourd\'hui suffit.', 'pos'],
  ['Je suis capable, créative et digne de tout ce que je construis.', 'pos'],
  ['Je parle de moi avec douceur, comme je parlerais à quelqu\'un que j\'aime.', 'pos'],
  ['Mon énergie est précieuse. Je la donne à ce qui compte vraiment.', 'pos'],
  ['J\'ai le droit de prendre de la place.', 'pos'],
  ['Je suis guidée. Ce qui est pour moi ne passera pas à côté de moi.', 'spi'],
  ['Je confie ce que je ne contrôle pas, et j\'agis sur ce qui m\'appartient.', 'spi'],
  ['Je respire, je me pose, je reviens à moi.', 'spi'],
  ['La gratitude ouvre mon cœur : je remercie pour ce que j\'ai déjà.', 'spi'],
  ['Je suis ancrée. Mes pieds touchent le sol, mon esprit s\'apaise.', 'spi'],
  ['Il y a un temps pour chaque chose. Je fais confiance au timing de ma vie.', 'spi'],
  ['Je prie avec foi et j\'avance avec courage.', 'spi'],
  ['La paix commence en moi, et je la porte partout où je vais.', 'spi'],
  ['Je suis exactement là où je dois être pour grandir.', 'spi'],
  ['Je lâche ce qui me pèse. Je garde ce qui m\'élève.', 'spi'],
  ['Mon calme est ma force. Rien ne presse mon âme.', 'spi'],
  ['Je reçois cette journée comme un cadeau.', 'spi']
];

/* ===== Voyages ===== */
GL.TCATS = [['transport', 'Transport'], ['logement', 'Logement'], ['food', 'Nourriture'], ['act', 'Activités'], ['shop', 'Shopping'], ['autre', 'Imprévus & autres']];
GL.TRIP_CHECK = ['Passeport ou carte d\'identité valides', 'Visa et formalités vérifiés (France Diplomatie)', 'Assurance voyage', 'Carte bancaire sans frais à l\'étranger, banque prévenue', 'Copies des papiers dans le téléphone', 'Billets et réservations enregistrés', 'Forfait ou eSIM pour l\'étranger', 'Adaptateur de prise', 'Médicaments, ordonnances et compléments', 'Exercices validés par ta kiné', 'Chargeur et batterie externe', 'Baskets et tenue de sport'];
GL.TRIP_TIPS = [
  ['Avant de réserver', ['Fixe ton budget total d\'abord, puis répartis-le : transport, logement, nourriture, activités, shopping. Garde environ 10 % pour les imprévus.', 'Vols : compare sur plusieurs comparateurs et active des alertes de prix. Des dates flexibles et des vols en semaine coûtent souvent moins cher. Aucune règle n\'est garantie : les prix bougent.', 'Partir hors saison ou en intersaison, c\'est souvent moins cher et moins de monde.', 'Logement : les séjours d\'une semaine ou plus ont souvent une réduction, et une cuisine fait économiser sur les repas.', 'Formalités (passeport, visa, santé) : vérifie toujours sur France Diplomatie, rubrique « Conseils aux voyageurs », le site officiel.']],
  ['Ton argent sur place', ['Quand un terminal te propose de payer en euros ou en devise locale, choisis la devise locale : la conversion du commerçant est souvent plus chère.', 'Utilise une carte sans frais à l\'étranger et préviens ta banque avant de partir.', 'Retire moins souvent, des montants plus gros, pour limiter les frais fixes par retrait.', 'Garde une petite réserve d\'espèces à part, au cas où.', 'Note chaque dépense dans « Sur place » : l\'app te dit combien tu peux encore dépenser par jour.']],
  ['Bien manger en voyage', ['Repère les plats locaux au poulet ou au bœuf pour tes protéines.', 'Garde des encas pour les trajets : fruits secs, oléagineux, barres protéinées.', 'Les marchés et les adresses fréquentées par les habitants sont souvent meilleurs et moins chers.', 'Bois beaucoup, surtout en avion.']],
  ['Rester toi-même', ['Va dans des lieux vivants qui te font du bien : marchés, cafés animés, quartiers qui bougent.', 'Garde du temps seule pendant le voyage pour recharger.', 'Choisis tes activités au ressenti du ventre (autorité sacrale), pas par obligation.', 'Bouge un peu : marche, ou les exercices validés par ta kiné. Pas besoin de plus.']]
];

/* ===== Prière & méditation ===== */
GL.SPI = [['pm', 'Prière du matin', 'm'], ['pn', 'Prière du midi', 'n'], ['pe', 'Prière du soir', 'e'], ['mm', 'Méditation du matin', 'm'], ['me', 'Méditation du soir', 'e']];
GL.PRAY_TO = [['Mon Dieu, Univers', 'Amen, merci'], ['Mon Dieu', 'Amen'], ['Seigneur', 'Amen'], ['Allah', 'Amine'], ['Univers', 'Merci, merci, merci'], ['', 'Merci']];
GL.PRAY_STEPS = [
  ['1. Te poser', 'Assieds-toi, respire trois fois lentement. Dis à qui tu t\'adresses, simplement : « Mon Dieu… », « Univers… », ou juste « Merci d\'être là ».'],
  ['2. Remercier', 'Dis merci pour 3 choses précises d\'aujourd\'hui ou d\'hier. Plus c\'est précis, plus tu le ressens : « Merci pour le rire avec ma sœur », plutôt que « merci pour tout ».'],
  ['3. Demander ou manifester', 'Dis ce que tu souhaites au présent, comme si c\'était déjà en chemin, puis remercie d\'avance. Ajoute « si c\'est bon pour moi » pour rester ouverte à mieux.'],
  ['4. Confier et terminer', 'Dépose ce qui te pèse : « Je te confie… ». Termine par le mot qui te parle : Amen, Amine, Ainsi soit-il, ou Merci.']
];
GL.MANIF = [
  ['Au présent', '« Je voyage sereinement » plutôt que « J\'espère pouvoir voyager ».'],
  ['En positif', '« Je suis en paix avec l\'argent » plutôt que « Je ne veux plus être à découvert ».'],
  ['Précis', '« J\'ai mis de côté de quoi partir au printemps » plutôt que « J\'ai de l\'argent ».'],
  ['Ressenti', 'Ferme les yeux et ressens la joie comme si c\'était fait. C\'est l\'émotion qui compte, pas les mots parfaits.'],
  ['Merci d\'avance', '« Merci pour… » : la gratitude anticipée remplace le manque par la confiance.'],
  ['Puis agir', 'Fais un petit pas concret, et reste attentive aux opportunités qui se présentent.']
];
GL.MANIF_EX = ['Je voyage sereinement et j\'ai tout l\'argent dont j\'ai besoin.', 'Mon projet grandit et touche les bonnes personnes.', 'Je me sens forte, en paix et en sécurité dans mon corps.', 'Je suis entourée de personnes qui m\'aiment et me soutiennent.', 'Je reçois l\'abondance avec gratitude et je sais la garder.', 'Je prends mes décisions avec calme et confiance.'];
GL.MED = [
  ['Méditation du matin', '5 minutes', ['Assieds-toi confortablement, le dos soutenu si besoin.', 'Respire 5 fois : inspire 4 secondes, expire 6 secondes.', 'Choisis une intention pour ta journée, en une phrase.', 'Imagine-toi la vivre, et ressens la gratitude.', 'Ouvre les yeux doucement, et souris.']],
  ['Méditation du soir', '5 à 10 minutes', ['Allonge-toi ou assieds-toi, lumière douce.', 'Parcours ton corps de la tête aux pieds et relâche chaque zone.', 'Repasse ta journée sans juger, puis dis 3 mercis.', 'À chaque expiration, laisse partir ce qui pèse.', 'Reste quelques respirations dans le calme avant de dormir.']]
];

/* CHEVEUX — planning sur un cycle de 9 semaines : un silk press, puis des soins au naturel.
   GL.HAIR.plan : [jours après le silk press, type]. Les dates se recalculent si tu déplaces le silk press. */
GL.HAIR = {
  start: '2026-12-28', cycle: 63,
  plan: [[0, 'silk'], [12, 'oil'], [21, 'wash'], [30, 'oil'], [38, 'wash'], [46, 'oil'], [54, 'wash']],
  types: {
    silk: { n: 'Silk press', s: 'Suis le guide étape par étape' },
    oil: { n: 'Grand soin', s: 'Bain d\'huile, lavage, masque' },
    wash: { n: 'Lavage', s: 'Lavage doux et masque' }
  },
  /* [nom, détail court, durée, repère] : une seule action par ligne. Le repère garde les cases déjà cochées. */
  steps: {
    silk: [
      ['Shampoing, 2 fois', 'Base Aroma-Zone. Rince.', '10 min', 0],
      ['Après-shampoing', 'Kératine AA, sur les longueurs. Rince.', '3 min', 'a'],
      ['Masque', 'Masque Aroma-Zone. Laisse poser.', '15 min', 1],
      ['Rincer à fond', 'Il ne doit rien rester.', '5 min', 'b'],
      ['Mizani', 'Sur cheveux humides, partout.', '5 min', 2],
      ['Démêler', 'Des pointes vers la racine. Fais 4 à 6 sections.', '15 min', 'c'],
      ['Brushing', 'Vitesse 1, petites mèches bien tendues, jusqu\'à 100 % sec.', '1 h', 3],
      ['Pause', 'Les cheveux doivent être froids et secs.', '1 h', 4],
      ['Tester une mèche', 'Neatly, laisse sécher, lisse à 170 °C. Pas assez lisse ? 190 °C. Mouille-la : elle doit refriser.', '10 min', 5],
      ['Neatly', 'Section par section : 1 ou 2 pschitts, laisse sécher.', '3 min', 'd'],
      ['Lisser', 'Un seul passage par mèche. Jamais 210 ni 230 °C.', '45 min', 6],
      ['Huile', 'Une goutte sur les pointes.', '1 min', 7],
      ['Ce soir', 'Pin curls et bonnet satin.', '10 min', 'e']
    ],
    oil: [
      ['Bain d\'huile', 'Olive ou coco tiède, longueurs et pointes, sous bonnet de douche.', '30 min', 0],
      ['Shampoing, 2 fois', 'Base Aroma-Zone. Rince.', '10 min', 1],
      ['Après-shampoing', 'Kératine AA, sur les longueurs. Rince.', '3 min', 'a'],
      ['Masque', 'Masque Aroma-Zone. Laisse poser, puis rince à fond.', '20 min', 2],
      ['Acticurl', 'Sur cheveux humides.', '5 min', 'b'],
      ['Coiffer', 'Une coiffure souple qui ne tire pas.', '15 min', 3]
    ],
    wash: [
      ['Shampoing', 'Base Aroma-Zone, brosse massante en douceur. Rince.', '10 min', 0],
      ['Après-shampoing', 'Kératine AA, sur les longueurs. Rince.', '3 min', 'a'],
      ['Masque', 'Masque Aroma-Zone. Laisse poser, puis rince à fond.', '20 min', 1],
      ['Acticurl', 'Sur cheveux humides.', '5 min', 'b'],
      ['Coiffer', 'Une coiffure souple qui ne tire pas.', '15 min', 2]
    ]
  },
  grow: [
    ['Tous les soirs', 'Bonnet satin.'],
    ['Chaleur', 'Uniquement le jour du silk press, 190 °C maximum.'],
    ['Pointes', 'Une petite coupe tous les 2 à 4 mois, avec des ciseaux de coiffure ou chez une coiffeuse.'],
    ['Coiffures', 'Jamais serrées. Si ça tire, desserre.'],
    ['Stop chaleur', 'Si des mèches restent raides une fois mouillées ou si ça casse beaucoup.']
  ],
  have: ['Base shampoing Aroma-Zone', 'Après-shampoing Kératine AA', 'Masque Aroma-Zone', 'Mizani 25 Miracle Milk', 'Neatly protection chaleur', 'Activilong Acticurl', 'Lisseur Remington', 'Sèche-cheveux Elle', 'Bonnet satin et épingles'],
  buy: ['Shampoing clarifiant (environ 9 €)', 'Peigne à dents larges, si tu n\'en as pas']
};

/* PRIVÉ — thème natal, Human Design, Gene Keys et notes de santé.
   Rien n'est en clair ici : ces textes sont chiffrés dans chemin.enc.json et s'ouvrent avec le code personnel.
   Une fois ouverts, ils vivent dans S.chemin (sur l'appareil, et dans la synchro chiffrée). */
{
  const priv = k2 => (S.chemin || {})[k2], pub = GL.AFFIRM, tips = GL.TRIP_TIPS, man = GL.MANIF;
  const def = (n, get) => Object.defineProperty(GL, n, { get, configurable: true });
  def('AFFIRM', () => [...pub, ...(priv('AFFIRM') || [])]);
  def('TRIP_TIPS', () => priv('TRIP_TIPS') || tips);
  def('MANIF', () => priv('MANIF') || man);
  for (const n of ['SKY', 'HD', 'GK', 'CAP', 'HDQ']) def(n, () => priv(n) || []);
}
