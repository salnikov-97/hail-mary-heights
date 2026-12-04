/* ===== HAIL MARY HEIGHTS — the monthly event calendar =====
   A FIXED calendar: calendar month m always hosts EVENTS[m], every year. It follows the game clock (Save.now()),
   so Settings > skip-time previews any month. Each event = a goofy rules mode for Game Days + a look + a reward track.
   `rules` are interpreted generically by the match engine (football.js, evInit/evStep/evDraw). */
'use strict';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const MON3 = MONTHS.map(m => m.slice(0, 3));

const EVENTS = [
  { id:'yawn', m:0, n:'Yawn Bowl', icon:'😴', c:'#6a7fd0', tag:'Everyone is hungover from New Year.',
    blurb:'The whole league is exhausted. Players randomly doze off mid-play, on BOTH teams. Grab the coffee cups to wake up with the jitters.',
    rule:'Random players doze (1.6s). Coffee cups wake and speed up whoever grabs them.',
    rules:{ sleepy:1, items:{ k:'coffee', n:1 } }, decor:'Giant Pillow',
    look:{ field:{ g1:'#3a6a8f', g2:'#417799', ez:'#2a3a7a', lines:'#dfe9ff', dark:.28 }, parts:['💤','✨'], hat:'🛌', tint:'rgba(70,90,170,.22)' } },
  { id:'cupid', m:1, n:'Cupid Bowl', icon:'💘', c:'#ff5a8a', tag:'Love is in the air. And the ball.',
    blurb:'Cupid\'s arrows guide every pass. Scoop up candy hearts on the field: every third heart is a free +3 for Cupid\'s bonus.',
    rule:'Passes home in 60% on the target. Every 3 hearts you grab = +3 points.',
    rules:{ homing:.6, items:{ k:'heart', n:2 } }, decor:'Heart Balloon Arch',
    look:{ field:{ g1:'#d46a8a', g2:'#dd7a98', ez:'#a8205a', lines:'#fff0f4', dark:0 }, parts:['💗','🌹'], hat:'💘', tint:'rgba(255,100,150,.14)' } },
  { id:'gold', m:2, n:'Pot o\' Gold Bowl', icon:'🍀', c:'#3fc05a', tag:'A rainbow, a puddle and a pot of gold.',
    blurb:'Gold coins pop up every play: whoever grabs one banks +1 point for their team. The field is mud: it slows everyone down.',
    rule:'Coins = +1 point to whoever grabs them. Mud patches slow you 50%.',
    rules:{ items:{ k:'coin', n:3 }, mud:2 }, decor:'Rainbow Pot',
    look:{ field:{ g1:'#3d8f3a', g2:'#459a41', ez:'#1c7a3a', lines:'#e8ffe0', dark:0 }, parts:['🍀','🌈'], hat:'🍀', tint:'rgba(60,200,90,.12)' } },
  { id:'prank', m:3, n:'Prank Bowl', icon:'🤡', c:'#ff9a2a', tag:'The rules are a joke. A different joke each quarter.',
    blurb:'April Fools! Every quarter the referees pull a new prank on BOTH teams: ice, turbo speed, low gravity or big heads.',
    rule:'A new random prank every quarter: Ice Rink, Turbo, Moon Gravity or Big Heads.',
    rules:{ prank:1 }, decor:'Rubber Chicken Fountain',
    look:{ field:{ g1:'#b04fd0', g2:'#b95bd8', ez:'#e0a010', lines:'#fff8c0', dark:0 }, parts:['🎈','🎉'], hat:'🤡', tint:'rgba(255,170,40,.12)' } },
  { id:'bee', m:4, n:'Bee Bowl', icon:'🐝', c:'#ffc21a', tag:'Spring has sprung. So have the bees.',
    blurb:'A swarm of very annoyed bees chases the ball carrier. Whoever it catches is stung and stunned. It does not care which team.',
    rule:'A bee swarm chases the ball carrier. A sting stuns 1s. Juke it!',
    rules:{ bees:1 }, decor:'Beehive Tower',
    look:{ field:{ g1:'#6fb83a', g2:'#7cc646', ez:'#e0a800', lines:'#fffbd0', dark:0 }, parts:['🌸','🌼'], hat:'🐝', tint:'rgba(255,220,60,.1)' } },
  { id:'beach', m:5, n:'Beach Ball Bowl', icon:'🏖️', c:'#2fd0e0', tag:'Sand, sun, and a very strong tide.',
    blurb:'Sand slows everyone a little, and a surprise wind pushes every player and every pass sideways. The ball is a beach ball. It is still a football.',
    rule:'A wind gust each play shoves everyone and the pass sideways. Sand slows 10%.',
    rules:{ wind:1, sand:.9 }, decor:'Sandcastle',
    look:{ field:{ g1:'#e0c47a', g2:'#e8cf88', ez:'#1fa8d0', lines:'#ffffff', dark:0 }, parts:['☀️','🌊'], hat:'😎', tint:'rgba(255,230,120,.1)' } },
  { id:'boom', m:6, n:'Boom Bowl', icon:'🎆', c:'#ff4d4d', tag:'Fireworks, but on the field.',
    blurb:'Firecrackers are planted on the field every play. Their fuse burns for two seconds, then BOOM: stuns anyone nearby. Touchdowns are worth 7.',
    rule:'3 firecrackers per play, 1.8s fuse, blast stuns 1.2s. TDs are worth 7.',
    rules:{ booms:3, tdPts:7 }, decor:'Fireworks Launcher',
    look:{ field:{ g1:'#2f6aa8', g2:'#3574b4', ez:'#c8202a', lines:'#ffffff', dark:.3 }, parts:['🎆','⭐'], hat:'🎩', tint:'rgba(30,40,110,.25)' } },
  { id:'sprinkler', m:7, n:'Sprinkler Bowl', icon:'💦', c:'#4ab8ff', tag:'The groundskeeper hit the wrong switch.',
    blurb:'Two huge sprinklers sweep back and forth across the field. Get splashed and you slip. Ice-cream trucks are parked in the end zones: grab one for a speed boost.',
    rule:'Two sprinklers sweep the field; a splash slips you. Ice cream = speed boost.',
    rules:{ sprinklers:2, items:{ k:'icecream', n:1 } }, decor:'Lawn Sprinkler',
    look:{ field:{ g1:'#7ac238', g2:'#86cf40', ez:'#e07a20', lines:'#ffffff', dark:0 }, parts:['💧','🌈'], hat:'🍦', tint:'rgba(255,190,60,.1)' } },
  { id:'hay', m:8, n:'Hayride Bowl', icon:'🌾', c:'#d98a2a', tag:'Fall harvest, now with obstacles.',
    blurb:'Hay bales roll onto the field every play. They are solid: run into one and you stumble. Smart runners use them as blockers.',
    rule:'Four hay bales per play. Hit one and you stumble for 0.5s.',
    rules:{ hay:4 }, decor:'Hay Bale Pyramid',
    look:{ field:{ g1:'#8f8a3a', g2:'#9a9442', ez:'#a8501a', lines:'#fff2c8', dark:0 }, parts:['🍂','🍁'], hat:'🌾', tint:'rgba(220,130,30,.12)' } },
  { id:'trick', m:9, n:'Trick-or-Treat Bowl', icon:'🎃', c:'#ff7a1a', tag:'Pick a candy bag. Trust nobody.',
    blurb:'Before every one of your drives, three mystery candy bags appear. Most are treats: free yards, speed, a first down. A few are tricks. The field is foggy and spooky.',
    rule:'Pick 1 of 3 mystery bags before each drive: 70% treat, 30% trick.',
    rules:{ bags:1 }, decor:'Jack-o\'-Lantern Pile',
    look:{ field:{ g1:'#4a3a6a', g2:'#52417a', ez:'#d86a10', lines:'#ffd9a8', dark:.38 }, parts:['🦇','👻'], hat:'🎃', tint:'rgba(90,40,130,.28)' } },
  { id:'turkey', m:10, n:'Turkey Bowl', icon:'🦃', c:'#c0662a', tag:'Everyone is stuffed. Nobody can hold the ball.',
    blurb:'Butterfingers! One tackle in five makes a fumble, and anyone nearby can pounce on it. Pies on the field give you armour: one free shrug-off.',
    rule:'20% of tackles fumble. Pie = shrug off one tackle.',
    rules:{ fumble:.2, items:{ k:'pie', n:1 } }, decor:'Cornucopia',
    look:{ field:{ g1:'#9a6a2a', g2:'#a4742f', ez:'#7a2a14', lines:'#ffe9c0', dark:0 }, parts:['🍂','🥧'], hat:'🦃', tint:'rgba(200,110,40,.14)' } },
  { id:'snow', m:11, n:'Snow Day Bowl', icon:'⛄', c:'#7ad8ff', tag:'Slippery snow. Surprise presents.',
    blurb:'Everyone slips and slides on the snow. Gift boxes drop on the field every play: cocoa gives a speed boost, a snowball freezes the nearest rival, and the coal... slows you down.',
    rule:'Snow: everyone skids. 2 presents per play: cocoa, snowball or coal.',
    rules:{ acc:.55, items:{ k:'present', n:2 } }, decor:'Snowman Family',
    look:{ field:{ g1:'#dfeaf2', g2:'#e8f1f8', ez:'#c0202a', lines:'#6a8aa8', dark:0 }, parts:['❄️','❄'], hat:'🎅', tint:'rgba(180,220,255,.2)' } },
];

/* the reward track is the same shape every month (so the economy is easy to reason about); the decor is each month's own prize */
const EVENT_TRACK = [
  { at:3,  nug:15,  t:'15 Nuggets' },
  { at:8,  snacks:5000, t:'5,000 Snacks' },
  { at:15, pack:'game', t:'Game Day Pack' },
  { at:25, gear:[[2,6]], t:'6 Mouthguards' },
  { at:40, nug:40, t:'40 Nuggets' },
  { at:60, pack:'prime', decor:true, t:'Prime Time Pack + the month\'s town decor' },
];
const EVENT_GAME = { hype:8, bucks:900, snacks:600, ratio:.9 };   // an event Game Day: cheap, mid-sized pay, rival scales to your team
const eventOfMonth = m => EVENTS[((m % 12) + 12) % 12];
