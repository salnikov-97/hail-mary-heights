/* ===== v3 characters, Season 2 "Night Shift": Tilly, Nurse Nancy, Boo, the Count =====
   Night palettes: blues, lavenders and mint, kept warm with skin, brass and a red accent so they read on dark skies too. */

/* the pose angle k.arm will use for this side (CSS rotate value: L +angle, R -angle) */
const C3_ang = (k, side, ang) => { const pa = ang ?? Rig.POSES[k.pose]?.[side === 'L' ? 0 : 1] ?? 14; return side === 'L' ? pa : -pa; };
/* something held "world-upright" in a hand: counter-rotates the arm angle around the hand (in the arm's hanging frame) */
const C3_up = (k, side, sx, sy, len, ang, f, tilt = 0) => { const a = C3_ang(k, side, ang), hx = sx + (side === 'L' ? -2 : 2), hy = sy + len + 3; return `<g transform="rotate(${-a + tilt} ${hx} ${hy})">${f(hx, hy)}</g>`; };
/* a short or rolled sleeve over a bare rubber-hose arm (goes in holds, so it rides the arm's pivot) */
const C3_sleeve = (k, side, sx, sy, w, col, cuff, l = 20) => { const d = side === 'L' ? 1 : -1; return k.hose([[sx, sy], [sx + d*1.5, sy + l*.5], [sx + d*3, sy + l]], col, w + 5) + k.R(sx + d*3 - (w + 10)/2, sy + l - 5, w + 10, 10, 4.5, cuff, { sw:3.4, dx:-2, dy:-2 }); };

