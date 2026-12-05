/* Verifies the PUBLIC github.io build serves v3 (and everything v2 had): save v3, the hand-drawn rig cast, the movable town, town events,
   the cinematic story, Momentum football, the new Nugget; seasons, the live event, the night shift; and no console errors. */
const { chromium, CHROME } = require('./lib'); const path = require('path');
(async () => {
  const url = process.argv[2] || 'https://salnikov-97.github.io/hail-mary-heights/';
  const b = await chromium.launch({ executablePath:CHROME, headless:true, args:['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport:{ width:390, height:844 }, deviceScaleFactor:2, isMobile:true, hasTouch:true }); const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if(m.type() === 'error') errs.push(m.text()); });
  const res = await p.goto(url + '?skiptitle=1', { waitUntil:'load' }); await p.waitForTimeout(1200);
  const r = await p.evaluate(() => { const S = HMH.S(); S.tut = 9; S.tutForce = null; document.querySelectorAll('.dialog').forEach(d => d.remove()); HMH.UI.renderTown();
    return { v:S.v, seasons:HMH.SEASONS.map(s => s.id + ':' + (s.released ? 'live' : 'soon') + ':$' + s.usd), event:HMH.Save.evCur().n, today:new Date().toDateString(), chars:HMH.CHARS.length, s2cast:HMH.SEASON.s2.cast.join(), eventsInYear:HMH.EVENTS.length, gate:HMH.ECON.mastery.rank.join('/'),
      rigCast:Object.keys(HMH.Rig.DEF).length, townObjs:document.querySelectorAll('#tobjs .tobj').length, walkers:document.querySelectorAll('#tobjs .wk').length, cinema:typeof HMH.Cinema.play, nuggetLaces:/rotate\(-18 34 33\)/.test(HMH.Art.IC.nuggets), townEvents:typeof HMH.Save.tevStart }; });
  console.log('status', res.status(), JSON.stringify(r));
  await p.waitForTimeout(1200); require('fs').mkdirSync(path.join(__dirname, '../shots/v3'), { recursive:true }); await p.screenshot({ path:path.join(__dirname, '../shots/v3/live_town.png') });
  await p.evaluate(() => { HMH.UI.go('play'); HMH.UI3.setTab('ev'); }); await p.waitForTimeout(400); await p.screenshot({ path:path.join(__dirname, '../shots/v3/live_event.png') });
  await p.evaluate(() => { HMH.UI.closeAll(); HMH.UI3.playChapter('s1', -1); }); await p.waitForTimeout(2500); for(let i = 0; i < 5; i++){ await p.mouse.click(195, 500); await p.waitForTimeout(700); } await p.screenshot({ path:path.join(__dirname, '../shots/v3/live_story.png') });
  await p.evaluate(() => { const b = document.querySelector('.cn-skip'); b && b.click(); }); await p.waitForTimeout(900);
  await p.evaluate(() => { HMH.UI.closeAll(); HMH.UI2.startMatch(HMH.RIVALS[0]); }); await p.waitForTimeout(4800); await p.screenshot({ path:path.join(__dirname, '../shots/v3/live_match.png') });
  console.log('console errors', errs.length, errs.slice(0, 3)); await b.close();
})();
