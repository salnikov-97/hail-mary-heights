const { launch } = require('./lib');
(async () => {
  const t = await launch({ q:'&debug=1' });
  await t.ev(() => { const S = HMH.S(); S.tut = 9; S.tutForce = null; document.querySelectorAll('.dialog').forEach(d => d.remove()); });
  await t.wait(400); await t.shot('v2/01_town');
  await t.ev(() => HMH.UI.go('play')); await t.wait(300); await t.shot('v2/02_play_s1');
  await t.ev(() => HMH.UI3.setTab('s2')); await t.wait(300); await t.shot('v2/03_play_s2_locked');
  await t.ev(() => HMH.UI3.setTab('ev')); await t.wait(300); await t.shot('v2/04_play_event');
  await t.ev(() => HMH.UI.go('store')); await t.wait(300); await t.shot('v2/05_store');
  console.log('errors', t.logs.length);
  await t.close();
})();
