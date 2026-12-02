// めいぶつ 5しゅ（とけいとう・ききゅう・ロケット・きょうりゅう・にじ）の デザインを designs.js に いれる。node docs/make_landmarks.js
// 名前が「めいぶつ:」で はじまる ものは じっこうの たびに つくりなおす（ほかの デザインは さわらない）。
const fs = require('fs');
const raw = fs.readFileSync('designs.js', 'utf8'), a = raw.indexOf('{'), b = raw.lastIndexOf('}');
const crlf = raw.includes('\r\n'), D = JSON.parse(raw.slice(a, b + 1));
const r3 = v => Math.round(v * 1000) / 1000, K = '#14283c', GL = '#8fd0f5', MET = '#5c6670';
const rect = (x, y, w, h, fill, o) => Object.assign({ t: 'rect', x: r3(x), y: r3(y), w: r3(w), h: r3(h), r: 0.01, fill }, o || {});
const ell = (x, y, w, h, fill, o) => Object.assign({ t: 'ellipse', x: r3(x), y: r3(y), w: r3(w), h: r3(h), fill }, o || {});
const poly = (pts, fill, o) => Object.assign({ t: 'poly', pts: pts.map(p => [r3(p[0]), r3(p[1])]), fill }, o || {});
const line = (pts, stroke, sw, o) => Object.assign({ t: 'line', pts: pts.map(p => [r3(p[0]), r3(p[1])]), stroke, sw }, o || {});
const ol = { stroke: K, sw: 0.016 }, ol2 = { stroke: K, sw: 0.01 };
const anim = (S, from, an) => { for (let q = from; q < S.length; q++) S[q].an = JSON.parse(JSON.stringify(an)); };
const shadow = (w, y, h) => ell(0.05, y, w - 0.1, h, '#000000', { a: 0.2 });
const shrub = (x, y, sc) => [rect(x, y + 0.06 * sc, 0.3 * sc, 0.15 * sc, '#3fa34d', { r: 0.06 * sc }), ...[0, 1, 2, 3].map(i => ell(x + 0.01 + i * 0.07 * sc, y, 0.07 * sc, 0.12 * sc, '#4cb85a'))];
const flower = (x, y, c) => [line([[x, y], [x, y + 0.08]], '#2f8f46', 0.012), ell(x - 0.03, y - 0.03, 0.06, 0.06, c), ell(x - 0.012, y - 0.012, 0.024, 0.024, '#ffd23f')];
const lamp = (x, y) => [rect(x, y, 0.03, 0.2, '#8a9097', { r: 0.005 }), rect(x - 0.03, y - 0.05, 0.09, 0.06, '#ffe9a8', { r: 0.01, lit: true })];
function finish(name, w, h, S, P) {
  let top = h; S.forEach(s => { if (s.pts) s.pts.forEach(p => top = Math.min(top, p[1])); else if (s.t === 'rect' || s.t === 'ellipse') top = Math.min(top, s.y); else if (s.t === 'text') top = Math.min(top, s.y - s.size / 2); });
  return { name: 'めいぶつ:' + name, w, h, on: true, shade: 1, slots: { wall: [P.a || '#ffffff'], roof: [P.b || '#e63946'], accent: [P.c || '#ffd23f'] }, top: r3(top), shapes: S };
}
const arc = (cx, cy, r0, r1, n) => { const o = []; for (let i = 0; i <= n; i++) { const t = Math.PI + Math.PI * i / n; o.push([cx + Math.cos(t) * r1, cy + Math.sin(t) * r1 * 0.9]); } for (let i = n; i >= 0; i--) { const t = Math.PI + Math.PI * i / n; o.push([cx + Math.cos(t) * r0, cy + Math.sin(t) * r0 * 0.9]); } return o; };

