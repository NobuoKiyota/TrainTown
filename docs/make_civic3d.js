// びょういん・けいさつしょ・しょうぼうしょ・がっこう・スーパー・レストラン・ゆうびんきょく・バスてい を りったいに つくる。node docs/make_civic3d.js
// make_homes3d.js の どうぐ（rect/poly/windowFront など）を そのまま つかう。ふるい デザインは けさず on:false で のこす。
const fs = require('fs');
const src = fs.readFileSync(__dirname + '/make_homes3d.js', 'utf8');
const H3 = new Function('require', src.slice(0, src.indexOf('function removeOld')) + ';return ({rect,ell,poly,line,ol,ol2,K,GL,finish,sideQuad,sidePt,windowFront,windowSide,D,raw,a,b,crlf,r3})')(require);
const { rect, ell, poly, line, ol, ol2, K, GL, finish, sideQuad, windowFront, windowSide, D, raw, a, b, crlf, r3 } = H3;
const txt = (x, y, text, size, fill) => ({ t: 'text', x: r3(x), y: r3(y), text, size: r3(size), fill });

function veh(S, x, yb, w, kind) {
  const r = w * 0.09, bh = w * 0.2, by = yb - r * 1.7 - bh, col = { fire: '#e63946', police: '#f4f4f0', amb: '#ffffff' }[kind];
  S.push(ell(x - 0.02, yb - r * 0.9, w + 0.04, r * 1.2, '#000000', { a: 0.22 }));
  S.push(rect(x, by, w, bh, col, ol2));
  if (kind === 'fire') {
    S.push(rect(x, by + bh * 0.45, w, bh * 0.18, '#ffffff')); S.push(rect(x + w * 0.62, by - bh * 0.55, w * 0.38, bh * 0.6, '#e63946', ol2)); S.push(rect(x + w * 0.67, by - bh * 0.45, w * 0.27, bh * 0.3, GL, { lit: true, r: 0.003 }));
    S.push(line([[x + w * 0.05, by - 0.03], [x + w * 0.55, by - 0.03]], '#cfd5db', 0.018)); S.push(line([[x + w * 0.05, by - 0.065], [x + w * 0.55, by - 0.065]], '#cfd5db', 0.018));
    for (let i = 0; i < 5; i++) S.push(line([[x + w * (0.1 + i * 0.1), by - 0.065], [x + w * (0.1 + i * 0.1), by - 0.03]], '#cfd5db', 0.01));
    S.push(ell(x + w * 0.75, by - bh * 0.72, w * 0.12, bh * 0.2, '#ffd23f', { lit: true, bl: 1, stroke: K, sw: 0.006 }));
  } else {
    S.push(poly([[x + w * 0.22, by], [x + w * 0.32, by - bh * 0.7], [x + w * 0.72, by - bh * 0.7], [x + w * 0.85, by]], col, ol2));
    S.push(poly([[x + w * 0.27, by - 0.01], [x + w * 0.34, by - bh * 0.6], [x + w * 0.5, by - bh * 0.6], [x + w * 0.5, by - 0.01]], GL, { lit: true }));
    S.push(poly([[x + w * 0.54, by - 0.01], [x + w * 0.54, by - bh * 0.6], [x + w * 0.7, by - bh * 0.6], [x + w * 0.8, by - 0.01]], GL, { lit: true }));
    if (kind === 'police') {
      S.push(rect(x, by + bh * 0.5, w, bh * 0.25, '#2f4a8a')); S.push(rect(x + w * 0.38, by - bh * 0.9, w * 0.12, bh * 0.2, '#e63946', { lit: true, bl: 1, r: 0.003 })); S.push(rect(x + w * 0.5, by - bh * 0.9, w * 0.12, bh * 0.2, '#2f6fd0', { lit: true, bl: 2, r: 0.003 }));
    } else {
      S.push(rect(x, by + bh * 0.55, w, bh * 0.15, '#e63946')); S.push(rect(x + w * 0.1, by + bh * 0.05, w * 0.05, bh * 0.35, '#e63946')); S.push(rect(x + w * 0.07, by + bh * 0.15, w * 0.11, bh * 0.15, '#e63946')); S.push(rect(x + w * 0.4, by - bh * 0.9, w * 0.2, bh * 0.2, '#e63946', { lit: true, bl: 1, r: 0.003 }));
    }
  }
  [0.2, 0.75].forEach(f => { S.push(ell(x + w * f - r, yb - r * 2.2, r * 2, r * 2, '#2b2f36', ol2)); S.push(ell(x + w * f - r * 0.45, yb - r * 1.65, r * 0.9, r * 0.9, '#cfd5db')); });
}
function cone(S, x, yb) { S.push(poly([[x, yb], [x + 0.07, yb], [x + 0.035, yb - 0.11]], '#f4842b', ol2)); S.push(rect(x + 0.015, yb - 0.06, 0.04, 0.02, '#ffffff')); }
function tree(S, x, yb, sc) { S.push(rect(x + 0.04 * sc, yb - 0.12 * sc, 0.03 * sc, 0.12 * sc, '#8a5a33', ol2)); S.push(ell(x, yb - 0.3 * sc, 0.11 * sc, 0.2 * sc, '#3fa34d', ol2)); S.push(ell(x + 0.02 * sc, yb - 0.27 * sc, 0.04 * sc, 0.07 * sc, '#7fd48a', { a: 0.7 })); }
function schoolYard(S, c) {
  const { W, H, g } = c, y0 = g.yb + 0.06, yw = H - 0.1;
  S.push(poly([[0.35, yw - 0.02], [W - 0.5, yw - 0.02], [W - 0.4, y0 + 0.02], [0.45, y0 + 0.02]], '#e0b988', { a: 0.9 }));
  S.push(line([[0.5, yw - 0.03], [W - 0.55, yw - 0.03], [W - 0.45, y0 + 0.03], [0.55, y0 + 0.03], [0.5, yw - 0.03]], '#ffffff', 0.012));
  S.push(line([[W / 2 - 0.05, yw - 0.03], [W / 2 + 0.05, y0 + 0.03]], '#ffffff', 0.012));
  S.push(rect(0.08, yw - 0.2, 0.014, 0.2, '#ffffff', ol2)); S.push(rect(0.08, yw - 0.2, 0.2, 0.014, '#ffffff', ol2)); S.push(rect(0.27, yw - 0.2, 0.014, 0.2, '#ffffff', ol2)); S.push(rect(0.08, yw - 0.19, 0.2, 0.19, '#ffffff', { a: 0.18 }));
  tree(S, W - 0.35, yw + 0.02, 1.1);
  const sx = W - 0.85; S.push(rect(sx, yw - 0.2, 0.025, 0.2, '#e63946', ol2)); S.push(rect(sx + 0.15, yw - 0.2, 0.025, 0.2, '#e63946', ol2)); S.push(rect(sx - 0.01, yw - 0.22, 0.2, 0.03, '#ffd23f', ol2)); S.push(poly([[sx + 0.17, yw - 0.2], [sx + 0.3, yw - 0.02], [sx + 0.25, yw - 0.02], [sx + 0.15, yw - 0.17]], '#2f6fd0', ol2));
  const bx = W / 2 - 0.05; S.push(ell(bx, yw - 0.08, 0.1, 0.1, '#ffffff', ol2)); S.push(ell(bx + 0.025, yw - 0.06, 0.05, 0.05, '#2b2f36', { a: 0.3 }));
}

