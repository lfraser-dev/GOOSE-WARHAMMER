'use strict';
// MOR'KRUMB, THE LEAVENED ONE: Daemon-Crust of the Ninefold Bakery.
class Krumb {
  constructor(A) {
    this.A = A; this.name = 'Mor\u2019Krumb, the Leavened One'; this.sub = 'Daemon-Crust of the Ninefold Bakery'; this.col = ['#d060e0', '#6a1a7a']; this.x = A.spawnX * TS; this.y = -260; this.ty = A.spawnY;
    this.rx = 128; this.ry = 92; this.hp = this.maxHp = 520;
    this.state = 'intro'; this.st = 3.2; this.t = 0; this.flash = 0; this.stagger = 0; this.mouth = 0; this.look = 0;
    this.atkCd = 1.2; this.vx = 0; this.vy = 0; this.dead = false; this.deathT = 0; this.last = ''; this.phase = 1; this.phaseShown = 1;
    this.contactCd = 0; this.roared = false; this.boomT = 0;
  }
  alive() { return !this.dead && this.state !== 'intro' && this.state !== 'dying'; }
  hit(px, py, pad = 0) { const dx = (px - this.x) / (this.rx + pad), dy = (py - this.y) / (this.ry + pad); return dx * dx + dy * dy <= 1; }
  hitRect(r) { return this.hit(clamp(this.x, r.x, r.x + r.w), clamp(this.y, r.y, r.y + r.h)); }
  hurt(d) {
    if (!this.alive()) return;
    d *= 1.4; // the Gander's weapons bite deep into daemon-crust
    if (this.state === 'stagger') d *= 1.6;
    this.hp -= d; this.flash = 0.07; G.stats.score += Math.round(d * 10);
    if (Math.random() < 0.5) gib(this.x + rand(-60, 60), this.y + rand(-40, 40), 'crumb', { size: rand(3, 7), life: 1.5 });
    if (this.hp <= 0) { this.hp = 0; this.die(); }
  }
  staggerNow() { if (!this.alive()) return; this.state = 'stagger'; this.stagger = 2.6; G.text(this.x, this.y - this.ry - 30, 'STAGGERED!', '#ffe27a', 34); }
  die() {
    this.state = 'dying'; this.deathT = 0; Sfx.roar(); G.freeze = 0.3; G.slow = 0.4; G.addShake(20);
    for (const s of G.eshots) s.dead = true;
    for (const e of G.enemies) if (!e.dead) e.hurt(99, 0, -400, 'boss');
    G.banner('HERESY PURGED', 'The Leavened One is unmade', 3);
  }
  left() { return (this.A.x0 + 1) * TS + this.rx; }
  right() { return this.A.x1 * TS - this.rx; }
  update(dt) {
    this.t += dt; this.flash -= dt; this.contactCd -= dt;
    const p = G.player, A = this.A;
    this.look = Math.atan2(p.cy - this.y, p.cx - this.x);
    const f = this.hp / this.maxHp;
    this.phase = f > 0.6 ? 1 : f > 0.3 ? 2 : 3;
    if (this.alive() && this.phase > this.phaseShown && this.state !== 'slamFall') {
      this.phaseShown = this.phase; this.state = 'roar'; this.st = 1.3; Sfx.roar(); G.addShake(16); bossPhaseFx(this.x, this.y);
      G.text(this.x, this.y - this.ry - 40, this.phase === 2 ? 'THE CRUST CRACKS!' : 'IT RISES AGAIN!', '#e07aff', 40, { font: F_TITLE, max: 1.6 });
    }
    switch (this.state) {
      case 'intro':
        this.y = lerp(this.y, this.ty, 1 - Math.exp(-dt * 1.5)); this.st -= dt;
        if (this.st < 1.6 && !this.roared) { this.roared = true; Sfx.roar(); G.addShake(14); }
        this.mouth = this.roared ? 1 : 0.2;
        if (this.st <= 0) this.state = 'idle';
        break;
      case 'roar':
        this.mouth = 1; this.st -= dt; G.addShake(3);
        if (Math.random() < 0.3) gib(this.x + rand(-40, 40), this.y + 20, 'crumb', { size: rand(3, 6), life: 1.2 });
        if (this.st <= 0) { this.state = 'idle'; this.atkCd = 0.5; }
        break;
      case 'idle': {
        const tx = clamp(p.cx, this.left(), this.right()), max = 200 + this.phase * 50;
        this.vx = approach(this.vx, clamp((tx - this.x) * 1.4, -max, max), 650 * dt);
        this.x = clamp(this.x + this.vx * dt, this.left(), this.right());
        this.y = lerp(this.y, this.ty + Math.sin(this.t * 1.7) * 24, 1 - Math.exp(-dt * 3));
        this.mouth = approach(this.mouth, 0.12, dt * 2);
        this.atkCd -= dt * (this.phase === 3 ? 1.45 : 1);
        if (this.atkCd <= 0 && !p.dead) this.choose();
        break;
      }
      case 'spitWind':
        this.mouth = approach(this.mouth, 1, dt * 4); this.st -= dt; this.vx *= 0.9;
        if (this.st <= 0) { this.state = 'spit'; this.st = 0; this.volleys = this.phase + 1; }
        break;
      case 'spit':
        this.st -= dt;
        if (this.st <= 0) {
          if (this.volleys-- <= 0) { this.state = 'idle'; this.atkCd = 1.5; break; }
          this.st = 0.45;
          const n = 3 + this.phase * 2, base = Math.atan2(p.cy - (this.y + 22), p.cx - this.x), spread = 0.17;
          for (let i = 0; i < n; i++) G.eshots.push(new EShot('crumb', this.x, this.y + 22, base + (i - (n - 1) / 2) * spread + rand(-0.03, 0.03), 330 + this.phase * 40));
          Sfx.enemyShot(); Sfx.pop(); G.addShake(3);
        }
        break;
      case 'slamRise': {
        this.st -= dt; this.mouth = 0.5;
        this.y = lerp(this.y, this.ty - 100, 1 - Math.exp(-dt * 5));
        this.x = lerp(this.x, clamp(p.cx, this.left(), this.right()), 1 - Math.exp(-dt * 4));
        if (this.st <= 0) { this.state = 'slamFall'; this.vy = 0; }
        break;
      }
      case 'slamFall': {
        this.vy += 4200 * dt; this.y += this.vy * dt;
        const fy = A.floorY - this.ry * 0.86 + 6;
        if (this.y >= fy) {
          this.y = fy; this.state = 'slamStay'; this.st = 0.75;
          G.addShake(20); Sfx.boom(2); dust(this.x - 90, A.floorY, 10); dust(this.x + 90, A.floorY, 10);
          for (let i = 0; i < 12; i++) gib(this.x + rand(-100, 100), A.floorY - 10, 'crumb', { size: rand(4, 9), life: 1.6 });
          const sp = 480 + this.phase * 60;
          for (const d of [-1, 1]) G.eshots.push(new EShot('wave', this.x + d * this.rx * 0.8, A.floorY, d > 0 ? 0 : Math.PI, sp));
          if (this.phase === 3) setTimeout(() => { if (this.alive()) for (const d of [-1, 1]) G.eshots.push(new EShot('wave', this.x + d * this.rx * 0.8, A.floorY, d > 0 ? 0 : Math.PI, sp)); }, 450);
        }
        break;
      }
      case 'slamStay':
        this.st -= dt; this.mouth = 0.8;
        if (this.st <= 0) { this.state = 'idle'; this.atkCd = 1.3; }
        break;
      case 'summon':
        this.mouth = 1; this.st -= dt;
        if (!this.summoned && this.st < 0.8) {
          this.summoned = true;
          const list = this.phase === 3 ? ['servo', 'servo', 'rats'] : ['servo', 'servo'];
          list.forEach((tp, i) => {
            const x = clamp(this.x + (i - (list.length - 1) / 2) * 160, (A.x0 + 2) * TS, (A.x1 - 1) * TS);
            const y = tp === 'rats' ? A.floorY : this.y + 40;
            for (const e of spawnEnemy(tp, x, y)) { e.spawnT = 0.5; e.aggro = true; G.fx.push({ type: 'warp', x: e.cx, y: e.y + e.h, t: 0, max: 0.5 }); }
          });
          G.text(this.x, this.y - this.ry - 30, 'THE CRUMBS DRAW THE FLOCK!', '#e07aff', 26, { max: 1.6 });
        }
        if (this.st <= 0) { this.state = 'idle'; this.atkCd = 2; }
        break;
      case 'orbs':
        this.mouth = 1; this.st -= dt; this.orbT -= dt;
        if (this.orbsLeft > 0 && this.orbT <= 0) {
          this.orbT = 0.28; this.orbsLeft--;
          G.eshots.push(new EShot('orb', this.x, this.y + 22, -Math.PI / 2 + rand(-1.2, 1.2), 210));
          Sfx.whirr();
        }
        if (this.st <= 0) { this.state = 'idle'; this.atkCd = 1.6; }
        break;
      case 'rain':
        this.mouth = 0.7; this.st -= dt; this.rainT -= dt;
        if (this.rainT <= 0 && this.st > 0.8) {
          this.rainT = 0.24;
          const x = Math.random() < 0.45 ? p.cx + rand(-40, 40) : rand((A.x0 + 2) * TS, (A.x1 - 1) * TS);
          G.eshots.push(new EShot('rock', x, G.cam.y - 30, Math.PI / 2, 60, { grav: 1500 }));
        }
        if (this.st <= 0) { this.state = 'idle'; this.atkCd = 1.4; }
        break;
      case 'stagger':
        this.stagger -= dt; this.vx = 0; this.mouth = 0.6;
        this.y = lerp(this.y, A.floorY - this.ry - 10, 1 - Math.exp(-dt * 3));
        if (this.stagger <= 0) { this.state = 'idle'; this.atkCd = 0.8; }
        break;
      case 'dying':
        this.deathT += dt; this.mouth = 1; this.flash = Math.sin(this.deathT * 30) > 0 ? 0.05 : 0;
        this.boomT -= dt;
        if (this.boomT <= 0) {
          this.boomT = 0.16;
          const ex = this.x + rand(-this.rx, this.rx) * 0.8, ey = this.y + rand(-this.ry, this.ry) * 0.8;
          fire(ex, ey, 10, 14, 24); smoke(ex, ey, 4, 22); Sfx.boom(0.8); G.addShake(8);
          for (let i = 0; i < 4; i++) gib(ex, ey, 'crumb', { size: rand(4, 10) });
        }
        if (this.deathT > 3.2 && !this.dead) {
          this.dead = true; G.flash = 1; G.flashCol = '#fff2c0'; G.addShake(26);
          explode(this.x, this.y, 220, { enemy: 0 });
          for (let i = 0; i < 60; i++) gib(this.x + rand(-80, 80), this.y + rand(-60, 60), 'crumb', { size: rand(5, 14), vx: rand(-700, 700), vy: rand(-1100, -200) });
          for (let i = 0; i < 4; i++) G.pickups.push(new Pickup(this.x + (i - 1.5) * 50, this.y, i % 2 ? 'bread' : 'zeal'));
          G.onBossDead(this);
        }
        break;
    }
    if (this.alive() && !p.dead && this.contactCd <= 0 && this.hitRect(p)) { p.hurt(this.state === 'slamFall' ? 2 : 1, this.x); this.contactCd = 0.6; }
  }
  choose() {
    const minions = G.enemies.filter((e) => !e.dead).length;
    let opts = ['spit', 'slam', 'spit', 'slam'];
    if (this.phase >= 2) { opts.push('orbs'); if (minions < 3) opts.push('summon'); }
    if (this.phase >= 3) opts.push('rain', 'rain', 'slam');
    opts = opts.filter((o) => o !== this.last);
    const a = pick(opts); this.last = a;
    switch (a) {
      case 'spit': this.state = 'spitWind'; this.st = 0.55; break;
      case 'slam': this.state = 'slamRise'; this.st = 0.8; G.text(this.x, this.y - this.ry - 20, '!!', '#ff5a3a', 40, { max: 0.7 }); break;
      case 'summon': this.state = 'summon'; this.st = 1.4; this.summoned = false; Sfx.roar(); break;
      case 'orbs': this.state = 'orbs'; this.st = 1.6; this.orbsLeft = 3 + this.phase; this.orbT = 0.3; break;
      case 'rain': this.state = 'rain'; this.st = 2.8; this.rainT = 0.3; Sfx.roar(); G.text(this.x, this.y - this.ry - 30, 'THE CEILING CRUMBLES!', '#ff9a5a', 28); break;
    }
  }
}

