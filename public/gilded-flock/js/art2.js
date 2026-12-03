'use strict';
// Weapons, new heretics, minibosses, the Black Swan and the exit gate.

// ---------- guns (drawn in the arm's frame: +x is the barrel direction) ----------
function drawGun(ctx, kind, p) {
  const mz = p.muzzle || 0;
  switch (kind) {
    case 'scatter':
      cel(ctx, [[-4, -4], [10, -7], [12, 7], [0, 9]], C.wood, C.woodS, { seed: 201, lw: 2.6 });
      cel(ctx, [[8, -8], [34, -8], [34, 3], [8, 3]], C.brass, C.brassS, { seed: 202 });
      cel(ctx, [[33, -7], [52, -13], [56, 7], [33, 2]], C.brass, C.brassS, { seed: 203 });
      ctx.beginPath(); ctx.ellipse(55, -3, 3, 9.5, 0, 0, TAU); ctx.fillStyle = INK; ctx.fill();
      line(ctx, [[12, -8], [32, -8]], 2.4, colr(C.gold), 204, 0.3);
      circ(ctx, 9, 0, 5.6, C.armour, 3);
      if (mz > 0) { star(ctx, 70, -3, 40 * (mz / 0.08 + 0.3), 12, 9, ART.boil, '#ffe27a'); star(ctx, 66, -3, 18, 7, 7, ART.boil + 0.4, '#fff'); }
      break;
    case 'flamer': {
      cel(ctx, ePts(18, 10, 10, 7, 9), '#a52c1c', '#5e160e', { seed: 211, smooth: true });
      line(ctx, [[12, 10], [24, 10]], 2.5, '#e8b630', 212, 0.2);
      cel(ctx, [[6, -6], [40, -6], [40, 3], [6, 3]], C.gun, C.gunS, { seed: 213, lw: 2.8 });
      cel(ctx, [[40, -4.5], [58, -3.5], [58, 0.5], [40, 1.5]], C.steel, C.steelS, { seed: 214, lw: 2.4, j: 0.3 });
      circ(ctx, 9, 0, 5.6, C.armour, 3);
      const fl = 4 + Math.sin(p.anim * 40) * 1.5;
      star(ctx, 62, -1.5, fl, 2, 5, p.anim * 9, '#7ac8ff');
      star(ctx, 62, -1.5, fl * 0.5, 1, 5, p.anim * 9, '#ffe27a');
      break;
    }
    case 'rocket':
      cel(ctx, [[-10, -16], [48, -16], [48, 1], [-10, 1]], '#636440', '#3a3a22', { seed: 221 });
      line(ctx, [[2, -16], [2, 1]], 3, colr(C.gold), 222, 0.2); line(ctx, [[38, -16], [38, 1]], 3, colr(C.gold), 223, 0.2);
      drawGooseSkull(ctx, 18, -8, 0.45, '#d9cfa8', '#8a8460');
      ctx.beginPath(); ctx.ellipse(48, -7.5, 3, 8.5, 0, 0, TAU); ctx.fillStyle = INK; ctx.fill();
      if ((p.shootCd || 0) <= 0.15) shp(ctx, [[48, -13], [60, -7.5], [48, -2]], '#c42a20', { seed: 224, lw: 2.4, j: 0.2 });
      cel(ctx, [[8, 1], [15, 1], [14, 11], [9, 11]], C.gun, C.gunS, { seed: 225, lw: 2.4 });
      circ(ctx, 11, 4, 5.6, C.armour, 3);
      if (mz > 0) { smokeStar(ctx, -14, -7, mz); star(ctx, 64, -7, 20, 6, 7, ART.boil, '#ffd36a'); }
      break;
    case 'lance': {
      const ch = p.charge || 0;
      cel(ctx, [[4, -8], [50, -7], [55, -3.5], [50, 0], [4, 3]], '#ddd5c2', '#9a917c', { seed: 231 });
      cel(ctx, [[55, -5], [70, -4.5], [70, -2], [55, -1.5]], C.steel, C.steelS, { seed: 232, lw: 2.2, j: 0.2 });
      for (let i = 0; i < 3; i++) {
        const on = ch > i / 3;
        circ(ctx, 20 + i * 11, -3, 4.5, on ? '#bfe8ff' : '#3a5a7a', 2.2);
      }
      circ(ctx, 9, 0, 5.6, C.armour, 3);
      if (ch > 0.02) { star(ctx, 73, -3, 4 + ch * 12, 2 + ch * 3, 6, p.anim * 12, '#bfe8ff'); circ(ctx, 73, -3, 2 + ch * 4, '#fff', 0); }
      if (mz > 0) star(ctx, 74, -3, 26, 8, 6, ART.boil, '#dff4ff');
      break;
    }
    case 'gatling': {
      cel(ctx, ePts(16, 9, 9, 8, 10), C.brass, C.brassS, { seed: 241, smooth: true });
      cel(ctx, [[4, -10], [28, -10], [28, 5], [4, 5]], C.gun, C.gunS, { seed: 242 });
      const ph = ((p.spinPhase || 0) * 14) % 14;
      ctx.save(); ctx.beginPath(); ctx.rect(27, -11, 34, 18); ctx.clip();
      for (let i = -1; i < 4; i++) {
        const y = -10 + ((i * 4.7 + ph) % 14 + 14) % 14;
        ctx.fillStyle = colr(i % 2 ? C.steel : C.steelS); ctx.fillRect(27, y, 32, 3.4);
        ctx.lineWidth = 1.2; ctx.strokeStyle = INK; ctx.strokeRect(27, y, 32, 3.4);
      }
      ctx.restore();
      ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.strokeRect(27, -11, 32, 17);
      cel(ctx, [[57, -12], [62, -12], [62, 7], [57, 7]], C.gold, C.goldS, { seed: 243, lw: 2.4, j: 0.2 });
      circ(ctx, 9, 0, 5.6, C.armour, 3);
      if (mz > 0) star(ctx, 68, -2, 18, 5, 6, ART.boil, '#ffd36a');
      break;
    }
    default: drawBolter(ctx, mz);
  }
}
function smokeStar(ctx, x, y, k) { ctx.save(); ctx.globalAlpha = 0.6; circ(ctx, x, y, 10 + (1 - k) * 8, '#8a8070', 0); ctx.restore(); }