/* ---------- とけいとう 2×2 ---------- */
function clock(P) {
  const S = [shadow(2, 1.8, 0.2)];
  S.push(rect(0.45, 1.72, 1.1, 0.16, '#a8a091', ol2), rect(0.55, 1.62, 0.9, 0.12, '#c7bfae', ol2));
  S.push(rect(0.72, 0.62, 0.56, 1.02, P.wall, ol), rect(0.72, 0.62, 0.07, 1.02, '#ffffff', { a: 0.25 }), rect(1.21, 0.62, 0.07, 1.02, '#000000', { a: 0.12 }));
  for (let i = 0; i < 6; i++) S.push(line([[0.72, 0.75 + i * 0.15], [1.28, 0.75 + i * 0.15]], '#000000', 0.006, { a: 0.12 }));
  S.push(poly([[0.9, 1.64], [0.9, 1.35], [1.0, 1.28], [1.1, 1.35], [1.1, 1.64]], '#6b3f26', ol2), rect(0.78, 0.85, 0.06, 0.16, '#33415c', { r: 0.02 }), rect(1.16, 0.85, 0.06, 0.16, '#33415c', { r: 0.02 }));
  S.push(rect(0.6, 0.22, 0.8, 0.5, P.wall, ol), rect(0.56, 0.7, 0.88, 0.08, P.trim, ol2), rect(0.56, 0.18, 0.88, 0.06, P.trim, ol2));
  S.push(ell(0.74, 0.25, 0.52, 0.46, '#ffffff', { stroke: P.trim, sw: 0.03 }), ell(0.77, 0.28, 0.46, 0.4, '#fff8e6', { lit: true }));
  for (let i = 0; i < 12; i++) { const t = i / 12 * Math.PI * 2, c = Math.cos(t), s = Math.sin(t); S.push(line([[1.0 + c * 0.2, 0.48 + s * 0.17], [1.0 + c * 0.17, 0.48 + s * 0.145]], K, i % 3 ? 0.01 : 0.02)); }
  S.push(line([[1.0, 0.48], [1.06, 0.53]], K, 0.025));
  const m = S.length; S.push(line([[1.0, 0.48], [1.0, 0.3]], '#e63946', 0.016)); anim(S.slice(m), 0, {}); for (let q = m; q < S.length; q++) S[q].an = { k: 'rot', sp: 0.08, w: 'all', px: 1.0, py: 0.48 };
  S.push(ell(0.97, 0.45, 0.06, 0.06, K));
  S.push(poly([[0.5, 0.2], [1.5, 0.2], [1.0, -0.2]], P.roof, ol), poly([[1.0, -0.2], [1.5, 0.2], [1.3, 0.2]], '#000000', { a: 0.15 }), poly([[0.9, 0.0], [1.1, 0.0], [1.0, -0.2]], '#ffffff', { a: 0.25 }));
  S.push(line([[1.0, -0.2], [1.0, -0.4]], MET, 0.025));
  const f = S.length; S.push(poly([[1.0, -0.4], [1.0, -0.26], [1.24, -0.33]], '#ffd23f', ol2)); for (let q = f; q < S.length; q++) S[q].an = { k: 'sway', sp: 0.9, a: 0.18, w: 'all', px: 1.0, py: -0.38 };
  S.push(rect(0.9, 0.0, 0.2, 0.1, '#33415c', { r: 0.02 }), ell(0.96, 0.02, 0.08, 0.08, '#ffd23f', { lit: true }));
  S.push(...lamp(0.25, 1.55), ...lamp(1.72, 1.55), ...shrub(0.2, 1.78, 0.8), ...shrub(1.5, 1.78, 0.8), ...flower(0.5, 1.8, '#ff5d8f'), ...flower(1.5, 1.82, '#ffd23f'));
  return finish(P.name, 2, 2, S, { a: P.wall, b: P.roof, c: P.trim });
}

