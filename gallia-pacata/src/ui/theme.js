// Thème UI — palette et typographie du GDD #6 (R-COL, R-TYP) + passe « antique romain »
// du 2026-12-02 (retour playtest : « l'interface pourrait avoir un look antique romain »).
// Table de couleurs étendue documentée dans le GDD #6 (avenant style antique).

export const COULEURS = {
  // ——— Châssis sombre (HUD, menu, fond) ———
  fondGlobal: 0x1b1712,
  fondMenuHUD: 0x211d18,
  fondCarte: 0x2b2620,
  contour: 0x3a2f1e,
  boutonRepos: 0xa8884c,
  survolJauge: 0xd4a94e, // or de survol et remplissage jauge (même valeur)
  or: 0xd4af37,
  texteCorps: '#f0e6d2',
  texteSecondaire: '#cbbf9f',
  texteDesactive: '#8a7a5c',
  laurier: 0x6f9448,
  erreur: 0xe07a5f,
  fondBarre: 0x14110e,
  survolEntree: 0x332c22,
  verrouilleFond: 0x1c1916, // entrée Verrouillée (GDD #3 R-MENU-R-3)

  // ——— Passe antique (2026-12-02) : tablettes de parchemin pour les surfaces de lecture ———
  parchemin: 0xe8d9b5,        // fond des panneaux modaux et cartes DOM
  parcheminTache: 0xdcc79c,   // mouchetis (vieillissement du parchemin)
  parcheminClair: 0xf2e7cc,   // carte-option « active » (en relief sur le parchemin)
  parcheminPasse: 0xcbb98e,   // option réfutée (parchemin fané) ; liserés internes
  parcheminVert: 0xdfe8c9,    // carte-option correcte (teinte laurier pâle)
  bordureFonce: 0x5a4324,     // contour extérieur brun foncé (toutes tablettes)
  dorure: 0xb08d3e,           // liseré interne + ornements d'angle (or antique)
  bronze: 0x8a6b3f,           // bordure des cartes-option, frises
  encre: '#3a2a16',           // corps de texte sur parchemin (~9.5:1 — WCAG AA/AAA)
  encreSecondaire: '#5c4326', // secondaire sur parchemin (~6.3:1)
  encreDesactivee: '#8a7355', // option réfutée sur parchemin (~4.6:1)
  titreEncre: '#6d4e1c',      // titres sur parchemin (gras ≥ 20 px, ~4.9:1)
  succesEncre: '#3f6b2a',     // feedback succès sur parchemin (~5.2:1)
  erreurEncre: '#9c3d24',     // feedback échec sur parchemin (~5.6:1)
};

export const POLICE_TITRE = '"Palatino Linotype", "Book Antiqua", Georgia, serif';
export const POLICE_CORPS = '"Segoe UI", Arial, sans-serif';

// Texte aligné avec interligne 1.45 (R-TYP : lineSpacing ≈ 0.45 × taille).
export function texte(scene, x, y, chaine, {
  taille = 16, police = POLICE_CORPS, couleur = COULEURS.texteCorps,
  largeur = null, align = 'center', gras = false,
} = {}) {
  // Normalisation : la palette mélange nombres (Graphics) et chaînes (Text).
  // Phaser Text exige une chaîne CSS — un nombre deviendrait noir.
  if (typeof couleur === 'number') couleur = '#' + couleur.toString(16).padStart(6, '0');
  const t = scene.add.text(x, y, chaine, {
    fontFamily: police,
    fontSize: `${taille}px`,
    color: couleur,
    fontStyle: gras ? 'bold' : '',
    align,
    lineSpacing: Math.round(taille * 0.45),
    wordWrapWidth: largeur || undefined,
  });
  // Piège Phaser 3.90 : `setLayout` n'existe PAS (méthode Phaser 4). Le style ci-dessus porte déjà
  // wordWrapWidth + align ; setWordWrapWidth confirme l'enveloppe en dur sur le GameObject.
  if (largeur) t.setWordWrapWidth(largeur, true);
  return t;
}

export function rectangleArondi(scene, x, y, largeur, hauteur, { fond, contour = null, opacite = 1 } = {}) {
  const g = scene.add.graphics();
  if (opacite < 1) g.setAlpha(opacite);
  if (fond !== undefined && fond !== null) {
    g.fillStyle(fond, opacite < 1 ? opacite : 1).fillRoundedRect(x, y, largeur, hauteur, 10);
  }
  if (contour !== null) g.lineStyle(2, contour, 1).strokeRoundedRect(x, y, largeur, hauteur, 10);
  return g;
}

