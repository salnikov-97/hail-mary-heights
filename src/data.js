/* ===== HAIL MARY HEIGHTS — static game data & economy tables ===== */
'use strict';

const RAR = [
  { id:'common',    n:'Common',    c:'#e0a35e', c2:'#8d5524', glow:'#ffcf8a' },
  { id:'rare',      n:'Rare',      c:'#62c8ff', c2:'#1f6fd0', glow:'#9fe0ff' },
  { id:'epic',      n:'Epic',      c:'#c870ff', c2:'#6a2fd0', glow:'#e2adff' },
  { id:'legendary', n:'Legendary', c:'#ffd23a', c2:'#e0781a', glow:'#fff0a0' },
  { id:'mythic',    n:'Mythic',    c:'#ff5c8a', c2:'#7b3dff', glow:'#ffd0f0' },
];

const RES = {
  bucks:   { n:'Bucks',   c:'#ffd23f', c2:'#e08a00', blurb:'Builds & ranks up your town.' },
  snacks:  { n:'Snacks',  c:'#ff9a3c', c2:'#c0481a', blurb:'Feeds players: levels them up.' },
  hype:    { n:'Hype',    c:'#ff4d73', c2:'#b0123f', blurb:'Fuels Game Day kick-offs.' },
  nuggets: { n:'Nuggets', c:'#ffc21a', c2:'#c77700', blurb:'Premium golden nuggets.' },
};
const RES3 = ['bucks','snacks','hype'];

const GEAR = [
  { n:'Duct Tape',      c:'#b7b7b7' },
  { n:'Lucky Socks',    c:'#6ee07a' },
  { n:'Mouthguard',     c:'#55b8ff' },
  { n:'Foam Finger',    c:'#d77cff' },
  { n:'Golden Whistle', c:'#ffcf3a' },
];

const SLOTS = ['QB','RB','WR1','WR2','TE','DL','LB','DB1','DB2','K'];
const SLOT_POS = { QB:'QB', RB:'RB', WR1:'WR', WR2:'WR', TE:'TE', DL:'DL', LB:'LB', DB1:'DB', DB2:'DB', K:'K' };
const POS_NAME = { QB:'Quarterback', RB:'Running Back', WR:'Wide Receiver', TE:'Tight End', DL:'Defensive Line', LB:'Linebacker', DB:'Defensive Back', K:'Kicker' };

