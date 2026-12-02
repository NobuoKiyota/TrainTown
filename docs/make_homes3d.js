// いえ・おおきいいえ・マンション・ビル・おおきいビル を りったい（見おろし3/4、つやつや）に つくる。node docs/make_homes3d.js
// ふるい デザイン（Yoshibow さんの 作）は けさず on:false に して のこす（designer.html で また ゲームで つかう に できる）。
// ここで つくった ものは 名前が「（りったい）」で おわる。もう いちど じっこうすると、りったいの ぶんだけ つくりなおす（ほかの デザインは さわらない）。
const fs = require('fs');
const raw = fs.readFileSync('designs.js', 'utf8'), a = raw.indexOf('{'), b = raw.lastIndexOf('}');
const crlf = raw.includes('\r\n'), D = JSON.parse(raw.slice(a, b + 1));
const r3 = v => Math.round(v * 1000) / 1000, K = '#14283c', GL = '#8fd0f5';
const rect = (x, y, w, h, fill, o) => Object.assign({ t: 'rect', x: r3(x), y: r3(y), w: r3(w), h: r3(h), r: 0.008, fill }, o || {});
const ell = (x, y, w, h, fill, o) => Object.assign({ t: 'ellipse', x: r3(x), y: r3(y), w: r3(w), h: r3(h), fill }, o || {});
const poly = (pts, fill, o) => Object.assign({ t: 'poly', pts: pts.map(p => [r3(p[0]), r3(p[1])]), fill }, o || {});
const line = (pts, stroke, sw, o) => Object.assign({ t: 'line', pts: pts.map(p => [r3(p[0]), r3(p[1])]), stroke, sw }, o || {});
const ol = { stroke: K, sw: 0.016 }, ol2 = { stroke: K, sw: 0.01 };

function scaleShapes(S, s) {
  return S.map(o => {
    const n = Object.assign({}, o);
    ['x', 'y', 'w', 'h', 'r', 'sw', 'size'].forEach(k => { if (typeof n[k] === 'number') n[k] = r3(n[k] * s); });
    if (n.pts) n.pts = n.pts.map(p => [r3(p[0] * s), r3(p[1] * s)]);
    return n;
  });
}
function finish(name, w, h, S, P) {
  let top = h; S.forEach(s => { if (s.pts) s.pts.forEach(p => top = Math.min(top, p[1])); else if (s.t === 'rect' || s.t === 'ellipse') top = Math.min(top, s.y); else if (s.t === 'text') top = Math.min(top, s.y - s.size / 2); });
  return { name: name + '（りったい）', w, h, on: true, shade: 1, slots: { wall: [P.wall], roof: [P.roofF || P.roofTop || P.wall], accent: [P.trim || '#ffffff'] }, top: r3(top), shapes: S };
}
// そとの かべの めんの ざひょう（ふかさ t:0..1、たかさ h）
const sidePt = (g, t, h) => [g.x1 + g.dx * t, g.yb + g.dy * t - h];
function sideQuad(g, t0, t1, h0, h1) { return [sidePt(g, t0, h0), sidePt(g, t1, h0), sidePt(g, t1, h1), sidePt(g, t0, h1)]; }
function windowFront(S, x, y, w, h, P, o) {
  o = o || {};
  S.push(rect(x - 0.012, y - 0.012, w + 0.024, h + 0.024, P.trim, ol2));
  S.push(rect(x, y, w, h, GL, { lit: true, r: 0.004 }));
  S.push(rect(x, y, w, Math.min(0.03, h * 0.25), K, { a: 0.18, r: 0.002 }));
  S.push(poly([[x + w * 0.12, y + h], [x + w * 0.45, y], [x + w * 0.62, y], [x + w * 0.29, y + h]], '#ffffff', { a: 0.45 }));
  if (o.cross) { S.push(line([[x + w / 2, y], [x + w / 2, y + h]], P.trim, 0.01)); S.push(line([[x, y + h / 2], [x + w, y + h / 2]], P.trim, 0.01)); }
  if (o.sill !== false) S.push(rect(x - 0.02, y + h + 0.008, w + 0.04, 0.016, P.sill || '#cfc7b8', { r: 0.003 }));
  if (o.shutter) { S.push(rect(x - 0.045, y - 0.008, 0.035, h + 0.016, o.shutter, ol2)); S.push(rect(x + w + 0.01, y - 0.008, 0.035, h + 0.016, o.shutter, ol2)); }
}
function windowSide(S, g, t0, t1, h0, h1, P) {
  S.push(poly(sideQuad(g, t0 - 0.03, t1 + 0.03, h0 - 0.012, h1 + 0.012), P.trim, ol2));
  S.push(poly(sideQuad(g, t0, t1, h0, h1), GL, { lit: true }));
  const q = sideQuad(g, t0, t1, h0, h1); S.push(poly([q[0], [q[0][0] + (q[1][0] - q[0][0]) * 0.4, q[0][1] + (q[1][1] - q[0][1]) * 0.4], [q[3][0] + (q[2][0] - q[3][0]) * 0.4, q[3][1] + (q[2][1] - q[3][1]) * 0.4], q[3]], '#ffffff', { a: 0.4 }));
}

