/* v3 football check: bot matches vs every S1 + S2 rival at a mid roster, reports scores, ability use, momentum, plays called. */
const { launch } = require('./lib');
(async () => {
  const L = +process.argv[2] || 30, only = process.argv[3];
  const t = await launch({ q:'&debug=1' }); const { ev } = t; let bad = 0;
  await ev(L => { const S = HMH.S(); S.tut = 9; S.tutForce = null; document.querySelectorAll('.dialog').forEach(d => d.remove()); HMH.Save.ownSeason('s2');
    for(const c of HMH.CHARS){ S.chars[c.id] = S.chars[c.id] || { lvl:L, rank:3, awk:true, sig:2, copies:1, skin:'default', skins:['default'], last:Date.now(), new:false, vd0:0, _seen:true }; Object.assign(S.chars[c.id], { lvl:L, rank:Math.ceil(L/10), awk:true, sig:2 }); }
    HMH.Save.autoLineup(); S.res.hype = 99999; }, L);
  const ids = only ? only.split(',') : (await ev(() => HMH.ALL_RIVALS.map(r => r.id)));
  for(const id of ids){
    const r = await ev(id => new Promise(res => { const t0 = performance.now(); const to = setTimeout(() => res({ stuck:true, phase:HMH.FB.G && HMH.FB.G.phase }), 90000);
      HMH.FB.start(HMH.RIVAL_BY_ID[id], o => { clearTimeout(to); const G = HMH.FB.G, lg = G.stats.log || []; const kinds = {}; lg.filter(x => x.off === 0).forEach(x => kinds[x.kind] = (kinds[x.kind] || 0) + 1);
        res({ win:o.win, score:G.score.join('-'), ab:G.stats.ab || {}, mo:G.mo, turn:G.stats.turn, sacks:G.stats.sacks, plays:lg.length, kinds, fat:Object.fromEntries(Object.entries(G.fat).map(([k, v]) => [k, Math.round(v)])) }); }, { bot:true, speed:60 }); }), id);
    console.log(id.padEnd(10), JSON.stringify(r)); if(r.stuck) bad++;
  }
  console.log('errors', t.logs.length, 'stuck', bad); await t.close(); process.exit(t.logs.length || bad ? 1 : 0);
})();
