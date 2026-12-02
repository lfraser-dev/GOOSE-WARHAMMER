/* MINILLION — Puffer Party client (online rooms, vs bots, pass & play). */
(() => {
  const { $, go, onEnter, toast, sfx, pufferSVG, colorFor, initial, esc, name } = UI;
  const { PartyGame } = MINI_CORE;

  let T = null;          // current transport
  let state = null;      // latest public state
  let receivedAt = 0;    // when we got it (to animate between updates)
  let prev = null;
  let serverUp = false;

  // ───────────────── transports ─────────────────
  async function post(path, body) {
    try {
      const r = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      return await r.json();
    } catch { return { error: "Can't reach the server" }; }
  }

  function onlineTransport({ code, token, playerId }) {
    const t = {
      kind: 'online', code, myId: playerId,
      act: action => post('/api/action', { code, token, action }),
      leave() { this.es && this.es.close(); post('/api/action', { code, token, action: { type: 'leave' } }); try { sessionStorage.removeItem('minillion:session'); } catch {} }
    };
    t.es = new EventSource(`/api/events?code=${encodeURIComponent(code)}&token=${encodeURIComponent(token)}`);
    t.es.onmessage = e => receive(JSON.parse(e.data));
    t.es.onerror = () => {
      if (t.es.readyState === EventSource.CLOSED && T === t) { toast('Lost the room 🫧'); exit(); }
    };
    try { sessionStorage.setItem('minillion:session', JSON.stringify({ code, token, playerId })); } catch {}
    history.replaceState(null, '', location.pathname.replace(/\/[A-Z]{4}$/i, '/') + '?room=' + code);
    return t;
  }

  function localTransport({ bots = 0, names = null, lives, difficulty }) {
    const g = new PartyGame();
    g.settings = { lives, difficulty };
    const pnp = !!names;
    if (pnp) names.forEach((n, i) => g.addPlayer('p' + i, n));
    else { g.addPlayer('me', name()); for (let i = 0; i < bots; i++) g.addBot(); }
    const emit = () => receive({ ...g.publicState(Date.now()), code: null });
    const t = {
      kind: 'local', pnp, myId: pnp ? null : 'me', game: g,
      act: async action => {
        const who = pnp && action.type === 'answer' ? g.turnId : g.hostId;
        const r = g.handle(who, action, Date.now());
        emit();
        return r;
      },
      leave() { clearInterval(this.iv); }
    };
    t.iv = setInterval(() => { const s = g.seq; g.tick(Date.now()); if (g.seq !== s) emit(); }, 100);
    g.start(Date.now());
    setTimeout(emit, 0);
    return t;
  }

  // ───────────────── state handling ─────────────────
  function receive(s) {
    prev = state;
    state = s;
    receivedAt = Date.now();
    if (s.phase === 'lobby') { if (!$('#lobby').classList.contains('active')) go('lobby'); renderLobby(); }
    else { if (!$('#game').classList.contains('active')) go('game'); renderGame(); }
  }

  const me = () => (T && T.myId) ? state.players.find(p => p.id === T.myId) : null;
  const isHost = () => T && (T.kind === 'local' || state.hostId === T.myId);
  const myTurn = () => state.phase === 'playing' && T && (T.pnp || state.turnId === T.myId);

  function exit() {
    if (T) T.leave();
    T = null; state = null; prev = null;
    $('#pop-overlay').hidden = true; $('#over-overlay').hidden = true;
    history.replaceState(null, '', location.pathname.replace(/\/[A-Z]{4}$/i, '/'));
    go('party-menu');
  }

  // ───────────────── lobby ─────────────────
  function renderLobby() {
    $('#lobby-code').textContent = state.code || '—';
    $('#lobby-visibility').textContent = state.isPublic ? 'Public' : 'Private · code only';
    $('#lobby-count').textContent = `(${state.players.length}/10)`;
    const host = isHost();
    $('#lobby-players').innerHTML = state.players.map(p => `
      <li>
        <span class="av" style="background:${colorFor(p.name)}">${esc(initial(p.name))}</span>
        <span class="nm">${esc(p.name)}${p.id === T.myId ? ' <span class="muted">(you)</span>' : ''}</span>
        <span class="tags">${p.id === state.hostId ? '👑 host' : ''}${!p.connected && !p.isBot ? ' · reconnecting…' : ''}${p.wins ? ` · 🏆${p.wins}` : ''}</span>
        ${host && p.id !== T.myId ? `<button class="kick" data-kick="${esc(p.id)}" title="Remove">✕</button>` : ''}
      </li>`).join('');
    $('#host-controls').hidden = !host;
    $('#wait-host').hidden = host;
    $('#lobby-lives').value = state.settings.lives;
    $('#lobby-diff').value = state.settings.difficulty;
    $('#wake-btn').disabled = state.players.length < 2;
  }

  $('#lobby-players').addEventListener('click', e => {
    const k = e.target.closest('[data-kick]');
    if (k) T.act({ type: 'kick', id: k.dataset.kick });
  });
  const sendSettings = () => T.act({ type: 'settings', lives: +$('#lobby-lives').value, difficulty: $('#lobby-diff').value });
  $('#lobby-lives').addEventListener('change', sendSettings);
  $('#lobby-diff').addEventListener('change', sendSettings);
  $('#add-bot').addEventListener('click', async () => { const r = await T.act({ type: 'addBot' }); if (r && r.error) toast(r.error); });
  $('#wake-btn').addEventListener('click', async () => { const r = await T.act({ type: 'start' }); if (r && r.error) toast(r.error); });
  $('#lobby-leave').addEventListener('click', exit);
  $('#copy-link').addEventListener('click', () => {
    const link = `${location.origin}${location.pathname.replace(/\/[A-Z]{4}$/i, '/')}?room=${state.code}`;
    navigator.clipboard?.writeText(link).then(() => toast('Invite link copied!'), () => toast(link, 5000));
  });

  // ───────────────── game ─────────────────
  function seatPos(i, n) {
    const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
    return { x: 50 + Math.cos(a) * 41, y: 50 + Math.sin(a) * 41, cx: Math.cos(a), cy: Math.sin(a) };
  }

  function renderGame() {
    const s = state;
    const seated = s.players.filter(p => !p.spectator);
    $('#round-label').textContent = `Round ${s.round}`;
    $('#game-code').textContent = s.code || (T.pnp ? 'PASS & PLAY' : 'VS BOTS');
    $('#prompt').textContent = s.prompt || '';

    // seats
    const arena = $('#arena');
    arena.querySelectorAll('.seat').forEach(el => { if (!seated.find(p => p.id === el.dataset.id)) el.remove(); });
    seated.forEach((p, i) => {
      let el = arena.querySelector(`.seat[data-id="${CSS.escape(p.id)}"]`);
      if (!el) {
        el = document.createElement('div');
        el.className = 'seat';
        el.dataset.id = p.id;
        el.innerHTML = `<div class="av"></div><div class="nm"></div><div class="lives"></div>`;
        arena.appendChild(el);
      }
      const pos = seatPos(i, seated.length);
      el.style.left = pos.x + '%'; el.style.top = pos.y + '%';
      el.querySelector('.av').style.background = colorFor(p.name);
      el.querySelector('.av').textContent = initial(p.name);
      el.querySelector('.nm').textContent = p.name;
      el.querySelector('.lives').textContent = p.alive ? '🐡'.repeat(p.lives) : '💀 out';
      el.classList.toggle('turn', s.turnId === p.id);
      el.classList.toggle('out', !p.alive);
      el.classList.toggle('me', !!T.myId && p.id === T.myId);
      el.classList.toggle('offline', !p.connected && !p.isBot);
    });

    // puffer swims toward whoever holds it
    const holderId = s.phase === 'popped' && s.popInfo ? s.popInfo.id : s.turnId;
    const hi = seated.findIndex(p => p.id === holderId);
    const wrap = $('#puffer-wrap');
    if (hi >= 0) {
      const pos = seatPos(hi, seated.length);
      wrap.style.left = (50 + pos.cx * 17) + '%';
      wrap.style.top = (50 + pos.cy * 17) + '%';
      wrap.style.transform = `translate(-50%,-50%) scaleX(${pos.cx < -0.1 ? -1 : 1})`;
    } else { wrap.style.left = '50%'; wrap.style.top = '50%'; }

    // used answers
    $('#used-count').textContent = s.used.length ? `· ${s.used.length}` : '';
    $('#used-list').innerHTML = s.used.map(u => `<li>${esc(u.answer)} <small>${esc(u.by)}</small></li>`).join('');

    // last attempt
    const a = s.lastAttempt;
    const newAttempt = a && (!prev || !prev.lastAttempt || prev.lastAttempt.at !== a.at);
    if (a && s.phase === 'playing') {
      const txt = a.result === 'ok' ? `<span class="ok">✓ ${esc(a.by)}: ${esc(a.answer)}</span>`
        : a.result === 'used' ? `<span class="used">↺ ${esc(a.by)}: “${esc(a.text)}” was already used</span>`
        : `<span class="nope">✗ ${esc(a.by)}: “${esc(a.text)}” isn't on the list</span>`;
      $('#attempt').innerHTML = txt;
    } else $('#attempt').innerHTML = '';
    if (newAttempt) {
      if (a.result === 'ok') sfx.pass(); else if (a.result === 'used') sfx.used(); else sfx.nope();
      if (a.result !== 'ok') {
        const who = seated.find(p => p.name === a.by);
        const el = who && arena.querySelector(`.seat[data-id="${CSS.escape(who.id)}"]`);
        if (el) { el.classList.remove('wiggle'); void el.offsetWidth; el.classList.add('wiggle'); }
      }
    }

    // input + turn label
    const mine = myTurn();
    const form = $('#answer-form');
    form.classList.toggle('locked', !mine);
    $('#answer').disabled = !mine;
    const holder = s.players.find(p => p.id === s.turnId);
    if (s.phase === 'playing' && holder) {
      $('#turn-label').textContent = T.pnp ? `🐡 ${holder.name}, it's your turn!` : mine ? "🐡 You've got the puffer! Quick!" : `${holder.name} has the puffer…`;
    } else $('#turn-label').textContent = '';
    const turnChanged = !prev || prev.turnId !== s.turnId || prev.phase !== s.phase;
    if (mine && turnChanged) { sfx.turn(); $('#answer').value = ''; setTimeout(() => $('#answer').focus(), 30); }

    // pop overlay
    const popped = s.phase === 'popped';
    if (popped && (!prev || prev.phase !== 'popped')) {
      sfx.pop();
      const pi = s.popInfo;
      const puf = $('#puffer');
      puf.classList.remove('shake', 'panic'); puf.classList.add('popped');
      $('#pop-title').textContent = pi.id === T.myId ? 'It popped on YOU!' : `POP! ${pi.name}`;
      $('#pop-sub').textContent = pi.out ? `${pi.name} is out of lives 💀` : `${pi.name} loses a life.`;
      $('#pop-missed').textContent = pi.missed.length ? `Still unclaimed: ${pi.missed.join(', ')}…` : '';
      setTimeout(() => { if (state && state.phase === 'popped') $('#pop-overlay').hidden = false; }, 450);
    }
    if (!popped) { $('#pop-overlay').hidden = true; $('#puffer').classList.remove('popped'); }

    // game over
    const over = s.phase === 'over';
    $('#over-overlay').hidden = !over;
    if (over && (!prev || prev.phase !== 'over')) {
      sfx.win();
      const w = s.players.find(p => p.id === s.winnerId);
      $('#over-title').textContent = !w ? 'Everybody popped!' : w.id === T.myId ? 'You win! 🎉' : `${w.name} wins!`;
      $('#over-sub').textContent = `Last diver floating after ${s.round} round${s.round === 1 ? '' : 's'}.`;
    }
    if (over) {
      const host = isHost();
      $('#again-btn').hidden = !host;
      $('#to-lobby-btn').hidden = !host || T.kind === 'local';
      if (!host) $('#over-sub').textContent = 'Waiting for the host to start another game…';
    }
  }

  // animation loop: inflate + shake + tension ticks (the fuse itself is secret!)
  let lastInflate = -1, nextTick = 0;
  function frame() {
    requestAnimationFrame(frame);
    if (!state || !$('#game').classList.contains('active')) return;
    const puf = $('#puffer');
    if (state.phase === 'playing') {
      const elapsed = state.roundElapsed + (Date.now() - receivedAt);
      const k = Math.min(1, elapsed / 30000);
      const q = Math.round(k * 25) / 25;
      if (q !== lastInflate) { puf.innerHTML = pufferSVG(0.15 + q * 0.85); lastInflate = q; }
      $('#puffer-wrap').style.width = (30 + k * 16) + '%';
      puf.classList.toggle('shake', elapsed > 9000 && elapsed <= 19000);
      puf.classList.toggle('panic', elapsed > 19000);
      const now = Date.now();
      if (now > nextTick) { sfx.tick(); nextTick = now + Math.max(280, 1000 - elapsed / 30); }
    } else if (lastInflate !== -2 && state.phase !== 'popped') {
      puf.innerHTML = pufferSVG(0.2); lastInflate = -2; $('#puffer-wrap').style.width = '30%';
    }
  }
  requestAnimationFrame(frame);

  $('#answer-form').addEventListener('submit', async e => {
    e.preventDefault();
    const input = $('#answer');
    const text = input.value.trim();
    if (!text || !myTurn()) return;
    input.value = '';
    const r = await T.act({ type: 'answer', text });
    if (r && r.ok === false) {
      const f = $('#answer-form'); f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake');
      input.focus();
    }
  });

  $('#game-leave').addEventListener('click', () => { if (confirm('Leave this game?')) exit(); });
  $('#over-exit').addEventListener('click', exit);
  $('#again-btn').addEventListener('click', async () => { const r = await T.act({ type: 'start' }); if (r && r.error) toast(r.error); });
  $('#to-lobby-btn').addEventListener('click', () => T.act({ type: 'lobby' }));

  // ───────────────── party menu ─────────────────
  async function startOnline(path, body) {
    if (!serverUp) return toast('Online play needs the server running');
    const r = await post(path, { name: name(), ...body });
    if (r.error) return toast(r.error);
    T = onlineTransport(r);
  }
  $('#host-btn').addEventListener('click', () => startOnline('/api/create', { isPublic: $('#host-public').checked }));
  $('#quick-btn').addEventListener('click', () => startOnline('/api/quick', {}));
  $('#join-btn').addEventListener('click', () => {
    const code = $('#join-code').value.trim().toUpperCase();
    if (code.length !== 4) return toast('Room codes are 4 letters');
    startOnline('/api/join', { code });
  });
  $('#join-code').addEventListener('keydown', e => { if (e.key === 'Enter') $('#join-btn').click(); });

  $('#bots-btn').addEventListener('click', () => {
    T = localTransport({ bots: +$('#bot-count').value, lives: +$('#local-lives').value, difficulty: $('#local-diff').value });
  });
  $('#pnp-btn').addEventListener('click', () => {
    const names = $('#pnp-names').value.split('\n').map(s => s.trim()).filter(Boolean).slice(0, 8);
    if (names.length < 2) return toast('Add at least 2 names, one per line');
    T = localTransport({ names, lives: +$('#local-lives').value, difficulty: $('#local-diff').value });
  });

  async function checkServer() {
    try { serverUp = (await fetch('/api/ping', { cache: 'no-store' })).ok; } catch { serverUp = false; }
    $('#online-ok').hidden = !serverUp;
    $('#online-off').hidden = serverUp;
  }
  onEnter('party-menu', checkServer);

  // invite links: ?room=ABCD (or /ABCD when served by server.js)
  const m = location.search.match(/[?&]room=([A-Z]{4})/i) || location.pathname.match(/\/([A-Z]{4})$/i);
  if (m) {
    go('party-menu');
    $('#join-code').value = m[1].toUpperCase();
    let saved = null;
    try { saved = JSON.parse(sessionStorage.getItem('minillion:session') || 'null'); } catch {}
    checkServer().then(() => {
      if (saved && saved.code === m[1].toUpperCase() && serverUp) T = onlineTransport(saved); // rejoin after refresh
      else toast('Pick a name, then hit “Join by code”', 3500);
    });
  }
})();
