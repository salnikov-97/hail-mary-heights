const { chromium } = require('./lib');
const path = require('path');
(async () => {
  const url = process.argv[2] || 'https://salnikov-97.github.io/hail-mary-heights/';
  const b = await chromium.launch({ executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless:true, args:['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport:{ width:390, height:844 }, deviceScaleFactor:2, isMobile:true, hasTouch:true }); const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  const res = await p.goto(url, { waitUntil:'load' }); console.log('status', res.status(), 'title', await p.title());
  await p.waitForTimeout(1500); await p.screenshot({ path: path.join(__dirname, '../shots/final/live_title.png') });
  await p.tap('#playbtn'); await p.waitForTimeout(900);
  const state = await p.evaluate(() => ({ hmh: typeof HMH, tut: HMH.S().tut, chars: Object.keys(HMH.S().chars).length, dialog: !!document.querySelector('.dialog') }));
  console.log(JSON.stringify(state)); await p.screenshot({ path: path.join(__dirname, '../shots/final/live_intro.png') });
  console.log('errors', errs.length, errs.slice(0, 3));
  await b.close();
})();
