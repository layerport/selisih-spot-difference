// scenes.js — every picture in Selisih, drawn by hand in canvas 2D.
// Each scene draws itself twice: variant 0 is the left panel (Gambar A),
// variant 1 is the right panel (Gambar B) with the differences applied.
// A difference is { id, x, y, r, label }: the circle the player must click.
// Canvas space is 640 x 420 for every scene.

export const CANVAS_W = 640;
export const CANVAS_H = 420;

function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill();
}
function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill();
}
function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
}
function roundRect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill();
}
function line(ctx, x1, y1, x2, y2, color, width) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.stroke();
}
function poly(ctx, points, fill) {
  ctx.beginPath(); ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function text(ctx, s, x, y, size, color, align = 'center', bold = true) {
  ctx.font = `${bold ? 'bold ' : ''}${size}px "Trebuchet MS", sans-serif`;
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}
function sky(ctx, top, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, 420);
  g.addColorStop(0, top); g.addColorStop(1, bottom);
  ctx.fillStyle = g; ctx.fillRect(0, 0, 640, 420);
}
function cloud(ctx, x, y, s, color = '#ffffff') {
  ctx.fillStyle = color;
  circle(ctx, x, y, 18 * s, color); circle(ctx, x + 20 * s, y - 6 * s, 14 * s, color);
  circle(ctx, x + 40 * s, y, 16 * s, color); circle(ctx, x + 20 * s, y + 6 * s, 15 * s, color);
}
function sunFace(ctx, x, y, r, withGlasses) {
  circle(ctx, x, y, r, '#ffd94a');
  ctx.strokeStyle = '#f0a500'; ctx.lineWidth = 3;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    line(ctx, x + Math.cos(a) * (r + 4), y + Math.sin(a) * (r + 4),
      x + Math.cos(a) * (r + 12), y + Math.sin(a) * (r + 12), '#f0a500', 3);
  }
  if (withGlasses) {
    rect(ctx, x - 22, y - 8, 20, 12, '#222'); rect(ctx, x + 2, y - 8, 20, 12, '#222');
    line(ctx, x - 2, y - 2, x + 2, y - 2, '#222', 3);
    ctx.beginPath(); ctx.arc(x, y + 12, 7, 0, Math.PI); ctx.strokeStyle = '#7a3d0e'; ctx.lineWidth = 2.5; ctx.stroke();
  } else {
    circle(ctx, x - 10, y - 5, 3, '#7a3d0e'); circle(ctx, x + 10, y - 5, 3, '#7a3d0e');
    ctx.beginPath(); ctx.arc(x, y + 6, 9, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.strokeStyle = '#7a3d0e'; ctx.lineWidth = 2.5; ctx.stroke();
  }
}
function bird(ctx, x, y, s = 1) {
  ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 2.5 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x - 7 * s, y, 7 * s, Math.PI * 1.15, Math.PI * 1.95); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 7 * s, y, 7 * s, Math.PI * 1.05, Math.PI * 1.85); ctx.stroke();
  circle(ctx, x + 12 * s, y - 2 * s, 2 * s, '#3a2a1a');
}
function fruitBasket(ctx, x, y, fruit, full) {
  // trapezoid basket
  poly(ctx, [[x - 42, y], [x + 42, y], [x + 34, y + 26], [x - 34, y + 26]], '#a06a35');
  line(ctx, x - 42, y + 8, x + 42, y + 8, '#7a4a1e', 2);
  line(ctx, x - 38, y + 17, x + 38, y + 17, '#7a4a1e', 2);
  if (!full) return;
  const cols = fruit === 'orange' ? ['#f58220', '#f9a13b', '#e56b00']
    : fruit === 'apple' ? ['#d63030', '#e05252', '#b81f1f'] : ['#f2d13d', '#f7dd6a', '#e8bd1e'];
  for (let i = 0; i < 7; i++) {
    const fx = x - 30 + (i % 4) * 20 + (i > 3 ? 10 : 0);
    const fy = y - 8 - Math.floor(i / 4) * 13;
    circle(ctx, fx, fy, 11, cols[i % 3]);
    if (fruit === 'apple') line(ctx, fx, fy - 11, fx + 3, fy - 16, '#4f7a2e', 2);
  }
}

