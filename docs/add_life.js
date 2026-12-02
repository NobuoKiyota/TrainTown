// あそび・めいぶつに ひとを ふやして にぎやかに（テニスは ダブルス、ミニきしゃは 2だい）。node docs/add_life.js
// 足した ひとは g:'g_people'、2だいめの でんしゃは g:'g_train2'。じっこうの たびに それだけ つくりなおす。
const fs = require('fs');
const raw = fs.readFileSync('designs.js', 'utf8'), a = raw.indexOf('{'), b = raw.lastIndexOf('}');
const crlf = raw.includes('\r\n'), D = JSON.parse(raw.slice(a, b + 1));
const r3 = v => Math.round(v * 1000) / 1000, K = '#14283c';
const SHIRT = ['#ef476f', '#4cc9f0', '#ffd23f', '#4cc96d', '#ff8a3d', '#9b5de5', '#ffffff', '#4361ee'], HAIR = ['#3d2b1f', '#6b3f26', '#e8b44a', '#14283c'], SKIN = ['#ffdfc4', '#f1c9a0', '#d9a87c'];
let seed = 7; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
const pick = A => A[Math.floor(rnd() * A.length)];

function person(x, yb, o) {
  o = o || {}; const sh = o.shirt || pick(SHIRT), an = o.an, S = [];
  const g = { g: 'g_people' };
  S.push(Object.assign({ t: 'ellipse', x: r3(x - 0.002), y: r3(yb - 0.02), w: 0.09, h: 0.04, fill: '#000000', a: 0.22 }, g));
  const body = [
    { t: 'rect', x: r3(x + 0.007), y: r3(yb - 0.095), w: 0.076, h: 0.08, r: 0.025, fill: sh, stroke: K, sw: 0.012 },
    { t: 'ellipse', x: r3(x + 0.004), y: r3(yb - 0.172), w: 0.084, h: 0.082, fill: pick(SKIN), stroke: K, sw: 0.012 },
    { t: 'ellipse', x: r3(x + 0.006), y: r3(yb - 0.18), w: 0.08, h: 0.036, fill: pick(HAIR) }
  ];
  if (o.balloon) { const bc = pick(SHIRT); body.push({ t: 'line', pts: [[r3(x + 0.085), r3(yb - 0.1)], [r3(x + 0.13), r3(yb - 0.3)]], stroke: '#6b6b6b', sw: 0.006 }, { t: 'ellipse', x: r3(x + 0.1), y: r3(yb - 0.37), w: 0.08, h: 0.09, fill: bc, stroke: K, sw: 0.01 }); }
  if (o.hat) body.push({ t: 'poly', pts: [[r3(x + 0.0), r3(yb - 0.17)], [r3(x + 0.088), r3(yb - 0.17)], [r3(x + 0.044), r3(yb - 0.25)]], fill: o.hat, stroke: K, sw: 0.01 });
  body.forEach(s => { Object.assign(s, g); });
  const all = S.concat(body); if (an) all.forEach(s => { s.an = JSON.parse(JSON.stringify(an)); });
  return all;
}
const hop = (sp) => ({ k: 'bob', sp, a: -0.014, w: 'all' });
const wander = (sp, am) => ({ k: 'slide', sp, a: am, w: 'all' });

