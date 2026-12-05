const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), src = f => fs.readFileSync(path.join(root, 'src', f), 'utf8');
const font = (file, fam, wt) => `@font-face{font-family:'${fam}';font-weight:${wt};font-display:block;src:url(data:font/woff2;base64,${fs.readFileSync(path.join(root,'assets/fonts',file)).toString('base64')}) format('woff2')}`;
const fonts = font('LilitaOne.woff2','Lilita One','400') + font('Fredoka.woff2','Fredoka','400 700') + font('Bungee.woff2','Bungee','400') + font('Bangers.woff2','Bangers','400');
const css = src('style.css').replace('/*FONTS*/', fonts);
const seasonFiles = fs.existsSync(path.join(root,'src/seasons')) ? fs.readdirSync(path.join(root,'src/seasons')).filter(f => /\.js$/.test(f)).sort().map(f => 'seasons/' + f) : [];
const charFiles = fs.existsSync(path.join(root,'src/chars')) ? fs.readdirSync(path.join(root,'src/chars')).filter(f => /\.js$/.test(f)).sort().map(f => 'chars/' + f) : [];
const extra = process.argv.filter(a => a.startsWith('--extra=')).map(a => path.resolve(a.slice(8)));      // optional data-only season files (see tools/fixtures)
const outFile = (process.argv.find(a => a.startsWith('--out=')) || '').slice(6);
const order = ['data.js','seasons.js'].concat(seasonFiles, ['events.js','art.js','art2.js','rig.js'], charFiles, ['scenes.js','audio.js','state.js','town.js','ui.js','ui2.js','ui3.js','cinema.js','story3.js','packs.js','football.js','main.js']).filter(f => fs.existsSync(path.join(root,'src',f)));
const srcOf = f => path.isAbsolute(f) ? fs.readFileSync(f, 'utf8') : src(f);
const inject = (list, after) => { const i = list.indexOf(after); list.splice(i + 1, 0, ...extra); return list; };
inject(order, seasonFiles.length ? seasonFiles[seasonFiles.length - 1] : 'seasons.js');
const js = '(function(){\n"use strict";\n' + order.map(f => '/* ---- '+f+' ---- */\n' + srcOf(f).replace(/^'use strict';?/m,'')).join('\n') + '\n})();';
const html = src('index.tpl.html').replace('/*CSS*/', () => css).replace('/*JS*/', () => js.replace(/<\/script>/g,'<\\/script>'));
if(outFile){ fs.writeFileSync(outFile, html); console.log('built', outFile, (html.length/1024).toFixed(0)+'KB'); process.exit(0); }
fs.mkdirSync(path.join(root,'dist'), { recursive:true });
fs.writeFileSync(path.join(root,'dist/index.html'), html);
fs.writeFileSync(path.join(root,'index.html'), html);
console.log('built dist/index.html', (html.length/1024).toFixed(0)+'KB', 'modules:', order.join(','));
