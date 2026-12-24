const AUDIO_KEY = "xenora7-audio-v1";
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

let saved = {};
try {
  saved = JSON.parse(localStorage.getItem(AUDIO_KEY) || "{}");
} catch {
  saved = {};
}

export const prefs = {
  muted: Boolean(saved.muted),
  master: typeof saved.master === "number" ? clamp(saved.master, 0, 1) : 0.72,
  music: typeof saved.music === "number" ? clamp(saved.music, 0, 1) : 0.55,
  sfx: typeof saved.sfx === "number" ? clamp(saved.sfx, 0, 1) : 0.85,
};

function persist() {
  try {
    localStorage.setItem(AUDIO_KEY, JSON.stringify(prefs));
  } catch {}
}

let ctx,
  masterGain,
  underwaterFilter,
  musicBus,
  ambBus,
  sfxBus,
  noiseBuf,
  pinkBuf,
  windGain,
  windFilter,
  rainGain,
  waterGain,
  fireGain,
  engineGain,
  engineOsc,
  droneGain,
  droneOsc,
  droneOsc2;

let nextPad = 0,
  nextBird = 2.5,
  nextFirePop = 0.4,
  nextThunder = 6,
  nextAlarm = 0,
  nextBeacon = 0,
  stepPhase = 0,
  introCrashed = false,
  wasGrounded = true,
  wasStorm = false,
  lastMode = "",
  lastLightning = 0;

function makeNoise(c, pink = false) {
  const len = c.sampleRate * 3;
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  let b0 = 0,
    b1 = 0,
    b2 = 0,
    b3 = 0,
    b4 = 0,
    b5 = 0,
    b6 = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    if (!pink) {
      d[i] = w;
    } else {
      b0 = 0.99886 * b0 + w * 0.0555179;
      b1 = 0.99332 * b1 + w * 0.0750759;
      b2 = 0.969 * b2 + w * 0.153852;
      b3 = 0.8665 * b3 + w * 0.3104856;
      b4 = 0.55 * b4 + w * 0.5329522;
      b5 = -0.7616 * b5 - w * 0.016898;
      d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.055;
      b6 = w * 0.115926;
    }
  }
  return buf;
}

function makeLoopNoise(buf, filterType, freq, q, dest) {
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.value = freq;
  filter.Q.value = q;
  const gain = ctx.createGain();
  gain.gain.value = 0.0001;
  src.connect(filter).connect(gain).connect(dest);
  src.start();
  return { src, filter, gain };
}

function applyLevels(duck = 1) {
  if (!ctx) return;
  const now = ctx.currentTime;
  masterGain.gain.setTargetAtTime(
    prefs.muted ? 0 : prefs.master * 0.72 * duck,
    now,
    0.05,
  );
  musicBus.gain.setTargetAtTime(prefs.music * 0.42, now, 0.06);
  ambBus.gain.setTargetAtTime(prefs.sfx * 0.58, now, 0.06);
  sfxBus.gain.setTargetAtTime(prefs.sfx * 0.88, now, 0.04);
}

