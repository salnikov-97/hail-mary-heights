/* v3 screenshot tour: town, NPCs, Nugget, story scene, match. Usage: HTML=path node tools/v3_shots.js <outdir> */
const { launch } = require('./lib');
const out = process.argv[2] || 'v3/after';
(async () => {
  const t = await launch({ q:'&debug=1' }); const { ev, wait, page } = t; const shot = n => t.shot(out + '/' + n);
  await ev(() => { const S = HMH.S(); S.tut = 9; S.tutForce = null; document.querySelectorAll('.dialog').forEach(d => d.remove());
    for(const c of HMH.CHARS){ if(c.season !== 's1') continue; S.chars[c.id] = S.chars[c.id] || { lvl:12, rank:2, awk:false, sig:0, copies:2, skin:'default', skins:['default'], last:Date.now() - 6*3600e3, new:false, vd0:0, _seen:true }; }
    S.stadium.lvl = 4; HMH.Save.placeWaiting && HMH.Save.placeWaiting(); HMH.Save.autoLineup(); HMH.UI.go('town'); HMH.UI.renderTown(); HMH.UI.updateHUD(); });
  await wait(1200); await shot('town_top');
  await ev(() => { const m = document.getElementById('mapw'); if(m) m.scrollTop = 700; }); await wait(900); await shot('town_mid');
  for(const id of ['terry','gus','dottie','mayor','biff']){ await ev(i => { HMH.UI.closeAll(); HMH.UI.openChar(i); }, id); await wait(700); await shot('char_' + id); }
  await ev(() => { HMH.UI.closeAll(); HMH.UI.go('team'); }); await wait(600); await shot('team');
  await ev(() => { HMH.UI.closeAll(); HMH.UI.go('store'); }); await wait(600); await ev(() => { const n = [...document.querySelectorAll('#store-p h3')].find(h => h.textContent.trim().startsWith('Nuggets')); if(n) n.scrollIntoView(); }); await wait(400); await shot('store_nuggets');
  await ev(() => { HMH.UI.closeAll(); HMH.UI.go('packs'); }); await wait(600); await shot('packs');
  await ev(() => { HMH.UI.closeAll(); HMH.UI.go('play'); HMH.UI3.openStory('s1'); }); await wait(500);
  if(await ev(() => !!HMH.Cinema)){ await ev(() => { HMH.S().league.cheddar = HMH.S().league.cheddar || { stars:1, wins:1, best:14 }; HMH.UI3.playChapter('s1', 1); }); await wait(1500); for(let i = 0; i < 9; i++){ await page.mouse.click(195, 500); await wait(650); } await wait(900); await shot('story_scene'); for(let i = 0; i < 9; i++){ await page.mouse.click(195, 500); await wait(650); } await wait(700); await shot('story_scene2'); await ev(() => document.querySelector('.cn-skip') && document.querySelector('.cn-skip').click()); await wait(800); }
  else { await ev(() => { HMH.UI3.playChapter('s1', -1); }); await wait(1600); await shot('story_scene'); await ev(() => { HMH.UI3.playChapter('s1', 2); }); await wait(1600); await shot('story_scene2'); }
  await ev(() => { HMH.UI.closeAll(); HMH.S().res.hype = 9999; HMH.UI2.startMatch(HMH.RIVAL_BY_ID.tooting); }); await wait(1500); await shot('match_scout'); await wait(3200); await shot('match_precall');
  await page.tap('[data-pc="quick"]', { force:true }).catch(() => {}); await page.tap('[data-pc]', { force:true }).catch(() => {}); await wait(1300); await shot('match_live');
  await ev(() => { const G = HMH.FB.G; G.timers = []; G.poss = 1; G.los = 60; HMH.FB.dbg.setDown(1, 10); G.down = 1; G.phase = 'precall'; HMH.FB.dbg.precall(); }); await wait(700); await shot('match_defense');
  console.log('console errors', t.logs.length); await t.close();
})();
