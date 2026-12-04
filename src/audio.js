/* ===== HAIL MARY HEIGHTS — WebAudio synth: sfx + procedural music ===== */
const Snd = (() => {
  let ctx = null, master, sfxG, musG, noiseBuf, comp;
  const on = { sfx:true, music:true };
  let musicMode = 'off', nextT = 0, step = 0, timer = null, tension = 0;

  function init(){
    if(ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext; if(!AC) return;
    ctx = new AC();
    comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6;
    master = ctx.createGain(); master.gain.value = .9; master.connect(comp); comp.connect(ctx.destination);
    sfxG = ctx.createGain(); sfxG.gain.value = .85; sfxG.connect(master);
    musG = ctx.createGain(); musG.gain.value = .32; musG.connect(master);
    const len = ctx.sampleRate * 2; noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); for(let i=0;i<len;i++) d[i] = Math.random()*2-1;
  }
  let want = 'off';
  function unlock(){ init(); if(ctx && ctx.state !== 'running') ctx.resume(); if(ctx && want !== musicMode && want !== 'off' && on.music){ const w = want; want = 'off'; music(w); } }
  const T = () => ctx.currentTime;
  const hz = n => 440 * Math.pow(2, (n-69)/12);

  function tone(f, dur=.15, type='sine', vol=.25, t0=0, slide=0, dest, att=.005){
    if(!ctx || !on.sfx && !dest) return;
    const t = T()+t0, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if(slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f*slide), t+dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t+att); g.gain.exponentialRampToValueAtTime(.0001, t+dur);
    o.connect(g); g.connect(dest || sfxG); o.start(t); o.stop(t+dur+.05);
  }
  function noise(dur=.2, vol=.2, ftype='lowpass', f0=2000, f1=400, t0=0, q=1, dest, att=.005){
    if(!ctx || !on.sfx && !dest) return;
    const t = T()+t0, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; s.loop = true; f.type = ftype; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30,f1), t+dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t+att); g.gain.exponentialRampToValueAtTime(.0001, t+dur);
    s.connect(f); f.connect(g); g.connect(dest || sfxG); s.start(t, Math.random()); s.stop(t+dur+.05);
  }
  function chord(notes, dur, type='sawtooth', vol=.12, t0=0, lp=2400){
    if(!ctx) return;
    const t = T()+t0, g = ctx.createGain(), f = ctx.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.setValueAtTime(lp*.3, t); f.frequency.exponentialRampToValueAtTime(lp, t+dur*.35); f.frequency.exponentialRampToValueAtTime(lp*.4, t+dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t+.04); g.gain.exponentialRampToValueAtTime(.0001, t+dur);
    f.connect(g); g.connect(sfxG);
    for(const n of notes) for(const det of [-6,6]){ const o = ctx.createOscillator(); o.type = type; o.frequency.value = hz(n); o.detune.value = det; o.connect(f); o.start(t); o.stop(t+dur+.05); }
  }
  const vib = ms => { try{ if(Save && Save.s && Save.s.set.vib && navigator.vibrate) navigator.vibrate(ms); }catch(e){} };

  const sfx = {
    tap(){ tone(520,.07,'triangle',.18); },
    click(){ tone(640,.06,'square',.08); tone(960,.05,'triangle',.1,.02); },
    back(){ tone(420,.08,'triangle',.14,0,.7); },
    error(){ tone(160,.18,'sawtooth',.16,0,.7); tone(120,.2,'sawtooth',.14,.08,.7); },
    coin(i=0){ const b = 880 * (1 + i*.08); tone(b,.08,'square',.1); tone(b*1.5,.14,'square',.1,.06); },
    collect(){ for(let i=0;i<4;i++) tone(660*Math.pow(1.122,i*2),.1,'triangle',.14,i*.05); },
    buy(){ tone(523,.1,'square',.12); tone(659,.1,'square',.12,.08); tone(784,.1,'square',.12,.16); tone(1047,.25,'square',.12,.24); },
    level(){ [0,4,7,12].forEach((n,i)=>tone(hz(64+n),.14,'triangle',.2,i*.07)); noise(.25,.06,'highpass',4000,8000,.2); },
    rank(){ [0,4,7,12,16].forEach((n,i)=>tone(hz(60+n),.2,'sawtooth',.1,i*.08)); chord([60,64,67,72],.9,'sawtooth',.1,.4); crowd(.5,1.2); },
    whistle(){ const t0 = 0; for(const f of [2850,3000]){ if(!ctx) return; const t=T(), o=ctx.createOscillator(), l=ctx.createOscillator(), lg=ctx.createGain(), g=ctx.createGain(); o.frequency.value=f; l.frequency.value=34; lg.gain.value=60; l.connect(lg); lg.connect(o.frequency); g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(.12,t+.02); g.gain.setValueAtTime(.12,t+.35); g.gain.exponentialRampToValueAtTime(.0001,t+.5); o.connect(g); g.connect(sfxG); o.start(t); l.start(t); o.stop(t+.55); l.stop(t+.55);} },
    hike(){ tone(190,.08,'square',.14); tone(240,.1,'square',.14,.1); },
    throw(){ noise(.25,.14,'bandpass',500,2400,0,2); tone(300,.2,'sine',.08,0,2.2); },
    catch(){ tone(180,.08,'square',.2,0,.5); noise(.08,.18,'bandpass',1400,700,0,1.5); },
    incomplete(){ tone(220,.2,'sawtooth',.1,0,.5); },
    hit(p=1){ noise(.18,.34*p,'lowpass',1400,120,0,1); tone(90,.2,'sine',.4*p,0,.5); },
    big(){ noise(.35,.5,'lowpass',1800,80); tone(70,.4,'sine',.55,0,.4); tone(50,.5,'sine',.4,.05,.5); },
    kick(){ tone(110,.12,'sine',.5,0,.5); noise(.1,.25,'bandpass',900,300); },
    juke(){ noise(.15,.1,'bandpass',2400,5000,0,3); tone(700,.12,'triangle',.1,0,1.8); },
    sack(){ noise(.3,.45,'lowpass',1200,100); tone(80,.35,'sine',.5,0,.4); },
    pick(){ tone(520,.1,'square',.2,0,.5); tone(300,.25,'sawtooth',.18,.08,.5); },
    td(){ [0,4,7,12,7,12,16].forEach((n,i)=>tone(hz(64+n),.16,'square',.12,i*.09)); chord([60,64,67,72],1.2,'sawtooth',.12,.5); crowd(.9,2.2); },
    fg(){ [0,7,12].forEach((n,i)=>tone(hz(67+n),.18,'square',.12,i*.1)); crowd(.6,1.4); },
    boo(){ noise(1.1,.22,'bandpass',300,220,0,1.2); },
    cheer(p=.7){ crowd(p,1.4); },
    ability(){ tone(440,.1,'sawtooth',.14); tone(660,.12,'sawtooth',.14,.07); tone(880,.2,'sawtooth',.12,.14); noise(.3,.08,'highpass',3000,9000,.1); },
    rewind(){ for(let i=0;i<14;i++) tone(1200-i*70,.06,'square',.08,i*.03); noise(.5,.1,'bandpass',3000,300,0,2); },
    stop(){ tone(180,.3,'square',.3,0,.6); tone(90,.4,'sawtooth',.3); noise(.3,.3,'lowpass',2000,200); },
    slide(){ noise(.35,.14,'bandpass',3500,900,0,2); tone(500,.3,'sine',.08,0,.4); },
    decree(){ tone(110,.25,'square',.4); tone(220,.1,'sawtooth',.3,.02); noise(.4,.4,'lowpass',2000,100); chord([57,61,64],.8,'sawtooth',.12,.2); },
    pizza(){ tone(600,.08,'triangle',.18); tone(800,.1,'triangle',.18,.07); tone(500,.2,'triangle',.18,.14); },
    bark(){ noise(.1,.25,'bandpass',900,500,0,4); tone(320,.12,'sawtooth',.12,0,.5); noise(.1,.25,'bandpass',900,500,.16,4); tone(300,.12,'sawtooth',.12,.16,.5); },
    swap(){ noise(.3,.2,'highpass',4000,9000); [0,5,9,14].forEach((n,i)=>tone(hz(84+n),.12,'sine',.12,i*.05)); },
    /* pack opening */
    charge(n){ const f = 150 * Math.pow(2, n/5); tone(f,.35,'sawtooth',.18,0,1.4); tone(f*2,.3,'sine',.14,.02,1.6); noise(.3,.14+n*.02,'bandpass',600+n*250,2400+n*350,0,3); vib(15+n*6); },
    crack(){ noise(.12,.35,'highpass',2500,6000); tone(1400,.05,'square',.08); },
    upgrade(t){ const base = 55 + t*3; [0,7,12,19].forEach((n,i)=>tone(hz(base+n),.35,'sawtooth',.12,i*.05)); noise(.5,.2,'highpass',1500,9000,0,1); tone(80,.6,'sine',.5,0,.4); vib(40); },
    pop(){ noise(.5,.7,'lowpass',6000,200); tone(100,.5,'sine',.7,0,.3); noise(.4,.4,'highpass',3000,9000); vib([30,20,60]); },
    boom(){ tone(55,.9,'sine',.7,0,.4); noise(.8,.4,'lowpass',900,60); },
    step(i=0){ tone(60,.2,'sine',.6,0,.4); noise(.12,.3,'lowpass',500,90); },
    riser(d=2){ if(!ctx) return; noise(d,.35,'bandpass',200,7000,0,4); tone(100,d,'sawtooth',.14,0,12); },
    stinger(t){
      if(t===0){ chord([60,64,67],.6,'triangle',.18); }
      else if(t===1){ [0,4,7,12].forEach((n,i)=>tone(hz(67+n),.3,'triangle',.18,i*.07)); chord([62,67,71],.9,'triangle',.14,.2); }
      else if(t===2){ [0,3,7,10,14].forEach((n,i)=>tone(hz(64+n),.3,'sawtooth',.12,i*.06)); chord([57,64,69,72],1.2,'sawtooth',.14,.25); crowd(.5,1.6); }
      else if(t===3){ chord([55,62,67,71],1.8,'sawtooth',.16,0,3200); chord([67,74,79,83],1.8,'sawtooth',.1,.15,4200); crowd(.95,3.2); sfx.boom(); }
      else { chord([48,55,60,64,67],2.6,'sawtooth',.16,0,3600); chord([72,76,79,84],2.4,'sawtooth',.1,.2,5000); [0,4,7,12,16,19,24].forEach((n,i)=>tone(hz(72+n),.5,'sine',.14,.3+i*.08)); crowd(1,4); sfx.boom(); vib([60,40,60,40,120]); }
    },
    sparkle(){ [0,4,7,12,16].forEach((n,i)=>tone(hz(88+n),.12,'sine',.08,i*.045)); },
  };
  function crowd(p=.7, dur=1.5){
    noise(dur,.22*p,'bandpass',500,1500,0,.7,undefined,.25);
    noise(dur*.9,.12*p,'bandpass',1800,2600,.1,.8,undefined,.3);
    noise(dur*.8,.1*p,'lowpass',400,900,0,.5,undefined,.3);
  }
  function roar(p=1){ crowd(p,3); noise(2.4,.2,'bandpass',180,420,0,1.5,undefined,.6); }

  /* ----- procedural music ----- */
  const MODES = {
    town:  { bpm:116, root:60, prog:[[0,4,7],[9,12,16],[5,9,12],[7,11,14]], scale:[0,2,4,7,9,12,14], lead:'triangle', bass:'triangle', kick:false, swing:.1 },
    match: { bpm:132, root:57, prog:[[0,3,7],[8,12,15],[5,8,12],[7,10,14]], scale:[0,3,5,7,10,12,15], lead:'square', bass:'sawtooth', kick:true, swing:0 },
    pack:  { bpm:84,  root:50, prog:[[0,3,7],[0,3,7],[-2,2,5],[-4,0,3]], scale:[0,3,7,10], lead:'sine', bass:'sine', kick:true, swing:0 },
  };
  const PAT = [0,-1,2,-1, 4,-1,2,-1, 5,-1,4,2, 0,-1,-1,-1];
  function sched(){
    if(!ctx || musicMode === 'off' || !on.music) return;
    const m = MODES[musicMode], spb = 60/m.bpm/2;
    while(nextT < ctx.currentTime + .25){
      const s = step % 32, bar = Math.floor(s/8) % 4, ch = m.prog[bar], t = nextT - ctx.currentTime;
      const sw = (s%2) ? m.swing*spb : 0;
      if(s % 8 === 0) chord(ch.map(n=>m.root+n), spb*7, 'triangle', .07, Math.max(0,t), 1800);
      if(s % 4 === 0 || (musicMode==='match' && s%4===2)) tone(hz(m.root-24+ch[0]+(s%8===4?7:0)), spb*1.6, m.bass, musicMode==='pack'?.5:.2, Math.max(0,t+sw), 0, musG);
      if(musicMode !== 'pack'){
        const p = PAT[s%16]; if(p >= 0 && Math.random() < .85) tone(hz(m.root+12+m.scale[p%m.scale.length]+(bar===3?2:0)), spb*1.5, m.lead, .12, Math.max(0,t+sw), 0, musG);
        if(m.kick && s%4===0) tone(90, .1, 'sine', .5, Math.max(0,t), .4, musG);
        if(m.kick && s%8===4) noise(.12,.18,'highpass',3000,6000,Math.max(0,t),1,musG);
        if(s%2===1) noise(.03,.05,'highpass',7000,9000,Math.max(0,t),1,musG);
      } else {
        if(s%4===0) tone(48+tension*10, .25, 'sine', .45+tension*.2, Math.max(0,t), .5, musG);
        if(s%4===1) tone(46+tension*10, .2, 'sine', .3+tension*.2, Math.max(0,t), .5, musG);
        if(tension>.3 && s%2===0) tone(hz(m.root+24+m.scale[(s>>1)%4]), spb, 'triangle', .05+tension*.06, Math.max(0,t), 0, musG);
      }
      nextT += spb; step++;
    }
  }
  function music(mode){
    want = mode; if(!ctx) return;
    if(mode === musicMode) return;
    musicMode = mode; step = 0; nextT = ctx.currentTime + .1;
    if(!timer) timer = setInterval(sched, 60);
  }
  return {
    on, init, unlock, tone, noise, chord, hz, crowd, roar, vib, sfx,
    music, setTension(v){ tension = v; },
    play(n, ...a){ if(on.sfx && ctx && sfx[n]) try{ sfx[n](...a); }catch(e){} },
    visible(v){ if(!ctx) return; if(v) ctx.resume(); else ctx.suspend(); },
    setMusic(v){ on.music = v; if(!v) musicMode = 'off'; },
    get mode(){ return musicMode; }
  };
})();