// しゅるいごとの ひとの いち [x, yb, オプション]
const CROWD = {
  circus: [[0.7, 2.74, { balloon: 1, an: hop(1.3) }], [0.95, 2.82, { an: wander(0.2, 0.06) }], [1.9, 2.8, { balloon: 1, an: hop(1.1) }], [2.15, 2.9, { an: hop(1.5) }], [2.45, 2.78, { an: wander(0.25, 0.05) }], [1.1, 2.55, { hat: '#e63946', an: hop(1.7) }], [1.75, 2.58, { hat: '#4cc9f0', an: hop(1.4) }], [0.4, 2.85, { an: hop(1.2) }]],
  ferris: [[0.55, 2.65, { an: wander(0.2, 0.05) }], [0.75, 2.75, { balloon: 1, an: hop(1.2) }], [2.2, 2.7, { an: hop(1.4) }], [1.4, 2.8, { an: wander(0.25, 0.06) }]],
  merry: [[0.5, 2.7, { balloon: 1, an: hop(1.3) }], [2.3, 2.75, { an: hop(1.1) }], [1.5, 2.85, { an: wander(0.2, 0.05) }]],
  swing: [[0.6, 2.7, { an: hop(1.2) }], [2.3, 2.72, { balloon: 1, an: hop(1.5) }], [1.1, 2.85, { an: wander(0.22, 0.05) }]],
  coaster: [[0.6, 3.6, { an: hop(1.3) }], [0.85, 3.7, { balloon: 1, an: hop(1.1) }], [3.2, 3.65, { an: wander(0.2, 0.06) }], [2.2, 3.8, { an: hop(1.4) }]],
  fountain: [[0.35, 1.85, { balloon: 1, an: hop(1.3) }], [1.55, 1.95, { an: wander(0.2, 0.05) }], [0.9, 1.97, { an: hop(1.1) }]],
  park: [[0.4, 1.75, { an: wander(0.2, 0.08) }], [1.4, 1.85, { balloon: 1, an: hop(1.2) }], [0.9, 1.9, { an: hop(1.5) }]],
  windmill: [[0.5, 1.85, { an: wander(0.2, 0.05) }], [1.4, 1.9, { balloon: 1, an: hop(1.3) }]],
  radiotower: [[0.45, 1.85, { an: hop(1.2) }], [1.45, 1.9, { an: wander(0.2, 0.05) }]],
  minitrain: [[0.6, 2.75, { balloon: 1, an: hop(1.3) }], [1.0, 2.85, { an: hop(1.1) }], [2.0, 2.8, { an: wander(0.2, 0.05) }]]
};
let n = 0;
for (const k in CROWD) D.buildings[k].forEach((d, di) => {
  if (d.on === false) return;
  d.shapes = d.shapes.filter(s => s.g !== 'g_people');
  seed = 100 + di * 17 + k.length;
  CROWD[k].forEach(c => { const o = Object.assign({}, c[2]); const dx = di ? 0.08 : 0; person(c[0] + dx, c[1], o).forEach(s => { d.shapes.push(s); n++; }); });
});

// テニス：ダブルス（まえ・うしろ 2にんずつ）
D.buildings.tennis.forEach((d, di) => {
  if (d.on === false) return;
  if (!d.shapes.some(s => s.g === 'g_p1' && s.x < 0.8)) { // まだ ダブルスに していない
    d.shapes.filter(s => s.g === 'g_p1' || s.g === 'g_p2').forEach(s => { s.x = r3(s.x - 0.4); s.an.a = s.an.a > 0 ? 0.14 : -0.14; });
    const add = [];
    d.shapes.filter(s => s.g === 'g_p1' || s.g === 'g_p2').forEach(s => {
      const c = JSON.parse(JSON.stringify(s)); c.x = r3(s.x + 0.8); c.g = s.g === 'g_p1' ? 'g_p3' : 'g_p4'; c.an.sp = r3(c.an.sp + 0.13); c.an.a = -c.an.a;
      if (c.t === 'rect') c.fill = c.g === 'g_p3' ? '#ffd23f' : '#ffffff'; add.push(c);
    });
    d.shapes.push(...add);
    // ボールは 4にんの あいだを とぶ
    d.shapes.filter(s => s.g === 'g_ball').forEach(s => { s.an.pts = [[0.6, 0.52], [1.4, 1.56], [1.4, 0.54], [0.6, 1.54], [1.0, 0.6], [1.0, 1.5]]; s.an.sp = 0.7; });
  }
});

// ミニきしゃ：2だいめ（はんぶん ずらして ちがう いろ）
D.buildings.minitrain.forEach(d => {
  if (d.on === false) return;
  d.shapes = d.shapes.filter(s => s.g !== 'g_train2');
  const swap = { '#2f6fd0': '#e63946', '#ef476f': '#4cc9f0', '#ffd23f': '#ff8a3d', '#3fa34d': '#9b5de5', '#ffffff': '#ffffff', '#33404d': '#33404d' };
  const add = d.shapes.filter(s => s.an && s.an.k === 'path' && !s.g).map(s => { const c = JSON.parse(JSON.stringify(s)); c.g = 'g_train2'; c.an.ph = r3((c.an.ph || 0) + 0.5); if (swap[c.fill]) c.fill = swap[c.fill]; return c; });
  d.shapes.push(...add); n += add.length;
});
let s = JSON.stringify(D, null, 1); if (crlf) s = s.replace(/\n/g, '\r\n');
fs.writeFileSync('designs.js', raw.slice(0, a) + s + raw.slice(b + 1));
console.log('ok shapes added', n);
