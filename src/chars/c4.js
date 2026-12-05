/* ===== v3 characters: the RIVAL-TOWN CAPTAINS (Season 1 + Season 2 Night League) =====
   One captain per rival town, drawn through the Rig (see docs/ART_DIRECTION.md). Ids are cap_<rivalId>.
   Each wears / carries the town's colours (RIVALS / S2_RIVALS col) and one small football detail. */

/* ---------- shared helpers (C4_ prefix: global scope is shared with the other char files) ---------- */
/* pose angle the rig will use for an arm */
const C4_pa = (k, side, ang) => ang ?? (Rig.POSES[k.pose] || [14, 14])[side === 'L' ? 0 : 1];
/* draw something held in a hand that stays upright whatever the arm pose: fn(handX, handY, handWorldY) */
const C4_up = (k, side, sx, sy, len, ang, fn) => {
  const L = side === 'L', hx = sx + (L ? -2 : 2), hy = sy + len + 3, a = C4_pa(k, side, ang), t = (L ? a : -a)*Math.PI/180;
  const wy = sy + (hx - sx)*Math.sin(t) + (hy - sy)*Math.cos(t);
  return `<g transform="rotate(${L ? -a : a} ${hx} ${hy})">${fn(hx, hy, wy)}</g>`;
};
/* a little football (s = scale, rot = degrees) */
const C4_ball = (k, x, y, s = 1, rot = 0, col = '#8a4a22', lace = '#fff') => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${k.P('M-16,0 Q0,-18 16,0 Q0,18 -16,0Z', col, { sw:Math.min(6, 3.6/s), dx:-2, dy:-2 })}${k.L('M-6,0 H6 M-3,-2.8 V2.8 M0,-2.8 V2.8 M3,-2.8 V2.8', lace, 1.8)}${k.L('M-11,-3 v6 M11,-3 v6', lace, 1.6)}</g>`;
const C4_txt = (x, y, t, size, fill, extra = '') => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" font-family="Arial Black" fill="${fill}" ${extra}>${t}</text>`;
/* a front-facing beak that opens with the expression */
const C4_beak = (k, x, y, w, col, e) => {
  const op = { shout:w*1.5, shock:w*1.1, grin:w*.9, happy:w*.7, angry:w*.45 }[e] || 0, lo = k.sh(col, -.1), ly = y + w*.5 + op; let s = '';
  if(op) s += k.P(`M${x - w*.85},${y + 1} Q${x - w*.7},${ly + w*.5} ${x},${ly + w*.4} Q${x + w*.7},${ly + w*.5} ${x + w*.85},${y + 1}Z`, '#7a1c2e', { flat:true, sw:3 }) + (e === 'shout' || e === 'grin' || e === 'happy' ? `<ellipse cx="${x}" cy="${ly + w*.1}" rx="${w*.42}" ry="${w*.24}" fill="#ff7a8a"/>` : '');
  s += k.P(`M${x - w*.7},${ly} Q${x},${ly - 3} ${x + w*.7},${ly} Q${x},${ly + w*.95} ${x - w*.7},${ly}Z`, lo, { flat:true, sw:3.2 });
  s += k.P(`M${x - w},${y} Q${x},${y - w*.55} ${x + w},${y} Q${x + w*.35},${y + w*.45} ${x},${y + w*1.05} Q${x - w*.35},${y + w*.45} ${x - w},${y}Z`, col, { sw:3.6, dx:-2, dy:-2 }) + k.hl(x - w*.35, y - w*.05, w*.28, w*.14, .5, -10);
  if(e === 'smug') s += k.L(`M${x + w*.95},${y + w*.45} q4,1 7,-5`, k.O, 2.8);
  if(e === 'sad') s += k.L(`M${x - w*1.25},${y + w*1.2} q3,-4 7,-2 M${x + w*1.25},${y + w*1.2} q-3,-4 -7,-2`, k.O, 2.4);
  return s;
};
/* feathered wing tip used as a "hand" */
const C4_wtip = (k, x, y, col) => k.P(`M${x - 9},${y - 6} Q${x - 13},${y + 8} ${x - 7},${y + 15} L${x - 3},${y + 8} L${x},${y + 17} L${x + 3},${y + 8} L${x + 7},${y + 14} Q${x + 12},${y + 6} ${x + 9},${y - 6}Z`, col, { sw:3.6, dx:-2, dy:-2 });
/* bird leg with three toes and a spur */
const C4_claw = (k, side, hx, hy, len, col) => {
  const d = side === 'L' ? -1 : 1, fx = hx + d*3, fy = hy + len;
  const toes = `M${fx},${fy} L${fx - 12},${fy + 6} M${fx},${fy} L${fx + d*2},${fy + 8} M${fx},${fy} L${fx + 12},${fy + 6} M${fx},${fy} L${fx - d*7},${fy - 3}`;
  return k.g('rg-leg' + side, hx, hy, k.hose([[hx, hy], [hx + d*2, hy + len*.5], [fx, fy]], col, 6, { noShade:true }) + k.L(toes, k.O, 10) + k.L(toes, col, 5));
};
/* webbed goose foot */
const C4_web = (k, side, hx, hy, len, col) => {
  const d = side === 'L' ? -1 : 1, fx = hx + d*4, fy = hy + len;
  return k.g('rg-leg' + side, hx, hy, k.hose([[hx, hy], [hx + d*2, hy + len*.5], [fx, fy - 4]], col, 7, { noShade:true })
    + k.P(`M${fx},${fy - 8} L${fx - 16 + d*4},${fy + 5} Q${fx - 8 + d*4},${fy + 1} ${fx + d*4},${fy + 6} Q${fx + 8 + d*4},${fy + 1} ${fx + 16 + d*4},${fy + 5}Z`, col, { sw:3.6, dx:-2, dy:-2 })
    + k.L(`M${fx},${fy - 6} L${fx - 6 + d*4},${fy + 3} M${fx},${fy - 6} L${fx + 6 + d*4},${fy + 3}`, k.sh(col, -.2), 1.6));
};

/* ================= SEASON 1 ================= */

/* ---------- MAYOR CLUCKWORTH (Mudhens, Mudflap Meadows): an actual hen. Huge comb, beady eyes, a mayor's sash, a helmet three sizes too small. ---------- */
Rig.def('cap_mudflap', {
  expr:'neutral', pose:'idle', head:[44, -4, 112, 136], shadowW:40,
  act:{ n:'is pecking at the playbook' },
  draw(k){
    const fe = '#c98a4e', hd = '#dca466', fd = '#8a5a34', yel = '#ffd95e', red = '#e2383a', bk = '#ffb22a', leg = '#f2a23a', e = k.expr; let s = '';
    s += C4_claw(k, 'L', 88, 204, 38, leg) + C4_claw(k, 'R', 112, 204, 38, leg);
    /* tail feathers fanned up behind, to the right */
    s += k.P('M126,182 Q162,180 176,148 Q164,154 158,152 Q178,134 176,110 Q162,128 154,130 Q162,112 152,94 Q140,124 124,150Z', fd, { inner:k.L('M136,170 Q156,160 168,146 M134,160 Q152,140 166,118 M132,150 Q144,128 150,104', k.sh(fd, -.15), 2) });
    /* plump egg body with feather scallops */
    s += k.P('M100,120 Q150,122 152,170 Q152,214 100,216 Q48,214 48,170 Q50,122 100,120Z', fe, { inner:k.L('M60,190 q6,6 12,0 q6,6 12,0 M104,200 q6,6 12,0 q6,6 12,0 M120,178 q5,5 10,0 q5,5 10,0', k.sh(fe, -.14), 2.2) });
    s += k.P('M78,130 Q100,124 122,130 Q128,160 112,176 Q100,182 88,176 Q72,160 78,130Z', '#f6e2b8', { sw:3, dx:-2, dy:-2, inner:k.L('M88,146 q4,4 8,0 q4,4 8,0 q4,4 8,0 M92,160 q4,4 8,0 q4,4 8,0', '#e0c690', 1.8) });
    /* the mayoral sash + rosette */
    s += k.P('M62,142 L72,130 L146,196 L136,208Z', yel, { sw:3.6, dx:-2, dy:-2 }) + `<text transform="rotate(42 104 170)" x="104" y="173" font-size="9" text-anchor="middle" font-family="Arial Black" fill="${fd}">MAYOR</text>`;
    s += k.P('M78,150 L72,170 L80,166 L84,172 L86,152Z', red, { flat:true, sw:2.6 }) + k.C(82, 148, 7.5, yel, { sw:3, dx:-1.5, dy:-1.5 }) + k.C(82, 148, 3, fd, { flat:true, sw:1.6 });
    /* wings as arms */
    const wing = side => { const sx = side === 'L' ? 56 : 144; return k.arm(side, sx, 146, 38, 13, fe, { hand:false, holds:C4_wtip(k, sx + (side === 'L' ? -2 : 2), 184, fd) }); };
    s += wing('L') + wing('R');
    /* head */
    const head = k.P('M80,48 Q64,28 80,24 Q78,4 96,10 Q102,-8 118,4 Q136,0 130,22 Q144,30 126,48Z', red, { inner:k.hl(92, 14, 5, 3, .4, -20) + k.hl(116, 8, 4, 2.5, .35) })
      + k.P('M100,44 Q146,44 146,92 Q146,130 100,132 Q54,130 54,92 Q54,44 100,44Z', hd)
      + k.hl(74, 66, 10, 6, .35, -30) + k.L('M60,104 q6,3 10,0 M130,104 q6,3 10,0', k.sh(hd, -.14), 2)
      /* the too-small helmet, jammed on top, the comb bursting out round it */
      + `<g transform="rotate(-10 102 40)">${k.P('M80,56 Q78,28 102,26 Q126,28 126,52 L130,56 Q104,48 80,56Z', fd, { dx:-3, dy:-3 })}${k.L('M102,27 V50', yel, 4.5)}${k.L('M125,44 q9,2 9,12 M125,52 h9', '#c8ccd6', 3)}${k.dot(90, 44, 3.2, k.O)}${C4_txt(114, 46, '1', 9, yel)}</g>`
      + k.eye(78, 84, 8, 9, { expr:e, lid:hd, ps:1.45 }) + k.eye(122, 84, 8, 9, { expr:e, lid:hd, ps:1.45 })
      + k.brow(78, 70, 16, 'L', { expr:e, col:fd, t:5 }) + k.brow(122, 70, 16, 'R', { expr:e, col:fd, t:5 })
      + k.P('M92,108 Q86,134 96,134 Q100,126 100,116 Q102,130 108,130 Q116,122 108,108Z', red, { sw:3.6, dx:-2, dy:-2 })
      + C4_beak(k, 100, 98, 11, bk, e) + k.blush(68, 102, 6) + k.blush(132, 102, 6);
    s += k.g('rg-head', 100, 128, head);
    /* activity: corn on the ground and a playbook being pecked */
    s += `<g class="rg-prop">${[[30,244],[38,240],[44,246],[156,246],[166,242]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3" ry="2.2" fill="${yel}" stroke="${k.O}" stroke-width="1.4"/>`).join('')}${k.P('M150,226 L182,222 L184,244 L152,248Z', '#fff7dc', { sw:3, dx:-2, dy:-2 })}${k.L('M158,232 l5,5 M163,232 l-5,5 M172,238 m-4,0 a4,4 0 1,0 8,0 a4,4 0 1,0 -8,0', '#e0302a', 1.8)}</g>`;
    return s;
  },
  css:`&.idle .rg-head{animation:c4mBob 1.4s steps(1) infinite}
@keyframes c4mBob{0%{transform:translate(0,0)}20%{transform:translate(5px,0)}40%{transform:translate(0,0)}60%{transform:translate(-4px,1px)}80%{transform:translate(0,0)}}
&.idle .rg-armL{animation:c4mFlL 2.8s ease-in-out infinite}
@keyframes c4mFlL{0%,78%,100%{transform:rotate(14deg)}84%,94%{transform:rotate(44deg)}89%{transform:rotate(22deg)}}
&.idle .rg-armR{animation:c4mFlR 2.8s ease-in-out infinite}
@keyframes c4mFlR{0%,78%,100%{transform:rotate(-14deg)}84%,94%{transform:rotate(-44deg)}89%{transform:rotate(-22deg)}}
&.act .rg-head{animation:c4mPeck .5s ease-in infinite}
@keyframes c4mPeck{0%,100%{transform:rotate(0)}50%{transform:rotate(16deg) translate(8px,10px)}}`,
});

/* ---------- BRIE GOUDA-HART (Curds, Port Cheddarton): dockside cheesemonger. Cheese-wedge helmet, rolled sleeves, apron, anchor tattoo. ---------- */
Rig.def('cap_cheddar', {
  expr:'smug', pose:'idle', head:[42, 2, 118, 140], shadowW:46,
  act:{ n:'is slicing the big wheel' },
  draw(k){
    const skin = '#e3a47c', navy = '#2e3f6e', org = '#ff9d2e', crm = '#fff3c4', chz = '#ffcf3a', hair = '#c8452a', shirt = '#f7f4ec', e = k.expr; let s = '';
    s += k.leg('L', 86, 192, 56, 16, navy, '#5a3a24') + k.leg('R', 114, 192, 56, 16, navy, '#5a3a24');
    /* striped dock shirt: broad and square */
    s += k.P('M56,136 Q56,118 80,116 H120 Q144,118 144,136 L138,198 Q100,206 62,198Z', shirt, { inner:[126,138,150,162,174,186,198].map(y => k.L(`M46,${y} H154`, navy, 4)).join('') });
    /* apron: straps, bib, stains, a jersey number because of course */
    s += k.L('M80,144 L74,118 M120,144 L126,118', k.O, 9) + k.L('M80,144 L74,118 M120,144 L126,118', crm, 4.5);
    s += k.P('M78,140 H122 L130,208 Q100,214 70,208Z', crm, { inner:`<ellipse cx="88" cy="196" rx="7" ry="4" fill="${org}" opacity=".45"/><ellipse cx="116" cy="152" rx="5" ry="3.5" fill="${org}" opacity=".45"/><circle cx="108" cy="200" r="2.5" fill="${org}" opacity=".5"/>` });
    s += C4_txt(100, 186, '27', 24, org, `stroke="${k.O}" stroke-width="1.4"`) + k.L('M72,166 q-10,4 -14,14 M72,166 q-12,-2 -17,6', crm, 3);
    /* muscly arms with rolled sleeves + an anchor */
    const anchor = (x, y) => k.L(`M${x},${y - 6} V${y + 6} M${x - 5},${y + 2} Q${x},${y + 9} ${x + 5},${y + 2} M${x - 3},${y - 4} H${x + 3}`, '#3a5aa0', 1.9);
    const sleeve = (side, sx) => { const b = side === 'L' ? 7 : -7; return k.hose([[sx, 132], [sx + b*.5, 148]], shirt, 20, { stripe:navy }) + k.R(sx + b*.55 - 12, 146, 24, 9, 4, shirt, { flat:true, sw:3 }); };
    const lAng = k.pose === 'idle' ? 22 : undefined, rAng = k.pose === 'idle' ? 10 : undefined;
    s += k.arm('L', 62, 132, 52, 15, skin, { ang:lAng, holds:sleeve('L', 62) + C4_up(k, 'L', 62, 132, 52, lAng, (x, y) => C4_ball(k, x + 2, y + 6, .95, -35) + k.mitt(x, y, 12, skin)) });
    s += k.arm('R', 138, 132, 52, 15, skin, { ang:rAng, holds:sleeve('R', 138) + anchor(132, 168) });
    /* neck + head */
    s += k.R(90, 116, 20, 16, 6, skin, { sw:4, dx:-2, dy:-2 });
    const head = [0,1,2,3].map(i => k.E(140 + i, 108 + i*10, 7, 6.5, hair, { sw:3.4, dx:-2, dy:-2 })).join('') + k.R(135, 144, 12, 6, 2, org, { flat:true, sw:2.4 })
      + k.E(62, 94, 7, 9, skin, { sw:4, dx:-2, dy:-2 }) + k.E(138, 94, 7, 9, skin, { sw:4, dx:-2, dy:-2 })
      + k.P('M64,84 Q62,56 100,54 Q138,56 136,84 Q138,114 126,126 Q112,134 100,134 Q88,134 74,124 Q62,114 64,84Z', skin)
      + [[76,104],[80,108],[72,108],[124,104],[120,108],[128,108]].map(([x, y]) => k.dot(x, y, 1.4, '#b0603a')).join('')
      + k.eye(84, 90, 10, 11, { expr:e, lid:skin }) + k.eye(116, 90, 10, 11, { expr:e, lid:skin })
      + k.brow(84, 76, 20, 'L', { expr:e, col:hair, t:7 }) + k.brow(116, 76, 20, 'R', { expr:e, col:hair, t:7 })
      + k.P('M100,92 Q95,96 95,104 Q100,108 105,104 Q105,96 100,92Z', k.sh(skin, -.05), { sw:3.4, dx:-2, dy:-2 })
      + k.mouth(100, 116, 15, { expr:e }) + `<g transform="rotate(-25 128 112)">${k.R(120, 108, 16, 7, 2, '#f0d0a0', { flat:true, sw:2.2 })}${k.L('M126,110 v3 M130,110 v3', '#c09060', 1.2)}</g>`
      /* THE HELMET: a wedge of cheddar with holes and a rind */
      + k.P('M54,82 L58,52 L148,10 Q156,10 153,20 L148,82 Q100,72 54,82Z', chz, { shd:'#e8a020', inner:[[80,64,8,5.5],[110,42,7,5],[128,64,9,6.5],[140,30,4.5,3.5],[64,70,4,3],[104,62,4,3]].map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#e09a1c" stroke="${k.O}" stroke-width="2"/><ellipse cx="${x - rx*.2}" cy="${y - ry*.3}" rx="${rx*.6}" ry="${ry*.45}" fill="#c47a10"/>`).join('') + k.L('M60,54 L148,14', org, 5) })
      + k.hl(70, 70, 6, 3, .4, -20)
      + k.L('M56,80 Q52,130 100,140 Q148,130 146,80', k.O, 8) + k.L('M56,80 Q52,130 100,140 Q148,130 146,80', '#9aa4b4', 4);
    s += k.g('rg-head', 100, 130, head);
    /* activity: the big wheel and a cheese knife */
    s += `<g class="rg-prop">${k.P('M14,248 L14,222 Q36,212 58,222 L58,248Z', chz, { shd:'#e8a020', sw:3.6 })}${k.E(36, 222, 22, 7, '#ffe27a', { flat:true, sw:3 })}${k.L('M160,250 L184,214', k.O, 7)}${k.L('M160,250 L184,214', '#d8dce6', 4)}</g>`;
    return s;
  },
  css:`&.idle .rg-head{animation:c4cNod 2.6s ease-in-out infinite}
@keyframes c4cNod{0%,100%{transform:rotate(0)}45%{transform:rotate(-3deg) translateY(-1px)}55%{transform:rotate(2deg)}}
&.idle .rg-armL{animation:c4cToss 1.3s ease-in-out infinite alternate}
@keyframes c4cToss{from{transform:rotate(22deg)}to{transform:rotate(10deg)}}
&.act .rg-armR{animation:c4cChop .45s ease-in-out infinite alternate}
@keyframes c4cChop{from{transform:rotate(-70deg)}to{transform:rotate(-14deg)}}`,
});

