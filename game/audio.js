// audio.js — every sound in Selisih is synthesised with WebAudio: no audio
// files, no network. The context is created lazily on the first user
// gesture so browsers' autoplay rules are respected.

let ctx = null;
let muted = false;

function audioContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

export function isMuted() {
  return muted;
}

export function setMuted(value) {
  muted = value;
  return muted;
}

/** One short oscillator note with a quick decay envelope. */
function tone(freq, dur, type, gain, when = 0, slideTo = null) {
  if (muted) return;
  const ac = audioContext();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function playClick() {
  tone(620, 0.07, 'triangle', 0.12);
}

export function playFound(combo) {
  // a bright two-note chime that climbs with the combo
  const base = 660 + Math.min(combo - 1, 5) * 40;
  tone(base, 0.14, 'sine', 0.22);
  tone(base * 1.5, 0.22, 'sine', 0.22, 0.09);
  tone(base * 2, 0.18, 'triangle', 0.08, 0.18);
}

export function playWrong() {
  tone(160, 0.22, 'sawtooth', 0.16, 0, 90);
}

export function playHint() {
  tone(880, 0.12, 'sine', 0.14);
  tone(1174, 0.18, 'sine', 0.14, 0.08);
}

export function playTick() {
  tone(980, 0.05, 'square', 0.05);
}

export function playLevelClear() {
  const notes = [523, 659, 784, 1046];
  notes.forEach((f, i) => tone(f, 0.22, 'triangle', 0.2, i * 0.11));
}

export function playWin() {
  const notes = [523, 659, 784, 1046, 784, 1046, 1318];
  notes.forEach((f, i) => tone(f, 0.26, 'triangle', 0.2, i * 0.13));
}

export function playLose() {
  const notes = [392, 330, 262];
  notes.forEach((f, i) => tone(f, 0.3, 'sine', 0.18, i * 0.16));
}