/* ---------- TILLY "JACKKNIFE" TRUCKTON: burly overnight trucker. Trucker cap, plaid flannel, MOM tattoo, thermos, brass air horn. ---------- */
Rig.def('tilly', {
  expr:'grin', pose:'idle', head:[34, 10, 132, 132], shadowW:48,
  act:{ n:'is blasting the air horn', prop:'horn' },
  draw(k){
    const skin = '#c98e60', hair = '#9a4026', flan = '#4a7cc8', flanD = '#26478a', red = '#dd4a3c', jean = '#2f3b68', boot = '#6a3a22', brass = '#ecb84a', navy = '#27305c', e = k.expr;
    let s = '';
    /* sturdy legs, work boots */
    s += k.leg('L', 86, 194, 48, 19, jean, boot, { sock:'#8a5030' }) + k.leg('R', 114, 194, 48, 19, jean, boot, { sock:'#8a5030' });
    /* flannel: a broad, square-shouldered block with a blue/red plaid */
    const plaid = [64,86,114,136].map(x => `<rect x="${x - 4.5}" y="110" width="9" height="100" fill="${flanD}" opacity=".5"/>`).join('') + [144,168,192].map(y => `<rect x="40" y="${y - 4.5}" width="120" height="9" fill="${flanD}" opacity=".5"/>`).join('')
      + [75,125].map(x => `<rect x="${x - 1.2}" y="110" width="2.4" height="100" fill="${red}" opacity=".85"/>`).join('') + [156,180].map(y => `<rect x="40" y="${y - 1.2}" width="120" height="2.4" fill="${red}" opacity=".85"/>`).join('');
    s += k.P('M54,146 Q52,124 78,120 L100,130 L122,120 Q148,124 146,146 L138,200 Q100,208 62,200Z', flan, { inner:plaid });
    s += k.P('M84,121 L100,148 L116,121Z', '#f1eadb', { sw:3.2, flat:true }) + k.L('M92,124 Q100,130 108,124', '#c9bfa8', 2);
    s += k.P('M79,119 L97,143 L74,136Z', '#5f90d8', { sw:3.2, dx:-2, dy:-2 }) + k.P('M121,119 L103,143 L126,136Z', '#5f90d8', { sw:3.2, dx:-2, dy:-2 });
    s += k.L('M100,148 V198', flanD, 2.4) + [160,174,188].map(y => k.dot(100, y, 2.2, '#f1eadb')).join('');
    s += k.R(68, 150, 22, 7, 2.5, '#5f90d8', { flat:true, sw:2.6 }) + k.R(110, 150, 22, 7, 2.5, '#5f90d8', { flat:true, sw:2.6 });
    /* belt + big brass buckle */
    s += k.R(62, 192, 76, 10, 3, '#3a2418', { flat:true, sw:3.4 }) + k.R(87, 188, 26, 17, 4, brass, { sw:3.4, dx:-2, dy:-2 }) + k.L('M93,196 h14', '#a67a22', 2.4);
    /* arms: rolled flannel sleeves, MOM heart on the left forearm, thermos in the left hand */
    const idleL = k.pose === 'idle' || k.pose === 'hold' ? -46 : undefined;
    const tattoo = `<g transform="translate(136 168) rotate(${-C3_ang(k, 'R')})">${k.P('M0,5 Q-8,-1 -5,-5 Q-2,-8 0,-4 Q2,-8 5,-5 Q8,-1 0,5Z', '#e0445a', { flat:true, sw:1.8 })}<rect x="-8" y="-2.5" width="16" height="6" rx="1.5" fill="#fff4d8" stroke="${k.O}" stroke-width="1.2"/><text x="0" y="2.2" font-size="5" font-family="Arial Black" text-anchor="middle" fill="${k.O}">MOM</text></g>`;
    const thermos = C3_up(k, 'L', 62, 136, 46, idleL, (x, y) => `<g class="rg-steam">${k.L(`M${x - 4},${y - 38} q-4,-5 0,-9 q4,-4 0,-9 M${x + 4},${y - 40} q-3,-4 0,-7 q3,-3 0,-7`, '#ffffff', 2.4, ' opacity=".85"')}</g>`
      + k.R(x - 10, y - 26, 20, 46, 6, '#3f9a6c') + k.L(`M${x - 10},${y - 14} H${x + 10}`, '#2a6a4a', 3) + k.R(x - 11, y - 35, 22, 12, 3, '#c9d2e2', { sw:3.4, dx:-2, dy:-2 }) + k.hl(x - 5, y - 20, 2, 4, .5)
      + k.mitt(x, y + 6, 13, skin));
    const armL = k.arm('L', 62, 136, 46, 14, skin, { ang:idleL, holds:C3_sleeve(k, 'L', 62, 136, 14, flan, '#6d9be0') + (idleL ? thermos : '') });
    /* the AIR HORN rides the right hand (shown only in act): red canister, brass trumpet, sound waves */
    const horn = `<g class="rg-prop">${k.R(131, 174, 18, 26, 4, red)}${k.P('M136,198 L135,214 Q124,226 120,236 Q140,244 160,236 Q156,226 145,214 L144,198Z', brass)}<ellipse cx="140" cy="236" rx="19" ry="5" fill="#7a4a10" stroke="${k.O}" stroke-width="3"/>${k.hl(132, 222, 2.5, 7, .55, 20)}${k.mitt(140, 187, 13.5, skin)}
      ${k.g('rg-blast', 140, 240, k.L('M124,248 Q140,256 156,248 M118,258 Q140,270 162,258 M112,268 Q140,284 168,268', '#ffe27a', 4) + k.spark(110, 250, 5, '#fff') + k.spark(170, 252, 4, '#ffe27a'))}</g>`;
    const armR = k.arm('R', 138, 136, 46, 14, skin, { holds:C3_sleeve(k, 'R', 138, 136, 14, flan, '#6d9be0') + tattoo + horn });
    if(!idleL) s += armL;
    /* neck + head */
    s += k.R(90, 112, 20, 18, 6, skin, { sw:4, dx:-2, dy:-2 });
    const cap = `<g transform="rotate(-5 100 60)">`
      + k.P('M58,72 Q54,26 100,22 Q146,26 142,72Z', navy, { inner:[...Array(12)].map((_, i) => [...Array(7)].map((_, j) => k.dot(52 + i*8 + (j % 2)*4, 28 + j*7, 1.4, '#55619a')).join('')).join('') })
      + k.P('M72,70 Q70,32 100,28 Q130,32 128,70Z', '#f6eed8', { sw:3.8, dx:-3, dy:-2 })
      + `<ellipse cx="100" cy="49" rx="15" ry="12" fill="${navy}" stroke="${k.O}" stroke-width="2.4"/>`
      + `<g transform="translate(101 50) scale(.72)">${k.dot(-8, -11, 4.4, '#e2e8f2') + k.F('M-11,-14 Q-20,-8 -16,3 Q-13,-5 -8,-7Z', '#e2e8f2') + k.L('M-8,-6 Q-6,2 -1,8', '#e2e8f2', 5.5) + k.dot(-4.5, -2.5, 2.8, '#e2e8f2') + k.L('M-8,-4 L-14,9', '#e2e8f2', 3) + k.L('M-1,8 L10,-1 L13,10 L16,10', '#e2e8f2', 3.6)}</g>`
      + k.C(100, 23, 3.5, red, { flat:true, sw:2.6 })
      + k.P('M50,70 Q100,54 150,70 Q156,80 144,82 Q100,68 56,82 Q44,80 50,70Z', red, { sw:4, dx:-2, dy:-3 }) + k.hl(70, 66, 8, 2.4, .4, -10)
      + `</g>`;
    const head = k.P('M126,56 Q158,52 164,80 Q170,106 156,126 Q160,104 150,92 Q142,80 126,74Z', hair, { sw:3.8, dx:-2, dy:-2 }) + k.L('M152,84 q6,10 4,22', k.sh(hair, -.12), 2)
      + k.E(58, 96, 8, 10, skin, { sw:4, dx:-2, dy:-2 }) + k.E(142, 96, 8, 10, skin, { sw:4, dx:-2, dy:-2 })
      + `<circle cx="57" cy="110" r="5" fill="none" stroke="${k.O}" stroke-width="5"/><circle cx="57" cy="110" r="5" fill="none" stroke="${brass}" stroke-width="2.4"/>`
      + k.P('M60,84 Q60,54 100,52 Q140,54 140,84 Q142,112 130,126 Q116,138 100,138 Q84,138 70,126 Q58,112 60,84Z', skin) + k.hl(78, 92, 6, 4, .25, -20)
      + k.P('M60,72 Q54,90 62,104 Q64,92 70,86 Q66,78 72,70Z', hair, { sw:3.4, dx:-2, dy:-2 }) + k.P('M140,72 Q146,90 138,104 Q136,92 130,86 Q134,78 128,70Z', hair, { sw:3.4, dx:-2, dy:-2 })
      + k.eye(84, 94, 10, 12, { expr:e, lid:skin, look:[1, 1] }) + k.eye(116, 94, 10, 12, { expr:e, lid:skin, look:[1, 1] })
      + k.brow(84, 80, 20, 'L', { expr:e, col:hair, t:7 }) + k.brow(116, 80, 20, 'R', { expr:e, col:hair, t:7 })
      + k.P('M100,98 Q93,100 93,108 Q94,114 101,113 Q108,112 107,105 Q106,99 100,98Z', k.sh(skin, -.04), { sw:3.4, dx:-2, dy:-2 }) + k.hl(97, 104, 2, 3, .5)
      + [[72,108],[77,112],[69,113],[128,108],[123,112],[131,113]].map(([x, y]) => k.dot(x, y, 1.5, '#8a5232')).join('')
      + k.mouth(100, 122, 16, { expr:e }) + k.blush(72, 116, 7, .35) + k.blush(128, 116, 7, .35)
      + cap;
    s += k.g('rg-head', 100, 132, head) + armR;
    if(idleL) s += armL;
    return s;
  },
  css:`&.idle .rg-armL{animation:TySip 4.2s ease-in-out infinite}
@keyframes TySip{0%,42%,100%{transform:rotate(-46deg)}56%,80%{transform:rotate(-76deg)}}
&.idle .rg-head{animation:TyTip 4.2s ease-in-out infinite}
@keyframes TyTip{0%,42%,100%{transform:rotate(0)}56%,80%{transform:rotate(5deg) translateY(-1px)}}
& .rg-steam{animation:TySteam 1.6s ease-in-out infinite;transform-origin:62px 140px}
@keyframes TySteam{0%,100%{opacity:.3;transform:translateY(2px)}50%{opacity:1;transform:translateY(-3px)}}
&.act .rg-armR{animation:TyHorn .28s ease-in-out infinite alternate}
@keyframes TyHorn{from{transform:rotate(-166deg)}to{transform:rotate(-154deg)}}
&.act .rg-blast{animation:TyWave .5s linear infinite}
@keyframes TyWave{from{transform:scale(.6);opacity:1}to{transform:scale(1.2);opacity:.2}}
&.act .rg-head{animation:TyRumble .12s steps(2) infinite}
@keyframes TyRumble{0%{transform:translate(-1px,0) rotate(-2deg)}100%{transform:translate(1px,-1px) rotate(2deg)}}`,
});

