/* ===== T1 mobile : commandes tactiles du mode « carte » + plein écran =====
   Charge APRÈS js/jeu.js (scripts classiques : let/const/functions top-level de jeu.js —
   CKEYS, carteJump, carteAction, carteEsc — sont accessibles ici comme dans un navigateur).

   Contraintes d'architecture (non négociables) :
   • Un SEUL comportement clavier/tactile : les boutons appellent exactement les mêmes
     fonctions que le keydown de jeu.js (carteJump / carteAction / carteEsc, marche via
     CKEYS « a »/« d ») — zéro logique dupliquée, zéro divergence possible.
   • Synchronisation d'affichage via uiOnMode(mode, !!CP), appelé par _uiSync() de jeu.js
     aux transitions de mode (pas de boucle rAF : le harnais headless réclame __raf pour
     ses propres frames).
   • Dégradé gracieux : tout accès DOM/API est protège — le sandbox vm de tools/test.js
     (ni navigator, ni matchMedia, ni classList) charge ce script sans erreur. */

/* ---------- utilitaires ---------- */
function $(id) { try { return document.getElementById(id); } catch (e) { return null; } }
const $touch = $("touch"), $rot = $("rotHint"), $btnFS = $("btnFS");
const $tcL = $("tcLeft"), $tcR = $("tcRight"), $tcJ = $("tcJump"), $tcA = $("tcAct"), $tcM = $("tcMenu");

/* Détection tactile : pointer:coarse, ontouchstart, ou maxTouchPoints > 0.
   Seam de test setTouchForce(v) : force la réponse (tools/test.js — le sandbox n'a pas
   de navigateur, donc aucun de ces signaux naturels n'existe). */
let _touchForce = null;                       /* null = détection naturelle ; true/false = forcé */
function setTouchForce(v) { _touchForce = (v === undefined || v === null) ? null : !!v; return hasTouch(); }
function hasTouch() {
  if (_touchForce !== null) return _touchForce;
  try { if (typeof window !== "undefined" && typeof window.matchMedia === "function" &&
           window.matchMedia("(pointer: coarse)").matches) return true; } catch (e) {}
  try { if (typeof window !== "undefined" && ("ontouchstart" in window)) return true; } catch (e) {}
  try { if (typeof navigator !== "undefined" && navigator.maxTouchPoints > 0) return true; } catch (e) {}
  return false;
}

/* Orientation portrait : l'astuce « tourne ton téléphone » n'a de sens que debout, en carte. */
function isPortrait() {
  try {
    if (typeof window === "undefined") return false;
    return typeof window.innerWidth === "number" && typeof window.innerHeight === "number" &&
           window.innerHeight > window.innerWidth;
  } catch (e) { return false; }
}

/* ---------- point d'entrée de synchro — appelé par _uiSync() de jeu.js ----------
   S11 : la couche tactile s'affiche aussi en carte d'Athènes (mode "carte_ville") —
   mais seulement le bouton ↩ (tcMenu → carteEsc = annulation) ; les commandes de
   déplacement/action (tcLeft/tcRight/tcJump/tcAct) restent masquées (le joueur est gelé
   sur la carte, la sélection s'y fait à la souris/clavier). */
function uiOnMode(m, hasCp) {
  const inZone = (m === "carte") && !!hasCp && hasTouch();
  const inMap = (m === "carte_ville") && !!hasCp && hasTouch();
  const on = inZone || inMap;
  if ($touch) $touch.hidden = !on;
  if ($rot) $rot.hidden = !(inZone && isPortrait());       /* l'astuce orientation n'a de sens qu'en zone */
  if ($tcL) $tcL.hidden = !inZone;
  if ($tcR) $tcR.hidden = !inZone;
  if ($tcJ) $tcJ.hidden = !inZone;
  if ($tcA) $tcA.hidden = !inZone;
  if ($tcM) $tcM.hidden = !on;
  if (!on) {                                 /* masquage : relâche les marches maintenues (équivalent keyup) */
    try { CKEYS.delete("a"); CKEYS.delete("d"); } catch (e) {}
  }
}

/* ---------- bindings des boutons (un seul événement par action — jamais pointerdown + click
   sur le même bouton : risque de double-déclenchement) ---------- */
