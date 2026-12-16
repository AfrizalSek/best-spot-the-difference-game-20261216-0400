// Render layar permainan: judul, banner, dua panel, HUD besar, menu level,
// layar menang, dan lensa kaca pembesar 2x. Ruang desain 1280 x 720.

import { LEVELS, PANEL_H, PANEL_W } from './levels.js';
import { comboMultiplier, formatClock, remainingCount, totalScore, totalStars } from './logic.js';
import { drawFoundRing, drawPanelScene } from './scene.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;

const BG = '#160b2e';
const PANEL_BORDER = '#e8e4f5';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, value, x, y, size, color, align = 'center', weight = 'bold') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

// Letak dua panel: berdampingan di landscape, bertumpuk di portrait sempit.
export function computeLayout(portrait) {
  if (portrait) {
    const scale = 0.82;
    const w = PANEL_W * scale;
    const h = PANEL_H * scale;
    return {
      portrait: true,
      scale,
      panelA: { x: (VIEW_W - w) / 2, y: 150, w, h },
      panelB: { x: (VIEW_W - w) / 2, y: 150 + h + 16, w, h },
    };
  }
  const scale = 1.02;
  const w = PANEL_W * scale;
  const h = PANEL_H * scale;
  const gap = 24;
  const totalW = w * 2 + gap;
  const startX = (VIEW_W - totalW) / 2;
  return {
    portrait: false,
    scale,
    panelA: { x: startX, y: 150, w, h },
    panelB: { x: startX + w + gap, y: 150, w, h },
  };
}

// Tombol HUD yang bisa diklik (koordinat ruang desain).
export function hudButtons(state) {
  const y = VIEW_H - 64;
  return [
    { id: 'hint', x: 880, y, w: 150, h: 46, label: `PETUNJUK (${state.hintsLeft})` },
    { id: 'magnifier', x: 1046, y, w: 190, h: 46, label: state.magnifierOn ? 'KACA: NYALA' : 'KACA: MATI' },
    { id: 'menu', x: 44, y, w: 120, h: 46, label: 'MENU' },
  ];
}

export function menuCards() {
  const cards = [];
  const w = 360;
  const h = 150;
  const gapX = 30;
  const gapY = 26;
  const startX = (VIEW_W - (w * 3 + gapX * 2)) / 2;
  const startY = 250;
  LEVELS.forEach((level, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    cards.push({ levelId: level.id, x: startX + col * (w + gapX), y: startY + row * (h + gapY), w, h });
  });
  return cards;
}

function drawHeader(ctx) {
  text(ctx, 'STASIUN KERETA', VIEW_W / 2 - 108, 48, 44, '#ffffff', 'right');
  text(ctx, 'SENJA', VIEW_W / 2 - 96, 48, 44, '#ffb03a', 'left');
  ctx.fillStyle = '#d63a4e';
  roundRect(ctx, VIEW_W / 2 - 230, 78, 460, 34, 17);
  ctx.fill();
  text(ctx, '60 PERBEDAAN · 6 LEVEL · KACA PEMBESAR', VIEW_W / 2, 96, 21, '#ffffff');
}

// Panel offscreen per varian, digambar ulang hanya saat level berganti.
const panelCache = new Map();
function panelCanvas(level, variant) {
  const key = `${level.id}-${variant}`;
  if (!panelCache.has(key)) {
    const c = document.createElement('canvas');
    c.width = PANEL_W;
    c.height = PANEL_H;
    drawPanelScene(c.getContext('2d'), level, variant);
    panelCache.set(key, c);
  }
  return panelCache.get(key);
}

