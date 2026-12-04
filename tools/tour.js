/* Visual tour of every new v2 screen at 390x844 (headless Chrome). Output: shots/v2/*.png */
const { launch } = require('./lib');
const only = process.argv[2] || '';
(async () => {
  const t = await launch({ q:'&debug=1' });
  const { ev, shot, wait, page } = t;
  await ev(() => { const S = HMH.S(); S.tut = 9; S.tutForce = null; document.querySelectorAll('.dialog').forEach(d => d.remove()); HMH.UI.renderTown(); });
  const give = () => ev(() => { const S = HMH.S(); for(const c of HMH.CHARS){ if(HMH.Save.owns(c.season) && !S.chars[c.id]){ S.chars[c.id] = { lvl:12, rank:2, awk:false, sig:0, copies:2, skin:'default', skins:['default'], last:Date.now() - 6*3600e3, new:false, vd0:0, _seen:true }; } } HMH.Save.placeWaiting(); HMH.Save.autoLineup(); HMH.UI.renderTown(); HMH.UI.updateHUD(); });
  await ev(() => { HMH.UI3.openSeasonPage('s2'); }); await wait(400); await shot('v2/06_seasonpage_top');
  await ev(() => { document.querySelector('.sheet').scrollTop = 520; }); await wait(250); await shot('v2/07_seasonpage_cast');
  await ev(() => { document.querySelector('.sheet').scrollTop = 1250; }); await wait(250); await shot('v2/08_seasonpage_cast2');
  await ev(() => { document.querySelector('.sheet').scrollTop = 2100; }); await wait(250); await shot('v2/09_seasonpage_ladder');
  await ev(() => { document.querySelector('.sheet').scrollTop = 99999; }); await wait(250); await shot('v2/10_seasonpage_bottom');
  await ev(() => { HMH.UI.closeAll(); HMH.UI2.openSettings(); }); await wait(250); /* checkout flow */
  await ev(() => { HMH.UI.closeAll(); HMH.UI.go('store'); }); await wait(200);
  await page.evaluate(() => { document.querySelector('[data-a="buyreal"][data-id="s2"], .srow [data-a="seasonpage"][data-id="s2"]'); });
  await ev(() => { HMH.UI2.onClick('buyreal', 's2'); }); await wait(300); await shot('v2/11_checkout');
  await ev(() => { HMH.UI2.onClick('confirmbuy', 's2'); }); await wait(900); await shot('v2/12_after_buy_store');
  await ev(() => { HMH.UI.go('packs'); }); await wait(400); await shot('v2/13_packs_premiere');
  await ev(() => { HMH.UI2.openPack('prem_s2'); }); await wait(1600);
  for(let i = 0; i < 12; i++){ await page.touchscreen.tap(195, 360); await wait(300); }
  await wait(6000); for(let k = 0; k < 14 && !(await ev(() => !!document.querySelector('#phud .reveal'))); k++) await wait(700); await wait(900); await shot('v2/14_premiere_card');
  await ev(() => { document.querySelector('#pkok').click(); }); await wait(500);
  await give(); await ev(() => HMH.UI.go('team')); await wait(300); await shot('v2/15_team_16');
  await ev(() => { document.querySelector('#team-p').scrollTop = 560; }); await wait(250); await shot('v2/16_team_roster');
  for(const id of ['tilly','nancy','boo','count']){ await ev(i => { HMH.UI.closeAll(); HMH.UI.openChar(i); }, id); await wait(500); await shot('v2/17_char_' + id); await ev(() => { document.querySelector('.sheet').scrollTop = 520; }); await wait(250); await shot('v2/17b_char_' + id + '_b'); }
  await ev(() => { HMH.UI.closeAll(); HMH.UI.openChar('tilly'); const S = HMH.S(); S.chars.tilly.lvl = 20; S.chars.tilly.rank = 2; S.stadium.lvl = 3; HMH.UI.renderChar(); }); await wait(300); await ev(() => { document.querySelector('.sheet').scrollTop = 700; }); await wait(250); await shot('v2/18_char_seasoning');
  await ev(() => { HMH.UI.closeAll(); HMH.UI.go('town'); HMH.UI.renderTown(); }); await wait(500); await shot('v2/19_town_night_top');
  await ev(() => { document.getElementById('mapw').scrollTop = 900; }); await wait(300); await shot('v2/20_town_night_mid');
  await ev(() => { document.getElementById('mapw').scrollTop = 99999; }); await wait(300); await shot('v2/21_town_night_bottom');
  await ev(() => { HMH.UI.go('play'); HMH.UI3.setTab('s2'); }); await wait(300); await shot('v2/22_play_s2_owned');
  await ev(() => { HMH.UI3.openStory('s2'); }); await wait(300); await shot('v2/23_story_list');
  await ev(() => { HMH.UI3.playChapter('s2', -1); }); await wait(300); await shot('v2/24_story_reader');
  await ev(() => { HMH.UI.closeAll(); HMH.UI3.openCalendar(); }); await wait(300); await shot('v2/25_calendar');
  console.log('errors', t.logs.length); await t.close();
})();