function civic(W, H, P) {
  const S = [], dx = 0.14 * Math.min(W, 2), dy = -0.065 * Math.min(W, 2), g = { dx, dy, x0: 0.07 * Math.min(W, 2), yb: H - 0.05 - (P.yardH || 0) };
  g.x1 = W - 0.06 * Math.min(W, 2) - dx; g.hw = Math.min(P.hw(W, H), g.yb - 0.2); g.y0 = g.yb - g.hw; const ww = g.x1 - g.x0;
  if (P.yardH) { S.push(poly([[0.03, H - 0.02], [W - 0.03 - dx * 1.5, H - 0.02], [W - 0.03, g.yb + 0.02], [0.03 + dx * 1.5, g.yb + 0.02]], P.yardC || '#9ea3aa', ol2)); P.yard(S, { W, H, g, dx, dy }); }
  S.push(ell(0.0, g.yb - 0.09, W, 0.16, '#000000', { a: 0.2 }));
  S.push(rect(g.x0 - 0.015, g.yb - 0.045, ww + 0.03, 0.055, P.base || '#a9a398', ol2));
  S.push(poly([[g.x1 + 0.015, g.yb - 0.045], [g.x1 + dx, g.yb + dy - 0.045], [g.x1 + dx, g.yb + dy + 0.01], [g.x1 + 0.015, g.yb + 0.01]], '#8a847a', ol2));
  S.push(rect(g.x0, g.y0, ww, g.hw - 0.04, P.wall, ol));
  S.push(poly([[g.x1, g.y0], [g.x1 + dx, g.y0 + dy], [g.x1 + dx, g.yb + dy - 0.045], [g.x1, g.yb - 0.045]], P.side, ol));
  S.push(rect(g.x0 + 0.01, g.y0 + 0.01, 0.02, g.hw - 0.07, '#ffffff', { a: 0.22 }));
  if (P.band) { S.push(rect(g.x0, g.y0 + 0.02, ww, 0.07, P.band, { stroke: K, sw: 0.008 })); S.push(poly([[g.x1, g.y0 + 0.02], [g.x1 + dx, g.y0 + 0.02 + dy], [g.x1 + dx, g.y0 + 0.09 + dy], [g.x1, g.y0 + 0.09]], P.bandSide || P.band, { stroke: K, sw: 0.008, a: 0.8 })); }
  const bodyH = g.hw - 0.04, entH = 0.26, entTop = g.yb - 0.045 - entH;
  // まどの ぎょうと れつ
  const rowsN = P.rows, cols = P.cols, cw = ww / cols, top0 = g.y0 + (P.band ? 0.11 : 0.05), avail = (entTop - 0.08) - top0, fh = rowsN > 1 ? Math.min(0.3, avail / rowsN) : 0;
  const ex = g.x0 + ww / 2 - 0.2 * Math.min(W, 1.4), ew = 0.4 * Math.min(W, 1.4);
  for (let r = 0; r < rowsN; r++) {
    const wy = top0 + r * (avail / rowsN) + 0.02, wh = Math.min(0.2, avail / rowsN - 0.06);
    for (let c = 0; c < cols; c++) { const wx = g.x0 + cw * c + cw * 0.2; if (P.skipMid && c === Math.floor(cols / 2) && r === rowsN - 1) continue; windowFront(S, wx, wy, cw * 0.6, wh, P, { cross: P.cross }); }
  }
  const scols = W >= 2.5 ? 2 : 1;
  for (let r = 0; r < rowsN; r++) { const wy = top0 + r * (avail / rowsN) + 0.02, wh = Math.min(0.2, avail / rowsN - 0.06); for (let c = 0; c < scols; c++) windowSide(S, g, (c + 0.2) / scols, (c + 0.8) / scols, g.hw - 0.04 - (wy - g.y0) - wh, g.hw - 0.04 - (wy - g.y0), P); }
  // げんかん / しゃこの とびら
  if (P.garage) {
    const n = P.garage, gw = Math.min(0.5, (ww - 0.2) / n - 0.05), tot = n * gw + (n - 1) * 0.05, gx0 = g.x0 + (ww - tot) / 2, gh = 0.32;
    for (let i = 0; i < n; i++) { const gx = gx0 + i * (gw + 0.05), gy = g.yb - 0.045 - gh; S.push(rect(gx - 0.015, gy - 0.015, gw + 0.03, gh + 0.015, '#ffffff', ol2)); S.push(rect(gx, gy, gw, gh, P.door, ol2)); for (let k = 1; k < 5; k++) S.push(line([[gx, gy + k * gh / 5], [gx + gw, gy + k * gh / 5]], '#ffffff', 0.008, { a: 0.55 })); S.push(rect(gx + gw * 0.2, gy + 0.03, gw * 0.6, 0.05, GL, { lit: true, r: 0.003 })); }
  } else {
    const ey = entTop; S.push(rect(ex - 0.02, ey - 0.02, ew + 0.04, entH + 0.02, P.trim, ol2)); S.push(rect(ex, ey, ew, entH, GL, { lit: true, r: 0.004 }));
    S.push(line([[ex + ew / 2, ey], [ex + ew / 2, ey + entH]], P.trim, 0.012)); S.push(poly([[ex + ew * 0.1, ey + entH], [ex + ew * 0.32, ey], [ex + ew * 0.42, ey], [ex + ew * 0.2, ey + entH]], '#ffffff', { a: 0.42 }));
    if (P.awning) { // しましま ひさし
      const ax = ex - 0.1, aw = ew + 0.2, ay = ey - 0.09, n = 6;
      for (let i = 0; i < n; i++) S.push(poly([[ax + aw * i / n, ay], [ax + aw * (i + 1) / n, ay], [ax + aw * (i + 1) / n + 0.02, ay + 0.07], [ax + aw * i / n - 0.02 + 0.02, ay + 0.07]], i % 2 ? '#ffffff' : P.awning, ol2));
    } else { S.push(rect(ex - 0.06, ey - 0.075, ew + 0.12, 0.055, P.canopy, ol2)); S.push(rect(ex - 0.06, ey - 0.075, ew + 0.12, 0.012, '#ffffff', { a: 0.4 })); }
  }
  // かんばん（かべの うえ）
  if (P.label) { const lw = Math.min(ww * 0.8, 0.12 * P.label.length + 0.2); S.push(rect(g.x0 + ww / 2 - lw / 2, g.y0 + 0.01, lw, 0.1, P.signBg, ol2)); S.push(txt(g.x0 + ww / 2, g.y0 + 0.062, P.label, 0.075, P.signFg)); }
  // やね
  S.push(poly([[g.x0, g.y0 - 0.04], [g.x1, g.y0 - 0.04], [g.x1 + dx, g.y0 - 0.04 + dy], [g.x0 + dx, g.y0 - 0.04 + dy]], P.roofTop, ol));
  S.push(rect(g.x0 - 0.01, g.y0 - 0.075, ww + 0.02, 0.05, P.trim, ol2)); S.push(rect(g.x0 - 0.01, g.y0 - 0.075, ww + 0.02, 0.012, '#ffffff', { a: 0.5 }));
  S.push(poly([[g.x1 + 0.01, g.y0 - 0.075], [g.x1 + dx + 0.01, g.y0 - 0.075 + dy], [g.x1 + dx + 0.01, g.y0 - 0.025 + dy], [g.x1 + 0.01, g.y0 - 0.025]], P.trimSide || P.side, ol2));
  const ry = g.y0 - 0.075, cx = g.x0 + ww / 2;
  const box = (x, y, w, h, c, cs) => { S.push(rect(x, y - h, w, h, c, ol2)); S.push(poly([[x, y - h], [x + w, y - h], [x + w + 0.05, y - h - 0.025], [x + 0.05, y - h - 0.025]], '#ffffff', { a: 0.5, stroke: K, sw: 0.01 })); S.push(poly([[x + w, y - h], [x + w + 0.05, y - h - 0.025], [x + w + 0.05, y - 0.025], [x + w, y]], cs || '#00000030', ol2)); };
  const kind = P.roof;
  if (kind === 'cross') { // びょういん: おおきな じゅうじの かんばん
    S.push(rect(cx - 0.17, ry - 0.34, 0.34, 0.3, '#ffffff', ol)); S.push(rect(cx - 0.04, ry - 0.3, 0.08, 0.22, '#e63946')); S.push(rect(cx - 0.12, ry - 0.23, 0.24, 0.08, '#e63946'));
    S.push(rect(cx - 0.17, ry - 0.34, 0.34, 0.03, '#000000', { a: 0.1 })); box(g.x0 + ww * 0.1, ry, 0.16, 0.09, '#c9d1d8'); S.push(rect(g.x0 + ww * 0.8 - 0.1, ry - 0.07, 0.12, 0.06, '#c9d1d8', ol2));
  } else if (kind === 'siren') { // けいさつ: パトランプ ＋ アンテナ
    S.push(rect(cx - 0.11, ry - 0.07, 0.22, 0.07, '#33415c', ol2)); S.push(ell(cx - 0.1, ry - 0.15, 0.09, 0.09, '#e63946', { lit: true, stroke: K, sw: 0.008, bl: 1 })); S.push(ell(cx + 0.01, ry - 0.15, 0.09, 0.09, '#2f6fd0', { lit: true, stroke: K, sw: 0.008, bl: 2 }));
    S.push(line([[g.x1 - 0.1, ry - 0.01], [g.x1 - 0.1, ry - 0.36]], '#7b8791', 0.02)); S.push(line([[g.x1 - 0.18, ry - 0.24], [g.x1 - 0.02, ry - 0.24]], '#9aa5ad', 0.012));
    S.push(ell(cx - 0.07, g.y0 + 0.14, 0.14, 0.14, '#ffd23f', { stroke: K, sw: 0.01 })); S.push(txt(cx, g.y0 + 0.213, '★', 0.1, '#33415c'));
  } else if (kind === 'hose') { // しょうぼう: ホースとう ＋ あかいランプ
    const tx = g.x1 - 0.22; box(tx, ry, 0.17, 0.36, P.wall, P.side); S.push(rect(tx + 0.03, ry - 0.3, 0.11, 0.1, GL, { lit: true, r: 0.003, stroke: K, sw: 0.008 })); S.push(rect(tx + 0.03, ry - 0.17, 0.11, 0.1, GL, { lit: true, r: 0.003, stroke: K, sw: 0.008 }));
    S.push(rect(tx - 0.02, ry - 0.41, 0.21, 0.05, P.trim, ol2)); S.push(ell(tx + 0.06, ry - 0.48, 0.06, 0.06, '#e63946', { lit: true, stroke: K, sw: 0.008, bl: 1 }));
    S.push(rect(g.x0 + ww * 0.2, ry - 0.07, 0.2, 0.07, '#cfd5db', ol2));
  } else if (kind === 'clock') { // がっこう: とけいとう
    const tw = 0.34 * Math.min(1, ww / 1.2), tx = cx - tw / 2; S.push(rect(tx, ry - 0.38, tw, 0.4, P.wall, ol)); S.push(poly([[tx + tw, ry - 0.38], [tx + tw + 0.06, ry - 0.38 + dy * 0.5], [tx + tw + 0.06, ry + 0.02 + dy * 0.5], [tx + tw, ry + 0.02]], P.side, ol));
    S.push(poly([[tx - 0.03, ry - 0.38], [tx + tw + 0.03, ry - 0.38], [tx + tw / 2, ry - 0.55]], P.roofTop === '#9aa5ad' ? '#e4572e' : '#e4572e', ol));
    S.push(ell(tx + tw / 2 - 0.09, ry - 0.34, 0.18, 0.18, '#ffffff', ol2)); S.push(line([[tx + tw / 2, ry - 0.25], [tx + tw / 2, ry - 0.31]], K, 0.012)); S.push(line([[tx + tw / 2, ry - 0.25], [tx + tw / 2 + 0.05, ry - 0.23]], K, 0.012));
    S.push(rect(tx + tw * 0.25, ry - 0.14, tw * 0.5, 0.1, GL, { lit: true, r: 0.003 }));
    S.push(line([[g.x0 + 0.12, ry - 0.01], [g.x0 + 0.12, ry - 0.38]], '#7b8791', 0.014)); S.push(poly([[g.x0 + 0.125, ry - 0.38], [g.x0 + 0.27, ry - 0.34], [g.x0 + 0.125, ry - 0.29]], '#e63946', ol2));
  } else if (kind === 'supersign') { // スーパー: おおきな かんばん ＋ カート
    S.push(rect(g.x0 + 0.05, ry - 0.2, ww - 0.1, 0.17, '#ffffff', ol)); S.push(rect(g.x0 + 0.05, ry - 0.2, ww - 0.1, 0.04, P.awning, { stroke: K, sw: 0.008 })); S.push(txt(g.x0 + ww / 2, ry - 0.095, 'スーパー', 0.1, '#e63946'));
    S.push(rect(g.x0 + 0.1, ry - 0.02, 0.025, 0.04, '#7b8791')); S.push(rect(g.x1 - 0.14, ry - 0.02, 0.025, 0.04, '#7b8791'));
  } else if (kind === 'chef') { // レストラン: コックぼう かんばん
    S.push(rect(cx - 0.015, ry - 0.2, 0.03, 0.18, '#7b8791')); S.push(ell(cx - 0.12, ry - 0.34, 0.24, 0.16, '#ffffff', ol)); S.push(ell(cx - 0.17, ry - 0.3, 0.14, 0.12, '#ffffff', ol)); S.push(ell(cx + 0.03, ry - 0.3, 0.14, 0.12, '#ffffff', ol));
    S.push(rect(cx - 0.12, ry - 0.24, 0.24, 0.07, '#ffffff', ol));
  }
  return finish(P.name, W, H, S, P);
}