// ---------------------------------------------------------------- scene 1
// Pasar Pagi — a morning market stall: striped awning, fruit baskets, a
// vendor in a straw hat, a cat on a crate, paper lanterns, a price tag.
function drawMarket(ctx, v) {
  sky(ctx, '#a8d8f0', '#ffe9b8');
  sunFace(ctx, 88, 66, 32, v === 1);
  cloud(ctx, 300, 52, 1); cloud(ctx, 470, 36, 0.8);
  if (v === 0) bird(ctx, 548, 34, 1.1);

  // ground
  rect(ctx, 0, 330, 640, 90, '#c9a06a');
  rect(ctx, 0, 330, 640, 6, '#a67c48');

  // awning: striped canopy over the stall
  const stripeA = '#e0655f', stripeB = '#fff3d6';
  for (let i = 0; i < 8; i++) {
    const x = 52 + i * 67;
    // one stripe changes colour in the right picture
    const fill = (v === 1 && i === 5) ? '#3f8f7a' : (i % 2 === 0 ? stripeA : stripeB);
    poly(ctx, [[x, 96], [x + 67, 96], [x + 60, 150], [x + 7, 150]], fill);
  }
  rect(ctx, 46, 92, 548, 10, '#b84a44');
  // scalloped edge
  for (let i = 0; i < 8; i++) circle(ctx, 52 + i * 67 + 33, 152, 9, i % 2 === 0 ? stripeA : stripeB);
  // sign
  roundRect(ctx, 232, 108, 176, 34, 8, '#7a3d0e');
  text(ctx, 'PASAR PAGI', 320, 126, 20, '#ffe9a8');

  // paper lanterns hanging from the awning (3 on the left, 2 on the right)
  const lanternXs = v === 1 ? [140, 500] : [140, 320, 500];
  for (const lx of lanternXs) {
    line(ctx, lx, 152, lx, 168, '#5b3005', 2);
    ellipse(ctx, lx, 186, 16, 20, '#e0655f');
    line(ctx, lx - 16, 186, lx + 16, 186, '#b84a44', 2);
    rect(ctx, lx - 6, 204, 12, 5, '#f2c14e');
  }

  // stall counter
  rect(ctx, 70, 300, 500, 12, '#8a5a2b');
  rect(ctx, 78, 312, 484, 66, '#b07a42');
  line(ctx, 78, 340, 562, 340, '#8a5a2b', 3);
  line(ctx, 78, 360, 562, 360, '#8a5a2b', 3);

  // fruit baskets on the counter
  fruitBasket(ctx, 150, 272, 'orange', v === 0);
  fruitBasket(ctx, 320, 272, 'apple', true);
  fruitBasket(ctx, 480, 272, 'banana', true);

  // price tag on the counter (10 vs 15)
  roundRect(ctx, 222, 318, 56, 30, 6, '#fff3d6');
  line(ctx, 250, 318, 250, 312, '#5b3005', 2);
  text(ctx, v === 1 ? '15rb' : '10rb', 250, 334, 16, '#7a3d0e');

  // vendor behind the counter
  circle(ctx, 320, 218, 26, '#f2c09a'); // head
  // straw hat
  ellipse(ctx, 320, 200, 40, 10, '#e8c86a');
  poly(ctx, [[292, 200], [348, 200], [338, 182], [302, 182]], '#e8c86a');
  circle(ctx, 311, 216, 3, '#2e2118'); circle(ctx, 329, 216, 3, '#2e2118');
  ctx.beginPath(); ctx.arc(320, 224, 8, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.strokeStyle = '#2e2118'; ctx.lineWidth = 2; ctx.stroke();
  poly(ctx, [[288, 300], [352, 300], [340, 240], [300, 240]], '#4f9d5d'); // shoulders/apron
  line(ctx, 300, 300, 288, 262, '#4f9d5d', 10); line(ctx, 340, 300, 352, 262, '#4f9d5d', 10);

  // cat sitting on a crate at the right
  rect(ctx, 528, 330, 72, 48, '#9c6b3f');
  line(ctx, 528, 354, 600, 354, '#7a4a1e', 2);
  ellipse(ctx, 560, 322, 22, 18, '#e8e0d0'); // body
  circle(ctx, 560, 296, 14, '#e8e0d0'); // head
  poly(ctx, [[550, 286], [554, 272], [560, 284]], '#e8e0d0');
  poly(ctx, [[570, 286], [566, 272], [560, 284]], '#e8e0d0');
  circle(ctx, 554, 294, 2, '#2e2118'); circle(ctx, 566, 294, 2, '#2e2118');
  // tail: up on the left picture, curled down on the right
  if (v === 0) {
    ctx.beginPath(); ctx.moveTo(580, 326); ctx.quadraticCurveTo(600, 310, 596, 288);
    ctx.strokeStyle = '#e8e0d0'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(580, 330); ctx.quadraticCurveTo(598, 344, 588, 360);
    ctx.strokeStyle = '#e8e0d0'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke();
  }

  // potted plant at the left of the stall
  roundRect(ctx, 34, 352, 40, 34, 6, '#c96a3b');
  ellipse(ctx, 54, 348, 26, 8, '#4f9d5d');
  circle(ctx, 44, 330, 10, '#4f9d5d'); circle(ctx, 56, 326, 11, '#4f9d5d'); circle(ctx, 66, 334, 9, '#4f9d5d');
}

export const SCENE_MARKET = {
  id: 'pasar-pagi',
  name: 'Pasar Pagi',
  subtitle: 'Kios buah di pagi hari — 7 perbedaan',
  timeLimit: 150,
  draw: drawMarket,
  diffs: [
    { id: 'sun-glasses', x: 88, y: 66, r: 40, label: 'Kacamata matahari' },
    { id: 'orange-basket', x: 150, y: 268, r: 44, label: 'Keranjang jeruk kosong' },
    { id: 'cat-tail', x: 570, y: 312, r: 34, label: 'Ekor kucing' },
    { id: 'awning-stripe', x: 430, y: 122, r: 30, label: 'Warna garis tenda' },
    { id: 'roof-bird', x: 548, y: 34, r: 24, label: 'Burung di atap' },
    { id: 'price-tag', x: 250, y: 333, r: 28, label: 'Harga di label' },
    { id: 'lanterns', x: 320, y: 186, r: 28, label: 'Lampion tengah hilang' },
  ],
};

// ---------------------------------------------------------------- scene 2
// Taman Bunga — a flower garden: an apple tree, a pond with a duck, a bench,
// a fence, tulips, a butterfly and a bee.
function drawGarden(ctx, v) {
  sky(ctx, '#9fd3f5', '#eaf7c9');
  sunFace(ctx, 552, 62, 30, false);
  if (v === 0) cloud(ctx, 280, 58, 1);
  cloud(ctx, 120, 40, 0.7);

  // grass
  rect(ctx, 0, 250, 640, 170, '#7cc46a');
  rect(ctx, 0, 250, 640, 8, '#5da34b');
  // fence across the middle
  rect(ctx, 0, 236, 640, 8, '#e8dcc0');
  for (let x = 20; x < 640; x += 56) {
    rect(ctx, x, 196, 12, 52, '#e8dcc0');
    poly(ctx, [[x, 196], [x + 12, 196], [x + 6, 184]], '#e8dcc0');
  }

  // apple tree on the left
  rect(ctx, 108, 220, 26, 90, '#7a4a1e');
  circle(ctx, 96, 180, 46, '#4f9d5d'); circle(ctx, 148, 176, 48, '#4f9d5d'); circle(ctx, 122, 138, 50, '#5db36a');
  const apples = v === 1 ? [[100, 168], [146, 160]] : [[100, 168], [146, 160], [124, 140]];
  for (const [ax, ay] of apples) { circle(ctx, ax, ay, 8, '#d63030'); line(ctx, ax, ay - 8, ax + 2, ay - 13, '#4f7a2e', 2); }

  // pond on the right with a duck (duck only on the left picture)
  ellipse(ctx, 480, 340, 110, 42, '#6fb7e8');
  ellipse(ctx, 480, 340, 96, 32, '#8fc9ef');
  if (v === 0) {
    ellipse(ctx, 470, 336, 22, 13, '#ffffff'); // duck body
    circle(ctx, 490, 322, 10, '#ffffff'); // head
    poly(ctx, [[498, 320], [508, 323], [498, 326]], '#f58220'); // beak
    circle(ctx, 492, 319, 2, '#2e2118');
  }
  line(ctx, 420, 352, 452, 352, '#ffffff', 2); line(ctx, 500, 360, 536, 360, '#ffffff', 2);

  // bench in the middle
  rect(ctx, 288, 268, 12, 44, '#7a4a1e'); rect(ctx, 380, 268, 12, 44, '#7a4a1e');
  rect(ctx, 276, 262, 128, 12, '#a06a35'); // seat
  // backrest slats: 3 on the left, 2 on the right
  const slats = v === 1 ? [232, 250] : [224, 240, 256];
  for (const sy of slats) rect(ctx, 276, sy, 128, 10, '#a06a35');

  // tulip bed along the bottom
  for (let i = 0; i < 9; i++) {
    const tx = 40 + i * 34;
    line(ctx, tx, 396, tx, 372, '#2f7a3e', 3);
    const petal = (v === 1 && i === 4) ? '#f2d13d' : (i % 3 === 0 ? '#e05252' : i % 3 === 1 ? '#f2a0c0' : '#f58220');
    circle(ctx, tx, 362, 10, petal);
    poly(ctx, [[tx - 10, 362], [tx - 5, 348], [tx, 356], [tx + 5, 348], [tx + 10, 362]], petal);
  }

  // butterfly near the tulips (left picture only)
  if (v === 0) {
    const bx = 208, by = 296;
    ellipse(ctx, bx - 10, by, 12, 8, '#f2a0c0'); ellipse(ctx, bx + 10, by, 12, 8, '#f2a0c0');
    ellipse(ctx, bx - 8, by + 8, 8, 5, '#e0655f'); ellipse(ctx, bx + 8, by + 8, 8, 5, '#e0655f');
    line(ctx, bx, by - 6, bx, by + 8, '#2e2118', 2);
  }
  // bee on the right side (left picture only)
  if (v === 0) {
    ellipse(ctx, 424, 178, 10, 7, '#f2d13d');
    line(ctx, 420, 172, 420, 184, '#2e2118', 2); line(ctx, 426, 172, 426, 184, '#2e2118', 2);
    circle(ctx, 434, 176, 3, '#2e2118');
    ellipse(ctx, 420, 168, 7, 4, 'rgba(255,255,255,0.85)');
  }

  // stepping stones on the path (4 on the left, 3 on the right)
  const stones = v === 1 ? [300, 348, 396] : [300, 332, 364, 396];
  for (const sx of stones) ellipse(ctx, sx, 404, 20, 8, '#d9c9a8');
}

export const SCENE_GARDEN = {
  id: 'taman-bunga',
  name: 'Taman Bunga',
  subtitle: 'Taman dengan kolam dan kupu-kupu — 8 perbedaan',
  timeLimit: 135,
  draw: drawGarden,
  diffs: [
    { id: 'duck', x: 478, y: 332, r: 34, label: 'Bebek di kolam' },
    { id: 'tulip-color', x: 176, y: 360, r: 24, label: 'Warna tulip' },
    { id: 'butterfly', x: 208, y: 296, r: 26, label: 'Kupu-kupu' },
    { id: 'bench-slats', x: 340, y: 240, r: 32, label: 'Bilah bangku' },
    { id: 'tree-apples', x: 124, y: 140, r: 26, label: 'Apel di pohon' },
    { id: 'cloud', x: 300, y: 58, r: 32, label: 'Awan' },
    { id: 'stepping-stone', x: 332, y: 404, r: 24, label: 'Batu pijakan' },
    { id: 'bee', x: 424, y: 178, r: 20, label: 'Lebah' },
  ],
};

// ---------------------------------------------------------------- scene 3
// Perpustakaan — a quiet library: a window, bookshelves, a wall clock, a
// desk lamp, a sleeping cat on a stack of books, a globe and a teacup.
function drawLibrary(ctx, v) {
  rect(ctx, 0, 0, 640, 420, '#e8d9b8'); // wall
  rect(ctx, 0, 380, 640, 40, '#a67c48'); // floor

  // window on the left with a garden view
  rect(ctx, 48, 48, 150, 170, '#8a5a2b');
  rect(ctx, 58, 58, 130, 150, '#a8d8f0');
  circle(ctx, 96, 92, 20, '#ffd94a');
  cloud(ctx, 130, 84, 0.55);
  rect(ctx, 58, 168, 130, 40, '#7cc46a');
  line(ctx, 123, 58, 123, 208, '#8a5a2b', 6);
  line(ctx, 58, 133, 188, 133, '#8a5a2b', 6);
  if (v === 0) bird(ctx, 150, 196, 0.9); // bird on the sill
  rect(ctx, 40, 214, 166, 10, '#8a5a2b');

  // wall clock (3:00 on the left, 4:30 on the right)
  circle(ctx, 320, 82, 34, '#fff7e8');
  ctx.beginPath(); ctx.arc(320, 82, 34, 0, Math.PI * 2); ctx.strokeStyle = '#7a3d0e'; ctx.lineWidth = 4; ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circle(ctx, 320 + Math.sin(a) * 27, 82 - Math.cos(a) * 27, 2, '#7a3d0e');
  }
  if (v === 0) { line(ctx, 320, 82, 320, 60, '#2e2118', 3); line(ctx, 320, 82, 338, 82, '#2e2118', 3); }
  else { line(ctx, 320, 82, 338, 82, '#2e2118', 3); line(ctx, 320, 82, 320, 100, '#2e2118', 3); }
  circle(ctx, 320, 82, 3, '#2e2118');

  // bookshelves on the right
  rect(ctx, 400, 40, 210, 250, '#8a5a2b');
  const shelfRows = [64, 118, 172, 226];
  const spineCols = ['#d63030', '#4f9d5d', '#3f6fb5', '#e8a13a', '#8a5fb5', '#2f7a3e'];
  for (let r = 0; r < 4; r++) {
    rect(ctx, 408, shelfRows[r], 194, 44, '#6b4423');
    for (let b = 0; b < 9; b++) {
      const bx = 410 + b * 21;
      // one spine changes colour in the right picture
      const col = (v === 1 && r === 1 && b === 3) ? '#2f7a3e' : spineCols[(r * 9 + b) % spineCols.length];
      rect(ctx, bx, shelfRows[r] + 2, 17, 42, col);
      line(ctx, bx + 3, shelfRows[r] + 8, bx + 14, shelfRows[r] + 8, 'rgba(255,255,255,0.5)', 2);
    }
    rect(ctx, 408, shelfRows[r] + 44, 194, 6, '#5b3005');
  }

  // rug in the middle of the floor
  if (v === 0) {
    roundRect(ctx, 220, 388, 200, 26, 10, '#c96a3b');
    line(ctx, 240, 388, 240, 414, '#ffe9a8', 3); line(ctx, 400, 388, 400, 414, '#ffe9a8', 3);
    line(ctx, 260, 388, 260, 414, '#ffe9a8', 2); line(ctx, 380, 388, 380, 414, '#ffe9a8', 2);
  } else {
    roundRect(ctx, 220, 388, 200, 26, 10, '#3f6fb5');
  }

  // desk at the bottom
  rect(ctx, 40, 330, 560, 14, '#8a5a2b');
  rect(ctx, 52, 344, 536, 56, '#b07a42');
  rect(ctx, 60, 344, 14, 56, '#8a5a2b'); rect(ctx, 566, 344, 14, 56, '#8a5a2b');

  // desk lamp (glowing on the left, off on the right)
  rect(ctx, 238, 316, 26, 14, '#2e2118');
  line(ctx, 251, 316, 251, 276, '#2e2118', 5);
  poly(ctx, [[232, 276], [270, 276], [262, 252], [240, 252]], '#e8a13a');
  if (v === 0) {
    ctx.beginPath(); ctx.arc(251, 276, 34, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 220, 120, 0.35)'; ctx.fill();
    circle(ctx, 251, 276, 6, '#fff3b0');
  }

  // sleeping cat on a stack of books
  if (v === 0) {
    rect(ctx, 120, 306, 90, 12, '#d63030'); rect(ctx, 126, 294, 78, 12, '#3f6fb5'); rect(ctx, 132, 282, 66, 12, '#4f9d5d');
    ellipse(ctx, 165, 268, 30, 13, '#5a5a5a'); // curled body
    circle(ctx, 192, 262, 11, '#5a5a5a'); // head
    poly(ctx, [[184, 254], [187, 244], [192, 253]], '#5a5a5a');
    poly(ctx, [[198, 254], [201, 244], [196, 253]], '#5a5a5a');
    ctx.beginPath(); ctx.moveTo(138, 272); ctx.quadraticCurveTo(122, 278, 126, 290);
    ctx.strokeStyle = '#5a5a5a'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.stroke();
  }

  // globe on the desk
  if (v === 0) {
    circle(ctx, 430, 306, 22, '#6fb7e8');
    ctx.beginPath(); ctx.arc(430, 306, 22, 0, Math.PI * 2); ctx.strokeStyle = '#2f5c8a'; ctx.lineWidth = 2; ctx.stroke();
    ellipse(ctx, 424, 300, 8, 6, '#4f9d5d'); ellipse(ctx, 438, 314, 7, 5, '#4f9d5d');
    line(ctx, 430, 328, 430, 330, '#2f5c8a', 2);
    poly(ctx, [[414, 330], [446, 330], [440, 322], [420, 322]], '#8a5a2b');
  } else {
    // empty spot where the globe was: a small stack of papers instead
    rect(ctx, 408, 320, 44, 4, '#fff7e8'); rect(ctx, 410, 325, 40, 4, '#e8e0d0');
  }

  // potted plant on the desk (5 leaves left, 3 right)
  roundRect(ctx, 520, 306, 40, 24, 5, '#c96a3b');
  const leaves = v === 1 ? [[530, 300], [540, 292], [552, 300]] : [[528, 302], [534, 290], [542, 284], [550, 290], [556, 302]];
  for (const [lx, ly] of leaves) ellipse(ctx, lx, ly, 6, 12, '#4f9d5d');

  // teacup with steam (steam only on the left)
  roundRect(ctx, 160, 312, 34, 18, 4, '#fff7e8');
  ctx.beginPath(); ctx.arc(196, 320, 8, -Math.PI / 2, Math.PI / 2); ctx.strokeStyle = '#fff7e8'; ctx.lineWidth = 4; ctx.stroke();
  if (v === 0) {
    ctx.beginPath(); ctx.moveTo(170, 306); ctx.quadraticCurveTo(166, 296, 170, 288);
    ctx.strokeStyle = 'rgba(120,120,120,0.7)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(182, 306); ctx.quadraticCurveTo(186, 296, 182, 288);
    ctx.strokeStyle = 'rgba(120,120,120,0.7)'; ctx.lineWidth = 2; ctx.stroke();
  }
}

