/* Screenshots inside real (non-bot) matches: event modes, S2 abilities, Bat Trick card, Trick-or-Treat bags. */
const { launch } = require('./lib');
(async () => {
  const t = await launch({ q:'&debug=1' }); const { ev, shot, wait, page } = t;
  await ev(() => { const S = HMH.S(); S.tut = 9; S.tutForce = null; document.querySelectorAll('.dialog').forEach(d => d.remove()); HMH.Save.ownSeason('s2');
    for(const c of HMH.CHARS){ S.chars[c.id] = S.chars[c.id] || { lvl:18, rank:2, awk:true, sig:2, copies:1, skin:'default', skins:['default'], last:Date.now(), new:false, vd0:0, _seen:true }; Object.assign(S.chars[c.id], { lvl:18, rank:2, awk:true, sig:2 }); }
    HMH.Save.autoLineup(); S.lineup.RB = 'tilly'; S.lineup.LB = 'nancy'; S.lineup.TE = 'boo'; S.lineup.K = 'count'; S.res.hype = 99999; HMH.UI.renderTown(); });
  const startEv = async (m, name) => { await ev(i => { HMH.UI2.startMatch(null, HMH.EVENTS[i]); }, m); await wait(2800); await shot('v2/fb_' + name + '_precall'); };
  const playOne = async (name, kind = 'quick') => { await page.tap('[data-pc="' + kind + '"]', { force:true }).catch(() => {}); await wait(1500); await shot('v2/fb_' + name + '_live'); };
  const endIt = () => ev(() => { const G = HMH.FB.G; G.timers = []; G.score = [14, 7]; G.q = 4; HMH.FB.dbg.endMatch(); });
  for(const [m, n] of [[11, 'snow'], [0, 'yawn'], [6, 'boom'], [8, 'hay'], [4, 'bee'], [3, 'prank'], [5, 'beach'], [2, 'gold'], [1, 'cupid'], [7, 'sprinkler'], [10, 'turkey']]){
    await startEv(m, n); await playOne(n); await wait(2500); await shot('v2/fb_' + n + '_live2');
    if(n === 'snow'){ await endIt(); await wait(900); await shot('v2/fb_event_result'); await page.tap('#mdone', { force:true }).catch(() => {}); await wait(600); }
    else { await ev(() => { HMH.FB.G.timers = []; HMH.FB.dbg.endMatch(true); }); await wait(400); await page.tap('#mdone', { force:true }).catch(() => {}); await wait(500); }
    await ev(() => { HMH.UI.closeAll(); const G = HMH.FB.G; });
  }
  /* trick or treat bags */
  await ev(() => { HMH.UI2.startMatch(null, HMH.EVENTS[9]); }); await wait(3000); await shot('v2/fb_trick_bags');
  await page.tap('[data-bag="1"]', { force:true }).catch(() => {}); await wait(900); await shot('v2/fb_trick_pick'); await ev(() => { HMH.FB.G.timers = []; HMH.FB.dbg.endMatch(true); }); await wait(400); await page.tap('#mdone', { force:true }).catch(() => {});
  /* S2: bat trick card on 4th down, then ability chips */
  await ev(() => { HMH.UI2.startMatch(HMH.RIVAL_BY_ID.snooze); }); await wait(2800);
  await ev(() => { const G = HMH.FB.G; G.timers = []; G.poss = 0; G.los = 60; HMH.FB.dbg.setDown(4, 6); G.down = 4; G.phase = 'precall'; HMH.FB.dbg.precall(); }); await wait(500); await shot('v2/fb_s2_bat_card');
  await page.tap('[data-pc="bat"]', { force:true }).catch(() => {}); await wait(1300); await shot('v2/fb_s2_bat_banner'); await wait(2200);
  await ev(() => { const G = HMH.FB.G; G.timers = []; G.poss = 0; G.los = 40; HMH.FB.dbg.setDown(1, 10); G.down = 1; G.phase = 'precall'; HMH.FB.dbg.precall(); }); await wait(500);
  await page.tap('[data-ab="horn"]', { force:true }).catch(() => {}); await wait(300); await shot('v2/fb_s2_horn_armed');
  await page.tap('[data-pc="quick"]', { force:true }).catch(() => {}); await wait(900); await shot('v2/fb_s2_horn_honk');
  /* boo ring + ghost flicker during a pass */
  await wait(2500); await ev(() => { const G = HMH.FB.G; G.timers = []; G.poss = 0; G.los = 40; HMH.FB.dbg.setDown(1, 10); G.down = 1; G.phase = 'precall'; HMH.FB.dbg.precall(); }); await wait(500);
  await page.tap('[data-pc="quick"]', { force:true }).catch(() => {}); await wait(700); await shot('v2/fb_s2_boo_a'); await wait(550); await shot('v2/fb_s2_boo_b'); await wait(2500);
  /* nancy defence */
  await ev(() => { const G = HMH.FB.G; G.timers = []; G.poss = 1; G.los = 70; HMH.FB.dbg.setDown(1, 10); G.down = 1; G.phase = 'precall'; HMH.FB.dbg.precall(); }); await wait(500);
  await page.tap('[data-dc="bal"]', { force:true }).catch(() => {}); await wait(1700); await page.tap('[data-ab="nancy"]', { force:true }).catch(() => {}); await wait(500); await shot('v2/fb_s2_nancy_shot'); await wait(1300); await shot('v2/fb_s2_nancy_sleep');
  console.log('errors', t.logs.length); await t.close();
})();
