// Village gaulois de départ + ordre de romanisation progressive (avenant B au GDD #3, 2026-11-26).
// Règle : la cité commence comme un village gaulois (6 huttes, 6 habitants, végétation).
// À chaque jalon N (1..12), UN élément du vieux village se romanise dans l'ordre fixe ci-dessous :
//   hutte → maison romaine (insula) ; habitant gaulois → citoyen romain en toge.
// À 12/12, le village n'existe plus : tout est romain. Table de données déterministe (comme F-MAP).

// Itération carte du 2026-11-29 (carte annotée par l'enseignant — voir GDD #3 avenant C) :
//   • le VILLAGE gaulois occupe le CENTRE de la carte (cercle bleu sur l'annotation) ;
//   • les infrastructures romaines apparaissent en ANNEAU autour du village (cercles jaunes),
//     jamais collées les unes aux autres ni aux huttes (règle anti-empilement) ;
//   • le CAMP romain est à l'EST (cercle rouge), la VOIE part du centre vers le camp (ligne mauve),
//     l'AQUEDUC entre par le NORD-OUEST et descend vers le village (ligne verte).
// TOUTES les coordonnées sont GLOBALES (0..14) sur la grille 15×15.

export const GRILLE_TAILLE = 15; // grille totale : campagne + village central + anneau romain

// Table R-MAP-2 du GDD #3 — emplacement JSON → tuile GLOBALE (ligne, colonne) de la grille 15×15.
// Itération carte du 2026-11-30 (retour enseignant : « infrastructures trop loin du centre ») :
// anneau SERRÉ autour du village (rayon ≤ ~4 tuiles), chaque monument dans son quadrant, voie en
// rangée vers l'est comme avant. Distances mesurées à l'outil d'aperçu — jamais empilés.
export const TABLE_EMPLACEMENTS = {
  1: [5, 11], 2: [3, 6], 3: [4, 2], // voie : sur la rangée est ; temples : nord-ouest du village ; aqueduc : corridor NO
  4: [6, 2], 5: [1, 2], 6: [2, 3], // thermes COLLÉS au sud du chenal de l'aqueduc (2026-12-07, annotation enseignant) ; v8 (2026-12-08, annotation enseignant) : égout AU-DESSUS des latrines à l'écran (1,2)
  7: [12, 7], 8: [12, 12], 9: [10, 3], // v8 : amphithéâtre + théâtre DÉPLACÉS À DROITE (bord S-O de la carte évité) ; v10 (2026-12-09, flèches enseignant) : théâtre ↘ (12,10)→(12,11), cirque ↙ (9,3)→(10,3) ; v11 (2026-12-09, flèche →) : théâtre encore à droite (12,11)→(12,12) + étal de marchand supprimé
};

// Huttes gauloises — au CENTRE de la carte, autour du point (7,7) (cercle bleu enseignant).
// Itération 2026-11-29 (retour « empilement ») : positions espacées en COORDONNÉES ISO — aucune
// paire à moins de 2 tuiles u ou 3 tuiles v, donc jamais deux maisons qui se chevauchent à l'écran.
// v7 (2026-12-08, directive enseignant « constructions plus compactes ») : huttes D et E rapprochées
// d'une rangée vers le nord — le puits (8,7) devient la PLACE entre les îlots D/E, le cœur du
// village se densifie ; les rues se ré-threadent (RUES_VILLAGE) pour contourner la place.
export const HUTTES = [
  { r: 6, c: 6 },  // A : nord du noyau villageois
  { r: 7, c: 9 },  // B : est (la plus proche de la voie → première à se romaniser) — avancée EN AVANT-PLAN de la voie (retour enseignant 2026-11-30)
  { r: 7, c: 4 },  // C : ouest-nord
  { r: 8, c: 6 },  // D : ouest-sud — v7 : rapprochée du puits (8,6→voisine de la place), cité compacte
  { r: 8, c: 8 },  // E : sud — v7 : rapprochée du puits (8,8→voisine de la place), cité compacte
  { r: 7, c: 11 }, // F : le long de la voie (village qui grandit vers Rome) — avancée EN AVANT-PLAN de la voie (retour enseignant 2026-11-30)
];

