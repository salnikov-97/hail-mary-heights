/* Economy + pack Monte Carlo (v2: seasons, events, Veteran Days). Loads the real data files. Output also goes to shots/econ_output.md */
const fs = require('fs'), vm = require('vm'), path = require('path');
const SRC = f => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8').replace(/^'use strict';/m, '');
const code = ['data.js', 'seasons.js'].concat(fs.readdirSync(path.join(__dirname, '../src/seasons')).sort().map(f => 'seasons/' + f), ['events.js']).map(SRC).join('\n') + '\n;({RAR,RES,GEAR,CHARS,CH,RIVALS,ECON,PACKS,SKINS,SKIN_PRICE,NUGGET_BUNDLES,MISSIONS,rivalReward,speedCost,hypeCost,SEASONS,SEASON,EVENTS,EVENT_TRACK,EVENT_GAME,STARTERS,poolByRar})';
const D = vm.runInNewContext(code);
const { ECON, PACKS, CHARS, RAR, RIVALS, SEASONS, EVENTS, EVENT_TRACK, EVENT_GAME } = D;
const out = []; const P = (s = '') => { out.push(s); console.log(s); };
const wpick = w => { const s = w.reduce((a, b) => a + b, 0); let r = Math.random() * s; for (let i = 0; i < w.length; i++) { r -= w[i]; if (r <= 0) return i; } return w.length - 1; };
const poolIds = owned => CHARS.filter(c => owned.includes(c.season)).map(c => c.id);

/* ---- 1. pack odds with pity: expected packs to milestones, per owned-season pool ---- */
function sim(type, owned, N = 12000) {
  const Pk = PACKS[type], pool = r => D.poolByRar(r, owned), reach = new Set(CHARS.filter(c => owned.includes(c.season) && Pk.odds[c.rar] > 0).map(c => c.id)), total = reach.size + D.STARTERS.filter(i => reach.has(i)).length * 0; const res = { e:[], l:[], m:[], all:[] };
  for (let n = 0; n < N; n++) {
    let pity = { e:0, l:0, m:0 }, have = new Set(D.STARTERS.filter(i => reach.has(i))), packs = 0, got = {};
    while (have.size < total && packs < 4000) {
      packs++; let rar = wpick(Pk.odds);
      if (Pk.pity) { if (Pk.pity.m && pity.m + 1 >= Pk.pity.m) rar = 4; else if (Pk.pity.l && pity.l + 1 >= Pk.pity.l && rar < 3) rar = 3; else if (Pk.pity.e && pity.e + 1 >= Pk.pity.e && rar < 2) rar = 2; pity.e = rar >= 2 ? 0 : pity.e + 1; pity.l = rar >= 3 ? 0 : pity.l + 1; pity.m = rar >= 4 ? 0 : pity.m + 1; }
      const pl = pool(rar); const id = pl[Math.floor(Math.random() * pl.length)];
      if (!have.has(id)) { have.add(id); got[rar] = got[rar] || packs; }
    }
    res.all.push(packs); if (got[2]) res.e.push(got[2]); if (got[3]) res.l.push(got[3]); if (got[4]) res.m.push(got[4]);
  }
  const avg = a => a.reduce((x, y) => x + y, 0) / (a.length || 1), srt = a => a.slice().sort((x, y) => x - y);
  return { e:avg(res.e), l:avg(res.l), m:avg(res.m), all:avg(res.all), allP90:srt(res.all)[Math.floor(N * .9)] };
}
P('## Pack simulation (12,000 players per row, 4 starters owned, pulling until the pool is complete)');
for (const [t, owned, lab] of [['game', ['s1'], 'Season 1 only (12 characters)'], ['game', ['s1', 's2'], 'Seasons 1+2 (16 characters)'], ['prime', ['s1'], 'Season 1 only'], ['prime', ['s1', 's2'], 'Seasons 1+2']]) { const r = sim(t, owned); P(`- **${PACKS[t].n}**, ${lab}: first new Epic after ${r.e.toFixed(1)} packs · first Legendary ${r.l.toFixed(1)} · first Mythic ${r.m.toFixed(0)} · whole pool in ${r.all.toFixed(0)} packs (90th pct ${r.allP90})`); }
/* copies: how long to farm 10 copies (Awaken + Signature 5) of one specific character */
P('\n## Spare copies for a full max (1 Awaken + 9 Signature = 10 copies of ONE character)');
for (const rar of [0, 1, 2, 3, 4]) { const pool1 = D.poolByRar(rar, ['s1']).length, pool2 = D.poolByRar(rar, ['s1', 's2']).length; const g = PACKS.game.odds[rar] / 100; P(`- ${RAR[rar].n}: one specific character appears in ${(g / pool1 * 100).toFixed(1)}% of Game Day Packs (S1) / ${(g / pool2 * 100).toFixed(1)}% (S1+S2): ${(10 / (g / pool1)).toFixed(0)} / ${(10 / (g / pool2)).toFixed(0)} packs for 10 copies. At ~4.4 free packs/day that is ${(10 / (g / pool1) / 4.4).toFixed(0)} / ${(10 / (g / pool2) / 4.4).toFixed(0)} days.`); }

