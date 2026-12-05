/* ===== HAIL MARY HEIGHTS — boot ===== */
(function boot(){
  Save.load();
  const s = S();
  Snd.on.sfx = !!s.set.sfx; Snd.on.music = !!s.set.music;
  UI.init();
  UI.go('town');
  Snd.music('off');
  document.addEventListener('visibilitychange', () => { Snd.visible && Snd.visible(!document.hidden); });
  window.HMH = { Rig, Town, Cinema, Save, UI, UI2, UI3, FB, Packs, Snd, Art, CH, CHARS, RIVALS, ECON, PACKS, RAR, RULE_CARDS, hypeCost, MISSIONS, SLOTS, GEAR, S, SEASONS, SEASON, EVENTS, EVENT_TRACK, EVENT_GAME, RIVAL_BY_ID, rivalsOf, ALL_RIVALS };
  const params = new URLSearchParams(location.search);
  const start = () => {
    UI.updateHUD();
    if(s.pending){ const p = s.pending; s.pending = null; Save.save(); Packs.run(p).then(out => { UI.updateHUD(); UI.renderTown(); if(out && out.again) UI2.openNext(p.type); }); return; }
    if(Save.loginBonus && !s.daily.login && s.tut >= 9){ Save.loginBonus(); UI.toast(`Daily login: +${ECON.loginBonus} Nuggets!`, 'gold', 'nuggets'); }
    Snd.music('town');
    if(s.tut === 0) UI2.intro(); else setTimeout(() => UI3.eventToast(), 900);
    UI.positionHand();
  };
  if(params.has('skiptitle')) { Snd.unlock(); start(); } else UI2.showTitle(start);
  if(params.has('debug')) Save.cheat('res');
})();
