// src/core/historique.js — Système #15 Persistance (GDD #8 R-P-1 à R-P-9).
// localStorage local UNIQUEMENT : aucune donnée ne quitte l'appareil (R-P-7).
// Toute panne (mode privé, quota, valeur corrompue) est silencieuse : le jeu ne peut jamais
// planter ni afficher une erreur à cause de l'historique (R-P-8, Pilier 2).

export const CLE_HISTORIQUE = 'gp-historique-v1';
export const MAX_HISTORIQUE = 10;    // knob GDD #8 — entrées stockées (décision enseignant QO-2)
export const ENTREES_AFFICHEES = 3;  // knob GDD #8 — lignes affichées au résumé (décision enseignant QO-2)

const MOIS_COURTS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];

// Entrées valides, les plus récentes en tête ; [] si indisponible ou corrompu (R-P-8).
export function lireHistorique(stockage = globalThis.localStorage) {
  try {
    const brut = stockage.getItem(CLE_HISTORIQUE);
    if (!brut) return [];
    const donnees = JSON.parse(brut);
    if (!Array.isArray(donnees)) return [];
    // Défensif : une valeur éditée à la main ne doit jamais faire passer d'entrées mal formées.
    return donnees.filter((e) => e && Number.isFinite(e.d) && Number.isFinite(e.x) && Number.isFinite(e.e));
  } catch {
    return []; // JSON invalide, stockage inaccessible → on repart de zéro sans rien dire.
  }
}

// Une campagne terminée = une entrée (R-P-1). Écriture silencieuse si panne (R-P-8).
export function enregistrerPartie({ nom, foyer, x, erreurs }, stockage = globalThis.localStorage) {
  try {
    const entrees = lireHistorique(stockage);
    entrees.unshift({ d: Date.now(), n: nom || '', f: foyer || '', x, e: erreurs }); // R-P-2 : rien de plus
    stockage.setItem(CLE_HISTORIQUE, JSON.stringify(entrees.slice(0, MAX_HISTORIQUE))); // R-P-3 plafond
  } catch {
    // Quota plein ou stockage inaccessible : on ignore, les entrées existantes restent lisibles.
  }
}

// Ligne d'affichage figée par la décision enseignant QO-1 (R-P-5).
export function formaterLigne(entree) {
  const date = new Date(entree.d);
  const erreurs = `${entree.e} erreur${entree.e >= 2 ? 's' : ''}`; // R-P-5 : pluriel à partir de 2 (« 0 erreur », « 1 erreur »)
  return `${entree.n || 'Gouverneur seul'} · ${entree.f} · ${entree.x}/12 du premier coup · `
    + `${erreurs} · ${date.getDate()} ${MOIS_COURTS[date.getMonth()]} ${date.getFullYear()}`;
}

// Les ≤ ENTREES_AFFICHEES lignes les plus récentes, prêtes pour le résumé (R-P-4).
export function lignesHistorique(stockage = globalThis.localStorage) {
  return lireHistorique(stockage).slice(0, ENTREES_AFFICHEES).map(formaterLigne);
}
