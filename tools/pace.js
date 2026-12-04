/* Hail Mary Heights pacing simulator.
   Runs the REAL game modules (data.js, seasons.js, events.js, state.js) in a VM with a fake clock, plays them day by day as
   five personas, and prints days-to-first-max (Level 50 + Rank 5 + awakened + Signature 5) for each.
   usage: node tools/pace.js [seeds=12] [--s2=7] [--persona=name] [--verbose] [--days=400]                                          */
const fs = require('fs'), vm = require('vm'), path = require('path');
const args = process.argv.slice(2), flag = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.split('=')[1] : (args.includes('--' + k) ? true : d); };
const WSHIFT = +flag('wshift', 0);     // sensitivity: pretend every rival is this much stronger (+) or weaker (-)
const NOGATE = !!flag('nogate', false);   // ablation: switch the Veteran-Day gates off to show what they are doing
const SEEDS = +args.find(a => /^\d+$/.test(a)) || 12, MAXDAYS = +flag('days', 420), ONLY = flag('persona', ''), VERBOSE = !!flag('verbose', false);
const SRC = f => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8').replace(/^'use strict';?/m, '');
const CODE = ['data.js', 'seasons.js'].concat(fs.readdirSync(path.join(__dirname, '../src/seasons')).sort().map(f => 'seasons/' + f), ['events.js', 'state.js']).map(SRC).join('\n');
const START = Date.UTC(2026, 11, 1, 6, 0, 0);          // 1 Dec 2026, 06:00
const H = 3600e3, DAY = 24 * H;
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

/* ---------- win model, fitted to real bot matches (tools/calib.js) ---------- */
function fitWin(){
  let cells = [];
  for(const f of ['calib_s1.json', 'calib_s2.json', 'calib_s1_4hero.json']){ const p = path.join(__dirname, '../shots', f); if(fs.existsSync(p)) cells = cells.concat(JSON.parse(fs.readFileSync(p, 'utf8'))); }
  const sig = x => 1 / (1 + Math.exp(-x));
  let best = { a:.12, b:.12, c:0, d:0 };
  if(cells.length){
    const ll = ({ a, b, c, d }) => cells.reduce((s, k) => { const p = Math.min(.995, Math.max(.005, sig(a * k.p / 10 - b * k.rating + c + d * ((k.nH || 10) - 7)))); return s - (k.w * Math.log(p) + (k.n - k.w) * Math.log(1 - p)); }, 0);
    let cur = ll(best), step = .05;
    for(let it = 0; it < 4000; it++){ let imp = false; for(const key of ['a', 'b', 'c', 'd']) for(const d of [-step, step]){ const t = { ...best, [key]: best[key] + d }; const v = ll(t); if(v < cur){ best = t; cur = v; imp = true; } } if(!imp){ step /= 2; if(step < 1e-4) break; } }
    best.n = cells.length;
  }
  best.p = (P, rating, nH = 10) => Math.min(.97, Math.max(.03, sig(best.a * P / 10 - best.b * rating + best.c + best.d * (nH - 7))));
  return best;
}
const WIN = fitWin();

/* ---------- boot one game universe ---------- */
function boot(seed){
  const rnd = mulberry(seed * 7919 + 13);
  const ctx = vm.createContext({ console, setTimeout: () => 0, clearTimeout(){}, localStorage: { getItem: () => null, setItem(){}, removeItem(){} }, __rnd: rnd, __T0: START });
  const pre = `let __T = __T0; class FDate extends Date { constructor(...a){ if(a.length) super(...a); else super(__T); } static now(){ return __T; } } globalThis.Date = FDate; Math.random = __rnd;`;
  const post = `\n;({ Save, ECON, CHARS, CH, SEASONS, SEASON, EVENTS, EVENT_TRACK, EVENT_GAME, PACKS, RIVALS, ALL_RIVALS, rivalReward, hypeCost, MISSIONS, SLOTS, speedCost, poolByRar, setT:t => { __T = t; }, getT:() => __T })`;
  const W = vm.runInContext(pre + CODE + post, ctx); W.rnd = rnd; return W;
}

