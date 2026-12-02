// 1×1 の おみせ 6しゅ（パンや・コンビニ・はなや・ほんや・ケーキや・ラーメンや）を りったいに つくる。node docs/make_shops3d.js
// 見おろし 3/4： まえの かべ＋みぎの かべ（くらい）＋やねの あつみ＋ひさしの かげ＋やねの うえの おおきな しるし。shade:1（つやつや）つき。
// designs.js の ぞれぞれの しゅるいを 2つに おきかえる（レストランは べつの 2しゅるい サイズ なので さわらない）。
const fs = require('fs');
const raw = fs.readFileSync('designs.js', 'utf8'), a = raw.indexOf('{'), b = raw.lastIndexOf('}');
const crlf = raw.includes('\r\n'), D = JSON.parse(raw.slice(a, b + 1));
const r3 = v => Math.round(v * 1000) / 1000, K = '#14283c';
const rect = (x, y, w, h, fill, o) => Object.assign({ t: 'rect', x: r3(x), y: r3(y), w: r3(w), h: r3(h), r: 0.01, fill }, o || {});
const ell = (x, y, w, h, fill, o) => Object.assign({ t: 'ellipse', x: r3(x), y: r3(y), w: r3(w), h: r3(h), fill }, o || {});
const poly = (pts, fill, o) => Object.assign({ t: 'poly', pts: pts.map(p => [r3(p[0]), r3(p[1])]), fill }, o || {});
const line = (pts, stroke, sw, o) => Object.assign({ t: 'line', pts: pts.map(p => [r3(p[0]), r3(p[1])]), stroke, sw }, o || {});
const ol = { stroke: K, sw: 0.02 }, ol2 = { stroke: K, sw: 0.012 };

// まどの なかみ（x .155-.405, y .71-.87）
const WIN = {
  bread(S) { [[0.19, 0.83], [0.255, 0.835], [0.32, 0.83], [0.37, 0.835]].forEach((p, i) => S.push(ell(p[0], p[1] - 0.04, 0.06, 0.045, i % 2 ? '#e8b06a' : '#d9a15b', { stroke: '#8a5a33', sw: 0.008 }))); },
  shelf(S) { S.push(rect(0.165, 0.775, 0.23, 0.012, '#9aa5ad', { r: 0.002 })); ['#ef476f', '#ffd23f', '#4cc9f0', '#2fbf71', '#f4842b', '#8338ec'].forEach((c, i) => { S.push(rect(0.17 + i * 0.038, 0.735, 0.03, 0.04, c, { r: 0.004 })); S.push(rect(0.17 + i * 0.038, 0.825, 0.03, 0.04, ['#ffd23f', '#ef476f', '#2fbf71', '#4cc9f0', '#8338ec', '#f4842b'][i], { r: 0.004 })); }); S.push(rect(0.165, 0.822, 0.23, 0.012, '#9aa5ad', { r: 0.002 })); },
  flowers(S) { [[0.2, 0.8, '#ff7aa8'], [0.28, 0.77, '#ffd23f'], [0.36, 0.8, '#c77dff'], [0.24, 0.84, '#ff5d8f'], [0.32, 0.84, '#ffffff']].forEach(f => { S.push(line([[f[0] + 0.015, f[1] + 0.03], [f[0] + 0.015, 0.87]], '#3fa34d', 0.008)); S.push(ell(f[0], f[1] - 0.01, 0.035, 0.035, f[2], { stroke: K, sw: 0.005 })); }); },
  books(S) { ['#e63946', '#4361ee', '#2fbf71', '#ffd23f', '#8338ec', '#f4842b', '#4cc9f0'].forEach((c, i) => S.push(rect(0.17 + i * 0.033, 0.755 + (i % 2) * 0.01, 0.029, 0.11 - (i % 2) * 0.01, c, { r: 0.003 }))); },
  cakes(S) { [[0.18, '#ffd6e0'], [0.255, '#ffe9a8'], [0.33, '#d9a15b']].forEach(c => { S.push(rect(c[0], 0.82, 0.06, 0.035, '#fff0d6', { r: 0.004, stroke: '#8a5a33', sw: 0.006 })); S.push(ell(c[0] - 0.003, 0.795, 0.066, 0.045, c[1], { stroke: '#8a5a33', sw: 0.006 })); S.push(ell(c[0] + 0.022, 0.785, 0.02, 0.02, '#e63946')); }); },
  bowls(S) { [[0.19, '#e63946'], [0.265, '#4361ee'], [0.34, '#2fbf71']].forEach(c => { S.push(ell(c[0], 0.825, 0.06, 0.04, c[1], { stroke: K, sw: 0.006 })); S.push(ell(c[0] + 0.005, 0.815, 0.05, 0.02, '#ffe9a8', { stroke: K, sw: 0.004 })); }); }
};

