/* ===== v3 characters: the two style exemplars (Terry = the quality bar, Gus) ===== */

/* ---------- TINFOIL TERRY PICKLES: wiry, wired, wrong-but-right. Foil cone, bug eyes, headphones, cassette bandolier, red string. ---------- */
Rig.def('terry', {
  expr:'grin', pose:'idle', head:[42, -6, 116, 140], shadowW:36,
  act:{ n:'is broadcasting', prop:'radio' },
  draw(k){
    const skin = '#f0c49c', foil = '#dfe5ee', jacket = '#c99236', pants = '#4b6478', hair = '#d9702a', e = k.expr;
    let s = '';
    /* legs: long and thin, red high-tops */
    s += k.leg('L', 90, 184, 58, 11, pants, '#e2483a', { sock:'#fff' }) + k.leg('R', 110, 184, 58, 11, pants, '#e2483a', { sock:'#fff' });
    /* jacket + tank top */
    s += k.P('M68,140 Q66,126 84,124 L100,134 L116,124 Q134,126 132,140 L130,192 Q100,200 70,192Z', jacket, { inner:[78,86,94,106,114,122].map(x => k.L(`M${x},${136 + (x === 94 || x === 106 ? 6 : 0)} V190`, Art.shade(jacket, -.1), 1.6)).join('') });
    s += k.P('M86,127 L100,136 L114,127 L112,184 Q100,188 88,184Z', '#efe6d2', { sw:3.5, dx:-3, dy:-2 }) + `<ellipse cx="104" cy="164" rx="6" ry="4.5" fill="#c49a6a" opacity=".7"/>` + k.L('M93,150 h14 M95,156 h10', '#8a6a4a', 1.6);
    /* cassette bandolier */
    s += k.L('M76,134 L124,186', '#3a2a2a', 9) + [0,1,2,3].map(i => { const x = 82 + i*11.5, y = 141 + i*11.5; return `<g transform="rotate(44 ${x} ${y})"><rect x="${x - 6}" y="${y - 4}" width="12" height="8" rx="1.5" fill="${['#f04e6e','#4fc8ff','#ffd23a','#7ae07a'][i]}" stroke="${k.O}" stroke-width="2"/><circle cx="${x - 2.4}" cy="${y}" r="1.5" fill="#2a1a33"/><circle cx="${x + 2.4}" cy="${y}" r="1.5" fill="#2a1a33"/></g>`; }).join('');
    /* headphones round the neck */
    s += k.L('M78,126 Q100,142 122,126', '#3a3448', 6) + k.R(70, 118, 14, 18, 6, '#e8433a', { sw:3.6, dx:-2, dy:-2 }) + k.R(116, 118, 14, 18, 6, '#e8433a', { sw:3.6, dx:-2, dy:-2 });
    /* arms: left clutches THE DIAGRAM, right goes up for the eureka finger */
    const diagram = `<g transform="rotate(-12 64 196)">${k.P('M48,180 L80,178 L82,208 L50,212Z', '#fff7dc', { sw:3.2, dx:-2, dy:-2 })}${k.L('M54,188 L74,200 M58,206 L72,184 M54,196 L78,190', '#e0302a', 1.8)}${['#2a1a33','#2a1a33','#2a1a33'].map((c, i) => k.dot([54,74,72][i], [188,200,184][i], 2.2, '#e0302a')).join('')}${k.L('M60,192 q4,-3 7,0', '#2a1a33', 1.4)}</g>`;
    const finger = `<path d="M127,198 q-1,14 3,17 q5,1 4,-17" fill="${skin}" stroke="${k.O}" stroke-width="3.4" stroke-linejoin="round"/>`;
    const rPose = k.pose === 'idle' ? 128 : undefined;
    s += k.arm('L', 72, 140, 50, 11, skin, { sleeve:jacket, ang:k.pose === 'idle' ? 22 : undefined, holds:k.pose === 'idle' || k.pose === 'hold' ? '' : '' });
    if(k.pose === 'idle' || k.pose === 'hold') s += diagram;
    s += k.arm('R', 128, 140, 50, 11, skin, { sleeve:jacket, ang:rPose, holds:k.pose === 'idle' ? finger : '' });
    /* the red string: from the diagram, looped round the wrist, trailing */
    if(k.pose === 'idle') s += k.L('M70,196 Q92,214 104,200 Q116,186 124,206', '#e0302a', 2.2);
    /* neck + head */
    s += k.R(91, 112, 18, 18, 6, skin, { sw:4, dx:-2, dy:-2 });
    const head = k.E(62, 92, 8, 10, skin, { sw:4, dx:-2, dy:-2 }) + k.E(138, 92, 8, 10, skin, { sw:4, dx:-2, dy:-2 })
      /* ginger fluff escaping the hat */
      + k.P('M60,70 Q48,74 54,82 Q44,88 56,94 Q52,100 62,100 L66,72Z', hair, { sw:3.8, dx:-2, dy:-2 }) + k.P('M140,70 Q152,72 146,82 Q156,88 144,94 Q148,102 138,100 L134,72Z', hair, { sw:3.8, dx:-2, dy:-2 })
      + k.P('M64,76 Q62,56 100,54 Q138,56 136,78 Q140,104 128,120 Q114,132 100,132 Q86,132 72,120 Q60,104 64,76Z', skin)
      + k.hl(80, 70, 9, 5, .35, -20)
      /* stubble + scruffy goatee */
      + k.P('M92,123 Q100,138 108,123 Q104,128 100,127 Q96,128 92,123Z', hair, { sw:3, flat:true })
      /* the eyes do not agree with each other */
      + k.eye(83, 86, 13, 15, { expr:e, lid:skin, crazy:.55, look:[-2, 1], veins:true }) + k.eye(117, 84, 15, 17, { expr:e, lid:skin, crazy:1.05, look:[3, -2], veins:true })
      + k.brow(83, 64, 22, 'L', { expr:e, col:hair, t:7 }) + k.brow(117, 61, 24, 'R', { expr:e === 'neutral' ? 'shock' : e, col:hair, t:7 })
      + k.P('M100,92 Q95,93 93,103 Q93,110 101,110 Q109,109 107,101 Q106,94 100,92Z', Art.shade(skin, -.03), { sw:3.6, dx:-2, dy:-2 }) + k.hl(97, 99, 2.5, 4, .5)
      + k.mouth(100, 113, 18, { expr:e }) + k.blush(72, 106, 7) + k.blush(128, 104, 7)
      /* THE HAT: crinkled foil cone, facets, an antenna coil and a spark */
      + k.P('M54,66 Q56,58 66,56 L96,4 Q104,-2 108,6 L136,56 Q146,58 146,66 Q100,80 54,66Z', foil, { shd:'#a9b4c6' })
      + k.F('M66,56 L84,30 L92,46 L78,60Z', '#ffffff', ' opacity=".75"') + k.F('M108,8 L120,34 L110,40Z', '#c3ccda') + k.F('M92,46 L104,22 L112,44 L100,58Z', '#eef2f8') + k.F('M116,40 L130,56 L114,60Z', '#b7c1d2')
      + k.L('M60,66 L70,60 L78,68 L88,61 L98,69 L108,61 L118,68 L128,60 L140,66', '#8f9bb0', 2.4) + k.L('M84,30 L92,46 L104,22 M110,40 L120,34', '#8f9bb0', 1.6)
      + k.L('M106,4 V-8', '#8f9bb0', 3) + k.L('M100,-8 q6,-4 12,0 q-6,4 -12,0 q6,-4 12,0', '#c3ccda', 2.4) + k.spark(118, -14, 6, '#ffe14a') + k.spark(94, -16, 3.5, '#fff');
    s += k.g('rg-head', 100, 128, head);
    /* props for the town activity: a pirate-radio boombox with notes */
    s += `<g class="rg-prop">${k.R(126, 214, 46, 30, 6, '#5a4a7a')}${k.C(139, 229, 8, '#2a2438', { flat:true, sw:3 })}${k.C(159, 229, 8, '#2a2438', { flat:true, sw:3 })}${k.L('M132,214 V206 H166 V214', k.O, 3)}<text class="rg-note" x="168" y="198" font-size="16" fill="#ffd23a" stroke="${k.O}" stroke-width="1" font-family="Arial Black">♪</text></g>`;
    return s;
  },
  css:`& .rg-head{animation:tHead 1.9s ease-in-out infinite}
@keyframes tHead{0%,100%{transform:rotate(0)}22%{transform:rotate(-4deg)}26%{transform:rotate(3deg)}30%{transform:rotate(-2deg)}60%{transform:rotate(1deg)}}
& .rg-pup{animation:tDart 2.2s steps(1) infinite}
@keyframes tDart{0%{transform:translate(0,0)}35%{transform:translate(-2px,1px)}55%{transform:translate(2px,-1px)}80%{transform:translate(0,2px)}}
&.idle .rg-armR{animation:tPoint 1.1s ease-in-out infinite alternate}
@keyframes tPoint{from{transform:rotate(-128deg)}to{transform:rotate(-118deg)}}
&.act .rg-head{animation:tBob .42s ease-in-out infinite alternate}
@keyframes tBob{from{transform:rotate(-6deg) translateY(1px)}to{transform:rotate(5deg) translateY(-2px)}}
&.act .rg-armR{animation:tPump .42s ease-in-out infinite alternate}
@keyframes tPump{from{transform:rotate(-150deg)}to{transform:rotate(-110deg)}}
&.act .rg-note{animation:tNote 1s linear infinite}
@keyframes tNote{from{transform:translate(0,8px);opacity:1}to{transform:translate(10px,-18px);opacity:0}}`,
});

