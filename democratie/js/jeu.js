"use strict";
/* ================= Moteur du jeu « Athènes » ================= */

const cv = document.getElementById("cv");
const synth = document.getElementById("synth");
const btnMenu = document.getElementById("btnMenu");
/* LOT POLISH : bouton son (index.html #uiBar). Peut être absent (mocks/harnais) -> tout est gardé. */
const btnMute = document.getElementById("btnMute");
function syncMuteBtn() {
  if (!btnMute) return;
  btnMute.textContent = store.muted ? "🔇 Muet" : "🔊 Son";
  try { if (typeof btnMute.setAttribute === "function") btnMute.setAttribute("aria-pressed", store.muted ? "true" : "false"); } catch (e) {}
}
if (btnMute) btnMute.addEventListener("click", () => { try { AU.toggleMute(); } catch (e) {} syncMuteBtn(); });
const W = 320, H = 180;
/* M2-S3 : le canvas visible fait 960×540 (échelle ×3 entière, zéro flou). Tout le rendu se fait
   dans un back-buffer logique de W×H — raster strictement identique à la baseline M1, aucune
   coordonnée n'est multipliée — puis est blitté une fois par frame vers l'écran avec
   interpolation désactivée. */
const BUF = document.createElement("canvas");
BUF.width = W; BUF.height = H;
const X = BUF.getContext("2d");
const DC = cv.getContext("2d");
DC.imageSmoothingEnabled = false;
function blitToScreen() { DC.drawImage(BUF, 0, 0, cv.width, cv.height); }

/* S11 : flou de transition (sortie de zone → carte d'Athènes, et retour) — le back-buffer
   est copié réduit à ÷4 (80×45, ratio identique) puis ré-étiré à l'écran avec lissage :
   effet flou économique, sans filtre 2D, zéro coût si la transition est absente. */
const BLUR = document.createElement("canvas");
BLUR.width = 80; BLUR.height = 45;
const BX = BLUR.getContext("2d");

/* S11-B : carte d'Athènes RÉELLE (assets/carte-athenes.png, 901×661) utilisée « tel quel »
   comme fond de l'écran carte_ville. Chargement via new Image (pas de <img> dans
   index.html — loadSources des tests inchangé). contain-fit recalculé en onload depuis
   les dimensions naturelles ; si l'image est absente/échouée (ou en headless sans
   Image), MAPIMG reste null et drawVille repasse sur le peintre BGFN.ville. */
let MAPIMG = null;
let MAPFIT = { ox: 37.32, oy: 0, s: 0.272315, w: 245.356, h: 180 };
try {
  if (typeof Image !== "undefined") {
    MAPIMG = new Image();
    MAPIMG.onload = function () {
      const nw = MAPIMG.naturalWidth || 901, nh = MAPIMG.naturalHeight || 661;
      const s = Math.min(W / nw, H / nh);
      MAPFIT = { ox: (W - nw * s) / 2, oy: (H - nh * s) / 2, s: s, w: nw * s, h: nh * s };
    };
    MAPIMG.onerror = function () { MAPIMG = null; };
    MAPIMG.src = "assets/carte-athenes.png";
  }
} catch (e) { MAPIMG = null; }

/* ---------- Police pixel 5×7 ----------
   Chaque glyphe : 7 lignes de 5 bits (1 = pixel allumé). */
const F57_RAW = {
"A":"01110,10001,10001,11111,10001,10001,10001",
"B":"11110,10001,10001,11110,10001,10001,11110",
"C":"01110,10001,10000,10000,10000,10001,01110",
"D":"11100,10010,10001,10001,10001,10010,11100",
"E":"11111,10000,10000,11110,10000,10000,11111",
"F":"11111,10000,10000,11110,10000,10000,10000",
"G":"01110,10001,10000,10111,10001,10001,01111",
"H":"10001,10001,10001,11111,10001,10001,10001",
"I":"01110,00100,00100,00100,00100,00100,01110",
"J":"00111,00010,00010,00010,00010,10010,01100",
"K":"10001,10010,10100,11000,10100,10010,10001",
"L":"10000,10000,10000,10000,10000,10000,11111",
"M":"10001,11011,10101,10101,10001,10001,10001",
"N":"10001,11001,10101,10011,10001,10001,10001",
"O":"01110,10001,10001,10001,10001,10001,01110",
"P":"11110,10001,10001,11110,10000,10000,10000",
"Q":"01110,10001,10001,10001,10101,10010,01101",
"R":"11110,10001,10001,11110,10100,10010,10001",
"S":"01111,10000,10000,01110,00001,00001,11110",
"T":"11111,00100,00100,00100,00100,00100,00100",
"U":"10001,10001,10001,10001,10001,10001,01110",
"V":"10001,10001,10001,10001,10001,01010,00100",
"W":"10001,10001,10001,10101,10101,10101,01010",
"X":"10001,10001,01010,00100,01010,10001,10001",
"Y":"10001,10001,01010,00100,00100,00100,00100",
"Z":"11111,00001,00010,00100,01000,10000,11111",
"0":"01110,10001,10011,10101,11001,10001,01110",
"1":"00100,01100,00100,00100,00100,00100,01110",
"2":"01110,10001,00001,00110,01000,10000,11111",
"3":"11111,00010,00100,00010,00001,10001,01110",
"4":"00010,00110,01010,10010,11111,00010,00010",
"5":"11111,10000,11110,00001,00001,10001,01110",
"6":"00110,01000,10000,11110,10001,10001,01110",
"7":"11111,00001,00010,00100,01000,01000,01000",
"8":"01110,10001,10001,01110,10001,10001,01110",
"9":"01110,10001,10001,01111,00001,00010,01100",
"a":"00000,00000,01110,00001,01111,10001,01111",
"b":"10000,10000,10110,11001,10001,10001,11110",
"c":"00000,00000,01110,10000,10000,10001,01110",
"d":"00001,00001,01101,10011,10001,10001,01111",
"e":"00000,00000,01110,10001,11111,10000,01110",
"f":"00110,01001,01000,11100,01000,01000,01000",
"g":"00000,01111,10001,10001,01111,00001,01110",
"h":"10000,10000,10110,11001,10001,10001,10001",
"i":"00100,00000,01100,00100,00100,00100,01110",
"j":"00010,00000,00110,00010,00010,10010,01100",
"k":"10000,10000,10010,10100,11000,10100,10010",
"l":"01100,00100,00100,00100,00100,00100,01110",
"m":"00000,00000,11010,10101,10101,10001,10001",
"n":"00000,00000,10110,11001,10001,10001,10001",
"o":"00000,00000,01110,10001,10001,10001,01110",
"p":"00000,00000,11110,10001,11110,10000,10000",
"q":"00000,00001,01101,10011,01111,00001,00001",
"r":"00000,00000,10110,11001,10000,10000,10000",
"s":"00000,00000,01111,10000,01110,00001,11110",
"t":"01000,01000,11100,01000,01000,01001,00110",
"u":"00000,00000,10001,10001,10001,10011,01101",
"v":"00000,00000,10001,10001,10001,01010,00100",
"w":"00000,00000,10001,10001,10101,10101,01010",
"x":"00000,00000,10001,01010,00100,01010,10001",
"y":"00000,10001,10001,10001,01111,00001,01110",
"z":"00000,00000,11111,00010,00100,01000,11111",
"à":"01000,00100,01110,00001,01111,10001,01111",
"â":"01010,00100,01110,00001,01111,10001,01111",
"ç":"00000,01110,10001,10000,10000,10001,00110",
"é":"00100,01000,01110,10001,11111,10000,01110",
"è":"01000,00100,01110,10001,11111,10000,01110",
"ê":"01010,00100,01110,10001,11111,10000,01110",
"î":"01010,00100,01100,00100,00100,00100,01110",
"ô":"01010,00100,01110,10001,10001,10001,01110",
"û":"01010,00100,10001,10001,10001,10011,01101",
"ù":"01000,00100,10001,10001,10001,10011,01101",
"À":"01000,00100,01110,10001,11111,10001,10001",
"É":"00100,01000,11111,10000,11110,10000,11111",
"È":"01000,00100,11111,10000,11110,10000,11111",
"Ê":"01010,00100,11111,10000,11110,10000,11111",
"Ç":"01110,10001,10000,10000,10001,00110,01110",
"œ":"00000,00000,01110,10011,01111,10000,01110",
"æ":"00000,00000,01110,10101,11111,10001,01110",
" ":"00000,00000,00000,00000,00000,00000,00000",
".":"00000,00000,00000,00000,00000,01100,01100",
",":"00000,00000,00000,00000,00000,01100,00110",
";":"00000,01100,01100,00000,00000,01100,00110",
":":"00000,01100,01100,00000,01100,01100,00000",
"!":"00100,00100,00100,00100,00100,00000,00100",
"?":"01110,10001,00001,00110,00100,00000,00100",
"'":"00100,01000,01000,00000,00000,00000,00000",
"\"":"01010,01010,01010,00000,00000,00000,00000",
"«":"00000,00110,01010,00100,01010,00110,00000",
"»":"00000,00110,01010,10000,01010,00110,00000",
"(":"00010,00100,01000,01000,01000,00100,00010",
")":"01000,00100,00010,00010,00010,00100,01000",
"-":"00000,00000,00000,01110,00000,00000,00000",
"–":"00000,00000,00000,11111,00000,00000,00000",
"—":"00000,00000,00000,11111,00000,00000,00000",
"/":"00001,00010,00010,00100,01000,01000,10000",
"+":"00000,00100,00100,11111,00100,00100,00000",
"*":"00000,10101,01110,11111,01110,10101,00000",
"<":"00000,00010,00100,01000,00100,00010,00000",
">":"00000,01000,00100,00010,00100,01000,00000",
"…":"00000,00000,00000,00000,00000,01010,01010",
"•":"00000,00000,00000,01110,01110,00000,00000",
"★":"00000,00100,01110,11111,01110,10101,00000",
"♪":"00000,00010,00010,00010,00111,01001,00110",
"▶":"00000,10000,11000,11100,11110,11000,10000",
"▼":"11111,01110,01110,00100,00100,00000,00000",
"✓":"00000,00001,00010,00100,01010,10100,00000",
"✗":"00000,10001,01010,00100,01010,10001,00000",
"·":"00000,00000,01100,01100,00000,00000,00000",
"→":"00000,10001,01001,11111,01001,10001,00000",
"←":"00000,10001,10010,11111,10010,10001,00000"
};

/* ---------- Police pixel 5×7 GRAS (F57B) ----------
   Variantes manuellement épaissies (traits 2 px quand la grille le permet,
   contre-formes ≥ 1 px préservées). Remplace le double-impact du gras, qui
   bouchait les contre-formes (o, e, a, P, R, B, D, O…). Même grille 5×7,
   même cellule 6×8 : aucune allocation par frame (cache parallèle _gcacheB). */
const F57B_RAW = {
"A":"01110,11111,11011,11111,11011,11011,11011",
"B":"11111,11001,11111,11001,11111,11001,11111",
"C":"01110,11001,11000,11000,11000,11001,01110",
"D":"11110,11001,11001,11001,11001,11001,11110",
"E":"11111,11000,11000,11111,11000,11000,11111",
"F":"11111,11000,11000,11111,11000,11000,11000",
"G":"01110,11001,11000,11011,11001,11001,01111",
"H":"11001,11001,11001,11111,11001,11001,11001",
"I":"01110,01100,01100,01100,01100,01100,01110",
"J":"00111,00110,00110,00110,00110,11010,01110",
"K":"11001,11010,11100,11000,11100,11010,11001",
"L":"11000,11000,11000,11000,11000,11111,11111",
"M":"11001,11111,11011,11011,11001,11001,11001",
"N":"11001,11101,11011,11011,11001,11001,11001",
"O":"01110,11011,11011,11011,11011,11011,01110",
"P":"11111,11001,11001,11111,11000,11000,11000",
"Q":"01110,11011,11011,11011,11011,11011,01111",
"R":"11111,11001,11001,11111,11100,11010,11001",
"S":"01111,11000,11000,11111,00011,00011,11110",
"T":"11111,01100,01100,01100,01100,01100,01100",
"U":"11011,11011,11011,11011,11011,11111,11111",
"V":"11011,11011,11011,11011,11011,01110,01110",
"W":"11011,11011,11011,10101,10101,10101,01010",
"X":"11011,11011,01110,00100,01110,11011,11011",
"Y":"11011,11011,01110,01100,01100,01100,01100",
"Z":"11111,00011,00110,00110,01100,01100,11111",
"0":"01110,11011,11011,11111,11011,11011,01110",
"1":"01100,11100,01100,01100,01100,01100,01110",
"2":"01110,11011,00011,00110,01100,11000,11111",
"3":"11111,00011,00110,00011,00011,11011,01110",
"4":"00110,01110,11011,11011,11111,00110,00110",
"5":"11111,11000,11000,11111,00011,00011,11110",
"6":"00110,01100,11000,11111,11011,11011,01110",
"7":"11111,00011,00110,00110,01100,01100,01100",
"8":"01110,11011,11011,01110,11011,11011,01110",
"9":"01110,11011,11011,01111,00011,00110,01100",
"a":"00000,00000,01110,00011,11111,11011,01111",
"b":"11000,11000,11111,11011,11011,11011,11111",
"c":"00000,00000,01110,11000,11000,11011,01110",
"d":"00110,00110,01111,11011,11011,11011,11111",
"e":"00000,00000,01110,11011,11111,11000,01110",
"f":"01110,01100,01100,11110,01100,01100,01100",
"g":"00000,01111,11011,11011,01111,00011,01110",
"h":"11000,11000,11111,11011,11011,11011,11011",
"i":"01100,00000,01100,01100,01100,01100,01100",
"j":"00110,00000,00110,00110,00110,11010,01110",
"k":"11000,11000,11010,11100,11000,11100,11010",
"l":"01100,01100,01100,01100,01100,01100,01110",
"m":"00000,00000,11011,11111,11011,11011,11011",
"n":"00000,00000,11110,11001,11001,11001,11001",
"o":"00000,00000,01110,11011,11011,11011,01110",
"p":"00000,00000,11111,11011,11111,11000,11000",
"q":"00000,00110,01111,11011,11111,00110,00110",
"r":"00000,00000,11110,11001,11000,11000,11000",
"s":"00000,00000,01111,11000,11111,00011,11110",
"t":"01100,01100,11111,01100,01100,01110,01110",
"u":"00000,00000,11011,11011,11011,11011,01111",
"v":"00000,00000,11011,11011,11011,01110,01110",
"w":"00000,00000,11011,11011,11011,10101,01010",
"x":"00000,00000,11011,01110,00100,01110,11011",
"y":"00000,11011,11011,11011,01111,00011,01110",
"z":"00000,00000,11111,00011,00110,01100,11111",
"à":"01100,01100,01110,00011,11111,11011,01111",
"â":"01110,01100,01110,00011,11111,11011,01111",
"ç":"00000,01110,11001,11000,11000,11011,01110",
"é":"00110,01100,01110,11011,11111,11000,01110",
"è":"01100,01100,01110,11011,11111,11000,01110",
"ê":"01110,01100,01110,11011,11111,11000,01110",
"î":"01110,01100,01100,01100,01100,01100,01100",
"ô":"01110,01100,01110,11011,11011,11011,01110",
"û":"01110,01100,11011,11011,11011,11011,01111",
"ù":"01100,01100,11011,11011,11011,11011,01111",
"À":"01100,01100,01110,11011,11111,11011,11011",
"É":"00110,01100,11111,11000,11111,11000,11111",
"È":"01100,01100,11111,11000,11111,11000,11111",
"Ê":"01110,01100,11111,11000,11111,11000,11111",
"Ç":"01110,11001,11000,11000,11001,01110,01110",
"œ":"00000,00000,01111,11011,11111,11000,01110",
"æ":"00000,00000,01111,11011,11111,11001,01110",
" ":"00000,00000,00000,00000,00000,00000,00000",
".":"00000,00000,00000,00000,00000,01100,01100",
",":"00000,00000,00000,00000,00000,01100,00110",
";":"00000,01100,01100,00000,00000,01100,00110",
":":"00000,01100,01100,00000,01100,01100,00000",
"!":"01100,01100,01100,01100,01100,00000,01100",
"?":"01110,11011,00011,00110,01100,00000,01100",
"'":"01100,01100,01100,00000,00000,00000,00000",
"\"":"01110,01110,01110,00000,00000,00000,00000",
"«":"00000,00111,01110,00110,01110,00111,00000",
"»":"00000,11100,01110,01100,01110,11100,00000",
"(":"00110,01100,01100,01100,01100,01100,00110",
")":"01100,01100,00110,00110,00110,01100,01100",
"-":"00000,00000,00000,01110,01110,00000,00000",
"–":"00000,00000,00000,11111,11111,00000,00000",
"—":"00000,00000,00000,11111,11111,00000,00000",
"/":"00011,00110,00110,01100,01100,11000,11000",
"+":"00000,01100,01100,11111,01100,01100,00000",
"*":"00000,11111,01110,11111,01110,11111,00000",
"<":"00000,00110,01100,01100,01100,00110,00000",
">":"00000,01100,01100,00110,01100,01100,00000",
"…":"00000,00000,00000,00000,00000,01110,01110",
"•":"00000,00000,01110,01110,01110,00000,00000",
"★":"00000,01100,01110,11111,01110,11111,00000",
"♪":"00000,00110,00110,00110,01111,01101,00111",
"▶":"00000,11000,11100,11110,11110,11100,11000",
"▼":"11111,11111,01110,01110,01100,00000,00000",
"✓":"00000,00011,00110,00110,01110,11100,00000",
"✗":"00000,11011,01110,01100,01110,11011,00000",
"·":"00000,00000,01100,01100,00000,00000,00000",
"→":"00000,11011,01111,11111,01111,11011,00000",
"←":"00000,11011,11110,11111,11110,11011,00000"
};
const F57 = {};
for (const k in F57_RAW) F57[k] = F57_RAW[k].split(",");
const F57B = {};
for (const k in F57B_RAW) F57B[k] = F57B_RAW[k].split(",");
const _gcache = Object.create(null); /* P1-3 : ch -> color -> sc -> canvas (aucune concaténation par frame) */
const _gcacheB = Object.create(null); /* gras : idem, cache parallèle dédié F57B */
function glyphC(ch, color, sc) {
  const byColor = _gcache[ch] || (_gcache[ch] = Object.create(null));
  const bySc = byColor[color] || (byColor[color] = Object.create(null));
  let c = bySc[sc];
  if (c) return c;
  c = document.createElement("canvas");
  c.width = 5 * sc; c.height = 7 * sc;
  const g = c.getContext("2d");
  const rows = F57[ch];
  g.fillStyle = color;
  if (!rows) {
    g.globalAlpha = 0.35; g.fillRect(sc, sc, 3 * sc, 5 * sc);
  } else {
    for (let r = 0; r < 7; r++)
      for (let b = 0; b < 5; b++)
        if (rows[r].charCodeAt(b) === 49) g.fillRect(b * sc, r * sc, sc, sc);
  }
  bySc[sc] = c;
  return c;
}
/* Gras : glyphe épaissi dédié (F57B), rendu en UN drawImage — plus de
   double-impact. Retourne null si le glyphe n'existe ni en gras ni en
   régulier (ptext bascule alors sur le box manquant). */