function post(P) {
  const S = [], g = { dx: 0.15, dy: -0.07, x0: 0.08, yb: 0.94 }; g.x1 = 0.76; g.hw = 0.52; g.y0 = g.yb - g.hw;
  S.push(ell(0, 0.86, 1, 0.15, '#000000', { a: 0.2 }));
  S.push(rect(g.x0, g.y0, g.x1 - g.x0, g.hw - 0.03, P.wall, ol)); S.push(poly([[g.x1, g.y0], [g.x1 + g.dx, g.y0 + g.dy], [g.x1 + g.dx, g.yb + g.dy - 0.03], [g.x1, g.yb - 0.03]], P.side, ol));
  S.push(rect(g.x0 + 0.01, g.y0 + 0.01, 0.025, g.hw - 0.06, '#ffffff', { a: 0.25 }));
  S.push(rect(g.x0 - 0.01, g.yb - 0.04, g.x1 - g.x0 + 0.02, 0.05, '#b3ada0', ol2));
  windowFront(S, 0.12, g.y0 + 0.16, 0.2, 0.17, P, { cross: 1 });
  S.push(rect(0.42 - 0.015, g.yb - 0.04 - 0.27 - 0.015, 0.22 + 0.03, 0.285, P.trim, ol2)); S.push(rect(0.42, g.yb - 0.04 - 0.27, 0.22, 0.27, GL, { lit: true, r: 0.004 })); S.push(line([[0.53, g.yb - 0.31], [0.53, g.yb - 0.04]], P.trim, 0.012));
  windowSide(S, g, 0.3, 0.7, 0.14, 0.32, P);
  S.push(poly([[g.x0 - 0.03, g.y0], [g.x1 + 0.03, g.y0], [g.x1 + g.dx + 0.03, g.y0 + g.dy], [g.x0 - 0.03 + g.dx, g.y0 + g.dy]], P.roof, ol)); S.push(rect(g.x0 - 0.03, g.y0 - 0.005, g.x1 - g.x0 + 0.06, 0.05, '#c9302c', ol2)); S.push(poly([[g.x1 + 0.03, g.y0 - 0.005], [g.x1 + g.dx + 0.03, g.y0 + g.dy - 0.005], [g.x1 + g.dx + 0.03, g.y0 + g.dy + 0.045], [g.x1 + 0.03, g.y0 + 0.045]], '#9b2321', ol2));
  S.push(rect(g.x0 + 0.1, g.y0 - 0.19, 0.4, 0.15, '#ffffff', ol)); S.push(ell(g.x0 + 0.15, g.y0 - 0.17, 0.1, 0.1, '#e63946', ol2)); S.push(txt(g.x0 + 0.2, g.y0 - 0.12, '〒', 0.075, '#ffffff')); S.push(txt(g.x0 + 0.38, g.y0 - 0.115, 'ゆうびん', 0.05, '#e63946'));
  // ポスト
  S.push(rect(0.83, 0.68, 0.11, 0.2, '#e63946', ol2)); S.push(ell(0.83, 0.64, 0.11, 0.09, '#e63946', ol2)); S.push(rect(0.85, 0.73, 0.07, 0.016, K)); S.push(rect(0.83, 0.82, 0.11, 0.015, '#ffffff', { a: 0.4 }));
  return finish(P.name, 1, 1, S, P);
}
function busstop(P) {
  const S = [];
  S.push(ell(0.0, 0.8, 1.0, 0.15, '#000000', { a: 0.2 }));
  S.push(poly([[0.1, 0.9], [0.86, 0.9], [0.95, 0.84], [0.19, 0.84]], '#c9c4b8', ol2)); S.push(rect(0.1, 0.9, 0.76, 0.03, '#a39d90', ol2));
  [0.15, 0.78].forEach(x => S.push(rect(x, 0.36, 0.03, 0.5, '#6b7a8f', ol2)));
  S.push(poly([[0.19, 0.4], [0.9, 0.4], [0.9, 0.84], [0.19, 0.84]], GL, { a: 0.28, lit: true }));
  S.push(poly([[0.05, 0.36], [0.84, 0.36], [0.97, 0.28], [0.18, 0.28]], P.roof, ol)); S.push(rect(0.05, 0.36, 0.79, 0.05, P.roofE, ol2)); S.push(poly([[0.84, 0.36], [0.97, 0.28], [0.97, 0.33], [0.84, 0.41]], P.roofE, ol2));
  S.push(poly([[0.1, 0.3], [0.45, 0.3], [0.55, 0.285], [0.2, 0.285]], '#ffffff', { a: 0.4 }));
  S.push(rect(0.25, 0.7, 0.45, 0.04, '#b9854f', ol2)); S.push(rect(0.28, 0.74, 0.03, 0.1, '#6b3f26')); S.push(rect(0.62, 0.74, 0.03, 0.1, '#6b3f26'));
  S.push(rect(0.9, 0.12, 0.025, 0.74, '#7b8791', ol2)); S.push(ell(0.835, 0.04, 0.14, 0.14, '#2f6fd0', ol)); S.push(txt(0.905, 0.112, 'バス', 0.06, '#ffffff'));
  return finish(P.name, 1, 1, S, P);
}

