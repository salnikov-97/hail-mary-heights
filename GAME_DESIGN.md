# HAIL MARY HEIGHTS — Game Design Document

> *Build the town. Build the team. Pull a legend.*
> A goofy town-builder × Retro Bowl-style football × FIFA-style pack-opening game for a phone browser.
> This document describes the **playable vertical slice** (Season 1) and the product around it.

**Play:** https://salnikov-97.github.io/hail-mary-heights/ · **Source:** https://github.com/salnikov-97/hail-mary-heights

---

## 1. The pitch in five lines

1. **Your town is your team.** 12 original, loud characters each own a building that produces resources over time, and each plays a football position with an ability that fits who they are. Rank a player up and their building literally grows.
2. **Clash of Clans loop, football instead of raids.** Collect → upgrade (timers, crews) → play a short 3–4 minute game against a rival town → wins pay for upgrades → the town gets bigger.
3. **Marvel Contest of Champions progression.** Each character has one fixed rarity, a **base ability**, an **awakened ability**, and **signature levels from duplicates**.
4. **Rare means *different*, not bigger.** Legendary and Mythic pulls change *how the whole team plays* (live-drawn routes, undoing a play, rewriting the rules). No Madden / NFL angle: it's a town.
5. **The pack opening is the show.** A football you tap. Each tap cracks it or upgrades it through five rarity tiers; the top two rarities get a full tunnel walkout. Free to play, no pay-to-win, odds always shown.

### Design pillars
| Pillar | What it means in the slice |
|---|---|
| **Goofy, original, readable** | Characters are one-joke-deep archetypes with a mechanic that *is* the joke (the gym jock gets a guaranteed tackle break, then sets up a camping chair). |
| **Upgrading is the core loop** | New characters are rare and thrilling; everything else is making the ones you have deeper (Level → Rank → Awaken → Signature). |
| **Respect the player** | PvE only, no energy-refill sales, no skips of hard content, published odds, pity timers, duplicates are never wasted. |
| **Juice** | Screen shake, procedural sound, light, haptics, confetti: especially on pulls. |

---

## 2. Core loop

```
 collect Bucks/Snacks/Hype from buildings ──► spend Snacks to LEVEL, Bucks+gear+time to RANK UP (grows the building)
        ▲                                                     │
        │                                                     ▼
  town grows (stadium, plots, decor)  ◄──  win Game Days vs rival towns  ──► gear, Bucks, Snacks, Nuggets, free packs
        ▲                                                     │
        └───────────  open footballs: new legends / duplicates (Awaken, Signature)  ◄──┘
```
Session shape (3–10 min): collect bubbles → spend → play 1–3 games → open a pack → check timers. Timers (rank-ups, awakenings, stadium) provide the "come back later" hook and the **time-based monetization**.

---

## 3. The cast (12 characters, exactly one rarity each)

Positions in the starting lineup: **QB, RB, WR, WR, TE, DL, LB, DB, DB, K** (10 slots; unfilled slots are generic "Town Rookies" who scale with your team so the town never feels empty).

