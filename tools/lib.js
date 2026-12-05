/* headless-Chrome harness. Finds playwright-core via $PW_PATH, node resolution, or the scratchpad install. */
const path = require('path'), fs = require('fs');
function findPW(){
  const cands = [process.env.PW_PATH, 'playwright-core', '/private/tmp/claude-501/s/497363299296/scratchpad/pw/node_modules/playwright-core', '/private/tmp/claude-501/s/983942558658/scratchpad/pw/node_modules/playwright-core'].filter(Boolean);
  for(const c of cands){ try{ return require(c); }catch(e){} }
  throw new Error('playwright-core not found: npm i playwright-core and set PW_PATH');
}
const { chromium } = findPW();
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
exports.chromium = chromium; exports.CHROME = CHROME;
exports.launch = async (opts = {}) => {
  const b = await chromium.launch({ executablePath:CHROME, headless:true, args:['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport:{ width:opts.w || 390, height:opts.h || 844 }, deviceScaleFactor:opts.dpr || 2, isMobile:true, hasTouch:true, ...(opts.ctx || {}) });
  if(opts.init) await ctx.addInitScript(opts.init);
  const page = await ctx.newPage(); const logs = [];
  page.on('console', m => { if(['error','warning'].includes(m.type())) { const t = m.text(); if(!/AudioContext/.test(t)) { logs.push('['+m.type()+'] '+t); console.log('[console.'+m.type()+']', t); } } });
  page.on('pageerror', e => { logs.push('[pageerror] '+e.message); console.log('[pageerror]', e.message, (e.stack||'').split('\n').slice(0,3).join(' | ')); });
  const url = 'file://' + (process.env.HTML || path.join(__dirname, '../dist/index.html')) + (opts.title ? '' : '?skiptitle=1' + (opts.q || ''));
  await page.goto(url); await page.waitForTimeout(400);
  const dir = path.join(__dirname, '../shots'); fs.mkdirSync(dir, { recursive:true });
  const shot = async (name) => { fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive:true }); await page.screenshot({ path: path.join(dir, name + '.png') }); console.log('shot', name); };
  const ev = (fn, ...a) => page.evaluate(fn, ...a);
  return { b, ctx, page, shot, ev, logs, wait: ms => page.waitForTimeout(ms), close: () => b.close() };
};
