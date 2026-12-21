// Moteur de questions partagé (GDD #4) — machine à états pure, sans rendu Phaser.
// Bâtiment : Q1 aspect → Q2 connaissance. Événement : une seule question.
// Aucune pénalité, aucun score ici : le moteur compte les essais et transmet au flux (R-LOG-3).

export const ETAT_QUIZ = { INACTIF: 'inactif', Q1: 'q1', Q2: 'q2', EVT: 'evt' };

// Libellés d'interface (GDD #4 R-ANTI-4 — jamais dans le JSON, aucun risque de fuite).
export const MSG_SUCCES = '✓ Bonne réponse !';
export const MSG_ECHEC = '✗ Pas tout à fait.';

// Mélange de Fisher–Yates — retour enseignant 2026-11-28 : la bonne réponse ne doit pas toujours
// apparaître en premier. Mélange une fois par ouverture de question → ordre STABLE pendant les
// réessais (pas de re-mélange à chaque clic), et un nouveau mélange au Rejouer.
function melanger(tableau) {
  const t = [...tableau];
  for (let i = t.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [t[i], t[j]] = [t[j], t[i]];
  }
  return t;
}

export class QuizMoteur {
  constructor(contenu) {
    this.contenu = contenu;
    this.reset();
  }

  reset() {
    this.etat = ETAT_QUIZ.INACTIF;
    this.contexte = null; // { type: 'batiment'|'evt', id }
    this.cleCourante = null;
    this.essaisRates = {}; // cle → nombre d'essais ratés (R-LOG-1)
    this.optionsActives = []; // [{ texte, active }] — les réfutées passent à active:false (D-Q-2)
  }

  demarrerBatiment(id) {
    if (this.etat !== ETAT_QUIZ.INACTIF) throw new Error('Quiz déjà actif (GDD #4 R-RÉP-8)');
    const infra = this.contenu.infrastructures.find((i) => i.id === id);
    this.contexte = { type: 'batiment', id };
    this.etat = ETAT_QUIZ.Q1;
    this._question(`${id}:q1`, this.contenu.parametres.question_aspect_template, infra.q1.explication);
    return this.vue();
  }

  demarrerEvenement(idEvt) {
    if (this.etat !== ETAT_QUIZ.INACTIF) throw new Error('Quiz déjà actif (GDD #4 R-RÉP-8)');
    const evt = this.contenu.evenements.find((e) => e.id === idEvt);
    this.contexte = { type: 'evt', id: idEvt };
    this.etat = ETAT_QUIZ.EVT;
    this._question(`${idEvt}:evt`, evt.question, evt.explication);
    return this.vue();
  }

  _question(cle, question, explication) {
    const source = this._sourceQuestion(cle);
    this.cleCourante = cle;
    this.questionCourante = { cle, question, explication };
    if (!(cle in this.essaisRates)) this.essaisRates[cle] = 0; // premier passage : compteur à 0 (R-LOG-1)
    this.optionsActives = melanger(source.options).map((texte) => ({ texte, active: true }));
  }

  _sourceQuestion(cle) {
    const [id, partie] = cle.split(':');
    if (partie === 'evt') return this.contenu.evenements.find((e) => e.id === id);
    const infra = this.contenu.infrastructures.find((i) => i.id === id);
    if (partie === 'q1') {
      // Q1 aspect : les 4 aspects du JSON en options, bonnes réponses multiples (route = 2).
      return { options: this.contenu.parametres.aspects_societe, bonnes_reponses: infra.q1.bonnes_reponses };
    }
    return infra.q2;
  }

  // → { type:'succes'|'echec', message, explication?, indexCorrect? } | null si option réfutée (ignorée).
  clic(indexOption) {
    if (this.etat === ETAT_QUIZ.INACTIF || !this.questionCourante) return null;
    const option = this.optionsActives[indexOption];
    if (!option || !option.active) return null; // R-RÉP-2/4 : réfutée ou tout désactivé → clic ignoré

    const source = this._sourceQuestion(this.cleCourante);
    const estCorrecte = source.bonnes_reponses.includes(option.texte);

    if (estCorrecte) {
      for (const o of this.optionsActives) o.active = false; // succès → toutes désactivées (R-RÉP-2)
      return { type: 'succes', message: MSG_SUCCES, indexCorrect: indexOption };
    }

    option.active = false; // réfutée : ✗ + désactivée, les autres restent cliquables (D-Q-2 / R-RÉP-4)
    this.essaisRates[this.cleCourante] += 1; // R-LOG-1 — tous les essais ratés comptent, illimité
    return { type: 'echec', message: MSG_ECHEC, explication: this.questionCourante.explication };
  }

  // Q1 réussie → le flux appelle après delaiAvance (D-Q-3). Jamais de bouton « Question suivante ».
  passerQ2() {
    if (this.etat !== ETAT_QUIZ.Q1) throw new Error('passerQ2 hors état Q1');
    this.etat = ETAT_QUIZ.Q2;
    const id = this.contexte.id;
    this._question(`${id}:q2`, this.contenu.infrastructures.find((i) => i.id === id).q2.question,
      this.contenu.infrastructures.find((i) => i.id === id).q2.explication);
    return this.vue();
  }

  // Résultat final d'une question (événement ou Q2 de bâtiment) — transmis au flux (<100 ms, R-LOG-3/R-RÉP-2).
  resultatFinal() {
    if (!this.contexte) throw new Error('resultatFinal sans contexte');
    if (this.contexte.type === 'evt') {
      return { type: 'evt', id: this.contexte.id, essais: this.essaisRates[`${this.contexte.id}:evt`] };
    }
    const id = this.contexte.id;
    return {
      type: 'batiment', id,
      essaisQ1: this.essaisRates[`${id}:q1`],
      essaisQ2: this.essaisRates[`${id}:q2`],
    };
  }

  fermer() {
    const resultat = this.resultatFinal();
    this.reset();
    return resultat;
  }

  vue() {
    return {
      etat: this.etat,
      cle: this.cleCourante,
      contexte: { ...this.contexte },
      question: this.questionCourante ? this.questionCourante.question : null,
      options: this.optionsActives.map((o) => ({ ...o })),
    };
  }
}
