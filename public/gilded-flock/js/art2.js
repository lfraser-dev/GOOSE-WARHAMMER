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
    case 'tesla': {
      cel(ctx, [[4, -7], [26, -8], [28, 5], [4, 5]], C.gun, C.gunS, { seed: 341, lw: 2.8 });
      cel(ctx, ePts(36, -2, 11, 11, 10), C.brass, C.brassS, { seed: 342, smooth: true });
      for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + (p.anim || 0) * 3; circ(ctx, 36 + Math.cos(a) * 6, -2 + Math.sin(a) * 6, 1.8, '#bfe8ff', 0); }
      cel(ctx, [[46, -4], [56, -6], [56, 2], [46, 0]], C.steel, C.steelS, { seed: 343, lw: 2.2, j: 0.2 });
      line(ctx, [[47, -12], [52, -8], [49, -4], [55, -1]], 2, '#bfe8ff', 344 + ART.boil, 1.5);
      line(ctx, [[30, -14], [34, -18], [38, -13]], 1.8, '#bfe8ff', 345 + ART.boil, 1.5);
      circ(ctx, 9, 0, 5.6, C.armour, 3);
      if (mz > 0) star(ctx, 60, -2, 22, 6, 7, ART.boil, '#dff4ff');
      break;
    }
    case 'swarm':
      cel(ctx, [[-6, -16], [40, -16], [42, 6], [-6, 6]], '#5a3a5a', '#2e1a2e', { seed: 351 });
      for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { const x = 46, y = -12 + c * 6 + r * 3; ctx.beginPath(); ctx.ellipse(x - r * 2, y, 2.5, 2.5, 0, 0, TAU); ctx.fillStyle = (p.shootCd || 0) <= 0.2 ? '#c42a20' : INK; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = INK; ctx.stroke(); }
      line(ctx, [[0, -16], [38, -16]], 2.4, colr(C.gold), 352, 0.2);
      drawSigil(ctx, 18, -5, 0.6, C.gold, 1.6);
      circ(ctx, 9, 0, 5.6, C.armour, 3);
      if (mz > 0) smokeStar(ctx, -10, -6, mz);
      break;
    case 'saw': {
      cel(ctx, [[2, -8], [36, -8], [36, 6], [2, 6]], C.rust, C.rustS, { seed: 361 });
      ctx.save(); ctx.translate(44, -4); ctx.rotate((p.anim || 0) * ((p.shootCd || 0) > 0.2 ? 0 : 12));
      if ((p.shootCd || 0) <= 0.25) { star(ctx, 0, 0, 13, 9, 12, 0, colr('#c8ccd4')); ctx.lineWidth = 2.2; ctx.strokeStyle = INK; ctx.stroke(); circ(ctx, 0, 0, 3.5, C.gold, 1.6); }
      ctx.restore();
      cel(ctx, [[30, -12], [42, -12], [42, 4], [30, 4]], C.steel, C.steelS, { seed: 362, lw: 2.2, j: 0.2 });
      circ(ctx, 9, 0, 5.6, C.armour, 3);
      break;
    }
    case 'sunburst': {
      cel(ctx, [[-4, -12], [34, -14], [40, -8], [40, 6], [34, 10], [-4, 8]], '#e8dcc0', '#a8946a', { seed: 371 });
      for (const x of [8, 18, 28]) line(ctx, [[x, -13], [x, 9]], 2.6, colr(C.gold), 372 + x, 0.2);
      cel(ctx, [[40, -10], [54, -12], [56, 8], [40, 6]], C.gold, C.goldS, { seed: 373, lw: 2.6 });
      const gl = 4 + Math.sin((p.anim || 0) * 8) * 1.5;
      circ(ctx, 48, -2, gl + 3, '#fff2b0', 2); circ(ctx, 48, -2, gl, '#ffffff', 0);
      circ(ctx, 9, 0, 5.6, C.armour, 3);
      if (mz > 0) star(ctx, 64, -2, 40, 12, 10, ART.boil, '#fff2b0');
      break;
    }
    case 'pistols': {
      const pistol = (dx, dy, dark) => {
        ctx.save(); ctx.translate(dx, dy);
        cel(ctx, [[6, -7], [34, -7], [37, -4], [37, 1], [16, 2], [14, 11], [8, 11], [6, 2]], dark ? C.gunS : C.gun, dark ? '#0e0c0b' : C.gunS, { seed: 281 + dx, j: 0.4, lw: 2.8 });
        cel(ctx, [[37, -6], [46, -6], [46, -1], [37, -1]], C.steel, C.steelS, { seed: 282 + dx, lw: 2.4, j: 0.2 });
        line(ctx, [[8, -7], [34, -7]], 2, colr(C.gold), 283 + dx, 0.2);
        if (mz > 0) star(ctx, 52, -3.5, 16, 5, 6, ART.boil + dx, '#ffe27a');
        ctx.restore();
      };
      pistol(-4, 7, true); pistol(0, 0, false);
      circ(ctx, 9, 0, 5.6, C.armour, 3);
      break;
    }
    case 'mortar':
      cel(ctx, [[-2, -6], [12, -10], [14, 8], [0, 8]], C.wood, C.woodS, { seed: 291, lw: 2.6 });
      cel(ctx, [[10, -15], [42, -17], [46, -12], [46, 8], [42, 12], [10, 10]], C.brass, C.brassS, { seed: 292 });
      for (const x of [18, 28, 38]) circ(ctx, x, -3, 2.6, INK, 0);
      ctx.beginPath(); ctx.ellipse(46, -2, 4, 13, 0, 0, TAU); ctx.fillStyle = INK; ctx.fill();
      line(ctx, [[14, 10], [10, 22], [16, 30]], 2, INK, 293, 0.6); circ(ctx, 16, 31, 3, C.brass, 1.6);
      drawGooseSkull(ctx, 26, -9, 0.4, '#f0e2c0', '#a69c80');
      circ(ctx, 9, 0, 5.6, C.armour, 3);
      if (mz > 0) { star(ctx, 56, -2, 30, 9, 8, ART.boil, '#ffe27a'); smokeStar(ctx, 60, -10, mz); }
      break;
    case 'arbalest': {
      cel(ctx, [[-6, -4], [40, -5], [44, -2], [40, 3], [-6, 4]], C.wood, C.woodS, { seed: 301, lw: 2.8 });
      const drawn = (p.shootCd || 0) <= 0.1;
      ctx.beginPath(); ctx.moveTo(34, -26); ctx.quadraticCurveTo(drawn ? 26 : 30, 0, 34, 26); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = colr(C.steel); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(34, -26); ctx.lineTo(drawn ? 8 : 26, 0); ctx.lineTo(34, 26); ctx.lineWidth = 1.6; ctx.strokeStyle = '#e8dcc0'; ctx.stroke();
      if (drawn) { cel(ctx, [[8, -2], [54, -2], [62, 0], [54, 2], [8, 2]], '#8a8f98', '#4a4f58', { seed: 302, lw: 2.2, j: 0.2 }); shp(ctx, [[8, -2], [2, -6], [4, 0], [2, 6], [8, 2]], C.red, { lw: 1.6, j: 0.2 }); }
      circ(ctx, 9, 0, 5.6, C.armour, 3);
      break;
    }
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
  } else if (kind === 'sabre') {
    cel(ctx, [[-8, -3], [8, -3], [8, 3], [-8, 3]], C.gun, C.gunS, { seed: 381, lw: 2.2, j: 0.2 });
    cel(ctx, [[6, -9], [11, -9], [11, 9], [6, 9]], C.gold, C.goldS, { seed: 382, lw: 2.2, j: 0.2 });
    cel(ctx, [[11, -3], [50, -5], [80, -1], [88, 4], [50, 2], [11, 3]], '#d8e6f4', '#7a90a8', { seed: 383, lw: 2.6, j: 0.3 });
    if (active) for (let i = 0; i < 2; i++) line(ctx, [[20 + i * 30, -6], [30 + i * 30, -12], [40 + i * 30, -5]], 2, '#bfe8ff', 384 + i + ART.boil, 2);
  } else if (kind === 'flail') {
    cel(ctx, [[-10, -3], [20, -3], [20, 3], [-10, 3]], '#3a2418', '#1e120a', { seed: 391, lw: 2.4, j: 0.3 });
    cel(ctx, [[18, -5], [24, -5], [24, 5], [18, 5]], C.gold, C.goldS, { seed: 392, lw: 2, j: 0.2 });
    const sag = active ? 0 : 12;
    ctx.beginPath(); ctx.moveTo(24, 0); ctx.quadraticCurveTo(60, sag, 92, 0);
    ctx.setLineDash([5, 3]); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 2.5; ctx.strokeStyle = colr('#8a8f98'); ctx.stroke(); ctx.setLineDash([]);
    star(ctx, 104, 0, 18, 12, 9, rev * 0.5, colr('#6b6b73')); ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
    cel(ctx, ePts(104, 0, 12, 12, 10), C.brass, C.brassS, { seed: 393, smooth: true, lw: 2.6 });
    drawGooseSkull(ctx, 102, 0, 0.5, '#3a2410', '#3a2410');
  } else if (kind === 'scythe') {
    cel(ctx, [[-34, -3], [100, -3], [100, 3], [-34, 3]], '#2e2024', '#160e10', { seed: 401, lw: 2.6, j: 0.3 });
    for (const x of [-20, 30, 80]) cel(ctx, [[x, -5], [x + 4, -5], [x + 4, 5], [x, 5]], C.bone, C.boneS, { seed: 402 + x, lw: 1.6, j: 0.2 });
    cel(ctx, [[94, -4], [104, -4], [112, -18], [104, -44], [80, -62], [40, -70], [70, -52], [88, -32], [92, -16]], '#8a90a0', '#3e4250', { seed: 405, lw: 3 });
    line(ctx, [[104, -40], [82, -60], [44, -69]], 2.4, colr('#e8ecf2'), 406, 0.3);
    drawSigil(ctx, 98, -10, 0.6, '#c0302a', 1.6);
  } else if (kind === 'talons') {
    cel(ctx, [[-6, -8], [12, -9], [14, 9], [-6, 8]], C.gold, C.goldS, { seed: 311, lw: 2.8 });
    for (let i = 0; i < 3; i++) {
      const y = -6 + i * 6;
      cel(ctx, [[12, y - 2], [30, y - 4 - i], [46, y - 10 + i * 3], [34, y + 1], [12, y + 2]], '#d9dee6', C.steelS, { seed: 312 + i, lw: 2.4, j: 0.3 });
    }
    drawGooseSkull(ctx, 2, 0, 0.35, C.white, C.whiteS);
  } else if (kind === 'greataxe') {
    ctx.scale(0.88, 0.88);
    cel(ctx, [[-20, -3.5], [78, -3.5], [78, 3.5], [-20, 3.5]], '#3a2418', '#1e120a', { seed: 321, lw: 2.8, j: 0.3 });
    for (const x of [-12, 20, 50]) cel(ctx, [[x, -5], [x + 4, -5], [x + 4, 5], [x, 5]], C.gold, C.goldS, { seed: 322 + x, lw: 1.8, j: 0.2 });
    cel(ctx, [[62, -4], [74, -40], [96, -34], [104, -6], [104, 6], [96, 34], [74, 40], [62, 4]], '#6b6e78', '#34363e', { seed: 325, lw: 3.6 });
    line(ctx, [[96, -33], [104, -6], [104, 6], [96, 33]], 3, colr('#e8ecf2'), 326, 0.4);
    shp(ctx, [[78, -12], [86, -16], [88, -6], [82, -2], [88, 4], [80, 14]], '#b0443a', { seed: 327, lw: 1.6, j: 0.3 });
    shp(ctx, [[78, -4], [86, -3], [90, 0], [86, 3], [78, 4]], C.gold, { lw: 2, j: 0.2 });
    if (active) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, 90, 0, 40, 'rgba(255,80,60,0.35)'); ctx.restore(); }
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
const SMEAR_COL = { chainsword: [255, 236, 190], hammer: [190, 228, 255], halberd: [255, 220, 150], talons: [255, 250, 230], greataxe: [255, 170, 150], sabre: [170, 225, 255], flail: [255, 210, 140], scythe: [200, 160, 255] };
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
  for (let i = 0; i < 3; i++) shp(ctx, [[-20 + i * 9, -72 + bob], [-24 + i * 9, -88 + bob - (i === 1 ? 6 : 0)], [-15 + i * 9, -73 + bob]], C.steel, { seed: e.id + 72 + i, lw: 2, j: 0.2 });
  limb(ctx, [[4, -64 + bob], [12, -76 + bob], [12, -88 + bob]], 13, C.white, e.id + 9);
  const hx = 16, hy = -94 + bob;
  cel(ctx, ePts(hx, hy, 13, 10, 9), C.white, C.whiteS, { seed: e.id + 10, smooth: true });
  cel(ctx, [[hx - 13, hy - 2], [hx - 10, hy - 12], [hx + 8, hy - 14], [hx + 14, hy - 4]], C.steel, C.steelS, { seed: e.id + 11, lw: 2.6 });
  line(ctx, [[hx + 2, hy - 5], [hx + 11, hy - 5]], 3, INK, e.id + 12, 0.2);
  cel(ctx, [[hx - 10, hy - 8], [hx - 22, hy - 18], [hx - 30, hy - 34], [hx - 18, hy - 22], [hx - 6, hy - 13]], C.bone, C.boneS, { seed: e.id + 70, lw: 2.4, j: 0.3 });
  cel(ctx, [[hx + 2, hy - 13], [hx + 6, hy - 26], [hx + 2, hy - 40], [hx + 12, hy - 26], [hx + 10, hy - 12]], C.bone, C.boneS, { seed: e.id + 71, lw: 2.4, j: 0.3 });
  circ(ctx, hx + 7, hy - 5, 2.4, '#ff3a1a', 0);
  cel(ctx, [[hx + 10, hy - 3], [hx + 27, hy + 1], [hx + 26, hy + 5], [hx + 10, hy + 5]], '#d8451d', '#8e2a10', { seed: e.id + 13, lw: 2.6 });
  // the door-shield
  const down = e.shieldDown > 0 || e.stun > 0;
  ctx.save(); ctx.translate(26, -40 + bob);
  if (down) { ctx.translate(-4, 22); ctx.rotate(0.9); }
  else if (e.state === 'charge') ctx.rotate(-0.1);
  cel(ctx, [[-6, -38], [12, -40], [14, 36], [-6, 38]], '#6e6e78', '#3c3c44', { seed: e.id + 14, lw: 3.5 });
  for (const [rx, ry] of [[0, -32], [8, -32], [0, 30], [8, 30]]) circ(ctx, rx, ry, 2, INK, 0);
  drawSigil(ctx, 4, 0, 1.3, '#e0583a');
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
  cel(ctx, [[6, -14], [18, -16], [22, -8], [16, -2], [8, -4]], C.bone, C.boneS, { seed: e.id + 80, lw: 2.2, j: 0.3 });
  cel(ctx, [[8, -14], [2, -24], [-4, -26], [4, -18]], C.bone, C.boneS, { seed: e.id + 81, lw: 2, j: 0.2 });
  circ(ctx, 14, -9, 3.4, '#ff3a1a', 1.6);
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
  heretichood(ctx, 7, -24, e.id + 90, C.robe, C.robeS, true, 0.7);
  shp(ctx, [[14, -25], [24, -23], [24, -20], [14, -20]], '#f28a22', { seed: e.id + 10, lw: 2.2, j: 0.2 });
  circ(ctx, 11, -26, 2, INK, 0);
  line(ctx, [[8, -31], [14, -29]], 2.2, INK, e.id + 11, 0.2);
  ART.flash = false;
  ctx.restore();
}

