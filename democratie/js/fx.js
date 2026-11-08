"use strict";

/* ---------- FX : "juice" (Phase 3) — autonome, ZÉRO allocation par frame ----------
   Registre de tremblement + particules paramétriques (position = f(temps depuis
   l'apparition). Aucun tableau créé pendant le rendu : palettes constantes. */
const FX_GOLD = ["#ffe9a8", "#f2c14e", "#ffd97a"];
const FX_FAIL = ["#ff8a64", "#d9603f", "#7a5aa8"];
const FX_CONF = ["#f2c14e", "#ff8a64", "#3fb8ad", "#7a5aa8", "#f3e6c4", "#ffe9a8"];
const FX_FIG  = ["#d9603f", "#3f9a86", "#7a5aa8", "#f2c14e"];
/* LOT C : palettes supplémentaires pour ambiances discrètes (zéro allocation) */
const FX_DUST = ["#b9ad92", "#8a7a54", "#6a5a3a"];
const FX_LEAF = ["#7aa03a", "#4a7a2a", "#5a8a32"];
const FX_SPARK = ["#f2c14e", "#ffe9a8"];
const FX = {
  sh:    { on: false, t0: 0, dur: 0, mag: 0 },
  pop:   { on: false, t0: 0, dur: 0.16 },
  burst: { on: false, t0: 0, dur: 0.5, n: 0, x: 0, y: 0, gold: true },
  lastWrong: false,
  lastPhase: ""
};
/* LOT POLISH P2 : respect de prefers-reduced-motion — pas de secousse d'écran (zéro coût sinon) */
const _RM = (typeof matchMedia === "function") ? matchMedia("(prefers-reduced-motion: reduce)").matches : false;
function shake(px, ms) { if (_RM) return; FX.sh.on = true; FX.sh.t0 = tGlobal; FX.sh.dur = (ms || 260) / 1000; FX.sh.mag = px; }
function fxPop() { FX.pop.on = true; FX.pop.t0 = tGlobal; }
function fxBurst(x, y, n, dur, gold) {
  FX.burst.on = true; FX.burst.t0 = tGlobal; FX.burst.dur = dur;
  FX.burst.n = n; FX.burst.x = x; FX.burst.y = y; FX.burst.gold = gold;
}
/* à appeler juste après X.save() : décale l'ensemble (valeurs entières, décroissance exp.) */
function fxShakeApply() {
  if (!FX.sh.on) return;
  const e = tGlobal - FX.sh.t0;
  if (e < 0 || e >= FX.sh.dur) { FX.sh.on = false; return; }
  const a = FX.sh.mag * Math.exp(-e * 7);
  X.translate(Math.round(Math.sin(e * 61) * a), Math.round(Math.cos(e * 88) * a));
}
/* éclat de particules 2×2 (entiers) — paramétrique, sans tableau par frame */
function drawBurst() {
  const b = FX.burst;
  if (!b.on) return;
  const e = tGlobal - b.t0;
  if (e < 0 || e >= b.dur) { b.on = false; return; }
  const cols = b.gold ? FX_GOLD : FX_FAIL;
  for (let i = 0; i < b.n; i++) {
    const ang = i * 1.2566371 + (i & 1) * 0.4;
    const spd = 16 + (i % 5) * 5;
    const gx = Math.round(b.x + Math.cos(ang) * spd * e);
    const gy = Math.round(b.y + Math.sin(ang) * spd * e + 46 * e * e);
    if (gx < 0 || gx > W - 2 || gy < 0 || gy > H - 2) continue;
    X.fillStyle = cols[i % cols.length];
    X.fillRect(gx, gy, 2, 2);
  }
}
