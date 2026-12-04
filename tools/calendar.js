/* The 12-month event calendar on the game clock: every month always hosts the same event, every year; time-skip previews any month. */
const { launch } = require('./lib');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if(!c) fails++; };
(async () => {
  const t = await launch({ q:'&debug=1' }); const { ev } = t;
  const r = await ev(() => { const S = HMH.S(), V = HMH.Save; S.tut = 9; const out = { months:[], today:V.evCur().id, todayMonth:new Date(V.now()).getMonth() };
    for(let k = 0; k < 12; k++){ V.cheat('month'); out.months.push([new Date(V.now()).getMonth(), V.evCur().id, V.evKey()]); }   // 12 hops of "Jump to next month"
    V.cheat('realtime'); const y0 = V.evKey(), id0 = V.evCur().id; V.evS().st = 7; V.evtClaim(0);
    V.cheat('week'); V.cheat('week'); V.cheat('week'); V.cheat('week'); V.cheat('week');                 // ~35 days later
    out.nextMonth = [V.evCur().id, V.evS().st, V.evS().cl.length];
    V.cheat('realtime'); V.warp(366*86400e3); out.nextYear = [V.evCur().id === id0, V.evKey() !== y0, V.evS().st];
    V.cheat('realtime'); V.previewMonth(6); out.jul = V.evCur().id;
    /* a phone clock set back changes nothing */ const real = Date.now; const hw = S.hw; Date.now = () => real() - 40*86400e3; out.backClock = V.now() >= hw; Date.now = real;
    out.everyMonthRuns = HMH.EVENTS.length;
    /* rollover: stamps earned but never claimed are delivered when the month ends */
    V.cheat('realtime'); const E0 = V.evS(); E0.st = 9; E0.cl = []; E0.settled = false; const n0 = S.res.nuggets, sn0 = S.res.snacks, k0 = V.evKey(); V.cheat('month');
    out.settle = { nug:S.res.nuggets - n0, snacks:S.res.snacks - sn0, settled:!!S.events[k0].settled, claimed:S.events[k0].cl.length }; return out; });
  ok(r.today === 'snow' && r.todayMonth === 11, `today (${new Date().toDateString()}) the live event is ${r.today}: December hosts Snow Day Bowl`);
  const seq = r.months.map(m => m[1]); ok(r.months.every(([m, id], i) => id === HMH_EVENTS_ID(m)) && new Set(seq).size === 12, 'twelve "Jump to next month" hops visit 12 different events, each the one fixed to that month: ' + seq.join(' > '));
  function HMH_EVENTS_ID(m){ return ['yawn','cupid','gold','prank','bee','beach','boom','sprinkler','hay','trick','turkey','snow'][m]; }
  ok(r.nextMonth[1] === 0 && r.nextMonth[2] === 0, 'a new month starts with a fresh stamp track (stamps ' + r.nextMonth[1] + ', claimed ' + r.nextMonth[2] + ')');
  ok(r.nextYear[0] && r.nextYear[1] && r.nextYear[2] === 0, 'one year later the same event returns, with a fresh track and new rewards to claim');
  ok(r.jul === 'boom', 'Calendar > Preview jumps the clock to July: Boom Bowl');
  ok(r.settle.nug === 15 && r.settle.snacks >= 5000 && r.settle.settled && r.settle.claimed === 2, 'a month rolls over with 9 stamps unclaimed: the 3- and 8-stamp rewards are delivered automatically (' + JSON.stringify(r.settle) + ')');
  ok(r.backClock, 'setting the phone clock back does not move the game clock backwards');
  console.log('errors', t.logs.length); await t.close(); console.log(fails ? fails + ' FAILED' : 'CALENDAR CHECKS PASSED'); process.exit(fails ? 1 : 0);
})();
