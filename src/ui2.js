/* ===== HAIL MARY HEIGHTS — UI part 2: packs, league, store, missions, settings, title ===== */
const UI2 = (() => {
  let selRival = null;
  const rarDots = h => h.slice(0,10).map(r => `<i style="display:inline-block;width:14px;height:14px;border-radius:50%;border:2px solid #2a1a33;background:${RAR[r].c};margin-right:3px"></i>`).join('');

  /* ---------- PACKS ---------- */
  function renderPacks(){
    const s = S(), inv = s.packs.inv; Save.fillFree(); const f = s.packs.free;
    let h = `<div class="ptitle">Packs</div><div class="sub">Tap the football. Every tap is a cliffhanger.</div>`;
    const card = (id, name, ball, blurb, btns, extra='') => `<div class="panel" id="pkcard-${id}" style="display:flex;gap:10px;align-items:center"><div style="width:84px;flex:none;text-align:center"><img src="${Art.ball(ball)}" style="width:84px;filter:drop-shadow(0 4px 0 rgba(0,0,0,.25));animation:bob2 2.4s ease-in-out infinite"></div><div class="grow"><h3 style="margin:0">${name}</h3><div class="mut" style="margin-bottom:6px">${blurb}</div><div class="row" style="flex-wrap:wrap">${btns}</div>${extra}</div></div>`;
    h += card('free', 'Daily Locker Pack', 1, 'A free Game Day Pack every 8 hours (stores up to 2).',
      f.n > 0 ? `<button class="btn yellow glow" data-a="packopen" data-id="free">OPEN FREE <small>${f.n} ready</small></button>` : `<button class="btn gray off">Next in <b data-ft>${fmtT((f.ts - Save.now())/1000)}</b></button>`);
    const pk = (id, ball, cost) => {
      const n = inv[id], P = PACKS[id];
      const buy = `<button class="btn sm ${P.cost.nuggets ? 'blue' : 'yellow'}" data-a="packbuy" data-id="${id}">Buy <span class="cost ${Save.canAfford(P.cost)?'':'bad'}">${ic(P.cost.nuggets?'nuggets':'bucks',18)}${fmtN(P.cost.nuggets || P.cost.bucks)}</span></button>`;
      return card(id, `${P.n} <span class="tag" style="background:#e0781a">×${n}</span>`, ball, P.blurb,
        (n > 0 ? `<button class="btn ${id==='prime'?'yellow':'green'} ${S().tut===2&&id==='game'?'glow':''}" data-a="packopen" data-id="${id}">OPEN</button>` : '') + buy + `<button class="btn sm gray" data-a="odds" data-id="${id}">Odds</button>`);
    };
    for(const id of Object.keys(PACKS)) if(PACKS[id].season && (inv[id] || 0) > 0){ const P = PACKS[id]; h += card(id, `${P.n} <span class="tag" style="background:${P.c}">×${inv[id]}</span>`, 4, P.blurb, `<button class="btn yellow glow" data-a="packopen" data-id="${id}">OPEN</button><button class="btn sm gray" data-a="odds" data-id="${id}">Odds</button>`); }
    h += pk('game', 2) + pk('prime', 3) + pk('bench', 0);
    const pg = s.packs.pity.game, P = PACKS.game.pity;
    h += `<div class="panel dark"><h3>Bad-luck protection</h3><div class="mut" style="margin-bottom:6px">Game Day Packs guarantee at least ${RAR[2].n} within ${P.e} packs, ${RAR[3].n} within ${P.l}, ${RAR[4].n} within ${P.m}.</div>`
      + [['e','Epic+',P.e,2],['l','Legendary+',P.l,3],['m','Mythic',P.m,4]].map(([k,n,max,r]) => `<div class="stat"><b style="width:80px">${n}</b><div class="bar ${['','','y','y','r'][r]}"><i style="width:${pg[k]/max*100}%"></i><span>${pg[k]} / ${max}</span></div></div>`).join('') + `</div>`;
    h += `<div class="panel"><h3>Recent pulls</h3><div>${s.packs.history.length ? rarDots(s.packs.history) : '<span class="mut">None yet.</span>'}</div><div class="mut" style="margin-top:6px">Win meter: <b>${s.packs.winMeter}/${ECON.winMeter}</b> wins until a free Game Day Pack.</div></div>`;
    $('#packs-p').innerHTML = h;
  }
  function tickPacks(){ const n = $('[data-ft]'); if(n){ const f = S().packs.free; Save.fillFree(); if(f.n > 0) renderPacks(); else n.textContent = fmtT((f.ts - Save.now())/1000); } }
  async function openPack(type){
    if(type === 'free'){ if(!Save.claimFree()) return; type = 'game'; }
    const res = Save.openPack(type); if(!res) return;
    const wasTut = S().tut === 2;
    const out = await Packs.run(res);
    if(wasTut) UI.advanceTut(2);
    UI.updateHUD(); renderPacks(); UI.positionHand();
    if(UI.cur === 'town') UI.renderTown();
    if(out && out.again) openNext(type);
  }
  /* "Open another": the same pack type again, else a stored free Game Day Pack (mirrors Packs' own `again` test) */
  function openNext(type){ const s = S(); if((s.packs.inv[type] || 0) > 0) return openPack(type); if(type === 'game' && s.packs.free.n > 0) return openPack('free'); }
  function oddsModal(id){
    const P = PACKS[id], tot = P.odds.reduce((a,b) => a+b, 0);
    const owned = P.season ? [P.season] : Save.ownedIds(), poolN = i => poolByRar(i, owned).length;
    /* a rarity with nobody in the pool rolls down to the next rarity that has someone: show the real numbers */
    const eff = P.odds.slice(); for(let i = 4; i >= 0; i--){ if(eff[i] > 0 && !poolN(i)){ let j = i - 1; while(j >= 0 && !poolN(j)) j--; if(j < 0){ j = i + 1; while(j < 5 && !poolN(j)) j++; } if(j >= 0 && j < 5) eff[j] += eff[i]; eff[i] = 0; } }
    let h = `<div class="stitle">${P.n}: Odds</div><div class="sub" style="color:#7a6a8a">Published odds, always. Each character has exactly one rarity. ${P.season ? 'This pack draws only from ' + SEASON[P.season].n + '.' : 'Pool: ' + CHARS.filter(c => owned.includes(c.season)).length + ' characters from ' + owned.map(i => SEASON[i].n).join(' + ') + '.'}</div><table class="odds"><tr><th>Rarity</th><th>Chance</th><th>In pool</th><th>Per character</th></tr>`;
    eff.forEach((o,i) => { if(o > 0) h += `<tr><td><span class="rchip rc${i}">${RAR[i].n}</span></td><td><b>${(o/tot*100).toFixed(1)}%</b></td><td>${poolN(i)}</td><td>${(o/tot*100/poolN(i)).toFixed(2)}%</td></tr>`; });
    h += `</table>`;
    if(!P.pity && P.season) h += `<div class="panel" style="margin-top:10px"><h3>Guaranteed</h3><div class="mut">Every Premiere Pack is a guaranteed ${SEASON[P.season].n} character. You get one with the season.</div></div>`;
    if(P.pity) h += `<div class="panel" style="margin-top:10px"><h3>Pity timers</h3><div class="mut">${P.pity.e ? `Epic or better guaranteed by pack ${P.pity.e}. ` : ''}Legendary or better guaranteed by pack ${P.pity.l}.${P.pity.m ? ` Mythic guaranteed by pack ${P.pity.m}.` : ''} Counters reset when you hit that rarity.</div></div>`;
    h += `<div class="panel"><h3>Duplicates are never wasted</h3><div class="mut">A duplicate becomes a <b>spare copy</b> (for Awakening and Signature levels), plus bonus gear and snacks. Copies only ever make a character <i>deeper</i>, never a different tier.</div></div>`;
    UI.modal(h);
  }

  /* ---------- PLAY: season ladders + the monthly event ---------- */
  function renderPlay(){
    const s = S(), tp = Save.teamPower(), tab = UI3.tab();
    let h = `<div class="ptitle">Play</div>` + UI3.tabsHTML();
    h += `<div class="panel row" style="gap:10px"><div class="grow"><b class="lil" style="font-size:18px">Your Power: ${tp}</b><div class="row" style="gap:3px;margin-top:4px">${SLOTS.map(sl => { const c = s.lineup[sl]; return c ? `<img src="${Art.head(c, s.chars[c].skin)}" style="width:26px;height:26px;border-radius:50%;border:2px solid #2a1a33;background:#7ab8ff">` : `<span style="width:26px;height:26px;border-radius:50%;border:2px dashed #7a6a8a;display:block"></span>`; }).join('')}</div></div><button class="btn sm yellow" data-a="goteam">Lineup</button></div>`;
    h += tab === 'ev' ? UI3.eventHTML() : UI3.seasonHTML(tab);
    $('#play-p').innerHTML = h; renderKick();
  }
  function renderKick(){
    const k = $('#kick'); const s = S(), tab = UI3.tab();
    if(tab === 'ev'){ const ev = Save.evCur(), can = s.res.hype >= EVENT_GAME.hype; k.style.display = 'flex';
      k.innerHTML = `<div class="grow" style="color:#fff"><div class="lil" style="font-size:19px;text-shadow:0 2px 0 #000">${ev.icon} ${ev.n}</div><div style="font-size:12px;opacity:.9">All-stars scaled to your team · ~4 min</div></div><button class="btn lg ${can?'glow':'gray off'}" data-a="evkick">PLAY<span class="cost ${can?'':'bad'}">${ic('hype',20)}${EVENT_GAME.hype}</span></button>`; return; }
    const rv = selRival; if(!rv || rv.season !== tab || !Save.unlocked(rv)){ k.style.display = 'none'; return; }
    const can = s.res.hype >= hypeCost(rv);
    k.style.display = 'flex';
    k.innerHTML = `<div class="grow" style="color:#fff"><div class="lil" style="font-size:19px;text-shadow:0 2px 0 #000">vs ${rv.team}</div><div style="font-size:12px;opacity:.9">${rv.name} · 4 quarters · ~4 min</div></div><button class="btn lg ${can?'glow':'gray off'}" data-a="kick">KICK OFF<span class="cost ${can?'':'bad'}">${ic('hype',20)}${hypeCost(rv)}</span></button>`;
  }
  function startMatch(rv, ev){
    const s = S(), cost = ev ? EVENT_GAME.hype : hypeCost(rv);
    if(s.res.hype < cost){ Snd.play('error'); UI.toast('Not enough Hype! Collect from gyms, radio shacks & cheer academies.', 'bad', 'hype'); return; }
    Save.pay({ hype: cost }); const pracBefore = S().prac.total;
    UI.updateHUD();
    FB.start(rv, out => {
      UI.updateHUD(); renderPlay(); Snd.music('match');
      if(S().prac.total > pracBefore) UI.toast(`🎖 Practice Day ${S().prac.total} stamped: every character earns a Veteran Day`, 'gold');
      if(out.win) UI.advanceTut(3);
      UI.positionHand();
      if(out.first && out.rv && SEASON[out.rv.season] && SEASON[out.rv.season].story){ const ch = SEASON[out.rv.season].story.chapters.find(c => c.rv === out.rv.idx); if(ch) UI.toast(`New story chapter: <b>${ch.t}</b>`, 'gold', 'scroll'); }
    }, ev ? { event: ev } : {});
  }

  /* ---------- STORE ---------- */
  function renderStore(){
    const s = S(); const day = new Date(Save.now()).getDate();
    const owned = Object.keys(s.chars); const skinPool = CHARS.filter(c => Save.owns(c.season)); const fc = skinPool[(day*5 + 3) % skinPool.length], fs = SKINS[day % SKINS.length];
    let h = `<div class="ptitle">Store</div><div class="sub">Everything here is optional. Everything is earnable free.</div>`;
    h += `<div class="pledge"><b>The Fair-Play Pledge</b><ol><li><b>Season 1 is free, forever.</b> Later seasons are paid content packs: bought once, yours for good, never rented.</li><li><b>No pay-to-win.</b> PvE only. Inside any season you own, every character is earnable from free packs.</li><li><b>Time is never for sale.</b> Veteran Days, Game Days and Hype can not be bought or skipped. Speed-ups only shorten build timers.</li><li><b>Odds always published</b>, with pity timers on every pack.</li></ol></div>`;
    h += `<div class="panel"><div class="item wide" style="border-width:0;box-shadow:none;padding:0"><img src="${Art.ball(3)}" style="width:80px"><div class="grow"><h5 style="font-size:19px">Rookie Bundle <span class="tag" style="background:var(--red)">ONE-TIME</span></h5><p>250 Nuggets + 1 Prime Time Pack + Gilded skin for Biff. Great for a first big pull.</p><button class="btn sm yellow" style="margin-top:6px" data-a="buyreal" data-id="starter" ${s.purchased.starter?'disabled':''}>${s.purchased.starter ? 'Purchased ✓' : '$2.99'}</button></div></div></div>`;
    h += UI3.storeSeasons();
    h += `<div class="panel"><h3>Skin of the Day</h3><div class="row"><img src="${Art.char(fc.id, fs.id)}" style="height:110px;filter:drop-shadow(0 4px 0 rgba(0,0,0,.2))"><div class="grow"><b class="lil" style="font-size:17px">${fs.n} ${fc.short}</b><div class="mut">${fs.blurb}</div><div class="mut" style="margin-top:4px">Cosmetic only. Same stats. Same abilities.</div>${s.chars[fc.id] ? (s.chars[fc.id].skins.includes(fs.id) ? '<div class="tag" style="background:#3fd06a;margin-top:6px">OWNED</div>' : `<button class="btn sm yellow" style="margin-top:6px" data-a="storeskin" data-id="${fc.id}|${fs.id}">${ic('nuggets',16)}${SKIN_PRICE[fc.rar]}</button>`) : `<div class="mut" style="margin-top:6px">Pull ${fc.short} to unlock</div>`}</div></div></div>`;
    h += `<div class="panel"><h3>Time Savers</h3><div class="shop"><div class="item"><div style="height:44px">${ic('clock',44)}</div><h5>Speed-ups</h5><p>Tap any running timer to finish it for Nuggets (about 1 per 8 minutes). They never skip a game.</p></div><div class="item">${s.crewBonus ? `<div style="height:44px">${ic('check',40)}</div><h5>Third Crew</h5><p>Owned! Three upgrades at once.</p>` : `<div style="height:44px">${ic('cog',44)}</div><h5>Third Crew</h5><p>A permanent extra crew. Three upgrades in parallel.</p><button class="btn sm yellow" data-a="buynug" data-id="crew">${ic('nuggets',16)}600</button>`}</div></div></div>`;
    h += `<div class="panel"><h3>Nuggets</h3><div class="mut" style="margin-bottom:6px">Free Nuggets: daily login, missions, story chapters, events & first-clears on every rival (about 55/day).</div><div class="shop">${NUGGET_BUNDLES.map((b, bi) => `<div class="item">${b.tag ? `<div class="ribb">${b.tag}</div>`:''}<img class="nugb" src="${Art.nugBundle(bi)}"><h5>${b.n}</h5><p><b>${fmtN(b.nug)}</b> Nuggets</p><button class="btn sm green" data-a="buyreal" data-id="${b.id}">$${b.usd}</button></div>`).join('')}</div><div class="mut" style="text-align:center;margin-top:8px;font-size:11px">Demo build: checkout is simulated. No real money is ever charged.</div></div>`;
    $('#store-p').innerHTML = h;
  }
  function checkout(id){
    const se = SEASON[id]; const b = NUGGET_BUNDLES.find(x => x.id === id) || (id === 'starter' ? { id, n:'Rookie Bundle', nug:250, usd:2.99 } : se ? { id, n:se.n + ' (' + se.sub + ')', usd:se.usd, nug:0, cp:true } : null); if(!b) return;
    UI.modal(`<div class="stitle">Demo Checkout</div><div class="panel" style="text-align:center"><b class="lil" style="font-size:20px">${b.n}</b><div class="lil" style="font-size:30px;margin:6px 0">$${b.usd}</div><div class="mut">${se ? 'A one-time purchase: yours forever, no subscription. ' : ''}This build simulates the purchase. No payment method is requested and no real money moves.</div></div><button class="btn block green" data-a="confirmbuy" data-id="${id}">Confirm (demo)</button>`, { center:true });
  }
  function confirmBuy(id){
    const s = S();
    if(id === 'starter'){ if(s.purchased.starter) return; Save.mockBuy({ id, nug:250 }); Save.givePack('prime', 1); if(s.chars.biff && !s.chars.biff.skins.includes('gold')){ s.chars.biff.skins.push('gold'); } UI.toast('Rookie Bundle unlocked!', 'gold', 'nuggets'); }
    else if(SEASON[id]){ if(Save.owns(id)){ UI.closeAll(); return; } Save.mockBuy({ id, nug:0, cp:true }); Save.ownSeason(id); UI.toast(`${SEASON[id].n} unlocked! Check your Packs.`, 'gold', 'star'); UI.flash(SEASON[id].accent, .5, 600); UI3.setTab(id); }
    else { const b = NUGGET_BUNDLES.find(x => x.id === id); Save.mockBuy(b); UI.toast(`+${b.nug} Nuggets (demo)`, 'gold', 'nuggets'); }
    Snd.play('buy'); UI.closeAll(); renderStore(); UI.updateHUD(); if(UI.cur === 'town') UI.renderTown();
  }

  /* ---------- MISSIONS ---------- */
  function openMissions(){
    const s = S(); let h = `<div class="stitle">Daily Missions</div><div class="sub" style="color:#7a6a8a">Free Nuggets, every day.</div>`;
    h += `<div class="panel row"><div class="grow"><b class="lil">Daily login</b><div class="mut">Show up, get paid.</div></div>${s.daily.login ? '<span class="tag" style="background:#3fd06a">CLAIMED ✓</span>' : `<button class="btn sm yellow" data-a="login">${ic('nuggets',18)}+${ECON.loginBonus}</button>`}</div>`;
    h += MISSIONS.map(m => { const p = s.daily.prog[m.id]||0, rd = Save.missionReady(m), cl = s.daily.claimed[m.id]; return `<div class="panel"><div class="row"><div class="grow"><b class="lil">${m.t}</b><div class="bar" style="margin-top:4px"><i style="width:${p/m.n*100}%"></i><span>${p}/${m.n}</span></div></div>${cl ? '<span class="tag" style="background:#3fd06a">DONE ✓</span>' : `<button class="btn sm ${rd?'yellow glow':'gray off'}" data-a="claim" data-id="${m.id}">${ic('nuggets',18)}+${m.nug}</button>`}</div></div>`; }).join('');
    h += `<div class="panel dark"><h3>🎖 Practice Day ${s.prac.last === Save.dayKey() ? '<span class="tag" style="background:#3fd06a">STAMPED</span>' : '<span class="tag" style="background:#e0781a">FINISH A GAME DAY</span>'}</h3><div class="mut">Finish one Game Day (win or lose) to stamp today. Every stamp is a <b>Veteran Day</b> for every character in town: <b>${s.prac.total}</b> so far. Rank 5 needs ${ECON.mastery.rank[3]}. One per calendar day, whatever you play, buy or skip.</div></div>`;
    h += `<div class="panel dark"><h3>Free-path income</h3><div class="mut">Roughly <b>50 Nuggets/day</b> from login + missions, plus first-clears, story chapters and monthly event stamps, plus a free pack every 8 hours and every 4 wins. See GAME_DESIGN.md for the full math.</div></div>`;
    UI.modal(h);
  }

  /* ---------- SETTINGS ---------- */
  function openSettings(){
    const s = S();
    const tg = (k, l) => `<div class="row" style="justify-content:space-between;margin:6px 0"><b class="lil">${l}</b><button class="btn sm ${s.set[k]?'green':'gray'}" data-a="toggle" data-id="${k}">${s.set[k] ? 'ON' : 'OFF'}</button></div>`;
    let h = `<div class="stitle">Settings</div><div class="panel">${tg('sfx','Sound effects')}${tg('music','Music')}${tg('vib','Vibration')}</div>`;
    h += `<div class="panel dark"><h3>Pitch / Judge tools</h3><div class="mut" style="margin-bottom:8px">Demo shortcuts so a reviewer can see everything fast. Not part of the shipping economy.</div><div class="row" style="flex-wrap:wrap;margin-bottom:6px"><button class="btn sm red" data-a="tevnow" data-id="storm">⛈️ Storm</button><button class="btn sm red" data-a="tevnow" data-id="raid">🧻 Raid</button><button class="btn sm yellow" data-a="tevnow" data-id="festival">🎪 Festival</button><button class="btn sm gray" data-a="tevnow" data-id="end">End event</button></div><div class="row" style="flex-wrap:wrap"><button class="btn sm purple" data-a="cheat" data-id="leg">Next pack: Legendary walkout</button><button class="btn sm red" data-a="cheat" data-id="myth">Next pack: MYTHIC walkout</button><button class="btn sm blue" data-a="cheat" data-id="epic">Next pack: Epic</button><button class="btn sm yellow" data-a="cheat" data-id="packs">+Packs</button><button class="btn sm yellow" data-a="cheat" data-id="nug">+1000 Nuggets</button><button class="btn sm green" data-a="cheat" data-id="res">Fill resources</button><button class="btn sm gray" data-a="cheat" data-id="time">Skip 4 hours</button><button class="btn sm gray" data-a="cheat" data-id="day">Skip 1 day</button><button class="btn sm gray" data-a="cheat" data-id="week">Skip 1 week</button><button class="btn sm purple" data-a="cheat" data-id="month">Jump to next month</button><button class="btn sm purple" data-a="calendar">Event calendar</button><button class="btn sm gray" data-a="cheat" data-id="realtime">Back to real time</button><button class="btn sm gray" data-a="cheat" data-id="league">Unlock all rivals</button></div><div class="mut" style="margin-top:8px">Game clock now: <b>${new Date(Save.now()).toDateString()}</b>${s.warp ? ' · time-travel used ' + s.warp + '×' : ''}. Events and Veteran Days follow this clock.</div></div>`;
    if(Save.owns('s2')) h += `<div class="panel"><div class="row" style="justify-content:space-between"><b class="lil">Town look</b><button class="btn sm ${UI.isNight() ? 'purple' : 'yellow'}" data-a="themetoggle">${UI.isNight() ? '🌙 Night Shift' : '☀️ Heights Day'}</button></div></div>`;
    h += `<div class="panel"><button class="btn red block sm" data-a="reset">Reset all progress</button><div class="mut" style="text-align:center;margin-top:8px">Hail Mary Heights · vertical slice · all art & sound generated in code</div></div>`;
    UI.modal(h);
  }

  /* ---------- TITLE + INTRO ---------- */
  function showTitle(onPlay){
    const t = $('#title'); t.style.display = 'block'; const s = S();
    const ids = ['terry','wanda','mayor','doc','biff'];
    t.innerHTML = `<div style="position:absolute;inset:0;background:linear-gradient(#6ec6ff 0%,#9be0ff 40%,#4fb85a 40.2%,#2f8a3f 100%)"></div>
      <div style="position:absolute;inset:0;background:repeating-conic-gradient(from 0deg at 50% 38%,rgba(255,255,255,.18) 0 6deg,transparent 6deg 18deg);animation:spin 40s linear infinite"></div>
      <div style="position:absolute;left:0;right:0;top:calc(7% + var(--safe-t));text-align:center">
        <div class="lil" style="font-size:20px;color:#fff;-webkit-text-stroke:4px #2a1a33;paint-order:stroke fill;letter-spacing:3px">★ ★ ★</div>
        <div class="lil" id="logo1" style="font-size:min(15vw,66px);line-height:.9;color:#ffd23a;-webkit-text-stroke:9px #2a1a33;paint-order:stroke fill;text-shadow:0 8px 0 #2a1a33;transform:rotate(-3deg);animation:popin .7s both">HAIL MARY</div>
        <div class="lil" style="font-size:min(17vw,76px);line-height:.95;color:#fff;-webkit-text-stroke:10px #2a1a33;paint-order:stroke fill;text-shadow:0 9px 0 #2a1a33;transform:rotate(-3deg);animation:popin .7s .15s both">HEIGHTS</div>
        <div class="stroke2 lil" style="margin-top:14px;font-size:17px;color:#fff;animation:fade 1s .6s both">Build the town. Build the team. Pull a legend.</div></div>
      <img src="${Art.ball(0)}" style="position:absolute;left:50%;top:41%;width:130px;animation:spin 6s linear infinite;filter:drop-shadow(0 8px 0 rgba(0,0,0,.25))">
      <div style="position:absolute;left:0;right:0;bottom:calc(150px + var(--safe-b));display:flex;justify-content:center;align-items:flex-end;gap:0;pointer-events:none">${ids.map((id,i) => `<img src="${Art.char(id)}" style="height:${i===2?200:150}px;margin:0 -12px;filter:drop-shadow(0 6px 0 rgba(0,0,0,.25));animation:bob2 ${2+i*.25}s ${i*.2}s ease-in-out infinite;z-index:${i===2?2:1}">`).join('')}</div>
      <div style="position:absolute;left:0;right:0;bottom:calc(46px + var(--safe-b));text-align:center"><button class="btn lg glow" id="playbtn" style="font-size:30px;padding:14px 44px">${s.stats.games || s.tut > 0 ? 'CONTINUE' : 'TAP TO PLAY'}</button><div class="stroke2 lil" style="margin-top:12px;font-size:12px;color:#fff;opacity:.9">Free to play · No pay-to-win · Odds always shown</div></div>`;
    $('#playbtn').onclick = () => { Snd.unlock(); Snd.play('stinger', 1); t.style.transition = 'opacity .4s'; t.style.opacity = 0; setTimeout(() => { t.style.display = 'none'; t.style.opacity = 1; onPlay(); }, 400); };
  }
  function intro(done){
    const pages = [
      ['Biff', 'COACH! Thank goodness you showed up. I\'m Biff. Our town\'s football team is me, three guys, and a very confused goose.', 'Uh... hi?'],
      ['Biff', 'Hail Mary Heights runs on <b>Bucks</b>, <b>Snacks</b> and <b>Hype</b>. Our buildings make them. Tap the floating bubbles to collect!', 'Got it'],
      ['Biff', 'Then we beat rival towns, rank up our players and pull <b>rare legends</b> from packs. Rare ones change how we actually <i>play</i>. Let\'s go!', 'Let\'s GO!'],
    ];
    let i = 0; (function next(){ if(i >= pages.length){ S().tut = 1; Save.save(); UI.updateHUD(); UI.positionHand(); done && done(); return; } const p = pages[i++]; UI.dialog('biff', p[0], p[1], p[2], next); })();
  }

  /* ---------- delegated actions ---------- */
  function onClick(a, id, t, e){
    const s = S();
    switch(a){
      case 'packopen': openPack(id); break;
      case 'packbuy': if(Save.buyPack(id)){ Snd.play('buy'); renderPacks(); UI.updateHUD(); UI.toast(`${PACKS[id].n} added!`, 'good', 'packs'); } else { Snd.play('error'); UI.toast(PACKS[id].cost.nuggets ? 'Not enough Nuggets. Earn free ones from missions!' : 'Not enough Bucks.', 'bad'); } break;
      case 'odds': oddsModal(id); break;
      case 'rival': { const rv = RIVAL_BY_ID[id]; if(!Save.unlocked(rv)){ Snd.play('error'); UI.toast('Beat the previous rival first!', 'bad', 'lock'); break; } selRival = rv; $$('.rv').forEach(r => r.classList.toggle('sel', r.dataset.rid === id)); renderKick(); Snd.play('tap'); break; }
      case 'kick': if(selRival) startMatch(selRival); break;
      case 'evkick': startMatch(null, Save.evCur()); break;
      case 'missions': openMissions(); break;
      case 'login': if(Save.loginBonus()){ Snd.play('coin'); UI.closeAll(); openMissions(); UI.updateHUD(); } break;
      case 'claim': if(Save.claimMission(MISSIONS.find(m => m.id === id))){ Snd.play('coin'); UI.closeAll(); openMissions(); UI.updateHUD(); } break;
      case 'settings': openSettings(); break;
      case 'toggle': s.set[id] = s.set[id] ? 0 : 1; if(id === 'sfx') Snd.on.sfx = !!s.set.sfx; if(id === 'music'){ Snd.setMusic(!!s.set.music); if(s.set.music) Snd.music('town'); } Save.save(); UI.closeAll(); openSettings(); break;
      case 'tevnow': { if(Save.s.tev.cur) Save.tevEnd(); if(id !== 'end' && !Save.tevStart(id, { force:true })) UI.toast('Needs at least one building.', 'bad'); UI.closeAll(); UI.go('town'); UI.renderTown(); break; }
      case 'cheat': Save.cheat(id); UI.toast('Done!', 'good'); Snd.play('coin'); UI.updateHUD(); if(UI.cur === 'packs') renderPacks(); break;
      case 'reset': if(confirm('Erase all progress?')) Save.reset(); break;
      case 'buyreal': checkout(id); break;
      case 'buynug': {
        if(id === 'crew'){ if(Save.pay({ nuggets:600 })){ Save.mockBuy({ id:'crew', nug:0 }); UI.toast('Third crew hired!', 'gold', 'cog'); renderStore(); UI.updateHUD(); Snd.play('buy'); } else { Snd.play('error'); UI.toast('Need 600 Nuggets.', 'bad'); } } break; }
      case 'confirmbuy': confirmBuy(id); break;
      default: UI3.onClick(a, id, t, e); break;
      case 'storeskin': { const [c, sk] = id.split('|'); if(Save.buySkin(c, sk)){ Snd.play('buy'); UI.toast('Skin unlocked!', 'gold', 'nuggets'); renderStore(); UI.updateHUD(); } else { Snd.play('error'); UI.toast('Not enough Nuggets.', 'bad'); } break; }
    }
  }
  const getSel = () => selRival;
  return { renderPacks, tickPacks, renderPlay, renderKick, renderStore, onClick, showTitle, intro, openMissions, openSettings, startMatch, openPack, openNext, getSel, setSel:r => { selRival = r; } };
})();
