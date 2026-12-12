// WebAudio-synthesized sound effects: no audio files, everything is oscillators
// and filtered noise, so the game stays a handful of text files that run offline.

let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

export function setMuted(value) {
  muted = value;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freq, duration, { type = "sine", gain = 0.12, slideTo = null, delay = 0 } = {}) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const start = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), start + duration);
  amp.gain.setValueAtTime(gain, start);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(amp).connect(ac.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

function noiseBurst(duration, { gain = 0.1, delay = 0, lowpass = 1200 } = {}) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const start = ac.currentTime + delay;
  const frames = Math.max(1, Math.floor(ac.sampleRate * duration));
  const buffer = ac.createBuffer(1, frames, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
  const source = ac.createBufferSource();
  source.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = lowpass;
  const amp = ac.createGain();
  amp.gain.setValueAtTime(gain, start);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  source.connect(filter).connect(amp).connect(ac.destination);
  source.start(start);
}

export const sfx = {
  cardPlay() {
    tone(520, 0.12, { type: "triangle", slideTo: 880, gain: 0.1 });
    noiseBurst(0.08, { gain: 0.05, lowpass: 2400 });
  },
  attackHit() {
    noiseBurst(0.16, { gain: 0.16, lowpass: 900 });
    tone(150, 0.18, { type: "square", slideTo: 60, gain: 0.08 });
  },
  blockGain() {
    tone(300, 0.2, { type: "sine", slideTo: 420, gain: 0.1 });
    tone(600, 0.24, { type: "sine", delay: 0.05, gain: 0.06 });
  },
  playerHurt() {
    tone(220, 0.25, { type: "sawtooth", slideTo: 110, gain: 0.1 });
  },
  enemyDie() {
    tone(700, 0.35, { type: "triangle", slideTo: 90, gain: 0.12 });
    noiseBurst(0.3, { gain: 0.08, lowpass: 700 });
  },
  draw() {
    noiseBurst(0.06, { gain: 0.04, lowpass: 3200 });
  },
  coin() {
    tone(1320, 0.09, { type: "square", gain: 0.05 });
    tone(1760, 0.14, { type: "square", delay: 0.07, gain: 0.05 });
  },
  heal() {
    [523, 659, 784].forEach((f, i) => tone(f, 0.22, { type: "sine", delay: i * 0.09, gain: 0.08 }));
  },
  powerUp() {
    [392, 523, 659, 784].forEach((f, i) => tone(f, 0.2, { type: "triangle", delay: i * 0.07, gain: 0.09 }));
  },
  victory() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.4, { type: "triangle", delay: i * 0.13, gain: 0.11 }));
  },
  defeat() {
    [392, 330, 262, 196].forEach((f, i) => tone(f, 0.45, { type: "sine", delay: i * 0.18, gain: 0.1 }));
  },
  click() {
    tone(800, 0.05, { type: "sine", gain: 0.05 });
  },
  denied() {
    tone(180, 0.15, { type: "square", gain: 0.06 });
  },
  turnEnd() {
    // A soft clockwork tick-tock as the enemy phase begins.
    tone(980, 0.06, { type: "square", gain: 0.045 });
    tone(740, 0.08, { type: "square", delay: 0.11, gain: 0.045 });
  },
};
