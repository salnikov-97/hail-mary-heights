/* ===== HAIL MARY HEIGHTS — pack opening & walkouts ===== */
const Packs = (() => {
  let cv, g, W, H, DPR = 1, raf = 0, last = 0, T = 0;
  let res, ch, phase, pt, tier, tier0, seq, step, taps, cracks, squash, busy, shakeMag, particles, rings, flashes, crowd, hintI, done, imgFull, imgSil, doneCb, skipOk, tierFlash, rot;
  const TIERC = [['#e0a35e','#8d5524'], ['#62c8ff','#1f6fd0'], ['#c870ff','#6a2fd0'], ['#ffd23a','#e0781a'], ['#ff5c8a','#7b3dff']];
  const HINTS = ['TAP THE BALL!', 'KEEP TAPPING!', 'SOMETHING IS HAPPENING...', 'IT\'S GETTING HOT!', 'DON\'T STOP NOW!', 'ONE MORE...?', 'THE CROWD IS GOING WILD!'];
  const ease = { out: t => 1 - Math.pow(1-t, 3), io: t => t < .5 ? 2*t*t : 1 - Math.pow(-2*t+2, 2)/2, back: t => { const c = 1.7; return 1 + (c+1)*Math.pow(t-1,3) + c*Math.pow(t-1,2); } };
  const wrap = $('#packscene'), hud = $('#phud');

  function buildSeq(target, t0){
    const ups = target - t0, cr = [1,2,2,3,3][target] + (Math.random() < .5 ? 1 : 0);
    const ev = Array(ups).fill('up').concat(Array(cr).fill('crack'));
    for(let i = ev.length-1; i > 0; i--){ const j = Math.floor(Math.random()*(i+1)); [ev[i], ev[j]] = [ev[j], ev[i]]; }
    if(ev[0] === 'up' && ev.includes('crack')){ const k = ev.indexOf('crack'); [ev[0], ev[k]] = [ev[k], ev[0]]; }
    ev.push('pop'); return ev;
  }

  async function run(result){
    res = result; ch = CH[res.cid];
    const rr = $('#phone').getBoundingClientRect(); W = rr.width; H = rr.height; DPR = Math.min(2, window.devicePixelRatio || 1);
    cv = $('#pc'); cv.width = W*DPR; cv.height = H*DPR; g = cv.getContext('2d'); g.setTransform(DPR,0,0,DPR,0,0);
    S().pending = res; Save.save();
    const skin = S().chars[res.cid].skin;
    /* v3: the hand-built rig SVG is rasterised ONCE to a bitmap (drawing a complex SVG image every frame is slow and can crash the GPU process) */
    const im0 = await Art.img(Art.char(res.cid, skin)), ar = (im0.naturalWidth || 200)/(im0.naturalHeight || 280);
    imgFull = document.createElement('canvas'); imgFull.height = 840; imgFull.width = Math.round(840*ar); imgFull.getContext('2d').drawImage(im0, 0, 0, imgFull.width, imgFull.height); imgFull.naturalWidth = imgFull.width; imgFull.naturalHeight = imgFull.height;
    imgSil = document.createElement('canvas'); imgSil.width = imgFull.width; imgSil.height = imgFull.height;
    const sg = imgSil.getContext('2d'); sg.drawImage(imgFull, 0, 0, imgSil.width, imgSil.height); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = '#05030a'; sg.fillRect(0, 0, imgSil.width, imgSil.height);
    tier0 = PACKS[res.type] ? PACKS[res.type].min : 0; tier0 = Math.min(tier0, ch.rar);
    tier = tier0; seq = buildSeq(ch.rar, tier0); step = 0; taps = 0; cracks = 0; squash = 0; busy = 0; shakeMag = 0; particles = []; rings = []; flashes = []; hintI = 0; tierFlash = 0; rot = -.35; skipOk = false;
    crowd = Array.from({ length: 34 }, (_, i) => ({ x: (i + .5)/34*W, h: 26 + Math.random()*26, p: Math.random()*6 }));
    phase = 'intro'; pt = 0; done = false;
    wrap.classList.add('on'); $('#nav').style.display = 'none'; $('#hud').style.display = 'none';
    const pk = PACKS[res.type];
    hud.innerHTML = `<div class="pk-top"><div style="opacity:.8">${pk.n.toUpperCase()}</div><div class="ladder">${TIERC.map((c,i) => `<i data-t="${i}" ${i <= tier ? `style="background:linear-gradient(${c[0]},${c[1]})"` : ''}></i>`).join('')}</div><div id="tlabel" class="lil" style="font-size:26px;margin-top:4px;color:${TIERC[tier][0]};-webkit-text-stroke:4px #000;paint-order:stroke fill">${RAR[tier].n.toUpperCase()}</div></div><div class="pk-cap" id="pkcap" style="opacity:0">TAP THE BALL!</div><button class="btn sm gray pk-skip hidden" id="pkskip">SKIP ▸▸</button>`;
    $('#pkskip').onclick = skip;
    Snd.music('pack'); Snd.setTension(0); Snd.play('riser', 1.4);
    cv.onpointerdown = onTap;
    return new Promise(resolve => { doneCb = resolve; last = performance.now(); T = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); });
  }
  function finish(again, view){
    cancelAnimationFrame(raf); wrap.classList.remove('on'); hud.innerHTML = ''; cv.onpointerdown = null; wrap.style.transform = '';
    $('#nav').style.display = ''; $('#hud').style.display = ''; S().pending = null; Save.save(); Snd.music('town'); Snd.setTension(0);
    const cb = doneCb; doneCb = null; if(cb) cb({ again, view }); if(view) setTimeout(() => UI.openChar(view), 100);
  }
  function skip(){
    if(!skipOk || phase === 'card') return;
    particles = []; rings = []; showCard(); Snd.play('stinger', Math.min(res.rar, 2));
  }

  /* ---------- interaction ---------- */
  function onTap(e){
    if(phase !== 'tap' || performance.now() < busy) return;
    Snd.unlock(); busy = performance.now() + 170;
    const ev = seq[step++]; taps++; squash = 1;
    const cx = W/2, cy = H*.43, energy = Math.min(1, taps/6);
    if(!skipOk && taps >= 1){ skipOk = true; $('#pkskip').classList.remove('hidden'); }
    $('#pkcap').style.opacity = 1; $('#pkcap').textContent = HINTS[Math.min(HINTS.length-1, Math.max(1, hintI++ % HINTS.length))];
    Snd.setTension(Math.min(1, taps/7));
    if(ev === 'crack'){
      cracks++; Snd.play('charge', taps); Snd.play('crack'); shake(5 + taps*2.2);
      burst(cx, cy, 14 + taps*2, TIERC[tier][0], 140 + taps*30);
      rings.push({ x:cx, y:cy, r:30, v:260, life:.5, max:.5, col:TIERC[tier][0], w:5 });
    } else if(ev === 'up'){
      tier++; tierFlash = 1; Snd.play('upgrade', tier); Snd.play('charge', taps); shake(16 + tier*5); UI.flash(TIERC[tier][0], .55 + tier*.06, 500);
      burst(cx, cy, 50 + tier*16, '#ffffff', 340 + tier*60); burst(cx, cy, 40, TIERC[tier][0], 260);
      for(let i=0;i<3;i++) rings.push({ x:cx, y:cy, r:20, v:300 + i*160, life:.7 + i*.15, max:.7 + i*.15, col:i ? TIERC[tier][0] : '#fff', w:8 - i*2 });
      const lab = $('#tlabel'); lab.textContent = RAR[tier].n.toUpperCase() + '!'; lab.style.color = TIERC[tier][0]; lab.style.animation = 'none'; void lab.offsetWidth; lab.style.animation = 'upg .6s';
      const li = $(`.ladder i[data-t="${tier}"]`); if(li) li.style.background = `linear-gradient(${TIERC[tier][0]},${TIERC[tier][1]})`;
      if(tier >= 3) for(let i=0;i<6;i++) flashes.push({ x:Math.random()*W, y:H*.55 + Math.random()*H*.35, t:Math.random()*.4 });
    } else { doPop(); }
  }
  function shake(m){ shakeMag = Math.max(shakeMag, REDUCED ? m*.25 : m); }
  function burst(x, y, n, col, sp, type='spark'){
    for(let i=0;i<n;i++){ const a = Math.random()*Math.PI*2, v = sp*(.3 + Math.random()*.9); particles.push({ x, y, vx:Math.cos(a)*v, vy:Math.sin(a)*v - 40, g: 260, life:.6 + Math.random()*.7, max:1.3, size:2 + Math.random()*4, col, type }); }
  }
  function doPop(){
    phase = 'pop'; pt = 0; Snd.play('pop'); Snd.setTension(0);
    shake(34); UI.flash('#ffffff', 1, 700);
    const cx = W/2, cy = H*.43, c = TIERC[tier];
    for(let i=0;i<26;i++){ const a = Math.random()*Math.PI*2, v = 200 + Math.random()*420; particles.push({ x:cx, y:cy, vx:Math.cos(a)*v, vy:Math.sin(a)*v - 120, g:700, life:1.4, max:1.4, size:8 + Math.random()*14, col:c[1], type:'shard', rot:Math.random()*6, vr:(Math.random()-.5)*14 }); }
    burst(cx, cy, 120, '#fff', 560); burst(cx, cy, 90, c[0], 460);
    for(let i=0;i<4;i++) rings.push({ x:cx, y:cy, r:10, v:420 + i*220, life:.9, max:.9, col:i%2 ? c[0] : '#fff', w:10 - i });
    $('#pkcap').style.opacity = 0;
  }

  /* ---------- drawing ---------- */
  function bg(){
    const c = TIERC[tier], t = T;
    const gr = g.createRadialGradient(W/2, H*.43, 10, W/2, H*.43, H*.8); gr.addColorStop(0, shadeC(c[1], -.25)); gr.addColorStop(.45, '#140a2a'); gr.addColorStop(1, '#05020c');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    /* rotating rays */
    g.save(); g.translate(W/2, H*.43); g.globalCompositeOperation = 'lighter';
    const n = 14, a0 = t*(.15 + tier*.06); const al = .05 + tier*.025 + (phase === 'tap' ? Math.min(.06, taps*.01) : 0);
    for(let i=0;i<n;i++){ const a = a0 + i*Math.PI*2/n; g.fillStyle = `rgba(${hex3(c[0])},${al})`; g.beginPath(); g.moveTo(0,0); g.lineTo(Math.cos(a)*H, Math.sin(a)*H); g.lineTo(Math.cos(a+.1)*H, Math.sin(a+.1)*H); g.closePath(); g.fill(); }
    g.restore();
    /* stadium light beams */
    g.save(); g.globalCompositeOperation = 'lighter';
    for(let i=0;i<3;i++){ const x = W*(.2 + i*.3), sw = Math.sin(t*.7 + i*2)*.25; const gr2 = g.createLinearGradient(x, 0, x + sw*H, H*.8); gr2.addColorStop(0, 'rgba(255,255,255,.17)'); gr2.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr2; g.beginPath(); g.moveTo(x-10, 0); g.lineTo(x+10, 0); g.lineTo(x + sw*H + 90, H*.8); g.lineTo(x + sw*H - 90, H*.8); g.closePath(); g.fill(); }
    g.restore();
    /* crowd */
    g.fillStyle = '#0b0618'; const e = Math.min(1, taps/7);
    for(const p of crowd){ const bob = Math.sin(t*(3 + e*5) + p.p)*(2 + e*5); g.beginPath(); g.arc(p.x, H - p.h + bob, 11, 0, 7); g.fill(); g.fillRect(p.x - 12, H - p.h + 8 + bob, 24, p.h); }
    g.fillStyle = '#05020c'; g.fillRect(0, H - 18, W, 18);
    for(const f of flashes){ f.t -= .016; if(f.t < 0 && Math.random() < .08){ f.t = .08; f.x = Math.random()*W; f.y = H*.6 + Math.random()*H*.3; } if(f.t > 0){ g.fillStyle = '#fff'; g.globalAlpha = .9; g.beginPath(); g.arc(f.x, f.y, 3.5, 0, 7); g.fill(); g.globalAlpha = 1; } }
  }
  const hex3 = h => { const [r,gg,b] = Art.h2r(h); return `${r},${gg},${b}`; };
  const shadeC = (h, d) => Art.shade(h, d);

  function drawBall(x, y, L, tr, o={}){
    const c = TIERC[tr], t = T, sx = o.sx || 1, sy = o.sy || 1;
    g.save(); g.translate(x, y); g.rotate(o.rot ?? rot); g.scale(sx, sy);
    /* halo */
    g.save(); g.globalCompositeOperation = 'lighter';
    const pulse = .5 + .5*Math.sin(t*(3 + tr*1.4)), hr = L*(1.5 + pulse*.25 + tr*.12);
    const hg = g.createRadialGradient(0, 0, L*.2, 0, 0, hr); hg.addColorStop(0, `rgba(${hex3(c[0])},${.35 + tr*.08})`); hg.addColorStop(1, `rgba(${hex3(c[0])},0)`); g.fillStyle = hg; g.beginPath(); g.arc(0, 0, hr, 0, 7); g.fill(); g.restore();
    const rx = L, ry = L*.6;
    const body = new Path2D(); body.moveTo(-rx, 0); body.quadraticCurveTo(0, -ry*2, rx, 0); body.quadraticCurveTo(0, ry*2, -rx, 0); body.closePath();
    const fg = g.createLinearGradient(-rx*.6, -ry, rx*.6, ry); fg.addColorStop(0, shadeC(c[0], .08)); fg.addColorStop(1, c[1]);
    g.fillStyle = fg; g.fill(body);
    g.save(); g.clip(body);
    if(tr === 4){ const gh = g.createLinearGradient(-rx, -ry, rx, ry); for(let i=0;i<=6;i++) gh.addColorStop(i/6, `hsl(${(t*90 + i*60)%360},95%,62%)`); g.globalAlpha = .9; g.fillStyle = gh; g.fillRect(-rx, -ry*1.2, rx*2, ry*2.4); g.globalAlpha = 1; }
    if(tr === 1 || tr === 3 || tr === 4){ const sp = ((t*.9) % 2.4) - .7, sg = g.createLinearGradient((sp-.25)*rx*2, -ry, (sp+.05)*rx*2, ry); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(.5, 'rgba(255,255,255,.75)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sg; g.fillRect(-rx, -ry*1.3, rx*2, ry*2.6); }
    if(tr === 2){ g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; g.beginPath(); for(let i=-3;i<=3;i++){ g.moveTo(i*rx*.28, -ry); g.lineTo(i*rx*.28 + rx*.25, ry); g.moveTo(i*rx*.28, ry); g.lineTo(i*rx*.28 + rx*.25, -ry); } g.stroke(); const ig = g.createRadialGradient(0,0,0,0,0,rx); ig.addColorStop(0, `rgba(255,255,255,${.25 + .2*Math.sin(t*5)})`); ig.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = ig; g.fillRect(-rx, -ry*1.3, rx*2, ry*2.6); }
    /* highlight */
    g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.ellipse(-rx*.2, -ry*.52, rx*.55, ry*.18, -.08, 0, 7); g.fill();
    /* cracks */
    const cn = o.cracks ?? cracks;
    if(cn > 0){ g.shadowColor = '#fff'; g.shadowBlur = 14; g.strokeStyle = '#fffbe0'; g.lineWidth = 3.2; g.lineJoin = 'round'; for(let i=0;i<Math.min(cn,6);i++){ const a = i*1.1 + .4; g.beginPath(); let px = 0, py = 0; g.moveTo(px, py); for(let k=1;k<=6;k++){ px = Math.cos(a + Math.sin(i*7+k*3)*.35)*rx*(k/5.5); py = Math.sin(a + Math.cos(i*5+k*2)*.4)*ry*1.1*(k/5.5); g.lineTo(px, py); } g.stroke(); } g.shadowBlur = 0; }
    g.restore();
    g.lineWidth = 7; g.strokeStyle = '#2a1a33'; g.lineJoin = 'round'; g.stroke(body);
    /* seams & laces */
    const lc = tr === 0 ? '#fff' : '#fff8e0'; g.strokeStyle = lc; g.lineWidth = 5; g.lineCap = 'round';
    for(const s of [-1,1]){ g.beginPath(); g.moveTo(s*rx*.62, -ry*.58); g.quadraticCurveTo(s*rx*.68, 0, s*rx*.62, ry*.58); g.stroke(); g.beginPath(); g.moveTo(s*rx*.52, -ry*.62); g.quadraticCurveTo(s*rx*.58, 0, s*rx*.52, ry*.62); g.stroke(); }
    g.lineWidth = 6; g.strokeStyle = '#2a1a33'; g.beginPath(); g.moveTo(-rx*.26, 0); g.lineTo(rx*.26, 0); g.stroke(); g.strokeStyle = lc; g.lineWidth = 3.6; g.beginPath(); g.moveTo(-rx*.26, 0); g.lineTo(rx*.26, 0); g.stroke();
    for(let i=-2;i<=2;i++){ g.strokeStyle = '#2a1a33'; g.lineWidth = 6; g.beginPath(); g.moveTo(i*rx*.11, -ry*.2); g.lineTo(i*rx*.11, ry*.2); g.stroke(); g.strokeStyle = lc; g.lineWidth = 3.4; g.beginPath(); g.moveTo(i*rx*.11, -ry*.2); g.lineTo(i*rx*.11, ry*.2); g.stroke(); }
    /* tier whiteout */
    if(o.white){ g.globalAlpha = o.white; g.fillStyle = '#fff'; g.fill(body); g.globalAlpha = 1; }
    g.restore();
  }

  function updParticles(dt){
    g.save(); g.globalCompositeOperation = 'lighter';
    for(const p of particles){
      p.life -= dt; if(p.life <= 0) continue;
      p.vy += (p.g||0)*dt; p.x += p.vx*dt; p.y += p.vy*dt; if(p.vr) p.rot += p.vr*dt;
      const a = Math.max(0, Math.min(1, p.life/p.max*1.4));
      if(p.type === 'spark'){ g.globalAlpha = a; g.strokeStyle = p.col; g.lineWidth = p.size*.6; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx*.04, p.y - p.vy*.04); g.stroke(); }
      else if(p.type === 'star'){ g.globalAlpha = a; g.fillStyle = p.col; g.beginPath(); g.arc(p.x, p.y, p.size*a, 0, 7); g.fill(); }
    }
    g.globalCompositeOperation = 'source-over';
    for(const p of particles){
      if(p.life <= 0) continue; const a = Math.max(0, Math.min(1, p.life/p.max*1.4));
      if(p.type === 'shard'){ g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.globalAlpha = a; g.fillStyle = p.col; g.strokeStyle = '#2a1a33'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-p.size, -p.size*.4); g.lineTo(p.size*.8, -p.size*.6); g.lineTo(p.size*.3, p.size*.7); g.closePath(); g.fill(); g.stroke(); g.restore(); }
      if(p.type === 'conf'){ g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.scale(1, Math.abs(Math.sin(p.rot*1.7 + p.size))); g.globalAlpha = Math.min(1, p.life); g.fillStyle = p.col; g.fillRect(-p.size, -p.size*.6, p.size*2, p.size*1.2); g.restore(); }
    }
    g.restore(); g.globalAlpha = 1;
    particles = particles.filter(p => p.life > 0);
    g.save(); g.globalCompositeOperation = 'lighter';
    for(const r of rings){ r.life -= dt; if(r.life <= 0) continue; r.r += r.v*dt; g.globalAlpha = Math.max(0, r.life/r.max); g.strokeStyle = r.col; g.lineWidth = r.w*(r.life/r.max) + 1; g.beginPath(); g.arc(r.x, r.y, r.r, 0, 7); g.stroke(); }
    g.restore(); g.globalAlpha = 1; rings = rings.filter(r => r.life > 0);
  }
  const confetti = (n, yy = -20) => { const cols = ['#ff5c8a','#ffd23a','#62c8ff','#6dff9a','#c870ff','#fff']; for(let i=0;i<n;i++) particles.push({ x:Math.random()*W, y:yy - Math.random()*60, vx:(Math.random()-.5)*120, vy:60 + Math.random()*140, g:30, life:3.5 + Math.random()*2, max:5, size:4 + Math.random()*4, col:cols[i%cols.length], type:'conf', rot:Math.random()*6, vr:(Math.random()-.5)*10 }); };
  const fountain = (x, col, n=4) => { for(let i=0;i<n;i++){ const a = -Math.PI/2 + (Math.random()-.5)*.6, v = 520 + Math.random()*320; particles.push({ x, y:H*.9, vx:Math.cos(a)*v, vy:Math.sin(a)*v, g:700, life:1.4 + Math.random()*.6, max:2, size:2 + Math.random()*3.5, col: Math.random() < .5 ? '#fff6c0' : col, type:'spark' }); } };

  /* ---------- walkout ---------- */
  let wo;
  function startWalkout(){
    const mythic = ch.rar === 4;
    wo = { t:0, dur: mythic ? 11.5 : 8.3, steps:0, nextStep: 1.3, mythic, revealed:false, rim:0, dust:[], textShown:0 };
    phase = 'walkout'; pt = 0; Snd.music('off'); Snd.play(mythic ? 'riser' : 'riser', mythic ? 5 : 3.5); Snd.roar(.5);
    hud.innerHTML = `<div class="pk-top"><div class="lil" id="wotitle" style="font-size:20px;letter-spacing:3px;color:${TIERC[ch.rar][0]};-webkit-text-stroke:4px #000;paint-order:stroke fill;opacity:0">${mythic ? 'MYTHIC WALKOUT' : 'LEGENDARY WALKOUT'}</div></div><div id="wotxt" style="position:absolute;left:0;right:0;top:12%;text-align:center;pointer-events:none"></div><button class="btn sm gray pk-skip" id="pkskip">SKIP ▸▸</button>`;
    $('#pkskip').onclick = () => { wo.t = wo.dur; };
    if(mythic) setTimeout(() => { const x = $('#wotxt'); if(x && phase === 'walkout'){ x.innerHTML = `<div class="lil" style="font-size:22px;color:#fff;-webkit-text-stroke:5px #000;paint-order:stroke fill;animation:popin .5s both">LADIES AND GENTLEMEN...</div>`; } }, 1200);
  }
  function drawTunnel(dt){
    const t = wo.t, vx = W/2, vy = H*.42, col = TIERC[ch.rar];
    const hue = wo.mythic ? (t*80)%360 : null;
    g.fillStyle = '#030208'; g.fillRect(0, 0, W, H);
    const lightP = Math.min(1, t/1.4), pulse = wo.rim;
    /* end-of-tunnel light */
    g.save(); g.globalCompositeOperation = 'lighter';
    const lr = H*(.22 + .45*Math.min(1, t/wo.dur)), lg = g.createRadialGradient(vx, vy, 2, vx, vy, lr);
    lg.addColorStop(0, `rgba(255,255,255,${.9*lightP})`); lg.addColorStop(.25, wo.mythic ? `hsla(${hue},100%,70%,${.6*lightP})` : `rgba(${hex3(col[0])},${.55*lightP})`); lg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = lg; g.fillRect(0, 0, W, H);
    g.restore();
    /* walls (perspective frames) */
    const frames = 12, drift = (t*.55) % 1;
    for(let i=0;i<frames;i++){
      const z = ((i + drift) / frames), s = Math.pow(z, 2.1) * 1.1 + .02, w = W*s*1.15, h = H*s*.98;
      const a = Math.min(1, (1-z)*.5 + .12) * (.5 + pulse*.9) * lightP;
      g.strokeStyle = wo.mythic ? `hsla(${(hue + i*30)%360},100%,65%,${a})` : `rgba(${hex3(col[0])},${a})`; g.lineWidth = 1 + z*6;
      g.strokeRect(vx - w/2, vy - h*.52, w, h);
    }
    g.strokeStyle = 'rgba(255,255,255,.1)'; g.lineWidth = 2;
    for(const [x,y] of [[0,0],[W,0],[0,H],[W,H]]){ g.beginPath(); g.moveTo(x, y); g.lineTo(vx, vy); g.stroke(); }
    /* floor glow */
    const fg = g.createLinearGradient(0, H*.6, 0, H); fg.addColorStop(0, 'rgba(255,255,255,0)'); fg.addColorStop(1, `rgba(${hex3(col[0])},${.22 + pulse*.3})`); g.fillStyle = fg; g.fillRect(0, H*.6, W, H*.4);
    /* beams */
    g.save(); g.globalCompositeOperation = 'lighter';
    for(let i=0;i<4;i++){ const x = W*(.1 + i*.27), sw = Math.sin(t*1.4 + i*1.7)*.3; const bg2 = g.createLinearGradient(x, 0, x + sw*H, H); bg2.addColorStop(0, `rgba(255,255,255,${.1*lightP})`); bg2.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = bg2; g.beginPath(); g.moveTo(x - 6, 0); g.lineTo(x + 6, 0); g.lineTo(x + sw*H + 70, H); g.lineTo(x + sw*H - 70, H); g.fill(); }
    g.restore();
    /* fog */
    if(Math.random() < .5) particles.push({ x:Math.random()*W, y:H*.78 + Math.random()*H*.2, vx:(Math.random()-.5)*20, vy:-8, g:0, life:2.4, max:2.4, size:20 + Math.random()*30, col:'rgba(255,255,255,.05)', type:'star' });
    /* mythic lightning */
    if(wo.mythic && t > 1.5 && Math.random() < .06){ g.save(); g.strokeStyle = '#fff'; g.shadowColor = `hsl(${hue},100%,60%)`; g.shadowBlur = 20; g.lineWidth = 3; g.beginPath(); let x = Math.random()*W, y = 0; g.moveTo(x, y); while(y < H*.6){ x += (Math.random()-.5)*60; y += 30 + Math.random()*30; g.lineTo(x, y); } g.stroke(); g.restore(); shake(8); }
  }
  function drawWalker(){
    const t = wo.t, p = clamp((t - 1.0) / (wo.dur - 4.2), 0, 1); // walk progress
    const sc = lerp(.1, 1, Math.pow(p, 1.25)), cx = W/2, base = lerp(H*.46, H*.9, Math.pow(p, 1.5));
    const hh = H*.7*sc, ww = hh*(imgFull.naturalWidth/imgFull.naturalHeight);
    const stepP = (t*2.2) % 1, bob = Math.abs(Math.sin(stepP*Math.PI))*hh*.035, sway = Math.sin(stepP*Math.PI*2)*.03;
    g.save(); g.translate(cx, base - bob); g.rotate(sway);
    /* rim light behind silhouette */
    g.globalAlpha = .9; g.shadowColor = wo.mythic ? `hsl(${(t*80)%360},100%,65%)` : TIERC[ch.rar][0]; g.shadowBlur = 30*sc + 6;
    g.drawImage(imgSil, -ww/2, -hh, ww, hh); g.restore();
    return { sc, base, hh, ww, p };
  }
  function doStepFx(w){
    wo.steps++; Snd.play('step'); wo.rim = 1; shake(4 + w.sc*10);
    for(let i=0;i<6;i++) particles.push({ x:W/2 + (Math.random()-.5)*w.ww*.5, y:w.base, vx:(Math.random()-.5)*120, vy:-30 - Math.random()*60, g:60, life:1, max:1, size:8 + Math.random()*10, col:'rgba(255,255,255,.07)', type:'star' });
  }
  function frameWalkout(dt){
    wo.t += dt; wo.rim = Math.max(0, wo.rim - dt*2.4);
    const tt = $('#wotitle'); if(tt && wo.t > .5) tt.style.opacity = Math.min(1, (wo.t - .5)*2);
    const walkEnd = wo.dur - 3.2;
    if(!wo.revealed){
      drawTunnel(dt);
      const w = drawWalker();
      if(wo.t > wo.nextStep && wo.t < walkEnd){ doStepFx(w); wo.nextStep += .46 - (wo.mythic ? .02 : 0); }
      updParticles(dt);
      if(wo.t >= walkEnd){ revealHero(); }
    } else {
      drawHeroScene(dt);
    }
  }
  function revealHero(){
    wo.revealed = true; wo.rt = 0; Snd.play('stinger', ch.rar); Snd.play('boom'); Snd.roar(1.2); shake(40); UI.flash('#ffffff', 1, 900);
    const c = TIERC[ch.rar];
    burst(W/2, H*.5, 160, '#fff', 700); burst(W/2, H*.5, 120, c[0], 600);
    for(let i=0;i<5;i++) rings.push({ x:W/2, y:H*.5, r:10, v:380 + i*200, life:1.1, max:1.1, col:i%2 ? c[0] : '#fff', w:12 - i*2 });
    confetti(90); skipOk = true;
    const nm = ch.name.replace(/"[^"]*"/g, '').replace(/\s+/g, ' ').trim().split(' '); const first = nm.slice(0, Math.ceil(nm.length/2)).join(' '), second = nm.slice(Math.ceil(nm.length/2)).join(' ') || '';
    const letters = (s, d0) => s.split('').map((ch2, i) => `<span style="display:inline-block;animation:slam .5s ${d0 + i*.05}s both">${ch2 === ' ' ? '&nbsp;' : ch2}</span>`).join('');
    $('#wotxt').style.top = '8%';
    $('#wotxt').innerHTML = `<style>@keyframes slam{0%{transform:translateY(-120px) scale(3);opacity:0}60%{transform:translateY(8px) scale(.9);opacity:1}100%{transform:none;opacity:1}}</style>
      <div style="font:400 ${Math.round(clamp(W*.9/(Math.max(first.length,4)*.78), 22, 54))}px/1 Bungee,Lilita One;color:#fff;-webkit-text-stroke:7px #000;paint-order:stroke fill;text-shadow:0 6px 0 #000;white-space:nowrap">${letters(first.toUpperCase(), .1)}</div>
      <div style="font:400 ${Math.round(clamp(W*.9/(Math.max(second.length,4)*.78), 20, 46))}px/1.05 Bungee,Lilita One;color:${c[0]};-webkit-text-stroke:6px #000;paint-order:stroke fill;text-shadow:0 5px 0 #000;margin-top:2px;white-space:nowrap">${letters(second.toUpperCase(), .35)}</div>
      <div class="lil" style="margin-top:8px;font-size:18px;color:#fff;-webkit-text-stroke:4px #000;paint-order:stroke fill;animation:fade .6s 1s both">${ch.title.toUpperCase()}</div>
      <div style="margin:8px auto 0;max-width:86%;font:600 15px/1.2 Fredoka;font-style:italic;color:#fff;text-shadow:0 2px 0 #000,0 0 8px #000;animation:fade .6s 1.5s both">"${ch.quote}"</div>`;
    setTimeout(() => { if(phase === 'walkout') showCard(true); }, 2600);
  }
  function drawHeroScene(dt){
    wo.rt += dt; const c = TIERC[ch.rar], t = wo.rt, hue = (T*90) % 360;
    g.fillStyle = '#05030a'; g.fillRect(0, 0, W, H);
    g.save(); g.globalCompositeOperation = 'lighter';
    const cx = W/2, cy = H*.55;
    const hg = g.createRadialGradient(cx, cy, 10, cx, cy, H*.75); hg.addColorStop(0, wo.mythic ? `hsla(${hue},100%,65%,.7)` : `rgba(${hex3(c[0])},.65)`); hg.addColorStop(.5, `rgba(${hex3(c[1])},.25)`); hg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = hg; g.fillRect(0, 0, W, H);
    for(let i=0;i<18;i++){ const a = T*.3 + i*Math.PI*2/18; g.fillStyle = wo.mythic ? `hsla(${(hue + i*20)%360},100%,70%,.13)` : `rgba(${hex3(c[0])},.13)`; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a)*H, cy + Math.sin(a)*H); g.lineTo(cx + Math.cos(a+.09)*H, cy + Math.sin(a+.09)*H); g.fill(); }
    g.restore();
    /* crowd */
    g.fillStyle = '#0b0618'; for(const p of crowd){ const bob = Math.sin(T*8 + p.p)*8; g.beginPath(); g.arc(p.x, H - p.h + bob, 11, 0, 7); g.fill(); g.fillRect(p.x - 12, H - p.h + 8 + bob, 24, p.h); }
    if(Math.random() < .5){ g.fillStyle = '#fff'; g.beginPath(); g.arc(Math.random()*W, H*.7 + Math.random()*H*.25, 3, 0, 7); g.fill(); }
    /* hero */
    const hh = H*.52, ww = hh*(imgFull.naturalWidth/imgFull.naturalHeight), pop = ease.back(clamp(t/.5, 0, 1)), bob = Math.sin(T*3)*5;
    g.save(); g.translate(cx, H*.74 + bob); g.scale(pop, pop); g.shadowColor = wo.mythic ? `hsl(${hue},100%,60%)` : c[0]; g.shadowBlur = 40; g.drawImage(imgFull, -ww/2, -hh, ww, hh); g.restore();
    fountain(W*.1, c[0], 3); fountain(W*.9, c[0], 3); if(t < 4 && Math.random() < .4) confetti(2);
    updParticles(dt);
  }

  /* ---------- epic entrance ---------- */
  function drawEntrance(dt){
    pt += dt; const c = TIERC[ch.rar], t = pt;
    g.fillStyle = '#0a0416'; g.fillRect(0, 0, W, H);
    g.save(); g.globalCompositeOperation = 'lighter'; const cx = W/2, cy = H*.55;
    const hg = g.createRadialGradient(cx, cy, 10, cx, cy, H*.7); hg.addColorStop(0, `rgba(${hex3(c[0])},.7)`); hg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = hg; g.fillRect(0, 0, W, H);
    for(let i=0;i<14;i++){ const a = T*.4 + i*Math.PI*2/14; g.fillStyle = `rgba(${hex3(c[0])},.12)`; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a)*H, cy + Math.sin(a)*H); g.lineTo(cx + Math.cos(a+.1)*H, cy + Math.sin(a+.1)*H); g.fill(); }
    g.restore();
    const hh = H*.46, ww = hh*(imgFull.naturalWidth/imgFull.naturalHeight), k = ease.out(clamp(t/.6, 0, 1));
    g.save(); g.translate(cx + (1-k)*W*.7, H*.72); g.shadowColor = c[0]; g.shadowBlur = 30; g.globalAlpha = k; g.drawImage(imgFull, -ww/2, -hh, ww, hh); g.restore();
    if(Math.random() < .18){ g.save(); g.strokeStyle = '#fff'; g.shadowColor = c[0]; g.shadowBlur = 18; g.lineWidth = 3; g.beginPath(); let x = Math.random()*W, y = 0; g.moveTo(x, y); while(y < H*.7){ x += (Math.random()-.5)*50; y += 26 + Math.random()*24; g.lineTo(x, y); } g.stroke(); g.restore(); shake(10); }
    updParticles(dt);
    if(t > 1.5 && phase === 'entrance') showCard();
  }

  /* ---------- card ---------- */
  function showCard(afterWalkout){
    if(phase === 'card') return;
    const wasWo = afterWalkout; phase = 'card';
    const c = RAR[ch.rar], sk = S().chars[res.cid];
    const info = ch.rar >= 0;
    if(!wasWo){ confetti(ch.rar >= 2 ? 70 : 24); if(ch.rar < 3) Snd.play('stinger', ch.rar); }
    particles.forEach(p => { if(p.type === 'star') p.life = 0; });
    if(!wasWo && $('#wotxt')) $('#wotxt').innerHTML = ''; $('#pkskip') && $('#pkskip').remove();
    const inv = S().packs.inv, again = inv[res.type] > 0 || (res.type === 'game' && S().packs.free.n > 0);
    const aw = ch.ab, abBox = res.isNew
      ? `<div class="abbox"><div class="aic">${ic(aw.icon, 32)}</div><div><b>${ch.rar >= 2 ? 'GAME-CHANGER: ' : 'ABILITY: '}${aw.name}</b><span>${sigText(ch, 0).slice(0, 118)}${sigText(ch, 0).length > 118 ? '…' : ''}</span></div></div>`
      : `<div class="dupebox"><b>DUPLICATE!</b> ${sk.copies} spare cop${sk.copies > 1 ? 'ies' : 'y'} stored.<br>Bonus: ${ic('gear'+(res.dupe.gear[0]+1), 18)}×${res.dupe.gear[1]} &nbsp; ${ic('snacks', 18)}${res.dupe.snacks}<br><span class="mut">${!sk.awk ? 'Spend 1 copy to Awaken at Rank 2.' : sk.sig < 5 ? `Next Signature level costs ${ECON.sigCopies[sk.sig]}.` : 'Signature maxed!'}</span></div>`;
    const card = `<div class="rcardbig r${ch.rar}" style="--gl:${c.c};background:#222"><div class="art rbg${ch.rar}">${ch.rar >= 2 ? '<div class="rays"></div>' : ''}<img src="${Art.char(res.cid, sk.skin)}"></div><div class="info"><span class="rchip rc${ch.rar}" style="margin-bottom:3px">${c.n.toUpperCase()}</span><b>${ch.name}</b><i>${ch.pos} · ${ch.title}</i></div>${res.isNew ? '<div class="newtag">NEW!</div>' : ''}${ch.rar >= 3 ? '<div class="shine"></div>' : ''}</div>`;
    const heroMode = wasWo;
    const panel = `<div class="reveal" style="${heroMode ? 'justify-content:flex-end;padding-bottom:calc(20px + var(--safe-b))' : ''}">${heroMode ? '' : card}${abBox}<div class="row" style="width:min(86%,330px)"><button class="btn lg grow" id="pkok">${res.isNew ? 'AWESOME!' : 'COLLECT'}</button>${again ? '<button class="btn blue" id="pkagain">Open<br>another</button>' : ''}</div><button class="btn sm gray" id="pkview">View ${ch.short}</button></div>`;
    if(heroMode) hud.insertAdjacentHTML('beforeend', panel); else hud.innerHTML = panel;
    $('#pkok').onclick = () => { Snd.play('tap'); finish(false); };
    if($('#pkagain')) $('#pkagain').onclick = () => { Snd.play('tap'); finish(true); };
    $('#pkview').onclick = () => { Snd.play('tap'); finish(false, res.cid); };
    if(res.isNew){ for(let i=0;i<3;i++) setTimeout(() => Snd.play('sparkle'), 500 + i*250); }
    if(ch.rar >= 3 && !wasWo) fountain(W*.1, TIERC[ch.rar][0], 6);
  }

  /* ---------- main loop ---------- */
  function frame(ts){
    raf = requestAnimationFrame(frame);
    let dt = Math.min(.05, (ts - last)/1000); last = ts; T += dt;
    if(phase === 'pop' && pt < .32 && ch.rar >= 3) dt *= .25;   // bullet time on the big ones
    pt += (phase === 'walkout' || phase === 'entrance') ? 0 : dt;
    shakeMag = Math.max(0, shakeMag - 60*dt - shakeMag*dt*3);
    wrap.style.transform = shakeMag > .3 ? `translate(${(Math.random()-.5)*shakeMag}px,${(Math.random()-.5)*shakeMag}px)` : '';
    squash = Math.max(0, squash - dt*3.2); tierFlash = Math.max(0, tierFlash - dt*2.2);
    g.setTransform(DPR,0,0,DPR,0,0); g.clearRect(0, 0, W, H);
    if(phase === 'walkout'){ frameWalkout(dt); return; }
    if(phase === 'entrance'){ drawEntrance(dt); return; }
    bg();
    const cx = W/2, cy = H*.43, L = Math.min(W*.34, H*.19);
    if(phase === 'intro'){
      const k = Math.min(1, pt/.9), y = lerp(-L, cy, ease.out(k)) - Math.abs(Math.sin(k*Math.PI*2.5))*(1-k)*60;
      drawBall(cx, y, L, tier, { rot:-.35 + (1-k)*4 });
      if(pt >= .9){ phase = 'tap'; pt = 0; $('#pkcap').style.opacity = 1; Snd.play('boom'); shake(10); }
    } else if(phase === 'tap'){
      const e = Math.min(1, taps/7), jx = Math.sin(T*60)*e*e*7, jy = Math.cos(T*53)*e*e*7;
      const sq = Math.sin(squash*Math.PI*2.2)*squash*.22;
      drawBall(cx + jx, cy + jy + Math.sin(T*2.2)*7, L*(1 + e*.05), tier, { sx:1 - sq, sy:1 + sq, white: tierFlash*.8 });
      if(Math.random() < .25 + e*.6) particles.push({ x:cx + (Math.random()-.5)*L*2, y:cy + L*.4, vx:(Math.random()-.5)*30, vy:-60 - Math.random()*80, g:0, life:1.2, max:1.2, size:2 + Math.random()*2, col:TIERC[tier][0], type:'spark' });
    } else if(phase === 'pop'){
      const k = Math.min(1, pt/.32);
      if(pt < .32 && ch.rar >= 3) drawBall(cx, cy, L*(1 + k*.5), tier, { white:k });
      if(pt > (ch.rar >= 3 ? .9 : .65)){
        if(ch.rar >= 3){ particles = particles.filter(p => p.type !== 'shard'); startWalkout(); }
        else if(ch.rar === 2){ phase = 'entrance'; pt = 0; Snd.play('stinger', 2); hud.innerHTML = `<div class="pk-top"><div class="lil" style="font-size:24px;color:${TIERC[2][0]};-webkit-text-stroke:4px #000;paint-order:stroke fill;letter-spacing:3px">EPIC PULL!</div></div>`; }
        else { showCard(); }
      }
    } else if(phase === 'card'){
      if(wo && wo.revealed){ drawHeroScene(dt); return; }
      /* subtle background under card */
      if(Math.random() < .1) confetti(1);
    }
    updParticles(dt);
  }
  return { run };
})();
