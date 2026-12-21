// src/contenuLoader.js
// Système #1 — Contenu du jeu (JSON) — implémentation de design/gdd/contenu-du-jeu-json.md (Approved, R1-R8).
// Chargement (fetch, no-store, timeout 10 s) → analyse (JSON.parse) → validation (R5 + R6) → Prêt (gelé profond, D-D).
// Pur : aucune dépendance Phaser, aucun DOM au niveau module → importable par Node (tests/contenu).
// R15 : aucun texte pédagogique dans ce fichier — seulement des messages d'erreur d'interface, en français.

export const URL_CONTENU = 'assets/data/contenu-jeu.json';

export const ETATS = {
  NON_CHARGE: 'NonChargé',
  CHARGEMENT: 'Chargement',
  ANALYSE: 'Analyse',
  VALIDATION: 'Validation',
  PRET: 'Prêt',
  ERREUR: 'ContenuEnErreur'
};

// État exposé (D1) — pas d'événement, la lecture directe suffit.
export const etatContenu = { actuel: ETATS.NON_CHARGE, derniereErreur: null };

// R6 — règle « cahier uniquement » : les textes affichés à l'élève ne doivent pas mentionner
// l'examen, ses auteurs ni ses documents. Liste de validation (outil enseignant, invisible pour l'élève).
const TERMES_INTERDITS = [
  'strabon', 'tacite', 'pline', 'trajan', 'nicomédie', 'nicomedie', 'bretons',
  'arc de titus', 'sabratha', 'code criminel', 'doc.', 'document', 'examen',
  'évaluation', 'evaluation', 'compétences 4', 'competences 4'
];

function estTexte(v) {
  return typeof v === 'string' && v.trim().length > 0;
}

function estEntier(v) {
  return Number.isInteger(v);
}

function verifierTermesInterdits(erreurs, contexte, texte) {
  if (!estTexte(texte)) return;
  const min = texte.toLowerCase();
  for (const terme of TERMES_INTERDITS) {
    if (min.indexOf(terme) !== -1) {
      erreurs.push(contexte + ' : le texte mentionne « ' + terme + ' » — les textes affichés doivent s’appuyer uniquement sur le cahier (règle « cahier uniquement », GDD #1 R6).');
      break; // une erreur par texte suffit (le contenu est corrigé, puis re-validé)
    }
  }
}

// Gel profond (D-D) : impossible de modifier le contenu depuis le code du jeu.
function gelerProfond(obj) {
  if (obj && typeof obj === 'object') {
    Object.freeze(obj);
    for (const valeur of Object.values(obj)) gelerProfond(valeur);
  }
  return obj;
}
export { gelerProfond as gelerContenu };

// ---------- Analyse (edge case 2 : fichier malformé) ----------

export function analyserJson(texte) {
  try {
    return { ok: true, data: JSON.parse(texte) };
  } catch (e) {
    return {
      ok: false,
      message: 'Le fichier de contenu n’a pas pu être analysé (JSON malformé). Astuce : utiliser des guillemets droits ( ") et des apostrophes droites ( \') — les guillemets typographiques (« » ’) cassent l’analyse. Détail : ' + (e && e.message ? e.message : String(e))
    };
  }
}

// ---------- Validation (R5 + R6 — les checks complets, messages localisés, D2) ----------

