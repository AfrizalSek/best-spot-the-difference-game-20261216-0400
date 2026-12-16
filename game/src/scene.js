// Menggambar adegan stasiun pada canvas 2D: primitif gambar, adegan dasar
// per level, dan varian A/B tiap perbedaan. Semua deterministik (benih tetap),
// tanpa aset luar: langit senja, skyline, kereta, orang, gerobak, becak.

import { PANEL_H, PANEL_W } from './levels.js';
import { seededRandom } from './logic.js';

const INK = '#241733';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function skyGradient(ctx, colors) {
  const g = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  g.addColorStop(0, colors[0]);
  g.addColorStop(0.55, colors[1]);
  g.addColorStop(1, colors[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}

// Skyline kota dengan jendela menyala, stabil lewat benih level.
function drawSkyline(ctx, seed, baseY, color) {
  const rand = seededRandom(seed);
  ctx.fillStyle = color;
  let x = -10;
  while (x < PANEL_W + 10) {
    const w = 34 + rand() * 42;
    const h = 60 + rand() * 90;
    ctx.fillRect(x, baseY - h, w, h);
    ctx.fillStyle = '#ffd75e';
    for (let wy = baseY - h + 8; wy < baseY - 8; wy += 13) {
      for (let wx = x + 5; wx < x + w - 6; wx += 11) {
        if (rand() > 0.45) ctx.fillRect(wx, wy, 5, 7);
      }
    }
    ctx.fillStyle = color;
    x += w + 3;
  }
}

// Rentet lampu gantung melengkung antar dua titik.
function drawLampString(ctx, x1, y1, x2, y2, colors, seed) {
  const rand = seededRandom(seed);
  ctx.strokeStyle = 'rgba(20,12,30,0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + 26, x2, y2);
  ctx.stroke();
  const steps = 9;
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + 26) + t * t * y2;
    const color = colors[Math.floor(rand() * colors.length)];
    circle(ctx, x, y + 5, 5, color);
    circle(ctx, x, y + 5, 9, 'rgba(255,215,94,0.18)');
  }
}

