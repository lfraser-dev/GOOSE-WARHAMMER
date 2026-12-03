'use strict';
// HUD, title, crusade map + armoury, pause / death / level-clear screens.
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
const MAP_NODES = [[110, 615], [290, 600], [480, 595], [655, 495], [480, 425], [290, 410], [125, 300], [310, 215], [590, 205]];
let uiRects = [];
const clickIn = (r) => Input.mLHit && Input.mx >= r.x && Input.mx <= r.x + r.w && Input.my >= r.y && Input.my <= r.y + r.h;
const hoverIn = (r) => Input.mx >= r.x && Input.mx <= r.x + r.w && Input.my >= r.y && Input.my <= r.y + r.h;
function fakeHolder(kind) { return { muzzle: 0, anim: Game.t, charge: kind === 'lance' ? 0.6 + Math.sin(Game.t * 3) * 0.3 : 0, spinPhase: Game.t * 2, shootCd: 0 }; }
function miniFoe(type, x, y, s) {
  const proto = { swan: Swan, pigeon: Pigeon, rat: Rat, servo: Servo, brute: Brute, crow: Crow, duck: Duck, preacher: Preacher, zealot: Zealot }[type];
  const e = Object.create(proto.prototype);
  Object.assign(e, { w: { swan: 30, pigeon: 36, rat: 22, servo: 30, brute: 44, crow: 34, duck: 24, preacher: 32, zealot: 28 }[type], h: { swan: 58, pigeon: 44, rat: 16, servo: 26, brute: 76, crow: 26, duck: 26, preacher: 66, zealot: 58 }[type], face: -1, t: Game.t + x, flash: 0, stun: 0, state: 'patrol', vx: 0, onGround: true, id: 50 + x, aimA: Math.PI, shieldDown: 0, fuse: 0, burn: 0 });
  e.x = -e.w / 2; e.y = -e.h;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ENEMY_DRAW[type](ctx, e); ctx.restore();
}

