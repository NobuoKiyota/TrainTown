// おてほん たてもの を つくって samples.js に かく（node で じっこう）
var K = '#14283c', GL = '#8fd0f5', WD = '#8a5a33';
function r3(v) { return Math.round(v * 1000) / 1000; }
function mk(s, o) { if (o) for (var k in o) s[k] = o[k]; if (s.stroke === 0) { delete s.stroke; delete s.sw; } if (!s.fill) delete s.fill; if (!s.r) delete s.r; return s; }
function rr(x, y, w, h, fill, r, o) { return mk({ t: 'rect', x: r3(x), y: r3(y), w: r3(w), h: r3(h), r: r || 0, fill: fill, stroke: K, sw: 0.02 }, o); }
function el(x, y, w, h, fill, o) { return mk({ t: 'ellipse', x: r3(x), y: r3(y), w: r3(w), h: r3(h), fill: fill, stroke: K, sw: 0.02 }, o); }
function po(pts, fill, o) { return mk({ t: 'poly', pts: pts.map(function (q) { return [r3(q[0]), r3(q[1])]; }), fill: fill, stroke: K, sw: 0.02 }, o); }
function ln(pts, col, sw, o) { return mk({ t: 'line', pts: pts.map(function (q) { return [r3(q[0]), r3(q[1])]; }), stroke: col || K, sw: sw || 0.02 }, o); }
function tx(x, y, text, size, fill, o) { return mk({ t: 'text', x: r3(x), y: r3(y), text: text, size: size, fill: fill || K }, o); }
function win(x, y, w, h) { return [rr(x, y, w, h, '#ffffff', 0.02), rr(x + 0.02, y + 0.02, w - 0.04, h - 0.04, GL, 0.01, { lit: true, stroke: 0 })]; }
function archPts(x, y, w, h) { var r = w / 2, p = [[x, y + h], [x, y + r]]; for (var i = 1; i < 8; i++) { var a = Math.PI * (1 - i / 8); p.push([x + r + Math.cos(a) * r, y + r - Math.sin(a) * r]); } p.push([x + w, y + r], [x + w, y + h]); return p; }
function shrub(x, y, sc) { sc = sc || 1; var s = [rr(x, y + 0.06 * sc, 0.3 * sc, 0.15 * sc, '#3fa34d', 0.06 * sc)]; for (var i = 0; i < 4; i++) s.push(el(x + 0.01 + i * 0.07 * sc, y, 0.07 * sc, 0.12 * sc, '#4cb85a', { stroke: 0 })); return s; }
function cat(a) { return Array.prototype.concat.apply([], a); }
function knob(x, y) { return el(x, y, 0.025, 0.025, '#ffd23f', { stroke: 0 }); }

