/* ===== v3 characters, batch 1: Biff, Dottie, Gerald, Pete, Dale (+ Biscuit), the Twirl twins =====
   Same kit and rules as c0.js (see docs/ART_DIRECTION.md). Everything lives in this block so nothing leaks into the shared global scope. */
{
  const f1 = n => Math.round(n*10)/10;
  /* scalloped ellipse (perms, toque tops, pom-poms, curls): n bumps, b = bump height */
  const cloud = (cx, cy, rx, ry, n, b = .22, a0 = -Math.PI/2) => {
    let d = '';
    for(let i = 0; i <= n; i++){
      const t = a0 + i*2*Math.PI/n, x = f1(cx + rx*Math.cos(t)), y = f1(cy + ry*Math.sin(t));
      if(!i){ d = `M${x},${y}`; continue; }
      const tm = t - Math.PI/n, q = 1 + b*2;
      d += ` Q${f1(cx + rx*q*Math.cos(tm))},${f1(cy + ry*q*Math.sin(tm))} ${x},${y}`;
    }
    return d + 'Z';
  };
  const star = (cx, cy, r1, r2, n = 5) => { let d = ''; for(let i = 0; i < n*2; i++){ const r = i % 2 ? r2 : r1, t = -Math.PI/2 + i*Math.PI/n; d += (i ? ' L' : 'M') + f1(cx + r*Math.cos(t)) + ',' + f1(cy + r*Math.sin(t)); } return d + 'Z'; };
  /* the pose angle the kit would use for a side */
  const pa = (k, side) => (Rig.POSES[k.pose] || Rig.POSES.idle)[side === 'L' ? 0 : 1];
  /* draw inside an arm's holds in WORLD coordinates (as seen at arm rotation `rot`), so props stay upright but still move with the arm */
  const W = (sx, sy, rot, inner) => `<g transform="rotate(${-rot} ${sx} ${sy})">${inner}</g>`;
  const sh = (c, d) => Art.shade(c, d);

  /* ---------- BIFF "BEEFCAKE" BRANNIGAN: a walking inverted triangle. Tiny flat-top head, traps to the ears, chicken legs (he skips leg day). ---------- */
  Rig.def('biff', {
    expr:'smug', pose:'idle', head:[58, 10, 84, 84], shadowW:50,
    act:{ n:'is lifting', prop:'barbell' },
    draw(k){
      const skin = '#eba06c', tank = '#2e9ae4', red = '#e8383d', hair = '#f6cf4c', e = k.expr, idle = k.pose === 'idle';
      let s = '';
      /* the chicken legs */
      s += k.leg('L', 93, 194, 50, 8, skin, '#f7f4ee', { sock:red, splay:-6 }) + k.leg('R', 107, 194, 50, 8, skin, '#f7f4ee', { sock:red, splay:6 });
      /* tiny red shorts */
      s += k.P('M76,178 Q100,172 124,178 L128,204 Q115,208 104,203 L100,196 L96,203 Q85,208 72,204Z', red) + k.L('M79,184 L76,203 M121,184 L124,203', '#fff', 3);
      /* THE TORSO: traps up to the ears, delts like bowling balls, a waist like a wasp */
      s += k.P('M82,78 Q64,82 48,90 Q22,98 22,122 Q24,146 50,152 L78,182 Q100,188 122,182 L150,152 Q176,146 178,122 Q178,98 152,90 Q136,82 118,78Z', skin,
        { inner:k.L('M58,104 Q70,96 82,96 M142,104 Q130,96 118,96', sh(skin, -.14), 2.2) });
      s += k.hl(54, 104, 12, 6, .3, -20);
      /* skin-tight tank top with every ab showing through */
      s += k.P('M68,96 L80,88 Q100,118 120,88 L132,96 Q130,122 144,142 L122,182 Q100,188 78,182 L56,142 Q70,122 68,96Z', tank, {
        inner:k.L('M68,134 Q84,145 99,134 M101,134 Q116,145 132,134', sh(tank, -.25), 2.6) + k.L('M100,140 V180 M89,152 Q100,156 111,152 M90,164 Q100,168 110,164', sh(tank, -.2), 2.2) });
      s += `<text x="100" y="127" font-size="11" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" fill="#fff" stroke="${k.O}" stroke-width=".9">BEEF</text>`;
      /* arms: bicep bulges ride along in the holds */
      const bulge = side => { const sx = side === 'L' ? 44 : 156, o = side === 'L' ? -6 : 6; return k.E(sx + o, 132, 12, 16, skin, { sw:4, dx:-2, dy:-2 }) + k.L(`M${sx + o - 3},124 q3,6 0,12`, sh(skin, -.22), 1.6); };
      if(idle){
        const db = `<g class="c1-bdb">${k.L('M18,169 H66', k.O, 9)}${k.L('M18,169 H66', '#aab1c0', 4.5)}${k.R(10,154,10,30,3,'#3e3a4c',{ sw:3.4, dx:-1.5, dy:-1.5 })}${k.R(64,154,10,30,3,'#3e3a4c',{ sw:3.4, dx:-1.5, dy:-1.5 })}</g>` + k.mitt(42, 169, 15, skin);
        s += k.arm('L', 44, 112, 54, 16, skin, { ang:10, holds:bulge('L') + db });
        /* the flex: upper arm out, forearm up, a bicep the size of his head */
        const flex = k.hose([[154,112],[184,116],[178,84]], skin, 16) + k.E(167,102,15,12,skin,{ sw:4, dx:-2, dy:-2 }) + k.hl(162,97,6,3,.5,-15) + k.L('M172,108 q4,-6 2,-12', sh(skin, -.22), 1.6) + k.mitt(178, 78, 13, skin);
        s += k.g('rg-armR', 154, 112, flex, 'rotate(0deg)');
        s += `<g class="c1-bheart"><path d="M148,82 q-9,-6 -9,-12 q0,-5 5,-5 q4,0 4,4 q0,-4 4,-4 q5,0 5,5 q0,6 -9,12Z" fill="#ff4f7a" stroke="${k.O}" stroke-width="2.4" stroke-linejoin="round"/></g>`;
      } else {
        s += k.arm('L', 44, 112, 54, 16, skin, { holds:bulge('L') }) + k.arm('R', 156, 112, 54, 16, skin, { holds:bulge('R') });
      }
      /* the tiny head, sunk into the traps */
      const head = k.E(77, 62, 5, 7, skin, { sw:3.5, dx:-1.5, dy:-1.5 }) + k.E(123, 62, 5, 7, skin, { sw:3.5, dx:-1.5, dy:-1.5 })
        + k.P('M78,50 Q78,30 100,30 Q122,30 122,50 L123,68 Q121,88 100,90 Q79,88 77,68Z', skin)
        + k.P('M78,44 L77,24 Q78,18 86,18 H114 Q122,18 123,24 L122,44 Q100,38 78,44Z', hair, { sw:3.8, dx:-2, dy:-2 })
        + k.L('M86,22 v10 M93,21 v11 M100,21 v11 M107,21 v11 M114,22 v10', sh(hair, -.2), 1.4)
        + k.P('M75,40 Q100,33 125,40 L125,50 Q100,43 75,50Z', red, { sw:3.4, dx:-1.5, dy:-1.5 }) + k.L('M76,45 Q100,38 124,45', '#fff', 1.8)
        + k.eye(91, 61, 5.5, 6.5, { expr:e, lid:skin }) + k.eye(109, 61, 5.5, 6.5, { expr:e, lid:skin })
        + k.brow(91, 54, 11, 'L', { expr:e, col:'#b8862a', t:4.5 }) + k.brow(109, 54, 11, 'R', { expr:e, col:'#b8862a', t:4.5 })
        + k.L('M100,63 q-4,6 0,8', sh(skin, -.3), 2.4)
        + k.mouth(100, 76, 8, { expr:e }) + k.L('M98,87 q2,-3 4,0', sh(skin, -.3), 1.6) + k.blush(84, 72, 4.5) + k.blush(116, 72, 4.5) + k.sweat(126, 50);
      s += k.g('rg-head', 100, 88, head);
      /* activity: overhead press. The rig's arms hide; these rubber-hose arms stretch while the bar goes up and down */
      const press = k.g('rg-press', 100, 112, k.hose([[48,112],[24,64],[40,4]], skin, 16) + k.E(32,78,12,15,skin,{ sw:4, dx:-2, dy:-2 }) + k.hose([[152,112],[176,64],[160,4]], skin, 16) + k.E(168,78,12,15,skin,{ sw:4, dx:-2, dy:-2 }));
      const bar = k.g('rg-bar', 100, 0, k.L('M6,0 H194', k.O, 9) + k.L('M6,0 H194', '#aab1c0', 4.5)
        + k.R(4,-17,12,34,4,red,{ sw:3.6, dx:-2, dy:-2 }) + k.R(17,-11,7,22,3,'#3e3a4c',{ sw:3, flat:true })
        + k.R(184,-17,12,34,4,red,{ sw:3.6, dx:-2, dy:-2 }) + k.R(176,-11,7,22,3,'#3e3a4c',{ sw:3, flat:true })
        + k.mitt(40, 2, 13, skin) + k.mitt(160, 2, 13, skin, { thumb:false }));
      s += `<g class="rg-prop">${press}${bar}</g>`;
      return s;
    },
    css:`& .c1-bheart{opacity:0;transform-box:fill-box;transform-origin:center}
&.idle .rg-armR{animation:bFlex 1.4s ease-in-out infinite}
@keyframes bFlex{0%,100%{transform:rotate(0)}50%{transform:rotate(-7deg)}}
&.idle .rg-head{animation:bKiss 2.8s ease-in-out infinite}
@keyframes bKiss{0%,30%,100%{transform:rotate(0)}45%,62%{transform:rotate(10deg) translate(4px,-1px)}}
&.idle .c1-bheart{animation:bHeart 2.8s ease-out infinite}
@keyframes bHeart{0%,52%{opacity:0;transform:translate(4px,6px) scale(.5)}60%{opacity:1;transform:translate(0,0) scale(1)}88%{opacity:0;transform:translate(-6px,-18px) scale(1.1)}100%{opacity:0}}
&.act .rg-armL,&.act .rg-armR{display:none}
&.act .rg-press{animation:bPress .9s ease-in-out infinite alternate}
@keyframes bPress{from{transform:scale(1,.86)}to{transform:scale(1,1)}}
&.act .rg-bar{animation:bBar .9s ease-in-out infinite alternate}
@keyframes bBar{from{transform:translateY(15px)}to{transform:translateY(0)}}
&.act .rg-all{animation:bSquat .9s ease-in-out infinite alternate}
@keyframes bSquat{from{transform:scale(1.03,.965)}to{transform:scale(1,1)}}`,
  });

  /* ---------- NANA DOTTIE DYNAMITE: a tiny round granny under a cumulonimbus perm. Cat-eye glasses, cardigan, knitting, a kicker's leg. ---------- */
  Rig.def('dottie', {
    expr:'happy', pose:'idle', head:[30, 26, 140, 136], shadowW:40,
    act:{ n:'is practicing kicks', prop:'football' },
    draw(k){
      const skin = '#f5c9ab', perm = '#f6f3fb', cardi = '#5dbd98', dress = '#9b80d8', pink = '#ff3f8e', e = k.expr, idle = k.pose === 'idle';
      let s = '';
      if(idle) s += k.L('M104,204 Q118,238 138,236', pink, 2.2) + k.C(146, 236, 9, pink, { sw:3.4, dx:-2, dy:-2 }) + k.L('M139,233 q7,-6 14,0 M140,239 q6,4 12,-1', '#fff', 1.4, ' opacity=".7"');
      s += k.leg('L', 91, 210, 34, 9, '#e9bd98', '#fbfaff', { sock:pink, splay:-5 }) + k.leg('R', 109, 210, 34, 9, '#e9bd98', '#fbfaff', { sock:pink, splay:5 });
      /* dress hem with polka dots, then the round cardigan */
      s += k.P('M70,190 Q100,196 130,190 L138,218 Q100,228 62,218Z', dress, { inner:[[78,206],[94,214],[110,212],[124,204],[86,198],[118,198],[102,202]].map(([x, y]) => k.dot(x, y, 2.4, '#fff')).join('') });
      s += k.P('M68,170 Q64,146 100,144 Q136,146 132,170 Q140,198 128,210 Q100,218 72,210 Q60,198 68,170Z', cardi,
        { inner:k.L('M64,200 Q100,212 136,200', sh(cardi, -.14), 2.2) + k.L('M70,176 l4,4 M66,186 l5,4 M130,176 l-4,4 M134,186 l-5,4', sh(cardi, -.12), 1.6) });
      s += k.hl(80, 158, 8, 4, .35, -25);
      s += k.P('M88,146 L100,168 L112,146 Q100,150 88,146Z', '#fff7ee', { flat:true, sw:3 }) + k.L('M100,168 V214', sh(cardi, -.3), 2.4)
        + [176, 190, 204].map(y => k.C(105, y, 2.8, pink, { flat:true, sw:2 })).join('');
      s += [[90,151],[94,155],[98,157],[102,157],[106,155],[110,151]].map(([x, y]) => k.C(x, y, 2.2, '#fff', { flat:true, sw:1.4 })).join('');
      /* cardigan pocket with the emergency tissue */
      s += k.P('M70,186 H88 L87,200 H71Z', sh(cardi, -.05), { flat:true, sw:3 }) + k.P(cloud(79, 184, 6, 4, 6, .25), '#ffffff', { flat:true, sw:2.4 });
      /* knitting: a striped scarf-in-progress hangs from the needles */
      if(idle) s += k.P('M91,182 L109,182 L111,206 L105,202 L100,208 L95,202 L89,206Z', pink, { sw:3, dx:-2, dy:-1, inner:k.L('M88,190 H112 M88,198 H112', '#fff', 3) });
      const knitL = -36, needle = (x1, y1, x2, y2) => k.L(`M${x1},${y1} L${x2},${y2}`, k.O, 5.5) + k.L(`M${x1},${y1} L${x2},${y2}`, '#e0b060', 2.6) + k.C(x1, y1, 3.2, pink, { flat:true, sw:2 });
      if(idle){
        s += k.arm('L', 73, 158, 32, 9, skin, { sleeve:cardi, ang:knitL, holds:W(73, 158, knitL, needle(118, 165, 92, 190)) });
        s += k.arm('R', 127, 158, 32, 9, skin, { sleeve:cardi, ang:-knitL, holds:W(127, 158, knitL, needle(82, 165, 108, 190)) });
      } else {
        const dauber = k.R(123, 180, 12, 24, 5, '#ffd23a', { sw:3.2, dx:-1.5, dy:-1.5 }) + k.R(124, 202, 10, 8, 3, pink, { flat:true, sw:2.6 }) + k.mitt(129, 193, 9.75, skin);
        s += k.arm('L', 73, 158, 32, 9, skin, { sleeve:cardi }) + k.arm('R', 127, 158, 32, 9, skin, { sleeve:cardi, holds:dauber });
      }
      /* the head: one enormous blue-rinse cloud, the face peeking out under it */
      const lens = (x, y, d) => `M${x - 9*d},${y - 7} Q${x},${y - 10} ${x + 9*d},${y - 9} L${x + 15*d},${y - 14} Q${x + 14*d},${y + 3} ${x + 7*d},${y + 8} Q${x},${y + 11} ${x - 7*d},${y + 7} Q${x - 11*d},${y + 1} ${x - 9*d},${y - 7}Z`;
      const head = k.P(cloud(100, 90, 58, 44, 15, .2), perm, { shd:'#cfc5ee' }) + k.hl(78, 62, 14, 7, .7, -20)
        + k.E(100, 120, 29, 28, skin)
        + k.P('M70,110 Q64,94 78,90 Q80,80 92,84 Q100,76 108,84 Q120,80 122,90 Q136,94 130,110 Q124,100 114,102 Q106,94 100,100 Q94,94 86,102 Q76,100 70,110Z', perm, { sw:3.8, shd:'#cfc5ee' })
        + k.eye(88, 120, 6.5, 7.5, { expr:e, lid:skin, look:[0, 1] }) + k.eye(112, 120, 6.5, 7.5, { expr:e, lid:skin, look:[0, 1] })
        + `<path d="${lens(88, 120, -1)}" fill="#bfe4ff" fill-opacity=".28" stroke="${pink}" stroke-width="3.4" stroke-linejoin="round"/><path d="${lens(112, 120, 1)}" fill="#bfe4ff" fill-opacity=".28" stroke="${pink}" stroke-width="3.4" stroke-linejoin="round"/>`
        + k.L('M96,114 Q100,111 104,114', pink, 3) + k.dot(74, 107, 1.8, '#fff') + k.dot(126, 107, 1.8, '#fff')
        + k.L('M73,108 Q62,132 82,150 M127,108 Q138,132 118,150', '#e8b830', 1.8, ' stroke-dasharray="1.5 3"')
        + k.brow(88, 104, 11, 'L', { expr:e, col:'#9a8db0', t:3.8 }) + k.brow(112, 104, 11, 'R', { expr:e, col:'#9a8db0', t:3.8 })
        + k.E(100, 130, 4.5, 4, sh(skin, -.05), { sw:3, dx:-1, dy:-1 })
        + k.mouth(100, 138, 8, { expr:e }) + k.L('M78,134 q-2,4 0,8 M122,134 q2,4 0,8', sh(skin, -.2), 1.6)
        + k.blush(78, 131, 6, .4) + k.blush(122, 131, 6, .4);
      s += k.g('rg-head', 100, 146, head);
      /* activity: practice field goals off a tee, without putting the knitting down */
      s += `<g class="rg-prop">${k.P('M126,248 L130,240 H138 L142,248Z', '#ff8a2a', { flat:true, sw:2.6 })}<g class="rg-ball"><g transform="rotate(-25 134 231)">${k.E(134, 231, 11, 7, '#a65a2c', { sw:3.2, dx:-1.5, dy:-1.5 })}${k.L('M129,231 H139 M131,229 v4 M134,229 v4 M137,229 v4', '#fff', 1.4)}</g></g></g>`;
      return s;
    },
    css:`&.idle .rg-armL,&.act .rg-armL{animation:dKnitL .32s ease-in-out infinite alternate}
@keyframes dKnitL{from{transform:rotate(-36deg)}to{transform:rotate(-29deg)}}
&.idle .rg-armR,&.act .rg-armR{animation:dKnitR .32s ease-in-out infinite alternate-reverse}
@keyframes dKnitR{from{transform:rotate(36deg)}to{transform:rotate(29deg)}}
&.idle .rg-head{animation:dHum 3s ease-in-out infinite}
@keyframes dHum{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}
& .rg-ball{transform-box:fill-box;transform-origin:center}
&.act .rg-legR{animation:dKick 1.6s ease-in infinite}
@keyframes dKick{0%,26%{transform:rotate(0)}32%{transform:rotate(14deg)}40%{transform:rotate(-64deg)}52%{transform:rotate(-44deg)}70%,100%{transform:rotate(0)}}
&.act .rg-ball{animation:dBall 1.6s linear infinite}
@keyframes dBall{0%,37%{transform:none;opacity:1}72%{transform:translate(58px,-150px) rotate(-540deg);opacity:0}73%,92%{transform:none;opacity:0}100%{opacity:1}}
&.act .rg-head{animation:dHead 1.6s ease-in-out infinite}
@keyframes dHead{0%,30%,70%,100%{transform:rotate(0)}42%,58%{transform:rotate(-8deg)}}`,
  });

  /* ---------- GENTLE GERALD PLUMB: an enormous soft pear in whites, a tiny worried face, a toque like a chimney, oven mitts, flour everywhere. ---------- */
  Rig.def('gerald', {
    expr:'worried', pose:'idle', head:[48, 12, 104, 104], shadowW:54,
    act:{ n:'is baking', prop:'scones' },
    draw(k){
      const skin = '#f8d3bf', coat = '#f7f1e4', apron = '#7ea7dc', mitt = '#ef6a3a', pants = '#5b6176', e = k.expr, idle = k.pose === 'idle';
      let s = '';
      s += k.leg('L', 86, 220, 24, 15, pants, '#4a3a4a', { splay:-5 }) + k.leg('R', 114, 220, 24, 15, pants, '#4a3a4a', { splay:5 });
      /* the pear */
      s += k.P('M84,104 Q100,98 116,104 Q136,116 146,152 Q166,204 140,228 Q100,242 60,228 Q34,204 54,152 Q64,116 84,104Z', coat, { shd:'#d9d0e2' })
        + k.hl(66, 166, 6, 16, .6, 18) + [[84,118],[84,130],[116,118],[116,130]].map(([x, y]) => k.C(x, y, 2.6, '#e3d8c4', { flat:true, sw:2 })).join('');
      /* apron: bib, straps, flour handprints, a pocket with a whisk */
      s += k.L('M84,128 L90,108 M116,128 L110,108', apron, 4);
      s += k.P('M82,126 H118 L122,152 Q140,196 134,224 Q100,236 66,224 Q60,196 78,152Z', apron, {
        inner:k.F('M78,190 q6,-8 12,-2 q8,-2 6,8 q4,8 -6,8 q-8,4 -10,-4 q-6,-4 -2,-10Z', '#fff', ' opacity=".8"') + k.F('M110,140 q5,-5 9,0 q4,4 -2,7 q-6,3 -7,-7Z', '#fff', ' opacity=".75"')
          + k.F('M94,214 q4,-4 8,0 q3,4 -3,5 q-5,1 -5,-5Z', '#fff', ' opacity=".7"') + k.L('M72,206 l-3,-8 M76,204 l-1,-9 M80,204 l1,-9', '#fff', 2.4, ' opacity=".8"') });
      s += k.L('M120,176 L126,150', '#2a1a33', 6) + k.L('M120,176 L126,150', '#c08040', 3) + k.E(127, 143, 6, 10, 'none', { flat:true, sw:2.6 }) + k.L('M127,134 V152 M124,136 q3,8 0,15 M130,136 q-3,8 0,15', '#8a90a0', 1.4);
      s += k.P('M106,174 H134 L132,196 H108Z', sh(apron, -.06), { flat:true, sw:3 }) + k.L('M110,180 H130', '#fff', 1.6, ' stroke-dasharray="2 3" opacity=".7"');
      /* orange neckerchief */
      s += k.P('M86,104 Q100,112 114,104 L111,116 Q100,121 89,116Z', mitt, { sw:3.4, dx:-1.5, dy:-1.5 }) + k.P('M96,116 L104,116 L102,126 L98,126Z', mitt, { flat:true, sw:2.8 });
      /* arms: hands wringing in their oven mitts */
      const mittDeco = side => { const hx = side === 'L' ? 74 : 126; return k.R(hx - 9, 160, 18, 7, 3, '#fff7ea', { flat:true, sw:2.6 }) + k.L(`M${hx - 6},${168} l9,9 M${hx - 1},${166} l8,8 M${hx - 8},${174} l6,6`, sh(mitt, -.22), 1.4); };
      const ang = idle ? -30 : undefined, sleeve = '#e6dcc6';
      s += k.arm('L', 76, 132, 36, 12, coat, { sleeve, skin:mitt, hr:12, ang, holds:mittDeco('L') }) + k.arm('R', 124, 132, 36, 12, coat, { sleeve, skin:mitt, hr:12, ang:idle ? 30 : undefined, holds:mittDeco('R') });
      /* tiny head, enormous hat */
      const head = k.E(75, 86, 4.5, 6, skin, { sw:3.4, dx:-1, dy:-1 }) + k.E(125, 86, 4.5, 6, skin, { sw:3.4, dx:-1, dy:-1 })
        + k.P(cloud(78, 70, 6, 6, 5, .25), '#8a5a3a', { sw:3, flat:true }) + k.P(cloud(122, 70, 6, 6, 5, .25), '#8a5a3a', { sw:3, flat:true })
        + k.P('M76,80 Q76,60 100,60 Q124,60 124,80 Q126,100 116,106 Q100,112 84,106 Q74,100 76,80Z', skin)
        + k.P('M77,56 Q70,32 73,12 L127,12 Q130,32 123,56Z', '#ffffff', { shd:'#d8d4e4', inner:k.L('M88,16 Q86,36 88,54 M100,16 V54 M112,16 Q114,36 112,54', '#c9c4d8', 2) })
        + k.P(cloud(100, 4, 33, 14, 9, .2), '#ffffff', { shd:'#d8d4e4' }) + k.hl(86, -2, 9, 4, .8, -15)
        + k.R(73, 50, 54, 14, 6, '#ffffff', { sw:4, dx:-2, dy:-2, shd:'#d8d4e4' })
        + k.eye(91, 84, 4.8, 5.8, { expr:e, lid:skin, look:[0, 1] }) + k.eye(109, 84, 4.8, 5.8, { expr:e, lid:skin, look:[0, 1] })
        + k.brow(91, 75, 9, 'L', { expr:e, col:'#8a5a3a', t:3.6 }) + k.brow(109, 75, 9, 'R', { expr:e, col:'#8a5a3a', t:3.6 })
        + k.E(100, 91, 3, 2.5, sh(skin, -.08), { flat:true, sw:2.4 })
        + k.mouth(100, 97, 6.5, { expr:e }) + k.blush(83, 95, 6, .5) + k.blush(117, 95, 6, .5)
        + k.F('M108,66 q-3,4 0,6 q3,-2 0,-6Z', '#fff', ' opacity=".9"') + k.sweat(124, 68);
      s += k.g('rg-head', 100, 108, head);
      /* activity: offering a steaming tray of scones, terribly sorry about it */
      const scone = (x, y) => k.P(`M${x - 11},${y + 4} Q${x - 12},${y - 10} ${x},${y - 11} Q${x + 12},${y - 10} ${x + 11},${y + 4} Q${x},${y + 7} ${x - 11},${y + 4}Z`, '#e9b464', { sw:3.2, dx:-2, dy:-2 })
        + k.dot(x - 4, y - 3, 1.8, '#5a2a2a') + k.dot(x + 4, y - 1, 1.8, '#5a2a2a') + k.dot(x + 1, y - 7, 1.4, '#fff');
      s += `<g class="rg-prop">${k.E(100, 160, 46, 9, '#d9dde8', { sw:3.8, dx:-2, dy:-2 })}${k.E(100, 158, 38, 5, '#eef0f6', { flat:true, sw:2 })}${scone(80, 151)}${scone(120, 151)}${scone(100, 146)}<g class="rg-steam">${k.L('M84,138 q-4,-5 0,-9 t0,-9 M100,132 q-4,-5 0,-9 t0,-9 M116,138 q-4,-5 0,-9 t0,-9', '#ffffff', 2.4, ' opacity=".85"')}</g></g>`;
      return s;
    },
    css:`&.idle .rg-armL{animation:gWringL .5s ease-in-out infinite alternate}
@keyframes gWringL{from{transform:rotate(-30deg)}to{transform:rotate(-22deg)}}
&.idle .rg-armR{animation:gWringR .5s ease-in-out infinite alternate-reverse}
@keyframes gWringR{from{transform:rotate(30deg)}to{transform:rotate(22deg)}}
&.idle .rg-head,&.act .rg-head{animation:gBow 3s ease-in-out infinite}
@keyframes gBow{0%,55%,100%{transform:none}65%,82%{transform:translateY(5px) rotate(-6deg)}}
&.idle .rg-all{animation:gBowB 3s ease-in-out infinite}
@keyframes gBowB{0%,55%,100%{transform:none}65%,82%{transform:scale(1.03,.96)}}
&.act .rg-prop{animation:gOffer 1.1s ease-in-out infinite alternate}
@keyframes gOffer{from{transform:translateY(0)}to{transform:translateY(-7px)}}
&.act .rg-armL{animation:gOfL 1.1s ease-in-out infinite alternate}
@keyframes gOfL{from{transform:rotate(-30deg)}to{transform:translateY(-7px) rotate(-30deg)}}
&.act .rg-armR{animation:gOfR 1.1s ease-in-out infinite alternate}
@keyframes gOfR{from{transform:rotate(30deg)}to{transform:translateY(-7px) rotate(30deg)}}
&.act .rg-steam{animation:gSteam 1.4s ease-in-out infinite}
@keyframes gSteam{0%{transform:translateY(4px);opacity:0}40%{opacity:.9}100%{transform:translateY(-8px);opacity:0}}`,
  });

  /* ---------- PIZZA PETE MARINARA: all forward lean, backwards cap, a stack of boxes on one palm, speed lines on his sneakers. ---------- */
  Rig.def('pete', {
    expr:'grin', pose:'idle', head:[66, 24, 96, 100], shadowW:44,
    act:{ n:'is tossing dough', prop:'dough' },
    draw(k){
      const skin = '#e6b088', shirt = '#2fa463', red = '#e23b2e', pants = '#33416d', hair = '#2b1d1f', box = '#ecca8e', e = k.expr, idle = k.pose === 'idle';
      let s = '';
      /* speed lines */
      s += k.L('M60,226 H36 M56,236 H24 M62,244 H44 M62,150 H44 M58,160 H38', k.O, 3);
      s += k.leg('L', 92, 178, 64, 10, pants, red, { splay:-12 }) + k.leg('R', 108, 178, 64, 10, pants, red, { splay:6 });
      s += k.L('M72,240 h10 M114,240 h10', '#fff', 2.4);
      /* leaning polo */
      s += k.P('M86,130 Q90,116 108,114 Q128,114 132,128 L122,180 Q102,186 84,180Z', shirt, { inner:k.L('M128,132 L120,180', sh(shirt, -.14), 2.4) });
      s += k.P('M100,115 L109,127 L106,114Z', red, { flat:true, sw:2.6 }) + k.P('M120,114 L111,127 L113,114Z', red, { flat:true, sw:2.6 });
      s += k.P('M90,140 L108,140 L99,158Z', '#ffd23a', { flat:true, sw:2.6 }) + k.L('M90,140 L108,140', '#c8803a', 4) + k.dot(96, 145, 2.2, red) + k.dot(102, 146, 2.2, red) + k.dot(99, 151, 1.8, red);
      s += k.L('M84,176 Q103,183 122,176', k.O, 5);
      /* arms: the left swings back, the right balances THE STACK */
      const boxes = `<g class="c1-pbox">${[[0,0],[3,-9],[-2,-18],[2,-27]].map(([o, dy], i) => k.R(153 + o, 96 + dy, 36, 9, 2, box, { sw:3, dx:-1.5, dy:-1.5 }) + k.L(`M${158 + o},${100.5 + dy} h${i === 3 ? 10 : 26}`, i === 3 ? red : sh(box, -.2), 1.6)).join('')}${k.C(178, 72, 4, red, { flat:true, sw:2 })}${k.L('M164,62 q-3,-5 0,-9 M174,60 q-3,-5 0,-9', '#fff', 2.2, ' opacity=".9"')}</g>`;
      const dough = `<g class="rg-prop">${k.L('M130,180 v12', k.O, 6)}${k.L('M130,180 v12', skin, 3)}<g transform="translate(130 204) scale(1 .32)"><g class="rg-dough">${k.C(0, 0, 28, '#f4dca0', { sw:5, dx:-3, dy:-3 })}${k.C(0, 0, 18, '#f6e6bc', { flat:true, sw:0 })}${[[8,6],[-10,4],[2,-12],[-6,12]].map(([x, y]) => k.dot(x, y, 3, '#fff')).join('')}</g></g></g>`;
      if(idle){
        s += k.arm('L', 92, 128, 46, 9, skin, { sleeve:shirt, ang:30 }) + k.arm('R', 128, 126, 40, 9, skin, { sleeve:shirt, ang:96, holds:W(128, 126, -96, boxes) + dough });
      } else s += k.arm('L', 92, 128, 46, 9, skin, { sleeve:shirt }) + k.arm('R', 128, 126, 40, 9, skin, { sleeve:shirt, holds:dough });
      /* the head: forward, grinning, cap on backwards */
      const head = k.P(cloud(86, 82, 7, 9, 5, .25), hair, { sw:3, flat:true }) + k.P(cloud(142, 82, 7, 9, 5, .25), hair, { sw:3, flat:true })
        + k.E(82, 90, 6, 8, skin, { sw:3.6, dx:-1.5, dy:-1.5 }) + k.E(146, 90, 6, 8, skin, { sw:3.6, dx:-1.5, dy:-1.5 })
        + k.P('M84,80 Q84,54 114,54 Q144,54 144,80 Q146,104 134,112 Q114,122 94,112 Q82,104 84,80Z', skin)
        + k.P('M86,74 L91,74 L89,94 L85,92Z', hair, { flat:true, sw:2.4 })
        + k.P('M88,68 Q66,60 52,68 Q54,80 86,77Z', sh(red, -.08), { sw:3.8, dx:-2, dy:-2 })
        + k.P('M82,74 Q80,42 114,40 Q148,42 146,74 Q114,62 82,74Z', red, { inner:k.L('M114,41 V66 M98,44 Q94,56 96,68 M130,44 Q134,56 132,68', sh(red, -.2), 1.8) }) + k.hl(98, 50, 8, 4, .4, -20)
        + k.P('M104,70 Q106,58 112,61 Q115,54 120,61 Q126,59 124,70Z', hair, { flat:true, sw:2.6 }) + k.L('M103,70 H125', '#a82a20', 3)
        + k.C(114, 41, 3.5, red, { flat:true, sw:2.4 })
        + k.eye(101, 88, 8, 9.5, { expr:e, lid:skin, look:[3, 0] }) + k.eye(126, 88, 8, 9.5, { expr:e, lid:skin, look:[3, 0] })
        + k.brow(101, 76, 13, 'L', { expr:e, col:hair, t:5.5 }) + k.brow(126, 76, 13, 'R', { expr:e, col:hair, t:5.5 })
        + k.P('M115,90 Q107,94 108,101 Q110,106 117,104 Q122,101 119,94Z', sh(skin, -.05), { sw:3.4, dx:-1.5, dy:-1.5 })
        + k.mouth(114, 106, 13, { expr:e }) + k.blush(94, 102, 6) + k.blush(136, 102, 6);
      s += k.g('rg-head', 114, 116, head);
      /* activity: the boxes go down on the curb */
      s += `<g class="rg-prop">${[[0,0],[2,-10],[-1,-20]].map(([o, dy]) => k.R(146 + o, 234 + dy, 38, 10, 2, box, { sw:3, dx:-1.5, dy:-1.5 })).join('')}</g>`;
      return s;
    },
    css:`&.idle .rg-all{animation:pBounce .34s ease-in-out infinite alternate}
@keyframes pBounce{from{transform:translateY(0) scale(1.02,.98)}to{transform:translateY(-6px) scale(.99,1.02)}}
&.idle .rg-armR{animation:pTray .68s ease-in-out infinite alternate}
@keyframes pTray{from{transform:rotate(-93deg)}to{transform:rotate(-100deg)}}
&.walk .rg-armR{animation:pTray .44s ease-in-out infinite alternate}
&.idle .rg-head{animation:pHead .68s ease-in-out infinite alternate}
@keyframes pHead{from{transform:rotate(-2deg)}to{transform:rotate(3deg)}}
&.act .c1-pbox{display:none}
&.act .rg-armR{animation:pSpinA .45s ease-in-out infinite alternate}
@keyframes pSpinA{from{transform:rotate(-146deg)}to{transform:rotate(-158deg)}}
&.act .rg-dough{animation:pSpin .4s linear infinite}
@keyframes pSpin{to{transform:rotate(360deg)}}
&.act .rg-head{animation:pLook .9s ease-in-out infinite alternate}
@keyframes pLook{from{transform:rotate(-4deg)}to{transform:rotate(2deg)}}`,
  });

  /* ---------- SHERIFF DALE "SPEED TRAP" BISCUIT (+ Biscuit the beagle): a belly with a badge, a hat with a star, mirrored aviators, a walrus mustache. ---------- */
  Rig.def('dale', {
    expr:'smug', pose:'idle', head:[38, 0, 148, 148], shadowW:74,
    act:{ n:'is running a speed trap', prop:'radar' },
    draw(k){
      const skin = '#e9ae8a', shirt = '#d9bc7a', pants = '#5b4632', hat = '#8a5a34', gold = '#ffcc33', stache = '#a6948a', e = k.expr;
      const tan = '#d08a44', dark = '#3a2a30', white = '#fffaf2', ear = '#8a5228';
      let s = '';
      s += k.leg('L', 98, 210, 34, 16, pants, '#4a2c1c', { splay:-4 }) + k.leg('R', 126, 210, 34, 16, pants, '#4a2c1c', { splay:4 });
      s += k.P('M68,196 Q112,214 156,196 L156,214 Q112,228 68,214Z', pants, { flat:true, sw:4 });
      /* THE BELLY */
      s += k.P('M80,126 Q82,114 98,112 H126 Q142,114 144,126 Q170,152 166,182 Q162,208 112,210 Q62,208 58,182 Q54,152 80,126Z', shirt,
        { inner:k.L('M112,122 Q122,162 112,206', sh(shirt, -.16), 2.2) + k.L('M84,154 H104 M120,154 H140', sh(shirt, -.16), 2) });
      s += k.hl(84, 164, 10, 18, .3, 20) + [140, 160, 180, 198].map(y => k.C(112 + Math.sin((y - 120)/86*Math.PI)*9, y, 2.6, '#f4e4b8', { flat:true, sw:2 })).join('');
      s += k.P('M108,113 L116,113 L119,136 L112,143 L105,136Z', '#6b3a28', { flat:true, sw:3 }) + k.P('M98,112 L110,122 L108,112Z', shirt, { flat:true, sw:2.8 }) + k.P('M126,112 L114,122 L116,112Z', shirt, { flat:true, sw:2.8 });
      s += k.P(star(92, 142, 12, 5.5), gold, { sw:3.2, dx:-1.5, dy:-1.5 }) + k.C(92, 142, 2.4, '#e8a020', { flat:true, sw:1.4 });
      s += k.R(122, 136, 22, 8, 2, '#3a2a30', { flat:true, sw:2.4 }) + `<text x="133" y="142.5" font-size="6.5" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" fill="${gold}">DALE</text>`;
      s += k.L('M64,200 Q112,220 160,200', k.O, 12) + k.L('M64,200 Q112,220 160,200', '#4a2c1c', 7) + k.R(99, 202, 26, 15, 5, gold, { sw:3.4, dx:-1.5, dy:-1.5 }) + k.R(105, 206, 14, 7, 2, '#e8a020', { flat:true, sw:1.8 });
      /* arms: thumbs hooked in the belt, the act arm aims the radar gun */
      const gun = `<g class="rg-prop">${W(144, 132, -150, k.R(156, 70, 32, 14, 4, '#3a3a4a', { sw:3.4, dx:-1.5, dy:-1.5 }) + k.P('M188,72 L198,66 V92 L188,86Z', gold, { sw:3, dx:-1, dy:-1 }) + k.R(158, 59, 18, 11, 2, '#9ff0a0', { flat:true, sw:2.4 }) + `<text x="167" y="67.6" font-size="7.5" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" fill="#1a4a2a">88</text>` + k.dot(184, 76, 2.2, '#ff3a3a') + k.mitt(170, 87, 12.75, skin))}</g>`;
      const idle = k.pose === 'idle';
      s += k.arm('L', 80, 132, 56, 13, skin, { sleeve:shirt, ang:idle ? -6 : undefined });
      s += k.arm('R', 144, 132, 56, 13, skin, { sleeve:shirt, ang:idle ? -6 : undefined, holds:gun });
      /* the head: peers over the aviators when something surprising happens */
      const rev = ['shock', 'worried', 'sad', 'sleepy', 'happy'].includes(e), ey = rev ? 85 : 90, gy = rev ? 8 : 0, by = rev ? 70 : 73;
      const lensL = 'M84,84 Q84,80 92,80 H107 Q111,80 110,86 Q109,100 99,102 Q87,102 84,92Z', lensR = 'M140,84 Q140,80 132,80 H117 Q113,80 114,86 Q115,100 125,102 Q137,102 140,92Z';
      const mirror = `<rect x="80" y="93" width="64" height="5" fill="#ffb347"/><rect x="80" y="98" width="64" height="6" fill="#e0603a"/>` + k.L('M88,96 L100,82 M93,99 L104,86 M118,96 L130,82 M123,99 L134,86', '#fff', 2.4, ' opacity=".8"');
      const shades = `<g transform="translate(0 ${gy})${rev ? ' rotate(-3 112 90)' : ''}">${k.L('M84,86 L79,92 M140,86 L145,92', k.O, 3)}${k.P(lensL, '#4fb4e6', { sw:3.6, dx:-2, dy:-2, inner:mirror })}${k.P(lensR, '#4fb4e6', { sw:3.6, dx:-2, dy:-2, inner:mirror })}${k.L('M110,83 Q112,80 114,83', k.O, 3.2)}</g>`;
      const head = k.E(79, 94, 6, 8, skin, { sw:3.6, dx:-1.5, dy:-1.5 }) + k.E(145, 94, 6, 8, skin, { sw:3.6, dx:-1.5, dy:-1.5 })
        + k.P('M80,86 Q80,58 112,58 Q144,58 144,86 Q150,122 136,132 Q112,144 88,132 Q74,122 80,86Z', skin)
        + k.L('M84,64 Q86,74 82,82 M140,64 Q138,74 142,82', '#b9aca4', 5)
        + k.eye(99, ey, 8, 8.5, { expr:e, lid:skin }) + k.eye(125, ey, 8, 8.5, { expr:e, lid:skin })
        + shades
        + k.brow(98, by, 18, 'L', { expr:e, col:'#857468', t:7 }) + k.brow(126, by, 18, 'R', { expr:e, col:'#857468', t:7 })
        + k.E(112, 108, 8, 7, sh(skin, -.08), { sw:3.4, dx:-1.5, dy:-1.5 }) + k.hl(109, 105, 2.5, 2, .6)
        + k.mouth(112, 131, 9, { expr:e })
        + k.P('M112,112 Q98,108 88,114 Q78,122 80,134 Q88,126 95,127 Q102,122 108,125 Q112,121 116,125 Q122,122 129,127 Q136,126 144,134 Q146,122 136,114 Q126,108 112,112Z', stache,
          { sw:3.6, dx:-2, dy:-2, inner:k.L('M92,118 l-4,8 M100,116 l-3,8 M124,116 l3,8 M132,118 l4,8', sh(stache, -.2), 1.4) })
        + k.blush(90, 118, 6, .3) + k.blush(134, 118, 6, .3) + k.sweat(146, 76)
        /* the hat */
        + k.P('M82,52 Q80,20 94,8 Q112,16 130,8 Q144,20 142,52Z', hat, { inner:k.L('M112,14 V40', sh(hat, -.18), 2) })
        + k.P('M82,42 Q112,48 142,42 L142,52 Q112,58 82,52Z', '#4a2c1c', { flat:true, sw:3 })
        + k.P('M42,48 Q38,36 50,38 Q80,56 112,54 Q144,56 174,38 Q186,36 182,48 Q172,66 112,66 Q52,66 42,48Z', hat) + k.hl(70, 52, 12, 3, .35, 8)
        + k.P(star(112, 28, 10, 4.5), gold, { sw:3, dx:-1, dy:-1 }) + k.spark(124, 18, 4, '#fff');
      s += k.g('rg-head', 112, 132, head);
      /* BISCUIT: a beagle, sitting, extremely good */
      const dogHead = k.P('M64,176 Q74,180 73,194 Q71,201 66,197 Q64,186 61,178Z', ear, { sw:3.2, flat:true })
        + k.E(54, 184, 16, 14, tan, { sw:4 }) + k.F('M53,171 Q51,180 55,190 Q60,180 57,171Z', white)
        + k.E(62, 193, 11, 8, white, { sw:3.2, dx:-1.5, dy:-1.5 }) + k.E(70, 189, 4.5, 3.5, '#2a1a28', { flat:true, sw:2 }) + k.dot(68.8, 187.8, 1.3, '#fff')
        + k.P('M61,198 Q62,207 66,206 Q70,204 68,198Z', '#ff7a8a', { flat:true, sw:2.2 }) + k.L('M56,197 Q62,200 68,197', k.O, 2)
        + k.dot(49, 182, 3.6, k.O) + k.dot(48, 180.8, 1.3, '#fff') + k.dot(60, 180, 3.6, k.O) + k.dot(59, 178.8, 1.3, '#fff')
        + k.P('M42,175 Q31,180 33,197 Q35,207 42,203 Q46,192 46,179Z', ear, { sw:3.4, dx:-1.5, dy:-1.5 })
        + `<g class="rg-prop">${k.C(70, 201, 6.5, '#d8f04a', { sw:3, dx:-1, dy:-1 })}${k.L('M65,198 q5,4 10,1', '#fff', 1.4)}</g>`;
      const dog = k.g('rg-tail', 24, 232, k.hose([[24,232],[8,214],[16,196]], tan, 5) + k.C(16, 195, 4.5, white, { sw:2.6, flat:true }))
        + k.P('M24,246 Q16,222 30,206 Q44,194 60,200 Q72,210 70,230 Q70,242 64,246Z', tan, { inner:`<ellipse cx="28" cy="222" rx="13" ry="17" fill="${dark}"/><ellipse cx="64" cy="224" rx="10" ry="20" fill="${white}"/>` })
        + k.P('M22,246 Q18,230 32,228 Q46,230 44,246Z', tan, { sw:3.4, dx:-1.5, dy:-1.5 }) + k.E(40, 245, 8, 3.5, white, { sw:2.8, flat:true })
        + k.R(52, 222, 9, 25, 4, white, { sw:3.2, dx:-1, dy:-1 }) + k.R(62, 224, 9, 23, 4, white, { sw:3.2, dx:-1, dy:-1 })
        + k.L('M47,200 Q58,207 69,200', '#e0383a', 5) + k.P(star(58, 210, 5, 2.2), gold, { flat:true, sw:1.8 })
        + k.g('rg-dogh', 56, 200, dogHead);
      s += `<g transform="translate(6 0)">${k.g('rg-dog', 44, 246, dog)}</g>`;
      return s;
    },
    css:`& .rg-tail{animation:dlWag .28s ease-in-out infinite alternate}
@keyframes dlWag{from{transform:rotate(-16deg)}to{transform:rotate(18deg)}}
&.act .rg-tail{animation-duration:.13s}
&.idle .rg-head{animation:dlNod 3.6s ease-in-out infinite}
@keyframes dlNod{0%,60%,100%{transform:none}70%,85%{transform:rotate(-3deg) translateY(1px)}}
&.idle .rg-dogh{animation:dlPant 1.8s ease-in-out infinite}
@keyframes dlPant{0%,60%,100%{transform:none}70%,90%{transform:rotate(-10deg)}}
&.act .rg-armR{animation:dlAim 1.4s ease-in-out infinite}
@keyframes dlAim{0%,100%{transform:rotate(-150deg)}50%{transform:rotate(-146deg)}}
&.act .rg-dogh{animation:dlTilt .8s ease-in-out infinite alternate}
@keyframes dlTilt{from{transform:rotate(-6deg)}to{transform:rotate(8deg)}}
&.act .rg-dog{animation:dlHop .4s ease-in-out infinite alternate}
@keyframes dlHop{from{transform:none}to{transform:translateY(-6px) scale(.98,1.03)}}`,
  });

  /* ---------- TRIXIE & TRINA TWIRL: two pocket-sized cheerleaders, mirror images. Trixie in pink (left), Trina in teal (right). ---------- */
  const twin = (k, cx, m, uni, cls) => {
    const skin = '#f6caa6', hair = '#f2a93b', e = k.expr, X = dx => cx + m*dx;
    let s = '';
    s += k.leg('L', cx - 8, 200, 42, 9, skin, '#fbfaff', { sock:uni }) + k.leg('R', cx + 8, 200, 42, 9, skin, '#fbfaff', { sock:uni });
    s += k.P(`M${cx - 21},182 L${cx + 21},182 L${cx + 30},206 Q${cx},212 ${cx - 30},206Z`, uni,
      { inner:k.L(`M${cx - 10},184 L${cx - 14},210 M${cx},184 V212 M${cx + 10},184 L${cx + 14},210`, sh(uni, -.2), 2) + k.L(`M${cx - 32},202 Q${cx},209 ${cx + 32},202`, '#fff', 3) });
    s += k.P(`M${cx - 19},142 Q${cx},136 ${cx + 19},142 L${cx + 21},186 Q${cx},190 ${cx - 21},186Z`, uni, { inner:k.L(`M${cx - 20},148 L${cx},163 L${cx + 20},148`, '#fff', 4) })
      + `<text x="${cx}" y="183" font-size="15" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" fill="#fff" stroke="${k.O}" stroke-width="1">T</text>`;
    /* arms with pom-poms; mirrored: the outer arm is up in idle */
    const pom = side => { const hx = cx + (side === 'L' ? -17 - 2 : 17 + 2), hy = 146 + 34 + 6; return k.P(cloud(hx, hy, 14, 14, 12, .3), uni, { sw:3.6, dx:-3, dy:-3 }) + k.L(`M${hx - 8},${hy - 6} l5,4 M${hx + 7},${hy - 7} l-4,5 M${hx},${hy + 9} v-6 M${hx - 9},${hy + 5} l5,-3 M${hx + 9},${hy + 4} l-5,-2`, '#fff', 1.8, ' opacity=".7"'); };
    const P = Rig.POSES[k.pose] || Rig.POSES.idle, outer = m > 0 ? 'L' : 'R';
    const angOf = side => k.pose === 'idle' ? (side === outer ? 150 : 18) : (m > 0 ? P[side === 'L' ? 0 : 1] : P[side === 'L' ? 1 : 0]);
    s += k.arm('L', cx - 17, 146, 34, 8, skin, { ang:angOf('L'), hand:false, holds:pom('L') }) + k.arm('R', cx + 17, 146, 34, 8, skin, { ang:angOf('R'), hand:false, holds:pom('R') });
    /* head: ponytail fountain, swooping bangs, a bow the size of a head */
    const bx = X(2), bw = 15;
    const head = k.P(`M${X(6)},78 Q${X(2)},38 ${X(-22)},30 Q${X(-46)},28 ${X(-48)},54 Q${X(-46)},70 ${X(-38)},80 Q${X(-40)},58 ${X(-28)},52 Q${X(-12)},50 ${X(-6)},82Z`, hair,
        { sw:4, inner:k.L(`M${X(-6)},70 Q${X(-14)},44 ${X(-32)},40 M${X(-40)},48 Q${X(-44)},58 ${X(-40)},70`, sh(hair, -.2), 1.8) })
      + k.E(cx, 106, 30, 28, skin)
      + k.P(`M${cx - 31},108 Q${cx - 33},74 ${cx},74 Q${cx + 33},74 ${cx + 31},108 Q${cx + 27},92 ${cx + 15},88 Q${X(4)},98 ${X(-12)},86 Q${cx - 26},92 ${cx - 31},108Z`, hair) + k.hl(X(-14), 80, 8, 3, .45, -m*15)
      + k.P(`M${bx},72 Q${bx - bw},56 ${bx - bw - 3},70 Q${bx - bw},82 ${bx},72Z`, uni, { sw:3.4, dx:-1.5, dy:-1.5 }) + k.P(`M${bx},72 Q${bx + bw},56 ${bx + bw + 3},70 Q${bx + bw},82 ${bx},72Z`, uni, { sw:3.4, dx:-1.5, dy:-1.5 }) + k.C(bx, 72, 4.5, uni, { flat:true, sw:3 })
      + k.eye(cx - 11, 108, 7, 8.5, { expr:e, lid:skin, look:[m*-1, 0] }) + k.eye(cx + 11, 108, 7, 8.5, { expr:e, lid:skin, look:[m*-1, 0] })
      + k.L(`M${cx - 18},104 l-4,-3 M${cx - 18},108 l-5,0 M${cx + 18},104 l4,-3 M${cx + 18},108 l5,0`, k.O, 2.2)
      + k.brow(cx - 11, 97, 10, 'L', { expr:e, col:sh(hair, -.3), t:3.5 }) + k.brow(cx + 11, 97, 10, 'R', { expr:e, col:sh(hair, -.3), t:3.5 })
      + k.L(`M${cx},112 q-2,3 1,4`, sh(skin, -.3), 2)
      + k.mouth(cx, 121, 8, { expr:e }) + k.blush(cx - 20, 118, 5.5, .45) + k.blush(cx + 20, 118, 5.5, .45)
      + [[-22, 114], [-19, 117], [-24, 118], [22, 114], [19, 117], [24, 118]].map(([x, y]) => k.dot(cx + x, y, 1, '#c8784a')).join('');
    s += k.g('rg-head', cx, 134, head);
    return k.g('rg-twin' + cls, cx, 248, s);
  };
  Rig.def('twins', {
    expr:'grin', pose:'idle', head:[8, 14, 184, 184], shadowW:92, vb:'-12 -6 224 266',
    act:{ n:'are cheering', prop:'pompoms' },
    draw(k){ return twin(k, 52, 1, '#ff5ca8', 'A') + twin(k, 148, -1, '#21bfae', 'B'); },
    css:`&.idle .rg-twinA .rg-armL{animation:twShL .42s ease-in-out infinite alternate}
@keyframes twShL{from{transform:rotate(152deg)}to{transform:rotate(128deg)}}
&.idle .rg-twinB .rg-armR{animation:twShR .42s ease-in-out infinite alternate;animation-delay:-.42s}
@keyframes twShR{from{transform:rotate(-152deg)}to{transform:rotate(-128deg)}}
&.idle .rg-twinA .rg-head{animation:twTilt .84s ease-in-out infinite alternate}
&.idle .rg-twinB .rg-head{animation:twTilt .84s ease-in-out infinite alternate-reverse}
@keyframes twTilt{from{transform:rotate(-5deg)}to{transform:rotate(5deg)}}
&.act .rg-twinA,&.act .rg-twinB{animation:twJump .8s cubic-bezier(.3,0,.5,1) infinite}
@keyframes twJump{0%,100%{transform:scale(1.06,.92)}18%{transform:none}48%{transform:translateY(-32px)}78%{transform:none}90%{transform:scale(1.06,.92)}}
&.act .rg-armL{animation:twUpL .4s ease-in-out infinite alternate}
@keyframes twUpL{from{transform:rotate(148deg)}to{transform:rotate(168deg)}}
&.act .rg-armR{animation:twUpR .4s ease-in-out infinite alternate}
@keyframes twUpR{from{transform:rotate(-148deg)}to{transform:rotate(-168deg)}}
&.act .rg-legL{animation:twKL .8s ease-in-out infinite}
@keyframes twKL{0%,20%,80%,100%{transform:none}48%{transform:rotate(26deg)}}
&.act .rg-legR{animation:twKR .8s ease-in-out infinite}
@keyframes twKR{0%,20%,80%,100%{transform:none}48%{transform:rotate(-26deg)}}`,
  });
}