/* sig: 6 values, index = signature level 0..5 */
const CHARS = [
 { id:'biff', name:'Biff "Beefcake" Brannigan', short:'Biff', title:'The Gym Jock', pos:'RB', rar:0,
   bld:{ name:'Iron Palace Gym', res:'hype', label:"Iron Palace Gym" }, stats:{ spd:52, skl:44, pwr:54 },
   quote:'Do you even lift, bro? Rhetorical. I lift EVERYTHING.',
   lines:["Gains don't collect themselves, Coach!","Gary and Kevin say hi. (His biceps.)","Protein shake o'clock!"],
   ab:{ name:'Protein Rush', kind:'pre', icon:'dumbbell',
        desc:'Arm before a run. Biff\'s next carry shrugs off {sig} tackle attempt(s)... then he unfolds a camping chair and sits out the next 2 plays.' },
   aw:{ name:'Chair Day Off', desc:'The nap shrinks to 1 play, and Biff comes back with a Protein Surge: +15% speed for the rest of the drive.' },
   sig:{ label:'Tackles shrugged off', vals:[1,1,1,2,2,3] } },

 { id:'dottie', name:'Nana Dottie Dynamite', short:'Dottie', title:'The Bingo Grandma', pos:'K', rar:0,
   bld:{ name:'Dottie\'s Bake Sale & Bingo', res:'snacks', label:"Dottie's Bingo" }, stats:{ spd:34, skl:56, pwr:60 },
   quote:'Take a butterscotch, dear. Now stand back.',
   lines:["Take a butterscotch, dear.","Bingo! ...oh, wrong game.","Back in my day we kicked uphill. Both ways."],
   ab:{ name:'Butterscotch Boost', kind:'passive', icon:'candy',
        desc:'Field goals: the sweet spot is x{sig} wider and Dottie\'s range is +8 yards. (She also brought snacks.)' },
   aw:{ name:'Hip Replacement Hype', desc:'Field goals of 45+ yards are worth 4 points. The crowd goes feral for Nana.' },
   sig:{ label:'Sweet-spot width', vals:[1.4,1.46,1.52,1.58,1.65,1.8], fmt:v=>'x'+v } },

 { id:'gus', name:'Gus "Mop" Mulligan', short:'Gus', title:'The Night Janitor', pos:'DB', rar:0,
   bld:{ name:'Mulligan\'s Super Suds Car Wash', res:'bucks', label:"Super Suds Wash" }, stats:{ spd:50, skl:50, pwr:46 },
   quote:'Somebody\'s gotta clean it.',
   lines:["Somebody's gotta clean it.","I don't get paid enough for this. I don't get paid.","Mind the floor."],
   ab:{ name:'Wet Floor', kind:'live', icon:'wetfloor', cd:2,
        desc:'Defense: tap to drop a Wet Floor sign in the ball carrier\'s path. The first runner through slips for a beat. Puddle lasts {sig}s.' },
   aw:{ name:'Mop Bucket Mayhem', desc:'The puddle doubles in size and slows everyone who steps in it by 35%.' },
   sig:{ label:'Puddle lifetime (s)', vals:[4,4.5,5,5.5,6,7.5] } },

 { id:'gerald', name:'Gentle Gerald Plumb', short:'Gerald', title:'The Apologetic Baker', pos:'DL', rar:0,
   bld:{ name:'Gerald\'s Gentle Bakery', res:'snacks', label:"Gentle Bakery" }, stats:{ spd:42, skl:46, pwr:62 },
   quote:'So sorry! Oh dear. Scone?',
   lines:["So sorry! Scone?","Oh dear, did I do that?","Fresh from the oven, and so am I!"],
   ab:{ name:'Terribly Sorry', kind:'passive', icon:'scone',
        desc:'Gerald\'s sacks are guaranteed within {sig} yards of the QB. The flustered QB throws wild on the next snap.' },
   aw:{ name:'Scone Strip', desc:'Gerald\'s sacks also strip the ball 35% of the time. Turnover! (He feels awful.)' },
   sig:{ label:'Guaranteed-sack radius (yd)', vals:[1.5,1.6,1.7,1.8,1.95,2.2] } },

 { id:'terry', name:'Tinfoil Terry Pickles', short:'Terry', title:'The Conspiracy DJ', pos:'QB', rar:1,
   bld:{ name:'Pickles\' Pirate Radio Shack', res:'hype', label:"Pirate Radio" }, stats:{ spd:48, skl:60, pwr:52 },
   quote:'The defense is a LIE, and I have the diagram.',
   lines:["The defense is a LIE.","Wake up, sheeple! Also: great receipts.","I have a diagram. It's mostly string."],
   ab:{ name:'Red String', kind:'passive', icon:'string',
        desc:'Terry connects the dots: every receiver shows how open he is (green / yellow / red) with the best target starred, and wild throws scatter {sig}% less.' },
   aw:{ name:'I KNEW IT!', desc:'Before the snap Terry also exposes the blitzers (marked with a red "!") and whether it is a run or a pass.' },
   sig:{ label:'Scatter reduction (%)', vals:[30,36,42,48,54,65] } },

 { id:'pete', name:'Pizza Pete Marinara', short:'Pete', title:'The Delivery Daredevil', pos:'WR', rar:1,
   bld:{ name:'Marinara\'s Pizza Palace', res:'snacks', label:"Marinara's Pizza" }, stats:{ spd:64, skl:54, pwr:42 },
   quote:'30 minutes or it\'s free! (It is never 30 minutes.)',
   lines:["30 minutes or it's free!","Hot and fresh, no refunds!","Extra cheese, extra speed."],
   ab:{ name:'Hot Delivery', kind:'live', icon:'pizza', cd:3,
        desc:'Tap to toss a pizza downfield. The two nearest defenders abandon the play to chase it for {sig}s. Mmm.' },
   aw:{ name:'Extra Cheese', desc:'The pizza lands sticky: the chasers stay slowed for 2 more seconds, and Pete gets a +20% speed burst.' },
   sig:{ label:'Chase time (s)', vals:[1.6,1.8,2,2.2,2.4,2.9] } },

 { id:'dale', name:'Sheriff Dale "Speed Trap" Biscuit', short:'Dale', title:'The Sheriff & His Dog', pos:'LB', rar:1,
   bld:{ name:'Biscuit\'s Speed Trap Toll', res:'bucks', label:"Speed Trap Toll" }, stats:{ spd:48, skl:58, pwr:56 },
   quote:'Freeze! ...Who\'s a good boy? You are.',
   lines:["Freeze! ...Who's a good boy?","Biscuit is not a deputy. Biscuit is a PARTNER.","Ticket's in the mail."],
   ab:{ name:'Good Boy, Fetch!', kind:'live', icon:'paw', cd:3,
        desc:'Defense: send Biscuit after the ball carrier. He latches on and slows the runner 45% for {sig}s.' },
   aw:{ name:'K-9 Unit', desc:'A second dog joins in and the runner can no longer juke while a dog is attached. Sirens included.' },
   sig:{ label:'Dog hold time (s)', vals:[2,2.3,2.6,2.9,3.3,4] } },

 { id:'twins', name:'Trixie & Trina Twirl', short:'The Twirls', title:'The Cheer Twins', pos:'WR', rar:2,
   bld:{ name:'Twirl Sisters\' Cheer Academy', res:'hype', label:"Twirl Academy" }, stats:{ spd:60, skl:60, pwr:46 },
   quote:'OMG. / SO. / Like, totally open.',
   lines:["OMG! / SO!","We finish each other's... / ...sentences!","Gimme a T! / Gimme a D!"],
   ab:{ name:'Twin Threat', kind:'passive', icon:'twins',
        desc:'On every pass play the twins split: BOTH run mirrored routes and BOTH are throwable. A third receiver, and the defense can\'t double them. Twin catch +{sig}%.' },
   aw:{ name:'Switcheroo', desc:'After a catch, tap to swap places with the other twin in a puff of glitter. Defenders tackle the smoke. Once per play.' },
   sig:{ label:'Twin catch bonus (%)', vals:[10,14,18,22,26,34] } },

 { id:'timmy', name:'Little Timmy Tuttle', short:'Timmy', title:'The 9-Year-Old CEO', pos:'WR', rar:2,
   bld:{ name:'Timmy\'s Lemonade Empire, LLC', res:'snacks', label:"Lemonade Empire" }, stats:{ spd:58, skl:62, pwr:38 },
   quote:'Let\'s circle back on that. Synergy!',
   lines:["Let's circle back on that.","Synergy!","I'll put it in the quarterly report."],
   ab:{ name:'Group Project', kind:'live', icon:'lateral',
        desc:'After ANY catch, tap a nearby teammate to lateral the ball. Hook-and-ladders are on. Each lateral gives a +{sig}% speed boost.' },
   aw:{ name:'Delegate', desc:'Laterals can no longer be picked off, and the receiver gets 2.5s of Synergy Sprint.' },
   sig:{ label:'Lateral speed boost (%)', vals:[10,13,16,19,23,30] } },

 { id:'wanda', name:'Wanda Whistlestop', short:'Wanda', title:'The Crossing Guard', pos:'QB', rar:3,
   bld:{ name:'Wanda\'s Crosswalk Control HQ', res:'bucks', label:"Crosswalk HQ" }, stats:{ spd:50, skl:62, pwr:60 },
   quote:'Not on MY watch, buddy.',
   lines:["Not on MY watch.","Stop. Look. Listen. Score.","Walk, don't run. Unless you're open."],
   ab:{ name:'Traffic Control', kind:'passive', icon:'route',
        desc:'HOT ROUTES. After the snap, drag from any receiver to redraw his route live. He follows your finger. Up to {sig} redirect(s) per play.' },
   aw:{ name:'STOP!', desc:'A big red STOP paddle: defenders within 8 yards of the QB freeze solid for 1.4s. Once per drive.' },
   sig:{ label:'Hot routes per play', vals:[1,1,2,2,3,4] } },

 { id:'doc', name:'Doc Ignatius Tock', short:'Doc Tock', title:'The Clockmaker', pos:'DB', rar:3,
   bld:{ name:'Tock\'s Clock Tower', res:'hype', label:"Tock's Clock Tower" }, stats:{ spd:52, skl:60, pwr:52 },
   quote:'As I was telling you... tomorrow.',
   lines:["As I was telling you... tomorrow.","Tick, tock, touchdown.","Time is a flat circle. Pass the gravy."],
   ab:{ name:'Rewind', kind:'live', icon:'rewind', cd:0,
        desc:'ONCE PER GAME: after any play, rewind it. Down, distance and positions snap back and you replay the snap. Costs {sig}s of game clock.' },
   aw:{ name:'Borrowed Time', desc:'Second Hand: tap for 2s of slow-motion. Everyone but your ball carrier and your controlled defender slows to 55%.' },
   sig:{ label:'Rewind clock cost (s)', vals:[10,8,6,4,2,0] } },

 { id:'mayor', name:'Mayor Dalton "Handshake" Boondoggle', short:'The Mayor', title:'The Career Politician', pos:'TE', rar:4,
   bld:{ name:'Boondoggle Country Club & Fundraiser', res:'bucks', label:"Country Club" }, stats:{ spd:50, skl:58, pwr:66 },
   quote:'I\'d like to thank... me.',
   lines:["I'd like to thank... me.","Pardon the interruption: I'm in charge.","Photo op! Everybody smile!"],
   ab:{ name:'Executive Order', kind:'live', icon:'gavel', cd:0,
        desc:'ONCE PER HALF: sign a decree that rewrites the rules. Pick 1 of {sig} random Rule Cards: Fifth Down, Eminent Domain, Ref Appreciation Day, Filibuster, Tax Cut...' },
   aw:{ name:'Landslide Election', desc:'Executive Order can be signed TWICE per half, and every decree comes with a shower of campaign confetti. (The crowd eats it up.)' },
   sig:{ label:'Rule Cards offered', vals:[3,3,3,4,4,5] } },
];
CHARS.forEach(c => { c.season = 's1'; });
const CH = Object.fromEntries(CHARS.map(c => [c.id, c]));
/* later seasons push their cast in here (see seasons.js); pools are computed from the seasons a save owns */
function registerChars(list){ list.forEach(c => { CHARS.push(c); CH[c.id] = c; }); }
const poolByRar = (rar, owned) => CHARS.filter(c => c.rar === rar && (!owned || owned.includes(c.season))).map(c => c.id);
const BY_RAR = RAR.map((_, i) => poolByRar(i, ['s1']));   // Season-1 pool, kept for tools that predate seasons
const STARTERS = ['biff','dottie','gus','gerald'];

