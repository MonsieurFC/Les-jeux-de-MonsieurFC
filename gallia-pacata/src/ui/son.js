// src/ui/son.js — GDD #8 #16 Audio : synthèse WebAudio pure (aucun fichier, aucun CDN), bouton muet persistant.
// Règles implémentées : R-A-1 (durées courtes) · R-A-2 (4 effets, jamais punitif) · R-A-3 (autoplay-safe)
// · R-A-4 (bouton muet DOM, coupure immédiate) · R-A-5 (clé gp-muet-v1) · R-A-6 (volume maître 0,4)
// · R-A-7 (jamais de message audio). Zéro blocage : tout échec audio reste silencieux (Pilier 2).
// Avenant A (GDD #8) — musique d'ambiance générative par phase : voir src/ui/musique.js.

import {
  configurerBus, demarrerMusique, changerPhaseMusique,
  reinitialiserMusique, emonterMusique, statsMusique,
} from './musique.js';

export const CLE_MUET = 'gp-muet-v1'; // R-A-5 — seule valeur « muet » reconnue : '1'
export const VOLUME_MAITRE = 0.4;     // R-A-6 — knob de tuning GDD #8 (0,2-0,6)

// Budgets nominaux par effet (R-A-1 : ≤ 0,4 s ; victoire ≤ 1,2 s) — vérifiés mécaniquement en test Node.
export const DUREES = { construire: 0.4, bon: 0.25, erreur: 0.35, victoire: 1.1 };

let ctx = null;         // AudioContext créé au premier geste utilisateur (R-A-3)
let gainMaitre = null;  // volume maître — le muet passe par là (R-A-4 : coupure < 16 ms)
let boutonDom = null;
const stats = { effets: 0, ignoresAvantGeste: 0, demandesParEffet: {} }; // instrumentation de vérification (QA)

// ————— Préférence muet (R-A-5, tolérance panne silencieuse comme R-P-8) —————

export function normaliserEtatMuet(valeurBrute) {
  return valeurBrute === '1'; // tout le reste (null, '', corrompu) → son activé par défaut
}

function lireValeurMuet() {
  try { return localStorage.getItem(CLE_MUET); } catch { return null; } // mode privé → défaut : son activé
}

let muet = normaliserEtatMuet(lireValeurMuet());

export function estMuet() { return muet; }

export function basculerMuet() {
  muet = !muet;
  try { localStorage.setItem(CLE_MUET, muet ? '1' : '0'); } catch { /* mode privé : non mémorisé, silencieux */ }
  if (gainMaitre) gainMaitre.gain.value = muet ? 0 : VOLUME_MAITRE; // coupure immédiate (R-A-4)
  if (!muet) demarrerMusique(); // démuté : si la musique n'avait pas pu démarrer, elle démarre ici
  majBouton();
}

// ————— Contexte audio (R-A-3 : jamais avant un geste utilisateur) —————

// Bus partagé avec le moteur de musique (musique.js ne connait PAS son.js — import à sens unique).
export function obtenirBusAudio() { return ctx ? { ctx, gainMaitre } : null; }

function initialiserContexte() {
  if (ctx) return;
  try {
    const Fabrique = window.AudioContext || window.webkitAudioContext;
    if (!Fabrique) return; // navigateur sans WebAudio → jeu muet, aucun message (R-A-7)
    ctx = new Fabrique();
    gainMaitre = ctx.createGain();
    gainMaitre.gain.value = muet ? 0 : VOLUME_MAITRE; // R-A-6 / R-A-4
    gainMaitre.connect(ctx.destination);
    configurerBus(obtenirBusAudio); // Avenant A : la musique se branche sur ce bus
    if (!muet) demarrerMusique();   // Avenant A : premier geste → musique (si son activé)
  } catch {
    ctx = null; // jamais bloquant (Pilier 2)
  }
}

// ————— Synthèse (R-A-1/R-A-2 : sons courts, doux, jamais punitifs ni pressants) —————

function note(t0, frequence, typeOnde, duree, pic = 0.5, glisseVers = null) {
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = typeOnde;
  osc.frequency.setValueAtTime(frequence, t0);
  if (glisseVers) osc.frequency.linearRampToValueAtTime(glisseVers, t0 + duree * 0.8);
  env.gain.setValueAtTime(0.0001, t0);
  env.gain.exponentialRampToValueAtTime(pic, t0 + 0.025); // attaque douce — jamais d'attaque agressive
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + duree);
  osc.connect(env).connect(gainMaitre);
  osc.start(t0);
  osc.stop(t0 + duree + 0.05); // le nœud se libère seul après la fin (R-A-7 : pas de fuite)
}