// きほんの はこ
function box(o) {
  var w = o.w, h = o.h, mx = o.mx === undefined ? 0.1 : o.mx, bw = w - 2 * mx, fl = o.floors || 1, fh = o.fh || 0.4, by = h - 0.07, bh = fl * fh + 0.04, by0 = by - bh, S = [], i, f, c;
  S.push(el(0.02, h - 0.19, w - 0.04, 0.19, '#000000', { stroke: 0, a: 0.18 }));
  S.push(rr(mx, by0, bw, bh, o.wall || '@wall', 0.02));
  for (i = 1; i < fl; i++) S.push(ln([[mx, by0 + 0.02 + i * fh], [mx + bw, by0 + 0.02 + i * fh]], K, 0.01, { a: 0.3 }));
  var cols = o.cols || 2, ww = o.ww || 0.16, wh = o.wh || 0.18, gap = bw / cols, dw = o.dw || 0.17, dh = o.dh || 0.3;
  for (f = 0; f < fl; f++) {
    var ground = f === fl - 1, gy = by0 + 0.02 + f * fh + (fh - wh) / 2;
    if (ground && o.shop) continue;
    for (c = 0; c < cols; c++) {
      var cx = mx + gap * (c + 0.5);
      if (ground && o.door && Math.abs(cx - w / 2) < dw / 2 + ww / 2 + 0.02) continue;
      if (o.round) S.push(el(cx - ww / 2, gy, ww, ww, '#ffffff'), el(cx - ww / 2 + 0.02, gy + 0.02, ww - 0.04, ww - 0.04, GL, { lit: true, stroke: 0 }));
      else S.push.apply(S, win(cx - ww / 2, gy, ww, wh));
    }
    if (o.balcony && f > 0 && !ground) for (c = 0; c < cols; c++) { var bx = mx + gap * (c + 0.5) - 0.15; S.push(rr(bx, gy + wh + 0.01, 0.3, 0.035, '#cfd8df', 0.01)); for (var k = 0; k < 4; k++) S.push(rr(bx + 0.03 + k * 0.08, gy + wh - 0.06, 0.012, 0.07, '#cfd8df', 0.004, { stroke: 0 })); }
  }
  if (o.shop) {
    var sw = (bw / 2) - dw / 2 - 0.1;
    S.push.apply(S, win(mx + 0.06, by - 0.3, sw, 0.24)); S.push.apply(S, win(w - mx - 0.06 - sw, by - 0.3, sw, 0.24));
  }
  if (o.door) {
    var dx = w / 2 - dw / 2, dy = by - dh;
    if (o.door === 'arch') S.push(po(archPts(dx, dy, dw, dh), WD), knob(dx + dw - 0.05, dy + dh / 2));
    else if (o.door === 'glass') S.push(rr(dx, dy, dw + 0.06, dh, '#ffffff', 0.02), rr(dx + 0.02, dy + 0.02, dw + 0.02, dh - 0.04, GL, 0.01, { lit: true, stroke: 0 }), ln([[dx + dw / 2 + 0.03, dy + 0.02], [dx + dw / 2 + 0.03, dy + dh - 0.02]], '#ffffff', 0.016));
    else if (o.door === 'double') S.push(rr(dx - 0.08, dy, dw + 0.16, dh, o.doorFill || WD, 0.02), ln([[w / 2, dy], [w / 2, dy + dh]], K, 0.02), knob(w / 2 - 0.05, dy + dh / 2), knob(w / 2 + 0.025, dy + dh / 2));
    else S.push(rr(dx, dy, dw, dh, o.doorFill || WD, 0.02), knob(dx + dw - 0.05, dy + dh / 2));
  }
  if (o.awning) { var ay = by0 + bh - (o.shop ? 0.48 : 0.5), n = Math.round(bw / 0.1), sw2 = bw / n; for (i = 0; i < n; i++) S.push(rr(mx + i * sw2, ay, sw2, 0.1, i % 2 ? '#ffffff' : o.awning, 0, { stroke: 0 })); for (i = 0; i < n; i++) S.push(el(mx + i * sw2, ay + 0.05, sw2, 0.1, i % 2 ? '#ffffff' : o.awning)); S.push(ln([[mx, ay], [mx + bw, ay]], K, 0.02)); }
  if (o.roof === 'gable') { var rh = o.rh || 0.34, rf = o.roofFill || '@roof'; S.push(po([[mx - 0.08, by0 + 0.03], [w / 2, by0 - rh], [w - mx + 0.08, by0 + 0.03]], rf), po([[mx + 0.04, by0 + 0.03], [w / 2, by0 - rh + 0.16], [w - mx - 0.04, by0 + 0.03]], '#f9d0d0', { stroke: 0 }), rr(w / 2 - 0.03, by0 - rh - 0.01, 0.06, 0.2, rf, 0.02, { sw: 0.005 })); }
  else if (o.roof === 'hip') { var rh2 = o.rh || 0.3, rf2 = o.roofFill || '@roof'; S.push(po([[mx - 0.08, by0 + 0.03], [mx + 0.2, by0 - rh2], [w - mx - 0.2, by0 - rh2], [w - mx + 0.08, by0 + 0.03]], rf2), ln([[mx + 0.2, by0 - rh2], [w - mx - 0.2, by0 - rh2]], K, 0.02)); }
  else if (o.roof === 'flat') S.push(rr(mx - 0.03, by0 - 0.07, bw + 0.06, 0.1, '#d8d2c8', 0.01));
  if (o.sign) { var sgw = o.sign.w || 0.42, sy = o.sign.y !== undefined ? o.sign.y : by0 + 0.04; S.push(rr(w / 2 - sgw / 2, sy, sgw, 0.14, o.sign.fill || '#ffffff', 0.02), tx(w / 2, sy + 0.072, o.sign.text, o.sign.size || 0.09, o.sign.color || K)); }
  if (o.bush) { S.push.apply(S, shrub(mx - 0.08, by - 0.15, w > 1.5 ? 1 : 0.9)); S.push.apply(S, shrub(w - mx - 0.22, by - 0.15, w > 1.5 ? 1 : 0.9)); }
  if (o.extra) o.extra(S, { w: w, h: h, mx: mx, bw: bw, by: by, by0: by0, bh: bh });
  return S;
}
function antenna(x, y) { return [ln([[x, y], [x, y - 0.3]], '#5c6670', 0.02), ln([[x - 0.08, y - 0.2], [x + 0.08, y - 0.2]], '#5c6670', 0.015), ln([[x - 0.05, y - 0.12], [x + 0.05, y - 0.12]], '#5c6670', 0.015)]; }