/* Mayor's rule cards */
const RULE_CARDS = [
  { id:'fifth',   n:'Fifth Down',        icon:'5', d:'This down does not count. If the play fails, replay the same down.' },
  { id:'eminent', n:'Eminent Domain',    icon:'🏗', d:'Condemn the defense: move the ball 15 yards upfield. Instantly.' },
  { id:'ref',     n:'Ref Appreciation',  icon:'🏳', d:'A "mysterious" penalty: +10 yards and an automatic first down.' },
  { id:'filibuster', n:'Filibuster',     icon:'⏸', d:'The game clock is frozen until this drive ends.' },
  { id:'tax',     n:'Tax Cut',           icon:'💰', d:'Your next touchdown is worth 8 points. (Please do not audit this.)' },
];

/* ---------- rivals ---------- */
const RIVALS = [
  { id:'mudflap',  name:'Mudflap Meadows',      team:'Mudhens',      rating:38, col:['#8a5a34','#ffd95e'], pass:.45, blitz:.04, blurb:'More chickens than people. The people are chickens too.' },
  { id:'cheddar',  name:'Port Cheddarton',      team:'Curds',        rating:44, col:['#ff9d2e','#fff3c4'], pass:.5,  blitz:.12, blurb:'Smells great, hits harder. Gouda luck.' },
  { id:'tooting',  name:'Lower Upper Tooting',  team:'Tubas',        rating:50, col:['#c9a227','#2ea4a8'], pass:.7,  blitz:.1,  blurb:'Pass-happy marching band with a surprisingly deep bench.' },
  { id:'sasquatch',name:'Sasquatch Falls',      team:'Squatches',    rating:57, col:['#2f6b3a','#efe4c4'], pass:.3,  blitz:.2,  blurb:'Nobody has ever seen their sideline. Only their linemen.' },
  { id:'pickle',   name:'Pickleburg',           team:'Brine Kings',  rating:64, col:['#4fae3a','#d8ff6a'], pass:.55, blitz:.28, blurb:'In a pickle? That\'s their whole defense.' },
  { id:'gravy',    name:'Mount Gravy',          team:'Gravy Train',  rating:72, col:['#b0743a','#fff0c8'], pass:.5,  blitz:.22, blurb:'Thick, rich, and impossible to tackle when it gets going.' },
  { id:'soggy',    name:'Saint Soggy',          team:'Soggy Bottoms',rating:81, col:['#2b6fd0','#8fe6ff'], pass:.6,  blitz:.4,  blurb:'Always raining. Always blitzing. Always damp.' },
  { id:'hoity',    name:'Hoity-Toity Hills',    team:'Gilded Snobs', rating:91, col:['#6a2fd0','#ffd23a'], pass:.6,  blitz:.3,  blurb:'They have a butler for every position. Even kicker.' },
];

