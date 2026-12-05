/* ===== HAIL MARY HEIGHTS v3 — THE TOWN: home screen, movable buildings on a snapping grid, living characters, town events =====
   Grid: 13 columns x N rows of 30 px. Rows 0-7 are the plaza; from row 8 a street every 5 rows and Main Street (column 6) down the middle.
   Every object has a footprint (stadium 9x6, buildings 3x3 / 4x3 / 4x4 / 5x4 by rarity, decor 1x1 to 3x2). Positions save in s.town.pos.
   Long-press anything (or tap the hammer) to edit: drag, it snaps to the grid, red = blocked, release to place. */
const Town = (() => {
  const T = 30, COLS = 13, AVE = 6, TOP = 104, PLAZA = 8;
  const isStreet = r => r >= PLAZA && (r - PLAZA) % 5 === 0;
  const isRoad = (c, r) => isStreet(r) || (c === AVE && r >= PLAZA);
  const FP_RAR = [[3, 3], [4, 3], [4, 3], [4, 4], [5, 4]];
  const DECO = { tree:[1, 1], tree2:[1, 1], bush:[1, 1], lamp:[1, 1], bench:[2, 1], fountain:[2, 2], statue:[1, 1], pond:[3, 2], prize:[2, 2], pennant:[1, 1] };
  let edit = false, sel = null, drag = null, lp = null, suppress = 0, walkers = {}, lastT = 0, fxT = 0, flashT = 0, raiders = [];
  const S = () => Save.s, el = h => UI.el(h);
  const night = () => UI.isNight();

  /* ---------- the layout ---------- */
  function objects(){
    const s = S(), L = [], lvl = s.stadium.lvl;
    L.push({ key:'stadium', kind:'stad', w:9, h:6 });
    for(const cid of s.plots) if(cid && s.chars[cid]){ const [w, h] = FP_RAR[CH[cid].rar]; L.push({ key:cid, kind:'bld', w, h }); }
    for(const d of decoList()) L.push({ key:d.key, kind:'deco', k:d.k, w:DECO[d.k][0], h:DECO[d.k][1], ev:d.ev, rv:d.rv });
    return L;
  }
  function decoList(){
    const s = S(), lvl = s.stadium.lvl, L = [];
    const base = [['t1','tree'],['t2','tree2'],['t3','tree'],['t4','tree2'],['t5','tree'],['t6','tree'],['b1','bush'],['b2','bush'],['b3','bush'],['bn1','bench'],['pond','pond']];
    if(lvl >= 2) base.push(['fountain', 'fountain']); if(lvl >= 3 || night()) base.push(['l1','lamp'],['l2','lamp'],['l3','lamp'],['l4','lamp']); if(lvl >= 4) base.push(['st1','statue'],['st2','statue']);
    for(let b = 0; b < 5; b++) base.push(['g' + b + 'a', 'tree'], ['g' + b + 'b', 'bush'], ['g' + b + 'c', 'tree2'], ['g' + b + 'd', 'bush']);
    for(const [key, k] of base) L.push({ key, k });
    const ev = Save.evCur(); if(s.decor[ev.id]) L.push({ key:'prize_' + ev.id, k:'prize', ev:ev.id });
    for(const k in s.decor) if(k.startsWith('raid_') && RIVAL_BY_ID[k.slice(5)]) L.push({ key:'pen_' + k.slice(5), k:'pennant', rv:k.slice(5) });
    return L;
  }
  const GARDEN = {}; for(let b = 0; b < 5; b++){ const r = PLAZA + 1 + b*5; GARDEN['g' + b + 'a'] = [0, r]; GARDEN['g' + b + 'b'] = [5, r]; GARDEN['g' + b + 'c'] = [7, r]; GARDEN['g' + b + 'd'] = [12, r]; }
  const DEFAULT_DECO = { t1:[0,0], t2:[12,1], t3:[0,6], t4:[12,6], t5:[0,9], t6:[12,9], b1:[5,10], b2:[7,12], b3:[1,7], bn1:[10,7], pond:[0,22], fountain:[5,6], l1:[5,9], l2:[7,9], l3:[5,14], l4:[7,14], st1:[0,3], st2:[12,3] };
  function ensure(){
    const s = S(); s.town = s.town || { v:1, pos:{} }; const P = s.town.pos, O = objects();
    if(!P.stadium) P.stadium = [2, 0];
    /* a v2 save: buildings keep the order of their old lots */
    const blds = O.filter(o => o.kind === 'bld' && !P[o.key]).sort((a, b) => s.plots.indexOf(a.key) - s.plots.indexOf(b.key));
    for(const o of O.filter(o => o.kind === 'deco' && !P[o.key])){ const d = DEFAULT_DECO[o.key] || GARDEN[o.key]; if(d && valid(o, d[0], d[1], P)) P[o.key] = d.slice(); }
    for(const o of blds) P[o.key] = findSpot(o, P);
    for(const o of O.filter(o => o.kind === 'deco' && !P[o.key])) P[o.key] = findSpot(o, P);
    return O;
  }
  function occupied(P, except){
    const occ = new Set();
    for(const o of objects()){ if(o.key === except || !P[o.key]) continue; const [c, r] = P[o.key]; for(let x = 0; x < o.w; x++) for(let y = 0; y < o.h; y++) occ.add((c + x) + ',' + (r + y)); }
    return occ;
  }
  function valid(o, c, r, P, occ){
    if(c < 0 || r < 0 || c + o.w > COLS || r + o.h > rows() + 6) return false; occ = occ || occupied(P || S().town.pos, o.key);
    for(let x = 0; x < o.w; x++) for(let y = 0; y < o.h; y++){ if(isRoad(c + x, r + y) && o.k !== 'lamp') return false; if(occ.has((c + x) + ',' + (r + y))) return false; }
    return true;
  }
  function findSpot(o, P){ const occ = occupied(P, o.key);
    if(o.kind === 'bld') for(let r = PLAZA + 1; r < 200; r++){ if(!isStreet(r + o.h)) continue; for(let c = 0; c + o.w <= COLS; c++) if(validRaw(o, c, r, occ)) return [c, r]; }
    for(let r = o.kind === 'deco' ? 0 : PLAZA + 1; r < 200; r++) for(let c = 0; c + o.w <= COLS; c++) if(validRaw(o, c, r, occ)) return [c, r]; return [0, 0]; }
  function validRaw(o, c, r, occ){ if(c < 0 || r < 0 || c + o.w > COLS) return false; for(let x = 0; x < o.w; x++) for(let y = 0; y < o.h; y++){ if(isRoad(c + x, r + y) && o.k !== 'lamp') return false; if(occ.has((c + x) + ',' + (r + y))) return false; } return true; }
  function rows(){ const P = S().town.pos; let m = 28; for(const k in P){ const o = P[k]; m = Math.max(m, o[1] + 6); } return m + (m - PLAZA) % 5 + 2; }
  const worldH = () => TOP + rows()*T + 30;

  /* ---------- background ---------- */
  function bgSVG(R){
    const n = night(), H = TOP + R*T + 30, W = COLS*T;
    let s = `<svg class="bg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><defs><linearGradient id="tg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${n ? '#2d6f5c' : '#7bd65f'}"/><stop offset="1" stop-color="${n ? '#1b4a42' : '#4fae4c'}"/></linearGradient><pattern id="tcob" width="20" height="14" patternUnits="userSpaceOnUse"><rect width="20" height="14" fill="${n ? '#7d7690' : '#e4d8c2'}"/><path d="M0,7 H20 M10,0 V7 M0,0 V0 M5,7 V14 M15,7 V14" stroke="${n ? '#5f5a72' : '#cdbfa6'}" stroke-width="1.6"/></pattern></defs>`;
    s += `<rect width="${W}" height="${H}" fill="url(#tg1)"/>`;
    for(let y = 0; y < H; y += 60) s += `<rect y="${y}" width="${W}" height="30" fill="rgba(255,255,255,${n ? .025 : .05})"/>`;
    if(n){ s += `<rect width="${W}" height="${TOP + 60}" fill="#0b1238" opacity=".5"/><circle cx="330" cy="54" r="22" fill="#fff6c8" stroke="#2a1a33" stroke-width="3"/>`; for(let i = 0; i < 22; i++) s += `<circle cx="${(i*149 + 17) % 380}" cy="${(i*61 + 9) % (TOP + 40)}" r="${i % 4 ? 1.2 : 2}" fill="#fff" opacity=".7"/>`; }
    s += `<g transform="translate(0,${TOP})">`;
    s += `<rect x="-4" y="-6" width="${W + 8}" height="${PLAZA*T + 6}" rx="18" fill="url(#tcob)" stroke="#2a1a33" stroke-width="3" opacity=".95"/>`;
    const road = n ? '#4a4960' : '#7d7a8c', side = n ? '#8a87a0' : '#cfc8bd';
    s += `<rect x="${AVE*T - 3}" y="${PLAZA*T}" width="${T + 6}" height="${(R - PLAZA)*T}" fill="${side}"/><rect x="${AVE*T + 2}" y="${PLAZA*T}" width="${T - 4}" height="${(R - PLAZA)*T}" fill="${road}" stroke="#2a1a33" stroke-width="2.5"/><path d="M${AVE*T + T/2},${PLAZA*T} V${R*T}" stroke="#ffd23a" stroke-width="2.5" stroke-dasharray="10 9"/>`;
    for(let r = PLAZA; r < R; r += 5){ const y = r*T;
      s += `<rect x="-4" y="${y - 3}" width="${W + 8}" height="${T + 6}" fill="${side}"/><rect x="-4" y="${y + 2}" width="${W + 8}" height="${T - 4}" fill="${road}" stroke="#2a1a33" stroke-width="2.5"/><path d="M0,${y + T/2} H${W}" stroke="#ffd23a" stroke-width="2.5" stroke-dasharray="12 10"/>`;
      for(const cx of [AVE*T - 16, AVE*T + T + 4]) for(let i = 0; i < 4; i++) s += `<rect x="${cx + i*4}" y="${y + 4}" width="2.4" height="${T - 8}" fill="#f4f2f8" opacity=".85"/>`; }
    let seed = 11; const rr = () => (seed = (seed*9301 + 49297) % 233280)/233280;
    for(let i = 0; i < 90; i++){ const x = rr()*W, r = PLAZA + rr()*(R - PLAZA), y = r*T; if(isRoad(Math.floor(x/T), Math.floor(r))) continue; s += i % 7 ? `<path d="M${x},${y} l-3,-6 M${x},${y} l0,-7 M${x},${y} l3,-6" stroke="${n ? '#2a6a50' : '#3a9a40'}" stroke-width="1.8" stroke-linecap="round"/>` : `<circle cx="${x}" cy="${y}" r="2.6" fill="${['#ff7aa8','#ffd23a','#fff'][i % 3]}"/>`; }
    return s + `</g></svg>`;
  }

  /* ---------- render ---------- */
  function fit(){ const mw = $('#mapw'), w = mw.clientWidth || 390, K = w/390, H = worldH(), wd = $('#world'); wd.style.transform = `scale(${K})`; wd.style.height = H + 'px'; wd.style.marginBottom = (H*(K - 1)) + 'px'; return K; }
  function deco(o){
    if(o.k === 'pond') return `<svg viewBox="0 0 90 60" class="dimg"><ellipse cx="45" cy="34" rx="42" ry="22" fill="${night() ? '#3a78b8' : '#6ed0ff'}" stroke="#2a1a33" stroke-width="3.5"/><ellipse cx="34" cy="28" rx="14" ry="5" fill="rgba(255,255,255,.45)"/><path d="M62,40 q6,-6 12,0" stroke="#2a1a33" stroke-width="2.5" fill="none"/><ellipse cx="66" cy="22" rx="7" ry="4" fill="#5cc05a" stroke="#2a1a33" stroke-width="2"/></svg>`;
    if(o.k === 'pennant'){ const rv = RIVAL_BY_ID[o.rv]; return `<svg viewBox="0 0 30 50" class="dimg"><path d="M6,48 V4" stroke="#2a1a33" stroke-width="3"/><path d="M7,5 L28,13 L7,21Z" fill="${rv.col[0]}" stroke="#2a1a33" stroke-width="2.4"/><path d="M9,10 L20,13 L9,16Z" fill="${rv.col[1]}"/></svg>`; }
    if(o.k === 'prize') return `<img class="dimg" src="${Art.evDecor(o.ev)}">`;
    return `<img class="dimg" src="${Art.decor(o.k)}">`;
  }
  function objHTML(o, c, r){
    const s = S(), x = c*T, y = TOP + r*T, W = o.w*T, H = o.h*T, z = 10 + (r + o.h)*4;
    if(o.kind === 'stad'){ const lvl = s.stadium.lvl; return `<div class="tobj stad" data-a="stadium" data-key="stadium" style="left:${x}px;top:${y}px;width:${W}px;height:${H}px;z-index:${z}"><div class="pad"></div><img class="simg" src="${Art.stadium(lvl, night())}"><div class="blabel"><b style="font-size:12px;padding-left:6px">${ECON.stadiumNames[lvl - 1]}</b><i>Lv${lvl}</i></div></div>`; }
    if(o.kind === 'deco') return `<div class="tobj deco d-${o.k}" data-key="${o.key}" style="left:${x}px;top:${y}px;width:${W}px;height:${H}px;z-index:${z}">${deco(o)}${o.k === 'lamp' && night() ? '<i class="lglow"></i>' : ''}</div>`;
    const cid = o.key, c2 = s.chars[cid], ch = CH[cid], fr = c2.frz;
    return `<div class="tobj bld ${c2.new && !c2._seen ? 'drop' : ''} ${fr ? 'frz frz-' + fr : ''}" data-a="bld" data-id="${cid}" data-key="${cid}" style="left:${x}px;top:${y}px;width:${W}px;height:${H}px;z-index:${z}">
      <div class="pad"></div><img class="bimg" src="${Art.bld(cid, c2.rank)}">${fr === 'storm' ? `<div class="dmgfx"><i>⚡</i><i>💨</i></div><button class="tfix" data-tact="repair" data-id="${cid}">🔧 ${fmtN(TOWN_EV.storm.repair*s.stadium.lvl)}</button>` : ''}${fr === 'raid' ? `<svg class="tpfx" viewBox="0 0 100 80" preserveAspectRatio="none"><path d="M4,8 Q20,40 8,78 M30,4 Q46,30 32,76 M58,6 Q70,36 60,78 M86,4 Q98,40 90,76 M2,20 Q50,44 98,18" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".92"/><path d="M4,8 Q20,40 8,78 M58,6 Q70,36 60,78 M2,20 Q50,44 98,18" fill="none" stroke="#d8d8e4" stroke-width="2" stroke-dasharray="3 5"/></svg>${c2.scrub ? `<b class="scrubn">${c2.scrub}/${TOWN_EV.raid.scrubs}</b>` : ''}` : ''}
      <div class="bubble hidden" data-a="bubble" data-id="${cid}"></div>
      <div class="blabel" data-a="bldinfo" data-id="${cid}"><img src="${Art.head(cid, c2.skin)}"><span>${ch.bld.label}</span><i>R${c2.rank}</i></div></div>`;
  }
  function render(){
    const s = S(), wd = $('#world'); if(!wd) return; const O = ensure(), R = rows(); fit();
    $('#town').classList.toggle('night', night());
    const bgKey = (night() ? 'n' : 'd') + R; if(wd.dataset.bg !== bgKey){ wd.querySelectorAll('svg.bg').forEach(n => n.remove()); wd.insertAdjacentHTML('afterbegin', bgSVG(R)); wd.dataset.bg = bgKey; }
    let objs = $('#tobjs'); if(!objs){ objs = el('<div id="tobjs"></div>'); wd.appendChild(objs); }
    const keep = [...objs.querySelectorAll('.wk')]; objs.innerHTML = '';
    $$('#world > :not(svg.bg):not(#tobjs)').forEach(n => n.remove());
    const P = s.town.pos; let h = '';
    for(const o of O){ const p = P[o.key]; if(p) h += objHTML(o, p[0], p[1]); }
    if(!night()) h += [[18, 8, 120, 28], [220, 30, 150, 40], [320, 2, 90, 34]].map(([x, y, w, d]) => `<img class="cloud" src="${Art.decor('cloud')}" style="left:${x}px;top:${y}px;width:${w}px;animation-duration:${d}s">`).join('');
    if(s.stadium.lvl >= 5) h += Array.from({ length:7 }, (_, i) => `<div class="spark" style="left:${40 + i*50}px;top:${TOP + 10 + (i % 3)*24}px;animation-delay:${i*.3}s;font-size:${14 + i % 3*5}px">✦</div>`).join('');
    objs.innerHTML = h; keep.forEach(k => objs.appendChild(k));
    evLayer(objs);
    $$('.bld.drop', objs).forEach(b => setTimeout(() => { const r = UI.rect(b); UI.confetti(r.x, r.y, 36); Snd.play('stinger', 1); UI.toast(`<b>${CH[b.dataset.id].short}</b> opened ${CH[b.dataset.id].bld.name}!`, 'gold', 'town'); }, 600));
    for(const id in s.chars) s.chars[id]._seen = true;
    if(edit) $('#town').classList.add('edit'); syncWalkers(objs); UI.updateBubbles(); chrome();
  }

  /* ---------- town chrome: edit button, lots, the event bar ---------- */
  function chrome(){
    const t = $('#town'); $$('#town > .editbtn, #town > .tedit, #town > .tevbar, #town > .lotchip').forEach(n => n.remove()); const s = S(); if(s.tut < 9) return;
    if(edit){ t.insertAdjacentHTML('beforeend', `<div class="tedit"><div class="grow"><b>EDIT TOWN</b><small>Drag anything. It snaps to the grid. Red = blocked.</small></div><button class="btn sm gray" data-tact="reset">Reset</button><button class="btn sm green" data-tact="done">Done ✓</button></div>`); return; }
    t.insertAdjacentHTML('beforeend', `<button class="chipbtn editbtn" data-tact="edit" title="Move buildings">🔨</button>`);
    const free = s.plots.filter((c, i) => !c && Save.plotOpen(i)).length, waiting = Object.keys(s.chars).filter(id => !s.plots.includes(id)).length;
    if(free || waiting) t.insertAdjacentHTML('beforeend', `<div class="lotchip" data-tact="lots">${waiting ? `🏗 ${waiting} waiting for a lot` : `🏗 ${free} free lot${free > 1 ? 's' : ''}`}</div>`);
    const E = s.tev && s.tev.cur; if(E && Save.now() < E.t1){ const TV = TOWN_EV[E.type], left = (E.t1 - Save.now())/1000; let sub = '', act = '';
      if(E.type === 'storm') sub = `${E.data.hit.filter(c => s.chars[c] && s.chars[c].frz).length} building(s) knocked out · tap debris for Bucks`;
      if(E.type === 'raid'){ const rv = RIVAL_BY_ID[E.data.by]; sub = `${rv.team} TP'd ${E.data.tp.length} buildings. Beat them to clean up!`; act = `<button class="btn sm red" data-tact="defend">DEFEND</button>`; }
      if(E.type === 'festival') sub = `Everything makes x${TOWN_EV.festival.boost} · gift stalls · +1 Momentum next game`;
      t.insertAdjacentHTML('beforeend', `<div class="tevbar tev-${E.type}"><span class="ti">${TV.icon}</span><div class="grow"><b>${E.type === 'raid' ? 'RAID: ' + RIVAL_BY_ID[E.data.by].name.toUpperCase() : TV.n.toUpperCase()}</b><small>${sub} · ${fmtT(left)}</small></div>${act}</div>`); }
  }

  /* ---------- event layer: rain, lightning, debris, stalls, bunting, raiders ---------- */
  function evLayer(objs){
    const s = S(), E = s.tev && s.tev.cur, t = $('#town'); ['storm','raid','festival'].forEach(k => t.classList.toggle('tev-' + k, !!(E && E.type === k && Save.now() < E.t1)));
    $$('#town > .rainfx, #town > .boltfx').forEach(n => n.remove()); raiders.forEach(r => r.remove()); raiders = [];
    if(!E || Save.now() >= E.t1) return;
    const spots = streetSpots();
    if(E.type === 'storm'){ t.insertAdjacentHTML('beforeend', '<div class="rainfx"></div><div class="boltfx"></div>');
      E.data.debris.forEach((d, i) => { if(d.got) return; const [x, y] = spots[(i*3 + 1) % spots.length]; objs.insertAdjacentHTML('beforeend', `<div class="tloot debris" data-tact="debris" data-i="${i}" style="left:${x}px;top:${y}px;z-index:${10 + Math.round(y/T)*4}"><svg viewBox="0 0 60 40"><path d="M6,36 L14,18 L24,26 L30,8 L40,24 L52,16 L56,36Z" fill="#8a6a4a" stroke="#2a1a33" stroke-width="3" stroke-linejoin="round"/><path d="M18,30 L44,12" stroke="#c9a070" stroke-width="5"/><path d="M30,34 l10,-14" stroke="#ff5a5a" stroke-width="3"/></svg><b>+${fmtN(TOWN_EV.storm.debris*s.stadium.lvl)}</b></div>`); }); }
    if(E.type === 'festival'){
      for(let r = PLAZA; r < rows(); r += 5) objs.insertAdjacentHTML('beforeend', `<svg class="bunting" style="top:${TOP + r*T - 6}px" viewBox="0 0 390 24" preserveAspectRatio="none"><path d="M0,4 Q97,20 195,4 Q292,20 390,4" fill="none" stroke="#2a1a33" stroke-width="2"/>${Array.from({ length:18 }, (_, i) => { const x = 10 + i*21.5, y = 6 + Math.sin(i/17*Math.PI*2)*-4 + 6; return `<path d="M${x - 6},${y - 3} L${x + 6},${y - 3} L${x},${y + 9}Z" fill="${['#ff5a8a','#ffd23a','#4fd6c8','#c870ff','#62c8ff'][i % 5]}" stroke="#2a1a33" stroke-width="1.5"/>`; }).join('')}</svg>`);
      E.data.stalls.forEach((d, i) => { const x = [70, 195, 320][i], y = TOP + 7.6*T; objs.insertAdjacentHTML('beforeend', `<div class="tloot stall ${d.got ? 'got' : ''}" data-tact="${d.got ? '' : 'stall'}" data-i="${i}" style="left:${x}px;top:${y}px;z-index:60"><svg viewBox="0 0 70 70"><path d="M8,30 H62 V64 H8Z" fill="#fff4e0" stroke="#2a1a33" stroke-width="3"/><path d="M4,30 L12,10 H58 L66,30Z" fill="${['#ff5a8a','#ffd23a','#4fd6c8'][i]}" stroke="#2a1a33" stroke-width="3" stroke-linejoin="round"/><path d="M12,10 L16,30 M24,10 L26,30 M35,10 V30 M46,10 L44,30 M58,10 L54,30" stroke="#fff" stroke-width="3"/><text x="35" y="54" text-anchor="middle" font-size="22">${['🌽','🎈','🍿'][i]}</text></svg><b>${d.got ? 'thanks!' : 'GIFT'}</b></div>`); }); }
    if(E.type === 'raid'){ const rv = RIVAL_BY_ID[E.data.by], cap = rv.capId;
      if(cap && Rig.has(cap)) [0, 1].forEach(i => { const w = el(`<div class="wk raider" style="left:${[110, 280][i]}px;top:${TOP + 7.4*T}px;z-index:70">${Rig.svg(cap, { cls:'act', expr:'smug' })}<div class="wsay">${['Nyah nyah!', 'Come and get us!'][i]}</div></div>`); objs.appendChild(w); raiders.push(w); }); }
  }
  function streetSpots(){ const L = []; for(let r = PLAZA; r < rows(); r += 5) for(const c of [1, 3, 9, 11]) L.push([c*T + T/2, TOP + r*T + T*.9]); return L; }

  /* ---------- the living town: every character walks, works and chats ---------- */
  function door(cid){ const p = S().town.pos[cid]; if(!p) return null; const [w, h] = FP_RAR[CH[cid].rar]; return { x:(p[0] + w/2)*T + (w*T*.43), y:TOP + (p[1] + h)*T + 14 }; }
  function streetBelow(y){ const r = Math.max(PLAZA, Math.ceil((y - TOP)/T - .4)); let s2 = r; while(!isStreet(s2)) s2++; return TOP + s2*T + T*.62; }
  function route(a, b){
    const aveX = AVE*T + T/2, sa = streetBelow(a.y), sb = streetBelow(b.y), P = [{ x:a.x, y:sa }];
    if(Math.abs(sa - sb) > 4){ P.push({ x:aveX, y:sa }, { x:aveX, y:sb }); }
    P.push({ x:b.x, y:sb }, { x:b.x, y:b.y }); return P;
  }
  function mkWalker(cid){
    const w = el(`<div class="wk" data-tact="walker" data-id="${cid}"><div class="wfl">${Rig.has(cid) ? Rig.svg(cid, { cls:'idle' }) : `<img src="${Art.char(cid)}">`}</div></div>`);
    const d = door(cid) || { x:195, y:TOP + 7*T }; return { cid, el:w, x:d.x + (Math.random() - .5)*20, y:d.y, st:'idle', t:1 + Math.random()*3, path:null, face:1, sp:24 + Math.random()*12, expr:null };
  }
  function syncWalkers(objs){
    const s = S(), ids = new Set(Object.keys(s.chars));
    for(const id in walkers) if(!ids.has(id)){ walkers[id].el.remove(); delete walkers[id]; }
    for(const id of ids){ if(!walkers[id]){ walkers[id] = mkWalker(id); objs.appendChild(walkers[id].el); } else if(!walkers[id].el.parentNode) objs.appendChild(walkers[id].el);
      const W = walkers[id], wait = !s.plots.includes(id); W.wait = wait; W.el.classList.toggle('waiting', wait); place(W); }
  }
  function setCls(W, st, expr){
    const sv = W.el.querySelector('svg.rig'); if(!sv) return; const cls = st === 'walk' ? 'walk' : st === 'act' ? 'act' : 'idle';
    if(expr !== undefined && expr !== W.expr){ W.expr = expr; W.el.querySelector('.wfl').innerHTML = Rig.svg(W.cid, { cls, expr:expr || undefined }); return; }
    sv.setAttribute('class', `rig c-${W.cid} ${cls}`);
  }
  function place(W){ W.el.style.left = W.x + 'px'; W.el.style.top = W.y + 'px'; W.el.style.zIndex = 10 + Math.round((W.y - TOP)/T)*4 + 2; W.el.querySelector('.wfl').style.transform = W.face < 0 ? 'scaleX(-1)' : ''; }
  function say(W, text, ms = 2600){ W.el.querySelectorAll('.wsay').forEach(n => n.remove()); const b = el(`<div class="wsay">${text}</div>`); W.el.appendChild(b); setTimeout(() => b.remove(), ms); }
  function plan(W){
    const s = S(), E = s.tev && s.tev.cur && Save.now() < s.tev.cur.t1 ? s.tev.cur : null, home = door(W.cid);
    if(W.wait){ const tg = { x:60 + Math.random()*270, y:TOP + (5 + Math.random()*2.4)*T }; W.path = [tg]; W.st = 'walk'; setCls(W, 'walk', 'worried'); return; }
    if(!home) return;
    if(E && E.type === 'storm'){ if(Math.hypot(W.x - home.x, W.y - home.y) > 6){ W.path = route(W, home); W.st = 'walk'; W.sp = 46; setCls(W, 'walk', 'shock'); } else { W.st = 'idle'; W.t = 4; setCls(W, 'idle', 'worried'); } return; }
    if(E && E.type === 'festival' && Math.random() < .55){ const tg = { x:40 + Math.random()*310, y:TOP + (5.6 + Math.random()*1.8)*T }; W.path = route(W, tg); W.st = 'walk'; W.next = 'dance'; setCls(W, 'walk', 'happy'); return; }
    const r = Math.random(), atHome = Math.hypot(W.x - home.x, W.y - home.y) < 10;
    if(!atHome){ W.path = route(W, home); W.st = 'walk'; W.next = 'act'; setCls(W, 'walk', null); return; }
    if(r < .5){ W.st = 'act'; W.t = 6 + Math.random()*6; setCls(W, 'act', E && E.type === 'raid' ? 'angry' : null); if(Math.random() < .3) say(W, pick(CH[W.cid].lines)); return; }
    const others = Object.keys(walkers).filter(id => id !== W.cid && S().plots.includes(id)); const dest = Math.random() < .3 || !others.length ? { x:120 + Math.random()*150, y:TOP + (5.4 + Math.random()*2)*T } : door(pick(others));
    W.path = route(W, dest); W.st = 'walk'; W.next = 'visit'; setCls(W, 'walk', E && E.type === 'raid' ? 'angry' : null);
  }
  function step(dt){
    if(UI.cur !== 'town' || document.hidden) return; const L = Object.values(walkers);
    for(const W of L){
      if(W.st === 'walk' && W.path && W.path.length){ const p = W.path[0], dx = p.x - W.x, dy = p.y - W.y, d = Math.hypot(dx, dy);
        if(d < 2){ W.path.shift(); if(!W.path.length){ W.sp = 24 + Math.random()*12; if(W.next === 'act'){ W.st = 'act'; W.t = 5 + Math.random()*6; setCls(W, 'act'); } else if(W.next === 'dance'){ W.st = 'dance'; W.t = 5; setCls(W, 'idle', 'happy'); } else { W.st = 'idle'; W.t = 2 + Math.random()*3; setCls(W, 'idle'); } W.next = null; } }
        else { const v = W.sp*dt; W.x += dx/d*Math.min(v, d); W.y += dy/d*Math.min(v, d); if(Math.abs(dx) > .5) W.face = dx < 0 ? -1 : 1; }
        place(W);
        /* two neighbours meet in the street: a quick chat */
        if(Math.random() < dt*.25) for(const O of L){ if(O === W || O.st !== 'walk' || W.wait || O.wait) continue; if(Math.hypot(O.x - W.x, O.y - W.y) < 24){ W.st = O.st = 'chat'; W.t = O.t = 3.2; W.face = O.x > W.x ? 1 : -1; O.face = -W.face; place(W); place(O); setCls(W, 'idle', 'happy'); setCls(O, 'idle', 'grin'); say(W, pick(CH[W.cid].lines), 1600); setTimeout(() => say(O, pick(CH[O.cid].lines), 1500), 1500); W.keep = W.path; O.keep = O.path; break; } }
      } else { W.t -= dt;
        if(W.st === 'dance' && Math.random() < dt*1.5){ const sv = W.el.querySelector('svg.rig'); if(sv){ sv.classList.remove('hop'); void sv.getBoundingClientRect(); sv.classList.add('hop'); } }
        if(W.t <= 0){ if(W.st === 'chat' && W.keep && W.keep.length){ W.st = 'walk'; W.path = W.keep; W.keep = null; setCls(W, 'walk', null); } else plan(W); } }
    }
  }
  function tapWalker(cid){
    const W = walkers[cid]; if(!W) return; const sv = W.el.querySelector('svg.rig'); setCls(W, W.st === 'walk' ? 'walk' : 'idle', 'shock');
    setTimeout(() => { setCls(W, W.st === 'walk' ? 'walk' : W.st === 'act' ? 'act' : 'idle', 'happy'); const s2 = W.el.querySelector('svg.rig'); if(s2){ s2.classList.remove('hop'); void s2.getBoundingClientRect(); s2.classList.add('hop'); } }, 260);
    say(W, W.wait ? 'No lot yet! Upgrade the Stadium, Coach.' : pick(CH[cid].lines)); Snd.play('pop');
    setTimeout(() => { if(W.expr === 'happy') setCls(W, W.st === 'walk' ? 'walk' : W.st === 'act' ? 'act' : 'idle', null); }, 2400);
  }

  /* ---------- edit mode: drag, snap, collide, save ---------- */
  function setEdit(on, key){
    edit = on; sel = key || null; $('#town').classList.toggle('edit', on); $$('#tobjs .tobj').forEach(n => n.classList.toggle('sel', n.dataset.key === sel));
    if(!on){ Save.save(); Snd.play('buy'); } else Snd.play('tap'); chrome();
  }
  const toWorld = (cx, cy) => { const r = $('#world').getBoundingClientRect(), K = r.width/390; return { x:(cx - r.left)/K, y:(cy - r.top)/K }; };
  function objOf(key){ return objects().find(o => o.key === key); }
  function down(e){
    const n = e.target.closest('.tobj'); if(!n || !$('#town').contains(n)) return;
    if(!edit){ /* long press anything to start editing with it selected */
      lp = { key:n.dataset.key, x:e.clientX, y:e.clientY, t:setTimeout(() => { lp = null; suppress = performance.now(); setEdit(true, n.dataset.key); UI.toast('Edit mode: drag it anywhere. It snaps to the grid.', 'gold'); if(navigator.vibrate) navigator.vibrate(18); }, 520) }; return; }
    const key = n.dataset.key, o = objOf(key), p = S().town.pos[key]; if(!o || !p) return;
    e.preventDefault(); const w = toWorld(e.clientX, e.clientY);
    drag = { key, o, n, from:p.slice(), dx:w.x - p[0]*T, dy:w.y - TOP - p[1]*T, ok:true, c:p[0], r:p[1], cy:e.clientY };
    n.classList.add('lift'); sel = key; $$('#tobjs .tobj').forEach(m => m.classList.toggle('sel', m === n));
    const gh = el(`<div class="tghost ok" style="left:${p[0]*T}px;top:${TOP + p[1]*T}px;width:${o.w*T}px;height:${o.h*T}px"></div>`); $('#tobjs').appendChild(gh); drag.gh = gh;
    try{ n.setPointerCapture(e.pointerId); }catch(_){}
    autoScroll();
  }
  function move(e){
    if(lp && Math.hypot(e.clientX - lp.x, e.clientY - lp.y) > 9){ clearTimeout(lp.t); lp = null; }
    if(!drag) return; e.preventDefault(); drag.cy = e.clientY;
    const w = toWorld(e.clientX, e.clientY), o = drag.o, c = clamp(Math.round((w.x - drag.dx)/T), 0, COLS - o.w), r = clamp(Math.round((w.y - TOP - drag.dy)/T), 0, rows() + 4);
    if(c === drag.c && r === drag.r) return; drag.c = c; drag.r = r; drag.ok = valid(o, c, r);
    drag.n.style.left = c*T + 'px'; drag.n.style.top = (TOP + r*T) + 'px'; drag.n.style.zIndex = 900;
    drag.gh.style.left = c*T + 'px'; drag.gh.style.top = (TOP + r*T) + 'px'; drag.gh.className = 'tghost ' + (drag.ok ? 'ok' : 'bad'); Snd.play('step');
  }
  function up(){
    if(lp){ clearTimeout(lp.t); lp = null; } if(!drag) return; const D = drag; drag = null; D.n.classList.remove('lift'); D.gh.remove();
    if(D.ok){ S().town.pos[D.key] = [D.c, D.r]; Save.save(); Snd.play('upgrade'); const r = UI.rect(D.n); UI.confetti(r.x, r.y + r.h*.3, 10); }
    else { D.n.classList.add('nope'); setTimeout(() => D.n.classList.remove('nope'), 400); Snd.play('error'); UI.toast('Blocked: roads and other buildings are in the way.', 'bad'); }
    suppress = performance.now(); render();
  }
  function autoScroll(){ if(!drag) return; const mw = $('#mapw'), r = mw.getBoundingClientRect(); const dy = drag.cy < r.top + 130 ? -9 : drag.cy > r.bottom - 120 ? 9 : 0; if(dy) mw.scrollTop += dy; requestAnimationFrame(autoScroll); }

  /* ---------- taps on town things (capture phase: edit mode swallows game taps) ---------- */
  function click(e){
    if(!$('#town').classList.contains('on')) return;
    const a = e.target.closest('[data-tact]'), inTown = e.target.closest('#town');
    if(!inTown) return;
    if(performance.now() - suppress < 350 && !a){ e.stopPropagation(); e.preventDefault(); return; }
    if(edit && e.target.closest('#tobjs') && !a){ e.stopPropagation(); e.preventDefault(); return; }
    if(!a){ /* frozen buildings: a storm-damaged one offers a repair, a TP'd one gets scrubbed */
      const b = e.target.closest('.bld.frz'); if(b && !e.target.closest('.bubble') && !e.target.closest('.blabel')){ e.stopPropagation(); const cid = b.dataset.id, c = S().chars[cid];
        if(c.frz === 'raid'){ const r = Save.tevScrub(cid); if(r === 'raiding') UI.toast(`The raiders are still here! Beat ${RIVAL_BY_ID[S().tev.cur.data.by].name} to clean up.`, 'bad'); else if(r === 'done'){ UI.toast(`${CH[cid].bld.label} is clean!`, 'good'); Snd.play('sparkle'); } else { UI.toast(`Scrub, scrub... ${c.scrub}/${TOWN_EV.raid.scrubs}`); Snd.play('slide'); } render(); }
        else UI.toast(`${CH[cid].bld.label} was struck by lightning. Repair it now, or the crew fixes it ${TOWN_EV.storm.autoFixH} h after the storm.`); }
      return; }
    e.stopPropagation(); const k = a.dataset.tact, id = a.dataset.id, i = +a.dataset.i;
    switch(k){
      case 'edit': setEdit(true); UI.toast('Drag any building. It snaps to the grid.', 'gold'); break;
      case 'done': setEdit(false); render(); UI.toast('Town saved!', 'good'); break;
      case 'reset': S().town.pos = {}; render(); Snd.play('rewind'); UI.toast('Layout reset.'); break;
      case 'walker': tapWalker(id); break;
      case 'lots': UI.toast('Each Stadium level opens more lots. Characters without a lot wander the plaza with their boxes.', '', 'town'); break;
      case 'repair': { const r = Save.tevRepair(id); if(r === 'ok'){ Snd.play('upgrade'); UI.toast(`${CH[id].bld.label} repaired!`, 'good'); render(); UI.updateHUD(); } else { Snd.play('error'); UI.toast('Need more Bucks for the repair.', 'bad'); } break; }
      case 'debris': case 'stall': { const rw = Save.tevLoot(k === 'debris' ? 'debris' : 'stall', i); if(rw){ const kk = Object.keys(rw)[0]; UI.fly(kk, UI.rect(a), 5); UI.toast(`+${rw[kk]} ${RES[kk].n}${k === 'stall' ? ' from the festival!' : ' from the debris'}`, 'gold', kk); Snd.play('coin'); render(); UI.updateHUD(); } break; }
      case 'defend': { const rv = RIVAL_BY_ID[S().tev.cur.data.by]; UI.go('play'); UI3.setTab(rv.season); UI2.setSel && UI2.setSel(rv); UI2.renderPlay(); UI.toast(`Beat ${rv.name} to repel the raid!`, 'bad'); break; }
    }
  }

  /* ---------- the loop ---------- */
  function loop(t){
    const dt = Math.min(.1, (t - lastT)/1000 || 0); lastT = t; step(dt);
    const s = S(); if(s && UI.cur === 'town' && $('#town.tev-storm')){ flashT -= dt; if(flashT <= 0){ flashT = 3 + Math.random()*5; const b = $('#town .boltfx'); if(b){ b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); Snd.play('boom'); } } }
    requestAnimationFrame(loop);
  }
  function init(){
    const w = $('#world'); w.addEventListener('pointerdown', down); window.addEventListener('pointermove', move, { passive:false }); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    document.addEventListener('click', click, true); Rig.injectCSS(); requestAnimationFrame(loop);
    Save.on((ev, d) => { if(ev === 'tev'){ if(d.start){ const T2 = TOWN_EV[d.start]; UI.toast(`${T2.icon} <b>${d.start === 'raid' ? 'RAID by ' + RIVAL_BY_ID[d.E.data.by].name + '!' : T2.n + '!'}</b> ${T2.blurb}`, d.start === 'festival' ? 'gold' : 'bad'); Snd.play(d.start === 'festival' ? 'cheer' : 'boom'); }
      if(d.end === 'raid' && d.E.data.defended == null) UI.toast('The raiders left. Scrub the TP off your buildings (tap them).', 'bad'); if(UI.cur === 'town') render(); }
      if(ev === 'tevfix' && UI.cur === 'town') render(); });
  }
  return { init, render, fit, worldH, get edit(){ return edit; }, setEdit, walkers:() => walkers, tapWalker, rows, T, TOP, COLS, valid, objects, ensure, isRoad };
})();