const EFFETS = {
  construire: (t0) => { // accord ascendant chaleureux — arpège C-E-G, la dernière note glisse vers le haut
    note(t0, 261.63, 'triangle', 0.28, 0.5);          // C4
    note(t0 + 0.06, 329.63, 'triangle', 0.28, 0.45);  // E4
    note(t0 + 0.12, 392.0, 'triangle', 0.28, 0.4, 494); // G4 → B4 : « ça s'assemble »
  },
  bon: (t0) => { // cloche claire — deux sinusoïdes aiguées courtes
    note(t0, 880, 'sine', 0.22, 0.35);        // A5
    note(t0 + 0.06, 1318.5, 'sine', 0.18, 0.2); // E6
  },
  erreur: (t0) => { // tonalité grave douce — jamais dissonante ni agressive (R-A-2, Pilier 2)
    note(t0, 174.61, 'sine', 0.35, 0.4); // F3
  },
  victoire: (t0) => { // fanfare courte ≤ 1,2 s — C4-G4-C5 puis accord tenu
    note(t0, 261.63, 'triangle', 0.18, 0.45);
    note(t0 + 0.18, 392.0, 'triangle', 0.18, 0.45);
    note(t0 + 0.36, 523.25, 'triangle', 0.2, 0.5);
    note(t0 + 0.54, 523.25, 'triangle', 0.55, 0.35); // C5
    note(t0 + 0.54, 659.26, 'triangle', 0.55, 0.3);  // E5
    note(t0 + 0.54, 783.99, 'triangle', 0.55, 0.3);  // G5
  },
};

// Les 4 effets exactement (R-A-2) — exporté pour les tests et la doc QA.
export const NOMS_EFFETS = Object.freeze(Object.keys(EFFETS));

export function jouerSfx(nom) {
  const effet = EFFETS[nom];
  if (!effet) return; // nom inconnu → ignoré silencieusement (R-A-7 : jamais de message)
  stats.demandesParEffet[nom] = (stats.demandesParEffet[nom] || 0) + 1; // instrumentation du câblage (QA)
  if (!ctx) { stats.ignoresAvantGeste += 1; return; } // R-A-3 : avant tout geste, ignoré silencieusement
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  effet(ctx.currentTime + 0.01);
  stats.effets += 1;
}

// ————— Câblage sur les événements du flux (GDD #8 table d'interactions) —————

export function brancherSurFlux(emetteur) {
  emetteur.on('construction', () => jouerSfx('construire')); // bâtiment complété
  // 2026-12-17 (phase 4 polish §6-A) : jalon d'événement résolu (jauge +1, 3ᵉ bâtiment déverrouillé) —
  // même progression qu'une construction → même signal. Effet réutilisé : R-A-2 préservé (toujours 4 effets).
  emetteur.on('porteOuverte', () => jouerSfx('construire'));
  emetteur.on('quizFeedback', (retour) => jouerSfx(retour && retour.type === 'echec' ? 'erreur' : 'bon'));
  emetteur.on('victoire', () => { jouerSfx('victoire'); emonterMusique(); }); // fanfare + « triomphe » musical (avenant A)
  emetteur.on('phaseDebut', ({ phase }) => changerPhaseMusique(phase));       // avenant A : arrangement par phase
  emetteur.on('rejouer', () => reinitialiserMusique());                       // avenant A : campagne → phase 1
}

// ————— Bouton muet DOM (R-A-4) + déverrouillage audio au premier geste (R-A-3) —————

function majBouton() {
  if (!boutonDom) return;
  boutonDom.textContent = muet ? '🔇 Son coupé' : '🔊 Son activé';
  boutonDom.setAttribute('aria-label', muet ? 'Activer le son' : 'Couper le son');
  boutonDom.setAttribute('aria-pressed', String(muet));
}

export function demarrerAudioInterface() {
  if (boutonDom) return;
  boutonDom = document.createElement('button');
  boutonDom.id = 'btn-muet';
  boutonDom.type = 'button';
  boutonDom.addEventListener('click', () => basculerMuet());
  document.body.appendChild(boutonDom);
  majBouton(); // état lu dès le chargement : 🔇 visible avant même le premier geste si muet mémorisé (R-A-5)
  document.addEventListener('pointerdown', () => initialiserContexte(), { once: true });
}

// ————— Instrumentation de vérification (QA navigateur ; jamais annoncé aux élèves) —————

export function statsAudio() {
  return { ...stats, muet, ctxCree: !!ctx, gainMaitre: gainMaitre ? gainMaitre.gain.value : null, musique: statsMusique() };
}
