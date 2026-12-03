'use strict';
// World state shared by everything.
const G = {
  player: null, enemies: [], shots: [], eshots: [], parts: [], decals: [], pickups: [], shrines: [], signs: [], braziers: [],
  texts: [], fx: [], arenas: [], boss: null, bossArena: null,
  cam: { x: 0, y: 0 }, camLock: null, shakeAmt: 0, time: 0, freeze: 0, slow: 1, flash: 0, flashCol: '#fff',
  stats: { kills: 0, deaths: 0, time: 0, score: 0, bestCombo: 0 }, combo: 0, comboT: 0, checkpoint: null, bannerObj: null,
  addShake(a) { this.shakeAmt = Math.min(26, Math.max(this.shakeAmt, a)); },
  text(x, y, s, col = '#fff', size = 26, o = {}) { this.texts.push({ x, y, s, col, size, t: 0, max: o.max || 1.1, vy: o.vy === undefined ? -60 : o.vy, rot: o.rot || rand(-0.12, 0.12), font: o.font || F_HUD }); },
  banner(title, sub, dur = 3.2) { this.bannerObj = { title, sub, t: 0, max: dur }; },
};
const KILL_WORDS = ['PURGED!', 'HERESY!', 'REPENT!', 'SMITTEN!', 'CLEANSED!', 'FOR THE GANDER!', 'HONK HONK!', 'BURN, HERETIC!', 'ABSOLVED!', 'PLUCKED!'];
const SWAN_BARKS = ['HISSSS!', 'The Crumb hungers!', 'Bow to the Loaf!', 'A gilded goose!', 'Pluck him!', 'Heretic... I mean, HERO!'];
const PIGEON_BARKS = ['coo... COO!', 'Open fire!', 'Crumbs for the Crumb!', 'Spotted!', 'He looks angry...'];
const SERVO_BARKS = ['TARGET: GOOSE', 'BZZT. HERETIC', 'PURGE... PROTOCOL?'];

// ---------- particles ----------
function P(o) {
  if (G.parts.length > 1100) G.parts.splice(0, 100);
  const p = Object.assign({ vx: 0, vy: 0, life: 1, size: 4, rot: 0, vr: 0, grav: 0, drag: 0, col: '#fff', bounce: 0, add: false, kind: 'dot', seed: (Math.random() * 1e6) | 0 }, o);
  p.max = p.life; G.parts.push(p); return p;
}
function blood(x, y, n, dir = 0, col = '#a3160e') {
  for (let i = 0; i < n; i++) P({ kind: 'blood', x, y, vx: dir * rand(80, 380) + rand(-160, 160), vy: rand(-420, -60), life: rand(0.6, 1.4), size: rand(2.5, 5.5), grav: 1500, col });
}
function feathers(x, y, n, col = '#f4efe2') {
  for (let i = 0; i < n; i++) P({ kind: 'gib', gib: 'feather', x: x + rand(-10, 10), y: y + rand(-10, 10), vx: rand(-260, 260), vy: rand(-380, -60), life: rand(1.6, 3), size: rand(3, 6), rot: rand(TAU), vr: rand(-6, 6), grav: 260, drag: 2.4, col, sway: rand(TAU) });
}
function gib(x, y, type, o = {}) {
  return P(Object.assign({ kind: 'gib', gib: type, x, y, vx: rand(-300, 300), vy: rand(-620, -280), life: rand(3, 5), size: rand(4, 8), rot: rand(TAU), vr: rand(-12, 12), grav: 1700, bounce: 0.45, col: '#8e1a12' }, o));
}
function sparks(x, y, n, col = '#ffd36a', spd = 420) {
  for (let i = 0; i < n; i++) { const a = rand(TAU), s = rand(0.3, 1) * spd; P({ kind: 'spark', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(0.15, 0.4), size: rand(1.5, 3), grav: 600, col, add: true }); }
}
function smoke(x, y, n, size = 14, col = 'rgba(60,50,45,') {
  for (let i = 0; i < n; i++) P({ kind: 'smoke', x: x + rand(-8, 8), y: y + rand(-8, 8), vx: rand(-50, 50), vy: rand(-90, -20), life: rand(0.6, 1.2), size: rand(size * 0.6, size), drag: 1.5, col });
}
function dust(x, y, n) {
  for (let i = 0; i < n; i++) P({ kind: 'smoke', x: x + rand(-10, 10), y: y - 3, vx: rand(-120, 120), vy: rand(-60, -10), life: rand(0.3, 0.6), size: rand(5, 10), drag: 4, col: 'rgba(120,100,80,' });
}
function fire(x, y, n, spread = 20, size = 16) {
  for (let i = 0; i < n; i++) { const a = rand(TAU), s = rand(40, 260); P({ kind: 'fire', x: x + rand(-spread, spread), y: y + rand(-spread, spread), vx: Math.cos(a) * s, vy: Math.sin(a) * s - 80, life: rand(0.25, 0.6), size: rand(size * 0.5, size), drag: 3, add: true }); }
}
function decal(x, y, r, col = 'rgba(115,14,9,0.85)') {
  if (G.decals.length > 260) G.decals.shift();
  const pts = [];
  for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU, rr = r * (0.6 + Math.random() * 0.6); pts.push([x + Math.cos(a) * rr * 1.5, y + Math.sin(a) * rr * 0.45]); }
  G.decals.push({ pts, col });
}
function updateParts(dt) {
  for (const p of G.parts) {
    p.life -= dt;
    if (p.kind === 'ring' || p.kind === 'light') continue;
    p.vy += p.grav * dt;
    if (p.drag) { const k = Math.exp(-p.drag * dt); p.vx *= k; p.vy *= k; }
    if (p.sway !== undefined) { p.sway += dt * 4; p.x += Math.sin(p.sway) * 30 * dt; }
    const nx = p.x + p.vx * dt, ny = p.y + p.vy * dt;
    if (p.kind === 'blood') {
      const c = tilePx(nx, ny);
      if (isSolidT(c) || c === '=') { decal(nx, Math.floor(ny / TS) * TS + (p.vy > 0 ? 2 : TS - 2), p.size * 1.4); p.life = 0; continue; }
    } else if (p.bounce && (p.kind === 'gib')) {
      if (solidPx(nx, ny) || (p.vy > 0 && tilePx(nx, ny) === '=' && !solidPx(p.x, p.y))) {
        if (solidPx(nx, p.y)) { p.vx *= -p.bounce; } else { p.vy *= -p.bounce; p.vx *= 0.7; p.vr *= 0.6; if (Math.abs(p.vy) < 60) { p.vy = 0; p.grav = 0; p.vx *= 0.8; p.vr = 0; } }
        continue;
      }
    }
    p.x = nx; p.y = ny; p.rot += p.vr * dt;
  }
  G.parts = G.parts.filter((p) => p.life > 0);
}

