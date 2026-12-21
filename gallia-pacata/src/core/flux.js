// Flux de jeu — machine à états de la partie (GDD #2), orchestrant quiz (GDD #4) et jauge (GDD #5).
// Aucun rendu ici : le flux émet des événements ; les scènes rendent.

import { QuizMoteur, ETAT_QUIZ } from './quiz.js';
import { Jauge } from './jauge.js';
import { creerSelecteurEvenements } from './evenements.js';
import { infrastructureParId, evenementParId } from './contenu.js';

// Knob GDD #4 delaiAvance (500 ms) — Q1 réussie → Q2 en place.
export const DELAI_AVANCE_Q2 = 500;

// Libellés d'interface (GDD #6 R-PAN-7 — jamais dans le JSON).
const SOUS_TITRE_Q1 = 'Question 1 sur 2 (aspect de la société)';
const SOUS_TITRE_Q2 = 'Question 2 sur 2 (connaissance)';

export const ETAT_FLUX = {
  NOMINATION: 'nomination', LETTRE: 'lettre', PHASE: 'phase', QUIZ: 'quiz',
  EVENEMENT: 'evenement', TRANSITION: 'transition', BEAT_FIN: 'beatFin', VICTOIRE: 'victoire',
  RESUME: 'resume', CERTIFICAT: 'certificat', // beat final + certificat — GDD #7 (T2/T3)
};

export class Flux {
  constructor({ contenu, emetteur, minuteur, options = {} }) {
    this.contenu = contenu;
    this.emetteur = emetteur;
    this.minuteur = minuteur; // { apres(ms, fn) } — fourni par la scène (Phaser time)
    this.options = options;   // { mode, graine } — debug GDD #7 R-TIR-4 (?events=fixes, ?graine=)
    this.jauge = new Jauge(contenu.parametres.jalons_totaux);
    this.quiz = new QuizMoteur(contenu);
    this.reinitialiser();
    this.etat = ETAT_FLUX.NOMINATION; // avant : l'overlay DOM de nomination est affiché
  }

  reinitialiser() {
    this.phaseCourante = 1;
    this.construits = new Set();
    this.evenementResolu = { 1: false, 2: false, 3: false };
    this.evenementBonusResolu = { 1: false, 2: false, 3: false }; // v16 : intermèdes pédagogiques (un par phase)
    this.X = 0; // score premier coup (Formule 3 GDD #2) — jamais affiché en jeu
    this.totalErreurs = 0;
    this.premiersEchecs = []; // clés dans l'ordre des premiers échecs (GDD #5 R-RÉ-4)
    this.releves = []; // relevé par question → certificat de complétion (directive enseignant 2026-12-17, avenant C GDD #7)
    this.vus = new Set();
    this.jauge.reset(); // sinon la jauge resterait pleine après Rejouer (bug trouvé par tests/flux)
    this.quiz.reset();
    // GDD #7 R-TIR-2 : le tirage est figé pour la partie, mais recréé à CHAQUE nouvelle
    // partie — sinon Rejouer rejouerait éternellement les 3 mêmes événements.
    this.selecteur = creerSelecteurEvenements(this.contenu.parametres, this.contenu.evenements.map((e) => e.id), this.options);
  }

  // ————— Nomination → Lettre (GDD #2 R2/R3, GDD #6 R-PS-2) —————

  validerNomination(nomBrut, foyer) {
    const nom = (nomBrut || '').trim();
    if (!nom) return 'Écris ton nom.';
    if (nom.length > 30) return 'Ton nom doit faire 30 caractères ou moins.';
    if (!this.contenu.parametres.foyers.includes(foyer)) return 'Choisis ton foyer.';
    this.nom = nom;
    this.foyer = foyer;
    this._setEtat(ETAT_FLUX.LETTRE);
    this.emetteur.emit('lettre', { lettre: this.contenu.parametres.lettre_legat });
    return null; // null = valide
  }

  commencer() { // Lettre → phase 1 + guidage (GDD #2 R4, GDD #3 R-MENU-5)
    if (this.etat !== ETAT_FLUX.LETTRE) return;
    this.phaseCourante = 1;
    this._setEtat(ETAT_FLUX.PHASE);
    this.emetteur.emit('phaseDebut', { phase: 1, guidage: true });
  }

