// Sélection des événements (GDD #4 R-EV-2 ; GDD #7 R-TIR).
// Mode « fixes » : evenements_fixes[phase] du JSON. Mode « aleatoire » (T2) : tirage sans remise
// dans le vivier, figé pour la partie entière (R-TIR-2) — un nouveau tirage a lieu à chaque
// nouvelle partie (rejouer → reinitialiser recrée le sélecteur).
// v16 (2026-12-17, directive enseignant) : les 6 événements du vivier apparaissent à CHAQUE partie —
// 3 « jalons » (un par phase, après le 2ᵉ bâtiment, porte douce R7) + 3 « intermèdes » pédagogiques
// (un par phase, après le 3ᵉ bâtiment ; ni jalon ni score — ils clôturent la phase). En mode fixes,
// les intermèdes sont les 3 ids du vivier non retenus comme jalons, par ordre. Vivier < 6 →
// evenementBonusDePhase renvoie undefined (dégradation douce, le flux saute l'intermède).
// Debug enseignant (GDD #7 R-TIR-4) : options.mode force « fixes » ; options.graine rend le
// tirage déterministe (?graine= dans l'URL).

// PRNG mulberry32 — petit générateur déterministe, suffisant pour un tirage de 6 parmi 6.
function prngAvecGraine(graine) {
  let a = graine >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function creerSelecteurEvenements(parametres, idsVivier, options = {}) {
  const mode = options.mode || parametres.mode_evenements; // override debug (?events=fixes)
  if (mode === 'fixes') {
    const fixes = parametres.evenements_fixes || {};
    // v16 : intermèdes = ids du vivier non retenus comme jalons (ordre du JSON → déterministe).
    const intermedes = idsVivier.filter((id) => !Object.values(fixes).includes(id));
    return {
      evenementDePhase: (phase) => fixes[String(phase)],
      evenementBonusDePhase: (phase) => intermedes[phase - 1],
    };
  }

  // T2 — tirage sans remise : mélange de Fisher-Yates d'une copie, figé pour la partie.
  const alea = options.graine !== undefined && options.graine !== null
    ? prngAvecGraine(options.graine)
    : Math.random;
  const vivier = [...idsVivier];
  for (let i = vivier.length - 1; i > 0; i -= 1) {
    const j = Math.floor(alea() * (i + 1));
    [vivier[i], vivier[j]] = [vivier[j], vivier[i]];
  }
  const parPhase = {};
  const parPhaseBonus = {};
  for (const phase of [1, 2, 3]) {
    parPhase[phase] = vivier.shift(); // même événement jamais deux fois (R-EV-4)
    parPhaseBonus[phase] = vivier.shift(); // v16 : intermède — undefined si vivier < 6 (dégradation douce)
  }
  return {
    evenementDePhase: (phase) => parPhase[phase],
    evenementBonusDePhase: (phase) => parPhaseBonus[phase],
  };
}
