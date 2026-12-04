const { launch } = require('./lib');
const out = n => 'final/' + n;
const full = () => { const S = HMH.S(); S.tut = 9; S.tutForce = null; document.querySelectorAll('.dialog').forEach(d => d.remove());
  for (const c of HMH.CHARS) { S.chars[c.id] = Object.assign(S.chars[c.id] || { skin:'default', skins:['default'], copies:2, last:Date.now(), new:false }, { lvl:18, rank:2, awk:true, sig:2, _seen:true }); }
  HMH.Save.autoLineup(); S.lineup.WR1 = 'twins'; S.lineup.WR2 = 'timmy'; HMH.Save.save(); };
(async () => {
  let t;
  if(!process.env.ONLY_FB){
  t = await launch({ q:'&debug=1' });
  await t.ev(() => { const S = HMH.S(); S.tut = 9; S.tutForce = null; document.querySelectorAll('.dialog').forEach(d => d.remove()); HMH.Save.cheat('myth'); HMH.UI.go('packs'); HMH.UI2.openPack('game'); });
  await t.wait(1500); await t.shot(out('pack_0_ball'));
  let n = 0; const marks = {};
  for (let i = 0; i < 12; i++) { await t.page.touchscreen.tap(195, 360); await t.wait(330); if (i === 1 && !marks.a) { marks.a = 1; await t.shot(out('pack_1_crack')); } if (i === 4 && !marks.b) { marks.b = 1; await t.shot(out('pack_2_upgrade')); } if (i === 6 && !marks.c) { marks.c = 1; await t.shot(out('pack_3_hot')); } }
  await t.wait(2500); await t.shot(out('pack_4_tunnel')); await t.wait(3200); await t.shot(out('pack_5_march')); await t.wait(3200); await t.shot(out('pack_6_arrive'));
  for (let k = 0; k < 14 && !(await t.ev(() => !!document.querySelector('#phud .reveal'))); k++) await t.wait(700);
  await t.wait(1500); await t.shot(out('pack_7_card'));
  await t.close();
  /* B. legendary walkout hero frame */
  t = await launch({ q:'&debug=1' });
  await t.ev(() => { const S = HMH.S(); S.tut = 9; S.tutForce = null; document.querySelectorAll('.dialog').forEach(d => d.remove()); HMH.Save.cheat('leg'); HMH.UI.go('packs'); HMH.UI2.openPack('game'); });
  await t.wait(1500); for (let i = 0; i < 10; i++) { await t.page.touchscreen.tap(195, 360); await t.wait(300); }
  await t.wait(9500); await t.shot(out('leg_hero')); await t.close();
  /* C. town early/late + screens */
  t = await launch({});
  await t.ev(() => { HMH.S().tut = 9; document.querySelectorAll('.dialog').forEach(d => d.remove()); }); await t.wait(400); await t.shot(out('town_early'));
  await t.ev(() => { const S = HMH.S(); S.stadium.lvl = 5; for (const c of HMH.CHARS) { S.chars[c.id] = Object.assign(S.chars[c.id] || { skin:'default', skins:['default'], copies:0, new:false }, { lvl:50, rank:5, awk:true, sig:5, last:Date.now() - 7*3600*1000, _seen:true }); } S.plots = Array(12).fill(null); HMH.CHARS.forEach((c, i) => S.plots[i] = c.id); HMH.Save.autoLineup(); HMH.UI.renderTown(); HMH.UI.updateHUD(); });
  await t.wait(600); await t.shot(out('town_late')); await t.ev(() => { document.getElementById('mapw').scrollTop = 460*(document.getElementById('mapw').clientWidth/390); }); await t.wait(300); await t.shot(out('town_late2'));
  await t.close();
  }
  t = await launch({ q:'&debug=1' });
  await t.ev(full); await t.ev(() => { HMH.UI.go('team'); }); await t.wait(400); await t.shot(out('ui_team'));
  await t.ev(() => { document.querySelector('#team-p').scrollTop = 700; }); await t.wait(200); await t.shot(out('ui_roster'));
  await t.ev(() => { HMH.UI.openChar('mayor'); }); await t.wait(500); await t.shot(out('ui_char'));
  await t.ev(() => { HMH.UI.closeAll(); HMH.UI.go('packs'); }); await t.wait(300); await t.shot(out('ui_packs'));
  await t.ev(() => { HMH.UI.go('play'); }); await t.wait(300); await t.shot(out('ui_league'));
  await t.ev(() => { HMH.UI.go('store'); }); await t.wait(300); await t.shot(out('ui_store'));
  /* D. football */
  await t.ev(() => { HMH.UI2.startMatch(1); }); await t.wait(2700); await t.shot(out('fb_1_precall'));
  await t.page.tap('[data-pc="quick"]'); await t.wait(1250);
  const tp = await t.ev(() => { const P = HMH.FB.G.play; const recs = P.ents.filter(e => e.team === 0 && ['WR','TE','RB'].includes(e.role)); let best = null, bs = -1; for (const r of recs) { const s = Math.min(...P.ents.filter(e => e.team === 1).map(e => Math.hypot(e.x-r.x, e.y-r.y))); if (s > bs) { bs = s; best = r; } } return HMH.FB.w2s(best.x, best.y); });
  await t.shot(out('fb_2_pass_targets')); await t.page.touchscreen.tap(tp.x, tp.y); await t.wait(1900); await t.shot(out('fb_3_after_catch'));
  await t.wait(3000);
  await t.ev(() => { const G = HMH.FB.G; G.timers = []; G.poss = 1; G.los = 80; HMH.FB.dbg.setDown(1, 10); G.phase = 'precall'; HMH.FB.dbg.precall(); }); await t.wait(500); await t.shot(out('fb_4_defcall'));
  await t.page.tap('[data-dc="blitz"]'); await t.wait(1700); await t.shot(out('fb_5_defense'));
  await t.wait(3000);
  await t.ev(() => { const G = HMH.FB.G; G.timers = []; G.poss = 0; G.los = 92; HMH.FB.dbg.setDown(4, 3); G.down = 4; G.phase = 'precall'; HMH.FB.dbg.precall(); }); await t.wait(400);
  await t.page.tap('[data-pc="fg"]'); await t.wait(800); await t.shot(out('fb_6_fieldgoal'));
  await t.page.tap('#kbtn'); await t.wait(2300);
  await t.ev(() => { const G = HMH.FB.G; G.timers = []; G.poss = 0; G.los = 40; HMH.FB.dbg.setDown(1, 10); G.phase = 'precall'; HMH.FB.dbg.precall(); }); await t.wait(400);
  await t.page.tap('[data-ab="mayor"]'); await t.wait(900); await t.shot(out('fb_7_decree'));
  await t.page.tap('.rule'); await t.wait(1200);
  await t.ev(() => { const G = HMH.FB.G; G.score = [17, 10]; G.q = 4; HMH.FB.dbg.endMatch(); }); await t.wait(900); await t.shot(out('fb_8_result'));
  console.log('errors', t.logs.length); await t.close();
})();
