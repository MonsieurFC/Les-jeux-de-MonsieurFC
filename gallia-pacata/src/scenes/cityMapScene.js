// Scène principale : Cité isométrique sur grille 15×15 (village gaulois central → cité romaine),
// Menu des bâtiments, HUD jauge, panneaux modaux. Layout F-UI-1 du GDD #3 : fenêtre logique
// 1280×720 — menu x 0..280, cité x 280..1280, HUD y 0..56.
// Avenant B (2026-11-26) : rendu par objets isométriques triés en profondeur (le cache canvas
// R-CITE-2 est remplacé), village gaulois de départ, romanisation progressive à chaque jalon.
// Itération carte du 2026-11-28 (retour enseignant) : la grille passe de 5×5 à 15×15 — le village
// reste un noyau 5×5 CENTRAL entouré de campagne ; voie romaine et aqueduc sont HORS du noyau et
// traversent la campagne pour rejoindre le village. Toute la carte vit dans un conteneur d'échelle
// K_CARTE (le losange 15×15 ≈ 1680 px tient dans l'aire de carte ×280..1280).

import { Flux } from '../core/flux.js';
import { infrastructureParId } from '../core/contenu.js';
import { COULEURS, POLICE_TITRE, texte, creerBouton, panneauAntique, friseMosaique } from '../ui/theme.js';
import { construireResume } from '../ui/resume.js';
import { enregistrerPartie, lignesHistorique } from '../core/historique.js'; // GDD #8 #15 — historique local
import { construireCertificat } from '../ui/certificat.js';
import { brancherSurFlux } from '../ui/son.js'; // GDD #8 #16 — effets audio câblés sur le flux
import { appliquerAncre, MULTI_TUILES, ANCRE_ISO } from '../ui/artIso.js';
import { HUTTES, VEGETATION, VEGETATION_CAMPAGNE, DECOR, VIVANTS, HABITANTS, ORDRE_ROMANISATION, RUES_VILLAGE, COUCHE_MAISON, COUCHE_RUE, COUCHE_HABITANT, CHAMPS, BETAIL, CAMP, SEGMENTS_ROUTE, BORNE_ROUTE, MARCHANDS, SEGMENTS_AQUEDUC, TETE_AQUEDUC, CONDUITES, GRILLE_TAILLE, TABLE_EMPLACEMENTS, tuileOccupee, profSol } from '../core/village.js';

const MENU_W = 280;
const HUD_H = 56;
const ISO_HW = 56; // demi-largeur de tuile (losange 112×56) — en unités locales de la carte
const ISO_HH = 28; // demi-hauteur de tuile
const CARTE_CX = 780;   // centre à l'écran du conteneur carte = tuile centrale (7,7) de la grille 15×15
const CARTE_CY = 396;   // aire de carte y 56..720 → centrage vertical validé aux marges HUD/bas
const K_CARTE = 0.57;   // échelle globale : losange 15×15 (±840 px locaux) → ±479 px écran (x 301..1259)
// Zoom & déplacement de la carte (demande enseignant 2026-11-28) — R-ZOOM du GDD #3.
const AIRE_CARTE = { x0: MENU_W, y0: HUD_H, x1: 1280, y1: 720 }; // aire de jeu (F-UI-1)
const ZOOM_MAX = 2.5;        // facteur max relatif à l'échelle ajustée K_CARTE (jamais < 1 : jamais dé-zoomer sous l'ajustement)
const ZOOM_PAS_ROUE = 1.18;  // multiplicateur par cran de molette
const ZOOM_PAS_BOUTON = 1.3; // multiplicateur par appui sur + / −
const GLISSE_SEUIL = 10;     // px avant qu'un glisser devienne un déplacement (en dessous : clic normal)
const PROF_UI_CARTE = 460;   // commandes de zoom : au-dessus des tuiles (~288 max), sous le guidage (500) et les panneaux (901)
const PROF_MEDAILLON = 480;  // v13 médaillon impérial (coin haut-droit) : au-dessus de la teinte de phase (300/302), sous le guidage (500) et les panneaux (901)
// Profondeur des habitants — correction 2026-12-03 (retour enseignant « certains sont par-dessus
// des bâtiments ») : plus de PROF fixe « toujours avant-plan ». Chaque habitant porte la profondeur
// iso de SA case + COUCHE_HABITANT (core/village.js) — tri naturel, jamais de superposition artificielle.

const PANNEAU_CX = 780;   // centre des panneaux : centre de la Cité (R-PAN-2)
const PROF_PANNEAU = 901; // panneaux modaux au-dessus de toute la cité (profondeurs max ~86) et du voile 900
const PROF_GUIDAGE = 500; // conseil du légat : au-dessus des tuiles, sous les panneaux modaux
const PANNEAU_CY = 396;

// ————— Ambiance par phase (GDD #7 R-SKN) — knobs R-SKN-3 regroupés ici —————
const AMB_DUREE_FONDU = 1500; // ms — fondu croisé entre deux ambiances (knob, 800-2500)
const AMB_ALPHA_MAX = 0.18;   // intensité max du calque de teinte (knob, 0.08-0.18)
const AMB_CALQUES = {
  1: { couleur: 0x9fc0d8, alpha: 0.14 }, // gaulois — bleu gris frais, brume matinale
  2: { couleur: 0xd8c49a, alpha: 0.07 }, // mixte — lumière chaude neutre (référence)
  3: { couleur: 0xffd9a0, alpha: 0.15 }, // romain — soleil doré méditerranéen
};
const PROF_AMBIANCE = 300; // calque de teinte : au-dessus du conteneur carte (profondeur 0), sous les commandes de zoom (460) et les panneaux (901)

// Table R-MAP-2 du GDD #3 (TABLE_EMPLACEMENTS) : déplacée dans core/village.js le 2026-11-29
// (données pures de la carte — importables par la scène et par l'outil d'aperçu).

export class CityMapScene extends Phaser.Scene {
  constructor() { super('CityMap'); }

  create() {
    // Piège Phaser : `this.registry` (scène) ≠ `game.registry` (jeu). Le contenu est injecté au niveau jeu.
    this.contenu = this.game.registry.get('contenu');
    this.emetteur = new Phaser.Events.EventEmitter();
    // Debug enseignant (GDD #7 R-TIR-4) : ?events=fixes force le mode fixes ; ?graine=N fixe le tirage.
    const params = new URLSearchParams(window.location.search);
    const graineBrute = params.get('graine');
    const optionsFlux = {
      mode: params.get('events') === 'fixes' ? 'fixes' : undefined,
      graine: graineBrute !== null && Number.isInteger(Number(graineBrute)) ? Number(graineBrute) : undefined,
    };
    this.flux = new Flux({
      contenu: this.contenu,
      emetteur: this.emetteur,
      minuteur: { apres: (ms, fn) => this.time.delayedCall(ms, () => fn()) },
      options: optionsFlux,
    });

    this.panneau = null;
    this.panneauQuiz = null;
    this.feedbackTexte = null;
    this.feedbackExplication = null;
    this.guidage = null;
    this.carteVictoire = null;

    // Zoom & déplacement (R-ZOOM) — état persistant au Rejouer (réinitialisé par _reinitialiserRendu).
    this.zoomNiveau = 1;      // facteur relatif à K_CARTE ; 1 = vue ajustée (toute la carte visible)
    this._glisse = null;      // { px, py, cx, cy } pendant un glisser en cours
    this._aGlisse = false;    // vrai dès qu'un glisser dépasse GLISSE_SEUIL → annule le clic du site

    this._creerCite();
    this._creerMenu();
    this._creerHud();
    this._creerCommandesZoom();
    this._brancherZoomGlissement();
    this._abonnerFlux();
    this._creerAmbiances(); // ambiance de phase (GDD #7 R-SKN) — calque + marqueurs, phase 1 au départ
    this._brancherNominationDom();
  }

  // ————— Cité isométrique (avenant B au GDD #3) —————

  // Coordonnées de grille GLOBALES (fractionnaires permises) → centre local dans le conteneur carte
  // (l'origine du conteneur = tuile centrale (7,7), mise à l'échelle K_CARTE par la scène).
  _positionGrille(r, c) {
    return { x: (c - r) * ISO_HW, y: (r + c - (GRILLE_TAILLE - 1)) * ISO_HH };
  }

  // Village, végétation, bétail et camp sont en coordonnées GLOBALES (correction anti-empilement 2026-11-28).
  _prof(r, c) { return Math.round((r + c)) * 10; }

  // v21 (2026-12-21, bug enseignant « bâtons bruns sur l'herbe ») : la tranche de terre (12 px)
  // sous le losange d'une tuile de sol n'est cuite que sur les faces UTILES. La face bas-gauche
  // couvre le losange de (l+1,c) (+ le coin du losange de (l+1,c+1)) ; la face bas-droit couvre
  // (l,c+1) (+ le même coin diagonal). Or une voisine rabaissée par profSol (v5, sous un monument)
  // porte une depth ancre×10+5 qui passe SOUS la depth naturelle de la tuile nord-ouest : sa
  // tranche fuyait en plein milieu de l'herbe (barre brune diagonale), y compris par son coin sur
  // la voisine diagonale. On supprime donc chaque face dont la voisine intérieure (ou la voisine
  // diagonale du coin) est rabaissée ; hors grille (bord de carte), la face reste : c'est le
  // liseré du plateau. Rendu strictement inchangé quand une face est gardée (elle est couverte).
  _suffixeTranche(l, c) {
    const dedans = (r, cc) => r <= GRILLE_TAILLE - 1 && cc <= GRILLE_TAILLE - 1;
    const rabaissee = (r, cc) => dedans(r, cc) && profSol(r, cc, (r + cc) * 10) !== (r + cc) * 10;
    const coinDiagonalFuit = rabaissee(l + 1, c + 1); // le coin des DEUX faces retombe ici
    const faceGaucheInutile = rabaissee(l + 1, c) || coinDiagonalFuit;
    const faceDroiteInutile = rabaissee(l, c + 1) || coinDiagonalFuit;
    if (faceGaucheInutile && faceDroiteInutile) return '-aucune';
    if (faceGaucheInutile) return '-droite';
    if (faceDroiteInutile) return '-gauche';
    return '';
  }

  _positionSite(emplacement) {
    const [r, c] = TABLE_EMPLACEMENTS[emplacement];
    return this._positionGrille(r, c);
  }

  _imageIso(x, y, cle, profondeur) {
    const img = appliquerAncre(this.add.image(x, y, cle), cle).setDepth(profondeur);
    this.carte.add(img); // toute la carte vit dans le conteneur d'échelle (itération 2026-11-28)
    this._trierCarte(); // VRAI correctif « pavé sur insula » (retour enseignant 2026-11-30) : en Phaser 3.90, un conteneur ne trie JAMAIS ses enfants seul — l'ordre de rendu = ordre de création, donc les rues posées après les maisons passaient devant elles malgré leur depth. Tout objet de carte passe par ici → tri systématique.
    return img;
  }

