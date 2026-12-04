# Hail Mary Heights

A goofy town-builder × football-gacha mobile game, playable in a phone browser.
Build a town of 12 original characters, play short Retro Bowl-style games against rival towns,
upgrade your team (rank, awakening, signature levels from duplicates) and open footballs for new legends.

- **Play:** open `index.html` (single self-contained file; no build step needed to run it)
- **Design doc:** [GAME_DESIGN.md](GAME_DESIGN.md) — cast, abilities, economy math, pack odds, monetization
- **Source:** `src/` (vanilla JS + Canvas + SVG, all art and audio generated in code). Build: `node tools/build.js`
- **Economy sim:** `node tools/econ.js`

Fonts: Lilita One, Fredoka and Bungee (SIL Open Font License), embedded. No external assets, no tracking, no real purchases (checkout is a demo).
