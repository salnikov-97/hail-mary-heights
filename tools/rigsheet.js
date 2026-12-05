/* Character model sheet: every Rig character in several expressions/poses + town-size and head crops. usage: node tools/rigsheet.js [ids,comma] [out] */
const { launch } = require('./lib');
(async () => {
  const ids = process.argv[2] && process.argv[2] !== 'all' ? process.argv[2].split(',') : null, out = process.argv[3] || 'v3/rigsheet';
  const t = await launch({ w:1400, h:900, dpr:1 }); const { ev, page } = t;
  const list = await ev(ids => { const { Rig, Art } = HMH; const L = ids || Object.keys(Rig.DEF); document.body.innerHTML = ''; document.body.style.cssText = 'background:#efe6d8;overflow:auto;margin:0';
    Rig.injectCSS(); const ex = ['neutral','happy','shout','worried','smug','angry','shock','sad'];
    let h = '<div style="display:flex;flex-direction:column;gap:6px;padding:8px;font:12px Fredoka">';
    for(const id of L){ h += `<div style="display:flex;gap:4px;align-items:flex-end;background:#fff8ec;border-radius:10px;padding:4px"><b style="width:60px">${id}</b>`;
      h += `<div style="width:150px">${Rig.svg(id, { cls:'idle' })}</div>`;
      for(const e of ex) h += `<div style="width:92px;text-align:center">${Rig.svg(id, { expr:e, cls:'st' })}<div>${e}</div></div>`;
      for(const p of ['wave','cheer','point']) h += `<div style="width:92px;text-align:center">${Rig.svg(id, { pose:p, cls:'st' })}<div>${p}</div></div>`;
      h += `<div style="width:92px;text-align:center">${Rig.svg(id, { cls:'act' })}<div>act</div></div>`;
      h += `<div style="width:40px">${Rig.svg(id, { cls:'walk' })}</div>`;
      h += `<img src="${Art.head(id)}" style="width:56px;height:56px;border-radius:50%;background:#7ab8ff;border:3px solid #2a1a33"><img src="${Art.head(id)}" style="width:26px;height:26px;border-radius:50%;background:#7ab8ff;border:2px solid #2a1a33"></div>`; }
    document.body.innerHTML = h + '</div>'; return L; }, ids);
  await page.waitForTimeout(700);
  const n = list.length; await page.setViewportSize({ width:1400, height:Math.min(4000, 40 + n*250) }); await page.waitForTimeout(300);
  await t.shot(out); console.log('chars', list.join(','), 'errors', t.logs.length); await t.close();
})();
