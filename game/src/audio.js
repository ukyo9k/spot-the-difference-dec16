// Tiny WebAudio sound kit: every sound is a few oscillators, no audio files.
// The context is created lazily on the first user gesture, as browsers require.

let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, { at = 0, dur = 0.18, type = 'sine', gain = 0.16, slide = 0 } = {}) {
  const ac = ensure();
  if (!ac || muted) return;
  const t0 = ac.currentTime + at;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sound = {
  get muted() { return muted; },
  toggle() { muted = !muted; if (!muted) this.click(); return muted; },
  unlock() { ensure(); },
  click() { tone(660, { dur: 0.07, type: 'triangle', gain: 0.08 }); },
  found(streak = 0) {
    const base = 523 * Math.pow(2, Math.min(streak, 6) / 12);
    tone(base, { dur: 0.16, type: 'triangle', gain: 0.18 });
    tone(base * 1.25, { at: 0.07, dur: 0.16, type: 'triangle', gain: 0.16 });
    tone(base * 1.5, { at: 0.14, dur: 0.26, type: 'sine', gain: 0.18 });
  },
  wrong() {
    tone(196, { dur: 0.22, type: 'sawtooth', gain: 0.07, slide: -70 });
    tone(147, { at: 0.05, dur: 0.24, type: 'sawtooth', gain: 0.06, slide: -50 });
  },
  hint() {
    tone(1175, { dur: 0.3, gain: 0.09 });
    tone(1568, { at: 0.09, dur: 0.34, gain: 0.08 });
    tone(2093, { at: 0.18, dur: 0.4, gain: 0.06 });
  },
  tick() { tone(980, { dur: 0.05, type: 'square', gain: 0.035 }); },
  levelDone() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, { at: i * 0.11, dur: 0.3, type: 'triangle', gain: 0.15 }));
  },
  fanfare() {
    [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) =>
      tone(f, { at: i * 0.13, dur: 0.38, type: 'triangle', gain: 0.16 }));
    tone(262, { dur: 1.1, type: 'sine', gain: 0.1 });
    tone(392, { at: 0.13, dur: 1.0, type: 'sine', gain: 0.08 });
  },
  fail() {
    [392, 330, 262].forEach((f, i) => tone(f, { at: i * 0.16, dur: 0.32, type: 'triangle', gain: 0.13 }));
  },
};
