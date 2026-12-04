/* Headless bot matches: Season-2 mechanics and all 12 event modes. Fails loudly on any exception / stuck match. */
const { launch } = require('./lib');
(async () => {
  const t = await launch({ q:'&debug=1' });
  const { ev } = t; let bad = 0;
  await ev(() => { const S = HMH.S(); S.tut = 9; S.tutForce = null; document.querySelectorAll('.dialog').forEach(d => d.remove()); HMH.Save.ownSeason('s2');
    for(const c of HMH.CHARS){ S.chars[c.id] = S.chars[c.id] || { lvl:30, rank:3, awk:true, sig:2, copies:1, skin:'default', skins:['default'], last:Date.now(), new:false, vd0:0, _seen:true }; Object.assign(S.chars[c.id], { lvl:30, rank:3, awk:true, sig:2 }); }
    HMH.Save.autoLineup(); S.lineup.RB = 'tilly'; S.lineup.LB = 'nancy'; S.lineup.TE = 'boo'; S.lineup.K = 'count'; S.res.hype = 99999; });
  const run = (rv, opt) => ev(([rvid, opt]) => new Promise(res => { const rv = rvid && HMH.RIVAL_BY_ID[rvid]; const ev = opt.event != null ? HMH.EVENTS[opt.event] : null; const t0 = performance.now();
    const to = setTimeout(() => res({ stuck:true, phase:HMH.FB.G && HMH.FB.G.phase }), 90000);
    HMH.FB.start(rv, o => { clearTimeout(to); const G = HMH.FB.G; res({ win:o.win, ms:Math.round(performance.now() - t0), score:G.score.join('-'), ab:G.stats.ab || {}, turn:G.stats.turn, sacks:G.stats.sacks }); }, { bot:true, speed:60, event:ev }); }), [rv, opt]);
  console.log('--- Season 2 ladder with Tilly / Nancy / Boo / Count in the lineup');
  for(const rv of ['snooze', 'hooten', 'noon']){ const r = await run(rv, {}); console.log(rv, JSON.stringify(r)); if(r.stuck) bad++; }
  console.log('--- the 12 monthly events');
  for(let m = 0; m < 12; m++){ const r = await run(null, { event:m }); console.log(String(m + 1).padStart(2), (await ev(i => HMH.EVENTS[i].id, m)).padEnd(9), JSON.stringify(r)); if(r.stuck) bad++; }
  const st = await ev(() => { const S = HMH.S(); return { prac:S.prac, events:S.events, stats:S.stats }; }); console.log(JSON.stringify(st));
  console.log('errors', t.logs.length, 'stuck', bad); await t.close(); process.exit(t.logs.length || bad ? 1 : 0);
})();
