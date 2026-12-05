/* ===== HAIL MARY HEIGHTS — procedural SVG art ===== */
const Art = (() => {
const O = '#2a1a33';
/* ---- colour helpers ---- */
const h2r = h => { h = h.replace('#',''); return [parseInt(h.slice(0,2),16), parseInt(h.slice(2,4),16), parseInt(h.slice(4,6),16)]; };
const r2h = (r,g,b) => '#' + [r,g,b].map(v => Math.round(clamp(v,0,255)).toString(16).padStart(2,'0')).join('');
function r2hsl(r,g,b){ r/=255; g/=255; b/=255; const mx=Math.max(r,g,b), mn=Math.min(r,g,b); let h=0,s=0,l=(mx+mn)/2;
  if(mx!==mn){ const d=mx-mn; s=l>.5?d/(2-mx-mn):d/(mx+mn); h = mx===r?(g-b)/d+(g<b?6:0): mx===g?(b-r)/d+2:(r-g)/d+4; h*=60; } return [h,s,l]; }
function hsl2r(h,s,l){ h=((h%360)+360)%360/360; if(s===0){ const v=l*255; return [v,v,v]; }
  const q=l<.5?l*(1+s):l+s-l*s, p=2*l-q; const f=t=>{ if(t<0)t+=1; if(t>1)t-=1; return t<1/6?p+(q-p)*6*t:t<.5?q:t<2/3?p+(q-p)*(2/3-t)*6:p; };
  return [f(h+1/3)*255, f(h)*255, f(h-1/3)*255]; }
const shade = (hex, d) => { const [h,s,l] = r2hsl(...h2r(hex)); return r2h(...hsl2r(h, s, clamp(l+d,0,1))); };
const mix = (a,b,t) => { const A=h2r(a), B=h2r(b); return r2h(lerp(A[0],B[0],t), lerp(A[1],B[1],t), lerp(A[2],B[2],t)); };

/* skin (palette-shift) transform */
function skinize(svg, id){
  if(!id || id==='default') return svg;
  return svg.replace(/#[0-9a-fA-F]{6}/g, m => {
    const [h,s,l] = r2hsl(...h2r(m));
    if(m.toLowerCase()===O || l<.13 || l>.95) return id==='gold' && l>.95 ? '#fff6c8' : m;
    if(id==='gold') return r2h(...hsl2r(44 + (l-.5)*14, .78, clamp(.32 + l*.5, .3, .82)));
    if(id==='neon') return r2h(...hsl2r(h+160, clamp(s*1.1+.35,0,1), clamp(l*.9+.07,0,.9)));
    if(id==='sepia') return r2h(...hsl2r(32, .26 + s*.12, clamp(l*.9+.05, .1, .95)));
    return m;
  });
}

/* ---- tiny SVG builders ---- */
const ell = (cx,cy,rx,ry,f,sw=5,rot=0) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" ${sw?`stroke="${O}" stroke-width="${sw}"`:''}${rot?` transform="rotate(${rot} ${cx} ${cy})"`:''}/>`;
const rct = (x,y,w,h,r,f,sw=5) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${sw?`stroke="${O}" stroke-width="${sw}"`:''}/>`;
const pth = (d,f,sw=5,x='') => `<path d="${d}" fill="${f}" ${sw?`stroke="${O}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"`:''} ${x}/>`;
const ln  = (d,c=O,sw=4) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
const poly = (pts,f,sw=5) => pth('M'+pts.map(p=>p.join(',')).join('L')+'Z', f, sw);
const hl = (cx,cy,rx,ry,o=.28,rot=0) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="rgba(255,255,255,${o})"${rot?` transform="rotate(${rot} ${cx} ${cy})"`:''}/>`;
const circ = (cx,cy,r,f,sw=5) => ell(cx,cy,r,r,f,sw);
const star = (cx,cy,R,r,f,sw=0,n=5) => { let d=''; for(let i=0;i<n*2;i++){ const a=-Math.PI/2+i*Math.PI/n, rr=i%2?r:R; d+=(i?'L':'M')+(cx+Math.cos(a)*rr).toFixed(1)+','+(cy+Math.sin(a)*rr).toFixed(1); } return pth(d+'Z',f,sw); };
const grad = (id,c1,c2,type='lin') => type==='lin'
  ? `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`
  : `<radialGradient id="${id}" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient>`;

/* ================= PEOPLE ================= */
function person(o){
  const cx = 100, sk = o.skin, bw = o.bw ?? 38, ty = o.ty ?? 140, th = o.th ?? 84, hy = o.hy ?? 94, hrx = o.hrx ?? 52, hry = o.hry ?? 47;
  const armW = o.armW ?? 17, legW = o.legW ?? 24, legH = o.legH ?? 44, id = 'sk' + Math.floor(Math.random()*1e6);
  const shirt = o.shirt, pants = o.pants || '#334', shoes = o.shoes || '#3a2a2a';
  let s = `<defs>${grad(id, shade(sk,.14), shade(sk,-.1), 'rad')}${grad(id+'b', shade(shirt,.12), shade(shirt,-.12))}</defs>`;
  s += `<ellipse cx="100" cy="${ty+th+legH+8}" rx="${bw+30}" ry="9" fill="rgba(0,0,0,.2)"/>`;
  s += o.back || '';
  /* legs */
  const ly = ty + th - 8, lx = bw * .48;
  for(const sx of [-1,1]){
    const x = cx + sx*lx - legW/2;
    if(o.shorts){
      s += rct(x, ly, legW, legH, 9, sk, 5);
      s += rct(x-1, ly+legH-14, legW+2, 12, 4, '#fff', 3) + rct(x-1, ly+legH-10, legW+2, 3, 0, o.shirt2||'#e33', 0);
      s += rct(x-3, ly-2, legW+6, 26, 9, pants, 5);
    } else s += rct(x, ly, legW, legH, 9, pants, 5);
    s += ell(x+legW/2+sx*3, ly+legH+3, legW/2+7, 10, shoes, 5) + hl(x+legW/2+sx*3-3, ly+legH-1, 7, 3, .3);
  }
  /* arms behind torso for L/R poses */
  const arm = (x1,y1,x2,y2,col) => ln(`M${x1},${y1} L${x2},${y2}`, O, armW+9) + ln(`M${x1},${y1} L${x2},${y2}`, col, armW) + circ(x2,y2,o.hand??12,sk,5);
  const sl = o.bareArms ? sk : (o.sleeve || shirt);
  const aL = o.armL || [cx-bw-8, ty+th-8], aR = o.armR || [cx+bw+8, ty+th-8];
  if(!o.armsFront) s += arm(cx-bw+6, ty+16, aL[0], aL[1], sl) + arm(cx+bw-6, ty+16, aR[0], aR[1], sl);
  /* torso */
  const T = `M${cx-bw+6},${ty} H${cx+bw-6} Q${cx+bw+5},${ty} ${cx+bw+3},${ty+22} L${cx+bw-3},${ty+th-10} Q${cx+bw-5},${ty+th} ${cx+bw-18},${ty+th} H${cx-bw+18} Q${cx-bw+5},${ty+th} ${cx-bw+3},${ty+th-10} L${cx-bw-3},${ty+22} Q${cx-bw-5},${ty} ${cx-bw+6},${ty}Z`;
  s += pth(T, `url(#${id}b)`, 5);
  s += o.torso || '';
  if(o.armsFront) s += arm(cx-bw+6, ty+16, aL[0], aL[1], sl) + arm(cx+bw-6, ty+16, aR[0], aR[1], sl);
  s += o.armExtras || '';
  /* head */
  const hdY = hy;
  if(o.headShape === 'square') s += rct(cx-hrx, hdY-hry, hrx*2, hry*2, hry*.62, `url(#${id})`, 5);
  else s += ell(cx, hdY, hrx, hry, `url(#${id})`, 5);
  s += ell(cx-hrx+3, hdY+4, 9, 12, sk, 5) + ell(cx+hrx-3, hdY+4, 9, 12, sk, 5);   // ears
  s += o.hairBack || '';
  s += hl(cx-hrx*.45, hdY-hry*.5, hrx*.28, hry*.18, .3, -25);
  if(o.cheeks !== false) s += ell(cx-hrx*.55, hdY+hry*.32, 11, 7, 'rgba(255,90,110,.28)', 0) + ell(cx+hrx*.55, hdY+hry*.32, 11, 7, 'rgba(255,90,110,.28)', 0);
  /* eyes */
  const e = o.eyes || {}, ex = e.dx ?? 21, ey = hdY + (e.dy ?? -4), et = e.type || 'normal', ew = e.w ?? 13, eh = e.h ?? 15;
  for(const sx of [-1,1]){
    const X = cx + sx*ex, px = X + (e.lx ?? 0) * (sx===1?1:1), py = ey + (e.ly ?? 1);
    if(et === 'narrow'){ s += ell(X, ey+3, ew, eh*.5, '#fff', 4) + circ(px, ey+3, 5, o.eyeCol||'#2b2230', 0); continue; }
    s += ell(X, ey, ew, eh, '#fff', 4);
    if(et === 'crazy'){ s += circ(px, py, 3.6, '#111', 0) + ln(`M${X-ew+3},${ey-4} L${X-4},${ey}`, '#e44', 1.5) + ln(`M${X+ew-3},${ey+4} L${X+4},${ey}`, '#e44', 1.5); }
    else if(et === 'star'){ s += star(px, py, 7, 3, '#ff4fa3', 0) ; }
    else s += circ(px, py, e.p ?? 6.4, o.eyeCol||'#2b2230', 0) + circ(px-2, py-2.5, 2.3, '#fff', 0);
    if(et === 'sleepy' || et === 'grump') s += `<path d="M${X-ew-2},${ey-eh-1} H${X+ew+2} V${ey-1} H${X-ew-2}Z" fill="${shade(sk,-.04)}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>`;
    if(et === 'worry') s += ell(X, ey-eh*.1, ew*.9, 2, 'rgba(255,255,255,.0)', 0);
  }
  /* brows */
  const b = o.brow || 'flat', by = ey - (e.h ?? 15) - 8, bc = o.browCol || '#3a2a22', bt = o.browT ?? 6;
  const brow = {
    flat:  [`M${cx-ex-12},${by} L${cx-ex+12},${by-1}`, `M${cx+ex-12},${by-1} L${cx+ex+12},${by}`],
    angry: [`M${cx-ex-13},${by-5} L${cx-ex+13},${by+5}`, `M${cx+ex-13},${by+5} L${cx+ex+13},${by-5}`],
    worry: [`M${cx-ex-13},${by+5} L${cx-ex+13},${by-4}`, `M${cx+ex-13},${by-4} L${cx+ex+13},${by+5}`],
    up:    [`M${cx-ex-12},${by+2} Q${cx-ex},${by-8} ${cx-ex+12},${by+2}`, `M${cx+ex-12},${by+2} Q${cx+ex},${by-8} ${cx+ex+12},${by+2}`],
    wild:  [`M${cx-ex-14},${by+4} Q${cx-ex-2},${by-12} ${cx-ex+13},${by-2}`, `M${cx+ex-13},${by-2} Q${cx+ex+2},${by-12} ${cx+ex+14},${by+4}`],
    smug:  [`M${cx-ex-12},${by+1} L${cx-ex+12},${by+1}`, `M${cx+ex-12},${by-6} Q${cx+ex},${by-10} ${cx+ex+12},${by-2}`],
    none:  []
  }[b];
  for(const d of brow) s += ln(d, bc, bt);
  /* nose */
  s += o.nose ?? ell(cx, hdY+10, 7, 6, shade(sk,-.07), 4);
  /* mouth */
  const my = hdY + (o.mouthY ?? 27), m = o.mouth || 'smile', mc = '#7a1c2e';
  s += ({
    smile: ln(`M${cx-15},${my-2} Q${cx},${my+14} ${cx+15},${my-2}`, O, 4.5),
    grin:  pth(`M${cx-24},${my-6} Q${cx},${my+30} ${cx+24},${my-6} Z`, mc, 4.5) + `<path d="M${cx-21},${my-3} Q${cx},${my+3} ${cx+21},${my-3} L${cx+19},${my+4} Q${cx},${my+9} ${cx-19},${my+4}Z" fill="#fff"/>`,
    teeth: pth(`M${cx-28},${my-8} Q${cx},${my+26} ${cx+28},${my-8} Z`, '#fff', 4.5) + ln(`M${cx-18},${my-4} V${my+8} M${cx-9},${my-1} V${my+14} M${cx},${my} V${my+16} M${cx+9},${my-1} V${my+14} M${cx+18},${my-4} V${my+8}`, O, 2) + ln(`M${cx-28},${my+3} Q${cx},${my+16} ${cx+28},${my+3}`, O, 2),
    o:     ell(cx, my+4, 7, 9, mc, 4.5),
    smirk: ln(`M${cx-14},${my+2} Q${cx+2},${my+10} ${cx+17},${my-5}`, O, 4.5),
    shout: pth(`M${cx-24},${my-8} Q${cx},${my-14} ${cx+24},${my-8} Q${cx+22},${my+28} ${cx},${my+30} Q${cx-22},${my+28} ${cx-24},${my-8}Z`, mc, 4.5) + ell(cx, my+20, 12, 7, '#ff7a90', 0) + `<path d="M${cx-20},${my-6} Q${cx},${my-10} ${cx+20},${my-6} L${cx+18},${my+3} Q${cx},${my} ${cx-18},${my+3}Z" fill="#fff"/>`,
    flat:  ln(`M${cx-12},${my+3} L${cx+12},${my+3}`, O, 4.5),
    frown: ln(`M${cx-14},${my+8} Q${cx},${my-4} ${cx+14},${my+8}`, O, 4.5),
    wavy:  ln(`M${cx-16},${my+3} q4,-6 8,0 t8,0 t8,0 t8,0`, O, 4),
    open:  pth(`M${cx-15},${my-3} Q${cx},${my+26} ${cx+15},${my-3} Z`, mc, 4.5) + ell(cx, my+12, 8, 4, '#ff7a90', 0),
  })[m];
  s += o.face || '';
  s += o.glasses || '';
  s += o.hairFront || '';
  s += o.hat || '';
  s += o.front || '';
  return s;
}

/* ---- per-character costume definitions ---- */
const BX = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="`;
const wrapC = (inner, vb='0 -16 200 306') => `${BX}${vb}">${inner}</svg>`;
const CHAR_ART = {
  biff: () => person({ skin:'#e9b27c', bw:54, th:88, armW:27, hand:14, hrx:46, hry:44, hy:90, headShape:'square', bareArms:true, armsFront:false,
    shirt:'#ffffff', shirt2:'#e8403a', pants:'#2a6fd8', shorts:true, shoes:'#e8403a',
    armL:[cx0(34), 214], armR:[cx0(166), 196], eyes:{type:'normal', dx:20}, brow:'angry', browT:7, mouth:'grin', mouthY:25,
    torso: pth('M62,141 H138 L142,160 Q100,175 58,160Z','#e8403a',0,'opacity=".9"') + ln('M100,152 V224', '#e4e4ee', 3) + ln('M74,170 Q86,184 100,176 Q114,184 126,170', shade('#e9b27c',-.18), 4),
    armExtras: ell(40,184,4,4,'#222',0)+ell(52,184,4,4,'#222',0)+ln('M40,194 Q46,200 52,194','#7a1c2e',3) + `<g transform="rotate(-8 160 192)">${rct(150,176,6,34,3,'#444',3)}${rct(136,168,34,12,4,'#777',3)}${rct(136,206,34,12,4,'#777',3)}</g>`,
    hairFront: pth('M58,66 Q56,34 100,32 Q144,34 142,66 L138,62 Q100,48 62,62Z','#ffd23a',5) + rct(54,60,92,12,5,'#e8403a',4) + hl(86,42,14,5,.4,-12)
      + `<g transform="translate(0,-5)">${ell(80,34,13,8,'#1a1a22',3)}${ell(120,34,13,8,'#1a1a22',3)}${ln('M93,34 H107','#1a1a22',4)}${hl(76,31,5,2,.6)}${hl(116,31,5,2,.6)}</g>`,
    face: ln('M44,70 Q40,92 46,108','#d89a60',0) }),

  dottie: () => person({ skin:'#f6d6b8', bw:34, th:78, ty:146, hy:100, hrx:49, hry:45, legH:38, armW:16,
    shirt:'#b49bff', pants:'#ff9ec7', shoes:'#fff', armL:[58,218], armR:[142,196],
    eyes:{type:'normal', dx:19, h:13, w:12}, brow:'up', browCol:'#b8b8c8', browT:4, mouth:'smile', mouthY:25,
    torso: ln('M86,150 Q100,176 114,150','#9a7be8',4) + [88,94,100,106,112].map((x,i)=>circ(x,160+Math.abs(i-2)*3.5,3.4,'#fff',2)).join('') + rct(70,200,60,6,3,'#8a68e0',0),
    armExtras: ell(142,194,10,10,'#f6d6b8',5)+`<g transform="rotate(20 150 188)">${rct(147,170,6,24,3,'#fff',3)}${circ(150,168,10,'#ff4a6e',3)}${ln('M143,168 L157,168','#fff',3)}${ln('M150,161 V175','#fff',3)}</g>`,
    face: `<g>${ell(78,102,17,16,'rgba(255,255,255,.4)',4)}${ell(122,102,17,16,'rgba(255,255,255,.4)',4)}${ln('M95,102 H105','#2a1a33',3.5)}${ln('M61,100 Q50,100 45,108','#2a1a33',3)}</g>`,
    hairFront: [[60,64,22],[78,50,22],[100,46,24],[122,50,22],[140,64,22],[54,86,15],[146,86,15]].map(([x,y,r])=>circ(x,y,r,'#f4f1ff',4)).join('') + ell(100,44,16,8,'#ffb4e1',0),
    hat:'', front: rct(64,222,72,0,0,'none',0) + ell(76,262,16,9,'#fff',4)+rct(122,256,26,10,5,'#2e8b4a',4)+ln('M128,260 H144','#fff',2) }),

  gus: () => person({ skin:'#c98b5e', bw:31, th:96, ty:136, hy:90, hrx:48, hry:50, legH:44, legW:21, armW:15,
    shirt:'#3b78b8', pants:'#2f5f98', shoes:'#2a2a2a', armL:[56,214], armR:[150,150],
    eyes:{type:'sleepy', dx:20, h:14}, brow:'flat', browT:6, browCol:'#444', mouth:'frown', mouthY:34, nose: ell(100,104,9,8,'#b3724a',4),
    torso: rct(86,168,28,18,4,'#ffd23a',3)+rct(70,206,60,8,3,'#2a4f80',0)+rct(104,148,10,14,3,'#e8e8e8',3)+circ(80,196,5,'#d8d8d8',3)+circ(124,196,5,'#d8d8d8',3),
    face: ln('M72,106 Q80,112 88,106','#8a5a38',3)+ln('M112,106 Q120,112 128,106','#8a5a38',3) + pth('M70,118 Q84,108 100,114 Q116,108 130,118 Q122,134 100,126 Q78,134 70,118Z','#8f8f98',4),
    hairFront: pth('M52,86 Q48,64 60,56 Q54,74 58,92Z','#a8a8b4',4)+pth('M148,86 Q152,64 140,56 Q146,74 142,92Z','#a8a8b4',4)+hl(100,52,20,6,.4),
    armExtras: `<g>${ln('M150,150 L150,252','#a66f3a',7)}${pth('M130,246 H170 L176,270 H124Z','#d6d6de',4)}${ln('M134,258 H166','#9aa',2)}</g>`,
    front: ''  }),

  gerald: () => person({ skin:'#fbcdb6', bw:62, th:98, ty:132, hy:88, hrx:47, hry:43, legH:40, legW:30, armW:30, hand:16, cheeks:true,
    shirt:'#c7b2ff', pants:'#5a4a8a', shoes:'#fff', armL:[24,206], armR:[176,184],
    eyes:{type:'normal', dx:18, h:13, w:12}, brow:'worry', mouth:'o', mouthY:26, browT:5,
    torso: pth('M62,150 H138 L142,225 Q100,232 58,225Z','#ffffff',4) + rct(76,148,48,10,4,'#fff',3)+ln('M100,150 V178','#d6d6e6',3)+ell(100,196,18,10,'#f1e8d8',3)+ln('M70,226 Q100,236 130,226','#d6d6e6',3),
    armExtras: circ(24,206,17,'#e8403a',5)+ln('M14,200 H34','#fff',3)+`<g>${rct(150,178,52,10,5,'#c98a4b',4)}${ell(166,172,12,9,'#e8b96a',3)}${ell(188,172,12,9,'#e8b96a',3)}${circ(176,184,0,'#fff',0)}</g>`+circ(176,184,17,'#e8403a',5),
    face: ell(100,108,15,8,'rgba(255,255,255,0)',0),
    hat: `${circ(78,40,16,'#fff',4)}${circ(100,30,19,'#fff',4)}${circ(122,40,16,'#fff',4)}${rct(74,42,52,16,5,'#fff',4)}${ln('M84,50 V54 M100,50 V54 M116,50 V54','#d6d6e6',2)}` }),

  terry: () => person({ skin:'#e9c29b', bw:33, th:88, ty:138, hy:96, hrx:50, hry:48, legH:44, legW:21, armW:15,
    shirt:'#8c5a3a', shirt2:'#fff', pants:'#4a4a6a', shoes:'#2a2a2a', armL:[44,206], armR:[156,194],
    eyes:{type:'crazy', dx:21, w:15, h:18}, brow:'wild', browT:6, mouth:'shout', mouthY:24, eyeCol:'#111',
    torso: pth('M70,140 L100,158 L130,140 L134,226 L66,226Z','#e9e4d8',4)+ln('M100,158 V226','#3a2a22',4)+ rct(88,174,24,6,3,'#e8403a',0)+ln('M80,196 H120','#b33',3)
      + pth('M62,142 L100,200 L70,226 L58,150Z','#7a4a2c',4)+pth('M138,142 L100,200 L130,226 L142,150Z','#7a4a2c',4),
    armExtras: `<path d="M44,206 Q100,262 156,194" fill="none" stroke="#e8302a" stroke-width="4" stroke-dasharray="1 0"/>` + `<path d="M44,206 Q88,170 156,194" fill="none" stroke="#e8302a" stroke-width="3"/>` + pth('M64,128 Q100,150 136,128 L132,150 Q100,166 68,150Z','#1a1a22',4)+circ(64,140,10,'#444',4)+circ(136,140,10,'#444',4),
    face: [0,1,2,3,4,5,6,7].map(i=>circ(78+i*6,122+(i%2)*3,1.1,'#7a5a3a',0)).join(''),
    hat: pth('M62,56 Q100,70 138,56 L110,2 L100,-8 L90,2Z','#e2e9f2',5) + ln('M70,52 L98,10 M130,52 L108,14 M86,56 L102,22 M116,58 L104,26','#a8b2c4',2.5) + ln('M82,44 L92,50 L100,38 L108,48 L120,40','#fff',2.5) + hl(88,24,6,18,.6,12)+ ell(100,62,40,6,'rgba(255,255,255,.0)',0)}),

  pete: () => person({ skin:'#c78a5c', bw:31, th:84, ty:140, hy:94, hrx:48, hry:46, legH:44, legW:21, armW:15, shorts:false,
    shirt:'#e5392e', shirt2:'#fff', pants:'#c8b080', shoes:'#fff', armL:[52,214], armR:[150,164],
    eyes:{type:'normal', dx:20, h:15, p:5.5}, brow:'up', browT:5, mouth:'grin', mouthY:25, nose: ell(100,108,6,5,'#b3724a',4),
    torso: poly([[88,142],[112,142],[106,158],[94,158]],'#fff',3) + `<g>${pth('M86,176 L114,176 L100,206Z','#ffd23a',3)}${circ(97,184,3,'#d11',0)}${circ(104,190,3,'#d11',0)}</g>` + ln('M62,150 H138','#c02820',3),
    face: pth('M86,118 Q100,112 114,118 Q108,122 100,120 Q92,122 86,118Z','#3a2a22',3) + circ(138,66,4,'#8fd8ff',0)+pth('M138,60 Q144,70 138,74 Q132,70 138,60Z','#8fd8ff',2),
    hairFront: pth('M56,74 Q52,38 100,34 Q148,38 144,74 Q124,56 100,58 Q76,56 56,74Z','#e5392e',5) + rct(46,66,60,9,4,'#e5392e',4)+ circ(100,48,9,'#fff',3)+ln('M96,48 H104 M100,44 V52','#e5392e',2.5)+hl(82,44,12,4,.35,-10),
    armExtras: `<g>${rct(140,108,50,16,3,'#e6c48a',4)}${rct(140,124,50,16,3,'#d9b273',4)}${rct(140,140,50,16,3,'#e6c48a',4)}${ln('M146,116 L184,116','#e5392e',2)}${circ(150,130,3,'#e5392e',0)}</g>` }),

  dale: () => person({ skin:'#f1b88e', bw:52, th:86, ty:136, hy:92, hrx:50, hry:46, legH:42, legW:26, armW:21, hand:12,
    shirt:'#cfae70', pants:'#6e5230', shoes:'#2a1a12', armL:[40,212], armR:[158,200],
    eyes:{type:'normal', dx:22, h:12, w:13}, brow:'flat', browT:5, mouth:'flat', mouthY:30, browCol:'#6a4a2a', cheeks:true,
    torso: star(78,172,14,6,'#ffd23a',3) + rct(60,206,80,10,4,'#4a2e18',3)+rct(92,204,16,14,3,'#ffd23a',3) + ln('M100,142 V204','#a9894e',3) + rct(110,166,14,22,3,'#a9894e',3),
    glasses: `${ell(78,90,18,12,'#ffcc33',4)}${ell(122,90,18,12,'#ffcc33',4)}${ell(78,90,13,8,'#1a2230',0)}${ell(122,90,13,8,'#1a2230',0)}${ln('M96,88 H104','#ffcc33',4)}${hl(72,86,7,3,.5,-20)}${hl(116,86,7,3,.5,-20)}`,
    face: pth('M70,112 Q84,102 100,110 Q116,102 130,112 Q122,126 100,118 Q78,126 70,112Z','#6a4a2a',4),
    hat: pth('M44,70 Q100,52 156,70 Q160,78 150,78 Q100,66 50,78 Q40,78 44,70Z','#8a5a2a',5) + pth('M62,70 Q64,34 100,32 Q136,34 138,70 Q100,60 62,70Z','#9a6a34',5) + rct(64,60,72,9,3,'#5a3a1a',3) + star(100,48,8,3.5,'#ffd23a',2),
    front: `<g>${ell(160,254,20,13,'#fff',4)}${ell(176,262,14,10,'#fff',4)}${pth('M138,250 Q136,230 152,230 Q162,236 160,252Z','#fff',4)}${ell(150,232,10,14,'#b8743a',4,-15)}${circ(168,246,3,'#111',0)}${circ(158,242,2.6,'#111',0)}${ell(180,264,4,3,'#2a1a33',0)}${ln('M148,240 Q154,246 160,242','#2a1a33',2)}</g>` }),

  twins: () => {
    const girl = (skirt, bow, pom, flip) => person({ skin:'#f8d3b2', bw:28, th:70, ty:152, hy:106, hrx:44, hry:41, legH:36, legW:18, armW:13, hand:10,
      shirt:skirt, pants:'#fff', shoes:'#fff', armL:[flip?44:36,126], armR:[flip?164:156,flip?118:126],
      eyes:{type:'star', dx:17, h:14, w:11}, brow:'up', browT:4, browCol:'#c88a20', mouth:'grin', mouthY:23, nose:'',
      torso: rct(76,206,48,14,5,bow,3)+ln('M86,156 L100,172 L114,156',bow,4)+star(100,190,10,4,'#fff',2),
      armExtras: circ(flip?44:36,126,20,pom,4)+[0,1,2,3,4,5].map(i=>ln(`M${(flip?44:36)},126 L${(flip?44:36)+Math.cos(i)*24},${126+Math.sin(i)*24}`,shade(pom,.2),3)).join('')+circ(flip?164:156,flip?118:126,20,pom,4),
      hairBack: pth('M52,96 Q46,150 66,170 Q56,130 62,102Z','#ffcf4a',4)+pth('M148,96 Q154,150 134,170 Q144,130 138,102Z','#ffcf4a',4),
      hairFront: pth('M56,100 Q50,52 100,50 Q150,52 144,100 Q130,78 100,84 Q70,78 56,100Z','#ffcf4a',5)+hl(84,60,14,5,.45,-10)+`<g>${poly([[134,58],[158,46],[158,70]],bow,4)}${poly([[134,58],[110,46],[110,70]],bow,4)}${circ(134,58,6,shade(bow,.2),3)}</g>`,
    });
    return wrapC(`<g transform="translate(-34,14) scale(.9)">${girl('#ff7eb3','#ff4f93','#ffb0d0',false)}</g><g transform="translate(70,14) scale(.9)">${girl('#4fd6c8','#18b0a4','#a8f0e8',true)}</g>`, '-34 0 272 290');
  },

  timmy: () => person({ skin:'#f4cba3', bw:27, th:66, ty:162, hy:108, hrx:54, hry:50, legH:34, legW:18, armW:13, hand:10, shorts:false,
    shirt:'#fff', pants:'#6a6e88', shoes:'#2a2a2a', armL:[60,230], armR:[144,206],
    eyes:{type:'normal', dx:23, h:13, w:12, p:5.5}, brow:'smug', browT:5, browCol:'#5a3a22', mouth:'smirk', mouthY:28, cheeks:true,
    torso: poly([[94,164],[106,164],[110,176],[90,176]],'#c0201e',3)+pth('M92,176 L108,176 L112,224 L100,232 L88,224Z','#d92b2b',3),
    glasses: `${circ(77,104,17,'rgba(190,230,255,.35)',4)}${circ(123,104,17,'rgba(190,230,255,.35)',4)}${ln('M94,104 H106','#2a1a33',4)}${hl(70,97,5,2.5,.7,-20)}`,
    hairFront: pth('M50,100 Q44,50 98,52 Q152,50 150,100 Q146,78 120,70 Q88,64 70,74 Q54,80 50,100Z','#6a4226',5)+hl(78,60,16,5,.3,-8) + ln('M104,54 Q98,64 90,68','#4a2a14',3),
    armExtras: `<g>${rct(138,186,34,44,4,'#c98a4b',4)}${rct(145,182,20,8,3,'#aaa',3)}${rct(144,196,22,3,1,'#fff',0)}${rct(144,204,18,3,1,'#fff',0)}${rct(144,212,20,3,1,'#fff',0)}${ln('M148,222 L154,216 L160,220 L166,212','#e8403a',2)}</g>`,
    front: pth('M66,254 Q70,248 80,252 L80,262 Q70,264 66,262Z','#fff',3)+`<g>${rct(30,218,20,26,4,'#ffe14a',4)}${ell(40,218,10,4,'#fff6a0',3)}${rct(34,232,12,3,1,'#fff',0)}</g>` }),

  wanda: () => person({ skin:'#8f5e3e', bw:38, th:90, ty:138, hy:92, hrx:49, hry:46, legH:42, legW:23, armW:17, cheeks:false,
    shirt:'#2a3f6a', pants:'#232c4a', shoes:'#1a1a22', armL:[48,214], armR:[158,102], armsFront:false,
    eyes:{type:'narrow', dx:20, h:15, w:13}, brow:'angry', browT:7, browCol:'#1a1210', mouth:'flat', mouthY:30, nose: ell(100,106,7,6,'#7a4a2e',4),
    torso: pth('M62,142 H92 L84,224 H64Z','#ffa51f',4)+pth('M138,142 H108 L116,224 H136Z','#ffa51f',4)+rct(66,176,22,8,2,'#e8eef6',2)+rct(112,176,22,8,2,'#e8eef6',2)+rct(64,200,22,8,2,'#e8eef6',2)+rct(114,200,22,8,2,'#e8eef6',2),
    armExtras: `<g>${rct(154,106,8,150,3,'#bbb',3)}${poly([[130,62],[158,52],[186,62],[196,90],[186,118],[158,128],[130,118],[120,90]].map(p=>[p[0]+0,p[1]+0]),'#d6232a',5)}${poly([[136,68],[158,60],[180,68],[188,90],[180,112],[158,120],[136,112],[128,90]],'none',0)}<text x="158" y="99" text-anchor="middle" font-family="Arial Black,Impact,sans-serif" font-size="22" font-weight="900" fill="#fff">STOP</text></g>`,
    face: ln('M100,128 L100,142','#ccd',3)+circ(100,142,6,'#e8e8f0',3)+rct(84,122,32,10,5,'#cfcfd8',3),
    hairBack: circ(100,38,15,'#1a1210',4),
    hat: pth('M52,66 Q54,34 100,32 Q146,34 148,66 Q100,56 52,66Z','#25346a',5)+pth('M46,68 Q100,56 154,68 Q150,80 100,74 Q50,80 46,68Z','#14204a',5)+star(100,50,8,3.5,'#ffd23a',2)+hl(80,42,14,4,.3,-10) }),

  doc: () => person({ skin:'#f1ceae', bw:32, th:92, ty:136, hy:92, hrx:50, hry:48, legH:46, legW:22, armW:15,
    shirt:'#7c4a2a', pants:'#5a4e6a', shoes:'#2a1a12', armL:[52,198], armR:[148,196],
    eyes:{type:'normal', dx:21, h:15, w:12}, brow:'wild', browT:6, browCol:'#d8d8e8', mouth:'open', mouthY:27, nose: ell(100,108,8,7,'#e0b090',4),
    torso: pth('M84,142 L100,170 L116,142 L120,230 H80Z','#f8f0dc',4)+poly([[92,148],[100,158],[108,148],[100,142]],'#d11f2e',3)+ln('M100,170 V226','#c8b890',3)+ circ(80,198,3.2,'#ffd23a',0)+circ(120,198,3.2,'#ffd23a',0)+`<path d="M82,196 Q100,222 120,198" fill="none" stroke="#ffd23a" stroke-width="3"/>`+circ(100,214,10,'#ffd23a',3)+circ(100,214,6,'#fff',0)+ln('M100,214 V210 M100,214 L104,216','#2a1a33',1.8),
    armExtras: `<g>${circ(148,196,0,'#fff',0)}${circ(168,198,20,'#ffd23a',4)}${circ(168,198,15,'#fff8dc',3)}${ln('M168,198 V186 M168,198 L177,203','#2a1a33',3)}${circ(168,198,2.5,'#2a1a33',0)}${ln('M168,178 V172','#ffd23a',5)}</g>`,
    glasses: `${circ(120,88,22,'rgba(200,235,255,.4)',5)}${circ(120,88,22,'none',0)}${ln('M98,88 H92','#a8793a',4)}${ln('M142,86 Q156,84 152,70','#a8793a',4)}${ln('M60,86 Q50,90 48,100','#6a4a2a',4)}${hl(112,80,7,3,.7,-25)}` + circ(80,88,0,'#fff',0),
    hairBack: pth('M52,96 Q36,70 50,56 Q40,40 62,40 Q70,24 96,34 Q112,18 130,34 Q156,28 152,52 Q166,66 150,92Z','#f4f4fb',5),
    hairFront: pth('M58,76 Q70,50 100,52 Q130,50 144,78 Q120,64 100,68 Q80,64 58,76Z','#f4f4fb',5)+hl(86,52,16,5,.5,-10) }),

  mayor: () => person({ skin:'#f1c196', bw:36, th:92, ty:136, hy:90, hrx:49, hry:46, legH:46, legW:22, armW:17,
    shirt:'#27406e', pants:'#1f3358', shoes:'#111', armL:[46,206], armR:[152,112], hand:13,
    eyes:{type:'normal', dx:20, h:11, w:12, p:5}, brow:'up', browT:5, browCol:'#2a2018', mouth:'teeth', mouthY:25, nose: ell(100,106,7,6,'#e0a278',4),
    torso: poly([[84,140],[100,172],[116,140]],'#fff',3)+poly([[96,150],[104,150],[108,200],[100,210],[92,200]],'#d32f2f',3)+rct(64,178,16,5,2,'#fff',0)+star(76,170,6,2.6,'#ffd23a',1.5)
      + pth('M64,142 Q100,184 136,142 L134,152 Q100,196 66,152Z','#ffd23a',3)+circ(100,188,8,'#ffd23a',3)+`<text x="100" y="192" text-anchor="middle" font-family="Arial Black,sans-serif" font-size="9" fill="#a8610a">M</text>`,
    armExtras: `<g>${ell(152,108,0,0,'#fff',0)}${ln('M152,112 L160,86','#f1c196',0)}</g>`,
    face: `<g>${star(120,128,6,2,'#fff',0)}${star(76,124,4,1.6,'#fff',0)}</g>`,
    hairFront: pth('M54,86 Q40,50 82,40 Q130,30 150,60 Q158,72 148,86 Q144,62 118,60 Q92,56 70,70 Q60,76 54,86Z','#2a2018',5)+pth('M54,86 Q52,70 62,66 Q60,78 62,92Z','#c8c8d6',4)+pth('M146,86 Q148,70 138,66 Q140,78 138,92Z','#c8c8d6',4)+hl(98,46,22,5,.3,-8),
    front: `<g>${rct(60,238,0,0,0,'#fff',0)}</g>` }),
};
function cx0(x){ return x; }

const HEAD_VB = { default:'38 22 124 132', twins:'-34 24 260 150', terry:'44 -12 112 160', gerald:'42 8 116 140', doc:'34 14 132 140', wanda:'40 24 120 132', biff:'44 22 112 132', dale:'36 24 128 130' };
const _cache = new Map();
function blobUrl(svg){ const u = URL.createObjectURL(new Blob([svg], { type:'image/svg+xml' })); return u; }
function cached(key, fn){ if(!_cache.has(key)) _cache.set(key, fn()); return _cache.get(key); }

/* ================= BUILDINGS ================= */
const BW = (inner, vb='0 0 240 220') => `${BX}${vb}">${inner}</svg>`;
function house(o){
  const x = 120 - o.w/2, y = 196 - o.h, w = o.w, h = o.h, D = o.depth ?? 26;
  let s = '';
  s += ell(120, 198, w/2+34, 12, 'rgba(0,0,0,.22)', 0);
  /* side wall */
  s += poly([[x+w,y],[x+w+D,y-D*.5],[x+w+D,y+h-D*.5],[x+w,y+h]], shade(o.wall,-.16), 5);
  s += rct(x, y, w, h, 4, o.wall, 5);
  s += `<rect x="${x+3}" y="${y+h*.72}" width="${w-6}" height="${h*.28-3}" rx="3" fill="${shade(o.wall,-.08)}"/>`;
  s += o.facade ? o.facade(x,y,w,h) : '';
  /* roof */
  const R = o.roof, rt = o.roofType || 'gable', rh = o.roofH ?? 34;
  if(rt === 'gable'){
    s += poly([[x+w,y],[x+w+D,y-D*.5],[x+w+D-6,y-rh-D*.3],[x+w-8,y-rh+4]], shade(R,-.14), 5);
    s += poly([[x-10,y+4],[x+w/2,y-rh-8],[x+w+10,y+4]], R, 5);
    s += ln(`M${x+2},${y-1} L${x+w/2},${y-rh+2} L${x+w-2},${y-1}`, shade(R,.16), 3);
  } else if(rt === 'flat'){
    s += poly([[x-6,y],[x-2,y-14],[x+w+D+2,y-14-D*.5],[x+w+D+6,y-D*.5]], shade(R,-.1), 5);
    s += rct(x-8, y-16, w+16, 18, 4, R, 5) + rct(x-8, y-16, w+16, 5, 2, shade(R,.18), 0);
  } else if(rt === 'barn'){
    s += poly([[x+w,y],[x+w+D,y-D*.5],[x+w+D-4,y-rh-D*.3],[x+w-6,y-rh]], shade(R,-.14), 5);
    s += pth(`M${x-8},${y+4} L${x+4},${y-rh*.6} Q${x+w/2},${y-rh-16} ${x+w-4},${y-rh*.6} L${x+w+8},${y+4}Z`, R, 5);
  } else if(rt === 'dome'){
    s += rct(x-6, y-10, w+12, 14, 4, o.trim||'#fff', 5);
    s += pth(`M${x},${y-8} Q${x+w/2},${y-w*.85} ${x+w},${y-8}Z`, R, 5) + hl(x+w*.34, y-w*.3, 12, 18, .35, 22);
  }
  s += o.top ? o.top(x,y,w,h,rh) : '';
  return s;
}
const door = (cx,y,w,h,c,knob='#ffd23a') => rct(cx-w/2,y-h,w,h,5,c,5) + circ(cx+w/2-7,y-h*.45,3,knob,2) + hl(cx-w*.18,y-h*.7,5,h*.18,.25);
const win = (cx,cy,w,h,c='#bfeaff') => rct(cx-w/2,cy-h/2,w,h,4,c,4) + ln(`M${cx},${cy-h/2} V${cy+h/2} M${cx-w/2},${cy} H${cx+w/2}`, O, 2.5) + hl(cx-w*.2,cy-h*.25,w*.12,h*.2,.55);
const awning = (x,y,w,c1,c2,n=6) => { let s=''; const sw=w/n; for(let i=0;i<n;i++) s += pth(`M${x+i*sw},${y} h${sw} l${sw*.1},16 q${-sw*.55},7 ${-sw*1.1},0Z`, i%2?c2:c1, 3.5); return s; };

const BLD_ART = {
  biff: () => house({ w:132, h:84, wall:'#8aa0c8', roof:'#2e3550', roofType:'flat', trim:'#fff',
    facade:(x,y,w,h)=> rct(120-34,y+30,68,h-30,4,'#4b587c',5)+[0,1,2,3].map(i=>ln(`M${120-30},${y+38+i*11} H${120+30}`,'#6f7ea8',3)).join('')+win(x+20,y+30,22,20)+win(x+w-20,y+30,22,20)+rct(x+8,y+h-12,w-16,5,2,'#e8403a',0),
    top:(x,y)=> `<g>${rct(104,y-60,0,0,0,'#fff',0)}${rct(66,y-56,18,28,5,'#3a3f52',4)}${rct(156,y-56,18,28,5,'#3a3f52',4)}${rct(82,y-45,76,8,4,'#9aa0b4',4)}${rct(56,y-50,12,16,4,'#2a2d3c',4)}${rct(172,y-50,12,16,4,'#2a2d3c',4)}${hl(72,y-50,4,8,.4)}</g>` }),
  dottie: () => house({ w:122, h:80, wall:'#ffd1e3', roof:'#ff8fb8', roofH:36,
    facade:(x,y,w,h)=> door(120,196,26,42,'#a8e0d0')+win(x+24,y+36,22,24)+win(x+w-24,y+36,22,24)+awning(x+6,y+8,w-12,'#ff6fa5','#fff')+`<g>${rct(x-6,186,36,10,3,'#c98a4b',3)}${circ(x+2,182,6,'#e8b96a',3)}${circ(x+14,182,6,'#e8b96a',3)}${circ(x+24,182,6,'#e8b96a',3)}</g>`,
    top:(x,y,w,h,rh)=>`<g>${circ(120,y-rh-14,13,'#fff',4)}${circ(120,y-rh-14,9,'#ff4a8a',2)}${ln('M113,'+(y-rh-14)+' H127','#fff',2)}${pth('M104,'+(y-rh-4)+' h32 l-5,12 h-22Z','#ffc4dc',3.5)}${circ(120,y-rh-30,5,'#ff3050',3)}</g>` }),
  gus: () => house({ w:150, h:78, wall:'#6ab6e8', roof:'#2e6fa8', roofType:'flat',
    facade:(x,y,w,h)=> pth(`M${120-38},196 V${y+30} Q120,${y+4} ${120+38},${y+30} V196Z`,'#1d3f6a',5)+[0,1,2,3].map(i=>circ(x+24+i*34,y+16,5,'#fff',2)).join('')+rct(x+8,y+h*.72,w-16,10,2,'#ffd23a',0)+ `<g>${rct(104,y+44,32,8,3,'#ff5a7a',3)}${rct(104,y+54,32,8,3,'#4ac0ff',3)}${rct(104,y+64,32,8,3,'#ffd23a',3)}</g>`,
    top:(x,y)=>`<g>${ell(120,y-34,34,18,'#ffe14a',5)}${ell(120,y-34,34,18,'none',0)}${[0,1,2].map(i=>circ(100+i*20,y-36+(i%2)*3,3,'#d9a600',0)).join('')}${hl(108,y-42,14,4,.5,-8)}${circ(190,y-30,9,'rgba(255,255,255,.7)',3)}${circ(204,y-52,6,'rgba(255,255,255,.7)',3)}${circ(60,y-40,7,'rgba(255,255,255,.7)',3)}</g>` }),
  gerald: () => house({ w:118, h:84, wall:'#e9d3b0', roof:'#c4533a', roofH:38,
    facade:(x,y,w,h)=> `<g>${pth('M176,'+(y-30)+' h18 v60 h-18Z','#a9553b',4)}</g>`+door(120,196,28,46,'#8a5a3a')+win(x+24,y+34,24,26,'#ffe9b0')+win(x+w-24,y+34,24,26,'#ffe9b0')+`<g>${rct(x+10,y+60,28,14,3,'#e8b96a',3)}${circ(x+18,y+58,7,'#d9954a',2)}${circ(x+30,y+58,7,'#d9954a',2)}</g>`+ rct(x+w-42,y+60,34,16,4,'#fff',3)+`<path d="M${x+w-36},${y+68} q5,-8 10,0 q5,-8 10,0" fill="none" stroke="#c4533a" stroke-width="2.5"/>`,
    top:(x,y,w,h,rh)=>`<g>${pth('M150,'+(y-rh-4)+' h24 v14 h-24Z','#8a4a38',4)}${[0,1,2].map(i=>circ(162+i*7-6,y-rh-26-i*14,8+i*3,'rgba(255,255,255,.78)',3)).join('')}${ell(104,y-rh-14,20,9,'#e8b96a',4,-10)}${ln('M92,'+(y-rh-14)+' q10,-6 22,-4','#c4803a',2)}</g>` }),
  terry: () => house({ w:104, h:68, wall:'#a07a54', roof:'#6a6a7a', roofH:26, depth:22,
    facade:(x,y,w,h)=> door(120,196,24,40,'#4a3a2a')+rct(x+12,y+14,34,22,3,'#1d1d28',4)+`<text x="${x+29}" y="${y+30}" text-anchor="middle" font-family="Arial Black,sans-serif" font-size="11" fill="#ff3a4a">ON AIR</text>`+rct(x+w-40,y+16,28,28,3,'#ffe9a8',4)+ln(`M${x+w-40},${y+16} L${x+w-12},${y+44} M${x+w-12},${y+16} L${x+w-40},${y+44}`,'#a07a54',3)+ln('M70,150 L120,172 L168,146 L120,134Z','#e8302a',2.5),
    top:(x,y)=>`<g>${ln('M80,'+(y-12)+' V'+(y-92),'#9aa',4)}${ln('M80,'+(y-80)+' h-14 M80,'+(y-68)+' h20 M80,'+(y-54)+' h-18','#9aa',3)}${circ(80,y-94,5,'#ff3a4a',2)}${pth('M142,'+(y-18)+' q22,-40 52,-6 Z','#dfe6ee',4)}${ln('M168,'+(y-16)+' V'+(y-8),'#9aa',4)}${pth('M104,'+(y-34)+' l16,-12 l14,10 l-8,14Z','#e2e9f2',3)}${ln('M110,'+(y-34)+' l6,-4 M122,'+(y-40)+' l4,8','#a8b2c4',2)}</g>` }),
  pete: () => house({ w:128, h:82, wall:'#d9503e', roof:'#b73222', roofType:'flat',
    facade:(x,y,w,h)=> `<g>${[0,1,2,3,4].map(i=>ln(`M${x+4},${y+14+i*14} H${x+w-4}`,'#b73222',2)).join('')}</g>`+awning(x+4,y+30,w-8,'#2faa5a','#fff',7)+door(120,196,26,40,'#4a2a1a')+win(x+22,y+58,24,22)+win(x+w-22,y+58,24,22),
    top:(x,y)=>`<g><g transform="translate(120 ${y-40}) rotate(-14)">${pth('M-30,-18 Q0,-34 30,-18 L0,36Z','#ffc94a',5)}${pth('M-30,-18 Q0,-34 30,-18 Q0,-22 -30,-18Z','#e8a020',3)}${circ(-8,-8,6,'#d1202a',3)}${circ(8,2,6,'#d1202a',3)}${circ(-2,14,5,'#d1202a',3)}</g>${ell(200,194,14,0,'#000',0)}</g>`+`<g>${circ(36,192,9,'#333',3)}${circ(62,192,9,'#333',3)}${rct(34,170,30,16,5,'#e53a2f',4)}</g>` }),
  dale: () => house({ w:104, h:76, wall:'#d9c08a', roof:'#8a6a38', roofType:'flat',
    facade:(x,y,w,h)=> door(x+30,196,24,42,'#6a4a28')+win(x+w-26,y+34,30,26,'#ffe9a8')+star(x+w-26,y+34,6,2.6,'#ffd23a',0)+rct(x+4,y+h*.72,w-8,6,2,'#8a6a38',0)+`<g>${ell(x+w-6,176,0,0,'#000',0)}</g>`,
    top:(x,y)=>`<g>${rct(70,y-44,36,16,5,'#2a2d3c',4)}${rct(76,y-52,10,10,3,'#3a8cff',3)}${rct(92,y-52,10,10,3,'#ff3a4a',3)}${hl(80,y-50,3,3,.8)}</g>`
      + `<g>${rct(176,172,6,24,2,'#999',3)}${pth('M178,176 H226 V184 H178Z','#fff',4)}${[0,1,2].map(i=>rct(184+i*14,176,7,8,0,'#ff3a4a',0)).join('')}${rct(172,194,14,6,2,'#777',3)}</g>`
      + `<g>${pth('M24,196 V176 L40,164 L56,176 V196Z','#b8743a',4)}${ell(40,188,7,8,'#2a1a33',0)}</g>` }),
  twins: () => house({ w:124, h:82, wall:'#ff9ec7', roof:'#2fd0c0', roofH:34,
    facade:(x,y,w,h)=> `<g>${star(x+22,y+18,9,4,'#fff',2)}${star(x+w-22,y+18,9,4,'#ffd23a',2)}</g>`+door(120,196,28,46,'#fff6a8')+win(x+22,y+52,22,22,'#d9f6ff')+win(x+w-22,y+52,22,22,'#d9f6ff')+ln(`M${x+8},${y+34} q14,-12 28,0 t28,0 t28,0 t28,0`,'#2fd0c0',4),
    top:(x,y,w,h,rh)=>`<g><g transform="translate(120 ${y-rh-24}) rotate(-18)">${pth('M-8,-10 L34,-26 V26 L-8,10Z','#ffd23a',5)}${rct(-26,-12,20,24,5,'#ff4f93',4)}${rct(-30,6,10,26,3,'#1d3f6a',3)}</g>${star(76,y-rh-14,10,4,'#fff',3)}${star(168,y-rh-8,8,3.4,'#fff',3)}</g>` }),
  timmy: () => house({ w:112, h:92, wall:'#bfe3f2', roof:'#ffe14a', roofType:'flat', depth:24,
    facade:(x,y,w,h)=> `<g>${[0,1,2].map(r=>[0,1,2].map(c=>rct(x+14+c*30,y+10+r*20,22,14,3,'#e6f8ff',3)).join('')).join('')}</g>`+door(120,196,26,36,'#ffb62a')+awning(x+4,y+h*.62,w-8,'#ffe14a','#fff',6),
    top:(x,y)=>`<g>${ell(120,y-44,26,22,'#ffe14a',5)}${pth('M142,'+(y-44)+' q10,-2 12,-10 q-8,2 -12,6Z','#ffe14a',4)}${pth('M118,'+(y-64)+' q-4,-8 6,-12 q4,6 -2,12Z','#3aa84a',4)}${hl(110,y-52,8,5,.5,-30)}${ln('M54,'+(y-14)+' V'+(y-66),'#888',4)}${pth('M54,'+(y-66)+' h30 v18 h-30Z','#d92b2b',3)}<text x="69" y="${y-53}" text-anchor="middle" font-family="Arial Black,sans-serif" font-size="9" fill="#fff">LLC</text></g>` }),
  wanda: () => house({ w:92, h:104, wall:'#c4c8d4', roof:'#2a3f6a', roofType:'flat', depth:22,
    facade:(x,y,w,h)=> door(120,196,26,40,'#2a3f6a')+win(120,y+30,30,24)+rct(x+8,y+54,w-16,8,2,'#ffa51f',0)+`<g>${[0,1,2,3,4,5].map(i=>rct(34+i*26,200,16,0,0,'#fff',0)).join('')}</g>`,
    top:(x,y)=>`<g>${rct(110,y-84,20,76,4,'#2e2e38',4)}${circ(120,y-70,9,'#ff3a3a',3)}${circ(120,y-48,9,'#ffd23a',3)}${circ(120,y-26,9,'#3adf6a',3)}${hl(116,y-74,3,3,.8)}</g>` + `<g>${[0,1,2,3,4].map(i=>rct(40+i*28,203,18,10,2,'#fff',3)).join('')}</g>` }),
  doc: () => house({ w:84, h:128, wall:'#b58a62', roof:'#3a4a7a', roofType:'gable', roofH:46, depth:24,
    facade:(x,y,w,h)=> door(120,196,24,38,'#5a3a22')+`<g>${circ(120,y+36,28,'#fff8dc',5)}${circ(120,y+36,28,'none',0)}${[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>{const a=i*Math.PI/6; return ln(`M${120+Math.sin(a)*22},${y+36-Math.cos(a)*22} L${120+Math.sin(a)*26},${y+36-Math.cos(a)*26}`,O,2.5);}).join('')}${ln(`M120,${y+36} V${y+18}`,O,4)}${ln(`M120,${y+36} L${120+14},${y+44}`,O,4)}${circ(120,y+36,3.5,'#ffd23a',2)}</g>`+win(120,y+88,20,18)+rct(x+6,y+h*.75,w-12,5,2,'#8a6a42',0),
    top:(x,y,w,h,rh)=>`<g>${pth('M120,'+(y-rh-24)+' L120,'+(y-rh-6),'none',0)}${circ(120,y-rh-14,5,'#ffd23a',3)}${ln('M120,'+(y-rh-20)+' V'+(y-rh-34),'#ffd23a',4)}${[[170,y-20],[64,y-8]].map(([gx,gy])=>`<g transform="translate(${gx} ${gy})">${[0,1,2,3,4,5,6,7].map(i=>`<rect x="-3" y="-17" width="6" height="6" fill="#d9a63a" stroke="${O}" stroke-width="2" transform="rotate(${i*45})"/>`).join('')}${circ(0,0,11,'#d9a63a',4)}${circ(0,0,4,'#6a4a22',2)}</g>`).join('')}</g>` }),
  mayor: () => house({ w:150, h:80, wall:'#fbf6ea', roof:'#ffd23a', roofType:'dome', trim:'#ffd23a', depth:26,
    facade:(x,y,w,h)=> [0,1,2,3].map(i=>rct(x+14+i*34,y+8,12,h-14,3,'#fff',4)+rct(x+10+i*34,y+4,20,6,2,'#e8dcc0',3)).join('')+door(120,196,28,48,'#c0202a')+`<g>${pth('M104,196 L90,212 H150 L136,196Z','#c0202a',3)}</g>`,
    top:(x,y,w)=>`<g>${ln('M120,'+(y-w*.55)+' V'+(y-w*.55-30),'#999',4)}${pth('M122,'+(y-w*.55-30)+' h28 v16 h-28Z','#d32f2f',3)}${star(133,y-w*.55-22,5,2,'#fff',0)}${circ(120,y-w*.55-30,4,'#ffd23a',2)}</g>`+`<g>${circ(44,186,12,'#6ec4ff',4)}${ell(44,186,16,6,'rgba(255,255,255,.5)',0)}${ln('M44,174 V166 M38,170 q6,-8 12,0','#6ec4ff',3)}</g>${star(206,60,8,3,'#ffd23a',0)}${star(34,76,6,2.4,'#fff',0)}` }),
};

/* ---- stadium (town-hall equivalent) 320x230 ---- */
function stadiumSVG(lvl, night){
  let s = ell(160, 214, 150, 14, 'rgba(0,0,0,.25)', 0);
  let bowl = ['#c9ccd6','#bfc6d8','#aab6d6','#c0b0e8','#ffe28a'][lvl-1];
  let seat = ['#9aa0b4','#6c8ccb','#4a6fcf','#8a4fe0','#e0821a'][lvl-1];
  if(night){ bowl = shade(bowl, -.28); seat = shade(seat, -.22); }
  s += `<defs>${night ? grad('fg','#2f9a63','#1d6a45') : grad('fg','#6fd86a','#3fa84a')}${grad('bw',shade(bowl,.1),shade(bowl,-.12))}<linearGradient id="fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff8c0" stop-opacity=".75"/><stop offset="1" stop-color="#fff8c0" stop-opacity="0"/></linearGradient></defs>`;
  if(night) s += [28, 292].map((x, i) => `<path d="M${x},40 L${i ? x - 150 : x + 150},206 L${i ? x - 60 : x + 60},206Z" fill="url(#fl)"/>`).join('');
  const W = 120 + lvl*10;
  s += pth(`M${160-W},170 Q${160-W},60 160,56 Q${160+W},60 ${160+W},170 Q${160+W},206 160,208 Q${160-W},206 ${160-W},170Z`, 'url(#bw)', 6);
  s += pth(`M${160-W+14},166 Q${160-W+14},82 160,78 Q${160+W-14},82 ${160+W-14},166 Q${160+W-14},192 160,194 Q${160-W+14},192 ${160-W+14},166Z`, seat, 4);
  s += [0,1,2].map(i=> `<path d="M${160-W+18+i*6},${166-i*4} Q${160-W+18+i*6},${90+i*8} 160,${86+i*8} Q${160+W-18-i*6},${90+i*8} ${160+W-18-i*6},${166-i*4}" fill="none" stroke="${shade(seat,.14)}" stroke-width="2.5" opacity=".8"/>`).join('');
  s += pth(`M${160-W+34},162 Q${160-W+34},106 160,102 Q${160+W-34},106 ${160+W-34},162 Q${160+W-34},180 160,182 Q${160-W+34},180 ${160-W+34},162Z`, 'url(#fg)', 4);
  for(let i=0;i<6;i++) s += `<rect x="${160-W+40+i*((W*2-80)/6)}" y="110" width="${(W*2-80)/12}" height="70" fill="rgba(255,255,255,.1)"/>`;
  s += ln(`M160,106 V178`, 'rgba(255,255,255,.7)', 3) + `<ellipse cx="160" cy="142" rx="18" ry="11" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="3"/>`;
  s += ln(`M${160-W+40},142 h-8 v-12 M${160-W+32},142 v12`,'#ffd23a',3.5) + ln(`M${160+W-40},142 h8 v-12 M${160+W-32},142 v12`,'#ffd23a',3.5);
  if(lvl >= 2) for(const sx of [-1,1]) s += `<g>${rct(160+sx*(W-6)-3,60,6,50,2,'#8a8a96',3)}${rct(160+sx*(W-6)-15,44,30,18,4,'#fffbd0',4)}${[0,1,2].map(i=>circ(160+sx*(W-6)-9+i*9,53,3,'#fff',0)).join('')}</g>`;
  if(lvl >= 3) s += rct(160-46,28,92,30,5,'#1a1f33',5)+rct(160-40,33,80,20,3,'#0a2a22',2)+`<text x="160" y="48" text-anchor="middle" font-family="Arial Black,sans-serif" font-size="14" fill="#3dff8a">HMH 21-14</text>`;
  if(lvl >= 4) s += [0,1,2,3,4].map(i=>pth(`M${160-W+30+i*((W*2-60)/4)},60 l-6,-14 l12,0Z`, ['#ff4f6a','#ffd23a','#4fd6c8','#c870ff','#ff9a3c'][i], 3)).join('')+ln(`M${160-W+24},60 Q160,40 ${160+W-24},60`,'#fff',2);
  if(lvl >= 5) s += pth(`M${160-W+10},62 Q160,-24 ${160+W-10},62Z`, 'rgba(255,225,120,.25)', 4) + star(160,6,12,5,'#ffd23a',3) + [60,260].map(x=>star(x,30,6,2.4,'#fff',0)).join('') + ln(`M${160-W+10},62 Q160,-24 ${160+W-10},62`, '#ffd23a', 5);
  s += rct(142,190,36,22,4,'#2a3f6a',4)+ln('M142,200 H178','#ffd23a',3);
  if(night) for(const x of [28, 292]) s += `<g>${rct(x-3,40,6,70,2,'#6a6a7a',3)}${rct(x-16,26,32,18,4,'#fffbd0',4)}${[0,1,2].map(i=>circ(x-9+i*9,35,3.2,'#fff',0)).join('')}${circ(x,35,16,'rgba(255,248,180,.28)',0)}</g>`;
  return `${BX}0 -10 320 240">${s}</svg>`;
}

/* ================= ICONS (inline svg strings) ================= */
const IC = {
  bucks: `<circle cx="32" cy="32" r="26" fill="#ffd23f" stroke="#2a1a33" stroke-width="5"/><circle cx="32" cy="32" r="18" fill="none" stroke="#e09a00" stroke-width="3"/><text x="32" y="43" text-anchor="middle" font-family="Arial Black,sans-serif" font-size="30" font-weight="900" fill="#b36a00">$</text><ellipse cx="22" cy="20" rx="7" ry="3.5" fill="rgba(255,255,255,.55)" transform="rotate(-30 22 20)"/>`,
  snacks:`<path d="M10,36 Q10,18 32,18 Q54,18 54,36Z" fill="#e6a050" stroke="#2a1a33" stroke-width="5" stroke-linejoin="round"/><rect x="9" y="38" width="46" height="7" rx="3" fill="#6fcf4a" stroke="#2a1a33" stroke-width="4"/><rect x="11" y="45" width="42" height="8" rx="3" fill="#b8532a" stroke="#2a1a33" stroke-width="4"/><path d="M12,53 Q12,58 32,58 Q52,58 52,53Z" fill="#e6a050" stroke="#2a1a33" stroke-width="4" stroke-linejoin="round"/><circle cx="24" cy="26" r="2" fill="#fff6c8"/><circle cx="34" cy="24" r="2" fill="#fff6c8"/><circle cx="42" cy="29" r="2" fill="#fff6c8"/>`,
  hype:  `<path d="M32,4 C36,16 52,22 50,40 C49,54 40,60 32,60 C22,60 12,54 14,40 C15,32 20,28 22,22 C26,26 28,28 29,32 C32,26 28,14 32,4Z" fill="#ff4d73" stroke="#2a1a33" stroke-width="5" stroke-linejoin="round"/><path d="M32,30 C35,38 42,40 41,48 C40,54 36,56 32,56 C27,56 23,53 24,47 C25,42 30,38 32,30Z" fill="#ffd23f" stroke="#2a1a33" stroke-width="3" stroke-linejoin="round"/>`,
  nuggets:`<path d="M12,36 C8,24 16,12 30,12 C40,10 52,14 54,26 C58,34 56,46 46,52 C36,58 20,56 14,48 C11,44 12,40 12,36Z" fill="#f2a52e"/><path d="M54,29 C57,41 51,52 40,54.5 C30,56.5 20,54 15,47.5 C24,52 37,52 45.5,44.5 C51,39.5 54,34 54,29Z" fill="#c4691a"/><path d="M17,33 C16,22 25,15 35,15 C28,18.5 22.5,24 21.5,33Z" fill="#ffd977"/><g fill="#a9560f"><circle cx="24" cy="24" r="1.7"/><circle cx="39" cy="19.5" r="1.5"/><circle cx="47" cy="29" r="1.7"/><circle cx="29" cy="45" r="1.6"/><circle cx="43" cy="45" r="1.7"/><circle cx="19" cy="40" r="1.5"/><circle cx="51" cy="38" r="1.4"/><circle cx="35" cy="49" r="1.3"/></g><g fill="#fff3c4"><circle cx="28" cy="27" r="1.4"/><circle cx="41" cy="37" r="1.3"/><circle cx="33" cy="20" r="1.2"/><circle cx="23" cy="47" r="1.2"/><circle cx="47" cy="23" r="1.1"/></g><g transform="rotate(-18 34 33)"><path d="M20,33 H48" fill="none" stroke="#2a1a33" stroke-width="5.6" stroke-linecap="round"/><path d="M25.5,27.5 V38.5 M30.5,27.5 V38.5 M35.5,27.5 V38.5 M40.5,27.5 V38.5" stroke="#2a1a33" stroke-width="4.6" stroke-linecap="round"/><path d="M20,33 H48" fill="none" stroke="#fffaf0" stroke-width="2.6" stroke-linecap="round"/><path d="M25.5,27.5 V38.5 M30.5,27.5 V38.5 M35.5,27.5 V38.5 M40.5,27.5 V38.5" stroke="#fffaf0" stroke-width="2" stroke-linecap="round"/></g><path d="M12,36 C8,24 16,12 30,12 C40,10 52,14 54,26 C58,34 56,46 46,52 C36,58 20,56 14,48 C11,44 12,40 12,36Z" fill="none" stroke="#2a1a33" stroke-width="4.6" stroke-linejoin="round"/><path d="M53,3 Q54.3,9.7 61,11 Q54.3,12.3 53,19 Q51.7,12.3 45,11 Q51.7,9.7 53,3Z" fill="#fff" stroke="#2a1a33" stroke-width="2"/>`,

  gear1: `<ellipse cx="32" cy="34" rx="22" ry="20" fill="#c9c9cf" stroke="#2a1a33" stroke-width="5"/><ellipse cx="32" cy="34" rx="9" ry="8" fill="#6b6b78" stroke="#2a1a33" stroke-width="4"/><path d="M48,38 l10,14 -12,0Z" fill="#e0e0e6" stroke="#2a1a33" stroke-width="3" stroke-linejoin="round"/><path d="M16,24 Q22,16 32,16" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>`,
  gear2: `<path d="M20,6 H44 V30 Q44,36 50,42 Q58,50 52,58 H16 Q8,58 12,48 Q20,38 20,30Z" fill="#6ee07a" stroke="#2a1a33" stroke-width="5" stroke-linejoin="round"/><rect x="20" y="8" width="24" height="9" fill="#fff" stroke="#2a1a33" stroke-width="3"/><path d="M16,50 H52" stroke="#2a1a33" stroke-width="3"/><path d="M22,22 H42" stroke="#3aa84a" stroke-width="4"/>`,
  gear3: `<path d="M8,28 Q8,16 32,16 Q56,16 56,28 Q56,42 32,48 Q8,42 8,28Z" fill="#55b8ff" stroke="#2a1a33" stroke-width="5" stroke-linejoin="round"/><path d="M16,30 Q32,38 48,30 L46,36 Q32,42 18,36Z" fill="#fff" stroke="#2a1a33" stroke-width="3" stroke-linejoin="round"/><path d="M14,22 Q22,18 32,18" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>`,
  gear4: `<path d="M18,60 V34 Q14,30 18,26 V10 Q18,6 22,6 Q26,6 26,10 V24 H28 V8 Q28,4 32,4 Q36,4 36,8 V24 H38 V10 Q38,6 42,6 Q46,6 46,10 V30 L50,34 V60Z" fill="#d77cff" stroke="#2a1a33" stroke-width="4.5" stroke-linejoin="round"/><path d="M22,36 H46" stroke="#2a1a33" stroke-width="3"/><path d="M22,48 H46" stroke="#fff" stroke-width="3" opacity=".6"/>`,
  gear5: `<rect x="22" y="20" width="20" height="36" rx="10" fill="#ffcf3a" stroke="#2a1a33" stroke-width="5"/><path d="M42,22 H58 Q62,22 62,28 V32 Q62,38 56,38 H42Z" fill="#ffcf3a" stroke="#2a1a33" stroke-width="4" stroke-linejoin="round"/><circle cx="32" cy="12" r="6" fill="#ffcf3a" stroke="#2a1a33" stroke-width="4"/><path d="M28,26 V48" stroke="#fff" stroke-width="3" opacity=".6" stroke-linecap="round"/><circle cx="56" cy="30" r="3" fill="#2a1a33"/>`,
  star:  `<path d="M32,4 L40,24 L61,25 L45,38 L50,58 L32,47 L14,58 L19,38 L3,25 L24,24Z" fill="#ffd23a" stroke="#2a1a33" stroke-width="5" stroke-linejoin="round"/><path d="M26,20 L32,12" stroke="#fff6c0" stroke-width="3" stroke-linecap="round"/>`,
  starOff:`<path d="M32,4 L40,24 L61,25 L45,38 L50,58 L32,47 L14,58 L19,38 L3,25 L24,24Z" fill="#4a3f66" stroke="#2a1a33" stroke-width="5" stroke-linejoin="round"/>`,
  lock:  `<rect x="14" y="28" width="36" height="28" rx="6" fill="#8a8aa8" stroke="#2a1a33" stroke-width="5"/><path d="M20,28 V20 Q20,8 32,8 Q44,8 44,20 V28" fill="none" stroke="#2a1a33" stroke-width="6"/><path d="M20,28 V20 Q20,10 32,10 Q44,10 44,20 V28" fill="none" stroke="#c9c9de" stroke-width="2.5"/><circle cx="32" cy="42" r="4" fill="#2a1a33"/>`,
  football:`<g transform="rotate(-35 32 32)"><ellipse cx="32" cy="32" rx="28" ry="17" fill="#b8652d" stroke="#2a1a33" stroke-width="5"/><path d="M12,24 Q14,32 12,40 M52,24 Q50,32 52,40" fill="none" stroke="#fff" stroke-width="3.5"/><path d="M22,32 H42" stroke="#fff" stroke-width="3.5"/><path d="M26,27 V37 M32,27 V37 M38,27 V37" stroke="#fff" stroke-width="3"/><path d="M18,22 Q32,14 46,22" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="3" stroke-linecap="round"/></g>`,
  town:  `<path d="M6,32 L32,8 L58,32 H50 V56 H14 V32Z" fill="#ff8a4a" stroke="#2a1a33" stroke-width="5" stroke-linejoin="round"/><rect x="26" y="36" width="14" height="20" rx="3" fill="#6a3a22" stroke="#2a1a33" stroke-width="4"/><rect x="42" y="14" width="8" height="14" fill="#c4533a" stroke="#2a1a33" stroke-width="4"/>`,
  team:  `<path d="M10,36 Q10,10 32,10 Q54,10 54,36 V44 H10Z" fill="#4a8cff" stroke="#2a1a33" stroke-width="5" stroke-linejoin="round"/><rect x="26" y="8" width="12" height="36" fill="#fff" stroke="#2a1a33" stroke-width="3"/><path d="M10,36 H30 V52 H20 Q10,52 10,44Z" fill="#9ab8ff" stroke="#2a1a33" stroke-width="4" stroke-linejoin="round"/><path d="M16,20 Q22,14 28,14" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>`,
  packs: `<rect x="12" y="10" width="34" height="46" rx="6" fill="#7a5aff" stroke="#2a1a33" stroke-width="5" transform="rotate(-8 29 33)"/><rect x="18" y="8" width="34" height="46" rx="6" fill="#ffc21a" stroke="#2a1a33" stroke-width="5" transform="rotate(8 35 31)"/><path d="M35,20 l4,9 l10,1 l-7.5,6.5 l2.5,10 l-9,-5.5 l-9,5.5 l2.5,-10 l-7.5,-6.5 l10,-1Z" fill="#fff" stroke="#2a1a33" stroke-width="3" stroke-linejoin="round" transform="rotate(8 35 31) translate(0 -2)"/>`,
  store: `<path d="M10,22 H54 L50,56 H14Z" fill="#ff5a7a" stroke="#2a1a33" stroke-width="5" stroke-linejoin="round"/><path d="M22,22 V16 Q22,8 32,8 Q42,8 42,16 V22" fill="none" stroke="#2a1a33" stroke-width="5"/><path d="M10,22 H54" stroke="#2a1a33" stroke-width="5"/><path d="M32,32 l3,6 l7,1 l-5,5 l1.5,7 l-6.5,-3.5 l-6.5,3.5 l1.5,-7 l-5,-5 l7,-1Z" fill="#fff" stroke="#2a1a33" stroke-width="2.5" stroke-linejoin="round"/>`,
  gear:  `<circle cx="32" cy="32" r="12" fill="#c9c9de" stroke="#2a1a33" stroke-width="5"/><path d="M26,4 H38 L40,12 L47,15 L54,10 L60,18 L54,24 L56,32 L62,36 L58,46 L50,45 L44,50 L44,58 L34,60 L30,52 L22,52 L16,58 L8,52 L12,44 L8,36 L2,30 L8,22 L16,22 L20,14 L18,8Z" fill="none" stroke="none"/><path d="M28,6 H36 L38,13 L45,16 L51,12 L56,18 L52,24 L54,32 L60,35 L58,43 L51,43 L46,49 L47,56 L38,58 L35,51 L29,51 L25,57 L17,52 L21,45 L17,39 L10,38 L9,30 L16,27 L18,20 L14,14 L21,9 L26,14Z" fill="#9aa0c0" stroke="#2a1a33" stroke-width="4" stroke-linejoin="round"/><circle cx="32" cy="32" r="9" fill="#e4e6f4" stroke="#2a1a33" stroke-width="4"/>`,
  clock: `<circle cx="32" cy="34" r="24" fill="#fff" stroke="#2a1a33" stroke-width="5"/><path d="M32,34 V18 M32,34 L44,40" stroke="#2a1a33" stroke-width="5" stroke-linecap="round"/><rect x="26" y="4" width="12" height="8" rx="3" fill="#ff5a7a" stroke="#2a1a33" stroke-width="4"/>`,
  check: `<path d="M12,34 L26,48 L52,16" fill="none" stroke="#2a1a33" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/><path d="M12,34 L26,48 L52,16" fill="none" stroke="#5dff8a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`,
  plus:  `<path d="M32,12 V52 M12,32 H52" stroke="#2a1a33" stroke-width="14" stroke-linecap="round"/><path d="M32,12 V52 M12,32 H52" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`,
  scroll:`<path d="M14,10 H46 V50 Q46,56 40,56 H14 Q20,56 20,50 V16 Q20,10 14,10Z" fill="#ffe9b0" stroke="#2a1a33" stroke-width="4.5" stroke-linejoin="round"/><path d="M26,22 H40 M26,30 H40 M26,38 H36" stroke="#a8793a" stroke-width="3.5" stroke-linecap="round"/><path d="M46,14 H52 Q56,14 56,18 V22 H46" fill="#d9a66a" stroke="#2a1a33" stroke-width="3.5"/>`,
  cog:   `<circle cx="32" cy="32" r="10" fill="#e4e6f4" stroke="#2a1a33" stroke-width="5"/><path d="M28,6 H36 L38,13 L45,16 L51,12 L56,18 L52,24 L54,32 L60,35 L58,43 L51,43 L46,49 L47,56 L38,58 L35,51 L29,51 L25,57 L17,52 L21,45 L17,39 L10,38 L9,30 L16,27 L18,20 L14,14 L21,9 L26,14Z" fill="none" stroke="#2a1a33" stroke-width="5" stroke-linejoin="round"/>`,
  sound: `<path d="M8,24 H18 L32,12 V52 L18,40 H8Z" fill="#fff" stroke="#2a1a33" stroke-width="4.5" stroke-linejoin="round"/><path d="M40,22 Q48,32 40,42 M46,14 Q60,32 46,50" fill="none" stroke="#2a1a33" stroke-width="5" stroke-linecap="round"/>`,
  /* ability icons */
  dumbbell:`<rect x="4" y="22" width="12" height="20" rx="4" fill="#9aa0b4" stroke="#2a1a33" stroke-width="4"/><rect x="48" y="22" width="12" height="20" rx="4" fill="#9aa0b4" stroke="#2a1a33" stroke-width="4"/><rect x="14" y="16" width="10" height="32" rx="4" fill="#e8403a" stroke="#2a1a33" stroke-width="4"/><rect x="40" y="16" width="10" height="32" rx="4" fill="#e8403a" stroke="#2a1a33" stroke-width="4"/><rect x="23" y="28" width="18" height="8" fill="#ddd" stroke="#2a1a33" stroke-width="3"/>`,
  candy:`<circle cx="32" cy="32" r="14" fill="#ffb02e" stroke="#2a1a33" stroke-width="5"/><path d="M24,26 Q32,34 40,26" fill="none" stroke="#fff" stroke-width="3.5"/><path d="M18,32 Q32,44 46,32" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/><path d="M18,22 L6,14 V30Z M46,42 L58,34 V50Z" fill="#ff6a8a" stroke="#2a1a33" stroke-width="4" stroke-linejoin="round"/>`,
  wetfloor:`<path d="M32,6 L54,56 H10Z" fill="#ffd23a" stroke="#2a1a33" stroke-width="5" stroke-linejoin="round"/><circle cx="32" cy="24" r="4" fill="#2a1a33"/><path d="M32,30 V40" stroke="#2a1a33" stroke-width="5" stroke-linecap="round"/><path d="M22,50 Q32,44 42,50" fill="none" stroke="#2a1a33" stroke-width="3.5" stroke-linecap="round"/>`,
  scone:`<path d="M8,40 Q10,18 32,16 Q54,18 56,40 Q56,50 32,50 Q8,50 8,40Z" fill="#e8b45a" stroke="#2a1a33" stroke-width="5"/><circle cx="24" cy="32" r="3" fill="#7a3a22"/><circle cx="36" cy="28" r="3" fill="#7a3a22"/><circle cx="42" cy="38" r="3" fill="#7a3a22"/><path d="M18,26 Q28,20 40,22" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/>`,
  string:`<circle cx="14" cy="16" r="8" fill="#fff" stroke="#2a1a33" stroke-width="4"/><circle cx="50" cy="20" r="8" fill="#fff" stroke="#2a1a33" stroke-width="4"/><circle cx="32" cy="50" r="8" fill="#fff" stroke="#2a1a33" stroke-width="4"/><path d="M14,16 L50,20 L32,50Z" fill="none" stroke="#ff3a4a" stroke-width="4" stroke-linejoin="round"/><circle cx="14" cy="16" r="3" fill="#ff3a4a"/><circle cx="50" cy="20" r="3" fill="#ff3a4a"/><circle cx="32" cy="50" r="3" fill="#ff3a4a"/>`,
  pizza:`<path d="M6,14 Q32,-2 58,14 L32,60Z" fill="#ffc94a" stroke="#2a1a33" stroke-width="5" stroke-linejoin="round"/><path d="M6,14 Q32,-2 58,14 Q32,8 6,14Z" fill="#e8a020" stroke="#2a1a33" stroke-width="3"/><circle cx="24" cy="22" r="5" fill="#d1202a" stroke="#2a1a33" stroke-width="2.5"/><circle cx="40" cy="24" r="5" fill="#d1202a" stroke="#2a1a33" stroke-width="2.5"/><circle cx="32" cy="38" r="4.5" fill="#d1202a" stroke="#2a1a33" stroke-width="2.5"/>`,
  paw:`<ellipse cx="32" cy="42" rx="15" ry="12" fill="#b8743a" stroke="#2a1a33" stroke-width="5"/><ellipse cx="14" cy="26" rx="6.5" ry="8" fill="#b8743a" stroke="#2a1a33" stroke-width="4" transform="rotate(-20 14 26)"/><ellipse cx="26" cy="14" rx="6.5" ry="8.5" fill="#b8743a" stroke="#2a1a33" stroke-width="4"/><ellipse cx="38" cy="14" rx="6.5" ry="8.5" fill="#b8743a" stroke="#2a1a33" stroke-width="4"/><ellipse cx="50" cy="26" rx="6.5" ry="8" fill="#b8743a" stroke="#2a1a33" stroke-width="4" transform="rotate(20 50 26)"/>`,
  twins:`<circle cx="22" cy="28" r="12" fill="#ff9ec7" stroke="#2a1a33" stroke-width="4.5"/><circle cx="42" cy="28" r="12" fill="#4fd6c8" stroke="#2a1a33" stroke-width="4.5"/><path d="M16,50 Q22,40 28,50 M36,50 Q42,40 48,50" fill="none" stroke="#2a1a33" stroke-width="4.5" stroke-linecap="round"/><path d="M20,24 l2,-4 l2,4 M40,24 l2,-4 l2,4" stroke="#fff" stroke-width="2.5" fill="none"/>`,
  lateral:`<g transform="rotate(-25 20 32)"><ellipse cx="20" cy="32" rx="14" ry="9" fill="#b8652d" stroke="#2a1a33" stroke-width="4"/><path d="M12,32 H28" stroke="#fff" stroke-width="3"/></g><path d="M30,20 Q46,6 58,22" fill="none" stroke="#2a1a33" stroke-width="5" stroke-linecap="round"/><path d="M52,12 L60,24 L46,24Z" fill="#2a1a33"/><g transform="rotate(25 46 46)"><ellipse cx="46" cy="46" rx="11" ry="7" fill="#b8652d" stroke="#2a1a33" stroke-width="3.5"/></g>`,
  route:`<path d="M10,54 Q10,28 28,26 Q46,24 46,10" fill="none" stroke="#2a1a33" stroke-width="9" stroke-linecap="round" stroke-dasharray="1 0"/><path d="M10,54 Q10,28 28,26 Q46,24 46,10" fill="none" stroke="#ffd23a" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="3 9"/><path d="M38,10 L46,0 L54,12Z" fill="#ffd23a" stroke="#2a1a33" stroke-width="3" stroke-linejoin="round"/><circle cx="10" cy="54" r="6" fill="#fff" stroke="#2a1a33" stroke-width="4"/>`,
  rewind:`<path d="M54,14 V50 L32,32Z" fill="#7ad8ff" stroke="#2a1a33" stroke-width="5" stroke-linejoin="round"/><path d="M32,14 V50 L10,32Z" fill="#c4f0ff" stroke="#2a1a33" stroke-width="5" stroke-linejoin="round"/>`,
  gavel:`<rect x="8" y="14" width="30" height="16" rx="4" fill="#8a5a2a" stroke="#2a1a33" stroke-width="4.5" transform="rotate(35 23 22)"/><rect x="26" y="32" width="8" height="34" rx="3" fill="#b8793a" stroke="#2a1a33" stroke-width="4" transform="rotate(35 30 40) translate(8 -4)"/><rect x="6" y="52" width="30" height="8" rx="3" fill="#ffd23a" stroke="#2a1a33" stroke-width="4"/>`,
  slow:`<circle cx="32" cy="32" r="24" fill="#bde8ff" stroke="#2a1a33" stroke-width="5"/><path d="M32,16 V32 L44,38" stroke="#2a1a33" stroke-width="5" stroke-linecap="round" fill="none"/>`,
  stop:`<polygon points="20,4 44,4 60,20 60,44 44,60 20,60 4,44 4,20" fill="#d6232a" stroke="#2a1a33" stroke-width="5" stroke-linejoin="round"/><text x="32" y="38" text-anchor="middle" font-family="Arial Black,sans-serif" font-size="17" fill="#fff">STOP</text>`,
  juke:`<path d="M10,52 Q20,10 32,32 Q44,54 54,12" fill="none" stroke="#2a1a33" stroke-width="9" stroke-linecap="round"/><path d="M10,52 Q20,10 32,32 Q44,54 54,12" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
  ball:`<g transform="rotate(-35 32 32)"><ellipse cx="32" cy="32" rx="28" ry="17" fill="#b8652d" stroke="#2a1a33" stroke-width="5"/><path d="M12,24 Q14,32 12,40 M52,24 Q50,32 52,40" fill="none" stroke="#fff" stroke-width="3.5"/><path d="M22,32 H42" stroke="#fff" stroke-width="3.5"/></g>`,
};
IC.sig = IC.star; IC.awake = `<path d="M32,4 L36,26 L58,32 L36,38 L32,60 L28,38 L6,32 L28,26Z" fill="#9fe8ff" stroke="#2a1a33" stroke-width="4.5" stroke-linejoin="round"/><circle cx="32" cy="32" r="5" fill="#fff"/>`;
IC.level = `<path d="M32,6 L54,34 H42 V58 H22 V34 H10Z" fill="#6ee07a" stroke="#2a1a33" stroke-width="5" stroke-linejoin="round"/>`;
IC.rank = `<path d="M32,6 L50,16 V34 Q50,50 32,58 Q14,50 14,34 V16Z" fill="#62c8ff" stroke="#2a1a33" stroke-width="5" stroke-linejoin="round"/><path d="M32,18 L38,30 L32,28 L26,30Z M32,30 L38,42 L32,40 L26,42Z" fill="#fff" stroke="#2a1a33" stroke-width="2.5" stroke-linejoin="round"/>`;
const icon = (name, size=24, cls='') => `<svg class="ic ${cls}" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">${IC[name] || ''}</svg>`;

/* ================= TOWN ART ================= */
const DECOR = {
  tree: () => `${BX}0 0 80 110"><ellipse cx="40" cy="102" rx="26" ry="7" fill="rgba(0,0,0,.2)"/><rect x="34" y="62" width="12" height="40" rx="4" fill="#8a5a34" stroke="${O}" stroke-width="4"/><circle cx="40" cy="42" r="30" fill="#3fae4a" stroke="${O}" stroke-width="5"/><circle cx="26" cy="52" r="18" fill="#4cc058" stroke="${O}" stroke-width="4"/><circle cx="54" cy="50" r="18" fill="#37a043" stroke="${O}" stroke-width="4"/><ellipse cx="32" cy="30" rx="10" ry="6" fill="rgba(255,255,255,.28)" transform="rotate(-25 32 30)"/></svg>`,
  tree2:() => `${BX}0 0 70 110"><ellipse cx="35" cy="102" rx="22" ry="6" fill="rgba(0,0,0,.2)"/><rect x="30" y="76" width="10" height="26" rx="3" fill="#7a4a2a" stroke="${O}" stroke-width="4"/><path d="M35,6 L58,48 H12Z" fill="#2f9a56" stroke="${O}" stroke-width="5" stroke-linejoin="round"/><path d="M35,26 L62,72 H8Z" fill="#37ad62" stroke="${O}" stroke-width="5" stroke-linejoin="round"/><path d="M26,36 L35,16" stroke="rgba(255,255,255,.3)" stroke-width="4" stroke-linecap="round"/></svg>`,
  bush: () => `${BX}0 0 60 40"><ellipse cx="30" cy="36" rx="24" ry="4" fill="rgba(0,0,0,.18)"/><circle cx="18" cy="24" r="14" fill="#3aa84a" stroke="${O}" stroke-width="4"/><circle cx="40" cy="22" r="16" fill="#46bb56" stroke="${O}" stroke-width="4"/><circle cx="14" cy="22" r="3" fill="#ff7aa8"/><circle cx="44" cy="16" r="3" fill="#ffd23a"/><circle cx="34" cy="28" r="3" fill="#fff"/></svg>`,
  lamp: () => `${BX}0 0 30 90"><ellipse cx="15" cy="84" rx="12" ry="4" fill="rgba(0,0,0,.2)"/><rect x="12" y="20" width="6" height="64" rx="2" fill="#4a4a62" stroke="${O}" stroke-width="3"/><circle cx="15" cy="14" r="10" fill="#fff3a8" stroke="${O}" stroke-width="4"/></svg>`,
  fountain: () => `${BX}0 0 120 100"><ellipse cx="60" cy="86" rx="52" ry="12" fill="rgba(0,0,0,.2)"/><ellipse cx="60" cy="74" rx="50" ry="16" fill="#c9ccd6" stroke="${O}" stroke-width="5"/><ellipse cx="60" cy="70" rx="40" ry="11" fill="#6ed0ff" stroke="${O}" stroke-width="3"/><rect x="54" y="38" width="12" height="34" rx="3" fill="#c9ccd6" stroke="${O}" stroke-width="4"/><ellipse cx="60" cy="40" rx="20" ry="6" fill="#d8dbe6" stroke="${O}" stroke-width="4"/><path d="M60,16 Q50,26 52,38 M60,16 Q70,26 68,38 M60,10 V36" fill="none" stroke="#9fe4ff" stroke-width="4" stroke-linecap="round"/></svg>`,
  bench: () => `${BX}0 0 70 40"><ellipse cx="35" cy="36" rx="30" ry="4" fill="rgba(0,0,0,.18)"/><rect x="6" y="14" width="58" height="8" rx="3" fill="#b8793a" stroke="${O}" stroke-width="3.5"/><rect x="8" y="4" width="54" height="8" rx="3" fill="#c88a4a" stroke="${O}" stroke-width="3.5"/><rect x="10" y="22" width="6" height="12" fill="#6a4a2a" stroke="${O}" stroke-width="3"/><rect x="54" y="22" width="6" height="12" fill="#6a4a2a" stroke="${O}" stroke-width="3"/></svg>`,
  statue: () => `${BX}0 0 70 120"><ellipse cx="35" cy="112" rx="26" ry="6" fill="rgba(0,0,0,.2)"/><rect x="12" y="92" width="46" height="20" rx="3" fill="#c9ccd6" stroke="${O}" stroke-width="4"/><path d="M22,92 V50 Q22,38 35,38 Q48,38 48,50 V92Z" fill="#ffd23a" stroke="${O}" stroke-width="4"/><circle cx="35" cy="26" r="13" fill="#ffd23a" stroke="${O}" stroke-width="4"/><g transform="rotate(-30 52 58)"><ellipse cx="54" cy="46" rx="9" ry="5.5" fill="#e0a818" stroke="${O}" stroke-width="3"/></g><path d="M44,50 L56,38" stroke="${O}" stroke-width="9" stroke-linecap="round"/><path d="M44,50 L56,38" stroke="#ffd23a" stroke-width="4" stroke-linecap="round"/></svg>`,
  cloud: () => `${BX}0 0 160 70"><g fill="#fff" opacity=".92"><circle cx="46" cy="42" r="22"/><circle cx="76" cy="30" r="28"/><circle cx="108" cy="40" r="24"/><rect x="34" y="40" width="90" height="22" rx="11"/></g></svg>`,
  flower: () => `${BX}0 0 30 30"><path d="M15,28 V16" stroke="#2e8a3a" stroke-width="3"/><circle cx="15" cy="12" r="4" fill="#ffd23a"/><g fill="#ff7aa8"><circle cx="15" cy="5" r="4"/><circle cx="22" cy="12" r="4"/><circle cx="15" cy="19" r="4"/><circle cx="8" cy="12" r="4"/></g><circle cx="15" cy="12" r="3.6" fill="#ffd23a"/></svg>`,
};
function plotSVG(kind){
  if(kind==='empty') return `${BX}0 0 220 170"><ellipse cx="110" cy="100" rx="96" ry="56" fill="#b88a58" stroke="${O}" stroke-width="5" stroke-dasharray="14 8"/><ellipse cx="110" cy="96" rx="80" ry="44" fill="#caa066"/><rect x="96" y="40" width="8" height="64" rx="3" fill="#6a4a2a" stroke="${O}" stroke-width="3.5"/><rect x="64" y="34" width="72" height="34" rx="7" fill="#ffd23a" stroke="${O}" stroke-width="5"/><path d="M110,42 v18 M101,51 h18" stroke="${O}" stroke-width="5" stroke-linecap="round"/></svg>`;
  return `${BX}0 0 220 170"><ellipse cx="110" cy="100" rx="96" ry="56" fill="#9a8a78" stroke="${O}" stroke-width="5"/><ellipse cx="110" cy="96" rx="80" ry="44" fill="#a99a88"/><g transform="translate(110 78)">${rctRaw(-22,-6,44,38,8,'#8a8aa8')}<path d="M-14,-6 V-18 Q-14,-34 0,-34 Q14,-34 14,-18 V-6" fill="none" stroke="${O}" stroke-width="6"/><circle cx="0" cy="12" r="5" fill="${O}"/></g></svg>`;
}
const rctRaw = (x,y,w,h,r,f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${O}" stroke-width="5"/>`;

/* Rival shield badge */
function badgeSVG(col, letter){
  return `${BX}0 0 64 72"><path d="M32,4 L58,12 V36 Q58,58 32,68 Q6,58 6,36 V12Z" fill="${col[0]}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/><path d="M32,12 L50,18 V36 Q50,52 32,60Z" fill="${shade(col[0],-.12)}" opacity=".6"/><path d="M12,30 H52" stroke="${col[1]}" stroke-width="7"/><text x="32" y="29" text-anchor="middle" font-family="Arial Black,Impact,sans-serif" font-size="24" fill="#fff" stroke="${O}" stroke-width="2" paint-order="stroke">${letter}</text></svg>`;
}
/* Pack football (UI icon) per tier */
const BALL_COL = [['#b8652d','#7a3a14','#fff'], ['#9fc8ee','#3d6fb0','#fff'], ['#b46cff','#5a1fb8','#f3d8ff'], ['#ffd23a','#c07808','#fff8c8'], ['#ff6aa8','#6a3dff','#fff']];
function ballSVG(tier=0){
  const [a,b,l] = BALL_COL[tier];
  return `${BX}0 0 128 90"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><g transform="rotate(-28 64 45)"><ellipse cx="64" cy="45" rx="58" ry="34" fill="url(#bg)" stroke="${O}" stroke-width="5"/><path d="M26,24 Q30,45 26,66 M102,24 Q98,45 102,66" fill="none" stroke="${l}" stroke-width="4"/><path d="M42,45 H86" stroke="${l}" stroke-width="4"/><path d="M50,37 V53 M58,37 V53 M66,37 V53 M74,37 V53" stroke="${l}" stroke-width="3.5"/><path d="M30,24 Q64,2 98,24" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="5" stroke-linecap="round"/></g></svg>`;
}

const EVDECOR = {};
/* ---- v3 premium currency: the Golden Gridiron Nugget (a crispy nugget with football laces), served in a boat / box / bucket / barrel ---- */
const NUG1 = (x, y, sc = 1, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${sc}) translate(-33 -34)">${IC.nuggets.replace(/<path d="M53,3[^>]+>/, '')}</g>`;
function nugBundleSVG(i){
  const st = (x, y, w, h, n, c1, c2) => Array.from({ length:n }, (_, k) => `<rect x="${x + k*w/n}" y="${y}" width="${w/n}" height="${h}" fill="${k % 2 ? c2 : c1}"/>`).join('');
  let s = `${BX}0 0 120 100"><ellipse cx="60" cy="92" rx="44" ry="6" fill="rgba(30,10,40,.22)"/>`;
  if(i === 0) s += `${NUG1(42,48,.55,-14)}${NUG1(62,44,.6,8)}${NUG1(80,50,.52,20)}<path d="M18,56 H102 L92,82 Q60,88 28,82Z" fill="#fff" stroke="${O}" stroke-width="4.5" stroke-linejoin="round"/><path d="M24,62 H96 M28,70 H92 M32,78 H88" stroke="#e8403a" stroke-width="3" stroke-dasharray="6 6"/><path d="M18,56 H102 L92,82 Q60,88 28,82Z" fill="none" stroke="${O}" stroke-width="4.5" stroke-linejoin="round"/>`;
  if(i === 1) s += `<path d="M28,40 L24,26 L44,34Z M92,40 L96,26 L76,34Z" fill="#fff" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>${NUG1(46,36,.55,-20)}${NUG1(62,30,.6,0)}${NUG1(76,38,.55,22)}${NUG1(54,42,.5,10)}<path d="M28,40 H92 L86,86 H34Z" fill="#e8403a" stroke="${O}" stroke-width="4.5" stroke-linejoin="round"/><path d="M40,40 L42,86 M58,40 V86 M76,40 L74,86" stroke="#fff" stroke-width="6"/><path d="M28,40 H92 L86,86 H34Z" fill="none" stroke="${O}" stroke-width="4.5" stroke-linejoin="round"/><circle cx="60" cy="62" r="11" fill="#ffd23a" stroke="${O}" stroke-width="3.5"/><text x="60" y="67" text-anchor="middle" font-family="Lilita One,Arial Black" font-size="13" fill="${O}">N</text>`;
  if(i === 2) s += `${NUG1(36,30,.6,-26)}${NUG1(54,22,.66,-6)}${NUG1(72,24,.62,14)}${NUG1(86,34,.56,30)}${NUG1(46,38,.58,8)}${NUG1(66,36,.6,-14)}<path d="M24,40 H96 L88,90 H32Z" fill="#fff" stroke="${O}" stroke-width="5" stroke-linejoin="round"/><path d="M34,40 L38,90 M50,40 L51,90 M70,40 L69,90 M86,40 L82,90" stroke="#e8403a" stroke-width="7"/><rect x="20" y="36" width="80" height="10" rx="4" fill="#ffd23a" stroke="${O}" stroke-width="4"/><path d="M24,40 H96 L88,90 H32Z" fill="none" stroke="${O}" stroke-width="5" stroke-linejoin="round"/><rect x="44" y="56" width="32" height="20" rx="6" fill="#ffd23a" stroke="${O}" stroke-width="3.5"/><text x="60" y="71" text-anchor="middle" font-family="Lilita One,Arial Black" font-size="12" fill="${O}">HMH</text>`;
  if(i === 3) s += `<g opacity=".55">${[0,1,2,3,4,5,6,7].map(k => `<path d="M60,40 L${60 + Math.cos(k*.785)*60},${40 + Math.sin(k*.785)*60}" stroke="#fff2a0" stroke-width="9" stroke-linecap="round"/>`).join('')}</g>${NUG1(32,26,.56,-24)}${NUG1(48,16,.62,-8)}${NUG1(66,14,.64,10)}${NUG1(84,24,.58,26)}${NUG1(40,34,.56,12)}${NUG1(60,30,.62,-4)}${NUG1(80,36,.56,-16)}<path d="M26,38 Q60,30 94,38 Q100,64 94,90 Q60,98 26,90 Q20,64 26,38Z" fill="#ffc93a" stroke="${O}" stroke-width="5" stroke-linejoin="round"/><path d="M24,50 Q60,44 96,50 M23,76 Q60,82 97,76" fill="none" stroke="#b8741a" stroke-width="5"/><path d="M40,38 Q36,64 40,92 M60,34 V96 M80,38 Q84,64 80,92" stroke="#e8a628" stroke-width="2.5" fill="none"/><path d="M30,40 Q34,60 30,86" stroke="#fff6c0" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M26,38 Q60,30 94,38 Q100,64 94,90 Q60,98 26,90 Q20,64 26,38Z" fill="none" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>${[[14,82,'#e8403a'],[104,82,'#ffd23a'],[100,64,'#7a4a2a']].map(([x, y, c]) => `<path d="M${x - 9},${y - 6} H${x + 9} L${x + 6},${y + 8} H${x - 6}Z" fill="#fff" stroke="${O}" stroke-width="3"/><ellipse cx="${x}" cy="${y - 6}" rx="8" ry="3" fill="${c}" stroke="${O}" stroke-width="2.5"/>`).join('')}<path d="M60,0 Q61.5,6 68,8 Q61.5,10 60,16 Q58.5,10 52,8 Q58.5,6 60,0Z" fill="#fff" stroke="${O}" stroke-width="2"/>`;
  return s + `</svg>`;
}
/* ---- public API ---- */
const A = {
  O, shade, mix, icon, IC, skinize, h2r, r2h,
  charSVG: (id, skin='default', o) => { if(typeof Rig !== 'undefined' && Rig.has(id)) return Rig.svg(id, { skin, ...(o || {}) }); let g = CHAR_ART[id](); if(!g.startsWith('<svg')) g = wrapC(g); return skinize(g, skin); },
  char(id, skin='default'){ return cached('c:'+id+skin, () => blobUrl(this.charSVG(id, skin))); },
  head(id, skin='default'){
    return cached('h:'+id+skin, () => { const vb = (typeof Rig !== 'undefined' && Rig.has(id)) ? Rig.headVB(id) : (HEAD_VB[id] || HEAD_VB.default); return blobUrl(this.charSVG(id, skin).replace(/viewBox="[^"]+"/, `viewBox="${vb}"`)); });
  },
  bld(id, rank=1, skin){
    return cached('b:'+id+rank, () => {
      let inner = BLD_ART[id]();
      /* rank flourishes: awning lights, flags, gold trim, beams */
      let extra = '';
      if(rank >= 2) extra += `<g>${[0,1,2,3,4].map(i=>circ(60+i*30,198,3.5,['#ff5a7a','#ffd23a','#4fd6c8','#c870ff','#6ee07a'][i],2)).join('')}</g>`;
      if(rank >= 3) extra += `<g>${ln('M30,40 V8','#888',4)}${pth('M32,8 h26 l-6,8 l6,8 h-26Z','#ff4f6a',3)}${star(220,20,7,3,'#fff',0)}</g>`;
      if(rank >= 4) extra += `<g><path d="M20,200 Q120,214 220,200" fill="none" stroke="#ffd23a" stroke-width="5" stroke-linecap="round"/>${star(16,60,6,2.4,'#ffd23a',0)}${star(224,86,5,2,'#ffd23a',0)}</g>`;
      if(rank >= 5) extra += `<g>${[0,1,2].map(i=>`<path d="M${40+i*70},196 L${50+i*70},0" stroke="rgba(255,236,150,.35)" stroke-width="14" stroke-linecap="round"/>`).join('')}${star(120,8,10,4,'#fff6a8',2)}</g>`;
      inner = inner + extra;
      return blobUrl(BW(inner));
    });
  },
  stadium(lvl, night){ return cached('s:'+lvl+(night?'n':''), () => blobUrl(stadiumSVG(lvl, night))); },
  evDecor(id){ return cached('ev:'+id, () => blobUrl(EVDECOR[id])); },
  decor(k){ return cached('d:'+k, () => blobUrl(DECOR[k]())); },
  plot(k){ return cached('p:'+k, () => blobUrl(plotSVG(k))); },
  badge(rv){ return cached('bd:'+rv.id, () => blobUrl(badgeSVG(rv.col, rv.name[0]))); },
  ball(t){ return cached('ball:'+t, () => blobUrl(ballSVG(t))); },
  ballSVG, BALL_COL, nugBundle(i){ return cached('nb:'+i, () => blobUrl(nugBundleSVG(i))); }, nugBundleSVG,
  img(url){ return new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(i); i.src = url; }); },
};
/* seasons plug their art in here (see art2.js) */
A.kit = { person, house, door, win, awning, ell, rct, pth, ln, poly, hl, circ, star, shade, mix, wrapC, BW, O, grad };
A.reg = o => { Object.assign(CHAR_ART, o.chars || {}); Object.assign(BLD_ART, o.blds || {}); Object.assign(IC, o.icons || {}); Object.assign(HEAD_VB, o.head || {}); Object.assign(EVDECOR, o.evDecor || {}); };
return A;
})();
