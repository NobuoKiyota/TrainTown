// samples.js の おてほん ＋ ユーザーが デザイナーで つくった designs.js を 1つの designs.js に まとめる
//   node docs/build_designs.js <ユーザーの designs.js>
// ユーザーの ほうに「おてほん いがいの デザイン」か「おてほんから かえた デザイン」が ある しゅるいは、ユーザーの ものを つかう。
const fs = require('fs');
const rd = f => { const s = fs.readFileSync(f, 'utf8'); return JSON.parse(s.slice(s.indexOf('{'), s.lastIndexOf('}') + 1)); };
const mine = rd('samples.js'), out = { version: 1, buildings: {} };
Object.keys(mine.buildings).forEach(k => { out.buildings[k] = mine.buildings[k]; });
if (process.argv[2]) {
  const user = rd(process.argv[2]);
  Object.keys(user.buildings).forEach(k => {
    if (/^car/.test(k) || k === 'ferris' || ['pan', 'konbini', 'hanaya', 'honya', 'cake', 'ramen'].indexOf(k) >= 0) return; // くるまは おてほん（うごき・うえから）を つかう。デザイナーの ふるい コピーで うわがきしない
    const ud = user.buildings[k] || [], md = mine.buildings[k] || [];
    const same = ud.length === md.length && ud.every((d, i) => d.name === md[i].name && JSON.stringify(d.shapes) === JSON.stringify(md[i].shapes));
    if (!same && ud.length) { const names = ud.map(d => d.name); out.buildings[k] = ud.concat(['honya', 'busstop', 'mansion'].indexOf(k) < 0 ? md.filter(d => / 2$/.test(d.name) && names.indexOf(d.name) < 0) : md.filter(d => names.indexOf(d.name) < 0 && !ud.some(u => JSON.stringify(u.shapes) === JSON.stringify(d.shapes)))); console.log('ユーザーの', k, ud.length, '+ おてほん', out.buildings[k].length - ud.length); }
  });
}
// r と fill が入れかわった図形（旧お手本の不具合）を直す
function fixSwap(shapes) { (shapes || []).forEach(function (s) { if (typeof s.r === 'string' && typeof s.fill === 'number') { var t = s.r; s.r = s.fill; s.fill = t; } }); }
Object.keys(out.buildings).forEach(function (k) { out.buildings[k].forEach(function (d) { fixSwap(d.shapes); }); });
fs.writeFileSync('designs.js', '// でんしゃコース作り： たてものの デザイン（designer.html で つくって かきだした もの）\n// この ファイルを まるごと おきかえると ゲームの たてものの え が かわる。ない たてものは いままでの え。\nwindow.DENSHA_DESIGNS = ' + JSON.stringify(out, null, 1) + ';\n');
