'use strict';
// MOR'KRUMB, THE LEAVENED ONE: Daemon-Crust of the Ninefold Bakery.
class Boss {
  constructor(A) {
    this.A = A; this.x = A.spawnX * TS; this.y = -260; this.ty = A.spawnY;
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
      this.phaseShown = this.phase; this.state = 'roar'; this.st = 1.3; Sfx.roar(); G.addShake(12);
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
          G.onBossDead();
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
