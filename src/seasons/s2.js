/* ===== SEASON 2: THE NIGHT SHIFT — a season is one data file ===== */
'use strict';

/* ---------- Season 2 cast: THE NIGHT SHIFT ---------- */
const S2_CAST = [
  { id:'tilly', name:'Tilly "Jackknife" Truckton', short:'Tilly', title:'The Overnight Trucker', pos:'RB', rar:0, season:'s2',
    bld:{ name:"Tilly's 24-Hour Truck Stop", res:'bucks', label:"Truck Stop" }, stats:{ spd:54, skl:44, pwr:54 },
    quote:'Eighteen wheels, zero chill. Move it or lose it, sugar.',
    lines:["Breaker one-nine, we got a touchdown!","Coffee's free. Conversation isn't.","Honk if you love the Heights!"],
    ab:{ name:'Air Horn', kind:'pre', icon:'horn', cd:2,
         desc:'Arm before the snap. HONK! 1 Momentum. Every defensive lineman and linebacker flinches for {sig}s. Recharges for 2 plays. After 2 honks the rival wears earplugs (half the flinch).' },
    aw:{ name:'Convoy', desc:'The horn is so loud the safeties flinch too (half as long), and Tilly rolls with +15% speed for the whole play.' },
    sig:{ label:'Flinch time (s)', vals:[.6,.7,.8,.9,1.0,1.3] } },

  { id:'nancy', name:'Nancy "Nodoff" Nightingale', short:'Nurse Nancy', title:'The Graveyard-Shift Nurse', pos:'LB', rar:1, season:'s2',
    bld:{ name:'Nodoff Night Clinic & Vending Machine', res:'snacks', label:"Night Clinic" }, stats:{ spd:50, skl:60, pwr:54 },
    quote:"This won't hurt a bit. You won't be awake to check.",
    lines:["Visiting hours are over, sweetie.","Take two naps and call me in the morning.","Clear! ...No wait, that was a tackle."],
    ab:{ name:'Lullaby Shot', kind:'live', icon:'syringe', cd:3,
         desc:'Defense (1 Momentum, 3-play cooldown, 9-yard range): jab the carrier with a very large syringe. He goes DROWSY, then sleeps for {sig}s. A juke in flight dodges it.' },
    aw:{ name:'Visiting Hours', desc:'A sleeping runner snores out a lullaby cloud: every offensive player near him slows to a sleepy shuffle for 2.5s.' },
    sig:{ label:'Sleep time (s)', vals:[1.4,1.7,2.0,2.3,2.6,3.2] } },

  { id:'boo', name:'Mortimer "Boo" Bumbershoot', short:'Boo', title:'The Ghost Landlord', pos:'TE', rar:2, season:'s2',
    bld:{ name:'Bumbershoot Haunted Apartments', res:'hype', label:"Haunted Flats" }, stats:{ spd:56, skl:62, pwr:44 },
    quote:'Rent is due. Also, I am dead. Both are true.',
    lines:["Rent is due. Also, I'm dead.","Woooo-hoo-hoo! Nice catch!","I can't be evicted. I AM the building."],
    ab:{ name:'Spectral Timing', kind:'passive', icon:'ghost',
         desc:'No defender can cover a ghost: Boo is never intercepted or batted. But he flickers: SOLID {sig}% of the time, GHOST the rest. Throw while he is solid (bright ring) for a sure catch. Throw while he is a ghost and the ball sails right through.' },
    aw:{ name:'Poltergeist', desc:'After a catch Boo stays faded for 1.6s: the first tackler phases straight through him. Spooky yards after the catch.' },
    sig:{ label:'Time solid (%)', vals:[40,45,50,55,60,68] } },

  { id:'count', name:'Count Valdemar Von Tally', short:'The Count', title:'The Vampire Accountant', pos:'K', rar:3, season:'s2',
    bld:{ name:'Von Tally Tax Crypt & Accounting', res:'bucks', label:"Tax Crypt" }, stats:{ spd:40, skl:64, pwr:64 },
    quote:'I vant to... itemize your deductions.',
    lines:["I vant to itemize your deductions.","Blood is thicker than water. Also tax-deductible.","The ledger never sleeps. Neither do I."],
    ab:{ name:'Bat Trick', kind:'special', icon:'bat',
         desc:'4TH DOWN, once per half, 2 Momentum: the Count turns into a bat and flaps {sig} yards upfield, untouchable. At night it is a sure thing. In daylight he may SUNBURN (25%) and only get halfway.' },
    aw:{ name:'Compound Interest', desc:'Every field goal is worth +1 more than your last one this game (3, 4, 5, 6). Interest compounds. So does the crowd.' },
    sig:{ label:'Bat Trick distance (yd)', vals:[12,14,16,18,21,25] } },
];
registerChars(S2_CAST);


