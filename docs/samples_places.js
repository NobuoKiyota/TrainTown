// おてほん あそび・めいぶつ： ふんすい(2×2)・サーカステント(3×3)・ミニきしゃ(3×3)・でんぱとう(2×2)・ふうしゃ(2×2)
module.exports = function (add, H) {
  var rr = H.rr, el = H.el, po = H.po, ln = H.ln, tx = H.tx, K = H.K, GL = H.GL, WD = H.WD, MET = '#5c6670';
  function rnd(v) { return Math.round(v * 1000) / 1000; }
  function shadow(w, h, y0) { return el(0.1, y0, w - 0.2, h - y0 - 0.02, '#000000', { stroke: 0, a: 0.18 }); }
  function ellPts(cx, cy, rx, ry, n) { var o = []; for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2; o.push([rnd(cx + Math.cos(a) * rx), rnd(cy + Math.sin(a) * ry)]); } return o; }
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
  function anim(S, from, an) { for (var q = from; q < S.length; q++) S[q].an = JSON.parse(JSON.stringify(an)); }
  function shrub(x, y, sc) { sc = sc || 1; var s = [rr(x, y + 0.06 * sc, 0.3 * sc, 0.15 * sc, '#3fa34d', 0.06 * sc)]; for (var i = 0; i < 4; i++) s.push(el(x + 0.01 + i * 0.07 * sc, y, 0.07 * sc, 0.12 * sc, '#4cb85a', { stroke: 0 })); return s; }
  function lamp(x, y) { return [rr(x, y, 0.03, 0.2, '#8a9097', 0.005), rr(x - 0.03, y - 0.05, 0.09, 0.06, '#ffe9a8', 0.01, { lit: true })]; }

  /* ---------------- ふんすい 2×2 ---------------- */
  (function () {
    var S = [shadow(2, 2, 1.8), el(0.08, 0.95, 1.84, 0.92, '#d8d2c8'), el(0.2, 1.04, 1.6, 0.74, '#5ec3f0'), el(0.34, 1.14, 1.32, 0.5, '#8fdcf7', { stroke: 0, a: 0.7 }), el(0.55, 1.26, 0.9, 0.26, null, { stroke: '#ffffff', sw: 0.015, a: 0.7 }), el(0.4, 1.2, 1.2, 0.38, null, { stroke: '#ffffff', sw: 0.012, a: 0.5 })];
    S.push(rr(0.92, 0.78, 0.16, 0.6, '#cfd8df', 0.02), el(0.58, 0.62, 0.84, 0.34, '#cfd8df'), el(0.65, 0.67, 0.7, 0.22, '#7fd4f5', { stroke: 0 }), rr(0.95, 0.4, 0.1, 0.32, '#cfd8df', 0.01), el(0.8, 0.26, 0.4, 0.2, '#cfd8df'), el(0.86, 0.29, 0.28, 0.12, '#7fd4f5', { stroke: 0 }), el(0.93, 0.1, 0.14, 0.14, '#7fd4f5'));
    // みずばしら（のびちぢみ）＋てっぺんの みずの たま（うえした）＋したの だんの ちいさい みず
    var cp = [rnd(1.0), 0.44];
    S.push(po([[0.93, 0.44], [1.07, 0.44], [1.04, -0.06], [0.96, -0.06]], '#a8e4fb', { stroke: '#ffffff', sw: 0.012, a: 0.92 }), po([[0.97, 0.44], [1.0, 0.44], [1.0, -0.04], [0.98, -0.04]], '#ffffff', { stroke: 0, a: 0.8 }));
    for (var q = S.length - 2; q < S.length; q++) S[q].an = { k: 'pulse', m: 'y', sp: 0.6, a: 0.38, w: 'all', px: 1.0, py: 0.44 };
    var wb = S.length; S.push(el(0.9, -0.2, 0.2, 0.2, '#e8f8ff', { stroke: '#7fd4f5', sw: 0.015 }), el(0.95, -0.15, 0.06, 0.06, '#ffffff', { stroke: 0 }));
    for (q = wb; q < S.length; q++) S[q].an = { k: 'bob', sp: 0.6, a: -0.19, w: 'all' };
    [[0.78, 0.78, -1], [1.22, 0.78, 1]].forEach(function (j, ji) {
      var n0 = S.length;
      S.push(po([[j[0] - 0.05, 0.8], [j[0] + 0.05, 0.8], [j[0] + j[2] * 0.2 + 0.03, 0.42], [j[0] + j[2] * 0.2 - 0.03, 0.42]], '#a8e4fb', { stroke: '#ffffff', sw: 0.01, a: 0.9 }));
      for (var q2 = n0; q2 < S.length; q2++) S[q2].an = { k: 'pulse', m: 'y', sp: 0.8 + ji * 0.17, a: 0.3, w: 'all', px: j[0], py: 0.8 };
    });
    S.push.apply(S, lamp(0.1, 1.1)); S.push.apply(S, lamp(1.86, 1.1));
    S.push.apply(S, shrub(0.3, 1.78, 0.7)); S.push.apply(S, shrub(1.4, 1.8, 0.7));
    add('fountain', 'ふんすい', 2, 2, S);
  })();

  /* ---------------- サーカステント 3×3 ---------------- */
  (function () {
    var S = [shadow(3, 3, 2.7)], i, c = ['#ef476f', '#ffffff'];
    S.push(rr(0.2, 1.55, 2.6, 0.95, '#ffffff', 0.02));
    for (i = 0; i < 9; i++) S.push(rr(0.2 + i * (2.6 / 9), 1.55, 2.6 / 9, 0.95, c[i % 2], 0, { stroke: 0 }));
    S.push(rr(0.2, 1.55, 2.6, 0.95, null, 0.02, { stroke: K, sw: 0.02 }));
    for (i = 0; i < 9; i++) S.push(po([[1.5, 0.22], [0.2 + i * (2.6 / 9), 1.55], [0.2 + (i + 1) * (2.6 / 9), 1.55]], c[(i + 1) % 2], { stroke: 0 }));
    S.push(po([[1.5, 0.22], [0.2, 1.55], [2.8, 1.55]], null, { stroke: K, sw: 0.025 }));
    for (i = 0; i < 9; i++) S.push(el(0.2 + i * (2.6 / 9), 1.46, 2.6 / 9, 0.2, c[(i + 1) % 2], { sw: 0.015 }));
    for (i = 0; i < 10; i++) S.push(el(0.18 + i * (2.64 / 9) - 0.03, 1.5, 0.06, 0.06, '#ffd23f', { lit: true, stroke: 0 }));
    S.push(po([[1.05, 2.5], [1.05, 1.95], [1.5, 1.7], [1.95, 1.95], [1.95, 2.5]], '#33264a'), po([[1.15, 2.5], [1.15, 2.0], [1.5, 1.8], [1.85, 2.0], [1.85, 2.5]], '#ffd23f', { lit: true, stroke: 0 }), po([[1.5, 1.8], [1.3, 2.5], [1.7, 2.5]], '#33264a', { stroke: 0 }));
    S.push(tx(1.5, 1.62, '★', 0.18, '#ffd23f'));
    S.push(ln([[1.5, 0.22], [1.5, -0.12]], MET, 0.03));
    var f = S.length; S.push(po([[1.5, -0.12], [1.5, 0.1], [1.9, -0.01]], '#ffd23f', { sw: 0.012 })); anim(S.slice(f), 0, {}); for (var q = f; q < S.length; q++) S[q].an = { k: 'sway', sp: 0.9, a: 0.18, w: 'all', px: 1.5, py: -0.1 };
    [[0.28, 1.5], [2.72, 1.5]].forEach(function (p) { S.push(ln([[p[0], p[1]], [p[0], p[1] - 0.45]], MET, 0.02)); var g = S.length; S.push(po([[p[0], p[1] - 0.45], [p[0], p[1] - 0.28], [p[0] + 0.24, p[1] - 0.37]], '#4cc9f0', { sw: 0.01 })); for (var q2 = g; q2 < S.length; q2++) S[q2].an = { k: 'sway', sp: 1.2, a: 0.2, w: 'all', px: p[0], py: p[1] - 0.45 }; });
    // よるの はなび（あたまの うえに うちあがる。よるだけ みえる）
    [[0.5, -0.45, '#ff5d8f', 0], [2.5, -0.5, '#ffd23f', 0.34], [1.5, -0.95, '#4cc9f0', 0.67]].forEach(function (fb) {
      var n1 = S.length, a;
      for (a = 0; a < 10; a++) { var an2 = a / 10 * Math.PI * 2, ca = Math.cos(an2), sa = Math.sin(an2); S.push(ln([[rnd(fb[0] + ca * 0.18), rnd(fb[1] + sa * 0.18)], [rnd(fb[0] + ca * 0.64), rnd(fb[1] + sa * 0.64)]], fb[2], 0.045)); S.push(el(rnd(fb[0] + ca * 0.72 - 0.05), rnd(fb[1] + sa * 0.72 - 0.05), 0.1, 0.1, '#ffffff', { stroke: 0, lit: true })); }
      for (var q3 = n1; q3 < S.length; q3++) S[q3].an = { k: 'burst', sp: 0.25, ph: fb[3], w: 'all', px: fb[0], py: fb[1] };
    });
    S.push.apply(S, shrub(0.3, 2.62, 0.8)); S.push.apply(S, shrub(2.3, 2.64, 0.8));
    add('circus', 'サーカステント', 3, 3, S);
  })();

  /* ---------------- ミニきしゃ 3×3 ---------------- */
  (function () {
    var S = [shadow(3, 3, 2.7), el(0.05, 0.9, 2.9, 1.95, '#cfe8c0', { stroke: 0 })], i;
    S.push(el(1.0, 0.38, 1.0, 0.9, '#6aa84f'), el(1.25, 0.82, 0.5, 0.46, '#2b2d42'), el(1.3, 0.88, 0.4, 0.4, '#4a4a5a', { stroke: 0 }));
    S.push(el(0.3, 1.22, 2.4, 1.2, null, { stroke: '#7d5a3c', sw: 0.07 }), el(0.4, 1.3, 2.2, 1.04, null, { stroke: '#7d5a3c', sw: 0.04 }));
    for (i = 0; i < 18; i++) { var a = i / 18 * Math.PI * 2, tx0 = 1.5 + Math.cos(a) * 1.15, ty0 = 1.82 + Math.sin(a) * 0.57; S.push(el(tx0 - 0.03, ty0 - 0.03, 0.06, 0.06, '#a97c50', { stroke: 0, a: 0.8 })); }
    var path = ellPts(1.5, 1.82, 1.15, 0.57, 60), at = pathMaker(path), cols = ['#2f6fd0', '#ef476f', '#ffd23f', '#3fa34d'];
    for (i = 0; i < 4; i++) {
      var ph = (((-i * 0.032) % 1) + 1) % 1, p = at(ph), ax = p[0], ay = p[1], f = S.length;
      if (i === 0) S.push(rr(ax - 0.11, ay - 0.13, 0.22, 0.12, cols[0], 0.03), rr(ax - 0.04, ay - 0.22, 0.08, 0.1, '#33404d', 0.02), el(ax - 0.07, ay - 0.26, 0.14, 0.05, '#ffffff', { stroke: 0, a: 0.8 }), el(ax - 0.1, ay - 0.02, 0.06, 0.06, K, { stroke: 0 }), el(ax + 0.04, ay - 0.02, 0.06, 0.06, K, { stroke: 0 }));
      else S.push(rr(ax - 0.1, ay - 0.1, 0.2, 0.09, cols[i], 0.03), el(ax - 0.07, ay - 0.15, 0.05, 0.05, '#ffd7b0'), el(ax + 0.02, ay - 0.15, 0.05, 0.05, '#ffd7b0'), el(ax - 0.08, ay - 0.02, 0.05, 0.05, K, { stroke: 0 }), el(ax + 0.03, ay - 0.02, 0.05, 0.05, K, { stroke: 0 }));
      anim(S.slice(0, 0), 0, {}); for (var q = f; q < S.length; q++) S[q].an = { k: 'path', pts: path, sp: 0.07, ph: ph, cx: rnd(ax), cy: rnd(ay), rot: 0, w: 'all' };
    }
    S.push(rr(0.1, 2.15, 0.5, 0.5, '#fff4e0', 0.02), po([[0.05, 2.18], [0.35, 1.92], [0.65, 2.18]], '#2f6fd0'), rr(0.24, 2.35, 0.22, 0.3, '#8a5a33', 0.02), tx(0.35, 2.25, '🚂', 0.1, '#000000'));
    S.push.apply(S, shrub(2.4, 2.5, 0.8)); S.push.apply(S, lamp(2.7, 2.2));
    for (i = 0; i < 3; i++) S.push(el(0.2 + i * 0.28, 0.85 + (i % 2) * 0.08, 0.3, 0.3, '#3fa34d'), el(0.26 + i * 0.28, 0.9 + (i % 2) * 0.08, 0.14, 0.14, '#4cb85a', { stroke: 0 }));
    add('minitrain', 'ミニきしゃ', 3, 3, S);
  })();

  /* ---------------- でんぱとう 2×2 ---------------- */
  (function () {
    var S = [shadow(2, 2, 1.82)], i, Y0 = 1.85, Y1 = -0.4, N = 7;
    function xl(y) { return 0.55 + (Y0 - y) / (Y0 - Y1) * 0.4; }
    S.push(rr(0.35, 1.5, 1.3, 0.4, '#f1f5f9', 0.02), rr(0.9, 1.6, 0.2, 0.3, WD, 0.02), rr(0.45, 1.6, 0.25, 0.14, GL, 0.01, { lit: true, stroke: 0 }), rr(1.3, 1.6, 0.25, 0.14, GL, 0.01, { lit: true, stroke: 0 }));
    for (i = 0; i < N; i++) {
      var ya = Y0 - (Y0 - Y1) * i / N, yb = Y0 - (Y0 - Y1) * (i + 1) / N, col = i % 2 ? '#ffffff' : '#e63946';
      S.push(ln([[xl(ya), ya - (i === 0 ? 0.35 : 0)], [xl(yb), yb]], col, 0.06), ln([[2 - xl(ya), ya - (i === 0 ? 0.35 : 0)], [2 - xl(yb), yb]], col, 0.06),
        ln([[xl(ya), ya], [2 - xl(yb), yb]], '#8a9097', 0.015), ln([[2 - xl(ya), ya], [xl(yb), yb]], '#8a9097', 0.015), ln([[xl(yb), yb], [2 - xl(yb), yb]], '#8a9097', 0.02));
    }
    S.push(rr(0.76, 0.5, 0.48, 0.16, '#ef476f', 0.03, { lit: true }), rr(0.8, 0.45, 0.4, 0.06, '#ffffff', 0.02), rr(0.9, -0.12, 0.2, 0.12, '#e63946', 0.02, { lit: true }));
    S.push(ln([[1, -0.4], [1, -1.7]], '#cfd8df', 0.04), ln([[1, -0.9], [1, -0.9]], '#e63946', 0.05), rr(0.94, -1.1, 0.12, 0.1, '#e63946', 0.01), rr(0.94, -1.45, 0.12, 0.1, '#ffffff', 0.01), ln([[0.85, -0.7], [1.15, -0.7]], '#8a9097', 0.02));
    var f = S.length; S.push(el(0.92, -1.82, 0.16, 0.16, '#ff3b3b', { lit: true })); S[f].bl = 1; S.push(el(0.95, -1.79, 0.1, 0.1, '#ffd2d2', { stroke: 0, lit: true })); S[f + 1].bl = 1;
    S.push.apply(S, shrub(0.15, 1.78, 0.8)); S.push.apply(S, shrub(1.55, 1.78, 0.8));
    add('radiotower', 'でんぱとう', 2, 2, S);
  })();

  /* ---------------- ふうしゃ 2×2 ---------------- */
  (function () {
    var S = [shadow(2, 2, 1.82)], i, hx = 1.0, hy = 0.55;
    S.push(rr(0.45, 1.72, 1.1, 0.08, '#a97c50', 0.01), rr(0.45, 1.58, 0.05, 0.2, '#a97c50', 0.005), rr(1.5, 1.58, 0.05, 0.2, '#a97c50', 0.005));
    S.push(po([[0.5, 1.8], [1.5, 1.8], [1.22, 0.72], [0.78, 0.72]], '#f3ead8'));
    for (i = 0; i < 5; i++) { var yy = 0.9 + i * 0.2, w = 0.2 + (yy - 0.72) / 1.08 * 0.3; S.push(ln([[1 - w * 0.9, yy], [1 + w * 0.9, yy]], '#d8c9aa', 0.012)); }
    S.push(po([[0.72, 0.76], [1.28, 0.76], [1.0, 0.36]], '#c7513d'), rr(0.9, 1.4, 0.2, 0.4, '#8a5a33', 0.02), rr(0.94, 0.98, 0.12, 0.16, '#ffd89a', 0.01, { lit: true }), rr(0.94, 1.22, 0.12, 0.12, '#ffd89a', 0.01, { lit: true }));
    S.push(el(hx - 0.07, hy - 0.07, 0.14, 0.14, '#8a5a33'));
    for (i = 0; i < 4; i++) {
      var a = i * Math.PI / 2 + 0.5, ca = Math.cos(a), sa = Math.sin(a), nx = -sa, ny = ca, f = S.length;
      function P(t, o) { return [rnd(hx + ca * t + nx * o), rnd(hy + sa * t + ny * o)]; }
      S.push(ln([P(0.05, 0), P(0.88, 0)], '#7a5a3a', 0.035), po([P(0.18, 0.02), P(0.86, 0.02), P(0.86, 0.2), P(0.18, 0.2)], '#fff7e6', { sw: 0.015 }), ln([P(0.3, 0.02), P(0.3, 0.2)], '#c9a774', 0.01), ln([P(0.5, 0.02), P(0.5, 0.2)], '#c9a774', 0.01), ln([P(0.7, 0.02), P(0.7, 0.2)], '#c9a774', 0.01));
      for (var q = f; q < S.length; q++) S[q].an = { k: 'rot', sp: 0.12, px: hx, py: hy, w: 'all' };
    }
    S.push(el(hx - 0.045, hy - 0.045, 0.09, 0.09, '#ffd23f'));
    S.push.apply(S, shrub(0.2, 1.74, 0.8)); S.push.apply(S, shrub(1.5, 1.74, 0.8));
    for (i = 0; i < 4; i++) S.push(ln([[0.25 + i * 0.4, 1.9], [0.25 + i * 0.4, 1.78]], '#3fa34d', 0.02), el(0.2 + i * 0.4, 1.74, 0.1, 0.1, ['#ef476f', '#ffd23f', '#c77dff', '#ff8a3d'][i], { sw: 0.01 }));
    add('windmill', 'ふうしゃ', 2, 2, S);
  })();
};
