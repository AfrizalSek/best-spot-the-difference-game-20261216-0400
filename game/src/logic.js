// Logika murni permainan: tanpa canvas, tanpa DOM, bisa diimpor tes Node.
// Semua fungsi di sini deterministik dan tidak mengubah argumennya.

import { PANEL_H, PANEL_W } from './levels.js';

export const POINTS_PER_FIND = 120;
export const WRONG_CLICK_PENALTY = 25;
export const WRONG_CLICK_TIME_PENALTY = 5;
export const HINT_COST = 50;
export const HINTS_PER_LEVEL = 3;
export const TIME_BONUS_PER_SECOND = 4;
export const COMBO_MAX_MULTIPLIER = 5;
export const COMBO_BONUS_PER_STEP = 120;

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

// Combo: temuan beruntun tanpa salah klik menaikkan pengali skor.
// Temuan ke-1 beruntun = ×1, ke-2 = ×2, ... ke-5 dan seterusnya = ×5.
// Salah klik memutus combo kembali ke 0 (diurus pemanggil).
export function comboMultiplier(streak) {
  if (!Number.isFinite(streak) || streak <= 0) return 0;
  return Math.min(Math.floor(streak), COMBO_MAX_MULTIPLIER);
}

// Bonus poin untuk satu temuan pada streak tertentu (streak sesudah temuan
// ini dihitung): temuan pertama beruntun tanpa bonus, lalu +120 per langkah.
export function comboBonusForFind(streak) {
  const multiplier = comboMultiplier(streak);
  if (multiplier <= 1) return 0;
  return COMBO_BONUS_PER_STEP * (multiplier - 1);
}

// Skor satu level dari keadaan akhir: temuan, bonus combo terkumpul,
// salah klik, hint, sisa waktu.
export function levelScore({ foundCount, wrongClicks, hintsUsed, secondsLeft, completed, comboBonus = 0 }) {
  let score = foundCount * POINTS_PER_FIND;
  score += Math.max(0, comboBonus || 0);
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