// Végétation au milieu du village gaulois (globale, non interactive) — derrière les maisons.
export const VEGETATION = [
  { r: 6, c: 7, type: 'arbre' },
  { r: 14, c: 1, type: 'buisson' }, // v10 : (9,4) → (14,1) — l'empreinte du cirque relogé (r9-11/c2-4) prend (9,4) ; (14,1) lisière S-O, hors empreintes/jupes ET hors DECOR/VEG/VEGCAMP (coin libre au sud de tous les sprites)
  { r: 10, c: 9, type: 'arbre' },
];

// Champs labourés de la CAMPAGNE (globales) — grappe NE au soleil du camp + deux parcelles SO.
// Placés hors anneau bâti, hors corridors voie/aqueduc (vérifié à l'outil d'aperçu 2026-11-29).
export const CHAMPS = [
  { r: 1, c: 8 }, { r: 2, c: 8 }, { r: 3, c: 9 }, { r: 4, c: 8 }, // NE : terres au soleil — v8 : (2,7)→(1,8), le sprite ×2 du temple empiétait sur (2,7)
  { r: 10, c: 7 }, { r: 14, c: 4 },                                // SO : terres ouvertes (rework v2 : (13,5) déménagé — tombait DANS l'empreinte r12-14/c5-7 de l'amphithéâtre)
];

// Bétail dans les champs — coordonnées fractionnaires sur les parcelles.
export const BETAIL = [
  { r: 1.45, c: 8.35, type: 'mouton' }, // v8 : suit le champ (2,7)→(1,8)
  { r: 2.60, c: 8.40, type: 'vache' },
  { r: 3.40, c: 9.40, type: 'mouton' },
  { r: 4.40, c: 8.30, type: 'mouton' },
  { r: 10.40, c: 7.30, type: 'vache' },
  { r: 14.35, c: 4.35, type: 'mouton' }, // suit le champ déménagé (14,4) — hors empreinte de l'amphithéâtre
];

// Camp romain de la légion — EST au bout de la voie (comme avant), RENTRÉ d'une tuile pour que
// sa texture (~300 px) reste entièrement sur le losange de la carte (retour enseignant 2026-11-30).
export const CAMP = { r: 4, c: 12 };

// Végétation de la campagne (globale) — cadre vert autour de la carte, hors zones bâties neuves.
export const VEGETATION_CAMPAGNE = [
  { r: 0, c: 9, type: 'arbre' },   // forêt derrière le camp (Nord)
  { r: 0, c: 11, type: 'arbre' },
  { r: 2, c: 1, type: 'arbre' },   // lisière Nord-Ouest
  { r: 4, c: 6, type: 'buisson' }, // entre temples et village
  { r: 7, c: 2, type: 'buisson' }, // ouest, devant les thermes (relogés au sud de l'aqueduc le 2026-12-07)
  { r: 10, c: 1, type: 'arbre' },  // lisière Ouest
  { r: 12, c: 1, type: 'arbre' },
  { r: 13, c: 1, type: 'arbre' },  // forêt derrière l'amphithéâtre (Sud-Ouest)
  { r: 14, c: 2, type: 'buisson' },
  { r: 14, c: 4, type: 'buisson' },
  { r: 9, c: 14, type: 'buisson' }, // v11 : (11,13) → (9,14) — l'empreinte du théâtre relogé (12,12) r11-13/c11-13 prend (11,13) ; (9,14) lisière est, hors empreintes/jupes et hors du sprite du théâtre (x monde +280 > bord sprite +168)
  { r: 4, c: 13, type: 'buisson' },  // devant le rempart du camp
  // Phase 4 (2026-12-06) : lisières denses (esprit Pharaon) — groupes d'arbres en bordure de carte
  { r: 0, c: 2, type: 'arbre' }, { r: 0, c: 6, type: 'arbre' }, // bande nord
  { r: 1, c: 1, type: 'arbre' }, { r: 2, c: 0, type: 'buisson' }, // lisière nord-ouest épaissie
  { r: 8, c: 14, type: 'arbre' }, { r: 7, c: 14, type: 'arbre' }, // lisière est — v11 : arbre (12,13) → (7,14), l'empreinte du théâtre relogé (12,12) prend (12,13)
  { r: 13, c: 0, type: 'buisson' }, // lisière sud-ouest épaissie
];