function drawPreacher(ctx, e) {
  const f = e.face, t = e.t, cast = e.state === 'cast';
  ctx.save(); ctx.translate(e.cx, e.y + e.h); ctx.scale(f, 1);
  ART.flash = e.flash > 0;
  const walk = Math.abs(e.vx) > 15, bob = walk ? -Math.abs(Math.sin(t * 9)) * 2 : 0;
  // staff (behind)
  const sa = cast ? -1.9 + Math.sin(t * 30) * 0.05 : -1.45;
  ctx.save(); ctx.translate(10, -40 + bob); ctx.rotate(sa);
  cel(ctx, [[-30, -2.5], [40, -2.5], [40, 2.5], [-30, 2.5]], '#3a2418', '#1e120a', { seed: e.id + 1, lw: 2.4, j: 0.3 });
  ctx.translate(44, 0); ctx.rotate(-sa);
  drawSigil(ctx, 0, 0, 1.1, cast ? '#e080ff' : '#c0302a');
  ctx.restore();
  cel(ctx, [[-14, -52 + bob], [12, -54 + bob], [18, -30], [22, -2], [-22, 0], [-18, -30]], C.robe, C.robeS, { seed: e.id + 2 });
  cel(ctx, [[-3, -52 + bob], [5, -52 + bob], [8, -2], [-6, -2]], '#1e1a22', '#0e0a10', { seed: e.id + 3, lw: 2.2 });
  for (let i = 0; i < 3; i++) drawSigil(ctx, 1, -40 + i * 13 + bob, 0.5, C.gold, 1.6);
  line(ctx, [[-16, -30], [18, -31]], 3, colr(C.gold), e.id + 4, 0.3);
  const np = [[2, -52 + bob], [8, -62 + bob], [4, -72 + bob], [10, -82 + bob]];
  limb(ctx, np, 8, C.white, e.id + 5);
  const hx = np[3][0], hy = np[3][1];
  cel(ctx, ePts(hx, hy, 9.5, 7.5, 9), C.white, C.whiteS, { seed: e.id + 6, smooth: true });
  cel(ctx, [[hx + 8, hy - 4], [hx + 22, hy - 1], [hx + 21, hy + 3], [hx + 8, hy + 3]], '#d8451d', '#8e2a10', { seed: e.id + 7, lw: 2.4, j: 0.3 });
  cel(ctx, [[hx - 10, hy + 2], [hx - 8, hy - 16], [hx - 2, hy - 34], [hx + 6, hy - 16], [hx + 6, hy - 2]], C.robe, C.robeS, { seed: e.id + 8, lw: 2.6, j: 0.3 });
  line(ctx, [[hx - 9, hy - 8], [hx + 6, hy - 8]], 2.4, colr(C.gold), e.id + 9, 0.2);
  for (const m of [-1, 1]) cel(ctx, [[hx - 2 + m * 4, hy - 20], [hx - 2 + m * 14, hy - 30], [hx - 2 + m * 12, hy - 22]], C.bone, C.boneS, { seed: e.id + 10 + m, lw: 2, j: 0.2 });
  circ(ctx, hx + 2, hy - 1, 2.8, cast ? '#e080ff' : '#ff3a1a', 1.4);
  ART.flash = false;
  ctx.restore();
  if (e.stun > 0) stunStars(ctx, e.cx, e.y - 40, t);
}
function drawZealot(ctx, e) {
  const f = e.face, t = e.t;
  ctx.save(); ctx.translate(e.cx, e.y + e.h); ctx.scale(f, 1);
  ART.flash = e.flash > 0;
  const run = Math.abs(e.vx) > 30 && e.onGround, ph = t * 16, fo = run ? Math.sin(ph) * 7 : 0;
  line(ctx, [[-4, -20], [-6 + fo, 0]], 5, '#c8a090', e.id + 1, 0.3); line(ctx, [[4, -20], [6 - fo, 0]], 5, '#c8a090', e.id + 2, 0.3);
  ctx.rotate(run ? 0.15 : e.state === 'leap' ? 0.3 : 0);
  cel(ctx, [[-10, -22], [10, -22], [12, -10], [-12, -8]], '#4a2a20', '#2a1410', { seed: e.id + 3, lw: 2.4 });
  cel(ctx, [[-11, -46], [9, -48], [12, -24], [-10, -22]], '#e8c8b4', '#a88470', { seed: e.id + 4 });
  for (let i = 0; i < 3; i++) line(ctx, [[-8 + i * 5, -44], [-2 + i * 5, -28]], 1.6, colr('#a01c14'), e.id + 5 + i, 0.4);
  const np = [[0, -46], [6, -56], [2, -64], [8, -72]];
  limb(ctx, np, 7, C.white, e.id + 9);
  const hx = np[3][0], hy = np[3][1];
  cel(ctx, ePts(hx, hy, 10, 8.5, 9), '#7a5a3a', '#4a3420', { seed: e.id + 10, smooth: true });
  line(ctx, [[hx - 10, hy + 4], [hx + 8, hy + 4]], 2, INK, e.id + 11, 0.3);
  circ(ctx, hx + 3, hy - 2, 2.6, '#ff3a1a', 1.4);
  cel(ctx, [[hx + 8, hy - 1], [hx + 20, hy + 2], [hx + 8, hy + 5]], '#d8451d', '#8e2a10', { seed: e.id + 12, lw: 2, j: 0.2 });
  const sw = e.state === 'flail' ? (1 - e.st / 0.35) * 5 : t * 9;
  for (const [ax, k] of [[-6, 0], [6, Math.PI]]) {
    const a = sw + k, bx = ax + Math.cos(a) * 22, by = -40 + Math.sin(a) * 22;
    line(ctx, [[ax, -40], [(ax + bx) / 2, (by - 40) / 2 - 4], [bx, by]], 1.8, INK, e.id + 13, 0.4);
    star(ctx, bx, by, 6, 3.5, 6, a, colr('#6b6b73')); circ(ctx, bx, by, 3.5, '#8a8f98', 1.6);
  }
  ART.flash = false;
  ctx.restore();
  if (e.stun > 0) stunStars(ctx, e.cx, e.y - 30, t);
}