/* ---------- Season 2 rival-town ladder ---------- */
const S2_RIVALS = [
  { id:'snooze',  name:'Snooze Junction',       team:'Sleepwalkers', rating:58,  col:['#5a6fb0','#cfd8ff'], pass:.45, blitz:.05, blurb:'A whole town of sleepwalkers. They tackle with their eyes closed.' },
  { id:'nocturne',name:'Port Nocturne',         team:'Night Crawlers',rating:66, col:['#2a4f6a','#7ad0ff'], pass:.5,  blitz:.14, blurb:'Dockworkers who only clock in after midnight. Very large forklifts.' },
  { id:'hooten',  name:'Hootenholler',          team:'Barn Owls',    rating:74,  col:['#8a6a3a','#ffe9a8'], pass:.72, blitz:.1,  blurb:'Pass-happy and head-turning. Who? Who? You, apparently.' },
  { id:'moonpie', name:'Moonpie Mesa',          team:'Lunar Lunches',rating:82,  col:['#a79de0','#4a3aa8'], pass:.4,  blitz:.3,  blurb:'Built entirely of snack cake. Surprisingly dense.' },
  { id:'shifting',name:'Graveyard Shiftington', team:'Overtimers',   rating:91,  col:['#3a3a4a','#9aff9a'], pass:.55, blitz:.38, blurb:'Clock in at midnight, clock out never. Blitzes at time-and-a-half.' },
  { id:'coffin',  name:'Cape Coffinaveral',     team:'Rocket Ghouls',rating:100,  col:['#6a2a5a','#ff9a4a'], pass:.62, blitz:.3,  blurb:'They launch at midnight and land wherever. Mostly on you.' },
  { id:'noon',    name:'Eternal Noon',          team:'Sunbeams',     rating:108, col:['#ffcf2a','#fff6c8'], pass:.6,  blitz:.35, blurb:'Always lunchtime. They find your naps personally offensive.' },
];
S2_RIVALS.forEach((r, i) => { r.season = 's2'; r.idx = i; r.tier = i + 3; r.nugMul = .6; });
if(typeof applyRival3 === 'function') applyRival3(S2_RIVALS);

