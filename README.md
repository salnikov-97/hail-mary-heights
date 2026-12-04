# Hail Mary Heights

A goofy town-builder × football-gacha for the phone browser, now built to run for years. Build a town of original characters, play short Retro Bowl-style games against rival towns, upgrade your team (rank, awakening, signature levels from duplicates) and tap footballs open for new legends, with a full tunnel **walkout** for the top two rarities.

**▶ Play (mobile or desktop):** https://salnikov-97.github.io/hail-mary-heights/
**Design doc** (cast, economy math, pacing simulation, seasons, the event calendar, the Fair-Play Pledge, the playtest log): [GAME_DESIGN.md](GAME_DESIGN.md)

Tip: Settings (gear icon) → *Pitch / Judge tools* forces a Legendary or **Mythic** walkout, adds packs/Nuggets, and **time-travels the game clock** (skip a day or a week, jump to next month, preview any month of the event calendar).

## What's new in v2: a long-term game
- **Storied seasons.** Season 1 (*Heights League*) stays **free forever**. Every later season is a **paid content pack** you buy once: its own story told in chapters, a new rival-town ladder, new characters, a town/stadium reskin and a store page. **Season 2, *The Night Shift*** ($6.99, demo checkout) ships complete: 4 characters, 7 rival towns, an 8-part story, a floodlit night reskin. **A season is one data file** (`src/seasons/s2.js`); `tools/test_s3.js` builds a Season 3 from a single fixture file with no engine or UI change.
- **A fixed 12-month event calendar.** Each calendar month always hosts the same goofy-rules event, every year, on the game clock: Yawn Bowl, Cupid Bowl, Pot o' Gold Bowl, Prank Bowl, Bee Bowl, Beach Ball Bowl, Boom Bowl, Sprinkler Bowl, Hayride Bowl, Trick-or-Treat Bowl, Turkey Bowl and **Snow Day Bowl (live in December)**. Each has its own rules, look, stamp track and town prize.
- **A hard time floor.** A first fully maxed character (Lv 50, Rank 5, awakened, Signature 5) takes the average player **~100 days**, and **no play pattern can do it in under 46**: the floor is a **time gate (Veteran Days)** that grinding, speed-ups and spending cannot touch, not a bigger price. Simulated on the real game code, plus an attack with infinite resources.
- **Existing saves migrate cleanly** (tested against a real v1 save from the original build).

| Days to first full max (simulated, 24 players each) | Casual | Average | Hardcore | Theoretical optimal | Big spender ($360) |
|---|---|---|---|---|---|
| **with the time gate** | 263 | **~101** | 47–51 | **46** | **46** |
| gate off (ablation) | 261 | 102 | 31 | 17 | 16 |

![pacing](docs/pacing.png)

## Season 2: The Night Shift
![night shift](docs/night-shift.png)

| Character | Pos | Rarity | What it changes |
|---|---|---|---|
| **Tilly "Jackknife" Truckton**, overnight trucker | RB | Common | **Air Horn**: HONK, the defensive line flinches at the snap |
| **Nurse Nancy "Nodoff" Nightingale** | LB | Rare | **Lullaby Shot**: the ball carrier goes drowsy, then falls asleep |
| **Mortimer "Boo" Bumbershoot**, ghost landlord | TE | Epic | **Spectral Timing**: uncoverable and never intercepted, but he flickers solid/ghost: time your throw |
| **Count Valdemar Von Tally**, vampire accountant | K | Legendary | **Bat Trick**: on 4th down he becomes a bat and flaps N yards: a sure first down. Never punt again |

## The event year
![events](docs/events.png)

## Pack opening and walkouts
![pack opening](docs/pack-opening.png)
![walkouts](docs/walkouts.png)

## The town grows with the team (Level-1 sandlot → Level-5 palace)
![town growth](docs/town-growth.png)

## Football
![football](docs/football.png)

## Screens
![screens](docs/screens.png)

## Tech
Vanilla JS + Canvas 2D + CSS in **one self-contained HTML file** (~500 KB, fonts embedded). All art is procedural SVG and all audio is WebAudio synthesis; there are no image or sound assets. No tracking and no real purchases (checkout is a demo).

Build: `node tools/build.js` · Pacing simulation (five personas on the real game code): `node tools/pace.js` · Win-model calibration (real bot matches in headless Chrome): `node tools/calib.js` · 46-day floor attack: `node tools/floor.js` · Economy / pack Monte Carlo: `node tools/econ.js` · Tests: `node tools/migrate.js`, `test_s2.js`, `test_s3.js`, `calendar.js`, `matches.js`, `play.js`, `monkey.js` (needs `playwright-core`; Chrome at `/Applications/Google Chrome.app`, or set `PW_PATH`).

Fonts: Lilita One, Fredoka, Bungee (SIL Open Font License).
