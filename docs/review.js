// たてものの とうろく かくにん（レビュー用）。node docs/review.js → docs/review.html（ひとつで ひらける）
// index.html の ひょう（パレット・ねだん・おおきさ・しゅうにゅう・LODいろ）と designs.js を くらべて、ぬけを しるしで しめす。
const fs = require('fs');
const idx = fs.readFileSync('index.html', 'utf8');
const ds = fs.readFileSync('designs.js', 'utf8');
const D = JSON.parse(ds.slice(ds.indexOf('{'), ds.lastIndexOf('}') + 1)).buildings;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function block(startRe, endMarker) { const i = idx.search(startRe); if (i < 0) return ''; const e = idx.indexOf(endMarker, i); return idx.slice(i, e < 0 ? i + 4000 : e); }
// パレット
const pal = {}, palOrder = [];
const re = /data-tool="b:(\w+)"([^>]*)><span class="big-emoji">([^<]*)<\/span><span class="lb">([^<]*)<\/span><span class="cost">([^<]*)<\/span>/g; let m;
while ((m = re.exec(idx))) { const pg = /data-page="(\d)"/.exec(m[2]); if (!pal[m[1]]) { pal[m[1]] = { emoji: m[3], name: m[4], cost: m[5], page: pg ? +pg[1] : -1 }; palOrder.push(m[1]); } }
const PAGES = ['いえ', 'おみせ', 'しせつ', 'あそび'];
// ねだん・おおきさ・しゅうにゅう・LODいろ
const costs = {}; { const b = block(/var COSTS = \{/, '};'); const r = /(\w+): \{ ([^}]*) \}/g; let x; while ((x = r.exec(b))) costs[x[1]] = x[2]; }
const bsize = {}; { const b = block(/var BSIZE = \{/, '};'); const r = /(\w+): \[(\d+), (\d+)\]/g; let x; while ((x = r.exec(b))) bsize[x[1]] = [+x[2], +x[3]]; }
const income = {}; { const b = /var SHOP_INCOME = \{([^}]*)\}/.exec(idx); if (b) { const r = /(\w+): (\d+)/g; let x; while ((x = r.exec(b[1]))) income[x[1]] = +x[2]; } }
const service = {}; { const b = block(/var SERVICE = \{/, '};'); const r = /^\s{8}(\w+): \{ body/gm; let x; while ((x = r.exec(b))) service[x[1]] = 1; }
const lod = {}; { const i = idx.indexOf("mansion: ['#f3ead8'"); const b = idx.slice(i - 1200, i + 600); const r = /(\w+): \['#[0-9a-f]{6}', '#[0-9a-f]{6}'\]/gi; let x; while ((x = r.exec(b))) lod[x[1]] = 1; }

// SVG
function slot(c, d) { if (typeof c !== 'string' || c[0] !== '@') return c; const sl = d.slots && d.slots[c.slice(1)]; return (Array.isArray(sl) ? sl[0] : sl) || '#cccccc'; }
function svgOf(d, px) {
  const W = d.w, H = d.h, o = [];
  (d.shapes || []).forEach(s => {
    const f = s.fill ? slot(s.fill, d) : 'none', st = s.stroke ? slot(s.stroke, d) : 'none', sw = s.sw || 0, a = s.a === undefined ? 1 : s.a, at = `fill="${f}" stroke="${st}" stroke-width="${sw}" opacity="${a}" stroke-linejoin="round" stroke-linecap="round"`;
    if (s.t === 'rect') o.push(`<rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="${s.r || 0}" ${at}/>`);
    else if (s.t === 'ellipse') o.push(`<ellipse cx="${s.x + s.w / 2}" cy="${s.y + s.h / 2}" rx="${Math.abs(s.w) / 2}" ry="${Math.abs(s.h) / 2}" ${at}/>`);
    else if (s.t === 'poly') o.push(`<polygon points="${s.pts.map(p => p.join(',')).join(' ')}" ${at}/>`);
    else if (s.t === 'line') o.push(`<polyline points="${s.pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="${st}" stroke-width="${sw}" opacity="${a}" stroke-linecap="round" stroke-linejoin="round"/>`);
    else if (s.t === 'text') o.push(`<text x="${s.x}" y="${s.y}" font-size="${s.size || 0.2}" text-anchor="middle" dominant-baseline="middle" fill="${f}">${esc(s.text || '')}</text>`);
  });
  const pad = 0.1;
  return `<svg viewBox="${-pad} ${-0.5} ${W + pad * 2} ${H + 0.5 + pad}" width="${Math.round((W + 0.2) * px)}" height="${Math.round((H + 0.6) * px)}" style="background:#9bd88b;border-radius:8px">${o.join('')}</svg>`;
}

// 一覧（デザインの しゅるい から くるまは のぞく）
const kinds = [...new Set([...palOrder, ...Object.keys(D).filter(k => !/^car/.test(k)), ...Object.keys(bsize), ...Object.keys(income)])];
const rows = [], warn = [];
kinds.forEach(k => {
  const ds2 = D[k] || [], bs = bsize[k] || [1, 1], sizes = ds2.map(d => d.w + '×' + d.h);
  const w = [];
  if (!pal[k]) w.push('パレットに ない（たてられない）');
  if (!costs[k]) w.push('ねだん（COSTS）が ない');
  if (!bsize[k] && !['house', 'pan', 'konbini', 'hanaya', 'honya', 'cake', 'ramen', 'busstop', 'post'].includes(k)) w.push('おおきさ（BSIZE）が ない（1×1）');
  if (!ds2.length) w.push('デザインが ない（えもじ・むかしの え）');
  const okSize = ds2.filter(d => (d.w === bs[0] && d.h === bs[1]) || (d.w === bs[1] && d.h === bs[0]));
  if (ds2.length && okSize.length !== ds2.length) w.push('おおきさが あわない デザインが ある');
  if (ds2.length && bs[0] !== bs[1]) { const hv = new Set(ds2.map(d => d.w + 'x' + d.h)); if (hv.size < 2) w.push('よこ／たて の どちらかしか ない');}
  if (ds2.length === 1) w.push('デザインが 1つだけ');
  if (w.length) warn.push([k, w]);
  rows.push({ k, p: pal[k], cost: costs[k], bs, inc: income[k], svc: service[k], ds: ds2, w });
});

let html = `<!doctype html><meta charset="utf-8"><title>たてもの とうろく かくにん</title><style>
body{font:14px/1.5 sans-serif;margin:0;background:#1d2a38;color:#e8eef5}h1{margin:0;padding:12px 16px;background:#0f1923;font-size:18px;position:sticky;top:0;z-index:5}
.sum{padding:8px 16px;background:#16222e}.ok{color:#7fe08a}.ng{color:#ffb454}.card{margin:10px 14px;padding:10px 12px;background:#26384a;border-radius:10px}
.card h2{margin:0 0 4px;font-size:16px}.meta{color:#aebdcc;font-size:13px}.vs{display:flex;flex-wrap:wrap;gap:10px;margin-top:8px}.v{background:#1d2a38;padding:6px;border-radius:8px;text-align:center;font-size:12px}
.w{color:#ffb454;font-size:13px;margin-top:4px}.tag{display:inline-block;border-radius:6px;padding:0 6px;font-size:12px;background:#35506a;margin-right:4px}.bad{background:#7a3b2e}
table{border-collapse:collapse;margin:8px 16px}td,th{border:1px solid #3a4f63;padding:3px 8px;font-size:13px}th{background:#16222e}</style>
<h1>🏠 たてもの とうろく かくにん <small style="font-weight:400;color:#aebdcc">（node docs/review.js で つくりなおし）</small></h1>
<div class="sum">しゅるい ${rows.length}／パレット ${palOrder.length}／デザイン ごうけい ${rows.reduce((a, r) => a + r.ds.length, 0)}／ようちゅうい ${warn.length}</div>
<table><tr><th>しゅるい</th><th>パレット</th><th>ねだん</th><th>おおきさ</th><th>しゅうにゅう</th><th>デザイン</th><th>ちゅうい</th></tr>`;
rows.forEach(r => {
  html += `<tr><td>${esc(r.k)}</td><td>${r.p ? esc(r.p.emoji + ' ' + r.p.name) + ' <small>(' + (PAGES[r.p.page] || 'どうぐ') + ')</small>' : '<span class="ng">なし</span>'}</td><td>${r.cost ? esc(r.cost) : '<span class="ng">なし</span>'}</td><td>${r.bs.join('×')}</td><td>${r.inc ? '💰+' + r.inc : r.svc ? '🚒しゅつどう' : '-'}</td><td>${r.ds.length || '<span class="ng">0</span>'}</td><td>${r.w.length ? '<span class="ng">' + r.w.length + '</span>' : '<span class="ok">OK</span>'}</td></tr>`;
});
html += '</table>';
rows.forEach(r => {
  html += `<div class="card"><h2>${esc(r.p ? r.p.emoji + ' ' + r.p.name : r.k)} <small class="meta">${esc(r.k)} ／ ${r.bs.join('×')}${r.cost ? ' ／ ' + esc(r.cost) : ''}${r.inc ? ' ／ 💰+' + r.inc : ''}</small></h2>`;
  r.w.forEach(x => html += `<div class="w">⚠️ ${esc(x)}</div>`);
  html += '<div class="vs">';
  r.ds.forEach(d => {
    const an = (d.shapes || []).filter(s => s.an).length, lit = (d.shapes || []).filter(s => s.lit).length;
    html += `<div class="v">${svgOf(d, 44)}<br>${esc(d.name)}<br>${d.w}×${d.h}・かたち${d.shapes.length}${lit ? '・ひかる' + lit : ''}${an ? '・うごき' + an : ''}${d.on === false ? '・<span class="ng">OFF</span>' : ''}</div>`;
  });
  if (!r.ds.length) html += '<div class="meta">（デザインなし）</div>';
  html += '</div></div>';
});
fs.writeFileSync('docs/review.html', html);
console.log('docs/review.html', rows.length, 'しゅるい／ちゅうい', warn.length);
warn.forEach(w => console.log(' -', w[0], w[1].join(' / ')));
