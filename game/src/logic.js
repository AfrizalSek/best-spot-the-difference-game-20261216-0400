// Logika murni permainan: tanpa canvas, tanpa DOM, bisa diimpor tes Node.
// Semua fungsi di sini deterministik dan tidak mengubah argumennya.

import { PANEL_H, PANEL_W } from './levels.js';

export const POINTS_PER_FIND = 120;
export const WRONG_CLICK_PENALTY = 25;
export const WRONG_CLICK_TIME_PENALTY = 5;
export const HINT_COST = 50;
export const HINTS_PER_LEVEL = 3;
export const TIME_BONUS_PER_SECOND = 4;

// Generator acak berbenih (mulberry32) untuk dekorasi adegan yang stabil.
export function seededRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Perbedaan yang memuat titik (x, y), atau null. Radius klik generous:
// titik diterima bila jaraknya <= r + 6 dari pusat perbedaan.
export function findDifferenceAt(level, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const d of level.differences) {
    const dx = x - d.x;
    const dy = y - d.y;
    const dist = Math.hypot(dx, dy);
    if (dist <= d.r + 6 && dist < bestDist) {
      best = d;
      bestDist = dist;
    }
  }
  return best;
}

export function isInsidePanel(x, y) {
  return x >= 0 && x <= PANEL_W && y >= 0 && y <= PANEL_H;
}

// Skor satu level dari keadaan akhir: temuan, salah klik, hint, sisa waktu.
export function levelScore({ foundCount, wrongClicks, hintsUsed, secondsLeft, completed }) {
  let score = foundCount * POINTS_PER_FIND;
  score -= wrongClicks * WRONG_CLICK_PENALTY;
  score -= hintsUsed * HINT_COST;
  if (completed) score += Math.max(0, Math.floor(secondsLeft)) * TIME_BONUS_PER_SECOND;
  return Math.max(0, score);
}

// Bintang 0-3: selesai = 1, cepat = +1, bersih (sedikit salah/hint) = +1.
export function starsForLevel({ completed, secondsLeft, timeLimit, wrongClicks, hintsUsed }) {
  if (!completed) return 0;
  let stars = 1;
  if (secondsLeft >= timeLimit * 0.35) stars += 1;
  if (wrongClicks <= 2 && hintsUsed <= 1) stars += 1;
  return Math.min(3, stars);
}

// Hint memilih perbedaan belum ditemukan yang pertama menurut urutan level,
// supaya perilaku hint deterministik dan bisa dites.
export function pickHintTarget(level, foundIds) {
  for (const d of level.differences) {
    if (!foundIds.has(d.id)) return d;
  }
  return null;
}

export function remainingCount(level, foundIds) {
  return level.differences.filter((d) => !foundIds.has(d.id)).length;
}

// Dua perbedaan dianggap tumpang tindih berlebihan bila pusatnya lebih dekat
// dari 60% jumlah radiusnya (cincin akan saling menimpa).
export function differencesOverlap(a, b) {
  const dist = Math.hypot(a.x - b.x, a.y - b.y);
  return dist < (a.r + b.r) * 0.6;
}

// Format detik menjadi m:ss untuk HUD.
export function formatClock(totalSeconds) {
  const s = Math.max(0, Math.ceil(totalSeconds));
  const m = Math.floor(s / 60);
  const rest = s % 60;
  return `${m}:${String(rest).padStart(2, '0')}`;
}

// Kemajuan total: level selesai dan bintang terkumpul.
export function totalStars(progress) {
  return Object.values(progress).reduce((sum, entry) => sum + (entry.stars || 0), 0);
}

export function totalScore(progress) {
  return Object.values(progress).reduce((sum, entry) => sum + (entry.score || 0), 0);
}
