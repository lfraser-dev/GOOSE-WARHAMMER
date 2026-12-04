'use strict';
// The story of the crusade: a prologue, a briefing before every level, boss intro lines and an ending.
// Brother Anser, the Penitent Goose, is guided by Confessor Mallard. Their enemy is Saint Cygnus,
// once the greatest saint of the Gilded Flock, who went down into the Abyss beneath the hive and came
// back singing, crowned as the Swan-Emperor. Every heretic in the hive serves his Hollow Song.

const PROLOGUE = [
  'Anserine Prime. A shrine-world of the Gilded Flock.',
  'For a thousand years the Goose-Saints kept the faith, and the hive sang only hymns.',
  'Then Saint Cygnus, greatest of them all, went down into the Abyss beneath the hive to silence a whisper.',
  'He came back singing. And every swan that heard his song turned heretic.',
  'Now the cathedrals are full of horns and cleavers, and the faithful are silent.',
  'In the deepest penitent-cell, a goose in power armour opens his eyes.',
  'Brother Anser. His penance is over. His crusade begins.',
];
const EPILOGUE = [
  'The Hollow Song breaks in the Swan-Emperor’s throat, and the Abyss falls silent.',
  'What was left of Saint Cygnus whispers one word as the gold flakes from his wings: “forgive.”',
  'Brother Anser climbs back into the light. Behind him, the cathedrals ring with hymns again.',
  'Confessor Mallard enters his name in the Book of Saints. Anser crosses it out.',
  '“A saint started this,” he says. “I am only a goose.”',
  'The crusade is over. The Flock is free. HONK.',
];
// speakers: anser (you), mallard (your confessor), vox (heretic broadcasts), cygnus (the Swan-Emperor), corvina, heron
const LEVEL_STORY = [
  { act: 0, lines: [['mallard', 'Brother Anser. The heretics hold the Narthex. Reach the inner nave and you may yet save the shrine.'], ['anser', 'Point me at them, Confessor.']] },
  { lines: [['mallard', 'The manufactorum forges blades for the cult. Abbess Swanhilde guards it. She was my pupil once.'], ['vox', 'The Emperor is coming. The Emperor is SINGING.'], ['anser', 'Then I will stop his choir one swan at a time.']] },
  { lines: [['mallard', 'The hive’s bread has turned. Something in the ovens heard the Song and rose.'], ['anser', 'I have purged many things, Confessor. Never a loaf.']] },
  { lines: [['mallard', 'Our faithful are caged in the drowned reliquary, waiting to be sung to. Free them, Anser.'], ['anser', 'No goose gets left behind.']] },
  { lines: [['mallard', 'The heretics have built a walking war-engine at the Frozen Spire. It guards the road to the Black Swan.'], ['vox', 'Lord Cygnar knows your name, little goose.']] },
  { lines: [['mallard', 'Lord Cygnar, the Black Swan. The Emperor’s herald. Break him and the Act falls with him.'], ['anser', 'Who is this Emperor they all sing for?'], ['mallard', 'Kill the herald. Then ask me again.']] },
  { act: 1, lines: [['mallard', 'The Black Swan’s last words were a name. Cygnus. Saint Cygnus. He is the Swan-Emperor.'], ['anser', 'A saint did all of this?'], ['mallard', 'The greatest of us. He went into the Abyss and came back wrong. Follow his trail into the underhive.']] },
  { lines: [['mallard', 'Sister Ignatia burns the old scriptures so no one remembers what Cygnus used to be.'], ['vox', 'Burn the books, burn the goose, burn it ALL.']] },
  { lines: [['mallard', 'Heresiarch Heronimus taught the swans the Song. He is building something in his sanctum. Something holy.'], ['anser', 'Holy?'], ['mallard', 'A false god. A goose-shaped one.']] },
  { lines: [['mallard', 'The Heresiarch’s gardens are rotting and the rot is spreading. Run, Anser. The fire behind you will not wait.'], ['anser', 'Fire? What fire?'], ['mallard', 'RUN.']] },
  { lines: [['mallard', 'Gorehorn the Warlord arms the cult. Every cleaver in the hive came from his foundry.'], ['vox', 'GOREHORN SMASH THE LITTLE GOOSE!']] },
  { lines: [['mallard', 'The great Organ plays the Hollow Song across the whole hive. Silence it and the swans will hear themselves again.'], ['anser', 'I never liked organ music.']] },
  { act: 2, lines: [['mallard', 'The Organ is silent, but the Song goes on. It comes from above now: the Spire of Heresy.'], ['anser', 'Up, then.'], ['mallard', 'Mark the cult’s captains in the docks. Hunt them. No captains, no army.']] },
  { lines: [['mallard', 'They rebuilt the war-engine. Bigger. Angrier. It holds the Frost Bastion.'], ['vox', 'Mark Two! Mark TWO!']] },
  { lines: [['mallard', 'The Cleaver Sisters, Swanhilde and Ignatia, together again. The Emperor raised them both.'], ['anser', 'Then I’ll put them both down. Again.']] },
  { lines: [['mallard', 'The Ossuary Deep is full of traps the cult left for us. Watch the blades, Anser. And the floor.'], ['anser', 'And the ceiling?'], ['mallard', 'Especially the ceiling.']] },
  { lines: [['heron', 'You killed me, goose. I left an echo. Echoes do not die.'], ['anser', 'Echoes fade.']] },
  { lines: [['mallard', 'There it is. The God-Gander. Heronimus built a god for the swans to worship, and it is hollow inside.'], ['anser', 'Hollow?'], ['mallard', 'Empty. A crown with nobody under it. Cygnus wants its halo. Break it first.']] },
  { act: 3, lines: [['mallard', 'The God-Gander is broken, but the Emperor took the halo. He has gone down into the Gilded Abyss.'], ['anser', 'Then I follow him down.'], ['cygnus', 'Come, little brother. Come and hear the Song.']] },
  { lines: [['mallard', 'Gorehorn had a brother. He holds the Bridge of Bones and he does not break.'], ['vox', 'SKULLHORN DOES NOT BREAK.']] },
  { lines: [['mallard', 'Saint Corvina keeps the Rookery. She was the Emperor’s first convert, and his crows see everything.'], ['corvina', 'My children are hungry, goose. You will do.']] },
  { lines: [['mallard', 'The Warp-Choir sings so loudly it is tearing the hive apart. Cut through them before the walls fall.'], ['anser', 'Confessor, the walls are already falling.'], ['mallard', 'Then be quick.']] },
  { lines: [['mallard', 'A walking chapel of guns guards the Emperor’s nave. The heretics call it holy. I call it scrap.'], ['vox', 'ALL GUNS, ALL HYMNS.']] },
  { lines: [['cygnus', 'Brother Anser. You have come so far to kneel.'], ['anser', 'I came to finish what you started, Saint Cygnus.'], ['cygnus', 'I am no saint. I am your EMPEROR.']] },
  { act: 4, lines: [['mallard', 'He is not dead. He fled into the heart of the Abyss with the halo. If he wears it, he will ascend.'], ['anser', 'And if he ascends?'], ['mallard', 'Then every goose on Anserine Prime will sing his song forever. The Abyss is collapsing behind him. RUN.']] },
  { lines: [['mallard', 'The last faithful are caged in the Choir-Cells, waiting to be sung into swans. Free every one.'], ['anser', 'Every one.']] },
  { lines: [['mallard', 'The Emperor’s Choir-Captains lead what is left of his army. Hunt them through the bone-halls.'], ['vox', 'The Emperor ASCENDS. The Emperor ASCENDS.']] },
  { lines: [['mallard', 'The Abyss defends its heart with blades and fire. There is no army left, Anser. Only the traps, and him.'], ['anser', 'Good. I was getting tired of swans.']] },
  { lines: [['mallard', 'His last loyal heretics will throw everything at you. Survive. Get to the throne.'], ['cygnus', 'Every swan in the Abyss is singing your name, brother. It is a funeral hymn.']] },
  { lines: [['cygnus', 'The halo is mine. The Song is mine. Kneel, and I will let you sing in my choir.'], ['anser', 'Saint Cygnus. I forgive you.'], ['cygnus', 'FORGIVE? I am ASCENDED.'], ['anser', 'Then I’ll bring you back down.']] },
];
// boss intro lines, shown on the title card
const BOSS_LINES = {
  krumb: 'I AM THE BREAD THAT WAS PROMISED.', abbess: 'Kneel, little goose. My cleaver is blessed.', walker: 'TARGET ACQUIRED. FIRING HYMNS.', blackswan: 'The Emperor sends his regards.',
  ignatia: 'Every book, every saint, every goose. Ash.', heron: 'I taught them the Song. Now hear me sing it.', warlord: 'GOREHORN SMASH!', organ: '(a chord so loud it hurts to see)',
  walker2: 'MARK TWO. MORE GUNS. MORE HYMNS.', twins: 'Two blades. One faith. No mercy.', shade: 'An echo of a heresy never dies.', godgander: '(it does not speak. it is hollow.)',
  skullhorn: 'My brother was weak. I do not break.', corvina: 'Feast, my children. Feast.', engine: 'ALL GUNS. ALL HYMNS. ALL HAIL.', emperor: 'Bow to thy Emperor.', ascendant: 'I am the Song. I am the Abyss. I am ASCENDED.',
};
const SPEAKERS = {
  anser: { name: 'Brother Anser', col: '#f2d27a' }, mallard: { name: 'Confessor Mallard', col: '#9ad87a' }, vox: { name: 'Heretic Vox', col: '#ff6a5a' },
  cygnus: { name: 'The Swan-Emperor', col: '#ffd36a' }, corvina: { name: 'Saint Corvina', col: '#ff8a6a' }, heron: { name: 'The Heresiarch’s Echo', col: '#d08aff' },
};