// Phase 2 (2026-12-06) : dispersion denses de petits éléments — la densité « Pharaon » vient de
// centaines de micro-détails.placement manuel (déterministe), sur des cases HERBE libres :
// hors huttes, rues, champs, monuments (±empreinte), voie/aqueduc, conduites et camp. Types = clés v-*.
export const DECOR = [
  // Bande nord (lisière boréale)
  { r: 0, c: 3, type: 'sousbois' }, { r: 0, c: 5, type: 'fleur' }, { r: 0, c: 13, type: 'herbe' },
  { r: 1, c: 4, type: 'rocher' }, { r: 1, c: 6, type: 'fleur' }, { r: 1, c: 7, type: 'herbe' },
  { r: 0, c: 7, type: 'sousbois' }, { r: 1, c: 0, type: 'fleur' }, { r: 2, c: 10, type: 'sousbois' }, // v8 : sousbois (1,8)→(0,7) (champ), fleur (2,5)→(1,0) (cachée derrière le temple ×2 ; (2,4) encore sous le sprite)
  { r: 2, c: 12, type: 'herbe' },
  // Nord-est (entre champs et camp)
  { r: 3, c: 10, type: 'fleur' }, { r: 4, c: 10, type: 'amphore' }, { r: 6, c: 12, type: 'amphore' },
  { r: 6, c: 14, type: 'sousbois' }, { r: 7, c: 13, type: 'sousbois' }, { r: 8, c: 13, type: 'herbe' },
  { r: 9, c: 12, type: 'herbe' }, { r: 11, c: 14, type: 'herbe' },
  // Ouest (sous l'aqueduc, lisière ouest) — 2026-12-07 : props relogés hors de la nouvelle
  // empreinte des thermes r5-7/c1-3 (herbe→(5,4), fleur→(6,0), rocher→(9,0) l'ancien égout,
  // amphore→(1,5) près des temples)
  { r: 5, c: 0, type: 'sousbois' }, { r: 5, c: 4, type: 'herbe' }, { r: 1, c: 5, type: 'amphore' },
  { r: 6, c: 0, type: 'fleur' }, { r: 9, c: 0, type: 'rocher' },
  // Sud-ouest (lisière sud-ouest)
  { r: 10, c: 5, type: 'meule' }, { r: 14, c: 14, type: 'fleur' }, { r: 14, c: 3, type: 'sousbois' }, // v11 : fleur (13,13)→(14,14) — l'empreinte du théâtre relogé (12,12) r11-13/c11-13 prend (13,13) ; v10 : fleur (11,3)→(13,13), sousbois (11,4)→(14,3) — l'empreinte du cirque relogé (r9-11/c2-4) prend (11,3)/(11,4)
  { r: 11, c: 5, type: 'herbe' }, { r: 12, c: 4, type: 'rocher' }, { r: 13, c: 3, type: 'sousbois' },
  // Sud (entre amphithéâtre et théâtre, puis bord sud)
  { r: 10, c: 11, type: 'sousbois' }, { r: 10, c: 13, type: 'herbe' }, { r: 14, c: 10, type: 'fleur' }, // v8 : fleur (12,11)→(14,10) — sous l'empreinte r11-13/c9-11 du théâtre relogé
  { r: 13, c: 14, type: 'rocher' }, { r: 14, c: 9, type: 'herbe' }, { r: 14, c: 12, type: 'sousbois' }, // v10 : rocher (13,12)→(13,14) — l'empreinte du théâtre relogé prend (13,12)
  { r: 14, c: 13, type: 'herbe' },
  // Village : vie quotidienne entre les huttes (petits props, jamais sur rue/hutte)
  { r: 6, c: 9, type: 'fleur' }, { r: 6, c: 10, type: 'sousbois' }, { r: 8, c: 7, type: 'puits' },
  { r: 8, c: 9, type: 'herbe' }, { r: 8, c: 10, type: 'fleur' }, { r: 10, c: 6, type: 'sousbois' }, // v7 : herbe (8,8)→(8,9) — la hutte E rapprochée occupe (8,8)
  { r: 10, c: 8, type: 'rocher' },
  // Champs : meules de récolte
  { r: 2, c: 9, type: 'meule' }, { r: 4, c: 9, type: 'meule' }, { r: 14, c: 5, type: 'meule' }, // v8 : meule (11,6)→(14,5), sous l'empreinte r11-13/c6-8 de l'amphithéâtre relogé — reste près du champ SO (14,4)
  // Phase 3 (2026-12-06) : + densité — clôture de la voie, étals du marché près de la voie et du
  // théâtre, gerbes de blé dans les champs, densification des lisières. Cases vérifiées libres :
  // hors temples r2-4/c5-7, thermes r5-7/c1-3, égout (2,4), latrines (2,3), cirque r8-10/c2-4,
  // théâtre r11-13/c8-10, amphithéâtre r12-14/c5-7, camp r3-5/c11-14, voie r5/c8-14,
  // aqueduc r4/c0-4, conduites (5,2)+(3,3), rues RUES_VILLAGE.
  { r: 0, c: 0, type: 'sousbois' }, { r: 0, c: 1, type: 'herbe' },
  { r: 1, c: 9, type: 'ble' }, { r: 1, c: 10, type: 'herbe' }, { r: 1, c: 12, type: 'ble' },
  // 2026-12-07 : (2,4) herbe → (1,3) et (3,3) fleur → (1,2) — les tuiles passent sous l'égout
  // relogé (2,4) et la conduite des latrines (3,3).
  { r: 2, c: 2, type: 'herbe' }, { r: 1, c: 3, type: 'herbe' }, { r: 2, c: 11, type: 'herbe' },
  { r: 3, c: 0, type: 'herbe' }, { r: 0, c: 8, type: 'fleur' }, // v8 : fleur (1,2)→(0,8) — la tuile (1,2) passe sous l'égout relogé
  { r: 5, c: 5, type: 'meule' }, { r: 5, c: 6, type: 'cloture' }, { r: 5, c: 7, type: 'cloture' },
  { r: 8, c: 12, type: 'etale' }, { r: 9, c: 13, type: 'fleur' },
  { r: 10, c: 10, type: 'fleur' }, { r: 10, c: 14, type: 'herbe' }, // v11 : étal (10,12) SUPPRIMÉ — cercle/flèche enseignant : le kiosque collé au théâtre relogé ; v8 : étal (11,7)→(10,12) — l'empreinte r11-13/c6-8 de l'amphithéâtre relogé prend (11,7)
  { r: 11, c: 0, type: 'herbe' }, { r: 14, c: 0, type: 'sousbois' }, // v10 : sousbois (11,2)→(14,0) — l'empreinte du cirque relogé (r9-11/c2-4) prend (11,2) ; (14,0) coin S-O extrême, hors DECOR/VEG/VEGCAMP et hors jupes ; v8 : étal (11,7) retiré — relogé en (10,12), l'empreinte r11-13/c6-8 de l'amphithéâtre prend (11,7)
  { r: 11, c: 14, type: 'fleur' }, // v10 : fleur (11,12)→(11,14) — l'empreinte du théâtre relogé (r11-13/c10-12) prend (11,12)
  { r: 12, c: 2, type: 'herbe' }, { r: 12, c: 14, type: 'herbe' }, // v10 : herbe (12,12)→(12,14) — l'empreinte du théâtre relogé prend (12,12)
  { r: 14, c: 11, type: 'herbe' }, // v8 : herbe (13,11)→(14,11) — sous l'empreinte du théâtre relogé
  // Phase 5 (2026-12-06) : derniers vides comblés (cœur de village + coins de carte)
  { r: 6, c: 8, type: 'fleur' }, { r: 7, c: 5, type: 'herbe' }, { r: 12, c: 3, type: 'fleur' }, // Phase A : fleur déplacée de (10,4) — dans l'empreinte du cirque (r8-10/c2-4)
  { r: 14, c: 8, type: 'sousbois' }, { r: 0, c: 12, type: 'fleur' }, { r: 2, c: 13, type: 'herbe' },
  { r: 13, c: 4, type: 'ble' },
];