// ---------- the Penitent Goose ----------
class Player {
  constructor(x, y) { this.w = 28; this.h = 54; this.maxHp = 8; this.hp = 8; this.zeal = 0; this.spawn(x, y); }
  spawn(x, y) {
    Object.assign(this, {
      x: x - this.w / 2, y: y - this.h, vx: 0, vy: 0, face: 1, onGround: false, coyote: 0, jumpBuf: 0, flaps: 1, glide: false, flapT: 0,
      dashT: 0, dashCd: 0, dashDir: 1, airDash: true, iframes: 1.2, heat: 0, overheat: false, shootCd: 0, coolDelay: 0,
      meleeT: 0, meleeStep: 0, meleeCd: 0, comboWin: 0, honkCd: 0, honkT: 0, rage: 0, aim: 0, anim: 0, runPhase: 0, sqx: 1, sqy: 1,
      muzzle: 0, dead: false, hurtFlash: 0, liquidT: 0, dropT: 0, dropThrough: false, jumpCut: false, stepT: 0,
    });
    this.safe = { x: this.x, y: this.y }; this.dashHit = new Set(); this.meleeHit = new Set(); this.hp = this.maxHp;
  }
  get cx() { return this.x + this.w / 2; }
  get cy() { return this.y + this.h / 2; }
  shoulder() { return { x: this.cx + this.face * 1, y: this.y + this.h - 40 }; }
  head() { return { x: this.cx + this.face * 18, y: this.y + this.h - 74 }; }
  update(dt) {
    const I = Input;
    this.anim += dt;
    const ax = I.axisX();
    const sh = this.shoulder(), pa = I.padAim();
    if (!I.mouseActive && pa === null && ax && this.meleeT <= 0 && this.dashT <= 0) this.face = sgn(ax);
    if (pa !== null) this.aim = pa;
    else if (I.mouseActive) this.aim = Math.atan2(I.my + G.cam.y - sh.y, I.mx + G.cam.x - sh.x);
    else {
      let dx = this.face, dy = 0;
      if (I.down('up')) { dy = -1; if (!ax) dx = this.face * 0.15; }
      else if (I.down('down') && !this.onGround) { dy = 1; if (!ax) dx = this.face * 0.15; }
      this.aim = Math.atan2(dy, dx);
    }
    if (this.meleeT <= 0 && this.dashT <= 0) { const c = Math.cos(this.aim); if (Math.abs(c) > 0.08) this.face = c > 0 ? 1 : -1; }

    const rageMul = this.rage > 0 ? 1.15 : 1;
    this.inLiquid = tilePx(this.cx, this.y + this.h - 6) === '~';
    const liq = this.inLiquid ? 0.55 : 1;
    if (this.dashT > 0) {
      this.dashT -= dt; this.vx = this.dashDir * 980; this.vy = 0;
      this.sqx = 1.3; this.sqy = 0.82; this.ghostT = (this.ghostT || 0) - dt;
      if (this.ghostT <= 0) { this.ghostT = 0.025; P({ kind: 'ghost', x: this.cx, y: this.y + this.h, face: this.face, life: 0.28, snap: { aim: this.aim, n: this.ghostN = (this.ghostN || 0) + 1 } }); }
      for (let k = 0; k < 2; k++) P({ kind: 'streak', x: this.cx - this.dashDir * rand(10, 40), y: this.y + rand(4, this.h - 4), vx: -this.dashDir * rand(200, 500), vy: 0, life: rand(0.12, 0.22), size: rand(40, 110), col: Math.random() < 0.5 ? '#ffe9a8' : '#ffffff', add: true });
      if (Math.random() < 0.35) feathers(this.cx - this.dashDir * 16, this.y + rand(10, 40), 1);
      if (this.onGround && Math.random() < 0.5) dust(this.cx - this.dashDir * 14, this.y + this.h, 1);
      if (this.dashT <= 0) { dust(this.cx, this.y + this.h, 6); P({ kind: 'ring', x: this.cx + this.dashDir * 20, y: this.cy, life: 0.18, size: 34, col: '#ffe9a8' }); }
      for (const e of G.enemies) if (!e.dead && e.spawnT <= 0 && !this.dashHit.has(e.id) && overlap(this, e)) {
        this.dashHit.add(e.id); e.hurt(2 * (this.rage > 0 ? 2 : 1), this.dashDir * 600, -300, 'dash'); e.stunned(0.6); G.freeze = 0.04; G.addShake(5);
      }
    } else {
      this.vx = approach(this.vx, ax * 360 * rageMul * liq, (this.onGround ? 3200 : 2000) * dt);
      this.vy += 2300 * dt;
      this.glide = !this.onGround && I.down('jump') && this.vy > 0 && this.flapT <= 0;
      if (this.glide) this.vy = Math.min(this.vy, 140);
      this.vy = Math.min(this.vy, this.inLiquid ? 240 : 950);
    }
    // jumping, flapping, dropping through girders
    if (this.onGround) { this.coyote = 0.1; this.flaps = 1; this.airDash = true; } else this.coyote -= dt;
    if (I.hit('jump')) this.jumpBuf = 0.13; else this.jumpBuf -= dt;
    if (this.jumpBuf > 0 && this.dashT <= 0) {
      if (I.down('down') && this.onGround && this.onGirder()) { this.dropT = 0.22; this.jumpBuf = 0; this.y += 2; }
      else if (this.coyote > 0) {
        this.vy = this.inLiquid ? -700 : -820; this.coyote = 0; this.jumpBuf = 0; this.jumpCut = true; this.jumpT = 0; this.sqx = 0.72; this.sqy = 1.32;
        Sfx.jump(); dust(this.cx, this.y + this.h, 6);
      } else if (this.flaps > 0) {
        this.flaps--; this.vy = -690; this.jumpBuf = 0; this.jumpCut = false; this.flapT = 0.32;
        Sfx.flap(); feathers(this.cx - this.face * 10, this.y + 14, 6);
      }
    }
    this.jumpT = (this.jumpT || 0) + dt;
    if (this.jumpCut && this.jumpT > 0.1 && !I.down('jump') && this.vy < -300) { this.vy *= 0.5; this.jumpCut = false; }
    if (this.vy >= 0) this.jumpCut = false;
    this.flapT = Math.max(0, this.flapT - dt);
    this.dropT -= dt; this.dropThrough = this.dropT > 0;
    // dash
    this.dashCd -= dt;
    if (I.hit('dash') && this.dashCd <= 0 && (this.onGround || this.airDash)) {
      if (!this.onGround) this.airDash = false;
      this.dashT = 0.19; this.dashCd = 0.5; this.dashDir = ax ? sgn(ax) : this.face; this.face = this.dashDir; this.dashHit.clear();
      Sfx.dash(); G.addShake(4); dust(this.cx, this.y + this.h, 8); this.ghostT = 0;
      P({ kind: 'ring', x: this.cx - this.dashDir * 10, y: this.cy, life: 0.25, size: 60, col: '#ffe9a8' });
      P({ kind: 'light', x: this.cx, y: this.cy, life: 0.2, size: 140, col: 'rgba(255,215,120,0.7)' });
      for (let k = 0; k < 10; k++) { const a = Math.PI * (this.dashDir > 0 ? 1 : 0) + rand(-0.7, 0.7); P({ kind: 'spark', x: this.cx, y: this.cy + rand(-14, 14), vx: Math.cos(a) * rand(300, 600), vy: Math.sin(a) * rand(300, 600), life: rand(0.15, 0.3), size: 2.5, col: '#ffe27a', add: true }); }
    }
    // the Honk-Bolter
    this.shootCd -= dt; this.coolDelay -= dt; this.muzzle -= dt;
    const cool = this.overheat ? 0.6 : this.coolDelay <= 0 ? 1.0 : 0.12;
    this.heat = Math.max(0, this.heat - cool * dt);
    if (this.overheat && this.heat <= 0.2) this.overheat = false;
    if (I.down('shoot') && this.shootCd <= 0 && !this.overheat && this.dashT <= 0) this.fire();
    // chainsword
    this.meleeCd -= dt; this.comboWin -= dt;
    if (I.hit('melee') && this.meleeCd <= 0 && this.dashT <= 0) {
      this.meleeStep = this.comboWin > 0 ? (this.meleeStep + 1) % 3 : 0;
      this.meleeT = 0.24; this.meleeCd = this.meleeStep === 2 ? 0.4 : 0.19; this.comboWin = 0.55; this.meleeHit.clear();
      Sfx.chain(); Sfx.slash();
      if (Math.cos(this.aim) * this.face < 0) this.face *= -1;
      this.vx += this.face * (this.onGround ? 170 : 60);
      if (!this.onGround && this.vy > 0) this.vy *= 0.35;
    }
    if (this.meleeT > 0) { this.meleeT -= dt; this.doMelee(); }
    // HONK
    this.honkCd -= dt; this.honkT -= dt;
    if (I.hit('honk') && this.honkCd <= 0) this.honk();
    if (I.hit('holy')) this.holyHonk();
    if (this.rage > 0) { this.rage -= dt; if (Math.random() < 0.4) P({ kind: 'spark', x: this.cx + rand(-16, 16), y: this.y + rand(0, this.h), vx: 0, vy: -rand(60, 160), life: 0.5, size: 2, col: '#ffd36a', add: true }); }
    // movement + landing
    const wasAir = !this.onGround, vyBefore = this.vy;
    moveBody(this, dt);
    if (this.onGround && wasAir && vyBefore > 300) { this.sqx = 1.28; this.sqy = 0.76; Sfx.land(); dust(this.cx, this.y + this.h, 6); }
    this.sqx = lerp(this.sqx, 1, 1 - Math.exp(-dt * 12)); this.sqy = lerp(this.sqy, 1, 1 - Math.exp(-dt * 12));
    if (this.onGround) {
      this.runPhase += Math.abs(this.vx) * dt * 0.045;
      if (Math.abs(this.vx) > 60) { this.stepT -= dt; if (this.stepT <= 0) { this.stepT = 0.26; Sfx.step(); } }
      const fl = tileAt(Math.floor((this.x + 2) / TS), Math.floor((this.y + this.h + 2) / TS)), fr = tileAt(Math.floor((this.x + this.w - 2) / TS), Math.floor((this.y + this.h + 2) / TS));
      if (!this.inLiquid && fl === '#' && fr === '#') this.safe = { x: this.x, y: this.y };
    }
    this.iframes -= dt; this.hurtFlash -= dt;
    // hazards
    if (this.inLiquid) {
      this.liquidT -= dt;
      if (Math.random() < 0.3) P({ kind: 'smoke', x: this.cx + rand(-14, 14), y: this.y + this.h - 10, vx: 0, vy: -50, life: 0.6, size: 7, col: 'rgba(140,200,60,' });
      if (this.liquidT <= 0) { this.liquidT = 0.6; this.hurt(1, this.cx, false); }
    } else this.liquidT = 0;
    if (this.touchSpikes()) {
      if (this.iframes <= 0) this.hurt(2, this.cx, false);
      if (!this.dead) { this.x = this.safe.x; this.y = this.safe.y; this.vx = this.vy = 0; this.iframes = Math.max(this.iframes, 0.8); }
    }
    if (this.y < -60) { this.y = -60; this.vy = Math.max(this.vy, 0); }
  }
  onGirder() { const ty = Math.floor((this.y + this.h + 2) / TS); return tileAt(Math.floor(this.cx / TS), ty) === '='; }
  touchSpikes() {
    const ty = Math.floor((this.y + this.h - 4) / TS);
    for (let tx = Math.floor((this.x + 4) / TS); tx <= Math.floor((this.x + this.w - 4) / TS); tx++)
      if (tileAt(tx, ty) === '^' && this.y + this.h > ty * TS + 22) return true;
    return false;
  }
  fire() {
    const rage = this.rage > 0;
    this.shootCd = rage ? 0.07 : 0.135;
    if (!rage) this.heat += 0.085;
    this.coolDelay = 0.35;
    if (this.heat >= 1) { this.heat = 1; this.overheat = true; Sfx.overheat(); G.text(this.cx, this.y - 30, 'OVERHEAT!', '#ff8a3a', 24); smoke(this.cx, this.y, 6); }
    const sh = this.shoulder(), a = this.aim + rand(-0.035, 0.035);
    let mx = sh.x + Math.cos(this.aim) * 60, my = sh.y + Math.sin(this.aim) * 60;
    if (!los(sh.x, sh.y, mx, my)) { mx = sh.x; my = sh.y; }
    G.shots.push(new Bolt(mx, my, a, rage ? 3 : 2));
    this.vx -= Math.cos(this.aim) * 40; this.muzzle = 0.06;
    Sfx.shot(); G.addShake(1.6);
    P({ kind: 'light', x: mx, y: my, life: 0.06, size: 90, col: 'rgba(255,200,100,0.6)' });
    P({ kind: 'gib', gib: 'shell', x: sh.x, y: sh.y, vx: -this.face * rand(80, 180), vy: rand(-320, -200), life: 1.2, rot: 0, vr: rand(-20, 20), grav: 1500, bounce: 0.4 });
  }
  meleeBox() { return { x: this.face > 0 ? this.x + this.w - 8 : this.x - 80 + 8, y: this.y - 16, w: 80, h: 78 }; }
  doMelee() {
    const hb = this.meleeBox(), rage = this.rage > 0, big = this.meleeStep === 2;
    for (const e of G.enemies) if (!e.dead && e.spawnT <= 0 && !this.meleeHit.has(e.id) && overlap(hb, e)) {
      this.meleeHit.add(e.id);
      e.hurt((big ? 5 : 3) * (rage ? 2 : 1), this.face * (big ? 560 : 240), big ? -320 : -160, 'melee');
      G.freeze = Math.max(G.freeze, big ? 0.07 : 0.045); G.addShake(big ? 7 : 4);
      this.zeal = Math.min(1, this.zeal + 0.03);
      sparks(e.cx, e.cy, 8, '#ffcf6a');
    }
    if (G.boss && G.boss.alive() && !this.meleeHit.has('boss') && G.boss.hitRect(hb)) {
      this.meleeHit.add('boss'); G.boss.hurt((big ? 9 : 5) * (rage ? 2 : 1)); G.freeze = 0.04; G.addShake(5); sparks(hb.x + hb.w / 2, hb.y + hb.h / 2, 8);
    }
    for (const pr of World.props.values()) {
      const r = { x: pr.tx * TS, y: pr.ty * TS + pr.py, w: TS, h: TS };
      const key = 'p' + pr.tx + ',' + pr.ty;
      if (!this.meleeHit.has(key) && overlap(hb, r)) { this.meleeHit.add(key); damageProp(pr, 2); }
    }
    for (const s of G.eshots) if (s.reflectable && s.owner !== 'p' && ptInRect(s.x, s.y, hb, s.r)) {
      s.reflect(this.aim); Sfx.parry(); G.text(s.x, s.y - 20, 'PARRY!', '#9fe6ff', 22); this.zeal = Math.min(1, this.zeal + 0.05); G.freeze = 0.05;
    }
  }
  honk() {
    this.honkCd = 1.8; this.honkT = 0.35;
    const h = this.head(), a = this.aim;
    Sfx.honk(false); G.addShake(5);
    G.fx.push({ type: 'honk', x: h.x, y: h.y, a, t: 0, max: 0.45 });
    G.text(h.x + Math.cos(a) * 30, h.y - 30, 'HONK!', '#ffffff', 40, { font: F_TITLE });
    for (const e of G.enemies) {
      if (e.dead || e.spawnT > 0) continue;
      const dx = e.cx - h.x, dy = e.cy - h.y, d = Math.hypot(dx, dy), ea = Math.atan2(dy, dx);
      if (d < 320 && (d < 60 || Math.abs(angDiff(a, ea)) < 0.95)) {
        e.stunned(1.7); e.hurt(1, Math.cos(ea) * 560, -280 + Math.sin(ea) * 150, 'honk');
      }
    }
    for (const s of G.eshots) {
      if (!s.reflectable || s.owner === 'p') continue;
      const dx = s.x - h.x, dy = s.y - h.y, d = Math.hypot(dx, dy);
      if (d < 340 && (d < 70 || Math.abs(angDiff(a, Math.atan2(dy, dx))) < 1.0)) s.reflect(Math.atan2(dy, dx));
    }
    if (G.boss && G.boss.alive() && dist(h.x, h.y, G.boss.x, G.boss.y) < 420) { G.boss.hurt(10); }
  }
  holyHonk() {
    if (this.zeal < 1) { G.text(this.cx, this.y - 40, 'NOT ENOUGH ZEAL', '#9a8f86', 20); return; }
    this.zeal = 0; this.rage = 7; this.honkT = 0.8; this.iframes = Math.max(this.iframes, 0.8);
    Sfx.honk(true); Sfx.sting();
    G.flash = 0.7; G.flashCol = '#ffd76a'; G.addShake(18); G.freeze = 0.18;
    G.banner('HOLY HONK!', 'By the Gander’s grace, thou art wrathful', 2.2);
    const h = this.head();
    G.fx.push({ type: 'holy', x: h.x, y: h.y, t: 0, max: 0.9 });
    for (const e of G.enemies) if (!e.dead && e.spawnT <= 0 && dist(e.cx, e.cy, h.x, h.y) < 950) { e.stunned(2); e.hurt(10, sgn(e.cx - h.x) * 700, -450, 'holy'); }
    for (const s of G.eshots) if (s.owner !== 'p' && dist(s.x, s.y, h.x, h.y) < 950) s.dead = true;
    if (G.boss && G.boss.alive()) { G.boss.hurt(45); G.boss.staggerNow(); }
  }
  hurt(d, fromX, ignoreIframes) {
    if (this.dead) return;
    if (!ignoreIframes && (this.iframes > 0 || this.dashT > 0)) return;
    this.hp -= d; this.iframes = 1.1; this.hurtFlash = 0.12;
    this.vx = (sgn(this.cx - fromX) || -this.face) * 380; this.vy = -420;
    Sfx.hurt(); G.addShake(10); G.freeze = 0.09; G.flash = 0.3; G.flashCol = '#a01010';
    blood(this.cx, this.cy, 10, sgn(this.cx - fromX)); feathers(this.cx, this.cy, 5);
    G.combo = 0; G.comboT = 0;
    if (this.hp <= 0) this.die();
  }
  die() {
    this.dead = true; this.hp = 0;
    Sfx.squelch(); Sfx.boom(0.8); Sfx.honk(false);
    G.addShake(16); G.freeze = 0.2; G.slow = 0.35;
    blood(this.cx, this.cy, 30, 0); feathers(this.cx, this.cy, 30);
    gib(this.cx, this.y + 10, 'goosehead', { vy: -700 });
    for (let i = 0; i < 4; i++) gib(this.cx, this.cy, 'plate', { size: rand(5, 9) });
    gib(this.cx, this.cy, 'chunk', { col: '#8e1a12' });
    G.stats.deaths++;
  }
}

