'use strict';
// TouchPad controls, key remapping, and accessibility (colour-vision filters, reduced flashing).

// ---------- touch ----------
const TouchPad = {
  on: false, roles: new Map(), held: new Set(), hits: new Set(), ax: 0, ay: 0, aim: null, stick: null, aimC: null, toLogical: null,
  BTN: { jump: [1196, 628, 56, 'JUMP'], dash: [1196, 498, 42, 'DASH'], melee: [1092, 418, 42, 'SLASH'], honk: [1206, 382, 32, 'HONK'], holy: [1100, 322, 32, 'HOLY'], pause: [1238, 42, 26, 'II'] },
  AIM: [968, 566, 104],
  init(canvas, toLogical) {
    this.toLogical = toLogical;
    const opt = { passive: false };
    canvas.style.touchAction = 'none';
    canvas.addEventListener('touchstart', (e) => { e.preventDefault(); this.on = true; if (window.Sfx) Sfx.init(); for (const t of e.changedTouches) this.start(t); }, opt);
    canvas.addEventListener('touchmove', (e) => { e.preventDefault(); for (const t of e.changedTouches) this.move(t); }, opt);
    const end = (e) => { e.preventDefault(); for (const t of e.changedTouches) this.end(t); };
    canvas.addEventListener('touchend', end, opt); canvas.addEventListener('touchcancel', end, opt);
  },
  inPlay() { return typeof Game !== 'undefined' && Game.state === 'play'; },
  start(t) {
    const p = this.toLogical(t.clientX, t.clientY);
    if (!this.inPlay()) { // menus: a tap is a click
      Input.mx = p.x; Input.my = p.y; Input.mLHit = true; Input.mouseActive = true; Input.anyHit = true; this.roles.set(t.identifier, { kind: 'tap' }); return;
    }
    for (const [a, [bx, by, r]] of Object.entries(this.BTN)) if (Math.hypot(p.x - bx, p.y - by) < r * 1.25) { this.roles.set(t.identifier, { kind: 'btn', a }); this.held.add(a); this.hits.add(a); return; }
    const [ax, ay, ar] = this.AIM;
    if (Math.hypot(p.x - ax, p.y - ay) < ar * 1.35) { this.roles.set(t.identifier, { kind: 'aim' }); this.aimC = { x: ax, y: ay }; this.moveAim(p); this.held.add('shoot'); this.hits.add('shoot'); return; }
    if (p.x < VW * 0.5) { this.roles.set(t.identifier, { kind: 'move' }); this.stick = { x: p.x, y: p.y, kx: p.x, ky: p.y }; return; }
    this.roles.set(t.identifier, { kind: 'none' });
  },
  move(t) {
    const r = this.roles.get(t.identifier); if (!r) return;
    const p = this.toLogical(t.clientX, t.clientY);
    if (r.kind === 'move' && this.stick) {
      let dx = p.x - this.stick.x, dy = p.y - this.stick.y; const d = Math.hypot(dx, dy), R = 70;
      if (d > R) { this.stick.x += (dx / d) * (d - R); this.stick.y += (dy / d) * (d - R); dx = p.x - this.stick.x; dy = p.y - this.stick.y; }
      this.stick.kx = p.x; this.stick.ky = p.y; this.ax = clamp(dx / R, -1, 1); this.ay = clamp(dy / R, -1, 1);
      for (const [a, on] of [['left', this.ax < -0.3], ['right', this.ax > 0.3], ['down', this.ay > 0.6], ['up', this.ay < -0.6]]) { if (on && !this.held.has(a)) this.hits.add(a); on ? this.held.add(a) : this.held.delete(a); }
    } else if (r.kind === 'aim') this.moveAim(p);
    else if (r.kind === 'tap') { Input.mx = p.x; Input.my = p.y; }
  },
  moveAim(p) { const c = this.aimC; if (Math.hypot(p.x - c.x, p.y - c.y) > 10) this.aim = Math.atan2(p.y - c.y, p.x - c.x); this.aimK = { x: p.x, y: p.y }; },
  end(t) {
    const r = this.roles.get(t.identifier); this.roles.delete(t.identifier); if (!r) return;
    if (r.kind === 'btn') this.held.delete(r.a);
    if (r.kind === 'aim') { this.held.delete('shoot'); this.aimK = null; }
    if (r.kind === 'move') { this.stick = null; this.ax = this.ay = 0; for (const a of ['left', 'right', 'up', 'down']) this.held.delete(a); }
  },
  endFrame() { this.hits.clear(); },
  draw() {
    if (!this.on || !this.inPlay()) return;
    ctx.save();
    const ring = (x, y, r, a, label, lit) => {
      ctx.globalAlpha = lit ? 0.75 : 0.42; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = lit ? 'rgba(165,36,26,0.7)' : 'rgba(20,12,10,0.6)'; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = C.gold; ctx.stroke(); ctx.globalAlpha = lit ? 1 : 0.8;
      if (label) txt(ctx, label, x, y + 1, Math.max(12, r * 0.36), '#fff2d0', 'center', F_HUD);
    };
    for (const [a, [x, y, r, label]] of Object.entries(this.BTN)) { if (a === 'holy' && !(G.player && G.player.zeal >= 1)) continue; ring(x, y, r, a, label, this.held.has(a)); }
    const [ax, ay, ar] = this.AIM; ring(ax, ay, ar, 'aim', '', this.held.has('shoot'));
    const k = this.aimK || { x: ax, y: ay }; ring(clamp(k.x, ax - ar, ax + ar), clamp(k.y, ay - ar, ay + ar), 34, null, 'FIRE', this.held.has('shoot'));
    if (this.stick) { ring(this.stick.x, this.stick.y, 70, null, '', false); ring(this.stick.kx, this.stick.ky, 30, null, '', true); }
    else { ctx.globalAlpha = 0.35; txt(ctx, 'drag here to move', 200, VH - 60, 16, '#fff2d0'); }
    ctx.restore();
  },
};