export function unlock() {
  if (!ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    try {
      ctx = new AudioCtx();
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 18;
      comp.ratio.value = 4;
      comp.attack.value = 0.006;
      comp.release.value = 0.2;

      masterGain = ctx.createGain();
      underwaterFilter = ctx.createBiquadFilter();
      underwaterFilter.type = "lowpass";
      underwaterFilter.frequency.value = 18000;
      underwaterFilter.Q.value = 0.8;

      musicBus = ctx.createGain();
      ambBus = ctx.createGain();
      sfxBus = ctx.createGain();

      musicBus.connect(underwaterFilter);
      ambBus.connect(underwaterFilter);
      sfxBus.connect(underwaterFilter);
      underwaterFilter
        .connect(masterGain)
        .connect(comp)
        .connect(ctx.destination);

      noiseBuf = makeNoise(ctx, false);
      pinkBuf = makeNoise(ctx, true);

      const wind = makeLoopNoise(pinkBuf, "bandpass", 360, 0.9, ambBus);
      windGain = wind.gain;
      windFilter = wind.filter;

      const rain = makeLoopNoise(noiseBuf, "bandpass", 2400, 0.55, ambBus);
      rainGain = rain.gain;

      const water = makeLoopNoise(pinkBuf, "lowpass", 620, 0.8, ambBus);
      waterGain = water.gain;

      const fire = makeLoopNoise(pinkBuf, "bandpass", 420, 0.7, ambBus);
      fireGain = fire.gain;

      // Rover / raft / zipline continuous voice
      engineOsc = ctx.createOscillator();
      engineOsc.type = "sawtooth";
      engineOsc.frequency.value = 68;
      const engFilter = ctx.createBiquadFilter();
      engFilter.type = "lowpass";
      engFilter.frequency.value = 260;
      engineGain = ctx.createGain();
      engineGain.gain.value = 0.0001;
      engineOsc.connect(engFilter).connect(engineGain).connect(ambBus);
      engineOsc.start();

      // Deep space / ship hull drone
      droneOsc = ctx.createOscillator();
      droneOsc.type = "sine";
      droneOsc.frequency.value = 55;
      droneOsc2 = ctx.createOscillator();
      droneOsc2.type = "triangle";
      droneOsc2.frequency.value = 82.5;
      const dFilter = ctx.createBiquadFilter();
      dFilter.type = "lowpass";
      dFilter.frequency.value = 180;
      droneGain = ctx.createGain();
      droneGain.gain.value = 0.0001;
      droneOsc.connect(dFilter);
      droneOsc2.connect(dFilter);
      dFilter.connect(droneGain).connect(musicBus);
      droneOsc.start();
      droneOsc2.start();

      applyLevels(1);
    } catch {
      ctx = null;
      return false;
    }
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return true;
}

export function isReady() {
  return Boolean(ctx && ctx.state === "running");
}

export function toggleMute() {
  prefs.muted = !prefs.muted;
  persist();
  applyLevels(1);
  return prefs.muted;
}

export function setVol(key, val) {
  if (!(key in prefs) || key === "muted") return;
  prefs[key] = clamp(Number(val), 0, 1);
  if (prefs.muted && key === "master" && prefs.master > 0) prefs.muted = false;
  persist();
  applyLevels(1);
}

function tone(
  freq,
  dur = 0.25,
  vol = 0.14,
  {
    end = freq,
    type = "sine",
    delay = 0,
    attack = 0.015,
    bus = sfxBus,
    cutoff = 0,
  } = {},
) {
  if (!ctx || prefs.muted) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(Math.max(20, freq), now);
  if (end !== freq)
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, end), now + dur);
  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(Math.max(0.0002, vol), now + attack);
  g.gain.exponentialRampToValueAtTime(
    0.0001,
    now + Math.max(attack + 0.02, dur),
  );
  if (cutoff > 0) {
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = cutoff;
    osc.connect(f).connect(g).connect(bus);
  } else {
    osc.connect(g).connect(bus);
  }
  osc.start(now);
  osc.stop(now + dur + 0.03);
}

function noiseBurst(
  dur = 0.15,
  vol = 0.18,
  {
    freq = 900,
    endFreq = freq,
    q = 1,
    filterType = "bandpass",
    pink = false,
    delay = 0,
    attack = 0.008,
    bus = sfxBus,
  } = {},
) {
  if (!ctx || prefs.muted) return;
  const now = ctx.currentTime + delay;
  const src = ctx.createBufferSource();
  src.buffer = pink ? pinkBuf : noiseBuf;
  const f = ctx.createBiquadFilter();
  f.type = filterType;
  f.Q.value = q;
  f.frequency.setValueAtTime(Math.max(40, freq), now);
  if (endFreq !== freq)
    f.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(Math.max(0.0002, vol), now + attack);
  g.gain.exponentialRampToValueAtTime(
    0.0001,
    now + Math.max(attack + 0.02, dur),
  );
  src.connect(f).connect(g).connect(bus);
  const offset = Math.random() * 1.8;
  src.start(now, offset, dur + 0.04);
}

