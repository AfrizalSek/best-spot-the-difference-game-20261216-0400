// Data enam level STASIUN KERETA SENJA: tiap level sepuluh perbedaan besar.
// Koordinat perbedaan memakai ruang panel 560 x 360 (kiri-atas = 0,0).
// kind menentukan gambar varian A/B di scene.js; a dan b adalah nilai swap-nya.

export const PANEL_W = 560;
export const PANEL_H = 360;

function diff(id, x, y, r, kind, a, b, label) {
  return { id, x, y, r, kind, a, b, label };
}

export const LEVELS = [
  {
    id: 1,
    name: 'Peron Senja',
    kind: 'peron',
    timeLimit: 150,
    sky: ['#3b1d5e', '#b84a6e', '#f59e5b'],
    seed: 1101,
    differences: [
      diff('l1-sign', 198, 62, 34, 'signText', 'YOGYAKARTA', 'SOLO BALAPAN', 'Papan nama stasiun'),
      diff('l1-signal', 492, 118, 30, 'signal', 'green', 'red', 'Lampu sinyal'),
      diff('l1-train', 205, 185, 36, 'trainColor', '#e07b2a', '#1f8a70', 'Warna gerbong'),
      diff('l1-clock', 415, 62, 30, 'clock', '16:40', '17:25', 'Jam stasiun'),
      diff('l1-sky', 56, 66, 30, 'skyObject', 'balloon', 'kite', 'Balon dan layangan'),
      diff('l1-cart', 285, 292, 34, 'cartSign', 'SATE', 'BAKSO', 'Gerobak makanan'),
      diff('l1-bag', 88, 292, 30, 'suitcase', '#d63a4e', '#2470c9', 'Koper penumpang'),
      diff('l1-umbrella', 448, 288, 32, 'umbrella', '#d63a4e', '#f2c230', 'Payung gerobak'),
      diff('l1-animal', 360, 150, 30, 'roofAnimal', 'cat', 'owl', 'Hewan di atap'),
      diff('l1-flag', 500, 52, 28, 'flag', 'none', 'id', 'Bendera stasiun'),
    ],
  },
  {
    id: 2,
    name: 'Gerbong Malam',
    kind: 'gerbong',
    timeLimit: 140,
    sky: ['#101a3d', '#27356e', '#6e4a8a'],
    seed: 2202,
    differences: [
      diff('l2-window', 140, 150, 34, 'windowBlock', 'lit', 'dark', 'Jendela gerbong'),
      diff('l2-stripe', 330, 205, 32, 'trainStripe', '#f2c230', '#38b6c9', 'Garis gerbong'),
      diff('l2-door', 455, 175, 32, 'trainDoor', 'closed', 'open', 'Pintu gerbong'),
      diff('l2-sign', 280, 60, 32, 'signText', 'ARGO LAWU', 'ARGO BROMO', 'Nama kereta'),
      diff('l2-moon', 70, 58, 30, 'moon', 'full', 'crescent', 'Bulan malam'),
      diff('l2-lamp', 500, 110, 30, 'lampColor', '#ffd75e', '#ff7a59', 'Lampu peron'),
      diff('l2-conductor', 110, 285, 30, 'personHat', '#2470c9', '#d63a4e', 'Topi petugas'),
      diff('l2-poster', 360, 300, 32, 'poster', 'mountain', 'beach', 'Poster wisata'),
      diff('l2-bag', 210, 300, 30, 'suitcase', '#1f8a70', '#8a4fd6', 'Tas penumpang'),
      diff('l2-number', 470, 262, 28, 'coachNumber', '3', '7', 'Nomor gerbong'),
    ],
  },
  {
    id: 3,
    name: 'Jembatan Kereta',
    kind: 'jembatan',
    timeLimit: 130,
    sky: ['#2a1a52', '#8a3d6e', '#e8763a'],
    seed: 3303,
    differences: [
      diff('l3-loco', 150, 140, 36, 'locoColor', '#3d7ac9', '#d63a4e', 'Warna lokomotif'),
      diff('l3-smoke', 95, 70, 30, 'smoke', 'white', 'none', 'Asap lokomotif'),
      diff('l3-boat', 180, 300, 32, 'boat', 'present', 'absent', 'Perahu di sungai'),
      diff('l3-light', 472, 122, 30, 'signal', 'green', 'red', 'Sinyal jembatan'),
      diff('l3-banner', 320, 60, 32, 'signText', 'SUNGAI PROGO', 'SUNGAI SERAYU', 'Papan jembatan'),
      diff('l3-truss', 390, 160, 32, 'trussLamp', '#ffd75e', '#38b6c9', 'Lampu rangka baja'),
      diff('l3-fish', 430, 305, 30, 'fishJump', 'present', 'absent', 'Ikan melompat'),
      diff('l3-tree', 60, 210, 30, 'tree', 'green', 'autumn', 'Pohon tepi sungai'),
      diff('l3-coach', 300, 145, 32, 'trainColor', '#2470c9', '#e07b2a', 'Warna gerbong'),
      diff('l3-sun', 505, 48, 28, 'sun', 'low', 'high', 'Matahari senja'),
    ],
  },
  {
    id: 4,
    name: 'Ruang Tunggu',
    kind: 'tunggu',
    timeLimit: 120,
    sky: ['#4a2c14', '#8a5a2b', '#d9a05b'],
    seed: 4404,
    differences: [
      diff('l4-board', 280, 70, 34, 'scheduleBoard', 'JAKARTA 18:05', 'SURABAYA 19:20', 'Papan jadwal'),
      diff('l4-clock', 90, 70, 30, 'clock', '17:55', '18:30', 'Jam dinding'),
      diff('l4-bench', 150, 265, 32, 'benchColor', '#8a5a2b', '#1f8a70', 'Bangku tunggu'),
      diff('l4-plant', 480, 250, 30, 'plantPot', '#1f8a70', '#d63a4e', 'Pot tanaman'),
      diff('l4-poster', 470, 110, 32, 'poster', 'mountain', 'beach', 'Poster di dinding'),
      diff('l4-lamp', 408, 52, 28, 'lampColor', '#ffd75e', '#38b6c9', 'Lampu gantung'),
      diff('l4-cat', 320, 300, 30, 'floorAnimal', 'cat', 'dog', 'Hewan di lantai'),
      diff('l4-bag', 60, 300, 30, 'suitcase', '#f2c230', '#2470c9', 'Koper di lantai'),
      diff('l4-ticket', 200, 140, 32, 'ticketWindow', 'open', 'closed', 'Loket tiket'),
      diff('l4-person', 400, 210, 30, 'personShirt', '#d63a4e', '#2470c9', 'Baju penumpang'),
    ],
  },
  {
    id: 5,
    name: 'Depo Lokomotif',
    kind: 'depo',
    timeLimit: 110,
    sky: ['#1c2b3a', '#3d5a6e', '#c96e3a'],
    seed: 5505,
    differences: [
      diff('l5-loco', 220, 180, 38, 'locoColor', '#274156', '#1f8a70', 'Lokomotif depo'),
      diff('l5-number', 220, 130, 30, 'coachNumber', 'CC 206', 'CC 203', 'Nomor lokomotif'),
      diff('l5-tower', 470, 110, 32, 'waterTower', 'full', 'empty', 'Menara air'),
      diff('l5-crane', 90, 110, 32, 'craneLoad', 'wheel', 'crate', 'Derek depo'),
      diff('l5-signal', 500, 220, 30, 'signal', 'green', 'red', 'Sinyal depo'),
      diff('l5-barrel', 120, 300, 30, 'barrel', '#2470c9', '#d63a4e', 'Drum oli'),
      diff('l5-worker', 350, 285, 30, 'personHat', '#f2c230', '#ffffff', 'Helm pekerja'),
      diff('l5-sign', 320, 55, 32, 'signText', 'DEPO SOLO', 'DEPO MADIUN', 'Papan depo'),
      diff('l5-smoke', 160, 70, 30, 'smoke', 'white', 'grey', 'Asap cerobong'),
      diff('l5-wheel', 420, 305, 30, 'spareWheel', 'present', 'absent', 'Roda cadangan'),
    ],
  },
  {
    id: 6,
    name: 'Pasar Stasiun Malam',
    kind: 'pasar',
    timeLimit: 100,
    sky: ['#160f33', '#3d2566', '#8a3d6e'],
    seed: 6606,
    differences: [
      diff('l6-lantern', 120, 80, 32, 'lantern', '#d63a4e', '#f2c230', 'Lampion pasar'),
      diff('l6-stall', 280, 150, 34, 'stallSign', 'KOPI', 'ES TEH', 'Papan lapak'),
      diff('l6-becak', 452, 282, 36, 'becakRoof', '#1f8a70', '#d63a4e', 'Atap becak'),
      diff('l6-cart', 110, 280, 32, 'cartSign', 'BAKSO', 'MIE AYAM', 'Gerobak bakso'),
      diff('l6-string', 360, 70, 30, 'lampString', 'warm', 'rainbow', 'Rentet lampu'),
      diff('l6-person', 220, 290, 30, 'personShirt', '#f2c230', '#8a4fd6', 'Baju pembeli'),
      diff('l6-fruit', 500, 160, 30, 'fruitPile', 'orange', 'apple', 'Tumpukan buah'),
      diff('l6-moon', 60, 50, 28, 'moon', 'full', 'crescent', 'Bulan pasar malam'),
      diff('l6-poster', 292, 238, 30, 'poster', 'beach', 'mountain', 'Poster pasar'),
      diff('l6-bag', 60, 200, 28, 'suitcase', '#8a4fd6', '#1f8a70', 'Tas belanja'),
    ],
  },
];

export function totalDifferences() {
  return LEVELS.reduce((sum, level) => sum + level.differences.length, 0);
}

export function levelById(id) {
  return LEVELS.find((level) => level.id === id) || LEVELS[0];
}
