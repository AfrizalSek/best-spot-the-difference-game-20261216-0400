// Keadaan permainan dan input: klik/tap, keyboard penuh, timer, skor,
// petunjuk, kaca pembesar, dan mode screenshot deterministik (?shot=...).

import { LEVELS, levelById } from './levels.js';
import {
  HINTS_PER_LEVEL,
  WRONG_CLICK_TIME_PENALTY,
  comboBonusForFind,
  comboMultiplier,
  findDifferenceAt,
  levelScore,
  pickHintTarget,
  remainingCount,
  starsForLevel,
} from './logic.js';
import { VIEW_H, VIEW_W, computeLayout, hudButtons, menuCards, renderMenu, renderPlay, renderTimeout, renderWin } from './render.js';
import { playFoundSound, playHintSound, playWinSound, playWrongSound } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');

const state = {
  screen: 'menu', // menu | play | win | timeout
  level: LEVELS[0],
  layout: computeLayout(false),
  found: new Set(),
  wrongClicks: 0,
  hintsUsed: 0,
  hintsLeft: HINTS_PER_LEVEL,
  hintTarget: null,
  hintUntilMs: 0,
  secondsLeft: LEVELS[0].timeLimit,
  score: 0,
  combo: 0, // temuan beruntun tanpa salah klik
  bestCombo: 0,
  comboBonus: 0, // bonus combo terkumpul di level ini
  magnifierOn: false,
  pointer: null, // {panel, x, y} dalam koordinat panel
  keyboardAim: null, // {panel, x, y} bidik keyboard
  wrongMark: null,
  message: '',
  messageUntilMs: 0,
  timeMs: 0,
  progress: loadProgress(),
  menuFocus: 1,
  lastResult: null,
  frozen: Boolean(shotMode),
};

function loadProgress() {
  try {
    return JSON.parse(localStorage.getItem('stasiun-senja-progress') || '{}');
  } catch {
    return {};
  }
}

function saveProgress() {
  try {
    localStorage.setItem('stasiun-senja-progress', JSON.stringify(state.progress));
  } catch {
    // Penyimpanan tidak wajib; permainan tetap jalan tanpanya.
  }
}

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

function showMessage(text, durationMs = 2200) {
  state.message = text;
  state.messageUntilMs = state.timeMs + durationMs;
  announce(text);
}

function refreshScore() {
  state.score = levelScore({
    foundCount: state.found.size,
    wrongClicks: state.wrongClicks,
    hintsUsed: state.hintsUsed,
    secondsLeft: state.secondsLeft,
    completed: false,
    comboBonus: state.comboBonus,
  });
}

function startLevel(levelId) {
  state.level = levelById(levelId);
  state.found = new Set();
  state.wrongClicks = 0;
  state.hintsUsed = 0;
  state.hintsLeft = HINTS_PER_LEVEL;
  state.hintTarget = null;
  state.combo = 0;
  state.bestCombo = 0;
  state.comboBonus = 0;
  state.secondsLeft = state.level.timeLimit;
  state.wrongMark = null;
  state.keyboardAim = null;
  state.screen = 'play';
  refreshScore();
  showMessage(`Level ${state.level.id}: ${state.level.name} — temukan 10 perbedaan!`);
}

function finishLevel() {
  const secondsLeft = Math.max(0, state.secondsLeft);
  const score = levelScore({
    foundCount: state.found.size,
    wrongClicks: state.wrongClicks,
    hintsUsed: state.hintsUsed,
    secondsLeft,
    completed: true,
    comboBonus: state.comboBonus,
  });
  const stars = starsForLevel({
    completed: true,
    secondsLeft,
    timeLimit: state.level.timeLimit,
    wrongClicks: state.wrongClicks,
    hintsUsed: state.hintsUsed,
  });
  state.lastResult = {
    score,
    stars,
    secondsLeft,
    wrongClicks: state.wrongClicks,
    hintsUsed: state.hintsUsed,
    bestCombo: state.bestCombo,
    comboBonus: state.comboBonus,
  };
  const previous = state.progress[state.level.id];
  if (!previous || score > previous.score) {
    state.progress[state.level.id] = {
      score,
      stars: Math.max(stars, previous?.stars || 0),
      bestCombo: Math.max(state.bestCombo, previous?.bestCombo || 0),
    };
    saveProgress();
  }
  state.screen = 'win';
  playWinSound();
  announce(`Level selesai. Skor ${score}, ${stars} bintang.`);
}