// Phase 6 (2026-12-06) : VIE DE RUE — volatiles et animaux animés (tweens dans cityMapScene,
// placement statique dans l'aperçu). Coordonnées fractionnaires validées libres : hors DECOR,
// huttes, rues, champs, bétail et monuments. Les poules picorent près des gerbes et du puits ;
// le chat se prélasse au soleil près des étals (comme dans Pharaon : les animaux ponctuent la vie).
export const VIVANTS = [
  { r: 8.7, c: 7.6, type: 'poule' },   // près du puits (8,7) — v7 : picore aussi sur la rue D–E (9,8), assumé
  { r: 9.7, c: 8.4, type: 'poule' },   // au sud de la hutte E — v7 : picore près du rocher (10,8), assumé
  { r: 6.6, c: 9.5, type: 'poule' },   // près de la rue A–B
  { r: 2.7, c: 9.3, type: 'poule' },   // près des gerbes/champs NE
  { r: 14.4, c: 7.6, type: 'poule' }, // v8 : lisière sud — picore au SUD de l'amphithéâtre relogé (12,7) (l'ancienne (13.6,10.4) était entre amphi et théâtre)
  { r: 5.7, c: 6.4, type: 'poule' },   // près de la clôture de la voie
  { r: 8.6, c: 12.4, type: 'chat' },   // au soleil près de l'étal est (8,12)
  { r: 10.6, c: 9.4, type: 'chat' },   // près de l'arbre (10,9) et de la fleur (10,10)
];