// Orang sederhana berwajah jelas: kepala, badan, kaki.
function drawPerson(ctx, x, y, scale, shirt, skin, hatColor) {
  const s = scale;
  ctx.fillStyle = '#2b3a55';
  ctx.fillRect(x - 5 * s, y + 16 * s, 4 * s, 13 * s);
  ctx.fillRect(x + 1 * s, y + 16 * s, 4 * s, 13 * s);
  ctx.fillStyle = shirt;
  roundRect(ctx, x - 8 * s, y, 16 * s, 18 * s, 5 * s);
  ctx.fill();
  circle(ctx, x, y - 8 * s, 8 * s, skin);
  ctx.fillStyle = INK;
  circle(ctx, x - 3 * s, y - 9 * s, 1.2 * s, INK);
  circle(ctx, x + 3 * s, y - 9 * s, 1.2 * s, INK);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4 * s;
  ctx.beginPath();
  ctx.arc(x, y - 6 * s, 3.4 * s, 0.25, Math.PI - 0.25);
  ctx.stroke();
  if (hatColor) {
    ctx.fillStyle = hatColor;
    ctx.beginPath();
    ctx.arc(x, y - 13 * s, 8 * s, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(x - 11 * s, y - 14 * s, 22 * s, 3 * s);
  }
}

// Gerobak makanan beroda dengan papan nama.
function drawFoodCart(ctx, x, y, bodyColor, signText) {
  ctx.fillStyle = bodyColor;
  roundRect(ctx, x - 42, y - 12, 84, 42, 6);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  roundRect(ctx, x - 30, y - 34, 60, 24, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#c2263a';
  let signSize = 15;
  ctx.font = `bold ${signSize}px system-ui, sans-serif`;
  while (ctx.measureText(signText).width > 54 && signSize > 9) {
    signSize -= 1;
    ctx.font = `bold ${signSize}px system-ui, sans-serif`;
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(signText, x, y - 21);
  circle(ctx, x - 26, y + 36, 9, INK);
  circle(ctx, x + 26, y + 36, 9, INK);
  circle(ctx, x - 26, y + 36, 3.5, '#cfd6e4');
  circle(ctx, x + 26, y + 36, 3.5, '#cfd6e4');
  ctx.fillStyle = '#f7e8c9';
  ctx.fillRect(x - 36, y - 6, 20, 14);
  ctx.fillRect(x + 12, y - 6, 20, 14);
}

// Payung gerobak: tiang + tudung setengah lingkaran bergaris.
function drawUmbrella(ctx, x, y, color) {
  ctx.strokeStyle = '#5a3d1e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, y + 34);
  ctx.lineTo(x, y - 30);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y - 26, 40, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(36,23,51,0.45)';
  ctx.lineWidth = 2;
  for (const dx of [-24, 0, 24]) {
    ctx.beginPath();
    ctx.moveTo(x, y - 64);
    ctx.lineTo(x + dx, y - 26);
    ctx.stroke();
  }
  circle(ctx, x, y - 66, 4, INK);
}

// Becak: roda besar belakang, atap melengkung, kursi penumpang, pengayuh.
function drawBecak(ctx, x, y, roofColor) {
  // Roda besar belakang + roda depan kecil.
  circle(ctx, x + 36, y + 24, 20, INK);
  circle(ctx, x + 36, y + 24, 7, '#cfd6e4');
  circle(ctx, x - 38, y + 32, 12, INK);
  circle(ctx, x - 38, y + 32, 4, '#cfd6e4');
  ctx.strokeStyle = '#cfd6e4';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x + 36, y + 4);
  ctx.lineTo(x + 36, y + 44);
  ctx.moveTo(x + 16, y + 24);
  ctx.lineTo(x + 56, y + 24);
  ctx.stroke();
  // Rangka dan kursi penumpang.
  ctx.strokeStyle = '#274156';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x - 34, y + 32);
  ctx.lineTo(x + 34, y + 26);
  ctx.stroke();
  ctx.fillStyle = '#7a4a21';
  roundRect(ctx, x - 40, y - 2, 44, 16, 4);
  ctx.fill();
  ctx.fillStyle = '#a86a33';
  roundRect(ctx, x - 40, y - 22, 10, 24, 4);
  ctx.fill();
  // Atap melengkung di atas kursi penumpang.
  ctx.fillStyle = roofColor;
  ctx.beginPath();
  ctx.arc(x - 16, y - 20, 34, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.strokeStyle = '#274156';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 44, y - 18);
  ctx.lineTo(x - 44, y + 8);
  ctx.moveTo(x + 12, y - 18);
  ctx.lineTo(x + 12, y + 8);
  ctx.stroke();
  // Penumpang duduk + pengayuh di belakang.
  drawPerson(ctx, x - 18, y - 8, 0.62, '#f2c230', '#f2c49b', null);
  drawPerson(ctx, x + 38, y - 14, 0.78, '#2470c9', '#c98a5e', '#d63a4e');
}

// Gerbong kereta: badan, jendela menyala, roda, garis bawah.
function drawCoach(ctx, x, y, w, color, litWindows) {
  ctx.fillStyle = color;
  roundRect(ctx, x, y, w, 58, 10);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = 'rgba(36,23,51,0.35)';
  ctx.fillRect(x, y + 44, w, 14);
  const cols = Math.max(3, Math.floor(w / 38));
  for (let i = 0; i < cols; i++) {
    const wx = x + 12 + i * ((w - 24) / cols);
    ctx.fillStyle = litWindows ? '#ffe9a8' : '#33415e';
    roundRect(ctx, wx, y + 12, 26, 24, 4);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    if (litWindows) {
      circle(ctx, wx + 13, y + 24, 5, '#f2c49b');
    }
  }
  circle(ctx, x + 26, y + 66, 11, INK);
  circle(ctx, x + w - 26, y + 66, 11, INK);
  circle(ctx, x + 26, y + 66, 4, '#cfd6e4');
  circle(ctx, x + w - 26, y + 66, 4, '#cfd6e4');
}

// Lokomotif: badan panjang, kabin, cerobong, roda besar.
function drawLocomotive(ctx, x, y, color) {
  ctx.fillStyle = color;
  roundRect(ctx, x, y + 14, 120, 44, 8);
  ctx.fill();
  roundRect(ctx, x + 84, y - 16, 44, 42, 6);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  roundRect(ctx, x, y + 14, 120, 44, 8);
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(x + 94, y - 8, 24, 20);
  ctx.fillStyle = INK;
  ctx.fillRect(x + 14, y - 8, 14, 24);
  ctx.fillStyle = '#d63a4e';
  ctx.beginPath();
  ctx.moveTo(x - 2, y + 58);
  ctx.lineTo(x - 16, y + 74);
  ctx.lineTo(x + 12, y + 74);
  ctx.closePath();
  ctx.fill();
  circle(ctx, x + 30, y + 66, 13, INK);
  circle(ctx, x + 78, y + 66, 13, INK);
  circle(ctx, x + 112, y + 66, 10, INK);
  circle(ctx, x + 30, y + 66, 5, '#cfd6e4');
  circle(ctx, x + 78, y + 66, 5, '#cfd6e4');
  circle(ctx, x + 8, y + 34, 6, '#ffd75e');
}

// Papan nama besar berbingkai kuning, teks selalu muat (font menyesuaikan).
function drawSignBoard(ctx, x, y, w, h, text, bg) {
  ctx.fillStyle = bg || '#14532d';
  roundRect(ctx, x - w / 2, y - h / 2, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = '#f2c230';
  ctx.lineWidth = 4;
  ctx.stroke();
  let size = 21;
  ctx.font = `bold ${size}px system-ui, sans-serif`;
  while (ctx.measureText(text).width > w - 16 && size > 11) {
    size -= 1;
    ctx.font = `bold ${size}px system-ui, sans-serif`;
  }
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
}

// Jam stasiun: lingkaran putih, jarum sesuai teks "HH:MM".
function drawStationClock(ctx, x, y, timeText) {
  circle(ctx, x, y, 26, '#ffffff');
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x, y, 26, 0, Math.PI * 2);
  ctx.stroke();
  const [hh, mm] = timeText.split(':').map(Number);
  const hourAngle = ((hh % 12) + mm / 60) * (Math.PI / 6) - Math.PI / 2;
  const minAngle = mm * (Math.PI / 30) - Math.PI / 2;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + Math.cos(hourAngle) * 13, y + Math.sin(hourAngle) * 13);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + Math.cos(minAngle) * 19, y + Math.sin(minAngle) * 19);
  ctx.stroke();
  circle(ctx, x, y, 3, INK);
}

