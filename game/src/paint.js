// Procedural postcard painting. Every scene is drawn from code onto a
// 560x420 canvas, twice: `twin=false` paints the original, `twin=true`
// paints the copy with its seven changes. A seeded generator makes the
// speckles, waves, stars and cobbles land identically on both panels, so
// the ONLY differences are the planted ones named in scenes.js. Changed
// elements are drawn with fixed coordinates (never from the generator),
// so a change can never shift the rest of the picture.

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TAU = Math.PI * 2;
function rr(g, x, y, w, h, r) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}
function circ(g, x, y, r, fill) {
  g.beginPath(); g.arc(x, y, r, 0, TAU);
  if (fill) { g.fillStyle = fill; g.fill(); }
}
function ell(g, x, y, rx, ry, fill, rot = 0) {
  g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU);
  if (fill) { g.fillStyle = fill; g.fill(); }
}
function poly(g, pts, fill) {
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
}
function line(g, x1, y1, x2, y2, stroke, w = 2) {
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2);
  g.strokeStyle = stroke; g.lineWidth = w; g.lineCap = 'round'; g.stroke();
}
function vgrad(g, y0, y1, stops) {
  const gr = g.createLinearGradient(0, y0, 0, y1);
  for (const [at, col] of stops) gr.addColorStop(at, col);
  return gr;
}
function cloud(g, x, y, s, col) {
  g.fillStyle = col;
  for (const [dx, dy, r] of [[0, 0, 22], [24, 4, 17], [-25, 5, 15], [8, -9, 16], [-10, -6, 13]]) {
    g.beginPath(); g.arc(x + dx * s, y + dy * s, r * s, 0, TAU); g.fill();
  }
  rr(g, x - 38 * s, y - 2 * s, 78 * s, 15 * s, 7 * s); g.fill();
}
function bird(g, x, y, s, col = '#3d4a5c') {
  g.beginPath();
  g.arc(x - 9 * s, y, 9 * s, Math.PI * 1.08, Math.PI * 1.92);
  g.arc(x + 9 * s, y, 9 * s, Math.PI * 1.08, Math.PI * 1.92);
  g.strokeStyle = col; g.lineWidth = 2.4 * s; g.lineCap = 'round'; g.stroke();
}
function grain(g, rand, n, alpha) {
  for (let i = 0; i < n; i++) {
    const x = rand() * 560, y = rand() * 420;
    g.fillStyle = rand() > 0.5 ? `rgba(255,250,235,${alpha})` : `rgba(60,40,20,${alpha})`;
    g.fillRect(x, y, 1.6, 1.6);
  }
}
function vignette(g, col = 'rgba(46,30,14,0.20)') {
  const gr = g.createRadialGradient(280, 205, 240, 280, 210, 430);
  gr.addColorStop(0, 'rgba(0,0,0,0)');
  gr.addColorStop(1, col);
  g.fillStyle = gr; g.fillRect(0, 0, 560, 420);
}
function sittingCat(g, x, y, s, col) {
  // y is the ground line the cat sits on.
  ell(g, x, y - 16 * s, 13 * s, 17 * s, col);                    // body
  circ(g, x, y - 40 * s, 11 * s, col);                           // head
  poly(g, [[x - 10 * s, y - 47 * s], [x - 8 * s, y - 58 * s], [x - 2 * s, y - 50 * s]], col);
  poly(g, [[x + 10 * s, y - 47 * s], [x + 8 * s, y - 58 * s], [x + 2 * s, y - 50 * s]], col);
  g.beginPath();                                                 // tail curling round
  g.arc(x + 15 * s, y - 7 * s, 10 * s, Math.PI * 0.1, Math.PI * 1.25);
  g.strokeStyle = col; g.lineWidth = 5 * s; g.lineCap = 'round'; g.stroke();
  ell(g, x - 8 * s, y - 2 * s, 7 * s, 3.4 * s, col);             // paws
  ell(g, x + 8 * s, y - 2 * s, 7 * s, 3.4 * s, col);
}

