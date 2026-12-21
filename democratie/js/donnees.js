"use strict";
/* ---------- S4 — archétypes 24 × 36 (4 templates procéduraux) ----------
   Chaque sprite pointe un template de lettres sémantiques ; les palettes SPRITES sont
   préservées par construction : chaque lettre se résout en [clé palette, teinte base|hi|lo],
   hi/lo étant des mixtes déterministes du ton de base. « O » = ombre au sol (derrière,
   sans liseré ni offset). Animation issue des templates (aucune frame manuelle) :
   décalages verticaux ANIM par groupes L/R/U — i0/i1 idle, w0–w3 marche ; B/D swaying du
   bloc bas. Z-order du raster : O → L → R → U (U au-dessus). Liseré or « Sea of Stars »
   sur les bords haut/gauche de l'occupation post-flip. */

const TEMPLATES = {
  A: [
    ".......HHHHHHHHHH.......",
    "......HHHHHHHHHHHH......",
    "......hhHHHHHHHHHH......",
    ".......nFFFFFFFFn.......",
    ".......nFnnFFnnFn.......",
    ".......nFwwFFwwFn.......",
    ".......nFwEFFEwFn.......",
    ".......nFFFmmFFFn.......",
    ".......nFFFFFFFFn.......",
    "...........FF...........",
    ".....ttTTTTTTTTTTuu.....",
    ".....ttTTTTTTTTTTuu.....",
    ".....SSSSSSSSSSSSss.....",
    ".....ttTTTTTTTTTTuu.....",
    ".....ttTTTTTTTTTTuu.....",
    ".....ttTTTTTTTTTTuu.....",
    ".....ttTTTTTTTTTTuu.....",
    ".....ttTTTTTTTTTTuu.....",
    ".....ttTTTTTTTTTTuu.....",
    "....ttTTTTTTTTTTTTuu....",
    "....uuuuuuuuuuuuuuuu....",
    ".......ffff..gggg.......",
    ".......ffff..gggg.......",
    ".......ffff..gggg.......",
    ".......ffff..gggg.......",
    ".......ffff..gggg.......",
    ".......ffff..gggg.......",
    ".......ffff..gggg.......",
    ".......ffff..gggg.......",
    ".......ffff..gggg.......",
    ".......ffff..gggg.......",
    ".......ffff..gggg.......",
    ".......ffff..gggg.......",
    "......ccccc..ddddd......",
    "......ccccc..ddddd......",
    "...OOOOOOOOOOOOOOOOOO...",
  ],
  B: [
    ".......HHHHHHHHHH.......",
    "......HHHHHHHHHHHH......",
    "......hhHHHHHHHHHH......",
    "......nnFFFFFFFFnn......",
    "......nnFnnFFnnFnn......",
    "......nnFwwFFwwFnn......",
    "......nnFwEFFEwFnn......",
    "......nnFFFmmFFFnn......",
    "......nnFFFFFFFFnn......",
    "......nn...FF...nn......",
    ".....qnnPPPPPPPPnnr.....",
    ".....qnnPPPPPPPPnnr.....",
    ".....qGGGGGGGGGGGsr.....",
    "......qqPPPPPPPPrr......",
    "......qqPPPPPPPPrr......",
    "......qqPPPPPPPPrr......",
    "......qqPPPPPPPPrr......",
    "......qqPPPPPPPPrr......",
    "......qqPPPPPPPPrr......",
    "......qqPPPPPPPPrr......",
    "......qqPPPPPPPPrr......",
    "......qqPPPPPPPPrr......",
    "......qqPPPPPPPPrr......",
    "......qqPPPPPPPPrr......",
    "......qqPPPPPPPPrr......",
    "......qqPPPPPPPPrr......",
    "......qqPPPPPPPPrr......",
    "......qqPPPPPPPPrr......",
    ".....qqPPPPPPPPPPrr.....",
    ".....qqPPPPPPPPPPrr.....",
    ".....qqPPPPPPPPPPrr.....",
    "......rrrrrrrrrrrr......",
    ".......ffff..gggg.......",
    ".......ffff..gggg.......",
    ".......ffff..gggg.......",
    "...OOOOOOOOOOOOOOOOOO...",
  ],
  C: [
    "..........RRRR..........",
    ".........RRRRRR.........",
    "........RRRRRRRR........",
    "......RRRRRRRRRRRR......",
    ".....RRRRRRRRRRRRRR.....",
    ".....rrrrrrrrrrrrrr.....",
    ".....GGGGGGGGGGGGGG.....",
    "......GGFFFFFFFFGG......",
    "......GGFEFFFFEFGG......",
    "......GGGFFFFFFGGG......",
    "...........FF...........",
    ".....ttAAAAAAAAAAuu.....",
    ".....ttAAAAAAAAAAuu.....",
    ".....BBBBBBbBBBBBnn.....",
    ".....ttAAAAAAAAAAuu.....",
    ".....ttAAAAAAAAAAuu.....",
    ".....ttAAAAAAAAAAuu.....",
    ".....ttAAAAAAAAAAuu.....",
    ".....ttAAAAAAAAAAuu.....",
    ".....ttAAAAAAAAAAuu.....",
    ".....ttAAAAAAAAAAuu.....",
    "....ttAAAAAAAAAAAAuu....",
    "....uuuuuuuuuuuuuuuu....",
    ".......kkkk..mmmm.......",
    ".......kkkk..mmmm.......",
    ".......kkkk..mmmm.......",
    ".......kkkk..mmmm.......",
    ".......kkkk..mmmm.......",
    ".......kkkk..mmmm.......",
    ".......kkkk..mmmm.......",
    ".......kkkk..mmmm.......",
    ".......kkkk..mmmm.......",
    ".......kkkk..mmmm.......",
    "......kkkkk..mmmmm......",
    "......kkkkk..mmmmm......",
    "...OOOOOOOOOOOOOOOOOO...",
  ],
  D: [
    ".......HHHHHHHHHH.......",
    "......HHHHHHHHHHHH......",
    "......nHHHHHHHHHHn......",
    "......nnFFFFFFFFnn......",
    "......nnFnnFFnnFnn......",
    "......nnFwwFFwwFnn......",
    "......nnFwEFFEwFnn......",
    "......nnFFFmmFFFnn......",
    "......nnFFFFFFFFnn......",
    "......nn...FF...nn......",
    "......qRRRRRRRRrrr......",
    "......qRRRRRRRRrrr......",
    "......qRRRRRRRRrrr......",
    "......qRRRRRRRRrrr......",
    "......qRRRRRRRRrrr......",
    "......qRRRRRRRRrrr......",
    "......qRRRRRRRRrrr......",
    "......qRRRRRRRRrrr......",
    "......qRRRRRRrrr........",
    "......qRRRRrrr..........",
    "......qRRRrr............",
    ".......ffff..gggg.......",
    ".......ffff..gggg.......",
    ".......ffff..gggg.......",
    ".......ffff..gggg.......",
    ".......ffff..gggg.......",
    ".......ffff..gggg.......",
    ".......ffff..gggg.......",
    ".......ffff..gggg.......",
    ".......ffff..gggg.......",
    ".......ffff..gggg.......",
    ".......ffff..gggg.......",
    ".......ffff..gggg.......",
    ".......ffff..gggg.......",
    ".....fffff....ggggg.....",
    "...OOOOOOOOOOOOOOOOOO...",
  ]
};

/* Lettres sémantiques → [clé palette SPRITES, teinte base|hi|lo] (par template). */
const ROLES = {
  A: { H: ["H","base"], h: ["H","hi"], n: ["H","lo"], F: ["F","base"], w: ["F","hi"], f: ["F","hi"], m: ["F","lo"], g: ["F","lo"], E: ["E","base"], T: ["T","base"], t: ["T","hi"], u: ["T","lo"], S: ["S","base"], s: ["S","lo"], c: ["S","hi"], d: ["S","lo"] },
  B: { H: ["H","base"], h: ["H","hi"], n: ["H","lo"], F: ["F","base"], w: ["F","hi"], f: ["F","hi"], m: ["F","lo"], g: ["F","lo"], E: ["E","base"], P: ["P","base"], q: ["P","hi"], r: ["P","lo"], G: ["G","base"], s: ["G","lo"] },
  C: { R: ["R","base"], r: ["R","lo"], G: ["G","base"], v: ["G","lo"], F: ["F","base"], E: ["E","base"], A: ["A","base"], t: ["A","hi"], u: ["A","lo"], B: ["B","base"], b: ["B","hi"], n: ["B","lo"], M: ["M","base"], k: ["M","hi"], m: ["M","lo"] },
  D: { H: ["H","base"], n: ["H","lo"], F: ["F","base"], w: ["F","hi"], f: ["F","hi"], m: ["F","lo"], g: ["F","lo"], E: ["E","base"], R: ["R","base"], q: ["R","hi"], r: ["R","lo"] }
};

/* Groupes d'animation (appartenance par rôle) ; les autres lettres forment U. */
const GROUPS = {
  A: { L: ["f", "c"], R: ["g", "d"] },
  B: { L: ["P", "q", "r", "G", "s", "f", "g"] },
  C: { L: ["M", "k"], R: ["m"] },
  D: { L: ["R", "q", "r", "f", "g"] }
};

/* Décalages verticaux (px) par frame et groupe. */
const ANIM = {
  i0: { L: 0, R: 0, U: 0 },   i1: { L: 0, R: 0, U: 1 },
  w0: { L: -2, R: 2, U: 0 },  w1: { L: -1, R: 1, U: 1 },
  w2: { L: 2, R: -2, U: 0 },  w3: { L: 1, R: -1, U: 1 }
};

const OMBRE_SOL = "rgba(6,8,20,.35)";    /* ombre au sol — hors liseré et offsets */
const TONE_UP = [255, 244, 214];         /* direction « hi » (lumière chaude)      */
const TONE_DOWN = [8, 10, 26];           /* direction « lo » (ombre froide)        */
const TONE_T = 0.34;                     /* force des mixtes hi/lo                */
const OR_LISERE = [255, 210, 120];       /* liseré or — α .30 sur les bords       */

function hexRGB(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
function mixRGB(a, b, t) { return [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)]; }
function rgbStr(c) { return "rgb(" + c[0] + "," + c[1] + "," + c[2] + ")"; }

const _toneCache = {}; /* sprite|lettre → [r,g,b] résolu (base | hi | lo) */
function toneRGB(name, ch) {
  const key = name + "|" + ch;
  if (_toneCache[key]) return _toneCache[key];
  const rolesT = ROLES[SPRITES[name].layout];
  let rgb = hexRGB(SPRITES[name].pal[rolesT[ch][0]]);
  if (rolesT[ch][1] === "hi") rgb = mixRGB(rgb, TONE_UP, TONE_T);
  else if (rolesT[ch][1] === "lo") rgb = mixRGB(rgb, TONE_DOWN, TONE_T);
  _toneCache[key] = rgb;
  return rgb;
}

const _rasterCache = {}; /* sprite|frame|flip → [[x,y,color]] en espace écran post-flip */
function rasterSprite(name, fr, flip) {
  fr = fr || "i0";
  if (typeof flip !== "boolean") flip = false;
  const ck = name + "|" + fr + "|" + (flip ? "1" : "0");
  if (_rasterCache[ck]) return _rasterCache[ck];
  const tpl = TEMPLATES[SPRITES[name].layout];
  const grp = GROUPS[SPRITES[name].layout] || {};
  const off = ANIM[fr] || ANIM.i0;
  const gL = {}, gR = {};
  for (const c of grp.L || []) gL[c] = 1;
  for (const c of grp.R || []) gR[c] = 1;
  /* positions finales : flip x' = 23 − x, puis offset vertical du groupe. */
  const Opx = [], Lpx = [], Rpx = [], Upx = [];
  for (let y = 0; y < tpl.length; y++) {
    const line = tpl[y];
    for (let x = 0; x < line.length; x++) {
      const ch = line[x];
      if (ch === ".") continue;
      const fx = flip ? 23 - x : x;
      if (ch === "O") { Opx.push([fx, y]); continue; }   /* ombre : ni offset, ni liseré */
      let arr = Upx, g = "U";
      if (gL[ch]) { arr = Lpx; g = "L"; } else if (gR[ch]) { arr = Rpx; g = "R"; }
      arr.push([fx, y + (off[g] || 0), ch]);
    }
  }
  /* occupation non-ombre en espace écran : liseré si bord haut OU gauche libre. */
  const occ = {};
  for (const p of Lpx) occ[p[0] + "," + p[1]] = 1;
  for (const p of Rpx) occ[p[0] + "," + p[1]] = 1;
  for (const p of Upx) occ[p[0] + "," + p[1]] = 1;
  const out = [];
  for (const p of Opx) out.push([p[0], p[1], OMBRE_SOL]);   /* d'abord : derrière */
  for (const arr of [Lpx, Rpx, Upx]) {                        /* z-order L → R → U */
    for (const p of arr) {
      let c = toneRGB(name, p[2]);
      if (!occ[p[0] + "," + (p[1] - 1)] || !occ[(p[0] - 1) + "," + p[1]]) c = mixRGB(c, OR_LISERE, 0.30);
      out.push([p[0], p[1], rgbStr(c)]);
    }
  }
  _rasterCache[ck] = out;
  return out;
}

const _spriteCvCache = {}; /* name|fr|flip -> canvas offscreen (pre-rasterisé) */
function spriteCanvas(name, fr, flip) {
  if (typeof document === "undefined" || typeof document.createElement !== "function") return null;
  fr = fr || "i0";
  flip = !!flip;
  const key = name + "|" + fr + "|" + (flip ? "1" : "0");
  if (_spriteCvCache[key]) return _spriteCvCache[key];
  const pix = rasterSprite(name, fr, flip);
  const c = document.createElement("canvas");
  c.width = 24;
  c.height = 36;
  const cx = c.getContext("2d");
  if (cx) {
    cx.imageSmoothingEnabled = false;
    for (let i = 0; i < pix.length; i++) {
      const p = pix[i];
      cx.fillStyle = p[2];
      cx.fillRect(p[0], p[1], 1, 1);
    }
  }
  _spriteCvCache[key] = c;
  return c;
}

function drawSprite(ctx, name, x, y, flip, fr) { /* M1 + frame S4 ; flip : miroir x' = 23 − x */
  fr = fr || "i0";
  flip = !!flip;
  const cv = spriteCanvas(name, fr, flip);
  if (cv) {
    ctx.save();
    if (typeof ctx.imageSmoothingEnabled !== "undefined") ctx.imageSmoothingEnabled = false;
    ctx.drawImage(cv, Math.round(x), Math.round(y));
    ctx.restore();
    return;
  }
  const pix = rasterSprite(name, fr, flip);
  ctx.save();
  for (let i = 0; i < pix.length; i++) {
    const p = pix[i];
    ctx.fillStyle = p[2];
    ctx.fillRect(x + p[0], y + p[1], 1, 1);
  }
  ctx.restore();
}


/* S4b — rendu scale-aware : défaut = boucle native 24×24 sur rasterItem (liseré or déjà mélangé).
   Scale ≠ 1 : canvas caché offscreen (itemCanvas) + smoothing désactivé pour un agrandissement net.
   Repli taille native si headless (pas de DOM). */
