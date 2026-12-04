/* ===== HAIL MARY HEIGHTS — UI core: HUD, nav, town, team, character sheet ===== */
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const S = () => Save.s;
const ic = (n, sz=24, c='') => Art.icon(n, sz, c);
const STAT_LAB = { QB:['Mobility','Accuracy','Arm'], RB:['Speed','Elusive','Power'], WR:['Speed','Hands','Strength'], TE:['Speed','Hands','Block'], DL:['Burst','Rush','Strength'], LB:['Speed','Tackling','Strength'], DB:['Speed','Coverage','Hits'], K:['Hustle','Accuracy','Leg'] };
const KIND_LAB = { passive:'PASSIVE', pre:'PRE-SNAP', live:'IN-PLAY', special:'4TH DOWN' };
const resSVG = (k, sz=22) => k.startsWith('gear') ? ic('gear'+(+k.slice(4)+1), sz) : ic(k, sz);

const UI = (() => {
  let cur = 'town', K = 1, curChar = null, handTarget = null, walkers = [], lastTick = 0;
  const PLOT_XY = [[195,452],[75,452],[315,452],[195,612],[75,612],[315,612],[195,772],[75,772],[315,772],[195,932],[75,932],[315,932],[195,1092],[75,1092],[315,1092],[195,1252],[75,1252],[315,1252]];
  const BASE_H = 1190, TOPPAD = 60;
  /* a season's annex adds rows of lots to the bottom of the town */
  const annexRows = () => Math.ceil(Save.ANNEX.reduce((a, x) => a + (S().seasons.owned[x.sid] ? x.to - x.from : 0), 0)/3);
  const worldH = () => BASE_H + 160*annexRows();
  const isNight = () => S().theme === 'night' && Save.owns('s2');

  /* ---------- helpers ---------- */
  const el = html => { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstElementChild; };
  function toast(msg, cls='', icon=''){
    const t = el(`<div class="toast ${cls}">${icon?ic(icon,20):''}<span>${msg}</span></div>`);
    $('#toasts').appendChild(t); setTimeout(() => t.remove(), 2700);
  }
  function confetti(x, y, n=26){
    const cols = ['#ff5c8a','#ffd23a','#62c8ff','#6dff9a','#c870ff','#fff'];
    for(let i=0;i<n;i++){ const a = Math.random()*Math.PI*2, r = 60 + Math.random()*110; const d = el(`<i class="cf" style="left:${x}px;top:${y}px;background:${cols[i%cols.length]};--dx:${Math.cos(a)*r}px;--dy:${Math.sin(a)*r - 50 + 80}px;--r:${Math.random()*720-360}deg"></i>`); $('#stage').appendChild(d); setTimeout(() => d.remove(), 1300); }
  }
  function flash(c='#fff', a=.8, ms=300){ const f = $('#flash'); f.style.background = c; f.style.transition = 'none'; f.style.opacity = a; requestAnimationFrame(() => { f.style.transition = `opacity ${ms}ms`; f.style.opacity = 0; }); }
  function modal(html, o={}){
    const m = el(`<div class="mdl ${o.center?'center':''}"><div class="sheet ${o.full?'full':''}">${o.noX?'':'<button class="x" data-a="close">✕</button>'}${html}</div></div>`);
    m.addEventListener('click', e => { if(e.target === m && !o.sticky) closeModal(m); });
    $('#modals').appendChild(m); m._close = o.onClose; Snd.play('tap'); return m;
  }
  function closeModal(m){ if(!m) m = $$('#modals .mdl').pop(); if(!m) return; m.remove(); if(m._close) m._close(); if(m === curModal) curModal = null; }
  let curModal = null;
  const closeAll = () => $$('#modals .mdl').forEach(m => closeModal(m));
  const rect = e => { const r = e.getBoundingClientRect(), p = $('#phone').getBoundingClientRect(); return { x:r.left - p.left + r.width/2, y:r.top - p.top + r.height/2, w:r.width, h:r.height }; };
  function fly(k, from, n=6, onEnd){
    const target = $(`.pill[data-k="${k.startsWith('gear')?'bucks':k}"]`); if(!target) return;
    const t = rect(target), f = from.x !== undefined ? from : rect(from);
    for(let i=0;i<n;i++){
      const d = el(`<div class="fly">${resSVG(k,30)}</div>`); d.style.left = (f.x - 15 + rnd(-20,20)) + 'px'; d.style.top = (f.y - 15 + rnd(-10,10)) + 'px';
      $('#stage').appendChild(d);
      setTimeout(() => { d.style.transform = `translate(${t.x - f.x + rnd(-6,6)}px,${t.y - f.y}px) scale(.6)`; d.style.opacity = .6; }, 30 + i*55);
      setTimeout(() => { d.remove(); if(i === n-1 && onEnd) onEnd(); if(i%2===0) Snd.play('coin', i); }, 900 + i*55);
    }
  }
  function costHTML(cost, o={}){
    const parts = [], miss = Save.missing(cost);
    for(const k of ['bucks','snacks','hype','nuggets']) if(cost[k]) parts.push(`<span class="cost ${miss.includes(k)?'bad':''}">${ic(k,18)}${fmtN(cost[k])}</span>`);
    for(const [t,q] of (cost.gear||[])) parts.push(`<span class="cost ${miss.includes('gear'+t)?'bad':''}">${ic('gear'+(t+1),18)}${q}</span>`);
    if(cost.copies) parts.push(`<span class="cost ${miss.includes('copies')?'bad':''}">${ic('star',16)}${cost.copies} copy</span>`);
    return parts.join('');
  }
  function costWord(cost){
    const miss = Save.missing(cost)[0]; if(!miss) return '';
    const name = miss.startsWith('gear') ? GEAR[+miss.slice(4)].n : miss === 'copies' ? 'spare copies' : RES[miss].n;
    const tip = { bucks:'Collect Bucks from your car wash & toll booths.', snacks:'Collect Snacks from bakeries & the pizza palace.', hype:'Hype comes from gyms, radios & cheer academies.', nuggets:'Open the Store for Nuggets.' }[miss];
    return `Need more ${name}. ${tip||'Win Game Days to earn gear!'}`;
  }

  /* ---------- HUD + nav ---------- */
  function buildHUD(){
    $('#hud').innerHTML = `
      <div class="hrow">
        ${['bucks','snacks','hype'].map(k => `<div class="pill" data-k="${k}" data-a="resinfo">${ic(k,26)}<span class="v">0</span><i class="fill"></i></div>`).join('')}
        <div class="pill nug" data-k="nuggets" data-a="gostore">${ic('nuggets',26)}<span class="v">0</span><span class="tag" style="background:#3fd06a;padding:0 5px;margin-left:2px">+</span></div>
      </div>
      <div class="hrow">
        <div class="pwr" data-a="goteam">${ic('team',24)}<div><small>TEAM POWER</small><b id="pw">0</b></div></div>
        <div class="crew" id="crew"></div>
        <button class="chipbtn" data-a="missions" id="mbtn">${ic('scroll',26)}<span class="dot hidden" id="mdot">!</span></button>
        <button class="chipbtn" data-a="settings">${ic('cog',26)}</button>
      </div>
      <div id="quest"></div>`;
    $('#nav').innerHTML = [['town','Town','town'],['team','Team','team'],['play','PLAY','football'],['packs','Packs','packs'],['store','Store','store']]
      .map(([k,l,i]) => `<button class="nb ${k==='play'?'play':''}" data-a="nav" data-id="${k}">${ic(i)}${l}<span class="dot hidden" id="dot-${k}"></span></button>`).join('');
  }
  function updateHUD(){
    const s = S();
    for(const k of ['bucks','snacks','hype','nuggets']){
      const p = $(`.pill[data-k="${k}"]`); if(!p) continue;
      const v = Math.floor(s.res[k]); const vs = $('.v', p), ts = vs.firstChild && vs.firstChild.nodeType===3 ? vs.firstChild : null;
      if(vs.dataset.v != v){ vs.textContent = fmtN(v); vs.dataset.v = v; }
      if(k !== 'nuggets'){ const c = Save.cap(k); $('.fill', p).style.width = Math.min(100, v / c * 100) + '%'; p.classList.toggle('full', v >= c); }
    }
    $('#pw').textContent = Save.teamPower();
    renderCrew(); updateDots(); renderQuest();
  }
  function renderCrew(){
    const s = S(), c = $('#crew'); if(!c) return; let h = '';
    if(!s.jobs.length){ h = `<div class="job idle" data-a="jobs">${ic('cog',18)}${Save.crewsMax()} crews free</div>`; if(c.dataset.h !== h){ c.innerHTML = h; c.dataset.h = h; } return; }
    for(let i=0;i<Save.crewsMax();i++){
      const j = s.jobs[i];
      if(j){
        const tot = j.end - j.start, left = Math.max(0, j.end - Save.now()), pct = 100 - left/tot*100;
        const lab = j.type === 'stadium' ? ic('town',20) : `<img src="${Art.head(j.cid)}" style="width:22px;height:22px;border-radius:50%;background:#7ab8ff;border:2px solid #2a1a33">`;
        h += `<div class="job" data-a="jobs" data-id="${j.id}">${lab}${fmtT(left/1000)}<span class="sp">${ic('nuggets',12)}${Save.speedPrice(j)}</span><i class="jb" style="width:${pct}%"></i></div>`;
      } else h += `<div class="job idle" data-a="jobs">${ic('cog',18)}Crew free</div>`;
    }
    if(c.dataset.h !== h){ c.innerHTML = h; c.dataset.h = h; }
  }
  function updateDots(){
    const s = S();
    const rd = MISSIONS.filter(Save.missionReady).length + (s.daily.login ? 0 : 1);
    $('#mdot').textContent = rd; $('#mdot').classList.toggle('hidden', !rd);
    const pk = s.packs.inv.game + s.packs.inv.prime + s.packs.inv.bench + s.packs.free.n;
    const d = $('#dot-packs'); d.textContent = pk; d.classList.toggle('hidden', !pk);
    let up = 0; for(const id in s.chars){ const c = s.chars[id]; if(c.lvl < Save.levelCap(id) && Save.canAfford(Save.levelCost(id))) up++; }
    const t = $('#dot-team'); t.textContent = up; t.classList.toggle('hidden', !up);
  }

  /* ---------- navigation ---------- */
  function go(name){
    if(name === cur && $('#' + name).classList.contains('on')){ if(name === 'town') $('#mapw').scrollTo({ top:0, behavior:'smooth' }); return; }
    cur = name; $$('.screen').forEach(sc => sc.classList.toggle('on', sc.id === name));
    $$('.nb').forEach(b => b.classList.toggle('on', b.dataset.id === name));
    ({ town:renderTown, team:renderTeam, packs:UI2.renderPacks, play:UI2.renderPlay, store:UI2.renderStore })[name]();
    Snd.music(name === 'play' ? 'match' : 'town'); positionHand(); Snd.play('click');
  }

  /* ---------- TOWN ---------- */
  function fitWorld(){
    const w = $('#mapw').clientWidth || 390; K = w / 390; const WORLD_H = worldH();
    const wd = $('#world'); wd.style.transform = `scale(${K})`; wd.style.height = WORLD_H + 'px';
    wd.parentElement.style.height = ''; wd.style.marginBottom = (WORLD_H*(K-1)) + 'px';
  }
  function townBG(night){
    const WORLD_H = worldH(), rows = annexRows(); const road = [492, 652, 812, 972]; for(let i = 0; i < rows; i++) road.push(1132 + i*160);
    let s = `<svg class="bg" viewBox="0 0 390 ${WORLD_H}" preserveAspectRatio="none"><defs><linearGradient id="gg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${night ? '#2f7a63' : '#6fcf5c'}"/><stop offset="1" stop-color="${night ? '#1d5148' : '#4aa84a'}"/></linearGradient></defs>`;
    s += `<rect width="390" height="${WORLD_H}" fill="url(#gg)"/>`;
    for(let y=0;y<WORLD_H;y+=60) s += `<rect y="${y}" width="390" height="30" fill="rgba(255,255,255,${night ? .03 : .045})"/>`;
    if(night){ s += `<rect width="390" height="320" fill="#0b1238" opacity=".55"/><circle cx="322" cy="62" r="34" fill="rgba(255,248,200,.18)"/><circle cx="322" cy="62" r="24" fill="#fff6c8" stroke="#2a1a33" stroke-width="3"/><circle cx="314" cy="56" r="5" fill="#e6dca0"/><circle cx="330" cy="70" r="3.5" fill="#e6dca0"/>`; for(let i = 0; i < 26; i++) s += `<circle cx="${(i*149 + 17) % 380}" cy="${(i*61 + 9) % 280}" r="${i % 4 === 0 ? 2.2 : 1.3}" fill="#fff" opacity="${.5 + (i % 3)*.15}"/>`; }
    s += `<g transform="translate(0,${TOPPAD})">`;
    s += `<ellipse cx="195" cy="322" rx="190" ry="40" fill="#c9bfae" stroke="#2a1a33" stroke-width="4"/><ellipse cx="195" cy="318" rx="170" ry="32" fill="#ddd2bf"/>`;
    for(const y of road){
      s += `<rect x="-6" y="${y-20}" width="402" height="40" fill="${night ? '#4b4a60' : '#7d7a8c'}" stroke="#2a1a33" stroke-width="4"/><rect x="-6" y="${y-16}" width="402" height="4" fill="rgba(255,255,255,.18)"/><path d="M0 ${y} H390" stroke="#ffd23a" stroke-width="3" stroke-dasharray="16 12"/>`;
      for(const x of [125,265]) for(let i=0;i<4;i++) s += `<rect x="${x+i*7}" y="${y-17}" width="4" height="34" fill="#f0f0f5" opacity=".85"/>`;
    }
    s += `<path d="M195 345 V470" stroke="#7d7a8c" stroke-width="30" opacity="0"/>`;
    const pd = WORLD_H - 104 - TOPPAD;   // the pond hugs the bottom edge
    s += `<ellipse cx="62" cy="${pd}" rx="62" ry="26" fill="${night ? '#3a78b8' : '#6ed0ff'}" stroke="#2a1a33" stroke-width="4"/><ellipse cx="50" cy="${pd - 6}" rx="22" ry="7" fill="rgba(255,255,255,.4)"/>`;
    s += `<g><path d="M300 ${pd - 30} Q330 ${pd - 16} 390 ${pd - 26} V${pd + 44} H300Z" fill="${night ? '#3a78b8' : '#6ed0ff'}" stroke="#2a1a33" stroke-width="4"/></g>`;
    let seed = 7; const rr = () => (seed = (seed*9301 + 49297) % 233280) / 233280;
    for(let i=0;i<70;i++){ const x = rr()*390, y = 30 + rr()*1070; if(!road.some(r => Math.abs(y-r) < 28)) s += `<path d="M${x} ${y} l-3 -7 M${x} ${y} l0 -8 M${x} ${y} l3 -7" stroke="#2f8a3a" stroke-width="2" stroke-linecap="round" opacity=".55"/>`; }
    return s + '</g></svg>';
  }
  function renderTown(){
    fitWorld(); const w = $('#world'), s = S(), night = isNight(), WORLD_H = worldH();
    $('#town').classList.toggle('night', night);
    const bgKey = (night ? 'n' : 'd') + annexRows();
    if(w.dataset.bg !== bgKey){ w.innerHTML = townBG(night); w.dataset.bg = bgKey; w.style.setProperty('--tp', TOPPAD + 'px'); }
    $$('#world > :not(svg.bg)').forEach(n => n.remove());
    /* clouds + decor */
    const add = (h, st='') => { const d = el(h); if(st) d.style.cssText += st; w.appendChild(d); return d; };
    if(!night) for(const [x,y,sz] of [[30,14,110],[230,40,140],[330,0,90]]) add(`<img class="cloud" src="${Art.decor('cloud')}" style="left:${x}px;top:${y}px;width:${sz}px">`);
    const lvl = s.stadium.lvl;
    /* decor */
    const D = (k, x, y, wd) => add(`<img src="${Art.decor(k)}" style="position:absolute;left:${x}px;top:${y}px;width:${wd}px;transform:translate(-50%,-100%);pointer-events:none">`);
    [[14,410,50],[376,420,50],[16,578,46],[374,572,52],[14,740,50],[376,742,46],[16,900,52],[374,906,48],[22,1040,54],[360,1020,46]].forEach(([x,y,wd],i) => D(i%3===0?'tree2':'tree', x, y, wd));
    [[135,462,36],[255,468,36],[135,626,34],[255,624,34],[135,786,36],[255,790,36],[135,948,34],[255,944,34]].forEach(([x,y,wd]) => D('bush', x, y, wd));
    if(lvl >= 2) D('fountain', 195, 352, 78);
    if(lvl >= 3 || night) [[40,500],[350,500],[40,660],[350,660],[40,820],[350,820]].forEach(([x,y]) => { D('lamp', x, y, 16); if(night) add(`<div class="lampglow" style="left:${x}px;top:${y - 64}px"></div>`); });
    if(lvl >= 4){ D('statue', 330, 340, 44); D('statue', 60, 340, 44); }
    if(lvl >= 5) for(let i=0;i<9;i++) add(`<div class="spark" style="left:${40+i*38}px;top:${30+(i%3)*30}px;animation-delay:${i*.3}s;font-size:${14+i%3*5}px">✦</div>`);
    for(let i=0;i<22;i++) add(`<img src="${Art.decor('flower')}" style="position:absolute;left:${(i*83)%380}px;top:${360+((i*157)%700)}px;width:14px;opacity:.9;pointer-events:none">`);
    /* stadium */
    const sw = 300 + lvl*8;
    const st = add(`<div class="stad" data-a="stadium" style="left:195px;top:304px;width:${sw}px"><img src="${Art.stadium(lvl, night)}"><div class="blabel" style="left:50%"><b style="font-size:12px;padding-left:6px">${ECON.stadiumNames[lvl-1]}</b><i>Lv${lvl}</i></div></div>`);
    /* plots & buildings */
    const lim = ECON.plotsByLvl[lvl-1];
    PLOT_XY.forEach(([x,y], i) => {
      if(i >= Save.BASE_PLOTS && !Save.plotOpen(i)) return;      // an annex lot only shows once its season is yours
      const cid = s.plots[i];
      if(cid){
        const c = s.chars[cid], ch = CH[cid], wd = 124 + c.rank*4;
        const b = add(`<div class="bld ${c.new && !c._seen ? 'drop':''}" data-a="bld" data-id="${cid}" style="left:${x}px;top:${y}px;width:${wd}px">
          <img class="bimg" src="${Art.bld(cid, c.rank)}">
          <div class="bubble hidden" data-a="bubble" data-id="${cid}"></div>
          <div class="blabel" data-a="bldinfo" data-id="${cid}"><img src="${Art.head(cid, c.skin)}"><span>${ch.bld.label}</span><i>R${c.rank}</i></div></div>`);
      } else if(Save.plotOpen(i)) add(`<div class="plot" data-a="plot" style="left:${x}px;top:${y}px"><img src="${Art.plot('empty')}"><div class="pl">${Save.annexOf(i) ? 'NIGHT LOT' : 'FOR SALE'}</div></div>`);
      else add(`<div class="plot" data-a="plotlock" style="left:${x}px;top:${y}px;opacity:.9"><img src="${Art.plot('locked')}"><div class="pl">STADIUM Lv${ECON.plotsByLvl.findIndex(n => i < n)+1}</div></div>`);
    });
    $$('.bld.drop').forEach(b => setTimeout(() => { const r = rect(b); confetti(r.x, r.y, 36); Snd.play('stinger', 1); toast(`<b>${CH[b.dataset.id].short}</b> opened ${CH[b.dataset.id].bld.name}!`, 'gold', 'town'); }, 600));
    for(const id in s.chars) s.chars[id]._seen = true;
    /* walkers */
    UI3.townFX(w, add, WORLD_H);
    walkers = []; const owned = Object.keys(s.chars);
    owned.forEach((id, i) => { const ys = [494,654,814,974]; const wk = add(`<div class="walker"><img src="${Art.char(id, s.chars[id].skin)}"></div>`); walkers.push({ el:wk, x:rnd(0,390), y:ys[i%4]+rnd(-8,10), v:(rnd(10,22))*(Math.random()<.5?-1:1) }); });
    updateBubbles(); UI3.townChrome();
  }
  function updateBubbles(){
    const s = S();
    $$('.bld').forEach(b => {
      const cid = b.dataset.id, c = s.chars[cid]; if(!c) return;
      const bub = $('.bubble', b), st = Save.stored(cid), cap = Save.bcap(cid), k = CH[cid].bld.res;
      const show = st >= Math.max(1, cap*.12);
      bub.classList.toggle('hidden', !show);
      if(show){ const n = Math.floor(st); if(bub.dataset.n != n){ bub.innerHTML = `${ic(k,22)}${fmtN(n)}`; bub.dataset.n = n; } bub.classList.toggle('full', st >= cap*.98); }
    });
  }
  function tickWalkers(dt){
    for(const w of walkers){ w.x += w.v*dt; if(w.x > 410){ w.x = -20; } if(w.x < -20){ w.x = 410; } w.el.style.left = w.x+'px'; w.el.style.top = w.y+'px'; const im = $('img', w.el); im.style.transform = w.v < 0 ? 'scaleX(-1)' : ''; }
  }
  function collectFrom(cid){
    const b = $(`.bld[data-id="${cid}"]`); const r = Save.collect(cid);
    if(r === -1){ toast(`Storage full! Spend some ${RES[CH[cid].bld.res].n} first.`, 'bad'); Snd.play('error'); return; }
    if(r > 0){
      const k = CH[cid].bld.res; Snd.play('collect');
      fly(k, b ? rect($('.bubble', b)) : {x:195,y:300}, Math.min(8, 3 + Math.floor(r/60)));
      const ch = CH[cid]; if(Math.random() < .35) toast(`<b>${ch.short}:</b> ${pick(ch.lines)}`, '', '');
      updateBubbles(); if(S().tut === 1){ S().tut = 2; Save.save(); }
      updateHUD();
    }
  }

  /* ---------- TEAM ---------- */
  const SLOT_ROWS = [['Offense',['WR1','TE','WR2']],['',['QB']],['',['RB']],['Defense',['DL','LB']],['',['DB1','DB2']],['Special Teams',['K']]];
  function slotHTML(sl){
    const s = S(), cid = s.lineup[sl];
    if(!cid) return `<div class="slot" data-a="slot" data-id="${sl}"><div class="face empty">+</div><span class="sl">${sl.replace(/\d/,'')} · Rookie</span></div>`;
    const ch = CH[cid], c = s.chars[cid];
    return `<div class="slot" data-a="slot" data-id="${sl}"><div class="face rbg${ch.rar}"><img src="${Art.head(cid, c.skin)}"></div><span class="sp">${Save.charPower(cid)}</span><span class="sl">${ch.short}</span></div>`;
  }
  function renderTeam(){
    const s = S();
    const poolN = CHARS.filter(c => Save.owns(c.season)).length;
    let h = `<div class="ptitle">Your Team</div><div class="sub">${Object.keys(s.chars).length}/${poolN} characters · Team Power <b style="color:#ffd23a">${Save.teamPower()}</b></div>`;
    h += `<div class="field">`;
    for(const [lab, slots] of SLOT_ROWS){ if(lab) h += `<div class="fl-lab">${lab.toUpperCase()}</div>`; h += `<div class="fline">${slots.map(slotHTML).join('')}</div>`; }
    h += `<div style="text-align:center;margin-top:6px"><button class="btn sm yellow" data-a="autolineup">Auto-pick best</button></div></div>`;
    h += `<div class="ptitle" style="font-size:22px">Roster</div><div class="cgrid">`;
    for(const ch of CHARS.filter(c => Save.owns(c.season)).sort((a,b) => (s.chars[b.id]?1:0)-(s.chars[a.id]?1:0) || b.rar - a.rar)){ h += cardHTML(ch.id); }
    h += `</div>`;
    for(const se of SEASONS) if(se.released && !Save.owns(se.id)) h += `<div class="panel dark slocked" style="--a:${se.accent};margin-top:12px;text-align:center" data-a="seasonpage" data-id="${se.id}"><b class="lil" style="font-size:17px">${se.icon} ${se.n}: ${se.cast.length} more characters</b><div class="mut">${se.cast.map(id => CH[id].short).join(' · ')}. Tap to see the season.</div></div>`;
    $('#team-p').innerHTML = h;
  }
  function cardHTML(cid, extra=''){
    const c = S().chars[cid], ch = CH[cid];
    return `<div class="cc r${ch.rar} ${c?'':'locked'} ${extra}" data-a="char" data-id="${cid}"><span class="pos">${ch.pos}${ch.season !== 's1' ? ' · ' + SEASON[ch.season].icon : ''}</span>${c?`<span class="lv">${Save.isMax(cid) ? '★MAX' : 'Lv' + c.lvl}</span>`:''}${c&&c.copies?`<span class="cp">+${c.copies}</span>`:''}<div class="art"><img src="${Art.char(cid, c?c.skin:'default')}"></div><div class="nm">${c?ch.short:'???'}<br><span class="rchip rc${ch.rar}" style="height:15px;font-size:10px;margin-top:1px">${RAR[ch.rar].n}</span></div></div>`;
  }
  function pickSlot(sl){
    const s = S(), pos = SLOT_POS[sl];
    const cands = Object.keys(s.chars).filter(id => CH[id].pos === pos).sort((a,b) => Save.charPower(b) - Save.charPower(a));
    let h = `<div class="stitle">Choose ${pos} starter</div><div class="sub" style="color:#7a6a8a">Only ${POS_NAME[pos].toLowerCase()}s fit here.</div>`;
    if(!cands.length) h += `<div class="panel mut" style="text-align:center">No ${pos}s in town yet. Open packs to find one!</div>`;
    h += cands.map(id => { const ch = CH[id], c = s.chars[id]; return `<div class="ab" data-a="setslot" data-id="${sl}|${id}" style="align-items:center;cursor:pointer;${s.lineup[sl]===id?'outline:4px solid #3fd06a':''}"><img src="${Art.head(id,c.skin)}" style="width:54px;height:54px;border-radius:50%;border:3px solid #2a1a33;background:#7ab8ff;flex:none"><div class="grow"><h4>${ch.name} <span class="rchip rc${ch.rar}">${RAR[ch.rar].n}</span></h4><p>${ch.ab.name} · Lv${c.lvl} Rank ${c.rank}</p></div><b class="lil" style="font-size:22px">${Save.charPower(id)}</b></div>`; }).join('');
    modal(h);
  }

  /* ---------- CHARACTER SHEET ---------- */
  function openChar(cid){ curChar = cid; const m = modal('<div id="cs"></div>', { full:true, onClose: () => { curChar = null; } }); renderChar(); return m; }
  function renderChar(){
    const host = $('#cs'); if(!host || !curChar) return;
    const sc = host.closest('.sheet').scrollTop; const cid = curChar, s = S(), c = s.chars[cid], ch = CH[cid], R = RAR[ch.rar], own = !!c;
    const lvl = own ? c.lvl : 1, rank = own ? c.rank : 1, sig = own ? c.sig : 0;
    let h = `<div class="hero rbg${ch.rar}"><div class="rays"></div><img class="big" src="${Art.char(cid, own?c.skin:'default')}" style="${own?'':'filter:brightness(.25) drop-shadow(0 0 8px #fff)'}"><div class="nameb"><b>${ch.name}</b><i>${ch.title}</i></div></div>`;
    h += `<div class="row" style="justify-content:center;gap:6px;margin-bottom:6px;flex-wrap:wrap"><span class="rchip rc${ch.rar}">${R.n}</span><span class="tag" style="background:#3a2b60">${ch.pos} · ${POS_NAME[ch.pos]}</span>${own?`<span class="tag" style="background:#3a86e8">Lv ${lvl}</span><span class="tag" style="background:#e0781a">Rank ${rank}</span>`:''}${ch.season !== 's1' ? `<span class="tag" style="background:${SEASON[ch.season].accent}">${SEASON[ch.season].icon} ${SEASON[ch.season].n}</span>` : ''}${own && Save.isMax(cid) ? '<span class="tag" style="background:linear-gradient(#ffd23a,#e0781a);color:#2a1a33">★ MAXED</span>' : ''}</div>`;
    h += `<div class="mut" style="text-align:center;font-style:italic;margin-bottom:8px">"${ch.quote}"</div>`;
    if(!own){ h += `<div class="panel" style="text-align:center"><b class="lil" style="font-size:17px">Not in town yet!</b><div class="mut">Find ${ch.short} in Game Day & Prime Time packs${ch.season !== 's1' ? ' (and the ' + SEASON[ch.season].n + ' Premiere Pack)' : ''}. ${ch.rar >= 3 ? 'A true game-changer. Pulls are rare...' : ''}</div></div>`; }
    /* stats */
    const lab = STAT_LAB[ch.pos], keys = ['spd','skl','pwr'];
    h += `<div class="panel">${keys.map((k,i) => { const v = own ? Save.stat(cid,k) : ch.stats[k]; return `<div class="stat"><b style="width:74px">${lab[i]}</b><div class="bar ${['b','y','r'][i]}"><i style="width:${Math.min(100, v)}%"></i></div><em>${v}</em></div>`; }).join('')}</div>`;
    /* abilities */
    h += `<div class="ab"><div class="aic">${ic(ch.ab.icon)}</div><div class="grow"><h4>${ch.ab.name}<span class="kind">${KIND_LAB[ch.ab.kind]}</span></h4><p>${sigText(ch, sig)}</p></div></div>`;
    h += `<div class="ab ${own && c.awk ? '' : 'lock'}"><div class="aic">${own && c.awk ? ic('awake') : ic('lock')}</div><div class="grow"><h4>${ch.aw.name}<span class="kind">AWAKENED</span></h4><p>${ch.aw.desc}</p></div></div>`;
    if(own){
      const job = Save.jobOf(cid);
      /* level / rank */
      const cap = Save.levelCap(cid), lc = Save.levelCost(cid), rc = Save.rankCost(cid);
      h += `<div class="panel"><h3>${ic('level',20)} Level <small class="mut">(${lvl}/${cap})</small></h3><div class="bar"><i style="width:${lvl/cap*100}%"></i><span>Lv ${lvl} / ${cap}</span></div>`;
      if(lvl < cap) h += `<button class="btn block blue" style="margin-top:8px" data-a="levelup">Level Up <span class="cost ${Save.canAfford(lc)?'':'bad'}">${ic('snacks',18)}${fmtN(lc.snacks)}</span></button>`;
      else h += `<div class="mut" style="margin-top:6px;text-align:center">Level cap reached. Rank up to keep growing!</div>`;
      h += `</div>`;
      h += `<div class="panel"><h3>${ic('rank',20)} Rank <small class="mut">(also upgrades the ${ch.bld.name})</small></h3><div class="row" style="justify-content:center;margin-bottom:6px">${[1,2,3,4,5].map(i => ic(i <= rank ? 'star':'starOff', 26)).join('')}</div>`;
      if(job && job.type === 'rank') h += jobBox(job);
      else if(rank >= 5) h += `<div class="mut" style="text-align:center">Max rank. Look at that building!</div>`;
      else if(rank >= Save.maxRank()) h += `<div class="mut" style="text-align:center">Upgrade the <b>Stadium</b> to unlock Rank ${rank+1}.</div><button class="btn block yellow sm" style="margin-top:6px" data-a="stadium">Open Stadium</button>`;
      else if(!Save.masteryOK('rank', cid)){ h += UI3.seasoning('rank', cid); }
      else { const can = lvl >= cap; h += `<button class="btn block ${can?'purple':'gray off'}" data-a="rankup">Rank Up <span class="cost">${costHTML(rc)}</span><small>${fmtT(rc.mins*60)}${can?'':` · reach Lv ${cap} first`}</small></button>`; }
      h += `</div>`;
      /* awaken / sig */
      const ac = Save.awakenCost(cid);
      h += `<div class="panel"><h3>${ic('awake',20)} Awakening & Signature</h3><div class="mut">Duplicates of ${ch.short}: <b style="color:#7a35d8">${c.copies} spare copies</b></div>`;
      if(!c.awk){
        if(job && job.type === 'awaken') h += jobBox(job);
        else if(rank >= 2 && !Save.masteryOK('awaken', cid)) h += UI3.seasoning('awaken', cid);
        else h += `<button class="btn block ${rank >= 2 && c.copies >= 1 ? 'purple' : 'gray off'}" style="margin-top:6px" data-a="awaken">Awaken: ${ch.aw.name} <span class="cost">${costHTML(ac)}</span><small>${rank < 2 ? 'Needs Rank 2 · ' : ''}${fmtT(ac.mins*60)}</small></button>`;
      } else h += `<div class="tag" style="background:#3a86e8;margin-top:6px">AWAKENED ✓</div>`;
      h += `<div class="sigdots" style="margin-top:8px">${[0,1,2,3,4].map(i => ic(i < sig ? 'star':'starOff', 22)).join('')}<span class="mut" style="margin-left:6px;align-self:center">Signature ${sig}/5 · ${ch.sig.label}: <b>${ch.sig.fmt ? ch.sig.fmt(ch.sig.vals[sig]) : ch.sig.vals[sig]}</b></span></div>`;
      if(sig < 5){ const need = ECON.sigCopies[sig]; if(!Save.masteryOK('sig', cid)) h += UI3.seasoning('sig', cid); else h += `<button class="btn block ${c.copies >= need ? 'yellow' : 'gray off'}" data-a="sig">Raise Signature <span class="cost ${c.copies>=need?'':'bad'}">${ic('star',16)}${need} cop${need>1?'ies':'y'}</span></button>`; }
      h += `</div>`;
      h += UI3.masteryPanel(cid);
      /* building */
      const k = ch.bld.res;
      h += `<div class="panel"><h3>${ch.bld.name}</h3><div class="row"><img src="${Art.bld(cid, rank)}" style="width:96px"><div class="grow mut">Makes <b>${ic(k,16)} ${RES[k].n}</b><br>${Math.round(Save.rate(cid))}/hour · holds ${fmtN(Save.bcap(cid))}<br>Stored: <b>${fmtN(Save.stored(cid))}</b></div></div></div>`;
      /* skins */
      h += `<div class="panel"><h3>Skins</h3><div class="skinrow">` + ['default',...SKINS.map(x => x.id)].map(id => {
        const owned = c.skins.includes(id), nm = id === 'default' ? 'Classic' : SKINS.find(x => x.id === id).n;
        return `<div class="skinc ${c.skin===id?'on':''}" data-a="skin" data-id="${id}"><img src="${Art.head(cid, id)}">${nm}${owned ? '' : `<div class="pr">${ic('nuggets',13)}${SKIN_PRICE[ch.rar]}</div>`}</div>`;
      }).join('') + `</div></div>`;
      const slots = SLOTS.filter(sl => SLOT_POS[sl] === ch.pos), inL = slots.some(sl => s.lineup[sl] === cid);
      h += `<button class="btn block ${inL?'gray off':'green'}" data-a="startlineup">${inL ? 'In your starting lineup ✓' : 'Add to starting lineup'}</button>`;
    }
    host.innerHTML = h; host.closest('.sheet').scrollTop = sc;
  }
  function jobBox(job){
    const left = Math.max(0, (job.end - Save.now())/1000), tot = (job.end - job.start)/1000;
    return `<div class="panel dark" style="margin:6px 0 0;text-align:center"><div class="lil">Training... <b data-jt="${job.id}">${fmtT(left)}</b></div><div class="bar y" style="margin:5px 0"><i style="width:${100-left/tot*100}%"></i></div><button class="btn sm yellow" data-a="speed" data-id="${job.id}">Speed Up ${ic('nuggets',16)}${Save.speedPrice(job)}</button></div>`;
  }

  /* ---------- STADIUM ---------- */
  function openStadium(){
    const s = S(), lvl = s.stadium.lvl, cost = Save.stadiumCost(), job = s.jobs.find(j => j.type === 'stadium');
    const next = ECON.stadiumNames[lvl] ;
    let h = `<div class="stitle">${ECON.stadiumNames[lvl-1]}</div><img src="${Art.stadium(lvl, isNight())}" style="width:100%;margin-top:-10px">`;
    h += `<div class="panel"><h3>Stadium Level ${lvl}/5</h3><div class="mut">Your stadium caps how far the town can grow.<ul style="margin:6px 0 0;padding-left:18px"><li>Max character Rank: <b>${Save.maxRank()}</b></li><li>Building plots: <b>${ECON.plotsByLvl[lvl-1]}</b></li><li>Resource storage: <b>${fmtN(Save.cap('bucks'))}</b> Bucks</li></ul></div></div>`;
    if(job) h += `<div class="panel">${jobBox(job)}</div>`;
    else if(cost){
      h += `<div class="panel"><h3>Upgrade to ${next}</h3><div class="mut">+${ECON.plotsByLvl[lvl]-ECON.plotsByLvl[lvl-1]} plots · Rank cap ${Math.min(5,lvl+2)} · bigger storage · fancier stands</div><button class="btn block purple" style="margin-top:8px" data-a="stadiumup">Upgrade <span class="cost">${costHTML(cost)}</span><small>${fmtT(cost.mins*60)}</small></button></div>`;
    } else h += `<div class="panel" style="text-align:center"><b class="lil">MAX LEVEL: Palace of Pigskin!</b></div>`;
    modal(h);
  }
  function openJobs(){
    const s = S(); let h = `<div class="stitle">Crews</div><div class="sub" style="color:#7a6a8a">${Save.crewsMax()} crews work in parallel. Upgrades take real time. Speed-ups only ever skip the wait, never a game.</div>`;
    h += s.jobs.map(j => `<div class="panel">${j.type==='stadium'?'<b class="lil">Stadium upgrade</b>':`<b class="lil">${j.type === 'rank' ? 'Rank-up' : 'Awakening'}: ${CH[j.cid].name}</b>`}${jobBox(j)}</div>`).join('') || `<div class="panel mut" style="text-align:center">All crews are free. Rank someone up!</div>`;
    modal(h);
  }

  /* ---------- tutorial / quest ---------- */
  const QUESTS = [
    null,
    { t:'Collect Hype from the Gym', who:'biff', sel:() => `.bld[data-id="biff"] .bubble:not(.hidden)` },
    { t:'Open your free Game Day Pack', who:'terry', sel:() => cur === 'packs' ? '#pkcard-game .btn' : '.nb[data-id="packs"]' },
    { t:'Play your first Game Day!', who:'dale', sel:() => cur === 'play' ? '.rv[data-i="0"]' : '.nb[data-id="play"]' },
    { t:'Level up a player', who:'biff', sel:() => curChar ? '[data-a="levelup"]' : cur === 'team' ? '.cc[data-id="biff"]' : '.nb[data-id="team"]' },
  ];
  function renderQuest(){
    const q = QUESTS[S().tut], h = $('#quest');
    if(!q){ h.innerHTML = ''; h.dataset.t = ''; return; }
    const html = `<div class="quest"><img src="${Art.head(q.who)}"><div><b>COACH'S TO-DO ${S().tut}/4</b>${q.t}</div></div>`;
    if(h.dataset.t !== html){ h.innerHTML = html; h.dataset.t = html; }
  }
  function positionHand(){
    let hand = $('#hand'); const q = QUESTS[S().tut];
    if(!q || $$('#modals .mdl').length && !curChar || $('#match').classList.contains('on') || $('#packscene').classList.contains('on')){ if(hand) hand.remove(); return; }
    const t = $(q.sel());
    if(!t){ if(hand) hand.remove(); return; }
    if(!hand){ hand = el(`<div id="hand" class="hand">${`<svg viewBox="0 0 64 64"><path d="M22,8 Q22,4 26,4 Q30,4 30,8 V28 L36,26 Q40,25 41,29 L42,31 Q46,29 48,33 Q52,32 53,37 L53,46 Q53,58 41,58 H34 Q26,58 22,50 L12,36 Q10,32 14,30 Q18,28 22,34Z" fill="#fff" stroke="#2a1a33" stroke-width="4" stroke-linejoin="round"/></svg>`}</div>`); $('#stage').appendChild(hand); }
    const r = rect(t); hand.style.left = (r.x - 6) + 'px'; hand.style.top = (r.y + 2) + 'px';
  }
  function dialog(who, title, text, btn, cb){
    const d = el(`<div class="dialog"><img class="who" src="${Art.char(who)}"><div class="say"><b>${title}</b>${text}<br><button class="btn sm">${btn}</button></div></div>`);
    $('#stage').appendChild(d); $('.btn', d).onclick = () => { d.remove(); Snd.play('tap'); cb && cb(); };
    return d;
  }
  function advanceTut(from){
    const s = S(); if(s.tut !== from) return;
    s.tut = from + 1;
    if(s.tut >= 5){
      s.tut = 9; Save.givePack('game', 1); Save.add('nuggets', 25); UI3.townChrome();
      setTimeout(() => { dialog('terry', 'You did it, Coach!', `Tutorial done! Here's <b>1 free Game Day Pack + 25 Nuggets</b>. Keep collecting, ranking up and beating rival towns. Rare characters change <i>how</i> your team plays. Pull one!`, 'LET\'S GO', () => {}); Snd.play('stinger', 2); }, 800);
    }
    Save.save(); updateHUD(); positionHand();
  }

  /* ---------- global event delegation ---------- */
  function onClick(e){
    const t = e.target.closest('[data-a]'); if(!t) return;
    const a = t.dataset.a, id = t.dataset.id, s = S();
    Snd.unlock();
    switch(a){
      case 'close': Snd.play('back'); closeModal(t.closest('.mdl')); break;
      case 'nav': go(id); break;
      case 'gostore': go('store'); break;
      case 'goteam': go('team'); break;
      case 'resinfo': { const k = t.dataset.k; toast(`${RES[k].n}: ${RES[k].blurb}`, '', k); break; }
      case 'bld': { const st = Save.stored(id), cap = Save.bcap(id); if(st >= Math.max(1, cap*.12)) collectFrom(id); else { const ch = CH[id]; toast(`<b>${ch.short}:</b> ${pick(ch.lines)}`); Snd.play('tap'); openChar(id); } break; }
      case 'bubble': e.stopPropagation(); collectFrom(id); break;
      case 'bldinfo': e.stopPropagation(); openChar(id); break;
      case 'plot': toast('Pull new characters from packs to fill this lot!', '', 'packs'); Snd.play('tap'); break;
      case 'plotlock': toast('Upgrade the Stadium to unlock more building lots.', '', 'lock'); Snd.play('error'); break;
      case 'stadium': openStadium(); break;
      case 'stadiumup': { const r = Save.startJob('stadium'); if(r === 'ok'){ Snd.play('buy'); closeAll(); openStadium(); updateHUD(); } else { Snd.play('error'); toast(r === 'crew' ? 'All crews are busy! Wait or speed one up.' : costWord(Save.stadiumCost()) || 'Cannot upgrade yet.', 'bad'); } break; }
      case 'char': openChar(id); break;
      case 'slot': pickSlot(id); break;
      case 'setslot': { const [sl, cid] = id.split('|'); Save.setLineup(sl, cid); closeModal(t.closest('.mdl')); renderTeam(); updateHUD(); Snd.play('buy'); break; }
      case 'autolineup': Save.autoLineup(); renderTeam(); updateHUD(); toast('Best players picked!', 'good'); Snd.play('level'); break;
      case 'startlineup': { const sl = SLOTS.find(x => SLOT_POS[x] === CH[curChar].pos && s.lineup[x] !== curChar && (!s.lineup[x] || true)); const free = SLOTS.find(x => SLOT_POS[x] === CH[curChar].pos && !s.lineup[x]); Save.setLineup(free || sl, curChar); renderChar(); updateHUD(); Snd.play('buy'); toast(`${CH[curChar].short} joins the starting lineup!`, 'good'); break; }
      case 'levelup': { if(Save.levelUp(curChar)){ Snd.play('level'); renderChar(); updateHUD(); const im = $('.hero img.big'); im.classList.remove('up'); void im.offsetWidth; im.classList.add('up'); advanceTut(4); if(cur==='team') renderTeam(); } else { Snd.play('error'); toast(costWord(Save.levelCost(curChar)), 'bad'); t.classList.add('shake'); setTimeout(() => t.classList.remove('shake'), 400); } break; }
      case 'rankup': { const r = Save.startJob('rank', curChar); if(r === 'ok'){ Snd.play('buy'); renderChar(); updateHUD(); } else { Snd.play('error'); toast(r==='crew'?'All crews are busy!':r==='level'?'Reach the level cap first.':r==='cap'?'Upgrade the Stadium first.':r==='mastery'?'This rank needs more Veteran Days. Time cannot be bought.':costWord(Save.rankCost(curChar)), 'bad'); } break; }
      case 'awaken': { const r = Save.startJob('awaken', curChar); if(r === 'ok'){ Snd.play('buy'); renderChar(); updateHUD(); } else { Snd.play('error'); toast(r==='rank'?'Awakening needs Rank 2.':r==='mastery'?'Awakening needs more Veteran Days.':r==='crew'?'All crews are busy!':costWord(Save.awakenCost(curChar)) || 'Not yet.', 'bad'); } break; }
      case 'sig': { if(Save.addSig(curChar)){ Snd.play('rank'); renderChar(); toast('Signature level up!', 'gold', 'star'); } else { Snd.play('error'); toast('Need more spare copies. Open packs!', 'bad'); } break; }
      case 'speed': { const j = s.jobs.find(x => x.id === id), cc = curChar, fromChar = !!t.closest('#cs'); if(j && Save.speedUp(j)){ Snd.play('rank'); toast('Done!', 'good'); closeAll(); if(j.type === 'stadium' && $('#modals') && !fromChar) openStadium(); else if(cc && fromChar) openChar(cc); updateHUD(); if(cur === 'town') renderTown(); } else { Snd.play('error'); toast('Need more Nuggets. Earn them free from missions!', 'bad'); } break; }
      case 'skin': { const c = s.chars[curChar]; if(c.skins.includes(id)){ Save.setSkin(curChar, id); renderChar(); } else { const pr = SKIN_PRICE[CH[curChar].rar]; if(Save.buySkin(curChar, id)){ Snd.play('buy'); toast('Skin unlocked!', 'gold', 'nuggets'); renderChar(); updateHUD(); } else { Snd.play('error'); toast(`Needs ${pr} Nuggets.`, 'bad'); } } break; }
      case 'jobs': openJobs(); break;
      case 'themetoggle': s.theme = isNight() ? 'day' : 'night'; Save.save(); renderTown(); toast(isNight() ? 'Night Shift town: the lights are on!' : 'Back to the sunny Heights.', 'gold', 'town'); Snd.play('tap'); break;
      default: UI2.onClick(a, id, t, e);
    }
  }

  /* ---------- tick ---------- */
  function tick(){
    Save.tick(); updateHUD(); updateBubbles();
    $$('[data-jt]').forEach(n => { const j = S().jobs.find(x => x.id === n.dataset.jt); if(j) n.textContent = fmtT((j.end - Save.now())/1000); });
    if(cur === 'packs') UI2.tickPacks(); positionHand();
  }
  function init(){
    buildHUD(); document.addEventListener('click', onClick);
    Save.on((ev, d) => {
      if(ev === 'jobdone'){
        Snd.play('rank'); const j = d;
        toast(j.type === 'stadium' ? `Stadium upgraded to ${ECON.stadiumNames[S().stadium.lvl-1]}!` : `${CH[j.cid].short}: ${j.type === 'rank' ? 'Rank ' + S().chars[j.cid].rank + '!' : 'Awakened: ' + CH[j.cid].aw.name + '!'}`, 'gold', 'star');
        if(cur === 'town'){ renderTown(); const b = $(`.bld[data-id="${j.cid}"]`); if(b){ const r = rect(b); confetti(r.x, r.y - 20, 34); b.classList.add('up'); } } if(curChar) renderChar(); if(cur === 'team') renderTeam();
      }
      if(ev === 'placed' && cur === 'town') renderTown();
      if(ev === 'settle') toast(`Last month's event: ${d} unclaimed reward${d > 1 ? 's' : ''} delivered!`, 'gold', 'star');
      if(ev === 'res') updateHUD();
    });
    window.addEventListener('resize', () => { if(cur === 'town') fitWorld(); positionHand(); });
    let last = performance.now();
    (function loop(t){ const dt = Math.min(.1, (t - last)/1000); last = t; if(cur === 'town') tickWalkers(dt); requestAnimationFrame(loop); })(last);
    setInterval(tick, 1000);
  }
  return { init, go, toast, flash, isNight, worldH, confetti, modal, closeModal, closeAll, fly, rect, costHTML, costWord, renderTown, renderTeam, renderChar, openChar, updateHUD, advanceTut, dialog, positionHand, jobBox, el, get cur(){ return cur; }, get curChar(){ return curChar; }, updateBubbles };
})();
