// src/ui/musique.js — Système de musique d'ambiance (GDD #8 avenant A — extension du système #16).
// Musique GÉNÉRATIVE dans le genre « Civilisation » : textures évolutives, instruments antiques
// (bourdon, lyre, tibia, tambour, chœur), trois arrangements qui évoluent avec la cité —
// « La conquête » (sparse, terrestre) → « L'intégration » (mixte) → « La romanisation » (pleine, lumineuse).
// Synthèse WebAudio pure (R-A-1 étendu) : aucun fichier, aucun CDN, aucune requête — composition
// ORIGINALE, jamais une reproduction de la bande son de Civilisation (droits d'auteur Firaxis/Tin).
// Règles : R-A-3 (autoplay-safe : bus injecté par son.js au premier geste) · R-A-4 (le muet coupe
// via le gain maître) · R-A-7 (jamais nécessaire — la musique ne porte aucune information)
// · Pilier 2 (calme, jamais pressant ; toute panne audio reste silencieuse).
// Import sûr en Node (tests) : aucun accès window/AudioContext/document au niveau module.

// ————— Knobs de tuning (GDD #8 avenant A) —————

export const VOLUME_MUSIQUE = 0.5;        // bus musique AVANT le gain maître (0,4) — R-A-11 : sous les SFX
export const TEMPO = 60;                  // BPM — constant entre les phases (continuité musicale)
export const DUREE_BEAT = 60 / TEMPO;     // 1 s
const LOOKAHEAD = 5;                      // s — le planificateur annonce les battements (onglet caché → horizon étendu)
const INTERVALLE_TICK_MS = 500;

// ————— Matériel musical pur (testable en Node sans WebAudio) —————

// MIDI → fréquence (La4 = 69 = 440 Hz).
export function hz(mid) { return 440 * Math.pow(2, (mid - 69) / 12); }

// Gammes autour de Ré — éolien (mineur naturel) pour les phases 1-2, dorien pour la phase 3
// (B♮ au lieu de B♭) : la gamme s'illumine littéralement quand la cité se romanise.
export const ECHELLES = Object.freeze({
  eolien: Object.freeze([62, 64, 65, 67, 69, 70, 72, 74, 76, 77, 79, 81, 82, 84]), // D4 → C6
  dorien: Object.freeze([62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81, 83, 84]),
});

export function echelleDePhase(phase) {
  return phase === 3 ? ECHELLES.dorien : ECHELLES.eolien;
}

// Progression harmonique lente i–VI–III–VII en Ré (Dm → B♭ → F → C) — socle « épique historique »
// du genre ; un accord toutes les 2 mesures (8 s). Le bourdon Ré/La/SRé la survole sans collision.
export const PROGRESSION = Object.freeze([
  Object.freeze([50, 53, 57, 62]), // Dm — D3 F3 A3 D4
  Object.freeze([46, 50, 53, 58]), // B♭ — B♭2 D3 F3 B♭3
  Object.freeze([53, 57, 60, 65]), // F  — F3 A3 C4 F4
  Object.freeze([48, 55, 60, 64]), // C  — C3 G3 C4 E4
]);