export function validerContenu(data) {
  const erreurs = [];

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return { ok: false, erreurs: ['Le contenu doit être un objet JSON avec 4 sections : parametres, infrastructures, evenements, beats_narratifs.'] };
  }

  // Sections obligatoires (edge case 4 : section absente)
  for (const section of ['parametres', 'infrastructures', 'evenements', 'beats_narratifs']) {
    if (!(section in data)) {
      erreurs.push('Section manquante : « ' + section + ' » (les 4 sections sont obligatoires).');
    }
  }
  if (erreurs.length) return { ok: false, erreurs };

  const nbInfra = Array.isArray(data.infrastructures) ? data.infrastructures.length : 0;

  // ---------- parametres ----------
  const p = data.parametres;
  if (!p || typeof p !== 'object' || Array.isArray(p)) {
    erreurs.push('parametres : la section doit être un objet.');
  } else {
    const aspects = p.aspects_societe;
    const aspectsValides = Array.isArray(aspects) && aspects.length === 4 && aspects.every(estTexte);
    if (!aspectsValides) {
      erreurs.push('parametres.aspects_societe : attendu un tableau de 4 aspects non vides (ex. Politique, Économique, Social, Culturel).');
    }
    if (!estTexte(p.question_aspect_template)) {
      erreurs.push('parametres.question_aspect_template : champ requis vide ou absent.');
    } else {
      verifierTermesInterdits(erreurs, 'parametres.question_aspect_template', p.question_aspect_template);
    }
    const attenduJalons = nbInfra + 3;
    if (!estEntier(p.jalons_totaux) || p.jalons_totaux !== attenduJalons) {
      erreurs.push('parametres.jalons_totaux : attendu ' + attenduJalons + ' (nombre de bâtiments + 3 événements), trouvé « ' + p.jalons_totaux + ' ».');
    }
    if (p.mode_evenements !== 'fixes' && p.mode_evenements !== 'aleatoire') {
      erreurs.push('parametres.mode_evenements : valeur inattendue « ' + p.mode_evenements + ' » (attendu « fixes » ou « aleatoire »).');
    }
    if (!estTexte(p.lettre_legat)) {
      erreurs.push('parametres.lettre_legat : champ requis vide ou absent.');
    } else {
      verifierTermesInterdits(erreurs, 'parametres.lettre_legat', p.lettre_legat);
    }
    if (!Array.isArray(p.titres_phases) || p.titres_phases.length !== 3 || !p.titres_phases.every(estTexte)) {
      erreurs.push('parametres.titres_phases : attendu un tableau de 3 titres non vides.');
    } else {
      p.titres_phases.forEach(function (t, i) {
        verifierTermesInterdits(erreurs, 'parametres.titres_phases[' + i + ']', t);
      });
    }
    // foyers — optionnel en T1 (système #5 à venir, D-5-1) ; validé si présent
    if (p.foyers !== undefined && (!Array.isArray(p.foyers)
      || !p.foyers.every(estTexte)
      || p.foyers.some(function (f) { return f.length > 12; })
      || new Set(p.foyers).size !== p.foyers.length)) {
      erreurs.push('parametres.foyers : attendu un tableau de foyers non vides, distincts, de 12 caractères au plus.');
    }
    // certificat — extension T2 (GDD #7 R-CER-4), requise depuis le 2026-12-04.
    const cert = p.certificat;
    if (!cert || typeof cert !== 'object' || Array.isArray(cert)) {
      erreurs.push('parametres.certificat : section requise avec les champs « titre », « corps », « pied » (GDD #7 R-CER-4).');
    } else {
      let totalCert = 0;
      for (const champ of ['titre', 'corps', 'pied']) {
        if (!estTexte(cert[champ])) {
          erreurs.push('parametres.certificat.' + champ + ' : champ requis vide ou absent.');
        } else {
          totalCert += cert[champ].length;
          verifierTermesInterdits(erreurs, 'parametres.certificat.' + champ, cert[champ]);
        }
      }
      if (estTexte(cert.corps)) {
        for (const marqueur of ['{nom}', '{foyer}']) {
          if (cert.corps.indexOf(marqueur) === -1) {
            erreurs.push('parametres.certificat.corps : le marqueur « ' + marqueur + ' » est obligatoire (substitué à l\'impression).');
          }
        }
      }
      if (totalCert > 400) {
        erreurs.push('parametres.certificat : longueur totale ' + totalCert + ' caractères — maximum 400 pour tenir sur une page Lettre.');
      }
    }
  }

  // ---------- infrastructures ----------
  const INFRA = data.infrastructures;
  if (!Array.isArray(INFRA)) {
    erreurs.push('infrastructures : la section doit être un tableau de 9 bâtiments.');
  } else {
    if (INFRA.length !== 9) {
      erreurs.push('infrastructures : attendu exactement 9 bâtiments, trouvé ' + INFRA.length + '.');
    }
    const ids = new Set();
    const emplacements = new Set();
    const parPhase = { 1: 0, 2: 0, 3: 0 };
    const aspects = p.aspects_societe;

    INFRA.forEach(function (b, i) {
      const ctx = 'infrastructures[' + i + ']';
      if (!b || typeof b !== 'object' || Array.isArray(b)) {
        erreurs.push(ctx + ' : attendu un objet bâtiment.');
        return;
      }
      // id — kebab-case unique (edge case 6 : doublon)
      if (typeof b.id !== 'string' || !/^[a-z][a-z0-9-]*$/.test(b.id)) {
        erreurs.push(ctx + '.id : attendu un identifiant en kebab-case (ex. « aqueduc »), trouvé « ' + b.id + ' ».');
      } else if (ids.has(b.id)) {
        erreurs.push(ctx + '.id : id en double « ' + b.id + ' » (les ids doivent être uniques).');
      } else {
        ids.add(b.id);
      }
      if (!estTexte(b.nom)) erreurs.push(ctx + '.nom : champ requis vide ou absent.');
      // phase
      if (!estEntier(b.phase) || b.phase < 1 || b.phase > 3) {
        erreurs.push(ctx + '.phase : attendu un entier 1, 2 ou 3 (trouvé « ' + b.phase + ' »).');
      } else {
        parPhase[b.phase]++;
      }
      // emplacement (edge case 6 : doublon)
      if (!estEntier(b.emplacement) || b.emplacement < 1 || b.emplacement > 9) {
        erreurs.push(ctx + '.emplacement : attendu un entier entre 1 et 9 (trouvé « ' + b.emplacement + ' »).');
      } else if (emplacements.has(b.emplacement)) {
        erreurs.push(ctx + '.emplacement : emplacement en double « ' + b.emplacement + ' » (les 9 emplacements doivent être distincts).');
      } else {
        emplacements.add(b.emplacement);
      }
      // q1 (edge case 8 : 2 bonnes réponses ; valeurs ∈ aspects)
      const q1 = b.q1;
      if (!q1 || typeof q1 !== 'object' || Array.isArray(q1)) {
        erreurs.push(ctx + '.q1 : section requise manquante (bonnes_reponses + explication).');
      } else {
        if (!Array.isArray(q1.bonnes_reponses) || q1.bonnes_reponses.length < 1 || q1.bonnes_reponses.length > 2
          || !q1.bonnes_reponses.every(function (r) { return Array.isArray(aspects) && aspects.indexOf(r) !== -1; })) {
          erreurs.push(ctx + '.q1.bonnes_reponses : attendu 1 ou 2 réponses, chacune présente dans parametres.aspects_societe.');
        }
        if (!estTexte(q1.explication)) erreurs.push(ctx + '.q1.explication : champ requis vide ou absent.');
        verifierTermesInterdits(erreurs, ctx + '.q1.explication', q1.explication);
      }
      // q2 (edge case 7 : bonne réponse absente des options ; edge case 9 : 2-5 options ; edge case 10 : source vide)
      const q2 = b.q2;
      if (!q2 || typeof q2 !== 'object' || Array.isArray(q2)) {
        erreurs.push(ctx + '.q2 : section requise manquante (question, options, bonnes_reponses, explication, source).');
      } else {
        if (!estTexte(q2.question)) erreurs.push(ctx + '.q2.question : champ requis vide ou absent (texte de la question).');
        const opts = q2.options;
        const optsValides = Array.isArray(opts) && opts.length >= 3 && opts.length <= 4
          && opts.every(estTexte) && new Set(opts).size === opts.length;
        if (!optsValides) {
          erreurs.push(ctx + '.q2.options : attendu 3 ou 4 options non vides et distinctes.');
        }
        const br = q2.bonnes_reponses;
        if (!Array.isArray(br) || br.length !== 1 || !optsValides || opts.indexOf(br[0]) === -1) {
          erreurs.push(ctx + '.q2.bonnes_reponses : attendu exactement 1 bonne réponse, présente textuellement dans ' + ctx + '.q2.options.');
        }
        if (!estTexte(q2.explication)) erreurs.push(ctx + '.q2.explication : champ requis vide ou absent.');
        if (!estTexte(q2.source)) erreurs.push(ctx + '.q2.source : champ requis vide ou absent (traçabilité enseignant).');
        if (estTexte(q2.question)) verifierTermesInterdits(erreurs, ctx + '.q2.question', q2.question);
        if (Array.isArray(opts)) {
          opts.forEach(function (o, j) {
            verifierTermesInterdits(erreurs, ctx + '.q2.options[' + j + ']', o);
          });
        }
        if (estTexte(q2.explication)) verifierTermesInterdits(erreurs, ctx + '.q2.explication', q2.explication);
      }
    });

    for (const ph of [1, 2, 3]) {
      if (parPhase[ph] !== 3) {
        erreurs.push('infrastructures : la phase ' + ph + ' doit contenir exactement 3 bâtiments (trouvé ' + parPhase[ph] + ').');
      }
    }
  }

  // ---------- evenements (edge case 16 : vivier < 3) ----------
  const EV = data.evenements;
  const evenementsValides = Array.isArray(EV) && EV.length >= 3;
  if (!evenementsValides) {
    erreurs.push('evenements : le vivier doit contenir au moins 3 événements (tirage T2), trouvé ' + (Array.isArray(EV) ? EV.length : 'une section non tableau') + '.');
  } else {
    const idsEvt = new Set();
    EV.forEach(function (e, i) {
      const ctx = 'evenements[' + i + ']';
      if (!e || typeof e !== 'object' || Array.isArray(e)) {
        erreurs.push(ctx + ' : attendu un objet événement.');
        return;
      }
      if (typeof e.id !== 'string' || !e.id) {
        erreurs.push(ctx + '.id : champ requis vide ou absent.');
      } else if (idsEvt.has(e.id)) {
        erreurs.push(ctx + '.id : id en double « ' + e.id + ' ».');
      } else {
        idsEvt.add(e.id);
      }
      if (!estTexte(e.titre)) erreurs.push(ctx + '.titre : champ requis vide ou absent.');
      if (!estTexte(e.bandeau)) erreurs.push(ctx + '.bandeau : champ requis vide ou absent.');
      if (!estTexte(e.question)) erreurs.push(ctx + '.question : champ requis vide ou absent.');
      const opts = e.options;
      const optsValides = Array.isArray(opts) && opts.length >= 3 && opts.length <= 4
        && opts.every(estTexte) && new Set(opts).size === opts.length;
      if (!optsValides) {
        erreurs.push(ctx + '.options : attendu 3 ou 4 options non vides et distinctes.');
      }
      const br = e.bonnes_reponses;
      if (!Array.isArray(br) || br.length !== 1 || !optsValides || opts.indexOf(br[0]) === -1) {
        erreurs.push(ctx + '.bonnes_reponses : attendu exactement 1 bonne réponse, présente textuellement dans ' + ctx + '.options.');
      }
      if (!estTexte(e.explication)) erreurs.push(ctx + '.explication : champ requis vide ou absent.');
      if (!estTexte(e.source)) erreurs.push(ctx + '.source : champ requis vide ou absent (traçabilité enseignant).');
      for (const champ of ['titre', 'bandeau', 'question', 'explication']) {
        verifierTermesInterdits(erreurs, ctx + '.' + champ, e[champ]);
      }
      if (Array.isArray(opts)) {
        opts.forEach(function (o, j) {
          verifierTermesInterdits(erreurs, ctx + '.options[' + j + ']', o);
        });
      }
    });

    // evenements_fixes — cohérents (mode fixes ; doublon de tirage = erreur)
    if (p && p.mode_evenements === 'fixes') {
      const fx = p.evenements_fixes;
      const idsExistant = EV.map(function (e) { return e.id; });
      const formeOk = fx && typeof fx === 'object' && !Array.isArray(fx)
        && ['1', '2', '3'].every(function (k) { return typeof fx[k] === 'string'; });
      if (!formeOk) {
        erreurs.push('parametres.evenements_fixes : attendu un objet avec les clés « 1 », « 2 », « 3 » pointant vers des ids d’événements.');
      } else {
        const valeurs = [];
        for (const k of ['1', '2', '3']) {
          if (idsExistant.indexOf(fx[k]) === -1) {
            erreurs.push('parametres.evenements_fixes.' + k + ' : « ' + fx[k] + ' » n’existe pas dans evenements.');
          } else {
            valeurs.push(fx[k]);
          }
        }
        if (valeurs.length === 3 && new Set(valeurs).size !== 3) {
          erreurs.push('parametres.evenements_fixes : les 3 événements (phases 1, 2, 3) doivent être distincts (trouvé : ' + valeurs.join(', ') + ').');
        }
      }
    }
  }

  // ---------- beats_narratifs (edge case 11 : 2 beats) ----------
  const BEATS = data.beats_narratifs;
  if (!Array.isArray(BEATS) || BEATS.length !== 3) {
    erreurs.push('beats_narratifs : attendu exactement 3 beats narratifs (T2), trouvé ' + (Array.isArray(BEATS) ? BEATS.length : 'une section non tableau') + '.');
  } else {
    const phasesUtilisees = new Set();
    BEATS.forEach(function (bt, i) {
      const ctx = 'beats_narratifs[' + i + ']';
      if (!bt || typeof bt !== 'object' || Array.isArray(bt)) {
        erreurs.push(ctx + ' : attendu un objet beat.');
        return;
      }
      if (!estEntier(bt.phase) || bt.phase < 1 || bt.phase > 3) {
        erreurs.push(ctx + '.phase : attendu un entier 1, 2 ou 3 (trouvé « ' + bt.phase + ' »).');
      } else if (phasesUtilisees.has(bt.phase)) {
        erreurs.push(ctx + '.phase : deux beats pour la phase ' + bt.phase + ' (un beat par phase).');
      } else {
        phasesUtilisees.add(bt.phase);
      }
      if (!estTexte(bt.texte)) {
        erreurs.push(ctx + '.texte : champ requis vide ou absent.');
      } else {
        verifierTermesInterdits(erreurs, ctx + '.texte', bt.texte);
      }
    });
  }

  return { ok: erreurs.length === 0, erreurs: erreurs };
}

