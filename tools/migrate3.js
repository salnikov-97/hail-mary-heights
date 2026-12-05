/* v2 -> v3 save migration: a lived-in save made by the REAL v2 build (git 616b98a) loads in v3 with nothing lost,
   gets a valid town layout (every building on the grid, no overlaps, not on roads), keeps it across reloads, and plays. */
const { chromium, CHROME } = require('./lib');
const path = require('path'), fs = require('fs'), cp = require('child_process');
const OLD = process.env.OLD_HTML || path.join(require('os').tmpdir(), 'hmh_v2_build.html'), NEW = path.join(__dirname, '../dist/index.html');
if(!process.env.OLD_HTML) fs.writeFileSync(OLD, cp.execSync('git show 616b98a:index.html', { cwd:path.join(__dirname, '..'), maxBuffer:1 << 26 }));
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if(!c) fails++; };
(async () => {
  const b = await chromium.launch({ executablePath:CHROME, headless:true });
  async function mk(url, init){ const ctx = await b.newContext({ viewport:{ width:390, height:844 }, isMobile:true, hasTouch:true }); if(init) await ctx.addInitScript(init); const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if(m.type() === 'error') errs.push(m.text()); }); await page.goto('file://' + url + '?skiptitle=1'); await page.waitForTimeout(700); return { ctx, page, errs }; }
  /* 1. a lived-in v2 save: Season 2 owned, 16 characters, ranks, a running job, story read, event stamps */
  const o = await mk(OLD);
  const saveJson = await o.page.evaluate(async () => {
    const { Save } = HMH, S = HMH.S(); S.tut = 9; S.tutForce = null; Save.cheat('res'); Save.cheat('nug'); Save.ownSeason('s2'); S.stadium.lvl = 4;
    for(const c of HMH.CHARS) if(!S.chars[c.id]) S.chars[c.id] = { lvl:20, rank:2, awk:false, sig:0, copies:1, skin:'default', skins:['default'], last:Date.now() - 3*3600e3, new:false, vd0:0 };
    Save.placeWaiting(); S.chars.terry.lvl = 30; S.chars.terry.rank = 3; S.chars.terry.awk = true; S.chars.terry.sig = 2; S.chars.terry.skins.push('neon'); S.chars.terry.skin = 'neon';
    Save.startJob('rank', 'biff'); S.prac = { total:12, last:'' }; S.stats.games = 60; S.league.mudflap = { stars:3, wins:4, best:28 }; S.league.cheddar = { stars:1, wins:1, best:14 };
    S.story.s1 = { intro:1, read:{ 0:1, 1:1 } }; Save.save(); await new Promise(r => setTimeout(r, 500)); return localStorage.getItem('hmh_save_v1');
  });
  await o.ctx.close(); const old = JSON.parse(saveJson);
  console.log('v2 save: version', old.v, 'chars', Object.keys(old.chars).length, 'placed', old.plots.filter(Boolean).length, 'jobs', old.jobs.length);
  /* 2. load in v3 */
  const n = await mk(NEW, `if(!sessionStorage.getItem('m3')){ sessionStorage.setItem('m3','1'); localStorage.setItem('hmh_save_v1', ${JSON.stringify(saveJson)}); }`);
  const r = await n.page.evaluate(() => { const S = HMH.S(); HMH.UI.go('town'); HMH.UI.renderTown();
    const objs = HMH.Town.objects(), P = S.town.pos, cells = new Map(); let overlap = 0, onRoad = 0, missing = 0;
    for(const o of objs){ const p = P[o.key]; if(!p){ missing++; continue; } for(let x = 0; x < o.w; x++) for(let y = 0; y < o.h; y++){ const k = (p[0] + x) + ',' + (p[1] + y); if(cells.has(k)) overlap++; cells.set(k, o.key); if(HMH.Town.isRoad(p[0] + x, p[1] + y) && o.k !== 'lamp') onRoad++; } }
    return { v:S.v, chars:Object.keys(S.chars).length, placed:S.plots.filter(Boolean).length, terry:S.chars.terry, jobs:S.jobs.length, prac:S.prac.total, owned:S.seasons.owned, story:S.story.s1, tev:!!S.tev && 'cur' in S.tev, bldDom:document.querySelectorAll('#tobjs .tobj.bld').length, walkers:document.querySelectorAll('#tobjs .wk').length, missing, overlap, onRoad, league:S.league }; });
  ok(r.v === 3, `save version 2 -> 3 (now ${r.v})`);
  ok(r.chars === Object.keys(old.chars).length, `all ${r.chars} characters kept`);
  ok(r.terry.lvl === 30 && r.terry.rank === 3 && r.terry.awk && r.terry.sig === 2 && r.terry.skin === 'neon', 'Terry keeps level 30, rank 3, awakening, signature 2 and the Neon skin');
  ok(r.jobs === old.jobs.length, 'the running rank-up job survives');
  ok(r.prac === 12 && r.owned.s2 && r.story.read[1], 'practice days, Season 2 ownership and story progress kept');
  ok(r.league.mudflap.stars === 3, 'ladder stars kept');
  ok(r.placed === old.plots.filter(Boolean).length && r.bldDom === r.placed, `every one of the ${r.placed} buildings is in the new town`);
  ok(r.missing === 0 && r.overlap === 0 && r.onRoad === 0, `town layout valid: missing ${r.missing}, overlapping cells ${r.overlap}, on roads ${r.onRoad}`);
  ok(r.walkers === r.chars, `every character walks the town (${r.walkers})`);
  ok(r.tev, 'town-event state initialised');
  /* 3. move a building, reload: the layout is saved and stable */
  const moved = await n.page.evaluate(async () => { const S = HMH.S(); const o = HMH.Town.objects().find(x => x.key === 'gus'); let spot = null;
    for(let r2 = 9; r2 < 60 && !spot; r2++) for(let c = 0; c < 13 && !spot; c++) if(HMH.Town.valid(o, c, r2)) spot = [c, r2];
    S.town.pos.gus = spot; HMH.Save.save(); await new Promise(r => setTimeout(r, 600)); return spot; });
  await n.page.reload(); await n.page.waitForTimeout(800);
  const after = await n.page.evaluate(() => ({ pos:HMH.S().town.pos.gus, v:HMH.S().v, n:Object.keys(HMH.S().chars).length }));
  ok(JSON.stringify(after.pos) === JSON.stringify(moved) && after.v === 3 && after.n === r.chars, `a moved building stays where it was put after reload (${JSON.stringify(after.pos)}); reload is idempotent`);
  /* 4. it plays: a bot match on the migrated save */
  const m = await n.page.evaluate(() => new Promise(res => { HMH.FB.start(HMH.RIVAL_BY_ID.tooting, o => res({ done:true, win:o.win }), { bot:true, speed:60 }); setTimeout(() => res({ done:false }), 60000); }));
  ok(m.done, 'a bot match runs to completion on the migrated save');
  ok(n.errs.length === 0, `no console errors (${n.errs.length}) ${n.errs.slice(0, 2).join(' | ')}`);
  console.log(fails ? fails + ' FAILED' : 'V2 -> V3 MIGRATION PASSES'); await b.close(); process.exit(fails ? 1 : 0);
})();