const hw = f => (W, H) => H * f;
const PALS = {
  hospital: [
    { name: 'びょういん しろ', W: 2, H: 2, hw: hw(0.5), yardH: 0.5, yard: (S, c) => { veh(S, 0.35, c.H - 0.08, 0.62, 'amb'); tree(S, c.W - 0.45, c.H - 0.08, 1.1); }, rows: 2, cols: 3, wall: '#f5f7fa', side: '#d3d9e0', trim: '#ffffff', roofTop: '#aeb8c2', canopy: '#e63946', roof: 'cross', skipMid: 1 },
    { name: 'びょういん みずいろ', W: 2, H: 2, hw: hw(0.5), yardH: 0.5, yard: (S, c) => { veh(S, 0.3, c.H - 0.08, 0.62, 'amb'); tree(S, c.W - 0.45, c.H - 0.08, 1.1); tree(S, 0.1, c.H - 0.2, 0.8); }, rows: 2, cols: 3, wall: '#dff1fb', side: '#b2d3e6', trim: '#ffffff', roofTop: '#aeb8c2', canopy: '#27a0a0', roof: 'cross', skipMid: 1 }],
  police: [
    { name: 'けいさつしょ あお', W: 2, H: 2, hw: hw(0.42), yardH: 0.5, yard: (S, c) => { veh(S, 0.2, c.H - 0.08, 0.6, 'police'); cone(S, 0.9, c.H - 0.1); veh(S, 1.05, c.H - 0.2, 0.55, 'police'); }, rows: 1, cols: 3, band: '#2f4a8a', wall: '#e6ecf5', side: '#b9c5d8', trim: '#ffffff', roofTop: '#8d99a8', canopy: '#2f4a8a', roof: 'siren' },
    { name: 'けいさつしょ しろくろ', W: 2, H: 2, hw: hw(0.46), yardH: 0.5, yard: (S, c) => { veh(S, 0.5, c.H - 0.08, 0.65, 'police'); cone(S, 0.3, c.H - 0.1); cone(S, 1.3, c.H - 0.1); }, rows: 1, cols: 3, band: '#33415c', wall: '#f4f4f0', side: '#cfcfc6', trim: '#ffffff', roofTop: '#8d99a8', canopy: '#e63946', roof: 'siren', skipMid: 1 }],
  fire: [
    { name: 'しょうぼうしょ あか', W: 2, H: 2, hw: hw(0.42), yardH: 0.5, yard: (S, c) => { veh(S, 0.25, c.H - 0.08, 0.9, 'fire'); cone(S, 1.35, c.H - 0.1); }, rows: 1, cols: 3, wall: '#e8644f', side: '#b8402e', trim: '#ffffff', roofTop: '#8d99a8', door: '#f4f1ea', roof: 'hose', garage: 2, label: 'しょうぼう', signBg: '#ffffff', signFg: '#c9302c' },
    { name: 'しょうぼうしょ しろ', W: 2, H: 2, hw: hw(0.42), yardH: 0.5, yard: (S, c) => { veh(S, 0.5, c.H - 0.08, 0.9, 'fire'); cone(S, 0.3, c.H - 0.1); }, rows: 1, cols: 3, wall: '#f4f1ea', side: '#d0cbbf', trim: '#e63946', roofTop: '#8d99a8', door: '#e63946', roof: 'hose', garage: 2, label: 'しょうぼう', signBg: '#e63946', signFg: '#ffffff' }],
  school: [
    { name: 'がっこう レンガ', W: 3, H: 2, hw: hw(0.42), yardH: 0.6, yardC: '#cdbd9b', yard: schoolYard, rows: 2, cols: 6, cross: 1, wall: '#e9c9a0', side: '#c19f78', trim: '#ffffff', roofTop: '#9aa5ad', canopy: '#2f6fd0', roof: 'clock' },
    { name: 'がっこう しろ', W: 3, H: 2, hw: hw(0.42), yardH: 0.6, yardC: '#cdbd9b', yard: schoolYard, rows: 2, cols: 6, wall: '#f4f2e8', side: '#d2cfbf', trim: '#ffffff', roofTop: '#9aa5ad', canopy: '#e63946', roof: 'clock' },
    { name: 'がっこう レンガ', W: 2, H: 3, hw: hw(0.36), yardH: 0.7, yardC: '#cdbd9b', yard: schoolYard, rows: 2, cols: 4, cross: 1, wall: '#e9c9a0', side: '#c19f78', trim: '#ffffff', roofTop: '#9aa5ad', canopy: '#2f6fd0', roof: 'clock' },
    { name: 'がっこう しろ', W: 2, H: 3, hw: hw(0.36), yardH: 0.7, yardC: '#cdbd9b', yard: schoolYard, rows: 2, cols: 4, wall: '#f4f2e8', side: '#d2cfbf', trim: '#ffffff', roofTop: '#9aa5ad', canopy: '#e63946', roof: 'clock' }],
  super: [
    { name: 'スーパー あか', W: 2, H: 2, hw: hw(0.5), rows: 1, cols: 3, wall: '#fff3d6', side: '#e0c997', trim: '#ffffff', roofTop: '#b0a58a', awning: '#e63946', roof: 'supersign' },
    { name: 'スーパー みどり', W: 2, H: 2, hw: hw(0.5), rows: 1, cols: 3, wall: '#e6f4dc', side: '#bfd7ad', trim: '#ffffff', roofTop: '#a8b59a', awning: '#2fbf71', roof: 'supersign' }],
  restaurant: [
    { name: 'レストラン あか', W: 1, H: 2, hw: hw(0.5), rows: 1, cols: 2, wall: '#ffe7c4', side: '#e0b98a', trim: '#ffffff', roofTop: '#b0a58a', awning: '#e63946', roof: 'chef' },
    { name: 'レストラン あお', W: 1, H: 2, hw: hw(0.5), rows: 1, cols: 2, wall: '#dcecf8', side: '#b0c9de', trim: '#ffffff', roofTop: '#a5b2bd', awning: '#2f6fd0', roof: 'chef' },
    { name: 'レストラン あか', W: 2, H: 1, hw: hw(0.55), rows: 1, cols: 3, wall: '#ffe7c4', side: '#e0b98a', trim: '#ffffff', roofTop: '#b0a58a', awning: '#e63946', roof: 'chef' },
    { name: 'レストラン あお', W: 2, H: 1, hw: hw(0.55), rows: 1, cols: 3, wall: '#dcecf8', side: '#b0c9de', trim: '#ffffff', roofTop: '#a5b2bd', awning: '#2f6fd0', roof: 'chef' }]
};
const kinds = ['hospital', 'police', 'fire', 'school', 'super', 'restaurant', 'post', 'busstop'];
kinds.forEach(k => { D.buildings[k] = D.buildings[k].filter(d => !/（りったい）$/.test(d.name)); D.buildings[k].forEach(d => { d.on = false; }); });
for (const k in PALS) PALS[k].forEach(P => D.buildings[k].push(civic(P.W, P.H, P)));
[{ name: 'ゆうびんきょく あか', wall: '#fff0d6', side: '#e0c9a0', trim: '#ffffff', roof: '#f0b64a' }, { name: 'ゆうびんきょく しろ', wall: '#f6f7f9', side: '#d4d8de', trim: '#ffffff', roof: '#f4d27a' }].forEach(P => D.buildings.post.push(post(P)));
[{ name: 'バスてい あお', roof: '#2f6fd0', roofE: '#1d4a94' }, { name: 'バスてい オレンジ', roof: '#f4842b', roofE: '#b85e12' }].forEach(P => D.buildings.busstop.push(busstop(P)));
let s = JSON.stringify(D, null, 1); if (crlf) s = s.replace(/\n/g, '\r\n');
fs.writeFileSync('designs.js', raw.slice(0, a) + s + raw.slice(b + 1));
console.log(kinds.map(k => k + ':' + D.buildings[k].filter(d => d.on !== false).length).join(' '));