/* ---------------- いえ（ユニット 1×1。おおきい いえは 2ばい） ---------------- */
function houseUnit(P, floors) {
  const S = [], g = { dx: 0.15, dy: -0.07, x0: 0.07, yb: 0.94 }; g.x1 = 0.78; g.hw = floors === 2 ? 0.6 : 0.42; g.y0 = g.yb - g.hw;
  S.push(ell(0.0, 0.86, 1.0, 0.15, '#000000', { a: 0.2 }));
  S.push(poly([[g.x0 - 0.01, g.yb + 0.005], [g.x1 + 0.01, g.yb + 0.005], [g.x1 + g.dx + 0.01, g.yb + g.dy + 0.005], [g.x0 + g.dx, g.yb + g.dy + 0.005]], '#a9a398', { a: 0 }));
  S.push(rect(g.x0 - 0.01, g.yb - 0.04, g.x1 - g.x0 + 0.02, 0.05, P.base || '#b3ada0', ol2));
  S.push(poly([[g.x1 + 0.01, g.yb - 0.04], [g.x1 + g.dx, g.yb + g.dy - 0.04], [g.x1 + g.dx, g.yb + g.dy + 0.01], [g.x1 + 0.01, g.yb + 0.01]], P.baseSide || '#8f897f', ol2));
  S.push(rect(g.x0, g.y0, g.x1 - g.x0, g.hw - 0.03, P.wall, ol));
  S.push(poly([[g.x1, g.y0], [g.x1 + g.dx, g.y0 + g.dy], [g.x1 + g.dx, g.yb + g.dy - 0.04], [g.x1, g.yb - 0.04]], P.side, ol));
  if (floors === 2) { S.push(rect(g.x0, g.y0 + 0.28, g.x1 - g.x0, 0.025, P.trim, { stroke: K, sw: 0.008 })); S.push(poly([[g.x1, g.y0 + 0.28], [g.x1 + g.dx, g.y0 + 0.28 + g.dy], [g.x1 + g.dx, g.y0 + 0.305 + g.dy], [g.x1, g.y0 + 0.305]], P.sideTrim || P.side, { stroke: K, sw: 0.008 })); }
  // かべの ひかり・かげ
  S.push(rect(g.x0 + 0.01, g.y0 + 0.01, 0.025, g.hw - 0.06, '#ffffff', { a: 0.25 }));
  // まど ・ ドア
  const rows = floors === 2 ? [g.y0 + 0.07, g.y0 + 0.34] : [g.y0 + 0.08];
  rows.forEach((wy, ri) => {
    const wh = ri === 0 && floors === 2 ? 0.17 : 0.17;
    if (ri === rows.length - 1 && floors === 1) { windowFront(S, 0.13, wy, 0.2, wh, P, { cross: 1, shutter: P.shutter }); }
    else { windowFront(S, 0.13, wy, 0.2, wh, P, { cross: 1, shutter: P.shutter }); windowFront(S, 0.5, wy, 0.2, wh, P, { cross: 1, shutter: P.shutter }); }
  });
  if (floors === 1) windowFront(S, 0.52, rows[0] + 0.0, 0.0001, 0.0001, P, { sill: false });
  // ドア（ひとつめの かいの みぎ。1かいは まんなか）
  const dxp = floors === 2 ? 0.34 : 0.4, dw = 0.18, dh = 0.27, dy0 = g.yb - 0.04 - dh;
  S.push(rect(dxp - 0.015, dy0 - 0.015, dw + 0.03, dh + 0.015, P.trim, ol2));
  S.push(rect(dxp, dy0, dw, dh, P.door, ol2));
  S.push(rect(dxp + 0.03, dy0 + 0.03, dw - 0.06, 0.09, GL, { lit: true, r: 0.004 }));
  S.push(poly([[dxp + 0.04, dy0 + 0.12], [dxp + 0.08, dy0 + 0.03], [dxp + 0.1, dy0 + 0.03], [dxp + 0.06, dy0 + 0.12]], '#ffffff', { a: 0.45 }));
  S.push(ell(dxp + dw - 0.045, dy0 + 0.15, 0.025, 0.025, '#ffd23f', { stroke: '#8a5a33', sw: 0.005 }));
  S.push(rect(dxp - 0.04, g.yb - 0.04, dw + 0.08, 0.03, '#d4cec2', ol2));                         // ステップ
  // まどの はこの はな
  if (P.flowers) { S.push(rect(0.12, rows[0] + 0.19, 0.22, 0.03, '#8a5a33', { r: 0.004 })); for (let i = 0; i < 4; i++) S.push(ell(0.13 + i * 0.05, rows[0] + 0.165, 0.035, 0.035, ['#ff5d8f', '#ffd23f', '#ff7aa8', '#ffffff'][i], { stroke: K, sw: 0.004 })); }
  // みぎの かべの まど
  windowSide(S, g, 0.3, 0.7, g.hw - 0.04 - 0.28, g.hw - 0.04 - 0.1, P);
  if (floors === 2) windowSide(S, g, 0.3, 0.7, g.hw - 0.04 - 0.58, g.hw - 0.04 - 0.4, P);
  // やね（きりづま）
  const rh = floors === 2 ? 0.26 : 0.24, o = 0.05, eY = g.y0, rY = g.y0 + g.dy / 2 - rh;
  S.push(poly([[g.x1, eY], [g.x1 + g.dx, eY + g.dy], [g.x1 + g.dx / 2, rY]], P.gable || P.side, ol));     // みぎの さんかく
  S.push(poly([[g.x0 - o, eY + 0.01], [g.x1 + o, eY + 0.01], [g.x1 + g.dx / 2 + 0.01, rY], [g.x0 + g.dx / 2, rY]], P.roofF, ol));
  for (let i = 1; i <= 4; i++) { const f = i / 5, yy = eY + 0.01 + (rY - eY - 0.01) * f; S.push(line([[g.x0 - o + (g.dx / 2 + o) * f, yy], [g.x1 + o + (g.dx / 2 - o) * f, yy]], P.roofE, 0.008, { a: 0.35 })); }
  S.push(line([[g.x0 + g.dx / 2, rY + 0.008], [g.x1 + g.dx / 2 + 0.005, rY + 0.008]], '#ffffff', 0.014, { a: 0.4 }));
  S.push(rect(g.x0 - o - 0.005, eY + 0.005, g.x1 - g.x0 + 2 * o + 0.01, 0.035, P.roofE, ol2));               // ひさしの あつみ
  S.push(poly([[g.x1 + o, eY + 0.01], [g.x1 + g.dx / 2 + 0.01, rY], [g.x1 + g.dx / 2 + 0.035, rY + 0.005], [g.x1 + o + 0.035, eY + 0.03]], P.roofS || P.roofE, ol2));
  // えんとつ
  const cx = g.x1 - 0.2; S.push(rect(cx, rY - 0.1, 0.1, 0.22, P.chim || '#b5523b', ol2)); S.push(rect(cx - 0.01, rY - 0.12, 0.12, 0.035, '#6b3f26', ol2));
  for (let i = 0; i < 3; i++) S.push(line([[cx + 0.005, rY - 0.06 + i * 0.06], [cx + 0.095, rY - 0.06 + i * 0.06]], '#ffffff', 0.006, { a: 0.3 }));
  if (floors === 2) { // ドーマー（やねの まど）
    S.push(rect(0.2, eY - 0.05, 0.15, 0.13, P.wall, ol2)); S.push(poly([[0.18, eY - 0.05], [0.37, eY - 0.05], [0.275, eY - 0.14]], P.roofE, ol2)); S.push(rect(0.23, eY - 0.015, 0.09, 0.08, GL, { lit: true }));
  }
  return { S, g };
}
const HOUSE_PAL = [
  { n: 'あかい やね', wall: '#fff0d6', side: '#e6cba3', trim: '#ffffff', roofF: '#e4572e', roofE: '#a83a1c', door: '#8a5a33', shutter: '#4361ee', flowers: 1 },
  { n: 'あおい かべ', wall: '#cfe4f7', side: '#a9c4dc', trim: '#ffffff', roofF: '#6b7a8f', roofE: '#46546a', door: '#ffffff', shutter: '#ef476f' },
  { n: 'みどりの かべ', wall: '#dff0d2', side: '#b9d3a8', trim: '#ffffff', roofF: '#8a5a33', roofE: '#5f3d1f', door: '#3d6b52', shutter: '#ffffff', flowers: 1 },
  { n: 'ピンクの いえ', wall: '#ffe1ea', side: '#e8bccb', trim: '#ffffff', roofF: '#3a9bb0', roofE: '#24707f', door: '#c94d7b', shutter: '#ffffff' },
  { n: 'きの いえ', wall: '#d9a96b', side: '#b3834c', trim: '#f4e4c1', roofF: '#4f8a4a', roofE: '#356232', door: '#6b3f26', shutter: '#f4e4c1', chim: '#8a8f96' },
  { n: 'しろい いえ', wall: '#ffffff', side: '#dcdfe5', trim: '#9aa5ad', roofF: '#f4842b', roofE: '#b85e12', door: '#2f4a8a', shutter: '#2f4a8a', flowers: 1 }
];

