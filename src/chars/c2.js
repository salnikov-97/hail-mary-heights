/* ===== v3 characters, batch c2: Little Timmy Tuttle, Wanda Whistlestop, Doc Tock, Mayor Boondoggle ===== */

/* local helpers (all character files share one scope, so everything here is C2_-prefixed) */
/* undo an arm's pose rotation around the hand, so a held prop stays upright in the world (tilt: extra outward lean, degrees) */
const C2_up = (side, ang, x, y, inner, tilt = 0) => `<g transform="rotate(${side === 'L' ? -(ang + tilt) : ang + tilt} ${x} ${y})">${inner}</g>`;
/* a little brass gear (buttons, sparkle) */
const C2_gear = (k, x, y, r, col, n = 7) => {
  const pts = []; for(let j = 0; j < n*4; j++){ const a = Math.PI*2*(j + .5)/(n*4), rr = (j % 4 === 1 || j % 4 === 2) ? r : r*.72; pts.push(`${(x + Math.cos(a)*rr).toFixed(1)},${(y + Math.sin(a)*rr).toFixed(1)}`); }
  return `<path d="M${pts.join(' L')}Z" fill="${col}" stroke="${k.O}" stroke-width="1.8" stroke-linejoin="round"/>` + k.dot(x, y, r*.28, k.O);
};
const C2_oct = (x, y, r) => { const p = []; for(let i = 0; i < 8; i++){ const a = Math.PI/8 + i*Math.PI/4; p.push(`${(x + Math.cos(a)*r).toFixed(1)},${(y + Math.sin(a)*r).toFixed(1)}`); } return `M${p.join(' L')}Z`; };
const C2_font = 'Lilita One, Arial Black, sans-serif';