RIVALS.forEach((r, i) => { r.season = 's1'; r.idx = i; r.tier = i; });

/* ---------- economy tables ---------- */
const ECON = {
  start: { bucks:1500, snacks:700, hype:100, nuggets:150, gear:[12,0,0,0,0] },
  gameHype: 10, hypeStep: 3, winHypeRefund: 4,
  prodPerHour: { bucks:[120,155,195,240,290], snacks:[90,115,145,180,220], hype:[10,12,14,16,18] },
  capHours:  [4,6,8,10,12],
  rarMult:   [1,1.15,1.3,1.5,1.75],
  levelCost: L => Math.round((30 + 2.2*Math.pow(L, 1.9)) * (1 + Math.max(0, L - 15)*0.045)),   // snacks, x rarMult. Cheap early, steep late
  rankCap:   rank => rank*10,
  rankUp: [  // index = current rank-1 ; gear = [tier(0-based), qty] list
    { bucks:1200,  gear:[[0,6]],            mins:5   },
    { bucks:11000, gear:[[1,8]],            mins:30  },
    { bucks:90000, gear:[[2,10]],           mins:120 },
    { bucks:470000,gear:[[3,10],[4,4]],     mins:480 },
  ],
  awaken: { bucks:2500, gear:[[1,5]], mins:30, copies:1, minRank:2 },
  sigCopies: [1,1,2,2,3],                                   // copies for sig 1..5
  stadium: [ // index = current stadium lvl-1
    { bucks:3000,  gear:[[0,10]],           mins:10  },
    { bucks:28000, gear:[[1,10]],           mins:60  },
    { bucks:180000,gear:[[2,12]],           mins:240 },
    { bucks:680000,gear:[[3,12],[4,2]],     mins:720 },
  ],
  stadiumNames: ['Sandlot Field','Little Bowl','Heights Stadium','Grand Gridiron','Palace of Pigskin'],
  plotsByLvl: [5,7,9,11,12],
  resCapBase: { bucks:40000, snacks:20000, hype:600 },     // per stadium lvl multiplier below
  resCapMult: [1,2,5,18,36],
  craftRatio: 3,
  speedCostPerMin: 1/8,        // nuggets per minute (min 1)
  crews: 2,
  dupeGear: [[0,3],[1,2],[2,2],[3,1],[4,1]],               // gear dropped by a duplicate of rarity i
  dupeSnacks: [60,120,250,500,900],
  freePackEveryMin: 480, freePackMax: 2,
  winMeter: 4,
  loginBonus: 10,
  /* Veteran Days: the time gate nothing can buy. A character earns one Veteran Day for every Practice Day (a calendar day on which you
     finish a Game Day), never more than one per day. Needed to START a rank-up / awakening / signature level. */
  mastery: { rank:[0,5,16,46], awaken:6, sig:[0,0,0,24,46], catchup:.5 },
  eventStampCap: 4,
};