/* ---------- NURSE NANCY "NODOFF" NIGHTINGALE: graveyard-shift nurse. Moon cap, lavender scrubs, heavy lids, a giant syringe of mint lullaby serum. ---------- */
Rig.def('nancy', {
  expr:'sleepy', pose:'idle', head:[36, 4, 128, 136], shadowW:42,
  act:{ n:'is counting sheep', prop:'sheep' },
  draw(k){
    const skin = '#f2c6a4', hair = '#6b3a2c', scrub = '#b59de8', scrubD = '#8c72cc', mint = '#6ff2c4', cap = '#fbfaff', moon = '#ffd65a', e = k.expr;
    let s = '';
    s += k.leg('L', 88, 196, 46, 14, scrub, mint, { sock:'#ffffff' }) + k.leg('R', 112, 196, 46, 14, scrub, mint, { sock:'#ffffff' });
    /* scrubs top: soft, a bit boxy, hem hanging over the pants */
    s += k.P('M66,146 Q64,126 84,123 L100,131 L116,123 Q136,126 134,146 L138,202 Q100,210 62,202Z', scrub, { inner:k.L('M76,180 Q100,186 124,180', scrubD, 1.6, ' opacity=".6"') });
    s += k.P('M86,124 L100,146 L114,124Z', skin, { sw:3.2, flat:true }) + k.L('M84,123 L100,149 L116,123', scrubD, 3);
    /* pens + chest pocket, stethoscope, ID badge */
    s += k.L('M76,154 V142', k.O, 6) + k.L('M76,154 V142', '#ff6a8a', 3.4) + k.L('M83,154 V140', k.O, 6) + k.L('M83,154 V140', mint, 3.4);
    s += k.R(70, 150, 22, 20, 3, scrub, { sw:3, dx:-2, dy:-2 });
    s += k.L('M82,126 Q74,146 86,164 M118,126 Q124,140 116,150', k.O, 7) + k.L('M82,126 Q74,146 86,164 M118,126 Q124,140 116,150', '#5d6c94', 3.6) + k.C(88, 168, 6, '#d7dcea', { sw:3, dx:-1.5, dy:-1.5 });
    s += k.L('M114,150 V160', k.O, 2) + k.R(106, 160, 18, 22, 3, '#ffffff', { sw:3, dx:-1.5, dy:-1.5 }) + k.R(109, 164, 12, 4, 1.5, mint, { flat:true, sw:0 }) + k.C(115, 174, 3.4, '#e7d8f8', { flat:true, sw:1.6 });
    /* left arm: short sleeve, free; right arm: the comedy syringe, held up like a staff */
    const syr = C3_up(k, 'R', 132, 138, 46, undefined, (x, y) => `<g transform="translate(${x} ${y})">`
      + `<ellipse cx="0" cy="-16" rx="22" ry="40" fill="${mint}" opacity=".22"/>`
      + k.L('M0,-50 V-76', k.O, 6) + k.L('M0,-50 V-76', '#b8c2d6', 2.6) + k.R(-5, -54, 10, 10, 2, '#d7dcea', { flat:true, sw:3 })
      + k.R(-3.5, 12, 7, 26, 2, '#d7dcea', { flat:true, sw:3 }) + k.R(-12, 34, 24, 7, 3, '#d7dcea', { sw:3, dx:-1.5, dy:-1.5 })
      + k.R(-11, -46, 22, 60, 7, '#eaf6ff', { shd:'#c6d4ec' }) + `<rect x="-7" y="-34" width="14" height="44" rx="4" fill="${mint}"/>` + `<rect x="-7" y="-34" width="14" height="5" rx="2" fill="#b8ffe6"/>`
      + k.dot(-2, -20, 2, '#fff') + k.dot(3, -8, 1.4, '#fff') + k.dot(-3, 2, 1.7, '#fff') + k.L('M5,-40 h5 M7,-30 h3 M5,-20 h5 M7,-10 h3 M5,0 h5', k.O, 1.6) + k.hl(-6, -26, 1.8, 12, .7)
      + k.R(-17, 12, 34, 7, 3, '#d7dcea', { sw:3, dx:-1.5, dy:-1.5 }) + k.mitt(0, -4, 11.5, skin) + `</g>`, 10);
    s += k.arm('L', 68, 138, 46, 11, skin, { holds:C3_sleeve(k, 'L', 68, 138, 11, scrub, '#c9b6f2', 16) });
    s += k.arm('R', 132, 138, 46, 11, skin, { holds:C3_sleeve(k, 'R', 132, 138, 11, scrub, '#c9b6f2', 16) + (k.pose === 'cheer' || k.pose === 'wave' ? '' : syr) });
    s += k.R(91, 112, 18, 16, 6, skin, { sw:4, dx:-2, dy:-2 });
    /* head: bob + messy bun with a pencil, moon cap, heavy lids, eye bags */
    const head = k.L('M80,20 L122,42', k.O, 8) + k.L('M80,20 L122,42', '#ffd23a', 4.4) + k.L('M80,20 L84,22', '#ff8aa0', 4.4)
      + k.C(100, 32, 15, hair, { sw:4 }) + k.L('M92,26 q6,-6 14,0', k.sh(hair, .1), 2.2)
      + k.P('M54,98 Q44,58 70,44 Q100,32 130,44 Q156,58 146,98 Q150,120 136,128 L132,92 Q100,74 68,92 L64,128 Q50,120 54,98Z', hair)
      + k.E(60, 98, 7, 9, skin, { sw:4, dx:-2, dy:-2 }) + k.E(140, 98, 7, 9, skin, { sw:4, dx:-2, dy:-2 })
      + k.P('M62,88 Q62,58 100,56 Q138,58 138,88 Q140,114 128,127 Q114,138 100,138 Q86,138 72,127 Q60,114 62,88Z', skin) + k.hl(80, 96, 6, 4, .25, -20)
      + k.P('M62,86 Q60,56 100,52 Q140,56 138,86 Q130,72 118,74 Q110,64 100,72 Q88,64 80,76 Q70,72 62,86Z', hair, { sw:4 }) + k.L('M66,62 q-8,-4 -6,-12 M134,60 q8,-3 7,-11 M108,52 q2,-6 8,-6', hair, 3)
      + k.P('M70,56 L76,30 Q100,24 124,30 L130,56 Q100,62 70,56Z', cap, { shd:'#d6d0ec' }) + k.L('M73,46 Q100,52 127,46', '#cfc6e8', 2.4)
      + `<path d="M104,30 A9,9 0 1,0 104,48 A7,7 0 1,1 104,30Z" fill="${moon}" stroke="${k.O}" stroke-width="2.4" stroke-linejoin="round"/>` + k.spark(112, 36, 3.4, moon)
      + k.eye(84, 94, 11, 12, { expr:e, lid:skin, look:[0, 2] }) + k.eye(116, 94, 11, 12, { expr:e, lid:skin, look:[0, 2] })
      + k.L('M74,108 Q84,113 94,108 M106,108 Q116,113 126,108', '#b07c9c', 2.2, ' opacity=".8"')
      + k.brow(84, 77, 18, 'L', { expr:e, col:hair, t:5 }) + k.brow(116, 77, 18, 'R', { expr:e, col:hair, t:5 })
      + k.P('M100,100 Q95,102 95,108 Q96,113 101,112 Q106,111 105,106 Q104,101 100,100Z', k.sh(skin, -.04), { sw:3.2, dx:-2, dy:-2 })
      + k.mouth(100, 121, 13, { expr:e }) + k.blush(72, 116, 7) + k.blush(128, 116, 7)
      + `<g class="rg-yawn" style="opacity:0">${k.P('M100,114 Q110,114 110,124 Q110,134 100,134 Q90,134 90,124 Q90,114 100,114Z', '#7a1c2e', { flat:true, sw:3.6 })}<ellipse cx="100" cy="130" rx="6" ry="3" fill="#ff7a8a"/></g>`;
    s += k.g('rg-head', 100, 132, head);
    /* drifting Zzz (idle/act only) */
    s += `<g class="rg-zz">${['M146,60 h8 l-8,9 h8','M158,42 h10 l-10,12 h10','M172,20 h12 l-12,14 h12'].map(d => k.L(d, k.O, 6) + k.L(d, '#cfe0ff', 2.6)).join('')}</g>`;
    /* activity: counting sheep over a little fence */
    s += `<g class="rg-prop">${k.L('M14,248 V224 M44,248 V224 M8,232 H50 M8,242 H50', k.O, 7)}${k.L('M14,248 V224 M44,248 V224 M8,232 H50 M8,242 H50', '#e8d2a8', 3.6)}
      <g transform="translate(29 222)">${k.g('rg-sheep', 0, 0, k.L('M-7,6 v9 M-2,7 v9 M4,7 v9 M8,6 v9', k.O, 3) + k.P('M-12,4 Q-18,-1 -12,-6 Q-10,-13 -2,-11 Q4,-16 9,-10 Q16,-9 14,-2 Q18,5 10,8 Q2,12 -4,8 Q-12,12 -12,4Z', '#fbfbff', { sw:3, dx:-2, dy:-2 }) + k.E(14, -4, 6, 5, '#4a3a5a', { sw:2.6, dx:-1, dy:-1 }) + k.L('M12,-4 q2,1 4,0', '#fff', 1.4))}</g>
      ${k.g('rg-count', 44, 180, `<text x="44" y="184" font-size="15" font-family="Arial Black" text-anchor="middle" fill="${moon}" stroke="${k.O}" stroke-width="1.2">347</text>`)}</g>`;
    return s;
  },
  css:`& .rg-zz{display:none}
&.idle .rg-zz,&.act .rg-zz{display:inline;animation:NnZz 3s ease-in-out infinite;transform-origin:150px 60px}
@keyframes NnZz{0%{opacity:0;transform:translate(-6px,8px) scale(.7)}30%,70%{opacity:1}100%{opacity:0;transform:translate(6px,-8px) scale(1.05)}}
&.idle .rg-head{animation:NnNod 5s ease-in infinite}
@keyframes NnNod{0%,6%{transform:rotate(0)}14%,22%{transform:rotate(-3deg) translateY(-2px)}30%{transform:rotate(0)}74%{transform:rotate(10deg) translateY(6px)}76%{transform:rotate(-5deg) translateY(-4px)}80%,100%{transform:rotate(0)}}
&.idle .rg-yawn{animation:NnYawn 5s ease-in-out infinite}
@keyframes NnYawn{0%,6%,30%,100%{opacity:0}12%,24%{opacity:1}}
&.act .rg-head{animation:NnNod2 2.4s ease-in-out infinite}
@keyframes NnNod2{0%,100%{transform:rotate(0)}50%{transform:rotate(6deg) translateY(3px)}}
&.act .rg-armL{animation:NnCnt 1.2s ease-in-out infinite}
@keyframes NnCnt{0%,100%{transform:rotate(40deg)}50%{transform:rotate(62deg)}}
&.act .rg-sheep{animation:NnHop 1.2s linear infinite}
@keyframes NnHop{0%{transform:translate(-26px,0);opacity:0}12%{opacity:1}50%{transform:translate(0,-28px)}88%{opacity:1}100%{transform:translate(26px,0);opacity:0}}
&.act .rg-count{animation:NnPop 1.2s ease-out infinite}
@keyframes NnPop{0%,40%{transform:scale(.6);opacity:0}55%{transform:scale(1.2);opacity:1}100%{transform:scale(1);opacity:1}}`,
});