/* ---------- LITTLE TIMMY TUTTLE: nine years old, already a CEO. Swimming in a pinstriped navy suit, tie to his knees, glasses like portholes, one rebel cowlick. ---------- */
Rig.def('timmy', {
  expr:'smug', pose:'idle', head:[46, 18, 108, 122], shadowW:34,
  act:{ n:'is running a lemonade empire', prop:'lemonade' },
  draw(k){
    const skin = '#f6cfaa', suit = '#27345f', hair = '#6a4024', tie = '#e0303a', e = k.expr, idle = k.pose === 'idle' || k.pose === 'hold';
    let s = '';
    /* short legs, the trousers puddle over the shoes */
    s += k.leg('L', 91, 212, 31, 11, suit, '#2a2232') + k.leg('R', 109, 212, 31, 11, suit, '#2a2232');
    s += k.E(88, 232, 10, 6, suit, { sw:3.6, dx:-2, dy:-2 }) + k.E(112, 232, 10, 6, suit, { sw:3.6, dx:-2, dy:-2 }) + k.L('M82,231 q3,2 6,0 M106,231 q3,2 6,0', '#4a5a8a', 1.6);
    /* the suit: boxy, shoulder pads that stick out past his ears */
    const pin = [60,68,76,84,92,108,116,124,132,140].map(x => k.L(`M${x},140 V226`, '#4a5888', 1.2)).join('');
    s += k.P('M50,157 Q50,144 68,143 L100,152 L132,143 Q150,144 150,157 L144,221 Q100,230 56,221Z', suit, { inner:pin });
    s += k.P('M84,145 L100,192 L116,145 Q100,152 84,145Z', '#fbf7ef', { sw:3.4, dx:-2, dy:-2 });
    s += k.P('M84,144 L70,150 L79,162 L73,168 L100,194Z', '#1e2a50', { sw:3.2, flat:true }) + k.P('M116,144 L130,150 L121,162 L127,168 L100,194Z', '#1e2a50', { sw:3.2, flat:true });
    /* CEO badge + pocket square */
    s += k.R(72, 176, 22, 12, 3, '#fffaf0', { sw:2.6, dx:-1.5, dy:-1.5 }) + `<text x="83" y="185.5" font-size="9" text-anchor="middle" font-family="${C2_font}" fill="${tie}">CEO</text>`;
    s += k.L('M114,176 H136', '#1a2446', 2.2) + k.P('M118,176 L122,166 L126,172 L130,165 L133,176Z', '#ffd23a', { sw:2.4, flat:true });
    /* the tie: giant, red, down to his knees */
    s += k.P('M96,159 H104 L115,226 L100,242 L85,226Z', tie, { inner:[0,1,2,3,4,5].map(i => k.L(`M84,${170 + i*13} l34,-10`, '#b81e2a', 3)).join('') }) + k.P('M93,147 H107 L104,160 H96Z', tie, { sw:3.2, dx:-1.5, dy:-1.5 });
    s += k.hl(97, 176, 2, 8, .35, -8);
    /* arms: briefcase in the left hand, the toy brick phone in the right */
    const lA = idle ? 6 : undefined, rA = idle ? 120 : undefined;
    const brief = idle ? C2_up('L', 6, 60, 199, k.R(40, 210, 40, 26, 4, '#8a4a28', { sw:3.8, inner:k.L('M40,220 H80', '#5e2e18', 2) }) + k.R(52, 216, 6, 5, 1, '#ffd23a', { flat:true, sw:2 }) + k.R(64, 216, 6, 5, 1, '#ffd23a', { flat:true, sw:2 }) + k.hl(48, 214, 5, 2, .4) + k.L('M53,211 Q53,200 60,200 Q67,200 67,211', k.O, 3.4)) : '';
    const phone = idle ? `<g class="rg-tphone">${C2_up('R', 120, 140, 199, k.L('M146,174 V160', k.O, 3) + k.dot(146, 159, 3, '#ffd23a') + k.R(131, 172, 19, 30, 5, '#ff6fa8', { sw:3.4, dx:-2, dy:-2 }) + k.R(135, 176, 11, 8, 2, '#bff0c8', { flat:true, sw:2 }) + [0,1,2].map(r => [0,1].map(c => k.dot(137 + c*7, 189 + r*4.5, 1.8, '#ffd23a')).join('')).join('') + k.E(132, 196, 5, 7, skin, { sw:3, dx:-1, dy:-1 }))}</g>` : '';
    /* (act) the pitcher of premium lemonade, handle in the hand, spout to the left */
    const pitcher = idle ? `<g class="rg-prop">${C2_up('R', 120, 140, 199, k.P('M116,180 Q116,176 120,176 H140 Q144,176 144,180 L142,208 Q130,212 118,208Z', '#e8f6ff', { sw:3.4, dx:-2, dy:-2, inner:k.F('M110,190 H150 V214 H110Z', '#ffe14a') + k.F('M110,190 H150 V193 H110Z', '#fff4a8') }) + k.P('M116,178 L108,174 L118,186Z', '#e8f6ff', { sw:2.6, flat:true }) + k.L('M142,182 Q152,186 143,200', k.O, 3.4) + k.hl(122, 186, 2, 6, .7) + k.E(144, 194, 5, 7, skin, { sw:3, dx:-1, dy:-1 }))}</g>` : '';
    s += k.arm('L', 62, 156, 40, 9, skin, { sleeve:suit, ang:lA, hr:8, holds:brief });
    s += k.arm('R', 138, 156, 40, 9, skin, { sleeve:suit, ang:rA, hr:8, holds:phone + pitcher });
    /* giant shirt collar */
    s += k.P('M100,151 L83,137 L79,153Z', '#fbf7ef', { sw:3.2, flat:true }) + k.P('M100,151 L117,137 L121,153Z', '#fbf7ef', { sw:3.2, flat:true });
    /* head */
    const head = k.E(57, 106, 7, 9, skin, { sw:4, dx:-2, dy:-2 }) + k.E(143, 106, 7, 9, skin, { sw:4, dx:-2, dy:-2 })
      + k.P('M60,100 Q58,64 100,62 Q142,64 140,100 Q140,134 100,142 Q60,134 60,100Z', skin)
      /* slick side-parted hair, and the cowlick that will not be managed */
      + k.P('M58,98 Q52,58 100,54 Q148,58 142,98 Q138,80 126,74 Q102,68 80,76 Q64,82 58,98Z', hair) + k.L('M70,74 Q90,62 120,64 M76,80 Q92,70 112,70', '#8a5a36', 1.8) + k.hl(86, 62, 12, 3.5, .4, -8)
      + k.P('M102,57 Q96,38 110,28 Q107,40 118,42 Q110,47 110,57Z', hair, { sw:3.6, dx:-2, dy:-2 })
      + k.eye(82, 104, 10, 11, { expr:e, lid:skin, look:[2, 0] }) + k.eye(118, 104, 10, 11, { expr:e, lid:skin, look:[2, 0] })
      /* porthole glasses */
      + `<circle cx="82" cy="104" r="16" fill="#dff2ff" opacity=".12"/><circle cx="118" cy="104" r="16" fill="#dff2ff" opacity=".12"/>`
      + k.L('M82,88 a16,16 0 1,0 .01,0 M118,88 a16,16 0 1,0 .01,0', k.O, 5) + k.L('M98,102 Q100,99 102,102 M66,101 L59,99 M134,101 L141,99', k.O, 4)
      + k.L('M72,97 Q74,91 80,90 M108,97 Q110,91 116,90', '#fff', 2.4, ' opacity=".85"')
      + k.brow(82, 82, 15, 'L', { expr:e, col:hair, t:5 }) + k.brow(118, 82, 15, 'R', { expr:e, col:hair, t:5 })
      + k.E(100, 119, 4.5, 3.5, Art.shade(skin, -.06), { sw:3, dx:-1, dy:-1 })
      + k.mouth(100, 128, 11, { expr:e }) + k.blush(70, 124, 6, .35) + k.blush(130, 124, 6, .35)
      + [[70,118],[74,121],[67,122],[130,118],[126,121],[133,122]].map(([x, y]) => k.dot(x, y, 1.2, '#c07a4a')).join('') + k.sweat(140, 84);
    s += k.g('rg-head', 100, 142, head);
    /* (act) the stand, out front: the most expensive lemonade on the block */
    s += `<g class="rg-prop"><g class="rg-pour">${k.L('M146,132 Q147,160 147,186', '#ffe14a', 4.5)}${k.L('M146,132 Q147,160 147,186', '#fff', 1.4, ' opacity=".7"')}</g>`
      + k.P('M40,204 H160 V246 H40Z', '#e8b86a', { inner:[52,72,92,112,132,152].map(x => k.L(`M${x},204 V246`, '#c99650', 2)).join('') })
      + k.R(34, 194, 132, 12, 3, '#f6dc8a') + k.R(48, 212, 92, 24, 5, '#fffaf0', { sw:3.4, dx:-2, dy:-2 })
      + `<text x="94" y="230" font-size="15" text-anchor="middle" font-family="${C2_font}" fill="${tie}">LEMONADE</text>`
      + `<g transform="rotate(12 152 230)">${k.R(140, 224, 24, 14, 3, '#7ae07a', { sw:2.6, flat:true })}<text x="152" y="235" font-size="10" text-anchor="middle" font-family="${C2_font}" fill="#1e5a2a">$40</text></g>`
      + k.P('M139,182 H155 L153,195 H141Z', '#e8f6ff', { sw:3, dx:-1, dy:-1, inner:k.F('M136,186 H158 V198 H136Z', '#ffe14a') })
      + k.E(56, 188, 8, 6, '#ffe14a', { sw:3, dx:-1.5, dy:-1.5 }) + k.E(72, 189, 7, 5.5, '#ffe14a', { sw:3, dx:-1.5, dy:-1.5 }) + k.L('M52,183 l3,-3', '#5ab04a', 2.4) + `</g>`;
    return s;
  },
  css:`&.idle .rg-armR{animation:c2tPh 1.6s ease-in-out infinite alternate}
@keyframes c2tPh{from{transform:rotate(-120deg)}to{transform:rotate(-112deg)}}
&.idle .rg-head{animation:c2tHd 3.2s ease-in-out infinite}
@keyframes c2tHd{0%,100%{transform:rotate(0)}40%,60%{transform:rotate(5deg)}}
&.act .rg-tphone{display:none}
&.act .rg-armR{animation:c2tPour 1.6s ease-in-out infinite}
@keyframes c2tPour{0%,100%{transform:rotate(-114deg)}35%,75%{transform:rotate(-134deg)}}
&.act .rg-pour{animation:c2tSt 1.6s ease-in-out infinite}
@keyframes c2tSt{0%,28%,82%,100%{opacity:0}38%,74%{opacity:1}}
&.act .rg-head{animation:c2tSm 1.6s ease-in-out infinite}
@keyframes c2tSm{0%,100%{transform:rotate(0)}50%{transform:rotate(-5deg)}}`,
});