// Arrangements par phase — densités et instrumentation (données pures, testées).
// Principe « Civilisation » : la texture s'épaissit avec les époques, le socle (bourdon + accords)
// ne bouge jamais — les trois phases restent la même musique, devenue plus riche.
export const CONFIGS_PHASE = Object.freeze({
  1: Object.freeze({
    titre: 'La conquête',
    lyre: Object.freeze({ densite: 0.5, registre: Object.freeze([62, 74]), mode: 'marche' }),
    tambour: Object.freeze({ densite: 0.55, battements: Object.freeze([0]) }),
    flute: null, // pas encore de tibia — le village gaulois est sparse
    choeur: false,
    souffleProbabilite: 0,
  }),
  2: Object.freeze({
    titre: "L'intégration",
    lyre: Object.freeze({ densite: 0.72, registre: Object.freeze([62, 76]), mode: 'mixte' }),
    tambour: Object.freeze({ densite: 0.6, battements: Object.freeze([0, 2]) }),
    flute: Object.freeze({ densite: 0.35, registre: Object.freeze([69, 81]) }),
    choeur: false,
    souffleProbabilite: 0,
  }),
  3: Object.freeze({
    titre: 'La romanisation',
    lyre: Object.freeze({ densite: 0.85, registre: Object.freeze([62, 79]), mode: 'arpeges' }),
    tambour: Object.freeze({ densite: 0.7, battements: Object.freeze([0, 2]) }),
    flute: Object.freeze({ densite: 0.55, registre: Object.freeze([69, 84]) }),
    choeur: true, // « aah » céleste — la Rome lumineuse
    souffleProbabilite: 0.07, // souffle de « cuivres » rare — le moment empire
  }),
});

function bornerIndex(i, longueur) { // rebond aux bords du registre — la mélodie ne « décroche » jamais
  if (longueur <= 1) return 0;
  let j = i;
  if (j < 0) j = -j;
  if (j >= longueur) j = 2 * (longueur - 1) - j;
  return Math.max(0, Math.min(longueur - 1, j));
}

// Phrase de lyre — marche aléatoire contrainte (72 % conjonctive, 28 % de sauts de 2-3 degrés),
// 1 à 5 notes, tient dans la mesure (4 temps). Fonction pure : rng en seed → reproductible (tests).
export function genererPhrase(echelle, { registre = [62, 79], rng = Math.random } = {}) {
  const [bas, haut] = registre;
  const candidats = echelle.filter((m) => m >= bas && m <= haut);
  if (candidats.length === 0) return [];
  const nbNotes = 2 + Math.floor(rng() * 4);
  const notes = [];
  let i = Math.floor(rng() * candidats.length);
  let beat = 0;
  for (let n = 0; n < nbNotes && beat < 3.5; n++) {
    const duree = Math.min([0.5, 1, 1.5, 2][Math.floor(rng() * 4)], 4 - beat);
    notes.push({ midi: candidats[i], beat, duree });
    beat += duree;
    const pas = rng() < 0.72
      ? (rng() < 0.5 ? 1 : -1)                          // marche à la degree voisine
      : (rng() < 0.5 ? 1 : -1) * (2 + Math.floor(rng() * 2)); // petit saut
    i = bornerIndex(i + pas, candidats.length);
  }
  return notes;
}

// Tons de l'accord dans le registre (octaves incluses), triés — base des arpèges.
export function tonsDansRegistre(accord, registre) {
  const [bas, haut] = registre;
  const tons = new Set();
  for (const m of accord) {
    for (let o = 0; o < 3; o++) {
      const m2 = m + 12 * o;
      if (m2 >= bas && m2 <= haut) tons.add(m2);
    }
  }
  return [...tons].sort((a, b) => a - b);
}

// Figure d'arpège — montée puis descente dans les tons de l'accord (3 à 6 noires, une par temps).
export function genererArpege(accord, registre = [62, 79], rng = Math.random) {
  const tons = tonsDansRegistre(accord, registre);
  if (tons.length < 2) return [];
  const sequence = [...tons];
  for (let k = tons.length - 2; k >= 1; k--) sequence.push(tons[k]);
  const nb = Math.min(sequence.length, 3 + Math.floor(rng() * 4));
  const notes = [];
  let beat = 0;
  for (let k = 0; k < nb; k++) {
    notes.push({ midi: sequence[k % sequence.length], beat, duree: 0.5 });
    beat += 0.5;
  }
  return notes;
}

// ————— Moteur (navigateur uniquement — tout passe par le bus injecté par son.js) —————

let busFournisseur = null; // () => { ctx, gainMaitre } | null — injecté par son.js (aucun import circulaire)
let tamponBruit = null;    // bruit blanc partagé par toutes les voix (créé une seule fois)