// ————— Phase A du rework « Pharaon » (2026-12-06, validé enseignant) : EMPREINTES multi-tuiles —————
// Chaque monument occupe un rectangle iso réel (décalages dr/dc depuis sa tuile d'emplacement),
// calqué sur les zones visuelles déjà validées (commentaire Phase 3 de DECOR). Sert : 1) filet de
// sécurité — aucun prop/vivant ne se pose sous un monument ; 2) base des sprites isométriques
// multi-vues (Phase B) et du tri de profondeur des entités mobiles (Phase C).
// NOTE : CHAMPS/RUES/HUTTES posés à la main (validés enseignant) ne sont PAS filtrés — une tuile
// de sol (champ) peut légitimement longer un monument (« derrière le temple », itération 2026-11-29).
export const EMPREINTES = {
  1: { dr0: 0, dr1: 0, dc0: -3, dc1: 3 },     // voie (5,11) — carrefour de la rangée est c8-14
  2: { dr0: -1, dr1: 1, dc0: -1, dc1: 1 },    // temples (3,6) — r2-4/c5-7
  3: { dr0: 0, dr1: 0, dc0: -2, dc1: 2 },     // aqueduc (4,2) — corridor r4/c0-4
  4: { dr0: -1, dr1: 1, dc0: -1, dc1: 1 },    // thermes (6,2) — r5-7/c1-3, collés au corridor de l'aqueduc r4 SANS chevauchement
  5: { dr0: 0, dr1: 0, dc0: 0, dc1: 0 },      // égout (1,2) — AU-DESSUS des latrines (2,3) à l'écran (v8, annotation enseignant) ; l'égout vidange les latrines
  6: { dr0: 0, dr1: 0, dc0: 0, dc1: 0 },      // latrines (2,3)
  7: { dr0: -1, dr1: 1, dc0: -1, dc1: 1 },    // amphithéâtre (12,7) — r11-13/c6-8 (v8 : déplacé à droite, hors du bord S-O)
  8: { dr0: -1, dr1: 1, dc0: -1, dc1: 1 },    // théâtre (12,12) — r11-13/c11-13 (v11 : flèche → ; l'étal (10,12) pointé par la flèche est supprimé)
  9: { dr0: -1, dr1: 1, dc0: -1, dc1: 1 },    // cirque (10,3) — r9-11/c2-4 (v10 : flèche ↙)
  camp: { dr0: -1, dr1: 1, dc0: -1, dc1: 2 }, // camp romain (4,12) — r3-5/c11-14
};

const TUILES_OCCUPEES = new Set();
for (const [cle, e] of Object.entries(EMPREINTES)) {
  const [er, ec] = cle === 'camp' ? [CAMP.r, CAMP.c] : TABLE_EMPLACEMENTS[cle];
  for (let dr = e.dr0; dr <= e.dr1; dr += 1) {
    for (let dc = e.dc0; dc <= e.dc1; dc += 1) TUILES_OCCUPEES.add(`${er + dr},${ec + dc}`);
  }
}
// Tuile « occupée » = arrondie (les DECOR/VIVANTS sont entiers ou fractionnaires près du centre).
export const tuileOccupee = (r, c) => TUILES_OCCUPEES.has(`${Math.round(r)},${Math.round(c)}`);