/* ---------- MORTIMER "BOO" BUMBERSHOOT: ghost landlord. Floating sheet with a wavy tail, bowler, monocle, keys, a hooked black umbrella. ---------- */
Rig.def('boo', {
  expr:'smug', pose:'idle', head:[40, 4, 120, 136], shadowW:30,
  act:{ n:'is collecting the rent', prop:'notice' },
  draw(k){
    const ghost = '#eeeaff', hat = '#2d2645', band = '#7a5cc8', gold = '#f0c24a', umb = '#2b2442', stache = '#a69cd2', e = k.expr;
    let s = `<ellipse cx="96" cy="140" rx="70" ry="92" fill="#d6cfff" opacity=".2"/>`;
    /* keys + umbrella in the right hand, hanging with gravity */
    const umbrella = C3_up(k, 'R', 128, 140, 40, undefined, (x, y) => {
      const hook = `M${x - 9},${y - 4} Q${x - 10},${y - 20} ${x},${y - 20} Q${x + 10},${y - 20} ${x + 10},${y - 6} V${y + 12}`;
      return k.L(hook, k.O, 8) + k.L(hook, '#8a5a34', 4) + k.L(`M${x + 10},${y + 52} V${y + 62}`, k.O, 5) + k.L(`M${x + 10},${y + 52} V${y + 62}`, '#c9cfe0', 2)
        + k.P(`M${x + 10},${y + 10} Q${x + 22},${y + 24} ${x + 18},${y + 44} L${x + 10},${y + 56} L${x + 2},${y + 44} Q${x - 2},${y + 24} ${x + 10},${y + 10}Z`, umb, { shd:'#1a1530' })
        + k.L(`M${x + 10},${y + 14} Q${x + 14},${y + 32} ${x + 12},${y + 48}`, '#5a4a8a', 2) + k.R(x + 3, y + 26, 15, 6, 2, band, { flat:true, sw:2.6 });
    });
    const keys = C3_up(k, 'R', 128, 140, 40, undefined, (x, y) => k.g('rg-keys', x, y + 4, `<circle cx="${x}" cy="${y + 14}" r="8" fill="none" stroke="${k.O}" stroke-width="5.5"/><circle cx="${x}" cy="${y + 14}" r="8" fill="none" stroke="${gold}" stroke-width="2.6"/>`
      + [-28, 0, 28].map(r => `<g transform="rotate(${r} ${x} ${y + 22})"><circle cx="${x}" cy="${y + 25}" r="3.2" fill="${gold}" stroke="${k.O}" stroke-width="2"/>${k.L(`M${x},${y + 28} V${y + 38} h3 M${x},${y + 34} h3`, k.O, 4.4)}${k.L(`M${x},${y + 28} V${y + 38} h3 M${x},${y + 34} h3`, gold, 2)}</g>`).join('')));
    /* RENT DUE notice in the left hand (act only) */
    const notice = `<g class="rg-prop">${C3_up(k, 'L', 72, 140, 40, 72, (x, y) => `<g transform="rotate(-6 ${x} ${y})">${k.P(`M${x - 20},${y - 34} L${x + 18},${y - 36} L${x + 20},${y - 2} L${x - 18},${y}Z`, '#fff8e4', { sw:3.2, dx:-2, dy:-2 })}<text x="${x}" y="${y - 22}" font-size="10" font-family="Arial Black" text-anchor="middle" fill="#d8303a">RENT</text><text x="${x}" y="${y - 10}" font-size="10" font-family="Arial Black" text-anchor="middle" fill="#d8303a">DUE!</text>${k.mitt(x, y, 10, ghost)}</g>`)}</g>`;
    /* the sheet: shoulders, a drape, a wavy tail curling off to the right; translucent as one piece */
    const body = k.P('M128,136 Q144,170 134,198 Q126,216 112,220 Q102,230 90,222 Q78,230 66,222 Q50,226 40,212 Q32,200 38,184 Q42,200 54,202 Q66,202 66,188 Q58,160 72,136 Q74,120 90,118 H110 Q126,120 128,136Z', ghost, { shd:'#c9c2f0', inner:k.L('M84,150 Q76,186 70,214 M102,156 Q100,190 94,218 M120,152 Q124,180 116,208', '#c9c2f0', 2.4) });
    s += `<g opacity=".86">` + body
      + k.arm('L', 72, 140, 40, 13, ghost, { holds:notice })
      + k.arm('R', 128, 140, 40, 13, ghost, { holds:umbrella + keys }) + `</g>`;
    /* head: a round sheet dome (translucent), bowler, monocle, handlebar mustache */
    const head = `<g opacity=".9">${k.P('M62,98 Q60,52 100,50 Q140,52 138,98 Q138,126 120,134 Q100,140 80,134 Q62,126 62,98Z', ghost, { shd:'#c9c2f0' })}</g>` + k.hl(78, 80, 8, 5, .6, -25)
      + k.eye(84, 94, 11, 13, { expr:e, lid:ghost, look:[0, 1] }) + k.eye(116, 94, 11, 13, { expr:e, lid:ghost, look:[0, 1] })
      + `<circle cx="116" cy="94" r="16" fill="#cfe6ff" fill-opacity=".18" stroke="${k.O}" stroke-width="6"/><circle cx="116" cy="94" r="16" fill="none" stroke="${gold}" stroke-width="3"/>` + k.L('M130,103 Q136,124 128,140 Q122,150 126,160', gold, 1.8) + k.hl(110, 86, 3, 5, .7, 30)
      + k.brow(84, 74, 20, 'L', { expr:e, col:'#7a70a8', t:5.5 }) + k.brow(116, 72, 20, 'R', { expr:e === 'smug' || e === 'neutral' ? 'shock' : e, col:'#7a70a8', t:5.5 })
      + k.E(100, 106, 6, 5, k.sh(ghost, -.07), { sw:3.2, dx:-1.5, dy:-1.5 })
      + k.mouth(100, 123, 13, { expr:e })
      + k.P('M100,113 Q91,107 83,112 Q75,118 69,110 Q70,123 84,121 Q94,120 100,116 Q106,120 116,121 Q130,123 131,110 Q125,118 117,112 Q109,107 100,113Z', stache, { sw:3.4, dx:-1.5, dy:-1.5 })
      + k.blush(72, 112, 7, .35) + k.blush(130, 114, 6, .35)
      + `<g transform="rotate(-7 100 54)">` + k.P('M70,60 Q68,22 100,20 Q132,22 130,60Z', hat) + k.P('M70,48 Q100,55 130,48 L130,59 Q100,66 70,59Z', band, { sw:3.4, dx:-1.5, dy:-1.5 })
      + k.P('M52,62 Q54,53 70,56 Q100,64 130,56 Q146,53 148,62 Q144,72 128,68 Q100,74 72,68 Q56,72 52,62Z', hat) + k.hl(84, 32, 7, 3.5, .35, -20) + `</g>`;
    s += k.g('rg-head', 100, 132, head);
    return s;
  },
  css:`&.act .rg-all,&.walk .rg-all{animation:BoFloat 2.8s ease-in-out infinite}
&.idle .rg-all{animation:BoFloat 2.8s ease-in-out infinite,BoFlick 5.2s steps(1) infinite}
@keyframes BoFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
@keyframes BoFlick{0%,100%{opacity:1}60%{opacity:.5}62%{opacity:1}65%{opacity:.35}67%{opacity:1}}
& .rg-keys{animation:BoJingle 2.8s ease-in-out infinite}
@keyframes BoJingle{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg)}}
&.act .rg-armL{animation:BoShake .5s ease-in-out infinite alternate}
@keyframes BoShake{from{transform:rotate(66deg)}to{transform:rotate(78deg)}}
&.act .rg-head{animation:BoNod .5s ease-in-out infinite alternate}
@keyframes BoNod{from{transform:rotate(-3deg)}to{transform:rotate(3deg)}}`,
});

