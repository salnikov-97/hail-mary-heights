/* Big renders of rig characters for close inspection. usage: node tools/rigbig.js ids out [expr] */
const { launch } = require('./lib');
(async () => {
  const ids = process.argv[2].split(','), out = process.argv[3] || 'v3/rigbig', expr = process.argv[4];
  const t = await launch({ w:1400, h:520, dpr:1 }); const { ev, page } = t;
  await ev(([ids, expr]) => { const { Rig } = HMH; document.body.innerHTML = ''; document.body.style.cssText = 'background:#efe6d8;margin:0'; Rig.injectCSS();
    document.body.innerHTML = '<div style="display:flex;gap:10px;padding:10px;flex-wrap:wrap">' + ids.map(id => `<div style="width:${Math.floor(1360/Math.min(ids.length,4))}px;max-width:340px;background:#fff8ec;border-radius:12px">${Rig.svg(id, { cls:'st', expr })}</div>`).join('') + '</div>'; }, [ids, expr]);
  await page.waitForTimeout(400); await t.shot(out); await t.close();
})();
