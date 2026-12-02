/* MINILLION shared UI helpers: screens, sound, storage, the puffer drawing. */
const UI = (() => {
  const $ = sel => document.querySelector(sel);
  const $$ = sel => [...document.querySelectorAll(sel)];

  // ── storage that never throws ──
  const store = {
    get(k, d) { try { const v = localStorage.getItem('minillion:' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem('minillion:' + k, JSON.stringify(v)); } catch { /* private mode */ } }
  };

  // ── screens ──
  const leaveHooks = {};
  function go(id) {
    const cur = $('.screen.active');
    if (cur && leaveHooks[cur.id]) leaveHooks[cur.id](id);
    $$('.screen').forEach(s => s.classList.toggle('active', s.id === id));
    document.body.classList.toggle('depth-dark', id.startsWith('trivia') && window.__darkDepth);
    window.scrollTo(0, 0);
    if (enterHooks[id]) enterHooks[id]();
  }
  const enterHooks = {};
  const onEnter = (id, fn) => { enterHooks[id] = fn; };
  const onLeave = (id, fn) => { leaveHooks[id] = fn; };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-go]');
    if (b) go(b.dataset.go);
  });

  // ── toast ──
  let toastT;
  function toast(msg, ms = 2200) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove('show'), ms);
  }

  // ── player name ──
  function name() { return ($('#name').value || '').trim() || 'Diver'; }

  // ── sound (tiny WebAudio blips, no files needed) ──
  let ctx, muted = store.get('muted', false);
  function tone(freq, dur = 0.12, type = 'sine', vol = 0.15, slide = 0) {
    if (muted) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.value = freq;
      if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), ctx.currentTime + dur);
      g.gain.setValueAtTime(vol, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
      o.connect(g).connect(ctx.destination);
      o.start(); o.stop(ctx.currentTime + dur);
    } catch { /* audio not available */ }
  }
  const sfx = {
    pass() { tone(520, .09, 'triangle'); setTimeout(() => tone(780, .12, 'triangle'), 70); },
    nope() { tone(180, .18, 'square', .08, -60); },
    used() { tone(300, .14, 'sawtooth', .06); },
    tick() { tone(1200, .03, 'square', .03); },
    pop() { tone(140, .5, 'sawtooth', .22, -110); tone(90, .6, 'square', .12, -50); },
    win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, .18, 'triangle'), i * 120)); },
    turn() { tone(880, .08, 'sine', .1); },
    rare() { [660, 880, 1320].forEach((f, i) => setTimeout(() => tone(f, .14, 'triangle', .12), i * 80)); }
  };
  function setMuteIcon() { $('#mute').textContent = muted ? '🔇' : '🔊'; }
  $('#mute').addEventListener('click', () => { muted = !muted; store.set('muted', muted); setMuteIcon(); });
  setMuteIcon();

  // ── background bubbles ──
  function bubbles() {
    const o = $('#ocean');
    for (let i = 0; i < 22; i++) {
      const b = document.createElement('div');
      const s = 6 + Math.random() * 22;
      b.className = 'bubble';
      Object.assign(b.style, { width: s + 'px', height: s + 'px', left: Math.random() * 100 + '%', animationDuration: 9 + Math.random() * 14 + 's', animationDelay: -Math.random() * 20 + 's' });
      b.style.setProperty('--drift', (Math.random() * 80 - 40) + 'px');
      o.appendChild(b);
    }
  }

  // ── the puffer (SVG). `inflate` 0..1 controls spikes + colour ──
  function pufferSVG(inflate = 0.3) {
    const k = Math.max(0, Math.min(1, inflate));
    const spikes = [];
    const n = 18, r = 38;
    const len = 4 + k * 12;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const x1 = 50 + Math.cos(a) * (r - 1), y1 = 50 + Math.sin(a) * (r - 1);
      const x2 = 50 + Math.cos(a) * (r + len), y2 = 50 + Math.sin(a) * (r + len);
      const ax = Math.cos(a + Math.PI / 2) * 3, ay = Math.sin(a + Math.PI / 2) * 3;
      spikes.push(`<path d="M${(x1 + ax).toFixed(1)} ${(y1 + ay).toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)} L${(x1 - ax).toFixed(1)} ${(y1 - ay).toFixed(1)}Z"/>`);
    }
    // yellow → orange → angry red
    const hue = 48 - k * 44, light = 62 - k * 8;
    const body = `hsl(${hue} 95% ${light}%)`, belly = `hsl(${hue + 8} 100% 82%)`, spike = `hsl(${hue - 6} 80% ${light - 22}%)`;
    const brow = k > 0.55 ? `<path d="M56 36 L68 31" stroke="#2b1600" stroke-width="3" stroke-linecap="round"/><path d="M76 33 L86 38" stroke="#2b1600" stroke-width="3" stroke-linecap="round"/>` : '';
    const mouth = k > 0.7 ? `<ellipse cx="82" cy="58" rx="4" ry="5" fill="#2b1600"/>` : `<path d="M78 58 q4 3 8 0" stroke="#2b1600" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
    const sweat = k > 0.8 ? `<path d="M30 24 q3 6 0 8 q-3 -2 0 -8z" fill="#bdf"/>` : '';
    return `<svg viewBox="-6 -6 112 112" xmlns="http://www.w3.org/2000/svg">
      <g fill="${spike}">${spikes.join('')}</g>
      <path d="M8 50 L-4 38 L-4 62 Z" fill="${spike}"/>
      <circle cx="50" cy="50" r="${r}" fill="${body}"/>
      <ellipse cx="54" cy="64" rx="26" ry="18" fill="${belly}"/>
      <ellipse cx="38" cy="70" rx="10" ry="6" fill="${spike}" opacity=".6" transform="rotate(-20 38 70)"/>
      <circle cx="64" cy="44" r="9" fill="#fff"/><circle cx="80" cy="45" r="8" fill="#fff"/>
      <circle cx="${66 + k * 1.5}" cy="45" r="${4 - k * 1.2}" fill="#1a1a2e"/><circle cx="${81 + k * 1.5}" cy="46" r="${3.6 - k * 1.1}" fill="#1a1a2e"/>
      ${brow}${mouth}${sweat}
      <circle cx="30" cy="34" r="5" fill="#fff" opacity=".35"/>
    </svg>`;
  }

  const COLORS = ['#ffd23f', '#5ce1e6', '#ff8fab', '#3ddc97', '#c77dff', '#ff9f1c', '#8ecae6', '#f15bb5', '#b8f2e6', '#fee440'];
  const colorFor = (str) => { let h = 0; for (const c of String(str)) h = (h * 31 + c.charCodeAt(0)) | 0; return COLORS[Math.abs(h) % COLORS.length]; };
  const initial = n => (String(n).trim()[0] || '?').toUpperCase();
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ── init ──
  bubbles();
  $('#name').value = store.get('name', '');
  $('#party-name').value = $('#name').value;
  $('#name').addEventListener('input', e => { store.set('name', e.target.value); $('#party-name').value = e.target.value; });
  $('#party-name').addEventListener('input', e => { store.set('name', e.target.value); $('#name').value = e.target.value; });
  $('#logo-puffer').innerHTML = pufferSVG(0.35);

  return { $, $$, go, onEnter, onLeave, toast, name, sfx, pufferSVG, colorFor, initial, esc, store };
})();
