# Emberfall Hollow

[![make.fun · best-survival-game-20261130-2200](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/gongjue1/makefun-survival-game-20261130/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/gongjue1/makefun-survival-game-20261130/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)

**Emberfall Hollow** is an original 2D survival game for desktop browsers, built for the
make.fun bounty “Make the best survival game” (best-survival-game-20261130-2200,
$100 prize pool, fifty paid places).

You are **Wren**, a lantern-keeper lost in a hollow where the dark has teeth. By day you
gather emberwood, stone and glowberries from ember trees, glow rocks and berry bushes.
Before dusk you spend what you gathered: a **campfire** for warmth, light and cooking,
**palisade walls** that block the night hunters, and a **leaf shelter** to rest in.
You can craft a **stone spear** and **roast berries** over your fire. At night the
**Umbral Hounds** wake: they are faster after dark, they fear firelight, and hunger and
cold drain you while you hide. Survive the night, see the dawn, and go again — each new
day the hollow grows bolder.

## Play

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. The game is plain static files under
`game/` with no build step and no network request.

- **WASD / arrows** — move
- **E** — gather from the nearest tree, rock, bush or log
- **F** — eat (roast berries first, then glowberries)
- **1 / 2 / 3** — choose campfire / palisade wall / leaf shelter, then click to place it
- **C** — craft a stone spear · **R** — roast berries (needs a campfire nearby)
- **Mouse click** — attack a hound, or place the chosen building
- **Enter** — restart after the hollow claims you

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

That copies `game/` and `screenshots/` to `out/` and writes `out/dossier.json` with the
vendored make.fun library (`vendor/makefun-game.ts`, unchanged from the kit).

## Layout

- `game/index.html`, `game/style.css` — the page
- `game/src/config.js` — tuning constants
- `game/src/random.js` — seeded random generator
- `game/src/world.js` — world generation and resource nodes
- `game/src/inventory.js` — inventory, crafting and building rules
- `game/src/enemies.js` — the Umbral Hounds
- `game/src/engine.js` — game state, day-night clock, needs, gathering and combat
- `game/src/render.js` — world, characters and HUD drawing
- `game/src/input.js` — keyboard and mouse
- `game/src/shots.js` — deterministic screenshot scenes (`?shot=cover|camp|night|dawn`)
- `game/src/main.js` — entry point

## License

MIT — see `LICENSE`.
