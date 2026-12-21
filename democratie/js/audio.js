"use strict";

/* ---------- audio (chiptune Web Audio) ---------- */
const AU = {
  ctx: null, master: null, sfxBus: null, timer: null,
  want: null, track: null, step: 0, nextT: 0,
  music: null, musicLevel: 0.45, _switchTimer: null, _switch: null,
  _ambBG: null, _ambKind: null, _ambSrc: null, _ambGain: null, _ambBufs: null,
  _nz: null, _hov: -1, _hidden: false, _visBound: false, _okPairT: 0,
  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      /* P2-1 : master unique (plafond 0,7 -> jamais de saturation audio) */
      this.master = this.ctx.createGain();
      this.master.gain.value = store.muted ? 0 : 0.7;
      this.master.connect(this.ctx.destination);
      /* LOT B : bus SFX dédié (balance propre) */
      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = 1.0;
      this.sfxBus.connect(this.master);
      /* bus musique dédié (permet le crossfade et sous-mixe la musique) */
      this.music = this.ctx.createGain();
      this.music.gain.value = this.musicLevel;
      this.music.connect(this.master);
      /* LOT audio : setTrack avant le 1er geste utilisateur (autoplay) -> reprise
         directe de la piste voulue, sans crossfade (ctx encore muet). */
      if (this.want && MUSIC[this.want]) {
        this.track = this.want; this.step = 0; this.nextT = this.ctx.currentTime + 0.08;
        if (!this.timer) this.timer = setInterval(() => this.pump(), 90);
      }
      if (!this._visBound && typeof document !== "undefined" && document.addEventListener) {
        this._visBound = true;
        document.addEventListener("visibilitychange", () => { if (document.hidden) this._hide(); else this._show(); });
      }
    }
    if (this.ctx.state === "suspended") this.ctx.resume();
    this._applyAmbient();
  },
  /* P2-1 : onglet caché -> rAF gèle mais setInterval continuerait à empiler des notes
     dans une timeline future. Décision : on met le séquenceur en pause (safe + simple). */
  _hide() {
    this._hidden = true;
    if (this.timer) { clearInterval(this.timer); this.timer = null; }
    /* LOT audio : la nappe boucle en BufferSource -> elle continuerait aussi ; on la coupe */
    if (this._ambSrc) { try { this._ambSrc.stop(); } catch (e) {} try { this._ambSrc.disconnect(); } catch (e) {} this._ambSrc = null; }
    if (this._ambGain) { try { this._ambGain.disconnect(); } catch (e) {} this._ambGain = null; }
    this._ambKind = null;
  },
  _show() {
    this._hidden = false;
    if (this.track && this.ctx) {
      this.nextT = this.ctx.currentTime + 0.08; /* évite tout rattrapage massif au retour */
      if (!this.timer) this.timer = setInterval(() => this.pump(), 90);
    }
    this._ambKind = null; this._applyAmbient(); /* relance la nappe coupée au _hide */
  },
  setTrack(name) {
    this.want = (name && MUSIC[name]) ? name : null;
    if (!this.ctx) return;
    if (this.want === this.track) return;
    /* P2-1 : crossfade ~140 ms (fondu sortant 60 ms + fondu entrant 80 ms) : plus de clic. */
    const mg = this.music, now = this.ctx.currentTime;
    try { mg.gain.cancelScheduledValues(now); } catch (e) {}
    mg.gain.setValueAtTime(mg.gain.value, now);
    mg.gain.linearRampToValueAtTime(0.0001, now + 0.06);
    this._switch = this.want;
    if (this._switchTimer) clearTimeout(this._switchTimer);
    this._switchTimer = setTimeout(() => {
      this.track = this._switch;
      if (this.track) {
        this.step = 0; this.nextT = this.ctx.currentTime + 0.08;
        if (!this.timer) this.timer = setInterval(() => this.pump(), 90);
      } else if (this.timer) { clearInterval(this.timer); this.timer = null; }
      const t2 = this.ctx.currentTime;
      try { mg.gain.cancelScheduledValues(t2); } catch (e) {}
      mg.gain.setValueAtTime(0.0001, t2);
      mg.gain.linearRampToValueAtTime(this.musicLevel, t2 + 0.08);
    }, 70);
  },
  pump() {
    if (!this.track || !this.ctx || this._hidden) return;
    const t = MUSIC[this.track];
    const spb = 60 / t.bpm / 4;
    if (this.nextT < this.ctx.currentTime - 0.25) this.nextT = this.ctx.currentTime; /* garde-fou anti-rattrapage */
    while (this.nextT < this.ctx.currentTime + 0.35) {
      const lead = t.lead[this.step % t.lead.length];
      const bass = t.bass[this.step % t.bass.length];
      if (lead) this.tone(lead, this.nextT, spb * 0.92, "square", 0.05, this.music);
      if (bass) this.tone(bass, this.nextT, spb * 0.95, "triangle", 0.10, this.music);
      this.step++; this.nextT += spb;
    }
  },
  tone(midi, t, dur, type, vol, dest) {
    if (!this.ctx) return;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type;
    o.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g);
    if (dest) g.connect(dest); else if (this.sfxBus) g.connect(this.sfxBus); else g.connect(this.master);
    o.start(t); o.stop(t + dur + 0.03);
    /* P2-1 : libère osc + gain une fois joués (avant : jamais libérés -> accumulation) */
    o.onended = () => { try { o.disconnect(); } catch (e) {} try { g.disconnect(); } catch (e) {} };
  },
  /* P2-1 : buffer de bruit blanc pré-rendu une seule fois (1 s), réutilisé par tous les
     appels : plus d'allocation par appel (supprime le pic main-thread de 1–3 ms). */
  _noiseBuf() {
    if (this._nz) return this._nz;
    const sr = this.ctx.sampleRate, len = Math.floor(sr);
    const b = this.ctx.createBuffer(1, len, sr);
    const d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this._nz = b; return b;
  },
  noise(t, dur, vol, freq, pan) {
    if (!this.ctx) return;
    const src = this.ctx.createBufferSource(); src.buffer = this._noiseBuf();
    const f = this.ctx.createBiquadFilter();
    f.type = "bandpass"; f.frequency.value = freq || 1200; f.Q.value = 0.8;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    src.connect(f); f.connect(g);
    let out = g;
    if (pan && this.ctx.createStereoPanner) { const p = this.ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); out = p; }
    if (this.sfxBus) out.connect(this.sfxBus); else out.connect(this.master);
    src.start(t); src.stop(t + dur + 0.03);
    /* P2-1 : libère src + filtre + gain (+ panner) après lecture */
    src.onended = () => { try { src.disconnect(); } catch (e) {} try { f.disconnect(); } catch (e) {} try { g.disconnect(); } catch (e) {} if (out !== g) try { out.disconnect(); } catch (e) {} };
  },
  sfx(kind) {
    this.ensure();
    if (!this.ctx || store.muted) return;
    const t0 = this.ctx.currentTime;
    if (kind === "hover") this.tone(84, t0, 0.012, "square", 0.03); /* tick ~10 ms, à peine audible */
    else if (kind === "click") this.tone(72, t0, 0.06, "square", 0.08);
    else if (kind === "reward") { /* ramassage : 3 notes montantes E5 -> G5 -> C6 */
      this.tone(76, t0, 0.08, "square", 0.09);
      this.tone(79, t0 + 0.08, 0.10, "square", 0.10);
      this.tone(84, t0 + 0.18, 0.05, "square", 0.09);
    }
    else if (kind === "reward_confirm") { /* LOT B: validation récompense sans gate (plus doux, 1 note) */
      this.tone(79, t0, 0.12, "triangle", 0.07);
    }
    else if (kind === "ok_pair") { /* LOT audio : paire d'association validée — plus court/plus doux
       que "ok" (les 3 notes de "ok" clignotent à chaque paire) ; gate 80 ms anti-doublon */
      if (t0 - this._okPairT < 0.08) return;
      this._okPairT = t0;
      this.tone(76, t0, 0.06, "square", 0.06);
      this.tone(79, t0 + 0.06, 0.07, "square", 0.07);
    }
    else if (kind === "gatepass") { /* thud chaud grave + blip montant */
      this.tone(41, t0, 0.18, "triangle", 0.10);
      this.tone(79, t0 + 0.06, 0.05, "square", 0.08);
      this.tone(83, t0 + 0.11, 0.07, "square", 0.08);
    }
    else if (kind === "gatefail") { /* stinger mineur descendant (réserve si branche d'échec) */
      this.tone(53, t0, 0.12, "sawtooth", 0.09);
      this.tone(50, t0 + 0.12, 0.24, "sawtooth", 0.09);
    }
    else if (kind === "whoosh") this.noise(t0, 0.10, 0.06, 700, 0.15); /* transition de scène */
    else if (kind === "whoosh_soft") this.noise(t0, 0.09, 0.04, 650, 0.10);
    else if (kind === "ok") {
      this.tone(76, t0, 0.08, "square", 0.10);
      this.tone(79, t0 + 0.08, 0.08, "square", 0.10);
      this.tone(83, t0 + 0.16, 0.16, "square", 0.11);
    }
    else if (kind === "bad") {
      this.tone(55, t0, 0.16, "sawtooth", 0.09);
      this.tone(51, t0 + 0.14, 0.24, "sawtooth", 0.09);
    }
    else if (kind === "item") {
      this.tone(80, t0, 0.06, "square", 0.09);
      this.tone(83, t0 + 0.06, 0.06, "square", 0.09);
      this.tone(88, t0 + 0.12, 0.14, "square", 0.10);
    }
    else if (kind === "vote") {
      this.tone(72, t0, 0.12, "square", 0.10);
      this.tone(76, t0 + 0.11, 0.12, "square", 0.10);
      this.tone(79, t0 + 0.22, 0.20, "square", 0.11);
      this.noise(t0 + 0.30, 0.6, 0.10, 1500);
    }
    else if (kind === "vote_tick") {
      /* LOT B: tick très court, borné côté appel */
      this.tone(90, t0, 0.01, "triangle", 0.03);
    }
    else if (kind === "applause") {
      /* LOT audio : salve d'applaudissements — 7 rafales courtes stéréo (plus "humain"
         que les 2 nappes continues ; ne masque plus la musique de fin) */
      this.noise(t0, 0.03, 0.05, 2200, -0.15);
      this.noise(t0 + 0.11, 0.025, 0.05, 2000, 0.15);
      this.noise(t0 + 0.25, 0.03, 0.045, 2300, -0.15);
      this.noise(t0 + 0.41, 0.02, 0.045, 1900, 0.15);
      this.noise(t0 + 0.57, 0.025, 0.04, 2100, -0.15);
      this.noise(t0 + 0.74, 0.02, 0.04, 1800, 0.15);
      this.noise(t0 + 0.92, 0.03, 0.04, 2000, 0.0);
    }
    else if (kind === "item_use") {
      /* LOT audio : porte de verrou franchie — glissando triangle descendant G5 -> E5 */
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(440 * Math.pow(2, (81 - 69) / 12), t0);
      o.frequency.exponentialRampToValueAtTime(440 * Math.pow(2, (76 - 69) / 12), t0 + 0.08);
      g.gain.setValueAtTime(0.05, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.12);
      o.connect(g);
      if (this.sfxBus) g.connect(this.sfxBus); else if (this.master) g.connect(this.master);
      o.start(t0); o.stop(t0 + 0.12);
      o.onended = () => { try { o.disconnect(); } catch(e){} try { g.disconnect(); } catch(e){} };
    }
    else if (kind === "run_end") {
      /* LOT audio : fin de partie — double note grave descendante (ne clash plus avec "vote") */
      this.tone(72, t0, 0.09, "triangle", 0.09);
      this.tone(67, t0 + 0.09, 0.09, "triangle", 0.08);
    }
    else if (kind === "ui_open") {
      /* LOT B: triangle doux 600->720 Hz */
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(600, t0);
      o.frequency.exponentialRampToValueAtTime(720, t0 + 0.08);
      g.gain.setValueAtTime(0.06, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.10);
      o.connect(g);
      if (this.sfxBus) g.connect(this.sfxBus); else if (this.master) g.connect(this.master);
      o.start(t0); o.stop(t0 + 0.12);
      o.onended = () => { try { o.disconnect(); } catch(e){} try { g.disconnect(); } catch(e){} };
    }
    else if (kind === "ui_close") {
      /* LOT B: descendant 720->580 Hz */
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(720, t0);
      o.frequency.exponentialRampToValueAtTime(580, t0 + 0.06);
      g.gain.setValueAtTime(0.05, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.08);
      o.connect(g);
      if (this.sfxBus) g.connect(this.sfxBus); else if (this.master) g.connect(this.master);
      o.start(t0); o.stop(t0 + 0.10);
      o.onended = () => { try { o.disconnect(); } catch(e){} try { g.disconnect(); } catch(e){} };
    }
    else if (kind === "ui_select") {
      /* LOT B: triangle ~740 Hz, 0.05s, vol 0.06 */
      this.tone(79, t0, 0.05, "triangle", 0.06);
    }
    else if (kind === "ui_back") {
      /* LOT B: descendant 660->520 Hz triangle, vol 0.05 */
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(660, t0);
      o.frequency.exponentialRampToValueAtTime(520, t0 + 0.05);
      g.gain.setValueAtTime(0.05, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.07);
      o.connect(g);
      if (this.sfxBus) g.connect(this.sfxBus); else if (this.master) g.connect(this.master);
      o.start(t0); o.stop(t0 + 0.09);
      o.onended = () => { try { o.disconnect(); } catch(e){} try { g.disconnect(); } catch(e){} };
    }
    else if (kind === "ui_retry") {
      /* LOT B: triangle ~640 Hz, 0.04s, vol 0.05 */
      this.tone(77, t0, 0.04, "triangle", 0.05);
    }
    else if (kind === "door_move") {
      /* LOT B: bruit bandpass 400-600 Hz + optionnel grave triangle ~39, vol ~0.05 */
      this.noise(t0, 0.12, 0.05, 500, 0.0);
      this.tone(39, t0, 0.08, "triangle", 0.04);
    }
  },
  /* P2-1/P4 : nappe d'ambiance bouclée (1 seul BufferSource + 1 gain max).
     LOT audio : le vent extérieur (ancienne branche else : bruit brun « air » bouclé
     en continu, mixé via le bus SFX donc plus fort que la musique) est RETIRÉ à la
     demande du joueur — jugé très désagréable. Seule subsiste la nappe grave douce
     des lieux intérieurs (oikos/atelier/temple) ; l'extérieur n'a plus de nappe :
     la musique du destin porte l'ambiance. */
  ambBuf(kind) {
    if (!this._ambBufs) this._ambBufs = {};
    if (this._ambBufs[kind]) return this._ambBufs[kind];
    const sr = this.ctx.sampleRate, len = Math.floor(sr * 3);
    const buf = this.ctx.createBuffer(1, len, sr), d = buf.getChannelData(0);
    /* LOT audio : la base (2 sinusoïdes) est modulée par un souffle lent 0,05 Hz
       (période 20 s, bien plus longue que le buffer de 3 s -> pas de boucle audible) ;
       le terme de bruit reste non modulé (grain constant). */
    for (let i = 0; i < len; i++) { const t = i / sr;
      const m = 1 + 0.10 * Math.sin(2 * Math.PI * 0.05 * t);
      d[i] = (0.30 * Math.sin(2 * Math.PI * 90 * t) + 0.10 * Math.sin(2 * Math.PI * 180 * t)) * m + (Math.random() * 2 - 1) * 0.03; }
    this._ambBufs[kind] = buf; return buf;
  },
  setAmbient(bg) { this._ambBG = bg || null; this._applyAmbient(); },
  _applyAmbient() {
    if (!this.ctx) return;
    /* LOT audio : vent retiré — seules les zones intérieures (oikos/atelier/temple)
       gardent leur nappe ; toute autre zone -> null (silence, plus de vent). */
    const kind = (this._ambBG && !store.muted && ({ oikos: 1, atelier: 1, temple: 1 })[this._ambBG]) ? "in" : null;
    if (kind === this._ambKind) return;
    const now = this.ctx.currentTime;
    if (this._ambGain && kind) {
      /* LOT B : crossfade 150-250ms au lieu de stop brutal */
      try { this._ambGain.gain.cancelScheduledValues(now); } catch (e) {}
      this._ambGain.gain.setValueAtTime(this._ambGain.gain.value, now);
      this._ambGain.gain.linearRampToValueAtTime(0.0001, now + 0.18);
      const oldSrc = this._ambSrc;
      const oldGain = this._ambGain;
      this._ambSrc = null;
      this._ambGain = null;
      setTimeout(() => {
        try { if (oldSrc) oldSrc.stop(); } catch (e) {}
        try { if (oldSrc) oldSrc.disconnect(); } catch (e) {}
        try { if (oldGain) oldGain.disconnect(); } catch (e) {}
      }, 250);
    } else if (this._ambSrc) {
      try { this._ambSrc.stop(); } catch (e) {}
      try { this._ambSrc.disconnect(); } catch (e) {}
      this._ambSrc = null;
    }
    if (this._ambGain && !kind) {
      try { this._ambGain.disconnect(); } catch (e) {}
      this._ambGain = null;
    }
    this._ambKind = kind;
    if (!kind) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.ambBuf(kind); src.loop = true;
    const g = this.ctx.createGain(); g.gain.value = 0.0001;
    src.connect(g);
    if (this.sfxBus) g.connect(this.sfxBus); else g.connect(this.master);
    src.start();
    try { g.gain.cancelScheduledValues(now); } catch (e) {}
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.1, now + 0.18); /* ~150-250ms */
    this._ambSrc = src; this._ambGain = g;
  },
  toggleMute() {
    store.muted = !store.muted;
    save();
    this.ensure();
    if (this.master) this.master.gain.value = store.muted ? 0 : 0.7;
    this._applyAmbient(); /* coupe proprement la nappe à la sourdine, la relance au retour */
  }
};