/* ---------- ききゅう 2×2 ---------- */
function balloon(P) {
  const S = [shadow(2, 1.75, 0.2)];
  S.push(ell(0.25, 1.62, 1.5, 0.3, '#a8d98f', ol2), ell(0.4, 1.68, 1.2, 0.2, '#8fc878', { a: 0.8 }));
  [0.45, 1.55].forEach(x => { S.push(rect(x - 0.02, 1.5, 0.04, 0.2, '#8a5a33', ol2)); });
  S.push(rect(0.9, 1.52, 0.2, 0.14, '#b9854f', ol2));
  const n0 = S.length;
  S.push(line([[0.62, 0.95], [0.9, 1.28]], '#6b3f26', 0.012), line([[1.38, 0.95], [1.1, 1.28]], '#6b3f26', 0.012), line([[0.85, 1.05], [0.95, 1.28]], '#6b3f26', 0.01), line([[1.15, 1.05], [1.05, 1.28]], '#6b3f26', 0.01));
  S.push(rect(0.9, 1.28, 0.2, 0.2, '#b9854f', ol), line([[0.9, 1.34], [1.1, 1.34]], '#8a5a33', 0.01), line([[0.9, 1.4], [1.1, 1.4]], '#8a5a33', 0.01));
  S.push(ell(0.45, 0.02, 1.1, 1.08, P.a, ol), ell(0.72, 0.03, 0.56, 1.06, P.b, { a: 1 }), ell(0.86, 0.04, 0.28, 1.04, P.c), ell(0.45, 0.02, 1.1, 1.08, null, ol));
  S.push(poly([[0.72, 0.95], [1.28, 0.95], [1.12, 1.12], [0.88, 1.12]], P.a, ol2), ell(0.58, 0.18, 0.16, 0.3, '#ffffff', { a: 0.4 }));
  S.push(line([[0.5, 0.55], [1.5, 0.55]], P.c, 0.03, { a: 0.7 }));
  S.push(ell(0.94, 1.12, 0.12, 0.16, '#ff8a3d', { lit: true }), ell(0.97, 1.16, 0.06, 0.1, '#ffe27a', { lit: true }));
  anim(S, n0, { k: 'bob', sp: 0.3, a: -0.07, w: 'all' });
  S.push(...shrub(0.1, 1.76, 0.8), ...shrub(1.6, 1.76, 0.8), ...flower(0.55, 1.78, '#ff5d8f'), ...flower(1.3, 1.8, '#ffffff'));
  return finish(P.name, 2, 2, S, { a: P.a, b: P.b, c: P.c });
}

