[![Make.fun bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/arshamax16/gardening-game-20261201/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/arshamax16/gardening-game-20261201/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

# Sunnypatch Valley — a 3D gardening game

A complete, original 3D gardening game for the make.fun bounty
[“Make the best gardening game”](https://make.fun/bounty/best-gardening-game-20261201-2200).
Plant seeds, water your beds, watch crops grow through the seasons, harvest
them for coins, and buy more seeds. Built with Three.js, fully offline —
`game/index.html` opens in desktop Chrome with no network request.

## How to play

1. **Pick a seed** (keys 1–4 or the tool belt) and click a soil bed to plant.
2. **Water it** with the watering can (key `W`) — only wet soil grows overnight.
3. **Harvest** ripe crops (key `H` or click a ripe plant) to earn coins.
4. **End the day** (`Space` or the 🌙 button) to grow everything watered.
   Crops planted in their favourite season grow an extra stage per night and
   sell for +50%. The 30-day season calendar runs Spring → Summer → Autumn →
   Winter, and the seed shop sells all four crops.

| Crop | Days | Seed | Sells | Season |
| --- | --- | --- | --- | --- |
| 🥕 Carrot | 2 | 🪙 2 | 🪙 10 | Spring |
| 🍅 Tomato | 3 | 🪙 4 | 🪙 18 | Spring |
| 🌻 Sunflower | 4 | 🪙 5 | 🪙 24 | Summer |
| 🎃 Pumpkin | 5 | 🪙 8 | 🪙 35 | Autumn |

## Layout

- `game/` — the playable game (static files, Three.js vendored under `game/vendor/`)
  - `src/crops.js` — crop catalogue and the season wheel
  - `src/state.js` — game rules: planting, watering, harvest, days, seasons
  - `src/scene.js` — the 3D garden: beds, plants, watering can, valley
  - `src/hud.js` — HUD: calendar, coins, seed pouch, harvest basket, shop
  - `src/input.js` — mouse picking on the beds + keyboard shortcuts
  - `src/audio.js` — synthesized sound effects (WebAudio, no files)
  - `src/demo.js` — staged garden states used for the screenshots
- `screenshots/` — 4 real renders of the game's own code
- `main.ts` — the hand-in program (copies `game/` + `screenshots/` to `/output`
  and writes `dossier.json` via `vendor/makefun-game.ts`)
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

## Run it

```sh
# play it locally
cd game && python3 -m http.server 8123   # then open http://localhost:8123/

# hand it in (writes out/dossier.json)
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
