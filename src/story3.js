/* ===== HAIL MARY HEIGHTS v3 — THE STORY, staged: Season 1's conspiracy arc, Season 2's night, backstories and town dossiers =====
   Season 1 is one mystery told across 9 scenes: twenty years ago a goose stole the snap on the last play of the championship.
   Tinfoil Terry was the quarterback. Every rival town you beat hands Terry one clue for his board. The last town has the goose. */
const CAPTAINS = { cap_mudflap:'Mayor Cluckworth', cap_cheddar:'Brie Gouda-Hart', cap_tooting:'Bandleader Oompah', cap_sasquatch:'Big Doug', cap_pickle:'King Dill III', cap_gravy:'Engineer Ladleton', cap_soggy:'Captain Drizzle', cap_hoity:'Lord Percival Hoity', cap_goose:'Lady Honksworth',
  cap_snooze:'Sleepy Sue', cap_nocturne:'Forklift Frank', cap_hooten:'Professor Hoots', cap_moonpie:'Lunar Larry', cap_shifting:'Foreman Grimsby', cap_coffin:'Rocket Ghoul Rita', cap_noon:'Mayor Sunny Dayz' };

/* Terry's board: one clue per Season 1 chapter (x, y in % of the cork, r = tilt) */
const CLUES = [
  { n:'IMPORTED', d:'Mudflap', x:4, y:6, r:-6, long:'Mudflap is a chicken town. The goose was not local. Somebody shipped it in.' },
  { n:'CRATE: "H.T.H."', d:'Port Cheddarton', x:38, y:4, r:4, long:'A cheese-dock manifest from that week: one live goose, VIP, delivered to "H.T.H." The rest is a cheddar stain.' },
  { n:'THE TUBA HONKED', d:'Lower Upper Tooting', x:68, y:10, r:-3, long:'The Tooting band was paid to play one special note at 0:01. The note was a goose call.' },
  { n:'FOOTPRINTS', d:'Sasquatch Falls', x:8, y:40, r:5, long:'Big Doug\'s blurry photo: goose prints in the mud, right next to a pair of very shiny butler shoes.' },
  { n:'GOLD CREST "H"', d:'Pickleburg', x:40, y:38, r:-5, long:'A royal pickle jar, a "thank you for your services" gift from 20 years ago, sealed with a gold crest: an H.' },
  { n:'"FRAGILE: HONKS"', d:'Mount Gravy', x:70, y:44, r:3, long:'The Gravy Train hauled a crate marked FRAGILE: HONKS up the hill to Hoity-Toity Hills. Signed for by "the butler".' },
  { n:'THE LEDGER', d:'Saint Soggy', x:22, y:72, r:-2, long:'Captain Drizzle\'s soggy ledger: Hoity-Toity Hills paid every town on this list. Every single one.' },
  { n:'THE BUTLER DID IT', d:'Hoity-Toity Hills', x:56, y:70, r:6, long:'Lady Honksworth, the Hoitys\' butler. A goose. She took the snap. Terry was right the whole time.' },
];