function playPadChord(freqs, dur = 6.2, vol = 0.11, cutoff = 720) {
  if (!ctx || prefs.muted) return;
  const now = ctx.currentTime;
  const f = ctx.createBiquadFilter();
  f.type = "lowpass";
  f.frequency.setValueAtTime(cutoff * 0.65, now);
  f.frequency.linearRampToValueAtTime(cutoff * 1.25, now + dur * 0.45);
  f.frequency.linearRampToValueAtTime(cutoff * 0.55, now + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(vol, now + dur * 0.28);
  g.gain.linearRampToValueAtTime(vol * 0.72, now + dur * 0.68);
  g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  f.connect(g).connect(musicBus);

  freqs.forEach((hz, idx) => {
    const osc = ctx.createOscillator();
    osc.type = idx === 0 ? "sine" : "triangle";
    osc.frequency.value = hz;
    osc.detune.value = (idx % 2 ? 1 : -1) * 4.5;
    osc.connect(f);
    osc.start(now);
    osc.stop(now + dur + 0.06);
  });
}

function playBird(night = false, cave = false) {
  if (cave) {
    // Eerie crystalline cave drip / resonance
    const base = 780 + Math.random() * 720;
    tone(base, 0.26, 0.065, { end: base * 1.18, attack: 0.006, bus: ambBus });
    tone(base * 1.5, 0.35, 0.03, { delay: 0.06, attack: 0.01, bus: ambBus });
    return;
  }
  if (night) {
    // Soft cricket double-chirp
    const f = 3600 + Math.random() * 650;
    for (let i = 0; i < 3; i++) {
      tone(f, 0.055, 0.02, {
        type: "sine",
        delay: i * 0.085,
        attack: 0.005,
        bus: ambBus,
      });
    }
    return;
  }
  // Tropical two- or three-note birdsong
  const r = Math.random();
  const base = 1150 + r * 950;
  tone(base, 0.14, 0.055, {
    end: base * (1.28 + Math.random() * 0.15),
    attack: 0.01,
    bus: ambBus,
  });
  tone(base * 1.18, 0.16, 0.048, {
    end: base * 0.92,
    delay: 0.17,
    attack: 0.01,
    bus: ambBus,
  });
  if (r > 0.52) {
    tone(base * 1.48, 0.18, 0.038, {
      end: base * 1.32,
      delay: 0.37,
      attack: 0.01,
      bus: ambBus,
    });
  }
}

function playThunder(close = false) {
  const peak = close ? 0.52 : 0.24;
  if (close) {
    noiseBurst(0.28, 0.36, {
      freq: 1400,
      endFreq: 220,
      q: 0.6,
      filterType: "lowpass",
      bus: ambBus,
    });
  }
  noiseBurst(close ? 3.4 : 2.6, peak, {
    freq: close ? 290 : 180,
    endFreq: 55,
    q: 0.7,
    filterType: "lowpass",
    pink: true,
    delay: close ? 0.05 : 0.12,
    attack: 0.12,
    bus: ambBus,
  });
  tone(close ? 64 : 48, 2.1, close ? 0.2 : 0.1, {
    end: 24,
    type: "sine",
    attack: 0.08,
    bus: ambBus,
  });
}

function playFirePop() {
  noiseBurst(0.03 + Math.random() * 0.035, 0.065 + Math.random() * 0.045, {
    freq: 1800 + Math.random() * 2200,
    q: 2.2,
    filterType: "bandpass",
    bus: ambBus,
  });
}

// Biome chord palettes (Hz)
const CHORDS_DAY = [
  [146.83, 220, 261.63, 329.63], // Dm7
  [116.54, 174.61, 220, 261.63], // Bbmaj7
  [130.81, 196, 246.94, 293.66], // Cmaj9
  [110, 164.81, 220, 261.63], // Am7
];
const CHORDS_NIGHT = [
  [110, 164.81, 196, 246.94], // Am7
  [98, 146.83, 196, 233.08], // Gm7
  [123.47, 185, 220, 293.66], // Bm7
  [87.31, 130.81, 174.61, 220], // Fmaj7
];
const CHORDS_MYSTERY = [
  [130.81, 196, 233.08, 311.13], // Cm7
  [103.83, 155.56, 207.65, 246.94], // Ab
  [116.54, 174.61, 207.65, 277.18], // Bbm7
  [98, 146.83, 185, 246.94], // Gdim/B
];
const CHORDS_TITLE = [
  [146.83, 220, 293.66, 349.23],
  [116.54, 174.61, 220, 293.66],
  [130.81, 196, 261.63, 329.63],
  [110, 164.81, 220, 261.63],
];
let chordIdx = 0;

export function sfx(name, arg) {
  if (!ctx || prefs.muted) return;
  switch (name) {
    case "click":
      tone(660, 0.055, 0.07, { end: 520, type: "triangle", attack: 0.004 });
      break;
    case "open":
      tone(390, 0.11, 0.08, { end: 640, type: "triangle", attack: 0.008 });
      break;
    case "close":
      tone(540, 0.09, 0.07, { end: 310, type: "triangle", attack: 0.006 });
      break;
    case "error":
      tone(190, 0.18, 0.12, { end: 135, type: "sawtooth", cutoff: 520 });
      break;
    case "save":
      tone(523.25, 0.12, 0.09, { type: "triangle" });
      tone(659.25, 0.18, 0.09, { type: "triangle", delay: 0.07 });
      break;
    case "step": {
      // arg: "water" | "rock" | "mud" | "grass"
      const p = 0.88 + Math.random() * 0.24;
      if (arg === "water") {
        noiseBurst(0.14, 0.12, { freq: 680 * p, endFreq: 1450 * p, q: 1.2 });
      } else if (arg === "rock") {
        noiseBurst(0.055, 0.09, { freq: 1100 * p, q: 2.1 });
        tone(160 * p, 0.045, 0.045, {
          end: 85,
          type: "triangle",
          attack: 0.003,
        });
      } else if (arg === "mud") {
        noiseBurst(0.11, 0.11, { freq: 380 * p, endFreq: 190 * p, q: 1.8 });
      } else {
        noiseBurst(0.075, 0.075, {
          freq: 720 * p,
          endFreq: 420,
          q: 0.9,
          pink: true,
        });
      }
      break;
    }
    case "jump":
      noiseBurst(0.14, 0.09, { freq: 420, endFreq: 1100, q: 1.1, pink: true });
      tone(175, 0.14, 0.09, { end: 360, type: "sine", attack: 0.01 });
      break;
    case "land":
      noiseBurst(0.12, 0.16, {
        freq: 360,
        endFreq: 90,
        q: 0.8,
        filterType: "lowpass",
        pink: true,
      });
      tone(110, 0.12, 0.14, { end: 42, type: "sine", attack: 0.005 });
      break;
    case "pickup": {
      if (arg === "Kristall") {
        tone(1046.5, 0.35, 0.14, { type: "sine" });
        tone(1567.98, 0.42, 0.09, { type: "sine", delay: 0.06 });
        tone(2093, 0.38, 0.05, { type: "triangle", delay: 0.12 });
      } else if (arg === "Metall") {
        tone(680, 0.14, 0.1, { end: 640, type: "square", cutoff: 1800 });
        tone(1120, 0.18, 0.08, { type: "triangle", delay: 0.04 });
      } else if (arg === "Wasser") {
        tone(420, 0.16, 0.12, { end: 880, type: "sine" });
        tone(660, 0.14, 0.07, { end: 1120, type: "sine", delay: 0.07 });
      } else if (arg === "Holz") {
        tone(230, 0.09, 0.15, { end: 145, type: "triangle", attack: 0.004 });
        tone(340, 0.1, 0.1, { end: 210, type: "triangle", delay: 0.05 });
      } else {
        tone(523.25, 0.14, 0.11, { type: "triangle" });
        tone(783.99, 0.2, 0.11, { type: "triangle", delay: 0.06 });
      }
      break;
    }
    case "scan":
      [523.25, 659.25, 987.77, 1318.5].forEach((f, i) =>
        tone(f, 0.28, 0.11, { type: "sine", delay: i * 0.07 }),
      );
      break;
    case "crew":
      [293.66, 369.99, 440, 587.33].forEach((f, i) =>
        tone(f, 0.55, 0.11, { type: "triangle", delay: i * 0.065 }),
      );
      break;
    case "mission":
      [392, 493.88, 587.33, 783.99].forEach((f, i) =>
        tone(f, i === 3 ? 0.8 : 0.24, 0.14, {
          type: "triangle",
          delay: i * 0.09,
        }),
      );
      tone(196, 0.85, 0.1, { type: "sine", delay: 0.27 });
      break;
    case "side":
      [440, 554.37, 659.25].forEach((f, i) =>
        tone(f, 0.35, 0.12, { type: "triangle", delay: i * 0.08 }),
      );
      break;
    case "build":
      // Hammer double-thud + confirmation chime
      [0, 0.14].forEach((d) => {
        noiseBurst(0.08, 0.2, { freq: 520, q: 1.5, delay: d });
        tone(145, 0.1, 0.22, {
          end: 52,
          type: "triangle",
          delay: d,
          attack: 0.004,
        });
      });
      tone(587.33, 0.36, 0.1, { type: "triangle", delay: 0.28 });
      break;
    case "eat":
      [0, 0.1, 0.21].forEach((d) =>
        noiseBurst(0.07, 0.13, {
          freq: 1150 + Math.random() * 400,
          q: 1.8,
          delay: d,
        }),
      );
      tone(340, 0.12, 0.06, { end: 460, delay: 0.26 });
      break;
    case "drink":
      [0, 0.13].forEach((d) =>
        tone(300, 0.12, 0.11, { end: 640, type: "sine", delay: d }),
      );
      break;
    case "poison":
      tone(220, 0.34, 0.15, { end: 98, type: "sawtooth", cutoff: 620 });
      noiseBurst(0.28, 0.12, { freq: 720, endFreq: 210, q: 2 });
      break;
    case "heal":
      [392, 523.25, 659.25].forEach((f, i) =>
        tone(f, 0.42, 0.1, { type: "sine", delay: i * 0.08 }),
      );
      break;
    case "craft":
      tone(440, 0.14, 0.12, { type: "square", cutoff: 1400 });
      tone(660, 0.2, 0.12, { type: "triangle", delay: 0.1 });
      tone(880, 0.32, 0.1, { type: "sine", delay: 0.2 });
      break;
    case "rest":
      [329.63, 293.66, 261.63].forEach((f, i) =>
        tone(f, 0.5, 0.09, { type: "sine", delay: i * 0.18 }),
      );
      tone(523.25, 0.45, 0.09, { type: "triangle", delay: 0.72 });
      tone(659.25, 0.55, 0.08, { type: "triangle", delay: 0.88 });
      break;
    case "recall":
      tone(280, 0.45, 0.12, { end: 1120, type: "sine" });
      tone(560, 0.35, 0.07, { end: 1480, type: "triangle", delay: 0.12 });
      break;
    case "repel":
      tone(190, 0.42, 0.26, { end: 42, type: "sawtooth", cutoff: 420 });
      noiseBurst(0.32, 0.22, { freq: 620, endFreq: 140, q: 0.9, pink: true });
      break;
    case "ping":
      tone(1180, 0.45, 0.11, { end: 1090, type: "sine" });
      tone(1180, 0.38, 0.045, { end: 1090, type: "sine", delay: 0.24 });
      break;
    case "rover":
      if (arg) {
        tone(85, 0.42, 0.14, { end: 240, type: "sawtooth", cutoff: 520 });
      } else {
        tone(220, 0.34, 0.12, { end: 68, type: "sawtooth", cutoff: 420 });
      }
      break;
    case "zip":
      tone(980, 0.08, 0.12, { end: 420, type: "square", cutoff: 2000 });
      noiseBurst(0.18, 0.12, { freq: 1800, endFreq: 3200, q: 1.5 });
      break;
    case "tone":
      tone(arg || 440, 0.36, 0.14, { type: "triangle" });
      break;
    case "toneErr":
      tone(115, 0.32, 0.18, { end: 78, type: "sawtooth", cutoff: 380 });
      break;
    case "radio": {
      noiseBurst(0.06, 0.055, { freq: 2100, q: 2.2 });
      const idx = typeof arg === "number" ? arg : 0;
      const base = 240 + idx * 31;
      tone(base, 0.11, 0.065, {
        end: base * 1.12,
        type: "triangle",
        delay: 0.02,
      });
      break;
    }
    case "nox":
      // Curious, endearing harmonic chirp
      tone(520, 0.15, 0.1, { end: 790, type: "sine" });
      tone(690, 0.22, 0.09, { end: 940, type: "triangle", delay: 0.11 });
      break;
    case "noxWarn":
      tone(135, 0.28, 0.13, { end: 88, type: "sawtooth", cutoff: 360 });
      tone(155, 0.2, 0.08, {
        end: 95,
        type: "sawtooth",
        delay: 0.14,
        cutoff: 360,
      });
      break;
    case "damage":
      noiseBurst(0.16, 0.22, { freq: 340, endFreq: 80, q: 0.8, pink: true });
      tone(125, 0.22, 0.22, { end: 42, type: "sine" });
      break;
    case "thunder":
      playThunder(Boolean(arg));
      break;
    case "crash":
      noiseBurst(2.2, 0.45, {
        freq: 920,
        endFreq: 70,
        q: 0.6,
        filterType: "lowpass",
        pink: true,
      });
      tone(92, 1.4, 0.38, { end: 22, type: "sine" });
      tone(280, 0.45, 0.16, {
        end: 60,
        type: "sawtooth",
        cutoff: 420,
        delay: 0.08,
      });
      break;
    case "ending":
      // Rocket launch swell + warm chord
      noiseBurst(3.2, 0.24, {
        freq: 280,
        endFreq: 1200,
        q: 0.55,
        filterType: "lowpass",
        pink: true,
        attack: 0.45,
        bus: ambBus,
      });
      playPadChord([146.83, 220, 293.66, 369.99, 440], 7.5, 0.14, 980);
      break;
  }
}

export function updateAudio(s) {
  if (!ctx) return;
  const now = ctx.currentTime;
  const {
    mode,
    panel,
    t,
    introAge,
    endAge,
    area,
    night,
    storm,
    wet,
    boat,
    ride,
    zip,
    underwater,
    nearFire,
    moving,
    run,
    grounded,
    danger,
    noxNear,
    paused,
  } = s;

  // Reset per-mode triggers on transition
  if (mode !== lastMode) {
    if (mode === "intro") {
      introCrashed = false;
      nextAlarm = 0;
    }
    if (mode === "end") {
      nextBeacon = endAge + 1.8;
      sfx("ending");
    }
    lastMode = mode;
  }

  applyLevels(paused || panel ? 0.45 : 1);

  // Smooth underwater lowpass sweep
  underwaterFilter.frequency.setTargetAtTime(
    underwater ? 430 : 18000,
    now,
    0.12,
  );

  // Continuous environment levels
  const isPlay = mode === "play" && !paused;
  const isTitle = mode === "title";
  const isIntro = mode === "intro";
  const isEnd = mode === "end";
  const inCave = area === 5;
  const inMountain = area === 6;
  const inMist = area === 2 || area === 8;

  // Wind bed
  const targetWind = isPlay
    ? storm
      ? 0.34
      : inMountain
        ? 0.28
        : inCave
          ? 0.16
          : inMist
            ? 0.14
            : 0.085
    : isTitle
      ? 0.09
      : 0.0001;
  windGain.gain.setTargetAtTime(targetWind, now, 0.35);
  windFilter.frequency.setTargetAtTime(
    storm ? 680 : inMountain ? 560 : inCave ? 210 : inMist ? 280 : 380,
    now,
    0.4,
  );

  // Rain bed
  rainGain.gain.setTargetAtTime(isPlay && storm ? 0.34 : 0.0001, now, 0.45);
  if (isPlay && storm && !wasStorm) {
    nextThunder = t + 1.8;
  }
  wasStorm = isPlay && storm;

  // Water / shoreline bed
  waterGain.gain.setTargetAtTime(
    isPlay && (wet || boat) ? (underwater ? 0.28 : 0.18) : 0.0001,
    now,
    0.25,
  );

  // Campfire bed
  fireGain.gain.setTargetAtTime(
    isPlay && nearFire && !storm ? 0.15 : 0.0001,
    now,
    0.3,
  );

  // Rover / raft / zipline loop
  if (isPlay && (ride || boat || zip)) {
    const pitchTarget = zip
      ? 210
      : ride
        ? 58 + (moving ? 36 : 0) + (run ? 18 : 0)
        : 44 + (moving ? 16 : 0);
    engineOsc.type = zip ? "triangle" : ride ? "sawtooth" : "sine";
    engineOsc.frequency.setTargetAtTime(pitchTarget, now, 0.12);
    engineGain.gain.setTargetAtTime(
      zip ? 0.09 : ride ? (moving ? 0.12 : 0.045) : moving ? 0.05 : 0.0001,
      now,
      0.12,
    );
  } else {
    engineGain.gain.setTargetAtTime(0.0001, now, 0.15);
  }

  // Ship hull / space drone during intro & end
  if (isIntro && introAge < 16) {
    const failing = introAge >= 5.2 && introAge < 13.5;
    droneGain.gain.setTargetAtTime(failing ? 0.22 : 0.16, now, 0.25);
    droneOsc.frequency.setTargetAtTime(
      failing ? Math.max(28, 56 - (introAge - 5.2) * 3.1) : 55,
      now,
      0.2,
    );
    droneOsc2.frequency.setTargetAtTime(
      failing ? Math.max(40, 82.5 - (introAge - 5.2) * 4.2) : 82.5,
      now,
      0.2,
    );
  } else if (isEnd) {
    droneGain.gain.setTargetAtTime(0.11, now, 0.5);
    droneOsc.frequency.setTargetAtTime(55, now, 0.4);
    droneOsc2.frequency.setTargetAtTime(82.5, now, 0.4);
  } else {
    droneGain.gain.setTargetAtTime(0.0001, now, 0.35);
  }

  // If paused or panel open, skip discrete timed triggers
  if (paused) return;

  // Intro scripted sequence audio cues
  if (isIntro) {
    if (introAge >= 5.4 && introAge < 13.2 && introAge >= nextAlarm) {
      nextAlarm = introAge + 0.92;
      tone(740, 0.22, 0.13, { end: 520, type: "sawtooth", cutoff: 1400 });
    }
    if (introAge >= 15.6 && !introCrashed) {
      introCrashed = true;
      sfx("crash");
    }
    return;
  }

  // Epilogue OMEGA-9 distress signal beacon
  if (isEnd) {
    if (endAge >= nextBeacon) {
      nextBeacon = endAge + 2.7;
      tone(660, 0.18, 0.12, { type: "sine", bus: musicBus });
      tone(440, 0.28, 0.1, { type: "sine", delay: 0.22, bus: musicBus });
    }
    return;
  }

  // Ambient music chords
  if (t >= nextPad) {
    const palette = isTitle
      ? CHORDS_TITLE
      : storm || inCave || inMist
        ? CHORDS_MYSTERY
        : night
          ? CHORDS_NIGHT
          : CHORDS_DAY;
    playPadChord(
      palette[chordIdx % palette.length],
      isTitle ? 7.2 : 6.6,
      isTitle ? 0.13 : night ? 0.095 : 0.105,
      inCave ? 540 : night ? 590 : 760,
    );
    chordIdx++;
    nextPad = t + (isTitle ? 6.6 : 6.1);
  }

  if (!isPlay) return;

  // Wildlife & atmosphere pops
  if (!storm && !underwater && t >= nextBird) {
    playBird(night, inCave);
    nextBird = t + (inCave ? 3.5 : night ? 2.4 : 2.8) + Math.random() * 4.5;
  }
  if (nearFire && !storm && t >= nextFirePop) {
    playFirePop();
    nextFirePop = t + 0.25 + Math.random() * 0.7;
  }
  if (storm && t >= nextThunder) {
    playThunder(Math.random() < 0.45);
    nextThunder = t + 5.5 + Math.random() * 9.5;
  }
  if (storm && t - lastLightning > 12 && s.clock % 12 < 0.14) {
    lastLightning = t;
    playThunder(true);
  }

  // Footsteps synced with movement
  if (grounded && moving && !ride && !boat && !zip) {
    stepPhase += (run ? 1 : 0.62) * (s.dt || 0.016);
    if (stepPhase >= 0.34) {
      stepPhase = 0;
      const surface = wet
        ? "water"
        : area === 3
          ? "mud"
          : area === 5 || area === 6 || area === 7
            ? "rock"
            : "grass";
      sfx("step", surface);
    }
  } else if (!moving) {
    stepPhase = 0.24;
  }

  // Landing thud
  if (grounded && !wasGrounded && s.fallSpeed > 3.5) {
    sfx("land");
  }
  wasGrounded = grounded;

  // Periodic warning growl if Nox senses a predator
  if (danger && noxNear && Math.random() < 0.008) {
    sfx("noxWarn");
  }
}