/* ---------- ロケット 2×2 ---------- */
function rocket(P) {
  const S = [shadow(2, 1.8, 0.2)];
  S.push(ell(0.15, 1.5, 1.7, 0.42, '#7b8591', ol), ell(0.3, 1.56, 1.4, 0.3, '#5c6670', { a: 0.9 }));
  for (let i = 0; i < 10; i++) { const t = i / 10 * Math.PI * 2; S.push(ell(0.97 + Math.cos(t) * 0.7, 1.7 + Math.sin(t) * 0.11, 0.07, 0.04, i % 2 ? '#ffd23f' : '#33415c', { a: 0.9 })); }
  // やぐら
  S.push(rect(0.28, 0.35, 0.09, 1.32, '#e63946', ol2), rect(0.58, 0.35, 0.09, 1.32, '#e63946', ol2));
  for (let i = 0; i < 6; i++) { S.push(line([[0.32, 0.4 + i * 0.22], [0.62, 0.62 + i * 0.22]], '#e63946', 0.016), line([[0.62, 0.4 + i * 0.22], [0.32, 0.62 + i * 0.22]], '#e63946', 0.016)); }
  S.push(rect(0.58, 0.8, 0.28, 0.04, '#e63946', ol2), rect(0.58, 0.45, 0.28, 0.04, '#e63946', ol2));
  const R = S.length;
  S.push(poly([[0.95, 1.0], [0.72, 1.45], [0.95, 1.4]], P.fin, ol), poly([[1.15, 1.0], [1.38, 1.45], [1.15, 1.4]], P.fin, ol));
  S.push(rect(0.9, 0.35, 0.3, 1.1, '#ffffff', ol), rect(1.1, 0.35, 0.1, 1.1, '#000000', { a: 0.12 }), rect(0.92, 0.37, 0.05, 1.05, '#ffffff', { a: 0.55 }));
  S.push(poly([[0.9, 0.38], [1.2, 0.38], [1.05, 0.02]], P.nose, ol), poly([[1.05, 0.02], [1.2, 0.38], [1.12, 0.38]], '#000000', { a: 0.15 }));
  S.push(rect(0.9, 0.9, 0.3, 0.1, P.nose, ol2), rect(0.9, 1.2, 0.3, 0.06, P.nose, ol2));
  S.push(ell(0.95, 0.5, 0.2, 0.2, '#cfe9f7', { stroke: '#7b8591', sw: 0.03 }), ell(0.98, 0.53, 0.07, 0.07, '#ffffff', { a: 0.8 }), ell(0.95, 0.5, 0.2, 0.2, GL, { lit: true, a: 0.7 }));
  S.push(rect(0.92, 1.42, 0.26, 0.08, '#5c6670', ol2));
  anim(S, R, { k: 'slide', sp: 7, a: 0.004, w: 'all' });
  const F = S.length;
  S.push(poly([[0.93, 1.5], [1.17, 1.5], [1.05, 1.98]], '#ff8a3d', { stroke: 0, lit: true }), poly([[0.98, 1.5], [1.12, 1.5], [1.05, 1.82]], '#ffe27a', { lit: true }));
  anim(S, F, { k: 'pulse', m: 'y', sp: 2.2, a: 0.22, w: 'all', px: 1.05, py: 1.5 });
  const C = S.length; S.push(ell(0.65, 1.55, 0.3, 0.2, '#ffffff', { a: 0.75 }), ell(1.15, 1.55, 0.3, 0.2, '#ffffff', { a: 0.75 }), ell(0.82, 1.62, 0.34, 0.24, '#f1f1f1', { a: 0.8 }));
  anim(S, C, { k: 'pulse', sp: 0.7, a: 0.12, w: 'all', px: 1.0, py: 1.7 });
  S.push(...lamp(1.7, 1.2), ...shrub(1.45, 1.78, 0.8));
  // よるの はなび
  [[0.55, 0.05, '#ff5d8f', 0], [1.6, -0.05, '#ffd23f', 0.5]].forEach(fb => { const n1 = S.length; for (let k = 0; k < 8; k++) { const t = k / 8 * Math.PI * 2, c = Math.cos(t), s = Math.sin(t); S.push(line([[fb[0] + c * 0.12, fb[1] + s * 0.12], [fb[0] + c * 0.4, fb[1] + s * 0.4]], fb[2], 0.04), ell(fb[0] + c * 0.45 - 0.04, fb[1] + s * 0.45 - 0.04, 0.08, 0.08, '#ffffff', { lit: true })); } anim(S, n1, { k: 'burst', sp: 0.25, ph: fb[3], w: 'all', px: fb[0], py: fb[1] }); });
  return finish(P.name, 2, 2, S, { a: '#ffffff', b: P.nose, c: P.fin });
}