/* ---------------- ビル・マンション（W×H を そのまま） ---------------- */
function tower(W, H, P) {
  const S = [], dx = 0.14 * W, dy = -0.065 * W, g = { dx, dy, x0: 0.07 * W, yb: H - 0.05 }; g.x1 = W - 0.06 * W - dx;
  g.hw = Math.min(P.hw(W, H), H - 0.12); g.y0 = g.yb - g.hw; const ww = g.x1 - g.x0;
  S.push(ell(0.0, H - 0.14, W, 0.16, '#000000', { a: 0.2 }));
  S.push(rect(g.x0 - 0.015, g.yb - 0.045, ww + 0.03, 0.055, P.base || '#a9a398', ol2));
  S.push(poly([[g.x1 + 0.015, g.yb - 0.045], [g.x1 + dx, g.yb + dy - 0.045], [g.x1 + dx, g.yb + dy + 0.01], [g.x1 + 0.015, g.yb + 0.01]], '#8a847a', ol2));
  S.push(rect(g.x0, g.y0, ww, g.hw - 0.04, P.wall, ol));
  S.push(poly([[g.x1, g.y0], [g.x1 + dx, g.y0 + dy], [g.x1 + dx, g.yb + dy - 0.045], [g.x1, g.yb - 0.045]], P.side, ol));
  S.push(rect(g.x0 + 0.01, g.y0 + 0.01, 0.02, g.hw - 0.07, '#ffffff', { a: 0.22 }));
  // かいの わけ
  const gh = 0.34, rowsN = Math.max(2, Math.round((g.hw - gh) / (P.floorH || 0.3)) + 1), fh = (g.hw - 0.04 - gh) / (rowsN - 1);
  const cols = Math.max(1, Math.round(ww / (P.cell || 0.3))), cw = ww / cols;
  for (let r = 1; r < rowsN; r++) {
    const yTop = g.y0 + (r - 1) * fh + 0.02;
    if (P.style === 'glass') {
      S.push(rect(g.x0 + 0.02, yTop + fh * 0.12, ww - 0.04, fh * 0.7, GL, { lit: true, r: 0.004, stroke: P.trim, sw: 0.008 }));
      S.push(rect(g.x0 + 0.02, yTop + fh * 0.12, ww - 0.04, fh * 0.16, K, { a: 0.14, r: 0.002 }));
      for (let c = 1; c < cols * 2; c++) S.push(line([[g.x0 + 0.02 + (ww - 0.04) * c / (cols * 2), yTop + fh * 0.12], [g.x0 + 0.02 + (ww - 0.04) * c / (cols * 2), yTop + fh * 0.82]], P.trim, 0.008, { a: 0.8 }));
      for (let c = 0; c < cols; c++) S.push(poly([[g.x0 + 0.04 + cw * c, yTop + fh * 0.82], [g.x0 + 0.04 + cw * c + cw * 0.35, yTop + fh * 0.12], [g.x0 + 0.04 + cw * c + cw * 0.5, yTop + fh * 0.12], [g.x0 + 0.04 + cw * c + cw * 0.15, yTop + fh * 0.82]], '#ffffff', { a: 0.4 }));
    } else {
      for (let c = 0; c < cols; c++) windowFront(S, g.x0 + cw * c + cw * 0.22, yTop + fh * 0.14, cw * 0.56, fh * 0.6, P, { cross: P.cross });
    }
    if (P.balcony && r % 2 === 1) for (let c = 0; c < cols; c++) { S.push(rect(g.x0 + cw * c + cw * 0.12, yTop + fh * 0.8, cw * 0.76, fh * 0.12, '#f4f1ea', ol2)); S.push(rect(g.x0 + cw * c + cw * 0.12, yTop + fh * 0.7, cw * 0.76, fh * 0.1, P.rail || '#ffffff', { a: 0.55, stroke: K, sw: 0.006, r: 0.002 })); }
    if (P.belt) S.push(rect(g.x0, yTop - 0.012, ww, 0.02, P.belt, { r: 0.002, stroke: K, sw: 0.006 }));
    // みぎの めんの まど
    const scols = W >= 2.5 ? 2 : 1;
    for (let c = 0; c < scols; c++) { const t0 = (c + 0.2) / scols, t1 = (c + 0.8) / scols; windowSide(S, g, t0, t1, g.hw - 0.04 - (yTop + fh * 0.74 - g.y0) , g.hw - 0.04 - (yTop + fh * 0.14 - g.y0), P); }
  }
  // げんかん（1かい）
  const ex = g.x0 + ww / 2 - 0.2 * Math.min(W, 1.6), ew = 0.4 * Math.min(W, 1.6), eh = 0.26, ey = g.yb - 0.045 - eh;
  S.push(rect(ex - 0.02, ey - 0.02, ew + 0.04, eh + 0.02, P.trim, ol2)); S.push(rect(ex, ey, ew, eh, GL, { lit: true, r: 0.004 }));
  S.push(line([[ex + ew / 2, ey], [ex + ew / 2, ey + eh]], P.trim, 0.012)); S.push(poly([[ex + ew * 0.1, ey + eh], [ex + ew * 0.32, ey], [ex + ew * 0.42, ey], [ex + ew * 0.2, ey + eh]], '#ffffff', { a: 0.42 }));
  S.push(rect(ex - 0.06, ey - 0.075, ew + 0.12, 0.055, P.canopy, ol2)); S.push(rect(ex - 0.06, ey - 0.075, ew + 0.12, 0.012, '#ffffff', { a: 0.4 }));
  for (let c = 0; c < cols; c++) { const wx = g.x0 + cw * c + cw * 0.2; if (wx + cw * 0.5 < ex - 0.05 || wx > ex + ew + 0.05) windowFront(S, wx, g.yb - 0.045 - 0.25, cw * 0.6, 0.2, P, { sill: false }); }
  // やねの ふち・うえの めん
  S.push(poly([[g.x0, g.y0 - 0.04], [g.x1, g.y0 - 0.04], [g.x1 + dx, g.y0 - 0.04 + dy], [g.x0 + dx, g.y0 - 0.04 + dy]], P.roofTop, ol));
  S.push(rect(g.x0 - 0.01, g.y0 - 0.075, ww + 0.02, 0.05, P.trim, ol2)); S.push(rect(g.x0 - 0.01, g.y0 - 0.075, ww + 0.02, 0.012, '#ffffff', { a: 0.5 }));
  S.push(poly([[g.x1 + 0.01, g.y0 - 0.075], [g.x1 + dx + 0.01, g.y0 - 0.075 + dy], [g.x1 + dx + 0.01, g.y0 - 0.025 + dy], [g.x1 + 0.01, g.y0 - 0.025]], P.trimSide || P.side, ol2));
  const rx = g.x0 + ww * 0.15, ry = g.y0 - 0.075;
  if (P.top === 'ac') { // くうちょう ＋ みずタンク
    [[0.1, 0.12], [0.34, 0.09]].forEach((p, i) => { const bx = rx + ww * p[0], bw = 0.17, bh = 0.1, by = ry - bh + p[1] * 0 - 0.005; S.push(rect(bx, by, bw, bh, '#c9d1d8', ol2)); S.push(poly([[bx, by], [bx + bw, by], [bx + bw + 0.05, by - 0.025], [bx + 0.05, by - 0.025]], '#e6ebef', ol2)); S.push(poly([[bx + bw, by], [bx + bw + 0.05, by - 0.025], [bx + bw + 0.05, by + bh - 0.025], [bx + bw, by + bh]], '#9aa5ad', ol2)); for (let k = 0; k < 3; k++) S.push(line([[bx + 0.03 + k * 0.045, by + 0.02], [bx + 0.03 + k * 0.045, by + bh - 0.02]], '#7b8791', 0.01)); });
    const tx = rx + ww * 0.68; S.push(rect(tx, ry - 0.17, 0.13, 0.15, '#b9854f', ol2)); S.push(ell(tx - 0.005, ry - 0.2, 0.14, 0.06, '#d9a96b', ol2)); S.push(line([[tx + 0.02, ry - 0.17], [tx + 0.02, ry - 0.02]], '#6b3f26', 0.008, { a: 0.5 })); S.push(line([[tx + 0.095, ry - 0.17], [tx + 0.095, ry - 0.02]], '#6b3f26', 0.008, { a: 0.5 }));
  } else if (P.top === 'antenna') {
    S.push(line([[rx + ww * 0.55, ry - 0.01], [rx + ww * 0.55, ry - 0.5]], '#7b8791', 0.025)); [0.12, 0.22, 0.32].forEach((d, i) => S.push(line([[rx + ww * 0.55 - 0.1 + i * 0.03, ry - 0.1 - d], [rx + ww * 0.55 + 0.1 - i * 0.03, ry - 0.1 - d]], '#9aa5ad', 0.014)));
    S.push(ell(rx + ww * 0.55 - 0.03, ry - 0.54, 0.06, 0.06, '#e63946', { lit: true, stroke: K, sw: 0.006 }));
    S.push(rect(rx + ww * 0.1, ry - 0.1, 0.16, 0.1, '#c9d1d8', ol2)); S.push(poly([[rx + ww * 0.1, ry - 0.1], [rx + ww * 0.1 + 0.16, ry - 0.1], [rx + ww * 0.1 + 0.2, ry - 0.125], [rx + ww * 0.1 + 0.04, ry - 0.125]], '#e6ebef', ol2));
  } else if (P.top === 'garden') {
    S.push(poly([[g.x0 + 0.06, g.y0 - 0.04], [g.x1 - 0.06, g.y0 - 0.04], [g.x1 - 0.06 + dx * 0.6, g.y0 - 0.04 + dy * 0.6], [g.x0 + 0.06 + dx * 0.6, g.y0 - 0.04 + dy * 0.6]], '#6fcf7a', ol2));
    [[0.15, 0], [0.4, 0.02], [0.65, 0]].forEach(p => { const tx = g.x0 + ww * p[0] + 0.06; S.push(rect(tx + 0.045, ry - 0.07, 0.02, 0.08, '#8a5a33', ol2)); S.push(ell(tx, ry - 0.2 + p[1], 0.11, 0.15, '#3fa34d', ol2)); S.push(ell(tx + 0.02, ry - 0.18 + p[1], 0.04, 0.05, '#7fd48a', { a: 0.7 })); });
    S.push(rect(g.x1 - 0.2, ry - 0.06, 0.13, 0.07, '#1a4fa0', ol2)); S.push(rect(g.x1 - 0.2, ry - 0.06, 0.13, 0.015, '#ffffff', { a: 0.4 }));
  } else if (P.top === 'tower') {
    const px = g.x0 + ww * 0.25, pw = ww * 0.5; S.push(rect(px, ry - 0.2, pw, 0.22, P.wall, ol)); S.push(poly([[px + pw, ry - 0.2], [px + pw + dx * 0.5, ry - 0.2 + dy * 0.5], [px + pw + dx * 0.5, ry + 0.02 + dy * 0.5], [px + pw, ry + 0.02]], P.side, ol));
    S.push(poly([[px, ry - 0.2], [px + pw, ry - 0.2], [px + pw + dx * 0.5, ry - 0.2 + dy * 0.5], [px + dx * 0.5, ry - 0.2 + dy * 0.5]], P.roofTop, ol)); S.push(rect(px + pw * 0.1, ry - 0.15, pw * 0.8, 0.07, GL, { lit: true, r: 0.003 }));
    S.push(line([[px + pw * 0.5, ry - 0.2], [px + pw * 0.5, ry - 0.42]], '#7b8791', 0.02)); S.push(ell(px + pw * 0.5 - 0.025, ry - 0.45, 0.05, 0.05, '#e63946', { lit: true }));
  }
  return finish(P.name, W, H, S, P);
}
const BLD_PAL = [
  { name: 'ビル あおい ガラス', style: 'glass', wall: '#9cc4e4', side: '#6f9cc0', trim: '#e8f1f8', trimSide: '#9ab4c8', roofTop: '#c4d0da', canopy: '#2f6fd0', top: 'ac', hw: (W, H) => H * 0.74 },
  { name: 'ビル レンガ', style: 'punched', cross: 1, wall: '#c8664a', side: '#9c4a34', trim: '#f4e4c1', trimSide: '#c9a98a', roofTop: '#7a8590', canopy: '#2fbf71', top: 'ac', belt: '#e8cfa4', hw: (W, H) => H * 0.72, cell: 0.3 },
  { name: 'ビル しろい', style: 'punched', wall: '#f1f2f4', side: '#cfd3d8', trim: '#ffffff', trimSide: '#cfd3d8', roofTop: '#9aa5ad', canopy: '#ef476f', top: 'antenna', belt: '#bfc6ce', hw: (W, H) => H * 0.74 },
  { name: 'ビル みどりの やね', style: 'glass', wall: '#a6d6c4', side: '#74a896', trim: '#eef8f3', trimSide: '#9ac4b4', roofTop: '#b7c9bf', canopy: '#f4842b', top: 'garden', hw: (W, H) => H * 0.7 }
];
const MAN_PAL = [
  { name: 'マンション ベージュ', style: 'punched', balcony: 1, cross: 1, wall: '#f0dcc0', side: '#d1b894', trim: '#ffffff', trimSide: '#e6d3b6', roofTop: '#b6a48c', canopy: '#c94d4d', top: 'tower', hw: (W, H) => H * 0.76, floorH: 0.27, cell: 0.34 },
  { name: 'マンション レンガいろ', style: 'punched', balcony: 1, cross: 1, wall: '#d38b6a', side: '#a96548', trim: '#f4e4c1', trimSide: '#d7b08c', roofTop: '#8d949b', canopy: '#2f6fd0', top: 'tower', belt: '#ecd2ab', hw: (W, H) => H * 0.76, floorH: 0.27, cell: 0.34 },
  { name: 'マンション しろ', style: 'punched', balcony: 1, wall: '#f6f7f9', side: '#d4d8de', trim: '#ffffff', trimSide: '#d4d8de', roofTop: '#a5aeb6', canopy: '#27a0a0', top: 'ac', belt: '#c3cad2', hw: (W, H) => H * 0.78, floorH: 0.27, cell: 0.34 },
  { name: 'マンション きいろ', style: 'punched', balcony: 1, cross: 1, wall: '#f7e3a0', side: '#d6bd6c', trim: '#ffffff', trimSide: '#ead58a', roofTop: '#b2a67c', canopy: '#e63946', top: 'tower', hw: (W, H) => H * 0.76, floorH: 0.27, cell: 0.34 }
];