/* ------------------------------------------------------------------ */
/* Postcard 1 — Harbour at Dawn                                        */
/* ------------------------------------------------------------------ */
function paintHarbour(g, twin, t, seed) {
  const rand = rng(seed);
  // Sky and sun
  g.fillStyle = vgrad(g, 0, 262, [[0, '#6fa8cf'], [0.45, '#c9c9b8'], [0.78, '#f6c98b'], [1, '#ffe3b3']]);
  g.fillRect(0, 0, 560, 262);
  const glow = g.createRadialGradient(88, 84, 6, 88, 84, 120);
  glow.addColorStop(0, 'rgba(255,236,180,0.95)');
  glow.addColorStop(0.35, 'rgba(255,214,140,0.45)');
  glow.addColorStop(1, 'rgba(255,214,140,0)');
  g.fillStyle = glow; g.fillRect(0, 0, 300, 262);
  circ(g, 88, 84, 27, '#fff3c9');
  circ(g, 88, 84, 22, '#ffe9a8');
  cloud(g, 196, 54, 0.9, 'rgba(255,246,230,0.92)');
  cloud(g, 404, 40, 0.7, 'rgba(255,240,222,0.85)');
  cloud(g, 66, 152, 0.62, 'rgba(255,238,218,0.75)');
  cloud(g, 300, 112, 0.55, 'rgba(255,242,226,0.7)');
  bird(g, 258, 50, 0.9); bird(g, 356, 88, 0.75); bird(g, 402, 58, 0.6);
  if (!twin) bird(g, 318, 66, 1.0);                              // DIFF bird
  // Far headland
  poly(g, [[300, 262], [392, 214], [452, 238], [560, 226], [560, 262]], '#7d8aa5');
  poly(g, [[0, 262], [0, 238], [70, 224], [150, 246], [210, 262]], '#8b97ad');

  // Lighthouse on its rock (lamp is a difference)
  poly(g, [[414, 300], [448, 262], [506, 258], [542, 292], [548, 312], [420, 314]], '#5d6068');
  poly(g, [[448, 262], [506, 258], [524, 282], [436, 288]], '#6e727c');
  g.save();
  poly(g, [[454, 262], [460, 118], [482, 118], [488, 262]], '#f4ead8');
  g.clip();
  g.fillStyle = '#c6503c';
  for (const y of [132, 172, 212]) g.fillRect(450, y, 44, 21);
  g.fillStyle = 'rgba(90,60,30,0.16)'; g.fillRect(478, 112, 12, 154);
  g.restore();
  poly(g, [[454, 262], [460, 118], [482, 118], [488, 262]], null);
  g.strokeStyle = 'rgba(70,45,25,0.35)'; g.lineWidth = 1.6; g.stroke();
  rr(g, 455, 108, 32, 9, 3); g.fillStyle = '#3d4a5c'; g.fill(); // gallery
  if (!twin) {                                                   // DIFF lamp: lit + beam
    const beam = g.createLinearGradient(470, 96, 150, 210);
    beam.addColorStop(0, 'rgba(255,240,180,0.55)');
    beam.addColorStop(1, 'rgba(255,240,180,0)');
    poly(g, [[464, 88], [150, 168], [150, 238], [464, 106]], beam);
    const halo = g.createRadialGradient(470, 96, 2, 470, 96, 46);
    halo.addColorStop(0, 'rgba(255,244,190,0.95)');
    halo.addColorStop(1, 'rgba(255,244,190,0)');
    g.fillStyle = halo; g.fillRect(418, 44, 104, 104);
  }
  rr(g, 459, 84, 23, 25, 3); g.fillStyle = twin ? '#46505e' : '#ffdf8a'; g.fill();
  g.strokeStyle = '#3d4a5c'; g.lineWidth = 2.4; g.stroke();
  line(g, 470.5, 84, 470.5, 109, '#3d4a5c', 2);
  poly(g, [[454, 85], [470, 66], [487, 85]], '#3d4a5c');         // roof
  circ(g, 470, 64, 3.4, '#3d4a5c');
  rr(g, 464, 232, 13, 30, 6); g.fillStyle = '#4a3626'; g.fill(); // door

  // Harbour houses
  const house = (x, w, top, wall, roof) => {
    g.fillStyle = wall; g.fillRect(x, top, w, 262 - top);
    poly(g, [[x - 6, top + 2], [x + w / 2, top - 30], [x + w + 6, top + 2]], roof);
    g.fillStyle = 'rgba(90,60,30,0.14)'; g.fillRect(x + w - 13, top, 13, 262 - top);
  };
  house(44, 100, 182, '#f2dfc2', '#a34a38');
  house(152, 80, 196, '#e8b48c', '#7a4a3a');
  house(238, 90, 176, '#dfe4d2', '#5d7268');
  house(334, 68, 202, '#f0d4a8', '#94513c');
  const win = (x, y, lit) => {
    rr(g, x, y, 17, 23, 2); g.fillStyle = lit ? '#ffd97a' : '#5b7186'; g.fill();
    g.strokeStyle = '#6b4e2a'; g.lineWidth = 1.8; g.stroke();
    line(g, x + 8.5, y, x + 8.5, y + 23, '#6b4e2a', 1.4);
  };
  win(62, 200, true); win(104, 200, false); win(62, 232, false); win(104, 232, true);
  win(168, 212, false); win(198, 212, true); win(182, 238, false);
  win(282, 194, true); win(282, 228, false); win(244, 228, true);
  win(348, 216, false); win(348, 240, true);
  win(243, 196, !twin);                                          // DIFF window (243..260, 196..219)
  rr(g, 84, 226, 20, 36, 3); g.fillStyle = '#7a4a2e'; g.fill();  // doors
  rr(g, 292, 224, 20, 38, 3); g.fillStyle = '#5d7268'; g.fill();
  // Chimney smoke
  g.fillStyle = '#8a7a68'; g.fillRect(196, 158, 13, 24);
  for (let i = 0; i < 4; i++) circ(g, 204 + i * 7, 148 - i * 12, 6 + i * 2.4, `rgba(250,246,240,${0.75 - i * 0.15})`);
  // Flag over the harbour house (difference)
  line(g, 94, 122, 94, 156, '#5d4630', 3);
  const wave = Math.sin(t * 2.2) * 2.5;
  poly(g, [[94, 124], [122, 130 + wave], [94, 140]], twin ? '#2f6fb2' : '#c0392b');
  circ(g, 94, 120, 3.6, '#c9a86a');

  // Water
  g.fillStyle = vgrad(g, 258, 420, [[0, '#e9bd85'], [0.14, '#7fb0a8'], [0.5, '#3f7f8c'], [1, '#2c5f73']]);
  g.fillRect(0, 258, 560, 162);
  for (let i = 0; i < 46; i++) {                                 // sun glitter + wave strokes
    const x = rand() * 560, y = 266 + rand() * 140, len = 12 + rand() * 34;
    const nearSun = Math.abs(x - 92) < 66;
    g.strokeStyle = nearSun ? 'rgba(255,226,160,0.75)' : 'rgba(220,240,238,0.4)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + len / 2, y - 2.6, x + len, y);
    g.stroke();
  }

  // Big sailboat (sail is a difference)
  const bob = Math.sin(t * 1.1) * 2.2;
  g.save(); g.translate(0, bob);
  line(g, 152, 198, 152, 322, '#5d4630', 4);
  poly(g, [[158, 208], [158, 308], [214, 308]], twin ? '#2a9d8f' : '#fdf3dc');
  g.save();
  poly(g, [[158, 208], [158, 308], [214, 308]], null); g.clip();
  g.fillStyle = twin ? '#fdf3dc' : '#c6503c';
  g.fillRect(154, 252, 66, 17);
  g.restore();
  poly(g, [[146, 216], [146, 308], [100, 308]], '#f6e7c8');      // jib
  line(g, 152, 200, 98, 308, 'rgba(70,50,30,0.55)', 1.4);
  line(g, 152, 200, 216, 308, 'rgba(70,50,30,0.55)', 1.4);
  poly(g, [[152, 198], [172, 204], [152, 212]], '#c6503c');      // pennant
  poly(g, [[92, 318], [222, 318], [202, 346], [112, 346]], '#7a4a2e');
  poly(g, [[92, 318], [222, 318], [216, 330], [98, 330]], '#a34a38');
  circ(g, 132, 334, 4.6, '#f2dfc2'); circ(g, 158, 334, 4.6, '#f2dfc2'); circ(g, 184, 334, 4.6, '#f2dfc2');
  g.restore();
  ell(g, 157, 352 + bob * 0.4, 62, 6, 'rgba(20,50,60,0.28)');

  // Small fishing boat
  const bob2 = Math.sin(t * 1.3 + 2) * 1.8;
  g.save(); g.translate(0, bob2);
  line(g, 348, 252, 348, 306, '#5d4630', 3.4);
  poly(g, [[348, 254], [384, 300], [348, 300]], '#e9dcc0');
  rr(g, 308, 292, 34, 22, 3); g.fillStyle = '#e8e0cc'; g.fill();
  rr(g, 316, 297, 12, 11, 2); g.fillStyle = '#ffd97a'; g.fill();
  poly(g, [[292, 312], [396, 312], [378, 336], [308, 336]], '#38618c');
  poly(g, [[292, 312], [396, 312], [390, 322], [298, 322]], '#f2dfc2');
  g.restore();
  ell(g, 344, 342 + bob2 * 0.4, 50, 5, 'rgba(20,50,60,0.25)');

  // Channel buoy (difference)
  const buoyY = 330 + Math.sin(t * 1.6 + 1) * 2.4;
  ell(g, 502, buoyY + 22, 24, 5, 'rgba(20,50,60,0.3)');
  poly(g, [[488, buoyY + 18], [494, buoyY - 8], [510, buoyY - 8], [516, buoyY + 18]], twin ? '#2e8b57' : '#c0392b');
  g.fillStyle = '#fdf6e3'; g.fillRect(491, buoyY + 2, 22, 7);
  line(g, 502, buoyY - 8, 502, buoyY - 22, '#3d4a5c', 3);
  circ(g, 502, buoyY - 25, 4.6, twin ? '#2e8b57' : '#c0392b');

  // Dock foreground
  g.fillStyle = '#8a6742'; g.fillRect(0, 380, 560, 40);
  for (let x = 0; x < 560; x += 46) line(g, x, 380, x - 8, 420, 'rgba(70,45,25,0.45)', 2.4);
  line(g, 0, 381, 560, 381, '#6b4e2a', 3.4);
  g.fillStyle = 'rgba(255,230,190,0.13)'; g.fillRect(0, 380, 560, 7);
  for (const x of [30, 238, 452]) { g.fillStyle = '#6b4e2a'; g.fillRect(x, 362, 11, 34); circ(g, x + 5.5, 361, 6.4, '#7d5a36'); }
  // Crates + cat, left
  const crate = (x, y, s) => {
    g.fillStyle = '#b0824f'; g.fillRect(x, y, s, s);
    g.strokeStyle = '#7d5a36'; g.lineWidth = 2.4; g.strokeRect(x, y, s, s);
    line(g, x, y, x + s, y + s, 'rgba(125,90,54,0.7)', 2);
    line(g, x + s, y, x, y + s, 'rgba(125,90,54,0.7)', 2);
  };
  crate(18, 338, 42); crate(58, 350, 32); crate(26, 302, 34);
  sittingCat(g, 43, 304, 0.72, '#3c3436');
  // Barrels, right of centre (one is a difference)
  const barrel = (x, y) => {
    ell(g, x, y - 34, 15, 5.4, '#a9763f');
    g.fillStyle = '#96683a';
    g.beginPath();
    g.moveTo(x - 15, y - 34);
    g.quadraticCurveTo(x - 19, y - 17, x - 14, y);
    g.lineTo(x + 14, y);
    g.quadraticCurveTo(x + 19, y - 17, x + 15, y - 34);
    g.closePath(); g.fill();
    g.strokeStyle = '#5d4630'; g.lineWidth = 2.6;
    for (const dy of [-27, -13]) { g.beginPath(); g.moveTo(x - 16.5, y + dy); g.quadraticCurveTo(x, y + dy + 3.4, x + 16.5, y + dy); g.stroke(); }
    ell(g, x, y - 34, 15, 5.4, '#b0824f');
  };
  barrel(348, 382);
  if (twin) barrel(386, 382);                                    // DIFF barrel
  crate(414, 344, 36);
  // Rope coil + gull on a post
  g.strokeStyle = '#c9b083'; g.lineWidth = 4;
  for (const r of [13, 9, 5]) { g.beginPath(); g.ellipse(272, 394, r + 5, r * 0.52, 0, 0, TAU); g.stroke(); }
  ell(g, 522, 352, 15, 9.4, '#f4f1ea');
  circ(g, 535, 343, 7, '#f4f1ea');
  poly(g, [[541, 343], [551, 346], [541, 349]], '#e8a13c');
  circ(g, 537, 342, 1.7, '#333');
  poly(g, [[508, 350], [494, 344], [506, 358]], '#cfd6da');
  line(g, 520, 361, 520, 368, '#e8a13c', 2); line(g, 527, 361, 527, 368, '#e8a13c', 2);

  grain(g, rand, 260, 0.05);
  vignette(g);
}