// やねの うえの おおきな しるし（x .12-.9, y 0-.4）
function flower(S, cx, cy, r, pc, cc) { for (let i = 0; i < 6; i++) { const t = i / 6 * Math.PI * 2; S.push(ell(cx + Math.cos(t) * r * 0.62 - r * 0.38, cy + Math.sin(t) * r * 0.62 - r * 0.38, r * 0.76, r * 0.76, pc, { stroke: K, sw: 0.008 })); } S.push(ell(cx - r * 0.34, cy - r * 0.34, r * 0.68, r * 0.68, cc, { stroke: K, sw: 0.008 })); S.push(ell(cx - r * 0.2, cy - r * 0.22, r * 0.2, r * 0.14, '#ffffff', { a: 0.6 })); }
const TOP = {
  roll(S, v) {
    S.push(ell(0.18, 0.3, 0.7, 0.12, '#000000', { a: 0.22 }));
    if (v === 0) {
      S.push(ell(0.12, 0.2, 0.22, 0.16, '#d9a15b', ol)); S.push(ell(0.66, 0.2, 0.22, 0.16, '#d9a15b', ol));
      S.push(ell(0.17, 0.04, 0.66, 0.34, '#d9a15b', ol)); S.push(ell(0.25, 0.08, 0.5, 0.13, '#f6d79a', { a: 0.75 }));
      [[0.31, 0.12, 0.37, 0.29], [0.46, 0.09, 0.52, 0.27], [0.62, 0.12, 0.68, 0.29]].forEach(l => S.push(line([[l[0], l[1]], [l[2], l[3]]], '#fff0c8', 0.04)));
      S.push(ell(0.3, 0.06, 0.1, 0.05, '#ffffff', { a: 0.55 }));
    } else {
      S.push(ell(0.2, 0.02, 0.6, 0.38, '#e9b45a', ol)); S.push(ell(0.26, 0.06, 0.48, 0.16, '#f7dc92', { a: 0.75 }));
      for (let i = 0; i < 4; i++) { S.push(line([[0.3 + i * 0.12, 0.08], [0.24 + i * 0.12, 0.34]], '#c78a3a', 0.012, { a: 0.7 })); S.push(line([[0.22 + i * 0.12, 0.08], [0.32 + i * 0.12, 0.34]], '#c78a3a', 0.012, { a: 0.7 })); }
      S.push(ell(0.3, 0.06, 0.12, 0.05, '#ffffff', { a: 0.5 }));
    }
    S.push(line([[0.9, 0.38], [0.9, 0.16]], '#a97c50', 0.015));
    [[0.9, 0.1], [0.86, 0.17], [0.94, 0.17]].forEach(e => S.push(ell(e[0] - 0.03, e[1] - 0.05, 0.06, 0.1, '#e8c25a', { stroke: '#a97c50', sw: 0.006 })));
  },
  sign(S, v) {
    const c = v === 0 ? ['#3b6fd4', '#ffd23f'] : ['#2fbf71', '#f4842b'];
    S.push(ell(0.22, 0.34, 0.56, 0.08, '#000000', { a: 0.2 }));
    S.push(line([[0.36, 0.4], [0.36, 0.3]], '#5c6670', 0.03)); S.push(line([[0.64, 0.4], [0.64, 0.3]], '#5c6670', 0.03));
    S.push(rect(0.2, 0.0, 0.6, 0.31, c[0], Object.assign({ r: 0.04 }, ol)));
    S.push(rect(0.2, 0.0, 0.6, 0.06, c[1], { r: 0.03, stroke: K, sw: 0.012 }));
    S.push(rect(0.2, 0.25, 0.6, 0.06, c[1], { r: 0.03, stroke: K, sw: 0.012 }));
    S.push({ t: 'text', x: 0.5, y: 0.17, text: '24', size: 0.17, fill: '#ffffff' });
    S.push(poly([[0.26, 0.09], [0.4, 0.09], [0.36, 0.13], [0.26, 0.13]], '#ffffff', { a: 0.25 }));
    S.push(ell(0.46, 0.3, 0.08, 0.04, '#ffe9a8', { lit: true }));
  },
  bouquet(S, v) {
    const pal = v === 0 ? [['#ff7aa8', '#ffd23f'], ['#ffd23f', '#f4842b'], ['#c77dff', '#ffe9a8'], ['#ff5d8f', '#ffd23f'], ['#ffffff', '#ffd23f']] : [['#ff5d5d', '#ffe9a8'], ['#ffe066', '#c77dff'], ['#8ecae6', '#ffffff'], ['#ffb3c6', '#ffd23f'], ['#c77dff', '#ffd23f']];
    S.push(ell(0.18, 0.3, 0.66, 0.12, '#000000', { a: 0.22 }));
    [[0.3, 0.2], [0.5, 0.18], [0.7, 0.2], [0.4, 0.26], [0.6, 0.26]].forEach(p => S.push(line([[p[0], p[1]], [p[0] + (p[0] - 0.5) * 0.2, 0.36]], '#3fa34d', 0.022)));
    S.push(ell(0.22, 0.2, 0.18, 0.08, '#4cb85a', ol2)); S.push(ell(0.6, 0.2, 0.18, 0.08, '#4cb85a', ol2));
    S.push(poly([[0.26, 0.42], [0.74, 0.42], [0.68, 0.26], [0.32, 0.26]], '#c98a4a', ol));
    for (let i = 0; i < 4; i++) S.push(line([[0.3 + i * 0.1, 0.28], [0.3 + i * 0.1 + 0.02, 0.41]], '#8a5a33', 0.01, { a: 0.7 }));
    S.push(line([[0.28, 0.33], [0.72, 0.33]], '#8a5a33', 0.01, { a: 0.7 }));
    [[0.32, 0.12, 0.1, 0], [0.68, 0.12, 0.1, 1], [0.5, 0.05, 0.12, 2], [0.4, 0.2, 0.09, 3], [0.6, 0.2, 0.09, 4]].forEach(f => flower(S, f[0], f[1], f[2], pal[f[3]][0], pal[f[3]][1]));
  },
  book(S, v) {
    S.push(ell(0.1, 0.3, 0.8, 0.12, '#000000', { a: 0.22 }));
    if (v === 0) {
      S.push(poly([[0.1, 0.31], [0.5, 0.38], [0.9, 0.31], [0.9, 0.36], [0.5, 0.43], [0.1, 0.36]], '#3b6fd4', ol));
      S.push(poly([[0.13, 0.3], [0.5, 0.35], [0.5, 0.14], [0.13, 0.08]], '#ffffff', ol));
      S.push(poly([[0.5, 0.35], [0.87, 0.3], [0.87, 0.08], [0.5, 0.14]], '#fff6dc', ol));
      for (let i = 0; i < 4; i++) { S.push(line([[0.18, 0.13 + i * 0.045], [0.46, 0.18 + i * 0.045]], '#9aa5ad', 0.01)); S.push(line([[0.54, 0.18 + i * 0.045], [0.82, 0.13 + i * 0.045]], '#9aa5ad', 0.01)); }
      S.push(poly([[0.5, 0.14], [0.52, 0.14], [0.52, 0.4], [0.5, 0.35]], '#e63946'));
      S.push(poly([[0.14, 0.3], [0.5, 0.35], [0.5, 0.2]], '#000000', { a: 0.06 }));
    } else {
      [[0.16, 0.3, 0.6, '#e63946'], [0.22, 0.2, 0.6, '#2fbf71'], [0.18, 0.1, 0.56, '#3b6fd4']].forEach(k => {
        S.push(rect(k[0], k[1], k[2], 0.1, k[3], Object.assign({ r: 0.015 }, ol)));
        S.push(rect(k[0] + k[2] - 0.05, k[1] + 0.012, 0.05, 0.076, '#fff6dc', { r: 0.004 }));
        S.push(line([[k[0] + 0.04, k[1] + 0.035], [k[0] + k[2] - 0.12, k[1] + 0.035]], '#ffffff', 0.012, { a: 0.6 }));
      });
      S.push({ t: 'text', x: 0.46, y: 0.155, text: 'ほん', size: 0.06, fill: '#ffffff' });
    }
  },
  cake(S, v) {
    const c = v === 0 ? { cream: '#fffaf0', sponge: '#f3c97a', top: '#ffffff', fruit: '#e63946' } : { cream: '#c98a5a', sponge: '#6b3f26', top: '#8a5a38', fruit: '#e63946' };
    S.push(ell(0.14, 0.3, 0.72, 0.13, '#000000', { a: 0.22 }));
    S.push(ell(0.12, 0.3, 0.76, 0.12, '#ffffff', ol));                                 // おさら
    S.push(rect(0.22, 0.2, 0.56, 0.16, c.cream, ol));                                  // まえの めん
    S.push(rect(0.22, 0.25, 0.56, 0.035, c.sponge, { r: 0.004 })); S.push(rect(0.22, 0.31, 0.56, 0.03, c.sponge, { r: 0.004 }));
    S.push(ell(0.22, 0.12, 0.56, 0.18, c.top, ol));                                    // うえの めん
    for (let i = 0; i < 6; i++) S.push(ell(0.24 + i * 0.085, 0.31, 0.07, 0.05, c.top, { stroke: K, sw: 0.008 }));  // フリル
    [[0.32, 0.17], [0.5, 0.15], [0.66, 0.17]].forEach(p => { S.push(ell(p[0] - 0.05, p[1] - 0.06, 0.1, 0.11, c.fruit, ol2)); S.push(ell(p[0] - 0.025, p[1] - 0.045, 0.03, 0.025, '#ffffff', { a: 0.6 })); S.push(ell(p[0] - 0.02, p[1] - 0.09, 0.04, 0.035, '#3fa34d', { stroke: K, sw: 0.006 })); });
    S.push(ell(0.46, 0.02, 0.08, 0.08, '#c1121f', ol2)); S.push(line([[0.5, 0.03], [0.55, -0.02]], '#3fa34d', 0.012));
  },
  bowl(S, v) {
    const c = v === 0 ? { bowl: '#e63946', broth: '#d68a3c', extra: 'egg' } : { bowl: '#3b6fd4', broth: '#e9a64a', extra: 'corn' };
    S.push(ell(0.14, 0.3, 0.72, 0.12, '#000000', { a: 0.22 }));
    S.push(poly([[0.16, 0.22], [0.84, 0.22], [0.74, 0.38], [0.26, 0.38]], c.bowl, ol));  // どんぶりの したの ほう
    S.push(ell(0.26, 0.33, 0.48, 0.08, c.bowl, ol));
    S.push(ell(0.14, 0.1, 0.72, 0.24, '#ffffff', ol));                                 // ふち
    S.push(ell(0.19, 0.13, 0.62, 0.18, c.broth, { stroke: '#8a5a33', sw: 0.012 }));    // スープ
    for (let i = 0; i < 4; i++) S.push(line([[0.26, 0.17 + i * 0.03], [0.34, 0.15 + i * 0.03], [0.44, 0.18 + i * 0.03], [0.54, 0.15 + i * 0.03], [0.64, 0.18 + i * 0.03], [0.72, 0.16 + i * 0.03]], '#fff0b8', 0.012, { a: 0.9 }));
    S.push(ell(0.58, 0.14, 0.14, 0.1, '#ffffff', ol2)); S.push(ell(0.62, 0.165, 0.06, 0.045, '#ffb703'));
    S.push(ell(0.26, 0.14, 0.1, 0.09, '#fff6f6', ol2)); S.push(ell(0.285, 0.165, 0.05, 0.04, '#ef476f'));
    S.push(rect(0.43, 0.08, 0.05, 0.14, '#1d3a2e', { r: 0.006 }));
    if (c.extra === 'corn') [[0.46, 0.2], [0.5, 0.22], [0.54, 0.2]].forEach(p => S.push(ell(p[0], p[1], 0.03, 0.03, '#ffd23f')));
    [[0.34, 0.08], [0.5, 0.06], [0.66, 0.08]].forEach((p, i) => S.push(line([[p[0], p[1]], [p[0] - 0.03, p[1] - 0.05], [p[0] + 0.03, p[1] - 0.1], [p[0], p[1] - 0.15]], '#ffffff', 0.016, { a: 0.7 })));
  }
};

