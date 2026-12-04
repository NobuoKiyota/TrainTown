// js/sound.js の SFX（かりの 合成音の レシピ）から SE/wav/なまえ.wav を つくる。node docs/render_sfx.js
// すでに ある wav は うわがき しない（さしかえた 音を まもる）。ぜんぶ つくりなおす ときは --force、1つだけは なまえを つける。
// ゲームは wav を 0.2 の 音量で ならす ので、ここでは 合成音の 5ばいの 大きさで かく（おなじ 大きさに きこえる）。
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'sound.js'), 'utf8');
const m = src.match(/\/\*SFX-BEGIN\*\/([\s\S]*?)\/\*SFX-END\*\//);
const SFX = JSON.parse(m[1]);
const RATE = 22050, GAIN = 5, OUT = path.join(__dirname, '..', 'SE', 'wav');
const args = process.argv.slice(2), force = args.includes('--force'), only = args.filter(a => !a.startsWith('--'));
fs.mkdirSync(OUT, { recursive: true });

function render(recipe) {
  let len = 0; recipe.forEach(s => { len = Math.max(len, (s[4] || 0) + s[1] + 0.06); });
  const n = Math.ceil(len * RATE), buf = new Float32Array(n);
  recipe.forEach(s => {
    const [f0, dur, type, vol, delay = 0, slide = 0] = s;
    const i0 = Math.round(delay * RATE), iN = Math.round((dur + 0.05) * RATE);
    let ph = 0;
    for (let i = 0; i < iN && i0 + i < n; i++) {
      const tt = i / RATE;
      const f = slide ? f0 * Math.pow(slide / f0, Math.min(1, tt / dur)) : f0;
      ph += f / RATE;
      // 音量: 0.0001 → vol を 15ms、そこから dur で 0.0001 へ（tone() と おなじ）
      let g;
      if (tt < 0.015) g = 0.0001 * Math.pow(vol / 0.0001, tt / 0.015);
      else if (tt < dur) g = vol * Math.pow(0.0001 / vol, (tt - 0.015) / (dur - 0.015));
      else g = 0;
      const nyq = RATE / 2 / f;
      let y = 0;
      if (type === 'sine') y = Math.sin(2 * Math.PI * ph);
      else if (type === 'square') { for (let k = 1; k < nyq; k += 2) y += Math.sin(2 * Math.PI * ph * k) / k; y *= 4 / Math.PI; }
      else if (type === 'triangle') { let sg = 1; for (let k = 1; k < nyq; k += 2) { y += sg * Math.sin(2 * Math.PI * ph * k) / (k * k); sg = -sg; } y *= 8 / (Math.PI * Math.PI); }
      else { for (let k = 1; k < nyq; k++) y += Math.sin(2 * Math.PI * ph * k) / k * (k % 2 ? 1 : -1); y *= 2 / Math.PI; }
      buf[i0 + i] += y * g * GAIN;
    }
  });
  return buf;
}
function wav(buf) {
  const b = Buffer.alloc(44 + buf.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + buf.length * 2, 4); b.write('WAVE', 8); b.write('fmt ', 12);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(RATE, 24); b.writeUInt32LE(RATE * 2, 28);
  b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(buf.length * 2, 40);
  for (let i = 0; i < buf.length; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, buf[i])) * 32767), 44 + i * 2);
  return b;
}
let made = 0, kept = 0;
Object.keys(SFX).forEach(name => {
  if (only.length && !only.includes(name)) return;
  const f = path.join(OUT, name + '.wav');
  if (fs.existsSync(f) && !force && !only.length) { kept++; return; }
  const buf = render(SFX[name]);
  let pk = 0; buf.forEach(v => { pk = Math.max(pk, Math.abs(v)); });
  if (pk > 0.99) console.log('ちゅうい: おおきすぎ', name, pk.toFixed(2));
  fs.writeFileSync(f, wav(buf)); made++;
});
console.log('つくった', made, 'そのまま', kept);