// ---------- projectiles ----------
class Bolt {
  constructor(x, y, a, dmg) { this.x = x; this.y = y; this.vx = Math.cos(a) * 1400; this.vy = Math.sin(a) * 1400; this.life = 0.8; this.dmg = dmg; this.dead = false; this.a = a; }
  update(dt) {
    this.life -= dt; if (this.life <= 0) { this.dead = true; return; }
    for (let i = 0; i < 4; i++) { this.x += (this.vx * dt) / 4; this.y += (this.vy * dt) / 4; if (this.check()) return; }
  }
  check() {
    for (const e of G.enemies) if (!e.dead && e.spawnT <= 0 && ptInRect(this.x, this.y, e, 5)) { e.hurt(this.dmg, sgn(this.vx) * 170, -90, 'bolt'); this.pop(); return true; }
    if (G.boss && G.boss.alive() && G.boss.hit(this.x, this.y)) { G.boss.hurt(this.dmg); this.pop(); gib(this.x, this.y, 'crumb', { size: rand(3, 6), life: 1 }); return true; }
    for (const s of G.eshots) if (s.kind === 'orb' && !s.dead && dist(s.x, s.y, this.x, this.y) < s.r + 6) { s.hp--; if (s.hp <= 0) s.burst(); this.pop(); return true; }
    const tx = Math.floor(this.x / TS), ty = Math.floor(this.y / TS), c = tileAt(tx, ty);
    if (c === 'C' || c === 'B') { const pr = World.props.get(tx + ',' + ty); if (pr) damageProp(pr, 1); this.pop(); return true; }
    if (isSolidT(c)) { this.pop(); return true; }
    return false;
  }
  pop() {
    this.dead = true;
    sparks(this.x, this.y, 7, '#ffd36a', 300); smoke(this.x, this.y, 2, 10);
    P({ kind: 'light', x: this.x, y: this.y, life: 0.08, size: 70, col: 'rgba(255,190,90,0.6)' });
    P({ kind: 'ring', x: this.x, y: this.y, life: 0.18, size: 26, col: '#ffe2a0' });
    Sfx.pop();
  }
}
class EShot {
  constructor(kind, x, y, a, speed, o = {}) {
    Object.assign(this, { kind, x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, life: 4, dead: false, owner: 'e', dmg: 1, r: 6, t: 0, reflectable: true, grav: 0, hp: 1 }, o);
    if (kind === 'crumb') { this.r = 11; this.grav = 260; }
    if (kind === 'orb') { this.r = 15; this.hp = 2; this.life = 6.5; this.speed = speed; }
    if (kind === 'wave') { this.reflectable = false; this.r = 0; this.life = 4; }
    if (kind === 'rock') { this.reflectable = false; this.r = 20; this.warn = 0.75; this.life = 5; }
  }
  reflect(a) {
    const sp = Math.max(500, Math.hypot(this.vx, this.vy) * 1.5);
    this.vx = Math.cos(a) * sp; this.vy = Math.sin(a) * sp; this.owner = 'p'; this.dmg = 4; this.grav = 0; this.life = 2;
    sparks(this.x, this.y, 8, '#9fe6ff');
  }
  burst() { this.dead = true; sparks(this.x, this.y, 10, '#e07aff'); smoke(this.x, this.y, 3, 12, 'rgba(120,60,140,'); Sfx.pop(); }
  update(dt) {
    this.t += dt; this.life -= dt;
    if (this.life <= 0) { this.dead = true; return; }
    const p = G.player;
    if (this.kind === 'orb' && this.owner !== 'p' && !p.dead) {
      const want = Math.atan2(p.cy - this.y, p.cx - this.x), cur = Math.atan2(this.vy, this.vx);
      const na = cur + clamp(angDiff(cur, want), -1.8 * dt, 1.8 * dt);
      this.vx = Math.cos(na) * this.speed; this.vy = Math.sin(na) * this.speed;
    }
    if (this.kind === 'rock' && this.warn > 0) { this.warn -= dt; return; }
    if (this.kind === 'wave') {
      this.x += this.vx * dt;
      if (Math.random() < 0.6) P({ kind: 'gib', gib: 'crumb', x: this.x, y: this.y - 4, vx: rand(-60, 60), vy: rand(-400, -200), life: 0.7, size: rand(3, 6), grav: 1500, rot: rand(TAU), vr: 8 });
      if (solidPx(this.x + sgn(this.vx) * 20, this.y - 20)) { this.dead = true; dust(this.x, this.y, 8); return; }
      if (!p.dead && overlap({ x: this.x - 18, y: this.y - 46, w: 36, h: 46 }, p)) p.hurt(1, this.x - this.vx);
      return;
    }
    this.vy += this.grav * dt;
    const steps = 3;
    for (let i = 0; i < steps; i++) {
      this.x += (this.vx * dt) / steps; this.y += (this.vy * dt) / steps;
      const c = tilePx(this.x, this.y);
      if (isSolidT(c) || (this.kind === 'rock' && c === '=' && this.vy > 0)) {
        this.dead = true; sparks(this.x, this.y, 5, '#ffb060', 200);
        if (this.kind === 'rock') { for (let k = 0; k < 6; k++) gib(this.x, this.y - 6, 'crumb', { size: rand(4, 8), life: 1.2 }); G.addShake(4); Sfx.pop(); dust(this.x, this.y, 5); }
        if (c === 'C' || c === 'B') { const pr = World.props.get(Math.floor(this.x / TS) + ',' + Math.floor(this.y / TS)); if (pr) damageProp(pr, 1); }
        return;
      }
      if (this.owner === 'p') {
        for (const e of G.enemies) if (!e.dead && e.spawnT <= 0 && ptInRect(this.x, this.y, e, this.r)) { e.hurt(this.dmg, sgn(this.vx) * 300, -160, 'reflect'); this.dead = true; sparks(this.x, this.y, 8, '#9fe6ff'); return; }
        if (G.boss && G.boss.alive() && G.boss.hit(this.x, this.y)) { G.boss.hurt(this.dmg + 2); this.dead = true; sparks(this.x, this.y, 10, '#9fe6ff'); return; }
      } else if (!p.dead && ptInRect(this.x, this.y, p, this.r - 2)) {
        p.hurt(this.dmg, this.x - this.vx); if (p.iframes > 0.9 || p.dead) { this.dead = true; return; }
      }
    }
  }
}

