'use strict';
// Main loop, camera, rendering, HUD and screens.
const VW = 1280, VH = 720, STEP = 1 / 120;
const Game = { state: 'title', t: 0, deadT: 0, winT: 0, endT: 0 };
let canvas, ctx, S = 1, OX = 0, OY = 0, DPR = 1;
const embers = Array.from({ length: 60 }, () => ({ x: rand(VW), y: rand(VH), s: rand(1, 2.6), v: rand(20, 60), ph: rand(TAU), z: rand(0.3, 1.2) }));

function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(innerWidth * DPR); canvas.height = Math.floor(innerHeight * DPR);
  S = Math.min(canvas.width / VW, canvas.height / VH);
  OX = (canvas.width - VW * S) / 2; OY = (canvas.height - VH * S) / 2;
}
const toLogical = (cx, cy) => ({ x: (cx * DPR - OX) / S, y: (cy * DPR - OY) / S });

function newGame() {
  buildLevel(); EID = 0;
  Object.assign(G, { enemies: [], shots: [], eshots: [], parts: [], decals: [], pickups: [], shrines: [], signs: [], braziers: [], texts: [], fx: [], arenas: [], boss: null,
    camLock: null, shakeAmt: 0, freeze: 0, slow: 1, flash: 0, combo: 0, comboT: 0, bannerObj: null, time: 0, winT: 0 });
  G.stats = { kills: 0, deaths: 0, time: 0, score: 0, bestCombo: 0 };
  for (const e of World.ents) {
    const px = (e.x + 0.5) * TS, py = (e.y + 1) * TS;
    switch (e.type) {
      case 'player': G.player = new Player(px, py); G.checkpoint = { x: px, y: py }; break;
      case 'sign': G.signs.push({ x: px, y: py, text: e.text, a: 0 }); break;
      case 'brazier': G.braziers.push({ x: px, y: py }); break;
      case 'shrine': G.shrines.push(new Shrine(px, py)); break;
      case 'bread': case 'zeal': { const pk = new Pickup(px, py - 24, e.type); pk.vy = 0; pk.vx = 0; G.pickups.push(pk); break; }
      case 'barrel': World.g[e.y][e.x] = 'B'; World.props.set(e.x + ',' + e.y, { tx: e.x, ty: e.y, kind: 'B', hp: 2, py: 0, vy: 0, flash: 0 }); break;
      default: spawnEnemy(e.type, px, py);
    }
  }
  G.arenas = World.arenas.map((a) => new Arena(a));
  G.bossArena = Object.assign({}, World.boss, { state: 'idle' });
  Music.boss = false;
  G.cam.x = G.player.cx - 520; G.cam.y = World.H * TS - VH;
  Game.deadT = 0;
}
G.onKill = function (e, src) {
  G.stats.kills++;
  G.combo = G.comboT > 0 ? G.combo + 1 : 1; G.comboT = 3;
  G.stats.bestCombo = Math.max(G.stats.bestCombo, G.combo);
  G.stats.score += e.score * Math.min(G.combo, 10);
  G.player.zeal = Math.min(1, G.player.zeal + 0.12);
  const w = { spikes: 'IMPALED!', sludge: 'DISSOLVED!', boom: 'KABOOM!', honk: 'HONKED TO DEATH!', reflect: 'RETURN TO SENDER!', dash: 'BODIED!' }[src] || pick(KILL_WORDS);
  const big = G.combo >= 5;
  G.text(e.cx, e.y - 10, w, big ? '#ffd36a' : '#ff5a3a', big ? 36 : 28, { font: F_TITLE });
  G.addShake(4);
};
G.onBossDead = function () { G.winT = 4; G.bossArena.state = 'won'; Music.boss = false; setGates(G.bossArena.gates, false); };

function respawn() {
  for (const a of G.arenas) a.reset();
  const B = G.bossArena;
  if (B.state === 'active') {
    B.state = 'idle'; setGates(B.gates, false); G.boss = null; G.camLock = null; Music.boss = false;
    G.enemies = G.enemies.filter((e) => e.cx < B.x0 * TS);
  }
  G.eshots = []; G.shots = [];
  const c = G.checkpoint, z = G.player.zeal;
  G.player.spawn(c.x, c.y); G.player.zeal = z;
  G.slow = 1; G.freeze = 0; Game.state = 'play'; Game.deadT = 0;
  G.cam.x = G.player.cx - 600;
  smoke(G.player.cx, G.player.cy, 10, 20, 'rgba(255,220,150,');
  Sfx.bell();
}