function glyphCB(ch, color, sc) {
  const rows = F57B[ch] || F57[ch];
  if (!rows) return null;
  const byColor = _gcacheB[ch] || (_gcacheB[ch] = Object.create(null));
  const bySc = byColor[color] || (byColor[color] = Object.create(null));
  let c = bySc[sc];
  if (c) return c;
  c = document.createElement("canvas");
  c.width = 5 * sc; c.height = 7 * sc;
  const g = c.getContext("2d");
  g.fillStyle = color;
  for (let r = 0; r < 7; r++)
    for (let b = 0; b < 5; b++)
      if (rows[r].charCodeAt(b) === 49) g.fillRect(b * sc, r * sc, sc, sc);
  bySc[sc] = c;
  return c;
}
function ptext(s, x, y, color, sc, align, bold) {
  sc = sc || 1;
  const w = s.length * 6 * sc - sc;
  let cx = x;
  if (align === "center") cx = Math.round(x - w / 2);
  else if (align === "right") cx = Math.round(x - w);
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    let g = null;
    if (bold) g = glyphCB(ch, color, sc);   /* glyphe gras dédié (1 draw) */
    X.drawImage(g || glyphC(ch, color, sc), cx, y);
    cx += 6 * sc;
  }
  return w;
}
function ptw(s, sc) { sc = sc || 1; return s.length * 6 * sc - sc; }
function pwrap(s, maxw, sc) {
  sc = sc || 1;
  const lines = []; let cur = "";
  for (const word of s.split(" ")) {
    if (!word) continue;
    const t = cur ? cur + " " + word : word;
    if (cur && ptw(t, sc) > maxw) { lines.push(cur); cur = word; }
    else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}
/* Boîte à bords biseautés + cadre 1 px */
function box(x, y, w, h, fill, brd) {
  X.fillStyle = fill; X.fillRect(x, y, w, h);
  X.fillStyle = "rgba(255,255,255,0.28)";
  X.fillRect(x, y, w, 1); X.fillRect(x, y, 1, h);
  X.fillStyle = "rgba(40,20,0,0.30)";
  X.fillRect(x, y + h - 1, w, 1); X.fillRect(x + w - 1, y, 1, h);
  X.fillStyle = brd || "#5a3a1a";
  X.fillRect(x - 1, y - 1, w + 2, 1); X.fillRect(x - 1, y + h, w + 2, 1);
  X.fillRect(x - 1, y - 1, 1, h + 2); X.fillRect(x + w, y - 1, 1, h + 2);
}

/* ---------- état ---------- */
let mode = "menu", P = null, fade = 1, tGlobal = 0;
let pickSel = -1, pickHover = -1, qHover = -1;

/* M5-S8 — bouton « Effacer les scores » du menu d'accueil : clic à deux temps (armé ~4 s),
   pas de raccourci clavier. Le toast confirme l'action et reste affiché ~2 s. */
let resetArmedAt = -1;                  /* tGlobal de l'armement ; < 0 = non armé ; RESET_WINDOW s = fenêtre du 2e clic */
const RESET_WINDOW = 4;
let toastMsg = "", toastUntil = -1;     /* {message, échéance tGlobal} — rendu en bas d'écran (menu/synth/pick) */

/* M5-S8 — mode « carte » : une zone = un écran unique 320×180.
   Physique déterministe : gravité constante, saut par impulsion, plateformes one-way (carrière).
   S11 : sortie de zone par flou (bord d'écran, E ou clic) → carte d'Athènes cliquable (hub) ;
   plus de portes linéaires ouest→est — toutes les zones restent accessibles depuis la carte. */
let CP = null;                          /* état joueur {spr,zi,x,y,vx,vy,onGround,face,animT,from} ; null hors carte */
const CKEYS = new Set();                /* touches de marche maintenues (hold-to-move) */
const CPW = 24, CPSH = 36;              /* boîtier joueur = sprite natif 24 × 36 */
const CSPEED = 110, CGRAV = 780, CJUMP = -300;  /* px/s, px/s², impulsion saut (apex ~58 px) */

/* S11 : transition flou + état de la carte d'Athènes.
   TR = null | {kind: "to_map"|"to_zone", zi, t, go?, keepPos?} — t∈[0,1] sur TR_DUR s ;
   à mi-temps (t≥0.5, drapeau go) s'effectue la bascule : to_map → écran carte_ville,
   to_zone → entrée dans la zone zi (spawn x=96, sauf keepPos qui conserve la position). */
let TR = null;
const TR_DUR = 0.6;
const CMAP = { zi: 0, sel: 0, hover: -1 };   /* zone courante, sélection clavier (Q/D), survol souris */

/* ---------- Heure de la journée (audit producteur §C) ----------
   todT ∈ [0 ; 1] : 0 = aube (début de chaque destin), 0,5 = midi, 1 = soir (fin).
   La cible est déduite de la progression de l'histoire, puis lissée par frame : le ciel
   glisse au lieu de sauter quand une étape s'achève. Le menu, l'écran de choix du
   destin et le peintre `accueil` ne lisent jamais cette valeur. */
let todT = 0.5;
const TOD_LISSAGE = 1.2;                     /* vitesse de convergence (1/s) */

/* Progression → heure : steps jouées / steps totales ; à défaut scène linéaire / dernière
   scène ; sans partie en cours (menu, pick) → midi, valeur neutre jamais affichée. */
function todCibleVal() {
  const st = CP ? CP.story : null;
  if (st && P) {
    const sf = story();
    const N = (sf && sf.steps && sf.steps.length) ? sf.steps.length : 0;
    if (N > 0) return Math.max(0, Math.min(1, Math.min(st.idx, N) / N));
  }
  if (P && P.run && P.run.scenes && P.run.scenes.length > 1)
    return Math.max(0, Math.min(1, P.si / (P.run.scenes.length - 1)));
  return 0.5;
}

/* P0-2 : acteurs statiques par zone (dédupliqués inter-stories par (spr,x)), construit une fois (lazy) */
const ACTORS_BY_ZONE = Array(ZONES.length).fill().map(function(){ return []; });
let _actorsByZoneBuilt = false;
function buildActorsByZone() {
  if (_actorsByZoneBuilt) return;
  _actorsByZoneBuilt = true;
  for (let zi = 0; zi < ZONES.length; zi++) {
    const list = [];
    const seen = Object.create(null);
    for (let sid in STORIES) {
      const stps = STORIES[sid].steps;
      for (let i = 0; i < stps.length; i++) {
        const stp = stps[i];
        if (stp.zone !== zi || !stp.spr) continue;
        const key = stp.spr + "|" + stp.x;
        if (seen[key]) continue;
        seen[key] = true;
        list.push({ x: stp.x, y: CARRIERE.solY - CPSH, spr: stp.spr });
      }
    }
    list.sort(function(a,b){ return a.x - b.x; });
    ACTORS_BY_ZONE[zi] = list;
  }
}

function scene() { return P.run.scenes[P.si]; }
function qCount(run) { return run.scenes.reduce((a, s) => a + (s.q ? 1 : 0), 0); }

function startRun(i) {
  const run = RUNS[i];
  P = { run, si: 0, li: 0, phase: "lines", q: null, voteT: 0, voteDone: false, okT: -1, items: [], score: { ok: 0 }, qorder: null, dorder: null, torder: null };
  enterScene(0);
  mode = "play";
  AU.setTrack("jour");
  AU.sfx("click");
}
function enterScene(i) {
  P.si = i; P.li = 0; P.phase = "lines"; P.q = null; P.qorder = null;
  P.dorder = null; P.torder = null;          /* mélanges propres à chaque question (qcm / assoc / tri) */
  P.voteT = 0; P.voteDone = false; P.okT = -1; fade = 1;
  AU.sfx("whoosh"); AU.setAmbient(scene().bg);
}
function endRun() {
  const id = P.run.id;
  if (!store.done.includes(id)) store.done.push(id);
  store.best[id] = Math.max(store.best[id] || 0, P.score.ok);
  save();
  if (id === "citoyen") {
    mode = "synth";
    synth.style.display = "block";
    AU.setTrack("menu");
    AU.setAmbient(null);                    /* LOT audio : fin de partie -> plus de zone, la nappe s'éteint */
    AU.sfx("applause");
    setTimeout(() => synth.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  } else {
    mode = "pick"; pickHover = -1;
    AU.setTrack("menu");
    AU.setAmbient(null);                    /* LOT audio : idem (retour au choix de destin) */
    AU.sfx("run_end");                      /* LOT audio : fin de partie distincte du « vote » (ne clash plus) */
  }
}

/* ---------- progression des phases ---------- */
function afterQ() {
  const sc = scene();
  if (sc.vote && !P.voteDone) { P.voteDone = true; P.phase = "vote"; P.voteT = 0; AU.sfx("vote"); try { AU.setTrack("vote"); } catch (e) {} return; }
  if (sc.reward) { P.phase = "reward"; P.items.push(sc.reward.id); AU.sfx("reward"); return; }
  if (sc.gate) { P.phase = "gate"; AU.sfx("gatepass"); return; }
  nextScene();
}
function afterReward() {
  const sc = scene();
  if (sc.gate) { P.phase = "gate"; AU.sfx("gatepass"); return; }
  try { if (typeof AU !== "undefined" && AU.sfx) AU.sfx("reward_confirm"); } catch (e) {}
  nextScene();
}
function afterGate() {
  const sc = scene();
  if (sc.gate) {
    const k = P.items.indexOf(sc.gate.item);
    if (k >= 0) { P.items.splice(k, 1); AU.sfx("item_use"); } else AU.sfx("gatefail");   /* LOT audio : miroir de confirmGate (carte) — l'item s'use */
  }
  nextScene();
}
function nextScene() {
  P.si++;
  if (P.si >= P.run.scenes.length) endRun();
  else enterScene(P.si);
}
/* ---------- mélange des réponses (S2) ----------
 * P.qorder = [a,b,c] : le choix source q.c[a/b/c] est affiché dans la case i.
 * L'ordre est tiré UNE fois par question et conservé à la relance après
 * mauvaise réponse (pas de re-mélange tant que la question est posée).
 * Position affichée de la bonne réponse = P.qorder.indexOf(q.ok)
 * (q.ok est un index SOURCE — contrat production/contrats-ids.md §2). */
function shuffle3() {
  const a = [0, 1, 2];
  for (let i = 2; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}
function shuffleArr(n) {
  const a = [];
  for (let i = 0; i < n; i++) a.push(i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}
function qtype(q) { return q && q.type ? q.type : "qcm"; }
function relaunchQ() {
  if (!P || !P.q) return;
  const sc = scene();
  const q = sc.q;
  const ty = qtype(q);
  if (ty === "assoc" || ty === "tri") {
    P.q = { answered: -1, wrong: false, locked: P.q.locked || [false, false, false, false], placed: P.q.placed || null };
  } else {
    P.q = { answered: -1, wrong: false };
  }
  qHover = -1;
}
function initQState(q) {
  const ty = qtype(q);
  if (ty === "qcm") {
    if (!P.qorder) P.qorder = shuffle3();
    P.q = { answered: -1, wrong: false };
  } else if (ty === "assoc") {
    if (!P.dorder) P.dorder = shuffleArr(4);
    P.q = { answered: -1, wrong: false, locked: [false, false, false, false] };
  } else if (ty === "tri") {
    if (!P.torder) P.torder = shuffleArr((q.items || []).length);
    P.q = { answered: -1, wrong: false, placed: Array((q.items || []).length).fill(-1) };
  } else if (ty === "carte") {
    P.q = { answered: -1, wrong: false };
  } else {
    if (!P.qorder) P.qorder = shuffle3();
    P.q = { answered: -1, wrong: false };
  }
  qHover = -1;
}
function showQ() {
  P.phase = "q";
  initQState(scene().q);
  try { AU.sfx("ui_select"); } catch (e) { try { AU.sfx("click"); } catch (e2) {} }
}
/* Réponse — code dépendant du format (voir qAt) :
   qcm 0..2 (position affichée) · assoc 0..3 (groupe) / 10..13 (rôle) ·
   tri 0..3 (position dans la réserve) / 20..22 (case) · carte 0..7 (zone de la carte).
   Aucune pénalité : une erreur montre l'indice, puis relance (relaunchQ). */
function qOkFx(i, ok) {
  try {
    const _qy = (typeof QY !== "undefined" && QY[i] !== undefined) ? QY[i] + 13 : 100;
    if (typeof fxBurst === "function") fxBurst(160, _qy, ok ? 14 : 12, ok ? 0.42 : 0.4, ok);
    if (!ok && typeof shake === "function") shake(2, 260);
  } catch (e) {}
}
function choose(code) {
  if (!P || P.phase !== "q" || !P.q || P.q.wrong) return;
  const q = scene().q, st = P.q, ty = qtype(q);

  if (ty === "qcm") {
    if (st.answered !== -1) return;
    const okPos = P.qorder ? P.qorder.indexOf(q.ok) : q.ok; /* case affichée de la bonne réponse */
    if (code === okPos) {
      P.score.ok++; st.answered = code; st.wrong = false; P.okT = tGlobal;
      try { AU.sfx("ok"); } catch (e) {}
      qOkFx(code, true);
    } else {
      st.answered = code; st.wrong = true; try { AU.sfx("bad"); } catch (e) {}
      qOkFx(code, false);
    }
    return;
  }

  if (ty === "carte") {
    if (st.answered !== -1) return;
    if (code === q.ok) {
      P.score.ok++; st.answered = code; st.wrong = false; P.okT = tGlobal;
      try { AU.sfx("ok"); } catch (e) {}
      qOkFx(2, true);
    } else {
      st.answered = code; st.wrong = true; try { AU.sfx("bad"); } catch (e) {}
      qOkFx(2, false);
    }
    return;
  }

  if (ty === "assoc") {
    if (!st.locked) st.locked = [];
    if (code < 10) {                        /* colonne gauche : sélection du groupe */
      if (st.locked[code]) return;
      st.pick = (st.pick === code) ? -1 : code;
      st.bad = -1;
      try { AU.sfx("hover"); } catch (e) {}
      return;
    }
    const j = code - 10;                    /* colonne droite : rôle (position affichée) */
    if (st.pick == null || st.pick < 0 || st.locked[st.pick]) return;
    if (P.dorder && P.dorder[j] === st.pick) {   /* bonne paire : conservée à la relance */
      st.locked[st.pick] = true; st.pick = -1; st.bad = -1;
      try { AU.sfx("ok_pair"); } catch (e) {}   /* LOT audio : 4 paires -> « ok » (3 notes) clignotait ; variante plus courte */
      qOkFx(2, true);
      if (st.locked.filter(Boolean).length === 4) {
        P.score.ok++; st.answered = 4; st.wrong = false; P.okT = tGlobal;
      }
    } else {
      st.wrong = true; st.bad = j;
      try { AU.sfx("bad"); } catch (e) {}
      qOkFx(2, false);
    }
    return;
  }

  if (ty === "tri") {
    if (!st.placed) st.placed = [];
    if (code < 20) {                        /* réserve : sélection de l'objet (position affichée) */
      const src = P.torder ? P.torder[code] : code;
      if (src == null || st.placed[src] >= 0) return;
      st.sel = (st.sel === src) ? -1 : src;
      st.bad = -1;
      try { AU.sfx("hover"); } catch (e) {}
      return;
    }
    const c = code - 20;                    /* case : placement de l'objet sélectionné */
    if (st.sel == null || st.sel < 0 || st.placed[st.sel] >= 0) return;
    if (q.ok[st.sel] === c) {               /* bon placement : conservé à la relance */
      st.placed[st.sel] = c; st.sel = -1; st.bad = -1;
      try { AU.sfx("ok"); } catch (e) {}
      qOkFx(2, true);
      if (st.placed.every(v => v >= 0)) {
        P.score.ok++; st.answered = q.items.length; st.wrong = false; P.okT = tGlobal;
      }
    } else {
      st.wrong = true; st.bad = c;
      try { AU.sfx("bad"); } catch (e) {}
      qOkFx(2, false);
    }
  }
}
function advance() {
  if (mode === "menu" || mode === "synth") {
    try { AU.ensure(); AU.sfx("click"); } catch (e) {}
    try { if (typeof AU !== "undefined" && AU.sfx) AU.sfx("whoosh_soft"); } catch (e) {}
    /* LOT C S3 : fxPop() une seule fois à la transition menu→pick */
    try { if (typeof fxPop === "function") fxPop(); } catch (e) {}
    mode = "pick"; try { AU.setTrack("menu"); } catch (e) {}
    return;
  }
  if (mode !== "play" || !P) return;
  const sc = scene();
  if (P.phase === "lines") {
    if (P.li < sc.lines.length - 1) { P.li++; try { AU.sfx("click"); } catch (e) {} }
    else if (sc.q) { showQ(); }
    else if (sc.vote) { P.voteDone = true; P.phase = "vote"; P.voteT = 0; try { AU.sfx("vote"); } catch (e) {} try { AU.setTrack("vote"); } catch (e) {} }
    else nextScene();
  } else if (P.phase === "q") {
    /* mauvaise réponse : indice vu, on relance la question (aucune pénalité).
       assoc/tri : les paires/cases déjà justes restent acquises (relaunchQ). */
    if (P.q.wrong) { relaunchQ(); try { if (typeof AU !== "undefined" && AU.sfx) AU.sfx("ui_retry"); } catch (e) {} }
  } else if (P.phase === "vote") {
    if (P.voteT > 0.9) { try { AU.setTrack("jour"); } catch (e) {} afterQ(); }   /* LOT audio : le moment du vote est passé */
  } else if (P.phase === "reward") afterReward();
  else if (P.phase === "gate") afterGate();
}

/* ---------- M4-S7 / M5-S8 : stories jouées zone par zone (données STORIES / ZONES) ----------
   S8 : une zone = un écran unique 320×180 ; les étapes se routent {zone, x local} et les
   la sortie de zone se fait par flou aux bords (E ou clic) → carte d'Athènes (hub) → voyage.
   CP.story {idx, rwT, end} = progression ; les steps sont jouées dans l'ordre canonique
   (non trié — chemins non monotones), rencontre au contact : même zone + x local ±30 px.
   Chaîne d'une rencontre = miroir exact du mode linéaire :
     lignes → question [→ vote si scène.vote] → récompense [→ verrou si scène.gate] → closeStep
   Le reward est accordé à l'ouverture de la carte, le gate consommé à sa confirmation ;
   les 3 cas reward+gate dans une même scène (drachme esclave sc3, drachme métèque sc5,
   billet citoyen sc1) passent donc par grant → consume sans ré-attribution possible.
   L'item absent au verrou est une branche défensive prouvée inatteignable (simulation du sac). */
function story() { return P ? (STORIES[P.run.id] || null) : null; }
function chooseDestin(i) {                 /* routage pick : story carte si définie, sinon run linéaire */
  if (i < 0 || i >= RUNS.length) return;   /* garde défensive (startRun(-1) en pick sans hover) */
  if (STORIES[RUNS[i].id]) startSlice(i); else startRun(i);
}
function startSlice(i) {                   /* P = shape de startRun + champ dlg ; carte à la zone d'entrée de la story */
  const run = RUNS[i];
  P = { run, si: 0, li: 0, phase: "lines", q: null, voteT: 0, voteDone: false, okT: -1, items: [], score: { ok: 0 }, qorder: null, dorder: null, torder: null, dlg: false };
  startCarte(run.sprite, "pick", STORIES[run.id].spawnZone);   /* S8 : spawn à CARRIERE.spawnX dans ZONES[spawnZone] */
  AU.setTrack("jour");                     /* remplace la piste « menu » de startCarte */
  CP.story = { idx: 0, rwT: 0, end: false };
  todT = 0;                                /* chaque destin s'ouvre à l'aube (pas de glisse depuis le destin précédent) */
}
function sliceTarget() {                   /* step courante {x, scene, spr} ; null si toutes faites / fin jouée */
  const st = CP ? CP.story : null;
  if (!st || !P) return null;
  const sf = story();
  if (!sf || st.end) return null;
  return (st.idx < sf.steps.length) ? sf.steps[st.idx] : null;
}
function inContact() {                     /* S8 : contact = même zone + x local ±30 px */
  const tg = sliceTarget();
  return !!tg && tg.zone === CP.zi && Math.abs(CP.x - tg.x) <= 30;
}
function openStep() {                      /* step courante : dialogue tiré de RUNS[id].scenes[step.scene] */
  const st = CP.story, sf = story();
  if (!st || !sf || st.end) return;        /* défensif : pas d'histoire active ou fin déjà jouée */
  enterScene(sf.steps[st.idx].scene);      /* réutilisé tel quel (sans garde de mode) */
  P.dlg = true; CP.story.rwT = 0;
  try { if (typeof AU !== "undefined" && AU.sfx) AU.sfx("ui_open"); } catch (e) {}
}
function closeStep() {                     /* rencontre terminée → step suivante ; dernière → fin auto */
  const st = CP.story, sf = story();
  if (!st || !sf) return;
  try { if (P && P.dlg && typeof AU !== "undefined" && AU.sfx) AU.sfx("ui_close"); } catch (e) {}
  P.dlg = false; qHover = -1;              /* reprise au contact : dialogue relancé ligne 1 */
  if (!st.end && st.idx < sf.steps.length) {
    st.idx++;                              /* step créditée — endRun() le sera ensuite (idempotent) */
    if (st.idx >= sf.steps.length) {       /* dernière rencontre → fin d'histoire auto (lignes seules) */
      st.end = true;
      enterScene(sf.fin);                  /* dialogue ouvert : la suite passe par endSliceRun */
      P.dlg = true;
    }
  }
  st.rwT = 0;
}
function sliceNext() {                     /* miroir de afterQ (L239-245) : vote → reward → gate → closeStep */
  const sc = scene();
  if (sc.vote && !P.voteDone) { P.voteDone = true; P.phase = "vote"; P.voteT = 0; try { AU.sfx("vote"); } catch (e) {} try { AU.setTrack("vote"); } catch (e) {}
    /* LOT C M3 : cohérence FX récompense/verrou carte↔play */
    try { if (typeof fxBurst === "function") fxBurst(160, 79, 16, 0.5, true); } catch (e) {}
    return; 
  }
  if (sc.reward) { P.phase = "reward"; P.items.push(sc.reward.id); try { AU.sfx("reward"); } catch (e) {} CP.story.rwT = 0; 
    /* LOT C M3 */
    try { if (typeof fxPop === "function") fxPop(); } catch (e) {}
    return; 
  }
  if (sc.gate) { P.phase = "gate"; try { AU.sfx("gatepass"); } catch (e) {} 
    /* LOT C M3 */
    try { if (typeof shake === "function") shake(2, 200); if (typeof fxPop === "function") fxPop(); } catch (e) {}
    return; 
  }   /* sfx du passage à l'ouverture (idem play) */
  closeStep();
}
function afterRewardSlice() {              /* miroir de afterReward (L246-250) : verrou si scène.gate, sinon fin step */
  const sc = scene();
  if (sc.gate) { P.phase = "gate"; try { AU.sfx("gatepass"); } catch (e) {} 
    /* LOT C M3 */
    try { if (typeof shake === "function") shake(2, 200); if (typeof fxPop === "function") fxPop(); } catch (e) {}
  }
  else { try { if (typeof AU !== "undefined" && AU.sfx) AU.sfx("reward_confirm"); } catch (e) {} 
    /* LOT C M3 */
    try { if (typeof fxPop === "function") fxPop(); } catch (e) {}
    closeStep(); 
  }
}
function confirmGate() {                   /* miroir d'afterGate (L251-258) : consomme si présent, ferme toujours */
  const sc = scene();
  if (sc.gate) {
    const k = P.items.indexOf(sc.gate.item);
    if (k >= 0) { P.items.splice(k, 1); try { AU.sfx("item_use"); } catch (e) {} }   /* LOT audio : le verrou « passe » déjà à l'ouverture ; ici = l'item qui s'use */
    else try { AU.sfx("gatefail"); } catch (e) {}                              /* défensif — prouvé inatteignable vu l'ordre des données */
    /* LOT C M3 */
    try { if (typeof fxPop === "function") fxPop(); } catch (e) {}
  }
  closeStep();
}
function carteEnter(p) {                   /* Entrée/clic en carte : dialogue, ou ouverture au contact (story seule — S8) */
  if (!P || !CP.story) return;             /* défensif : la carte ne s'atteint plus que par une story (S7 « mode C » supprimé) */
  if (P.dlg) {
    if (P.phase === "q" && P.q.answered === -1 && p != null) {   /* clic sur un choix → réponse */
      const i = qAt(p); if (i >= 0) choose(i);
      return;
    }
    sliceAdvance();                        /* lignes / q erronée : avance-relance ; vote / reward / gate : valide */
    return;
  }
  if (!inContact()) return;                /* hors contact, ou fin déjà jouée : rien à faire */
  openStep();
}
function sliceAdvance() {                  /* progression du dialogue story par phase — miroir exact de advance (L296-318) */
  const sc = scene();
  if (!P.dlg || !sc) return;
  if (P.phase === "lines") {
    if (P.li < sc.lines.length - 1) { P.li++; try { AU.sfx("click"); } catch (e) {} }
    else if (sc.q) showQ();                /* réutilisé tel quel (aucune garde de mode) */
    else if (CP.story && CP.story.end) endSliceRun();   /* scène finale (lignes seules) → run clos, retour pick/synth */
    else sliceNext();                      /* step sans question (défensif) : chaîne reward/gate/fermeture */
  } else if (P.phase === "q" && P.q.wrong) {
    /* mauvaise réponse : on relance la question (idem play, aucune pénalité — ordres conservés,
       assoc/tri : paires et placements justes conservés) */
    relaunchQ();
    try { if (typeof AU !== "undefined" && AU.sfx) AU.sfx("ui_retry"); } catch (e) { try { AU.sfx("click"); } catch (e2) {} }
  } else if (P.phase === "vote") {
    if (P.voteT > 0.9) { try { AU.setTrack("jour"); } catch (e) {} sliceNext(); }   /* LOT audio : le moment du vote est passé */
  } else if (P.phase === "reward") afterRewardSlice();   /* Entrée valide la récompense → gate si présent, sinon fin step */
  else if (P.phase === "gate") confirmGate();            /* Entrée/Échap confirment : consommation + fermeture */
}
function endSliceRun() {                   /* fin d'histoire : run clos (endRun idempotente), retour pick/synth */
  P.dlg = false; qHover = -1;
  endRun();                                /* citoyen → mode "synth" ; autres → "pick" ; marque store.done/best */
  CP = null; CKEYS.clear();                /* cleanup APRÈS endRun (celle-ci lit P) */
  _uiSync();                               /* T1 : tactile — commandes masquées (histoire terminée) */
}
function sliceFrame(dt) {                  /* timers dialogue : vote, bonne réponse → suite, auto-close reward ≥1.8 s */
  const st = CP.story, sc = scene();
  if (!P.dlg || !sc) return;
  if (P.phase === "vote") {                /* miroir du timer play (frame L927-931) : animation puis auto-sliceNext */
    P.voteT += dt;
    if (P.voteT > 2.1) { try { AU.setTrack("jour"); } catch (e) {} sliceNext(); }   /* LOT audio : le moment du vote est passé */
    return;
  }
  if (P.phase === "q" && P.q.answered !== -1 && !P.q.wrong && tGlobal - P.okT > 0.55) {
    /* bonne réponse : progression auto après 0,55 s (Entrée inactive pendant l'attente — idem play S6) */
    sliceNext();                           /* vote ? reward (+grant) ? gate ? closeStep */
    return;
  }
  if (P.phase === "reward") { st.rwT += dt; if (st.rwT >= 1.8) afterRewardSlice(); }   /* auto-close — idem S6 */
}

/* ---------- Atmosphère animée (au-dessus du décor) ---------- */
const AMB_STARS = (function () {
  const a = [];
  /* bande y 4–45 : reste dans le ciel de tous les décors (le plus bas = pnyx, 50 px) */
  for (let i = 0; i < 34; i++) a.push([(i * 97 + 13) % 320, 4 + ((i * 53 + 7) % 42), i % 3]);
  return a;
})();
function drawSkyGlow() {
  for (let i = 0; i < AMB_STARS.length; i++) {
    const s = AMB_STARS[i];
    const tw = 0.32 + 0.58 * Math.abs(Math.sin(tGlobal * 1.5 + i * 0.9));
    const sz = s[2] === 0 ? 2 : 1;
    if (i % 6 === 0) {
      X.fillStyle = "rgba(255,233,168," + (Math.round(tw * 100) / 100) + ")";
    } else {
      X.fillStyle = "rgba(220,236,255," + (Math.round(tw * 0.85 * 100) / 100) + ")";
    }
    X.fillRect(s[0], s[1], sz, sz);
  }
}
let _titleGlow = null;
function drawTitleGlow() {
  if (!_titleGlow && typeof X.createRadialGradient === "function") {
    _titleGlow = X.createRadialGradient(W / 2, 40, 3, W / 2, 40, 82);
    _titleGlow.addColorStop(0, "rgba(255,209,120,0.40)");
    _titleGlow.addColorStop(1, "rgba(255,209,120,0)");
  }
  if (_titleGlow) { X.fillStyle = _titleGlow; X.fillRect(0, 0, W, 92); }
}

/* ---------- dessin : menu ---------- */
function drawMenu() {
  /* l'écran d'accueil garde son ciel de nuit (peintre dédié BGFN.accueil) */
  if (BGFN._cache) X.drawImage(BGFN._cache.accueil, 0, 0); else BGFN.accueil(X);
  drawSkyGlow();
  drawTitleGlow();
  /* traînées lumineuses dans le ciel de nuit (l'étoile-compas or a été retirée : 2e « lune ») */
  X.fillStyle = "rgba(207,232,255,0.7)";
  const c1 = Math.floor((tGlobal * 7) % 420) - 60;
  X.fillRect(c1, 24, 26, 6); X.fillRect(c1 + 6, 19, 14, 5);
  const c2 = Math.floor((tGlobal * 4.5 + 200) % 420) - 60;
  X.fillRect(c2, 40, 22, 5); X.fillRect(c2 + 5, 36, 12, 4);
  const walkers = [["citoyen", 13, 0], ["femme", 22, 120], ["metec", 17, 240]];
  for (const [s, sp, off] of walkers) {
    const x = Math.floor(((tGlobal * sp + off) % 380) - 20);
    /* S4 : sprite 24 × 36 en taille native (ligne de sol ~y166), frames marche w* dérivées de la position */
    drawSprite(X, s, x, 130, true, "w" + (Math.floor((x + 20) / 3) % 4));
  }
  ptext("ATHÈNES", W / 2 + 2, 28 + 2, "#0a0812", 3, "center", true);
  ptext("ATHÈNES", W / 2, 28, "#ffe9a8", 3, "center", true);
  ptext("Une première expérience de démocratie", W / 2 + 1, 55, "#0a0812", 1, "center", true);
  ptext("Une première expérience de démocratie", W / 2, 54, "#f3e6c4", 1, "center", true);
  ptext("Un jeu de Monsieur Fortin-Campion", W / 2, 64, "#ffe9a8", 1, "center");
  if (Math.floor(tGlobal * 2) % 2 === 0)
    ptext("▶ Clique ou appuie sur ENTRÉE", W / 2 + 1, 169 + 1, "#2a1c0a", 1, "center", true);
  if (Math.floor(tGlobal * 2) % 2 === 0)
    ptext("▶ Clique ou appuie sur ENTRÉE", W / 2, 169, "#ffe9a8", 1, "center", true);
  /* M5-S8 : bouton « Effacer les scores » coin bas-gauche — clic à deux temps, pas de raccourci clavier */
  const RB = resetRect();
  const armed = resetArmedAt >= 0 && tGlobal - resetArmedAt < RESET_WINDOW;
  box(RB.x, RB.y, RB.w, RB.h, armed ? "#5a2030" : "#141b36", armed ? "#ff9d8a" : "#4a5578");
  const rlbl = armed ? "CONFIRMER — clic" : "Effacer les scores";
  ptext(rlbl, RB.x + RB.w / 2 + 1, RB.y + 4 + 1, "#08040a", 1, "center", true);   /* S10 : h=12 → texte 5×7 à y+4 */
  ptext(rlbl, RB.x + RB.w / 2, RB.y + 4, armed ? "#ffb3a0" : "#d8c9a0", 1, "center");
  drawToast();   /* S8 : confirmation « Scores réinitialisés » (~2 s) */
  /* marqueur de version (bascule d'entrée M1 : index.html = v2, monolithe archivé) */
  ptext("v2", W - 4, 4, "#b9ad92", 1, "right");
}

/* ---------- M5-S8 : reset des scores (bouton menu) + toast de confirmation ---------- */
function resetRect() {                     /* S10 : plus petit (h 18→12) et au-dessus de l'invitation clignotante — hit-test stable (rendu + clic) */
  return { x: 4, y: H - 28, w: 108, h: 12 };
}
function inResetRect(p) {                  /* le point est-il dans le bouton ? (exclu de l'avancement menu→pick) */
  const r = resetRect();
  return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
}
function resetClick() {                    /* clic à deux temps : 1er arme ~4 s, expiration ré-arme (ne confirme pas) */
  if (resetArmedAt < 0 || tGlobal - resetArmedAt >= RESET_WINDOW) {   /* inactif ou fenêtre écoulée → armer */
    resetArmedAt = tGlobal;
    AU.sfx("click");
    return;
  }
  store.best = {}; store.done = []; save();   /* périmètre total : scores + coches « ✓ terminé » */
  toastMsg = "Scores réinitialisés"; toastUntil = tGlobal + 2;       /* confirmation bas d'écran (~2 s) */
  resetArmedAt = -1;
  AU.sfx("ui_back");                          /* LOT audio : ce n'est pas un passage de verrou */
}
function drawToast() {                     /* toast bas d'écran (menu/synth pendant son échéance) — aligné à droite (ne masque pas le bouton reset, bas-gauche) */
  if (!toastMsg || tGlobal >= toastUntil) return;
  const w = Math.max(120, toastMsg.length * 6 + 16);
  const tx = W - 4 - w;                    /* LOT POLISH P2 : ancrage droit */
  X.fillStyle = "rgba(10,8,18,0.85)"; X.fillRect(tx, H - 34, w, 18);
  ptext(toastMsg, tx + 9, H - 26 + 1, "#0a0812", 1, "left", true);
  ptext(toastMsg, tx + 8, H - 26, "#ffe9a8", 1, "left");
}

/* ---------- dessin : choix du destin ---------- */
const PICK_NAMES = ["Damo", "Lysias", "Aglais", "Théo"];
const PICK_NUM = ["1", "2", "3", "4"];     /* LOT POLISH P2 : badges numériques (constante, zéro alloca) */
const PICK_ROLES = ["esclave", "métèque", "femme de citoyen", "citoyen"];
const PICK_COL = [
  ["#33406a", "#41608f"],
  ["#2c5a6a", "#3f8a99"],
  ["#4a3468", "#6a4a92"],
  ["#7a5410", "#b8791e"]
];
function drawPick() {
  X.fillStyle = "#0e1430"; X.fillRect(0, 0, W, H);
  X.fillStyle = "#1b2547";
  if (BGFN._cache) X.drawImage(BGFN._cache._pick, 0, 0);
  else for (let y = 2; y < H; y += 8)
    for (let x = ((y / 8) % 2 === 0 ? 0 : 8); x < W; x += 16) X.fillRect(x, y, 7, 1);
  box(0, 0, W, 28, "#1a2344", "#08101f");
  ptext("CHOISIS TON DESTIN", W / 2, 6, "#ffe9a8", 2, "center", true);
  ptext("Vivre une journée à Athènes, au 5e s. av. J.-C.", W / 2, 22, "#cdd8e6", 1, "center");
  for (let i = 0; i < 4; i++) {
    const x = 10 + i * 77, y = 34;
    const hot = i === pickHover;
    const col = PICK_COL[i];
    /* LOT POLISH P1 : cascade (pop) en vague — toutes les cartes rendues dès la 1re frame
       (zéro alloca par frame ; les cartes en attente attendent à 0,5 avant de « sauter » à 1).
       La plaque box() est DANS le transform : c'est toute la carte qui pop (pas seulement le contenu). */
    const _ce = (tGlobal - FX.pop.t0) - i * 0.04; let _sc = 1;
    if (FX.pop.on && _ce < FX.pop.dur * 0.5) _sc = 0.5;
    if (_sc !== 1) { X.save(); X.imageSmoothingEnabled = false; X.translate(x + 35, y + 50); X.scale(_sc, _sc); X.translate(-(x + 35), -(y + 50)); }
    box(x, y, 71, 100, hot ? col[1] : col[0], hot ? "#ffe9a8" : "#08101f");
    /* LOT POLISH P2 : badge numérique en haut à droite (rappel des touches 1–4) */
    X.fillStyle = "#08101f"; X.fillRect(x + 55, y + 4, 12, 12);
    ptext(PICK_NUM[i], x + 61, y + 7, hot ? "#ffe9a8" : "#cdd8e6", 1, "center");
    /* S4 : sprite 24 × 36 en taille native (plus d'×2) — centré dans la carte */
    X.save(); X.translate(x + 23, y + 6);
    drawSprite(X, RUNS[i].sprite, 0, 0); X.restore();
    ptext(PICK_NAMES[i], x + 35, y + 48, "#ffe9a8", 1, "center", true);
    const rl = pwrap(PICK_ROLES[i], 61, 1);
    for (let k = 0; k < Math.min(2, rl.length); k++)
      ptext(rl[k], x + 35, y + 58 + k * 8, "#e6d9b8", 1, "center");
    let ty = y + 76;
    if (store.done.includes(RUNS[i].id)) { ptext("✓ terminé", x + 35, ty, "#9ad29a", 1, "center"); ty += 9; }
    if (store.best[RUNS[i].id] || store.done.includes(RUNS[i].id))
      ptext("score " + (store.best[RUNS[i].id] || 0) + "/" + qCount(RUNS[i]), x + 35, ty, "#d8c9a0", 1, "center");
    if (hot) ptext("▶", x + 4, y + 4, "#ffe9a8", 1, "left", true);
    if (_sc !== 1) X.restore();
  }
  ptext("Clique, ou touche 1–4. Échap : menu.", W / 2, 148, "#cdd8e6", 1, "center");
}

/* ---------- M5-S8 / S11 : mode « carte » — une zone = un écran unique 320×180 (plus de caméra) ----------
   Les 8 zones (ZONES, ouest→est) sont des pièces de ville ; la sortie se fait par flou aux
   bords (E ou clic sur la bande) → carte d'Athènes cliquable (hub) → voyage vers n'importe
   quelle zone. Le sol y=148 est commun ; les plats one-way n'existent que dans la zone
   carrière (index 0). La carte ne s'atteint plus que par une story (S7 « mode libre touche C »
   supprimé en S8). */
function startCarte(spr, from, zi) {      /* S8 : zi = index ZONES d'entrée ; spawn à CARRIERE.spawnX */
  const z = Math.max(0, Math.min(ZONES.length - 1, zi | 0));
  CP = { spr: spr || RUNS[3].sprite, zi: z, x: CARRIERE.spawnX, y: CARRIERE.solY - CPSH,
         vx: 0, vy: 0, onGround: true, face: 1, animT: 0, from: from || "menu" };
  CKEYS.clear();
  mode = "carte";
  try { AU.sfx("click"); } catch (e) {}
  try { AU.setTrack("menu"); } catch (e) {}
  try { if (typeof AU !== "undefined" && AU.setAmbient && typeof ZONES !== "undefined" && ZONES[z]) AU.setAmbient(ZONES[z].key); } catch (e) {}   /* LOT audio : ZONES a .key (pas .bg) -> la nappe partait en null */
  _uiSync();                               /* T1 : tactile — commandes affichées (entrée en carte) */
}

/* ---------- S11 : sortie de zone (flou) + carte d'Athènes cliquable (hub) ----------
   Plus de portes linéaires ouest→est : au bord d'écran (E ou clic sur la bande), un flou
   ~0,6 s mène à la carte (mode "carte_ville") ; depuis la carte, un clic ou Entrée voyage
   vers n'importe quelle zone. Échap en carte_ville = annulation (retour en zone keepPos). */
function canExit() {                      /* sortie praticable ? (pas de transition en cours, dialogue fermé) */
  if (!CP || TR) return false;
  if (P && P.dlg) return false;           /* dialogue ouvert : la sortie attend la fermeture */
  return true;
}
function exitInReach() {                  /* le joueur est au trigger de sortie (x≤34 / x≥254) ? */
  if (!canExit()) return false;
  return CP.x <= 34 || CP.x >= W - 66;    /* W-66 = 254 px */
}
function startExitToMap() {               /* ouvre le flou vers la carte d'Athènes (input verrouillé pendant) */
  if (!canExit()) return false;
  TR = { kind: "to_map", zi: CP.zi, t: 0 };
  CKEYS.clear();
  try { AU.sfx("door_move"); } catch (e) { try { AU.sfx("click"); } catch (e2) {} }
  return true;
}
function clickExit(p) {                   /* clic sur une bande de sortie ? (marge de clic ~2 px) */
  if (!canExit()) return false;
  return p.x <= 36 || p.x >= W - 36;
}
function villeAt(p) {                     /* index de la zone dont le rectangle contient p (carte) ; -1 sinon */
  for (let i = 0; i < VILLE.length; i++) {
    const v = VILLE[i];
    if (p.x >= v.x && p.x <= v.x + v.w && p.y >= v.y && p.y <= v.y + v.h) return i;
    /* LOT POLISH P2 : la plaque de libellé est aussi cliquable (pnyx : largeur spéciale 40) */
    const lw = ZONES[i].key === "pnyx" ? 40 : ptw(ZONES[i].n) + 6;
    const lx = Math.round(v.x + v.w / 2 - lw / 2);
    if (p.x >= lx && p.x <= lx + lw && p.y >= v.y + 4 && p.y <= v.y + 14) return i;
  }
  return -1;
}
function mapSel(dir) {                    /* sélection clavier Q/D en carte, boucle circulaire 0..7 */
  CMAP.sel = (CMAP.sel + dir + ZONES.length) % ZONES.length;
  try { AU.sfx("hover"); } catch (e) {}
}
function mapTravel(zi) {                  /* clic/Entrée en carte : voyage vers la zone zi (no-op si déjà là) */
  const z = Math.max(0, Math.min(ZONES.length - 1, zi | 0));
  if (z === CP.zi) { try { AU.sfx("click"); } catch (e) {} return; }
  TR = { kind: "to_zone", zi: z, t: 0 };
  CMAP.sel = z;
  CKEYS.clear();
  try { AU.sfx("door_move"); } catch (e) { try { AU.sfx("click"); } catch (e2) {} }
}
function mapCancel() {                    /* Échap en carte_ville : annulation → retour en zone (keepPos) */
  TR = { kind: "to_zone", zi: CP.zi, t: 0, keepPos: true };
  try { AU.sfx("click"); } catch (e) {}
}
function trFrame(dt) {                    /* flou monte ~TR_DUR/2 s → bascule à mi-temps → redescend ; total TR_DUR s */
  if (!TR) return;
  TR.t += dt / TR_DUR;
  if (TR.t >= 0.5 && !TR.go) {            /* flou plein : la bascule s'effectue */
    TR.go = true;
    if (TR.kind === "to_map") {           /* zone → carte d'Athènes (joueur gelé sur la carte) */
      CMAP.zi = TR.zi; CMAP.sel = TR.zi;
      mode = "carte_ville";
    } else {                              /* carte → zone TR.zi */
      CP.zi = TR.zi;
      if (!TR.keepPos) {                  /* arrivée : spawn d'entrée (l'annulation keepPos conserve tout) */
        CP.x = CARRIERE.spawnX;
        CP.y = CARRIERE.solY - CPSH;
        CP.vx = 0; CP.vy = 0; CP.onGround = true; CP.animT = 0;
      }
      /* ambiance dynamique par zone (toujours appelée — inoffensive en keepPos, même zone) */
      try {
        if (typeof AU !== "undefined" && AU.setAmbient && typeof ZONES !== "undefined" && ZONES[CP.zi]) {
          AU.setAmbient(ZONES[CP.zi].key);   /* LOT audio : ZONES a .key (pas .bg) -> la nappe partait en null */
        }
      } catch (e) {}
      mode = "carte";
    }
    _uiSync();                            /* T1 : tactile — visibilité selon le nouveau mode */
  }
  if (TR.t >= 1) { TR = null; CKEYS.clear(); _uiSync(); }   /* transition terminée : touches relâchées */
}

/* Gravité + marche (hold) ; bornes de l'écran [8..288] ; plats one-way zone carrière uniquement. */
function carteUpdate(dt) {
  let dir = 0;
  if (CKEYS.has("d") || CKEYS.has("D") || CKEYS.has("ArrowRight")) dir = 1;
  else if (CKEYS.has("q") || CKEYS.has("Q") || CKEYS.has("a") || CKEYS.has("A") || CKEYS.has("ArrowLeft")) dir = -1;
  CP.vx = dir * CSPEED;
  if (dir !== 0) { CP.face = dir; CP.animT += dt; } else CP.animT = 0;

  CP.vy += CGRAV * dt;
  const prevBottom = CP.y + CPSH;
  CP.x += CP.vx * dt;
  CP.y += CP.vy * dt;

  /* bornes de l'écran (marge 8 px) — la zone remplace le monde horizontal S7 */
  if (CP.x < 8) CP.x = 8;
  if (CP.x > W - CPW - 8) CP.x = W - CPW - 8;

  const bottom = CP.y + CPSH;
  let groundY = null;
  /* sol commun à toutes les zones */
  if (bottom >= CARRIERE.solY) groundY = CARRIERE.solY;
  /* plateformes one-way : atterrissage en descente depuis au-dessus — zone carrière uniquement */
  if (CP.zi === 0 && CP.vy >= 0) for (let i = 0; i < CARRIERE.plats.length; i++) {
    const p = CARRIERE.plats[i];
    if (prevBottom <= p.y + 1 && bottom >= p.y && CP.x + CPW > p.x && CP.x < p.x + p.w) {
      if (groundY === null || p.y < groundY) groundY = p.y;
    }
  }
  if (groundY !== null) { CP.y = groundY - CPSH; CP.vy = 0; CP.onGround = true; }
  else CP.onGround = false;
}

/* ---------- T1 mobile : sémantiques partagées clavier/tactile en carte ----------
   Les boutons tactiles (js/mobile.js) et le clavier appellent les MÊMES fonctions :
   un seul comportement, zéro divergence. Dégradé gracieux si l'appelant est absent. */
function carteJump() {                       /* Z/W/↑ : impulsion de saut si au sol — inactif hors carte / pendant transition */
  if (!CP || mode !== "carte" || TR) return;
  if (CP.onGround) { CP.vy = CJUMP; CP.onGround = false; }
}
function carteAction() {                     /* E : PNJ d'abord → step au contact, sinon sortie de zone, sinon accusé */
  if (!CP || mode !== "carte" || TR) return;
  const sStory0 = CP.story;
  if (!(sStory0 && P) || P.dlg) carteEnter(null);       /* dialogue ouvert ou carte sans story : avance comme Entrée (lignes / récompense / verrou) */
  else if (inContact()) openStep();                     /* S9 : PNJ d'abord — la step courante au contact s'ouvre (jamais un PNJ non ciblé) */
  else if (exitInReach()) startExitToMap();             /* hors contact : sortie de zone au trigger de bord → carte d'Athènes */
  else { try { AU.sfx("click"); } catch (e) {} }         /* ni PNJ ni sortie : simple accusé d'action */
}
function carteEsc() {                        /* Échap : carte_ville → annulation ; dialogue ouvert → valider (reward/gate) ou fermer ; sinon retour vers from */
  if (!CP || (mode !== "carte" && mode !== "carte_ville")) return;
  if (TR) return;                             /* S11 : transition flou en cours — inactif pendant le passage */
  if (mode === "carte_ville") { mapCancel(); return; }  /* S11 : la carte d'Athènes s'annule → retour en zone (keepPos) */
  if (CP.story && P && P.dlg && !CP.story.end) {        /* M4-S7 : dialogue ouvert — Échap valide récompense/verrou, sinon ferme */
    if (P.phase === "reward") { afterRewardSlice(); qHover = -1; return; }     /* valider = confirmer (semantique S6 conservée) */
    else if (P.phase === "gate") { confirmGate(); qHover = -1; return; }       /* confirmer : consommation + fermeture — pas de ré-attribution au rejeu */
    else { try { AU.sfx("ui_back"); } catch (e) {} P.dlg = false; }            /* lignes/q/vote : fermeture sans crédit, reprise au contact */
    qHover = -1; return;
  }
  try { AU.sfx("click"); } catch (e) {}
  try { AU.setAmbient(null); } catch (e) {}   /* LOT audio : sortie de la story -> plus de zone */
  const f = CP.from || "menu"; CP = null; CKEYS.clear(); mode = f; try { AU.setTrack("menu"); } catch (e) {}
  _uiSync();                                 /* T1 : tactile — commandes masquées (carte libérée) */
}

/* T1 mobile : point de synchro pour la couche tactile (js/mobile.js s'abonne via uiOnMode ; no-op sinon). */
function _uiSync() { try { if (typeof uiOnMode === "function") uiOnMode(mode, !!CP); } catch (e) {} }

/* S11 : bande de sortie en bord d'écran (les DEUX bords, toutes zones) + halo doré au
   trigger. La bande est un BROUILLARD semi-transparent : trois voiles de densité
   décroissante (arête d'écran → intérieur de zone), la scène reste visible derrière et
   l'arête se lit comme une brume qui se dissout, plus qu'un mur. */
function drawExitBand(side) {
  const bw = 10, ax = (side === -1) ? 0 : W - bw;
  const topY = 26, h = CARRIERE.solY - topY;
  const voiles = (side === -1) ? [[ax, 4], [ax + 4, 4], [ax + 8, 2]]
                               : [[ax + 6, 4], [ax + 2, 4], [ax, 2]];
  for (let i = 0; i < 3; i++) {            /* brume dense sur l'arête, diluée vers l'intérieur */
    X.fillStyle = "rgba(228,224,208," + [0.55, 0.34, 0.16][i] + ")";
    X.fillRect(voiles[i][0], topY, voiles[i][1], h);
  }
  if (exitInReach()) {                     /* halo pulsé : la sortie appelle */
    const gl = 0.30 + 0.25 * Math.abs(Math.sin(tGlobal * 5.5));
    X.fillStyle = "rgba(242,193,78," + (Math.round(gl * 100) / 100) + ")";
    X.fillRect(ax, topY, bw, h);
    if (Math.floor(tGlobal * 2.5) % 2 === 0) {        /* indice clignotant, posé juste à l'intérieur du bord */
      /* LOT POLISH P0 : plaque d'encre sous l'indice (lisibilité sur les décors clairs) */
      const ew = ptw("carte") + 4;
      X.fillStyle = "rgba(8,6,14,0.60)";
      if (side === -1) { X.fillRect(10, CARRIERE.solY - 22, ew, 20);
                         ptext("e", 12, CARRIERE.solY - 20, "#ffe9a8", 1, "left", true);
                         ptext("carte", 12, CARRIERE.solY - 12, "#ffe9a8", 1, "left"); }
      else { X.fillRect(W - 10 - ew, CARRIERE.solY - 22, ew, 20);
             ptext("e", W - 12, CARRIERE.solY - 20, "#ffe9a8", 1, "right", true);
             ptext("carte", W - 12, CARRIERE.solY - 12, "#ffe9a8", 1, "right"); }
    }
  } else {                                  /* hors trigger : bande discrète */
    X.fillStyle = "rgba(242,193,78,0.10)";
    X.fillRect(ax, topY, bw, h);
    /* LOT POLISH P1 : arête d'écran lisible même hors trigger (1 px doré) */
    X.fillStyle = "rgba(242,193,78,0.45)";
    X.fillRect(side === -1 ? 0 : W - 1, topY, 1, h);
  }
}

/* S11 : flou de transition — copie ÷4 du back-buffer (80×45) ré-étirée à l'écran + voile sombre.
   b = sin(π·t) : 0 aux bornes, 1 à mi-temps (là où s'effectue la bascule). Headless-safe. */
function drawTR() {
  try {
    const b = Math.sin(Math.PI * Math.min(1, TR.t));
    BX.clearRect(0, 0, BLUR.width, BLUR.height);
    BX.imageSmoothingEnabled = true;
    BX.drawImage(BUF, 0, 0, BLUR.width, BLUR.height);
    X.save();
    X.globalAlpha = b;
    X.imageSmoothingEnabled = true;
    X.drawImage(BLUR, 0, 0, W, H);
    X.restore();
    X.fillStyle = "rgba(8,6,14," + (0.55 * b).toFixed(3) + ")";
    X.fillRect(0, 0, W, H);
  } catch (e) {}
}

/* S11 : carte d'Athènes (hub) — fond = l'image réelle assets/carte-athenes.png « tel quel »
   (S11-B), repli sur le peintre BGFN.ville (headless / image absente), puis rectangles
   cliquables (VILLE) posés sur les lieux géographiques, sélection clavier (Q/D), zone
   courante marquée. Le joueur est gelé. */
function drawVilleBase() {                         /* fond du hub, isolé pour le plateau des questions « carte » */
  if (MAPIMG && MAPIMG.complete && MAPIMG.naturalWidth > 0) {
    /* image réelle en contain-fit (pas de déformation). Audit §3 (lisibilité) :
       - désaturation légère + 3 % de luminosité sur la carte elle-même pour que les
         libellés et les contours (dessinés ensuite, non filtrés) ressortent ;
       - voile d'encre un peu plus dense (0,10 → 0,15) pour asseoir les plaques.
       Le filtre est optionnel : les contextes sans `filter` (mocks headless) le voient
       comme une propriété inerte, et on le remet à "none" juste après le blit. */
    if ("filter" in X) X.filter = "saturate(0.85) brightness(1.03)";
    X.imageSmoothingEnabled = true;
    X.drawImage(MAPIMG, MAPFIT.ox, MAPFIT.oy, MAPFIT.w, MAPFIT.h);
    if ("filter" in X) X.filter = "none";
    X.imageSmoothingEnabled = false;
    X.fillStyle = "rgba(8,6,14,0.15)";
    X.fillRect(0, 0, W, H);
  } else {
    const bg = (BGFN._cache && BGFN._cache.ville) || null;
    if (bg) X.drawImage(bg, 0, 0);
    else { X.fillStyle = "#e2d5b8"; X.fillRect(0, 0, W, H); }   /* repli headless : parchemin clair */
  }
  /* heure de la journée sur le hub : teinte seule (la carte n'a pas de ciel). Posée
     sous le titre et les libellés pour que l'interface reste à pleine lisibilité. */
  try { dessineVoileTOD(X, "ville", todT); } catch (e) {}
}
function drawVille() {
  drawVilleBase();
  /* titre : ombre d'encre 1 px (la carte est claire de jour), or de la charte conservé */
  ptext("ATHÈNES — choisis une zone", W / 2 + 1, 2, "#2a1c0a", 1, "center", true);
  ptext("ATHÈNES — choisis une zone", W / 2, 1, "#f2c14e", 1, "center", true);
  for (let i = 0; i < VILLE.length; i++) {
    const v = VILLE[i];
    const cur = (i === CMAP.zi);
    const sel = (i === CMAP.sel);
    const hov = (i === CMAP.hover);
    X.fillStyle = sel ? "rgba(242,193,78,0.30)" : hov ? "rgba(255,233,168,0.14)" : "rgba(10,8,20,0.35)";
    X.fillRect(v.x, v.y, v.w, v.h);
    /* contour 1 px (4 fillRect — pas de stroke). Audit §3 : le contour bleu-gris clair
       `rgba(205,216,230,0.35)` disparaissait sur la carte de jour. Place à une encre
       sombre semi-transparente : la zone cliquable se lit, l'or reste réservé à la
       sélection et au survol. */
    X.fillStyle = sel ? "#ffe9a8" : hov ? "#ffe9a8" : "rgba(24,16,8,0.62)";
    X.fillRect(v.x, v.y, v.w, 1); X.fillRect(v.x, v.y + v.h - 1, v.w, 1);
    X.fillRect(v.x, v.y, 1, v.h); X.fillRect(v.x + v.w - 1, v.y, 1, v.h);
    /* plaque de libellé : boîte d'encre translucide + filet 1 px + texte or/crème.
       Sans elle, le nom de zone se perdait dans les noms imprimés de la carte
       (même corps, même valeur) — audit §3. */
    const lab = ZONES[i].n;
    /* LOT POLISH P2 : pnyx = plaque opaque pleine largeur 40 (le nom imprimé de la carte
       affleure derrière la plaque translucide ; même largeur que le hit-test de villeAt) */
    const pny = ZONES[i].key === "pnyx";
    const lw = pny ? 40 : ptw(lab) + 6;
    const lx = Math.round(v.x + v.w / 2 - lw / 2);
    const ly = v.y + 4;
    X.fillStyle = sel ? "rgba(70,46,8,0.80)" : pny ? "#0c0a12" : "rgba(12,10,18,0.62)";
    X.fillRect(lx, ly, lw, 10);
    X.fillStyle = sel ? "rgba(255,233,168,0.85)" : "rgba(20,14,6,0.85)";   /* filet d'encre */
    X.fillRect(lx, ly, lw, 1); X.fillRect(lx, ly + 9, lw, 1);
    X.fillRect(lx, ly, 1, 10); X.fillRect(lx + lw - 1, ly, 1, 10);
    ptext(lab, v.x + v.w / 2, ly + 2, sel ? "#ffe9a8" : cur ? "#b6e6b0" : "#efe3c4", 1, "center", sel || cur);
    if (cur) { X.fillStyle = "#9ad29a"; X.fillRect(v.x + 2, v.y + 2, 3, 3); }   /* point zone courante */
    if (v.label) {
      const lx2 = (v.la === "left") ? v.x + 2 : (v.la === "right") ? v.x + v.w - 2 : v.x + v.w / 2;
      const la = (v.la === "left") ? "left" : (v.la === "right") ? "right" : "center";
      ptext(v.label, lx2, v.y + v.h - 7, "#c8b890", 1, la);
    }
  }
  if (CP.story && P) {
    const ob = objectif();
    if (ob) {
      /* objectif : même plaque d'encre que les libellés (il tombait sur la mer claire) */
      const ot = "Objectif : " + ob.txt;
      X.fillStyle = "rgba(10,12,18,0.62)";
      X.fillRect(1, H - 18, ptw(ot) + 6, 10);
      X.fillStyle = "rgba(20,14,6,0.85)";
      X.fillRect(1, H - 18, ptw(ot) + 6, 1); X.fillRect(1, H - 9, ptw(ot) + 6, 1);
      X.fillRect(1, H - 18, 1, 10); X.fillRect(ptw(ot) + 6, H - 18, 1, 10);
      ptext(ot, 3, H - 16, "#b6e6b0", 1, "left");
    }
  }
  ptext("q d : choisir - entrée : y aller - echap : retour", W / 2 + 1, H - 7, "#12221f", 1, "center");
  ptext("q d : choisir - entrée : y aller - echap : retour", W / 2, H - 8, "#7ec4bb", 1, "center");
}

/* Bande de marche (jour) : pavé chaud commun à toutes les zones, sauf quand la matière
   du sol local diffère franchement du pavé (prairies de l'acropole/pnyx, atelier couvert).
   Format : [base, liseré ensoleillé, moucheture 1, moucheture 2]. */
const SOL_JOUR = {
  acropole: ["#7c8f57", "#96a970", "#f2c14e", "#5f8a48"],   /* herbe de la colline */
  pnyx:     ["#6c7f47", "#879a5e", "#f2c14e", "#4f6b3c"],   /* herbe du premier plan */
  chemin:   ["#b8925a", "#cfae78", "#f2c14e", "#7f9a5c"],   /* terre battue de la route */
  atelier:  ["#332818", "#4a3a26", "#a8845a", "#8a6a44"]    /* sol de terre battue, à l'ombre */
};
const SOL_JOUR_DEFAUT = ["#b3a48a", "#cabda0", "#f2c14e", "#8a9c66"];

function drawCarte() {
  /* ---------- fond : peintre BGFN de la zone courante, affiché UNE FOIS en taille pleine ----------
     Les canvas 320×180 sont construits par js/donnees.js quand createElement existe ;
     sans cache (headless pur) : repli sur une roche claire de plein jour. */
  const bg = BGFN._cache ? (BGFN._cache[ZONES[CP.zi].key] || BGFN._cache.acropole) : null;
  if (bg) X.drawImage(bg, 0, 0);
  else {
    X.fillStyle = "#a8c8dc"; X.fillRect(0, 0, W, H);          /* repli : ciel de jour */
    X.fillStyle = "#b3a68c"; X.fillRect(0, 40, W, H - 40);    /* roche claire */
    X.fillStyle = "#c8c2ae";
    for (let i = 0; i < 3; i++) X.fillRect(0, 52 + i * 28, W, 3);
  }
  /* heure de la journée : ciel posé sur le décor, avant le sol et les acteurs
     (« ciel : plus d'étoiles » — le soleil n'est plus peint dans le fond) */
  try { dessineCielTOD(X, (ZONES[CP.zi] && ZONES[CP.zi].key) || "", todT); } catch (e) {}
  /* LOT C S1 : ambiances discrètes par zone, coupées si dialogue ouvert, au-dessus sol uniquement */
  try {
    if (!(P && P.dlg)) {
      const zkey = ZONES[CP.zi] ? ZONES[CP.zi].key : "";
      if (zkey === "carriere") {
        /* poussière montant */
        for (let i = 0; i < 10; i++) {
          const px = (i * 67 + Math.floor(tGlobal * 14)) % 320;
          const py = 110 + ((i * 23) % 28) - (tGlobal * 18 + i * 3) % 16;
          if (py < 146 && px >= 0 && px <= 318) {
            X.fillStyle = "rgba(185,173,146," + (0.12 + 0.08 * ((i % 3) === 0 ? 1 : 0.6)) + ")";
            X.fillRect(px, py, 1, 1);
          }
        }
      } else if (zkey === "chemin" || zkey === "rue") {
        /* feuille/poussière très légère */
        for (let i = 0; i < 8; i++) {
          const px = (i * 73 + Math.floor(tGlobal * 9)) % 320;
          const py = 100 + ((i * 19) % 24) - (tGlobal * 10 + i * 2) % 12;
          if (py < 146 && px >= 0 && px <= 318) {
            if (i % 3 === 0) {
              X.fillStyle = "rgba(122,160,58," + (0.14) + ")";
              X.fillRect(px, py, 1, 1);
            } else {
              X.fillStyle = "rgba(185,173,146," + (0.1) + ")";
              X.fillRect(px, py, 1, 1);
            }
          }
        }
      } else if (zkey === "agora" || zkey === "pnyx") {
        /* scintillement très discret */
        for (let i = 0; i < 6; i++) {
          const px = (i * 89 + 11) % 320;
          const py = 90 + ((i * 31) % 20);
          const tw = 0.1 + 0.12 * Math.abs(Math.sin(tGlobal * 2.2 + i * 1.3));
          if (py < 146) {
            X.fillStyle = "rgba(242,193,78," + (Math.round(tw * 100) / 100) + ")";
            X.fillRect(px, py, 1, 1);
          }
        }
      }
    }
  } catch (e) {}

  /* sol : bande continue 148 → 180 (commune à toutes les zones — au-dessus du fond)
     teinte pierre chaude de plein jour, liseré éclairé par le soleil de midi */
  const groundTop = CARRIERE.solY;
  const sol = SOL_JOUR[(ZONES[CP.zi] && ZONES[CP.zi].key) || ""] || SOL_JOUR_DEFAUT;
  X.fillStyle = sol[0]; X.fillRect(0, groundTop, W, H - groundTop);
  X.fillStyle = sol[1]; X.fillRect(0, groundTop, W, 2);

  /* mouchetures déterministes (or / teinte locale) dans la bande sol — limitées à l'écran (S8) */
  for (let i = 0; i < Math.ceil(W / 64); i++) {
    const sx = i * 64 + (i % 7) * 3;
    if (sx >= W) continue;
    X.fillStyle = (i % 5 === 0) ? sol[2] : sol[3];
    X.fillRect(sx, groundTop + 6 + ((i * 37) % 24), 2, 2);
  }

  /* plateformes one-way (devant le sol) — zone carrière uniquement : bois d'échafaudage */
  if (CP.zi === 0) for (let i = 0; i < CARRIERE.plats.length; i++) {
    const p = CARRIERE.plats[i];
    X.fillStyle = "#7a5a38"; X.fillRect(p.x, p.y, p.w, 6);
    X.fillStyle = "#9a7448"; X.fillRect(p.x, p.y, p.w, 2);
    /* points dorés sur la face (décor) */
    X.fillStyle = "rgba(242,193,78,0.5)";
    for (let d = 0; d < 3; d++) X.fillRect(p.x + 8 + d * Math.floor((p.w - 16) / 3), p.y + 4, 2, 1);
  }

  /* S11 : bandes de sortie aux DEUX bords d'écran (toutes zones — la carte est l'hub) */
  drawExitBand(-1);
  drawExitBand(1);

  /* S10 : acteurs de la zone — le joueur + PNJ stationnés (pré-calculés par zone, P0-2) */
  {
    const frP = (CP.animT > 0.1 && CP.vx !== 0) ? "w" + Math.floor(CP.animT * 7) % 4 : "i" + Math.floor(tGlobal * 1.5) % 2;
    const actors = [{ x: CP.x, y: CP.y, spr: CP.spr, flip: CP.face === -1, fr: frP, isPlayer: true }];
    if (CP.story && P && !CP.story.end) {
      buildActorsByZone();
      const npcList = ACTORS_BY_ZONE[CP.zi] || [];
      const frNpc = "i" + (Math.floor(tGlobal * 1.5) % 2);
      for (let i = 0; i < npcList.length; i++) {
        const n = npcList[i];
        actors.push({ x: n.x, y: n.y, spr: n.spr, flip: CP.x < n.x, fr: frNpc, isNpc: true });
      }
    }
    actors.sort(function(a, b) { return a.x - b.x; });
    /* LOT C S2 : micro-bob du PNJ qui parle (amplitude ≤1px, paramétrique) - rendu uniquement, pas hit-test */
    for (let i = 0; i < actors.length; i++) {
      const a = actors[i];
      let by = 0;
      try {
        if (P && P.dlg && a.isNpc) {
          const tg = (typeof sliceTarget === "function") ? sliceTarget() : null;
          if (tg && tg.zone === CP.zi && Math.abs((a.x) - tg.x) < 5) {
            by = Math.round(Math.sin(tGlobal * 4.2) * 0.8);
          }
        }
      } catch (e) {}
      drawSprite(X, a.spr, Math.round(a.x), Math.round(a.y + by), a.flip, a.fr);
    }
  }

  /* HUD S8 : nom de zone courante + objectif suivant (zone + direction + nb de portes) */
  try { dessineVoileTOD(X, (ZONES[CP.zi] && ZONES[CP.zi].key) || "", todT); } catch (e) {}
  /* LOT POLISH P0 : plaques d'encre sous le HUD (lisibilité sur tous les décors) */
  const znt = "zone " + ZONES[CP.zi].n;
  X.fillStyle = "rgba(8,6,14,0.60)"; X.fillRect(2, 2, ptw(znt) + 4, 10);
  ptext(znt, 4, 4, "#ffe9a8", 1, "left");
  let ot2;
  if (CP.story && P) {
    const ob = objectif();
    ot2 = ob ? "Objectif suivant : " + ob.txt : "Toutes les étapes sont faites.";
  } else {
    ot2 = "exploration libre — touche echap pour revenir";
  }
  X.fillStyle = "rgba(8,6,14,0.60)"; X.fillRect(2, 13, ptw(ot2) + 4, 10);
  ptext(ot2, 4, 15, "#7ec4bb", 1, "left");

  /* aide en bas (deux lignes) — LOT POLISH P0 : bande d'encre dimensionnée sur la ligne 1 */
  const aide1 = "q d : marcher - z : sauter - e : action/carte";
  X.fillStyle = "rgba(8,6,14,0.60)"; X.fillRect(Math.floor(W / 2 - ptw(aide1) / 2 - 2), H - 18, ptw(aide1) + 4, 16);
  ptext(aide1, W / 2, H - 16, "#7ec4bb", 1, "center");
  ptext("echap : retour", W / 2, H - 8, "#7ec4bb", 1, "center");

  /* S9 : « ! » clignotant réservé à la step courante — les PNJ eux-mêmes sont rendus plus haut, triés avec le joueur */
  if (CP.story && P) {
    const tg = sliceTarget();
    if (tg && !CP.story.end) {
      if (tg.zone === CP.zi) {
        /* « ! » plus visible : rouge vif cerclé d'encre (#0a0812) — contraste max sur tous les décors, clignotement 2 Hz */
        if (!P.dlg && Math.floor(tGlobal * 2) % 2 === 0) {
          const bx = tg.x + 12, by = CARRIERE.solY - CPSH - 10;
          ptext("!", bx - 1, by, "#0a0812", 1, "center");
          ptext("!", bx + 1, by, "#0a0812", 1, "center");
          ptext("!", bx, by - 1, "#0a0812", 1, "center");
          ptext("!", bx, by + 1, "#0a0812", 1, "center");
          ptext("!", bx, by, "#ff4633", 1, "center");
        }
      } else {
        const dirTxt = (tg.zone > CP.zi) ? "→" : "←";           /* hors zone : indice de direction au centre-haut */
        const dtx = dirTxt + " zone " + ZONES[tg.zone].n;
        X.fillStyle = "rgba(8,6,14,0.60)"; X.fillRect(Math.floor(W / 2 - ptw(dtx) / 2 - 2), 2, ptw(dtx) + 4, 10);  /* LOT POLISH P0 */
        ptext(dtx, W / 2, 4, "#ffe9a8", 1, "center");  /* S11 : plus de comptage de portes (hub) */
      }
    }
    if (P.dlg) {
      const scg = scene();
      if (P.phase === "lines") drawDialog(scg.lines[P.li]);
      else if (P.phase === "q") drawQ(scg);
      else if (P.phase === "vote") drawVote();                                  /* citoyen : animation entre q et reward (miroir play) */
      else if (P.phase === "reward" && scg.reward) drawCard(scg.reward.id, "Objet obtenu : " + ITEMS[scg.reward.id].n, scg.reward.t, false);
      else if (P.phase === "gate" && scg.gate) drawCard(scg.gate.item, "Tu montres ton " + ITEMS[scg.gate.item].n + "…", scg.gate.t);
    }
  }

}

/* ---------- S8/S11 : objectif suivant (HUD + interrogable headless) ---------- */
function objectif() {                     /* step suivante → {zone, dir ("ici"/"droite"/"gauche"), dz (dist.), txt} */
  const tg = sliceTarget();
  if (!tg || !CP.story) return null;      /* null si fin jouée ou pas d'histoire active */
  const d = tg.zone - CP.zi, ad = Math.abs(d);
  const dir = (d === 0) ? "ici" : (d > 0 ? "droite" : "gauche");
  return { zone: tg.zone, dir: dir, dz: ad,
           txt: "zone " + ZONES[tg.zone].n + (ad === 0 ? " (ici)" : "") };   /* S11 : hub — plus de comptage de portes */
}


/* ---------- dessin : scène de jeu ---------- */
function drawPlay() {
  const sc = scene();
  /* FX — déclenchements aux frontières de phase (aucune modif. de la logique) */
  if (P.q && P.q.wrong && !FX.lastWrong) {
    shake(2, 260);
    const _wy = (P.q.answered >= 0 && P.q.answered < 3) ? QY[P.q.answered] + 13 : 100;
    fxBurst(160, _wy, 12, 0.4, false);
  }
  FX.lastWrong = !!(P.q && P.q.wrong);
  if ((P.phase === "vote" || P.phase === "reward" || P.phase === "gate") && FX.lastPhase !== P.phase) {
    if (P.phase === "vote") fxBurst(160, 79, 16, 0.5, true);
    else fxPop();
    if (P.phase === "gate") shake(2, 200);
  }
  FX.lastPhase = P.phase;
  X.save();
  fxShakeApply();
  if (BGFN._cache) X.drawImage(BGFN._cache[sc.bg] || BGFN._cache.acropole, 0, 0); else (BGFN[sc.bg] || BGFN.acropole)(X);
  /* heure de la journée : même ciel que la carte (progression du destin linéaire) */
  try { dessineCielTOD(X, sc.bg || "acropole", todT); } catch (e) {}
  /* S4 : sprite 24 × 36 en taille native (ligne de sol ~y140), idle i0/i1 issue des templates */
  const fr = "i" + (Math.floor(tGlobal * 1.5) % 2);
  for (let ci = 0; ci < (sc.chars || []).length; ci++) {
    const ch = sc.chars[ci];
    let byp = 0;
    try {
      if (P.phase === "lines") {
        byp = Math.round(Math.sin(tGlobal * 3.8 + ci) * 0.6);
      }
    } catch (e) {}
    drawSprite(X, ch.s, ch.x, 104 + byp, false, fr);
  }
  if (P.si / P.run.scenes.length >= 0.7) {
    X.fillStyle = "rgba(255,138,100,0.12)"; X.fillRect(0, 0, W, H);
  }
  /* voile d'heure : après les acteurs, avant le HUD (l'interface reste lisible) */
  try { dessineVoileTOD(X, sc.bg || "acropole", todT); } catch (e) {}
  drawHUD();
  if (P.phase === "lines") drawDialog(sc.lines[P.li]);
  else if (P.phase === "q") drawQ(sc);
  else if (P.phase === "vote") drawVote();
  else if (P.phase === "reward") drawCard(sc.reward.id, "Objet obtenu : " + ITEMS[sc.reward.id].n, sc.reward.t);
  else if (P.phase === "gate") drawCard(sc.gate.item, "Tu montres ton " + ITEMS[sc.gate.item].n + "…", sc.gate.t);
  drawBurst();
  X.restore();
}
function drawHUD() {
  X.fillStyle = "rgba(8,14,30,0.72)"; X.fillRect(0, 0, W, 14);
  ptext(P.run.titre, 4, 4, "#f3e6c4", 1, "left", true);
  const n = P.run.scenes.length;
  for (let i = 0; i < n; i++) {
    X.fillStyle = i === P.si ? "#ffe9a8" : "#3a4a6a";
    X.fillRect(W / 2 - (n - 1) * 4 + i * 8 - 2, 5, 4, 4);
  }
  ptext("★ " + P.score.ok + "/" + qCount(P.run), W - 22, 4, "#ffe9a8", 1, "right");
  ptext(store.muted ? "✗M" : "♪M", W - 3, 4, store.muted ? "#ff8a64" : "#5fd6a8", 1, "right");
  const its = P.items;
  const start = its.length > 6 ? its.length - 6 : 0;
  const count = its.length - start;
  for (let i = 0; i < count; i++) {
    const id = its[start + i];
    const x = W - 14 - (count - i) * 15;
    X.fillStyle = "rgba(8,14,30,0.72)"; X.fillRect(x - 2, 15, 14, 14);
    /* S4b : objet 24×24 affiché ×0.5 (12 px) centré dans le boîtier 14×14 */
    drawItem(X, id, x - 1, 16, 0.5);
  }
}
function drawDialog(line) {
  const who = line[0], txt = line[1];
  const y0 = 146, h = 34;
  box(2, y0, W - 4, h, "rgba(246,232,198,0.96)", "#8a6410");
  /* LOT POLISH P0 : « qui » + 3 lignes de texte tiennent dans la boîte ; ▼ remonté en haut à
     droite (hors de la zone de texte) et wrap à 292 px pour ne pas le frôler. */
  let ty = y0 + 2;
  if (who) { ptext(who, 8, ty, "#b8452f", 1, "left", true); ty += 8; }
  const ls = pwrap(txt, 292, 1).slice(0, 3);
  for (const L of ls) { ptext(L, 8, ty, "#241a10", 1); ty += 8; }
  if (Math.floor(tGlobal * 2.5) % 2 === 0)
    ptext("▼", W - 10, y0 + 3, "#b8452f", 1, "right");
}
const QY = [58, 88, 118];
const ASY = [58, 80, 102, 124], ASH = 20;          /* association : 2 colonnes × 4 lignes */
const TR_CY = 58, TR_CH = 24, TR_TOP = 86;         /* tri : cases en haut, réserve en dessous */
function drawQHead(q) {
  box(2, 16, W - 4, 40, "rgba(246,232,198,0.97)", "#8a6410");
  ptext(q.asker + " :", 8, 20, "#b8452f", 1, "left", true);
  const ql = pwrap(q.t, 300, 1).slice(0, 2);
  for (let k = 0; k < ql.length; k++) ptext(ql[k], 8, 30 + k * 8, "#241a10", 1);
}
function drawQHover(y, h) {                        /* liseré 1 px + encoche sombre : survol lisible sur fond clair */
  X.fillStyle = "#ffe08a";
  X.fillRect(5, y - 1, W - 10, 1); X.fillRect(5, y + h, W - 10, 1);
  X.fillRect(5, y - 1, 1, h + 2); X.fillRect(W - 6, y - 1, 1, h + 2);
  X.fillStyle = "#8a6410";
  X.fillRect(7, y + 1, 3, h - 2);
}
function drawQBadge(x, y, n, bg) {
  X.fillStyle = bg || "#7a2a1a"; X.fillRect(x, y, 14, 14);
  ptext(String(n), x + 7, y + 2, "#f3e6c4", 1, "center", true);
}
function drawQHint(q, st) {                        /* bande d'indice opaque, commune aux 4 formats */
  if (!st.wrong) return false;
  box(2, 147, W - 4, 31, "rgba(246,232,198,0.97)", "#8a6410");
  const hl = pwrap("Rappel : " + q.h, 300, 1).slice(0, 3);
  for (let k = 0; k < hl.length; k++) ptext(hl[k], 8, 151 + k * 8, "#241a10", 1);
  return true;
}
function drawQAide(t) {                            /* ligne d'aide discrète, remplacée par l'indice */
  X.fillStyle = "rgba(8,14,30,0.55)"; X.fillRect(0, 152, W, 14);
  ptext(t, W / 2, 155, "#f3e6c4", 1, "center");
}
function drawQ(sc) {
  const q = sc.q, st = P.q, ty = qtype(q);
  if (ty === "carte") { drawQMap(q, st); return; }  /* la carte remplace le décor de la scène */
  drawQHead(q);
  if (ty === "qcm") drawQQcm(q, st);
  else if (ty === "assoc") drawQAssoc(q, st);
  else if (ty === "tri") drawQTri(q, st);
  drawQHint(q, st);
}
function drawQQcm(q, st) {
  const qo = P.qorder;                           /* ordre d'affichage (null = ordre source) */
  const okPos = qo ? qo.indexOf(q.ok) : q.ok;    /* case affichée de la bonne réponse */
  for (let i = 0; i < 3; i++) {
    const y = QY[i];
    let bgc = "#f0e0b8";
    if (st.answered === -1 && i === qHover) bgc = "#ffe08a";
    if (st.answered !== -1) {
      if (i === okPos) bgc = "#bfe6c0";
      else if (i === st.answered) bgc = "#f2b39a";
    }
    box(6, y, W - 12, 27, bgc, "#8a6410");
    if (st.answered === -1 && i === qHover) drawQHover(y, 27);
    X.fillStyle = "#7a2a1a"; X.fillRect(10, y + 6, 14, 14);
    ptext(String(i + 1), 17, y + 8, "#f3e6c4", 1, "center", true);
    const ls = pwrap(q.c[qo ? qo[i] : i], 276, 1).slice(0, 2);
    const ty = ls.length === 1 ? y + 10 : y + 6;
    for (let k = 0; k < ls.length; k++) ptext(ls[k], 30, ty + k * 8, "#241a10", 1);
    if (st.answered !== -1) {
      if (i === okPos) ptext("✓", W - 10, y + 8, "#2a7a2a", 1, "right", true);
      else if (i === st.answered) ptext("✗", W - 10, y + 8, "#a03020", 1, "right", true);
    }
  }
}
function drawQAssoc(q, st) {
  if (!st.locked) st.locked = [];
  const dorder = P.dorder || [0, 1, 2, 3];
  for (let i = 0; i < 4; i++) {
    const y = ASY[i];
    const lk = !!st.locked[i], sel = (st.pick === i);
    let bgc = lk ? "#bfe6c0" : sel ? "#ffe08a" : "#f0e0b8";
    if (!lk && !sel && st.answered === -1 && qHover === i) bgc = "#ffe08a";
    box(6, y, 144, ASH, bgc, "#8a6410");
    if (!lk && st.answered === -1 && qHover === i) {
      X.fillStyle = "#ffe08a";
      X.fillRect(5, y - 1, 138, 1); X.fillRect(5, y + ASH, 138, 1);
      X.fillRect(5, y - 1, 1, ASH + 2); X.fillRect(148, y - 1, 1, ASH + 2);
      X.fillStyle = "#8a6410";
      X.fillRect(7, y + 1, 3, ASH - 2);
    }
    drawQBadge(10, y + 3, i + 1, lk ? "#2a7a2a" : "#7a2a1a");
    ptext(pwrap(q.g[i], 110, 1)[0] || "", 30, y + 6, "#241a10", 1);
  }
  for (let j = 0; j < 4; j++) {                  /* colonne droite : rôles mélangés (P.dorder) */
    const y = ASY[j], src = dorder[j];
    const pair = !!st.locked[src];
    const bad = st.wrong && st.bad === j;
    const hov = st.answered === -1 && !st.wrong && qHover === 10 + j;
    let bgc = pair ? "#bfe6c0" : bad ? "#f2b39a" : hov ? "#ffe08a" : "#f0e0b8";
    box(158, y, 156, ASH, bgc, "#8a6410");
    if (hov) {
      X.fillStyle = "#ffe08a";
      X.fillRect(157, y - 1, 150, 1); X.fillRect(157, y + ASH, 150, 1);
      X.fillRect(157, y - 1, 1, ASH + 2); X.fillRect(307, y - 1, 1, ASH + 2);
      X.fillStyle = "#8a6410";
      X.fillRect(159, y + 1, 3, ASH - 2);
    }
    const ls = pwrap(q.d[src], 150, 1).slice(0, 2);
    const ty = ls.length === 1 ? y + 6 : y + 3;
    for (let k = 0; k < ls.length; k++) ptext(ls[k], 162, ty + k * 8, "#241a10", 1);
  }
  /* connecteur orthogonal dans le couloir x 144..158 pour chaque paire verrouillée */
  X.fillStyle = "#2a7a2a";
  for (let i = 0; i < 4; i++) {
    if (!st.locked[i]) continue;
    for (let j = 0; j < 4; j++) {
      if (dorder[j] !== i) continue;
      const ya = ASY[i] + 10, yb = ASY[j] + 10;
      X.fillRect(147, ya, 11, 1);
      if (ya !== yb) X.fillRect(152, Math.min(ya, yb), 1, Math.abs(yb - ya) + 1);
      X.fillRect(146, ya - 1, 3, 3); X.fillRect(156, yb - 1, 3, 3);
    }
  }
  if (st.answered === -1 && !st.wrong)
    drawQAide(st.pick >= 0 ? "Choisis un rôle (1-4 puis 5-8)" : "1-4 : groupe · 5-8 : rôle");
}
function drawQTri(q, st) {
  const n = q.items.length, nc = q.cats.length;
  const placed = st.placed || [];
  const need = [], got = [];
  for (let c = 0; c < nc; c++) { need[c] = 0; got[c] = 0; }
  for (let s = 0; s < n; s++) need[q.ok[s]]++;
  for (let s = 0; s < n; s++) if (placed[s] >= 0) got[placed[s]]++;
  const gap = 6, cw = Math.floor((W - 12 - gap * (nc - 1)) / nc);
  for (let c = 0; c < nc; c++) {
    const x = 6 + c * (cw + gap), full = got[c] === need[c];
    const arm = st.sel != null && st.sel >= 0 && st.answered === -1 && !st.wrong;
    const bgc = full ? "#bfe6c0" : arm ? "#ffe9a8" : "#f0e0b8";
    box(x, TR_CY, cw, TR_CH, bgc, "#8a6410");
    ptext(q.cats[c], x + cw / 2, TR_CY + 4, "#241a10", 1, "center", true);
    ptext(got[c] + "/" + need[c], x + cw / 2, TR_CY + 14, full ? "#2a7a2a" : "#5a3a1a", 1, "center");
    if (st.wrong && st.bad === c) { X.fillStyle = "#a03020"; X.fillRect(x, TR_CY - 2, cw, 2); }
  }
  const top = n === 4 ? 82 : TR_TOP, rh = n === 4 ? 14 : 17, pitch = n === 4 ? 16 : 19;
  const torder = P.torder || q.items.map((_, i) => i);
  for (let p = 0; p < n; p++) {
    const src = torder[p];
    if (src == null) continue;
    const y = top + p * pitch;
    const c = placed[src], done = c >= 0, sel = (st.sel === src);
    const hov = st.answered === -1 && !st.wrong && qHover === p;
    const bgc = done ? "#bfe6c0" : sel || hov ? "#ffe9a8" : "#f0e0b8";
    box(6, y, W - 12, rh, bgc, "#8a6410");
    if (!done && st.answered === -1 && qHover === p) {
      X.fillStyle = "#fff6d0";
      X.fillRect(5, y - 1, W - 10, 1); X.fillRect(5, y + rh, W - 10, 1);
    }
    const by = y + Math.floor((rh - 14) / 2);
    if (done) { X.fillStyle = "#2a7a2a"; X.fillRect(10, by, 14, 14); ptext("✓", 17, by + 2, "#f3e6c4", 1, "center", true); }
    else drawQBadge(10, by, p + 1);
    const line = pwrap(q.items[src], W - 38, 1)[0] || "";
    const ty = y + Math.floor((rh - 7) / 2);
    ptext(line, 30, ty, "#241a10", 1);
    if (done) {                                 /* rappel de la case, seulement s'il ne chevauche pas l'objet */
      const lab = "→ " + q.cats[c];
      if (30 + ptw(line) + 8 + ptw(lab) <= W - 8) ptext(lab, W - 8, ty, "#2a7a2a", 1, "right", true);
    }
  }
  if (st.answered === -1 && !st.wrong)
    drawQAide(st.sel != null && st.sel >= 0 ? "Choisis une case (5-" + (4 + nc) + ")" : "1-" + n + " : objet · 5-" + (4 + nc) + " : case");
}
function drawQMap(q, st) {                          /* question « carte » : le hub d'Athènes sert de plateau */
  drawVilleBase();
  for (let i = 0; i < VILLE.length; i++) {
    const v = VILLE[i];
    const hov = st.answered === -1 && !st.wrong && qHover === i;
    let bgc = "rgba(10,8,20,0.30)";
    if (hov) bgc = "rgba(255,233,168,0.35)";
    if (st.answered !== -1) {
      if (i === q.ok) bgc = "rgba(80,200,120,0.55)";
      else if (i === st.answered) bgc = "rgba(220,80,50,0.55)";
    }
    X.fillStyle = bgc; X.fillRect(v.x, v.y, v.w, v.h);
    X.fillStyle = hov ? "#ffe9a8" : "rgba(24,16,8,0.62)";
    X.fillRect(v.x, v.y, v.w, 1); X.fillRect(v.x, v.y + v.h - 1, v.w, 1);
    X.fillRect(v.x, v.y, 1, v.h); X.fillRect(v.x + v.w - 1, v.y, 1, v.h);
    X.fillStyle = "rgba(12,10,18,0.72)"; X.fillRect(v.x + 2, v.y + 2, 10, 10);
    ptext(String(i + 1), v.x + 7, v.y + 4, "#ffe9a8", 1, "center", true);
    const lab = ZONES[i].n, lw = ptw(lab) + 4;
    X.fillStyle = "rgba(12,10,18,0.62)";
    X.fillRect(v.x + v.w / 2 - lw / 2, v.y + v.h - 8, lw, 8);
    ptext(lab, v.x + v.w / 2, v.y + v.h - 7, "#efe3c4", 1, "center");
    if (st.answered !== -1 && i === q.ok) ptext("✓", v.x + v.w - 2, v.y + 2, "#2a7a2a", 1, "right", true);
  }
  drawQHead(q);                                     /* l'en-tête masque le haut de la carte : zone 6 reste cliquable */
  if (!drawQHint(q, st)) {
    X.fillStyle = "rgba(8,14,30,0.60)"; X.fillRect(0, H - 14, W, 14);
    ptext("clic sur une zone — ou touches 1-8", W / 2, H - 11, "#f3e6c4", 1, "center");
  }
}
function drawVote() {
  /* LOT B: ticks de vote bornés */
  if (!drawVote._lastTick) drawVote._lastTick = -1;
  if (!drawVote._tickCount) drawVote._tickCount = 0;
  if (P.voteT < 0.01) { drawVote._lastTick = -1; drawVote._tickCount = 0; }
  if (P.voteT - drawVote._lastTick > 0.18 && drawVote._tickCount < 6) {
    try { if (typeof AU !== "undefined" && AU.sfx && AU.ctx && !store.muted) AU.sfx("vote_tick"); } catch (e) {}
    drawVote._lastTick = P.voteT;
    drawVote._tickCount++;
  }
  X.fillStyle = "rgba(8,14,30,0.55)"; X.fillRect(0, 0, W, H);
  /* LOT C C2 : légère variation d'intensité selon progression (P.voteT) sur confettis EXISTANTS */
  const vInt = Math.max(0.6, Math.min(1.0, 0.6 + P.voteT * 0.4));
  for (let i = 0; i < 18; i++) {
    /* vitesses et phases décalées + taille mixte 2×2 / 3×2 (mêmes 18 draw calls) */
    const cx = Math.floor((i * 53 + tGlobal * (22 + (i % 5) * 6) + i * 3) % W);
    const cy = Math.floor((i * 37 + tGlobal * (40 + (i % 3) * 14)) % 132);
    X.fillStyle = FX_CONF[Math.floor((i * vInt) % 6)];
    X.fillRect(cx, cy, (i % 3) === 0 ? 3 : 2, 2);
  }
  const n = 16;
  for (let i = 0; i < n; i++) {
    const x = 14 + i * 19;
    const up = Math.max(0, Math.min(1, P.voteT * 2.2 - i * 0.07));
    if (up <= 0) continue;
    const y = 100 - 16 * up;
    X.fillStyle = "#e0b088"; X.fillRect(x, y, 3, Math.round(10 * up) + 2);
    X.fillStyle = FX_FIG[i % 4];
    X.fillRect(x - 2, y + Math.round(10 * up) + 2, 7, 8);
  }
  box(36, 28, W - 72, 40, "rgba(246,232,198,0.97)", "#b8791e");
  ptext("LE VOTE A PASSÉ !", W / 2, 34, "#8a2a1a", 2, "center", true);
  ptext("Un nouveau temple pour honorer Athéna", W / 2, 54, "#5a3a1a", 1, "center");
  if (P.voteT > 0.9 && Math.floor(tGlobal * 2.5) % 2 === 0)
    ptext("clique pour continuer", W / 2, 74, "#ffe9a8", 1, "center");  /* LOT POLISH P2 : au-dessus des figures (y84-100) */
}
function drawCard(item, title, txt, hint) { /* S6 : 4e arg = texte d'aide (false = masqué) */
  X.fillStyle = "rgba(8,14,30,0.55)"; X.fillRect(0, 0, W, H);
  const pw = 244, ph = 66, px = Math.floor((W - pw) / 2), py = 46;
  /* FX : pop d'apparition en 2 paliers 0.5 → 1.0, centré, positions entières */
  const _pe = tGlobal - FX.pop.t0;
  const popping = FX.pop.on && _pe >= 0 && _pe < FX.pop.dur;
  if (popping) {
    const ps = _pe < FX.pop.dur * 0.5 ? 0.5 : 1;
    const pcx = Math.round(px + pw / 2), pcy = Math.round(py + ph / 2);
    X.save();
    X.imageSmoothingEnabled = false;
    X.translate(pcx, pcy); X.scale(ps, ps); X.translate(-pcx, -pcy);
  }
  /* LOT C C1 : lueur douce derrière l'objet récompense, SOUS le texte */
  try {
    const gx = px + 8 + 24; /* centre objet agrandi */
    const gy = py + 9 + 24;
    if (typeof X.createRadialGradient === "function") {
      const g = X.createRadialGradient(gx, gy, 2, gx, gy, 26);
      g.addColorStop(0, "rgba(255,233,168,0.22)");
      g.addColorStop(1, "rgba(255,233,168,0)");
      X.fillStyle = g;
      X.fillRect(gx - 28, gy - 28, 56, 56);
    } else {
      /* repli headless/ancien */
      const gl = 0.14 + 0.08 * Math.abs(Math.sin(tGlobal * 2.6));
      X.fillStyle = "rgba(242,193,78," + (Math.round(gl * 100) / 100) + ")";
      X.fillRect(gx - 14, gy - 1, 28, 2);
      X.fillRect(gx - 1, gy - 14, 2, 28);
    }
  } catch (e) {}
  box(px, py, pw, ph, "rgba(246,232,198,0.98)", "#f2c14e");
  /* S4b : objet 24×24 affiché ×2 (slot 48 px) — smoothing off géré dans drawItem */
  drawItem(X, item, px + 8, py + 9, 2);
  const tl = pwrap(title, 172, 1).slice(0, 2);
  for (let k = 0; k < tl.length; k++) ptext(tl[k], px + 64, py + 10 + k * 8, "#b8452f", 1, "left", true);
  const bl = pwrap(txt, 172, 1).slice(0, 4);   /* LOT POLISH P0 : 4e ligne de description (tenue : dernière ligne < bas de carte) */
  const by = py + 10 + tl.length * 8 + 4;
  for (let k = 0; k < bl.length; k++) ptext(bl[k], px + 64, by + k * 8, "#241a10", 1);
  if (hint !== false && Math.floor(tGlobal * 2.5) % 2 === 0)
    ptext(hint || "clique pour continuer", W / 2, py + ph + 8, "#ffe9a8", 1, "center");
  if (popping) X.restore();
}

/* ---------- entrée ---------- */
function canvasPos(e) {
  const r = cv.getBoundingClientRect();
  return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
}
function pickAt(p) {
  for (let i = 0; i < 4; i++) {
    const x = 10 + i * 77;
    if (p.x >= x && p.x <= x + 71 && p.y >= 34 && p.y <= 134) return i;
  }
  return -1;
}
function qAt(p) {                          /* code de réponse sous le pointeur (voir choose) ; -1 sinon */
  if (!P || P.phase !== "q" || !P.q || !P.run) return -1;
  const q = scene().q, ty = qtype(q);
  if (ty === "qcm") {
    for (let i = 0; i < 3; i++)
      if (p.x >= 6 && p.x <= W - 6 && p.y >= QY[i] && p.y <= QY[i] + 27) return i;
    return -1;
  }
  if (ty === "assoc") {
    for (let i = 0; i < 4; i++) {
      if (p.y >= ASY[i] && p.y <= ASY[i] + ASH) {
        if (p.x >= 6 && p.x <= 150) return i;
        if (p.x >= 158 && p.x <= W - 6) return 10 + i;
      }
    }
    return -1;
  }
  if (ty === "tri") {
    const nc = q.cats.length, cw = Math.floor((W - 12 - 6 * (nc - 1)) / nc);
    if (p.y >= TR_CY && p.y <= TR_CY + TR_CH) {
      const c = Math.floor((p.x - 6) / (cw + 6));
      if (c >= 0 && c < nc && p.x >= 6 + c * (cw + 6) && p.x <= 6 + c * (cw + 6) + cw) return 20 + c;
      return -1;
    }
    const n = q.items.length, top = n === 4 ? 82 : TR_TOP, rh = n === 4 ? 14 : 17, pitch = n === 4 ? 16 : 19;
    for (let i = 0; i < n; i++) {
      const y = top + i * pitch;
      if (p.x >= 6 && p.x <= W - 6 && p.y >= y && p.y <= y + rh) return i;
    }
    return -1;
  }
  if (ty === "carte") return villeAt(p);   /* zones du hub : codes 0..7 = index ZONES */
  return -1;
}
function qKey(k) {                         /* touche numérique → code de réponse du format courant */
  if (!P || P.phase !== "q" || !P.q || !P.run) return -1;
  const q = scene().q, ty = qtype(q), n = Number(k);
  if (!n) return -1;
  if (ty === "qcm") return (n >= 1 && n <= 3) ? n - 1 : -1;
  if (ty === "carte") return (n >= 1 && n <= ZONES.length) ? n - 1 : -1;
  if (ty === "assoc") {
    if (n >= 1 && n <= 4) return n - 1;
    if (n >= 5 && n <= 8) return 10 + n - 5;
    return -1;
  }
  if (ty === "tri") {
    if (n >= 1 && n <= q.items.length) return n - 1;
    if (n >= 5 && n <= 4 + q.cats.length) return 20 + n - 5;
    return -1;
  }
  return -1;
}
cv.addEventListener("mousemove", (e) => {
  const p = canvasPos(e);
  pickHover = -1; qHover = -1; CMAP.hover = -1;
  if (mode === "pick") { pickHover = pickAt(p); if (pickHover >= 0) pickSel = pickHover; }
  else if (mode === "play" && P && P.phase === "q" && P.q.answered === -1) qHover = qAt(p);
  else if (mode === "carte" && CP && CP.story && P.dlg && P.phase === "q" && P.q.answered === -1) qHover = qAt(p);
  else if (mode === "carte_ville") CMAP.hover = villeAt(p);   /* S11 : survol d'une zone de la carte */
  const menuBtn = (mode === "menu") && inResetRect(p);   /* S8 : bouton « Effacer les scores » */
  cv.style.cursor = (pickHover >= 0 || qHover >= 0 || menuBtn || CMAP.hover >= 0) ? "pointer" : "default";
  const _hv = pickHover >= 0 ? pickHover : (qHover >= 0 ? qHover + 10 : (CMAP.hover >= 0 ? CMAP.hover + 20 : -1));
  if (_hv !== AU._hov) { AU._hov = _hv; if (_hv >= 0 && AU.ctx) AU.sfx("hover"); }
});
cv.addEventListener("click", (e) => {
  AU.ensure();
  const p = canvasPos(e);
  if (mode === "menu" || mode === "synth") {                                        /* S8 : le bouton reset n'avance PAS vers le pick */
    if (inResetRect(p)) { resetClick(); return; }
    advance(); return;
  }
  if (mode === "pick") { const i = pickAt(p); if (i >= 0) chooseDestin(i); return; } /* S6 : routage slice/linéaire */
  if (mode === "carte") {                                                          /* S11 : clic bande = sortie carte ; sinon dialogue story */
    if (!CP || TR) return;
    const dlgOpen = !!(P && CP.story && P.dlg);
    if (!dlgOpen) {
      if (clickExit(p)) { startExitToMap(); return; }
      carteEnter(p);                       /* ouverture au contact (story) */
    } else carteEnter(p);                  /* dialogue ouvert : clics = progression / réponse */
    return;
  }
  if (mode === "carte_ville") {                                                    /* S11 : clic sur une zone de la carte → voyage */
    if (TR) return;
    const zi = villeAt(p);
    if (zi >= 0) mapTravel(zi);
    return;
  }
  if (mode === "play" && P && P.phase === "q" && P.q.answered === -1) {
    const i = qAt(p);
    if (i >= 0) { choose(i); return; }
  }
  advance();
});
window.addEventListener("keydown", (e) => {
  if (e.repeat) return;
  const k = e.key;
  if (k === "m" || k === "M") { AU.toggleMute(); syncMuteBtn(); return; }
  if (k === "Escape") {
    if ((mode === "carte" || mode === "carte_ville") && CP) { carteEsc(); return; }   /* T1/S11 : Échap carte + carte_ville — partagée tactile/clavier */
    if (mode === "play") { try { AU.sfx("click"); } catch (e) {} mode = "pick"; pickHover = -1; try { AU.setAmbient(null); } catch (e) {} try { AU.setTrack("menu"); } catch (e) {} }   /* LOT audio : abandon -> plus de zone */
    else if (mode === "pick") { try { AU.sfx("click"); } catch (e) {} mode = "menu"; try { AU.setAmbient(null); } catch (e) {} try { AU.setTrack("menu"); } catch (e) {} }
    return;
  }
  /* S11 : carte d'Athènes (hub) — Q/D sélection, Entrée voyage, Échap annule (carteEsc). */
  if (mode === "carte_ville" && CP) {
    if (TR) return;
    if (k === "q" || k === "Q" || k === "a" || k === "A" || k === "ArrowLeft") { mapSel(-1); return; }
    if (k === "d" || k === "D" || k === "ArrowRight") { mapSel(1); return; }
    if (k === "Enter" || k === " ") { e.preventDefault(); mapTravel(CMAP.sel); return; }
    return;
  }
  /* M3-S5 : en carte, les touches de jeu sont réservées au déplacement — Enter/Espace/1-4 inactifs.
     M3-S6 : la carte story répond d'abord au dialogue (Entrée/Espace = avancer, 1-3 = réponse). */
  if (mode === "carte" && CP) {
    /* S11 : transition flou en cours → input verrouillé (marche/saut/E/Échap tous inactifs) */
    if (TR) return;
    if (k === "e" || k === "E") { carteAction(); return; }  /* S9 + T1 : E = action universelle en carte — partagée tactile/clavier */
    const sStory = CP.story;
    if (sStory && P) {
      if (k === "Enter" || k === " ") { carteEnter(null); return; }
      if (P.dlg && P.phase === "q") { const c = qKey(k); if (c >= 0) { choose(c); return; } }
    }
    if (k === "z" || k === "Z" || k === "w" || k === "W" || k === "ArrowUp") { carteJump(); return; } /* T1 : partagé tactile/clavier */
    if (k === "q" || k === "Q" || k === "a" || k === "A" || k === "d" || k === "D" ||
        k === "ArrowLeft" || k === "ArrowRight") { CKEYS.add(k); return; }
    return;
  }
  /* S8 : le « mode libre touche C » est supprimé — la carte ne s'atteint plus que par une story. */
  if (k === "Enter" || k === " " || k === "ArrowRight") {
    e.preventDefault();
    if (mode === "pick") { chooseDestin(pickHover >= 0 ? pickHover : pickSel); return; } /* S6 : routage slice/linéaire */
    advance();
    return;
  }
  if (mode === "pick" && (k === "1" || k === "2" || k === "3" || k === "4")) { chooseDestin(Number(k) - 1); return; } /* S6 : routage slice/linéaire */
  if (mode === "play" && P && P.phase === "q") { const c = qKey(k); if (c >= 0) { choose(c); return; } }
});
/* M3-S5 : relâcher une touche de marche (hold-to-move). */
window.addEventListener("keyup", (e) => { if (mode === "carte" || mode === "carte_ville") CKEYS.delete(e.key); });
btnMenu.addEventListener("click", () => {
  synth.style.display = "none";
  mode = "menu";
  AU.setTrack("menu");
});

/* ---------- boucle ---------- */
let last = performance.now();
let _lastRender = -1e9; /* P1-1 : horodatage du dernier rendu effectif */
function frame(now) {
  /* P1-1 : plafonne le rendu à ~60 fps (no-op en 60 Hz, ~2× moins de CPU en 120/144 Hz).
     On saute le rendu mais on reprogramme rAF ; dt n'est pas touché et comptabilise
     l'intervalle sauté au prochain rendu, donc les animations (basées sur le temps) restent identiques. */
  if (now - _lastRender < 16) { requestAnimationFrame(frame); return; }
  _lastRender = now;
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  tGlobal += dt;
  /* heure de la journée : glisse vers la cible de progression (aube → soir) */
  {
    const tc = todCibleVal();
    todT += (tc - todT) * Math.min(1, dt * TOD_LISSAGE);
  }
  fade = Math.max(0, fade - dt * 3);
  if (mode === "play" && P) {
    if (P.phase === "vote") {
      P.voteT += dt;
      if (P.voteT > 2.1) { try { AU.setTrack("jour"); } catch (e) {} afterQ(); }   /* LOT audio : le moment du vote est passé */
    }
    if (P.phase === "q" && P.q && !P.q.wrong && P.q.answered !== -1 && tGlobal - P.okT > 0.55) afterQ();
  }
  if (TR) trFrame(dt);                                            /* S11 : transition flou — tout est gelé pendant */
  else if (mode === "carte" && CP) {
    if (CP.story && P && P.dlg) sliceFrame(dt);                   /* dialogue = timers, physique figée (S6) */
    else carteUpdate(dt);
  }
  if (mode === "menu" || mode === "synth") drawMenu();
  else if (mode === "pick") drawPick();
  else if (mode === "carte_ville" && CP) drawVille();             /* S11 : carte d'Athènes (hub) */
  else if (mode === "carte" && CP) drawCarte();
  else drawPlay();
  if (TR) drawTR();                                               /* S11 : flou par-dessus la scène (montée ou descente) */
  if (fade > 0) {
    X.fillStyle = "rgba(10,14,32," + fade.toFixed(3) + ")";
    X.fillRect(0, 0, W, H);
  }
  blitToScreen(); /* M2-S3 : transfert buffer → écran (×3 entier, interpolation off) */
  requestAnimationFrame(frame);
}

/* ---------- mode debug : #dev=pick | #dev=play&run=0&scene=2&ph=q|wrong|reward|gate|vote ---------- */
function devSetup(t, ri, si, ph) {
  AU.ensure(); AU.setTrack("menu");
  if (t === "pick") { mode = "pick"; return; }
  if (!t) return;
  const i = Math.min(RUNS.length - 1, Math.max(0, Number(ri || 0)));
  startRun(i);
  const j = Math.min(P.run.scenes.length - 1, Math.max(0, Number(si || 0)));
  enterScene(j);
  const sc = P.run.scenes[j];
  if (ph === "q" && sc.q) { showQ(); }
  else if (ph === "wrong" && sc.q) {
    initQState(sc.q);
    const q = sc.q, ty = qtype(q);
    if (ty === "qcm") {
      const okPos = P.qorder.indexOf(q.ok);
      P.q = { answered: (okPos + 1) % 3, wrong: true };
    } else if (ty === "carte") {
      P.q = { answered: (q.ok + 1) % ZONES.length, wrong: true };
    } else if (ty === "assoc") {
      P.q = { answered: -1, wrong: true, locked: [false, false, false, false], pick: 0, bad: 1 };
    } else {                                  /* tri */
      P.q = { answered: -1, wrong: true, placed: q.items.map(() => -1), sel: 0, bad: 1 };
    }
    P.phase = "q";
  }
  else if (ph === "vote" && sc.vote) { P.phase = "vote"; P.voteT = 1.2; }
  else if (ph === "reward" && sc.reward) { P.phase = "reward"; P.items.push(sc.reward.id); }
  else if (ph === "gate" && sc.gate) { P.phase = "gate"; }
}
(function devInit() {
  const h = location.hash || "";
  if (h.indexOf("#dev=") !== 0) return;
  const kv = {};
  h.slice(5).split("&").forEach(p => { const a = p.split("="); kv[a[0]] = a[1]; });
  devSetup(kv.t, kv.run, kv.scene, kv.ph);
})();
/* API debug (test headless) */
globalThis.__ATH__ = {
  get mode() { return mode; },
  get state() {
    return P ? { run: P.run.id, si: P.si, li: P.li, phase: P.phase, score: P.score.ok,
                 items: P.items.length, qorder: P.qorder || null, dlg: P.dlg === true,
                 dorder: P.dorder || null, torder: P.torder || null,
                 itemsArr: P.items.slice(),                       /* S6 : ids exacts (tests verrou) */
                 q: P.q ? { type: qtype(scene().q), answered: P.q.answered, wrong: P.q.wrong,
                            sel: P.q.sel == null ? -1 : P.q.sel,
                            pick: P.q.pick == null ? -1 : P.q.pick,
                            bad: P.q.bad == null ? -1 : P.q.bad,
                            locked: (P.q.locked || []).slice(),
                            placed: (P.q.placed || []).slice() } : null } : null;
  },
  /* M3-S5 / M5-S8 : état du mode carte (CP null = hors carte). Le test peut aussi piloter x/y/vy/zi. */
  get carte() { return CP; },
  /* S11 : transition flou en cours (null = pas de transition) + état de la carte d'Athènes */
  get tr() { return TR; },
  get carteMap() { return CMAP; },
  /* S7/S8 : objectif suivant (step courante) — interrogable headless ; null si fin jouée ou pas d'histoire */
  objetif: () => objectif(),
  /* M5-S8 : bouton « Effacer les scores » du menu — armement/action/toast interrogeables headless */
  get resetArmed() { return resetArmedAt >= 0 && tGlobal - resetArmedAt < RESET_WINDOW; },
  resetClick: () => resetClick(),
  toast: () => ({ msg: toastMsg, active: toastMsg !== "" && tGlobal < toastUntil }),
  setDev: devSetup,
  done: () => store.done.slice(),
  best: () => Object.assign({}, store.best)
};

syncMuteBtn();                            /* LOT POLISH : état initial du bouton (store.muted persisté) */
requestAnimationFrame(frame);