const etat = {
  actif: false,
  ctx: null,
  gainMusique: null,       // bus musique → gain maître (le muet coupe instantanément, R-A-4)
  phase: 1,
  phaseDemandee: 1,
  beatCourant: 0,
  tempsProchainBeat: 0,
  accordCourant: 0,
  phraseFinBeat: 0,
  finFlute: 0,
  tickId: null,
};

const stats = { demarragesIgnores: 0, accords: 0, notesLyre: 0, notesFlute: 0, tambours: 0, souffles: 0 };

export function configurerBus(fournisseur) { busFournisseur = fournisseur; }

export function statsMusique() {
  return { actif: etat.actif, phase: etat.phase, phaseDemandee: etat.phaseDemandee, ...stats };
}

// ————— Démarrage (autoplay-safe, R-A-3) —————

export function demarrerMusique() {
  if (etat.actif) return; // idempotent
  const fourni = busFournisseur ? busFournisseur() : null;
  if (!fourni || !fourni.ctx || !fourni.gainMaitre) {
    stats.demarragesIgnores += 1; // pas encore de geste utilisateur (R-A-3) — ignoré silencieusement
    return;
  }
  try {
    etat.ctx = fourni.ctx;
    etat.gainMusique = fourni.ctx.createGain();
    etat.gainMusique.gain.setValueAtTime(0.0001, fourni.ctx.currentTime);
    etat.gainMusique.connect(fourni.gainMaitre);
    // Fondu d'entrée 4 s — la musique arrive comme un souffle, jamais à sec (Pilier 2).
    etat.gainMusique.gain.linearRampToValueAtTime(VOLUME_MUSIQUE, fourni.ctx.currentTime + 4);
    creerBourdon();
    etat.actif = true;
    etat.phase = etat.phaseDemandee;
    etat.beatCourant = 0;
    etat.tempsProchainBeat = fourni.ctx.currentTime + 0.25;
    etat.tickId = setInterval(tick, INTERVALLE_TICK_MS);
  } catch {
    etat.actif = false; // panne silencieuse (Pilier 2) — le jeu continue sans musique
  }
}

export function changerPhaseMusique(phase) {
  const n = Number(phase);
  if (!CONFIGS_PHASE[n]) return; // phase inconnue → ignorée silencieusement (R-A-7)
  etat.phaseDemandee = n;
  if (!etat.actif) etat.phase = n; // pas encore démarrée : la phase sera prise au démarrage
}

export function reinitialiserMusique() { changerPhaseMusique(1); } // Rejouer : la campagne reprend à la conquête

export function emonterMusique() { // victoire — la musique s'ouvre (« triomphe »), puis revient au calme
  if (!etat.actif || !etat.gainMusique || !etat.ctx) return;
  try {
    const { ctx } = etat;
    const t = ctx.currentTime + 0.05;
    const g = etat.gainMusique.gain;
    g.cancelScheduledValues(t);
    g.setValueAtTime(Math.max(g.value, 0.0001), t);
    g.linearRampToValueAtTime(VOLUME_MUSIQUE * 1.5, t + 2);
    g.setValueAtTime(VOLUME_MUSIQUE * 1.5, t + 4.5);
    g.linearRampToValueAtTime(VOLUME_MUSIQUE, t + 8.5);
    souffle(t + 0.1, 6, 0.055); // souffle de « Rome » sous la fanfare
    stats.souffles += 1;
  } catch { /* silencieux — jamais bloquant */ }
}

// ————— Ordonnanceur (look-ahead : les battements sont planifiés à l'avance, jamais par frame) —————

function horizonSecondes() {
  // Onglet caché bridé (timers ~1/min) : l'horizon s'étend pour que chaque réveil planifie
  // largement assez de musique — pas de coupure pendant un changement d'onglet en classe.
  if (typeof document !== 'undefined' && document.hidden) return 90;
  return LOOKAHEAD;
}

