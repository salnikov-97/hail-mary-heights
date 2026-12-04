const fs = require('fs'), vm = require('vm'), path = require('path');
const code = fs.readFileSync(path.join(__dirname, '../src/data.js'), 'utf8').replace(/^'use strict';/m, '') + '\n;({RAR,RES,GEAR,CHARS,BY_RAR,STARTERS,RIVALS,ECON,PACKS,SKINS,SKIN_PRICE,NUGGET_BUNDLES,CONTENT_PACKS,MISSIONS,rivalReward,speedCost})';
const D = vm.runInNewContext(code);
const { ECON, PACKS, BY_RAR, CHARS, RAR, RIVALS } = D;
const out = [];
const P = (s = '') => { out.push(s); console.log(s); };
const wpick = w => { const s = w.reduce((a, b) => a + b, 0); let r = Math.random() * s; for (let i = 0; i < w.length; i++) { r -= w[i]; if (r <= 0) return i; } return w.length - 1; };

/* ---- 1. pack odds with pity: expected packs to milestones ---- */
function sim(type, N = 20000) {
  const Pk = PACKS[type]; const res = { e:[], l:[], m:[], all:[], firstNewRare:[], rars:[0,0,0,0,0], total:0 };
  for (let n = 0; n < N; n++) {
    let pity = { e:0, l:0, m:0 }, owned = new Set(D.STARTERS), packs = 0, got = {};
    while (owned.size < CHARS.length && packs < 3000) {
      packs++; let rar = wpick(Pk.odds);
      if (Pk.pity) { if (Pk.pity.m && pity.m + 1 >= Pk.pity.m) rar = 4; else if (Pk.pity.l && pity.l + 1 >= Pk.pity.l && rar < 3) rar = 3; else if (Pk.pity.e && pity.e + 1 >= Pk.pity.e && rar < 2) rar = 2; pity.e = rar >= 2 ? 0 : pity.e + 1; pity.l = rar >= 3 ? 0 : pity.l + 1; pity.m = rar >= 4 ? 0 : pity.m + 1; }
      res.rars[rar]++; res.total++;
      const id = BY_RAR[rar][Math.floor(Math.random() * BY_RAR[rar].length)];
      if (!owned.has(id)) { owned.add(id); got[rar] = got[rar] || packs; }
    }
    res.all.push(packs); if (got[2]) res.e.push(got[2]); if (got[3]) res.l.push(got[3]); if (got[4]) res.m.push(got[4]);
  }
  const med = a => { a = a.slice().sort((x, y) => x - y); return a[Math.floor(a.length / 2)]; }, avg = a => a.reduce((x, y) => x + y, 0) / a.length, p90 = a => { a = a.slice().sort((x, y) => x - y); return a[Math.floor(a.length * .9)]; };
  return { firstEpicAvg:avg(res.e), firstLegAvg:avg(res.l), firstMythAvg:avg(res.m), mythMed:med(res.m), mythP90:p90(res.m), allAvg:avg(res.all), allMed:med(res.all), allP90:p90(res.all), mix:res.rars.map(x => (x / res.total * 100).toFixed(1) + '%') };
}
P('## Pack simulation (20,000 players each, starting with the 4 Commons, pulling until all 12 are owned)');
for (const t of ['game', 'prime']) { const r = sim(t); P(`- **${PACKS[t].n}**: first new Epic after ${r.firstEpicAvg.toFixed(1)} packs avg · first Legendary ${r.firstLegAvg.toFixed(1)} · first Mythic ${r.firstMythAvg.toFixed(0)} (median ${r.mythMed}, 90th pct ${r.mythP90}) · full 12/12 collection in ${r.allAvg.toFixed(0)} packs avg (median ${r.allMed}, p90 ${r.allP90}). Observed rarity mix: ${r.mix.join(' / ')}`); }

