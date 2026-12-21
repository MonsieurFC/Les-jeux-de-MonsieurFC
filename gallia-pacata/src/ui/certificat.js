// Certificat imprimable en overlay DOM (GDD #7 R-CER) — texte 100 % JSON (contenu.certificat),
// jamais de texte pédagogique en dur (R15). Aperçu en direct : chaque frappe remplace {nom}/{foyer}
// dans le corps affiché (R-CER-3). L'impression (@media print, index.html) ne garde que la feuille.
// v15 (2026-12-17, directive enseignant) : look tablette de pierre romaine — calcaire beige généré
// en code (graine fixe → texture identique à chaque ouverture, aucune image externe), cadre en
// retrait et capitales incisées posés par le CSS de index.html.

function dateDuJour() { // locale fr-CA, ex. « 4 décembre 2026 » — générée à l'ouverture (jamais en JSON)
  return new Intl.DateTimeFormat('fr-CA', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
}

// Tablette de calcaire beige : marbrures, grain fin, fissures et patine d'usure. PRNG mulberry32
// à graine fixe (pas de Math.random → reproductible comme le reste du rendu). Générée une seule
// fois puis mise en cache ; renvoie une data-URL PNG posée en background par construireCertificat.
let _texturePierre = null;
function texturePierre() {
  if (_texturePierre) return _texturePierre;
  const W = 680, H = 620;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  let g = 0x9e3779b9;
  const rnd = () => {
    g |= 0; g = (g + 0x6d2b79f5) | 0;
    let t = Math.imul(g ^ (g >>> 15), 1 | g);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const base = ctx.createLinearGradient(0, 0, W * 0.3, H); // lumière venant du haut-gauche
  base.addColorStop(0, '#ddcfb2'); base.addColorStop(0.5, '#d6c8ab'); base.addColorStop(1, '#cfc0a0');
  ctx.fillStyle = base; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 26; i++) { // marbrures larges — taches douces claires/sombres
    const x = rnd() * W, y = rnd() * H, r = 40 + rnd() * 120;
    const tache = ctx.createRadialGradient(x, y, 0, x, y, r);
    tache.addColorStop(0, rnd() > 0.5 ? 'rgba(238,228,204,0.20)' : 'rgba(150,128,92,0.14)');
    tache.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = tache; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  for (let i = 0; i < 5200; i++) { // grain fin du calcaire
    const x = rnd() * W, y = rnd() * H, s = rnd() < 0.85 ? 1 : 2;
    ctx.fillStyle = rnd() > 0.5 ? 'rgba(120,100,68,0.10)' : 'rgba(248,240,220,0.12)';
    ctx.fillRect(x, y, s, s);
  }
  ctx.strokeStyle = 'rgba(110,90,58,0.16)'; ctx.lineWidth = 1; // fissures discrètes
  for (let i = 0; i < 3; i++) {
    let x = rnd() * W, y = rnd() * H;
    ctx.beginPath(); ctx.moveTo(x, y);
    const seg = 5 + Math.floor(rnd() * 5);
    for (let s = 0; s < seg; s++) { x += (rnd() - 0.5) * 90; y += (rnd() - 0.3) * 60; ctx.lineTo(x, y); }
    ctx.stroke();
  }
  const vig = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.72);
  vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(96,76,46,0.22)'); // patine : bords usés
  ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H);
  _texturePierre = cv.toDataURL('image/png');
  return _texturePierre;
}

// R-CER-3 : nom vide → substituer « Gouverneur seul » sans ponctuation orpheline.
function corpsAperçu(corps, nom, foyer) {
  const n = (nom || '').trim() || 'Gouverneur seul';
  let texte = corps.split('{nom}').join(n).split('{foyer}').join((foyer || '').trim() || '—');
  return texte.replace(/\s+,/g, ',').replace(/ {2,}/g, ' ').trim(); // filet anti-ponctuation orpheline
}