function drawBloater(ctx, e) {
  const f = e.face, t = e.t;
  ctx.save(); ctx.translate(e.cx, e.y + e.h); ctx.scale(f, 1);
  ART.flash = e.flash > 0;
  const wob = Math.sin(t * 5) * 2, walk = Math.abs(e.vx) > 10 ? Math.sin(t * 8) * 4 : 0;
  shp(ctx, [[-14 + walk, -4], [-2 + walk, -4], [0 + walk, 1], [-16 + walk, 1]], INK, { lw: 0 });
  shp(ctx, [[2 - walk, -4], [14 - walk, -4], [16 - walk, 1], [0 - walk, 1]], INK, { lw: 0 });
  cel(ctx, ePts(0, -28, 26 + wob, 26 - wob * 0.5, 14), '#8a3a2a', '#4a1a12', { seed: e.id + 1, smooth: true, lw: 3.5 });
  cel(ctx, ePts(6, -20, 15, 14, 10), '#a8b060', '#6a7a30', { seed: e.id + 2, smooth: true, lw: 2.6 });
  for (let i = 0; i < 4; i++) circ(ctx, -14 + i * 7 + hash(i) * 3, -40 + Math.abs(hash(i + 3)) * 20, 2.5 + (i % 2), '#c8d070', 1.2);
  line(ctx, [[-22, -36], [20, -38]], 3, colr('#3a3a40'), e.id + 3, 0.4);
  drawSigil(ctx, -10, -26, 0.7, '#e0583a');
  const np = [[4, -50], [10, -60], [6, -68], [12, -76]];
  limb(ctx, np, 8, '#d8d0b8', e.id + 4);
  const [hx, hy] = np[3];
  cel(ctx, ePts(hx, hy, 9, 7.5, 9), '#d8d0b8', '#9a9478', { seed: e.id + 5, smooth: true });
  cel(ctx, [[hx + 8, hy - 3], [hx + 20, hy], [hx + 8, hy + 4]], '#a06a30', '#6a4018', { seed: e.id + 6, lw: 2.2, j: 0.2 });
  heretichood(ctx, hx, hy, e.id + 7, '#5a4a2a', '#2e2614', false, 0.95);
  circ(ctx, hx + 2, hy - 1, 2.6, '#c8ff5a', 1.4);
  ART.flash = false; ctx.restore();
  if (e.stun > 0) stunStars(ctx, e.cx, e.y - 30, t);
}
function drawMarksman(ctx, e) {
  const f = e.face, t = e.t;
  if (e.state === 'aim') {
    const ox = e.cx + Math.cos(e.aimA) * 40, oy = e.y + 16 + Math.sin(e.aimA) * 40;
    let x = ox, y = oy; for (let d = 0; d < 1100 && !solidPx(x, y); d += 12) { x += Math.cos(e.aimA) * 12; y += Math.sin(e.aimA) * 12; }
    const lock = e.aimT < 0.3, a = lock ? (Math.sin(t * 60) > 0 ? 1 : 0.3) : 0.5;
    ctx.save(); ctx.globalAlpha = a; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(x, y); ctx.lineWidth = lock ? 3 : 1.5; ctx.strokeStyle = '#ff2a1a'; ctx.stroke();
    circ(ctx, x, y, lock ? 6 : 4, '#ff2a1a', 0); ctx.restore();
  }
  ctx.save(); ctx.translate(e.cx, e.y + e.h); ctx.scale(f, 1);
  ART.flash = e.flash > 0;
  shp(ctx, [[-8, -4], [-2, -4], [0, 0], [-10, 0]], '#d98a8a', { lw: 2, j: 0.3 }); shp(ctx, [[2, -4], [8, -4], [10, 0], [0, 0]], '#d98a8a', { lw: 2, j: 0.3 });
  cel(ctx, [[-20, -36], [16, -38], [20, -10], [10, -2], [-14, -2], [-24, -14]], '#2a2a30', '#141418', { seed: e.id + 1 });
  cel(ctx, ePts(0, -22, 17, 15, 10), C.pig, C.pigS, { seed: e.id + 2, smooth: true, lw: 2.6 });
  cel(ctx, [[-22, -38], [6, -42], [12, -22], [-8, -6], [-24, -14]], C.robe, C.robeS, { seed: e.id + 3, lw: 2.6 });
  drawSigil(ctx, -10, -24, 0.6, '#e0583a');
  cel(ctx, ePts(10, -40, 9, 8, 9), C.pig, C.pigS, { seed: e.id + 4, smooth: true });
  heretichood(ctx, 10, -40, e.id + 5, '#2a2a30', '#141418', true, 0.85);
  circ(ctx, 14, -41, 4, '#ff3a1a', 1.8); circ(ctx, 14, -41, 1.6, '#fff', 0);
  shp(ctx, [[18, -40], [26, -37], [18, -35]], '#3a3436', { lw: 2, j: 0.2 });
  ctx.save(); ctx.translate(4, -24);
  let aa = e.aimA || 0; if (f < 0) aa = Math.PI - aa; aa = Math.atan2(Math.sin(aa), Math.cos(aa)); ctx.rotate(clamp(aa, -1.3, 1.3));
  cel(ctx, [[-8, -4], [34, -4], [34, 3], [-8, 4]], C.wood, C.woodS, { seed: e.id + 6, lw: 2.4 });
  cel(ctx, [[30, -2.5], [66, -2.5], [66, 1], [30, 1]], C.steel, C.steelS, { seed: e.id + 7, lw: 2, j: 0.2 });
  cel(ctx, [[14, -10], [30, -10], [30, -5], [14, -5]], C.brass, C.brassS, { seed: e.id + 8, lw: 1.8, j: 0.2 });
  if (e.muzzle > 0) star(ctx, 70, -1, 20, 6, 6, ART.boil, '#ffd36a');
  ctx.restore();
  ART.flash = false; ctx.restore();
  if (e.stun > 0) stunStars(ctx, e.cx, e.y - 20, t);
}
function drawGargoyle(ctx, e) {
  const f = e.face, t = e.t, perch = e.state === 'perch';
  ctx.save(); ctx.translate(e.cx, e.cy); ctx.scale(f, 1);
  ART.flash = e.flash > 0;
  const fl = perch ? 0.2 : Math.sin(t * 22) * 0.8;
  for (const k of [-1, 1]) { ctx.save(); ctx.translate(-6, -8); ctx.scale(1, k); ctx.rotate(perch ? -0.9 : -0.3 + fl * 0.6);
    cel(ctx, [[0, 0], [-14, -22], [-36, -30], [-28, -18], [-40, -12], [-24, -6], [-30, 0], [-10, 4]], '#6a6a72', '#3a3a42', { seed: e.id + (k > 0 ? 1 : 2), lw: 2.6 }); ctx.restore(); }
  cel(ctx, ePts(0, 2, 18, 14, 10), '#7a7a82', '#45454c', { seed: e.id + 3, smooth: true, lw: 3 });
  cel(ctx, ePts(14, -10, 11, 9, 9), '#7a7a82', '#45454c', { seed: e.id + 4, smooth: true });
  cel(ctx, [[20, -12], [34, -8], [20, -4]], '#5a5a62', '#34343a', { seed: e.id + 5, lw: 2.2, j: 0.2 });
  for (const hx of [8, 15]) cel(ctx, [[hx, -17], [hx - 6, -30], [hx + 2, -19]], C.bone, C.boneS, { seed: e.id + 6 + hx, lw: 1.8, j: 0.2 });
  circ(ctx, 16, -11, 2.8, perch ? '#6a2a20' : '#ff3a1a', 1.4);
  if (perch) { line(ctx, [[-10, 6], [-14, 16]], 3, INK, e.id + 9, 0.2); line(ctx, [[8, 6], [12, 16]], 3, INK, e.id + 10, 0.2); }
  ART.flash = false; ctx.restore();
  if (e.stun > 0) stunStars(ctx, e.cx, e.y - 14, t);
}
function drawBearer(ctx, e) {
  const f = e.face, t = e.t;
  ctx.save(); ctx.translate(e.cx, e.y + e.h); ctx.scale(f, 1);
  ART.flash = e.flash > 0;
  // banner pole + flag (behind)
  cel(ctx, [[-14, -140], [-9, -140], [-9, -2], [-14, -2]], '#3a2418', '#1e120a', { seed: e.id + 1, lw: 2.4, j: 0.3 });
  const wv = (k) => Math.sin(t * 4 + k) * 5;
  cel(ctx, [[-10, -134], [-60, -132 + wv(0)], [-64, -80 + wv(1)], [-50, -88 + wv(2)], [-36, -72 + wv(3)], [-22, -84 + wv(2)], [-10, -76]], '#7a1a14', '#3a0806', { seed: e.id + 2, lw: 3 });
  drawSigil(ctx, -36, -108 + wv(1) * 0.5, 1.4, C.gold, 2.6);
  drawGooseSkull(ctx, -14, -148, 0.8, C.bone, C.boneS);
  const walk = Math.abs(e.vx) > 10 ? Math.sin(t * 10) * 5 : 0;
  shp(ctx, [[-8 + walk, -3], [4 + walk, -3], [6 + walk, 1], [-9 + walk, 1]], INK, { lw: 0 });
  shp(ctx, [[0 - walk, -3], [12 - walk, -3], [14 - walk, 1], [-1 - walk, 1]], INK, { lw: 0 });
  cel(ctx, [[-13, -46], [11, -48], [16, -26], [18, -2], [-16, -2], [-16, -26]], C.robe, C.robeS, { seed: e.id + 3 });
  line(ctx, [[-14, -32], [16, -33]], 3, colr(C.gold), e.id + 4, 0.3);
  const np = [[2, -46], [9, -58], [3, -70], [10, -80]];
  limb(ctx, np, 8, C.white, e.id + 5);
  const [hx, hy] = np[3];
  cel(ctx, ePts(hx, hy, 9.5, 7.5, 9), C.white, C.whiteS, { seed: e.id + 6, smooth: true });
  cel(ctx, [[hx + 8, hy - 4], [hx + 22, hy - 1], [hx + 21, hy + 3], [hx + 8, hy + 3]], '#d8451d', '#8e2a10', { seed: e.id + 7, lw: 2.4, j: 0.3 });
  heretichood(ctx, hx, hy, e.id + 8);
  circ(ctx, hx + 2, hy - 1, 2.8, '#ff3a1a', 1.4);
  limb(ctx, [[0, -40], [-10, -46]], 6, C.robe, e.id + 9);
  ART.flash = false; ctx.restore();
  if (e.stun > 0) stunStars(ctx, e.cx, e.y - 40, t);
}

