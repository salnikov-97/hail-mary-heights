/* ===== HAIL MARY HEIGHTS v3 — CINEMA: the story as illustrated, animated scenes =====
   A scene is a list of beats. The engine stages painted backgrounds (Scenes), the Rig cast (live, animated SVG), a camera,
   comic speech bubbles with typewriter text, letterbox bars, title cards, silhouette reveals, stingers and Terry's board.
   Beats: ['bg', id, opts] ['in', who, slot, {from, expr, pose, face, sil}] ['out', who] ['say', who, text, {expr, pose}] ['narr', text]
          ['title', big, sub] ['stinger', big, sub] ['reveal', who, slot, name] ['expr', who, e] ['pose', who, p] ['move', who, slot]
          ['face', who, dir] ['hop', who] ['cam', {z, x, y, t}] ['fx', kind] ['sfx', name, arg] ['wait', s] ['board', clueIndex] */
const Cinema = (() => {
  const SLOTS = { FL:8, L:21, ML:37, C:50, MR:63, R:79, FR:92 };
  let C = null;
  const el = h => UI.el(h);
  const nameOf = id => id === 'narr' ? '' : CH[id] ? CH[id].short : (CAPTAINS[id] || id);
  function play(beats, o = {}){
    stop(true); Rig.injectCSS();
    const root = el(`<div id="cine" class="cine"><div class="cn-cam"><div class="cn-bg"></div><div class="cn-acts"></div><div class="cn-fx"></div></div><div class="cn-bar t"></div><div class="cn-bar b"></div><div class="cn-ui"></div><button class="cn-skip">SKIP ▸▸</button><div class="cn-tap">tap ▸</div></div>`);
    $('#stage').appendChild(root);
    C = { root, beats, i:0, acts:{}, wait:null, typing:null, o, cam:{ z:1, x:0, y:0 }, done:false };
    root.addEventListener('click', e => { if(e.target.closest('.cn-skip')){ e.stopPropagation(); return finish(true); } e.stopPropagation(); tap(); });
    requestAnimationFrame(() => root.classList.add('on')); Snd.play('riser', 1.1); Snd.music('off');
    setTimeout(next, 650);
    return new Promise(res => { C.res = res; });
  }
  function stop(silent){ if(!C) return; clearTimeout(C.timer); C.root.remove(); C = null; }
  function finish(skipped){ if(!C || C.done) return; C.done = true; const c = C; c.root.classList.add('off'); Snd.music('town'); setTimeout(() => { c.root.remove(); if(C === c) C = null; c.res && c.res({ skipped, after:c.after }); c.o.onDone && c.o.onDone({ skipped, after:c.after }); }, 450); }
  function tap(){
    if(!C) return; if(C.typing){ C.typing.finish(); return; }
    if(C.wait){ const w = C.wait; C.wait = null; Snd.play('tap'); w(); }
  }
  const hold = fn => { C.root.classList.add('hold'); C.wait = () => { C.root.classList.remove('hold'); fn ? fn() : next(); }; };
  const later = (s, fn) => { C.timer = setTimeout(() => { if(C) (fn || next)(); }, s*1000); };
  function next(){
    if(!C || C.done) return; if(C.i >= C.beats.length) return finish(false);
    const b = C.beats[C.i++]; const [k] = b;
    try { (BEATS[k] || (() => next()))(...b.slice(1)); } catch(e){ console.error('cinema beat', k, e); next(); }
  }
  /* ---------- actors ---------- */
  function actSVG(who, expr, pose, cls = 'idle'){ return Rig.has(who) ? Rig.svg(who, { expr, pose, cls }) : `<img src="${Art.char(who)}">`; }
  function enter(who, slot = 'C', op = {}){
    let A = C.acts[who]; const x = SLOTS[slot] ?? slot;
    if(A){ A.el.style.left = x + '%'; return A; }
    const face = op.face ?? (x > 50 ? -1 : 1);
    const n = el(`<div class="cn-act ${op.sil ? 'sil' : ''} ${op.big ? 'big' : ''}" style="left:${x}%"><div class="cn-flip" style="transform:scaleX(${face})"><div class="cn-in from-${op.from || (x > 50 ? 'right' : 'left')}">${actSVG(who, op.expr, op.pose)}</div></div></div>`);
    $('.cn-acts', C.root).appendChild(n); A = C.acts[who] = { el:n, x, face, expr:op.expr, pose:op.pose };
    requestAnimationFrame(() => requestAnimationFrame(() => n.classList.add('in'))); Snd.play('step'); return A;
  }
  function setLook(who, expr, pose){ const A = C.acts[who]; if(!A) return; if(expr !== undefined) A.expr = expr; if(pose !== undefined) A.pose = pose; const inr = $('.cn-in', A.el); inr.innerHTML = actSVG(who, A.expr, A.pose, C.talking === who ? 'idle talk' : 'idle'); }
  function bubble(who, text){
    const A = C.acts[who], ui = $('.cn-ui', C.root); $$('.cn-say', ui).forEach(n => n.remove());
    $$('.cn-act', C.root).forEach(n => n.classList.toggle('dim', !!A && n !== A.el)); if(A) A.el.classList.add('talking');
    const x = A ? A.x : 50, side = x < 40 ? 'l' : x > 60 ? 'r' : 'c';
    const b = el(`<div class="cn-say s-${side}" style="--x:${x}%"><b>${nameOf(who)}</b><p></p></div>`); ui.appendChild(b); type($('p', b), text);
  }
  function type(p, text){
    const chars = [...text]; let i = 0; Snd.play('tap');
    const T = { finish(){ clearInterval(T.iv); p.innerHTML = text; C.typing = null; } };
    T.iv = setInterval(() => { i += 2; p.textContent = chars.slice(0, i).join(''); if(i % 6 === 0) Snd.play('pop'); if(i >= chars.length) T.finish(); }, 24);
    C.typing = T;
  }
  function camera(o = {}){ const c = C.cam; Object.assign(c, o); const cam = $('.cn-cam', C.root); cam.style.transition = `transform ${o.t ?? 1.2}s cubic-bezier(.45,.05,.3,1)`; cam.style.transform = `scale(${c.z}) translate(${c.x}%, ${c.y}%)`;
    $$('.sc-far', C.root).forEach(n => n.style.transform = `translate(${-c.x*.6}%, 0)`); $$('.sc-near', C.root).forEach(n => n.style.transform = `translate(${c.x*.4}%, 0)`); }
  /* ---------- beats ---------- */
  const BEATS = {
    bg(id, op = {}){ const bg = $('.cn-bg', C.root), n = el(`<div class="cn-sc">${Scenes.svg(id, op)}</div>`); bg.appendChild(n); requestAnimationFrame(() => n.classList.add('on'));
      setTimeout(() => { $$('.cn-sc', bg).slice(0, -1).forEach(x => x.remove()); }, 900); C.root.dataset.scene = id; camera({ z:1, x:0, y:0, t:.01 }); setTimeout(() => camera({ z:1.04, x:-1, t:9 }), 60); later(.5); },
    in(who, slot, op = {}){ enter(who, slot, op); later(op.fast ? .15 : .55); },
    out(who, op = {}){ const A = C.acts[who]; if(A){ A.el.classList.add('out', 'to-' + (op.to || (A.x > 50 ? 'right' : 'left'))); setTimeout(() => A.el.remove(), 600); delete C.acts[who]; } later(.35); },
    say(who, text, op = {}){ if(!C.acts[who] && who !== 'narr') enter(who, op.slot || 'C', op); if(op.expr || op.pose) setLook(who, op.expr, op.pose);
      C.talking = who; $$('.cn-act.talking', C.root).forEach(n => n.classList.remove('talking')); bubble(who, text); if(op.shake) shakeFx(); hold(() => { C.talking = null; $$('.cn-act', C.root).forEach(n => n.classList.remove('dim', 'talking')); next(); }); },
    narr(text){ const ui = $('.cn-ui', C.root); $$('.cn-say, .cn-cap', ui).forEach(n => n.remove()); const b = el(`<div class="cn-cap"><p></p></div>`); ui.appendChild(b); type($('p', b), text); hold(() => { b.classList.add('gone'); next(); }); },
    title(big, sub){ const ui = $('.cn-ui', C.root); $$('.cn-say, .cn-cap', ui).forEach(n => n.remove()); const t = el(`<div class="cn-title"><b>${big}</b>${sub ? `<i>${sub}</i>` : ''}</div>`); ui.appendChild(t); Snd.play('stinger', 1); UI.flash('#fff', .35, 400);
      const go = () => { t.classList.add('gone'); setTimeout(() => t.remove(), 500); next(); }; hold(go); C.timer = setTimeout(() => { if(C && C.wait){ C.wait = null; C.root.classList.remove('hold'); go(); } }, 2600); },
    stinger(big, sub){ const ui = $('.cn-ui', C.root); $$('.cn-say, .cn-cap', ui).forEach(n => n.remove()); const t = el(`<div class="cn-sting"><b>${big}</b>${sub ? `<i>${sub}</i>` : ''}</div>`); ui.appendChild(t); Snd.play('stinger', 2); shakeFx(); UI.flash('#ffe14a', .5, 500);
      hold(() => { t.classList.add('gone'); setTimeout(() => t.remove(), 400); next(); }); },
    reveal(who, slot, name){ const A = enter(who, slot, { sil:true, from:'drop' }); Snd.play('riser', 1.4); C.root.classList.add('dark');
      later(1.5, () => { A.el.classList.remove('sil'); C.root.classList.remove('dark'); UI.flash('#fff', .9, 700); Snd.play('stinger', 3); shakeFx(); const plate = el(`<div class="cn-plate" style="--x:${A.x}%"><b>${name || nameOf(who)}</b></div>`); $('.cn-ui', C.root).appendChild(plate); setTimeout(() => plate.remove(), 2600); later(1.1); }); },
    expr(who, e){ setLook(who, e); next(); },
    pose(who, p){ setLook(who, undefined, p); next(); },
    move(who, slot){ const A = C.acts[who]; if(A){ A.x = SLOTS[slot] ?? slot; A.el.style.left = A.x + '%'; Snd.play('step'); } later(.6); },
    face(who, d){ const A = C.acts[who]; if(A){ A.face = d; $('.cn-flip', A.el).style.transform = `scaleX(${d})`; } next(); },
    hop(who){ const A = C.acts[who]; if(A){ const s = $('svg.rig', A.el); if(s){ s.classList.remove('hop'); void s.getBoundingClientRect(); s.classList.add('hop'); } Snd.play('pop'); } later(.35); },
    cam(o){ camera(o); later(Math.min(.6, o.t ?? .6)); },
    fx(kind, o = {}){ fx(kind, o); next(); },
    sfx(n, a){ Snd.play(n, a); next(); },
    wait(s){ later(s); },
    board(i){ showBoard(i); },
    act(who, on){ const A = C.acts[who]; if(A){ const s = $('svg.rig', A.el); if(s) s.setAttribute('class', s.getAttribute('class').replace(/\b(idle|act)\b/g, '') + (on === false ? ' idle' : ' act')); } next(); },
    event(type, rv){ C.after = { type, rv }; next(); },
  };
  function shakeFx(){ const cam = $('.cn-cam', C.root); cam.classList.remove('shake'); void cam.offsetWidth; cam.classList.add('shake'); }
  function fx(kind, o){
    const f = $('.cn-fx', C.root);
    if(kind === 'shake') shakeFx();
    if(kind === 'flash') UI.flash(o.c || '#fff', .85, 500);
    if(kind === 'rain' || kind === 'snow' || kind === 'confetti' || kind === 'stars'){ $$('.cn-weather', f).forEach(n => n.remove()); const n = el(`<div class="cn-weather w-${kind}">${kind === 'confetti' ? Array.from({ length:40 }, (_, i) => `<i style="left:${(i*37) % 100}%;background:${['#ff5c8a','#ffd23a','#62c8ff','#6dff9a','#c870ff'][i % 5]};animation-delay:${-(i*.13) % 3}s;animation-duration:${2.2 + (i % 5)*.3}s"></i>`).join('') : ''}</div>`); f.appendChild(n); }
    if(kind === 'clear') $$('.cn-weather', f).forEach(n => n.remove());
    if(kind === 'lightning'){ UI.flash('#fffbe0', .95, 600); Snd.play('boom'); shakeFx(); }
    if(kind === 'sepia') C.root.classList.add('sepia'); if(kind === 'color') C.root.classList.remove('sepia');
    if(kind === 'dark') C.root.classList.add('dark'); if(kind === 'light') C.root.classList.remove('dark');
  }
  /* ---------- Terry's board: the clues, pinned one by one across Season 1 ---------- */
  function boardHTML(n, fresh){
    return `<div class="cn-board"><div class="bd-cork">${CLUES.slice(0, n).map((c, i) => `<div class="clue ${i === fresh ? 'fresh' : ''}" style="left:${c.x}%;top:${c.y}%;--r:${c.r}deg"><i class="pin"></i><b>${c.n}</b><small>${c.d}</small></div>`).join('')}
      <svg class="bd-str" viewBox="0 0 100 100" preserveAspectRatio="none">${CLUES.slice(0, n).map((c, i) => i ? `<path class="${i === fresh ? 'draw' : ''}" d="M${CLUES[i - 1].x + 9},${CLUES[i - 1].y + 4} Q${(c.x + CLUES[i - 1].x)/2 + 9},${Math.max(c.y, CLUES[i - 1].y) + 14} ${c.x + 9},${c.y + 4}" pathLength="1"/>` : '').join('')}${n >= CLUES.length ? CLUES.slice(0, -1).map(c => `<path class="draw late" d="M${c.x + 9},${c.y + 4} L${CLUES[CLUES.length - 1].x + 9},${CLUES[CLUES.length - 1].y + 4}" pathLength="1"/>`).join('') : ''}</svg></div></div>`;
  }
  function showBoard(i){
    const ui = $('.cn-ui', C.root); $$('.cn-say, .cn-cap', ui).forEach(n => n.remove());
    const b = el(`<div class="cn-boardwrap"><div class="cn-btitle">TERRY'S BOARD · CLUE ${i + 1}/${CLUES.length}</div>${boardHTML(i + 1, i)}<div class="cn-bcap"><b>${CLUES[i].n}</b> ${CLUES[i].long}</div></div>`);
    ui.appendChild(b); Snd.play('hit', .6); setTimeout(() => Snd.play('sparkle'), 500);
    hold(() => { b.classList.add('gone'); setTimeout(() => b.remove(), 400); next(); });
  }
  function boardModal(n){ UI.modal(`<div class="stitle">Terry's Board</div><div class="sub" style="color:#7a6a8a">${n ? `${n} of ${CLUES.length} clues about the Great Goose Incident. Every rival town you beat in Season 1 gives Terry one more.` : 'Nothing pinned yet. Beat Mudflap Meadows to find the first clue.'}</div><div class="boardm">${boardHTML(n, -1)}</div>${CLUES.slice(0, n).map(c => `<div class="panel"><b class="lil">📌 ${c.n}</b><div class="mut">${c.long}</div></div>`).join('')}`, { full:true }); }
  return { play, stop, boardModal, get on(){ return !!C; }, get after(){ return C && C.after; }, SLOTS };
})();