/* ---------- WANDA WHISTLESTOP: tall, upright, nobody crosses without her say-so. Hi-vis vest, white gloves, braids, whistle, THE STOP PADDLE. ---------- */
Rig.def('wanda', {
  expr:'neutral', pose:'idle', head:[42, 8, 116, 120], shadowW:38,
  act:{ n:'is stopping traffic', prop:'stop' },
  draw(k){
    const skin = '#8a5434', navy = '#2c3f78', vest = '#d4ec2a', trim = '#ff8a2a', refl = '#eef1f6', glove = '#fbfaf4', hair = '#3a2420', e = k.expr, idle = k.pose === 'idle' || k.pose === 'hold';
    let s = '';
    /* (act) a crosswalk under her feet */
    s += `<g class="rg-prop">${[0,1,2,3,4,5,6].map(i => `<path d="M${6 + i*27},242 h18 l-3,12 h-18Z" fill="#fff" stroke="${k.O}" stroke-width="2.4" stroke-linejoin="round" opacity=".95"/>`).join('')}</g>`;
    /* long legs, navy trousers, sensible shoes */
    s += k.leg('L', 89, 186, 56, 12, navy, '#24202e') + k.leg('R', 111, 186, 56, 12, navy, '#24202e');
    /* uniform shirt + the hi-vis vest with reflective stripes */
    s += k.P('M70,140 Q70,126 88,124 H112 Q130,126 130,140 L132,192 Q100,200 68,192Z', navy);
    const stripes = k.F('M60,164 H140 V173 H60Z', refl) + k.L('M60,164 H140 M60,173 H140', '#9aa2b4', 1.4) + k.F('M76,120 h8 v44 h-8Z M116,120 h8 v44 h-8Z', refl) + k.L('M76,124 V164 M84,124 V164 M116,124 V164 M124,124 V164', '#9aa2b4', 1.4);
    s += k.P('M70,142 Q70,128 86,125 L97,150 L97,195 Q82,195 68,191Z', vest, { inner:stripes }) + k.P('M130,142 Q130,128 114,125 L103,150 L103,195 Q118,195 132,191Z', vest, { inner:stripes });
    s += k.L('M87,127 L97,150 V194 M113,127 L103,150 V194', trim, 2.6) + k.R(106, 178, 18, 10, 2, '#c4dc20', { flat:true, sw:2.4 });
    /* whistle on its red lanyard (hidden while she is blowing it) */
    s += `<g class="rg-whng">${k.L('M88,127 Q92,146 99,155 Q108,146 112,127', '#e0303a', 3)}${k.R(93, 154, 14, 9, 4, '#cfd6e2', { sw:2.6, dx:-1.5, dy:-1.5 })}${k.R(105, 156, 7, 5, 1.5, '#cfd6e2', { flat:true, sw:2.2 })}${k.dot(99, 158.5, 1.8, k.O)}</g>`;
    /* arms: white gloves; the right one holds THE PADDLE high */
    const rA = idle ? 30 : undefined;
    const padIn = idle ? (k.L('M130,202 V84', k.O, 9) + k.L('M130,202 V84', '#c9ccd6', 4.5) + k.L('M128.5,200 V86', '#fff', 1.2, ' opacity=".6"')
      + k.P(C2_oct(130, 60, 25), '#e2303a', { sw:4.5, dx:-3, dy:-3 }) + k.L(C2_oct(130, 60, 20), '#fff', 2.6)
      + `<text x="130" y="66" font-size="14" text-anchor="middle" font-family="${C2_font}" fill="#fff" letter-spacing=".5">STOP</text>` + k.hl(119, 45, 6, 2.5, .45, -30)
      + k.R(121, 183, 18, 11, 5, glove, { sw:3.2, dx:-1.5, dy:-1.5 }) + k.L('M126,186 v7 M131,186 v7', '#c8c4b8', 1.4)) : '', paddle = idle ? `<g class="rg-wpad">${C2_up('R', 30, 130, 189, padIn, 4)}</g>` : '';
    s += k.arm('L', 72, 136, 50, 11, glove, { sleeve:navy, hr:10 });
    s += k.arm('R', 128, 136, 50, 11, glove, { sleeve:navy, ang:rA, hr:10, holds:paddle });
    /* neck */
    s += k.R(91, 112, 18, 16, 6, skin, { sw:4, dx:-2, dy:-2 });
    /* head: braids first (they hang beside the neck), then face, then the cap */
    const braid = (x0, dir) => [0,1,2,3,4,5,6].map(i => k.E(x0 + dir*i*.8, 88 + i*9.5, 7.5 - i*.25, 6.5, hair, { sw:3.4, dx:-1.5, dy:-1.5 })).join('') + k.C(x0 + dir*6, 156, 5, '#ffd23a', { sw:3, dx:-1, dy:-1 });
    const head = braid(66, -1) + braid(134, 1)
      + k.E(68, 88, 6, 9, skin, { sw:4, dx:-2, dy:-2 }) + k.E(132, 88, 6, 9, skin, { sw:4, dx:-2, dy:-2 }) + k.L('M66,98 a4,4 0 1,0 .01,0 M134,98 a4,4 0 1,0 .01,0', '#f0c040', 2.4)
      + k.P('M70,74 Q68,50 100,48 Q132,50 130,74 Q132,104 122,116 Q112,126 100,126 Q88,126 78,116 Q68,104 70,74Z', skin)
      + k.P('M66,74 Q66,54 100,52 Q134,54 134,74 Q124,64 100,64 Q76,64 66,74Z', hair, { sw:3.4 })
      + k.eye(86, 86, 9, 11, { expr:e, lid:skin }) + k.eye(114, 86, 9, 11, { expr:e, lid:skin })
      + k.L('M77,79 l-5,-3 M123,79 l5,-3', k.O, 2.6)
      + k.brow(86, 71, 16, 'L', { expr:e, col:hair, t:6 }) + k.brow(114, 71, 16, 'R', { expr:e, col:hair, t:6 })
      + k.P('M100,90 Q96,94 94,101 Q96,105 100,104 Q104,105 106,101 Q104,94 100,90Z', Art.shade(skin, -.08), { sw:3.4, dx:-1.5, dy:-1.5 })
      + k.mouth(100, 110, 12, { expr:e }) + k.blush(78, 104, 6, .25) + k.blush(122, 104, 6, .25) + k.sweat(128, 70)
      /* cheeks puffed round the whistle (idle animation only) */
      + `<g class="rg-puff" style="opacity:0">${k.C(85, 108, 9, skin, { sw:3.4, dx:-1.5, dy:-1.5 })}${k.C(115, 108, 9, skin, { sw:3.4, dx:-1.5, dy:-1.5 })}${k.R(94, 104, 22, 10, 4, '#cfd6e2', { sw:3, dx:-1.5, dy:-1.5 })}${k.dot(102, 109, 2, k.O)}${k.L('M124,100 l10,-5 M126,108 h11 M124,116 l10,5', k.O, 2.8)}</g>`
      /* crossing-guard cap: navy crown, hi-vis band, black visor, gold badge */
      + k.P('M58,46 Q54,20 100,16 Q146,20 142,46 Q138,54 100,54 Q62,54 58,46Z', navy) + k.hl(80, 26, 12, 4, .3, -10)
      + k.R(64, 41, 72, 14, 3, vest, { sw:3.4, dx:-2, dy:-2, inner:k.F('M60,46 H140 V50 H60Z', refl) })
      + k.P('M62,54 Q100,48 138,54 Q136,66 100,64 Q66,66 62,54Z', '#1e1a2a', { sw:3.8, dx:-2, dy:-2 }) + k.hl(84, 56, 10, 1.8, .35)
      + k.P('M92,24 L100,20 L108,24 Q108,35 100,39 Q92,35 92,24Z', '#f2c040', { sw:2.8, dx:-1.5, dy:-1.5 }) + k.spark(100, 29, 3, '#fff') + (idle ? k.spark(150, 22, 5, '#ffe14a') : '');
    s += k.g('rg-head', 100, 126, head);
    /* (act) the paddle again, in front of her, wagging from the wrist (hand at 156.2,180.9 when the arm is at 30 deg) */
    if(idle) s += `<g class="rg-prop"><g class="rg-wpad2" style="transform-origin:156.2px 180.9px"><g transform="translate(156.2 180.9) rotate(4) translate(-130 -189)">${padIn}</g></g></g>`;
    /* (act) the ducklings she is walking across */
    const duck = (x, i) => `<g class="rg-duck" style="transform-origin:${x}px 244px;animation-delay:${-i*.15}s">${k.E(x, 236, 8, 6, '#ffd23a', { sw:2.8, dx:-1.5, dy:-1.5 })}${k.C(x + 6, 227, 5, '#ffd23a', { sw:2.8, dx:-1, dy:-1 })}${k.P(`M${x + 10},226 l6,2 l-6,2Z`, '#ff8a2a', { flat:true, sw:1.8 })}${k.dot(x + 7, 225.5, 1.3, k.O)}</g>`;
    s += `<g class="rg-prop">${duck(16, 0)}${duck(34, 1)}${duck(52, 2)}</g>`;
    return s;
  },
  css:`&.idle .rg-puff{animation:c2wPuff 3.6s infinite}
@keyframes c2wPuff{0%,60%,90%,100%{opacity:0}62%,88%{opacity:1}}
&.idle .rg-whng{animation:c2wHang 3.6s infinite}
@keyframes c2wHang{0%,60%,90%,100%{opacity:1}62%,88%{opacity:0}}
&.idle .rg-legR{animation:c2wTap .45s ease-in-out infinite alternate}
@keyframes c2wTap{from{transform:translateY(0)}to{transform:translateY(-4px) rotate(-2deg)}}
&.act .rg-wpad{display:none}
&.act .rg-wpad2{animation:c2wWave .6s ease-in-out infinite alternate}
@keyframes c2wWave{from{transform:rotate(-14deg)}to{transform:rotate(3deg)}}
&.act .rg-head{animation:c2wHd .7s ease-in-out infinite alternate}
@keyframes c2wHd{from{transform:rotate(-2deg)}to{transform:rotate(3deg)}}
&.act .rg-duck{animation:c2wDuck .3s ease-in-out infinite alternate}
@keyframes c2wDuck{from{transform:translateY(0) rotate(-4deg)}to{transform:translateY(-3px) rotate(4deg)}}`,
});

