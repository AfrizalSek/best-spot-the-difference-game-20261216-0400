// Tes logika STASIUN KERETA SENJA: memverifikasi data level dan aturan main
// tanpa browser. Jalankan: node test.mjs  (keluar 0 bila semua lolos).

import { LEVELS, PANEL_H, PANEL_W, levelById, totalDifferences } from './game/src/levels.js';
import {
  HINTS_PER_LEVEL,
  differencesOverlap,
  findDifferenceAt,
  formatClock,
  isInsidePanel,
  levelScore,
  pickHintTarget,
  remainingCount,
  seededRandom,
  starsForLevel,
  totalScore,
  totalStars,
} from './game/src/logic.js';

let passed = 0;
let failed = 0;
const failures = [];

function check(condition, label) {
  if (condition) passed += 1;
  else {
    failed += 1;
    failures.push(label);
  }
}

// --- Struktur level ---
check(LEVELS.length === 6, 'tepat 6 level');
check(totalDifferences() === 60, 'total 60 perbedaan');
const expectedNames = ['Peron Senja', 'Gerbong Malam', 'Jembatan Kereta', 'Ruang Tunggu', 'Depo Lokomotif', 'Pasar Stasiun Malam'];
LEVELS.forEach((level, i) => {
  check(level.id === i + 1, `level ${i + 1} id urut`);
  check(level.name === expectedNames[i], `level ${i + 1} nama ${expectedNames[i]}`);
  check(level.differences.length === 10, `level ${level.id} tepat 10 perbedaan`);
  check(level.timeLimit > 0, `level ${level.id} timer positif`);
  check(levelById(level.id) === level, `levelById ${level.id}`);
});
for (let i = 1; i < LEVELS.length; i++) {
  check(LEVELS[i].timeLimit < LEVELS[i - 1].timeLimit, `timer level ${i + 1} lebih ketat dari level ${i}`);
}

// --- Perbedaan: id unik, di dalam panel, radius besar, swap nyata ---
const seenIds = new Set();
for (const level of LEVELS) {
  for (const d of level.differences) {
    check(!seenIds.has(d.id), `id unik ${d.id}`);
    seenIds.add(d.id);
    check(isInsidePanel(d.x, d.y), `${d.id} pusat di dalam panel`);
    check(d.x - d.r >= -12 && d.x + d.r <= PANEL_W + 12, `${d.id} cincin muat horizontal`);
    check(d.y - d.r >= -12 && d.y + d.r <= PANEL_H + 12, `${d.id} cincin muat vertikal`);
    check(d.r >= 28, `${d.id} radius klik >= 28`);
    check(String(d.a) !== String(d.b), `${d.id} varian A/B berbeda (swap nyata)`);
    check(typeof d.label === 'string' && d.label.length > 3, `${d.id} punya label`);
    check(typeof d.kind === 'string' && d.kind.length > 2, `${d.id} punya kind`);
  }
}
check(seenIds.size === 60, '60 id perbedaan unik');

// Tidak ada pasangan perbedaan yang tumpang tindih berlebihan.
for (const level of LEVELS) {
  for (let i = 0; i < level.differences.length; i++) {
    for (let j = i + 1; j < level.differences.length; j++) {
      check(!differencesOverlap(level.differences[i], level.differences[j]),
        `level ${level.id}: ${level.differences[i].id} tidak menimpa ${level.differences[j].id}`);
    }
  }
}

// --- Klik: pusat = ditemukan, tepi radius = ditemukan, jauh = salah ---
for (const level of LEVELS) {
  for (const d of level.differences) {
    const hit = findDifferenceAt(level, d.x, d.y);
    check(hit && hit.id === d.id, `klik pusat ${d.id} menemukan dirinya`);
    const edge = findDifferenceAt(level, d.x + d.r + 5, d.y);
    check(edge && edge.id === d.id, `klik tepi radius ${d.id} tetap ditemukan`);
    const outside = findDifferenceAt(level, d.x + d.r + 30, d.y);
    check(!outside || outside.id !== d.id, `klik jauh dari ${d.id} bukan dirinya`);
  }
  // Sudut panel jauh dari semua perbedaan harus salah (atau mengenai yang sah).
  check(isInsidePanel(0, 0) && isInsidePanel(PANEL_W, PANEL_H), `level ${level.id} sudut panel sah`);
  check(!isInsidePanel(-1, 10) && !isInsidePanel(10, PANEL_H + 1), 'di luar panel ditolak');
}