function speedCost(sec){ return Math.max(1, Math.ceil(sec/60 * ECON.speedCostPerMin)); }
const tierOf = r => typeof r === 'number' ? r : r.tier;
const hypeCost = r => ECON.gameHype + ECON.hypeStep*tierOf(r);
function rivalReward(r, win=true, stars=1){
  const i = tierOf(r), m = win ? 1 : 0.3, nm = (typeof r === 'object' && r.nugMul) || 1;
  const g = Math.min(4, Math.floor(i/2));
  const gear = [];
  if(win){ gear.push([g, 2 + (i%2)]); if(i >= 3) gear.push([Math.max(0,g-1), 2]); if(i >= 5) gear.push([Math.max(0,g-2), 2]); if(g === 4) gear[0][0] = 3; }
  const merged = []; for(const [t, q] of gear){ const e = merged.find(x => x[0] === t); if(e) e[1] += q; else merged.push([t, q]); }
  return {
    bucks: Math.round((220 + 170*i + 40*i*i)*m),
    snacks: Math.round((120 + 90*i + 25*i*i)*m),
    gear: merged,
    firstStar: Math.round((5 + i)*nm), firstClear: Math.round((10 + 3*i)*nm),
  };
}

/* ---------- packs ---------- */
const PACKS = {
  bench: { id:'bench', n:'Bench Pack',     cost:{ bucks:1800 },  odds:[75,20,5,0,0],        pity:null,                 min:0, c:'#c98a4b', blurb:'Cheap seats, soft price. Mostly neighbours you already know.' },
  game:  { id:'game',  n:'Game Day Pack',  cost:{ nuggets:90 },  odds:[58,28,10,3.2,0.8],   pity:{ e:10, l:30, m:120 }, min:0, c:'#4aa8ff', blurb:'The classic. Earned free from wins, timers and missions.' },
  prime: { id:'prime', n:'Prime Time Pack',cost:{ nuggets:250 }, odds:[0,55,33,10,2],       pity:{ l:15, m:60 },        min:1, c:'#ffc21a', blurb:'Rare or better, every time. Best Legendary & Mythic odds.' },
};

