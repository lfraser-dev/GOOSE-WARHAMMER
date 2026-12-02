/* MINILLION — Trivia Dive: five depth levels + the Daily Dive. */
(() => {
  const { $, go, onEnter, onLeave, toast, sfx, esc, store } = UI;
  const { CATEGORIES, DEPTHS } = MINI_DATA;
  const { matchAnswer, rarityPoints, rarityTier, seededRng, shuffle } = MINI_CORE;
  const Q_PER_LEVEL = 7;
  const TIER_SQUARE = { common: '⬜', uncommon: '🟩', rare: '🟪', legendary: '🟨', miss: '🟥' };

  const progress = () => store.get('trivia', { unlocked: 1, best: {}, stars: {} });
  const starTargets = d => [d.pass, d.pass + 120, d.pass + 240];
  const starsFor = (d, score) => starTargets(d).filter(t => score >= t).length;
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

  // ───────────────── map ─────────────────
  function renderMap() {
    const p = progress();
    $('#depths').innerHTML = DEPTHS.map(d => {
      const locked = d.level > p.unlocked;
      const best = p.best[d.level];
      const stars = p.stars[d.level] || 0;
      return `<li class="depth ${locked ? 'locked' : ''}" data-level="${d.level}" style="background:linear-gradient(120deg, ${d.color}55, ${d.color}22)">
        <div class="num" style="background:${d.color}">${d.level}</div>
        <div class="info"><h3>${d.name}</h3><p>${locked ? `Score ${DEPTHS[d.level - 2].pass}+ in ${DEPTHS[d.level - 2].name} to unlock` : d.blurb}</p></div>
        <div class="meta"><div class="stars">${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>${best != null ? `Best ${best}` : `${d.time}s · ${'🐚'.repeat(d.lives)}`}</div>
      </li>`;
    }).join('');
    const daily = store.get('daily', null);
    $('#daily-sub').textContent = daily && daily.date === today() ? `Today's score: ${daily.score} pts · play again for fun` : 'Same 7 prompts for everyone today';
  }
  onEnter('trivia-map', renderMap);
  $('#depths').addEventListener('click', e => {
    const li = e.target.closest('.depth');
    if (!li) return;
    if (li.classList.contains('locked')) { sfx.nope(); return toast('Beat the depth above to unlock this one 🔒'); }
    startLevel(+li.dataset.level);
  });
  $('#daily-btn').addEventListener('click', startDaily);

  // ───────────────── a run ─────────────────
  let run = null;

  function pickLevelCats(level) {
    let pool = shuffle(CATEGORIES.filter(c => c.depth === level));
    if (pool.length < Q_PER_LEVEL) pool = pool.concat(shuffle(CATEGORIES.filter(c => c.depth === level - 1)));
    return pool.slice(0, Q_PER_LEVEL);
  }

  function startLevel(level) {
    const d = DEPTHS[level - 1];
    run = { mode: 'level', depth: d, cats: pickLevelCats(level), i: 0, score: 0, lives: d.lives, results: [], time: d.time };
    begin();
  }

  function startDaily() {
    const date = today();
    let seed = 0; for (const c of 'minillion' + date) seed = (seed * 33 + c.charCodeAt(0)) >>> 0;
    const rng = seededRng(seed);
    const plan = [1, 1, 2, 2, 3, 4, 5];
    const used = new Set();
    const cats = plan.map(depth => {
      const pool = CATEGORIES.filter(c => c.depth === depth && !used.has(c.id));
      const c = pool[Math.floor(rng() * pool.length)];
      used.add(c.id);
      return c;
    });
    run = { mode: 'daily', depth: { name: `Daily Dive · ${date}`, level: 0, color: '#ff6b6b' }, cats, i: 0, score: 0, lives: 3, results: [], time: 25, date };
    begin();
  }

  function begin() {
    window.__darkDepth = run.depth.level >= 4;
    $('#t-level').textContent = run.depth.name;
    go('trivia-play');
    ask();
  }

  function renderHud() {
    $('#t-score').textContent = run.score;
    $('#t-lives').textContent = '🐚'.repeat(Math.max(0, run.lives));
    $('#t-progress').innerHTML = run.cats.map((c, k) => {
      const r = run.results[k];
      return `<i class="${r ? (r.points ? 'done' : 'miss') : k === run.i ? 'now' : ''}"></i>`;
    }).join('');
  }

  let timerRAF = null;
  function ask() {
    const cat = run.cats[run.i];
    run.awaiting = true;
    run.qStart = performance.now();
    $('#t-prompt').textContent = cat.prompt;
    $('#t-feedback').textContent = ''; $('#t-feedback').className = 't-feedback';
    $('#t-reveal').hidden = true;
    $('#t-form').hidden = false;
    $('#t-answer').value = '';
    $('#t-answer').disabled = false;
    setTimeout(() => $('#t-answer').focus(), 30);
    renderHud();
    cancelAnimationFrame(timerRAF);
    const tick = () => {
      if (!run || !run.awaiting) return;
      const left = 1 - (performance.now() - run.qStart) / (run.time * 1000);
      const bar = $('#t-timer');
      bar.style.transform = `scaleX(${Math.max(0, left)})`;
      bar.classList.toggle('low', left < 0.25);
      if (left <= 0) return finishQuestion(null);
      timerRAF = requestAnimationFrame(tick);
    };
    timerRAF = requestAnimationFrame(tick);
  }

  $('#t-form').addEventListener('submit', e => {
    e.preventDefault();
    if (!run || !run.awaiting) return;
    const text = $('#t-answer').value.trim();
    if (!text) return;
    const cat = run.cats[run.i];
    const idx = matchAnswer(cat, text);
    if (idx < 0) {
      run.lives--;
      sfx.nope();
      $('#t-answer').value = '';
      $('#t-feedback').textContent = `“${text}” isn't on the list${run.lives > 0 ? ' · try again!' : ''}`;
      $('#t-feedback').className = 't-feedback bad';
      const f = $('#t-form'); f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake');
      renderHud();
      if (run.lives <= 0) finishQuestion(null, true);
      return;
    }
    finishQuestion(idx);
  });

  function finishQuestion(idx, outOfLives = false) {
    run.awaiting = false;
    cancelAnimationFrame(timerRAF);
    const cat = run.cats[run.i];
    const points = idx == null ? 0 : rarityPoints(cat, idx);
    const tier = idx == null ? { name: outOfLives ? 'Out of shells' : "Time's up", cls: 'miss' } : rarityTier(points);
    run.score += points;
    run.results.push({ prompt: cat.prompt, answer: idx == null ? null : cat.answers[idx].display, points, tier: tier.cls });
    if (idx != null) (tier.cls === 'rare' || tier.cls === 'legendary') ? sfx.rare() : sfx.pass();
    else sfx.pop();

    const top = cat.answers.slice(0, 4).filter((a, k) => k !== idx).slice(0, 3);
    const deep = cat.answers.slice(-4).filter((a, k) => cat.answers.length - 4 + k !== idx).slice(-3);
    const last = run.i >= run.cats.length - 1 || run.lives <= 0;
    $('#t-form').hidden = true;
    $('#t-feedback').textContent = '';
    const r = $('#t-reveal');
    r.innerHTML = `
      <span class="tier ${tier.cls}">${tier.name}</span>
      <div class="pts">+${points}</div>
      ${idx != null ? `<div class="your">${esc(cat.answers[idx].display)}</div>
        <div class="muted">#${idx + 1} most common of ${cat.answers.length} answers on our list</div>` : ''}
      <div class="lists">
        <div><b>Most popular</b>${top.map(a => `<span>${esc(a.display)}</span>`).join('')}</div>
        <div><b>Deep cuts</b>${deep.map(a => `<span>${esc(a.display)}</span>`).join('')}</div>
      </div>
      <div class="row center"><button class="btn primary" id="t-next">${last ? 'See results' : 'Next prompt →'}</button></div>`;
    r.hidden = false;
    renderHud();
    const next = $('#t-next');
    next.focus();
    next.addEventListener('click', () => {
      if (last) return finishRun();
      run.i++;
      ask();
    });
  }

  function finishRun() {
    const d = run.depth;
    const failedLives = run.lives <= 0;
    const share = shareText();
    if (run.mode === 'daily') {
      const prevDaily = store.get('daily', null);
      if (!prevDaily || prevDaily.date !== run.date || run.score > prevDaily.score) store.set('daily', { date: run.date, score: run.score });
      $('#r-emoji').textContent = run.score >= 450 ? '🐋' : run.score >= 300 ? '🐬' : '🐠';
      $('#r-title').textContent = 'Daily Dive done!';
      $('#r-stars').textContent = '';
      $('#r-sub').textContent = 'New prompts tomorrow. Share your score with your friends!';
      $('#r-next').hidden = true;
    } else {
      const passed = !failedLives && run.score >= d.pass;
      const stars = passed ? starsFor(d, run.score) : 0;
      const p = progress();
      p.best[d.level] = Math.max(p.best[d.level] || 0, run.score);
      p.stars[d.level] = Math.max(p.stars[d.level] || 0, stars);
      if (passed && d.level < DEPTHS.length) p.unlocked = Math.max(p.unlocked, d.level + 1);
      store.set('trivia', p);
      $('#r-emoji').textContent = passed ? (d.level === DEPTHS.length ? '👑' : '🏆') : '🫧';
      $('#r-title').textContent = passed ? (d.level === DEPTHS.length ? 'You conquered the Abyss!' : `${d.name} cleared!`) : failedLives ? 'Out of shells!' : 'Not deep enough…';
      $('#r-stars').textContent = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
      const [, s2, s3] = starTargets(d);
      $('#r-sub').textContent = passed ? (stars < 3 ? `Score ${stars < 2 ? s2 : s3}+ for the next star.` : 'Perfect dive!') : `You need ${d.pass} points to pass. Rarer answers score more!`;
      const canNext = d.level < DEPTHS.length && p.unlocked > d.level;
      $('#r-next').hidden = !canNext;
    }
    if (run.mode === 'daily' || run.score > 0) sfx.win();
    $('#r-score').textContent = run.score;
    $('#r-answers').innerHTML = run.results.map(r => `<li>${esc(r.prompt)}: <b>${r.answer ? esc(r.answer) : '—'}</b><span class="t tier ${r.tier}">+${r.points}</span></li>`).join('');
    run.share = share;
    window.__darkDepth = false;
    go('trivia-result');
  }

  function shareText() {
    const squares = run.results.map(r => TIER_SQUARE[r.tier] || '⬜').join('');
    return `MINILLION 🐡 ${run.depth.name}\n${squares}\n${run.score} pts`;
  }

  $('#r-share').addEventListener('click', () => {
    navigator.clipboard?.writeText(run.share).then(() => toast('Result copied!'), () => toast(run.share, 5000));
  });
  $('#r-retry').addEventListener('click', () => run.mode === 'daily' ? startDaily() : startLevel(run.depth.level));
  $('#r-next').addEventListener('click', () => startLevel(run.depth.level + 1));
  $('#trivia-quit').addEventListener('click', () => {
    if (run && run.awaiting && !confirm('Quit this dive?')) return;
    if (run) run.awaiting = false;
    cancelAnimationFrame(timerRAF);
    window.__darkDepth = false;
    go('trivia-map');
  });
  onLeave('trivia-play', () => { if (run) run.awaiting = false; cancelAnimationFrame(timerRAF); });
})();
