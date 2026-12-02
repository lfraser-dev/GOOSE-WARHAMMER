/*
 * MINILLION core — answer matching + the Puffer Party game engine.
 * Runs unchanged in the browser (local / bot games) and in Node (server.js).
 */
(function (root) {
  const DATA = (typeof module !== 'undefined' && module.exports) ? require('./data.js') : root.MINI_DATA;

  // ───────────────────────── answer matching ─────────────────────────
  function normalise(s) {
    return String(s || '')
      .toLowerCase()
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/&/g, ' and ')
      .replace(/['’`.]/g, '')
      .replace(/[^a-z0-9+#]+/g, ' ')
      .replace(/^(the|a|an) /, '')
      .replace(/\s+/g, ' ')
      .trim();
  }
  const squash = s => s.replace(/ /g, '');
  const singular = s => s.replace(/(es|s)$/, '');

  function lev(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      let best = i;
      for (let j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (cur[j] < best) best = cur[j];
      }
      if (best > max) return max + 1;
      prev = cur;
    }
    return prev[b.length];
  }

  // Pre-compute normalised forms once per category.
  const formCache = new Map();
  function formsOf(cat) {
    if (!formCache.has(cat.id)) {
      formCache.set(cat.id, cat.answers.map(a => a.forms.map(f => squash(normalise(f)))));
    }
    return formCache.get(cat.id);
  }

  /** Returns the index of the matching answer in `cat.answers`, or -1. */
  function matchAnswer(cat, text) {
    const g = squash(normalise(text));
    if (!g) return -1;
    const all = formsOf(cat);
    // 1) exact (ignoring spaces), 2) plural-insensitive, 3) small typos
    for (let i = 0; i < all.length; i++) if (all[i].includes(g)) return i;
    for (let i = 0; i < all.length; i++) if (all[i].some(f => singular(f) === singular(g))) return i;
    if (g.length >= 5) {
      const max = g.length >= 10 ? 2 : 1;
      let best = -1, bestD = max + 1;
      for (let i = 0; i < all.length; i++) {
        for (const f of all[i]) {
          if (f.length < 5) continue;
          const d = lev(g, f, max);
          if (d < bestD) { bestD = d; best = i; }
        }
      }
      if (best >= 0) return best;
    }
    return -1;
  }

  /** Rarity score for Trivia mode: most common answer ≈ 10, rarest = 100. */
  function rarityPoints(cat, idx) {
    const n = cat.answers.length;
    if (n <= 1) return 100;
    const t = idx / (n - 1);
    return Math.round(10 + 90 * Math.pow(t, 0.75));
  }
  function rarityTier(points) {
    if (points >= 85) return { name: 'Legendary', cls: 'legendary' };
    if (points >= 55) return { name: 'Rare', cls: 'rare' };
    if (points >= 30) return { name: 'Uncommon', cls: 'uncommon' };
    return { name: 'Common', cls: 'common' };
  }

  // Small seeded RNG (mulberry32) so the Daily Dive is the same for everyone.
  function seededRng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(arr, rng = Math.random) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // ───────────────────────── Puffer Party engine ─────────────────────────
  const PARTY_DIFFICULTY = {
    chill: { label: 'Chill', depths: [1, 2] },
    mixed: { label: 'Mixed', depths: [1, 2, 3, 4] },
    brutal: { label: 'Brutal', depths: [3, 4, 5] }
  };
  const FUSE_MIN = 10000, FUSE_MAX = 30000, POP_PAUSE = 3800, MAX_PLAYERS = 10;
  const BOT_NAMES = ['Bubbles', 'Captain Krill', 'Sir Squid', 'Nemo-ish', 'Barnacle Bob', 'Coral', 'Finn', 'Gill', 'Mrs Puff', 'Sharky'];

  class PartyGame {
    constructor(opts = {}) {
      this.rng = opts.rng || Math.random;
      this.players = [];
      this.hostId = null;
      this.phase = 'lobby'; // lobby | playing | popped | over
      this.settings = { lives: 3, difficulty: 'mixed' };
      this.round = 0;
      this.seq = 0; // bumps whenever state changes (for cheap change detection)
      this.recentCats = [];
      this.events = [];
    }

    // ── players ──
    addPlayer(id, name, isBot = false) {
      if (this.players.length >= MAX_PLAYERS) return { error: 'Room is full' };
      if (this.phase !== 'lobby' && !isBot) {
        // late joiners spectate until the next game
        const p = { id, name: cleanName(name), lives: 0, alive: false, isBot, connected: true, spectator: true, wins: 0 };
        this.players.push(p);
        this.touch();
        return { player: p };
      }
      const p = { id, name: cleanName(name), lives: this.settings.lives, alive: true, isBot, connected: true, spectator: false, wins: 0 };
      this.players.push(p);
      if (!this.hostId && !isBot) this.hostId = id;
      this.touch();
      return { player: p };
    }
    addBot() {
      const used = new Set(this.players.map(p => p.name.replace(' 🤖', '')));
      const name = BOT_NAMES.find(n => !used.has(n)) || 'Bot ' + (this.players.length + 1);
      return this.addPlayer('bot-' + Math.floor(this.rng() * 1e9).toString(36), name + ' 🤖', true);
    }
    removePlayer(id, now = Date.now()) {
      const i = this.players.findIndex(p => p.id === id);
      if (i < 0) return;
      const [p] = this.players.splice(i, 1);
      if (this.hostId === id) {
        const next = this.players.find(q => !q.isBot);
        this.hostId = next ? next.id : null;
      }
      if (this.phase === 'playing' && this.turnId === id) this.passTurn(now);
      this.checkWinner(now);
      this.event({ type: 'left', name: p.name });
      this.touch();
    }
    player(id) { return this.players.find(p => p.id === id); }
    alive() { return this.players.filter(p => p.alive); }

    // ── flow ──
    start(now = Date.now()) {
      const contenders = this.players.filter(p => p.connected || p.isBot);
      if (contenders.length < 2) return { error: 'Need at least 2 players (add a bot!)' };
      for (const p of this.players) {
        p.spectator = false;
        p.lives = this.settings.lives;
        p.alive = p.connected || p.isBot;
      }
      this.round = 0;
      this.winnerId = null;
      const al = this.alive();
      this.newRound(al[Math.floor(this.rng() * al.length)].id, now);
      return { ok: true };
    }

    newRound(starterId, now) {
      this.round++;
      this.phase = 'playing';
      this.category = this.pickCategory();
      this.used = []; // indices into category.answers
      this.usedBy = [];
      this.roundStart = now;
      this.fuseAt = now + FUSE_MIN + Math.floor(this.rng() * (FUSE_MAX - FUSE_MIN)); // hidden!
      this.turnId = starterId;
      this.turnStart = now;
      this.lastAttempt = null;
      this.popInfo = null;
      this.scheduleBot(now);
      this.event({ type: 'round', round: this.round, prompt: this.category.prompt });
      this.touch();
    }

    pickCategory() {
      const depths = PARTY_DIFFICULTY[this.settings.difficulty].depths;
      let pool = DATA.CATEGORIES.filter(c => depths.includes(c.depth) && c.answers.length >= 30 && !this.recentCats.includes(c.id));
      if (!pool.length) pool = DATA.CATEGORIES.filter(c => c.answers.length >= 30);
      const cat = pool[Math.floor(this.rng() * pool.length)];
      this.recentCats.push(cat.id);
      if (this.recentCats.length > 12) this.recentCats.shift();
      return cat;
    }

    nextAliveAfter(id) {
      const order = this.players;
      let i = order.findIndex(p => p.id === id);
      for (let k = 1; k <= order.length; k++) {
        const p = order[(i + k + order.length) % order.length];
        if (p && p.alive) return p.id;
      }
      return null;
    }

    passTurn(now) {
      this.turnId = this.nextAliveAfter(this.turnId);
      this.turnStart = now;
      this.scheduleBot(now);
    }

    submit(id, text, now = Date.now()) {
      if (this.phase !== 'playing') return { error: 'Not playing' };
      if (id !== this.turnId) return { error: 'Not your turn' };
      const raw = String(text || '').slice(0, 60).trim();
      if (!raw) return { error: 'Type an answer' };
      const p = this.player(id);
      const idx = matchAnswer(this.category, raw);
      if (idx < 0) {
        this.lastAttempt = { by: p.name, text: raw, result: 'nope', at: now };
        this.touch();
        return { ok: false, reason: 'nope' };
      }
      if (this.used.includes(idx)) {
        this.lastAttempt = { by: p.name, text: raw, result: 'used', answer: this.category.answers[idx].display, at: now };
        this.touch();
        return { ok: false, reason: 'used' };
      }
      this.used.push(idx);
      this.usedBy.push(p.name);
      this.lastAttempt = { by: p.name, text: raw, result: 'ok', answer: this.category.answers[idx].display, at: now };
      if (this.used.length >= this.category.answers.length) {
        // somebody emptied the whole list — legendary. Fresh category, same fuse.
        const fuse = this.fuseAt;
        this.passTurn(now);
        const t = this.turnId;
        this.newRound(t, now);
        this.fuseAt = fuse;
        return { ok: true };
      }
      this.passTurn(now);
      this.touch();
      return { ok: true, answer: this.category.answers[idx].display };
    }

    tick(now = Date.now()) {
      if (this.phase === 'playing') {
        if (now >= this.fuseAt) return this.pop(now);
        const t = this.player(this.turnId);
        if (t && t.isBot && now >= this.botAt) this.botMove(t, now);
      } else if (this.phase === 'popped' && now >= this.popUntil) {
        if (this.checkWinner(now)) return;
        const victim = this.player(this.popInfo.id);
        const starter = victim && victim.alive ? victim.id : this.nextAliveAfter(this.popInfo.id);
        this.newRound(starter, now);
      }
    }

    pop(now) {
      const p = this.player(this.turnId);
      if (!p) { this.passTurn(now); return; }
      p.lives = Math.max(0, p.lives - 1);
      if (p.lives === 0) p.alive = false;
      this.phase = 'popped';
      this.popUntil = now + POP_PAUSE;
      this.popInfo = { id: p.id, name: p.name, out: !p.alive, answers: this.used.length, missed: this.sampleMissed(4) };
      this.event({ type: 'pop', name: p.name, out: !p.alive });
      this.touch();
    }

    sampleMissed(n) {
      const left = this.category.answers.map((a, i) => i).filter(i => !this.used.includes(i));
      return shuffle(left, this.rng).slice(0, n).map(i => this.category.answers[i].display);
    }

    checkWinner(now) {
      if (this.phase === 'lobby' || this.phase === 'over') return false;
      const al = this.alive();
      if (al.length <= 1) {
        this.phase = 'over';
        this.winnerId = al[0] ? al[0].id : null;
        if (al[0]) al[0].wins++;
        this.event({ type: 'over', name: al[0] ? al[0].name : null });
        this.touch();
        return true;
      }
      return false;
    }

    backToLobby() {
      this.phase = 'lobby';
      this.category = null;
      for (const p of this.players) { p.spectator = false; p.alive = true; p.lives = this.settings.lives; }
      this.touch();
    }

    // ── bots ──
    scheduleBot(now) {
      const t = this.player(this.turnId);
      if (t && t.isBot) this.botAt = now + 1500 + Math.floor(this.rng() * 4500);
    }
    botMove(bot, now) {
      const skill = { chill: 0.85, mixed: 0.75, brutal: 0.62 }[this.settings.difficulty];
      const left = this.category.answers.map((a, i) => i).filter(i => !this.used.includes(i));
      if (left.length && this.rng() < skill) {
        // bots mostly know common answers
        const pick = left[Math.floor(Math.pow(this.rng(), 2.2) * left.length)];
        this.submit(bot.id, this.category.answers[pick].display, now);
      } else {
        const blunders = ['umm…', 'fish?', 'banana', 'the sea', 'idk', 'blub', 'krill', 'plankton pie'];
        const tryUsed = this.used.length && this.rng() < 0.5;
        const text = tryUsed ? this.category.answers[this.used[Math.floor(this.rng() * this.used.length)]].display : blunders[Math.floor(this.rng() * blunders.length)];
        this.submit(bot.id, text, now);
        this.botAt = now + 1500 + Math.floor(this.rng() * 3000);
      }
    }

    // ── actions coming from a client (server + local share this) ──
    handle(id, action, now = Date.now()) {
      const isHost = id === this.hostId;
      switch (action.type) {
        case 'answer': return this.submit(id, action.text, now);
        case 'start':
          if (!isHost) return { error: 'Only the host can start' };
          if (this.phase !== 'lobby' && this.phase !== 'over') return { error: 'Already playing' };
          return this.start(now);
        case 'lobby':
          if (!isHost) return { error: 'Only the host can do that' };
          this.backToLobby(); return { ok: true };
        case 'settings':
          if (!isHost || this.phase !== 'lobby') return { error: 'Only the host can change settings in the lobby' };
          if ([1, 2, 3, 4, 5].includes(+action.lives)) this.settings.lives = +action.lives;
          if (PARTY_DIFFICULTY[action.difficulty]) this.settings.difficulty = action.difficulty;
          for (const p of this.players) p.lives = this.settings.lives;
          this.touch(); return { ok: true };
        case 'addBot':
          if (!isHost || this.phase !== 'lobby') return { error: 'Only the host can add bots in the lobby' };
          return this.addBot();
        case 'kick':
          if (!isHost || action.id === id) return { error: 'Only the host can kick' };
          this.removePlayer(action.id, now); return { ok: true };
        default: return { error: 'Unknown action' };
      }
    }

    event(e) { this.events.push(e); if (this.events.length > 30) this.events.shift(); }
    touch() { this.seq++; }

    /** What clients are allowed to see — never the fuse time. */
    publicState(now = Date.now()) {
      return {
        seq: this.seq,
        phase: this.phase,
        hostId: this.hostId,
        settings: this.settings,
        round: this.round,
        players: this.players.map(p => ({ id: p.id, name: p.name, lives: p.lives, alive: p.alive, isBot: p.isBot, connected: p.connected, spectator: p.spectator, wins: p.wins })),
        turnId: this.phase === 'playing' ? this.turnId : null,
        prompt: this.category ? this.category.prompt : null,
        used: this.category ? this.used.map((i, k) => ({ answer: this.category.answers[i].display, by: this.usedBy[k] })).reverse() : [],
        roundElapsed: this.phase === 'playing' ? now - this.roundStart : 0,
        turnElapsed: this.phase === 'playing' ? now - this.turnStart : 0,
        lastAttempt: this.lastAttempt,
        popInfo: this.popInfo,
        winnerId: this.winnerId || null
      };
    }
  }

  function cleanName(n) {
    const s = String(n || '').replace(/[^\p{L}\p{N} _\-🤖]/gu, '').trim().slice(0, 16);
    return s || 'Diver';
  }

  const api = { normalise, matchAnswer, rarityPoints, rarityTier, seededRng, shuffle, PartyGame, PARTY_DIFFICULTY, cleanName, MAX_PLAYERS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.MINI_CORE = api;
})(typeof window !== 'undefined' ? window : globalThis);