/* ---------- BANDLEADER OOMPAH FITZWILLIAM (Tubas, Lower Upper Tooting): drum major, towering plumed shako, gold frogging, a sousaphone wrapped round him, a football-headed mace. ---------- */
Rig.def('cap_tooting', {
  expr:'happy', pose:'idle', head:[40, -24, 120, 162], shadowW:48,
  act:{ n:'is leading the halftime show' },
  draw(k){
    const skin = '#f0c49c', teal = '#2ea4a8', gold = '#c9a227', brass = '#f0c23a', stache = '#6a3a1e', e = k.expr; let s = '';
    /* the sousaphone: bell (behind the head), neck tube, back of the loop */
    s += k.L('M140,170 Q164,140 156,100 Q150,78 150,60', k.O, 21) + k.L('M140,170 Q164,140 156,100 Q150,78 150,60', brass, 12) + k.L('M145,160 Q158,136 152,104', '#fff', 3, ' opacity=".45"');
    s += k.g('rg-bell', 150, 62, k.C(150, 34, 31, brass, { shd:'#c8961e' }) + k.C(150, 34, 22, '#a8761a', { flat:true, sw:3 }) + k.C(150, 36, 13, '#6a4410', { flat:true, sw:2.4 }) + k.L('M128,20 Q136,8 150,6', '#fff', 4, ' opacity=".6"') + C4_ball(k, 168, 56, .42, 30));
    s += k.L('M60,176 Q62,148 102,146 Q140,146 146,168', k.O, 21) + k.L('M60,176 Q62,148 102,146 Q140,146 146,168', k.sh(brass, -.15), 12);
    /* white trousers with a gold stripe, glossy boots */
    s += k.leg('L', 90, 192, 54, 13, '#f4f0e6', '#2a2030', { stripe:gold }) + k.leg('R', 110, 192, 54, 13, '#f4f0e6', '#2a2030', { stripe:gold });
    /* pigeon-chested tunic with frogging and epaulettes */
    s += k.P('M66,136 Q64,118 84,116 H116 Q136,118 134,136 L132,196 Q100,204 68,196Z', teal, { inner:[134,146,158].map(y => k.L(`M82,${y} H118`, gold, 3.2) + k.dot(82, y, 3.2, gold) + k.dot(118, y, 3.2, gold)).join('') });
    s += [60, 114].map(x => k.R(x, 114, 26, 10, 4, gold, { sw:3, dx:-2, dy:-2 }) + k.L([0,1,2,3,4].map(i => `M${x + 3 + i*5},${124} v7`).join(' '), gold, 2.4)).join('');
    /* front of the loop + valves + leadpipe */
    s += k.L('M60,176 Q60,206 104,206 Q144,204 146,168', k.O, 21) + k.L('M60,176 Q60,206 104,206 Q144,204 146,168', brass, 12) + k.L('M68,186 Q80,200 104,201', '#fff', 3, ' opacity=".5"');
    s += [116, 124, 132].map(x => k.R(x - 3.5, 176, 7, 18, 2, brass, { flat:true, sw:2.6 }) + k.R(x - 4.5, 172, 9, 5, 2, '#fff2c0', { flat:true, sw:2.2 })).join('');
    s += k.L('M120,178 Q128,150 118,128', k.O, 7) + k.L('M120,178 Q128,150 118,128', brass, 3.4);
    /* arms: right hand on the valves, left hand twirls a mace topped with a gold football */
    const lAng = k.pose === 'idle' ? 22 : undefined, rAng = k.pose === 'idle' ? -4 : undefined;
    const mace = C4_up(k, 'L', 68, 132, 48, lAng, (x, y) => k.L(`M${x},${y + 30} L${x},${y - 64}`, k.O, 8) + k.L(`M${x},${y + 30} L${x},${y - 64}`, '#2a2030', 4) + k.L(`M${x},${y - 50} l0,6 M${x},${y - 30} l0,6 M${x},${y - 10} l0,6`, gold, 4) + C4_ball(k, x, y - 74, .7, -70, gold, k.O) + k.L(`M${x + 2},${y - 62} q8,8 4,18`, teal, 3) + k.mitt(x, y, 10, '#fff'));
    s += k.arm('L', 68, 132, 48, 12, '#fff', { sleeve:teal, ang:lAng, holds:mace });
    s += k.arm('R', 132, 132, 48, 12, '#fff', { sleeve:teal, ang:rAng });
    /* head: jolly round face, handlebar moustache, chinstrap, towering shako */
    const head = k.E(66, 100, 7, 9, skin, { sw:4, dx:-2, dy:-2 }) + k.E(134, 100, 7, 9, skin, { sw:4, dx:-2, dy:-2 })
      + k.P('M68,94 Q66,64 100,62 Q134,64 132,94 Q134,122 122,132 Q110,140 100,140 Q90,140 78,132 Q66,122 68,94Z', skin)
      + k.eye(86, 98, 9, 10, { expr:e, lid:skin }) + k.eye(114, 98, 9, 10, { expr:e, lid:skin })
      + k.brow(86, 86, 18, 'L', { expr:e, col:stache, t:6 }) + k.brow(114, 86, 18, 'R', { expr:e, col:stache, t:6 })
      + k.C(100, 108, 7, '#f0a080', { sw:3.4, dx:-2, dy:-2 }) + k.blush(76, 114, 7, .4) + k.blush(124, 114, 7, .4)
      + k.mouth(100, 124, 13, { expr:e })
      + k.P('M100,116 Q86,108 76,114 Q66,120 60,110 Q58,102 63,100 Q62,110 70,110 Q84,104 100,111 Q116,104 130,110 Q138,110 137,100 Q142,102 140,110 Q134,120 124,114 Q114,108 100,116Z', stache, { sw:3.4, dx:-1.5, dy:-1.5 })
      + k.L('M68,96 Q72,140 100,144 Q128,140 132,96', gold, 3.6, ' stroke-dasharray=".1 5.5"')
      + k.P('M72,72 L78,0 Q100,-6 122,0 L128,72 Q100,78 72,72Z', teal, { inner:k.F('M60,-2 H140 V10 H60Z', gold) + k.F('M60,58 H140 V74 H60Z', gold) + k.L('M86,10 L84,58 M114,10 L116,58', k.sh(teal, -.14), 2) })
      + k.C(100, 34, 9, gold, { sw:3, dx:-1.5, dy:-1.5 }) + k.L('M100,20 V48 M86,34 H114 M90,24 L110,44 M110,24 L90,44', gold, 2.2) + k.C(100, 34, 4, teal, { flat:true, sw:2 })
      + k.P('M66,70 Q100,80 134,70 L136,78 Q100,90 64,78Z', '#1e1a28', { sw:3.6, dx:-2, dy:-2 }) + k.hl(86, 78, 9, 2, .45, 4)
      + k.P('M100,2 Q80,-10 90,-26 Q98,-14 102,-28 Q118,-14 106,2Z', '#fff', { sw:3.6, dx:-2, dy:-2 }) + k.L('M92,-22 Q96,-12 100,-4', teal, 2.4);
    s += k.g('rg-head', 100, 136, head);
    /* activity: notes blasting out of the bell */
    s += `<g class="rg-prop">${['♪','♫','♪'].map((n, i) => `<text class="rg-note" x="${170 + i*8}" y="${20 - i*14}" font-size="${16 + i*2}" fill="${brass}" stroke="${k.O}" stroke-width="1" font-family="Arial Black">${n}</text>`).join('')}</g>`;
    return s;
  },
  css:`&.idle .rg-all{animation:c4tSway 1.2s ease-in-out infinite}
@keyframes c4tSway{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2deg)}}
& .rg-bell{animation:c4tOom .6s ease-in-out infinite alternate}
@keyframes c4tOom{from{transform:scale(1)}to{transform:scale(1.07) rotate(-3deg)}}
&.act .rg-armL{animation:c4tMace .4s ease-in-out infinite alternate}
@keyframes c4tMace{from{transform:rotate(20deg)}to{transform:rotate(130deg)}}
&.act .rg-note{animation:c4tNote 1s linear infinite}
@keyframes c4tNote{from{transform:translate(0,8px);opacity:1}to{transform:translate(12px,-16px);opacity:0}}`,
});