const S2_STORY = {
  title:'The Night Shift',
  intro:[['narr','At 9 p.m. Doc Tock\'s clock strikes twenty-five, and a door nobody ever noticed swings open in the Clock Tower.'],['doc','As I was telling you... tomorrow. Except it is tonight. Hmm.'],['count','Good evening. I am Count Von Tally, commissioner of the Night League. Your town owes this league exactly one (1) game. I checked the books. I AM the books.'],['nancy','And I am Nancy, the graveyard-shift nurse. The rest of the night crew insist on playing. I could not talk them out of it. I sedated three of them. They woke up angrier.'],['tilly','Tilly, trucker. I brought snacks and a horn.'],['boo','Mortimer Bumbershoot, ghost landlord. I would shake your hand but I would go through it. Rent is due.']],
  chapters:[
    { t:'Nobody Is Awake', rv:0, nug:8, lines:[['nancy','Snooze Junction. Every single player is sleepwalking. I have never felt so at home.'],['tilly','HONK.'],['narr','Nobody woke up. Everybody still tackled. The Heights are learning the Night League rules.']] },
    { t:'Forklifts at Midnight', rv:1, nug:8, lines:[['tilly','Port Nocturne. Dockworkers. Forklifts. I respect the hustle and I fear the forklifts.'],['boo','Forklifts cannot hurt me. I am transparent and extremely dead.'],['narr','The Night Crawlers learned that a horn works on forklifts too.']] },
    { t:'Who Is Hooting', rv:2, nug:8, lines:[['count','Hootenholler. Owls. Rather judgmental about my accounting.'],['boo','They can see me. All of them. Rent is due.'],['narr','The Barn Owls turned their heads all the way around and still lost.']] },
    { t:'The Moon Is Made of Snack Cake', rv:3, nug:9, lines:[['nancy','Moonpie Mesa. Everyone is made of cake. Nobody warned me about the sugar crash.'],['count','Cake is a taxable dessert. I am filing.'],['narr','Heights ate the Lunar Lunches, figuratively and also literally.']] },
    { t:'Overtime, Time and a Half', rv:4, nug:9, lines:[['count','Graveyard Shiftington. My former firm. They owe me eleven years of overtime.'],['tilly','You are collecting your debts with a football?'],['count','Football is a debt that pays in points.'],['narr','The Overtimers worked their final shift.']] },
    { t:'Launch Window', rv:5, nug:9, lines:[['boo','Cape Coffinaveral. They launch at midnight and land wherever.'],['nancy','Where did they land?'],['boo','On me. I did not mind. I am a ghost.'],['narr','The Rocket Ghouls launched. The Heights landed the plane.']] },
    { t:'Eternal Noon', rv:6, nug:12, lines:[['narr','Eternal Noon. It is always lunchtime and the sun never sets. The mayor, Sunny Dayz, wants every Night League game banned.'],['count','He finds our naps personally offensive.'],['tilly','Let us go ruin his lunch.'],['boo','As a ghost I vote we play at DAWN. Dramatic.'],['narr','At dawn, under the floodlights, with the sun creeping over the stands, the Heights beat the Sunbeams. The Night League stayed. The town agreed to a 24-hour league. Nancy took a nap. Nobody woke her.']] },
  ],
};