// ————— Tablette de parchemin (passe antique 2026-12-02) —————
// Panneau CENTRÉ sur (x, y) : ombre portée + fond parchemin moucheté + double bordure
// (brun foncé dehors, liseré doré dedans) + losanges d'angle. `redessiner(largeur, hauteur)`
// remplace les dimensions (utilisé quand le panneau de quiz grandit pour l'explication).
export function panneauAntique(scene, x, y, largeur, hauteur) {
  const g = scene.add.graphics();

  const losange = (cx, cy, r) => g.fillPoints(
    [{ x: cx, y: cy - r }, { x: cx + r, y: cy }, { x: cx, y: cy + r }, { x: cx - r, y: cy }], true);

  const dessiner = (l, h) => {
    g.clear();
    // Ombre portée douce sous la tablette.
    g.fillStyle(0x000000, 0.32).fillRoundedRect(-l / 2 + 5, -h / 2 + 7, l, h, 6);
    // Fond parchemin + contour extérieur brun foncé.
    g.fillStyle(COULEURS.parchemin, 1).fillRoundedRect(-l / 2, -h / 2, l, h, 6);
    g.lineStyle(3, COULEURS.bordureFonce, 1).strokeRoundedRect(-l / 2, -h / 2, l, h, 6);
    // Mouchetis de vieillissement (positions déterministes — rendu identique à chaque redessin) ;
    // taille des taches proportionnelle au panneau pour ne pas écraser les petits panneaux.
    g.fillStyle(COULEURS.parcheminTache, 0.45);
    const taches = [
      [-0.31, -0.28, 46], [0.22, -0.12, 60], [-0.12, 0.30, 52],
      [0.34, 0.24, 38], [0.02, -0.36, 34], [-0.36, 0.10, 30],
    ];
    const facteur = Math.min(1, Math.min(l, h) / 320); // 1 sur les grands panneaux (≥ 320 px)
    for (const [fx, fy, r] of taches) {
      g.fillCircle(fx * l, fy * h, r * facteur);
    }
    // Liseré doré interne + losanges d'angle.
    g.lineStyle(1.5, COULEURS.dorure, 0.9).strokeRoundedRect(-l / 2 + 7, -h / 2 + 7, l - 14, h - 14, 3);
    g.fillStyle(COULEURS.dorure, 1);
    const mx = l / 2 - 13;
    const my = h / 2 - 13;
    losange(-mx, -my, 4); losange(mx, -my, 4);
    losange(-mx, my, 4); losange(mx, my, 4);
  };

  g.setPosition(x, y); // tout se dessine en coordonnées locales centrées
  dessiner(largeur, hauteur);
  return { graphics: g, redessiner: dessiner };
}

// Frise de mosaïque (tesselles alternées) — séparateur sous les en-têtes. Centrée sur x.
export function friseMosaique(scene, x, y, largeur) {
  const g = scene.add.graphics();
  const tesselles = [COULEURS.bronze, COULEURS.laurier, COULEURS.parcheminPasse];
  const taille = 5;
  const pas = taille + 3;
  const n = Math.floor(largeur / pas);
  const debut = x - (n * pas) / 2;
  for (let i = 0; i < n; i += 1) {
    g.fillStyle(tesselles[i % tesselles.length], 0.9).fillRect(debut + i * pas, y - taille / 2, taille, taille);
  }
  return g;
}

// Bouton bronze antique : 52 px de haut, rayon 8, contour brun, hover doré (GDD #6 R-PS-7 + passe antique).
export function creerBouton(scene, x, y, libelle, { largeur = 200, onClick }) {
  const hauteur = 52;
  const conteneur = scene.add.container(x, y);

  const fond = scene.add.graphics();
  conteneur.add(fond); // sans ça, le fond or reste dessiné à l'origine de la scène (0,0)
  const dessiner = (couleur) => {
    fond.clear()
      .fillStyle(couleur, 1).fillRoundedRect(-largeur / 2, -hauteur / 2, largeur, hauteur, 8)
      .lineStyle(2, COULEURS.bordureFonce, 1).strokeRoundedRect(-largeur / 2, -hauteur / 2, largeur, hauteur, 8);
    fond.lineStyle(1, COULEURS.dorure, 0.75)
      .strokeRoundedRect(-largeur / 2 + 3, -hauteur / 2 + 3, largeur - 6, hauteur - 6, 6); // liseré interne doré
  };
  dessiner(COULEURS.boutonRepos);

  const etiquette = texte(scene, 0, 0, libelle, { taille: 17, couleur: '#241a0e', gras: true });
  etiquette.setOrigin(0.5);
  conteneur.add(etiquette);

  const zone = scene.add.zone(0, 0, largeur, hauteur).setInteractive({ useHandCursor: true });
  conteneur.add(zone);

  zone.on('pointerover', () => dessiner(COULEURS.survolJauge));
  zone.on('pointerout', () => { dessiner(COULEURS.boutonRepos); conteneur.setAlpha(1); });
  zone.on('pointerdown', () => { conteneur.setAlpha(0.88); if (onClick) onClick(); });

  return conteneur;
}