function applyHint() {
  if (state.screen !== 'play' || state.hintsLeft <= 0) return;
  const target = pickHintTarget(state.level, state.found);
  if (!target) return;
  state.hintTarget = target;
  state.hintUntilMs = state.timeMs + 2600;
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  refreshScore();
  playHintSound();
  showMessage(`Petunjuk: cari di sekitar lingkaran kuning (−50 poin)`);
}

function toggleMagnifier() {
  state.magnifierOn = !state.magnifierOn;
  showMessage(state.magnifierOn ? 'Kaca pembesar nyala: arahkan ke panel untuk zoom 2×' : 'Kaca pembesar mati');
}

// Titik panel (x, y) disentuh pemain pada panel 'A' atau 'B'.
function tapPanel(panel, x, y) {
  if (state.screen !== 'play') return;
  const hit = findDifferenceAt(state.level, x, y);
  if (hit && !state.found.has(hit.id)) {
    state.found.add(hit.id);
    state.hintTarget = null;
    state.combo += 1;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    const bonus = comboBonusForFind(state.combo);
    state.comboBonus += bonus;
    refreshScore();
    playFoundSound();
    const sisa = remainingCount(state.level, state.found);
    const multiplier = comboMultiplier(state.combo);
    const comboText = multiplier >= 2 ? `COMBO ×${multiplier}! (+${bonus}) ` : '';
    showMessage(sisa === 0 ? 'Semua perbedaan ditemukan!' : `${comboText}Ketemu: ${hit.label}! Sisa ${sisa}`);
    if (sisa === 0) finishLevel();
    return;
  }
  if (hit && state.found.has(hit.id)) {
    showMessage('Perbedaan itu sudah ditemukan');
    return;
  }
  const comboWas = state.combo;
  state.combo = 0;
  state.wrongClicks += 1;
  state.secondsLeft = Math.max(0, state.secondsLeft - WRONG_CLICK_TIME_PENALTY);
  state.wrongMark = { panel, x, y, untilMs: state.timeMs + 700 };
  refreshScore();
  playWrongSound();
  showMessage(comboWas >= 2
    ? `Bukan di situ — combo ×${comboMultiplier(comboWas)} putus! Waktu −${WRONG_CLICK_TIME_PENALTY} detik`
    : `Bukan di situ — waktu −${WRONG_CLICK_TIME_PENALTY} detik`);
  if (state.secondsLeft <= 0) state.screen = 'timeout';
}

// Ubah koordinat layar (ruang desain) menjadi titik panel, atau null.
function toPanelPoint(viewX, viewY) {
  const { layout } = state;
  for (const [panel, rect] of [['A', layout.panelA], ['B', layout.panelB]]) {
    if (viewX >= rect.x && viewX <= rect.x + rect.w && viewY >= rect.y && viewY <= rect.y + rect.h) {
      return { panel, x: (viewX - rect.x) / layout.scale, y: (viewY - rect.y) / layout.scale };
    }
  }
  return null;
}

function pointerToView(event) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / VIEW_W, rect.height / VIEW_H);
  const offsetX = (rect.width - VIEW_W * scale) / 2;
  const offsetY = (rect.height - VIEW_H * scale) / 2;
  return {
    x: (event.clientX - rect.left - offsetX) / scale,
    y: (event.clientY - rect.top - offsetY) / scale,
  };
}

