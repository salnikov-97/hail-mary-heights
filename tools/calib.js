/* Win-rate calibration: bot plays real matches at uniform roster levels vs each rival. Output feeds the pacing sim's win model.
   usage: node tools/calib.js [gamesPerCell=6] [levels=1,10,20,30,40,50] [rivals=0-7] */
const { chromium, CHROME } = require('./lib');
const path = require('path'), fs = require('fs');
const G = +process.argv[2] || 6, LV = (process.argv[3] || '1,10,20,30,40,50').split(',').map(Number);
const RV = (process.argv[4] || '0,1,2,3,4,5,6,7').split(',').map(Number);
const SEASON = process.argv[5] || 's1';  // a full roster of every owned season is used, so Team Power is the real thing
(async () => {
  const b = await chromium.launch({ executablePath:CHROME, headless:true });
  const cells = {}; const jobs = [];
  for(const L of LV) for(const r of RV) for(let g = 0; g < G; g++) jobs.push([L, r]);
  async function one([L, ri]){
    const ctx = await b.newContext({ viewport:{ width:390, height:844 } }); const page = await ctx.newPage();
    await page.goto('file://' + (process.env.HTML || path.join(__dirname, '../dist/index.html')) + '?skiptitle=1');
    const r = await page.evaluate(([L, ri, season]) => { HMH.S().tut = 9; document.querySelectorAll('.dialog').forEach(d => d.remove());
      if(season !== 's1' && HMH.Save.ownSeason) HMH.Save.ownSeason(season);
      const S = HMH.S(); for(const c of HMH.CHARS){ if(HMH.Save.owns(c.season) && !S.chars[c.id]) S.chars[c.id] = { lvl:1, rank:1, awk:false, sig:0, copies:0, skin:'default', skins:['default'], last:Date.now(), new:false, vd0:0 }; }
      for(const id in S.chars) Object.assign(S.chars[id], { lvl:L, rank:Math.min(5, Math.ceil(L/10)) }); HMH.Save.autoLineup();
      const rv = (HMH.rivalsOf ? HMH.rivalsOf(season) : HMH.RIVALS)[ri];
      return new Promise(res => HMH.FB.start(HMH.rivalsOf ? rv : ri, o => res({ win:o.win, p:HMH.Save.teamPower(), nH:Object.values(HMH.S().lineup).filter(Boolean).length, me:HMH.FB.G.score[0], op:HMH.FB.G.score[1], rating:(rv||HMH.RIVALS[ri]).rating }), { bot:true, speed:60 })); }, [L, ri, SEASON]);
    await ctx.close(); const k = L + ':' + ri; (cells[k] = cells[k] || { L, ri, p:r.p, rating:r.rating, nH:r.nH, n:0, w:0, diff:0 }); cells[k].n++; cells[k].w += r.win ? 1 : 0; cells[k].diff += r.me - r.op;
  }
  const q = jobs.slice(); const t0 = Date.now(); let done = 0;
  async function w(){ while(q.length){ const j = q.pop(); await one(j); if(++done % 24 === 0) console.error('done', done, '/', jobs.length, Math.round((Date.now()-t0)/1000)+'s'); } }
  await Promise.all([w(),w(),w(),w(),w()]);
  const out = Object.values(cells).sort((a,b) => a.L - b.L || a.ri - b.ri);
  fs.writeFileSync(path.join(__dirname, '../shots/calib_' + SEASON + '.json'), JSON.stringify(out));
  console.log('L   power  rival(rating)  win%  avgMargin'); for(const c of out) console.log(String(c.L).padStart(2), String(c.p).padStart(5), ' r'+c.ri+'('+c.rating+')', String(Math.round(c.w/c.n*100)).padStart(4)+'%', (c.diff/c.n).toFixed(1));
  await b.close();
})();
