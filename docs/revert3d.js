// 「（りったい）」を けして、ふるい デザインを もどし、かげ（shade:1）だけ つける。node docs/revert3d.js
const fs = require('fs');
const rd = f => { const r = fs.readFileSync(f, 'utf8'); return [r, r.indexOf('{'), r.lastIndexOf('}'), JSON.parse(r.slice(r.indexOf('{'), r.lastIndexOf('}') + 1))]; };
const [raw, a, b, D] = rd('designs.js'), O = rd(process.argv[2])[3], crlf = raw.includes('\r\n');
const shops = ['pan', 'konbini', 'hanaya', 'honya', 'cake', 'ramen'];
const kinds = ['house', 'house_big', 'building', 'building_big', 'mansion', 'hospital', 'police', 'fire', 'school', 'super', 'post', 'busstop', 'restaurant'];
shops.forEach(k => { D.buildings[k] = O.buildings[k]; });
kinds.forEach(k => { D.buildings[k] = D.buildings[k].filter(d => !/（りったい）$/.test(d.name)); const old = {}; (O.buildings[k] || []).forEach(d => old[d.name + d.w + 'x' + d.h] = d); D.buildings[k].forEach(d => { const o = old[d.name + d.w + 'x' + d.h]; d.on = o ? o.on : true; }); });
[...kinds, ...shops].forEach(k => D.buildings[k].forEach(d => { if (d.on !== false) d.shade = 1; }));
let s = JSON.stringify(D, null, 1); if (crlf) s = s.replace(/\n/g, '\r\n');
fs.writeFileSync('designs.js', raw.slice(0, a) + s + raw.slice(b + 1));
[...kinds, ...shops].forEach(k => console.log(k, D.buildings[k].filter(d => d.on !== false).length + '/' + D.buildings[k].length));
