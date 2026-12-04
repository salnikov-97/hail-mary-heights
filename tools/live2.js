const { chromium } = require('./lib');
(async () => {
  const url = 'https://salnikov-97.github.io/hail-mary-heights/';
  const b = await chromium.launch({ executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless:true, args:['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport:{ width:390, height:844 }, deviceScaleFactor:2, isMobile:true, hasTouch:true }); const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(url); await p.waitForTimeout(1200);
  await p.tap('#playbtn'); await p.waitForTimeout(800);
  for (let i = 0; i < 3; i++) { await p.tap('.dialog .btn', { force:true }); await p.waitForTimeout(400); }
  await p.tap('.bld[data-id="biff"] .bubble', { force:true }); await p.waitForTimeout(1200);
  const tut = await p.evaluate(() => HMH.S().tut);
  await p.evaluate(() => { HMH.S().tut = 9; HMH.S().tutForce = null; HMH.Save.cheat('myth'); HMH.UI.go('packs'); }); await p.waitForTimeout(300);
  await p.tap('#pkcard-game .btn', { force:true }); await p.waitForTimeout(1500);
  for (let i = 0; i < 12; i++) { await p.touchscreen.tap(195, 360); await p.waitForTimeout(320); }
  await p.waitForTimeout(12000);
  const wo = await p.evaluate(() => document.querySelector('#wotitle') ? document.querySelector('#wotitle').textContent : null);
  for (let k = 0; k < 14 && !(await p.$('#phud .reveal')); k++) await p.waitForTimeout(700);
  await p.waitForTimeout(800);
  const card = await p.evaluate(() => { const r = document.querySelector('#phud .reveal'); return r ? r.textContent.slice(0, 60) : null; });
  await p.tap('#pkok'); await p.waitForTimeout(600);
  await p.evaluate(() => { HMH.UI.go('play'); }); await p.tap('.rv[data-i="0"]'); await p.tap('#kick .btn', { force:true }); await p.waitForTimeout(2800);
  const ph = await p.evaluate(() => HMH.FB.G && HMH.FB.G.phase);
  await p.tap('[data-pc="quick"]'); await p.waitForTimeout(1500);
  console.log(JSON.stringify({ tutAfterCollect: tut, walkoutTitle: wo, cardText: card, matchPhase: ph, live: await p.evaluate(() => HMH.FB.G.phase), errors: errs.length }));
  await b.close();
})();