| # | Character | Pos | Rarity | Building → resource | Base ability (what it *does*) | Awakened ability | Signature (dupes) scales |
|---|---|---|---|---|---|---|---|
| 1 | **Biff "Beefcake" Brannigan**, the gym jock | RB | Common | Iron Palace Gym → **Hype** | **Protein Rush** *(pre-snap)*: his next carry shrugs off 1 tackle attempt ("SHRUGGED OFF!")… then he unfolds a **camping chair** and sits out the next 2 plays | **Chair Day Off**: nap shrinks to 1 play, comes back with +15% speed for the drive | tackles shrugged off: 1,1,1,2,2,3 |
| 2 | **Nana Dottie Dynamite**, the bingo grandma | K | Common | Dottie's Bake Sale & Bingo → **Snacks** | **Butterscotch Boost** *(passive)*: field-goal sweet spot ×1.4 wider, +8 yd range | **Hip Replacement Hype**: FGs of 45+ yards are worth **4 points** | sweet-spot ×1.40 → ×1.80 |
| 3 | **Gus "Mop" Mulligan**, the night janitor | DB | Common | Mulligan's Super Suds Car Wash → **Bucks** | **Wet Floor** *(defense, 2-play cooldown)*: drops a sign + puddle in the carrier's path; first runner through slips | **Mop Bucket Mayhem**: puddle doubles, slows everyone in it 35% | puddle lifetime 4 → 7.5 s |
| 4 | **Gentle Gerald Plumb**, the apologetic baker | DL | Common | Gerald's Gentle Bakery → **Snacks** | **Terribly Sorry** *(passive)*: guaranteed sack within 1.5 yd of the QB; the flustered QB throws wild next snap ("SORRY!! SACK!") | **Scone Strip**: sacks also strip the ball 35% of the time | radius 1.5 → 2.2 yd |
| 5 | **Tinfoil Terry Pickles**, the conspiracy DJ | QB | Rare | Pickles' Pirate Radio Shack → **Hype** | **Red String** *(passive)*: every receiver shows how open he is (green/yellow/red), best target starred, wild throws scatter 30% less | **I KNEW IT!**: marks the blitzers before the snap | scatter reduction 30% → 65% |
| 6 | **Pizza Pete Marinara**, the delivery daredevil | WR | Rare | Marinara's Pizza Palace → **Snacks** | **Hot Delivery** *(offense, 3-play cd)*: toss a pizza; the 2 nearest defenders abandon the play to chase it | **Extra Cheese**: chasers stay stuck +2 s, Pete gets a speed burst | chase time 1.6 → 2.9 s |
| 7 | **Sheriff Dale "Speed Trap" Biscuit**, the sheriff & his dog | LB | Rare | Biscuit's Speed Trap Toll → **Bucks** | **Good Boy, Fetch!** *(defense, 3-play cd)*: Biscuit latches on and slows the carrier 45% | **K-9 Unit**: two dogs; carrier can't juke while a dog is attached | hold time 2.0 → 4.0 s |
| 8 | **Trixie & Trina Twirl**, the cheer twins | WR | **Epic** | Twirl Sisters' Cheer Academy → **Hype** | **Twin Threat** *(passive)*: on every pass play the twins split and **both** are throwable: a third receiver the defense can't double | **Switcheroo**: after a catch, swap with the other twin in a glitter cloud; defenders tackle the smoke | twin catch bonus +10% → +34% |
| 9 | **Little Timmy Tuttle**, the 9-year-old CEO | WR | **Epic** | Timmy's Lemonade Empire, LLC → **Snacks** | **Group Project** *(live)*: after **any** catch, tap a teammate to lateral: hook-and-ladders and lateral chains are on | **Delegate**: laterals can't be picked off, receiver gets a 2.5 s Synergy Sprint | lateral speed boost +10% → +30% |
| 10 | **Wanda Whistlestop**, the crossing guard | QB | **Legendary** | Wanda's Crosswalk Control HQ → **Bucks** | **Traffic Control (HOT ROUTES)**: after the snap, **drag from any receiver to redraw his route live**; he follows your finger | **STOP!**: a giant stop paddle freezes every defender within 8 yd of the QB for 1.4 s (once per drive) | redirects per play: 1,1,2,2,3,4 |
| 11 | **Doc Ignatius Tock**, the clockmaker | DB | **Legendary** | Tock's Clock Tower → **Hype** | **Rewind** *(once per game)*: after a bad play, **undo it**: down, distance, score and field snap back and you replay the snap (costs clock) | **Borrowed Time**: 2 s of slow-motion for everyone except your ball carrier and controlled defender | clock cost 10 s → 0 s |
| 12 | **Mayor Dalton "Handshake" Boondoggle**, the career politician | TE | **Mythic** | Boondoggle Country Club & Fundraiser → **Bucks** | **Executive Order** *(once per half)*: sign a decree: choose **1 of 3 rule cards**: *Fifth Down*, *Eminent Domain* (+15 yd), *Ref Appreciation Day* (+10 yd & first down), *Filibuster* (freeze the clock for the drive), *Tax Cut* (next TD = 8 pts) | **Landslide Election**: decree available **twice** per half | cards offered 3 → 5 |