/* ------------------------------------------------------------------ */
/* Postcard 2 — Market Street                                          */
/* ------------------------------------------------------------------ */
function paintMarket(g, twin, t, seed) {
  const rand = rng(seed);
  // Sky sliver + rooftops
  g.fillStyle = vgrad(g, 0, 150, [[0, '#8ec9e8'], [1, '#dff0f2']]);
  g.fillRect(0, 0, 560, 150);
  cloud(g, 84, 34, 0.62, 'rgba(255,255,255,0.92)');
  cloud(g, 478, 28, 0.55, 'rgba(255,255,255,0.9)');
  bird(g, 170, 40, 0.7, '#5b7186'); bird(g, 396, 52, 0.6, '#5b7186');

  // Buildings
  const building = (x, w, top, wall, roof) => {
    g.fillStyle = wall; g.fillRect(x, top, w, 330 - top);
    poly(g, [[x - 5, top + 3], [x + w / 2, top - 34], [x + w + 5, top + 3]], roof);
    g.fillStyle = 'rgba(90,55,25,0.13)'; g.fillRect(x + w - 14, top, 14, 330 - top);
  };
  building(-8, 128, 92, '#f3d9ae', '#a34a38');
  building(126, 112, 74, '#eec39b', '#7a4a3a');
  building(322, 112, 80, '#dfe4d2', '#5d7268');
  building(440, 128, 96, '#f0cfa4', '#94513c');
  // Clock tower, centre (clock is a difference)
  g.fillStyle = '#e5cf9f'; g.fillRect(244, 58, 72, 272);
  g.fillStyle = 'rgba(90,55,25,0.14)'; g.fillRect(302, 58, 14, 272);
  poly(g, [[238, 62], [280, 14], [322, 62]], '#38618c');
  line(g, 280, 14, 280, 2, '#5d4630', 2.6); circ(g, 280, 4, 3.2, '#c9a86a');
  circ(g, 280, 74, 27, '#fdf6e3');
  g.beginPath(); g.arc(280, 74, 27, 0, TAU);
  g.strokeStyle = '#6b4e2a'; g.lineWidth = 4; g.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    line(g, 280 + Math.sin(a) * 21, 74 - Math.cos(a) * 21, 280 + Math.sin(a) * 24.5, 74 - Math.cos(a) * 24.5, '#6b4e2a', 2);
  }
  const hourA = (twin ? 4.58 : 10.17) / 12 * TAU;                // DIFF clock
  const minA = (twin ? 35 : 10) / 60 * TAU;
  line(g, 280, 74, 280 + Math.sin(hourA) * 13, 74 - Math.cos(hourA) * 13, '#43301d', 4.4);
  line(g, 280, 74, 280 + Math.sin(minA) * 19, 74 - Math.cos(minA) * 19, '#43301d', 3);
  circ(g, 280, 74, 3.4, '#c6503c');
  rr(g, 264, 128, 32, 46, 14); g.fillStyle = '#5b7186'; g.fill(); // tower window
  g.strokeStyle = '#6b4e2a'; g.lineWidth = 2; g.stroke();
  line(g, 280, 128, 280, 174, '#6b4e2a', 1.8);
  rr(g, 262, 268, 36, 62, 16); g.fillStyle = '#7a4a2e'; g.fill(); // tower door
  circ(g, 290, 302, 3, '#ffd166');

  // Windows on the side buildings
  const win = (x, y, lit = false) => {
    rr(g, x, y, 24, 34, 3); g.fillStyle = lit ? '#ffe2a0' : '#7d99ad'; g.fill();
    g.strokeStyle = '#6b4e2a'; g.lineWidth = 2; g.stroke();
    line(g, x + 12, y, x + 12, y + 34, '#6b4e2a', 1.6);
    line(g, x, y + 17, x + 24, y + 17, '#6b4e2a', 1.6);
    g.fillStyle = '#b0824f'; g.fillRect(x - 3, y + 34, 30, 5);
  };
  win(16, 196); win(146, 108, true); win(192, 108); win(146, 168); win(192, 168, true);
  win(340, 112); win(386, 112, true); win(340, 168, true);
  win(458, 150); win(508, 150, true); win(508, 204);
  // Flower window, upper left (difference)
  win(62, 118);
  rr(g, 56, 152, 36, 11, 3); g.fillStyle = '#7a4a2e'; g.fill();
  for (let i = 0; i < 6; i++) {
    const fx = 61 + i * 6.2, fy = 148 - (i % 2) * 4;
    circ(g, fx, fy + 3, 4.6, '#4e7d4a');
    circ(g, fx, fy, 3.6, twin ? '#f2c94c' : '#e56b9a');         // DIFF flowers
    circ(g, fx, fy, 1.4, '#fff3c9');
  }

  // Bunting across the street
  const bunting = (x1, y1, x2, y2, sag) => {
    const cols = ['#c6503c', '#f2c94c', '#2a9d8f', '#e56b9a', '#38618c'];
    g.beginPath(); g.moveTo(x1, y1);
    g.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
    g.strokeStyle = 'rgba(90,65,40,0.65)'; g.lineWidth = 1.8; g.stroke();
    for (let i = 1; i < 9; i++) {
      const u = i / 9;
      const px = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * (x1 + x2) / 2 + u * u * x2;
      const py = (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * (Math.max(y1, y2) + sag) + u * u * y2;
      const sway = Math.sin(t * 1.8 + i * 1.3) * 1.6;
      poly(g, [[px - 8, py], [px + 8, py], [px + sway, py + 17]], cols[i % cols.length]);
    }
  };
  bunting(6, 118, 246, 96, 44);
  bunting(316, 96, 554, 122, 40);

  // Lantern string, right (one lantern is a difference)
  const lanternAt = (x, y, col, lit = true) => {
    line(g, x, y - 16, x, y - 8, 'rgba(90,65,40,0.8)', 1.8);
    if (lit) {
      const halo = g.createRadialGradient(x, y + 4, 2, x, y + 4, 30);
      halo.addColorStop(0, 'rgba(255,220,150,0.5)');
      halo.addColorStop(1, 'rgba(255,220,150,0)');
      g.fillStyle = halo; g.fillRect(x - 30, y - 26, 60, 60);
    }
    ell(g, x, y + 4, 11, 13, col);
    g.strokeStyle = 'rgba(90,50,20,0.45)'; g.lineWidth = 1.4;
    for (const dx of [-6, 0, 6]) { g.beginPath(); g.ellipse(x, y + 4, Math.abs(dx) + 2.4, 13, 0, 0, TAU); g.stroke(); }
    g.fillStyle = '#6b4e2a'; g.fillRect(x - 6, y - 10, 12, 4); g.fillRect(x - 6, y + 15, 12, 4);
    line(g, x, y + 19, x, y + 27, '#c6503c', 2.4);
  };
  g.beginPath(); g.moveTo(330, 150);
  g.quadraticCurveTo(442, 196, 554, 152);
  g.strokeStyle = 'rgba(90,65,40,0.65)'; g.lineWidth = 1.8; g.stroke();
  lanternAt(362, 162, '#e8833a');
  lanternAt(424, 118, twin ? '#8e6cc8' : '#e8833a');             // DIFF lantern (hangs higher, on its own drop)
  line(g, 424, 96, 424, 102, 'rgba(90,65,40,0.8)', 1.8);
  lanternAt(492, 166, '#e8b13c');
  lanternAt(540, 156, '#d96a4a');

  // Street
  g.fillStyle = vgrad(g, 322, 420, [[0, '#d9bd8f'], [1, '#b28c5c']]);
  g.fillRect(0, 322, 560, 98);
  for (let i = 0; i < 70; i++) {
    const x = rand() * 560, y = 330 + rand() * 84;
    ell(g, x, y, 9 + rand() * 13, 3.4 + rand() * 2.6, `rgba(120,88,52,${0.16 + rand() * 0.16})`);
  }
  ell(g, 280, 392, 150, 24, 'rgba(255,240,210,0.20)');          // sunlit lane

  // Awnings: striped trapezoids with a scalloped hem
  const awning = (x, y, w, colA, colB) => {
    const stripes = 8, sw = w / stripes;
    for (let i = 0; i < stripes; i++) {
      poly(g, [
        [x + i * sw, y], [x + (i + 1) * sw, y],
        [x + (i + 1) * sw + 9, y + 34], [x + i * sw + 9, y + 34],
      ], i % 2 ? colB : colA);
    }
    for (let i = 0; i < stripes; i++) {
      g.beginPath();
      g.arc(x + i * sw + sw / 2 + 9, y + 34, sw / 2, 0, Math.PI);
      g.fillStyle = i % 2 ? colB : colA; g.fill();
    }
    g.fillStyle = 'rgba(90,55,25,0.18)';
    g.fillRect(x + 4, y + 38, w + 8, 10);
  };

  // Left stall (awning + fruit are differences)
  line(g, 44, 226, 44, 356, '#7d5a36', 5);
  line(g, 198, 226, 198, 356, '#7d5a36', 5);
  awning(30, 196, 176, twin ? '#2a9d8f' : '#c6503c', '#fdf3dc'); // DIFF awning
  g.fillStyle = '#8a6742'; g.fillRect(36, 308, 170, 14);         // counter
  g.fillStyle = '#75552f'; g.fillRect(36, 322, 170, 36);
  for (let x = 48; x < 200; x += 24) line(g, x, 322, x, 358, 'rgba(60,40,20,0.4)', 2);
  // Goods: jars, bread, greens
  for (let i = 0; i < 4; i++) {
    rr(g, 48 + i * 24, 282, 17, 26, 4);
    g.fillStyle = ['#d96a4a', '#e8b13c', '#7ba05b', '#b8577f'][i]; g.fill();
    g.fillStyle = '#6b4e2a'; g.fillRect(48 + i * 24, 278, 17, 6);
  }
  for (let i = 0; i < 3; i++) ell(g, 152 + i * 20, 300, 11, 6.4, '#d9a05b', -0.25);
  for (let i = 0; i < 5; i++) circ(g, 120 + i * 9, 296 - (i % 2) * 6, 7.4, i % 2 ? '#5d8a4c' : '#74a85e');
  // Fruit crate in front (difference)
  const fruitCrate = (x, y, col, leaf) => {
    for (let row = 0; row < 2; row++)
      for (let i = 0; i < 4; i++) {
        const fx = x + 11 + i * 15 + row * 7, fy = y - 6 - row * 13;
        circ(g, fx, fy, 8.4, col);
        circ(g, fx - 2.6, fy - 2.6, 2.6, 'rgba(255,255,255,0.5)');
        if (leaf) ell(g, fx + 3, fy - 8.4, 4.4, 2.2, '#4e7d4a', -0.6);
      }
    g.fillStyle = '#a9763f'; g.fillRect(x, y, 66, 30);
    g.strokeStyle = '#7d5a36'; g.lineWidth = 2.4; g.strokeRect(x, y, 66, 30);
    line(g, x, y + 10, x + 66, y + 10, 'rgba(125,90,54,0.8)', 2);
    line(g, x, y + 20, x + 66, y + 20, 'rgba(125,90,54,0.8)', 2);
  };
  fruitCrate(92, 366, '#7ba05b', true);
  fruitCrate(156, 346, twin ? '#e8833a' : '#c0392b', !twin);     // DIFF fruit
  // Chalkboard
  g.save(); g.translate(52, 382); g.rotate(-0.06);
  rr(g, -22, -26, 44, 52, 4); g.fillStyle = '#3d4a42'; g.fill();
  g.strokeStyle = '#7d5a36'; g.lineWidth = 4; g.stroke();
  g.strokeStyle = 'rgba(250,246,230,0.85)'; g.lineWidth = 2.2;
  for (let i = 0; i < 3; i++) line(g, -14, -12 + i * 12, 12 - i * 4, -12 + i * 12, 'rgba(250,246,230,0.85)', 2.2);
  circ(g, 8, 14, 5, '#f2c94c');
  g.restore();

  // Right stall
  line(g, 378, 240, 378, 356, '#7d5a36', 5);
  line(g, 532, 240, 532, 356, '#7d5a36', 5);
  awning(364, 210, 176, '#5d8a4c', '#fdf3dc');
  g.fillStyle = '#8a6742'; g.fillRect(370, 308, 170, 14);
  g.fillStyle = '#75552f'; g.fillRect(370, 322, 170, 36);
  for (let x = 382; x < 534; x += 24) line(g, x, 322, x, 358, 'rgba(60,40,20,0.4)', 2);
  for (let i = 0; i < 5; i++) {                                  // fabric rolls
    rr(g, 384 + i * 19, 262, 14, 46, 6);
    g.fillStyle = ['#b8577f', '#38618c', '#e8b13c', '#2a9d8f', '#c6503c'][i]; g.fill();
    ell(g, 391 + i * 19, 264, 6.4, 3.2, 'rgba(255,255,255,0.55)');
  }
  for (let i = 0; i < 3; i++) {                                  // pots
    poly(g, [[492 + i * 17, 292], [506 + i * 17, 292], [503 + i * 17, 308], [495 + i * 17, 308]], '#b06a44');
    circ(g, 499 + i * 17, 286, 7.4, '#5d8a4c');
    circ(g, 499 + i * 17, 282, 3.2, '#e56b9a');
  }
  fruitCrate(452, 366, '#8e6cc8', false);
  fruitCrate(382, 372, '#e8b13c', true);
  if (!twin) sittingCat(g, 468, 272, 0.78, '#54423a');           // DIFF cat, on the counter shelf
  g.fillStyle = '#8a6742'; g.fillRect(440, 272, 58, 7);

  // Hanging shop sign (difference)
  line(g, 356, 148, 356, 246, '#6b4e2a', 4.6);
  line(g, 356, 156, 330, 156, '#6b4e2a', 4);
  line(g, 338, 156, 338, 172, 'rgba(90,65,40,0.85)', 2);
  circ(g, 356, 200, 27, '#43301d');
  circ(g, 356, 200, 22.5, '#fdf3dc');
  if (!twin) {                                                   // sun
    circ(g, 356, 200, 10, '#f2a93c');
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      line(g, 356 + Math.cos(a) * 13, 200 + Math.sin(a) * 13, 356 + Math.cos(a) * 18.5, 200 + Math.sin(a) * 18.5, '#f2a93c', 3.2);
    }
  } else {                                                       // moon + star
    g.beginPath();
    g.arc(356, 200, 14, Math.PI * 0.32, Math.PI * 1.68);
    g.arc(364, 200, 11, Math.PI * 1.62, Math.PI * 0.38, true);
    g.closePath(); g.fillStyle = '#38618c'; g.fill();
    circ(g, 368, 186, 2.8, '#f2a93c');
  }

  // Shoppers in the lane
  const shopper = (x, y, s, coat, skin, hat) => {
    ell(g, x, y, 15 * s, 4 * s, 'rgba(90,60,30,0.3)');
    poly(g, [[x - 11 * s, y], [x - 7 * s, y - 44 * s], [x + 7 * s, y - 44 * s], [x + 11 * s, y]], coat);
    circ(g, x, y - 54 * s, 9 * s, skin);
    ell(g, x, y - 60 * s, 13 * s, 4.4 * s, hat);
    rr(g, x - 8 * s, y - 70 * s, 16 * s, 11 * s, 4 * s); g.fillStyle = hat; g.fill();
    line(g, x + 8 * s, y - 38 * s, x + 17 * s, y - 20 * s, coat, 6 * s);
    rr(g, x + 12 * s, y - 22 * s, 13 * s, 16 * s, 2); g.fillStyle = '#c9a86a'; g.fill();
  };
  shopper(258, 386, 1.0, '#38618c', '#e8b48c', '#f2c94c');
  shopper(306, 372, 0.86, '#b8577f', '#a9744f', '#fdf3dc');
  shopper(232, 352, 0.72, '#2a9d8f', '#f0c8a0', '#c6503c');
  // Bicycle leaning by the sign post
  const wheel = (x, y) => {
    g.beginPath(); g.arc(x, y, 17, 0, TAU);
    g.strokeStyle = '#43301d'; g.lineWidth = 3; g.stroke();
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI;
      line(g, x - Math.cos(a) * 16, y - Math.sin(a) * 16, x + Math.cos(a) * 16, y + Math.sin(a) * 16, 'rgba(67,48,29,0.5)', 1.4);
    }
    circ(g, x, y, 3, '#43301d');
  };
  wheel(322, 384); wheel(366, 384);
  line(g, 322, 384, 342, 356, '#c6503c', 3.6);
  line(g, 342, 356, 366, 384, '#c6503c', 3.6);
  line(g, 342, 356, 360, 352, '#c6503c', 3.6);
  line(g, 360, 352, 366, 384, '#c6503c', 3.6);
  line(g, 336, 352, 348, 352, '#43301d', 4.4);                   // saddle
  line(g, 356, 348, 366, 344, '#43301d', 3.4);                   // handlebar
  rr(g, 356, 356, 22, 15, 3); g.fillStyle = '#c9a86a'; g.fill();  // basket
  circ(g, 362, 354, 5, '#e56b9a'); circ(g, 371, 352, 5, '#f2c94c');

  grain(g, rand, 240, 0.045);
  vignette(g, 'rgba(70,45,18,0.16)');
}