// ————— v5 (2026-12-07, bug enseignant « l'amphithéâtre n'est pas entièrement au premier plan ») —————
// La boucle d'herbe pose TOUTES les tuiles à depth (r+c)×10 ; un monument est posé à
// (r+c de SON ANCRE)×10 + 6. Les tuiles de sol au SUD de l'ancre d'une empreinte multi-tuiles
// (r+c > ancre) portaient donc une depth SUPÉRIEURE au monument et passaient PAR-DESSUS sa
// façade (amphithéâtre : (13,7), (14,6), (14,7) recouvraient l'arcade sud). On rabaisse ces
// tuiles à depth ancre + 5 — juste sous le monument, au-dessus de tout le reste du sol ; les
// tuiles nord/est de l'ancre gardent leur depth naturelle (rendu inchangé). Camp exclu : posé à
// depth +0, son rendu actuel est validé enseignant tel quel. Conduites/champs/végétation des
// empreintes vérifiés : aucun ne chevauche une tuile rabaissée dans l'ordre inverse.
const PROF_SOL_SOUS_MONUMENT = new Map();
for (const [cle, e] of Object.entries(EMPREINTES)) {
  if (cle === 'camp') continue;
  const [er, ec] = TABLE_EMPLACEMENTS[cle];
  for (let dr = e.dr0; dr <= e.dr1; dr += 1) {
    for (let dc = e.dc0; dc <= e.dc1; dc += 1) {
      if (er + dr + ec + dc > er + ec) PROF_SOL_SOUS_MONUMENT.set(`${er + dr},${ec + dc}`, (er + ec) * 10 + 5);
    }
  }
}
// v10 (2026-12-09, « des tuiles de sol empiètent sur l'avant de l'amphithéâtre ») : le sprite d'un
// monument descend JUSQU'À (canvasH − ancre) px SOUS SON ANCRE (façade sud extrudée + ombre
// directionnelle étirée bas-droite). Les tuiles de sol sous cette jupe gardaient leur depth
// naturelle (> monument) et passaient PAR-DESSUS la façade et l'ombre = losanges d'herbe collés au
// bâtiment (wedge vert sur l'avant de l'amphi, classe v5 jamais fermée au-delà de l'empreinte).
// Liste CALCULÉE (tools/capture/calc-frange.mjs) : pour chaque monument, test d'intersection
// losange-sol ∩ rectangle-jupe (SAT) en coordonnées monde — le rectangle = bbox du sprite sous
// l'ancre ([−ax×f, (W−ax)×f] × [0, (H−ay)×f]). Superset sûr du recouvrement réel (bbox ⊇ pixels
// du sprite) : aucune tuile ProblemManquée, les tuiles sur-incluses sont rabaissées sans effet
// visible (rien ne les chevauche). Si deux monuments couvrent la même tuile, la depth la plus
// basse gagne (Math.min). Camp EXCLU (posé à depth +0, rendu validé enseignant tel quel).
const FRANGE_SUD = {
  2: [[2, 8], [3, 7], [3, 8], [3, 9], [4, 6], [4, 7], [4, 8], [5, 5], [5, 6], [5, 7], [6, 6]], // temples — jupe sud 68 px
  4: [[5, 4], [6, 3], [6, 4], [7, 2], [7, 3], [8, 1], [8, 2]],                                   // thermes — jupe sud 52 px
  5: [[1, 3], [2, 2]],                                                                           // égout — jupe sud 11 px
  6: [[2, 4], [3, 3]],                                                                           // latrines — jupe sud 17 px
  7: [[11, 9], [11, 10], [12, 8], [12, 9], [12, 10], [13, 7], [13, 8], [13, 9], [13, 10], [14, 6], [14, 7], [14, 8], [14, 9]], // amphithéâtre — jupe sud 88 px
  8: [[11, 14], [12, 13], [12, 14], [13, 12], [13, 13], [14, 11], [14, 12]],                     // théâtre (12,12) — jupe sud 36 px (v11, recalculé par calc-frange.mjs)
  9: [[8, 6], [9, 5], [9, 6], [10, 4], [10, 5], [11, 3], [11, 4], [12, 2], [12, 3], [13, 1], [13, 2]], // cirque (10,3) — jupe sud 51 px
};
for (const [cle, tuiles] of Object.entries(FRANGE_SUD)) {
  const [er, ec] = TABLE_EMPLACEMENTS[cle];
  const prof = (er + ec) * 10 + 5;
  for (const [r, c] of tuiles) {
    const cleTuile = `${r},${c}`;
    PROF_SOL_SOUS_MONUMENT.set(cleTuile, Math.min(PROF_SOL_SOUS_MONUMENT.get(cleTuile) ?? Infinity, prof));
  }
}
// Profondeur d'une tuile de sol : depth naturelle, rabaissée sous le monument si l'empreinte l'exige.
export const profSol = (r, c, profNaturelle) => PROF_SOL_SOUS_MONUMENT.get(`${r},${c}`) ?? profNaturelle;