// Lampu sinyal kereta: tiang + kotak lampu merah/hijau besar.
function drawSignal(ctx, x, y, state) {
  ctx.fillStyle = '#2b2b33';
  ctx.fillRect(x - 3, y + 10, 6, 44);
  roundRect(ctx, x - 14, y - 30, 28, 44, 6);
  ctx.fill();
  circle(ctx, x, y - 16, 10, state === 'red' ? '#ff4040' : '#5a2020');
  circle(ctx, x, y + 4, 10, state === 'green' ? '#2ee66b' : '#1d4d2a');
  if (state === 'red') circle(ctx, x, y - 16, 17, 'rgba(255,64,64,0.25)');
  if (state === 'green') circle(ctx, x, y + 4, 17, 'rgba(46,230,107,0.25)');
}

// Koper besar berpegangan.
function drawSuitcase(ctx, x, y, color) {
  ctx.fillStyle = color;
  roundRect(ctx, x - 24, y - 20, 48, 40, 7);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y - 20, 11, Math.PI, 0);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 24, y);
  ctx.lineTo(x + 24, y);
  ctx.stroke();
}

function drawCat(ctx, x, y) {
  ctx.fillStyle = '#e07b2a';
  ctx.beginPath();
  ctx.ellipse(x, y + 8, 22, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  circle(ctx, x - 16, y - 2, 11, '#e07b2a');
  ctx.beginPath();
  ctx.moveTo(x - 24, y - 10);
  ctx.lineTo(x - 20, y - 20);
  ctx.lineTo(x - 14, y - 11);
  ctx.moveTo(x - 12, y - 11);
  ctx.lineTo(x - 7, y - 20);
  ctx.lineTo(x - 5, y - 10);
  ctx.fill();
  ctx.strokeStyle = '#e07b2a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(x + 26, y + 2, 12, -0.4, 1.6);
  ctx.stroke();
  circle(ctx, x - 19, y - 3, 1.8, INK);
  circle(ctx, x - 12, y - 3, 1.8, INK);
}

function drawOwl(ctx, x, y) {
  ctx.fillStyle = '#8a6a4a';
  ctx.beginPath();
  ctx.ellipse(x, y + 4, 16, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  circle(ctx, x - 6, y - 6, 6, '#ffffff');
  circle(ctx, x + 6, y - 6, 6, '#ffffff');
  circle(ctx, x - 6, y - 6, 3, INK);
  circle(ctx, x + 6, y - 6, 3, INK);
  ctx.fillStyle = '#f2c230';
  ctx.beginPath();
  ctx.moveTo(x - 4, y + 1);
  ctx.lineTo(x + 4, y + 1);
  ctx.lineTo(x, y + 7);
  ctx.closePath();
  ctx.fill();
}

function drawDog(ctx, x, y) {
  ctx.fillStyle = '#a86a33';
  ctx.beginPath();
  ctx.ellipse(x, y + 8, 22, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  circle(ctx, x - 18, y - 2, 11, '#a86a33');
  ctx.fillStyle = '#7a4a21';
  ctx.beginPath();
  ctx.ellipse(x - 24, y - 6, 5, 9, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a86a33';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 20, y + 2);
  ctx.lineTo(x + 30, y - 10);
  ctx.stroke();
  circle(ctx, x - 21, y - 3, 1.8, INK);
}

// Poster wisata: bingkai + gambar gunung atau pantai.
function drawPoster(ctx, x, y, scene) {
  ctx.fillStyle = '#ffffff';
  roundRect(ctx, x - 26, y - 32, 52, 64, 4);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  if (scene === 'mountain') {
    ctx.fillStyle = '#7ec8e3';
    ctx.fillRect(x - 20, y - 26, 40, 40);
    ctx.fillStyle = '#3d7a4a';
    ctx.beginPath();
    ctx.moveTo(x - 20, y + 14);
    ctx.lineTo(x - 4, y - 16);
    ctx.lineTo(x + 8, y + 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2b5a38';
    ctx.beginPath();
    ctx.moveTo(x, y + 14);
    ctx.lineTo(x + 12, y - 8);
    ctx.lineTo(x + 20, y + 14);
    ctx.closePath();
    ctx.fill();
    circle(ctx, x + 12, y - 18, 5, '#ffd75e');
  } else {
    ctx.fillStyle = '#f2c230';
    ctx.fillRect(x - 20, y + 4, 40, 10);
    ctx.fillStyle = '#38b6c9';
    ctx.fillRect(x - 20, y - 26, 40, 30);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 16, y - 8);
    ctx.quadraticCurveTo(x - 8, y - 14, x, y - 8);
    ctx.quadraticCurveTo(x + 8, y - 14, x + 16, y - 8);
    ctx.stroke();
    circle(ctx, x - 12, y - 18, 5, '#ffd75e');
  }
  ctx.fillStyle = INK;
  ctx.font = 'bold 9px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(scene === 'mountain' ? 'BROMO' : 'PANTAI', x, y + 24);
}

// Peron: lantai ubin + garis kuning pengaman + rel.
function drawPlatform(ctx, y) {
  ctx.fillStyle = '#6e5646';
  ctx.fillRect(0, y, PANEL_W, PANEL_H - y);
  ctx.strokeStyle = 'rgba(36,23,51,0.35)';
  ctx.lineWidth = 2;
  for (let x = 0; x < PANEL_W; x += 46) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 14, PANEL_H);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, y + 34);
  ctx.lineTo(PANEL_W, y + 34);
  ctx.stroke();
  ctx.fillStyle = '#f2c230';
  ctx.fillRect(0, y + 8, PANEL_W, 7);
}

function drawRails(ctx, y) {
  ctx.fillStyle = '#3a3a44';
  ctx.fillRect(0, y, PANEL_W, 16);
  ctx.fillStyle = '#9aa3b5';
  ctx.fillRect(0, y + 2, PANEL_W, 3);
  ctx.fillRect(0, y + 10, PANEL_W, 3);
  ctx.fillStyle = '#5a4632';
  for (let x = 6; x < PANEL_W; x += 26) ctx.fillRect(x, y + 4, 12, 8);
}

function drawStationRoof(ctx, y) {
  ctx.fillStyle = '#4a2c52';
  ctx.beginPath();
  ctx.moveTo(20, y);
  ctx.lineTo(70, y - 26);
  ctx.lineTo(490, y - 26);
  ctx.lineTo(540, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6e3d78';
  ctx.fillRect(20, y, 520, 8);
  ctx.fillStyle = '#3a2440';
  for (const x of [60, 180, 300, 420, 520]) ctx.fillRect(x, y, 10, 60);
}

// ---- Adegan dasar per level (identik di kedua panel) ----

function basePeron(ctx, level) {
  skyGradient(ctx, level.sky);
  drawSkyline(ctx, level.seed, 190, '#33204d');
  drawStationRoof(ctx, 128);
  drawLampString(ctx, 30, 140, 530, 140, ['#ffd75e', '#ff9d5c', '#7ec8e3'], level.seed + 7);
  drawRails(ctx, 238);
  drawLocomotive(ctx, 26, 168, '#23232e');
  drawPlatform(ctx, 254);
  drawPerson(ctx, 160, 300, 0.9, '#f2c230', '#8a5a3a', '#2470c9');
  drawPerson(ctx, 355, 302, 0.75, '#d65a8a', '#f2c49b', null);
  drawPerson(ctx, 378, 312, 0.55, '#f2c230', '#f2c49b', null);
  drawPerson(ctx, 505, 300, 0.85, '#8a4fd6', '#c98a5e', '#d63a4e');
  circle(ctx, 52, 322, 13, '#1f8a5a');
  ctx.fillStyle = '#b84a3a';
  ctx.fillRect(42, 330, 20, 14);
}

function baseGerbong(ctx, level) {
  skyGradient(ctx, level.sky);
  const rand = seededRandom(level.seed + 3);
  for (let i = 0; i < 40; i++) circle(ctx, rand() * PANEL_W, rand() * 110, 1.6, 'rgba(255,255,255,0.8)');
  drawSkyline(ctx, level.seed, 210, '#1a2447');
  drawCoach(ctx, 60, 118, 200, '#2470c9', true);
  drawCoach(ctx, 275, 118, 210, '#274156', true);
  drawRails(ctx, 196);
  drawPlatform(ctx, 212);
  drawPerson(ctx, 290, 268, 0.9, '#e07b2a', '#f2c49b', null);
  drawPerson(ctx, 60, 270, 0.85, '#1f8a70', '#c98a5e', null);
  ctx.fillStyle = '#5a4632';
  ctx.fillRect(300, 300, 90, 10);
  ctx.fillRect(306, 310, 8, 22);
  ctx.fillRect(376, 310, 8, 22);
}

function baseJembatan(ctx, level) {
  skyGradient(ctx, level.sky);
  drawSkyline(ctx, level.seed, 150, '#2c1c46');
  // Sungai.
  const river = ctx.createLinearGradient(0, 250, 0, PANEL_H);
  river.addColorStop(0, '#2b6ea8');
  river.addColorStop(1, '#173d63');
  ctx.fillStyle = river;
  ctx.fillRect(0, 250, PANEL_W, PANEL_H - 250);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  const rand = seededRandom(level.seed + 11);
  for (let i = 0; i < 14; i++) {
    const x = rand() * 520;
    const y = 262 + rand() * 80;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 22 + rand() * 20, y);
    ctx.stroke();
  }
  // Rangka baja jembatan.
  ctx.strokeStyle = '#1f2b3d';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(0, 205);
  ctx.lineTo(PANEL_W, 205);
  ctx.moveTo(0, 108);
  ctx.lineTo(PANEL_W, 108);
  ctx.stroke();
  ctx.lineWidth = 5;
  for (let x = 0; x <= PANEL_W; x += 70) {
    ctx.beginPath();
    ctx.moveTo(x, 108);
    ctx.lineTo(x, 205);
    ctx.moveTo(x, 205);
    ctx.lineTo(Math.min(PANEL_W, x + 70), 108);
    ctx.stroke();
  }
  ctx.fillStyle = '#1f2b3d';
  ctx.fillRect(96, 205, 22, 60);
  ctx.fillRect(430, 205, 22, 60);
  drawRails(ctx, 196);
}

function baseTunggu(ctx, level) {
  ctx.fillStyle = '#7a4a2b';
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(0, 0, PANEL_W, 220);
  ctx.fillStyle = '#5a3d24';
  ctx.fillRect(0, 220, PANEL_W, 140);
  ctx.strokeStyle = 'rgba(36,23,51,0.3)';
  ctx.lineWidth = 2;
  for (let x = 0; x < PANEL_W; x += 56) {
    ctx.beginPath();
    ctx.moveTo(x, 220);
    ctx.lineTo(x - 18, PANEL_H);
    ctx.stroke();
  }
  // Jendela besar ke peron senja.
  ctx.fillStyle = '#e8763a';
  roundRect(ctx, 30, 30, 110, 90, 6);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(85, 30);
  ctx.lineTo(85, 120);
  ctx.stroke();
  drawPerson(ctx, 250, 235, 0.95, '#2470c9', '#f2c49b', '#f2c230');
  drawPerson(ctx, 480, 235, 0.9, '#1f8a70', '#c98a5e', null);
  drawLampString(ctx, 150, 26, 520, 26, ['#ffd75e'], level.seed + 5);
}

function baseDepo(ctx, level) {
  skyGradient(ctx, level.sky);
  drawSkyline(ctx, level.seed, 170, '#22303f');
  // Gedung depo.
  ctx.fillStyle = '#3d4a5a';
  ctx.fillRect(30, 90, 500, 130);
  ctx.fillStyle = '#2b3644';
  ctx.beginPath();
  ctx.moveTo(20, 92);
  ctx.lineTo(280, 40);
  ctx.lineTo(540, 92);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  for (let x = 60; x < 500; x += 52) ctx.fillRect(x, 112, 30, 22);
  drawRails(ctx, 238);
  drawPlatform(ctx, 254);
  drawPerson(ctx, 260, 300, 0.9, '#e07b2a', '#f2c49b', null);
  drawPerson(ctx, 470, 302, 0.85, '#2470c9', '#c98a5e', null);
}

function basePasar(ctx, level) {
  skyGradient(ctx, level.sky);
  drawSkyline(ctx, level.seed, 190, '#241740');
  // Lapak-lapak pasar.
  for (const [x, color] of [[40, '#d63a4e'], [200, '#1f8a70'], [360, '#e07b2a'], [470, '#2470c9']]) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - 46, 196);
    ctx.lineTo(x, 168);
    ctx.lineTo(x + 46, 196);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5a3d24';
    ctx.fillRect(x - 40, 196, 80, 44);
    ctx.fillStyle = '#ffd75e';
    ctx.fillRect(x - 34, 206, 14, 12);
    ctx.fillRect(x - 10, 206, 14, 12);
    ctx.fillRect(x + 14, 206, 14, 12);
  }
  drawPlatform(ctx, 242);
  drawPerson(ctx, 170, 300, 0.9, '#d65a8a', '#f2c49b', null);
  drawPerson(ctx, 310, 302, 0.85, '#38b6c9', '#c98a5e', '#f2c230');
  drawPerson(ctx, 520, 298, 0.9, '#e07b2a', '#8a5a3a', null);
}