  _trierCarte() { // Array.sort est stable : à depth égal, l'ordre de création est conservé.
    // PIÈGE Phaser 3.90 : container.sort(propriete) attend un NOM de propriété, pas une fonction —
    // et seul le tri direct du tableau est fiable ici (vérifié navigateur 2026-11-30).
    this.carte.list.sort(function (a, b) { return a.depth - b.depth; });
  }

  _creerCite() {
    if (!this.carte) { // survit au Rejouer
      // Le conteneur NE TRIE PAS ses enfants automatiquement (Phaser 3.90 : pas de sortableChildren,
      // l'ordre de rendu = ordre de création). Le tri par depth est fait manuellement dans _trierCarte(),
      // appelé par _imageIso à chaque objet posé — sinon les rues posées après les maisons passent devant elles.
      this.carte = this.add.container(CARTE_CX, CARTE_CY).setScale(K_CARTE);
      // Masque rectangulaire (R-ZOOM) : en zoom/panoramique la carte glisse SOUS le menu et le HUD
      // au lieu de passer par-dessus ; masque en coordonnées écran, indépendant du conteneur.
      // Motif Phaser 3 éprouvé : Graphics HORS liste d'affichage (make.graphics add:false),
      // rempli aux dimensions de l'aire, converti en GeometryMask — il ne rend jamais lui-même.
      const formeMasque = this.make.graphics({ x: 0, y: 0, add: false });
      formeMasque.fillStyle(0xffffff, 1).fillRect(AIRE_CARTE.x0, AIRE_CARTE.y0, AIRE_CARTE.x1 - AIRE_CARTE.x0, AIRE_CARTE.y1 - AIRE_CARTE.y0);
      this.carte.setMask(formeMasque.createGeometryMask());
    }

    // Tri en profondeur : tout ce qui est posé au sol porte depth = (ligne+colonne globales)×10 + couche.
    this._objetsCite = [];
    this.huttes = [];
    this.habitants = [];
    this.sites = new Map();   // id → image du site (détruite à la construction)
    this.batiments = new Map(); // id → image construite (ajoutée à _objetsCite pour le reset)
    this.jalonApplique = 0;   // éléments du vieux village déjà romanisés
    this.huttesRomanises = new Set(); // indices de HUTTES passées à l'insula (→ rues pavées)
    this.ruesPosees = new Set();      // "a-b" des rues déjà posées
    this.tuilesRue = new Set();       // "r,c" posés — évite les doublons aux carrefours partagés

    const poser = (objet) => { this._objetsCite.push(objet); return objet; };

    for (let ligne = 0; ligne < GRILLE_TAILLE; ligne += 1) { // campagne + noyau : losange 15×15
      for (let colonne = 0; colonne < GRILLE_TAILLE; colonne += 1) {
        const p = this._positionGrille(ligne, colonne);
        // S2-T2 « vie sur la carte » (2026-12-03) : 3 motifs d'herbe alternent selon la position
        // (déterministe — jamais aléatoire, la carte doit être identique à chaque session).
        // Phase 4 : tuiles ADJACENTES aux champs en vert délavé (transition chromatique vers l'ocre).
        const presChamp = CHAMPS.some((ch) => Math.abs(ch.r - ligne) <= 1 && Math.abs(ch.c - colonne) <= 1);
        // v21 : tranche de terre cuite face par face selon les voisines (voir _suffixeTranche).
        const cleHerbe = (presChamp ? 't-herbe-d'
          : ['t-herbe', 't-herbe-b', 't-herbe-c'][(ligne * 7 + colonne * 13) % 3]) + this._suffixeTranche(ligne, colonne);
        // v5 (bug enseignant amphithéâtre) : les tuiles de sol au SUD d'une empreinte multi-tuiles
        // sont rabaissées JUSTE sous le monument (profSol) — sinon leur depth (r+c)×10 dépasse celle
        // du bâtiment (ancre ×10 + 6) et l'herbe passait par-dessus la façade sud.
        poser(this._imageIso(p.x, p.y, cleHerbe, profSol(ligne, colonne, (ligne + colonne) * 10)));
      }
    }

    for (const ch of CHAMPS) { // champs labourés de la campagne (coordonnées globales)
      const p = this._positionGrille(ch.r, ch.c);
      // v21 : même règle de tranche face par face que l'herbe.
      poser(this._imageIso(p.x, p.y, 'c-champ' + this._suffixeTranche(ch.r, ch.c), (ch.r + ch.c) * 10 + 1));
    }

    // S2-T2 : la végétation « respire » — léger gonflement lent autour de sa base (l'ancre est au sol).
    const respirer = (img, index) => this.tweens.add({
      targets: img, scaleX: 1.035, scaleY: 1.02, duration: 2400 + index * 173, yoyo: true, repeat: -1, ease: 'Sine.InOut',
    });

    for (const [i, v] of VEGETATION_CAMPAGNE.entries()) { // arbres et buissons de la campagne (globales)
      const p = this._positionGrille(v.r, v.c);
      respirer(poser(this._imageIso(p.x, p.y, `v-${v.type}`, this._prof(v.r, v.c) + 5)), i);
    }

    for (const [i, v] of VEGETATION.entries()) { // buissons et arbres du village gaulois (globales, non interactifs)
      const p = this._positionGrille(v.r, v.c);
      respirer(poser(this._imageIso(p.x, p.y, `v-${v.type}`, this._prof(v.r, v.c) + 5)), i + VEGETATION_CAMPAGNE.length);
    }

    // Phase 2 (2026-12-06) : dispersion dense de micro-éléments (fleurs, rochers, meules, puits…) —
    // statiques, même profondeur que la végétation (+5) : au-dessus de l'herbe, sous les maisons (+16).
    for (const d of DECOR) {
      if (tuileOccupee(d.r, d.c)) continue; // Phase A : filet de sécurité — aucun prop sous un monument
      const p = this._positionGrille(d.r, d.c);
      poser(this._imageIso(p.x, p.y, `v-${d.type}`, this._prof(d.r, d.c) + 5));
    }

    for (const h of HUTTES) { // village gaulois : 6 huttes de départ (à l'ouest du noyau)
      const p = this._positionGrille(h.r, h.c);
      // Phase 3 : variation déterministe d'échelle par position (pas de flipX : les ombres
      // directionnelles sont cuites dans le sprite — soleil haut-gauche pour tous).
      const echHutte = 0.78 + ((h.r * 31 + h.c * 17) % 5) * 0.015;
      const img = poser(this._imageIso(p.x, p.y, 'v-hutte', this._prof(h.r, h.c) + 16).setScale(echHutte));
      // Phase 4 : teinte chaude légère et déterministe par position (chaque maison unique à l'œil).
      img.setTint([0xffffff, 0xf7ecd7, 0xefe6d6, 0xfbe8d0][(h.r * 31 + h.c * 17) % 4]); // +16 : au-dessus de TOUTE tuile de rue adjacente (rue max +15) — les maisons restent en avant-plan quand le pavage apparaît (retour enseignant 2026-11-30)
      this.huttes.push({ img });
    }

    // Camp romain de la légion (retour enseignant 2026-11-28) — à l'est/sud-est de la voie, présent dès le départ.
    {
      const p = this._positionGrille(CAMP.r, CAMP.c);
      poser(this._imageIso(p.x, p.y, 'v-camp', this._prof(CAMP.r, CAMP.c)));
      // S2-T2 « vie sur la carte » (2026-12-03) : fumée qui s'élève en boucle au-dessus de la tente centrale.
      const base = { x: p.x - 2, y: p.y - 58 }; // départ au-dessus du faîte des tentes
      for (let i = 0; i < 3; i += 1) {
        const puff = poser(this._imageIso(base.x, base.y, 'v-fumee', this._prof(CAMP.r, CAMP.c) + 9));
        puff.setScale(0.5).setAlpha(0);
        this.tweens.chain({ // montée + dérive au vent + fondu, en boucle ; décalée par bouffée
          targets: puff, repeat: -1, delay: i * 1250,
          tweens: [
            { alpha: { from: 0.08, to: 0.5 }, y: { from: base.y, to: base.y - 22 }, x: { from: base.x, to: base.x + 3 }, scale: { from: 0.5, to: 0.85 }, duration: 1700, ease: 'Sine.Out' },
            { alpha: { from: 0.5, to: 0 }, y: { from: base.y - 22, to: base.y - 46 }, x: { from: base.x + 3, to: base.x + 11 }, scale: { from: 0.85, to: 1.25 }, duration: 1900, ease: 'Sine.In' },
          ],
        });
      }
    }

    for (const b of BETAIL) { // bétail dans les champs (moutons et vaches, globales fractionnaires)
      const p = this._positionGrille(b.r, b.c);
      poser(this._imageIso(p.x, p.y, `v-${b.type}`, this._prof(b.r, b.c) + 7));
    }

    // Phase 6 (2026-12-06) : VIE DE RUE — poules qui picorent, chats qui dorment.
    // Déplacements MICROSCOPIQUES (±2-3 px dans la case) : profondeur statique, aucun re-tri
    // nécessaire, aucun risque d'intersection avec les bâtiments. Décalages de phase par index
    // pour que l'ensemble ne batte pas au même rythme.
    VIVANTS.forEach((v, i) => {
      if (tuileOccupee(v.r, v.c)) return; // Phase A : aucun animal sous un monument
      const p = this._positionGrille(v.r, v.c);
      const img = poser(this._imageIso(p.x, p.y, `v-${v.type}`, this._prof(v.r, v.c) + 7));
      const retard = i * 370;
      if (v.type === 'poule') {
        // Picage : petit bon de y + inclinaison, puis pause — boucle avec yoyo décalé.
        this.tweens.add({
          targets: img, y: p.y - 3, angle: { from: 0, to: -8 }, duration: 220 + i * 35,
          yoyo: true, repeat: -1, repeatDelay: 900 + (i % 3) * 450, delay: retard, ease: 'Quad.Out',
        });
      } else {
        // Chat qui dort : respiration lente (scaleY) + queue invisible — simple et lisible.
        this.tweens.add({
          targets: img, scaleY: 1.08, duration: 1400 + i * 120,
          yoyo: true, repeat: -1, delay: retard, ease: 'Sine.InOut',
        });
      }
    });

    for (const infra of this.contenu.infrastructures) { // 9 sites visibles dès le départ (R-MAP-4)
      const [r, c] = TABLE_EMPLACEMENTS[infra.emplacement];
      const p = this._positionGrille(r, c);
      const site = poser(this._imageIso(p.x, p.y, 'b-site', (r + c) * 10 + 3));
      site.setInteractive({ useHandCursor: true });
      // R-ZOOM : survol et clic ignorés si le pointeur est hors de l'aire de carte (menu/HUD) ou
      // qu'un panneau modal est ouvert — la carte peut être masquée/panoramiquée sous ces zones.
      site.on('pointerover', (p) => { if (this._peutNaviguer(p)) this._survolSite(infra.id, true); });
      site.on('pointerout', () => this._survolSite(infra.id, false)); // toujours effacer : pas de surbrillance fantôme
      // Sélection au pointerup + seuil de glissement (R-ZOOM) : un glisser-déplacer de la carte ne construit jamais.
      site.on('pointerup', (p) => { if (!this._aGlisse && this._peutNaviguer(p)) this.flux.selectionner(infra.id); }); // le flux ignore si non Disponible (EC10)
      this.sites.set(infra.id, site);
    }

    for (const [index, hab] of HABITANTS.entries()) { // village gaulois : 6 habitants qui s'animent
      const p = this._positionGrille(hab.r, hab.c);
      // Correction 2026-12-03 (retour enseignant « par-dessus des bâtiments ») : profondeur iso de
      // SA case + COUCHE_HABITANT — plus de PROF fixe ; l'habitant ne flotte plus sur un bâtiment.
      const img = poser(this._imageIso(p.x, p.y, `h-gaulois-${hab.variante}`, this._prof(hab.r, hab.c) + COUCHE_HABITANT));
      this.tweens.add({
        targets: img, y: p.y - 2.5, duration: 900 + index * 137, yoyo: true, repeat: -1, ease: 'Sine.InOut',
      });
      this.habitants.push({ img, variante: hab.variante });
    }

    // Surbrillance de site (lien menu ↔ cité, GDD #3 R-MENU-4).
    // PIÈGE Phaser : container.add(objet) retourne le CONTENEUR (chaînage), pas l'objet ajouté —
    // ne jamais écrire poser(carte.add(x)), cela détruirait la carte entière au Rejouer.
    const surligne = this.add.graphics();
    this.carte.add(surligne);
    this._trierCarte(); // tout ajout direct au conteneur doit être suivi du tri (ordre de rendu = ordre d'ajout sinon)
    this.surligne = poser(surligne);
  }