function bossPhaseFx(x, y) {
  G.flash = 0.45; G.flashCol = '#fff0e0'; G.slow = 0.35; G.freeze = Math.max(G.freeze, 0.12);
  G.fx.push({ type: 'phase', x, y, t: 0, max: 0.8 });
  for (const s of G.eshots) if (s.owner !== 'p') s.dead = true;
  sparks(x, y, 30, '#e07aff', 700);
}
// ---------- shared boss behaviour for the new bosses ----------
class BossBase {
  constructor(A, hp) {
    Object.assign(this, { A, hp, maxHp: hp, t: 0, flash: 0, state: 'intro', st: 0, dead: false, deathT: 0, boomT: 0, contactCd: 0, phase: 1, phaseShown: 1, face: -1, vx: 0, vy: 0, atkCd: 1.2, last: '', stagger: 0 });
  }
  alive() { return !this.dead && this.state !== 'intro' && this.state !== 'dying'; }
  box() { return { x: this.x, y: this.y, w: this.w, h: this.h }; }
  hit(px, py) { return ptInRect(px, py, this.box()); }
  hitRect(r) { return overlap(r, this.box()); }
  get cx() { return this.x + this.w / 2; }
  get cy() { return this.y + this.h / 2; }
  hurt(d) {
    if (!this.alive()) return;
    d *= 1.4; if (this.state === 'stagger') d *= 1.6;
    this.hp -= d; this.flash = 0.07; G.stats.score += Math.round(d * 10);
    if (this.hp <= 0) { this.hp = 0; this.die(); }
  }
  staggerNow() { if (!this.alive()) return; this.state = 'stagger'; this.stagger = 2.3; G.text(this.cx, this.y - 30, 'STAGGERED!', '#ffe27a', 34); }
  die() {
    this.state = 'dying'; this.deathT = 0; Sfx.roar(); G.freeze = 0.3; G.slow = 0.4; G.addShake(20);
    for (const s of G.eshots) s.dead = true;
    for (const e of G.enemies) if (!e.dead) e.hurt(99, 0, -400, 'boss');
    G.banner(this.A.endsLevel ? 'HERESY PURGED' : 'CHAMPION SLAIN', this.name + ' is no more', 3);
  }
  phaseCheck(t2, t3, msgs) {
    const f = this.hp / this.maxHp;
    this.phase = f > t2 ? 1 : f > t3 ? 2 : 3;
    if (this.alive() && this.phase > this.phaseShown) {
      this.phaseShown = this.phase; Sfx.roar(); G.addShake(16); bossPhaseFx(this.cx, this.cy);
      G.text(this.cx, this.y - 50, msgs[this.phase - 2], '#ff5a3a', 38, { font: F_TITLE, max: 1.6 });
      this.onPhase && this.onPhase(this.phase);
    }
  }
  dyingUpdate(dt) {
    this.deathT += dt; this.flash = Math.sin(this.deathT * 30) > 0 ? 0.05 : 0; this.boomT -= dt;
    if (this.boomT <= 0) {
      this.boomT = 0.17;
      const b = this.box(), ex = b.x + rand(b.w), ey = b.y + rand(b.h);
      fire(ex, ey, 10, 14, 24); smoke(ex, ey, 4, 22); Sfx.boom(0.8); G.addShake(8);
      this.dyingGib && this.dyingGib(ex, ey);
    }
    if (this.deathT > 2.6 && !this.dead) {
      this.dead = true; G.flash = 1; G.flashCol = '#fff2c0'; G.addShake(26);
      explode(this.cx, this.cy, 200, { enemy: 0 });
      this.finalGibs && this.finalGibs();
      for (let i = 0; i < 3; i++) G.pickups.push(new Pickup(this.cx + (i - 1) * 50, this.cy, i === 1 ? 'zeal' : 'bread'));
      G.onBossDead(this);
    }
  }
  contactCheck(dmg = 1) {
    const p = G.player;
    if (this.alive() && !p.dead && this.contactCd <= 0 && this.hitRect(p)) { p.hurt(dmg, this.cx); this.contactCd = 0.7; }
  }
  left() { return (this.A.x0 + 1.5) * TS; }
  right() { return (this.A.x1 - 0.5) * TS - this.w; }
}

