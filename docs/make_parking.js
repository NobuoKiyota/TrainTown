// スーパー・レストランを 2×2 にして、てまえに ちゅうしゃじょう（くるま）を つける。node docs/make_parking.js
// もとの デザインの え（レストランは 2×1、スーパーは たてを ちぢめる）を うしろに おき、まえに ちゅうしゃじょうを たす。
// ふるい デザインは けさず on:false。もういちど じっこうすると 「（ちゅうしゃじょう）」の ぶんだけ つくりなおす。
const fs = require('fs');
const raw = fs.readFileSync('designs.js', 'utf8'), a = raw.indexOf('{'), b = raw.lastIndexOf('}');
const crlf = raw.includes('\r\n'), D = JSON.parse(raw.slice(a, b + 1));
const r3 = v => Math.round(v * 1000) / 1000, K = '#14283c', GL = '#8fd0f5', TAG = '（ちゅうしゃじょう）';
const rect = (x, y, w, h, fill, o) => Object.assign({ t: 'rect', x: r3(x), y: r3(y), w: r3(w), h: r3(h), r: 0.008, fill }, o || {});
const ell = (x, y, w, h, fill, o) => Object.assign({ t: 'ellipse', x: r3(x), y: r3(y), w: r3(w), h: r3(h), fill }, o || {});
const poly = (pts, fill, o) => Object.assign({ t: 'poly', pts: pts.map(p => [r3(p[0]), r3(p[1])]), fill }, o || {});
const line = (pts, stroke, sw, o) => Object.assign({ t: 'line', pts: pts.map(p => [r3(p[0]), r3(p[1])]), stroke, sw }, o || {});
const ol2 = { stroke: K, sw: 0.01 };

function car(S, x, yb, w, col) {
  const r = w * 0.1, bh = w * 0.22, by = yb - r * 1.6 - bh;
  S.push(ell(x - 0.02, yb - r * 0.9, w + 0.04, r * 1.2, '#000000', { a: 0.25 }));
  S.push(rect(x, by, w, bh, col, ol2));
  S.push(poly([[x + w * 0.2, by], [x + w * 0.3, by - bh * 0.75], [x + w * 0.72, by - bh * 0.75], [x + w * 0.86, by]], col, ol2));
  S.push(poly([[x + w * 0.25, by - 0.008], [x + w * 0.33, by - bh * 0.65], [x + w * 0.5, by - bh * 0.65], [x + w * 0.5, by - 0.008]], GL, { lit: true }));
  S.push(poly([[x + w * 0.54, by - 0.008], [x + w * 0.54, by - bh * 0.65], [x + w * 0.7, by - bh * 0.65], [x + w * 0.8, by - 0.008]], GL, { lit: true }));
  S.push(rect(x + w * 0.9, by + bh * 0.2, w * 0.08, bh * 0.25, '#ffe27a', { r: 0.003 }));
  S.push(rect(x, by + bh * 0.55, w, bh * 0.1, '#ffffff', { a: 0.3 }));
  [0.22, 0.74].forEach(f => { S.push(ell(x + w * f - r, yb - r * 2.2, r * 2, r * 2, '#2b2f36', ol2)); S.push(ell(x + w * f - r * 0.45, yb - r * 1.65, r * 0.9, r * 0.9, '#cfd5db')); });
}
function lot(W, y0, H, cars) {
  const S = [], x0 = 0.04, x1 = W - 0.04, y1 = H - 0.03;
  S.push(rect(x0, y0, x1 - x0, y1 - y0, '#8d9299', { stroke: K, sw: 0.012, r: 0.03 }));
  S.push(rect(x0, y1 - 0.025, x1 - x0, 0.025, '#000000', { a: 0.2, r: 0.01 }));
  const n = Math.round((x1 - x0) / 0.42);
  for (let i = 0; i <= n; i++) { const lx = x0 + 0.05 + (x1 - x0 - 0.1) * i / n; S.push(line([[lx, y0 + 0.04], [lx, y0 + 0.24]], '#ffffff', 0.012, { a: 0.8 })); S.push(line([[lx, y1 - 0.3], [lx, y1 - 0.08]], '#ffffff', 0.012, { a: 0.8 })); }
  cars.forEach(c => car(S, c[0], c[1], 0.52, c[2]));
  // タイヤどめ・カート
  S.push(rect(x1 - 0.28, y0 + 0.01, 0.2, 0.025, '#e8e0c8', ol2));
  return S;
}
function compose(src, W, sy, parkCars, nameExtra) {
  const sx = 1, off = 0;
  const scale = o => { const n = JSON.parse(JSON.stringify(o)); if (n.pts) n.pts = n.pts.map(p => [r3(p[0] * sx), r3(p[1] * sy + off)]); ['y'].forEach(k => { if (typeof n[k] === 'number') n[k] = r3(n[k] * sy + off); }); ['h'].forEach(k => { if (typeof n[k] === 'number' && n.t !== 'text') n[k] = r3(n[k] * sy); }); if (n.t === 'text' && typeof n.size === 'number') n.size = r3(n.size * Math.max(0.7, sy)); if (typeof n.sw === 'number' && sy < 1) n.sw = r3(n.sw * Math.max(0.7, sy)); return n; };
  const body = src.shapes.map(scale), by = sy * src.h;
  const H = 2, shapes = lot(W, by + 0.02, H, parkCars(by, H)).concat(body);
  let top = H; shapes.forEach(s => { if (s.pts) s.pts.forEach(p => top = Math.min(top, p[1])); else if (s.t === 'rect' || s.t === 'ellipse') top = Math.min(top, s.y); else if (s.t === 'text') top = Math.min(top, s.y - s.size / 2); });
  const n = Object.assign({}, src, { name: src.name.replace(/（[^）]*よこ[^）]*）/, '') + TAG, w: W, h: H, on: true, shade: 1, top: r3(top), shapes });
  return n;
}
const cars1 = (by, H) => [[0.35, by + 0.42, '#2fbf71'], [1.1, by + 0.42, '#f4f4f0'], [0.15, H - 0.1, '#e63946'], [0.8, H - 0.1, '#2f6fd0'], [1.35, H - 0.1, '#ffd23f']];
const cars2 = (by, H) => [[0.55, by + 0.42, '#2f6fd0'], [1.2, by + 0.42, '#ff8a3d'], [0.1, H - 0.1, '#f4f4f0'], [0.65, H - 0.1, '#8a5a9e'], [1.35, H - 0.1, '#e63946']];

['restaurant', 'super'].forEach(k => { D.buildings[k] = D.buildings[k].filter(d => !d.name.endsWith(TAG)); });
const restSrc = D.buildings.restaurant.filter(d => d.w === 2 && d.h === 1);
const superSrc = D.buildings.super.filter(d => d.w === 2 && d.h === 2);
const out = { restaurant: restSrc.map((d, i) => compose(d, 2, 1, i ? cars2 : cars1)), super: superSrc.map((d, i) => compose(d, 2, 0.62, i ? cars2 : cars1)) };
// レストランの ふるい（1×2／2×1）は 保存ずみの まち用に on のまま（おおきさが ちがうので 2×2 とは まざらない）。スーパーは おなじ 2×2 なので off
D.buildings.super.forEach(d => { d.on = false; });
['restaurant', 'super'].forEach(k => { D.buildings[k] = D.buildings[k].concat(out[k]); });
let s = JSON.stringify(D, null, 1); if (crlf) s = s.replace(/\n/g, '\r\n');
fs.writeFileSync('designs.js', raw.slice(0, a) + s + raw.slice(b + 1));
console.log('restaurant', out.restaurant.length, 'super', out.super.length);