// Voie romaine : rangée EST comme avant (retour enseignant 2026-11-30 « je la préférais comme elle
// était avant ») — du bord du village jusqu'au camp (4,12), porte du fort au bout de la rangée.
export const SEGMENTS_ROUTE = [
  { r: 5, c: 8 }, // sortie du village (borne milliaire juste devant), puis…
  { r: 5, c: 9 },
  { r: 5, c: 10 },
  { r: 5, c: 11 }, // site de construction au milieu du corridor
  { r: 5, c: 12 }, // devant la porte du camp
  { r: 5, c: 13 }, // prolongement jusqu'au bord de carte (la voie « part vers Rome »)
  { r: 5, c: 14 },
];
export const BORNE_ROUTE = { r: 5.42, c: 7.55 }; // borne milliaire à la sortie du village

// ————— Phase C du rework « Pharaon » (2026-12-06) : marchands sur la voie romaine —————
// Données déterministes (aucun Math.random, comme tout le layout) : chaque marchand se promène
// en aller-retour entre cDebut et cFin sur sa rangée r (fractionnaire : léger décalage latéral
// pour qu'ils ne se superposent pas exactement). duree = durée d'un trajet (ms), decalage =
// décalage de départ. Rendus animés par cityMapScene, figés au milieu du trajet dans
// prototypes/apercu-carte. Les marchands n'apparaissent QU'UNE FOIS la voie construite.
export const MARCHANDS = [
  { r: 5.0, cDebut: 8.3, cFin: 13.6, duree: 14000, decalage: 0 },    // le grand trajet : sortie du village → camp
  { r: 5.18, cDebut: 13.4, cFin: 8.5, duree: 17000, decalage: 3200 }, // sens inverse, plus lent (charrette ?)
  { r: 5.36, cDebut: 9.6, cFin: 13.2, duree: 9000, decalage: 6400 },  // petit trajet rapide près du camp
];

// Aqueduc (ligne verte enseignant) : tête de captage au bord OUEST, arcade traversant la
// campagne nord-ouest et descendant vers le village central.
export const SEGMENTS_AQUEDUC = [
  { r: 4, c: 1 },
  { r: 4, c: 2 }, // site de construction au milieu du corridor
  { r: 4, c: 3 },
  { r: 4, c: 4 },
];
export const TETE_AQUEDUC = { r: 4, c: 0 };

// ————— Conduites secondaires (2026-12-07, demande enseignant) —————
// Chenaux de pierre qui relient VISUELLEMENT l'aqueduc aux bâtiments qui boivent dedans —
// « ces infrastructures sont liées ». Une tuile par liaison, posée sur l'axe r (pente iso 2:1)
// pour que les losanges se raccordent bout à bout (milieux d'arêtes partagés avec les tuiles
// voisines). Le chenal apparaît avec le bâtiment VISÉ : l'aqueduc est toujours déjà construit
// (ordre des jalons du JSON : aqueduc 3ᵉ, thermes 4ᵉ, latrines 6ᵉ). L'égout, adjacent aux
// latrines, n'a pas de conduite — c'est LUI qui les vidange.
export const CONDUITES = [
  { vers: 'thermes', tuiles: [{ r: 5, c: 2 }] },  // aqueduc (4,2) → thermes (6,2)
  { vers: 'latrines', tuiles: [{ r: 3, c: 3 }] }, // aqueduc (4,3) → latrines (2,3)
];
// Les tuiles de conduite sont « occupées » comme les monuments : aucun prop dessous.
for (const cond of CONDUITES) for (const t of cond.tuiles) TUILES_OCCUPEES.add(`${t.r},${t.c}`);

// Habitants en coordonnées de grille fractionnaires GLOBALES (devant chaque hutte centrale).
// Correction 2026-12-03 (retour enseignant « des habitants sont par-dessus des bâtiments ») :
// B et F étaient placés EN ARRIÈRE de leur hutte (r et c plus petits) — avec la profondeur iso,
// ils disparaissaient sous leur propre maison. Reculés du côté AVANT comme A/C/D/E (+0.45/+0.35).
export const HABITANTS = [
  { r: 6.55, c: 6.60, variante: 'a' }, // devant A
  { r: 7.45, c: 9.35, variante: 'b' }, // devant B (voie) — repositionné 2026-12-03
  { r: 7.50, c: 4.55, variante: 'a' }, // devant C
  { r: 8.55, c: 6.45, variante: 'b' }, // devant D — v7 : suit la hutte rapprochée (8,6)
  { r: 8.45, c: 8.35, variante: 'a' }, // devant E — v7 : suit la hutte rapprochée (8,8)
  { r: 7.45, c: 11.35, variante: 'b' }, // devant F — repositionné 2026-12-03
];

