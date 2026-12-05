# HAIL MARY HEIGHTS — Game Design Document (v3: the town, the cast, the story, the field)

> *Build the town. Build the team. Pull a legend. Come back tomorrow.*
> A goofy town-builder × Retro Bowl-style football × FIFA-style pack-opening game for a phone browser.
> v1 was a weeks-long vertical slice. **v2 is built to run for years:** storied paid seasons, a fixed monthly event calendar, and a progression curve with a hard time floor.

**Play:** https://salnikov-97.github.io/hail-mary-heights/ · **Source:** https://github.com/salnikov-97/hail-mary-heights

---

## 0. What changed in v3 (read this first)

v2 made the game last; v3 makes it something people show their friends. A playtest said four things fell short: **abilities were too strong, the football was too simple, the NPC art was ugly, and the story was generic text boxes.** v3 rebuilds all four and adds a living, movable town as the home screen.

| | v2 | v3 |
|---|---|---|
| **Abilities** | free to fire, short or no cooldowns, no downside | **cost Momentum** (a team meter earned by first downs, big plays, sacks and takeaways, lost on turnovers), cooldowns, charges, a **risk** for each, and **rival counters** |
| **Football** | 3 offensive calls, 3 defensive calls, no reads | **6-play playbook** (Slant, Post, Dive, Screen, Play Action, QB Keeper) × **5 defensive calls** (Blitz, Man, Deep Zone, QB Spy, Run Stop) with a rock-paper-scissors **edge**; **pre-snap reads** (the formation and alignment tell you the call, sometimes disguised); **drag-to-position** defenders and receivers; **fatigue** with auto-subs; **15 rival-specific tactics** with a scouting report and a captain |
| **Characters** | one body template with costume swaps | **every character redrawn by hand** in one art direction ("Saturday-morning gouache", `docs/ART_DIRECTION.md`): 16 playable characters, **16 rival-town captains** (new), 10 expressions, poses, idle and activity animations |
| **Nuggets** | a yellow gold blob | **the Golden Gridiron Nugget**: a crispy chicken nugget with football laces, served in a Paper Boat, Snack Box, Family Bucket and Golden Barrel |
| **Town** | fixed lots, characters sliding along a road | **the home screen**: a 13-column snapping grid with streets; buildings in 4 sizes (stadium 9×6, Common 3×3, Rare/Epic 4×3, Legendary 4×4, Mythic 5×4) and decor you **long-press and drag** (green = fits, red = blocked), saved; every character **walks, works, chats and reacts** with their own idle and activity animation |
| **Town events** | none | **Thunderstorm** (buildings knocked out, debris), **Rival Raid** (buildings TP'd, a cocky rival; beat them to clean up and take their war chest) and **Founders' Festival** (×1.5 production, gift stalls, +1 Momentum) |
| **Story** | text boxes | **illustrated, animated scenes** (12 painted backgrounds, a camera, letterbox, comic bubbles, title slams, silhouette reveals, stingers), a **Season 1 mystery arc** (the Great Goose Incident) with **Terry's conspiracy board**, **character backstories** and **rival town dossiers** that unlock as you play; chapters can **trigger town events** |
| **Saves** | v2 | **v3, migrated in place** (`tools/migrate3.js` against the real v2 build) |

### 0.1 Abilities now cost something
Momentum: 0–5 pips, start at 2 (3 after a festival). **+1** first down, **+1** big play (20+ yd), **+2** touchdown, **+1** sack / takeaway / defensive stop; **−2** turnover, **−1** sacked. Fatigue: every hero loses stamina per play (12 for the ball carrier, 5 for skill players, 3 for linemen), recovers 13 per play off the field; under 50 stamina stats drop, under 20 a Rookie subs in for a play. Using an ability costs 10 stamina.

| Character | Ability | v2 | v3 cost | v3 risk / counterplay |
|---|---|---|---|---|
| Biff | Protein Rush | free, shrug 1→3 | **1 ⚡**, shrug 1→2 | **12% fumble** on the shrug, then sits out 2 plays; Gravy Train and Squatches gang-tackle |
| Dottie | Butterscotch Boost | passive: every FG ×1.4 wider, +8 yd | **2 charges a game** (3 at Sig 4+), armed per kick: ×1.4 wider, +6 yd | +4 yd passive only; no candy = normal kick |
| Gus | Wet Floor | cd 2 | **1 ⚡, cd 3** | the puddle slips **your defenders too**; Gravy Train hops it half the time |
| Gerald | Terribly Sorry | guaranteed sack in 1.5→2.2 yd, always | radius 1.3→1.9 | after every sack he **sits out the next defensive play** apologizing; screens and quick passes beat him |
| Terry | Red String | openness rings all play, −30→−65% scatter | free | rings only for **2.2–3.8 s after the snap**, then static; −25→−50% scatter; **Tooting tubas and Barn Owls jam him** (half the window) |
| Pete | Hot Delivery | cd 3, always lures 2 | **1 ⚡, cd 3** | lures 2, then 1 per pizza in the same half; **Mount Gravy is never hungry** |
| Dale | Good Boy, Fetch! | cd 3, −45% | **1 ⚡, cd 3**, −35% | **15% SQUIRREL!** (Biscuit runs off) |
| Twins | Twin Threat | passive 3rd receiver every pass | **1 ⚡ per pass play** (armed) | Pickleburg double-covers your best receiver |
| Timmy | Group Project | unlimited laterals | free | **2 laterals a play** (3 awakened), fumble risk per pitch (6% + 5% per lateral + 24% with defenders near) |
| Wanda | Traffic Control / STOP! | 1→4 hot routes **per play**, STOP free | 3→6 hot routes **per game**; STOP **2 ⚡** | a whistle budget |
| Doc | Rewind / Slow-mo | once a game, free | **2 ⚡** / **1 ⚡, cd 3** | the defense **remembers** the rewound play: call it again and they read it |
| Mayor | Executive Order | once a half, free | **3 ⚡** | needs a hot streak |
| Tilly | Air Horn | recharge 2 plays | **1 ⚡**, cd 2 | after 2 honks the rival wears **earplugs** (half the flinch) |
| Nancy | Lullaby Shot | cd 3, any range | **1 ⚡, cd 3, 9-yd range** | a **juke in flight dodges** it |
| Boo | Spectral Timing | solid 45→75% | solid 40→68% | Eternal Noon's sun: 15% less solid |
| Count | Bat Trick | once a half, sure first down | **2 ⚡** | in daylight **25% SUNBURN** (half distance, can mean a turnover on downs); Eternal Noon 50%; night games are safe |

### 0.2 The deeper field
- **Play-calling.** `EDGE[play][call]` (in `data.js`) gives each matchup a value from −0.8 to +0.8: Screen burns the Blitz (+0.8), Play Action kills a Run Stop (+0.8), a QB Spy shuts down the Keeper (−0.8), a Deep Zone smothers the Post (−0.7). The edge changes how fast the defense reacts, how well it pursues and covers, and how long the line holds. A strong edge pops a "GOOD CALL!" or "THEY READ IT!" so the matrix teaches itself.
- **Defensive reads.** The rival decides first. On defense their formation tells you (Heavy I-formation = run or play action, Spread shotgun = pass); on offense their alignment tells you (linebackers creeping = blitz, safeties deep = zone, corners pressed = man, a linebacker parked on the QB = spy, eight in the box = run stop). Each town **disguises** 10–35% of its looks. Terry awakened reads them perfectly ("It's a BLITZ. I KNEW IT!").
- **Positioning.** Before the snap, drag your linebackers and defensive backs (on defense) or your receivers and back (on offense).
- **Rival tactics** (shown in a scouting report with the town's captain before kickoff): Headless Chickens, Cheese Wall, Brass Section, Bigfoot Blitz, In a Pickle, Gravy Slide, Always Raining, Butler Service (counter-calls your favorite play), Sleepwalking, Forklift Line, Who? Who? (reads one play in four), Moon Gravity, Time-and-a-Half, Rocket Launch, Eternal Noon.
- **Still short:** 4 × 45 s quarters; one more tap per play.

### 0.3 Pacing and economy, re-checked on the v3 engine
The win model was **re-fitted on the v3 engine** (`tools/calib.js`, real bot matches in headless Chrome, 138 cells). Because abilities now cost something and rivals read and counter, the bot initially won less (Season 1 88% → 84%, Season 2 69% → 46%) and the average first max drifted from ~101 to ~109 days. Rewards are tied to the ladder tier, not the rating, so every rival rating was lowered by 4 and two tactics were softened, then the model was re-fitted again:

| Days to first full max (simulated, 12 players each) | Casual | Average | Hardcore | Theoretical optimal | Big spender ($360) |
|---|---|---|---|---|---|
| v2 (for reference) | 263 | ~101 | 47–51 | 46 | 46 |
| **v3, final** (town events on, win model re-fitted: S1 88%, S2 57% bot wins) | **259–264** | **100–102** | **47–51** | **46** | **46** |
| v3, gate off (ablation) | 251–265 | 101–103 | 30–32 | 17–18 | 16 |
| v3 before the rating retune (for honesty) | 269–275 | 109 | 49–52 | 46 | 46 |

**The 46-day floor is untouched:** `tools/floor.js` (infinite resources, every speed-up, up to 200 Game Days a day) still reaches the first full max on **day 47** with town events running, and no character's Veteran Days ever exceed the town's Practice Days. Town events live in `state.js`, so the pacing sim plays them too.

### 0.4 v3 playtest log: three passes
Each pass: the real game in headless Chrome at 390×844 (plus 360×640), played and screenshotted (town, a match, the story, the Nugget, walkouts, the title), console watched, then the simulations re-run.

**Pass 1: build it, play it, measure it**
| Found | Fixed |
|---|---|
| The defensive read hint sat on top of the ability chips (the 5-call grid is taller than v2's 3 cards) | hint moved above the HUD |
| The pre-snap screenshot was hidden by the new scouting report | tour waits for the report to leave |
| `migrate.js` expected save v2; the Bat Trick test hit the new 25% daylight sunburn | tests updated to v3 rules (night game, Momentum) |
| **Win model:** on the v3 engine the bot won less (Season 1 88% → 84%, Season 2 69% → 46%); the average first max drifted **101 → 109 days** | see passes 2–3 |

**Pass 2: polish and soften**
| Found | Fixed |
|---|---|
| Activity props leaked into static images: Wanda's ducklings and the Mayor's podium in the walkout and on the title screen | props are hidden inside the SVG unless the character is working |
| The walkout drew a 107×150 SVG blown up (blurry) | the character is rasterised once at 840 px |
| Buildings looked lost on their lots; the blocks were bare grass | building art 136% of the footprint, a garden of movable trees and bushes in every block |
| Walkers stood on top of the building name labels | they work beside their building |
| The intro dialog broke every highlighted word onto its own line (an old v2 bug) | inline highlights |
| Four tactics stacked too hard against a player who does not read tells | Owls read 1 in 4 (was 1 in 3), Butler counters 60% (was 80%), Moon Gravity and the rain softened, disguise ≤ 35%. Re-fitted: still ~109 days |

**Pass 3: retune and lock**
| Found | Fixed |
|---|---|
| Average still ~8% slow | every rival rating −4 (rewards follow the ladder tier, not the rating, so the economy tables are unchanged); re-fitted: **Average 100–102 days**, floor day 47 |
| The Nancy test was flaky: the rival now plans its play before you call yours, so the test sometimes got a pass play | the test pins the rival's run |
| Regression | `migrate.js` 15/15 · `migrate3.js` 13/13 · `test_s2.js` 11/11 (×3) · `test_s3.js` 11/11 · `calendar.js` 7/7 · `play.js` 0 console errors, 0 layout issues · `monkey.js` 2 seeds, 1,543 random actions, 0 errors · `matches.js` 15 games, 0 stuck · `floor.js` holds · the town runs at 60 fps with 16 walkers and a festival |

---

## 0b. What changed in v2

| | v1 (the slice) | v2 |
|---|---|---|
| **Seasons** | Season 2 was a storefront. "Unlocks free after you clear Season 1." | **Season 1 is free forever. Every later season is a paid content pack, bought once.** A season is one data file: cast, rival ladder, chapter story, town/stadium/field reskin, store page. **Season 2, *The Night Shift*, ships complete** (4 characters, 7 rival towns, 8-part story, floodlit reskin, $6.99). Season 3 is announced and costs one more file. |
| **Events** | none | **A fixed 12-month calendar.** Each calendar month always hosts the same goofy-rules event, every year, on the game clock (so Settings' time-skip previews any month). **December's *Snow Day Bowl* is live today.** |
| **Progression** | A focused player maxed a Common in about a month. Prices were the only brake. | **A first fully maxed character (Lv 50, Rank 5, awakened, Signature 5) takes the average player ~100 days. No play pattern can do it in under 46.** The floor is a **time gate** ("Veteran Days") that grinding, speed-ups and spending cannot touch, not a bigger price. |
| **Cast** | 12 characters | 16 (+ Tilly, Nurse Nancy, Boo, The Count) |
| **Saves** | v1 | v2, migrated in place (tested against a real v1 save from the original release build) |

---

## 1. The pitch in five lines

1. **Your town is your team.** Characters are loud, original, one-joke-deep, and each owns a building that produces resources. Rank a player up and their building grows.
2. **Clash of Clans loop, football instead of raids.** Collect → upgrade (timers, crews) → play a 3–4 minute game against a rival town → wins pay for upgrades → the town gets bigger.
3. **Marvel Contest of Champions progression.** Each character has one fixed rarity, a base ability, an awakened ability and signature levels from duplicates.
4. **Rare means *different*, not bigger.** The rarer the character, the more of the *game* they change (a flickering ghost you must time your throws to, a vampire kicker who turns 4th downs into free first downs, a mayor who rewrites the rules).
5. **The pack opening is the show,** and **the calendar is the heartbeat:** a new goofy event every month, a new season when the story needs one.

### Design pillars
| Pillar | What it means |
|---|---|
| **Goofy, original, readable** | A character's mechanic *is* the joke. |
| **Upgrading is the core loop** | New characters are rare and thrilling; everything else is making the ones you have deeper (Level → Rank → Awaken → Signature). |
| **Respect the player** | PvE only; no energy sales; **time is never for sale**; published odds; pity timers; duplicates never wasted; **nothing earned is ever lost** (unclaimed event rewards are delivered when the month ends). |
| **Juice** | Screen shake, procedural sound, light, haptics, confetti, walkouts. |

---

## 2. Core loop

```
 collect Bucks/Snacks/Hype from buildings ──► spend Snacks to LEVEL, Bucks+gear+time to RANK UP (grows the building)
        ▲                                                     │
        │   finish ONE Game Day a day = a PRACTICE DAY        ▼
  town grows (stadium, annex lots,     ◄──  win Game Days vs rival towns / the monthly event ──► gear, Bucks, Snacks, Nuggets, packs
  night skin, event decor)                                    │
        ▲                                                     ▼
        └── chapters of the season story ◄── open footballs: new legends / duplicates (Awaken, Signature) ◄──┘
        └── every Practice Day is a VETERAN DAY for every character: the time gate that paces Rank 3/4/5, Awakening and Signature
```
Session shape (3–10 min): collect bubbles → spend → play 1–3 games (the first one stamps today's Practice Day) → open a pack → check timers and the event.

---

## 3. The cast (16 characters, exactly one rarity each)

Positions in the starting lineup: **QB, RB, WR, WR, TE, DL, LB, DB, DB, K**. Unfilled slots are generic "Town Rookies" who scale with your team.

### Season 1: Heights League (free)
| # | Character | Pos | Rarity | Building → resource | Base ability (what it *does*) | Awakened | Signature scales |
|---|---|---|---|---|---|---|---|
| 1 | **Biff "Beefcake" Brannigan**, gym jock | RB | Common | Iron Palace Gym → Hype | **Protein Rush** *(pre-snap)*: next carry shrugs off a tackle… then he unfolds a camping chair and sits out 2 plays | **Chair Day Off**: nap 1 play, +15% speed after | tackles shrugged 1→3 |
| 2 | **Nana Dottie Dynamite**, bingo grandma | K | Common | Bingo → Snacks | **Butterscotch Boost**: sweet spot ×1.4 wider, +8 yd range | **Hip Replacement Hype**: FGs of 45+ yd are worth 4 | ×1.4→×1.8 |
| 3 | **Gus "Mop" Mulligan**, night janitor | DB | Common | Super Suds Car Wash → Bucks | **Wet Floor** *(defense, cd 2)*: puddle in the carrier's path, first runner slips | **Mop Bucket Mayhem**: bigger puddle, slows 35% | lifetime 4→7.5 s |
| 4 | **Gentle Gerald Plumb**, apologetic baker | DL | Common | Gentle Bakery → Snacks | **Terribly Sorry**: guaranteed sack within 1.5 yd; flustered QB throws wild | **Scone Strip**: 35% strip | radius 1.5→2.2 |
| 5 | **Tinfoil Terry Pickles**, conspiracy DJ | QB | Rare | Pirate Radio → Hype | **Red String**: every receiver shows how open he is; scatter −30% | **I KNEW IT!**: marks blitzers | −30%→−65% |
| 6 | **Pizza Pete Marinara**, delivery daredevil | WR | Rare | Pizza Palace → Snacks | **Hot Delivery** *(cd 3)*: toss a pizza, 2 defenders chase it | **Extra Cheese**: stuck longer, speed burst | 1.6→2.9 s |
| 7 | **Sheriff Dale "Speed Trap" Biscuit** | LB | Rare | Speed Trap Toll → Bucks | **Good Boy, Fetch!** *(cd 3)*: dog slows carrier 45% | **K-9 Unit**: two dogs, no juking | 2.0→4.0 s |
| 8 | **Trixie & Trina Twirl**, cheer twins | WR | **Epic** | Cheer Academy → Hype | **Twin Threat**: a 3rd receiver the defense can't double | **Switcheroo** | +10%→+34% |
| 9 | **Little Timmy Tuttle**, 9-year-old CEO | WR | **Epic** | Lemonade Empire → Snacks | **Group Project**: lateral after any catch | **Delegate** | +10%→+30% |
| 10 | **Wanda Whistlestop**, crossing guard | QB | **Legendary** | Crosswalk HQ → Bucks | **Traffic Control**: redraw routes live | **STOP!** | 1→4 hot routes |
| 11 | **Doc Ignatius Tock**, clockmaker | DB | **Legendary** | Clock Tower → Hype | **Rewind** *(once/game)*: undo a play | **Borrowed Time** | clock cost 10→0 s |
| 12 | **Mayor Dalton "Handshake" Boondoggle** | TE | **Mythic** | Country Club → Bucks | **Executive Order**: 1 of 3 rule cards | **Landslide Election** | 3→5 cards |

### Season 2: The Night Shift ($6.99, one-time)
The sun goes down; Doc Tock's clock strikes twenty-five; the **Night League** (towns that only play after dark) wants a game. Four night-job characters join. Each is placed on the rarity ladder **by what it changes**:

| Character | Pos | Rarity | Building → res | What it changes (the joke) | Awakened | Signature scales |
|---|---|---|---|---|---|---|
| **Tilly "Jackknife" Truckton**, overnight trucker | RB | **Common** | 24-Hour Truck Stop → Bucks | **Air Horn** *(pre-snap, recharges 2 plays)*: HONK. Every DL and LB flinches (stunned) at the snap. **A flavorful situational trick**, like Gus's puddle, no new rule. | **Convoy**: the safeties flinch too; Tilly +15% speed that play | flinch 0.6→1.3 s |
| **Nurse Nancy "Nodoff" Nightingale**, graveyard-shift nurse | LB | **Rare** | Night Clinic & Vending Machine → Snacks | **Lullaby Shot** *(defense, cd 3)*: a giant syringe; the carrier goes DROWSY (slowed), then **falls asleep**; free tackle. **A distraction/control mechanic**, the Rare tier (Pete's pizza, Dale's dog). | **Visiting Hours**: the sleeper snores a cloud that slows every offensive player within 6 yd for 2.5 s | sleep 1.4→3.2 s |
| **Mortimer "Boo" Bumbershoot**, ghost landlord | TE | **Epic** | Haunted Apartments → Hype | **Spectral Timing** *(passive)*: a receiver no defender can cover, **never intercepted or batted**, but he **flickers**: solid for N% of every 1.8 s cycle, ghost the rest. Throw while the ring is bright for a sure catch; throw while he is a ghost and the ball sails through. **Changes the offense's structure and adds a timing skill**, the Epic tier (Twins' 3rd receiver, Timmy's laterals). | **Poltergeist**: after a catch he stays faded 1.6 s; the first tackler phases through | solid 45→75% |
| **Count Valdemar Von Tally**, vampire accountant | K | **Legendary** | Tax Crypt & Accounting → Bucks | **Bat Trick** *(4th down, once per half)*: a third option beside punt and field goal. He turns into a bat, grabs the ball and flaps N yards upfield, untouchable: **a sure first down (or a touchdown from the 10) whenever you need N or less. You never punt again.** **A new verb that changes how the whole team calls 4th downs**, the Legendary tier. | **Compound Interest**: each field goal is worth +1 more than your last (3, 4, 5, 6) | 12→25 yd |

*Why not a Mythic?* A Mythic *rewrites the rules* (Mayor). We would rather ship four finished, tested mechanics than five rushed ones; the Season 2 pool simply has no Mythic, and the odds table says so.

**Rarity ladder = mechanic ladder (never just bigger numbers).** Stats differ by a few points between rarities:

| Rarity | Count (S1+S2) | What the ability does to the game |
|---|---|---|
| Common | 5 | A flavorful situational trick. Fully viable; your starters. |
| Rare | 4 | An *information*, *distraction* or *control* mechanic. |
| Epic | 3 | **Changes the offense's structure** (3rd receiver, laterals, an uncoverable-but-flickering ghost). |
| Legendary | 3 | **A new verb**: draw routes live / undo time / become a bat on 4th down. |
| Mythic | 1 | **Rewrites the rules.** |

Visible growth: building art gains awnings/lights → flags → gold trim → light beams as Rank goes 1→5; the Stadium goes Sandlot → Little Bowl → Heights Stadium → Grand Gridiron → Palace of Pigskin.

---

## 4. Progression: three clocks, one floor

Marvel-style layers (unchanged shape, retuned numbers):

| Layer | Source | Cost (Common ×1.0 … Mythic ×1.75) | Effect |
|---|---|---|---|
| **Level 1–50** | Snacks | `(30 + 2.2·L^1.9)·(1 + 0.07·max(0, L−15))`: cheap early, steep late (**126,000** total to 50) | +0.8 to each stat per level. Cap = 10 × Rank. Instant. |
| **Rank 1–5** | Bucks + gear (tier = rank) + crew time **+ Veteran Days** | 1,200 / 11,000 / 90,000 / 470,000 Bucks (**572,200**), 6×T1, 8×T2, 10×T3, 10×T4 + 4×T5, 5 min → 8 h (skippable) | +2 stats, higher level cap, **the building upgrades**. Capped by Stadium level + 1. |
| **Awaken** | 1 spare copy + 2,500 Bucks + 5×T2, 30 min **+ 6 Veteran Days**, Rank 2 | | Unlocks the awakened ability |
| **Signature 1–5** | Spare copies 1,1,2,2,3 (9 total) **+ Veteran Days: Sig 4 at 24, Sig 5 at 46** | | Scales one parameter |
| **Stadium 1–5** | Bucks + gear + time | 3,000 / 28,000 / 180,000 / 680,000 Bucks (**891,000**; 1→4, needed for Rank 5, is **211,000**), 10 min → 12 h | plots, rank cap, storage, look |

### 4.1 The three clocks
A fully maxed character is gated by three *independent* clocks. The player can speed up the first two. **Nobody can speed up the third.**

| Clock | What | Can you buy past it? |
|---|---|---|
| **Resources** | Snacks (levels), Bucks (ranks, Stadium), gear tiers (crafted 3→1), spare copies from packs | Partly: duplicates give Snacks/gear, Nuggets buy packs. Bucks and Snacks are **never sold**. |
| **Crew timers** | Rank-up / Awaken / Stadium build times (5 min → 12 h, 2 crews, a 3rd for 600 Nuggets) | Yes: speed-ups (1 Nugget per 8 min). Total: ~10.6 h of rank timers per character. Never the bottleneck. |
| **Veteran Days** | Calendar time | **No.** |

### 4.2 Veteran Days (the time gate)
- **Practice Day:** a calendar day (game clock) on which you **finish a Game Day** (win or lose, any season, event or forfeit). One per day, never more.
- **Veteran Day:** every Practice Day is one Veteran Day for every character in town. Gates (cumulative): **Rank 3 at 5 · Awaken at 6 · Rank 4 at 16 · Signature 4 at 24 · Rank 5 and Signature 5 at 46.**
- A newcomer joins with a **head start of half the town's experience** (`vd0 = P − ⌊P/2⌋`). A character's Veteran Days can therefore **never exceed the town's Practice Days**, which is what makes the floor provable.
- **No streaks, no penalties.** Miss a day and nothing resets; it just takes one more calendar day. One Game Day a day is all it asks.
- **Honest UI.** The character sheet shows `Veteran Days 12 / 46` with milestones; a gated button becomes "Seasoning: Rank 4 needs 16 Veteran Days. You are at 12. No speed-up, pack or grind can make days pass faster." The missions screen shows today's stamp.

### 4.3 Why a Practice Day and not a long countdown
Live-service references (see §13) agree that long timers are the mechanic players resent most, and that daily and weekly cycles are the kind players accept. A 46-day countdown would be a wall; a Practice Day is a *habit with no cost for missing it*. It still has to be fair: a Veteran Day is awarded for every character at once, so ranking a roster in parallel never blocks the player.

### 4.3b The floor is attackable only by the clock
- The game clock never moves backwards (a phone clock set back changes nothing; `hw`, the high-water mark, is persisted). Moving a phone clock *forward* is the one thing a client-only game cannot stop; it harms only the player's own PvE save and is documented in §14.
- The **Settings > Pitch / Judge tools** time-skip is a deliberate preview tool. Using it is recorded (`warp`) and shown in Settings.

---

## 5. Economy (lean: 3 resources + 1 premium + 5 material tiers)

| Currency | Name | Made by | Spent on |
|---|---|---|---|
| Resource 1 | **Bucks** | Car Wash, Speed Trap, Crosswalk HQ, Country Club, **Truck Stop, Tax Crypt**; match wins | Ranks, awakenings, Stadium, Bench Packs |
| Resource 2 | **Snacks** | Bakery, Bingo, Pizza Palace, Lemonade Empire, **Night Clinic**; match wins; dupes; event milestones | Leveling characters |
| Resource 3 | **Hype** | Gym, Radio Shack, Cheer Academy, Clock Tower, **Haunted Apartments**; 4 refunded per win | Kicking off a Game Day (10 Hype, +3 per rival tier) |
| Premium | **Nuggets** | Daily login/missions, rival first-clears, **story chapters, monthly event track**, tutorial; or bought | Packs, skins, speed-ups, 3rd crew |
| Materials ×5 | **Gear T1–T5** | Match wins (tier by rival, plus the two below it), duplicates, 3→1 crafting | Rank-ups, awakening, Stadium |

**Building production (per hour, Rank 1→5):** Bucks 120/155/195/240/290 · Snacks 90/115/145/180/220 · Hype 10/12/14/16/18 (+1.2% per level). **Storage: 4 / 6 / 8 / 10 / 12 hours of output** (v1 was 3–8 h; longer windows are kinder to casual players). Resource caps by Stadium: Bucks 40K/80K/200K/**720K/1.44M**, Snacks and Hype scale the same way (a Mythic's final rank must fit in storage).

**Timers & crews:** 2 crews (a 3rd for 600 Nuggets). **Speed-up: 1 Nugget per 8 minutes** (1 h = 8, 8 h = 60, 24 h = 180), build/training timers only.

### Match rewards per win (the ladder sets the tier; rewards scale with it)
**Heights League (Season 1):**

| Rival | Rating (v3) | Hype | Bucks | Snacks | Gear | Nuggets: first star / first clear |
|---|---|---|---|---|---|---|
| 1 Mudflap Meadows | 34 | 10 | 220 | 120 | 2×T1 | 5 / 10 |
| 2 Port Cheddarton | 40 | 13 | 430 | 235 | 3×T1 | 6 / 13 |
| 3 Lower Upper Tooting | 46 | 16 | 720 | 400 | 2×T2 | 7 / 16 |
| 4 Sasquatch Falls | 53 | 19 | 1,090 | 615 | 3×T2, 2×T1 | 8 / 19 |
| 5 Pickleburg | 60 | 22 | 1,540 | 880 | 2×T3, 2×T2 | 9 / 22 |
| 6 Mount Gravy | 68 | 25 | 2,070 | 1,195 | 3×T3, 2×T2, 2×T1 | 10 / 25 |
| 7 Saint Soggy | 77 | 28 | 2,680 | 1,560 | 2×T4, 2×T3, 2×T2 | 11 / 28 |
| 8 Hoity-Toity Hills | 87 | 31 | 3,370 | 1,975 | 3×T4, 2×T3, 2×T2 | 12 / 31 |

**The Night Shift (Season 2):**

| Rival (team) | Rating (v3) | Hype | Bucks | Snacks | Gear | Nuggets: star / clear |
|---|---|---|---|---|---|---|
| 1 Snooze Junction (Sleepwalkers) | 58 | 19 | 1,090 | 615 | 3×T2, 2×T1 | 5 / 11 |
| 2 Port Nocturne (Night Crawlers) | 66 | 22 | 1,540 | 880 | 2×T3, 2×T2 | 5 / 13 |
| 3 Hootenholler (Barn Owls) | 74 | 25 | 2,070 | 1,195 | 3×T3, 2×T2, 2×T1 | 6 / 15 |
| 4 Moonpie Mesa (Lunar Lunches) | 82 | 28 | 2,680 | 1,560 | 2×T4, 2×T3, 2×T2 | 7 / 17 |
| 5 Graveyard Shiftington (Overtimers) | 91 | 31 | 3,370 | 1,975 | 3×T4, 2×T3, 2×T2 | 7 / 19 |
| 6 Cape Coffinaveral (Rocket Ghouls) | 100 | 34 | 4,140 | 2,440 | 4×T4, 2×T3 | 8 / 20 |
| 7 Eternal Noon (Sunbeams, finale) | 108 | 37 | 4,990 | 2,955 | 5×T4, 2×T3 | 8 / 22 |

There is deliberately **no T5 faucet from matches**; Golden Whistles come from crafting (3→1) and Mythic duplicates. Stars: ★ win · ★★ win by 8+ **or** hold them to ≤7 · ★★★ both. Losses pay 30%, no gear. Season Nugget rewards are ×0.6 (a paid pack should not refund itself).

### Free Nuggets
- **Daily:** login 10 + four missions × 10 = **50/day**.
- **Monthly event track:** 55 Nuggets + a Game Day Pack + a Prime Time Pack + 5,000 Snacks + 6 Mouthguards + the month's town prize (15 active days at 4 stamps/day).
- **One-time:** Season 1 rivals + story **419**; Season 2 rivals + story **318**; tutorial 25; start 150.
- **Season 2 is not purchasable with Nuggets.** It is a paid content pack; it pays back 318 Nuggets over the ladder and story.
- A Prime Time Pack (250) = 5 days of daily Nuggets · a third crew (600) = 12 days.

### Free packs
Locker: 1 per 8 h (stores 2) + a free Game Day Pack per 4 wins ≈ **4.4 free Game Day Packs/day** for an engaged player.

---

## 6. Packs & odds (published in-game on every pack)

| Pack | Cost | Common | Rare | Epic | Legendary | Mythic | Pity |
|---|---|---|---|---|---|---|---|
| **Bench Pack** | 1,800 Bucks | 75% | 20% | 5% | 0 | 0 | none |
| **Game Day Pack** | free or 90 Nuggets | 58% | 28% | 10% | 3.2% | 0.8% | Epic+ by 10 · Legendary+ by 30 · Mythic by 120 |
| **Prime Time Pack** | 250 Nuggets | 0 | 55% | 33% | 10% | 2% | Legendary+ by 15 · Mythic by 60 |
| **Season Premiere Pack** (one, free with the season) | — | 0 | 45% | 35% | 20% | 0 | guaranteed pull from **that season's cast only** |

**The pool is every season you own.** Rarity is rolled first, then a character is picked uniformly from owned characters of that rarity (S1 alone: each Common 14.5%; S1+S2: 11.6%). A rarity that has nobody in the pool rolls down to the nearest rarity that does, and the odds screen shows the real, post-roll numbers. Packs yield **one** character: every pull is an event.

**Monte Carlo (`tools/econ.js`, 12,000 players per row):**

| Pool | Pack | first new Epic | first Legendary | first Mythic | whole pool |
|---|---|---|---|---|---|
| S1 (12) | Game Day | 7.2 packs | 20.6 | 77 | 96 |
| S1+S2 (16) | Game Day | 7.2 | 20.7 | 77 | 129 |
| S1 (12) | Prime Time | 3.1 | 8.3 | 35 | 43 |
| S1+S2 (16) | Prime Time | 3.0 | 8.3 | 35 | 56 |

**Spare copies for a full max** (1 Awaken + 9 Signature = **10 copies of one character**): a given Common shows up in 14.5% of Game Day Packs, so 69 packs ≈ 16 days of free packs (20 with Season 2 in the pool); Rare 24 days; Epic 45; Legendary 142; Mythic 284. This is why every persona's first max in §7 is a Common: copies of rarer characters take longer than any other clock.

### The football opening (the showpiece)
Unchanged: a ball you tap; every tap cracks it or upgrades its tier (leather → chrome → crystal → gold → holographic); Epic gets an entrance; **Legendary and Mythic get a full tunnel walkout** (the Count's is in the screenshot below). The outcome is rolled before the animation; no fake near-misses.

---

## 7. How long does a first full max take? (the pacing simulation)

> **Method.** `tools/pace.js` loads the **real** `data.js`, `seasons/*.js`, `events.js` and `state.js` into a VM with a fake clock and plays them day by day as five personas, calling the same functions the UI calls (collect, open packs, level up, rank up, awaken, signature, craft, speed up, play Game Days, event Game Days, story chapters, claim event rewards). Match outcomes come from a logistic model **fitted to 138 cells of real bot matches** (`tools/calib.js` plays the actual football engine at uniform roster levels vs every rival: 6 games per cell, full and partial rosters; 12 characters' worth for Season 1, 16 for Season 2). A first max means one character at Level 50, Rank 5, awakened, Signature 5. Day 1 is the first day.

| Persona | How they play | Days to first max (24 players each) |
|---|---|---|
| **Casual** | 3–4 days a week, 1 check-in, 3 games, spreads upgrades (50% on 3 mains) | **263** (min 223, max 295) |
| **Average** | 5 days a week, 2 check-ins/day, 5 games (40% events), 70% on 3 mains | **~101** (S1 + events: mean 102, median 101, min 90, max 121 · with Season 2 bought on day 7: mean 101, min 93, max 108) |
| **Hardcore** | 7 days a week, 4 check-ins, 12 games (60% events), 85% on 2 mains | **47–51** (S1 + events: mean 51, min 48 · with Season 2: mean 47, min 46) |
| **Theoretical optimal** | every 3 hours, 30 games a day, 100% on 1 main, all events and chapters, no money | **46** (min 46, max 46) |
| **Big spender** | optimal **plus** $360 in 46 days (the $49.99 Barrel weekly), Season 2 on day 1, third crew, every speed-up, packs for copies | **46** (min 46, max 46) |

**The floor is the time gate.** With the Veteran-Day gate switched off (ablation, same code, `--nogate`):

| Persona | with gate | **gate off** |
|---|---|---|
| Casual | 263 | 261 (resources, not time, were the limit) |
| Average | 102 | 102 (same) |
| Hardcore | 51 | **31** (min 28) |
| Theoretical optimal | 46 | **17** (min 16) |
| Big spender | 46 | **16** (min 13) |

So the gate costs the average player **nothing** (they are resource-bound for ~100 days; the 46-day gate is long since open) and removes **29–33 days** from exactly the players who would otherwise out-pace the design, paying or not. Prices alone would have let a spender finish in 13 days.

**Attacking the floor (`tools/floor.js`).** The save is given *infinite* Bucks, Snacks, Hype, gear, copies and Nuggets, every speed-up is bought, and every legal action is tried every 3 hours. With 40 Game Days a day, with 200 a day, and with 1 a day, **the first Rank 5 and the first full max arrive on day 47**, and no character's Veteran Days ever exceed the town's Practice Days. (Day 46 is reachable by playing in the morning; the sim stamped in the evening.)

**Sensitivity.** The average persona moves from 101 to 103 days if every rival were 6 rating points tougher, and to 101 if 6 points easier: the result is driven by costs and income, not by the win model.

**Honest read.** This is a model of five *stated* behaviours, not a measured population. "Average" is defined as above; a more spendthrift average player would be faster. What the simulation does establish is structural: the 46-day floor holds for any behaviour (proved by construction and attacked in `floor.js`), the average persona lands at ~100 days, and the gap between them is the time gate.

![pacing](docs/pacing.png)

### Tuning knobs (all data)
`ECON.mastery` (the gate days), `ECON.levelCost`, `ECON.rankUp`, `ECON.stadium`, `ECON.capHours`, `rivalReward`, `ECON.eventStampCap`, `EVENT_TRACK`. Live-service studios cut and re-cut timers for years after launch (see references); every number a live designer would want to change lives in one data table.

---

## 8. Seasons: a season is one data file

```
src/seasons.js        the registry: SEASONS, buildSeasonIndex(), Season 1 (free) + its story
src/seasons/s2.js     SEASON 2: cast (registerChars), rivals, story, theme, price, perks, art
src/seasons/s3.js     SEASON 3: announced, released:false (store shows "Coming soon")
```
A season object: `{ id, num, n, sub, free, released, usd, accent, icon, tagline, cast[], rivals[], story:{title,intro[],chapters[]}, theme:{id,field,floodlights}, annexPlots, welcome:{pack,nug,odds}, perks[], art(kit) }`. **Everything else derives from it:** the Play tab, the ladder, the store page, the Packs pool and the Premiere Pack, the roster, the town's extra lots, the night skin, the story reader, the odds screens.

**Proof, not a promise.** `tools/test_s3.js` builds the game with one extra **data-only file** (`tools/fixtures/s3_demo.js`: 2 characters, 3 rivals, a 3-chapter story, a beach field, a price, art) and checks, with zero engine or UI changes: it appears in the Store and on the Play tabs, its store page lists its cast, buying it unlocks it and grants its Premiere Pack, its two annex lots open, its ladder renders, its Premiere Pack draws from its cast only, its characters join the main pool, show up on the Team screen and as buildings, a match against its rival runs on its own field theme, and beating its first rival opens chapter 1 (+Nuggets) and the next rival. **All pass.**

### Season 1: Heights League (free forever)
8 towns, 12 characters, the 8-part "Heights Comeback" story (Mudflap's chickens to the Golden Gravy Boat), a reward in each chapter.

### Season 2: The Night Shift ($6.99, one-time, **not** sold for Nuggets)
- **Story, 8 parts** (prologue + one chapter per town): the clock strikes twenty-five, the Night League wants a game, and the Night Shift crew (Nancy, Tilly, Boo, the Count) lead the Heights through seven towns of sleepwalkers, dockworkers, owls, snack cake, overtime ghosts and rocket ghouls to **Eternal Noon**, where Mayor Sunny Dayz wants to ban night games. The finale is played at dawn under the floodlights. Each chapter pays 8–12 Nuggets (first read).
- **Ladder (v3 ratings):** Snooze Junction 58 · Port Nocturne 66 · Hootenholler 74 · Moonpie Mesa 82 · Graveyard Shiftington 91 · Cape Coffinaveral 100 · **Eternal Noon 108**. The finale is built for a fully maxed team: our bot with every character at Level 50 / Rank 5 (no awakenings, no signatures) wins it **about half the time** (8 matches, margin −1.6), and at Level 40 it loses by a dozen points; a human steering well, with awakened abilities, should do better.
- **Reskin:** the town goes Night Shift (moon, stars, lit lamps, glowing windows, floodlit stadium, a night field in every Night League match); a sun/moon button toggles it back.
- **Annex:** 4 extra building lots at the bottom of the town for the new crew. They accept only that season's characters, so they never stand in for Stadium lots.
- **Premiere Pack** with purchase: a guaranteed Night Shift pull (Rare 45 / Epic 35 / Legendary 20) plus 100 Nuggets.
- **Store page:** hero, price, what's inside, the full cast with mechanics, the ladder, the story, the reskin, the Fair-Play promise.

### Season 3: The Long Weekend
Announced in the Store ("Coming soon"), one data file away.

---

## 9. The monthly event: one fixed calendar, every year

Each calendar month **always** hosts the same event, **every year**, on the game clock (`Save.now()`), so **Settings → Skip 1 day / 1 week / Jump to next month / Event calendar → Preview** shows any month. Each event is a goofy-rules Game Day mode + a look + a reward track + a town prize. `EVENTS[m].rules` is interpreted generically by the match engine.

| Month | Event | The goofy rule | Look (field · glyphs · hats) | Town prize |
|---|---|---|---|---|
| **Jan** | **Yawn Bowl** | Players randomly doze off (1.6 s), both teams. Coffee cups wake and speed up whoever grabs them. | night blue · 💤✨ · nightcaps | Giant Pillow |
| **Feb** | **Cupid Bowl** | Passes home in (60% less scatter). Candy hearts on the field: every 3rd heart you grab = +3. | pink · 💗🌹 · 💘 | Heart Balloon Arch |
| **Mar** | **Pot o' Gold Bowl** | Gold coins: +1 point to whoever grabs one. Mud patches slow you 50%. | green · 🍀🌈 · 🍀 | Rainbow Pot |
| **Apr** | **Prank Bowl** | A **new random prank every quarter**: Ice Rink, Turbo, Moon Gravity or Big Heads. | purple · 🎈🎉 · 🤡 | Rubber Chicken Fountain |
| **May** | **Bee Bowl** | A bee swarm chases the ball carrier of either team; a sting stuns 1 s. | meadow · 🌸🌼 · 🐝 | Beehive Tower |
| **Jun** | **Beach Ball Bowl** | A wind gust each play shoves everyone and the pass sideways. Sand slows 10%. | sand · ☀️🌊 · 😎 | Sandcastle |
| **Jul** | **Boom Bowl** | 3 firecrackers a play, 1.8 s fuse, blast stuns 1.2 s. **TDs are worth 7.** | night sky · 🎆⭐ · 🎩 | Fireworks Launcher |
| **Aug** | **Sprinkler Bowl** | Two sprinklers sweep the field; a splash slips you. Ice cream = speed boost. | lime · 💧🌈 · 🍦 | Lawn Sprinkler |
| **Sep** | **Hayride Bowl** | Four solid hay bales a play; hit one and you stumble. | harvest · 🍂🍁 · 🌾 | Hay Bale Pyramid |
| **Oct** | **Trick-or-Treat Bowl** | **Before each of your drives, pick 1 of 3 mystery candy bags**: 70% treat (+10 yd and a 1st down / team +20% speed / the clock frozen), 30% trick (−5 yd / −8 s). | dark purple · 🦇👻 · 🎃 | Jack-o'-Lantern Pile |
| **Nov** | **Turkey Bowl** | 20% of tackles **fumble**; anyone nearby can pounce. Pies give a free shrug-off. | brown · 🍂🥧 · 🦃 | Cornucopia |
| **Dec** | **Snow Day Bowl** *(live today)* | Everyone **skids** on the snow. Two presents drop every play: cocoa (speed), snowball (freezes the nearest rival), coal (slows you). | snow white · ❄️ · 🎅 | Snowman Family |

![events](docs/events.png)

**Event structure (the same every month, so the economy is easy to reason about):**
- **An event Game Day** costs 8 Hype and pits you against an all-star squad whose rating scales to your team (`0.9 × Team Power ÷ 10`), so it is fair at every level. It pays 900 Bucks + 600 Snacks (30% on a loss), refunds 4 Hype on a win, **counts as a Practice Day**, counts toward missions and the free-pack win meter.
- **Stamps:** one per win, **4 per day at most**. Milestones at **3 / 8 / 15 / 25 / 40 / 60**: 15 Nuggets · 5,000 Snacks · a Game Day Pack · 6 Mouthguards · 40 Nuggets · a Prime Time Pack + the month's town prize. (15 active days to finish; a casual player gets about half.)
- **The prize** is permanent and returns to your town every year in its own month. Rewards re-open each year.
- **Nothing is lost:** when a month ends, every earned-but-unclaimed milestone is delivered automatically (a bug found in playtest, see §11).
- **Surfaces:** a live event pill and falling glyphs over the town, a Play tab with the rule, countdown, stamp track and prize, a "the event year" calendar, a once-a-month "is live" toast.

---

## 10. Football

Retro Bowl-style, 3–4 minutes: 4 × 45 s quarters, kickoffs, punts, field goals with a timing meter, extra point or 2. Tap a receiver to throw; after the catch drag to steer, tap to juke; on defense call Blitz/Balanced/Shell, drag to steer, tap to dive. Both teams share one physics/steering core. Difficulty: rated rival towns vs Team Power.

**Season-2 mechanics in the engine** (all asserted by `tools/test_s2.js`): Air Horn arms pre-snap and stuns DL/LB for the signature time (safeties too when awakened, +15% Tilly speed); Lullaby Shot flies a syringe (0.35 s), the carrier turns drowsy (slow, 0.8 s) and then sleeps (stun, tackled at 99%); Spectral Timing flickers on a 1.8 s clock and decides the throw at the moment you tap; Bat Trick is a 4th-down card that moves the ball N yards (or scores), once per half; Compound Interest pays 3, 4, 5, 6, 6.

**Rules from events** are a small generic kit (accel multiplier, items with effects, delayed blasts, solid obstacles, wandering hazards, wind, fumbles, pre-drive bags, per-quarter pranks, sleepy, scoring tweaks), so a new event is data.

---

## 11. Monetization

### The Fair-Play Pledge (shown in the Store)
1. **Season 1 is free, forever.** Later seasons are **paid content packs: bought once, yours for good, never rented.**
2. **No pay-to-win.** PvE only; there is no ranked mode that ranks purchased power. **Inside any season you own, every character is earnable from free packs.**
3. **Time is never for sale.** Veteran Days, Game Days and Hype cannot be bought or skipped. Speed-ups only shorten build timers.
4. **Odds always published,** with pity timers on every pack.

*(The v1 rule "content packs unlock free after you clear Season 1" is gone: a paid season is paid. What stayed is that **nothing you buy gives you power over anyone else**, and that the free player's ceiling inside what they own is the same as the paying player's.)*

### Store catalog (checkout is a **demo**: no real money moves)
| Item | Price | Notes |
|---|---|---|
| **Season 2: The Night Shift** | **$6.99** | one-time; 4 characters, 7 towns, 8-part story, night reskin, Premiere Pack + 100 Nuggets. Not purchasable with Nuggets. |
| Season 3: The Long Weekend | **$6.99** (announced) | "Coming soon" |
| **Rookie Bundle** (one-time) | $2.99 | 250 Nuggets + 1 Prime Time Pack + Gilded Biff skin |
| **Nuggets** | $0.99 / $4.99 / $9.99 / $49.99 | 100 / 550 / 1,200 / 6,500 |
| Skins | 90–300 Nuggets | cosmetic only (featured Skin of the Day, from seasons you own) |
| Speed-ups | 1 Nugget per 8 min | build timers only |
| Third crew | 600 Nuggets | permanent |

### Why players would pay (without hurting the free path)
- **A new season is new content** (a story, characters, a ladder, a look): the product is *more game*, not *less friction*.
- **Impatience** (speed-ups, packs in a hurry) is real but **cannot reach the long gate**; the simulation shows a $360 spender finishing at day 46, the same as perfect free play.
- **Expression** (skins, walkouts, the night look).

### Illustrative revenue model (assumptions, not measured)
10,000 DAU × 3% payer conversion × ~$12 ARPPU ≈ $3.6K/month, plus **a $6.99 season attach rate** (assume 8–15% of DAU at launch) and an event-month spike. KPIs: D1/D7/D30, Practice-Day streak distribution, packs per DAU (3–5), event participation, season attach rate, % of players who reach Veteran Day 46.

---

## 12. Migration

Existing saves load in place (same key). `tools/migrate.js` builds a lived-in save with the **original release build** (6 characters with levels/ranks/awakening/signature/skins, two running rank-ups, 37 games, a Season 2 "reservation", the starter bundle), loads it in the new build and checks: version 1→2; every character and every upgrade survived; running crew jobs kept; resources kept; practice days credited from games played (about 4 games a day, up to 30); the demo's Season 2 "reservation" became ownership and its holder gets the Premiere Pack; plots grew; no console errors; every screen, season page, calendar and character sheet renders; a bot match runs on the migrated save and stamps a Practice Day; a migrated Rank-4 character with 9 Veteran Days keeps its rank but is held at the 46-day gate for Rank 5 (**the gate applies to the future, never to the past**); reloading the migrated save is stable (idempotent); and a corrupt save falls back to a clean new game. **All pass.**

---

## 13. References on live-service pacing (what was used and what it changed)

- **Timers are the pacing mechanism, and long ones feel restrictive** — "3 tips for better pacing" ([issuu](https://issuu.com/mobilefree2play/docs/3_tips_for_better_pacing)), [Mobile Free to Play: grinding sucks](https://mobilefreetoplay.com/tag/pacing/page/2): multi-hour timers "can feel very restricting"; daily, weekly and monthly cycles work better. *Applied:* the unskippable gate is a **daily habit with no streak loss** (Practice Days), not a 46-day countdown; speed-ups stay for the short timers.
- **Upgrade systems and the sense of progress** — [Udonis, progression systems](https://www.blog.udonis.co/mobile-marketing/mobile-games/progression-systems): tying progress to upgrade level makes grinding the loop; if free players find the wait unreachable they churn. *Applied:* the average player sits at ~100 days, not 300; casual players are helped by longer storage windows (4–12 h).
- **Event cadence follows the calendar** — [Meta, planning seasonal in-game events](https://developers.meta.com/horizon/blog/planning-seasonal-in-game-events/), [Gamerefinery on seasonal events](https://gamerefinery.com/drive-up-your-revenues-with-seasonal-events), [Essential Live Ops calendar](https://medium.com/@r_valeev/essential-live-ops-calendar-key-dates-and-art-for-f2p-games-fc750e10790c): events every 2–4 weeks, aligned to holidays, without back-to-back high-value offers that undermine the economy. *Applied:* one event per month, a fixed calendar so players can predict it, identical reward shape every month, prizes that are cosmetic.
- **Don't saturate the calendar** — [Where in-game events go wrong](https://www.juegostudio.com/blog/where-in-game-events-go-wrong): *Applied:* a monthly rhythm layered on seasons, not a stream of overlapping limited-time offers.
- **Studios keep re-tuning timers** — Supercell's repeated upgrade-time cuts ([Dec 2023 cost and time reductions](https://supercell.com/en/games/clashofclans/blog/news/cost-and-time-reductions-december-2023/), [Newsweek on the TH12 timer cuts](https://www.newsweek.com/entertainment/video-games/clash-clans-th12-balance-update-cuts-game-timers-996117)). *Applied:* the gate is one data table (`ECON.mastery`), and the simulation shows what moving it does to every persona before it ships.
- **Why people play for years** — [Game Developer, exploring motivation](https://www.gamedeveloper.com/business/exploring-motivation-why-people-play-games-for-years): goals at multiple horizons. *Applied:* minutes (a Game Day), days (a Practice Day, the event stamps), weeks (a ladder, the event prize), months (Veteran Day 46, a season), years (new seasons, a calendar that repeats).
- One reference argues players should not fully *see* the time they need. We chose the opposite, on purpose: **the gate is shown plainly** ("Veteran Days 12 / 46"), because a game that sells honesty (the Fair-Play Pledge) can't hide its own clock.

---

## 14. Tech & tools

- **Stack:** vanilla JS + Canvas 2D + CSS, **one self-contained HTML file** (~496 KB, fonts embedded). Offline-capable. **Art:** 100% procedural SVG (characters, buildings, stadium + night variant, icons, event props). **Audio:** WebAudio synthesis. Mobile-first (100dvh, safe areas, touch).
- **Save:** localStorage, version 2, in-place migration, game clock with a monotonic high-water mark.
- **Tools (`tools/`)**

| Tool | What it does |
|---|---|
| `build.js` | bundle (also `--extra=file.js --out=x.html` to build with an extra data-only season) |
| `pace.js` | the five-persona pacing simulator on the real game code (`--nogate`, `--wshift=`, `--s2=`) |
| `calib.js` | plays real bot matches in headless Chrome to fit the win model |
| `floor.js` | attacks the 46-day floor with infinite resources |
| `econ.js` | pack Monte Carlo, reward tables, costs |
| `migrate.js` | v1 → v2 save migration test against the original build |
| `test_s2.js` | asserts each Season 2 mechanic in a live match |
| `test_s3.js` + `fixtures/s3_demo.js` | proves "Season 3 is just data" |
| `calendar.js` | the 12-month calendar, rollover, year-over-year, clock-back |
| `matches.js` | bot matches: S2 abilities and all 12 event modes |
| `play.js`, `tour.js`, `tour2.js`, `fbshots.js`, `collage.js` | real-tap playthrough + layout linter, screenshot tours |
| `monkey.js` | random-tap "break it" |
| `career.js` | a headless-Chrome bot that plays the real game for N days |

Run locally: open `index.html`. **Settings → Pitch / Judge tools:** force a Legendary/Mythic walkout, +packs/Nuggets, **Skip 4 hours / 1 day / 1 week, Jump to next month, Event calendar (Preview any month), Back to real time**, unlock all rivals.

---

## 15. Playtest log: six passes

Passes 1–3 are the original slice (see the v1 notes in git history: `Playtest passes 1-3`). v2 added three more, each at phone size (390×844 @2×, plus 360×640 and 412×915) with the console watched.

### Pass 4: build it, tour it, bot it
*Ran:* a visual tour of every new screen (season page, premiere walkout, 16-character roster, four character sheets, night town, story reader, calendar); bot matches in the 3 Season 2 ladder towns and all 12 event modes; per-mechanic assertions (`test_s2.js`).

| Found | Fixed |
|---|---|
| The Count's ability text printed a literal `{sig}` (only the first placeholder was replaced) | all placeholders replaced |
| Season 1 characters **spilled into the Night Shift annex** when Stadium lots were closed, standing in rows above "STADIUM Lv4" locks and bypassing the lot gate | annex lots take only their own season's cast |
| Tag chips overflowed on the character sheet ("Common RB · Running Back / Lv / Rank / The Night Shift") | chips wrap |
| **Nancy's Lullaby Shot never landed** in the test (0.45 s + 1.1 s fuse vs 1.5–2 s runs), and Visiting Hours' 3.6-yd cloud never touched anyone | 0.35 s + 0.8 s; 6-yd cloud |
| Cupid Bowl 89–21 and Pot o' Gold 68–33 in bot games (item scoring too generous) | 2 hearts/play, +3 per third heart; 3 coins/play |
| Reward table showed "2×T4, 2×T4" | duplicate gear lines merged |
| Prime Time Monte Carlo said "4,000 packs" for S1+S2 (Prime has no Commons, Tilly can't be pulled there) | the sim only counts reachable characters |
| **Economy:** the first simulation had *every* persona, even the casual one, at first max by ~day 65; the optimal and spender in ~16 days | retuned (see §7) |

### Pass 5: real taps, a layout linter, migration, calendar, Season 3
*Ran:* a human-style playthrough with **real taps** (fresh save → Store → Season 2 page → demo checkout → Premiere Pack → Team → Night League ladder → story → event Game Day → result → night town → Settings) at three phone sizes with a **layout linter** (off-screen, clipped text, tiny tap targets); the migration test; the calendar test; the Season 3 proof.

| Found | Fixed |
|---|---|
| The event pill and the theme toggle did not appear after the tutorial ended until the next town render | re-rendered on tutorial completion |
| The win model was fitted on 4-hero rosters and **understated full rosters** | re-fitted on 138 cells of partial and full rosters |
| "Skin of the Day" could feature a character from a season you don't own | restricted to owned seasons |
| Team screen gave non-owners no hint of Season 2 | season teaser cards |
| The Stadium modal ignored the night skin | night stadium in the modal |
| Finishing the day's first Game Day gave no feedback about the time gate | "Practice Day N stamped" toast + a Practice Day panel in Missions |
| The "Season 3 is just data" claim was untested | `test_s3.js`; this forced the season files into `src/seasons/*.js` with `buildSeasonIndex()` and art that travels with the data |

### Pass 6: break it
*Ran:* 5 monkey runs (≈9 minutes of random taps on every control, random canvas touches in matches, random time-travel), the **floor attack** with infinite resources, and the real-game **career bot** for 10 days (3 check-ins a day, 9 games a day: 90 games, 87 wins, 0 errors).

| Found | Fixed |
|---|---|
| **A month ending threw away unclaimed event rewards** (the track is keyed by month) | every earned-but-unclaimed milestone is delivered at rollover, with a toast; tested (`calendar.js`) |
| The monkey spent most of its time in dead ends (no progress) | the monkey now favors progress actions; 5 seeds, **0 console errors** |
| A phone clock set back could re-trigger a day | the game clock has a persisted high-water mark; tested |
| Career bot, day 10: Bucks pile up (118K) while every character waits for Veteran Day 16 to go to Rank 4 | **intended**: it is the gate working; the HUD explains it, and levels/stadium/packs still progress |

**Career bot, before vs after the v2 economy (10 days, 3 check-ins, 9 games a day, auto-upgrade, free path):** v1 had 11 characters at Rank 4 by day 14; v2 has 10 characters at Rank 3, Stadium 3 and level 30 by day 10 (the day-16 gate is next), still winning 97% of its games.

---

## 16. Honest limitations
- The pacing numbers are a **simulation of five stated personas**, not a measured population; "average" is a definition. The structural claims (the floor, the ablation) don't depend on it; the ~100-day average does.
- A web build with no server **can't verify the clock**: a player who moves their phone clock *forward* can mint Practice Days. The monotonic high-water mark stops going backwards; real enforcement needs server time (cheap to add, and PvE-only means it only affects one's own save).
- Checkout is simulated; there is no networking, PvP or cloud save.
- Rare high-rarity copy economics (Legendary 142 days of free packs for 10 copies of one character, Mythic 284) mean a first max is almost always a Common or Rare unless a player spends or is lucky. That is the design, and why the Common-weighted personas all max a Common.
- The football AI is tuned by bot sweeps plus hands-on play, not a live population; rival ratings are data so they can be tuned.
- Season 2 ships four characters, not five: the pool has no Mythic.
