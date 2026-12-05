/* ===== HAIL MARY HEIGHTS — UI part 3: seasons (store pages, ladders, story), the monthly event, Veteran Days ===== */
const UI3 = (() => {
  let tab = 's1', reader = null;
  const el = html => UI.el(html);
  const fmtLeft = sec => { const d = Math.floor(sec/86400), h = Math.floor(sec%86400/3600); return d >= 1 ? `${d}d ${h}h` : `${h}h ${Math.floor(sec%3600/60)}m`; };
  const rcount = sid => { const se = SEASON[sid]; return se.story ? se.story.chapters.filter((c, i) => Save.chapterRead(sid, i)).length : 0; };
  const sigLine = ch => { const t = sigText(ch, 0).replace(/\s+/g, ' '); return t.length > 118 ? t.slice(0, 116) + '…' : t; };
  const usd = n => '$' + n.toFixed(2);
  function setTab(t){ tab = t; UI2.setSel(null); if(UI.cur === 'play') UI2.renderPlay(); }
  function curTab(){ if(tab !== 'ev' && (!SEASON[tab] || !SEASON[tab].released)) tab = 's1'; return tab; }

  /* ---------- tabs ---------- */
  function tabsHTML(){
    const ev = Save.evCur(), t = curTab();
    const tabs = SEASONS.filter(se => se.released).map(se => ({ id:se.id, ic:se.icon, l:se.id === 's1' ? 'Heights League' : se.n, sub:Save.owns(se.id) ? (se.id === 's1' ? 'Season 1 · free' : 'Season ' + se.num + ' · owned') : `🔒 ${usd(se.usd)}`, c:se.accent }));
    tabs.push({ id:'ev', ic:ev.icon, l:ev.n, sub:'ends in ' + fmtLeft(Save.evSecsLeft()), c:ev.c });
    return `<div class="stabs">${tabs.map(x => `<div class="stab ${t === x.id ? 'on' : ''}" data-a="stab" data-id="${x.id}" style="--a:${x.c}"><span class="si">${x.ic}</span><b>${x.l}</b><small>${x.sub}</small></div>`).join('')}</div>`;
  }

  /* ---------- a season's ladder (or its locked teaser) ---------- */
  function seasonHTML(sid){
    const se = SEASON[sid], s = S(), tp = Save.teamPower();
    if(!Save.owns(sid)) return lockedHTML(se);
    let h = `<div class="sbanner" style="--a:${se.accent}"><div class="grow"><b>${se.icon} ${se.n}</b><small>${se.tagline}</small></div><button class="btn sm yellow" data-a="story" data-id="${sid}">📖 Story<small>${rcount(sid)}/${se.story.chapters.length}</small></button></div>`;
    se.rivals.forEach((rv, i) => {
      const lock = !Save.unlocked(rv), st = Save.stars(rv.id), rw = rivalReward(rv);
      const rp = rv.rating * 10, ratio = tp / rp, diff = ratio > 1.2 ? ['Easy','#2fb85a'] : ratio > .95 ? ['Fair','#e0a010'] : ratio > .75 ? ['Hard','#e06020'] : ['Brutal','#c0203a'];
      h += `<div class="rv ${lock ? 'lk' : ''} ${selOf() === rv ? 'sel' : ''}" data-a="rival" data-id="${rv.id}" data-rid="${rv.id}" data-i="${rv.idx}"><img class="bd" src="${Art.badge(rv)}"><div class="grow"><h4>${i + 1}. ${rv.name}</h4><div class="mut" style="font-size:11.5px;line-height:1.2">${lock ? 'Locked: beat ' + se.rivals[i - 1].name : rv.blurb}</div>
        <div class="row" style="margin-top:3px"><div class="stars">${[1,2,3].map(n => ic(n <= st ? 'star' : 'starOff')).join('')}</div><span class="tag" style="background:${diff[1]}">${diff[0]} · ${rp}</span><span class="mut" style="margin-left:auto;display:flex;gap:4px;align-items:center">${ic('bucks',16)}${fmtN(rw.bucks)}${ic('gear' + (rw.gear[0][0] + 1), 16)}</span></div>${rv.tactic ? `<div class="rvtac">⚑ ${TACTICS[rv.tactic].n}${Save.rivalBoost(rv.id) ? ' · <b style="color:#e0304f">RAIDING YOU (+' + Save.rivalBoost(rv.id) + ')</b>' : ''}</div>` : ''}</div>${lock ? `<div>${ic('lock', 28)}</div>` : `<button class="dosb" data-a="dossier" data-id="${rv.id}">📁</button>`}</div>`;
    });
    return h;
  }
  const selOf = () => UI2.getSel();
  function lockedHTML(se){
    if(!se.released) return `<div class="panel dark" style="text-align:center"><div style="font-size:46px">${se.icon}</div><b class="lil" style="font-size:20px">${se.n}</b><div class="mut">${se.teaser || 'Coming soon.'}</div></div>`;
    return `<div class="panel dark slocked" style="--a:${se.accent}"><div class="sban">${se.icon}</div><b class="lil" style="font-size:22px;display:block;text-align:center">${se.n}</b><div class="mut" style="text-align:center;margin:2px 0 8px">${se.tagline}</div>
      <div class="silh">${se.cast.map(id => `<img src="${Art.char(id)}">`).join('')}</div>
      <div class="mut" style="text-align:center;margin:6px 0 10px">${se.cast.length} new characters · ${se.rivals.length} new rival towns rated ${se.rivals[0].rating} to ${se.rivals[se.rivals.length - 1].rating} · an ${se.story.chapters.length + 1}-part story · a new look for your town</div>
      <div class="row"><button class="btn grow blue" data-a="seasonpage" data-id="${se.id}">See the season</button><button class="btn grow yellow" data-a="buyreal" data-id="${se.id}">${usd(se.usd)}</button></div></div>`;
  }

  /* ---------- the monthly event ---------- */
  function eventHTML(){
    const ev = Save.evCur(), E = Save.evS(), s = S(), top = EVENT_TRACK[EVENT_TRACK.length - 1].at;
    let h = `<div class="evcard" style="--c:${ev.c}"><div class="evhead"><div class="evi">${ev.icon}</div><div class="grow"><b class="lil">${ev.n}</b><small>${MONTHS[new Date(Save.now()).getMonth()]} event · ${fmtLeft(Save.evSecsLeft())} left</small></div><button class="btn sm gray" data-a="calendar">📅 Year</button></div>
      <div class="evtag">${ev.tag}</div><p>${ev.blurb}</p><div class="evrule"><b>THE RULE:</b> ${ev.rule}</div>
      <div class="bar y" style="margin:10px 0 4px"><i style="width:${Math.min(100, E.st/top*100)}%"></i><span>${E.st} / ${top} stamps · ${E.today}/${ECON.eventStampCap} today</span></div>
      <div class="evtrack">${EVENT_TRACK.map((t, i) => { const ok = E.st >= t.at, got = E.cl.includes(i); return `<div class="evm ${got ? 'got' : ok ? 'ok' : ''}"><div class="n">${t.at}</div><div class="r">${t.t}</div>${got ? '<div class="c">✓</div>' : ok ? `<button class="btn sm yellow glow" data-a="evclaim" data-id="${i}">CLAIM</button>` : '<div class="c">🔒</div>'}</div>`; }).join('')}</div>
      <div class="evprize"><img src="${Art.evDecor(ev.id)}"><div class="grow"><b>Town prize: ${ev.decor}</b><small>${s.decor[ev.id] ? 'Yours! It appears in your town every ' + MONTHS[ev.m] + '.' : 'Earn all ' + top + ' stamps. It returns to your town every ' + MONTHS[ev.m] + '.'}</small></div></div></div>`;
    return h;
  }
  function openCalendar(){
    const cur = new Date(Save.now()).getMonth();
    let h = `<div class="stitle">The Event Year</div><div class="sub" style="color:#7a6a8a">Same 12 events, every year, on the game clock. Each has its own goofy rules, look and prize.</div>`;
    h += EVENTS.map(ev => `<div class="panel evrow ${ev.m === cur ? 'now' : ''}" style="--c:${ev.c}"><div class="evi">${ev.icon}</div><div class="grow"><div class="row" style="gap:6px"><b class="lil" style="font-size:16px">${ev.n}</b><span class="tag" style="background:${ev.m === cur ? '#3fd06a' : '#5a4a86'}">${MON3[ev.m].toUpperCase()}${ev.m === cur ? ' · LIVE' : ''}</span></div><div class="mut" style="font-size:11.5px;line-height:1.2">${ev.rule}</div></div>${ev.m === cur ? '' : `<button class="btn sm gray" data-a="prevmonth" data-id="${ev.m}">Preview</button>`}</div>`).join('');
    h += `<div class="mut" style="text-align:center">Preview time-travels the game clock (a judge tool). Settings has “Back to real time”.</div>`;
    UI.modal(h);
  }

  /* ---------- store: seasons list + season page ---------- */
  function storeSeasons(){
    let h = `<div class="panel dark"><h3>Seasons <span class="tag" style="background:#e0781a">CONTENT PACKS</span></h3><div class="mut" style="margin-bottom:8px">Season 1 is free forever. Every later season is a content pack you buy once: new characters, a new rival ladder, a story, a new look.</div>`;
    h += SEASONS.map(se => { const own = Save.owns(se.id);
      return `<div class="srow" style="--a:${se.accent}" data-a="${se.released ? 'seasonpage' : 'noop'}" data-id="${se.id}"><div class="si">${se.icon}</div><div class="grow"><b class="lil">${se.n}</b><div class="mut">${se.released ? (se.free ? 'Free · the original 12' : `${se.cast.length} characters · ${se.rivals.length} rival towns · ${se.story.chapters.length + 1}-part story`) : (se.teaser || 'Coming soon')}</div></div><div>${own ? '<span class="tag" style="background:#3fd06a">OWNED ✓</span>' : se.released ? `<button class="btn sm yellow" data-a="seasonpage" data-id="${se.id}">${usd(se.usd)}</button>` : '<span class="tag" style="background:#5a4a86">SOON</span>'}</div></div>`; }).join('');
    return h + `</div>`;
  }
  function openSeasonPage(sid){
    const se = SEASON[sid], own = Save.owns(sid), night = se.theme && se.theme.id === 'night';
    let h = `<div class="shero" style="--a:${se.accent}${night ? ';background:linear-gradient(#0b1238,#2a1d6a 60%,#4a2f8a)' : ''}">${night ? '<div class="moon"></div><i class="st1">✦</i><i class="st2">✦</i><i class="st3">✦</i><i class="st4">✧</i>' : ''}<div class="sub1">${se.sub.toUpperCase()}</div><div class="sname">${se.n.replace('The ', 'THE<br>').toUpperCase()}</div><div class="stag">${se.tagline}</div>
      ${own ? `<div class="tag" style="background:#3fd06a;font-size:14px;height:26px;padding:0 14px">OWNED ✓</div>` : se.free ? '' : `<button class="btn lg yellow" data-a="buyreal" data-id="${sid}">Buy · ${usd(se.usd)}</button><div class="mut" style="color:#d8cbff;margin-top:4px">One-time purchase · yours forever</div>`}</div>`;
    if(se.perks && se.perks.length) h += `<div class="panel"><h3>What is inside</h3><ul class="perks">${se.perks.map(p => `<li>${p}</li>`).join('')}</ul></div>`;
    h += `<div class="panel dark"><h3>The cast</h3><div class="mut" style="margin-bottom:6px">${se.cast.length} new characters. Each one's mechanic is the joke. Rarer means a different <i>kind</i> of trick, not bigger numbers.</div>${se.cast.map(id => { const ch = CH[id], c = S().chars[id]; return `<div class="cast r${ch.rar}"><div class="art rbg${ch.rar}"><img src="${Art.char(id)}"></div><div class="grow"><div class="row" style="gap:5px;flex-wrap:wrap"><b class="lil" style="font-size:15px">${ch.short}</b><span class="rchip rc${ch.rar}">${RAR[ch.rar].n}</span><span class="tag" style="background:#3a2b60">${ch.pos}</span>${c ? '<span class="tag" style="background:#3fd06a">IN TOWN</span>' : ''}</div><div class="mut" style="font-size:11px;font-style:italic">${ch.title}</div><div class="cab"><b>${ch.ab.name}</b> · ${sigLine(ch)}</div><div class="cab aw"><b>Awakened: ${ch.aw.name}</b></div></div></div>`; }).join('')}</div>`;
    h += `<div class="panel"><h3>The ladder</h3><div class="mut" style="margin-bottom:6px">${se.rivals.length} new rival towns, rated ${se.rivals[0].rating} to ${se.rivals[se.rivals.length - 1].rating}. The finale is built for a fully maxed team.</div><div class="ladder2">${se.rivals.map((rv, i) => `<div class="lr"><img src="${Art.badge(rv)}"><b>${rv.name}</b><small>${rv.rating}</small></div>`).join('')}</div></div>`;
    h += `<div class="panel"><h3>The story: ${se.story.title}</h3>${se.story.chapters.map((c, i) => `<div class="chl"><span class="n">${i + 1}</span><b>${c.t}</b><small>beat ${se.rivals[c.rv].name}</small></div>`).join('')}</div>`;
    if(night) h += `<div class="panel dark"><h3>A new look</h3><div class="mut" style="margin-bottom:6px">Your whole town and the Palace of Pigskin under the floodlights, the moon out, the lamps lit, every match on a night field.</div><img src="${Art.stadium(4, true)}" style="width:100%;border-radius:12px;background:linear-gradient(#0b1238,#1d2a6a)"></div>`;
    h += `<div class="pledge"><b>Fair-Play promise</b>Every ${se.n.replace(/^The /, '')} character is earnable from free packs. Nothing in here can be bought to skip a Game Day or a Veteran Day. Bought once, yours forever.</div>`;
    if(own) h += `<button class="btn block green" data-a="seasongo" data-id="${sid}">Go to the ladder</button>`;
    else if(!se.free) h += `<button class="btn block yellow" data-a="buyreal" data-id="${sid}">Buy ${se.n} · ${usd(se.usd)}</button>`;
    UI.modal(h, { full:true });
  }

  /* ---------- story reader ---------- */
  function openStory(sid){
    const se = SEASON[sid], st = se.story; let h = `<div class="stitle">${st.title}</div><div class="sub" style="color:#7a6a8a">${se.n}: read a new chapter every time you beat a rival town for the first time.</div>`;
    if(sid === 's1') h += `<div class="chrow open board" data-a="board"><span class="n">🧵</span><div class="grow"><b>Terry's Board</b><small>${cluesFound()} of ${CLUES.length} clues about the Great Goose Incident</small></div><span class="tag" style="background:#e0302a">OPEN</span></div>`;
    h += `<div class="chrow open" data-a="chapter" data-id="${sid}|-1"><span class="n">★</span><div class="grow"><b>Prologue</b><small>How it starts</small></div><span class="tag" style="background:#3a86e8">READ</span></div>`;
    h += st.chapters.map((c, i) => { const open = Save.chapterOpen(sid, c), read = Save.chapterRead(sid, i); return `<div class="chrow ${open ? 'open' : 'lk'}" data-a="${open ? 'chapter' : 'noop'}" data-id="${sid}|${i}"><span class="n">${i + 1}</span><div class="grow"><b>${open ? c.t : '???'}</b><small>${open ? (read ? 'Read' : `New! +${c.nug} Nuggets`) : 'Beat ' + se.rivals[c.rv].name}</small></div>${open ? `<span class="tag" style="background:${read ? '#5a4a86' : '#e0781a'}">${read ? 'REREAD' : 'NEW'}</span>` : ic('lock', 24)}</div>`; }).join('');
    UI.modal(h);
  }
  function playChapter(sid, i){
    const st = SEASON[sid].story, title = i < 0 ? 'Prologue' : `Chapter ${i + 1}: ${st.chapters[i].t}`;
    const first = i < 0 ? !(Save.s.story[sid] && Save.s.story[sid].intro) : !Save.chapterRead(sid, i);
    UI.closeAll(); reader = { sid, i };
    const beats = sceneFor(sid, i); const head = i < 0 ? [] : [['title', `CHAPTER ${i + 1}`, st.chapters[i].t]];
    return Cinema.play(head.concat(beats.filter((b, k) => !(k === 0 && b[0] === 'title' && i >= 0 && sid !== 's1' && sid !== 's2')))).then(r => {
      reader = null;
      if(i >= 0){ const rr = Save.readChapter(sid, i); if(rr.first && rr.nug){ UI.toast(`Chapter read: +${rr.nug} Nuggets`, 'gold', 'nuggets'); Snd.play('coin'); } UI.updateHUD(); } else Save.readIntro(sid);
      if(first && r && r.after && Save.tevStart(r.after.type, { force:true, rv:r.after.rv })) UI.toast(`Meanwhile, back in town: ${TOWN_EV[r.after.type].icon} ${r.after.type === 'raid' ? 'a RAID!' : TOWN_EV[r.after.type].n + '!'}`, r.after.type === 'festival' ? 'gold' : 'bad');
      const nl = i >= 0 ? Object.entries(LORE).filter(([c, L]) => L.some(([k]) => k === loreKey(sid, i))).map(([c]) => CH[c].short) : [];
      if(first && nl.length) setTimeout(() => UI.toast(`📼 New backstory: ${nl.join(', ')}`, 'gold'), 900);
      if(UI.cur === 'play') UI2.renderPlay(); if(UI.cur === 'town') UI.renderTown(); openStory(sid);
    });
  }
  function drawReader(){
    const R = reader, host = $('#reader'); if(!host || !R) return; const [who, text] = R.lines[R.k], ch = CH[who], last = R.k >= R.lines.length - 1;
    host.innerHTML = `<div class="rdt">${R.title}</div><div class="rdb"><div class="rdw">${ch ? `<img src="${Art.char(who)}">` : `<div class="narr">📜</div>`}</div><div class="rdsay"><b>${ch ? ch.short : 'Narrator'}</b>${text}</div></div><div class="rdf"><div class="dots">${R.lines.map((_, j) => `<i class="${j <= R.k ? 'on' : ''}"></i>`).join('')}</div><button class="btn" data-a="storynext">${last ? 'Done' : 'Next ▸'}</button></div>`;
  }
  function nextStory(){
    const R = reader; if(!R) return; if(R.k < R.lines.length - 1){ R.k++; Snd.play('tap'); drawReader(); return; }
    UI.closeAll(); const sid = R.sid; reader = null;
    if(R.i >= 0){ const r = Save.readChapter(sid, R.i); if(r.first && r.nug){ UI.toast(`Chapter read: +${r.nug} Nuggets`, 'gold', 'nuggets'); Snd.play('coin'); } UI.updateHUD(); } else Save.readIntro(sid);
    UI2.renderPlay(); openStory(sid);
  }

  /* ---------- Veteran Days ---------- */
  const nextGate = cid => { const c = S().chars[cid], M = ECON.mastery, v = Save.vd(cid); const gates = [['Rank 3', M.rank[1]], ['Awaken', M.awaken], ['Rank 4', M.rank[2]], ['Signature 4', M.sig[3]], ['Rank 5 + Signature 5', M.rank[3]]].filter(g => g[1] > v); return gates[0]; };
  function seasoning(type, cid){
    const need = Save.vdNeed(type, cid), have = Save.vd(cid), left = need - have, what = type === 'rank' ? `Rank ${S().chars[cid].rank + 1}` : type === 'awaken' ? 'Awakening' : 'the next Signature level';
    return `<div class="season-gate"><div class="row" style="gap:6px"><span style="font-size:22px">🎖</span><div class="grow"><b class="lil">Seasoning: ${what} needs ${need} Veteran Days</b><div class="mut">${CH[cid].short} is at <b>${have} of ${need}</b>. ${left} more Practice Day${left > 1 ? 's' : ''}: finish a Game Day on ${left > 1 ? left + ' different days' : 'one more day'}.</div></div></div><div class="bar y" style="margin-top:6px"><i style="width:${have/need*100}%"></i><span>${have} / ${need} Veteran Days</span></div><div class="mut" style="margin-top:4px;text-align:center">No speed-up, pack or grind can make days pass faster. That is the point.</div></div>`;
  }
  function masteryPanel(cid){
    const M = ECON.mastery, v = Save.vd(cid), top = M.rank[3], c = S().chars[cid];
    const marks = [['R3', M.rank[1]], ['AWK', M.awaken], ['R4', M.rank[2]], ['SIG4', M.sig[3]], ['R5·SIG5', top]];
    return `<div class="panel"><h3>🎖 Veteran Days <small class="mut">${v >= top ? 'FULL MASTERY' : v + ' / ' + top}</small></h3><div class="vbar"><i style="width:${Math.min(100, v/top*100)}%"></i>${marks.map(([l, n]) => `<b class="${v >= n ? 'got' : ''}" style="left:${n/top*100}%"><em>${l}</em></b>`).join('')}</div>
      <div class="mut" style="margin-top:22px">${v >= top ? `<b style="color:#1c7a3a">${CH[cid].short} has seen it all.</b> Everything is unlocked: only Level, Snacks and spare copies stand between ${CH[cid].short} and a full max.` : `Each calendar day you finish a Game Day is a <b>Practice Day</b>, and every character in town earns a <b>Veteran Day</b>. ${nextGate(cid) ? `Next: <b>${nextGate(cid)[0]}</b> at ${nextGate(cid)[1]}.` : ''} Time can't be bought, skipped or ground.`}${c && c.vd0 > 0 ? ` <i>(${CH[cid].short} joined with a head start from the town's experience.)</i>` : ''}</div></div>`;
  }

  /* ---------- town chrome: event pill, theme toggle, event look ---------- */
  function townFX(w, add, H){
    const ev = Save.evCur(), s = S();
    if(s.decor[ev.id]) add(`<img class="evdecor" src="${Art.evDecor(ev.id)}" style="position:absolute;left:195px;top:${H - 150}px;width:104px;transform:translate(-50%,-100%);pointer-events:none">`);
  }
  function townChrome(){
    const t = $('#town'), s = S(), ev = Save.evCur(); if(!t) return;
    $$('#town > .evfx, #town > .evtint, #town > .evpill, #town > .themebtn').forEach(n => n.remove());
    if(s.tut < 9) return;
    t.insertAdjacentHTML('beforeend', `<div class="evtint" style="background:${ev.look.tint}"></div>`);
    if(!REDUCED) t.insertAdjacentHTML('beforeend', `<div class="evfx">${Array.from({ length:14 }, (_, i) => `<i style="left:${(i*37 + 6) % 96}%;font-size:${14 + (i % 4)*5}px;animation-duration:${7 + (i*3) % 6}s;animation-delay:${-(i*1.7) % 9}s">${ev.look.parts[i % ev.look.parts.length]}</i>`).join('')}</div>`);
    t.insertAdjacentHTML('beforeend', `<div class="evpill" data-a="goevent" style="--c:${ev.c}"><span>${ev.icon}</span><div><b>${ev.n}</b><small>LIVE · ${fmtLeft(Save.evSecsLeft())} left</small></div></div>`);
    if(Save.owns('s2')) t.insertAdjacentHTML('beforeend', `<button class="chipbtn themebtn" data-a="themetoggle" title="Town look">${UI.isNight() ? '☀️' : '🌙'}</button>`);
  }

  /* once a month, tell the player which event just went live (it follows the game clock, so time-travel tells it again) */
  function eventToast(){
    const s = S(), ev = Save.evCur(), k = 'evt_' + Save.evKey(); if(s.tut < 9 || s.seen[k]) return; s.seen[k] = 1; Save.save();
    UI.toast(`${ev.icon} <b>${ev.n}</b> is live! ${ev.tag}`, 'gold');
  }
  /* ---------- clicks ---------- */
  function onClick(a, id, t, e){
    switch(a){
      case 'stab': { const s = SEASON[id]; setTab(id); Snd.play('tap'); break; }
      case 'seasonpage': openSeasonPage(id); Snd.play('tap'); break;
      case 'seasongo': UI.closeAll(); UI.go('play'); setTab(id); break;
      case 'story': openStory(id); break;
      case 'chapter': { const [sid, i] = id.split('|'); playChapter(sid, +i); break; }
      case 'storynext': nextStory(); break;
      case 'board': Cinema.boardModal(cluesFound()); break;
      case 'dossier': openDossier(id); break;
      case 'evclaim': { const i = +id; if(Save.evtClaim(i)){ Snd.play('coin'); const tr = EVENT_TRACK[i]; UI.toast(`Event reward: ${tr.t}`, 'gold', 'star'); if(tr.decor) UI.toast(`${Save.evCur().decor} is now in your town!`, 'gold', 'town'); UI.updateHUD(); UI2.renderPlay(); } break; }
      case 'calendar': openCalendar(); break;
      case 'prevmonth': Save.previewMonth(+id); UI.closeAll(); eventToast(); UI.toast(`Game clock: ${new Date(Save.now()).toDateString()}`, 'gold', 'clock'); UI.updateHUD(); UI.renderTown(); UI2.renderPlay(); break;
      case 'goevent': UI.go('play'); setTab('ev'); break;
      case 'noop': Snd.play('tap'); break;
    }
  }
  function openDossier(id){
    const rv = RIVAL_BY_ID[id], D = DOSSIER[id] || [], st = Save.stars(id), got = [Save.unlocked(rv), Save.beaten(id), st >= 3];
    const T = rv.tactic && TACTICS[rv.tactic], cap = rv.capId && Rig.has(rv.capId);
    let h = `<div class="dos" style="--c:${rv.col[0]};--c2:${rv.col[1]}"><div class="dos-cap">${cap ? Rig.svg(rv.capId, { cls:'idle' }) : `<img src="${Art.badge(rv)}">`}</div><div class="grow"><small>TOWN DOSSIER</small><b>${rv.name}</b><i>${rv.team} · captain ${rv.capName || '?'}</i>${T ? `<div class="dos-tac">⚑ ${T.n}</div><p>${T.d}</p>` : ''}</div></div>`;
    h += D.map((t, i) => `<div class="panel dos-e ${got[i] ? '' : 'lk'}"><b class="lil">${['📂 File 1 · first meeting','📂 File 2 · beat them','📂 File 3 · three stars'][i]}</b><div class="mut">${got[i] ? t : ['Unlock this town to read.','Beat ' + rv.name + ' to read.','Three-star ' + rv.name + ' to read.'][i]}</div></div>`).join('');
    UI.modal(h, { full:true });
  }
  return { openDossier, eventToast, tab:curTab, setTab, tabsHTML, seasonHTML, eventHTML, storeSeasons, openSeasonPage, openStory, openCalendar, seasoning, masteryPanel, townFX, townChrome, onClick, playChapter };
})();