// ---------- minibosses + final boss ----------
function drawAbbess(ctx, b) {
  const sv = [C.robe, C.robeS];
  C.robe = b.fire ? '#7a2010' : '#221c26'; C.robeS = b.fire ? '#3a0a04' : '#0e0a10';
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
  if (b.mk2 && !b._tinted) { b._tinted = true; }
  const svR = [C.rust, C.rustS]; if (b.mk2) { C.rust = '#c8a040'; C.rustS = '#7a5a18'; }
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
  C.rust = svR[0]; C.rustS = svR[1];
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
function drawHeron(ctx, b) {
  const f = b.face, t = b.t;
  ctx.save(); ctx.globalAlpha = (b.alpha === undefined ? 1 : b.alpha) * (b.shade ? 0.62 + Math.sin(t * 7) * 0.12 : 1);
  ctx.translate(b.x + b.w / 2, b.y + b.h); ctx.scale(f * 1.25, 1.25);
  ART.flash = b.flash > 0;
  const ph = b.walkPh || 0, mv = Math.abs(b.vx) > 10;
  for (const side of [-1, 1]) {
    const sw = mv ? Math.sin(ph + (side > 0 ? 0 : Math.PI)) * 14 : 0;
    const hx = side * 8, hy = -104, kx = hx - 14 + sw * 0.4, ky = -56, fx = hx + sw, fy = 0;
    limb(ctx, [[hx, hy], [kx, ky], [fx, fy - 4]], 6, side > 0 ? '#c8b89a' : '#9a8a6e', 500 + side);
    shp(ctx, [[fx - 10, fy - 2], [fx + 16, fy - 3], [fx + 18, fy], [fx - 12, fy + 1]], '#c8b89a', { seed: 502 + side, lw: 2, j: 0.3 });
  }
  // staff + censer (behind body)
  let sa = 0;
  if (b.state === 'sweepWind') sa = -0.7; else if (b.state === 'sweep') sa = 1.25; else if (b.state === 'hex' || b.state === 'pillars' || b.state === 'summon') sa = -0.25 + Math.sin(t * 20) * 0.04;
  ctx.save(); ctx.translate(30, -140); ctx.rotate(sa);
  cel(ctx, [[12, -82], [18, -82], [18, 132], [12, 132]], '#3a2418', '#1e120a', { seed: 510, lw: 2.8, j: 0.3 });
  ctx.save(); ctx.translate(15, -96); ctx.rotate(-sa); drawSigil(ctx, 0, 0, 2.2, '#e080ff', 3); ctx.restore();
  const cs = Math.sin(t * 2.5) * 0.5;
  line(ctx, [[15, -76], [15 + Math.sin(cs) * 30, -76 + Math.cos(cs) * 30]], 1.8, INK, 511, 0.2);
  cel(ctx, ePts(15 + Math.sin(cs) * 36, -76 + Math.cos(cs) * 36, 8, 9, 8), C.brass, C.brassS, { seed: 512, smooth: true, lw: 2.4 });
  ctx.restore();
  // robe
  cel(ctx, [[-36, -178], [26, -182], [44, -140], [42, -100], [30, -78], [20, -92], [8, -74], [-4, -90], [-16, -76], [-26, -92], [-40, -100], [-48, -140]], C.robe, C.robeS, { seed: 520, lw: 4 });
  cel(ctx, [[-6, -178], [8, -178], [12, -94], [-10, -94]], '#1e1a22', '#0e0a10', { seed: 521, lw: 2.6 });
  for (let i = 0; i < 3; i++) drawSigil(ctx, 1, -160 + i * 24, 0.65, C.gold, 1.8);
  line(ctx, [[-34, -130], [34, -132]], 4, colr(C.gold), 522, 0.4);
  for (let i = 0; i < 4; i++) drawGooseSkull(ctx, -24 + i * 15, -126, 0.4, C.bone, C.boneS);
  // neck + head
  const np = [[4, -176], [16, -190], [8, -206], [20, -218]];
  limb(ctx, np, 9, '#d8d0c0', 523);
  const [hx, hy] = np[3];
  cel(ctx, ePts(hx, hy, 12, 9, 9), '#d8d0c0', '#9a9080', { seed: 524, smooth: true });
  cel(ctx, [[hx + 9, hy - 4], [hx + 52, hy + 1], [hx + 9, hy + 5]], '#3a3436', '#1a1618', { seed: 525, lw: 2.6, j: 0.3 });
  line(ctx, [[hx + 10, hy + 0.5], [hx + 48, hy + 1]], 1.4, '#6a6066', 526, 0.2);
  circ(ctx, hx + 3, hy - 2, 3.2, '#ff3a1a', 1.6);
  line(ctx, [[hx - 4, hy - 7], [hx + 8, hy - 4]], 3, INK, 527, 0.2);
  // crown of horns
  cel(ctx, [[hx - 12, hy - 6], [hx + 8, hy - 8], [hx + 8, hy - 12], [hx - 12, hy - 11]], C.goldS, '#4a3410', { seed: 528, lw: 2.2, j: 0.2 });
  for (let i = 0; i < 4; i++) { const x = hx - 10 + i * 6; cel(ctx, [[x - 2.5, hy - 11], [x + 2.5, hy - 11], [x + 1 - i, hy - 26 - (i === 1 || i === 2 ? 6 : 0)]], C.bone, C.boneS, { seed: 529 + i, lw: 1.8, j: 0.2 }); }
  ART.flash = false;
  ctx.restore();
  if (b.state === 'stagger') stunStars(ctx, b.cx, b.y - 20, t);
}

function drawWarlord(ctx, b) {
  const pose = { smashWind: 'smashWind', recover: 'recover', charge: 'charge', chargeWind: 'chargeWind' }[b.state] || 'chase';
  const proxy = { cx: 0, x: -22, y: -76, w: 44, h: 76, face: b.face, t: b.t, flash: b.flash, state: pose, vx: b.state === 'idle' || b.state === 'charge' ? b.vx : 0, onGround: b.onGround, id: 88, shieldDown: b.state === 'dazed' ? 1 : 0, stun: b.state === 'dazed' ? 1 : 0 };
  Object.defineProperty(proxy, 'cx', { value: 0 });
  ctx.save(); ctx.translate(b.x + b.w / 2, b.y + b.h); ctx.scale(1.8, 1.8);
  drawBrute(ctx, proxy);
  ctx.scale(b.face, 1);
  for (let i = 0; i < 5; i++) shp(ctx, [[4 + i * 5, -104], [6 + i * 5, -118 - (i === 2 ? 6 : 0)], [8 + i * 5, -104]], C.gold, { seed: 890 + i, lw: 1.8, j: 0.2 });
  ctx.restore();
}
function drawOrgan(ctx, b) {
  const t = b.t, X = b.x, Y = b.y;
  ART.flash = b.flash > 0;
  cel(ctx, [[X - 10, Y + 440], [X + 370, Y + 440], [X + 380, Y + 300], [X - 20, Y + 300]], '#3a2418', '#1e120a', { seed: 900, lw: 4 });
  for (let i = 0; i < 9; i++) {
    const pp = b.pipe(i), h = 300 - Math.abs(i - 4) * 28, g = b.pipeGlow[i];
    cel(ctx, [[pp.x - 14, pp.y], [pp.x + 14, pp.y], [pp.x + 14, pp.y + h], [pp.x - 14, pp.y + h]], g > 0.1 ? '#ffe9a0' : C.brass, C.brassS, { seed: 901 + i, lw: 3 });
    cel(ctx, [[pp.x - 10, pp.y + h * 0.55], [pp.x + 10, pp.y + h * 0.55], [pp.x + 6, pp.y + h * 0.55 + 18], [pp.x - 6, pp.y + h * 0.55 + 18]], '#1a0a10', '#0a0408', { seed: 911 + i, lw: 2 });
    ctx.beginPath(); ctx.ellipse(pp.x, pp.y, 14, 5, 0, 0, TAU); ctx.fillStyle = g > 0.1 ? '#e080ff' : INK; ctx.fill();
    if (g > 0.1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, pp.x, pp.y, 50 * g, 'rgba(220,120,255,0.8)'); ctx.restore(); }
  }
  // the face
  const fx = X + 180, fy = Y + 225, mo = b.state === 'chord' || b.state === 'notes' ? 0.8 : 0.2;
  cel(ctx, [[fx - 70, fy - 70], [fx + 70, fy - 70], [fx + 80, fy + 20], [fx + 40, fy + 80], [fx - 40, fy + 80], [fx - 80, fy + 20]], C.bone, C.boneS, { seed: 920, lw: 4 });
  for (const ex of [-30, 30]) { circ(ctx, fx + ex, fy - 20, 18, INK, 0); circ(ctx, fx + ex, fy - 20, 7 + Math.sin(t * 4) * 1.5, '#e080ff', 0); }
  cel(ctx, [[fx - 34, fy + 20], [fx + 34, fy + 20], [fx + 24, fy + 30 + mo * 30], [fx - 24, fy + 30 + mo * 30]], '#2a0a20', '#14040e', { seed: 921, lw: 3 });
  for (let i = 0; i < 5; i++) shp(ctx, [[fx - 26 + i * 13, fy + 20], [fx - 20 + i * 13, fy + 20], [fx - 23 + i * 13, fy + 30]], '#f2e7c2', { seed: 922 + i, lw: 1.6, j: 0.2 });
  drawSigil(ctx, fx, Y + 20, 2.4, '#e0583a', 3.5);
  for (let i = 0; i < 12; i++) { const kx = X + 10 + i * 29; cel(ctx, [[kx, Y + 318], [kx + 26, Y + 318], [kx + 26, Y + 340], [kx, Y + 340]], i % 2 ? '#f2e7c2' : '#1a1416', '#7a7060', { seed: 930 + i, lw: 2, j: 0.2 }); }
  ART.flash = false;
  if (b.state === 'stagger') stunStars(ctx, fx, Y + 120, t);
}
function drawGodGander(ctx, b) {
  const t = b.t;
  ART.flash = b.flash > 0;
  // hands
  for (const h of b.hands) {
    ctx.save(); ctx.translate(h.x, h.y); ctx.scale(h.s, 1);
    const fist = h.state === 'slamDown' || h.state === 'rest';
    for (let i = 0; i < 4; i++) { const a = -0.9 + i * 0.35 + (fist ? 0.6 : 0); ctx.save(); ctx.rotate(a); cel(ctx, [[0, -10], [70, -16], [96, -4], [70, 10], [0, 10]], C.gold, C.goldS, { seed: 950 + i, lw: 3.5 }); ctx.restore(); }
    cel(ctx, ePts(0, 0, 44, 38, 12), C.gold, C.goldS, { seed: 955, smooth: true, lw: 4 });
    line(ctx, [[-20, -14], [6, 4], [-6, 22]], 3, '#c070ff', 956, 1);
    ctx.restore();
  }
  // broken halo
  ctx.save(); ctx.translate(b.x, b.y - 110); ctx.rotate(Math.sin(t * 0.5) * 0.1);
  ctx.beginPath(); ctx.ellipse(0, 0, 160, 50, 0, 0.3, Math.PI - 0.2); ctx.lineWidth = 18; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 11; ctx.strokeStyle = colr(C.gold); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, 0, 160, 50, 0, Math.PI + 0.4, TAU - 0.5); ctx.lineWidth = 18; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 11; ctx.strokeStyle = colr(C.gold); ctx.stroke();
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU + t * 0.3; shp(ctx, [[Math.cos(a) * 150, Math.sin(a) * 46], [Math.cos(a) * 190, Math.sin(a) * 60], [Math.cos(a + 0.08) * 150, Math.sin(a + 0.08) * 46]], C.gold, { seed: 960 + i, lw: 2, j: 0.3 }); }
  ctx.restore();
  // the head
  ctx.save(); ctx.translate(b.x, b.y); ctx.scale(6.2, 6.2);
  drawGooseHead(ctx, -10, 0, b.beam && b.beam.fired, true);
  ctx.restore();
  ctx.save(); ctx.translate(b.x, b.y);
  for (const [x0, y0, x1, y1] of [[-60, -40, -20, 10], [-10, -50, 10, -10], [30, 20, 60, 50]]) line(ctx, [[x0, y0], [(x0 + x1) / 2 + 8, (y0 + y1) / 2], [x1, y1]], 4, '#c070ff', x0, 1.5);
  circ(ctx, 2, -15, 24, INK, 0); circ(ctx, 2, -15, 10 + Math.sin(t * 5) * 2, b.beam ? '#ffffff' : '#c070ff', 0);
  ctx.restore();
  ART.flash = false;
  if (b.state === 'stagger') stunStars(ctx, b.x, b.y - 170, t);
}
