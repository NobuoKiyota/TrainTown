// designs.js の ぜんぶの デザインを てんけん（node docs/audit_designs.js）
const fs = require('fs');
const s = fs.readFileSync('designs.js', 'utf8'); const D = JSON.parse(s.slice(s.indexOf('{'), s.lastIndexOf('}') + 1)).buildings;
const PATS = ['hline', 'stripe', 'board', 'brick', 'stone', 'tile', 'check', 'dot', 'scale'];
let total = 0, issues = 0;
Object.keys(D).forEach(k => D[k].forEach(d => {
  total++; const P = []; const seen = {}; let lit = 0, hasShadow = false;
  const bb = { x0: 9, y0: 9, x1: -9, y1: -9 };
  d.shapes.forEach((sh, i) => {
    const j = JSON.stringify(sh); if (seen[j]) P.push('#' + i + ' ぜんぶ おなじ かたちが かさなっている'); seen[j] = 1;
    if (['rect', 'ellipse', 'poly', 'line', 'text'].indexOf(sh.t) < 0) P.push('#' + i + ' しらない しゅるい ' + sh.t);
    ['x', 'y', 'w', 'h', 'r', 'sw', 'a', 'size'].forEach(f => { if (sh[f] !== undefined && typeof sh[f] !== 'number') P.push('#' + i + ' ' + f + ' が すうじじゃない'); if (typeof sh[f] === 'number' && !isFinite(sh[f])) P.push('#' + i + ' ' + f + ' NaN'); });
    ['fill', 'stroke'].forEach(f => { if (sh[f] !== undefined && typeof sh[f] !== 'string') P.push('#' + i + ' ' + f + ' が いろじゃない'); });
    if (sh.pat && PATS.indexOf(sh.pat.k) < 0) P.push('#' + i + ' しらない もよう ' + sh.pat.k);
    if (sh.stroke && !sh.sw) P.push('#' + i + ' ふちの はばが ない');
    if (sh.a !== undefined && (sh.a < 0 || sh.a > 1)) P.push('#' + i + ' こさが はんい がい');
    if (sh.lit) lit++;
    if (sh.t === 'ellipse' && sh.fill === '#000000' && sh.a && sh.a < 0.3) hasShadow = true;
    let b = null;
    if (sh.t === 'rect' || sh.t === 'ellipse') b = [sh.x, sh.y, sh.x + sh.w, sh.y + sh.h]; else if (sh.pts) { const xs = sh.pts.map(p => p[0]), ys = sh.pts.map(p => p[1]); b = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; }
    if (b) { bb.x0 = Math.min(bb.x0, b[0]); bb.y0 = Math.min(bb.y0, b[1]); bb.x1 = Math.max(bb.x1, b[2]); bb.y1 = Math.max(bb.y1, b[3]);
      if (sh.t !== 'line' && !(sh.a < 0.3) && (b[2] - b[0] < 0.004 || b[3] - b[1] < 0.004) && sh.t !== 'poly') P.push('#' + i + ' ちいさすぎる');
      if (b[0] < -0.15 || b[2] > d.w + 0.15 || b[3] > d.h + 0.08) P.push('#' + i + ' わくから はみだす'); }
  });
  if (bb.x1 - bb.x0 < d.w * 0.6) P.push('よこはばが せまい ' + (bb.x1 - bb.x0).toFixed(2) + '/' + d.w);
  if (bb.y1 < d.h - 0.2) P.push('あしもとが うきている（したのはし ' + bb.y1.toFixed(2) + '/' + d.h + '）');
  if (!hasShadow && ['park', 'ferris'].indexOf(k) < 0) P.push('かげが ない');
  if (k !== 'busstop' && k !== 'park' && lit === 0) P.push('よる ひかる まどが ない');
  if (!d.shapes.some(sh => sh.g)) P.push('グループが ない');
  if (d.shapes.length > 260) P.push('ずけいが おおい ' + d.shapes.length);
  const slots = d.shapes.filter(sh => /^@/.test(sh.fill || '')).length; if (!slots && !['park', 'ferris', 'busstop'].includes(k)) P.push('@いろの わくを つかっていない（いろちがいが ふえない）');
  if (P.length) { issues += P.length; console.log(k + ' / ' + d.name + '（' + d.shapes.length + '）\n  - ' + P.join('\n  - ')); }
}));
console.log('---', total, 'デザイン', issues, 'こ の きづき');