SEASONS.push({ id:'s2', num:2, n:'The Night Shift', sub:'Season 2', free:false, released:true, usd:6.99, accent:'#7a5aff', icon:'🌙',
  tagline:'The sun goes down. The Night League comes out.',
  cast:S2_CAST.map(c => c.id), rivals:S2_RIVALS, story:S2_STORY,
  annexPlots:4, welcome:{ pack:'prem_s2', nug:100, odds:[0,45,35,20,0] },
  theme:{ id:'night', n:'Night Shift', field:{ g1:'#25764d', g2:'#2b8457', ez:'#2a2f8a', lines:'#e6f4ff', dark:.32 }, floodlights:true },
  perks:['4 new characters, each with a mechanic that is the joke','7 new Night League rival towns, rated 62 to 112 (the finale is built for a fully maxed team)','An 8-part story told in chapters, with a reward in each','Night Shift reskin: the whole town and the Palace of Pigskin under floodlights','4 extra building lots: a Night Shift annex for the new crew','Premiere Pack: your first Night Shift character is guaranteed'],
  /* procedural art for the cast and their buildings, registered with the art kit */
  art: ({ person, house, door, win, awning, ell, rct, pth, ln, poly, hl, circ, star, shade, wrapC, BW, O }) => {
const CHARS_ART = {
  /* Tilly "Jackknife" Truckton: overnight trucker, plaid + ponytail + mesh cap + air horn */
  tilly: () => person({ skin:'#c98e60', bw:42, th:88, ty:138, hy:92, hrx:47, hry:44, armW:24, hand:13, legW:25, legH:42,
    shirt:'#c0392b', pants:'#35507a', shoes:'#4a2f1b', armL:[38,212], armR:[162,116],
    eyes:{ type:'normal', dx:20, h:14, w:12 }, brow:'up', browT:5, browCol:'#3a2518', mouth:'grin', mouthY:25, cheeks:true,
    torso: [0,1,2,3].map(i => ln(`M${64+i*21},142 V224`,'#7a1f16',3)).join('') + [0,1,2].map(i => ln(`M62,${160+i*22} H138`,'#7a1f16',3)).join('') + rct(66,212,68,11,3,'#2a1a14',3) + rct(90,210,20,15,3,'#ffd23a',3) + rct(72,152,18,16,3,'#a8281c',3),
    armExtras: `<g transform="rotate(-18 162 112)">${rct(154,102,20,36,5,'#e8302a',4)}${rct(150,96,28,9,3,'#8a8a96',3)}${pth('M176,108 L206,92 L206,132 L176,122Z','#d9dde6',4)}${ell(206,112,5,20,'#9aa0b0',3)}</g>${ln('M212,96 q8,16 0,32','#2a1a33',3.5)}${ln('M220,88 q14,24 0,48','#2a1a33',3)}`,
    face: [[74,110],[80,114],[86,108],[116,110],[122,114],[128,108]].map(([x,y]) => circ(x,y,1.4,'#8a5a38',0)).join(''),
    hairBack: pth('M146,74 Q184,70 176,134 Q172,104 150,98Z','#4a2a18',4) + circ(176,134,8,'#4a2a18',3),
    hat: pth('M52,70 Q54,32 100,30 Q146,32 148,70 Q100,60 52,70Z','#ffc21a',5) + [0,1,2,3,4].map(i => ln(`M${66+i*17},40 Q${70+i*17},54 ${66+i*17},66`,'#e8a010',2)).join('') + pth('M40,74 Q100,56 160,74 Q154,86 100,80 Q46,86 40,74Z','#e0a010',5) + rct(80,46,40,14,4,'#2a1a33',3) + `<text x="100" y="57" text-anchor="middle" font-family="Arial Black,sans-serif" font-size="11" fill="#ffd23a">24/7</text>` + hl(76,42,12,4,.45,-12) }),

  /* Nancy "Nodoff" Nightingale: nurse, teal scrubs, giant syringe, permanently half asleep */
  nancy: () => person({ skin:'#f0c4a0', bw:34, th:90, ty:138, hy:92, hrx:48, hry:45, armW:16, legH:44, legW:21,
    shirt:'#35b5a4', pants:'#2c9488', shoes:'#ffffff', armL:[46,214], armR:[158,122],
    eyes:{ type:'sleepy', dx:20, h:15, w:12 }, brow:'flat', browT:4, browCol:'#3a2a22', mouth:'smirk', mouthY:28,
    torso: poly([[84,140],[100,168],[116,140]],'#e8fff9',3) + rct(112,176,24,18,3,'#27867b',3) + ln('M118,172 V180 M124,172 V180','#ffd23a',2.5) + circ(80,178,6,'#fff',3) + ln('M80,172 V184 M74,178 H86','#e8302a',2.5)
      + `<path d="M78,142 Q74,188 100,198 Q126,188 122,142" fill="none" stroke="#2a2a33" stroke-width="4"/>` + circ(100,200,7,'#cfd4e0',3) + rct(66,212,68,8,3,'#27867b',0),
    armExtras: `<g transform="rotate(-38 158 118)">${rct(150,66,16,64,4,'#eaf7ff',4)}${rct(154,98,8,30,2,'#7af0c0',0)}${rct(156,38,4,30,2,'#aab4c4',3)}${rct(144,128,28,8,3,'#8a96a8',3)}${rct(153,56,10,12,2,'#ff7a90',3)}${ln('M158,38 V22','#aab4c4',3)}</g>`,
    face: ln('M68,100 q9,7 18,0','#b57a8a',2.5) + ln('M114,100 q9,7 18,0','#b57a8a',2.5) + `<g>${ell(150,60,0,0,'#fff',0)}</g>`,
    hairBack: pth('M52,92 Q38,60 58,46 Q68,30 100,32 Q132,30 142,46 Q162,60 148,92 Q142,72 100,68 Q58,72 52,92Z','#3a2a4a',5) + circ(100,22,15,'#3a2a4a',4),
    hat: pth('M62,60 L70,30 H130 L138,60 Q100,68 62,60Z','#ffffff',5) + rct(95,36,10,22,2,'#e8302a',2) + rct(89,42,22,10,2,'#e8302a',2) + hl(78,38,10,4,.6,-8) }),

  /* Mortimer "Boo" Bumbershoot: the ghost landlord. Mustache, monocle, bowler hat, a ring of keys, a RENT DUE scroll. */
  boo: () => {
    let s = ell(100,150,82,112,'rgba(150,180,255,.22)',0);
    s += ell(100,264,56,9,'rgba(0,0,0,.14)',0);
    s += pth('M52,150 Q50,64 100,60 Q150,64 148,150 L150,240 Q138,226 126,242 Q113,228 100,244 Q87,228 74,242 Q62,226 50,240Z','#eaf0ff',5,'fill-opacity=".93"');
    s += pth('M62,120 Q58,96 70,82','none',0) + hl(78,90,14,22,.5,-14);
    /* arms: wispy */
    s += pth('M54,152 Q22,160 18,196 Q34,184 56,182Z','#eaf0ff',5,'fill-opacity=".93"') + pth('M146,152 Q176,134 184,106 Q166,118 144,128Z','#eaf0ff',5,'fill-opacity=".93"');
    /* keys in the left hand, scroll in the right */
    s += `<g>${circ(20,200,10,'none',4)}${circ(20,200,10,'none',0)}${ln('M20,210 V232','#d9a63a',4)}${rct(14,226,12,5,2,'#d9a63a',3)}${circ(20,200,8,'#ffd23a',3)}</g>`;
    s += `<g transform="rotate(14 184 104)">${rct(168,64,34,48,4,'#fff3d0',4)}${ln('M174,76 H196 M174,86 H196 M174,96 H190','#a8793a',3)}${circ(185,64,6,'#e8302a',3)}</g>`;
    /* face */
    s += ell(78,100,12,16,'#fff',4) + ell(122,100,12,16,'#fff',4) + ell(80,102,5,9,'#1a1a2a',0) + ell(120,102,5,9,'#1a1a2a',0) + circ(82,98,2,'#fff',0) + circ(122,98,2,'#fff',0);
    s += circ(122,102,17,'rgba(200,235,255,.3)',3.5) + ln('M138,108 L152,128','#d9a63a',3);                                  // monocle + chain
    s += ln('M66,86 Q78,78 90,84','#b0b8cc',4) + ln('M110,82 Q124,76 136,86','#b0b8cc',4);                                  // brows
    s += pth('M70,126 Q84,112 100,124 Q116,112 130,126 Q116,134 100,130 Q84,134 70,126Z','#c8cfe0',4) + ln('M70,126 Q58,118 56,106','#c8cfe0',4) + ln('M130,126 Q142,118 144,106','#c8cfe0',4);  // mustache
    s += pth('M86,140 Q100,150 114,140','none',0) + ell(100,146,9,6,'#2a1a33',0);
    /* bowler hat */
    s += pth('M62,70 Q62,34 100,32 Q138,34 138,70 Q100,62 62,70Z','#2a2a3a',5) + rct(54,66,92,10,5,'#1a1a28',4) + rct(62,58,76,8,2,'#8a1f3a',0) + hl(82,42,12,5,.4,-10);
    /* football jersey sash */
    s += pth('M58,160 L142,196 L136,214 L52,178Z','#7a5aff',4) + `<text x="96" y="196" text-anchor="middle" font-family="Arial Black,sans-serif" font-size="13" fill="#fff" transform="rotate(23 96 190)">TE</text>`;
    return wrapC(s);
  },

  /* Count Valdemar Von Tally: the vampire accountant. Cape, fangs, eyeshade, calculator. */
  count: () => person({ skin:'#ddd6ee', bw:34, th:92, ty:136, hy:90, hrx:47, hry:46, armW:16, legH:46, legW:22,
    shirt:'#1e1b2e', pants:'#1e1b2e', shoes:'#111', armL:[44,206], armR:[154,198], eyeCol:'#c0202a',
    eyes:{ type:'normal', dx:21, h:13, w:12 }, brow:'angry', browT:5, browCol:'#15121e', mouth:'smirk', mouthY:29, nose: ell(100,106,5,6,'#c8bfe0',3), cheeks:false,
    back: pth('M44,140 Q14,230 28,274 L100,254 L172,274 Q186,230 156,140Z','#2a1030',5) + pth('M60,150 Q40,230 52,262 L100,248 L148,262 Q160,230 140,150Z','#b0182f',3),
    torso: poly([[80,138],[100,176],[120,138]],'#f4f1ff',3) + pth('M66,142 L100,214 L134,142 L128,226 H72Z','#7a1f3a',4) + poly([[92,152],[108,152],[104,162],[96,162]],'#e8302a',3) + circ(100,186,3,'#ffd23a',1.5) + circ(100,204,3,'#ffd23a',1.5)
      + poly([[58,134],[84,128],[78,164],[56,150]],'#2a1030',4) + poly([[142,134],[116,128],[122,164],[144,150]],'#2a1030',4)
      + rct(110,168,16,20,2,'#fff',2) + ln('M114,168 V160 M119,168 V158 M124,168 V161','#e8302a',2.5),
    armExtras: `<g transform="rotate(-8 156 196)">${rct(142,168,36,52,5,'#3a3a4a',4)}${rct(147,174,26,14,2,'#9affc0',3)}${[0,1,2].map(r => [0,1,2].map(c => circ(152+c*8,196+r*8,2.6,'#ffd23a',1)).join('')).join('')}<text x="160" y="185" text-anchor="middle" font-family="Arial Black,sans-serif" font-size="11" fill="#1a4a2a">$$</text></g>`,
    face: poly([[88,119],[94,119],[91,131]],'#ffffff',2) + poly([[106,119],[112,119],[109,131]],'#ffffff',2),
    glasses: `${circ(79,90,15,'rgba(210,235,255,.28)',4)}${circ(121,90,15,'rgba(210,235,255,.28)',4)}${ln('M94,90 H106','#2a1a33',4)}${hl(72,84,5,2.5,.7,-20)}`,
    hairFront: pth('M54,82 Q48,44 100,40 Q152,44 146,82 Q128,58 100,70 Q72,58 54,82Z','#15121e',5) + hl(84,48,14,5,.28,-10),
    hat: pth('M52,70 Q100,34 148,70 L144,78 Q100,52 56,78Z','#2f9e6a',4) + hl(80,52,14,4,.4,-12) }),
};

const BLDS = {
  tilly: () => house({ w:140, h:72, wall:'#cfd6df', roof:'#c0392b', roofType:'flat', depth:24,
    facade:(x,y,w,h) => rct(x+10,y+18,w-56,26,3,'#1d2b3a',4) + [0,1,2,3].map(i => circ(x+22+i*20,y+34,5,'#e8302a',2)).join('') + ln(`M${x+12},${y+24} H${x+w-48}`,'rgba(255,255,255,.4)',2) + door(x+w-24,196,22,40,'#e8302a') + awning(x+4,y+4,w-8,'#e8302a','#fff',8) + rct(x+8,y+h*.76,w-16,5,2,'#9aa4b4',0),
    top:(x,y) => `<g>${ln(`M76,${y-12} V${y-40}`,'#666',4)}${ln(`M160,${y-12} V${y-40}`,'#666',4)}${rct(62,y-70,112,32,6,'#1a1a2a',4)}${rct(66,y-66,104,24,4,'#2a1a3a',2)}<text x="118" y="${y-48}" text-anchor="middle" font-family="Arial Black,sans-serif" font-size="17" fill="#ff5ab8" stroke="#ffb0e0" stroke-width=".6">EAT 24/7</text>${hl(74,y-62,8,3,.4)}</g>` })
    + `<g>${rct(6,166,56,30,5,'#2f6fd8',4)}${rct(40,154,28,22,4,'#2f6fd8',4)}${rct(46,158,16,12,2,'#bfeaff',3)}${rct(10,170,30,6,2,'#fff',0)}${circ(20,198,10,'#222',3)}${circ(52,198,10,'#222',3)}${circ(20,198,4,'#aaa',0)}${circ(52,198,4,'#aaa',0)}${rct(2,174,6,10,2,'#ffd23a',2)}${ln('M64,160 V148','#888',3)}${circ(64,146,3,'#e8302a',2)}</g>`,

  nancy: () => house({ w:122, h:80, wall:'#dff3ee', roof:'#2f9e8f', roofType:'flat', depth:24,
    facade:(x,y,w,h) => door(120,196,26,40,'#2f9e8f') + win(x+24,y+34,24,24,'#fff3a8') + win(x+w-24,y+34,24,24,'#fff3a8') + rct(x+6,y+h*.72,w-12,6,2,'#2f9e8f',0) + ln(`M${x+10},${y+12} H${x+w-10}`,'#bfe5dc',3)
      + `<g>${rct(x+w+6,150,30,46,4,'#3a3f52',4)}${rct(x+w+10,156,22,26,2,'#bfeaff',2)}${[0,1,2].map(i => rct(x+w+12+i*7,160,5,7,1,['#ff5a7a','#ffd23a','#4fd6c8'][i],0)+rct(x+w+12+i*7,170,5,7,1,['#4fd6c8','#ff5a7a','#ffd23a'][i],0)).join('')}${rct(x+w+14,186,14,6,2,'#222',2)}</g>`,
    top:(x,y) => `<g>${rct(104,y-58,32,32,5,'#fff',4)}${rct(113,y-52,14,20,2,'#e8302a',0)}${rct(108,y-46,24,8,2,'#e8302a',0)}${ell(60,y-34,16,16,'#fff7c0',4)}${ell(55,y-37,13,13,'#2f9e8f',0)}${star(176,y-30,6,2.4,'#fff',0)}</g>` }),

  boo: () => house({ w:88, h:134, wall:'#8f86b8', roof:'#3a2f5e', roofType:'gable', roofH:46, depth:22,
    facade:(x,y,w,h) => door(120,196,24,38,'#2a2040') + win(x+24,y+26,20,26,'#ffe45a') + win(x+w-24,y+26,20,26,'#ffe45a') + win(x+24,y+68,20,26,'#c0b8ff') + win(x+w-24,y+68,20,26,'#ffe45a')
      + ln(`M${x+20},${y+20} L${x+28},${y+34} M${x+w-28},${y+20} L${x+w-20},${y+34}`,'#2a2040',2.5)
      + rct(x+6,y+h*.78,w-12,5,2,'#6a608e',0) + `<g>${rct(x+w+2,150,40,22,3,'#fff3d0',3)}<text x="${x+w+22}" y="165" text-anchor="middle" font-family="Arial Black,sans-serif" font-size="9" fill="#c0202a">RENT DUE</text>${ln(`M${x+w+22},172 V196`,'#6a4a2a',4)}</g>`,
    top:(x,y,w,h,rh) => `<g>${pth('M150,'+(y-rh-8)+' h14 v18 h-14Z','#5a4a8a',4)}${ell(120,y-rh-34,17,21,'#eaf0ff',4)}${ell(114,y-rh-38,3,5,'#1a1a2a',0)}${ell(127,y-rh-38,3,5,'#1a1a2a',0)}${pth('M104,'+(y-rh-14)+' Q112,'+(y-rh-8)+' 120,'+(y-rh-14)+' Q128,'+(y-rh-8)+' 136,'+(y-rh-14),'none',0)}</g><g>${[0,1,2].map(i => circ(50+i*16,196,8-i,'rgba(220,230,255,.5)',2)).join('')}${circ(186,192,9,'rgba(220,230,255,.5)',2)}</g>` }),

  count: () => house({ w:118, h:92, wall:'#6a6478', roof:'#2a2438', roofType:'gable', roofH:56, depth:24,
    facade:(x,y,w,h) => pth(`M${120-20},196 V${y+60} Q120,${y+34} ${120+20},${y+60} V196Z`,'#1a1020',5) + ln(`M120,${y+44} V196`,'#3a2a48',2.5) + win(x+22,y+26,18,26,'#ff6a7a') + win(x+w-22,y+26,18,26,'#ff6a7a') + rct(x+6,y+h*.8,w-12,5,2,'#4a4458',0)
      + `<g>${rct(x-24,166,16,30,6,'#9a96a8',3)}${rct(x-22,172,12,3,1,'#6a6478',0)}<text x="${x-16}" y="190" text-anchor="middle" font-family="Arial Black,sans-serif" font-size="9" fill="#fff">$</text>${rct(x+w+8,170,16,26,6,'#9a96a8',3)}<text x="${x+w+16}" y="190" text-anchor="middle" font-family="Arial Black,sans-serif" font-size="9" fill="#fff">%</text></g>`,
    top:(x,y,w,h,rh) => `<g>${ln('M120,'+(y-rh-4)+' V'+(y-rh-30),'#aaa',3)}${pth('M104,'+(y-rh-32)+' q8,-12 16,0 q8,-12 16,0 q-8,6 -16,6 q-8,0 -16,-6Z','#2a1030',3)}${rct(86,y-30,54,20,3,'#1a1020',3)}<text x="113" y="${y-16}" text-anchor="middle" font-family="Arial Black,sans-serif" font-size="8" fill="#ffd23a">OPEN 11PM-5AM</text></g>` }),
};

const ICONS = {
  horn:`<rect x="6" y="28" width="18" height="30" rx="4" fill="#e8302a" stroke="#2a1a33" stroke-width="4.5"/><rect x="4" y="22" width="22" height="8" rx="3" fill="#8a8a96" stroke="#2a1a33" stroke-width="3.5"/><path d="M26,34 L50,16 V54 L26,46Z" fill="#d9dde6" stroke="#2a1a33" stroke-width="4.5" stroke-linejoin="round"/><path d="M54,26 q5,6 0,12 M58,20 q9,12 0,24" fill="none" stroke="#2a1a33" stroke-width="3.5" stroke-linecap="round"/>`,
  syringe:`<g transform="rotate(-40 32 32)"><rect x="24" y="8" width="16" height="42" rx="4" fill="#eaf7ff" stroke="#2a1a33" stroke-width="4.5"/><rect x="27" y="26" width="10" height="21" rx="1" fill="#7af0c0"/><rect x="18" y="6" width="28" height="6" rx="3" fill="#8a96a8" stroke="#2a1a33" stroke-width="3.5"/><rect x="30" y="0" width="4" height="8" fill="#8a96a8"/><rect x="31" y="50" width="2.5" height="12" fill="#aab4c4" stroke="#2a1a33" stroke-width="2"/></g>`,
  ghost:`<path d="M12,58 V28 Q12,6 32,6 Q52,6 52,28 V58 L44,50 L38,58 L32,50 L26,58 L20,50Z" fill="#eaf0ff" stroke="#2a1a33" stroke-width="4.5" stroke-linejoin="round"/><ellipse cx="25" cy="28" rx="4" ry="6" fill="#2a1a33"/><ellipse cx="39" cy="28" rx="4" ry="6" fill="#2a1a33"/><ellipse cx="32" cy="42" rx="5" ry="3.5" fill="#2a1a33"/>`,
  bat:`<path d="M32,18 Q26,8 20,8 Q18,16 22,22 Q8,16 2,24 Q10,26 14,32 Q8,40 6,48 Q16,44 22,40 Q26,50 32,52 Q38,50 42,40 Q48,44 58,48 Q56,40 50,32 Q54,26 62,24 Q56,16 42,22 Q46,16 44,8 Q38,8 32,18Z" fill="#4a3a6a" stroke="#2a1a33" stroke-width="4" stroke-linejoin="round"/><circle cx="27" cy="30" r="2.6" fill="#ff3a4a"/><circle cx="37" cy="30" r="2.6" fill="#ff3a4a"/><path d="M29,38 l3,5 3,-5" fill="#fff" stroke="#2a1a33" stroke-width="1.5"/>`,
};


    return { chars:CHARS_ART, blds:BLDS, icons:ICONS, head:{ tilly:'42 22 120 124', nancy:'42 6 116 140', boo:'42 20 116 130', count:'40 28 120 132' } };
  } });
buildSeasonIndex();