/* ---- 2. free-path income per day ---- */
P('\n## Free-path daily income');
const rateAt = (res, rank) => ECON.prodPerHour[res][rank - 1], capH = rank => ECON.capHours[rank - 1];
function dailyProd(blds, visitsPerDay) { // blds: [{res, rank}]
  const gap = 24 / visitsPerDay; const t = { bucks:0, snacks:0, hype:0 };
  for (const b of blds) t[b.res] += visitsPerDay * Math.min(capH(b.rank) * rateAt(b.res, b.rank), rateAt(b.res, b.rank) * gap);
  return t;
}
const stages = [
  { n:'Day 1 (4 starters, Rank 1)', b:[{res:'hype',rank:1},{res:'snacks',rank:1},{res:'bucks',rank:1},{res:'snacks',rank:1}] },
  { n:'Week 1 (7 buildings, Rank 2)', b:[{res:'hype',rank:2},{res:'snacks',rank:2},{res:'bucks',rank:2},{res:'snacks',rank:2},{res:'hype',rank:2},{res:'snacks',rank:2},{res:'bucks',rank:2}] },
  { n:'Month 1 (10 buildings, Rank 3)', b:[{res:'hype',rank:3},{res:'snacks',rank:3},{res:'bucks',rank:3},{res:'snacks',rank:3},{res:'hype',rank:3},{res:'snacks',rank:3},{res:'bucks',rank:3},{res:'hype',rank:3},{res:'bucks',rank:3},{res:'snacks',rank:3}] },
  { n:'Month 3 (12 buildings, Rank 4-5)', b:[{res:'hype',rank:5},{res:'snacks',rank:4},{res:'bucks',rank:4},{res:'snacks',rank:4},{res:'hype',rank:5},{res:'snacks',rank:4},{res:'bucks',rank:5},{res:'hype',rank:4},{res:'bucks',rank:4},{res:'snacks',rank:4},{res:'hype',rank:4},{res:'bucks',rank:5}] },
];
P('| Stage (3 check-ins/day) | Bucks | Snacks | Hype | Games affordable/day (avg 20 Hype) |'); P('|---|---|---|---|---|');
const incomes = [];
for (const s of stages) { const d = dailyProd(s.b, 3); incomes.push(d); P(`| ${s.n} | ${Math.round(d.bucks).toLocaleString()} | ${Math.round(d.snacks).toLocaleString()} | ${Math.round(d.hype)} | ${Math.floor(d.hype / 20)} |`); }

P('\n## Match rewards (per win; first-clear bonus extra)');
P('| Rival | Rating | Bucks | Snacks | Gear | First star / first clear (Nuggets) |'); P('|---|---|---|---|---|---|');
RIVALS.forEach((r, i) => { const w = D.rivalReward(i, true, 1); P(`| ${i + 1}. ${r.name} | ${r.rating} | ${w.bucks} | ${w.snacks} | ${w.gear.map(([t, q]) => q + '× T' + (t + 1)).join(', ')} | ${w.firstStar}/star, ${w.firstClear} |`); });

/* ---- 3. free nuggets ---- */
let oneTime = 0; RIVALS.forEach((r, i) => { const w = D.rivalReward(i, true, 3); oneTime += w.firstClear + 3 * w.firstStar; });
P(`\n## Nuggets\n- Daily: login ${ECON.loginBonus} + missions ${D.MISSIONS.reduce((a, m) => a + m.nug, 0)} = **${ECON.loginBonus + D.MISSIONS.reduce((a, m) => a + m.nug, 0)}/day**\n- One-time Season-1 rivals (all 3 stars, 8 towns): **${oneTime}** Nuggets\n- Tutorial: 25 · Start: ${ECON.start.nuggets}`);
const perDay = ECON.loginBonus + D.MISSIONS.reduce((a, m) => a + m.nug, 0);
P(`- Prime Time Pack (${PACKS.prime.cost.nuggets}) = ${(PACKS.prime.cost.nuggets / perDay).toFixed(1)} days of daily nuggets; Content Pack (${D.CONTENT_PACKS[0].nug}) = ${(D.CONTENT_PACKS[0].nug / perDay).toFixed(0)} days (or ${(D.CONTENT_PACKS[0].nug / (perDay + oneTime/30)).toFixed(0)} with first-clears over the first month); Third crew (600) = ${(600 / perDay).toFixed(0)} days.`);

