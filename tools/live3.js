/* Verifies the PUBLIC github.io build serves v2: seasons, the live December event, the night shift, no console errors. */
const { chromium, CHROME } = require('./lib'); const path = require('path');
(async () => {
  const url = process.argv[2] || 'https://salnikov-97.github.io/hail-mary-heights/';
  const b = await chromium.launch({ executablePath:CHROME, headless:true, args:['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport:{ width:390, height:844 }, deviceScaleFactor:2, isMobile:true, hasTouch:true }); const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if(m.type() === 'error') errs.push(m.text()); });
  const res = await p.goto(url + '?skiptitle=1', { waitUntil:'load' }); await p.waitForTimeout(1200);
  const r = await p.evaluate(() => { const S = HMH.S(); S.tut = 9; S.tutForce = null; document.querySelectorAll('.dialog').forEach(d => d.remove()); HMH.UI.renderTown();
    return { v:S.v, seasons:HMH.SEASONS.map(s => s.id + ':' + (s.released ? 'live' : 'soon') + ':$' + s.usd), event:HMH.Save.evCur().n, today:new Date().toDateString(), chars:HMH.CHARS.length, s2cast:HMH.SEASON.s2.cast.join(), eventsInYear:HMH.EVENTS.length, gate:HMH.ECON.mastery.rank.join('/') }; });
  console.log('status', res.status(), JSON.stringify(r));
  await p.waitForTimeout(500); await p.screenshot({ path:path.join(__dirname, '../shots/v2/live_town.png') });
  await p.evaluate(() => { HMH.UI.go('play'); HMH.UI3.setTab('ev'); }); await p.waitForTimeout(400); await p.screenshot({ path:path.join(__dirname, '../shots/v2/live_event.png') });
  await p.evaluate(() => { HMH.UI.closeAll(); HMH.UI3.openSeasonPage('s2'); }); await p.waitForTimeout(500); await p.screenshot({ path:path.join(__dirname, '../shots/v2/live_season2.png') });
  console.log('console errors', errs.length, errs.slice(0, 3)); await b.close();
})();