/* ---------- BIG DOUG (Squatches, Sasquatch Falls): a huge, very shy sasquatch. Flannel, tiny reading glasses, enormous feet, a football the size of a peanut. ---------- */
Rig.def('cap_sasquatch', {
  expr:'worried', pose:'idle', head:[38, -8, 124, 128], shadowW:70,
  act:{ n:'is hiding (badly)' },
  draw(k){
    const fur = '#7a4a2a', furL = '#a46a3e', face = '#d4a27a', fl = '#2f6b3a', crm = '#efe4c4', dk = '#4a2a18', e = k.expr; let s = '';
    /* legs + ENORMOUS feet */
    const leg = (side, hx, fx) => k.g('rg-leg' + side, hx, 196, k.hose([[hx, 196], [hx + (fx - hx)*.5, 214], [fx, 230]], fur, 28)
      + k.P(`M${fx - 36},${244} Q${fx - 38},${224} ${fx - 10},${222} Q${fx + 24},${220} ${fx + 36},${234} Q${fx + 40},${250} ${fx},${250} Q${fx - 32},${252} ${fx - 36},${244}Z`, furL, { inner:k.L(`M${fx - 20},${228} l-3,-6 M${fx},${226} l0,-7 M${fx + 18},${228} l3,-6`, fur, 2.2) })
      + [-26, -13, 0, 13, 26].map((d, i) => k.C(fx + d, 246 - Math.abs(d)*.08, i === 2 || (side === 'L' ? i === 0 : i === 4) ? 6.5 : 5.5, furL, { flat:true, sw:3 })).join(''));
    s += leg('L', 80, 66) + leg('R', 120, 134);
    /* furry hulk + shaggy hem */
    s += k.P('M40,124 Q36,90 70,82 H130 Q164,90 160,124 L156,206 Q100,222 44,206Z', fur, { inner:k.L('M60,210 l6,-10 l6,10 l6,-10 l6,10 l6,-10 l6,10 l6,-10 l6,10 l6,-10 l6,10 l6,-10 l6,10 l6,-10 l6,10', k.sh(fur, -.12), 2) });
    /* flannel shirt, open at the chest */
    const plaid = [52,68,84,116,132,148].map(x => k.L(`M${x},84 V210`, k.sh(fl, -.14), 7) + k.L(`M${x + 7},84 V210`, crm, 1.4, ' opacity=".7"')).join('') + [104,126,148,170,192].map(y => k.L(`M30,${y} H170`, k.sh(fl, -.14), 7) + k.L(`M30,${y + 7} H170`, crm, 1.4, ' opacity=".7"')).join('');
    s += k.P('M42,124 Q40,96 70,86 H88 L100,132 L112,86 H130 Q160,96 158,124 L152,196 Q100,208 48,196Z', fl, { inner:plaid });
    s += k.L('M92,96 l4,6 M104,100 l3,-5 M98,112 l2,6 M94,120 l5,3 M104,116 l-2,6', k.sh(fur, .12), 2);
    s += [146, 164, 182].map(y => k.C(108, y, 2.8, crm, { flat:true, sw:1.8 })).join('');
    /* breast pocket with a tiny paperback */
    s += k.R(120, 112, 9, 18, 1.5, '#e0402a', { flat:true, sw:2.4 }) + k.R(114, 120, 24, 20, 3, fl, { sw:3, dx:-1.5, dy:-1.5, inner:k.L('M114,126 H138', k.sh(fl, -.14), 4) });
    /* long arms; the right hand pinches a football like a peanut */
    const lAng = k.pose === 'idle' ? 8 : undefined, rAng = k.pose === 'idle' ? 6 : undefined;
    s += k.arm('L', 50, 112, 80, 22, fur, { sleeve:fl, ang:lAng, hr:17, skin:furL });
    s += k.arm('R', 150, 112, 80, 22, fur, { sleeve:fl, ang:rAng, hr:17, skin:furL, holds:C4_up(k, 'R', 150, 112, 80, rAng, (x, y) => C4_ball(k, x - 6, y - 14, .5, -30) + k.C(x + 4, y - 6, 6, furL, { flat:true, sw:3 })) });
    /* head: coned, shaggy, a gentle face mask */
    const tufts = 'M64,60 l-10,6 l8,4 l-10,9 l9,3 l-8,11 l10,1 l-4,12 l10,-4 M136,60 l10,6 l-8,4 l10,9 l-9,3 l8,11 l-10,1 l4,12 l-10,-4';
    const head = k.L(tufts, k.O, 9) + k.L(tufts, fur, 4.5)
      + k.P('M60,74 Q56,34 82,12 Q100,0 118,12 Q144,34 140,74 Q142,102 126,114 Q100,124 74,114 Q58,102 60,74Z', fur, { inner:k.L('M86,16 q4,10 0,18 M100,8 q4,10 0,18 M114,16 q-4,10 0,18', k.sh(fur, -.14), 2.4) })
      + k.hl(80, 30, 8, 4, .25, -40)
      + k.P('M72,66 Q72,46 100,48 Q128,46 128,66 Q134,94 118,108 Q100,118 82,108 Q66,94 72,66Z', face, { sw:3.4, dx:-2, dy:-2 })
      + k.eye(88, 70, 7, 8, { expr:e, lid:face }) + k.eye(112, 70, 7, 8, { expr:e, lid:face })
      + k.brow(87, 58, 18, 'L', { expr:e, col:dk, t:9 }) + k.brow(113, 58, 18, 'R', { expr:e, col:dk, t:9 })
      + k.P('M92,78 Q100,74 108,78 Q112,86 100,88 Q88,86 92,78Z', '#5a3020', { sw:3, dx:-1.5, dy:-1.5 })
      + `<circle cx="94.5" cy="90" r="4.6" fill="#dff4ff" fill-opacity=".6" stroke="#c9a227" stroke-width="2"/><circle cx="105.5" cy="90" r="4.6" fill="#dff4ff" fill-opacity=".6" stroke="#c9a227" stroke-width="2"/>` + k.L('M99,89.5 h2 M90,89 L76,82 M110,89 L124,82', '#c9a227', 1.6)
      + k.P('M74,58 Q80,46 90,52 Q96,42 104,50 Q112,42 116,52 Q124,46 128,58 Q116,52 100,56 Q86,52 74,58Z', fur, { flat:true, sw:3 })
      + k.mouth(100, 102, 11, { expr:e }) + k.blush(80, 92, 8, .45) + k.blush(120, 92, 8, .45);
    s += k.g('rg-head', 100, 110, head);
    /* activity: hiding behind a sapling that covers exactly his nose */
    s += `<g class="rg-prop">${k.L('M100,250 Q98,170 102,96', k.O, 8)}${k.L('M100,250 Q98,170 102,96', '#8a5a2a', 4)}${k.P('M102,96 Q88,86 92,74 Q104,76 102,96Z', '#5ab84a', { sw:3, dx:-1.5, dy:-1.5 })}${k.P('M102,96 Q116,84 112,74 Q100,78 102,96Z', '#5ab84a', { sw:3, dx:-1.5, dy:-1.5 })}</g>`;
    return s;
  },
  css:`&.idle .rg-all{animation:c4sShy 3.2s ease-in-out infinite}
@keyframes c4sShy{0%,100%{transform:rotate(0)}50%{transform:rotate(-1.4deg) scale(.99,1.01)}}
&.idle .rg-head{animation:c4sTilt 3.2s ease-in-out infinite}
@keyframes c4sTilt{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(5deg) translateY(1px)}}
&.act .rg-head{animation:c4sPeek 1.8s ease-in-out infinite}
@keyframes c4sPeek{0%,100%{transform:translateX(-12px) rotate(-6deg)}50%{transform:translateX(12px) rotate(6deg)}}`,
});