function drawPortrait(ctx, who, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (who === 'anser') { ctx.save(); ctx.scale(2.4, 2.4); drawGooseHead(ctx, 0, 0, false); ctx.restore(); }
  else if (who === 'mallard') { // an old hooded mallard with a monocle
    cel(ctx, [[-30, 40], [-34, -4], [-18, -34], [10, -38], [30, -18], [32, 40]], '#5a3a24', '#2a1a10', { seed: 3001, lw: 3 });
    cel(ctx, ePts(2, 4, 22, 20, 10), '#2e6a3a', '#173a1e', { seed: 3002, smooth: true, lw: 3 });
    cel(ctx, [[18, 4], [52, 8], [54, 14], [18, 16]], '#e0a030', '#8a5a10', { seed: 3003, lw: 2.6 });
    circ(ctx, 10, -2, 7, 'rgba(220,240,255,0.5)', 2.4); circ(ctx, 10, -2, 2.6, INK, 0); line(ctx, [[16, 2], [20, 30]], 1.4, C.gold, 3004, 0.1);
    line(ctx, [[-24, 26], [24, 26]], 3, C.gold, 3005, 0.2);
  } else if (who === 'vox') { // a vox-skull speaker crackling with static
    cel(ctx, ePts(0, 0, 28, 24, 10), '#6b6e78', '#34363e', { seed: 3010, smooth: true, lw: 3 });
    drawGooseSkull(ctx, 0, 0, 2.2, C.bone, C.boneS);
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(34, 0, 8 + i * 8, -0.7, 0.7); ctx.lineWidth = 3; ctx.strokeStyle = `rgba(255,90,70,${0.8 - i * 0.2 + Math.sin(t * 10 + i) * 0.15})`; ctx.stroke(); }
  } else if (who === 'cygnus') { // the Swan-Emperor: white head, imperial crown, golden eye
    cel(ctx, ePts(0, 0, 26, 20, 10), '#ffffff', '#a8a090', { seed: 3020, smooth: true, lw: 3 });
    cel(ctx, [[18, -6], [62, 0], [66, 6], [56, 10], [18, 10]], '#e85a1a', '#8a2a08', { seed: 3021, lw: 2.6 });
    eyeGlow(ctx, 6, -4, 5, '#ffb020', '#fffbe0');
    cel(ctx, [[-18, -16], [16, -18], [18, -32], [10, -26], [4, -42], [-2, -28], [-8, -42], [-12, -26], [-20, -32]], '#fff0b0', '#8c6a1e', { seed: 3022, lw: 2.4 });
  } else if (who === 'corvina') {
    cel(ctx, [[-30, 20], [-30, -12], [-16, -30], [6, -32], [22, -18], [18, 8], [0, 24]], '#a5241a', '#4a0a08', { seed: 3030, lw: 3 });
    cel(ctx, [[-14, -16], [8, -20], [22, -10], [70, 4], [76, 10], [58, 12], [18, 14], [-12, 12]], '#fff8e8', '#8a7e62', { seed: 3031, lw: 3 });
    eyeGlow(ctx, 4, -6, 4.4, '#ff3a1a', '#fff0c0');
  } else if (who === 'heron') {
    cel(ctx, ePts(0, 0, 16, 12, 9), '#c8c0f0', '#7a70b0', { seed: 3040, smooth: true, lw: 3 });
    cel(ctx, [[10, -5], [74, 1], [10, 6]], '#c8a048', '#7a5a18', { seed: 3041, lw: 2.6 });
    eyeGlow(ctx, 4, -2, 3.6, '#b0a0ff'); eyeGlow(ctx, -4, -4, 2.6, '#b0a0ff'); eyeGlow(ctx, 0, -12, 2.8, '#ff3a2a');
  }
  ctx.restore();
}

