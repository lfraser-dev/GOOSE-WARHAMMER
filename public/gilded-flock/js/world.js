'use strict';
// Level layout, tile collision and pre-rendered tile chunks.
const TS = 48;
const World = { W: 0, H: 0, g: null, chunks: new Map(), props: new Map(), ents: [], arenas: [], boss: null };

// Legend: '#' stone, '=' one-way girder, '^' spikes, '~' toxic promethium,
//         'C' crate, 'B' explosive barrel, 'G' arena gate (closed)
function buildLevel() {
  const W = 234, H = 22;
  const g = Array.from({ length: H }, () => Array(W).fill(' '));
  const set = (x, y, c) => { if (x >= 0 && x < W && y >= 0 && y < H) g[y][x] = c; };
  const fill = (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, c); };
  const ents = [];
  const E = (type, x, y, o = {}) => ents.push({ type, x, y, ...o });

  fill(0, 19, W - 1, 21, '#');
  fill(0, 0, 1, 21, '#'); fill(W - 2, 0, W - 1, 21, '#');

  // I. The Narthex: learning the rites
  E('player', 4, 18);
  E('brazier', 2, 18);
  E('sign', 7, 18, { text: 'A / D to march. SPACE to jump. Press SPACE again in the air to FLAP, hold it to GLIDE.' });
  fill(12, 17, 15, 18, '#'); fill(16, 18, 17, 18, '#');
  E('brazier', 13, 16);
  E('sign', 20, 18, { text: 'LEFT CLICK (or K) fires the Honk-Bolter. Aim with the mouse. Watch the heat ring around your cursor.' });
  E('swan', 25, 18);
  E('sign', 28, 18, { text: 'RIGHT CLICK (or J) swings the Chainsword. Swing through bullets to send them back.' });
  E('barrel', 31, 18); E('swan', 34, 18); E('swan', 36, 18);
  E('sign', 38, 18, { text: 'E to HONK. It stuns heretics, knocks them flying and reflects their shots.' });
  fill(41, 19, 45, 20, '~');
  E('brazier', 40, 18);
  E('sign', 47, 18, { text: 'SHIFT (or L) to DASH. Nothing can touch you mid-dash, and heretics in your way get shoulder-charged.' });

  // II. The Ruined Hive
  E('brazier', 49, 18);
  fill(50, 17, 55, 18, '#'); E('pigeon', 53, 16);
  E('sign', 57, 18, { text: 'Kills build ZEAL. When the bar is full, press Q to unleash the HOLY HONK.' });
  fill(58, 15, 61, 15, '='); fill(64, 12, 67, 12, '='); E('zeal', 66, 11);
  fill(69, 19, 74, 20, ' '); fill(69, 20, 74, 20, '^'); fill(70, 16, 72, 16, '=');
  set(77, 18, 'C'); set(78, 18, 'C'); set(77, 17, 'C');
  E('swan', 81, 18); E('barrel', 83, 18); E('swan', 85, 18);
  fill(87, 14, 92, 14, '='); E('pigeon', 90, 13);
  E('servo', 93, 10);
  E('brazier', 95, 18);
  E('shrine', 97, 18);

  // III. The Manufactorum
  fill(104, 9, 110, 18, '#');
  fill(99, 17, 102, 17, '='); fill(100, 14, 103, 14, '='); fill(98, 11, 101, 11, '=');
  E('swan', 107, 8); E('brazier', 105, 8); E('bread', 109, 8);
  E('rats', 115, 18); E('rats', 121, 18);
  fill(117, 18, 119, 18, '^'); fill(116, 15, 120, 15, '=');
  set(124, 18, 'C'); set(125, 18, 'C'); set(126, 18, 'B');
  fill(129, 19, 145, 20, '~');
  fill(130, 16, 132, 16, '='); fill(135, 14, 137, 14, '='); fill(140, 16, 142, 16, '=');
  E('servo', 134, 10); E('servo', 141, 9); E('zeal', 136, 13);
  set(147, 18, 'B'); E('pigeon', 148, 18); E('swan', 150, 18);
  fill(152, 17, 154, 18, '#'); E('pigeon', 153, 16);
  E('brazier', 155, 18);
  E('shrine', 157, 18);

  // IV. The Chapel of Feathers (wave arena)
  fill(164, 15, 168, 15, '='); fill(176, 15, 180, 15, '='); fill(170, 12, 174, 12, '=');
  E('brazier', 162, 18); E('brazier', 182, 18);
  World.arenas = [{
    x0: 159, x1: 185, gates: [{ x: 159, y0: 10, y1: 18 }, { x: 185, y0: 10, y1: 18 }],
    title: 'THE CHAPEL OF FEATHERS', sub: 'Purge the heretics',
    doneTitle: 'THE CHAPEL IS CLEANSED', doneSub: 'The Gander sees thy works',
    waves: [
      [{ t: 'swan', x: 166, y: 18 }, { t: 'swan', x: 178, y: 18 }, { t: 'rats', x: 172, y: 18 }],
      [{ t: 'pigeon', x: 166, y: 14 }, { t: 'pigeon', x: 178, y: 14 }, { t: 'servo', x: 172, y: 8 }, { t: 'swan', x: 170, y: 18 }, { t: 'swan', x: 175, y: 18 }],
      [{ t: 'swan', x: 163, y: 18 }, { t: 'swan', x: 167, y: 18 }, { t: 'swan', x: 177, y: 18 }, { t: 'swan', x: 181, y: 18 }, { t: 'servo', x: 168, y: 7 }, { t: 'servo', x: 176, y: 7 }, { t: 'pigeon', x: 172, y: 11 }],
    ],
    rewards: [null, { kind: 'bread', x: 172, y: 11 }, null],
  }];
  E('shrine', 188, 18);

  // V. The Ninefold Bakery: boss
  fill(197, 15, 201, 15, '='); fill(222, 15, 226, 15, '='); fill(209, 11, 214, 11, '=');
  E('brazier', 194, 18); E('brazier', 230, 18);
  World.boss = { x0: 191, x1: 231, trigger: 195, gates: [{ x: 191, y0: 9, y1: 18 }], floorY: 19 * TS, spawnX: 212, spawnY: 8.6 * TS };

  World.W = W; World.H = H; World.g = g; World.ents = ents; World.chunks.clear(); World.props.clear();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const c = g[y][x];
    if (c === 'C' || c === 'B') World.props.set(x + ',' + y, { tx: x, ty: y, kind: c, hp: c === 'C' ? 3 : 2, py: 0, vy: 0, flash: 0 });
  }
}