function _hold(el, key) {                    /* ◀ / ▶ : marche maintenue → CKEYS (« a » = gauche AZERTY/QWERTY, « d » = droite) */
  if (!el || typeof el.addEventListener !== "function") return;
  const down = (e) => { try { e && e.preventDefault(); } catch (_e) {} try { CKEYS.add(key); } catch (_e2) {} };
  const up = () => { try { CKEYS.delete(key); } catch (_e3) {} };
  el.addEventListener("pointerdown", down);
  el.addEventListener("pointerup", up);
  el.addEventListener("pointercancel", up);
  el.addEventListener("pointerleave", up);   /* doigt sorti du bouton → arrêt (pas besoin de pointer capture ici) */
}
function _tap(el, fn) {                       /* Z / E / ↩ : action immédiate à l'appui (pointerdown seul) */
  if (!el || typeof el.addEventListener !== "function") return;
  el.addEventListener("pointerdown", (e) => { try { e && e.preventDefault(); } catch (_e) {} try { fn(); } catch (_e2) {} });
}
_hold($tcL, "a");   /* gauche */
_hold($tcR, "d");   /* droite */
_tap($tcJ, () => carteJump());                 /* Z : saut (même garde que le clavier : au sol / pas de fondu) */
_tap($tcA, () => carteAction());               /* E : action universelle (PNJ → porte → accusé) */
_tap($tcM, () => carteEsc());                  /* ↩ menu : Échap en carte (dialogue ouvert → valider/fermer ; sinon retour from) */

/* Suppression du menu contextuel au long-appui sur la couche tactile. */
if ($touch && typeof $touch.addEventListener === "function") {
  $touch.addEventListener("contextmenu", (e) => { try { e && e.preventDefault(); } catch (_e) {} });
}

/* ---------- plein écran : API native (requestFullscreen + préfixes) avec repli CSS html.fs ----------
   La classe « fs » sur <html> est la source unique de mise en page (plein écran natif ET
   repli) — les règles CSS sont identiques dans les deux cas. L'état logique suit l'intention
   utilisateur ; fullscreenchange resynchronise si le navigateur sort du plein écran (Échap). */
let _fsOn = false;                           /* intention plein écran (API native OU repli CSS) — source unique d'état UI */
let _fsNative = false;                       /* l'API native est effectivement engagée ? */
function _cssFs(on) {                        /* html.fs : mise en page « plein écran » (protégé sandbox) */
  try {
    const el = document && document.documentElement;
    if (!el || typeof el.classList !== "object") return false;
    on ? el.classList.add("fs") : el.classList.remove("fs");
    return true;
  } catch (e) { return false; }
}
function _fsLabel(on) {                      /* libellé du bouton selon l'état */
  try { if ($btnFS && "textContent" in $btnFS) $btnFS.textContent = on ? "✕ Quitter le plein écran" : "⛶ Plein écran"; } catch (e) {}
}
function toggleFs() {
  if (!_fsOn) {
    /* ENTRÉE : on tente l'API native ; la classe CSS s'applique toujours (repli pur si refus/absence). */
    _fsNative = false;
    try {
      const el = document && document.documentElement;
      let p = null;
      if (el && typeof el.requestFullscreen === "function") p = el.requestFullscreen();
      else if (el && typeof el.webkitRequestFullscreen === "function") el.webkitRequestFullscreen.call(el);
      if (p) { _fsNative = true; if (typeof p.then === "function") p.catch(() => {}); }   /* refus → le repli CSS tient seul */
    } catch (e) {}
    _cssFs(true);
    _fsLabel(true);
    _fsOn = true;
  } else {
    /* SORTIE : on quitte l'API native si engagée, puis on retire la classe CSS quel que soit le mode. */
    try {
      const d = document;
      if (d && typeof d.exitFullscreen === "function") d.exitFullscreen();
      else if (d && typeof d.webkitExitFullscreen === "function") d.webkitExitFullscreen.call(d);
    } catch (e) {}
    _fsNative = false;
    _cssFs(false);
    _fsLabel(false);
    _fsOn = false;
  }
}

/* Bouton #btnFS : une seule voie d'entrée — clic → toggleFs() (native + repli CSS gérés dedans). */
if ($btnFS && typeof $btnFS.addEventListener === "function") {
  $btnFS.addEventListener("click", () => { try { toggleFs(); } catch (_e) {} });
}

/* Synchronisation si la sortie plein écran est ordonnée par le navigateur (Échap du système). */
try {
  const d = document;
  if (d && typeof d.addEventListener === "function") {
    const onNativeChange = () => {
      /* Sortie ordonnée par le navigateur (Échap du système) : resynchroniser l'intention + la classe CSS. */
      if (!_fsOn || !_fsNative) return;
      let full = false;
      try { full = !!(document.fullscreenElement || document.webkitFullscreenElement); } catch (_e) {}
      if (!full) { _fsNative = false; _cssFs(false); _fsLabel(false); _fsOn = false; }
    };
    d.addEventListener("fullscreenchange", onNativeChange);
    if (d.webkitFullscreenElement !== undefined) d.addEventListener("webkitfullscreenchange", onNativeChange);
  }
} catch (e) {}