/* ---------- personas ---------- */
const spenderBuys = day => (day === 0 ? ['starter', 'n4', 'crew', 's2'] : day % 7 === 0 ? ['n4'] : []);
const PERSONAS = {
  casual:   { label:'Casual',            pActive:.50, hours:[19],                         games:3,  evShare:.15, focus:.50, mainN:3, crit:'copies',  minP:.62 },
  average:  { label:'Average',           pActive:.75, hours:[8, 19],                      games:5,  evShare:.40, focus:.70, mainN:3, crit:'copies',  minP:.55 },
  hardcore: { label:'Hardcore',          pActive:.97, hours:[7, 12, 17, 22],              games:12, evShare:.60, focus:.85, mainN:2, crit:'copies',  minP:.50 },
  optimal:  { label:'Theoretical optimal',pActive:1,  hours:[0, 3, 6, 9, 12, 15, 18, 21], games:30, evShare:.5,  focus:1,   mainN:1, crit:'optimal', minP:.45, speedUps:true, free:true },
  spender:  { label:'Big spender',       pActive:1,   hours:[0, 3, 6, 9, 12, 15, 18, 21], games:30, evShare:.5,  focus:1,   mainN:1, crit:'optimal', minP:.45, speedUps:true, buys:spenderBuys },
};
const USD = { starter:2.99, n1:.99, n2:4.99, n3:9.99, n4:49.99, s2:6.99 };