**Rarity ladder = mechanic ladder (never just bigger numbers).** Stats differ by only a few points between rarities; what changes is *what the ability is*:

| Rarity | Count | What the ability does to the game |
|---|---|---|
| Common (4) | Biff, Dottie, Gus, Gerald | A flavorful situational trick. Fully viable; they are your starters. |
| Rare (3) | Terry, Pete, Dale | An *information* or *distraction* mechanic (see the defense, bait the defense, summon a helper). |
| Epic (2) | Twins, Timmy | **Changes the offense's structure**: a 3rd receiver, or lateral chains. |
| Legendary (2) | Wanda, Doc | **New verb**: draw routes live / undo time. The team plays differently when they are on the field. |
| Mythic (1) | The Mayor | **Rewrites the rules** of the game itself. |

Visible growth: building art gains awnings/lights → flags → gold trim → light beams as Rank goes 1→5; the Stadium goes Sandlot → Little Bowl → Heights Stadium → Grand Gridiron → Palace of Pigskin, unlocking plots, fountain, lamps, statues and fireworks.

---

## 4. Progression (Marvel Contest of Champions-style)

| Layer | Source | Cost (Common ×1.0 … Mythic ×1.75) | Effect |
|---|---|---|---|
| **Level 1–50** | Snacks | 30 + 2.2·L^1.9 Snacks per level, cheap early and steep late (**63,751** total to 50) | +0.8 to each stat per level. Cap = 10 × Rank. Instant. |
| **Rank 1–5** | Bucks + **Gear tier = current rank** + crew time | 1,200 / 5,500 / 19,000 / 64,000 Bucks (**89,700** total), 6×T1, 8×T2, 10×T3, 10×T4+4×T5, 5 min → 8 h | +2 stats, higher level cap, **their building upgrades** (more production, bigger storage, new art). Capped by Stadium level +1. |
| **Awaken** | 1 spare copy + 2,500 Bucks + 5×T2, 30 min, needs Rank 2 | | Unlocks the **awakened ability** |
| **Signature 1–5** | Spare copies: 1,1,2,2,3 (9 total) | | Scales one parameter of the base ability (see cast table) |
| **Stadium 1–5** | Bucks + gear + time | 3,000 / 12,000 / 42,000 / 120,000 Bucks (**177,000**), 10m → 12h | +plots (5/7/9/11/12), rank cap, storage cap, visible stadium & decor |

**Duplicates are never wasted:** a duplicate = 1 *spare copy* (Awaken/Signature) + bonus gear **of the tier matching its rarity** (Common 3×T1, Rare 2×T2, Epic 2×T3, Legendary 1×T4, Mythic 1×T5) + bonus Snacks (60/120/250/500/900).

---

## 5. Economy (lean: 3 resources + 1 premium + 5 material tiers, nothing else)

| Currency | Name | Made by | Spent on |
|---|---|---|---|
| Resource 1 | **Bucks** | Car Wash, Speed Trap, Crosswalk HQ, Country Club; match wins | Ranks, awakenings, Stadium, Bench Packs |
| Resource 2 | **Snacks** | Bakery, Bingo, Pizza Palace, Lemonade Empire; match wins; dupes | Leveling characters |
| Resource 3 | **Hype** | Gym, Radio Shack, Cheer Academy, Clock Tower; 4 refunded per win | Kicking off a Game Day (10 Hype, +3 per rival tier, so 10 → 31) |
| Premium | **Nuggets** (golden chicken nuggets) | Daily login/missions, rival first-clears, tutorial; or bought | Packs, skins, speed-ups, 3rd crew |
| Materials ×5 | **Gear T1–T5**: Duct Tape, Lucky Socks, Mouthguard, Foam Finger, Golden Whistle | Match wins (higher tier from harder rivals), duplicates, 3→1 crafting | Rank-ups (tier = rank), awakening, Stadium |