  // ————— Disponibilité des bâtiments (GDD #3 R-MENU-2) —————

  etatEntree(id) {
    const infra = infrastructureParId(this.contenu, id);
    if (this.construits.has(id)) return 'construit';
    if ((this.etat === ETAT_FLUX.QUIZ || this.etat === ETAT_FLUX.EVENEMENT)
      && this.quiz.contexte && this.quiz.contexte.id === id) return 'enCours';
    if (this.etat !== ETAT_FLUX.PHASE || infra.phase !== this.phaseCourante) return 'verrouille';
    const construitsPhase = this._construitsDePhase(infra.phase);
    // Porte douce (GDD #2 R7) : 2ᵉ bâtiment construit + événement non résolu → 3ᵉ verrouillé.
    if (construitsPhase >= 2 && !this.evenementResolu[infra.phase]) return 'verrouille';
    return 'disponible';
  }

  // ————— Sélection d'un bâtiment → quiz (GDD #4 R-Q1) —————

  selectionner(id) {
    if (this.etat !== ETAT_FLUX.PHASE || this.etatEntree(id) !== 'disponible') return; // EC10 : inertie hors phase
    const infra = infrastructureParId(this.contenu, id);
    const vue = this.quiz.demarrerBatiment(id);
    this._setEtat(ETAT_FLUX.QUIZ);
    this.emetteur.emit('quizOuvert', { ...vue, enTete: infra.nom, sousTitre: SOUS_TITRE_Q1 });
  }

  // ————— Clic sur une option (GDD #4 R-RÉP) —————

  clicOption(indexOption) {
    if (this.etat !== ETAT_FLUX.QUIZ && this.etat !== ETAT_FLUX.EVENEMENT) return;
    const reponse = this.quiz.clic(indexOption);
    if (!reponse) return; // option réfutée → ignorée (EC6 double-clic inoffensif)

    if (reponse.type === 'echec') {
      this._consignerEchec(this.quiz.cleCourante);
      this.emetteur.emit('quizFeedback', reponse);
      return;
    }

    // Succès.
    this.emetteur.emit('quizFeedback', reponse);
    if (this.quiz.etat === ETAT_QUIZ.Q1) {
      // Q1 réussie → Q2 en place après delaiAvance, sans clic (D-Q-3).
      const infra = infrastructureParId(this.contenu, this.quiz.contexte.id);
      this.minuteur.apres(DELAI_AVANCE_Q2, () => {
        if (this.etat !== ETAT_FLUX.QUIZ) return; // sécurité si la partie a changé entre-temps
        const vue = this.quiz.passerQ2();
        this.emetteur.emit('quizQuestion', { ...vue, enTete: infra.nom, sousTitre: SOUS_TITRE_Q2 });
      });
      return;
    }

    // Succès final (Q2 ou question d'événement) → résultat au flux immédiatement (<100 ms).
    const resultat = this.quiz.fermer();
    if (resultat.type === 'batiment') this._construire(resultat);
    else this._resoudreEvenement(resultat);
  }

  _consignerEchec(cle) { // GDD #5 R-RÉ-4 — ordre des premiers échecs, dédupliqué.
    if (!this.vus.has(cle)) {
      this.vus.add(cle);
      this.premiersEchecs.push(cle);
    }
  }

  // ————— Construction + jauge (GDD #5 R-J) —————