// ---------- Chargement (edge cases 17-18 : HTTP, timeout, 404) ----------

function urlDepDev() {
  if (typeof window === 'undefined' || !window.location) return null;
  const param = new URLSearchParams(window.location.search).get('contenu');
  return param;
}

function echec(message) {
  etatContenu.actuel = ETATS.ERREUR;
  etatContenu.derniereErreur = message;
  return { ok: false, etat: ETATS.ERREUR, erreurs: [message] };
}

export async function chargerContenu(urlExplicite) {
  etatContenu.actuel = ETATS.CHARGEMENT;
  etatContenu.derniereErreur = null;
  const cible = urlExplicite || urlDepDev() || URL_CONTENU;

  let texte;
  try {
    const controleur = new AbortController();
    const minuteur = setTimeout(function () { controleur.abort(); }, 10000);
    const reponse = await fetch(cible, { cache: 'no-store', signal: controleur.signal });
    clearTimeout(minuteur);
    if (!reponse.ok) {
      return echec('Chargement impossible : le fichier « ' + cible + ' » n’a pas été trouvé (HTTP ' + reponse.status + '). Vérifier le nom du fichier, puis recharger.');
    }
    texte = await reponse.text();
  } catch (e) {
    const motif = (e && e.name === 'AbortError')
      ? 'le chargement a pris plus de 10 s (timeout)'
      : 'le fichier « ' + cible + ' » n’a pas pu être chargé';
    return echec('Chargement impossible : ' + motif + '. Relancer le serveur local (node tools/serveur-local.mjs), puis recharger.');
  }

  etatContenu.actuel = ETATS.ANALYSE;
  const analyse = analyserJson(texte);
  if (!analyse.ok) return echec(analyse.message);

  etatContenu.actuel = ETATS.VALIDATION;
  const validation = validerContenu(analyse.data);
  if (!validation.ok) {
    etatContenu.actuel = ETATS.ERREUR;
    etatContenu.derniereErreur = validation.erreurs.join(' ; ');
    return { ok: false, etat: ETATS.ERREUR, erreurs: validation.erreurs };
  }

  const dataGelé = gelerProfond(analyse.data);
  etatContenu.actuel = ETATS.PRET;
  return { ok: true, etat: ETATS.PRET, data: dataGelé };
}