/* ---- 4. free packs per day ---- */
const gamesPerDay = 8, winRate = .7;
const packsDay = Math.min(3, 24 / (ECON.freePackEveryMin / 60)) + gamesPerDay * winRate / ECON.winMeter;
P(`\n## Free packs/day\n- Locker timer: 1 every ${ECON.freePackEveryMin / 60}h, stores ${ECON.freePackMax} → ~3/day if you check in every 8h\n- Win meter: ${gamesPerDay} games × ${(winRate * 100)}% wins ÷ ${ECON.winMeter} = ${(gamesPerDay * winRate / ECON.winMeter).toFixed(1)}\n- **≈ ${packsDay.toFixed(1)} free Game Day Packs/day** (+ ${(perDay / PACKS.game.cost.nuggets).toFixed(2)} more if all daily Nuggets were converted)`);
const g = sim('game', 6000);
P(`- Free-path time to full 12/12 collection: **${(g.allAvg / packsDay).toFixed(0)} days avg** (median ${(g.allMed / packsDay).toFixed(0)}, 90th pct ${(g.allP90 / packsDay).toFixed(0)}) · first Legendary ~${(g.firstLegAvg / packsDay).toFixed(0)} days · first Mythic ~${(g.firstMythAvg / packsDay).toFixed(0)} days`);

/* ---- 5. upgrade totals ---- */
P('\n## Upgrade costs per character (Common ×1.0 … Mythic ×1.75)');
let snacksTo50 = 0; for (let L = 1; L < 50; L++) snacksTo50 += ECON.levelCost(L);
let bucksRank = 0, minsRank = 0, gearRank = [0, 0, 0, 0, 0]; ECON.rankUp.forEach(r => { bucksRank += r.bucks; minsRank += r.mins; r.gear.forEach(([t, q]) => gearRank[t] += q); });
P(`- Level 1→50: **${snacksTo50.toLocaleString()} Snacks** (×rarity mult)`);
P(`- Rank 1→5: **${bucksRank.toLocaleString()} Bucks**, gear ${gearRank.map((q, i) => q ? q + '× T' + (i + 1) : '').filter(Boolean).join(', ')}, ${(minsRank / 60).toFixed(1)}h of crew time`);
P(`- Awaken: ${ECON.awaken.bucks} Bucks + ${ECON.awaken.gear.map(([t, q]) => q + '× T' + (t + 1))} + 1 spare copy, ${ECON.awaken.mins} min · Signature 1→5: ${ECON.sigCopies.reduce((a, b) => a + b, 0)} copies`);
const stad = ECON.stadium.reduce((a, s) => ({ b:a.b + s.bucks, m:a.m + s.mins }), { b:0, m:0 }); P(`- Stadium 1→5: ${stad.b.toLocaleString()} Bucks, ${(stad.m / 60).toFixed(0)}h`);
const dayS = incomes[2].snacks, dayB = incomes[2].bucks;
P(`- At month-1 income (${Math.round(dayS).toLocaleString()} Snacks/day): one Common 1→50 ≈ ${(snacksTo50 / dayS).toFixed(1)} days of Snacks; all 12 characters ≈ ${(snacksTo50 * 12 * 1.3 / (incomes[3].snacks)).toFixed(0)} days at month-3 income.`);
P(`- Speed-up price: ${ECON.speedCostPerMin} Nuggets/min (min 1): 1h = ${D.speedCost(3600)}, 8h = ${D.speedCost(8*3600)}, 12h = ${D.speedCost(12*3600)}, 24h = ${D.speedCost(24*3600)} Nuggets`);
fs.writeFileSync(path.join(__dirname, '../shots/econ_output.md'), out.join('\n'));