// ---------- heretics ----------
let EID = 0;
class Enemy {
  constructor(x, y, w, h, hp) {
    Object.assign(this, { w, h, x: x - w / 2, y: y - h, vx: 0, vy: 0, hp, maxHp: hp, face: -1, dead: false, stun: 0, flash: 0, onGround: false, t: Math.random() * 5,
      state: 'patrol', st: 0, id: ++EID, spawnT: 0, aggro: false, bark: null, barkT: 0, contactCd: 0, knockT: 0, knockMul: 1, liquidT: 0, grav: true, muzzle: 0, score: 100 });
  }
  get cx() { return this.x + this.w / 2; }
  get cy() { return this.y + this.h / 2; }
  hurt(d, kx, ky, src) {
    if (this.dead || this.spawnT > 0) return;
    this.hp -= d; this.flash = 0.09;
    this.vx = kx * this.knockMul; if (ky) { this.vy = ky * this.knockMul; this.onGround = false; }
    this.knockT = 0.22; this.aggro = true;
    blood(this.cx, this.cy, 3 + d * 2, sgn(kx), this.bloodCol || '#a3160e');
    Sfx.hit();
    if (this.hp <= 0) this.kill(src);
  }
  kill(src) { this.dead = true; G.onKill(this, src); this.gibs(); Sfx.squelch(); }
  gibs() {}
  stunned(t) { if (this.dead) return; this.stun = Math.max(this.stun, t); }
  say(list, chance = 0.6) { if (this.barkT <= 0 && Math.random() < chance) { this.bark = pick(list); this.barkT = 2.4; } }
  canSee(p, range, ydist = 180) { return !p.dead && Math.abs(p.cx - this.cx) < range && Math.abs(p.cy - this.cy) < ydist && los(this.cx, this.y + 12, p.cx, p.y + 16); }
  update(dt) {
    this.t += dt; this.flash -= dt; this.barkT -= dt; this.contactCd -= dt; this.knockT -= dt; this.muzzle -= dt;
    if (this.spawnT > 0) { this.spawnT -= dt; if (this.spawnT <= 0) { sparks(this.cx, this.cy, 14, '#e07aff'); smoke(this.cx, this.cy, 6, 18, 'rgba(90,40,100,'); } return; }
    if (this.stun > 0) { this.stun -= dt; if (this.knockT <= 0) this.vx = approach(this.vx, 0, 1400 * dt); }
    else this.ai(dt);
    if (this.knockT > 0 && this.onGround) this.vx = approach(this.vx, 0, 900 * dt);
    if (this.grav) this.vy = Math.min(this.vy + 2300 * dt, 1000);
    moveBody(this, dt);
    // environment
    const feet = tilePx(this.cx, this.y + this.h - 4);
    if (feet === '^' && this.y + this.h > Math.floor((this.y + this.h - 4) / TS) * TS + 20) { this.hurt(99, 0, -300, 'spikes'); }
    else if (feet === '~' || tilePx(this.cx, this.y + this.h - 10) === '~') { this.liquidT -= dt; if (this.liquidT <= 0) { this.liquidT = 0.4; this.hurt(2, 0, -200, 'sludge'); } }
    const p = G.player;
    if (this.contact && this.contact() && !p.dead && overlap(this, p) && this.contactCd <= 0 && this.stun <= 0) { p.hurt(1, this.cx); this.contactCd = 0.8; }
  }
}
class Swan extends Enemy {
  constructor(x, y) { super(x, y, 30, 58, 7); this.type = 'swan'; this.face = Math.random() < 0.5 ? -1 : 1; this.score = 120; }
  ai(dt) {
    const p = G.player, dx = p.cx - this.cx, dy = p.cy - this.cy, ad = Math.abs(dx);
    if (!this.aggro && this.canSee(p, 460, 150)) { this.aggro = true; this.say(SWAN_BARKS); if (Math.random() < 0.5) Sfx.hiss(); }
    if (p.dead) this.aggro = false;
    switch (this.state) {
      case 'patrol':
        if (this.aggro) { this.state = 'chase'; break; }
        if (this.knockT <= 0) { this.vx = this.face * 65; if (!safeFloorAhead(this, this.face) || wallAhead(this, this.face)) this.face *= -1; }
        break;
      case 'chase':
        if (!this.aggro) { this.state = 'patrol'; break; }
        if (ad > 6) this.face = sgn(dx);
        if (this.knockT <= 0) this.vx = safeFloorAhead(this, this.face) && !wallAhead(this, this.face) ? this.face * 235 : 0;
        if (ad < 92 && Math.abs(dy) < 70) { this.state = 'windup'; this.st = 0.42; }
        break;
      case 'windup':
        this.vx = approach(this.vx, 0, 2200 * dt); this.st -= dt;
        if (this.st <= 0) { this.state = 'lunge'; this.st = 0.22; this.vx = this.face * 560; this.hitDone = false; Sfx.slash(); }
        break;
      case 'lunge': {
        this.st -= dt;
        const hb = { x: this.face > 0 ? this.x + this.w - 4 : this.x - 52, y: this.y + 4, w: 56, h: 46 };
        if (!this.hitDone && !p.dead && overlap(hb, p)) { p.hurt(1, this.cx); this.hitDone = true; }
        if (!safeFloorAhead(this, this.face)) this.vx = 0;
        if (this.st <= 0) { this.state = 'recover'; this.st = 0.55; }
        break;
      }
      case 'recover':
        this.vx = approach(this.vx, 0, 2400 * dt); this.st -= dt;
        if (this.st <= 0) this.state = 'chase';
        break;
    }
  }
  gibs() {
    feathers(this.cx, this.cy, 16); blood(this.cx, this.cy, 18, 0);
    gib(this.cx, this.y + 4, 'swanhead', { vy: rand(-760, -520) });
    gib(this.cx, this.cy, 'cleaver');
    for (let i = 0; i < 3; i++) gib(this.cx, this.cy, 'chunk', { col: i ? '#8e1a12' : C.robe });
  }
}
class Pigeon extends Enemy {
  constructor(x, y) { super(x, y, 36, 44, 4); this.type = 'pigeon'; this.cd = rand(0.8, 1.6); this.hopCd = 0; this.aimA = Math.PI; this.burst = 0; this.score = 140; this.bloodCol = '#9a1a14'; }
  ai(dt) {
    const p = G.player, dx = p.cx - this.cx, ad = Math.abs(dx);
    const sees = this.canSee(p, 700, 320);
    if (sees && !this.aggro) { this.aggro = true; this.say(PIGEON_BARKS); Sfx.coo(); }
    if (p.dead) this.aggro = false;
    if (this.knockT <= 0) this.vx = approach(this.vx, 0, 1600 * dt);
    this.hopCd -= dt;
    if (!this.aggro) { this.aimA = this.face > 0 ? 0 : Math.PI; return; }
    this.face = sgn(dx) || this.face;
    this.aimA = Math.atan2(p.y + 18 - (this.y + 18), p.cx - this.cx);
    if (ad < 150 && this.onGround && this.hopCd <= 0 && safeFloorAhead(this, -this.face)) { this.vy = -480; this.vx = -this.face * 280; this.knockT = 0.45; this.hopCd = 1.6; }
    switch (this.state) {
      case 'patrol': this.cd -= dt; if (this.cd <= 0 && sees) { this.state = 'aim'; this.st = 0.55; } break;
      case 'aim': this.st -= dt; if (this.st <= 0) { this.state = 'fire'; this.burst = 3; this.st = 0; } break;
      case 'fire':
        this.st -= dt;
        if (this.st <= 0) {
          if (this.burst-- <= 0) { this.state = 'patrol'; this.cd = rand(1.6, 2.4); break; }
          this.st = 0.14;
          const a = this.aimA + rand(-0.07, 0.07), mx = this.cx + Math.cos(a) * 34, my = this.y + 18 + Math.sin(a) * 34;
          G.eshots.push(new EShot('bullet', mx, my, a, 430)); this.muzzle = 0.06; Sfx.enemyShot();
          P({ kind: 'light', x: mx, y: my, life: 0.06, size: 60, col: 'rgba(255,170,80,0.6)' });
        }
        break;
    }
  }
  gibs() {
    feathers(this.cx, this.cy, 18, '#9aa2b0'); blood(this.cx, this.cy, 14, 0);
    gib(this.cx, this.y, 'pighead', { vy: rand(-700, -480) }); gib(this.cx, this.cy, 'gun');
    gib(this.cx, this.cy, 'chunk');
  }
}
class Rat extends Enemy {
  constructor(x, y) { super(x, y, 22, 16, 1); this.type = 'rat'; this.pounceCd = rand(0.5, 1.5); this.score = 40; }
  contact() { return true; }
  ai(dt) {
    const p = G.player, dx = p.cx - this.cx, ad = Math.abs(dx);
    if (!this.aggro && !p.dead && ad < 520 && Math.abs(p.cy - this.cy) < 200) { this.aggro = true; if (Math.random() < 0.3) Sfx.squeak(); }
    if (p.dead) this.aggro = false;
    this.pounceCd -= dt;
    if (this.knockT > 0) return;
    if (!this.aggro) { this.vx = this.face * 50; if (!safeFloorAhead(this, this.face) || wallAhead(this, this.face)) this.face *= -1; return; }
    if (ad > 4) this.face = sgn(dx);
    if (this.onGround) {
      this.vx = safeFloorAhead(this, this.face) && !wallAhead(this, this.face) ? this.face * 250 : 0;
      if (ad < 170 && this.pounceCd <= 0) { this.vy = -480; this.vx = this.face * 400; this.knockT = 0.5; this.pounceCd = rand(1, 1.8); Sfx.squeak(); }
    }
  }
  gibs() { blood(this.cx, this.cy, 10, 0); gib(this.cx, this.cy, 'chunk', { col: '#6e4c3b' }); gib(this.cx, this.cy, 'chunk'); }
}
class Servo extends Enemy {
  constructor(x, y) { super(x, y, 30, 26, 3); this.type = 'servo'; this.grav = false; this.homeX = x; this.homeY = y - 13; this.cd = rand(1.5, 2.5); this.knockMul = 0.6; this.score = 150; this.bloodCol = '#3a2a20'; }
  contact() { return true; }
  ai(dt) {
    const p = G.player, d = dist(this.cx, this.cy, p.cx, p.cy);
    if (!this.aggro && !p.dead && d < 560 && los(this.cx, this.cy, p.cx, p.cy)) { this.aggro = true; this.say(SERVO_BARKS, 0.5); Sfx.whirr(); }
    if (p.dead) this.aggro = false;
    if (this.knockT > 0) { this.vy = approach(this.vy, 0, 1200 * dt); return; }
    let tx = this.homeX + Math.sin(this.t * 0.8) * 60, ty = this.homeY + Math.sin(this.t * 2) * 10;
    if (this.aggro) { const side = this.cx > p.cx ? 1 : -1; tx = p.cx + side * 150; ty = p.y - 110 + Math.sin(this.t * 3) * 14; this.face = -side; }
    switch (this.state) {
      case 'patrol':
        this.vx = approach(this.vx, clamp((tx - this.cx) * 2.6, -260, 260), 900 * dt);
        this.vy = approach(this.vy, clamp((ty - this.cy) * 2.6, -260, 260), 900 * dt);
        if (this.aggro) { this.cd -= dt; if (this.cd <= 0 && d < 440) { this.state = 'windup'; this.st = 0.5; } }
        break;
      case 'windup': this.vx *= 0.9; this.vy *= 0.9; this.st -= dt; if (this.st <= 0) { const a = Math.atan2(p.cy - this.cy, p.cx - this.cx); this.vx = Math.cos(a) * 560; this.vy = Math.sin(a) * 560; this.state = 'swoop'; this.st = 0.55; Sfx.dash(); } break;
      case 'swoop': this.st -= dt; if (this.st <= 0 || this.hitWall) { this.state = 'patrol'; this.cd = rand(1.8, 2.8); } break;
    }
  }
  gibs() {
    for (let i = 0; i < 4; i++) gib(this.cx, this.cy, 'gear', { size: rand(4, 7) });
    for (let i = 0; i < 3; i++) gib(this.cx, this.cy, 'bone');
    sparks(this.cx, this.cy, 14); fire(this.cx, this.cy, 6, 8, 12); smoke(this.cx, this.cy, 4); Sfx.pop();
    feathers(this.cx, this.cy, 6, '#80858e');
  }
}
function spawnEnemy(type, x, y) {
  const out = [];
  if (type === 'swan') out.push(new Swan(x, y));
  else if (type === 'pigeon') out.push(new Pigeon(x, y));
  else if (type === 'servo') out.push(new Servo(x, y));
  else if (type === 'rats') for (let i = 0; i < 4; i++) { const r = new Rat(x + (i - 1.5) * 26, y); r.t = i; out.push(r); }
  else if (type === 'rat') out.push(new Rat(x, y));
  G.enemies.push(...out);
  return out;
}

