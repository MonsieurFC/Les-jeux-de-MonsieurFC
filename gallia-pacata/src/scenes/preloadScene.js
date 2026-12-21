// Scène de préchargement — génère les textures procédurales (art placeholder T1, GDD #3).
// Pas d'images externes : tout est dessiné en canvas puis converti en textures.
// Art isométrique + village gaulois : module partagé src/ui/artIso.js (rendu par le prototype
// « aperçu visuels » 2026-11-25, approuvé par l'enseignant ; avenant B au GDD #3, 2026-11-26).
// Exception v13 (2026-12-09, demande enseignant) : la médaille impériale fournie par l'enseignant
// (assets/Empereur.png) — réduite en vignette 256 px par tools/capture/generer-vignette-emperer.mjs.
// Exception v14 (2026-12-16, demande enseignant) : 6 illustrations d'événement (assets/EvenementN.png)
// réduites en bandeaux 1024×280 JPEG par tools/capture/generer-bandeaux-evenements.mjs.
// Exception v19 (2026-12-17, directive enseignant) : portrait du légat (assets/Legat.png) réduit en
// vignette 256 px par tools/capture/generer-vignette-legat.mjs — médaillon à côté de ses textes.

import { initArtIso } from '../ui/artIso.js';

export class PreloadScene extends Phaser.Scene {
  constructor() { super('Preload'); }

  create() {
    initArtIso(this.textures); // tuiles, sites, 9 bâtiments iso, huttes/insulae, végétation, habitants
    // Images fournies par l'enseignant (médaille v13 + bandeaux d'événements v14) : chargées avant
    // CityMap, mais échec GRACIEUX (Pilier 2, zéro blocage) — image absente ou corrompue → la cité
    // démarre sans l'image (le médaillon et les bandeaux d'événement sont optionnels à l'affichage).
    let restants = 8; // empereur + légat + 6 illustrations d'événement
    const charger = (cle, src) => {
      const img = new Image();
      const fini = (ok) => {
        if (ok) this.textures.addImage(cle, img);
        restants -= 1;
        if (restants === 0) this.scene.start('CityMap');
      };
      img.onload = () => fini(true);
      img.onerror = () => fini(false);
      img.src = src;
    };
    charger('empereur', 'assets/images/empereur-vignette.png');
    charger('legat', 'assets/images/legat-vignette.png');
    for (let n = 1; n <= 6; n += 1) charger(`evenement-${n}`, `assets/images/evenement-${n}.jpg`);
  }
}
