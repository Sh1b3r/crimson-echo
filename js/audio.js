window.EchoGame = window.EchoGame || {};

window.EchoGame.Audio = (function () {
  let ctx = null;
  let muted = false;
  let lastEchoTime = 0;
  let lastResTime = 0;
  let lastPortalTime = 0;
  let lastAmpTime = 0;
  let lastSplitTime = 0;
  let lastDecoyTime = 0;
  let lastWallTickTime = 0;
  let unlocked = false;

  // Procedural ambient chamber drone + subtle rain static
  let ambientGain = null;
  let ambientStarted = false;

  function unlock() {
    if (unlocked) return;
    unlocked = true;
    ensureContext();
    startAmbient();
    document.removeEventListener('pointerdown', unlock, true);
    document.removeEventListener('keydown', unlock, true);
    document.removeEventListener('touchstart', unlock, true);
  }

  document.addEventListener('pointerdown', unlock, true);
  document.addEventListener('keydown', unlock, true);
  document.addEventListener('touchstart', unlock, true);

  function ensureContext() {
    if (!unlocked) return false;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
    return !!ctx;
  }

  function startAmbient() {
    if (ambientStarted || !ctx) return;
    ambientStarted = true;
    try {
      ambientGain = ctx.createGain();
      ambientGain.gain.setValueAtTime(muted ? 0 : 0.032, ctx.currentTime);
      ambientGain.connect(ctx.destination);

      // Deep dark drone (55 Hz + 82.4 Hz)
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const droneFilter = ctx.createBiquadFilter();
      droneFilter.type = 'lowpass';
      droneFilter.frequency.setValueAtTime(160, ctx.currentTime);

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(55, ctx.currentTime);
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(82.4, ctx.currentTime);

      const osc2Gain = ctx.createGain();
      osc2Gain.gain.setValueAtTime(0.35, ctx.currentTime);

      osc1.connect(droneFilter);
      osc2.connect(osc2Gain);
      osc2Gain.connect(droneFilter);
      droneFilter.connect(ambientGain);

      osc1.start();
      osc2.start();

      // Soft filtered rain/static whisper
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuf = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const out = noiseBuf.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) out[i] = (Math.random() * 2 - 1) * 0.25;

      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuf;
      noise.loop = true;

      const rainFilter = ctx.createBiquadFilter();
      rainFilter.type = 'bandpass';
      rainFilter.frequency.setValueAtTime(1100, ctx.currentTime);
      rainFilter.Q.setValueAtTime(0.7, ctx.currentTime);

      const rainGain = ctx.createGain();
      rainGain.gain.setValueAtTime(0.16, ctx.currentTime);

      noise.connect(rainFilter);
      rainFilter.connect(rainGain);
      rainGain.connect(ambientGain);
      noise.start();
    } catch (e) {}
  }

  function playPulse(power) {
    if (muted) return;
    ensureContext();
    if (!ctx) return;

    const p = typeof power === 'number' ? power : 1.0;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = p > 1.05 ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(580 + p * 120, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.35 + p * 0.08);

    const vol = Math.min(0.2, 0.07 + p * 0.08);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.44);
  }

  function playResonator() {
    if (muted) return;
    const nowMs = performance.now();
    if (nowMs - lastResTime < 140) return;
    lastResTime = nowMs;
    ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(1320, now + 0.16);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  function playPortal() {
    if (muted) return;
    const nowMs = performance.now();
    if (nowMs - lastPortalTime < 150) return;
    lastPortalTime = nowMs;
    ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.14);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  function playAmplifier() {
    if (muted) return;
    const nowMs = performance.now();
    if (nowMs - lastAmpTime < 140) return;
    lastAmpTime = nowMs;
    ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(720, now);
    osc.frequency.exponentialRampToValueAtTime(1440, now + 0.1);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  function playSplitter() {
    if (muted) return;
    const nowMs = performance.now();
    if (nowMs - lastSplitTime < 140) return;
    lastSplitTime = nowMs;
    ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    [1040, 1318].forEach(function (f, i) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.03);
      gain.gain.setValueAtTime(0.04, now + i * 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.03 + 0.09);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.03);
      osc.stop(now + i * 0.03 + 0.1);
    });
  }

  function playSwitch() {
    if (muted) return;
    ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    [330, 550].forEach(function (freq, i) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, now + i * 0.06);
      gain.gain.setValueAtTime(0.05, now + i * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.12);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 0.13);
    });
  }

  function playEcho(energy) {
    if (muted) return;
    const nowMs = performance.now();
    if (nowMs - lastEchoTime < 75) return;
    lastEchoTime = nowMs;
    ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const baseFreq = 1350 + Math.random() * 650;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.8, now + 0.08);
    const vol = Math.min(0.045, 0.015 + energy * 0.03);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.09);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  function playDecoyEcho() {
    if (muted) return;
    const nowMs = performance.now();
    if (nowMs - lastDecoyTime < 120) return;
    lastDecoyTime = nowMs;
    ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(240 + Math.random() * 80, now);
    gain.gain.setValueAtTime(0.02, now);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.07);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  function playSuccess() {
    if (muted) return;
    ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach(function (freq, idx) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.065);
      gain.gain.setValueAtTime(0.085, now + idx * 0.065);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.065 + 0.26);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.065);
      osc.stop(now + idx * 0.065 + 0.28);
    });
  }

  function playError() {
    if (muted) return;
    ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.linearRampToValueAtTime(110, now + 0.18);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.21);
  }

  function playWallGrab() {
    if (muted) return;
    ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(480, now + 0.045);
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  function playWallRotate() {
    if (muted) return;
    const nowMs = performance.now();
    if (nowMs - lastWallTickTime < 45) return;
    lastWallTickTime = nowMs;
    ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(390, now + 0.03);
    gain.gain.setValueAtTime(0.03, now);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.035);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.04);
  }

  function playAchievement() {
    if (muted) return;
    ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [587.33, 880, 1174.66].forEach(function (f, i) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + i * 0.08);
      gain.gain.setValueAtTime(0.07, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.08 + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.32);
    });
  }

  function toggleMute() {
    muted = !muted;
    if (ambientGain && ctx) {
      ambientGain.gain.setTargetAtTime(muted ? 0 : 0.032, ctx.currentTime, 0.08);
    }
    return muted;
  }

  function isMuted() {
    return muted;
  }

  return {
    playPulse: playPulse,
    playResonator: playResonator,
    playPortal: playPortal,
    playAmplifier: playAmplifier,
    playSplitter: playSplitter,
    playSwitch: playSwitch,
    playEcho: playEcho,
    playDecoyEcho: playDecoyEcho,
    playWallGrab: playWallGrab,
    playWallRotate: playWallRotate,
    playAchievement: playAchievement,
    playSuccess: playSuccess,
    playError: playError,
    toggleMute: toggleMute,
    isMuted: isMuted
  };
})();
