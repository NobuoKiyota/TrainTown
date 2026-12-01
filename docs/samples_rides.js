// おてほん のりもの： ジェットコースター(4×4)・メリーゴーランド(3×3)・そらブランコ(3×3)。うごきは `an.k:'path'`（コースを はしる）
module.exports = function (add, H) {
  var rr = H.rr, el = H.el, po = H.po, ln = H.ln, tx = H.tx, K = H.K, MET = '#5c6670';
  function rnd(v) { return Math.round(v * 1000) / 1000; }
  function pathMaker(pts) {
    var L = [0], i;
    for (i = 1; i <= pts.length; i++) { var a = pts[i - 1], b = pts[i % pts.length]; L.push(L[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
    return function (u) {
      u = ((u % 1) + 1) % 1 * L[L.length - 1];
      var k = 1; while (k < L.length - 1 && L[k] < u) k++;
      var p0 = pts[k - 1], p1 = pts[k % pts.length], f = (u - L[k - 1]) / ((L[k] - L[k - 1]) || 1);
      return [p0[0] + (p1[0] - p0[0]) * f, p0[1] + (p1[1] - p0[1]) * f];
    };
  }
  function ellPts(cx, cy, rx, ry, n) { var o = []; for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2; o.push([rnd(cx + Math.cos(a) * rx), rnd(cy + Math.sin(a) * ry)]); } return o; }
  function anim(S, from, pts, ph, sp, rot, at) { for (var q = from; q < S.length; q++) S[q].an = { k: 'path', pts: pts, sp: sp, ph: ph, cx: rnd(at[0]), cy: rnd(at[1]), rot: rot ? 1 : 0, w: 'all' }; }
  function shadow(w, h, y0) { return el(0.1, y0, w - 0.2, h - y0 - 0.02, '#000000', { stroke: 0, a: 0.18 }); }

  /* ---------------- メリーゴーランド 3×3 ---------------- */
  (function () {
    var S = [shadow(3, 3, 2.7)], i, hc = ['#ffffff', '#ffb3c7', '#c98f5a', '#cde7ff', '#fff1a8', '#d9c2ff'];
    S.push(el(0.2, 2.0, 2.6, 0.85, '#e9dcc0'), el(0.32, 2.08, 2.36, 0.68, '#c9a774', { stroke: 0 }), el(0.5, 2.2, 2.0, 0.44, '#b8935d', { stroke: 0, a: 0.5 }));
    S.push(rr(1.42, 0.5, 0.16, 1.95, '#f2d27a', 0.03));
    var path = ellPts(1.5, 2.22, 0.95, 0.2, 48), at = pathMaker(path);
    for (i = 0; i < 6; i++) {
      var ph = i / 6, p = at(ph), hx = p[0], hy = p[1], c = hc[i], f = S.length;
      S.push(ln([[hx, hy - 1.15], [hx, hy - 0.04]], '#ffd23f', 0.028),
        ln([[hx - 0.09, hy + 0.04], [hx - 0.1, hy + 0.14]], '#8a5a33', 0.03), ln([[hx + 0.08, hy + 0.04], [hx + 0.09, hy + 0.14]], '#8a5a33', 0.03),
        ln([[hx - 0.12, hy - 0.04], [hx - 0.22, hy + 0.04]], '#8a5a33', 0.03),
        rr(hx - 0.14, hy - 0.08, 0.28, 0.14, c, 0.05),
        po([[hx + 0.08, hy - 0.07], [hx + 0.16, hy - 0.2], [hx + 0.22, hy - 0.15], [hx + 0.14, hy]], c),
        rr(hx + 0.15, hy - 0.24, 0.13, 0.08, c, 0.035), el(hx + 0.22, hy - 0.22, 0.025, 0.025, K, { stroke: 0 }),
        rr(hx - 0.06, hy - 0.11, 0.12, 0.05, '#ef476f', 0.02), ln([[hx + 0.1, hy - 0.18], [hx + 0.2, hy - 0.08]], '#ef476f', 0.03));
      anim(S, f, path, ph, 0.1, false, p);
    }
    var cols = ['#ef476f', '#ffffff'];
    for (i = 0; i < 8; i++) { var x0 = 0.1 + i * 0.35, x1 = x0 + 0.35; S.push(po([[1.5, 0.14], [x0, 1.3], [Math.min(2.9, x1), 1.3]], cols[i % 2], { stroke: 0 })); }
    S.push(po([[1.5, 0.14], [0.1, 1.3], [2.9, 1.3]], null, { stroke: '#8a5a33', sw: 0.025 }));
    for (i = 0; i < 8; i++) S.push(el(0.1 + i * 0.35, 1.22, 0.35, 0.2, cols[i % 2], { stroke: '#8a5a33', sw: 0.015 }));
    for (i = 0; i < 9; i++) S.push(el(0.08 + i * 0.3375, 1.38, 0.07, 0.07, '#ffd23f', { lit: true, stroke: 0 }));
    S.push(el(1.4, 0.04, 0.2, 0.2, '#ffd23f'), po([[1.5, 0.06], [1.5, -0.0], [1.74, 0.04]], '#ef476f', { sw: 0.01 }));
    S.push(rr(2.5, 2.35, 0.42, 0.42, '#fff4e0', 0.02), po([[2.45, 2.38], [2.71, 2.15], [2.97, 2.38]], '#4361ee'), rr(2.6, 2.5, 0.22, 0.27, '#8a5a33', 0.02));
    add('merry', 'メリーゴーランド', 3, 3, S);
  })();

  /* ---------------- そらブランコ 3×3 ---------------- */
  (function () {
    var S = [shadow(3, 3, 2.72)], i, cc = ['#ef476f', '#ffd23f', '#4cc9f0', '#3fa34d', '#ff8a3d', '#c77dff', '#ff70a6', '#06d6a0'];
    S.push(el(0.5, 2.45, 2.0, 0.5, '#d8d2c8'), el(0.65, 2.52, 1.7, 0.34, '#c9c2b4', { stroke: 0 }));
    var path = ellPts(1.5, 0.98, 1.05, 0.3, 48), at = pathMaker(path);
    for (i = 0; i < 8; i++) {
      var ph = i / 8, p = at(ph), hx = p[0], hy = p[1], f = S.length;
      S.push(ln([[hx - 0.05, hy], [hx - 0.05, hy + 0.5]], MET, 0.012), ln([[hx + 0.05, hy], [hx + 0.05, hy + 0.5]], MET, 0.012),
        rr(hx - 0.08, hy + 0.48, 0.16, 0.06, cc[i], 0.02), rr(hx - 0.08, hy + 0.36, 0.03, 0.14, cc[i], 0.01, { stroke: 0 }),
        rr(hx - 0.045, hy + 0.34, 0.09, 0.14, cc[(i + 3) % 8], 0.03), el(hx - 0.04, hy + 0.24, 0.08, 0.08, '#ffd7b0'));
      anim(S, f, path, ph, 0.14, false, p);
    }
    S.push(po([[1.34, 2.65], [1.42, 0.95], [1.58, 0.95], [1.66, 2.65]], '#ef476f'), rr(1.38, 1.5, 0.24, 0.1, '#ffffff', 0, { stroke: 0 }), rr(1.36, 2.0, 0.28, 0.1, '#ffffff', 0, { stroke: 0 }));
    S.push(el(0.4, 0.68, 2.2, 0.6, '#ffd23f'), el(0.85, 0.75, 1.3, 0.4, '#ef476f', { stroke: 0 }), el(1.2, 0.8, 0.6, 0.25, '#ffffff', { stroke: 0, a: 0.6 }));
    for (i = 0; i < 10; i++) { var a = i / 10 * Math.PI * 2; S.push(el(1.5 + Math.cos(a) * 1.05 - 0.035, 0.98 + Math.sin(a) * 0.3 - 0.035, 0.07, 0.07, '#ffffff', { lit: true, stroke: 0 })); }
    S.push(ln([[1.5, 0.7], [1.5, 0.2]], MET, 0.03), po([[1.5, 0.22], [1.5, 0.02], [1.74, 0.12]], '#ef476f', { sw: 0.01 }), el(1.44, 0.14, 0.12, 0.12, '#ffd23f', { lit: true }));
    S.push(rr(2.45, 2.3, 0.45, 0.45, '#fff4e0', 0.02), po([[2.4, 2.33], [2.67, 2.08], [2.95, 2.33]], '#ef476f'), rr(2.56, 2.46, 0.22, 0.29, '#8a5a33', 0.02), tx(2.67, 2.36, '★', 0.1, '#ffd23f'));
    add('swing', 'そらブランコ', 3, 3, S);
  })();

  /* ---------------- ジェットコースター 4×4 ---------------- */
  (function () {
    var S = [shadow(4, 4, 3.7)], i, hills = [[1.5, 1.0, 0.45], [2.1, 2.1, 0.5], [1.0, 3.15, 0.4]];
    function ty(x) { var y = 3.05; hills.forEach(function (h) { y -= h[0] * Math.exp(-Math.pow((x - h[1]) / h[2], 2)); }); return y; }
    var out = [], x;
    for (x = 0.3; x <= 3.7001; x += 0.07) out.push([rnd(x), rnd(ty(x))]);
    var loop = out.slice(); loop.push([3.75, 3.2], [3.7, 3.45]);
    for (x = 3.5; x >= 0.4; x -= 0.35) loop.push([rnd(x), 3.45]);
    loop.push([0.25, 3.3], [0.28, 3.1]);
    var at = pathMaker(loop);
    S.push(el(0.05, 3.2, 3.9, 0.7, '#e9dcc0'), el(0.2, 3.3, 3.6, 0.5, '#c9a774', { stroke: 0, a: 0.6 }));
    for (x = 0.5; x < 3.7; x += 0.3) { var yy = ty(x); if (yy < 2.9) S.push(ln([[rnd(x), rnd(yy + 0.04)], [rnd(x), 3.3]], '#8a9097', 0.03)); }
    for (x = 0.5; x < 3.4; x += 0.6) { var y1 = ty(x), y2 = ty(x + 0.3); if (Math.min(y1, y2) < 2.6) S.push(ln([[rnd(x), rnd(y1 + 0.05)], [rnd(x + 0.3), 3.28]], '#8a9097', 0.015, { a: 0.7 })); }
    S.push(ln(out.map(function (p) { return [p[0], rnd(p[1] + 0.07)]; }), '#b8323d', 0.05), ln(out, '#ef476f', 0.05));
    for (x = 0.4; x < 3.7; x += 0.12) S.push(ln([[rnd(x), rnd(ty(x))], [rnd(x), rnd(ty(x) + 0.07)]], '#8a9097', 0.012));
    S.push(ln([[3.7, 3.05], [3.75, 3.2], [3.7, 3.45], [0.4, 3.45], [0.25, 3.3], [0.3, 3.05]], '#8a9097', 0.035));
    var cc = ['#ffd23f', '#4cc9f0', '#3fa34d'];
    for (i = 0; i < 3; i++) {
      var ph = 0.02 + i * 0.027, p = at(ph), ax = p[0], ay = p[1], f = S.length;
      S.push(rr(ax - 0.15, ay - 0.13, 0.3, 0.12, cc[i], 0.04), el(ax - 0.11, ay - 0.03, 0.07, 0.07, K, { stroke: 0 }), el(ax + 0.05, ay - 0.03, 0.07, 0.07, K, { stroke: 0 }),
        el(ax - 0.09, ay - 0.22, 0.08, 0.08, '#ffd7b0'), el(ax + 0.02, ay - 0.22, 0.08, 0.08, '#ffd7b0'), ln([[ax - 0.13, ay - 0.14], [ax + 0.13, ay - 0.14]], '#ffffff', 0.015));
      anim(S, f, loop, ph, 0.075, true, p);
    }
    S.push(rr(3.2, 3.05, 0.6, 0.6, '#fff4e0', 0.02), po([[3.15, 3.08], [3.5, 2.78], [3.85, 3.08]], '#4361ee'), rr(3.38, 3.28, 0.24, 0.37, '#8a5a33', 0.02), tx(3.5, 3.15, '★', 0.12, '#ffd23f'));
    S.push(ln([[2.1, 0.78], [2.1, 0.3]], MET, 0.02), po([[2.1, 0.32], [2.1, 0.1], [2.34, 0.2]], '#ef476f', { sw: 0.01 }), el(2.05, 0.7, 0.1, 0.1, '#ffd23f', { lit: true }));
    add('coaster', 'ジェットコースター', 4, 4, S);
  })();
};