  _construire(resultat) {
    const id = resultat.id;
    this.construits.add(id);
    if (resultat.essaisQ1 === 0 && resultat.essaisQ2 === 0) this.X += 1; // Formule 3 GDD #2
    this.totalErreurs += resultat.essaisQ1 + resultat.essaisQ2;
    this._consignerReleve(`${id}:q1`, resultat.essaisQ1); // relevé par question → certificat (avenant C GDD #7)
    this._consignerReleve(`${id}:q2`, resultat.essaisQ2);

    this._setEtat(ETAT_FLUX.PHASE);
    this.jauge.ajouter();
    const phase = infrastructureParId(this.contenu, id).phase;
    this.emetteur.emit('construction', { id, N: this.jauge.N });

    if (this._construitsDePhase(phase) === 2 && !this.evenementResolu[phase]) {
      // Événement de phase : s'ouvre après le 2ᵉ bâtiment (GDD #4 R-EV-1, porte douce R7).
      const idEvt = this.selecteur.evenementDePhase(phase);
      const evt = evenementParId(this.contenu, idEvt);
      const vue = this.quiz.demarrerEvenement(idEvt);
      this._setEtat(ETAT_FLUX.EVENEMENT);
      this.emetteur.emit('evenementOuvert', { ...vue, titre: evt.titre, bandeau: evt.bandeau });
    } else if (this._construitsDePhase(phase) === 3 && !this.evenementBonusResolu[phase]
      && this.selecteur.evenementBonusDePhase(phase)) {
      // v16 (directive 2026-12-17) : intermède pédagogique après le 3ᵉ bâtiment — les 6 événements
      // du vivier passent chacun une fois par partie ; sa résolution clôt la phase (transition/victoire).
      const idEvt = this.selecteur.evenementBonusDePhase(phase);
      const evt = evenementParId(this.contenu, idEvt);
      const vue = this.quiz.demarrerEvenement(idEvt);
      this._setEtat(ETAT_FLUX.EVENEMENT);
      this.emetteur.emit('evenementOuvert', { ...vue, titre: evt.titre, bandeau: evt.bandeau });
    } else if (this.jauge.pleine) {
      this._victoire(); // 12/12 → victoire (GDD #5 R-J-4)
    } else if (this._construitsDePhase(phase) === 3 && phase < 3) {
      this._setEtat(ETAT_FLUX.TRANSITION);
      this.emetteur.emit('transition', { vers: phase + 1 }); // panneau + liste des nouveaux bâtiments
    }
  }

  _resoudreEvenement(resultat) {
    const phase = this.phaseCourante;
    this._consignerReleve(`${resultat.id}:evt`, resultat.essais); // relevé par question → certificat (avenant C GDD #7)
    if (resultat.id === this.selecteur.evenementDePhase(phase)) {
      // Jalon d'événement : jauge +1, score premier coup (Formule 3), 3ᵉ bâtiment déverrouillé.
      this.evenementResolu[phase] = true;
      if (resultat.essais === 0) this.X += 1;
      this.totalErreurs += resultat.essais;

      this._setEtat(ETAT_FLUX.PHASE);
      this.jauge.ajouter();
      this.emetteur.emit('porteOuverte', { phase, N: this.jauge.N }); // jauge +1 + 3ᵉ bâtiment déverrouillé
      if (this.jauge.pleine) this._victoire(); // robustesse : ne peut pas arriver au T1 (bâtiment 3 restant)
      return;
    }
    // v16 — intermède pédagogique : ni jalon (la jauge reste 9 bâtiments + 3 événements = 12, le
    // certificat « douze jalons » demeure juste) ni score X, mais les essais ratés comptent au
    // total d'erreurs (R-LOG). Sa résolution clôt la phase : victoire si jauge pleine, sinon transition.
    this.evenementBonusResolu[phase] = true;
    this.totalErreurs += resultat.essais;
    if (this.jauge.pleine) { this._victoire(); return; } // phase 3 : le 12ᵉ jalon est posé par le 3ᵉ bâtiment
    this._setEtat(ETAT_FLUX.PHASE);
    if (phase < 3) {
      this._setEtat(ETAT_FLUX.TRANSITION);
      this.emetteur.emit('transition', { vers: phase + 1 });
    }
  }

  continuerTransition() { // bouton « Continuer » du panneau de transition (GDD #2 R8)
    if (this.etat !== ETAT_FLUX.TRANSITION) return;
    this.phaseCourante += 1;
    this._setEtat(ETAT_FLUX.PHASE);
    this.emetteur.emit('phaseDebut', { phase: this.phaseCourante, guidage: false });
  }

  // ————— Victoire → beat final → résumé → certificat (GDD #5, GDD #7) —————

  _victoire() { // 12/12 → beat final AVANT la victoire (GDD #7 R-BEAT-3 : seul point d'entrée = jauge pleine)
    const beat = this.contenu.beats_narratifs.find((b) => b.phase === 3);
    this._setEtat(ETAT_FLUX.BEAT_FIN);
    this.emetteur.emit('beatFin', { texte: beat.texte }); // JSON tel quel ; interface « Le légat » côté scène
  }

