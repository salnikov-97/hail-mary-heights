# Hail Mary Heights v3 — Art Direction ("Saturday-morning gouache")

Every character, NPC and rival captain is hand-built SVG drawn through **the Rig** (`src/rig.js`). The exemplars are
`src/chars/c0.js`: **Tinfoil Terry Pickles is the quality bar** (wiry, manic, readable at 40 px, a prop that *is* the joke),
Gus Mulligan is the "calm" reference.

## Rules
1. **Silhouette first.** No shared body template. Each character's torso/head/hair/hat is its own path so the silhouette alone says who it is
   (Terry = foil cone; Gus = long stooped column + mop; Gerald = huge pear; Timmy = tiny kid in a giant suit...).
2. **Proportions:** big head (≈40–45% of height), compact torso, rubber-hose limbs, mitten hands. viewBox `0 -20 200 280`, feet on **y = 248**, centred on **x = 100**. Head roughly centred around y ≈ 85–95, max width ≈ 90 (hats can go up to y ≈ -15).
3. **Ink:** plum `#2a1a33`. Silhouette parts `sw 4.5` (the default of `k.P`), interior detail 1.6–3 px (`k.L`).
4. **Cel shading:** every big shape goes through `k.P(d, fill)` / `k.E` / `k.R` / `k.C` (shadow crescent bottom-right, light from the top-left). Add 1–3 hand-placed highlights with `k.hl`. Tiny bits can use `{ flat:true }`.
5. **Palette:** 3–4 hues per character + skin. Saturated but not neon; one accent colour that is "theirs".
6. **Faces:** always use the face kit: `k.eye(x,y,w,h,{expr:k.expr, lid:skin, look:[dx,dy]})`, `k.brow(x,y,w,'L'|'R',{expr:k.expr,col,t})`, `k.mouth(x,y,w,{expr:k.expr})`. All 10 expressions must read: neutral, happy, grin, shout, worried, smug, angry, shock, sleepy, sad.
7. **Poses:** arms through `k.arm(side, shoulderX, shoulderY, len, width, skinColour, { sleeve, ang, holds })` so `k.pose` works (idle/wave/cheer/point/hold...). Legs through `k.leg(side, hipX, hipY, len, width, pantsColour, shoeColour)`. Wrap the head in `k.g('rg-head', pivotX, pivotY, ...)`.
8. **Activity prop:** put the town-activity prop in `<g class="rg-prop">…</g>` (only shown in the `act` state).
9. **Personality CSS:** `css:` string; `&` becomes `.rig.c-<id>`. Define the idle twitch (`&.idle ...`) and the activity (`&.act ...`) with keyframes named with a unique 1–2 letter prefix. Animate only `.rg-*` groups (they have pivots). Arms are posed by a CSS `rotate(Ndeg)` already: an arm animation must include the pose angle (L arm: +angle, R arm: −angle).
10. **Head crop:** `head:[x, y, w, h]` is the viewBox used for round head icons (team slots, match sprites). Keep the whole head + hat inside, roughly square.

## Check your work
`node tools/rigsolo.js sheet <ids> v3/<name>` (model sheet) · `node tools/rigsolo.js big <ids> v3/<name> [expr] [pose] [cls]` · `node tools/rigsolo.js scene all v3/scenes`