/* ---- 2. rewards ---- */
P('\n## Match rewards per win, by season ladder');
for (const se of SEASONS.filter(s => s.released)) { P(`\n**${se.n}**\n\n| Rival | Rating | Hype | Bucks | Snacks | Gear | First star / first clear (Nuggets) |\n|---|---|---|---|---|---|---|`); se.rivals.forEach((r, i) => { const w = D.rivalReward(r, true, 1); P(`| ${i + 1}. ${r.name} | ${r.rating} | ${D.hypeCost(r)} | ${w.bucks.toLocaleString()} | ${w.snacks.toLocaleString()} | ${w.gear.map(([t, q]) => q + '× T' + (t + 1)).join(', ')} | ${w.firstStar}/star, ${w.firstClear} |`); }); }
const oneTime = se => se.rivals.reduce((a, r) => { const w = D.rivalReward(r, true, 3); return a + w.firstClear + 3 * w.firstStar; }, 0) + se.story.chapters.reduce((a, c) => a + c.nug, 0);

/* ---- 3. Nuggets ---- */
const daily = ECON.loginBonus + D.MISSIONS.reduce((a, m) => a + m.nug, 0), evNug = EVENT_TRACK.reduce((a, t) => a + (t.nug || 0), 0);
P(`\n## Free Nuggets\n- Daily: login ${ECON.loginBonus} + missions ${D.MISSIONS.reduce((a, m) => a + m.nug, 0)} = **${daily}/day**\n- Monthly event track: **${evNug} Nuggets** + a Game Day Pack + a Prime Time Pack + 5,000 Snacks + 6 Mouthguards + the month's town prize, every month (reachable with ${EVENT_TRACK[EVENT_TRACK.length - 1].at} stamps at ${ECON.eventStampCap}/day = 15 active days)\n- One-time: Season 1 rivals + story **${oneTime(SEASONS[0])}**, Season 2 rivals + story **${oneTime(SEASONS[1])}**; tutorial 25; start ${ECON.start.nuggets}`);
P(`- A Prime Time Pack (${PACKS.prime.cost.nuggets}) = ${(PACKS.prime.cost.nuggets / daily).toFixed(1)} days of daily Nuggets · third crew (600) = ${(600 / daily).toFixed(0)} days`);
P(`- **Season 2 costs $${SEASONS[1].usd.toFixed(2)} and is not purchasable with Nuggets**; it pays back ${oneTime(SEASONS[1])} Nuggets over its story and ladder.`);

/* ---- 4. free packs per day ---- */
const gamesPerDay = 8, winRate = .7, packsDay = Math.min(3, 24 / (ECON.freePackEveryMin / 60)) + gamesPerDay * winRate / ECON.winMeter;
P(`\n## Free packs/day\n- Locker: 1 every ${ECON.freePackEveryMin / 60} h, stores ${ECON.freePackMax} → up to ~3/day with three check-ins · win meter: ${gamesPerDay} games × ${(winRate * 100)}% ÷ ${ECON.winMeter} = ${(gamesPerDay * winRate / ECON.winMeter).toFixed(1)} · **≈ ${packsDay.toFixed(1)} free Game Day Packs/day**`);

/* ---- 5. costs of a full max ---- */
let snacksTo50 = 0; for (let L = 1; L < 50; L++) snacksTo50 += ECON.levelCost(L);
let bucksRank = 0, minsRank = 0, gearRank = [0, 0, 0, 0, 0]; ECON.rankUp.forEach(r => { bucksRank += r.bucks; minsRank += r.mins; r.gear.forEach(([t, q]) => gearRank[t] += q); });
const stad = ECON.stadium.slice(0, 3).reduce((a, s) => ({ b:a.b + s.bucks, m:a.m + s.mins }), { b:0, m:0 }), stadAll = ECON.stadium.reduce((a, s) => ({ b:a.b + s.bucks, m:a.m + s.mins }), { b:0, m:0 });
P(`\n## What a full max costs (Common ×1.0 … Mythic ×1.75)\n- Level 1→50: **${snacksTo50.toLocaleString()} Snacks** · Rank 1→5: **${bucksRank.toLocaleString()} Bucks**, gear ${gearRank.map((q, i) => q ? q + '× T' + (i + 1) : '').filter(Boolean).join(', ')}, ${(minsRank / 60).toFixed(1)} h of crew time (skippable) · Awaken ${ECON.awaken.bucks} Bucks · Signature 5 = 9 copies\n- Stadium 1→4 (needed for Rank 5): ${stad.b.toLocaleString()} Bucks; Stadium 1→5 ${stadAll.b.toLocaleString()} Bucks, ${(stadAll.m / 60).toFixed(0)} h\n- **Veteran Days (the time gate): Rank 3 at ${ECON.mastery.rank[1]}, Awaken at ${ECON.mastery.awaken}, Rank 4 at ${ECON.mastery.rank[2]}, Signature 4 at ${ECON.mastery.sig[3]}, Rank 5 and Signature 5 at ${ECON.mastery.rank[3]}.** One per calendar day with a finished Game Day. Not purchasable, not skippable, not grindable.\n- Speed-ups (build timers only): 1h = ${D.speedCost(3600)}, 8h = ${D.speedCost(8 * 3600)}, 12h = ${D.speedCost(12 * 3600)}, 24h = ${D.speedCost(24 * 3600)} Nuggets`);
fs.mkdirSync(path.join(__dirname, '../shots'), { recursive:true }); fs.writeFileSync(path.join(__dirname, '../shots/econ_output.md'), out.join('\n'));
