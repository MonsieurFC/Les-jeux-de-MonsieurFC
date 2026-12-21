// Art isométrique procédural — portage de l'art validé du prototype « aperçu-visuels » (2026-11-15).
// GDD #3 R-MAP-1 : grille isométrique 2:1. Toutes les textures sont générées en canvas 2D (aucun asset externe).
// Convention d'ancrage : chaque texture possède une ancre = point de contact au sol (centre du losange de la tuile).
// ⚠️ ANCRE_ISO est en PIXELS ; Phaser attend des FRACTIONS — passer par appliquerAncre(), jamais setOrigin direct.

export const PALETTE_ISO = {
  ocre: '#d4a94e',
  pierre: '#cfc4b0',
  pierreFonce: '#a89a82',
  pierreSombre: '#8a7a5c',
  laurier: '#6f9448',
  laurierFonce: '#55742f',
  laurierSombre: '#47632a',
  laurierClair: '#86b25c',    // Phase 1 : herbe plus claire pour variations
  laurierTresClair: '#9cc46e', // Phase 1 : herbe très claire (fleurs/soleil)
  terreCuite: '#c06a45',
  terreCuiteFonce: '#a34f30',
  bois: '#8a5a2e',
  boisFonce: '#7a4e28',
  boisSombre: '#5f3f22',
  chaume: '#c9a45c',
  chaumeFonce: '#a3823f',
  eau: '#4a7fb5',
  eauClair: '#5d92c8',
  contour: '#241c12',
  contourClair: '#3a2f1e',
  // Phase 1 : éléments environnementaux
  terre: '#8b6f47',
  terreFonce: '#6b5435',
  sable: '#d4b483',
  sableClair: '#e8c9a0',
  fleurJaune: '#f4d03f',
  fleurBlanche: '#f5f5dc',
  fleurRouge: '#cd5c5c',
  rocher: '#7d7d7d',
  rocherFonce: '#5a5a5a',
  ombrePortee: 'rgba(20, 15, 8, 0.35)', // Ombre directionnelle (soleil haut-gauche)
};

// Ancre (origine) de chaque texture, en pixels : point posé sur le CENTRE du losange de la tuile.
export const ANCRE_ISO = {
  't-herbe': [56, 28], // losange 112×56 (centre) + tranche de terrain de 12 px sous le losange
  'b-site': [36, 42],
  'v-hutte': [70, 90],
  'v-insula': [68, 108],   // Phase B : centre du losange de base iso (canvas 140×140)
  'v-buisson': [28, 34],
  'v-arbre': [36, 84],
  'h-gaulois-a': [10, 26],
  'h-gaulois-b': [10, 26],
  'h-romain-a': [10, 26],
  'h-romain-b': [10, 26],
  'b-route': [72, 56],
  'b-temples': [80, 74],
  'b-aqueduc': [80, 74],
  'b-thermes': [75, 92],
  'b-egout': [70, 80],
  'b-latrines': [65, 78],
  'b-amphitheatre': [88, 66],
  'b-theatre': [84, 74],
  'b-cirque': [120, 110], // refait 2026-11-29 : pied du mur côté spectateur (ovale 240×136)
  // Itération carte du 2026-11-28 :
  'c-champ': [56, 28],       // losange 112×56 + tranche (même géométrie que t-herbe)
  'r-segment': [56, 28],     // losange de pavement pleine tuile
  't-pave': [56, 28],        // dalle de pierre sous les insula romaines (même géométrie que t-herbe)
  'v-borne': [22, 36],       // pied de la borne milliaire
  'a-segment': [60, 84],     // arcade à l'échelle d'une tuile (ligne suivant la pente iso)
  'a-tete': [60, 104],       // château d'eau terminal
  // Retours enseignant du 2026-11-28 : bétail des champs + camp romain de la légion.
  'v-mouton': [14, 20],      // pied du mouton (petit animal)
  'v-vache': [18, 26],       // pied de la vache
  'v-camp': [150, 190],      // centre du prétoire du camp (empreinte ~3 tuiles sur 2)
  // S2-T2 « vie sur la carte » (2026-12-03) : variantes d'herbe, fumée du camp, eau animée.
  't-herbe-b': [56, 28],     // même géométrie que t-herbe (motif de brins décalé)
  't-herbe-c': [56, 28],     // idem, second motif
  't-herbe-d': [56, 28],     // Phase 4 : vert délavé + taches ocre (transition vers les champs)
  // v21 (2026-12-21) : les variantes de tranche '-aucune' / '-gauche' / '-droite' des tuiles de
  // sol n'ont PAS d'entrée ici — appliquerAncre() hérite de l'ancre de la tuile de base (même losange).
  'v-fumee': [20, 20],       // bouffée de fumée diffuse (centre)
  'a-eau': [60, 84],         // reflet du chenal — aligné exactement sur segmentAqueduc (même gabarit/ancre)
  'a-conduite': [56, 28],    // chenal de pierre au sol (aqueduc → thermes/latrines) — losange pleine tuile comme r-segment
  'a-eau-conduite': [56, 28], // reflet du chenal secondaire — même gabarit que a-conduite
  'v-eau-bassin': [20, 11],  // reflet du bassin des thermes (v9 : même gabarit iso que l'eau du sprite)
  // Phase 1 (2026-12-06) : éléments environnementaux denses
  'v-rocher': [16, 20],      // rocher au sol
  'v-sousbois': [20, 24],    // sous-bois/fougères
  'v-fleur': [12, 18],       // fleur sauvage
  // Phase 2 (2026-12-06) : densité « vie rurale » (meules, puits, amphores, herbes hautes)
  'v-meule': [22, 33],       // meule de foin (base)
  'v-puits': [24, 42],       // puits du village (base du cyndre)
  'v-amphore': [15, 23],     // pile d'amphores (base)
  'v-herbe': [15, 20],       // touffe d'herbe haute (base)
  // Phase 3 (2026-12-06) : clôture, étal de marché, gerbes de blé
  'v-cloture': [28, 27],     // clôture bois (base)
  'v-etale': [26, 42],       // étal de marché (base de la table)
  'v-ble': [17, 37],         // gerbes de blé (base)
  // Phase 6 (2026-12-06) : vie de rue
  'v-poule': [10, 16],       // poule (base des pattes)
  'v-chat': [12, 14],        // chat (base des pattes)
  // Phase C (2026-12-06) : marchands de la voie romaine
  'm-marchand-a': [11, 28],  // marchand (base des pieds)
  'm-marchand-b': [11, 28],  // variante (tunique rousse)
};

// Bâtiments « multi-tuiles » (itération playtest 2026-11-28) : id → facteur d'échelle.
// v7 (2026-12-08, directive enseignant « les monuments doivent être PLUS GROS que les insulas ») :
// l'agrandissement passe du nearest-neighbour au RENDU VECTORIEL TRUE-SCALE (le générateur reçoit
// ech et fait ctx.scale — détails fins des colonnes/arcades préservés, rien n'est étiré). L'original
// 'b-<id>' reste intact pour les icônes du menu (generer appelle fn() → ech=1).
// Facteurs : les 5 grands monuments (temples/thermes/amphithéâtre/théâtre/cirque) passment aux
// environs de ×2 pour dominer nettement les insulas (~112 px) ; égout/latrines (services sur une
// tuile) conservent leur taille calibrée. Cirque limité à ×1,3 : bord ouest de carte.
export const MULTI_TUILES = {
  temples: 2.0,
  thermes: 2.0,
  egout: 0.88,
  latrines: 0.84,
  amphitheatre: 2.1,
  theatre: 2.0,
  cirque: 1.95, // v8 (directive enseignant ×1,5 sur le ×1,3 de v7) : remplit l'espace encerclé thermes–hutte C ; le mur reste dans le losange (bord O)
};

// Applique l'ancre (pixels → fraction attendue par Phaser) à une image. À utiliser partout où ANCRE_ISO sert.
export function appliquerAncre(image, cle) {
  let ancre = ANCRE_ISO[cle];
  if (!ancre) {
    // v21 (2026-12-21) : les variantes de tranche des tuiles de sol ('-aucune', '-gauche',
    // '-droite') héritent de l'ancre de la tuile de base — géométrie du losange identique.
    ancre = ANCRE_ISO[cle.replace(/-(aucune|gauche|droite)$/, '')];
  }
  if (!ancre) return image.setOrigin(0.5, 0.5);
  return image.setOrigin(ancre[0] / image.width, ancre[1] / image.height);
}

function mkCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return { c, ctx: c.getContext('2d') };
}

function losange(ctx, cx, cy, hw, hh) {
  ctx.beginPath();
  ctx.moveTo(cx, cy - hh);
  ctx.lineTo(cx + hw, cy);
  ctx.lineTo(cx, cy + hh);
  ctx.lineTo(cx - hw, cy);
  ctx.closePath();
}