// ---------- melee weapons (hand at origin, blade along +x) ----------
function drawMeleeWeapon(ctx, kind, rev, active) {
  if (kind === 'hammer') {
    cel(ctx, [[-10, -3.5], [56, -3.5], [56, 3.5], [-10, 3.5]], C.wood, C.woodS, { seed: 251, lw: 2.6, j: 0.3 });
    for (const x of [8, 30, 50]) cel(ctx, [[x, -5], [x + 5, -5], [x + 5, 5], [x, 5]], C.steel, C.steelS, { seed: 252 + x, lw: 2, j: 0.2 });
    cel(ctx, [[54, -19], [80, -19], [84, -12], [84, 12], [80, 19], [54, 19]], C.gold, C.goldS, { seed: 256 });
    cel(ctx, [[60, -14], [78, -14], [78, 14], [60, 14]], C.steel, C.steelS, { seed: 257, lw: 2.4 });
    shp(ctx, [[71, -11], [65, 1], [70, 1], [66, 11], [75, -2], [70, -2], [74, -11]], '#7ac8ff', { seed: 258, lw: 1.8, j: 0.3 });
    if (active) for (let i = 0; i < 3; i++) {
      const a = hash(ART.boil * 7 + i) * Math.PI, r = 26;
      line(ctx, [[69, 0], [69 + Math.cos(a) * r * 0.5 + hash(i + ART.boil) * 6, Math.sin(a) * r * 0.5], [69 + Math.cos(a) * r, Math.sin(a) * r]], 2.2, '#bfe8ff', i + ART.boil, 2);
    }
  } else if (kind === 'halberd') {
    cel(ctx, [[-34, -3], [92, -3], [92, 3], [-34, 3]], '#4a3020', '#2a1a10', { seed: 261, lw: 2.6, j: 0.3 });
    cel(ctx, [[86, -5], [94, -5], [94, 5], [86, 5]], C.gold, C.goldS, { seed: 262, lw: 2.2, j: 0.2 });
    cel(ctx, [[76, -3], [96, -3], [100, -24], [88, -30], [78, -20]], C.steel, C.steelS, { seed: 263 });
    shp(ctx, [[80, 3], [86, 3], [80, 13]], C.steel, { seed: 264, lw: 2.2, j: 0.2 });
    cel(ctx, [[94, -4], [118, 0], [94, 4]], '#c9ced6', C.steelS, { seed: 265, lw: 2.6, j: 0.3 });
    circ(ctx, -34, 0, 4, C.gold, 2);
  } else {
    drawChainsword(ctx, rev);
    if (active) for (let i = 0; i < 2; i++) star(ctx, 22 + ((rev * 300 + i * 17) % 34), -9, 4, 1.5, 4, rev * 20 + i, '#ffe27a');
  }
}
const SMEAR_COL = { chainsword: [255, 236, 190], hammer: [190, 228, 255], halberd: [255, 220, 150] };
function drawSmear(ctx, p, bob) {
  const tr = p.trail; if (!tr || tr.length < 2) return;
  const def = MELEE[p.melee || 'chainsword'], [r0, r1] = def.reach, c = SMEAR_COL[p.melee || 'chainsword'];
  ctx.save(); ctx.translate(2, -41 + bob);
  const now = p.anim, life = 0.11;
  const pt = (e, r) => [Math.cos(e.a) * (r + 16 + e.ext), Math.sin(e.a) * (r + 16 + e.ext)];
  for (let i = 1; i < tr.length; i++) {
    const A = tr[i - 1], B = tr[i], age = (now - B.t) / life; if (age >= 1) continue;
    const a = 1 - age;
    const p1 = pt(A, r1), p2 = pt(B, r1), p3 = pt(B, r0), p4 = pt(A, r0);
    ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.lineTo(p3[0], p3[1]); ctx.lineTo(p4[0], p4[1]); ctx.closePath();
    ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${0.75 * a})`; ctx.fill();
  }
  ctx.beginPath(); let first = true;
  for (const e of tr) { if ((now - e.t) / life >= 1) continue; const q = pt(e, r1 + 2); if (first) { ctx.moveTo(q[0], q[1]); first = false; } else ctx.lineTo(q[0], q[1]); }
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(20,14,11,0.75)'; ctx.lineCap = 'round'; ctx.stroke();
  ctx.lineWidth = 2; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  ctx.restore();
}

// ---------- new heretics ----------
function drawBrute(ctx, e) {
  const f = e.face, t = e.t;
  ctx.save(); ctx.translate(e.cx, e.y + e.h); ctx.scale(f, 1);
  ART.flash = e.flash > 0;
  const walk = Math.abs(e.vx) > 20 && e.onGround, ph = t * (e.state === 'charge' ? 18 : 8);
  const fo = walk ? Math.sin(ph) * 8 : 0, bob = walk ? -Math.abs(Math.sin(ph)) * 3 : 0;
  limb(ctx, [[-8, -22], [-10 + fo, -2]], 11, '#2a1c24', e.id + 1);
  limb(ctx, [[8, -22], [10 - fo, -2]], 11, '#2a1c24', e.id + 2);
  shp(ctx, [[-20 + fo, -6], [-2 + fo, -6], [0 + fo, 1], [-22 + fo, 1]], '#1a1216', { lw: 2.5, j: 0.3 });
  shp(ctx, [[0 - fo, -6], [18 - fo, -6], [20 - fo, 1], [-2 - fo, 1]], '#1a1216', { lw: 2.5, j: 0.3 });
  // club arm (behind shield)
  let ca = -0.6;
  if (e.state === 'smashWind') ca = -2.6 + Math.sin(t * 50) * 0.05;
  else if (e.state === 'smash') ca = 1.2;
  else if (e.state === 'recover') ca = 0.9;
  ctx.save(); ctx.translate(-10, -62 + bob); ctx.rotate(ca);
  limb(ctx, [[0, 0], [18, 0]], 11, '#3e2638', e.id + 3);
  cel(ctx, [[16, -4], [44, -5], [44, 5], [16, 4]], C.wood, C.woodS, { seed: e.id + 4, lw: 2.6 });
  cel(ctx, ePts(50, 0, 12, 10, 8), '#5b5560', '#36323a', { seed: e.id + 5, smooth: true });
  for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; shp(ctx, [[50 + Math.cos(a) * 10, Math.sin(a) * 10 - 2], [50 + Math.cos(a) * 18, Math.sin(a) * 18], [50 + Math.cos(a + 0.3) * 10, Math.sin(a + 0.3) * 10]], '#8a8590', { lw: 1.6, j: 0.2 }); }
  ctx.restore();
  cel(ctx, [[-26, -64 + bob], [12, -70 + bob], [26, -48 + bob], [24, -18], [-26, -16], [-32, -40 + bob]], '#45293f', '#26131f', { seed: e.id + 6 });
  line(ctx, [[-26, -24], [24, -26]], 5, colr('#5a3a22'), e.id + 7, 0.3);
  for (let i = 0; i < 3; i++) drawGooseSkull(ctx, -16 + i * 14, -24, 0.3);
  cel(ctx, ePts(-8, -64 + bob, 20, 12, 10, -0.15), C.steel, C.steelS, { seed: e.id + 8, smooth: true });
  limb(ctx, [[4, -64 + bob], [12, -76 + bob], [12, -88 + bob]], 13, C.white, e.id + 9);
  const hx = 16, hy = -94 + bob;
  cel(ctx, ePts(hx, hy, 13, 10, 9), C.white, C.whiteS, { seed: e.id + 10, smooth: true });
  cel(ctx, [[hx - 13, hy - 2], [hx - 10, hy - 12], [hx + 8, hy - 14], [hx + 14, hy - 4]], C.steel, C.steelS, { seed: e.id + 11, lw: 2.6 });
  line(ctx, [[hx + 2, hy - 5], [hx + 11, hy - 5]], 3, INK, e.id + 12, 0.2);
  circ(ctx, hx + 7, hy - 5, 2.4, '#ff3a1a', 0);
  cel(ctx, [[hx + 10, hy - 3], [hx + 27, hy + 1], [hx + 26, hy + 5], [hx + 10, hy + 5]], '#d8451d', '#8e2a10', { seed: e.id + 13, lw: 2.6 });
  // the door-shield
  const down = e.shieldDown > 0 || e.stun > 0;
  ctx.save(); ctx.translate(26, -40 + bob);
  if (down) { ctx.translate(-4, 22); ctx.rotate(0.9); }
  else if (e.state === 'charge') ctx.rotate(-0.1);
  cel(ctx, [[-6, -38], [12, -40], [14, 36], [-6, 38]], '#6e6e78', '#3c3c44', { seed: e.id + 14, lw: 3.5 });
  for (const [rx, ry] of [[0, -32], [8, -32], [0, 30], [8, 30]]) circ(ctx, rx, ry, 2, INK, 0);
  ctx.save(); ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.arc(4, 0, 8, 0.4, TAU - 0.4); ctx.moveTo(-2, 7); ctx.lineTo(10, -8);
  ctx.lineWidth = 3; ctx.strokeStyle = colr('#b0443a'); ctx.stroke(); ctx.restore();
  ctx.restore();
  ART.flash = false;
  ctx.restore();
  if (e.stun > 0) stunStars(ctx, e.cx, e.y - 34, t);
}
function drawCrow(ctx, e) {
  const f = e.face, t = e.t;
  ctx.save(); ctx.translate(e.cx, e.cy); ctx.scale(f, 1);
  ART.flash = e.flash > 0;
  const fl = Math.sin(t * 18);
  ctx.save(); ctx.translate(-4, -6); ctx.rotate(-0.4 + fl * 0.8);
  cel(ctx, [[0, 0], [-14, -22], [-34, -26], [-28, -16], [-38, -12], [-24, -6], [-30, 0], [-10, 4]], '#2a2430', '#141018', { seed: e.id + 1, lw: 2.6 });
  ctx.restore();
  line(ctx, [[-2, 12], [-4, 20]], 2.5, '#d9a030', e.id + 2, 0.2); line(ctx, [[4, 12], [5, 20]], 2.5, '#d9a030', e.id + 3, 0.2);
  cel(ctx, [[-18, 2], [-28, -2], [-26, 6]], '#2a2430', '#141018', { seed: e.id + 4, lw: 2.4 });
  cel(ctx, ePts(0, 2, 16, 11, 10), '#2e2834', '#16121a', { seed: e.id + 5, smooth: true });
  cel(ctx, [[-6, 4], [6, 4], [6, 14], [-6, 14]], '#6b4a2a', '#3e2a16', { seed: e.id + 6, lw: 2.2 });
  circ(ctx, 0, 16, 5, '#1a1410', 2);
  cel(ctx, ePts(12, -8, 9, 8, 9), '#2e2834', '#16121a', { seed: e.id + 7, smooth: true });
  shp(ctx, [[18, -10], [30, -6], [18, -3]], '#e0b030', { seed: e.id + 8, lw: 2.2, j: 0.2 });
  circ(ctx, 14, -10, 4.2, '#ff3a1a', 2);
  ctx.save(); ctx.translate(-4, -6); ctx.rotate(0.3 - fl * 0.8); ctx.scale(1, -1);
  cel(ctx, [[0, 0], [-12, -18], [-30, -22], [-24, -12], [-32, -8], [-14, 2]], '#3a3440', '#1c1820', { seed: e.id + 9, lw: 2.6 });
  ctx.restore();
  ART.flash = false;
  ctx.restore();
  if (e.stun > 0) stunStars(ctx, e.cx, e.y - 12, t);
}
function drawDuck(ctx, e) {
  const f = e.face, t = e.t;
  ctx.save(); ctx.translate(e.cx, e.y + e.h); ctx.scale(f, 1);
  const lit = e.fuse > 0;
  ART.flash = e.flash > 0 || (lit && Math.sin(t * 60) > 0);
  const run = Math.abs(e.vx) > 20, ph = t * 24, l = run ? Math.sin(ph) * 5 : 0;
  line(ctx, [[-3, -6], [-4 + l, 0]], 3, '#f28a22', e.id + 1, 0.2); line(ctx, [[3, -6], [4 - l, 0]], 3, '#f28a22', e.id + 2, 0.2);
  for (let i = 0; i < 3; i++) cel(ctx, [[-16 + i * 5, -26], [-12 + i * 5, -26], [-12 + i * 5, -8], [-16 + i * 5, -8]], '#c42a20', '#7a120c', { seed: e.id + 3 + i, lw: 2, j: 0.3 });
  line(ctx, [[-11, -26], [-14, -32], [-10, -36]], 1.8, INK, e.id + 6, 0.4);
  star(ctx, -10, -37, lit ? 9 : 5, 2, 5, t * 20, lit ? '#ffffff' : '#ffd36a');
  cel(ctx, ePts(0, -13, 13, 10, 10), '#f4d23a', '#c49a1a', { seed: e.id + 7, smooth: true });
  cel(ctx, ePts(8, -25, 8.5, 8, 9), '#f4d23a', '#c49a1a', { seed: e.id + 8, smooth: true });
  line(ctx, [[1, -28], [15, -29]], 4, colr('#c42a20'), e.id + 9, 0.3);
  shp(ctx, [[14, -25], [24, -23], [24, -20], [14, -20]], '#f28a22', { seed: e.id + 10, lw: 2.2, j: 0.2 });
  circ(ctx, 11, -26, 2, INK, 0);
  line(ctx, [[8, -31], [14, -29]], 2.2, INK, e.id + 11, 0.2);
  ART.flash = false;
  ctx.restore();
}

// ---------- minibosses + final boss ----------
function drawAbbess(ctx, b) {
  const sv = [C.robe, C.robeS];
  C.robe = '#221c26'; C.robeS = '#0e0a10';
  ctx.save(); ctx.translate(b.x + b.w / 2, b.y + b.h); ctx.scale(1.8, 1.8);
  const proxy = { face: b.face, t: b.t, flash: b.flash, state: b.pose, vx: b.vx, onGround: b.onGround, id: 77, stun: 0, cx: 0, y: -58, h: 58 };
  drawSwan(ctx, proxy);
  ctx.scale(b.face, 1);
  // second cleaver, held low behind
  ctx.save(); ctx.translate(-8, -36); ctx.rotate(b.pose === 'windup' ? -2.0 : b.pose === 'lunge' ? 1.6 : 1.9);
  limb(ctx, [[0, 0], [12, 0]], 6, '#221c26', 81);
  cel(ctx, [[18, -12], [36, -13], [38, 4], [20, 5]], '#8f8a82', '#5b4f45', { seed: 82, lw: 2.4, j: 0.4 });
  ctx.restore();
  // wimple + crown of thorns
  ctx.beginPath(); ctx.ellipse(1, -45, 17, 9, 0, 0, TAU); ctx.fillStyle = colr('#f2ede0'); ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.restore();
  C.robe = sv[0]; C.robeS = sv[1];
}
function drawWalker(ctx, b) {
  const f = b.face, t = b.t;
  ctx.save(); ctx.translate(b.x + b.w / 2, b.y + b.h); ctx.scale(f, 1);
  ART.flash = b.flash > 0;
  const mv = Math.abs(b.vx) > 10, ph = b.walkPh || 0;
  for (const side of [-1, 1]) {
    const lift = mv ? Math.max(0, Math.sin(ph + (side > 0 ? 0 : Math.PI))) * 18 : 0;
    const fx = side * 46 + (mv ? Math.cos(ph + (side > 0 ? 0 : Math.PI)) * 16 : 0), fy = -lift;
    const hx = side * 36, hy = -118, kx = (hx + fx) / 2 + 26, ky = (hy + fy) / 2;
    limb(ctx, [[hx, hy], [kx, ky], [fx, fy - 10]], 15, side > 0 ? C.rust : C.rustS, 400 + side);
    circ(ctx, kx, ky, 10, C.brass, 3);
    cel(ctx, [[fx - 26, fy], [fx + 30, fy], [fx + 24, fy - 14], [fx - 20, fy - 14]], '#4a4a52', '#2a2a30', { seed: 403 + side, lw: 3 });
  }
  cel(ctx, [[-46, -232], [-30, -232], [-30, -196], [-46, -196]], '#3a3a40', '#222226', { seed: 410, lw: 3 });
  cel(ctx, [[-76, -200], [66, -204], [82, -140], [70, -112], [-70, -108], [-82, -146]], C.rust, C.rustS, { seed: 411, lw: 4.5, j: 1.2 });
  line(ctx, [[-78, -150], [80, -152]], 4, colr(C.brass), 412, 0.6);
  for (let i = 0; i < 6; i++) circ(ctx, -60 + i * 24, -192, 3, INK, 0);
  drawGooseSkull(ctx, -30, -132, 1, '#d9cfa8', '#8a8460');
  // cockpit with the pilot pigeon
  circ(ctx, 18, -172, 24, '#1a1416', 4);
  ctx.save(); ctx.beginPath(); ctx.arc(18, -172, 22, 0, TAU); ctx.clip();
  cel(ctx, ePts(18, -164, 15, 14, 9), C.pig, C.pigS, { seed: 413, smooth: true });
  circ(ctx, 24, -168, 5, '#ff9a3a', 2.4); circ(ctx, 14, -168, 5, '#ff9a3a', 2.4);
  shp(ctx, [[26, -160], [36, -157], [26, -154]], '#3a3436', { lw: 2, j: 0.2 });
  ctx.restore();
  ctx.beginPath(); ctx.arc(18, -172, 24, 0, TAU); ctx.lineWidth = 5; ctx.strokeStyle = colr(C.brass); ctx.stroke();
  // cannon
  let aa = b.aimA || 0; if (f < 0) aa = Math.PI - aa; aa = Math.atan2(Math.sin(aa), Math.cos(aa)); aa = clamp(aa, -0.9, 0.9);
  ctx.save(); ctx.translate(64, -160); ctx.rotate(aa);
  cel(ctx, [[-10, -14], [74, -12], [74, 12], [-10, 14]], C.gun, C.gunS, { seed: 414, lw: 3.5 });
  cel(ctx, [[70, -16], [84, -16], [84, 16], [70, 16]], C.brass, C.brassS, { seed: 415, lw: 3 });
  if (b.muzzle > 0) star(ctx, 96, 0, 30, 10, 8, ART.boil, '#ffd36a');
  ctx.restore();
  // gatling arm
  ctx.save(); ctx.translate(-56, -118); ctx.rotate(aa * 0.7);
  cel(ctx, [[0, -9], [50, -9], [50, 9], [0, 9]], '#4a4a52', '#2a2a30', { seed: 416, lw: 3 });
  for (let i = 0; i < 3; i++) { const y = -6 + (((i * 4) + (b.spin || 0) * 40) % 12); ctx.fillStyle = colr(C.steel); ctx.fillRect(50, y, 26, 3.4); ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.strokeRect(50, y, 26, 3.4); }
  if (b.gmuzzle > 0) star(ctx, 82, 0, 16, 5, 6, ART.boil, '#ffd36a');
  ctx.restore();
  ART.flash = false;
  ctx.restore();
  if (b.state === 'stagger') stunStars(ctx, b.x + b.w / 2, b.y - 20, t);
}
function drawBlackSwan(ctx, b) {
  const f = b.face, t = b.t;
  ctx.save(); ctx.translate(b.x, b.y); ctx.scale(f * 0.85, 0.85);
  ART.flash = b.flash > 0;
  const dive = b.state === 'dive' || b.state === 'diveWind';
  const flap = dive ? 0.9 : Math.sin(t * 5) * 0.55;
  const wing = (side) => {
    ctx.save(); ctx.translate(-10, -30); ctx.scale(1, side); ctx.rotate(side > 0 ? -0.35 - flap : 0.35 + flap * 0.4);
    const pts = [[0, 0], [-40, -60], [-110, -110], [-190, -130], [-160, -100], [-215, -92], [-170, -70], [-220, -52], [-160, -38], [-200, -14], [-130, -10], [-150, 10], [-70, 14]];
    cel(ctx, pts, '#3a2e44', '#150e1a', { seed: side > 0 ? 601 : 602, lw: 4, dx: 4, dy: 6 });
    ctx.strokeStyle = 'rgba(200,110,240,0.8)'; ctx.lineWidth = 2.5;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-30 - i * 18, -10 - i * 8); ctx.lineTo(-140 - i * 16, -60 - i * 14 + 40); ctx.stroke(); }
    ctx.restore();
  };
  wing(-1);
  cel(ctx, [[-70, 10], [-110, 30], [-100, 4]], '#241c26', '#0c080e', { seed: 603, lw: 3.5 });
  cel(ctx, ePts(0, 0, 76, 54, 12), '#40344a', '#18101e', { seed: 604, smooth: true, lw: 5 });
  line(ctx, [[-40, 18], [30, 26]], 3, 'rgba(170,80,200,0.6)', 605, 1);
  const nk = dive ? [[40, -16], [80, -26], [120, -30], [150, -28]] : [[38, -28], [64, -70], [40, -110], [70, -140]];
  limb(ctx, nk, 20, '#40344a', 606);
  const [hx, hy] = nk[3];
  cel(ctx, ePts(hx, hy, 24, 17, 10, dive ? 0 : -0.1), '#40344a', '#18101e', { seed: 607, smooth: true, lw: 4 });
  cel(ctx, [[hx + 18, hy - 6], [hx + 52, hy + 2], [hx + 50, hy + 9], [hx + 18, hy + 8]], '#b3261e', '#6a120c', { seed: 608, lw: 3 });
  circ(ctx, hx + 20, hy - 8, 6, INK, 0);
  circ(ctx, hx + 6, hy - 4, 5, '#ff2a1a', 2.5);
  line(ctx, [[hx - 6, hy - 12], [hx + 12, hy - 7]], 4, INK, 609, 0.3);
  for (let i = 0; i < 5; i++) { const x = hx - 18 + i * 9; shp(ctx, [[x - 4, hy - 13], [x + 4, hy - 13], [x + hash(i) * 2, hy - 30 - (i === 2 ? 10 : 0)]], C.goldS, { seed: 610 + i, lw: 2.4, j: 0.4 }); }
  wing(1);
  ART.flash = false;
  ctx.restore();
  if (b.state === 'stagger') stunStars(ctx, b.x, b.y - 90, t);
}
function drawExit(ctx, x, y, t) {
  const g = ctx.createLinearGradient(0, y - 180, 0, y);
  g.addColorStop(0, '#fff2c0'); g.addColorStop(1, '#d4a73c');
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, x, y - 90, 200 + Math.sin(t * 3) * 10, 'rgba(255,210,120,0.35)'); ctx.restore();
  pathPts(ctx, [[x - 52, y], [x - 52, y - 120], [x, y - 186], [x + 52, y - 120], [x + 52, y]], 1, 0, false, true);
  ctx.fillStyle = g; ctx.fill();
  for (let i = 0; i < 6; i++) { const yy = y - ((t * 60 + i * 34) % 180); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(x - 30 + hash(i) * 30, yy, 3, 3); }
  ctx.lineWidth = 16; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 10; ctx.strokeStyle = '#7d6c56'; ctx.stroke();
  drawHeraldry(ctx, x, y - 206, 0.6, C.gold, C.goldS);
  txt(ctx, 'ONWARD', x, y - 60, 22, '#3a2410', 'center', F_HUD, 0);
}
