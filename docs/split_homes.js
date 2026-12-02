// 「いえ」ページを 9こに：デザインを わけて あたらしい しゅるいに うつす。node docs/split_homes.js（1かい だけ。もういちど じっこうしても なにも かわらない）
//   house(24) -> house 0-11 / cottage 12-23     house_big(16) -> house_big 0-7 / manor 8-15
//   mansion(16) -> mansion 0-7 / apartment 8-15  building_big(8) -> 2x3 の 3,4,5 と 3x2 の 7 を towerm へ
const fs = require('fs');
const raw = fs.readFileSync('designs.js', 'utf8'), a = raw.indexOf('{'), b = raw.lastIndexOf('}');
const crlf = raw.includes('\r\n'), D = JSON.parse(raw.slice(a, b + 1)), B = D.buildings;
if (B.cottage) { console.log('すでに わけて あります'); process.exit(0); }
B.cottage = B.house.splice(12);
B.manor = B.house_big.splice(8);
B.apartment = B.mansion.splice(8);
const keepBB = [0, 1, 2, 6], moveBB = [3, 4, 5, 7];
B.towerm = moveBB.map(i => B.building_big[i]);
B.building_big = keepBB.map(i => B.building_big[i]);
B.cottage.forEach((d, i) => d.name = 'おうち' + (i + 1)); B.manor.forEach((d, i) => d.name = 'おやしき' + (i + 1));
B.apartment.forEach((d, i) => d.name = 'アパート' + (i + 1)); B.towerm.forEach((d, i) => d.name = 'タワーマンション' + (i + 1) + (d.w > d.h ? '（よこ）' : ''));
let s = JSON.stringify(D, null, 1); if (crlf) s = s.replace(/\n/g, '\r\n');
fs.writeFileSync('designs.js', raw.slice(0, a) + s + raw.slice(b + 1));
console.log(['house', 'cottage', 'house_big', 'manor', 'mansion', 'apartment', 'building', 'building_big', 'towerm'].map(k => k + ':' + B[k].length).join(' '));