var D = {};
function add(kind, name, w, h, shapes, extra) { var d = { name: 'おてほん ' + name, w: w, h: h, shapes: shapes }; if (extra) Object.keys(extra).forEach(function (k) { d[k] = extra[k]; }); (D[kind] = D[kind] || []).push(d); }

/* いえ */
add('house', 'あかい やねの いえ', 1, 1, box({ w: 1, h: 1, floors: 1, fh: 0.5, cols: 2, door: 'normal', roof: 'gable', bush: true, rh: 0.4 }));
add('house', 'はこの いえ', 1, 1, box({ w: 1, h: 1, floors: 2, fh: 0.34, cols: 2, ww: 0.14, wh: 0.14, door: 'normal', roof: 'flat', bush: true, wall: '#f4f0e8' }));
add('house', 'るなの いえ（アーチ）', 1, 1, box({ w: 1, h: 1, floors: 1, fh: 0.5, cols: 2, round: true, door: 'arch', roof: 'hip', rh: 0.34, bush: true }));
add('house_big', 'おおきい いえ', 2, 2, box({ w: 2, h: 2, floors: 2, fh: 0.55, cols: 4, ww: 0.22, wh: 0.26, dw: 0.26, dh: 0.46, door: 'double', roof: 'gable', rh: 0.5, bush: true, extra: function (S, g) { S.push(rr(g.w - 0.55, g.by0 - 0.5, 0.12, 0.45, '#c25b3f', 0.01), rr(g.w - 0.57, g.by0 - 0.55, 0.16, 0.07, '#8f3b25', 0.01)); } }));
add('house_big', 'れんがの いえ', 2, 2, box({ w: 2, h: 2, floors: 2, fh: 0.55, cols: 3, ww: 0.24, wh: 0.28, dw: 0.28, dh: 0.46, door: 'arch', roof: 'hip', rh: 0.42, wall: '#c25b3f', bush: true }));
/* ビル */
/* おみせ */
/* しせつ */
add('hospital', 'びょういん', 2, 2, box({ w: 2, h: 2, floors: 3, fh: 0.45, cols: 4, ww: 0.2, wh: 0.2, door: 'glass', dw: 0.26, dh: 0.36, roof: 'flat', wall: '#ffffff', extra: function (S, g) { S.push(rr(g.w / 2 - 0.1, g.by0 + 0.02, 0.2, 0.2, '#ffffff', 0.02), rr(g.w / 2 - 0.03, g.by0 + 0.05, 0.06, 0.14, '#ef476f', 0.005, { stroke: 0 }), rr(g.w / 2 - 0.07, g.by0 + 0.09, 0.14, 0.06, '#ef476f', 0.005, { stroke: 0 })); } }));
add('police', 'けいさつしょ', 2, 2, box({ w: 2, h: 2, floors: 2, fh: 0.55, cols: 4, ww: 0.2, wh: 0.22, door: 'double', doorFill: '#33404d', dw: 0.26, dh: 0.4, roof: 'flat', wall: '#cfe3f5', extra: function (S, g) { S.push(el(g.w / 2 - 0.1, g.by0 + 0.03, 0.2, 0.22, '#ffd23f'), tx(g.w / 2, g.by0 + 0.14, '★', 0.12, '#14283c'), el(g.w / 2 - 0.04, g.by0 - 0.17, 0.08, 0.08, '#ef476f', { lit: true })); } }));
add('school', 'がっこう', 3, 2, box({ w: 3, h: 2, floors: 2, fh: 0.5, cols: 6, ww: 0.24, wh: 0.26, door: 'double', dw: 0.28, dh: 0.44, roof: 'flat', wall: '@wall', extra: function (S, g) { S.push(rr(g.w / 2 - 0.3, g.by0 - 0.5, 0.6, 0.5, '@wall', 0.02), po([[g.w / 2 - 0.36, g.by0 - 0.48], [g.w / 2, g.by0 - 0.78], [g.w / 2 + 0.36, g.by0 - 0.48]], '@roof'), el(g.w / 2 - 0.13, g.by0 - 0.42, 0.26, 0.26, '#ffffff'), ln([[g.w / 2, g.by0 - 0.29], [g.w / 2, g.by0 - 0.38]], K, 0.02), ln([[g.w / 2, g.by0 - 0.29], [g.w / 2 + 0.06, g.by0 - 0.29]], K, 0.02)); } }));
add('fire', 'しょうぼうしょ', 2, 2, box({ w: 2, h: 2, floors: 2, fh: 0.55, cols: 2, ww: 0.24, wh: 0.22, roof: 'flat', wall: '#ffd2c8', extra: function (S, g) { var y = g.by - 0.42; for (var i = 0; i < 2; i++) { var x = 0.3 + i * 0.7; S.push(rr(x, y, 0.5, 0.42, '#ef476f', 0.01)); for (var j = 1; j < 8; j++) S.push(ln([[x + 0.01, y + j * 0.05], [x + 0.49, y + j * 0.05]], '#b02a47', 0.01)); } S.push(rr(g.w - 0.35, g.by0 - 0.4, 0.2, 0.4, '#ffd2c8', 0.01), rr(g.w - 0.37, g.by0 - 0.46, 0.24, 0.08, '#ef476f', 0.01), rr(g.mx, g.by0 + 0.14, g.bw, 0.1, '#ef476f', 0.01, { stroke: 0 }), tx(g.w / 2, g.by0 + 0.19, '119', 0.08, '#ffffff')); } }));
add('busstop', 'バスてい', 1, 1, [el(0.1, 0.8, 0.8, 0.19, '#000000', { stroke: 0, a: 0.18 }), rr(0.15, 0.55, 0.05, 0.4, '#8a9097', 0.01), rr(0.8, 0.55, 0.05, 0.4, '#8a9097', 0.01), po([[0.08, 0.58], [0.2, 0.42], [0.8, 0.42], [0.92, 0.58]], '#4361ee'), rr(0.22, 0.74, 0.56, 0.05, WD, 0.01), el(0.4, 0.18, 0.2, 0.2, '#ffffff'), tx(0.5, 0.28, 'バス', 0.08, '#4361ee'), ln([[0.5, 0.38], [0.5, 0.45]], '#5c6670', 0.02)]);