// ---------- crates & promethium barrels ----------
function damageProp(pr, d) {
  if (!World.props.has(pr.tx + ',' + pr.ty)) return;
  pr.hp -= d; pr.flash = 0.08;
  if (pr.kind === 'C') { for (let i = 0; i < 2; i++) gib((pr.tx + 0.5) * TS, (pr.ty + 0.5) * TS + pr.py, 'wood', { size: rand(5, 9), life: 1.5 }); Sfx.hit(); }
  if (pr.hp <= 0) destroyProp(pr);
}
function destroyProp(pr) {
  World.props.delete(pr.tx + ',' + pr.ty);
  World.g[pr.ty][pr.tx] = ' ';
  const x = (pr.tx + 0.5) * TS, y = (pr.ty + 0.5) * TS + pr.py;
  if (pr.kind === 'C') {
    for (let i = 0; i < 7; i++) gib(x, y, 'wood', { size: rand(6, 12), life: 2 });
    dust(x, y + 20, 8); Sfx.pop();
    const r = Math.random();
    if (r < 0.3) G.pickups.push(new Pickup(x, y, 'bread')); else if (r < 0.5) G.pickups.push(new Pickup(x, y, 'zeal'));
  } else {
    explode(x, y, 135, { enemy: 9, player: 2, boss: 12 });
  }
}
function updateProps(dt) {
  for (const pr of [...World.props.values()]) {
    pr.flash -= dt;
    const below = tileAt(pr.tx, pr.ty + 1);
    if (below === ' ' || pr.py > 0) {
      pr.vy += 2300 * dt; pr.py += pr.vy * dt;
      if (pr.py >= TS) {
        if (tileAt(pr.tx, pr.ty + 1) !== ' ') { pr.py = 0; pr.vy = 0; continue; }
        World.props.delete(pr.tx + ',' + pr.ty); World.g[pr.ty][pr.tx] = ' ';
        pr.ty++; pr.py -= TS; World.g[pr.ty][pr.tx] = pr.kind; World.props.set(pr.tx + ',' + pr.ty, pr);
        if (tileAt(pr.tx, pr.ty + 1) !== ' ') { pr.py = 0; pr.vy = 0; dust((pr.tx + 0.5) * TS, (pr.ty + 1) * TS, 4); }
      }
    }
  }
}
function explode(x, y, r, o) {
  fire(x, y, 26, 26, 30); smoke(x, y, 14, 30); sparks(x, y, 22, '#ffd36a', 700);
  for (let i = 0; i < 6; i++) gib(x, y, 'stone', { size: rand(4, 8), life: 2 });
  P({ kind: 'ring', x, y, life: 0.3, size: r, col: '#ffe2a0' });
  P({ kind: 'light', x, y, life: 0.25, size: r * 2.6, col: 'rgba(255,170,70,0.8)' });
  Sfx.boom(r / 110); G.addShake(r / 8); G.freeze = Math.max(G.freeze, 0.05);
  for (const e of G.enemies) {
    if (e.dead || e.spawnT > 0) continue;
    const d = dist(e.cx, e.cy, x, y);
    if (d < r + e.w / 2) e.hurt(Math.ceil(o.enemy * (1 - (d / (r * 1.6)))), sgn(e.cx - x) * 620, -480, 'boom');
  }
  const p = G.player;
  if (o.player && !p.dead && dist(p.cx, p.cy, x, y) < r * 0.75) p.hurt(o.player, x);
  if (o.boss && G.boss && G.boss.alive() && dist(G.boss.x, G.boss.y, x, y) < r + G.boss.rx) G.boss.hurt(o.boss);
  const near = [...World.props.values()].filter((pr) => dist((pr.tx + 0.5) * TS, (pr.ty + 0.5) * TS, x, y) < r);
  setTimeout(() => near.forEach((pr) => damageProp(pr, 3)), 90);
  decal(x, Math.floor(y / TS + 1) * TS, 22, 'rgba(20,12,8,0.8)');
}