// ---------- ABBESS SWANHILDE, the Cleaver Abbess (miniboss) ----------
class Abbess extends BossBase {
  constructor(A) {
    super(A, 280); this.name = 'Abbess Swanhilde'; this.sub = 'The Cleaver Abbess'; this.col = ['#e0e0e0', '#5a5a64'];
    this.w = 50; this.h = 104; this.x = A.spawnX * TS - 25; this.y = -200; this.face = -1; this.pose = 'idle'; this.onGround = false;
    this.st = 1.6;
  }
  dyingGib(x, y) { feathers(x, y, 6); blood(x, y, 6); }
  finalGibs() { feathers(this.cx, this.cy, 40); blood(this.cx, this.cy, 30); gib(this.cx, this.y, 'swanhead', { size: 10, vy: -900 }); gib(this.cx, this.cy, 'cleaver'); gib(this.cx, this.cy, 'cleaver'); }
  update(dt) {
    this.t += dt; this.flash -= dt; this.contactCd -= dt;
    const p = G.player, A = this.A, floor = A.floorY - this.h;
    this.phaseCheck(0.5, 0, ['SHE BECOMES WRATH!']);
    const grounded = () => { this.vy = Math.min(this.vy + 2600 * dt, 1400); this.y += this.vy * dt; if (this.y >= floor) { if (this.vy > 600) { G.addShake(10); dust(this.cx, A.floorY, 12); Sfx.boom(0.6); } this.y = floor; this.vy = 0; this.onGround = true; } else this.onGround = false; };
    switch (this.state) {
      case 'intro':
        grounded(); this.st -= dt; this.pose = 'idle';
        if (this.onGround && !this.landed) { this.landed = true; Sfx.hiss(); G.text(this.cx, this.y - 30, 'THOU SHALT BE PLUCKED!', '#ff5a3a', 26, { max: 1.6 }); }
        if (this.st <= 0) this.state = 'idle';
        break;
      case 'idle': {
        grounded(); this.pose = 'walk';
        const want = p.cx > this.cx ? 1 : -1; this.face = want;
        const d = Math.abs(p.cx - this.cx);
        this.vx = approach(this.vx, d > 220 ? want * (150 + this.phase * 40) : d < 140 ? -want * 120 : 0, 900 * dt);
        this.x = clamp(this.x + this.vx * dt, this.left(), this.right());
        this.atkCd -= dt * (this.phase === 2 ? 1.5 : 1);
        if (this.atkCd <= 0 && !p.dead) this.choose();
        break;
      }
      case 'dashWind':
        grounded(); this.pose = 'windup'; this.vx = 0; this.st -= dt;
        if (Math.random() < 0.4) sparks(this.cx + rand(-20, 20), this.y + rand(0, 40), 1, '#ff5a3a', 100);
        if (this.st <= 0) { this.state = 'dash'; this.st = 0.55; this.vx = this.face * 980; Sfx.dash(); Sfx.slash(); this.hitDone = false; }
        break;
      case 'dash':
        grounded(); this.pose = 'lunge'; this.st -= dt;
        this.x += this.vx * dt;
        if (Math.random() < 0.8) P({ kind: 'streak', x: this.cx, y: this.y + rand(10, this.h - 10), vx: -this.face * 300, vy: 0, life: 0.18, size: 90, col: '#ff8a7a', add: true });
        if (!this.hitDone && !p.dead && overlap(this.box(), p)) { p.hurt(2, this.cx); this.hitDone = true; }
        if (this.x < this.left() || this.x > this.right() || this.st <= 0) { this.x = clamp(this.x, this.left(), this.right()); this.state = 'recover'; this.st = 0.6; if (this.combo > 0) { this.combo--; this.state = 'dashWind'; this.st = 0.25; this.face *= -1; } }
        break;
      case 'throw':
        grounded(); this.pose = this.st > 0.5 ? 'windup' : 'lunge'; this.st -= dt; this.vx = 0;
        if (this.st <= 0.5 && !this.thrown) {
          this.thrown = true; Sfx.slash();
          const n = this.phase === 2 ? 3 : 2, base = Math.atan2(p.cy - (this.y + 30), p.cx - this.cx);
          for (let i = 0; i < n; i++) G.eshots.push(new EShot('cleaver', this.cx, this.y + 30, base + (i - (n - 1) / 2) * 0.35, 620, { home: this }));
        }
        if (this.st <= 0) { this.state = 'idle'; this.atkCd = 1.3; }
        break;
      case 'leap':
        this.pose = 'windup'; this.vy += 2600 * dt; this.y += this.vy * dt; this.x = clamp(this.x + this.vx * dt, this.left(), this.right());
        if (this.y >= floor && this.vy > 0) {
          this.y = floor; this.vy = 0; this.state = 'recover'; this.st = 0.7; G.addShake(16); Sfx.boom(1.2); dust(this.cx, A.floorY, 14);
          for (const d of [-1, 1]) G.eshots.push(new EShot('wave', this.cx + d * 30, A.floorY, d > 0 ? 0 : Math.PI, 520));
        }
        break;
      case 'recover': grounded(); this.pose = 'recover'; this.vx = approach(this.vx, 0, 2000 * dt); this.st -= dt; if (this.st <= 0) { this.state = 'idle'; this.atkCd = 0.9; } break;
      case 'stagger': grounded(); this.pose = 'idle'; this.stagger -= dt; if (this.stagger <= 0) { this.state = 'idle'; this.atkCd = 0.6; } break;
      case 'dying': grounded(); this.dyingUpdate(dt); break;
    }
    this.contactCheck(1);
  }
  choose() {
    let opts = ['dash', 'throw', 'leap', 'dash'].filter((o) => o !== this.last);
    const a = pick(opts); this.last = a;
    if (a === 'dash') { this.state = 'dashWind'; this.st = 0.55; this.combo = this.phase === 2 ? 2 : 0; G.text(this.cx, this.y - 20, '!', '#ff5a3a', 44, { max: 0.5 }); }
    if (a === 'throw') { this.state = 'throw'; this.st = 0.9; this.thrown = false; }
    if (a === 'leap') { const p = G.player; this.state = 'leap'; this.vy = -1250; this.vx = clamp((p.cx - this.cx) / 0.95, -700, 700); this.leapX = clamp(this.cx + this.vx * 0.96, this.left() + 25, this.right() + 25); Sfx.jump(); }
  }
}

