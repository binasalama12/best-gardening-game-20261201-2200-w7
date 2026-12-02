// Tiny WebAudio beeps — no audio files needed.
let ctx = null;
function ac() { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } } return ctx; }
function tone(freq, dur = 0.12, type = 'sine', vol = 0.08, delay = 0) {
  const c = ac(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(vol, c.currentTime + delay);
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + delay + dur);
  o.connect(g); g.connect(c.destination); o.start(c.currentTime + delay); o.stop(c.currentTime + delay + dur);
}
export const sfx = {
  plant() { tone(420, 0.1, 'triangle'); tone(620, 0.1, 'triangle', 0.06, 0.07); },
  water() { tone(300, 0.18, 'sine'); tone(240, 0.2, 'sine', 0.06, 0.08); },
  harvest() { tone(660, 0.09); tone(880, 0.12, 'sine', 0.08, 0.08); },
  coin() { tone(990, 0.08, 'square', 0.05); tone(1320, 0.14, 'square', 0.05, 0.07); },
  day() { tone(523, 0.12); tone(659, 0.12, 'sine', 0.07, 0.1); tone(784, 0.16, 'sine', 0.07, 0.2); },
  error() { tone(160, 0.15, 'sawtooth', 0.05); },
  click() { tone(700, 0.05, 'square', 0.04); },
};
