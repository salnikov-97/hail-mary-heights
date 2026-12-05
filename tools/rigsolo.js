/* Isolated art harness: builds a tiny page from data.js + art.js + rig.js + src/chars/*.js + scenes.js only (no game code),
   so art can be checked while the rest of the game is being edited.
   usage: node tools/rigsolo.js sheet  <ids|all> <out>          model sheet: expressions, poses, act, walk, head crops
          node tools/rigsolo.js big    <ids> <out> [expr] [pose] [cls]   large renders (cls: st|idle|act|walk)
          node tools/rigsolo.js scene  <sceneIds|all> <out>       story backgrounds at phone size (400x700) with two actors
   output: shots/<out>.png */
const fs = require('fs'), path = require('path'); const { chromium, CHROME } = require('./lib');
const root = path.join(__dirname, '..'), src = f => fs.readFileSync(path.join(root, 'src', f), 'utf8').replace(/^'use strict';?/m, '');
const charFiles = fs.readdirSync(path.join(root, 'src/chars')).filter(f => /\.js$/.test(f)).sort().map(f => 'chars/' + f);
const files = ['data.js', 'art.js', 'rig.js'].concat(charFiles, fs.existsSync(path.join(root, 'src/scenes.js')) ? ['scenes.js'] : []);
const font = (file, fam) => fs.existsSync(path.join(root, 'assets/fonts', file)) ? `@font-face{font-family:'${fam}';src:url(data:font/woff2;base64,${fs.readFileSync(path.join(root, 'assets/fonts', file)).toString('base64')}) format('woff2')}` : '';
const rigCss = (fs.readFileSync(path.join(root, 'src/style.css'), 'utf8').split('/* ===== v3: THE RIG')[1] || '').replace(/^[^\n]*\n/, '');
const html = `<!doctype html><html><head><meta charset="utf-8"><style>${font('Fredoka.woff2','Fredoka')}${font('LilitaOne.woff2','Lilita One')}${font('Bangers.woff2','Bangers')}body{margin:0;background:#efe6d8;font:12px Fredoka}${rigCss}</style></head><body><script>
window.onerror = (m, s, l) => { document.title = 'ERR ' + m + ' @' + l; };
${files.map(f => '/* ' + f + ' */\n' + src(f)).join('\n')}
window.ART = { Rig, Art, Scenes: typeof Scenes !== 'undefined' ? Scenes : null };
</script></body></html>`;
const tmp = path.join(require('os').tmpdir(), 'rigsolo_' + process.pid + '.html'); fs.writeFileSync(tmp, html);
(async () => {
  const [mode, idsArg, out, a4, a5, a6] = process.argv.slice(2);
  const b = await chromium.launch({ executablePath:CHROME, headless:true }); const p = await (await b.newContext({ viewport:{ width:1400, height:900 }, deviceScaleFactor:1 })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if(m.type() === 'error') errs.push(m.text()); });
  await p.goto('file://' + tmp); const t = await p.title(); if(t.startsWith('ERR')) { console.log(t); }
  const W = await p.evaluate(([mode, idsArg, a4, a5, a6]) => {
    const { Rig, Art, Scenes } = window.ART; Rig.injectCSS();
    if(mode === 'nug'){
      const old = idsArg && idsArg !== '-' ? `<div style="display:flex;align-items:center;gap:8px"><b>before</b>${[16,26,46,120].map(z => `<svg width="${z}" height="${z}" viewBox="0 0 64 64">${idsArg}</svg>`).join('')}</div>` : '';
      document.body.innerHTML = `<div style="padding:16px;display:flex;flex-direction:column;gap:14px;background:#2a1a33;color:#fff">${old}<div style="display:flex;align-items:center;gap:8px"><b>v3</b>${[16,26,46,120,220].map(z => Art.icon('nuggets', z)).join('')}</div><div style="display:flex;gap:10px;background:#fff8ec;padding:10px;border-radius:12px">${[0,1,2,3].map(i => `<div style="width:220px">${Art.nugBundleSVG(i)}</div>`).join('')}</div></div>`;
      return { w:1000, h:560, L:['nug'] };
    }
    if(mode === 'scene'){
      const L = idsArg === 'all' ? Scenes.list() : idsArg.split(',');
      document.body.innerHTML = '<div style="display:flex;flex-wrap:wrap;gap:8px;padding:8px">' + L.map(id => `<div style="position:relative;width:300px;height:525px;overflow:hidden;border-radius:10px;background:#000"><div style="position:absolute;inset:0">${Scenes.svg(id, {})}</div><div style="position:absolute;left:4%;bottom:12%;width:44%">${Rig.has('terry') ? Rig.svg('terry', { cls:'st' }) : ''}</div><div style="position:absolute;right:4%;bottom:12%;width:44%;transform:scaleX(-1)">${Rig.has('gus') ? Rig.svg('gus', { cls:'st' }) : ''}</div><b style="position:absolute;left:6px;top:4px;color:#fff;text-shadow:0 1px 2px #000">${id}</b></div>`).join('') + '</div>';
      return { w:1400, h:Math.ceil(L.length/4)*540 + 20, L };
    }
    const L = idsArg === 'all' ? Object.keys(Rig.DEF) : idsArg.split(',');
    if(mode === 'big'){
      document.body.innerHTML = '<div style="display:flex;gap:10px;padding:10px;flex-wrap:wrap">' + L.map(id => `<div style="width:330px;background:#fff8ec;border-radius:12px"><b>${id}</b>${Rig.svg(id, { cls:a6 || 'st', expr:a4 && a4 !== '-' ? a4 : undefined, pose:a5 && a5 !== '-' ? a5 : undefined })}</div>`).join('') + '</div>';
      return { w:1400, h:Math.ceil(L.length/4)*440 + 20, L };
    }
    const ex = ['neutral','happy','shout','worried','smug','angry','shock','sad'];
    let h = '<div style="display:flex;flex-direction:column;gap:6px;padding:8px">';
    for(const id of L){ h += `<div style="display:flex;gap:4px;align-items:flex-end;background:#fff8ec;border-radius:10px;padding:4px"><b style="width:60px">${id}</b><div style="width:150px">${Rig.svg(id, { cls:'idle' })}</div>`;
      for(const e of ex) h += `<div style="width:88px;text-align:center">${Rig.svg(id, { expr:e, cls:'st' })}<div>${e}</div></div>`;
      for(const q of ['wave','cheer','point']) h += `<div style="width:88px;text-align:center">${Rig.svg(id, { pose:q, cls:'st' })}<div>${q}</div></div>`;
      h += `<div style="width:88px;text-align:center">${Rig.svg(id, { cls:'act' })}<div>act</div></div><div style="width:40px">${Rig.svg(id, { cls:'walk' })}</div>`;
      const head = Rig.svg(id, { cls:'st', noShadow:true, vb:Rig.headVB(id) });
      h += `<div style="width:58px;height:58px;border-radius:50%;background:#7ab8ff;border:3px solid #2a1a33;overflow:hidden">${head}</div><div style="width:26px;height:26px;border-radius:50%;background:#7ab8ff;border:2px solid #2a1a33;overflow:hidden">${head}</div></div>`; }
    document.body.innerHTML = h + '</div>'; return { w:1400, h:40 + L.length*240, L };
  }, [mode, idsArg, a4, a5, a6]);
  await p.setViewportSize({ width:W.w, height:Math.min(5000, W.h) }); await p.waitForTimeout(500);
  const f = path.join(root, 'shots', (out || 'v3/solo') + '.png'); fs.mkdirSync(path.dirname(f), { recursive:true }); await p.screenshot({ path:f });
  console.log('rendered', W.L.join(','), '->', f, '| errors:', errs.length, errs.slice(0, 3).join(' | ')); await b.close(); fs.unlinkSync(tmp);
})();
