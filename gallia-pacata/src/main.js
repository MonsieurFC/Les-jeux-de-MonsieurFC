// src/main.js — Bootstrap Gallia Pacata (T1).
// Séquence : contenu JSON chargé et validé (GDD #1) → Phaser (Preload → CityMap).
// R15 : aucun texte pédagogique en dur — tout le contenu vient du JSON (gelé, D-D).
import { chargerContenu } from './contenuLoader.js';
import { COULEURS } from './ui/theme.js';
import { demarrerAudioInterface, statsAudio, estMuet, jouerSfx } from './ui/son.js'; // GDD #8 #16 — audio WebAudio + bouton muet
import { PreloadScene } from './scenes/preloadScene.js';
import { CityMapScene } from './scenes/cityMapScene.js';

const $ = (id) => document.getElementById(id);

// Écran d'erreur de contenu (Acceptance B du GDD #1 : contenu invalide → jamais de jeu cassé).
function afficherErreur(erreurs) {
  $('overlay-chargement').classList.add('cache');
  const liste = $('err-liste');
  liste.innerHTML = '';
  for (const e of erreurs || ['Cause inconnue']) {
    const li = document.createElement('li');
    li.textContent = e;
    liste.appendChild(li);
  }
  $('overlay-erreur').classList.remove('cache');
}

chargerContenu().then((resultat) => {
  if (!resultat.ok) {
    afficherErreur(resultat.erreurs);
    return;
  }
  $('overlay-chargement').classList.add('cache');

  // Audio (GDD #8 #16) : bouton muet présent dès l'écran Nomination ; contexte WebAudio créé au premier geste.
  demarrerAudioInterface();
  window.__audio = { statsAudio, estMuet, jouerSfx }; // aide à la console QA (comme JEU) — jamais annoncé aux élèves

  // Aide à la console (débogage enseignant) : JEU.scene.getScene('CityMap').flux
  const jeu = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'jeu',
    width: 1280,
    height: 720,
    backgroundColor: '#' + COULEURS.fondGlobal.toString(16).padStart(6, '0'),
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: [PreloadScene, CityMapScene],
  });

  // Piège Phaser 3.90 : la clé `registry` de GameConfig est IGNORÉE (vérifié dans phaser.min.js).
  // Injection au registre JEU avant la première frame — les scènes démarrent au premier RAF.
  jeu.registry.set('contenu', resultat.data);

  // Bug réel corrigé (2026-11-28) : Phaser ne réécoute pas le redimensionnement de la fenêtre par
  // défaut → son rectangle du canvas en cache périt et les clics se décalent verticalement.
  const rafraichirEchelle = () => jeu.scale.refresh();
  window.addEventListener('resize', rafraichirEchelle);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', rafraichirEchelle);
  requestAnimationFrame(() => jeu.scale.refresh()); // filet : mise en place du layout au démarrage

  window.JEU = jeu; // Phaser.GAMES n'existe pas dans l'API publique de Phaser 3.90

  // Timbre de version (console F12) : permet de vérifier à distance quel build tourne dans un onglet.
  console.info("%cGallia Pacata — build 2026-12-21a (terrain : tranches de terre face par face — bâtons bruns corrigés ; plein écran : bouton à côté des zooms — directives enseignant ; couvre v13→v21)", 'color:#d4af37');

  // Raccourci de vérification visuelle (jamais annoncé aux élèves) : http://localhost:8080/?fin=1
  // affiche immédiatement la cité entièrement romanisée — pour valider le rendu sans rejouer 12 questions.
  if (new URLSearchParams(window.location.search).get('fin') === '1') {
    setTimeout(() => {
      const nom = document.getElementById('champ-nom');
      const selecteurFoyer = document.getElementById('champ-foyer');
      if (nom) nom.value = 'Démo';
      if (selecteurFoyer) { // premier foyer valide du menu déroulant (les options viennent du JSON)
        const valide = [...selecteurFoyer.options].find((o) => o.value);
        if (valide) selecteurFoyer.value = valide.value;
      }
      [...document.querySelectorAll('button')].find((b) => /nommer/i.test(b.textContent))?.click();
      setTimeout(() => {
        const s = jeu.scene.getScene('CityMap');
        if (!s || !s.flux) return;
        s.flux.commencer();
        s._majVillage(12); // saute les animations d'éclosion : rendu final immédiat
      }, 700);
    }, 400);
  }
});

$('btn-recharger').addEventListener('click', () => window.location.reload());