export const SCENE_LIBRARY = {
  id: 'perpustakaan',
  name: 'Perpustakaan',
  subtitle: 'Ruang baca yang tenang — 9 perbedaan',
  timeLimit: 120,
  draw: drawLibrary,
  diffs: [
    { id: 'clock-time', x: 320, y: 82, r: 38, label: 'Jarum jam' },
    { id: 'sleeping-cat', x: 165, y: 272, r: 38, label: 'Kucing tidur' },
    { id: 'book-spine', x: 482, y: 140, r: 22, label: 'Warna punggung buku' },
    { id: 'lamp-glow', x: 251, y: 272, r: 38, label: 'Lampu menyala' },
    { id: 'globe', x: 430, y: 306, r: 28, label: 'Bola dunia' },
    { id: 'plant-leaves', x: 540, y: 294, r: 28, label: 'Daun tanaman' },
    { id: 'tea-steam', x: 177, y: 298, r: 22, label: 'Uap teh' },
    { id: 'window-bird', x: 150, y: 196, r: 22, label: 'Burung di jendela' },
    { id: 'rug', x: 320, y: 401, r: 32, label: 'Warna karpet' },
  ],
};

// The three levels in order: difficulty rises (more differences, less time).
export const SCENES = [SCENE_MARKET, SCENE_GARDEN, SCENE_LIBRARY];