function tileAt(tx, ty) {
  if (tx < 0 || tx >= World.W || ty >= World.H) return '#';
  if (ty < 0) return ' ';
  return World.g[ty][tx];
}
const isSolidT = (c) => c === '#' || c === 'G' || c === 'C' || c === 'B';
const solidAt = (tx, ty) => isSolidT(tileAt(tx, ty));
const solidPx = (x, y) => solidAt(Math.floor(x / TS), Math.floor(y / TS));
const tilePx = (x, y) => tileAt(Math.floor(x / TS), Math.floor(y / TS));

function moveBody(b, dt) {
  b.hitWall = 0; b.onGround = false;
  const dx = b.vx * dt, sx = Math.max(1, Math.ceil(Math.abs(dx) / 16));
  for (let s = 0; s < sx; s++) { b.x += dx / sx; if (collideX(b, dx)) { b.vx = 0; break; } }
  const dy = b.vy * dt, sy = Math.max(1, Math.ceil(Math.abs(dy) / 16));
  for (let s = 0; s < sy; s++) { const pb = b.y + b.h; b.y += dy / sy; if (collideY(b, dy, pb)) { b.vy = 0; break; } }
}
function collideX(b, dx) {
  const y0 = Math.floor(b.y / TS), y1 = Math.floor((b.y + b.h - 1) / TS);
  if (dx > 0) {
    const tx = Math.floor((b.x + b.w) / TS);
    for (let ty = y0; ty <= y1; ty++) if (solidAt(tx, ty)) { b.x = tx * TS - b.w - 0.01; b.hitWall = 1; return true; }
  } else if (dx < 0) {
    const tx = Math.floor(b.x / TS);
    for (let ty = y0; ty <= y1; ty++) if (solidAt(tx, ty)) { b.x = (tx + 1) * TS + 0.01; b.hitWall = -1; return true; }
  }
  return false;
}
function collideY(b, dy, prevBottom) {
  const x0 = Math.floor(b.x / TS), x1 = Math.floor((b.x + b.w - 1) / TS);
  if (dy > 0) {
    const ty = Math.floor((b.y + b.h) / TS);
    for (let tx = x0; tx <= x1; tx++) {
      const c = tileAt(tx, ty);
      if (isSolidT(c) || (c === '=' && !b.dropThrough && prevBottom <= ty * TS + 0.5)) { b.y = ty * TS - b.h; b.onGround = true; return true; }
    }
  } else if (dy < 0) {
    const ty = Math.floor(b.y / TS);
    for (let tx = x0; tx <= x1; tx++) if (solidAt(tx, ty)) { b.y = (ty + 1) * TS; return true; }
  }
  return false;
}
function los(x0, y0, x1, y1) {
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 20);
  for (let i = 1; i < n; i++) if (solidPx(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n)) return false;
  return true;
}
function safeFloorAhead(b, dir) {
  const fx = dir > 0 ? b.x + b.w + 4 : b.x - 4;
  const tx = Math.floor(fx / TS), ty = Math.floor((b.y + b.h + 4) / TS);
  const below = tileAt(tx, ty), at = tileAt(tx, ty - 1);
  if (at === '^' || at === '~' || below === '~' || below === '^') return false;
  return isSolidT(below) || below === '=';
}
function wallAhead(b, dir) {
  const fx = dir > 0 ? b.x + b.w + 3 : b.x - 3;
  return solidPx(fx, b.y + b.h - 10) || solidPx(fx, b.y + 10);
}
function setGates(list, on) {
  for (const gt of list) for (let y = gt.y0; y <= gt.y1; y++) World.g[y][gt.x] = on ? 'G' : ' ';
}

