// Quick sanity tests: node test/engine.test.js
const assert = require('assert');
const { CATEGORIES } = require('../public/js/data.js');
const { matchAnswer, PartyGame, rarityPoints } = require('../public/js/core.js');

const cat = id => CATEGORIES.find(c => c.id === id);
const is = (id, text, expected) => {
  const i = matchAnswer(cat(id), text);
  assert.strictEqual(i < 0 ? null : cat(id).answers[i].display, expected, `${id}: "${text}"`);
};

// matching: aliases, plurals, typos, case, "the"
is('dog_breeds', 'Alsatian', 'german shepherd');
is('dog_breeds', 'labradors', 'labrador');
is('fruits', 'Pinapple', 'pineapple');
is('countries_europe', 'The Netherlands', 'netherlands');
is('programming', 'C++', 'c++');
is('monarchs', 'Henry 8', 'henry viii');
is('fruits', 'car', null);
is('countries_europe', 'Australia', null);

// rarity: first answer is cheap, last is 100
assert.strictEqual(rarityPoints(cat('fruits'), 0), 10);
assert.strictEqual(rarityPoints(cat('fruits'), cat('fruits').answers.length - 1), 100);

// every category parses and has enough answers
for (const c of CATEGORIES) assert(c.answers.length >= 10, c.id + ' has too few answers');
assert.strictEqual(new Set(CATEGORIES.map(c => c.id)).size, CATEGORIES.length, 'duplicate category ids');

// party: passing, repeats, turn order, pops, winner
let now = 0;
const g = new PartyGame({ rng: () => 0 }); // deterministic: fuse = 10s, first player starts
g.addPlayer('a', 'Ann'); g.addPlayer('b', 'Ben'); g.addPlayer('c', 'Cat');
g.settings.lives = 1; g.players.forEach(p => (p.lives = 1));
g.start(now);
assert.strictEqual(g.turnId, 'a');
const first = g.category.answers[0].display;
assert.strictEqual(g.submit('b', first, now).error, 'Not your turn');
assert.strictEqual(g.submit('a', first, now).ok, true);
assert.strictEqual(g.turnId, 'b');
assert.strictEqual(g.submit('b', first, now).reason, 'used');
assert.strictEqual(g.submit('b', 'zzzzzz', now).reason, 'nope');
assert.strictEqual(g.turnId, 'b', 'wrong answers keep the puffer');
assert(!JSON.stringify(g.publicState(now)).includes('fuse'), 'fuse must stay secret');
g.tick(now + 10000); // pop on Ben
assert.strictEqual(g.phase, 'popped');
assert.strictEqual(g.player('b').alive, false);
g.tick(now + 20000); // next round
assert.strictEqual(g.phase, 'playing');
assert.notStrictEqual(g.turnId, 'b', 'dead players are skipped');
g.tick(now + 40000); // pop again → one left
g.tick(now + 50000);
assert.strictEqual(g.phase, 'over');
assert.ok(g.winnerId);

// bots finish a game on their own
const h = new PartyGame();
h.addPlayer('me', 'Me'); h.addBot(); h.addBot();
h.removePlayer('me'); h.addPlayer('me', 'Me', true); h.hostId = 'me';
h.start(0);
for (now = 0; now < 2e6 && h.phase !== 'over'; now += 100) h.tick(now);
assert.strictEqual(h.phase, 'over', 'bot game should end');

console.log('✅ all tests passed');