// Phase 3 (2026-12-06) : ombre DIRECTIONNELLE — soleil en haut-gauche, ombre étirée vers
// bas-droite (comme Pharaon). Deux ellipses superposées : la touche au sol + la trainée.
function ombre(ctx, cx, cy, rx, ry = 6) {
  ctx.fillStyle = 'rgba(20,15,8,0.38)';
  ctx.beginPath();
  ctx.ellipse(cx + rx * 0.45, cy + ry * 0.35, rx * 1.35, ry * 0.85, 0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(20,15,8,0.30)';
  ctx.beginPath();
  ctx.ellipse(cx + rx * 0.15, cy, rx * 0.9, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

// ————— Phase B (2026-12-06) : boîte isométrique réutilisable —————
// Dessine un parallélépipède rectangle en perspective iso : losange supérieur (toit) + deux faces
// latérales (gauche éclairée, droite à l'ombre). x,y = centre du losange de base (au sol), hw,hh =
// demi-largeurs du losange, h = hauteur px. couleurs : { haut, gauche, droite } (chaîne CSS).
// Sert de primitive pour hutte, insula, temples, thermes, amphithéâtre, théâtre, cirque, camp.
function boiteIso(ctx, x, y, hw, hh, h, couleurs = {}) {
  const C = PALETTE_ISO;
  const { haut = C.pierre, gauche = C.pierreFonce, droite = C.pierreSombre } = couleurs;
  // Losange supérieur (toit)
  ctx.fillStyle = haut;
  losange(ctx, x, y - h, hw, hh); ctx.fill();
  // Face gauche (éclairée)
  ctx.fillStyle = gauche;
  ctx.beginPath();
  ctx.moveTo(x - hw, y - h); ctx.lineTo(x, y - h + hh); ctx.lineTo(x, y + hh); ctx.lineTo(x - hw, y);
  ctx.closePath(); ctx.fill();
  // Face droite (ombre)
  ctx.fillStyle = droite;
  ctx.beginPath();
  ctx.moveTo(x + hw, y - h); ctx.lineTo(x, y - h + hh); ctx.lineTo(x, y + hh); ctx.lineTo(x + hw, y);
  ctx.closePath(); ctx.fill();
  // Contour du losange supérieur
  ctx.strokeStyle = C.contourClair; ctx.lineWidth = 1;
  losange(ctx, x, y - h, hw, hh); ctx.stroke();
}

// ————— Rework « Pharaon » v2 (2026-12-06) : toolkit des faces isométriques —————
// Constat : façades et ouvertures dessinées en axes écran (fillRect) ne respectent PAS la
// perspective iso. Tout élément posé sur une face d'une boîte doit passer par ptFace/rectFace
// (parallelogrammes alignés sur la pente 2:1 de la face), comme dans Pharaon.

// Point sur la face d'une boîte posée à (cx, baseY), demi-losanges (hw, hh), hauteur totale h.
// face 'g' = gauche (éclairée), 'd' = droite (ombre). u = le long de la face (0 = angle avant,
// 1 = angle arrière) ; v = hauteur en px AUDessus de la base de la face (v = h → sommet).
function ptFace(cx, baseY, hw, hh, h, face, u, v) {
  const s = face === 'g' ? -1 : 1;
  return { x: cx + s * hw * u, y: baseY - hh * u - v };
}

// Rectangle (ou trapèze si v0/v1 différents) dans le plan d'une face iso — jamais de fillRect.
function rectFace(ctx, cx, baseY, hw, hh, h, face, u0, v0, u1, v1, couleur) {
  const a = ptFace(cx, baseY, hw, hh, h, face, u0, v0);
  const b = ptFace(cx, baseY, hw, hh, h, face, u1, v0);
  const c = ptFace(cx, baseY, hw, hh, h, face, u1, v1);
  const d = ptFace(cx, baseY, hw, hh, h, face, u0, v1);
  ctx.fillStyle = couleur;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y);
  ctx.closePath(); ctx.fill();
}

// Ouverture en arche dans le plan d'une face iso : montants verticaux + cintre en quadratique
// dont la bosse reste « dans » le plan iso (l'axe v d'une face est vertical à l'écran, l'axe u
// suit la pente 2:1 — le cintre est donc une demi-ellipse inclinée, jamais un arc droit écran).
// v0 = seuil, v1 = retombée du cintre ; la clé de voûte dépasse v1 de ~le rayon de l'arche.
function archeFace(ctx, cx, baseY, hw, hh, h, face, u0, v0, u1, v1, couleur) {
  const a = ptFace(cx, baseY, hw, hh, h, face, u0, v0);
  const b = ptFace(cx, baseY, hw, hh, h, face, u1, v0);
  const c = ptFace(cx, baseY, hw, hh, h, face, u1, v1);
  const d = ptFace(cx, baseY, hw, hh, h, face, u0, v1);
  const mil = { x: (c.x + d.x) / 2, y: (c.y + d.y) / 2 };
  const rayon = (u1 - u0) * Math.sqrt(hw * hw + hh * hh) * 0.5; // demi-arche en px de face
  ctx.fillStyle = couleur;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(d.x, d.y);
  ctx.quadraticCurveTo(mil.x, mil.y - 2 * rayon, c.x, c.y); // Bezier : B(0.5) = clé de voûte
  ctx.lineTo(b.x, b.y);
  ctx.closePath(); ctx.fill();
}

// Colonne iso (romaine) : socle losange + fût vertical bicolore (soleil haut-gauche) +
// chapiteau (abaque losange + tailloir). (x, yBase) = centre du socle au sol.
function colonneIso(ctx, x, yBase, w, h, opts = {}) {
  const C = PALETTE_ISO;
  const { clair = C.pierre, sombre = C.pierreFonce } = opts;
  ctx.fillStyle = sombre;
  losange(ctx, x, yBase, w * 0.72, w * 0.36); ctx.fill(); // socle
  ctx.fillStyle = clair;
  ctx.fillRect(x - w / 2, yBase - h, w, h); // fût
  ctx.fillStyle = sombre;
  ctx.fillRect(x + w * 0.18, yBase - h, w * 0.32, h); // face ombrée du fût
  ctx.strokeStyle = 'rgba(90,75,55,0.45)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x - w * 0.16, yBase - h + 2); ctx.lineTo(x - w * 0.16, yBase - 2); ctx.stroke(); // cannelure
  ctx.fillStyle = clair;
  ctx.beginPath(); ctx.ellipse(x, yBase - h, w * 0.55, w * 0.26, 0, 0, Math.PI * 2); ctx.fill(); // echinus
  ctx.fillStyle = sombre;
  losange(ctx, x, yBase - h - 2, w * 0.8, w * 0.4); ctx.fill(); // abaque
}

// Toit en croupe (hip roof) iso : quatre pans triangulaires convergents vers un faitage court ;
// on voit les deux pans avant (gauche éclairé / droite ombré), rangées de tuiles parallèles
// aux arêtes faîtières latérales. (cx, baseY) = centre du losange DES EAVES au niveau du sommet
// des murs ; rh = hauteur du faîtage au-dessus de ce losange ; o = surplomb des eaves.
function toitIso(ctx, cx, baseY, hw, hh, rh, opts = {}) {
  const C = PALETTE_ISO;
  const { panG = C.terreCuite, panD = C.terreCuiteFonce, o = 6 } = opts;
  const apex = { x: cx, y: baseY - rh };
  const F = { x: cx, y: baseY + hh + o * 0.5 };   // angle avant des eaves
  const L = { x: cx - hw - o, y: baseY };          // angle gauche
  const R = { x: cx + hw + o, y: baseY };          // angle droit
  // Correctif iso v6 (2026-12-08, retour enseignant « le toit ne suit pas ») : pans ARRIÈRE.
  // Quand le toit est plus bas que le losange des eaves (rh < hh), l'angle arrière B = (cx, baseY-hh)
  // domine le faîtage : les deux pans postérieurs restent VISIBLES au-delà des arêtes avant. Sans
  // eux, le sommet des murs/entablement transparaissait à travers la tente ouverte = encoche claire
  // au sommet du toit (temple rh=20<hh=30, thermes rh=18<hh=22, abri des latrines rh=10<hh=12).
  // Si rh ≥ hh (insula rh=26>hh=23) les pans arrière projetteraient AU-DESSUS du faîtage (artefact) :
  // on ne les dessine que quand rh < hh.
  if (rh < hh) {
    const B = { x: cx, y: baseY - hh };            // angle arrière des eaves
    ctx.fillStyle = panD;
    ctx.beginPath(); ctx.moveTo(L.x, L.y); ctx.lineTo(B.x, B.y); ctx.lineTo(apex.x, apex.y); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(apex.x, apex.y); ctx.lineTo(B.x, B.y); ctx.lineTo(R.x, R.y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(25,12,6,0.22)'; // assombris : pans arrière tournés dos au soleil (haut-gauche)
    ctx.beginPath(); ctx.moveTo(L.x, L.y); ctx.lineTo(B.x, B.y); ctx.lineTo(apex.x, apex.y); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(apex.x, apex.y); ctx.lineTo(B.x, B.y); ctx.lineTo(R.x, R.y); ctx.closePath(); ctx.fill();
    // Rangées de tuiles parallèles aux eaves arrière (B→L et B→R)
    ctx.strokeStyle = 'rgba(60,25,12,0.35)'; ctx.lineWidth = 1;
    for (const t of [0.35, 0.65]) {
      ctx.beginPath();
      ctx.moveTo(L.x + (apex.x - L.x) * t, L.y + (apex.y - L.y) * t);
      ctx.lineTo(B.x + (apex.x - B.x) * t, B.y + (apex.y - B.y) * t);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(B.x + (apex.x - B.x) * t, B.y + (apex.y - B.y) * t);
      ctx.lineTo(R.x + (apex.x - R.x) * t, R.y + (apex.y - R.y) * t);
      ctx.stroke();
    }
    // Arête arrière (faîtage sommet → angle arrière), comme les trois arêtes avant ci-dessous
    ctx.strokeStyle = C.contourClair; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(apex.x, apex.y); ctx.lineTo(B.x, B.y); ctx.stroke();
  }
  ctx.fillStyle = panG;
  ctx.beginPath(); ctx.moveTo(apex.x, apex.y); ctx.lineTo(L.x, L.y); ctx.lineTo(F.x, F.y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = panD;
  ctx.beginPath(); ctx.moveTo(apex.x, apex.y); ctx.lineTo(F.x, F.y); ctx.lineTo(R.x, R.y); ctx.closePath(); ctx.fill();
  // Rangées de tuiles : traits parallèles aux arêtes de rive (L→F et F→R), en montant vers le faîtage
  ctx.strokeStyle = 'rgba(90,40,20,0.4)'; ctx.lineWidth = 1;
  for (const t of [0.3, 0.55, 0.8]) {
    ctx.beginPath();
    ctx.moveTo(L.x + (apex.x - L.x) * t, L.y + (apex.y - L.y) * t);
    ctx.lineTo(F.x + (apex.x - F.x) * t, F.y + (apex.y - F.y) * t);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(F.x + (apex.x - F.x) * t, F.y + (apex.y - F.y) * t);
    ctx.lineTo(R.x + (apex.x - R.x) * t, R.y + (apex.y - R.y) * t);
    ctx.stroke();
  }
  // Arêtes (rivets de faîtage latéraux + avant)
  ctx.strokeStyle = C.contourClair; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(apex.x, apex.y); ctx.lineTo(L.x, L.y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(apex.x, apex.y); ctx.lineTo(F.x, F.y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(apex.x, apex.y); ctx.lineTo(R.x, R.y); ctx.stroke();
}

// ————— Tuile d'herbe isométrique (losange 112×56 + tranche de terrain) —————
// Phase 1 : version enrichie avec texture, fleurs, variations de teinte
// v21 (2026-12-21, bug enseignant « bâtons bruns sur l'herbe ») : paramètre `plat` — la tranche
// de terre (extrusion 12 px) n'est cuite QUE sur les tuiles du bord sud-est (liseré du plateau).
// Sur les tuiles intérieures, la tranche est toujours cachée par la voisine sud-est… SAUF quand
// celle-ci est rabaissée par v5/profSol sous un monument (depth ancre×10+5 < depth naturelle de la
// tuile nord-ouest voisine) : la tranche dépassait alors en plein milieu de l'herbe (barre brune
// diagonale cerclée par l'enseignant). Rendu inchangé ailleurs : la tranche intérieure n'était pas visible.
function tuileHerbeGrande(tranche = 'les-deux') {
  const C = PALETTE_ISO;
  const HW = 56, HH = 28, TRANCHE = 12;
  const { c, ctx } = mkCanvas(112, tranche === 'aucune' ? HH * 2 : (HH * 2) + TRANCHE);
  if (tranche === 'les-deux' || tranche === 'gauche') {
    // Face gauche (extrusion bas-gauche) — couvre la voisine (r+1, c)
    ctx.fillStyle = C.terreFonce;
    ctx.beginPath();
    ctx.moveTo(0, HH); ctx.lineTo(HW, HH * 2); ctx.lineTo(HW, HH * 2 + TRANCHE); ctx.lineTo(0, HH + TRANCHE);
    ctx.closePath(); ctx.fill();
  }
  if (tranche === 'les-deux' || tranche === 'droite') {
    // Face droite (extrusion bas-droit) — couvre la voisine (r, c+1)
    ctx.fillStyle = C.terre;
    ctx.beginPath();
    ctx.moveTo(HW, HH * 2); ctx.lineTo(112, HH); ctx.lineTo(112, HH + TRANCHE); ctx.lineTo(HW, HH * 2 + TRANCHE);
    ctx.closePath(); ctx.fill();
  }
  // Face supérieure : herbe avec texture
  ctx.fillStyle = C.laurier;
  losange(ctx, HW, HH, HW, HH); ctx.fill();
  ctx.fillStyle = '#638a40';
  losange(ctx, HW, HH, HW - 5, HH - 3); ctx.fill();
  // Texture : taches plus claires/foncées (phase 1, densifiées phase 5)
  let etat = 42; // graine fixe
  const rnd = (n) => { etat = (etat * 1103515245 + 12345) % 2147483648; return Math.floor(etat / 65536) % n; };
  ctx.fillStyle = C.laurierClair;
  for (let i = 0; i < 16; i += 1) ctx.fillRect(10 + rnd(92), 8 + rnd(40), 4, 3);
  ctx.fillStyle = C.laurierSombre;
  for (let i = 0; i < 12; i += 1) ctx.fillRect(15 + rnd(82), 12 + rnd(32), 3, 2);
  // Brins d'herbe (phase 5 : plus nombreux)
  ctx.fillStyle = C.laurierSombre;
  const brins = [[22, 24], [70, 18], [46, 38], [88, 30], [34, 14], [60, 44], [96, 22], [16, 34],
    [52, 26], [80, 42], [26, 46], [64, 12], [42, 32], [90, 16]];
  for (const [x, y] of brins) ctx.fillRect(x, y, 3, 2);
  ctx.fillStyle = C.laurierClair;
  for (const [x, y] of [[40, 20], [76, 36], [28, 42], [58, 34], [84, 24], [20, 18]]) ctx.fillRect(x, y, 2, 2);
  // Fleurs sauvages (phase 1) — densifiées phase 5
  ctx.fillStyle = C.fleurJaune;
  ctx.fillRect(32, 26, 2, 2); ctx.fillRect(78, 32, 2, 2); ctx.fillRect(50, 42, 2, 2);
  ctx.fillStyle = C.fleurBlanche;
  ctx.fillRect(54, 18, 2, 2); ctx.fillRect(88, 38, 2, 2);
  return c;
}

// ————— Variantes de tuile d'herbe (S2-T2 « vie sur la carte », 2026-12-03) —————
// Phase 1 : 4 variantes avec textures et fleurs variées
// Géométrie EXACTEMENT identique à t-herbe ; seuls le motif de brins et l'accent changent.
// La scène choisit la variante par position de tuile (déterministe, jamais aléatoire).
function tuileHerbeVariante(graine, tranche = 'les-deux') {
  const C = PALETTE_ISO;
  const HW = 56, HH = 28, TRANCHE = 12;
  const { c, ctx } = mkCanvas(112, tranche === 'aucune' ? HH * 2 : (HH * 2) + TRANCHE);
  if (tranche === 'les-deux' || tranche === 'gauche') {
    ctx.fillStyle = C.terreFonce;
    ctx.beginPath();
    ctx.moveTo(0, HH); ctx.lineTo(HW, HH * 2); ctx.lineTo(HW, HH * 2 + TRANCHE); ctx.lineTo(0, HH + TRANCHE);
    ctx.closePath(); ctx.fill();
  }
  if (tranche === 'les-deux' || tranche === 'droite') {
    ctx.fillStyle = C.terre;
    ctx.beginPath();
    ctx.moveTo(HW, HH * 2); ctx.lineTo(112, HH); ctx.lineTo(112, HH + TRANCHE); ctx.lineTo(HW, HH * 2 + TRANCHE);
    ctx.closePath(); ctx.fill();
  }
  // Teintes variées (phase 1 : 4 nuances)
  const teintes = [
    ['#638a40', '#7fae55'], // vert moyen
    ['#5f8a3d', '#8ab75e'], // vert frais
    ['#679044', '#82b158'], // vert clair
    ['#5a7f38', '#75a34c'], // vert foncé
    ['#84904c', '#a0a862'], // Phase 4 : vert délavé (transition vers les champs)
  ];
  const [interieur, accent] = teintes[graine % teintes.length];
  ctx.fillStyle = C.laurier;
  losange(ctx, HW, HH, HW, HH); ctx.fill();
  ctx.fillStyle = interieur;
  losange(ctx, HW, HH, HW - 5, HH - 3); ctx.fill();
  let etat = graine * 7919 + 17;
  const rnd = (n) => { etat = (etat * 1103515245 + 12345) % 2147483648; return Math.floor(etat / 65536) % n; };
  // Texture : taches (phase 5 : densifiées)
  ctx.fillStyle = accent;
  for (let i = 0; i < 14; i += 1) ctx.fillRect(12 + rnd(88), 10 + rnd(36), 4, 3);
  ctx.fillStyle = C.laurierSombre;
  for (let i = 0; i < 9; i += 1) ctx.fillRect(18 + rnd(76), 14 + rnd(28), 3, 2);
  // Brins (phase 5 : plus nombreux)
  ctx.fillStyle = C.laurierSombre;
  for (let i = 0; i < 12; i += 1) ctx.fillRect(12 + rnd(88), 10 + rnd(36), 3, 2);
  ctx.fillStyle = accent;
  for (let i = 0; i < 5; i += 1) ctx.fillRect(16 + rnd(80), 12 + rnd(32), 2, 2);
  // Fleurs (phase 1) — variant selon graine
  if (graine === 1) {
    ctx.fillStyle = C.fleurRouge;
    ctx.fillRect(38, 22, 2, 2); ctx.fillRect(72, 34, 2, 2);
  } else if (graine === 2) {
    ctx.fillStyle = C.fleurJaune;
    ctx.fillRect(28, 28, 2, 2); ctx.fillRect(84, 20, 2, 2);
  } else if (graine === 3) {
    ctx.fillStyle = C.fleurBlanche;
    ctx.fillRect(48, 24, 2, 2); ctx.fillRect(66, 36, 2, 2);
  }
  // Phase 4 : variante délavée — taches ocre de paille sèche (transition champs)
  if (graine === 4) {
    ctx.fillStyle = 'rgba(185,141,62,0.5)';
    for (let i = 0; i < 7; i += 1) ctx.fillRect(16 + rnd(80), 12 + rnd(32), 5, 3);
    ctx.fillStyle = 'rgba(202,160,76,0.6)';
    for (let i = 0; i < 5; i += 1) ctx.fillRect(20 + rnd(72), 14 + rnd(28), 3, 2);
  }
  return c;
}

// ————— Bouffée de fumée du camp (S2-T2) —————
function fumeePuff() {
  const { c, ctx } = mkCanvas(40, 40); // ancre centre (20, 20) ; la scène pilote alpha/échelle/montée
  ctx.fillStyle = 'rgba(226,220,205,0.34)';
  ctx.beginPath(); ctx.arc(18, 24, 9, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(26, 20, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(238,233,220,0.4)';
  ctx.beginPath(); ctx.arc(21, 19, 6, 0, Math.PI * 2); ctx.fill(); // cœur plus clair
  return c;
}

// ————— Reflets d'eau animés (S2-T2) —————
// a-eau : calque posé sur segmentAqueduc (même gabarit 120×120, même ancre → alignement parfait).
function eauChenal() {
  const { c, ctx } = mkCanvas(120, 120); // ancre (60, 84) comme segmentAqueduc ; pente identique (+0.5)
  const pente = (x) => x * 0.5;
  ctx.fillStyle = 'rgba(150,200,235,0.55)'; // bande lumineuse dans le chenal (y 19..25)
  ctx.beginPath(); ctx.moveTo(6, 19 + pente(6)); ctx.lineTo(114, 19 + pente(114)); ctx.lineTo(114, 25 + pente(114)); ctx.lineTo(6, 25 + pente(6));
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(235,246,255,0.7)'; // éclats qui « glissent » (l'alpha de l'image scintille en scène)
  for (const [x0, len] of [[14, 18], [52, 24], [90, 16]]) {
    ctx.beginPath(); ctx.moveTo(x0, 20 + pente(x0)); ctx.lineTo(x0 + len, 20 + pente(x0 + len)); ctx.lineTo(x0 + len, 22 + pente(x0 + len)); ctx.lineTo(x0, 22 + pente(x0));
    ctx.closePath(); ctx.fill();
  }
  return c;
}

// v-eau-bassin : calque scintillant POSÉ SUR le bassin du frigidarium. v9 : même losange iso que
// l'eau du sprite (17×8 unité, centre (46,95)) — l'ancien losange 24×7 (ratio écran 3,4) était trop
// large ET trop plat ; la scène décale le calque de l'ancre du bâtiment vers le bassin.
function eauBassin() {
  const { c, ctx } = mkCanvas(40, 22); // ancre (20, 11)
  losange(ctx, 20, 10, 17, 8); ctx.fillStyle = 'rgba(150,200,235,0.5)'; ctx.fill();
  ctx.strokeStyle = 'rgba(235,246,255,0.55)'; ctx.lineWidth = 1.5; // rides claires
  ctx.beginPath(); ctx.moveTo(11, 9); ctx.lineTo(20, 7.5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(18, 13); ctx.lineTo(28, 11.5); ctx.stroke();
  return c;
}

// ————— Tuile de pavement en pierre (sol romain sous les insula) —————
// Même géométrie exacte que t-herbe (losange 112×56 + tranche 12) pour se superposer pile.
function tuilePave() {
  const C = PALETTE_ISO;
  const HW = 56, HH = 28, TRANCHE = 12;
  const { c, ctx } = mkCanvas(112, (HH * 2) + TRANCHE); // centre du losange à (56, 28)
  ctx.fillStyle = C.pierreSombre;
  ctx.beginPath();
  ctx.moveTo(0, HH); ctx.lineTo(HW, HH * 2); ctx.lineTo(HW, HH * 2 + TRANCHE); ctx.lineTo(0, HH + TRANCHE);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3a3428';
  ctx.beginPath();
  ctx.moveTo(HW, HH * 2); ctx.lineTo(112, HH); ctx.lineTo(112, HH + TRANCHE); ctx.lineTo(HW, HH * 2 + TRANCHE);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = C.pierreFonce; // face supérieure : dalle de pierre
  losange(ctx, HW, HH, HW, HH); ctx.fill();
  ctx.save();
  losange(ctx, HW, HH, HW - 1, HH - 1); ctx.clip();
  ctx.strokeStyle = 'rgba(60,48,32,0.5)'; // joints de dalles (motif iso)
  ctx.lineWidth = 1;
  for (let k = -2; k <= 2; k++) {
    ctx.beginPath(); ctx.moveTo(HW + k * 22 - 28, HH - 14); ctx.lineTo(HW + k * 22 + 28, HH + 14); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(HW + k * 22 + 28, HH - 14); ctx.lineTo(HW + k * 22 - 28, HH + 14); ctx.stroke();
  }
  ctx.restore();
  return c;
}

// ————— Emplacement à construire (sable + pieux + rochers) —————
function site() {
  const C = PALETTE_ISO;
  const { c, ctx } = mkCanvas(72, 52);
  ombre(ctx, 36, 42, 30, 7);
  ctx.fillStyle = C.pierreFonce;
  ctx.beginPath();
  ctx.moveTo(10, 40); ctx.lineTo(14, 30); ctx.lineTo(24, 28); ctx.lineTo(30, 34); ctx.lineTo(28, 40);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = C.contourClair; ctx.lineWidth = 1; ctx.stroke();
  ctx.fillStyle = C.ocre;
  ctx.beginPath();
  ctx.moveTo(38, 40); ctx.lineTo(42, 32); ctx.lineTo(50, 30); ctx.lineTo(56, 36); ctx.lineTo(54, 40);
  ctx.closePath(); ctx.fill();
  ctx.stroke();
  ctx.fillStyle = C.bois;
  ctx.fillRect(16, 20, 5, 16);
  ctx.fillRect(52, 18, 5, 18);
  ctx.fillStyle = C.boisFonce;
  ctx.fillRect(16, 20, 5, 3);
  ctx.fillRect(52, 18, 5, 3);
  ctx.strokeStyle = C.chaumeFonce;
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(18, 24); ctx.quadraticCurveTo(36, 30, 54, 22); ctx.stroke();
  return c;
}

// ————— Maison gauloise (round house) — portage exact du prototype validé —————
function hutte() {
  const C = PALETTE_ISO;
  const { c, ctx } = mkCanvas(140, 100); // ancre (70, 90) : pied de la hutte
  // Ombre directionnelle au sol (soleil haut-gauche)
  ombre(ctx, 70, 88, 48, 9);
  // Corps cylindrique (mur de torchis) — boîte iso simplifiée
  const cx = 70, baseY = 58, rx = 42, ry = 16, hMur = 14;
  // Face avant (gauche, éclairée)
  ctx.fillStyle = C.bois;
  ctx.beginPath();
  ctx.moveTo(cx - rx, baseY); ctx.lineTo(cx, baseY + ry);
  ctx.lineTo(cx, baseY + ry + hMur); ctx.lineTo(cx - rx, baseY + hMur);
  ctx.closePath(); ctx.fill();
  // Face arrière (droite, ombre)
  ctx.fillStyle = C.boisFonce;
  ctx.beginPath();
  ctx.moveTo(cx + rx, baseY); ctx.lineTo(cx, baseY + ry);
  ctx.lineTo(cx, baseY + ry + hMur); ctx.lineTo(cx + rx, baseY + hMur);
  ctx.closePath(); ctx.fill();
  // Losange supérieur (base du toit conique)
  ctx.fillStyle = C.chaume;
  losange(ctx, cx, baseY, rx, ry); ctx.fill();
  ctx.strokeStyle = 'rgba(60,45,25,0.55)'; ctx.lineWidth = 1;
  for (let x = cx - rx + 7; x <= cx + rx - 7; x += 8) {
    const t = (x - cx) / rx;
    const yTop = baseY + ry * Math.sqrt(Math.max(0, 1 - t * t));
    ctx.beginPath(); ctx.moveTo(x, yTop + 1); ctx.lineTo(x, yTop + hMur - 1); ctx.stroke();
  }
  // Porte (côté éclairé, gauche)
  ctx.fillStyle = '#2e2417';
  ctx.beginPath();
  ctx.moveTo(58, 82); ctx.lineTo(58, 72); ctx.arc(64, 72, 6, Math.PI, 0); ctx.lineTo(70, 82);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = C.boisFonce; ctx.lineWidth = 2; ctx.stroke();
  // Toit conique en chaume — deux pans (gauche éclairé, droite ombre)
  const ox = 46, oy = 19, oyBase = baseY - 2, apex = 8;
  // Pan gauche (éclairé)
  ctx.fillStyle = C.chaume;
  ctx.beginPath();
  ctx.moveTo(cx, apex); ctx.lineTo(cx - ox, oyBase);
  ctx.ellipse(cx, oyBase, ox, oy, 0, Math.PI, 0, true);
  ctx.closePath(); ctx.fill();
  // Pan droit (ombre)
  ctx.fillStyle = C.chaumeFonce;
  ctx.beginPath();
  ctx.moveTo(cx, apex); ctx.lineTo(cx + ox, oyBase);
  ctx.ellipse(cx, oyBase, ox, oy, 0, 0, Math.PI / 2, false);
  ctx.lineTo(cx, apex); ctx.closePath(); ctx.fill();
  // Faisceaux de chaume (texture)
  ctx.strokeStyle = 'rgba(90,66,28,0.45)'; ctx.lineWidth = 1;
  for (let i = 1; i <= 7; i += 1) {
    const a = (i / 8) * Math.PI;
    ctx.beginPath();
    ctx.moveTo(cx, apex);
    ctx.lineTo(cx + ox * Math.cos(a), oyBase + oy * Math.sin(a));
    ctx.stroke();
  }
  // Contour du toit
  ctx.strokeStyle = C.contour; ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx, apex); ctx.lineTo(cx - ox, oyBase);
  ctx.ellipse(cx, oyBase, ox, oy, 0, Math.PI, 0, true);
  ctx.lineTo(cx, apex); ctx.lineTo(cx + ox, oyBase); ctx.stroke();
  // Trou de fumée (au sommet)
  ctx.fillStyle = '#3a2f1e';
  ctx.beginPath(); ctx.ellipse(cx, apex + 3, 4, 2.5, 0, 0, Math.PI * 2); ctx.fill();
  // Hublot rond (côté droit, ombre)
  ctx.fillStyle = '#2e2417';
  ctx.beginPath(); ctx.arc(96, 66, 5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = C.boisFonce; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(96, 66, 5, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(91, 66); ctx.lineTo(101, 66); ctx.stroke();
  // Fumée qui s'échappe (3 puff)
  ctx.fillStyle = 'rgba(205,200,190,0.5)';
  ctx.beginPath(); ctx.arc(76, 4, 3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(82, 9, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(79, 14, 2, 0, Math.PI * 2); ctx.fill();
  // Petit jardin clôturé devant (piquets + lien)
  ctx.strokeStyle = C.boisFonce; ctx.lineWidth = 2;
  for (const px of [30, 40, 50, 60]) {
    ctx.beginPath(); ctx.moveTo(px, 96); ctx.lineTo(px, 88); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(110,80,45,0.8)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(30, 91); ctx.lineTo(60, 91); ctx.stroke();
  ctx.fillStyle = C.laurierSombre; // légumes
  ctx.beginPath(); ctx.arc(36, 95, 2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(45, 96, 2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(55, 95, 2, 0, Math.PI * 2); ctx.fill();
  // Touffes d'herbe autour
  ctx.fillStyle = C.laurierFonce;
  ctx.fillRect(28, 86, 3, 2); ctx.fillRect(108, 84, 3, 2); ctx.fillRect(46, 92, 3, 2); ctx.fillRect(92, 90, 3, 2);
  return c;
}

// ————— Insula romaine (maison de rapport) : remplace une hutte gauloise romanisée —————
// Phase 3 (2026-12-06) : tuiles individualisées, cheminée fumante, volets, auvent rayé, enseigne.
function insula() {
  const C = PALETTE_ISO;
  const { c, ctx } = mkCanvas(140, 140); // ancre (68, 108)
  ombre(ctx, 68, 108, 50, 9);
  // Rework « Pharaon » v2 : insula romaine d'après Pompéi — soubassement de pierre, étage
  // colosses en colombage, boutique (taberna) en RDC, toit en croupe de tuiles. TOUTES les
  // ouvertures passent par ptFace/rectFace/archeFace : perspective iso vraie.
  const cx = 68, baseY = 108;
  const hw = 46, hh = 23;          // demi-losanges de l'empreinte
  const hRdc = 34, hEtg = 26;      // hauteurs : rez-de-chaussée puis étage
  // Soubassement en pierre (apparent au sol)
  boiteIso(ctx, cx, baseY, hw, hh, 6, { haut: C.pierreFonce, gauche: C.pierreFonce, droite: C.pierreSombre });
  // Rez-de-chaussée : stuc ocre clair (face gauche éclairée / droite ombrée)
  const stucG = '#e5d3ac', stuD = '#c9b489';
  boiteIso(ctx, cx, baseY - 6, hw, hh, hRdc, { haut: stucG, gauche: stucG, droite: stuD });
  // Étage en colombage : bois apparent + crépi entre les pans de bois (façades g et d)
  const yEtg = baseY - 6 - hRdc;
  boiteIso(ctx, cx, yEtg, hw, hh, hEtg, { haut: '#efe3c4', gauche: '#efe3c4', droite: '#d6c6a0' });
  for (const face of ['g', 'd']) {
    // Poteaux verticaux (tous les 1/5 de face) + lisses haute/basse — dans le plan de la face
    for (let i = 0; i <= 5; i += 1) rectFace(ctx, cx, yEtg, hw, hh, hEtg, face, Math.max(0.02, i * 0.2 - 0.02), 0, Math.min(0.98, i * 0.2 + 0.02), hEtg, face === 'g' ? '#8a6a40' : '#6e5230');
    rectFace(ctx, cx, yEtg, hw, hh, hEtg, face, 0, 0, 1, 0.09, face === 'g' ? '#8a6a40' : '#6e5230');
    rectFace(ctx, cx, yEtg, hw, hh, hEtg, face, 0, hEtg - 0.09 * hEtg, 1, hEtg, face === 'g' ? '#8a6a40' : '#6e5230');
  }
  // Fenêtres de l'étage : baies rectangulaires dans le plan de la face + volets bleus + appui
  for (const face of ['g', 'd']) {
    for (const u0 of [0.18, 0.58]) {
      rectFace(ctx, cx, yEtg, hw, hh, hEtg, face, u0 - 0.05, 0.28 * hEtg, u0 + 0.05, 0.78 * hEtg, '#2e2417'); // baie
      rectFace(ctx, cx, yEtg, hw, hh, hEtg, face, u0 - 0.13, 0.28 * hEtg, u0 - 0.05, 0.78 * hEtg, '#3e6b8c'); // volet gauche
      rectFace(ctx, cx, yEtg, hw, hh, hEtg, face, u0 + 0.05, 0.28 * hEtg, u0 + 0.13, 0.78 * hEtg, '#3e6b8c'); // volet droit
      rectFace(ctx, cx, yEtg, hw, hh, hEtg, face, u0 - 0.07, 0.24 * hEtg, u0 + 0.07, 0.28 * hEtg, C.pierreSombre); // appui
    }
  }
  // Toit en croupe de tuiles (toitIso) posé sur le losange supérieur de l'étage
  toitIso(ctx, cx, yEtg - hEtg, hw, hh, 26);
  // Cheminée : petite boîte iso sur le pan gauche du toit (plus jamais de rectangle flottant)
  boiteIso(ctx, cx - 22, yEtg - hEtg - 8, 6, 3, 12, { haut: C.pierreFonce, gauche: C.pierreFonce, droite: C.pierreSombre });
  ctx.fillStyle = 'rgba(205,200,190,0.5)';
  ctx.beginPath(); ctx.arc(cx - 20, yEtg - hEtg - 24, 3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(cx - 16, yEtg - hEtg - 29, 2.2, 0, Math.PI * 2); ctx.fill();
  // Taberna : large ouverture en arche dans la face gauche du RDC + intérieur éclairé
  archeFace(ctx, cx, baseY - 6, hw, hh, hRdc, 'g', 0.14, 2, 0.62, 20, '#1c160e');
  archeFace(ctx, cx, baseY - 6, hw, hh, hRdc, 'g', 0.18, 2, 0.58, 17, '#4a3418'); // intérieur éclairé
  // Comptoir de vendeur (boîte iso devant la boutique) + marchandise
  boiteIso(ctx, cx - 26, baseY - 2, 12, 6, 9, { haut: C.bois, gauche: C.bois, droite: C.boisFonce });
  ctx.fillStyle = C.sableClair;
  losange(ctx, cx - 26, baseY - 11, 9, 4.5); ctx.fill();
  // Auvent rayé : bandes de tissu DANS le plan de la face (parallelogrammes, plus d'escalier écran)
  for (let i = 0; i < 6; i += 1) {
    const u0 = 0.12 + i * 0.085, u1 = u0 + 0.085;
    rectFace(ctx, cx, baseY - 6, hw, hh, hRdc, 'g', u0, 24, u1, 24 - 2, i % 2 === 0 ? C.terreCuite : '#e8dcc0');
  }
  rectFace(ctx, cx, baseY - 6, hw, hh, hRdc, 'g', 0.12, 23.2, 0.12 + 6 * 0.085, 24, C.boisFonce); // barre
  // Enseigne de taberne : pot de vin peint, suspendu à un bras dans le plan de la face droite
  const bras = ptFace(cx, baseY - 6 - hRdc, hw, hh, hRdc, 'd', 0.55, 4);
  const bout = ptFace(cx, baseY - 6 - hRdc, hw, hh, hRdc, 'd', 0.85, 4);
  ctx.strokeStyle = C.boisSombre; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(bras.x, bras.y); ctx.lineTo(bout.x, bout.y); ctx.stroke();
  const pend = ptFace(cx, baseY - 6 - hRdc, hw, hh, hRdc, 'd', 0.78, -4);
  ctx.beginPath(); ctx.moveTo(bout.x, bout.y); ctx.lineTo(pend.x, pend.y); ctx.stroke();
  rectFace(ctx, cx, baseY - 6 - hRdc, hw, hh, hRdc, 'd', 0.7, -12, 0.86, -4, C.terreCuiteFonce); // clipeum peint
  rectFace(ctx, cx, baseY - 6 - hRdc, hw, hh, hRdc, 'd', 0.73, -10.5, 0.83, -7.5, '#e8dcc0');
  return c;
}

// ————— Végétation du village — Phase 1 : versions enrichies —————
function buisson() {
  const C = PALETTE_ISO;
  const { c, ctx } = mkCanvas(56, 40);
  ombre(ctx, 28, 34, 20, 5);
  // Couche foncée (ombre du buisson)
  ctx.fillStyle = C.laurierSombre;
  ctx.beginPath(); ctx.arc(18, 26, 10, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(36, 24, 12, 0, Math.PI * 2); ctx.fill();
  // Couche moyenne
  ctx.fillStyle = C.laurierFonce;
  ctx.beginPath(); ctx.arc(16, 22, 8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(34, 19, 10, 0, Math.PI * 2); ctx.fill();
  // Couche claire (lumière)
  ctx.fillStyle = C.laurier;
  ctx.beginPath(); ctx.arc(14, 20, 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(32, 17, 8, 0, Math.PI * 2); ctx.fill();
  // Reflets
  ctx.fillStyle = C.laurierClair;
  ctx.fillRect(12, 18, 3, 3); ctx.fillRect(30, 14, 3, 3); ctx.fillRect(38, 20, 3, 3);
  // Pettes fleurs (phase 1)
  ctx.fillStyle = C.fleurJaune;
  ctx.fillRect(20, 22, 2, 2); ctx.fillRect(36, 18, 2, 2);
  return c;
}

function arbre() {
  const C = PALETTE_ISO;
  const { c, ctx } = mkCanvas(72, 90);
  ombre(ctx, 36, 84, 22, 5);
  // Tronc avec texture
  ctx.fillStyle = C.boisFonce;
  ctx.fillRect(31, 52, 10, 32);
  ctx.fillStyle = C.boisSombre;
  ctx.fillRect(37, 52, 4, 32);
  ctx.fillStyle = C.bois;
  ctx.fillRect(33, 54, 2, 28); // highlight
  // Canopée : 3 couches pour profondeur
  ctx.fillStyle = C.laurierSombre;
  ctx.beginPath(); ctx.arc(24, 40, 16, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(48, 38, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = C.laurierFonce;
  ctx.beginPath(); ctx.arc(28, 34, 14, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(44, 32, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = C.laurier;
  ctx.beginPath(); ctx.arc(36, 26, 17, 0, Math.PI * 2); ctx.fill();
  // Reflets clairs
  ctx.fillStyle = C.laurierClair;
  ctx.fillRect(30, 18, 4, 4); ctx.fillRect(44, 30, 3, 3); ctx.fillRect(20, 34, 3, 3);
  ctx.fillRect(38, 22, 3, 3);
  return c;
}

// Phase 1 : nouveaux éléments environnementaux
function rocher() {
  const C = PALETTE_ISO;
  const { c, ctx } = mkCanvas(32, 24);
  ombre(ctx, 16, 20, 12, 4);
  // Roche principale
  ctx.fillStyle = C.rocherFonce;
  ctx.beginPath();
  ctx.moveTo(8, 18); ctx.lineTo(12, 8); ctx.lineTo(20, 6); ctx.lineTo(26, 12); ctx.lineTo(24, 18);
  ctx.closePath(); ctx.fill();
  // Face éclairée
  ctx.fillStyle = C.rocher;
  ctx.beginPath();
  ctx.moveTo(12, 8); ctx.lineTo(20, 6); ctx.lineTo(22, 10); ctx.lineTo(14, 12);
  ctx.closePath(); ctx.fill();
  // Highlights
  ctx.fillStyle = '#9a9a9a';
  ctx.fillRect(14, 8, 2, 2); ctx.fillRect(18, 7, 2, 2);
  return c;
}

function sousBois() {
  const C = PALETTE_ISO;
  const { c, ctx } = mkCanvas(40, 28);
  ombre(ctx, 20, 24, 14, 4);
  // Fouisse/buisson bas
  ctx.fillStyle = C.laurierSombre;
  ctx.beginPath(); ctx.arc(12, 20, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(28, 18, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = C.laurierFonce;
  ctx.beginPath(); ctx.arc(14, 17, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(26, 15, 6, 0, Math.PI * 2); ctx.fill();
  // Fougères (feuilles pointues)
  ctx.strokeStyle = C.laurier;
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 3; i += 1) {
    const x = 16 + i * 6;
    ctx.beginPath(); ctx.moveTo(x, 20); ctx.lineTo(x - 2, 12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, 20); ctx.lineTo(x + 2, 12); ctx.stroke();
  }
  return c;
}

function fleurSauvage() {
  const C = PALETTE_ISO;
  const { c, ctx } = mkCanvas(24, 20);
  // Tige
  ctx.strokeStyle = C.laurierFonce;
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(12, 18); ctx.lineTo(12, 8); ctx.stroke();
  // Fleurs (3 petites)
  ctx.fillStyle = C.fleurJaune;
  ctx.beginPath(); ctx.arc(10, 6, 2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(14, 7, 2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = C.fleurBlanche;
  ctx.beginPath(); ctx.arc(12, 4, 2, 0, Math.PI * 2); ctx.fill();
  // Centre
  ctx.fillStyle = '#daa520';
  ctx.fillRect(11, 5, 2, 2);
  return c;
}

// ————— Phase 2 densité (2026-12-06) : meule, puits, amphores, touffe d'herbe —————
function meuleDeFoin() {
  const C = PALETTE_ISO;
  const { c, ctx } = mkCanvas(44, 38);
  ombre(ctx, 22, 33, 16, 4);
  // Cône de foin (corps ocre)
  ctx.fillStyle = C.chaume;
  ctx.beginPath();
  ctx.moveTo(22, 4); ctx.lineTo(36, 32); ctx.lineTo(8, 32);
  ctx.closePath(); ctx.fill();
  // Flanc ombré (droite)
  ctx.fillStyle = C.chaumeFonce;
  ctx.beginPath();
  ctx.moveTo(22, 4); ctx.lineTo(36, 32); ctx.lineTo(24, 32);
  ctx.closePath(); ctx.fill();
  // Traits de paille (horizontaux, déterministes)
  ctx.strokeStyle = C.boisSombre;
  ctx.lineWidth = 1;
  for (const [y, x0, x1] of [[12, 18, 26], [18, 15, 29], [24, 12, 32], [29, 10, 34]]) {
    ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y + 1); ctx.stroke();
  }
  // Reflet sur le flanc éclairé (gauche)
  ctx.strokeStyle = C.sableClair;
  ctx.beginPath(); ctx.moveTo(19, 10); ctx.lineTo(13, 28); ctx.stroke();
  // Bande de base (terre foulée)
  ctx.fillStyle = C.terreFonce;
  ctx.fillRect(8, 31, 28, 3);
  return c;
}

function puits() {
  const C = PALETTE_ISO;
  const { c, ctx } = mkCanvas(48, 48);
  ombre(ctx, 24, 42, 16, 5);
  // Cyndre de pierre
  ctx.fillStyle = C.pierreFonce;
  ctx.fillRect(12, 26, 24, 14);
  ctx.fillStyle = C.pierre;
  ctx.fillRect(12, 26, 24, 4);
  // Jointures
  ctx.fillStyle = C.pierreSombre;
  ctx.fillRect(16, 31, 4, 3); ctx.fillRect(24, 33, 4, 3); ctx.fillRect(30, 30, 3, 3);
  // Eau sombre à l'intérieur
  ctx.fillStyle = '#274a63';
  ctx.beginPath(); ctx.ellipse(24, 27, 9, 3.5, 0, 0, Math.PI * 2); ctx.fill();
  // Montants bois + traverse
  ctx.fillStyle = C.boisFonce;
  ctx.fillRect(13, 8, 3, 20); ctx.fillRect(32, 8, 3, 20);
  ctx.fillStyle = C.bois;
  ctx.fillRect(11, 7, 26, 3);
  // Petit toit en pignon (terre cuite)
  ctx.fillStyle = C.terreCuite;
  ctx.beginPath(); ctx.moveTo(24, 0); ctx.lineTo(40, 8); ctx.lineTo(8, 8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = C.terreCuiteFonce;
  ctx.beginPath(); ctx.moveTo(24, 0); ctx.lineTo(40, 8); ctx.lineTo(24, 8); ctx.closePath(); ctx.fill();
  // Corde + seau
  ctx.strokeStyle = C.boisSombre; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(24, 10); ctx.lineTo(24, 18); ctx.stroke();
  ctx.fillStyle = C.bois; ctx.fillRect(22, 18, 5, 4);
  return c;
}

function amphores() {
  const C = PALETTE_ISO;
  const { c, ctx } = mkCanvas(30, 26);
  ombre(ctx, 15, 23, 11, 3);
  const uneAmphore = (x, h) => {
    ctx.fillStyle = C.terreCuite;
    ctx.beginPath(); ctx.ellipse(x, 23 - h / 2, 5, h / 2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = C.terreCuiteFonce; // flanc ombré
    ctx.beginPath(); ctx.ellipse(x + 2, 23 - h / 2, 2.5, h / 2 - 1, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e08a5e'; // reflet
    ctx.fillRect(x - 3, 24 - h, 2, 3);
    ctx.fillStyle = C.boisSombre; // col + embouchure
    ctx.fillRect(x - 2, 22 - h, 4, 3);
  };
  uneAmphore(10, 14);
  uneAmphore(20, 11);
  return c;
}

function touffeHerbe() {
  const C = PALETTE_ISO;
  const { c, ctx } = mkCanvas(30, 22);
  ctx.lineCap = 'round';
  ctx.lineWidth = 2;
  const brins = [
    [10, 6, C.laurierSombre], [15, 4, C.laurier], [20, 6, C.laurierSombre],
    [6, 10, C.laurierFonce], [24, 10, C.laurierFonce], [12, 3, C.laurierClair], [18, 3, C.laurierClair],
  ];
  for (const [x1, y1, col] of brins) {
    ctx.strokeStyle = col;
    ctx.beginPath(); ctx.moveTo(15, 20);
    ctx.quadraticCurveTo((15 + x1) / 2 + 2, (20 + y1) / 2, x1, y1);
    ctx.stroke();
  }
  return c;
}

// ————— Phase 3 (2026-12-06) : clôture bois, étal de marché, gerbes de blé —————
function clotureBois() {
  const C = PALETTE_ISO;
  const { c, ctx } = mkCanvas(56, 30);
  // Piquets diagonaux (axe iso) + liens
  ctx.strokeStyle = C.boisFonce; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (const px of [8, 22, 36, 50]) {
    ctx.beginPath(); ctx.moveTo(px, 26); ctx.lineTo(px, 10 + (px % 3)); ctx.stroke();
  }
  ctx.strokeStyle = C.bois; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(4, 16); ctx.lineTo(54, 12); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(4, 22); ctx.lineTo(54, 18); ctx.stroke();
  // Pierre au pied (lest, déterministe)
  ctx.fillStyle = C.pierreSombre;
  ctx.beginPath(); ctx.ellipse(28, 27, 5, 2.5, 0, 0, Math.PI * 2); ctx.fill();
  return c;
}

function etaleMarche() {
  const C = PALETTE_ISO;
  const { c, ctx } = mkCanvas(52, 46);
  ombre(ctx, 26, 42, 18, 4);
  // Montants
  ctx.fillStyle = C.boisFonce;
  ctx.fillRect(6, 12, 3, 30); ctx.fillRect(43, 12, 3, 30);
  // Auvent rayé rouge/crème (pan coupant légèrement)
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = i % 2 === 0 ? C.terreCuite : '#e8dcc0';
    ctx.beginPath();
    ctx.moveTo(2 + i * 7, 6); ctx.lineTo(9 + i * 7, 6);
    ctx.lineTo(7 + i * 7, 16); ctx.lineTo(0 + i * 7, 16);
    ctx.closePath(); ctx.fill();
  }
  // Danglons de l'auvent
  ctx.fillStyle = C.terreCuiteFonce;
  ctx.beginPath(); ctx.moveTo(0, 16); ctx.lineTo(51, 16); ctx.lineTo(49, 19); ctx.lineTo(2, 19); ctx.closePath(); ctx.fill();
  // Table + marchandise (paniers, fruits)
  ctx.fillStyle = C.bois;
  ctx.fillRect(4, 26, 44, 4);
  ctx.fillStyle = C.boisSombre;
  ctx.fillRect(8, 30, 3, 12); ctx.fillRect(41, 30, 3, 12);
  ctx.fillStyle = C.sableClair;
  ctx.beginPath(); ctx.ellipse(14, 24, 6, 3, 0, 0, Math.PI * 2); ctx.fill(); // pain
  ctx.fillStyle = '#a83232';
  ctx.beginPath(); ctx.arc(28, 23, 2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(32, 24, 2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(30, 21, 2, 0, Math.PI * 2); ctx.fill(); // pommes
  ctx.fillStyle = C.laurierSombre;
  ctx.beginPath(); ctx.ellipse(41, 24, 5, 3, 0, 0, Math.PI * 2); ctx.fill(); // légumes
  return c;
}

function gerbesBle() {
  const C = PALETTE_ISO;
  const { c, ctx } = mkCanvas(34, 40);
  ombre(ctx, 17, 37, 12, 3);
  // Gerbe debout : faisceau lié
  ctx.fillStyle = C.chaume;
  ctx.beginPath(); ctx.ellipse(17, 24, 9, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = C.chaumeFonce;
  ctx.beginPath(); ctx.ellipse(20, 24, 5, 12, 0, 0, Math.PI * 2); ctx.fill();
  // Épis (pointes dorées vers le haut)
  ctx.strokeStyle = '#e0b84f'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (const [x0, y0, x1, y1] of [[13, 16, 10, 6], [17, 14, 17, 3], [21, 16, 24, 6]]) {
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  }
  // Lien (corde) au milieu
  ctx.strokeStyle = C.boisSombre; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(8, 24); ctx.lineTo(26, 24); ctx.stroke();
  return c;
}

// ————— Phase 6 (2026-12-06) : vie de rue — poule et chat —————
function poule() {
  const { c, ctx } = mkCanvas(20, 18); // ancre (10, 16)
  ctx.fillStyle = PALETTE_ISO.contour;
  ctx.fillRect(8, 14, 1, 3); ctx.fillRect(11, 14, 1, 3); // pattes
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath(); ctx.ellipse(10, 10, 6, 4.5, 0, 0, Math.PI * 2); ctx.fill(); // corps
  ctx.fillStyle = '#d9cfbc';
  ctx.beginPath(); ctx.ellipse(8, 10, 3, 2.4, 0.3, 0, Math.PI * 2); ctx.fill(); // aile
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath(); ctx.arc(15, 6, 3, 0, Math.PI * 2); ctx.fill(); // tête
  ctx.fillStyle = '#c03a2a';
  ctx.fillRect(14, 2, 2, 2); // crête
  ctx.fillStyle = '#e0a030';
  ctx.fillRect(17, 6, 2, 1); // bec
  ctx.fillStyle = PALETTE_ISO.contour;
  ctx.fillRect(15, 5, 1, 1); // œil
  return c;
}

function chat() {
  const { c, ctx } = mkCanvas(24, 16); // ancre (12, 14)
  ctx.fillStyle = '#5a4632';
  ctx.fillRect(6, 11, 2, 3); ctx.fillRect(15, 11, 2, 3); // pattes
  ctx.beginPath(); ctx.ellipse(12, 9, 8, 4, 0, 0, Math.PI * 2); ctx.fill(); // corps
  ctx.beginPath(); ctx.arc(19, 6, 3.4, 0, Math.PI * 2); ctx.fill(); // tête
  // Oreilles
  ctx.beginPath(); ctx.moveTo(17, 4); ctx.lineTo(18, 1); ctx.lineTo(19.5, 3.5); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(20, 3.5); ctx.lineTo(21.5, 1); ctx.lineTo(22, 4); ctx.closePath(); ctx.fill();
  // Queue en crochet
  ctx.strokeStyle = '#5a4632'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(4, 9); ctx.quadraticCurveTo(1, 6, 3, 3); ctx.stroke();
  ctx.fillStyle = '#e0c060';
  ctx.fillRect(20, 5, 1, 1); // œil
  return c;
}

// ————— Habitants (gaulois → romain) — silhouettes pixel ~16×24 —————
function habitant({ toge = false, varianteB = false }) {
  const C = PALETTE_ISO;
  const { c, ctx } = mkCanvas(20, 28);
  ombre(ctx, 10, 26, 7, 2.5);
  const peau = '#c99a6b';
  if (!toge) {
    // Gaulois : braies (pantalon) + tunique courte + cheveux longs/noués
    ctx.fillStyle = varianteB ? '#5d6f8a' : '#7a8aa0'; // braies bleu-gris
    ctx.fillRect(6, 18, 3, 7); ctx.fillRect(11, 18, 3, 7);
    ctx.fillStyle = varianteB ? '#7a4e28' : '#9c6b3f'; // tunique brun
    ctx.beginPath(); ctx.moveTo(5, 10); ctx.lineTo(15, 10); ctx.lineTo(16, 20); ctx.lineTo(4, 20); ctx.closePath(); ctx.fill();
    ctx.fillStyle = peau;
    ctx.fillRect(7, 3, 6, 6); // tête
    ctx.fillStyle = varianteB ? '#3a2f1e' : '#8a5a2e'; // cheveux châtains/roux
    ctx.fillRect(6, 2, 8, 3); ctx.fillRect(5, 4, 2, 5); ctx.fillRect(13, 4, 2, 5);
    if (varianteB) { ctx.fillStyle = '#a34f30'; ctx.fillRect(4, 12, 12, 2); } // ceinture
  } else {
    // Romain : toge blanche avec liseré pourpre sur l'épaule
    ctx.fillStyle = varianteB ? '#e8e2d2' : '#f2ecdc'; // toge
    ctx.beginPath(); ctx.moveTo(5, 9); ctx.lineTo(15, 9); ctx.lineTo(16, 24); ctx.lineTo(4, 24); ctx.closePath(); ctx.fill();
    ctx.fillStyle = C.terreCuiteFonce; // liseré pourpre (praetexta)
    ctx.beginPath(); ctx.moveTo(5, 9); ctx.lineTo(8, 9); ctx.lineTo(6, 24); ctx.lineTo(4, 24); ctx.closePath(); ctx.fill();
    ctx.fillStyle = peau;
    ctx.fillRect(7, 3, 6, 6); // tête
    ctx.fillStyle = '#3a2f1e'; // cheveux courts romains
    ctx.fillRect(6, 2, 8, 3);
    if (!varianteB) { ctx.fillStyle = 'rgba(90,70,45,0.35)'; ctx.fillRect(9, 12, 6, 8); } // pli de la toge
  }
  ctx.strokeStyle = C.contour; ctx.lineWidth = 1;
  ctx.strokeRect(6.5, 2.5, 7, 6.5); // contour tête (lisibilité à petite échelle)
  return c;
}

// ————— Phase C du rework « Pharaon » (2026-12-06) : marchand sur la voie romaine —————
// Romain en tunique courte de travail, faix sur l'épaule avec deux paniers (tissu + amphores).
// Même gabarit que les habitants (22×30) pour un tri en profondeur cohérent ; pas de flipX :
// l'ombre directionnelle est cuite dans la texture (soleil haut-gauche), comme pour les bâtiments.
function marchand({ varianteB = false } = {}) {
  const C = PALETTE_ISO;
  const { c, ctx } = mkCanvas(22, 30);
  ombre(ctx, 11, 28, 7, 2.5);
  const peau = '#c99a6b';
  // Jambes en marche (une jambe devant) + sandales
  ctx.fillStyle = '#6b4a2e';
  ctx.fillRect(7, 20, 3, 7); ctx.fillRect(12, 19, 3, 8);
  ctx.fillStyle = C.boisSombre;
  ctx.fillRect(6, 26, 4, 2); ctx.fillRect(12, 26, 4, 2);
  // Tunique courte ocre de travailleur (variante B : rousse)
  ctx.fillStyle = varianteB ? '#9c5a34' : '#a8703f';
  ctx.beginPath(); ctx.moveTo(6, 10); ctx.lineTo(16, 10); ctx.lineTo(17, 21); ctx.lineTo(5, 21); ctx.closePath(); ctx.fill();
  // Ceinture + besace de marchand
  ctx.fillStyle = C.boisSombre; ctx.fillRect(5, 16, 12, 2);
  ctx.fillStyle = C.boisFonce; ctx.fillRect(14, 17, 4, 5);
  // Tête + couvert de tête (pas de toge : on travaille)
  ctx.fillStyle = peau; ctx.fillRect(8, 4, 6, 6);
  ctx.fillStyle = varianteB ? '#d8cdb4' : '#b8a888';
  ctx.fillRect(7, 2, 8, 3); ctx.fillRect(6, 4, 2, 3); ctx.fillRect(14, 4, 2, 3);
  ctx.strokeStyle = C.contour; ctx.lineWidth = 1;
  ctx.strokeRect(8.5, 4.5, 5, 5); // contour tête (même convention que les habitants)
  // Faix de bois sur l'épaule + paniers suspendus (tissu rouge d'un côté, amphores de l'autre)
  ctx.fillStyle = C.bois; ctx.fillRect(2, 8, 18, 2);
  ctx.fillStyle = C.boisFonce; ctx.fillRect(2, 10, 6, 6); // panier gauche
  ctx.fillStyle = C.terreCuiteFonce; ctx.fillRect(3, 9, 4, 2); // tissu qui dépasse
  ctx.fillStyle = C.boisFonce; ctx.fillRect(14, 10, 6, 6); // panier droit
  ctx.fillStyle = C.terreCuite; ctx.fillRect(15, 7, 2, 4); ctx.fillRect(18, 7, 2, 4); // col d'amphores
  return c;
}

// ————— Voie romaine : losange pavé + ornières + borne milliaire —————
function route() {
  const C = PALETTE_ISO;
  const HW = 56, HH = 28;
  const { c, ctx } = mkCanvas(144, 96); // ancre (72, 56) = centre du losange
  const cx = 72, cy = 56;
  // Pavement : losange complet couvrant la tuile
  losange(ctx, cx, cy, HW - 1, HH - 1); ctx.fillStyle = '#9a855c'; ctx.fill();
  // Dalles (3 rangées de losanges inscrits)
  const dalles = [[-24, -10], [0, -16], [24, -10], [-36, 2], [-12, -4], [12, -4], [36, 2], [-24, 14], [0, 8], [24, 14]];
  for (const [dx, dy] of dalles) {
    losange(ctx, cx + dx, cy + dy, 11, 5.5);
    ctx.fillStyle = '#b9a67c'; ctx.fill();
    ctx.strokeStyle = 'rgba(70,55,35,0.55)'; ctx.lineWidth = 1; ctx.stroke();
  }
  // Ornières de roues le long de l'axe haut-droit → bas-gauche
  ctx.strokeStyle = 'rgba(60,45,28,0.4)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx + 30, cy - 12); ctx.lineTo(cx - 30, cy + 12); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 22, cy - 16); ctx.lineTo(cx - 38, cy + 8); ctx.stroke();
  ctx.lineCap = 'butt';
  // Bordure
  losange(ctx, cx, cy, HW - 1, HH - 1); ctx.strokeStyle = C.pierreSombre; ctx.lineWidth = 2.5; ctx.stroke();
  // (Itération 2026-11-28 : la borne milliaire intégrée a été retirée — observation playtest
  // « trait clair en forme de L » ; remplacée par la texture autonome 'v-borne' posée en scène.)
  return c;
}

// ————— Temple (portage du prototype validé) —————
function temples(ech = 1) {
  const C = PALETTE_ISO;
  // v7 : rendu VECTEUR TRUE-SCALE (ctx.scale) — pas de nearest-neighbour : le monument ×2 reste
  // net (détails fins des colonnes préservés). ech=1 = icône menu 'b-<id>' inchangée.
  const { c, ctx } = mkCanvas(Math.round(160 * ech), Math.round(108 * ech)); // ancre (80, 74) — v6 : 92→108 px, le coin SUD du podium
  ctx.scale(ech, ech);
  // (y=102) et les degrés (y=93) débordaient du canvas et étaient rognés à plat : la base du
  // temple ne refermait plus son losange iso (« le bâtiment ne suit pas la grille », 2026-12-08).
  ombre(ctx, 80, 78, 66, 8);
  // Rework « Pharaon » v2 : temple gallo-romain d'après les exemplaires du nord de la Gaule —
  // haut podium à degrés avant, cella aveugle, portique péristyle en colonnes corinthiennes
  // posées SUR le podium (bases suivant les arêtes iso), entablement puis toit en croupe.
  // Tout est en perspective iso vraie : aucune façade frontale, aucune ouverture hors plan.
  const cx = 80, baseY = 74;
  const hw = 56, hh = 28;             // demi-losanges du podium
  const hPod = 12, hCol = 24, hEnt = 7;
  const yPod = baseY - hPod;          // haut du podium (stylobate)
  // Podium (stylobate) en pierre de tailloir
  boiteIso(ctx, cx, baseY, hw, hh, hPod, { haut: C.pierre, gauche: C.pierre, droite: C.pierreFonce });
  // Appareillage du podium dans le plan des faces (joints horizontaux parallèles aux pentes)
  ctx.strokeStyle = 'rgba(90,75,55,0.35)'; ctx.lineWidth = 1;
  for (const v of [4, 8]) {
    for (const face of ['g', 'd']) {
      const a = ptFace(cx, baseY, hw, hh, hPod, face, 0.04, v);
      const b = ptFace(cx, baseY, hw, hh, hPod, face, 0.96, v);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
  }
  // Degrés avant : 3 marches iso descendant vers l'avant-gauche (plan +r = écran (-2,+1))
  const mx = cx - hw * 0.5, my = yPod + hh * 0.5; // milieu de l'arête avant-gauche du stylobate
  for (let k = 2; k >= 0; k -= 1) { // de la plus haute (près du temple) à la plus basse
    boiteIso(ctx, mx - k * 7, my + k * 3.5, 20, 10, hPod - k * 4, {
      haut: C.pierre, gauche: C.pierre, droite: C.pierreFonce,
    });
  }
  // Cellae : noyau aveugle en stuc ocre (les colonnes se lisent devant)
  boiteIso(ctx, cx, yPod, 30, 15, hCol + hEnt, { haut: '#e5d3ac', gauche: '#e5d3ac', droite: '#c9b489' });
  // Porte de la cella en arche dans le plan de sa face gauche
  archeFace(ctx, cx, yPod, 30, 15, hCol + hEnt, 'g', 0.3, 2, 0.7, 18, '#241a10');
  // Portique : colonnes corinthiennes posées sur le stylobate, le long des deux arêtes avant.
  // Les bases suivent la pente 2:1 des arêtes (plus jamais de rangée horizontale écran).
  const yColTop = yPod - hCol;
  for (const t of [0.1, 0.38, 0.66, 0.94]) {
    // arête avant-gauche : S'(cx, yPod+hh) → W'(cx-hw, yPod) ; arête avant-droite : S' → E'
    const gl = { x: cx - hw * t, y: yPod + hh * (1 - t) };
    colonneIso(ctx, gl.x, gl.y, 7, hCol);
    const dr = { x: cx + hw * t, y: yPod + hh * (1 - t) };
    colonneIso(ctx, dr.x, dr.y, 7, hCol);
  }
  // Entablement (architrave + frise + corniche) : boîte iso posée sur les chapiteaux
  boiteIso(ctx, cx, yColTop, hw + 4, hh + 2, hEnt, { haut: C.pierre, gauche: C.pierre, droite: C.pierreFonce });
  // Dents de bois / modillons sous la corniche : petits parallelogrammes dans les plans de face
  ctx.fillStyle = C.pierreSombre;
  for (let i = 0; i < 9; i += 1) {
    rectFace(ctx, cx, yColTop, hw + 4, hh + 2, hEnt, 'g', 0.06 + i * 0.105, 1, 0.06 + i * 0.105 + 0.04, 4, C.pierreSombre);
    rectFace(ctx, cx, yColTop, hw + 4, hh + 2, hEnt, 'd', 0.06 + i * 0.105, 1, 0.06 + i * 0.105 + 0.04, 4, C.pierreSombre);
  }
  // Toit en croupe de tuiles (toitIso) — jamais de fronton frontal
  toitIso(ctx, cx, yColTop - hEnt, hw + 4, hh + 2, 20);
  // Vexillum au sommet (étendard bleu des troupes auxiliaires gauloises)
  ctx.strokeStyle = C.pierreSombre; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(cx, yColTop - hEnt - 18); ctx.lineTo(cx, yColTop - hEnt - 6); ctx.stroke();
  ctx.fillStyle = C.eau;
  ctx.beginPath(); ctx.moveTo(cx, yColTop - hEnt - 18); ctx.lineTo(cx + 14, yColTop - hEnt - 15.5); ctx.lineTo(cx, yColTop - hEnt - 12); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = C.contourClair; ctx.lineWidth = 1; ctx.stroke();
  // Autel devant les degrés (fumée fine) — vie cultuelle du site
  boiteIso(ctx, cx - 52, baseY + 12, 7, 3.5, 6, { haut: C.pierreFonce, gauche: C.pierreFonce, droite: C.pierreSombre });
  ctx.fillStyle = 'rgba(205,200,190,0.45)';
  ctx.beginPath(); ctx.arc(cx - 50, baseY + 2, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(cx - 47, baseY - 2, 1.8, 0, Math.PI * 2); ctx.fill();
  return c;
}

// ————— Aqueduc (portage du prototype validé) —————
function aqueduc() {
  const C = PALETTE_ISO;
  const { c, ctx } = mkCanvas(160, 92); // ancre (80, 74)
  ombre(ctx, 80, 74, 74, 8);
  ctx.save();
  ctx.fillStyle = C.pierre;
  ctx.fillRect(8, 52, 144, 16);
  ctx.globalCompositeOperation = 'destination-out';
  for (let u = 1; u <= 6; u += 1) ctx.fillRect(u * 24 - 10, 58, 12, 10);
  ctx.restore();
  ctx.strokeStyle = C.contourClair; ctx.lineWidth = 1;
  for (let u = 1; u <= 6; u += 1) ctx.strokeRect(u * 24 - 9.5, 58.5, 11, 9);
  ctx.fillStyle = C.pierre; ctx.fillRect(6, 42, 148, 12);
  ctx.fillStyle = C.pierreFonce; ctx.fillRect(6, 51, 148, 3);
  ctx.fillStyle = C.eau; ctx.fillRect(10, 44, 140, 7);
  ctx.fillStyle = C.eauClair;
  ctx.fillRect(14, 45, 20, 2); ctx.fillRect(50, 46, 24, 2); ctx.fillRect(96, 45, 22, 2);
  ctx.fillStyle = C.pierreFonce; ctx.fillRect(6, 40, 148, 3);
  return c;
}

// ————— Thermes : salle voûtée + colonnade + vapeurs —————
function thermes(ech = 1) {
  const C = PALETTE_ISO;
  const { c, ctx } = mkCanvas(Math.round(150 * ech), Math.round(118 * ech)); // v7 true-scale — ancre (75, 92) ; v6 : 100→118 px, le coin SUD de la
  ctx.scale(ech, ech);
  // base (y=112) et le bassin du frigidarium (y=107) débordaient du canvas et étaient rognés à
  // plat (2026-12-08, même classe de correctif que le temple).
  // v9 (2026-12-09, « les thermes flotte ») : l'ombre suit l'EMPREINTE au sol — losanges des
  // deux boîtes + bassin du frigidarium (+2 px de rim sous la base) ; l'ellipse plate de v6/v7
  // laissait voir l'herbe sous les coins de la base = « survol ». Trainée bas-droite conservée.
  ctx.fillStyle = 'rgba(20,15,8,0.38)';
  for (const [bx, by, bhw, bhh] of [[72, 92, 46, 23], [46, 97, 23, 12]]) { // v10 : losange de l'annexe des chaudes retiré avec elle
    ctx.beginPath();
    ctx.moveTo(bx, by - bhh); ctx.lineTo(bx + bhw, by); ctx.lineTo(bx, by + bhh); ctx.lineTo(bx - bhw, by);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = 'rgba(20,15,8,0.30)';
  ctx.beginPath(); ctx.ellipse(102, 97, 40, 7, 0.18, 0, Math.PI * 2); ctx.fill();
  // Rework « Pharaon » v2 : petits thermes gallo-romains — salle des chaudes (annexe avec
  // vapeurs), grande salle à toit en croupe, portique d'entrée en arche + colonnes, bassin
  // du frigidarium. Ouvertures et appareil dans les plans de face (ptFace/rectFace/archeFace).
  const cx = 72, baseY = 90;
  const hw = 44, hh = 22, hSalle = 34;
  // v10 (2026-12-09, directive enseignant) : l'annexe des chaudes (caldarium) est RETIRÉE — cercle
  // jaune sur l'annotation : elle se lisait comme « une petite cabane collée sur les thermes ».
  // Grande salle : soubassement + corps en stuc ocre
  boiteIso(ctx, cx, baseY, hw, hh, 5, { haut: C.pierreFonce, gauche: C.pierreFonce, droite: C.pierreSombre });
  const yS = baseY - 5;
  boiteIso(ctx, cx, yS, hw, hh, hSalle, { haut: '#e5d3ac', gauche: '#e5d3ac', droite: '#c9b489' });
  // Baies hautes (claire-voie) en parallelogrammes dans les deux faces
  for (const face of ['g', 'd']) {
    for (const u of [0.2, 0.5, 0.8]) {
      rectFace(ctx, cx, yS, hw, hh, hSalle, face, u - 0.05, 0.62 * hSalle, u + 0.05, 0.86 * hSalle, '#3a2c1a');
      rectFace(ctx, cx, yS, hw, hh, hSalle, face, u - 0.07, 0.6 * hSalle, u + 0.07, 0.64 * hSalle, C.pierreSombre); // linteau
    }
  }
  // Portique d'entrée : arche dans la face gauche + colonnes CANNELÉES de part et d'autre
  archeFace(ctx, cx, yS, hw, hh, hSalle, 'g', 0.34, 2, 0.66, 16, '#241a10');
  archeFace(ctx, cx, yS, hw, hh, hSalle, 'g', 0.38, 2, 0.62, 13, '#4a3418');
  const p1 = ptFace(cx, yS, hw, hh, hSalle, 'g', 0.26, 0);
  const p2 = ptFace(cx, yS, hw, hh, hSalle, 'g', 0.74, 0);
  colonneIso(ctx, p1.x - 2, p1.y, 6, hSalle - 4);
  colonneIso(ctx, p2.x + 2, p2.y, 6, hSalle - 4);
  // Toit en croupe de tuiles sur la salle
  toitIso(ctx, cx, yS - hSalle, hw, hh, 18);
  // Soupirail du hypocauste (petite grille sombre en bas de la face droite) + vapeurs des chaudes
  rectFace(ctx, cx, yS, hw, hh, hSalle, 'd', 0.3, 2, 0.44, 8, '#241a10');
  ctx.fillStyle = 'rgba(230,225,215,0.5)';
  ctx.beginPath(); ctx.arc(cx + 10, yS - hSalle - 20, 4.5, 0, Math.PI * 2); ctx.fill(); // vapeurs de la salle (v10 : celles de l'annexe retirée partent avec elle)
  // Bassin du frigidarium devant le portique : losange d'eau cerclé de pierre
  const bx = cx - 26, by = baseY + 6;
  losange(ctx, bx, by, 22, 11); ctx.fillStyle = C.pierreFonce; ctx.fill();
  losange(ctx, bx, by - 1, 17, 8); ctx.fillStyle = C.eau; ctx.fill();
  ctx.fillStyle = C.eauClair;
  losange(ctx, bx - 4, by - 2, 6, 2.5); ctx.fill();
  return c;
}

// ————— Égout : grande galerie voûtée d'où s'écoule l'eau du cloaca —————
function egout(ech = 1) {
  const C = PALETTE_ISO;
  const { c, ctx } = mkCanvas(Math.round(140 * ech), Math.round(92 * ech)); // v7 true-scale — ancre (70, 80)
  ctx.scale(ech, ech);
  ombre(ctx, 70, 82, 58, 8);
  // Rework « Pharaon » v2 : bouche de la cloaca maxima — quai de soutènement en grand appareil
  // (boîte iso extrudée), arche de la galerie dans le PLAN de la face gauche (archeFace),
  // canal d'eau en losange iso qui s'évacue vers l'avant, corniche en boîte iso.
  const cx = 70, baseY = 78;
  const hw = 54, hh = 20, hMur = 34;
  // Quai de soutènement
  boiteIso(ctx, cx, baseY, hw, hh, hMur, { haut: C.pierreFonce, gauche: C.pierreFonce, droite: C.pierreSombre });
  // Grand appareil : joints horizontaux + verticaux alternés dans les plans de face
  ctx.strokeStyle = 'rgba(60,48,32,0.4)'; ctx.lineWidth = 1;
  for (const v of [8, 16, 24, 31]) {
    for (const face of ['g', 'd']) {
      const a = ptFace(cx, baseY, hw, hh, hMur, face, 0.03, v);
      const b = ptFace(cx, baseY, hw, hh, hMur, face, 0.97, v);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
  }
  for (const face of ['g', 'd']) {
    for (const u of [0.2, 0.45, 0.7]) {
      const a = ptFace(cx, baseY, hw, hh, hMur, face, u, 0);
      const b = ptFace(cx, baseY, hw, hh, hMur, face, u, 8);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
  }
  // Arche de la galerie dans le plan de la face gauche +claveaux
  archeFace(ctx, cx, baseY, hw, hh, hMur, 'g', 0.28, 2, 0.72, 16, '#1c160e');
  ctx.strokeStyle = C.pierre; ctx.lineWidth = 2;
  for (const u of [0.34, 0.5, 0.66]) {
    const p0 = ptFace(cx, baseY, hw, hh, hMur, 'g', u, 14);
    const p1 = ptFace(cx, baseY, hw, hh, hMur, 'g', u, 19);
    ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
  }
  // Canal d'eau qui sort : losange iso large à l'arche, rétrécit vers l'avant-gauche
  ctx.fillStyle = C.eau;
  ctx.beginPath();
  ctx.moveTo(cx - 20, baseY - 2); ctx.lineTo(cx + 8, baseY + 6); ctx.lineTo(cx - 16, baseY + 16); ctx.lineTo(cx - 40, baseY + 6);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = C.eauClair;
  ctx.beginPath();
  ctx.moveTo(cx - 18, baseY + 2); ctx.lineTo(cx - 2, baseY + 6); ctx.lineTo(cx - 10, baseY + 9); ctx.lineTo(cx - 26, baseY + 5);
  ctx.closePath(); ctx.fill();
  // Berges du canal (dalots de pierre)
  ctx.strokeStyle = C.pierreSombre; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(cx - 20, baseY - 2); ctx.lineTo(cx - 40, baseY + 6); ctx.lineTo(cx - 16, baseY + 16); ctx.stroke();
  // Corniche supérieure en boîte iso
  boiteIso(ctx, cx, baseY - hMur, hw + 4, hh + 2, 5, { haut: C.pierre, gauche: C.pierre, droite: C.pierreFonce });
  return c;
}

// ————— Latrines : petit bâtiment sur canal + toit à deux pans —————
function latrines(ech = 1) {
  const C = PALETTE_ISO;
  const { c, ctx } = mkCanvas(Math.round(130 * ech), Math.round(98 * ech)); // v7 true-scale — ancre (65, 78) ; v6 : 92→98 px, le coin SUD du canal
  ctx.scale(ech, ech);
  // d'eau (y=95) débordait du canvas et était rogné à plat (2026-12-08).
  ombre(ctx, 65, 80, 50, 8);
  // Rework « Pharaon » v2 : latrines publiques — banc de sièges en pierre (boîte iso) avec
  // baies sombres dans le PLAN de la face, abri à toit en croupe derrière, canal d'eau courante
  // en losange iso devant (comme les latrines de Pompéi sur la via).
  const cx = 65, baseY = 76;
  const hw = 40, hh = 16, hBanc = 14;
  // Canal d'eau devant (losange iso cerclé de pierre)
  losange(ctx, cx, baseY + 6, 52, 13); ctx.fillStyle = C.pierreFonce; ctx.fill();
  losange(ctx, cx, baseY + 5, 42, 9); ctx.fillStyle = C.eau; ctx.fill();
  ctx.fillStyle = C.eauClair;
  losange(ctx, cx - 10, baseY + 4, 10, 2.5); ctx.fill();
  // Banc des sièges : boîte iso ; baies en parallelogrammes dans la face gauche
  boiteIso(ctx, cx, baseY, hw, hh, hBanc, { haut: C.pierre, gauche: C.pierre, droite: C.pierreFonce });
  for (const u of [0.18, 0.42, 0.66, 0.88]) {
    rectFace(ctx, cx, baseY, hw, hh, hBanc, 'g', u - 0.07, 3, u + 0.07, hBanc - 3, '#1c160e');
  }
  // Assise (marbre) sur le dessus du banc
  ctx.fillStyle = '#e8dcc0';
  losange(ctx, cx, baseY - hBanc, hw - 3, hh - 1.5); ctx.fill();
  // Abri derrière : murs + toit en croupe de tuiles (toitIso)
  const ax = cx + 6, ay = baseY - 10, ahw = 30, ahh = 12, hAbri = 16;
  boiteIso(ctx, ax, ay, ahw, ahh, hAbri, { haut: C.pierreFonce, gauche: C.pierreFonce, droite: C.pierreSombre });
  toitIso(ctx, ax, ay - hAbri, ahw, ahh, 10);
  // Soupirail d'aération sur le pignon droit de l'abri
  rectFace(ctx, ax, ay, ahw, ahh, hAbri, 'd', 0.4, 8, 0.6, 13, '#241a10');
  return c;
}

// ————— Amphithéâtre : ellipse à gradins avec arcades frontales —————
function amphitheatre(ech = 1) {
  const C = PALETTE_ISO;
  const { c, ctx } = mkCanvas(Math.round(176 * ech), Math.round(108 * ech)); // v7 true-scale — ancre (88, 66) ; v6 : 92→108 px, la face avant extrudée
  ctx.scale(ech, ech);
  // de l'enceinte descendait à y=104 (bas de l'ellipse de base) et était rognée à plat (2026-12-08).
  ombre(ctx, 88, 84, 78, 10);
  // Rework « Pharaon » v2 : amphithéâtre d'après Nîmes — enceinte ovale EXTRUDÉE (hauteur
  // réelle) à deux niveaux d'arcades sur la face avant, calcaire clair ; à l'intérieur, la
  // cavea ne se lit que du côté LOINTAIN (la paroi avant masque la cavea proche, comme en
  // vraie vue iso) ; arène de sable ; mâts du velarium sur le rebord arrière.
  const cx = 88, yb = 80, yTopC = 54;   // centre de l'ellipse de base / du rebord supérieur
  const rx = 78, ry = 24, ryT = 21;
  const yF = (dx) => yTopC + ryT * Math.sqrt(Math.max(0, 1 - (dx / rx) ** 2)); // courbe du rebord avant
  // Bandeau de l'enceinte : face avant extrudée (rebord avant → base avant)
  ctx.fillStyle = '#d8c9a6'; // parement calcaire éclairé
  ctx.beginPath();
  for (let i = 0; i <= 24; i += 1) { const dx = -rx + (i / 24) * 2 * rx; const x = cx + dx; const y = yF(dx); if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
  for (let i = 24; i >= 0; i -= 1) { const dx = -rx + (i / 24) * 2 * rx; const x = cx + dx; const y = yb + ry * Math.sqrt(Math.max(0, 1 - (dx / rx) ** 2)); ctx.lineTo(x, y); }
  ctx.closePath(); ctx.fill();
  // Ombre du soubassement le long de la base
  ctx.fillStyle = 'rgba(90,70,45,0.35)';
  ctx.beginPath();
  for (let i = 0; i <= 24; i += 1) { const dx = -rx + (i / 24) * 2 * rx; const x = cx + dx; const y = yb + ry * Math.sqrt(Math.max(0, 1 - (dx / rx) ** 2)); if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
  for (let i = 24; i >= 0; i -= 1) { const dx = -rx + (i / 24) * 2 * rx; const x = cx + dx; const y = yb + ry * Math.sqrt(Math.max(0, 1 - (dx / rx) ** 2)) - 5; ctx.lineTo(x, y); }
  ctx.closePath(); ctx.fill();
  // Deux niveaux d'arcades (arches sombres posées sur la courbe du parement)
  const arche = (x, yBase, w, h) => {
    ctx.beginPath();
    ctx.moveTo(x - w / 2, yBase);
    ctx.lineTo(x - w / 2, yBase - h);
    ctx.quadraticCurveTo(x, yBase - h - w * 0.55, x + w / 2, yBase - h);
    ctx.lineTo(x + w / 2, yBase);
    ctx.closePath(); ctx.fill();
  };
  for (const [yOff, h, w] of [[21, 8, 8], [10, 8, 7]]) {
    for (let i = -4; i <= 4; i += 1) {
      const dx = i * 16;
      ctx.fillStyle = '#241a10';
      arche(cx + dx, yF(dx) + yOff, w, h);
      ctx.fillStyle = 'rgba(120,100,70,0.5)'; // claveau saillant
      ctx.fillRect(cx + dx - w / 2 - 1, yF(dx) + yOff - h, 1.5, h);
    }
  }
  // Ligne de courant entre les deux niveaux (suit la courbe du parement)
  ctx.strokeStyle = C.pierreSombre; ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i <= 24; i += 1) { const dx = -rx + (i / 24) * 2 * rx; const x = cx + dx; const y = yF(dx) + 15; if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
  ctx.stroke();
  // Rebord supérieur (chemin de ronde) puis ouverture du cavea
  ctx.fillStyle = '#e6dab8';
  ctx.beginPath(); ctx.ellipse(cx, yTopC, rx, ryT, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = C.contourClair; ctx.lineWidth = 1; ctx.stroke();
  ctx.fillStyle = '#2a2018'; // intérieur ombré du bowl
  ctx.beginPath(); ctx.ellipse(cx, yTopC, rx - 9, ryT - 6, 0, 0, Math.PI * 2); ctx.fill();
  // Cavea : demis-disques concentriques du côté LOINTAIN (demi-ellipses supérieures) —
  // plus profonds et plus espacés pour que les gradins se lisent comme des assises
  const seatCols = ['#b7a67f', '#a49067', '#b7a67f', '#8f7b55'];
  for (let k = 0; k < 4; k += 1) {
    ctx.fillStyle = seatCols[k];
    ctx.beginPath();
    ctx.ellipse(cx, yTopC - 2 - k * 4, rx - 11 - k * 12, ryT - 6 - k * 4.5, 0, Math.PI, Math.PI * 2);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(70,55,35,0.5)'; ctx.lineWidth = 1; // marche du gradin
    ctx.beginPath();
    ctx.ellipse(cx, yTopC - 2 - k * 4, rx - 11 - k * 12, ryT - 6 - k * 4.5, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
  // Arène de sable + podium (muret) autour — débordant légèrement sur le rebord avant
  ctx.fillStyle = C.pierreFonce;
  ctx.beginPath(); ctx.ellipse(cx, yTopC + 4, 36, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#cbb98a';
  ctx.beginPath(); ctx.ellipse(cx, yTopC + 3, 32, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(140,110,70,0.5)'; // traces de râteaux dans le sable
  for (const [ox, oy] of [[-12, 1], [6, 3], [16, 0]]) ctx.fillRect(cx + ox, yTopC + 3 + oy, 5, 1.5);
  // Mâts du velarium sur le rebord arrière + cordes
  ctx.strokeStyle = C.boisFonce; ctx.lineWidth = 2;
  const masts = [];
  for (const a of [Math.PI * 1.15, Math.PI * 1.35, Math.PI * 1.5, Math.PI * 1.65, Math.PI * 1.85]) {
    const x = cx + Math.cos(a) * (rx - 4);
    const y = yTopC + Math.sin(a) * (ryT - 2);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 9); ctx.stroke();
    masts.push([x, y - 9]);
  }
  ctx.strokeStyle = 'rgba(90,70,45,0.6)'; ctx.lineWidth = 1;
  for (let i = 0; i < masts.length - 1; i += 1) {
    ctx.beginPath(); ctx.moveTo(masts[i][0], masts[i][1]); ctx.lineTo(masts[i + 1][0], masts[i + 1][1]); ctx.stroke();
  }
  return c;
}

// ————— Théâtre v3 (2026-12-07, d'après l'image de référence fournie par l'enseignant) —————
// Vocabulaire du visuel : gradins CONCENTRIQUES en pierre claire qui enveloppent l'orchestra
// (demi-disques imbriqués du côté spectateur), orchestra plane avec gradins d'accès, scaenae
// frons SUR PLUSIEURS NIVEAUX à niches rectangulaires et pilastres, ailes post-scenae coiffées
// de tuiles terracotta, mur extérieur courbe avec corniche claire et chemin de ronde.
function theatre(ech = 1) {
  const C = PALETTE_ISO;
  const { c, ctx } = mkCanvas(Math.round(168 * ech), Math.round(92 * ech)); // v7 true-scale — ancre (84, 74)
  ctx.scale(ech, ech);
  // v9 (2026-12-09, retour enseignant « le théâtre flotte ») : l'ombre suit l'EMPREINTE au sol de
  // la cavea (demi-disque projeté, +4 px sous la courbe et +4 px de rim sur les flancs) ; l'ellipse
  // plate de v7 ne touchait la cavea qu'en son point bas, l'herbe restait visible sous les flancs
  // → lecture « survol ». Trainée directionnelle conservée (soleil haut-gauche).
  ctx.fillStyle = 'rgba(20,15,8,0.38)';
  ctx.beginPath(); ctx.ellipse(84, 48, 80, 31, 0, 0, Math.PI); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(20,15,8,0.30)';
  ctx.beginPath(); ctx.ellipse(116, 78, 46, 6, 0.18, 0, Math.PI * 2); ctx.fill();
  const cx = 84, cy = 44; // centre du bowl ; le bord PLAT de la cavea porte la scaenae frons
  // 1. SCAENAE FRONS D'ABORD (derrière) : mur triomphal central + deux ailes latérales à toit
  // croupé terracotta (post-scenae). Leurs bases sont masquées par la cavea dessinée ensuite :
  // le tout ne forme plus des éléments flottants mais un seul bâtiment continu.
  for (const s of [-1, 1]) { // ailes post-scenae (boîtes basses + toit en croupe)
    boiteIso(ctx, cx + s * 46, cy - 4, 15, 5, 9, { haut: '#efe6cf', gauche: '#e8dcc0', droite: C.pierreFonce });
    toitIso(ctx, cx + s * 46, cy - 13, 15, 5, 5, { o: 3 });
  }
  const sw = 30, sh = 6, shh = 22;
  boiteIso(ctx, cx, cy - 4, sw, sh, shh, { haut: '#efe6cf', gauche: '#e8dcc0', droite: '#c9b489' });
  for (const face of ['g', 'd']) {
    for (const u of [0.25, 0.75]) archeFace(ctx, cx, cy - 4, sw, sh, shh, face, u - 0.16, 1, u + 0.16, 10, '#3a2c1c'); // portes
    for (const u of [0.2, 0.5, 0.8]) rectFace(ctx, cx, cy - 4, sw, sh, shh, face, u - 0.08, 13, u + 0.08, 19, '#3a2c1c'); // niches étage
    for (const u of [0.05, 0.35, 0.65, 0.95]) rectFace(ctx, cx, cy - 4, sw, sh, shh, face, u - 0.02, 11, u + 0.02, 21, '#f4ecd8'); // pilastres
  }
  // Entablement + attique plat + statues (mur triomphal, jamais un toit de maison)
  boiteIso(ctx, cx, cy - 4 - shh, sw + 3, sh + 1.5, 4, { haut: C.pierre, gauche: C.pierre, droite: C.pierreFonce });
  boiteIso(ctx, cx, cy - 4 - shh - 4, sw - 12, sh, 3, { haut: '#efe6cf', gauche: '#efe6cf', droite: C.pierreFonce });
  ctx.fillStyle = C.pierre; // statues sur l'attique (comme sur l'image de référence)
  for (const dx of [-14, 0, 14]) {
    ctx.fillRect(cx + dx - 1.5, cy - shh - 18, 3, 7);
    ctx.beginPath(); ctx.arc(cx + dx, cy - shh - 19, 2.2, 0, Math.PI * 2); ctx.fill();
  }
  // 2. Cavea : bandes concentriques de pierre chaude (demi-disques empilés) + escaliers radiaux
  const bandCols = ['#e7dcbd', '#cfbf9d', '#e7dcbd', '#cfbf9d'];
  const radii = [[70, 26], [60, 22], [50, 18], [40, 14]];
  for (let k = 0; k < 4; k += 1) {
    ctx.fillStyle = bandCols[k];
    ctx.beginPath(); ctx.ellipse(cx, cy, radii[k][0], radii[k][1], 0, 0, Math.PI); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(90,75,50,0.5)'; ctx.lineWidth = 1; // marche du gradin
    ctx.beginPath(); ctx.ellipse(cx, cy, radii[k][0], radii[k][1], 0, 0, Math.PI); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(90,75,50,0.35)'; ctx.lineWidth = 1; // escaliers radiaux (vomitoria)
  for (const a of [0.35, 0.75, 1.18, 1.57, 1.96, 2.39, 2.79]) {
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 40, cy + Math.sin(a) * 14);
    ctx.lineTo(cx + Math.cos(a) * 70, cy + Math.sin(a) * 26);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(90,75,50,0.18)'; // rangées de sièges (ticks intercalés, densité Pharaon)
  for (const a of [0.55, 0.95, 1.37, 1.77, 2.17, 2.59]) {
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 42, cy + Math.sin(a) * 15);
    ctx.lineTo(cx + Math.cos(a) * 68, cy + Math.sin(a) * 25);
    ctx.stroke();
  }
  // 3. Orchestra : demi-disque plat contre la frons (bord plat = son bord-fond), ombre portée
  // du mur, gradins d'accès en petits blocs sur le sol de l'orchestra.
  ctx.fillStyle = '#d8c9a0';
  ctx.beginPath(); ctx.ellipse(cx, cy, 34, 12.5, 0, 0, Math.PI); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = C.pierreSombre; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = 'rgba(70,55,35,0.28)'; // ombre de la scaenae frons sur le fond de l'orchestra
  ctx.beginPath(); ctx.ellipse(cx, cy, 33, 4.5, 0, 0, Math.PI); ctx.closePath(); ctx.fill();
  for (let k = 0; k < 4; k += 1) {
    boiteIso(ctx, cx - 18 + k * 12, cy + 5, 4, 2, 2.5, { haut: '#efe6cf', gauche: '#e0d4b8', droite: '#bfa87e' });
  }
  // 4. Mur extérieur courbe : anneau + corniche éclairée + chemin de ronde couvert terracotta
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.ellipse(cx, cy, 76, 29, 0, 0, Math.PI);
  ctx.ellipse(cx, cy, 70, 26, 0, Math.PI, 0, true);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = C.contourClair; ctx.lineWidth = 2; // corniche (arête éclairée soleil haut-gauche)
  ctx.beginPath(); ctx.ellipse(cx, cy, 76, 29, 0, 0, Math.PI); ctx.stroke();
  ctx.strokeStyle = C.terreCuite; ctx.lineWidth = 2; // chemin de ronde couvert au sommet du mur
  ctx.beginPath(); ctx.ellipse(cx, cy, 73, 27.5, 0, 0.12, Math.PI - 0.12); ctx.stroke();
  return c;
}

// ————— Cirque v3 (2026-12-07, d'après la reconstitution du Circus Maximus fournie par
// l'enseignant) : l'axe LONG suit un axe iso réel (pente +0.5, comme l'aqueduc), plus
// d'ellipse écran aplatie. Vocabulaire : carceres (portes de départ en peigne) à l'extrémité
// lointaine, spina basse avec obélisque + aedicula + metae, terrasses de gradins des deux
// côtés avec colonnades, mur extérieur à arcades au premier plan, tours d'angle à l'extrémité
// proche. Géométrie : projection iso réelle P(p, q) — p le long de l'axe long, q transversal.
function cirque(ech = 1) {
  const C = PALETTE_ISO;
  const { c, ctx } = mkCanvas(Math.round(240 * ech), Math.round(136 * ech)); // v7 true-scale — ancre (120, 110) : pied du mur côté spectateur
  ctx.scale(ech, ech);
  const UX = 0.894, UY = 0.447;  // axe long : bas-droite (pente 2:1)
  const VX = -0.894, VY = 0.447; // axe transversal : bas-gauche
  const P = (p, q, h = 0) => [120 + p * UX + q * VX, 68 + p * UY + q * VY - h];
  const quad = (a, b, d, e) => { // quadrilatère projeté (4 points [x,y])
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
    ctx.lineTo(d[0], d[1]); ctx.lineTo(e[0], e[1]); ctx.closePath(); ctx.fill();
  };
  const stadiumPath = (L, W) => { // contour « stade » (rectangle à bouts ronds) projeté
    const r = W / 2, e = L / 2 - r;
    ctx.beginPath();
    let premier = true;
    const push = (p, q) => {
      const [x, y] = P(p, q);
      if (premier) { ctx.moveTo(x, y); premier = false; } else ctx.lineTo(x, y);
    };
    for (let i = 0; i <= 10; i += 1) { const a = -Math.PI / 2 + (i / 10) * Math.PI; push(e + r * Math.cos(a), r * Math.sin(a)); }
    for (let i = 0; i <= 10; i += 1) { const a = Math.PI / 2 + (i / 10) * Math.PI; push(-e + r * Math.cos(a), r * Math.sin(a)); }
    ctx.closePath();
  };
  // v9 (2026-12-09, « le cirque flotte ») : l'ombre est l'EMPREINTE du stade PROJETÉE (stade
  // +8/+4 décalé bas-droite, soleil haut-gauche) — l'ellipse écran aplatie de v7 ne touchait pas
  // les coins du stade tourné → herbe visible sous la masse = « survol ».
  ctx.save();
  ctx.translate(5, 4);
  ctx.fillStyle = 'rgba(20,15,8,0.38)';
  stadiumPath(184, 96); ctx.fill();
  ctx.restore();

  // 1. Masse extérieure : gradins + murs (stade pierre foncée) puis terrasse interne claire
  ctx.fillStyle = C.pierreFonce; stadiumPath(176, 88); ctx.fill();
  ctx.strokeStyle = C.contourClair; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = C.pierre; stadiumPath(162, 78); ctx.fill();
  // Colonnades des terrasses : ticks le long des deux côtés longs
  ctx.strokeStyle = 'rgba(90,75,50,0.5)'; ctx.lineWidth = 1;
  for (let p = -70; p <= 70; p += 11) {
    for (const s of [1, -1]) {
      const [x1, y1] = P(p, s * 39); const [x2, y2] = P(p, s * 30);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }
  }

  // 2. Piste de sable + couloirs de course (carceres)
  ctx.fillStyle = '#cbb98a'; stadiumPath(140, 62); ctx.fill();
  ctx.strokeStyle = C.terreCuiteFonce; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = 'rgba(150,110,70,0.45)'; ctx.lineWidth = 1;
  stadiumPath(126, 52); ctx.stroke(); stadiumPath(112, 42); ctx.stroke();

  // 3. Carceres : peigne de stalles en pente au bout lointain (haut-gauche) — cloisons de
  // départ inclinées vers la piste, montants avant, auvent reliant les montants, et mur de
  // départ courbe derrière (arc convexe vers la piste), comme sur la reconstitution.
  ctx.strokeStyle = C.pierre; ctx.lineWidth = 3; // mur de départ (derrière les stalles)
  ctx.beginPath();
  for (let i = 0; i <= 8; i += 1) {
    const a = -Math.PI / 2 + (i / 8) * Math.PI;
    const [x, y] = P(-70 + 8 * Math.cos(a), 28 * Math.sin(a));
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  const sommetMontants = [];
  ctx.fillStyle = C.boisSombre;
  for (let k = -2; k <= 2; k += 1) {
    const off = Math.abs(k) * 2;
    quad(P(-68 - off, k * 10, 0), P(-55 - off, k * 10, 0), // cloison de stalle (paroi bois)
         P(-55 - off, k * 10, 5), P(-68 - off, k * 10, 5));
    const [x1, y1] = P(-55 - off, k * 10, 5);
    ctx.strokeStyle = C.boisSombre; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1, y1 - 6); ctx.stroke();   // montant avant
    sommetMontants.push([x1, y1 - 6]);
  }
  ctx.strokeStyle = C.terreCuiteFonce; ctx.lineWidth = 2.5; // auvent des carceres
  ctx.beginPath();
  sommetMontants.forEach(([x, y], i) => { if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
  ctx.stroke();

  // 4. Spina : longue barrière basse (face supérieure claire + face avant ombrée)
  ctx.fillStyle = '#e0d4b8';
  quad(P(-52, -4, 4), P(52, -4, 4), P(52, 4, 4), P(-52, 4, 4));
  ctx.fillStyle = C.pierreFonce;
  quad(P(-52, 4, 4), P(52, 4, 4), P(52, 4, 0), P(-52, 4, 0));
  ctx.strokeStyle = C.contourClair; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(...P(-52, -4, 4)); ctx.lineTo(...P(52, -4, 4)); ctx.stroke();
  // Obélisque (fût iso + pyramide dorée) sur la spina — monument principal
  {
    const [ox, oy] = P(-34, 0, 4);
    boiteIso(ctx, ox, oy, 3.5, 1.8, 26, { haut: '#e0d4b8', gauche: '#d8c9a6', droite: '#a89468' });
    ctx.fillStyle = C.terreCuite;
    ctx.beginPath(); ctx.moveTo(ox - 4.5, oy - 26); ctx.lineTo(ox + 4.5, oy - 26); ctx.lineTo(ox, oy - 34); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = C.contourClair; ctx.stroke();
  }
  // Aedicula (small temple de la spina) : boîte iso + fronton terracotta
  {
    const [ax, ay] = P(6, 0, 4);
    boiteIso(ctx, ax, ay, 7, 3.5, 9, { haut: '#efe6cf', gauche: '#e8dcc0', droite: '#c9b489' });
    ctx.fillStyle = C.terreCuite;
    ctx.beginPath(); ctx.moveTo(ax - 9, ay - 9); ctx.lineTo(ax + 9, ay - 9); ctx.lineTo(ax, ay - 15); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = C.contourClair; ctx.stroke();
  }
  // Metae : trois bornes de marbre évasées alignées au bout de la spina (plus hautes que
  // la spina pour rester lisibles à l'échelle du jeu)
  for (const p of [36, 44, 52]) {
    const [mx, my] = P(p, 0, 4);
    ctx.fillStyle = '#e8dcc0';
    ctx.beginPath(); ctx.moveTo(mx - 3.5, my); ctx.lineTo(mx + 3.5, my); ctx.lineTo(mx + 1.5, my - 13); ctx.lineTo(mx - 1.5, my - 13); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = C.pierreSombre; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = C.terreCuite; // pointe terracotta (lisibilité)
    ctx.beginPath(); ctx.moveTo(mx - 1.5, my - 13); ctx.lineTo(mx + 1.5, my - 13); ctx.lineTo(mx, my - 17); ctx.closePath(); ctx.fill();
  }

  // 5. Tours d'angle à l'extrémité proche (bas-droite) : boîtes iso + toit terracotta
  for (const q of [-24, 24]) {
    const [tx, ty] = P(76, q);
    boiteIso(ctx, tx, ty, 6, 3, 15, { haut: '#e0d4b8', gauche: '#cbb488', droite: '#a08a60' });
    ctx.fillStyle = C.terreCuite;
    ctx.beginPath();
    ctx.moveTo(tx - 8, ty - 15); ctx.lineTo(tx, ty - 18); ctx.lineTo(tx + 8, ty - 15); ctx.lineTo(tx, ty - 12);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = C.contourClair; ctx.stroke();
  }

  // 6. Mur extérieur à arcades au premier plan (côté long bas-droite) : face + arches sombres
  ctx.fillStyle = '#e8dcc0';
  quad(P(-64, 44, 10), P(64, 44, 10), P(64, 50, 10), P(-64, 50, 10)); // chemin de ronde
  ctx.fillStyle = C.pierre;
  quad(P(-64, 50, 10), P(64, 50, 10), P(64, 50, 0), P(-64, 50, 0));  // parement
  ctx.fillStyle = '#241a10';
  for (let p = -56; p <= 56; p += 14) {
    quad(P(p - 4, 50, 8), P(p + 4, 50, 8), P(p + 4, 50, 1), P(p - 4, 50, 1));
  }

  // 7. Petit char stylisé sur la piste (lisibilité « courses »)
  const [chx, chy] = P(24, -16);
  ctx.fillStyle = C.boisSombre; ctx.fillRect(chx - 6, chy - 4, 13, 6);
  ctx.beginPath(); ctx.arc(chx - 3, chy + 3, 3.2, 0, Math.PI * 2); ctx.arc(chx + 5, chy + 3, 3.2, 0, Math.PI * 2); ctx.fill();
  return c;
}

// ————— Itération carte du 2026-11-28 (retour playtest enseignant) —————
// Bâtiments multi-tuiles. v7 (2026-12-08) : au lieu d'agrandir le canvas en nearest-neighbour
// (détails écrasés aux ×2), le générateur source est ré-invoqué avec ech=facteur — rendu vectoriel
// TRUE-SCALE (ctx.scale dans le générateur) : colonnes, arcades et appareil restent nets. L'ancre
// (publiée dans ANCRE_ISO sous 'g-<id>') est mise à l'échelle proportionnellement, donc le
// bâtiment reste centré sur son empreinte ; appliquerAncre() fonctionne sans changer côté scène.
function miseEchelle(sourceFn, facteur, ancreSrc, dx = 0, dy = 0) {
  const c = sourceFn(facteur); // true-scale : le canvas revient déjà à la taille ×facteur
  return { canvas: c, ancre: [Math.round(ancreSrc[0] * facteur) + dx, Math.round(ancreSrc[1] * facteur) + dy] };
}

// ————— Tuile de campagne : champ labouré (sillons le long d'un axe iso) —————
function tuileChamp(tranche = 'les-deux') { // v21 : même règle que l'herbe — face à face seulement si utile
  const C = PALETTE_ISO;
  const HW = 56, HH = 28, TRANCHE = 12;
  const { c, ctx } = mkCanvas(112, tranche === 'aucune' ? HH * 2 : (HH * 2) + TRANCHE); // même géométrie que t-herbe
  if (tranche === 'les-deux' || tranche === 'gauche') {
    ctx.fillStyle = '#7a5c30'; // tranche terre labourée (bas-gauche)
    ctx.beginPath();
    ctx.moveTo(0, HH); ctx.lineTo(HW, HH * 2); ctx.lineTo(HW, HH * 2 + TRANCHE); ctx.lineTo(0, HH + TRANCHE);
    ctx.closePath(); ctx.fill();
  }
  if (tranche === 'les-deux' || tranche === 'droite') {
    ctx.fillStyle = '#654923'; // tranche terre labourée (bas-droit)
    ctx.beginPath();
    ctx.moveTo(HW, HH * 2); ctx.lineTo(112, HH); ctx.lineTo(112, HH + TRANCHE); ctx.lineTo(HW, HH * 2 + TRANCHE);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#b98d3e'; // terre dorée du champ mûr
  losange(ctx, HW, HH, HW, HH); ctx.fill();
  ctx.save(); // sillons coupés au losange
  losange(ctx, HW, HH, HW - 1, HH - 1); ctx.clip();
  ctx.strokeStyle = '#96702e'; ctx.lineWidth = 3;
  for (let k = -4; k <= 4; k += 1) { // sillons parallèles à l'axe haut-gauche → bas-droit
    ctx.beginPath();
    ctx.moveTo(HW + k * 16 - HW, HH);
    ctx.lineTo(HW + k * 16, HH + HH);
    ctx.stroke();
  }
  ctx.strokeStyle = '#caa04c'; ctx.lineWidth = 1;
  for (let k = -3; k <= 3; k += 1) {
    ctx.beginPath();
    ctx.moveTo(HW + k * 16 - HW + 8, HH);
    ctx.lineTo(HW + k * 16 + 8, HH + HH);
    ctx.stroke();
  }
  ctx.restore();
  losange(ctx, HW, HH, HW - 1, HH - 1); ctx.strokeStyle = '#7a5c30'; ctx.lineWidth = 2; ctx.stroke();
  return c;
}

// ————— Segment de voie romaine (une tuile de pavement, sans borne) —————
function segmentRoute() {
  const C = PALETTE_ISO;
  const HW = 56, HH = 28;
  const { c, ctx } = mkCanvas(112, 56); // losange plein, ancre centre (56, 28)
  losange(ctx, HW, HH, HW - 1, HH - 1); ctx.fillStyle = '#9a855c'; ctx.fill();
  const dalles = [[-24, -10], [0, -16], [24, -10], [-36, 2], [-12, -4], [12, -4], [36, 2], [-24, 14], [0, 8], [24, 14]];
  for (const [dx, dy] of dalles) {
    losange(ctx, HW + dx, HH + dy, 11, 5.5);
    ctx.fillStyle = '#b9a67c'; ctx.fill();
    ctx.strokeStyle = 'rgba(70,55,35,0.55)'; ctx.lineWidth = 1; ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(60,45,28,0.4)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(HW + 30, HH - 12); ctx.lineTo(HW - 30, HH + 12); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(HW + 22, HH - 16); ctx.lineTo(HW - 38, HH + 8); ctx.stroke();
  ctx.lineCap = 'butt';
  return c;
}

// ————— Borne milliaire (posée à l'extrémité village de la voie) —————
function borneMilliaire() {
  const C = PALETTE_ISO;
  const { c, ctx } = mkCanvas(44, 44); // ancre (22, 36) = pied de la borne
  ombre(ctx, 22, 37, 10, 3);
  ctx.fillStyle = C.pierreSombre; ctx.fillRect(15, 32, 14, 4);
  ctx.fillStyle = C.pierreFonce; ctx.fillRect(16, 28, 12, 4);
  ctx.fillStyle = C.pierre; ctx.fillRect(19, 8, 7, 20);
  ctx.fillStyle = C.pierreFonce; ctx.fillRect(22, 8, 4, 20);
  ctx.beginPath(); ctx.arc(22.5, 7, 4.5, Math.PI, 0); ctx.closePath(); ctx.fillStyle = C.pierre; ctx.fill();
  ctx.strokeStyle = 'rgba(70,55,35,0.7)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(20, 14); ctx.lineTo(26, 14); ctx.moveTo(20, 18); ctx.lineTo(26, 18); ctx.stroke();
  return c;
}

// ————— Segment d'aqueduc : arcade à l'échelle d'une tuile —————
// La ligne d'arcade suit la pente iso (+0.5 px de haut par px de large) : décalée du pas d'une
// tuile (56, 28), elle se raccorde exactement aux segments voisins → arcade continue sur la carte.
function segmentAqueduc() {
  const C = PALETTE_ISO;
  const { c, ctx } = mkCanvas(120, 120); // ancre (60, 84) = centre du losange de la tuile
  // Rework « Pharaon » v2 : segment d'aqueduc en vraie iso — le chenal court le long de
  // l'arête iso (pente 2:1), piliers à base losange, arches dans le PLAN de la face (le cintre
  // est une demi-ellipse inclinée, jamais un arc écran), appareil de pierre parallèle à la pente.
  const pente = (x) => x * 0.5;
  ombre(ctx, 60, 92, 48, 6);
  const yCh = (x) => 26 + pente(x);            // ligne du chenal (arête iso)
  const ySom = (x) => yCh(x) - 26;             // sommet des piliers
  // Piliers : losange de base + fût bicolore (face éclairée / ombrée) + chapiteau losange
  for (const u of [14, 60, 106]) {
    const yb = yCh(u) + 16;
    ctx.fillStyle = C.pierreFonce;
    losange(ctx, u, yb, 9, 4.5); ctx.fill();   // socle au sol
    ctx.fillStyle = C.pierre;
    ctx.fillRect(u - 6, ySom(u), 12, yb - ySom(u));
    ctx.fillStyle = C.pierreFonce;
    ctx.fillRect(u + 1, ySom(u), 5, yb - ySom(u)); // face ombrée
    ctx.fillStyle = C.pierre;
    losange(ctx, u, ySom(u), 8, 4); ctx.fill();    // chapiteau (abaque)
  }
  // Archatures : bandeau incliné entre piliers + arches dans le plan de la face
  ctx.fillStyle = C.pierre;
  ctx.beginPath();
  ctx.moveTo(0, yCh(0) - 12); ctx.lineTo(120, yCh(120) - 12); ctx.lineTo(120, yCh(120)); ctx.lineTo(0, yCh(0));
  ctx.closePath(); ctx.fill();
  // Arcs sombres (cintre en demi-ellipse inclinée suivant la pente)
  for (const u of [37, 83]) {
    ctx.fillStyle = 'rgba(28,22,14,0.6)';
    const y0 = yCh(u) - 2;
    ctx.beginPath();
    ctx.moveTo(u - 9, y0);
    ctx.quadraticCurveTo(u - 9, y0 - 16, u, y0 - 16 + pente(9) * 0.5);
    ctx.quadraticCurveTo(u + 9, y0 - 16, u + 9, y0);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = C.contourClair; ctx.lineWidth = 1; ctx.stroke();
  }
  // Chenal : lèvre supérieure + eau + reflets, tout parallèle à la pente 2:1
  ctx.fillStyle = C.pierreFonce;
  ctx.beginPath();
  ctx.moveTo(0, yCh(0) - 14); ctx.lineTo(120, yCh(120) - 14); ctx.lineTo(120, yCh(120) - 10); ctx.lineTo(0, yCh(0) - 10);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = C.eau;
  ctx.beginPath();
  ctx.moveTo(4, yCh(4) - 12); ctx.lineTo(116, yCh(116) - 12); ctx.lineTo(116, yCh(116) - 8); ctx.lineTo(4, yCh(4) - 8);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = C.eauClair;
  for (const [x0, len] of [[16, 24], [56, 26], [92, 20]]) {
    ctx.beginPath();
    ctx.moveTo(x0, yCh(x0) - 11); ctx.lineTo(x0 + len, yCh(x0 + len) - 11);
    ctx.lineTo(x0 + len, yCh(x0 + len) - 9.5); ctx.lineTo(x0, yCh(x0) - 9.5);
    ctx.closePath(); ctx.fill();
  }
  return c;
}

// ————— Tête d'aqueduc (arrivée des eaux au bord de la carte) —————
function teteAqueduc() {
  const C = PALETTE_ISO;
  const { c, ctx } = mkCanvas(120, 116); // ancre (60, 104)
  ombre(ctx, 60, 106, 46, 7);
  // Rework « Pharaon » v2 : tour de captage en boîte iso (losange de toit, deux faces),
  // arche de la source dans le plan de la face gauche, appareil parallèle aux pentes,
  // puis départ du chenal le long de l'arête iso vers le premier segment.
  const cx = 58, baseY = 102, hw = 20, hh = 10, hTour = 58;
  // Tour de captage
  boiteIso(ctx, cx, baseY, hw, hh, hTour, { haut: C.pierreFonce, gauche: C.pierreSombre, droite: C.pierreSombre });
  // Appareilage : joints horizontaux dans les plans de face
  ctx.strokeStyle = 'rgba(60,48,32,0.4)'; ctx.lineWidth = 1;
  for (const v of [10, 20, 30, 40, 50]) {
    for (const face of ['g', 'd']) {
      const a = ptFace(cx, baseY, hw, hh, hTour, face, 0.06, v);
      const b = ptFace(cx, baseY, hw, hh, hTour, face, 0.94, v);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
  }
  // Arche de la source dans le plan de la face gauche + eau qui en sort
  archeFace(ctx, cx, baseY, hw, hh, hTour, 'g', 0.25, 2, 0.75, 18, '#1c160e');
  ctx.strokeStyle = C.pierre; ctx.lineWidth = 2;
  ctx.beginPath();
  const a0 = ptFace(cx, baseY, hw, hh, hTour, 'g', 0.25, 18);
  const a1 = ptFace(cx, baseY, hw, hh, hTour, 'g', 0.75, 18);
  ctx.moveTo(a0.x, a0.y); ctx.lineTo(a1.x, a1.y); ctx.stroke();
  ctx.fillStyle = C.eau;
  ctx.beginPath();
  ctx.moveTo(cx - 8, baseY + 2); ctx.lineTo(cx + 6, baseY + 6); ctx.lineTo(cx - 2, baseY + 11); ctx.lineTo(cx - 14, baseY + 6);
  ctx.closePath(); ctx.fill();
  // Couronnement : losange de toit en léger débord
  ctx.fillStyle = C.pierre;
  losange(ctx, cx, baseY - hTour, hw + 3, hh + 1.5); ctx.fill();
  ctx.strokeStyle = C.contourClair; ctx.lineWidth = 1; ctx.stroke();
  // Départ du chenal suivant la pente iso (+0.5) vers le premier segment (raccord visuel)
  const yC = (x) => 40 + (x - 40) * 0.5;
  ctx.fillStyle = C.pierre;
  ctx.beginPath(); ctx.moveTo(40, yC(40)); ctx.lineTo(120, yC(120)); ctx.lineTo(120, yC(120) + 14); ctx.lineTo(40, yC(40) + 14);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = C.eau;
  ctx.beginPath(); ctx.moveTo(44, yC(44) + 2); ctx.lineTo(116, yC(116) + 2); ctx.lineTo(116, yC(116) + 8); ctx.lineTo(44, yC(44) + 8);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = C.pierreFonce; ctx.lineWidth = 2.5; // lèvre supérieure du chenal
  ctx.beginPath(); ctx.moveTo(40, yC(40)); ctx.lineTo(120, yC(40 + 80 * 0.5)); ctx.stroke();
  return c;
}

// ————— Conduite secondaire : chenal de pierre au sol (aqueduc → thermes/latrines) —————
// Demande enseignant 2026-12-07 : relier visuellement les bâtiments qui boivent dans l'aqueduc
// (« souligner que ces infrastructures sont liées »). Le chenal court le long de l'AXE r (à
// l'écran : −56 px en x, +28 px en y par tuile — pente 2:1 inverse de celle des segments
// d'aqueduc) ; ses extrémités tombent exactement aux MILIEUX DES ARÊTES du losange de tuile →
// les conduites se raccordent bout à bout : tuile d'aqueduc (amont) → conduite → bâtiment (aval),
// une chaîne continue à l'écran. Le chenal de l'aqueduc ÉLEVÉ (sur les arches) déverse au sol :
// la conduite naît sous l'ouvrage et court vers le bâtiment, comme un canal de distribution.
function segmentConduite() {
  const C = PALETTE_ISO;
  const { c, ctx } = mkCanvas(112, 68); // ancre (56, 28) — même gabarit que r-segment / t-herbe
  const A = { x: 84, y: 14 }; // milieu de l'arête haut-droite → vers la tuile d'aqueduc (r−1,c)
  const B = { x: 28, y: 42 }; // milieu de l'arête bas-gauche → vers le bâtiment (r+1,c)
  ombre(ctx, 56, 40, 30, 6);
  const dx = B.x - A.x, dy = B.y - A.y;       // axe du chenal (−56, +28)
  const len = Math.hypot(dx, dy);
  const nx = -dy / len, ny = dx / len;        // perpendiculaire écran (vers haut-gauche / bas-droite)
  const lerp = (t) => ({ x: A.x + dx * t, y: A.y + dy * t });
  const bande = (w, fill) => {                // parallélogramme le long de l'axe ( demi-largeur w)
    ctx.fillStyle = fill;
    ctx.beginPath();
    const a = lerp(0), b = lerp(1);
    ctx.moveTo(a.x + nx * w, a.y + ny * w); ctx.lineTo(b.x + nx * w, b.y + ny * w);
    ctx.lineTo(b.x - nx * w, b.y - ny * w); ctx.lineTo(a.x - nx * w, a.y - ny * w);
    ctx.closePath(); ctx.fill();
  };
  bande(9, C.pierre);         // cuvette de pierre : faces extérieures éclairées
  bande(6.5, C.pierreFonce);  // gouttière creusée
  bande(4.5, C.eau);          // eau courante
  // Paroi avant (côté bas-droite, extrudée de 5 px vers le bas) : maçonnerie dans l'ombre
  const fa = lerp(0), fb = lerp(1);
  ctx.fillStyle = C.pierreSombre;
  ctx.beginPath();
  ctx.moveTo(fa.x - nx * 9, fa.y - ny * 9); ctx.lineTo(fb.x - nx * 9, fb.y - ny * 9);
  ctx.lineTo(fb.x - nx * 9, fb.y - ny * 9 + 5); ctx.lineTo(fa.x - nx * 9, fa.y - ny * 9 + 5);
  ctx.closePath(); ctx.fill();
  // Arête supérieure éclairée (soleil haut-gauche) sur le côté haut-gauche
  ctx.strokeStyle = C.contourClair; ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(fa.x + nx * 9, fa.y + ny * 9); ctx.lineTo(fb.x + nx * 9, fb.y + ny * 9);
  ctx.stroke();
  // Joints de maçonnerie traversant les deux lèvres de pierre (jamais l'eau)
  ctx.strokeStyle = 'rgba(60,48,32,0.45)';
  for (const t of [0.22, 0.5, 0.78]) {
    const p = lerp(t);
    ctx.beginPath();
    ctx.moveTo(p.x + nx * 9, p.y + ny * 9); ctx.lineTo(p.x + nx * 6.5, p.y + ny * 6.5);
    ctx.moveTo(p.x - nx * 6.5, p.y - ny * 6.5); ctx.lineTo(p.x - nx * 9, p.y - ny * 9);
    ctx.stroke();
  }
  // Reflets clairs sur l'eau (l'alpha scintille en scène via le calque a-eau-conduite)
  ctx.fillStyle = C.eauClair;
  for (const [t0, t1] of [[0.1, 0.28], [0.42, 0.6], [0.74, 0.9]]) {
    const p0 = lerp(t0), p1 = lerp(t1);
    ctx.beginPath();
    ctx.moveTo(p0.x + nx * 1.5, p0.y + ny * 1.5); ctx.lineTo(p1.x + nx * 1.5, p1.y + ny * 1.5);
    ctx.lineTo(p1.x - nx * 1.5, p1.y - ny * 1.5); ctx.lineTo(p0.x - nx * 1.5, p0.y - ny * 1.5);
    ctx.closePath(); ctx.fill();
  }
  return c;
}

// a-eau-conduite : calque lumineux posé sur segmentConduite (même gabarit 112×68, même ancre →
// alignement parfait). L'image scintille en scène via _animerEau (alpha en boucle).
function eauConduite() {
  const { c, ctx } = mkCanvas(112, 68); // ancre (56, 28)
  const A = { x: 84, y: 14 }, B = { x: 28, y: 42 };
  const dx = B.x - A.x, dy = B.y - A.y;
  const len = Math.hypot(dx, dy);
  const nx = -dy / len, ny = dx / len;
  ctx.fillStyle = 'rgba(150,200,235,0.55)'; // bande lumineuse dans la gouttière (comme a-eau)
  ctx.beginPath();
  ctx.moveTo(A.x + nx * 3, A.y + ny * 3); ctx.lineTo(B.x + nx * 3, B.y + ny * 3);
  ctx.lineTo(B.x - nx * 3, B.y - ny * 3); ctx.lineTo(A.x - nx * 3, A.y - ny * 3);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(235,246,255,0.7)'; // éclats qui « glissent »
  for (const [t0, t1] of [[0.14, 0.32], [0.46, 0.64], [0.78, 0.94]]) {
    const p0 = { x: A.x + dx * t0, y: A.y + dy * t0 };
    const p1 = { x: A.x + dx * t1, y: A.y + dy * t1 };
    ctx.beginPath();
    ctx.moveTo(p0.x + nx * 1.5, p0.y + ny * 1.5); ctx.lineTo(p1.x + nx * 1.5, p1.y + ny * 1.5);
    ctx.lineTo(p1.x - nx * 1.5, p1.y - ny * 1.5); ctx.lineTo(p0.x - nx * 1.5, p0.y - ny * 1.5);
    ctx.closePath(); ctx.fill();
  }
  return c;
}

// ————— Bétail des champs + camp romain (retours enseignant 2026-11-28) —————

function mouton() {
  const { c, ctx } = mkCanvas(28, 22); // ancre (14, 20)
  ctx.fillStyle = PALETTE_ISO.contour;
  ctx.fillRect(7, 16, 3, 4); ctx.fillRect(17, 16, 3, 4); // pattes
  ctx.fillStyle = '#efe8da';
  ctx.beginPath(); ctx.ellipse(14, 12, 9, 6, 0, 0, Math.PI * 2); ctx.fill(); // toison
  ctx.fillStyle = '#d9cfbc';
  ctx.beginPath(); ctx.ellipse(11, 10, 3, 2.5, 0, 0, Math.PI * 2); ctx.fill(); // boucles
  ctx.fillStyle = PALETTE_ISO.contourClair;
  ctx.beginPath(); ctx.ellipse(21, 9, 4, 3.4, 0, 0, Math.PI * 2); ctx.fill(); // tête foncée
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(22, 8, 1, 1); // œil
  return c;
}

function vache() {
  const { c, ctx } = mkCanvas(36, 28); // ancre (18, 26)
  ctx.fillStyle = PALETTE_ISO.contour;
  ctx.fillRect(9, 20, 4, 6); ctx.fillRect(23, 20, 4, 6); // pattes
  ctx.fillStyle = '#f2ead9';
  ctx.beginPath(); ctx.ellipse(18, 14, 12, 7.5, 0, 0, Math.PI * 2); ctx.fill(); // corps
  ctx.fillStyle = PALETTE_ISO.boisSombre;
  ctx.beginPath(); ctx.ellipse(13, 12, 4.5, 3.4, 0.3, 0, Math.PI * 2); ctx.fill(); // tache
  ctx.beginPath(); ctx.ellipse(22, 16, 3.8, 2.8, -0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e4d9c2';
  ctx.beginPath(); ctx.ellipse(5, 11, 5, 4.4, 0, 0, Math.PI * 2); ctx.fill(); // tête à gauche
  ctx.fillStyle = PALETTE_ISO.contourClair;
  ctx.fillRect(3, 6, 2, 3); ctx.fillRect(7, 5, 2, 3); // cornes
  ctx.fillStyle = PALETTE_ISO.contour;
  ctx.fillRect(4, 10, 1, 1); // œil
  return c;
}

function campRomain() {
  const { c, ctx } = mkCanvas(300, 210); // ancre (150, 190) — empreinte ~3 tuiles × 2
  // Rework « Pharaon » v2 : castra rectangulaires d'après les forts en terre de la Gaule
  // (exemple : camptus d'Alise-Sainte-Reine) — enceinte RECTANGULAIRE en palissade sur un
  // losange iso (le rectangle en vraie perspective), via principalis en terre battue claire,
  // rangs de tentes (contournes) iso alignés perpendiculairement à la via, porte à deux tours
  // sur la face avant-droite (côté voie), vexillum SPQR au centre du prétoire.
  const cx = 150, cy = 132;           // centre du losange d'enceinte
  const hw = 132, hh = 62;            // demi-diagonales du rectangle iso
  // Talus + sol intérieur du camp (losanges iso imbriqués)
  ctx.fillStyle = PALETTE_ISO.contour;
  losange(ctx, cx, cy + 2, hw, hh); ctx.fill();
  ctx.fillStyle = '#9c7d4f';
  losange(ctx, cx, cy, hw - 4, hh - 2); ctx.fill();          // talus
  ctx.fillStyle = PALETTE_ISO.terreCuiteFonce;
  losange(ctx, cx, cy - 2, hw - 10, hh - 5); ctx.fill();     // crête de la palissade
  ctx.fillStyle = '#b98d5a';
  losange(ctx, cx, cy - 3, hw - 16, hh - 8); ctx.fill();     // sol intérieur
  // Via principalis : bande claire le long de l'axe iso avant-droit → arrière-gauche
  ctx.fillStyle = '#c9a876';
  ctx.beginPath();
  ctx.moveTo(cx - 60, cy + 26); ctx.lineTo(cx + 74, cy - 20); ctx.lineTo(cx + 62, cy - 26); ctx.lineTo(cx - 72, cy + 20);
  ctx.closePath(); ctx.fill();
  // Palissade : pieux verticaux espacés le long des 4 arêtes du losange (sauf trou de la porte)
  const pieu = (x, y) => {
    ctx.fillStyle = PALETTE_ISO.boisSombre;
    ctx.fillRect(x - 2, y - 13, 4, 13);
    ctx.fillStyle = PALETTE_ISO.bois;
    ctx.fillRect(x - 2, y - 13, 4, 3); // pointe taillée
  };
  const arrete = (x0, y0, x1, y1, n, saut) => { // n pieux, sauf autour de u=saut (porte)
    for (let i = 0; i <= n; i += 1) {
      const u = i / n;
      if (saut >= 0 && u > saut - 0.09 && u < saut + 0.09) continue;
      pieu(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u);
    }
  };
  // Arêtes : avant-droite (porte au milieu), avant-gauche, arrière-gauche, arrière-droite
  arrete(cx, cy - 3 + hh - 8, cx + hw - 16, cy - 3, 12, 0.5);   // avant-droite (S→E)
  arrete(cx, cy - 3 + hh - 8, cx - hw + 16, cy - 3, 12, -1);    // avant-gauche (S→W)
  arrete(cx - hw + 16, cy - 3, cx, cy - 3 - hh + 8, 12, -1);    // arrière-gauche (W→N)
  arrete(cx, cy - 3 - hh + 8, cx + hw - 16, cy - 3, 12, -1);    // arrière-droite (N→E)
  // Porte de la via praetoria : deux tours ISO (boîtes extrudées) + linteau sur l'arête
  // avant-droite (u≈0.5) — les tours sont des volumes iso, jamais des rectangles frontaux.
  const gx = cx + (hw - 16) * 0.5, gy = cy - 3 + (hh - 8) * 0.5;
  const tour = (ox, oy) => {
    boiteIso(ctx, gx + ox, gy + oy, 8, 4, 24, { haut: '#e0d2ae', gauche: '#cbb488', droite: '#a08a60' });
    // Cordes de la palissade tendues de chaque part vers la tour
    ctx.strokeStyle = PALETTE_ISO.boisSombre; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(gx + ox - 26, gy + oy + 13); ctx.lineTo(gx + ox, gy + oy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(gx + ox + 26, gy + oy - 13); ctx.lineTo(gx + ox, gy + oy); ctx.stroke();
  };
  tour(-14, 7); tour(14, -7);
  // Linteau entre les tours (poutre bois le long de l'arête) + battants ouverts
  ctx.strokeStyle = PALETTE_ISO.boisSombre; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(gx - 12, gy + 6); ctx.lineTo(gx + 12, gy - 6); ctx.stroke();
  ctx.fillStyle = PALETTE_ISO.bois;
  ctx.beginPath(); ctx.moveTo(gx - 8, gy + 4); ctx.lineTo(gx - 4, gy - 8); ctx.lineTo(gx - 1, gy + 2); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(gx + 8, gy - 4); ctx.lineTo(gx + 4, gy - 16); ctx.lineTo(gx + 1, gy - 6); ctx.closePath(); ctx.fill();
  // Rangée de tentes (contournes) iso perpendiculaires à la via principalis
  const tente = (x, y) => {
    const hw2 = 22, hh2 = 11, rh = 26;
    ctx.fillStyle = 'rgba(60,45,25,0.35)'; // ombre portée au sol (soleil haut-gauche)
    ctx.beginPath(); ctx.ellipse(x + 6, y + 4, hw2 * 0.9, hh2 * 0.7, 0, 0, Math.PI * 2); ctx.fill();
    const e1 = [x - hw2 / 2, y - hh2 / 2 - rh], e2 = [x + hw2 / 2, y + hh2 / 2 - rh];
    ctx.fillStyle = '#d9c9a8'; // pan éclairé (face SW)
    ctx.beginPath(); ctx.moveTo(e1[0], e1[1]); ctx.lineTo(e2[0], e2[1]);
    ctx.lineTo(x, y + hh2); ctx.lineTo(x - hw2, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#a3947a'; // pignon (face SE, ombre)
    ctx.beginPath(); ctx.moveTo(e2[0], e2[1]); ctx.lineTo(x + hw2, y); ctx.lineTo(x, y + hh2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = PALETTE_ISO.contourClair; // entrée sur le pignon
    ctx.beginPath(); ctx.moveTo(x + 7, y + 7); ctx.lineTo(x + 11, y + 1); ctx.lineTo(x + 15, y + 7); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = PALETTE_ISO.terreCuite; ctx.lineWidth = 5; // bandeau rouge le long du faîtage
    ctx.beginPath(); ctx.moveTo(e1[0], e1[1]); ctx.lineTo(e2[0], e2[1]); ctx.stroke();
    ctx.strokeStyle = PALETTE_ISO.contour; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(e1[0], e1[1]); ctx.lineTo(e2[0], e2[1]); ctx.lineTo(x + hw2, y);
    ctx.lineTo(x, y + hh2); ctx.lineTo(x - hw2, y); ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(e2[0], e2[1]); ctx.lineTo(x, y + hh2); ctx.stroke(); // arête avant
  };
  // Prétoire D'ABORD : sa tente et son vexillum sont les PLUS LOIN (y le plus petit) —
  // dessinés après la rangée, la tente du prétoire passait VISUELLEMENT DESSUS les autres.
  tente(140, 108);
  ctx.fillStyle = PALETTE_ISO.boisSombre;
  ctx.fillRect(139, 52, 3, 52); // hampe
  ctx.fillStyle = '#a8281e';
  ctx.fillRect(142, 54, 28, 20); // drapé rouge
  ctx.fillStyle = PALETTE_ISO.contour;
  ctx.fillRect(142, 54, 28, 2); ctx.fillRect(142, 72, 28, 2);
  ctx.fillStyle = '#e8d9a0';
  ctx.font = 'bold 8px monospace';
  ctx.fillText('SPQR', 146, 67); // lettres dorées
  ctx.fillStyle = PALETTE_ISO.terreCuite;
  ctx.fillRect(136, 48, 9, 4); // pommeau
  // Rangée de contournes, du plus loin au plus près (ordre de profondeur iso croissant)
  tente(96, 118); tente(126, 130); tente(156, 142); tente(186, 154);
  // Quatre légionnaires en rang devant le prétoire (casque + bouclier rouge)
  const legionnaire = (x, y) => {
    ctx.fillStyle = PALETTE_ISO.contour;
    ctx.fillRect(x - 3, y + 6, 2, 8); ctx.fillRect(x + 1, y + 6, 2, 8); // jambes
    ctx.fillStyle = '#b8bcc4';
    ctx.fillRect(x - 4, y - 4, 8, 10); // lorica segmentata
    ctx.fillStyle = PALETTE_ISO.contourClair;
    ctx.fillRect(x - 3, y - 9, 6, 5); // casque
    ctx.fillStyle = '#a8281e';
    ctx.fillRect(x - 7, y - 4, 4, 12); // bouclier (scutum) à gauche
    ctx.fillStyle = PALETTE_ISO.terreCuite;
    ctx.fillRect(x + 3, y - 12, 1, 16); // haste
  };
  legionnaire(84, 168); legionnaire(112, 176); legionnaire(140, 182); legionnaire(168, 176);
  return c;
}

// ————— Enregistrement de toutes les textures —————
export function initArtIso(textures) {
  const generer = (cle, fn) => { if (!textures.exists(cle)) textures.addCanvas(cle, fn()); };
  generer('t-herbe', tuileHerbeGrande);
  generer('b-site', site);
  generer('v-hutte', hutte);
  generer('v-insula', insula);
  generer('v-buisson', buisson);
  generer('v-arbre', arbre);
  generer('h-gaulois-a', () => habitant({ toge: false, varianteB: false }));
  generer('h-gaulois-b', () => habitant({ toge: false, varianteB: true }));
  generer('h-romain-a', () => habitant({ toge: true, varianteB: false }));
  generer('h-romain-b', () => habitant({ toge: true, varianteB: true }));
  generer('b-route', route);
  generer('b-temples', temples);
  generer('b-aqueduc', aqueduc);
  generer('b-thermes', thermes);
  generer('b-egout', egout);
  generer('b-latrines', latrines);
  generer('b-amphitheatre', amphitheatre);
  generer('b-theatre', theatre);
  generer('b-cirque', cirque);

  // Itération carte du 2026-11-28 (retour playtest enseignant) : campagne + voie + aqueduc étendu.
  generer('c-champ', tuileChamp);
  generer('r-segment', segmentRoute);
  generer('v-borne', borneMilliaire);
  generer('a-segment', segmentAqueduc);
  generer('a-tete', teteAqueduc);
  // Conduites secondaires aqueduc → thermes/latrines (demande enseignant 2026-12-07)
  generer('a-conduite', segmentConduite);
  generer('a-eau-conduite', eauConduite);

  // Retours enseignant du 2026-11-28 : bétail des champs + camp romain de la légion.
  generer('v-mouton', mouton);
  generer('v-vache', vache);
  generer('v-camp', campRomain);
  generer('t-pave', tuilePave);

  // S2-T2 « vie sur la carte » (2026-12-03) : variantes d'herbe, fumée du camp, reflets d'eau animés.
  generer('t-herbe-b', () => tuileHerbeVariante(1));
  generer('t-herbe-c', () => tuileHerbeVariante(2));
  generer('t-herbe-d', () => tuileHerbeVariante(4)); // Phase 4 : transition champs
  // v21 (2026-12-21) : variantes de tranche des tuiles de sol — la tranche de terre (12 px) n'est
  // cuite que sur les faces utiles (voir _suffixeTranche côté scène) : '-aucune', '-gauche'
  // (face bas-gauche seule), '-droite' (face bas-droit seule). L'ancre est héritée par
  // appliquerAncre() de la tuile de base.
  for (const [base, fn] of [
    ['t-herbe', tuileHerbeGrande],
    ['t-herbe-b', (t) => tuileHerbeVariante(1, t)],
    ['t-herbe-c', (t) => tuileHerbeVariante(2, t)],
    ['t-herbe-d', (t) => tuileHerbeVariante(4, t)],
    ['c-champ', tuileChamp],
  ]) {
    for (const variante of ['aucune', 'gauche', 'droite']) generer(`${base}-${variante}`, () => fn(variante));
  }
  generer('v-fumee', fumeePuff);
  generer('a-eau', eauChenal);
  generer('v-eau-bassin', eauBassin);

  // Phase 1 (2026-12-06) : éléments environnementaux denses (rochers, sous-bois, fleurs)
  generer('v-rocher', rocher);
  generer('v-sousbois', sousBois);
  generer('v-fleur', fleurSauvage);
  // Phase 2 (2026-12-06) : densité « vie rurale »
  generer('v-meule', meuleDeFoin);
  generer('v-puits', puits);
  generer('v-amphore', amphores);
  generer('v-herbe', touffeHerbe);
  // Phase 3 (2026-12-06) : clôture, étal, gerbes
  generer('v-cloture', clotureBois);
  generer('v-etale', etaleMarche);
  generer('v-ble', gerbesBle);
  // Phase 6 (2026-12-06) : vie de rue
  generer('v-poule', poule);
  generer('v-chat', chat);
  // Phase C (2026-12-06) : marchands de la voie romaine
  generer('m-marchand-a', () => marchand({ varianteB: false }));
  generer('m-marchand-b', () => marchand({ varianteB: true }));

  // Monuments « multi-tuiles » sous la clé 'g-<id>' — v7 : RENDU VECTORIEL true-scale (le source est
  // ré-invoqué avec ech=facteur, pas d'étirement nearest-neighbour). L'original 'b-<id>' reste intact
  // pour les icônes du menu. L'ancre recalculée est publiée dans ANCRE_ISO, donc appliquerAncre()
  // fonctionne sans rien changer côté scène.
  const SOURCES = { temples, thermes, egout, latrines, amphitheatre, theatre, cirque };
  for (const [id, facteur] of Object.entries(MULTI_TUILES)) {
    const cle = `g-${id}`;
    if (textures.exists(cle)) continue;
    const { canvas, ancre } = miseEchelle(SOURCES[id], facteur, ANCRE_ISO[`b-${id}`]);
    textures.addCanvas(cle, canvas);
    ANCRE_ISO[cle] = ancre;
  }
}