// ---------- tile chunk rendering ----------
const CHW = 512;
const stoneVis = (tx, ty) => tileAt(tx, ty) === '#';
function depthOf(tx, ty) {
  for (let r = 1; r <= 3; r++)
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++)
      if ((Math.abs(dx) === r || Math.abs(dy) === r) && tileAt(tx + dx, ty + dy) !== '#' && ty + dy >= 0) return r - 1;
  return 3;
}
function getChunk(i) {
  let c = World.chunks.get(i);
  if (c) return c;
  c = mkCanvas(CHW, World.H * TS);
  const x = c.getContext('2d');
  x.translate(-i * CHW, 0);
  const tx0 = Math.floor((i * CHW) / TS) - 1, tx1 = Math.ceil(((i + 1) * CHW) / TS) + 1;
  ART.boil = 0;
  for (let ty = 0; ty < World.H; ty++) for (let tx = tx0; tx <= tx1; tx++) tileFill(x, tx, ty);
  for (let ty = 0; ty < World.H; ty++) for (let tx = tx0; tx <= tx1; tx++) tileEdges(x, tx, ty);
  World.chunks.set(i, c);
  if (World.chunks.size > 10) World.chunks.delete(World.chunks.keys().next().value);
  return c;
}
function tileFill(x, tx, ty) {
  const c = tileAt(tx, ty), X = tx * TS, Y = ty * TS;
  if (c !== '#') return;
  const d = depthOf(tx, ty);
  x.fillStyle = ['#5a4b3c', '#433729', '#30271f', '#221b16'][d];
  x.fillRect(X, Y, TS + 0.5, TS + 0.5);
  if (d < 2) {
    x.strokeStyle = 'rgba(20,14,11,0.6)'; x.lineWidth = 2.5;
    x.beginPath();
    for (let row = 0; row < 2; row++) {
      const yy = Y + row * 24;
      x.moveTo(X, yy); x.lineTo(X + TS, yy);
      const off = ((ty * 2 + row) % 2) * 18 + 6;
      for (let bx = off; bx < TS; bx += 30) { x.moveTo(X + bx, yy); x.lineTo(X + bx + hash(tx * 9 + ty + bx) * 2, yy + 24); }
    }
    x.stroke();
    x.fillStyle = 'rgba(255,225,190,0.07)';
    for (let k = 0; k < 4; k++) x.fillRect(X + 24 + hash(tx * 31 + ty * 17 + k * 7) * 20, Y + 24 + hash(tx * 13 + ty * 29 + k * 11) * 20, 4, 2);
    if (hash(tx * 77 + ty * 5) > 0.6) { x.strokeStyle = 'rgba(20,14,11,0.7)'; x.lineWidth = 1.8; x.beginPath(); x.moveTo(X + 10, Y + 6); x.lineTo(X + 18, Y + 18); x.lineTo(X + 14, Y + 30); x.stroke(); }
  }
}
function wob(x, x0, y0, x1, y1, seed, lw = 4) {
  x.beginPath(); x.moveTo(x0, y0);
  for (let k = 1; k <= 3; k++) { const t = k / 3; x.lineTo(lerp(x0, x1, t) + (k < 3 ? hash(seed + k) * 1.5 : 0), lerp(y0, y1, t) + (k < 3 ? hash(seed + k + 9) * 1.5 : 0)); }
  x.lineWidth = lw; x.strokeStyle = INK; x.lineCap = 'round'; x.stroke();
}
function tileEdges(x, tx, ty) {
  const c = tileAt(tx, ty), X = tx * TS, Y = ty * TS, sd = tx * 131 + ty * 71;
  if (c === '#') {
    const u = stoneVis(tx, ty - 1) || ty === 0, d = stoneVis(tx, ty + 1), l = stoneVis(tx - 1, ty), r = stoneVis(tx + 1, ty);
    if (!l) wob(x, X, Y, X, Y + TS, sd + 1);
    if (!r) wob(x, X + TS, Y, X + TS, Y + TS, sd + 2);
    if (!d) { x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(X, Y + TS, TS, 8); wob(x, X, Y + TS, X + TS, Y + TS, sd + 3); }
    if (!u) {
      const ex0 = l ? X : X - 3, ex1 = r ? X + TS : X + TS + 3;
      x.fillStyle = '#7d6c56'; x.fillRect(ex0, Y - 3, ex1 - ex0, 13);
      x.fillStyle = '#958268'; x.fillRect(ex0, Y - 3, ex1 - ex0, 4);
      wob(x, ex0, Y - 3, ex1, Y - 3, sd + 4, 4);
      wob(x, ex0, Y + 10, ex1, Y + 10, sd + 5, 3);
      if (!l) wob(x, ex0, Y - 3, ex0, Y + 10, sd + 6, 4);
      if (!r) wob(x, ex1, Y - 3, ex1, Y + 10, sd + 7, 4);
      // grime + drips
      x.fillStyle = '#4f5a26';
      for (let k = 0; k < 3; k++) { const gx = X + 8 + k * 15 + hash(sd + k) * 4; x.beginPath(); x.ellipse(gx, Y - 3, 6, 3, 0, Math.PI, TAU); x.fill(); }
      if (hash(sd + 40) > 0.2) { const dx = X + 12 + Math.abs(hash(sd + 41)) * 24, len = 8 + Math.abs(hash(sd + 42)) * 14; x.fillStyle = '#3a2f24'; x.fillRect(dx, Y + 10, 3, len); x.beginPath(); x.arc(dx + 1.5, Y + 10 + len, 2.5, 0, TAU); x.fill(); }
    }
  } else if (c === '=') {
    const lft = tileAt(tx - 1, ty) !== '=', rgt = tileAt(tx + 1, ty) !== '=';
    x.strokeStyle = INK; x.lineWidth = 3;
    x.beginPath(); x.moveTo(X, Y + 13); x.lineTo(X + 24, Y + 28); x.lineTo(X + 48, Y + 13); x.stroke();
    x.fillStyle = '#5c3b25'; x.fillRect(X, Y + 26, TS, 5); x.strokeRect(X, Y + 26, TS, 5);
    x.fillStyle = '#76502f'; x.fillRect(X - (lft ? 2 : 0), Y, TS + (lft ? 2 : 0) + (rgt ? 2 : 0), 14);
    x.fillStyle = '#a0703f'; x.fillRect(X - (lft ? 2 : 0), Y, TS + (lft ? 2 : 0) + (rgt ? 2 : 0), 3);
    wob(x, X - (lft ? 2 : 0), Y, X + TS + (rgt ? 2 : 0), Y, sd, 3.5);
    wob(x, X - (lft ? 2 : 0), Y + 14, X + TS + (rgt ? 2 : 0), Y + 14, sd + 1, 3.5);
    if (lft) wob(x, X - 2, Y, X - 2, Y + 14, sd + 2, 3.5);
    if (rgt) wob(x, X + TS + 2, Y, X + TS + 2, Y + 14, sd + 3, 3.5);
    x.fillStyle = INK; for (const rx of [8, 24, 40]) { x.beginPath(); x.arc(X + rx, Y + 7, 2, 0, TAU); x.fill(); }
  } else if (c === '^') {
    x.fillStyle = '#3a3438'; x.fillRect(X, Y + TS - 8, TS, 8); wob(x, X, Y + TS - 8, X + TS, Y + TS - 8, sd, 3);
    for (let k = 0; k < 4; k++) {
      const sx = X + 6 + k * 12;
      x.beginPath(); x.moveTo(sx - 6, Y + TS - 8); x.lineTo(sx + hash(sd + k) * 2, Y + 14); x.lineTo(sx + 6, Y + TS - 8); x.closePath();
      x.fillStyle = '#80828a'; x.fill(); x.lineWidth = 2.5; x.strokeStyle = INK; x.stroke();
      x.beginPath(); x.moveTo(sx - 2, Y + 24); x.lineTo(sx + hash(sd + k) * 2, Y + 14); x.lineTo(sx + 2, Y + 24); x.fillStyle = '#7a1a12'; x.fill();
    }
  }
}
