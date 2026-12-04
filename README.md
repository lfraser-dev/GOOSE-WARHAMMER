# 🐡 MINILLION

A deep-sea trivia party game inspired by Krillion. Pass the puffer with your friends before it pops, or dive through five depths of trivia where **rarer answers score more**.

## Modes

### 🐡 Puffer Party (multiplayer)
- Everyone gets the same category, like *"Name a dog breed"*.
- Whoever holds the puffer types an answer that fits. A valid answer **passes the puffer** to the next player.
- The puffer has a **hidden fuse of 10 to 30 seconds**. When it pops, whoever is holding it loses a life.
- Answers can't be reused (synonyms and spelling variations count as used). Wrong answers don't pass the puffer.
- Last diver floating wins.

Ways to play:
- **Online rooms**: host a room and share the 4-letter code or invite link. Rooms can be private (code only) or public, and there's *Join a random public room*.
- **Vs bots**: you against 1 to 5 bots.
- **Pass & play**: 2 to 8 people sharing one screen.
- Host settings: lives (1 to 5), difficulty (Chill / Mixed / Brutal), add bots, kick players.

### 🤿 Trivia Dive (levels)
| Depth | Name | Timer | Shells | Pass |
|---|---|---|---|---|
| 1 | The Shallows | 30s | 3 | 250 |
| 2 | The Reef | 25s | 3 | 320 |
| 3 | The Twilight Zone | 20s | 3 | 360 |
| 4 | The Midnight Zone | 16s | 2 | 400 |
| 5 | The Abyss | 13s | 2 | 420 |

- 7 prompts per level. Answers score by rarity: common ≈ 10 pts, legendary up to 100.
- Wrong answers cost a shell 🐚. Run out and the dive ends.
- Beat the pass score to unlock the next depth; +120 and +240 over it for ⭐⭐ and ⭐⭐⭐.
- **Daily Dive**: the same 7 prompts for everyone each day, with a shareable emoji result.

## 🪿 Bonus game: The Gilded Flock

A grimdark 2D run-and-gun platformer in `public/gilded-flock/`. You play a Penitent Goose in power armour on a 30-level crusade in five acts, hunting Threnody, the Hollow Song: a daemon beneath the hive that devoured Saint Cygnus and stole his halo. There's a prologue, a visual-novel briefing before every level (Brother Anser and Confessor Mallard), boss intros with title cards and lines, and an ending.

- **Main menu** with Continue / The Armoury / New Crusade / Controls / Options (sound, music, screen shake).
- **Campaign:** level 1 is the tutorial. After it, the crusade map opens, split into five acts (I The Hive-Shrine, II The Underhive, III The Spire of Heresy, IV The Gilded Abyss, V The Abyssal Heart). Levels aren't all waves-then-boss: there are rescue levels (smash cages to free captured geese), champion hunts (kill the marked captains), escapes (outrun a collapsing wall of fire), trap gauntlets (swinging blades, crushers, flame vents) and hold-outs (survive the timer) with six levels each. There's a boss every 3 levels and a champion miniboss between them. Themes include cathedral, forge, bakery, sewer, frozen spire, crypt, burning scriptorium, heretic sanctum, rust gardens, drowned docks, the bone ossuary, the void and the throne. Progress, best ranks and tithes are saved.
- **Armoury:** a dedicated screen with a weapon grid, stats, a live preview of the goose wielding the weapon, and upgrades. Clearing levels earns **tithes**. Each weapon has three Sanctification levels: the first two add damage plus fire rate or swing speed, and the third unlocks a relic perk. Every level re-forges the weapon in better materials: Standard-issue iron, Blessed gunmetal and brass, Master-crafted crimson lacquer and gold, then a black-and-gold Relic with burning runes, and every melee weapon has its own relic perk (bleeding wounds, chain lightning, healing finishers, executions and more).
  - **Guns (19):** Storm Bolter, Inferno Pistol, Exitus Rifle (a hitscan bolt-action sniper with a laser sight), Grav-Gun (a singularity that drags heretics together and crushes them), Volkite Caliver (a beam whose kills burst and ignite their neighbours), Honk-Bolter, Twin Hymnal Pistols, Scatter-Blunderbuss, Promethium Flamer, Censer Mortar, Penitent Arbalest, Psalm-Spitter gatling, Tesla Thurible (chain lightning), Hymnal Swarm (homing micro-missiles), Saw-Launcher (ricocheting saw blades), Meltagun (a short-range heat-ray), Plasma Incinerator, Volley Organ (five pipes firing in a rippling sequence) and the Bell of Judgement (shockwaves that shatter enemy shots).
  - **Melee (14):** Power Sword, Crozius Arcanum, Chain-Axe, Chainsword, Thunder Hammer, Saintly Talons, Relic Halberd, Executioner's Greataxe, Lightning Sabre, Censer Flail, Power Fist, the Chainfist (armour-shredding grinder), the two-handed Eviscerator and the twin-bladed Chain-Glaive.