**Building production (per hour, by Rank 1→5) and storage:** Bucks 120/155/195/240/290 · Snacks 90/115/145/180/220 · Hype 10/12/14/16/18 (+1.2% per character level). Buildings store 3/4/5/6/8 hours of output; tap the floating bubble to collect (offline progress works). Resource caps rise with the Stadium.

**Timers & crews:** 2 crews work in parallel (a 3rd is purchasable); rank-ups 5 min → 8 h, Stadium up to 12 h. **Speed-up price: 1 Nugget per 8 minutes** (1 h = 8, 8 h = 60, 24 h = 180).

### Free-path income (simulated: 3 check-ins/day, 8 Game Days/day, 70% win rate)
| Stage | Bucks/day | Snacks/day | Hype/day | Games affordable/day (avg 20 Hype) |
|---|---|---|---|---|
| Day 1 (4 starters, Rank 1) | 1,080 | 1,620 | 90 | 4 (6+ on the cheap early rivals) |
| Week 1 (7 buildings, Rank 2) | 3,720 | 4,140 | 288 | 14 |
| Month 1 (10 buildings, Rank 3) | 8,775 | 8,700 | 630 | 31 |
| Month 3 (12 buildings, Rank 4–5) | 22,560 | 12,960 | 1,440 | 72 |

**Match rewards (per win):**
| Rival | Rating (power) | Bucks | Snacks | Gear | Nuggets (first star / first clear) |
|---|---|---|---|---|---|
| 1 Mudflap Meadows | 38 (380) | 220 | 120 | 2×T1 | 5 / 10 |
| 2 Port Cheddarton | 44 | 430 | 235 | 3×T1 | 6 / 13 |
| 3 Lower Upper Tooting | 50 | 720 | 400 | 2×T2 | 7 / 16 |
| 4 Sasquatch Falls | 57 | 1,090 | 615 | 3×T2, 2×T1 | 8 / 19 |
| 5 Pickleburg | 64 | 1,540 | 880 | 2×T3, 2×T2 | 9 / 22 |
| 6 Mount Gravy | 72 | 2,070 | 1,195 | 3×T3, 2×T2, 2×T1 | 10 / 25 |
| 7 Saint Soggy | 81 | 2,680 | 1,560 | 2×T4, 2×T3, 2×T2 | 11 / 28 |
| 8 Hoity-Toity Hills | 91 | 3,370 | 1,975 | 3×T4, 2×T3, 2×T2 | 12 / 31 |

Every win drops its rival's main gear tier **plus the two tiers below it**, so a player who farms a strong rival still receives the lower tiers they need. **There is deliberately no T5 faucet from matches**: Golden Whistles come from crafting (3 → 1), Prime Time packs' duplicates and Mythic duplicates.

Stars: ★ win · ★★ win by 8+ **or** hold them to ≤7 · ★★★ both. Losses pay 30% Bucks/Snacks, no gear.

**Free Nuggets:** login 10 + four missions × 10 = **50/day**, plus **368** one-time for 3-starring all 8 rivals, plus 25 (tutorial) + 150 (start).
**Free packs:** Daily Locker pack every 8 h (stores 2) + a free Game Day Pack every 4 wins ≈ **4.4 free Game Day Packs/day** for an engaged player (≈2–3 for a casual one).

