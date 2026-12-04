/* ===== HAIL MARY HEIGHTS — state, economy, progression ===== */
const Save = (() => {
  const KEY = 'hmh_save_v1';
  let s = null, subs = [], saveT = null;
  const dayKey = () => { const d = new Date(Date.now() + (s ? s.off : 0)); return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(); };
  const now = () => Date.now() + (s ? s.off : 0);
  const emit = (ev, d) => { subs.forEach(f => { try{ f(ev, d); }catch(e){ console.error(e); } }); };

  function fresh(){
    const t = Date.now();
    const o = { v:1, off:0, res:{ ...ECON.start, gear:undefined }, gear:ECON.start.gear.slice(), stadium:{ lvl:1 }, chars:{}, plots:Array(12).fill(null),
      lineup:{}, jobs:[], crewBonus:0, packs:{ inv:{ bench:0, game:1, prime:0 }, free:{ n:0, ts:t + ECON.freePackEveryMin*60000 }, pity:{ game:{e:0,l:0,m:0}, prime:{l:0,m:0} }, total:0, force:null, winMeter:0, history:[] },
      league:{}, daily:{ day:'', prog:{}, claimed:{} }, set:{ sfx:1, music:1, vib:1 }, stats:{ games:0, wins:0, packs:0, td:0, best:0 }, tut:0, tutForce:'terry', name:'Coach', seen:{}, purchased:{}, ver:1 };
    delete o.res.gear;
    STARTERS.forEach(id => { addChar(o, id, t - 3600*1000*1.6); o.chars[id].new = false; });
    SLOTS.forEach(sl => o.lineup[sl] = null);
    autoLineup(o);
    return o;
  }
  function addChar(o, id, last){
    o.chars[id] = { lvl:1, rank:1, awk:false, sig:0, copies:0, skin:'default', skins:['default'], last: last || Date.now() + o.off, new:true };
    const lim = ECON.plotsByLvl[o.stadium.lvl-1];
    const free = o.plots.findIndex((p,i) => !p && i < lim);
    if(free >= 0) o.plots[free] = id;
  }
  function placeWaiting(){
    const lim = ECON.plotsByLvl[s.stadium.lvl-1]; let n = 0;
    for(const id in s.chars) if(!s.plots.includes(id)){ const free = s.plots.findIndex((p,i) => !p && i < lim); if(free >= 0){ s.plots[free] = id; s.chars[id].last = now(); n++; emit('placed', id); } }
    return n;
  }
  function load(){
    try{ const j = localStorage.getItem(KEY); if(j){ s = JSON.parse(j); migrate(); } }catch(e){ s = null; }
    if(!s) s = fresh();
    tick(true); daily();
    return s;
  }
  function migrate(){ const f = fresh(); for(const k in f) if(!(k in s)) s[k] = f[k]; for(const k in f.set) if(!(k in s.set)) s.set[k] = f.set[k]; if(!s.packs.history) s.packs.history = []; }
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
  function stored(cid){
    const c = s.chars[cid]; if(!c) return 0;
    return Math.min(bcap(cid), rate(cid) * Math.max(0, now() - c.last) / 3600000);
  }
  function collect(cid){
    const n = Math.floor(stored(cid)); if(n < 1) return 0;
    const k = CH[cid].bld.res; const room = cap(k) - s.res[k];
    if(room <= 0){ return -1; }
    const take = Math.min(n, room);
    add(k, take); s.chars[cid].last = now() - (n - take) / rate(cid) * 3600000; s.chars[cid].new = false;
    ev('collect'); emit('collect', { cid, n:take, k }); return take;
  }

  /* ---------- upgrades ---------- */
  const maxRank = () => Math.min(5, s.stadium.lvl + 1);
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
    if(type === 'rank'){ const c = s.chars[cid]; if(c.rank >= maxRank()) return 'cap'; if(c.lvl < levelCap(cid)) return 'level'; cost = rankCost(cid); }
    else if(type === 'awaken'){ const c = s.chars[cid]; if(c.awk) return 'done'; if(c.rank < ECON.awaken.minRank) return 'rank'; cost = awakenCost(cid); }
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
  function addSig(cid){
    const c = s.chars[cid]; if(c.sig >= 5) return false;
    const need = ECON.sigCopies[c.sig]; if(c.copies < need) return false;
    c.copies -= need; c.sig++; emit('sig', cid); save(); return true;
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
      cid = pick(BY_RAR[rar]);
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
  function givePack(type, n=1){ s.packs.inv[type] += n; emit('res', {}); save(); }
  function claimFree(){
    const f = s.packs.free; fillFree(); if(f.n < 1) return false;
    f.n--; if(f.n === ECON.freePackMax - 1) f.ts = now() + ECON.freePackEveryMin*60000;
    s.packs.inv.game++; emit('res', {}); save(); return true;
  }
  function fillFree(){
    const f = s.packs.free, iv = ECON.freePackEveryMin*60000;
    while(f.n < ECON.freePackMax && now() >= f.ts){ f.n++; f.ts += iv; if(f.n >= ECON.freePackMax) f.ts = now() + iv; }
  }

  /* ---------- league / matches ---------- */
  const unlocked = i => i === 0 || (s.league[RIVALS[i-1].id] && s.league[RIVALS[i-1].id].wins > 0) || !!s.seen.allLeague;
  const stars = id => (s.league[id] && s.league[id].stars) || 0;
  function matchDone(i, r){ // r:{me,opp,turnovers,td}
    const rv = RIVALS[i], win = r.me > r.opp, L = s.league[rv.id] = s.league[rv.id] || { stars:0, wins:0, best:0 };
    let st = 0; if(win){ st = 1; if(r.me - r.opp >= 8) st = 2; if(r.opp <= 7) st = Math.max(st,2); if(r.me - r.opp >= 8 && r.opp <= 7) st = 3; }
    const rw = rivalReward(i, win, st), out = { win, draw: r.me === r.opp, stars:st, newStars:0, first:false, rw, items:[], pack:false };
    s.stats.games++; s.stats.td += r.td || 0; s.stats.best = Math.max(s.stats.best, r.me);
    if(win){ s.stats.wins++; L.wins++; if(L.wins === 1) out.first = true; }
    out.newStars = Math.max(0, st - L.stars); L.stars = Math.max(L.stars, st); L.best = Math.max(L.best, r.me);
    add('bucks', rw.bucks, true); add('snacks', rw.snacks, true);
    if(win){ add('hype', ECON.winHypeRefund, true); for(const [t,q] of rw.gear) s.gear[t] += q; }
    let nug = 0; if(out.first) nug += rw.firstClear; if(out.newStars) nug += rw.firstStar * out.newStars;
    if(nug){ add('nuggets', nug, true); out.nuggets = nug; }
    if(win){ s.packs.winMeter++; if(s.packs.winMeter >= ECON.winMeter){ s.packs.winMeter = 0; s.packs.inv.game++; out.pack = true; } }
    ev('game'); if(win) ev('win');
    emit('res', {}); emit('match', out); save(); return out;
  }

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
    const t = now();
    for(const j of s.jobs.slice()) if(j.end <= t) finishJob(j);
    fillFree();
    if(!first) emit('tick');
  }

  /* ---------- demo / pitch tools ---------- */
  function cheat(k){
    if(k === 'nug'){ s.res.nuggets += 1000; }
    if(k === 'packs'){ s.packs.inv.game += 5; s.packs.inv.prime += 2; }
    if(k === 'res'){ for(const r of RES3) s.res[r] = Math.max(s.res[r], cap(r)*.5); s.gear = s.gear.map(g => g + 20); }
    if(k === 'time'){ s.off += 4*3600*1000; tick(); }
    if(k === 'league'){ s.seen.allLeague = true; }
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
    openPack, buyPack, givePack, claimFree, fillFree, rollRarity,
    unlocked, stars, matchDone, daily, loginBonus, ev, missionReady, claimMission, buySkin, setSkin, mockBuy, tick, cheat, placeWaiting,
    setLineup(sl, cid){ const old = Object.entries(s.lineup).find(([k,v]) => v === cid); if(old) s.lineup[old[0]] = s.lineup[sl]; s.lineup[sl] = cid; save(); emit('lineup'); },
  };
})();
