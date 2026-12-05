/* ===== HAIL MARY HEIGHTS v3 — STORY SCENES: illustrated backgrounds for the cinematic story camera =====
   Same "Saturday-morning gouache" as the Rig (plum ink, cel-shadow crescent bottom-right, light from the top-left), but pushed back:
   thinner ink (2–3 px), softer saturation and a value haze per layer, so the characters (4.5 px ink, full colour) always pop in front.
   Stage: viewBox 0 0 400 700 (portrait phone, sliced to cover). Characters stand with their feet around y 600–620, so y 420–640 is
   always a calm, readable floor; the drama lives above. Three parallax layers (.sc-far / .sc-mid / .sc-near), each drawn from
   x -60 to 460 so small camera pans never show an edge.
   Scenes.svg(id, { night, tint, col:[a, b], name }) -> svg string · Scenes.list() -> ids */
const Scenes = (() => {
  const O = '#2a1a33', LIL = "'Lilita One','Bangers',sans-serif", BAN = "'Bangers','Lilita One',sans-serif", PI = Math.PI;
  const sh = (c, d) => Art.shade(c, d), mx = (a, b, t) => Art.mix(a, b, t);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c]);
  const r1 = v => Math.round(v * 10) / 10, isHex = c => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c);
  let N = 0;

  /* ---------- drawing kit (unique ids per call: many scenes share one document) ---------- */
  function kit(seed = 11){
    const pre = 's' + (++N).toString(36) + '_'; let n = 0, s = seed;
    const k = { defs:[], ink:O };
    k.id = () => pre + (n++).toString(36);
    k.rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    k.shd = c => mx(sh(c, -.12), '#4a2a7a', .15);
    /* cel-shaded shape: shadow fill, lit fill shifted up-left and clipped, ink line */
    k.P = (d, fill, o = {}) => {
      const sw = o.sw ?? 3, ink = o.ink || k.ink, a = o.a ? ` opacity="${o.a}"` : '', tf = o.tf ? ` transform="${o.tf}"` : '';
      if(o.flat) return `<path d="${d}" fill="${fill}"${sw ? ` stroke="${ink}" stroke-width="${sw}"` : ''}${a}${tf}/>`;
      const c = k.id();
      /* long outlines are stored once in <defs> and drawn three times through <use> (keeps each scene ~25 KB) */
      let S = `<path d="${d}"`, U = S;
      if(d.length > 70){ const q = k.id(); k.defs.push(`<path id="${q}" d="${d}"/>`); U = S = `<use href="#${q}"`; }
      return `<g${a}${tf}><clipPath id="${c}">${S}/></clipPath>${U} fill="${o.shd || k.shd(fill)}"/><g clip-path="url(#${c})">${U} fill="${fill}" transform="translate(${o.dx ?? -6} ${o.dy ?? -5})"/>${o.inner || ''}</g>${sw ? `${U} fill="none" stroke="${ink}" stroke-width="${sw}"/>` : ''}</g>`;
    };
    k.rp = (x, y, w, h, r = 0) => r ? `M${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h - r}Q${x + w},${y + h} ${x + w - r},${y + h}H${x + r}Q${x},${y + h} ${x},${y + h - r}V${y + r}Q${x},${y} ${x + r},${y}Z` : `M${x},${y}H${x + w}V${y + h}H${x}Z`;
    k.ep = (cx, cy, rx, ry) => `M${cx - rx},${cy}a${rx},${ry} 0 1,0 ${rx * 2},0a${rx},${ry} 0 1,0 ${-rx * 2},0Z`;
    k.R = (x, y, w, h, r, fill, o) => k.P(k.rp(x, y, w, h, r), fill, o);
    k.E = (cx, cy, rx, ry, fill, o) => k.P(k.ep(cx, cy, rx, ry), fill, o);
    k.L = (d, c = k.ink, w = 2.5, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"${x}/>`;
    k.F = (d, c, x = '') => `<path d="${d}" fill="${c}"${x}/>`;
    k.rect = (x, y, w, h, c, x2 = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"${x2}/>`;
    k.dot = (cx, cy, r, c, x = '') => `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}" fill="${c}"${x}/>`;
    k.hl = (cx, cy, rx, ry, a = .4, rot = 0) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff" opacity="${a}"${rot ? ` transform="rotate(${rot} ${cx} ${cy})"` : ''}/>`;
    k.T = (x, y, str, size, fill, o = {}) => `<text x="${x}" y="${y}" font-family="${o.font || LIL}" font-size="${size}" fill="${fill}" text-anchor="${o.anchor || 'middle'}"${o.sw === 0 ? '' : ` stroke="${o.ink || k.ink}" stroke-width="${o.sw ?? r1(size * .16)}" paint-order="stroke"`}${o.ls ? ` letter-spacing="${o.ls}"` : ''}${o.tl ? ` textLength="${o.tl}" lengthAdjust="spacingAndGlyphs"` : ''}${o.tf ? ` transform="${o.tf}"` : ''}${o.a ? ` opacity="${o.a}"` : ''}>${esc(str)}</text>`;
    const gc = {};
    k.lg = (stops, v = [0, 0, 0, 1]) => { const key = JSON.stringify([stops, v]); if(gc[key]) return gc[key]; const i = k.id(); gc[key] = `url(#${i})`; k.defs.push(`<linearGradient id="${i}" x1="${v[0]}" y1="${v[1]}" x2="${v[2]}" y2="${v[3]}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`); return `url(#${i})`; };
    k.rg = (stops, cx = .5, cy = .5, r = .5) => { const key = JSON.stringify([stops, cx, cy, r]); if(gc[key]) return gc[key]; const i = k.id(); gc[key] = `url(#${i})`; k.defs.push(`<radialGradient id="${i}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`); return `url(#${i})`; };
    k.glow = (cx, cy, r, c, a = .7) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${k.rg([[0, c, a], [.4, c, a * .4], [1, c, 0]])}"/>`;
    k.pat = (w, h, body, tf = '') => { const i = k.id(); k.defs.push(`<pattern id="${i}" patternUnits="userSpaceOnUse" width="${w}" height="${h}"${tf ? ` patternTransform="${tf}"` : ''}>${body}</pattern>`); return `url(#${i})`; };
    k.sky = (top, bot, mid) => k.rect(-80, -40, 560, 780, k.lg(mid ? [[0, top], [.55, mid], [1, bot]] : [[0, top], [1, bot]]));
    k.haze = (c, a) => a ? k.rect(-80, -40, 560, 780, c, ` opacity="${a}"`) : '';
    /* puffy cartoon cloud, flat bottom */
    k.cloud = (x, y, w, h, fill, o = {}) => k.P(`M${x},${y}C${x - h * .3},${y - h * .5} ${x + w * .1},${y - h * .8} ${x + w * .24},${y - h * .55}C${x + w * .3},${y - h * 1.15} ${x + w * .62},${y - h * 1.1} ${x + w * .66},${y - h * .62}C${x + w * .8},${y - h * .9} ${x + w * 1.08},${y - h * .5} ${x + w},${y}Q${x + w * .5},${y + h * .14} ${x},${y}Z`, fill, { sw:0, dx:-5, dy:-6, shd:o.shd || mx(fill, '#8a7ab0', .32), ...o });
    k.rain = (n, c, a, len, dx, w = 2, y0 = -30, y1 = 720) => { let d = ''; for(let i = 0; i < n; i++){ const x = -60 + k.rnd() * 540, y = y0 + k.rnd() * (y1 - y0), l = len * (.6 + k.rnd() * .6); d += `M${x | 0},${y | 0}l${Math.round(dx * l / len)},${Math.round(l)}`; } return k.L(d, c, w, ` opacity="${a}"`); };
    k.stars = (n, y1, c = '#fff8dc') => { let s = ''; for(let i = 0; i < n; i++){ const x = -50 + k.rnd() * 500, y = 6 + k.rnd() * y1, r = .7 + k.rnd() * 1.4; s += i % 7 === 0 ? k.F(`M${x | 0},${(y - r * 3) | 0}q1,${r1(r * 2)} ${r1(r * 3)},${r1(r * 3)}q${r1(-r * 2)},1 ${r1(-r * 3)},${r1(r * 3)}q-1,${r1(-r * 2)} ${r1(-r * 3)},${r1(-r * 3)}q${r1(r * 2)},-1 ${r1(r * 3)},${r1(-r * 3)}Z`, c) : k.dot(x, y, r, c, ` opacity="${r1(.5 + k.rnd() * .5)}"`); } return s; };
    /* checker / tile floor in one-point perspective (two paths) */
    k.floor = (y0, y1, rows, bw, c1, c2, o = {}) => {
      const vy = o.vy ?? y0 - 240, X = (xb, y) => Math.round(200 + (xb - 200) * (y - vy) / (y1 - vy)), ys = [];
      for(let j = 0; j <= rows; j++) ys.push(Math.round(y0 + (y1 - y0) * Math.pow(j / rows, o.pw ?? 1.45)));
      const m = Math.ceil(((y1 - vy) / (y0 - vy)) * 270 / bw); let P = '';
      for(let j = 0; j < rows; j++) for(let i = -m; i < m; i++){ const xa = 200 + i * bw, ya = ys[j], yb = ys[j + 1]; if((i + j + 99) % 2 === 0 || Math.max(X(xa + bw, ya), X(xa + bw, yb)) < -80 || Math.min(X(xa, ya), X(xa, yb)) > 480) continue; P += `M${X(xa, ya)},${ya}L${X(xa + bw, ya)},${ya}L${X(xa + bw, yb)},${yb}L${X(xa, yb)},${yb}Z`; }
      return k.rect(-80, y0, 560, y1 - y0, c1) + k.F(P, c2) + (o.grout ? k.L(ys.map(y => `M-80,${y}H480`).join(''), o.grout, 1.2) : '');
    };
    k.gear = (cx, cy, r, t, fill, o = {}) => {
      const ri = r - Math.max(6, r * .13), pts = [], da = 2 * PI / t, rot = (o.rot || 0) * PI / 180;
      for(let i = 0; i < t; i++){ const a = i * da + rot; [[ri, 0], [r, .14], [r, .38], [ri, .52]].forEach(([rr, f]) => pts.push(`${Math.round(cx + rr * Math.cos(a + f * da))},${Math.round(cy + rr * Math.sin(a + f * da))}`)); }
      let s = k.P('M' + pts.join('L') + 'Z', fill, { dx:-r * .06, dy:-r * .06, ...o });
      const hc = o.hole || sh(fill, -.32), nh = o.nh ?? 5;
      s += k.L(k.ep(cx, cy, r * .78, r * .78), sh(fill, -.12), 2);
      for(let i = 0; i < nh; i++){ const a = i * 2 * PI / nh + rot; s += k.P(k.ep(r1(cx + r * .48 * Math.cos(a)), r1(cy + r * .48 * Math.sin(a)), r1(r * .16), r1(r * .16)), hc, { flat:true, sw:o.sw ?? 2.5 }); }
      return s + k.E(cx, cy, Math.round(r * .17), Math.round(r * .17), sh(fill, .06), { sw:o.sw ?? 2.5, flat:true }) + k.dot(cx, cy, r * .06, k.ink);
    };
    return k;
  }

  function wrap(id, k, L, opts, own = {}){
    let ov = '';
    if(opts.night && !own.night) ov += `<rect x="-80" y="-40" width="560" height="780" fill="#2a2670" opacity=".45" style="mix-blend-mode:multiply"/>`;
    if(isHex(opts.tint)) ov += `<rect x="-80" y="-40" width="560" height="780" fill="${opts.tint}" opacity=".2"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 700" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" class="scene sc-${id}" stroke-linejoin="round" stroke-linecap="round"><defs>${k.defs.join('')}</defs><g class="sc-far">${L[0]}</g><g class="sc-mid">${L[1]}</g><g class="sc-near">${L[2]}</g>${ov}</svg>`;
  }

  /* ================= THE HEIGHTS TOWN SQUARE (square / storm / festival share the street) ================= */
  const TOWN = { hill:'#a6d2bb', hill2:'#86b9a2', bowl:'#cdb8da', wallA:'#f3d3a0', wallB:'#9fb9cc', wallC:'#f0aa98', roof:'#c25a4a', trim:'#fff0d6',
    win:'#8cc4e2', ground:'#e8d3aa', groundD:'#c7a77e', curb:'#f5e8cc', stone:'#d5cddb', water:'#86d6f2', awnA:'#e25a4c', awnB:'#fff2de', bread:'#e3a352',
    metal:'#8a98ab', door:'#8c4c3a', board:'#7a3b2e', lit:false, haze:'#e4f3fb' };
  const tone = (c, t, over) => { const q = {}; for(const key in TOWN) q[key] = isHex(TOWN[key]) ? mx(TOWN[key], c, t) : TOWN[key]; return Object.assign(q, over); };

  function awning(k, x, y, w, h, a, b){
    const n = Math.round(w / 20), sw = w / n; let s = '';
    for(let i = 0; i < n; i++){ const xx = r1(x + i * sw); s += k.F(`M${xx},${y}h${r1(sw)}v${h}a${r1(sw / 2)},${r1(sw * .4)} 0 0,1 ${r1(-sw)},0Z`, i % 2 ? b : a); }
    return `<rect x="${x}" y="${y + h - 2}" width="${w}" height="16" fill="#2a1a33" opacity=".12"/>` + s + k.L(`M${x},${y}H${x + w}`, k.ink, 3) + k.L(`M${x},${y}v${h}` + Array.from({ length:n }, () => `a${r1(sw / 2)},${r1(sw * .4)} 0 0,0 ${r1(sw)},0`).join('') + `V${y}`, k.ink, 2.2);
  }
  function win(k, x, y, w, h, p, o = {}){
    let s = (p.lit && o.lit !== false ? k.glow(x + w / 2, y + h / 2, w * 1.1, '#ffcf6a', .5) : '') + k.R(x, y, w, h, 4, p.lit && o.lit !== false ? '#ffd877' : p.win, { sw:2.6, flat:true }) + k.rect(x + 2, y + h - 7, w - 4, 5, '#2a1a33', ' opacity=".12"');
    if(!p.lit || o.lit === false) s += k.F(`M${x + 5},${y + h - 6}L${x + w * .55},${y + 5}h${w * .18}L${x + 10},${y + h - 6}Z`, '#fff', ' opacity=".35"');
    return s + (o.cross === false ? '' : k.L(`M${x + w / 2},${y}V${y + h}M${x},${y + h / 2}H${x + w}`, k.ink, 2));
  }
  function townFar(k, p, o = {}){
    let s = '';
    s += k.F('M-80,380 Q20,330 110,356 Q190,318 280,350 Q360,326 480,352 V440 H-80Z', p.hill2) + k.F('M-80,402 Q60,372 160,392 Q260,366 480,394 V440 H-80Z', p.hill);
    if(o.stadium !== false){
      const b = p.bowl, tw = (x, lean) => k.L(`M${x},400L${x + lean},250`, sh(b, -.25), 4) + k.R(x + lean - 14, 238, 28, 14, 3, p.lit ? '#fff3c0' : sh(b, .12), { sw:2, flat:true }) + (p.lit ? k.glow(x + lean, 244, 60, '#fff2b0', .6) : '');
      s += '<g transform="translate(16 -62)">' + tw(84, -6) + tw(280, 6);
      s += k.P('M74,320 Q180,292 290,320 L276,398 Q180,414 88,398Z', b, { sw:2.5, ink:sh(b, -.4), inner:k.L('M80,348 Q180,326 284,348 M84,374 Q180,354 280,374', sh(b, -.1), 2) });
      s += k.E(182, 318, 106, 13, sh(b, -.18), { flat:true, sw:2.5, ink:sh(b, -.4) }) + k.F('M120,300l8,-14l8,14Z M230,300l8,-14l8,14Z', p.awnA, ' opacity=".8"') + '</g>';
    }
    return s;
  }
  function townMid(k, p, o = {}){
    let s = '';
    /* plaza */
    s += k.rect(-80, 428, 560, 300, p.ground) + k.rect(-80, 428, 560, 300, k.lg([[0, sh(p.ground, -.06)], [1, p.ground, 0]], [0, 0, 0, .4]));
    const rows = [444, 460, 480, 504, 532, 564, 600, 642, 690]; let d = '';
    rows.forEach((y, i) => { d += `M-70,${y}H470`; const bw = 20 + i * 10, yp = i ? rows[i - 1] : 436; for(let x = -70 + (i % 2) * bw / 2; x < 470; x += bw){ d += `M${Math.round(200 + (x - 200) * .96)},${yp}L${Math.round(x)},${y}`; } });
    s += k.L(d, p.groundD, 1.5, ' opacity=".75"');
    s += k.rect(-80, 426, 560, 12, p.curb) + k.L('M-80,438H480', p.groundD, 2) + k.rect(-80, 438, 560, 7, '#2a1a33', ' opacity=".08"');
    /* BAKERY (left) */
    s += k.R(-56, 216, 190, 212, 0, p.wallA, { dx:-9, dy:-7, inner:k.L('M-56,250h190M-56,290h190', sh(p.wallA, -.05), 2) });
    s += k.R(-62, 204, 202, 16, 3, p.trim);
    s += k.E(38, 188, 52, 22, p.bread, { dx:-5, dy:-5 }) + k.L('M10,180q7,9 3,19M30,172q7,12 3,24M50,172q7,12 3,24M70,178q7,9 3,19', sh(p.bread, -.16), 2.6) + k.hl(22, 176, 10, 4, .4, -10);
    s += win(k, -30, 232, 44, 44, p) + win(k, 44, 232, 44, 44, p);
    s += k.R(8, 288, 124, 36, 7, p.board) + k.T(70, 313, 'LOAF & ORDER', 17, '#ffe2ae', { ls:.2 });
    s += awning(k, -50, 332, 182, 24, p.awnA, p.awnB);
    s += win(k, -32, 372, 100, 52, p, { cross:false }) + k.E(-4, 418, 16, 7, p.bread, { sw:2, dx:-2, dy:-2 }) + k.E(30, 418, 18, 8, p.bread, { sw:2, dx:-2, dy:-2 }) + k.E(54, 416, 11, 9, sh(p.bread, -.1), { sw:2, dx:-2, dy:-2 });
    s += k.T(18, 396, 'FRESH-ISH', 12, '#fff', { a:.8, sw:2.5 });
    s += k.R(84, 364, 40, 64, 4, p.door) + k.E(104, 382, 9, 9, p.lit ? '#ffd877' : p.win, { sw:2, flat:true }) + k.dot(116, 400, 2.6, '#ffd23a');
    /* CAR WASH (centre back, low) */
    s += k.R(128, 362, 150, 66, 0, p.wallC, { dx:-6, dy:-5 }) + k.R(122, 354, 162, 12, 3, p.trim);
    s += k.P('M150,428V394Q150,380 164,380H242Q256,380 256,394V428Z', sh(p.wallC, -.45), { flat:true, sw:2.5 }) + k.L('M168,384V420M184,384V424M200,384V420M216,384V424M232,384V420', '#5ab8e6', 5, ' opacity=".8"');
    if(o.sign !== false){ s += k.L('M170,354V340M236,354V340', k.ink, 4);
    s += k.R(146, 304, 114, 40, 10, '#4fb2e6', { sw:2.6 }) + k.T(203, 325, 'SUDS CITY', 18, '#fff') + k.T(203, 338, 'now with water!', 9, '#fff', { font:BAN, sw:2, ls:.5 });
    [[148, 302, 7], [158, 294, 4], [258, 300, 6], [266, 290, 3.5], [140, 316, 4]].forEach(([x, y, r]) => s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#e8f8ff" stroke="${k.ink}" stroke-width="1.8"/>` + k.dot(x - r * .35, y - r * .35, r * .25, '#fff')); }
    /* TERRY'S RADIO SHACK (right): corrugated shed, wok dish, homemade antenna */
    s += k.L('M352,276L372,58L392,276M356,236L388,200L360,170L384,136L366,106L380,84M358,212H386M362,160H382M366,116H378', mx(p.metal, '#2a1a33', .5), 3);
    s += (p.lit ? k.glow(372, 54, 30, '#ff4a3a', .8) : '') + k.dot(372, 54, 6, '#ff4a3a', ` stroke="${k.ink}" stroke-width="2"`);
    s += k.L('M352,40q-10,14 0,28M342,32q-16,22 0,44M392,40q10,14 0,28M402,32q16,22 0,44', '#ff6a5a', 2.4, ' opacity=".75"');
    s += k.R(272, 292, 190, 136, 0, p.wallB, { dx:-8, dy:-6, inner:k.L(Array.from({ length:19 }, (_, i) => `M${276 + i * 10},292V428`).join(''), sh(p.wallB, -.08), 2.4) });
    s += k.P('M262,300L300,266H470V300Z', p.roof);
    s += `<g transform="rotate(-24 312 258)">${k.E(312, 258, 26, 11, '#c8ccd6', { sw:2.6 })}${k.L('M312,258l14,-18', k.ink, 2.4)}${k.dot(326, 240, 3, '#ff4a3a')}</g>`;
    s += k.R(278, 302, 100, 46, 6, '#2f3a52') + k.T(328, 322, "TERRY'S", 16, '#ffd23a', { ls:.3 }) + k.T(328, 341, 'RADIO', 16, '#ffd23a', { ls:1 });
    s += k.R(290, 358, 70, 50, 3, '#dfe5ee', { sw:2.6, inner:k.L('M290,372l14,-10 12,14 14,-12 12,10 18,-8M292,394l16,-8 10,12 16,-10 14,8', '#a9b3c4', 1.6) }) + k.T(325, 390, 'NO GEESE', 11, '#e0302a', { sw:2.2, tf:'rotate(-8 325 390)' });
    s += k.R(378, 348, 44, 80, 3, sh(p.wallB, -.25)) + k.R(386, 358, 28, 12, 3, '#ff4a3a', { sw:1.8, flat:true }) + k.T(400, 367, 'ON AIR', 8, '#fff', { sw:0 });
    return s;
  }
  function fountain(k, p, cx = 200, by = 528){
    let s = `<ellipse cx="${cx}" cy="${by + 6}" rx="88" ry="16" fill="#2a1a33" opacity=".13"/>`;
    s += k.P(`M${cx - 74},${by - 22}V${by}A74,17 0 0,0 ${cx + 74},${by}V${by - 22}Z`, p.stone, { inner:k.L(`M${cx - 74},${by - 8}A74,17 0 0,0 ${cx + 74},${by - 8}M${cx - 40},${by - 6}v16M${cx},${by - 4}v20M${cx + 40},${by - 6}v16`, sh(p.stone, -.08), 2) });
    s += k.E(cx, by - 22, 74, 17, sh(p.stone, .07), { flat:true }) + k.E(cx, by - 21, 63, 12, p.water, { flat:true, sw:2 }) + k.L(`M${cx - 36},${by - 22}q10,-4 20,0M${cx + 14},${by - 18}q10,-4 22,0`, '#fff', 2, ' opacity=".7"');
    s += k.P(`M${cx - 10},${by - 22}L${cx - 7},${by - 78}H${cx + 7}L${cx + 10},${by - 22}Z`, p.stone, { dx:-3, dy:-2 });
    s += k.P(`M${cx - 34},${by - 84}Q${cx},${by - 58} ${cx + 34},${by - 84}Z`, p.stone, { dx:-3, dy:-3 }) + k.E(cx, by - 84, 34, 6, p.water, { flat:true, sw:2.2 });
    s += k.L(`M${cx - 6},${by - 112}Q${cx - 46},${by - 140} ${cx - 56},${by - 30}M${cx + 6},${by - 112}Q${cx + 46},${by - 140} ${cx + 56},${by - 30}`, p.water, 4.5, ' opacity=".85"') + k.L(`M${cx - 30},${by - 84}q-10,10 -14,40M${cx + 30},${by - 84}q10,10 14,40`, p.water, 3, ' opacity=".7"');
    s += `<g transform="rotate(-30 ${cx} ${by - 104})">${k.E(cx, by - 104, 22, 13, '#b97a46', { sw:2.8, dx:-3, dy:-3 })}${k.L(`M${cx - 9},${by - 104}H${cx + 9}M${cx - 5},${by - 108}v8M${cx},${by - 108}v8M${cx + 5},${by - 108}v8`, '#fff', 2)}</g>`;
    return s;
  }
  function lamp(k, x, p, h = 300){
    const post = sh('#3a3550', p.lit ? -.05 : .05);
    return (p.lit ? k.glow(x, h + 14, 90, '#ffd27a', .55) + `<ellipse cx="${x}" cy="660" rx="70" ry="14" fill="#ffd27a" opacity=".22"/>` : '') + k.R(x - 6, h + 30, 12, 400, 3, post, { sw:2.6, dx:-2, dy:0 }) + k.R(x - 12, h + 26, 24, 10, 3, post, { sw:2.4, flat:true })
      + k.P(`M${x - 14},${h + 26}L${x - 18},${h}H${x + 18}L${x + 14},${h + 26}Z`, p.lit ? '#ffe9a0' : '#e8eef2', { sw:2.6, dx:-2, dy:-2 }) + k.P(`M${x - 22},${h}L${x},${h - 14}L${x + 22},${h}Z`, post, { sw:2.6, flat:true });
  }
  function pigeon(k, x, y, c = '#a8a4bc', f = 1){
    return `<g transform="translate(${x} ${y}) scale(${f} 1)">${k.P('M-14,0Q-16,-14 -2,-16Q4,-26 12,-20Q16,-16 12,-12Q20,-6 6,2Z', c, { sw:2.4, dx:-2, dy:-2 })}${k.F('M14,-18l6,2 -6,2Z', '#f0a030')}${k.dot(9, -19, 1.6, k.ink)}${k.L('M0,2v6M5,2v6', '#e07a5a', 2)}</g>`;
  }

  function sceneSquare(opts){
    const k = kit(3), nt = !!opts.night, p = nt ? tone('#1d1b48', .56, { lit:true, haze:'#2a2a60', water:'#6f8fd8' }) : { ...TOWN };
    let far = nt ? k.sky('#0f1030', '#43357a', '#262257') : k.sky('#5fb2ee', '#d8f1fc', '#9ed6f6');
    if(nt){ far += k.stars(28, 300) + k.glow(300, 110, 110, '#fff3c8', .35) + k.E(300, 110, 40, 40, '#fff3cf', { sw:0, dx:-6, dy:-6, shd:'#e8d6a0' }) + k.dot(288, 100, 6, '#e8d6a0') + k.dot(310, 124, 4, '#e8d6a0'); }
    else { far += k.glow(84, 96, 120, '#fff6c0', .6) + k.dot(84, 96, 32, '#fff6cf'); far += k.cloud(150, 120, 120, 44, '#ffffff') + k.cloud(-60, 200, 130, 40, '#f4fbff') + k.cloud(290, 190, 110, 36, '#f4fbff'); }
    far += townFar(k, p) + k.haze(p.haze, nt ? .18 : .28);
    const mid = townMid(k, p) + fountain(k, p) + k.haze(p.haze, nt ? .06 : .08);
    let near = lamp(k, -2, p) + lamp(k, 402, p) + pigeon(k, 46, 676, nt ? '#6a6890' : '#aaa6bf') + pigeon(k, 330, 690, nt ? '#6a6890' : '#b8b2c8', -1);
    near += k.R(352, 628, 26, 44, 8, nt ? '#8a3a4a' : '#e0473c', { sw:2.6 }) + k.R(346, 640, 38, 9, 4, nt ? '#8a3a4a' : '#e0473c', { sw:2.4 }) + k.E(365, 628, 13, 6, nt ? '#7a3040' : '#c83a30', { sw:2.4, flat:true });
    near += k.rect(-80, 650, 560, 90, k.lg([[0, '#2a1a33', 0], [1, '#2a1a33', .22]]));
    return wrap('square', k, [far, mid, near], opts, { night:true });
  }

  function sceneStorm(opts){
    const k = kit(5), p = tone('#2c2346', .52, { lit:true, haze:'#3b2f58', water:'#6a7aa8', ground:'#76708a', groundD:'#55506c' });
    let far = k.sky('#0c0716', '#5a4472', '#2a1c3c');
    far += k.cloud(-80, 120, 260, 90, '#3b2c50', { shd:'#251a36' }) + k.cloud(150, 90, 300, 100, '#35274a', { shd:'#20152f' }) + k.cloud(20, 230, 220, 60, '#4a3a60', { shd:'#2f2244' }) + k.cloud(240, 250, 220, 56, '#45365c', { shd:'#2a1e3e' });
    /* the bolt, aimed squarely at Terry's antenna */
    const bolt = 'M318,-10L292,76L330,72L300,160L340,150L376,58';
    far += k.glow(340, 90, 170, '#d8c8ff', .45) + k.L(bolt, '#b89cff', 14, ' opacity=".5"') + k.L(bolt, '#fffbe0', 5) + k.L('M300,160l-22,30M292,76l-30,24', '#fffbe0', 2.4);
    far += townFar(k, p) + k.haze('#3b2f58', .22);
    far += k.rain(60, '#c8c0ff', .3, 30, -14, 1.6, -20, 440);
    let mid;
    /* wind-bent trees */
    const tree = (x, s2) => `<g transform="translate(${x} 430) scale(${s2})">${k.P('M-8,0Q-6,-60 18,-110L28,-104Q8,-60 8,0Z', '#5a3f4a', { sw:2.6, dx:-2 })}${k.P('M-6,-120Q-10,-170 40,-176Q90,-180 110,-150Q124,-120 96,-104Q70,-86 30,-96Q-4,-96 -6,-120Z', '#3f6a5a', { sw:2.6 })}${k.L('M40,-150l40,-6M50,-126l44,0', '#2f5248', 2.2)}</g>`;
    mid = townMid(k, p) + tree(-14, 1) + tree(318, .8) + fountain(k, p);
    mid += k.F('M150,580q50,-10 100,0q-50,12 -100,0Z M60,640q40,-8 90,0q-45,10 -90,0Z M270,632q40,-8 80,0q-40,10 -80,0Z', '#9aa6d8', ' opacity=".45"');
    mid += k.haze('#3b2f58', .08);
    /* the flying umbrella and friends */
    let near = `<g transform="rotate(32 92 150)">${k.P('M48,150Q92,196 136,150Q114,160 92,150Q70,160 48,150Z', '#e2483a', { sw:2.8 })}${k.L('M92,150V100q0,-8 8,-8', k.ink, 3)}</g>`;
    near += `<g transform="rotate(-18 310 330)">${k.R(292, 318, 40, 28, 2, '#efe6d2', { sw:2.2, flat:true })}${k.L('M298,326h28M298,333h22M298,340h26', '#8a7a6a', 1.6)}</g>` + k.F('M220,200q8,-6 12,2q-8,4 -12,-2Z M60,300q8,-6 12,2q-8,4 -12,-2Z M380,420q8,-6 12,2q-8,4 -12,-2Z', '#7a9a5a');
    near += k.rain(110, '#d8d0ff', .4, 46, -18, 2.2) + k.rect(-80, 640, 560, 100, k.lg([[0, '#140c22', 0], [1, '#140c22', .35]]));
    return wrap('storm', k, [far, mid, near], opts);
  }

  function sceneFestival(opts){
    const k = kit(9), p = tone('#ff8a5a', .14, { haze:'#ffc49a', win:'#ffcf80', lit:false });
    let far = k.sky('#5b3a8c', '#ffc27a', '#e8708a') + k.glow(250, 330, 160, '#ffe3a0', .7) + k.dot(250, 330, 56, '#ffd88a') + k.cloud(-40, 170, 150, 30, '#f7a0a8', { shd:'#d0789a' }) + k.cloud(270, 120, 140, 30, '#f29aa8', { shd:'#c8709a' });
    /* the Ferris wheel */
    const fx = 200, fy = 226, fr = 96; let fw = k.L(`M${fx - 50},400L${fx},${fy}L${fx + 50},400M${fx - 36},400L${fx},${fy}L${fx + 36},400`, '#6a4a7a', 5);
    fw += k.L(k.ep(fx, fy, fr, fr) + k.ep(fx, fy, fr - 8, fr - 8), '#7a5a8a', 3.5);
    let sp = ''; for(let i = 0; i < 12; i++){ const a = i * PI / 6; sp += `M${fx},${fy}L${r1(fx + fr * Math.cos(a))},${r1(fy + fr * Math.sin(a))}`; } fw += k.L(sp, '#7a5a8a', 2);
    ['#ff5e6e', '#ffd23a', '#4fc8ff', '#7ae07a', '#c58aff', '#ff9a3a'].forEach((c, i) => { const a = i * PI / 3 + .3, x = r1(fx + fr * Math.cos(a)), y = r1(fy + fr * Math.sin(a)); fw += k.L(`M${x},${y}v8`, '#6a4a7a', 2) + k.R(x - 11, y + 8, 22, 16, 5, c, { sw:2.2, dx:-2, dy:-2 }); });
    fw += k.dot(fx, fy, 9, '#ffd23a', ` stroke="${O}" stroke-width="2.4"`);
    far += fw + townFar(k, p, { stadium:false }) + k.haze('#ffc49a', .26);
    let mid = townMid(k, p, { sign:false }) + fountain(k, p);
    /* bunting + lanterns strung between the bakery and the shack */
    const flags = (x0, y0, x1, y1, sag, cols) => { const F = cols.map(() => ''); let s = k.L(`M${x0},${y0}Q${(x0 + x1) / 2},${(y0 + y1) / 2 + sag * 2} ${x1},${y1}`, '#5a3a4a', 1.8); for(let t = .04, j = 0; t < 1; t += .075, j++){ const x = (1 - t) * (1 - t) * x0 + 2 * t * (1 - t) * (x0 + x1) / 2 + t * t * x1, y = (1 - t) * (1 - t) * y0 + 2 * t * (1 - t) * ((y0 + y1) / 2 + sag * 2) + t * t * y1; F[j % cols.length] += `M${r1(x - 8)},${r1(y)}h16l-8,16Z`; } return s + F.map((d, i) => k.F(d, cols[i], ` stroke="${O}" stroke-width="1.6"`)).join(''); };
    mid += flags(-60, 214, 470, 280, 50, ['#ff5e6e', '#ffd23a', '#4fc8ff', '#7ae07a', '#fff']) + flags(-60, 300, 470, 300, 30, ['#c58aff', '#ffd23a', '#ff9a3a', '#4fc8ff']);
    [[60, 262, '#ff7a4a'], [150, 282, '#ffd23a'], [250, 292, '#ff5e6e'], [340, 290, '#ffd23a'], [-10, 250, '#ff5e6e']].forEach(([x, y, c]) => { mid += k.glow(x, y, 34, '#ffd27a', .55) + k.L(`M${x},${y - 18}v-8`, '#5a3a4a', 1.6) + k.E(x, y, 11, 13, c, { sw:2.2, flat:true }) + k.L(`M${x - 11},${y}h22M${x - 6},${y - 12}v24M${x + 6},${y - 12}v24`, sh(c, -.15), 1.2); });
    /* stalls */
    const stall = (x, w, c, title, sub) => k.R(x, 372, w, 70, 0, '#f6e2c0', { sw:2.6 }) + k.R(x - 6, 436, w + 12, 12, 2, '#c08a5a', { sw:2.4 }) + k.L(`M${x + 4},372V330M${x + w - 4},372V330`, '#7a5a4a', 4) + awning(k, x - 8, 316, w + 16, 20, c, '#fff4e4') + k.R(x + 6, 286, w - 12, 26, 6, '#3a2a4a', { sw:2.4, flat:true }) + k.T(x + w / 2, 306, title, 17, '#ffd23a', { sw:2.6 }) + k.T(x + w / 2, 408, sub, 12, '#7a3b2e', { sw:0, font:BAN, ls:.6 });
    mid += stall(-14, 126, '#e8473a', 'CORN DOGS', 'NOW 40% CORN') + k.L('M22,380l10,-22M40,380l10,-22M58,380l10,-22', '#c8782e', 5) + k.E(36, 356, 6, 10, '#d9963e', { sw:2, flat:true }) + k.E(54, 356, 6, 10, '#d9963e', { sw:2, flat:true }) + k.E(72, 356, 6, 10, '#d9963e', { sw:2, flat:true });
    mid += stall(286, 126, '#3a8ae0', 'RING TOSS', 'WIN A GOOSE?') + [308, 334, 360, 386].map((x, i) => k.L(`M${x},372v-26`, '#7a5a4a', 3) + k.E(x, 370, 10, 4, ['#ff5e6e', '#ffd23a', '#7ae07a', '#4fc8ff'][i], { sw:1.8, flat:true })).join('');
    mid += k.haze('#ffc49a', .06);
    let near = ''; const cc = ['#ff5e6e', '#ffd23a', '#4fc8ff', '#7ae07a', '#c58aff', '#fff'];
    const CF = cc.map(() => ''); for(let i = 0; i < 48; i++){ const x = -50 + k.rnd() * 500 | 0, y = k.rnd() * 690 | 0, a = k.rnd() * PI, dx = Math.round(Math.cos(a) * 7), dy = Math.round(Math.sin(a) * 7); CF[i % 6] += `M${x},${y}l${dx},${dy}l${-Math.round(dy * .5)},${Math.round(dx * .5)}l${-dx},${-dy}Z`; }
    near += CF.map((d, i) => k.F(d, cc[i], ' opacity=".85"')).join('');
    near += k.rect(-80, 650, 560, 90, k.lg([[0, '#5b2a4a', 0], [1, '#5b2a4a', .25]]));
    return wrap('festival', k, [far, mid, near], opts);
  }

  /* ================= STADIUM: the sideline ================= */
  function crowd(k, nt, tf, seed){
    const cols = nt ? ['#c04a5a', '#3a6ab0', '#c0a030', '#4a9a6a', '#a05ab0', '#d07a3a'] : ['#ff5e6e', '#4f9cff', '#ffd23a', '#5fd08a', '#c58aff', '#ff9a3a', '#ffffff'];
    const skin = nt ? ['#9a7a7a', '#7a5a5a', '#b09090'] : ['#f2c9a5', '#c88e62', '#8a5a3a', '#f0b890'];
    let b = k.rect(0, 0, 90, 22, nt ? '#2a2448' : '#5a4a6e');
    for(let i = 0; i < 10; i++){ const x = 4.5 + i * 9, c = cols[(i * 3 + seed) % cols.length], sk = skin[(i + seed) % skin.length], y = 9 + ((i * 7 + seed) % 4); b += `<path d="M${x - 4.6},22Q${x - 4.6},${y + 3} ${x},${y + 3}Q${x + 4.6},${y + 3} ${x + 4.6},22Z" fill="${c}"/><circle cx="${x}" cy="${y}" r="3.3" fill="${sk}"/>` + ((i + seed) % 4 === 0 ? `<path d="M${x + 3},${y + 5}l4,-9" stroke="${sk}" stroke-width="2.4" stroke-linecap="round"/>` : ''); }
    return k.pat(90, 22, b, tf);
  }
  function sceneStadium(opts){
    const k = kit(13), nt = !!opts.night;
    let far = nt ? k.sky('#0c0c2a', '#3a3070', '#1d1a48') + k.stars(26, 120) : k.sky('#4fa6ea', '#cfeefc', '#8fcdf4');
    if(!nt) far += k.cloud(-40, 90, 120, 34, '#ffffff') + k.cloud(300, 70, 120, 34, '#f4fbff');
    /* stands: upper deck, team facade, lower deck */
    far += k.F('M-80,170Q200,140 480,170V384H-80Z', crowd(k, nt, '', 0)) + k.F('M-80,170Q200,140 480,170V384H-80Z', '#2a1a33', ' opacity=".1"');
    far += k.F('M-80,260Q200,236 480,260V278Q200,254 -80,278Z', nt ? '#8a2a3a' : '#d8453a') + k.L('M-80,260Q200,236 480,260M-80,278Q200,254 -80,278M-80,278Q200,254 480,278', k.ink, 2.5);
    far += k.T(200, 268, 'HAIL MARY HEIGHTS · HAIL MARY HEIGHTS', 13, '#ffd23a', { sw:2.4, ls:1 });
    far += k.F('M-80,278Q200,254 480,278V384H-80Z', crowd(k, nt, 'translate(40 6)', 3));
    far += k.L('M-80,214Q200,188 480,214M-80,318Q200,298 480,318M-80,350Q200,334 480,350', nt ? '#14102a' : '#3a2a4e', 3, ' opacity=".5"');
    /* scoreboard */
    far += k.L('M150,150V176M250,150V176', k.ink, 5) + k.R(100, 34, 200, 116, 12, '#2c2840', { sw:3 }) + k.R(110, 44, 180, 62, 6, '#141220', { sw:2, flat:true });
    far += (nt ? k.glow(200, 76, 90, '#ffd23a', .3) : '') + k.T(200, 96, 'HMH', 52, '#ffd23a', { sw:0, ls:4 }) + k.T(150, 132, 'HOME 0', 14, '#ff6a5a', { sw:0 }) + k.T(250, 132, 'GUEST 0', 14, '#6ad0ff', { sw:0 }) + k.F('M180,20l20,-14 20,14Z', '#d8453a', ` stroke="${O}" stroke-width="2.4"`);
    /* floodlights */
    const fl = x => (nt ? `<path d="M${x},40L${x - 120},420H${x + 120}Z" fill="${k.lg([[0, '#fff6c8', .35], [1, '#fff6c8', 0]])}"/>` + k.glow(x, 40, 90, '#fffbe0', .8) : '') + k.L(`M${x},60V390`, '#4a4560', 7) + k.L(`M${x},60V390`, '#6a6588', 3) + k.R(x - 30, 22, 60, 38, 4, '#4a4560', { sw:2.6, flat:true }) + [0, 1, 2].map(i => [0, 1].map(j => k.dot(x - 19 + i * 19, 32 + j * 18, 6.5, nt ? '#fffbe0' : '#e8eef8', ` stroke="${O}" stroke-width="1.6"`)).join('')).join('');
    far += fl(14) + fl(386) + k.haze(nt ? '#1a1844' : '#d4eefc', nt ? .2 : .26);
    /* wall with ads */
    let mid = k.rect(-80, 382, 560, 32, nt ? '#22304a' : '#2f4a7a') + k.L('M-80,382H480M-80,414H480', k.ink, 2.5);
    [['GUS’S MOPS', -40, '#ffd23a'], ['NO GEESE ON FIELD', 76, '#ff6a5a'], ['LOAF & ORDER', 244, '#ffe2ae'], ['BUNS!', 380, '#7ae07a']].forEach(([t, x, c], i) => { mid += k.L(`M${x + (i ? -10 : 110)},386V410`, '#fff', 1.4, ' opacity=".4"') + k.T(x + (i === 1 ? 82 : i === 2 ? 64 : 50), 405, t, 15, c, { sw:2.2 }); });
    /* field: mow stripes between receding yard lines */
    const g1 = nt ? '#2f6a48' : '#5cb85c', g2 = nt ? '#285e40' : '#4fa852', yT = 414, yB = 590, X = (xb, y) => r1(200 + (xb - 200) * (.36 + .64 * (y - yT) / (yB - yT)));
    mid += k.rect(-80, yT, 560, 330, g1); let st = '', yl = '', hs = '';
    for(let i = -6; i <= 6; i++){ const xb = 200 + i * 92; if(i % 2 === 0) st += `M${X(xb, yT)},${yT}L${X(xb + 92, yT)},${yT}L${X(xb + 92, yB)},${yB}L${X(xb, yB)},${yB}Z`; yl += `M${X(xb, yT)},${yT}L${X(xb, yB)},${yB}`; [470, 530].forEach(y => hs += `M${X(xb + 46, y) - 3},${y}h6`); }
    mid += k.F(st, g2) + k.L(yl, '#f4fbf0', 3, ' opacity=".9"') + k.L(hs, '#f4fbf0', 2, ' opacity=".8"');
    [[-92, '4 0'], [0, '5 0'], [92, '4 0']].forEach(([dx, t]) => mid += k.T(X(200 + dx + 46, 556), 562, t, 30, '#f4fbf0', { sw:0, a:.85, tf:`translate(0 562) scale(1 .5) translate(0 -562)` }));
    mid += k.rect(-80, yB, 560, 160, nt ? '#24523a' : '#4a9a4e') + k.rect(-80, yB - 4, 560, 9, '#f4fbf0') + k.L(`M-80,${yB - 4}H480`, '#2a1a33', 1, ' opacity=".2"');
    mid += k.haze(nt ? '#1a1844' : '#d4eefc', .07);
    /* near: team bench, the cooler, a helmet */
    let near = k.R(-70, 646, 230, 14, 4, '#c08a5a', { sw:2.6 }) + k.L('M-40,660V700M120,660V700', k.ink, 6) + k.L('M-40,660V700M120,660V700', '#8a6a5a', 3);
    near += k.P('M30,646Q28,618 52,616Q78,616 78,640L80,646Z', '#d8453a', { sw:2.6 }) + k.L('M66,630h18M66,638h18', '#ccd', 3) + k.L('M40,620q14,-6 30,6', '#fff', 2.4, ' opacity=".6"');
    near += k.R(352, 600, 64, 74, 10, '#ff8a2a', { sw:2.8 }) + k.R(346, 592, 76, 14, 5, '#f4fbf0', { sw:2.6 }) + k.T(384, 648, 'GOOSE', 14, '#fff', { sw:2.6 }) + k.T(384, 664, 'ADE', 14, '#fff', { sw:2.6 }) + k.R(410, 652, 12, 8, 2, '#f4fbf0', { sw:2, flat:true });
    near += k.rect(-80, 660, 560, 80, k.lg([[0, '#1a2a1a', 0], [1, '#1a2a1a', .28]]));
    return wrap('stadium', k, [far, mid, near], opts, { night:true });
  }

  /* ================= TERRY'S PIRATE RADIO SHACK ================= */
  function sceneRadio(opts){
    const k = kit(17);
    const foam = k.pat(24, 24, k.rect(0, 0, 24, 24, '#4c3a58') + k.F('M0,0L12,12L0,24Z M24,0L12,12L24,24Z', '#5a4668') + k.F('M0,0L12,12L24,0Z', '#66527a'), 'rotate(0)');
    let far = k.rect(-80, -40, 560, 520, foam) + k.rect(-80, -40, 560, 520, k.lg([[0, '#1a0f24', .35], [.5, '#1a0f24', 0], [1, '#1a0f24', .3]]));
    /* foil on the ceiling */
    far += k.F('M-80,-40H480V18L450,26L420,14L380,28L340,12L300,26L260,10L220,24L180,12L140,28L100,14L60,26L20,12L-20,24L-60,14L-80,20Z', '#cfd6e2') + k.L('M-60,4l30,8 40,-6 50,10 40,-8 60,6 50,-6 60,8 40,-6 50,6', '#9aa4b8', 1.6) + k.L('M-80,20L-60,14L-20,24L20,12L60,26L100,14L140,28L180,12L220,24L260,10L300,26L340,12L380,28L420,14L450,26L480,18', k.ink, 2.4);
    /* the board: cork surface x120–380, y90–330 left clear for the story's clues */
    far += k.rect(102, 74, 296, 274, '#1a0f24', ' opacity=".35" transform="translate(6 7)"') + k.R(102, 72, 296, 274, 8, '#8a5634', { sw:3, inner:k.L('M110,80h280M110,340h280', '#a8703e', 2) });
    const cork = k.pat(30, 30, k.rect(0, 0, 30, 30, '#cf9f68') + k.dot(5, 7, 1.4, '#b88850') + k.dot(19, 4, 1, '#e0b480') + k.dot(24, 18, 1.5, '#b88850') + k.dot(10, 22, 1.1, '#e0b480') + k.dot(15, 13, .9, '#a87a44'));
    far += k.R(118, 88, 264, 244, 3, cork, { flat:true, sw:2.4 }) + k.rect(118, 88, 264, 244, k.lg([[0, '#fff', .12], [1, '#4a2a1a', .14]], [0, 0, 1, 1]));
    far += k.T(250, 66, 'THE TRUTH (DRAFT 47)', 15, '#ffe9b0', { sw:2.6 });
    /* clippings + polaroids on the wall to the left, strung to the board */
    const clip = (x, y, w, h, rot, head) => `<g transform="rotate(${rot} ${x + w / 2} ${y + h / 2})">${k.R(x, y, w, h, 1, '#efe4c8', { sw:2, dx:-2, dy:-2 })}${k.T(x + w / 2, y + 15, head, 12, '#2a1a33', { sw:0 })}${k.L(Array.from({ length:Math.floor((h - 22) / 6) }, (_, i) => `M${x + 6},${y + 24 + i * 6}h${w - (i % 3 === 2 ? 22 : 12)}`).join(''), '#9a8e7a', 1.6)}</g>`;
    const pola = (x, y, rot, pic) => `<g transform="rotate(${rot} ${x + 24} ${y + 28})">${k.R(x, y, 48, 56, 1, '#fbf8ef', { sw:2, dx:-2, dy:-2 })}${k.rect(x + 5, y + 5, 38, 36, '#6a8aa8')}${pic(x + 24, y + 23)}</g>`;
    const goose = (x, y) => k.F(`M${x - 10},${y + 14}Q${x - 14},${y + 2} ${x - 2},${y + 2}Q${x + 2},${y - 6} ${x - 2},${y - 12}Q${x + 6},${y - 16} ${x + 8},${y - 10}L${x + 14},${y - 9}L${x + 7},${y - 6}Q${x + 4},${y} ${x + 8},${y + 4}Q${x + 14},${y + 14} ${x - 10},${y + 14}Z`, '#f4f0e8');
    const ufo = (x, y) => k.E(x, y + 2, 15, 5, '#c8ccd6', { sw:1.6, flat:true }) + k.E(x, y - 2, 7, 6, '#9fe0ff', { sw:1.6, flat:true }) + k.F(`M${x - 6},${y + 6}L${x - 14},${y + 18}H${x + 14}L${x + 6},${y + 6}Z`, '#fff6a0', ' opacity=".55"');
    far += clip(-30, 96, 92, 84, -6, 'GOOSE?!') + pola(10, 196, 8, goose) + clip(-36, 268, 84, 70, 4, 'WHO MOWED') + pola(58, 280, -10, ufo);
    far += pola(394, 110, 6, goose) + clip(400, 220, 70, 80, -4, 'NOON?');
    const pins = [[16, 100], [34, 200], [6, 272], [82, 284], [418, 114], [434, 222]];
    far += k.L('M16,100Q70,140 112,92M34,200Q80,240 112,330M82,284Q96,300 112,330M6,272Q60,250 112,210M418,114Q404,150 388,92M434,222Q400,280 388,330', '#e0302a', 2) + pins.map(([x, y]) => k.dot(x, y, 4, '#e0302a', ` stroke="${O}" stroke-width="1.5"`)).join('');
    [[112, 92], [388, 92], [112, 330], [388, 330], [112, 210]].forEach(([x, y]) => far += k.dot(x, y, 4.5, '#ffd23a', ` stroke="${O}" stroke-width="1.6"`));
    /* ON AIR */
    far += k.glow(56, 40, 80, '#ff3a2a', .55) + k.R(10, 22, 92, 36, 8, '#e8302a', { sw:2.8, shd:'#b81a1a' }) + k.T(56, 49, 'ON AIR', 22, '#fff6e0', { sw:0 }) + k.hl(26, 28, 10, 3, .5);
    far += k.haze('#2a1a33', .12);
    /* desk */
    let mid = k.rect(-80, 470, 560, 260, '#5a3a3a') + k.floor(540, 720, 6, 70, '#6c4636', '#62402f', { vy:300 });
    mid += `<ellipse cx="200" cy="628" rx="240" ry="66" fill="#a8473a"/><ellipse cx="200" cy="628" rx="210" ry="54" fill="none" stroke="#e0a03a" stroke-width="5" opacity=".7"/><ellipse cx="200" cy="628" rx="170" ry="40" fill="none" stroke="#7a2a30" stroke-width="4"/>`;
    mid += k.R(-70, 446, 540, 96, 0, '#6a4232', { sw:3, inner:k.L('M-70,470H470', '#7d5040', 3) }) + k.R(-80, 436, 560, 16, 4, '#8a5a3e', { sw:3 });
    mid += `<g transform="rotate(-6 60 500)">${k.R(30, 490, 50, 26, 3, '#ffd23a', { sw:2, flat:true })}${k.T(55, 508, 'NO', 12, '#e0302a', { sw:0 })}</g>` + k.R(300, 482, 70, 30, 14, '#4fc8ff', { sw:2, flat:true }) + k.T(335, 502, 'I ♥ AM', 12, '#fff', { sw:2 }) + k.dot(200, 500, 14, '#dfe5ee', ` stroke="${O}" stroke-width="2.2"`) + k.T(200, 505, '?', 14, '#e0302a', { sw:0 });
    /* mixing desk */
    mid += k.P('M106,438L124,398H276L294,438Z', '#3a3a4e', { sw:3 });
    let fd = ''; for(let i = 0; i < 8; i++){ const x = 134 + i * 18; fd += k.L(`M${x},${404}v26`, '#1a1424', 3) + k.R(x - 4, 410 + (i * 7) % 14, 8, 6, 1, ['#ff5e6e', '#ffd23a', '#7ae07a', '#4fc8ff'][i % 4], { sw:1.2, flat:true }); }
    mid += fd + k.dot(128, 432, 3, '#ff3a2a') + k.dot(272, 432, 3, '#7ae07a');
    /* lava lamp */
    mid += k.glow(52, 396, 60, '#ff7ad0', .45) + k.P('M40,436L46,400Q40,380 52,358Q64,380 58,400L64,436Z', '#ff8ad0', { sw:2.6, shd:'#d0509a' }) + k.E(50, 404, 5, 7, '#ffe23a', { sw:0, flat:true }) + k.E(55, 382, 3, 4, '#ffe23a', { sw:0, flat:true }) + k.R(36, 430, 32, 8, 2, '#c8ccd6', { sw:2.2, flat:true }) + k.P('M46,358L52,346L58,358Z', '#c8ccd6', { sw:2.2, flat:true });
    /* reel-to-reel */
    mid += k.R(308, 360, 84, 78, 5, '#8a8a9a', { sw:2.8 }) + k.dot(330, 386, 15, '#2a2438', ` stroke="${O}" stroke-width="2"`) + k.dot(370, 386, 15, '#2a2438', ` stroke="${O}" stroke-width="2"`) + k.dot(330, 386, 4, '#c8ccd6') + k.dot(370, 386, 4, '#c8ccd6') + k.L('M330,401L370,401', '#6a4a3a', 2) + k.R(318, 414, 64, 14, 2, '#3a3a4e', { sw:1.6, flat:true });
    /* the mic on its boom, wrapped in foil, obviously */
    mid += k.L('M200,438V386', '#3a3448', 6) + k.L('M200,438V386', '#6a6478', 2.4) + k.E(200, 438, 18, 5, '#3a3448', { sw:2.4, flat:true }) + `<g transform="rotate(-12 200 366)">${k.R(188, 346, 24, 40, 12, '#dfe5ee', { sw:2.8, inner:k.L('M190,356l8,4 8,-4M190,368l10,4 8,-6', '#9aa4b8', 1.4) })}</g>`;
    mid += k.L('M120,440q-6,30 -40,40t-60,50M300,440q20,30 60,26t70,40', '#2a2438', 3.4);
    /* near: speaker stack, cassette heap, pizza box, foil ball */
    let near = k.R(-66, 430, 92, 290, 6, '#3a3040', { sw:3 }) + k.dot(-20, 520, 32, '#1a1424', ` stroke="${O}" stroke-width="2.4"`) + k.dot(-20, 520, 11, '#5a5068') + k.dot(-20, 620, 26, '#1a1424', ` stroke="${O}" stroke-width="2.4"`) + k.dot(-20, 620, 9, '#5a5068');
    near += k.R(-10, 410, 30, 22, 2, '#dfe5ee', { sw:2.2, inner:k.L('M-8,418l10,-4 10,6 8,-4', '#9aa4b8', 1.4) });
    [['#f04e6e', 10], ['#4fc8ff', 4], ['#ffd23a', 14], ['#7ae07a', 6]].forEach(([c, dx], i) => near += k.R(36 + dx, 672 - i * 12, 44, 12, 2, c, { sw:2, flat:true }) + k.dot(50 + dx, 678 - i * 12, 2, O) + k.dot(66 + dx, 678 - i * 12, 2, O));
    near += `<g transform="rotate(-8 360 676)">${k.R(316, 660, 110, 26, 3, '#e8d6b0', { sw:2.6 })}${k.T(371, 680, 'PIZZA', 14, '#d8453a', { sw:0 })}</g>` + k.E(290, 684, 13, 12, '#dfe5ee', { sw:2.4, inner:k.L('M280,680l8,-6 6,8 8,-4', '#9aa4b8', 1.4) });
    near += k.rect(-80, 660, 560, 80, k.lg([[0, '#1a0f24', 0], [1, '#1a0f24', .35]]));
    return wrap('radio', k, [far, mid, near], opts);
  }

  /* ================= DOC TOCK'S CLOCK TOWER ================= */
  function sceneClocktower(opts){
    const k = kit(19), cx = 200, cy = 220, R = 168;
    const brick = k.pat(40, 20, k.rect(0, 0, 40, 20, '#6e4a40') + k.L('M0,.5H40M0,10.5H40M20,0V10M0,10V20M40,10V20', '#5a3a34', 1.4));
    let far = k.rect(-80, -40, 560, 540, brick);
    far += k.glow(cx, cy, 300, '#ffd27a', .55);
    /* the clock face from behind: glowing glass, iron ring, backwards numerals */
    far += k.dot(cx, cy, R + 14, '#3a2630') + `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${k.rg([[0, '#fff6d6'], [.7, '#ffe2a0'], [1, '#f0b860']])}"/>`;
    far += k.L(k.ep(cx, cy, R, R) + k.ep(cx, cy, R * .66, R * .66), '#3a2630', 7) + k.L(k.ep(cx, cy, R * .86, R * .86), '#3a2630', 2.4, ' opacity=".5"');
    let sp = '', nums = ''; const RN = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    for(let i = 0; i < 12; i++){ const a = -PI / 2 - i * PI / 6, x = r1(cx + R * .78 * Math.cos(a)), y = r1(cy + R * .78 * Math.sin(a)); sp += `M${r1(cx + R * .66 * Math.cos(a))},${r1(cy + R * .66 * Math.sin(a))}L${r1(cx + R * Math.cos(a))},${r1(cy + R * Math.sin(a))}`; nums += `<text transform="translate(${x} ${y + 8}) scale(-1 1)">${RN[i]}</text>`; }
    far += k.L(sp, '#3a2630', 4) + `<g font-family="${LIL}" font-size="22" fill="#5a3a3a" text-anchor="middle" opacity=".7">${nums}</g>`;
    /* the hands, seen as shadows */
    far += k.L(`M${cx},${cy}L${cx + 70},${cy - 90}`, '#3a2630', 10) + k.L(`M${cx},${cy}L${cx - 110},${cy + 30}`, '#3a2630', 6) + k.dot(cx, cy, 14, '#3a2630');
    /* god rays */
    far += `<path d="M90,150L-40,520H140Z M170,120L150,520H300Z M280,160L280,520H460Z" fill="${k.lg([[0, '#fff2c0', .45], [1, '#fff2c0', 0]])}"/>`;
    /* cuckoo clocks */
    const cuckoo = (x, y, c) => k.P(`M${x - 24},${y}L${x},${y - 24}L${x + 24},${y}Z`, '#5a3226', { sw:2.4 }) + k.R(x - 18, y, 36, 40, 2, c, { sw:2.4 }) + k.dot(x, y + 18, 10, '#f5e6c8', ` stroke="${O}" stroke-width="2"`) + k.L(`M${x},${y + 18}v-7M${x},${y + 18}h5`, O, 1.6) + k.L(`M${x - 6},${y + 40}v36M${x + 6},${y + 40}v24`, '#c89a3a', 1.6) + k.dot(x - 6, y + 80, 4, '#c89a3a') + k.dot(x + 6, y + 68, 4, '#c89a3a');
    far += cuckoo(16, 40, '#8a5a3a') + cuckoo(384, 332, '#7a4a3a') + `<g>${k.L('M384,340v-16', '#5a3226', 2)}${k.E(392, 318, 9, 6, '#ffd23a', { sw:2, flat:true })}${k.F('M400,316l8,2 -8,3Z', '#ff8a2a')}</g>` + k.T(410, 300, 'CUCKOO!', 11, '#fff', { sw:2.2, font:BAN });
    far += k.haze('#3a2630', .14);
    /* floor */
    let mid = k.rect(-80, 452, 560, 290, '#7a5038') + k.floor(452, 720, 8, 52, '#8a5a3e', '#7e5238', { vy:260, pw:1.3 });
    mid += k.rect(-80, 446, 560, 12, '#4a2e26') + k.L('M-80,446H480M-80,458H480', k.ink, 2.4);
    mid += `<path d="M90,452L-40,720H160L150,452Z M170,452L150,720H310L300,452Z" fill="#ffe2a0" opacity=".18"/>`;
    /* gears */
    mid += k.gear(-6, 300, 116, 18, '#c8963a', { rot:6 }) + k.gear(96, 140, 54, 11, '#b98a3a', { rot:12 }) + k.gear(404, 210, 92, 15, '#d0a040', { rot:4 }) + k.gear(330, 384, 46, 10, '#b88436', { rot:9 });
    mid += k.L('M-6,300L96,140M404,210L330,384', '#4a3030', 8) + k.L('M-6,300L96,140M404,210L330,384', '#8a6a5a', 3);
    /* ladder */
    let rungs = ''; for(let i = 0; i < 11; i++){ const t = i / 11; rungs += `M${r1(74 + 50 * t)},${r1(452 - 380 * t)}L${r1(108 + 50 * t)},${r1(452 - 380 * t)}`; }
    mid += k.L('M64,456L118,60M114,456L168,60', '#5a3226', 9) + k.L('M64,456L118,60M114,456L168,60', '#a06a3e', 4.5) + k.L(rungs, '#a06a3e', 4) + k.L(rungs, k.ink, 1, ' opacity=".4"');
    /* workbench with a disassembled alarm clock */
    mid += k.R(250, 404, 160, 14, 3, '#9a6a42', { sw:2.6 }) + k.L('M262,418V452M396,418V452', '#5a3226', 6) + k.dot(296, 392, 12, '#e0473c', ` stroke="${O}" stroke-width="2.2"`) + k.dot(296, 392, 7, '#fff6e0') + k.L('M286,380l-6,-6M306,380l6,-6', O, 3) + k.dot(330, 400, 4, '#c8963a') + k.dot(344, 398, 3, '#c8963a') + k.L('M350,404l10,-14 8,10', '#c8ccd6', 2);
    mid += k.haze('#3a2630', .06);
    /* near: a foreground gear, the pendulum chain */
    let near = k.gear(-26, 700, 86, 14, '#8a6030', { rot:3, hole:'#2a1a20' }) + k.gear(440, 680, 60, 11, '#7a5430', { rot:8, hole:'#2a1a20' });
    let ch = ''; for(let y = -10; y < 380; y += 14) ch += `M424,${y}v9`; near += k.L(ch, '#a88a5a', 5) + k.L(ch, k.ink, 1.4, ' opacity=".5"') + k.P('M414,380h20l4,56h-28Z', '#c8963a', { sw:2.6 });
    for(let i = 0; i < 18; i++) near += k.dot(80 + k.rnd() * 260, 140 + k.rnd() * 340, 1 + k.rnd() * 1.6, '#fff2c0', ' opacity=".7"');
    near += k.rect(-80, 650, 560, 90, k.lg([[0, '#1a0f14', 0], [1, '#1a0f14', .35]]));
    return wrap('clocktower', k, [far, mid, near], opts);
  }

  /* ================= THE GATES OF A RIVAL TOWN ================= */
  function sceneRival(opts){
    const k = kit(23), c0 = isHex(opts.col?.[0]) ? opts.col[0] : '#3a6ad0', c1 = isHex(opts.col?.[1]) ? opts.col[1] : '#ffd23a', name = String(opts.name || 'RIVALVILLE').toUpperCase().slice(0, 26);
    let far = k.sky('#58aeea', '#e6f6ff', '#a2d8f6') + k.glow(330, 90, 110, '#fff6c0', .5) + k.dot(330, 90, 28, '#fff6cf') + k.cloud(-30, 130, 140, 40, '#ffffff') + k.cloud(230, 200, 120, 34, '#f4fbff');
    far += k.F('M-80,360Q40,320 140,346Q240,310 340,340Q420,320 480,336V440H-80Z', '#9cc9b0');
    /* their skyline beyond the gate, in their colours (washed out by distance) */
    const t0 = mx(c0, '#c8dcea', .55), t1 = mx(c1, '#c8dcea', .55);
    far += k.R(130, 330, 40, 80, 0, mx('#e8dcd0', '#c8dcea', .4), { sw:2, ink:'#7a7a9a' }) + k.P('M126,332L150,300L174,332Z', t0, { sw:2, ink:'#7a7a9a' }) + k.R(240, 316, 34, 94, 0, mx('#d8d0e0', '#c8dcea', .4), { sw:2, ink:'#7a7a9a' }) + k.P('M236,318L257,282L278,318Z', t1, { sw:2, ink:'#7a7a9a' });
    far += k.L('M196,410V300M216,410V300', '#7a7a9a', 3) + k.E(206, 286, 30, 22, t0, { sw:2, ink:'#7a7a9a' }) + k.L('M178,286h56', t1, 4);
    far += k.haze('#e6f4fc', .28);
    /* grass, road */
    let mid = k.rect(-80, 420, 560, 320, '#8ec46e') + k.F('M-80,420Q200,404 480,420V440H-80Z', '#7ab45e');
    mid += k.P('M176,420H224L420,740H-20Z', '#d8c4a0', { sw:0, dx:0, dy:0, shd:'#d8c4a0', inner:k.F('M176,420H200L120,740H-20Z', '#e4d2b0') });
    mid += k.L('M176,420L-20,740M224,420L420,740', '#a48e6a', 3) + k.L('M200,428V452M200,472V506M200,530V580M200,610V680', '#fff6d8', 6);
    /* fences in the home colours */
    const fence = (x0, x1) => { let s = k.R(x0, 404, x1 - x0, 7, 2, c1, { sw:2, flat:true }) + k.R(x0, 428, x1 - x0, 7, 2, c1, { sw:2, flat:true }); for(let x = x0 + 4; x < x1 - 8; x += 18) s += k.P(`M${x},446V400L${x + 6},392L${x + 12},400V446Z`, (x / 18 | 0) % 2 ? c0 : '#f7f1e6', { sw:2.2, dx:-2, dy:-2 }); return s; };
    mid += fence(-70, 48) + fence(352, 470);
    /* pillars + flags */
    const pillar = x => k.R(x, 200, 52, 250, 2, '#e3d6c4', { sw:3, dx:-7, dy:-5, inner:k.L(`M${x},250h52M${x},300h52M${x},350h52M${x},400h52M${x + 26},200v50M${x + 14},250v50M${x + 38},300v50M${x + 22},350v50M${x + 30},400v50`, '#c8b8a4', 2) }) + k.R(x - 6, 188, 64, 16, 3, '#cfc0aa', { sw:3 }) + k.E(x + 26, 178, 14, 12, c1, { sw:2.8 }) + k.R(x - 6, 438, 64, 14, 3, '#cfc0aa', { sw:3 });
    const flag = (x, dir) => k.L(`M${x},170V64`, '#5a4a5a', 4) + k.P(`M${x},68Q${x + dir * 30},56 ${x + dir * 60},70Q${x + dir * 52},86 ${x + dir * 62},104Q${x + dir * 30},92 ${x},100Z`, c0, { sw:2.6, inner:k.F(`M${x},82Q${x + dir * 30},72 ${x + dir * 60},86L${x + dir * 62},94Q${x + dir * 30},82 ${x},90Z`, c1) }) + k.dot(x, 62, 5, c1, ` stroke="${O}" stroke-width="2"`);
    mid += flag(74, -1) + flag(326, 1) + pillar(48) + pillar(300);
    /* the banner arch, the name riding the curve */
    const pid = k.id(), sz = Math.min(36, Math.round(300 / Math.max(6, name.length) * 1.55));
    k.defs.push(`<path id="${pid}" d="M40,${206 + sz * .28}Q200,${150 + sz * .28} 360,${206 + sz * .28}"/>`);
    mid += k.P('M30,180Q200,120 370,180L370,226Q200,168 30,226Z', c0, { sw:3.2, dx:-4, dy:-6 }) + k.L('M34,186Q200,128 366,186M34,220Q200,162 366,220', c1, 4);
    mid += `<text font-family="${LIL}" font-size="${sz}" fill="#fffaf0" stroke="${O}" stroke-width="${r1(sz * .18)}" paint-order="stroke" stroke-linejoin="round" letter-spacing="1"><textPath href="#${pid}" startOffset="50%" text-anchor="middle">${esc(name)}</textPath></text>`;
    /* WELCOME board hanging under the arch */
    mid += k.L('M150,192L156,236M250,192L244,236', '#5a4a5a', 2.4) + k.R(130, 232, 140, 52, 8, '#fff6e2', { sw:3 }) + k.T(200, 260, 'WELCOME', 24, c0, { sw:3.6 }) + k.T(200, 277, 'pop. 3,214 & one goose', 10, '#6a5a6a', { sw:0, font:BAN, ls:.6 });
    mid += k.haze('#e6f4fc', .06);
    /* near: bushes and a mailbox */
    const bush = (x, y, w, c) => k.P(`M${x},${y}Q${x - 6},${y - w * .5} ${x + w * .25},${y - w * .55}Q${x + w * .4},${y - w * .9} ${x + w * .65},${y - w * .6}Q${x + w * 1.02},${y - w * .58} ${x + w},${y}Z`, c, { sw:2.8 });
    let near = bush(-60, 704, 130, '#5aa05a') + bush(350, 712, 120, '#4f9652') + k.L('M372,640V700', '#6a4a3a', 6) + k.R(352, 610, 44, 32, 14, c0, { sw:2.8 }) + k.R(392, 600, 4, 22, 1, c1, { sw:1.6, flat:true });
    near += k.rect(-80, 660, 560, 80, k.lg([[0, '#1a3a1a', 0], [1, '#1a3a1a', .22]]));
    return wrap('rival', k, [far, mid, near], opts);
  }

  /* ================= THE LOCKER ROOM ================= */
  function sceneLocker(opts){
    const k = kit(29);
    const block = k.pat(48, 24, k.rect(0, 0, 48, 24, '#b9d4cc') + k.L('M0,.5H48M0,12.5H48M24,0V12M0,12V24M48,12V24', '#a2c0b8', 1.6));
    let far = k.rect(-80, -40, 560, 520, block) + k.rect(-80, 166, 560, 18, '#d8453a') + k.rect(-80, 184, 560, 6, '#ffd23a') + k.L('M-80,166H480M-80,190H480', k.ink, 2);
    /* whiteboard */
    far += k.R(100, 22, 200, 132, 6, '#c8ccd6', { sw:3 }) + k.R(108, 30, 184, 116, 3, '#f6f8f4', { sw:0, shd:'#e4e8ea' });
    far += k.L('M124,58l10,10m0,-10l-10,10M124,98l10,10m0,-10l-10,10M154,116l10,10m0,-10l-10,10', '#d8453a', 3) + k.L(k.ep(214, 64, 6, 6) + k.ep(240, 86, 6, 6) + k.ep(214, 112, 6, 6) + k.ep(266, 70, 6, 6), '#3a6ad0', 3);
    far += k.L('M134,66Q180,40 206,62M134,104Q178,98 232,88M166,120Q220,140 262,76', '#2a2a3a', 2.2) + k.L('M200,58l6,4 -7,2M226,86l6,2 -6,4M258,80l4,-6 2,8', '#2a2a3a', 2.2);
    far += k.T(272, 138, 'WIN', 13, '#3a6ad0', { sw:0, tf:'rotate(-8 272 138)' }) + k.R(240, 30, 52, 30, 2, '#ffe86a', { sw:1.6, flat:true, tf:'rotate(5 266 45)' }) + k.T(266, 44, 'DO NOT', 8, '#2a2a3a', { sw:0, tf:'rotate(5 266 45)' }) + k.T(266, 54, 'ERASE -T', 8, '#2a2a3a', { sw:0, tf:'rotate(5 266 45)' });
    /* clock and pennant */
    far += k.dot(40, 80, 26, '#fff8ee', ` stroke="${O}" stroke-width="3"`) + k.L('M40,80V64M40,80l10,6', O, 2.6) + k.P('M330,50L410,70L330,96Z', '#d8453a', { sw:2.6 }) + k.T(356, 78, 'HMH', 13, '#ffd23a', { sw:2, tf:'rotate(8 356 78)' });
    far += k.haze('#e8f4f0', .12);
    /* lockers */
    const names = ['DOC', 'BIFF', 'TERRY', 'GUS', 'GERALD', 'TIMMY', 'MAUDE', '???', 'SPARE'];
    let mid = k.rect(-80, 200, 560, 260, '#2a2a3e');
    names.forEach((nm, i) => { const x = -66 + i * 58, c = i % 2 ? '#4a7cb0' : '#4f86ba';
      mid += k.R(x, 204, 56, 250, 2, c, { sw:2.6, dx:-4, dy:-3 }) + k.L(`M${x + 12},230h32M${x + 12},236h32M${x + 12},242h32M${x + 12},398h32M${x + 12},404h32`, sh(c, -.2), 2) + k.R(x + 10, 256, 36, 14, 2, '#f4ecd8', { sw:1.6, flat:true }) + k.T(x + 28, 267, nm, nm.length > 5 ? 8.5 : 10.5, '#2a1a33', { sw:0 }) + k.R(x + 42, 300, 6, 24, 2, '#c8ccd6', { sw:1.4, flat:true }); });
    /* Terry's locker hangs open: foil everywhere */
    mid += k.R(50, 206, 52, 246, 1, '#1a1424', { sw:2, flat:true }) + k.P('M60,240L76,206L92,240Z', '#dfe5ee', { sw:2 }) + k.R(58, 290, 36, 50, 3, '#dfe5ee', { sw:2, inner:k.L('M60,300l10,6 8,-8 10,6', '#9aa4b8', 1.4) }) + k.L('M60,360q16,20 30,0', '#e0302a', 2) + k.P('M30,206L48,214V446L30,452Z', '#5a8ec2', { sw:2.4 }) + k.R(56, 212, 40, 14, 2, '#f4ecd8', { sw:1.6, flat:true }) + k.T(76, 223, 'TERRY', 9.5, '#2a1a33', { sw:0 });
    mid += k.L('M120,452L156,290', '#c8a070', 4) + k.P('M106,452l6,-30h22l8,30Z', '#efe6d2', { sw:2.2 }); // Gus's mop, leaning on his locker
    mid += k.rect(-80, 452, 560, 10, '#1a1424') + k.floor(460, 720, 7, 64, '#c8cfd8', '#b2bcc8', { vy:240, grout:'#9aa4b4' });
    /* bench */
    mid += k.R(-70, 480, 540, 16, 4, '#c08a5a', { sw:2.8 }) + k.L('M-20,496V530M120,496V530M280,496V530M420,496V530', k.ink, 7) + k.L('M-20,496V530M120,496V530M280,496V530M420,496V530', '#8a8a9a', 3);
    mid += k.R(130, 466, 60, 16, 6, '#fff8ee', { sw:2.2, flat:true }) + k.L('M136,474h48', '#d8453a', 3);
    /* water cooler */
    mid += k.R(352, 392, 52, 62, 4, '#eef0f4', { sw:2.6 }) + k.P('M356,392Q352,340 378,334Q404,340 400,392Z', '#7ac8f0', { sw:2.6, shd:'#4a9ad0', inner:k.hl(370, 352, 6, 12, .45) }) + k.R(372, 412, 12, 8, 2, '#3a6ad0', { sw:1.6, flat:true }) + k.L('M366,334V324h24v10', k.ink, 2.4);
    mid += k.haze('#e8f4f0', .05);
    let near = k.P('M-40,690Q-44,640 0,636Q40,634 44,670L46,690Z', '#d8453a', { sw:2.8 }) + k.L('M18,650h30M18,660h30', '#c8ccd6', 3) + k.F('M-6,648q14,-8 28,0', 'none') + k.L('M-20,648q20,-10 40,0', '#fff', 2.6, ' opacity=".5"');
    near += k.P('M330,690L338,630H410L418,690Z', '#e0b030', { sw:2.8 }) + k.L('M352,632L380,520', '#c8a070', 5) + k.L('M326,662h96', sh('#e0b030', -.2), 2.4);
    near += k.F('M150,696q20,-14 44,-6q-6,10 -44,6Z', '#fff', ` stroke="${O}" stroke-width="2"`) + k.rect(-80, 660, 560, 80, k.lg([[0, '#1a2a3a', 0], [1, '#1a2a3a', .25]]));
    return wrap('locker', k, [far, mid, near], opts);
  }

  /* ================= FLASHBACK: THE GREAT GOOSE INCIDENT (sepia) ================= */
  function sceneFlashback(opts){
    const k = kit(31); k.ink = '#3a2414';
    const S = ['#f2e2bc', '#dcc298', '#b8955e', '#8a6a3e', '#5e4426', '#3a2414'];
    let far = k.sky(S[2], S[0], S[1]);
    far += k.cloud(-60, 90, 200, 60, S[1], { shd:S[2] }) + k.cloud(160, 70, 260, 70, S[1], { shd:S[2] });
    /* wooden bleachers with a sepia crowd */
    const cr = k.pat(80, 20, k.rect(0, 0, 80, 20, S[3]) + Array.from({ length:10 }, (_, i) => `<path d="M${i * 8},20Q${i * 8},${12 + (i * 3) % 4} ${i * 8 + 4},${12 + (i * 3) % 4}Q${i * 8 + 8},${12 + (i * 3) % 4} ${i * 8 + 8},20Z" fill="${S[i % 2 ? 4 : 2]}"/><circle cx="${i * 8 + 4}" cy="${8 + (i * 3) % 4}" r="3" fill="${S[i % 3 ? 1 : 2]}"/>`).join(''));
    far += k.F('M-80,250L480,250V400H-80Z', cr) + k.L('M-80,250H480M-80,290H480M-80,330H480M-80,370H480', S[5], 2.4, ' opacity=".6"') + k.F('M-80,236H480V252H-80Z', S[4]);
    /* the scoreboard, frozen forever */
    far += k.L('M120,160V250M280,160V250', S[5], 8) + k.R(70, 40, 260, 124, 4, S[4], { sw:3 }) + k.T(200, 64, 'HOME OF THE HEIGHTS', 12, S[0], { sw:0, ls:1 });
    far += k.T(130, 92, 'HEIGHTS', 16, S[0], { sw:0 }) + k.T(270, 92, 'SNOBS', 16, S[0], { sw:0 });
    far += k.R(106, 100, 48, 34, 2, S[0], { sw:2, flat:true }) + k.T(130, 128, '21', 28, S[5], { sw:0 }) + k.R(246, 100, 48, 34, 2, S[0], { sw:2, flat:true }) + k.T(270, 128, '24', 28, S[5], { sw:0 });
    far += k.R(170, 106, 60, 26, 2, S[5], { sw:2, flat:true }) + k.T(200, 126, '0:01', 20, '#f8e0a0', { sw:0 }) + k.T(200, 156, 'QTR 4', 11, S[1], { sw:0 });
    far += k.L('M40,250V60M360,250V60', S[5], 5) + k.R(20, 40, 40, 24, 3, S[4], { sw:2.4, flat:true }) + k.R(340, 40, 40, 24, 3, S[4], { sw:2.4, flat:true }) + k.glow(40, 52, 50, '#fff6d0', .5) + k.glow(360, 52, 50, '#fff6d0', .5);
    far += k.haze(S[0], .22);
    /* muddy field */
    let mid = k.rect(-80, 398, 560, 340, S[2]) + k.rect(-80, 398, 560, 340, k.lg([[0, S[3], .5], [1, S[3], 0]]));
    let yl = ''; for(let i = -5; i <= 5; i++){ const xb = 200 + i * 110; yl += `M${r1(200 + (xb - 200) * .4)},400L${xb},740`; } mid += k.L(yl, S[0], 3, ' opacity=".55"');
    mid += k.F('M60,470q60,-12 120,0q-60,14 -120,0Z M230,560q70,-14 150,0q-70,16 -150,0Z M-40,600q60,-10 110,0q-55,12 -110,0Z', S[1], ' opacity=".7"');
    /* THE GOOSE. alone. holding the ball. */
    mid += `<g transform="translate(200 518)">${k.F('M-22,-24Q-34,-44 -10,-48Q18,-52 32,-34Q38,-24 28,-18Q8,-10 -16,-16Z', S[5])}${k.L('M-8,-44Q-22,-58 -14,-72Q-8,-82 -18,-86', S[5], 9)}${k.dot(-19, -88, 7.5, S[5])}${k.F('M-24,-92L-38,-88L-25,-84Z', S[5])}${k.E(-44, -86, 10, 6.5, S[4], { flat:true, sw:2.4, tf:'rotate(-20 -44 -86)' })}${k.L('M-49,-86h10', S[1], 1.6)}${k.L('M-2,-16L-5,0M8,-16L10,0M-11,0h10M5,0h10', S[5], 3)}</g>`;
    mid += `<ellipse cx="204" cy="520" rx="30" ry="5" fill="${S[5]}" opacity=".3"/>`;
    mid += k.haze(S[0], .06);
    /* near: rain, film scratches, vignette */
    let near = k.rain(140, S[0], .5, 40, -6, 1.8);
    near += k.L('M88,-10V720M310,-10V420', S[0], 1.2, ' opacity=".35"') + k.L('M262,200V720', S[5], .9, ' opacity=".25"');
    for(let i = 0; i < 26; i++) near += k.dot(k.rnd() * 400, k.rnd() * 700, .8 + k.rnd() * 1.6, k.rnd() > .5 ? S[5] : S[0], ' opacity=".45"');
    near += `<rect x="-80" y="-40" width="560" height="780" fill="${k.rg([[.55, S[5], 0], [1, S[5], .6]], .5, .5, .75)}"/>`;
    return wrap('flashback', k, [far, mid, near], opts);
  }

  /* ================= HOITY-TOITY HILLS MANOR ================= */
  function sceneMansion(opts){
    const k = kit(37), gold = '#e0b040';
    const dam = k.pat(40, 48, k.rect(0, 0, 40, 48, '#6a2a3e') + k.F('M20,8Q28,16 20,24Q12,16 20,8Z M0,32Q8,40 0,48Q-8,40 0,32Z M40,32Q48,40 40,48Q32,40 40,32Z', '#7a3448'));
    let far = k.rect(-80, -40, 560, 520, dam);
    /* wainscot + gold trim */
    far += k.rect(-80, 340, 560, 120, '#4a1e2c') + k.L('M-80,340H480M-80,348H480', gold, 3) + [-60, 20, 100, 180, 260, 340, 420].map(x => k.R(x, 362, 66, 80, 3, '#56243a', { sw:2, ink:'#c8983a', flat:true })).join('');
    /* portraits */
    const frame = (x, y, w, h, bg, art, plaque) => k.R(x - 12, y - 12, w + 24, h + 24, 4, gold, { sw:3, inner:k.L(k.rp(x - 6, y - 6, w + 12, h + 12, 2), '#b8862a', 2) }) + k.rect(x, y, w, h, bg) + art + k.L(k.rp(x, y, w, h), O, 2.4) + (plaque ? k.R(x + w / 2 - 42, y + h + 18, 84, 18, 3, gold, { sw:2, flat:true }) + k.T(x + w / 2, y + h + 31, plaque, 9.5, '#4a1e2c', { sw:0 }) : '');
    const lord = k.P('M24,250Q20,200 56,196Q92,200 88,250Z', '#2a3a5a', { sw:2.4 }) + k.E(56, 168, 22, 26, '#f0d0b0', { sw:2.4 }) + k.L('M44,162h8M60,160h8', O, 2.4) + k.dot(64, 162, 6, 'none', ` stroke="${gold}" stroke-width="2"`) + k.L('M70,166q6,14 2,30', gold, 1.4) + k.L('M50,182q6,3 12,0', O, 2) + k.P('M34,154Q36,130 56,132Q78,130 80,154Q70,146 56,148Q42,146 34,154Z', '#f4f0e6', { sw:2.2 }) + k.F('M44,196l12,10 12,-10Z', '#fff');
    const lady = k.P('M326,250Q322,206 356,202Q392,206 388,250Z', '#5a7a4a', { sw:2.4 }) + k.P('M334,160Q326,100 356,92Q386,100 378,160Z', '#c8a8d8', { sw:2.4 }) + k.E(356, 176, 20, 24, '#f0d0b0', { sw:2.4 }) + k.L('M346,174q5,-3 9,0M360,174q5,-3 9,0M350,190q6,-2 12,0', O, 2) + k.dot(352, 92, 4, '#ff7a9a');
    far += frame(26, 134, 60, 118, '#4a4060', `<g transform="translate(0 0)">${lord}</g>`, 'LORD SNOOT III') + frame(324, 134, 64, 118, '#3a4a4a', lady, 'LADY HAUGHT');
    /* the centrepiece: a goose in a powdered wig */
    let gz = k.P('M150,300Q148,240 200,234Q252,240 250,300Z', '#6a2a8a', { sw:2.6 }) + k.F('M178,238l22,22 22,-22Z', '#fff', ` stroke="${O}" stroke-width="2"`);
    [[160, 150], [156, 176], [160, 202], [240, 150], [244, 176], [240, 202], [176, 122], [200, 114], [224, 122]].forEach(([x, y]) => gz += k.E(x, y, 16, 14, '#f4f0ea', { sw:2.4, dx:-3, dy:-3, shd:'#cfc6d6' }));
    gz += k.P('M188,236Q182,200 186,180Q178,150 200,140Q222,150 214,180Q218,200 212,236Z', '#f4f4f0', { sw:2.6, shd:'#d0ccd8' }) + k.P('M200,166L230,174L200,182Z', '#f09030', { sw:2.4 }) + k.dot(193, 160, 3.2, O) + k.L('M186,152q6,-4 12,0', O, 2.4) + k.dot(205, 160, 5, 'none', ` stroke="${gold}" stroke-width="1.8"`) + k.L('M192,232q8,8 16,0', '#e0d8e8', 4);
    far += frame(140, 104, 120, 198, '#2a4a5a', gz, 'HIS GRACE, THE GOOSE');
    far += k.haze('#3a1a2a', .12);
    /* floor: marble checker + red runner */
    let mid = k.rect(-80, 456, 560, 290, '#efe6dc') + k.floor(460, 720, 7, 72, '#efe6dc', '#8a7a92', { vy:200, pw:1.4 }) + k.rect(-80, 456, 560, 8, '#2a1420');
    mid += k.F('M172,464H228L300,740H100Z', '#a8283a') + k.L('M178,464L112,740M222,464L288,740', gold, 3);
    /* pedestal with bust */
    mid += k.R(12, 380, 44, 80, 2, '#e8e0e8', { sw:2.6 }) + k.R(6, 372, 56, 12, 2, '#d8d0dc', { sw:2.4 }) + k.E(34, 352, 15, 18, '#e8e0e8', { sw:2.4 }) + k.P('M18,372Q20,358 34,360Q48,358 50,372Z', '#e8e0e8', { sw:2.4 }) + k.L('M40,350l12,2', O, 2);
    /* chandelier */
    let ch = k.L('M200,-40V24', '#8a6a2a', 3) + k.P('M140,40Q200,70 260,40Q240,66 200,72Q160,66 140,40Z', gold, { sw:2.6 }) + k.E(200, 28, 14, 8, gold, { sw:2.4 });
    [140, 170, 200, 230, 260].forEach((x, i) => { const y = i % 4 ? 54 : 40; ch += k.glow(x, y - 16, 26, '#ffe8a0', .6) + k.R(x - 3, y - 16, 6, 14, 1, '#fff8ea', { sw:1.4, flat:true }) + k.F(`M${x},${y - 26}q4,6 0,9q-4,-3 0,-9Z`, '#ffd23a'); });
    for(let i = 0; i < 9; i++) ch += k.L(`M${150 + i * 12.5},${54 + Math.abs(4 - i) * -2}v${14 + (i % 2) * 8}`, '#d8ecff', 2) + k.dot(150 + i * 12.5, 70 + (i % 2) * 8 + Math.abs(4 - i) * -2, 2.6, '#eaf6ff', ` stroke="${O}" stroke-width="1"`);
    mid += ch + k.haze('#3a1a2a', .04);
    /* near: velvet curtains */
    const curtain = (x, dir) => { const xe = x + dir * 60; return k.P(`M${x - dir * 30},-40H${xe}Q${x + dir * 26},200 ${x + dir * 14},300Q${x + dir * 44},330 ${x + dir * 28},560H${x - dir * 30}Z`, '#a01e34', { sw:3, dx:dir * -6, inner:k.L(`M${x},${-40}Q${x + dir * 10},200 ${x + dir * 4},300M${x + dir * 30},-40Q${x + dir * 30},180 ${x + dir * 16},296M${x + dir * 14},320Q${x + dir * 20},450 ${x + dir * 8},560`, '#7a1428', 3) }) + k.R(x + dir * 14 - 16, 296, 32, 14, 6, gold, { sw:2.4 }) + k.L(`M${x + dir * 14},310v26`, gold, 3) + k.P(`M${x + dir * 14 - 8},336h16l4,20h-24Z`, gold, { sw:2.2 }); };
    let near = curtain(-6, 1) + curtain(406, -1) + k.P('M-80,-40H480V30Q440,58 400,30Q360,58 320,30Q280,58 240,30Q200,58 160,30Q120,58 80,30Q40,58 0,30Q-40,58 -80,30Z', '#8a1a2e', { sw:3, inner:k.L('M-80,22Q-40,50 0,22Q40,50 80,22Q120,50 160,22Q200,50 240,22Q280,50 320,22Q360,50 400,22Q440,50 480,22', gold, 3) });
    near += k.rect(-80, 650, 560, 90, k.lg([[0, '#1a0a14', 0], [1, '#1a0a14', .3]]));
    return wrap('mansion', k, [far, mid, near], opts);
  }

  /* ================= THE HEIGHTS AT NIGHT (25 o'clock) ================= */
  function sceneNight(opts){
    const k = kit(41);
    let far = k.sky('#080a26', '#5a4688', '#22225a') + k.stars(70, 340);
    far += k.glow(286, 176, 220, '#fff2c8', .32) + k.E(286, 176, 104, 104, '#fff1cc', { sw:0, dx:-10, dy:-10, shd:'#e6d4a6' }) + k.dot(250, 150, 16, '#ead8aa') + k.dot(320, 214, 22, '#ead8aa') + k.dot(318, 136, 9, '#ead8aa') + k.dot(262, 222, 7, '#ead8aa');
    /* Night League floodlights on the horizon */
    const fl = (x, lean) => `<path d="M${x},318L${x + lean - 60},-40H${x + lean + 60}Z" fill="${k.lg([[0, '#e8f0ff', 0], [1, '#e8f0ff', .42]], [0, 1, 0, 0])}"/>` + k.glow(x, 318, 44, '#f4f8ff', 1) + k.L(`M${x},322V372`, '#2a2a4a', 3) + k.R(x - 10, 312, 20, 9, 2, '#fbfdff', { sw:1.6, ink:'#2a2a4a', flat:true });
    far += fl(30, -40) + fl(372, 60) + fl(400, 20);
    far += k.F('M-80,350Q60,320 160,340Q260,316 480,338V420H-80Z', '#2c2a5a');
    /* the town below */
    let town = ''; const B = [[-60, 380, 50], [-6, 362, 40], [40, 386, 44], [150, 370, 46], [200, 388, 38], [244, 366, 52], [300, 382, 40], [344, 360, 46], [394, 378, 56]];
    B.forEach(([x, y, w], i) => { town += k.F(`M${x},${y}h${w}V440H${x}Z M${x - 2},${y}L${x + w / 2},${y - 16}L${x + w + 2},${y}Z`, i % 2 ? '#262452' : '#2e2c5e'); for(let r = 0; r < 3; r++) for(let c = 0; c < 2; c++) if((i + r + c) % 3) town += k.rect(x + 8 + c * (w / 2 - 2), y + 10 + r * 16, 8, 9, '#ffd46a', (i * r + c) % 4 ? '' : ' opacity=".5"'); });
    /* the clock tower, showing 25 */
    town += k.glow(108, 236, 110, '#ffe08a', .5) + k.F('M78,440V246H138V440Z M70,248L108,156L146,248Z', '#33305e') + k.L('M78,246H138M108,156V138', '#1a1838', 2.4) + k.dot(108, 236, 28, '#ffe8a0', ` stroke="#1a1838" stroke-width="3.4"`);
    let tk = ''; for(let i = 0; i < 12; i++){ const a = i * PI / 6; tk += `M${r1(108 + 22 * Math.cos(a))},${r1(236 + 22 * Math.sin(a))}L${r1(108 + 26 * Math.cos(a))},${r1(236 + 26 * Math.sin(a))}`; }
    town += k.L(tk, '#8a6a3a', 1.8) + k.T(108, 230, '25', 16, '#7a2a1a', { sw:0 }) + k.L('M108,236V214M108,236l8,6', '#3a2414', 2.4) + k.dot(108, 236, 2.5, '#3a2414') + k.dot(108, 138, 3, '#ff4a3a');
    far += town + k.haze('#1a1a4a', .18);
    /* the hill we stand on */
    let mid = k.P('M-80,470Q60,430 200,436Q340,430 480,462V740H-80Z', '#3a5a6e', { sw:3, ink:'#1a1838', dx:0, dy:-10, shd:'#2c4658' });
    mid += k.L('M40,450l-4,-10M46,449l2,-12M300,446l-3,-10M306,446l3,-12M150,438l-2,-9M156,438l3,-10', '#5a7e8a', 2.4) + k.F('M-80,560Q200,520 480,560V740H-80Z', '#2f4c5e', ' opacity=".6"');
    /* lookout sign */
    mid += k.L('M312,446V380', '#4a3a3a', 5) + `<g transform="rotate(-6 320 372)">${k.P('M270,358H360L374,372L360,386H270Z', '#8a6a4a', { sw:2.6 })}${k.T(318, 378, 'LOOKOUT', 14, '#ffe8b0', { sw:2.2 })}</g>`;
    let near = k.P('M440,740V420Q420,360 446,320Q470,300 480,320V740Z', '#141228', { sw:0, flat:true }) + k.F('M380,330Q400,290 450,300Q480,260 520,300V360Q480,380 440,360Q400,370 380,330Z', '#16142e');
    for(let i = 0; i < 14; i++){ const x = -30 + k.rnd() * 460, y = 420 + k.rnd() * 260; near += k.glow(x | 0, y | 0, 10, '#f4ff8a', .8) + k.dot(x, y, 1.6, '#fbffd0'); }
    near += k.rect(-80, 650, 560, 90, k.lg([[0, '#080a20', 0], [1, '#080a20', .35]]));
    return wrap('night', k, [far, mid, near], opts, { night:true });
  }

  /* ================= ETERNAL NOON ================= */
  function sceneNoon(opts){
    const k = kit(43);
    let far = k.sky('#fff6c8', '#fffdf2', '#fffbe6');
    let rays = ''; for(let i = 0; i < 16; i++){ const a = i * PI / 8, b = a + .1; rays += `M200,70L${r1(200 + 400 * Math.cos(a - .1))},${r1(70 + 400 * Math.sin(a - .1))}L${r1(200 + 400 * Math.cos(b))},${r1(70 + 400 * Math.sin(b))}Z`; }
    far += k.F(rays, '#fff2a0', ' opacity=".55"') + k.glow(200, 70, 200, '#ffffff', .9) + k.dot(200, 70, 62, '#fffef4', ` stroke="#ffe27a" stroke-width="6"`);
    /* bleached buildings, shadows tucked straight underneath */
    const bw = (x, y, w, c, roof) => k.R(x, y, w, 440 - y, 0, c, { sw:2.4, ink:'#a89070', dx:-3, dy:-2 }) + k.rect(x, y, w, 10, '#c8a880', ' opacity=".3"') + k.P(`M${x - 8},${y}L${x + w / 2},${y - 30}L${x + w + 8},${y}Z`, roof, { sw:2.4, ink:'#a89070' }) + [0, 1].map(c => k.R(x + 12 + c * (w - 44), y + 26, 20, 28, 2, '#e8f0f0', { sw:2, ink:'#a89070', flat:true }) + k.rect(x + 12 + c * (w - 44), y + 26, 20, 6, '#a89070', ' opacity=".35"')).join('');
    far += bw(-60, 260, 120, '#fbeedb', '#f4c8a8') + bw(72, 300, 80, '#f6e8e0', '#e8d0c0') + bw(254, 290, 86, '#f2ecd6', '#f0d8b0') + bw(352, 250, 110, '#fbefe0', '#f2c0a8');
    /* melting clock on the left roofline */
    far += k.P('M40,260Q38,240 60,238Q86,236 88,252Q96,276 84,300Q76,316 72,292Q66,272 56,276Q44,280 40,260Z', '#fff8e0', { sw:2.4, ink:'#a89070' }) + k.L('M64,252v10l8,6', '#a89070', 2);
    far += `<g transform="rotate(4 352 316)">${k.R(312, 304, 80, 26, 4, '#fff8f0', { sw:2, ink:'#a89070', flat:true })}${k.T(352, 322, 'ICE CREAM', 12, '#e88a8a', { sw:0 })}</g>` + k.T(352, 346, '(now soup)', 11, '#c89a8a', { sw:0, font:BAN });
    /* thermometer */
    far += k.R(270, 316, 16, 74, 8, '#fff', { sw:2, ink:'#a89070', flat:true }) + k.rect(275, 322, 6, 62, '#ff6a4a') + k.dot(278, 390, 10, '#ff6a4a', ' stroke="#a89070" stroke-width="2"') + k.T(278, 312, 'YES', 11, '#ff6a4a', { sw:0 });
    far += k.haze('#fffbe8', .35);
    /* the sundial plaza */
    let mid = k.rect(-80, 430, 560, 310, '#f6e6c0') + k.F('M-80,430H480V446H-80Z', '#efd8ac');
    let tl = ''; for(let i = -8; i <= 8; i++) tl += `M${200 + i * 18},440L${200 + i * 90},740`; mid += k.L(tl, '#e2c896', 1.6) + k.L('M-80,470H480M-80,512H480M-80,566H480M-80,636H480', '#e2c896', 1.6);
    mid += k.E(200, 520, 156, 40, '#fbf2dc', { sw:2.4, ink:'#b89a70', dx:0, dy:-5 }) + k.L(k.ep(200, 520, 132, 32), '#d8b884', 2);
    let hm = ''; for(let i = 0; i < 12; i++){ const a = i * PI / 6; hm += `M${r1(200 + 120 * Math.cos(a))},${r1(520 + 29 * Math.sin(a))}L${r1(200 + 132 * Math.cos(a))},${r1(520 + 32 * Math.sin(a))}`; }
    mid += k.L(hm, '#b89a70', 2.4) + k.P('M186,522L200,470L214,522Z', '#e8c070', { sw:2.4, ink:'#a07a50' }) + k.T(200, 548, 'IT IS NOON.', 11, '#c8a070', { sw:0, ls:1.5 });
    /* the statue, sensibly dressed for the weather */
    mid += k.R(160, 380, 80, 58, 3, '#f2ead8', { sw:2.4, ink:'#a89070' }) + k.R(152, 372, 96, 12, 2, '#ebe0c8', { sw:2.4, ink:'#a89070' }) + k.T(200, 418, 'OUR HERO', 12, '#b89a70', { sw:0 });
    mid += k.P('M178,372L182,330Q172,300 186,282L214,282Q228,300 218,330L222,372Z', '#f4eee2', { sw:2.4, ink:'#a89070' }) + k.L('M186,292Q160,276 156,246M214,292Q236,280 238,256', '#a89070', 11) + k.L('M186,292Q160,276 156,246M214,292Q236,280 238,256', '#f4eee2', 6.5);
    mid += k.E(238, 248, 14, 9, '#f0e6d4', { sw:2.2, ink:'#a89070', tf:'rotate(-30 238 248)' }) + k.E(200, 262, 20, 22, '#f4eee2', { sw:2.4, ink:'#a89070' }) + k.P('M180,256h18l2,-2 2,2h18v6q0,8 -10,8q-8,0 -10,-8q-2,8 -10,8q-10,0 -10,-8Z', '#1e1a28', { sw:2, flat:true }) + k.L('M184,258l6,4', '#fff', 1.6, ' opacity=".7"') + k.L('M192,276q8,4 16,0', '#a89070', 2);
    mid += k.haze('#fffbe8', .1);
    /* near: heat shimmer, a fried egg, a sunbathing pigeon */
    let sh2 = ''; for(let i = 0; i < 9; i++){ const y = 120 + i * 62, x = -40 + (i * 53) % 120; sh2 += `M${x},${y}q20,-8 40,0t40,0t40,0t40,0t40,0t40,0t40,0t40,0t40,0t40,0t40,0`; }
    let near = k.L(sh2, '#fff', 2.4, ' opacity=".35"') + k.F('M20,676q-16,-18 10,-24q20,-10 38,4q22,8 2,24q-18,10 -50,-4Z', '#fffef8', ' stroke="#b89a70" stroke-width="2"') + k.dot(40, 668, 9, '#ffc23a', ' stroke="#b89a70" stroke-width="2"');
    near += `<g transform="translate(360 690) rotate(180)">${k.P('M-14,0Q-16,-12 -2,-14Q4,-22 12,-18Q16,-14 12,-10Q20,-6 6,2Z', '#e0d8e8', { sw:2.2, ink:'#a89070' })}</g>` + k.L('M352,690l-4,-8M360,690l0,-9', '#e0a080', 2) + k.R(360, 696, 40, 4, 2, '#4fb4e8', { flat:true, sw:0 });
    near += k.rect(-80, 0, 560, 160, k.lg([[0, '#ffffff', .4], [1, '#ffffff', 0]]));
    return wrap('noon', k, [far, mid, near], opts);
  }

  const SC = { square:sceneSquare, stadium:sceneStadium, radio:sceneRadio, clocktower:sceneClocktower, rival:sceneRival, storm:sceneStorm,
    festival:sceneFestival, locker:sceneLocker, flashback:sceneFlashback, mansion:sceneMansion, night:sceneNight, noon:sceneNoon };
  return {
    svg(id, opts = {}){ return (SC[id] || SC.square)(opts || {}); },
    list(){ return Object.keys(SC); },
  };
})();