// Ordre de romanisation : 12 éléments = 1 par jalon (N=1 → élément 0 … N=12 → élément 11).
// Alternance hutte / habitant pour que la transformation reste visible à chaque action.
export const ORDRE_ROMANISATION = [
  { type: 'hut', i: 1 }, // hutte B, collée à la voie (première à passer romaine)
  { type: 'hab', i: 4 },
  { type: 'hut', i: 0 },
  { type: 'hab', i: 0 },
  { type: 'hut', i: 4 }, // hutte E (correction 2026-11-30 : c'était i:1 en double — B se romanisait deux fois, E jamais)
  { type: 'hab', i: 1 },
  { type: 'hut', i: 5 },
  { type: 'hab', i: 5 },
  { type: 'hut', i: 3 },
  { type: 'hab', i: 3 },
  { type: 'hut', i: 2 },
  { type: 'hab', i: 2 },
];

// Rues pavées entre les maisons (retour enseignant 2026-11-30 : « des routes apparaissent entre
// les maisons à mesure qu'elles deviennent romaines — à la fin, le village gaulois ressemble à une
// cité romaine »). Une rue apparaît quand SES DEUX EXTRÉMITÉS sont romanisées → le pavage gagne
// le quartier par contagion. Chemins en L sur la grille (axes iso), tuiles intermédiaires seules
// (les cases des huttes portent déjà leur propre dalle). Indices = positions dans HUTTES.
export const RUES_VILLAGE = [
  { a: 0, b: 1, tuiles: [{ r: 7, c: 6 }, { r: 7, c: 7 }, { r: 7, c: 8 }] },          // A–B (via nord)
  { a: 2, b: 0, tuiles: [{ r: 6, c: 5 }, { r: 6, c: 4 }] },                          // C–A (prolongement ouest de la via)
  { a: 1, b: 5, tuiles: [{ r: 7, c: 10 }] },                                         // B–F (la voie grimpe vers Rome)
  { a: 0, b: 3, tuiles: [{ r: 7, c: 6 }] },                                          // A–D (cardo nord-sud ; v7 : carrefour partagé avec la via A–B — D rapprochée en (8,6))
  { a: 3, b: 4, tuiles: [{ r: 9, c: 7 }, { r: 9, c: 8 }] },                          // D–E (v7 : contour SUD du puits (8,7), devenu place entre les îlots D/E)
  { a: 2, b: 3, tuiles: [{ r: 8, c: 4 }, { r: 8, c: 5 }] },                          // C–D (cardo ouest rectiligne v7 — D rapprochée en (8,6))
  { a: 4, b: 5, tuiles: [{ r: 9, c: 8 }, { r: 9, c: 9 }, { r: 9, c: 10 }, { r: 8, c: 11 }] }, // E–F (voie est → boucle d'îlot ; v7 : départ (9,8) partagé avec D–E)
];

// Couche de rendu des maisons (hutte gauloise et insula romaine). Doit dépasser la profondeur
// maximale d'une tuile de rue adjacente : rue posée à _prof + COUCHE_RUE, case voisine = +10,
// donc maison > prof + 10 + COUCHE_RUE → 16. Les maisons restent ainsi EN AVANT-PLAN quand les
// rues pavées apparaissent (retour enseignant 2026-11-30).
export const COUCHE_MAISON = 16;

// Couche des tuiles de rue pavée (même couche que les dalles sous insula, au-dessus de la voie +4).
export const COUCHE_RUE = 5;

// Couche des habitants (correction profondeur 2026-12-03, retour enseignant « par-dessus des
// bâtiments ») : plus de PROF fixe « toujours avant-plan » — chaque habitant porte la profondeur
// iso de SA case + cette couche. Au-dessus des rues (+5), du bétail (+7) et des monuments (+6) ;
// comme il est posé devant sa hutte (r+c plus grand), il reste visible sans jamais flotter sur
// un bâtiment qui est réellement DEVANT lui à l'écran.
export const COUCHE_HABITANT = 8;

// Grille complète des cases occupées par une rue, en clé "r,c" — sert aux tests d'avant-plan.
export const CLES_TUILES_RUE = new Set(RUES_VILLAGE.flatMap((rue) => rue.tuiles.map((t) => `${t.r},${t.c}`)));