// ---------- update ----------
function update(dt) {
  Game.t += dt;
  if (Input.hit('mute')) Sfx.toggleMute();
  switch (Game.state) {
    case 'title':
      G.time += dt; G.cam.x = 60 + Math.sin(Game.t * 0.1) * 40;
      updateParts(dt);
      if (Input.anyHit) { Sfx.init(); newGame(); Game.state = 'play'; G.banner('THE NARTHEX', 'Thy penance begins'); }
      break;
    case 'play': updatePlay(dt); break;
    case 'pause': if (Input.hit('pause') || Input.hit('confirm')) Game.state = 'play'; break;
    case 'dead':
      Game.endT += dt; G.time += dt; updateParts(dt);
      if (Game.endT > 0.6 && (Input.hit('confirm') || Input.mLHit || Input.hit('jump'))) respawn();
      break;
    case 'victory':
      Game.endT += dt; G.time += dt; updateParts(dt); updateFx(dt);
      if (Math.random() < 0.15) for (let i = 0; i < 2; i++) feathers(G.cam.x + rand(VW), G.cam.y - 20, 1, '#ffe7a0');
      if (Game.endT > 2 && (Input.hit('confirm') || Input.mLHit)) { Game.state = 'title'; Music.boss = false; }
      break;
  }
}
function updatePlay(dt) {
  const p = G.player;
  if (Input.hit('pause')) { Game.state = 'pause'; return; }
  G.time += dt;
  if (G.bossArena.state !== 'won') G.stats.time += dt;
  G.flash = Math.max(0, G.flash - dt * 1.5);
  if (G.freeze > 0) { G.freeze -= dt; return; }
  const realDt = dt;
  G.slow = approach(G.slow, 1, dt * 0.7); dt *= G.slow;
  if (!p.dead) p.update(dt);
  else { Game.deadT += realDt; if (Game.deadT > 1.6) { Game.state = 'dead'; Game.endT = 0; } }
  const camMid = G.cam.x + VW / 2;
  for (const e of G.enemies) if (Math.abs(e.cx - camMid) < 1500 || e.aggro) e.update(dt);
  G.enemies = G.enemies.filter((e) => !e.dead);
  if (G.boss) G.boss.update(dt);
  for (const s of G.shots) s.update(dt);
  G.shots = G.shots.filter((s) => !s.dead);
  for (const s of G.eshots) s.update(dt);
  G.eshots = G.eshots.filter((s) => !s.dead);
  updateParts(dt); updateProps(dt);
  for (const pk of G.pickups) pk.update(dt);
  G.pickups = G.pickups.filter((pk) => !pk.dead);
  for (const s of G.shrines) s.update();
  for (const a of G.arenas) a.update(dt);
  const B = G.bossArena;
  if (B.state === 'idle' && !p.dead && p.cx > B.trigger * TS) {
    B.state = 'active'; setGates(B.gates, true); Sfx.gate(); G.addShake(8);
    G.camLock = { x0: B.x0 * TS, x1: (B.x1 + 1) * TS };
    G.boss = new Boss(B); Music.boss = true;
    G.banner('MOR’KRUMB, THE LEAVENED ONE', 'Daemon-Crust of the Ninefold Bakery', 3.8);
  }
  if (G.boss && G.boss.dead && G.boss.deathT > 6) G.boss = null;
  G.comboT -= dt; if (G.comboT <= 0) G.combo = 0;
  for (const s of G.signs) s.a = approach(s.a, !p.dead && Math.abs(p.cx - s.x) < 120 && Math.abs(p.y + p.h - s.y) < 120 ? 1 : 0, dt * 5);
  for (const b of G.braziers) if (Math.abs(b.x - camMid) < 800 && Math.random() < 0.7) P({ kind: 'fire', x: b.x + rand(-9, 9), y: b.y - 40, vx: rand(-20, 20), vy: rand(-140, -60), life: rand(0.3, 0.6), size: rand(8, 14), drag: 1, add: true });
  updateFx(dt);
  updateCam(dt);
  const fighting = G.enemies.some((e) => e.aggro && Math.abs(e.cx - p.cx) < 900) || G.arenas.some((a) => a.state === 'active');
  Music.target = fighting ? 1 : 0;
  if (G.winT > 0) { G.winT -= dt; if (G.winT <= 0) { Game.state = 'victory'; Game.endT = 0; Sfx.sting(); } }
}
function updateFx(dt) {
  for (const t of G.texts) { t.t += dt; t.y += t.vy * dt; t.vy *= Math.exp(-dt * 2); }
  G.texts = G.texts.filter((t) => t.t < t.max);
  for (const f of G.fx) f.t += dt;
  G.fx = G.fx.filter((f) => f.t < f.max);
  if (G.bannerObj) { G.bannerObj.t += dt; if (G.bannerObj.t > G.bannerObj.max) G.bannerObj = null; }
}
function updateCam(dt) {
  const p = G.player, c = G.cam;
  let lx = p.face * 110;
  if (Input.mouseActive) lx = clamp((Input.mx - VW / 2) * 0.28, -170, 170);
  const tx = p.cx + lx - VW / 2, ty = G.boss && !G.boss.dead ? 250 : p.cy - 430;
  c.x = lerp(c.x, tx, 1 - Math.exp(-dt * 5));
  c.y = lerp(c.y, ty, 1 - Math.exp(-dt * 4));
  let minX = 0, maxX = World.W * TS - VW;
  if (G.camLock) {
    minX = Math.max(minX, G.camLock.x0); maxX = Math.min(maxX, G.camLock.x1 - VW);
    if (maxX < minX) minX = maxX = (G.camLock.x0 + G.camLock.x1) / 2 - VW / 2;
  }
  c.x = clamp(c.x, minX, maxX); c.y = clamp(c.y, 0, World.H * TS - VH);
  G.shakeAmt = Math.max(0, G.shakeAmt - dt * 40);
}