  _survolSite(id, actif) {
    this.surligne.clear();
    if (!actif || this.flux.etatEntree(id) !== 'disponible') return;
    const [r, c] = TABLE_EMPLACEMENTS[infrastructureParId(this.contenu, id).emplacement];
    const p = this._positionGrille(r, c);
    this.surligne.setDepth((r + c) * 10 + 4);
    this._trierCarte(); // changer la depth d'un objet déjà dans le conteneur exige un re-tri (ordre de rendu = ordre d'ajout sinon)
    this.surligne.fillStyle(COULEURS.laurier, 0.22).fillPoints( // losange de la dalle
      [{ x: p.x, y: p.y - ISO_HH }, { x: p.x + ISO_HW, y: p.y }, { x: p.x, y: p.y + ISO_HH }, { x: p.x - ISO_HW, y: p.y }], true);
    this.surligne.lineStyle(3, COULEURS.laurier).strokePoints(
      [{ x: p.x, y: p.y - ISO_HH }, { x: p.x + ISO_HW, y: p.y }, { x: p.x, y: p.y + ISO_HH }, { x: p.x - ISO_HW, y: p.y }], true);

    const carte = this.cartes.get(id); // lien cité → menu (R-MENU-4)
    if (carte) {
      carte.fond.lineStyle(3, COULEURS.laurier).strokeRoundedRect(-126, -28, 252, 56, 8);
    }
  }

  // ————— Zoom & déplacement de la carte (R-ZOOM, demande enseignant 2026-11-28) —————
  // Molette = zoom vers le curseur ; boutons + / − / ↺ = zoom et recentrage (tactile/PC) ;
  // glisser-déplacer = panoramique. Min = vue ajustée (zoomNiveau 1), jamais de dé-zoom sous l'ajustement.

  _peutNaviguer(p) { // ni hors de l'aire de carte, ni pendant un panneau modal ou la victoire
    return !this.panneau && !this.carteVictoire
      && p.x >= AIRE_CARTE.x0 && p.x <= AIRE_CARTE.x1 && p.y >= AIRE_CARTE.y0 && p.y <= AIRE_CARTE.y1;
  }

  _zoomEchelle() { return K_CARTE * this.zoomNiveau; }

  _appliquerZoom(nouveau, ancreX = (AIRE_CARTE.x0 + AIRE_CARTE.x1) / 2, ancreY = (AIRE_CARTE.y0 + AIRE_CARTE.y1) / 2) {
    const z = Phaser.Math.Clamp(nouveau, 1, ZOOM_MAX);
    if (z === this.zoomNiveau) return; // pas de saut de centre si le niveau ne change pas
    const sAvant = this._zoomEchelle();
    const lx = (ancreX - this.carte.x) / sAvant; // point local sous l'ancre → doit y rester après zoom
    const ly = (ancreY - this.carte.y) / sAvant;
    this.zoomNiveau = z;
    const sApres = this._zoomEchelle();
    this.carte.setScale(sApres);
    this.carte.x = ancreX - lx * sApres;
    this.carte.y = ancreY - ly * sApres;
    this._bornerCentre();
  }

  _bornerCentre() { // la carte ne peut pas sortir de son aire : aux bornes, un bord du losange touche le bord de l'aire
    const demiL = 840 * this._zoomEchelle(); // ±840 px locaux (losange 15×15) → écran
    const demiH = 420 * this._zoomEchelle(); // iso 2:1
    const limX = Math.max(0, demiL - (AIRE_CARTE.x1 - AIRE_CARTE.x0) / 2);
    const limY = Math.max(0, demiH - (AIRE_CARTE.y1 - AIRE_CARTE.y0) / 2);
    this.carte.x = Phaser.Math.Clamp(this.carte.x, CARTE_CX - limX, CARTE_CX + limX);
    this.carte.y = Phaser.Math.Clamp(this.carte.y, CARTE_CY - limY, CARTE_CY + limY);
  }

  _brancherZoomGlissement() {
    this.input.on('wheel', (p, _sous, _dx, dy) => { // molette : zoom vers le curseur
      if (!this._peutNaviguer(p)) return;
      const facteur = dy < 0 ? ZOOM_PAS_ROUE : 1 / ZOOM_PAS_ROUE;
      this._appliquerZoom(this.zoomNiveau * facteur, p.x, p.y);
    });

    this.input.on('pointerdown', (p) => { // départ d'un éventuel panoramique (clic sur site traité par le site lui-même)
      if (!this._peutNaviguer(p)) return;
      this._aGlisse = false; // nouveau geste → clic autorisé tant que le seuil n'est pas dépassé
      this._glisse = { px: p.x, py: p.y, cx: this.carte.x, cy: this.carte.y };
    });

    this.input.on('pointermove', (p) => {
      if (!this._glisse || !p.isDown) return;
      const dx = p.x - this._glisse.px;
      const dy = p.y - this._glisse.py;
      if (!this._aGlisse && Math.hypot(dx, dy) < GLISSE_SEUIL) return; // petit mouvement = clic, pas un glisser
      this._aGlisse = true;
      this.carte.x = this._glisse.cx + dx;
      this.carte.y = this._glisse.cy + dy;
      this._bornerCentre(); // bornage indépendant par axe, une seule fois
    });

    this.input.on('pointerup', () => { this._glisse = null; }); // _aGlisse survit jusqu'au prochain pointerdown (supprime le clic post-glisser)
  }