function removeOld(kind) { D.buildings[kind] = D.buildings[kind].filter(d => !/（りったい）$/.test(d.name)); D.buildings[kind].forEach(d => { d.on = false; }); }
function add(kind, d) { D.buildings[kind].push(d); }
['house', 'house_big', 'building', 'building_big', 'mansion'].forEach(removeOld);
HOUSE_PAL.forEach(P => { const u = houseUnit(P, 1); add('house', finish('いえ ' + P.n, 1, 1, u.S, P)); });
HOUSE_PAL.slice(0, 4).forEach((P, i) => { const u = houseUnit(P, 2); add('house_big', finish('おおきいいえ ' + P.n, 2, 2, scaleShapes(u.S, 2), P)); });
BLD_PAL.forEach(P => { add('building', tower(1, 2, P)); add('building', tower(2, 1, P)); });
BLD_PAL.slice(0, 3).forEach(P => { add('building_big', tower(2, 3, Object.assign({}, P, { name: P.name.replace('ビル', 'おおきいビル') }))); add('building_big', tower(3, 2, Object.assign({}, P, { name: P.name.replace('ビル', 'おおきいビル') }))); });
MAN_PAL.forEach(P => add('mansion', tower(2, 2, P)));
// おなじ むきの デザインが ならぶ よう、むきごとの かずが そろっているか
['building', 'building_big'].forEach(k => { const c = {}; D.buildings[k].filter(d => d.on).forEach(d => c[d.w + 'x' + d.h] = (c[d.w + 'x' + d.h] || 0) + 1); console.log(k, JSON.stringify(c)); });
let s = JSON.stringify(D, null, 1); if (crlf) s = s.replace(/\n/g, '\r\n');
fs.writeFileSync('designs.js', raw.slice(0, a) + s + raw.slice(b + 1));
console.log('ok', ['house', 'house_big', 'building', 'building_big', 'mansion'].map(k => k + ':' + D.buildings[k].filter(d => d.on).length).join(' '));