function drawPanel(ctx, state, rect, variant, label) {
  const level = state.level;
  ctx.save();
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 14);
  ctx.clip();
  ctx.drawImage(panelCanvas(level, variant), rect.x, rect.y, rect.w, rect.h);
  // Cincin perbedaan ditemukan + denyut petunjuk + tanda salah.
  for (const d of level.differences) {
    if (!state.found.has(d.id)) continue;
    drawFoundRing(ctx, rect.x + d.x * state.layout.scale, rect.y + d.y * state.layout.scale, (d.r + 8) * state.layout.scale);
  }
  if (state.hintTarget && state.timeMs < state.hintUntilMs) {
    const d = state.hintTarget;
    const pulse = 1 + 0.16 * Math.sin(state.timeMs / 160);
    ctx.strokeStyle = '#ffd75e';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(rect.x + d.x * state.layout.scale, rect.y + d.y * state.layout.scale, (d.r + 16) * pulse * state.layout.scale, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (state.wrongMark && state.wrongMark.variant === variant && state.timeMs < state.wrongMark.untilMs) {
    const wx = rect.x + state.wrongMark.x * state.layout.scale;
    const wy = rect.y + state.wrongMark.y * state.layout.scale;
    ctx.strokeStyle = '#ff4040';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(wx - 14, wy - 14);
    ctx.lineTo(wx + 14, wy + 14);
    ctx.moveTo(wx + 14, wy - 14);
    ctx.lineTo(wx - 14, wy + 14);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = PANEL_BORDER;
  ctx.lineWidth = 4;
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 14);
  ctx.stroke();
  ctx.fillStyle = 'rgba(22,11,46,0.75)';
  roundRect(ctx, rect.x + rect.w / 2 - 62, rect.y + 8, 124, 28, 14);
  ctx.fill();
  text(ctx, label, rect.x + rect.w / 2, rect.y + 23, 16, '#ffd75e');
}

// Lensa kaca pembesar: wilayah 2x di sekitar pointer pada panel yang
// disentuh. Lensa kecil (radius 62) dan cincin temuan + petunjuk digambar
// ulang di dalam lensa pada posisi zoom yang selaras dengan panel, supaya
// isi lensa terbaca sebagai perbesaran sejati, bukan gambar melayang.
function drawMagnifier(ctx, state) {
  if (!state.magnifierOn || !state.pointer) return;
  const { layout } = state;
  const rect = state.pointer.panel === 'A' ? layout.panelA : layout.panelB;
  const variant = state.pointer.panel;
  const cx = rect.x + state.pointer.x * layout.scale;
  const cy = rect.y + state.pointer.y * layout.scale;
  const lensR = 62;
  const zoom = 2 * layout.scale; // piksel layar per piksel panel di dalam lensa
  const srcR = lensR / zoom;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, lensR, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(
    panelCanvas(state.level, variant),
    state.pointer.x - srcR, state.pointer.y - srcR, srcR * 2, srcR * 2,
    cx - lensR, cy - lensR, lensR * 2, lensR * 2,
  );
  // Cincin temuan dan petunjuk pada koordinat zoom yang sama.
  for (const d of state.level.differences) {
    if (!state.found.has(d.id)) continue;
    const lx = cx + (d.x - state.pointer.x) * zoom;
    const ly = cy + (d.y - state.pointer.y) * zoom;
    if (Math.hypot(lx - cx, ly - cy) > lensR + (d.r + 8) * zoom) continue;
    drawFoundRing(ctx, lx, ly, (d.r + 8) * zoom);
  }
  if (state.hintTarget && state.timeMs < state.hintUntilMs) {
    const d = state.hintTarget;
    const lx = cx + (d.x - state.pointer.x) * zoom;
    const ly = cy + (d.y - state.pointer.y) * zoom;
    if (Math.hypot(lx - cx, ly - cy) <= lensR + (d.r + 16) * zoom) {
      ctx.strokeStyle = '#ffd75e';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(lx, ly, (d.r + 16) * zoom, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  // Titik pusat: penanda persis di titik bidik pointer.
  ctx.fillStyle = '#ffd75e';
  ctx.beginPath();
  ctx.arc(cx, cy, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(22,11,46,0.9)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = '#ffd75e';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, lensR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(cx + lensR * 0.72, cy + lensR * 0.72);
  ctx.lineTo(cx + lensR * 1.18, cy + lensR * 1.18);
  ctx.stroke();
  ctx.fillStyle = 'rgba(22,11,46,0.85)';
  roundRect(ctx, cx - 28, cy - lensR + 7, 56, 24, 12);
  ctx.fill();
  text(ctx, '2×', cx, cy - lensR + 20, 16, '#ffd75e');
}

function drawHud(ctx, state) {
  const level = state.level;
  const sisa = remainingCount(level, state.found);
  const y = VIEW_H - 96;
  text(ctx, 'LEVEL', 182, y + 6, 17, '#cfd6e4', 'left');
  const levelLabel = `${level.id}. ${level.name}`;
  let labelSize = 19;
  ctx.font = `bold ${labelSize}px system-ui, sans-serif`;
  while (ctx.measureText(levelLabel).width > 178 && labelSize > 13) {
    labelSize -= 1;
    ctx.font = `bold ${labelSize}px system-ui, sans-serif`;
  }
  text(ctx, levelLabel, 178, y + 34, labelSize, '#ffffff', 'left');
  ctx.fillStyle = '#f2c230';
  roundRect(ctx, 366, y - 4, 190, 58, 10);
  ctx.fill();
  text(ctx, `SISA ${sisa}`, 461, y + 26, 36, '#241733');
  const timeColor = state.secondsLeft <= 15 ? '#ff5c5c' : '#ffffff';
  text(ctx, 'WAKTU', 612, y + 6, 17, '#cfd6e4');
  text(ctx, formatClock(state.secondsLeft), 612, y + 34, 26, timeColor);
  text(ctx, 'SKOR', 706, y + 6, 17, '#cfd6e4');
  text(ctx, String(state.score), 706, y + 34, 26, '#ffffff');
  // Blok combo: pengali besar oranye + pips streak menuju pengali berikut.
  const multiplier = comboMultiplier(state.combo || 0);
  text(ctx, 'COMBO', 812, y + 2, 16, '#cfd6e4');
  const comboColor = multiplier >= 2 ? '#ff9a3d' : multiplier === 1 ? '#ffffff' : '#6e7d99';
  text(ctx, `×${multiplier}`, 812, y + 28, 30, comboColor);
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i < Math.min(state.combo || 0, 5) ? '#ff9a3d' : '#3a2c5e';
    ctx.beginPath();
    ctx.arc(780 + i * 16, y + 50, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const b of hudButtons(state)) {
    const active = (b.id === 'magnifier' && state.magnifierOn) || (b.id === 'hint' && state.hintsLeft > 0);
    ctx.fillStyle = active ? '#1f8a5a' : '#3a2c5e';
    roundRect(ctx, b.x, b.y, b.w, b.h, 10);
    ctx.fill();
    ctx.strokeStyle = '#e8e4f5';
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, 17, '#ffffff');
  }
  // Baris instruksi: dipendekkan dan dikecilkan otomatis agar tidak
  // pernah terpotong di tepi layar.
  const instruction = 'Ketuk perbedaan di A atau B · Temuan beruntun = COMBO ×5 · KACA zoom 2× · PETUNJUK −50';
  let instructionSize = 15;
  ctx.font = `bold ${instructionSize}px system-ui, sans-serif`;
  while (ctx.measureText(instruction).width > VIEW_W - 80 && instructionSize > 11) {
    instructionSize -= 1;
    ctx.font = `bold ${instructionSize}px system-ui, sans-serif`;
  }
  text(ctx, instruction, VIEW_W / 2, VIEW_H - 16, instructionSize, '#9fb4d8');
}

function drawCrosshair(ctx, state) {
  if (!state.keyboardAim) return;
  const { layout } = state;
  const rect = state.keyboardAim.panel === 'A' ? layout.panelA : layout.panelB;
  const x = rect.x + state.keyboardAim.x * layout.scale;
  const y = rect.y + state.keyboardAim.y * layout.scale;
  ctx.strokeStyle = '#ffd75e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, 22, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 32, y);
  ctx.lineTo(x - 10, y);
  ctx.moveTo(x + 10, y);
  ctx.lineTo(x + 32, y);
  ctx.moveTo(x, y - 32);
  ctx.lineTo(x, y - 10);
  ctx.moveTo(x, y + 10);
  ctx.lineTo(x, y + 32);
  ctx.stroke();
}

export function renderPlay(ctx, state) {
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawHeader(ctx);
  drawPanel(ctx, state, state.layout.panelA, 'A', 'GAMBAR A');
  drawPanel(ctx, state, state.layout.panelB, 'B', 'GAMBAR B');
  drawMagnifier(ctx, state);
  drawCrosshair(ctx, state);
  drawHud(ctx, state);
  if (state.message && state.timeMs < state.messageUntilMs) {
    ctx.fillStyle = 'rgba(22,11,46,0.85)';
    roundRect(ctx, VIEW_W / 2 - 260, 128, 520, 40, 12);
    ctx.fill();
    text(ctx, state.message, VIEW_W / 2, 149, 19, '#ffd75e');
  }
}

function drawStars(ctx, x, y, count, size) {
  for (let i = 0; i < 3; i++) {
    const cx = x + i * (size * 2 + 8);
    ctx.fillStyle = i < count ? '#ffd75e' : '#4a3d6e';
    ctx.beginPath();
    for (let p = 0; p < 10; p++) {
      const r = p % 2 === 0 ? size : size * 0.45;
      const a = (p * Math.PI) / 5 - Math.PI / 2;
      const px = cx + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (p === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }
}

export function renderMenu(ctx, state) {
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawHeader(ctx);
  text(ctx, 'Pilih level — temukan 10 perbedaan di tiap adegan stasiun', VIEW_W / 2, 150, 23, '#cfd6e4');
  text(ctx, `Total skor ${totalScore(state.progress)} · Bintang ${totalStars(state.progress)}/18 · 60 perbedaan menanti`, VIEW_W / 2, 186, 20, '#ffd75e');
  for (const card of menuCards()) {
    const level = LEVELS.find((l) => l.id === card.levelId);
    const done = state.progress[level.id];
    const selected = state.menuFocus === level.id;
    ctx.fillStyle = selected ? '#3a2c5e' : '#241733';
    roundRect(ctx, card.x, card.y, card.w, card.h, 14);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd75e' : '#6e5a9e';
    ctx.lineWidth = selected ? 4 : 2;
    ctx.stroke();
    text(ctx, `LEVEL ${level.id}`, card.x + 24, card.y + 32, 17, '#9fb4d8', 'left');
    text(ctx, level.name, card.x + 24, card.y + 66, 28, '#ffffff', 'left');
    text(ctx, `10 perbedaan · waktu ${formatClock(level.timeLimit)}`, card.x + 24, card.y + 100, 17, '#cfd6e4', 'left');
    drawStars(ctx, card.x + 38, card.y + 126, done ? done.stars : 0, 13);
    if (done) text(ctx, `Skor ${done.score}`, card.x + card.w - 24, card.y + 126, 18, '#ffd75e', 'right');
    else text(ctx, 'MAIN', card.x + card.w - 24, card.y + 126, 18, '#2ee66b', 'right');
  }
  text(ctx, 'Klik kartu level atau tekan 1–6 · Panah + Enter juga bisa', VIEW_W / 2, VIEW_H - 36, 17, '#9fb4d8');
}

export function renderWin(ctx, state) {
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawHeader(ctx);
  const allDone = LEVELS.every((l) => state.progress[l.id]);
  const level = state.level;
  const result = state.lastResult || { score: 0, stars: 0, secondsLeft: 0, wrongClicks: 0, hintsUsed: 0, bestCombo: 0, comboBonus: 0 };
  ctx.fillStyle = '#241733';
  roundRect(ctx, VIEW_W / 2 - 400, 148, 800, 464, 18);
  ctx.fill();
  ctx.strokeStyle = '#ffd75e';
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, allDone ? 'SEMUA LEVEL SELESAI!' : 'LEVEL SELESAI!', VIEW_W / 2, 196, 38, '#2ee66b');
  text(ctx, allDone ? 'Kamu menemukan 60 perbedaan di Stasiun Kereta Senja' : `${level.id}. ${level.name} — semua perbedaan ditemukan`, VIEW_W / 2, 234, 20, '#ffffff');
  drawStars(ctx, VIEW_W / 2 - 64, 278, result.stars, 24);
  text(ctx, `Skor level ${result.score}`, VIEW_W / 2 - 150, 322, 25, '#ffd75e', 'right');
  text(ctx, `Combo terbaik ×${result.bestCombo || 0}`, VIEW_W / 2 - 120, 322, 25, '#ff9a3d', 'left');
  text(ctx, `Sisa waktu ${formatClock(result.secondsLeft)} · Salah klik ${result.wrongClicks} · Petunjuk ${result.hintsUsed} · Bonus combo +${result.comboBonus || 0}`, VIEW_W / 2, 354, 18, '#cfd6e4');
  // Rekap enam level: bintang dan skor terbaik per level, dua kolom.
  text(ctx, 'REKAP 6 LEVEL', VIEW_W / 2, 392, 16, '#9fb4d8');
  LEVELS.forEach((l, i) => {
    const entry = state.progress[l.id];
    const colX = i < 3 ? VIEW_W / 2 - 368 : VIEW_W / 2 + 24;
    const rowY = 424 + (i % 3) * 30;
    text(ctx, `${l.id}. ${l.name}`, colX, rowY, 17, entry ? '#ffffff' : '#6e7d99', 'left');
    drawStars(ctx, colX + 212, rowY, entry ? entry.stars : 0, 8);
    text(ctx, entry ? String(entry.score) : '—', colX + 352, rowY, 17, entry ? '#ffd75e' : '#6e7d99', 'right');
  });
  text(ctx, `Total skor ${totalScore(state.progress)} · Bintang ${totalStars(state.progress)}/18`, VIEW_W / 2, 520, 20, '#ffffff');
  ctx.fillStyle = '#1f8a5a';
  roundRect(ctx, VIEW_W / 2 - 150, 540, 300, 50, 12);
  ctx.fill();
  text(ctx, allDone ? 'MAIN LAGI (MENU)' : 'LEVEL BERIKUTNYA', VIEW_W / 2, 566, 20, '#ffffff');
  text(ctx, 'Enter: lanjut · R: ulangi level · Esc: menu', VIEW_W / 2, VIEW_H - 40, 17, '#9fb4d8');
}

export function renderTimeout(ctx, state) {
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawHeader(ctx);
  drawPanel(ctx, state, state.layout.panelA, 'A', 'GAMBAR A');
  drawPanel(ctx, state, state.layout.panelB, 'B', 'GAMBAR B');
  ctx.fillStyle = 'rgba(22,11,46,0.88)';
  roundRect(ctx, VIEW_W / 2 - 300, 260, 600, 190, 16);
  ctx.fill();
  ctx.strokeStyle = '#ff5c5c';
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, 'WAKTU HABIS', VIEW_W / 2, 315, 38, '#ff5c5c');
  text(ctx, `Masih ${remainingCount(state.level, state.found)} perbedaan belum ditemukan`, VIEW_W / 2, 360, 21, '#ffffff');
  text(ctx, 'Tekan R untuk mencoba lagi · Esc ke menu', VIEW_W / 2, 400, 18, '#cfd6e4');
}