function tick() {
  if (!etat.actif || !etat.ctx) return;
  const { ctx } = etat;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {}); // politique autoplay (comme les SFX)
  const horizon = ctx.currentTime + horizonSecondes();
  while (etat.tempsProchainBeat < horizon) {
    planifierBeat(etat.tempsProchainBeat, etat.beatCourant);
    etat.beatCourant += 1;
    etat.tempsProchainBeat += DUREE_BEAT;
  }
}

function accordEntendant() { // l'accord qui sonne en ce moment (changement toutes les 8 beats)
  return PROGRESSION[(etat.accordCourant - 1 + PROGRESSION.length) % PROGRESSION.length];
}

function planifierBeat(t, beat) {
  const { ctx } = etat;
  if (t < ctx.currentTime - 0.05) return; // rattrapage après suspension : jamais dans le passé
  const dansMesure = beat % 4;
  const config = CONFIGS_PHASE[etat.phase];

  // Le changement de phase s'applique à la MESURE suivante — continuité musicale, jamais de coupure nette (R-A-10).
  if (dansMesure === 0 && etat.phaseDemandee !== etat.phase) etat.phase = etat.phaseDemandee;

  if (beat < 4) return; // entrée progressive : le bourdon seul d'abord (texture évolutive « Civilisation »)

  // Accord toutes les 2 mesures — rythme harmonique lent.
  if (beat % 8 === 4) {
    const accord = PROGRESSION[etat.accordCourant % PROGRESSION.length];
    accorder(t, accord, 8);
    if (config.choeur) choeur(t, accord, 8);
    etat.accordCourant += 1;
    stats.accords += 1;
  }

  // Tambour — doux, jamais pressant (Pilier 2).
  if (config.tambour.battements.includes(dansMesure) && Math.random() < config.tambour.densite) {
    tambour(t, dansMesure === 0 ? 0.13 : 0.085);
    stats.tambours += 1;
  }

  // Lyre — phrase générative, départ aux temps 1 ou 3 de la mesure.
  if ((dansMesure === 0 || dansMesure === 2) && beat >= etat.phraseFinBeat
    && Math.random() < config.lyre.densite / 2) {
    demarrerPhrase(t, beat, config);
  }

  // Tibia — notes tenues occasionnelles (phases 2-3).
  if (beat >= 12 && config.flute && beat >= etat.finFlute && Math.random() < config.flute.densite / 8) {
    const candidats = echelleDePhase(etat.phase)
      .filter((m) => m >= config.flute.registre[0] && m <= config.flute.registre[1]);
    if (candidats.length > 0) {
      const mid = candidats[Math.floor(Math.random() * candidats.length)];
      const duree = 3 + Math.floor(Math.random() * 4); // 3 à 6 temps
      flute(t, mid, duree);
      etat.finFlute = beat + duree;
      stats.notesFlute += 1;
    }
  }

  // Souffle de « cuivres » — rare, phase 3 seulement : le moment « Rome ».
  if (dansMesure === 0 && beat >= 20 && Math.random() < config.souffleProbabilite) {
    souffle(t, 7);
    stats.souffles += 1;
  }
}

function demarrerPhrase(t, beat, config) {
  const mode = config.lyre.mode;
  const notes = (mode === 'arpeges' || (mode === 'mixte' && Math.random() < 0.55))
    ? genererArpege(accordEntendant(), config.lyre.registre)
    : genererPhrase(echelleDePhase(etat.phase), { registre: config.lyre.registre });
  let fin = 0;
  for (const n of notes) {
    pincer(t + n.beat * DUREE_BEAT, n.midi, 1.5 + n.duree * 0.5);
    fin = Math.max(fin, n.beat + n.duree);
  }
  etat.phraseFinBeat = beat + fin;
  stats.notesLyre += notes.length;
}

// ————— Voix (synthèse pure — une-shot auto-libérés, sauf le bourdon qui tient la page) —————

