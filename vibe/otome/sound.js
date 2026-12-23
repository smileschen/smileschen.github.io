/* ============================================================
   🔊 SOUND — tiny Web Audio synth (no audio files needed)
   vibe-coded by Alati & Hermes 🤖💜

   All sounds are generated live with oscillators, so the game
   stays a handful of files and works offline.

   Sound.play('click')  — UI blip
   Sound.play('type')   — soft typing tick (throttled)
   Sound.play('choice') — choice confirm chime
   Sound.play('heart')  — sparkly rising arpeggio (trust up)
   Sound.play('page')   — scene-change whoosh
   Sound.play('good')   — triumphant fanfare
   Sound.play('bad')    — low somber sting
   Sound.play('unlock') — secret-route shimmer
   Sound.music(true/false) — toggle ambient music
   ============================================================ */

const Sound = (() => {
  let ctx = null;
  let sfxGain = null;
  let musicGain = null;
  let musicNodes = [];
  let musicOn = false;
  let sfxVolume = 0.5;
  let lastType = 0;

  // Browsers require a user gesture before audio can start.
  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      sfxGain = ctx.createGain();
      sfxGain.gain.value = sfxVolume;
      sfxGain.connect(ctx.destination);
      musicGain = ctx.createGain();
      musicGain.gain.value = 0.0;
      musicGain.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  // --- helper: one oscillator note ---
  function note(freq, { type = 'sine', dur = 0.15, gain = 0.2, when = 0, slideTo = null, out = null } = {}) {
    const c = ensure(); if (!c) return;
    const t0 = c.currentTime + when;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(out || sfxGain);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }

  // --- helper: filtered noise burst (whoosh / impact) ---
  function noise({ dur = 0.3, gain = 0.15, when = 0, freq = 800, q = 1, type = 'bandpass' } = {}) {
    const c = ensure(); if (!c) return;
    const t0 = c.currentTime + when;
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource(); src.buffer = buf;
    const filt = c.createBiquadFilter(); filt.type = type; filt.frequency.value = freq; filt.Q.value = q;
    const g = c.createGain(); g.gain.value = gain;
    src.connect(filt); filt.connect(g); g.connect(sfxGain);
    src.start(t0);
  }

  const SFX = {
    click()  { note(660, { type: 'triangle', dur: 0.07, gain: 0.18 }); },
    type() {
      const now = performance.now();
      if (now - lastType < 45) return; // throttle so it doesn't rattle
      lastType = now;
      note(1200 + Math.random() * 300, { type: 'square', dur: 0.02, gain: 0.03 });
    },
    choice() { note(523, { type: 'triangle', dur: 0.09, gain: 0.2 }); note(784, { type: 'triangle', dur: 0.12, gain: 0.2, when: 0.07 }); },
    heart()  { [659, 830, 988, 1318].forEach((f, i) => note(f, { type: 'sine', dur: 0.14, gain: 0.16, when: i * 0.06 })); },
    page()   { noise({ dur: 0.25, gain: 0.08, freq: 1200, q: 0.6 }); },
    good()   { [523, 659, 784, 1046, 1318].forEach((f, i) => note(f, { type: 'triangle', dur: 0.22, gain: 0.18, when: i * 0.11 })); },
    bad()    { note(220, { type: 'sawtooth', dur: 0.5, gain: 0.12, slideTo: 110 }); note(165, { type: 'sine', dur: 0.6, gain: 0.12, when: 0.1, slideTo: 82 }); },
    unlock() { [880, 1108, 1318, 1760, 2217].forEach((f, i) => note(f, { type: 'sine', dur: 0.3, gain: 0.1, when: i * 0.09 })); },
  };

  // --- gentle ambient music: slow detuned pad chord ---
  function startMusic() {
    const c = ensure(); if (!c || musicOn) return;
    musicOn = true;
    // A minor-ish pad: A2, C3, E3, G3 — dreamy, otome-night vibes
    const chord = [110, 130.8, 164.8, 196];
    chord.forEach((f, idx) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      const lfo = c.createOscillator();
      const lfoGain = c.createGain();
      osc.type = 'sine';
      osc.frequency.value = f;
      osc.detune.value = (idx % 2 === 0 ? 4 : -4);
      g.gain.value = 0.05;
      // slow shimmer
      lfo.type = 'sine'; lfo.frequency.value = 0.08 + idx * 0.03;
      lfoGain.gain.value = 0.03;
      lfo.connect(lfoGain); lfoGain.connect(g.gain);
      osc.connect(g); g.connect(musicGain);
      osc.start(); lfo.start();
      musicNodes.push(osc, lfo);
    });
    musicGain.gain.cancelScheduledValues(c.currentTime);
    musicGain.gain.setValueAtTime(0.0001, c.currentTime);
    musicGain.gain.exponentialRampToValueAtTime(0.6, c.currentTime + 2);
  }

  function stopMusic() {
    if (!ctx) return;
    musicOn = false;
    musicGain.gain.cancelScheduledValues(ctx.currentTime);
    musicGain.gain.setValueAtTime(musicGain.gain.value, ctx.currentTime);
    musicGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1);
    const old = musicNodes; musicNodes = [];
    setTimeout(() => old.forEach(n => { try { n.stop(); } catch (e) {} }), 1200);
  }

  return {
    unlockAudio: ensure,
    play(name) { const c = ensure(); if (!c) return; (SFX[name] || SFX.click)(); },
    setSfxVolume(v) { sfxVolume = v; if (sfxGain) sfxGain.gain.value = v; },
    music(on) { on ? startMusic() : stopMusic(); },
    get musicOn() { return musicOn; },
  };
})();