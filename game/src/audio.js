// audio.js — tiny WebAudio synth: no sound files, no network.
// A soft blip for planting, a splash for watering, a chime for harvest.

let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

export function setMuted(m) {
  muted = m;
}

export function isMuted() {
  return muted;
}

function tone(freq, dur, type = 'sine', gain = 0.08, when = 0) {
  if (muted) return;
  const ac = ensureAudio();
  if (!ac) return;
  const t = ac.currentTime + when;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g);
  g.connect(ac.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export const sfx = {
  plant() { tone(420, 0.12, 'triangle', 0.09); tone(280, 0.14, 'sine', 0.06, 0.05); },
  water() { tone(900, 0.08, 'sine', 0.05); tone(700, 0.1, 'sine', 0.05, 0.07); tone(500, 0.12, 'sine', 0.05, 0.14); },
  harvest() { tone(523, 0.12, 'sine', 0.09); tone(659, 0.12, 'sine', 0.09, 0.08); tone(784, 0.18, 'sine', 0.09, 0.16); },
  coin() { tone(988, 0.1, 'square', 0.04); tone(1319, 0.16, 'square', 0.04, 0.07); },
  error() { tone(160, 0.18, 'sawtooth', 0.05); },
  day() { tone(392, 0.15, 'triangle', 0.07); tone(523, 0.2, 'triangle', 0.07, 0.1); },
  level() { tone(523, 0.12, 'sine', 0.09); tone(659, 0.12, 'sine', 0.09, 0.09); tone(784, 0.12, 'sine', 0.09, 0.18); tone(1047, 0.25, 'sine', 0.09, 0.27); },
};
