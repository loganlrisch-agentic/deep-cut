// Crowd Control's sound: an original 8-bit theme song that grows with the crowd's mood, plus short effects.
// Everything is made in the browser with the Web Audio API (no recordings, no music files).
// Sound is on by default and starts on the first touch (browsers don't allow it sooner); the speaker button
// turns it off, and the choice is remembered.
(function () {
  'use strict';
  const KEY = 'deepcut:v1:sound';
  const UNLOCK = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'];
  const MASTER = 0.16; // keep it quiet
  let ctx = null;
  let master = null;
  let beatBus = null;
  let noiseBuf = null;
  let waves = null;
  let on = false;
  let beatSec = 0.46;
  let energy = 50;
  let timer = null;
  let nextTime = 0;
  let holdUntil = 0; // the beat drops out briefly after a record scratch

  // Builds the sound graph on an audio context (the live one, or an offline one for rendering a preview).
  function wire(ac) {
    ctx = ac;
    const comp = ctx.createDynamicsCompressor();
    master = ctx.createGain();
    master.gain.value = MASTER;
    master.connect(comp);
    comp.connect(ctx.destination);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 7000;
    beatBus = ctx.createGain();
    beatBus.gain.value = 0.8;
    beatBus.connect(lp);
    lp.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i += 1) d[i] = Math.random() * 2 - 1;
    // Pulse waves, the sound of an 8-bit console: a wide one for the tune, a thin one for the sparkle.
    const pulseWave = (duty) => {
      const re = new Float32Array(32), im = new Float32Array(32);
      for (let k = 1; k < 32; k += 1) re[k] = (2 / (k * Math.PI)) * Math.sin(k * Math.PI * duty);
      return ctx.createPeriodicWave(re, im);
    };
    waves = { lead: pulseWave(0.25), thin: pulseWave(0.125) };
  }
  function setup() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    wire(new AC());
    return true;
  }

  function env(g, t, peak, attack, decay) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  }
  function noise(t, dur) {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    src.start(t, Math.random() * 0.5, dur + 0.05);
    return src;
  }

  // ---- The Crowd Control theme: an original 8-bit tune, written out note by note. ----
  // Each bar is 16 steps. "E5:2" is the note E5 held for 2 steps; "_" is a rest.
  const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const midi = (n) => { const m = /^([A-G])(#?)(\d)$/.exec(n); return 12 * (Number(m[3]) + 1) + SEMI[m[1]] + (m[2] ? 1 : 0); };
  const hz = (m) => 440 * 2 ** ((m - 69) / 12);
  let badBars = 0;
  const bars = (list) => list.map((text) => {
    const out = new Array(16).fill(null);
    let at = 0;
    for (const tok of text.split(' ')) { const [n, d] = tok.split(':'); if (n !== '_' && at < 16) out[at] = { m: midi(n), d: Number(d) }; at += Number(d); }
    if (at !== 16) badBars += 1;
    return out;
  });
  // Chords: the bass note, then the three notes of the chord.
  const CH = { C: [48, 60, 64, 67], Am: [45, 57, 60, 64], F: [41, 53, 57, 60], G: [43, 55, 59, 62], Em: [40, 52, 55, 59] };
  const HOOK = ['E5:2 G5:1 E5:1 _:1 C5:1 D5:2 E5:2 _:2 G5:2 _:2', 'A5:2 G5:1 E5:1 _:1 C5:1 D5:2 E5:4 _:4', 'F5:2 A5:1 F5:1 _:1 C5:1 D5:2 F5:2 _:2 A5:2 _:2'];
  const TURN = 'G5:1 G5:1 _:1 G5:1 _:1 G5:1 _:2 A5:2 B5:2 D6:2 _:2';
  const SONG = [
    // The ident: four rising notes and an answer. It plays whenever sound comes on.
    { name: 'intro', chords: ['C', 'G'], lead: bars(['C5:1 E5:1 G5:1 C6:1 _:2 G5:1 C6:1 E6:4 _:4', TURN]) },
    // The hook.
    { name: 'A', chords: ['C', 'Am', 'F', 'G', 'C', 'Am', 'F', 'G'], lead: bars([...HOOK, 'G5:2 B5:2 D6:2 B5:1 G5:1 _:1 A5:1 B5:2 C6:4', ...HOOK, 'D6:2 B5:2 G5:2 B5:2 C6:3 _:1 C6:2 _:2']) },
    // The answer: longer notes that climb, then the run back into the hook.
    { name: 'B', chords: ['F', 'G', 'Em', 'Am', 'F', 'G', 'C', 'G'], lead: bars([
      'A5:3 C6:3 A5:2 F5:4 _:2 F5:1 G5:1', 'B5:3 D6:3 B5:2 G5:4 _:2 G5:1 A5:1', 'G5:3 B5:3 G5:2 E5:4 _:2 E5:1 G5:1', 'A5:2 _:1 A5:1 C6:2 A5:2 E6:4 _:4',
      'A5:3 C6:3 A5:2 F5:4 _:2 F5:1 G5:1', 'B5:3 D6:3 B5:2 G5:4 _:2 G5:1 A5:1', 'C6:2 G5:2 E5:2 G5:2 C6:2 E6:2 G6:4', TURN]) },
  ];
  const pos = { sec: 0, bar: 0, step: 0 };
  const restart = () => { pos.sec = 0; pos.bar = 0; pos.step = 0; };

  function tone(t, m, dur, vol, wave, vibrato, bend) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    if (typeof wave === 'string') o.type = wave; else o.setPeriodicWave(wave);
    if (bend) { o.frequency.setValueAtTime(hz(m - 1), t); o.frequency.exponentialRampToValueAtTime(hz(m), t + 0.035); } else o.frequency.setValueAtTime(hz(m), t);
    if (vibrato) {
      const l = ctx.createOscillator(); const lg = ctx.createGain();
      l.frequency.value = 6; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(hz(m) * 0.012, t + dur * 0.6);
      l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + dur + 0.05);
    }
    const end = t + Math.max(0.03, dur - 0.012);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.004);
    g.gain.linearRampToValueAtTime(vol * 0.55, end);
    g.gain.linearRampToValueAtTime(0.0001, end + 0.01);
    o.connect(g).connect(beatBus);
    o.start(t);
    o.stop(end + 0.03);
  }
  function kick(t, vol) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(170, t);
    o.frequency.exponentialRampToValueAtTime(46, t + 0.11);
    env(g, t, vol, 0.003, 0.15);
    o.connect(g).connect(beatBus);
    o.start(t);
    o.stop(t + 0.2);
  }
  function drum(t, vol, freq, decay) {
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = freq;
    const g = ctx.createGain();
    env(g, t, vol, 0.002, decay);
    noise(t, decay + 0.03).connect(hp).connect(g).connect(beatBus);
  }

  // Plays one step (a sixteenth of a bar). The band grows with the crowd: a lonely, low version of the tune
  // on an empty floor, then drums, then offbeat chords and an echo, then the full sparkle on a packed one.
  function tickMain(t, sec) {
    const S = SONG[pos.sec];
    const s = pos.step;
    const ch = CH[S.chords[pos.bar]];
    const e = energy;
    const lastBar = pos.bar === S.chords.length - 1;
    const n = S.lead[pos.bar][s];
    if (n) {
      if (e < 20) tone(t, n.m - 12, n.d * sec, 0.2, 'triangle', false);
      else {
        tone(t, n.m, n.d * sec, 0.26, waves.lead, n.d >= 4);
        if (e >= 45) tone(t + sec * 3, n.m, Math.min(n.d, 2) * sec, 0.07, waves.thin, false);
      }
    }
    // Bass: bounces between the low note and the one an octave up.
    if (s % 2 === 0) {
      const i = s / 2;
      if (e >= 20 || i % 4 === 0) tone(t, ch[0] + 12 + (i === 7 ? 7 : i % 2 ? 12 : 0), sec * 1.7, 0.42, 'triangle', false);
    }
    if (e >= 70) tone(t, ch[1 + [0, 1, 2, 1][s % 4]] + (s % 8 >= 4 ? 24 : 12), sec * 0.9, 0.055, waves.thin, false);
    else if (e >= 45 && s % 4 === 2) for (let k = 1; k <= 3; k += 1) tone(t, ch[k] + 12, sec * 0.9, 0.05, waves.thin, false);
    // Drums.
    const fill = lastBar && s >= 12 && e >= 45;
    if (s % 8 === 0 || (s === 10 && e >= 45)) kick(t, 0.75);
    if ((s % 8 === 4 && e >= 20) || fill) drum(t, fill ? 0.2 + (s - 12) * 0.04 : 0.3, 1400, 0.09);
    if (e >= 70 ? true : e >= 45 && s % 2 === 0) drum(t, s % 4 === 2 ? 0.1 : 0.055, 7000, 0.03);
  }
  // ---- Two more versions of the same tune ----
  // Down: the score is at zero or below. The tune turns minor and slow, with half the band gone home.
  const minor = (m) => ([4, 9, 11].includes(m % 12) ? m - 1 : m);
  const CH_DOWN = { C: [48, 60, 63, 67], Am: [44, 56, 60, 63], F: [41, 53, 56, 60], G: [43, 55, 58, 62], Em: [39, 51, 55, 58] };
  function tickDown(t, sec) {
    const S = SONG[pos.sec];
    const s = pos.step;
    const ch = CH_DOWN[S.chords[pos.bar]];
    const n = S.lead[pos.bar][s];
    if (n) tone(t, minor(n.m), n.d * sec * 1.05, 0.2, waves.thin, n.d >= 2);
    if (s === 0) tone(t, ch[0] + 12, sec * 7, 0.4, 'triangle', false);
    if (s === 8) tone(t, ch[0] + 19, sec * 5, 0.3, 'triangle', false);
    if (s % 4 === 2) tone(t, ch[1 + ((s - 2) / 4) % 3] + 12, sec * 2.4, 0.07, 'triangle', false);
    if (s === 0) kick(t, 0.5);
    if (s === 8) drum(t, 0.12, 2400, 0.05);
  }
  // Funk: the score has passed 450. Swung sixteenths, slap bass, seventh chords, ghost notes and a cowbell.
  const CH_FUNK = { C: [48, 64, 67, 70], Am: [45, 60, 64, 67], F: [41, 57, 60, 63], G: [43, 59, 62, 65], Em: [40, 55, 59, 62] };
  const SLAP = [0, null, null, 0, null, 12, null, null, 0, null, 10, 12, null, 7, null, 10];
  const CLAV = [0, 0, 1, 0, 0, 1, 0, 2, 0, 0, 1, 0, 0, 2, 0, 1]; // 1 = a chord chop, 2 = a louder one
  function cowbell(t) {
    [800, 540].forEach((f) => {
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.type = 'square'; o.frequency.value = f;
      env(g, t, 0.05, 0.002, 0.07);
      o.connect(g).connect(beatBus); o.start(t); o.stop(t + 0.1);
    });
  }
  function tickFunk(t, sec) {
    const S = SONG[pos.sec];
    const s = pos.step;
    const ch = CH_FUNK[S.chords[pos.bar]];
    const lastBar = pos.bar === S.chords.length - 1;
    const n = S.lead[pos.bar][s];
    if (n) {
      tone(t, n.m, n.d * sec * 0.92, 0.24, waves.lead, n.d >= 4, n.d >= 2);
      tone(t, n.m + 12, Math.min(n.d, 2) * sec * 0.8, 0.06, waves.thin, false, true);
      tone(t + sec * 3, n.m, sec, 0.05, waves.thin, false);
    }
    if (SLAP[s] !== null) {
      const pop = SLAP[s] >= 10;
      tone(t, ch[0] + 12 + SLAP[s], sec * (pop ? 0.6 : 1.3), 0.42, 'triangle', false, !pop);
      tone(t, ch[0] + 12 + SLAP[s], sec * (pop ? 0.4 : 0.8), pop ? 0.1 : 0.07, waves.lead, false);
    }
    if (CLAV[s]) for (let k = 1; k <= 3; k += 1) tone(t, ch[k] + 12, sec * 0.45, CLAV[s] === 2 ? 0.07 : 0.045, waves.thin, false);
    const fill = lastBar && s >= 10;
    if ([0, 7, 8, 10].includes(s)) kick(t, 0.8);
    if (s % 8 === 4) { drum(t, 0.3, 1400, 0.1); drum(t + 0.012, 0.14, 900, 0.12); }
    else if (s === 9 || s === 15 || fill) drum(t, fill ? 0.12 + (s - 10) * 0.03 : 0.07, 1400, 0.05);
    drum(t, s % 4 === 2 ? 0.11 : 0.05, 7000, s % 4 === 2 ? 0.09 : 0.025);
    if (s % 4 === 0) cowbell(t);
  }

  let mode = 'main';   // which version is playing
  let wanted = 'main'; // the version the score calls for; it takes over at the next bar line
  const stepSec = () => (mode === 'down' ? 0.62 : mode === 'funk' ? 0.5 : beatSec) / 4;
  function tick(t, sec) {
    if (pos.step === 0 && wanted !== mode) {
      mode = wanted;
      // A short signal for the change: a climbing run into the funk, a sinking one into the low version.
      if (mode === 'funk') ['C5', 'E5', 'G5', 'A5', 'C6', 'E6'].forEach((x, k) => tone(t + k * 0.05, midi(x), 0.06, 0.12, waves.thin, false));
      if (mode === 'down') ['G5', 'F5', 'D5', 'C5'].forEach((x, k) => tone(t + k * 0.11, midi(x), 0.12, 0.1, 'triangle', false));
    }
    if (mode === 'funk') tickFunk(t + (pos.step % 2 ? stepSec() * 0.2 : 0), stepSec());
    else if (mode === 'down') tickDown(t, stepSec());
    else tickMain(t, sec);
  }
  function advance() {
    pos.step += 1;
    if (pos.step < 16) return;
    pos.step = 0;
    pos.bar += 1;
    if (pos.bar < SONG[pos.sec].chords.length) return;
    pos.bar = 0;
    pos.sec = pos.sec >= SONG.length - 1 ? 1 : pos.sec + 1; // the intro plays once, then the hook and its answer go round
  }

  function schedule() {
    if (!ctx) return;
    while (nextTime < ctx.currentTime + 0.12) {
      if (nextTime >= holdUntil) { tick(nextTime, stepSec()); advance(); }
      nextTime += stepSec();
    }
  }
  function startBeat(fromTop) {
    if (timer || !on || !setup()) return;
    if (fromTop) restart();
    nextTime = ctx.currentTime + 0.06;
    timer = setInterval(schedule, 25);
  }
  function stopBeat() { if (timer) { clearInterval(timer); timer = null; } }

  // ---- Effects ----
  function cheer(size = 1) {
    if (!on || !setup()) return;
    const t = ctx.currentTime;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1100;
    bp.Q.value = 0.6;
    const g = ctx.createGain();
    env(g, t, 0.35 * size, 0.25, 1.1 * size);
    noise(t, 1.5 * size).connect(bp).connect(g).connect(master);
    // A couple of soft "woo" whistles on top.
    for (let k = 0; k < Math.round(2 * size); k += 1) {
      const o = ctx.createOscillator();
      const og = ctx.createGain();
      const s = t + 0.15 + k * 0.22;
      o.type = 'sine';
      o.frequency.setValueAtTime(700 + Math.random() * 300, s);
      o.frequency.exponentialRampToValueAtTime(1300 + Math.random() * 300, s + 0.35);
      env(og, s, 0.05 * size, 0.05, 0.35);
      o.connect(og).connect(master);
      o.start(s);
      o.stop(s + 0.45);
    }
  }
  function scratch() {
    if (!on || !setup()) return;
    const t = ctx.currentTime;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 4;
    bp.frequency.setValueAtTime(300, t);
    bp.frequency.exponentialRampToValueAtTime(2600, t + 0.12);
    bp.frequency.exponentialRampToValueAtTime(500, t + 0.32);
    const g = ctx.createGain();
    env(g, t, 0.7, 0.01, 0.32);
    noise(t, 0.4).connect(bp).connect(g).connect(master);
    holdUntil = t + 1.4;
  }
  // The power cuts out (the Hurricane Party): the theme dies with a falling buzz and a roll of thunder, and comes
  // back with a rising hum when the lights do.
  function powerCut(ms = 2000) {
    if (!on || !setup()) return;
    const t = ctx.currentTime;
    const back = t + ms / 1000;
    holdUntil = Math.max(holdUntil, back);
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(180, t);
    o.frequency.exponentialRampToValueAtTime(28, t + 0.7);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 900;
    const g = ctx.createGain();
    env(g, t, 0.22, 0.01, 0.7);
    o.connect(lp).connect(g).connect(master);
    o.start(t);
    o.stop(t + 0.75);
    const rumble = ctx.createBiquadFilter();
    rumble.type = 'lowpass';
    rumble.frequency.setValueAtTime(420, t + 0.3);
    rumble.frequency.exponentialRampToValueAtTime(80, t + 2);
    const rg = ctx.createGain();
    rg.gain.setValueAtTime(0.0001, t + 0.3);
    rg.gain.exponentialRampToValueAtTime(0.7, t + 0.42);
    rg.gain.exponentialRampToValueAtTime(0.0001, t + 2.1);
    noise(t + 0.3, 1.9).connect(rumble).connect(rg).connect(master);
    const u = ctx.createOscillator();
    u.type = 'square';
    u.frequency.setValueAtTime(55, back - 0.3);
    u.frequency.exponentialRampToValueAtTime(220, back);
    const ug = ctx.createGain();
    env(ug, back - 0.3, 0.05, 0.25, 0.12);
    u.connect(ug).connect(master);
    u.start(back - 0.3);
    u.stop(back + 0.15);
  }
  function aww() {
    if (!on || !setup()) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(420, t);
    o.frequency.exponentialRampToValueAtTime(210, t + 0.7);
    env(g, t, 0.12, 0.08, 0.7);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + 0.85);
  }
  function crickets() {
    if (!on || !setup()) return;
    const t = ctx.currentTime;
    for (let k = 0; k < 6; k += 1) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      const s = t + 0.1 + k * 0.16 + (k > 2 ? 0.4 : 0);
      o.frequency.value = 4400;
      env(g, s, 0.03, 0.005, 0.05);
      o.connect(g).connect(master);
      o.start(s);
      o.stop(s + 0.08);
    }
  }
  function siren() {
    if (!on || !setup()) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1500;
    o.type = 'triangle';
    for (let k = 0; k < 6; k += 1) o.frequency.setValueAtTime(k % 2 ? 460 : 620, t + k * 0.3);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.14, t + 0.08);
    g.gain.setValueAtTime(0.14, t + 1.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.9);
    o.connect(lp).connect(g).connect(master);
    o.start(t);
    o.stop(t + 2);
    holdUntil = t + 30; // the party is over
  }
  function fanfare() {
    if (!on || !setup()) return;
    const t = ctx.currentTime;
    // The first notes of the theme, played fast, landing on a high C.
    ['E5', 'G5', 'E5', 'C5', 'D5', 'E5', 'G5', 'C6'].forEach((n, k) => tone(t + k * 0.09, midi(n), k === 7 ? 0.7 : 0.085, 0.3, waves.lead, k === 7));
    [60, 64, 67].forEach((m) => tone(t + 0.63, m, 0.7, 0.08, waves.thin, false));
  }
  // A big ship's horn: two low notes together, swelling in and fading out.
  function horn() {
    if (!on || !setup()) return;
    const t = ctx.currentTime;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 700;
    lp.connect(master);
    [110, 138.6].forEach((f) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.22, t + 0.12);
      g.gain.setValueAtTime(0.22, t + 1.1);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);
      o.connect(g).connect(lp);
      o.start(t);
      o.stop(t + 1.6);
    });
  }
  // Glasses clinking (a level on the champagne tower) or smashing (when it falls).
  function glass(smash = false) {
    if (!on || !setup()) return;
    const t = ctx.currentTime;
    const notes = smash ? [2637, 3136, 2349, 3520, 2793, 3951] : [2637, 3520];
    notes.forEach((f, k) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      const s = t + k * (smash ? 0.045 : 0.09);
      o.type = 'sine';
      o.frequency.value = f;
      env(g, s, smash ? 0.08 : 0.06, 0.002, 0.35);
      o.connect(g).connect(master);
      o.start(s);
      o.stop(s + 0.5);
    });
    if (smash) {
      const g = ctx.createGain();
      env(g, t, 0.2, 0.005, 0.4);
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 3000;
      noise(t, 0.5).connect(hp).connect(g).connect(master);
    }
  }
  function riser() {
    if (!on || !setup()) return;
    const t = ctx.currentTime;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 2;
    bp.frequency.setValueAtTime(400, t);
    bp.frequency.exponentialRampToValueAtTime(3200, t + 0.9);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.25, t + 0.85);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.05);
    noise(t, 1.1).connect(bp).connect(g).connect(master);
  }

  // A jet flyover: a low roar that swells as the jets pass overhead and fades away.
  function jets() {
    if (!on || !setup()) return;
    const t = ctx.currentTime;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(300, t);
    lp.frequency.exponentialRampToValueAtTime(1400, t + 1.6);
    lp.frequency.exponentialRampToValueAtTime(250, t + 3.4);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.5, t + 1.5);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 3.6);
    noise(t, 3.7).connect(lp).connect(g).connect(master);
  }

  window.CCSound = {
    get on() { return on; },
    get playing() { return Boolean(on && timer && ctx && ctx.state === 'running'); },
    // Sound is on unless the player has turned it off.
    init() {
      try { on = window.localStorage.getItem(KEY) !== 'off'; } catch { on = true; }
      // Browsers hold audio back until the page is touched, clicked or typed in. Try straight away (some allow it),
      // and otherwise start the theme on the very first touch, wherever it lands.
      const unlock = () => {
        if (!on) return;
        if (!setup()) return;
        if (ctx.state !== 'running' && ctx.resume) ctx.resume().catch(() => {});
        startBeat(nextTime === 0);
        if (ctx.state === 'running') UNLOCK.forEach((ev) => document.removeEventListener(ev, unlock, true));
      };
      UNLOCK.forEach((ev) => document.addEventListener(ev, unlock, true));
      try { unlock(); } catch { /* wait for a touch */ }
      return on;
    },
    // Turning sound on has to happen in a tap, so browsers allow it.
    toggle() {
      on = !on;
      try { window.localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* not saved */ }
      if (on) { setup(); startBeat(true); } else stopBeat();
      return on;
    },
    // Browsers only allow audio after a tap; the page calls this on the first tap if sound was left on.
    wake() { if (on) { setup(); startBeat(!timer && nextTime === 0); } },
    // The stage sends the crowd's pace; the theme stays between about 107 and 150 beats a minute so it is always the same tune.
    // Which version of the theme plays. Before the first pick (and on the home screen) it is the main theme.
    // After that: zero points or fewer turns it minor and slow, 450 or more turns it into the funk version.
    mood({ playing = false, picks = 0, score = 0 } = {}) { wanted = !playing || !picks ? 'main' : score <= 0 ? 'down' : score >= 450 ? 'funk' : 'main'; return wanted; },
    tempo(sec, e) { beatSec = Math.min(0.56, Math.max(0.4, sec || beatSec)); energy = typeof e === 'number' ? e : energy; },
    reaction(tier) {
      if (tier === 'FLOOR_FILLER') cheer(1.2);
      else if (tier === 'CROWD_PLEASER') cheer(0.8);
      else if (tier === 'SOLID_PICK') cheer(0.45);
      else if (tier === 'MIXED_REACTION') aww();
      else if (tier === 'CLEARED_THE_FLOOR') crickets();
      else if (tier === 'TRAINWRECK') { scratch(); setTimeout(aww, 350); }
      else if (tier === 'RIOT') { scratch(); setTimeout(siren, 400); }
    },
    cheer, scratch, fanfare, riser, horn, glass, siren, jets, powerCut,
    // For tests: how many bars of the theme don't add up to 16 steps, and how long one loop is.
    theme: { badBars: () => badBars, sections: SONG.map((x) => [x.name, x.chords.length, x.lead.length]) },
    // Renders the theme without playing it (for previews and tests). moodAt(seconds) gives the crowd's energy.
    async render(seconds, moodAt, modeAt) {
      const OC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      const live = { ctx, master, beatBus, noiseBuf, waves, energy, p: { ...pos }, holdUntil, mode, wanted };
      wire(new OC(1, Math.ceil(44100 * seconds), 44100));
      restart(); holdUntil = 0;
      mode = 'main'; wanted = 'main';
      for (let t = 0.05; t < seconds - 0.3; t += stepSec()) { energy = moodAt ? moodAt(t) : 60; if (modeAt) wanted = modeAt(t); tick(t, stepSec()); advance(); }
      const buf = await ctx.startRendering();
      ({ ctx, master, beatBus, noiseBuf, waves, energy, holdUntil, mode, wanted } = live); Object.assign(pos, live.p);
      return buf.getChannelData(0);
    },
    chant() { cheer(0.7); setTimeout(() => cheer(0.8), 700); setTimeout(() => cheer(1), 1400); },
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopBeat(); else if (on && ctx) startBeat(); });
})();