function tamponBruitCree() {
  if (tamponBruit) return tamponBruit;
  const { ctx } = etat;
  tamponBruit = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const donnees = tamponBruit.getChannelData(0);
  for (let i = 0; i < donnees.length; i++) donnees[i] = Math.random() * 2 - 1;
  return tamponBruit;
}

// Bourdon — D2 + A2 + D3, « respirant » par LFO lent (~0,06 Hz) : le socle qui ne bouge jamais,
// le fil qui coud les trois phases ensemble (comme un thème de Civilisation par-delà les âges).
function creerBourdon() {
  const { ctx } = etat;
  const gain = ctx.createGain();
  gain.gain.value = 0.055;
  const filtre = ctx.createBiquadFilter();
  filtre.type = 'lowpass';
  filtre.frequency.value = 320;
  gain.connect(filtre).connect(etat.gainMusique);
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  lfo.frequency.value = 0.06;
  lfoGain.gain.value = 0.018;
  lfo.connect(lfoGain).connect(gain.gain);
  lfo.start();
  for (const [mid, pic, det] of [[38, 0.5, -3], [45, 0.35, 3], [50, 0.22, 5]]) {
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = hz(mid);
    osc.detune.value = det; // léger décalage — chaleureux, jamais dur
    const v = ctx.createGain();
    v.gain.value = pic;
    osc.connect(v).connect(gain);
    osc.start();
  }
}

// Lyre / cithare — corde pincée : triangles désaccordés + lame de sawtooth, lowpass qui s'adoucit
// en mourant. Le timbre « antique » du jeu.
function pincer(t, mid, duree, gainPic = 0.2) {
  const { ctx } = etat;
  const freq = hz(mid);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(gainPic, t + 0.012); // pincement doux — jamais agressif
  env.gain.exponentialRampToValueAtTime(0.0001, t + duree);
  const filtre = ctx.createBiquadFilter();
  filtre.type = 'lowpass';
  filtre.frequency.setValueAtTime(Math.min(6000, freq * 8), t);
  filtre.frequency.exponentialRampToValueAtTime(Math.max(300, freq * 2), t + duree);
  filtre.connect(env).connect(etat.gainMusique);
  for (const [type, det, pic] of [['triangle', -3, 1], ['sawtooth', 4, 0.3], ['triangle', 7, 0.18]]) {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = freq;
    osc.detune.value = det;
    const v = ctx.createGain();
    v.gain.value = pic;
    osc.connect(v).connect(filtre);
    osc.start(t);
    osc.stop(t + duree + 0.1); // le nœud se libère seul (R-A-7 : pas de fuite)
  }
}

// Tibia / flûte — souffle vibré : sinusoïde + harmonique faible, vibrato 5 Hz, bruit de souffle.
function flute(t, mid, duree, gainPic = 0.1) {
  const { ctx } = etat;
  const freq = hz(mid);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, t);
  env.gain.linearRampToValueAtTime(gainPic, t + 0.12); // attaque soufflée
  env.gain.setValueAtTime(gainPic, Math.max(t + 0.15, t + duree - 0.25));
  env.gain.exponentialRampToValueAtTime(0.0001, t + duree);
  env.connect(etat.gainMusique);
  const vib = ctx.createOscillator();
  const vibGain = ctx.createGain();
  vib.frequency.value = 5;
  vibGain.gain.value = freq * 0.008; // vibrato discret
  vib.connect(vibGain);
  for (const [type, pic, demi] of [['sine', 1, 0], ['triangle', 0.22, 12]]) {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = hz(mid + demi);
    vibGain.connect(osc.frequency);
    const v = ctx.createGain();
    v.gain.value = pic;
    osc.connect(v).connect(env);
    osc.start(t);
    osc.stop(t + duree + 0.1);
  }
  vib.start(t);
  vib.stop(t + duree + 0.1);
  const respiration = ctx.createBufferSource(); // souffle de l'instrumentiste
  respiration.buffer = tamponBruitCree();
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = freq * 2;
  f.Q.value = 1.5;
  const g = ctx.createGain();
  g.gain.value = 0.25;
  respiration.connect(f).connect(g).connect(env);
  respiration.start(t);
  respiration.stop(t + duree + 0.1);
}