/* ---------- GUS "MOP" MULLIGAN: long, slow, tired, kind. Coveralls, droopy mustache, a ring of keys, the mop. ---------- */
Rig.def('gus', {
  expr:'sleepy', pose:'hold', head:[44, 2, 112, 136], shadowW:40,
  act:{ n:'is mopping', prop:'mop' },
  draw(k){
    const skin = '#b97c52', suit = '#3d6ea8', e = k.expr; let s = '';
    s += k.leg('L', 88, 186, 56, 15, suit, '#3a2a2a') + k.leg('R', 112, 186, 56, 15, suit, '#3a2a2a');
    /* coveralls: a long, slightly stooped column */
    s += k.P('M70,136 Q70,122 88,120 H112 Q130,122 130,136 L134,194 Q100,204 66,194Z', suit, { inner:k.L('M100,128 V196', Art.shade(suit, -.12), 2.4) });
    s += k.R(80, 142, 26, 15, 3, '#ffffff', { sw:3, dx:-2, dy:-2 }) + `<text x="93" y="154" font-size="10.5" text-anchor="middle" font-family="Arial Black" fill="#c0303a">GUS</text>`;
    s += k.R(66, 172, 68, 9, 3, '#2a4f80', { flat:true, sw:3.5 }) + k.C(122, 186, 6, '#d6d0c0', { flat:true, sw:2.6 }) + [0,1,2].map(i => k.L(`M${118 + i*4},${190} l${-2 + i*2},9`, '#c8b050', 2.2)).join('');
    s += k.C(80, 164, 3, '#d8d8e0', { flat:true, sw:2 }) + k.C(120, 164, 3, '#d8d8e0', { flat:true, sw:2 });
    /* the mop, held across the body */
    const mop = `<g class="rg-mop">${k.L('M136,96 L150,238', '#2a1a33', 10)}${k.L('M136,96 L150,238', '#b07a42', 5.5)}${k.P('M134,232 Q150,226 166,234 L172,252 Q150,258 128,252Z', '#ece4cc', { sw:3.8 })}${k.L('M138,238 l-3,14 M146,238 l-1,16 M154,238 l1,16 M162,238 l3,14', '#b8ac8c', 2)}</g>`;
    s += k.arm('L', 72, 138, 52, 13, skin, { sleeve:suit, ang:k.pose === 'hold' ? 16 : undefined });
    if(k.pose === 'hold') s += mop;
    s += k.arm('R', 128, 138, 52, 13, skin, { sleeve:suit, ang:k.pose === 'hold' ? 6 : undefined });
    /* neck, long face, bald crown, grey side tufts, the mustache */
    s += k.R(91, 112, 18, 16, 6, skin, { sw:4, dx:-2, dy:-2 });
    const head = k.E(60, 86, 8, 11, skin, { sw:4, dx:-2, dy:-2 }) + k.E(140, 86, 8, 11, skin, { sw:4, dx:-2, dy:-2 })
      + k.P('M66,70 Q66,36 100,34 Q134,36 134,70 Q136,104 126,120 Q114,132 100,132 Q86,132 74,120 Q64,104 66,70Z', skin)
      + k.hl(86, 46, 14, 6, .4, -14) + k.hl(108, 42, 4, 3, .5)
      + k.P('M62,70 Q58,58 68,54 Q66,66 72,78 Q66,82 62,70Z', '#b9b9c6', { sw:3.4, dx:-2, dy:-2 }) + k.P('M138,70 Q142,58 132,54 Q134,66 128,78 Q134,82 138,70Z', '#b9b9c6', { sw:3.4, dx:-2, dy:-2 })
      + k.L('M86,56 q4,-3 8,0 M106,56 q4,-3 8,0', '#9a6a48', 2) /* forehead lines */
      + k.eye(85, 78, 11, 12, { expr:e, lid:skin, look:[0, 2] }) + k.eye(115, 78, 11, 12, { expr:e, lid:skin, look:[0, 2] })
      + `<path d="M${74},${94} q11,6 22,0" fill="none" stroke="#7a4a30" stroke-width="2" opacity=".6"/><path d="M104,94 q11,6 22,0" fill="none" stroke="#7a4a30" stroke-width="2" opacity=".6"/>`
      + k.brow(85, 62, 20, 'L', { expr:e === 'sleepy' ? 'sad' : e, col:'#8a8a98', t:6 }) + k.brow(115, 62, 20, 'R', { expr:e === 'sleepy' ? 'sad' : e, col:'#8a8a98', t:6 })
      + k.P('M100,86 Q94,88 93,100 Q94,108 101,107 Q108,106 107,98 Q106,88 100,86Z', Art.shade(skin, -.05), { sw:3.6, dx:-2, dy:-2 })
      + k.mouth(100, 118, 12, { expr:e })
      + k.P('M78,112 Q86,102 100,108 Q114,102 122,112 Q126,124 118,128 Q112,116 100,116 Q88,116 82,128 Q74,124 78,112Z', '#a8a8b6', { sw:3.6, dx:-2, dy:-2 });
    s += k.g('rg-head', 100, 126, head);
    /* activity prop: the WET FLOOR sign + a puddle */
    s += `<g class="rg-prop"><ellipse cx="44" cy="246" rx="30" ry="6" fill="#8fd8ff" opacity=".8"/>${k.P('M24,244 L40,200 L56,244Z', '#ffd23a', { sw:3.6, dx:-2, dy:-2 })}${k.L('M34,228 L40,212 L46,228 M37,236 h6', k.O, 2.4)}</g>`;
    return s;
  },
  css:`&.idle .rg-all{animation:gSway 3.2s ease-in-out infinite}
@keyframes gSway{0%,100%{transform:rotate(-1deg)}50%{transform:rotate(1.2deg)}}
&.idle .rg-head{animation:gYawn 6s ease-in-out infinite}
@keyframes gYawn{0%,80%,100%{transform:rotate(0)}86%,92%{transform:rotate(-7deg) translateY(-2px)}}
&.act .rg-armL,&.act .rg-armR{animation:gMopArm .9s ease-in-out infinite alternate}
@keyframes gMopArm{from{transform:rotate(-8deg)}to{transform:rotate(14deg)}}
&.act .rg-mop{animation:gMop .9s ease-in-out infinite alternate;transform-origin:140px 110px}
@keyframes gMop{from{transform:rotate(-14deg)}to{transform:rotate(12deg)}}`,
});
