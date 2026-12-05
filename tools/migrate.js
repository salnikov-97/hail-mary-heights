/* Save migration test: build a real v1 save with the ORIGINAL release build, load it in the new build, and check nothing is lost or broken. */
const { chromium, CHROME } = require('./lib');
const path = require('path');
const OLD = process.env.OLD_HTML || '/private/tmp/claude-501/s/497363299296/scratchpad/old_build.html', NEW = path.join(__dirname, '../dist/index.html');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if(!c) fails++; };
(async () => {
  const b = await chromium.launch({ executablePath:CHROME, headless:true });
  async function mk(url, init){ const ctx = await b.newContext({ viewport:{ width:390, height:844 }, isMobile:true, hasTouch:true }); if(init) await ctx.addInitScript(init); const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if(m.type() === 'error') errs.push(m.text()); }); await page.goto('file://' + url + '?skiptitle=1'); await page.waitForTimeout(500); return { ctx, page, errs }; }
  /* 1. make a lived-in v1 save */
  const o = await mk(OLD);
  const saveJson = await o.page.evaluate(async () => {
    const { Save } = HMH, S = HMH.S(); S.tut = 9; S.tutForce = null; Save.cheat('res'); Save.cheat('nug'); Save.cheat('packs');
    for(let i = 0; i < 12; i++) Save.openPack(i % 3 === 0 ? 'prime' : 'game');
    for(const id of Object.keys(S.chars)){ for(let k = 0; k < 30; k++) Save.levelUp(id); }
    const ids = Object.keys(S.chars); Save.startJob('rank', ids[0]); Save.startJob('rank', ids[1]);
    S.stats.games = 37; S.stats.wins = 25; S.league.mudflap = { stars:3, wins:5, best:30 }; S.league.cheddar = { stars:2, wins:2, best:21 };
    Save.buySkin(ids[0], 'neon'); Save.mockBuy({ id:'starter', nug:250 }); Save.mockBuy({ id:'s2', nug:0, cp:true });
    S.chars[ids[0]].awk = true; S.chars[ids[0]].sig = 2; S.chars[ids[1]].rank = 4;
    Save.save(); await new Promise(r => setTimeout(r, 500)); return localStorage.getItem('hmh_save_v1');
  });
  await o.ctx.close();
  const old = JSON.parse(saveJson); console.log('v1 save: version', old.v, 'chars', Object.keys(old.chars).length, 'games', old.stats.games, 'jobs', old.jobs.length, 'plots', old.plots.length);
  /* 2. load it in the new build */
  const n = await mk(NEW, `localStorage.setItem('hmh_save_v1', ${JSON.stringify(saveJson)});`);
  const r = await n.page.evaluate(() => { const S = HMH.S(), { Save } = HMH; const rv = {}; rv.v = S.v; rv.ver = S.ver; rv.prac = S.prac; rv.owned = S.seasons.owned; rv.plots = S.plots.length; rv.chars = Object.keys(S.chars).length; rv.vd = Object.fromEntries(Object.keys(S.chars).map(i => [i, Save.vd(i)])); rv.inv = S.packs.inv; rv.res = S.res; rv.jobs = S.jobs.length; rv.keys = Object.keys(S); rv.theme = S.theme; rv.cs = Object.fromEntries(Object.entries(S.chars).map(([k, c]) => [k, [c.lvl, c.rank, c.awk, c.sig, c.copies, c.skins.length, c.vd0 !== undefined]])); return rv; });
  ok(r.v === 3, 'save version bumped to 3 (was ' + old.v + ')');
  ok(r.chars === Object.keys(old.chars).length, 'all ' + r.chars + ' characters survived');
  ok(Object.entries(old.chars).every(([k, c]) => { const q = r.cs[k]; return q[0] === c.lvl && q[1] === c.rank && q[2] === c.awk && q[3] === c.sig && q[4] === c.copies && q[5] === c.skins.length && q[6]; }), 'level / rank / awaken / signature / copies / skins unchanged');
  ok(r.jobs === old.jobs.length, 'running crew jobs kept (' + r.jobs + ')');
  ok(Math.abs(r.res.bucks - old.res.bucks) < 5000 && r.res.nuggets >= old.res.nuggets, 'resources kept (bucks ' + Math.floor(r.res.bucks) + ', nuggets ' + r.res.nuggets + ')');
  ok(r.prac.total === Math.min(30, Math.floor(old.stats.games/4)), 'practice days credited from games played: ' + r.prac.total);
  ok(r.owned.s1 && r.owned.s2, 'the demo Season 2 "reservation" became ownership');
  ok(r.inv.prem_s2 === 1, 'reservation holders got their Premiere Pack');
  ok(r.plots === 16, 'plots grew to ' + r.plots + ' with the Night Shift annex');
  ok(n.errs.length === 0, 'no console errors on load (' + n.errs.length + ')');
  /* 3. every screen renders and the game still plays */
  const r2 = await n.page.evaluate(async () => {
    const out = {}; const S = HMH.S(); S.tut = 9;
    for(const sc of ['town', 'team', 'packs', 'play', 'store']) { HMH.UI.go(sc); } HMH.UI3.setTab('s2'); HMH.UI3.setTab('ev'); HMH.UI3.setTab('s1');
    for(const id of Object.keys(S.chars)){ HMH.UI.openChar(id); HMH.UI.closeAll(); }
    HMH.UI3.openSeasonPage('s2'); HMH.UI.closeAll(); HMH.UI3.openCalendar(); HMH.UI.closeAll();
    S.jobs.length = 0; S.stadium.lvl = 5; const id4 = Object.keys(S.chars).find(i => S.chars[i].rank === 4); S.chars[id4].lvl = 40; HMH.Save.add('bucks', 400000); S.gear = S.gear.map(g => g + 40); out.rank4 = HMH.Save.startJob('rank', id4);
    const win = await new Promise(res => HMH.FB.start(0, o => res(o.win), { bot:true, speed:60 })); out.win = typeof win;
    out.prac = S.prac.total; return out;
  });
  ok(n.errs.length === 0, 'all screens, season page, calendar, char sheets render clean (' + n.errs.length + ' errors)');
  ok(r2.win === 'boolean' && r2.prac >= r.prac.total, 'a bot match runs to completion on the migrated save and stamps a Practice Day');
  ok(r2.rank4 === 'mastery', 'a migrated Rank-4 character (' + Math.max(...Object.values(r.vd)) + ' Veteran Days) is held at the 46-day gate for Rank 5, but keeps the ranks it already has: ' + r2.rank4);
  /* 4. idempotent: save, reload, compare */
  await n.page.evaluate(async () => { HMH.Save.save(); await new Promise(r => setTimeout(r, 500)); });
  const j2 = await n.page.evaluate(() => localStorage.getItem('hmh_save_v1')); await n.ctx.close();
  const m2 = await mk(NEW, `localStorage.setItem('hmh_save_v1', ${JSON.stringify(j2)});`);
  const same = await m2.page.evaluate(() => { const S = HMH.S(); return [S.v, Object.keys(S.chars).length, S.plots.length, S.prac.total, JSON.stringify(S.seasons)].join('|'); });
  const d2 = JSON.parse(j2); ok(same === [d2.v, Object.keys(d2.chars).length, d2.plots.length, d2.prac.total, JSON.stringify(d2.seasons)].join('|') && m2.errs.length === 0, 'reloading the migrated save is stable (idempotent)');
  /* 5. a fresh install and an empty/corrupt save */
  const f = await mk(NEW, `localStorage.setItem('hmh_save_v1', '{not json');`); ok(await f.page.evaluate(() => HMH.S().v === 3 && Object.keys(HMH.S().chars).length === 4), 'a corrupt save falls back to a clean new game');
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL MIGRATION CHECKS PASSED'); process.exit(fails ? 1 : 0);
})();