// ---------- rendering ----------
function render(rdt) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(S, 0, 0, S, OX, OY);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, VW, VH); ctx.clip();
  ART.boil = Math.floor(G.time * 9);
  const cx = G.cam.x, cy = G.cam.y;
  drawBackground(cx, cy);
  const sk = G.shakeAmt, sx = hash(Math.floor(G.time * 60)) * sk, sy = hash(Math.floor(G.time * 60) + 999) * sk;
  ctx.save(); ctx.translate(-Math.round(cx) + sx, -Math.round(cy) + sy);
  drawWorld();
  ctx.restore();
  drawForeground(cx);
  postFx();
  if (Game.state === 'title') drawTitle();
  else {
    drawHUD();
    if (Game.state === 'pause') drawPause();
    if (Game.state === 'dead') drawDead();
    if (Game.state === 'victory') drawVictory();
  }
  ctx.restore();
}
function drawLayer(img, fx, fy, yo, cx, cy) {
  const w = img.width;
  let x = -((cx * fx) % w); if (x > 0) x -= w;
  const y = yo - (cy - 336) * fy;
  for (let xx = x; xx < VW; xx += w) ctx.drawImage(img, Math.round(xx), Math.round(y));
}
function drawBackground(cx, cy) {
  ctx.drawImage(BG.sky, Math.round(-clamp(cx * 0.025, 0, 300)), Math.round(-120 - (cy - 336) * 0.03));
  drawLayer(BG.spires, 0.1, 0.08, -244, cx, cy);
  ctx.fillStyle = 'rgba(120,64,30,0.22)'; ctx.fillRect(0, 0, VW, VH);
  drawLayer(BG.cath, 0.3, 0.2, -204, cx, cy);
  const g = ctx.createLinearGradient(0, 300, 0, VH);
  g.addColorStop(0, 'rgba(60,30,20,0)'); g.addColorStop(1, 'rgba(70,40,25,0.55)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
  drawLayer(BG.near, 0.55, 0.4, -40, cx, cy);
}
function drawForeground(cx) {
  const step = 2300, p = G.player;
  for (let i = 0; i < 6; i++) {
    const x = i * step + 2600 - cx * 1.3;
    if (x < -120 || x > VW + 120) continue;
    const near = p && Math.abs(x - (p.cx - cx)) < 90 ? 0.45 : 0.92;
    ctx.fillStyle = `rgba(8,5,5,${near})`;
    ctx.fillRect(x - 34, 0, 68, VH);
    ctx.fillRect(x - 46, VH - 70, 92, 70); ctx.fillRect(x - 46, 40, 92, 26);
    ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 6;
    for (let y = 66; y < 300; y += 16) { ctx.beginPath(); ctx.ellipse(x + 52, y, (y / 16) % 2 ? 3 : 6, 8, 0, 0, TAU); ctx.stroke(); }
  }
}
function visRange() {
  const cx = G.cam.x, cy = G.cam.y;
  return { tx0: Math.max(0, Math.floor(cx / TS) - 1), tx1: Math.min(World.W - 1, Math.floor((cx + VW) / TS) + 1), ty0: Math.max(0, Math.floor(cy / TS) - 1), ty1: Math.min(World.H - 1, Math.floor((cy + VH) / TS) + 1) };
}
function drawWorld() {
  const t = G.time, V = visRange();
  for (const b of G.braziers) if (b.x > G.cam.x - 60 && b.x < G.cam.x + VW + 60) drawBrazier(ctx, b.x, b.y);
  for (const s of G.shrines) if (Math.abs(s.x - G.cam.x - VW / 2) < 800) drawShrine(ctx, s, t);
  for (const s of G.signs) if (Math.abs(s.x - G.cam.x - VW / 2) < 800) drawSign(ctx, s);
  const i0 = Math.floor(G.cam.x / CHW), i1 = Math.floor((G.cam.x + VW) / CHW);
  for (let i = i0; i <= i1; i++) ctx.drawImage(getChunk(i), i * CHW, 0);
  // toxic promethium
  for (let ty = V.ty0; ty <= V.ty1; ty++) for (let tx = V.tx0; tx <= V.tx1; tx++) {
    if (tileAt(tx, ty) !== '~') continue;
    const X = tx * TS, Y = ty * TS, surf = tileAt(tx, ty - 1) !== '~';
    ctx.fillStyle = '#3f6a16'; ctx.fillRect(X, Y + (surf ? 10 : 0), TS + 0.5, TS - (surf ? 10 : 0) + 0.5);
    if (surf) {
      ctx.beginPath(); ctx.moveTo(X, Y + 48);
      for (let k = 0; k <= 8; k++) { const xx = X + k * 6; ctx.lineTo(xx, Y + 9 + Math.sin(xx * 0.06 + t * 3) * 3); }
      ctx.lineTo(X + TS, Y + 48); ctx.closePath(); ctx.fillStyle = '#5c9a22'; ctx.fill();
      ctx.beginPath();
      for (let k = 0; k <= 8; k++) { const xx = X + k * 6; ctx[k ? 'lineTo' : 'moveTo'](xx, Y + 9 + Math.sin(xx * 0.06 + t * 3) * 3); }
      ctx.lineWidth = 3.5; ctx.strokeStyle = '#a6e850'; ctx.stroke();
      if (Math.random() < 0.02) P({ kind: 'smoke', x: X + rand(TS), y: Y + 10, vx: 0, vy: -30, life: 0.8, size: 6, col: 'rgba(150,220,70,' });
    }
  }
  ctx.fillStyle = 'rgba(0,0,0,0)';
  for (const d of G.decals) { ctx.beginPath(); d.pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.fillStyle = d.col; ctx.fill(); }
  for (const pr of World.props.values()) {
    const X = pr.tx * TS, Y = pr.ty * TS + pr.py;
    if (X < G.cam.x - TS || X > G.cam.x + VW) continue;
    if (pr.kind === 'C') drawCrate(ctx, X, Y, pr.hp, pr.flash); else drawBarrel(ctx, X, Y, pr.flash, t);
  }
  for (let ty = V.ty0; ty <= V.ty1; ty++) for (let tx = V.tx0; tx <= V.tx1; tx++) if (tileAt(tx, ty) === 'G') drawGateTile(ctx, tx * TS, ty * TS, tileAt(tx, ty + 1) !== 'G');
  for (const pk of G.pickups) drawPickup(ctx, pk, t);
  for (const e of G.enemies) {
    if (e.cx < G.cam.x - 100 || e.cx > G.cam.x + VW + 100) continue;
    if (e.spawnT > 0) continue;
    if (e.type === 'swan') drawSwan(ctx, e); else if (e.type === 'pigeon') drawPigeon(ctx, e); else if (e.type === 'rat') drawRat(ctx, e); else drawServo(ctx, e);
    if (e.bark && e.barkT > 0) drawBark(e);
  }
  if (G.boss && !G.boss.dead) drawBoss(ctx, G.boss);
  const p = G.player;
  if (!p.dead && Game.state !== 'title') {
    const blink = p.iframes > 0 && p.iframes < 1.0 && p.dashT <= 0 && Math.floor(p.iframes * 16) % 2 === 0;
    if (!blink) drawGoose(ctx, p, p.cx, p.y + p.h);
  }
  for (const s of G.shots) {
    const tx0 = s.x - s.vx * 0.022, ty0 = s.y - s.vy * 0.022;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(tx0, ty0); ctx.lineTo(s.x, s.y); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
    ctx.lineWidth = 6; ctx.strokeStyle = '#ffc23a'; ctx.stroke(); ctx.lineWidth = 2; ctx.strokeStyle = '#fff8d0'; ctx.stroke();
  }
  for (const s of G.eshots) drawEShot(s, t);
  for (const q of G.parts) {
    if (q.add || q.kind === 'light' || q.kind === 'fire' || q.kind === 'spark') continue;
    const k = q.life / q.max;
    if (q.kind === 'blood') { ctx.beginPath(); ctx.arc(q.x, q.y, q.size, 0, TAU); ctx.fillStyle = q.col; ctx.fill(); }
    else if (q.kind === 'gib') drawGib(ctx, q);
    else if (q.kind === 'smoke') { ctx.beginPath(); ctx.arc(q.x, q.y, q.size * (1.8 - k * 0.8), 0, TAU); ctx.fillStyle = q.col + (0.5 * k).toFixed(3) + ')'; ctx.fill(); }
    else if (q.kind === 'ring') { ctx.beginPath(); ctx.arc(q.x, q.y, Math.max(0.1, q.size * (1 - k * 0.7)), 0, TAU); ctx.lineWidth = 8 * k; ctx.strokeStyle = q.col; ctx.stroke(); }
    else if (q.kind === 'ghost') { ctx.save(); ctx.globalAlpha = 0.55 * k * k; const s = Object.assign({}, p, { hurtFlash: 1, ghostCol: q.snap.n % 2 ? '#ffd36a' : '#fff1c4', aim: q.snap.aim, face: q.face, x: 0, sqx: 1.3 + (1 - k) * 0.3, sqy: 0.82, dashT: 1, muzzle: 0 }); drawGoose(ctx, s, q.x, q.y); ctx.restore(); }
  }
  drawFx(t);
  // light pass
  ctx.globalCompositeOperation = 'lighter';
  for (const b of G.braziers) if (Math.abs(b.x - G.cam.x - VW / 2) < 800) glow(ctx, b.x, b.y - 46, 170 + Math.sin(t * 13 + b.x) * 10, 'rgba(255,130,40,0.42)');
  for (const s of G.shrines) if (s.lit) glow(ctx, s.x, s.y - 50, 140 + Math.sin(t * 3) * 10, 'rgba(255,210,110,0.45)');
  for (const pk of G.pickups) glow(ctx, pk.x, pk.y - 6, 60, 'rgba(255,210,110,0.5)');
  for (const s of G.shots) glow(ctx, s.x, s.y, 46, 'rgba(255,190,80,0.7)');
  for (const s of G.eshots) {
    if (s.kind === 'wave' || (s.kind === 'rock' && s.warn > 0)) continue;
    glow(ctx, s.x, s.y, s.kind === 'orb' ? 60 : 34, s.owner === 'p' ? 'rgba(120,220,255,0.7)' : s.kind === 'orb' ? 'rgba(220,80,255,0.6)' : 'rgba(255,140,50,0.6)');
  }
  for (const e of G.enemies) if (e.spawnT <= 0 && Math.abs(e.cx - G.cam.x - VW / 2) < 760) {
    if (e.type === 'servo') { glow(ctx, e.cx, e.cy + 18, 40, 'rgba(120,200,255,0.35)'); glow(ctx, e.cx + e.face * 3, e.cy - 3, e.state === 'windup' ? 34 : 18, 'rgba(255,40,20,0.8)'); }
    else if (e.type === 'swan') glow(ctx, e.cx, e.y - 22, 16, 'rgba(255,50,20,0.5)');
    else if (e.type === 'rat') glow(ctx, e.cx + e.face * 14, e.y + 6, 12, 'rgba(255,40,20,0.6)');
  }
  if (G.boss && !G.boss.dead) {
    const b = G.boss;
    glow(ctx, b.x, b.y, 300, `rgba(190,60,220,${0.16 + b.phase * 0.07})`);
    glow(ctx, b.x, b.y + 22, 70 + b.mouth * 60, 'rgba(255,90,230,0.5)');
  }
  if (!p.dead && p.rage > 0) glow(ctx, p.cx, p.cy - 10, 110, `rgba(255,200,80,${0.3 + Math.sin(t * 10) * 0.1})`);
  for (let ty = V.ty0; ty <= V.ty1; ty++) for (let tx = V.tx0; tx <= V.tx1; tx += 2) if (tileAt(tx, ty) === '~' && tileAt(tx, ty - 1) !== '~') glow(ctx, tx * TS + TS, ty * TS + 12, 80, 'rgba(120,220,40,0.22)');
  for (const q of G.parts) {
    const k = q.life / q.max;
    if (q.kind === 'light') glow(ctx, q.x, q.y, q.size, q.col, k);
    else if (q.kind === 'fire') { const r = q.size * (0.4 + k); glow(ctx, q.x, q.y, r * 1.6, `rgba(255,${(120 + k * 100) | 0},40,${0.75 * k})`); }
    else if (q.kind === 'streak') { const k2 = q.life / q.max; ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x - sgn(q.vx) * q.size * k2, q.y); ctx.lineWidth = 3 * k2 + 1; ctx.strokeStyle = q.col; ctx.lineCap = 'round'; ctx.globalAlpha = k2; ctx.stroke(); ctx.globalAlpha = 1; }
    else if (q.kind === 'spark') { ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x - q.vx * 0.03, q.y - q.vy * 0.03); ctx.lineWidth = q.size; ctx.strokeStyle = q.col; ctx.lineCap = 'round'; ctx.globalAlpha = Math.min(1, k * 2); ctx.stroke(); ctx.globalAlpha = 1; }
  }
  ctx.globalCompositeOperation = 'source-over';
  for (const s of G.signs) if (s.a > 0.01) drawSignText(s);
  for (const tx of G.texts) {
    const k = tx.t / tx.max, sc = tx.t < 0.18 ? easeOutBack(tx.t / 0.18) : 1;
    ctx.save(); ctx.translate(tx.x, tx.y); ctx.rotate(tx.rot); ctx.scale(sc, sc); ctx.globalAlpha = k > 0.75 ? (1 - k) / 0.25 : 1;
    txt(ctx, tx.s, 0, 0, tx.size, tx.col, 'center', tx.font); ctx.restore();
  }
}
function drawBark(e) {
  ctx.save();
  ctx.font = `18px ${F_HUD}`;
  const w = ctx.measureText(e.bark).width + 20, x = e.cx, y = e.y - (e.type === 'swan' ? 58 : 30);
  ctx.globalAlpha = Math.min(1, e.barkT * 3);
  shp(ctx, [[x - w / 2, y - 16], [x + w / 2, y - 16], [x + w / 2, y + 10], [x + 6, y + 10], [x - 2, y + 20], [x - 4, y + 10], [x - w / 2, y + 10]], '#f6ecd2', { seed: e.id, lw: 2.5, j: 0.5 });
  ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(e.bark, x, y - 3);
  ctx.restore();
}
function drawSignText(s) {
  ctx.save(); ctx.globalAlpha = s.a;
  ctx.font = `21px ${F_HUD}`;
  const lines = wrapText(ctx, s.text, 330), h = lines.length * 25 + 26, w = 370;
  const x = clamp(s.x, G.cam.x + w / 2 + 10, G.cam.x + VW - w / 2 - 10), y = s.y - 90 - h - (1 - s.a) * 12;
  cel(ctx, [[x - w / 2, y], [x + w / 2, y - 3], [x + w / 2 + 4, y + h], [x - w / 2 - 2, y + h + 3]], C.parch, C.parchS, { seed: 444, lw: 3.5, j: 0.8 });
  ctx.fillStyle = '#2a180c'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  lines.forEach((l, i) => ctx.fillText(l, x, y + 25 + i * 25));
  circ(ctx, x + w / 2 - 8, y + h - 4, 9, C.red, 2.5);
  ctx.restore();
}
function drawEShot(s, t) {
  if (s.kind === 'bullet') {
    circ(ctx, s.x, s.y, 6, s.owner === 'p' ? '#9fe6ff' : '#ff9a3a', 2.6);
    circ(ctx, s.x - 1.5, s.y - 1.5, 2, '#fff', 0);
  } else if (s.kind === 'crumb') {
    ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.t * 8);
    cel(ctx, ePts(0, 0, 11, 9, 7), s.owner === 'p' ? '#9fe6ff' : C.crust, s.owner === 'p' ? '#4a8aa0' : C.crustS, { seed: 980, lw: 2.8, j: 1 });
    ctx.restore();
  } else if (s.kind === 'orb') {
    const r = 14 + Math.sin(t * 10) * 1.5;
    circ(ctx, s.x, s.y, r, s.owner === 'p' ? '#9fe6ff' : '#b04ad0', 3);
    circ(ctx, s.x, s.y, r * 0.55, '#f4e35a', 2);
    ctx.beginPath(); ctx.ellipse(s.x + Math.cos(s.t * 3) * 2, s.y, 2, r * 0.42, 0, 0, TAU); ctx.fillStyle = INK; ctx.fill();
  } else if (s.kind === 'wave') {
    const d = sgn(s.vx);
    shp(ctx, [[s.x - 22, s.y], [s.x - 14 * d, s.y - 30], [s.x, s.y - 46], [s.x + 12 * d, s.y - 26], [s.x + 24, s.y]], C.crust, { seed: 990 + ART.boil, lw: 3.5, j: 2 });
    ctx.beginPath(); ctx.arc(s.x, s.y, 40, Math.PI, TAU); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(224,90,255,0.8)'; ctx.stroke();
  } else if (s.kind === 'rock') {
    if (s.warn > 0) {
      let gy = s.y;
      for (let y = Math.max(0, G.cam.y); y < World.H * TS; y += 12) { const c = tilePx(s.x, y); if (isSolidT(c) || c === '=') { gy = Math.floor(y / TS) * TS; break; } }
      const a = 0.5 + Math.sin(t * 30) * 0.3;
      ctx.save(); ctx.globalAlpha = a;
      ctx.beginPath(); ctx.ellipse(s.x, gy - 3, 26, 7, 0, 0, TAU); ctx.lineWidth = 4; ctx.strokeStyle = '#ff4a2a'; ctx.stroke();
      txt(ctx, '!', s.x, gy - 26, 30, '#ff4a2a');
      ctx.restore();
    } else {
      ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.t * 4);
      cel(ctx, ePts(0, 0, 20, 16, 8), C.crust, C.crustS, { seed: 995, lw: 3.5, j: 1.4 });
      ctx.restore();
    }
  }
}
function drawFx(t) {
  for (const f of G.fx) {
    const k = f.t / f.max;
    if (f.type === 'honk') {
      for (let i = 0; i < 3; i++) {
        const r = 30 + k * 280 - i * 40; if (r < 10) continue;
        ctx.beginPath(); ctx.arc(f.x, f.y, r, f.a - 0.75, f.a + 0.75);
        ctx.lineWidth = 12 * (1 - k); ctx.strokeStyle = INK; ctx.stroke();
        ctx.lineWidth = 7 * (1 - k); ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.stroke();
      }
    } else if (f.type === 'holy') {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      glow(ctx, f.x, f.y, 900 * k, `rgba(255,210,110,${0.5 * (1 - k)})`);
      ctx.restore();
      for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.arc(f.x, f.y, Math.max(1, 1000 * k - i * 80), 0, TAU); ctx.lineWidth = 22 * (1 - k); ctx.strokeStyle = i ? '#fff4c0' : '#ffd36a'; ctx.stroke(); }
    } else if (f.type === 'warp') {
      const w = 34 * (1 - k * 0.6);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createLinearGradient(0, f.y - 260, 0, f.y);
      g.addColorStop(0, 'rgba(200,60,255,0)'); g.addColorStop(1, 'rgba(220,100,255,0.7)');
      ctx.fillStyle = g; ctx.fillRect(f.x - w / 2, f.y - 260, w, 260);
      ctx.restore();
      ctx.beginPath(); ctx.ellipse(f.x, f.y - 2, 30 + k * 10, 7, 0, 0, TAU); ctx.lineWidth = 3; ctx.strokeStyle = '#e07aff'; ctx.stroke();
    }
  }
}
function postFx() {
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = '#efd0ae'; ctx.fillRect(0, 0, VW, VH);
  ctx.globalCompositeOperation = 'source-over';
  const bk = clamp((G.cam.x - 180 * TS) / (8 * TS), 0, 1);
  if (bk > 0 && G.bossArena && G.bossArena.state !== 'won') { ctx.fillStyle = `rgba(70,15,90,${0.16 * bk})`; ctx.fillRect(0, 0, VW, VH); }
  ctx.globalCompositeOperation = 'lighter';
  for (const e of embers) {
    e.y -= e.v * 0.016 * e.z; e.ph += 0.03; e.x += Math.sin(e.ph) * 0.4 - 0.15;
    const x = ((e.x - G.cam.x * 0.2 * e.z) % VW + VW) % VW, y = ((e.y - G.cam.y * 0.2 * e.z) % VH + VH) % VH;
    ctx.fillStyle = `rgba(255,${150 + ((e.ph * 20) % 60) | 0},60,${0.5 * e.z})`; ctx.fillRect(x, y, e.s, e.s);
  }
  ctx.globalCompositeOperation = 'source-over';
  const v = ctx.createRadialGradient(VW / 2, VH / 2, VH * 0.35, VW / 2, VH / 2, VH * 0.95);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(5,2,2,0.72)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, VW, VH);
  const p = G.player;
  if (p && !p.dead && Game.state === 'play') {
    if (p.hp <= 2) { const a = 0.25 + Math.sin(G.time * 6) * 0.12; const r = ctx.createRadialGradient(VW / 2, VH / 2, VH * 0.4, VW / 2, VH / 2, VH); r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(1, `rgba(160,10,10,${a})`); ctx.fillStyle = r; ctx.fillRect(0, 0, VW, VH); }
    if (p.rage > 0) { ctx.lineWidth = 18; ctx.strokeStyle = `rgba(255,200,80,${0.25 + Math.sin(G.time * 12) * 0.1})`; ctx.strokeRect(0, 0, VW, VH); }
  }
  if (G.flash > 0) { ctx.globalAlpha = Math.min(1, G.flash); ctx.fillStyle = G.flashCol; ctx.fillRect(0, 0, VW, VH); ctx.globalAlpha = 1; }
  const ox = (Math.random() * 256) | 0, oy = (Math.random() * 256) | 0;
  for (let x = -ox; x < VW; x += 256) for (let y = -oy; y < VH; y += 256) ctx.drawImage(BG.grain, x, y);
}

