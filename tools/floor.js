/* The 45-day floor, attacked. Gives a save INFINITE resources, gear, copies and Nuggets, buys every speed-up, plays 40 Game Days a day,
   and tries every legal action every 3 hours. Then reports the first day any character is fully maxed. It must never be before day 46. */
const fs = require('fs'), vm = require('vm'), path = require('path');
const SRC = f => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8').replace(/^'use strict';?/m, '');
const CODE = ['data.js', 'seasons.js'].concat(fs.readdirSync(path.join(__dirname, '../src/seasons')).sort().map(f => 'seasons/' + f), ['events.js', 'state.js']).map(SRC).join('\n');
const START = Date.UTC(2026, 11, 1, 6, 0, 0), H = 3600e3, DAY = 24 * H;
function run(label, opt){
  const ctx = vm.createContext({ console, setTimeout: () => 0, clearTimeout(){}, localStorage: { getItem: () => null, setItem(){}, removeItem(){} }, __T0: START });
  const W = vm.runInContext(`let __T = __T0; class FDate extends Date { constructor(...a){ if(a.length) super(...a); else super(__T); } static now(){ return __T; } } globalThis.Date = FDate;` + CODE + `\n;({ Save, ECON, CHARS, SEASONS, ALL_RIVALS, setT:t => { __T = t; } })`, ctx);
  const { Save, ECON, CHARS, ALL_RIVALS, setT } = W; Save.load(); const S = () => Save.s; S().tut = 9; if(opt.s2) Save.ownSeason('s2');
  let first = null, maxVdOverPrac = 0, rank5Day = null;
  for(let day = 0; day < 70 && !first; day++){
    for(const hr of opt.hours){
      setT(START + day * DAY + hr * H); Save.tick(); Save.daily();
      /* unlimited everything */
      for(const k of ['bucks', 'snacks', 'hype']) S().res[k] = Save.cap(k); S().res.nuggets = 1e9; S().gear = S().gear.map(() => 9999);
      for(const c of CHARS) if(Save.owns(c.season) && !S().chars[c.id]){ S().chars[c.id] = { lvl:1, rank:1, awk:false, sig:0, copies:0, skin:'default', skins:['default'], last:Date.now(), new:false, vd0: S().prac.total - Math.floor(S().prac.total * ECON.mastery.catchup) }; }
      for(const id of Object.keys(S().chars)) S().chars[id].copies = 99;
      S().crewBonus = 9; Save.placeWaiting();
      for(let guard = 0; guard < 40; guard++){
        let did = false;
        if(S().stadium.lvl < 5 && Save.startJob('stadium') === 'ok') did = true;
        for(const id of Object.keys(S().chars)){ const c = S().chars[id];
          while(c.lvl < Save.levelCap(id) && Save.levelUp(id)) did = true;
          if(Save.startJob('rank', id) === 'ok') did = true; if(Save.startJob('awaken', id) === 'ok') did = true; while(Save.addSig(id)) did = true; }
        for(const j of S().jobs.slice()){ if(Save.speedUp(j)) did = true; }
        if(!did) break;
      }
      for(const id of Object.keys(S().chars)){ if(Save.vd(id) > S().prac.total) maxVdOverPrac = Math.max(maxVdOverPrac, Save.vd(id) - S().prac.total); if(rank5Day == null && S().chars[id].rank >= 5) rank5Day = day + 1; }
    }
    /* the day's games (a Practice Day is stamped by the first finished game; the rest change nothing) */
    setT(START + day * DAY + 20 * H);
    for(let g = 0; g < opt.games; g++) Save.matchDone(ALL_RIVALS[g % ALL_RIVALS.length], { me:30, opp:0, td:4 });
    if(!first){ const id = Object.keys(S().chars).find(i => Save.isMax(i)); if(id) first = day + 1; }
  }
  console.log(`${label.padEnd(66)} first Rank 5: day ${String(rank5Day).padStart(2)} · first fully maxed: day ${String(first).padStart(2)} · Practice Days ${S().prac.total} · VD ever above Practice Days: ${maxVdOverPrac}`);
  return { first, maxVdOverPrac };
}
const R = [
  run('unlimited resources, 40 Game Days/day, 8 sessions/day, Season 2', { hours:[0, 3, 6, 9, 12, 15, 18, 21], games:40, s2:true }),
  run('unlimited resources, 1 Game Day/day, 1 session/day', { hours:[12], games:1, s2:false }),
  run('unlimited resources, 200 Game Days/day', { hours:[0, 12], games:200, s2:true }),
];
const bad = R.filter(r => !(r.first >= 46) || r.maxVdOverPrac > 0);
console.log(bad.length ? 'FLOOR BROKEN' : 'FLOOR HOLDS: even with infinite resources nothing is fully maxed before day 46'); process.exit(bad.length ? 1 : 0);