// ---------- pickups, shrines, signs ----------
class Pickup {
  constructor(x, y, kind) { this.x = x; this.y = y; this.kind = kind; this.vx = rand(-60, 60); this.vy = -260; this.dead = false; this.t = 0; }
  update(dt) {
    this.t += dt;
    const p = G.player;
    const d = dist(this.x, this.y, p.cx, p.cy);
    if (!p.dead && d < 120 && this.t > 0.4) { const a = Math.atan2(p.cy - this.y, p.cx - this.x); this.x += Math.cos(a) * 420 * dt; this.y += Math.sin(a) * 420 * dt; }
    else {
      this.vy = Math.min(this.vy + 1400 * dt, 600);
      const ny = this.y + this.vy * dt;
      if (solidPx(this.x, ny + 14) || (this.vy > 0 && tilePx(this.x, ny + 14) === '=')) { this.vy = 0; this.vx = 0; } else this.y = ny;
      this.x += this.vx * dt;
    }
    if (!p.dead && d < 34) {
      this.dead = true; Sfx.pickup(); sparks(this.x, this.y, 12, '#ffe27a');
      if (this.kind === 'bread') { p.hp = Math.min(p.maxHp, p.hp + 2); G.text(this.x, this.y - 20, 'BLESSED LOAF +2', '#ffe27a', 24); }
      else { p.zeal = Math.min(1, p.zeal + 0.35); G.text(this.x, this.y - 20, 'HOLY RELIC +ZEAL', '#ffe27a', 24); }
    }
  }
}
class Shrine {
  constructor(x, y) { this.x = x; this.y = y; this.lit = false; }
  update() {
    const p = G.player;
    if (!this.lit && !p.dead && Math.abs(p.cx - this.x) < 44 && Math.abs(p.y + p.h - this.y) < 90) {
      for (const s of G.shrines) s.lit = false;
      this.lit = true; G.checkpoint = { x: this.x, y: this.y };
      p.hp = p.maxHp; Sfx.bell();
      G.banner('SHRINE OF THE GANDER', 'Thy penance is recorded. Thy faith restored.');
      for (let i = 0; i < 24; i++) P({ kind: 'spark', x: this.x + rand(-30, 30), y: this.y - rand(0, 60), vx: rand(-40, 40), vy: -rand(60, 200), life: rand(0.6, 1.2), size: 2.5, col: '#ffe27a', add: true });
    }
  }
}

