/* PROOF FIXTURE (not shipped): "Season 3 is just data". This one file, dropped into the build with --extra=, adds a whole playable season:
   2 characters, 3 rival towns, a 3-chapter story, a beach field theme, art, a store page and a price. No engine or UI file is touched. */
SEASONS.splice(SEASONS.findIndex(s => s.id === 's3'), 1);
const S3_CAST = [
  { id:'bob', name:'Beach Bob Bronson', short:'Bob', title:'The Lifeguard QB', pos:'QB', rar:1, season:'s3', bld:{ name:"Bob's Lifeguard Tower", res:'bucks', label:'Lifeguard Tower' }, stats:{ spd:50, skl:60, pwr:54 },
    quote:'Everybody out of the pool. This is a drill.', lines:['Whistle first, questions later.','Sunscreen is a lifestyle.'],
    ab:{ name:'Whistle Blast', kind:'passive', icon:'horn', desc:'Demo ability ({sig}).' }, aw:{ name:'Riptide', desc:'Demo awakening.' }, sig:{ label:'Demo', vals:[1,2,3,4,5,6] } },
  { id:'greta', name:'Greta the Grill Master', short:'Greta', title:'The Tailgate Queen', pos:'DL', rar:0, season:'s3', bld:{ name:"Greta's Tailgate Grill", res:'snacks', label:'Tailgate Grill' }, stats:{ spd:44, skl:46, pwr:62 },
    quote:'Medium rare. Like your chances.', lines:['Burgers up!','Mind the grill.'],
    ab:{ name:'Flare-Up', kind:'passive', icon:'candy', desc:'Demo ability ({sig}).' }, aw:{ name:'Smoke Signal', desc:'Demo awakening.' }, sig:{ label:'Demo', vals:[1,2,3,4,5,6] } },
];
registerChars(S3_CAST);
SEASONS.push({ id:'s3', num:3, n:'The Long Weekend', sub:'Season 3', free:false, released:true, usd:6.99, accent:'#ff9a3c', icon:'🏖️', tagline:'Three-day weekends. One endless tailgate.',
  cast:S3_CAST.map(c => c.id), annexPlots:2, welcome:{ pack:'prem_s3', nug:50 },
  rivals:[ { id:'sandbar', name:'Sandbar City', team:'Dunes', rating:70, col:['#e0c47a','#2a7ab0'], pass:.5, blitz:.1, blurb:'All sand, no hurry.', tier:4, nugMul:.6 },
           { id:'cabana', name:'Cabana Bay', team:'Umbrellas', rating:80, col:['#ff7a5a','#fff'], pass:.6, blitz:.2, blurb:'Drinks with tiny umbrellas.', tier:6, nugMul:.6 },
           { id:'tailgate', name:'Tailgate Town', team:'Grillers', rating:92, col:['#8a3a1a','#ffd23a'], pass:.4, blitz:.35, blurb:'The party never ends.', tier:8, nugMul:.6 } ],
  story:{ title:'The Long Weekend', intro:[['narr','Friday afternoon. Nobody is leaving the beach.'],['bob','Whistle first, questions later.']],
    chapters:[ { t:'Sand in Everything', rv:0, nug:8, lines:[['bob','Sandbar City.'],['greta','I brought burgers.']] }, { t:'Tiny Umbrellas', rv:1, nug:8, lines:[['greta','Cabana Bay.']] }, { t:'The Party Never Ends', rv:2, nug:12, lines:[['bob','Tailgate Town. Last game.']] } ] },
  theme:{ id:'beach', n:'Beach Day', field:{ g1:'#e0c47a', g2:'#e8cf88', ez:'#1fa8d0', lines:'#ffffff', dark:0 } },
  perks:['2 demo characters','3 rival towns','A 4-part story','A beach field'],
  art: ({ person, house, ell, rct, pth, circ, ln, hl }) => ({
    chars:{ bob:() => person({ skin:'#d9a070', shirt:'#e8402a', pants:'#2a9ad8', eyes:{ type:'normal' }, brow:'up', mouth:'grin', hat: pth('M56,66 Q100,30 144,66Z','#fff',5) }), greta:() => person({ skin:'#c98a5e', bw:44, shirt:'#7a3a1a', pants:'#444', eyes:{ type:'normal' }, brow:'angry', mouth:'smile', hat: pth('M58,64 Q100,34 142,64Z','#d6232a',5) }) },
    blds:{ bob:() => house({ w:100, h:70, wall:'#fff3d0', roof:'#e8402a', roofType:'flat' }), greta:() => house({ w:110, h:70, wall:'#8a3a1a', roof:'#444', roofType:'flat' }) }, head:{} }) });
buildSeasonIndex();
