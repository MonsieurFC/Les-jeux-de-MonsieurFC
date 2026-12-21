// Résumé pédagogique en overlay DOM (GDD #6 R-PS-4, GDD #5 R-RÉ) — contenu JSON tel quel.

export function construireResume(conteneur, donnees, { onRejouer, onCertificat }) {
  conteneur.innerHTML = '';

  const carte = document.createElement('div');
  carte.className = 'carte resume';

  const titre = document.createElement('h1');
  titre.textContent = 'Bilan de la campagne';
  carte.appendChild(titre);

  const score = document.createElement('p');
  score.className = 'score';
  score.innerHTML = `Réussies du premier coup : <strong>${donnees.X}/12</strong><br>`
    + `Erreurs totales : <strong>${donnees.totalErreurs}</strong>`;
  carte.appendChild(score);

  if (donnees.questionsRatees.length > 0) {
    const rappel = document.createElement('p');
    rappel.className = 'rappel';
    rappel.textContent = 'Sur les questions ratées, voici ce qu\u2019il faut retenir :';
    carte.appendChild(rappel);

    for (const entree of donnees.questionsRatees) {
      const bloc = document.createElement('div');
      bloc.className = 'question-ratee';

      const contexte = document.createElement('p');
      contexte.className = 'contexte';
      contexte.textContent = entree.contexte;
      bloc.appendChild(contexte);

      const question = document.createElement('p');
      question.className = 'question';
      question.textContent = entree.question;
      bloc.appendChild(question);

      const bonnes = document.createElement('p');
      bonnes.className = 'bonne-reponse';
      bonnes.textContent = `Bonne réponse : ${entree.bonnesReponses.join(' et ')}`;
      bloc.appendChild(bonnes);

      const explication = document.createElement('p');
      explication.className = 'explication';
      explication.textContent = entree.explication;
      bloc.appendChild(explication);

      carte.appendChild(bloc);
    }
  } else {
    const sansErreur = document.createElement('p');
    sansErreur.className = 'rappel';
    sansErreur.textContent = 'Sans faute. Rome est impressionnée.';
    carte.appendChild(sansErreur);
  }

  // Boutons d'action (GDD #7 R-CER-1 : le certificat est accessible depuis le résumé ; Rejouer reste).
  const actions = document.createElement('div');
  actions.className = 'actions';
  if (onCertificat) {
    const btnCertificat = document.createElement('button');
    btnCertificat.textContent = 'Obtenir le certificat';
    btnCertificat.addEventListener('click', onCertificat);
    actions.appendChild(btnCertificat);
  }
  const bouton = document.createElement('button');
  bouton.textContent = 'Rejouer';
  bouton.addEventListener('click', onRejouer);
  actions.appendChild(bouton);
  carte.appendChild(actions);

  // Historique des campagnes (GDD #8 R-P-4/R-P-6) — lignes pré-formatées par src/core/historique.js ;
  // section masquée s'il n'y a aucune partie antérieure. Textes validés par l'enseignant (QO-1, 05-12).
  if (Array.isArray(donnees.historique) && donnees.historique.length > 0) {
    const section = document.createElement('div');
    section.className = 'historique';

    const titreHistorique = document.createElement('h2');
    titreHistorique.textContent = 'Vos dernières campagnes';
    section.appendChild(titreHistorique);

    for (const ligne of donnees.historique) {
      const paragraphe = document.createElement('p');
      paragraphe.className = 'ligne-campagne';
      paragraphe.textContent = ligne;
      section.appendChild(paragraphe);
    }
    carte.appendChild(section);
  }

  conteneur.appendChild(carte);
}