/* ------------------------------------------------------------------ */
/* Postcard 3 — Forest Camp                                            */
/* ------------------------------------------------------------------ */
function pine(g, x, baseY, h, col, trunk = '#4a3626') {
  g.fillStyle = trunk;
  g.fillRect(x - h * 0.022, baseY - h * 0.16, h * 0.044, h * 0.16);
  for (let i = 0; i < 4; i++) {
    const w = h * (0.34 - i * 0.062);
    const y = baseY - h * 0.12 - i * h * 0.2;
    poly(g, [[x - w / 2, y], [x + w / 2, y], [x, y - h * 0.34]], col);
  }
}

function paintCamp(g, twin, t, seed) {
  const rand = rng(seed);
  // Night sky, stars, milky way
  g.fillStyle = vgrad(g, 0, 320, [[0, '#16264a'], [0.55, '#274067'], [1, '#3d5a74']]);
  g.fillRect(0, 0, 560, 330);
  g.save();
  g.translate(250, 90); g.rotate(-0.42);
  for (let i = 0; i < 26; i++) {
    ell(g, -260 + rand() * 520, (rand() - 0.5) * 54, 34 + rand() * 50, 9 + rand() * 12, 'rgba(210,225,255,0.05)');
  }
  g.restore();
  for (let i = 0; i < 130; i++) {
    const x = rand() * 560, y = rand() * 250, r = 0.7 + rand() * 1.5;
    const tw = 0.55 + 0.45 * Math.sin(t * 2 + i * 1.7);
    circ(g, x, y, r, `rgba(255,248,225,${(0.35 + rand() * 0.6) * tw})`);
  }
  // Moon (difference: full vs crescent)
  const halo = g.createRadialGradient(482, 62, 8, 482, 62, 78);
  halo.addColorStop(0, 'rgba(255,244,200,0.5)');
  halo.addColorStop(1, 'rgba(255,244,200,0)');
  g.fillStyle = halo; g.fillRect(396, 0, 164, 150);
  if (!twin) {
    circ(g, 482, 62, 26, '#fdf3cd');
    circ(g, 472, 54, 5.4, 'rgba(214,196,150,0.7)');
    circ(g, 490, 72, 4.2, 'rgba(214,196,150,0.7)');
    circ(g, 486, 50, 3.2, 'rgba(214,196,150,0.6)');
  } else {
    g.beginPath();
    g.arc(482, 62, 26, Math.PI * 0.34, Math.PI * 1.66);
    g.arc(496, 62, 21, Math.PI * 1.6, Math.PI * 0.4, true);
    g.closePath();
    g.fillStyle = '#fdf3cd'; g.fill();
    circ(g, 452, 40, 2.6, '#fff8e1');
  }
  // Shooting star, same on both
  const sx = 120 + ((t * 14) % 60), sy = 46 + ((t * 14) % 60) * 0.4;
  line(g, sx, sy, sx - 34, sy - 14, 'rgba(255,248,225,0.55)', 2.2);
  circ(g, sx, sy, 2.2, '#fff8e1');

  // Far treeline + mid pines
  poly(g, [[0, 330], [0, 268], [70, 244], [150, 266], [240, 240], [330, 262], [420, 238], [500, 260], [560, 246], [560, 330]], '#24404a');
  for (const [x, h] of [[36, 168], [96, 196], [168, 150], [392, 158], [452, 188], [522, 170]]) {
    pine(g, x, 332, h, '#1d3a3a');
  }
  // Ground and clearing
  g.fillStyle = vgrad(g, 308, 420, [[0, '#2e5240'], [1, '#1d3829']]);
  g.fillRect(0, 308, 560, 112);
  ell(g, 292, 378, 218, 44, '#4a5a3c');
  ell(g, 292, 380, 172, 34, '#5d6a44');
  for (let i = 0; i < 90; i++) {                                 // grass tufts
    const x = rand() * 560, y = 322 + rand() * 92;
    g.strokeStyle = `rgba(${90 + rand() * 50},${140 + rand() * 40},80,0.75)`;
    g.lineWidth = 1.7;
    for (const dx of [-3, 0, 3]) {
      g.beginPath(); g.moveTo(x, y);
      g.quadraticCurveTo(x + dx, y - 6, x + dx * 1.7, y - 10 - rand() * 5);
      g.stroke();
    }
  }
  for (let i = 0; i < 16; i++) {                                 // stones
    ell(g, rand() * 560, 330 + rand() * 82, 4 + rand() * 8, 2.6 + rand() * 3, 'rgba(160,168,158,0.5)');
  }

  // Framing pines, left and right
  pine(g, 26, 420, 330, '#16302e');
  pine(g, 540, 420, 306, '#16302e');
  pine(g, 74, 420, 238, '#1a3833');

  // Owl on a branch (difference: eyes open vs shut)
  g.beginPath();
  g.moveTo(38, 150);
  g.quadraticCurveTo(96, 138, 148, 146);
  g.strokeStyle = '#4a3626'; g.lineWidth = 8; g.lineCap = 'round'; g.stroke();
  for (const [lx, ly] of [[52, 140], [128, 136], [146, 144]]) {
    ell(g, lx, ly, 12, 5.4, '#2e5a44', 0.5);
    ell(g, lx + 8, ly - 5, 10, 4.6, '#38684e', -0.4);
  }
  ell(g, 96, 118, 19, 24, '#8a6a4a');                            // body
  ell(g, 96, 126, 12.4, 16, '#c9ab7d');                          // belly
  for (let i = 0; i < 3; i++) {
    g.beginPath(); g.arc(96, 118 + i * 8, 7 - i, Math.PI * 0.15, Math.PI * 0.85);
    g.strokeStyle = 'rgba(110,80,50,0.65)'; g.lineWidth = 1.8; g.stroke();
  }
  poly(g, [[80, 100], [84, 86], [92, 97]], '#8a6a4a');           // ear tufts
  poly(g, [[112, 100], [108, 86], [100, 97]], '#8a6a4a');
  circ(g, 96, 104, 15.4, '#a37f57');                             // face disc
  if (!twin) {
    circ(g, 89, 103, 6.2, '#fdf6e3'); circ(g, 103, 103, 6.2, '#fdf6e3');
    circ(g, 89, 103, 3.1, '#2b2118'); circ(g, 103, 103, 3.1, '#2b2118');
    circ(g, 90.2, 101.6, 1.1, '#fff'); circ(g, 104.2, 101.6, 1.1, '#fff');
  } else {
    g.strokeStyle = '#2b2118'; g.lineWidth = 2.4; g.lineCap = 'round';
    g.beginPath(); g.arc(89, 101, 5.4, Math.PI * 0.12, Math.PI * 0.88); g.stroke();
    g.beginPath(); g.arc(103, 101, 5.4, Math.PI * 0.12, Math.PI * 0.88); g.stroke();
  }
  poly(g, [[92.6, 110], [99.4, 110], [96, 115.4]], '#e8a13c');   // beak
  ell(g, 78, 120, 6.4, 15, '#75552f', 0.24);                     // wings
  ell(g, 114, 120, 6.4, 15, '#75552f', -0.24);
  line(g, 88, 141, 88, 147, '#e8a13c', 2.6);
  line(g, 104, 141, 104, 147, '#e8a13c', 2.6);

  // Tent (door is a difference)
  ell(g, 206, 348, 104, 13, 'rgba(8,20,16,0.4)');
  line(g, 206, 196, 104, 348, 'rgba(240,230,210,0.55)', 1.8);    // guy ropes
  line(g, 206, 196, 312, 348, 'rgba(240,230,210,0.55)', 1.8);
  circ(g, 104, 348, 3, '#c9a86a'); circ(g, 312, 348, 3, '#c9a86a');
  poly(g, [[206, 196], [292, 346], [120, 346]], '#d97b3f');      // canvas
  poly(g, [[206, 196], [292, 346], [206, 346]], '#c96a32');      // shaded half
  poly(g, [[206, 196], [292, 346], [120, 346]], null);
  g.strokeStyle = 'rgba(110,55,20,0.5)'; g.lineWidth = 2; g.stroke();
  line(g, 206, 196, 206, 346, 'rgba(110,55,20,0.45)', 2);
  line(g, 152, 288, 260, 288, 'rgba(255,220,180,0.35)', 2.4);    // canvas seam
  line(g, 206, 196, 206, 178, '#6b4e2a', 3);
  poly(g, [[206, 178], [228, 183 + Math.sin(t * 2.4) * 1.8], [206, 190]], '#2a9d8f');
  if (!twin) {                                                   // DIFF tentdoor: open, lamplit
    poly(g, [[206, 252], [240, 346], [172, 346]], '#3a2a1c');
    const lampGlow = g.createRadialGradient(206, 318, 4, 206, 318, 58);
    lampGlow.addColorStop(0, 'rgba(255,206,120,0.9)');
    lampGlow.addColorStop(1, 'rgba(255,206,120,0)');
    g.fillStyle = lampGlow; g.fillRect(146, 258, 120, 96);
    poly(g, [[206, 252], [240, 346], [224, 346], [206, 282]], '#e8935a'); // folded flap
    circ(g, 206, 320, 6, '#ffe2a0');
  } else {                                                       // zipped shut, teal
    poly(g, [[206, 252], [240, 346], [172, 346]], '#2a7d74');
    line(g, 206, 252, 206, 346, '#1d5a52', 3.4);
    for (let y = 264; y < 342; y += 11) line(g, 201, y, 211, y, 'rgba(230,245,240,0.7)', 1.8);
    circ(g, 206, 262, 3.6, '#c9a86a');
  }
  // Fairy lights from tent apex to the right pine
  g.beginPath(); g.moveTo(206, 200);
  g.quadraticCurveTo(360, 262, 508, 196);
  g.strokeStyle = 'rgba(240,230,210,0.4)'; g.lineWidth = 1.6; g.stroke();
  const bulbCols = ['#ffd166', '#e56b9a', '#7fd1c0', '#f2a93c'];
  for (let i = 1; i < 10; i++) {
    const u = i / 10;
    const px = (1 - u) * (1 - u) * 206 + 2 * (1 - u) * u * 360 + u * u * 508;
    const py = (1 - u) * (1 - u) * 200 + 2 * (1 - u) * u * 262 + u * u * 196;
    const on = 0.65 + 0.35 * Math.sin(t * 3 + i * 2.1);
    circ(g, px, py + 6, 8.6, `rgba(255,220,150,${0.22 * on})`);
    circ(g, px, py + 6, 3.6, bulbCols[i % 4]);
  }

  // Backpack by the tent (difference)
  ell(g, 118, 392, 30, 6, 'rgba(8,20,16,0.35)');
  rr(g, 94, 340, 48, 52, 15); g.fillStyle = twin ? '#38618c' : '#c6503c'; g.fill();
  rr(g, 104, 362, 28, 24, 8); g.fillStyle = twin ? '#2c4f73' : '#a33f2e'; g.fill();
  g.strokeStyle = 'rgba(40,25,15,0.5)'; g.lineWidth = 2; g.stroke();
  rr(g, 98, 328, 40, 15, 7); g.fillStyle = '#7ba05b'; g.fill();   // bedroll
  g.strokeStyle = 'rgba(40,60,30,0.6)'; g.stroke();
  line(g, 108, 328, 108, 343, '#4e7d4a', 3); line(g, 128, 328, 128, 343, '#4e7d4a', 3);
  circ(g, 118, 374, 4, '#ffd166');

  // Campfire (difference: tall flames vs low embers)
  const fireGlow = g.createRadialGradient(332, 338, 6, 332, 338, twin ? 74 : 108);
  fireGlow.addColorStop(0, twin ? 'rgba(255,170,80,0.34)' : 'rgba(255,180,90,0.5)');
  fireGlow.addColorStop(1, 'rgba(255,170,80,0)');
  g.fillStyle = fireGlow; g.fillRect(214, 220, 236, 200);
  ell(g, 332, 366, 46, 10, 'rgba(8,20,16,0.4)');
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU;
    ell(g, 332 + Math.cos(a) * 34, 358 + Math.sin(a) * 8.6, 9.4, 6.4, i % 2 ? '#7d857c' : '#95a091');
  }
  g.save(); g.translate(332, 354);
  for (const rot of [-0.5, 0.42, 0.06]) {
    g.save(); g.rotate(rot);
    rr(g, -27, -5, 54, 10, 5); g.fillStyle = '#6b4a2e'; g.fill();
    ell(g, -27, 0, 4.6, 5, '#c9ab7d');
    g.restore();
  }
  g.restore();
  const flame = (cx, baseY, h, w, col, sway) => {
    g.beginPath();
    g.moveTo(cx - w, baseY);
    g.quadraticCurveTo(cx - w * 0.72, baseY - h * 0.52, cx + sway, baseY - h);
    g.quadraticCurveTo(cx + w * 0.72, baseY - h * 0.52, cx + w, baseY);
    g.quadraticCurveTo(cx, baseY + 7, cx - w, baseY);
    g.fillStyle = col; g.fill();
  };
  const flick = Math.sin(t * 9) * 3 + Math.sin(t * 15.7) * 1.8;
  if (!twin) {
    flame(332, 356, 66 + flick, 21, '#e8641e', flick * 0.7);
    flame(332, 356, 48 + flick * 0.7, 14.4, '#f29a2e', flick * 0.5);
    flame(332, 356, 30 + flick * 0.5, 8.6, '#ffd166', flick * 0.34);
  } else {
    flame(332, 356, 30 + flick * 0.5, 15, '#e8641e', flick * 0.5);
    flame(332, 356, 20 + flick * 0.4, 9.6, '#f29a2e', flick * 0.36);
    flame(332, 356, 12, 5.6, '#ffd166', flick * 0.24);
  }
  for (let i = 0; i < 7; i++) {                                  // sparks
    const ph = (t * 0.55 + i / 7) % 1;
    circ(g, 332 + Math.sin(i * 7.3 + ph * 5) * 13, 344 - ph * (twin ? 34 : 62), 1.9 - ph, `rgba(255,205,120,${1 - ph})`);
  }
  // Log seat + mug + guitar
  rr(g, 238, 376, 74, 17, 8); g.fillStyle = '#7d5a36'; g.fill();
  ell(g, 240, 384, 6.4, 8.4, '#c9ab7d'); ell(g, 310, 384, 6.4, 8.4, '#c9ab7d');
  rr(g, 266, 362, 13, 14, 3); g.fillStyle = '#e56b9a'; g.fill();
  g.beginPath(); g.arc(282, 369, 5, -Math.PI / 2, Math.PI / 2);
  g.strokeStyle = '#e56b9a'; g.lineWidth = 3; g.stroke();
  g.save(); g.translate(398, 384); g.rotate(0.5);
  ell(g, 0, 0, 17, 21, '#b5763a');
  ell(g, 0, -13, 12.4, 13, '#c98a4a');
  circ(g, 0, -6, 6.4, '#3a2a1c');
  rr(g, -3.4, -52, 6.8, 34, 3); g.fillStyle = '#6b4a2e'; g.fill();
  g.restore();

  // Hanging lantern on a crook (difference: lit vs dark)
  g.beginPath();
  g.moveTo(486, 300);
  g.quadraticCurveTo(488, 214, 452, 182);
  g.strokeStyle = '#4a3626'; g.lineWidth = 6; g.lineCap = 'round'; g.stroke();
  line(g, 452, 182, 452, 192, '#2b2118', 2.4);
  if (!twin) {
    const lg = g.createRadialGradient(452, 210, 3, 452, 210, 52);
    lg.addColorStop(0, 'rgba(255,222,150,0.75)');
    lg.addColorStop(1, 'rgba(255,222,150,0)');
    g.fillStyle = lg; g.fillRect(396, 154, 112, 112);
  }
  rr(g, 440, 192, 24, 34, 5);
  g.fillStyle = twin ? '#3d4a52' : '#ffe2a0'; g.fill();
  g.strokeStyle = '#2b2118'; g.lineWidth = 3; g.stroke();
  line(g, 452, 192, 452, 226, 'rgba(43,33,24,0.65)', 2);
  poly(g, [[437, 193], [452, 181], [467, 193]], '#2b2118');
  rr(g, 446, 226, 12, 6, 2); g.fillStyle = '#2b2118'; g.fill();
  if (!twin) circ(g, 452, 210, 5.4, '#fff3c9');

  // Toadstools by the path (difference: extra cluster on the twin)
  const shroom = (x, y, s) => {
    rr(g, x - 3.4 * s, y - 11 * s, 6.8 * s, 11 * s, 3 * s);
    g.fillStyle = '#f0e2c8'; g.fill();
    g.beginPath(); g.arc(x, y - 10 * s, 10.4 * s, Math.PI, 0);
    g.closePath(); g.fillStyle = '#c6503c'; g.fill();
    circ(g, x - 4.4 * s, y - 15 * s, 1.9 * s, '#fdf6e3');
    circ(g, x + 3.4 * s, y - 17.6 * s, 1.5 * s, '#fdf6e3');
    circ(g, x + 0.4 * s, y - 12.6 * s, 1.3 * s, '#fdf6e3');
  };
  shroom(412, 374, 1.06);
  shroom(436, 378, 0.78);
  if (twin) { shroom(398, 380, 0.66); shroom(424, 384, 0.9); shroom(448, 372, 0.58); }

  // Signpost + fireflies
  line(g, 516, 330, 516, 386, '#6b4a2e', 5.4);
  poly(g, [[516, 336], [548, 336], [556, 343], [548, 350], [516, 350]], '#8a6742');
  poly(g, [[516, 356], [488, 356], [481, 363], [488, 370], [516, 370]], '#7d5a36');
  for (let i = 0; i < 22; i++) {
    const fx = 40 + rand() * 480, fy = 250 + rand() * 140;
    const drift = Math.sin(t * 0.9 + i * 2.4) * 7;
    const on = 0.35 + 0.65 * Math.max(0, Math.sin(t * 1.7 + i * 2.9));
    circ(g, fx + drift, fy + Math.cos(t * 0.7 + i) * 4, 4.6, `rgba(255,240,160,${0.16 * on})`);
    circ(g, fx + drift, fy + Math.cos(t * 0.7 + i) * 4, 1.8, `rgba(255,244,180,${0.9 * on})`);
  }

  grain(g, rand, 200, 0.04);
  vignette(g, 'rgba(6,12,26,0.3)');
}

const PAINTERS = { harbour: paintHarbour, market: paintMarket, camp: paintCamp };

/** Paint one panel of a scene. `twin` applies the seven changes. */
export function paintScene(g, scene, twin, t) {
  PAINTERS[scene.id](g, twin, t, scene.seed);
}