/* ---------- きょうりゅう 3×3 ---------- */
function dino(P) {
  const S = [shadow(3, 2.45, 0.45)];
  S.push(ell(0.0, 2.1, 3.0, 0.85, '#a8d98f', { a: 0.7 }));
  // うしろの しだ・かざん
  S.push(poly([[2.2, 1.2], [2.55, 0.5], [2.9, 1.2]], '#8a7a6a', ol), poly([[2.45, 0.7], [2.55, 0.5], [2.65, 0.7]], '#e63946', { stroke: 0 }));
  [[0.05, 1.5], [2.7, 1.45]].forEach(p => { S.push(rect(p[0] + 0.1, p[1] + 0.3, 0.07, 0.4, '#8a5a33', ol2), ell(p[0] - 0.05, p[1] - 0.05, 0.37, 0.4, '#3fa34d', ol2), ell(p[0] + 0.02, p[1] + 0.02, 0.1, 0.12, '#7fd48a', { a: 0.7 })); });
  [[1.1, 2.0, 0.55], [1.5, 2.06, 0.5], [1.9, 2.06, 0.5], [2.15, 2.0, 0.55]].forEach((l, i) => S.push(rect(l[0], l[1] - 0.1, 0.24, l[2], i % 2 ? P.dark : P.body, ol)));
  S.push(ell(0.95, 1.15, 1.55, 0.95, P.body, ol), ell(1.1, 1.55, 1.2, 0.5, P.belly, { a: 0.9 }));
  [[1.4, 1.3, 0.2], [1.8, 1.25, 0.16], [2.05, 1.4, 0.18], [1.65, 1.5, 0.12]].forEach(s => S.push(ell(s[0], s[1], s[2], s[2] * 0.8, P.spot)));
  [1.25, 1.55, 1.85, 2.15].forEach((x, i) => S.push(poly([[x, 1.17 - (i % 2) * 0.0], [x + 0.14, 1.17], [x + 0.07, 1.02]], P.plate, ol2)));
  const T = S.length;
  S.push(poly([[2.3, 1.35], [2.75, 1.55], [3.0, 1.3], [3.0, 1.45], [2.85, 1.78], [2.3, 1.9]], P.body, ol), poly([[2.7, 1.5], [3.0, 1.32], [2.98, 1.42]], P.plate, { stroke: 0 }));
  anim(S, T, { k: 'sway', sp: 0.5, a: 0.1, w: 'all', px: 2.35, py: 1.6 });
  const N = S.length;
  S.push(poly([[1.0, 1.5], [0.8, 0.95], [0.55, 0.5], [0.8, 0.38], [1.1, 0.85], [1.35, 1.4]], P.body, ol));
  S.push(ell(0.3, 0.25, 0.6, 0.34, P.body, ol), ell(0.34, 0.37, 0.28, 0.12, P.belly, { a: 0.8 }), ell(0.62, 0.3, 0.1, 0.1, '#ffffff', ol2), ell(0.66, 0.33, 0.04, 0.05, K), line([[0.35, 0.43], [0.48, 0.47]], K, 0.012), ell(0.7, 0.2, 0.05, 0.04, P.plate), ell(0.5, 0.2, 0.05, 0.04, P.plate));
  anim(S, N, { k: 'sway', sp: 0.4, a: 0.05, w: 'all', px: 1.1, py: 1.5 });
  S.push(...shrub(0.15, 2.4, 1), ...shrub(2.4, 2.45, 1), ...flower(0.7, 2.4, '#ff5d8f'), ...flower(1.9, 2.5, '#ffd23f'), ...flower(2.1, 2.42, '#ffffff'));
  S.push(ell(0.95, 2.35, 0.2, 0.14, '#fff6dc', ol2), ell(1.2, 2.38, 0.2, 0.14, '#e8f4d4', ol2));
  return finish(P.name, 3, 3, S, { a: P.body, b: P.plate, c: P.spot });
}