function simulate(P, seed, s2Day){
  const W = boot(seed), { Save, ECON, CH, SEASONS, SEASON, EVENT_TRACK, EVENT_GAME, ALL_RIVALS, rivalReward, hypeCost, MISSIONS, SLOTS, setT, rnd } = W;
  if(NOGATE){ ECON.mastery.rank = [0, 0, 0, 0]; ECON.mastery.awaken = 0; ECON.mastery.sig = [0, 0, 0, 0, 0]; }
  Save.load(); const s = () => Save.s; const S = s();
  S.tut = 9; Save.givePack('game', 1); S.res.nuggets += 25;
  let usd = 0, firstMax = null, log = [], st = { games:0, wins:0, ev:0, rankDay:{}, s2:null, mains:[] }, locked = false;
  const mainsList = () => st.mains.filter(id => s().chars[id]);
  const owned = () => Object.keys(s().chars);

  function chooseMains(){
    const ids = owned(); let cur = mainsList();
    if(P.crit === 'optimal' && locked) return cur;
    const score = id => { const c = s().chars[id], ch = CH[id]; return c.copies * 3 + (ch.rar === 0 ? 4 : ch.rar === 1 ? 1.5 : 0) + c.rank * 2 + c.lvl * .02 + (s().chars[id].vd0 === 0 ? 1 : 0); };
    if(P.crit === 'optimal'){ cur = ids.slice().sort((a, b) => score(b) - score(a)).slice(0, P.mainN); if(cur.length && s().chars[cur[0]].rank >= 3) locked = true; }
    else { const keep = cur.filter(id => ids.includes(id)); const rest = ids.filter(id => !keep.includes(id)).sort((a, b) => score(b) - score(a)); cur = keep.concat(rest).slice(0, P.mainN); }
    st.mains = cur; return cur;
  }
  function needGear(mains){            // gear still required by the mains (ranks, awaken, stadium to the rank they need)
    const need = [0, 0, 0, 0, 0];
    for(const id of mains){ const c = s().chars[id]; for(let r = c.rank; r < 5; r++){ const rc = ECON.rankUp[r - 1], m = ECON.rarMult[CH[id].rar]; for(const [t, q] of rc.gear) need[t] += Math.ceil(q * (1 + (m - 1) * .5)); } if(!c.awk) for(const [t, q] of ECON.awaken.gear) need[t] += q; }
    for(let l = s().stadium.lvl; l < 4; l++) for(const [t, q] of ECON.stadium[l - 1].gear) need[t] += q;
    return need;
  }
  function craftUp(mains){
    const need = needGear(mains);
    for(let t = 0; t < 4; t++){ while(s().gear[t] >= ECON.craftRatio && s().gear[t] - ECON.craftRatio >= need[t] && s().gear[t + 1] < need[t + 1]) Save.craft(t); }
    if(!mains.length) return;
    for(let t = 0; t < 4; t++) while(s().gear[t] > need[t] + 18 && Save.craft(t)){}   // idle surplus feeds the next tier
  }
  function spend(){
    const mains = chooseMains(), f = P.focus; let any = true, guard = 0;
    const bud = { bucks: (1 - f) * s().res.bucks, snacks: (1 - f) * s().res.snacks };
    const order = mains.concat(owned().filter(id => !mains.includes(id)).sort((a, b) => s().chars[a].lvl - s().chars[b].lvl));
    while(any && guard++ < 60){
      any = false;
      /* stadium: when the best character is capped by it, or lots are short */
      const sl = s().stadium.lvl; const capped = order.some(id => { const c = s().chars[id]; return c.rank >= Save.maxRank() && c.rank < 5 && (mains.includes(id) || !mains.length) && c.lvl >= Save.levelCap(id); });
      const lotsShort = owned().length > Object.keys(s().plots.filter(Boolean)).length + 0 && sl < 5;
      if(sl < 5 && Save.crewsFree() > 0 && (capped || lotsShort || P.focus < .5 && Save.canAfford(Save.stadiumCost())) && Save.canAfford(Save.stadiumCost())){
        const j = Save.startJob('stadium'); if(j === 'ok'){ any = true; if(P.speedUps) speed(); }
      }
      for(const id of order){
        const c = s().chars[id], main = mains.includes(id);
        const ok = (k, v) => main || bud[k] >= v;
        while(c.lvl < Save.levelCap(id)){ const lc = Save.levelCost(id); if(!ok('snacks', lc.snacks) || !Save.levelUp(id)) break; if(!main) bud.snacks -= lc.snacks; any = true; }
        if(c.lvl >= Save.levelCap(id) && c.rank < Save.maxRank() && Save.crewsFree() > 0 && !Save.jobOf(id)){ const rc = Save.rankCost(id); if(rc && ok('bucks', rc.bucks) && Save.startJob('rank', id) === 'ok'){ if(!main) bud.bucks -= rc.bucks; any = true; if(P.speedUps) speed(id); } }
        if(!c.awk && c.rank >= 2 && c.copies >= 1 && Save.crewsFree() > 0 && !Save.jobOf(id) && ok('bucks', ECON.awaken.bucks) && Save.startJob('awaken', id) === 'ok'){ if(!main) bud.bucks -= ECON.awaken.bucks; any = true; if(P.speedUps) speed(id); }
        while(c.sig < 5 && Save.sigState(id) === 'ok'){ if(!Save.addSig(id)) break; any = true; }
      }
    }
    craftUp(mains);
  }
  function speed(cid){ for(const j of s().jobs.slice()){ if(Save.speedPrice(j) <= s().res.nuggets - 0) Save.speedUp(j); } }
  function openAll(){ let n = 0; for(const type of Object.keys(s().packs.inv)){ while(s().packs.inv[type] > 0){ if(Save.openPack(type)) n++; else break; } } if(n) Save.autoLineup(); return n; }
  function collectAll(){ for(const id of owned()) Save.collect(id); }
  function nuggets(){
    if(P.buys || P.speedUps){ if(!s().crewBonus && s().res.nuggets >= 600 && P.buys){ Save.pay({ nuggets:600 }); Save.mockBuy({ id:'crew', nug:0 }); } }
    while(s().res.nuggets >= ECON && false){}
    const keep = P.speedUps ? 60 : 0;
    while(s().res.nuggets - keep >= 90 && Save.buyPack('game')){}
  }
  const nHeroes = () => Object.values(s().lineup).filter(Boolean).length;
  function chooseRival(){
    const tp = Save.teamPower(); let best = null, bestR = -1, easiest = null, ep = -1;
    for(const rv of ALL_RIVALS){ if(!Save.unlocked(rv)) continue; const p = WIN.p(tp, rv.rating + WSHIFT, nHeroes()); if(p >= P.minP && rv.rating > bestR){ best = rv; bestR = rv.rating; } if(p > ep){ ep = p; easiest = rv; } }
    return best || easiest;
  }
  function playGame(allowEvent){
    const tp = Save.teamPower(); const useEv = allowEvent && rnd() < P.evShare;
    if(useEv){ if(s().res.hype < EVENT_GAME.hype) return false; Save.pay({ hype:EVENT_GAME.hype }); const p = WIN.p(tp, tp / 10 * EVENT_GAME.ratio + WSHIFT, nHeroes()); const win = rnd() < p; Save.evtDone(win); st.ev++; st.games++; if(win) st.wins++; return true; }
    const rv = chooseRival(); if(!rv) return false; const hc = hypeCost(rv); if(s().res.hype < hc) return false;
    Save.pay({ hype:hc }); const p = WIN.p(tp, rv.rating + WSHIFT, nHeroes()), win = rnd() < p;
    const opp = Math.floor(rnd() * (8 + (1 - p) * 22)), margin = 1 + Math.floor(rnd() * (5 + 14 * p));
    Save.matchDone(rv, win ? { me:opp + margin, opp, td:2 } : { me:Math.max(0, opp - margin), opp:opp + 0, td:0 });
    st.games++; if(win) st.wins++; return true;
  }
  function claimStuff(last){
    for(let i = 0; i < EVENT_TRACK.length; i++) Save.evtClaim(i);
    for(const se of SEASONS) if(Save.owns(se.id) && se.story){ se.story.chapters.forEach((ch, i) => { if(Save.chapterOpen(se.id, ch) && !Save.chapterRead(se.id, i)) Save.readChapter(se.id, i); }); }
    if(last){ for(const m of MISSIONS){ s().daily.prog[m.id] = Math.max(s().daily.prog[m.id] || 0, 0); Save.claimMission(m); } }
  }
  const stats = { sumGames:0 };
  for(let day = 0; day < MAXDAYS; day++){
    const T0 = START + day * DAY;
    setT(T0); Save.tick(); Save.daily();
    if(P.buys) for(const it of P.buys(day)){ if(it === 'crew') continue; if(it === 's2'){ Save.ownSeason('s2'); usd += USD.s2; continue; } if(it === 'starter'){ Save.mockBuy({ id:'starter', nug:250 }); Save.givePack('prime', 1); usd += USD.starter; continue; } const b = { n4:6500 }[it]; Save.mockBuy({ id:it, nug:b }); usd += USD[it]; }
    if(s2Day != null && day === s2Day){ Save.ownSeason('s2'); }
    const active = P.pActive >= 1 || rnd() < P.pActive;
    if(!active) continue;
    const hrs = P.hours; let gamesLeft = Math.round(P.games * (.7 + rnd() * .6)); const per = Math.ceil(gamesLeft / hrs.length);
    hrs.forEach((h, hi) => {
      setT(T0 + h * H + Math.floor(rnd() * 40) * 60e3); Save.tick(); Save.daily();
      if(hi === 0) Save.loginBonus();
      collectAll(); while(Save.claimFree()){} openAll(); nuggets(); openAll(); spend();
      let n = 0; while(gamesLeft > 0 && n < per && playGame(true)){ gamesLeft--; n++; }
      collectAll(); openAll(); spend(); claimStuff(hi === hrs.length - 1);
      if(P.speedUps) speed();
    });
    if(st.r5 == null && owned().some(i => s().chars[i].rank >= 5)) st.r5 = day + 1;
    if(st.sd4 == null && s().stadium.lvl >= 4) st.sd4 = day + 1;
    /* track the first max */
    if(firstMax == null){ const id = owned().find(i => Save.isMax(i)); if(id){ firstMax = { day:day + 1, id, rar:CH[id].rar }; } }
    if(VERBOSE && (day % 10 === 9 || firstMax && firstMax.day === day + 1)){ const ch = s().chars; const top = owned().map(i => ch[i]).sort((a, b) => b.rank - a.rank || b.lvl - a.lvl)[0];
      console.log(`  d${String(day + 1).padStart(3)} prac ${s().prac.total} chars ${owned().length} stad ${s().stadium.lvl} mains ${mainsList().join('/')} top r${top.rank} L${top.lvl} bucks ${Math.floor(s().res.bucks)} snacks ${Math.floor(s().res.snacks)} nug ${s().res.nuggets} gear ${s().gear.join('/')} games ${st.games} (ev ${st.ev}) wins ${st.wins} pw ${Save.teamPower()}`); }
    if(firstMax && day + 1 > firstMax.day + 1) break;
  }
  const ranks5 = owned().filter(i => s().chars[i].rank >= 5).length;
  return { firstMax, r5:st.r5, sd4:st.sd4, usd, practice:s().prac.total, chars:owned().length, stadium:s().stadium.lvl, ranks5, games:st.games, wins:st.wins, ev:st.ev, nug:s().res.nuggets, stars:ALL_RIVALS.reduce((a, r) => a + Save.stars(r.id), 0), seasonDone: SEASON.s2 && Save.owns('s2') ? SEASON.s2.rivals.filter(r => Save.beaten(r.id)).length : 0 };
}