// Tambour (tambour de cadre / tympanum) — frappe feutrée : sinusoïde qui détend (150 → 52 Hz)
// + bruit très court passé grave. Jamais pressant (Pilier 2).
function tambour(t, gainPic) {
  const { ctx } = etat;
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(150, t);
  osc.frequency.exponentialRampToValueAtTime(52, t + 0.12); // peau qui détend
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(gainPic, t + 0.008);
  env.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
  osc.connect(env).connect(etat.gainMusique);
  osc.start(t);
  osc.stop(t + 0.35);
  const peau = ctx.createBufferSource();
  peau.buffer = tamponBruitCree();
  const f = ctx.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = 240;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gainPic * 0.5, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
  peau.connect(f).connect(g).connect(etat.gainMusique);
  peau.start(t);
  peau.stop(t + 0.08);
}

// Nappe — accord à attaque lente, relâchement qui chevauche le suivant : tapis harmonique continu.
function accorder(t, midis, duree, gainParVoix = 0.05, attaque = 1.8) {
  const { ctx } = etat;
  for (const mid of midis) {
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = hz(mid);
    osc.detune.value = Math.random() * 6 - 3;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(gainParVoix, t + attaque);
    env.gain.setValueAtTime(gainParVoix, t + duree - 1.2);
    env.gain.exponentialRampToValueAtTime(0.0001, t + duree + 0.8); // chevauche le prochain accord
    const filtre = ctx.createBiquadFilter();
    filtre.type = 'lowpass';
    filtre.frequency.value = 900;
    osc.connect(env).connect(filtre).connect(etat.gainMusique);
    osc.start(t);
    osc.stop(t + duree + 1);
  }
}

// Chœur céleste (phase 3) — octave + quinte du haut de l'accord, très doux, attaque très lente :
// la Rome lumineuse sans jamais tomber dans le pathos.
function choeur(t, midis, duree) {
  const { ctx } = etat;
  const haut = midis[midis.length - 1];
  for (const mid of [haut + 12, haut + 19]) {
    for (const det of [-5, 5]) {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = hz(mid);
      osc.detune.value = det;
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(0.02, t + 3);
      env.gain.setValueAtTime(0.02, t + duree - 1.5);
      env.gain.exponentialRampToValueAtTime(0.0001, t + duree + 1);
      osc.connect(env).connect(etat.gainMusique);
      osc.start(t);
      osc.stop(t + duree + 1.2);
    }
  }
}

// Souffle de « cuivres » — pile de sawtooth passée grave qui s'ouvre lentement : le moment
// empire rare (phase 3), et le triomphe de la victoire.
function souffle(t, duree = 6, gainPic = 0.07) {
  const { ctx } = etat;
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, t);
  env.gain.linearRampToValueAtTime(gainPic, t + duree * 0.4);
  env.gain.linearRampToValueAtTime(0.0001, t + duree);
  const filtre = ctx.createBiquadFilter();
  filtre.type = 'lowpass';
  filtre.Q.value = 1.1;
  filtre.frequency.setValueAtTime(220, t);
  filtre.frequency.linearRampToValueAtTime(750, t + duree * 0.5); // ouverture lente
  filtre.connect(env).connect(etat.gainMusique);
  for (const [mid, pic] of [[38, 1], [45, 0.7], [50, 0.5], [57, 0.35]]) { // D2+A2+D3+A3 — « Rome »
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = hz(mid);
    osc.detune.value = Math.random() * 8 - 4;
    const v = ctx.createGain();
    v.gain.value = pic * 0.3;
    osc.connect(v).connect(filtre);
    osc.start(t);
    osc.stop(t + duree + 0.2);
  }
}