function handleTap(viewX, viewY) {
  if (state.screen === 'menu') {
    for (const card of menuCards()) {
      if (viewX >= card.x && viewX <= card.x + card.w && viewY >= card.y && viewY <= card.y + card.h) {
        startLevel(card.levelId);
        return;
      }
    }
    return;
  }
  if (state.screen === 'win') {
    if (viewX >= VIEW_W / 2 - 150 && viewX <= VIEW_W / 2 + 150 && viewY >= 540 && viewY <= 590) {
      const next = LEVELS.find((l) => l.id === state.level.id + 1);
      if (next) startLevel(next.id);
      else state.screen = 'menu';
    }
    return;
  }
  if (state.screen !== 'play') return;
  for (const b of hudButtons(state)) {
    if (viewX >= b.x && viewX <= b.x + b.w && viewY >= b.y && viewY <= b.y + b.h) {
      if (b.id === 'hint') applyHint();
      else if (b.id === 'magnifier') toggleMagnifier();
      else if (b.id === 'menu') state.screen = 'menu';
      return;
    }
  }
  const point = toPanelPoint(viewX, viewY);
  if (point) tapPanel(point.panel, point.x, point.y);
}

canvas.addEventListener('pointermove', (event) => {
  const view = pointerToView(event);
  state.pointer = toPanelPoint(view.x, view.y);
});

canvas.addEventListener('pointerdown', (event) => {
  event.preventDefault();
  const view = pointerToView(event);
  state.pointer = toPanelPoint(view.x, view.y);
  handleTap(view.x, view.y);
});

canvas.addEventListener('pointerleave', () => {
  state.pointer = null;
});

function ensureAim() {
  if (!state.keyboardAim) state.keyboardAim = { panel: 'A', x: 280, y: 180 };
  return state.keyboardAim;
}

window.addEventListener('keydown', (event) => {
  const key = event.key;
  if (state.screen === 'menu') {
    if (key >= '1' && key <= '6') startLevel(Number(key));
    else if (key === 'ArrowRight') state.menuFocus = Math.min(6, state.menuFocus + 1);
    else if (key === 'ArrowLeft') state.menuFocus = Math.max(1, state.menuFocus - 1);
    else if (key === 'ArrowDown') state.menuFocus = Math.min(6, state.menuFocus + 3);
    else if (key === 'ArrowUp') state.menuFocus = Math.max(1, state.menuFocus - 3);
    else if (key === 'Enter' || key === ' ') startLevel(state.menuFocus);
    return;
  }
  if (key === 'Escape') {
    state.screen = 'menu';
    return;
  }
  if (state.screen === 'win') {
    if (key === 'Enter' || key === ' ') {
      const next = LEVELS.find((l) => l.id === state.level.id + 1);
      if (next) startLevel(next.id);
      else state.screen = 'menu';
    } else if (key.toLowerCase() === 'r') startLevel(state.level.id);
    return;
  }
  if (state.screen === 'timeout') {
    if (key.toLowerCase() === 'r') startLevel(state.level.id);
    return;
  }
  // Layar bermain.
  const aim = ensureAim();
  const step = event.shiftKey ? 24 : 10;
  if (key === 'ArrowLeft') aim.x = Math.max(0, aim.x - step);
  else if (key === 'ArrowRight') aim.x = Math.min(560, aim.x + step);
  else if (key === 'ArrowUp') aim.y = Math.max(0, aim.y - step);
  else if (key === 'ArrowDown') aim.y = Math.min(360, aim.y + step);
  else if (key === 'Tab') {
    event.preventDefault();
    aim.panel = aim.panel === 'A' ? 'B' : 'A';
  } else if (key === 'Enter' || key === ' ') tapPanel(aim.panel, aim.x, aim.y);
  else if (key.toLowerCase() === 'h') applyHint();
  else if (key.toLowerCase() === 'm') toggleMagnifier();
  else if (key.toLowerCase() === 'r') startLevel(state.level.id);
  else return;
  event.preventDefault();
});

