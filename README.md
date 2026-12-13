[![TIDEBOUND](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=badge&utm_campaign=best-fishing-game-20261213-1200)
[![Rank](https://make.fun/badge/best-fishing-game-20261213-1200/dian566/best-fishing-game-20261213-1200/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=badge&utm_campaign=best-fishing-game-20261213-1200)
[![Reward](https://make.fun/badge/best-fishing-game-20261213-1200/dian566/best-fishing-game-20261213-1200/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=badge&utm_campaign=best-fishing-game-20261213-1200)

# TIDEBOUND — the tide drowns your fishing spots

A complete fishing game that plays offline in a desktop browser from static
files. One rule bends the genre: **the water rises all day and floods your
fishing spots one by one** — the Low Pier drowns first, then the Reef Rocks,
until only the High Tower is dry. The richest fish, the gold **Tidebound Koi
(120c)**, only ride the flood line once the tide is up. Earn **300 coins
before dusk (90 seconds)** or the tide wins the day.

## How to play

- **Cast:** hold click / SPACE to charge power (the dashed arc previews where
  the bobber lands), release to cast. Landing zone matters: Shallows, Reef,
  or The Deep — deeper means richer, harder-fighting fish.
- **Hook:** when the bobber splashes with a **!**, click / SPACE fast.
- **Reel:** hold to reel, but **release when the fish surges** — holding
  through a surge spikes line tension until it snaps. Slack line for too
  long and the fish shakes the hook. Reading the fish beats mashing.
- **Spots:** keys **1 / 2 / 3** move between Low Pier, Reef Rocks and High
  Tower — before the tide takes them.
- **Shop:** click gear in the panel — Glow Lure (rare fish bite 2×), Long Rod
  (casts reach The Deep), Braid Line (tension cap +35).
- **Restart:** R, or click on the dusk screen.

## The day

Seven species with their own colours and fight: Sunperch and Kelp Darter in
the Shallows, Reef Snapper and the glowing Lantern Eel on the Reef, Abyssal
Marlin and Moon Guppy in The Deep — and the gold koi on the flood line. The
sky runs dawn to dusk, the tide meter climbs, and the **day log** counts and
prices every catch, so you always see what the day was worth. Sounds are
synthesised with WebAudio — no audio files, no network requests.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

## Files

- `main.ts` — the entry program (Node 22): copies `game/` and `screenshots/`
  to `/output` and writes `/output/dossier.json` (with a determinism
  self-check).
- `game/` — the playable game: `index.html` plus ES modules under `src/`
  (`config`, `world`, `render`, `audio`, `shots`, `main`), one clear job each.
- `screenshots/` — four real renders of the game's own code (see `shots.json`
  for the `?shot=` scene behind each one).
- `vendor/makefun-game.ts` — the kit's library, copied unchanged.

Built for the [Make the best fishing game](https://make.fun/bounty/best-fishing-game-20261213-1200)
bounty on make.fun. MIT licensed.
