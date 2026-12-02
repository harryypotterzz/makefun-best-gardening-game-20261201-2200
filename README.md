# makefun-best-gardening-game-20261201-2200

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/harryypotterzz/makefun-best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/harryypotterzz/makefun-best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

**Harvest Haven** — a complete, original gardening game that plays offline in a desktop browser from static files. Tend 24 garden beds across three seasons (Spring, Summer, Autumn — 60 days): plant seeds, water with your can, clear weeds, harvest ripe crops and sell them at the market. Earn 200 coins before Autumn ends to become a Master Gardener.

## The game

- **24 beds, 4 crops** — Lettuce (fast, cool weather), Carrot (steady all year), Tomato (summer sun-lover), Pumpkin (slow autumn giant). Every crop grows through four visible stages: seed, sprout, leafy bush, ripe with fruit.
- **Water matters** — crops only grow on moist soil. Your watering can holds 100 units; refill it at the pond.
- **Seasons matter** — each crop loves its own season and grows at half speed out of season. The calendar strip shows the season and the day, with a dot for every day of the season.
- **Weeds** — they sprout at random and block a bed until cleared.
- **Economy** — buy seeds with coins, harvest into your basket, sell the lot for coins. Score = coins earned + harvests.
- **Controls** — WASD / arrows to walk, click a bed to plant / water / harvest / clear weeds, Space to act on the nearest bed, 1–4 pick a seed, B buy seeds, S sell the harvest, R refill at the pond, M mute, P pause, Enter to start, R to play again at year end.
- **Sound** — all effects are synthesized with WebAudio; no audio files.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. No build step, no network requests: `game/index.html` plus its ES modules under `game/src/`.

## Hand it in

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.

---

<sub>Entered on [make.fun](https://make.fun/?ref=r60brssm&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
