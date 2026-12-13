// WebAudio-generated sounds only — sizzle, chime, bite. No audio files.
let ctx = null;

export function ensureAudio() {
  if (!ctx && typeof window !== 'undefined' && window.AudioContext) {
    ctx = new window.AudioContext();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, slideTo = null) {
  const ac = ensureAudio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  g.gain.setValueAtTime(gain, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  osc.connect(g).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

export function sizzle() { tone(1800, 0.18, 'sawtooth', 0.02, 900); }
export function cardPlay() { tone(520, 0.12, 'triangle', 0.07, 780); sizzle(); }
export function bite() { tone(160, 0.22, 'square', 0.06, 70); }
export function chime() { tone(880, 0.3, 'sine', 0.07); setTimeout(() => tone(1320, 0.35, 'sine', 0.06), 90); }
export function draftPick() { tone(660, 0.15, 'triangle', 0.07, 990); }
