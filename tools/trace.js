const { launch } = require('./lib');
(async () => {
  const t = await launch({});
  await t.ev(() => { HMH.S().tut = 9; document.querySelectorAll('.dialog').forEach(d => d.remove()); });
  const r = await t.ev(() => new Promise(res => HMH.FB.start(2, o => res(HMH.FB.G.stats.log), { bot:true, speed:8 })));
  let last = null, line = [];
  for (const x of r) { if (x.off !== last) { if (line.length) console.log((last ? 'OPP: ' : 'ME:  ') + line.join(' | ')); line = []; last = x.off; } line.push(`${x.down}&${x.toGo}@${x.los} ${x.kind[0]}:${x.type}${x.gain >= 0 ? '+' : ''}${x.gain}`); }
  console.log((last ? 'OPP: ' : 'ME:  ') + line.join(' | '));
  await t.close();
})();
