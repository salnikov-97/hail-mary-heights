/* ===== HAIL MARY HEIGHTS — football engine ===== */
if(typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect){ CanvasRenderingContext2D.prototype.roundRect = function(x,y,w,h,r){ r = Math.min(r, w/2, h/2); this.moveTo(x+r,y); this.arcTo(x+w,y,x+w,y+h,r); this.arcTo(x+w,y+h,x,y+h,r); this.arcTo(x,y+h,x,y,r); this.arcTo(x,y,x+w,y,r); this.closePath(); }; }
const FB = (() => {
  const FW = 30, MG = 1.6, QT = 45, STEP = 1/60;
  const MY = { j:'#2f7be0', a:'#ffd23a', h:'#1f5fbf' };
  let G = null, cv, g, W, H, PX, DPR = 1, raf = 0, last = 0, ptr = null, heads = {}, acc = 0, uidc = 0;
  const wrap = $('#match'), hud = $('#mhud');
  const D = (a,b) => Math.hypot(a.x-b.x, a.y-b.y);
  const spdOf = st => 6.2 + st.spd*.034;

  /* ================= lifecycle ================= */
  async function start(ri, cb, opt = {}){
    const s = S(), ev = opt.event || null;
    let rv = typeof ri === 'object' && ri ? ri : typeof ri === 'string' ? RIVAL_BY_ID[ri] : RIVALS[ri];
    const rr = $('#phone').getBoundingClientRect(); W = rr.width; H = rr.height; DPR = Math.min(2, window.devicePixelRatio || 1);
    cv = $('#mc'); cv.width = W*DPR; cv.height = H*DPR; g = cv.getContext('2d'); g.setTransform(DPR,0,0,DPR,0,0); PX = W / (FW + MG*2);
    const pw = SLOTS.map(sl => s.lineup[sl] ? Save.charPower(s.lineup[sl]) : Save.rookie), avg = pw.reduce((a,b) => a+b, 0)/pw.length;
    if(ev){ /* an event Game Day: the rival is an all-star squad that scales to your team, so the event is fair at any level */
      const base = Math.round(Save.teamPower()/10*EVENT_GAME.ratio);
      rv = { id:'ev_'+ev.id, name:ev.n.replace(' Bowl','') + ' All-Stars', team:ev.n.replace(' Bowl','') + 'ers', rating:clamp(base, 38, 112), col:[ev.c, '#ffffff'], pass:.55, blitz:.2, season:'ev', idx:0, tier:4, event:true };
    }
    if(!ev && Save.rivalBoost && Save.rivalBoost(rv.id)) rv = Object.assign({}, rv, { rating:rv.rating + Save.rivalBoost(rv.id), raiding:true });
    if(!opt.bot && Save.useSpirit && Save.useSpirit()) opt.spirit = true;
    const theme = ev ? ev.look : (SEASON[rv.season] && SEASON[rv.season].theme) || null;
    G = { ri:rv, rv, ev, R:ev ? ev.rules : {}, look:ev ? ev.look : null, field:(theme && theme.field) || null, floods:!!(theme && theme.floodlights), cb, opt, bot:!!opt.bot, speed:opt.speed || 1, t:0, score:[0,0], q:1, qt:QT, poss:0, los:35, down:1, toGo:10, fdY:45, phase:'intro', timers:[], play:null, pops:[], parts:[], shake:0, slow:1, slowT:0, camY:35, camS:H*.6, stats:{ turn:0, td:0, sacks:0, ints:0 }, fill:Math.max(36, Math.round(avg*.86 + 3)), joy:null, heroes:{}, sit:{ biff:0 }, flus:0, drive:{ stopUsed:false, speedUsed:false, freeze:false, biffSurge:false }, half:{ 1:0, 2:0 }, rewound:false, tax:false, fifth:false, ot:false, otN:0, over:false, firstPlay:true, hints:{}, fgN:[0,0], evx:{ bagPoss:null, hearts:[0,0], prank:null }, accM:1, spdM:1, gravM:1, bigHead:1,
      mo:clamp(MOMENTUM.start + (opt.spirit ? 1 : 0), 0, MOMENTUM.max), fat:{}, sit2:{}, callHist:[], honks:0, pz:{ 1:0, 2:0 }, hotLeft:0, tac:ev ? null : (rv.tactic || null), aiCall:'bal', shownCall:'bal', oppKind:'quick', oppShown:'spread', keyed:null, rested:{} };
    if(G.tac === 'rain') G.accM = .72; if(G.tac === 'lowgrav') G.gravM = 1.15;
    G.heroes = {}; for(const sl of SLOTS){ const c = s.lineup[sl]; if(c){ G.heroes[sl] = c; heads[c] = await Art.img(Art.head(c, s.chars[c].skin)); } }
    buildAbilities(); if(G.R.prank) evQuarter(); if(G.has('wanda')) G.hotLeft = AB3.wanda.charges[G.sg('wanda')];
    wrap.classList.add('on'); $('#nav').style.display = 'none'; $('#hud').style.display = 'none'; hud.innerHTML = hudHTML();
    $('#mpause').onclick = pauseMenu; bindInput();
    Snd.music('match'); G.phase = 'intro';
    const scout = !opt.bot && G.tac && TACTICS[G.tac];
    if(scout) showScout(rv); else { showBanner('KICKOFF!', `vs ${rv.team}`, 1.6); Snd.play('whistle'); }
    after(scout ? 3.3 : 1.7, () => precall());
    last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
    if(opt.bot){ G.bot = true; }
    updHUD();
  }
  const after = (sec, fn) => G.timers.push({ left:sec, fn });
  /* ---------- v3: scouting report, Momentum, fatigue ---------- */
  function showScout(rv){
    const T = TACTICS[G.tac], img = Rig.has(rv.capId) ? Art.char(rv.capId) : Art.badge(rv);
    const box = UI.el(`<div class="scout" style="--c:${rv.col[0]};--c2:${rv.col[1]}"><div class="sc-cap"><img src="${img}"></div><div class="sc-body"><small>SCOUTING REPORT · ${rv.name.toUpperCase()}</small><b>${rv.capName || rv.team}</b><div class="sc-tac">${T.n}</div><p>${T.d}</p><em>Tap to kick off</em></div></div>`);
    hud.appendChild(box); Snd.play('stinger', 1); const kill = () => { if(box.parentNode){ box.classList.add('out'); setTimeout(() => box.remove(), 300); } };
    box.onclick = () => { kill(); const t = G.timers.find(x => x.left > .3 && G.phase === 'intro'); if(t) t.left = .3; };
    setTimeout(kill, 3200); after(3.0, () => { showBanner('KICKOFF!', `vs ${rv.team}`, 1.2); Snd.play('whistle'); });
  }
  const MO_ID = { biff:'biff', gus:'gus', pete:'pete', dale:'dale', horn:'tilly', nancy:'nancy', bat:'count', twins:'twins', mayor:'mayor', rewind:'doc' };
  function moCost(id){ if(id === 'stop') return AB3.wanda.stopMo; if(id === 'slow') return AB3.doc.slowMo; const c = MO_ID[id]; return c && AB3[c] ? AB3[c].mo || 0 : 0; }
  function moAdd(n, why){
    const o = G.mo; G.mo = clamp(G.mo + n, 0, MOMENTUM.max); if(G.mo === o || G.bot) return;
    const m = $('#mo'); if(m){ updMo(); m.classList.remove('up', 'dn'); void m.offsetWidth; m.classList.add(n > 0 ? 'up' : 'dn'); }
    if(why) popAt(15, G.los - dir()*3, (n > 0 ? '+' : '') + n + ' MOMENTUM' + (why ? ' · ' + why : ''), n > 0 ? '#7af0ff' : '#ff8aa0');
  }
  function updMo(){ const m = $('#mo'); if(!m) return; m.innerHTML = `<b>MOMENTUM</b>${Array.from({ length:MOMENTUM.max }, (_, i) => `<i class="${i < G.mo ? 'on' : ''}"></i>`).join('')}`; }
  const fatOf = c => G.fat[c] ?? 100;
  function tire(c, n){ if(c) G.fat[c] = clamp(fatOf(c) - n, 0, 100); }
  function fatigueAfter(P){
    const on = new Set(); for(const e of P.ents) if(e.team === 0 && e.hero && e.cid && !e.twin){ on.add(e.cid); tire(e.cid, e === P.carrier || e.carrying ? 12 : ['OL','QB','DL'].includes(e.role) ? 3 : 5); }
    for(const c of Object.values(G.heroes)) if(!on.has(c)){ G.fat[c] = clamp(fatOf(c) + (G.rested[c] ? 24 : 13), 0, 100); }
    G.rested = {};
  }
  function endMatch(forfeit){
    if(G.over) return; G.over = true; G.phase = 'over';
    const me = G.score[0], op = G.score[1], win = forfeit ? false : me > op;
    let out;
    if(G.ev){ out = Save.evtDone(win); out.ev = G.ev; out.rv = G.rv; }
    else out = forfeit ? Save.matchDone(G.rv, { me:0, opp:99, td:0 }) : Save.matchDone(G.rv, { me, opp:op, td:G.stats.td, turnovers:G.stats.turn });
    if(G.opt.bot){ const cb = G.cb; finishUI(); cb && cb(out); return; }
    Snd.play(win ? 'td' : 'boo'); if(win) Snd.roar(1);
    const rw = out.rw || { bucks:out.bucks, snacks:out.snacks, gear:[] }, st = out.stars || 0;
    const items = [`${ic('bucks',24)}${fmtN(rw.bucks)}`, `${ic('snacks',24)}${fmtN(rw.snacks)}`].concat(out.win ? [`${ic('hype',24)}${ECON.winHypeRefund}`] : []).concat(rw.gear.map(([t,q]) => `${ic('gear'+(t+1),24)}×${q}`));
    if(out.nuggets) items.push(`${ic('nuggets',24)}${out.nuggets}`);
    if(G.ev){ const E = Save.evS(); var evLine = out.stamp ? `<div class="tag" style="background:${G.ev.c};font-size:13px;height:26px;padding:0 12px">${G.ev.icon} EVENT STAMP +1 · ${E.st} total</div>` : `<div class="mut">${out.win ? 'Daily stamp limit reached: ' + ECON.eventStampCap + ' per day. Come back tomorrow!' : 'Win to earn an event stamp.'}</div>`; }
    const box = UI.el(`<div class="resultbox"><div class="rcard"><div class="big" style="color:${out.win?'#ffd23a':out.draw?'#fff':'#ff8aa0'}">${out.win ? 'VICTORY!' : out.draw ? 'DRAW' : 'DEFEAT'}</div>
      <div class="score"><div style="text-align:center"><small>HAIL MARY</small><span style="color:#2f7be0">${me}</span></div><span style="font-size:24px;color:#a898c0">–</span><div style="text-align:center"><small>${G.rv.team.toUpperCase()}</small><span style="color:#e0304f">${op}</span></div></div>
      ${G.ev ? '' : `<div class="row" style="justify-content:center;gap:4px">${[1,2,3].map(n => ic(n <= st ? 'star' : 'starOff', 40)).join('')}</div>`}
      <div class="mut" style="margin-top:2px">${G.ev ? '' : out.win ? (st === 3 ? 'FLAWLESS! Win by 8+ and allow 7 or less.' : st === 2 ? 'Strong win! Margin 8+ or hold them to 7.' : 'A win is a win. Go for margin 8+ or hold them to 7 for more stars.') : 'Upgrade your team and run it back.'}</div>
      <div class="rews">${items.map(x => `<div class="rew">${x}</div>`).join('')}</div>
      ${G.ev ? evLine : ''}${out.pack ? `<div class="tag" style="background:#e0781a;font-size:13px;height:24px;padding:0 12px">${ic('packs',18)} WIN METER: FREE GAME DAY PACK!</div>` : ''}
      <div class="row" style="margin-top:10px"><button class="btn grow lg" id="mdone">${out.win ? 'AWESOME' : 'CONTINUE'}</button></div></div></div>`);
    hud.appendChild(box);
    $('#mdone').onclick = () => { Snd.play('tap'); const cb = G.cb; finishUI(); cb && cb(out); };
  }
  function finishUI(){
    cancelAnimationFrame(raf); wrap.classList.remove('on'); hud.innerHTML = ''; $('#nav').style.display = ''; $('#hud').style.display = ''; wrap.style.transform = '';
    Snd.music('town'); G.over = true;
  }
  function pauseMenu(){
    if(G.over || G.phase === 'intro') return; G.paused = true;
    UI.modal(`<div class="stitle">Paused</div><button class="btn block green" data-a="fbresume" style="margin-bottom:8px">Resume</button><button class="btn block red" data-a="fbforfeit">Forfeit match</button>`, { center:true, onClose:() => { G.paused = false; last = performance.now(); } });
  }
  document.addEventListener('click', e => { const t = e.target.closest('[data-a]'); if(!t || !G) return; if(t.dataset.a === 'fbresume') UI.closeAll(); if(t.dataset.a === 'fbforfeit'){ UI.closeAll(); G.paused = false; endMatch(true); } });

  /* ================= abilities ================= */
  function buildAbilities(){
    G.ab = []; const s = S();
    const sig0 = c => (s.chars[c] ? s.chars[c].sig : 0);
    const add = (cid, id, kind, icon, name, o={}) => G.ab.push(Object.assign({ cid, id, kind, icon, name, cd:0, uses:99, armed:false }, o));
    const has = c => Object.values(G.heroes).includes(c), aw = c => !!(s.chars[c] && s.chars[c].awk), sg = c => sig0(c);
    G.has = has; G.aw = aw; G.sg = sg;
    if(has('biff')) add('biff', 'biff', 'pre', 'dumbbell', 'Protein');
    if(has('dottie')) add('dottie', 'dottie', 'pre', 'candy', 'Butterscotch', { uses:AB3.dottie.charges[sg('dottie')] });
    if(has('twins')) add('twins', 'twins', 'pre', 'twins', 'Twin Split');
    if(has('gus')) add('gus', 'gus', 'live', 'wetfloor', 'Wet Floor');
    if(has('pete')) add('pete', 'pete', 'live', 'pizza', 'Pizza');
    if(has('dale')) add('dale', 'dale', 'live', 'paw', 'Fetch!');
    if(has('wanda') && aw('wanda')) add('wanda', 'stop', 'live', 'stop', 'STOP!', { uses:1 });
    if(has('doc')){ add('doc', 'rewind', 'post', 'rewind', 'Rewind', { uses:1 }); if(aw('doc')) add('doc', 'slow', 'live', 'slow', 'Slow-mo', {}); }
    if(has('mayor')) add('mayor', 'mayor', 'pre', 'gavel', 'Decree', { uses:aw('mayor') ? 2 : 1, half:true });
    /* Season 2: The Night Shift */
    if(has('tilly')) add('tilly', 'horn', 'pre', 'horn', 'Air Horn');
    if(has('nancy')) add('nancy', 'nancy', 'live', 'syringe', 'Lullaby');
    if(has('count')) add('count', 'bat', 'special', 'bat', 'Bat Trick', { uses:aw('count') ? 2 : 1, half:true });
  }
  const batYards = () => CH.count.sig.vals[G.sg('count')];
  const abOf = id => G.ab.find(a => a.id === id);
  function abReady(a){
    const P = G.play, ph = G.phase;
    if(a.cd > 0 || a.uses <= 0) return false;
    if(!a.armed && moCost(a.id) > G.mo) return false;
    if(a.cid && G.heroes && !Object.values(G.heroes).includes(a.cid)) return false;
    switch(a.id){
      case 'dottie': return ph === 'precall' && G.poss === 0 && !G.pat && G.down === 4 && yToGoal() + 17 <= fgRange() + 6;
      case 'twins': return ph === 'precall' && G.poss === 0 && !G.pat && G.down < 4;
      case 'biff': return ph === 'precall' && G.poss === 0 && G.sit.biff === 0;
      case 'mayor': return ph === 'precall' && G.poss === 0 && !G.ot;
      case 'horn': return ph === 'precall' && G.poss === 0 && !G.pat;
      case 'nancy': { if(!(ph === 'live' && G.poss === 1 && P && P.carrier && !P.over && !P.syr)) return false; const src = P.ents.find(e => e.cid === 'nancy') || P.ents.filter(e => e.team === 0 && e.role === 'LB')[0]; return !!src && D(src, P.carrier) <= 9; }
      case 'bat': return ph === 'precall' && G.poss === 0 && !G.ot && !G.pat && G.down === 4 && G.toGo <= batYards();
      case 'gus': case 'dale': return ph === 'live' && G.poss === 1 && P && P.carrier && !P.over;
      case 'pete': return ph === 'live' && G.poss === 0 && P && P.pass && !P.over && !P.pizza;
      case 'stop': return ph === 'live' && G.poss === 0 && P && P.pass && !P.thrown && !P.over && !G.drive.stopUsed;
      case 'slow': return ph === 'live' && P && !P.over && G.slowT <= 0;
      case 'rewind': return ph === 'post' && !G.rewound && G.canRewind && G.rewindWindow;
    }
    return false;
  }
  function useAbility(id){
    const a = abOf(id); if(!a || !abReady(a)){ Snd.play('error'); return; }
    const P = G.play, hero = a.cid, sg = G.sg(hero), aw = G.aw(hero);
    const toggle = ['biff','horn','twins','dottie'].includes(id);
    if(!toggle && id !== 'mayor'){ G.mo -= moCost(id); tire(hero, 10); updMo(); G.stats.ab = G.stats.ab || {}; G.stats.ab[id] = (G.stats.ab[id]||0) + 1; }
    const say = () => { const ch = CH[hero]; UI.toast(`<b>${ch.short}:</b> ${pick(ch.lines)}`, '', ''); };
    switch(id){
      case 'biff': a.armed = !a.armed; Snd.play('ability'); popAt(G.los, 15, a.armed ? 'PROTEIN ARMED!' : 'disarmed', '#ffd23a'); updChips(); return;
      case 'twins': a.armed = !a.armed; Snd.play('sparkle'); popAt(G.los, 15, a.armed ? 'TWIN SPLIT ARMED!' : 'disarmed', '#ff9ec7'); updChips(); return;
      case 'dottie': a.armed = !a.armed; Snd.play('ability'); popAt(G.los, 15, a.armed ? 'BUTTERSCOTCH READY!' : 'disarmed', '#ffd23a'); updChips(); if(!G.bot) offenseCards(); return;
      case 'gus': {
        const c = P.carrier, r = aw ? 3.4 : 1.9; P.puddles.push({ x:clamp(c.x + c.vx*.35, 2, 28), y:c.y + P.d*-1*(c.vy>0?-1:1)*0 + Math.sign(c.vy || P.d)*2.8 + c.vy*.2, r, life:CH.gus.sig.vals[sg], slow:aw, who:[] });
        a.cd = CH.gus.ab.cd; Snd.play('slide'); popAt(c.x, c.y + 3, 'WET FLOOR!', '#6ed0ff'); say(); break; }
      case 'pete': {
        const w = P.ents.find(e => e.cid === 'pete' || e.slot === 'WR1'); const src = w || P.qb;
        const px = clamp(src.x + (src.x < 15 ? 3 : -3), 3, 27), py = src.y + P.d*8; P.pizza = { x:px, y:py, t:0, life:CH.pete.sig.vals[sg] + 0.5 };
        const half = G.q <= 2 ? 1 : 2, nLure = G.tac === 'gravy' ? 0 : Math.max(1, 2 - G.pz[half]); G.pz[half]++;
        const cands = P.ents.filter(e => e.team === P.df && ['CB','S','LB'].includes(e.role)).sort((a,b) => D(a,P.pizza) - D(b,P.pizza)).slice(0, nLure);
        cands.forEach(e => { e.lure = P.pizza; e.lureT = CH.pete.sig.vals[sg] + (aw ? 2 : 0); });
        if(!nLure) popAt(px, py + 2, 'NOT HUNGRY.', '#ffb0b0'); else if(nLure === 1) popAt(px, py + 2, 'they are getting full...', '#ffe0a0');
        if(aw && w) w.boost = 2;
        a.cd = CH.pete.ab.cd; Snd.play('pizza'); popAt(px, py, 'HOT DELIVERY!', '#ffc94a'); say(); break; }
      case 'dale': {
        const c = P.carrier; const n = aw ? 2 : 1;
        if(Math.random() < .15){ a.cd = CH.dale.ab.cd; Snd.play('bark'); popAt(c.x, c.y, 'SQUIRREL!! (Biscuit ran off)', '#ffb066'); updChips(); return; }
        for(let i=0;i<n;i++) P.dogs.push({ x:c.x + (i?4:-4), y:c.y - P.d*6 - i*2, hold:0, atk:null, t:CH.dale.sig.vals[sg] });
        a.cd = CH.dale.ab.cd; Snd.play('bark'); popAt(c.x, c.y, 'FETCH, BISCUIT!', '#ffb066'); say(); break; }
      case 'stop': {
        const q = P.qb; P.ents.filter(e => e.team === P.df && D(e, q) < 8).forEach(e => { e.frozen = 1.4; }); P.stopFx = { x:q.x, y:q.y, t:0 };
        a.uses--; G.drive.stopUsed = true; Snd.play('stop'); shake(14); popAt(q.x, q.y + 3, 'STOP!!', '#ff4d6d'); say(); break; }
      case 'slow': G.slowT = 2; G.slow = .55; a.cd = 3; Snd.play('rewind'); popAt(G.camY && P.carrier ? P.carrier.x : 15, P.carrier ? P.carrier.y : G.los, 'BORROWED TIME', '#8ad8ff'); say(); break;
      case 'rewind': doRewind(); say(); break;
      case 'mayor': if(G.mo < moCost('mayor')){ Snd.play('error'); return; } openDecree(); return;
      case 'horn': a.armed = !a.armed; Snd.play('ability'); popAt(G.los, 15, a.armed ? 'HORN ARMED!' : 'disarmed', '#ffd23a'); updChips(); return;
      case 'nancy': {
        const c = P.carrier, src = P.ents.find(e => e.cid === 'nancy') || P.ents.filter(e => e.team === 0 && e.role === 'LB')[0] || P.qb;
        P.syr = { x:src.x, y:src.y, c, t:0 }; a.cd = CH.nancy.ab.cd; Snd.play('bark'); popAt(src.x, src.y + 2, 'LULLABY SHOT!', '#7af0c0'); say(); break; }
    }
    a.used = true; updChips();
  }

  /* ================= match flow ================= */
  const dir = () => G.poss === 0 ? 1 : -1;
  const yToGoal = () => G.poss === 0 ? 110 - G.los : G.los - 10;
  const ownYd = () => G.poss === 0 ? G.los - 10 : 110 - G.los;
  const spotLabel = () => { const o = Math.round(ownYd()); return o === 50 ? '50' : o < 50 ? 'OWN ' + o : 'OPP ' + (100 - o); };
  function setDown(down, toGo){ const d = dir(); G.down = down; const g2 = yToGoal(); G.toGo = Math.min(toGo, Math.max(1, Math.round(g2))); G.fdY = G.los + d*G.toGo; G.goalToGo = G.toGo >= g2 - .5; }
  function precall(){
    if(G.over) return; G.phase = 'precall'; G.play = null; G.joy = null;
    if(G.R.bags){ if(G.poss === 0 && !G.pat && G.evx.bagPoss !== 0){ G.evx.bagPoss = 0; setUpFormation(); updHUD(); return openBags(); } if(G.poss === 1) G.evx.bagPoss = 1; }
    planAI(); setUpFormation(); updHUD();
    G.snapShot = { poss:G.poss, los:G.los, down:G.down, toGo:G.toGo, fdY:G.fdY, score:G.score.slice(), q:G.q, qt:G.qt, sit:{...G.sit}, flus:G.flus, drive:{...G.drive}, ab:G.ab.map(a => ({ cd:a.cd, uses:a.uses, armed:a.armed })), tax:G.tax };
    G.abHint = null;
    if(G.bot){ after(.05, () => botCall()); return; }
    if(G.poss === 0) offenseCards(); else defenseCards();
    updChips(); updMo(); hint(readText());
  }
  /* ---------- v3: AI plans, tells and reads ---------- */
  const DC_IDS = DCALLS.map(c => c.id), PL_IDS = PLAYS.map(p => p.id);
  const counterTo = kind => DC_IDS.slice().sort((a, b) => EDGE[kind][a] - EDGE[kind][b])[0];
  const bestVs = call => PL_IDS.slice().sort((a, b) => EDGE[b][call] - EDGE[a][call])[0];
  function favCall(){ const h = G.callHist.slice(-5); if(h.length < 2) return null; const n = {}; h.forEach(k => n[k] = (n[k] || 0) + 1); return Object.keys(n).sort((a, b) => n[b] - n[a])[0]; }
  function wpick2(w){ const ks = Object.keys(w), sum = ks.reduce((a, k) => a + w[k], 0); let r = Math.random()*sum; for(const k of ks){ r -= w[k]; if(r <= 0) return k; } return ks[0]; }
  function aiDefCall(){
    const rv = G.rv, t = G.tac, gl = yToGoal();
    if(t === 'wall' && gl < 25 && Math.random() < .7) return 'goal';
    if(t === 'butler'){ const f = favCall(); if(f && Math.random() < .6) return counterTo(f); }
    const bl = Math.min(.7, rv.blitz*(t === 'bigfoot' ? 2 : 1) + (t === 'overtime' && G.q >= 4 ? .15 : 0));
    if(Math.random() < bl) return 'blitz';
    return wpick2({ bal:.36, shell:.2 + (G.toGo > 10 ? .25 : 0), spy:.16, goal:.12 + (G.toGo <= 3 ? .35 : 0) + (gl < 8 ? .3 : 0) });
  }
  function aiOffKind(){
    const rv = G.rv, pass = Math.max(rv.pass, .45), deepW = G.tac === 'rocket' ? .45 : .22;
    if(Math.random() < pass) return wpick2({ quick:.45, deep:deepW, screen:.16, pa:.14 });
    return wpick2({ run:.62, option:.2, pa:.1 });
  }
  function planAI(){
    if(G.pat){ G.aiCall = 'goal'; G.shownCall = 'goal'; return; }
    const dg = G.rv.disguise || .2;
    if(G.poss === 0){ G.aiCall = aiDefCall(); G.shownCall = Math.random() < dg ? pick(DC_IDS.filter(c => c !== G.aiCall)) : G.aiCall; G.jam = G.tac === 'brass' && Math.random() < .5; }
    else { G.oppKind = aiOffKind(); const heavy = !!RUNISH[G.oppKind]; G.oppShown = (Math.random() < dg ? !heavy : heavy) ? 'heavy' : 'spread'; G.jam = false; }
  }
  const LOOKS = { blitz:'Linebackers creeping up to the line. Blitz?', bal:'Corners pressed tight on your receivers. Man coverage?', shell:'Safeties way back deep. Deep zone?', spy:'A linebacker parked over your QB, staring. QB spy?', goal:'Eight in the box. They are selling out on the run.' };
  function readText(){
    if(G.pat) return 'Extra point time!'; if(G.down === 4 && G.poss === 0) return '';
    const terry = G.has('terry') && G.aw('terry');
    if(G.poss === 0){
      if(G.jam) return '♪♪ OOMPAH OOMPAH ♪♪ The tubas are too loud to read the defense!';
      if(terry) return `TERRY: It's ${DCALLS.find(c => c.id === G.aiCall).n}. I KNEW IT! Call ${PLAYS.find(p => p.id === bestVs(G.aiCall)).n}.`;
      return 'LOOK: ' + LOOKS[G.shownCall] + (G.firstPlay ? ' Pick the play that beats it.' : '');
    }
    const pr = Math.round(G.rv.pass*100);
    if(terry) return `TERRY: ${G.rv.team} are running ${PLAYS.find(p => p.id === G.oppKind).n}! I KNEW IT!`;
    return (G.oppShown === 'heavy' ? 'READ: Heavy I-formation, tight end in. Run or play action?' : 'READ: Spread shotgun, receivers wide. Pass likely.') + ` (${G.rv.team} pass ${pr}%)` + (G.firstPlay ? ' Drag your defenders to position them.' : '');
  }
  function offenseCards(){
    const row = $('#callrow'), d = dir(), gl = yToGoal();
    const card = (id, t, sub, ic2, cls='') => `<div class="pcard ${cls}" data-pc="${id}"><div class="pi">${ic(ic2, 26)}</div>${t}<small>${sub}</small></div>`;
    if(G.pat){ row.innerHTML = card('patk', 'KICK', '+1 point, safe', 'football', 'green') + card('pat2', 'GO FOR 2', 'Run it in from the 3', 'juke', 'red'); return; }
    if(G.down === 4 && !G.ot){
      const fgD = gl + 17, range = fgRange();
      const bat = abOf('bat'), batOK = bat && abReady(bat);
      const dot = abOf('dottie'), dotOn = dot && dot.armed;
      row.innerHTML = (batOK ? card('bat', 'BAT TRICK', `+${batYards()} yd · ${moCost('bat')}⚡${G.floods || G.tac === 'night' ? '' : ' · may sunburn'}`, 'bat', 'purple') : card('punt', 'PUNT', 'Flip the field', 'football', 'blue')) + (fgD <= range ? card('fg', 'FIELD GOAL', `${Math.round(fgD)} yd${dotOn ? ' · butterscotch!' : ''}`, 'candy', 'green') : '') + card('quick', 'GO: SLANT', `${G.toGo} to go`, 'lateral', 'red') + card('run', 'GO: DIVE', `${G.toGo} to go`, 'juke', 'yellow'); if(batOK) hint('The Count can turn into a BAT for ' + moCost('bat') + ' Momentum!'); return;
    }
    const last = G.q === 4 && G.qt < 10 && G.score[0] < G.score[1] && gl > 28;
    row.innerHTML = `<div class="pgrid">${PLAYS.map(p => card(p.id, p.n, p.sub, p.ic, p.cls + (G.keyed === p.id ? ' keyed' : ''))).join('')}</div>` + (last ? card('deep', 'HAIL MARY', 'One last prayer', 'star', 'blue wide') : '');
  }
  function defenseCards(){
    const row = $('#callrow'), rv = G.rv;
    const card = (id, t, sub, ic2, cls='') => `<div class="pcard ${cls}" data-dc="${id}"><div class="pi">${ic(ic2, 26)}</div>${t}<small>${sub}</small></div>`;
    row.innerHTML = `<div class="pgrid d5">${DCALLS.map(c => card(c.id, c.n, c.sub, c.ic, c.cls)).join('')}</div>`;
  }
  function choose(id){
    if(G.phase !== 'precall') return; Snd.unlock();
    $('#callrow').innerHTML = ''; hint('');
    if(id === 'bat') return doBat();
    if(id === 'punt') return doPunt(G.poss);
    if(id === 'fg') return doFG(G.poss);
    if(id === 'patk') return doPAT(true);
    if(id === 'pat2'){ G.pat2 = true; G.pat = false; G.los = G.poss === 0 ? 107 : 13; setDown(1, 3); setUpFormation(); return startPlay(Math.random() < .5 ? 'quick' : 'run'); }
    startPlay(id);
  }
  function startPlay(kind, call){
    G.phase = 'live'; G.firstPlay = false; Snd.play('hike');
    newPlay(kind, call); updChips();
    const off0 = G.poss === 0, k = off0 ? (kind === 'run' ? 'run' : 'pass') : 'def';
    if(!G.hints[k] && !G.opt.bot){ G.hints[k] = 1; hint(k === 'pass' ? (G.has('wanda') ? 'TAP a receiver to throw, or DRAG from one to redraw his route (Wanda)!' : 'TAP a receiver to throw! Rings show who is open. Red ! = pass rusher.') : k === 'run' ? 'DRAG to steer the runner. TAP to JUKE a defender!' : 'DRAG to steer the green-arrow defender. TAP to DIVE and tackle!'); after(4.2, () => hint('')); }
  }

  /* ---------- formation / play setup ---------- */
  function heroOf(slot){ const c = G.heroes[slot]; if(!c) return null; if(c === 'biff' && G.sit.biff > 0) return null; if(c === 'gerald' && G.sit2.gerald > 0) return null;
    if(slot !== 'K' && fatOf(c) < 20 && G.phase !== 'kick'){ if(!G.rested[c] && !G.bot && !G.restTold){ G.restTold = 1; UI.toast(`<b>${CH[c].short}</b> is gassed: a Rookie subs in for a play.`); } G.rested[c] = true; return null; }
    const st = { spd:Save.stat(c,'spd'), skl:Save.stat(c,'skl'), pwr:Save.stat(c,'pwr') }, f = fatOf(c);
    if(f < 50){ const k = (50 - f)/50; st.spd -= 9*k; st.skl -= 7*k; st.pwr -= 4*k; }
    return { cid:c, st, tired:f < 38 }; }
  function genSt(team, bonus = 0){ const b = (team === 0 ? G.fill : G.rv.rating) + bonus; return { spd:b + rndi(-3,3), skl:b + rndi(-3,3), pwr:b + rndi(-3,3) }; }
  function mkEnt(team, role, slot, x, y, d, forceGen){
    const hr = team === 0 && slot && !forceGen ? heroOf(slot) : null;
    const st = hr ? hr.st : genSt(team, role === 'QB' && team === 1 ? 6 : 0);
    return { id:++uidc, team, role, slot, x, y, vx:0, vy:0, st, cid:hr ? hr.cid : null, hero:!!hr, tired:!!(hr && hr.tired), sp:spdOf(st), stun:0, slow:1, shrug:0, evade:0, frozen:0, free:false, eng:null, route:[], lure:null, lureT:0, ph:Math.random()*6, boost:0, face:d, tkCd:0, lat:false };
  }
  function setUpFormation(){
    const P = (G.fmt = { ents:[] }), d = dir(), los = G.los, off = G.poss, df = 1 - off;
    const E = P.ents;
    const o = (role, slot, x, dy) => E.push(mkEnt(off, role, slot, x, los - d*dy, d));
    const df_ = (role, slot, x, dy) => E.push(mkEnt(df, role, slot, x, los + d*dy, d));
    o('QB','QB',15,4.4); o('RB','RB',off === 0 ? 18 : 12,3.4); o('WR','WR1',3,.6); o('WR','WR2',27,.6); o('TE','TE',21.6,.6);
    [11.2,13.4,16.6,18.8].forEach(x => o('OL', null, x, .6));
    df_('DL','DL',11.6,1.1); df_('DL',null,15,1.1); df_('DL',null,18.4,1.1);
    df_('LB','LB',9.5,4.4); df_('LB',null,20.5,4.4);
    df_('CB','DB1',3.5,6.5); df_('CB','DB2',26.5,6.5);
    df_('S',null,10,13); df_('S',null,20,13);
    /* v3 tells: the offense's formation hints at its play, the defense's alignment at its call (both may be disguised) */
    const get = (t, sl, role, i = 0) => sl ? E.find(e => e.team === t && e.slot === sl) : E.filter(e => e.team === t && e.role === role)[i];
    if(off === 1 && G.phase !== 'intro'){ const heavy = G.oppShown === 'heavy', w1 = get(1, 'WR1'), w2 = get(1, 'WR2'), rb = get(1, 'RB'), te = get(1, 'TE');
      if(heavy){ w1.x = 6.5; w2.x = 23.5; rb.x = 15; rb.y = los - d*6.6; te.x = 19.8; } else { w1.x = 1.8; w2.x = 28.2; rb.x = 12.2; } }
    if(off === 0 && !G.pat){ const c = G.shownCall, lb = [get(1, null, 'LB', 0), get(1, null, 'LB', 1)], sa = [get(1, null, 'S', 0), get(1, null, 'S', 1)], cb = [get(1, null, 'CB', 0), get(1, null, 'CB', 1)];
      const at = (e, dy) => { if(e) e.y = los + d*dy; };
      if(c === 'blitz'){ lb.forEach(e => at(e, 2.1)); sa.forEach(e => at(e, 9.5)); }
      else if(c === 'shell'){ sa.forEach(e => at(e, 17)); cb.forEach(e => at(e, 9)); }
      else if(c === 'bal'){ cb.forEach(e => at(e, 2.4)); }
      else if(c === 'spy'){ if(lb[0]){ lb[0].x = 15; at(lb[0], 6); } }
      else if(c === 'goal'){ sa.forEach(e => { at(e, 6); e.x = e.x < 15 ? 12 : 18; }); lb.forEach(e => at(e, 3)); } }
    G.ents = E; G.camTarget = los;
  }
  function newPlay(kind, call){
    const d = dir(), los = G.los, off = G.poss, df = 1 - off;
    G.ents.forEach(e => { e.face = off === e.team ? d : -d; });
    const P = G.play = { kind, d, off, df, startOff:off, t:-.35, ents:G.ents, pass:['quick','deep','screen','pa'].includes(kind), run:kind === 'run' || kind === 'option', thrown:false, over:false, carrier:null, ball:null, qb:null, pairs:[], puddles:[], dogs:[], pizza:null, hot:0, hotMax:0, call:call || 'bal', result:null, firstEnt:null, blitz:[], gain:0, twin:null, swapUsed:false, stopFx:null, lat:0, snapT:0, contactT:0 };
    P.qb = G.ents.find(e => e.team === off && e.role === 'QB'); P.rb = G.ents.find(e => e.team === off && e.role === 'RB');
    const E = G.ents, rec = r => E.find(e => e.team === off && e.slot === r), wr1 = rec('WR1'), wr2 = rec('WR2'), te = rec('TE');
    /* defensive call: decided pre-snap (planAI); the owls may read you, a rewound play is remembered */
    if(off === 0){ P.call = G.pat ? 'goal' : G.aiCall || 'bal'; if(G.tac === 'owls' && Math.random() < .25 && !G.pat){ P.call = counterTo(kind); P.owl = true; } }
    else P.call = call || 'bal';
    P.edge = (EDGE[kind] && EDGE[kind][P.call]) || 0;
    if(off === 0 && G.keyed && G.keyed === kind){ P.edge -= .6; P.keyedHit = true; } if(off === 0) G.keyed = null;
    if(off === 0) G.callHist.push(kind);
    if(!G.bot && !G.pat && Math.abs(P.edge) >= .4) after(.15, () => { if(!G.play || G.play !== P) return; const good = (off === 0) === (P.edge > 0);
      const msg = off === 0 ? (P.edge > 0 ? `GOOD CALL! vs ${DCALLS.find(c => c.id === P.call).n}` : P.keyedHit ? 'THEY REMEMBER THAT ONE!' : P.owl ? 'WHO? WHO? THE OWLS READ IT!' : `THEY READ IT! (${DCALLS.find(c => c.id === P.call).n})`) : (P.edge < 0 ? `READ IT! ${PLAYS.find(p => p.id === kind).n} STUFFED?` : `FOOLED: ${PLAYS.find(p => p.id === kind).n}!`);
      popAt(15, G.los + d*7, msg, good ? '#9bff9b' : '#ff8aa0'); });
    /* routes */
    const R = (e, pts) => { let x = e.x, y = e.y; e.route = pts.map(([dx,dy]) => { x = clamp(x + dx, .9, 29.1); y += d*dy; return { x, y }; }); };
    const side = e => e.x < 15 ? 1 : -1;
    if(kind === 'quick'){ R(wr1, [[side(wr1)*6,6],[side(wr1)*2,9]]); R(wr2, [[0,7],[side(wr2)*-0.5,-1.5],[0,5]]); R(te, [[side(te)*4,1.5],[side(te)*3,4]]); R(P.rb, [[side(P.rb)*-5,.5],[side(P.rb)*-4,4]]); }
    else if(kind === 'deep'){ R(wr1, [[1,16],[2,12]]); R(wr2, [[0,9],[-8,12],[-2,8]]); R(te, [[-5,8],[-8,3]]); R(P.rb, [[side(P.rb)*3,1.2],[side(P.rb)*2,4]]); }
    else if(kind === 'screen'){ const sd = side(P.rb); R(P.rb, [[sd*-6.5,-1.6],[sd*-3,.6],[0,3]]); R(wr1, [[0,13],[0,10]]); R(wr2, [[0,13],[0,10]]); R(te, [[side(te)*3,1],[side(te)*2,2]]); P.screen = true; }
    else if(kind === 'pa'){ R(wr1, [[2,10],[side(wr1)*-9,8]]); R(wr2, [[0,18],[0,8]]); R(te, [[side(te)*-6,7],[side(te)*-5,5]]); R(P.rb, [[side(P.rb)*1.5,1],[side(P.rb)*-6,2]]); P.fake = true; }
    else if(kind === 'option'){ P.rb.route = []; R(wr1, [[0,6],[0,4]]); R(wr2, [[0,6],[0,4]]); P.keeper = true; }
    else { P.rb.route = []; }
    /* twins clone */
    const twA = abOf('twins'); let twinSplit = false; if(twA && twA.armed && off === 0 && P.pass){ twA.armed = false; twinSplit = true; G.mo -= moCost('twins'); tire('twins', 6); updMo(); }
    if(off === 0 && P.pass && twinSplit && (wr1.cid === 'twins' || wr2.cid === 'twins')){
      const base = wr1.cid === 'twins' ? wr1 : wr2, tw = mkEnt(0, 'WR', 'TW', clamp(30 - base.x, 2, 28), los - d*.6, d, true); tw.st = { ...base.st }; tw.sp = base.sp; tw.cid = 'twins'; tw.hero = true; tw.twin = true;
      tw.route = base.route.map(p => ({ x:clamp(30 - p.x, .9, 29.1), y:p.y })); E.push(tw); P.twin = tw;
      const defender = E.find(e => e.team === df && e.role === 'S'); if(defender) defender.cover = tw; 
      popAt(15, los + d*4, 'TWIN THREAT!', '#ff9ec7'); Snd.play('sparkle'); const tt = G.sg('twins');
    }
    /* assign covers */
    P.cover = new Map();
    E.filter(e => e.team === df && e.role === 'CB').forEach(cb => { const t = [wr1, wr2].sort((a,b) => Math.abs(a.x - cb.x) - Math.abs(b.x - cb.x))[0]; cb.cover = t; });
    const lbs = E.filter(e => e.team === df && e.role === 'LB'); if(lbs[0]) lbs[0].cover = te; if(lbs[1]) lbs[1].cover = P.rb;
    E.filter(e => e.team === df && e.role === 'S').forEach((s, i) => { if(!s.cover) s.cover = i ? wr2 : wr1; s.zone = true; });
    if(P.twin){ const s = E.filter(e => e.team === df && e.role === 'S')[0]; if(s) s.cover = P.twin; }
    /* In a Pickle: the best hero receiver draws a safety on top of his corner */
    if(off === 0 && P.pass && G.tac === 'pickle'){ const star = [wr1, wr2, te, P.twin].filter(Boolean).sort((a, b) => (b.hero ? b.st.skl : 0) - (a.hero ? a.st.skl : 0))[0]; const sf = E.filter(e => e.team === df && e.role === 'S').sort((a, b) => D(a, star) - D(b, star))[0]; if(star && sf){ sf.cover = star; sf.zone = false; P.pickled = star; } }
    /* calls shape the defense: a spy mirrors the QB, a run stop crashes the box */
    if(P.call === 'spy'){ const sp = lbs[0]; if(sp){ sp.spy = true; sp.cover = null; } }
    if(P.call === 'goal'){ E.filter(e => e.team === df && (e.role === 'S' || e.role === 'LB')).forEach(e => { e.crash = true; }); }
    if(P.fake) E.filter(e => e.team === df && (e.role === 'LB' || e.role === 'S') && !['spy','shell'].includes(P.call)).forEach(e => { e.bite = .75; });
    if(off === 0 && G.has('wanda')){ P.hotMax = G.hotLeft; }
    /* abilities pre-snap */
    const biff = abOf('biff');
    if(biff && biff.armed && kind === 'run' && P.rb.cid === 'biff'){ P.rb.shrug = CH.biff.sig.vals[G.sg('biff')]; P.biffUsed = true; biff.armed = false; G.mo -= moCost('biff'); tire('biff', 10); updMo(); popAt(P.rb.x, P.rb.y, 'PROTEIN RUSH!', '#ffd23a'); Snd.play('ability'); }
    if(off === 0 && P.rb.cid === 'biff' && G.drive.biffSurge) P.rb.boost = 99;
    if(off === 0 && G.drive.rush) E.filter(e => e.team === 0).forEach(e => { e.boost = 99; });
    const horn = abOf('horn');
    if(horn && horn.armed && off === 0){ const T = CH.tilly.sig.vals[G.sg('tilly')]*(G.honks >= 2 ? .5 : 1), aw = G.aw('tilly'); G.honks++; G.mo -= moCost('horn'); tire('tilly', 8); updMo(); if(G.honks === 3) after(.6, () => popAt(15, G.los + d*6, 'EARPLUGS IN. Half the flinch.', '#ffd0a0'));
      E.filter(e => e.team === df && ['DL','LB'].includes(e.role)).forEach(e => { e.stun = Math.max(e.stun, T); e.horn = 1; });
      if(aw){ E.filter(e => e.team === df && e.role === 'S').forEach(e => { e.stun = Math.max(e.stun, T/2); }); const tl = E.find(e => e.cid === 'tilly'); if(tl) tl.boost = 4; }
      horn.armed = false; horn.cd = CH.tilly.ab.cd + 1; popAt(15, los + d*2, 'HOOOONK!!', '#ffd23a'); Snd.play('stop'); shake(12); }
    if(G.ev) evSpawn(P);
    if(off === 0 && G.flus > 0 && false){}
    /* blitzers */
    const rush = E.filter(e => e.team === df && e.role === 'DL'); P.rushers = rush.slice();
    if(P.call === 'blitz'){ lbs.forEach(l => { l.blitz = true; P.rushers.push(l); }); }
    if(P.call === 'blitz' && off === 1){ const s = E.find(e => e.team === df && e.role === 'S'); }
    P.rushers.forEach(r => { r.rush = true; });
    /* OL */
    P.ol = E.filter(e => e.team === off && e.role === 'OL');
    G.snapShot && (G.snapShot.kind = kind);
    if(off === 1) P.oppChoice = null;
    P.qb.holding = true; if(kind === 'run'){ P.qb.holding = true; }
    if(G.has('terry') && off === 0 && G.aw('terry')) P.reveal = true;
    if(P.rb.cid === 'biff' && G.sit.biff === 0){}
  }

  /* ================= play simulation ================= */
  function stepPlay(dt){
    const P = G.play; if(!P || P.over) return; P.t += dt; if(P.t < 0) return;
    if(!P.snapT){ P.snapT = 1; }
    const t = P.t, d = P.d, E = P.ents, off = P.off, df = P.df;
    if(!G.drive.freeze && !G.ot || G.ot) { if(!G.drive.freeze) G.qt -= dt; }
    for(const e of E){ e.stun = Math.max(0, e.stun - dt); e.frozen = Math.max(0, e.frozen - dt); e.evade = Math.max(0, e.evade - dt); e.boost = e.boost > 0 && e.boost < 50 ? e.boost - dt : e.boost; e.tkCd = Math.max(0, e.tkCd - dt); e.jukeCd = Math.max(0, (e.jukeCd||0) - dt); e.noJuke = Math.max(0, (e.noJuke||0) - dt); if(e.lureT > 0){ e.lureT -= dt; if(e.lureT <= 0) e.lure = null; } e.slow = Math.min(1, e.slow + dt*1.2);
      if(e.asleep > 0) e.asleep = Math.max(0, e.asleep - dt);
      if(e.drowsy > 0){ e.drowsy -= dt; e.slow = Math.min(e.slow, .55); if(e.drowsy <= 0){ const sl = CH.nancy.sig.vals[G.sg('nancy')]; e.stun = Math.max(e.stun, sl); e.asleep = sl; popAt(e.x, e.y + 2, 'ZZZZZ...', '#bfa8ff'); Snd.play('rewind');
        if(G.aw('nancy')) for(const o of E) if(o.team === e.team && o !== e && D(o, e) < 6) o.dozeT = 2.5; } }
      if(e.dozeT > 0){ e.dozeT -= dt; e.slow = Math.min(e.slow, .55); }
      if(e.slowT > 0){ e.slowT -= dt; e.slow = Math.min(e.slow, .5); } }
    if(P.syr){ P.syr.t += dt; const c = P.syr.c; if(P.syr.t > .35){ if(c && !P.over){ if(c.evade > 0){ popAt(c.x, c.y + 2, 'DODGED THE SHOT!', '#ffb0b0'); } else { c.drowsy = .8; popAt(c.x, c.y + 2, 'DROWSY...', '#7af0c0'); Snd.play('bark'); } } P.syr = null; } }
    if(G.ev) evStep(P, dt);
    /* puddles */
    for(const pd of P.puddles){ pd.life -= dt; for(const e of E){ if(e.role !== 'OL' && !pd.who.includes(e) && Math.hypot(e.x-pd.x, e.y-pd.y) < pd.r && !(G.tac === 'gravy' && e.team === 1 && (e.hop = e.hop ?? (Math.random() < .5)) && (pd.who.push(e), popAt(e.x, e.y + 1, 'HOPPED IT!', '#e0b070')))){ pd.who.push(e); if(pd.slow){ e.slowPd = pd; } else { e.stun = Math.max(e.stun, 1.1); e.slow = .25; popAt(e.x, e.y, 'WHOA!', '#6ed0ff'); Snd.play('slide'); } } if(e.slowPd === pd && Math.hypot(e.x-pd.x, e.y-pd.y) < pd.r) e.slow = Math.min(e.slow, .65); } }
    P.puddles = P.puddles.filter(p => p.life > 0);
    if(P.pizza){ P.pizza.t += dt; if(P.pizza.t > P.pizza.life) P.pizza = null; }
    if(P.stopFx) P.stopFx.t += dt;
    stepDogs(dt);
    const qb = P.qb, carrier = P.carrier;
    /* --- offense movement --- */
    for(const e of E){
      if(e.team !== off || e === carrier) continue;
      if(e.role === 'OL') continue;
      if(e.role === 'QB'){ stepQB(e, dt); continue; }
      if(P.run && e.role === 'RB'){ stepRunRB(e, dt); continue; }
      followRoute(e, dt);
    }
    if(carrier && carrier.team === off) stepCarrier(carrier, dt);
    if(carrier && carrier.team === df) stepCarrier(carrier, dt);
    /* --- blockers --- */
    stepBlocks(dt);
    /* --- defense --- */
    stepDefense(dt);
    /* --- ball --- */
    if(P.ball) stepBall(dt);
    /* --- spacing --- */
    separate(E, dt);
    /* --- tackles --- */
    if(carrier) stepTackles(dt);
    /* --- sack --- */
    if(P.pass && !P.thrown && qb.holding && !carrier){
      for(const r of P.rushers){ if(r.team === df && !r.eng && r.stun <= 0 && r.frozen <= 0 && D(r, qb) < 1.15 + (r.cid === 'gerald' ? CH.gerald.sig.vals[G.sg('gerald')]*.4 : 0)){ doSack(r); break; } }
      if(!P.over && P.off === 1){}
    }
    /* gerald guaranteed sack radius (my DL) */
    if(P.pass && !P.thrown && qb.holding && !P.over && df === 0){ const gr = E.find(e => e.cid === 'gerald' && e.team === 0); if(gr && gr.stun <= 0 && gr.frozen <= 0 && D(gr, qb) < CH.gerald.sig.vals[G.sg('gerald')]){ doSack(gr); } }
    /* td / oob */
    if(carrier && !P.over){
      const gy = carrier.team === 0 ? 110 : 10;
      if((carrier.team === 0 && carrier.y >= gy) || (carrier.team === 1 && carrier.y <= gy)){ doTD(carrier.team, carrier); }
      else if(carrier.x < .1 || carrier.x > FW - .1){ endPlay({ type:'oob', x:clamp(carrier.x,0,FW), y:carrier.y }); }
    }
    /* qb scramble past LOS -> becomes run */
    /* ai offense decisions */
    if(off === 1 && !G.bot || off === 1) aiOffense(dt);
    if(P.t > 14 && !P.over) endPlay({ type:'tackle', x:(carrier||qb).x, y:(carrier||qb).y });
  }
  function moveTo(e, tx, ty, mul, dt, accel = 9){
    if(e.frozen > 0 || e.stun > 0){ e.vx *= .85; e.vy *= .85; return; }
    const dx = tx - e.x, dy = ty - e.y, dist = Math.hypot(dx, dy) || 1;
    const bo = e.boost ? (e.boost > 50 ? 1.15 : 1.2) : 1;
    const sp = e.sp * mul * e.slow * bo * G.spdM * (G.R.sand || 1) * (e.lure && e.team !== G.play.off ? 1.0 : 1) * Math.min(1, dist*2.2 + .25);
    const k = 1 - Math.exp(-accel*dt*G.accM*(G.R.acc || 1)); e.vx += (dx/dist*sp - e.vx)*k; e.vy += (dy/dist*sp - e.vy)*k;
    e.x += e.vx*dt; e.y += e.vy*dt; if(Math.abs(e.vx)+Math.abs(e.vy) > .3) e.face = e.vy >= 0 ? 1 : -1;
  }
  function followRoute(e, dt){
    const P = G.play; if(e.team !== P.off) return;
    if(P.thrown && P.ball && P.ball.target !== e && P.ball.done){ moveTo(e, e.x, e.y + P.d*3, .7, dt); return; }
    const r = e.route; if(r && r.length){ const w = r[0]; if(Math.hypot(w.x-e.x, w.y-e.y) < .5) r.shift(); else { moveTo(e, w.x, w.y, .97, dt, 11); return; } }
    if(e.team === P.off && !e.carrying) moveTo(e, clamp(e.x + (e.vx||0)*.1, .9, 29.1), e.y + P.d*8, .95, dt, 8);
  }
  function stepQB(e, dt){
    const P = G.play, d = P.d;
    if(e.carrying || P.carrier === e) return;
    if(P.keeper && !P.kept){ if(P.t > .3){ P.kept = true; P.handed = true; P.carrier = e; e.carrying = true; e.holding = false; popAt(e.x, e.y + 2, 'KEEPER!', '#ffe14a'); Snd.play('juke'); } else moveTo(e, e.x + (e.x < 15 ? 1 : -1), e.y - d*.4, .5, dt); return; }
    if(P.fake && !P.faked){ if(P.t < .55){ moveTo(e, P.rb.x, P.rb.y + d*.4, .55, dt); return; } P.faked = true; popAt(e.x, e.y + 2, 'FAKE!', '#d8b8ff'); }
    if(P.run){ if(!P.handed){ if(P.t > .3 || D(e, P.rb) < 1.5){ P.handed = true; handoff(P.rb); } else moveTo(e, P.rb.x, P.rb.y, .5, dt); } else moveTo(e, e.x, e.y - d*1, .4, dt); return; }
    if(P.thrown){ moveTo(e, e.x, e.y, .2, dt); return; }
    const user = P.off === 0 && G.joy && !G.bot;
    if(user && Math.hypot(G.joy.x, G.joy.y) > .25 && P.t > .3){
      P.scr = true; const j = G.joy, sp = e.sp*.95; const k = 1 - Math.exp(-10*dt); e.vx += (j.x*sp - e.vx)*k; e.vy += (j.y*sp - e.vy)*k; e.x = clamp(e.x + e.vx*dt, .8, 29.2); e.y += e.vy*dt; e.face = e.vy >= 0 ? 1 : -1;
      if(d*(e.y - G.los) > .6 && !P.qbRun){ P.qbRun = true; G.slow = .8; popAt(e.x, e.y + 3, 'SCRAMBLE!', '#ffffff'); }
      if(P.qbRun){ P.carrier = e; e.carrying = true; P.pass = false; P.run = true; P.qb.holding = false; e.hero && Snd.play('juke'); }
      return;
    }
    const tgt = G.los - d*(P.kind === 'deep' ? 7.3 : 6.2); if(P.t < 1.1) moveTo(e, 15 + (e.x - 15)*.3, tgt, .6, dt); else { e.vx *= .8; e.vy *= .8; }
  }
  function handoff(rb){ const P = G.play; P.carrier = rb; rb.carrying = true; P.qb.holding = false; rb.route = []; if(rb.cid === 'biff' && !P.biffUsed){} Snd.play('hike'); }
  function stepRunRB(e, dt){
    const P = G.play, d = P.d;
    if(P.keeper && P.kept && P.carrier){ const c = P.carrier, tg = P.ents.filter(q => q.team !== e.team && q.stun <= 0 && !q.eng && d*(q.y - c.y) > -1).sort((a, b) => D(a, c) - D(b, c))[0]; if(tg){ moveTo(e, tg.x, tg.y, .96, dt, 10); if(D(e, tg) < 1.1){ tg.stun = Math.max(tg.stun, .55); popAt(tg.x, tg.y + 1, 'LEAD BLOCK!', '#ffffff'); } } return; }
    if(!P.handed){ moveTo(e, e.x + (e.x < 15 ? 1.4 : -1.4), G.los + d*.2, .85, dt, 8); }
  }
  function stepCarrier(c, dt){
    const P = G.play, user = c.team === 0 && !G.bot && !c.aiLocked;
    let tx, ty, mul = .93;
    const d = c.team === 0 ? 1 : -1;
    if(c.team === 0 && (user || G.bot) && !c.autoAI){
      const j = G.joy; if(j && Math.hypot(j.x, j.y) > .2){ tx = c.x + j.x*10; ty = c.y + j.y*10; mul = 1.0; }
      else { tx = c.x + (c.vx||0)*.05; ty = c.y + d*10; mul = .98; if(P.t < .8 && P.run) tx = c.x + (c.x < 15 ? 1 : -1)*2; }
    } else { const v = aiCarrierDir(c); tx = c.x + v.x*10; ty = c.y + v.y*10; mul = .97; }
    if(!(c.team === 0 && (user || G.bot)) || c.autoAI){ const thr = P.ents.find(e => e.team !== c.team && e.stun <= 0 && D(e, c) < 2.0); if(thr && c.jukeCd <= 0 && Math.random() < dt*2.4){ c.jukeCd = 1.4; c.evade = .35; c.vx += (thr.x < c.x ? 1 : -1)*7; P.ents.forEach(e => { if(e.team !== c.team && D(e, c) < 2.2) e.stun = Math.max(e.stun, .25); }); } }
    if(c.shrugging) mul *= .8;
    if(c.team === 1 && c.hero){}
    moveTo(c, clamp(tx, 0, FW), ty, mul, dt, 10);
    if(c.cid === 'biff' && c.boost > 50){}
    if(c.dogT > 0){ c.dogT -= dt; if(c.dogT <= 0){ c.slow = 1; } else c.slow = Math.min(c.slow, .55); }
  }
  function aiCarrierDir(c){
    const P = G.play, d = c.team === 0 ? 1 : -1, defs = P.ents.filter(e => e.team !== c.team && e.stun <= 0);
    let best = null, bc = 1e9;
    for(let a = -70; a <= 70; a += 14){
      const rad = a*Math.PI/180, vx = Math.sin(rad), vy = Math.cos(rad)*d; let cost = -vy*3.2 + Math.abs(a)*.003;
      for(const e of defs){ const rx = e.x - c.x, ry = e.y - c.y, proj = rx*vx + ry*vy; if(proj < -1 || proj > 9) continue; const perp = Math.abs(rx*vy - ry*vx); if(perp < 3.2) cost += (3.2 - perp)*1.4*(1 - proj/11)*(e.eng ? .12 : 1)*(e.lure ? .1 : 1); }
      const xe = c.x + vx*6; if(xe < 2 || xe > 28) cost += 2.5;
      if(cost < bc){ bc = cost; best = { x:vx, y:vy }; }
    }
    return best;
  }
  function stepBlocks(dt){
    const P = G.play, E = P.ents;
    for(const ol of P.ol){
      if(ol.eng){ const df = ol.eng; if(df.freeAt <= P.t || df.stun > 0){ df.eng = null; ol.eng = null; df.free = true; ol.stun = Math.max(ol.stun, .35); continue; } ol.x += (df.x - ol.x)*.2; ol.y += (df.y - P.d*ol.team*0 - ol.y)*.0; df.vx *= .5; df.vy *= .5; continue; }
      const tgts = P.rushers.filter(r => !r.eng && r.stun <= 0 && !r.free && r.frozen <= 0).sort((a,b) => D(a,ol) - D(b,ol)); const tg = tgts[0];
      if(P.run && P.handed){ /* run blocking: engage nearest defender */ const cand = E.filter(e => e.team === P.df && ['DL','LB'].includes(e.role) && !e.eng && e.stun <= 0).sort((a,b) => D(a,ol) - D(b,ol))[0]; if(cand) engageOrMove(ol, cand, dt); continue; }
      if(tg) engageOrMove(ol, tg, dt);
    }
  }
  function engageOrMove(ol, df, dt){
    const P = G.play;
    if(D(ol, df) < 1.35){ ol.eng = df; df.eng = ol; const edge = (ol.st.pwr - df.st.pwr)*.03 + (ol.team === 0 && G.has('wanda') ? 0 : 0);
      const base = P.run ? 3.2 : 2.5; const hr = df.cid === 'gerald' ? -.5 : 0;
      const tac = (G.tac === 'forklift' && ol.team === 1 ? .5 : 0) + (G.tac === 'wall' && ol.team === 0 && P.run && yToGoal() < 25 ? -.6 : 0) + (G.tac === 'bigfoot' && ol.team === 0 ? -.25 : 0);
      df.freeAt = P.screen ? P.t + rnd(.35, .6) : P.t + clamp(base + edge + hr + rnd(-.35,.45) + (df.blitz ? -.45 : 0) + (P.edge || 0)*.45 + tac, .7, 5.5); Snd.play('hit', .3); }
    else moveTo(ol, df.x + (df.x - ol.x)*.0, df.y + P.d*-0.0 + (ol.y - df.y)*.3, .95, dt, 12);
  }
  function stepDefense(dt){
    const P = G.play, d = P.d, df = P.df, E = P.ents, qb = P.qb, carrier = P.carrier, ball = P.ball, t = P.t;
    const myDef = df === 0, control = ctrlDefender();
    for(const e of E){
      if(e.team !== df) continue;
      if(e.frozen > 0 || e.stun > 0){ e.vx *= .8; e.vy *= .8; continue; }
      if(e.lure){ if(Math.hypot(e.x - e.lure.x, e.y - e.lure.y) > .8) moveTo(e, e.lure.x, e.lure.y, 1, dt); else { e.vx *= .6; e.vy *= .6; } continue; }
      if(e.dive > 0){ e.dive -= dt; e.x += e.dvx*dt; e.y += e.dvy*dt; if(e.dive <= 0){ if(!e.diveHit){ e.stun = .75; popAt(e.x, e.y, 'MISSED!', '#ff8aa0'); } } continue; }
      if(e.eng) continue;
      if(e === control && myDef && !G.bot){ userDefend(e, dt); continue; }
      if(myDef && G.bot && e === control){ if(P.t > .42) botDefend(e, dt); continue; }
      const ed = P.edge || 0;
      if(e.bite > 0 && !carrier){ e.bite -= dt; moveTo(e, e.x, G.los + d*1.2, .9, dt); continue; }
      const react = P.t < .2 + (e.role === 'CB' || e.role === 'S' ? .12 : 0) + Math.max(0, ed)*.32 - Math.max(0, -ed)*.15 + (G.tac === 'chicken' && df === 1 ? .14 : 0); if(react) continue;
      let skill = (df === 1 ? .9 + G.rv.rating*.0016 : .9 + G.fill*.0016)*(1 - .06*ed);
      if(df === 1 && G.tac === 'bigfoot' && (e.role === 'CB' || e.role === 'S')) skill *= .92;
      if(df === 1 && G.tac === 'overtime' && G.q >= 4) skill *= 1.04;
      if(e.spy){ if(carrier && carrier.team !== df){ pursue(e, carrier, dt, skill*1.04); continue; } moveTo(e, qb.x, G.los + d*4.5, .95*skill, dt); continue; }
      if(carrier && carrier.team !== df){ pursue(e, carrier, dt, skill); continue; }
      if(carrier && carrier.team === df){ /* my side has ball: block for the carrier (opp AI defenders don't matter) */ pursue(e, carrier, dt, skill); continue; }
      if(P.run && P.handed === undefined){ if(e.role === 'DL') moveTo(e, e.x, G.los + d*.2, .9, dt); continue; }
      if(P.run){ if(e.role === 'DL' || t > (e.crash ? .3 : e.role === 'LB' ? .62 : .95)) moveTo(e, P.rb.x, P.rb.y, .94*skill, dt); continue; }
      if(P.ball && !P.ball.done){ const b = P.ball; moveTo(e, b.tx, b.ty, .95*skill, dt); continue; }
      /* pass defense */
      if(e.rush || e.blitz){ moveTo(e, qb.x, qb.y, (G.tac === 'bigfoot' && df === 1 ? 1.1 : 1.0)*skill, dt); continue; }
      if(e.crash && t < .7){ moveTo(e, e.x, G.los + d*1.5, .9*skill, dt); continue; }
      const sh = P.call === 'shell' ? 1 : 0, cush = (e.role === 'CB' ? (sh ? 5.5 : 1.3) : e.role === 'S' ? (sh ? 5 : 1) : 1.5) + (P.call === 'blitz' ? -.8 : 0) + ed*.9;
      if(e.cover){ const c = e.cover; if(e.role === 'S' && !e.zone){} const ty = c.y - (c.vy||0)*.24 + d*cush*(e.role === 'S' ? 1.6 : 1); moveTo(e, c.x - (c.vx||0)*.2, e.role === 'S' ? (d > 0 ? Math.max(ty, G.los + d*8) : Math.min(ty, G.los + d*8)) : ty, (e.role === 'S' ? .88 : .93)*skill, dt, 9); continue; }
      moveTo(e, e.x, G.los + d*6, .7, dt);
    }
    /* user switching */
    if(myDef && carrier && !G.bot){}
  }
  function pursue(e, c, dt, skill){
    const dist = D(e, c), lead = Math.min(.6, dist/ (e.sp + 3)), tx = c.x + c.vx*lead, ty = c.y + c.vy*lead;
    const role = e.role, delay = (role === 'S' || role === 'CB') ? .08 : 0;
    moveTo(e, tx, ty, (role === 'DL' ? .94 : .97)*skill, dt, 10);
  }
  function ctrlDefender(){
    const P = G.play; if(!P || P.df !== 0) return null;
    const E = P.ents.filter(e => e.team === 0 && e.stun <= 0 && !e.eng && e.frozen <= 0);
    if(!E.length) return null;
    let focus; if(P.carrier) focus = P.carrier; else if(P.ball && !P.ball.done) focus = { x:P.ball.tx, y:P.ball.ty }; else focus = P.qb;
    if(P.ctrl && P.ctrl.team === 0 && P.ctrl.stun <= 0 && !P.ctrl.eng){ const cur = P.ctrl; const best = E.sort((a,b) => D(a,focus) - D(b,focus))[0]; if(best !== cur && D(cur, focus) - D(best, focus) > 2.6 && !P.lockCtrl) P.ctrl = best; return P.ctrl; }
    const pref = E.find(e => e.slot === 'LB') || E.find(e => e.role === 'LB');
    P.ctrl = (P.carrier || P.thrown) ? E.sort((a,b) => D(a,focus) - D(b,focus))[0] : pref || E[0];
    return P.ctrl;
  }
  function userDefend(e, dt){
    const j = G.joy, P = G.play;
    if(j && Math.hypot(j.x, j.y) > .2){ moveTo(e, e.x + j.x*10, e.y + j.y*10, .98, dt, 12); }
    else { /* assist: slowly track target */ const tg = P.carrier || (P.thrown && P.ball ? { x:P.ball.tx, y:P.ball.ty } : P.qb); moveTo(e, tg.x, tg.y, .55, dt, 6); }
  }
  function stepDogs(dt){
    const P = G.play; for(const dg of P.dogs){
      const c = P.carrier; if(!c || P.over){ dg.t = 0; continue; }
      if(dg.hold > 0){ dg.hold -= dt; dg.x += (c.x - dg.x)*.4; dg.y += (c.y - dg.y)*.4; if(dg.hold <= 0){ dg.t = 0; } continue; }
      const dx = c.x - dg.x, dy = c.y - dg.y, dist = Math.hypot(dx, dy) || 1; dg.x += dx/dist*10.5*dt; dg.y += dy/dist*10.5*dt; dg.face = dx;
      if(dist < 1.1){ dg.hold = dg.t; c.dogT = dg.t; c.slow = .55; popAt(c.x, c.y + 2, 'GOT HIM!', '#ffb066'); Snd.play('bark'); if(G.aw('dale')) c.noJuke = dg.t; }
    }
    P.dogs = P.dogs.filter(d => d.t > 0);
  }
  function separate(E, dt){
    for(let i = 0; i < E.length; i++) for(let j = i+1; j < E.length; j++){
      const a = E[i], b = E[j]; if(a.eng === b || b.eng === a) continue; const dx = b.x - a.x, dy = b.y - a.y, dd = Math.hypot(dx, dy);
      if(dd < .95 && dd > .001){ const p = (.95 - dd)*.5; const ux = dx/dd, uy = dy/dd; if(a.team !== b.team && (a === G.play.carrier || b === G.play.carrier)) continue; a.x -= ux*p; a.y -= uy*p; b.x += ux*p; b.y += uy*p; }
    }
  }
  function stepTackles(dt){
    const P = G.play, c = P.carrier; if(!c || P.over) return;
    if(c.team === P.off && P.pass && !P.thrown) return;
    const defs = P.ents.filter(e => e.team !== c.team && e.stun <= 0 && e.frozen <= 0 && !e.eng && !e.lure && e.tkCd <= 0);
    const near = defs.filter(e => D(e, c) < 1.25 + (e.dive > 0 ? 1.2 : 0));
    if(!near.length) return;
    for(const e of near){
      e.tkCd = .3;
      if(c.evade > 0){ popAt(c.x, c.y, c.cid === 'boo' ? 'PHASED!' : 'JUKED!', c.cid === 'boo' ? '#c9b8ff' : '#ffffff'); e.stun = .6; continue; }
      if(c.shrug > 0 && c.cid === 'biff' && c.team === 0 && Math.random() < .12){ c.shrug = 0; popAt(c.x, c.y + 2, 'TOO PUMPED! FUMBLE!', '#ff9a4a'); Snd.play('big'); shake(12); G.stats.turn++; return endPlay({ type:'fumble', x:c.x, y:c.y, recover:e }); }
      if(c.shrug > 0){ c.shrug--; e.stun = .8; e.vx = e.vy = 0; popAt(c.x, c.y + 1, 'SHRUGGED OFF!', '#ffd23a'); Snd.play('hit', 1); shake(8); c.slow = .8; slowMo(.35, .3); continue; }
      const boost = e.dive > 0 ? .22 : 0, gang = Math.min(.18, (near.length - 1)*.09);
      const p = clamp(.74 + (e.st.skl + e.st.pwr*.5 - c.st.skl - c.st.pwr*.5)*.0035 + boost + gang - (G.tac === 'gravy' && c.team === 1 ? .08 : 0) - (c.tired ? -.05 : 0), .4, .96);
      if(Math.random() < (c.asleep > 0 ? .99 : p)){ e.diveHit = true; return tackled(e, c); }
      e.stun = .55; c.slow = .5; popAt(c.x, c.y + 1, 'BROKE FREE!', '#9bff9b'); Snd.play('hit', .7);
    }
  }
  function tackled(by, c){
    if(G.R.fumble && Math.random() < G.R.fumble && !G.play.pat){
      const near = G.play.ents.filter(e => e.role !== 'OL' && D(e, c) < 3.2); const wts = near.map(e => e.team === c.team ? 1 : 1.6); let r = Math.random()*wts.reduce((a, b) => a + b, 0), rec = near[0];
      for(let i = 0; i < near.length; i++){ r -= wts[i]; if(r <= 0){ rec = near[i]; break; } }
      if(rec && rec.team !== c.team){ G.stats.turn += c.team === 0 ? 1 : 0; popAt(c.x, c.y + 2, 'BUTTERFINGERS!', '#ff9a4a'); Snd.play('big'); shake(12); return endPlay({ type:'fumble', x:c.x, y:c.y, recover:rec }); }
      popAt(c.x, c.y + 2, 'FUMBLE... RECOVERED!', '#ffd23a');
    }
    const big = Math.abs(c.vx) + Math.abs(c.vy) > 9 || by.dive > 0;
    Snd.play(big ? 'big' : 'hit', 1); shake(big ? 14 : 7); slowMo(.45, .28);
    for(let i = 0; i < 8; i++) G.parts.push({ x:c.x, y:c.y, vx:rnd(-6,6), vy:rnd(-6,6), life:.5, col:'#fff', s:3 });
    endPlay({ type:'tackle', x:c.x, y:c.y, by });
  }
  function slowMo(sc, dur){ if(G.bot) return; G.slow = sc; G.slowT = Math.max(G.slowT, dur); }

  /* ---------- passing ---------- */
  function pathPos(e, dist){
    let x = e.x, y = e.y, rem = dist; const P = G.play;
    for(const w of e.route){ const sd = Math.hypot(w.x - x, w.y - y); if(sd >= rem){ const k = rem/sd; return { x:x + (w.x-x)*k, y:y + (w.y-y)*k }; } rem -= sd; x = w.x; y = w.y; }
    return { x:clamp(x, .9, 29.1), y:y + P.d*rem };
  }
  function throwTo(rec){
    const P = G.play; if(!P || P.thrown || P.over || !P.pass || P.t < .25) return;
    const qb = P.qb; if(P.d*(qb.y - G.los) > 1.4) return;
    P.thrown = true; qb.holding = false; qb.vx = qb.vy = 0;
    const dist = D(rec, qb), ft = clamp(dist/22 + .32, .5, 1.7);
    const tp = P.off === 0 ? pathPos(rec, rec.sp*ft*.97) : pathPos(rec, rec.sp*ft*.97);
    const press = P.rushers.filter(r => !r.eng && r.stun <= 0 && r.team === P.df).reduce((m, r) => Math.min(m, D(r, qb)), 99);
    let sc = clamp((100 - qb.st.skl)/100*2.1, .15, 2) * (1 + dist/35) * (press < 3.2 ? 1.5 : 1);
    if(P.off === 0 && G.has('terry')) sc *= 1 - CH.terry.sig.vals[G.sg('terry')]/100;
    if(G.R.homing) sc *= 1 - G.R.homing;
    if(P.off === 0 && G.flus > 0) {}
    if(P.off === 1 && G.flus > 0) sc *= 1.9;
    const a = Math.random()*Math.PI*2, r = Math.random()*sc;
    const ftw = ft*G.gravM, wind = P.wind ? P.wind*ftw*.55 : 0;
    P.ball = { sx:qb.x, sy:qb.y, tx:clamp(tp.x + Math.cos(a)*r + wind, .3, 29.7), ty:tp.y + Math.sin(a)*r, t:0, ft:ftw, target:rec, peak:1.8 + dist*.1*G.gravM, done:false, x:qb.x, y:qb.y, z:1.6, ghost: rec.cid === 'boo' && !booSolid() };
    Snd.play('throw'); if(rec.team === 0 && ft > .9 && !G.bot) slowMo(.7, .4);
  }
  function stepBall(dt){
    const P = G.play, b = P.ball; if(b.done || b.lat) return;
    b.t += dt; const u = Math.min(1, b.t/b.ft); b.x = lerp(b.sx, b.tx, u); b.y = lerp(b.sy, b.ty, u); b.z = 1.6 + 4*b.peak*u*(1-u);
    if(u >= 1) landBall();
  }
  function landBall(){
    const P = G.play, b = P.ball, rec = b.target, off = P.off, df = P.df; b.done = true;
    const land = { x:b.tx, y:b.ty }, recD = D(rec, land);
    const defs = P.ents.filter(e => e.team === df && e.stun <= 0 && e.frozen <= 0 && D(e, land) < 2.4).sort((a,b2) => D(a,land) - D(b2,land));
    const dd = defs[0] ? D(defs[0], land) : 99;
    let out;
    if(rec.cid === 'boo' && recD <= 2.6){ out = b.ghost ? 'phase' : 'catch'; }
    else if(recD > 2.6){ out = (dd < 1.5 && Math.random() < .3) ? 'int' : 'inc'; }
    else {
      const dRec = D(rec, defs[0] || { x:999, y:999 });
      if(!defs.length || dRec > 2.2){ const pd = clamp(.06 - (rec.st.skl - 40)*.0006, .01, .1) + (recD > 1.6 ? .08 : 0); out = Math.random() < pd ? 'drop' : 'catch'; }
      else {
        const def = defs[0]; const edge = (rec.st.skl - def.st.skl)*.006 + (dRec - 1.0)*.14;
        const pInt = clamp(.2 - edge*.5, .03, .5), pBat = clamp(.38 - edge, .08, .6);
        let pc = clamp(.6 + edge - (rec.twin && P.off === 0 ? 0 : 0), .12, .93);
        if(rec.cid === 'twins') pc = Math.min(.97, pc + CH.twins.sig.vals[G.sg('twins')]/100);
        const r = Math.random(); out = r < pc ? 'catch' : r < pc + (1-pc)*(pInt/(pInt+pBat)) ? 'int' : 'inc';
      }
    }
    if(out === 'catch'){
      P.carrier = rec; rec.carrying = true; rec.route = []; P.caught = true; rec.free = true; Snd.play('catch'); popAt(rec.x, rec.y + 1.5, rec.hero ? 'CAUGHT!' : 'CATCH', '#fff');
      if(rec.cid === 'boo' && G.aw('boo')){ rec.evade = 1.6; popAt(rec.x, rec.y + 3, 'POLTERGEIST!', '#c9b8ff'); }
      slowMo(.5, .22);
      if(off === 0 && !G.opt.bot){ if(G.has('timmy') && !G.hints.lat){ G.hints.lat = 1; hint('Timmy says: TAP a teammate to LATERAL the ball!'); after(3.4, () => hint('')); } else if(rec.cid === 'twins' && G.aw('twins') && !G.hints.swap){ G.hints.swap = 1; hint('TAP to SWITCHEROO with your twin!'); after(3.4, () => hint('')); } }
    } else if(out === 'int'){
      const def = defs[0] || P.ents.filter(e => e.team === df).sort((a,b2) => D(a,land) - D(b2,land))[0];
      G.stats[off === 0 ? 'turn' : 'ints']++; Snd.play('pick'); shake(10); popAt(def.x, def.y + 1.5, 'INTERCEPTED!', '#ff4d6d');
      P.carrier = def; def.carrying = true; P.intercepted = true; def.free = true; G.poss = df; P.off = df; P.df = off; P.d = -P.d; G.ents.forEach(e => { e.face = e.team === df ? P.d : -P.d; }); P.thrown = true; P.pass = false; P.run = true;
      if(df === 0){ Snd.roar(.8); } else Snd.play('boo');
      G.drive.freeze = false;
      slowMo(.4, .4);
    } else {
      endPlay({ type:'inc', x:rec.x, y:rec.y }); popAt(land.x, land.y, out === 'phase' ? 'THROUGH THE GHOST!' : out === 'drop' ? 'DROPPED!' : 'INCOMPLETE', out === 'phase' ? '#c9b8ff' : '#ffb0b0'); Snd.play('incomplete');
    }
  }
  function lateral(to){
    const P = G.play, c = P.carrier; if(!c || to === c || P.over) return;
    const aw = G.aw('timmy'), sg = G.sg('timmy'), maxL = aw ? 3 : 2;
    if(P.lat >= maxL){ popAt(c.x, c.y + 1, 'NO MORE PITCHES!', '#ffb0b0'); return; }
    const risk = P.ents.some(e => e.team !== c.team && Math.hypot(e.x - (c.x+to.x)/2, e.y - (c.y+to.y)/2) < 1.8 && e.stun <= 0);
    const pF = (.06 + .05*P.lat + (risk ? .24 : 0) + Math.min(.12, D(c, to)*.008))*(aw ? .5 : 1); tire('timmy', 4);
    if(Math.random() < pF){ popAt(c.x, c.y, 'FUMBLE!', '#ff4d6d'); const e = P.ents.filter(x => x.team !== c.team).sort((a,b) => D(a,c) - D(b,c))[0]; G.stats.turn += c.team === 0 ? 1 : 0; endPlay({ type:'fumble', x:c.x, y:c.y, recover:e }); return; }
    c.carrying = false; P.carrier = to; to.carrying = true; to.route = []; to.boost = aw ? 2.5 : 1.6; P.lat++;
    popAt(to.x, to.y + 1.5, `GROUP PROJECT x${P.lat}`, '#ffe14a'); Snd.play('swap'); const ch = CH.timmy; if(P.lat === 1) UI.toast(`<b>Timmy:</b> ${pick(ch.lines)}`);
    P.latFx = { x1:c.x, y1:c.y, x2:to.x, y2:to.y, t:0 }; if(G.sg('timmy') >= 0) to.slow = 1.0;
  }
  function juke(){
    const P = G.play, c = P.carrier; if(!c || c.team !== 0 || P.over || c.jukeCd > 0 || c.noJuke > 0){ if(c && c.noJuke > 0) popAt(c.x, c.y, 'DOG ON LEG!', '#ffb066'); return; }
    c.jukeCd = .85; c.evade = .4; const near = P.ents.filter(e => e.team !== c.team).sort((a,b) => D(a,c) - D(b,c))[0];
    const side = near ? (near.x < c.x ? 1 : -1) : (Math.random() < .5 ? -1 : 1);
    c.vx = side*8.5; c.vy *= .4; c.slow = 1; P.ents.forEach(e => { if(e.team !== c.team && D(e, c) < 2.4){ e.stun = Math.max(e.stun, .3); } });
    if(c.cid === 'twins' && G.aw('twins') && !P.swapUsed && P.twin){ const other = (c === P.twin) ? P.ents.find(e => e.cid === 'twins' && e !== c) : P.twin; if(other){ P.swapUsed = true; const ox = other.x, oy = other.y; P.ents.filter(e => e.team !== c.team && D(e, c) < 4.5).forEach(e => { e.stun = Math.max(e.stun, .75); e.frozen = .6; }); P.smoke = { x:c.x, y:c.y, t:0 }; other.carrying = true; c.carrying = false; P.carrier = other; other.x = other.x; popAt(c.x, c.y + 1, 'SWITCHEROO!', '#ff9ec7'); Snd.play('swap'); return; } }
    popAt(c.x, c.y + 1.5, 'JUKE!', '#fff'); Snd.play('juke');
    setTimeout(() => {}, 0);
  }
  function dive(){
    const P = G.play, e = P.ctrl; if(!e || e.dive > 0 || e.stun > 0 || P.over || e.team !== 0) return;
    const tg = P.carrier || (P.ball && !P.ball.done ? { x:P.ball.tx, y:P.ball.ty } : P.qb);
    const dx = tg.x - e.x, dy = tg.y - e.y, dist = Math.hypot(dx, dy) || 1; e.dive = .38; e.diveHit = false; e.dvx = dx/dist*12.5; e.dvy = dy/dist*12.5; Snd.play('juke');
    if(P.ball && !P.ball.done && D(e, {x:P.ball.tx, y:P.ball.ty}) < 3.2 && P.ball.t > P.ball.ft*.55){ const r = Math.random(); if(r < .22 + (e.st.skl-40)*.004){ G.stats.ints++; P.ball.done = true; P.carrier = e; e.carrying = true; P.intercepted = true; popAt(e.x, e.y + 1, 'PICKED OFF!', '#ff4d6d'); Snd.play('pick'); G.poss = 0; P.off = 0; P.df = 1; P.d = 1; P.thrown = true; P.pass = false; P.run = true; G.ents.forEach(x => x.face = x.team === 0 ? 1 : -1); e.dive = 0; slowMo(.4,.4); } else if(r < .72){ endPlay({ type:'inc', x:e.x, y:e.y }); popAt(e.x, e.y + 1, 'BATTED!', '#6ed0ff'); Snd.play('incomplete'); } }
    G.ents.forEach(x => {});
  }
  function doSack(by){
    const P = G.play, qb = P.qb; G.stats.sacks += by.team === 0 ? 1 : 0; if(by.team === 1) G.stats.turn += 0;
    Snd.play('sack'); shake(18); slowMo(.3, .45);
    popAt(qb.x, qb.y, by.cid === 'gerald' ? 'SORRY!! SACK!' : 'SACK!', '#ff4d6d');
    if(by.cid === 'gerald'){ G.flus = 2; G.sit2.gerald = 2; if(G.aw('gerald') && Math.random() < .35){ endPlay({ type:'fumble', x:qb.x, y:qb.y, recover:by }); UI.toast('<b>Gerald:</b> Oh no. I took the ball. So sorry!'); return; } UI.toast(`<b>Gerald:</b> ${pick(['So sorry! Scone?','Oh dear. Are you OK? Scone?','Terribly sorry about that!'])}`); }
    endPlay({ type:'sack', x:qb.x, y:qb.y - P.d*1.8 });
  }
  function doTD(team, c){
    const P = G.play; if(P.over) return; Snd.play('td'); Snd.roar(team === 0 ? 1 : .5); shake(16);
    const pts = team === 0 && G.tax ? 8 : (G.R.tdPts || 6); if(team === 0 && G.tax){ G.tax = false; }
    if(G.pat2){ G.score[team] += 2; G.pat2 = false; endPlay({ type:'pat2', x:c.x, y:c.y, good:true }); return; }
    G.score[team] += pts; G.stats.td += team === 0 ? 1 : 0; if(team === 0 && c.hero && !G.bot){ const ch = CH[c.cid]; UI.toast(`<b>${ch.short}:</b> ${pick(ch.lines)}`, 'gold'); }
    for(let i = 0; i < 40; i++) G.parts.push({ x:c.x, y:c.y, vx:rnd(-12,12), vy:rnd(-4,14), life:1.2, col:pick(['#ffd23a','#fff','#ff5c8a','#62c8ff']), s:4, g:-10 });
    endPlay({ type:'td', x:c.x, y:c.y, team, pts });
  }

  /* ---------- AI offense ---------- */
  function aiOffense(dt){
    const P = G.play; if(P.off !== 1 || P.over) return;
    if(!P.aiPlan){ P.aiPlan = { throwAt: 1.15 + Math.random()*1.1 }; }
    if(P.pass && !P.thrown && !P.carrier){
      if(P.screen){ if(P.t > .9) aiThrow(P.rb); return; }
      if(P.fake && P.t < 1.15) return;
      const qb = P.qb, press = P.rushers.filter(r => !r.eng && r.stun <= 0 && r.team === P.df).reduce((m, r) => Math.min(m, D(r, qb)), 99);
      if(P.t > P.aiPlan.throwAt || press < 3.3){
        const recs = P.ents.filter(e => e.team === 1 && ['WR','TE','RB'].includes(e.role) && e !== qb);
        const sc = recs.map(r => ({ r, s: Math.min(...P.ents.filter(e => e.team === 0).map(e => D(e, r))) + P.d*0 + Math.abs(r.y - G.los)*.04 }));
        sc.sort((a,b) => b.s - a.s); const best = sc[0];
        if(best && (best.s > 2.4 || press < 3 || P.t > 2.6)) { aiThrow(best.r); }
        if(P.t > 3.6 && !P.thrown && !P.over){ }
      }
    }
  }
  function aiThrow(r){ const P = G.play; if(P.d*(P.qb.y - G.los) > 1.4) return; throwTo(r); }

  /* ================= results ================= */
  function endPlay(r){
    const P = G.play; if(P.over) return; P.over = true; P.result = r; G.joy = null; G.phase = 'post';
    /* an interception flips P.off mid-play: everything below means the offense at the snap (Rewind, Biff, Gerald, the log) */
    const d = P.d, off = P.startOff ?? P.off, startLos = G.los;
    let gain = 0, text = '', col = '#fff', sub = '';
    const clockRun = r.type === 'inc' ? 1.5 : r.type === 'oob' ? 1 : 3;
    G.qt -= clockRun; G.canRewind = false;
    const flip = (team, y, label) => { G.poss = team; G.los = clamp(y, 11, 109); setDown(1, 10); G.drive = { stopUsed:false, speedUsed:false, freeze:false, biffSurge:false }; };
    const wasMe = off === 0; if(r.type === 'inc') r.y = G.los;
    const iF = P.intercepted ? 1 : 0;
    if(P.intercepted){ /* possession already flipped during play: ball spot = tackle */
      G.los = clamp(r.y, 11, 109); setDown(1, 10); text = r.type === 'td' ? '' : 'TURNOVER!'; col = '#ff4d6d'; sub = `Ball at ${spotLabel()}`; G.drive = { stopUsed:false, speedUsed:false, freeze:false, biffSurge:false }; G.canRewind = off === 1 ? false : true;
      if(r.type === 'td') { text = (r.team === 0 ? 'PICK-SIX!' : 'PICK-SIX!'); col = r.team === 0 ? '#ffd23a' : '#ff4d6d'; }
    }
    if(r.type === 'td' && !P.intercepted){ text = r.team === 0 ? 'TOUCHDOWN!' : 'TOUCHDOWN ' + G.rv.team.toUpperCase(); col = r.team === 0 ? '#ffd23a' : '#ff4d6d'; sub = `+${r.pts} points`; G.canRewind = r.team === 1; }
    else if(r.type === 'td'){ sub = `+${r.pts} points`; G.canRewind = r.team === 1; }
    else if(r.type === 'pat2'){ text = '2-POINT GOOD!'; col = '#ffd23a'; }
    else if(!P.intercepted){
      if(r.type === 'fumble'){ const rec = r.recover; flip(rec.team, r.y); text = 'FUMBLE! TURNOVER'; col = '#ff4d6d'; Snd.play(rec.team === 0 ? 'cheer' : 'boo'); G.canRewind = rec.team === 1; }
      else {
        const spot = r.type === 'sack' ? r.y : r.y; gain = (spot - startLos)*d; if(r.type === 'sack') gain = (spot - startLos)*d;
        G.los = clamp(spot, 10.5, 109.5);
        const first = gain >= G.toGo - .01 && wasMe === (G.poss === 0);
        if(r.type === 'inc'){ text = 'INCOMPLETE'; col = '#ffd0d0'; if(wasMe) G.canRewind = true; }
        else if(r.type === 'sack'){ text = 'SACK!'; col = '#ff4d6d'; sub = `${Math.round(gain)} yds`; if(wasMe) G.canRewind = true; }
        else { text = gain >= 0 ? `+${Math.round(gain)} YDS` : `${Math.round(gain)} YDS`; if(Math.round(gain) >= 20) text = 'BIG PLAY! +' + Math.round(gain); col = gain >= 10 ? '#9bff9b' : '#fff'; if(wasMe ? gain < 3 : gain >= 12) G.canRewind = true; }
        if(first){ sub = (sub ? sub + ' · ' : '') + 'FIRST DOWN!'; setDown(1, 10); Snd.play('cheer', .5); }
        else { const dn = G.fifth ? G.down : G.down + 1; if(G.fifth) sub = 'Fifth Down! Replay the down.'; G.toGo = Math.max(1, G.toGo - Math.round(gain)); G.down = dn; if(G.down > 4){ flip(1 - off, G.los); text = 'TURNOVER ON DOWNS'; col = '#ff4d6d'; sub = `Ball at ${spotLabel()}`; G.stats.turn += wasMe ? 1 : 0; Snd.play(wasMe ? 'boo' : 'cheer'); G.canRewind = wasMe; } else { G.fdY = G.los + d*G.toGo; if(G.goalToGo || (G.toGo > yToGoal())){ G.toGo = Math.max(1, Math.round(yToGoal())); } } }
        G.fifth = false;
        if(r.type === 'oob') sub = sub || 'Out of bounds';
      }
    }
    if(G.fifth && r.type !== 'td'){ G.fifth = false; }
    /* drive-level bookkeeping */
    if(wasMe && P.biffUsed){ const aw = G.aw('biff'); G.sit.biff = aw ? 1 : 2; popAt(15, G.los - 3, 'Biff pulls out a camping chair...', '#ffd23a'); UI.toast(`<b>Biff:</b> "Gotta rest my gains, coach."`); if(aw) G.drive.biffSurge = true; const ab = abOf('biff'); if(ab) ab.cd = 1; }
    else if(G.sit.biff > 0) G.sit.biff--;
    if(G.flus > 0 && off === 1) G.flus--; else if(G.flus > 0 && off === 0 && !(r.type === 'sack')) { }
    G.ab.forEach(a => { if(a.cd > 0 && !(a.id === 'biff' && P.biffUsed)) a.cd--; });
    /* v3: Momentum and fatigue */
    { const meOff = wasMe;
      if(P.intercepted){ const mine = P.off === 0; moAdd(mine ? MOMENTUM.gain.takeaway : -MOMENTUM.loss.turnover, mine ? 'TAKEAWAY' : 'TURNOVER'); }
      else if(r.type === 'fumble'){ const mine = r.recover && r.recover.team === 0; moAdd(mine ? MOMENTUM.gain.takeaway : -MOMENTUM.loss.turnover, mine ? 'TAKEAWAY' : 'FUMBLE'); }
      else if(r.type === 'sack') moAdd(meOff ? -MOMENTUM.loss.sacked : MOMENTUM.gain.sack, meOff ? 'SACKED' : 'SACK');
      else if(text === 'TURNOVER ON DOWNS') moAdd(meOff ? -MOMENTUM.loss.turnover : MOMENTUM.gain.stop, meOff ? 'DOWNS' : 'STOP');
      else if(meOff && r.type !== 'td' && gain >= 20) moAdd(MOMENTUM.gain.big + (sub.includes('FIRST DOWN') ? MOMENTUM.gain.first : 0), 'BIG PLAY');
      else if(meOff && sub.includes('FIRST DOWN')) moAdd(MOMENTUM.gain.first, 'FIRST DOWN');
      if(r.type === 'td' && r.team === 0) moAdd(MOMENTUM.gain.td, 'TOUCHDOWN');
      fatigueAfter(P); if(off === 1 && G.sit2.gerald > 0) G.sit2.gerald--; }
    G.play.gain = gain; (G.stats.log = G.stats.log || []).push({ off:off, down:G.snapShot && G.snapShot.down, toGo:G.snapShot && G.snapShot.toGo, los:G.snapShot && Math.round(G.snapShot.los), kind:P.kind, type:r.type, gain:Math.round(gain), t:+P.t.toFixed(1), thrown:P.thrown, caught:!!P.caught }); Snd.play('whistle');
    if(r.type !== 'td' && !(r.type === 'pat2')) showBanner(text, sub, 1.3, col);
    else showBanner(text || 'TOUCHDOWN!', sub, 1.7, col);
    if(r.type === 'pat2' && !r.good) showBanner('NO GOOD', '', 1.3);
    updHUD(); updChips();
    const wait = G.canRewind && abOf('rewind') && !G.rewound ? 2.6 : (r.type === 'td' ? 2.2 : 1.6);
    G.rewindWindow = G.canRewind && abOf('rewind') && !G.rewound; if(G.rewindWindow) { $('#callrow').innerHTML = ''; hint('Doc Tock can REWIND this play! Tap the clock!'); }
    after(wait, () => afterPlay(r));
  }
  function afterPlay(r){
    if(G.over) return; hint(''); G.rewindWindow = false;
    const P = G.play;
    /* touchdown handling */
    if(r.type === 'td'){
      if(G.ot){ return endMatch(); }
      const team = r.team; G.pat = true; G.patTeam = team; G.los = team === 0 ? 98 : 22;
      if(team === 1){ G.score[1] += 1; showBanner('Extra point good', '', 1.1); updHUD(); return after(1.3, () => kickoff(0)); }
      G.poss = 0; setDown(1, 3); precallPat(); return;
    }
    if(r.type === 'pat2'){ G.pat2 = false; return kickoff(1); }
    if(G.pat2){ G.pat2 = false; showBanner('NO GOOD', '2-point try failed', 1.2); updHUD(); return after(1.3, () => kickoff(1)); }
    if(G.qt <= 0) return quarterEnd();
    precall();
  }
  function precallPat(){ G.phase = 'precall'; G.play = null; updHUD(); setUpFormation(); if(G.bot){ after(.05, () => choose('patk')); return; } offenseCards(); hint('Extra point time!'); }
  function doPAT(good){ G.pat = false; G.score[G.patTeam || 0] += 1; Snd.play('fg'); showBanner('EXTRA POINT GOOD', '+1', 1.2); Snd.play('kick'); updHUD(); after(1.4, () => kickoff(1)); }
  function kickoff(toTeam){
    if(G.over) return; G.pat = false; G.pat2 = false; G.poss = toTeam; G.los = toTeam === 0 ? 35 : 85; setDown(1, 10); G.drive = { stopUsed:false, speedUsed:false, freeze:false, biffSurge:false }; G.sit.biff = Math.max(0, G.sit.biff);
    G.phase = 'intro'; G.play = null; setUpFormation(); updHUD(); Snd.play('kick'); showBanner('KICKOFF', toTeam === 0 ? 'You receive' : G.rv.team + ' receive', 1.3);
    if(G.qt <= 0) return after(1.2, quarterEnd);
    after(1.4, precall);
  }
  function quarterEnd(){
    if(G.over) return; G.play = null; setUpFormation();
    if(G.q === 4 || G.ot){
      if(G.score[0] !== G.score[1]) return endMatch();
      if(!G.ot){ G.ot = true; G.otN = 1; G.qt = 60; G.q = 5; showBanner('OVERTIME!', 'Next score wins', 1.8); Snd.play('whistle'); G.poss = 0; G.los = 35; setDown(1, 10); updHUD(); return after(1.9, precall); }
      if(G.otN >= 2) return endMatch(); G.otN++; G.qt = 60; showBanner('2ND OVERTIME', 'Sudden death', 1.6); updHUD(); return after(1.7, precall);
    }
    if(G.q === 2){ G.q = 3; G.qt = QT; G.half[2] = 0; for(const a of G.ab) if(a.half) a.uses = G.aw(a.cid) ? 2 : 1; showBanner('HALFTIME', `${G.score[0]} - ${G.score[1]}`, 1.8); Snd.play('whistle'); if(G.R.prank) evQuarter(); return after(1.9, () => kickoff(1)); }
    G.q++; G.qt = QT; showBanner(`QUARTER ${G.q}`, `${G.score[0]} - ${G.score[1]}`, 1.4); Snd.play('whistle'); if(G.R.prank) evQuarter(); updHUD(); after(1.5, precall);
  }

  /* ---------- special teams ---------- */
  function fgRange(){ const k = heroOf('K'), pw = k ? k.st.pwr : G.fill, dt = abOf('dottie'); return 26 + pw*.42 + (k && k.cid === 'dottie' ? 4 + (dt && dt.armed ? 6 : 0) : 0); }
  function doPunt(team){
    G.phase = 'special'; updChips(); const d = team === 0 ? 1 : -1; Snd.play('kick'); showBanner('PUNT!', '', 1.2); if(team === 1) moAdd(MOMENTUM.gain.stop, 'STOP');
    let ny = G.los + d*(37 + rnd(-6, 8)); const tb = team === 0 ? ny >= 110 : ny <= 10; if(tb) ny = team === 0 ? 90 : 30;
    after(1.4, () => { G.poss = 1 - team; G.los = clamp(ny, 11, 109); setDown(1, 10); G.drive = { stopUsed:false, speedUsed:false, freeze:false, biffSurge:false }; if(tb) showBanner('TOUCHBACK', '', 1); updHUD(); after(tb ? 1.1 : .1, () => G.qt <= 0 ? quarterEnd() : precall()); });
  }
  function doFG(team){
    const dist = (team === 0 ? 110 - G.los : G.los - 10) + 17;
    if(team === 1 || G.bot){ const range = team === 1 ? 28 + G.rv.rating*.4 : fgRange(); const p = clamp(.96 - Math.max(0, dist - 28)*.012 - Math.max(0, dist - range)*.05, .08, .95); return fgResult(team, dist, Math.random() < p); }
    const k = heroOf('K'), dta = abOf('dottie'), dot = !!(k && k.cid === 'dottie' && dta && dta.armed); G.phase = 'kick'; updChips(); if(dot){ dta.armed = false; dta.uses--; }
    const range = fgRange(); const win = clamp((.065 + (k ? k.st.skl : G.fill)*.0011)*(1.35 - dist/85)*(dot ? CH.dottie.sig.vals[G.sg('dottie')] : 1), .035, .3);
    const far = dist > range;
    const row = $('#callrow'); row.innerHTML = `<div style="width:100%;color:#fff;text-align:center"><div class="lil" style="font-size:20px;text-shadow:0 2px 0 #000;margin-bottom:6px">${Math.round(dist)}-YARD FIELD GOAL${far ? ' (out of range!)' : ''}</div><div id="kmeter" style="position:relative;height:34px;margin:0 14px;border:4px solid #2a1a33;border-radius:20px;background:linear-gradient(90deg,#c0203a,#ffb000 30%,#3fd06a 50%,#ffb000 70%,#c0203a);overflow:hidden"><div style="position:absolute;left:${50 - win*50}%;width:${win*100}%;top:0;bottom:0;background:rgba(255,255,255,.55);border-left:3px solid #fff;border-right:3px solid #fff"></div><div id="kcur" style="position:absolute;top:-2px;bottom:-2px;width:8px;background:#2a1a33;left:0"></div></div><button class="btn lg green" id="kbtn" style="margin-top:10px">KICK!</button></div>`;
    hint(dot ? 'Butterscotch! Nana Dottie widens the sweet spot. Tap in the white zone.' : 'Tap KICK when the marker is inside the white zone.');
    const t0 = performance.now(); let stopped = false, pos = 0;
    const speed = 1.7 + dist/60;
    const upd = () => { if(stopped || G.over) return; pos = (Math.sin((performance.now() - t0)/1000*speed*Math.PI)*.5 + .5); const c = $('#kcur'); if(c) c.style.left = `calc(${pos*100}% - 4px)`; requestAnimationFrame(upd); }; upd();
    $('#kbtn').onclick = () => { if(stopped) return; stopped = true; Snd.play('kick'); const err = Math.abs(pos - .5)*2; const ok = err <= win && !far || (far && err <= win*.5 && Math.random() < .6); $('#callrow').innerHTML = ''; hint(''); fgResult(0, dist, ok, err); };
  }
  function fgResult(team, dist, good, err){
    G.phase = 'special'; updChips(); $('#callrow').innerHTML = ''; hint(''); Snd.play('kick');
    const k = heroOf('K'), bonus = team === 0 && good && dist >= 45 && k && k.cid === 'dottie' && G.aw('dottie');
    const comp = team === 0 && good && k && k.cid === 'count' && G.aw('count');
    if(good){ const pts = comp ? 3 + Math.min(3, G.fgN[0]) : bonus ? 4 : 3; G.fgN[team]++; G.score[team] += pts; showBanner(comp ? `FIELD GOAL! +${pts}` : bonus ? 'FIELD GOAL! +4' : 'FIELD GOAL!', comp ? 'Compound Interest!' : bonus ? 'Nana\'s Hip Replacement Hype!' : `${Math.round(dist)} yards`, 1.6, '#ffd23a'); Snd.play('fg'); Snd.roar(team === 0 ? .9 : .4); if(bonus) UI.toast('<b>Nana Dottie:</b> That was for the bingo girls!');
      updHUD(); if(G.ot) return after(1.7, endMatch); after(1.8, () => kickoff(1 - team)); }
    else { showBanner('NO GOOD!', 'Wide of the posts', 1.4, '#ff8aa0'); Snd.play('boo'); G.poss = 1 - team; G.los = clamp(G.los, 20, 100); setDown(1, 10); G.drive = { stopUsed:false, speedUsed:false, freeze:false, biffSurge:false }; updHUD(); after(1.6, () => G.qt <= 0 ? quarterEnd() : precall()); }
  }

  /* ---------- mayor decree ---------- */
  function openDecree(){
    const a = abOf('mayor'), sg = G.sg('mayor'), n = Math.min(RULE_CARDS.length, CH.mayor.sig.vals[sg]);
    const cards = RULE_CARDS.slice().sort(() => Math.random() - .5).slice(0, n);
    G.phase = 'decree'; Snd.play('decree'); shake(10);
    const box = UI.el(`<div class="resultbox" id="decree"><div style="width:100%"><div class="lil" style="text-align:center;font-size:30px;color:#fff;-webkit-text-stroke:6px #2a1a33;paint-order:stroke fill;margin-bottom:10px;text-shadow:0 4px 0 #2a1a33">EXECUTIVE ORDER</div><div class="mut" style="text-align:center;color:#e6dcff;margin:-4px 0 10px">The Mayor rewrites the rules. Pick one!</div><div class="cards3" style="flex-wrap:wrap">${cards.map((c,i) => `<div class="rule" data-rule="${c.id}" style="animation-delay:${i*.12}s;flex:1 1 ${n > 3 ? 44 : 30}%"><span class="ri">${c.icon}</span>${c.n}<span>${c.d}</span></div>`).join('')}</div><div style="text-align:center;margin-top:12px"><button class="btn sm gray" id="decx">Cancel</button></div></div></div>`);
    hud.appendChild(box);
    $('#decx').onclick = () => { box.remove(); G.phase = 'precall'; };
    $$('.rule', box).forEach(el => el.onclick = () => { const id = el.dataset.rule; box.remove(); G.phase = 'precall'; G.mo -= moCost('mayor'); updMo(); tire('mayor', 8); applyRule(id); a.uses--; a.used = true; updChips(); });
  }
  function applyRule(id){
    const d = dir(); Snd.play('stinger', 2); UI.toast(`<b>Mayor:</b> ${pick(CH.mayor.lines)}`);
    if(id === 'fifth'){ G.fifth = true; showBanner('FIFTH DOWN!', 'This down does not count', 1.4, '#ffd23a'); }
    if(id === 'eminent'){ G.los = clamp(G.los + d*15, 11, 109); const toGoal = yToGoal(); if(15 >= G.toGo) setDown(1, 10); else { G.toGo -= 15; G.fdY = G.los + d*G.toGo; } showBanner('EMINENT DOMAIN!', 'Ball +15 yards', 1.4, '#ffd23a'); setUpFormation(); }
    if(id === 'ref'){ G.los = clamp(G.los + d*10, 11, 109); setDown(1, 10); showBanner('REF APPRECIATION DAY', '+10 yards, first down', 1.5, '#ffd23a'); setUpFormation(); }
    if(id === 'filibuster'){ G.drive.freeze = true; showBanner('FILIBUSTER!', 'Clock frozen this drive', 1.4, '#ffd23a'); }
    if(id === 'tax'){ G.tax = true; showBanner('TAX CUT!', 'Next TD is worth 8', 1.4, '#ffd23a'); }
    if(G.aw('mayor')){ for(let i = 0; i < 30; i++) G.parts.push({ x:rnd(0,30), y:G.camY + rnd(-10, 20), vx:rnd(-3,3), vy:rnd(-3,0), life:1.6, col:pick(['#ff4d6d','#fff','#2f7be0']), s:4, g:-4 }); }
    updHUD(); updChips();
  }
  function doRewind(){
    const sn = G.snapShot; if(!sn || G.rewound) return; G.rewound = true; G.rewindWindow = false; G.canRewind = false;
    G.timers = []; Snd.play('rewind'); UI.flash('#8ad8ff', .6, 700); const cost = CH.doc.sig.vals[G.sg('doc')];
    G.poss = sn.poss; G.los = sn.los; G.down = sn.down; G.toGo = sn.toGo; G.fdY = sn.fdY; G.score = sn.score.slice(); G.q = sn.q; G.qt = Math.max(1, sn.qt - cost); G.sit = { ...sn.sit }; G.flus = sn.flus; G.drive = { ...sn.drive }; G.tax = sn.tax;
    sn.ab.forEach((s, i) => { if(G.ab[i] && G.ab[i].id !== 'rewind'){ G.ab[i].cd = s.cd; G.ab[i].uses = s.uses; G.ab[i].armed = s.armed; } });
    const rw = abOf('rewind'); if(rw) rw.uses = 0; G.keyed = sn.kind || null;
    showBanner('REWIND!', `-${cost}s on the clock`, 1.4, '#8ad8ff'); hint(''); G.pat = false; G.pat2 = false;
    after(1.3, () => precall());
  }


  /* ================= Season 2: Bat Trick ================= */
  function doBat(){
    const a = abOf('bat'), d = dir(), togo = yToGoal(); let y = batYards(); a.uses--; G.phase = 'special'; G.mo -= moCost('bat'); updMo(); updChips();
    const sun = G.tac === 'sunlight' ? .5 : (G.floods || (G.field && G.field.dark)) ? 0 : .25; let burnt = false; if(Math.random() < sun){ y = Math.round(y/2); burnt = true; }
    Snd.play('swap'); shake(10); UI.toast(`<b>The Count:</b> ${pick(CH.count.lines)}`); G.qt -= 4; G.stats.ab = G.stats.ab || {}; G.stats.ab.bat = (G.stats.ab.bat || 0) + 1;
    G.parts.push(...Array.from({ length:26 }, () => ({ x:rnd(8, 22), y:G.los + d*rnd(0, 6), vx:rnd(-4, 4), vy:d*rnd(4, 14), life:1.1, col:pick(['#2a1030','#7a3a8a','#c9a0ff']), s:5, g:0 })));
    if(burnt){ showBanner('SUNBURN!', `The bat only made ${y} yards`, 1.6, '#ffb070'); }
    if(y >= togo - .01){
      const pts = G.tax ? 8 : (G.R.tdPts || 6); G.tax = false; G.score[0] += pts; G.stats.td++; Snd.play('td'); Snd.roar(1); updHUD();
      showBanner('BAT TOUCHDOWN!', `+${pts} points. Untouchable.`, 1.8, '#c9a0ff');
      return after(2, () => { G.pat = true; G.patTeam = 0; G.los = 98; G.poss = 0; setDown(1, 3); precallPat(); });
    }
    if(burnt && y < G.toGo){ G.los = clamp(G.los + d*y, 11, 109); G.toGo = Math.max(1, G.toGo - y); G.poss = 1; G.los = clamp(G.los, 11, 109); setDown(1, 10); G.drive = { stopUsed:false, speedUsed:false, freeze:false, biffSurge:false }; showBanner('TURNOVER ON DOWNS', 'Should have stayed in the shade', 1.6, '#ff8aa0'); moAdd(-MOMENTUM.loss.turnover); updHUD(); setUpFormation(); return after(1.8, () => G.qt <= 0 ? quarterEnd() : precall()); }
    G.los = clamp(G.los + d*y, 11, 109); setDown(1, 10); G.drive = { stopUsed:false, speedUsed:false, freeze:false, biffSurge:false };
    showBanner('BAT TRICK!', `+${y} yds · FIRST DOWN`, 1.6, '#c9a0ff'); Snd.play('cheer', .6); updHUD(); setUpFormation();
    after(1.8, () => G.qt <= 0 ? quarterEnd() : precall());
  }
  /* Boo flickers: SOLID for sig% of every 1.8s cycle (measured from the snap) */
  function booSolid(){ const P = G.play, frac = CH.boo.sig.vals[G.sg('boo')]/100 - (G.tac === 'sunlight' ? .15 : 0), t = (P ? Math.max(0, P.t) : 0) + .35; return (t % 1.8)/1.8 < frac; }

  /* ================= the monthly event modes (rules come from EVENTS[m].rules) ================= */
  const PRANKS = [ { id:'ice', n:'ICE RINK', sub:'Everyone skids' }, { id:'turbo', n:'TURBO', sub:'Everyone is 25% faster' }, { id:'moon', n:'MOON GRAVITY', sub:'Passes float, hands are sticky' }, { id:'big', n:'BIG HEADS', sub:'Tackles are easier. Heads are huge.' } ];
  function evQuarter(){
    const pr = pick(PRANKS.filter(p => !G.evx.prank || p.id !== G.evx.prank.id)); G.evx.prank = pr;
    G.accM = pr.id === 'ice' ? .45 : 1; G.spdM = pr.id === 'turbo' ? 1.25 : 1; G.gravM = pr.id === 'moon' ? 1.45 : 1; G.bigHead = pr.id === 'big' ? 1.7 : 1;
    setTimeout(() => { if(G && !G.over) showBanner('PRANK: ' + pr.n, pr.sub, 2, '#ffd23a'); }, 1700);
  }
  function evSpawn(P){
    const R = G.R, d = P.d, los = G.los; P.items = []; P.hz = []; P.wind = 0; P.sleepT = rnd(1.6, 3);
    const rx = () => rnd(3, 27), ry = () => clamp(los + d*rnd(3, 22), 12, 108);
    if(R.items) for(let i = 0; i < R.items.n; i++) P.items.push({ k:R.items.k, x:rx(), y:ry(), t:rnd(0, 3) });
    if(R.mud) for(let i = 0; i < R.mud; i++) P.hz.push({ k:'mud', x:rx(), y:ry(), r:2.7 });
    if(R.booms) for(let i = 0; i < R.booms; i++) P.hz.push({ k:'boom', x:rx(), y:ry(), r:2.5, fuse:1.1 + i*.55 + rnd(0, .5), max:2 });
    if(R.hay) for(let i = 0; i < R.hay; i++) P.hz.push({ k:'hay', x:rnd(4, 26), y:ry(), r:1.05 });
    if(R.sprinklers) for(let i = 0; i < R.sprinklers; i++) P.hz.push({ k:'spr', x:i ? 25 : 5, y:clamp(los + d*(9 + i*7), 12, 108), r:3, vx:(i ? -1 : 1)*rnd(4, 6) });
    if(R.bees) P.hz.push({ k:'bee', x:Math.random() < .5 ? 3 : 27, y:clamp(los + d*14, 12, 108), r:1.8, vx:0, vy:0 });
    if(R.wind){ P.wind = (Math.random() < .5 ? -1 : 1)*rnd(2.2, 3.8); popAt(15, los + d*5, P.wind > 0 ? 'GUST  >>>' : '<<<  GUST', '#9fe8ff'); }
  }
  function evPick(e, it){
    const k = it.k, mine = e.team === 0; it.got = true; Snd.play('coin');
    if(k === 'coffee'){ e.boost = 3.5; if(e.stun > 0){ e.stun = 0; e.sleepy = 0; } popAt(e.x, e.y + 2, 'JITTERS!', '#c98a4b'); }
    else if(k === 'heart'){ G.evx.hearts[e.team]++; popAt(e.x, e.y + 2, 'HEART!', '#ff5a8a'); if(G.evx.hearts[e.team] % 3 === 0){ G.score[e.team] += 3; popAt(e.x, e.y + 4, '+3 CUPID!', '#ff5a8a'); Snd.play('sparkle'); updHUD(); } }
    else if(k === 'coin'){ G.score[e.team] += 1; popAt(e.x, e.y + 2, '+1 GOLD!', '#ffd23a'); Snd.play('fg'); updHUD(); }
    else if(k === 'icecream'){ e.boost = 4; popAt(e.x, e.y + 2, 'BRAIN FREEZE!', '#7ad8ff'); }
    else if(k === 'pie'){ e.shrug = (e.shrug || 0) + 1; popAt(e.x, e.y + 2, 'PIE ARMOUR!', '#c0662a'); }
    else if(k === 'present'){ const r = Math.random();
      if(r < .5){ e.boost = 4; popAt(e.x, e.y + 2, 'HOT COCOA!', '#c98a4b'); }
      else if(r < .8){ const foe = G.play.ents.filter(o => o.team !== e.team && o.role !== 'OL').sort((a, b) => D(a, e) - D(b, e))[0]; if(foe){ foe.stun = Math.max(foe.stun, 1); popAt(foe.x, foe.y + 2, 'SNOWBALL!', '#bfe8ff'); } }
      else { e.slowT = 3; popAt(e.x, e.y + 2, 'COAL!', '#8a8a96'); } }
  }
  function evStep(P, dt){
    const R = G.R, E = P.ents;
    for(const it of P.items){ it.t += dt; if(it.got) continue; for(const e of E){ if(e.role === 'OL' || e.stun > 0 || e.frozen > 0) continue; if(D(e, it) < 1.35){ evPick(e, it); break; } } }
    P.items = P.items.filter(i => !i.got);
    for(const h of P.hz){
      if(h.k === 'mud'){ for(const e of E) if(e.role !== 'OL' && Math.hypot(e.x - h.x, (e.y - h.y)*1.2) < h.r) e.slow = Math.min(e.slow, .5); }
      else if(h.k === 'boom'){ h.fuse -= dt; if(h.fuse <= 0 && !h.gone){ h.gone = true; popAt(h.x, h.y + 1, 'BOOM!', '#ff4d4d'); Snd.play('big'); shake(9); for(const e of E){ if(e.role !== 'OL' && D(e, h) < h.r){ e.stun = Math.max(e.stun, 1.2); const dx = e.x - h.x, dy = e.y - h.y, dd = Math.hypot(dx, dy) || 1; e.x = clamp(e.x + dx/dd*1.2, .8, 29.2); e.y += dy/dd*1.2; } } for(let i = 0; i < 18; i++) G.parts.push({ x:h.x, y:h.y, vx:rnd(-9, 9), vy:rnd(-9, 9), life:.8, col:pick(['#ff4d4d','#ffd23a','#fff']), s:4, g:0 }); } }
      else if(h.k === 'hay'){ for(const e of E){ if(e.role === 'OL') continue; const dx = e.x - h.x, dy = e.y - h.y, dd = Math.hypot(dx, dy); if(dd < h.r + .55){ const u = dd || 1; e.x = clamp(h.x + dx/u*(h.r + .6), .8, 29.2); e.y = h.y + dy/u*(h.r + .6); if(!(e.hayCd > 0)){ e.hayCd = 1.4; e.stun = Math.max(e.stun, .5); e.slow = .5; if(e.hero || e === P.carrier) popAt(e.x, e.y + 2, 'OOF! HAY!', '#e8c458'); } } } }
      else if(h.k === 'spr'){ h.x += h.vx*dt; if(h.x < 3 || h.x > 27) h.vx *= -1; for(const e of E){ if(e.role === 'OL' || e.stun > 0 || (e.sprCd > 0)) continue; if(Math.hypot(e.x - h.x, (e.y - h.y)) < h.r){ e.sprCd = 1.8; e.stun = Math.max(e.stun, .8); e.slow = .3; popAt(e.x, e.y + 2, 'SPLASH!', '#6ad0ff'); Snd.play('slide'); } } }
      else if(h.k === 'bee'){ const tg = P.carrier || P.qb; if(tg){ const dx = tg.x - h.x, dy = tg.y - h.y, dd = Math.hypot(dx, dy) || 1, sp = 3.4; h.vx += (dx/dd*sp - h.vx)*dt*3; h.vy += (dy/dd*sp - h.vy)*dt*3; h.x += h.vx*dt; h.y += h.vy*dt;
        for(const e of E){ if(e.role === 'OL' || e.beeCd > 0) continue; if(Math.hypot(e.x - h.x, e.y - h.y) < h.r){ e.beeCd = 2.2; e.stun = Math.max(e.stun, 1); popAt(e.x, e.y + 2, 'BEE STING!', '#ffc21a'); Snd.play('hit', .6); h.x = clamp(h.x + (Math.random() < .5 ? -1 : 1)*5, 1, 29); } } } }
    }
    P.hz = P.hz.filter(h => !h.gone);
    for(const e of E){ if(e.hayCd > 0) e.hayCd -= dt; if(e.sprCd > 0) e.sprCd -= dt; if(e.beeCd > 0) e.beeCd -= dt; if(e.sleepy > 0) e.sleepy -= dt; }
    if(R.wind && P.wind) for(const e of E){ if(e.role !== 'OL' && !e.eng) e.x = clamp(e.x + P.wind*dt*.35, .8, 29.2); }
    if(R.sleepy){ P.sleepT -= dt; if(P.sleepT <= 0){ P.sleepT = rnd(2.2, 4.2); const c = E.filter(e => e.role !== 'OL' && e.stun <= 0 && e !== P.carrier); const e = c[Math.floor(Math.random()*c.length)]; if(e){ e.stun = 1.6; e.sleepy = 1.6; popAt(e.x, e.y + 2, 'Zzz...', '#bfa8ff'); } } }
  }
  /* Trick-or-Treat: three mystery bags before every one of your drives */
  const BAGS = [
    { t:1, id:'bar',   n:'Full-Size Bar',  d:'+10 yards and a first down' },
    { t:1, id:'rush',  n:'Sugar Rush',     d:'Your whole team is 20% faster this drive' },
    { t:1, id:'time',  n:'Free Time',      d:'The clock is frozen this drive' },
    { t:0, id:'apple', n:'Razor Apple',    d:'-5 yards. Ouch.' },
    { t:0, id:'scare', n:'Jump Scare',     d:'-8 seconds. You screamed for a while.' },
  ];
  function openBags(){
    const bags = [0, 1, 2].map(() => Math.random() < .7 ? pick(BAGS.filter(b => b.t)) : pick(BAGS.filter(b => !b.t)));
    const finish = i => { const b = bags[i], d = dir(); G.phase = 'precall';
      if(b.id === 'bar'){ G.los = clamp(G.los + d*10, 11, 109); setDown(1, 10); } if(b.id === 'rush'){ G.drive.rush = true; } if(b.id === 'time'){ G.drive.freeze = true; }
      if(b.id === 'apple'){ G.los = clamp(G.los - d*5, 11, 109); setDown(G.down, Math.min(G.toGo + 5, 20)); } if(b.id === 'scare'){ G.qt = Math.max(1, G.qt - 8); }
      showBanner((b.t ? 'TREAT! ' : 'TRICK! ') + b.n, b.d, 1.7, b.t ? '#ffd23a' : '#ff6a9a'); Snd.play(b.t ? 'sparkle' : 'boo'); setUpFormation(); updHUD(); after(1.8, () => { precall(); }); };
    if(G.bot){ return after(.05, () => finish(Math.floor(Math.random()*3))); }
    G.phase = 'decree'; Snd.play('decree');
    const box = UI.el(`<div class="resultbox" id="bags"><div style="width:100%"><div class="lil" style="text-align:center;font-size:30px;color:#fff;-webkit-text-stroke:6px #2a1a33;paint-order:stroke fill;margin-bottom:6px">TRICK OR TREAT?</div><div class="mut" style="text-align:center;color:#ffe6c8;margin:0 0 12px">Pick a candy bag for this drive. No peeking.</div><div class="cards3">${bags.map((b, i) => `<div class="rule" data-bag="${i}" style="animation-delay:${i*.12}s"><span class="ri">🎃</span>Mystery bag<span>Tap to open</span></div>`).join('')}</div></div></div>`);
    hud.appendChild(box);
    $$('.rule', box).forEach(el => el.onclick = () => { const i = +el.dataset.bag; box.remove(); finish(i); });
  }
  /* look: weather glyphs, hats, field palette, items and hazards */
  function evDrawUnder(P){
    if(!P || !P.hz) return;
    for(const h of P.hz){ const x = wx(h.x), y = wy(h.y);
      if(h.k === 'mud'){ g.fillStyle = 'rgba(92,58,30,.78)'; g.beginPath(); g.ellipse(x, y, h.r*PX, h.r*PX*.7, 0, 0, 7); g.fill(); g.strokeStyle = '#2a1a33'; g.lineWidth = 2; g.stroke(); }
      if(h.k === 'boom'){ const k = 1 - h.fuse/h.max, pul = 1 + Math.sin(G.t*(10 + k*20))*.1; g.strokeStyle = `rgba(255,60,60,${.3 + k*.6})`; g.lineWidth = 3; g.beginPath(); g.arc(x, y, h.r*PX*Math.min(1, .35 + k*.7), 0, 7); g.stroke(); g.save(); g.translate(x, y); g.scale(pul, pul); g.font = `${PX*1.6}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🧨', 0, 0); g.restore(); }
      if(h.k === 'spr'){ g.fillStyle = 'rgba(110,208,255,.35)'; g.beginPath(); g.arc(x, y, h.r*PX, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; for(let i = 0; i < 7; i++){ const a = G.t*5 + i*.9; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a)*h.r*PX, y + Math.sin(a)*h.r*PX*.8); g.stroke(); } g.fillStyle = '#6a6a82'; g.beginPath(); g.arc(x, y, PX*.5, 0, 7); g.fill(); g.stroke(); }
      if(h.k === 'hay'){ g.fillStyle = '#e0b84a'; g.strokeStyle = '#2a1a33'; g.lineWidth = 3; g.beginPath(); g.roundRect(x - PX*1.05, y - PX*.8, PX*2.1, PX*1.6, 6); g.fill(); g.stroke(); g.strokeStyle = '#a8791e'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - PX*.8, y - PX*.2); g.lineTo(x + PX*.8, y - PX*.2); g.moveTo(x - PX*.8, y + PX*.3); g.lineTo(x + PX*.8, y + PX*.3); g.stroke(); }
    }
  }
  const ITEM_EMOJI = { coffee:'☕', heart:'💗', coin:'🪙', icecream:'🍦', pie:'🥧', present:'🎁' };
  function evDrawOver(P){
    if(!P || !P.items) return;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for(const it of P.items){ const x = wx(it.x), y = wy(it.y) - Math.abs(Math.sin(it.t*3))*6 - PX*.5; g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.ellipse(x, wy(it.y) + 2, PX*.9, PX*.45, 0, 0, 7); g.fill(); g.font = `${PX*1.5}px serif`; g.fillText(ITEM_EMOJI[it.k] || '?', x, y); }
    for(const h of P.hz) if(h.k === 'bee'){ const x = wx(h.x), y = wy(h.y); for(let i = 0; i < 6; i++){ const a = G.t*7 + i*1.05; g.font = `${PX*1.0}px serif`; g.fillText('🐝', x + Math.cos(a)*PX*1.1, y + Math.sin(a*1.3)*PX*.9 - PX*.8); } }
    if(P.wind){ g.fillStyle = 'rgba(255,255,255,.8)'; g.font = `${PX*1.3}px 'Lilita One'`; g.fillText(P.wind > 0 ? 'wind  >>>' : '<<<  wind', W/2, H*.2); }
  }
  function evWeather(){
    const L = G.look; if(!L || !L.parts) return; g.textAlign = 'center'; g.textBaseline = 'middle'; g.globalAlpha = .75;
    for(let i = 0; i < 16; i++){ const sp = 38 + (i*37 % 50), x = ((i*91.3 + Math.sin(G.t*.6 + i)*24) % (W + 40)), y = ((G.t*sp + i*61) % (H + 40)) - 20; g.font = `${12 + (i % 3)*5}px serif`; g.fillText(L.parts[i % L.parts.length], x, y); }
    g.globalAlpha = 1;
  }

  /* ================= effects & HUD ================= */
  function popAt(x, y, txt, col = '#fff'){ G.pops.push({ x, y, txt, col, t:0 }); }
  function shake(m){ G.shake = Math.max(G.shake, REDUCED ? m*.25 : m); }
  function showBanner(t, sub = '', dur = 1.4, col = '#fff'){
    const b = document.createElement('div'); b.className = 'banner in'; b.style.color = col === '#fff' ? '#fff' : col; b.style.animationDuration = dur + 's'; b.innerHTML = t + (sub ? `<small>${sub}</small>` : '');
    hud.appendChild(b); setTimeout(() => b.remove(), dur*1000/(G.speed || 1) + 100);
  }
  function hint(t){ let h = $('#mhint'); if(!h) return; h.classList.toggle('hidden', !t); h.textContent = t || ''; }
  function hudHTML(){
    const rv = G.rv;
    return `<div class="sbd"><div class="tm" style="background:${MY.j}"><small>HAIL MARY</small><span id="sc0">0</span></div><div class="mid"><span id="sq">Q1</span><b id="sclock" style="font-size:18px">0:45</b></div><div class="tm" style="background:${rv.col[0]};color:${rv.col[1] === '#fff3c4' ? '#fff' : '#fff'}"><small>${rv.team.toUpperCase()}</small><span id="sc1">0</span></div></div>
      <div class="dd" id="dd"></div><div class="pp"><button class="chipbtn" id="mpause" style="background:linear-gradient(#cbb8ff,#7a5aff)"><b class="lil" style="font-size:16px;color:#fff">II</b></button></div>
      <div class="hint hidden" id="mhint"></div>
      <div class="mbar"><div class="mo" id="mo"></div><div class="abrow" id="abrow"></div><div class="playrow" id="callrow"></div></div>`;
  }
  function updHUD(){
    if(!$('#sc0')) return; $('#sc0').textContent = G.score[0]; $('#sc1').textContent = G.score[1];
    const q = G.ot ? 'OT' : 'Q' + G.q; $('#sq').innerHTML = (G.poss === 0 ? '<i class="poss"></i>' : '') + q + (G.poss === 1 ? ' <i class="poss"></i>' : '');
    const sec = Math.ceil(Math.max(0, G.qt)); $('#sclock').textContent = Math.floor(sec/60) + ':' + String(sec % 60).padStart(2, '0');
    const dn = ['1st','2nd','3rd','4th'][G.down-1]; $('#dd').innerHTML = G.pat ? 'EXTRA POINT' : G.pat2 ? '2-POINT TRY' : `${G.poss === 0 ? 'YOUR BALL' : G.rv.team.toUpperCase() + ' BALL'} · ${dn} & ${G.goalToGo ? 'Goal' : G.toGo} · ${spotLabel()}`;
  }
  function updChips(){
    const row = $('#abrow'); if(!row) return;
    const vis = a => { if(G.phase === 'kick' || G.phase === 'decree' || G.phase === 'intro' || G.phase === 'special') return false; if(a.id === 'rewind') return true; if(a.id === 'bat') return false; if(['gus','dale','nancy'].includes(a.id)) return G.poss === 1; if(['biff','pete','stop','mayor','horn','twins'].includes(a.id)) return G.poss === 0; if(a.id === 'dottie') return G.poss === 0 && G.down === 4; return true; };
    row.innerHTML = G.ab.filter(vis).map(a => {
      const ready = abReady(a), nm = a.id === 'biff' && G.sit.biff > 0 ? `zZ ${G.sit.biff}` : a.name;
      const cd = a.cd > 0 ? a.cd : a.uses <= 0 ? '✕' : (a.id === 'biff' && G.sit.biff > 0) ? '🪑' : '';
      const mc = moCost(a.id), st = fatOf(a.cid);
      return `<div class="abw"><button class="abtn ${a.armed ? 'armed' : ready ? 'ready' : ''} ${mc > G.mo && !a.armed ? 'poor' : ''}" data-ab="${a.id}">${ic(a.icon)}${cd !== '' ? `<div class="cdn">${cd}</div>` : ''}${mc ? `<i class="mc">${mc}</i>` : a.uses < 50 && a.uses > 0 ? `<i class="mc ch">×${a.uses}</i>` : ''}<i class="stb"><i style="width:${st}%;background:${st < 38 ? '#ff5a5a' : st < 60 ? '#ffd23a' : '#6dff8d'}"></i></i></button><span class="nm">${nm}</span></div>`;
    }).join('');
  }

  /* ================= input ================= */
  const toWorld = (px, py) => ({ x:px/PX - MG, y:G.camY + (G.camS - py)/PX });
  function bindInput(){
    hud.onclick = e => {
      const pc = e.target.closest('[data-pc]'); if(pc){ choose(pc.dataset.pc); return; }
      const dc = e.target.closest('[data-dc]'); if(dc){ if(G.phase !== 'precall') return; $('#callrow').innerHTML = ''; hint(''); const call = dc.dataset.dc; G.myCall = call; opponentPlay(call); return; }
      const ab = e.target.closest('[data-ab]'); if(ab){ Snd.unlock(); useAbility(ab.dataset.ab); }
    };
    cv.onpointerdown = e => {
      if(G && G.phase === 'precall' && !G.over && !G.paused && !G.pat && G.ents){ const r = cv.getBoundingClientRect(), w = toWorld(e.clientX - r.left, e.clientY - r.top);
        const roles = G.poss === 1 ? ['LB','CB','S'] : ['WR','TE','RB'], c = G.ents.filter(q => q.team === 0 && roles.includes(q.role)).sort((a, b) => D(a, w) - D(b, w))[0];
        if(c && D(c, w) < 2.6){ ptr = { pre:c, id:e.pointerId }; try{ cv.setPointerCapture(e.pointerId); }catch(_){} } return; }
      if(!G || G.phase !== 'live' || G.over || G.paused) return; const r = cv.getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top; Snd.unlock();
      ptr = { id:e.pointerId, sx:x, sy:y, x, y, t0:performance.now(), moved:false, rec:null, drawing:false, path:[] };
      const P = G.play; if(P && P.pass && !P.thrown && P.off === 0){ const w = toWorld(x, y); const rec = P.ents.filter(q => q.team === 0 && ['WR','TE','RB'].includes(q.role)).sort((a,b2) => Math.hypot(a.x-w.x, a.y-w.y) - Math.hypot(b2.x-w.x, b2.y-w.y))[0]; if(rec && Math.hypot(rec.x-w.x, rec.y-w.y) < 3.2) ptr.rec = rec; }
      try{ cv.setPointerCapture(e.pointerId); }catch(_){}
    };
    cv.onpointermove = e => {
      if(ptr && ptr.pre && G && G.phase === 'precall'){ const r = cv.getBoundingClientRect(), w = toWorld(e.clientX - r.left, e.clientY - r.top), c = ptr.pre, d = dir();
        c.x = clamp(w.x, 1, 29); if(G.poss === 1) c.y = G.los + (-d)*clamp((w.y - G.los)*(-d), 1.4, 18); else if(c.role === 'RB') c.y = G.los - d*clamp((G.los - w.y)*d, 2.5, 7.5);
        if(!G.hints.pos){ G.hints.pos = 1; hint(G.poss === 1 ? 'Positioned! Shade a defender toward where you think the play goes.' : 'Alignment set: routes start from here.'); } return; }
      if(!ptr || !G || G.phase !== 'live') return; const r = cv.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top;
      const dx = ptr.x - ptr.sx, dy = ptr.y - ptr.sy, dist = Math.hypot(dx, dy); if(dist > 12) ptr.moved = true;
      const P = G.play;
      if(ptr.rec && dist > 16 && P.hotMax > 0 && P.hot < P.hotMax && !P.thrown){
        ptr.drawing = true; const w = toWorld(ptr.x, ptr.y), lp = ptr.path[ptr.path.length-1];
        if(!lp || Math.hypot(lp.x-w.x, lp.y-w.y) > .8) ptr.path.push({ x:clamp(w.x, .9, 29.1), y:w.y });
        G.joy = null; return;
      }
      if(!ptr.rec || (ptr.rec && P && P.hotMax === 0)){ const k = Math.min(1, dist/46); if(dist > 10) G.joy = { x:dx/dist*k, y:-dy/dist*k }; else G.joy = null; }
    };
    const up = e => {
      if(!ptr || !G) return; const p = ptr; ptr = null; G.joy = null; if(p.pre){ Snd.play('tap'); return; } if(G.phase !== 'live' || G.over) return;
      const P = G.play; if(!P) return; const dt = performance.now() - p.t0;
      if(p.drawing && p.path.length > 1 && p.rec){ p.rec.route = p.path.slice(); P.hot++; G.hotLeft = Math.max(0, G.hotLeft - 1); if(G.hotLeft === 0) after(.4, () => popAt(15, G.los + 4, 'WANDA IS OUT OF WHISTLE', '#ffd0a0')); popAt(p.rec.x, p.rec.y + 2, 'HOT ROUTE!', '#ffd23a'); Snd.play('ability'); if(P.hot === 1) UI.toast(`<b>Wanda:</b> ${pick(CH.wanda.lines)}`); return; }
      const tap = !p.moved && dt < 400; if(!tap && !p.rec) return;
      const w = toWorld(p.sx, p.sy);
      if(P.pass && !P.thrown && P.off === 0){ const rec = p.rec || P.ents.filter(q => q.team === 0 && ['WR','TE','RB'].includes(q.role)).sort((a,b2) => Math.hypot(a.x-w.x, a.y-w.y) - Math.hypot(b2.x-w.x, b2.y-w.y))[0]; if(rec) throwTo(rec); return; }
      if(P.carrier && P.carrier.team === 0){
        if(G.has('timmy')){ const mate = P.ents.filter(q => q.team === 0 && q !== P.carrier && ['WR','TE','RB','QB'].includes(q.role) && D(q, P.carrier) < 16).sort((a,b2) => Math.hypot(a.x-w.x, a.y-w.y) - Math.hypot(b2.x-w.x, b2.y-w.y))[0]; if(mate && Math.hypot(mate.x-w.x, mate.y-w.y) < 5){ lateral(mate); return; } }
        juke(); return;
      }
      if(P.df === 0){ const sw = P.ents.filter(q => q.team === 0 && q !== P.ctrl && q.stun <= 0).sort((a,b2) => Math.hypot(a.x-w.x, a.y-w.y) - Math.hypot(b2.x-w.x, b2.y-w.y))[0]; if(sw && Math.hypot(sw.x-w.x, sw.y-w.y) < 2.2){ P.ctrl = sw; P.lockCtrl = true; setTimeout(() => P.lockCtrl = false, 800); Snd.play('tap'); return; } dive(); }
    };
    cv.onpointerup = up; cv.onpointercancel = () => { ptr = null; G && (G.joy = null); };
  }
  function opponentPlay(call){
    const rv = G.rv, p = Math.random(), s = G.down === 4;
    G.phase = 'special';
    if(G.down === 4){ const gl = yToGoal(), fgD = gl + 17; if(fgD <= 28 + rv.rating*.4 + 6 && !G.ot){ return after(.2, () => doFG(1)); } if(G.toGo > 2 || gl > 55 && !G.ot) return after(.2, () => doPunt(1)); }
    const kind = G.oppKind || (p < Math.max(rv.pass, .5) ? 'quick' : 'run');
    G.phase = 'precall'; startPlay(kind, call);
  }

  /* ================= bot (headless testing) ================= */
  function botCall(){
    if(G.poss === 0){
      if(G.pat){ return choose('patk'); }
      if(G.down === 4 && !G.ot){ const gl = yToGoal(); const bt = abOf('bat'); if(bt && abReady(bt) && Math.random() < .9) return choose('bat'); const dk = abOf('dottie'); if(dk && abReady(dk) && !dk.armed) useAbility('dottie'); if(gl + 17 <= fgRange()) return choose('fg'); if(G.toGo <= 2 && gl < 60 && Math.random() < .6) return choose('run'); return choose('punt'); }
      const ab = abOf('biff'); if(ab && abReady(ab) && Math.random() < .5) useAbility('biff'); const hb = abOf('horn'); if(hb && abReady(hb) && !hb.armed && Math.random() < .5) useAbility('horn'); const mb = abOf('mayor'); if(mb && abReady(mb) && G.down >= 3 && Math.random() < .5){ G.phase = 'precall'; G.mo -= moCost('mayor'); applyRule(pick(['fifth','eminent','ref','tax','filibuster'])); mb.uses--; }
      const tw = abOf('twins'); if(tw && abReady(tw) && !tw.armed && Math.random() < .35) useAbility('twins');
      const r = Math.random(); return choose(r < .5 && !G.jam ? bestVs(G.shownCall) : r < .68 ? 'quick' : r < .8 ? 'deep' : r < .92 ? 'run' : pick(PL_IDS));
    }
    const rd = G.oppShown === 'heavy' ? pick(['goal','spy','bal']) : pick(['shell','bal','blitz']);
    G.myCall = Math.random() < .55 ? rd : pick(DC_IDS); opponentPlay(G.myCall);
  }
  function botTick(dt){
    if(G.phase !== 'live' || !G.play || G.play.over) return; const P = G.play;
    if(P.t < 0) return;
    if(P.off === 0 && P.pass && !P.thrown && P.screen && P.t > .85) throwTo(P.rb);
    if(P.off === 0 && P.pass && !P.thrown && P.t > (P.fake ? 1.4 : 1.0) + (P.bt || (P.bt = Math.random()*.9))){
      const open = P.ents.filter(e => e.team === 0 && ['WR','TE','RB'].includes(e.role)).map(r => ({ r, s:Math.min(...P.ents.filter(e => e.team === 1).map(e => D(e, r))) + (Math.abs(r.y - G.los)*.05) })).sort((a,b) => b.s - a.s)[0];
      if(open && (open.s > 3 || P.t > 2.3)) throwTo(open.r);
    }
    if(P.carrier && P.carrier.team === 0){ const v = aiCarrierDir(P.carrier); G.joy = { x:v.x, y:v.y }; const near = P.ents.some(e => e.team === 1 && D(e, P.carrier) < 2.4 && e.stun <= 0); if(near && Math.random() < .03 && !P.carrier.jukeCd){ juke(); } }
    else if(P.df === 0 && P.ctrl){ const tg = P.carrier || P.qb; G.joy = null; if(D(P.ctrl, tg) < 3.2 && Math.random() < .08) dive(); }
    for(const a of G.ab){ if(!['rewind','mayor','biff','horn','bat','twins','dottie'].includes(a.id) && abReady(a) && Math.random() < .02) useAbility(a.id); }
  }
  function botDefend(e, dt){ const P = G.play, tg = P.carrier || (P.ball && !P.ball.done ? { x:P.ball.tx, y:P.ball.ty } : P.qb); moveTo(e, tg.x, tg.y, .98, dt, 10); }

  /* ================= frame / render ================= */
  function frame(ts){
    raf = requestAnimationFrame(frame); if(!G) return;
    let dt = Math.min(.05, (ts - last)/1000); last = ts; if(G.paused) return; dt *= G.speed; G.t += dt;
    for(const t of G.timers.slice()){ t.left -= dt; if(t.left <= 0){ G.timers.splice(G.timers.indexOf(t), 1); t.fn(); } }
    if(G.slowT > 0){ G.slowT -= dt; if(G.slowT <= 0) G.slow = 1; }
    const sdt = dt * (G.slowT > 0 ? G.slow : 1); acc += sdt; let n = 0;
    while(acc >= STEP && n < (G.opt.bot ? 900 : 30)){ acc -= STEP; n++; if(G.phase === 'live') stepPlay(STEP); }
    if(G.phase === 'live') botHook(dt);
    /* clock end mid-play: keep running to end of play */
    G.pops.forEach(p => p.t += dt); G.pops = G.pops.filter(p => p.t < 1.4);
    for(const q of G.parts){ q.life -= dt; q.x += q.vx*dt; q.y += q.vy*dt; q.vy += (q.g ?? -14)*dt; } G.parts = G.parts.filter(q => q.life > 0);
    G.shake = Math.max(0, G.shake - 50*dt - G.shake*dt*3);
    if(!G.bot) wrap.style.transform = G.shake > .3 ? `translate(${(Math.random()-.5)*G.shake}px,${(Math.random()-.5)*G.shake}px)` : '';
    if(G.phase === 'live' && Math.floor(G.t*4) !== G.lastClk){ G.lastClk = Math.floor(G.t*4); updHUD(); updChipsMaybe(); }
    if(!G.opt.bot) render(dt);
  }
  function botHook(dt){ if(G.bot) botTick(dt); }
  let chipSig = '';
  function updChipsMaybe(){ const sig = G.ab.map(a => (abReady(a) ? 1 : 0) + ':' + a.cd + ':' + a.uses + (a.armed ? 'a' : '')).join(','); if(sig !== chipSig){ chipSig = sig; updChips(); } }

  const wx = x => (x + MG)*PX, wy = y => G.camS - (y - G.camY)*PX;
  function render(dt){
    if(!g) return;
    /* camera */
    const P = G.play, ph = G.phase;
    let ty = G.los + (dir())*3; if(ph === 'live' && P){ const f = P.carrier || (P.ball && !P.ball.done ? P.ball : P.qb); ty = (f.y) + P.d*(P.carrier ? 5 : 4); if(P.pass && !P.thrown) ty = G.los + P.d*4.5; }
    if(ph === 'live' && P && P.off === 1) ty = (P.carrier || P.qb).y + P.d*3;
    if(Math.abs(ty - G.camY) > 22) G.camY = ty; G.camY += (ty - G.camY)*Math.min(1, dt*(ph === 'live' ? 4.5 : 3)); G.camS = H*(G.poss === 0 ? .53 : .40);
    g.setTransform(DPR,0,0,DPR,0,0);
    drawField();
    const E = G.ents || [];
    /* markers */
    const losY = wy(G.los); g.fillStyle = 'rgba(70,140,255,.9)'; g.fillRect(wx(0), losY - 2, FW*PX, 4);
    g.fillStyle = 'rgba(255,225,60,.95)'; const fy = wy(G.fdY); if(!G.goalToGo && !G.pat) g.fillRect(wx(0), fy - 2, FW*PX, 4);
    /* puddles & pizza & fx under players */
    if(P){ for(const pd of P.puddles){ g.fillStyle = 'rgba(110,208,255,.55)'; g.strokeStyle = '#2a1a33'; g.lineWidth = 3; g.beginPath(); g.ellipse(wx(pd.x), wy(pd.y), pd.r*PX, pd.r*PX*.7, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#ffd23a'; g.fillRect(wx(pd.x) - 7, wy(pd.y) - 9, 14, 14); g.strokeRect(wx(pd.x) - 7, wy(pd.y) - 9, 14, 14); }
      if(P.pizza){ g.save(); g.translate(wx(P.pizza.x), wy(P.pizza.y)); g.rotate(P.pizza.t*5); g.fillStyle = '#ffc94a'; g.strokeStyle = '#2a1a33'; g.lineWidth = 3; g.beginPath(); g.moveTo(-9, -7); g.quadraticCurveTo(0, -14, 9, -7); g.lineTo(0, 11); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#d1202a'; g.beginPath(); g.arc(-2, -3, 2.5, 0, 7); g.arc(4, -1, 2.5, 0, 7); g.fill(); g.restore(); }
      if(P.smoke){ P.smoke.t += dt; g.globalAlpha = Math.max(0, 1 - P.smoke.t/.8); g.fillStyle = '#ffb0d8'; for(let i = 0; i < 6; i++){ g.beginPath(); g.arc(wx(P.smoke.x) + Math.cos(i*1.1)*P.smoke.t*30, wy(P.smoke.y) + Math.sin(i*1.1)*P.smoke.t*22, 10 + P.smoke.t*12, 0, 7); g.fill(); } g.globalAlpha = 1; }
      if(P.stopFx){ g.strokeStyle = '#ff3a4a'; g.lineWidth = 6; g.globalAlpha = Math.max(0, 1 - P.stopFx.t/.9); g.beginPath(); g.arc(wx(P.stopFx.x), wy(P.stopFx.y), P.stopFx.t*8*PX, 0, 7); g.stroke(); g.globalAlpha = 1; }
    }
    /* entities */
    const list = E.slice().sort((a,b) => wy(b.y) - wy(a.y) > 0 ? -1 : 1).sort((a,b) => wy(a.y) - wy(b.y));
    const ctrl = P ? (P.df === 0 ? P.ctrl : null) : null;
    if(G.ev) evDrawUnder(P);
    for(const e of list) drawPlayer(e, e === ctrl, P);
    if(P){ drawFXOver(P); } if(G.ev){ evDrawOver(P); evWeather(); }
    /* sidelined biff chair */
    if(G.sit && G.sit.biff > 0) drawChair();
    /* ball */
    drawBall(P);
    /* pops */
    for(const p of G.pops){ const a = Math.min(1, (1.4 - p.t)*1.5); g.save(); g.globalAlpha = a; g.font = `${Math.min(24, 14 + (1.4-p.t)*0)}px 'Lilita One'`; g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = '#2a1a33'; g.fillStyle = p.col; const x = wx(p.x), y = wy(p.y) - 40 - p.t*28; g.strokeText(p.txt, x, y); g.fillText(p.txt, x, y); g.restore(); }
    for(const q of G.parts){ g.fillStyle = q.col; g.globalAlpha = Math.min(1, q.life*2); g.fillRect(wx(q.x), wy(q.y), q.s, q.s); } g.globalAlpha = 1;
    if(G.slowT > 0 && G.slow < .7){ g.fillStyle = 'rgba(120,200,255,.12)'; g.fillRect(0, 0, W, H); }
    drawJoy();
  }
  function drawField(){
    const top = G.camY + G.camS/PX + 4, bot = G.camY - (H - G.camS)/PX - 4;
    g.fillStyle = '#2a7a3a'; g.fillRect(0, 0, W, H);
    /* crowd margin */
    g.fillStyle = '#1d5a2c'; g.fillRect(0, 0, wx(0) - 2, H); g.fillRect(wx(FW) + 2, 0, W, H);
    const cols = ['#e0304f','#ffd23a','#4aa8ff','#fff','#c870ff','#ff9a3c'];
    for(let y = Math.floor(bot); y < top; y += 1.3){ for(const sx of [0, 1]){ const hx = sx ? wx(FW) + 10 + ((y*7)%1)*8 : wx(0) - 12 - ((y*7)%1)*6; g.fillStyle = cols[Math.abs(Math.floor(y*3)) % cols.length]; g.beginPath(); g.arc(hx, wy(y), 4, 0, 7); g.fill(); } }
    for(let y = Math.floor(bot/5)*5; y < top; y += 5){
      const odd = Math.abs(Math.floor(y/5)) % 2; const yy = wy(y + 5), hh = 5*PX; const F = G.field; g.fillStyle = F ? (odd ? F.g1 : F.g2) : odd ? '#3fa84f' : '#46b358'; g.fillRect(wx(0), yy, FW*PX, hh + 1);
    }
    /* end zones */
    const ez = (y0, y1, col, txt, flip) => { const a = wy(y1), b = wy(y0); g.fillStyle = col; g.fillRect(wx(0), a, FW*PX, b - a); g.save(); g.translate(W/2, (a + b)/2); g.rotate(flip ? Math.PI : 0); g.font = `${Math.min(34, PX*2.6)}px Bungee, 'Lilita One'`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(255,255,255,.85)'; g.fillText(txt, 0, 0); g.restore(); };
    ez(0, 10, MY.h, 'HAIL MARY HEIGHTS', false); ez(110, 120, G.rv.col[0], G.rv.name.toUpperCase(), true);
    if(G.field && G.field.dark){ g.fillStyle = `rgba(6,10,40,${G.field.dark})`; g.fillRect(0, 0, W, H); if(G.floods){ g.save(); g.globalCompositeOperation = 'lighter'; for(const [fx, fy] of [[.12, .12], [.88, .12], [.12, .86], [.88, .86]]){ const gr = g.createRadialGradient(W*fx, H*fy, 4, W*fx, H*fy, H*.5); gr.addColorStop(0, 'rgba(255,248,190,.28)'); gr.addColorStop(1, 'rgba(255,248,190,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); } g.restore(); } }
    /* lines */
    g.lineWidth = 2; for(let y = 10; y <= 110; y += 5){ if(y < bot - 1 || y > top + 1) continue; g.strokeStyle = (y%10 === 0) ? 'rgba(255,255,255,.85)' : 'rgba(255,255,255,.4)'; g.beginPath(); g.moveTo(wx(0), wy(y)); g.lineTo(wx(FW), wy(y)); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,.55)'; for(let y = 11; y < 110; y++){ if(y < bot || y > top) continue; for(const x of [12.5, 17.5]) g.fillRect(wx(x) - 3, wy(y), 6, 1.5); g.fillRect(wx(1.2), wy(y), 5, 1.5); g.fillRect(wx(FW - 1.2) - 5, wy(y), 5, 1.5); }
    g.font = `${PX*1.9}px Bungee, 'Lilita One'`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(255,255,255,.55)';
    for(let y = 20; y <= 100; y += 10){ if(y < bot || y > top) continue; const n = String(50 - Math.abs(50 - y + 10)*1 + 0).replace(/^-/,''); const lab = (y <= 60 ? (y - 10) : (110 - y)); g.save(); g.translate(wx(5), wy(y)); g.rotate(-Math.PI/2*0); g.fillText(String(lab), 0, -PX*.1); g.restore(); g.save(); g.translate(wx(FW - 5), wy(y)); g.fillText(String(lab), 0, -PX*.1); g.restore(); }
    g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.moveTo(wx(0), 0); g.lineTo(wx(0), H); g.moveTo(wx(FW), 0); g.lineTo(wx(FW), H); g.stroke();
    /* goalposts */
    for(const [y, c] of [[0, 1], [120, -1]]){ const yy = wy(c === 1 ? 10 : 110); if(yy < -40 || yy > H + 40) continue; g.strokeStyle = '#ffd23a'; g.lineWidth = 5; g.beginPath(); g.moveTo(wx(12), yy - c*14); g.lineTo(wx(12), yy + (c === 1 ? 0 : 0) - 0); g.moveTo(wx(18), yy - c*14); g.lineTo(wx(18), yy); g.moveTo(wx(12), yy - c*14); g.lineTo(wx(18), yy - c*14); g.stroke(); }
  }
  function drawBall(P){
    if(!P) return; let x, y, z = 0, show = true;
    if(P.ball && !P.ball.done){ x = P.ball.x; y = P.ball.y; z = P.ball.z; }
    else if(P.carrier){ x = P.carrier.x + P.carrier.face*0; y = P.carrier.y; z = .9; }
    else if(P.qb && P.qb.holding){ x = P.qb.x + .2; y = P.qb.y + .2; z = 1.1; }
    else return;
    const sx = wx(x), sy = wy(y);
    g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(sx, sy + 3, 6 + z*.4, 3, 0, 0, 7); g.fill();
    const by = sy - z*PX*.55; g.save(); g.translate(sx, by); g.rotate(P.ball && !P.ball.done ? G.t*18 : -.5); g.fillStyle = '#b8652d'; g.strokeStyle = '#2a1a33'; g.lineWidth = 2.5; g.beginPath(); g.ellipse(0, 0, 9, 5.6, 0, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-3.5, 0); g.lineTo(3.5, 0); g.moveTo(-1.5, -1.8); g.lineTo(-1.5, 1.8); g.moveTo(1.5, -1.8); g.lineTo(1.5, 1.8); g.stroke(); g.restore();
  }
  function drawPlayer(e, isCtrl, P){
    const x = wx(e.x), y = wy(e.y), s = PX*(e.hero ? 1.38 : 1.2), sp = Math.hypot(e.vx, e.vy), run = Math.sin(G.t*(8 + sp*1.1) + e.ph) * Math.min(1, sp/4);
    const down = e.stun > .15 && e.role !== 'OL' && e.stun < 5, mine = e.team === 0;
    const jc = mine ? MY.j : G.rv.col[0], ac = mine ? MY.a : G.rv.col[1];
    g.save(); g.translate(x, y);
    const ghost = e.cid === 'boo' && e.team === 0; const gSolid = ghost ? booSolid() : true; if(ghost) g.globalAlpha = gSolid ? 1 : .36;
    g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(0, 2, s*.7, s*.32, 0, 0, 7); g.fill();
    if(e.hero){ g.strokeStyle = RAR[CH[e.cid].rar].c; g.lineWidth = 3; g.globalAlpha = .85; g.beginPath(); g.ellipse(0, 2, s*.95, s*.45, 0, 0, 7); g.stroke(); g.globalAlpha = 1; }
    if(e === (P && P.carrier)){ g.strokeStyle = '#ffd23a'; g.lineWidth = 3.5; g.beginPath(); g.ellipse(0, 2, s*1.05 + Math.sin(G.t*8)*2, s*.52, 0, 0, 7); g.stroke(); }
    if(isCtrl){ g.fillStyle = '#6dff8d'; g.strokeStyle = '#2a1a33'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, -s*3.1 - Math.sin(G.t*6)*3); g.lineTo(-7, -s*3.1 - 11 - Math.sin(G.t*6)*3); g.lineTo(7, -s*3.1 - 11 - Math.sin(G.t*6)*3); g.closePath(); g.fill(); g.stroke(); }
    if(down){ g.rotate(1.35*(e.x < 15 ? 1 : -1)); g.translate(0, -s*.3); }
    else { g.rotate(clamp(e.vx*.03, -.3, .3)); g.translate(0, -Math.abs(run)*3); }
    /* legs */
    g.lineWidth = 2.5; g.strokeStyle = '#2a1a33'; g.fillStyle = '#e8e8f0';
    g.fillRect(-s*.32 + run*3, -s*.45, s*.26, s*.5); g.fillRect(s*.06 - run*3, -s*.45, s*.26, s*.5);
    /* torso */
    g.fillStyle = jc; g.beginPath(); g.roundRect(-s*.52, -s*1.35, s*1.04, s*1.0, s*.3); g.fill(); g.stroke();
    g.fillStyle = ac; g.fillRect(-s*.52, -s*.62, s*1.04, s*.1);
    /* head */
    const hs = s*(e.hero ? 1.75 : 1.05)*(G.bigHead > 1 ? G.bigHead : 1);
    if(e.hero && heads[e.cid]){ g.drawImage(heads[e.cid], -hs/2, -s*1.4 - hs*.88, hs, hs); }
    else { g.fillStyle = jc; g.beginPath(); g.arc(0, -s*1.75, s*.55, 0, 7); g.fill(); g.stroke(); g.fillStyle = ac; g.fillRect(-s*.06, -s*2.3, s*.12, s*.55); g.strokeStyle = '#2a1a33'; g.lineWidth = 2; g.beginPath(); g.arc(0, -s*1.62, s*.38, .2, Math.PI - .2); g.stroke(); }
    if(e.role === 'QB' && !e.hero){ g.fillStyle = '#fff'; g.fillRect(-s*.2, -s*1.2, s*.4, s*.14); }
    if(G.look && G.look.hat && e.role !== 'OL'){ g.font = `${s*(e.hero ? 1.1 : .9)}px serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText(G.look.hat, 0, -s*(e.hero ? 1.4 : 1.55) - hs*(e.hero ? .78 : .35)); }
    if(e.sleepy > 0 || e.asleep > 0){ g.font = `${s*.8}px 'Lilita One'`; g.textAlign = 'center'; g.fillStyle = '#d6c8ff'; g.strokeStyle = '#2a1a33'; g.lineWidth = 3; const zy = -s*3.2 - Math.sin(G.t*4)*3; g.strokeText('Zzz', s*.4, zy); g.fillText('Zzz', s*.4, zy); }
    if(e.tired && e.team === 0 && e.hero){ g.font = `${s*.75}px serif`; g.textAlign = 'center'; g.fillText('💦', s*.9, -s*2.6 - Math.abs(Math.sin(G.t*5))*3); }
    if(e.drowsy > 0){ g.font = `${s*.8}px 'Lilita One'`; g.textAlign = 'center'; g.fillStyle = '#7af0c0'; g.fillText('...', 0, -s*3.1); }
    g.restore();
    /* status */
    if(e.frozen > 0){ g.fillStyle = 'rgba(255,60,80,.35)'; g.beginPath(); g.arc(x, y - s, s*1.2, 0, 7); g.fill(); g.font = '12px Lilita One'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText('STOP', x, y - s*3.1); }
    if(e.shrug > 0 && e.team === 0){ g.font = '12px Lilita One'; g.textAlign = 'center'; g.fillStyle = '#ffd23a'; g.strokeStyle = '#2a1a33'; g.lineWidth = 3; g.strokeText('💪', x, y - s*3); g.fillText('💪', x, y - s*3); }
    if(P && P.pass && !P.thrown && P.off === 0 && ['WR','TE','RB'].includes(e.role) && e.team === 0 && P.t > 0){
      const live = G.has('terry') && P.t < strWin(); if(G.has('terry') && !live && !P.staticT){ P.staticT = 1; popAt(15, G.los + P.d*9, 'Red String: STATIC...', '#d0c8e8'); }
      const info = openness(P, e); let col = (live && info) ? info.col : '#fff'; if(e.cid === 'boo') col = booSolid() ? '#ffffff' : '#9b7bff';
      g.strokeStyle = col; g.lineWidth = 3.5; g.setLineDash([5, 4]); g.lineDashOffset = -G.t*20; g.beginPath(); g.ellipse(x, y + 2, s*1.15, s*.6, 0, 0, 7); g.stroke(); g.setLineDash([]);
      if(live && info && info.best){ g.font = '20px Lilita One'; g.fillStyle = '#ffd23a'; g.strokeStyle = '#2a1a33'; g.lineWidth = 4; g.textAlign = 'center'; g.strokeText('★', x, y - s*3.0); g.fillText('★', x, y - s*3.0); }
      if(e.route && e.route.length){ g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; g.setLineDash([4,5]); g.beginPath(); g.moveTo(x, y); for(const w of e.route) g.lineTo(wx(w.x), wy(w.y)); g.stroke(); g.setLineDash([]); }
    }
    if(P && P.off === 0 && P.pass && !P.thrown && !P.over && e.team === 1 && e.rush && !e.eng && e.stun <= 0 && P.t > 0.2 && D(e, P.qb) < 7){ const pr = 1 + Math.sin(G.t*14)*.12; g.save(); g.translate(x, y - s*2.9); g.scale(pr, pr); g.fillStyle = '#ff2f4f'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 10, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.font = '16px Lilita One'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('!', 0, 1); g.restore(); }
    if(G.has && G.has('terry') && G.aw('terry') && G.phase === 'precall' && G.poss === 0 && e.team === 1 && e.role === 'LB'){ const bl = G.aiCall === 'blitz'; g.font = '22px Lilita One'; g.textAlign = 'center'; g.fillStyle = '#ff3a4a'; g.strokeStyle = '#fff'; g.lineWidth = 4; if(bl){ g.strokeText('!', x, y - s*2.7); g.fillText('!', x, y - s*2.7); } }
  }
  const strWin = () => (2.2 + G.sg('terry')*.25 + (G.aw('terry') ? .6 : 0))*(G.tac === 'brass' || G.tac === 'owls' ? .5 : 1);
  function openness(P, e){
    const ds = P.ents.filter(q => q.team === 1 && q.stun <= 0).map(q => D(q, e)); const sep = Math.min(...ds);
    const recs = P.ents.filter(q => q.team === 0 && ['WR','TE','RB'].includes(q.role)); let bestSep = -1, best = null; for(const r of recs){ const s2 = Math.min(...P.ents.filter(q => q.team === 1).map(q => D(q, r))); if(s2 > bestSep){ bestSep = s2; best = r; } }
    return { col: sep > 3.2 ? '#6dff8d' : sep > 2.0 ? '#ffd23a' : '#ff4d6d', best: best === e };
  }
  function drawFXOver(P){
    for(const d2 of P.dogs){ const x = wx(d2.x), y = wy(d2.y); g.save(); g.translate(x, y); g.scale(d2.face < 0 ? -1 : 1, 1); g.fillStyle = '#b8743a'; g.strokeStyle = '#2a1a33'; g.lineWidth = 2.5; g.beginPath(); g.ellipse(0, -8, 11, 7, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.arc(11, -13, 6.5, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#6a3d1a'; g.beginPath(); g.ellipse(7, -15, 3, 6, .3, 0, 7); g.fill(); g.restore(); }
    if(P.syr && P.syr.c){ const k = Math.min(1, P.syr.t/.35), sx = lerp(P.syr.x, P.syr.c.x, k), sy = lerp(P.syr.y, P.syr.c.y, k); g.save(); g.translate(wx(sx), wy(sy) - 18); g.rotate(Math.atan2(wy(P.syr.c.y) - wy(P.syr.y), wx(P.syr.c.x) - wx(P.syr.x))); g.fillStyle = '#eaf7ff'; g.strokeStyle = '#2a1a33'; g.lineWidth = 2.5; g.fillRect(-12, -4, 24, 8); g.strokeRect(-12, -4, 24, 8); g.fillStyle = '#7af0c0'; g.fillRect(-8, -2.5, 14, 5); g.fillStyle = '#aab4c4'; g.fillRect(12, -1, 10, 2); g.restore(); }
    if(P.latFx){ P.latFx.t += 1/60; if(P.latFx.t < .4){ g.strokeStyle = '#ffe14a'; g.lineWidth = 4; g.beginPath(); g.moveTo(wx(P.latFx.x1), wy(P.latFx.y1) - 30); g.lineTo(wx(P.latFx.x2), wy(P.latFx.y2) - 30); g.stroke(); } }
    if(P.pass && !P.thrown && P.off === 0){ if(G.has('wanda')){ for(const e of P.ents) if(e.team === 0 && ptr && ptr.drawing && ptr.rec === e && ptr.path.length){ g.strokeStyle = '#ffd23a'; g.lineWidth = 4; g.setLineDash([8,6]); g.beginPath(); g.moveTo(wx(e.x), wy(e.y)); for(const pp of ptr.path) g.lineTo(wx(pp.x), wy(pp.y)); g.stroke(); g.setLineDash([]); } } }
  }
  function drawChair(){
    const x = wx(FW) + 4, y = wy(G.los) + 40; if(x > W) return; g.save(); g.translate(Math.min(W - 18, wx(FW) + 12), y); g.strokeStyle = '#2a1a33'; g.lineWidth = 2.5; g.fillStyle = '#e8403a'; g.fillRect(-9, -14, 18, 12); g.strokeRect(-9, -14, 18, 12); g.fillRect(-9, -3, 18, 5); g.strokeRect(-9, -3, 18, 5); g.beginPath(); g.moveTo(-9, 2); g.lineTo(-11, 12); g.moveTo(9, 2); g.lineTo(11, 12); g.stroke(); g.font = '14px Lilita One'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.lineWidth = 3; g.strokeText('zZ', 0, -20); g.fillText('zZ', 0, -20); g.restore();
  }
  function drawJoy(){
    if(!ptr || ptr.drawing || !G || G.phase !== 'live') return; const dx = ptr.x - ptr.sx, dy = ptr.y - ptr.sy, d = Math.hypot(dx, dy); if(d < 10) return;
    g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 3; g.beginPath(); g.arc(ptr.sx, ptr.sy, 46, 0, 7); g.stroke(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(ptr.sx + dx/d*Math.min(d, 46), ptr.sy + dy/d*Math.min(d, 46), 16, 0, 7); g.fill();
  }

  return { start, get G(){ return G; }, dbg:{ get precall(){ return precall; }, get doFG(){ return doFG; }, get openDecree(){ return openDecree; }, get endMatch(){ return endMatch; }, get setDown(){ return setDown; }, get useAbility(){ return useAbility; }, get setUpFormation(){ return setUpFormation; }, get endPlay(){ return endPlay; }, get choose(){ return choose; }, get applyRule(){ return applyRule; }, get throwTo(){ return throwTo; }, get lateral(){ return lateral; }, get juke(){ return juke; }, get doBat(){ return doBat; }, get openBags(){ return openBags; }, get evQuarter(){ return evQuarter; }, get booSolid(){ return booSolid; }, get fgResult(){ return fgResult; } }, setSpeed(v){ if(G) G.speed = v; }, w2s:(x,y) => ({ x:wx(x), y:wy(y) }) };
})();