// ---------- HUD ----------
function drawHUD() {
  const p = G.player, t = G.time;
  ART.boil = Math.floor(t * 9);
  if (G.cine) { drawCine(); return; }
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
  for (let i = 0; i < p.maxHp; i++) {
    const x = 128 + i * 31, y = 42, full = i < p.hp;
    const pulse = full && p.hp <= 2 ? Math.sin(t * 10) * 1.5 : 0;
    if (full) { cel(ctx, ePts(x, y, 13 + pulse, 13 + pulse, 9), '#c42a20', '#7a120c', { seed: 300 + i, smooth: true, lw: 3 }); circ(ctx, x, y, 6, '#8e1810', 0); star(ctx, x, y, 4, 1.6, 4, 0.3, '#e0584a'); }
    else circ(ctx, x, y, 11, '#2a1f1c', 3);
  }
  const zx = 116, zy = 70, zw = 248, zh = 18, full = p.zeal >= 1;
  cel(ctx, [[zx - 4, zy - 4], [zx + zw + 4, zy - 4], [zx + zw + 4, zy + zh + 4], [zx - 4, zy + zh + 4]], '#2a1c18', '#1a100c', { seed: 330, lw: 3.5, j: 0.4 });
  const zg = ctx.createLinearGradient(zx, 0, zx + zw, 0); zg.addColorStop(0, '#8c6a1e'); zg.addColorStop(1, full ? '#fff4c0' : '#ffd36a');
  ctx.fillStyle = zg; ctx.fillRect(zx, zy, zw * p.zeal, zh);
  if (full) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, zx + zw / 2, zy + zh / 2, 160, `rgba(255,210,100,${0.3 + Math.sin(t * 8) * 0.15})`); ctx.restore(); }
  txt(ctx, 'ZEAL', zx + 8, zy + zh / 2 + 1, 18, '#f4e6c0', 'left');
  if (full) txt(ctx, 'Q • HOLY HONK!', zx + zw + 14, zy + zh / 2, 22 + Math.sin(t * 8) * 2, '#ffe27a', 'left');
  txt(ctx, 'E • HONK', zx, zy + 40, 17, p.honkCd <= 0 ? '#ffffff' : '#6a5f58', 'left');
  if (p.rage > 0) txt(ctx, 'WRATH  ' + p.rage.toFixed(1) + 's', zx + 100, zy + 40, 20, '#ffd36a', 'left');
  // weapon panel
  const wx = 20, wy = VH - 100;
  const psx = p.cx - G.cam.x, psy = p.y - G.cam.y;
  ctx.save(); if (psx < wx + 330 && psy + p.h > wy - 20) ctx.globalAlpha = 0.3;
  cel(ctx, [[wx, wy], [wx + 310, wy - 2], [wx + 312, wy + 84], [wx - 2, wy + 86]], 'rgba(30,20,16,0.85)', 'rgba(16,10,8,0.85)', { seed: 340, lw: 3.5, j: 0.6 });
  ctx.save(); ctx.translate(wx + 22, wy + 34); ctx.scale(1.05, 1.05); ART.flash = false; drawGun(ctx, p.ranged, Object.assign({}, p, { muzzle: 0 })); ctx.restore();
  txt(ctx, RANGED[p.ranged].name, wx + 112, wy + 16, 20, '#ffd36a', 'left');
  const hb = { x: wx + 112, y: wy + 30, w: 184, h: 9 };
  ctx.fillStyle = '#1a100c'; ctx.fillRect(hb.x, hb.y, hb.w, hb.h);
  const charging = p.ranged === 'lance' && p.charge > 0, bar = charging ? p.charge : p.heat;
  ctx.fillStyle = charging ? '#7ac8ff' : p.overheat ? (Math.sin(t * 20) > 0 ? '#ff3a1a' : '#802010') : p.heat > 0.7 ? '#ff7a2a' : '#c9a050';
  ctx.fillRect(hb.x, hb.y, hb.w * bar, hb.h); ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.strokeRect(hb.x, hb.y, hb.w, hb.h);
  txt(ctx, p.overheat ? 'OVERHEAT' : p.ranged === 'lance' ? 'HOLD TO CHARGE' : p.ranged === 'gatling' ? `SPIN ${Math.round(p.spin * 100)}%` : 'HEAT', hb.x, wy + 52, 14, p.overheat ? '#ff6a4a' : '#bfae8e', 'left');
  txt(ctx, '\u2694 ' + MELEE[p.melee].name, hb.x, wy + 72, 16, '#e6d6b6', 'left');
  ctx.restore();
  txt(ctx, G.stats.score.toLocaleString(), VW - 26, 38, 38, '#f4e6c0', 'right', F_TITLE);
  txt(ctx, `HERETICS PURGED  ${G.stats.kills}`, VW - 26, 72, 19, '#c9b48a', 'right');
  if (G.combo >= 2) {
    const sc = 1 + Math.max(0, G.comboT - 2.7) * 1.4;
    ctx.save(); ctx.translate(VW - 30, 124); ctx.rotate(-0.06); ctx.scale(sc, sc);
    txt(ctx, 'x' + G.combo, 0, 0, 62, G.combo >= 5 ? '#ffd36a' : '#ff5a3a', 'right', F_TITLE); ctx.restore();
    txt(ctx, G.combo >= 8 ? 'EXCOMMUNICATUS!' : G.combo >= 5 ? 'RIGHTEOUS FURY' : 'PURGE STREAK', VW - 30, 166, 19, '#f4e6c0', 'right');
    ctx.fillStyle = '#ffd36a'; ctx.fillRect(VW - 30 - 140 * (G.comboT / 3), 180, 140 * (G.comboT / 3), 4);
  }
  const b = G.boss;
  if (b && !b.dead && b.state !== 'intro') {
    const bx = 470, by = 52, bw = 580, bh = 18, f = Math.max(0, b.hp / b.maxHp);
    b.hpLag = b.hpLag === undefined ? f : (b.hpLag > f ? Math.max(f, b.hpLag - 0.004) : f);
    txt(ctx, b.name, bx + bw / 2, by - 24, 28, '#f0d8f4', 'center', F_TITLE);
    cel(ctx, [[bx - 8, by - 7], [bx + bw + 8, by - 7], [bx + bw + 8, by + bh + 7], [bx - 8, by + bh + 7]], '#3a2a20', '#1a100c', { seed: 360, lw: 4, j: 0.4 });
    ctx.fillStyle = '#120a08'; ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = '#f4e6c0'; ctx.fillRect(bx, by, bw * b.hpLag, bh);
    const bg = ctx.createLinearGradient(0, by, 0, by + bh); bg.addColorStop(0, lighten(b.col[0]) || b.col[0]); bg.addColorStop(0.5, b.col[0]); bg.addColorStop(1, b.col[1]);
    ctx.fillStyle = bg; ctx.fillRect(bx, by, bw * f, bh);
    if (b.flash > 0) { ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(bx, by, bw * f, bh); }
    for (const m of b instanceof BlackSwan ? [0.65, 0.3] : b instanceof Krumb || b instanceof Heron ? [0.6, 0.3] : [0.5]) { ctx.fillStyle = INK; ctx.fillRect(bx + bw * m - 2, by - 3, 4, bh + 6); }
    ctx.lineWidth = 3; ctx.strokeStyle = C.gold; ctx.strokeRect(bx - 3, by - 3, bw + 6, bh + 6);
    for (const [sx, m] of [[bx - 26, 1], [bx + bw + 26, -1]]) { ctx.save(); ctx.translate(sx, by + bh / 2); ctx.scale(m, 1); drawGooseSkull(ctx, -4, 0, 1.15, C.gold, C.goldS); ctx.restore(); }
  }
  const bn = G.bannerObj;
  if (bn) {
    const k = bn.t / bn.max, a = k < 0.12 ? k / 0.12 : k > 0.8 ? (1 - k) / 0.2 : 1, sc = bn.t < 0.3 ? easeOutBack(bn.t / 0.3) : 1;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(VW / 2, 210); ctx.scale(sc, sc);
    ctx.fillStyle = 'rgba(10,5,5,0.55)'; ctx.fillRect(-VW / 2, -52, VW, 100);
    line(ctx, [[-380, -50], [380, -50]], 3, C.gold, 1, 0.4); line(ctx, [[-380, 46], [380, 46]], 3, C.gold, 2, 0.4);
    txt(ctx, bn.title, 0, -12, bn.title.length > 26 ? 40 : 52, '#f2d27a', 'center', F_TITLE);
    txt(ctx, bn.sub, 0, 28, 22, '#e6d6b6');
    ctx.restore();
  }
  if (Input.mouseActive && Game.state === 'play') {
    const mx = Input.mx, my = Input.my;
    ctx.save(); ctx.translate(mx, my);
    ctx.beginPath(); ctx.arc(0, 0, 11, 0, TAU); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 2.5; ctx.strokeStyle = p.overheat ? '#ff4a2a' : C.gold; ctx.stroke();
    for (const a of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) { ctx.beginPath(); ctx.moveTo(Math.cos(a) * 6, Math.sin(a) * 6); ctx.lineTo(Math.cos(a) * 16, Math.sin(a) * 16); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 2; ctx.strokeStyle = '#f4e6c0'; ctx.stroke(); }
    const ring = p.ranged === 'lance' && p.charge > 0 ? p.charge : p.heat;
    if (ring > 0.01) { ctx.beginPath(); ctx.arc(0, 0, 21, -Math.PI / 2, -Math.PI / 2 + TAU * ring); ctx.lineWidth = 5; ctx.strokeStyle = p.ranged === 'lance' && p.charge > 0 ? '#7ac8ff' : p.overheat ? '#ff3a1a' : p.heat > 0.7 ? '#ff7a2a' : '#ffd36a'; ctx.stroke(); }
    ctx.restore();
  }
}
function controlsList(x, y, size = 20) {
  const rows = [
    ['A / D', 'March'], ['SPACE', 'Jump • again to flap • hold to glide'], ['S + SPACE', 'Drop through girders'],
    ['MOUSE', 'Aim'], ['LEFT CLICK / K', 'Fire your gun'], ['RIGHT CLICK / J', 'Melee combo (parries shots)'],
    ['SHIFT / L', 'Dash'], ['E', 'HONK (stun + reflect)'], ['Q', 'HOLY HONK (full zeal)'], ['ESC', 'Pause'], ['M', 'Mute'],
  ];
  rows.forEach(([k, v], i) => { txt(ctx, k, x, y + i * (size + 7), size, '#ffd36a', 'right'); txt(ctx, v, x + 16, y + i * (size + 7), size, '#e6d6b6', 'left'); });
}
// ---------- main menu ----------
const Opts = { d: { music: true, shake: true }, load() { try { Object.assign(this.d, JSON.parse(localStorage.getItem('gf-opts') || '{}')); } catch (e) { /* defaults */ } }, write() { try { localStorage.setItem('gf-opts', JSON.stringify(this.d)); } catch (e) { /* private */ } } };
function menuItems() {
  const has = Save.d.cleared > 0, it = [{ id: 'go', label: has ? 'Continue the Crusade' : 'Begin the Crusade' }];
  if (has) it.push({ id: 'new', label: 'New Crusade' });
  it.push({ id: 'controls', label: 'Controls' }, { id: 'options', label: 'Options' });
  return it;
}
function menuAct(id) {
  Sfx.init(); Sfx.click();
  if (id === 'go') { if (Save.d.cleared === 0) { Sfx.bell(); startLevel(0); } else { Game.state = 'map'; Game.sel = Math.min(Save.d.cleared, LEVELS.length - 1); Game.t = 0; } }
  else if (id === 'new') Game.panel = 'confirm';
  else Game.panel = id;
}
function updateTitle(dt) {
  G.time += dt;
  const I = Input;
  if (Game.panel) {
    if (Game.panel === 'options') {
      const n = 3;
      if (I.hit('up')) { Game.optSel = (Game.optSel + n - 1) % n; Sfx.click(); }
      if (I.hit('down')) { Game.optSel = (Game.optSel + 1) % n; Sfx.click(); }
      let act = I.hit('confirm') || I.hit('left') || I.hit('right') ? Game.optSel : -1;
      for (const r of uiRects) if (clickIn(r) && r.act === 'opt') act = r.i;
      if (act === 0) { Sfx.init(); Sfx.toggleMute(); }
      if (act === 1) { Opts.d.music = !Opts.d.music; Sfx.setMusic(Opts.d.music); }
      if (act === 2) { Opts.d.shake = !Opts.d.shake; G.addShake(10); }
      if (act >= 0) { Opts.write(); Sfx.click(); }
    }
    if (Game.panel === 'confirm') {
      if (I.hits.has('KeyY') || uiRects.some((r) => r.act === 'yes' && clickIn(r))) { Save.d.cleared = 0; Save.d.best = {}; Save.d.ranged = 'bolter'; Save.d.melee = 'chainsword'; Save.write(); Game.panel = null; Sfx.bell(); startLevel(0); return; }
      if (I.hits.has('KeyN') || uiRects.some((r) => r.act === 'no' && clickIn(r))) { Game.panel = null; Sfx.click(); return; }
    }
    if (I.hits.has('Escape') || I.hits.has('Backspace') || I.padHits.has(1) || (Game.panel !== 'options' && Game.panel !== 'confirm' && (I.hit('confirm') || I.mLHit))) { Game.panel = null; Sfx.click(); }
    return;
  }
  const items = menuItems();
  Game.menuSel = clamp(Game.menuSel || 0, 0, items.length - 1);
  if (I.hit('up')) { Game.menuSel = (Game.menuSel + items.length - 1) % items.length; Sfx.init(); Sfx.click(); }
  if (I.hit('down')) { Game.menuSel = (Game.menuSel + 1) % items.length; Sfx.init(); Sfx.click(); }
  for (const r of uiRects) if (r.act === 'menu') { if (hoverIn(r) && Game.lastMx !== I.mx + ',' + I.my) Game.menuSel = r.i; if (clickIn(r)) { menuAct(items[r.i].id); return; } }
  Game.lastMx = I.mx + ',' + I.my;
  if (I.hits.has('Enter') || I.hits.has('Space') || I.padHits.has(0) || I.padHits.has(9)) menuAct(items[Game.menuSel].id);
}
function logo(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, 0, 30, 330, 'rgba(255,190,90,0.22)'); ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.55; drawHeraldry(ctx, 0, 40, 3.2, '#5a3a14', '#3a240a'); ctx.restore();
  const lineTxt = (str, yy, size) => {
    ctx.font = `${size}px ${F_TITLE}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.lineWidth = size * 0.2; ctx.strokeStyle = INK; ctx.strokeText(str, 4, yy + 5); ctx.strokeText(str, 0, yy);
    const g = ctx.createLinearGradient(0, yy - size * 0.5, 0, yy + size * 0.5);
    g.addColorStop(0, '#fff4c8'); g.addColorStop(0.45, '#f2c45a'); g.addColorStop(0.55, '#b8822a'); g.addColorStop(1, '#f7d27a');
    ctx.fillStyle = g; ctx.fillText(str, 0, yy);
    ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,250,220,0.7)'; ctx.strokeText(str, -1, yy - 1);
  };
  lineTxt('The Gilded', -44, 88); lineTxt('Flock', 58, 108);
  line(ctx, [[-250, 120], [-40, 120]], 4, C.gold, 3, 0.5); line(ctx, [[40, 120], [250, 120]], 4, C.gold, 4, 0.5);
  drawGooseSkull(ctx, -6, 120, 1.1, C.gold, C.goldS);
  txt(ctx, 'A  PENITENT’S  CRUSADE', 0, 152, 26, '#e6d6b6');
  ctx.restore();
}
function drawTitle() {
  const t = Game.t; uiRects = [];
  ART.boil = Math.floor(t * 8);
  World.theme = THEMES.cathedral; setBackgrounds('cathedral');
  drawBackground(200 + t * 14, 336);
  // the cliff + the hero
  ctx.fillStyle = 'rgba(10,5,5,0.35)'; ctx.fillRect(0, 0, VW, VH);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, 330, 400, 380, 'rgba(255,180,80,0.28)'); ctx.restore();
  cel(ctx, [[-20, 730], [-20, 560], [80, 520], [190, 540], [300, 506], [420, 520], [520, 560], [600, 610], [640, 730]], '#3e3228', '#1e1814', { seed: 3, lw: 6, j: 1.5, dx: 8, dy: -10 });
  cel(ctx, [[140, 560], [260, 540], [380, 548], [470, 572], [300, 584]], '#5a4b3c', '#3e3228', { seed: 4, lw: 4, j: 1 });
  for (let i = 0; i < 5; i++) drawGooseSkull(ctx, 60 + i * 110 + hash(i) * 20, 600 + Math.abs(hash(i + 3)) * 60, 0.9, '#8a7a62', '#5a4b3c');
  const hero = { anim: t, face: 1, vx: 120 + Math.sin(t) * 40, vy: 0, onGround: true, runPhase: 0, aim: -0.3 + Math.sin(t * 0.7) * 0.06, sqx: 1, sqy: 1 + Math.sin(t * 2.2) * 0.01, glide: false, flapT: 0, honkT: Math.sin(t * 0.45) > 0.97 ? 1 : 0, muzzle: 0, hurtFlash: 0, ranged: Save.d.ranged, melee: Save.d.melee, wind: 1 };
  drawGoose(ctx, hero, 300, 552, 2.6);
  for (let i = 0; i < 18; i++) { const k = (t * 0.25 + i / 18) % 1; ctx.save(); ctx.translate(-40 + k * 1400, 120 + ((i * 97) % 500) + Math.sin(t * 2 + i) * 20); ctx.rotate(t * 3 + i); ctx.globalAlpha = 0.7 * Math.sin(k * Math.PI); ctx.beginPath(); ctx.ellipse(0, 0, 7, 2.5, 0, 0, TAU); ctx.fillStyle = '#f4efe2'; ctx.fill(); ctx.restore(); }
  // right side: logo + menu
  const g = ctx.createLinearGradient(640, 0, VW, 0); g.addColorStop(0, 'rgba(8,4,4,0)'); g.addColorStop(0.35, 'rgba(8,4,4,0.55)'); g.addColorStop(1, 'rgba(8,4,4,0.75)');
  ctx.fillStyle = g; ctx.fillRect(640, 0, 640, VH);
  logo(930, 150 + Math.sin(t * 1.2) * 3, 1);
  if (!Game.panel) {
    const items = menuItems();
    items.forEach((it, i) => {
      const y = 372 + i * 66, sel = i === Game.menuSel, R = { x: 730, y: y - 28, w: 400, h: 56, act: 'menu', i };
      uiRects.push(R);
      if (sel) {
        const wv = Math.sin(t * 6) * 2;
        cel(ctx, [[R.x - 10, R.y + 6], [R.x + R.w + 10, R.y + 2], [R.x + R.w - 6, R.y + R.h / 2], [R.x + R.w + 14, R.y + R.h - 2], [R.x - 14, R.y + R.h + 2], [R.x + 4, R.y + R.h / 2]], '#a5241a', '#5e130e', { seed: 900 + i, lw: 4, j: 1 });
        drawGooseSkull(ctx, R.x - 34 + wv, y, 1, C.gold, C.goldS);
        ctx.save(); ctx.scale(-1, 1); drawGooseSkull(ctx, -(R.x + R.w + 34) - wv, y, 1, C.gold, C.goldS); ctx.restore();
      }
      txt(ctx, it.label, R.x + R.w / 2, y + 2, sel ? 42 : 36, sel ? '#fff2d0' : '#c9b48a', 'center', F_TITLE);
    });
    txt(ctx, '↑ ↓  or  mouse to choose   •   ENTER  /  click  to select', 930, 660, 17, '#9a8f86');
    if (Save.d.cleared > 0) txt(ctx, `Levels cleansed: ${Save.d.cleared} / ${LEVELS.length}`, 930, 690, 17, '#c9b48a');
  } else drawMenuPanel();
  ctx.save(); ctx.translate(Input.mx, Input.my); shp(ctx, [[0, 0], [18, 8], [8, 10], [6, 20]], C.gold, { seed: 780, lw: 2.5, j: 0.2 }); ctx.restore();
}
function parchment(x, y, w, h, seed) {
  cel(ctx, [[x, y + 4], [x + w, y], [x + w + 4, y + h], [x - 2, y + h + 3]], '#e0cc9a', '#a8915e', { seed, lw: 5, j: 1.5, dx: -5, dy: -7 });
  circ(ctx, x + w - 18, y + h - 14, 13, C.red, 3);
}
function drawMenuPanel() {
  const t = Game.t;
  if (Game.panel === 'controls') {
    parchment(700, 250, 480, 410, 950);
    txt(ctx, 'The Rites of War', 940, 284, 38, '#3a2410', 'center', F_TITLE, 0);
    const rows = [['A / D', 'March'], ['SPACE', 'Jump, flap, hold to glide'], ['S + SPACE', 'Drop through girders'], ['MOUSE', 'Aim'], ['LEFT CLICK / K', 'Fire'], ['RIGHT CLICK / J', 'Melee combo, parries'], ['SHIFT / L', 'Dash'], ['E', 'HONK'], ['Q', 'HOLY HONK'], ['ESC', 'Pause']];
    rows.forEach(([k, v], i) => { txt(ctx, k, 920, 326 + i * 30, 20, '#7a1a12', 'right', F_HUD, 0); txt(ctx, v, 936, 326 + i * 30, 20, '#2a180c', 'left', F_HUD, 0); });
    txt(ctx, 'Gamepad works too', 940, 632, 17, '#5a4020', 'center', F_HUD, 0);
  } else if (Game.panel === 'options') {
    parchment(720, 300, 440, 300, 951);
    txt(ctx, 'Options', 940, 336, 40, '#3a2410', 'center', F_TITLE, 0);
    const rows = [['Sound', !Sfx.muted], ['Music', Opts.d.music], ['Screen shake', Opts.d.shake]];
    Game.optSel = Game.optSel || 0;
    rows.forEach(([k, on], i) => {
      const y = 400 + i * 58, R = { x: 760, y: y - 24, w: 360, h: 48, act: 'opt', i }; uiRects.push(R);
      if (i === Game.optSel || hoverIn(R)) { ctx.fillStyle = 'rgba(165,36,26,0.18)'; ctx.fillRect(R.x, R.y, R.w, R.h); }
      txt(ctx, k, 790, y, 28, '#2a180c', 'left', F_HUD, 0);
      cel(ctx, [[1010, y - 16], [1090, y - 16], [1090, y + 16], [1010, y + 16]], on ? '#5a8a2a' : '#6a2a20', on ? '#3a5a1a' : '#3a1410', { seed: 960 + i, lw: 3, j: 0.4 });
      txt(ctx, on ? 'ON' : 'OFF', 1050, y + 1, 22, '#fff2d0');
    });
    txt(ctx, 'ESC to return', 940, 580, 17, '#5a4020', 'center', F_HUD, 0);
  } else if (Game.panel === 'confirm') {
    parchment(720, 330, 440, 230, 952);
    txt(ctx, 'Abandon thy crusade?', 940, 376, 36, '#3a2410', 'center', F_TITLE, 0);
    txt(ctx, 'All progress and unlocked weapons will be lost.', 940, 420, 19, '#5a2a10', 'center', F_HUD, 0);
    const yes = { x: 770, y: 460, w: 160, h: 50, act: 'yes' }, no = { x: 950, y: 460, w: 160, h: 50, act: 'no' }; uiRects.push(yes, no);
    for (const [r, l, c] of [[yes, 'YES (Y)', '#a5241a'], [no, 'NO (N)', '#4a3a2a']]) { cel(ctx, [[r.x, r.y], [r.x + r.w, r.y], [r.x + r.w, r.y + r.h], [r.x, r.y + r.h]], hoverIn(r) ? '#d04a3a' : c, '#2a1410', { seed: r.x, lw: 3.5, j: 0.6 }); txt(ctx, l, r.x + r.w / 2, r.y + r.h / 2, 24, '#fff2d0'); }
  }
}
function drawPause() {
  ctx.fillStyle = 'rgba(8,4,4,0.78)'; ctx.fillRect(0, 0, VW, VH);
  txt(ctx, 'Paused', VW / 2, 110, 80, '#f2d27a', 'center', F_TITLE);
  txt(ctx, LEVELS[Game.level].name, VW / 2, 170, 26, '#e6d6b6');
  controlsList(VW / 2 - 10, 230, 22);
  txt(ctx, 'ESC  resume   •   R  restart level   •   X  quit   •   M  sound ' + (Sfx.muted ? 'OFF' : 'ON'), VW / 2, 640, 22, '#ffffff');
}
function drawDead() {
  const k = Math.min(1, Game.endT * 2);
  ctx.fillStyle = `rgba(40,0,0,${0.6 * k})`; ctx.fillRect(0, 0, VW, VH);
  ctx.save(); ctx.globalAlpha = k;
  txt(ctx, 'Thy Penance Is Unfinished', VW / 2, 280, 72, '#e04a3a', 'center', F_TITLE, 10);
  txt(ctx, `Deaths: ${G.stats.deaths}   •   Heretics purged: ${G.stats.kills}`, VW / 2, 360, 26, '#e6d6b6');
  if (Game.endT > 0.6 && Math.sin(Game.t * 4) > -0.4) txt(ctx, 'SPACE  or  CLICK  to rise again at the last shrine', VW / 2, 440, 28, '#ffffff');
  txt(ctx, 'X  to retreat to the map', VW / 2, 486, 20, '#bfae8e');
  ctx.restore();
}
function drawClear() {
  const k = Math.min(1, Game.endT), ci = Game.clearInfo, s = ci.stats;
  ctx.fillStyle = `rgba(10,6,2,${0.75 * k})`; ctx.fillRect(0, 0, VW, VH);
  ctx.save(); ctx.globalAlpha = k;
  ctx.globalCompositeOperation = 'lighter'; glow(ctx, VW / 2, 150, 380, 'rgba(255,200,100,0.25)'); ctx.globalCompositeOperation = 'source-over';
  txt(ctx, ci.final ? 'The Crusade Is Complete' : 'Level Cleansed', VW / 2, 110, ci.final ? 80 : 90, '#f2d27a', 'center', F_TITLE, 12);
  txt(ctx, ci.final ? 'The Heresiarch is fallen and the broken halo is mended. The God-Gander is (almost) pleased.' : LEVELS[Game.level].name, VW / 2, 180, 26, '#e6d6b6');
  const m = Math.floor(s.time / 60), sec = Math.floor(s.time % 60);
  const rows = [['TIME', `${m}:${String(sec).padStart(2, '0')}`], ['HERETICS PURGED', s.kills], ['BEST PURGE STREAK', 'x' + s.bestCombo], ['DEATHS', s.deaths], ['SCORE', s.score.toLocaleString()]];
  rows.forEach(([a, b], i) => { txt(ctx, a, VW / 2 - 20, 250 + i * 40, 26, '#c9b48a', 'right'); txt(ctx, String(b), VW / 2 + 20, 250 + i * 40, 28, '#ffffff', 'left'); });
  const rn = { S: 'SAINTED', A: 'BEATIFIED', B: 'FAITHFUL', C: 'PENITENT' }[ci.rank];
  const rs = Game.endT < 1.2 ? 1 : easeOutBack(Math.min(1, (Game.endT - 1.2) / 0.4));
  if (Game.endT > 1.2) { ctx.save(); ctx.translate(VW / 2 + 330, 320); ctx.scale(rs, rs); txt(ctx, ci.rank, 0, 0, 150, '#ffd36a', 'center', F_TITLE, 14); txt(ctx, rn, 0, 90, 28, '#ffd36a'); ctx.restore(); }
  if (ci.unlocks.length) {
    txt(ctx, 'NEW IN THE ARMOURY', VW / 2, 490, 24, '#ff9a5a');
    txt(ctx, ci.unlocks.join('   •   '), VW / 2, 528, 32, '#ffe27a', 'center', F_TITLE);
  }
  if (ci.final) txt(ctx, 'Thank thee for playing, Penitent.', VW / 2, 580, 22, '#e6d6b6');
  if (Game.endT > 1.5 && Math.sin(Game.t * 4) > -0.4) txt(ctx, ci.final ? 'SPACE  or  CLICK  to return to the title' : 'SPACE  or  CLICK  to return to the crusade map', VW / 2, 650, 28, '#ffffff');
  ctx.restore();
}

function drawCine() {
  const c = G.cine, b = c.b, k = c.t / c.max;
  const bars = Math.min(1, c.t / 0.35, (c.max - c.t) / 0.35) * 78;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW, bars); ctx.fillRect(0, VH - bars, VW, bars);
  const inT = clamp((c.t - 0.5) / 0.45, 0, 1), outT = clamp((c.max - c.t) / 0.4, 0, 1), a = Math.min(inT, outT);
  if (a <= 0) return;
  const slide = (1 - easeOutBack(inT)) * -500;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(slide, 0);
  cel(ctx, [[60, 130], [760, 114], [740, 210], [40, 220]], '#8a1a14', '#4a0a08', { seed: 990, lw: 5, j: 3 });
  txt(ctx, (G.bossArena && G.bossArena.endsLevel ? '\u2620  BOSS  \u2620' : '\u2694  CHAMPION  \u2694'), 90, 98, 22, '#ffb0a0', 'left');
  txt(ctx, b.name, 90, 158, b.name.length > 22 ? 46 : 56, '#fff2d0', 'left', F_TITLE, 10);
  txt(ctx, b.sub || '', 96, 200, 24, '#f4d0b0', 'left');
  ctx.restore();
}
// ---------- crusade map + armoury ----------
function cycleWeapon(kind, dir) {
  const list = kind === 'ranged' ? Object.keys(RANGED) : Object.keys(MELEE), defs = kind === 'ranged' ? RANGED : MELEE;
  let i = list.indexOf(Save.d[kind]);
  for (let n = 0; n < list.length; n++) { i = (i + dir + list.length) % list.length; if (defs[list[i]].unlock <= Save.d.cleared) break; }
  Save.d[kind] = list[i]; Save.write(); Sfx.click();
}
function updateMap(dt) {
  const maxSel = Math.min(Save.d.cleared, LEVELS.length - 1);
  if (Input.hit('left')) { Game.sel = Math.max(0, Game.sel - 1); Sfx.click(); }
  if (Input.hit('right')) { Game.sel = Math.min(maxSel, Game.sel + 1); Sfx.click(); }
  if (Input.hit('up')) cycleWeapon('ranged', -1);
  if (Input.hit('down')) cycleWeapon('ranged', 1);
  if (Input.hits.has('KeyQ') || Input.padHits.has(4)) cycleWeapon('melee', -1);
  if (Input.hits.has('KeyE') || Input.padHits.has(5)) cycleWeapon('melee', 1);
  if (Input.hits.has('Escape')) { Game.state = 'title'; return; }
  for (const r of uiRects) if (clickIn(r)) {
    if (r.act === 'node') { Game.sel = r.i; Sfx.click(); }
    else if (r.act === 'r-') cycleWeapon('ranged', -1); else if (r.act === 'r+') cycleWeapon('ranged', 1);
    else if (r.act === 'm-') cycleWeapon('melee', -1); else if (r.act === 'm+') cycleWeapon('melee', 1);
    else if (r.act === 'go') { Sfx.bell(); startLevel(Game.sel); return; }
  }
  if (Input.hits.has('Enter') || Input.hits.has('Space') || Input.padHits.has(0) || Input.padHits.has(9)) { Sfx.bell(); startLevel(Game.sel); }
}
function drawMap() {
  const t = Game.t; ART.boil = Math.floor(t * 8); uiRects = [];
  ctx.drawImage(BG.sky, -100, -140);
  ctx.fillStyle = 'rgba(12,6,6,0.6)'; ctx.fillRect(0, 0, VW, VH);
  // parchment
  cel(ctx, [[34, 92], [762, 86], [770, 692], [30, 698]], '#d8c493', '#a8915e', { seed: 701, lw: 6, j: 2, dx: -6, dy: -8 });
  ctx.save(); ctx.globalAlpha = 0.18;
  for (let i = 0; i < 40; i++) { ctx.fillStyle = '#6a4a20'; ctx.beginPath(); ctx.ellipse(60 + Math.abs(hash(i)) * 680, 110 + Math.abs(hash(i + 40)) * 560, 20 + Math.abs(hash(i + 9)) * 50, 8 + Math.abs(hash(i + 3)) * 20, hash(i + 5), 0, TAU); ctx.fill(); }
  ctx.globalAlpha = 0.35; drawHeraldry(ctx, 640, 600, 1.4, '#6a4a20', '#6a4a20'); ctx.restore();
  txt(ctx, 'The Crusade', 398, 50, 58, '#f2d27a', 'center', F_TITLE, 10);
  txt(ctx, 'Hive-Shrine of Saint Gander', 398, 128, 22, '#3a2410', 'center', F_HUD, 0);
  // route
  for (let i = 0; i < MAP_NODES.length - 1; i++) {
    const [ax, ay] = MAP_NODES[i], [bx, by] = MAP_NODES[i + 1], done = i < Save.d.cleared;
    ctx.save(); ctx.setLineDash([10, 9]); ctx.lineDashOffset = done ? -t * 30 : 0;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo((ax + bx) / 2 + (i % 2 ? 60 : -60), (ay + by) / 2, bx, by);
    ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(40,24,10,0.6)'; ctx.stroke();
    ctx.lineWidth = 4; ctx.strokeStyle = done ? '#b8862a' : '#6a4a2a'; ctx.stroke();
    ctx.restore();
  }
  MAP_NODES.forEach(([x, y], i) => {
    const L = LEVELS[i], locked = i > Save.d.cleared, cleared = i < Save.d.cleared, sel = i === Game.sel, big = !!L.boss, r = big ? 44 : 34;
    const R = { x: x - r, y: y - r, w: r * 2, h: r * 2, act: 'node', i };
    if (!locked) uiRects.push(R);
    const hov = !locked && hoverIn(R);
    if (sel) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, x, y, 90 + Math.sin(t * 4) * 8, 'rgba(255,200,90,0.55)'); ctx.restore(); }
    if (big && !locked) for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * 0.32; shp(ctx, [[x + Math.cos(a - 0.1) * (r - 2), y + Math.sin(a - 0.1) * (r - 2)], [x + Math.cos(a) * (r + 18), y + Math.sin(a) * (r + 18)], [x + Math.cos(a + 0.1) * (r - 2), y + Math.sin(a + 0.1) * (r - 2)]], C.gold, { seed: 720 + k + i * 9, lw: 2.4, j: 0.3 }); }
    cel(ctx, ePts(x, y, r + (hov ? 3 : 0), r + (hov ? 3 : 0), 12), locked ? '#4a3e36' : cleared ? C.gold : '#c42a20', locked ? '#2a221c' : cleared ? C.goldS : '#7a120c', { seed: 710 + i, smooth: true, lw: 4.5 });
    ctx.beginPath(); ctx.arc(x, y, r - 8, 0, TAU); ctx.lineWidth = 2.5; ctx.strokeStyle = locked ? '#2a221c' : cleared ? '#8c6a1e' : '#e0584a'; ctx.stroke();
    if (locked) {
      cel(ctx, [[x - 11, y - 2], [x + 11, y - 2], [x + 11, y + 14], [x - 11, y + 14]], '#6b6b73', '#3c3c44', { seed: 730 + i, lw: 2.6, j: 0.3 });
      ctx.beginPath(); ctx.arc(x, y - 4, 7, Math.PI, TAU); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    } else if (big) drawGooseSkull(ctx, x - 6, y + 2, 1.5, cleared ? '#fff2c0' : '#f0e2c0', cleared ? '#c9a050' : '#a69c80');
    else txt(ctx, ROMAN[i], x, y + 2, 34, cleared ? '#3a2410' : '#ffe9c0', 'center', F_TITLE, 0);
    if (L.mini && !locked) { line(ctx, [[x + r - 14, y - r + 2], [x + r + 8, y - r + 24]], 4, INK, 740 + i, 0.2); line(ctx, [[x + r + 8, y - r + 2], [x + r - 14, y - r + 24]], 4, INK, 741 + i, 0.2); line(ctx, [[x + r - 14, y - r + 2], [x + r + 8, y - r + 24]], 2, '#cfd4dc', 742 + i, 0.2); line(ctx, [[x + r + 8, y - r + 2], [x + r - 14, y - r + 24]], 2, '#cfd4dc', 743 + i, 0.2); }
    const best = Save.d.best[i];
    if (best) { cel(ctx, ePts(x - r + 2, y + r - 6, 14, 14, 8), '#2a1c18', '#1a100c', { seed: 750 + i, smooth: true, lw: 2.6 }); txt(ctx, best.rank, x - r + 2, y + r - 5, 18, '#ffd36a', 'center', F_TITLE, 0); }
    txt(ctx, L.name, x, y + r + 18, 16, locked ? '#6a5a4a' : '#2a180c', 'center', F_HUD, 0);
  });
  const [gx, gy] = MAP_NODES[Game.sel], big = !!LEVELS[Game.sel].boss;
  drawGoose(ctx, { anim: t, face: 1, vx: 0, vy: 0, onGround: true, runPhase: 0, aim: -0.2, sqx: 1, sqy: 1 + Math.abs(Math.sin(t * 4)) * 0.04, muzzle: 0, hurtFlash: 0, ranged: Save.d.ranged, melee: Save.d.melee }, gx, gy - (big ? 46 : 36) - Math.abs(Math.sin(t * 4)) * 6, 0.85);
  // level info panel
  const L = LEVELS[Game.sel], px = 800, pw = 450;
  cel(ctx, [[px - 10, 92], [px + pw, 88], [px + pw + 4, 340], [px - 12, 344]], 'rgba(28,18,14,0.92)', 'rgba(16,10,8,0.92)', { seed: 760, lw: 4, j: 1 });
  txt(ctx, 'LEVEL ' + ROMAN[Game.sel] + (L.boss ? '  •  BOSS' : L.mini ? '  •  CHAMPION' : ''), px + 10, 118, 18, L.boss ? '#ff6a5a' : '#c9b48a', 'left');
  txt(ctx, L.name, px + 10, 156, L.name.length > 20 ? 34 : 42, '#f2d27a', 'left', F_TITLE);
  txt(ctx, L.sub, px + 10, 192, 19, '#bfae8e', 'left');
  ctx.font = `19px ${F_HUD}`; wrapText(ctx, L.desc, pw - 30).forEach((l, i) => txt(ctx, l, px + 10, 222 + i * 23, 19, '#e6d6b6', 'left'));
  L.foes.forEach((f, i) => miniFoe(f, px + 40 + i * 62, 322, f === 'brute' ? 0.62 : 0.8));
  if (L.boss || L.mini) txt(ctx, L.boss || L.mini, px + pw - 8, 118, 17, L.boss ? '#ff8a7a' : '#cfd4dc', 'right');
  const best = Save.d.best[Game.sel];
  txt(ctx, best ? `BEST  ${best.rank}  •  ${best.score.toLocaleString()}` : 'UNCONQUERED', px + pw - 8, 322, 17, '#ffd36a', 'right');
  // armoury
  cel(ctx, [[px - 10, 356], [px + pw, 352], [px + pw + 4, 640], [px - 12, 644]], 'rgba(28,18,14,0.92)', 'rgba(16,10,8,0.92)', { seed: 761, lw: 4, j: 1 });
  txt(ctx, 'The Armoury', px + pw / 2, 380, 30, '#f2d27a', 'center', F_TITLE);
  const card = (kind, y, defs, key) => {
    const W = defs[key];
    const lr = { x: px + 4, y: y + 6, w: 34, h: 70, act: kind[0] + '-' }, rr = { x: px + pw - 40, y: y + 6, w: 34, h: 70, act: kind[0] + '+' };
    uiRects.push(lr, rr);
    for (const [r, s] of [[lr, '◀'], [rr, '▶']]) txt(ctx, s, r.x + r.w / 2, r.y + r.h / 2, 30, hoverIn(r) ? '#ffffff' : '#ffd36a');
    ctx.save(); ctx.translate(px + 70, y + 40);
    if (kind === 'ranged') { ctx.scale(1.5, 1.5); drawGun(ctx, key, fakeHolder(key)); }
    else { ctx.translate(-10, 0); ctx.rotate(-0.5); ctx.scale(0.95, 0.95); drawMeleeWeapon(ctx, key, Game.t * 0.6, false); }
    ctx.restore();
    txt(ctx, W.name, px + 210, y + 16, 24, '#ffd36a', 'left');
    ctx.font = `16px ${F_HUD}`; wrapText(ctx, W.desc, 200).slice(0, 2).forEach((l, i) => txt(ctx, l, px + 210, y + 40 + i * 19, 16, '#e6d6b6', 'left', F_HUD, 2.5));
    W.stats.forEach((v, si) => {
      txt(ctx, STAT_NAMES[si], px + 210 + si * 74, y + 84, 13, '#9a8f86', 'left', F_HUD, 2);
      for (let k = 0; k < 5; k++) { ctx.fillStyle = k < v ? '#ffd36a' : '#3a2e28'; ctx.fillRect(px + 210 + si * 74 + k * 12, y + 94, 9, 6); }
    });
    const n = Object.keys(defs).filter((k) => defs[k].unlock <= Save.d.cleared).length, tot = Object.keys(defs).length;
    txt(ctx, `${n}/${tot} unlocked`, px + 70, y + 98, 13, '#9a8f86', 'center', F_HUD, 2);
  };
  if (Save.d.cleared > 0) {
    card('ranged', 398, RANGED, Save.d.ranged);
    line(ctx, [[px + 20, 516], [px + pw - 20, 516]], 2, 'rgba(220,174,66,0.5)', 9, 0.4);
    card('melee', 520, MELEE, Save.d.melee);
  } else { txt(ctx, 'Sealed until The Narthex is cleansed', px + pw / 2, 500, 24, '#9a8f86'); drawGooseSkull(ctx, px + pw / 2 - 10, 560, 2, '#5a4b3c', '#3e3228'); }
  // begin
  const go = { x: px + 40, y: 656, w: pw - 80, h: 50, act: 'go' }; uiRects.push(go);
  const gh = hoverIn(go);
  cel(ctx, [[go.x, go.y], [go.x + go.w, go.y - 2], [go.x + go.w + 3, go.y + go.h], [go.x - 2, go.y + go.h + 2]], gh ? '#e04a3a' : '#b3261e', '#6a120c', { seed: 770, lw: 4, j: 0.8 });
  txt(ctx, 'Begin the Purge', go.x + go.w / 2, go.y + go.h / 2, 34, '#fff2d0', 'center', F_TITLE);
  txt(ctx, '← → level   •   ↑ ↓ gun   •   Q / E melee   •   SPACE begin   •   ESC title', 400, 712, 16, '#bfae8e');
  // cursor
  ctx.save(); ctx.translate(Input.mx, Input.my);
  shp(ctx, [[0, 0], [18, 8], [8, 10], [6, 20]], C.gold, { seed: 780, lw: 2.5, j: 0.2 });
  ctx.restore();
}
