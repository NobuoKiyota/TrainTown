// たてものの とうろく かくにん（レビュー用）。node docs/review.js → docs/review.html（ひとつで ひらける）
// index.html の ひょう（パレット・ねだん・おおきさ・しゅうにゅう・LODいろ）と designs.js を くらべて、ぬけを しるしで しめす。
const fs = require('fs');
const idx = fs.readFileSync('index.html', 'utf8') + fs.readdirSync('js').filter(f => f.endsWith('.js')).map(f => fs.readFileSync('js/' + f, 'utf8')).join('\n');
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
let patSeq = 0;
function svgPat(p, d, defs) {
  const id = 'p' + (++patSeq);
  const s = p.s || 0.1;
  const c = slot(p.c || '#000000', d);
  const lw = Math.max(0.002, s * 0.09);
  let body = '';
  if (p.k === 'hline' || p.k === 'board') {
    body = `<line x1="0" y1="${s/2}" x2="${s}" y2="${s/2}" stroke="${c}" stroke-width="${lw}" opacity="0.45"/>`;
  } else if (p.k === 'stripe') {
    body = `<line x1="${s/2}" y1="0" x2="${s/2}" y2="${s}" stroke="${c}" stroke-width="${lw}" opacity="0.45"/>`;
  } else if (p.k === 'tile' || p.k === 'stone') {
    body = `<rect x="0" y="0" width="${s}" height="${s}" fill="none" stroke="${c}" stroke-width="${lw}" opacity="0.4"/>`;
  } else if (p.k === 'brick') {
    body = `<line x1="0" y1="${s/2}" x2="${s}" y2="${s/2}" stroke="${c}" stroke-width="${lw}" opacity="0.4"/><line x1="0" y1="${s}" x2="${s}" y2="${s}" stroke="${c}" stroke-width="${lw}" opacity="0.4"/><line x1="${s/2}" y1="0" x2="${s/2}" y2="${s/2}" stroke="${c}" stroke-width="${lw}" opacity="0.4"/><line x1="${s}" y1="${s/2}" x2="${s}" y2="${s}" stroke="${c}" stroke-width="${lw}" opacity="0.4"/>`;
  } else if (p.k === 'scale') {
    body = `<path d="M0,${s} Q${s/2},0 ${s},${s}" fill="none" stroke="${c}" stroke-width="${lw}" opacity="0.45"/>`;
  } else if (p.k === 'dot') {
    body = `<circle cx="${s/2}" cy="${s/2}" r="${s*0.18}" fill="${c}" opacity="0.35"/>`;
  } else {
    body = `<rect x="0" y="0" width="${s/2}" height="${s/2}" fill="${c}" opacity="0.22"/><rect x="${s/2}" y="${s/2}" width="${s/2}" height="${s/2}" fill="${c}" opacity="0.22"/>`;
  }
  defs.push(`<pattern id="${id}" width="${s}" height="${s}" patternUnits="userSpaceOnUse">${body}</pattern>`);
  return id;
}
function slot(c, d) { if (typeof c !== 'string' || c[0] !== '@') return c; const sl = d.slots && d.slots[c.slice(1)]; return (Array.isArray(sl) ? sl[0] : sl) || '#cccccc'; }
function svgOf(d, px) {
  const W = d.w, H = d.h, o = [], defs = [];
  (d.shapes || []).forEach(s => {
    const f = s.fill ? slot(s.fill, d) : 'none', st = s.stroke ? slot(s.stroke, d) : 'none', sw = s.sw || 0, a = s.a === undefined ? 1 : s.a, at = `fill="${f}" stroke="${st}" stroke-width="${sw}" opacity="${a}" stroke-linejoin="round" stroke-linecap="round"`;
    const patAt = s.pat ? `fill="url(#${svgPat(s.pat, d, defs)})" stroke="none" opacity="1"` : '';
    if (s.t === 'rect') { o.push(`<rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="${s.r || 0}" ${at}/>`); if (patAt) o.push(`<rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="${s.r || 0}" ${patAt}/>`); }
    else if (s.t === 'ellipse') { o.push(`<ellipse cx="${s.x + s.w / 2}" cy="${s.y + s.h / 2}" rx="${Math.abs(s.w) / 2}" ry="${Math.abs(s.h) / 2}" ${at}/>`); if (patAt) o.push(`<ellipse cx="${s.x + s.w / 2}" cy="${s.y + s.h / 2}" rx="${Math.abs(s.w) / 2}" ry="${Math.abs(s.h) / 2}" ${patAt}/>`); }
    else if (s.t === 'poly') { o.push(`<polygon points="${s.pts.map(p => p.join(',')).join(' ')}" ${at}/>`); if (patAt) o.push(`<polygon points="${s.pts.map(p => p.join(',')).join(' ')}" ${patAt}/>`); }
    else if (s.t === 'line') o.push(`<polyline points="${s.pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="${st}" stroke-width="${sw}" opacity="${a}" stroke-linecap="round" stroke-linejoin="round"/>`);
    else if (s.t === 'text') o.push(`<text x="${s.x}" y="${s.y}" font-size="${s.size || 0.2}" text-anchor="middle" dominant-baseline="middle" fill="${f}">${esc(s.text || '')}</text>`);
  });
  const pad = 0.1;
  const defsTag = defs.length ? `<defs>${defs.join('')}</defs>` : '';
  return `<svg viewBox="${-pad} ${-0.5} ${W + pad * 2} ${H + 0.5 + pad}" width="${Math.round((W + 0.2) * px)}" height="${Math.round((H + 0.6) * px)}" style="background:#9bd88b;border-radius:8px">${defsTag}${o.join('')}</svg>`;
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
body{font:14px/1.5 sans-serif;margin:0;background:#1d2a38;color:#e8eef5}
h1{margin:0;padding:12px 16px;background:#0f1923;font-size:18px;position:sticky;top:0;z-index:5;display:flex;flex-wrap:wrap;align-items:center;gap:10px}
.hctl{margin-left:auto;display:flex;gap:6px;align-items:center;font-size:13px;font-weight:400}
.hctl button{background:#26384a;color:#e8eef5;border:1px solid #4a627a;border-radius:6px;padding:3px 10px;cursor:pointer}
.hctl button.on{background:#4361ee;border-color:#4361ee;color:#fff}
.sum{padding:8px 16px;background:#16222e}.ok{color:#7fe08a}.ng{color:#ffb454}.card{margin:10px 14px;padding:10px 12px;background:#26384a;border-radius:10px}
.card h2{margin:0 0 4px;font-size:16px}.meta{color:#aebdcc;font-size:13px}.vs{display:flex;flex-wrap:wrap;gap:10px;margin-top:8px}
.v{background:#1d2a38;padding:6px;border-radius:8px;text-align:center;font-size:12px;cursor:pointer;border:2px solid transparent;transition:transform 0.1s,border-color 0.1s}
.v:hover{border-color:#4cc9f0;transform:translateY(-2px)}
body.sz-m .v svg{transform:scale(1.35);margin:14px 16px}
body.sz-l .v svg{transform:scale(1.85);margin:32px 38px}
.w{color:#ffb454;font-size:13px;margin-top:4px}.tag{display:inline-block;border-radius:6px;padding:0 6px;font-size:12px;background:#35506a;margin-right:4px}.bad{background:#7a3b2e}
table{border-collapse:collapse;margin:8px 16px}td,th{border:1px solid #3a4f63;padding:3px 8px;font-size:13px}th{background:#16222e}
#zModal{position:fixed;inset:0;background:rgba(10,16,24,0.86);z-index:20;display:flex;align-items:center;justify-content:center;padding:16px}
#zModal[hidden]{display:none}
.zbox{background:#1b2836;border:1px solid #4a627a;border-radius:14px;padding:16px;max-width:94vw;max-height:92vh;display:flex;flex-direction:column;gap:10px;min-width:340px}
.zhead{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.zhead b{font-size:17px}
.zhead .zmeta{color:#aebdcc;font-size:13px}
.zstage{background:#9bd88b;border-radius:12px;overflow:auto;display:flex;align-items:center;justify-content:center;padding:24px;min-width:320px;min-height:280px;max-height:66vh;transition:background 0.2s}
.zstage.night{background:#1c2b45}
.zstage svg{width:auto;height:auto;max-width:none;transform-origin:center center;transition:transform 0.12s}
.zfoot{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.zfoot button{background:#26384a;color:#e8eef5;border:1px solid #4a627a;border-radius:8px;padding:6px 12px;cursor:pointer;font-size:13px}
.zfoot button:hover{border-color:#4cc9f0}
.zfoot button.on{background:#4361ee;border-color:#4361ee;color:#fff}
</style>
<h1>🏠 たてもの とうろく かくにん <small style="font-weight:400;color:#aebdcc">（クリックで拡大 / node docs/review.js で つくりなおし）</small>
  <span class="hctl">一覧サイズ:
    <button id="szS" class="on" onclick="setListSz('s')">小</button>
    <button id="szM" onclick="setListSz('m')">中</button>
    <button id="szL" onclick="setListSz('l')">大</button>
  </span>
</h1>
<div class="sum">しゅるい ${rows.length}／パレット ${palOrder.length}／デザイン ごうけい ${rows.reduce((a, r) => a + r.ds.length, 0)}／ようちゅうい ${warn.length}</div>
<table><tr><th>しゅるい</th><th>パレット</th><th>ねだん</th><th>おおきさ</th><th>しゅうにゅう</th><th>デザイン</th><th>ちゅうい</th></tr>`;
rows.forEach(r => {
  html += `<tr><td>${esc(r.k)}</td><td>${r.p ? esc(r.p.emoji + ' ' + r.p.name) + ' <small>(' + (PAGES[r.p.page] || 'どうぐ') + ')</small>' : '<span class="ng">なし</span>'}</td><td>${r.cost ? esc(r.cost) : '<span class="ng">なし</span>'}</td><td>${r.bs.join('×')}</td><td>${r.inc ? '💰+' + r.inc : r.svc ? '🚒しゅつどう' : '-'}</td><td>${r.ds.length || '<span class="ng">0</span>'}</td><td>${r.w.length ? '<span class="ng">' + r.w.length + '</span>' : '<span class="ok">OK</span>'}</td></tr>`;
});
html += '</table>';
let cardIdx = 0;
rows.forEach(r => {
  html += `<div class="card"><h2>${esc(r.p ? r.p.emoji + ' ' + r.p.name : r.k)} <small class="meta">${esc(r.k)} ／ ${r.bs.join('×')}${r.cost ? ' ／ ' + esc(r.cost) : ''}${r.inc ? ' ／ 💰+' + r.inc : ''}</small></h2>`;
  r.w.forEach(x => html += `<div class="w">⚠️ ${esc(x)}</div>`);
  html += '<div class="vs">';
  r.ds.forEach(d => {
    const an = (d.shapes || []).filter(s => s.an).length, lit = (d.shapes || []).filter(s => s.lit).length;
    const title = (r.p ? r.p.emoji + ' ' + r.p.name : r.k) + ' / ' + d.name;
    const info = d.w + '×' + d.h + '・かたち' + d.shapes.length + (lit ? '・ひかる' + lit : '') + (an ? '・うごき' + an : '');
    html += `<div class="v" data-idx="${cardIdx++}" data-title="${esc(title)}" data-info="${esc(info)}">${svgOf(d, 44)}<br>${esc(d.name)}<br>${d.w}×${d.h}・かたち${d.shapes.length}${lit ? '・ひかる' + lit : ''}${an ? '・うごき' + an : ''}${d.on === false ? '・<span class="ng">OFF</span>' : ''}</div>`;
  });
  if (!r.ds.length) html += '<div class="meta">（デザインなし）</div>';
  html += '</div></div>';
});
html += `
<div id="zModal" hidden>
  <div class="zbox">
    <div class="zhead"><b id="zTitle"></b><span class="zmeta" id="zInfo"></span><span style="flex:1"></span><button onclick="closeZoom()" style="background:#35506a;color:#fff;border:none;border-radius:8px;padding:5px 12px;cursor:pointer">✕ とじる (Esc)</button></div>
    <div class="zstage" id="zStage"></div>
    <div class="zfoot">
      <button onclick="stepZoom(-1)">◀ まえ (←)</button>
      <button onclick="stepZoom(1)">つぎ ▶ (→)</button>
      <span style="margin-left:8px;font-size:13px;color:#aebdcc">ばいりつ:</span>
      <button class="zmag" data-z="2" onclick="setZMag(2)">2x</button>
      <button class="zmag on" data-z="3.5" onclick="setZMag(3.5)">3.5x</button>
      <button class="zmag" data-z="5" onclick="setZMag(5)">5x</button>
      <button class="zmag" data-z="7" onclick="setZMag(7)">7x</button>
      <button id="zNightBtn" onclick="toggleZNight()" style="margin-left:auto">🌙 よるプレビュー</button>
    </div>
  </div>
</div>
<script>
const cards = Array.from(document.querySelectorAll('.v[data-idx]'));
let curIdx = -1, zMag = 3.5, zNight = false;
function setListSz(s) {
  document.body.classList.remove('sz-m','sz-l');
  if (s !== 's') document.body.classList.add('sz-' + s);
  ['szS','szM','szL'].forEach(id => document.getElementById(id).classList.remove('on'));
  document.getElementById('sz' + s.toUpperCase()).classList.add('on');
}
function openZoom(idx) {
  curIdx = idx;
  const el = cards[idx]; if (!el) return;
  document.getElementById('zTitle').textContent = el.dataset.title;
  document.getElementById('zInfo').textContent = el.dataset.info;
  const st = document.getElementById('zStage');
  st.innerHTML = '';
  const svg = el.querySelector('svg').cloneNode(true);
  const w = parseFloat(svg.getAttribute('width') || 80);
  const h = parseFloat(svg.getAttribute('height') || 80);
  svg.setAttribute('width', Math.round(w * zMag));
  svg.setAttribute('height', Math.round(h * zMag));
  st.appendChild(svg);
  document.getElementById('zModal').hidden = false;
}
function closeZoom() { document.getElementById('zModal').hidden = true; }
function stepZoom(d) {
  if (!cards.length) return;
  openZoom((curIdx + d + cards.length) % cards.length);
}
function setZMag(z) {
  zMag = z;
  document.querySelectorAll('.zmag').forEach(b => b.classList.toggle('on', +b.dataset.z === z));
  if (curIdx >= 0) openZoom(curIdx);
}
function toggleZNight() {
  zNight = !zNight;
  document.getElementById('zStage').classList.toggle('night', zNight);
  document.getElementById('zNightBtn').classList.toggle('on', zNight);
}
cards.forEach((c, i) => c.addEventListener('click', () => openZoom(i)));
document.getElementById('zModal').addEventListener('click', e => { if (e.target.id === 'zModal') closeZoom(); });
document.getElementById('zStage').addEventListener('wheel', e => {
  if (!e.ctrlKey && Math.abs(e.deltaY) > 0) {
    e.preventDefault();
    const mags = [2, 3.5, 5, 7];
    let i = mags.indexOf(zMag); if (i < 0) i = 1;
    setZMag(mags[Math.max(0, Math.min(mags.length - 1, i + (e.deltaY < 0 ? 1 : -1)))]);
  }
}, { passive: false });
document.addEventListener('keydown', e => {
  if (document.getElementById('zModal').hidden) return;
  if (e.key === 'Escape') closeZoom();
  else if (e.key === 'ArrowLeft') stepZoom(-1);
  else if (e.key === 'ArrowRight') stepZoom(1);
});
</script>
`;
fs.writeFileSync('docs/review.html', html);
console.log('docs/review.html', rows.length, 'しゅるい／ちゅうい', warn.length);
warn.forEach(w => console.log(' -', w[0], w[1].join(' / ')));
