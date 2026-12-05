/* "Break it": a monkey taps random controls (every [data-a], random canvas touches inside matches, random time-travel) for N seconds and fails on any exception. */
const { launch } = require('./lib');
const SECS = +process.argv[2] || 120, seed = +process.argv[3] || 1;
(async () => {
  const t = await launch({ q:'&debug=1' }); const { ev, page, wait } = t;
  let s = seed * 9301 % 233280; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  await ev(() => { const S = HMH.S(); S.tut = 9; S.tutForce = null; document.querySelectorAll('.dialog').forEach(d => d.remove()); HMH.Save.cheat('res'); HMH.Save.cheat('nug'); HMH.Save.cheat('packs'); HMH.UI.renderTown(); });
  if(process.argv[4] === 's2') await ev(() => { const S = HMH.S(); HMH.Save.ownSeason('s2'); for(const c of HMH.CHARS){ if(!S.chars[c.id]) S.chars[c.id] = { lvl:25, rank:3, awk:false, sig:1, copies:3, skin:'default', skins:['default'], last:Date.now() - 3600e3, new:false, vd0:0, _seen:true }; } S.stadium.lvl = 4; HMH.Save.placeWaiting(); HMH.Save.autoLineup(); HMH.UI.renderTown(); HMH.UI.updateHUD(); });
  const AVOID = new Set(['reset', 'fbforfeit', 'close']); let acts = 0; const t0 = Date.now(), seen = {};
  while(Date.now() - t0 < SECS * 1000){
    acts++;
    const inMatch = await ev(() => document.querySelector('#match').classList.contains('on')), inPack = await ev(() => document.querySelector('#packscene').classList.contains('on'));
    if(inPack){ await page.touchscreen.tap(195, 360).catch(() => {}); await wait(200); if(rnd() < .15) await ev(() => { const b = document.querySelector('#pkok, #pkskip'); b && b.click(); }); continue; }
    if(inMatch){ const k = rnd();
      if(k < .35) await ev(() => { const el = document.querySelector('[data-pc],[data-dc],[data-ab],.rule,[data-bag]'); const all = [...document.querySelectorAll('[data-pc],[data-dc],[data-ab],.rule,[data-bag]')]; if(all.length) all[Math.floor(Math.random()*all.length)].click(); });
      else if(k < .85) await page.touchscreen.tap(30 + rnd() * 330, 150 + rnd() * 500).catch(() => {});
      else await ev(() => { const b = document.querySelector('#mdone'); b && b.click(); });
      if(rnd() < .02) await ev(() => { HMH.FB.G && (HMH.FB.G.timers = [], HMH.FB.dbg.endMatch(true)); });
      await wait(120 + rnd() * 250); continue; }
    if(await ev(() => !!document.getElementById('cine'))){ if(rnd() < .15) await ev(() => { const b = document.querySelector('.cn-skip'); b && b.click(); }); else await page.touchscreen.tap(60 + rnd()*270, 300 + rnd()*300).catch(() => {}); await wait(150 + rnd()*400); continue; }
    if(rnd() < .03) await ev(k => { HMH.Save.tevStart(['storm','raid','festival'][k], { force:true }); HMH.UI.renderTown(); }, Math.floor(rnd()*3)).catch(() => {});
    if(rnd() < .02) await ev(() => HMH.Town.setEdit(!HMH.Town.edit)).catch(() => {});
    const r = await ev(([x, y]) => {
      const els = [...document.querySelectorAll('.screen.on [data-a], #modals [data-a], #hud [data-a], #nav [data-a], #kick [data-a], #town [data-tact]')].filter(e => e.dataset.tact !== 'reset').filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; });
      if(!els.length) return null; const PRI = ['confirmbuy','packopen','kick','evkick','stab','seasonpage','chapter','storynext','story','evclaim','claim','login','rankup','levelup','awaken','sig','speed','buyreal','nav','buynug','packbuy','storeskin','rival','themetoggle','calendar','prevmonth','startlineup','autolineup','char','slot','setslot','missions','settings','toggle','odds','goteam','stadiumup','stadium','bld','bubble','jobs','skin','cheat','seasongo','goevent'];
      const pri = els.filter(e => PRI.includes(e.dataset.a)); const pool = pri.length && Math.random() < .85 ? pri : els; const pick = pool[Math.floor(Math.random() * pool.length)]; const a = pick.dataset.a || ('t-' + pick.dataset.tact); if(['reset','fbforfeit'].includes(a)) return a + '(skipped)';
      if(a === 'cheat' && pick.dataset.id === 'realtime') return 'skip'; pick.click(); return a + ':' + (pick.dataset.id || ''); }, [rnd(), rnd()]);
    if(r) seen[r.split(':')[0]] = (seen[r.split(':')[0]] || 0) + 1;
    if(rnd() < .08) await ev(() => HMH.UI.closeAll());
    if(rnd() < .04){ const m = Math.floor(rnd() * 12); await ev(m => { HMH.Save.previewMonth(m); HMH.UI.renderTown(); }, m).catch(() => {}); }
    await wait(60 + rnd() * 120);
  }
  const st = await ev(() => { const S = HMH.S(); return { owned:Object.keys(S.seasons.owned).join(), chars:Object.keys(S.chars).length, prac:S.prac.total, games:S.stats.games, packs:S.stats.packs }; });
  console.log('monkey seed', seed, ':', acts, 'actions over', SECS, 's;', JSON.stringify(st), '; distinct actions', Object.keys(seen).length, '; console errors', t.logs.length); t.logs.slice(0, 5).forEach(l => console.log('  ', l));
  await t.close(); process.exit(t.logs.length ? 1 : 0);
})();
