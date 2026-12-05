/* Human-style playthrough with REAL taps at 390x844 + a layout linter run on every new screen.
   Fresh save -> tutorial -> Store -> buy Season 2 -> Premiere Pack -> Team -> S2 ladder -> event game -> story. */
const { launch } = require('./lib');
const lint = () => (() => {
  const out = [], W = innerWidth, P = document.querySelector('#phone').getBoundingClientRect();
  const vis = e => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
  document.querySelectorAll('.screen.on *, #modals *, #toasts *').forEach(e => {
    if(!vis(e) || e.closest('svg') || e.tagName === 'IMG' || e.closest('.evfx') || e.closest('#world')) return; const r = e.getBoundingClientRect();
    if(r.right > P.right + 1.5 || r.left < P.left - 1.5) { if(!e.closest('.cloud')) out.push('off-screen: ' + (e.className || e.tagName) + ' ' + Math.round(r.left) + '..' + Math.round(r.right) + ' "' + (e.textContent || '').trim().slice(0, 30) + '"'); }
    const cs = getComputedStyle(e);
    if(e.children.length === 0 && e.textContent.trim() && (cs.overflow === 'hidden' || cs.textOverflow === 'ellipsis') && e.scrollWidth > e.clientWidth + 2) out.push('clipped text: ' + (e.className || e.tagName) + ' "' + e.textContent.trim().slice(0, 40) + '"');
    if(e.matches('button, .btn, [data-a]') && (r.width < 28 || r.height < 26) && !e.closest('.nav') && !e.matches('.dots i')) out.push('tiny tap target: ' + (e.className || e.tagName) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
  });
  return [...new Set(out)];
})();
(async () => {
  const VP = (process.env.VP || '390x844').split('x').map(Number), TAG = process.env.VP ? process.env.VP + '_' : '';
  const t = await launch({ q:'', w:VP[0], h:VP[1] }); const { ev, wait, page } = t; const shot = n => t.shot(n.replace('v2/h_', 'v2/h' + (TAG ? '_' + TAG : '') )); let n = 0; const issues = [];
  const check = async (name) => { const r = await page.evaluate(lint); if(r.length){ console.log('  LINT', name, r.slice(0, 6)); issues.push(...r.map(x => name + ': ' + x)); } };
  const tap = async (sel, o = {}) => { await page.tap(sel, { timeout:5000, ...o }); await wait(o.wait || 350); };
  await ev(() => { document.querySelectorAll('.dialog').forEach(d => d.remove()); const S = HMH.S(); S.tut = 9; S.tutForce = null; HMH.UI.renderTown(); HMH.UI.updateHUD(); });
  await check('town'); await shot('v2/h_01_town');
  await tap('.nb[data-id="store"]'); await check('store'); await page.evaluate(() => { document.querySelector('#store-p').scrollTop = 360; }); await wait(250); await shot('v2/h_02_store_seasons'); await check('store-seasons');
  await tap('.srow[data-id="s2"]'); await wait(300); await check('season-page'); await shot('v2/h_03_season_page');
  await page.evaluate(() => { document.querySelector('.sheet').scrollTop = 9999; }); await wait(200);
  await tap('.sheet [data-a="buyreal"]'); await check('checkout'); await shot('v2/h_04_checkout');
  await tap('[data-a="confirmbuy"]', { wait:900 }); await shot('v2/h_05_after_buy'); await check('after-buy');
  await tap('.nb[data-id="packs"]'); await check('packs'); await shot('v2/h_06_packs');
  await tap('#pkcard-prem_s2 [data-a="packopen"]', { wait:1800 });
  for(let i = 0; i < 12; i++){ await page.touchscreen.tap(195, 360); await wait(300); }
  await wait(5000); for(let k = 0; k < 16 && !(await ev(() => !!document.querySelector('#phud .reveal'))); k++) await wait(700); await wait(800); await shot('v2/h_07_premiere_reveal'); await check('premiere');
  await tap('#pkok', { wait:600 });
  await tap('.nb[data-id="team"]'); await check('team'); await shot('v2/h_08_team');
  await tap('.nb[data-id="play"]'); await tap('.stab[data-id="s2"]'); await check('ladder'); await shot('v2/h_09_ladder_s2');
  await tap('.sbanner [data-a="story"]'); await check('story-list'); await shot('v2/h_10_story_list'); await tap('.chrow.open[data-id="s2|-1"]'); await check('reader'); await shot('v2/h_11_reader');
  for(let i = 0; i < 8 && await page.$('#reader [data-a="storynext"]'); i++) await tap('#reader [data-a="storynext"]', { wait:200 });
  if(await page.$('#cine')){ for(let i = 0; i < 4; i++){ await page.mouse.click(195, 500); await wait(700); } await shot('v2/h_11b_cinema'); await page.click('.cn-skip'); await wait(900); }
  await ev(() => { HMH.UI.closeAll(); HMH.UI2.renderPlay(); }); await wait(200);
  await tap('.stab[data-id="ev"]'); await check('event'); await shot('v2/h_12_event');
  await ev(() => { HMH.S().res.hype = 500; HMH.UI.updateHUD(); });
  await tap('#kick [data-a="evkick"]', { wait:3200 }); await shot('v2/h_13_event_precall'); await check('match-precall');
  await tap('[data-pc="quick"]', { wait:1600 }); await shot('v2/h_14_event_live');
  await ev(() => { HMH.FB.G.timers = []; HMH.FB.G.score = [21, 7]; HMH.FB.G.q = 4; HMH.FB.dbg.endMatch(); }); await wait(900); await shot('v2/h_15_event_result'); await check('result');
  await tap('#mdone', { wait:700 }); await check('after-event');
  await tap('.nb[data-id="town"]'); await wait(400); await check('town-night'); await shot('v2/h_16_town_s2');
  await tap('.chipbtn[data-a="settings"]'); await page.evaluate(() => { document.querySelector('.sheet').scrollTop = 99; }); await wait(250); await check('settings'); await shot('v2/h_17_settings');
  console.log('console errors', t.logs.length, '· layout issues', issues.length); await t.close(); process.exit(0);
})();
