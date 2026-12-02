// パンや（りったい）： designs.js の pan を 2つの りったい デザインに おきかえる。node docs/make_pan3d.js
// 見おろし 3/4： まえの かべ＋みぎの かべ（くらい）＋やねの あつみ＋ひさしの かげ。shade:1（つやつや）つき。
const fs = require('fs');
const raw = fs.readFileSync('designs.js', 'utf8'), a = raw.indexOf('{'), b = raw.lastIndexOf('}');
const crlf = raw.includes('\r\n'), D = JSON.parse(raw.slice(a, b + 1));
const r3 = v => Math.round(v * 1000) / 1000, K = '#14283c';
const rect = (x, y, w, h, fill, o) => Object.assign({ t: 'rect', x: r3(x), y: r3(y), w: r3(w), h: r3(h), r: 0.01, fill }, o || {});
const ell = (x, y, w, h, fill, o) => Object.assign({ t: 'ellipse', x: r3(x), y: r3(y), w: r3(w), h: r3(h), fill }, o || {});
const poly = (pts, fill, o) => Object.assign({ t: 'poly', pts: pts.map(p => [r3(p[0]), r3(p[1])]), fill }, o || {});
const line = (pts, stroke, sw, o) => Object.assign({ t: 'line', pts: pts.map(p => [r3(p[0]), r3(p[1])]), stroke, sw }, o || {});
const ol = { stroke: K, sw: 0.02 };