function build(P) {
  const S = [];
  S.push(ell(0.0, 0.88, 1.0, 0.14, '#000000', { a: 0.2 }));
  S.push(rect(0.05, 0.93, 0.78, 0.06, '#b9b3a8', Object.assign({ r: 0.015 }, ol)));
  S.push(poly([[0.83, 0.93], [0.97, 0.87], [0.97, 0.92], [0.83, 0.99]], '#8f897f', ol));
  S.push(rect(0.08, 0.5, 0.72, 0.44, P.wall, ol));
  S.push(poly([[0.8, 0.5], [0.95, 0.43], [0.95, 0.87], [0.8, 0.94]], P.side, ol));
  S.push(poly([[0.84, 0.62], [0.91, 0.59], [0.91, 0.75], [0.84, 0.79]], '#7fc4ee', Object.assign({ lit: true }, ol)));
  S.push(poly([[0.85, 0.64], [0.9, 0.615], [0.9, 0.64], [0.85, 0.67]], '#ffffff', { a: 0.55 }));
  S.push(rect(0.13, 0.69, 0.3, 0.2, P.frame, ol));
  S.push(rect(0.155, 0.71, 0.25, 0.16, '#8fd0f5', { lit: true }));
  S.push(rect(0.155, 0.71, 0.25, 0.04, '#14283c', { a: 0.18 }));
  WIN[P.win](S);
  S.push(poly([[0.18, 0.86], [0.24, 0.72], [0.28, 0.72], [0.22, 0.86]], '#ffffff', { a: 0.4 }));
  S.push(poly([[0.3, 0.86], [0.33, 0.78], [0.35, 0.78], [0.32, 0.86]], '#ffffff', { a: 0.28 }));
  S.push(rect(0.13, 0.875, 0.3, 0.025, P.frame, { r: 0.005 }));
  S.push(rect(0.5, 0.65, 0.2, 0.29, P.door, ol));
  S.push(rect(0.525, 0.68, 0.15, P.doorGlass ? 0.22 : 0.12, '#8fd0f5', { lit: true }));
  S.push(poly([[0.54, 0.79], [0.58, 0.69], [0.605, 0.69], [0.565, 0.79]], '#ffffff', { a: 0.5 }));
  S.push(ell(0.645, 0.82, 0.03, 0.03, '#ffd23f', { stroke: '#8a5a33', sw: 0.006 }));
  const n = 7, sw = 0.72 / n;
  for (let i = 0; i < n; i++) {
    const c = i % 2 ? P.awn2 || '#ffffff' : P.awn, x0 = 0.08 + i * sw;
    S.push(poly([[x0, 0.5], [x0 + sw, 0.5], [x0 + sw + 0.012, 0.63], [x0 - 0.012, 0.63]], c, { stroke: K, sw: 0.008 }));
    S.push(ell(x0 - 0.012, 0.585, sw + 0.024, 0.09, c, { stroke: K, sw: 0.008 }));
  }
  S.push(poly([[0.8, 0.5], [0.95, 0.43], [0.95, 0.52], [0.8, 0.59]], P.awnSide, ol));
  S.push(rect(0.08, 0.675, 0.72, 0.03, '#14283c', { a: 0.14 }));
  S.push(rect(0.04, 0.44, 0.78, 0.08, P.roofFront, ol));
  S.push(poly([[0.82, 0.44], [0.97, 0.37], [0.97, 0.43], [0.82, 0.52]], P.roofSide, ol));
  S.push(poly([[0.04, 0.44], [0.82, 0.44], [0.97, 0.37], [0.19, 0.37]], P.roofTop, ol));
  S.push(line([[0.08, 0.455], [0.8, 0.455]], '#ffffff', 0.012, { a: 0.35 }));
  S.push(rect(0.28, 0.455, 0.4, 0.055, '#ffffff', { stroke: K, sw: 0.015, lit: true }));
  S.push({ t: 'text', x: 0.48, y: 0.485, text: P.label, size: P.label.length > 3 ? 0.04 : 0.05, fill: P.text });
  TOP[P.top](S, P.v);
  let top = 1; S.forEach(s => { if (s.pts) s.pts.forEach(p => top = Math.min(top, p[1])); else if (s.t === 'rect' || s.t === 'ellipse') top = Math.min(top, s.y); else if (s.t === 'text') top = Math.min(top, s.y - s.size / 2); });
  return { name: P.name, w: 1, h: 1, on: true, shade: 1, slots: { wall: [P.wall], roof: [P.roofTop], accent: [P.awn] }, top: r3(top), shapes: S };
}
const SHOPS = {
  pan: [
    { name: 'パンや1（りったい・ロールパン）', top: 'roll', v: 0, win: 'bread', label: 'パン', wall: '#fff0d6', side: '#e6cba3', frame: '#ffffff', door: '#8a5a33', awn: '#f4842b', awnSide: '#c9631a', roofFront: '#8a5a33', roofTop: '#c98a4a', roofSide: '#6b4326', text: '#8a5a33' },
    { name: 'パンや2（りったい・メロンパン）', top: 'roll', v: 1, win: 'bread', label: 'パン', wall: '#e4f0e0', side: '#bfd3bb', frame: '#ffffff', door: '#3d6b52', awn: '#e63946', awnSide: '#a82a36', roofFront: '#5a6b8c', roofTop: '#8ea3c8', roofSide: '#44526e', text: '#44526e' }],
  konbini: [
    { name: 'コンビニ1（りったい・あおい かんばん）', top: 'sign', v: 0, win: 'shelf', doorGlass: 1, label: 'コンビニ', wall: '#f4f7fa', side: '#cfd8e0', frame: '#dfe6ec', door: '#dfe6ec', awn: '#3b6fd4', awnSide: '#27489a', roofFront: '#5c6670', roofTop: '#9aa5ad', roofSide: '#434b53', text: '#27489a' },
    { name: 'コンビニ2（りったい・みどりの かんばん）', top: 'sign', v: 1, win: 'shelf', doorGlass: 1, label: 'コンビニ', wall: '#f7f3ea', side: '#d8cfba', frame: '#e8e2d2', door: '#e8e2d2', awn: '#2fbf71', awn2: '#fff4d6', awnSide: '#1f8f53', roofFront: '#4a5a52', roofTop: '#8fa398', roofSide: '#38453f', text: '#1f8f53' }],
  hanaya: [
    { name: 'はなや1（りったい・はなかご）', top: 'bouquet', v: 0, win: 'flowers', label: 'おはな', wall: '#fff0f4', side: '#e8cdd6', frame: '#ffffff', door: '#c98a4a', awn: '#ff7aa8', awnSide: '#c94d7b', roofFront: '#3fa34d', roofTop: '#7fd48a', roofSide: '#2b7a37', text: '#c94d7b' },
    { name: 'はなや2（りったい・カラフル）', top: 'bouquet', v: 1, win: 'flowers', label: 'おはな', wall: '#f3eaff', side: '#d5c7ea', frame: '#ffffff', door: '#8a5a33', awn: '#8338ec', awnSide: '#5a22a8', roofFront: '#c98a4a', roofTop: '#f0c98e', roofSide: '#8f5f2a', text: '#5a22a8' }],
  honya: [
    { name: 'ほんや1（りったい・ひらいた ほん）', top: 'book', v: 0, win: 'books', label: 'ほん', wall: '#fbf1dc', side: '#dcc9a4', frame: '#ffffff', door: '#6b3f26', awn: '#3b6fd4', awnSide: '#27489a', roofFront: '#6b3f26', roofTop: '#b07848', roofSide: '#4e2c18', text: '#27489a' },
    { name: 'ほんや2（りったい・つみほん）', top: 'book', v: 1, win: 'books', label: 'ほん', wall: '#e8f0e4', side: '#c4d3bd', frame: '#ffffff', door: '#3d6b52', awn: '#2fbf71', awnSide: '#1f8f53', roofFront: '#2f4a8a', roofTop: '#6f8cc8', roofSide: '#203563', text: '#1f6f45' }],
  cake: [
    { name: 'ケーキや1（りったい・ショートケーキ）', top: 'cake', v: 0, win: 'cakes', label: 'ケーキ', wall: '#fff0f6', side: '#e8cfdb', frame: '#ffffff', door: '#c98a4a', awn: '#ff7aa8', awnSide: '#c94d7b', roofFront: '#c94d7b', roofTop: '#ffb3cf', roofSide: '#962f5a', text: '#c94d7b' },
    { name: 'ケーキや2（りったい・チョコ）', top: 'cake', v: 1, win: 'cakes', label: 'ケーキ', wall: '#f7e8d8', side: '#d9c0a4', frame: '#ffffff', door: '#6b3f26', awn: '#8a5a38', awn2: '#fff0d6', awnSide: '#5e3a22', roofFront: '#6b3f26', roofTop: '#a87a58', roofSide: '#4a2a18', text: '#5e3a22' }],
  ramen: [
    { name: 'ラーメンや1（りったい・あかい どんぶり）', top: 'bowl', v: 0, win: 'bowls', label: 'ラーメン', wall: '#f5e3c8', side: '#d8bf9a', frame: '#ffffff', door: '#8a5a33', awn: '#e63946', awnSide: '#a82a36', roofFront: '#4a2a18', roofTop: '#8a5a33', roofSide: '#33200f', text: '#a82a36' },
    { name: 'ラーメンや2（りったい・あおい どんぶり）', top: 'bowl', v: 1, win: 'bowls', label: 'ラーメン', wall: '#e9efe6', side: '#c6d1c1', frame: '#ffffff', door: '#4a2a18', awn: '#27489a', awnSide: '#1b3470', roofFront: '#33404f', roofTop: '#66788f', roofSide: '#232d38', text: '#27489a' }]
};
const only = process.argv[2];
Object.keys(SHOPS).forEach(k => { if (only && only !== k) return; D.buildings[k] = SHOPS[k].map(build); });
let s = JSON.stringify(D, null, 1); if (crlf) s = s.replace(/\n/g, '\r\n');
fs.writeFileSync('designs.js', raw.slice(0, a) + s + raw.slice(b + 1));
console.log(Object.keys(SHOPS).map(k => k + ':' + D.buildings[k].map(d => d.shapes.length).join('/')).join(' '));
