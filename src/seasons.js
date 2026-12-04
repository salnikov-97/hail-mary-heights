/* ===== HAIL MARY HEIGHTS — SEASONS: every season is just a data object =====
   A season is: a cast (characters), a rival-town ladder, a story told in chapters, a theme (town/stadium/field reskin),
   a price, and a store page (derived from the data below). Season 1 is free; every later season is a paid content pack.
   To ship Season N+1 you add ONE object to SEASONS (and its cast through registerChars). No engine or UI code changes. */
'use strict';

/* ---------- stories: chapter i unlocks when rival i is beaten. [speaker, line]; speaker = a character id or 'narr' ---------- */
const S1_STORY = {
  title:'The Heights Comeback', intro:[['narr','Hail Mary Heights has not won a football game since the Great Goose Incident.'],['biff','Coach! The league is back, the goose has been apologised to, and I have done ELEVEN push-ups. Let us go.']],
  chapters:[
    { t:'The Chicken Problem', rv:0, nug:5, lines:[['biff','Mudflap Meadows has more chickens than people.'],['dale','Biscuit says the chickens ARE the people.'],['gus','Somebody still has to mop the coop.'],['narr','Heights 1, Mudhens 0. The chickens took it well.']] },
    { t:'Gouda Luck', rv:1, nug:5, lines:[['gerald','Oh dear, Port Cheddarton smells wonderful. I am so sorry for tackling them.'],['dottie','Take a butterscotch, dear. Then take the cheese.'],['narr','The Curds are sharp but the Heights are sharper.']] },
    { t:'The Marching Band Problem', rv:2, nug:5, lines:[['terry','Lower Upper Tooting is a front. Nobody plays a tuba that loud for FUN.'],['pete','Hot delivery! Pizza for the tuba section!'],['narr','A tuba was recovered. The conspiracy deepens.']] },
    { t:'Nobody Has Seen Them', rv:3, nug:6, lines:[['dale','Sasquatch Falls. Nobody has ever seen their sideline.'],['biff','I can see their linemen. They are very large linemen.'],['narr','The Squatches vanished into the pines after the whistle.']] },
    { t:'In a Pickle', rv:4, nug:6, lines:[['twins','OMG. / PICKLES. / Like, a whole town of them.'],['timmy','Let us circle back on the brine strategy. Synergy.'],['narr','Pickleburg fell in a pickle of its own making.']] },
    { t:'Thick as Gravy', rv:5, nug:7, lines:[['wanda','Not on MY watch, Mount Gravy. Look both ways before you tackle.'],['doc','As I was telling you... tomorrow. Gravy takes time.'],['narr','The Gravy Train was stopped at a very large crosswalk.']] },
    { t:'It Is Always Raining', rv:6, nug:7, lines:[['gus','Saint Soggy. I have never mopped so much in my life.'],['gerald','I am so sorry about the weather, I did not do it.'],['narr','The Soggy Bottoms were soggy. The Heights were wetter.']] },
    { t:'Hoity-Toity and the Golden Gravy Boat', rv:7, nug:10, lines:[['mayor','Hoity-Toity Hills has a butler for every position. Even kicker. I have a speech for every occasion.'],['biff','Mayor, you cannot tackle with a speech.'],['mayor','Watch me. I have a decree.'],['narr','The Gilded Snobs were gilded no more. The Golden Gravy Boat belongs to the Heights, and the town throws a very loud, very sticky parade.']] },
  ],
};

/* ---------- the season registry ----------
   SEASONS starts with Season 1; every file in src/seasons/ pushes one more season and calls buildSeasonIndex(). */
const SEASONS = [
  { id:'s1', num:1, n:'Heights League', sub:'Season 1', free:true, released:true, usd:0, accent:'#4aa8ff', icon:'⭐',
    tagline:'Build the town. Build the team. Win the Golden Gravy Boat.',
    cast:CHARS.filter(c => c.season === 's1').map(c => c.id), rivals:RIVALS, story:S1_STORY,
    theme:{ id:'day', n:'Heights Day', field:{ g1:'#3fa84f', g2:'#46b358', ez:'#1f5fbf', lines:'#ffffff', dark:0 } },
    perks:[] },
];
let SEASON = {}, ALL_RIVALS = [], RIVAL_BY_ID = {};
const rivalsOf = sid => (SEASON[sid] ? SEASON[sid].rivals : []);
const seasonOfChar = cid => SEASON[CH[cid].season];
function buildSeasonIndex(){
  SEASONS.sort((a, b) => a.num - b.num);
  SEASONS.forEach(s => { s.cast = s.cast || []; s.rivals = s.rivals || []; s.rivals.forEach((r, i) => { r.season = s.id; r.idx = i; if(r.tier === undefined) r.tier = i; });
    /* a season's own Premiere Pack: a guaranteed pull from that season's cast alone */
    if(s.welcome && s.welcome.pack) PACKS[s.welcome.pack] = { id:s.welcome.pack, n:s.n + ' Premiere', cost:null, odds:s.welcome.odds || [0,45,35,20,0], pity:null, min:1, season:s.id, c:s.accent, blurb:'Straight from the vault: a guaranteed ' + s.n + ' character. Yours free with the season.' }; });
  SEASON = Object.fromEntries(SEASONS.map(s => [s.id, s]));
  ALL_RIVALS = SEASONS.flatMap(s => s.rivals); RIVAL_BY_ID = Object.fromEntries(ALL_RIVALS.map(r => [r.id, r]));
}
buildSeasonIndex();