/* ---------- DOC IGNATIUS TOCK: hunched old genius, hair like a startled cloud, a jeweller's loupe, gears for buttons, always late. ---------- */
Rig.def('doc', {
  expr:'grin', pose:'idle', head:[50, 24, 118, 116], shadowW:44,
  act:{ n:'is winding the clock', prop:'clock' },
  draw(k){
    const skin = '#f2c8a8', coat = '#356a66', vest = '#9a2e44', brass = '#e8ae3c', white = '#f6f3ec', pants = '#5e4c48', e = k.expr, idle = k.pose === 'idle' || k.pose === 'hold';
    let s = '';
    /* long coat tails behind thin old legs */
    s += k.P('M72,188 Q56,210 42,236 Q60,242 86,214Z', coat) + k.P('M128,188 Q144,210 158,234 Q140,242 116,214Z', coat);
    s += k.leg('L', 92, 204, 40, 9, pants, '#3a2622') + k.leg('R', 110, 204, 40, 9, pants, '#3a2622');
    /* the coat with a stoop (the hump is on his back, left) */
    s += k.P('M62,172 Q46,148 56,128 Q66,114 86,118 Q104,116 120,124 Q138,132 138,150 L136,206 Q100,216 66,206 Q60,190 62,172Z', coat, { inner:k.L('M58,134 Q66,120 84,122', '#4f8a84', 3) });
    /* waistcoat with gear buttons, a cravat */
    s += k.P('M89,128 L113,128 L121,150 L119,202 Q102,208 84,202 L82,150Z', vest) + C2_gear(k, 101, 158, 5.5, brass) + C2_gear(k, 101, 174, 5.5, brass) + C2_gear(k, 101, 190, 5.5, brass);
    s += k.L('M114,170 H122', '#6a1e2e', 2.4) + k.L('M88,126 L80,152 L84,204 M114,126 L122,152 L120,204', '#244c48', 2.4);
    s += k.P('M90,125 Q100,120 112,125 L106,140 Q101,146 96,140Z', '#f4ecd8', { sw:3.2, dx:-1.5, dy:-1.5 });
    /* the watch chain from the waistcoat to the hand */
    if(idle) s += `<g class="rg-dchain">${k.L('M118,170 Q150,188 170,160', k.O, 4.5)}${k.L('M118,170 Q150,188 170,160', brass, 2.4, ' stroke-dasharray="3 2"')}</g>`;
    /* arms: right one holds the pocket watch up to the loupe; the watch swings on its chain */
    const rA = idle ? 62 : undefined;
    const watch = idle ? C2_up('R', 62, 134, 183, `<g class="rg-dwatch" style="transform-origin:134px 183px">${k.L('M134,183 V197', k.O, 4)}${k.L('M134,183 V197', brass, 2, ' stroke-dasharray="2.5 1.5"')}${k.R(131, 194, 6, 5, 1.5, brass, { flat:true, sw:2 })}${k.C(134, 209, 12, brass, { sw:3.6, dx:-2, dy:-2 })}${k.C(134, 209, 8.5, '#fffbe8', { flat:true, sw:2 })}${k.L('M134,209 V203 M134,209 L138,211', k.O, 1.8)}${k.hl(130, 204, 2.5, 1.5, .8)}</g>`) : '';
    s += k.arm('L', 72, 138, 44, 10, skin, { sleeve:coat, ang:idle ? 18 : undefined });
    s += k.arm('R', 132, 138, 42, 10, skin, { sleeve:coat, ang:rA, holds:watch });
    /* neck */
    s += k.R(100, 114, 18, 16, 6, skin, { sw:4, dx:-2, dy:-2 });
    /* head: the startled-cloud hair, a bald dome, the loupe over his right eye */
    const cloud = 'M80,108 Q56,116 52,100 Q36,96 42,82 Q30,70 44,60 Q40,44 56,42 Q58,26 76,30 Q84,16 100,24 Q112,12 124,24 Q140,16 146,32 Q164,30 162,48 Q178,54 170,68 Q184,80 170,90 Q176,106 158,106 Q154,118 140,110Z';
    const head = k.P(cloud, white, { shd:'#cfcbd8' }) + k.L('M50,72 q8,4 10,12 M60,48 q8,6 8,14 M156,52 q-8,6 -8,14 M164,82 q-8,2 -12,10', '#cfcbd8', 2.2)
      + k.E(76, 96, 7, 11, skin, { sw:4, dx:-2, dy:-2 }) + k.E(144, 96, 7, 11, skin, { sw:4, dx:-2, dy:-2 })
      + k.P('M78,86 Q76,50 110,48 Q144,50 142,86 Q144,112 132,122 Q120,130 110,130 Q98,130 88,122 Q76,112 78,86Z', skin) + k.hl(96, 58, 13, 6, .45, -16) + k.hl(118, 54, 3, 2, .6)
      + k.L('M96,66 q6,-3 12,0 M112,64 q6,-3 12,0 M100,72 q6,-2 10,0', '#c98a6a', 1.8)
      + k.eye(96, 92, 8, 9, { expr:e, lid:skin, look:[2, 1] })
      /* the loupe: dark barrel, brass rim, a magnified eye */
      + k.L('M132,84 L146,80', '#3a3040', 4) + k.C(124, 92, 18, '#3a3040', { sw:4, dx:-2, dy:-2 }) + k.C(124, 92, 14.5, brass, { sw:2.6, dx:-1.5, dy:-1.5 })
      + k.eye(124, 92, 12, 12, { expr:e, lid:skin, ps:1.25, look:[-2, 1] }) + k.L('M114,86 Q116,82 120,81', '#fff', 2.2, ' opacity=".85"') + k.spark(140, 74, 5, '#fff')
      + k.brow(96, 76, 16, 'L', { expr:e, col:k.O, t:10 }) + k.brow(96, 76, 16, 'L', { expr:e, col:white, t:5.5 })
      + k.brow(124, 68, 18, 'R', { expr:e, col:k.O, t:10 }) + k.brow(124, 68, 18, 'R', { expr:e, col:white, t:5.5 })
      + k.P('M110,96 Q102,100 103,110 Q106,116 113,113 Q118,108 116,100 Q114,96 110,96Z', Art.shade(skin, -.06), { sw:3.4, dx:-1.5, dy:-1.5 })
      + k.mouth(110, 123, 11, { expr:e }) + k.blush(88, 112, 6, .35) + k.blush(134, 114, 5, .3)
      + k.P('M92,118 Q96,110 110,113 Q124,110 128,118 Q131,125 124,125 Q118,119 110,120 Q102,119 96,125 Q89,125 92,118Z', white, { sw:3.2, dx:-1.5, dy:-1.5, shd:'#cfcbd8' }) + k.sweat(80, 74);
    s += k.g('rg-head', 108, 128, head);
    /* (act) an alarm clock with a giant wind-up key */
    s += `<g class="rg-prop">${k.L('M156,238 l-6,8 M184,238 l6,8', k.O, 4)}${k.E(158, 196, 9, 7, brass, { sw:3, dx:-1.5, dy:-1.5 })}${k.E(182, 196, 9, 7, brass, { sw:3, dx:-1.5, dy:-1.5 })}`
      + `<g class="rg-dkey" style="transform-origin:170px 182px">${k.L('M170,200 V178', k.O, 6)}${k.L('M170,200 V178', brass, 3)}${k.E(161, 172, 9, 6, brass, { sw:3, dx:-1.5, dy:-1.5 })}${k.E(179, 172, 9, 6, brass, { sw:3, dx:-1.5, dy:-1.5 })}</g>`
      + k.C(170, 220, 24, '#d8544a') + k.C(170, 220, 17, '#fffbe8', { flat:true, sw:2.6 }) + [0,1,2,3].map(i => k.L(`M${170 + Math.cos(i*Math.PI/2)*13},${220 + Math.sin(i*Math.PI/2)*13} L${170 + Math.cos(i*Math.PI/2)*16},${220 + Math.sin(i*Math.PI/2)*16}`, k.O, 2)).join('')
      + k.L('M170,220 V208 M170,220 L178,224', k.O, 2.4) + k.hl(160, 208, 5, 3, .5, -30) + C2_gear(k, 152, 168, 5, brass) + `</g>`;
    return s;
  },
  css:`&.idle .rg-dwatch{animation:c2dSw 1.1s ease-in-out infinite alternate}
@keyframes c2dSw{from{transform:rotate(-22deg)}to{transform:rotate(22deg)}}
&.idle .rg-head{animation:c2dHd 2.2s ease-in-out infinite}
@keyframes c2dHd{0%,100%{transform:rotate(0)}50%{transform:rotate(4deg) translateY(1px)}}
&.act .rg-dwatch,&.act .rg-dchain{display:none}
&.act .rg-armR{animation:c2dWind .45s ease-in-out infinite alternate}
@keyframes c2dWind{from{transform:rotate(-38deg)}to{transform:rotate(-50deg)}}
&.act .rg-dkey{animation:c2dKey .9s linear infinite}
@keyframes c2dKey{0%,100%{transform:scaleX(1)}50%{transform:scaleX(.15)}}`,
});

