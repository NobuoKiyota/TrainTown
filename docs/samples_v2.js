// おてほん v2： おおきいいえの すいじゅんに あわせた おてほん（gen_samples.js から よばれる）
// もようぬり（pat）で かべ・やねの ざらざらを かるく だす。ぶひんごとに グループ（g）。
module.exports = function (add, H) {
  var rr = H.rr, el = H.el, po = H.po, ln = H.ln, tx = H.tx, K = H.K, GL = H.GL, WD = H.WD, knob = H.knob, archPts = H.archPts;
  var GREY = '#cfd8df', STONE = '#d8d2c8', LIGHT = '#e3ddd2', DARK = '#33404d', MET = '#5c6670', gid = 0;
  function grp(arr) { var g = 'gv' + (++gid); arr.forEach(function (s) { s.g = g; }); return arr; }
  function ov(x, y, w, h, k, c, s, a, r) { return rr(x, y, w, h, null, r || 0, { pat: { k: k, c: c, s: s }, a: a, stroke: 0 }); }
  function pov(pts, k, c, s, a) { return po(pts, null, { pat: { k: k, c: c, s: s }, a: a, stroke: 0 }); }
  function shadow(w, h) { return el(0.02, h - 0.19, w - 0.04, 0.19, '#000000', { stroke: 0, a: 0.18 }); }
  function shrub(x, y, sc) { sc = sc || 1; var s = [rr(x, y + 0.06 * sc, 0.3 * sc, 0.15 * sc, '#3fa34d', 0.06 * sc)]; for (var i = 0; i < 4; i++) s.push(el(x + 0.01 + i * 0.07 * sc, y, 0.07 * sc, 0.12 * sc, '#4cb85a', { stroke: 0 })); return grp(s); }
  function flowerBox(x, y, w) { var s = [rr(x, y, w, 0.05, WD, 0.01)], n = Math.max(3, Math.round(w / 0.06)), cols = ['#ef476f', '#ffd23f', '#ff8a3d']; for (var i = 0; i < n; i++) s.push(el(x + 0.01 + i * (w - 0.04) / n, y - 0.035, 0.045, 0.05, cols[i % 3], { stroke: 0 }), el(x + 0.012 + i * (w - 0.04) / n, y - 0.05, 0.04, 0.035, '#3fa34d', { stroke: 0 })); return s; }
  function win2(x, y, w, h, o) {
    o = o || {}; var S = [];
    if (o.shutter) S.push(rr(x - w * 0.3, y, w * 0.26, h, o.shutter, 0.01), rr(x + w * 1.04, y, w * 0.26, h, o.shutter, 0.01));
    S.push(rr(x, y, w, h, '#ffffff', 0.02), rr(x + 0.02, y + 0.02, w - 0.04, h - 0.04, GL, 0.01, { lit: true, stroke: 0 }));
    if (o.cross !== false) S.push(ln([[x + w / 2, y + 0.02], [x + w / 2, y + h - 0.02]], '#ffffff', 0.014), ln([[x + 0.02, y + h * 0.5], [x + w - 0.02, y + h * 0.5]], '#ffffff', 0.014));
    if (o.sill !== false) S.push(rr(x - 0.02, y + h, w + 0.04, 0.03, GREY, 0.01));
    if (o.flower) S.push.apply(S, flowerBox(x - 0.01, y + h - 0.01, w + 0.02));
    return grp(S);
  }
  function archWin(x, y, w, h) { return grp([po(archPts(x, y, w, h), '#ffffff'), po(archPts(x + 0.02, y + 0.02, w - 0.04, h - 0.03), GL, { lit: true, stroke: 0 }), ln([[x + w / 2, y + w / 2], [x + w / 2, y + h - 0.01]], '#ffffff', 0.014), rr(x - 0.02, y + h, w + 0.04, 0.03, GREY, 0.01)]); }
  function door(x, y, w, h, fill) { return grp([rr(x, y, w, h, fill || WD, 0.02), rr(x + 0.03, y + 0.04, w - 0.06, h * 0.35, GL, 0.01, { lit: true, stroke: 0 }), knob(x + w - 0.06, y + h * 0.55)]); }
  function glassDoor(x, y, w, h) { return grp([rr(x, y, w, h, '#ffffff', 0.02), rr(x + 0.02, y + 0.02, w - 0.04, h - 0.04, GL, 0.01, { lit: true, stroke: 0 }), ln([[x + w / 2, y + 0.02], [x + w / 2, y + h - 0.02]], '#ffffff', 0.016), ln([[x + 0.02, y + h * 0.45], [x + w - 0.02, y + h * 0.45]], '#ffffff', 0.012)]); }
  function cornice(x, y, w) { return rr(x, y, w, 0.06, STONE, 0.01); }
  function tank(x, y) { return grp([rr(x + 0.02, y + 0.16, 0.025, 0.13, MET, 0.004, { stroke: 0 }), rr(x + 0.17, y + 0.16, 0.025, 0.13, MET, 0.004, { stroke: 0 }), rr(x, y + 0.02, 0.22, 0.17, WD, 0.03), ov(x, y + 0.02, 0.22, 0.17, 'stripe', K, 0.05, 0.25, 0.03), po([[x - 0.02, y + 0.03], [x + 0.11, y - 0.08], [x + 0.24, y + 0.03]], '#6b3f1f')]); }
  function aerial(x, y) { return grp([ln([[x, y], [x, y - 0.32]], MET, 0.02), ln([[x - 0.09, y - 0.22], [x + 0.09, y - 0.22]], MET, 0.015), ln([[x - 0.06, y - 0.13], [x + 0.06, y - 0.13]], MET, 0.015), ln([[x - 0.07, y - 0.31], [x + 0.07, y - 0.31]], MET, 0.015)]); }
  function ac(x, y) { return grp([rr(x, y, 0.14, 0.09, LIGHT, 0.01), ln([[x + 0.02, y + 0.03], [x + 0.12, y + 0.03]], '#8a9097', 0.01), ln([[x + 0.02, y + 0.06], [x + 0.12, y + 0.06]], '#8a9097', 0.01)]); }
  function lamp(x, y) { return grp([rr(x, y, 0.03, 0.2, '#8a9097', 0.005), rr(x - 0.03, y - 0.05, 0.09, 0.06, '#ffe9a8', 0.01, { lit: true }), po([[x - 0.045, y - 0.05], [x + 0.015, y - 0.09], [x + 0.075, y - 0.05]], '#7d8590')]); }
  function board(cx, y, w, h, text, fill, color, size) { return grp([rr(cx - w / 2, y, w, h, fill, 0.02), tx(cx, y + h / 2 + 0.005, text, size || h * 0.6, color || K)]); }
  function stripesAwning(x, y, w, col, h) { h = h || 0.1; var n = Math.round(w / 0.1), sw = w / n, S = []; for (var i = 0; i < n; i++) S.push(rr(x + i * sw, y, sw, h, i % 2 ? '#ffffff' : col, 0, { stroke: 0 })); for (i = 0; i < n; i++) S.push(el(x + i * sw, y + h * 0.55, sw, h, i % 2 ? '#ffffff' : col)); S.push(ln([[x, y], [x + w, y]], K, 0.02)); return grp(S); }
  function tree(x, y, sc, col) { col = col || '#3fa34d'; return grp([rr(x + 0.17 * sc, y + 0.33 * sc, 0.06 * sc, 0.3 * sc, WD, 0.01), el(x, y + 0.1 * sc, 0.4 * sc, 0.34 * sc, col), el(x + 0.07 * sc, y, 0.28 * sc, 0.3 * sc, '#4cb85a'), el(x + 0.12 * sc, y + 0.06 * sc, 0.1 * sc, 0.1 * sc, '#8fdc7a', { stroke: 0, a: 0.8 })]); }
  function box2(x0, y0, w, h, wall, br) { var S = [rr(x0, y0, w, h, wall, 0.02)]; if (br) S.push(ov(x0, y0, w, h, br[0], K, br[1], br[2] || 0.22, 0.02)); return S; }
  var add0 = add; add = function (kind, name, w, h, S, extra) { var out = []; (function fl(a) { a.forEach(function (s) { if (Array.isArray(s)) fl(s); else out.push(s); }); })(S); add0(kind, name, w, h, out, extra); };
  function cat(a) { return Array.prototype.concat.apply([], a); }

  /* ================= ビル ================= */
  (function () { // ガラスの ビル 1×2
    var S = [shadow(1, 2), rr(0.12, 0.5, 0.76, 1.43, '#b9d3e6', 0.02), ov(0.12, 0.5, 0.76, 1.43, 'tile', '#ffffff', 0.19, 0.5, 0.02)], i;
    for (i = 0; i < 6; i++) { var y = 0.62 + i * 0.2; S.push(rr(0.17, y, 0.66, 0.13, GL, 0.01, { lit: true, stroke: 0 }), ov(0.17, y, 0.66, 0.13, 'stripe', '#ffffff', 0.22, 0.9)); }
    S.push(rr(0.12, 0.5, 0.05, 1.43, '#8fa9bd', 0.01), rr(0.83, 0.5, 0.05, 1.43, '#8fa9bd', 0.01), cornice(0.09, 0.44, 0.82), rr(0.28, 0.3, 0.44, 0.16, GREY, 0.02), rr(0.32, 0.34, 0.36, 0.07, GL, 0.01, { lit: true, stroke: 0 }), ac(0.17, 0.35), ac(0.69, 0.35));
    S.push.apply(S, aerial(0.5, 0.3)); S.push(el(0.475, -0.04, 0.05, 0.05, '#ef476f', { lit: true }));
    S.push(rr(0.1, 1.48, 0.8, 0.45, STONE, 0.02), ov(0.1, 1.48, 0.8, 0.45, 'stone', '#8a9097', 0.16, 0.55, 0.02), rr(0.28, 1.43, 0.44, 0.06, '@accent', 0.01), glassDoor(0.34, 1.55, 0.32, 0.38), ln([[0.1, 1.48], [0.9, 1.48]], K, 0.02));
    S.push.apply(S, shrub(0.08, 1.77, 0.75)); S.push.apply(S, shrub(0.66, 1.77, 0.75)); S.push.apply(S, lamp(0.22, 1.7));
    add('building', 'ガラスの タワー', 1, 2, S);
  })();
  (function () { // ふとい ビル（れんが） 1×2
    var S = [shadow(1, 2)].concat(box2(0.1, 0.46, 0.8, 1.47, '@wall', ['brick', 0.12, 0.28])), r, c;
    S.push(rr(0.1, 0.46, 0.05, 1.47, LIGHT, 0.01), rr(0.85, 0.46, 0.05, 1.47, LIGHT, 0.01));
    for (r = 0; r < 4; r++) { S.push(cornice(0.08, 0.6 + r * 0.24 + 0.2, 0.84)); for (c = 0; c < 3; c++) S.push.apply(S, win2(0.2 + c * 0.235, 0.6 + r * 0.24, 0.15, 0.17, { flower: r === 1 && c !== 1 })); }
    S.push(rr(0.1, 1.5, 0.8, 0.43, '#f4f0e8', 0.02), ov(0.1, 1.5, 0.8, 0.43, 'tile', K, 0.12, 0.15, 0.02), stripesAwning(0.1, 1.48, 0.8, '@accent'), board(0.5, 1.37, 0.46, 0.1, 'カフェ', '#ffffff', K, 0.07));
    S.push.apply(S, win2(0.15, 1.65, 0.28, 0.2, { sill: false })); S.push(door(0.55, 1.6, 0.18, 0.33), rr(0.78, 1.7, 0.08, 0.14, '#ffd23f', 0.01, { lit: true }));
    S.push.apply(S, shrub(0.06, 1.82, 0.55)); S.push(cornice(0.07, 0.4, 0.86), rr(0.07, 0.4, 0.86, 0.06, STONE, 0.01)); S.push.apply(S, tank(0.62, 0.06)); S.push.apply(S, aerial(0.24, 0.4));
    add('building', 'れんがの ビル', 1, 2, S);
  })();
  (function () { // おおきい ビル 2×3
    var S = [shadow(2, 3), rr(0.2, 0.95, 1.6, 1.98, '#dfe6ec', 0.02), ov(0.2, 0.95, 1.6, 1.98, 'tile', '#ffffff', 0.2, 0.55, 0.02)], i;
    S.push(rr(0.5, 0.58, 1.0, 0.4, '#cfd8df', 0.02), ov(0.5, 0.58, 1.0, 0.4, 'tile', '#ffffff', 0.2, 0.5, 0.02), rr(0.72, 0.42, 0.56, 0.18, GREY, 0.02), cornice(0.14, 0.9, 1.72), cornice(0.46, 0.53, 1.08), cornice(0.68, 0.37, 0.64));
    for (i = 0; i < 7; i++) { var y = 1.04 + i * 0.185; S.push(rr(0.3, y, 1.4, 0.12, GL, 0.01, { lit: true, stroke: 0 }), ov(0.3, y, 1.4, 0.12, 'stripe', '#ffffff', 0.2, 0.9)); }
    for (i = 0; i < 2; i++) S.push(rr(0.6, 0.66 + i * 0.15, 0.8, 0.09, GL, 0.01, { lit: true, stroke: 0 }), ov(0.6, 0.66 + i * 0.15, 0.8, 0.09, 'stripe', '#ffffff', 0.2, 0.9));
    S.push(rr(0.2, 0.95, 0.06, 1.98, '#8fa9bd', 0.01), rr(1.74, 0.95, 0.06, 1.98, '#8fa9bd', 0.01));
    S.push(el(0.86, 0.2, 0.28, 0.2, '#ffffff'), tx(1, 0.31, 'H', 0.14, '#ef476f'), ln([[1.3, 0.37], [1.3, 0.0]], MET, 0.03), ln([[1.3, 0.04], [1.3, 0.1]], '#ef476f', 0.03), el(1.275, -0.04, 0.05, 0.05, '#ef476f', { lit: true }), ac(0.4, 0.84), ac(1.46, 0.84));
    S.push(rr(0.14, 2.38, 1.72, 0.55, STONE, 0.02), ov(0.14, 2.38, 1.72, 0.55, 'stone', '#8a9097', 0.18, 0.55, 0.02), ln([[0.14, 2.38], [1.86, 2.38]], K, 0.02));
    for (i = 0; i < 2; i++) { S.push.apply(S, archWin(0.34 + i * 0.12, 2.5, 0.14, 0.38)); }
    S.push.apply(S, archWin(1.52, 2.5, 0.14, 0.38)); S.push.apply(S, archWin(1.64, 2.5, 0.14, 0.38));
    S.push(rr(0.72, 2.3, 0.56, 0.07, '@accent', 0.01), rr(0.76, 2.37, 0.04, 0.56, STONE, 0.01), rr(1.2, 2.37, 0.04, 0.56, STONE, 0.01), glassDoor(0.82, 2.48, 0.36, 0.45), board(1, 2.14, 0.5, 0.12, 'ビル', '#ffffff', K, 0.08));
    S.push.apply(S, shrub(0.1, 2.72, 0.9)); S.push.apply(S, shrub(1.58, 2.72, 0.9)); S.push.apply(S, lamp(0.62, 2.7)); S.push.apply(S, lamp(1.34, 2.7));
    add('building_big', 'おおきい ビル', 2, 3, S);
  })();
  (function () { // マンション 2×2
    var S = [shadow(2, 2)].concat(box2(0.15, 0.4, 1.4, 1.53, '@wall', ['hline', 0.38, 0.1])), r, c;
    S.push(rr(1.55, 0.3, 0.32, 1.63, LIGHT, 0.02), ov(1.55, 0.3, 0.32, 1.63, 'stripe', '#8a9097', 0.08, 0.5, 0.02), rr(1.64, 0.5, 0.14, 0.9, GL, 0.01, { lit: true }), ln([[1.71, 0.5], [1.71, 1.4]], '#ffffff', 0.014), cornice(0.1, 0.34, 1.52), cornice(1.5, 0.24, 0.42));
    for (r = 0; r < 3; r++) for (c = 0; c < 3; c++) {
      var x = 0.2 + c * 0.44, y = 0.52 + r * 0.4;
      S.push.apply(S, win2(x, y, 0.2, 0.2, { sill: false })); S.push(rr(x - 0.06, y + 0.2, 0.32, 0.035, GREY, 0.01), rr(x - 0.06, y + 0.12, 0.32, 0.09, '#ffffff', 0.01, { a: 0.55 }));
      if ((r + c) % 2 === 0) S.push(el(x - 0.04, y + 0.15, 0.07, 0.07, '#3fa34d', { stroke: 0 }));
    }
    S.push(rr(0.15, 1.65, 1.4, 0.28, STONE, 0.02), ov(0.15, 1.65, 1.4, 0.28, 'stone', '#8a9097', 0.16, 0.5, 0.02), rr(0.55, 1.58, 0.6, 0.07, '@accent', 0.01), glassDoor(0.65, 1.68, 0.4, 0.25), board(0.85, 1.43, 0.5, 0.11, 'ハイツ', '#ffffff', K, 0.07));
    for (c = 0; c < 2; c++) S.push.apply(S, win2(0.22 + c * 1.1, 1.72, 0.18, 0.15, { sill: false }));
    S.push.apply(S, tank(1.6, 0.0)); S.push.apply(S, aerial(0.32, 0.34)); S.push.apply(S, ac(0.9, 0.3)); S.push.apply(S, shrub(0.05, 1.77, 0.85)); S.push.apply(S, shrub(1.45, 1.77, 0.85)); S.push.apply(S, lamp(1.2, 1.72));
    add('mansion', 'マンション', 2, 2, S);
  })();

  (function () { // レンガの マンション 2×2
    var S = [shadow(2, 2)].concat(box2(0.18, 0.32, 1.64, 1.61, '#b5654a', ['brick', 0.1, 0.3])), r, c;
    S.push(rr(0.18, 0.32, 0.07, 1.61, '#d8a58a', 0.01), rr(1.75, 0.32, 0.07, 1.61, '#d8a58a', 0.01), cornice(0.12, 0.26, 1.76));
    for (r = 0; r < 4; r++) {
      var y = 0.46 + r * 0.31; S.push(cornice(0.14, y + 0.24, 1.72));
      for (c = 0; c < 4; c++) {
        var x = 0.31 + c * 0.37; S.push.apply(S, win2(x, y, 0.2, 0.19, { sill: false }));
        if ((r + c) % 2 === 0) { S.push(rr(x - 0.05, y + 0.19, 0.3, 0.035, '#f4f0e8', 0.01), rr(x - 0.05, y + 0.1, 0.3, 0.09, '#ffffff', 0.01, { a: 0.5 })); S.push.apply(S, flowerBox(x - 0.03, y + 0.17, 0.26)); }
        else S.push(rr(x - 0.02, y + 0.19, 0.24, 0.035, '#f4f0e8', 0.01));
      }
    }
    S.push(rr(0.18, 1.7, 1.64, 0.23, STONE, 0.02), ov(0.18, 1.7, 1.64, 0.23, 'stone', '#8a9097', 0.16, 0.55, 0.02), ln([[0.18, 1.7], [1.82, 1.7]], K, 0.02));
    S.push(rr(0.7, 1.55, 0.6, 0.07, '@accent', 0.01), rr(0.74, 1.62, 0.04, 0.31, '#f4f0e8', 0.01), rr(1.22, 1.62, 0.04, 0.31, '#f4f0e8', 0.01), glassDoor(0.82, 1.65, 0.36, 0.28), board(1, 1.42, 0.46, 0.11, 'コーポ', '#ffffff', K, 0.07));
    for (c = 0; c < 2; c++) S.push.apply(S, win2(0.32 + c * 1.1, 1.74, 0.2, 0.15, { sill: false }));
    S.push.apply(S, tank(0.4, 0.04)); S.push.apply(S, aerial(1.5, 0.26)); S.push.apply(S, ac(1.0, 0.18)); S.push.apply(S, shrub(0.05, 1.77, 0.85)); S.push.apply(S, shrub(1.65, 1.77, 0.85)); S.push.apply(S, lamp(0.62, 1.72)); S.push.apply(S, lamp(1.36, 1.72));
    add('mansion', 'レンガの マンション', 2, 2, S);
  })();
  (function () { // モダン マンション 2×2（1かいが ピロティ）
    var S = [shadow(2, 2)], r, c;
    S.push(rr(0.14, 0.36, 1.72, 1.17, '@wall', 0.02), ov(0.14, 0.36, 1.72, 1.17, 'tile', '#ffffff', 0.15, 0.3, 0.02), rr(1.5, 0.3, 0.36, 1.23, DARK, 0.02), ov(1.5, 0.3, 0.36, 1.23, 'hline', '#8a9097', 0.15, 0.5, 0.02));
    for (r = 0; r < 4; r++) {
      var y = 0.46 + r * 0.26;
      S.push(rr(0.1, y + 0.2, 1.8, 0.05, '#ffffff', 0.01), rr(0.2, y, 1.2, 0.16, GL, 0.01, { lit: true, stroke: 0 }), ov(0.2, y, 1.2, 0.16, 'stripe', '#ffffff', 0.3, 0.9), rr(0.18, y - 0.03, 1.24, 0.19, null, 0.01, { stroke: K, sw: 0.02 }), rr(0.12, y + 0.1, 1.28, 0.1, '#ffffff', 0.01, { a: 0.35, stroke: 0 }));
      S.push(rr(1.56, y + 0.03, 0.24, 0.12, '#33404d', 0.01, { stroke: '#8a9097', sw: 0.012 }), rr(1.58, y + 0.05, 0.2, 0.08, '#ffd23f', 0.01, { lit: true, stroke: 0, a: 0.7 }));
    }
    S.push(rr(0.1, 0.3, 1.8, 0.06, '#ffffff', 0.01), rr(0.3, 0.12, 1.0, 0.18, '#e8f1f7', 0.02), rr(0.34, 0.16, 0.92, 0.1, GL, 0.01, { lit: true, stroke: 0 }), ln([[0.34, 0.12], [0.34, 0.0]], MET, 0.02), ln([[1.26, 0.12], [1.26, 0.0]], MET, 0.02), ln([[0.3, 0.02], [1.3, 0.02]], MET, 0.02));
    S.push.apply(S, shrub(0.5, 0.08, 0.5)); S.push.apply(S, shrub(0.9, 0.08, 0.5));
    S.push(rr(0.14, 1.53, 1.72, 0.05, '#ffffff', 0.01), rr(0.14, 1.58, 1.72, 0.35, '#cfd8df', 0.01), ov(0.14, 1.58, 1.72, 0.35, 'tile', K, 0.14, 0.15, 0.01));
    for (c = 0; c < 4; c++) S.push(rr(0.14 + c * 0.55, 1.53, 0.06, 0.4, '#ffffff', 0.01));
    S.push(glassDoor(0.72, 1.62, 0.34, 0.31), board(0.89, 1.5, 0.36, 0.1, 'レジデンス', '#ffffff', K, 0.05));
    S.push(rr(1.1, 1.78, 0.52, 0.04, '#8a9097', 0.01, { stroke: 0 }), rr(1.15, 1.66, 0.42, 0.12, '#ef476f', 0.03), rr(1.2, 1.62, 0.3, 0.07, '#ffd2c8', 0.02), el(1.2, 1.76, 0.09, 0.09, DARK), el(1.42, 1.76, 0.09, 0.09, DARK));
    S.push.apply(S, shrub(0.02, 1.8, 0.9)); S.push.apply(S, shrub(1.7, 1.8, 0.85)); S.push.apply(S, lamp(0.62, 1.72)); S.push.apply(S, ac(1.6, 0.2));
    add('mansion', 'モダン マンション', 2, 2, S);
  })();
  (function () { // カラフル コーポ 2×2（そとろうか）
    var S = [shadow(2, 2)].concat(box2(0.14, 0.5, 1.72, 1.43, '@wall', ['hline', 0.31, 0.12])), r, c, cols = ['#ef476f', '#4361ee', '#ffd23f', '#3fa34d'];
    var rp = [[0.08, 0.54], [0.26, 0.3], [1.74, 0.3], [1.92, 0.54]]; S.push(po(rp, '@roof'), pov(rp, 'stripe', K, 0.14, 0.25), ln([[0.26, 0.3], [1.74, 0.3]], K, 0.02));
    S.push(rr(0.14, 0.5, 1.72, 0.05, LIGHT, 0.01));
    for (r = 0; r < 3; r++) {
      var y = 0.62 + r * 0.31;
      S.push(rr(0.14, y + 0.22, 1.72, 0.05, '#cfd8df', 0.01));
      for (c = 0; c < 5; c++) { if (c === 2) continue; var x = 0.26 + c * 0.33 + (c > 2 ? 0.08 : 0); S.push.apply(S, win2(x, y + 0.02, 0.17, 0.17, { sill: false })); }
      for (c = 0; c < 14; c++) { var px = 0.18 + c * 0.12; if (px > 0.8 && px < 1.2) continue; S.push(rr(px, y + 0.12, 0.012, 0.1, '#ffffff', 0.004, { stroke: 0 })); }
      S.push(ln([[0.16, y + 0.12], [0.8, y + 0.12]], '#ffffff', 0.014), ln([[1.2, y + 0.12], [1.84, y + 0.12]], '#ffffff', 0.014));
      S.push(rr(0.84, y + 0.0, 0.32, 0.28, LIGHT, 0.01), ov(0.84, y + 0.0, 0.32, 0.28, 'stripe', '#8a9097', 0.08, 0.4, 0.01), rr(0.95, y + 0.04, 0.1, 0.18, GL, 0.01, { lit: true }));
      if (r > 0) S.push(rr(1.3, y + 0.05, 0.22, 0.04, '#ffffff', 0.004), ln([[1.3, y + 0.06], [1.52, y + 0.12]], '#ef476f', 0.015, { a: 0.9 }), rr(1.34, y + 0.1, 0.05, 0.08, '#4361ee', 0.004, { stroke: 0 }), rr(1.43, y + 0.1, 0.05, 0.08, '#ffd23f', 0.004, { stroke: 0 }));
    }
    for (c = 0; c < 4; c++) S.push(rr(0.18 + c * 0.45, 1.58, 0.05, 0.05, cols[c], 0.01));
    S.push(rr(0.14, 1.56, 1.72, 0.37, '#f4f0e8', 0.02), ov(0.14, 1.56, 1.72, 0.37, 'tile', K, 0.14, 0.15, 0.02), ln([[0.14, 1.56], [1.86, 1.56]], K, 0.02));
    for (c = 0; c < 4; c++) { var dx = [0.24, 0.5, 1.26, 1.52][c]; S.push(door(dx, 1.65, 0.16, 0.28, cols[c]), rr(dx + 0.01, 1.62, 0.14, 0.04, '#ffffff', 0.005)); }
    S.push(glassDoor(0.86, 1.62, 0.28, 0.31), rr(0.82, 1.56, 0.36, 0.06, '@accent', 0.01), board(1, 0.58, 0.36, 0.1, 'コーポ', '#ffffff', K, 0.07));
    S.push.apply(S, tank(1.52, 0.1)); S.push.apply(S, shrub(0.0, 1.8, 0.8)); S.push.apply(S, shrub(1.72, 1.8, 0.8)); S.push(rr(0.62, 1.85, 0.18, 0.04, DARK, 0.01), el(0.62, 1.87, 0.06, 0.06, DARK), el(0.74, 1.87, 0.06, 0.06, DARK));
    add('mansion', 'カラフル コーポ', 2, 2, S);
  })();

  /* ================= おみせ（1×1） ================= */
  function shop(kind, name, o) {
    var S = [shadow(1, 1)].concat(box2(0.1, 0.38, 0.8, 0.55, o.wall || '@wall', o.pattern || ['brick', 0.1, 0.18]));
    if (o.roofKind === 'flat') {
      S.push(rr(0.06, 0.3, 0.88, 0.1, o.band || '@accent', 0.01), ov(0.06, 0.3, 0.88, 0.1, 'stripe', '#ffffff', 0.12, 0.5, 0.01), ln([[0.06, 0.4], [0.94, 0.4]], K, 0.02));
    } else if (o.roofKind === 'hip') {
      S.push(po([[0.02, 0.4], [0.2, 0.14], [0.8, 0.14], [0.98, 0.4]], '@roof'), pov([[0.02, 0.4], [0.2, 0.14], [0.8, 0.14], [0.98, 0.4]], 'scale', K, 0.1, 0.3), ln([[0.2, 0.14], [0.8, 0.14]], K, 0.02));
    } else {
      var rp = [[0.0, 0.4], [0.5, 0.06], [1.0, 0.4]]; S.push(po(rp, '@roof'), pov(rp, 'scale', K, 0.1, 0.3), po([[0.12, 0.4], [0.5, 0.15], [0.88, 0.4]], '#f9d0d0', { stroke: 0, a: 0.6 }), rr(0.47, 0.03, 0.06, 0.2, '@roof', 0.02, { sw: 0.005 }));
    }
    S.push(board(0.5, 0.43, 0.56, 0.11, o.text, o.signFill || '#ffffff', o.signColor || K, o.signSize || 0.075));
    S.push(stripesAwning(0.12, 0.56, 0.76, o.awning, 0.08));
    if (o.win) S.push.apply(S, o.win(S)); else { S.push.apply(S, win2(0.15, 0.7, 0.24, 0.17, { sill: true, cross: false })); S.push.apply(S, win2(0.61, 0.7, 0.24, 0.17, { sill: true, cross: false })); }
    S.push(o.doorGlass ? glassDoor(0.43, 0.68, 0.14, 0.25) : door(0.43, 0.68, 0.14, 0.25, o.doorFill));
    S.push.apply(S, shrub(0.02, 0.82, 0.55)); S.push.apply(S, shrub(0.74, 0.82, 0.55));
    if (o.extra) o.extra(S);
    add(kind, name, 1, 1, S);
  }
  shop('pan', 'パンや', { text: 'パン', awning: '@accent', wall: '#fff4e0', win: function () { var S = win2(0.15, 0.7, 0.24, 0.17, { cross: false }), i; for (i = 0; i < 3; i++) S.push(el(0.17 + i * 0.065, 0.78, 0.06, 0.05, '#d8a15a', { stroke: 0 }), el(0.185 + i * 0.065, 0.785, 0.02, 0.03, '#f2c88a', { stroke: 0 })); S.push.apply(S, win2(0.61, 0.7, 0.24, 0.17, { cross: false })); for (i = 0; i < 3; i++) S.push(el(0.63 + i * 0.065, 0.8, 0.06, 0.05, '#c98a4a', { stroke: 0 })); return S; }, extra: function (S) { S.push(rr(0.72, 0.0, 0.1, 0.22, '#c25b3f', 0.01), rr(0.7, -0.03, 0.14, 0.05, '#8f3b25', 0.01), el(0.68, -0.14, 0.1, 0.09, '#ffffff', { stroke: 0, a: 0.8 }), el(0.76, -0.22, 0.12, 0.1, '#ffffff', { stroke: 0, a: 0.6 })); } });
  shop('konbini', 'コンビニ', { text: 'コンビニ', awning: '@accent', wall: '#f4f0e8', pattern: ['tile', 0.12, 0.12], roofKind: 'flat', band: '@accent', signSize: 0.065, doorGlass: true, win: function () { var S = win2(0.15, 0.7, 0.24, 0.17, { cross: false }), i; for (i = 0; i < 3; i++) S.push(rr(0.18 + i * 0.065, 0.78, 0.045, 0.07, ['#ef476f', '#ffd23f', '#3fa34d'][i], 0.005, { stroke: 0 })); S.push.apply(S, win2(0.61, 0.7, 0.24, 0.17, { cross: false })); S.push(rr(0.65, 0.74, 0.16, 0.1, '#ffd23f', 0.01), tx(0.73, 0.79, '24', 0.07, K)); return S; }, extra: function (S) { S.push(rr(0.9, 0.55, 0.02, 0.38, MET, 0.004, { stroke: 0 }), rr(0.86, 0.5, 0.1, 0.12, '#ef476f', 0.01), tx(0.91, 0.56, 'セール', 0.04, '#ffffff')); } });
  shop('hanaya', 'はなや', { text: 'はな', awning: '#ef476f', wall: '@wall', signFill: '#fff4e0', extra: function (S) { var i, cols = ['#ef476f', '#ffd23f', '#ff8a3d', '#c77dff', '#ffffff']; for (i = 0; i < 4; i++) { S.push(rr(0.18 + i * 0.13, 0.86, 0.1, 0.09, WD, 0.015)); S.push(el(0.18 + i * 0.13, 0.8, 0.05, 0.08, cols[i], { stroke: 0 }), el(0.23 + i * 0.13, 0.78, 0.05, 0.08, cols[i + 1], { stroke: 0 }), el(0.205 + i * 0.13, 0.75, 0.05, 0.08, '#4cb85a', { stroke: 0 })); } S.push(ln([[0.16, 0.57], [0.16, 0.62]], MET, 0.01), el(0.12, 0.61, 0.09, 0.07, '#ef476f', { stroke: 0 }), el(0.78, 0.61, 0.09, 0.07, '#ffd23f', { stroke: 0 }), ln([[0.83, 0.57], [0.83, 0.62]], MET, 0.01)); } });
  shop('honya', 'ほんや 2', { text: 'ほん', awning: '#3fa34d', wall: '#c25b3f', pattern: ['brick', 0.1, 0.25], roofKind: 'hip', win: function () { var S = win2(0.15, 0.7, 0.24, 0.17, { cross: false }), i, cols = ['#ef476f', '#4361ee', '#ffd23f', '#3fa34d', '#ff8a3d']; for (i = 0; i < 5; i++) S.push(rr(0.18 + i * 0.035, 0.74, 0.03, 0.11, cols[i], 0.003, { stroke: 0 })); S.push.apply(S, win2(0.61, 0.7, 0.24, 0.17, { cross: false })); for (i = 0; i < 5; i++) S.push(rr(0.64 + i * 0.035, 0.74, 0.03, 0.11, cols[(i + 2) % 5], 0.003, { stroke: 0 })); return S; }, extra: function (S) { S.push(rr(0.84, 0.36, 0.1, 0.07, '#ffffff', 0.01), rr(0.86, 0.375, 0.03, 0.04, '#4361ee', 0.003, { stroke: 0 }), rr(0.895, 0.375, 0.03, 0.04, '#ef476f', 0.003, { stroke: 0 })); } });
  shop('ramen', 'ラーメンや', { text: 'ラーメン', awning: '#c1121f', wall: '#8a5a33', pattern: ['board', 0.1, 0.3], roofKind: 'hip', signFill: '#c1121f', signColor: '#ffffff', signSize: 0.06, doorFill: '#6b3f1f', win: function () { var S = win2(0.15, 0.7, 0.2, 0.17, { cross: false }); S.push.apply(S, win2(0.65, 0.7, 0.2, 0.17, { cross: false })); S.push(rr(0.42, 0.62, 0.16, 0.12, '#ffffff', 0.01), ln([[0.45, 0.62], [0.45, 0.74]], K, 0.012), ln([[0.5, 0.62], [0.5, 0.74]], K, 0.012), ln([[0.55, 0.62], [0.55, 0.74]], K, 0.012), tx(0.5, 0.66, '麺', 0.05, '#c1121f')); return S; }, extra: function (S) { S.push(ln([[0.06, 0.57], [0.06, 0.62]], MET, 0.01), el(0.015, 0.61, 0.09, 0.12, '#ef476f', { lit: true }), ln([[0.94, 0.57], [0.94, 0.62]], MET, 0.01), el(0.895, 0.61, 0.09, 0.12, '#ef476f', { lit: true }), rr(0.7, 0.0, 0.1, 0.2, MET, 0.01), el(0.68, -0.1, 0.1, 0.09, '#ffffff', { stroke: 0, a: 0.8 }), el(0.76, -0.18, 0.12, 0.1, '#ffffff', { stroke: 0, a: 0.6 })); } });

  (function () { // スーパー 2×2
    var S = [shadow(2, 2)].concat(box2(0.1, 0.8, 1.8, 1.13, '#f4f0e8', ['tile', 0.14, 0.12])), i;
    S.push(rr(0.06, 0.72, 1.88, 0.1, '@accent', 0.01), ov(0.06, 0.72, 1.88, 0.1, 'stripe', '#ffffff', 0.12, 0.5, 0.01), rr(0.55, 0.28, 0.9, 0.38, '#ffffff', 0.03), rr(0.6, 0.33, 0.8, 0.28, '@accent', 0.02), tx(1, 0.48, 'スーパー', 0.17, '#ffffff'), rr(0.7, 0.64, 0.04, 0.1, MET, 0.005, { stroke: 0 }), rr(1.26, 0.64, 0.04, 0.1, MET, 0.005, { stroke: 0 }));
    for (i = 0; i < 4; i++) S.push(po([[0.2 + i * 0.5, 0.82], [0.3 + i * 0.5, 0.9], [0.4 + i * 0.5, 0.82]], ['#ef476f', '#ffd23f', '#4cc9f0', '#3fa34d'][i], { sw: 0.01 }));
    S.push(stripesAwning(0.12, 0.92, 1.76, '@accent', 0.1));
    for (i = 0; i < 3; i++) { S.push(rr(0.18 + i * 0.43, 1.12, 0.38, 0.52, '#ffffff', 0.02), rr(0.2 + i * 0.43, 1.14, 0.34, 0.48, GL, 0.01, { lit: true, stroke: 0 }), ln([[0.37 + i * 0.43, 1.14], [0.37 + i * 0.43, 1.62]], '#ffffff', 0.014)); }
    for (i = 0; i < 3; i++) S.push(rr(1.5 + i * 0.1, 1.2, 0.07, 0.4, ['#ef476f', '#ffd23f', '#3fa34d'][i], 0.01, { stroke: 0, a: 0.8 }));
    S.push(glassDoor(0.7, 1.45, 0.6, 0.48), rr(0.7, 1.4, 0.6, 0.06, '#8a9097', 0.01), rr(1.0, 1.47, 0.01, 0.44, '#ffffff', 0));
    S.push(rr(0.1, 1.7, 1.8, 0.04, LIGHT, 0.01), rr(1.52, 1.66, 0.34, 0.08, '#ffffff', 0.01), rr(1.55, 1.6, 0.28, 0.07, '#cfd8df', 0.01));
    for (i = 0; i < 3; i++) S.push(el(1.56 + i * 0.09, 1.74, 0.05, 0.05, DARK, { stroke: 0 }));
    S.push.apply(S, shrub(0.05, 1.78, 1)); S.push.apply(S, shrub(1.66, 1.78, 1)); S.push.apply(S, lamp(1.5, 1.74)); S.push.apply(S, tree(1.65, 0.38, 0.7)); S.push.apply(S, ac(0.2, 0.65));
    add('super', 'スーパー', 2, 2, S);
  })();

  /* ================= バスてい 1×1 ================= */
  (function () {
    var S = [shadow(1, 1), rr(0.04, 0.84, 0.92, 0.11, STONE, 0.03), ov(0.04, 0.84, 0.92, 0.11, 'tile', K, 0.12, 0.2, 0.03)];
    S.push(rr(0.12, 0.46, 0.56, 0.38, '#cfe9f7', 0.01, { lit: true }), ov(0.12, 0.46, 0.56, 0.38, 'stripe', '#ffffff', 0.14, 0.55, 0.01));
    S.push(rr(0.1, 0.4, 0.04, 0.46, MET, 0.005), rr(0.66, 0.4, 0.04, 0.46, MET, 0.005));
    var rp = [[0.03, 0.46], [0.13, 0.3], [0.67, 0.3], [0.77, 0.46]]; S.push(po(rp, '@roof'), pov(rp, 'stripe', K, 0.1, 0.25), rr(0.03, 0.44, 0.74, 0.045, '#e8f1f7', 0.01));
    S.push(rr(0.2, 0.52, 0.15, 0.12, '#ffffff', 0.01), ln([[0.225, 0.56], [0.325, 0.56]], '#8a9097', 0.01), ln([[0.225, 0.6], [0.3, 0.6]], '#8a9097', 0.01));
    S.push(rr(0.18, 0.72, 0.46, 0.05, WD, 0.01), rr(0.2, 0.77, 0.04, 0.08, DARK, 0.004, { stroke: 0 }), rr(0.58, 0.77, 0.04, 0.08, DARK, 0.004, { stroke: 0 }), rr(0.18, 0.66, 0.46, 0.04, WD, 0.01));
    S.push(rr(0.83, 0.32, 0.03, 0.54, MET, 0.005), el(0.75, 0.1, 0.2, 0.2, '@accent', { lit: true }), tx(0.85, 0.2, 'バス', 0.085, K), rr(0.77, 0.34, 0.16, 0.08, '#ffffff', 0.01), tx(0.85, 0.38, 'えき', 0.05, K));
    S.push(grp([rr(0.02, 0.68, 0.07, 0.12, '#3fa34d', 0.01), rr(0.015, 0.66, 0.08, 0.03, '#2f8a3f', 0.01)]));
    S.push.apply(S, shrub(0.56, 0.86, 0.35)); S.push(el(0.9, 0.9, 0.04, 0.04, '#ef476f', { stroke: 0 }), el(0.94, 0.88, 0.04, 0.04, '#ffd23f', { stroke: 0 }));
    add('busstop', 'バスてい 2', 1, 1, S);
  })();

  /* ================= ゆうびんきょく 1×1 ================= */
  (function () {
    var S = [shadow(1, 1)].concat(box2(0.1, 0.36, 0.8, 0.57, '#fff4e0', ['brick', 0.1, 0.15])), rp = [[0, 0.4], [0.5, 0.08], [1, 0.4]];
    S.push(rr(0.1, 0.36, 0.8, 0.06, '#ef476f', 0.01), po(rp, '#c1121f'), pov(rp, 'scale', K, 0.1, 0.3), po([[0.12, 0.4], [0.5, 0.17], [0.88, 0.4]], '#f9d0d0', { stroke: 0, a: 0.6 }), el(0.38, 0.12, 0.24, 0.24, '#ef476f'), tx(0.5, 0.245, '〒', 0.15, '#ffffff'));
    S.push.apply(S, win2(0.16, 0.52, 0.18, 0.2, { shutter: '@accent', cross: true })); S.push.apply(S, win2(0.66, 0.52, 0.18, 0.2, { shutter: '@accent', cross: true }));
    S.push(glassDoor(0.4, 0.6, 0.2, 0.33), rr(0.36, 0.55, 0.28, 0.06, '#ef476f', 0.01), rr(0.34, 0.9, 0.32, 0.04, STONE, 0.01));
    S.push(rr(0.78, 0.7, 0.12, 0.22, '#c1121f', 0.02), rr(0.8, 0.74, 0.08, 0.025, K, 0.005, { stroke: 0 }), po([[0.77, 0.7], [0.84, 0.64], [0.91, 0.7]], '#c1121f'), rr(0.1, 0.62, 0.02, 0.01, K, 0));
    S.push(rr(0.07, 0.4, 0.02, 0.5, MET, 0.004, { stroke: 0 }), po([[0.09, 0.4], [0.2, 0.44], [0.09, 0.48]], '#ef476f', { sw: 0.01 }));
    S.push.apply(S, shrub(0.0, 0.82, 0.55)); S.push.apply(S, shrub(0.7, 0.86, 0.45));
    add('post', 'ゆうびんきょく', 1, 1, S);
  })();

  /* ================= こうえん 2×2 ================= */
  (function () {
    var S = [el(0.02, 1.7, 1.96, 0.3, '#000000', { stroke: 0, a: 0.15 }), rr(0.05, 0.85, 1.9, 1.05, '#6bd07a', 0.35, { stroke: '#3a8f4a', sw: 0.02 }), ov(0.05, 0.85, 1.9, 1.05, 'stripe', '#4aa85a', 0.22, 0.35, 0.35)], i;
    S.push(po([[0.3, 1.9], [0.55, 1.5], [0.9, 1.35], [1.25, 1.3], [1.7, 1.1], [1.85, 1.2], [1.4, 1.5], [1.0, 1.6], [0.75, 1.9]], '#e8d9b0', { stroke: '#b89f6a', sw: 0.012 }));
    S.push(el(0.18, 1.12, 0.7, 0.42, '#7fc8f0'), ov(0.18, 1.12, 0.7, 0.42, 'hline', '#ffffff', 0.1, 0.5), el(0.28, 1.17, 0.18, 0.09, '#ffffff', { stroke: 0, a: 0.6 }));
    S.push(rr(0.14, 1.34, 0.06, 0.09, '#3fa34d', 0.02, { stroke: 0 }), rr(0.84, 1.28, 0.05, 0.1, '#3fa34d', 0.02, { stroke: 0 }));
    S.push.apply(S, tree(0.05, 0.38, 1.0)); S.push.apply(S, tree(1.42, 0.3, 1.1, '#2f9d4f')); S.push.apply(S, tree(0.98, 0.72, 0.7, '#4cb85a')); S.push.apply(S, tree(1.72, 0.82, 0.5));
    S.push(rr(1.15, 1.62, 0.55, 0.05, WD, 0.01), rr(1.15, 1.54, 0.55, 0.05, WD, 0.01), rr(1.2, 1.67, 0.04, 0.12, DARK, 0.005, { stroke: 0 }), rr(1.6, 1.67, 0.04, 0.12, DARK, 0.005, { stroke: 0 }), rr(1.15, 1.45, 0.04, 0.2, DARK, 0.005, { stroke: 0 }), rr(1.66, 1.45, 0.04, 0.2, DARK, 0.005, { stroke: 0 }));
    S.push.apply(S, lamp(0.95, 1.45));
    for (i = 0; i < 7; i++) S.push(el(0.12 + (i % 4) * 0.08 + (i > 3 ? 1.4 : 0), 1.75 + (i % 2) * 0.05, 0.05, 0.05, ['#ef476f', '#ffd23f', '#ffffff', '#c77dff'][i % 4], { stroke: 0 }), rr(0.14 + (i % 4) * 0.08 + (i > 3 ? 1.4 : 0), 1.8 + (i % 2) * 0.05, 0.01, 0.05, '#2f9d4f', 0, { stroke: 0 }));
    S.push.apply(S, shrub(0.3, 0.98, 0.7)); S.push.apply(S, shrub(1.55, 1.38, 0.5));
    add('park', 'こうえん', 2, 2, S);
  })();

  // かんらんしゃの うごき： わく・ほね・でんきゅうは まわり（rot）、ゴンドラは まわりを まわって いつも まっすぐ（orbit）
  function wheelRot(S, from, to, px, py, sp) { for (var q = from; q < to; q++) S[q].an = { k: 'rot', sp: sp, px: px, py: py, w: 'all' }; }
  function gondolaOrbit(S, from, to, px, py, gx, gy, sp) { for (var q = from; q < to; q++) S[q].an = { k: 'orbit', sp: sp, px: px, py: py, cx: gx, cy: gy, w: 'all' }; }

  /* ================= かんらんしゃ 3×3 ================= */
  (function () {
    var S = [el(0.15, 2.72, 2.7, 0.28, '#000000', { stroke: 0, a: 0.18 })], cx = 1.5, cy = 1.3, R = 1.18, i, a, cols = ['#ef476f', '#ffd23f', '#4cc9f0', '#3fa34d', '#ff8a3d', '#c77dff'];
    S.push(rr(0.5, 2.78, 2.0, 0.12, STONE, 0.02), ov(0.5, 2.78, 2.0, 0.12, 'tile', K, 0.2, 0.2, 0.02));
    S.push(po([[0.7, 2.8], [1.5, 1.3], [1.58, 1.3], [0.82, 2.8]], '#8a9097', { sw: 0.02 }), po([[2.3, 2.8], [1.5, 1.3], [1.42, 1.3], [2.18, 2.8]], '#8a9097', { sw: 0.02 }), ln([[0.9, 2.45], [2.1, 2.45]], MET, 0.04), ln([[1.15, 1.95], [1.85, 1.95]], MET, 0.04), ln([[1.0, 2.7], [1.9, 1.9]], MET, 0.025, { a: 0.7 }), ln([[2.0, 2.7], [1.1, 1.9]], MET, 0.025, { a: 0.7 }));
    var w0 = S.length; S.push(el(cx - R - 0.08, cy - R - 0.08, 2 * R + 0.16, 2 * R + 0.16, null, { stroke: '#5c6670', sw: 0.06 }), el(cx - R * 0.62, cy - R * 0.62, R * 1.24, R * 1.24, null, { stroke: '#8a9097', sw: 0.04 }));
    for (i = 0; i < 12; i++) { a = i * Math.PI / 6; S.push(ln([[cx, cy], [cx + Math.cos(a) * R, cy + Math.sin(a) * R]], '#8a9097', 0.03)); }
    for (i = 0; i < 12; i++) { a = i * Math.PI / 6 + Math.PI / 12; S.push(el(cx + Math.cos(a) * (R + 0.08) - 0.025, cy + Math.sin(a) * (R + 0.08) - 0.025, 0.05, 0.05, '#ffd23f', { lit: true, stroke: 0 })); }
    wheelRot(S, w0, S.length, cx, cy, 0.05);
    for (i = 0; i < 12; i++) {
      var g0 = S.length; a = i * Math.PI / 6; var gx = cx + Math.cos(a) * R, gy = cy + Math.sin(a) * R;
      S.push(ln([[gx, gy - 0.02], [gx, gy + 0.06]], MET, 0.015), rr(gx - 0.12, gy + 0.05, 0.24, 0.2, cols[i % 6], 0.05, { lit: true }), rr(gx - 0.09, gy + 0.09, 0.18, 0.08, GL, 0.02, { lit: true, stroke: 0 }), po([[gx - 0.14, gy + 0.06], [gx, gy - 0.02], [gx + 0.14, gy + 0.06]], '#ffffff', { sw: 0.012 }));
      gondolaOrbit(S, g0, S.length, cx, cy, gx, gy + 0.1, 0.05);
    }
    S.push(el(cx - 0.12, cy - 0.12, 0.24, 0.24, '#ffffff'), el(cx - 0.05, cy - 0.05, 0.1, 0.1, '#ef476f', { stroke: 0 }));
    S.push(rr(0.1, 2.35, 0.45, 0.45, '#fff4e0', 0.02), po([[0.05, 2.38], [0.32, 2.12], [0.6, 2.38]], '#ef476f'), rr(0.22, 2.55, 0.2, 0.25, WD, 0.02), rr(0.12, 2.48, 0.08, 0.1, GL, 0.01, { lit: true }), rr(0.45, 2.48, 0.08, 0.1, GL, 0.01, { lit: true }), tx(0.32, 2.3, '★', 0.1, '#ffd23f'));
    S.push.apply(S, shrub(2.4, 2.62, 0.8)); S.push.apply(S, lamp(2.65, 2.55)); S.push.apply(S, shrub(0.55, 2.7, 0.6));
    add('ferris', 'かんらんしゃ', 3, 3, S);
  })();

  /* ================= しゃこ 3×2（でんしゃ 2だい ぶん＝あいた ベイ 2つ） ================= */
  // d.bays の はこの なかに、ゲームが しまった でんしゃの かお を かく
  var GARAGE_BAYS = [{ x: 0.26, y: 1.02, w: 0.8, h: 0.88 }, { x: 1.2, y: 1.02, w: 0.8, h: 0.88 }];
  function garageDesign(name, o) {
    var S = [shadow(3, 2)].concat(box2(0.12, 0.88, 2.76, 1.05, o.wall || '#cfd8df', ['tile', 0.18, 0.12])), i, rp = o.hip ? [[0.0, 0.92], [0.28, 0.46], [2.72, 0.46], [3.0, 0.92]] : [[0.0, 0.92], [0.06, 0.52], [2.94, 0.52], [3.0, 0.92]];
    S.push(po(rp, o.roofFill || '#7d8fa3'), pov(rp, o.roofPat || 'stripe', K, 0.14, 0.3), ln([[rp[1][0], rp[1][1]], [rp[2][0], rp[2][1]]], K, 0.02), rr(0.2, 0.86, 2.6, 0.06, '#e8f1f7', 0.01));
    S.push(rr(1.0, 0.54, 0.8, 0.26, '#ffffff', 0.03), rr(1.05, 0.58, 0.7, 0.18, '@accent', 0.02), tx(1.4, 0.67, 'しゃこ', 0.12, '#ffffff'));
    GARAGE_BAYS.forEach(function (b, n) {
      S.push(rr(b.x - 0.06, b.y - 0.07, b.w + 0.12, b.h + 0.08, '#e8f1f7', 0.03), rr(b.x, b.y, b.w, b.h, '#2b3640', 0.02, { stroke: 0 }), ov(b.x, b.y, b.w, b.h, 'hline', '#0b1218', 0.12, 0.35, 0.02));
      S.push(rr(b.x, b.y, b.w, 0.16, '#b8bec4', 0.01), ov(b.x, b.y, b.w, 0.16, 'hline', '#6b7480', 0.055, 0.8, 0.01), ln([[b.x, b.y + 0.16], [b.x + b.w, b.y + 0.16]], K, 0.014));
      S.push(rr(b.x - 0.06, b.y - 0.07, b.w + 0.12, b.h + 0.08, null, 0.03, { stroke: K, sw: 0.02 }));
      for (i = 0; i < 6; i++) S.push(rr(b.x + 0.02 + i * 0.13, b.y + b.h - 0.04, 0.07, 0.04, i % 2 ? '#ffd23f' : DARK, 0, { stroke: 0 }));
      S.push(el(b.x + b.w / 2 - 0.05, b.y - 0.2, 0.1, 0.1, '#ffffff'), tx(b.x + b.w / 2, b.y - 0.15, String(n + 1), 0.07, K));
    });
    // じむしょ（みぎ）
    S.push(rr(2.14, 1.0, 0.72, 0.93, '#f4f0e8', 0.02), ov(2.14, 1.0, 0.72, 0.93, o.officePat || 'brick', K, 0.1, 0.2, 0.02), rr(2.1, 0.94, 0.8, 0.07, '@accent', 0.01));
    S.push(win2(2.26, 1.12, 0.22, 0.22, { cross: true }), win2(2.52, 1.12, 0.22, 0.22, { cross: true }), door(2.42, 1.5, 0.22, 0.43), rr(2.36, 1.44, 0.34, 0.05, '@accent', 0.01));
    S.push(el(2.4, 0.56, 0.24, 0.24, '#ffffff'), ln([[2.52, 0.68], [2.52, 0.6]], K, 0.02), ln([[2.52, 0.68], [2.58, 0.68]], K, 0.02));
    S.push(rr(0.12, 0.98, 0.07, 0.95, '#8a9097', 0.01));
    S.push.apply(S, lamp(0.06, 1.2)); S.push.apply(S, lamp(2.92, 1.2)); S.push.apply(S, shrub(0.0, 1.8, 0.6)); S.push.apply(S, shrub(2.45, 1.82, 0.6)); S.push.apply(S, ac(2.55, 0.86)); S.push.apply(S, aerial(0.55, 0.5));
    var out = [];
    (function fl(a) { a.forEach(function (s) { if (Array.isArray(s)) fl(s); else out.push(s); }); })(S);
    add0('garage', name, 3, 2, out, { bays: GARAGE_BAYS });
  }
  garageDesign('しゃこ', { hip: true });
  garageDesign('レンガの しゃこ', { wall: '#c25b3f', roofFill: '@roof', roofPat: 'scale', officePat: 'tile' });

  /* ================= たての えき（1×2・1×3） ================= */
  function arcPts(cx, cy, rx, ry, n) { var p = [], i; for (i = 0; i <= n; i++) { var a = Math.PI + Math.PI * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return p; }
  function stationTall(h, o) {
    var by = h - 0.07, fh = o.fh || 0.5, fy = by - fh, ty = o.ty || 0.4, S = [shadow(1, h)], i, rp, nm = o.wall || '#f0dcc8';
    // うしろの たかい ぶぶん（とけいとう・ドーム）
    if (o.tower) { S.push(rr(0.36, ty - 0.24, 0.28, 0.3, nm, 0.02), ov(0.36, ty - 0.24, 0.28, 0.3, o.pat || 'brick', K, 0.1, 0.2, 0.02)); var tp = [[0.32, ty - 0.22], [0.5, ty - 0.5], [0.68, ty - 0.22]]; S.push(po(tp, '@roof'), pov(tp, 'scale', K, 0.1, 0.3), el(0.43, ty - 0.2, 0.14, 0.14, '#ffffff'), ln([[0.5, ty - 0.13], [0.5, ty - 0.18]], K, 0.014), ln([[0.5, ty - 0.13], [0.54, ty - 0.13]], K, 0.014)); }
    if (o.dome) { S.push(rr(0.28, ty - 0.14, 0.44, 0.2, nm, 0.02), ov(0.28, ty - 0.14, 0.44, 0.2, o.pat || 'brick', K, 0.1, 0.2, 0.02)); var dp = arcPts(0.5, ty - 0.14, 0.26, 0.3, 10); S.push(po(dp, '@roof'), pov(dp, 'scale', K, 0.1, 0.3), ln([[0.5, ty - 0.44], [0.5, ty - 0.56]], MET, 0.02), el(0.475, ty - 0.6, 0.05, 0.05, '#ffd23f', { lit: true })); for (i = 0; i < 3; i++) S.push(rr(0.33 + i * 0.12, ty - 0.1, 0.07, 0.1, GL, 0.01, { lit: true })); }
    // やねの ひら（まえから うしろへ）
    rp = [[0.04, fy + 0.05], [0.11, ty], [0.89, ty], [0.96, fy + 0.05]];
    if (o.roof === 'glass') { S.push(po(rp, '#bfe3f5', { lit: true }), pov(rp, 'stripe', '#ffffff', 0.1, 0.8)); for (i = 1; i < 7; i++) { var yy = ty + (fy - ty) * i / 7, k = i / 7; S.push(ln([[0.11 - 0.07 * k, yy], [0.89 + 0.07 * k, yy]], '#8fb4c8', 0.012)); } S.push(po(rp, null, { stroke: K, sw: 0.02 })); }
    else if (o.roof === 'metal') { S.push(po(rp, '@roof'), pov(rp, 'stripe', K, 0.14, 0.3)); }
    else { S.push(po(rp, '@roof'), pov(rp, 'scale', K, 0.1, 0.3)); }
    S.push(ln([[0.5, ty], [0.5, fy - 0.26]], K, 0.02, { a: 0.5 }), ln([[0.11, ty], [0.04, fy + 0.05]], K, 0.01, { a: 0.4 }));
    // やねの まど・ドーマー
    var n = o.dormers || 2; for (i = 0; i < n; i++) { var dy = ty + 0.12 + i * ((fy - ty - 0.5) / Math.max(1, n - 1 || 1)); for (var sd = 0; sd < 2; sd++) { var dx = sd ? 0.64 : 0.2; S.push(grp([rr(dx, dy, 0.16, 0.12, '#ffffff', 0.02), rr(dx + 0.02, dy + 0.02, 0.12, 0.08, GL, 0.01, { lit: true, stroke: 0 }), po([[dx - 0.02, dy], [dx + 0.08, dy - 0.07], [dx + 0.18, dy]], o.dormerRoof || '#7d8590', { sw: 0.014 })])); } }
    // せいめん
    S.push(rr(0.1, fy, 0.8, fh, nm, 0.02), ov(0.1, fy, 0.8, fh, o.pat || 'brick', K, 0.1, 0.2, 0.02), rr(0.1, fy, 0.06, fh, LIGHT, 0.01), rr(0.84, fy, 0.06, fh, LIGHT, 0.01));
    if (o.gable !== false) { var gp = [[0.06, fy + 0.03], [0.5, fy - 0.34], [0.94, fy + 0.03]]; S.push(po(gp, '@roof'), pov(gp, o.roof === 'metal' ? 'stripe' : 'scale', K, 0.1, 0.3), po([[0.18, fy + 0.0], [0.5, fy - 0.24], [0.82, fy + 0.0]], nm, { stroke: 0 }), el(0.41, fy - 0.2, 0.18, 0.18, '#ffffff'), ln([[0.5, fy - 0.11], [0.5, fy - 0.17]], K, 0.016), ln([[0.5, fy - 0.11], [0.55, fy - 0.11]], K, 0.016)); }
    else S.push(rr(0.04, fy - 0.07, 0.92, 0.08, '@accent', 0.01), rr(0.1, fy - 0.0, 0.8, 0.02, '#cfd8df', 0.005));
    S.push(win2(0.17, fy + 0.12, 0.17, 0.2, { cross: true }), win2(0.66, fy + 0.12, 0.17, 0.2, { cross: true }));
    S.push(board(0.5, fy + 0.04, 0.3, 0.09, 'えき', '#ffffff', K, 0.07), rr(0.34, by - 0.36, 0.32, 0.06, '@accent', 0.01), glassDoor(0.4, by - 0.3, 0.2, 0.3), rr(0.34, by - 0.04, 0.32, 0.04, STONE, 0.01), rr(0.34, by - 0.3, 0.04, 0.3, STONE, 0.01), rr(0.62, by - 0.3, 0.04, 0.3, STONE, 0.01));
    S.push.apply(S, shrub(0.0, by - 0.13, 0.55)); S.push.apply(S, shrub(0.72, by - 0.13, 0.55)); S.push.apply(S, lamp(0.08, by - 0.28)); S.push.apply(S, lamp(0.9, by - 0.28));
    if (o.extra) o.extra(S, { by: by, fy: fy, ty: ty, h: h });
    return S;
  }
  add('station', 'あかい やねの えき（たて）', 1, 2, stationTall(2, { dormers: 2, tower: false, ty: 0.3 }));
  add('station', 'ガラスの えき（たて）', 1, 2, stationTall(2, { wall: '#e8f1f7', pat: 'tile', roof: 'glass', gable: false, dormers: 0, ty: 0.3, extra: function (S, g) { for (var i = 0; i < 2; i++) S.push(rr(0.12 + i * 0.68, g.fy + 0.05, 0.04, g.by - g.fy - 0.05, '#8a9097', 0.005, { stroke: 0 })); S.push(rr(0.3, g.ty - 0.1, 0.4, 0.14, '#ffffff', 0.02), tx(0.5, g.ty - 0.03, 'えき', 0.08, K)); } }));
  add('station', 'とけいとうの えき（たて）', 1, 2, stationTall(2, { wall: '#d8d2c8', pat: 'stone', tower: true, dormers: 1, ty: 0.46 }));
  add('station_big', 'ながい やねの えき（たて）', 1, 3, stationTall(3, { dormers: 4, tower: false, ty: 0.3, fh: 0.55 }));
  add('station_big', 'ドームの えき（たて）', 1, 3, stationTall(3, { wall: '#fff4e0', dome: true, dormers: 3, ty: 0.62, fh: 0.55 }));
  add('station_big', 'ガラスの ホームえき（たて）', 1, 3, stationTall(3, { wall: '#e8f1f7', pat: 'tile', roof: 'glass', gable: false, dormers: 0, ty: 0.3, fh: 0.55, extra: function (S, g) { for (var i = 0; i < 2; i++) S.push(rr(0.12 + i * 0.68, g.fy + 0.05, 0.04, g.by - g.fy - 0.05, '#8a9097', 0.005, { stroke: 0 })); S.push(rr(0.25, g.ty - 0.1, 0.5, 0.14, '#ffffff', 0.02), tx(0.5, g.ty - 0.03, 'えき', 0.08, K), rr(0.46, 0.0, 0.08, 0.2, MET, 0.01), el(0.44, -0.06, 0.12, 0.12, '#ef476f', { lit: true })); } }));

  /* ================= モダンな えき（2×1・3×1） ================= */
  function ribbon(x, y, w, h) { return grp([rr(x, y, w, h, '#ffffff', 0.015), rr(x + 0.015, y + 0.015, w - 0.03, h - 0.03, GL, 0.008, { lit: true, stroke: 0 }), ov(x + 0.015, y + 0.015, w - 0.03, h - 0.03, 'stripe', '#ffffff', 0.18, 0.7)]); }
  function pillars(xs, y, h) { return xs.map(function (x) { return rr(x, y, 0.04, h, '#8a9097', 0.005); }); }
  function clockAt(cx, y) { return [el(cx - 0.06, y, 0.12, 0.12, '#ffffff'), ln([[cx, y + 0.06], [cx, y + 0.02]], K, 0.014), ln([[cx, y + 0.06], [cx + 0.03, y + 0.06]], K, 0.014)]; }
  add('station', 'モダン えき', 2, 1, (function () {
    var S = [shadow(2, 1)].concat(box2(0.1, 0.44, 1.8, 0.49, '@wall', ['tile', 0.12, 0.12])), i;
    S.push(po([[0.02, 0.4], [0.5, 0.2], [1.0, 0.26], [1.5, 0.18], [1.98, 0.38], [1.98, 0.44], [0.02, 0.44]], '@roof'), ov(0.02, 0.2, 1.96, 0.24, 'hline', '#ffffff', 0.05, 0.25), ln([[0.02, 0.44], [1.98, 0.44]], K, 0.02));
    S.push(rr(0.78, 0.04, 0.44, 0.15, '@accent', 0.02), tx(1, 0.115, 'えき', 0.11, '#ffffff'), rr(0.97, 0.19, 0.06, 0.07, MET, 0.005, { stroke: 0 }));
    S.push(rr(0.3, 0.48, 1.4, 0.43, GL, 0.01, { lit: true }), ov(0.3, 0.48, 1.4, 0.43, 'stripe', '#ffffff', 0.35, 0.8), ln([[0.3, 0.64], [1.7, 0.64]], '#ffffff', 0.016), rr(0.3, 0.48, 1.4, 0.43, null, 0.01, { stroke: K, sw: 0.02 }));
    for (i = 0; i < 3; i++) S.push(glassDoor(0.82 + i * 0.12, 0.66, 0.11, 0.27));
    S.push(rr(0.78, 0.6, 0.44, 0.04, '#ffffff', 0.01), clockAt(1, 0.48));
    pillars([0.26, 0.68, 1.3, 1.7], 0.44, 0.49).forEach(function (p) { S.push(p); });
    S.push(ribbon(0.14, 0.52, 0.1, 0.3), ribbon(1.76, 0.52, 0.1, 0.3), rr(0.1, 0.9, 1.8, 0.04, STONE, 0.01));
    S.push(rr(0.44, 0.84, 0.18, 0.05, '#4361ee', 0.01), el(0.44, 0.88, 0.05, 0.05, DARK), el(0.57, 0.88, 0.05, 0.05, DARK));
    S.push.apply(S, lamp(0.18, 0.74)); S.push.apply(S, lamp(1.8, 0.74)); S.push.apply(S, shrub(0.0, 0.82, 0.5)); S.push.apply(S, shrub(1.7, 0.82, 0.5));
    return S;
  })());
  add('station', 'アーチの えき', 2, 1, (function () {
    var S = [shadow(2, 1)];
    S.push(rr(0.1, 0.5, 0.58, 0.43, '#f4f0e8', 0.02), ov(0.1, 0.5, 0.58, 0.43, 'tile', K, 0.12, 0.12, 0.02), rr(1.32, 0.5, 0.58, 0.43, '#f4f0e8', 0.02), ov(1.32, 0.5, 0.58, 0.43, 'tile', K, 0.12, 0.12, 0.02), rr(0.06, 0.44, 0.66, 0.08, '@roof', 0.01), rr(1.28, 0.44, 0.66, 0.08, '@roof', 0.01));
    S.push(ribbon(0.16, 0.58, 0.46, 0.16), ribbon(1.38, 0.58, 0.46, 0.16), rr(0.16, 0.8, 0.46, 0.06, '@accent', 0.01), rr(1.38, 0.8, 0.46, 0.06, '@accent', 0.01));
    S.push(po(archPts(0.6, 0.06, 0.8, 0.87), '#ffffff'), po(archPts(0.65, 0.11, 0.7, 0.82), GL, { lit: true, stroke: 0 }), pov(archPts(0.65, 0.11, 0.7, 0.82), 'stripe', '#ffffff', 0.175, 0.8), ln([[1, 0.46], [1, 0.9]], '#ffffff', 0.016), ln([[0.65, 0.5], [1.35, 0.5]], '#ffffff', 0.016));
    S.push(rr(0.9, 0.2, 0.2, 0.09, '#ffffff', 0.02), tx(1, 0.245, 'えき', 0.07, K), clockAt(1, 0.3));
    S.push(glassDoor(0.86, 0.62, 0.13, 0.31), glassDoor(1.01, 0.62, 0.13, 0.31), rr(0.82, 0.56, 0.36, 0.05, '@accent', 0.01), rr(0.6, 0.9, 0.8, 0.04, STONE, 0.01));
    S.push.apply(S, lamp(0.76, 0.76)); S.push.apply(S, lamp(1.22, 0.76)); S.push.apply(S, shrub(0.0, 0.82, 0.55)); S.push.apply(S, shrub(1.7, 0.82, 0.55)); S.push.apply(S, shrub(0.45, 0.86, 0.35)); S.push.apply(S, shrub(1.3, 0.86, 0.35));
    return S;
  })());
  add('station_big', 'モダン ターミナル', 3, 1, (function () {
    var S = [shadow(3, 1)].concat(box2(0.1, 0.46, 2.8, 0.47, '@wall', ['tile', 0.12, 0.12])), i;
    S.push(po([[0.02, 0.42], [0.7, 0.24], [1.5, 0.3], [2.3, 0.22], [2.98, 0.4], [2.98, 0.46], [0.02, 0.46]], '@roof'), ov(0.02, 0.22, 2.96, 0.24, 'hline', '#ffffff', 0.05, 0.25), ln([[0.02, 0.46], [2.98, 0.46]], K, 0.02));
    S.push(rr(1.2, 0.04, 0.6, 0.17, '@accent', 0.02), tx(1.5, 0.125, 'えき', 0.13, '#ffffff'), rr(1.35, 0.21, 0.05, 0.1, MET, 0.005, { stroke: 0 }), rr(1.6, 0.21, 0.05, 0.1, MET, 0.005, { stroke: 0 }));
    S.push(rr(0.9, 0.5, 1.2, 0.41, GL, 0.01, { lit: true }), ov(0.9, 0.5, 1.2, 0.41, 'stripe', '#ffffff', 0.3, 0.8), ln([[0.9, 0.66], [2.1, 0.66]], '#ffffff', 0.016), rr(0.9, 0.5, 1.2, 0.41, null, 0.01, { stroke: K, sw: 0.02 }));
    for (i = 0; i < 4; i++) S.push(glassDoor(1.13 + i * 0.2, 0.66, 0.18, 0.27));
    S.push(rr(1.08, 0.6, 0.84, 0.04, '#ffffff', 0.01), clockAt(1.5, 0.48));
    pillars([0.88, 1.28, 1.7, 2.08], 0.46, 0.47).forEach(function (p) { S.push(p); });
    for (i = 0; i < 3; i++) { S.push(ribbon(0.16 + i * 0.24, 0.55, 0.2, 0.2), ribbon(2.2 + i * 0.24, 0.55, 0.2, 0.2)); }
    S.push(rr(0.14, 0.8, 0.7, 0.05, '@accent', 0.01), rr(2.16, 0.8, 0.7, 0.05, '@accent', 0.01), rr(0.1, 0.9, 2.8, 0.04, STONE, 0.01));
    for (i = 0; i < 4; i++) S.push(rr(0.2 + i * 0.16, 0.86, 0.1, 0.04, '#8a9097', 0.01), rr(2.26 + i * 0.16, 0.86, 0.1, 0.04, '#8a9097', 0.01));
    S.push.apply(S, lamp(0.86, 0.74)); S.push.apply(S, lamp(2.12, 0.74)); S.push.apply(S, shrub(0.0, 0.82, 0.6)); S.push.apply(S, shrub(2.7, 0.82, 0.6));
    return S;
  })());
  add('station_big', 'ガラスドームの えき', 3, 1, (function () {
    var S = [shadow(3, 1)], i, dp = [];
    S.push(rr(0.08, 0.52, 0.94, 0.41, '#f4f0e8', 0.02), ov(0.08, 0.52, 0.94, 0.41, 'tile', K, 0.12, 0.12, 0.02), rr(1.98, 0.52, 0.94, 0.41, '#f4f0e8', 0.02), ov(1.98, 0.52, 0.94, 0.41, 'tile', K, 0.12, 0.12, 0.02), rr(0.04, 0.46, 1.0, 0.08, '@roof', 0.01), rr(1.96, 0.46, 1.0, 0.08, '@roof', 0.01));
    for (i = 0; i < 3; i++) S.push(ribbon(0.14 + i * 0.3, 0.6, 0.26, 0.16), ribbon(2.04 + i * 0.3, 0.6, 0.26, 0.16));
    S.push(rr(0.14, 0.82, 0.84, 0.05, '@accent', 0.01), rr(2.02, 0.82, 0.84, 0.05, '@accent', 0.01));
    S.push(rr(0.96, 0.4, 1.08, 0.53, '#ffffff', 0.02), rr(1.0, 0.44, 1.0, 0.45, GL, 0.01, { lit: true, stroke: 0 }), ov(1.0, 0.44, 1.0, 0.45, 'stripe', '#ffffff', 0.25, 0.8));
    for (i = 0; i <= 14; i++) { var a = Math.PI + Math.PI * i / 14; dp.push([1.5 + Math.cos(a) * 0.5, 0.42 + Math.sin(a) * 0.4]); }
    S.push(po(dp, '#bfe3f5', { lit: true }), pov(dp, 'stripe', '#ffffff', 0.125, 0.8));
    for (i = 1; i < 4; i++) S.push(ln([[1.5, 0.02], [1.5 + (i - 2) * 0.28, 0.42]], '#8fb4c8', 0.012));
    S.push(po(dp, null, { stroke: K, sw: 0.02 }), ln([[1.5, 0.02], [1.5, -0.1]], MET, 0.02), el(1.47, -0.15, 0.06, 0.06, '#ffd23f', { lit: true }));
    S.push(rr(1.3, 0.3, 0.4, 0.1, '#ffffff', 0.02), tx(1.5, 0.35, 'えき', 0.075, K), clockAt(1.5, 0.16));
    for (i = 0; i < 3; i++) S.push(glassDoor(1.2 + i * 0.2, 0.62, 0.18, 0.31));
    S.push(rr(1.14, 0.56, 0.72, 0.05, '@accent', 0.01), rr(0.96, 0.9, 1.08, 0.04, STONE, 0.01));
    pillars([1.0, 1.96], 0.4, 0.53).forEach(function (p) { S.push(p); });
    S.push.apply(S, lamp(1.04, 0.74)); S.push.apply(S, lamp(1.94, 0.74)); S.push.apply(S, shrub(0.0, 0.82, 0.6)); S.push.apply(S, shrub(2.7, 0.82, 0.6)); S.push.apply(S, shrub(1.0, 0.86, 0.35)); S.push.apply(S, shrub(1.7, 0.86, 0.35));
    return S;
  })());

  /* ================= えき ================= */
  (function () { // えき 2×1
    var S = [shadow(2, 1)].concat(box2(0.08, 0.4, 1.84, 0.53, '#fff4e0', ['brick', 0.1, 0.18])), rpL = [[0.0, 0.48], [0.18, 0.24], [0.76, 0.24], [0.76, 0.48]], rpR = [[1.24, 0.48], [1.24, 0.24], [1.82, 0.24], [2.0, 0.48]];
    S.push(po(rpL, '@roof'), pov(rpL, 'scale', K, 0.1, 0.3), po(rpR, '@roof'), pov(rpR, 'scale', K, 0.1, 0.3));
    S.push(rr(0.72, 0.16, 0.56, 0.78, '#fff4e0', 0.02), ov(0.72, 0.16, 0.56, 0.78, 'brick', K, 0.1, 0.18, 0.02), po([[0.66, 0.2], [1.0, -0.06], [1.34, 0.2]], '@roof'), pov([[0.66, 0.2], [1.0, -0.06], [1.34, 0.2]], 'scale', K, 0.1, 0.3));
    S.push(el(0.88, 0.05, 0.24, 0.24, '#ffffff'), ln([[1, 0.17], [1, 0.08]], K, 0.02), ln([[1, 0.17], [1.07, 0.17]], K, 0.02), board(1, 0.34, 0.4, 0.11, 'えき', '#ffffff', K, 0.08));
    S.push(rr(0.84, 0.46, 0.32, 0.06, '@accent', 0.01), glassDoor(0.88, 0.52, 0.24, 0.41), rr(0.84, 0.9, 0.32, 0.04, STONE, 0.01));
    for (i2 = 0; i2 < 2; i2++) { S.push.apply(S, win2(0.18 + i2 * 0.28, 0.56, 0.2, 0.2, { cross: true })); S.push.apply(S, win2(1.34 + i2 * 0.28, 0.56, 0.2, 0.2, { cross: true })); }
    S.push(cornice(0.06, 0.4, 0.68), cornice(1.26, 0.4, 0.68), rr(1.78, 0.5, 0.14, 0.28, '#ffd23f', 0.01, { lit: true }));
    S.push.apply(S, lamp(0.62, 0.7)); S.push.apply(S, lamp(1.34, 0.7)); S.push.apply(S, shrub(0.0, 0.82, 0.6)); S.push.apply(S, shrub(1.7, 0.82, 0.6));
    add('station', 'えき', 2, 1, S);
  })();
  var i2;
  (function () { // おおきい えき 3×1
    var S = [shadow(3, 1)].concat(box2(0.08, 0.42, 2.84, 0.51, '#f0dcc8', ['brick', 0.1, 0.28])), i, rpL = [[0.0, 0.5], [0.2, 0.28], [1.0, 0.28], [1.0, 0.5]], rpR = [[2.0, 0.5], [2.0, 0.28], [2.8, 0.28], [3.0, 0.5]];
    S.push(po(rpL, '@roof'), pov(rpL, 'scale', K, 0.1, 0.3), po(rpR, '@roof'), pov(rpR, 'scale', K, 0.1, 0.3));
    S.push(rr(0.98, 0.12, 1.04, 0.82, '#fff4e0', 0.02), ov(0.98, 0.12, 1.04, 0.82, 'brick', K, 0.1, 0.18, 0.02), po(archPts(1.18, 0.2, 0.64, 0.5), GL, { lit: true }), ln([[1.5, 0.2], [1.5, 0.7]], '#ffffff', 0.02), ln([[1.18, 0.5], [1.82, 0.5]], '#ffffff', 0.02));
    var dome = [[0.92, 0.16], [1.1, 0.0], [1.5, -0.1], [1.9, 0.0], [2.08, 0.16]]; S.push(po(dome, '@roof'), pov(dome, 'scale', K, 0.1, 0.3));
    S.push(el(1.4, 0.0, 0.2, 0.2, '#ffffff'), ln([[1.5, 0.1], [1.5, 0.03]], K, 0.02), ln([[1.5, 0.1], [1.56, 0.1]], K, 0.02), board(1.5, 0.74, 0.5, 0.11, 'えき', '#ffffff', K, 0.08));
    S.push(rr(1.1, 0.7, 0.8, 0.06, '@accent', 0.01), glassDoor(1.2, 0.76, 0.28, 0.18), glassDoor(1.52, 0.76, 0.28, 0.18), rr(1.1, 0.92, 0.8, 0.03, STONE, 0.01), rr(1.08, 0.7, 0.04, 0.24, STONE, 0.01), rr(1.88, 0.7, 0.04, 0.24, STONE, 0.01));
    for (i = 0; i < 3; i++) { S.push.apply(S, win2(0.15 + i * 0.28, 0.58, 0.2, 0.22, { cross: true })); S.push.apply(S, win2(2.17 + i * 0.28, 0.58, 0.2, 0.22, { cross: true })); }
    S.push(cornice(0.06, 0.42, 0.94), cornice(2.0, 0.42, 0.94), rr(0.1, 0.85, 0.9, 0.05, '#cfd8df', 0.01), rr(2.0, 0.85, 0.9, 0.05, '#cfd8df', 0.01));
    S.push.apply(S, lamp(1.0, 0.72)); S.push.apply(S, lamp(1.98, 0.72)); S.push.apply(S, shrub(0.0, 0.82, 0.65)); S.push.apply(S, shrub(2.7, 0.82, 0.65)); S.push.apply(S, shrub(1.0, 0.86, 0.4)); S.push.apply(S, shrub(1.7, 0.86, 0.4));
    add('station_big', 'おおきい えき', 3, 1, S);
  })();
  /* ================= 2つめ（1しゅるいに 1つしか なかった たてもの） ================= */
  function winGrid(S, x0, y0, cols, rows, dx, dy, w, h, o, skip) { for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) { if (skip && skip(c, r)) continue; S.push.apply(S, win2(x0 + c * dx, y0 + r * dy, w, h, o || { cross: false })); } }
  shop('pan', 'パンや 2', { text: 'ベーカリー', awning: '#ff8a3d', wall: '#f6e1d8', roofKind: 'flat', band: '#ff8a3d', signSize: 0.055, win: function () { var S = win2(0.15, 0.7, 0.24, 0.17, { cross: false }), i; for (i = 0; i < 2; i++) S.push(el(0.2 + i * 0.09, 0.78, 0.07, 0.05, '#e0a458', { stroke: 0 })); S.push.apply(S, win2(0.61, 0.7, 0.24, 0.17, { cross: false })); S.push(rr(0.66, 0.78, 0.14, 0.06, '#ffd23f', 0.01, { stroke: 0 })); return S; } });
  shop('konbini', 'コンビニ 2', { text: 'コンビニ', awning: '#4361ee', wall: '#e6eef5', pattern: ['tile', 0.1, 0.12], roofKind: 'hip', signSize: 0.065, signFill: '#ffffff', doorGlass: true });
  shop('hanaya', 'はなや 2', { text: 'はな', awning: '#c77dff', wall: '#e4efe2', pattern: ['board', 0.1, 0.2], roofKind: 'hip', signFill: '#f3e5ff', extra: function (S) { var i, cols = ['#c77dff', '#ffd23f', '#ef476f', '#ffffff']; for (i = 0; i < 4; i++) S.push(rr(0.72 + i * 0.065, 0.84, 0.055, 0.08, WD, 0.01), el(0.725 + i * 0.065, 0.79, 0.045, 0.06, cols[i], { stroke: 0 })); } });
  shop('ramen', 'ラーメンや 2', { text: 'ラーメン', awning: '#ffd23f', wall: '#33404d', pattern: ['board', 0.1, 0.3], roofKind: 'flat', band: '#c1121f', signFill: '#ffd23f', signColor: '#c1121f', signSize: 0.06, doorFill: '#6b3f1f' });
  shop('cake', 'ケーキや 2', { text: 'ケーキ', awning: '#ff8fab', wall: '#fff4e0', pattern: ['tile', 0.12, 0.12], roofKind: 'hip', signFill: '#ffe3ec', extra: function (S) { S.push(el(0.4, 0.0, 0.2, 0.18, '#ffffff'), el(0.45, -0.06, 0.1, 0.09, '#ef476f', { stroke: 0 })); } });

  (function () { // ゆうびんきょく 2（モダン）
    var S = [shadow(1, 1)].concat(box2(0.1, 0.42, 0.8, 0.51, '#e6eef5', ['tile', 0.12, 0.12]));
    S.push(rr(0.04, 0.34, 0.92, 0.1, '#ffd23f', 0.01), ov(0.04, 0.34, 0.92, 0.1, 'stripe', '#ffffff', 0.12, 0.4, 0.01), rr(0.47, 0.1, 0.05, 0.25, MET, 0.005), el(0.36, 0.0, 0.28, 0.28, '#ef476f'), tx(0.5, 0.15, '〒', 0.17, '#ffffff'));
    S.push.apply(S, win2(0.16, 0.52, 0.3, 0.22, { cross: true })); S.push(glassDoor(0.6, 0.6, 0.2, 0.33), rr(0.56, 0.55, 0.28, 0.06, '#ffd23f', 0.01));
    S.push(rr(0.12, 0.72, 0.12, 0.2, '#c1121f', 0.02), rr(0.14, 0.76, 0.08, 0.025, K, 0.005, { stroke: 0 }), el(0.1, 0.68, 0.16, 0.1, '#c1121f'));
    S.push.apply(S, shrub(0.02, 0.84, 0.5)); S.push.apply(S, shrub(0.74, 0.86, 0.45));
    add('post', 'ゆうびんきょく 2', 1, 1, S);
  })();

  (function () { // びょういん 2 2×2
    var S = [shadow(2, 2)].concat(box2(0.1, 0.62, 1.8, 1.31, '#ffffff', ['tile', 0.16, 0.12])), r;
    S.push(rr(0.1, 0.62, 1.8, 0.08, '#4cc9f0', 0.01), rr(0.72, 0.3, 0.56, 0.34, '#ffffff', 0.02), ov(0.72, 0.3, 0.56, 0.34, 'tile', K, 0.16, 0.12, 0.02), rr(0.96, 0.36, 0.08, 0.22, '#ef476f', 0.01, { stroke: 0 }), rr(0.89, 0.43, 0.22, 0.08, '#ef476f', 0.01, { stroke: 0 }), cornice(0.06, 0.58, 1.88), cornice(0.68, 0.26, 0.64));
    winGrid(S, 0.2, 0.8, 5, 2, 0.34, 0.3, 0.2, 0.18, { cross: false });
    winGrid(S, 0.2, 1.5, 5, 1, 0.34, 0.3, 0.2, 0.2, { cross: false }, function (c) { return c === 2; });
    S.push(rr(0.66, 1.42, 0.68, 0.07, '#4cc9f0', 0.01), rr(0.7, 1.49, 0.04, 0.44, STONE, 0.01), rr(1.26, 1.49, 0.04, 0.44, STONE, 0.01), glassDoor(0.8, 1.52, 0.4, 0.41));
    S.push(rr(1.62, 1.6, 0.24, 0.22, '#ffffff', 0.02), rr(1.7, 1.64, 0.08, 0.14, '#ef476f', 0.005, { stroke: 0 }), rr(1.66, 1.68, 0.16, 0.06, '#ef476f', 0.005, { stroke: 0 }));
    S.push.apply(S, shrub(0.0, 1.8, 0.8)); S.push.apply(S, shrub(1.7, 1.84, 0.7)); S.push.apply(S, lamp(0.62, 1.72));
    add('hospital', 'びょういん 2', 2, 2, S);
  })();

  (function () { // けいさつしょ 2 2×2
    var S = [shadow(2, 2)].concat(box2(0.12, 0.64, 1.76, 1.29, '#cfe3f5', ['brick', 0.1, 0.22])), i;
    S.push(rr(0.08, 0.6, 1.84, 0.07, DARK, 0.01), po([[0.5, 0.6], [1, 0.34], [1.5, 0.6]], '#e6eef5'), el(0.9, 0.42, 0.2, 0.2, '#ffd23f'), tx(1, 0.525, '★', 0.13, '#14283c'), el(0.95, 0.22, 0.1, 0.1, '#ef476f', { lit: true }));
    winGrid(S, 0.22, 0.82, 2, 2, 0.17, 0.3, 0.13, 0.2, { cross: false }); winGrid(S, 1.45, 0.82, 2, 2, 0.17, 0.3, 0.13, 0.2, { cross: false });
    for (i = 0; i < 4; i++) S.push(rr(0.64 + i * 0.24 - (i > 1 ? 0 : 0), 1.0, 0.06, 0.93, '#e6eef5', 0.01));
    S.push(rr(0.6, 0.94, 0.8, 0.07, '#e6eef5', 0.01), rr(0.82, 1.45, 0.36, 0.48, DARK, 0.02), ln([[1, 1.45], [1, 1.93]], K, 0.02), knob(0.95, 1.7), knob(1.03, 1.7), board(1, 1.2, 0.5, 0.12, 'けいさつ', '#14283c', '#ffffff', 0.07));
    S.push(rr(1.74, 0.64, 0.02, 0.5, MET, 0.004, { stroke: 0 }), po([[1.76, 0.64], [1.9, 0.7], [1.76, 0.78]], '#4361ee', { sw: 0.01 }));
    S.push.apply(S, shrub(0.0, 1.82, 0.7)); S.push.apply(S, shrub(1.72, 1.82, 0.7)); S.push.apply(S, lamp(0.56, 1.72));
    add('police', 'けいさつしょ 2', 2, 2, S);
  })();

  (function () { // がっこう 2 3×2（れんが＋とけいとう）
    var S = [shadow(3, 2)].concat(box2(0.1, 0.72, 2.8, 1.21, '#c25b3f', ['brick', 0.1, 0.2])), c, x;
    S.push(rr(1.2, 0.28, 0.6, 0.5, '#c25b3f', 0.02), ov(1.2, 0.28, 0.6, 0.5, 'brick', K, 0.1, 0.2, 0.02), po([[1.12, 0.32], [1.5, 0.0], [1.88, 0.32]], DARK), el(1.38, 0.38, 0.24, 0.24, '#ffffff'), ln([[1.5, 0.5], [1.5, 0.42]], K, 0.016), ln([[1.5, 0.5], [1.56, 0.5]], K, 0.016), cornice(0.06, 0.68, 2.88));
    for (c = 0; c < 7; c++) { x = 0.22 + c * 0.38; if (Math.abs(x + 0.1 - 1.5) < 0.32) continue; S.push.apply(S, win2(x, 0.86, 0.2, 0.22, { cross: false })); S.push.apply(S, win2(x, 1.34, 0.2, 0.24, { cross: false })); }
    S.push.apply(S, win2(1.32, 0.86, 0.36, 0.22, { cross: false }));
    S.push(rr(1.26, 1.4, 0.48, 0.53, '#33404d', 0.02), ln([[1.5, 1.4], [1.5, 1.93]], K, 0.02), knob(1.44, 1.68), knob(1.52, 1.68), rr(1.2, 1.34, 0.6, 0.06, STONE, 0.01), rr(1.18, 1.88, 0.64, 0.05, STONE, 0.01));
    S.push(rr(2.7, 0.35, 0.02, 0.6, MET, 0.004, { stroke: 0 }), po([[2.72, 0.35], [2.88, 0.42], [2.72, 0.5]], '#ef476f', { sw: 0.01 }));
    S.push.apply(S, shrub(0.0, 1.82, 0.8)); S.push.apply(S, shrub(2.6, 1.82, 0.8)); S.push.apply(S, tree(2.55, 1.2, 0.7));
    add('school', 'がっこう 2', 3, 2, S);
  })();

  (function () { // しょうぼうしょ 2 2×2（アーチの ガレージ）
    var S = [shadow(2, 2)].concat(box2(0.1, 0.62, 1.8, 1.31, '#c1121f', ['brick', 0.1, 0.2])), i;
    S.push(rr(0.06, 0.58, 1.88, 0.07, '#e8f1f7', 0.01), rr(1.5, 0.18, 0.34, 0.44, '#c1121f', 0.02), ov(1.5, 0.18, 0.34, 0.44, 'brick', K, 0.1, 0.2, 0.02), po([[1.44, 0.2], [1.67, 0.04], [1.9, 0.2]], DARK), rr(1.6, 0.3, 0.14, 0.18, GL, 0.01, { lit: true }), el(0.9, 0.38, 0.1, 0.1, '#ef476f', { lit: true }), el(1.0, 0.38, 0.1, 0.1, '#ffd23f', { lit: true }));
    S.push(board(0.7, 0.72, 0.9, 0.12, 'しょうぼうしょ', '#ffffff', '#c1121f', 0.065));
    for (i = 0; i < 2; i++) { var x = 0.26 + i * 0.84; S.push(po(archPts(x, 1.0, 0.7, 0.93), '#e8f1f7'), pov(archPts(x, 1.0, 0.7, 0.93), 'hline', K, 0.1, 0.3), po(archPts(x + 0.05, 1.05, 0.6, 0.88), '#cfd8df', { stroke: 0, a: 0.5 })); }
    S.push(el(1.7, 1.0, 0.1, 0.1, '#ffffff'), tx(1.75, 1.05, '119', 0.045, '#c1121f'));
    S.push.apply(S, shrub(0.0, 1.82, 0.6)); S.push.apply(S, shrub(1.72, 1.84, 0.5));
    add('fire', 'しょうぼうしょ 2', 2, 2, S);
  })();

  (function () { // おおきい ビル 2（だんだんの タワー）2×3
    var S = [shadow(2, 3), rr(0.15, 1.5, 1.7, 1.43, '#e8dcc8', 0.02), ov(0.15, 1.5, 1.7, 1.43, 'stone', '#8a9097', 0.2, 0.4, 0.02), rr(0.32, 0.95, 1.36, 0.6, '#d6c7ac', 0.02), ov(0.32, 0.95, 1.36, 0.6, 'stone', '#8a9097', 0.2, 0.4, 0.02), rr(0.55, 0.5, 0.9, 0.48, '#e8dcc8', 0.02), ov(0.55, 0.5, 0.9, 0.48, 'stone', '#8a9097', 0.2, 0.4, 0.02)], i;
    S.push(cornice(0.1, 1.45, 1.8), cornice(0.28, 0.9, 1.44), cornice(0.5, 0.45, 1.0));
    S.push(po([[0.5, 0.48], [1, 0.16], [1.5, 0.48]], '#3fa38a'), pov([[0.5, 0.48], [1, 0.16], [1.5, 0.48]], 'scale', K, 0.1, 0.3), ln([[1, 0.17], [1, -0.05]], MET, 0.025), el(0.97, -0.08, 0.06, 0.06, '#ef476f', { lit: true }));
    winGrid(S, 0.68, 0.58, 4, 1, 0.2, 0.2, 0.12, 0.28, { cross: false }); winGrid(S, 0.42, 1.06, 5, 1, 0.26, 0.2, 0.15, 0.3, { cross: false });
    winGrid(S, 0.28, 1.62, 6, 2, 0.26, 0.3, 0.15, 0.2, { cross: false });
    S.push(rr(0.62, 2.4, 0.76, 0.07, '@accent', 0.01), rr(0.66, 2.47, 0.05, 0.46, STONE, 0.01), rr(1.29, 2.47, 0.05, 0.46, STONE, 0.01), glassDoor(0.76, 2.5, 0.48, 0.43), board(1, 2.24, 0.5, 0.12, 'タワー', '#ffffff', K, 0.075));
    winGrid(S, 0.25, 2.5, 2, 1, 0.22, 0.3, 0.13, 0.28, { cross: false }); winGrid(S, 1.42, 2.5, 2, 1, 0.22, 0.3, 0.13, 0.28, { cross: false });
    S.push.apply(S, shrub(0.06, 2.72, 0.9)); S.push.apply(S, shrub(1.62, 2.72, 0.9)); S.push.apply(S, lamp(0.5, 2.7)); S.push.apply(S, lamp(1.46, 2.7));
    add('building_big', 'おおきい ビル 2', 2, 3, S);
  })();

  (function () { // スーパー 2 2×2（あおい かんばん）
    var S = [shadow(2, 2)].concat(box2(0.1, 0.8, 1.8, 1.13, '#fff4e0', ['tile', 0.14, 0.12])), i;
    S.push(rr(0.06, 0.72, 1.88, 0.1, '#4361ee', 0.01), rr(0.3, 0.3, 1.4, 0.4, '#4361ee', 0.04), ov(0.3, 0.3, 1.4, 0.4, 'stripe', '#ffffff', 0.12, 0.18, 0.04), rr(0.36, 0.36, 1.28, 0.28, '#ffffff', 0.03), tx(1, 0.5, 'スーパー', 0.17, '#4361ee'), rr(0.5, 0.68, 0.04, 0.1, MET, 0.005, { stroke: 0 }), rr(1.46, 0.68, 0.04, 0.1, MET, 0.005, { stroke: 0 }));
    S.push(rr(0.2, 1.0, 1.6, 0.62, '#ffffff', 0.02), rr(0.24, 1.04, 1.52, 0.54, GL, 0.01, { lit: true, stroke: 0 }));
    for (i = 1; i < 6; i++) S.push(ln([[0.2 + i * 0.267, 1.04], [0.2 + i * 0.267, 1.58]], '#ffffff', 0.014));
    S.push(rr(0.84, 1.14, 0.32, 0.79, '#ffffff', 0.02), rr(0.87, 1.18, 0.12, 0.7, GL, 0.01, { lit: true, stroke: 0 }), rr(1.01, 1.18, 0.12, 0.7, GL, 0.01, { lit: true, stroke: 0 }));
    for (i = 0; i < 3; i++) S.push(rr(0.18 + i * 0.2, 1.74, 0.17, 0.12, WD, 0.01), el(0.2 + i * 0.2, 1.7, 0.13, 0.09, ['#ef476f', '#ff8a3d', '#3fa34d'][i], { stroke: 0 }));
    S.push(rr(1.5, 1.72, 0.26, 0.12, null, 0.01, { stroke: MET, sw: 0.02 }), ln([[1.5, 1.66], [1.56, 1.72]], MET, 0.02), ln([[1.56, 1.84], [1.74, 1.84]], MET, 0.02), el(1.55, 1.85, 0.05, 0.05, K, { stroke: 0 }), el(1.7, 1.85, 0.05, 0.05, K, { stroke: 0 }));
    S.push.apply(S, shrub(0.0, 1.84, 0.6)); S.push.apply(S, shrub(1.74, 1.84, 0.6));
    add('super', 'スーパー 2', 2, 2, S);
  })();

  (function () { // こうえん 2 2×2（あそびば）
    var S = [el(0.02, 1.7, 1.96, 0.3, '#000000', { stroke: 0, a: 0.15 }), rr(0.05, 0.85, 1.9, 1.05, '#6bd07a', 0.35, { stroke: '#3a8f4a', sw: 0.02 }), ov(0.05, 0.85, 1.9, 1.05, 'dot', '#4aa85a', 0.12, 0.4, 0.35)];
    S.push(rr(0.2, 1.52, 0.7, 0.28, '#e8d9b0', 0.05, { stroke: WD, sw: 0.03 }), ov(0.2, 1.52, 0.7, 0.28, 'dot', '#b89f6a', 0.06, 0.5, 0.05), el(0.36, 1.6, 0.12, 0.08, '#ef476f', { stroke: 0 }), rr(0.6, 1.58, 0.1, 0.1, '#4cc9f0', 0.01, { stroke: 0 }));
    S.push(rr(0.25, 0.98, 0.2, 0.06, '#ef476f', 0.01), rr(0.27, 1.04, 0.04, 0.3, MET, 0.004), rr(0.39, 1.04, 0.04, 0.3, MET, 0.004), po([[0.45, 1.0], [0.8, 1.42], [0.9, 1.38], [0.52, 0.94]], '#ffd23f'), ln([[0.28, 1.1], [0.4, 1.1]], MET, 0.015), ln([[0.28, 1.2], [0.4, 1.2]], MET, 0.015));
    S.push(ln([[1.1, 1.0], [1.8, 1.0]], '#ef476f', 0.05), ln([[1.1, 1.0], [1.02, 1.5]], MET, 0.035), ln([[1.8, 1.0], [1.88, 1.5]], MET, 0.035), ln([[1.28, 1.0], [1.28, 1.34]], K, 0.012), ln([[1.4, 1.0], [1.4, 1.34]], K, 0.012), rr(1.24, 1.34, 0.2, 0.04, WD, 0.01), ln([[1.56, 1.0], [1.56, 1.3]], K, 0.012), ln([[1.68, 1.0], [1.68, 1.3]], K, 0.012), rr(1.52, 1.3, 0.2, 0.04, '#4361ee', 0.01));
    S.push.apply(S, tree(0.05, 0.38, 1.0)); S.push.apply(S, tree(1.45, 0.3, 1.1, '#2f9d4f')); S.push.apply(S, tree(0.95, 0.7, 0.7, '#4cb85a'));
    S.push(rr(1.15, 1.7, 0.55, 0.05, WD, 0.01), rr(1.2, 1.75, 0.04, 0.1, DARK, 0.005, { stroke: 0 }), rr(1.6, 1.75, 0.04, 0.1, DARK, 0.005, { stroke: 0 }));
    S.push.apply(S, shrub(0.9, 1.78, 0.5)); S.push.apply(S, shrub(1.7, 1.38, 0.4));
    add('park', 'こうえん 2', 2, 2, S);
  })();

  (function () { // かんらんしゃ 2 3×3（パステルの ゴンドラ）
    var S = [el(0.15, 2.72, 2.7, 0.28, '#000000', { stroke: 0, a: 0.18 })], cx = 1.5, cy = 1.25, R = 1.05, i, a, cols = ['#ffb3c6', '#ffe08a', '#a8e6cf', '#a0c4ff', '#ffc8a2', '#d0b3ff'];
    S.push(rr(0.55, 2.78, 1.9, 0.12, STONE, 0.02), ov(0.55, 2.78, 1.9, 0.12, 'tile', K, 0.2, 0.2, 0.02));
    S.push(po([[1.0, 2.8], [1.46, 1.25], [1.54, 1.25], [2.0, 2.8]], '#e8f1f7', { sw: 0.02 }), ln([[1.15, 2.3], [1.85, 2.3]], MET, 0.04), ln([[1.3, 1.8], [1.7, 1.8]], MET, 0.04), ln([[1.1, 2.7], [1.5, 1.3]], '#8a9097', 0.02), ln([[1.9, 2.7], [1.5, 1.3]], '#8a9097', 0.02));
    var w1 = S.length; S.push(el(cx - R, cy - R, 2 * R, 2 * R, null, { stroke: '#ef476f', sw: 0.07 }), el(cx - R * 0.55, cy - R * 0.55, R * 1.1, R * 1.1, null, { stroke: '#ffd23f', sw: 0.05 }));
    for (i = 0; i < 8; i++) { a = i * Math.PI / 4; S.push(ln([[cx, cy], [cx + Math.cos(a) * R, cy + Math.sin(a) * R]], '#cfd8df', 0.035)); }
    wheelRot(S, w1, S.length, cx, cy, 0.05);
    for (i = 0; i < 8; i++) {
      var g1 = S.length; a = i * Math.PI / 4 + Math.PI / 8; var gx = cx + Math.cos(a) * R, gy = cy + Math.sin(a) * R;
      S.push(ln([[gx, gy - 0.02], [gx, gy + 0.07]], MET, 0.015), el(gx - 0.14, gy + 0.05, 0.28, 0.24, cols[i % 6], { lit: true }), el(gx - 0.09, gy + 0.1, 0.18, 0.1, GL, { lit: true, stroke: 0 }), ln([[gx - 0.14, gy + 0.17], [gx + 0.14, gy + 0.17]], '#ffffff', 0.015));
      gondolaOrbit(S, g1, S.length, cx, cy, gx, gy + 0.17, 0.05);
    }
    S.push(el(cx - 0.14, cy - 0.14, 0.28, 0.28, '#ffffff'), el(cx - 0.06, cy - 0.06, 0.12, 0.12, '#4361ee', { stroke: 0 }), tx(cx, cy - 1.24, '★', 0.1, '#ffd23f'));
    S.push(rr(2.15, 2.3, 0.6, 0.5, '#ffffff', 0.02), po([[2.1, 2.34], [2.45, 2.1], [2.8, 2.34]], '#4361ee'), rr(2.32, 2.5, 0.26, 0.3, '#ffe08a', 0.02), tx(2.45, 2.42, 'きっぷ', 0.07, K));
    S.push.apply(S, shrub(0.45, 2.7, 0.7)); S.push.apply(S, lamp(0.35, 2.55)); S.push.apply(S, shrub(2.6, 2.7, 0.6));
    add('ferris', 'かんらんしゃ 2', 3, 3, S);
  })();
    /* ================= はたらく くるま（よこから みた 1×1・みぎむき。ひだりむきは ゲームが ひだりみぎを はんてん） ================= */
  var CK = '#1f2328';
  function tag(S, from, an) { for (var i = from; i < S.length; i++) { (function t(x) { if (Array.isArray(x)) x.forEach(t); else x.an = an; })(S[i]); } }
  function cso(o) { var q = { sw: 0.02 }; if (o) for (var k in o) q[k] = o[k]; return q; }
  var CARSLOTS = function (wall, accent) { return { wall: wall, roof: ['#e4572e', '#4361ee', '#3fa34d', '#8a5a33'], accent: accent || ['#ffd23f', '#ff8a3d', '#4cc9f0'] }; };
  function carShadow() { return el(0.06, 0.7, 0.9, 0.09, '#000000', { stroke: 0, a: 0.2 }); }
  function wheel(cx, r) { r = (r || 0.085) + 0.015; return grp([el(cx - r, 0.75 - 2 * r, 2 * r, 2 * r, '#2a2d31', cso({ stroke: '#14171a', sw: 0.02 })), el(cx - r * 0.68, 0.75 - 1.68 * r, r * 1.36, r * 1.36, '#8a9097', cso({ stroke: '#5c6670', sw: 0.012 })), el(cx - r * 0.3, 0.75 - 1.3 * r, r * 0.6, r * 0.6, '#cfd8df', { stroke: 0 }), ln([[cx - r * 0.62, 0.75 - r], [cx + r * 0.62, 0.75 - r]], '#5c6670', 0.014, { an: { k: 'rot', sp: 2.5, w: 'move', px: r4(cx), py: r4(0.75 - r) } }), ln([[cx, 0.75 - r - r * 0.62], [cx, 0.75 - r + r * 0.62]], '#5c6670', 0.014, { an: { k: 'rot', sp: 2.5, w: 'move', px: r4(cx), py: r4(0.75 - r) } }), el(cx - r * 0.12, 0.75 - r - r * 0.12, r * 0.24, r * 0.24, '#5c6670', { stroke: 0 })]); }
  function r4(v) { return Math.round(v * 1000) / 1000; }
  function headlamp(x, y) { return el(x, y, 0.05, 0.05, '#fff6c8', { stroke: 0, lit: true }); }
  function tail(x, y) { return rr(x, y, 0.025, 0.05, '#e63946', 0.01, { stroke: 0 }); }
  function sideWin(x, y, w, h) { return grp([rr(x, y, w, h, '#cfe9f7', 0.025, cso({ stroke: CK })), po([[x + w * 0.45, y + 0.01], [x + w * 0.62, y + 0.01], [x + w * 0.3, y + h - 0.01], [x + w * 0.13, y + h - 0.01]], '#ffffff', { stroke: 0, a: 0.7 }), po([[x + w * 0.7, y + 0.01], [x + w * 0.78, y + 0.01], [x + w * 0.46, y + h - 0.01], [x + w * 0.38, y + h - 0.01]], '#ffffff', { stroke: 0, a: 0.5 })]); }
  function bar(x, y, w, c1, c2) { var h = w / 2; return grp([rr(x, y + 0.02, w, 0.035, '#2b2f33', 0.01, { stroke: 0 }), rr(x + 0.005, y - 0.015, h - 0.01, 0.04, c1, 0.015, { stroke: 0, bl: 1, lit: true }), rr(x + h + 0.005, y - 0.015, h - 0.01, 0.04, c2, 0.015, { stroke: 0, bl: 2, lit: true }), rr(x + 0.005, y - 0.015, w - 0.01, 0.015, '#ffffff', 0.008, { stroke: 0, a: 0.35 })]); }
  function beacon(x, y, col) { return grp([rr(x - 0.015, y + 0.02, 0.03, 0.03, '#2b2f33', 0.005, { stroke: 0 }), el(x - 0.03, y - 0.03, 0.06, 0.06, col, cso({ stroke: '#2b2f33', bl: 1, lit: true })), el(x - 0.018, y - 0.02, 0.025, 0.02, '#ffffff', { stroke: 0, a: 0.5 })]); }
  function bumper(x, w) { return rr(x, 0.66, w, 0.04, '#5c6670', 0.01, cso()); }

  (function () { // しょうぼうしゃ
    var S = [carShadow()], i;
    S.push(rr(0.05, 0.36, 0.64, 0.3, '@wall', 0.03, cso()), rr(0.66, 0.28, 0.3, 0.38, '@wall', 0.05, cso()), sideWin(0.76, 0.32, 0.17, 0.15), rr(0.05, 0.52, 0.64, 0.03, '#ffffff', 0, { stroke: 0 }), rr(0.66, 0.52, 0.3, 0.03, '#ffffff', 0, { stroke: 0 }));
    // ながい はしご（やねの うえ）
    var L0 = S.length;
    S.push(rr(0.08, 0.27, 0.58, 0.06, '#cfd8df', 0.01, cso({ stroke: '#8a9097' })), rr(0.08, 0.33, 0.58, 0.02, '#8a9097', 0, { stroke: 0 }));
    for (i = 0; i < 9; i++) S.push(ln([[0.11 + i * 0.065, 0.27], [0.11 + i * 0.065, 0.33]], '#8a9097', 0.01));
    S.push(rr(0.12, 0.33, 0.02, 0.04, MET, 0, { stroke: 0 }), rr(0.58, 0.33, 0.02, 0.04, MET, 0, { stroke: 0 }));
    tag(S, L0, { k: 'sway', sp: 0.5, a: 0.05, w: 'work', px: 0.1, py: 0.32 });
    for (i = 0; i < 3; i++) S.push(rr(0.1 + i * 0.2, 0.4, 0.17, 0.2, '@wall', 0.015, cso({ stroke: '#8a1d27' })), rr(0.12 + i * 0.2, 0.45, 0.13, 0.03, '#ffffff', 0, { stroke: 0, a: 0.5 }));
    S.push(bar(0.78, 0.25, 0.14, '#ff3b3b', '#ffb703'), bumper(0.92, 0.07), headlamp(0.93, 0.5), tail(0.03, 0.5), wheel(0.2), wheel(0.5), wheel(0.82));
    add('car_fire', 'しょうぼうしゃ', 1, 1, S, { slots: CARSLOTS(['#e63946', '#d62828', '#f25c54', '#c1121f']) });
  })();
  (function () { // パトカー
    var S = [carShadow()];
    S.push(rr(0.08, 0.46, 0.84, 0.2, '#1f2328', 0.04, cso({ stroke: '#0d0f11' })), po([[0.28, 0.46], [0.36, 0.3], [0.64, 0.3], [0.76, 0.46]], '@wall', cso()), rr(0.3, 0.5, 0.38, 0.1, '@wall', 0.02, { stroke: 0 }));
    S.push(po([[0.33, 0.45], [0.39, 0.33], [0.49, 0.33], [0.49, 0.45]], '#cfe9f7', cso({ stroke: CK })), po([[0.52, 0.45], [0.52, 0.33], [0.62, 0.33], [0.71, 0.45]], '#cfe9f7', cso({ stroke: CK })), ln([[0.5, 0.33], [0.5, 0.58]], CK, 0.012), tx(0.6, 0.55, '★', 0.07, '#1f2328'));
    S.push(bar(0.43, 0.27, 0.14, '#ff3b3b', '#3a86ff'), rr(0.62, 0.52, 0.14, 0.03, '#ffd23f', 0, { stroke: 0 }), headlamp(0.88, 0.5), tail(0.07, 0.5), bumper(0.9, 0.05), wheel(0.28), wheel(0.72));
    add('car_police', 'パトカー', 1, 1, S, { slots: CARSLOTS(['#ffffff', '#f4f6f8', '#eef3f8']) });
  })();
  (function () { // きゅうきゅうしゃ
    var S = [carShadow()];
    S.push(rr(0.06, 0.28, 0.6, 0.38, '#ffffff', 0.04, cso({ stroke: '#8a9097' })), po([[0.64, 0.66], [0.64, 0.28], [0.8, 0.28], [0.94, 0.46], [0.94, 0.66]], '#ffffff', cso({ stroke: '#8a9097' })), po([[0.7, 0.33], [0.79, 0.33], [0.88, 0.46], [0.7, 0.46]], '#cfe9f7', cso({ stroke: CK })));
    S.push(rr(0.06, 0.5, 0.88, 0.04, '#e63946', 0, { stroke: 0 }), rr(0.26, 0.34, 0.06, 0.15, '@wall', 0, { stroke: 0 }), rr(0.215, 0.385, 0.15, 0.06, '@wall', 0, { stroke: 0 }), rr(0.46, 0.35, 0.12, 0.12, '#cfe9f7', 0.015, cso({ stroke: '#8a9097' })));
    S.push(bar(0.7, 0.25, 0.14, '#ff3b3b', '#ff3b3b'), headlamp(0.9, 0.55), tail(0.05, 0.5), bumper(0.9, 0.06), wheel(0.22), wheel(0.78));
    add('car_ambulance', 'きゅうきゅうしゃ', 1, 1, S, { slots: CARSLOTS(['#e63946', '#d62828', '#ef476f']) });
  })();
  (function () { // バス
    var S = [carShadow()], i;
    S.push(rr(0.03, 0.26, 0.94, 0.42, '@accent', 0.06, cso({ stroke: '#33404d' })), rr(0.05, 0.28, 0.9, 0.05, '#f4f6f8', 0.02, { stroke: 0 }), rr(0.03, 0.56, 0.94, 0.04, '#ffffff', 0, { stroke: 0, a: 0.5 }));
    for (i = 0; i < 5; i++) S.push(sideWin(0.1 + i * 0.13, 0.35, 0.11, 0.16));
    S.push(grp([rr(0.76, 0.34, 0.08, 0.3, '#cfe9f7', 0.015, cso({ stroke: CK })), ln([[0.8, 0.34], [0.8, 0.64]], CK, 0.01)]), po([[0.87, 0.34], [0.95, 0.34], [0.95, 0.5], [0.87, 0.5]], '#cfe9f7', cso({ stroke: CK })), rr(0.3, 0.2, 0.14, 0.06, '#cdd5dc', 0.02, cso({ stroke: '#8a9097' })), rr(0.55, 0.2, 0.14, 0.06, '#cdd5dc', 0.02, cso({ stroke: '#8a9097' })));
    S.push(headlamp(0.93, 0.55), tail(0.03, 0.55), wheel(0.22, 0.09), wheel(0.76, 0.09));
    add('car_bus', 'バス', 1, 1, S, { slots: CARSLOTS(['#fff4e0'], ['#ffd23f', '#4cc9f0', '#8ed081', '#ff9fb2']) });
  })();
  (function () { // ロードローラー
    var S = [carShadow()];
    S.push(el(0.06, 0.34, 0.4, 0.4, '#2b2f33', cso({ stroke: '#0d0f11' })), el(0.14, 0.42, 0.24, 0.24, '#4a5058', { stroke: 0 }), el(0.22, 0.5, 0.08, 0.08, '#cfd8df', { stroke: 0 }));
    S.push(rr(0.36, 0.5, 0.34, 0.14, '@wall', 0.03, cso()), rr(0.3, 0.4, 0.3, 0.12, '@wall', 0.03, cso()), po([[0.62, 0.5], [0.72, 0.5], [0.72, 0.64], [0.62, 0.64]], '@wall', cso()));
    S.push(rr(0.4, 0.24, 0.02, 0.17, MET, 0, { stroke: 0 }), rr(0.55, 0.24, 0.02, 0.17, MET, 0, { stroke: 0 }), rr(0.36, 0.2, 0.26, 0.05, '#33404d', 0.015, cso()), rr(0.42, 0.34, 0.12, 0.08, '#14283c', 0.02, { stroke: 0 }), rr(0.44, 0.28, 0.08, 0.07, '#cfe9f7', 0.02, { stroke: 0 }), beacon(0.49, 0.18, '#ff9a1f'));
    S.push(el(0.62, 0.34, 0.4, 0.4, '#9aa5ae', cso({ stroke: '#5c6670' })), ov(0.62, 0.34, 0.4, 0.4, 'hline', '#5c6670', 0.05, 0.5), el(0.72, 0.44, 0.2, 0.2, '#cdd5dc', cso({ stroke: '#5c6670' })), el(0.79, 0.51, 0.06, 0.06, '#5c6670', { stroke: 0 }), ln([[0.66, 0.6], [0.76, 0.62]], '#5c6670', 0.012, { an: { k: 'rot', sp: 1.2, w: 'move', px: 0.82, py: 0.54 } }), ln([[0.64, 0.54], [1.0, 0.54]], '#5c6670', 0.014, { an: { k: 'rot', sp: 1.2, w: 'move', px: 0.82, py: 0.54 } }), ln([[0.82, 0.36], [0.82, 0.72]], '#5c6670', 0.014, { an: { k: 'rot', sp: 1.2, w: 'move', px: 0.82, py: 0.54 } }), ln([[0.08, 0.54], [0.44, 0.54]], '#7a8590', 0.014, { an: { k: 'rot', sp: 1.2, w: 'move', px: 0.26, py: 0.54 } }), ln([[0.26, 0.36], [0.26, 0.72]], '#7a8590', 0.014, { an: { k: 'rot', sp: 1.2, w: 'move', px: 0.26, py: 0.54 } }));
    S.push(rr(0.33, 0.38, 0.03, 0.12, MET, 0.01, { stroke: 0 }), headlamp(0.7, 0.5));
    add('car_roller', 'ロードローラー', 1, 1, S, { slots: CARSLOTS(['#ffc300', '#ff9f1c', '#f4d35e']) });
  })();
  (function () { // じょせつしゃ
    var S = [carShadow()];
    S.push(rr(0.06, 0.44, 0.7, 0.2, '@wall', 0.03, cso({ stroke: '#8a3b00' })), po([[0.5, 0.44], [0.5, 0.26], [0.66, 0.26], [0.78, 0.44]], '@wall', cso({ stroke: '#8a3b00' })), po([[0.55, 0.42], [0.55, 0.3], [0.64, 0.3], [0.73, 0.42]], '#cfe9f7', cso({ stroke: CK })));
    S.push(po([[0.08, 0.44], [0.12, 0.28], [0.48, 0.28], [0.48, 0.44]], '#f4f6f8', cso({ stroke: '#8a9097' })), ov(0.12, 0.28, 0.36, 0.16, 'dot', '#8a9097', 0.05, 0.8), beacon(0.6, 0.2, '#ffb703'));
    // まえの ブレード（ななめの いた）
    var P0 = S.length;
    S.push(po([[0.82, 0.3], [0.96, 0.26], [1.0, 0.7], [0.84, 0.72]], '#e8f1f7', cso({ stroke: '#5c6670', sw: 0.015 })), pov([[0.82, 0.3], [0.96, 0.26], [1.0, 0.7], [0.84, 0.72]], 'stripe', '#ef476f', 0.07, 0.85), ln([[0.76, 0.55], [0.84, 0.55]], MET, 0.03));
    tag(S, P0, { k: 'sway', sp: 1.5, a: 0.04, w: 'move', px: 0.8, py: 0.5 });
    S.push(headlamp(0.75, 0.5), tail(0.05, 0.52), wheel(0.2), wheel(0.62));
    add('car_plow', 'じょせつしゃ', 1, 1, S, { slots: CARSLOTS(['#ff8a3d', '#ffa62b', '#ffb703']) });
  })();
  (function () { // クレーンしゃ
    var S = [carShadow()];
    S.push(rr(0.04, 0.52, 0.9, 0.14, '@wall', 0.03, cso({ stroke: '#7a5a00' })), rr(0.7, 0.36, 0.24, 0.2, '@wall', 0.04, cso({ stroke: '#7a5a00' })), sideWin(0.78, 0.4, 0.13, 0.11), rr(0.18, 0.4, 0.32, 0.14, '@wall', 0.03, cso({ stroke: '#7a5a00' })), rr(0.08, 0.38, 0.1, 0.16, '#5c6670', 0.02, cso()));
    // ブーム（まえへ ななめに のびる ながい うで）とフック
    var C0 = S.length;
    S.push(po([[0.4, 0.44], [0.46, 0.38], [0.97, 0.06], [0.97, 0.13]], '#ffd23f', cso({ stroke: '#7a5a00', sw: 0.015 })), pov([[0.4, 0.44], [0.46, 0.38], [0.97, 0.06], [0.97, 0.13]], 'stripe', '#14283c', 0.08, 0.4), el(0.36, 0.4, 0.1, 0.1, '#5c6670', cso()), ln([[0.96, 0.12], [0.96, 0.4]], K, 0.012), rr(0.93, 0.4, 0.06, 0.05, '#ffb703', 0.01, cso({ stroke: '#7a5a00' })), el(0.952, 0.44, 0.016, 0.016, '#ef476f', { stroke: 0 }));
    tag(S, C0, { k: 'sway', sp: 0.4, a: 0.1, w: 'work', px: 0.42, py: 0.45 });
    S.push(rr(0.14, 0.64, 0.08, 0.06, '#33404d', 0.01, { stroke: 0 }), rr(0.7, 0.64, 0.08, 0.06, '#33404d', 0.01, { stroke: 0 }), beacon(0.66, 0.3, '#ff9a1f'), headlamp(0.91, 0.52), tail(0.04, 0.55), wheel(0.2, 0.08), wheel(0.46, 0.08), wheel(0.8, 0.08));
    add('car_crane', 'クレーンしゃ', 1, 1, S, { slots: CARSLOTS(['#ffc300', '#ff9f1c', '#f4d35e']) });
  })();
  (function () { // レッカーしゃ
    var S = [carShadow()];
    S.push(rr(0.04, 0.52, 0.62, 0.1, '#33404d', 0.02, cso()), rr(0.62, 0.48, 0.32, 0.18, '@wall', 0.03, cso({ stroke: '#14283c' })), po([[0.66, 0.48], [0.66, 0.28], [0.8, 0.28], [0.9, 0.48]], '@wall', cso({ stroke: '#14283c' })), po([[0.7, 0.45], [0.7, 0.32], [0.78, 0.32], [0.86, 0.45]], '#cfe9f7', cso({ stroke: CK })), beacon(0.74, 0.22, '#ff9a1f'));
    // のせた くるま
    S.push(rr(0.1, 0.4, 0.4, 0.12, '#4cc9f0', 0.04, cso()), po([[0.2, 0.4], [0.26, 0.31], [0.4, 0.31], [0.44, 0.4]], '#4cc9f0', cso()), po([[0.24, 0.39], [0.28, 0.33], [0.34, 0.33], [0.34, 0.39]], '#cfe9f7', { stroke: 0 }), po([[0.36, 0.39], [0.36, 0.33], [0.4, 0.33], [0.43, 0.39]], '#cfe9f7', { stroke: 0 }), el(0.14, 0.5, 0.07, 0.07, '#26292d', { stroke: 0 }), el(0.38, 0.5, 0.07, 0.07, '#26292d', { stroke: 0 }));
    // うしろの アーム
    var T0 = S.length;
    S.push(ln([[0.06, 0.52], [0.0, 0.4]], MET, 0.03), ln([[0.0, 0.4], [0.03, 0.34]], '#ffd23f', 0.025));
    tag(S, T0, { k: 'sway', sp: 0.5, a: 0.3, w: 'work', px: 0.06, py: 0.52 });
    S.push(headlamp(0.9, 0.52), tail(0.04, 0.54), wheel(0.2), wheel(0.74));
    add('car_tow', 'レッカーしゃ', 1, 1, S, { slots: CARSLOTS(['#ef476f', '#ff8a3d', '#3fa34d', '#4361ee']) });
  })();
  (function () { // トラック（にだい）
    var S = [carShadow()];
    S.push(rr(0.04, 0.18, 0.62, 0.46, '@wall', 0.03, cso({ stroke: '#33404d' })), rr(0.04, 0.5, 0.62, 0.04, '@accent', 0, { stroke: 0 }), rr(0.04, 0.54, 0.62, 0.02, '#ffffff', 0, { stroke: 0, a: 0.5 }), ln([[0.2, 0.2], [0.2, 0.62]], '#33404d', 0.01, { a: 0.4 }), ln([[0.44, 0.2], [0.44, 0.62]], '#33404d', 0.01, { a: 0.4 }));
    S.push(tx(0.35, 0.36, '★', 0.13, '@accent'), rr(0.04, 0.64, 0.9, 0.05, '#5c6670', 0.015, cso()));
    S.push(po([[0.68, 0.64], [0.68, 0.3], [0.82, 0.3], [0.95, 0.48], [0.95, 0.64]], '@accent', cso({ stroke: '#33404d' })), po([[0.72, 0.46], [0.72, 0.34], [0.81, 0.34], [0.9, 0.46]], '#cfe9f7', cso({ stroke: CK })), po([[0.78, 0.45], [0.79, 0.35], [0.82, 0.35], [0.84, 0.45]], '#ffffff', { stroke: 0, a: 0.6 }), rr(0.74, 0.54, 0.05, 0.02, '#33404d', 0.01, { stroke: 0 }));
    S.push(headlamp(0.91, 0.54), tail(0.03, 0.55), wheel(0.2), wheel(0.78));
    add('car_truck', 'トラック', 1, 1, S, { slots: CARSLOTS(['#ffffff', '#f4f6f8', '#e6eef5'], ['#4361ee', '#ef476f', '#3fa34d', '#ff8a3d']) });
  })();
  (function () { // おおきい トラック（コンテナ）
    var S = [carShadow()], i;
    S.push(rr(0.0, 0.12, 0.68, 0.52, '@wall', 0.02, cso({ stroke: '#33404d' })));
    for (i = 0; i < 11; i++) S.push(ln([[0.04 + i * 0.058, 0.15], [0.04 + i * 0.058, 0.6]], '#33404d', 0.012, { a: 0.35 }));
    S.push(rr(0.0, 0.5, 0.68, 0.04, '@accent', 0, { stroke: 0 }), rr(0.0, 0.1, 0.68, 0.035, '#8a9097', 0.01, cso()), tx(0.34, 0.31, 'ＧＯ', 0.12, '@accent'), rr(0.0, 0.64, 0.98, 0.05, '#5c6670', 0.015, cso()));
    S.push(po([[0.7, 0.64], [0.7, 0.22], [0.84, 0.22], [0.97, 0.44], [0.97, 0.64]], '@accent', cso({ stroke: '#33404d' })), po([[0.74, 0.42], [0.74, 0.27], [0.83, 0.27], [0.92, 0.42]], '#cfe9f7', cso({ stroke: CK })), po([[0.79, 0.41], [0.8, 0.28], [0.83, 0.28], [0.85, 0.41]], '#ffffff', { stroke: 0, a: 0.6 }), rr(0.75, 0.5, 0.05, 0.02, '#33404d', 0.01, { stroke: 0 }), rr(0.7, 0.15, 0.1, 0.05, '#cfd8df', 0.015, cso({ stroke: '#8a9097' })));
    S.push(headlamp(0.93, 0.54), tail(0.0, 0.55), wheel(0.1, 0.075), wheel(0.25, 0.075), wheel(0.4, 0.075), wheel(0.8, 0.075));
    add('car_truck_big', 'おおきい トラック', 1, 1, S, { slots: CARSLOTS(['#ffffff', '#e6eef5', '#fff4e0'], ['#ef476f', '#4361ee', '#ff8a3d', '#3fa34d']) });
  })();
/* ================= はたらく くるま（うえから みた 1×1・みぎむき。よこの え（car_○○）と おなじ いろ・ぶひん。たてに すすむ ときに つかう） ================= */
  function tcso(o) { var q = { sw: 0.016 }; if (o) for (var k in o) q[k] = o[k]; return q; }
  // かげ・タイヤ・からだ。L=ながさ W=はば。ちゅうしんは (0.5,0.5)
  function tBase(L, W, body, o) {
    o = o || {}; var x0 = 0.5 - L / 2, y0 = 0.5 - W / 2, S = [rr(x0 + 0.02, y0 + 0.04, L, W, '#000000', W * 0.32, { stroke: 0, a: 0.25 })];
    (o.wheels || [-0.3, 0.3]).forEach(function (wx) { [-1, 1].forEach(function (sy) { S.push(rr(0.5 + wx * L - 0.07, 0.5 + sy * W / 2 - 0.035, 0.14, 0.07, '#26292d', 0.02, { stroke: 0 })); }); });
    S.push(rr(x0, y0, L, W, body, o.r === undefined ? W * 0.3 : o.r, tcso({ stroke: o.outline || '#1f2328' })));
    return S;
  }
  function tWind(x, W, len) { return grp([po([[x, 0.5 - W * 0.36], [x + (len || 0.09), 0.5 - W * 0.3], [x + (len || 0.09), 0.5 + W * 0.3], [x, 0.5 + W * 0.36]], '#35546e', tcso({ stroke: 0 })), rr(x + 0.015, 0.5 - W * 0.22, 0.02, W * 0.18, '#ffffff', 0, { stroke: 0, a: 0.45 })]); }
  function tLamps(L, W) { var x = 0.5 + L / 2, S = []; [-1, 1].forEach(function (sy) { S.push(rr(x - 0.05, 0.5 + sy * W * 0.3 - 0.03, 0.04, 0.06, '#fff6c8', 0.015, { stroke: 0, lit: true }), rr(0.5 - L / 2 + 0.01, 0.5 + sy * W * 0.3 - 0.03, 0.035, 0.06, '#e63946', 0.015, { stroke: 0 })); }); return S; }
  function tBar(x, W, c1, c2) { return grp([rr(x - 0.045, 0.5 - W * 0.34, 0.09, W * 0.68, '#2b2f33', 0.03, tcso({ stroke: 0 })), rr(x - 0.035, 0.5 - W * 0.3, 0.07, W * 0.26, c1, 0.02, { stroke: 0, bl: 1, lit: true }), rr(x - 0.035, 0.5 + W * 0.04, 0.07, W * 0.26, c2, 0.02, { stroke: 0, bl: 2, lit: true }), rr(x - 0.035, 0.5 - W * 0.3, 0.07, W * 0.26, '#ffffff', 0.02, { stroke: 0, a: 0.35 }), rr(x - 0.035, 0.5 + W * 0.04, 0.07, W * 0.26, '#ffffff', 0.02, { stroke: 0, a: 0.35 })]); }
  function tBeacon(x, y, col) { return grp([el(x - 0.04, y - 0.04, 0.08, 0.08, '#2b2f33', { stroke: 0 }), el(x - 0.03, y - 0.03, 0.06, 0.06, col, { stroke: 0, bl: 1, lit: true }), el(x - 0.03, y - 0.03, 0.06, 0.06, '#ffffff', { stroke: 0, a: 0.3 })]); }

  (function () { // しょうぼうしゃ
    var L = 0.94, W = 0.4, S = tBase(L, W, '@wall'), i;
    S.push(rr(0.06, 0.5 - W / 2 + 0.01, L - 0.04, 0.022, '#ffffff', 0, { stroke: 0 }), rr(0.06, 0.5 + W / 2 - 0.032, L - 0.04, 0.022, '#ffffff', 0, { stroke: 0 }));
    S.push(rr(0.66, 0.5 - W * 0.4, 0.2, W * 0.8, '@wall', 0.05, tcso()), tWind(0.84, W, 0.07));
    S.push(rr(0.1, 0.38, 0.5, 0.24, '#e8f1f7', 0.02, tcso({ stroke: '#8a9097' })), ln([[0.12, 0.43], [0.58, 0.43]], '#8a9097', 0.012), ln([[0.12, 0.57], [0.58, 0.57]], '#8a9097', 0.012));
    for (i = 0; i < 8; i++) S.push(ln([[0.14 + i * 0.058, 0.38], [0.14 + i * 0.058, 0.62]], '#8a9097', 0.01));
    S.push(rr(0.08, 0.34, 0.08, 0.32, '#cfd8df', 0.02, tcso()), tBar(0.7, W, '#ff3b3b', '#ffb703'), el(0.17, 0.46, 0.08, 0.08, '#2b2f33', { stroke: 0 }), tLamps(L, W));
    add('cartop_fire', 'しょうぼうしゃ', 1, 1, S, { slots: CARSLOTS(['#e63946', '#d62828', '#f25c54', '#c1121f']) });
  })();
  (function () { // パトカー
    var L = 0.84, W = 0.36, S = tBase(L, W, '#1f2328', { outline: '#0d0f11' });
    S.push(rr(0.5 - L * 0.26, 0.5 - W / 2 + 0.012, L * 0.5, W - 0.024, '#ffffff', 0.04, tcso({ stroke: 0 })), tWind(0.5 + L * 0.16, W, 0.08), po([[0.5 - L * 0.2, 0.5 - W * 0.34], [0.5 - L * 0.2 - 0.07, 0.5 - W * 0.28], [0.5 - L * 0.2 - 0.07, 0.5 + W * 0.28], [0.5 - L * 0.2, 0.5 + W * 0.34]], '#35546e', tcso({ stroke: 0 })));
    S.push(rr(0.5 - L * 0.2, 0.5 - W * 0.34, L * 0.36, W * 0.68, '@wall', 0.05, tcso({ stroke: '#9aa5ae' })), tBar(0.5, W, '#ff3b3b', '#3a86ff'), tx(0.43, 0.5, '★', 0.09, '#1f2328'), tLamps(L, W));
    add('cartop_police', 'パトカー', 1, 1, S, { slots: CARSLOTS(['#ffffff', '#f4f6f8', '#eef3f8']) });
  })();
  (function () { // きゅうきゅうしゃ
    var L = 0.92, W = 0.4, S = tBase(L, W, '#ffffff', { outline: '#9aa5ae' });
    S.push(rr(0.5 - L / 2 + 0.03, 0.5 - W / 2 + 0.01, L - 0.06, 0.04, '#e63946', 0, { stroke: 0 }), rr(0.5 - L / 2 + 0.03, 0.5 + W / 2 - 0.05, L - 0.06, 0.04, '#e63946', 0, { stroke: 0 }), tWind(0.5 + L * 0.33, W, 0.08));
    S.push(rr(0.5 - L * 0.44, 0.5 - W * 0.38, L * 0.62, W * 0.76, '#f1f4f6', 0.04, tcso({ stroke: '#cdd5dc' })), rr(0.5 - L * 0.17 - 0.03, 0.4, 0.06, 0.2, '@wall', 0, { stroke: 0 }), rr(0.5 - L * 0.17 - 0.1, 0.47, 0.2, 0.06, '@wall', 0, { stroke: 0 }), tBar(0.5 + L * 0.24, W, '#ff3b3b', '#ff3b3b'), tLamps(L, W));
    add('cartop_ambulance', 'きゅうきゅうしゃ', 1, 1, S, { slots: CARSLOTS(['#e63946', '#d62828', '#ef476f']) });
  })();
  (function () { // バス（ながい）
    var L = 1.0, W = 0.42, S = tBase(L, W, '@accent', { outline: '#33404d' });
    [-1, 1].forEach(function (sy) { for (var i = 0; i < 6; i++) S.push(rr(0.5 - L * 0.4 + i * L * 0.13, sy > 0 ? 0.5 + W / 2 - 0.075 : 0.5 - W / 2 + 0.025, L * 0.11, 0.05, '#35546e', 0.01, { stroke: 0 })); });
    S.push(rr(0.5 - L * 0.43, 0.5 - W * 0.3, L * 0.8, W * 0.6, '#f4f6f8', 0.05, tcso({ stroke: '#cdd5dc' })), rr(0.5 - L * 0.3, 0.5 - W * 0.2, L * 0.18, W * 0.4, '#cdd5dc', 0.03, { stroke: 0 }), rr(0.5, 0.5 - W * 0.2, L * 0.14, W * 0.4, '#cdd5dc', 0.03, { stroke: 0 }), rr(0.5 + L * 0.39, 0.5 - W * 0.42, 0.08, W * 0.84, '#35546e', 0.03, { stroke: 0 }), rr(0.5 + L * 0.4, 0.5 - W * 0.3, 0.02, W * 0.22, '#ffffff', 0, { stroke: 0, a: 0.45 }), rr(0.5 + L * 0.32, 0.5 - W * 0.2, 0.04, W * 0.4, '#ffb703', 0, { stroke: 0 }), tLamps(L, W));
    add('cartop_bus', 'バス', 1, 1, S, { slots: CARSLOTS(['#fff4e0'], ['#ffd23f', '#4cc9f0', '#8ed081', '#ff9fb2']) });
  })();
  (function () { // ロードローラー
    var S = [rr(0.12, 0.2, 0.8, 0.66, "#000000", 0.15, { stroke: 0, a: 0.22 })];
    [-1, 1].forEach(function (sy) { S.push(rr(0.1, 0.5 + sy * 0.215 - 0.075, 0.24, 0.15, '#26292d', 0.04, { stroke: 0 })); });
    S.push(rr(0.1, 0.27, 0.24, 0.46, '#2b2f33', 0.04, { stroke: 0 }), ov(0.1, 0.27, 0.24, 0.46, 'check', '#4a5058', 0.04, 0.6, 0.04));
    S.push(rr(0.62, 0.2, 0.26, 0.6, '#9aa5ae', 0.05, tcso()), ov(0.62, 0.2, 0.26, 0.6, 'hline', '#5c6670', 0.06, 0.5, 0.05), rr(0.66, 0.2, 0.04, 0.6, '#ffffff', 0, { stroke: 0, a: 0.35 }));
    S.push(rr(0.3, 0.3, 0.38, 0.4, '@wall', 0.06, tcso()), rr(0.2, 0.3, 0.16, 0.4, '@wall', 0.05, tcso()), rr(0.62, 0.42, 0.1, 0.16, '@wall', 0.03, tcso()));
    S.push(rr(0.42, 0.36, 0.24, 0.28, '#35546e', 0.04, tcso()), rr(0.4, 0.34, 0.28, 0.32, null, 0.05, tcso({ stroke: '#14283c', sw: 0.02 })), rr(0.44, 0.38, 0.2, 0.2, '#ffffff', 0.03, { stroke: 0, a: 0.28 }), rr(0.22, 0.34, 0.03, 0.12, '#5c6670', 0.01, { stroke: 0 }), tBeacon(0.4, 0.34, '#ff9a1f'), el(0.85, 0.46, 0.04, 0.08, '#fff6c8', { stroke: 0, lit: true }));
    add('cartop_roller', 'ロードローラー', 1, 1, S, { slots: CARSLOTS(['#ffc300', '#ff9f1c', '#f4d35e']) });
  })();
  (function () { // じょせつしゃ
    var L = 0.92, W = 0.4, S = tBase(L, W, '@wall', { outline: '#8a3b00' });
    S.push(rr(0.14, 0.5 - W * 0.4, 0.34, W * 0.8, '#f4f6f8', 0.04, tcso({ stroke: '#9aa5ae' })), ov(0.14, 0.5 - W * 0.4, 0.34, W * 0.8, 'dot', '#cdd5dc', 0.05, 0.9, 0.04), rr(0.5, 0.5 - W * 0.4, 0.2, W * 0.8, '@wall', 0.05, tcso({ stroke: '#8a3b00' })), tWind(0.66, W, 0.07), tBeacon(0.58, 0.5, '#ffb703'), tLamps(L, W));
    S.push(po([[0.9, 0.2], [1.0, 0.2], [0.9, 0.86], [0.8, 0.86]], '#e8f1f7', tcso()), pov([[0.9, 0.2], [1.0, 0.2], [0.9, 0.86], [0.8, 0.86]], 'stripe', '#ef476f', 0.07, 0.8), rr(0.78, 0.4, 0.06, 0.2, MET, 0.01, tcso()));
    add('cartop_plow', 'じょせつしゃ', 1, 1, S, { slots: CARSLOTS(['#ff8a3d', '#ffa62b', '#ffb703']) });
  })();
  (function () { // クレーンしゃ
    var L = 1.0, W = 0.42, S = tBase(L, W, '@wall', { wheels: [-0.3, 0.05, 0.32], outline: '#7a5a00' });
    S.push(rr(0.5 + L * 0.28, 0.5 - W * 0.4, 0.17, W * 0.8, '@wall', 0.05, tcso({ stroke: '#7a5a00' })), tWind(0.5 + L * 0.38, W, 0.07), rr(0.5 - L * 0.48, 0.5 - W * 0.36, 0.12, W * 0.72, '#5c6670', 0.03, tcso()));
    [-1, 1].forEach(function (sy) { S.push(rr(0.5 - L * 0.16, 0.5 + sy * (W / 2 + 0.02) - 0.02, 0.28, 0.04, '#33404d', 0.01, { stroke: 0 })); });
    S.push(rr(0.5 - L * 0.18, 0.5 - W * 0.34, 0.34, W * 0.68, '@wall', 0.04, tcso({ stroke: '#7a5a00' })), ov(0.5 - L * 0.18, 0.5 - W * 0.34, 0.34, W * 0.68, 'hline', '#14283c', 0.06, 0.25, 0.04));
    S.push(rr(0.46, 0.45, 0.5, 0.1, '#ffd23f', 0.02, tcso({ stroke: '#7a5a00' })), ov(0.46, 0.45, 0.5, 0.1, 'stripe', '#14283c', 0.09, 0.5, 0.02), rr(0.9, 0.455, 0.06, 0.09, '#ffb703', 0.01, tcso({ stroke: '#7a5a00' })), ln([[0.96, 0.5], [0.99, 0.5]], K, 0.02), el(0.98, 0.48, 0.04, 0.04, '#ef476f', { stroke: 0 }));
    S.push(el(0.46, 0.43, 0.14, 0.14, '#5c6670', tcso()), el(0.5, 0.47, 0.06, 0.06, '#ffb703', { stroke: 0 }), tBeacon(0.62, 0.38, '#ff9a1f'));
    add('cartop_crane', 'クレーンしゃ', 1, 1, S, { slots: CARSLOTS(['#ffc300', '#ff9f1c', '#f4d35e']) });
  })();
  (function () { // レッカーしゃ
    var L = 0.96, W = 0.4, S = tBase(L, W, '@wall', { outline: '#14283c' });
    S.push(rr(0.5 + L * 0.12, 0.5 - W * 0.4, 0.2, W * 0.8, '@wall', 0.05, tcso({ stroke: '#14283c' })), tWind(0.5 + L * 0.26, W, 0.07), tBeacon(0.5 + L * 0.16, 0.5, '#ff9a1f'));
    S.push(rr(0.07, 0.5 - W * 0.4, 0.5, W * 0.8, '#33404d', 0.03, tcso()), ov(0.07, 0.5 - W * 0.4, 0.5, W * 0.8, 'hline', '#5c6670', 0.05, 0.5, 0.03));
    S.push(rr(0.14, 0.4, 0.34, 0.2, '#4cc9f0', 0.06, tcso()), rr(0.26, 0.43, 0.14, 0.14, '#ffffff', 0.04, { stroke: 0, a: 0.45 }), rr(0.4, 0.42, 0.05, 0.16, '#35546e', 0.02, { stroke: 0 }), rr(0.14, 0.42, 0.04, 0.16, '#35546e', 0.02, { stroke: 0 }));
    S.push(ln([[0.07, 0.34], [0.55, 0.34]], '#ffd23f', 0.02), ln([[0.07, 0.66], [0.55, 0.66]], '#ffd23f', 0.02), ln([[0.03, 0.4], [0.07, 0.4]], MET, 0.03), ln([[0.03, 0.6], [0.07, 0.6]], MET, 0.03), tLamps(L, W));
    add('cartop_tow', 'レッカーしゃ', 1, 1, S, { slots: CARSLOTS(['#ef476f', '#ff8a3d', '#3fa34d', '#4361ee']) });
  })();

  (function () { // トラック（うえから）
    var L = 0.96, W = 0.42, S = tBase(L, W, '@wall', { outline: '#33404d' });
    S.push(rr(0.04, 0.5 - W * 0.46, 0.62, W * 0.92, '@wall', 0.03, tcso({ stroke: '#33404d' })), rr(0.04, 0.48, 0.62, 0.04, '@accent', 0, { stroke: 0 }), ln([[0.2, 0.3], [0.2, 0.7]], '#33404d', 0.01, { a: 0.4 }), ln([[0.44, 0.3], [0.44, 0.7]], '#33404d', 0.01, { a: 0.4 }), tx(0.33, 0.5, '★', 0.13, '@accent'));
    S.push(rr(0.68, 0.5 - W * 0.44, 0.22, W * 0.88, '@accent', 0.05, tcso({ stroke: '#33404d' })), tWind(0.82, W, 0.07), tLamps(L, W));
    add('cartop_truck', 'トラック', 1, 1, S, { slots: CARSLOTS(['#ffffff', '#f4f6f8', '#e6eef5'], ['#4361ee', '#ef476f', '#3fa34d', '#ff8a3d']) });
  })();
  (function () { // おおきい トラック（うえから）
    var L = 1.0, W = 0.42, S = tBase(L, W, '@wall', { wheels: [-0.38, -0.26, -0.14, 0.34], outline: '#33404d' }), i;
    S.push(rr(0.0, 0.5 - W * 0.46, 0.7, W * 0.92, '@wall', 0.02, tcso({ stroke: '#33404d' })));
    for (i = 0; i < 11; i++) S.push(ln([[0.04 + i * 0.06, 0.32], [0.04 + i * 0.06, 0.68]], '#33404d', 0.012, { a: 0.35 }));
    S.push(rr(0.0, 0.48, 0.7, 0.04, '@accent', 0, { stroke: 0 }), tx(0.35, 0.5, 'ＧＯ', 0.12, '@accent'), rr(0.72, 0.5 - W * 0.44, 0.24, W * 0.88, '@accent', 0.05, tcso({ stroke: '#33404d' })), tWind(0.88, W, 0.07), tLamps(L, W));
    add('cartop_truck_big', 'おおきい トラック', 1, 1, S, { slots: CARSLOTS(['#ffffff', '#e6eef5', '#fff4e0'], ['#ef476f', '#4361ee', '#ff8a3d', '#3fa34d']) });
  })();
};
