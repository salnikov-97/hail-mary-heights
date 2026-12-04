# Hail Mary Heights

A goofy town-builder × football-gacha for the phone browser. Build a town of 12 original characters, play short Retro Bowl-style games against rival towns, upgrade your team (rank, awakening, signature levels from duplicates) and tap footballs open for new legends, with a full tunnel **walkout** for the top two rarities.

**▶ Play (mobile or desktop):** https://salnikov-97.github.io/hail-mary-heights/
**Design doc** (cast, abilities, economy math, pack odds, monetization, playtest log): [GAME_DESIGN.md](GAME_DESIGN.md)

Tip: Settings (gear icon) → *Pitch / Judge tools* forces a Legendary or **Mythic** walkout, adds packs/Nuggets and skips time.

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
Vanilla JS + Canvas 2D + CSS in **one self-contained HTML file** (~390 KB, fonts embedded). All art is procedural SVG and all audio is WebAudio synthesis; there are no image or sound assets. No tracking and no real purchases (checkout is a demo).
Build: `node tools/build.js` · Economy / pack Monte Carlo: `node tools/econ.js`

Fonts: Lilita One, Fredoka, Bungee (SIL Open Font License).