// ---------- THE COO-TTLE WALKER (miniboss) ----------
class Walker extends BossBase {
  constructor(A) {
    super(A, 380); this.name = 'The Coo-ttle Walker'; this.sub = 'Piloted by Field-Marshal Coo'; this.col = ['#e0a050', '#7a4a1a'];
    this.w = 150; this.h = 200; this.x = A.spawnX * TS - 75; this.y = A.floorY - this.h; this.face = -1; this.walkPh = 0; this.aimA = Math.PI; this.muzzle = 0; this.gmuzzle = 0; this.spin = 0;
    this.state = 'intro'; this.st = 2.2; this.xFrom = A.x1 * TS + 100; this.xTo = this.x; this.x = this.xFrom;
  }
  box() { return { x: this.x + 10, y: this.y + 20, w: this.w - 20, h: this.h - 20 }; }
  dyingGib(x, y) { gib(x, y, 'gear', { size: rand(5, 9) }); sparks(x, y, 10); }
  finalGibs() { for (let i = 0; i < 12; i++) gib(this.cx, this.cy, 'gear', { size: rand(6, 12) }); for (let i = 0; i < 6; i++) gib(this.cx, this.cy, 'plate', { size: rand(8, 14) }); feathers(this.cx, this.y + 30, 20, '#9aa2b0'); gib(this.cx, this.y + 20, 'pighead', { vy: -1000 }); }
  update(dt) {
    this.t += dt; this.flash -= dt; this.contactCd -= dt; this.muzzle -= dt; this.gmuzzle -= dt;
    const p = G.player, A = this.A;
    this.phaseCheck(0.5, 0, ['OVERDRIVE ENGAGED!']);
    const want = Math.atan2(p.cy - (this.y + 40), p.cx - (this.cx + this.face * 70));
    this.aimA = this.aimA + angDiff(this.aimA, want) * Math.min(1, dt * 4);
    if (Math.random() < 0.15) smoke(this.cx - this.face * 38, this.y - 30, 1, 14, 'rgba(70,60,55,');
    switch (this.state) {
      case 'intro':
        this.st -= dt; this.x = lerp(this.xFrom, this.xTo, 1 - Math.max(0, this.st - 0.4) / 1.8); this.vx = -60; this.walkPh += dt * 4;
        if (Math.floor(this.walkPh / Math.PI) !== Math.floor((this.walkPh - dt * 4) / Math.PI)) { G.addShake(5); Sfx.boom(0.3); }
        if (this.st <= 0) { this.state = 'idle'; this.vx = 0; Sfx.coo(); G.text(this.cx, this.y - 20, 'COO-MENCE EXTERMINATION!', '#ff9a3a', 26, { max: 1.8 }); }
        break;
      case 'idle': {
        this.face = p.cx > this.cx ? 1 : -1;
        const tx = clamp(p.cx - this.w / 2 - this.face * 260, this.left(), this.right());
        this.vx = approach(this.vx, clamp(tx - this.x, -1, 1) * (70 + this.phase * 30), 300 * dt);
        if (Math.abs(tx - this.x) < 10) this.vx = approach(this.vx, 0, 400 * dt);
        this.x = clamp(this.x + this.vx * dt, this.left(), this.right());
        if (Math.abs(this.vx) > 10) { const before = Math.floor(this.walkPh / Math.PI); this.walkPh += dt * 4; if (Math.floor(this.walkPh / Math.PI) !== before) { G.addShake(3); Sfx.boom(0.2); } }
        this.atkCd -= dt * (this.phase === 2 ? 1.4 : 1);
        if (this.atkCd <= 0 && !p.dead) this.choose();
        break;
      }
      case 'cannon':
        this.st -= dt; this.vx = 0;
        if (this.st <= 0) {
          if (this.shots-- <= 0) { this.state = 'idle'; this.atkCd = 1.2; break; }
          this.st = 0.5;
          const mx = this.cx + this.face * 130, my = this.y + 40, dx = p.cx - mx, tFlight = clamp(Math.abs(dx) / 500, 0.6, 1.3);
          G.eshots.push(new EShot('shell', mx, my, 0, 0, { vx: dx / tFlight, vy: (p.cy - my - 0.5 * 850 * tFlight * tFlight) / tFlight, tx: p.cx, ty: groundBelow(p.cx) }));
          this.muzzle = 0.1; Sfx.boom(0.5); G.addShake(5); smoke(mx, my, 5, 16);
        }
        break;
      case 'gatling':
        this.st -= dt; this.vx = 0; this.spin += dt * 3;
        if (this.st < 2.0) {
          this.gT -= dt;
          if (this.gT <= 0) {
            this.gT = this.phase === 2 ? 0.06 : 0.09;
            const mx = this.cx - this.face * -20, my = this.y + 92;
            const a = Math.atan2(p.cy - my, p.cx - mx) + Math.sin(this.t * 6) * 0.25;
            G.eshots.push(new EShot('bullet', mx + Math.cos(a) * 80, my + Math.sin(a) * 80, a, 470)); this.gmuzzle = 0.04; Sfx.enemyShot();
          }
        }
        if (this.st <= 0) { this.state = 'idle'; this.atkCd = 1.4; }
        break;
      case 'stomp':
        this.st -= dt; this.vx = 0;
        if (this.st <= 0.4 && !this.stomped) {
          this.stomped = true; G.addShake(16); Sfx.boom(1.4); dust(this.cx, A.floorY, 16);
          for (const d of [-1, 1]) G.eshots.push(new EShot('wave', this.cx + d * 70, A.floorY, d > 0 ? 0 : Math.PI, 560));
        }
        if (this.st <= 0) { this.state = 'idle'; this.atkCd = 1; }
        break;
      case 'missiles':
        this.st -= dt; this.vx = 0; this.mT -= dt;
        if (this.mT <= 0 && this.mLeft > 0) { this.mLeft--; this.mT = 0.25; G.eshots.push(new EShot('missile', this.cx - this.face * 38, this.y - 20, -Math.PI / 2 + rand(-0.5, 0.5), 300)); Sfx.rocket(); }
        if (this.st <= 0) { this.state = 'idle'; this.atkCd = 1.5; }
        break;
      case 'stagger': this.stagger -= dt; this.vx = 0; if (this.stagger <= 0) { this.state = 'idle'; this.atkCd = 0.6; } break;
      case 'dying': this.dyingUpdate(dt); break;
    }
    this.contactCheck(1);
  }
  choose() {
    const p = G.player, close = Math.abs(p.cx - this.cx) < 180;
    let opts = close ? ['stomp', 'stomp', 'gatling'] : ['cannon', 'gatling', 'stomp'];
    if (this.phase === 2) opts.push('missiles');
    opts = opts.filter((o) => o !== this.last); const a = pick(opts); this.last = a;
    if (a === 'cannon') { this.state = 'cannon'; this.st = 0.5; this.shots = this.phase === 2 ? 4 : 3; }
    if (a === 'gatling') { this.state = 'gatling'; this.st = 2.6; this.gT = 0; Sfx.whirr(); }
    if (a === 'stomp') { this.state = 'stomp'; this.st = 0.9; this.stomped = false; G.text(this.cx, this.y - 10, '!!', '#ff5a3a', 40, { max: 0.6 }); }
    if (a === 'missiles') { this.state = 'missiles'; this.st = 1.6; this.mLeft = 4; this.mT = 0.2; }
  }
}