/* ---------- run ---------- */
const median = a => { a = a.slice().sort((x, y) => x - y); return a.length ? a[Math.floor(a.length / 2)] : NaN; };
const mean = a => a.reduce((x, y) => x + y, 0) / (a.length || 1);
const pct = (a, q) => { a = a.slice().sort((x, y) => x - y); return a[Math.min(a.length - 1, Math.floor(a.length * q))]; };
const s2Days = flag('s2', '') === '' ? [null, 7] : [flag('s2') === 'none' ? null : +flag('s2')];
console.log(`win model: sigmoid(${WIN.a.toFixed(3)}*power/10 - ${WIN.b.toFixed(3)}*rating + ${WIN.c.toFixed(2)} + ${WIN.d.toFixed(2)}*(heroes-7))  [${WIN.n || 0} calibration cells]`);
const rows = [];
for(const [key, P] of Object.entries(PERSONAS)){
  if(ONLY && key !== ONLY) continue;
  for(const s2d of (P.buys ? [null] : s2Days)){
    const res = []; for(let sd = 1; sd <= SEEDS; sd++) res.push(simulate(P, sd, P.buys ? null : s2d));
    const days = res.map(r => r.firstMax ? r.firstMax.day : Infinity), fin = days.filter(isFinite);
    const rars = res.filter(r => r.firstMax).map(r => ['C', 'R', 'E', 'L', 'M'][r.firstMax.rar]).join('');
    rows.push({ r5:mean(res.filter(r => r.r5).map(r => r.r5)), sd4:mean(res.filter(r => r.sd4).map(r => r.sd4)), key, label:P.label, s2:P.buys ? 'day 1' : s2d == null ? 'no' : 'day ' + s2d, min:Math.min(...days), p25:pct(days, .25), med:median(days), mean:mean(fin), p75:pct(days, .75), max:Math.max(...days), never:days.length - fin.length, usd:mean(res.map(r => r.usd)), games:mean(res.map(r => r.games)), prac:mean(res.map(r => r.practice)), rars });
    const r = rows[rows.length - 1]; console.log(`${r.label.padEnd(20)} S2 ${r.s2.padEnd(6)} stad4 d${(r.sd4 || 0).toFixed(0).padStart(3)} rank5 d${(r.r5 || 0).toFixed(0).padStart(3)} | first max day: min ${String(r.min).padStart(3)}  p25 ${String(r.p25).padStart(3)}  median ${String(r.med).padStart(3)}  mean ${r.mean.toFixed(0).padStart(3)}  p75 ${String(r.p75).padStart(3)}  max ${String(r.max).padStart(3)}  (practice days ${r.prac.toFixed(0)}, games ${r.games.toFixed(0)}, spend $${r.usd.toFixed(0)}, never ${r.never}) ${r.rars}`);
  }
}
fs.writeFileSync(path.join(__dirname, '../shots/pace_' + flag('out', 'rows') + '.json'), JSON.stringify(rows, null, 1));