function build(P, kind) {
  const S = [];
  S.push(ell(0.0, 0.88, 1.0, 0.14, '#000000', { a: 0.2 }));                       // ゆかの かげ
  S.push(rect(0.05, 0.93, 0.78, 0.06, '#b9b3a8', Object.assign({ r: 0.015 }, ol)));  // どだい
  S.push(poly([[0.83, 0.93], [0.97, 0.87], [0.97, 0.92], [0.83, 0.99]], '#8f897f', ol));
  // かべ（まえ・みぎ）
  S.push(rect(0.08, 0.5, 0.72, 0.44, P.wall, ol));
  S.push(poly([[0.8, 0.5], [0.95, 0.43], [0.95, 0.87], [0.8, 0.94]], P.side, ol));
  // みぎの かべの まど
  S.push(poly([[0.84, 0.62], [0.91, 0.59], [0.91, 0.75], [0.84, 0.79]], '#7fc4ee', Object.assign({ lit: true }, ol)));
  S.push(poly([[0.85, 0.64], [0.9, 0.615], [0.9, 0.64], [0.85, 0.67]], '#ffffff', { a: 0.55 }));
  // まえの まど（ショーウィンドウ）
  S.push(rect(0.13, 0.69, 0.3, 0.2, P.frame, ol));
  S.push(rect(0.155, 0.71, 0.25, 0.16, '#8fd0f5', { lit: true }));
  S.push(rect(0.155, 0.71, 0.25, 0.04, '#14283c', { a: 0.18 }));                     // ひさしの かげ
  S.push(poly([[0.18, 0.86], [0.24, 0.72], [0.28, 0.72], [0.22, 0.86]], '#ffffff', { a: 0.5 }));   // はんしゃ
  S.push(poly([[0.3, 0.86], [0.33, 0.78], [0.35, 0.78], [0.32, 0.86]], '#ffffff', { a: 0.35 }));
  S.push(rect(0.13, 0.875, 0.3, 0.025, P.frame, { r: 0.005 }));                      // まどの だい
  // ならぶ パン（まどの なか）
  [[0.19, 0.83], [0.255, 0.835], [0.32, 0.83], [0.37, 0.835]].forEach((p, i) => {
    S.push(ell(p[0], p[1] - 0.04, 0.06, 0.045, i % 2 ? '#e8b06a' : '#d9a15b', { stroke: '#8a5a33', sw: 0.008 }));
  });
  // ドア
  S.push(rect(0.5, 0.65, 0.2, 0.29, P.door, ol));
  S.push(rect(0.525, 0.68, 0.15, 0.12, '#8fd0f5', { lit: true }));
  S.push(poly([[0.54, 0.79], [0.58, 0.69], [0.605, 0.69], [0.565, 0.79]], '#ffffff', { a: 0.5 }));
  S.push(ell(0.645, 0.82, 0.03, 0.03, '#ffd23f', { stroke: '#8a5a33', sw: 0.006 }));
  // ひさし（しましま ＋ スカラップ）
  const n = 7, sw = 0.72 / n;
  for (let i = 0; i < n; i++) {
    const c = i % 2 ? '#ffffff' : P.awn, x0 = 0.08 + i * sw;
    S.push(poly([[x0, 0.5], [x0 + sw, 0.5], [x0 + sw + 0.012, 0.63], [x0 - 0.012, 0.63]], c, { stroke: K, sw: 0.008 }));
    S.push(ell(x0 - 0.012, 0.585, sw + 0.024, 0.09, c, { stroke: K, sw: 0.008 }));
  }
  S.push(poly([[0.8, 0.5], [0.95, 0.43], [0.95, 0.52], [0.8, 0.59]], P.awnSide, ol));
  S.push(rect(0.08, 0.675, 0.72, 0.03, '#14283c', { a: 0.14 }));                    // ひさしの したの かげ
  // やね（あつみ ＋ うえの めん）
  S.push(rect(0.04, 0.44, 0.78, 0.08, P.roofFront, ol));                            // やねの まえの へり
  S.push(poly([[0.82, 0.44], [0.97, 0.37], [0.97, 0.43], [0.82, 0.52]], P.roofSide, ol));
  S.push(poly([[0.04, 0.44], [0.82, 0.44], [0.97, 0.37], [0.19, 0.37]], P.roofTop, ol));
  S.push(line([[0.08, 0.455], [0.8, 0.455]], '#ffffff', 0.012, { a: 0.35 }));         // へりの ハイライト
  S.push(rect(0.3, 0.455, 0.36, 0.055, '#ffffff', { stroke: K, sw: 0.015, lit: true }));  // かんばん
  S.push({ t: 'text', x: 0.48, y: 0.485, text: 'パン', size: 0.05, fill: P.text });
  // やねの うえの おおきな パン
  S.push(ell(0.18, 0.3, 0.7, 0.12, '#000000', { a: 0.22 }));                        // パンの かげ（やねの うえ）
  if (kind === 0) {
    // ロールパン（おおきな こがたパン）
    S.push(ell(0.12, 0.2, 0.22, 0.16, '#d9a15b', ol));
    S.push(ell(0.66, 0.2, 0.22, 0.16, '#d9a15b', ol));
    S.push(ell(0.17, 0.04, 0.66, 0.34, '#d9a15b', Object.assign({ sw: 0.022 }, { stroke: K })));
    S.push(ell(0.25, 0.08, 0.5, 0.13, '#f6d79a', { a: 0.75 }));
    [[0.31, 0.12, 0.37, 0.29], [0.46, 0.09, 0.52, 0.27], [0.62, 0.12, 0.68, 0.29]].forEach(l => S.push(line([[l[0], l[1]], [l[2], l[3]]], '#fff0c8', 0.04)));
    S.push(ell(0.3, 0.06, 0.1, 0.05, '#ffffff', { a: 0.55 }));
  } else {
    // メロンパン（まるい パン ＋ もよう）
    S.push(ell(0.2, 0.02, 0.6, 0.38, '#e9b45a', Object.assign({ sw: 0.022 }, { stroke: K })));
    S.push(ell(0.26, 0.06, 0.48, 0.16, '#f7dc92', { a: 0.75 }));
    for (let i = 0; i < 4; i++) {
      S.push(line([[0.3 + i * 0.12, 0.08], [0.24 + i * 0.12, 0.34]], '#c78a3a', 0.012, { a: 0.7 }));
      S.push(line([[0.22 + i * 0.12, 0.08], [0.32 + i * 0.12, 0.34]], '#c78a3a', 0.012, { a: 0.7 }));
    }
    S.push(ell(0.3, 0.06, 0.12, 0.05, '#ffffff', { a: 0.5 }));
  }
  // むぎの ほ
  S.push(line([[0.9, 0.38], [0.9, 0.16]], '#a97c50', 0.015));
  [[0.9, 0.1, 0], [0.86, 0.17, -0.3], [0.94, 0.17, 0.3]].forEach(e => S.push(ell(e[0] - 0.03, e[1] - 0.05, 0.06, 0.1, '#e8c25a', { stroke: '#a97c50', sw: 0.006 })));
  let top = 1; S.forEach(s => { if (s.pts) s.pts.forEach(p => top = Math.min(top, p[1])); else if (s.t === 'rect' || s.t === 'ellipse') top = Math.min(top, s.y); else if (s.t === 'text') top = Math.min(top, s.y - s.size / 2); });
  return { name: kind === 0 ? 'パンや1（りったい・ロールパン）' : 'パンや2（りったい・メロンパン）', w: 1, h: 1, on: true, shade: 1, slots: { wall: [P.wall], roof: [P.roofTop], accent: [P.awn] }, top: r3(top), shapes: S };
}
const P1 = { wall: '#fff0d6', side: '#e6cba3', frame: '#ffffff', door: '#8a5a33', awn: '#f4842b', awnSide: '#c9631a', roofFront: '#8a5a33', roofTop: '#c98a4a', roofSide: '#6b4326', text: '#8a5a33' };
const P2 = { wall: '#e4f0e0', side: '#bfd3bb', frame: '#ffffff', door: '#3d6b52', awn: '#e63946', awnSide: '#a82a36', roofFront: '#5a6b8c', roofTop: '#8ea3c8', roofSide: '#44526e', text: '#44526e' };
D.buildings.pan = [build(P1, 0), build(P2, 1)];
let s = JSON.stringify(D, null, 1); if (crlf) s = s.replace(/\n/g, '\r\n');
fs.writeFileSync('designs.js', raw.slice(0, a) + s + raw.slice(b + 1));
console.log('pan:', D.buildings.pan.map(d => d.name + ' ' + d.shapes.length + ' top ' + d.top).join(' / '));