// ---------- HUD ----------
function drawHUD() {
  const p = G.player, t = G.time;
  ART.boil = Math.floor(t * 9);
  // portrait
  ctx.save();
  circ(ctx, 62, 62, 44, '#2a1c18', 5);
  ctx.beginPath(); ctx.arc(62, 62, 39, 0, TAU); ctx.lineWidth = 4; ctx.strokeStyle = C.gold; ctx.stroke();
  ctx.beginPath(); ctx.arc(62, 62, 37, 0, TAU); ctx.clip();
  ctx.save(); ctx.translate(50, 72); ctx.scale(2.1, 2.1);
  ctx.beginPath(); ctx.ellipse(-4, -14, 14, 5, -0.2, 0, TAU); ctx.lineWidth = 3; ctx.strokeStyle = C.gold; ctx.stroke();
  limb(ctx, [[-10, 20], [-6, 8], [0, 2]], 8, C.white, 14);
  drawGooseHead(ctx, 0, 0, p.honkT > 0 || p.dead);
  ctx.restore();
  ctx.restore();
  // purity seals (health)
  for (let i = 0; i < p.maxHp; i++) {
    const x = 128 + i * 31, y = 42, full = i < p.hp;
    const pulse = full && p.hp <= 2 ? Math.sin(t * 10) * 1.5 : 0;
    if (full) {
      cel(ctx, ePts(x, y, 13 + pulse, 13 + pulse, 9), '#c42a20', '#7a120c', { seed: 300 + i, smooth: true, lw: 3 });
      circ(ctx, x, y, 6, '#8e1810', 0);
      star(ctx, x, y, 4, 1.6, 4, 0.3, '#e0584a');
    } else circ(ctx, x, y, 11, '#2a1f1c', 3);
  }
  // zeal
  const zx = 116, zy = 70, zw = 248, zh = 18, full = p.zeal >= 1;
  cel(ctx, [[zx - 4, zy - 4], [zx + zw + 4, zy - 4], [zx + zw + 4, zy + zh + 4], [zx - 4, zy + zh + 4]], '#2a1c18', '#1a100c', { seed: 330, lw: 3.5, j: 0.4 });
  const zg = ctx.createLinearGradient(zx, 0, zx + zw, 0);
  zg.addColorStop(0, '#8c6a1e'); zg.addColorStop(1, full ? '#fff4c0' : '#ffd36a');
  ctx.fillStyle = zg; ctx.fillRect(zx, zy, zw * p.zeal, zh);
  if (full) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, zx + zw / 2, zy + zh / 2, 160, `rgba(255,210,100,${0.3 + Math.sin(t * 8) * 0.15})`); ctx.restore(); }
  txt(ctx, 'ZEAL', zx + 8, zy + zh / 2 + 1, 18, '#f4e6c0', 'left');
  if (full) txt(ctx, 'Q • HOLY HONK!', zx + zw + 14, zy + zh / 2, 22 + Math.sin(t * 8) * 2, '#ffe27a', 'left');
  // heat + honk
  const hx = 116, hy = 100;
  ctx.fillStyle = '#1a100c'; ctx.fillRect(hx, hy, 120, 8);
  ctx.fillStyle = p.overheat ? (Math.sin(t * 20) > 0 ? '#ff3a1a' : '#802010') : p.heat > 0.7 ? '#ff7a2a' : '#c9a050'; ctx.fillRect(hx, hy, 120 * p.heat, 8);
  ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.strokeRect(hx, hy, 120, 8);
  txt(ctx, p.overheat ? 'OVERHEAT' : 'HEAT', hx + 130, hy + 4, 15, p.overheat ? '#ff6a4a' : '#bfae8e', 'left');
  txt(ctx, 'E • HONK', hx + 270, hy + 4, 17, p.honkCd <= 0 ? '#ffffff' : '#6a5f58', 'left');
  if (p.rage > 0) txt(ctx, 'WRATH  ' + p.rage.toFixed(1) + 's', hx, hy + 30, 22, '#ffd36a', 'left');
  // score
  txt(ctx, G.stats.score.toLocaleString(), VW - 26, 38, 38, '#f4e6c0', 'right', F_TITLE);
  txt(ctx, `HERETICS PURGED  ${G.stats.kills}`, VW - 26, 72, 19, '#c9b48a', 'right');
  if (G.combo >= 2) {
    const sc = 1 + Math.max(0, G.comboT - 2.7) * 1.4;
    ctx.save(); ctx.translate(VW - 30, 124); ctx.rotate(-0.06); ctx.scale(sc, sc);
    txt(ctx, 'x' + G.combo, 0, 0, 62, G.combo >= 5 ? '#ffd36a' : '#ff5a3a', 'right', F_TITLE);
    ctx.restore();
    txt(ctx, G.combo >= 8 ? 'EXCOMMUNICATUS!' : G.combo >= 5 ? 'RIGHTEOUS FURY' : 'PURGE STREAK', VW - 30, 166, 19, '#f4e6c0', 'right');
    ctx.fillStyle = '#ffd36a'; ctx.fillRect(VW - 30 - 140 * (G.comboT / 3), 180, 140 * (G.comboT / 3), 4);
  }
  // boss bar
  const b = G.boss;
  if (b && !b.dead && b.state !== 'intro') {
    const bx = 590, by = 50, bw = 360, bh = 16, f = Math.max(0, b.hp / b.maxHp);
    txt(ctx, 'Mor’Krumb, the Leavened One', bx + bw / 2, by - 20, 28, '#e8c8f0', 'center', F_TITLE);
    cel(ctx, [[bx - 5, by - 5], [bx + bw + 5, by - 5], [bx + bw + 5, by + bh + 5], [bx - 5, by + bh + 5]], '#2a1c18', '#1a100c', { seed: 360, lw: 4, j: 0.4 });
    const bg = ctx.createLinearGradient(0, by, 0, by + bh); bg.addColorStop(0, '#d060e0'); bg.addColorStop(1, '#6a1a7a');
    ctx.fillStyle = bg; ctx.fillRect(bx, by, bw * f, bh);
    for (const m of [0.3, 0.6]) { ctx.fillStyle = INK; ctx.fillRect(bx + bw * m - 1.5, by, 3, bh); }
  }
  // banner
  const bn = G.bannerObj;
  if (bn) {
    const k = bn.t / bn.max, a = k < 0.12 ? k / 0.12 : k > 0.8 ? (1 - k) / 0.2 : 1, sc = bn.t < 0.3 ? easeOutBack(bn.t / 0.3) : 1;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(VW / 2, 200); ctx.scale(sc, sc);
    ctx.fillStyle = 'rgba(10,5,5,0.55)'; ctx.fillRect(-VW / 2, -52, VW, 100);
    line(ctx, [[-360, -50], [360, -50]], 3, C.gold, 1, 0.4); line(ctx, [[-360, 46], [360, 46]], 3, C.gold, 2, 0.4);
    txt(ctx, bn.title, 0, -12, 54, '#f2d27a', 'center', F_TITLE);
    txt(ctx, bn.sub, 0, 28, 22, '#e6d6b6', 'center');
    ctx.restore();
  }
  // crosshair
  if (Input.mouseActive && Game.state === 'play') {
    const mx = Input.mx, my = Input.my;
    ctx.save(); ctx.translate(mx, my);
    ctx.beginPath(); ctx.arc(0, 0, 11, 0, TAU); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 2.5; ctx.strokeStyle = p.overheat ? '#ff4a2a' : C.gold; ctx.stroke();
    for (const a of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) { ctx.beginPath(); ctx.moveTo(Math.cos(a) * 6, Math.sin(a) * 6); ctx.lineTo(Math.cos(a) * 16, Math.sin(a) * 16); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 2; ctx.strokeStyle = '#f4e6c0'; ctx.stroke(); }
    if (p.heat > 0.01) { ctx.beginPath(); ctx.arc(0, 0, 21, -Math.PI / 2, -Math.PI / 2 + TAU * p.heat); ctx.lineWidth = 5; ctx.strokeStyle = p.overheat ? '#ff3a1a' : p.heat > 0.7 ? '#ff7a2a' : '#ffd36a'; ctx.stroke(); }
    ctx.restore();
  }
}
function controlsList(x, y, size = 20) {
  const rows = [
    ['A / D', 'March'], ['SPACE', 'Jump • again to flap • hold to glide'], ['S + SPACE', 'Drop through girders'],
    ['MOUSE', 'Aim'], ['LEFT CLICK / K', 'Honk-Bolter'], ['RIGHT CLICK / J', 'Chainsword (parries shots)'],
    ['SHIFT / L', 'Dash'], ['E', 'HONK (stun + reflect)'], ['Q', 'HOLY HONK (full zeal)'], ['ESC', 'Pause'], ['M', 'Mute'],
  ];
  rows.forEach(([k, v], i) => { txt(ctx, k, x, y + i * (size + 7), size, '#ffd36a', 'right'); txt(ctx, v, x + 16, y + i * (size + 7), size, '#e6d6b6', 'left'); });
}
function drawTitle() {
  const t = Game.t;
  ctx.fillStyle = 'rgba(8,4,4,0.45)'; ctx.fillRect(0, 0, VW, VH);
  ART.boil = Math.floor(t * 9);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, 300, 420, 300, 'rgba(255,190,90,0.25)'); ctx.restore();
  cel(ctx, [[190, 720], [410, 720], [390, 600], [210, 600]], '#6b5d4e', '#3e342b', { seed: 1, lw: 5 });
  cel(ctx, [[170, 610], [430, 610], [430, 586], [170, 586]], '#857462', '#4e4236', { seed: 2, lw: 5 });
  const hero = { anim: t, face: 1, vx: 0, vy: 0, onGround: true, runPhase: 0, aim: -0.35 + Math.sin(t * 0.7) * 0.08, sqx: 1, sqy: 1, glide: false, flapT: 0, meleeT: 0, honkT: Math.sin(t * 0.5) > 0.96 ? 1 : 0, muzzle: 0, hurtFlash: 0 };
  drawGoose(ctx, hero, 300, 588, 3.1);
  ctx.save(); ctx.translate(820, 150); ctx.rotate(-0.02);
  txt(ctx, 'The Gilded Flock', 0, 0, 104, '#f2d27a', 'center', F_TITLE, 12);
  ctx.restore();
  txt(ctx, 'A  PENITENT’S  CRUSADE', 820, 222, 30, '#e6d6b6');
  line(ctx, [[600, 250], [1040, 250]], 3, C.gold, 5, 0.6);
  controlsList(800, 300, 21);
  if (Math.sin(t * 4) > -0.4) txt(ctx, 'CLICK  or  PRESS  SPACE  to begin thy penance', 820, 620, 30, '#ffffff');
  txt(ctx, 'Gamepad supported  •  M to mute' + (Sfx.muted ? ' (muted)' : ''), 820, 662, 18, '#9a8f86');
}
function drawPause() {
  ctx.fillStyle = 'rgba(8,4,4,0.75)'; ctx.fillRect(0, 0, VW, VH);
  txt(ctx, 'Paused', VW / 2, 120, 80, '#f2d27a', 'center', F_TITLE);
  txt(ctx, 'The Gander waits. Briefly.', VW / 2, 180, 24, '#e6d6b6');
  controlsList(VW / 2 - 10, 250, 22);
  txt(ctx, 'ESC / SPACE to resume  •  M: sound ' + (Sfx.muted ? 'OFF' : 'ON'), VW / 2, 640, 24, '#ffffff');
}
function drawDead() {
  const k = Math.min(1, Game.endT * 2);
  ctx.fillStyle = `rgba(40,0,0,${0.6 * k})`; ctx.fillRect(0, 0, VW, VH);
  ctx.save(); ctx.globalAlpha = k;
  txt(ctx, 'Thy Penance Is Unfinished', VW / 2, 280, 72, '#e04a3a', 'center', F_TITLE, 10);
  txt(ctx, `Deaths: ${G.stats.deaths}   •   Heretics purged: ${G.stats.kills}`, VW / 2, 360, 26, '#e6d6b6');
  if (Game.endT > 0.6 && Math.sin(Game.t * 4) > -0.4) txt(ctx, 'SPACE  or  CLICK  to rise again at the last shrine', VW / 2, 440, 28, '#ffffff');
  ctx.restore();
}
function rankOf() {
  const s = G.stats;
  if (s.deaths === 0 && s.time < 540) return ['S', 'SAINTED'];
  if (s.deaths <= 1) return ['A', 'BEATIFIED'];
  if (s.deaths <= 4) return ['B', 'FAITHFUL'];
  return ['C', 'PENITENT'];
}
function drawVictory() {
  const k = Math.min(1, Game.endT);
  ctx.fillStyle = `rgba(10,6,2,${0.72 * k})`; ctx.fillRect(0, 0, VW, VH);
  ctx.save(); ctx.globalAlpha = k;
  ctx.globalCompositeOperation = 'lighter'; glow(ctx, VW / 2, 170, 380, 'rgba(255,200,100,0.25)'); ctx.globalCompositeOperation = 'source-over';
  txt(ctx, 'Heresy Purged', VW / 2, 140, 96, '#f2d27a', 'center', F_TITLE, 12);
  txt(ctx, 'The Ninefold Bakery falls silent. The God-Gander is (mildly) pleased.', VW / 2, 215, 24, '#e6d6b6');
  const s = G.stats, m = Math.floor(s.time / 60), sec = Math.floor(s.time % 60);
  const rows = [['TIME', `${m}:${String(sec).padStart(2, '0')}`], ['HERETICS PURGED', s.kills], ['BEST PURGE STREAK', 'x' + s.bestCombo], ['DEATHS', s.deaths], ['SCORE', s.score.toLocaleString()]];
  rows.forEach(([a, b], i) => { txt(ctx, a, VW / 2 - 20, 290 + i * 40, 26, '#c9b48a', 'right'); txt(ctx, String(b), VW / 2 + 20, 290 + i * 40, 28, '#ffffff', 'left'); });
  const [r, name] = rankOf();
  txt(ctx, r, VW / 2 + 330, 360, 150, '#ffd36a', 'center', F_TITLE, 14);
  txt(ctx, name, VW / 2 + 330, 450, 28, '#ffd36a');
  if (Game.endT > 2 && Math.sin(Game.t * 4) > -0.4) txt(ctx, 'SPACE  or  CLICK  to crusade anew', VW / 2, 640, 28, '#ffffff');
  ctx.restore();
}

// ---------- boot ----------
let lastTs = 0, acc = 0;
function frame(ts) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0); lastTs = ts;
  acc += dt;
  Input.pollPad();
  let first = true;
  while (acc >= STEP) { update(STEP); acc -= STEP; if (first) { Input.endFrame(); first = false; } }
  render(dt);
}
function boot() {
  canvas = document.getElementById('c'); ctx = canvas.getContext('2d');
  resize(); addEventListener('resize', resize);
  Input.init(canvas, toLogical);
  buildBackgrounds();
  newGame();
  const q = new URLSearchParams(location.search);
  if (q.has('warp')) { const x = +q.get('warp'); G.checkpoint = { x: (x + 0.5) * TS, y: 19 * TS }; G.player.spawn(G.checkpoint.x, G.checkpoint.y); G.cam.x = G.player.cx - 600; Game.state = 'play'; }
  window.__gf = { G, Game, World, Input, newGame, respawn };
  requestAnimationFrame(frame);
}
if (document.fonts && document.fonts.load) Promise.race([Promise.all([document.fonts.load(`40px ${F_TITLE}`), document.fonts.load(`20px ${F_HUD}`)]), new Promise((r) => setTimeout(r, 1500))]).then(boot, boot);
else addEventListener('load', boot);