// Mode screenshot: keadaan persis, tanpa gerak acak, timer membeku.
function applyShotMode() {
  state.frozen = true;
  state.timeMs = 4000;
  if (shotMode === 'cover') {
    startLevel(1);
    // Tiga temuan beruntun (combo ×3) yang cincinnya tidak menimpa payung
    // gerobak: balon, warna gerbong, sinyal. Skor jujur dari aturan main:
    // 3 temuan (360) + bonus combo (0+120+240) = 720.
    state.found = new Set(['l1-sky', 'l1-train', 'l1-signal']);
    state.combo = 3;
    state.bestCombo = 3;
    state.comboBonus = comboBonusForFind(1) + comboBonusForFind(2) + comboBonusForFind(3);
    state.wrongClicks = 0;
    state.secondsLeft = 47;
    refreshScore();
    state.magnifierOn = true;
    // Lensa kecil di pojok kiri-bawah panel A, tepat di koper (l1-bag):
    // memperbesar swap koper tanpa menimpa tiga cincin temuan.
    state.pointer = { panel: 'A', x: 88, y: 292 };
    state.message = '';
    state.messageUntilMs = 0;
  } else if (shotMode === 'jembatan') {
    startLevel(3);
    state.found = new Set(['l3-loco', 'l3-boat']);
    state.combo = 2;
    state.bestCombo = 2;
    state.comboBonus = comboBonusForFind(1) + comboBonusForFind(2);
    state.wrongClicks = 2;
    state.hintsUsed = 1;
    state.hintsLeft = HINTS_PER_LEVEL - 1;
    state.secondsLeft = 83;
    refreshScore();
    state.magnifierOn = true;
    // Lensa di tepi kiri panel A, tepat di pohon tepi sungai (l3-tree):
    // isi zoom kaya (pohon + rangka jembatan) dan tidak menimpa cincin.
    state.pointer = { panel: 'A', x: 60, y: 210 };
    state.hintTarget = state.level.differences.find((d) => d.id === 'l3-truss');
    state.hintUntilMs = state.timeMs + 999999;
    state.message = '';
    state.messageUntilMs = 0;
  } else if (shotMode === 'menu') {
    state.screen = 'menu';
    state.progress = {
      1: { score: 1540, stars: 3 },
      2: { score: 1210, stars: 2 },
    };
    state.menuFocus = 3;
  } else if (shotMode === 'win') {
    state.progress = {
      1: { score: 1540, stars: 3, bestCombo: 3 },
      2: { score: 1210, stars: 2, bestCombo: 2 },
      3: { score: 1390, stars: 3, bestCombo: 4 },
      4: { score: 1180, stars: 2, bestCombo: 3 },
      5: { score: 1420, stars: 3, bestCombo: 4 },
      6: { score: 1600, stars: 3, bestCombo: 4 },
    };
    startLevel(6);
    state.found = new Set(state.level.differences.map((d) => d.id));
    state.wrongClicks = 1;
    state.hintsUsed = 1;
    state.secondsLeft = 42;
    state.bestCombo = 4;
    state.lastResult = { score: 1600, stars: 3, secondsLeft: 42, wrongClicks: 1, hintsUsed: 1, bestCombo: 4, comboBonus: 840 };
    state.screen = 'win';
  }
}

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  state.layout = computeLayout(window.innerHeight > window.innerWidth * 1.05 && window.innerWidth < 760);
}

window.addEventListener('resize', resize);
resize();

if (shotMode) applyShotMode();
else if (params.get('level')) {
  // Tautan langsung ke level tertentu, mis. ?level=6.
  const wanted = Number(params.get('level'));
  if (wanted >= 1 && wanted <= 6) startLevel(wanted);
}

let lastFrame = performance.now();
function frame(now) {
  const dtMs = Math.min(100, now - lastFrame);
  lastFrame = now;
  if (!state.frozen) {
    state.timeMs += dtMs;
    if (state.screen === 'play') {
      state.secondsLeft -= dtMs / 1000;
      if (state.secondsLeft <= 0) {
        state.secondsLeft = 0;
        state.screen = 'timeout';
        announce('Waktu habis.');
      }
    }
  }
  const scale = Math.min(canvas.width / VIEW_W, canvas.height / VIEW_H);
  const offsetX = (canvas.width - VIEW_W * scale) / 2;
  const offsetY = (canvas.height - VIEW_H * scale) / 2;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#160b2e';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
  if (state.screen === 'menu') renderMenu(ctx, state);
  else if (state.screen === 'win') renderWin(ctx, state);
  else if (state.screen === 'timeout') renderTimeout(ctx, state);
  else renderPlay(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