// ---------- the briefing screen ----------
function beginLevel(i) {
  Save.d.seen = Save.d.seen || {};
  const st = LEVEL_STORY[i];
  const pages = [];
  if (i === 0 && !Save.d.seen.prologue) pages.push({ crawl: PROLOGUE, title: 'The Gilded Flock' });
  if (st && st.act !== undefined) pages.push({ act: st.act });
  if (st) pages.push({ lines: st.lines });
  if (!pages.length) { startLevel(i); return; }
  Game.brief = { i, pages, p: 0, line: 0, t: 0, chars: 0, ending: false };
  Game.state = 'brief'; Sfx.bell();
}
function showEnding() { Game.brief = { i: -1, pages: [{ crawl: EPILOGUE, title: 'Laus Anseri' }], p: 0, line: 0, t: 0, chars: 0, ending: true }; Game.state = 'brief'; }
function briefDone() {
  const B = Game.brief;
  if (B.ending) { Game.state = 'title'; Game.panel = null; return; }
  Save.d.seen = Save.d.seen || {}; if (B.i === 0) Save.d.seen.prologue = true; Save.d.seen[B.i] = true; Save.write();
  startLevel(B.i);
}
function updateBrief(dt) {
  const B = Game.brief, pg = B.pages[B.p]; B.t += dt; B.chars += dt * 70;
  const adv = Input.hits.has('Space') || Input.hits.has('Enter') || Input.padHits.has(0) || Input.mLHit;
  if (Input.hits.has('Escape') || Input.padHits.has(9)) { Sfx.click(); briefDone(); return; }
  if (!adv) return;
  const cur = pg.crawl ? pg.crawl[B.line] : pg.lines ? pg.lines[B.line][1] : '';
  if (pg.act === undefined && B.chars < cur.length) { B.chars = 999; return; } // finish the line first
  Sfx.click();
  const n = pg.crawl ? pg.crawl.length : pg.lines ? pg.lines.length : 1;
  if (B.line + 1 < n) { B.line++; B.chars = 0; return; }
  B.p++; B.line = 0; B.chars = 0; B.t = 0;
  if (B.p >= B.pages.length) briefDone();
}
function drawBrief() {
  const B = Game.brief, pg = B.pages[B.p], t = Game.t; ART.boil = Math.floor(t * 8);
  const lv = B.i >= 0 ? LEVELS[B.i] : LEVELS[LEVELS.length - 1];
  setBackgrounds(lv.theme);
  ctx.drawImage(BG.sky, -100, -140); drawLayer(BG.cath, 0, 0, -160, 0, 336);
  ctx.fillStyle = 'rgba(8,4,4,0.72)'; ctx.fillRect(0, 0, VW, VH);
  if (pg.crawl) {
    txt(ctx, pg.title, VW / 2, 120, 64, '#f2d27a', 'center', F_TITLE, 10);
    line(ctx, [[VW / 2 - 260, 166], [VW / 2 + 260, 166]], 3, C.gold, 3100, 0.5);
    ctx.font = `26px ${F_HUD}`;
    let y = 220;
    for (let i = 0; i <= B.line; i++) {
      const s = pg.crawl[i], show = i < B.line ? s : s.slice(0, Math.floor(B.chars));
      for (const l of wrapText(ctx, show, 900)) { txt(ctx, l, VW / 2, y, 26, i === B.line ? '#fff2d0' : '#bfae8e', 'center', F_HUD, 0); y += 34; }
      y += 8;
    }
  } else if (pg.act !== undefined) {
    const A = ACTS[pg.act], k = Math.min(1, B.t / 0.6);
    ctx.save(); ctx.globalAlpha = k;
    txt(ctx, A.name.toUpperCase(), VW / 2, 270, 34, '#ffb0a0', 'center', F_HUD);
    txt(ctx, A.title, VW / 2, 340, 84, '#f2d27a', 'center', F_TITLE, 12);
    line(ctx, [[VW / 2 - 320 * k, 400], [VW / 2 + 320 * k, 400]], 4, C.gold, 3101, 0.5);
    drawSigil(ctx, VW / 2, 470, 2.4, '#b3261e', 4);
    ctx.restore();
  } else {
    txt(ctx, `LEVEL ${B.i + 1}`, 80, 80, 20, '#c9b48a', 'left');
    txt(ctx, lv.name, 80, 124, 52, '#f2d27a', 'left', F_TITLE, 9);
    const OBJ = { rescue: 'Objective: free every caged goose', hunt: 'Objective: hunt down the marked heretic captains', escape: 'Objective: outrun the collapse', traps: 'Objective: survive the trap gauntlet', holdout: 'Objective: hold the line' }[lv.kind];
    if (OBJ) txt(ctx, OBJ, 82, 166, 22, '#ffb07a', 'left');
    let y = 250;
    for (let i = 0; i <= B.line; i++) {
      const [who, s] = pg.lines[i], sp = SPEAKERS[who], cur = i === B.line, show = cur ? s.slice(0, Math.floor(B.chars)) : s;
      const left = who !== 'anser', px = left ? 150 : VW - 150;
      ctx.save(); ctx.globalAlpha = cur ? 1 : 0.55;
      panel(left ? 250 : 180, y - 40, 850, 96, 3110 + i);
      cel(ctx, ePts(px, y + 8, 56, 56, 12), '#2a1c18', '#140c08', { seed: 3120 + i, smooth: true, lw: 4 });
      ctx.save(); ctx.beginPath(); ctx.arc(px, y + 8, 52, 0, TAU); ctx.clip(); drawPortrait(ctx, who, px - (who === 'anser' ? 6 : 10), y + 12, who === 'anser' ? 1.2 : 1, t); ctx.restore();
      txt(ctx, sp.name, left ? 274 : 204, y - 18, 20, sp.col, 'left', F_HUD);
      ctx.font = `22px ${F_HUD}`;
      wrapText(ctx, show, 800).slice(0, 2).forEach((l, q) => txt(ctx, l, left ? 274 : 204, y + 14 + q * 26, 22, '#f4e6c0', 'left', F_HUD, 0));
      ctx.restore();
      y += 116;
    }
  }
  if (Math.sin(t * 5) > -0.3) txt(ctx, 'SPACE  continue     ESC  skip', VW / 2, VH - 30, 18, '#bfae8e', 'center');
}