/* ---------- にじ 3×3 ---------- */
function rainbow(P) {
  const S = [shadow(3, 2.45, 0.45)];
  S.push(ell(0.05, 1.85, 2.9, 0.95, '#8fd884', ol2), ell(0.3, 2.0, 2.4, 0.6, '#a8e89a', { a: 0.8 }));
  const cols = ['#e63946', '#ff8a3d', '#ffd23f', '#4cc96d', '#4cc9f0', '#4361ee', '#9b5de5'];
  cols.forEach((c, i) => S.push(poly(arc(1.5, 2.15, 1.38 - (i + 1) * 0.13, 1.38 - i * 0.13, 28), c, { stroke: 0 })));
  S.push(poly(arc(1.5, 2.15, 1.38 - 7 * 0.13 - 0.01, 1.38, 28), null, ol), poly(arc(1.5, 2.15, 0.47, 0.48, 28), '#ffffff', { stroke: 0, a: 0.0 }));
  S.push(poly(arc(1.5, 2.15, 0.45, 1.38, 28), '#ffffff', { stroke: 0, a: 0.15 }));
  // くもと わたげ（ゆれる）
  [[0.0, 1.85, 0], [2.05, 1.85, 1]].forEach(c => { const n = S.length; S.push(ell(c[0] + 0.1, c[1] + 0.1, 0.5, 0.25, '#ffffff', ol2), ell(c[0] + 0.3, c[1] - 0.05, 0.45, 0.35, '#ffffff', ol2), ell(c[0] + 0.55, c[1] + 0.08, 0.4, 0.25, '#ffffff', ol2), ell(c[0] + 0.15, c[1] + 0.08, 0.7, 0.2, '#ffffff'), ell(c[0] + 0.25, c[1] + 0.2, 0.5, 0.06, '#9ecaf0', { a: 0.4 })); anim(S, n, { k: 'slide', sp: 0.15 + c[2] * 0.07, a: 0.05, w: 'all' }); });
  // こばんの つぼ ＋ コイン
  S.push(ell(2.3, 2.2, 0.35, 0.28, '#33415c', ol), rect(2.34, 2.15, 0.27, 0.05, '#33415c', ol2), ell(2.34, 2.1, 0.27, 0.1, '#ffd23f', ol2), ell(2.4, 2.07, 0.1, 0.08, '#ffe27a', ol2));
  // きらきら
  [[0.4, 0.9, 0], [2.6, 0.9, 0.4], [1.5, 0.3, 0.7], [0.9, 0.45, 0.2], [2.1, 0.45, 0.9]].forEach(s => { const n = S.length, x = s[0], y = s[1]; S.push(poly([[x, y - 0.12], [x + 0.03, y - 0.03], [x + 0.12, y], [x + 0.03, y + 0.03], [x, y + 0.12], [x - 0.03, y + 0.03], [x - 0.12, y], [x - 0.03, y - 0.03]], P.star, { lit: true, stroke: 0 })); anim(S, n, { k: 'pulse', sp: 0.9 + s[2], a: 0.45, w: 'all', px: x, py: y }); });
  S.push(...shrub(0.3, 2.45, 1), ...shrub(1.9, 2.5, 1), ...flower(0.9, 2.42, '#ff5d8f'), ...flower(1.5, 2.5, '#ffd23f'), ...flower(1.1, 2.55, '#ffffff'), ...flower(2.1, 2.4, '#ff5d8f'));
  return finish(P.name, 3, 3, S, { a: '#ffffff', b: '#e63946', c: P.star });
}

const KINDS = {
  clocktower: [clock({ name: 'とけいとう あか', wall: '#e9d8b8', trim: '#a8693a', roof: '#c9302c' }), clock({ name: 'とけいとう あお', wall: '#e8eef4', trim: '#5c6f8a', roof: '#2f6fd0' })],
  balloon: [balloon({ name: 'ききゅう あか', a: '#e63946', b: '#ffffff', c: '#ffd23f' }), balloon({ name: 'ききゅう あお', a: '#2f6fd0', b: '#ffd23f', c: '#ffffff' })],
  rocket: [rocket({ name: 'ロケット あか', nose: '#e63946', fin: '#e63946' }), rocket({ name: 'ロケット あお', nose: '#2f6fd0', fin: '#ffd23f' })],
  dino: [dino({ name: 'きょうりゅう みどり', body: '#6cc36a', dark: '#4ea34d', belly: '#d9f2a8', spot: '#3f9a46', plate: '#ffb347' }), dino({ name: 'きょうりゅう あお', body: '#58b6e8', dark: '#3a96c8', belly: '#dff4ff', spot: '#2f7fb8', plate: '#ff8fa3' })],
  rainbow: [rainbow({ name: 'にじ', star: '#fff27a' }), rainbow({ name: 'にじ ほし', star: '#ffffff' })]
};
for (const k in KINDS) { D.buildings[k] = (D.buildings[k] || []).filter(d => !d.name.startsWith('めいぶつ:')).concat(KINDS[k]); }
let s = JSON.stringify(D, null, 1); if (crlf) s = s.replace(/\n/g, '\r\n');
fs.writeFileSync('designs.js', raw.slice(0, a) + s + raw.slice(b + 1));
console.log(Object.keys(KINDS).map(k => k + ':' + D.buildings[k].length).join(' '));
