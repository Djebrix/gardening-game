[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Djebrix/gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Djebrix/gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

# PETALBROOK GARDEN

An original 2D canvas gardening game for the [make.fun bounty](https://make.fun/bounty/best-gardening-game-20261201-2200). Tend four beds through the seasons: plant seeds, water them with the can, watch crops grow through five visible stages, and pick the ripe ones into your basket for coins.

## How to play

- **Seeds (keys 1–5)** — pick a packet, click a plot to plant. Out of seeds? One is bought on the spot if you can afford it.
- **Watering can (key 6)** — click a plot to water it. The can holds 10; refill at the well (key R).
- **Harvest basket (key 7)** — click a glowing ripe crop to pick it; the sale lands in coins at once.
- **End Day (key N)** — watered crops grow overnight; dry crops stall. The calendar moves on.
- **Seasons** — Spring, Summer, Autumn, Winter, 7 days each. Every crop grows half again as fast in its favourite season, so the choice is always what to plant now versus what the season rewards.
- **Arrows / WASD** — move the gardener · **Space / Enter** — use the held tool · **M** — mute

Five crops pay off on different schedules: quick Sunpetals (2 days), Ember Carrots and Moonberries (3 days), hardy Frost Turnips (2 days, love Winter), and the long bet — Star Melons (5 days, 30 coins).

## How to run

```sh
node serve.ts
# open http://localhost:8080
```

Static files only — no build step, no network requests, all art and sound drawn and synthesized in code (WebAudio). Screenshots were taken with `?shot=cover|planting|harvest|autumn`, which sets up real playable garden states.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies `game/` and `screenshots/` to `out/` and writes `out/dossier.json`. Two runs write byte-identical output.