  _creerCommandesZoom() { // + / − / ↺ + plein écran en bas à droite de l'aire de carte ; créés une fois, survivent au Rejouer
    const x = AIRE_CARTE.x1 - 34;
    const yBas = AIRE_CARTE.y1 - 36;
    this._boutonZoom(x, yBas, '+', () => this._appliquerZoom(this.zoomNiveau * ZOOM_PAS_BOUTON));
    this._boutonZoom(x, yBas - 52, '−', () => this._appliquerZoom(this.zoomNiveau / ZOOM_PAS_BOUTON));
    this._boutonZoom(x, yBas - 104, '↺', () => { // recentrer (zoom 1 + position d'attache)
      this.zoomNiveau = 1;
      this.carte.setScale(K_CARTE).setPosition(CARTE_CX, CARTE_CY);
    });
    // v21 (directive enseignant 2026-12-21) : bouton plein écran au-dessus de la pile.
    // Icône DESSINÉE (quatre coins) — aucun glyphe Unicode fiable selon les polices système.
    this._boutonZoom(x, yBas - 156, '', () => this._basculerPleinEcran(), (g, bx, by) => {
      // Couleur NUMÉRIQUE (= COULEURS.texteCorps) : Graphics ignore les chaînes CSS et rend
      // noir (diag-trait.mjs 2026-12-21) — convention du thème : chaînes = Text, nombres = Graphics.
      g.lineStyle(2.5, 0xf0e6d2, 1);
      const bras = 7, e = 9; // longueur du bras et écart au centre
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        g.beginPath();
        g.moveTo(bx + sx * e, by + sy * e - sy * bras);
        g.lineTo(bx + sx * e, by + sy * e);
        g.lineTo(bx + sx * e - sx * bras, by + sy * e);
        g.strokePath();
      }
    });
  }

  _basculerPleinEcran() { // bascule navigateur via le ScaleManager de Phaser (geste utilisateur ✓)
    if (this.scale.isFullscreen) this.scale.stopFullscreen();
    else this.scale.startFullscreen();
  }

  _boutonZoom(x, y, glyphe, onClick, dessinerIcone = null) {
    const fond = this.add.graphics()
      .fillStyle(COULEURS.fondCarte, 0.92).fillRoundedRect(x - 18, y - 18, 36, 36, 8)
      .lineStyle(2, COULEURS.contour).strokeRoundedRect(x - 18, y - 18, 36, 36, 8)
      .setDepth(PROF_UI_CARTE);
    const etiquette = dessinerIcone
      ? dessinerIcone(this.add.graphics().setDepth(PROF_UI_CARTE + 1), x, y)
      : texte(this, x, y, glyphe, { taille: 20, couleur: COULEURS.texteCorps, gras: true }).setOrigin(0.5).setDepth(PROF_UI_CARTE + 1);
    const zone = this.add.zone(x, y, 40, 40).setInteractive({ useHandCursor: true }).setDepth(PROF_UI_CARTE + 2);
    zone.on('pointerover', () => { if (this.panneau || this.carteVictoire) return; fond.clear(); fond.fillStyle(COULEURS.survolEntree, 0.95).fillRoundedRect(x - 18, y - 18, 36, 36, 8).lineStyle(2, COULEURS.laurier).strokeRoundedRect(x - 18, y - 18, 36, 36, 8); });
    zone.on('pointerout', () => { fond.clear(); fond.fillStyle(COULEURS.fondCarte, 0.92).fillRoundedRect(x - 18, y - 18, 36, 36, 8).lineStyle(2, COULEURS.contour).strokeRoundedRect(x - 18, y - 18, 36, 36, 8); });
    // Garde modal : pendant un panneau (quiz/lettre/transition) ou la victoire, les boutons zoom sont inertes —
    // ils restent visibles à droite du panneau mais ne zooment pas derrière un contenu non lu.
    zone.on('pointerdown', () => { if (!this.panneau && !this.carteVictoire) onClick(); });
  }

  // ————— Romanisation progressive du village (avenant B) —————

  _majVillage(N) { // un élément du vieux village se romanise par jalon atteint
    while (this.jalonApplique < N && this.jalonApplique < ORDRE_ROMANISATION.length) {
      const el = ORDRE_ROMANISATION[this.jalonApplique];
      this.jalonApplique += 1;

      if (el.type === 'hut') {
        const h = HUTTES[el.i];
        this.huttesRomanises.add(el.i); // la maison est romaine → vérifier les rues du quartier
        const p = this._positionGrille(h.r, h.c);
        const hutte = this.huttes[el.i].img;
        // Sol romain : dalle de pierre sous la maison (retour enseignant 2026-11-29 — le village
        // doit « devenir romain » au sol aussi). Posée sous l'insula (+3 < +7), sur l'herbe.
        const pave = this._imageIso(p.x, p.y, 't-pave', this._prof(h.r, h.c) + COUCHE_RUE); // au-dessus des tuiles de voie voisines (+4), sous la maison (COUCHE_MAISON) — la route passe derrière (retour enseignant 2026-11-30)
        this._objetsCite.push(pave); // détruite au Rejouer avec le reste de la cité
        const insula = this._imageIso(p.x, p.y, 'v-insula', this._prof(h.r, h.c) + COUCHE_MAISON).setScale(0.5).setAlpha(0);
        insula.setTint([0xffffff, 0xf7ecd7, 0xefe6d6, 0xfbe8d0][(h.r * 31 + h.c * 17) % 4]); // Phase 4 : teinte déterministe (comme les huttes)
        this._objetsCite.push(insula); // détruite au Rejouer avec le reste de la cité
        this.huttes[el.i].img = insula;
        this.tweens.add({ targets: hutte, alpha: 0, scaleX: 0.85, scaleY: 0.85, duration: 260, ease: 'Sine.In', onComplete: () => hutte.destroy() });
        this.tweens.add({ targets: insula, scale: 0.8, alpha: 1, delay: 140, duration: 380, ease: 'Back.Out' }); // échelle finale alignée sur les huttes (0.8)
      } else {
        const hab = this.habitants[el.i];
        hab.img.setTexture(`h-romain-${hab.variante}`);
        appliquerAncre(hab.img, `h-romain-${hab.variante}`);
        hab.img.setScale(1.35); // pop de transformation (le bob sur y continue sans conflit : axes séparés)
        this.tweens.add({ targets: hab.img, scale: 1, duration: 260, ease: 'Back.Out' });
      }

      this._poserRues(); // le pavage se propage dans le quartier à chaque maison romanisée
    }
  }

  _poserRues() { // une rue apparaît dès que ses deux extrémités sont romaines (retour enseignant 2026-11-30)
    for (const rue of RUES_VILLAGE) {
      const cle = `${rue.a}-${rue.b}`;
      if (this.ruesPosees.has(cle)) continue;
      if (!this.huttesRomanises.has(rue.a) || !this.huttesRomanises.has(rue.b)) continue;
      this.ruesPosees.add(cle);
      rue.tuiles.forEach((t, idx) => { // pavage qui « pose » ses dalles une à une (< 3 s, Pilier 3)
        const cleTuile = `${t.r},${t.c}`;
        if (this.tuilesRue.has(cleTuile)) return; // carrefour déjà pavé par la rue précédente
        this.tuilesRue.add(cleTuile);
        const p = this._positionGrille(t.r, t.c);
        const pave = this._imageIso(p.x, p.y, 't-pave', this._prof(t.r, t.c) + COUCHE_RUE).setAlpha(0); // même couche que les dalles sous insula (COUCHE_RUE), toujours sous les maisons (COUCHE_MAISON)
        this._objetsCite.push(pave); // détruites au Rejouer avec le reste de la cité
        this.tweens.add({ targets: pave, alpha: 1, delay: idx * 90, duration: 240, ease: 'Sine.Out' });
      });
    }
  }

  // ————— Menu des bâtiments (GDD #3 R-MENU) —————

  _creerMenu() {
    this.add.graphics().fillStyle(COULEURS.fondMenuHUD).fillRect(0, HUD_H, MENU_W, 720 - HUD_H);
    // Passe antique : liseré bronze sur le bord droit du menu (séparateur avec la Cité).
    this.add.graphics().fillStyle(COULEURS.bronze, 0.8).fillRect(MENU_W - 2, HUD_H, 2, 720 - HUD_H);
    this.menu = this.add.container(0, 0);
    this.cartes = new Map(); // id → références pour mise à jour d'état

    const blocHaut = (phase) => HUD_H + 8 + (phase - 1) * 220;
    for (const phase of [1, 2, 3]) {
      const entete = texte(this, MENU_W / 2, blocHaut(phase) + 12, `Phase ${phase}`, {
        taille: 15, couleur: COULEURS.texteSecondaire, gras: true,
      }).setOrigin(0.5);
      this.menu.add(entete);

      const infrastructures = this.contenu.infrastructures.filter((i) => i.phase === phase);
      infrastructures.forEach((infra, index) => {
        const yCentre = blocHaut(phase) + 24 + index * (56 + 8) + 28;
        this.menu.add(this._creerCarte(infra.id, MENU_W / 2, yCentre));
      });
    }
  }

  _creerCarte(id, x, y) {
    const infra = infrastructureParId(this.contenu, id);
    const carte = this.add.container(x, y);

    const fond = this.add.graphics();
    const source = this.textures.get(`b-${id}`).getSourceImage();
    const echelle = Math.min(46 / source.width, 38 / source.height); // icône ~46×38 max dans la carte
    const icone = this.add.image(-126 + 8 + 24, 0, `b-${id}`) // centrée dans la carte (origine fractionnaire : l'ancre iso n'a pas de sens ici)
      .setOrigin(0.5).setScale(echelle).setAlpha(0.9);
    const coche = texte(this, -126 + 8 + 48 + 4, 0, '✓', { taille: 16, couleur: COULEURS.laurier, gras: true })
      .setOrigin(0, 0.5).setVisible(false);
    const nomTexte = texte(this, -126 + 8 + 48 + 22, 0, infra.nom, {
      taille: 16, couleur: COULEURS.texteCorps, largeur: 166, align: 'left',
    }).setOrigin(0, 0.5);

    const zone = this.add.zone(0, 0, 252, 56).setInteractive({ useHandCursor: true });
    carte.add([fond, icone, coche, nomTexte, zone]);

    this.cartes.set(id, { id, fond, icone, nomTexte, coche, dernierEtat: null });

    zone.on('pointerover', () => this._majCarte(id, true));
    zone.on('pointerout', () => this._majCarte(id, false));
    zone.on('pointerdown', () => this.flux.selectionner(id));

    return carte;
  }

  _majCarte(id, survol = false) {
    const carte = this.cartes.get(id);
    if (!carte) return;
    const etat = this.flux.etatEntree(id);

    let fondCouleur = COULEURS.fondCarte;
    let contourCouleur = COULEURS.contour;
    let texteCouleur = COULEURS.texteCorps;
    let alphaIcone = 0.9;

    switch (etat) {
      case 'verrouille': // fond #1c1916, nom désaturé, sans interaction (R-MENU-R-3)
        fondCouleur = COULEURS.verrouilleFond; contourCouleur = null;
        texteCouleur = COULEURS.texteDesactive; alphaIcone = 0.35; break;
      case 'enCours': // contour or (R-MENU-R-2)
        contourCouleur = COULEURS.or; break;
      default: break;
    }
    // Survol d'une entrée Disponible : fond #332c22 + contour laurier (R-MENU-R-4).
    if (survol && etat === 'disponible') { fondCouleur = COULEURS.survolEntree; contourCouleur = COULEURS.laurier; }

    carte.fond.clear();
    carte.fond.fillStyle(fondCouleur).fillRoundedRect(-126, -28, 252, 56, 8);
    if (contourCouleur !== null) carte.fond.lineStyle(2, contourCouleur).strokeRoundedRect(-126, -28, 252, 56, 8);

    carte.nomTexte.setColor(texteCouleur);
    carte.icone.setAlpha(alphaIcone);
    carte.coche.setVisible(etat === 'construit'); // préfixe ✓ laurier (R-MENU-R-1)
    carte.dernierEtat = etat;
  }

  _majMenu() { for (const id of this.cartes.keys()) this._majCarte(id); }

  // ————— HUD jauge (GDD #5 R-HUD) —————

  _creerHud() {
    this.add.graphics().fillStyle(COULEURS.fondMenuHUD).fillRect(0, 0, 1280, HUD_H);
    // Passe antique : frise de tesselles + liseré bronze le du bas du HUD (séparateur avec la Cité).
    friseMosaique(this, 640, HUD_H - 9, 1272);
    this.add.graphics().fillStyle(COULEURS.bronze, 0.8).fillRect(0, HUD_H - 2, 1280, 2);

    // v13 (2026-12-09, capture annotée) : la jauge glisse À GAUCHE (flèche rouge) pour libérer le
    // coin haut-droit encerclé en vert, où le médaillon de l'empereur s'intègre en décor.
    texte(this, 904, 28, 'Culte impérial', { taille: 15, couleur: COULEURS.texteSecondaire }).setOrigin(1, 0.5);
    this.add.graphics().fillStyle(COULEURS.fondBarre).fillRoundedRect(916, 19, 180, 18, 4);

    // Remplissage : base 1 px × scaleX animée → largeur exacte en pixels (R-HUD-3).
    this.jaugeRemplissage = this.add.rectangle(916, 28, 1, 16, COULEURS.survolJauge).setOrigin(0, 0.5);
    this.jaugeValeur = texte(this, 1148, 28, '0/12', { taille: 17, couleur: COULEURS.texteCorps }).setOrigin(1, 0.5);

    this._creerMedaillonEmpereur();
  }

  // v13 (2026-12-09, demande enseignant) — médaillon « portrait impérial » dans le coin haut-droit :
  // la médaille fournie (assets/Empereur.png → vignette 256 px) cerclée d'un anneau bronze + liseré
  // or, fond sombre du bouton muet. Décoratif (jamais interactif) : profondeur PROF_MEDAILLON, il
  // passe AU-DESSUS de la teinte de phase et déborde volontairement sous le HUD (zone encerclée
  // en vert de la capture annotée). Texture absente (échec gracieux du Preload) → aucun médaillon.
  _creerMedaillonEmpereur() {
    if (!this.textures.exists('empereur')) return;
    const medaillon = this.add.container(1230, 50).setDepth(PROF_MEDAILLON); // y 50 : liseré or (r 47,5) déborde du bord haut à y 46
    const cadre = this.add.graphics();
    cadre.fillStyle(COULEURS.fondBarre, 0.92).fillCircle(0, 0, 45);      // socle sombre (bord visible sous l'anneau)
    cadre.lineStyle(3, COULEURS.bronze, 1).strokeCircle(0, 0, 44);       // anneau bronze
    cadre.lineStyle(1, COULEURS.or, 0.9).strokeCircle(0, 0, 47);         // liseré or extérieur
    medaillon.add(cadre);
    medaillon.add(this.add.image(0, 0, 'empereur').setDisplaySize(84, 84));
  }

  // v19 (2026-12-17, directive enseignant) — médaillon « portrait du légat » (assets/Legat.png →
  // vignette 256 px) affiché À CÔTÉ de ses textes lorsqu'il s'adresse au joueur (lettre d'ouverture,
  // beats de phase, beat final). Même langage visuel que le médaillon impérial (v13) : socle sombre +
  // anneau bronze + liseré or. Retourne null si la texture est absente (échec gracieux du Preload,
  // Pilier 2) → l'appelant retombe sur le layout centré d'origine. Décoratif (jamais interactif).
  _creerMedaillonLegat(diametre) {
    if (!this.textures.exists('legat')) return null;
    const medaillon = this.add.container(0, 0);
    const cadre = this.add.graphics();
    cadre.fillStyle(COULEURS.fondBarre, 0.92).fillCircle(0, 0, diametre / 2);     // socle sombre
    cadre.lineStyle(3, COULEURS.bronze, 1).strokeCircle(0, 0, diametre / 2);      // anneau bronze
    cadre.lineStyle(1, COULEURS.or, 0.9).strokeCircle(0, 0, diametre / 2 + 3);    // liseré or extérieur
    medaillon.add(cadre);
    medaillon.add(this.add.image(0, 0, 'legat').setDisplaySize(diametre - 4, diametre - 4));
    return medaillon;
  }

  _animerJauge(N) {
    const largeurCible = (N / this.contenu.parametres.jalons_totaux) * 180;
    this.tweens.add({ targets: this.jaugeRemplissage, scaleX: largeurCible, duration: 400, ease: 'Sine.Out' });
    this.jaugeValeur.setText(`${N}/12`); // texte mis à jour immédiatement (R-HUD-3)

    if (this.flux.jauge.pleine) { // jauge pleine → or + pulsation (R-HUD-4)
      this.jaugeRemplissage.setFillStyle(COULEURS.or); // Rectangle GameObject : setFillStyle, pas Graphics.setFillColor
      this.tweens.add({ targets: [this.jaugeRemplissage, this.jaugeValeur], alpha: 0.6, duration: 150, yoyo: true, repeat: 1 });
    }
  }

  // ————— Ambiance par phase (GDD #7 R-SKN) —————
  // Le calque de teinte couvre l'AIRE_CARTE uniquement (menu et HUD = chrome d'interface, jamais teintés).
  // Ses bords coïncident avec les séparateurs existants (liseré bronze + frise) → aucune couture visible.

  _creerAmbiances() {
    this.calqueAmbiance = null;
    this.brume = null;
    this.bannieres = null;
    this._appliquerAmbiance(1, true); // phase gauloise dès la première vue de la cité
  }

  _appliquerAmbiance(phase, instantane = false) {
    const cible = AMB_CALQUES[phase];
    if (!cible) return;
    const alphaCible = Math.min(cible.alpha, AMB_ALPHA_MAX); // knob R-SKN-3 : jamais au-delà d'alphaMax

    // Fondu croisé (R-SKN-2/R-SKN-3) : l'ancien calque s'éteint pendant que le nouveau s'allume.
    const ancien = this.calqueAmbiance;
    const w = AIRE_CARTE.x1 - AIRE_CARTE.x0;
    const h = AIRE_CARTE.y1 - AIRE_CARTE.y0;
    const cx = (AIRE_CARTE.x0 + AIRE_CARTE.x1) / 2;
    const cy = (AIRE_CARTE.y0 + AIRE_CARTE.y1) / 2;
    this.calqueAmbiance = this.add.rectangle(cx, cy, w, h, cible.couleur, instantane ? alphaCible : 0)
      .setDepth(PROF_AMBIANCE).setBlendMode(Phaser.BlendModes.MULTIPLY); // teinte MULTIPLY fidèle au GDD

    if (ancien) {
      this.tweens.killTweensOf(ancien);
      if (instantane) ancien.destroy();
      else this.tweens.add({ targets: ancien, alpha: 0, duration: AMB_DUREE_FONDU, ease: 'Sine.InOut', onComplete: () => ancien.destroy() });
    }
    if (!instantane) this.tweens.add({ targets: this.calqueAmbiance, alpha: alphaCible, duration: AMB_DUREE_FONDU, ease: 'Sine.InOut' });

    // Marqueurs distinctifs (R-SKN-2a/b/c) : au moins un par phase, jamais le même.
    if (phase === 1) this._creerBrume(); else this._detruireBrume();
    if (phase === 3) this._creerBannieres(); else this._detruireBannieres();
  }

  _creerBrume() { // phase gauloise — bancs de brume dérivant lentement en bas de la Cité
    if (this.brume) return;
    this.brume = this.add.container(0, 0).setDepth(PROF_AMBIANCE + 2);
    // Polish 2026-12-17 (Phase 3, P1) : les bancs n'étaient pas masqués → le bord gauche du banc 1
    // (x 240) débordait de AIRE_CARTE (x0 = 280) sur le chrome d'interface (tache grise hors carte).
    // Même motif que le masque de la carte (_creerCite) : Graphics hors liste d'affichage + GeometryMask
    // en coordonnées écran — le rendu À L'INTÉRIEUR de l'aire est inchangé (direction artistique verrouillée).
    const formeMasqueBrume = this.make.graphics({ x: 0, y: 0, add: false });
    formeMasqueBrume.fillStyle(0xffffff, 1).fillRect(AIRE_CARTE.x0, AIRE_CARTE.y0, AIRE_CARTE.x1 - AIRE_CARTE.x0, AIRE_CARTE.y1 - AIRE_CARTE.y0);
    this.brume.setMask(formeMasqueBrume.createGeometryMask());
    const bancs = [
      { x: 430, y: 650, w: 380, h: 70, alpha: 0.10 },
      { x: 760, y: 690, w: 460, h: 60, alpha: 0.08 },
      { x: 1050, y: 640, w: 320, h: 54, alpha: 0.09 },
      { x: 620, y: 600, w: 260, h: 44, alpha: 0.06 },
    ];
    bancs.forEach((b, i) => {
      const g = this.add.graphics().fillStyle(0xdfe8ee, b.alpha).fillEllipse(b.x, b.y, b.w, b.h);
      this.brume.add(g);
      this.tweens.add({ targets: g, x: 46, duration: 9000 + i * 1300, yoyo: true, repeat: -1, ease: 'Sine.InOut' }); // dérive lente (non knob)
    });
  }

  _detruireBrume() { if (!this.brume) return; this.tweens.killTweensOf(this.brume.list); this.brume.destroy(); this.brume = null; }

  _creerBannieres() { // phase romaine — bannières légionnaires au-dessus du camp, léger balancement
    if (this.bannieres) return;
    const p = this._positionGrille(CAMP.r, CAMP.c);
    this.bannieres = [];
    [-34, 0, 34].forEach((dx, i) => {
      const hampe = this.add.graphics();
      hampe.lineStyle(2, 0x5a4324).lineBetween(0, 0, 0, -36); // hampe
      hampe.fillStyle(0xa83226).fillTriangle(1, -34, 1, -22, 17, -28); // guidon rouge
      const banniere = this.add.container(p.x + dx, p.y - 50).add(hampe)
        .setDepth(this._prof(CAMP.r, CAMP.c) + 9); // même strate que la fumée du camp
      this.carte.add(banniere);
      this.bannieres.push(banniere);
      this._objetsCite.push(banniere); // détruites au Rejouer avec le reste de la cité
      this.tweens.add({ targets: banniere, angle: { from: -3, to: 3 }, duration: 2400 + i * 400, yoyo: true, repeat: -1, ease: 'Sine.InOut' }); // pivot = pied de hampe
    });
    this._trierCarte();
  }

  _detruireBannieres() {
    if (!this.bannieres) return;
    for (const b of this.bannieres) { this.tweens.killTweensOf(b); if (b.active) b.destroy(); } // déjà détruites par un Rejouer → sans effet
    this.bannieres = null;
  }

  // ————— Abonnements au flux —————

  _abonnerFlux() {
    const e = this.emetteur;
    e.on('lettre', ({ lettre }) => this._ouvrirLettre(lettre));
    e.on('phaseDebut', ({ guidage }) => {
      this.fermerPanneau();
      this._majMenu();
      if (guidage) this._afficherGuidage();
    });
    e.on('quizOuvert', (vue) => { this._cacherGuidage(); this._ouvrirQuiz(vue); });
    e.on('quizQuestion', (vue) => this._ouvrirQuiz(vue)); // Q2 en place dans le même panneau (D-Q-3)
    e.on('quizFeedback', (retour) => this._majFeedback(retour));
    e.on('evenementOuvert', (vue) => { this._cacherGuidage(); this._ouvrirEvenement(vue); });
    e.on('construction', ({ id, N }) => {
      this.fermerPanneau();
      this._materialiserBatiment(id);
      this._majVillage(N); // le vieux village recule d'un élément (avenant B)
      this._animerJauge(N);
      this._majMenu();
      if (this.guidage && id === 'route') this.detruireGuidage(); // cible atteinte → guidage retiré
    });
    e.on('porteOuverte', ({ N }) => {
      this.fermerPanneau();
      this._majVillage(N);
      this._animerJauge(N);
      this._majMenu();
    });
    // v16 : la transition peut désormais suivre directement la résolution d'un intermède (pas de
    // « construction » entre les deux) — on ferme donc le panneau ici (no-op s'il n'y en a pas).
    e.on('transition', ({ vers }) => { this.fermerPanneau(); this._ouvrirTransition(vers); });
    e.on('beatFin', (vue) => this._ouvrirBeatFin(vue.texte)); // GDD #7 R-BEAT-3 — avant la bannière de victoire
    e.on('victoire', ({ nom }) => this._afficherVictoire(nom));
    e.on('resume', (donnees) => this._afficherResume(donnees));
    e.on('certificat', (donnees) => this._afficherCertificat(donnees)); // GDD #7 R-CER — overlay DOM
    e.on('rejouer', () => this._reinitialiserRendu());

    // Audio (GDD #8 R-A-2) : les 4 effets sont câblés sur les événements du flux, pas sur l'UI.
    brancherSurFlux(e);
  }

  // ————— Panneaux modaux (GDD #6 R-PAN) —————

  fermerPanneau() {
    if (this.guidage) this.guidage.setVisible(true); // retour au jeu : le guidage (s'il existe encore) réapparaît
    if (!this.panneau) return;
    const cible = this.panneau;
    this.panneau = null;
    this.panneauQuiz = null;
    this.feedbackTexte = null;
    this.feedbackExplication = null;
    this.tweens.add({ targets: cible, alpha: 0, duration: 250, onComplete: () => cible.destroy() }); // fondu sortie (R-PAN-9)
  }

  _ouvrirLettre(lettre) {
    // v19 (2026-12-17, directive enseignant) : portrait du légat en médaillon À CÔTÉ de son texte —
    // il s'adresse au joueur (« Gouverneur, l'empereur t'a confié… »). Texture absente (échec
    // gracieux du Preload, Pilier 2) → corps centré d'origine, sans médaillon.
    const largeur = 560;
    const diametre = 120;
    const medaillon = this._creerMedaillonLegat(diametre);
    const corpsTexte = texte(this, 0, 0, lettre, {
      taille: 17, couleur: COULEURS.encre,
      largeur: medaillon ? largeur - 48 - diametre - 18 : largeur - 48,
      align: medaillon ? 'left' : 'center',
    }).setOrigin(medaillon ? 0 : 0.5, 0.5);
    // v20 (directive enseignant) : la note « Pas de sauvegarde au T1 » est retirée du panneau —
    // marge basse resserrée en conséquence (210 → 190).
    const hauteur = Math.max(320, Math.max(corpsTexte.height, medaillon ? diametre : 0) + 190);

    this.panneau = this.add.container(PANNEAU_CX, PANNEAU_CY).setAlpha(0).setDepth(PROF_PANNEAU);
    this.panneau.add(panneauAntique(this, 0, 0, largeur, hauteur).graphics);

    const titre = texte(this, 0, -hauteur / 2 + 40, 'La lettre du légat', { taille: 22, police: POLICE_TITRE, couleur: COULEURS.titreEncre, gras: true }).setOrigin(0.5);
    const yCorps = -hauteur / 2 + 90 + corpsTexte.height / 2;
    corpsTexte.setY(yCorps);
    if (medaillon) {
      corpsTexte.setX(-largeur / 2 + 24 + diametre + 18); // corps calé à droite du médaillon
      medaillon.setPosition(-largeur / 2 + 24 + diametre / 2, yCorps);
    }
    const bouton = creerBouton(this, 0, hauteur / 2 - 56, 'Commencer', { onClick: () => this.flux.commencer() });

    this.panneau.add([titre, ...(medaillon ? [medaillon] : []), corpsTexte, bouton]);
    this.tweens.add({ targets: this.panneau, alpha: 1, duration: 250 }); // fondu entrée (R-PAN-9)
  }

  _ouvrirQuiz(vue) {
    this._renduPanneauQuestions({
      vue, meta: { enTete: vue.enTete, sousTitre: vue.sousTitre }, feedback: null,
    });
  }

  _ouvrirEvenement(vue) {
    // v14 : illustration de l'enseignant (EvenementN.png → bandeau evenement-N.jpg), indexée par
    // l'id d'événement (E1..E6) ; texture absente → la fenêtre s'affiche sans image (Pilier 2).
    const numero = String(vue.contexte?.id ?? '').replace(/^E/, '');
    this._renduPanneauQuestions({
      vue, meta: { enTete: vue.titre, bandeau: vue.bandeau, image: `evenement-${numero}` }, feedback: null,
    });
  }

  _majFeedback(retour) {
    if (!this.panneau || !this.panneauQuiz) return;

    // v14 : sur les fenêtres illustrées, l'explication après échec ne tient pas sous le bandeau
    // image → on re-rend le panneau SANS image (layout d'origine, bord haut fixe) puis le feedback
    // est réappliqué dessus. L'élève relit question + options ; l'image revient au prochain essai.
    if (retour.explication && this.panneauQuiz.groupeImage) {
      const { vue, meta } = this.panneauQuiz;
      const hauteurAvant = this.panneauQuiz.hauteur;
      this._renduPanneauQuestions({ vue, meta: { ...meta, image: null } });
      // Le re-rendu recentre le panneau sur PANNEAU_CY ; on ré-ancre SON bord haut à celui du
      // panneau illustré d'origine, pour que l'agrandissement F-UI-2 (bord haut fixe, extension
      // vers le bas) reste dans la zone Cité quelle que soit la longueur de l'explication.
      this.panneau.y = PANNEAU_CY - hauteurAvant / 2 + this.panneauQuiz.hauteur / 2;
    }
    const rendu = this.panneauQuiz;

    // États des options depuis le moteur (réfutées ✗ désactivées ; succès → bonne option surlignée).
    const vue = this.flux.quiz.vue();
    rendu.lignes.forEach((ligne, index) => {
      const option = vue.options[index];
      let etatOption = 'refutee';
      if (option.active) etatOption = 'active';
      else if (retour.type === 'succes' && retour.indexCorrect === index) etatOption = 'correcte';
      ligne.appliquer(etatOption);
    });

    if (this.feedbackTexte) this.feedbackTexte.destroy();
    if (this.feedbackExplication) this.feedbackExplication.destroy();
    const couleur = retour.type === 'succes' ? COULEURS.succesEncre : COULEURS.erreurEncre;
    this.feedbackTexte = texte(this, 0, rendu.yFeedback, retour.message, { taille: 16, couleur, gras: true });
    this.panneau.add(this.feedbackTexte);

    if (retour.explication) { // explication affichée uniquement après un échec (R-PAN-7)
      const explication = texte(this, -rendu.largeur / 2 + 24, rendu.yFeedback + 26, retour.explication, {
        taille: 15, couleur: COULEURS.encreSecondaire, largeur: rendu.largeur - 48, align: 'left',
      }).setOrigin(0, 0);
      this.panneau.add(explication);
      this.feedbackExplication = explication;

      // Le contenu dépasse la zone → le panneau s'agrandit VERS LE BAS (bord haut fixe, aucun vide
      // au-dessus du titre ; garde-fou F-UI-2). Décalage du fond = Δ/2 pour garder le bord haut en place.
      const h0 = rendu.hauteurInitiale; // hauteur d'avant agrandissement — layout du contenu calé dessus
      const basNecessaire = Math.max(h0, explication.y + explication.height + 16 + h0 / 2);
      if (basNecessaire > rendu.hauteur) {
        const nouveau = Math.min(640, Math.max(h0, basNecessaire)); // max zone Cité (jamais sous h0 : v14, bandeaux d'images)
        rendu.tablette.redessiner(rendu.largeur, nouveau); // tablette parchemin complète (double bordure + ornements)
        rendu.tablette.graphics.y = (nouveau - h0) / 2; // le fond descend → seul le bas s'étend
        rendu.hauteur = nouveau;
      }
    }
  }

  _renduPanneauQuestions({ vue, meta }) {
    if (this.panneau) this.panneau.destroy(); // remplacement du contenu en place (R-PAN-2)
    this.feedbackTexte = null;
    this.feedbackExplication = null;
    this.panneau = this.add.container(PANNEAU_CX, PANNEAU_CY).setDepth(PROF_PANNEAU);

    const largeur = 560;
    const HAUTEUR_LIGNE = 52;
    const ESPACEMENT = 10;
    const MARGE = 24;
    const rendu = { vue, meta }; // v14 : vue + meta conservées pour le re-rendu sans image (feedback)

    // Mesures avant rendu pour dimensionner le panneau.
    const questionTexte = texte(this, 0, 0, vue.question, { taille: 17, couleur: COULEURS.encre, largeur: largeur - 48 }).setOrigin(0.5);
    const bandeauTexte = meta.bandeau
      ? texte(this, 0, 0, meta.bandeau, { taille: 15, couleur: COULEURS.encreSecondaire, largeur: largeur - 64 }).setOrigin(0.5)
      : null;

    let hauteur = MARGE + 34; // titre
    if (meta.sousTitre) hauteur += 26;
    const illustration = meta.image && this.textures.exists(meta.image) ? meta.image : null;
    const LARG_IMG = largeur - 48; // 512 : marge 24 de chaque côté
    const HAUT_IMG = Math.round((LARG_IMG * 280) / 1024); // 140 : ratio du bandeau source
    if (illustration) hauteur += HAUT_IMG + 16;
    if (bandeauTexte) hauteur += bandeauTexte.height + 28;
    hauteur += questionTexte.height + 18;
    const yOptionsRelatif = hauteur;
    hauteur += vue.options.length * HAUTEUR_LIGNE + (vue.options.length - 1) * ESPACEMENT + MARGE;

    const tablette = panneauAntique(this, 0, 0, largeur, hauteur);
    this.panneau.add(tablette.graphics);

    let y = -hauteur / 2 + MARGE;
    const titre = texte(this, 0, y + 14, meta.enTete, { taille: 22, police: POLICE_TITRE, couleur: COULEURS.titreEncre, gras: true }).setOrigin(0.5);
    this.panneau.add(titre);
    y += 34;

    if (meta.sousTitre) {
      const sousTitre = texte(this, 0, y + 6, meta.sousTitre, { taille: 13, couleur: COULEURS.encreSecondaire }).setOrigin(0.5);
      this.panneau.add(sousTitre);
      y += 26;
    }

    if (illustration) { // v14 : bandeau illustré de l'événement, encadré bronze + liseré doré (réf. enseignant)
      const cadre = this.add.graphics();
      cadre.fillStyle(COULEURS.bronze, 1).fillRect(-LARG_IMG / 2 - 4, y - 4, LARG_IMG + 8, HAUT_IMG + 8);
      cadre.lineStyle(2, COULEURS.dorure, 1).strokeRect(-LARG_IMG / 2 - 4, y - 4, LARG_IMG + 8, HAUT_IMG + 8);
      const img = this.add.image(0, y + HAUT_IMG / 2, illustration).setDisplaySize(LARG_IMG, HAUT_IMG);
      this.panneau.add([cadre, img]);
      rendu.groupeImage = { cadre, image: img, hautImage: HAUT_IMG + 16 };
      y += HAUT_IMG + 16;
    }

    if (bandeauTexte) { // bandeau : inset parchemin fané + liseré doré à gauche (R-PAN-8 + passe antique)
      const hBandeau = bandeauTexte.height + 20;
      const inset = this.add.graphics();
      inset.fillStyle(COULEURS.parcheminPasse, 0.5).fillRoundedRect(-largeur / 2 + 24, y, largeur - 48, hBandeau, 6);
      inset.fillStyle(COULEURS.dorure, 1).fillRect(-largeur / 2 + 24, y, 3, hBandeau);
      this.panneau.add([inset, bandeauTexte.setY(y + hBandeau / 2)]);
      y += hBandeau + 18;
    }

    this.panneau.add(questionTexte.setY(y + questionTexte.height / 2));
    y = -hauteur / 2 + yOptionsRelatif;

    const lignes = [];
    vue.options.forEach((option, index) => {
      const ligne = this._creerLigneOption(index, option.texte, -largeur / 2 + MARGE, y, largeur - 48);
      this.panneau.add(ligne.conteneur);
      lignes.push(ligne);
      y += HAUTEUR_LIGNE + ESPACEMENT;
    });

    const yFeedback = y - ESPACEMENT + 14;
    Object.assign(rendu, { tablette, largeur, hauteur, hauteurInitiale: hauteur, lignes, yFeedback });
    this.panneauQuiz = rendu;
  }

  _creerLigneOption(index, texteOption, x, y, largeur) {
    const conteneur = this.add.container(x + largeur / 2, y + 26);
    const fond = this.add.graphics();
    const etiquette = texte(this, -largeur / 2 + 14, 0, texteOption, {
      taille: 15, couleur: COULEURS.encre, largeur: largeur - 28, align: 'left',
    }).setOrigin(0, 0.5);
    const zone = this.add.zone(0, 0, largeur, 52).setInteractive({ useHandCursor: true });
    conteneur.add([fond, etiquette, zone]);

    const appliquer = (etat) => {
      fond.clear();
      if (etat === 'active') { // carte parchemin clair en relief sur la tablette
        fond.fillStyle(COULEURS.parcheminClair).fillRoundedRect(-largeur / 2, -26, largeur, 52, 8);
        fond.lineStyle(2, COULEURS.bronze).strokeRoundedRect(-largeur / 2, -26, largeur, 52, 8);
        etiquette.setColor(COULEURS.encre);
      } else if (etat === 'correcte') { // succès → bonne option surlignée en vert laurier (R-PAN-7)
        fond.fillStyle(COULEURS.parcheminVert).fillRoundedRect(-largeur / 2, -26, largeur, 52, 8);
        fond.lineStyle(3, COULEURS.laurier).strokeRoundedRect(-largeur / 2, -26, largeur, 52, 8);
        etiquette.setColor(COULEURS.encre);
      } else { // réfutée : parchemin fané + texte éteint (D-Q-2)
        fond.fillStyle(COULEURS.parcheminPasse, 0.45).fillRoundedRect(-largeur / 2, -26, largeur, 52, 8);
        etiquette.setColor(COULEURS.encreDesactivee);
      }
    };
    appliquer('active');

    zone.on('pointerdown', () => this.flux.clicOption(index)); // le flux ignore les options réfutées (EC6)
    return { conteneur, appliquer };
  }

  _ouvrirTransition(vers) {
    const largeur = 520;
    // GDD #7 R-BEAT-2 : le beat de fin de phase N est intégré au panneau de transition.
    // N = phase quittée (flux.phaseCourante pas encore incrémenté) ; texte JSON tel quel, italique.
    const beat = this.contenu.beats_narratifs.find((b) => b.phase === this.flux.phaseCourante);
    // v19 (directive enseignant) : le beat s'adresse au gouverneur (« ta cité… ») → médaillon du
    // légat à côté du texte quand le beat est présent. Texture absente → beat centré d'origine.
    const medaillon = beat ? this._creerMedaillonLegat(100) : null;
    const beatTexte = beat
      ? texte(this, 0, 0, beat.texte, {
          taille: 16, couleur: COULEURS.encreSecondaire,
          largeur: medaillon ? largeur - 48 - 100 - 16 : largeur - 72,
          align: medaillon ? 'left' : 'center',
        }).setOrigin(medaillon ? 0 : 0.5, 0.5).setFontStyle('italic')
      : null;

    const hauteur = 340 + (beatTexte ? Math.max(beatTexte.height, medaillon ? 100 : 0) + 30 : 0); // layout d'origine conservé si pas de beat
    this.panneau = this.add.container(PANNEAU_CX, PANNEAU_CY).setAlpha(0).setDepth(PROF_PANNEAU);
    this.panneau.add(panneauAntique(this, 0, 0, largeur, hauteur).graphics);

    const titrePhase = this.contenu.parametres.titres_phases[vers - 1];
    const titre = texte(this, 0, -hauteur / 2 + 44, `Phase ${vers} — ${titrePhase}`, { taille: 22, police: POLICE_TITRE, couleur: COULEURS.titreEncre, gras: true }).setOrigin(0.5);

    let y = -hauteur / 2 + 96;
    if (beatTexte) {
      const hBloc = Math.max(beatTexte.height, medaillon ? 100 : 0); // le médaillon cale la hauteur du bloc
      beatTexte.setY(y + hBloc / 2);
      if (medaillon) {
        beatTexte.setX(-largeur / 2 + 24 + 100 + 16);
        medaillon.setPosition(-largeur / 2 + 24 + 50, y + hBloc / 2);
      }
      y += hBloc + 30;
    }

    const listeTitre = texte(this, 0, y, 'Nouveaux bâtiments :', { taille: 15, couleur: COULEURS.encreSecondaire }).setOrigin(0.5);
    const noms = this.contenu.infrastructures.filter((i) => i.phase === vers).map((i) => `• ${i.nom}`).join('\n');
    const liste = texte(this, -largeur / 2 + 120, y + 62, noms, { taille: 17, couleur: COULEURS.encre, align: 'left' });

    // R-SKN-3 : le fondu d'ambiance démarre au clic « Continuer », simultané à la mise à jour de la cité.
    const bouton = creerBouton(this, 0, hauteur / 2 - 56, 'Continuer', { onClick: () => { this._appliquerAmbiance(vers); this.flux.continuerTransition(); } });

    this.panneau.add([titre, ...(medaillon ? [medaillon] : []), ...(beatTexte ? [beatTexte] : []), listeTitre, liste, bouton]);
    this.tweens.add({ targets: this.panneau, alpha: 1, duration: 250 });
  }

  _afficherGuidage() { // panneau « Commence par la route » (GDD #6 R-PAN-6) — tablette parchemin compacte
    if (this.guidage) return;
    const largeur = 360;
    const hauteur = 140;
    this.guidage = this.add.container(304 + largeur / 2, 556 + hauteur / 2).setDepth(PROF_GUIDAGE); // F-UI-5 : coin bas-gauche de la Cité
    const fond = panneauAntique(this, 0, 0, largeur, hauteur).graphics;

    const titre = texte(this, 0, -hauteur / 2 + 30, 'Conseil du légat', { taille: 15, police: POLICE_TITRE, couleur: COULEURS.titreEncre, gras: true }).setOrigin(0.5);
    const corps = texte(this, 0, 4, 'Commence par la route.', { taille: 15, couleur: COULEURS.encre, largeur: largeur - 60 }).setOrigin(0.5);

    const croix = texte(this, largeur / 2 - 20, -hauteur / 2 + 18, '×', { taille: 22, couleur: COULEURS.encreSecondaire }).setOrigin(0.5);
    const zoneCroix = this.add.zone(largeur / 2 - 20, -hauteur / 2 + 18, 36, 36).setInteractive({ useHandCursor: true });
    zoneCroix.on('pointerdown', () => this.detruireGuidage()); // ferme sans effet sur l'état (R-PAN-6)

    this.guidage.add([fond, titre, corps, croix, zoneCroix]);
  }

  detruireGuidage() { if (this.guidage) { this.guidage.destroy(); this.guidage = null; } }
  _cacherGuidage() { if (this.guidage) this.guidage.setVisible(false); } // jamais sous un panneau modal

  _materialiserBatiment(id) { // fondu/pop < 3 s après le quiz (Pilier 3)
    const [r, c] = TABLE_EMPLACEMENTS[infrastructureParId(this.contenu, id).emplacement];
    const p = this._positionGrille(r, c);

    const site = this.sites.get(id); // le site laisse place au bâtiment
    if (site) {
      this.sites.delete(id);
      this.tweens.add({ targets: site, alpha: 0, duration: 200, onComplete: () => site.destroy() });
    }

    // Itération carte du 2026-11-28 : la voie romaine et l'aqueduc sont des ouvrages de CAMPAGNE —
    // pas d'image principale sur une tuile ; leur corridor (segments + borne/tête) EST le bâtiment.
    const estOuvrage = id === 'route' || id === 'aqueduc';

    // Itération playtest 2026-11-28 : monument agrandi « multi-tuiles » ('g-<id>') quand il existe ;
    // l'original 'b-<id>' reste utilisé tel quel (icônes du menu). ANCRE_ISO contient l'ancre recalculée.
    const cibles = [];
    if (!estOuvrage) {
      const cleArt = this.textures.exists(`g-${id}`) ? `g-${id}` : `b-${id}`;
      const img = this._imageIso(p.x, p.y, cleArt, (r + c) * 10 + 6).setScale(0.5).setAlpha(0);
      this.batiments.set(id, img);
      this._objetsCite.push(img); // remis à zéro au Rejouer avec le reste de la cité
      cibles.push(img);
    }

    // Extensions : la voie pavée et l'aqueduc traversent la campagne pour rejoindre le village.
    if (id === 'route') {
      for (const s of SEGMENTS_ROUTE) cibles.push(this._poserExtension(s.r, s.c, 'r-segment', 4));
      cibles.push(this._poserExtension(BORNE_ROUTE.r, BORNE_ROUTE.c, 'v-borne', 7));
      this._animerMarchands(); // Phase C : la voie vivante — marchands en aller-retour
    } else if (id === 'aqueduc') {
      for (const s of SEGMENTS_AQUEDUC) cibles.push(this._poserExtension(s.r, s.c, 'a-segment', 6));
      cibles.push(this._poserExtension(TETE_AQUEDUC.r, TETE_AQUEDUC.c, 'a-tete', 7));
    }

    // Conduites secondaires (2026-12-07, annotation enseignant) : chenaux de pierre qui relient
    // VISUELLEMENT l'aqueduc aux bâtiments qui boivent dedans (« ces infrastructures sont liées »).
    // Posés avec le bâtiment VISÉ (ordre des jalons du JSON : aqueduc 3ᵉ, toujours déjà construit).
    // Mêmes conventions que les extensions : pop 0.7 → 1, profondeur +6 (au sol, sous les monuments).
    for (const k of CONDUITES.filter((cn) => cn.vers === id)) {
      for (const t of k.tuiles) cibles.push(this._poserExtension(t.r, t.c, 'a-conduite', 6));
    }

    // S2-T2 « vie sur la carte » (2026-12-03) : l'eau scintille une fois l'ouvrage posé —
    // aqueduc (chenal de chaque segment) et thermes (bassin devant la porte).
    if (id === 'aqueduc') {
      for (const [i, s] of SEGMENTS_AQUEDUC.entries()) {
        const pe = this._positionGrille(s.r, s.c);
        this._animerEau(pe.x, pe.y, 'a-eau', Math.round(s.r + s.c) * 10 + 7, i); // +7 : au-dessus du segment (+6), sous les maisons (+16)
      }
    } else if (id === 'thermes') {
      // v9 : le bassin dessiné dans le sprite est à l'unité (46,95), PAS à l'ancre du bâtiment
      // (75,92) — le calque d'eau est décalé de (bassin − ancre) × MULTI_TUILES pour recouvrir
      // pile le bassin ; avant v9 il scintillait sur l'herbe à côté du portique.
      this._animerEau(p.x - 58, p.y + 6, 'v-eau-bassin', (r + c) * 10 + 7, 0, MULTI_TUILES.thermes);
    }

    // Reflet scintillant des conduites secondaires (calque +7, comme l'eau des segments d'aqueduc).
    for (const k of CONDUITES.filter((cn) => cn.vers === id)) {
      for (const t of k.tuiles) {
        const pc = this._positionGrille(t.r, t.c);
        this._animerEau(pc.x, pc.y, 'a-eau-conduite', (t.r + t.c) * 10 + 7, 0);
      }
    }

    this.tweens.add({ targets: cibles, scale: 1, alpha: 1, duration: 400, ease: 'Back.Out' });
  }

  _animerEau(x, y, cle, prof, index, echelle = 1) { // calque lumineux posé sur l'eau ; scintillement lent en boucle (S2-T2)
    const eau = this._imageIso(x, y, cle, prof).setScale(echelle).setAlpha(0);
    this._objetsCite.push(eau); // détruit au Rejouer ; le tween se retire automatiquement avec sa cible
    this.tweens.add({ targets: eau, alpha: 0.45, delay: 560 + index * 90, duration: 320 }); // apparaît après le pop du bâtiment
    this.tweens.add({ targets: eau, alpha: { from: 0.3, to: 0.7 }, delay: 900 + index * 180, duration: 1500 + index * 240, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    return eau;
  }

  _poserExtension(r, c, cle, couche) { // décor lié à un bâtiment (détruit au Rejouer via _objetsCite)
    const p = this._positionGrille(r, c);
    const img = this._imageIso(p.x, p.y, cle, Math.round(r + c) * 10 + couche).setScale(0.7).setAlpha(0);
    this._objetsCite.push(img);
    return img;
  }

  // ————— Phase C du rework « Pharaon » (2026-12-06) : marchands sur la voie romaine —————
  // Aller-retour linéaire le long de la voie (données MARCHANDS, déterministes). Le tween porte
  // une propriété personnalisée `u` (0 = cDebut, 1 = cFin) SUR l'image elle-même : killTweensOf
  // au Rejouer les nettoie donc avec le reste de la cité. Profondeur : rang entier arrondi
  // (r+c)×10 + COUCHE_HABITANT — re-tri du conteneur UNIQUEMENT quand le rang change (pas à
  // chaque frame). Pas de flipX : l'ombre directionnelle est cuite dans le sprite.
  _animerMarchands() {
    if (this.marchandsActifs) return; // la voie ne se construit qu'une fois → pas de doublons
    this.marchandsActifs = true;
    for (const [i, m] of MARCHANDS.entries()) {
      const u0 = i % 2; // marchands impairs : départ à l'autre bout de la voie (décalage naturel)
      const c0 = u0 ? m.cFin : m.cDebut;
      const p0 = this._positionGrille(m.r, c0);
      const img = this._imageIso(p0.x, p0.y, `m-marchand-${u0 ? 'b' : 'a'}`, this._prof(m.r, c0) + COUCHE_HABITANT);
      img.setTint([0xffffff, 0xf7ecd7, 0xefe6d6, 0xfbe8d0][i % 4]); // teintes déterministes comme les insula
      img.u = u0;
      img.setAlpha(0); // apparaît en même temps que son départ en marche (pas d'attente figée visible)
      this.tweens.add({ targets: img, alpha: 1, duration: 350, delay: m.decalage });
      this._objetsCite.push(img);
      let dernierRang = Math.round(m.r + c0);
      this.tweens.add({
        targets: img, u: 1 - u0, duration: m.duree, yoyo: true, repeat: -1,
        repeatDelay: 700 + i * 1100, delay: m.decalage, ease: 'Linear', // allure de marche constante
        onUpdate: () => {
          const c = m.cDebut + (m.cFin - m.cDebut) * img.u;
          const p = this._positionGrille(m.r, c);
          const rang = Math.round(m.r + c);
          if (rang !== dernierRang) { // re-tri seulement au franchissement d'une tuile
            img.setDepth(rang * 10 + COUCHE_HABITANT);
            dernierRang = rang;
            this._trierCarte();
          }
          // Petit bob de marche lié à la distance parcourue (~1 pas par demi-tuile)
          img.x = p.x;
          img.y = p.y - Math.abs(Math.sin(c * Math.PI * 2)) * 1.6;
        },
      });
    }
  }

  // ————— Beat final (GDD #7 R-BEAT-3) —————

  _ouvrirBeatFin(texteBeat) { // beat final AVANT la bannière de victoire ; cité visible derrière le panneau.
    this.fermerPanneau();
    this.detruireGuidage();
    this.menu.setVisible(false);

    // v19 (directive enseignant) : le beat final est la voix du légat qui s'adresse au joueur →
    // médaillon à côté du texte (même traitement que la lettre d'ouverture).
    const largeur = 560;
    const diametre = 120;
    const medaillon = this._creerMedaillonLegat(diametre);
    const corpsTexte = texte(this, 0, 0, texteBeat, {
      taille: 17, couleur: COULEURS.encre,
      largeur: medaillon ? largeur - 48 - diametre - 18 : largeur - 48,
      align: medaillon ? 'left' : 'center',
    }).setOrigin(medaillon ? 0 : 0.5, 0.5).setFontStyle('italic'); // texte JSON tel quel (R-BEAT-3)
    const hauteur = Math.max(320, Math.max(corpsTexte.height, medaillon ? diametre : 0) + 210);

    this.panneau = this.add.container(PANNEAU_CX, PANNEAU_CY).setAlpha(0).setDepth(PROF_PANNEAU);
    this.panneau.add(panneauAntique(this, 0, 0, largeur, hauteur).graphics);

    const titre = texte(this, 0, -hauteur / 2 + 40, 'Le légat', { taille: 22, police: POLICE_TITRE, couleur: COULEURS.titreEncre, gras: true }).setOrigin(0.5); // interface (jamais en JSON)
    const yCorps = -hauteur / 2 + 96 + corpsTexte.height / 2;
    corpsTexte.setY(yCorps);
    if (medaillon) {
      corpsTexte.setX(-largeur / 2 + 24 + diametre + 18);
      medaillon.setPosition(-largeur / 2 + 24 + diametre / 2, yCorps);
    }

    const bouton = creerBouton(this, 0, hauteur / 2 - 56, 'Continuer', { onClick: () => this.flux.continuerBeatFinal() }); // seule sortie (R-BEAT-3)
    this.panneau.add([titre, ...(medaillon ? [medaillon] : []), corpsTexte, bouton]);

    this.tweens.add({ targets: this.panneau, alpha: 1, duration: 250 });
  }

  // ————— Victoire → résumé (GDD #6 R-PS-3/R-PS-4) —————

  _afficherVictoire(nom) {
    this.fermerPanneau();
    this.detruireGuidage();
    this.menu.setVisible(false); // menu masqué, HUD visible (R-PS-3)

    // Itération du 2026-11-29 (retour enseignant) : la victoire laisse voir la CITÉ ENTIÈRE —
    // bandeau compact en haut de l'écran + voile léger, au lieu d'une carte centrale qui cachait la ville.
    const voile = this.add.graphics().fillStyle(COULEURS.fondGlobal, 0.18).fillRect(0, 0, 1280, 720).setDepth(900);
    const carte = this.add.container(640, 96).setAlpha(0).setDepth(PROF_PANNEAU);
    carte.add(panneauAntique(this, 0, 0, 600, 116).graphics);

    const titre = texte(this, -90, -24, 'Ta cité est romanisée !', { taille: 27, police: POLICE_TITRE, couleur: COULEURS.titreEncre, gras: true }).setOrigin(0.5);
    const sousTitre = texte(this, -90, 16, `Bien joué, gouverneur ${nom}`, { taille: 16, couleur: COULEURS.encreSecondaire }).setOrigin(0.5);
    const bouton = creerBouton(this, 200, 0, 'Voir mon bilan', { onClick: () => this.flux.voirBilan() });

    carte.add([titre, sousTitre, bouton]);
    this.tweens.add({ targets: carte, alpha: 1, duration: 250 });
    this.carteVictoire = { voile, carte };
  }

  _afficherResume(donnees) {
    if (this.carteVictoire) {
      this.carteVictoire.voile.destroy();
      this.carteVictoire.carte.destroy();
      this.carteVictoire = null;
    }
    // GDD #8 R-P-1/R-P-4 : lecture AVANT écriture → la campagne en cours n'apparaît pas dans sa
    // propre liste ; une seule écriture par campagne terminée (le retour du certificat redéclenche 'resume').
    if (!this._historiquePartie) {
      this._historiquePartie = lignesHistorique(); // instantané des parties PRÉCÉDENTES (≤ 3, R-P-4)
      enregistrerPartie({ nom: this.flux.nom, foyer: this.flux.foyer, x: donnees.X, erreurs: donnees.totalErreurs });
    }
    const conteneur = document.getElementById('overlay-resume');
    construireResume(conteneur, { ...donnees, historique: this._historiquePartie }, {
      onRejouer: () => { conteneur.classList.add('cache'); this.flux.rejouer(); }, // R13 : nom/foyer conservés en mémoire
      onCertificat: () => { conteneur.classList.add('cache'); this.flux.ouvrirCertificat(); }, // GDD #7 R-CER-1
    });
    conteneur.classList.remove('cache');
  }

  _afficherCertificat(donnees) { // GDD #7 R-CER — overlay DOM : champs modifiables + aperçu en direct + impression native.
    const conteneur = document.getElementById('overlay-certificat');
    construireCertificat(conteneur, {
      contenu: this.contenu, nom: donnees.nom, foyer: donnees.foyer, releves: donnees.releves, // valeurs de la session pré-remplies (R-CER-3) + détail par question (avenant C GDD #7)
      onRetour: () => { conteneur.classList.add('cache'); this.flux.revenirAuResume(); }, // retour au bilan possible (R-CER-1)
      onRejouer: () => { conteneur.classList.add('cache'); this.flux.rejouer(); }, // Rejouer aussi depuis le certificat
    });
    conteneur.classList.remove('cache');
  }

  _reinitialiserRendu() { // Rejouer (GDD #2 R13) — cité, village, menu et jauge remis à zéro.
    this._historiquePartie = null; // GDD #8 R-P-1 : la prochaine campagne terminée aura droit à sa propre écriture.
    for (const objet of this._objetsCite) {
      this.tweens.killTweensOf(objet);
      if (objet.active) objet.destroy(); // destroy() sur un objet déjà détruit est sans effet
    }
    this._creerCite(); // village gaulois + sites recréés à l'identique
    this.marchandsActifs = false; // Phase C : les marchands sont détruits avec _objetsCite — la voie reverra les siens
    this._appliquerAmbiance(1, true); // ambiance phase 1 instantanée (GDD #7) — bannières déjà détruites avec _objetsCite
    this.zoomNiveau = 1; // R-ZOOM : Rejouer ramène la vue ajustée centrée (comme en début de partie)
    this.carte.setScale(K_CARTE).setPosition(CARTE_CX, CARTE_CY);

    for (const carte of this.cartes.values()) carte.dernierEtat = null; // force le redessin complet
    this._majMenu();

    this.jaugeRemplissage.setScale(0.001, 1).setFillStyle(COULEURS.survolJauge); // Rectangle : setFillStyle (pas Graphics.setFillColor)
    this.jaugeValeur.setText('0/12').setAlpha(1);
    this.menu.setVisible(true);
    this.detruireGuidage(); // le guidage re-apparaît au « Commencer » (EC12)
  }

  // ————— Nomination DOM (GDD #6 D-6-1 : la saisie reste en DOM) —————

  _brancherNominationDom() {
    const overlay = document.getElementById('overlay-nomination');
    const champNom = document.getElementById('champ-nom');
    const selecteurFoyer = document.getElementById('champ-foyer');
    const erreur = document.getElementById('err-nomination');

    const optionVide = document.createElement('option');
    optionVide.value = '';
    optionVide.textContent = 'Choisis ton foyer';
    selecteurFoyer.appendChild(optionVide);
    for (const foyer of this.contenu.parametres.foyers) {
      const option = document.createElement('option');
      option.value = foyer;
      option.textContent = foyer;
      selecteurFoyer.appendChild(option);
    }

    const soumettre = () => {
      const message = this.flux.validerNomination(champNom.value, selecteurFoyer.value);
      if (message) { erreur.textContent = message; return; } // l'overlay reste ouvert (R-PS-2)
      overlay.classList.add('cache');
    };
    document.getElementById('btn-nommer').addEventListener('click', soumettre);
    champNom.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') soumettre(); });

    overlay.classList.remove('cache'); // seul endroit qui révèle l'overlay de nomination (créé caché dans index.html)
  }
}
