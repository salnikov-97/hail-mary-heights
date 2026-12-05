/* v3 town check: full roster town, edit-mode drag, storm/raid/festival. usage: node tools/town3.js [out] */
const { launch } = require('./lib');
(async () => {
  const out = process.argv[2] || 'v3/town'; const t = await launch({ q:'&debug=1' }); const { ev, wait, page } = t; const shot = n => t.shot(out + '_' + n);
  await ev(() => { const S = HMH.S(); S.tut = 9; S.tutForce = null; document.querySelectorAll('.dialog').forEach(d => d.remove()); S.stadium.lvl = 4;
    for(const c of HMH.CHARS){ if(c.season !== 's1') continue; S.chars[c.id] = S.chars[c.id] || { lvl:12, rank:2 + (c.rar > 2 ? 1 : 0), awk:false, sig:0, copies:2, skin:'default', skins:['default'], last:Date.now() - 6*3600e3, new:false, vd0:0, _seen:true }; }
    HMH.Save.placeWaiting(); HMH.Save.autoLineup(); HMH.UI.go('town'); HMH.UI.renderTown(); HMH.UI.updateHUD(); });
  await wait(2500); await shot('top');
  await ev(() => { document.getElementById('mapw').scrollTop = 420; }); await wait(1500); await shot('mid');
  await ev(() => { document.getElementById('mapw').scrollTop = 99999; }); await wait(800); await shot('bottom');
  /* edit mode: drag the Bakery */
  await ev(() => { document.getElementById('mapw').scrollTop = 200; HMH.Town.setEdit(true); }); await wait(500);
  const b = await page.$('.tobj[data-key="gerald"]'); const bb = b && await b.boundingBox();
  if(bb){ await page.mouse.move(bb.x + bb.width/2, bb.y + bb.height/2); await page.mouse.down(); for(let i = 1; i <= 10; i++){ await page.mouse.move(bb.x + bb.width/2 + i*9, bb.y + bb.height/2 - i*12); await wait(30); } await wait(200); await shot('edit_drag'); await page.mouse.up(); await wait(500); await shot('edit_after'); }
  const pos = await ev(() => JSON.stringify(HMH.S().town.pos.gerald)); console.log('gerald pos', pos);
  await ev(() => { HMH.Town.setEdit(false); HMH.Save.tevStart('storm', { force:true }); HMH.UI.renderTown(); document.getElementById('mapw').scrollTop = 200; }); await wait(1600); await shot('storm');
  await ev(() => { HMH.Save.tevEnd(); HMH.Save.tevStart('raid', { force:true, rv:'tooting' }); HMH.UI.renderTown(); document.getElementById('mapw').scrollTop = 0; }); await wait(1600); await shot('raid');
  await ev(() => { HMH.Save.tevEnd(); HMH.S().tev.cur = null; HMH.Save.tevStart('festival', { force:true }); HMH.UI.renderTown(); document.getElementById('mapw').scrollTop = 0; }); await wait(3000); await shot('festival');
  console.log('console errors', t.logs.length); await t.close();
})();
