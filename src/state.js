/* ===== HAIL MARY HEIGHTS — state, economy, progression ===== */
const Save = (() => {
  const KEY = 'hmh_save_v1';
  let s = null, subs = [], saveT = null;
  /* the game clock: wall clock + the judge-tool offset, and never behind the highest moment ever seen (a phone clock set back changes nothing) */
  const now = () => Math.max(Date.now() + (s ? s.off : 0), s ? (s.hw || 0) : 0);
  const dayKey = () => { const d = new Date(now()); return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(); };
  /* plots: 12 base lots (opened by Stadium level) + each owned season's annex lots */
  const BASE_PLOTS = 12;
  const ANNEX = (() => { let at = BASE_PLOTS; const m = []; for(const se of SEASONS) if(se.annexPlots){ m.push({ sid:se.id, from:at, to:at + se.annexPlots }); at += se.annexPlots; } return m; })();
  const PLOT_COUNT = BASE_PLOTS + ANNEX.reduce((a, x) => a + (x.to - x.from), 0);
  const annexOf = i => ANNEX.find(a => i >= a.from && i < a.to);
  const plotOpen = (i, o) => { o = o || s; if(i < BASE_PLOTS) return i < ECON.plotsByLvl[o.stadium.lvl-1]; const a = annexOf(i); return !!(a && o.seasons.owned[a.sid]); };
  const owns = sid => !!(s && s.seasons.owned[sid]);
  const ownedIds = o => Object.keys((o || s).seasons.owned).filter(k => (o || s).seasons.owned[k]);
  function pickPlot(o, cid){
    /* a season's annex lots are for that season's cast only (they never stand in for Stadium lots); its cast prefers them */
    const sid = CH[cid].season, pref = ANNEX.find(a => a.sid === sid);
    const open = (i) => !o.plots[i] && plotOpen(i, o);
    if(pref) for(let i = pref.from; i < pref.to; i++) if(open(i)) return i;
    for(let i = 0; i < BASE_PLOTS; i++) if(open(i)) return i;
    return -1;
  }
  const emit = (ev, d) => { subs.forEach(f => { try{ f(ev, d); }catch(e){ console.error(e); } }); };

  function fresh(){
    const t = Date.now();
    const o = { v:3, town:{ v:1, pos:{}, deco:null }, tev:{ cur:null, next:0, n:0, log:[], last:'' }, off:0, hw:0, res:{ ...ECON.start, gear:undefined }, gear:ECON.start.gear.slice(), stadium:{ lvl:1 }, chars:{}, plots:Array(PLOT_COUNT).fill(null),
      lineup:{}, jobs:[], crewBonus:0, packs:{ inv:{ bench:0, game:1, prime:0 }, free:{ n:0, ts:t + ECON.freePackEveryMin*60000 }, pity:{ game:{e:0,l:0,m:0}, prime:{l:0,m:0} }, total:0, force:null, winMeter:0, history:[] },
      league:{}, daily:{ day:'', prog:{}, claimed:{} }, set:{ sfx:1, music:1, vib:1 }, stats:{ games:0, wins:0, packs:0, td:0, best:0 }, tut:0, tutForce:'terry', name:'Coach', seen:{}, purchased:{}, ver:3,
      prac:{ total:0, last:'' }, seasons:{ owned:{ s1:true } }, story:{}, events:{}, decor:{}, theme:'day', warp:0 };
    delete o.res.gear;
    STARTERS.forEach(id => { addChar(o, id, t - 3600*1000*1.6); o.chars[id].new = false; });
    SLOTS.forEach(sl => o.lineup[sl] = null);
    autoLineup(o);
    return o;
  }
  function addChar(o, id, last){
    /* a newcomer starts with a share of the town's experience (never more than the town itself has: Veteran Days can never outrun Practice Days) */
    const pt = o.prac ? o.prac.total : 0;
    o.chars[id] = { lvl:1, rank:1, awk:false, sig:0, copies:0, skin:'default', skins:['default'], last: last || Date.now() + o.off, new:true, vd0: pt - Math.floor(pt*ECON.mastery.catchup) };
    const free = pickPlot(o, id);
    if(free >= 0) o.plots[free] = id;
  }
  function placeWaiting(){
    let n = 0;
    for(const id in s.chars) if(!s.plots.includes(id)){ const free = pickPlot(s, id); if(free >= 0){ s.plots[free] = id; s.chars[id].last = now(); n++; emit('placed', id); } }
    return n;
  }
  function load(){
    try{ const j = localStorage.getItem(KEY); if(j){ s = JSON.parse(j); migrate(); } }catch(e){ s = null; }
    if(!s) s = fresh();
    tick(true); daily();
    return s;
  }
  /* v1 -> v2: add Veteran Days, seasons, story, events and the extra lots. Never removes or lowers anything the player had. */
  function migrate(){
    const f = fresh(); for(const k in f) if(!(k in s)) s[k] = f[k]; for(const k in f.set) if(!(k in s.set)) s.set[k] = f.set[k]; if(!s.packs.history) s.packs.history = [];
    for(const k of ['story','events','decor']) if(!s[k] || typeof s[k] !== 'object') s[k] = {};
    if(!s.seasons || !s.seasons.owned) s.seasons = { owned:{ s1:true } }; s.seasons.owned.s1 = true;
    if(!s.prac){ s.prac = { total:0, last:'' }; }
    if(!(s.v >= 2)){
      /* credit the practice days an existing player has most likely already earned (about 4 games a day), up to a month */
      s.prac = { total: clamp(Math.floor((s.stats.games || 0)/4), 0, 30), last:'' };
      for(const id in s.chars){ if(s.chars[id].vd0 === undefined) s.chars[id].vd0 = 0; }
      if(s.purchased.s2) s.seasons.owned.s2 = true;   // a Season 2 "reservation" from the demo becomes the real thing
      s.v = 2; s.ver = 2;
    }
    if(!(s.v >= 3)){ /* v2 -> v3: the movable town and town events. The old lot order becomes the starting layout (town.js reads s.plots). */
      s.town = s.town && s.town.pos ? s.town : { v:1, pos:{}, deco:null, from:'v2' }; s.tev = s.tev && 'cur' in s.tev ? s.tev : { cur:null, next:0, n:0, log:[], last:'' }; s.v = 3; s.ver = 3; s.migratedV3 = Date.now(); }
    if(!s.town || !s.town.pos) s.town = { v:1, pos:{}, deco:null }; if(!s.tev || !('cur' in s.tev)) s.tev = { cur:null, next:0, n:0, log:[], last:'' };
    for(const id in s.chars){ const c = s.chars[id]; if(c.vd0 === undefined) c.vd0 = 0; if(!CH[id]) delete s.chars[id]; }
    while(s.plots.length < PLOT_COUNT) s.plots.push(null);
    if(s.hw === undefined) s.hw = 0;
    for(const id of ownedIds()) if(SEASON[id] && SEASON[id].welcome && !s.seen['w_'+id] && id !== 's1'){ s.seen['w_'+id] = 1; const w = SEASON[id].welcome; if(s.purchased[id]){ s.packs.inv[w.pack] = (s.packs.inv[w.pack]||0) + 1; s.res.nuggets += w.nug||0; } }
    s.packs.inv = Object.assign({ bench:0, game:0, prime:0 }, s.packs.inv);
  }
  function save(){ clearTimeout(saveT); saveT = setTimeout(() => { try{ localStorage.setItem(KEY, JSON.stringify(s)); }catch(e){} }, 250); }
  function reset(){ try{ localStorage.removeItem(KEY); }catch(e){} location.reload(); }

  /* ---------- lineup & stats ---------- */
  const rookie = 36;
  function stat(cid, k){
    const c = s.chars[cid]; if(!c) return rookie;
    const ch = CH[cid]; return Math.round(ch.stats[k] + (c.lvl-1)*0.8 + (c.rank-1)*2 + (c.awk ? 2 : 0));
  }
  function charPower(cid){ return Math.round((stat(cid,'spd') + stat(cid,'skl') + stat(cid,'pwr')) / 3); }
  function autoLineup(o){
    o = o || s; const used = new Set();
    const pw = id => { const c = o.chars[id]; const ch = CH[id]; return (ch.stats.spd+ch.stats.skl+ch.stats.pwr)/3 + (c.lvl-1)*0.8 + (c.rank-1)*2 + ch.rar*3; };
    for(const sl of SLOTS){
      const pos = SLOT_POS[sl];
      const cand = Object.keys(o.chars).filter(id => CH[id].pos === pos && !used.has(id)).sort((a,b) => pw(b)-pw(a));
      o.lineup[sl] = cand[0] || null; if(cand[0]) used.add(cand[0]);
    }
  }
  function lineupFill(){ /* new chars: fill empty slots only */
    const used = new Set(Object.values(s.lineup).filter(Boolean));
    for(const sl of SLOTS) if(!s.lineup[sl]){ const id = Object.keys(s.chars).find(i => CH[i].pos === SLOT_POS[sl] && !used.has(i)); if(id){ s.lineup[sl] = id; used.add(id); } }
  }
  function teamPower(){ return SLOTS.reduce((a, sl) => a + (s.lineup[sl] ? charPower(s.lineup[sl]) : rookie), 0); }

  /* ---------- resources ---------- */
  const cap = k => ECON.resCapBase[k] * ECON.resCapMult[s.stadium.lvl-1];
  function add(k, n, silent){
    if(k === 'nuggets') s.res.nuggets += n; else s.res[k] = Math.min(Math.max(cap(k), s.res[k]), s.res[k] + n);
    if(!silent) emit('res', { k, n }); save();
  }
  function gearAdd(t, n){ s.gear[t] += n; emit('res', { k:'gear'+t, n }); save(); }
  function missing(cost){
    const m = [];
    for(const k of ['bucks','snacks','hype','nuggets']) if(cost[k] && s.res[k] < cost[k]) m.push(k);
    for(const [t,q] of (cost.gear||[])) if(s.gear[t] < q) m.push('gear'+t);
    if(cost.copies && cost.cid && s.chars[cost.cid].copies < cost.copies) m.push('copies');
    return m;
  }
  const canAfford = c => missing(c).length === 0;
  function pay(cost){
    if(!canAfford(cost)) return false;
    for(const k of ['bucks','snacks','hype','nuggets']) if(cost[k]) s.res[k] -= cost[k];
    for(const [t,q] of (cost.gear||[])) s.gear[t] -= q;
    if(cost.copies) s.chars[cost.cid].copies -= cost.copies;
    emit('res', {}); save(); return true;
  }

  /* ---------- buildings ---------- */
  const rate = cid => { const c = s.chars[cid], r = CH[cid].bld.res; return ECON.prodPerHour[r][c.rank-1] * (1 + (c.lvl-1)*0.012); };
  const bcap = cid => rate(cid) * ECON.capHours[s.chars[cid].rank-1];
  const pmul = () => (s.tev && s.tev.cur && s.tev.cur.type === 'festival' && now() < s.tev.cur.t1) ? TOWN_EV.festival.boost : 1;
  function stored(cid){
    const c = s.chars[cid]; if(!c) return 0;
    if(c.frz) return Math.min(bcap(cid), c.hold || 0);
    return Math.min(bcap(cid), rate(cid) * pmul() * Math.max(0, now() - c.last) / 3600000);
  }
  /* when the production multiplier changes, re-express every building's stock in the new rate so nothing is gained or lost */
  function rebase(fn){ const st = {}; for(const id in s.chars) if(!s.chars[id].frz) st[id] = stored(id); fn(); for(const id in st){ const r = rate(id)*pmul(); s.chars[id].last = now() - (r > 0 ? st[id]/r*3600000 : 0); } }
  function freeze(cid, why){ const c = s.chars[cid]; if(!c || c.frz) return; c.hold = stored(cid); c.frz = why; }
  function thaw(cid){ const c = s.chars[cid]; if(!c || !c.frz) return; const h = Math.min(bcap(cid), c.hold || 0); c.frz = null; c.hold = 0; c.scrub = 0; c.last = now() - h/(rate(cid)*pmul())*3600000; }
  function collect(cid){
    const n = Math.floor(stored(cid)); if(n < 1) return 0;
    const k = CH[cid].bld.res; const room = cap(k) - s.res[k];
    if(room <= 0){ return -1; }
    const take = Math.min(n, room);
    if(s.chars[cid].frz){ add(k, take); s.chars[cid].hold = (s.chars[cid].hold || 0) - take; ev('collect'); emit('collect', { cid, n:take, k }); return take; }
    add(k, take); s.chars[cid].last = now() - (n - take) / (rate(cid)*pmul()) * 3600000; s.chars[cid].new = false;
    ev('collect'); emit('collect', { cid, n:take, k }); return take;
  }

  /* ---------- upgrades ---------- */
  const maxRank = () => Math.min(5, s.stadium.lvl + 1);
  /* ---- Veteran Days: the unbuyable time gate ---- */
  const vd = cid => Math.max(0, s.prac.total - s.chars[cid].vd0);
  function vdNeed(type, cid){ const c = s.chars[cid], M = ECON.mastery; return type === 'rank' ? (c.rank >= 5 ? 0 : M.rank[c.rank-1]) : type === 'awaken' ? M.awaken : type === 'sig' ? (c.sig >= 5 ? 0 : M.sig[c.sig]) : 0; }
  const masteryOK = (type, cid) => vd(cid) >= vdNeed(type, cid);
  const fullMastery = cid => vd(cid) >= ECON.mastery.rank[3];
  function markPractice(){ const k = dayKey(); if(s.prac.last !== k){ s.prac.last = k; s.prac.total++; emit('practice', s.prac.total); } }
  const isMax = cid => { const c = s.chars[cid]; return !!c && c.lvl >= 50 && c.rank >= 5 && c.awk && c.sig >= 5; };
  const levelCap = cid => s.chars[cid].rank * 10;
  const levelCost = cid => ({ snacks: Math.round(ECON.levelCost(s.chars[cid].lvl) * ECON.rarMult[CH[cid].rar]) });
  function levelUp(cid){
    const c = s.chars[cid]; if(!c || c.lvl >= levelCap(cid)) return false;
    if(!pay(levelCost(cid))) return false;
    c.lvl++; ev('level'); emit('level', cid); save(); return true;
  }
  const crewsMax = () => ECON.crews + s.crewBonus;
  const crewsFree = () => crewsMax() - s.jobs.length;
  const jobOf = cid => s.jobs.find(j => j.cid === cid);
  function rankCost(cid){
    const c = s.chars[cid]; if(c.rank >= 5) return null;
    const r = ECON.rankUp[c.rank-1], m = ECON.rarMult[CH[cid].rar];
    return { bucks: Math.round(r.bucks*m), gear: r.gear.map(([t,q]) => [t, Math.ceil(q*(1+(m-1)*.5))]), mins:r.mins };
  }
  const awakenCost = cid => ({ bucks: ECON.awaken.bucks, gear: ECON.awaken.gear, copies: ECON.awaken.copies, cid, mins: ECON.awaken.mins });
  const stadiumCost = () => s.stadium.lvl >= 5 ? null : ECON.stadium[s.stadium.lvl-1];
  function startJob(type, cid){
    if(crewsFree() <= 0) return 'crew';
    let cost, mins;
    if(type === 'rank'){ const c = s.chars[cid]; if(c.rank >= maxRank()) return 'cap'; if(c.lvl < levelCap(cid)) return 'level'; if(!masteryOK('rank', cid)) return 'mastery'; cost = rankCost(cid); }
    else if(type === 'awaken'){ const c = s.chars[cid]; if(c.awk) return 'done'; if(c.rank < ECON.awaken.minRank) return 'rank'; if(!masteryOK('awaken', cid)) return 'mastery'; cost = awakenCost(cid); }
    else if(type === 'stadium'){ cost = stadiumCost(); if(!cost) return 'max'; }
    if(jobOf(cid)) return 'busy';
    mins = cost.mins * (s.tut < 7 && type === 'rank' && s.chars[cid].rank === 1 ? 0.2 : 1);
    if(!pay(cost)) return 'cost';
    s.jobs.push({ id:'j'+now(), type, cid: cid || 'stadium', start: now(), end: now() + mins*60000 });
    emit('job', {}); save(); return 'ok';
  }
  function finishJob(j){
    s.jobs = s.jobs.filter(x => x !== j);
    if(j.type === 'rank'){ s.chars[j.cid].rank++; }
    if(j.type === 'awaken'){ s.chars[j.cid].awk = true; }
    if(j.type === 'stadium'){ s.stadium.lvl++; placeWaiting(); }
    emit('jobdone', j); save();
  }
  const speedPrice = j => speedCost((j.end - now())/1000);
  function speedUp(j){
    const p = speedPrice(j); if(s.res.nuggets < p) return false;
    s.res.nuggets -= p; finishJob(j); emit('res', {}); return true;
  }
  function sigState(cid){ const c = s.chars[cid]; if(c.sig >= 5) return 'max'; if(!masteryOK('sig', cid)) return 'mastery'; if(c.copies < ECON.sigCopies[c.sig]) return 'copies'; return 'ok'; }
  function addSig(cid){
    const c = s.chars[cid]; if(sigState(cid) !== 'ok') return false;
    c.copies -= ECON.sigCopies[c.sig]; c.sig++; emit('sig', cid); save(); return true;
  }
  function craft(t){ // 3 of tier t -> 1 of tier t+1
    if(t >= 4 || s.gear[t] < ECON.craftRatio) return false;
    s.gear[t] -= ECON.craftRatio; s.gear[t+1]++; emit('res', {}); save(); return true;
  }

  /* ---------- packs ---------- */
  function wpick(w){ const sum = w.reduce((a,b)=>a+b,0); let r = Math.random()*sum; for(let i=0;i<w.length;i++){ r -= w[i]; if(r <= 0) return i; } return w.length-1; }
  function rollRarity(type){
    const P = PACKS[type], pity = s.packs.pity[type];
    let rar = wpick(P.odds); let by = null;
    if(P.pity && pity){
      if(P.pity.m && pity.m + 1 >= P.pity.m) { rar = 4; by = 'm'; }
      else if(P.pity.l && pity.l + 1 >= P.pity.l && rar < 3){ rar = 3; by = 'l'; }
      else if(P.pity.e && pity.e + 1 >= P.pity.e && rar < 2){ rar = 2; by = 'e'; }
    }
    return { rar, by };
  }
  /* a pull is a rarity first, then a character from the seasons you own (or only the season of a Premiere Pack) */
  function pickChar(rar, P){
    const owned = P && P.season ? [P.season] : ownedIds();
    for(let r = rar; r >= 0; r--){ const pl = poolByRar(r, owned); if(pl.length) return { cid: pick(pl), rar:r }; }
    for(let r = rar + 1; r < 5; r++){ const pl = poolByRar(r, owned); if(pl.length) return { cid: pick(pl), rar:r }; }
    return { cid:'biff', rar:0 };
  }
  function openPack(type){
    const inv = s.packs.inv; if(!inv[type] || inv[type] < 1) return null;
    inv[type]--;
    let rar, cid, by = null;
    if(s.tutForce){ cid = s.tutForce; rar = CH[cid].rar; s.tutForce = null; }
    else {
      if(s.packs.force != null){ rar = s.packs.force.rar; s.packs.force = null; }
      else ({ rar, by } = rollRarity(type));
      const pity = s.packs.pity[type]; const P = PACKS[type];
      if(P.pity && pity){ pity.e = rar >= 2 ? 0 : pity.e+1; pity.l = rar >= 3 ? 0 : pity.l+1; pity.m = rar >= 4 ? 0 : pity.m+1; }
      ({ cid, rar } = pickChar(rar, P));
    }
    const isNew = !s.chars[cid]; const out = { cid, rar, isNew, type, by, dupe:null };
    if(isNew){ addChar(s, cid); lineupFill(); s.chars[cid].new = true; }
    else {
      const c = s.chars[cid]; c.copies++; const [gt, gq] = ECON.dupeGear[rar];
      s.gear[gt] += gq; const sn = ECON.dupeSnacks[rar]; add('snacks', sn, true);
      out.dupe = { copies:c.copies, gear:[gt,gq], snacks:sn };
    }
    s.packs.total++; s.stats.packs++; s.packs.history.unshift(rar); s.packs.history.length = Math.min(s.packs.history.length, 30);
    ev('pack'); emit('pack', out); emit('res', {}); save(); return out;
  }
  function buyPack(type){
    const P = PACKS[type];
    if(!pay(P.cost)) return false;
    s.packs.inv[type]++; emit('res', {}); save(); return true;
  }
  function givePack(type, n=1){ s.packs.inv[type] = (s.packs.inv[type] || 0) + n; emit('res', {}); save(); }
  function claimFree(){
    const f = s.packs.free; fillFree(); if(f.n < 1) return false;
    f.n--; if(f.n === ECON.freePackMax - 1) f.ts = now() + ECON.freePackEveryMin*60000;
    s.packs.inv.game++; emit('res', {}); save(); return true;
  }
  function fillFree(){
    const f = s.packs.free, iv = ECON.freePackEveryMin*60000;
    while(f.n < ECON.freePackMax && now() >= f.ts){ f.n++; f.ts += iv; if(f.n >= ECON.freePackMax) f.ts = now() + iv; }
  }

  /* ---------- league / matches (any season's ladder) ---------- */
  const rvOf = r => typeof r === 'number' ? RIVALS[r] : typeof r === 'string' ? RIVAL_BY_ID[r] : r;
  const unlocked = r => { const rv = rvOf(r); if(!rv || !owns(rv.season)) return false; if(rv.idx === 0) return true; const prev = SEASON[rv.season].rivals[rv.idx-1]; return !!(s.league[prev.id] && s.league[prev.id].wins > 0) || (!!s.seen.allLeague && rv.season === 's1') || !!s.seen['all_'+rv.season]; };
  const stars = id => (s.league[id] && s.league[id].stars) || 0;
  const beaten = id => !!(s.league[id] && s.league[id].wins > 0);
  function matchDone(r0, r){ // r:{me,opp,turnovers,td}
    const rv = rvOf(r0), win = r.me > r.opp, L = s.league[rv.id] = s.league[rv.id] || { stars:0, wins:0, best:0 };
    let st = 0; if(win){ st = 1; if(r.me - r.opp >= 8) st = 2; if(r.opp <= 7) st = Math.max(st,2); if(r.me - r.opp >= 8 && r.opp <= 7) st = 3; }
    const rw = rivalReward(rv, win, st), out = { win, draw: r.me === r.opp, stars:st, newStars:0, first:false, rw, items:[], pack:false, rv };
    s.stats.games++; s.stats.td += r.td || 0; s.stats.best = Math.max(s.stats.best, r.me);
    if(win){ s.stats.wins++; L.wins++; if(L.wins === 1) out.first = true; }
    out.newStars = Math.max(0, st - L.stars); L.stars = Math.max(L.stars, st); L.best = Math.max(L.best, r.me);
    add('bucks', rw.bucks, true); add('snacks', rw.snacks, true);
    if(win){ add('hype', ECON.winHypeRefund, true); for(const [t,q] of rw.gear) s.gear[t] += q; }
    let nug = 0; if(out.first) nug += rw.firstClear; if(out.newStars) nug += rw.firstStar * out.newStars;
    if(nug){ add('nuggets', nug, true); out.nuggets = nug; }
    if(win) out.pack = winMeter();
    out.raid = tevMatch(rv, win);
    markPractice(); ev('game'); if(win) ev('win');
    emit('res', {}); emit('match', out); save(); return out;
  }
  function winMeter(){ s.packs.winMeter++; if(s.packs.winMeter >= ECON.winMeter){ s.packs.winMeter = 0; s.packs.inv.game++; return true; } return false; }

  /* ---------- story: chapter i of a season opens when its rival i is beaten ---------- */
  const storyOf = sid => { const t = s.story[sid] = s.story[sid] || { intro:0, read:{} }; return t; };
  const chapterOpen = (sid, ch) => owns(sid) && beaten(SEASON[sid].rivals[ch.rv].id);
  const chapterRead = (sid, i) => !!storyOf(sid).read[i];
  function readChapter(sid, i){ const st = storyOf(sid), ch = SEASON[sid].story.chapters[i]; if(!ch || !chapterOpen(sid, ch)) return { ok:false }; const first = !st.read[i]; st.read[i] = 1; if(first && ch.nug) add('nuggets', ch.nug); save(); return { ok:true, first, nug:first ? ch.nug : 0 }; }
  function readIntro(sid){ const st = storyOf(sid), first = !st.intro; st.intro = 1; save(); return first; }

  /* ---------- seasons ---------- */
  function ownSeason(sid, opt = {}){
    const S = SEASON[sid]; if(!S || s.seasons.owned[sid]) return false;
    s.seasons.owned[sid] = true; s.seen['w_'+sid] = 1; placeWaiting();
    if(!opt.silent && S.welcome){ if(S.welcome.pack) givePack(S.welcome.pack, 1); if(S.welcome.nug) add('nuggets', S.welcome.nug, true); }
    if(S.theme && S.theme.id !== 'day' && !opt.silent) s.theme = S.theme.id;
    emit('season', sid); emit('res', {}); save(); return true;
  }

  /* ---------- the monthly event ---------- */
  const evCur = () => eventOfMonth(new Date(now()).getMonth());
  const evKey = () => { const d = new Date(now()); return d.getFullYear() + '-' + (d.getMonth()+1); };
  function evS(){ const k = evKey(); if(!s.events[k]) s.events[k] = { st:0, cl:[], day:'', today:0, g:0 }; const E = s.events[k]; const dk = dayKey(); if(E.day !== dk){ E.day = dk; E.today = 0; } return E; }
  const evSecsLeft = () => { const d = new Date(now()); return (new Date(d.getFullYear(), d.getMonth()+1, 1).getTime() - now())/1000; };
  function evtDone(win){
    const E = evS(), out = { win, stamp:false, bucks:0, snacks:0, pack:false }, m = win ? 1 : .3;
    out.bucks = Math.round(EVENT_GAME.bucks*m); out.snacks = Math.round(EVENT_GAME.snacks*m); add('bucks', out.bucks, true); add('snacks', out.snacks, true);
    s.stats.games++; E.g++;
    if(win){ s.stats.wins++; add('hype', ECON.winHypeRefund, true); if(E.today < ECON.eventStampCap){ E.today++; E.st++; out.stamp = true; } out.pack = winMeter(); }
    markPractice(); ev('game'); if(win) ev('win'); emit('res', {}); emit('event', out); save(); return out;
  }
  function grantTrack(t, evn){
    if(t.nug) add('nuggets', t.nug, true); if(t.snacks) add('snacks', t.snacks, true); if(t.bucks) add('bucks', t.bucks, true);
    if(t.pack) givePack(t.pack, 1); if(t.gear) for(const [g, q] of t.gear) s.gear[g] += q; if(t.decor) s.decor[evn.id] = true;
  }
  function evtClaim(i){
    const E = evS(), t = EVENT_TRACK[i]; if(!t || E.st < t.at || E.cl.includes(i)) return false; E.cl.push(i);
    grantTrack(t, evCur()); emit('res', {}); save(); return true;
  }
  /* a month ends: every reward you earned but never tapped is delivered, so nothing is ever lost at rollover */
  function evSettle(){
    let n = 0; const cur = evKey();
    for(const k of Object.keys(s.events)){ if(k === cur) continue; const E = s.events[k]; if(!E || E.settled) continue; const evn = eventOfMonth(+k.split('-')[1] - 1);
      EVENT_TRACK.forEach((t, i) => { if(E.st >= t.at && !E.cl.includes(i)){ E.cl.push(i); grantTrack(t, evn); n++; } }); E.settled = true; }
    if(n){ emit('res', {}); emit('settle', n); save(); } return n;
  }

  /* ---------- v3: TOWN EVENTS (a storm, a rival raid, a festival) with real consequences ----------
     storm: lightning knocks 1-2 buildings offline (production frozen) and leaves debris; repair for Bucks or the crew fixes it 2 h after the storm
     raid: a rival TPs 2-3 buildings (frozen) and gets cocky (+4 rating); beat them in a Game Day while the raid is on to clean up and take their war chest
     festival: every building produces x1.5 for 4 h, three gift stalls, and your team starts its next Game Day with +1 Momentum */
  const placed = () => s.plots.filter(Boolean);
  const pickN = (arr, n) => arr.slice().sort(() => Math.random() - .5).slice(0, n);
  function raider(){ const rs = ALL_RIVALS.filter(r => owns(r.season) && unlocked(r)); return (rs.length ? rs[rs.length - 1] : RIVALS[0]); }
  function tevStart(type, o = {}){
    const T = TOWN_EV[type]; if(!T || (s.tev.cur && now() < s.tev.cur.t1)) return false; const t = now(), P = placed(); if(P.length < 3 && !o.force) return false;
    const E = { type, t0:t, t1:t + T.hours*3600000, id:'e' + t, data:{} };
    if(type === 'storm'){ E.data.hit = pickN(P, P.length > 7 ? 2 : 1); E.data.debris = [0, 1, 2].map(i => ({ i, got:false })); E.data.hit.forEach(c => freeze(c, 'storm')); }
    if(type === 'raid'){ const rv = o.rv ? RIVAL_BY_ID[o.rv] : raider(); E.data.by = rv.id; E.data.tp = pickN(P, P.length > 8 ? 3 : 2); E.data.tp.forEach(c => freeze(c, 'raid')); E.data.defended = null; }
    if(type === 'festival'){ rebase(() => { s.tev.cur = E; }); E.data.stalls = [0, 1, 2].map(i => ({ i, got:false })); E.data.spirit = true; }
    s.tev.cur = E; s.tev.n++; s.tev.last = type; s.tev.log.unshift({ type, t, by:E.data.by || null }); s.tev.log.length = Math.min(s.tev.log.length, 12);
    emit('tev', { start:type, E }); save(); return true;
  }
  function tevEnd(){
    const E = s.tev.cur; if(!E) return; const t = now();
    if(E.type === 'festival') rebase(() => { s.tev.cur = null; });
    if(E.type === 'storm') (E.data.hit || []).forEach(c => { if(s.chars[c] && s.chars[c].frz === 'storm') s.chars[c].fixAt = E.t1 + TOWN_EV.storm.autoFixH*3600000; });
    if(E.type === 'raid') (E.data.tp || []).forEach(c => { if(s.chars[c] && s.chars[c].frz === 'raid') s.chars[c].fixAt = E.t1 + TOWN_EV.raid.autoCleanH*3600000; });
    s.tev.cur = null; s.tev.next = Math.max(t, E.t1) + (TOWN_EV.gapH[0] + Math.random()*(TOWN_EV.gapH[1] - TOWN_EV.gapH[0]))*3600000;
    emit('tev', { end:E.type, E }); save();
  }
  function tevTick(){
    if(!s.tev) return; const t = now();
    for(const id in s.chars){ const c = s.chars[id]; if(c.frz && c.fixAt && t >= c.fixAt){ c.fixAt = 0; thaw(id); emit('tevfix', id); } }
    if(s.tev.cur && t >= s.tev.cur.t1) tevEnd();
    if(s.tut < 9) return;
    if(!s.tev.next){ s.tev.next = t + TOWN_EV.firstH*3600000; return; }
    if(!s.tev.cur && t >= s.tev.next){ const w = { storm:.35, raid:.32, festival:.33 }; delete w[s.tev.last]; const ks = Object.keys(w); let r = Math.random()*ks.reduce((a, k) => a + w[k], 0), pickT = ks[0]; for(const k of ks){ r -= w[k]; if(r <= 0){ pickT = k; break; } }
      if(!tevStart(pickT)) s.tev.next = t + 6*3600000; }
  }
  const tevOn = type => !!(s.tev && s.tev.cur && s.tev.cur.type === type && now() < s.tev.cur.t1);
  function tevRepair(cid){ const c = s.chars[cid]; if(!c || c.frz !== 'storm') return 'no'; const cost = { bucks:TOWN_EV.storm.repair*s.stadium.lvl }; if(!pay(cost)) return 'cost'; thaw(cid); emit('tevfix', cid); save(); return 'ok'; }
  function tevScrub(cid){ const c = s.chars[cid]; if(!c || c.frz !== 'raid') return 'no'; c.scrub = (c.scrub || 0) + 1; if(c.scrub >= TOWN_EV.raid.scrubs && !tevOn('raid')){ thaw(cid); emit('tevfix', cid); save(); return 'done'; } save(); return tevOn('raid') ? 'raiding' : 'scrub'; }
  function tevLoot(kind, i){
    const E = s.tev.cur; if(!E) return null; const list = kind === 'debris' ? E.data.debris : E.data.stalls; const it = list && list[i]; if(!it || it.got) return null; it.got = true;
    const L = s.stadium.lvl, rw = kind === 'debris' ? { bucks:TOWN_EV.storm.debris*L } : [{ snacks:250*L }, { hype:15 + 5*L }, { nuggets:TOWN_EV.festival.nug }][i];
    for(const k in rw) add(k, rw[k], true); emit('res', {}); save(); return rw;
  }
  function tevMatch(rv, win){ /* a Game Day against the raiders while the raid is on settles it */
    const E = s.tev.cur; if(!E || E.type !== 'raid' || !rv || rv.id !== E.data.by || E.data.defended != null) return null;
    E.data.defended = !!win;
    if(win){ (E.data.tp || []).forEach(c => thaw(c)); const tier = rv.tier || 0, rw = { bucks:300 + 160*tier, snacks:200 + 100*tier }; add('bucks', rw.bucks, true); add('snacks', rw.snacks, true); s.gear[Math.min(3, Math.floor(tier/2))] += 2; s.decor['raid_' + rv.id] = true; E.t1 = now(); E.data.loot = rw; tevEnd(); return { won:true, rw, rv }; }
    save(); return { won:false, rv };
  }
  const rivalBoost = id => (tevOn('raid') && s.tev.cur.data.by === id && s.tev.cur.data.defended == null) ? TOWN_EV.raid.cocky : 0;
  function useSpirit(){ const E = s.tev.cur; if(E && E.type === 'festival' && E.data.spirit && now() < E.t1){ E.data.spirit = false; save(); return true; } return false; }

  /* ---------- daily ---------- */
  function daily(){
    const d = s.daily, k = dayKey();
    if(d.day !== k){
      d.day = k; d.prog = {}; d.claimed = {}; d.login = false;
      s.daily.fresh = true;
    }
  }
  function loginBonus(){ if(!s.daily.login){ s.daily.login = true; add('nuggets', ECON.loginBonus); save(); return true; } return false; }
  function ev(name, n=1){
    for(const m of MISSIONS) if(m.ev === name) s.daily.prog[m.id] = Math.min(m.n, (s.daily.prog[m.id]||0) + n);
    save();
  }
  const missionReady = m => (s.daily.prog[m.id]||0) >= m.n && !s.daily.claimed[m.id];
  function claimMission(m){ if(!missionReady(m)) return false; s.daily.claimed[m.id] = true; add('nuggets', m.nug); emit('mission', m); save(); return true; }

  /* ---------- store / cosmetics ---------- */
  function buySkin(cid, skin){
    const c = s.chars[cid]; if(!c || c.skins.includes(skin)) return false;
    if(!pay({ nuggets: SKIN_PRICE[CH[cid].rar] })) return false;
    c.skins.push(skin); c.skin = skin; emit('skin', cid); save(); return true;
  }
  function setSkin(cid, skin){ const c = s.chars[cid]; if(c && c.skins.includes(skin)){ c.skin = skin; emit('skin', cid); save(); } }
  function mockBuy(item){ // demo checkout: no real money
    if(item.nug && !item.cp){ s.res.nuggets += item.nug; }
    if(item.id === 'crew'){ s.crewBonus = 1; }
    s.purchased[item.id] = (s.purchased[item.id]||0) + 1;
    emit('res', {}); emit('buy', item); save();
  }

  /* ---------- timers ---------- */
  function tick(first){
    s.hw = Math.max(s.hw || 0, Date.now() + s.off); const t = now(); evSettle();
    for(const j of s.jobs.slice()) if(j.end <= t) finishJob(j);
    fillFree(); tevTick();
    if(!first) emit('tick');
  }

  /* ---------- demo / pitch tools (time travel: practice days follow the game clock, so judges can see the gates open) ---------- */
  function warp(ms){ s.off += ms; s.warp = (s.warp||0) + 1; s.hw = Math.max(s.hw, Date.now() + s.off); tick(); daily(); }
  function jumpTo(ts, back){ s.off = ts - Date.now(); if(back) s.hw = 0; s.hw = Math.max(s.hw || 0, ts); s.warp = (s.warp||0) + 1; tick(); daily(); }
  function previewMonth(m){ const d = new Date(now()); if(m === d.getMonth()) return; let y = d.getFullYear(); let t = new Date(y, m, 10, 12).getTime(); if(t < now()) t = new Date(y + 1, m, 10, 12).getTime(); jumpTo(t); }
  function cheat(k){
    if(k === 'nug'){ s.res.nuggets += 1000; }
    if(k === 'packs'){ s.packs.inv.game += 5; s.packs.inv.prime += 2; }
    if(k === 'res'){ for(const r of RES3) s.res[r] = Math.max(s.res[r], cap(r)*.5); s.gear = s.gear.map(g => g + 20); }
    if(k === 'time') warp(4*3600*1000);
    if(k === 'day') warp(24*3600*1000);
    if(k === 'week') warp(7*24*3600*1000);
    if(k === 'month'){ const d = new Date(now()); jumpTo(new Date(d.getFullYear(), d.getMonth()+1, 3, 12).getTime()); }
    if(k === 'realtime') jumpTo(Date.now(), true);
    if(k === 'league'){ s.seen.allLeague = true; for(const id of ownedIds()) s.seen['all_'+id] = true; }
    if(['leg','myth','epic'].includes(k)) s.tutForce = null;
    if(k === 'leg'){ s.packs.force = { rar:3 }; s.packs.inv.game += 1; }
    if(k === 'myth'){ s.packs.force = { rar:4 }; s.packs.inv.game += 1; }
    if(k === 'epic'){ s.packs.force = { rar:2 }; s.packs.inv.game += 1; }
    emit('res', {}); save();
  }

  return {
    get s(){ return s; }, load, save, reset, fresh, on: f => subs.push(f), emit, now, dayKey,
    stat, charPower, autoLineup: () => { autoLineup(s); save(); emit('lineup'); }, lineupFill, teamPower, rookie,
    cap, add, gearAdd, missing, canAfford, pay,
    rate, bcap, stored, collect,
    maxRank, levelCap, levelCost, levelUp, crewsMax, crewsFree, jobOf, rankCost, awakenCost, stadiumCost, startJob, finishJob, speedPrice, speedUp, addSig, craft,
    openPack, buyPack, givePack, claimFree, fillFree, rollRarity, pickChar,
    vd, vdNeed, masteryOK, fullMastery, markPractice, isMax, sigState,
    owns, ownedIds, ownSeason, plotOpen, annexOf, PLOT_COUNT, BASE_PLOTS, ANNEX, rvOf, beaten, storyOf, chapterOpen, chapterRead, readChapter, readIntro,
    tevStart, tevEnd, tevTick, tevOn, tevRepair, tevScrub, tevLoot, tevMatch, rivalBoost, useSpirit, freeze, thaw, pmul, placed,
    evCur, evKey, evS, evSecsLeft, evtDone, evtClaim, evSettle, previewMonth, jumpTo, warp, pool: r => poolByRar(r, ownedIds()),
    unlocked, stars, matchDone, daily, loginBonus, ev, missionReady, claimMission, buySkin, setSkin, mockBuy, tick, cheat, placeWaiting,
    setLineup(sl, cid){ const old = Object.entries(s.lineup).find(([k,v]) => v === cid); if(old) s.lineup[old[0]] = s.lineup[sl]; s.lineup[sl] = cid; save(); emit('lineup'); },
  };
})();
