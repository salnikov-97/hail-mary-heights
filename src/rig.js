/* ===== HAIL MARY HEIGHTS v3 — THE RIG: one art direction for every character =====
   Style: "Saturday-morning gouache". Each character is a hand-built silhouette (no shared body template) drawn with:
   - a warm plum ink line (4.5 px silhouettes, 2–3 px interior detail), round joins
   - one cel-shadow crescent per shape (light from the top-left), a few hand-placed highlights
   - rubber-hose limbs on pivots, so CSS can animate them (idle, walk, activity), and a face kit with 10 expressions
   viewBox is 0 0 200 260, feet on y = 248, the character centred on x = 100.
   Groups carry classes for animation: rg-all (whole body), rg-legL/R, rg-armL/R, rg-head, rg-lid (blink), rg-pup (eyes), rg-prop.
   Characters register with Rig.def(id, { draw(k), head:[x,y,w,h], css, act }) in src/chars/*.js. */
const Rig = (() => {
  const O = '#2a1a33', DEF = {};
  /* ---------- colour ---------- */
  const sh = (c, d) => Art.shade(c, d), mx = (a, b, t) => Art.mix(a, b, t);
  const shadowOf = c => mx(sh(c, -.16), '#4a2a7a', .16);
  const EXPRS = ['neutral','happy','grin','shout','worried','smug','angry','shock','sleepy','sad'];
  const POSES = { idle:[14,14], wave:[14,150], cheer:[150,150], point:[14,92], shrug:[58,58], hold:[14,40], think:[14,-30], fist:[14,165], arms:[40,40] };

  function kit(id, o){
    let n = 0; const pre = 'r' + id.slice(0, 3) + (Rig._n = (Rig._n || 0) + 1) + '_';
    const k = { O, expr:o.expr || 'neutral', pose:o.pose || 'idle', sh, mx, shadowOf, id:() => pre + (n++) };
    /* a cel-shaded part: shadow fill, the lit fill shifted up-left and clipped to the shape, then the ink line */
    k.P = (d, fill, op = {}) => {
      const sw = op.sw ?? 4.5, dx = op.dx ?? -5, dy = op.dy ?? -4;
      if(op.flat) return `<path d="${d}" fill="${fill}" stroke="${O}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"${op.x || ''}/>`;
      const c = k.id();
      return `<clipPath id="${c}"><path d="${d}"/></clipPath><path d="${d}" fill="${op.shd || shadowOf(fill)}"/><g clip-path="url(#${c})"><path d="${d}" fill="${fill}" transform="translate(${dx} ${dy})"/>${op.inner || ''}</g><path d="${d}" fill="none" stroke="${O}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`;
    };
    k.E = (cx, cy, rx, ry, fill, op = {}) => k.P(`M${cx - rx},${cy} a${rx},${ry} 0 1,0 ${rx*2},0 a${rx},${ry} 0 1,0 ${-rx*2},0Z`, fill, op);
    k.C = (cx, cy, r, fill, op) => k.E(cx, cy, r, r, fill, op);
    k.R = (x, y, w, h, r, fill, op = {}) => k.P(`M${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${y + h - r} Q${x + w},${y + h} ${x + w - r},${y + h} H${x + r} Q${x},${y + h} ${x},${y + h - r} V${y + r} Q${x},${y} ${x + r},${y}Z`, fill, op);
    k.L = (d, c = O, w = 3, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${x}/>`;
    k.F = (d, c, x = '') => `<path d="${d}" fill="${c}"${x}/>`;
    k.dot = (cx, cy, r, c) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}"/>`;
    k.hl = (cx, cy, rx, ry, a = .45, rot = 0) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff" opacity="${a}"${rot ? ` transform="rotate(${rot} ${cx} ${cy})"` : ''}/>`;
    k.g = (cls, px, py, inner, tf = '') => `<g class="${cls}" style="transform-origin:${px}px ${py}px${tf ? ';transform:' + tf : ''}">${inner}</g>`;
    k.shadow = (w = 46) => `<ellipse cx="100" cy="250" rx="${w}" ry="7" fill="rgba(30,10,40,.22)"/>`;
    /* rubber-hose limb through points [[x,y],...] (smoothed), ink underlay + colour + a soft inner shade */
    k.hose = (pts, col, w, op = {}) => {
      let d = `M${pts[0][0]},${pts[0][1]}`; if(pts.length === 2) d += ` L${pts[1][0]},${pts[1][1]}`; else { for(let i = 1; i < pts.length - 1; i++){ const [x1, y1] = pts[i], [x2, y2] = pts[i + 1]; const ex = i === pts.length - 2 ? x2 : (x1 + x2)/2, ey = i === pts.length - 2 ? y2 : (y1 + y2)/2; d += ` Q${x1},${y1} ${ex},${ey}`; } }
      return k.L(d, O, w + 9) + k.L(d, col, w) + (op.noShade ? '' : k.L(d, shadowOf(col), w*.32, ` transform="translate(${w*.22} ${w*.18})" opacity=".55"`)) + (op.stripe ? k.L(d, op.stripe, w*.4) : '');
    };
    k.mitt = (x, y, r, col, op = {}) => k.C(x, y, r, col, { sw:4, dx:-2.5, dy:-2, ...op }) + (op.thumb !== false ? k.L(`M${x - r*.55},${y - r*.35} q-${r*.55},-${r*.2} -${r*.6},${r*.45}`, O, 2.5) : '');
    /* an arm on a pivot: drawn hanging from the shoulder, then rotated by the pose angle (outward-positive) */
    k.arm = (side, sx, sy, len, w, col, op = {}) => {
      const pa = op.ang ?? POSES[k.pose]?.[side === 'L' ? 0 : 1] ?? 14, a = side === 'L' ? pa : -pa, bend = (op.bend ?? 7)*(side === 'L' ? 1 : -1);
      const ex = sx - bend*.0 + (side === 'L' ? -3 : 3), hx = sx + (side === 'L' ? -2 : 2), hy = sy + len;
      const inner = (op.sleeve ? k.hose([[sx, sy], [sx + bend, sy + len*.5], [hx, hy - 6]], op.sleeve, w + 3, { noShade:false }) + k.hose([[hx, hy - 10], [hx, hy - 2]], op.skin || col, w*.8) : k.hose([[sx, sy], [sx + bend, sy + len*.5], [hx, hy]], col, w))
        + (op.hand === false ? '' : k.mitt(hx, hy + 3, op.hr ?? w*.75 + 3, op.skin || col)) + (op.holds || '');
      return k.g('rg-arm' + side, sx, sy, inner, `rotate(${a}deg)`);
    };
    k.leg = (side, hx, hy, len, w, col, shoe, op = {}) => {
      const fx = hx + (op.splay ?? (side === 'L' ? -3 : 3)), fy = hy + len, dir = side === 'L' ? -1 : 1;
      const sole = op.shoe === false ? '' : k.P(`M${fx - 12 + dir*2},${fy - 3} Q${fx - 13 + dir*2},${fy - 13} ${fx},${fy - 12} Q${fx + 13 + dir*7},${fy - 11} ${fx + 15 + dir*6},${fy + 1} Q${fx},${fy + 4} ${fx - 12 + dir*2},${fy - 3}Z`, shoe, { sw:4, dx:-3, dy:-2 });
      return k.g('rg-leg' + side, hx, hy, k.hose([[hx, hy], [hx + dir*2, hy + len*.55], [fx, fy - 8]], col, w, { stripe:op.stripe }) + (op.sock ? k.L(`M${fx - w*.5},${fy - 12} H${fx + w*.5}`, op.sock, 5) : '') + sole);
    };
    /* ---------- faces ---------- */
    k.eye = (x, y, w, h, op = {}) => {
      const e = op.expr || k.expr, lid = op.lid || '#f2c9a5', lk = op.look || [0, 0], pc = op.pupil || '#2a1a33', ps = (op.ps ?? 1);
      if(e === 'happy') return k.L(`M${x - w*.85},${y + h*.15} Q${x},${y - h*.95} ${x + w*.85},${y + h*.15}`, O, 4.2);
      let pr = Math.min(w, h)*.5*ps, lidAmt = 0;
      if(e === 'shock'){ pr *= .55; } if(e === 'shout' || e === 'angry') pr *= .8;
      if(e === 'smug') lidAmt = .42; if(e === 'sleepy') lidAmt = .62; if(e === 'sad' || e === 'worried') lidAmt = .12;
      const W = e === 'shock' ? w*1.12 : w, H = e === 'shock' ? h*1.12 : h;
      let s = `<ellipse cx="${x}" cy="${y}" rx="${W}" ry="${H}" fill="${op.white || '#fffdf6'}" stroke="${O}" stroke-width="3.6"/>`;
      s += `<g class="rg-pup">${op.crazy ? `<circle cx="${x + lk[0]}" cy="${y + lk[1]}" r="${pr*op.crazy}" fill="${pc}"/>` : `<circle cx="${x + lk[0]}" cy="${y + lk[1] + (e === 'sad' ? 2 : 0)}" r="${pr}" fill="${pc}"/>`}<circle cx="${x + lk[0] - pr*.38}" cy="${y + lk[1] - pr*.42}" r="${Math.max(1.4, pr*.34)}" fill="#fff"/></g>`;
      if(op.veins) s += k.L(`M${x - W*.9},${y + 2} l5,-1 M${x + W*.85},${y - 3} l-5,2 M${x + W*.6},${y + H*.7} l-3,-4`, '#e0505a', 1.3);
      if(lidAmt) s += `<path d="M${x - W - 1},${y - H*.05} A${W + 1},${H + 1} 0 0,1 ${x + W + 1},${y - H*.05} L${x + W + 1},${y - H + H*2*lidAmt} Q${x},${y - H + H*2*lidAmt + 3} ${x - W - 1},${y - H + H*2*lidAmt}Z" fill="${lid}" stroke="${O}" stroke-width="3.2" stroke-linejoin="round"/>`;
      s += k.g('rg-lid', x, y - H - 1, `<path d="M${x - W - 1.5},${y} A${W + 1.5},${H + 1.5} 0 0,1 ${x + W + 1.5},${y} Q${x},${y + H*2.15} ${x - W - 1.5},${y}Z" fill="${lid}" stroke="${O}" stroke-width="3"/>`, 'scale(1,0)');
      return s;
    };
    k.brow = (x, y, w, side, op = {}) => {
      const e = op.expr || k.expr, c = op.col || '#3a2418', t = op.t ?? 5.5, s = side === 'L' ? 1 : -1; // s: +1 left brow (inner end on the right)
      const tilt = { angry:9, worried:-8, sad:-9, shock:-3, shout:5, smug:side === 'L' ? 0 : -6, happy:-2, grin:-2 }[e] ?? 0, lift = { shock:-7, worried:-3, sad:-2, happy:-4, grin:-3, angry:2, sleepy:3 }[e] ?? 0;
      const ix = x + s*w*.5, ox = x - s*w*.5, iy = y + lift + tilt*.5, oy = y + lift - tilt*.5;
      return k.L(`M${ox},${oy} Q${x},${Math.min(iy, oy) - 4} ${ix},${iy}`, c, t);
    };
    k.mouth = (x, y, w, op = {}) => {
      const e = op.expr || k.expr, mc = '#7a1c2e', tg = '#ff7a8a';
      switch(e){
        case 'happy': case 'grin': return k.P(`M${x - w},${y - 3} Q${x},${y + w*1.15} ${x + w},${y - 3} Q${x},${y + 4} ${x - w},${y - 3}Z`, mc, { flat:true, sw:3.8 }) + `<path d="M${x - w*.86},${y - 1} Q${x},${y + 4.5} ${x + w*.86},${y - 1} L${x + w*.7},${y + 5} Q${x},${y + 9} ${x - w*.7},${y + 5}Z" fill="#fff"/>` + `<ellipse cx="${x}" cy="${y + w*.62}" rx="${w*.42}" ry="${w*.18}" fill="${tg}"/>`;
        case 'shout': return k.P(`M${x - w*.9},${y - 6} Q${x},${y - 11} ${x + w*.9},${y - 6} Q${x + w*.8},${y + w*1.3} ${x},${y + w*1.35} Q${x - w*.8},${y + w*1.3} ${x - w*.9},${y - 6}Z`, mc, { flat:true, sw:3.8 }) + `<path d="M${x - w*.75},${y - 5} Q${x},${y - 9} ${x + w*.75},${y - 5} L${x + w*.66},${y} Q${x},${y - 3} ${x - w*.66},${y}Z" fill="#fff"/><ellipse cx="${x}" cy="${y + w*1.0}" rx="${w*.5}" ry="${w*.24}" fill="${tg}"/>`;
        case 'shock': return k.P(`M${x - w*.34},${y + w*.3} a${w*.34},${w*.44} 0 1,0 ${w*.68},0 a${w*.34},${w*.44} 0 1,0 ${-w*.68},0Z`, mc, { flat:true, sw:3.6 });
        case 'angry': return k.P(`M${x - w*.8},${y + 1} Q${x},${y - 5} ${x + w*.8},${y + 1} L${x + w*.7},${y + 9} Q${x},${y + 6} ${x - w*.7},${y + 9}Z`, '#fff', { flat:true, sw:3.6 }) + k.L(`M${x - w*.75},${y + 4.5} Q${x},${y + 1} ${x + w*.75},${y + 4.5} M${x - w*.3},${y - 1} V${y + 8} M${x + w*.3},${y - 1} V${y + 8}`, O, 1.8);
        case 'worried': return k.L(`M${x - w*.6},${y + 4} q${w*.2},-5 ${w*.4},0 t${w*.4},0 t${w*.4},0`, O, 3.6);
        case 'smug': return k.L(`M${x - w*.6},${y + 3} Q${x + w*.1},${y + 8} ${x + w*.75},${y - 4}`, O, 4);
        case 'sleepy': return `<ellipse cx="${x}" cy="${y + 3}" rx="${w*.22}" ry="${w*.14}" fill="${mc}" stroke="${O}" stroke-width="3"/>`;
        case 'sad': return k.L(`M${x - w*.55},${y + 7} Q${x},${y - 3} ${x + w*.55},${y + 7}`, O, 4);
        default: return k.L(`M${x - w*.6},${y} Q${x},${y + w*.55} ${x + w*.6},${y}`, O, 4);
      }
    };
    k.blush = (x, y, r = 8, a = .3) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.6}" fill="#ff5a78" opacity="${a}"/>`;
    k.sweat = (x, y) => k.e === 'worried' || k.expr === 'worried' || k.expr === 'shock' ? `<path d="M${x},${y} q-5,9 0,11 q5,-2 0,-11Z" fill="#9fe2ff" stroke="${O}" stroke-width="2.2"/>` : '';
    k.spark = (x, y, r, c = '#fff') => `<path d="M${x},${y - r} Q${x + r*.18},${y - r*.18} ${x + r},${y} Q${x + r*.18},${y + r*.18} ${x},${y + r} Q${x - r*.18},${y + r*.18} ${x - r},${y} Q${x - r*.18},${y - r*.18} ${x},${y - r}Z" fill="${c}"/>`;
    return k;
  }

  /* ---------- public ---------- */
  const has = id => !!DEF[id];
  function svg(id, o = {}){
    const d = DEF[id]; if(!d) return null; o = { expr:d.expr, pose:d.pose, ...o }; if(!o.expr) o.expr = d.expr || 'neutral'; if(!o.pose) o.pose = d.pose || 'idle'; const k = kit(id, o);
    const body = d.draw(k);
    const vb = o.vb || d.vb || '0 -20 200 280';
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" class="rig c-${id}${o.cls ? ' ' + o.cls : ''}" overflow="visible">${o.noShadow ? '' : k.shadow(d.shadowW || 44)}<g class="rg-all" style="transform-origin:100px 248px">${body}</g></svg>`;
    /* activity props are hidden inside the SVG itself (so <img> renders never show them); the page CSS shows them in the act state */
    if(!/\bact\b/.test(o.cls || '')) s = s.replace(/<g class="rg-prop"/g, '<g class="rg-prop" display="none"');
    if(o.skin && o.skin !== 'default') s = Art.skinize(s, o.skin);
    return s;
  }
  const headVB = id => { const d = DEF[id]; return d && d.head ? d.head.join(' ') : '30 0 140 150'; };
  /* each character's personality CSS (idle, walk, act), scoped to .c-<id>, injected once */
  function injectCSS(){
    if(typeof document === 'undefined' || document.getElementById('rigcss')) return;
    const css = Object.entries(DEF).map(([id, d]) => (d.css || '').replace(/&/g, '.rig.c-' + id)).join('\n');
    const st = document.createElement('style'); st.id = 'rigcss'; st.textContent = css; document.head.appendChild(st);
  }
  return { def:(id, d) => { DEF[id] = d; }, has, svg, headVB, injectCSS, DEF, EXPRS, POSES, kit };
})();