// ---------- LORD CYGNAR, THE BLACK SWAN (final boss) ----------
class BlackSwan extends BossBase {
  constructor(A) {
    super(A, 760); this.name = 'Lord Cygnar, the Black Swan'; this.sub = 'King of the Heretic Flock'; this.col = ['#b04ad0', '#3a0a4a'];
    this.w = 160; this.h = 130; this.x = A.spawnX * TS; this.y = -300; this.ty = 9.2 * TS; this.st = 3.4; this.face = -1;
  }
  box() { return { x: this.x - 70, y: this.y - 52, w: 140, h: 104 }; }
  get cx() { return this.x; }
  get cy() { return this.y; }
  left() { return (this.A.x0 + 4) * TS; }
  right() { return (this.A.x1 - 3) * TS; }
  dyingGib(x, y) { feathers(x, y, 8, '#2a222c'); }
  finalGibs() { feathers(this.x, this.y, 80, '#2a222c'); blood(this.x, this.y, 30, 0, '#3a0a4a'); for (let i = 0; i < 6; i++) gib(this.x, this.y, 'gear', { size: rand(5, 9), col: C.gold }); }
  update(dt) {
    this.t += dt; this.flash -= dt; this.contactCd -= dt;
    const p = G.player, A = this.A;
    this.phaseCheck(0.65, 0.3, ['THE SKY DARKENS!', 'HIS HYMN UNMAKES ALL!']);
    if (this.state !== 'dive') this.face = p.cx > this.x ? 1 : -1;
    if (Math.random() < 0.3) P({ kind: 'gib', gib: 'feather', col: '#2a222c', x: this.x + rand(-120, 120), y: this.y + rand(-40, 40), vx: rand(-40, 40), vy: rand(20, 80), life: 2, size: rand(4, 7), rot: rand(TAU), vr: rand(-4, 4), grav: 80, drag: 1.5, sway: rand(TAU) });
    switch (this.state) {
      case 'intro':
        this.y = lerp(this.y, this.ty, 1 - Math.exp(-dt * 1.4)); this.st -= dt;
        if (this.st < 1.8 && !this.roared) { this.roared = true; Sfx.roar(); Sfx.caw(); G.addShake(16); G.text(this.x, this.y - 140, 'KNEEL, GILDED THING!', '#e07aff', 34, { font: F_TITLE, max: 2 }); }
        if (this.st <= 0) this.state = 'idle';
        break;
      case 'idle': {
        const tx = clamp(p.cx - this.face * 220, this.left(), this.right());
        this.vx = approach(this.vx, clamp((tx - this.x) * 1.4, -260, 260), 600 * dt);
        this.x = clamp(this.x + this.vx * dt, this.left(), this.right());
        this.y = lerp(this.y, this.ty + Math.sin(this.t * 1.8) * 30, 1 - Math.exp(-dt * 3));
        this.atkCd -= dt * (this.phase === 3 ? 1.2 : this.phase === 2 ? 1.05 : 1);
        if (this.atkCd <= 0 && !p.dead) this.choose();
        break;
      }
      case 'feathers':
        this.st -= dt;
        if (this.st <= 0) {
          if (this.vol-- <= 0) { this.state = 'idle'; this.atkCd = 1.9; break; }
          this.st = 0.55;
          const n = 3 + this.phase, hx = this.x + this.face * 60, hy = this.y - 95, base = Math.atan2(p.cy - hy, p.cx - hx);
          for (let i = 0; i < n; i++) G.eshots.push(new EShot('feather', hx, hy, base + (i - (n - 1) / 2) * 0.17, 360 + this.phase * 20));
          Sfx.slash(); Sfx.caw();
        }
        break;
      case 'diveWind':
        this.st -= dt; this.y = lerp(this.y, A.floorY - 70, 1 - Math.exp(-dt * 5));
        this.x = lerp(this.x, this.diveFrom, 1 - Math.exp(-dt * 5));
        if (this.st <= 0) { this.state = 'dive'; this.vx = this.face * (900 + this.phase * 100); Sfx.dash(); Sfx.roar(); }
        break;
      case 'dive':
        this.x += this.vx * dt;
        if (Math.random() < 0.9) P({ kind: 'streak', x: this.x, y: this.y + rand(-50, 50), vx: -this.face * 300, vy: 0, life: 0.2, size: 140, col: '#c070e0', add: true });
        if ((this.face > 0 && this.x > this.right()) || (this.face < 0 && this.x < this.left())) { this.state = 'idle'; this.atkCd = 1.7; if (this.dives-- > 0) { this.state = 'diveWind'; this.st = 0.45; this.face *= -1; this.diveFrom = this.x; } }
        this.contactCheck(1);
        break;
      case 'summon':
        this.st -= dt;
        if (!this.summoned && this.st < 0.6) {
          this.summoned = true;
          const list = this.phase >= 2 ? ['brute', 'swan'] : ['swan', 'crow'];
          list.forEach((tp, i) => { const x = clamp(this.x + (i - 1) * 220, (A.x0 + 3) * TS, (A.x1 - 2) * TS); for (const e of spawnEnemy(tp, x, A.floorY)) { e.spawnT = 0.6; e.aggro = true; G.fx.push({ type: 'warp', x: e.cx, y: e.y + e.h, t: 0, max: 0.6 }); } });
          G.text(this.x, this.y - 140, 'RISE, MY FLOCK!', '#e07aff', 30);
        }
        if (this.st <= 0) { this.state = 'idle'; this.atkCd = 2; }
        break;
      case 'rain':
        this.st -= dt; this.rT -= dt;
        if (this.rT <= 0 && this.st > 0.6) { this.rT = 0.42; const x = Math.random() < 0.4 ? p.cx + rand(-50, 50) : rand((A.x0 + 2) * TS, (A.x1 - 1) * TS); G.eshots.push(new EShot('rock', x, G.cam.y - 30, Math.PI / 2, 60, { grav: 1500, style: 'dark' })); }
        if (this.st <= 0) { this.state = 'idle'; this.atkCd = 1.4; }
        break;
      case 'hymn':
        this.st -= dt; this.y = lerp(this.y, this.ty - 30, 1 - Math.exp(-dt * 3));
        if (this.st <= 1.6 && !this.sang) { this.sang = true; for (let i = 0; i < 2; i++) setTimeout(() => { if (this.alive()) { G.eshots.push(new EShot('ring', this.x, this.y, 0, 0)); Sfx.roar(); G.addShake(8); } }, i * 900); G.text(this.x, this.y - 150, 'DASH THROUGH THE HYMN!', '#ffe27a', 24, { max: 2 }); }
        if (this.st <= 0) { this.state = 'idle'; this.atkCd = 1.2; }
        break;
      case 'stagger': this.stagger -= dt; this.y = lerp(this.y, A.floorY - 90, 1 - Math.exp(-dt * 3)); if (this.stagger <= 0) { this.state = 'idle'; this.atkCd = 0.6; } break;
      case 'dying': this.dyingUpdate(dt); this.y += 40 * dt; break;
    }
    if (this.state !== 'dive') this.contactCheck(1);
  }
  choose() {
    const minions = G.enemies.filter((e) => !e.dead).length;
    let opts = ['feathers', 'dive', 'feathers'];
    if (minions < 3) opts.push('summon');
    if (this.phase >= 2) opts.push('rain', 'dive');
    if (this.phase >= 3) opts.push('hymn');
    opts = opts.filter((o) => o !== this.last); const a = pick(opts); this.last = a;
    if (a === 'feathers') { this.state = 'feathers'; this.st = 0.6; this.vol = 1 + Math.ceil(this.phase / 2); }
    if (a === 'dive') { const p = G.player; this.face = p.cx > this.x ? 1 : -1; this.diveFrom = this.face > 0 ? this.left() : this.right(); this.state = 'diveWind'; this.st = 1.0; this.dives = Math.min(1, this.phase - 1); G.text(this.x, this.y - 140, '!!', '#ff5a3a', 44, { max: 0.7 }); }
    if (a === 'summon') { this.state = 'summon'; this.st = 1.3; this.summoned = false; Sfx.roar(); }
    if (a === 'rain') { this.state = 'rain'; this.st = 2.2; this.rT = 0.3; G.text(this.x, this.y - 140, 'THE SKY FALLS!', '#ff9a5a', 28); }
    if (a === 'hymn') { this.state = 'hymn'; this.st = 2.6; this.sang = false; }
  }
}
// ---------- SISTER IGNATIA, the Pyre Abbess (miniboss) ----------
class Ignatia extends Abbess {
  constructor(A) { super(A); this.name = 'Sister Ignatia'; this.sub = 'The Pyre Abbess'; this.col = ['#ff8a3a', '#7a1a08']; this.hp = this.maxHp = 340; this.fire = true; this.trailT = 0; }
  update(dt) {
    super.update(dt);
    if (Math.random() < 0.5) P({ kind: 'fire', x: this.cx + rand(-20, 20), y: this.y + rand(10, this.h), vx: rand(-20, 20), vy: -rand(60, 160), life: rand(0.3, 0.6), size: rand(8, 14), drag: 1, add: true });
    if (this.state === 'dash') { this.trailT -= dt; if (this.trailT <= 0) { this.trailT = 0.07; G.eshots.push(new EShot('flamepatch', this.cx, this.A.floorY, 0, 0)); } }
  }
}
// ---------- HERESIARCH HERONIMUS, Prophet of the Broken Halo (final boss) ----------
class Heron extends BossBase {
  constructor(A) {
    super(A, 800); this.name = 'Heresiarch Heronimus'; this.sub = 'Prophet of the Broken Halo'; this.col = ['#e0583a', '#5a0a10'];
    this.w = 86; this.h = 262; this.x = A.spawnX * TS - 43; this.y = A.floorY - this.h; this.face = -1; this.st = 2.8; this.alpha = 0; this.walkPh = 0;
  }
  box() { return { x: this.x + 6, y: this.y + 50, w: this.w - 12, h: this.h - 50 }; }
  dyingGib(x, y) { feathers(x, y, 6, '#d8d0c0'); sparks(x, y, 8, '#c070ff'); }
  finalGibs() { feathers(this.cx, this.cy, 60, '#d8d0c0'); blood(this.cx, this.cy, 30, 0); for (let i = 0; i < 5; i++) gib(this.cx, this.cy, 'chunk', { col: C.robe, size: rand(8, 12) }); sparks(this.cx, this.cy, 40, '#c070ff', 700); }
  staffTip() { return { x: this.cx + this.face * 56, y: this.y - 34 }; }
  update(dt) {
    this.t += dt; this.flash -= dt; this.contactCd -= dt;
    const p = G.player, A = this.A;
    this.phaseCheck(0.6, 0.3, ['THE HALO SHATTERS!', 'WITNESS THE TRUE FAITH!']);
    if (Math.random() < 0.25) { const s = this.staffTip(); P({ kind: 'smoke', x: s.x + rand(-6, 6), y: s.y + 20, vx: rand(-20, 20), vy: -40, life: 1.2, size: 10, drag: 1, col: 'rgba(170,110,200,' }); }
    switch (this.state) {
      case 'intro':
        this.st -= dt; this.alpha = clamp(1 - (this.st - 1.2) / 1.2, 0, 1);
        if (Math.random() < 0.6) smoke(this.cx + rand(-40, 40), this.y + rand(40, this.h), 1, 24, 'rgba(120,60,140,');
        if (this.st < 1.2 && !this.spoke) { this.spoke = true; Sfx.chant(); G.text(this.cx, this.y - 30, 'THY GOD IS A LIE, LITTLE GOOSE.', '#e080ff', 28, { font: F_TITLE, max: 2 }); }
        if (this.st <= 0) this.state = 'idle';
        break;
      case 'idle': {
        this.face = p.cx > this.cx ? 1 : -1;
        const d = Math.abs(p.cx - this.cx), want = d > 420 ? this.face : d < 240 ? -this.face : 0;
        this.vx = approach(this.vx, want * (80 + this.phase * 20), 300 * dt);
        this.x = clamp(this.x + this.vx * dt, this.left(), this.right());
        if (Math.abs(this.vx) > 10) this.walkPh += dt * 4;
        this.atkCd -= dt * (this.phase === 3 ? 1.25 : 1);
        if (this.atkCd <= 0 && !p.dead) this.choose();
        break;
      }
      case 'sweepWind': this.st -= dt; this.vx = 0; if (this.st <= 0) { this.state = 'sweep'; this.st = 0.3; Sfx.whoosh(true); this.hitDone = false; } break;
      case 'sweep': {
        this.st -= dt;
        const hb = { x: this.face > 0 ? this.cx : this.cx - 210, y: this.y + 30, w: 210, h: this.h - 30 };
        if (!this.hitDone && !p.dead && overlap(hb, p)) { p.hurt(2, this.cx); this.hitDone = true; }
        if (this.st <= 0) { this.state = 'recover'; this.st = 0.7; G.addShake(6); for (const d of [this.face]) G.eshots.push(new EShot('wave', this.cx + d * 120, A.floorY, d > 0 ? 0 : Math.PI, 500, { style: 'dark' })); }
        break;
      }
      case 'pillars':
        this.st -= dt; this.vx = 0;
        if (!this.cast && this.st < 0.5) {
          this.cast = true; Sfx.chant(); const n = 3 + this.phase;
          for (let i = 0; i < n; i++) { const x = clamp(p.cx + (i - (n - 1) / 2) * 150 + rand(-20, 20), (A.x0 + 2) * TS, (A.x1 - 1) * TS); G.eshots.push(new EShot('pillar', x, A.floorY, 0, 0, { warn: 0.95 + i * 0.08 })); }
        }
        if (this.st <= 0) { this.state = 'idle'; this.atkCd = 1.6; }
        break;
      case 'hex':
        this.st -= dt; this.vx = 0;
        if (!this.cast && this.st < 0.4) {
          this.cast = true; Sfx.hex(); const s = this.staffTip(), n = 3 + this.phase, base = Math.atan2(p.cy - s.y, p.cx - s.x);
          for (let i = 0; i < n; i++) G.eshots.push(new EShot('hex', s.x, s.y, base + (i - (n - 1) / 2) * 0.3, 220));
        }
        if (this.st <= 0) { this.state = 'idle'; this.atkCd = 1.5; }
        break;
      case 'vanish':
        this.st -= dt; this.alpha = clamp(this.st / 0.4, 0, 1);
        if (this.st <= 0) {
          this.x = clamp(p.cx + (p.cx < (A.x0 + A.x1) * TS / 2 ? 320 : -320) - this.w / 2, this.left(), this.right());
          smoke(this.cx, this.cy, 14, 30, 'rgba(120,60,140,'); this.state = 'appear'; this.st = 0.4; Sfx.whoosh(true);
        }
        break;
      case 'appear': this.st -= dt; this.alpha = 1 - clamp(this.st / 0.4, 0, 1); if (this.st <= 0) { this.alpha = 1; this.state = 'hex'; this.st = 0.7; this.cast = false; } break;
      case 'summon':
        this.st -= dt;
        if (!this.cast && this.st < 0.6) {
          this.cast = true; Sfx.chant();
          for (const [tp, dx] of [['zealot', -200], ['preacher', 200]]) { const x = clamp(this.cx + dx, (A.x0 + 3) * TS, (A.x1 - 2) * TS); for (const e of spawnEnemy(tp, x, A.floorY)) { e.spawnT = 0.6; e.aggro = true; G.fx.push({ type: 'warp', x: e.cx, y: e.y + e.h, t: 0, max: 0.6 }); } }
          G.text(this.cx, this.y - 30, 'RISE, FAITHFUL!', '#e080ff', 28);
        }
        if (this.st <= 0) { this.state = 'idle'; this.atkCd = 2; }
        break;
      case 'recover': this.st -= dt; if (this.st <= 0) { this.state = 'idle'; this.atkCd = 1.1; } break;
      case 'stagger': this.stagger -= dt; this.vx = 0; if (this.stagger <= 0) { this.state = 'idle'; this.atkCd = 0.6; } break;
      case 'dying': this.dyingUpdate(dt); break;
    }
    if (this.alpha > 0.5) this.contactCheck(1);
  }
  alive() { return super.alive() && this.state !== 'vanish' && this.state !== 'appear'; }
  choose() {
    const p = G.player, close = Math.abs(p.cx - this.cx) < 230;
    let opts = close ? ['sweep', 'sweep', 'vanish'] : ['pillars', 'hex', 'vanish'];
    if (this.phase >= 2 && G.enemies.filter((e) => !e.dead).length < 2) opts.push('summon');
    if (this.phase >= 3) opts.push('pillars');
    opts = opts.filter((o) => o !== this.last); const a = pick(opts); this.last = a;
    if (a === 'sweep') { this.state = 'sweepWind'; this.st = 0.65; this.face = p.cx > this.cx ? 1 : -1; }
    if (a === 'pillars') { this.state = 'pillars'; this.st = 1.0; this.cast = false; G.text(this.cx, this.y - 20, 'BURN!', '#ff6a5a', 32, { max: 0.8 }); }
    if (a === 'hex') { this.state = 'hex'; this.st = 0.8; this.cast = false; }
    if (a === 'vanish') { this.state = 'vanish'; this.st = 0.4; smoke(this.cx, this.cy, 14, 30, 'rgba(120,60,140,'); }
    if (a === 'summon') { this.state = 'summon'; this.st = 1.2; this.cast = false; }
  }
}
const BOSS_TYPES = { krumb: Krumb, abbess: Abbess, walker: Walker, blackswan: BlackSwan, ignatia: Ignatia, heron: Heron };