/* ---------- KING DILL III (Brine Kings, Pickleburg): a pickle. A king. A crown, an ermine collar, a football for an orb and a pickle-fork sceptre. ---------- */
Rig.def('cap_pickle', {
  expr:'smug', pose:'idle', head:[46, -10, 108, 124], shadowW:42,
  act:{ n:'is knighting a gherkin' },
  draw(k){
    const g = '#4fae3a', dg = '#2a6a1e', lime = '#d8ff6a', gold = '#ffcf3a', cape = '#b02a4a', erm = '#fff8ee', e = k.expr; let s = '';
    /* royal cape behind */
    s += k.P('M62,118 Q38,180 30,242 Q100,256 170,242 Q162,180 138,118Z', cape, { inner:k.L('M60,160 Q54,200 50,240 M140,160 Q146,200 150,240', k.sh(cape, -.14), 3) + k.L('M34,238 Q100,250 166,238', gold, 4) });
    s += k.leg('L', 88, 214, 30, 11, k.sh(g, -.08), gold) + k.leg('R', 112, 214, 30, 11, k.sh(g, -.08), gold);
    /* bumpy pickle body (it is also his head) */
    s += [[58,96],[54,140],[56,186],[142,82],[147,130],[145,178],[70,40],[128,36]].map(([x, y]) => k.C(x, y, 6, g, { flat:true, sw:4 })).join('');
    s += k.P('M98,24 Q140,20 144,74 Q150,130 144,184 Q140,226 98,228 Q56,226 56,186 Q52,130 58,76 Q60,26 98,24Z', g, { shd:k.sh(g, -.16), inner:k.L('M78,60 Q70,130 80,210', k.sh(g, .1), 7, ' opacity=".5"') + [[76,128],[118,142],[90,172],[126,196],[72,200],[112,114],[84,150],[124,166],[104,206],[68,170]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3.6" ry="3" fill="${lime}" opacity=".7"/><ellipse cx="${x + 1}" cy="${y + 2}" rx="2.2" ry="1.4" fill="${dg}" opacity=".5"/>`).join('') });
    s += k.hl(76, 44, 6, 10, .35, 20);
    /* ermine collar + royal sash with his regnal number */
    s += k.P('M60,144 L68,136 L144,196 L138,206Z', lime, { sw:3.4, dx:-2, dy:-2 }) + `<text transform="rotate(38 104 172)" x="104" y="176" font-size="11" text-anchor="middle" font-family="Arial Black" fill="${dg}">III</text>`;
    s += k.P('M56,114 Q100,136 144,114 L148,128 Q100,154 52,128Z', erm, { sw:4, inner:[[66,124],[84,134],[100,138],[116,134],[134,124]].map(([x, y]) => k.L(`M${x},${y} l0,6 M${x - 2.5},${y + 2} h5`, k.O, 2)).join('') });
    /* arms: left holds the football orb, right the pickle-fork sceptre */
    const lAng = k.pose === 'idle' ? 26 : undefined, rAng = k.pose === 'idle' ? 22 : undefined;
    const orb = C4_up(k, 'L', 62, 140, 44, lAng, (x, y) => C4_ball(k, x, y - 14, .95, 0) + k.L(`M${x},${y - 22} V${y - 36} M${x - 6},${y - 30} H${x + 6}`, k.O, 7) + k.L(`M${x},${y - 22} V${y - 36} M${x - 6},${y - 30} H${x + 6}`, gold, 3.5));
    const fork = C4_up(k, 'R', 138, 140, 44, rAng, (x, y) => k.L(`M${x},${y + 18} V${y - 74} M${x - 9},${y - 92} V${y - 74} H${x + 9} V${y - 92} M${x},${y - 74} V${y - 96}`, k.O, 8) + k.L(`M${x},${y + 18} V${y - 74}`, gold, 4.5) + k.L(`M${x - 9},${y - 92} V${y - 74} H${x + 9} V${y - 92} M${x},${y - 74} V${y - 96}`, '#e4e8f0', 3.5) + k.C(x, y - 74, 4.5, gold, { flat:true, sw:2.4 }) + k.E(x + 1, y - 86, 5, 9, g, { sw:3, dx:-1.5, dy:-1.5 }) + k.mitt(x, y, 9.5, '#fff'));
    s += k.arm('L', 62, 140, 44, 9, g, { skin:'#fff', ang:lAng, holds:orb }) + k.arm('R', 138, 140, 44, 9, g, { skin:'#fff', ang:rAng, holds:fork });
    /* face + crown (the "head" group) */
    const head = k.eye(84, 72, 11, 13, { expr:e, lid:g }) + k.eye(114, 72, 11, 13, { expr:e, lid:g })
      + k.brow(84, 54, 20, 'L', { expr:e, col:dg, t:6 }) + k.brow(114, 54, 20, 'R', { expr:e, col:dg, t:6 })
      + k.mouth(99, 104, 13, { expr:e }) + k.blush(70, 92, 7) + k.blush(128, 92, 7)
      + k.P('M99,96 Q90,88 80,94 Q72,98 70,90 Q70,98 76,102 Q88,104 99,99 Q110,104 122,102 Q128,98 128,90 Q126,98 118,94 Q108,88 99,96Z', dg, { sw:3, dx:-1.5, dy:-1.5 })
      + `<g transform="rotate(8 100 30)">${k.P('M68,40 L62,0 L80,16 L90,-8 L100,12 L110,-8 L120,16 L138,0 L132,40 Q100,48 68,40Z', gold, { shd:'#d89a1a', inner:k.F('M60,28 H140 V44 H60Z', '#e8b020') })}${k.C(100, 34, 5, '#e0383a', { flat:true, sw:2.4 })}${k.C(80, 34, 3.5, '#3a8adf', { flat:true, sw:2 })}${k.C(120, 34, 3.5, '#3a8adf', { flat:true, sw:2 })}${[62,90,110,138].map((x, i) => k.C(x, [0,-8,-8,0][i], 3.4, '#fff', { flat:true, sw:2 })).join('')}</g>`;
    s += k.g('rg-head', 100, 110, head);
    /* activity: a small kneeling gherkin and a ceremonial tap */
    s += `<g class="rg-prop">${k.E(170, 236, 9, 13, g, { sw:3.4, dx:-1.5, dy:-1.5 })}${k.L('M166,232 v3 M174,232 v3', k.O, 2)}</g>`;
    return s;
  },
  css:`&.idle .rg-all{animation:c4pJig 2.4s ease-in-out infinite}
@keyframes c4pJig{0%,100%{transform:scale(1,1)}40%{transform:scale(1.03,.97)}60%{transform:scale(.98,1.02)}}
&.idle .rg-head{animation:c4pCrown 2.4s ease-in-out infinite}
@keyframes c4pCrown{0%,100%{transform:rotate(0)}50%{transform:rotate(-3deg) translateY(-2px)}}
&.act .rg-armR{animation:c4pKnight .6s ease-in-out infinite alternate}
@keyframes c4pKnight{from{transform:rotate(-22deg)}to{transform:rotate(-80deg)}}`,
});

/* ---------- ENGINEER LADLETON (Gravy Train, Mount Gravy): steam-train engineer, hickory-stripe cap with a gravy-boat badge, a dripping ladle, gravy all down the overalls. ---------- */
Rig.def('cap_gravy', {
  expr:'happy', pose:'idle', head:[44, 10, 112, 130], shadowW:48,
  act:{ n:'is stoking the gravy boiler' },
  draw(k){
    const skin = '#f0b48c', den = '#3e5f9a', gv = '#8a4e1e', crm = '#fff0c8', brn = '#b0743a', red = '#d8403a', wh = '#f2efe6', e = k.expr; let s = '';
    s += k.leg('L', 86, 196, 52, 17, den, '#3a2a22') + k.leg('R', 114, 196, 52, 17, den, '#3a2a22');
    /* cream shirt, then the overalls round a gravy-fed belly */
    s += k.P('M62,136 Q62,118 82,116 H118 Q138,118 138,136 L140,196 Q100,206 60,196Z', crm);
    const splash = (x, y, r) => `<path d="M${x - r},${y} q${r*.5},-${r} ${r},-${r*.4} q${r*.6},-${r*.6} ${r},${r*.2} q${r*.5},${r*.4} 0,${r*.8} l-${r*.2},${r*1.2} q-${r*.2},${r*.4} -${r*.4},0 l-${r*.1},-${r*.8} q-${r*.6},${r*.2} -${r*.8},-${r*.6}Z" fill="${gv}" stroke="${k.O}" stroke-width="1.6"/>`;
    s += k.P('M74,144 H126 L128,166 Q152,180 144,200 Q100,214 56,200 Q48,180 72,166Z', den, { inner:k.L('M78,150 V166 M122,150 V166 M62,192 Q100,206 138,192', k.sh(den, .18), 1.6, ' stroke-dasharray="3 3"') + splash(82, 182, 7) + splash(120, 176, 9) + splash(106, 198, 5) });
    s += k.L('M76,146 L70,120 M124,146 L130,120', k.O, 10) + k.L('M76,146 L70,120 M124,146 L130,120', den, 5.5) + k.C(76, 146, 3.6, '#ffcf3a', { flat:true, sw:2 }) + k.C(124, 146, 3.6, '#ffcf3a', { flat:true, sw:2 });
    /* bib pocket with a football poking out */
    s += C4_ball(k, 101, 150, .62, -24) + k.R(86, 152, 28, 16, 3, k.sh(den, .06), { sw:3, dx:-1.5, dy:-1.5 });
    /* arms: right hand brandishes a ladle overflowing with gravy */
    const rAng = k.pose === 'idle' ? 30 : undefined;
    const ladle = C4_up(k, 'R', 136, 132, 50, rAng, (x, y) => k.L(`M${x},${y + 12} L${x + 2},${y - 44}`, k.O, 8) + k.L(`M${x},${y + 12} L${x + 2},${y - 44}`, '#c4c8d4', 4)
      + k.P(`M${x - 14},${y - 56} Q${x + 2},${y - 32} ${x + 18},${y - 56}Z`, '#c4c8d4', { sw:3.6, dx:-2, dy:-2 }) + k.P(`M${x - 16},${y - 56} Q${x - 6},${y - 66} ${x + 2},${y - 58} Q${x + 10},${y - 66} ${x + 20},${y - 56}Z`, brn, { flat:true, sw:3 })
      + k.P(`M${x + 17},${y - 56} q4,6 2,14 q-2,4 -4,0 q-1,-6 2,-14Z`, brn, { flat:true, sw:2.2 }) + k.L(`M${x + 1},${y - 40} q2,10 0,16`, brn, 3) + k.mitt(x, y, 13, skin));
    s += k.arm('L', 64, 132, 50, 14, skin, { sleeve:crm }) + k.arm('R', 136, 132, 50, 14, skin, { sleeve:crm, ang:rAng, holds:ladle });
    /* neckerchief + head */
    s += k.P('M80,120 Q100,132 120,120 L104,146 Q100,150 96,146Z', red, { sw:3.6, dx:-2, dy:-2, inner:k.dot(92, 128, 1.6, '#fff') + k.dot(106, 132, 1.6, '#fff') + k.dot(100, 140, 1.6, '#fff') });
    const head = k.E(64, 94, 7, 9, skin, { sw:4, dx:-2, dy:-2 }) + k.E(136, 94, 7, 9, skin, { sw:4, dx:-2, dy:-2 })
      + k.P('M66,88 Q64,58 100,56 Q136,58 134,88 Q136,118 122,128 Q110,136 100,136 Q90,136 78,128 Q64,118 66,88Z', skin)
      + k.P('M66,82 Q58,112 76,126 Q88,128 92,116 Q82,110 80,90Z', wh, { sw:3.4, dx:-2, dy:-2 }) + k.P('M134,82 Q142,112 124,126 Q112,128 108,116 Q118,110 120,90Z', wh, { sw:3.4, dx:-2, dy:-2 })
      + k.eye(86, 88, 9, 10, { expr:e, lid:skin }) + k.eye(114, 88, 9, 10, { expr:e, lid:skin })
      + k.brow(86, 76, 18, 'L', { expr:e, col:'#d8d4cc', t:7 }) + k.brow(114, 76, 18, 'R', { expr:e, col:'#d8d4cc', t:7 })
      + k.mouth(100, 120, 12, { expr:e })
      + k.P('M100,108 Q86,102 76,110 Q78,120 90,116 Q96,113 100,112 Q104,113 110,116 Q122,120 124,110 Q114,102 100,108Z', wh, { sw:3.4, dx:-1.5, dy:-1.5 })
      + k.C(100, 100, 7.5, '#ee8a74', { sw:3.4, dx:-2, dy:-2 }) + k.hl(97, 97, 2.5, 2, .6) + k.blush(76, 104, 7, .35) + k.blush(124, 104, 7, .35)
      /* hickory-stripe engineer's cap with the gravy-boat badge */
      + k.P('M60,74 Q56,38 100,34 Q144,38 140,74 Q100,66 60,74Z', crm, { inner:[66,75,84,93,102,111,120,129,138].map(x => k.L(`M${x},30 V76`, brn, 3)).join('') })
      + k.P('M58,72 Q100,62 142,72 Q146,82 134,82 Q100,74 66,82 Q54,82 58,72Z', k.sh(crm, -.08), { sw:3.6, dx:-2, dy:-2 })
      + k.P('M86,52 Q100,66 116,54 L124,46 Q114,44 110,50 H88Z', '#ffcf3a', { flat:true, sw:2.6 }) + k.L('M86,52 q-7,-2 -5,-9 q5,0 5,5', k.O, 2.2) + k.L('M124,46 q3,3 1,7', brn, 2.6);
    s += k.g('rg-head', 100, 130, head);
    /* activity: steam puffs off the cap */
    s += `<g class="rg-prop">${[[150,30,10],[166,14,13],[150,-4,9]].map(([x, y, r]) => k.C(x, y, r, '#f4f4f8', { sw:3, dx:-2, dy:-2 })).join('')}</g>`;
    return s;
  },
  css:`&.idle .rg-all{animation:c4gJig 1.6s ease-in-out infinite}
@keyframes c4gJig{0%,100%{transform:scale(1,1)}50%{transform:scale(1.02,.98)}}
&.idle .rg-armR{animation:c4gLadle 1.6s ease-in-out infinite}
@keyframes c4gLadle{0%,100%{transform:rotate(-30deg)}50%{transform:rotate(-40deg)}}
&.act .rg-armR{animation:c4gStoke .5s ease-in-out infinite alternate}
@keyframes c4gStoke{from{transform:rotate(-10deg)}to{transform:rotate(-70deg)}}`,
});

/* ---------- CAPTAIN DRIZZLE (Soggy Bottoms, Saint Soggy): a dripping fisherman with his own personal rain cloud and a beard that never dries. ---------- */
Rig.def('cap_soggy', {
  expr:'sad', pose:'idle', head:[38, -26, 124, 150], shadowW:50,
  act:{ n:'is fishing for footballs' },
  draw(k){
    const skin = '#e8b08a', yel = '#ffd43a', blue = '#2b6fd0', lb = '#8fe6ff', beard = '#cfd6e0', e = k.expr; let s = '';
    s += `<ellipse cx="100" cy="248" rx="58" ry="7" fill="${lb}" opacity=".55"/>`;
    s += k.leg('L', 88, 206, 42, 16, blue, blue) + k.leg('R', 112, 206, 42, 16, blue, blue);
    /* long oilskin coat */
    s += k.P('M64,132 Q64,116 84,114 H116 Q136,116 136,132 L150,214 Q100,226 50,214Z', yel, { inner:k.L('M100,120 V220', k.sh(yel, -.16), 2.4) + k.L('M54,206 Q100,218 146,206', blue, 6) + k.L('M70,140 Q66,180 62,206 M130,140 Q134,180 138,206', k.sh(yel, -.1), 2) });
    s += [140, 162, 184].map(y => k.R(95, y, 10, 5, 2, '#8a5a2a', { flat:true, sw:2 })).join('') + C4_txt(124, 196, '9', 20, blue, `stroke="${k.O}" stroke-width="1.2"`);
    const drop = (x, y, r = 1) => `<path d="M${x},${y} q-${4*r},${7*r} 0,${9*r} q${4*r},-${2*r} 0,-${9*r}Z" fill="${lb}" stroke="${k.O}" stroke-width="2"/>`;
    s += k.g('rg-drip', 100, 220, drop(56, 220) + drop(84, 228) + drop(118, 228) + drop(144, 220));
    /* left hand: a fishing net with a football in it */
    const lAng = k.pose === 'idle' ? 18 : undefined;
    const net = C4_up(k, 'L', 66, 132, 48, lAng, (x, y) => k.L(`M${x},${y + 14} L${x - 4},${y - 60}`, k.O, 8) + k.L(`M${x},${y + 14} L${x - 4},${y - 60}`, '#a0703a', 4)
      + C4_ball(k, x - 8, y - 66, .7, 20) + k.L(`M${x - 26},${y - 76} Q${x - 22},${y - 50} ${x - 8},${y - 52} Q${x + 8},${y - 52} ${x + 10},${y - 76} M${x - 20},${y - 76} L${x - 6},${y - 52} M${x - 8},${y - 76} L${x + 4},${y - 56} M${x + 2},${y - 76} L${x - 16},${y - 56}`, '#e8eef4', 1.6)
      + `<ellipse cx="${x - 8}" cy="${y - 76}" rx="18" ry="6" fill="none" stroke="${k.O}" stroke-width="6"/><ellipse cx="${x - 8}" cy="${y - 76}" rx="18" ry="6" fill="none" stroke="#a0703a" stroke-width="2.6"/>` + k.mitt(x, y, 11, skin));
    s += k.arm('L', 66, 132, 48, 12, skin, { sleeve:yel, ang:lAng, holds:net }) + k.arm('R', 134, 132, 48, 12, skin, { sleeve:yel });
    /* head: sou'wester, bulb nose, the soggy beard */
    const head = k.P('M70,90 Q68,66 100,64 Q132,66 130,90 Q132,112 120,122 Q100,130 80,122 Q68,112 70,90Z', skin)
      + k.eye(86, 92, 9, 10, { expr:e, lid:skin }) + k.eye(114, 92, 9, 10, { expr:e, lid:skin })
      + k.brow(86, 80, 18, 'L', { expr:e, col:'#9aa2b0', t:6 }) + k.brow(114, 80, 18, 'R', { expr:e, col:'#9aa2b0', t:6 })
      + k.P('M70,98 Q64,130 78,150 Q90,168 100,176 Q110,168 122,150 Q136,130 130,98 Q122,110 112,110 Q100,106 88,110 Q78,110 70,98Z', beard, { inner:k.L('M80,120 Q82,140 90,156 M92,124 Q94,146 98,166 M108,124 Q106,146 102,166 M120,120 Q118,140 110,156', '#a8b2c0', 2) })
      + drop(86, 160, .8) + drop(110, 172, .9)
      + k.mouth(100, 121, 11, { expr:e })
      + k.P('M100,108 Q88,104 82,112 Q80,122 74,126 Q84,126 88,118 Q94,113 100,113 Q106,113 112,118 Q116,126 126,126 Q120,122 118,112 Q112,104 100,108Z', beard, { sw:3.2, dx:-1.5, dy:-1.5 })
      + k.E(100, 102, 8, 7, '#e88a7a', { sw:3.4, dx:-2, dy:-2 }) + k.hl(97, 99, 2.5, 2, .6) + k.blush(76, 104, 6, .35) + k.blush(124, 104, 6, .35)
      + k.P('M66,68 Q64,34 100,32 Q136,34 134,68Z', yel, { inner:k.L('M100,34 V66 M82,38 Q78,52 80,66 M118,38 Q122,52 120,66', k.sh(yel, -.16), 2) })
      + k.P('M42,74 Q50,58 100,56 Q150,58 158,74 Q162,84 150,86 Q100,72 50,86 Q38,84 42,74Z', yel, { shd:k.sh(yel, -.2) })
      + k.L('M50,86 Q48,104 60,110 M150,86 Q152,104 140,110', blue, 3) + drop(46, 88, .8) + drop(154, 88, .8)
      /* his own personal rain cloud */
      + k.g('rg-cloud', 100, 0, k.g('rg-rain', 100, 16, k.L('M80,12 l-2,10 M94,14 l-2,10 M108,12 l-2,10 M122,14 l-2,10 M87,24 l-1,6 M115,24 l-1,6', blue, 2.6))
        + k.P('M74,6 Q62,0 70,-8 Q72,-20 88,-16 Q96,-26 110,-20 Q126,-22 126,-8 Q138,-2 128,6Z', '#9aa8c0', { shd:'#7a86a0', inner:k.hl(86, -12, 8, 3, .45, -10) }));
    s += k.g('rg-head', 100, 130, head);
    /* activity: casting a line */
    s += `<g class="rg-prop">${k.L('M150,250 L184,170', k.O, 7)}${k.L('M150,250 L184,170', '#a0703a', 3.5)}${k.L('M184,170 Q196,200 190,236', '#e8eef4', 1.6)}${C4_ball(k, 190, 240, .5, 30)}</g>`;
    return s;
  },
  css:`&.idle .rg-cloud,&.act .rg-cloud{animation:c4dCloud 2.4s ease-in-out infinite}
@keyframes c4dCloud{0%,100%{transform:translate(-3px,0)}50%{transform:translate(3px,-2px)}}
&.idle .rg-rain,&.act .rg-rain{animation:c4dRain .45s linear infinite}
@keyframes c4dRain{from{transform:translateY(-5px);opacity:1}to{transform:translateY(7px);opacity:.25}}
&.idle .rg-drip{animation:c4dDrip 1.2s ease-in infinite}
@keyframes c4dDrip{0%{transform:translateY(-4px);opacity:0}30%{opacity:1}100%{transform:translateY(14px);opacity:0}}
&.idle .rg-head{animation:c4dSigh 4s ease-in-out infinite}
@keyframes c4dSigh{0%,100%{transform:rotate(0)}60%{transform:rotate(-2deg) translateY(2px)}}`,
});

/* ---------- LORD PERCIVAL HOITY (Gilded Snobs, Hoity-Toity Hills): very tall, nose in the air (nostrils on show), monocle, top hat, ascot, gold-football cane. ---------- */
Rig.def('cap_hoity', {
  expr:'smug', pose:'idle', head:[42, -24, 116, 156], shadowW:36,
  act:{ n:'is inspecting the silverware' },
  draw(k){
    const skin = '#f6d8c4', pur = '#6a2fd0', gold = '#ffd23a', blk = '#2a2238', wh = '#fbf8f0', e = k.expr; let s = '';
    /* tailcoat tails behind, long thin legs with spats */
    s += k.P('M80,168 L62,226 Q72,232 88,222 L98,180Z', k.sh(pur, -.08)) + k.P('M120,168 L138,226 Q128,232 112,222 L102,180Z', k.sh(pur, -.08));
    s += k.leg('L', 93, 178, 64, 10, blk, '#1a1622', { sock:wh }) + k.leg('R', 107, 178, 64, 10, blk, '#1a1622', { sock:wh });
    /* puffed chest, gold waistcoat, ascot */
    s += k.P('M72,128 Q70,110 90,108 H110 Q130,110 128,128 L124,184 Q100,190 76,184Z', pur);
    s += k.P('M88,112 L100,146 L112,112 L116,180 Q100,184 84,180Z', gold, { sw:3.4, dx:-2, dy:-2, inner:k.L('M86,164 Q98,172 112,160', '#b08a1a', 2) }) + [152,162,172].map(y => k.dot(100, y, 2.4, blk)).join('');
    s += k.P('M86,110 L100,146 L78,128 Z', k.sh(pur, -.12), { flat:true, sw:3 }) + k.P('M114,110 L100,146 L122,128 Z', k.sh(pur, -.12), { flat:true, sw:3 });
    s += k.P('M90,104 Q100,98 110,104 Q114,118 105,122 L107,140 Q100,148 93,140 L95,122 Q86,118 90,104Z', wh, { sw:3.4, dx:-2, dy:-2 }) + k.C(100, 122, 3.4, gold, { flat:true, sw:2 });
    /* arms: left holds a teacup with the pinky out, right leans on the cane */
    const lAng = k.pose === 'idle' ? 46 : undefined, rAng = k.pose === 'idle' ? 12 : undefined;
    const cup = C4_up(k, 'L', 76, 122, 48, lAng, (x, y) => k.P(`M${x - 14},${y - 12} Q${x},${y - 6} ${x + 14},${y - 12} Q${x},${y - 16} ${x - 14},${y - 12}Z`, '#fff', { flat:true, sw:2.6 }) + k.P(`M${x - 9},${y - 28} H${x + 9} Q${x + 8},${y - 13} ${x},${y - 13} Q${x - 8},${y - 13} ${x - 9},${y - 28}Z`, '#fff', { sw:3, dx:-1.5, dy:-1.5 }) + k.L(`M${x - 8},${y - 22} H${x + 8}`, pur, 2) + k.L(`M${x + 9},${y - 25} q6,1 4,7 q-2,2 -5,1`, k.O, 2.4) + k.L(`M${x - 4},${y - 34} q-3,-5 0,-10 M${x + 3},${y - 36} q3,-5 0,-9`, '#c8c8d8', 1.8) + k.mitt(x, y - 2, 9, '#fff', { thumb:false }) + k.L(`M${x + 6},${y - 4} q8,-2 12,-7`, k.O, 7) + k.L(`M${x + 6},${y - 4} q8,-2 12,-7`, '#fff', 3.6));
    const cane = C4_up(k, 'R', 124, 122, 48, rAng, (x, y, wy) => k.L(`M${x},${y - 6} V${y + 245 - wy}`, k.O, 7) + k.L(`M${x},${y - 6} V${y + 245 - wy}`, blk, 3.6) + k.R(x - 3.5, y + 236 - wy, 7, 9, 2, gold, { flat:true, sw:2 }) + C4_ball(k, x, y - 14, .55, -30, gold, k.O) + k.mitt(x, y, 9, '#fff'));
    s += k.arm('L', 76, 122, 48, 9, '#fff', { sleeve:pur, ang:lAng, holds:cup }) + k.arm('R', 124, 122, 48, 9, '#fff', { sleeve:pur, ang:rAng, holds:cane });
    /* head tilted back: you see his nostrils, he sees your shoes */
    s += k.R(92, 96, 16, 14, 5, skin, { sw:4, dx:-2, dy:-2 });
    const head = `<g transform="rotate(-8 100 112)">` + k.P('M72,74 Q70,52 82,50 L84,84Z', '#7a6a5a', { sw:3, dx:-1.5, dy:-1.5 }) + k.P('M128,74 Q130,52 118,50 L116,84Z', '#7a6a5a', { sw:3, dx:-1.5, dy:-1.5 })
      + k.E(70, 86, 6, 8, skin, { sw:4, dx:-2, dy:-2 }) + k.E(130, 84, 6, 8, skin, { sw:4, dx:-2, dy:-2 })
      + k.P('M72,78 Q70,52 100,50 Q130,52 128,78 Q130,104 122,116 Q110,128 100,128 Q88,128 78,116 Q70,104 72,78Z', skin)
      + k.eye(88, 76, 9, 8, { expr:e, lid:skin, look:[1, 3] }) + k.eye(113, 74, 9, 8, { expr:e, lid:skin, look:[1, 3] })
      + k.brow(88, 62, 18, 'L', { expr:e, col:'#6a5a4a', t:4.5 }) + k.brow(113, 60, 18, 'R', { expr:e, col:'#6a5a4a', t:4.5 })
      + k.P('M100,74 Q95,88 92,98 Q100,106 109,98 Q106,88 100,74Z', k.sh(skin, -.04), { sw:3.6, dx:-2, dy:-2 }) + `<ellipse cx="96.5" cy="98" rx="2.2" ry="3" fill="${k.O}"/><ellipse cx="104" cy="98" rx="2.2" ry="3" fill="${k.O}"/>`
      + k.mouth(100, 115, 11, { expr:e }) + k.L('M87,108 Q94,104 100,107 Q106,104 113,108 M87,108 q-3,-1 -3,-4 M113,108 q3,-1 3,-4', '#6a5a4a', 2.4)
      + `<circle cx="113" cy="74" r="13" fill="#e8f6ff" fill-opacity=".25" stroke="${k.O}" stroke-width="5.5"/><circle cx="113" cy="74" r="13" fill="none" stroke="${gold}" stroke-width="2.6"/>` + k.L('M106,68 l5,-4', '#fff', 2) + k.L('M124,80 Q136,100 128,128', gold, 1.6, ' stroke-dasharray="2 2"')
      + k.P('M76,56 L80,-16 Q100,-20 120,-16 L124,56Z', pur, { inner:k.F('M70,38 H130 V50 H70Z', gold) + k.L('M86,-12 L84,36', '#fff', 3, ' opacity=".3"') })
      + k.P('M60,58 Q100,46 140,58 Q142,66 132,66 Q100,58 68,66 Q58,66 60,58Z', k.sh(pur, -.12), { sw:4, dx:-2, dy:-2 }) + `</g>`;
    s += k.g('rg-head', 100, 112, head);
    /* activity: a silver fork held up to the light */
    s += `<g class="rg-prop">${k.spark(40, 80, 7, '#fff')}${k.spark(30, 96, 4, gold)}</g>`;
    return s;
  },
  css:`&.idle .rg-head{animation:c4hSniff 3.2s ease-in-out infinite}
@keyframes c4hSniff{0%,70%,100%{transform:rotate(0)}76%,90%{transform:rotate(-6deg) translateY(-2px)}}
&.idle .rg-armL{animation:c4hSip 3.2s ease-in-out infinite}
@keyframes c4hSip{0%,100%{transform:rotate(46deg)}40%,60%{transform:rotate(58deg)}}
&.act .rg-armL{animation:c4hLook .8s ease-in-out infinite alternate}
@keyframes c4hLook{from{transform:rotate(60deg)}to{transform:rotate(120deg)}}`,
});

/* ---------- LADY HONKSWORTH: a goose. A butler. The secret villain of Season 1 (the Great Goose Incident). Tails, white gloves, monocle, and on the silver tray: THE SNAP. ---------- */
Rig.def('cap_goose', {
  expr:'smug', pose:'idle', head:[54, 14, 112, 108], shadowW:40,
  act:{ n:'is plotting something' },
  draw(k){
    const wh = '#fbf8ee', tux = '#2a2433', bk = '#ff8a2a', knob = '#e0601a', silver = '#c9ccd8', crim = '#b0283a', gold = '#ffd23a', e = k.expr; let s = '';
    /* tailcoat tails + webbed feet */
    s += k.P('M74,176 Q56,212 58,240 L78,228 L88,196Z', tux) + k.P('M126,176 Q144,212 142,240 L122,228 L112,196Z', tux);
    s += C4_web(k, 'L', 90, 206, 38, bk) + C4_web(k, 'R', 110, 206, 38, bk);
    /* the long goose neck, then the tuxedo body */
    s += k.hose([[100,132], [88,108], [96,84]], wh, 22, { noShade:true }) + k.L('M95,124 Q86,108 92,92', k.sh(wh, -.1), 5, ' opacity=".6"');
    s += k.P('M70,150 Q68,120 92,116 H108 Q132,120 130,150 Q140,196 122,210 Q100,220 78,210 Q60,196 70,150Z', tux, { inner:k.L('M76,150 Q72,180 80,204', '#4a4458', 2.4) });
    s += k.P('M90,118 L100,130 L110,118 Q118,170 112,208 Q100,214 88,208 Q82,170 90,118Z', wh, { sw:3.4, dx:-2, dy:-2 }) + [148,164,180].map(y => k.C(100, y, 2.6, tux, { flat:true, sw:1 })).join('');
    s += k.P('M90,118 L84,112 L92,124Z', wh, { flat:true, sw:2.4 }) + k.P('M110,118 L116,112 L108,124Z', wh, { flat:true, sw:2.4 });
    s += k.P('M100,124 L86,116 L86,132Z', crim, { flat:true, sw:3 }) + k.P('M100,124 L114,116 L114,132Z', crim, { flat:true, sw:3 }) + k.C(100, 124, 4, k.sh(crim, -.1), { flat:true, sw:2.6 });
    /* wings in tux sleeves, white gloves. Left: a napkin over the arm. Right: the silver tray, held high */
    const rAng = k.pose === 'idle' ? 128 : undefined;
    const napkin = k.P('M60,152 H82 L80,184 L72,176 L64,186Z', '#fff', { sw:3, dx:-1.5, dy:-1.5 });
    const tray = C4_up(k, 'R', 130, 132, 44, rAng, (x, y) => k.mitt(x, y, 10, '#fff', { thumb:false })
      + C4_ball(k, x, y - 20, .85, -8) + k.L(`M${x + 12},${y - 22} q8,-4 10,-12`, k.O, 1.4) + `<g transform="rotate(14 ${x + 24} ${y - 38})">${k.R(x + 14, y - 44, 20, 11, 2, '#fff7dc', { flat:true, sw:1.8 })}${C4_txt(x + 24, y - 35.5, 'SNAP', 6, crim)}</g>`
      + k.P(`M${x - 30},${y - 8} Q${x},${y - 2} ${x + 30},${y - 8} Q${x + 32},${y - 4} ${x + 28},${y - 2} Q${x},${y + 4} ${x - 28},${y - 2} Q${x - 32},${y - 4} ${x - 30},${y - 8}Z`, silver, { sw:3.4, dx:-1.5, dy:-1.5 }) + k.L(`M${x - 22},${y - 6} Q${x},${y - 2} ${x + 6},${y - 4}`, '#fff', 2));
    s += k.arm('L', 72, 132, 44, 12, wh, { sleeve:tux, skin:'#fff', holds:napkin }) + k.arm('R', 130, 132, 44, 12, wh, { sleeve:tux, skin:'#fff', ang:rAng, holds:tray });
    /* head: 3/4 view, beak to the right, monocle, one judgemental brow */
    const op = { shout:22, shock:16, grin:9, happy:7, angry:9, worried:3 }[e] || 0;
    const head = k.P('M70,62 Q68,34 98,32 Q126,32 128,58 Q130,84 112,94 Q98,100 84,94 Q70,86 70,62Z', wh, { shd:'#d8d6e4' })
      + k.hl(84, 44, 8, 4, .5, -20)
      + (op ? `<g transform="rotate(${op*.5} 120 72)">${k.P('M118,70 L154,76 L118,84Z', '#7a1c2e', { flat:true, sw:2.6 })}</g>` : '')
      + `<g transform="rotate(${op} 120 74)">${k.P('M116,72 Q140,74 152,78 Q138,86 118,84Z', k.sh(bk, -.1), { flat:true, sw:3.4 })}${op > 8 ? k.L('M124,76 l3,3 l3,-3 l3,3 l3,-3 l3,3', '#fff', 1.6) : ''}</g>`
      + k.P('M116,56 Q146,58 162,72 Q150,78 116,76Z', bk, { sw:3.8, dx:-2, dy:-2 }) + (op > 8 ? k.L('M124,76 l3,-3 l3,3 l3,-3 l3,3 l3,-3 l3,3', '#fff', 1.6) : '')
      + k.P('M112,54 Q118,42 128,48 Q130,58 120,60Z', knob, { sw:3.4, dx:-1.5, dy:-1.5 }) + k.dot(150, 68, 1.8, k.O)
      + k.eye(84, 60, 8, 9, { expr:e, lid:wh, look:[2, 0] }) + k.eye(106, 58, 9, 10, { expr:e, lid:wh, look:[2, 0] })
      + k.brow(84, 46, 15, 'L', { expr:e === 'smug' ? 'angry' : e, col:'#4a4a5a', t:5 }) + k.brow(106, 42, 17, 'R', { expr:e, col:'#4a4a5a', t:5 })
      + `<circle cx="106" cy="58" r="13" fill="#e8f6ff" fill-opacity=".25" stroke="${k.O}" stroke-width="5.5"/><circle cx="106" cy="58" r="13" fill="none" stroke="${gold}" stroke-width="2.6"/>` + k.L('M99,52 l5,-4', '#fff', 2) + k.L('M100,70 Q92,86 98,104', gold, 1.6, ' stroke-dasharray="2 2"')
      + k.blush(78, 76, 6, .25);
    s += k.g('rg-head', 98, 108, head);
    /* activity: a scheming list */
    s += `<g class="rg-prop">${k.P('M20,200 L46,196 L50,236 L24,240Z', '#fff7dc', { sw:3, dx:-1.5, dy:-1.5 })}${k.L('M28,208 h14 M28,216 h12 M29,224 h14', '#8a8a9a', 2)}${k.L('M26,206 l16,14', crim, 2.4)}</g>`;
    return s;
  },
  css:`&.idle .rg-head{animation:c4qLurk 2.8s ease-in-out infinite}
@keyframes c4qLurk{0%,100%{transform:translate(0,0) rotate(0)}40%{transform:translate(4px,-3px) rotate(5deg)}55%{transform:translate(-1px,0) rotate(-2deg)}}
&.idle .rg-armR{animation:c4qTray 2.8s ease-in-out infinite}
@keyframes c4qTray{0%,100%{transform:rotate(-128deg)}50%{transform:rotate(-122deg)}}
&.act .rg-head{animation:c4qHonk .35s ease-in-out infinite alternate}
@keyframes c4qHonk{from{transform:rotate(0)}to{transform:rotate(10deg) translateX(6px)}}`,
});

/* ================= SEASON 2: THE NIGHT LEAGUE ================= */

/* ---------- SLEEPY SUE (Sleepwalkers, Snooze Junction): pyjamas, nightcap, arms out, dragging a football-shaped pillow. ---------- */
Rig.def('cap_snooze', {
  expr:'sleepy', pose:'idle', head:[44, 14, 124, 126], shadowW:42,
  act:{ n:'is sleep-tackling' },
  draw(k){
    const skin = '#f2c9a5', pj = '#5a6fb0', lt = '#cfd8ff', hair = '#8a5030', pk = '#ffb0c8', e = k.expr; let s = '';
    const zomb = k.pose === 'idle';
    s += k.leg('L', 90, 190, 54, 14, pj, lt, { stripe:lt }) + k.leg('R', 110, 190, 54, 14, pj, lt, { stripe:lt });
    s += [[82,236],[118,236]].map(([x, y]) => k.E(x - 4, y - 4, 3.5, 8, lt, { flat:true, sw:2.6, x:` transform="rotate(-20 ${x - 4} ${y - 4})"` }) + k.E(x + 4, y - 4, 3.5, 8, lt, { flat:true, sw:2.6, x:` transform="rotate(20 ${x + 4} ${y - 4})"` }) + k.dot(x - 4, y + 4, 1.6, k.O) + k.dot(x + 4, y + 4, 1.6, k.O) + k.dot(x, y + 7, 1.8, pk)).join('');
    const lAng = zomb ? 84 : undefined, rAng = zomb ? 88 : undefined;
    /* striped pyjama top with a football pocket */
    s += k.P('M68,134 Q68,118 86,116 H114 Q132,118 132,134 L134,194 Q100,200 66,194Z', pj, { inner:[76,88,112,124].map(x => k.L(`M${x},116 V200`, lt, 3)).join('') });
    s += k.P('M86,116 L100,132 L114,116 L108,113 L100,123 L92,113Z', lt, { flat:true, sw:3 }) + [140,156,172].map(y => k.C(100, y, 2.6, '#fff', { flat:true, sw:1.6 })).join('');
    s += k.R(106, 142, 18, 16, 3, lt, { flat:true, sw:2.6 }) + C4_ball(k, 115, 150, .38, -20);
    /* zombie arms straight out; the right hand drags a football pillow by its tip */
    const pillow = C4_up(k, 'R', 130, 134, 50, rAng, (x, y) => `<g transform="rotate(8 ${x} ${y})">${k.E(x, y + 30, 14, 26, '#a0582a', { inner:k.L(`M${x - 4},${y + 22} V${y + 40} M${x - 7},${y + 26} H${x - 1} M${x - 7},${y + 31} H${x - 1} M${x - 7},${y + 36} H${x - 1}`, '#fff', 1.8) })}</g>` + k.mitt(x, y, 10, skin));
    s += k.arm('L', 70, 134, 50, 10, skin, { sleeve:pj, ang:lAng }) + k.arm('R', 130, 134, 50, 10, skin, { sleeve:pj, ang:rAng, holds:pillow });
    /* head lolling, bed hair, droopy nightcap with a pompom */
    const head = `<g transform="rotate(5 100 124)">`
      + k.P('M64,80 l-12,-4 l8,10 l-12,4 l12,6 M136,80 l12,-6 l-6,10 l12,2 l-12,8', hair, { flat:true, sw:4 }) + k.L('M64,80 l-12,-4 l8,10 l-12,4 l12,6 M136,80 l12,-6 l-6,10 l12,2 l-12,8', hair, 3)
      + k.P('M66,88 Q64,62 100,60 Q136,62 134,88 Q136,116 122,126 Q110,134 100,134 Q90,134 78,126 Q64,116 66,88Z', skin)
      + k.eye(86, 94, 10, 11, { expr:e, lid:skin }) + k.eye(114, 94, 10, 11, { expr:e, lid:skin })
      + k.brow(86, 80, 18, 'L', { expr:e, col:hair, t:5.5 }) + k.brow(114, 80, 18, 'R', { expr:e, col:hair, t:5.5 })
      + k.P('M100,100 Q96,104 96,110 Q100,113 104,110 Q104,104 100,100Z', k.sh(skin, -.05), { sw:3.2, dx:-1.5, dy:-1.5 })
      + k.mouth(100, 118, 12, { expr:e }) + k.blush(76, 108, 7, .35) + k.blush(124, 108, 7, .35)
      + (e === 'sleepy' || e === 'neutral' || e === 'sad' ? `<path d="M106,122 q-2,8 1,10 q3,-1 1,-10Z" fill="#9fe2ff" stroke="${k.O}" stroke-width="1.8"/>` : '')
      + k.P('M62,70 Q56,36 86,26 Q118,16 142,34 Q162,52 162,92 L150,94 Q150,60 134,50 Q142,62 140,70 Q100,56 62,70Z', pj, { inner:[[80,40],[104,30],[124,38],[146,62],[96,48]].map(([x, y]) => k.spark(x, y, 4, lt)).join('') })
      + k.P('M58,72 Q100,56 142,72 L142,62 Q100,46 60,62Z', lt, { sw:3.6, dx:-1.5, dy:-1.5 })
      + k.C(156, 100, 10, lt, { sw:3.6, dx:-2, dy:-2 }) + `</g>`;
    s += k.g('rg-head', 100, 124, head);
    s += `<g class="rg-z">${C4_txt(150, 34, 'z', 14, lt, `stroke="${k.O}" stroke-width="1.4"`)}${C4_txt(164, 18, 'Z', 18, lt, `stroke="${k.O}" stroke-width="1.6"`)}${C4_txt(180, -2, 'Z', 22, lt, `stroke="${k.O}" stroke-width="1.8"`)}</g>`;
    /* activity: a teddy-bear tackling dummy */
    s += `<g class="rg-prop">${k.C(176, 230, 16, '#c08a5a', { sw:3.6 })}${k.C(166, 214, 5, '#c08a5a', { flat:true, sw:3 })}${k.C(186, 214, 5, '#c08a5a', { flat:true, sw:3 })}${k.L('M170,230 l4,4 M174,230 l-4,4 M180,230 l4,4 M184,230 l-4,4', k.O, 2)}</g>`;
    return s;
  },
  css:`&.idle .rg-all{animation:c4zDrift 2.8s ease-in-out infinite}
@keyframes c4zDrift{0%,100%{transform:rotate(-2deg) translateX(-2px)}50%{transform:rotate(2deg) translateX(3px)}}
&.idle .rg-head{animation:c4zNod 2.8s ease-in-out infinite}
@keyframes c4zNod{0%,100%{transform:rotate(0)}60%{transform:rotate(8deg) translateY(2px)}70%{transform:rotate(-2deg)}}
&.idle .rg-z,&.act .rg-z{animation:c4zZ 2.4s ease-in-out infinite}
@keyframes c4zZ{0%{transform:translate(0,4px);opacity:1}100%{transform:translate(8px,-10px);opacity:.25}}`,
});

/* ---------- FORKLIFT FRANK (Night Crawlers, Port Nocturne): a wall of a dockworker. Hi-vis vest, knit cap, forklift-tine blocking pads, very tired eyes. ---------- */
Rig.def('cap_nocturne', {
  expr:'neutral', pose:'idle', head:[56, 2, 88, 100], shadowW:64,
  act:{ n:'is forklifting the bench' },
  draw(k){
    const skin = '#c88a62', navy = '#2a4f6a', hv = '#d4ff3a', lb = '#7ad0ff', steel = '#9aa4b4', refl = '#e8eef4', e = k.expr; let s = '';
    s += k.leg('L', 78, 200, 42, 24, navy, '#3a2a20') + k.leg('R', 122, 200, 42, 24, navy, '#3a2a20');
    /* a wall of thermal shirt, the hi-vis vest over it, number 88 */
    s += k.P('M34,126 Q32,94 68,88 H132 Q168,94 166,126 L154,204 Q100,216 46,204Z', navy, { inner:[60,72,128,140].map(x => k.L(`M${x},96 V210`, k.sh(navy, .06), 2)).join('') });
    const vest = d => k.P(d, hv, { shd:'#a8cc20', inner:k.F('M20,148 H180 V158 H20Z', refl) + k.F('M20,180 H180 V190 H20Z', refl) });
    s += vest('M42,112 Q48,94 74,90 L90,94 L94,206 Q70,206 48,202Z') + vest('M158,112 Q152,94 126,90 L110,94 L106,206 Q130,206 152,202Z');
    s += C4_txt(100, 150, '88', 22, lb, `stroke="${k.O}" stroke-width="1.4"`) + k.R(108, 162, 14, 10, 2, refl, { flat:true, sw:2 });
    /* huge arms, each fist gripping a forklift tine */
    const lAng = k.pose === 'idle' ? 18 : undefined, rAng = k.pose === 'idle' ? 18 : undefined;
    const tine = side => (x, y) => { const d = side === 'L' ? -1 : 1, tx = d < 0 ? x - 50 : x + 2; return k.R(x - 8, y - 54, 16, 74, 3, steel, { sw:4 }) + k.R(tx, y + 8, 48, 13, 3, steel, { sw:4, inner:[0,1,2].map(i => k.F(`M${(d < 0 ? tx : tx + 36) + i*4},${y + 8} h3 l-6,13 h-3Z`, '#ffcf3a')).join('') }) + k.L(`M${x - 4},${y - 50} V${y - 4}`, '#fff', 2, ' opacity=".5"') + k.mitt(x, y, 15, skin); };
    s += k.arm('L', 44, 106, 72, 22, skin, { sleeve:navy, ang:lAng, hr:15, holds:C4_up(k, 'L', 44, 106, 72, lAng, tine('L')) });
    s += k.arm('R', 156, 106, 72, 22, skin, { sleeve:navy, ang:rAng, hr:15, holds:C4_up(k, 'R', 156, 106, 72, rAng, tine('R')) });
    /* thick neck, small square head */
    s += k.R(80, 82, 40, 18, 8, skin, { sw:4, dx:-2, dy:-2 });
    const head = k.E(68, 66, 6, 8, skin, { sw:4, dx:-2, dy:-2 }) + k.E(132, 66, 6, 8, skin, { sw:4, dx:-2, dy:-2 })
      + k.P('M70,60 Q68,34 100,32 Q132,34 130,60 Q134,86 122,96 Q110,104 100,104 Q90,104 78,96 Q66,86 70,60Z', skin)
      + k.P('M72,80 Q74,100 100,104 Q126,100 128,80 Q120,92 100,92 Q80,92 72,80Z', k.sh(skin, -.1), { flat:true, sw:0 })
      + [[78,88],[84,94],[92,98],[108,98],[116,94],[122,88],[88,92],[112,92]].map(([x, y]) => k.dot(x, y, 1.3, '#5a3a2a')).join('')
      + k.eye(88, 64, 8, 9, { expr:e, lid:skin }) + k.eye(112, 64, 8, 9, { expr:e, lid:skin })
      + k.L('M80,74 Q88,78 96,74 M104,74 Q112,78 120,74', '#7a4a5a', 2.4)
      + k.brow(88, 54, 16, 'L', { expr:e, col:'#3a2a20', t:7 }) + k.brow(112, 54, 16, 'R', { expr:e, col:'#3a2a20', t:7 })
      + k.P('M100,66 Q94,72 96,80 Q100,84 106,80 Q104,72 100,66Z', k.sh(skin, -.06), { sw:3.2, dx:-1.5, dy:-1.5 })
      + k.mouth(100, 88, 11, { expr:e }) + k.L('M106,90 L124,84', k.O, 4.5) + k.L('M106,90 L124,84', '#e8c890', 2)
      + k.P('M66,50 Q64,12 100,10 Q136,12 134,50Z', navy, { inner:[76,88,100,112,124].map(x => k.L(`M${x},14 V48`, k.sh(navy, -.12), 2.4)).join('') })
      + k.R(62, 36, 76, 16, 6, k.sh(navy, .08), { sw:4, dx:-2, dy:-2, inner:k.L('M60,44 H140', lb, 3.5) });
    s += k.g('rg-head', 100, 100, head);
    /* activity: a pallet of crates */
    s += `<g class="rg-prop">${k.R(150, 224, 40, 22, 3, '#c09060', { sw:3.6 })}${k.R(154, 202, 32, 22, 3, '#c09060', { sw:3.6 })}${k.L('M150,235 H190 M170,202 V224', '#8a6030', 2)}</g>`;
    return s;
  },
  css:`&.idle .rg-armL{animation:c4fLiftL 2.2s ease-in-out infinite}
@keyframes c4fLiftL{0%,100%{transform:rotate(18deg)}50%{transform:rotate(12deg) translateY(-3px)}}
&.idle .rg-armR{animation:c4fLiftR 2.2s ease-in-out infinite}
@keyframes c4fLiftR{0%,100%{transform:rotate(-18deg)}50%{transform:rotate(-12deg) translateY(-3px)}}
&.idle .rg-head{animation:c4fNod 4s ease-in-out infinite}
@keyframes c4fNod{0%,70%,100%{transform:rotate(0)}80%{transform:rotate(5deg) translateY(3px)}88%{transform:rotate(-1deg)}}
&.act .rg-armL{animation:c4fUpL .6s ease-in-out infinite alternate}
@keyframes c4fUpL{from{transform:rotate(18deg)}to{transform:rotate(-30deg) translateY(-6px)}}
&.act .rg-armR{animation:c4fUpR .6s ease-in-out infinite alternate}
@keyframes c4fUpR{from{transform:rotate(-18deg)}to{transform:rotate(30deg) translateY(-6px)}}`,
});

/* ---------- PROFESSOR HOOTS (Barn Owls, Hootenholler): an owl in tweed and a bow tie, mortarboard, enormous eyes, chalk pointer and a football. ---------- */
Rig.def('cap_hooten', {
  expr:'neutral', pose:'idle', head:[44, 0, 112, 136], shadowW:42,
  act:{ n:'is lecturing on the playbook' },
  draw(k){
    const br = '#8a6a3a', crm = '#ffe9a8', tw = '#7a7048', red = '#c8403a', yel = '#ffd23a', tal = '#ffb22a', e = k.expr; let s = '';
    s += C4_claw(k, 'L', 90, 204, 38, tal) + C4_claw(k, 'R', 110, 204, 38, tal);
    s += k.E(90, 208, 9, 6, br, { flat:true, sw:3 }) + k.E(110, 208, 9, 6, br, { flat:true, sw:3 });
    /* round owl body in a tweed jacket; feathered chest */
    const tweed = [68,80,92,108,120,132].map(x => k.L(`M${x},116 V216`, k.sh(tw, -.1), 2)).join('') + [128,144,160,176,192,208].map(y => k.L(`M56,${y} H144`, k.sh(tw, -.1), 2)).join('') + [74,114,126].map(x => k.L(`M${x},116 V216`, '#c8a050', 1, ' opacity=".6"')).join('');
    s += k.P('M60,150 Q58,116 100,114 Q142,116 140,150 Q146,200 122,212 Q100,220 78,212 Q54,200 60,150Z', tw, { inner:tweed });
    s += k.P('M84,118 L100,176 L116,118Z', crm, { sw:3.4, dx:-1.5, dy:-1.5, inner:k.L('M94,132 l3,3 l3,-3 M100,144 l3,3 l3,-3 M92,146 l3,3 l3,-3 M98,158 l3,3 l3,-3', br, 1.8) });
    s += k.P('M100,124 L86,116 L86,132Z', red, { flat:true, sw:3, x:'' }) + k.P('M100,124 L114,116 L114,132Z', red, { flat:true, sw:3 }) + k.C(100, 124, 3.8, k.sh(red, -.1), { flat:true, sw:2.4 }) + k.L('M88,120 l4,2 M88,128 l4,-2 M112,120 l-4,2 M112,128 l-4,-2', '#fff', 1.2);
    s += k.R(116, 160, 16, 14, 2, k.sh(tw, -.08), { flat:true, sw:2.6 }) + k.L('M120,160 V148 M126,160 V152', k.O, 4) + k.L('M120,160 V148', '#fff', 2) + k.L('M126,160 V152', yel, 2);
    /* wings in tweed sleeves (with elbow patches); left a chalk pointer, right a football */
    const lAng = k.pose === 'idle' ? 30 : undefined, rAng = k.pose === 'idle' ? 16 : undefined;
    const patch = (sx, b) => k.E(sx + b, 158, 6, 8, '#5a4a2a', { flat:true, sw:2.4 });
    const pointer = C4_up(k, 'L', 62, 134, 44, lAng, (x, y) => k.L(`M${x + 2},${y + 6} L${x - 22},${y - 60}`, k.O, 6) + k.L(`M${x + 2},${y + 6} L${x - 22},${y - 60}`, '#a0703a', 2.8) + k.L(`M${x - 20},${y - 54} L${x - 23},${y - 62}`, '#fff', 3));
    const ball = C4_up(k, 'R', 138, 134, 44, rAng, (x, y) => C4_ball(k, x + 4, y + 2, .9, 40));
    s += k.arm('L', 62, 134, 44, 13, br, { sleeve:tw, ang:lAng, hand:false, holds:patch(62, 6) + pointer + C4_wtip(k, 60, 178, br) });
    s += k.arm('R', 138, 134, 44, 13, br, { sleeve:tw, ang:rAng, hand:false, holds:patch(138, -6) + ball + C4_wtip(k, 140, 178, br) });
    /* head: ear tufts, facial disc, the eyes, a mortarboard */
    const head = k.P('M56,92 Q52,56 66,40 L60,18 L84,32 Q100,28 116,32 L140,18 L134,40 Q148,56 144,92 Q142,126 100,130 Q58,126 56,92Z', br, { inner:k.L('M66,44 l4,6 M134,44 l-4,6 M60,104 q4,4 8,0 M132,104 q4,4 8,0', k.sh(br, -.15), 2) })
      + k.P('M100,54 Q82,42 68,58 Q58,76 64,98 Q74,118 100,116 Q126,118 136,98 Q142,76 132,58 Q118,42 100,54Z', crm, { sw:3.4, dx:-2, dy:-2 })
      + k.eye(82, 80, 16, 17, { expr:e, lid:crm, white:yel, ps:1.15 }) + k.eye(118, 80, 16, 17, { expr:e, lid:crm, white:yel, ps:1.15 })
      + k.brow(82, 56, 26, 'L', { expr:e, col:'#5a3a1a', t:6 }) + k.brow(118, 56, 26, 'R', { expr:e, col:'#5a3a1a', t:6 })
      + C4_beak(k, 100, 100, 8, tal, e)
      + `<g transform="rotate(-8 100 28)">${k.P('M82,30 L82,40 Q100,46 118,40 L118,30Z', '#2a2433', { sw:3.6, dx:-1.5, dy:-1.5 })}${k.P('M70,28 L100,16 L130,28 L100,40Z', '#2a2433', { shd:'#1a1622', sw:3.6 })}${k.L('M100,28 Q120,30 126,46', yel, 2.4)}${k.E(126, 50, 3, 5, yel, { flat:true, sw:2 })}</g>`;
    s += k.g('rg-head', 100, 126, head);
    /* activity: a chalkboard with the play */
    s += `<g class="rg-prop">${k.R(140, 176, 50, 40, 3, '#2a4a3a', { sw:4 })}${k.L('M150,190 l5,5 M155,190 l-5,5 M178,204 m-4,0 a4,4 0 1,0 8,0 a4,4 0 1,0 -8,0 M156,196 Q166,186 176,200', '#fff', 1.8)}${k.L('M150,216 L146,240 M180,216 L184,240', '#8a5a2a', 3)}</g>`;
    return s;
  },
  css:`&.idle .rg-head{animation:c4oTurn 3.6s ease-in-out infinite}
@keyframes c4oTurn{0%,30%,100%{transform:rotate(0)}38%,52%{transform:rotate(-14deg)}60%,74%{transform:rotate(12deg)}}
&.idle .rg-armL{animation:c4oPoint 1.8s ease-in-out infinite}
@keyframes c4oPoint{0%,100%{transform:rotate(30deg)}50%{transform:rotate(44deg)}}
&.act .rg-head{animation:c4oSpin 1.4s ease-in-out infinite}
@keyframes c4oSpin{0%,20%{transform:rotate(0)}70%,100%{transform:rotate(360deg)}}`,
});

/* ---------- LUNAR LARRY (Lunar Lunches, Moonpie Mesa): an astronaut whose helmet is a moon pie. Bitten. Moon boots and a football mission patch. ---------- */
Rig.def('cap_moonpie', {
  expr:'happy', pose:'idle', head:[38, 24, 124, 124], shadowW:48,
  act:{ n:'is planting a flag' },
  draw(k){
    const lav = '#a79de0', ind = '#4a3aa8', suit = '#eeeaf8', ch = '#6a3a22', crm = '#fff4e4', skin = '#f0c49c', e = k.expr; let s = '';
    /* backpack peeks out both sides */
    s += k.R(50, 116, 100, 78, 12, ind, { inner:k.L('M58,130 H66 M58,140 H66', lav, 3) });
    /* chunky moon boots */
    const boot = (side, hx) => { const fx = hx + (side === 'L' ? -4 : 4); return k.g('rg-leg' + side, hx, 192, k.hose([[hx, 192], [hx + (side === 'L' ? -2 : 2), 212], [fx, 226]], suit, 20) + k.R(fx - 19, 222, 38, 26, 10, ind, { inner:k.L(`M${fx - 19},${238} H${fx + 19}`, lav, 4) })); };
    s += boot('L', 86) + boot('R', 114);
    /* puffy suit, chest control box, football mission patch */
    s += k.P('M62,136 Q60,118 82,116 H118 Q140,118 138,136 L140,196 Q100,206 60,196Z', suit, { inner:k.L('M62,156 Q100,164 138,156 M62,178 Q100,186 138,178', lav, 3) });
    s += k.R(84, 140, 32, 22, 4, ind, { sw:3.6, dx:-1.5, dy:-1.5 }) + k.C(92, 151, 3.4, '#ff6a6a', { flat:true, sw:1.8 }) + k.C(102, 151, 3.4, '#ffd23a', { flat:true, sw:1.8 }) + k.R(108, 147, 5, 8, 1, lav, { flat:true, sw:1.6 });
    s += k.C(124, 130, 9, lav, { sw:3, dx:-1.5, dy:-1.5 }) + C4_ball(k, 124, 130, .38, -25);
    s += k.L('M66,128 Q54,110 66,98', k.O, 9) + k.L('M66,128 Q54,110 66,98', lav, 4.5);
    /* puffy sleeves, white gloves */
    s += k.arm('L', 64, 130, 50, 15, '#fff', { sleeve:suit, hr:12 }) + k.arm('R', 136, 130, 50, 15, '#fff', { sleeve:suit, hr:12 });
    s += k.R(74, 116, 52, 11, 5, lav, { sw:3.6, dx:-1.5, dy:-1.5 });
    /* THE HELMET: a moon pie. chocolate, marshmallow, chocolate, a bite out of the top right */
    const vc = k.id();
    const head = k.P('M100,30 Q124,30 136,38 Q130,46 138,50 Q140,58 148,58 Q154,68 154,82 Q154,136 100,138 Q46,136 46,82 Q48,30 100,30Z', ch, { shd:'#4a2414', inner:k.L('M60,52 q8,-6 14,0 t14,0 t14,0 t14,0', '#8a5a3a', 3) + k.L('M134,40 Q130,46 138,50 Q140,58 148,58', '#c08a5a', 4) })
      + k.hl(66, 48, 10, 5, .3, -30)
      + k.P('M40,84 Q42,74 52,77 Q60,72 68,77 Q76,72 84,77 L116,77 Q124,72 132,77 Q140,72 148,77 Q158,74 160,84 Q158,94 148,92 Q140,96 132,92 L68,92 Q60,96 52,92 Q42,94 40,84Z', crm, { shd:'#e8d8c0', sw:4 })
      + `<clipPath id="${vc}"><circle cx="100" cy="92" r="27"/></clipPath><circle cx="100" cy="92" r="27" fill="#9fd4f4"/><g clip-path="url(#${vc})">${k.C(100, 100, 24, skin, { sw:3 })}`
      + k.eye(91, 94, 6, 7, { expr:e, lid:skin }) + k.eye(109, 94, 6, 7, { expr:e, lid:skin })
      + k.brow(91, 83, 10, 'L', { expr:e, col:'#6a4a2a', t:4 }) + k.brow(109, 83, 10, 'R', { expr:e, col:'#6a4a2a', t:4 })
      + k.mouth(100, 106, 8, { expr:e }) + k.blush(84, 103, 4.5, .4) + k.blush(116, 103, 4.5, .4)
      + `<path d="M76,80 Q86,66 104,66 L96,76 Q86,76 80,88Z" fill="#fff" opacity=".45"/></g>`
      + `<circle cx="100" cy="92" r="27" fill="none" stroke="${k.O}" stroke-width="4.5"/><circle cx="100" cy="92" r="31" fill="none" stroke="${k.O}" stroke-width="8"/><circle cx="100" cy="92" r="31" fill="none" stroke="#c8c4dc" stroke-width="4"/>`
      + [[60,110],[140,112],[66,124],[134,124]].map(([x, y]) => k.dot(x, y, 1.8, '#4a2414')).join('');
    s += k.g('rg-head', 100, 130, head);
    /* activity: a flag on a pole (with a football on it) */
    s += `<g class="rg-prop">${k.L('M166,250 V150', k.O, 6)}${k.L('M166,250 V150', '#d8dce6', 3)}${k.P('M168,152 H196 V176 H168Z', lav, { sw:3.4, dx:-1.5, dy:-1.5 })}${C4_ball(k, 182, 164, .4, 0)}</g>`;
    return s;
  },
  css:`&.idle .rg-all{animation:c4lFloat 3s ease-in-out infinite}
@keyframes c4lFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
&.idle .rg-armL{animation:c4lArmL 3s ease-in-out infinite}
@keyframes c4lArmL{0%,100%{transform:rotate(14deg)}50%{transform:rotate(30deg)}}
&.idle .rg-armR{animation:c4lArmR 3s ease-in-out infinite}
@keyframes c4lArmR{0%,100%{transform:rotate(-14deg)}50%{transform:rotate(-30deg)}}
&.act .rg-all{animation:c4lHop .7s ease-in-out infinite alternate}
@keyframes c4lHop{from{transform:translateY(0)}to{transform:translateY(-14px)}}`,
});

/* ---------- FOREMAN GRIMSBY (Overtimers, Graveyard Shiftington): ghostly pale, enormous eye bags, hard hat, a punch-card time clock and a mug of OT coffee. ---------- */
Rig.def('cap_shifting', {
  expr:'neutral', pose:'idle', head:[48, 14, 104, 128], shadowW:40,
  act:{ n:'is punching the clock' },
  draw(k){
    const skin = '#d4e0d0', cov = '#3a3a4a', grn = '#9aff9a', bag = '#6a5a8a', e = k.expr; let s = '';
    s += `<ellipse cx="100" cy="136" rx="78" ry="118" fill="${grn}" opacity=".1"/><ellipse cx="100" cy="140" rx="62" ry="102" fill="${grn}" opacity=".1"/>`;
    s += k.leg('L', 90, 190, 54, 14, cov, '#22222a') + k.leg('R', 110, 190, 54, 14, cov, '#22222a');
    /* coveralls with a reflective green band, name tag, pencils */
    s += k.P('M66,136 Q66,120 84,118 H116 Q134,120 134,136 L134,194 Q100,202 66,194Z', cov, { inner:k.F('M60,172 H140 V180 H60Z', grn) + k.L('M100,122 V196', '#2a2a36', 2.4) });
    s += k.R(106, 134, 24, 10, 2, '#e8eef0', { flat:true, sw:2 }) + C4_txt(118, 142, 'GRIM', 6.5, cov) + k.L('M74,150 V138 M80,150 V140', k.O, 4) + k.L('M74,150 V138', '#ffd23a', 2) + k.L('M80,150 V140', '#e8eef0', 2) + k.R(70, 148, 16, 12, 2, k.sh(cov, .06), { flat:true, sw:2.4 });
    /* left: the punch-card time clock; right: a mug of overtime coffee */
    const lAng = k.pose === 'idle' ? 10 : undefined;
    const clock = C4_up(k, 'L', 70, 134, 50, lAng, (x, y) => k.P(`M${x - 6},${y - 58} H${x + 6} V${y - 34} H${x - 6}Z`, '#f4ecd0', { flat:true, sw:2.4 }) + k.L(`M${x - 2},${y - 54} v3 M${x + 2},${y - 48} v3 M${x - 2},${y - 44} v3`, k.O, 1.6)
      + k.R(x - 19, y - 40, 38, 44, 5, '#8a8a9c', { inner:k.L(`M${x - 12},${y - 36} H${x + 12}`, '#5a5a6a', 3) }) + k.C(x, y - 16, 11, '#f8f8f0', { sw:3 }) + k.L(`M${x},${y - 16} V${y - 24} M${x},${y - 16} L${x + 6},${y - 13}`, k.O, 2) + k.dot(x, y - 16, 1.6, '#e0302a') + k.mitt(x - 14, y + 2, 10, skin));
    const mug = (x, y) => k.R(x - 9, y - 18, 18, 20, 3, '#e8eef0', { sw:3.4, dx:-1.5, dy:-1.5 }) + C4_txt(x, y - 4, 'OT', 7.5, '#3a8a3a') + k.L(`M${x + 9},${y - 14} q7,0 7,6 q0,6 -7,6`, k.O, 2.6) + k.L(`M${x - 3},${y - 22} q-3,-5 0,-10 q3,-5 0,-10 M${x + 4},${y - 22} q3,-5 0,-9`, grn, 2) + k.mitt(x, y + 2, 10, skin);
    s += k.arm('L', 70, 134, 50, 12, skin, { sleeve:cov, ang:lAng, holds:clock, hand:false }) + k.arm('R', 130, 134, 50, 12, skin, { sleeve:cov, hand:false, holds:C4_up(k, 'R', 130, 134, 50, undefined, mug) });
    /* gaunt pale head with a hard hat (headlamp, football sticker) */
    s += k.R(92, 112, 16, 14, 5, skin, { sw:4, dx:-2, dy:-2 });
    const head = k.E(66, 94, 6, 9, skin, { sw:4, dx:-2, dy:-2 }) + k.E(134, 94, 6, 9, skin, { sw:4, dx:-2, dy:-2 })
      + k.P('M68,84 Q66,58 100,56 Q134,58 132,84 Q134,114 122,128 Q110,138 100,138 Q90,138 78,128 Q66,114 68,84Z', skin, { shd:'#a8bca8' })
      + k.L('M76,112 q4,8 10,12 M124,112 q-4,8 -10,12', '#a8bca8', 2.4)
      + k.P('M72,96 Q86,114 100,96 Q94,106 86,108 Q78,106 72,96Z', bag, { flat:true, sw:2 }) + k.P('M100,96 Q114,114 128,96 Q122,106 114,108 Q106,106 100,96Z', bag, { flat:true, sw:2 })
      + k.L('M74,104 Q86,118 98,104 M102,104 Q114,118 126,104', '#8a7aa8', 2)
      + k.eye(86, 88, 11, 11, { expr:e, lid:skin, ps:.7 }) + k.eye(114, 88, 11, 11, { expr:e, lid:skin, ps:.7 })
      + k.brow(86, 74, 18, 'L', { expr:e, col:'#6a6a7a', t:5 }) + k.brow(114, 74, 18, 'R', { expr:e, col:'#6a6a7a', t:5 })
      + k.P('M100,92 Q96,100 95,110 Q100,114 105,110 Q104,100 100,92Z', k.sh(skin, -.05), { sw:3.2, dx:-1.5, dy:-1.5 })
      + [[84,126],[90,130],[100,132],[110,130],[116,126],[94,126],[106,126]].map(([x, y]) => k.dot(x, y, 1.2, '#7a8a7a')).join('')
      + k.mouth(100, 120, 12, { expr:e })
      + k.P('M60,74 Q60,34 100,32 Q140,34 140,74Z', grn, { shd:'#6ad06a', inner:k.L('M100,32 V72', k.sh(grn, -.2), 6) + k.L('M100,33 V72', k.sh(grn, .1), 2) })
      + k.P('M50,74 Q100,64 150,74 Q152,82 144,82 Q100,74 56,82 Q48,82 50,74Z', k.sh(grn, -.12), { sw:4, dx:-2, dy:-2 })
      + k.C(100, 50, 7, '#fff3a0', { sw:3, dx:-1.5, dy:-1.5 }) + k.hl(98, 48, 2.5, 2, .8) + C4_ball(k, 124, 56, .42, -20) + k.hl(74, 44, 7, 4, .4, -30);
    s += k.g('rg-head', 100, 132, head);
    /* activity: the card goes in, the clock goes PUNCH */
    s += `<g class="rg-prop">${C4_txt(150, 60, 'KA-CHUNK', 12, grn, `stroke="${k.O}" stroke-width="1.4"`)}</g>`;
    return s;
  },
  css:`&.idle .rg-all{animation:c4wFloat 3.4s ease-in-out infinite}
@keyframes c4wFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
&.idle .rg-head{animation:c4wDroop 3.4s ease-in-out infinite}
@keyframes c4wDroop{0%,60%,100%{transform:rotate(0)}70%,80%{transform:rotate(6deg) translateY(3px)}85%{transform:rotate(-1deg)}}
&.act .rg-armL{animation:c4wPunch .5s ease-in infinite}
@keyframes c4wPunch{0%,100%{transform:rotate(10deg)}50%{transform:rotate(-40deg)}}`,
});

/* ---------- ROCKET GHOUL RITA (Rocket Ghouls, Cape Coffinaveral): a green ghoul in a retro bubble helmet with twin fin rockets and a rocket-powered football. ---------- */
Rig.def('cap_coffin', {
  expr:'grin', pose:'idle', head:[42, 12, 116, 132], shadowW:48,
  act:{ n:'is counting down to launch' },
  draw(k){
    const gh = '#8ad06a', plum = '#6a2a5a', org = '#ff9a4a', hair = '#2a1a33', e = k.expr; let s = '';
    /* twin fin rockets on her back */
    const rocket = x => { const d = x < 100 ? -1 : 1; return k.P(`M${x + d*12},${148} L${x + d*28},${180} L${x + d*12},${174}Z`, plum) + k.P(`M${x - 12},${174} L${x - 12},${110} Q${x},${78} ${x + 12},${110} L${x + 12},${174}Z`, org, { inner:k.F(`M${x - 20},${118} H${x + 20} V${126} H${x - 20}Z`, plum) + k.C(x, 144, 5, '#bff0ff', { flat:true, sw:2.4 }) }) + k.R(x - 9, 172, 18, 9, 2, '#5a5a6a', { flat:true, sw:3 })
      + k.g('rg-flame', x, 181, k.P(`M${x - 8},${181} Q${x - 6},${196} ${x},${206} Q${x + 6},${196} ${x + 8},${181}Z`, '#ffd23a', { flat:true, sw:2.6 }) + k.P(`M${x - 4},${182} Q${x},${194} ${x + 4},${182}Z`, '#fff6c0', { flat:true, sw:0 })); };
    s += rocket(50) + rocket(150);
    s += k.leg('L', 90, 190, 54, 13, plum, org) + k.leg('R', 110, 190, 54, 13, plum, org);
    /* space suit: number 13, harness to the rockets */
    s += k.P('M66,136 Q66,120 84,118 H116 Q134,120 134,136 L134,194 Q100,202 66,194Z', plum, { inner:k.F('M60,176 H140 V184 H60Z', org) });
    s += k.L('M66,140 L58,132 M134,140 L142,132', k.O, 8) + k.L('M66,140 L58,132 M134,140 L142,132', '#9a9aaa', 4);
    s += C4_txt(100, 166, '13', 24, org, `stroke="${k.O}" stroke-width="1.4"`);
    /* arms; the right holds a football with its own fins and flame */
    const rAng = k.pose === 'idle' ? 24 : undefined;
    const rball = C4_up(k, 'R', 132, 134, 48, rAng, (x, y) => k.P(`M${x + 12},${y - 14} L${x + 24},${y - 22} L${x + 18},${y - 6}Z`, org, { flat:true, sw:2.4 }) + k.P(`M${x - 14},${y - 2} Q${x - 26},${y + 6} ${x - 32},${y + 2} Q${x - 26},${y - 4} ${x - 12},${y - 8}Z`, '#ffd23a', { flat:true, sw:2.4 }) + C4_ball(k, x, y - 8, .85, -28) + k.mitt(x + 6, y, 9, gh));
    s += k.arm('L', 68, 134, 48, 11, gh, { sleeve:plum }) + k.arm('R', 132, 134, 48, 11, gh, { sleeve:plum, ang:rAng, holds:rball });
    s += k.R(70, 124, 60, 12, 5, '#c8ccd8', { sw:4, dx:-2, dy:-2, inner:k.L('M76,130 H124', org, 3) });
    /* head: ghoul in a goldfish-bowl helmet */
    const head = k.P('M72,84 L52,66 L70,100Z', gh, { sw:3.6, dx:-1.5, dy:-1.5 }) + k.P('M128,84 L148,66 L130,100Z', gh, { sw:3.6, dx:-1.5, dy:-1.5 })
      + k.P('M70,86 Q68,56 100,54 Q132,56 130,86 Q132,112 118,124 Q108,132 100,132 Q92,132 82,124 Q68,112 70,86Z', gh, { shd:'#5aa04a' })
      + k.P('M68,82 Q62,50 100,48 Q140,50 132,82 Q126,66 116,70 Q108,58 98,68 Q88,58 80,70 Q74,64 68,82Z', hair, { sw:4 }) + k.L('M70,80 Q66,100 70,112 M130,80 Q136,98 132,108', hair, 3.4)
      + k.L('M82,66 l14,-3 M86,61 l1,7 M91,60 l1,7', '#3a5a2a', 2)
      + k.E(86, 90, 15, 15, '#5a8a4a', { flat:true, sw:0 }) + k.E(114, 88, 16, 16, '#5a8a4a', { flat:true, sw:0 })
      + k.eye(86, 90, 11, 12, { expr:e, lid:gh, white:'#fff7c0', pupil:'#c0306a' }) + k.eye(114, 88, 12, 13, { expr:e, lid:gh, white:'#fff7c0', pupil:'#c0306a' })
      + k.brow(86, 74, 18, 'L', { expr:e, col:hair, t:5 }) + k.brow(114, 72, 18, 'R', { expr:e, col:hair, t:5 })
      + k.L('M97,104 l-2,5 M103,104 l2,5', '#3a5a2a', 2.6)
      + k.mouth(100, 116, 14, { expr:e }) + (['neutral','smug','sleepy','sad','worried'].includes(e) ? k.P('M104,117 l2,7 l3,-7Z', '#fff', { flat:true, sw:1.8 }) : '')
      + `<circle cx="100" cy="88" r="54" fill="#bff0ff" fill-opacity=".14" stroke="${k.O}" stroke-width="4.5"/><circle cx="100" cy="88" r="49" fill="none" stroke="#fff" stroke-width="2" opacity=".35"/>`
      + k.L('M60,66 Q70,44 94,38', '#fff', 6, ' opacity=".7"') + k.dot(56, 80, 3, '#fff') + k.L('M136,118 Q144,108 148,96', '#fff', 3, ' opacity=".4"')
      + k.L('M100,34 V18', k.O, 4) + k.C(100, 16, 5.5, org, { sw:3, dx:-1.5, dy:-1.5 });
    s += k.g('rg-head', 100, 128, head);
    /* activity: countdown */
    s += `<g class="rg-prop">${C4_txt(160, 40, '3..2..1', 13, org, `stroke="${k.O}" stroke-width="1.4"`)}</g>`;
    return s;
  },
  css:`&.idle .rg-all{animation:c4rHover 1.6s ease-in-out infinite}
@keyframes c4rHover{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
& .rg-flame{animation:c4rFl .16s steps(2) infinite}
@keyframes c4rFl{0%{transform:scale(1,1)}100%{transform:scale(1.15,1.4)}}
&.act .rg-flame{animation:c4rBlast .1s steps(2) infinite}
@keyframes c4rBlast{0%{transform:scale(1.4,2.2)}100%{transform:scale(1.6,2.8)}}
&.act .rg-all{animation:c4rShake .08s linear infinite alternate}
@keyframes c4rShake{from{transform:translate(-1px,0)}to{transform:translate(1px,-2px)}}`,
});

/* ---------- MAYOR SUNNY DAYZ (Sunbeams, Eternal Noon): her head IS the sun. Shades pushed down, a power suit with shoulder pads, a ringing alarm clock, and a finger for anyone napping. ---------- */
Rig.def('cap_noon', {
  expr:'grin', pose:'point', head:[34, 12, 132, 132], shadowW:40,
  act:{ n:'is banning naps' },
  draw(k){
    const sun = '#ffcf2a', ray = '#ffa81a', crm = '#fff6c8', crim = '#d8303a', skin = '#f2c9a5', blk = '#1e1a24', e = k.expr; let s = '';
    s += k.leg('L', 92, 196, 52, 10, skin, crim) + k.leg('R', 108, 196, 52, 10, skin, crim);
    s += k.P('M70,176 H130 L126,208 Q100,212 74,208Z', crm, { inner:k.L('M100,182 V210', k.sh(crm, -.12), 2) });
    /* power suit with ENORMOUS shoulder pads */
    s += k.P('M44,128 Q44,110 70,108 L86,114 H114 L130,108 Q156,110 156,128 L144,136 L134,186 Q100,194 66,186 L56,136Z', crm, { inner:k.L('M64,140 L70,184 M136,140 L130,184', k.sh(crm, -.1), 2) });
    s += k.P('M88,114 L100,142 L112,114Z', crim, { flat:true, sw:3 });
    s += k.P('M86,114 L100,152 L78,132 L84,118Z', sun, { flat:true, sw:3 }) + k.P('M114,114 L100,152 L122,132 L116,118Z', sun, { flat:true, sw:3 });
    s += [160,174].map(y => k.C(100, y, 3, '#e8a820', { flat:true, sw:1.8 })).join('');
    s += k.C(126, 140, 8, '#fff', { sw:2.6, dx:-1, dy:-1 }) + C4_txt(126, 144, 'Z', 9, '#5a6fb0') + k.L('M120,146 L132,134', crim, 2.6);
    s += k.L('M90,116 Q92,146 104,150', crim, 2) + k.R(100, 148, 12, 7, 3, '#d8dce6', { flat:true, sw:2.2 }) + k.dot(109, 151.5, 1.4, k.O);
    /* arms: left brandishes a ringing alarm clock, right points accusingly */
    const clock = C4_up(k, 'L', 62, 128, 50, undefined, (x, y) => k.C(x - 9, y - 32, 5, '#e8a820', { flat:true, sw:2.4 }) + k.C(x + 9, y - 32, 5, '#e8a820', { flat:true, sw:2.4 }) + k.C(x, y - 18, 13, crim, { sw:3.6, dx:-1.5, dy:-1.5 }) + k.C(x, y - 18, 9, '#fff', { flat:true, sw:2 }) + k.L(`M${x},${y - 18} V${y - 24} M${x},${y - 18} L${x + 4},${y - 16}`, k.O, 1.8) + k.L(`M${x - 22},${y - 34} l-5,-4 M${x + 22},${y - 34} l5,-4 M${x - 24},${y - 24} h-6 M${x + 24},${y - 24} h6`, k.O, 2.2) + k.mitt(x, y, 10, skin));
    const finger = (sx, sy) => `<path d="M${sx - 1},${sy + 56} q-1,12 3,14 q5,0 4,-14" fill="${skin}" stroke="${k.O}" stroke-width="3.2" stroke-linejoin="round"/>`;
    s += k.arm('L', 62, 128, 50, 11, skin, { sleeve:crm, holds:clock }) + k.arm('R', 138, 128, 50, 11, skin, { sleeve:crm, holds:k.pose === 'point' ? finger(140, 128) : '' });
    /* head: the sun */
    const rays = Array.from({ length:12 }, (_, i) => { const a = i*Math.PI/6, r1 = 34, r2 = i % 2 ? 54 : 60, w = .2, P = (r, t) => `${(100 + r*Math.cos(t)).toFixed(1)},${(84 + r*Math.sin(t)).toFixed(1)}`; return `M${P(r1, a - w)} Q${P(r2*.8, a - w*.2)} ${P(r2, a)} Q${P(r2*.8, a + w*.2)} ${P(r1, a + w)}Z`; }).join(' ');
    const head = k.g('rg-rays', 100, 84, `<path d="${rays}" fill="${ray}" stroke="${k.O}" stroke-width="4" stroke-linejoin="round"/>`)
      + k.C(100, 84, 38, sun, { shd:'#f0a818' }) + k.hl(84, 64, 10, 6, .45, -30)
      + k.eye(86, 74, 9, 9, { expr:e, lid:sun }) + k.eye(114, 74, 9, 9, { expr:e, lid:sun })
      + k.brow(86, 60, 16, 'L', { expr:e, col:'#c8701a', t:5 }) + k.brow(114, 60, 16, 'R', { expr:e, col:'#c8701a', t:5 })
      + k.P('M68,80 H96 Q96,96 83,96 Q70,96 68,80Z', blk, { flat:true, sw:3.4 }) + k.P('M104,80 H132 Q130,96 117,96 Q104,96 104,80Z', blk, { flat:true, sw:3.4 }) + k.L('M96,82 Q100,79 104,82 M68,81 L62,78 M132,81 L138,78', k.O, 3) + k.L('M73,84 l6,6 M109,84 l6,6', '#fff', 2, ' opacity=".7"')
      + k.mouth(100, 106, 15, { expr:e }) + k.blush(72, 102, 6, .45) + k.blush(128, 102, 6, .45);
    s += k.g('rg-head', 100, 122, head);
    /* activity: an air horn */
    s += `<g class="rg-prop">${k.R(20, 120, 18, 22, 4, crim, { sw:3.4 })}${k.P('M38,124 L56,114 L56,148 L38,138Z', '#d8dce6', { sw:3.4 })}${k.L('M62,118 l8,-6 M64,131 h10 M62,144 l8,6', k.O, 2.6)}</g>`;
    return s;
  },
  css:`& .rg-rays{animation:c4nRays 14s linear infinite}
@keyframes c4nRays{to{transform:rotate(360deg)}}
&.idle .rg-armR{animation:c4nJab .7s ease-in-out infinite alternate}
@keyframes c4nJab{from{transform:rotate(-92deg)}to{transform:rotate(-100deg) translateX(3px)}}
&.idle .rg-armL{animation:c4nRing .12s linear infinite alternate}
@keyframes c4nRing{from{transform:rotate(12deg)}to{transform:rotate(16deg)}}
&.act .rg-head{animation:c4nFlare .5s ease-in-out infinite alternate}
@keyframes c4nFlare{from{transform:scale(1)}to{transform:scale(1.06)}}`,
});