/* ---------- MAYOR DALTON "HANDSHAKE" BOONDOGGLE: a round man with a square grin. Silver pompadour, three-piece suit, sash, chain of office, hand ALWAYS out. ---------- */
Rig.def('mayor', {
  expr:'grin', pose:'idle', head:[38, 0, 124, 128], shadowW:50,
  act:{ n:'is giving a speech', prop:'podium' },
  draw(k){
    const skin = '#f4b896', suit = '#5b3e9c', wc = '#c23648', gold = '#f2c13a', hair = '#e2e5ee', sash = '#fffaf0', e = k.expr, idle = k.pose === 'idle' || k.pose === 'hold';
    let s = '';
    s += k.leg('L', 86, 206, 37, 15, suit, '#221c2c') + k.leg('R', 114, 206, 37, 15, suit, '#221c2c');
    /* round, round suit */
    s += k.P('M56,168 Q52,132 84,128 L100,138 L116,128 Q148,132 144,168 Q148,206 128,214 Q100,222 72,214 Q52,206 56,168Z', suit, { inner:[66,76,124,134].map(x => k.L(`M${x},130 V220`, '#6e52b0', 1.2)).join('') });
    /* straining waistcoat, white shirt, gold tie */
    s += k.P('M84,130 L100,142 L116,130 Q130,160 124,206 Q100,214 76,206 Q70,160 84,130Z', wc) + [158,174,190].map(y => k.C(100, y, 3, gold, { flat:true, sw:2 })).join('') + k.L('M92,174 q-6,-2 -10,0 M108,174 q6,-2 10,0 M93,190 q-6,-2 -10,1', '#8a1e30', 1.6);
    s += k.P('M89,130 L100,146 L111,130 Q100,126 89,130Z', '#fff', { sw:3, flat:true }) + k.P('M96,131 H104 L102,146 L100,150 L98,146Z', gold, { sw:2.6, flat:true });
    /* the sash */
    s += k.P('M66,138 L80,132 L136,198 L126,210Z', sash, { sw:3.6, dx:-2, dy:-2, inner:k.L('M70,138 L130,206', '#e0303a', 2.4) + k.L('M78,134 L136,202', '#3a5fc8', 2.4) }) + `<text x="117" y="191" font-size="10" text-anchor="middle" font-family="${C2_font}" fill="#e0303a" transform="rotate(49 116 187)">MAYOR</text>`;
    /* chain of office with a medallion */
    const ch = 'M74,134 Q78,158 100,162 Q122,158 126,134';
    s += k.L(ch, k.O, 6.5) + k.L(ch, gold, 3.4, ' stroke-dasharray="4 2"') + k.C(100, 164, 9, gold, { sw:3.2, dx:-1.5, dy:-1.5 }) + k.P('M100,158 l2,4 l4.5,.5 l-3.4,3 l1,4.5 l-4,-2.4 l-4,2.4 l1,-4.5 l-3.4,-3 l4.5,-.5Z', '#fff4b8', { flat:true, sw:1.4 }) + k.spark(112, 156, 4, '#fff');
    /* a red carnation */
    s += k.C(74, 150, 5, '#e8435a', { sw:2.6, dx:-1, dy:-1 }) + k.L('M74,150 m-3,0 a3,3 0 1,0 6,0', '#b8203a', 1.4);
    /* arms: left waves to the crowd, right is out for a handshake. Always. */
    const lA = idle ? 150 : undefined, rA = idle ? 52 : undefined;
    const shake = k.E(138, 192, 8.5, 12, skin, { sw:4, dx:-2, dy:-2 }) + k.E(146, 186, 4, 7, skin, { sw:3.2, dx:-1, dy:-1 }) + k.L('M132,196 h9 M132,201 h9', '#c07a5a', 1.6);
    s += k.arm('L', 64, 142, 46, 12, skin, { sleeve:suit, ang:lA, hr:10 });
    s += k.arm('R', 136, 142, 38, 12, skin, { sleeve:suit, ang:rA, hand:idle ? false : undefined, holds:idle ? shake : '' });
    /* neck (well, chin) */
    s += k.R(88, 118, 24, 16, 8, skin, { sw:4, dx:-2, dy:-2 });
    const head = k.E(58, 86, 7, 10, skin, { sw:4, dx:-2, dy:-2 }) + k.E(142, 86, 7, 10, skin, { sw:4, dx:-2, dy:-2 })
      + k.P('M60,84 Q58,48 100,46 Q142,48 140,84 Q146,112 130,126 Q116,136 100,136 Q84,136 70,126 Q54,112 60,84Z', skin) + k.L('M84,130 Q100,138 116,130', '#d08a6a', 2)
      /* the silver pompadour */
      + k.P('M60,84 Q54,92 60,104 Q66,104 68,96 L66,80Z', hair, { sw:3.4, dx:-1, dy:-1, shd:'#a3a9c2' }) + k.P('M140,84 Q146,92 140,104 Q134,104 132,96 L134,80Z', hair, { sw:3.4, dx:-1, dy:-1, shd:'#a3a9c2' })
      + k.P('M57,88 Q50,58 66,44 Q84,32 100,34 Q118,32 134,44 Q150,58 143,88 Q141,70 132,63 Q124,66 117,60 Q108,66 99,60 Q90,67 81,61 Q72,66 66,72 Q60,76 57,88Z', hair, { shd:'#a3a9c2', inner:k.L('M62,70 Q66,52 80,46 M138,70 Q134,52 120,46', '#9298b4', 2) })
      + k.P('M66,56 Q56,34 74,22 Q90,8 114,8 Q138,6 150,18 Q158,28 152,40 L142,34 Q148,46 140,56 L130,46 Q128,56 118,58 Q104,50 90,54 Q76,60 66,56Z', hair, { shd:'#a3a9c2', inner:k.L('M72,48 Q78,24 108,18 Q132,14 146,26 M86,52 Q94,34 122,32 Q134,32 140,40', '#9298b4', 2.2) })
      + k.P('M98,58 Q84,58 83,69 Q85,77 93,74 Q88,67 97,64Z', hair, { sw:3, dx:-1, dy:-1, shd:'#a3a9c2' }) + k.hl(90, 18, 12, 3.5, .75, -14) + k.hl(84, 42, 6, 2, .5, -20) + k.spark(158, 8, 5, '#fff') + k.spark(62, 22, 3, '#fff')
      + k.eye(86, 82, 9, 10, { expr:e, lid:skin }) + k.eye(114, 82, 9, 10, { expr:e, lid:skin })
      + k.brow(86, 66, 18, 'L', { expr:e, col:k.O, t:10 }) + k.brow(86, 66, 18, 'L', { expr:e, col:hair, t:5.5 }) + k.brow(114, 66, 18, 'R', { expr:e, col:k.O, t:10 }) + k.brow(114, 66, 18, 'R', { expr:e, col:hair, t:5.5 })
      + k.C(100, 96, 7.5, Art.mix(skin, '#e0505a', .3), { sw:3.4, dx:-1.5, dy:-1.5 }) + k.hl(97, 93, 2.2, 1.6, .7)
      + k.mouth(100, 107, 21, { expr:e }) + k.blush(70, 104, 9, .4) + k.blush(130, 104, 9, .4) + k.sweat(140, 66)
      + (e === 'grin' || e === 'happy' ? k.spark(124, 106, 5, '#fff') + k.spark(124, 106, 2.5, '#ffe14a') : '');
    s += k.g('rg-head', 100, 134, head);
    /* (act) the podium, the bunting, the confetti */
    s += `<g class="rg-prop">${k.P('M64,178 L136,178 L130,246 L70,246Z', '#8a5a34', { inner:k.L('M70,196 H130', '#6a4024', 2) })}${k.R(54, 170, 92, 11, 3, '#a8703f')}`
      + [0,1,2,3,4,5].map(i => k.P(`M${60 + i*14},181 h14 l-7,12Z`, ['#e0303a','#fff','#3a5fc8'][i % 3], { flat:true, sw:2 })).join('')
      + k.C(100, 216, 15, '#f2e8cc', { sw:3.4, dx:-2, dy:-2 }) + k.P('M100,206 l3,6 l6.5,.7 l-5,4.4 l1.5,6.5 l-6,-3.4 l-6,3.4 l1.5,-6.5 l-5,-4.4 l6.5,-.7Z', gold, { flat:true, sw:2 })
      + k.L('M122,170 Q126,148 116,132', k.O, 3) + k.E(114, 128, 4.5, 6, '#4a4458', { sw:2.6, dx:-1, dy:-1 })
      + `<g class="rg-conf">${[[30,30,'#e0303a'],[170,40,'#3a5fc8'],[24,90,'#ffd23a'],[176,96,'#7ae07a'],[40,150,'#ff6fa8'],[166,150,'#ffd23a']].map(([x, y, c], i) => `<rect x="${x}" y="${y}" width="7" height="4" rx="1" fill="${c}" stroke="${k.O}" stroke-width="1.2" transform="rotate(${i*37} ${x} ${y})"/>`).join('')}</g></g>`;
    return s;
  },
  css:`&.idle .rg-armL{animation:c2mWave .5s ease-in-out infinite alternate}
@keyframes c2mWave{from{transform:rotate(138deg)}to{transform:rotate(162deg)}}
&.idle .rg-armR{animation:c2mShake 1.2s ease-in-out infinite}
@keyframes c2mShake{0%,60%,100%{transform:rotate(-52deg)}70%,90%{transform:rotate(-44deg)}80%{transform:rotate(-58deg)}}
&.idle .rg-head{animation:c2mHd 2.4s ease-in-out infinite}
@keyframes c2mHd{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(3deg)}}
&.act .rg-armL{animation:c2mFist .55s ease-in-out infinite alternate}
@keyframes c2mFist{from{transform:rotate(120deg)}to{transform:rotate(165deg)}}
&.act .rg-head{animation:c2mSp .55s ease-in-out infinite alternate}
@keyframes c2mSp{from{transform:rotate(-4deg)}to{transform:rotate(3deg) translateY(-2px)}}
&.act .rg-conf{animation:c2mConf 1.4s linear infinite}
@keyframes c2mConf{from{transform:translateY(-12px);opacity:1}to{transform:translateY(20px);opacity:.2}}`,
});
