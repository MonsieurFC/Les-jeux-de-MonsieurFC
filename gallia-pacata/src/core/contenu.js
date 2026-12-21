// Chargement + validation de structure du contenu JSON (GDD #1 — lecture seule, jamais modifié).
// Zéro texte pédagogique ici : le code ne fait que lire et vérifier la forme.

const SECTIONS_REQUISES = ['parametres', 'infrastructures', 'evenements'];
const PARAMETRES_REQUIS = [
  'aspects_societe', 'question_aspect_template', 'lettre_legat', 'titres_phases',
  'foyers', 'jalons_totaux', 'mode_evenements',
];

export async function chargerContenu(url) {
  const reponse = await fetch(url);
  if (!reponse.ok) throw new Error(`Impossible de charger le contenu (${reponse.status})`);
  const json = await reponse.json();
  validerStructure(json);
  return Object.freeze(json);
}

function validerStructure(c) {
  for (const section of SECTIONS_REQUISES) {
    if (!c[section]) throw new Error(`Contenu invalide : section « ${section} » manquante`);
  }
  const p = c.parametres;
  for (const cle of PARAMETRES_REQUIS) {
    if (p[cle] === undefined) throw new Error(`Contenu invalide : parametres.${cle} manquant`);
  }
  if (!Array.isArray(p.foyers) || p.foyers.length === 0) {
    throw new Error('Contenu invalide : parametres.foyers doit être une liste non vide (GDD #5 D-5-1)');
  }
  if (c.infrastructures.length !== 9) throw new Error('Contenu invalide : 9 infrastructures attendues');
  const idsEvenements = new Set(c.evenements.map((e) => e.id));
  for (const phase of [1, 2, 3]) {
    const idEvt = p.evenements_fixes[String(phase)];
    if (!idsEvenements.has(idEvt)) {
      throw new Error(`Contenu invalide : evenements_fixes[${phase}] = « ${idEvt} » introuvable`);
    }
  }
}

export function infrastructureParId(contenu, id) {
  return contenu.infrastructures.find((i) => i.id === id);
}

export function evenementParId(contenu, id) {
  return contenu.evenements.find((e) => e.id === id);
}