// ---------- key remapping ----------
const REMAP = [['left', 'Move left'], ['right', 'Move right'], ['up', 'Look up'], ['down', 'Crouch / drop'], ['jump', 'Jump / glide'], ['shoot', 'Fire'], ['melee', 'Melee'], ['dash', 'Dash'], ['honk', 'Honk'], ['holy', 'Holy honk'], ['pause', 'Pause']];
const DEFAULT_BIND = JSON.parse(JSON.stringify(Input.bind));
function applyKeyBinds() {
  const k = (typeof Opts !== 'undefined' && Opts.d.keys) || {};
  for (const [a] of REMAP) Input.bind[a] = DEFAULT_BIND[a].slice();
  for (const a in k) if (Input.bind[a]) Input.bind[a] = [k[a], ...DEFAULT_BIND[a].filter((c) => c !== k[a] && c.startsWith('Arrow'))];
}
function keyName(code) { return !code ? '—' : code.replace(/^Key/, '').replace(/^Digit/, '').replace('Arrow', '').replace('ShiftLeft', 'L-Shift').replace('ShiftRight', 'R-Shift').replace('ControlLeft', 'L-Ctrl').replace('Space', 'SPACE'); }
const Remap = { sel: 0, wait: null };
function updateRemap() { // called while the Controls panel is open; returns true if it consumed input
  const I = Input, n = REMAP.length + 1;
  if (Remap.wait) {
    for (const code of I.hits) {
      if (code === 'Escape') { Remap.wait = null; return true; }
      Opts.d.keys = Opts.d.keys || {}; Opts.d.keys[Remap.wait] = code; Opts.write(); applyKeyBinds(); Remap.wait = null; Sfx.click(); return true;
    }
    return true;
  }
  if (I.hits.has('ArrowUp') || I.hits.has('KeyW')) { Remap.sel = (Remap.sel + n - 1) % n; Sfx.click(); }
  if (I.hits.has('ArrowDown') || I.hits.has('KeyS')) { Remap.sel = (Remap.sel + 1) % n; Sfx.click(); }
  let act = I.hits.has('Enter') ? Remap.sel : -1;
  for (const r of uiRects) if (r.act === 'remap' && clickIn(r)) act = r.i;
  if (act === REMAP.length) { Opts.d.keys = {}; Opts.write(); applyKeyBinds(); Sfx.bell(); return true; }
  if (act >= 0) { Remap.sel = act; Remap.wait = REMAP[act][0]; Sfx.click(); return true; }
  return false;
}
function drawRemap(x0, y0) {
  txt(ctx, 'Rebind the Rites', x0 + 220, y0, 30, '#3a2410', 'center', F_TITLE, 0);
  REMAP.forEach(([a, label], i) => {
    const y = y0 + 34 + i * 25, R = { x: x0, y: y - 12, w: 440, h: 24, act: 'remap', i }; uiRects.push(R);
    if (i === Remap.sel || hoverIn(R)) { ctx.fillStyle = 'rgba(165,36,26,0.18)'; ctx.fillRect(R.x, R.y, R.w, R.h); }
    txt(ctx, label, x0 + 20, y, 17, '#2a180c', 'left', F_HUD, 0);
    const waiting = Remap.wait === a;
    txt(ctx, waiting ? 'press a key…' : keyName(Input.bind[a][0]), x0 + 420, y, 17, waiting ? '#b3261e' : '#7a1a12', 'right', F_HUD, 0);
  });
  const y = y0 + 34 + REMAP.length * 25, R = { x: x0, y: y - 12, w: 440, h: 24, act: 'remap', i: REMAP.length }; uiRects.push(R);
  if (Remap.sel === REMAP.length || hoverIn(R)) { ctx.fillStyle = 'rgba(165,36,26,0.18)'; ctx.fillRect(R.x, R.y, R.w, R.h); }
  txt(ctx, 'Reset to defaults', x0 + 220, y, 17, '#5a2010', 'center', F_HUD, 0);
}

// ---------- accessibility ----------
const CB_MODES = ['Off', 'Protanopia', 'Deuteranopia', 'Tritanopia'];
const CB_MATRIX = {
  Protanopia: '1 0 0 0 0  0.4789 0.4769 0.0442 0 0  0.5973 -0.6887 1.0914 0 0  0 0 0 1 0',
  Deuteranopia: '1 0 0 0 0  0.1628 0.7250 0.1122 0 0  0.4547 -0.6454 1.1907 0 0  0 0 0 1 0',
  Tritanopia: '0.7412 -0.4072 0.6660 0 0  0.0751 0.5852 0.3397 0 0  0 0 1 0 0  0 0 0 1 0',
};
function applyColourVision() {
  const mode = CB_MODES[(Opts.d.cb || 0) % CB_MODES.length], cv = document.getElementById('c');
  if (!document.getElementById('cbsvg')) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.id = 'cbsvg'; svg.setAttribute('width', 0); svg.setAttribute('height', 0); svg.style.position = 'absolute';
    svg.innerHTML = Object.entries(CB_MATRIX).map(([k, m]) => `<filter id="cb-${k}" color-interpolation-filters="linearRGB"><feColorMatrix type="matrix" values="${m}"/></filter>`).join('');
    document.body.appendChild(svg);
  }
  if (cv) cv.style.filter = mode === 'Off' ? '' : `url(#cb-${mode})`;
}
