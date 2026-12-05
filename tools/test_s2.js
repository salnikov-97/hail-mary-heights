/* Assertions for the four Season-2 mechanics, run inside a real match. */
const { launch } = require('./lib');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if(!c) fails++; };
(async () => {
  const t = await launch({ q:'&debug=1' }); const { ev, wait, page } = t;
  await ev(() => { const S = HMH.S(); S.tut = 9; S.tutForce = null; document.querySelectorAll('.dialog').forEach(d => d.remove()); HMH.Save.ownSeason('s2');
    for(const c of HMH.CHARS){ S.chars[c.id] = S.chars[c.id] || { lvl:20, rank:2, awk:true, sig:0, copies:1, skin:'default', skins:['default'], last:Date.now(), new:false, vd0:0, _seen:true }; Object.assign(S.chars[c.id], { lvl:20, rank:2, awk:true, sig:0 }); }
    HMH.Save.autoLineup(); S.lineup.RB = 'tilly'; S.lineup.LB = 'nancy'; S.lineup.TE = 'boo'; S.lineup.K = 'count'; S.res.hype = 99999; HMH.UI2.startMatch(HMH.RIVAL_BY_ID.snooze); });
  await wait(2700);
  /* Air Horn */
  const horn = await ev(async () => { const FB = HMH.FB, G = FB.G; G.timers = []; G.poss = 0; G.los = 40; FB.dbg.setDown(1, 10); G.phase = 'precall'; FB.dbg.precall(); FB.dbg.useAbility('horn'); const armed = G.ab.find(a => a.id === 'horn').armed;
    FB.dbg.choose('run'); await new Promise(r => setTimeout(r, 250)); const P = G.play; const dl = P.ents.filter(e => e.team === 1 && ['DL','LB'].includes(e.role)); const sf = P.ents.filter(e => e.team === 1 && e.role === 'S');
    return { armed, stunned:dl.filter(e => e.stun > .3).length, of:dl.length, safetiesStunned:sf.filter(e => e.stun > .1).length, cd:G.ab.find(a => a.id === 'horn').cd, tillyBoost:!!(P.ents.find(e => e.cid === 'tilly') || {}).boost }; });
  ok(horn.armed && horn.stunned === horn.of, `Air Horn: armed, then every DL/LB flinches at the snap (${horn.stunned}/${horn.of})`);
  ok(horn.safetiesStunned > 0, 'Convoy (awakened): the safeties flinch too');
  ok(horn.cd >= 2, 'Air Horn recharges (cooldown ' + horn.cd + ')');
  await wait(3200);
  /* Boo: solid fraction and the phase-through */
  const boo = await ev(async () => { const FB = HMH.FB, G = FB.G; G.timers = []; G.poss = 0; G.los = 40; FB.dbg.setDown(1, 10); G.phase = 'precall'; FB.dbg.precall(); FB.dbg.choose('quick'); await new Promise(r => setTimeout(r, 200)); const P = G.play;
    let solid = 0, n = 0; for(let tt = 0; tt < 18; tt += .02){ P.t = tt - .35; n++; if(FB.dbg.booSolid()) solid++; }
    const sig0 = HMH.CH.boo.sig.vals[0]; return { frac:Math.round(solid/n*100), sig0 }; });
  ok(Math.abs(boo.frac - boo.sig0) <= 3, `Spectral Timing: Boo is solid ${boo.frac}% of the time (signature says ${boo.sig0}%)`);
  await wait(2600);
  const phase = await ev(async () => { const FB = HMH.FB, G = FB.G; G.timers = []; G.poss = 0; G.los = 40; FB.dbg.setDown(1, 10); G.phase = 'precall'; FB.dbg.precall(); FB.dbg.choose('quick'); await new Promise(r => setTimeout(r, 300)); const P = G.play; const b = P.ents.find(e => e.cid === 'boo');
    const sig = HMH.S().chars.boo.sig; const out = { solidThrow:0, ghostThrow:0, ghostInc:0, solidCatch:0 };
    for(let k = 0; k < 40; k++){ P.t = k % 2 ? 1.0 : .3; const solid = FB.dbg.booSolid(); P.thrown = false; P.over = false; P.ball = null; P.carrier = null; FB.dbg.throwTo(b); if(!P.ball) continue; const bb = P.ball; bb.tx = b.x; bb.ty = b.y; bb.t = bb.ft; (solid ? (out.solidThrow++) : (out.ghostThrow++)); if(bb.ghost === !solid) out.agree = (out.agree || 0) + 1; P.over = false; }
    return out; });
  ok(phase.agree === phase.solidThrow + phase.ghostThrow && phase.ghostThrow > 0 && phase.solidThrow > 0, `Boo: a throw while ghost is flagged to phase through, a solid one is a sure catch (${phase.solidThrow} solid / ${phase.ghostThrow} ghost throws, all consistent)`);
  await wait(3000);
  /* Nancy */
  const nancy = await ev(async () => { const FB = HMH.FB, G = FB.G; G.timers = []; G.poss = 1; G.los = 60; FB.dbg.setDown(1, 10); G.phase = 'precall'; FB.dbg.precall(); G.oppKind = 'run'; /* v3: the rival plans its play before you call yours */ const rnd0 = Math.random; Math.random = () => .99; document.querySelector('[data-dc="bal"]').click(); Math.random = rnd0; await new Promise(r => setTimeout(r, 900));
    const P = G.play; if(!P || !P.carrier) return { err:'no carrier' }; const c = P.carrier; P.ents.filter(e => e.team === 0).forEach(e => { e.stun = 3; }); const wr = P.ents.find(e => e.team === c.team && e !== c && e.role === 'WR'); wr.route = []; /* v3: 9-yd range and a juke dodges it: pin both for the mechanic check */ G.mo = 5; c.jukeCd = 99; c.evade = 0; const nn = P.ents.find(e => e.cid === 'nancy'); if(nn){ nn.x = c.x; nn.y = c.y + 3; } FB.dbg.useAbility('nancy'); const had = !!P.syr; let drowsy = false, asleep = 0, cloud = 0, tk = false;
    for(let i = 0; i < 60; i++){ await new Promise(r => setTimeout(r, 50)); if(c.drowsy > 0) drowsy = true; if(c.asleep > 0) asleep = Math.max(asleep, c.asleep); const w2 = P.ents.find(e => e.team === c.team && e !== c && e.role === 'WR'); w2.x = c.x + 2; w2.y = c.y; if(P.ents.some(e => e.team === c.team && e.dozeT > 0)) cloud++; if(P.over){ tk = true; break; } }
    return { had, drowsy, asleep:+asleep.toFixed(1), cloud, ended:tk }; });
  ok(nancy.had && nancy.drowsy && nancy.asleep >= 1, `Lullaby Shot: syringe flies, the carrier goes DROWSY then falls asleep for ${nancy.asleep}s (signature 0 = 1.4s)`);
  ok(nancy.cloud > 0, 'Visiting Hours (awakened): the offence near the sleeper is slowed (' + nancy.cloud + ' frames)');
  await wait(3500);
  /* Bat Trick */
  const bat = await ev(async () => { const FB = HMH.FB, G = FB.G; G.timers = []; G.floods = true; G.mo = 5; /* v3: the bat costs 2 Momentum and can sunburn in daylight; this is a night game */ G.poss = 0; G.los = 70; G.score = [0, 0]; FB.dbg.setDown(4, 8); G.down = 4; G.phase = 'precall'; FB.dbg.precall(); const before = [G.los, G.down]; const ready = !!document.querySelector('[data-pc="bat"]');
    FB.dbg.choose('bat'); await new Promise(r => setTimeout(r, 300)); const after = [G.los, G.down, G.toGo]; return { ready, before, after, uses:G.ab.find(a => a.id === 'bat').uses }; });
  ok(bat.ready && bat.after[0] === bat.before[0] + 12 && bat.after[1] === 1, `Bat Trick: 4th & 8 at ${bat.before[0]} becomes 1st & 10 at ${bat.after[0]} (+12 yd, signature 0), once per half (uses left ${bat.uses})`);
  await wait(3500);
  const bat2 = await ev(async () => { const FB = HMH.FB, G = FB.G; G.timers = []; G.floods = true; G.mo = 5; G.poss = 0; G.los = 100; G.score = [0, 0]; FB.dbg.setDown(4, 5); G.down = 4; G.phase = 'precall'; const a = G.ab.find(x => x.id === 'bat'); a.uses = 1; FB.dbg.precall(); FB.dbg.choose('bat'); await new Promise(r => setTimeout(r, 2600)); return { score:G.score[0], pat:G.pat }; });
  ok(bat2.score === 6 && bat2.pat, 'Bat Trick from the 10: the bat flies it in for a touchdown, then the extra point');
  await wait(3500);
  /* Compound Interest */
  const ci = await ev(async () => { const FB = HMH.FB, G = FB.G; G.timers = []; G.score = [0, 0]; G.fgN = [0, 0]; const pts = []; for(let k = 0; k < 5; k++){ const b = G.score[0]; G.poss = 0; G.phase = 'precall'; FB.dbg.fgResult(0, 30, true); G.timers = []; pts.push(G.score[0] - b); } return pts; });
  ok(ci.join(',') === '3,4,5,6,6', 'Compound Interest: consecutive field goals are worth ' + ci.join(', ') + ' (capped at +3)');
  console.log('errors', t.logs.length); ok(t.logs.length === 0, 'no console errors'); await t.close(); console.log(fails ? fails + ' FAILED' : 'ALL SEASON-2 MECHANIC CHECKS PASSED'); process.exit(fails ? 1 : 0);
})();
