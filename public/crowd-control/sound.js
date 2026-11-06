// Crowd Control's sound: a soft beat that follows the crowd's mood, plus short, quiet effects.
// Everything is made in the browser with the Web Audio API (no recordings, no music files).
// Sound starts off; the player turns it on with the speaker button, and the choice is remembered.
(function () {
  'use strict';
  const KEY = 'deepcut:v1:sound';
  const MASTER = 0.16; // keep it quiet
  let ctx = null;
  let master = null;
  let beatBus = null;
  let noiseBuf = null;
  let on = false;
  let beatSec = 0.46;
  let energy = 50;
  let timer = null;
  let nextTime = 0;
  let step = 0;
  let holdUntil = 0; // the beat drops out briefly after a record scratch

  function setup() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor();
    master = ctx.createGain();
    master.gain.value = MASTER;
    master.connect(comp);
    comp.connect(ctx.destination);
    // The beat runs through a low-pass filter so it stays soft and warm.
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2400;
    beatBus = ctx.createGain();
    beatBus.gain.value = 0.8;
    beatBus.connect(lp);
    lp.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i += 1) d[i] = Math.random() * 2 - 1;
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

  function kick(t, vol) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.setValueAtTime(110, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
    env(g, t, vol, 0.004, 0.2);
    o.connect(g).connect(beatBus);
    o.start(t);
    o.stop(t + 0.25);
  }
  function hat(t, vol) {
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 7000;
    const g = ctx.createGain();
    env(g, t, vol, 0.002, 0.04);
    noise(t, 0.06).connect(hp).connect(g).connect(beatBus);
  }

  function schedule() {
    if (!ctx) return;
    while (nextTime < ctx.currentTime + 0.12) {
      const t = nextTime;
      if (t >= holdUntil) {
        const mood = energy / 100;
        if (energy >= 20 || step % 2 === 0) kick(t, 0.45 + mood * 0.45);
        if (energy >= 45) hat(t + beatSec / 2, 0.06 + mood * 0.08);
      }
      nextTime += beatSec;
      step += 1;
    }
  }
  function startBeat() {
    if (timer || !on || !setup()) return;
    nextTime = ctx.currentTime + 0.05;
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
    [523.25, 659.25, 783.99, 1046.5].forEach((f, k) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      const s = t + k * 0.13;
      o.type = 'triangle';
      o.frequency.value = f;
      env(g, s, 0.16, 0.01, k === 3 ? 0.7 : 0.22);
      o.connect(g).connect(master);
      o.start(s);
      o.stop(s + 0.9);
    });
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
    init() { try { on = window.localStorage.getItem(KEY) === 'on'; } catch { on = false; } return on; },
    // Turning sound on has to happen in a tap, so browsers allow it.
    toggle() {
      on = !on;
      try { window.localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* not saved */ }
      if (on) { setup(); startBeat(); } else stopBeat();
      return on;
    },
    // Browsers only allow audio after a tap; the page calls this on the first tap if sound was left on.
    wake() { if (on) { setup(); startBeat(); } },
    tempo(sec, e) { beatSec = sec || beatSec; energy = typeof e === 'number' ? e : energy; },
    reaction(tier) {
      if (tier === 'FLOOR_FILLER') cheer(1.2);
      else if (tier === 'CROWD_PLEASER') cheer(0.8);
      else if (tier === 'SOLID_PICK') cheer(0.45);
      else if (tier === 'MIXED_REACTION') aww();
      else if (tier === 'CLEARED_THE_FLOOR') crickets();
      else if (tier === 'TRAINWRECK') { scratch(); setTimeout(aww, 350); }
      else if (tier === 'RIOT') { scratch(); setTimeout(siren, 400); }
    },
    cheer, scratch, fanfare, riser, horn, glass, siren, jets,
    chant() { cheer(0.7); setTimeout(() => cheer(0.8), 700); setTimeout(() => cheer(1), 1400); },
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopBeat(); else if (on && ctx) startBeat(); });
})();