require('./samples_v2.js')(add, { rr: rr, el: el, po: po, ln: ln, tx: tx, K: K, GL: GL, WD: WD, knob: knob, archPts: archPts });
require('./samples_rides.js')(add, { rr: rr, el: el, po: po, ln: ln, tx: tx, K: K, GL: GL, WD: WD, knob: knob, archPts: archPts });
require('./samples_places.js')(add, { rr: rr, el: el, po: po, ln: ln, tx: tx, K: K, GL: GL, WD: WD, knob: knob, archPts: archPts });
['pan', 'konbini', 'hanaya', 'honya', 'cake', 'ramen'].forEach(function (k) { delete D[k]; }); // 1×1の おみせは かんばんやね（samples_shops.js）で つくりなおし
require('./samples_shops.js')(add, { rr: rr, el: el, po: po, ln: ln, tx: tx, K: K, GL: GL, WD: WD, knob: knob, archPts: archPts });
function designTop(d) { var m = d.h; d.shapes.forEach(function (s) { if (s.t === 'rect' || s.t === 'ellipse') m = Math.min(m, s.y, s.y + s.h); else if (s.pts) s.pts.forEach(function (p) { m = Math.min(m, p[1]); }); else if (s.t === 'text') m = Math.min(m, s.y - (s.size || 0.2) / 2); }); return Math.round(m * 1000) / 1000; }
var SLOTS = { wall: ['#fff4e0', '#f6e1d8', '#e6eef5', '#e4efe2'], roof: ['#e4572e', '#4361ee', '#3fa34d', '#8a5a33'], accent: ['#ffd23f', '#ff8a3d', '#4cc9f0'] };
Object.keys(D).forEach(function (k) { D[k].forEach(function (d) { d.on = true; d.slots = d.slots || JSON.parse(JSON.stringify(SLOTS)); d.top = designTop(d); }); });
var out = '// でんしゃコース作り： たてもの デザイナーの おてほん（かんぜんな たてものの れい）。ここから ちょうせい・ついか する\n// designer.html が はじめて ひらかれた とき、じぶんの データが なければ これを ならべる。「📚 おてほんを いれる」でも いれられる。\nwindow.DENSHA_SAMPLES = ' + JSON.stringify({ version: 1, buildings: D }) + ';\n';
require('fs').writeFileSync('E:/TrainTown/samples.js', out);
var n = 0; Object.keys(D).forEach(function (k) { n += D[k].length; }); console.log('kinds', Object.keys(D).length, 'designs', n, 'bytes', out.length);
