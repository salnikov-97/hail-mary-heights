/* v3: a brand-new player's first minutes (title skipped): intro dialog, town, the tutorial hand, at two phone sizes. */
const { launch } = require('./lib');
(async () => {
  for(const [w, h] of [[390, 844], [360, 640]]){
    const t = await launch({ w, h }); const tag = 'v3/fresh_' + w;
    await t.wait(1800); await t.shot(tag + '_intro');
    await t.ev(() => { const b = document.querySelector('.dialog .btn'); b && b.click(); }); await t.wait(900); await t.shot(tag + '_town');
    await t.ev(() => { const b = document.querySelector('.dialog .btn'); b && b.click(); }); await t.wait(600);
    const has = await t.ev(() => !!document.querySelector('.bld[data-id="biff"] .bubble:not(.hidden)') + '/' + !!document.querySelector('#hand'));
    console.log(w, 'tutorial bubble/hand', has, 'errors', t.logs.length); await t.shot(tag + '_hand'); await t.close();
  }
})();
