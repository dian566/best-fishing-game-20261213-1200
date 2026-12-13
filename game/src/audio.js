// Synthesised WebAudio sounds — no audio files, no network.
let ctx = null;
function ac() { if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); return ctx; }
function tone(freq, dur, type = 'sine', gain = 0.12, slide = 0) {
  try {
    const a = ac(), o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.value = freq;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), a.currentTime + dur);
    g.gain.setValueAtTime(gain, a.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + dur);
    o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + dur);
  } catch { /* audio is decoration */ }
}
export const sfx = {
  cast: () => tone(700, 0.25, 'sine', 0.06, -450),
  splash: () => tone(220, 0.18, 'triangle', 0.1, -120),
  bite: () => { tone(980, 0.12, 'square', 0.07); setTimeout(() => tone(1240, 0.14, 'square', 0.07), 110); },
  hook: () => tone(520, 0.2, 'triangle', 0.12, 380),
  snap: () => tone(1400, 0.22, 'sawtooth', 0.1, -1250),
  caught: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.12), i * 95)),
  buy: () => { tone(880, 0.12, 'triangle', 0.1); setTimeout(() => tone(1320, 0.18, 'triangle', 0.1), 90); },
  tide: () => tone(180, 0.7, 'sine', 0.12, 160),
};
