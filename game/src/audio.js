// Suara permainan dari osilator WebAudio: tanpa berkas, tanpa network.
// Bunyi hanya dibuat setelah interaksi pemain pertama (kebijakan autoplay).

let audioContext = null;

function ensureContext() {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  if (!audioContext) audioContext = new Ctor();
  if (audioContext.state === 'suspended') audioContext.resume();
  return audioContext;
}

function tone(freq, startOffset, duration, type, gainValue) {
  const ctx = ensureContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const start = ctx.currentTime + startOffset;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(gainValue, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

// Ding cerah dua nada saat perbedaan ditemukan.
export function playFoundSound() {
  tone(880, 0, 0.14, 'sine', 0.16);
  tone(1318, 0.09, 0.2, 'sine', 0.14);
}

// Buzz rendah singkat saat klik salah.
export function playWrongSound() {
  tone(150, 0, 0.22, 'sawtooth', 0.08);
}

// Arpeggio naik saat level selesai.
export function playWinSound() {
  tone(523, 0, 0.16, 'triangle', 0.15);
  tone(659, 0.12, 0.16, 'triangle', 0.15);
  tone(784, 0.24, 0.16, 'triangle', 0.15);
  tone(1046, 0.36, 0.3, 'triangle', 0.16);
}

// Nada lembut saat petunjuk dipakai.
export function playHintSound() {
  tone(660, 0, 0.12, 'sine', 0.1);
  tone(990, 0.08, 0.16, 'sine', 0.09);
}