/* ---------- COUNT VALDEMAR VON TALLY: vampire accountant (Legendary). Tall + thin, red-lined cape, widow's peak, green eyeshade, garters, ledger + quill. ---------- */
Rig.def('count', {
  expr:'smug', pose:'idle', head:[40, 26, 120, 122], shadowW:54,
  act:{ n:'is crunching the numbers', prop:'adding machine' },
  draw(k){
    const skin = '#ddd4f2', hair = '#211a36', cape = '#2c2148', lining = '#c42a46', shirt = '#f6f3fc', vest = '#4b3b86', visor = '#3fcf86', gold = '#f0c24a', e = k.expr;
    let s = '';
    /* the cape, open, red lining showing */
    s += k.P('M76,128 Q42,170 32,246 Q66,236 100,242 Q134,236 168,246 Q158,170 124,128Z', cape, { shd:'#1c1530' }) + k.P('M82,132 Q58,176 50,238 Q76,232 100,236 Q124,232 150,238 Q142,176 118,132Z', lining, { sw:3, dx:-3, dy:-2 });
    s += k.leg('L', 93, 198, 44, 10, '#2a2238', '#16121f') + k.leg('R', 107, 198, 44, 10, '#2a2238', '#16121f');
    /* vest + shirt + red cravat */
    s += k.P('M80,142 Q80,128 92,126 L100,132 L108,126 Q120,128 120,142 L122,198 L110,206 L100,200 L90,206 L78,198Z', vest, { inner:k.L('M100,150 V200', k.sh(vest, -.12), 2) });
    s += k.P('M90,126 L100,154 L110,126Z', shirt, { sw:3, flat:true }) + [164,176,188].map(y => k.C(100, y, 2.6, gold, { flat:true, sw:1.6 })).join('');
    s += k.P('M100,134 L86,127 L87,142Z', lining, { sw:3, dx:-1.5, dy:-1.5 }) + k.P('M100,134 L114,127 L113,142Z', lining, { sw:3, dx:-1.5, dy:-1.5 }) + k.C(100, 134, 4, k.sh(lining, -.08), { flat:true, sw:2.6 });
    s += k.L('M84,166 Q92,176 99,168', gold, 2) + k.L('M110,152 V144', k.O, 5) + k.L('M110,152 V144', '#e8e0c8', 2.4);
    /* arms: white shirt sleeves with red garters; idle = holding the open ledger + writing with the quill */
    const reading = k.pose === 'idle' || k.pose === 'hold';
    const up = i => (Rig.POSES[k.pose]?.[i] ?? 0) > 120 ? 128 : undefined; /* raised arms flare wide of the narrow head */
    const angL = reading ? -8 : up(0), angR = reading ? -12 : up(1);
    const garter = side => { const x = side === 'L' ? 83 : 117; return k.L(`M${x - 8},${152} H${x + 8}`, k.O, 7.5) + k.L(`M${x - 7},${152} H${x + 7}`, lining, 3.6); };
    const quill = C3_up(k, 'R', 118, 138, 50, angR, (x, y) => `<g transform="rotate(28 ${x} ${y})">${k.L(`M${x},${y + 8} V${y - 6}`, k.O, 2.6)}${k.P(`M${x},${y - 4} Q${x - 9},${y - 20} ${x - 2},${y - 42} Q${x + 8},${y - 22} ${x},${y - 4}Z`, '#fff6ea', { sw:2.8, dx:-1.5, dy:-1.5 })}${k.L(`M${x},${y - 6} Q${x - 1},${y - 24} ${x - 2},${y - 40}`, lining, 1.6)}</g>` + k.mitt(x, y, 9.5, skin));
    const armL = k.arm('L', 82, 138, 50, 10, skin, { sleeve:shirt, ang:angL, holds:garter('L') });
    if(reading) s += armL;
    if(reading){
      s += `<g transform="rotate(-4 100 188)">` + k.P('M66,174 Q84,166 100,172 Q116,166 134,174 L134,206 Q116,200 100,206 Q84,200 66,206Z', '#7a2a3a', { sw:4 }) + k.P('M70,172 Q86,165 100,170 L100,202 Q86,196 70,202Z', '#fff7e2', { sw:3, dx:-2, dy:-2 })
        + k.L('M74,178 Q86,174 96,177 M74,185 Q86,181 96,184 M74,192 Q86,188 96,191', '#4fb07a', 1.4) + `<text x="85" y="198" font-size="6" font-family="Arial Black" text-anchor="middle" fill="#c42a46">-13</text>`
        + k.g('rg-page', 100, 186, k.P('M100,170 Q114,165 130,172 L130,202 Q114,196 100,202Z', '#fff7e2', { sw:3, dx:-2, dy:-2 }) + k.L('M104,177 Q114,174 126,178 M104,184 Q114,181 126,185 M104,191 Q114,188 126,192', '#4fb07a', 1.4)) + k.L('M100,170 V204', k.O, 2.6) + `</g>`;
    }
    const armR = k.arm('R', 118, 138, 50, 10, skin, { sleeve:shirt, ang:angR, holds:garter('R') + (reading ? quill : '') });
    if(reading) s += armR;
    /* the high collar, behind the head */
    s += k.P('M90,138 Q60,134 38,112 Q62,112 76,94 Q84,118 100,126Z', lining, { sw:4, dx:-2, dy:-2 }) + k.P('M110,138 Q140,134 162,112 Q138,112 124,94 Q116,118 100,126Z', lining, { sw:4, dx:-2, dy:-2 }) + k.L('M90,138 Q60,134 38,112 M110,138 Q140,134 162,112', cape, 3.4);
    if(!reading) s += armL + armR;
    s += k.R(92, 114, 16, 16, 5, skin, { sw:4, dx:-2, dy:-2 });
    /* fangs, placed for each mouth shape */
    const fy = { neutral:4, smug:4, happy:1, grin:1, shout:-6, shock:0, angry:2, worried:4, sleepy:2, sad:4 }[e] ?? 3;
    const fang = x => `<path d="M${x - 2.6},${122 + fy - 1} L${x},${122 + fy + 6} L${x + 2.6},${122 + fy - 1}Z" fill="#fff" stroke="${k.O}" stroke-width="1.8" stroke-linejoin="round"/>`;
    const head = k.P('M68,88 L50,72 Q52,96 67,106Z', skin, { sw:4, dx:-2, dy:-2 }) + k.P('M132,88 L150,72 Q148,96 133,106Z', skin, { sw:4, dx:-2, dy:-2 })
      + k.P('M66,84 Q64,50 100,48 Q136,50 134,84 Q136,112 124,128 Q112,142 100,144 Q88,142 76,128 Q64,112 66,84Z', skin) + k.hl(80, 98, 5, 4, .3, -20)
      + k.P('M64,90 Q56,42 100,36 Q144,42 136,90 Q132,70 120,64 Q108,62 100,80 Q92,62 80,64 Q68,70 64,90Z', hair) + k.L('M76,50 Q94,42 116,46', '#6a6aa8', 3) + k.L('M70,62 Q74,54 82,52', '#6a6aa8', 2)
      + k.L('M62,58 Q100,40 138,58', k.O, 7) + k.L('M62,58 Q100,40 138,58', visor, 3.4)
      + `<g opacity=".86">` + k.P('M58,60 Q100,44 142,60 L150,76 Q100,58 50,76Z', visor, { sw:3.6, dx:-2, dy:-2 }) + `</g>` + k.hl(78, 58, 9, 2, .5, -14)
      + k.eye(85, 96, 10, 11, { expr:e, lid:skin, pupil:'#8a1030', look:[1, 0] }) + k.eye(115, 96, 10, 11, { expr:e, lid:skin, pupil:'#8a1030', look:[1, 0] })
      + k.brow(85, 82, 20, 'L', { expr:e === 'neutral' ? 'smug' : e, col:hair, t:4.5 }) + k.brow(115, 80, 20, 'R', { expr:e === 'neutral' ? 'smug' : e, col:hair, t:4.5 })
      + k.L('M74,114 Q77,120 82,119 M126,114 Q123,120 118,119', k.sh(skin, -.18), 2)
      + k.P('M100,96 Q96,106 94,113 Q100,117 106,113 Q104,106 100,96Z', k.sh(skin, -.05), { sw:3.2, dx:-1.5, dy:-1.5 })
      + k.mouth(100, 122, 13, { expr:e }) + fang(96) + fang(104);
    s += k.g('rg-head', 100, 132, head);
    /* activity: an adding machine on a crate, tape spilling to the floor, and a bat */
    s += `<g class="rg-prop">${k.R(134, 214, 50, 34, 3, '#8a5a3a')}${k.L('M138,224 H180 M138,236 H180', '#6a4228', 2)}
      ${k.L('M160,194 Q154,176 166,170 Q182,166 186,184 Q192,212 180,230 Q170,246 150,246 Q134,246 126,250', k.O, 10)}${k.L('M160,194 Q154,176 166,170 Q182,166 186,184 Q192,212 180,230 Q170,246 150,246 Q134,246 126,250', '#fffdf2', 6)}${k.L('M168,174 h5 M183,196 h4 M181,214 h4 M166,240 h5 M146,246 h5', '#7a8296', 1.6)}
      ${k.P('M140,194 L178,194 L184,214 L134,214Z', '#7f8aa6')}${k.R(148, 188, 22, 8, 3, '#d7dcea', { flat:true, sw:2.6 })}${[0,1,2,3].map(i => [0,1].map(j => k.C(144 + i*9 + j*2, 202 + j*6, 2.4, '#efe9d8', { flat:true, sw:1.4 })).join('')).join('')}
      ${k.L('M184,204 L194,188', k.O, 5)}${k.C(195, 186, 4, lining, { flat:true, sw:2.4 })}
      <g transform="translate(176 14)">${k.g('rg-bat', 0, 0, k.g('rg-wing', 0, 0, k.P('M-4,0 Q-14,-12 -26,-6 Q-22,0 -24,6 Q-16,2 -12,8 Q-8,2 -4,4Z', '#3a2a5a', { sw:2.6, dx:-1, dy:-1 }) + k.P('M4,0 Q14,-12 26,-6 Q22,0 24,6 Q16,2 12,8 Q8,2 4,4Z', '#3a2a5a', { sw:2.6, dx:-1, dy:-1 })) + k.E(0, 1, 6, 7, '#4a3a6a', { sw:2.6, dx:-1, dy:-1 }) + k.L('M-4,-5 l-1,-5 l3,3 M4,-5 l1,-5 l-3,3', k.O, 2) + k.dot(-2, 0, 1.4, '#fff') + k.dot(2, 0, 1.4, '#fff'))}</g></g>`;
    return s;
  },
  css:`&.idle .rg-page{animation:VtFlip 3.6s ease-in-out infinite}
@keyframes VtFlip{0%,70%,100%{transform:scaleX(1)}80%{transform:scaleX(-1)}82%{transform:scaleX(-1);opacity:0}84%{transform:scaleX(1);opacity:0}90%{opacity:1}}
&.idle .rg-armR{animation:VtScrib .3s ease-in-out infinite alternate}
@keyframes VtScrib{from{transform:rotate(9deg)}to{transform:rotate(15deg)}}
&.idle .rg-head{animation:VtTilt 3.6s ease-in-out infinite}
@keyframes VtTilt{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2deg)}}
&.act .rg-armR{animation:VtTap .16s ease-in-out infinite alternate}
@keyframes VtTap{from{transform:rotate(-30deg)}to{transform:rotate(-38deg)}}
&.act .rg-bat{animation:VtFly 2.6s ease-in-out infinite}
@keyframes VtFly{0%,100%{transform:translate(0,0)}25%{transform:translate(-30px,10px)}50%{transform:translate(-60px,-4px)}75%{transform:translate(-24px,-12px)}}
&.act .rg-wing{animation:VtFlap .14s ease-in-out infinite alternate}
@keyframes VtFlap{from{transform:scaleY(1)}to{transform:scaleY(-.5)}}`,
});