  continuerBeatFinal() { // bouton « Continuer » du panneau du beat (GDD #7 R-BEAT-3 : seule sortie)
    if (this.etat !== ETAT_FLUX.BEAT_FIN) return;
    this._setEtat(ETAT_FLUX.VICTOIRE);
    this.emetteur.emit('victoire', { nom: this.nom });
  }

  voirBilan() { // bouton « Voir mon bilan » → résumé (GDD #6 R-PS-4)
    if (this.etat !== ETAT_FLUX.VICTOIRE) return;
    this._setEtat(ETAT_FLUX.RESUME);
    this.emetteur.emit('resume', this.donneesResume());
  }

  ouvrirCertificat() { // bouton « Obtenir le certificat » du résumé (GDD #7 R-CER-1 : seule entrée)
    if (this.etat !== ETAT_FLUX.RESUME) return;
    this._setEtat(ETAT_FLUX.CERTIFICAT);
    this.emetteur.emit('certificat', { nom: this.nom, foyer: this.foyer, releves: this.releves }); // valeurs de la session (R-CER-3) + détail par question (avenant C GDD #7)
  }

  revenirAuResume() { // bouton « Retour au bilan » du certificat (GDD #7 R-CER-1 : retour possible)
    if (this.etat !== ETAT_FLUX.CERTIFICAT) return;
    this._setEtat(ETAT_FLUX.RESUME);
    this.emetteur.emit('resume', this.donneesResume()); // le résumé se rouvre tel quel
  }

  donneesResume() { // GDD #5 R-RÉ-8 — interface de données flux → résumé.
    return {
      nom: this.nom,
      X: this.X,
      totalErreurs: this.totalErreurs,
      questionsRatees: this.premiersEchecs.map((cle) => this._entreeResume(cle)),
    };
  }

  _entreeResume(cle) { // contexte + question + bonnes réponses + explication — JSON tel quel (R-RÉ-3).
    const [id, partie] = cle.split(':');
    if (partie === 'evt') {
      const evt = evenementParId(this.contenu, id);
      return {
        contexte: `Événement : ${evt.titre}`, question: evt.question,
        bonnesReponses: evt.bonnes_reponses, explication: evt.explication,
      };
    }
    const infra = infrastructureParId(this.contenu, id);
    if (partie === 'q1') {
      return {
        contexte: `${infra.nom} — aspect de la société`, question: this.contenu.parametres.question_aspect_template,
        bonnesReponses: infra.q1.bonnes_reponses, explication: infra.q1.explication,
      };
    }
    return {
      contexte: `${infra.nom} — connaissance`, question: infra.q2.question,
      bonnesReponses: infra.q2.bonnes_reponses, explication: infra.q2.explication,
    };
  }

  // Relevé par question pour le certificat de complétion (directive enseignant 2026-12-17 — avenant C
  // GDD #7, remplace R-CER-5 « célébration sans note »). tentatives = essais ratés + le clic juste final ;
  // le contexte réutilise _entreeResume (format identique au bilan, GDD #5 R-RÉ-3).
  _consignerReleve(cle, essais) {
    this.releves.push({ contexte: this._entreeResume(cle).contexte, tentatives: essais + 1 });
  }

  // ————— Rejouer (GDD #2 R13 : reset complet, nom + foyer conservés → Lettre) —————

  rejouer() { // accessible depuis le résumé ET le certificat (GDD #7 R-CER-1)
    if (this.etat !== ETAT_FLUX.RESUME && this.etat !== ETAT_FLUX.CERTIFICAT) return;
    this.reinitialiser();
    this._setEtat(ETAT_FLUX.LETTRE);
    this.emetteur.emit('rejouer'); // la scène remet la ville/menu/jauge à zéro
    this.emetteur.emit('lettre', { lettre: this.contenu.parametres.lettre_legat });
  }

  _setEtat(etat) {
    this.etat = etat;
    this.emetteur.emit('etat', etat);
  }

  _construitsDePhase(phase) {
    return this.contenu.infrastructures.filter((i) => i.phase === phase && this.construits.has(i.id)).length;
  }
}