/* ---------- skins (global palette styles, priced per rarity) ---------- */
const SKINS = [
  { id:'gold',  n:'Gilded',  blurb:'Solid gold statue. Very humble.' },
  { id:'neon',  n:'Neon Night', blurb:'Glows in the dark. Not for the shy.' },
  { id:'sepia', n:'Old Timey', blurb:'Black-and-white-ish, 1920s legend.' },
];
const SKIN_PRICE = [90,120,160,220,300];

/* ---------- store catalog (mock checkout) ---------- */
const NUGGET_BUNDLES = [
  { id:'n1', n:'Pocketful',  nug:100,  usd:0.99,  tag:'' },
  { id:'n2', n:'Gift Bag',   nug:550,  usd:4.99,  tag:'+10%' },
  { id:'n3', n:'Bucket',     nug:1200, usd:9.99,  tag:'+20%' },
  { id:'n4', n:'Barrel',     nug:6500, usd:49.99, tag:'BEST VALUE' },
];
const MISSIONS = [
  { id:'play',    t:'Play 2 Game Days',          n:2, ev:'game',    nug:10 },
  { id:'win',     t:'Win a Game Day',            n:1, ev:'win',     nug:10 },
  { id:'collect', t:'Collect from 5 buildings',  n:5, ev:'collect', nug:10 },
  { id:'level',   t:'Level up players 3 times',  n:3, ev:'level',   nug:10 },
];

/* ---------- helpers ---------- */
const fmtN = n => n >= 1e6 ? (n/1e6).toFixed(1)+'M' : n >= 1e4 ? (n/1e3).toFixed(n>=1e5 || Math.floor(n)%1000===0 ? 0 : 1)+'K' : String(Math.floor(n));
const fmtT = s => {
  s = Math.max(0, Math.ceil(s));
  const d = Math.floor(s/86400), h = Math.floor(s%86400/3600), m = Math.floor(s%3600/60), x = s%60;
  if (d) return d+'d '+h+'h';
  if (h) return h+'h '+(m<10?'0':'')+m+'m';
  if (m) return m+'m '+(x<10?'0':'')+x+'s';
  return x+'s';
};
const REDUCED = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v,a,b) => v<a?a:v>b?b:v;
const lerp = (a,b,t) => a+(b-a)*t;
const rnd = (a,b) => a + Math.random()*(b-a);
const rndi = (a,b) => Math.floor(rnd(a,b+1));
const pick = arr => arr[Math.floor(Math.random()*arr.length)];
function sigText(ch, lvl){
  const s = ch.sig, v = s.vals[lvl];
  return ch.ab.desc.replace(/\{sig\}/g, s.fmt ? s.fmt(v) : v);
}
