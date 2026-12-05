/* v3: a Legendary walkout + reveal card, and the title screen, with the redrawn cast. usage: node tools/pack3.js [out] */
const { launch } = require('./lib');
(async () => {
  const out = process.argv[2] || 'v3/pack'; const t = await launch({ q:'&debug=1' }); const { ev, wait, page } = t;
  await ev(() => { const S = HMH.S(); S.tut = 9; S.tutForce = null; document.querySelectorAll('.dialog').forEach(d => d.remove()); HMH.Save.cheat('leg'); HMH.UI.go('packs'); });
  await wait(500); await ev(() => { HMH.UI2.openPack('game'); }); await wait(1600);
  for(let i = 0; i < 12; i++){ await page.touchscreen.tap(195, 360); await wait(300); if(i === 6) await t.shot(out + '_tap'); }
  await wait(2600); await t.shot(out + '_walkout'); for(let k = 0; k < 16 && !(await ev(() => !!document.querySelector('#phud .reveal'))); k++) await wait(700); await wait(900); await t.shot(out + '_card');
  await t.close();
  const t2 = await launch({ title:true }); await t2.wait(2500); await t2.shot(out + '_title'); console.log('errors', t.logs.length + t2.logs.length); await t2.close();
})();