// ---------- arenas ----------
class Arena {
  constructor(def) { Object.assign(this, def); this.state = 'idle'; this.wave = -1; this.wait = 0; this.alive = []; }
  update(dt) {
    const p = G.player;
    if (this.state === 'idle') {
      if (!p.dead && p.cx > (this.x0 + 1.6) * TS && p.cx < this.x1 * TS) this.start();
    } else if (this.state === 'active') {
      this.alive = this.alive.filter((e) => !e.dead);
      if (this.alive.length === 0) {
        this.wait -= dt;
        if (this.wait <= 0) { if (this.wave + 1 < this.waves.length) this.spawnWave(this.wave + 1); else this.finish(); }
      } else this.wait = 1.2;
    }
  }
  start() {
    this.state = 'active'; setGates(this.gates, true); Sfx.gate(); G.addShake(8);
    G.banner(this.title, this.sub); G.camLock = { x0: this.x0 * TS, x1: (this.x1 + 1) * TS }; this.wait = 1.4;
  }
  spawnWave(i) {
    this.wave = i;
    const rw = this.rewards && this.rewards[i - 1];
    if (rw) G.pickups.push(new Pickup((rw.x + 0.5) * TS, rw.y * TS, rw.kind));
    let k = 0;
    for (const s of this.waves[i]) for (const e of spawnEnemy(s.t, (s.x + 0.5) * TS, (s.y + 1) * TS)) { e.spawnT = 0.8 + k++ * 0.1; e.aggro = true; this.alive.push(e); G.fx.push({ type: 'warp', x: e.cx, y: e.y + e.h, t: 0, max: e.spawnT }); }
    G.text(G.cam.x + 640, G.cam.y + 200, `WAVE ${i + 1} / ${this.waves.length}`, '#e07aff', 40, { vy: -20, max: 1.6, rot: 0, font: F_TITLE });
    Sfx.gate();
  }
  finish() {
    this.state = 'done'; setGates(this.gates, false); G.camLock = null;
    G.banner(this.doneTitle, this.doneSub); Sfx.bell();
    G.pickups.push(new Pickup(((this.x0 + this.x1) / 2) * TS, 10 * TS, 'zeal'));
  }
  reset() {
    if (this.state !== 'active') return;
    for (const e of this.alive) e.dead = true;
    G.enemies = G.enemies.filter((e) => !this.alive.includes(e));
    this.alive = []; this.state = 'idle'; this.wave = -1; setGates(this.gates, false); G.camLock = null;
  }
}