// --- Skor, petunjuk, bintang, sisa ---
check(levelScore({ foundCount: 10, wrongClicks: 0, hintsUsed: 0, secondsLeft: 0, completed: true }) === 1200, 'skor bersih 10 temuan = 1200');
check(levelScore({ foundCount: 10, wrongClicks: 0, hintsUsed: 0, secondsLeft: 50, completed: true }) === 1400, 'bonus waktu 50 detik = +200');
check(levelScore({ foundCount: 3, wrongClicks: 1, hintsUsed: 0, secondsLeft: 47, completed: false }) === 335, 'skor tengah cover = 335');
check(levelScore({ foundCount: 0, wrongClicks: 99, hintsUsed: 3, secondsLeft: 0, completed: false }) === 0, 'skor tidak pernah negatif');
check(levelScore({ foundCount: 5, wrongClicks: 0, hintsUsed: 1, secondsLeft: 0, completed: false }) === 550, 'petunjuk memotong 50');
check(starsForLevel({ completed: false, secondsLeft: 90, timeLimit: 100, wrongClicks: 0, hintsUsed: 0 }) === 0, 'belum selesai = 0 bintang');
check(starsForLevel({ completed: true, secondsLeft: 90, timeLimit: 100, wrongClicks: 0, hintsUsed: 0 }) === 3, 'cepat dan bersih = 3 bintang');
check(starsForLevel({ completed: true, secondsLeft: 5, timeLimit: 100, wrongClicks: 9, hintsUsed: 3 }) === 1, 'lambat dan berantakan = 1 bintang');
check(starsForLevel({ completed: true, secondsLeft: 90, timeLimit: 100, wrongClicks: 9, hintsUsed: 3 }) === 2, 'cepat tapi berantakan = 2 bintang');
check(starsForLevel({ completed: true, secondsLeft: 5, timeLimit: 100, wrongClicks: 0, hintsUsed: 0 }) === 2, 'lambat tapi bersih = 2 bintang');
check(HINTS_PER_LEVEL === 3, 'jatah petunjuk 3 per level');

for (const level of LEVELS) {
  const found = new Set();
  check(remainingCount(level, found) === 10, `level ${level.id} sisa awal 10`);
  const firstHint = pickHintTarget(level, found);
  check(firstHint && firstHint.id === level.differences[0].id, `level ${level.id} petunjuk pertama deterministik`);
  found.add(level.differences[0].id);
  found.add(level.differences[1].id);
  found.add(level.differences[2].id);
  check(remainingCount(level, found) === 7, `level ${level.id} sisa 7 setelah 3 temuan`);
  const nextHint = pickHintTarget(level, found);
  check(nextHint && nextHint.id === level.differences[3].id, `level ${level.id} petunjuk berikutnya belum ditemukan`);
  for (const d of level.differences) found.add(d.id);
  check(remainingCount(level, found) === 0, `level ${level.id} sisa 0 saat selesai`);
  check(pickHintTarget(level, found) === null, `level ${level.id} tanpa petunjuk saat selesai`);
}

// --- Utilitas ---
check(formatClock(47) === '0:47', 'formatClock 47');
check(formatClock(83) === '1:23', 'formatClock 83');
check(formatClock(150) === '2:30', 'formatClock 150');
check(formatClock(0) === '0:00', 'formatClock 0');
check(formatClock(-5) === '0:00', 'formatClock negatif dijepit');

const randA = seededRandom(42);
const randB = seededRandom(42);
let deterministic = true;
let inRange = true;
for (let i = 0; i < 200; i++) {
  const a = randA();
  const b = randB();
  if (a !== b) deterministic = false;
  if (a < 0 || a >= 1) inRange = false;
}
check(deterministic, 'seededRandom deterministik untuk benih sama');
check(inRange, 'seededRandom dalam [0,1)');
check(seededRandom(1)() !== seededRandom(2)(), 'benih beda hasil beda');

const progress = { 1: { score: 1540, stars: 3 }, 2: { score: 1210, stars: 2 } };
check(totalScore(progress) === 2750, 'totalScore menjumlah');
check(totalStars(progress) === 5, 'totalStars menjumlah');
check(totalScore({}) === 0 && totalStars({}) === 0, 'progres kosong = 0');

// --- Perbedaan cover: tiga temuan cover tidak menimpa payung ---
const coverLevel = LEVELS[0];
const umbrella = coverLevel.differences.find((d) => d.id === 'l1-umbrella');
for (const id of ['l1-sky', 'l1-train', 'l1-signal']) {
  const d = coverLevel.differences.find((x) => x.id === id);
  check(d && !differencesOverlap(d, umbrella), `cincin cover ${id} tidak menimpa payung`);
}
check(umbrella.a !== umbrella.b, 'payung cover adalah swap warna nyata');

console.log(`passed: ${passed}, failed: ${failed}`);
if (failures.length > 0) {
  for (const f of failures.slice(0, 30)) console.error(`FAIL: ${f}`);
  process.exitCode = 1;
}
