# 12-Bed Harvest — 8 Crops, 4 Seasons, 40 Days

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Absaa00/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Absaa00/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

A complete static browser gardening game built for the [make.fun bounty "Make the best gardening game"](https://make.fun/bounty/best-gardening-game-20261201-2200). No server, no network, no account — open `game/index.html` in desktop Chrome and play.

## The game in numbers

- **12 beds** (4 × 3) to plant, water, weed, fertilize, and harvest
- **8 crops** — Lettuce, Strawberry, Tomato, Corn, Pumpkin, Carrot, Kale, Garlic — each with its own best season, grow time (3–6 days), seed price, and sale price
- **4 seasons × 10 days = 40 days** per year, with a season calendar tracking every day
- **6 quests** with coin rewards, from First Sprout to Year in Bloom
- **3 weather types** — sunny, cloudy, rain (rain waters every bed +40 for free)
- **5 growth stages** per crop: seed, sprout, growing, flowering, ready
- **5-charge watering can**, refillable at the pond; fertilizer (+50% growth, Level 2+); scarecrow vs crows (Level 3+); weeds, withering, and a final grade (S/A/B/C) at day 40

## How to play

1. Buy seeds in the shop — click a seed, or press **1–8** to select it.
2. Click an empty bed to plant. Water it with the can (**W**) — crops only grow when the soil is wet.
3. Click a **READY** crop with the Harvest Hand (**H**) to collect it, then **Sell All** in the inventory.
4. Clear weeds and withered crops with the Hoe (**E**). End the day with **Space** or the Next Day button.
5. In-season crops grow 1.5× faster. Finish all 40 days for your year grade.

Mouse and keyboard both work: arrow keys move the bed cursor, **Enter** uses the current tool.

## Play it

Serve `game/` statically (for example `python3 -m http.server` inside `game/`) and open http://localhost:8000 — or open `game/index.html` directly. Progress auto-saves in the browser. `?seed=<n>` replays the same weather and events; `?shot=start|play|harvest|seasons` stages fixed states for the screenshots in `screenshots/`.

## Files

- `game/index.html` + `game/src/*.js` — the whole game (canvas, no assets, no network)
- `main.ts` — builds `dossier.json` with the kit's vendored library (`vendor/makefun-game.ts`)
- `screenshots/` — 4 renders of the game (start, mid-game, harvest, seasons)
- `shots.json` — the `?shot=` query behind each screenshot

## License

MIT — see [LICENSE](LICENSE).