/* backstories that unfold: unlocked by reading chapters ('s1:-1' = prologue) */
const LORE = {
  terry: [['s1:-1','Twenty years ago Terrence "Tin" Pickles was the Heights\' starting quarterback. On the last play of the championship a goose took the ball out of his hands. Nobody believed it was a setup. Terry built a pirate radio station to keep saying so.'],['s1:6','The board in the back of the Radio Shack is his whole life: every clipping, every photo, 400 metres of red string. He has never been able to prove a single thread of it.'],['s1:7','He was right. He was right the entire time. He would like that on a T-shirt.']],
  gus: [['s1:3','Before the mop there was "The Mop": Gus Mulligan, the hardest-hitting safety the Heights ever had. On the night of the Goose Incident he slipped on a single feather and tore his knee.'],['s1:6','He took the night janitor job at the stadium so he could stay close to the field. He has mopped that exact yard line every night for twenty years.']],
  dottie: [['s1:1','In 1962 Nana Dottie kicked the last field goal that ever won the Heights a title: 51 yards, into the wind, in a cardigan. The town still calls it the Butterscotch Boot.']],
  biff: [['s1:0','Biff was nine at the Goose Incident, sitting in the front row in a foam helmet. He cried for a week, then started doing push-ups. He has not stopped.']],
  gerald: [['s1:1','Gerald baked the cake for the championship party that never happened. He has apologised for it every year since, to everyone, including the cake.']],
  pete: [['s1:2','Pete delivers to every town in the league, so he hears everything. He has never once been on time. He has never once been wrong about gossip.']],
  dale: [['s1:3','Sheriff Dale arrested the goose twenty years ago. It escaped from the back seat. Biscuit has been trained ever since to "never let a bird go".']],
  twins: [['s1:4','The Twirl twins finish each other\'s sentences, and one of them once finished a stranger\'s. They have a theory about the goose. It is the same theory, said in two halves.']],
  timmy: [['s1:4','Timmy is nine and runs a lemonade empire with a board of directors (his stuffed animals). He invested in Terry\'s board as a "high-risk, high-reward conspiracy portfolio".']],
  wanda: [['s1:5','Wanda has stopped traffic at the same crosswalk for thirty years. The night of the Incident she held up her STOP sign and the goose ignored it. She has never forgiven a bird.']],
  doc: [['s1:5','Doc Tock repairs clocks so precisely that sometimes they run ahead. He says he already knows how this season ends. He says the same thing about lunch.'],['s1:7','The clock tower was built the year the Heights last won. Doc swears that when the Golden Gravy Boat comes home, the clock will do something it has never done.']],
  mayor: [['s1:7','The truth: Mayor Boondoggle bet the town\'s football luck against Lord Hoity in a golf game the week before the championship. He lost. He has been shaking hands to make up for it ever since.']],
  tilly: [['s2:0','Tilly has driven every night road in the county. She is the only person who has seen all seven Night League towns, and she will tell you about each one whether or not you asked.']],
  nancy: [['s2:-1','Nurse Nancy has worked the graveyard shift for so long she has forgotten what lunch is. She has never lost a patient. She has put several to sleep on purpose.']],
  boo: [['s2:1','Mortimer Bumbershoot died in 1887 and refused to stop collecting rent. His tenants are mostly other ghosts. They pay in cold spots.']],
  count: [['s2:4','Before the Night League, the Count did the books for Graveyard Shiftington, the firm that never lets anyone clock out. He did. They still owe him eleven years of overtime.']],
};
/* the rival towns' own stories: met (unlocked), beaten, three stars */
const DOSSIER = {
  mudflap:['Mudflap Meadows elected a chicken mayor in 1998 as a joke. Mayor Cluckworth has since won seven elections and balanced the budget.','The Mudhens practise by chasing feed trucks. It works better than it should.','Cluckworth\'s secret: he hates geese more than anyone in the league. "Loud. Rude. Imported."'],
  cheddar:['Port Cheddarton ships cheese to every town in the league, and smells like it for a mile out to sea.','Brie Gouda-Hart can bench-press a wheel of parmesan. She has. Repeatedly. For charity.','The dock keeps every manifest forever. The one from the week of the Goose Incident was "accidentally" left in the brine vat.'],
  tooting:['Lower Upper Tooting is one town with two names because it could not agree on which hill it is on.','Bandleader Oompah\'s marching band has 140 tubas and no other instruments. Defenses cannot hear the snap count.','Twenty years ago the band was paid a fortune for one note. Oompah has felt bad about it every halftime since.'],
  sasquatch:['Nobody has ever seen the Sasquatch Falls sideline. Only their very large linemen.','Big Doug is shy, reads a lot and takes blurry photos of everything, including the one photo that matters.','Doug\'s grandmother was the first Sasquatch to play college football. She was also the first to be mistaken for a bear.'],
  pickle:['Pickleburg is a monarchy. The king is a pickle. Nobody has asked how.','King Dill III keeps every royal gift in a jar. Literally. In brine.','The royal treasury runs on a single "thank you for your services" from twenty years ago. The king would rather not discuss which services.'],
  gravy:['Mount Gravy runs on a railway of gravy, uphill, both ways.','Engineer Ladleton has never been late, which is impossible on a gravy railway.','The Gravy Train will haul anything for anyone. Ladleton keeps the waybills. All of them.'],
  soggy:['It has rained on Saint Soggy every day since 1911. They have one umbrella, and it is a historic monument.','Captain Drizzle does the town\'s books on paper, outdoors, in the rain. The ink runs. The numbers do not lie.','The ledger shows "rain delay fees" paid by Hoity-Toity Hills to half the league, the year of the Goose Incident.'],
  hoity:['Hoity-Toity Hills has a butler for every position. Even kicker. The butlers are better than the players.','Lord Percival Hoity owns the Golden Gravy Boat and has never once let anyone else touch it.','The Hoity family motto is "Win By Any Means, Then Have Tea". It is embroidered on the butler\'s gloves.'],
  snooze:['Snooze Junction has not been awake since the railway left. The Sleepwalkers play every game asleep.','Sleepy Sue is the league\'s best tackler and has no memory of any game she has played.','They are not lazy. They are on the night shift. In their dreams.'],
  nocturne:['Port Nocturne only opens after midnight, and only for people with forklift licences.','Forklift Frank has never dropped a pallet, a pass or a grudge.','Their linemen are certified to lift 2,000 kg. They hold a block like it is a mortgage.'],
  hooten:['Hootenholler is a university town run entirely by owls.','Professor Hoots teaches "Advanced Who" and reads your play from 80 yards.','Every owl has written a dissertation on your offense. One in three of them is right.'],
  moonpie:['Moonpie Mesa is a snack cake that landed in the desert and declared itself a town.','Lunar Larry is an astronaut, a cake and a very good quarterback, in that order.','Their passes hang in the air because the whole town is in a slightly lower gravity, like a soufflé.'],
  shifting:['Graveyard Shiftington: clock in at midnight, clock out never.','Foreman Grimsby has worked 61,000 hours of overtime. In the fourth quarter he is just getting started.','The Count used to do their books. They still owe him eleven years of overtime and a pension.'],
  coffin:['Cape Coffinaveral launches a rocket every midnight. Nobody knows where they land. Mostly on visitors.','Rocket Ghoul Rita has the longest arm in the league. She has thrown a football into orbit. It came back.','Their playbook is one page long and says "UP".'],
  noon:['In Eternal Noon it is always lunchtime and the sun never sets. Naps are illegal.','Mayor Sunny Dayz wants every Night League game banned, forever, by noon.','Her secret: she has never seen the stars. She would like to. She will not admit it.'],
};

