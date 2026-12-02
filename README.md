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

A grimdark 2D run-and-gun platformer in `public/gilded-flock/`. You play a Penitent Goose in power armour who purges heretic swans, pigeon gunners, rats and servo-pigeons through a gothic hive-cathedral. It ends in a fight with **Mor'Krumb, the Leavened One**, a daemon made of bread.

- Play it at `/gilded-flock/` (`http://localhost:3000/gilded-flock/` with the server, or `public/gilded-flock/` on GitHub Pages).
- Controls: **A/D** move, **Space** jump (press again to flap, hold to glide), **mouse** aim, **left click / K** Honk-Bolter, **right click / J** chainsword (parries bullets), **Shift / L** dash, **E** HONK (stuns and reflects shots), **Q** HOLY HONK when Zeal is full, **Esc** pause, **M** mute. Gamepads work too.
- Five areas: a tutorial, the Ruined Hive, the Manufactorum, a three-wave arena and the boss. Shrines are checkpoints.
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