const BASE_SCENES = {
  peron: basePeron,
  gerbong: baseGerbong,
  jembatan: baseJembatan,
  tunggu: baseTunggu,
  depo: baseDepo,
  pasar: basePasar,
};

// ---- Varian perbedaan: gambar swap besar di posisi perbedaan ----

function drawDifferenceVariant(ctx, d, variant) {
  const v = variant === 'A' ? d.a : d.b;
  const { x, y } = d;
  switch (d.kind) {
    case 'signText':
      drawSignBoard(ctx, x, y, 168, 46, v);
      break;
    case 'scheduleBoard':
      drawSignBoard(ctx, x, y, 196, 48, v, '#1c2b3d');
      break;
    case 'signal':
      drawSignal(ctx, x, y, v);
      break;
    case 'trainColor':
      drawCoach(ctx, x - 78, y - 28, 156, v, true);
      break;
    case 'locoColor':
      drawLocomotive(ctx, x - 62, y - 24, v);
      break;
    case 'clock':
      drawStationClock(ctx, x, y, v);
      break;
    case 'skyObject':
      if (v === 'balloon') {
        circle(ctx, x, y - 8, 24, '#e53b4e');
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x, y + 16);
        ctx.quadraticCurveTo(x + 8, y + 30, x, y + 42);
        ctx.stroke();
        circle(ctx, x - 8, y - 16, 6, 'rgba(255,255,255,0.5)');
      } else {
        ctx.fillStyle = '#f2a51e';
        ctx.beginPath();
        ctx.moveTo(x, y - 28);
        ctx.lineTo(x + 22, y);
        ctx.lineTo(x, y + 28);
        ctx.lineTo(x - 22, y);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#c2263a';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x, y + 28);
        ctx.quadraticCurveTo(x - 10, y + 40, x + 4, y + 48);
        ctx.stroke();
      }
      break;
    case 'cartSign':
      drawFoodCart(ctx, x, y, v === 'SATE' || v === 'BAKSO' ? '#e8a51e' : '#38b6c9', v);
      break;
    case 'suitcase':
      drawSuitcase(ctx, x, y, v);
      break;
    case 'umbrella':
      drawUmbrella(ctx, x, y, v);
      break;
    case 'roofAnimal':
      if (v === 'cat') drawCat(ctx, x, y);
      else drawOwl(ctx, x, y);
      break;
    case 'floorAnimal':
      if (v === 'cat') drawCat(ctx, x, y);
      else drawDog(ctx, x, y);
      break;
    case 'flag':
      ctx.strokeStyle = '#e8e8e8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x - 22, y + 30);
      ctx.lineTo(x - 22, y - 30);
      ctx.stroke();
      if (v === 'id') {
        ctx.fillStyle = '#e53b4e';
        ctx.fillRect(x - 22, y - 30, 46, 15);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x - 22, y - 15, 46, 15);
      } else {
        ctx.fillStyle = '#8a4fd6';
        ctx.fillRect(x - 22, y - 30, 46, 30);
        circle(ctx, x + 1, y - 15, 8, '#f2c230');
      }
      break;
    case 'windowBlock':
      ctx.fillStyle = v === 'lit' ? '#ffe9a8' : '#22304d';
      roundRect(ctx, x - 40, y - 20, 80, 40, 6);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, y - 20);
      ctx.lineTo(x, y + 20);
      ctx.stroke();
      if (v === 'lit') {
        circle(ctx, x - 20, y + 2, 8, '#f2c49b');
        circle(ctx, x + 20, y + 2, 8, '#c98a5e');
      }
      break;
    case 'trainStripe':
      ctx.fillStyle = v;
      roundRect(ctx, x - 52, y - 12, 104, 24, 6);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.stroke();
      break;
    case 'trainDoor':
      ctx.fillStyle = '#33415e';
      roundRect(ctx, x - 24, y - 38, 48, 76, 6);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      if (v === 'open') {
        ctx.fillStyle = '#ffe9a8';
        ctx.fillRect(x - 18, y - 32, 36, 64);
        drawPerson(ctx, x, y - 4, 0.7, '#d63a4e', '#f2c49b', null);
      } else {
        ctx.fillStyle = '#7ec8e3';
        ctx.fillRect(x - 16, y - 30, 32, 24);
        circle(ctx, x + 14, y + 4, 4, '#f2c230');
      }
      break;
    case 'moon':
      circle(ctx, x, y, 24, '#f7e8c9');
      if (v === 'crescent') circle(ctx, x + 12, y - 6, 20, '#27356e');
      circle(ctx, x - 7, y + 5, 4, 'rgba(180,160,110,0.7)');
      circle(ctx, x + 4, y - 9, 3, 'rgba(180,160,110,0.7)');
      break;
    case 'sun':
      circle(ctx, x, v === 'low' ? y + 10 : y - 12, 22, '#ffb03a');
      circle(ctx, x, v === 'low' ? y + 10 : y - 12, 32, 'rgba(255,176,58,0.25)');
      break;
    case 'lampColor':
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, y - 34);
      ctx.lineTo(x, y - 14);
      ctx.stroke();
      circle(ctx, x, y, 15, v);
      circle(ctx, x, y, 26, 'rgba(255,215,94,0.22)');
      ctx.fillStyle = INK;
      ctx.fillRect(x - 16, y - 18, 32, 6);
      break;
    case 'personHat':
      drawPerson(ctx, x, y, 1.0, '#e07b2a', '#f2c49b', v);
      break;
    case 'personShirt':
      drawPerson(ctx, x, y, 1.0, v, '#f2c49b', null);
      break;
    case 'poster':
      drawPoster(ctx, x, y, v);
      break;
    case 'coachNumber':
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, x - 34, y - 20, 68, 40, 6);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.font = 'bold 22px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(v, x, y + 1);
      break;
    case 'smoke':
      if (v !== 'none') {
        const color = v === 'white' ? 'rgba(255,255,255,0.92)' : 'rgba(120,120,130,0.92)';
        circle(ctx, x, y + 10, 14, color);
        circle(ctx, x - 14, y - 2, 11, color);
        circle(ctx, x + 12, y - 6, 12, color);
        circle(ctx, x - 2, y - 16, 9, color);
      }
      break;
    case 'boat':
      if (v === 'present') {
        ctx.fillStyle = '#8a4a21';
        ctx.beginPath();
        ctx.moveTo(x - 36, y);
        ctx.lineTo(x + 36, y);
        ctx.lineTo(x + 24, y + 18);
        ctx.lineTo(x - 24, y + 18);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#e8e8e8';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y - 34);
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(x, y - 34);
        ctx.lineTo(x + 24, y - 4);
        ctx.lineTo(x, y - 4);
        ctx.closePath();
        ctx.fill();
      }
      break;
    case 'fishJump':
      if (v === 'present') {
        ctx.fillStyle = '#f2a51e';
        ctx.beginPath();
        ctx.ellipse(x, y, 20, 9, -0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x + 16, y + 6);
        ctx.lineTo(x + 28, y - 4);
        ctx.lineTo(x + 28, y + 14);
        ctx.closePath();
        ctx.fill();
        circle(ctx, x - 10, y - 4, 2.5, INK);
        ctx.strokeStyle = 'rgba(255,255,255,0.7)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y + 14, 16, 0.2, Math.PI - 0.2);
        ctx.stroke();
      }
      break;
    case 'tree':
      ctx.fillStyle = '#5a3d24';
      ctx.fillRect(x - 5, y + 6, 10, 34);
      circle(ctx, x, y - 12, 26, v === 'green' ? '#1f8a5a' : '#e8763a');
      circle(ctx, x - 18, y + 2, 17, v === 'green' ? '#27a86b' : '#f2a51e');
      circle(ctx, x + 18, y + 2, 17, v === 'green' ? '#176e47' : '#d65a2a');
      break;
    case 'trussLamp':
      circle(ctx, x, y, 16, v);
      circle(ctx, x, y, 27, 'rgba(255,215,94,0.22)');
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(x, y, 16, 0, Math.PI * 2);
      ctx.stroke();
      break;
    case 'benchColor':
      ctx.fillStyle = v;
      ctx.fillRect(x - 46, y - 8, 92, 12);
      ctx.fillRect(x - 46, y - 30, 92, 10);
      ctx.fillStyle = '#3a2c1c';
      ctx.fillRect(x - 40, y + 4, 9, 26);
      ctx.fillRect(x + 31, y + 4, 9, 26);
      ctx.fillRect(x - 44, y - 30, 7, 24);
      ctx.fillRect(x + 37, y - 30, 7, 24);
      break;
    case 'plantPot':
      ctx.fillStyle = v;
      ctx.beginPath();
      ctx.moveTo(x - 18, y + 4);
      ctx.lineTo(x + 18, y + 4);
      ctx.lineTo(x + 13, y + 30);
      ctx.lineTo(x - 13, y + 30);
      ctx.closePath();
      ctx.fill();
      circle(ctx, x, y - 12, 17, '#1f8a5a');
      circle(ctx, x - 15, y - 2, 12, '#27a86b');
      circle(ctx, x + 15, y - 2, 12, '#176e47');
      break;
    case 'ticketWindow':
      ctx.fillStyle = '#3d2b1a';
      roundRect(ctx, x - 42, y - 34, 84, 68, 6);
      ctx.fill();
      if (v === 'open') {
        ctx.fillStyle = '#ffe9a8';
        ctx.fillRect(x - 34, y - 26, 68, 44);
        drawPerson(ctx, x, y - 6, 0.62, '#2470c9', '#f2c49b', null);
      } else {
        ctx.fillStyle = '#6e5646';
        for (let i = 0; i < 5; i++) ctx.fillRect(x - 34, y - 26 + i * 11, 68, 7);
      }
      ctx.fillStyle = '#f2c230';
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('LOKET', x, y + 26);
      break;
    case 'waterTower':
      ctx.strokeStyle = '#2b3644';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x - 22, y + 44);
      ctx.lineTo(x - 10, y - 6);
      ctx.moveTo(x + 22, y + 44);
      ctx.lineTo(x + 10, y - 6);
      ctx.stroke();
      ctx.fillStyle = '#5a6e82';
      roundRect(ctx, x - 30, y - 44, 60, 42, 6);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.stroke();
      if (v === 'full') {
        ctx.fillStyle = '#38b6c9';
        ctx.fillRect(x - 26, y - 40, 52, 20);
      }
      ctx.fillStyle = '#2b3644';
      ctx.beginPath();
      ctx.moveTo(x - 34, y - 44);
      ctx.lineTo(x, y - 60);
      ctx.lineTo(x + 34, y - 44);
      ctx.closePath();
      ctx.fill();
      break;
    case 'craneLoad':
      ctx.strokeStyle = '#2b3644';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x, y - 44);
      ctx.lineTo(x, y - 8);
      ctx.stroke();
      if (v === 'wheel') {
        circle(ctx, x, y + 10, 19, INK);
        circle(ctx, x, y + 10, 7, '#cfd6e4');
      } else {
        ctx.fillStyle = '#a86a33';
        ctx.fillRect(x - 22, y - 8, 44, 38);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.5;
        ctx.strokeRect(x - 22, y - 8, 44, 38);
        ctx.beginPath();
        ctx.moveTo(x - 22, y - 8);
        ctx.lineTo(x + 22, y + 30);
        ctx.moveTo(x + 22, y - 8);
        ctx.lineTo(x - 22, y + 30);
        ctx.stroke();
      }
      break;
    case 'barrel':
      ctx.fillStyle = v;
      roundRect(ctx, x - 18, y - 26, 36, 52, 6);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath();
      ctx.moveTo(x - 18, y - 8);
      ctx.lineTo(x + 18, y - 8);
      ctx.moveTo(x - 18, y + 10);
      ctx.lineTo(x + 18, y + 10);
      ctx.stroke();
      break;
    case 'spareWheel':
      if (v === 'present') {
        circle(ctx, x, y, 22, INK);
        circle(ctx, x, y, 9, '#cfd6e4');
        ctx.strokeStyle = '#cfd6e4';
        ctx.lineWidth = 3;
        for (let i = 0; i < 4; i++) {
          const a = (i * Math.PI) / 4;
          ctx.beginPath();
          ctx.moveTo(x - Math.cos(a) * 20, y - Math.sin(a) * 20);
          ctx.lineTo(x + Math.cos(a) * 20, y + Math.sin(a) * 20);
          ctx.stroke();
        }
      }
      break;
    case 'lantern':
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, y - 40);
      ctx.lineTo(x, y - 22);
      ctx.stroke();
      ctx.fillStyle = v;
      ctx.beginPath();
      ctx.ellipse(x, y, 24, 28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(36,23,51,0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(x, y, 12, 28, 0, 0, Math.PI * 2);
      ctx.stroke();
      circle(ctx, x, y, 40, 'rgba(255,215,94,0.16)');
      break;
    case 'stallSign':
      drawSignBoard(ctx, x, y, 120, 42, v, '#5a2b3d');
      break;
    case 'becakRoof':
      drawBecak(ctx, x, y, v);
      break;
    case 'lampString':
      drawLampString(ctx, x - 90, y - 20, x + 90, y - 20,
        v === 'warm' ? ['#ffd75e', '#ff9d5c'] : ['#ff5c7a', '#38b6c9', '#2ee66b', '#f2c230'], 4242);
      break;
    case 'fruitPile':
      ctx.fillStyle = '#7a4a21';
      ctx.fillRect(x - 40, y + 12, 80, 14);
      const fruit = v === 'orange' ? '#f28c1e' : '#d63a4e';
      for (const [dx, dy] of [[-26, 2], [-9, -2], [8, 2], [25, -2], [-17, -14], [0, -16], [17, -14], [0, -26]]) {
        circle(ctx, x + dx, y + dy, 10, fruit);
      }
      circle(ctx, x, y - 36, 5, '#1f8a5a');
      break;
    default:
      circle(ctx, x, y, 22, '#f2c230');
      break;
  }
}

// Gambar satu panel utuh (varian A atau B) ke konteks 560x360.
export function drawPanelScene(ctx, level, variant) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, PANEL_W, PANEL_H);
  ctx.clip();
  BASE_SCENES[level.kind](ctx, level);
  for (const d of level.differences) drawDifferenceVariant(ctx, d, variant);
  ctx.restore();
}

// Cincin hijau besar penanda perbedaan yang sudah ditemukan.
export function drawFoundRing(ctx, x, y, r) {
  ctx.strokeStyle = '#2ee66b';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, r + 5, 0, Math.PI * 2);
  ctx.stroke();
  const bx = x + r * 0.72;
  const by = y - r * 0.72;
  circle(ctx, bx, by, 13, '#2ee66b');
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(bx - 6, by);
  ctx.lineTo(bx - 1.5, by + 5);
  ctx.lineTo(bx + 7, by - 5);
  ctx.stroke();
}