/* ---------- Season 1, staged ---------- */
const rvBg = id => { const r = RIVAL_BY_ID[id]; return ['bg', 'rival', { col:r.col, name:r.name.toUpperCase() }]; };
const S1_SCENES = {
  intro:[
    ['fx','sepia'], ['bg','flashback'], ['title','TWENTY YEARS AGO','The championship. The last play.'],
    ['narr','Heights 21, Snobs 24. One second on the clock. One yard to go. The Heights quarterback, a skinny kid named Terrence Pickles, takes the snap...'],
    ['in','terry','ML',{ expr:'neutral', pose:'hold' }], ['sfx','whistle'], ['wait',.5],
    ['in','cap_goose','R',{ sil:true, from:'right' }], ['fx','shake'], ['sfx','boo'],
    ['narr','...and a GOOSE walks onto the field and takes the ball right out of his hands.'],
    ['say','terry','WHAT.',{ expr:'shock' }], ['out','cap_goose',{ to:'right' }],
    ['narr','The goose was never seen again. Neither was the Heights\' luck. The town has not won a game since.'],
    ['fx','color'], ['bg','square'], ['out','terry'], ['title','TODAY','Hail Mary Heights'],
    ['in','biff','L',{ expr:'grin', pose:'cheer' }], ['say','biff','Coach! The league is back, the goose has been apologised to, and I have done ELEVEN push-ups. Let us GO.'],
    ['in','terry','R',{ expr:'shout' }], ['say','terry','Apologised to?! Coach. Coach. That goose was a PLANT.',{ pose:'point' }],
    ['say','biff','Terry, it was a bird.',{ expr:'worried' }], ['say','terry','Exactly what they WANT you to think.',{ expr:'smug' }],
    ['in','doc','C',{ from:'drop', expr:'neutral' }], ['say','doc','As I was telling you... tomorrow: beat all eight towns and the truth comes out. Also the Golden Gravy Boat.'],
    ['title','THE HEIGHTS COMEBACK','Season 1 · beat a town, unlock a chapter'],
  ],
  0:[ rvBg('mudflap'), ['in','biff','L',{ expr:'happy' }], ['in','cap_mudflap','R',{ expr:'neutral' }],
    ['say','cap_mudflap','Bawk. Pardon me. Good game. I am Mayor Cluckworth, of a town that is ninety percent chickens.'],
    ['say','biff','And the other ten percent?'], ['say','cap_mudflap','Also chickens. Running for office.',{ expr:'smug' }],
    ['in','terry','ML',{ from:'drop', expr:'shout' }], ['say','terry','Mayor. Twenty years ago. A goose. Was it one of YOURS?',{ pose:'point' }],
    ['say','cap_mudflap','A GOOSE? In MUDFLAP? Sir, this is a chicken town. Geese are... imported.',{ expr:'shock' }], ['fx','shake'],
    ['say','terry','Imported. From WHERE.',{ expr:'shout' }], ['bg','radio'], ['out','cap_mudflap'], ['out','biff'], ['board',0],
    ['say','terry','Clue number one. Twenty years, and finally: clue number one.',{ expr:'happy' }],
    ['narr','Heights 1, Mudhens 0. The chickens took it well. Terry did not sleep.'] ],
  1:[ rvBg('cheddar'), ['in','gerald','L',{ expr:'worried' }], ['in','cap_cheddar','R',{ expr:'smug' }],
    ['say','gerald','I am so sorry we beat you. Your whole town smells wonderful. Scone?'], ['say','cap_cheddar','Keep your scone, baker. Brie Gouda-Hart takes losses like a wheel of parmesan: hard.'],
    ['in','dottie','C',{ expr:'smug' }], ['say','dottie','Take a butterscotch, dear. I kicked a 51-yarder here in 1962. Into the wind. In a cardigan.'],
    ['say','cap_cheddar','...You\'re the BUTTERSCOTCH BOOT?',{ expr:'shock' }], ['hop','dottie'],
    ['say','cap_cheddar','My nana had your poster. Fine. Ask your question. The weird one in the foil hat has been staring at our manifests.'],
    ['in','terry','FR',{ expr:'shout' }], ['say','terry','Week of the championship. Live goose. Delivered to... "H.T.H."! The rest is a CHEESE STAIN!'],
    ['bg','radio'], ['out','cap_cheddar'], ['out','gerald'], ['out','dottie'], ['board',1],
    ['narr','The Curds were sharp. The Heights were sharper. And now there were initials.'] ],
  2:[ rvBg('tooting'), ['fx','shake'], ['sfx','boo'], ['in','cap_tooting','R',{ expr:'grin' }], ['say','cap_tooting','OOMPAH! A fine game! Shall the band play you a victory song?'],
    ['in','pete','L',{ expr:'grin' }], ['say','pete','Hot delivery! Pizza for the tuba section! Thirty minutes or it\'s free! (It\'s free.)'],
    ['in','terry','ML',{ expr:'smug' }], ['say','terry','One question, Bandleader. Twenty years ago. 0:01 on the clock. What note did your band play?'],
    ['say','cap_tooting','...',{ expr:'worried' }], ['say','cap_tooting','We were paid to play one note. Just one. I thought it was an avant-garde commission. It went...',{ expr:'sad' }],
    ['fx','flash'], ['sfx','stop'], ['stinger','HONK.','a goose call'], ['bg','radio'], ['out','cap_tooting'], ['out','pete'], ['board',2],
    ['say','terry','They CALLED the goose onto the field. With a TUBA.',{ expr:'shout' }],
    ['fx','dark'], ['title','MEANWHILE...','in Lower Upper Tooting'], ['out','terry'], ['fx','light'], rvBg('tooting'), ['in','cap_tooting','C',{ expr:'angry' }],
    ['say','cap_tooting','They are asking questions. Band! Load the toilet paper. We march on Hail Mary Heights TONIGHT.'], ['event','raid','tooting'],
    ['narr','Back home, something is coming down Main Street. It has 140 tubas.'] ],
  3:[ rvBg('sasquatch'), ['in','dale','L',{ expr:'neutral' }], ['in','cap_sasquatch','R',{ expr:'worried', big:true }],
    ['say','dale','Freeze! ...Good game, big fella. Biscuit says you play clean.'], ['say','cap_sasquatch','Thank you. I am Doug. I take a lot of photos. Mostly blurry. Of... everything.'],
    ['in','gus','ML',{ expr:'sleepy' }], ['say','cap_sasquatch','Wait. Gus Mulligan? "THE MOP" Mulligan? Greatest safety in Heights history!',{ expr:'shock' }],
    ['say','gus','Was. Twenty years ago I slipped on one feather, on the goose\'s way out. Knee went. Been mopping that field ever since.',{ expr:'sad' }],
    ['say','cap_sasquatch','I was there. I took a photo of the mud that night. Look.',{ expr:'neutral' }],
    ['bg','radio'], ['out','cap_sasquatch'], ['out','dale'], ['board',3], ['say','gus','Butler shoes. Somebody walked that goose in.',{ expr:'angry' }],
    ['narr','The Squatches vanished into the pines after the whistle. Gus stood on the 1-yard line for a long time.'] ],
  4:[ rvBg('pickle'), ['in','cap_pickle','R',{ expr:'smug' }], ['say','cap_pickle','We are not amused. We are KING DILL THE THIRD. We are also slightly amused.'],
    ['in','twins','L',{ expr:'grin' }], ['say','twins','OMG. / A pickle. / Who is a king. / Like, TOTALLY a king.'],
    ['in','timmy','ML',{ expr:'smug' }], ['say','timmy','Your Majesty, let\'s circle back. That jar on your throne: who gifted it, and for what deliverables?'],
    ['say','cap_pickle','A thank-you. Twenty years ago. For "lending our marching band\'s lunch break". Sealed with their crest.',{ expr:'worried' }],
    ['bg','radio'], ['out','cap_pickle'], ['out','twins'], ['board',4], ['say','timmy','A gold H. Synergy.',{ expr:'smug' }],
    ['narr','Pickleburg fell in a pickle of its own making. The H\'s were starting to add up.'] ],
  5:[ rvBg('gravy'), ['in','cap_gravy','R',{ expr:'grin' }], ['say','cap_gravy','All aboooard! Gravy Train never loses... rarely loses... lost today. Good game!'],
    ['in','wanda','L',{ expr:'smug' }], ['say','wanda','Not on MY watch. Engineer, your waybills. Twenty years ago. Up the hill.'],
    ['say','cap_gravy','One crate. To Hoity-Toity Hills. Signed for by "the butler". Stamped: FRAGILE: HONKS.',{ expr:'worried' }],
    ['in','doc','ML',{ expr:'neutral' }], ['say','doc','As I was telling you... tomorrow. I have seen how this ends. It ends with a parade. And a goose.'],
    ['bg','radio'], ['out','cap_gravy'], ['out','wanda'], ['board',5], ['out','doc'],
    ['fx','dark'], ['title','MEANWHILE...','a cloud follows the team bus home'], ['fx','light'], rvBg('soggy'), ['fx','rain'], ['in','cap_soggy','C',{ expr:'smug' }],
    ['say','cap_soggy','Saint Soggy sends its regards, Heights. Hope your roofs are good.'], ['fx','lightning'], ['event','storm'],
    ['narr','That night a thunderstorm parks itself over Hail Mary Heights.'] ],
  6:[ rvBg('soggy'), ['fx','rain'], ['in','gus','L',{ expr:'sleepy' }], ['in','cap_soggy','R',{ expr:'sad' }],
    ['say','gus','I have never mopped so much in my life. And I have mopped a lot.'], ['say','cap_soggy','It\'s been raining since 1911, mate. You get used to it. You don\'t.'],
    ['in','gerald','ML',{ expr:'worried' }], ['say','gerald','I am so sorry about the weather. I did not do it. Is that... a ledger?'],
    ['say','cap_soggy','Town books. Kept outdoors. The ink runs, but the numbers don\'t lie. Hoity-Toity paid half the league, that year.',{ expr:'neutral' }],
    ['fx','clear'], ['bg','radio'], ['out','cap_soggy'], ['out','gerald'], ['out','gus'], ['board',6], ['in','terry','C',{ expr:'shock' }],
    ['say','terry','Every string. Every single string. It all goes up the hill.'], ['cam',{ z:1.35, y:6, t:1.4 }], ['stinger','HOITY-TOITY HILLS','every string leads there'],
    ['narr','The Soggy Bottoms were soggy. The Heights were wetter. And now they knew where to go.'] ],
  7:[ ['bg','mansion'], ['in','cap_hoity','R',{ expr:'smug' }], ['say','cap_hoity','Well played, peasants. You may touch the Golden Gravy Boat. With gloves. Briefly.'],
    ['in','mayor','L',{ expr:'grin' }], ['say','mayor','Percy! Old friend! I\'d like to thank... me. And the team. Mostly me.'],
    ['in','terry','ML',{ expr:'shout' }], ['say','terry','Enough. Lord Hoity: the goose. The tuba. The crate. The crest. The ledger. WHERE. IS. THE. BUTLER.',{ pose:'point' }],
    ['say','cap_hoity','My butler? She is merely bringing the tea.',{ expr:'smug' }],
    ['reveal','cap_goose','MR','LADY HONKSWORTH'], ['fx','shake'], ['say','cap_goose','HONK. ...I mean: tea is served. Also, here is your football back. Twenty years late.',{ expr:'smug' }],
    ['stinger','I KNEW IT!!!','— Terrence "Tin" Pickles'], ['hop','terry'], ['expr','terry','happy'],
    ['say','mayor','Terry, I... have something to confess. I bet the town\'s luck on a golf game with Percy. The week before. I lost.',{ expr:'sad' }],
    ['say','terry','Mayor. Sir. I KNEW... no. I did not know that one. Wow.',{ expr:'shock' }], ['bg','radio'], ['out','cap_hoity'], ['out','cap_goose'], ['out','mayor'], ['board',7],
    ['fx','confetti'], ['bg','festival'], ['title','THE GOLDEN GRAVY BOAT','comes home'], ['in','biff','L',{ expr:'grin', pose:'cheer' }], ['in','gus','ML',{ expr:'happy' }], ['in','dottie','MR',{ expr:'happy', pose:'cheer' }], ['in','terry','R',{ expr:'grin', pose:'cheer' }],
    ['narr','The Gilded Snobs were gilded no more. The Heights throw a very loud, very sticky parade. Gus mops the parade route. He is smiling.'], ['event','festival'],
    ['fx','clear'], ['fx','dark'], ['title','LATER THAT NIGHT...',''], ['fx','light'], ['bg','night'], ['out','biff'], ['out','gus'], ['out','dottie'], ['out','terry'], ['in','doc','C',{ expr:'shock' }],
    ['say','doc','As I was telling you... tomorrow. The clock. It is about to strike twenty-five.'], ['sfx','stinger',3], ['title','TO BE CONTINUED','Season 2: The Night Shift'] ],
};
/* ---------- Season 2 (night): a hand-staged prologue and finale, the chapters staged from their script with each town's captain ---------- */
const S2_CAP_LINE = ['Mmmf. Five more minutes. ...Wait, we lost?','Pallet\'s down. Respect. Now get off my dock.','Who? WHO beat us? Oh. You. Noted. Peer-reviewed.','You have defeated the cake. The cake will remember.','You clocked out on us. Nobody clocks out on us.','You landed on us for once. Fair.'];
function stageLines(lines, cap){
  const out = [], seen = []; const slots = ['L','R','ML','MR'];
  for(const [who, text] of lines){
    if(who === 'narr'){ out.push(['narr', text]); continue; }
    if(!seen.includes(who)){ if(seen.length >= 3){ out.push(['out', seen.shift()]); } seen.push(who); out.push(['in', who, slots[(seen.length - 1 + (cap ? 1 : 0)) % 4], {}]); }
    out.push(['say', who, text, { expr:/!|HONK|CLEAR|WOO/i.test(text) ? 'shout' : /sorry|afraid|owe/i.test(text) ? 'worried' : undefined }]);
  }
  return out;
}
function s2Scene(i){
  const st = SEASON.s2.story;
  if(i < 0) return [['bg','night'], ['title','THE NIGHT SHIFT','Season 2'], ['fx','stars'], ['narr', st.intro[0][1]], ['bg','clocktower'], ['in','doc','L',{ expr:'shock' }], ['say','doc', st.intro[1][1]],
    ['fx','dark'], ['reveal','count','R','COUNT VALDEMAR VON TALLY'], ['say','count', st.intro[2][1], { expr:'smug' }], ['in','nancy','ML',{ expr:'sleepy' }], ['say','nancy', st.intro[3][1]], ['out','doc'],
    ['in','tilly','FL',{ expr:'grin' }], ['say','tilly', st.intro[4][1]], ['in','boo','MR',{ expr:'happy', from:'drop' }], ['say','boo', st.intro[5][1]], ['title','THE NIGHT LEAGUE','seven towns that only play after dark']];
  const ch = st.chapters[i], rv = SEASON.s2.rivals[ch.rv], cap = rv.capId;
  if(i === st.chapters.length - 1) return [['bg','noon'], ['fx','flash'], ['title','ETERNAL NOON','the finale'], ['reveal', cap, 'R', CAPTAINS[cap]], ['say', cap, 'Night games. NAPS. The moon. All of it is BANNED. Effective... noon. Which is always.', { expr:'angry' }], ...stageLines(ch.lines.slice(1)), ['say', cap, 'Fine. FINE. ...What do the stars look like? Asking for a friend.', { expr:'sad' }], ['bg','night'], ['fx','stars'], ['narr','For the first time in its history, the sun sets on Eternal Noon. Sunny Dayz stays up to watch the stars come out.'], ['title','THE NIGHT SHIFT','complete']];
  return [['bg','rival',{ col:rv.col, name:rv.name.toUpperCase(), night:true }], ['in', cap, 'R', { expr:'sad' }], ['say', cap, S2_CAP_LINE[i] || 'Good game.'], ...stageLines(ch.lines, true)];
}
/* the chapter's script (falls back to staging the old line list, so a data-only season still gets a scene) */
function sceneFor(sid, i){
  if(sid === 's1') return i < 0 ? S1_SCENES.intro : S1_SCENES[i];
  if(sid === 's2') return s2Scene(i);
  const st = SEASON[sid].story, lines = i < 0 ? st.intro : st.chapters[i].lines; const rv = i >= 0 ? SEASON[sid].rivals[st.chapters[i].rv] : null;
  return [rv ? ['bg','rival',{ col:rv.col, name:rv.name.toUpperCase() }] : ['bg','square'], ['title', i < 0 ? 'PROLOGUE' : 'CHAPTER ' + (i + 1), i < 0 ? st.title : st.chapters[i].t], ...stageLines(lines)];
}
const loreKey = (sid, i) => sid + ':' + i;
function loreUnlocked(key){ const [sid, i] = key.split(':'); const st = Save.s && Save.s.story && Save.s.story[sid]; if(!st) return false; return +i < 0 ? !!st.intro : !!st.read[+i]; }
const cluesFound = () => { const st = Save.s && Save.s.story && Save.s.story.s1; return st ? CLUES.filter((c, i) => st.read[i]).length : 0; };