export function construireCertificat(conteneur, { contenu, nom, foyer, releves, onRetour, onRejouer }) {
  conteneur.innerHTML = '';
  const c = contenu.parametres.certificat; // section validée par l'enseignant (GDD #7 R-CER-5)

  const feuille = document.createElement('div');
  feuille.className = 'carte certificat'; // .certificat → format page @media print (index.html)
  feuille.style.backgroundImage = `url(${texturePierre()})`; // v15 : calcaire par-dessus le fond CSS
  feuille.style.backgroundSize = 'cover';

  const titre = document.createElement('h1');
  titre.textContent = c.titre;
  feuille.appendChild(titre);

  const corps = document.createElement('p');
  corps.className = 'cert-corps';
  feuille.appendChild(corps);

  // Détail par question (directive enseignant 2026-12-17 — avenant C GDD #7, remplace R-CER-5 « sans note »).
  // Données venues du flux (releves), jamais du JSON (figé) ; libellés = chaînes d'interface (patron R-PAN-7).
  // Section omise si le relevé est absent (rétro-compat : appelants anciens sans releves).
  if (Array.isArray(releves) && releves.length > 0) {
    const tentativesTotales = releves.reduce((somme, r) => somme + r.tentatives, 0);
    const section = document.createElement('div');
    section.className = 'cert-releves';

    const titreSection = document.createElement('h2');
    titreSection.textContent = 'Résultats aux questions';
    section.appendChild(titreSection);

    const total = document.createElement('p');
    total.className = 'cert-releves-total';
    total.textContent = `${releves.length} questions · ${tentativesTotales} tentatives`;
    section.appendChild(total);

    const liste = document.createElement('ul');
    for (const r of releves) {
      const li = document.createElement('li');
      const contexte = document.createElement('span');
      contexte.className = 'releve-contexte';
      contexte.textContent = r.contexte;
      const resultat = document.createElement('span');
      resultat.className = 'releve-resultat';
      resultat.textContent = r.tentatives === 1 ? 'premier coup' : `${r.tentatives} tentatives`;
      li.append(contexte, resultat);
      liste.appendChild(li);
    }
    section.appendChild(liste);

    feuille.appendChild(section);
  }

  const pied = document.createElement('p');
  pied.className = 'cert-pied';
  pied.textContent = c.pied.split('{date}').join(dateDuJour()); // {date} remplacé à l'ouverture, jamais modifiable (R-CER-3)
  feuille.appendChild(pied);

  // Champs modifiables avant impression — jamais imprimés (aperçu substitué uniquement).
  const champs = document.createElement('div');
  champs.className = 'cert-champs';
  const champNom = document.createElement('input');
  champNom.placeholder = 'Ton nom';
  champNom.maxLength = 30;
  champNom.value = nom || ''; // valeurs de la session pré-remplies (R-CER-3)
  const selecteurFoyer = document.createElement('select');
  for (const f of contenu.parametres.foyers) {
    const option = document.createElement('option');
    option.value = f; option.textContent = `Foyer ${f}`;
    if (f === foyer) option.selected = true;
    selecteurFoyer.appendChild(option);
  }
  champs.append(champNom, selecteurFoyer);
  feuille.appendChild(champs);

  const majApercu = () => { corps.textContent = corpsAperçu(c.corps, champNom.value, selecteurFoyer.value); };
  champNom.addEventListener('input', majApercu);
  selecteurFoyer.addEventListener('change', majApercu);
  majApercu(); // premier rendu

  const actions = document.createElement('div');
  actions.className = 'cert-actions';
  const btnRetour = document.createElement('button');
  btnRetour.textContent = 'Retour au bilan';
  btnRetour.addEventListener('click', onRetour);
  const btnImprimer = document.createElement('button');
  btnImprimer.textContent = 'Imprimer / PDF';
  btnImprimer.className = 'principal';
  btnImprimer.addEventListener('click', () => window.print()); // dialogue natif du navigateur (R-CER-4)
  const btnRejouer = document.createElement('button');
  btnRejouer.textContent = 'Rejouer';
  btnRejouer.addEventListener('click', onRejouer);
  actions.append(btnRetour, btnImprimer, btnRejouer);
  feuille.appendChild(actions);

  conteneur.appendChild(feuille);
}
