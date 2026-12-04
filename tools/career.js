const { launch } = require('./lib');
const DAYS = +process.argv[2] || 10, GAMES_PER_CHECKIN = +process.argv[3] || 3;
(async () => {
  const t = await launch({}); const page = t.page; page.on('console', m => { if(m.text().startsWith('[career]')) console.log(m.text()); });
  page.setDefaultTimeout(0);
  await t.ev(() => { HMH.S().tut = 9; document.querySelectorAll('.dialog').forEach(d => d.remove()); });
  const rows = await page.evaluate(async ([DAYS, GPC]) => {
    const { Save, FB, CH, CHARS, ECON, RIVALS, PACKS, MISSIONS } = HMH; const S = () => HMH.S(); const rows = []; const notes = [];
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const play = ri => new Promise(res => FB.start(ri, o => res(o), { bot:true, speed:60 }));
    function spend(){
      let n = 0, guard = 0;
      while(guard++ < 400){
        let did = false; const ids = Object.keys(S().chars);
        // stadium
        if(Save.crewsFree() > 0 && S().stadium.lvl < 5 && Save.canAfford(Save.stadiumCost()) && Save.maxRank() <= Math.max(...ids.map(i => S().chars[i].rank))) { if(Save.startJob('stadium') === 'ok') did = true; }
        for(const id of ids.sort((a,b) => Save.charPower(a) - Save.charPower(b))){
          const c = S().chars[id];
          if(c.lvl < Save.levelCap(id) && Save.levelUp(id)){ did = true; continue; }
          if(c.lvl >= Save.levelCap(id) && c.rank < Save.maxRank() && Save.crewsFree() > 0 && !Save.jobOf(id) && Save.startJob('rank', id) === 'ok'){ did = true; continue; }
          if(!c.awk && c.rank >= 2 && c.copies >= 1 && Save.crewsFree() > 0 && !Save.jobOf(id) && Save.startJob('awaken', id) === 'ok'){ did = true; continue; }
          if(c.copies >= ECON.sigCopies[Math.min(4, c.sig)] && c.sig < 5 && (c.awk || c.copies > 3) && Save.addSig(id)){ did = true; continue; }
        }
        for(let tier = 0; tier < 4; tier++){ if(S().gear[tier] >= 18 && Save.craft(tier)) did = true; }
        if(!did) break; n++;
      }
      return n;
    }
    function openAll(){ let n = 0; for(const type of ['prime','game','bench']){ while(S().packs.inv[type] > 0){ const r = Save.openPack(type); if(r) n++; else break; } } return n; }
    let totalGames = 0, totalWins = 0;
    for(let day = 1; day <= DAYS; day++){
      const dr = { day, packs:0, games:0, wins:0, upgrades:0 };
      Save.daily(); S().daily.login = false; Save.loginBonus(); for(const m of MISSIONS){ S().daily.prog[m.id] = m.n; Save.claimMission(m); }
      for(let ci = 0; ci < 3; ci++){
        S().off += 8*3600*1000; Save.tick();
        for(const id in S().chars) Save.collect(id);
        while(Save.claimFree()){} 
        while(S().res.nuggets >= 250){ if(Save.buyPack('prime')) {} else break; }
        dr.packs += openAll(); Save.autoLineup();
        dr.upgrades += spend();
        for(let g = 0; g < GPC; g++){
          // pick the hardest unlocked rival that is not "brutal"
          const tp = Save.teamPower(); let pick = 0;
          for(let i = 0; i < RIVALS.length; i++){ if(Save.unlocked(i) && tp/(RIVALS[i].rating*10) > 0.82) pick = i; }
          const hc = HMH.hypeCost(pick); if(S().res.hype < hc) break; Save.pay({ hype:hc });
          console.log('[career] day', day, 'ci', ci, 'game', g, 'vs', pick, 'power', tp, 'hype', Math.floor(S().res.hype)); const t0 = performance.now(); const o = await play(pick); console.log('[career]   done', o.win ? 'W' : 'L', Math.round(performance.now() - t0) + 'ms'); dr.games++; totalGames++; if(o.win){ dr.wins++; totalWins++; }
        }
        Save.autoLineup(); dr.upgrades += spend();
      }
      const s = S(), owned = Object.keys(s.chars).length;
      const stars = RIVALS.reduce((a, r) => a + Save.stars(r.id), 0);
      rows.push(`day ${String(day).padStart(2)}: power ${Save.teamPower()} | chars ${owned}/12 | stadium ${s.stadium.lvl} | ranks ${Object.values(s.chars).map(c => c.rank).join('')} | maxLvl ${Math.max(...Object.values(s.chars).map(c => c.lvl))} | rival ${RIVALS.filter((r,i) => Save.unlocked(i)).length}/8 stars ${stars}/24 | W-L ${dr.wins}-${dr.games-dr.wins} | packs ${dr.packs} | upg ${dr.upgrades} | bucks ${Math.floor(s.res.bucks)} snacks ${Math.floor(s.res.snacks)} hype ${Math.floor(s.res.hype)} nug ${s.res.nuggets} gear ${s.gear.join('/')}`);
    }
    return { rows, totalGames, totalWins, mythic: !!S().chars.mayor, legends: ['wanda','doc'].filter(i => S().chars[i]) };
  }, [DAYS, GAMES_PER_CHECKIN]);
  rows.rows.forEach(r => console.log(r));
  console.log('total games', rows.totalGames, 'wins', rows.totalWins, 'legends', rows.legends, 'mythic', rows.mythic);
  console.log('errors', t.logs.length, t.logs.slice(0, 5));
  await t.close();
})();