function drawItem(ctx, name, x, y, scale) {
  if (!ITEMS[name]) return;
  if (scale && Math.abs(scale - 1) > 0.001) {
    const cv = itemCanvas(name); /* null si headless → repli natif */
    if (cv) {
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(cv, Math.round(x), Math.round(y), 24 * scale, 24 * scale);
      ctx.restore();
      return;
    }
  }
  for (const p of rasterItem(name)) { ctx.fillStyle = p[2]; ctx.fillRect(Math.round(x) + p[0], Math.round(y) + p[1], 1, 1); }
}
/* ---------- Personnages (palettes sur les templates S4) ---------- */
const SPRITES = {
  /* Palette harmonisée « Sea of Stars » : peaux chaudes, tissus indigo/teal,
     éclats d'or et de corail ; les cheveux gris des anciens virent argent lune. */
  citoyen:    { layout: "A", pal: { H: "#4a2c14", F: "#f2c79c", E: "#1a1428", T: "#f3e6c4", S: "#2f66a8" } },
  femme:      { layout: "B", pal: { H: "#3a2414", F: "#f2c79c", E: "#1a1428", P: "#7a5aa8", G: "#f2c14e" } },
  metec:      { layout: "A", pal: { H: "#2a2018", F: "#e0b088", E: "#1a1428", T: "#d9603f", S: "#7a4a2a" } },
  esclave:    { layout: "D", pal: { H: "#221810", F: "#a86a44", E: "#140e0a", R: "#6b5030" } },
  jeune:      { layout: "D", pal: { H: "#3a2414", F: "#d99a6a", E: "#1a1428", R: "#8a6a3a" } },
  servante:   { layout: "B", pal: { H: "#2a2018", F: "#a86a44", E: "#140e0a", P: "#6a4a6a", G: "#c8a050" } },
  gardien:    { layout: "C", pal: { R: "#d9603f", G: "#a8b4c4", F: "#e0b088", E: "#1a1428", A: "#8a99ad", B: "#4a3a2a", M: "#5a4a3a" } },
  strategos:  { layout: "C", pal: { R: "#f2c14e", G: "#c98a3a", F: "#e0b088", E: "#1a1428", A: "#c98a3a", B: "#5a3a1a", M: "#6a4a2a" } },
  maitre:     { layout: "A", pal: { H: "#9aa4b8", F: "#e0b088", E: "#1a1428", T: "#b8c4d4", S: "#3a4a6a" } },
  pericles:   { layout: "A", pal: { H: "#c8d4e0", F: "#f2c79c", E: "#1a1428", T: "#f3e6c4", S: "#b8452f" } },
  philosophe: { layout: "A", pal: { H: "#c8d4e0", F: "#e0b088", E: "#1a1428", T: "#e0bd7a", S: "#7a5a3a" } },
  bouleute:   { layout: "A", pal: { H: "#c8d4e0", F: "#e0b088", E: "#1a1428", T: "#eef0e0", S: "#2f66a8" } },
  commere:    { layout: "B", pal: { H: "#5a3a1e", F: "#d9a878", E: "#1a1428", P: "#3f9a86", G: "#f2c14e" } },
  boulanger:  { layout: "A", pal: { H: "#3a2414", F: "#f2c79c", E: "#1a1428", T: "#f3e6c4", S: "#a8703a" } },
  taxeur:     { layout: "A", pal: { H: "#2a2018", F: "#d99a6a", E: "#140e0a", T: "#4a3a6a", S: "#f2c14e" } },
  athlete:    { layout: "A", pal: { H: "#2a2018", F: "#d9a878", E: "#140e0a", T: "#f3e6c4", S: "#7aa03a" } },
  pretresse:  { layout: "B", pal: { H: "#f2c14e", F: "#f2c79c", E: "#1a1428", P: "#eef0e0", G: "#f2c14e" } },
  voisin:     { layout: "A", pal: { H: "#9aa4b8", F: "#d9a878", E: "#1a1428", T: "#b8c4d4", S: "#5a4a6a" } },
  pere:       { layout: "A", pal: { H: "#9aa4b8", F: "#d9a878", E: "#1a1428", T: "#e0bd7a", S: "#2f66a8" } }
};
/* ---------- Objets récompenses (S4b : 24 × 24) ---------- */
const ITEMS = {
  /* S4b — 12 objets récompenses 24×24, générés géométriquement (tools/s4b_gen.js).
     Lumière chaude en haut-gauche ; liseré or « Sea of Stars » ajouté au raster. */
  pain: { n: "pain de froment", pal: { A: "#d9a441", h: "#ffe9a8", b: "#a8703a", d: "#8a5a2a" }, r: [
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "........AAAdAAAb........",
    "......hdAAAdAAAdbb......",
    ".....AAdAAAAAAAdbbb.....",
    "....AAAAAAAAAAAbbbbb....",
    "....AAAAAAAAAAAbbbbb....",
    "....AAAAAAAAAAAbbbbb....",
    ".....bbbbbbbbbbbbbb.....",
    "......bbbbbbbbbbbb......",
    "........bbbbbbbb........",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................" ] },
  sel: { n: "pincée de sel", pal: { J: "#a8703a", d: "#5a3a1a", W: "#f4f0e0" }, r: [
    "........................",
    "........................",
    "........................",
    "........................",
    ".............W..........",
    "..........W.............",
    "............W...........",
    ".........dWWWd..........",
    ".........ddddd..........",
    "..........JJJJ..........",
    ".........JJJJJd.........",
    "........JJJJJJdd........",
    "........JJJJJJdd........",
    ".......JJJJJJJddd.......",
    ".......JJJJJJJddd.......",
    "........JJJJJJdd........",
    "........dddddddd........",
    ".........dddddd.........",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................" ] },
  drachme: { n: "drachme d'argent", pal: { S: "#cfd6e2", h: "#ffffff", F: "#8a99ad", e: "#5a6a80", g: "#f2c14e" }, r: [
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "............S...........",
    ".........hSSSSSF........",
    "........hhSSSSSFF.......",
    ".......SSSSSSSSFFF......",
    ".......SSSSSeSSFFF......",
    ".......SSSSSeSSFFF......",
    "......SSSSeegeeFFFF.....",
    ".......SSSSSeSSFFF......",
    ".......SSSSSeSSFFF......",
    ".......FFFFFFFFFFF......",
    "........FFFFFFFFF.......",
    ".........FFFFFFF........",
    "............F...........",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................" ] },
  amphore: { n: "amphore", pal: { N: "#c87a3a", h: "#e8b060", b: "#a85828", n: "#7a4418", W: "#f3e6c4" }, r: [
    "........................",
    "........................",
    "........................",
    "........................",
    "..........hhNN..........",
    "..........NNNNN.........",
    "..........NNNN..........",
    "........b.NNNb.b........",
    ".......b..NNNb..b.......",
    ".......b..NNNb..b.......",
    "..........NNNNb.........",
    ".........hNNNNbb........",
    "........NWWWWWWWb.......",
    "........NNNNNNbbb.......",
    "........NNNNNNbbb.......",
    "........NWNWNWbWb.......",
    "........bbbbbbbbb.......",
    ".........bbbbbbb........",
    "..........bbbbb.........",
    ".........nnnnnnn........",
    "...........nnn..........",
    "........................",
    "........................",
    "........................" ] },
  papyrus: { n: "papyrus du décret", pal: { W: "#f0e2be", h: "#fff6d8", d: "#b09060", r: "#8a6a40", K: "#c8452f" }, r: [
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "......r..........r......",
    ".....hrrhhhhhhhhrrr.....",
    ".....rrrWWWWWWWWrrr.....",
    "....rrrrWdddddWWrrrr....",
    "....rrrrWWWWWWWWrrrr....",
    "....rrrrWddddWWWrrrr....",
    ".....rrrWWWWWWKWrrr.....",
    ".....rrrWWWWWWWWrrr.....",
    "......r..........r......",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................" ] },
  sceau: { n: "sceau de la Boulè", pal: { A: "#f2c14e", h: "#ffe9a8", b: "#b07818", W: "#fff6d8", B: "#7a5410" }, r: [
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "..........W.A...........",
    "..........hAAAb.........",
    ".........BAAAAbB........",
    "........AAABBAbbb.......",
    ".........AABBAbb........",
    "..........bBBbb.........",
    "...........BB...........",
    "...........BB...........",
    "...........BB...........",
    "...........BB...........",
    "...........BBb..........",
    ".........bbbbbbb........",
    "..........bbbbb.........",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................" ] },
  rameau: { n: "rameau d'olivier", pal: { G: "#7aa03a", g: "#4a7a2a", s: "#6a5030", O: "#3a4a6a" }, r: [
    "...............GggG.....",
    "..............g.sg......",
    ".............Gg.G.......",
    ".............G.gG.......",
    "............g.sg........",
    "...........Gg.G...g.....",
    "...........G.gG....G....",
    "..........g.sg..........",
    ".........Gg.G...........",
    ".........G.g............",
    "........g.g.............",
    ".......G.sG.............",
    "......G..g..O...........",
    "......g.g...............",
    ".....G.sG.O.............",
    "....G..g.O..............",
    "....g.g.O...............",
    "...G.s..................",
    "..G..s..................",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................" ] },
  couronne: { n: "couronne d'olivier", pal: { G: "#7aa03a", g: "#4a7a2a", O: "#c8503a" }, r: [
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "..........ggGGG.........",
    "........ggGGGGGGG.......",
    ".......OGGGGGggggG......",
    "......GggG.....GGGg.....",
    "......gGg.......GgG.....",
    ".....GgG.........gGg....",
    ".....ggg.........GGG....",
    ".....ggg.........GGG....",
    ".....ggG.........GGg....",
    ".....ggG.........GGg....",
    "......gGg.......GGg.....",
    "......gGgg.....gOGg.....",
    ".......gGGGGggGGgg......",
    "........GgggggggG.......",
    "..........ggggG.........",
    "........................",
    "........................",
    "........................",
    "........................" ] },
  casque: { n: "casque de bronze", pal: { K: "#d9a441", h: "#ffe9a8", d: "#6b4520", C: "#c8452f", c: "#e87a4a" }, r: [
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    ".........CCCCCCc........",
    "........CCCCCCCcc.......",
    ".......CChKKKKdccc......",
    "......CCKKKKKKdddcc.....",
    "......CCKKKKKKddddc.....",
    ".......KKKKKKKdddhd.....",
    ".......KKKKKKKddddd.....",
    "........KKKKKKddddd.....",
    "........ddddddKKKd......",
    ".........dddddKKK.......",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................" ] },
  billet: { n: "billet de vote", pal: { W: "#f4f0e0", h: "#ffffff", s: "#cfc4a8", k: "#2a2438", K: "#565170" }, r: [
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    ".......WWWs.............",
    "......WWWWss............",
    ".....WWhWWsss...........",
    ".....WWWWWsss.kkkkK.....",
    ".....WWWWWssskkkkkKK....",
    ".....WWWWWssskkkkkKK....",
    "......ssssss.kkkkkKK....",
    ".......ssss..KKKKKKK....",
    "..............KKKKK.....",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................" ] },
  vase: { n: "vase d'huile", pal: { J: "#a8703a", h: "#d9a468", b: "#7a4a1f", W: "#fff2c8" }, r: [
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    ".........WWWWW..........",
    ".........WWWWW..........",
    ".........hJJJ...........",
    ".........JJJJJ..........",
    ".........JJJJbJ.........",
    "........JJJJJbJ.........",
    ".......JJJJJJJbb........",
    ".......JJJJJJbbb........",
    ".......JJJJJJbbb........",
    ".......JJJJJJbbb........",
    ".......JJJJJJbbb........",
    "........bbbbbbb.........",
    ".........bbbbb..........",
    ".........bbbbb..........",
    ".........bbbbb..........",
    "........................",
    "........................",
    "........................",
    "........................" ] },
  tissu: { n: "tissu de laine", pal: { P: "#7a5aa8", h: "#9a7ac0", p: "#5a3f8a", W: "#f4f0e0" }, r: [
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "............P...........",
    "........hPPPPPPpp.......",
    "......PPpPPPPpPpppppp...",
    ".....PPPpPPPPpPpppWp....",
    ".....PPPpPPPPpPppppp.p..",
    ".....PPPpPPPPpPppppp....",
    "......ppppppppppppppp...",
    "........ppppppppp.......",
    "............p...........",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................" ] }
};

/* ---------- Raster objets S4b : 24×24 + liseré or (mêmes règles que les sprites) ---------- */
const _itemPix = {}; /* name → [[x,y,"rgb(...)"]] — couleurs uniformes, déterministes */
function rasterItem(name) {
  if (_itemPix[name]) return _itemPix[name];
  const it = ITEMS[name];
  const occ = {}, out = [];
  for (let ry = 0; ry < 24; ry++) { const row = it.r[ry];
    for (let rx = 0; rx < 24; rx++) if (row.charAt(rx) !== ".") occ[rx + "," + ry] = 1; }
  for (let ry = 0; ry < 24; ry++) { const row = it.r[ry];
    for (let rx = 0; rx < 24; rx++) {
      const ch = row.charAt(rx); if (ch === ".") continue;
      if (!it.pal[ch]) continue; /* lettre inconnue : ignorer (plutot que throw) */
      let c = hexRGB(it.pal[ch]);
      /* Liseré or « Sea of Stars » : pixel sans voisin haut OU gauche. */
      if (!occ[rx + "," + (ry - 1)] || !occ[(rx - 1) + "," + ry]) c = mixRGB(c, OR_LISERE, 0.30);
      out.push([rx, ry, rgbStr(c)]);
    } }
  _itemPix[name] = out; return out;
}

/* Cache canvas 24×24 par objet — pour le rendu à l'échelle (net, smoothing off). */
const _itemCv = {};
function itemCanvas(name) { /* garde headless : null si pas de DOM → repli taille native */
  if (typeof document !== "object" || typeof document.createElement !== "function") return null;
  if (!_itemCv[name]) {
    const cvc = document.createElement("canvas"); cvc.width = 24; cvc.height = 24;
    const cx = cvc.getContext("2d");
    for (const p of rasterItem(name)) { cx.fillStyle = p[2]; cx.fillRect(p[0], p[1], 1, 1); }
    _itemCv[name] = cvc;
  }
  return _itemCv[name];
}
/* ---------- Décors (dessinés par code sur 320 × 180) ---------- */
function _P(X) { return (x, y, w, h, c) => { X.fillStyle = c; X.fillRect(x, y, w, h); }; }
function _crowd(X, y0, w0, c1, c2, c3, seed) {
  for (let i = 0; i < 40; i++) {
    const x = w0 + ((i * 37 + seed * 13) % Math.max(1, 320 - w0 - 4));
    const y = y0 + ((i * 11 + seed * 5) % 26);
    X.fillStyle = (i + seed) % 3 === 0 ? c1 : ((i + seed) % 3 === 1 ? c2 : c3);
    X.fillRect(x, y, 2, 2);
  }
}
/* ---------- Atmosphère « Sea of Stars » : ciel étoilé + nébuleuses douces ----------
   Helpers déterministes (rendus une seule fois dans le cache de décor). */
function _stars(X, y0, y1, seed, n) {
  const span = Math.max(1, y1 - y0);
  for (let i = 0; i < n; i++) {
    const x = (i * 71 + seed * 37) % 320;
    const y = y0 + ((i * 43 + seed * 17) % span);
    const sz = ((i + seed) % 6 === 0) ? 2 : 1;
    X.fillStyle = ((i + seed) % 5 === 0) ? "#ffe9a8" : (((i + seed) % 3 === 0) ? "#cfe8ff" : "#ffffff");
    X.fillRect(x, y, sz, sz);
  }
}
function _nebula(X, cx, cy, r, c) {
  if (typeof X.createRadialGradient !== "function") return;
  const g = X.createRadialGradient(cx, cy, 0, cx, cy, r);
  g.addColorStop(0, c);
  g.addColorStop(1, "rgba(0,0,0,0)");
  X.save(); X.fillStyle = g;
  X.fillRect(cx - r, cy - r, r * 2, r * 2);
  X.restore();
}
/* ---------- Identité diurne canonique (audit producteur A) ----------
   UN seul ciel pour TOUS les décors de jeu : même teinte, même bande d'horizon,
   même recette de nuages. `CIEL_JOUR` est LA couleur de ciel du jeu (le contrôle
   automatique échantillonne le pixel haut-gauche de chaque décor : il doit être
   littéralement identique partout). La bande d'horizon est volontairement plus
   dense que l'ancien #e8e2d0 : c'est elle qui détache les toits et les temples
   clairs (contraste marbre/ciel, audit §2). Le soleil n'est plus peint dans les
   décors : il est dessiné par le système « heure de la journée » (voir TOD plus
   bas), qui le fait voyager de l'aube au soir. */
const CIEL_JOUR = "#cfe2ee";       /* bleu pâle de midi — référence unique */
const HORIZON_CHAUD = "#cdb894";   /* bande d'horizon 6 px : terre cuite claire, plus sombre que le marbre */
const HORIZON_DOUX = "#dccdb0";    /* 3 px de transition au-dessus de la bande */
const NUAGE = "#e3eef7";           /* nuage doux : proche du ciel (plus de « bande blanche ») */
const NUAGE_CLAIR = "#edf5fb";     /* nuage éclairé (face haute) */
const MARBRE = "#eef3f8";          /* marbre au soleil */
const MARBRE_OMBRE = "#a7b9cc";    /* ombre latérale du marbre (plus profonde qu'avant) */
const MARBRE_TRAIT = "#8496ab";    /* liseré d'encre 1 px des silhouettes majeures */
/* Peint le ciel commun à tous les décors de zone : plein ciel + bande d'horizon.
   yBas = ligne d'horizon peinte (bas de la bande) ; hCiel = hauteur du plein ciel
   (par défaut yBas ; les zones dont le ciel « continue » derrière un mur passent
   une valeur plus grande pour éviter les raccords). */
function _ciel(X, yBas, hCiel) {
  const P = _P(X);
  const h = (hCiel === undefined) ? yBas : hCiel;
  if (h > 0) P(0, 0, 320, h, CIEL_JOUR);
  if (yBas > 9) P(0, yBas - 9, 320, 3, HORIZON_DOUX);
  P(0, Math.max(0, yBas - 6), 320, 6, HORIZON_CHAUD);
}
function _birds(X, x0, y0, n) {
  for (let i = 0; i < n; i++) {
    const x = x0 + i * 11 + ((i * 5) % 3);
    const y = y0 + ((i % 2) * 4);
    X.fillStyle = "#6a7488";
    X.fillRect(x, y + 1, 2, 1); X.fillRect(x + 4, y + 1, 2, 1);   /* ailes */
    X.fillRect(x + 2, y, 2, 1);                                   /* corps */
  }
}
const BGFN = {
  /* Fond DÉDIÉ de l'écran d'accueil : nuit étoilée de l'Acropole, figée telle quelle
     (l'accueil garde son ambiance nocturne ; seuls les décors de jeu passent au jour). */
  accueil: function (X) {
    const P = _P(X);
    /* --- Plan lointain : nuit + lune + ville d'Athènes scintillant au pied de la colline --- */
    P(0, 0, 320, 64, "#141c38"); P(0, 64, 320, 36, "#22315c");
    _nebula(X, 62, 30, 86, "rgba(96,74,150,0.55)");
    _nebula(X, 252, 44, 72, "rgba(63,150,150,0.42)");
    _stars(X, 6, 92, 5, 46);
    /* lune : disque pixelé + halo doux */
    _nebula(X, 279, 21, 30, "rgba(255,233,168,0.35)");
    P(274, 10, 10, 2, "#ffe9a8"); P(271, 12, 16, 3, "#ffe9a8"); P(269, 15, 20, 6, "#ffe9a8");
    P(269, 21, 20, 5, "#ffe9a8"); P(271, 26, 16, 3, "#ffe9a8"); P(274, 29, 10, 2, "#ffe9a8");
    P(273, 16, 3, 2, "#e6c98a"); P(280, 22, 4, 3, "#e6c98a"); /* cratères */
    /* lumières de la ville basse (deux amas, côté gauche et droit) */
    for (let i = 0; i < 11; i++) {
      const lx = 14 + ((i * 29 + 5) % 78);                 /* amas gauche */
      P(lx, 92 + ((i * 7) % 6), 2, 2, (i + 3) % 4 === 0 ? "#ffe9a8" : "#f2c14e");
      const rx = 226 + ((i * 31 + 9) % 78);                /* amas droit */
      P(rx, 93 + ((i * 5) % 6), 2, 2, (i + 1) % 4 === 0 ? "#ffe9a8" : "#f2c14e");
    }
    /* --- Plan médian : colline + cyprès encadrant le temple --- */
    P(0, 96, 320, 24, "#28503f");
    function cyp(x) {                                      /* cyprès élancé, ancré à la ligne de colline (y=118) */
      P(x - 1, 106, 4, 12, "#4a3020");                     /* tronc */
      P(x - 5, 90, 12, 17, "#2f5a44");                     /* masse basse */
      P(x - 3, 82, 8, 9, "#3a6a50");                       /* masse médiane */
      P(x - 2, 74, 5, 9, "#4a7a5a");                       /* sommet */
    }
    cyp(34); cyp(284);
    P(0, 118, 320, 62, "#3f5a44");
    /* --- Plan proche : Parthénon + terrasse taillée dans la roche --- */
    P(96, 78, 128, 42, "#8a98b0");                          /* cella (ombre portée) */
    for (let i = 0; i < 8; i++) {                           /* colonnade : fût + ombre latérale */
      P(104 + i * 16, 82, 8, 34, "#cdd8e6");
      P(110 + i * 16, 82, 2, 34, "#b0bcd0");
    }
    P(96, 72, 128, 6, "#b0bcd0");                           /* architrave */
    P(152, 74, 16, 4, "#f2c14e");                            /* acrotère central (or) */
    /* fronton en escalier : boucle limitee aux marches de largeur positive (defaut ancien : w negatif pour i>=4) */
    for (let i = 0; i < 4; i++) P(104 + i * 20, 60 + i * 2, 128 - i * 40, 4, "#cdd8e6");
    P(96, 118, 128, 4, "#7a88a0");                           /* stylobate */
    for (let r = 0; r < 3; r++) {                            /* terrasse : marches élargies vers le bas + joints de pierre */
      P(92 - r * 4, 122 + r * 5, 136 + r * 8, 4, ["#6a7890", "#5f6e88", "#5a6880"][r]);
      for (let t = 0; t < 7 + r * 2; t++) P(96 - r * 4 + ((t * 17 + r * 3) % (124 + r * 8)), 122 + r * 5, 3, 4, "#4a5a70");
    }
    for (let i = 0; i < 10; i++) P(8 + i * 32, 132 + (i % 3) * 6, 6, 2, "#3f6a3f");   /* touffes d'herbe */
    for (let i = 0; i < 9; i++) P(14 + ((i * 53 + 9) % 300), 142 + ((i * 17) % 26), 4, 2, "#2f5a44"); /* herbe sombre (texture) */
  },
  /* Acropole de JOUR (décor de repli + référence visuelle de la colline) : silhouettes
     inchangées, ciel/soleil/ville basse repeints dans l'identité diurne. */
  acropole: function (X) {
    const P = _P(X);
    /* --- Plan lointain : ciel canonique + ville d'Athènes au pied de la colline --- */
    _ciel(X, 96);                                             /* ciel + bande d'horizon (identiques partout) */
    _nebula(X, 40, 74, 96, "rgba(255,246,224,0.16)");         /* brume chaude d'horizon */
    _birds(X, 150, 30, 3);
    /* nuages doux (teinte proche du ciel : plus de barre blanche) */
    P(56, 22, 30, 5, NUAGE); P(64, 18, 18, 5, NUAGE_CLAIR);
    P(206, 34, 30, 5, NUAGE); P(216, 30, 18, 5, NUAGE_CLAIR);
    /* toits de la ville basse (deux amas, côté gauche et droit) : pisé clair + tuiles chaudes */
    for (let i = 0; i < 11; i++) {
      const lx = 14 + ((i * 29 + 5) % 78);                 /* amas gauche */
      P(lx, 92 + ((i * 7) % 6), 4, 2, (i + 3) % 4 === 0 ? "#e6dcc4" : "#c8503a");
      const rx = 226 + ((i * 31 + 9) % 78);                /* amas droit */
      P(rx, 93 + ((i * 5) % 6), 4, 2, (i + 1) % 4 === 0 ? "#e6dcc4" : "#c8503a");
    }
    /* --- Plan médian : colline + cyprès encadrant le temple --- */
    P(0, 96, 320, 24, "#7f9460");
    function cyp(x) {                                      /* cyprès élancé, ancré à la ligne de colline (y=118) */
      P(x - 1, 106, 4, 12, "#4a3020");                     /* tronc */
      P(x - 5, 90, 12, 17, "#37613f");                     /* masse basse */
      P(x - 3, 82, 8, 9, "#457049");                       /* masse médiane */
      P(x - 2, 74, 5, 9, "#548256");                       /* sommet */
    }
    cyp(34); cyp(284);
    P(0, 118, 320, 62, "#8a9c66");
    /* --- Plan proche : Parthénon + terrasse taillée dans la roche --- */
    P(96, 78, 128, 42, MARBRE_OMBRE);                       /* cella (ombre portée, plus profonde) */
    for (let i = 0; i < 8; i++) {                           /* colonnade : fût + ombre latérale + trait d'encre */
      P(104 + i * 16, 82, 8, 34, MARBRE);
      P(110 + i * 16, 82, 2, 34, MARBRE_OMBRE);
      P(104 + i * 16, 82, 1, 34, MARBRE_TRAIT);             /* liseré d'encre : la colonnade se détache du ciel */
    }
    P(96, 72, 128, 6, "#d5e0ec");                           /* architrave */
    P(96, 72, 128, 1, MARBRE_TRAIT);                        /* arête d'encre de l'architrave */
    P(152, 74, 16, 4, "#f2c14e");                            /* acrotère central (or) */
    /* fronton en escalier : marches qui se RÉTRÉCISSENT vers le haut (bug d'origine corrigé :
       l'ancienne boucle donnait la marche la plus large en haut et 8 px en bas). */
    for (let i = 0; i < 4; i++) {
      const w = 128 - i * 28;
      P(160 - w / 2, 70 - i * 2, w, 4, (i % 2) ? "#e6eef6" : MARBRE);
      P(160 - w / 2, 70 - i * 2, w, 1, MARBRE_TRAIT);
    }
    P(96, 118, 128, 4, "#b8c4d4");                           /* stylobate */
    for (let r = 0; r < 3; r++) {                            /* terrasse : marches élargies vers le bas + joints de pierre */
      P(92 - r * 4, 122 + r * 5, 136 + r * 8, 4, ["#b0ab96", "#a5a08a", "#9a9580"][r]);
      for (let t = 0; t < 7 + r * 2; t++) P(96 - r * 4 + ((t * 17 + r * 3) % (124 + r * 8)), 122 + r * 5, 3, 4, "#847f6a");
    }
    for (let i = 0; i < 10; i++) P(8 + i * 32, 132 + (i % 3) * 6, 6, 2, "#5f8a48");   /* touffes d'herbe */
    for (let i = 0; i < 9; i++) P(14 + ((i * 53 + 9) % 300), 142 + ((i * 17) % 26), 4, 2, "#4a7540"); /* herbe (texture) */
  },
  agora: function (X) {
    const P = _P(X);
    /* --- Plan lointain : ciel canonique + Acropole sur la roche au loin (journée, fidèle réf. stoas) --- */
    _ciel(X, 62);                                         /* ciel + bande d'horizon (identiques partout) */
    P(0, 62, 320, 56, "#ded6c0");                          /* ville au loin (bande claire derrière les stoas) */
    P(56, 12, 30, 5, NUAGE); P(64, 8, 18, 5, NUAGE_CLAIR);        /* nuages doux */
    P(212, 16, 34, 5, NUAGE); P(224, 12, 20, 5, NUAGE_CLAIR);
    _birds(X, 140, 6, 2);
    /* Acropole : colline rocheuse en gradins + Parthénon lointain + cyprès */
    P(128, 58, 104, 12, "#b8b09a");
    P(138, 48, 84, 10, "#c4bca4");
    P(148, 38, 64, 10, "#cfc8b0");
    P(156, 34, 48, 4, "#b0bcd0");                         /* stylobate lointain */
    for (let i = 0; i < 6; i++) {                         /* colonnade lointaine : fût + ombre + trait d'encre */
      P(158 + i * 8, 22, 4, 12, "#dfe8f2");
      P(160 + i * 8, 22, 1, 12, MARBRE_OMBRE);
      P(158 + i * 8, 22, 1, 12, MARBRE_TRAIT);            /* liseré : le marbre se détache du ciel pâle */
    }
    P(154, 18, 52, 4, "#cdd8e6"); P(154, 18, 52, 1, MARBRE_TRAIT);        /* architrave */
    P(158, 14, 44, 4, "#cdd8e6"); P(158, 14, 44, 1, MARBRE_TRAIT);
    P(164, 10, 32, 4, "#b0bcd0"); P(164, 10, 32, 1, MARBRE_TRAIT);
    P(170, 6, 20, 4, "#cdd8e6");  P(170, 6, 20, 1, MARBRE_TRAIT);         /* fronton en escalier */
    P(144, 28, 4, 12, "#3a6a50"); P(142, 36, 8, 8, "#2f5a44");    /* cyprès gauche */
    P(213, 26, 4, 12, "#3a6a50"); P(211, 34, 8, 8, "#2f5a44");    /* cyprès droit */
    /* --- Plan médian : deux portiques (stoas) à entablement rouge + frise dorée --- */
    for (const [cx, cw, top] of [[4, 12, 30], [40, 10, 38], [72, 8, 45], [98, 6, 51], [118, 5, 56]]) {  /* portique gauche (perspective) */
      P(cx, top, cw, 148 - top, "#dfe8f2");                 /* fût */
      P(cx + cw - 3, top, 3, 148 - top, "#b0bcd0");         /* ombre latérale */
      P(cx - 2, top - 5, cw + 4, 5, "#cdd8e6");             /* chapiteau */
      P(cx - 1, 144, cw + 2, 4, "#b0bcd0");                 /* base */
    }
    P(0, 22, 126, 4, "#dfe8f2");                            /* corniche gauche */
    P(0, 26, 124, 5, "#c8503a");                            /* entablement rouge */
    for (let i = 0; i < 9; i++) P(6 + i * 13, 27, 5, 3, "#f2c14e");   /* frise dorée */
    for (const [cx, cw, top] of [[304, 12, 30], [270, 10, 38], [240, 8, 45], [216, 6, 51], [198, 5, 56]]) { /* portique droit (perspective) */
      P(cx, top, cw, 148 - top, "#dfe8f2");
      P(cx + cw - 3, top, 3, 148 - top, "#b0bcd0");
      P(cx - 2, top - 5, cw + 4, 5, "#cdd8e6");
      P(cx - 1, 144, cw + 2, 4, "#b0bcd0");
    }
    P(194, 22, 126, 4, "#dfe8f2");
    P(196, 26, 124, 5, "#c8503a");
    for (let i = 0; i < 9; i++) P(210 + i * 13, 27, 5, 3, "#f2c14e");
    /* statues de marbre sur socles (clarté/ombre) */
    for (const [bx, bw, by] of [[28, 16, 112], [84, 12, 118], [224, 12, 118], [276, 16, 112]]) {
      P(bx, by, bw, 148 - by, "#b0bcd0");                   /* socle */
      P(bx - 2, by - 4, bw + 4, 4, "#cdd8e6");              /* capitel de socle */
      const big = bw >= 16, hy = by - 4 - (big ? 20 : 14);
      P(bx + bw / 2 - 3, hy, 6, 6, "#dfe8f2");              /* tête */
      P(bx + bw / 2 - 5, hy + 6, 10, big ? 14 : 9, "#dfe8f2");  /* torso drapé */
      P(bx + bw / 2 + 1, hy + 6, 2, big ? 14 : 9, "#b0bcd0");   /* ombre du drapé */
    }
    /* --- Plan proche : dallage clair, ombres longues, pots de plantes, citoyens --- */
    P(0, 118, 320, 62, "#d4ccb4");                          /* marbre clair */
    P(0, 126, 320, 1, "#b8b098"); P(0, 136, 320, 1, "#b8b098");     /* joints horizontaux */
    for (let i = 0; i < 14; i++) P(10 + i * 22, 120, 2, 5, "#c0b8a0");   /* joints verticaux (rangée 1) */
    for (let i = 0; i < 14; i++) P(21 + i * 22, 130, 2, 5, "#c0b8a0");   /* (rangée 2) */
    for (let i = 0; i < 14; i++) P(10 + i * 22, 138, 2, 5, "#c0b8a0");   /* (rangée 3) */
    for (let k = 0; k < 10; k++) P(14 + k * 14, 120 + k * 2, 12, 3, "rgba(90,80,60,0.13)");  /* ombres longues du portique gauche */
    for (let k = 0; k < 7; k++) P(64 + k * 15, 122 + k * 3, 12, 3, "rgba(90,80,60,0.11)");   /* ombre secondaire */
    P(140, 120, 70, 10, "rgba(255,236,180,0.15)");          /* pool de lumière chaude au centre */
    for (const px of [54, 256]) {                            /* pots de plantes au pied des colonnes */
      P(px, 138, 12, 10, "#b4643e");                          /* pot de terre cuite */
      P(px - 2, 128, 16, 10, "#3f6a3f");                      /* feuillage */
      P(px + 2, 126, 6, 4, "#5fb3a4");                        /* éclaircie des feuilles */
    }
    /* citoyens qui se promènent (tissus corail/or/creme — palettes des sprites) */
    for (const [fx, robe, skin, h] of [[120, "#d9603f", "#e0b088", 22], [140, "#f3e6c4", "#e0b088", 22],
        [158, "#f2c14e", "#f2c79c", 24], [176, "#b8452f", "#e0b088", 22], [196, "#d9603f", "#f2c79c", 22], [252, "#f2c14e", "#d9a878", 24]]) {
      const hy = 148 - h;
      P(fx, hy, 4, 4, skin);                                  /* tête */
      P(fx - 2, hy + 4, 8, h - 4, robe);                       /* robe jusqu'au sol */
      P(fx + 3, hy + 4, 1, h - 4, "rgba(20,16,28,0.25)");     /* ombre du tissu */
    }
    _nebula(X, 160, 44, 96, "rgba(255,236,180,0.14)");       /* voile chaud de midi sur l'agora */
  },
  pnyx: function (X) {
    const P = _P(X);
    const robes = ["#d9603f", "#f3e6c4", "#c9a227", "#b8452f", "#7a5aa8", "#3f9a86", "#8a98a8", "#a8763e"];
    const peaux = ["#e0b088", "#d4a47e", "#c99a70"];
    const cheveux = ["#5a4028", "#3a2a1c", "#8a6a44"];
    /* Citoyen des gradins : (x, fy) = centre des pieds, h = 5 à 11 px selon la rangée
       (plus près de nous = plus grand). bras : bit 1 = droit levé, bit 2 = gauche levé. */
    function fig(x, fy, h, robe, skin, hair, bras) {
      const t = fy - h + 1;                                       /* sommet de la figure */
      const hw = h >= 7 ? 3 : 2;                                  /* largeur de la tête */
      const rw = h >= 9 ? 5 : h >= 7 ? 4 : 3;                     /* largeur de la robe */
      const hh = h >= 11 ? 2 : 1;                                 /* hauteur de la chevelure */
      const al = h >= 11 ? 5 : h >= 9 ? 4 : h >= 7 ? 3 : 2;       /* longueur du bras levé */
      const dx = Math.floor(hw / 2), dr = Math.floor(rw / 2);
      P(x - dx, t, hw, hh, hair);
      P(x - dx, t + hh, hw, 1, skin);
      P(x - dr, t + hh + 1, rw, h - hh - 1, robe);
      if (bras & 1) P(x + dr, t - 1, 1, al, skin);
      if (bras & 2) P(x - dr - 1, t - 1, 1, al, skin);
    }
    /* Dos de citoyen au PREMIER PLAN : on le regarde de dos, le joueur marche au milieu
       d'eux pour voter. (c) = centre, w/h = largeur/hauteur, pieds à y=147 (juste au-
       dessus de la bande SOL_JOUR). bandeau = bandeau rouge sur la nuque. */
    function dos(c, w, h, robe, skin, hair, bandeau, bras) {
      const top = 147 - h;
      P(c - Math.floor(w / 2), top + 6, w, h - 6, robe);          /* toge jusqu'au sol */
      P(c - 2, top + 10, 1, h - 16, "rgba(20,16,28,0.15)");       /* plis du tissu */
      P(c + 3, top + 12, 1, h - 18, "rgba(20,16,28,0.15)");
      P(c - 2, top + 5, 3, 1, skin);                              /* nuque */
      P(c - 3, top, 7, 5, hair);                                  /* dos de la tête */
      if (bandeau) P(c - 3, top + 4, 7, 1, "#b8452f");
      const al = h - 18;
      if (bras & 1) { P(c + Math.floor(w / 2), top - 1, 2, al, skin); P(c + Math.floor(w / 2), top - 2, 2, 1, skin); }
      if (bras & 2) { P(c - Math.floor(w / 2) - 2, top - 1, 2, al, skin); P(c - Math.floor(w / 2) - 2, top - 2, 2, 1, skin); }
    }
    /* --- Plan lointain : ciel canonique (identique partout) --- */
    _ciel(X, 64);                                          /* un seul bleu, une seule bande d'horizon */
    P(112, 10, 28, 5, NUAGE); P(122, 7, 16, 4, NUAGE_CLAIR);        /* nuages doux */
    P(232, 14, 30, 5, NUAGE); P(244, 11, 18, 4, NUAGE_CLAIR);
    _birds(X, 60, 14, 3);
    /* --- Acropole au loin (haut-gauche) : colline en gradins + temple au fronton
       triangulaire — plus petit et plus loin (l'ancienne version lisaient « ziggurat ») --- */
    P(0, 56, 112, 6, "#c8bfa4"); P(10, 52, 92, 4, "#d2c9ae");       /* colline en gradins */
    P(26, 48, 60, 4, "#c8bfa4");
    P(30, 44, 52, 3, "#d8d0b4");                                    /* stylobate */
    for (let i = 0; i < 7; i++) {                                   /* colonnade lointaine + trait d'encre */
      P(36 + i * 6, 37, 2, 7, "#f4f0e2");
      P(36 + i * 6, 37, 1, 7, MARBRE_TRAIT);
    }
    P(33, 35, 42, 2, "#e8e2d0"); P(33, 35, 42, 1, MARBRE_TRAIT);    /* architrave */
    for (const [fy, fx, fw] of [[28, 53, 2], [29, 50, 8], [30, 46, 16],
      [31, 42, 24], [32, 38, 32], [33, 34, 40]]) P(fx, fy, fw, 1, "#f4f0e2");  /* fronton triangulaire */
    P(84, 40, 18, 6, "#e8e2d0"); P(82, 38, 22, 2, "#d8d0b4");       /* bâtiment secondaire */
    P(0, 26, 112, 37, "rgba(216,230,240,0.18)");                    /* voile d'atmosphère */
    /* --- Droite lointaine : colline + cyprès (fidèle réf.) --- */
    P(240, 44, 80, 20, "#b4c4a0");
    for (const [tx, th] of [[256, 20], [282, 24], [306, 18]]) {     /* cyprès en goutte */
      P(tx + 3, 62 - th, 2, th, "#3f5c30");
      for (let j = 0; j < th - 3; j += 3) {
        const ww = 3 + Math.round(j * 0.6);
        P(tx + 4 - Math.floor(ww / 2), 62 - th + 2 + j, ww, 2, "#4f7440");
      }
      P(tx + 3, 62 - th, 2, 2, "#6f9a58");
    }
    /* --- Coteau de l'assemblée (vert) + touffes d'herbe éparpillées --- */
    P(0, 62, 320, 118, "#8fa05f");
    for (const [tx, ty] of [[10, 68], [30, 70], [58, 84], [18, 92], [248, 74], [276, 86], [298, 90], [300, 66]])
      P(tx, ty, 3, 1, "#75854e");
    /* --- Bema : rocher à trois marches. L'orateur et son gardien sont à l'échelle
       des citoyens de la rangée la plus proche de la tribune (5 px) : ils sont au
       loin. Le bras levé de l'orateur passe par (160, 79) : c'est l'ancre de
       l'explosion de votes fxBurst(160, 79) dans jeu.js. --- */
    P(142, 84, 36, 4, "#d8d0b4"); P(142, 84, 36, 1, "#e2dac0");     /* marche haute */
    P(134, 88, 52, 4, "#cfc6a8"); P(134, 88, 52, 1, "#e2dac0");     /* marche médiane */
    P(126, 92, 68, 4, "#c6bda1"); P(126, 96, 68, 1, "#a2967c");     /* marche basse */
    _nebula(X, 160, 82, 8, "rgba(255,224,150,0.15)");               /* lueur discrète */
    P(158, 83, 5, 1, "rgba(20,16,28,0.2)");                         /* ombre au sol */
    fig(160, 83, 5, "#f3e6c4", "#e0b088", "#5a4028", 1);            /* orateur, bras levé */
    fig(136, 87, 5, "#8a98a8", "#d4a47e", "#3a2a1c", 0);            /* gardien du bema */
    /* --- Foule en gradins de pierre : 5 rangées DENSES, de loin (petites, haut de
       l'écran) à près (grandes) ; les murets se touchent et chaque rangée est peinte
       pierre + figures de haut en bas, pour que les têtes chevauchent la pierre de la
       rangée derrière (occlusion naturelle). Pieds = ry + 5 (milieu du muret). --- */
    const rangs = [[96, 48, 272, 5, 6], [106, 38, 282, 6, 7], [116, 28, 292, 7, 8],
      [127, 18, 302, 9, 9], [138, 8, 312, 11, 11]];
    const hautsRang = [10, 10, 11, 11, 10];
    for (let i = 0; i < rangs.length; i++) {
      const [ry, x0, x1, h, step] = rangs[i];
      P(x0, ry, x1 - x0 + 1, hautsRang[i], i % 2 ? "#c6bda1" : "#cfc6a8");
      P(x0, ry, x1 - x0 + 1, 1, "#e2dac0");                         /* liseré haut */
      P(x0, ry + hautsRang[i] - 1, x1 - x0 + 1, 1, "#a2967c");      /* liseré bas */
      const seed = 3 + i * 5;
      const n = Math.floor((x1 - x0) / step);
      for (let k = 0; k <= n; k++) {
        if ((k * 7 + seed * 5 + i * 3) % 9 === 0) continue;         /* siège vide (~11 %) */
        const jx = ((k * 7 + seed * 3) % (i >= 3 ? 5 : 3)) - (i >= 3 ? 2 : 1);
        const fx = Math.max(x0, Math.min(x1, x0 + k * step + jx));  /* jitter */
        let bras = (k * 7 + seed * 3 + i * 5) % 10 < 4 ? 1 : 0;     /* ~40 % bras levés */
        if (i >= 2 && (k * 11 + seed * 7 + i) % 23 === 0) bras = 3; /* debout, deux bras */
        fig(fx, ry + 5, h, robes[(k + seed + i) % robes.length], peaux[(k * 3 + seed + i) % 3], cheveux[(k * 5 + seed) % 3], bras);
      }
    }
    /* --- PREMIER PLAN : dos de citoyens géants (26-30 px) — le joueur et les PNJ
       marchent au MILIEU d'eux, comme dans la foule qui vote. Peints en dernier : ils
       masquent les gradins. Leurs têtes (y≈117-120) sont à la hauteur de la tête du
       joueur (y≈114) : il disparaît dans la masse. --- */
    const dosList = [
      [12, 13, 27, 0, 0, 0, 0, 0],
      [42, 15, 29, 1, 1, 1, 1, 1],
      [76, 14, 28, 2, 2, 2, 0, 2],
      [120, 16, 30, 4, 1, 0, 1, 3],
      [148, 14, 27, 3, 0, 2, 0, 1],
      [186, 15, 29, 5, 2, 1, 0, 2],
      [222, 14, 28, 6, 1, 0, 1, 1],
      [258, 16, 30, 7, 0, 2, 0, 3],
      [296, 13, 27, 1, 2, 1, 0, 0],
    ];
    for (const [c, w, h, ri, pi, hi, ba, br] of dosList) dos(c, w, h, robes[ri], peaux[pi], cheveux[hi], ba, br);
    /* --- Sol au premier plan (capture seule : en jeu, la bande SOL_JOUR recouvre) --- */
    P(0, 158, 320, 22, "#75854e");
  },
  carriere: function (X) {
    const P = _P(X);
    /* --- Plan lointain : ciel canonique + falaises de marbre beige (la carrière garde
       sa roche chaude : seul le CIEL rejoint l'identité commune — audit §1, le ciel
       beige d'origine empêchait le marbre de se détacher) --- */
    _ciel(X, 36);                                          /* bleu de midi + bande d'horizon commune */
    P(38, 12, 26, 5, NUAGE); P(46, 8, 14, 5, NUAGE_CLAIR);            /* nuages doux */
    P(226, 14, 30, 5, NUAGE); P(238, 10, 16, 5, NUAGE_CLAIR);
    _birds(X, 130, 12, 3);
    /* falaises de marbre : gauche et droite, faces taillées en gradins */
    P(0, 36, 124, 144, "#e4dcc4");
    P(0, 48, 124, 4, "#cfc6a8"); P(0, 62, 124, 4, "#d8d0b4"); P(0, 78, 124, 5, "#c8bf9e"); P(0, 94, 124, 5, "#cfc6a8");
    for (let i = 0; i < 6; i++) P(14 + i * 20, 42 + ((i * 9) % 64), 8, 3, "#d8d0b4");   /* traces de taille */
    P(124, 36, 84, 144, "#ece5d0");                           /* mur plus clair au fond (joint au ciel à y=36 : pas de trou) */
    P(136, 58, 60, 3, "#dcd4bc"); P(146, 78, 44, 3, "#d8d0b4");
    P(196, 34, 124, 146, "#e8e0cc");
    P(196, 50, 124, 4, "#d8d0b4"); P(196, 66, 124, 4, "#cfc6a8"); P(196, 84, 124, 5, "#c8bf9e"); P(196, 100, 124, 4, "#cfc6a8");
    /* échafaudage sur la falaise droite (grillage de perches) */
    for (let i = 0; i < 6; i++) P(208 + i * 16, 42, 2, 76, "#6a5238");
    for (let i = 0; i < 4; i++) P(206, 52 + i * 16, 92, 2, "#6a5238");
    /* cabanes au sommet de la falaise gauche */
    P(28, 20, 30, 16, "#6a4a2a"); P(24, 14, 38, 7, "#8a6a44"); P(38, 28, 10, 8, "#3a2a1c");   /* cabane + porte */
    P(88, 26, 22, 12, "#5a4028"); P(84, 21, 30, 6, "#7a5a38");
    /* poussière de marbre à la base des falaises */
    _nebula(X, 160, 110, 70, "rgba(250,244,226,0.55)");
    P(0, 108, 320, 12, "rgba(250,246,232,0.5)");
    /* --- Plan médian : grue en A, corde, dalle suspendue --- */
    for (let i = 0; i <= 38; i++) P(172 + i, 140 - Math.round(96 * i / 38), 3, 5, "#5a4028");  /* jambe gauche (marches) */
    for (let i = 0; i <= 38; i++) P(248 - i, 140 - Math.round(96 * i / 38), 3, 5, "#5a4028");  /* jambe droite (marches) */
    P(166, 136, 14, 6, "#4a3420"); P(242, 136, 14, 6, "#4a3420");      /* pieds */
    P(192, 40, 38, 5, "#4a3420");                                        /* flèche */
    P(205, 45, 10, 7, "#6a4a2a");                                        /* poulie */
    P(207, 47, 6, 3, "#f2c14e");                                         /* galet doré */
    P(209, 52, 2, 48, "#3a2c1e");                                        /* corde */
    P(196, 100, 28, 11, "#e8e0cc"); P(218, 100, 6, 11, "#b8ae94");      /* dalle de marbre suspendue */
    P(196, 100, 28, 2, "#f4eedd");
    /* roue hydraulique (gauche) : jante + rayons + moyeu + piètement */
    P(36, 82, 44, 5, "#6a4a2a"); P(36, 121, 44, 5, "#6a4a2a");          /* jante haut/bas */
    P(36, 82, 5, 44, "#6a4a2a"); P(75, 82, 5, 44, "#6a4a2a");           /* jante gauche/droite */
    P(56, 86, 4, 36, "#7a5a38"); P(40, 102, 36, 4, "#7a5a38");          /* rayons principaux */
    for (let i = 0; i < 16; i++) P(41 + i, 88 + i, 3, 3, "#5f4226");    /* diagonale 1 */
    for (let i = 0; i < 16; i++) P(73 - i, 88 + i, 3, 3, "#5f4226");    /* diagonale 2 */
    P(52, 98, 12, 12, "#4a3420"); P(55, 101, 6, 6, "#6a4a2a");          /* moyeu */
    P(48, 126, 6, 16, "#4a3420"); P(66, 126, 6, 16, "#4a3420");         /* piètement */
    P(48, 132, 26, 3, "#5a4028");
    /* --- Plan proche : sol de carrière, rails, marbre, ouvriers --- */
    P(0, 118, 320, 62, "#cbbf9e");
    for (let i = 0; i < 14; i++) P(8 + i * 23, 122 + ((i * 5) % 22), 9, 3, "#b8ac8c");   /* texture du sol */
    P(96, 130, 74, 5, "#6a4a2a"); P(100, 135, 5, 8, "#4a3420"); P(160, 135, 5, 8, "#4a3420");  /* rails au sol */
    P(140, 126, 20, 10, "#e8e0cc"); P(156, 126, 4, 10, "#b8ae94"); P(142, 136, 16, 8, "#d8d0b4"); /* pile de dalles */
    /* ouvriers (figures de fond) : porteur de seau + deux hommes dont un qui désigne */
    P(118, 128, 5, 5, "#e0b088"); P(116, 133, 9, 9, "#f3e6c4"); P(117, 142, 7, 6, "#4a3a2a");   /* homme en blanc */
    P(128, 132, 4, 6, "#8a6a44"); P(126, 138, 8, 8, "#b4643e");        /* seau devant lui */
    P(276, 130, 5, 5, "#e0b088"); P(274, 135, 9, 10, "#d9603f"); P(283, 134, 6, 2, "#e0b088");  /* homme qui désigne (bras) */
    P(292, 132, 5, 5, "#e0b088"); P(290, 137, 9, 8, "#f3e6c4");        /* homme en creme */
  },
  oikos: function (X) {
    const P = _P(X);
    /* --- Plan lointain : ciel canonique au-dessus de la maison ---
       Le ciel continue derrière les pans de mur (hCiel=120) : la bande d'horizon
       commune tombe pile sur la ligne de toit (y=24), ce qui détache les tuiles.
       Les anciens nuages #f4f8fc/#eef2f6 faisaient une « bande blanche » dans le
       seul ciel visible (audit §2) : remplacés par NUAGE, teinte proche du ciel. */
    _ciel(X, 24, 120);
    _birds(X, 150, 12, 3);
    P(40, 14, 26, 5, NUAGE); P(46, 10, 14, 5, NUAGE_CLAIR); /* nuages doux */
    P(190, 20, 28, 5, NUAGE); P(200, 16, 16, 5, NUAGE_CLAIR);
    /* --- Plan médian : façade de la maison (oikos) --- */
    P(12, 34, 296, 86, "#e6dcc4");                          /* mur en pisé (crépi clair) */
    for (let i = 0; i < 14; i++)                             /* taches de crépi (texture) */
      P((i * 47 + 30) % 290 + 16, 48 + ((i * 23) % 56), 5 + (i % 3) * 2, 3, "#dcd0b4");
    P(12, 116, 296, 4, "#cbbd9d");                           /* soubassement de pierre */
    for (let t = 0; t < 12; t++) P(24 + t * 24, 116, 2, 4, "#b3a482"); /* joints de soubassement */
    P(12, 34, 296, 8, "#a5654a");                           /* sous-face du toit (ombre chaude) */
    for (let r = 0; r < 3; r++) {                            /* rangs de tuiles */
      P(12 + r * 4, 34 - r * 5, 296 - r * 8, 4, r % 2 ? "#cf5a40" : "#b84a34");
      for (let t = 0; t < 14 + r * 2; t++)                   /* joints de tuiles */
        P(16 + r * 4 + ((t * 19 + r * 5) % (284 - r * 8)), 34 - r * 5, 3, 4, "#8a3020");
    }
    P(20, 24, 280, 1, "#e89a78");                            /* reflet du soleil sur la crête */
    for (let t = 0; t < 18; t++) P(22 + t * 15, 24, 8, 4, "#9c3626"); /* tuiles de faîtage capotées */
    P(12, 38, 296, 2, "#8a3020");                            /* ligne sombre du débord de toit */
    for (const px of [40, 266]) {                            /* pilastres : chapiteau + fût + base */
      P(px - 1, 48, 16, 6, "#cdbf9f");
      P(px, 54, 14, 66, "#c7b997");
      P(px - 1, 118, 16, 4, "#cdbf9f");
    }
    /* porte : encadrement + panneaux */
    P(142, 62, 36, 6, "#4a3020");                            /* linteau (symétrique, centré x=160) */
    P(144, 68, 5, 52, "#4a3020"); P(171, 68, 5, 52, "#4a3020");   /* jambages symétriques */
    P(149, 68, 22, 52, "#2a1c12");                           /* vantail */
    for (let i = 1; i <= 2; i++) P(149 + i * 7, 68, 1, 52, "#1a100a");   /* joints de panneaux */
    P(158, 94, 3, 3, "#f2c14e");                             /* anneau de la porte (doré, centré) */
    /* fenêtres encadrées, symétriques (centres x=98 / x=222) :
       linteau de pierre, cadre bois, vitre à 4 carreaux, appui avec ombre */
    for (const wx of [86, 210]) {
      P(wx, 42, 24, 4, "#cdbf9f");                           /* linteau de pierre */
      P(wx + 2, 46, 20, 32, "#4a3020");                      /* cadre en bois sombre */
      P(wx + 4, 48, 16, 28, "#a9c6d6");                      /* vitrage (bleu du ciel) */
      P(wx + 11, 48, 2, 28, "#4a3020");                      /* croisillon vertical */
      P(wx + 4, 61, 16, 2, "#4a3020");                       /* croisillon horizontal */
      P(wx + 6, 50, 2, 6, "#dceaf2"); P(wx + 14, 64, 3, 6, "#dceaf2"); /* reflets du ciel */
      P(wx - 1, 78, 26, 3, "#cdbf9f");                       /* appui de pierre */
      P(wx + 2, 81, 20, 2, "rgba(90,80,60,0.16)");           /* ombre sous l'appui */
    }
    /* store rayé (crème / terracotta) au-dessus de la porte, bord festonné */
    P(136, 53, 48, 2, "#a5432c");                            /* barre de fixation */
    for (let s = 0; s < 6; s++) {
      const c = s % 2 ? "#f2e2c0" : "#cf6a44";               /* bandes alternées */
      P(136 + s * 8, 55, 8, 6, c);                           /* toile du store */
      P(136 + s * 8, 61, 8, s % 2 ? 2 : 3, c);               /* festons (alternés) */
    }
    /* --- Plan proche : sol pavé au soleil, ombre du toit, poteries --- */
    P(0, 120, 320, 60, "#b3a68c");                           /* bandes de pavés */
    for (let i = 0; i < 16; i++) P(8 + i * 20, 128 + (i % 3) * 8, 10, 4, "#a2957c");
    P(12, 120, 296, 6, "rgba(90,80,60,0.16)");               /* ombre portée du débord de toit */
    P(146, 120, 30, 8, "rgba(255,246,214,0.20)");            /* seuil éclairé par la porte ouverte */
    P(148, 118, 26, 4, "#c7b997");                            /* seuil de la porte (pierre) */
    /* deux amphores symétriques de part et d'autre de la porte (centres x=134 / x=185),
       posées au sol (bas = y=121), anses en « C » reliées au col et à la panse */
    for (const [cx, s] of [[134, -1], [185, 1]]) {
      P(cx - 5, 86, 11, 3, "#9a5034");                       /* lèvre */
      P(cx - 3, 89, 7, 5, "#b4643e");                        /* col */
      P(cx - 6, 94, 13, 15, "#b4643e");                      /* panse */
      P(cx - 4, 99, 9, 5, "#7a3a20");                        /* décor sombre (bande) */
      P(cx - 4, 109, 9, 4, "#b4643e");                       /* épaule */
      P(cx - 3, 113, 7, 5, "#9a5034");                       /* base */
      P(cx - 2, 118, 5, 4, "#9a5034");                       /* pied (posé au sol) */
      /* anse du côté extérieur : jamais détachée du corps */
      P(s < 0 ? cx - 6 : cx + 2, 90, 5, 2, "#7a3a20");       /* haut : rejoint le col */
      P(s < 0 ? cx - 8 : cx + 7, 90, 2, 10, "#7a3a20");      /* barreau extérieur */
      P(s < 0 ? cx - 8 : cx + 5, 98, 4, 2, "#7a3a20");       /* bas : rejoint la panse */
    }
    /* olivier en pot : tronc plongeant dans le rebord, pot ancré au sol (bas = y=121) */
    P(288, 58, 4, 55, "#4a3020");                            /* tronc principal */
    P(279, 70, 10, 3, "#4a3020");                            /* branche gauche (rejoint la masse) */
    P(288, 64, 9, 3, "#4a3020");                             /* branche droite */
    P(271, 58, 16, 14, "#3f9a86");                           /* masse feuillue gauche */
    P(284, 56, 14, 14, "#3f9a86");                           /* masse feuillue droite */
    P(278, 46, 13, 14, "#3f9a86");                           /* sommet central */
    P(275, 60, 6, 4, "#5fb3a4");                             /* éclats de lumière */
    P(289, 58, 6, 4, "#5fb3a4");
    P(282, 111, 17, 3, "#9a5034");                           /* rebord du pot (coiffe le tronc) */
    P(284, 114, 13, 7, "#b4643e");                           /* corps du pot */
    P(283, 120, 15, 2, "#9a5034");                           /* pied du pot (au sol) */
  },
  chemin: function (X) {
    const P = _P(X);
    /* --- Plan lointain : ciel canonique + ville d'Athènes aux murs clairs --- */
    _ciel(X, 80);                                                   /* bleu de midi + bande d'horizon commune */
    _birds(X, 150, 10, 3);
    P(30, 18, 28, 5, NUAGE); P(38, 14, 16, 5, NUAGE_CLAIR);         /* nuages doux */
    P(184, 30, 30, 5, NUAGE); P(194, 26, 16, 5, NUAGE_CLAIR);
    for (let i = 0; i < 9; i++) {                                   /* silhouettes de la ville (pisé au soleil) */
      const bx = 4 + i * 35, bw = 12 + ((i * 5) % 10), bh = 8 + ((i * 7) % 14);
      P(bx, 80 - bh, bw, bh, i % 2 ? "#e2d6bb" : "#d8cbb0");
      if (bh >= 12) { P(bx + 3, 80 - bh + 3, 2, 2, "#8a7a5e"); P(bx + bw - 5, 80 - bh + 6, 2, 2, "#8a7a5e"); }
    }
    /* temple lointain au centre (marbre clair, porte à l'ombre) */
    P(140, 56, 40, 16, "#e8eef6");
    for (let i = 0; i < 4; i++) P(144 + i * 9, 58, 4, 12, "#c6d2e0");
    P(150, 62, 3, 7, "#6a5a44");                                    /* porte du temple (ombre) */
    /* --- Plan médian : colline + cyprès (paires symétriques) --- */
    P(0, 80, 320, 100, "#7f9a5c");
    for (let i = 0; i < 14; i++) P(((i * 49 + 11) % 310), 86 + ((i * 17) % 20), 6 + (i % 3) * 2, 3, "#6b8a4a");   /* bruyère sur la colline */
    function cyp(x) { P(x - 1, 60, 3, 22, "#3a2c1e"); P(x - 5, 44, 11, 18, "#37613f"); P(x - 3, 34, 7, 12, "#457049"); P(x - 1, 26, 3, 10, "#548256"); }
    cyp(48); cyp(92); cyp(228); cyp(272);                           /* ancrés à la ligne de colline (y=82) */
    /* --- Plan proche : route en perspective, ornières + pierres miliiaires --- */
    P(116, 80, 88, 100, "#b8925a");                                  /* emprise large de la route */
    P(140, 80, 40, 100, "#c9a86a");                                  /* carrefour clair (axe) */
    for (let i = 0; i < 10; i++) {                                   /* ornières convergentes + joints de pavés */
      P(150 - i, 84 + i * 9, 20 + i * 2, 3, "#9a7a48");
      if (i % 2) { P(134 - i * 2, 88 + i * 9, 5 + i, 2, "#9a7a48"); P(176 + i * 2, 88 + i * 9, 5 + i, 2, "#9a7a48"); }
    }
    for (let i = 0; i < 10; i++) {                                   /* cailloux au bord de la route */
      const gx = ((i % 5) * 26);                                      /* côté gauche */
      P(8 + gx, 92 + ((i * 7) % 70), 3 + (i % 2), 2, "#2f5a44");
      P(296 - gx, 100 + ((i * 9) % 60), 3 + (i % 3), 2, i % 2 ? "#cdd8e6" : "#9aa8c0");   /* cailloux clairs (marbre) */
    }
    P(104, 108, 7, 9, "#c6d2e0");                                    /* pierre miliiaire au bord de la route */
    P(103, 117, 9, 5, "#a8b4c4");                                     /* socle de la pierre */
    for (let i = 0; i < 4; i++) {                                     /* traces d'effACEMENT sur l'axe central */
      P(156 - ((i % 2) * 6), 96 + i * 20, 5, 3, "#b8925a");
    }
  },
  porte: function (X) {
    const P = _P(X);
    /* --- Plan lointain : ciel canonique + Acropole sur la colline en arrière-plan --- */
    _ciel(X, 96, 120);                                               /* ciel de midi continu derrière la muraille */
    _birds(X, 150, 26, 3);
    P(46, 22, 30, 5, NUAGE); P(54, 18, 18, 5, NUAGE);                /* nuages doux */
    P(176, 40, 30, 5, NUAGE); P(186, 36, 18, 5, NUAGE_CLAIR);
    P(0, 96, 320, 24, "#7f9460");                                    /* colline sous la porte (assise de la muraille) */
    /* Acropole lointaine assise sur cette colline (désaturée par la distance), porte à l'ombre */
    P(30, 78, 18, 4, "#b8c4d4");                                      /* fronton (sommet) */
    P(22, 82, 34, 4, "#b8c4d4");                                      /* entablement + corniche */
    for (let i = 0; i < 5; i++) P(24 + i * 7, 86, 3, 10, "#d5e0ec");  /* colonnade lointaine */
    P(36, 88, 3, 8, "#6a5a44");                                       /* porte intérieure (ombre) */
    /* --- Plan médian : propylée — muraille de calcaire clair, triglyphes, passage voûté --- */
    P(90, 40, 140, 80, "#d2c9ae");                                    /* linteau / entablement */
    for (let i = 0; i < 12; i++) {                                    /* triglyphes sur l'entablement */
      P(94 + i * 11, 42, 6, 7, "#b0a488");
      P(95 + i * 11, 43, 2, 5, "#c2b79a");                            /* rainures des triglyphes */
    }
    P(100, 50, 24, 70, "#c9c0a4"); P(196, 50, 24, 70, "#c9c0a4");     /* massifs de porte */
    for (let i = 0; i < 5; i++) {                                     /* assises de pierres (joints horizontaux) */
      P(100, 56 + i * 13, 24, 2, "#b0a488"); P(196, 56 + i * 13, 24, 2, "#b0a488");
    }
    for (const mx of [100, 196]) {                                    /* faces d'ombre sur les massifs */
      P(mx, 50, 4, 70, "#a89c80"); P(mx + 20, 50, 4, 70, "#ded5ba");
    }
    P(124, 50, 72, 70, "#3a3a36");                                    /* passage voûté (ombre profonde) */
    _nebula(X, 160, 110, 30, "rgba(255,226,170,0.18)");              /* jour traversant le seuil (ville vivante) */
    P(148, 60, 24, 60, "#6a4a2a");                                    /* vantaux de chêne */
    for (let i = 0; i < 3; i++) P(150 + i * 7, 62, 2, 56, "#4a3020"); /* joints des vantaux */
    P(157, 90, 4, 4, "#f2c14e");                                      /* anneau doré du vantail droit */
    /* --- Plan proche : grandes marches + torchères éteintes en pied de mur --- */
    P(0, 120, 320, 60, "#c8c2ae");                                    /* place devant la porte */
    for (let i = 0; i < 16; i++) P(((i * 41 + 7) % 300), 132 + ((i * 13) % 36), 12, 3, "#a8a290"); /* joints de pavage */
    P(50, 100, 220, 5, "#b8b09a"); P(40, 105, 240, 5, "#c2bba5");     /* marches élargies descendant au sol */
    for (let r = 0; r < 2; r++) {                                     /* joints verticaux des marches */
      for (let t = 0; t < 8 + r * 3; t++) P(56 + ((t * 19 + r * 7) % (208 - r * 8)), 100 + r * 5, 4, 5, "#a8a290");
    }
    P(40, 110, 240, 10, "#beb7a1");                                    /* dernière marche (seuil) */
    P(140, 110, 40, 4, "#eef3f8");                                     /* bande de marbre blanc sur le seuil */
    /* torchères : socle + tige jusqu'au sol + corbeule de bronze — pas de flamme (plein jour) */
    for (const tx of [70, 247]) {
      P(tx - 3, 116, 11, 4, "#8a7452");                                /* pied de la tige */
      P(tx, 72, 3, 46, "#8a7452");                                     /* tige jusqu'au sol */
      P(tx - 4, 64, 10, 8, "#b08a4a");                                 /* corbeule (bronze au soleil) */
      P(tx - 2, 66, 6, 4, "#4a3420");                                  /* creux de la corbeule */
    }
  },
  atelier: function (X) {
    const P = _P(X);
    function pot(x, y, s) {                                     /* poterie — base y, taille s (1 menue / 2 large) */
      P(x - s, y - 5 * s, 2 * s, 1, "#9a5034");                 /* lèvre */
      P(x - s + 1, y - 4 * s, s, 2, "#b4643e");                 /* col */
      P(x - 2 * s, y - 2 * s - 1, 4 * s, 2 * s + 1, "#b4643e"); /* panse */
      P(x, y - 2 * s - 1, 1, 2 * s + 1, "#9a5034");             /* ombre latérale */
    }
    function moule(x, y, w) {                                   /* plateau de moules à coupelles (base y) */
      P(x, y - 10, w, 10, "#8a6a44");
      P(x, y - 10, w, 2, "#a8845a");
      for (let r = 0; r < 2; r++) for (let c = 0; c < w / 8; c++) P(x + 4 + c * 8, y - 8 + r * 4, 3, 2, "#3a2a1c");
    }
    /* --- Plafond : charpente de bois sombre (intérieur, fidèle réf. potier) ---
       Aucun ciel : l'atelier est la seule zone couverte, le système d'heure de la
       journée n'y pose qu'un voile de lumière (pas de dégradé de ciel). */
    P(0, 0, 320, 8, "#1c1410");
    P(0, 8, 320, 5, "#3a2a1c"); P(0, 8, 320, 1, "#5a4028");
    P(0, 13, 320, 3, "#2c2016");                       /* bande de liaison (jamais de trou transparent) */
    P(0, 16, 320, 4, "#2c2016"); P(0, 20, 320, 3, "#4a3420");  /* poutre basse jusqu'au crépi (y=23) */
    for (let i = 0; i < 8; i++) P(16 + i * 40, 8, 5, 15, "#241a10");      /* caisses de charpente */
    /* --- Murs : crépi ocre brut + taches de chaux --- */
    P(0, 23, 320, 157, "#6a5236");
    for (let i = 0; i < 18; i++) P(((i * 41 + 9) % 306), 30 + ((i * 17) % 70), 7 + (i % 3) * 2, 4 + (i % 2) * 2, i % 2 ? "#5f4830" : "#75603f");
    P(0, 23, 320, 3, "#54402a");                                          /* ombre sous la charpente */
    /* --- Fenêtre (gauche) : cadre, vitre claire à losanges, halo chaud --- */
    _nebula(X, 38, 62, 46, "rgba(255,224,150,0.45)");
    _nebula(X, 70, 84, 74, "rgba(255,214,130,0.22)");
    P(10, 30, 56, 68, "#3a2a1c");                                         /* cadre sombre */
    P(14, 34, 48, 60, "#dfe6e2");                                         /* vitre claire */
    P(14, 62, 48, 32, "#e8dcb8");                                         /* reflet chaud bas */
    for (let i = 0; i < 7; i++) P(18 + i * 7, 36 + i * 8, 2, 10, "#8a98a8");   /* losanges (diagonale 1) */
    for (let i = 0; i < 7; i++) P(18 + i * 7, 88 - i * 8, 2, 10, "#8a98a8");  /* losanges (diagonale 2) */
    P(8, 98, 60, 4, "#4a3a24");                                           /* appui de la fenêtre */
    pot(26, 98, 1); pot(42, 98, 1);                                       /* pots posés sur l'appui */
    /* balai suspendu (tout à gauche) */
    P(5, 32, 1, 14, "#8a6a44"); P(4, 44, 3, 16, "#6a4a2a");
    P(2, 58, 7, 16, "#a8845a"); P(4, 58, 1, 16, "#8a6a3c"); P(7, 58, 1, 16, "#8a6a3c");
    /* --- Étagères + poteries (mur du fond) --- */
    P(108, 50, 124, 4, "#5a4028"); P(112, 54, 3, 6, "#4a3420"); P(224, 54, 3, 6, "#4a3420");
    pot(118, 50, 1); pot(134, 50, 2); pot(150, 50, 1); pot(176, 50, 2); pot(196, 50, 1); pot(216, 50, 2);
    P(128, 76, 108, 4, "#5a4028"); P(132, 80, 3, 6, "#4a3420"); P(228, 80, 3, 6, "#4a3420");
    pot(138, 76, 1); pot(156, 76, 2); pot(176, 76, 1); pot(200, 76, 2); pot(222, 76, 1);
    pot(64, 118, 3);                                          /* grande amphore sous la fenêtre */
    /* --- Établi : plan + pieds + poteries & plateaux de moules --- */
    P(70, 92, 180, 8, "#6a4a2a"); P(70, 92, 180, 2, "#8a6a44");
    P(70, 100, 180, 4, "#4a3420");
    P(76, 104, 8, 44, "#3a2a1c"); P(236, 104, 8, 44, "#3a2a1c");
    P(76, 126, 168, 3, "#3a2a1c");
    pot(86, 92, 2); pot(100, 92, 1);
    moule(116, 92, 40);
    pot(164, 92, 2);
    moule(178, 92, 32);
    pot(220, 92, 1); pot(234, 92, 2);
    /* --- Four (droite) : masse de pierre, gueule sombre, braises, fumée --- */
    P(254, 70, 60, 5, "#3a2a1c");
    P(256, 75, 56, 73, "#4a3a28");
    for (let i = 0; i < 8; i++) P(260 + ((i * 13) % 48), 80 + ((i * 11) % 58), 6, 4, i % 2 ? "#54402a" : "#423322");
    P(268, 92, 28, 24, "#1c1410");
    _nebula(X, 282, 104, 16, "rgba(255,150,70,0.5)");
    P(274, 102, 16, 7, "#d9603f"); P(278, 104, 8, 4, "#f2c14e");
    P(280, 58, 4, 10, "rgba(220,210,190,0.25)"); P(285, 44, 5, 12, "rgba(220,210,190,0.20)"); P(279, 32, 6, 10, "rgba(220,210,190,0.15)");
    /* --- Sol : sombre, rayon de la fenêtre, poteries au pied --- */
    P(0, 118, 320, 62, "#2c2216");
    for (let i = 0; i < 12; i++) P(((i * 47 + 11) % 306), 124 + ((i * 13) % 18), 8, 2, "#241c12");
    for (const [ox, oy, ow, a] of [[14, 118, 28, "rgba(255,214,130,0.22)"], [22, 121, 38, "rgba(255,214,130,0.18)"],
        [30, 124, 48, "rgba(255,214,130,0.15)"], [38, 127, 58, "rgba(255,214,130,0.12)"], [46, 130, 68, "rgba(255,214,130,0.10)"],
        [54, 133, 78, "rgba(255,214,130,0.08)"], [62, 136, 88, "rgba(255,214,130,0.06)"]]) P(ox, oy, ow, 4, a); /* rayon de lumière */
    for (let i = 0; i < 6; i++) P(30 + i * 12, 122 + ((i * 7) % 16), 1, 1, "rgba(255,230,160,0.55)");   /* poussières dans le rayon */
    pot(104, 148, 1); pot(120, 148, 2);                                  /* poteries sous l'établi */
    P(232, 134, 14, 14, "#5a4028"); P(230, 132, 18, 3, "#4a3420"); P(234, 138, 10, 6, "#6a4a2a");  /* seau */
    P(150, 138, 18, 10, "#a8845a"); P(152, 136, 14, 3, "#8a6a3c");      /* panier d'osier */
    P(208, 144, 8, 4, "#8a5a3a"); P(220, 145, 6, 3, "#9a5034");         /* boules d'argile */
  },
  temple: function (X) {
    const P = _P(X);
    /* --- Plan lointain : ciel canonique derrière le temple --- */
    _ciel(X, 104, 110);                                              /* un seul bleu, une seule bande d'horizon */
    _birds(X, 198, 18, 2);
    P(200, 6, 26, 5, NUAGE); P(210, 2, 16, 5, NUAGE_CLAIR);          /* nuages doux */
    /* fronton en escalier au-dessus de l'entablature (chaque marche reçoit une
       arête d'encre 1 px : le marbre se détache du ciel pâle — audit §2) */
    P(58, 26, 204, 6, "#cdd8e6"); P(58, 26, 204, 1, MARBRE_TRAIT);
    P(80, 20, 160, 6, "#b0bcd0"); P(80, 20, 160, 1, MARBRE_TRAIT);
    P(106, 14, 108, 6, "#cdd8e6"); P(106, 14, 108, 1, MARBRE_TRAIT);
    P(135, 8, 50, 6, "#b0bcd0");  P(135, 8, 50, 1, MARBRE_TRAIT);
    P(40, 32, 240, 8, "#b0bcd0");                                     /* corniche sommitale */
    P(40, 32, 240, 1, MARBRE_TRAIT);
    P(40, 40, 240, 12, "#cdd8e6");                                    /* entablature */
    P(40, 40, 240, 1, MARBRE_TRAIT);
    for (let i = 0; i < 12; i++) P(48 + i * 19, 43, 7, 5, "#f2c14e"); /* frise dorée sur l'entablature */
    /* --- Plan médian : cella (sacrifice) + colonnade dorée au centre --- */
    P(150, 78, 20, 32, "#f2c14e");                                    /* autel en bronze (au fond de la cella) */
    _nebula(X, 160, 92, 16, "rgba(255,190,90,0.5)");                  /* halo de la flamme sacrée */
    P(154, 78, 12, 10, "#ffe9a8");                                     /* flammes (cœurs chauds) */
    for (let i = 0; i < 3; i++) P(156 + i * 4, 74 - i * 3, 4, 6, ["#f2c14e", "#ffe9a8", "#d9603f"][i]); /* langues de feu */
    for (let i = 0; i < 8; i++) {                                      /* colonnade : fût clair + ombre latérale + chapiteau */
      const cx = 52 + i * 30;
      P(cx, 52, 14, 58, "#dfe8f2");                                    /* fût */
      P(cx, 52, 1, 58, MARBRE_TRAIT);                                   /* arête d'encre côté ombre (contraste sur le ciel) */
      for (let fl = 0; fl < 5; fl++) P(cx + 2 + fl * 2, 56 + fl * 9, 1, 7, "#b0bcd0");   /* cannelures du fût */
      P(cx - 1, 48, 16, 5, "#cdd8e6");                                  /* chapiteau */
      P(cx - 1, 48, 16, 1, MARBRE_TRAIT);
    }
    for (let i = 0; i < 3; i++) {                                      /* offrandes : amphores & guirlandes sur l'autel */
      P(142 + i * 6, 96 - i * 2, 5, 8, ["#b4643e", "#d9603f", "#9a5034"][i]); /* amphores (col/panse) */
    }
    P(150, 78, 20, 2, "#b0bcd0");                                      /* table de l'autel (marbre) */
    for (let i = 0; i < 4; i++) P(152 + i * 5, 76 - (i % 2), 3, 4, "#f2c14e");         /* guirlandes de lauriers sur l'autel */
    /* --- Plan proche : stylobate + socle taillé dans la pierre --- */
    P(0, 110, 320, 70, "#b3ad98");                                     /* assise du temple (pierre au soleil) */
    for (let i = 0; i < 8; i++) {                                      /* blocs de la cella (pierres taillées) */
      P(52 + i * 30, 110, 16, 4, "#a19b86");                            /* joints du stylobate */
    }
    P(40, 110, 240, 4, "#8a98b0"); P(36, 114, 248, 4, "#7a88a0");      /* socle en escalier */
    for (let i = 0; i < 7; i++) {                                      /* marques de joints sur le socle */
      const jx = 44 + i * 36;
      P(jx, 115, 4, 2, "#9aa8c0");
      P(jx + 14, 115, 2, 2, "#b0bcd0");                                 /* éclat de lumière (poli) */
    }
    for (let i = 0; i < 6; i++) {                                      /* herbes & fleurs sauvages au pied du temple */
      P(50 + i * 40, 96, 16, 4, "#3f6a3f");
      P(54 + i * 40, 92, 8, 4, "#2a4a2a");
      P(57 + i * 40, 91, 2, 3, i % 2 ? "#d9603f" : "#ffe9a8");          /* fleurs (corail & or) */
    }
    /* marches de l'entrée centrale descendant vers le spectateur */
    P(140, 114, 40, 4, "#cdd8e6");                                     /* seuil central (marbre clair) */
    for (let r = 0; r < 3; r++) {                                      /* gradins de l'entrée */
      P(120 - r * 6, 118 + r * 5, 80 + r * 12, 4, ["#b0bcd0", "#9aa8c0", "#8a98b0"][r]);
    }
  },
  rue: function (X) {
    const P = _P(X);
    /* --- Plan lointain : ciel canonique + toits tuilés des maisons de la rue --- */
    _ciel(X, 70);                                                    /* bleu de midi + bande d'horizon commune */
    _birds(X, 150, 10, 3);
    P(46, 18, 28, 5, NUAGE); P(54, 14, 16, 5, NUAGE_CLAIR);          /* nuages doux */
    P(186, 30, 30, 5, NUAGE); P(196, 26, 16, 5, NUAGE);
    P(0, 70, 320, 50, "#b4a68c");                                    /* ruelles à l'ombre derrière les façades (bande non bâtie) */
    const cols = ["#e6dcc4", "#ded2b6", "#e9e0c8", "#d9cdb0"];
    /* --- Plan médian : façades encordelées, boutiques éclairées de l'intérieur --- */
    for (let i = 0; i < 5; i++) {
      const x0 = 8 + i * 64;                                          /* façade (mur en pisé) */
      P(x0, 74, 56, 44, cols[i % 4]);
      for (let s = 0; s < 3; s++) {                                   /* joints d'assises sur le mur */
        const sy = 82 + s * 12;
        P(x0 + 2, sy, 52, 1, "#c4b898");
      }
      /* toit tuilé avec rangée de tuiles visibles (avant-corps) */
      for (let r = 0; r < 3; r++) {
        P(x0 - 6 + r * 2, 66 + r * 3, 64 - r * 4, 3, i % 2 ? "#cf5a40" : "#b84a34");
      }
      /* fenêtre à croisillons : vitre bleutée qui reflète le ciel */
      P(x0 - 1, 86, 18, 18, "#b4643e");                               /* encadrement de la fenêtre (bois) */
      P(x0 + 1, 88, 14, 14, "#a9c6d6");                                /* vitrage (reflet du ciel) */
      P(x0 + 7, 88, 2, 14, "#5a3a1a");                                  /* croisillon vertical */
      P(x0 + 1, 94, 14, 2, "#5a3a1a");                                  /* croisillon horizontal */
      for (let c = 0; c < 3; c++) {                                    /* reflets du ciel dans la vitre */
        P(x0 + 3 + c * 4, 90 + ((c % 2)) , 2, 3, "#dceaf2");
      }
      P(x0 - 1, 105, 18, 2, "rgba(90,80,60,0.12)");                    /* ombre de l'appui sur le mur */
      /* porte de la maison avec bouton doré (boutique) */
      P(x0 + 40, 86, 12, 32, "#2a1c12");                                /* vantail sombre (jusqu'au sol) */
      for (let j = 0; j < 3; j++) P(x0 + 43 + j * 3, 88, 2, 26, "#1a100a");   /* lames du vantail */
      P(x0 + 45, 100, 2, 2, "#f2c14e");                                  /* bouton doré de la porte */
    }
    /* --- Plan proche : rue pavée + étals de marché au pied des façades --- */
    P(0, 120, 320, 60, "#c2a06a");                                     /* sol (pierre au soleil) */
    for (let i = 0; i < 14; i++) {                                      /* joints de pavés (texture du sol) */
      P(6 + ((i * 27) % 304), 128 + ((i * 13) % 34), 10, 2, "#a8865a");
    }
    P(0, 120, 320, 6, "rgba(90,80,60,0.14)");                           /* ombre des débords de toit sur la rue */
    _crowd(X, 118, 8, "#e0b088", "#7a5aa8", "#d9603f", 7);              /* promeneurs dans la rue */
    for (let i = 0; i < 3; i++) {                                      /* étals de marché au pied des façades */
      const x0 = [24, 150, 264][i];
      P(x0 - 2, 116, 28, 5, "#b4643e");                                 /* plan de l'étal (bois, ancré au sol) */
      for (let s = 0; s < 4; s++) {                                     /* marchandises sur l'étal (fruits/jarres/pains) */
        P(x0 + s * 7, 110 - ((s % 2)) , 5, 4, ["#d9603f", "#f2c14e", "#b4643e"][i % 3]);
      }
    }
  },
  /* ---- Carte d'Athènes : vue stylisée « parchemin de jour » (fillRect uniquement).
     Sert de fond au mode "carte_ville" (auto-cachée par buildBGCache). Les NOMS de
     zones et les labels sont dessinés dynamiquement par drawVille (ptext), PAS ici —
     donnees.js ne doit pas dépendre de ptext. Les rectangles cliquables (VILLE) sont
     tracés par-dessus dans drawVille, pas dans ce peintre. Disposition des repères
     IDENTIQUE à l'ancienne version nocturne (mer, rivières, Acropole, Pnyx, théâtre,
     Agora, Céramique, Muraille Longue, Lycabette, stade, routes) : seules les couleurs
     passent au jour, aucun repère n'est déplacé. */
  ville: function (X) {
    const P = _P(X);
    /* --- base : parchemin (fond) puis terre (presque tout le haut).
       Contraste resserré (audit §3) : le fond était si proche du blanc que les
       libellés et les contours des zones disparaissaient. Le sud (mer) et les
       grands repères gagnent une ligne de côte / une arête sombre 1 px. --- */
    P(0, 0, 320, 180, "#d9c9a4");
    P(0, 0, 320, 156, "#e3d5b2");
    /* --- mer : Golfe Saronique en bas + baie de l'est (cap Sounion) --- */
    P(0, 156, 320, 24, "#6fb0c6");
    P(250, 110, 70, 46, "#6fb0c6");
    P(232, 138, 20, 18, "#6fb0c6");
    P(0, 156, 320, 1, "#4a8aa2");                            /* ligne de côte (détache la mer de la terre) */
    P(250, 110, 1, 46, "#4a8aa2"); P(232, 138, 1, 18, "#4a8aa2");
    /* --- rivières : Eridanos (ouest, du nord vers le golfe) + Ilissos (est) --- */
    P(150, 40, 10, 116, "#6fb0c6");
    P(210, 80, 8, 76, "#6fb0c6");
    P(150, 40, 1, 116, "#4a8aa2"); P(210, 80, 1, 76, "#4a8aa2");
    /* --- Acropole : plateau rocheux + Parthénon (au-dessus du rect zone 3) --- */
    P(178, 34, 64, 46, "#aaa38a");
    P(182, 38, 56, 38, "#bcb49a");
    P(178, 34, 64, 1, "#847c64");                            /* arête sombre du plateau */
    P(196, 50, 30, 10, "#d8cfb4");                          /* stylobate du Parthénon */
    for (let i = 0; i < 6; i++) P(197 + i * 5, 48, 2, 9, "#f7f1de");   /* colonnade */
    P(194, 46, 34, 3, "#eee6d0");                           /* architrave / fronton */
    P(194, 46, 34, 1, "#8a8168");                           /* frise d'ombre : le temple se lit sur le plateau */
    P(196, 44, 30, 2, "#fbf5e4");                           /* sommet du fronton */
    P(196, 44, 30, 1, "#8a8168");
    /* --- Pnyx : rocher en gradins (au-dessus du rect zone 2) --- */
    for (let i = 0; i < 5; i++) P(68 + i * 2, 56 + i * 6, 44 - i * 6, 4, "#c8bda0");
    /* --- Théâtre de Dionysos : gradins emboîtés, au pied sud de l'Acropole --- */
    P(196, 82, 34, 12, "#c2b99e");
    P(200, 85, 26, 7, "#cfc6ab");
    P(205, 88, 16, 3, "#d8d0b8");
    /* --- Agora : portique de colonnes (au-dessus du rect zone 6) --- */
    P(120, 56, 52, 24, "#d9cfb4");
    for (let i = 0; i < 9; i++) P(123 + i * 5, 59, 2, 14, "#efe7d2");  /* colonnade */
    P(120, 54, 52, 2, "#f2ebd8");                            /* entablement */
    /* --- Céramique : fours (nord-ouest, entre Marathon et la ville) --- */
    P(24, 42, 26, 14, "#d9cfb4");
    for (let i = 0; i < 3; i++) P(28 + i * 7, 46, 5, 8, "#b0a488");
    P(28, 44, 5, 2, "#b4643e"); P(42, 44, 5, 2, "#b4643e");  /* braises des fours */
    /* --- Muraille Longue : double ligne de la ville vers le golfe (Pirée, rect 4) --- */
    P(20, 90, 3, 66, "#b8a17c");
    P(24, 90, 3, 66, "#b8a17c");
    /* --- Lycabette : colline à l'est (au-dessus du rect zone 0) --- */
    P(246, 110, 44, 26, "#b5c48c");
    P(254, 104, 28, 8, "#c2cf9c");
    /* --- Stade (Panathénaïque) : oval approximé, au bord de l'Ilissos --- */
    P(190, 108, 44, 20, "#d9cfb4");
    P(195, 112, 34, 12, "#e5dcc4");
    P(200, 115, 24, 6, "#cfc4a8");
    /* --- routes (cheminements entre les zones) --- */
    P(48, 74, 22, 4, "#bda677");    /* Marathon -> Pnyx */
    P(120, 44, 34, 4, "#bda677");   /* atelier -> agora */
    P(172, 70, 30, 4, "#bda677");   /* agora -> temple */
    P(120, 92, 30, 4, "#bda677");   /* agora -> oikos */
    P(168, 112, 40, 4, "#bda677");  /* oikos -> Sounion */
    P(50, 60, 8, 30, "#bda677");    /* Pirée -> Pnyx */
  }
};
const BGLIST = Object.keys(BGFN);

/* ============ Heure de la journée (TOD) — audit producteur §C ============
   Chaque destin COMMENCE À L'AUBE et S'ACHÈVE AU SOIR : le temps qui passe raconte la
   progression de l'histoire (t = étapes jouées / étapes totales). Un seul système pour
   tous les décors : dégradé de ciel en bandes, soleil sur un arc aube → midi → soir,
   étoiles qui montent à la fin, et un voile de teinte globale posé APRÈS les acteurs.
   Règles du contrat :
   - t = 0,5 est EXACTEMENT le jour de référence : le dégradé y est transparent
     (cielA = 0) et le voile d'opacité nulle → aucun pixel d'ambiance changé ; seul le
     soleil (désormais dessiné ici, plus dans les peintres) apparaît en haut de ciel.
   - l'écran-titre (accueil) ne passe JAMAIS par ce module : son peintre garde sa lune
     et son ciel nocturne, pixel pour pixel.
   - l'atelier (intérieur) et la carte d'Athènes n'ont pas de ciel : voile seul.
   Tout est rendu en fillRect (pas de createLinearGradient : les mocks headless ne
   l'implémentent pas) ; le halo du soleil utilise createRadialGradient comme _nebula,
   et il est découpé à la ligne de ciel pour ne jamais couvrir toits ni colonnades. */

/* Palette tramée : 8 clefs (0 = aube, 0,5 = midi, 1 = soir).
   a / b / c = haut / milieu / bas du ciel ; ca = opacité du dégradé ;
   v / va = teinte et opacité du voile ; s / h = corps et halo du soleil ;
   sa = opacité du soleil ; e = étoiles. */
const TOD = [
  /* aube : ciel rose-orangé, soleil bas à droite, voile chaud 0,15 */
  { t: 0.00, a: "#5f5081", b: "#c98a94", c: "#ffd7a2", ca: 0.90, v: "#ffab6e", va: 0.15, s: "#fff3c8", h: "#ffbe86", sa: 1.00, e: 0.00 },
  { t: 0.22, a: "#9590bd", b: "#e5b9ab", c: "#ffe6c0", ca: 0.60, v: "#ffc08a", va: 0.09, s: "#fff6d6", h: "#ffcf9e", sa: 1.00, e: 0.00 },
  { t: 0.40, a: "#bcd3e4", b: "#dbe6ee", c: "#f2e2c6", ca: 0.22, v: "#ffe0b4", va: 0.03, s: "#fff2cc", h: "#ffe2b0", sa: 1.00, e: 0.00 },
  /* midi : référence — rien n'est posé sur l'image */
  { t: 0.50, a: CIEL_JOUR,  b: CIEL_JOUR,  c: CIEL_JOUR,  ca: 0.00, v: "#ffffff", va: 0.00, s: "#ffe9a8", h: "#ffe9a8", sa: 1.00, e: 0.00 },
  { t: 0.64, a: "#c3d6e6", b: "#e0dfd8", c: "#f3ddb8", ca: 0.16, v: "#ffd0a0", va: 0.04, s: "#ffe9a8", h: "#ffd79a", sa: 1.00, e: 0.00 },
  { t: 0.78, a: "#9d93c0", b: "#d9a99c", c: "#ffb877", ca: 0.50, v: "#ff9a6a", va: 0.10, s: "#ffd88c", h: "#ff9e5e", sa: 1.00, e: 0.22 },
  { t: 0.90, a: "#4a4a86", b: "#9c7a9c", c: "#f09050", ca: 0.78, v: "#7a5fb0", va: 0.12, s: "#ff9f5a", h: "#ff7a46", sa: 0.85, e: 0.55 },
  /* soir : bleu-violet profond, bande d'horizon orange, soleil couché, voile froid */
  { t: 1.00, a: "#241f47", b: "#4e3f74", c: "#c9663f", ca: 0.92, v: "#5f4fa8", va: 0.13, s: "#ff8a4a", h: "#ff6a3a", sa: 0.00, e: 0.92 }
];

/* Interpolation linéaire entre les deux clefs encadrant t. */
function todParams(t) {
  t = Math.max(0, Math.min(1, t));
  let i = 0;
  while (i < TOD.length - 2 && t > TOD[i + 1].t) i++;
  const k0 = TOD[i], k1 = TOD[i + 1];
  const f = Math.max(0, Math.min(1, (t - k0.t) / Math.max(1e-6, k1.t - k0.t)));
  const L = function (name) { return mixRGB(hexRGB(k0[name]), hexRGB(k1[name]), f); };
  return {
    haut: L("a"), milieu: L("b"), bas: L("c"),
    cielA: k0.ca + (k1.ca - k0.ca) * f,
    voile: L("v"), voileA: k0.va + (k1.va - k0.va) * f,
    soleil: L("s"), halo: L("h"),
    sunA: k0.sa + (k1.sa - k0.sa) * f,
    etoiles: k0.e + (k1.e - k0.e) * f
  };
}

/* Arc du soleil : [t, x, y] — bas à droite à l'aube, culminant à (276, 20) à midi
   (position exacte de l'ancien soleil peint), bas à gauche au soir. */
const TOD_ARC = [
  [0.00, 300, 104], [0.10, 296, 84], [0.22, 290, 60], [0.35, 284, 38],
  [0.50, 276, 20],  [0.62, 262, 24], [0.72, 238, 36], [0.80, 200, 54],
  [0.87, 150, 72],  [0.93, 86, 90],  [1.00, 10, 112]
];
function todArc(t) {
  t = Math.max(0, Math.min(1, t));
  let i = 0;
  while (i < TOD_ARC.length - 2 && t > TOD_ARC[i + 1][0]) i++;
  const a = TOD_ARC[i], b = TOD_ARC[i + 1];
  const f = Math.max(0, Math.min(1, (t - a[0]) / Math.max(1e-6, b[0] - a[0])));
  return { x: a[1] + (b[1] - a[1]) * f, y: a[2] + (b[2] - a[2]) * f };
}

/* Bande de ciel disponible par zone, en pixels du back-buffer :
   h  = hauteur du dégradé (ligne de ciel peinte du décor) ;
   hs = ligne où le soleil est coupé (jamais par-dessus toits/colonnes) ;
   y0 / y1 = bande verticale où l'arc est remappé (y0 = apex, y1 = couché) ;
   r  = rayon du disque ; sun:false = pas de soleil.
   Le remap garde l'apex à midi et fait plonger le soleil dans la ligne de ciel au soir. */
const TOD_ZONE = {
  accueil:  null,                                                   /* écran-titre : jamais de TOD */
  acropole: { h: 96,  hs: 88,  y0: 14, y1: 82, r: 10 },
  agora:    { h: 62,  hs: 60,  y0: 12, y1: 52, r: 9 },
  pnyx:     { h: 64,  hs: 60,  y0: 12, y1: 52, r: 9 },
  carriere: { h: 36,  hs: 34,  y0: 16, y1: 28, r: 8 },
  oikos:    { h: 24,  hs: 24,  y0: 11, y1: 18, r: 7 },
  chemin:   { h: 80,  hs: 78,  y0: 12, y1: 68, r: 10 },
  porte:    { h: 96,  hs: 94,  y0: 12, y1: 84, r: 10 },
  rue:      { h: 68,  hs: 64,  y0: 12, y1: 56, r: 9 },
  temple:   { h: 110, hs: 104, y0: 12, y1: 96, r: 10 },
  atelier:  { h: 0,   hs: 0,   y0: 0,  y1: 0,  r: 0, sun: false },  /* intérieur couvert */
  ville:    { h: 0,   hs: 0,   y0: 0,  y1: 0,  r: 0, sun: false }   /* carte : voile seul */
};

function _rgba(c, a) {
  const k = Math.max(0, Math.min(1, a));
  return "rgba(" + Math.round(c[0]) + "," + Math.round(c[1]) + "," + Math.round(c[2]) + "," + (Math.round(k * 1000) / 1000) + ")";
}

/* Soleil : halo radial découpé à la ligne de ciel + disque pixelé en rangs.
   Aucun liseré sombre au bas du disque (c'était la cause du « cerne » de la carrière). */
function _soleilTOD(X, cx, cy, r, clipY, p) {
  const R = Math.round(r * 4.2);
  const top = Math.max(0, Math.round(cy) - R);
  const bot = Math.min(clipY, Math.round(cy) + R);
  if (bot <= top) return;
  if (typeof X.createRadialGradient === "function") {
    const g = X.createRadialGradient(cx, cy, Math.max(1, r * 0.6), cx, cy, R);
    g.addColorStop(0, _rgba(p.halo, 0.45 * p.sunA));
    g.addColorStop(0.45, _rgba(p.halo, 0.16 * p.sunA));
    g.addColorStop(1, _rgba(p.halo, 0));
    X.fillStyle = g;
    X.fillRect(Math.max(0, Math.round(cx) - R), top, Math.min(320, R * 2), bot - top);
  }
  for (let pass = 0; pass < 2; pass++) {
    const rr = pass === 0 ? r : Math.max(1, Math.round(r * 0.55));
    const col = pass === 0 ? p.soleil : [255, 251, 232];
    for (let y = Math.round(cy - rr); y <= Math.round(cy + rr); y++) {
      if (y < 0 || y >= clipY) continue;
      const dy = (y + 0.5 - cy) / rr;
      const hw = Math.round(rr * Math.sqrt(Math.max(0, 1 - dy * dy)));
      if (hw > 0) {
        X.fillStyle = _rgba(col, pass === 0 ? p.sunA : p.sunA * 0.9);
        X.fillRect(Math.round(cx - hw), y, hw * 2, 1);
      }
    }
  }
}

/* Ciel de la zone : dégradé + étoiles + soleil. Appelé juste après le décor, AVANT
   le sol, les acteurs et le HUD. */
function dessineCielTOD(X, key, t) {
  const z = TOD_ZONE[key];
  if (!z || !z.h) return;                      /* accueil, atelier, carte : pas de ciel */
  const p = todParams(t);
  const h = z.h;
  if (p.cielA > 0.004) {
    /* une bande de 1 px par ligne : dégradé net au ×2, sans createLinearGradient */
    const milieu = Math.max(1, Math.round(h / 2));
    for (let y = 0; y < h; y++) {
      const c = (y < milieu) ? mixRGB(p.haut, p.milieu, y / milieu)
                             : mixRGB(p.milieu, p.bas, (y - milieu) / Math.max(1, h - milieu));
      X.fillStyle = _rgba(c, p.cielA);
      X.fillRect(0, y, 320, 1);
    }
    /* brume aérienne sous la ligne de ciel : adoucit le raccord au-dessus des toits
       (alpha décroissant sur 18 px — la coupure reste portée par l'arête du décor) */
    for (let y = h; y < Math.min(180, h + 18); y++) {
      const a = p.cielA * 0.45 * (1 - (y - h) / 18);
      if (a <= 0.004) break;
      X.fillStyle = _rgba(p.bas, a);
      X.fillRect(0, y, 320, 1);
    }
  }
  /* étoiles : haut du ciel seulement, elles montent à partir de t ≈ 0,7 */
  if (p.etoiles > 0.02) {
    const hTop = Math.max(6, Math.round(h * 0.55));
    for (let i = 0; i < 26; i++) {
      const sx = (i * 71 + 13) % 320;
      const sy = (i * 37 + 7) % hTop;
      const a = p.etoiles * (((i * 5) % 4 === 0) ? 1 : 0.7);
      const c = (i % 5 === 0) ? [255, 233, 168] : (i % 3 === 0 ? [207, 232, 255] : [255, 255, 255]);
      X.fillStyle = _rgba(c, a);
      X.fillRect(sx, sy, (i % 7 === 0) ? 2 : 1, 1);
    }
  }
  if (z.sun === false || p.sunA <= 0.02) return;
  const a2 = todArc(t);
  const yy = z.y0 + ((a2.y - 20) / 92) * (z.y1 - z.y0);   /* 20 = apex, 112 = couché */
  _soleilTOD(X, a2.x, yy, z.r, z.hs || h, p);
}

/* Voile de teinte globale : appelé APRÈS les acteurs, AVANT le HUD (et avant les
   libellés sur la carte), pour que l'interface reste toujours à pleine lisibilité. */
function dessineVoileTOD(X, key, t) {
  const z = TOD_ZONE[key];
  if (!z) return;                              /* accueil : écran-titre intact */
  const p = todParams(t);
  if (p.voileA < 0.004) return;                /* midi : aucun pixel changé */
  X.fillStyle = _rgba(p.voile, p.voileA);
  X.fillRect(0, 0, 320, 180);
}

/* ---------- P0-1/P0-2 : caches hors écran (chaque décor et le damier rendus une seule fois) ----------
   Les peintres sont purs et statiques : on les rastérise une fois sur un canvas 320×180.
   Garde headless : si document.createElement est absent, BGFN._cache reste undefined
   et les sites d'appel retombent sur le dessin direct (comportement d'origine). */
const _bgcache = {};
(function buildBGCache() {
  if (typeof document === "undefined" || typeof document.createElement !== "function") return;
  const off = function (draw) {
    const c = document.createElement("canvas");
    c.width = 320; c.height = 180;
    draw(c.getContext("2d"));
    return c;
  };
  for (const name in BGFN) _bgcache[name] = off(BGFN[name]);
  /* damier de l'écran de choix du destin (P0-2) : boucle identique à drawPick, fond transparent */
  _bgcache._pick = off(function (X) {
    X.fillStyle = "#1b2547";
    for (let y = 2; y < 180; y += 8)
      for (let x = ((y / 8) % 2 === 0 ? 0 : 8); x < 320; x += 16) X.fillRect(x, y, 7, 1);
  });
  BGFN._cache = _bgcache;
})();
/* ---------- Géométrie de la zone « carrière » (S8 : une zone = un écran unique) ----------
   Coordonnées en pixels du back-buffer 320×180. Le sol est continu à y=148, partagé par
   TOUTES les zones ; les plateformes ci-dessous ne s'appliquent qu'à la zone carrière.
   Contraintes S5 reprises : accessibles depuis le sol (surface ≥ 93, apex du saut ≈ 57 px)
   et bas du plateau ≤ 112 (pas de clipping de tête en marchant au sol dessous). */
const CARRIERE = {
  solY: 148,        /* surface du sol continu (partagée par toutes les zones) */
  spawnX: 96,       /* position d'entrée dans une zone, proche du bord gauche */
  /* Plateformes one-way {x, y (surface), w} — jeu compact pour un seul écran (S8).
     Contraintes : surface ≥ 93 (accessibles au saut, apex ≈ y 90) et bas ≤ 112
     (pas de clipping de tête en marchant au sol dessous). */
  plats: [
    { x: 40,  y: 104, w: 56 },
    { x: 132, y: 96,  w: 56 },
    { x: 224, y: 104, w: 56 }
  ],
};

/* ---------- Ville d'Athènes (S8 — une zone = un écran unique) ----------
   Les 8 zones sont des pièces de ville reliées par des portes : chaque peintre BGFN est
   affiché UNE FOIS en taille pleine du back-buffer 320×180 (plus de tuilage, plus de
   caméra — le continuum horizontal WORLD_W de S7 est supprimé). ZONES = liste ordonnée
   ouest→est ; les portes sont aux bords gauche/droit d'un écran. Le sol y=148 et la
   géométrie de jeu (spawn/plats) restent dans CARRIERE — seuls ses plats s'appliquent,
   à la zone « carrière ». */
const ZONES = [
  { key: "carriere", n: "carrière" },
  { key: "chemin",   n: "chemin"   },
  { key: "pnyx",     n: "pnyx"     },
  { key: "temple",   n: "temple"   },
  { key: "rue",      n: "rue"      },
  { key: "atelier",  n: "atelier"  },
  { key: "agora",    n: "agora"    },
  { key: "oikos",    n: "oikos"    }
];

// ============ Carte d'Athènes (rectangles cliquables) ============
// Index aligné sur ZONES : VILLE[i] correspond à ZONES[i].
// Coordonnées dans le repère du back-buffer 320×180, calées SUR L'IMAGE RÉELLE
// assets/carte-athenes.png (901×661) affichée en contain-fit (échelle ≈ 0,272,
// décalage x ≈ 37) — vérifiées au zoom sur les libellés de la carte :
//   0 carrière → au pied de la Colline des Muses (« C des Muses », bord ouest)
//   1 chemin   → juste au-dessus de la Porte Diomeia (porte vers le Pirée, bas)
//   2 pnyx     → sur le libellé « Pnyx » (ouest, sous l'Agora)
//   3 temple   → sur la colline de l'Acropole (« Acropole », centre)
//   4 rue      → sur le libellé « rue des Trépieds » (est de l'Acropole)
//   5 atelier  → sur le libellé « Marché romain » (sud de la Bibliothèque d'Hadrien)
//   6 agora    → sur les ruines de l'Agora (nord-ouest)
//   7 oikos    → sur le libellé « QUARTIER D'HADRIEN » (sud-est)
// La carte porte elle-même les libellés de lieux : plus de « label » redondant ici,
// seul le nom de zone (ZONES[i].n) est dessiné sous le bouton.
const VILLE = [
  { x: 38,  y: 138, w: 30, h: 20 },
  { x: 139, y: 148, w: 30, h: 20 },
  { x: 46,  y: 104, w: 30, h: 20 },
  { x: 127, y: 104, w: 30, h: 20 },
  { x: 163, y: 122, w: 30, h: 20 },
  { x: 145, y: 70,  w: 30, h: 20 },
  { x: 85,  y: 53,  w: 30, h: 20 },
  { x: 190, y: 102, w: 30, h: 20 },
];
/* STORIES route les quatre destins en story jouée : spawnZone = index ZONES d'entrée
   (spawn à CARRIERE.spawnX), fin = index de scène finale (lignes seules), steps =
   rencontres dans l'ordre { zone (index ZONES), x (px local 0..320), scene (index
   RUNS[id].scenes), spr (sprite PNJ ; null = pas de PNJ, ex. le vote) }. Les scènes
   citées restent celles de RUNS (q/reward/gate/vote inchangés). Seuil canonique « une
   porte, trois regards » : esclave sc4 / métèque sc5 / femme sc4 convergent tous à la
   Pnyx (zone 2) — S10 : les deux gardiens restent à x=150 (une seule figure dédupliquée),
   le stratège de la femme passe à x=200 ; le vote du citoyen reste dans la Pnyx. */
const STORIES = {
  esclave: { spawnZone: 0, fin: 8, steps: [
    { zone: 0, x: 180, scene: 0, spr: "jeune" },
    { zone: 0, x: 70,  scene: 1, spr: "jeune" },
    { zone: 0, x: 250, scene: 2, spr: "maitre" },
    { zone: 0, x: 140, scene: 6, spr: "jeune" },
    { zone: 1, x: 180, scene: 3, spr: "femme" },
    { zone: 2, x: 150, scene: 4, spr: "gardien" },   /* seuil « une porte, trois regards » — S10 : la femme passe à x=200 */
    { zone: 7, x: 200, scene: 7, spr: "femme" } ] },
  metec: { spawnZone: 4, fin: 8, steps: [
    { zone: 4, x: 160, scene: 0, spr: "commere" },
    { zone: 5, x: 160, scene: 1, spr: "commere" },
    { zone: 4, x: 50,  scene: 2, spr: "boulanger" },
    { zone: 4, x: 250, scene: 3, spr: "taxeur" },
    { zone: 6, x: 180, scene: 4, spr: "athlete" },
    { zone: 2, x: 150, scene: 5, spr: "gardien" },   /* seuil « une porte, trois regards » — S10 : la femme passe à x=200 */
    { zone: 4, x: 130, scene: 6, spr: "bouleute" },
    { zone: 4, x: 190, scene: 7, spr: "voisin" } ] },
  femme: { spawnZone: 7, fin: 8, steps: [
    { zone: 7, x: 240, scene: 0, spr: "servante" },
    { zone: 7, x: 150, scene: 1, spr: "commere" },
    { zone: 4, x: 160, scene: 2, spr: "commere" },
    { zone: 7, x: 60,  scene: 3, spr: "pere" },
    { zone: 2, x: 200, scene: 4, spr: "strategos" },   /* seuil « une porte, trois regards » — S10 : la femme passe à x=200 */
    { zone: 3, x: 160, scene: 5, spr: "pretresse" },
    { zone: 7, x: 240, scene: 6, spr: "servante" },
    { zone: 7, x: 60,  scene: 7, spr: "pere" } ] },
  citoyen: { spawnZone: 7, fin: 8, steps: [
    { zone: 7, x: 60,  scene: 0, spr: "pere" },
    { zone: 1, x: 120, scene: 1, spr: "jeune" },
    { zone: 2, x: 90,  scene: 2, spr: "voisin" },
    { zone: 2, x: 240, scene: 3, spr: "pericles" },
    { zone: 2, x: 230, scene: 4, spr: null },   /* vote dans la Pnyx */
    { zone: 2, x: 60,  scene: 5, spr: "bouleute" },
    { zone: 6, x: 120, scene: 6, spr: "philosophe" },
    { zone: 7, x: 200, scene: 7, spr: "femme" } ] }
};

/* ---------- Musique chiptune (notes midi ; 0 = silence, pas = 16e) ---------- */
const MUSIC = {
  menu: {
    bpm: 76,
    lead: [72,0,0,0, 74,0,0,0, 76,0,0,0, 74,0,0,0, 79,0,0,0, 76,0,0,0, 74,0,0,0, 72,0,0,0,
           74,0,0,0, 76,0,0,0, 79,0,0,0, 81,0,0,0, 79,0,0,0, 76,0,0,0, 74,0,0,0, 72,0,0,0],
    bass: [48,0,0,0, 0,0,0,0, 55,0,0,0, 0,0,0,0, 43,0,0,0, 0,0,0,0, 50,0,0,0, 0,0,0,0,
           45,0,0,0, 0,0,0,0, 52,0,0,0, 0,0,0,0, 48,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0]
  },
  jour: {                            /* piste générique de secours — les 4 destins ont leur propre piste */
    bpm: 92,
    lead: [72,0,0,0, 74,0,0,0, 76,0,74,0, 72,0,0,0, 74,0,0,0, 79,0,76,0, 74,0,0,0, 72,0,0,0,
           76,0,0,0, 74,0,0,0, 72,0,0,0, 0,0,0,0, 74,0,0,0, 76,0,79,0, 81,0,79,0, 76,0,0,0],
    bass: [48,0,0,0, 0,0,0,0, 50,0,0,0, 0,0,0,0, 53,0,0,0, 0,0,0,0, 55,0,0,0, 0,0,0,0,
           48,0,0,0, 0,0,0,0, 50,0,0,0, 0,0,0,0, 53,0,0,0, 0,0,0,0, 55,0,0,0, 0,0,0,0]
  },
  vote: {
    bpm: 104,
    lead: [76,0,76,0, 79,0,76,0, 81,0,79,0, 76,0,0,0, 74,0,74,0, 76,0,74,0, 72,0,74,0, 76,0,0,0,
           76,0,76,0, 79,0,76,0, 81,0,84,0, 81,0,79,0, 76,0,74,0, 72,0,74,0, 76,0,0,0, 0,0,0,0],
    bass: [48,48,0,48, 0,48,0,0, 50,50,0,50, 0,50,0,0, 53,53,0,53, 0,53,0,0, 55,55,0,55, 0,55,0,0,
           48,48,0,48, 0,48,0,0, 50,50,0,50, 0,50,0,0, 53,53,0,53, 0,53,0,0, 48,0,0,0, 0,0,0,0]
  },
  /* ---------- Une piste par destin (clé = RUNS[i].id, posée par startRun/startSlice) ----------
     esclave : phrygien de ré — marteaux de la carrière de Laurion, lamentation grave.
     metec   : lydien de fa — l'animation du marché, si #4 flottant, 8imes commerçantes.
     femme   : sol majeur — arpèges doux de l'oikos, chaleur retenue.
     citoyen : ré majeur — fanfare civique du Pnyx, marche à l'unisson. */
  esclave: {
    bpm: 72,
    lead: [62,0,0,0, 63,0,0,0, 62,0,0,0, 57,0,0,0, 65,0,0,0, 0,0,63,0, 62,0,0,0, 0,0,0,0,
           70,0,0,0, 0,0,0,0, 69,0,0,0, 67,0,0,0, 65,0,0,0, 0,0,0,0, 63,0,0,0, 62,0,0,0],
    bass: [38,0,0,0, 38,0,0,0, 38,0,0,0, 38,0,0,0, 38,0,0,0, 38,0,0,0, 38,0,0,0, 38,0,0,0,
           38,0,0,0, 38,0,0,0, 34,0,0,0, 36,0,0,0, 38,0,0,0, 38,0,0,0, 36,0,0,0, 33,0,0,0]
  },
  metec: {
    bpm: 104,
    lead: [65,0,69,0, 72,0,71,0, 72,0,69,0, 65,0,0,0, 67,0,71,0, 74,0,72,0, 71,0,67,0, 65,0,0,0,
           72,0,76,0, 79,0,76,0, 72,0,71,0, 69,0,0,0, 74,0,72,0, 71,0,69,0, 67,0,65,0, 65,0,0,0],
    bass: [41,0,41,0, 41,0,41,0, 41,0,41,0, 41,0,48,0, 41,0,41,0, 41,0,41,0, 41,0,41,0, 41,0,43,0,
           43,0,43,0, 43,0,43,0, 43,0,43,0, 43,0,43,0, 48,0,48,0, 48,0,48,0, 43,0,43,0, 41,0,0,0]
  },
  femme: {
    bpm: 84,
    lead: [67,0,71,0, 74,0,78,0, 76,0,74,0, 76,0,0,0, 71,0,74,0, 79,0,74,0, 71,0,67,0, 71,0,0,0,
           72,0,76,0, 79,0,76,0, 72,0,67,0, 72,0,0,0, 74,0,78,0, 81,0,78,0, 74,0,69,0, 74,0,0,0],
    bass: [43,0,0,0, 0,0,0,0, 50,0,0,0, 0,0,0,0, 40,0,0,0, 0,0,0,0, 47,0,0,0, 0,0,0,0,
           48,0,0,0, 0,0,0,0, 55,0,0,0, 0,0,0,0, 50,0,0,0, 0,0,0,0, 45,0,0,0, 0,0,0,0]
  },
  citoyen: {
    bpm: 112,
    lead: [74,0,0,0, 81,0,0,0, 86,0,0,0, 81,0,0,0, 78,0,0,0, 81,0,0,0, 85,0,0,0, 81,0,0,0,
           79,0,0,0, 83,0,0,0, 86,0,0,0, 83,0,0,0, 86,0,0,0, 83,0,81,0, 78,0,74,0, 0,0,0,0],
    bass: [50,0,0,0, 50,0,0,0, 45,0,0,0, 50,0,0,0, 45,0,0,0, 45,0,0,0, 40,0,0,0, 45,0,0,0,
           43,0,0,0, 43,0,0,0, 38,0,0,0, 43,0,0,0, 50,0,0,0, 50,0,0,0, 45,0,0,0, 50,0,0,0]
  }
};
/* ---------- Les quatre destins ----------
   Chaque scène : bg, chars [{s,x}], lines [[parleur,texte]],
   q {asker,t,c[3],ok,h}, reward {id,t}, gate {item,t}, vote (bool) */
const RUNS = [
{ id: "esclave", titre: "Damo, esclave", sprite: "esclave", scenes: [
  { bg: "carriere", chars: [ { s: "esclave", x: 40 }, { s: "jeune", x: 90 } ],
    lines: [
      [ "", "Aube sur la carrière de Laurion. Les marteaux résonnent déjà depuis minuit." ],
      [ "Damo", "Je creuse l'argent pour le maître. Sans pause, sans repos." ],
      [ "Timo", "Un jour, je serai libre... ou mon fils, après moi." ],
      [ "Timo", "Trois groupes de gens vivent à Athènes. Classe-les, si tu peux." ]
    ],
    q: { type: "tri", asker: "Timo", t: "À quel groupe social appartient chacun de ces profils ?",
         items: [ "Homme libre de 25 ans, fils de citoyen", "Marchand de Milet établi à Athènes", "Homme acheté à la mine" ],
         cats: [ "Citoyen", "Métèque", "Esclave" ],
         ok: [0,1,2],
         h: "Revois dans ton cahier : « La société athénienne ». On y décrit les groupes qui la composent." },
    reward: { id: "pain", t: "Timo partage son pain de froment avec toi." } },

  { bg: "carriere", chars: [ { s: "jeune", x: 80 } ],
    lines: [
      [ "", "Plus loin dans la mine, l'air est lourd et poussiéreux." ],
      [ "Timo", "Le maître dit que seuls les « vrais » Athéniens comptent, ici." ]
    ],
    q: { asker: "Timo", t: "Quelle place les citoyens tiennent-ils dans la population d'Athènes ?",
         c: [ "Une minorité, face aux femmes, métèques et esclaves",
              "La majorité des habitants de la cité", "Environ la moitié de la population" ], ok: 0,
         h: "Revois dans ton cahier : « La société athénienne ». On y donne la place des citoyens dans la population." },
    reward: { id: "sel", t: "Le contremaître te jette une pincée de sel pour ta soupe." } },

  { bg: "carriere", chars: [ { s: "maitre", x: 100 }, { s: "esclave", x: 40 } ],
    lines: [
      [ "Maître", "Pose les amphores. Cet homme vend ses tissus : pour la cité, quel est son nom ?" ]
    ],
    q: { asker: "Maître", t: "Quel est le nom d'un étranger qui vit et travaille à Athènes ?",
         c: [ "Un métèque", "Le fils du roi", "Un prêtre du temple" ], ok: 0,
         h: "Revois dans ton cahier : « La société athénienne ». On y distingue les habitants selon leur origine." },
    reward: { id: "amphore", t: "On t'attribue une amphore vide à remplir d'argent fondu." } },

  { bg: "chemin", chars: [ { s: "esclave", x: 120 }, { s: "femme", x: 210 } ],
    lines: [
      [ "", "La longue route vers Athènes. L'amphore pèse sur tes épaules." ],
      [ "Passante", "À Athènes, tout le monde ne vote pas, loin de là. Sais-tu combien nous sommes ?" ]
    ],
    q: { asker: "Passante", t: "Qui représente la plus grande part de la population d'Athènes ?",
         c: [ "Les femmes, les métèques et les esclaves", "Les citoyens nés à Athènes",
              "Les étrangers de passage dans la cité" ], ok: 0,
         h: "Revois dans ton cahier : « La vie politique à Athènes ». On y parle des limites de la démocratie." },
    reward: { id: "drachme", t: "Une habitante de bonne volonté te glisse une drachme." },
    gate: { item: "drachme", t: "Aux portes de la ville, tu donnes ta drachme au fils du gardien : il te laisse passer." } },

  { bg: "porte", chars: [ { s: "gardien", x: 70 }, { s: "esclave", x: 150 }, { s: "citoyen", x: 230 } ],
    lines: [
      [ "", "Le portique de l'assemblée. Des citoyens défilent vers le Pnyx." ],
      [ "Gardien", "Esclave ! Tu ne franchiras pas ce seuil. Retourne à ta carrière." ],
      [ "", "Tu presses ton oreille contre la pierre. Là-dedans... on vote." ]
    ],
    q: { type: "assoc", asker: "Gardien", t: "Associe chaque groupe à son droit politique, à Athènes.",
         g: [ "Citoyen", "Métèque", "Femme", "Esclave" ],
         d: [ "Parle et vote à l'assemblée", "Travaille et vit ici, sans voter", "Exclue de la vie politique", "Non libre, aucun droit de cité" ],
         h: "Revois dans ton cahier : « La vie politique à Athènes ». On y explique qui participe aux décisions." },
    reward: { id: "papyrus", t: "Le gardien te prête un papyrus où est écrit le décret." } },

  { bg: "chemin", chars: [ { s: "esclave", x: 110 } ],
    lines: [
      [ "", "Sur le chemin du retour, le bruit de la ville monte encore." ],
      [ "", "On a voté : la cité construira un nouveau temple pour honorer Athéna." ],
      [ "Damo", "Un temple... pour des gens comme eux." ] ] },

  { bg: "carriere", chars: [ { s: "jeune", x: 90 }, { s: "esclave", x: 40 } ],
    lines: [
      [ "Timo", "Toi, on ne t'enseigne rien : c'est la règle pour nous autres. Pour un fils de citoyen, l'instruction dure bien plus longtemps." ],
      [ "Damo", "Moi... la pioche, chaque matin." ]
    ],
    q: { type: "tri", asker: "Timo", t: "Classe ces étapes de l'éducation selon qu'elles concernent un garçon ou une fille.",
         items: [ "Étudie jusqu'à 20 ans", "Reçoit une formation militaire", "Apprend un métier vers 12 ans", "Tâches domestiques jusqu'à 15 ans" ],
         cats: [ "Garçon", "Fille" ],
         ok: [0,0,0,1],
         h: "Revois dans ton cahier : « L'éducation athénienne ». On y compare l'instruction des garçons et des filles." },
    reward: { id: "sel", t: "Une nouvelle pincée de sel, ce soir. Ça vaut de l'or, par ici." } },

  { bg: "oikos", chars: [ { s: "femme", x: 120 }, { s: "esclave", x: 60 }, { s: "maitre", x: 215 } ],
    lines: [
      [ "", "Le soir venu, tu es esclave de maison. Le maître revient, fier : la cité est libre, dit-il." ],
      [ "Maîtresse", "Va, jeune esclave. Réponds à ma question, et je te ferai crédit d'une miche." ]
    ],
    q: { asker: "Maîtresse", t: "Qu'est-ce que la démocratie athénienne change pour Damo ?",
         c: [ "Rien : il reste exclu de la vie politique", "Il peut voter une fois devenu adulte", "Il devient citoyen après dix ans" ], ok: 0,
         h: "Revois dans ton cahier : « La vie politique à Athènes ». On y liste ceux qui restent à l'écart du pouvoir." },
    reward: { id: "pain", t: "La maîtresse remplit ta main de pain frais." } },

  { bg: "carriere", chars: [ { s: "esclave", x: 70 } ],
    lines: [
      [ "", "La lune se lève sur la carrière. Tu t'endors dans la loge." ],
      [ "Damo", "Demain, les marteaux. Demain, toujours." ],
      [ "", "Damo a compris : à Athènes, le pouvoir n'appartient qu'aux citoyens." ],
      [ "", "→ Prochain destin : Lysias, métèque." ] ] }
]},
{ id: "metec", titre: "Lysias, métèque", sprite: "metec", scenes: [
  { bg: "rue", chars: [ { s: "metec", x: 60 }, { s: "commere", x: 150 } ],
    lines: [
      [ "", "Le matin se lève. Lysias, marchand de Milet, étale ses tissus près de la grande place." ],
      [ "Cliente", "Tu connais bien la cité, Lysias : pourquoi tout le monde se retrouve-t-il sur cette place ?" ]
    ],
    q: { type: "carte", asker: "Cliente", t: "Où dans la cité se trouve la place publique, lieu de marché et de rassemblement des institutions ?", ok: 6,
         h: "Revois dans ton cahier : « La vie politique à Athènes ». On y évoque un lieu central de la vie athénienne." },
    reward: { id: "drachme", t: "Vendu ! La cliente paie en drachmes d'argent." } },

  { bg: "atelier", chars: [ { s: "metec", x: 60 }, { s: "commere", x: 160 } ],
    lines: [
      [ "Vieille compagne", "Toi, tu vis ici depuis vingt ans. Mais avoue-le : qu'est-ce que tu ne pourras JAMAIS faire à Athènes ?" ]
    ],
    q: { asker: "Vieille compagne", t: "Qu'est-ce qu'un métèque ne peut JAMAIS faire à Athènes ?",
         c: [ "Participer à la vie politique", "Choisir son métier", "Honorer les dieux de la cité" ], ok: 0,
         h: "Revois dans ton cahier : « La vie politique à Athènes ». On y indique qui reste à l'écart des décisions." },
    reward: { id: "sceau", t: "La guilde des marchands te remet ton sceau." } },

  { bg: "rue", chars: [ { s: "metec", x: 100 }, { s: "boulanger", x: 190 } ],
    lines: [
      [ "Boulanger", "Mon gars, ton père n'était pas athénien, non ? Pour être citoyen, il aurait fallu qu'il soit..." ]
    ],
    q: { asker: "Boulanger", t: "Pour être citoyen d'Athènes, ton père doit être...",
         c: [ "Un citoyen d'Athènes", "Un homme riche", "Un homme de plus de 40 ans" ], ok: 0,
         h: "Revois dans ton cahier : « La société athénienne ». On y liste les conditions pour être citoyen." },
    reward: { id: "papyrus", t: "Le boulanger te copie le décret du jour : « Il est voté de bâtir un temple. »" } },

  { bg: "rue", chars: [ { s: "metec", x: 90 }, { s: "taxeur", x: 180 } ],
    lines: [
      [ "", "Sur le quai, les marchands parlent bas : la mer est agitée cette année." ],
      [ "Taxeur", "On dit que les cités grecques ont fini par s'unir. Et d'après toi, c'est pour quoi faire ?" ]
    ],
    q: { asker: "Taxeur", t: "Pourquoi de nombreuses cités grecques se sont-elles unies ?",
         c: [ "Pour se défendre contre les invasions", "Pour organiser des jeux communs", "Pour partager leurs récoltes" ], ok: 0,
         h: "Revois dans ton cahier : « Le début du chapitre ». On y explique pourquoi les cités se sont unies." },
    reward: { id: "amphore", t: "En échange, il te confie une amphore d'huile à livrer." },
    gate: { item: "sceau", t: "Tu montres ton sceau de la guilde : le taxeur te laisse passer sans deuxième fouille." } },

  { bg: "agora", chars: [ { s: "athlete", x: 110 }, { s: "metec", x: 50 } ],
    lines: [
      [ "", "Fête à l'agora ! Les athlètes rentrent des jeux, couverts de poussière." ],
      [ "Athlète", "Tu vois ma couronne ? Je l'ai gagnée aux grands jeux, mon ami !" ]
    ],
    q: { asker: "Athlète", t: "Où ont lieu les grands jeux athlétiques de la Grèce ?",
         c: [ "À Olympie", "À Sparte", "Sur l'Acropole" ], ok: 0,
         h: "Revois dans ton cahier : « La culture à Athènes ». On y parle des concours et de leur lieu." },
    reward: { id: "rameau", t: "L'athlète t'offre un rameau d'olivier, signe de gloire." } },

  { bg: "porte", chars: [ { s: "gardien", x: 70 }, { s: "metec", x: 150 } ],
    lines: [
      [ "Gardien", "Métèque ! L'ekklesia est fermée pour toi. Tu peux juste écouter, là." ],
      [ "", "Derrière le mur, des milliers de voix s'élèvent." ],
      [ "", "La colline du Pnyx est noire de monde ; toi, tu restes contre le mur, à écouter." ]
    ],
    q: { asker: "Gardien", t: "Comment sont choisis la plupart des magistrats à Athènes ?",
         c: [ "Par tirage au sort ; seuls les stratèges sont élus", "Tous par élection, comme les stratèges",
              "Par héritage, de père en fils" ], ok: 0,
         h: "Revois dans ton cahier : « La vie politique à Athènes ». On y compare les modes de désignation." },
    reward: { id: "drachme", t: "Un citoyen pressé te glisse une drachme : « Pour ton huile, marchand. »" },
    gate: { item: "drachme", t: "Tu donnes ta drachme au fils du gardien : il te laisse longer le mur de l'assemblée." } },

  { bg: "rue", chars: [ { s: "bouleute", x: 110 }, { s: "metec", x: 40 } ],
    lines: [
      [ "", "Un bouleute rentre de son service, fatigué mais fier." ],
      [ "Bouleute", "À Athènes, chaque institution a son rôle. Peux-tu les associer ?" ]
    ],
    q: { type: "assoc", asker: "Bouleute", t: "Associe chaque institution à son rôle.",
         g: [ "Boulè", "Héliée", "Stratèges", "Ekklesia" ],
         d: [ "Prépare les décrets soumis au vote", "Juge les affaires civiles et criminelles", "Commandent l'armée", "Vote les lois et les grandes décisions" ],
         h: "Revois dans ton cahier : « La vie politique à Athènes ». On y présente les rouages de la démocratie." },
    reward: { id: "pain", t: "Le bouleute te paie un pain." } },

  { bg: "atelier", chars: [ { s: "metec", x: 80 }, { s: "voisin", x: 190 } ],
    lines: [
      [ "", "Nuit. Lysias range sa boutique. Au loin, les voix des citoyens fêtent la victoire du vote." ],
      [ "Voisin", "À propos... sais-tu ce que font les archontes, à Athènes ?" ]
    ],
    q: { asker: "Voisin", t: "Que font les archontes à Athènes ?",
         c: [ "Ils jugent les affaires et gèrent la religion, tirés au sort", "Ils vendent le pain au marché", "Ils construisent les remparts" ], ok: 0,
         h: "Revois dans ton cahier : « La vie politique à Athènes ». On y décrit le rôle des magistrats." },
    reward: { id: "couronne", t: "Le voisin t'offre une couronne d'olivier séchée." } },

  { bg: "rue", chars: [ { s: "metec", x: 60 } ],
    lines: [
      [ "", "Lysias rouvre sa boutique. Il vit bien, gagne sa vie... mais n'aura jamais voix au chapitre." ],
      [ "Lysias", "Mon fils naîtra ici, un jour. Métèque, comme moi. À Athènes, on ne choisit pas sa place." ],
      [ "", "→ Prochain destin : Aglais, femme de citoyen." ] ] }
]},
{ id: "femme", titre: "Aglais, femme de citoyen", sprite: "femme", scenes: [
  { bg: "oikos", chars: [ { s: "femme", x: 80 }, { s: "servante", x: 160 } ],
    lines: [
      [ "", "Aglais se lève avant le soleil. L'oikos est à elle — pour le mieux, comme pour le pire." ],
      [ "Servante", "Maîtresse, on me pose toujours la même question : quel est ton statut, devant la loi ?" ]
    ],
    q: { asker: "Servante", t: "Quel est le statut juridique de la femme d'un citoyen ?",
         c: [ "Une « éternelle mineure », sous l'autorité d'un homme citoyen", "Une citoyenne à part entière", "Une commerçante libre" ], ok: 0,
         h: "Revois dans ton cahier : « L'éducation athénienne ». On y décrit la place légale de la femme." },
    reward: { id: "vase", t: "Elle te rapporte un vase d'huile, tout neuf." } },

  { bg: "oikos", chars: [ { s: "femme", x: 60 }, { s: "commere", x: 160 } ],
    lines: [
      [ "Mère", "Quinze ans à mes côtés, ma fille — les garçons, eux, étudient plus longtemps." ]
    ],
    q: { asker: "Mère", t: "Qu'est-ce que cette éducation plus courte entraîne pour les filles ?",
         c: [ "Elles restent à l'écart de la vie politique", "Elles deviennent juges à l'Héliée", "Elles votent à l'ekklesia avec leur père" ], ok: 0,
         h: "Revois dans ton cahier : « L'éducation athénienne ». On y compare l'école des garçons et celle des filles." },
    reward: { id: "tissu", t: "Ta mère dénoue un beau tissu de laine pour ton péplos." } },

  { bg: "rue", chars: [ { s: "femme", x: 100 }, { s: "commere", x: 40 } ],
    lines: [
      [ "Vieille voisine", "Aglais ! Tu vas au marché, encore ?" ],
      [ "Aglais", "Bien sûr. J'y achète, j'y vends même. Et toi, que sais-tu de ma place dans la cité ?" ]
    ],
    q: { asker: "Vieille voisine", t: "Une femme de citoyen peut-elle voter à l'assemblée ?",
         c: [ "Non : seuls les citoyens hommes votent", "Oui, si elle est mariée à un citoyen",
              "Oui, à partir de 18 ans" ], ok: 0,
         h: "Revois dans ton cahier : « La vie politique à Athènes ». On y nomme les groupes exclus du vote." },
    reward: { id: "amphore", t: "La vieille voisine te donne une amphore de vin pour le temple." } },

  { bg: "oikos", chars: [ { s: "femme", x: 100 }, { s: "pere", x: 40 } ],
    lines: [
      [ "Mari", "Je rentre tard. Mais dis-moi : qui tient la maison, les comptes et les esclaves ?" ],
      [ "Aglais", "La maison, les comptes, les servantes... tout roule, mari." ]
    ],
    q: { asker: "Mari", t: "Qui gère au quotidien la maison, les comptes et les esclaves ?",
         c: [ "La femme du maître", "Le boulanger du quartier", "L'archonte" ], ok: 0,
         h: "Revois dans ton cahier : « L'éducation athénienne ». On y parle du rôle de la femme dans la maison." },
    reward: { id: "papyrus", t: "Ton mari te laisse le papyrus des comptes du ménage." } },

  { bg: "porte", chars: [ { s: "gardien", x: 70 }, { s: "femme", x: 150 }, { s: "strategos", x: 230 } ],
    lines: [
      [ "Gardien", "Madame, pas de chance : l'ekklesia est pour les citoyens. Femme de citoyen, tu restes là." ],
      [ "", "Elle entend les voix, là-dedans. Elle n'en verra jamais les visages." ],
      [ "", "La colline du Pnyx est noire de monde. Elle reste là, contre le mur." ]
    ],
    q: { type: "tri", asker: "Gardien", t: "Comment sont-ils choisis, ces magistrats ?",
         items: [ "Les 10 stratèges", "Les 500 de la Boulè", "Les 10 archontes", "Les 6 000 de l'Héliée" ],
         cats: [ "Élus", "Tirés au sort" ],
         ok: [0,1,1,1],
         h: "Revois dans ton cahier : « La vie politique à Athènes ». On y distingue les magistrats selon leur recrutement." },
    reward: { id: "sceau", t: "Un stratège te tend son sceau en souvenir du jour." },
    gate: { item: "amphore", t: "Tu déposes ton amphore de vin aux portes du temple : on te laisse t'approcher un peu." } },

  { bg: "temple", chars: [ { s: "femme", x: 100 }, { s: "pretresse", x: 190 } ],
    lines: [
      [ "", "Devant le temple d'Athéna, on s'agite : l'assemblée a voté hier soir." ],
      [ "Prêtresse", "Le décret est voté, mais le rite d'abord. Ici, on honore la déesse." ]
    ],
    q: { asker: "Prêtresse", t: "Combien de dieux et de déesses honore la religion grecque ?",
         c: [ "Plusieurs : la religion est polythéiste", "Un seul dieu tout-puissant",
              "Aucun dieu : les Grecs n'en honorent aucun" ], ok: 0,
         h: "Revois dans ton cahier : « La culture à Athènes ». On y définit la religion des Grecs." },
    reward: { id: "rameau", t: "La prêtresse dépose un rameau d'olivier sur l'autel, pour toi." } },

  { bg: "oikos", chars: [ { s: "femme", x: 80 }, { s: "servante", x: 160 } ],
    lines: [
      [ "Servante", "Maîtresse, les femmes du peuple ne restent pas à la maison, elles." ]
    ],
    q: { asker: "Servante", t: "Pourquoi les femmes du peuple vendent-elles leur production ?",
         c: [ "Pour apporter un complément de ressources au ménage", "Pour obtenir le droit de vote", "Pour siéger à l'Héliée" ], ok: 0,
         h: "Revois dans ton cahier : « L'éducation athénienne ». On y décrit le travail des femmes du peuple." },
    reward: { id: "pain", t: "Le pain du jour, tiède, vient d'arriver." } },

  { bg: "oikos", chars: [ { s: "femme", x: 60 }, { s: "pere", x: 140 } ],
    lines: [
      [ "Mari", "Tu me poses toujours des questions, toi. Alors écoute : qu'est-ce que la démocratie, à ton avis ?" ]
    ],
    q: { asker: "Mari", t: "Dans une démocratie, à qui appartient le pouvoir ?",
         c: [ "Au peuple, qui décide en votant", "Au roi", "Aux dieux" ], ok: 0,
         h: "Revois dans ton cahier : « La vie politique à Athènes ». On y explique qui détient le pouvoir." },
    reward: { id: "drachme", t: "Ton mari glisse une drachme dans la boîte des offrandes du temple." } },

  { bg: "oikos", chars: [ { s: "femme", x: 80 } ],
    lines: [
      [ "", "Les lanternes s'éteignent. Demain, les citoyens retourneront au Pnyx. Elle, elle remettra la maison en ordre." ],
      [ "Aglais", "Ils gèrent la cité. Moi, je gère mon monde. Un seul groupe peut voter." ],
      [ "", "→ Dernier destin : Théo, citoyen." ] ] }
]},
{ id: "citoyen", titre: "Théo, citoyen", sprite: "citoyen", scenes: [
  { bg: "oikos", chars: [ { s: "citoyen", x: 80 }, { s: "pere", x: 160 } ],
    lines: [
      [ "Père", "Trente ans, Théo. Service fait. Qu'est-ce qui ne change pas d'une génération à l'autre ?" ]
    ],
    q: { asker: "Père", t: "D'une génération à l'autre, qu'est-ce qui ne change pas ?",
         c: [ "La citoyenneté reste réservée aux enfants de citoyens", "Tout habitant né à Athènes devient citoyen", "Les filles deviennent citoyennes à 18 ans" ], ok: 0,
         h: "Revois dans ton cahier : « La société athénienne ». On y énumère les conditions de la citoyenneté." },
    reward: { id: "casque", t: "Ton père te remet le casque de ton grand-père, poli et lourd." } },

  { bg: "chemin", chars: [ { s: "citoyen", x: 100 }, { s: "jeune", x: 180 } ],
    lines: [
      [ "Jeune homme", "Théo ! Ce matin, l'assemblée se réunit. Tu y connais tout : où est-ce, déjà ?" ]
    ],
    q: { type: "carte", asker: "Jeune homme", t: "Où dans la cité se réunit l'ekklesia, l'assemblée des citoyens ?", ok: 2,
         h: "Revois dans ton cahier : « La vie politique à Athènes ». On y dit sur quelle colline l'assemblée se réunit." },
    reward: { id: "billet", t: "Le greffier te remet ton billet de vote." },
    gate: { item: "billet", t: "Au portique, le gardien vérifie ton billet de vote : tu peux entrer." } },

  { bg: "pnyx", chars: [ { s: "citoyen", x: 160 }, { s: "voisin", x: 90 } ],
    lines: [
      [ "", "Le Pnyx. La colline est pleine de monde : des dizaines de milliers de citoyens." ],
      [ "Théo", "À ce seuil, d'autres restaient dehors — les esclaves, les métèques, mes soeurs. Moi, je peux entrer et parler." ],
      [ "Voisin", "Tu vois ? On est presque quarante mille, ce matin !" ]
    ],
    q: { asker: "Voisin", t: "Réunis à quarante mille, que peuvent décider les citoyens ?",
         c: [ "Toutes les décisions importantes : guerre, paix, lois", "Seulement les affaires religieuses", "Seulement le jugement des crimes" ], ok: 0,
         h: "Revois dans ton cahier : « La vie politique à Athènes ». On y décrit les décisions de l'assemblée." },
    reward: { id: "papyrus", t: "Le greffier te tend le papyrus de la liste des votants." } },

  { bg: "pnyx", chars: [ { s: "pericles", x: 160 }, { s: "citoyen", x: 50 } ],
    lines: [
      [ "", "Le tribun monte sur l'estrade. Le silence tombe sur la foule." ],
      [ "Périclès", "Citoyens ! Le décret est devant vous : bâtir un grand temple à Athéna, notre protectrice !" ]
    ],
    q: { asker: "Périclès", t: "Qui prépare les décrets soumis au vote de l'ekklesia ?",
         c: [ "La Boulè, un conseil de 500 citoyens", "Les 10 stratèges", "Les 6 000 juges de l'Héliée" ], ok: 0,
         h: "Revois dans ton cahier : « La vie politique à Athènes ». On y présente les institutions, l'une après l'autre." },
    reward: { id: "sceau", t: "Le décret est scellé du sceau de la Boulè." } },

  { bg: "pnyx", chars: [ { s: "citoyen", x: 160 } ],
    lines: [
      [ "", "Les voix montent. Le vote va commencer." ]
    ],
    q: { asker: "Voisin", t: "Quels citoyens participent le moins à la vie politique ?",
         c: [ "Les plus modestes et ceux qui vivent loin de la ville", "Les plus riches et les artisans", "Les citoyens de moins de 30 ans" ], ok: 0,
         h: "Revois dans ton cahier : « La vie politique à Athènes ». On y signale que la démocratie n'est pas parfaite." },
    reward: { id: "couronne", t: "Une couronne d'olivier, symbole de la victoire de ta cité." },
    vote: true },

  { bg: "pnyx", chars: [ { s: "bouleute", x: 100 }, { s: "citoyen", x: 160 } ],
    lines: [
      [ "Voisin", "Tu as voté. Mais si une loi est violée, qui juge ?" ]
    ],
    q: { asker: "Voisin", t: "Quelle institution juge les affaires civiles et criminelles ?",
         c: [ "L'Héliée, 6 000 citoyens tirés au sort", "La Boulè, 500 citoyens", "Les 10 archontes" ], ok: 0,
         h: "Revois dans ton cahier : « La vie politique à Athènes ». On y détaille les attributions des institutions." },
    reward: { id: "drachme", t: "Le bouleute te demande une drachme pour la caisse du temple." } },

  { bg: "agora", chars: [ { s: "philosophe", x: 100 }, { s: "citoyen", x: 180 } ],
    lines: [
      [ "", "Le soir tombe sur l'agora. Un philosophe discute avec des jeunes gens." ],
      [ "Philosophe", "Viens, citoyen. Tu veux comprendre le monde ? Alors commençons." ]
    ],
    q: { asker: "Philosophe", t: "Qu'est-ce que la philosophie ?",
         c: [ "La discipline qui cherche à comprendre le monde par le raisonnement", "L'art de convaincre par la parole", "L'étude des mythes et des dieux" ], ok: 0,
         h: "Revois dans ton cahier : « La culture à Athènes ». On y présente les penseurs et leur méthode." },
    reward: { id: "amphore", t: "Le philosophe t'offre une amphore d'huile : « Pour la maison, citoyen. »" } },

  { bg: "oikos", chars: [ { s: "citoyen", x: 100 }, { s: "femme", x: 180 } ],
    lines: [
      [ "Aglais", "Tu reviens couvert de poussière et de joie ! Un dernier défi avant de dîner." ]
    ],
    q: { type: "assoc", asker: "Aglais", t: "Associe chaque institution à son nombre de membres.",
         g: [ "Ekklesia", "Héliée", "Boulè", "Archontes" ],
         d: [ "40 000", "6 000", "500", "10" ],
         h: "Revois dans ton cahier : « La vie politique à Athènes ». On y compte les magistrats de la cité." },
    reward: { id: "amphore", t: "Une amphore de vin pour fêter la victoire." } },

  { bg: "oikos", chars: [ { s: "citoyen", x: 100 }, { s: "femme", x: 170 } ],
    lines: [
      [ "", "Le vote a passé. Le temple sortira de terre. Dans la maison, on rit, on chante, on lève des coupes." ],
      [ "Théo", "Aujourd'hui, j'ai levé la main. Demain, le tirage pour la Boulè. Après-demain, peut-être l'élection des stratèges." ],
      [ "Théo", "C'est ça, la démocratie : le pouvoir, c'est le peuple. Même si le peuple, c'est nous seuls." ],
      [ "", "→ Fin de ton parcours à Athènes." ] ] }
]}
]
if (typeof globalThis !== "undefined") {
  globalThis.__DATA__ = { TEMPLATES: TEMPLATES, ROLES: ROLES, GROUPS: GROUPS, ANIM: ANIM, SPRITES: SPRITES, ITEMS: ITEMS, BGFN: BGFN, CARRIERE: CARRIERE, ZONES: ZONES, VILLE: VILLE, STORIES: STORIES, MUSIC: MUSIC, RUNS: RUNS, drawSprite: drawSprite, drawItem: drawItem, rasterItem: rasterItem, itemCanvas: itemCanvas, rasterSprite: rasterSprite,
    hexRGB: hexRGB, mixRGB: mixRGB, OMBRE_SOL: OMBRE_SOL, OR_LISERE: OR_LISERE, TONE_UP: TONE_UP, TONE_DOWN: TONE_DOWN, TONE_T: TONE_T,
    TOD: TOD, TOD_ARC: TOD_ARC, TOD_ZONE: TOD_ZONE, todParams: todParams, todArc: todArc,
    dessineCielTOD: dessineCielTOD, dessineVoileTOD: dessineVoileTOD, CIEL_JOUR: CIEL_JOUR };
}

/* ---------- progression persistée ----------
 * ath_v : version du schéma de sauvegarde (contrat : production/contrats-ids.md §4).
 * v1 = post-M1 (S2). Un joueur v0 (baseline, sans ath_v) est migré en v1
 * à la première sauvegarde. Lecture + soft-reset prévus en M3. */
const ATH_V = "1";
const store = { done: [], best: {}, muted: false };
try {
  store.done = JSON.parse(localStorage.getItem("ath_done") || "[]");
  store.best = JSON.parse(localStorage.getItem("ath_best") || "{}");
  store.muted = localStorage.getItem("ath_muted") === "1";
  if (localStorage.getItem("ath_v") !== ATH_V) localStorage.setItem("ath_v", ATH_V); /* v0 → v1 */
} catch (e) {}
function save() {
  try {
    localStorage.setItem("ath_done", JSON.stringify(store.done));
    localStorage.setItem("ath_best", JSON.stringify(store.best));
    localStorage.setItem("ath_muted", store.muted ? "1" : "0");
    localStorage.setItem("ath_v", ATH_V);
  } catch (e) {}
}