- **Heretics:** horned cultist swans, pigeon gunners, rats, servo-pigeons, shield Brutes, Crow Bombers, Bomb-Ducks, Preachers who throw runic hex-shields over their flock, leaping Zealots, fire-flask Grenadiers, whirling Flagellants, phasing Warp-Banshees that shriek in rings, laser-sighted Marksmen, perching Gargoyles and frenzy-banner Bearers.
- **Controls and accessibility:** keyboard + mouse, gamepad, and touch (a floating move stick, an aim-and-fire stick and buttons). Every key can be rebound in Controls. Options has colour-vision filters (protanopia, deuteranopia, tritanopia) and a reduce-flashing switch.
- **Modes:** four difficulties (Pilgrim, Crusader, Inquisitor, Grimdark) in Options; The Last Stand, an endless wave survival with a champion every tenth wave; and the Gauntlet of Saints, a boss rush through every champion you have reached. Both keep a Hall of the Faithful leaderboard.
- **Look:** dynamic lighting (muzzle flashes, fire, explosions and braziers light the dark), glowing stained glass, god rays with drifting dust, floor haze, kill-pops, multi-kill slow-motion and combo callouts. Turn off "Fancy lighting" in Options on slower machines.
- **Bosses and champions:** Abbess Swanhilde, Mor'Krumb the Leavened One, the Coo-ttle Walker (and its Mk. II), Lord Cygnar the Black Swan, Sister Ignatia, Heresiarch Heronimus (and his Echo), Gorehorn the Warlord, the Organ of Unmaking, the Cleaver Sisters, the Hollow God-Gander, Skullhorn the Unbroken, Saint Corvina (Mother of Crows), the Cathedral Engine, the Thousand-Throat (a three-headed choir-hydra that bursts through the floor) and, at the very end, Threnody, the Hollow Song (a colossal daemon whose hands slam the arena). Every boss is hand-drawn and towers over the goose, rendered with a heavy ink outline, top-down lighting and a coloured rim light, and they burn with embers once enraged.
- **Controls:** **A/D** move, **Space** jump/flap/glide, **mouse** aim, **left click / K** shoot, **right click / J** melee combo (parries bullets), **Shift / L** dash, **E** HONK, **Q** HOLY HONK, **Esc** pause, **M** mute. Gamepads work too.
- There are no image or sound files. Everything is drawn and synthesised in code (plain canvas plus WebAudio).

## Running it

Needs [Node.js](https://nodejs.org) 18 or newer. There are **no dependencies** to install.

```bash
node server.js
# open http://localhost:3000
```

Use `PORT=8080 node server.js` to change the port. To play online with friends on other networks, deploy it to any Node host (Render, Railway, Fly.io, a VPS…). It's one process with no database.

The `public/` folder also works as a static site (e.g. GitHub Pages). Trivia Dive, vs bots and pass & play all work there, but online rooms need `server.js`.

## Project layout

```
server.js            zero-dependency Node server: static files + rooms (SSE + POST)
public/index.html    all screens
public/css/style.css
public/js/data.js    category bank (answers ordered common → rare, aliases with |)
public/js/core.js    answer matching + Puffer Party engine (shared by browser and server)
public/js/ui.js      screens, sound, the puffer drawing
public/js/party.js   Puffer Party client (online / bots / pass & play)
public/js/trivia.js  Trivia Dive levels + Daily Dive
test/engine.test.js  quick engine + matcher tests (node test/engine.test.js)
```

## Adding categories

Open `public/js/data.js` and add a line:

```js
['snacks', 'Name a crisp flavour', 2, 'ready salted, salt and vinegar|salt & vinegar, cheese and onion, prawn cocktail, ...'],
```

- The number is the depth (1 easiest to 5 hardest).
- List answers from **most common to rarest**, since that order sets the points.
- Use `|` for other accepted spellings of the same answer.
- Categories with 30+ answers are also used in Puffer Party.