### Pacing checks (simulation, `tools/econ.js`)
- Bot-played sweeps (`tools/stats.js`): the starter team (power ≈ 415) beats Mudflap, Cheddarton and Tooting (#1–3) comfortably, is roughly 50/50 against Pickleburg (#5) and loses to Mount Gravy / Saint Soggy / Hoity-Toity (#6–8). A roster at Level 20 beats Mount Gravy (#6) about 3 times in 4, while Hoity-Toity Hills (#8) is still a wall at Level 40 and wants a nearly maxed roster. **Upgrading visibly changes outcomes.** (A human steers better than the bot, so real thresholds sit slightly lower.)
- One Common at Level 1→50 ≈ 7.3 days of Snacks at month-1 income; the whole roster ≈ 77 days of Snacks at month-3 income. Bucks (rank-ups cost ~90K per character, Stadium 177K), five gear tiers and crew time pace the rest.
- Prime Time Pack = 5 days of daily Nuggets · Content Pack = 30 days (24 with first-clears) · Third crew = 12 days.

---

## 6. Packs & odds (published in-game on every pack)

| Pack | Cost | Common | Rare | Epic | Legendary | Mythic | Pity |
|---|---|---|---|---|---|---|---|
| **Bench Pack** | 1,800 Bucks | 75% | 20% | 5% | 0 | 0 | none (soft-currency sink) |
| **Game Day Pack** | free (timer / win meter / missions) or 90 Nuggets | 58% | 28% | 10% | 3.2% | 0.8% | Epic+ by pack 10 · Legendary+ by 30 · Mythic by 120 |
| **Prime Time Pack** | 250 Nuggets | 0 | 55% | 33% | 10% | 2% | Legendary+ by 15 · Mythic by 60 |

Rarity is rolled first, then a character of that rarity is chosen uniformly (Game Day: each Common 14.5%, Rare 9.3%, Epic 5%, Legendary 1.6%, Mythic 0.8%). Packs yield **one** character: every pull is an event.

**Simulated (20,000 players, 4 starters owned):** Game Day Packs → first new Epic after **7.1** packs, first Legendary **20.5**, first Mythic **78** (median 88, 90th pct 120, hard cap 120), full 12/12 collection **96** packs. Free path: all 12 in **~22 days**, first Legendary ≈ day 5, Mythic ≈ day 17. Prime Time: first Legendary **8.3**, Mythic **35**, all 12 in **43** packs.

### The football opening (the showpiece)
1. A ball drops in at the *lowest* possible tier (brown leather; Prime Time packs start at chrome). **Tap it.**
2. Every tap is either a **crack** (light leaks out, screen shakes, tension music rises, crowd swells) or a **tier upgrade** (flash + shockwave + new colour: leather → chrome → crystal → gold → holographic; rarity ladder fills at the top). The last tap **pops** it.
3. Taps needed: Common 2–3 · Rare 4–5 · Epic 5–6 · Legendary 7–8 · Mythic 8–9, so a long sequence *is itself a tell* and the player can feel it getting hotter.
4. **Epic** gets a spotlight entrance. **Legendary & Mythic** get a **tunnel walkout**: strobing perspective tunnel, silhouette marches toward camera with a footstep-synced thud, rim-light strobes, lightning (Mythic cycles rainbow), the crowd erupts, flash, colour reveal, name slams in letter-by-letter, pyro fountains, confetti, then the ability card.
5. The outcome is rolled *before* the animation and the ball only ever rises toward it (no fake near-misses).

---

## 7. Football (Retro Bowl-style, 3–4 minutes)

- **Format:** 4 × 45 s quarters on a game clock that only runs on live plays (+3 s run-off), sudden-death overtime, kickoffs, punts, field goals (timing meter), extra point or go for 2.
- **Offense:** pick *Quick Pass / Deep Shot / Run* (4th down: Punt / Field Goal / Go for it). **Tap a receiver to throw** (QB leads him; scatter depends on QB skill, pressure and distance). After the catch, **drag to steer, tap to juke**. Drag during the drop-back to **scramble**.
- **Defense:** call *Blitz / Balanced / Deep Shell* (the rival's tendency is shown); **drag to steer the green-arrow defender, tap to dive-tackle or bat the ball**, tap another defender to switch.
- **Abilities** appear as chips only when relevant to the side on the field (e.g. Gus/Dale on defense, Biff/Pete/Mayor on offense).
- **AI:** both teams share one physics/steering core: OL/DL engagement timers decide pocket time, man/zone coverage with reaction lag, AI runners read gaps and juke, rival quirks (blitz rate, pass bias).
- **Difficulty ladder:** 8 rival towns rated 38 → 91 vs your Team Power; the map shows *Easy/Fair/Hard/Brutal* before you commit Hype.

---

## 8. Monetization

### Principles (the "Fair-Play Pledge" shown in the store)
1. **No pay-to-win.** PvE only: there is no ranked PvP or leaderboard that ranks purchased power. Every character is obtainable from free packs; a $0 player and a $100 player have the *same* ceiling.
2. **Never sell skips of hard missions or games.** Speed-ups only shorten *construction/training timers*. A Game Day can't be bought out, and Hype refills are not sold.
3. **Paid = time or looks.** Time (speed-ups, 3rd crew, packs in a hurry) and cosmetics (skins).
4. **Odds always published**, pity timers on every high-end pack, no loot boxes sold with real money directly (Nuggets → packs only).
5. **Content packs are fully enjoyable without spending:** new characters/seasons are free-unlockable by playing the previous season; paying unlocks them *early*, never exclusively.

### Store catalog (checkout is a **demo**: no real money moves)
| Item | Price | Free-path equivalent |
|---|---|---|
| **Rookie Bundle** (one-time): 250 Nuggets + 1 Prime Time Pack + Gilded Biff skin | $2.99 | ≈ 5 days of daily Nuggets |
| **Content Pack: Season 2, The Night Shift** *(3 new characters, 6 night-league rivals, floodlight stadium skin)* | $4.99 or 1,500 Nuggets | ≈ 30 days of daily Nuggets, or **free** by clearing Heights League |
| **Nuggets**: Pocketful 100 / Gift Bag 550 (+10%) / Bucket 1,200 (+20%) / Barrel 6,500 | $0.99 / $4.99 / $9.99 / $49.99 | |
| **Skins** (Gilded, Neon Night, Old Timey; same stats/abilities): 90 / 120 / 160 / 220 / 300 Nuggets by rarity, featured Skin of the Day | Nuggets | cosmetic |
| **Speed-ups**: tap any timer; 1 Nugget per 8 min | Nuggets | time only |
| **Third Crew** (permanent) | 600 Nuggets | ≈ 12 days |
| **Prime Time / Game Day Pack** | 250 / 90 Nuggets | free Game Day Packs ≈ 4.4/day |

### Why players would still pay (without hurting the free path)
- **Impatience:** a 24 h rank-up costs 180 Nuggets; the free path makes the same upgrade 1 day later.
- **Expression:** goofy skins for characters you love; walkouts you want to see again.
- **Collection velocity:** Prime Time Packs (best odds) are the "I want my Legendary this week" button, but pity guarantees the free player gets there too.
- **Support & early access:** content packs as pre-orders.

### Illustrative revenue model (assumptions, not measured)
10,000 DAU × 3% payer conversion × ~$12 monthly ARPPU ≈ **$3.6K/month** from 300 payers, plus Season launches. Levers: starter bundle conversion, daily featured skin, seasonal content pack at launch. KPIs to watch: D1/D7/D30 retention, packs opened per DAU (target 3–5), % of players who finish the tutorial *and* a walkout, free-to-paid timing.

### Roadmap beyond the slice (not built)
Season 2 (Night Shift: nurse-LB that puts the carrier to sleep, a vampire-accountant K, a "ghost" TE), asynchronous *friend towns* with power-normalised matchmaking, rotating skin shop, league seasons with rewards, cloud save.

---

## 9. Tech & how this was built

- **Stack:** vanilla JS + Canvas 2D + CSS, **one self-contained HTML file** (~380 KB, fonts embedded). Runs offline.
- **Art:** 100% procedural SVG (characters, 12 buildings × 5 ranks, 5 stadium tiers, icons, balls). Skins are palette transforms of the same SVG.
- **Audio:** 100% WebAudio synthesis (crowd noise, whistle, hits, rarity stingers, adaptive music). Haptics on Android.
- **Mobile-first:** 100dvh layout, safe areas, touch/pointer input, scroll-physics town, tested 360×640 → 1440×900.
- **Save:** localStorage, offline production, timers use a game clock (the demo "Skip 4 hours" tool shifts it).
- **Tools:** `tools/build.js` (bundle), `tools/econ.js` (economy + pack Monte Carlo).

Run locally: open `index.html`. Settings → **Pitch / Judge tools** has demo shortcuts (force a Legendary/Mythic walkout, add packs/Nuggets, skip time, unlock all rivals).

---

## 10. Playtest log: three passes

Every pass was run at phone size (390×844 @2×, touch + mouse input through the real UI) with the console watched for errors, then fixed and re-tested. Tools live in `tools/` (headless-Chrome harness, bot sim, economy sim).

### Pass 1: does the core loop run, and does it read on a phone?
*Played:* a full new-player run (title → Biff's intro → collect → scripted first pack → Terry's building drops → first match → victory → level-up), forced pack openings at every rarity including a **Mythic and a Legendary walkout**, ~15 bot matches, one complete match through real touch input, and every screen at 360×640, 390×844, 412×915 and 1440×900.

| Found | Fixed |
|---|---|
| Resource pills clipped big numbers ("10.0M"); two idle "Crew free" chips wasted the HUD | smaller icons, compact crew chip, K/M formatter |
| Walkout name text overflowed and overlapped ("MAYOR DALTON BOONDOGGLE") | type size scales with name length |
| Football sprites too small to read | ~25% bigger, heroes ringed in rarity colour |
| Games ended 0–0 into overtime: runners started 5 yd deep and were tackled behind the line, man coverage had zero reaction lag | back moved up, earlier handoff, longer run blocks, AI runner ignores blocked defenders, coverage lag |
| Formation stayed where the last play ended during quarter/kickoff banners and hid under the controls | formations reset at transitions, camera anchors raised, snap on big jumps |
| Ability chips: labels clipped by the round mask, 8 chips cluttered the bar | labels moved below; only chips relevant to the side on the field; hidden during kicks/decrees |
| Result card score layout broken; the Kick-Off bar covered the nav so you could not leave the League screen | rebuilt layout, bar lifted above the nav |
| Tutorial's forced first pack overrode the demo "force Legendary" cheat | cheats win |
| **Economy:** late income (35K Bucks/day) dwarfed costs, so resources would stop mattering | flatter production curve, steeper rank/stadium costs, 8 h free-pack timer, win meter 4 |

### Pass 2: is it delightful, and does it hold up?
*Added:* confetti + toast on Grand Openings and rank-ups, first-play hints (tap / drag / dive), touchdown catch-phrases, danger "!" over unblocked pass rushers, HUD scrim, building catch-phrases, reduced-motion support, favicon/manifest.
*Played:* traced whole drives play by play, a 32-game randomised-roster bot sweep, a 41-effect audio smoke test, reload/offline-production checks, a **mid-pack reload** (the pull survives and the scene resumes).

| Found | Fixed |
|---|---|
| **Incomplete passes never advanced the down** (trace showed `3&5 inc │ 3&5 inc │ 3&5`): a player could throw until someone was open | an incompletion burns a down like any play; Rewind prompts on it |
| **Juke cooldown only ticked inside the bot**, so a human could juke once per carry | cooldowns tick for every player |
| Four starter buildings fired "Grand Opening" toasts on first load | only pulled characters get an opening |
| Level-5 stadium tucked under the HUD; its label collided with collect bubbles | top padding + label moved; building labels shortened |
| iOS Safari risks | `roundRect` fallback, `dvh` fallback, audio unlocked on first tap, suspended when hidden |
| Field-goal and punt screens still showed ability chips over the hint | chips refresh on every phase change |
| Opponent offense too passive (runs +0.5 yd) so rivals never threatened | AI runners juke; rating ladder nudged |

### Pass 3: break it
*Ran:* a **14-day free-path career bot** through the real game code (3 check-ins/day: collect, claim free packs, open, auto-upgrade, play bot matches), 12 per-ability assertions (twin clone, pizza lure, hot-route drag, lateral, sack → rewind, all 5 decree cards, puddle + dog), 14 progression/store assertions (rank-up → speed-up → awaken → signature → skin → stadium → lineup → bundle checkout → crew → missions), 32 randomised-roster and 9 full-cast bot matches, and the live public URL.

| Found | Fixed |
|---|---|
| **Speed-up closed the character sheet** (the job-done event re-rendered it before the click handler looked at where it was) | context captured first; the sheet refreshes in place |
| Walkout name vanished the moment the info panel appeared | name stays with the panel |
| Two 404s on the public URL (favicon/touch icon) | inline icons + manifest |
| Judge tooling gap: no way to demo the Mythic quickly | Settings → Pitch / Judge tools (force Legendary/Mythic/Epic, +packs, +Nuggets, skip time, unlock rivals) |
| **Career bot v1 exposed a broken economy:** by day 6 Snacks hit the 160K cap (every character max-level in a week, nothing else to spend on), Hype piled up unused, Tier-2 gear starved (3-5 in stock) while Tier-5 flooded to 60 (T4 surplus crafted upward), five characters were stuck at Rank 2 and the rest were Rank 5 with Stadium 4 by day 14 | steeper late level costs (cheap early, 63.7K Snacks to Lv50), rank-up Bucks ×1.6, Stadium ×1.5, every win drops its main gear tier **plus the two below it**, no T5 faucet from matches, Hype cost rises 10 → 31 with rival strength |

**Career bot, before vs after the rebalance (14 days, 3 check-ins/day, 9 games/day, auto-upgrade, free path only):**

| | v1 (before) | v2 (after) |
|---|---|---|
| Snack stock on day 12 | 160,000 (capped, nothing to spend it on) | 1,328 (Snacks are the binding resource) |
| Gear on day 14 (T1/T2/T3/T4/T5) | 16 / 4 / 15 / 14 / **60** | 16 / 15 / 15 / 16 / 72 (T5 needed ≈ 50 in total, so no longer a gate) |
| Roster ranks on day 14 | five at Rank 5, five stuck at Rank 2 | eleven at Rank 4, one at 3 |
| Stadium / max level | 4 / 50 by day 7 | 4 / 40 on day 14 |
| Characters / Legendaries / Mythic | 10 / 1 / no | 12 / 2 / yes (lucky pulls: pity guarantees apply) |
| Rival league | all 8 cleared day 4, 23/24 stars | all 8 cleared day 5, **24/24 stars on day 8** |
| Bot win rate | 87% (110/126) | 83% (104/126) |
| Soft-locks / exceptions | none | none |

Reading it honestly: an *optimising bot that plays 9 games a day* clears the 8-town Season-1 league in about a week. That is intended: it is exactly when **Season 2 unlocks free** (the "Content Pack" pre-order only buys it early), and the long tail (rank-ups cost ~90K Bucks per character, 177K for the Stadium, five gear tiers) keeps upgrading as the loop for months.


## 11. Honest limitations
- Season 2 is a storefront and design, not content; checkout is simulated; no networking/PvP; sound is synthesized (no recorded commentary); tuned by bot simulation plus hands-on play, not by a live population.
- The human feel of football AI (esp. run defense) will need live telemetry; ratings are data-driven constants for exactly that reason.
