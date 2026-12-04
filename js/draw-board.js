      'use strict';
      // マップと たてものの え・デザイン・キャッシュ（もとは index.html の 1つの スクリプト。じゅんばんに よむ）
      /* ---------- ボード描画 ---------- */
      var board = document.getElementById('board');
      var bctx = board.getContext('2d');
      var viewW = 960, viewH = 640;
      function fitBoard() {
        var w = board.clientWidth || 960;
        var h = board.clientHeight || 640;
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        viewW = w; viewH = h;
        board.width = Math.round(viewW * dpr);
        board.height = Math.round(viewH * dpr);
        bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      function hash2(x, y) { var h = (x * 73856093) ^ (y * 19349663); h = (h ^ (h >> 13)) * 1274126177; return ((h ^ (h >> 16)) >>> 0) / 4294967295; }
      function roundRectPath(g, x, y, w, h, r) {
        g.beginPath();
        g.moveTo(x + r, y);
        g.arcTo(x + w, y, x + w, y + h, r);
        g.arcTo(x + w, y + h, x, y + h, r);
        g.arcTo(x, y + h, x, y, r);
        g.arcTo(x, y, x + w, y, r);
        g.closePath();
      }
      function drawTree(g, cx, cy, s, kind) {
        if (LOD) {
          g.fillStyle = snowMix(kind === 'sakura' ? '#ffb3c9' : kind === 'pine' ? '#2e8b57' : '#46a853');
          g.beginPath(); g.arc(cx, cy, s * 0.34, 0, 7); g.fill();
          return;
        }
        var snowCap = clamp((snowCover - 0.2) / 0.5, 0, 1);
        // かげ・みき・はっぱ（くらい→あかるいの 3だんかい）で ふっくら みせる
        g.fillStyle = 'rgba(25, 60, 30, 0.22)';
        g.beginPath(); g.ellipse(cx + s * 0.07, cy + s * 0.44, s * 0.32, s * 0.1, 0, 0, 7); g.fill();
        g.fillStyle = '#7a4e2d';
        roundRectPath(g, cx - s * 0.06, cy + s * 0.12, s * 0.12, s * 0.34, s * 0.03); g.fill();
        if (kind === 'pine') {
          for (var i = 0; i < 3; i++) {
            var w = s * (0.66 - i * 0.16), yy = cy + s * 0.24 - i * s * 0.22, hh = s * 0.36;
            g.fillStyle = '#2e8b57';
            g.beginPath(); g.moveTo(cx - w / 2, yy); g.lineTo(cx + w / 2, yy); g.lineTo(cx, yy - hh); g.closePath(); g.fill();
            g.fillStyle = '#226b43';
            g.beginPath(); g.moveTo(cx, yy); g.lineTo(cx + w / 2, yy); g.lineTo(cx, yy - hh); g.closePath(); g.fill();
            g.fillStyle = 'rgba(255,255,255,0.14)';
            g.beginPath(); g.moveTo(cx - w * 0.3, yy - hh * 0.2); g.lineTo(cx - w * 0.05, yy - hh * 0.2); g.lineTo(cx, yy - hh); g.closePath(); g.fill();
            if (snowCap > 0) {
              g.fillStyle = 'rgba(250,252,255,' + (0.95 * snowCap).toFixed(2) + ')';
              g.beginPath(); g.moveTo(cx - w * 0.22, yy - hh * 0.42); g.lineTo(cx, yy - hh); g.lineTo(cx + w * 0.22, yy - hh * 0.42); g.quadraticCurveTo(cx, yy - hh * 0.32, cx - w * 0.22, yy - hh * 0.42); g.fill();
            }
          }
          return;
        }
        var sak = kind === 'sakura';
        var dark = sak ? '#e58aa8' : '#2f8a3e', mid = sak ? '#ffb3c9' : '#46a853', light = sak ? '#ffd9e5' : '#74c96f';
        g.fillStyle = dark;
        g.beginPath();
        g.arc(cx, cy - s * 0.04, s * 0.35, 0, 7); g.moveTo(cx - s * 0.02, cy + s * 0.08);
        g.arc(cx - s * 0.19, cy + s * 0.08, s * 0.21, 0, 7); g.moveTo(cx + s * 0.4, cy + s * 0.08);
        g.arc(cx + s * 0.19, cy + s * 0.08, s * 0.21, 0, 7);
        g.fill();
        g.fillStyle = mid;
        g.beginPath();
        g.arc(cx - s * 0.05, cy - s * 0.08, s * 0.28, 0, 7); g.moveTo(cx - s * 0.05, cy + s * 0.04);
        g.arc(cx - s * 0.2, cy + s * 0.04, s * 0.16, 0, 7);
        g.fill();
        g.fillStyle = light;
        g.beginPath(); g.arc(cx - s * 0.12, cy - s * 0.17, s * 0.12, 0, 7); g.fill();
        if (snowCap > 0) {
          g.fillStyle = 'rgba(250,252,255,' + (0.95 * snowCap).toFixed(2) + ')';
          g.beginPath(); g.ellipse(cx - s * 0.04, cy - s * 0.27, s * 0.27, s * 0.12, 0, Math.PI, 0); g.quadraticCurveTo(cx, cy - s * 0.2, cx - s * 0.31, cy - s * 0.27); g.fill();
          g.beginPath(); g.ellipse(cx - s * 0.22, cy - s * 0.02, s * 0.13, s * 0.06, 0, Math.PI, 0); g.fill();
          g.beginPath(); g.ellipse(cx + s * 0.2, cy, s * 0.13, s * 0.06, 0, Math.PI, 0); g.fill();
        }
        if (sak) {
          g.fillStyle = '#ffffff';
          [[0.14, -0.2], [-0.22, 0.06], [0.2, 0.1], [0.02, 0.0]].forEach(function (p) { g.beginPath(); g.arc(cx + s * p[0], cy + s * p[1], s * 0.035, 0, 7); g.fill(); });
        }
      }
      function drawRock(g, cx, cy, s, big) {
        var w = s * (big ? 0.88 : 0.66), h = s * (big ? 0.62 : 0.48);
        // いわば： つちいろの じめんと こいし（ショベルカーで 🪨が とれる ところ）
        g.fillStyle = 'rgba(176, 140, 96, 0.55)';
        g.beginPath(); g.ellipse(cx, cy + h * 0.42, w * 0.68, h * 0.34, 0, 0, 7); g.fill();
        g.fillStyle = '#a8b1b8';
        [[-0.55, 0.42, 0.07], [0.58, 0.36, 0.06], [0.42, 0.6, 0.05], [-0.3, 0.62, 0.045]].forEach(function (pb) {
          g.beginPath(); g.ellipse(cx + w * pb[0], cy + h * pb[1], s * pb[2], s * pb[2] * 0.7, 0, 0, 7); g.fill();
        });
        g.fillStyle = 'rgba(30, 50, 40, 0.22)';
        g.beginPath(); g.ellipse(cx + w * 0.06, cy + h * 0.5, w * 0.55, h * 0.18, 0, 0, 7); g.fill();
        g.fillStyle = '#8f9aa3';
        g.beginPath();
        g.moveTo(cx - w / 2, cy + h / 2); g.lineTo(cx - w * 0.36, cy - h * 0.1); g.lineTo(cx - w * 0.18, cy - h / 2);
        g.lineTo(cx + w * 0.22, cy - h * 0.4); g.lineTo(cx + w * 0.46, cy + h * 0.05); g.lineTo(cx + w / 2, cy + h / 2);
        g.closePath(); g.fill();
        g.strokeStyle = '#66717a'; g.lineWidth = Math.max(1, s * 0.03); g.stroke();
        g.fillStyle = '#c3ccd2';
        g.beginPath(); g.moveTo(cx - w * 0.36, cy - h * 0.1); g.lineTo(cx - w * 0.18, cy - h / 2); g.lineTo(cx + w * 0.22, cy - h * 0.4); g.lineTo(cx, cy); g.closePath(); g.fill();
        g.fillStyle = '#76818a';
        g.beginPath(); g.moveTo(cx + w * 0.22, cy - h * 0.4); g.lineTo(cx + w * 0.46, cy + h * 0.05); g.lineTo(cx + w / 2, cy + h / 2); g.lineTo(cx + w * 0.05, cy + h / 2); g.lineTo(cx, cy); g.closePath(); g.fill();
        if (big) {
          g.fillStyle = '#5da84e';
          g.beginPath(); g.ellipse(cx - w * 0.2, cy + h * 0.44, w * 0.12, h * 0.08, 0, 0, 7); g.fill();
        }
      }
      function drawScrap(g, cx, cy, s) {
        // 鉄くず： グレーの 金属の かたまり（ブルドーザーで こわすと 鉄が もらえる）
        g.save();
        g.translate(cx, cy);
        g.fillStyle = '#7d8590';
        g.save(); g.rotate(-0.35); roundRectPath(g, -s * 0.3, -s * 0.1, s * 0.52, s * 0.2, s * 0.04); g.fill(); g.restore();
        g.fillStyle = '#9aa5ad';
        g.save(); g.rotate(0.3); roundRectPath(g, -s * 0.22, -s * 0.02, s * 0.46, s * 0.18, s * 0.04); g.fill(); g.restore();
        g.fillStyle = '#5f6b73';
        g.beginPath(); g.arc(s * 0.16, -s * 0.16, s * 0.11, 0, 7); g.fill();
        g.fillStyle = '#ffd23f';
        g.beginPath(); g.arc(s * 0.16, -s * 0.16, s * 0.045, 0, 7); g.fill();
        g.restore();
      }
      function drawMine(g, sx, sy, ts) {
        // こうざん： 山の ふもとの トンネル入口＋キラキラ（鉄の ありか）。まわりは つちいろ、まえに トロッコ
        var cx = sx + ts / 2, by = sy + ts * 0.94, tw2 = performance.now() / 500;
        g.fillStyle = 'rgba(150, 105, 60, 0.5)';
        g.beginPath(); g.ellipse(cx, by - ts * 0.02, ts * 0.62, ts * 0.22, 0, 0, 7); g.fill();
        g.fillStyle = '#8d99ae';
        g.beginPath();
        g.moveTo(sx + ts * 0.04, by); g.lineTo(cx, sy + ts * 0.08); g.lineTo(sx + ts * 0.96, by);
        g.closePath(); g.fill();
        g.fillStyle = '#ffffff';
        g.beginPath();
        g.moveTo(cx - ts * 0.13, sy + ts * 0.3); g.lineTo(cx, sy + ts * 0.08); g.lineTo(cx + ts * 0.13, sy + ts * 0.3); g.lineTo(cx, sy + ts * 0.21);
        g.closePath(); g.fill();
        g.fillStyle = '#4a3728';
        g.beginPath();
        g.moveTo(cx - ts * 0.21, by); g.lineTo(cx - ts * 0.21, by - ts * 0.3);
        g.arc(cx, by - ts * 0.3, ts * 0.21, Math.PI, 0);
        g.lineTo(cx + ts * 0.21, by);
        g.closePath(); g.fill();
        g.fillStyle = '#241708';
        g.beginPath();
        g.moveTo(cx - ts * 0.13, by); g.lineTo(cx - ts * 0.13, by - ts * 0.26);
        g.arc(cx, by - ts * 0.26, ts * 0.13, Math.PI, 0);
        g.lineTo(cx + ts * 0.13, by);
        g.closePath(); g.fill();
        g.strokeStyle = '#8a5a33'; g.lineWidth = ts * 0.05; g.lineCap = 'round';
        g.beginPath();
        g.moveTo(cx - ts * 0.21, by); g.lineTo(cx - ts * 0.21, by - ts * 0.3);
        g.moveTo(cx + ts * 0.21, by); g.lineTo(cx + ts * 0.21, by - ts * 0.3);
        g.moveTo(cx - ts * 0.21, by - ts * 0.42); g.lineTo(cx + ts * 0.21, by - ts * 0.42);
        g.stroke();
        g.fillStyle = '#ffd23f';
        [[0.22, 0.34], [0.8, 0.46], [0.64, 0.18]].forEach(function (p, pi) {
          var px = sx + ts * p[0], py = sy + ts * p[1], r = ts * (0.06 + 0.04 * (0.5 + 0.5 * Math.sin(tw2 + pi * 2.1)));
          g.beginPath();
          g.moveTo(px, py - r); g.lineTo(px + r * 0.35, py - r * 0.35); g.lineTo(px + r, py); g.lineTo(px + r * 0.35, py + r * 0.35);
          g.lineTo(px, py + r); g.lineTo(px - r * 0.35, py + r * 0.35); g.lineTo(px - r, py); g.lineTo(px - r * 0.35, py - r * 0.35);
          g.closePath(); g.fill();
        });
        // トロッコ（てつの いしを つんでいる）
        var tx0 = cx + ts * 0.26, ty0 = by - ts * 0.12;
        g.fillStyle = '#5b6670'; roundRectPath(g, tx0 - ts * 0.13, ty0 - ts * 0.1, ts * 0.26, ts * 0.12, ts * 0.03); g.fill();
        g.fillStyle = '#3d4a56'; g.beginPath(); g.arc(tx0 - ts * 0.07, ty0 + ts * 0.03, ts * 0.035, 0, 7); g.arc(tx0 + ts * 0.07, ty0 + ts * 0.03, ts * 0.035, 0, 7); g.fill();
        g.fillStyle = '#4361ee'; g.beginPath(); g.arc(tx0 - ts * 0.05, ty0 - ts * 0.11, ts * 0.05, 0, 7); g.arc(tx0 + ts * 0.04, ty0 - ts * 0.12, ts * 0.045, 0, 7); g.fill();
        g.fillStyle = '#bfd0ff'; g.beginPath(); g.arc(tx0 - ts * 0.06, ty0 - ts * 0.13, ts * 0.015, 0, 7); g.fill();
      }
      /* ---------- たてもの（なんマスでも かける・ななめ上から みた 立体ふう） ---------- */
      var shadeCache = {};
      // いろを あかるく（amt>0）／くらく（amt<0）
      function shade(hex, amt) {
        var ck = hex + amt;
        if (shadeCache[ck]) return shadeCache[ck];
        var n = parseInt(hex.slice(1), 16), r = n >> 16, gg = (n >> 8) & 255, b = n & 255;
        if (amt < 0) { r *= 1 + amt; gg *= 1 + amt; b *= 1 + amt; }
        else { r += (255 - r) * amt; gg += (255 - gg) * amt; b += (255 - b) * amt; }
        return (shadeCache[ck] = 'rgb(' + Math.round(r) + ',' + Math.round(gg) + ',' + Math.round(b) + ')');
      }
      function pick(arr, seed) { return arr[Math.floor(seed * arr.length) % arr.length]; }
      // かげ（みぎしたに うすく）
      function dropShadow(g, x, y, w, h, r) {
        g.fillStyle = 'rgba(30, 50, 40, 0.20)';
        roundRectPath(g, x + w * 0.05, y + h * 0.10, w, h, r); g.fill();
      }
      // はこがたの たてもの： x,y,w,d は 上から みた わく。hgt は かべの たかさ。上の めんは わくの うしろ寄りに のる
      // もどり値： { wallY: かべの 上はし, topY: やねの 上はし }
      function drawBlock(g, x, y, w, d, hgt, wall, roof, ts) {
        var td = d * 0.55, wallY = y + d - hgt, topY = wallY - td;
        dropShadow(g, x, topY, w, d - topY + y, ts * 0.06);
        g.fillStyle = wall;
        g.fillRect(x, wallY, w, hgt);
        g.fillStyle = 'rgba(0,0,0,0.06)';
        g.fillRect(x, y + d - hgt * 0.12, w, hgt * 0.12);
        g.fillStyle = roof;
        roundRectPath(g, x, topY, w, td, ts * 0.05); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.22)';
        g.fillRect(x + ts * 0.04, topY + ts * 0.03, w - ts * 0.08, Math.max(1, td * 0.12));
        g.lineWidth = Math.max(1, ts * 0.025); g.strokeStyle = 'rgba(20,40,60,0.35)';
        g.strokeRect(x, wallY, w, hgt);
        roundRectPath(g, x, topY, w, td, ts * 0.05); g.stroke();
        return { wallY: wallY, topY: topY };
      }
      // さんかく やねの いえ。もどり値は やねの 上はし
      function drawGableHouse(g, x, y, w, d, hgt, wall, roof, ts, floors) {
        var wallY = y + d - hgt, oh = w * 0.07, ridgeY = wallY - d * 0.5 - ts * 0.1;
        dropShadow(g, x - oh, ridgeY, w + oh * 2, y + d - ridgeY, ts * 0.06);
        g.fillStyle = wall; g.fillRect(x, wallY, w, hgt);
        g.lineWidth = Math.max(1, ts * 0.025); g.strokeStyle = 'rgba(20,40,60,0.35)'; g.strokeRect(x, wallY, w, hgt);
        // うしろの やね（あかるい）
        g.fillStyle = shade(roof, 0.22);
        g.beginPath(); g.moveTo(x - oh, ridgeY); g.lineTo(x + w + oh, ridgeY); g.lineTo(x + w + oh - w * 0.04, ridgeY - d * 0.16); g.lineTo(x - oh + w * 0.04, ridgeY - d * 0.16); g.closePath(); g.fill();
        // まえの やね
        g.fillStyle = roof;
        g.beginPath(); g.moveTo(x - oh, ridgeY); g.lineTo(x + w + oh, ridgeY); g.lineTo(x + w + oh, wallY + ts * 0.03); g.lineTo(x - oh, wallY + ts * 0.03); g.closePath(); g.fill();
        g.strokeStyle = shade(roof, -0.25); g.lineWidth = Math.max(1, ts * 0.02);
        for (var i = 1; i < 4; i++) { var ly = ridgeY + (wallY - ridgeY) * i / 4; g.beginPath(); g.moveTo(x - oh, ly); g.lineTo(x + w + oh, ly); g.stroke(); }
        g.strokeStyle = 'rgba(20,40,60,0.4)'; g.lineWidth = Math.max(1, ts * 0.025);
        g.beginPath(); g.moveTo(x - oh, ridgeY - d * 0.16 + 0); g.lineTo(x - oh, wallY + ts * 0.03); g.lineTo(x + w + oh, wallY + ts * 0.03); g.lineTo(x + w + oh, ridgeY); g.stroke();
        g.fillStyle = shade(roof, -0.3); g.fillRect(x - oh, ridgeY - ts * 0.015, w + oh * 2, ts * 0.03);
        // まど と ドア
        var rows = floors || 1, rh = hgt / rows, nwin = Math.max(2, Math.round(w / ts * 1.6));
        for (var r = 0; r < rows; r++) {
          var wy = wallY + rh * r + rh * 0.22, wh = rh * 0.42;
          for (var c = 0; c < nwin; c++) {
            var cx = x + w * (c + 0.5) / nwin;
            if (r === rows - 1 && c === Math.floor(nwin / 2)) continue;
            winRect(g, cx - Math.min(w / nwin * 0.28, ts * 0.12), wy, Math.min(w / nwin * 0.56, ts * 0.24), wh, ts);
          }
        }
        var dw = Math.min(w * 0.2, ts * 0.17), dh = rh * 0.66, dx = x + w * (Math.floor(nwin / 2) + 0.5) / nwin - dw / 2;
        g.fillStyle = '#8a5a33'; roundRectPath(g, dx, wallY + hgt - dh, dw, dh, dw * 0.25); g.fill();
        g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(dx + dw * 0.78, wallY + hgt - dh * 0.45, Math.max(1, ts * 0.018), 0, 7); g.fill();
        return ridgeY - d * 0.16;
      }
      function winRect(g, x, y, w, h, ts) {
        g.fillStyle = '#ffffff'; roundRectPath(g, x - ts * 0.012, y - ts * 0.012, w + ts * 0.024, h + ts * 0.024, ts * 0.03); g.fill();
        g.fillStyle = '#8fd0f5'; roundRectPath(g, x, y, w, h, ts * 0.02); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.6)';
        g.beginPath(); g.moveTo(x + w * 0.15, y + h * 0.85); g.lineTo(x + w * 0.5, y + h * 0.15); g.lineTo(x + w * 0.7, y + h * 0.15); g.lineTo(x + w * 0.35, y + h * 0.85); g.closePath(); g.fill();
      }
      // かべの まどを ならべる（ビル用）
      function winGrid(g, x, y, w, h, cols, rows, glass, ts) {
        var gw = w / cols, gh = h / rows;
        for (var i = 0; i < cols; i++) for (var j = 0; j < rows; j++) {
          var wx = x + gw * i + gw * 0.18, wy = y + gh * j + gh * 0.2;
          g.fillStyle = glass; g.fillRect(wx, wy, gw * 0.64, gh * 0.58);
          g.fillStyle = 'rgba(255,255,255,0.45)'; g.fillRect(wx, wy, gw * 0.22, gh * 0.58);
        }
      }
      function signBoard(g, cx, cy, text, bg, fg, ts, fsz) {
        var fs = Math.max(7, Math.round(ts * (fsz || 0.16)));
        g.font = '800 ' + fs + 'px "Mochiy Pop One", sans-serif';
        g.textAlign = 'center'; g.textBaseline = 'middle';
        var tw = g.measureText(text).width + fs * 0.8, th = fs * 1.35;
        g.fillStyle = bg; roundRectPath(g, cx - tw / 2, cy - th / 2, tw, th, th * 0.3); g.fill();
        g.lineWidth = Math.max(1, ts * 0.02); g.strokeStyle = 'rgba(0,0,0,0.25)'; g.stroke();
        g.fillStyle = fg; g.fillText(text, cx, cy + 1);
      }
      function smallCar(g, x, y, w, h, color, ts) {
        g.fillStyle = 'rgba(0,0,0,0.2)'; roundRectPath(g, x + w * 0.06, y + h * 0.12, w, h, h * 0.3); g.fill();
        g.fillStyle = color; roundRectPath(g, x, y, w, h, h * 0.3); g.fill();
        g.fillStyle = '#cfe9f7'; roundRectPath(g, x + w * 0.22, y + h * 0.18, w * 0.56, h * 0.64, h * 0.18); g.fill();
        g.fillStyle = shade(color, -0.2); g.fillRect(x + w * 0.45, y + h * 0.18, w * 0.1, h * 0.64);
      }

      /* ---------- ビル 20しゅ・おおきい ビル 10しゅ ----------
         たてた ときの v（0〜1）で かたちを えらぶ（ビル: floor(v*20)、おおきい ビル: floor(v*10)）。いろは v から すこし ばらつく。
         どれも じつざいの たてものには にせない、きごうてきな かたち。保存データは ふえない */
      function towerGlassCurtain(g, x, y, w, h, glass, ts) {
        g.fillStyle = glass; g.fillRect(x, y, w, h);
        g.fillStyle = 'rgba(255,255,255,0.28)';
        g.beginPath(); g.moveTo(x + w * 0.1, y + h); g.lineTo(x + w * 0.55, y); g.lineTo(x + w * 0.75, y); g.lineTo(x + w * 0.3, y + h); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = Math.max(1, ts * 0.018);
        g.beginPath();
        for (var vx = x + ts * 0.18; vx < x + w - 2; vx += ts * 0.18) { g.moveTo(vx, y); g.lineTo(vx, y + h); }
        for (var vy = y + ts * 0.22; vy < y + h - 2; vy += ts * 0.22) { g.moveTo(x, vy); g.lineTo(x + w, vy); }
        g.stroke();
      }
      function towerBands(g, x, y, w, h, glass, ts, fh) {
        fh = fh || ts * 0.24;
        for (var vy = y + fh * 0.25; vy < y + h - fh * 0.4; vy += fh) {
          g.fillStyle = glass; g.fillRect(x + ts * 0.04, vy, w - ts * 0.08, fh * 0.5);
          g.fillStyle = 'rgba(255,255,255,0.4)'; g.fillRect(x + ts * 0.04, vy, w * 0.25, fh * 0.5);
        }
      }
      function towerSlits(g, x, y, w, h, glass, ts) {
        var n = Math.max(3, Math.round(w / ts * 4));
        for (var i = 0; i < n; i++) {
          var sx2 = x + w * (i + 0.3) / n;
          g.fillStyle = glass; g.fillRect(sx2, y + ts * 0.06, w / n * 0.4, h - ts * 0.18);
          g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(sx2, y + ts * 0.06, w / n * 0.12, h - ts * 0.18);
        }
      }
      function towerRoundWins(g, x, y, w, h, glass, ts) {
        var cols = Math.max(2, Math.round(w / ts * 2.2)), rows = Math.max(3, Math.round(h / ts * 2.6)), r = Math.min(w / cols, h / rows) * 0.28;
        for (var i = 0; i < cols; i++) for (var j = 0; j < rows; j++) {
          var px = x + w * (i + 0.5) / cols, py = y + h * (j + 0.45) / rows;
          g.fillStyle = '#ffffff'; g.beginPath(); g.arc(px, py, r * 1.25, 0, 7); g.fill();
          g.fillStyle = glass; g.beginPath(); g.arc(px, py, r, 0, 7); g.fill();
          g.fillStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); g.arc(px - r * 0.3, py - r * 0.3, r * 0.3, 0, 7); g.fill();
        }
      }
      function towerBricks(g, x, y, w, h, ts) {
        g.strokeStyle = 'rgba(80,30,20,0.25)'; g.lineWidth = 1;
        g.beginPath();
        var bh = ts * 0.07, row = 0;
        for (var vy = y + bh; vy < y + h; vy += bh, row++) {
          g.moveTo(x, vy); g.lineTo(x + w, vy);
          for (var vx = x + (row % 2 ? ts * 0.07 : 0); vx < x + w; vx += ts * 0.14) { g.moveTo(vx, vy - bh); g.lineTo(vx, vy); }
        }
        g.stroke();
      }
      function towerAntenna(g, x, y, len, ts, col) {
        g.strokeStyle = col || '#8d99ae'; g.lineWidth = Math.max(1.5, ts * 0.035); g.lineCap = 'round';
        g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - len); g.moveTo(x - ts * 0.08, y - len * 0.45); g.lineTo(x + ts * 0.08, y - len * 0.45); g.stroke();
        var on = Math.floor(performance.now() / 700) % 2;
        g.fillStyle = on ? '#ff3b3b' : '#a82a2a'; g.beginPath(); g.arc(x, y - len, ts * 0.045, 0, 7); g.fill();
      }
      function towerTank(g, x, y, ts) {
        g.strokeStyle = '#5b6670'; g.lineWidth = Math.max(1, ts * 0.02);
        g.beginPath(); g.moveTo(x - ts * 0.08, y); g.lineTo(x - ts * 0.06, y - ts * 0.12); g.moveTo(x + ts * 0.08, y); g.lineTo(x + ts * 0.06, y - ts * 0.12); g.stroke();
        g.fillStyle = '#9b6b43'; roundRectPath(g, x - ts * 0.1, y - ts * 0.3, ts * 0.2, ts * 0.2, ts * 0.03); g.fill();
        g.fillStyle = '#7a5232'; g.beginPath(); g.moveTo(x - ts * 0.12, y - ts * 0.3); g.lineTo(x, y - ts * 0.4); g.lineTo(x + ts * 0.12, y - ts * 0.3); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.moveTo(x - ts * 0.1, y - ts * 0.22); g.lineTo(x + ts * 0.1, y - ts * 0.22); g.stroke();
      }
      function towerGarden(g, cx, cy, w, td, ts) {
        g.fillStyle = '#6cc24a'; g.beginPath(); g.ellipse(cx, cy, w * 0.4, td * 0.36, 0, 0, 7); g.fill();
        drawTree(g, cx - w * 0.2, cy + td * 0.1, ts * 0.42, 'tree');
        drawTree(g, cx + w * 0.18, cy + td * 0.05, ts * 0.36, 'sakura');
      }
      function towerSolar(g, x, y, w, td, ts) {
        var n = Math.max(2, Math.round(w / ts * 2.5));
        for (var i = 0; i < n; i++) {
          var px = x + w * 0.1 + (w * 0.8) * i / n;
          g.fillStyle = '#2f49bd'; g.fillRect(px, y + td * 0.25, w * 0.8 / n - 2, td * 0.5);
          g.strokeStyle = 'rgba(255,255,255,0.4)'; g.lineWidth = 1; g.strokeRect(px, y + td * 0.25, w * 0.8 / n - 2, td * 0.5);
        }
      }
      function towerSign(g, cx, y, ts, col, icon) {
        g.fillStyle = '#5b6670'; g.fillRect(cx - ts * 0.14, y - ts * 0.08, ts * 0.03, ts * 0.1); g.fillRect(cx + ts * 0.11, y - ts * 0.08, ts * 0.03, ts * 0.1);
        g.fillStyle = col; roundRectPath(g, cx - ts * 0.26, y - ts * 0.34, ts * 0.52, ts * 0.28, ts * 0.05); g.fill();
        g.font = Math.round(ts * 0.2) + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(icon, cx, y - ts * 0.2);
      }
      function towerDome(g, cx, by, rx, ry, col) {
        g.fillStyle = col; g.beginPath(); g.ellipse(cx, by, rx, ry, 0, Math.PI, 0); g.closePath(); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.ellipse(cx - rx * 0.3, by - ry * 0.55, rx * 0.22, ry * 0.25, -0.4, 0, 7); g.fill();
      }
      function towerClock(g, cx, cy, r) {
        g.fillStyle = '#ffffff'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
        g.strokeStyle = '#5b4636'; g.lineWidth = Math.max(1, r * 0.18); g.stroke();
        var d = new Date(), ha = (d.getHours() % 12 + d.getMinutes() / 60) / 12 * Math.PI * 2 - Math.PI / 2, ma = d.getMinutes() / 60 * Math.PI * 2 - Math.PI / 2;
        g.lineWidth = Math.max(1, r * 0.14); g.lineCap = 'round';
        g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(ha) * r * 0.5, cy + Math.sin(ha) * r * 0.5); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(ma) * r * 0.78, cy + Math.sin(ma) * r * 0.78); g.stroke();
      }
      function towerFlag(g, x, y, ts, col) {
        g.strokeStyle = '#8d99ae'; g.lineWidth = Math.max(1, ts * 0.02); g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - ts * 0.42); g.stroke();
        var wv = Math.sin(performance.now() / 300) * ts * 0.02;
        g.fillStyle = col; g.beginPath(); g.moveTo(x, y - ts * 0.42); g.lineTo(x + ts * 0.2, y - ts * 0.37 + wv); g.lineTo(x, y - ts * 0.3); g.closePath(); g.fill();
      }
      function towerDish(g, x, y, ts) {
        g.fillStyle = '#5b6670'; g.fillRect(x - ts * 0.015, y - ts * 0.12, ts * 0.03, ts * 0.12);
        g.fillStyle = '#e9eef2'; g.beginPath(); g.ellipse(x, y - ts * 0.16, ts * 0.11, ts * 0.07, -0.5, 0, 7); g.fill();
        g.strokeStyle = '#8d99ae'; g.lineWidth = 1; g.stroke();
      }
      // つつがたの たてもの（まるい ビル）
      function drawCylTower(g, x, y, w, d, hgt, wall, roof, ts) {
        var ry = Math.min(d * 0.3, w * 0.22), yb = y + d - ry, yt = yb - hgt, cx = x + w / 2;
        dropShadow(g, x, yt - ry, w, yb + ry - yt + ry, w / 2);
        var gr = g.createLinearGradient(x, 0, x + w, 0);
        gr.addColorStop(0, shade(wall, 0.12)); gr.addColorStop(0.45, wall); gr.addColorStop(1, shade(wall, -0.18));
        g.fillStyle = gr;
        g.beginPath(); g.moveTo(x, yt); g.lineTo(x, yb); g.ellipse(cx, yb, w / 2, ry, 0, Math.PI, 0, true); g.lineTo(x + w, yt); g.closePath(); g.fill();
        g.fillStyle = roof; g.beginPath(); g.ellipse(cx, yt, w / 2, ry, 0, 0, 7); g.fill();
        g.strokeStyle = 'rgba(20,40,60,0.3)'; g.lineWidth = Math.max(1, ts * 0.025); g.stroke();
        return { wallY: yt, topY: yt - ry, cx: cx, cy: yt };
      }
      // うえに かさねる 段（下の やねの うえに のる）
      function towerTier(g, r0, x, w, d0, inset, hgt, wall, roof, ts) {
        var nx = x + w * inset, nw = w * (1 - inset * 2), nd = d0 * 0.72, bottom = r0.wallY - d0 * 0.55 * 0.18;
        return drawBlock(g, nx, bottom - nd, nw, nd, hgt, wall, roof, ts);
      }
      var TOWER_WALLS = ['#bcd8ea', '#d9e1e8', '#f1e0c5', '#cfe8d5', '#e6d5f0', '#f6d6cf', '#e8e2d0', '#c9d6df'];
      function drawTower(g, sx, sy, W, H, ts, big, seed) {
        var m = ts * 0.08, x = sx + m, y = sy + m, w = W - m * 2, d = H - m * 2;
        var N = big ? 10 : 20, t = Math.floor(seed * N) % N, s2 = frac(seed * 7.31);
        var H0 = big ? ts * 2.0 : ts * 1.3, td = d * 0.55;
        var wl = pick(TOWER_WALLS, s2), r, cx, cy, hgt, gl = big ? '#5aa9dd' : '#7cc0ea';
        function base(h, wall, roof) { var rr = drawBlock(g, x, y, w, d, h, wall, roof || shade(wall, -0.12), ts); return rr; }
        function topC(rr, ww, xx, dd) { var tdd = (dd || d) * 0.55; return { x: (xx === undefined ? x : xx) + (ww || w) / 2, y: rr.topY + tdd / 2 }; }
        function door(col) { g.fillStyle = col || '#5b7a94'; g.fillRect(x + w / 2 - ts * 0.12, y + d - ts * 0.22, ts * 0.24, ts * 0.22); g.fillStyle = '#cfe9f7'; g.fillRect(x + w / 2 - ts * 0.09, y + d - ts * 0.19, ts * 0.18, ts * 0.19); }
        if (!big) {
          if (t === 0) { // ふつうの まどの ビル
            r = base(H0, wl); winGrid(g, x + ts * 0.04, r.wallY + ts * 0.06, w - ts * 0.08, H0 - ts * 0.3, Math.max(2, Math.round(w / ts * 2.4)), 4, gl, ts); door();
            cy = topC(r); g.fillStyle = '#9aa5ad'; g.fillRect(x + w * 0.15, cy.y - td * 0.2, w * 0.28, td * 0.4);
          } else if (t === 1) { // ガラスばり
            hgt = H0 * 1.15; r = base(hgt, '#7fb8d6', '#5d8fae'); towerGlassCurtain(g, x + ts * 0.03, r.wallY + ts * 0.03, w - ts * 0.06, hgt - ts * 0.26, '#8fd0f5', ts); door('#2f4a6a');
          } else if (t === 2) { // れんが＋みずタンク
            r = base(H0, '#c8664a', '#8a4632'); towerBricks(g, x, r.wallY, w, H0, ts); winGrid(g, x + ts * 0.04, r.wallY + ts * 0.08, w - ts * 0.08, H0 - ts * 0.34, Math.max(2, Math.round(w / ts * 2)), 4, '#ffe9a8', ts); door('#5b3a2a');
            cy = topC(r); towerTank(g, cy.x + w * 0.15, cy.y + td * 0.15, ts);
          } else if (t === 3) { // やねの かんばん
            r = base(H0, wl); winGrid(g, x + ts * 0.04, r.wallY + ts * 0.06, w - ts * 0.08, H0 - ts * 0.3, Math.max(2, Math.round(w / ts * 2.4)), 4, gl, ts); door();
            cy = topC(r); towerSign(g, cy.x, cy.y + td * 0.1, ts, pick(['#ff70a6', '#ffd23f', '#4cc9f0', '#80ed99'], frac(seed * 3.7)), pick(['⭐', '🎈', '🍩', '🎵'], frac(seed * 5.3)));
          } else if (t === 4) { // おくじょうの にわ
            r = base(H0, '#e9eef2', '#b9c6cf'); towerBands(g, x, r.wallY, w, H0 - ts * 0.2, '#9fd3f2', ts); door();
            cy = topC(r); towerGarden(g, cy.x, cy.y, w, td, ts);
          } else if (t === 5) { // ほそながい とう＋アンテナ
            hgt = H0 * 1.4; var nx5 = x + w * 0.15, nw5 = w * 0.7;
            r = drawBlock(g, nx5, y, nw5, d, hgt, '#d9e1e8', '#9aa5ad', ts); towerSlits(g, nx5, r.wallY, nw5, hgt, '#7cc0ea', ts);
            cy = topC(r, nw5, nx5); towerAntenna(g, cy.x, cy.y, ts * 0.6, ts);
          } else if (t === 6) { // だんだん
            r = base(H0 * 0.6, '#f1e0c5'); winGrid(g, x + ts * 0.04, r.wallY + ts * 0.05, w - ts * 0.08, H0 * 0.6 - ts * 0.25, Math.max(2, Math.round(w / ts * 2.4)), 2, gl, ts); door();
            var r6 = towerTier(g, r, x, w, d, 0.15, H0 * 0.55, '#ead2ae', '#c9ad86', ts); winGrid(g, x + w * 0.18, r6.wallY + ts * 0.05, w * 0.64, H0 * 0.55 - ts * 0.15, 2, 2, gl, ts); r = r6;
          } else if (t === 7) { // まるい ビル
            hgt = H0 * 1.1; r = drawCylTower(g, x + w * 0.05, y, w * 0.9, d, hgt, '#f4f6f8', '#c3ccd2', ts); towerBands(g, x + w * 0.1, r.wallY + ts * 0.08, w * 0.8, hgt - ts * 0.1, '#8fd0f5', ts);
          } else if (t === 8) { // とけいの ビル
            r = base(H0, '#f3ead8', '#b38b5d'); winGrid(g, x + ts * 0.04, r.wallY + ts * 0.36, w - ts * 0.08, H0 - ts * 0.6, Math.max(2, Math.round(w / ts * 2.2)), 3, gl, ts); door('#7a5232');
            towerClock(g, x + w / 2, r.wallY + ts * 0.18, ts * 0.13);
          } else if (t === 9) { // しましま
            r = base(H0, '#ffffff', '#d9dde1');
            for (var b9 = 0; b9 < 5; b9++) { g.fillStyle = b9 % 2 ? '#ffb703' : '#ffffff'; g.fillRect(x, r.wallY + H0 * b9 / 5, w, H0 / 5); }
            towerBands(g, x, r.wallY, w, H0, 'rgba(110,180,230,0.9)', ts, H0 / 5); door();
          } else if (t === 10) { // ソーラーパネル
            r = base(H0, '#cfe8d5', '#8fb39a'); winGrid(g, x + ts * 0.04, r.wallY + ts * 0.06, w - ts * 0.08, H0 - ts * 0.3, Math.max(2, Math.round(w / ts * 2.4)), 4, gl, ts); door();
            towerSolar(g, x, r.topY, w, td, ts);
          } else if (t === 11) { // 1かいが おみせ
            r = base(H0, wl); winGrid(g, x + ts * 0.04, r.wallY + ts * 0.06, w - ts * 0.08, H0 - ts * 0.55, Math.max(2, Math.round(w / ts * 2.4)), 3, gl, ts);
            awning(g, x - ts * 0.02, y + d - ts * 0.4, w + ts * 0.04, ts * 0.12, pick(['#e63946', '#2a9d8f', '#f4a261'], frac(seed * 4.1)), ts);
            g.fillStyle = '#cfe9f7'; g.fillRect(x + ts * 0.06, y + d - ts * 0.26, w - ts * 0.12, ts * 0.24);
          } else if (t === 12) { // くろい モダン＋ひかる ランプ
            hgt = H0 * 1.2; r = base(hgt, '#4a5560', '#2f3a42'); towerSlits(g, x, r.wallY, w, hgt, '#ffe9a8', ts); door('#23272b');
            cy = topC(r); var on12 = Math.floor(performance.now() / 600) % 2; g.fillStyle = on12 ? '#4cc9f0' : '#2a7a96'; g.beginPath(); g.arc(cy.x, cy.y, ts * 0.06, 0, 7); g.fill();
          } else if (t === 13) { // ベランダに はな
            r = base(H0, '#fde2ef', '#d89ab6'); var fl13 = 4, fh13 = (H0 - ts * 0.25) / fl13;
            for (var j13 = 0; j13 < fl13; j13++) {
              var yy13 = r.wallY + ts * 0.05 + fh13 * j13;
              g.fillStyle = '#9fd3f2'; g.fillRect(x + ts * 0.06, yy13, w - ts * 0.12, fh13 * 0.5);
              g.fillStyle = '#ffffff'; g.fillRect(x + ts * 0.03, yy13 + fh13 * 0.55, w - ts * 0.06, fh13 * 0.12);
              g.fillStyle = j13 % 2 ? '#ff70a6' : '#ffd23f'; g.beginPath(); g.arc(x + w * 0.25, yy13 + fh13 * 0.5, ts * 0.035, 0, 7); g.arc(x + w * 0.7, yy13 + fh13 * 0.5, ts * 0.035, 0, 7); g.fill();
            }
            door();
          } else if (t === 14) { // まるい まど
            r = base(H0, '#3d5a80', '#2b4160'); towerRoundWins(g, x, r.wallY + ts * 0.04, w, H0 - ts * 0.3, '#ffe9a8', ts); door('#1d2b3a');
          } else if (t === 15) { // したは いし、うえは ガラス
            r = base(H0, '#d7d0c4', '#9aa5ad'); towerGlassCurtain(g, x + ts * 0.03, r.wallY + ts * 0.03, w - ts * 0.06, H0 * 0.55, '#8fd0f5', ts);
            g.fillStyle = '#b8ae9f'; g.fillRect(x, r.wallY + H0 * 0.6, w, ts * 0.04); door('#6b5d4c');
          } else if (t === 16) { // ピラミッドの やね
            r = base(H0, wl); winGrid(g, x + ts * 0.04, r.wallY + ts * 0.06, w - ts * 0.08, H0 - ts * 0.3, Math.max(2, Math.round(w / ts * 2.4)), 4, gl, ts); door();
            cy = topC(r); g.fillStyle = '#c8553d'; g.beginPath(); g.moveTo(x + ts * 0.02, cy.y + td * 0.3); g.lineTo(cy.x, cy.y - ts * 0.45); g.lineTo(x + w - ts * 0.02, cy.y + td * 0.3); g.closePath(); g.fill();
            g.fillStyle = 'rgba(0,0,0,0.15)'; g.beginPath(); g.moveTo(cy.x, cy.y - ts * 0.45); g.lineTo(x + w - ts * 0.02, cy.y + td * 0.3); g.lineTo(cy.x, cy.y + td * 0.3); g.closePath(); g.fill();
            r = { topY: cy.y - ts * 0.45, wallY: r.wallY };
          } else if (t === 17) { // ちいさな ドーム
            r = base(H0, '#e6d5f0', '#b89fcc'); winGrid(g, x + ts * 0.04, r.wallY + ts * 0.06, w - ts * 0.08, H0 - ts * 0.3, Math.max(2, Math.round(w / ts * 2.4)), 4, '#c9b6ff', ts); door('#6a4c93');
            cy = topC(r); towerDome(g, cy.x, cy.y + td * 0.2, w * 0.32, ts * 0.3, '#8f5fd7'); r = { topY: cy.y - ts * 0.1, wallY: r.wallY };
          } else if (t === 18) { // いちまつもよう（ところどころ あかり）
            r = base(H0, '#e8e2d0', '#b5ac94'); var c18 = Math.max(3, Math.round(w / ts * 3)), rw18 = 6;
            for (var i18 = 0; i18 < c18; i18++) for (var j18 = 0; j18 < rw18; j18++) {
              g.fillStyle = (i18 + j18) % 2 ? '#ffe9a8' : '#7cc0ea';
              g.fillRect(x + ts * 0.05 + (w - ts * 0.1) * i18 / c18 + 1, r.wallY + ts * 0.06 + (H0 - ts * 0.32) * j18 / rw18 + 1, (w - ts * 0.1) / c18 - 2, (H0 - ts * 0.32) / rw18 - 2);
            }
            door();
          } else { // t === 19 パラボラと はた
            r = base(H0, wl); towerBands(g, x, r.wallY, w, H0 - ts * 0.2, gl, ts); door();
            cy = topC(r); towerDish(g, cy.x - w * 0.18, cy.y + td * 0.1, ts); towerFlag(g, cy.x + w * 0.2, cy.y + td * 0.15, ts, pick(['#e63946', '#4361ee', '#2fbf71', '#ffb703'], frac(seed * 9.1)));
          }
          return r.topY;
        }
        // ---- おおきい ビル ----
        if (t === 0) { // ヘリポート
          r = base(H0, pick(['#8fb8d8', '#a9b8c8', '#9cc5c0'], s2)); winGrid(g, x + ts * 0.04, r.wallY + ts * 0.06, w - ts * 0.08, H0 - ts * 0.3, Math.max(2, Math.round(w / ts * 2.4)), 6, gl, ts); door();
          cy = topC(r); g.fillStyle = '#5b6670'; g.beginPath(); g.ellipse(cy.x, cy.y, Math.min(w, td * 1.6) * 0.3, td * 0.3, 0, 0, 7); g.fill();
          g.fillStyle = '#ffd23f'; g.font = '900 ' + Math.round(td * 0.36) + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('H', cy.x, cy.y + 1);
        } else if (t === 1) { // あかしろの アンテナとう
          r = base(H0, '#d9e1e8', '#9aa5ad'); winGrid(g, x + ts * 0.04, r.wallY + ts * 0.06, w - ts * 0.08, H0 - ts * 0.3, Math.max(2, Math.round(w / ts * 2.4)), 6, gl, ts); door();
          cy = topC(r); var ah = ts * 0.9;
          for (var k1 = 0; k1 < 5; k1++) { g.fillStyle = k1 % 2 ? '#ffffff' : '#e63946'; g.fillRect(cy.x - ts * 0.04, cy.y - ah * (k1 + 1) / 5, ts * 0.08, ah / 5); }
          towerAntenna(g, cy.x, cy.y - ah, ts * 0.25, ts); r = { topY: cy.y - ah - ts * 0.25, wallY: r.wallY };
        } else if (t === 2) { // ふたごの とう＋わたりろうか
          var tw = w * 0.4, hgt2 = H0 * 1.1;
          var ra = drawBlock(g, x, y, tw, d, hgt2, '#c9d6df', '#8d9aa6', ts); towerGlassCurtain(g, x + ts * 0.03, ra.wallY + ts * 0.03, tw - ts * 0.06, hgt2 - ts * 0.26, '#8fd0f5', ts);
          var rb = drawBlock(g, x + w - tw, y, tw, d, hgt2, '#c9d6df', '#8d9aa6', ts); towerGlassCurtain(g, x + w - tw + ts * 0.03, rb.wallY + ts * 0.03, tw - ts * 0.06, hgt2 - ts * 0.26, '#8fd0f5', ts);
          g.fillStyle = '#5b6670'; g.fillRect(x + tw, ra.wallY + hgt2 * 0.42, w - tw * 2, ts * 0.14); g.fillStyle = '#ffe9a8'; g.fillRect(x + tw + ts * 0.03, ra.wallY + hgt2 * 0.42 + ts * 0.04, w - tw * 2 - ts * 0.06, ts * 0.06);
          r = ra;
        } else if (t === 3) { // ガラスの ドーム
          r = base(H0 * 0.85, '#e9eef2', '#b9c6cf'); towerBands(g, x, r.wallY, w, H0 * 0.85 - ts * 0.2, '#8fd0f5', ts); door();
          cy = topC(r); towerDome(g, cy.x, cy.y + td * 0.25, w * 0.4, ts * 0.6, 'rgba(120,200,240,0.9)');
          g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = Math.max(1, ts * 0.02);
          for (var k3 = 1; k3 < 4; k3++) { g.beginPath(); g.ellipse(cy.x, cy.y + td * 0.25, w * 0.4 * k3 / 4, ts * 0.6, 0, Math.PI, 0); g.stroke(); }
          r = { topY: cy.y - ts * 0.4, wallY: r.wallY };
        } else if (t === 4) { // てんぼうだい
          hgt = H0 * 1.1; var nx4 = x + w * 0.3, nw4 = w * 0.4;
          r = drawBlock(g, nx4, y, nw4, d, hgt, '#f4f6f8', '#c3ccd2', ts); towerSlits(g, nx4, r.wallY, nw4, hgt, '#7cc0ea', ts);
          cy = topC(r, nw4, nx4);
          g.fillStyle = '#4361ee'; g.beginPath(); g.ellipse(cy.x, cy.y, w * 0.46, ts * 0.22, 0, 0, 7); g.fill();
          g.fillStyle = '#9fd3f2'; g.fillRect(cy.x - w * 0.46, cy.y - ts * 0.04, w * 0.92, ts * 0.1);
          g.fillStyle = '#e9eef2'; g.beginPath(); g.ellipse(cy.x, cy.y - ts * 0.08, w * 0.42, ts * 0.17, 0, 0, 7); g.fill();
          towerAntenna(g, cy.x, cy.y - ts * 0.12, ts * 0.4, ts); r = { topY: cy.y - ts * 0.55, wallY: r.wallY };
        } else if (t === 5) { // いろの ひかる おび
          r = base(H0, '#3d4a56', '#2f3a42'); var cols5 = ['#ff70a6', '#4cc9f0', '#ffd23f', '#80ed99'], ph5 = Math.floor(performance.now() / 500);
          var n5 = Math.max(3, Math.round(w / ts * 2));
          for (var k5 = 0; k5 < n5; k5++) { g.fillStyle = cols5[(k5 + ph5) % cols5.length]; g.fillRect(x + w * (k5 + 0.35) / n5, r.wallY + ts * 0.08, w / n5 * 0.3, H0 - ts * 0.34); }
          door('#1d2b3a');
        } else if (t === 6) { // 3だん
          r = base(H0 * 0.5, '#e8e2d0'); winGrid(g, x + ts * 0.04, r.wallY + ts * 0.05, w - ts * 0.08, H0 * 0.5 - ts * 0.25, Math.max(2, Math.round(w / ts * 2.4)), 2, gl, ts); door();
          var r62 = towerTier(g, r, x, w, d, 0.12, H0 * 0.45, '#ddd5bf', '#b5ac94', ts); winGrid(g, x + w * 0.15, r62.wallY + ts * 0.05, w * 0.7, H0 * 0.45 - ts * 0.15, 3, 2, gl, ts);
          var r63 = towerTier(g, r62, x + w * 0.12, w * 0.76, d * 0.72, 0.15, H0 * 0.4, '#d2c9b0', '#a89f86', ts); winGrid(g, x + w * 0.25, r63.wallY + ts * 0.05, w * 0.5, H0 * 0.4 - ts * 0.15, 2, 2, gl, ts);
          r = r63;
        } else if (t === 7) { // ガラスの まるい とう
          hgt = H0 * 1.15; r = drawCylTower(g, x + w * 0.08, y, w * 0.84, d, hgt, '#7fb8d6', '#5d8fae', ts);
          towerGlassCurtain(g, x + w * 0.16, r.wallY + ts * 0.05, w * 0.68, hgt - ts * 0.1, 'rgba(143,208,245,0.85)', ts);
        } else if (t === 8) { // ぎざぎざの かんむり
          r = base(H0, '#f3ead8', '#c9b78f'); winGrid(g, x + ts * 0.04, r.wallY + ts * 0.06, w - ts * 0.08, H0 - ts * 0.3, Math.max(2, Math.round(w / ts * 2.4)), 6, gl, ts); door('#7a5232');
          cy = topC(r); var n8 = 5, crY = cy.y + td * 0.2;
          g.fillStyle = '#ffb703'; g.beginPath(); g.moveTo(x + ts * 0.05, crY);
          for (var k8 = 0; k8 <= n8; k8++) { var px8 = x + ts * 0.05 + (w - ts * 0.1) * k8 / n8; g.lineTo(px8, crY - (k8 % 2 ? ts * 0.12 : ts * 0.34)); }
          g.lineTo(x + w - ts * 0.05, crY); g.closePath(); g.fill();
          r = { topY: crY - ts * 0.34, wallY: r.wallY };
        } else { // t === 9 にわと プールの テラス
          r = base(H0, '#ffffff', '#d9dde1'); towerBands(g, x, r.wallY, w, H0 - ts * 0.2, '#9fd3f2', ts); door();
          cy = topC(r);
          g.fillStyle = '#6cc24a'; g.beginPath(); g.ellipse(cy.x, cy.y, w * 0.46, td * 0.38, 0, 0, 7); g.fill();
          g.fillStyle = '#4cc9f0'; roundRectPath(g, cy.x - w * 0.12, cy.y - td * 0.15, w * 0.3, td * 0.3, ts * 0.04); g.fill();
          drawTree(g, cy.x - w * 0.3, cy.y + td * 0.1, ts * 0.45, 'tree'); drawTree(g, cy.x + w * 0.34, cy.y + td * 0.05, ts * 0.4, 'pine');
        }
        return r.topY;
      }
      // kind の たてものを マス (sx,sy) から w×h マスに えがく。seed は 見た目の ばらつき用。
      // もどり値： たてものの いちばん 上の y（えきの なまえ札の いち）
      /* ---------- いえの バリエーション（たてた ときに ランダムで きまる v=0..1 で えらぶ） ---------- */
      var HOUSE_WALLS = ['#fff3d6', '#ffe4e1', '#e3f2ff', '#eaf7df', '#fff0c2', '#f3e6ff', '#ffffff', '#ffe8cc', '#dff5f2', '#f6e3d3', '#e9eef2', '#fde2ef'];
      var HOUSE_ROOFS = ['#e4572e', '#3d7dd8', '#2a9d8f', '#8f5fd7', '#d9822b', '#c8553d', '#355c9a', '#3d8b6e', '#e0a100', '#5b6670', '#d64f86', '#7a4e2d'];
      var WA_ROOFS = ['#3d4a5c', '#4a5560', '#5c4636', '#2f4858'];
      function frac(v) { return v - Math.floor(v); }
      function chimney(g, x, y, ts, col) {
        g.fillStyle = col; g.fillRect(x, y, ts * 0.1, ts * 0.2);
        g.fillStyle = shade(col, -0.25); g.fillRect(x - ts * 0.015, y, ts * 0.13, ts * 0.04);
      }
      function flowerBox(g, x, y, w, ts) {
        g.fillStyle = '#8a5a33'; g.fillRect(x, y, w, ts * 0.035);
        var cols = ['#ff70a6', '#ffd23f', '#ef5d7a', '#ffffff'];
        for (var i = 0; i < 3; i++) { g.fillStyle = cols[i % 4]; g.beginPath(); g.arc(x + w * (i + 0.5) / 3, y - ts * 0.01, ts * 0.028, 0, 7); g.fill(); }
      }
      // わふうの いえ： くらい かわらやね（ひさし ひろめ）＋ しろい かべ＋ こうしの ひきど
      function drawWaHouse(g, x, y, w, d, hgt, roof, ts, floors) {
        var wallY = y + d - hgt, oh = w * 0.12, ridgeY = wallY - d * 0.42 - ts * 0.06;
        dropShadow(g, x - oh, ridgeY, w + oh * 2, y + d - ridgeY, ts * 0.06);
        g.fillStyle = '#f7f1e4'; g.fillRect(x, wallY, w, hgt);
        g.strokeStyle = '#7a4e2d'; g.lineWidth = Math.max(1, ts * 0.03);
        g.strokeRect(x, wallY, w, hgt);
        for (var p = 1; p < 3; p++) { g.beginPath(); g.moveTo(x + w * p / 3, wallY); g.lineTo(x + w * p / 3, wallY + hgt); g.stroke(); }
        if (floors > 1) { g.beginPath(); g.moveTo(x, wallY + hgt / 2); g.lineTo(x + w, wallY + hgt / 2); g.stroke(); }
        // よせむね やね（台形）
        g.fillStyle = shade(roof, 0.18);
        g.beginPath(); g.moveTo(x - oh, wallY + ts * 0.04); g.lineTo(x + w * 0.2, ridgeY); g.lineTo(x + w * 0.8, ridgeY); g.lineTo(x + w + oh, wallY + ts * 0.04); g.closePath(); g.fill();
        g.fillStyle = roof;
        g.beginPath(); g.moveTo(x - oh, wallY + ts * 0.04); g.lineTo(x + w * 0.2, ridgeY + (wallY - ridgeY) * 0.35); g.lineTo(x + w * 0.8, ridgeY + (wallY - ridgeY) * 0.35); g.lineTo(x + w + oh, wallY + ts * 0.04); g.closePath(); g.fill();
        g.strokeStyle = shade(roof, -0.3); g.lineWidth = Math.max(1, ts * 0.018);
        for (var t = 1; t < 8; t++) { var tx = x - oh + (w + oh * 2) * t / 8; g.beginPath(); g.moveTo(tx, wallY + ts * 0.04); g.lineTo(x + w * 0.2 + w * 0.6 * t / 8, ridgeY + (wallY - ridgeY) * 0.35); g.stroke(); }
        g.fillStyle = shade(roof, -0.35); g.fillRect(x + w * 0.18, ridgeY - ts * 0.02, w * 0.64, ts * 0.04);
        // こうしの ひきど と まど
        var dw = Math.min(w * 0.34, ts * 0.26), dh = (floors > 1 ? hgt / 2 : hgt) * 0.72, dx = x + w * 0.5 - dw / 2, dy = wallY + hgt - dh;
        g.fillStyle = '#c99a6a'; g.fillRect(dx, dy, dw, dh);
        g.strokeStyle = '#7a4e2d'; g.lineWidth = Math.max(1, ts * 0.015);
        for (var l = 1; l < 4; l++) { g.beginPath(); g.moveTo(dx + dw * l / 4, dy); g.lineTo(dx + dw * l / 4, dy + dh); g.stroke(); }
        g.beginPath(); g.moveTo(dx, dy + dh * 0.5); g.lineTo(dx + dw, dy + dh * 0.5); g.stroke();
        if (floors > 1) { winRect(g, x + w * 0.12, wallY + hgt * 0.12, w * 0.2, hgt * 0.22, ts); winRect(g, x + w * 0.68, wallY + hgt * 0.12, w * 0.2, hgt * 0.22, ts); }
        return ridgeY;
      }
      // とんがり やねの こや（まえに さんかくの かべ・まるい まど）
      function drawCottage(g, x, y, w, d, hgt, wall, roof, ts) {
        var wallY = y + d - hgt, peak = wallY - w * 0.55;
        dropShadow(g, x, peak, w, y + d - peak, ts * 0.06);
        g.fillStyle = shade(roof, 0.15);
        g.beginPath(); g.moveTo(x + w * 0.5, peak); g.lineTo(x + w + w * 0.12, wallY - d * 0.3); g.lineTo(x + w + w * 0.12, wallY); g.lineTo(x + w * 0.5, wallY); g.closePath(); g.fill();
        g.fillStyle = wall;
        g.beginPath(); g.moveTo(x, wallY); g.lineTo(x + w * 0.5, peak + ts * 0.05); g.lineTo(x + w, wallY); g.lineTo(x + w, wallY + hgt); g.lineTo(x, wallY + hgt); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(20,40,60,0.35)'; g.lineWidth = Math.max(1, ts * 0.025); g.stroke();
        g.strokeStyle = roof; g.lineWidth = Math.max(2, ts * 0.09); g.lineCap = 'round'; g.lineJoin = 'round';
        g.beginPath(); g.moveTo(x - w * 0.08, wallY + ts * 0.03); g.lineTo(x + w * 0.5, peak); g.lineTo(x + w + w * 0.08, wallY + ts * 0.03); g.stroke();
        g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x + w * 0.5, wallY - w * 0.12, w * 0.1, 0, 7); g.fill();
        g.fillStyle = '#8fd0f5'; g.beginPath(); g.arc(x + w * 0.5, wallY - w * 0.12, w * 0.075, 0, 7); g.fill();
        winRect(g, x + w * 0.1, wallY + hgt * 0.25, w * 0.22, hgt * 0.38, ts);
        var dw = w * 0.24, dh = hgt * 0.68;
        g.fillStyle = shade(roof, -0.2); roundRectPath(g, x + w * 0.62, wallY + hgt - dh, dw, dh, dw * 0.45); g.fill();
        return peak;
      }
      // しかくい モダンな いえ（たいらな やね・おおきい まど・木の かべ）
      function drawModernHouse(g, x, y, w, d, hgt, wall, ts, floors) {
        var r = drawBlock(g, x, y, w, d, hgt, wall, '#6b7680', ts);
        g.fillStyle = '#c99a6a'; g.fillRect(x + w * 0.62, r.wallY, w * 0.38, hgt);
        g.strokeStyle = '#a8794b'; g.lineWidth = Math.max(1, ts * 0.015);
        for (var i = 1; i < 6; i++) { var ly = r.wallY + hgt * i / 6; g.beginPath(); g.moveTo(x + w * 0.62, ly); g.lineTo(x + w, ly); g.stroke(); }
        var rows = floors || 1;
        for (var f = 0; f < rows; f++) {
          var fy = r.wallY + hgt * f / rows;
          winRect(g, x + w * 0.08, fy + hgt / rows * 0.18, w * 0.46, hgt / rows * 0.5, ts);
        }
        if (rows > 1) { g.fillStyle = '#ffffff'; g.fillRect(x - w * 0.03, r.wallY + hgt / 2 - ts * 0.02, w * 0.6, ts * 0.04); }
        g.fillStyle = '#4a5560'; g.fillRect(x + w * 0.7, r.wallY + hgt - hgt / rows * 0.7, w * 0.2, hgt / rows * 0.7);
        g.fillStyle = '#3fa34d'; g.beginPath(); g.ellipse(x + w * 0.3, r.topY + d * 0.25, w * 0.12, d * 0.08, 0, 0, 7); g.fill();
        return r.topY;
      }
      function drawHouseSmall(g, sx, sy, W, H, ts, v) {
        var style = Math.floor(v * 6) % 6, wall = pick(HOUSE_WALLS, frac(v * 7.31)), roof = pick(HOUSE_ROOFS, frac(v * 13.7));
        var x = sx + W * 0.14, y = sy + H * 0.38, w = W * 0.72, d = H * 0.52, hgt = H * 0.36, top;
        if (style === 0) top = drawGableHouse(g, x, y, w, d, hgt, wall, roof, ts, 1);
        else if (style === 1) {
          top = drawGableHouse(g, x, y, w, d, hgt, wall, roof, ts, 1);
          chimney(g, x + w * 0.68, top - ts * 0.02, ts, '#b5653f');
          flowerBox(g, x + w * 0.06, y + d - hgt * 0.3, w * 0.34, ts);
        } else if (style === 2) top = drawModernHouse(g, x, y - ts * 0.04, w, d + ts * 0.04, hgt * 1.15, wall, ts, 1);
        else if (style === 3) top = drawWaHouse(g, x, y, w, d, hgt, pick(WA_ROOFS, frac(v * 5.3)), ts, 1);
        else if (style === 4) top = drawCottage(g, x + w * 0.08, y, w * 0.84, d, hgt, wall, roof, ts);
        else {
          // ポーチつき（ドアの うえに ひさし）
          top = drawGableHouse(g, x, y, w, d, hgt, wall, roof, ts, 1);
          var pcx = x + w * 0.75;
          g.fillStyle = shade(roof, -0.1); roundRectPath(g, pcx - ts * 0.14, y + d - hgt * 0.8, ts * 0.28, ts * 0.06, ts * 0.02); g.fill();
          g.fillStyle = '#ffffff'; g.fillRect(pcx - ts * 0.13, y + d - hgt * 0.75, ts * 0.025, hgt * 0.75); g.fillRect(pcx + ts * 0.105, y + d - hgt * 0.75, ts * 0.025, hgt * 0.75);
        }
        // にわの ちいさな かざり（ばらつき）
        var deco = Math.floor(frac(v * 3.7) * 4);
        if (deco === 1) drawTree(g, sx + W * 0.1, sy + H * 0.8, ts * 0.3, 'tree');
        else if (deco === 2) { g.fillStyle = '#ff70a6'; g.beginPath(); g.arc(sx + W * 0.9, sy + H * 0.92, ts * 0.04, 0, 7); g.fill(); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(sx + W * 0.82, sy + H * 0.95, ts * 0.035, 0, 7); g.fill(); }
        return top;
      }
      function drawHouseBig(g, sx, sy, W, H, ts, v) {
        var m = ts * 0.08, cx = sx + W / 2, horiz = W >= H;
        var style = Math.floor(v * 4) % 4, wall = pick(HOUSE_WALLS, frac(v * 7.31)), roof = pick(HOUSE_ROOFS, frac(v * 13.7));
        // にわ（しばふ・いけがき）
        g.fillStyle = style === 3 ? '#cfe3a8' : '#9edb8a'; roundRectPath(g, sx + m * 0.5, sy + m * 0.5, W - m, H - m, ts * 0.12); g.fill();
        g.strokeStyle = style === 3 ? '#8a6a4a' : '#6fbf5f'; g.lineWidth = Math.max(2, ts * 0.06); g.stroke();
        var hx = sx + W * (horiz ? 0.1 : 0.14), hy = sy + H * 0.3, hw = W * (horiz ? 0.6 : 0.72), hd = H * 0.46, hh = H * 0.34, top;
        if (style === 0) {
          g.fillStyle = '#e9dcc0';
          for (var st = 0; st < 3; st++) { g.beginPath(); g.ellipse(cx + (st - 1) * ts * 0.05, sy + H * (0.80 + st * 0.06), ts * 0.09, ts * 0.045, 0, 0, 7); g.fill(); }
          top = drawGableHouse(g, hx, hy, hw, hd, hh, wall, roof, ts, 2);
          chimney(g, hx + hw * 0.75, top - ts * 0.02, ts, '#b5653f');
          drawTree(g, sx + W * 0.84, sy + H * 0.62, ts * 0.62, frac(v * 9) > 0.5 ? 'sakura' : 'tree');
          g.fillStyle = '#e63946'; g.fillRect(sx + W * 0.2, sy + H * 0.84, ts * 0.08, ts * 0.12);
        } else if (style === 1) {
          // ガレージと くるま
          g.fillStyle = '#c9ced3'; g.fillRect(sx + W * 0.66, sy + H * 0.55, W * 0.28, H * 0.4);
          top = drawGableHouse(g, hx, hy, hw, hd, hh, wall, roof, ts, 2);
          var gr = drawBlock(g, sx + W * 0.66, sy + H * 0.36, W * 0.28, H * 0.3, H * 0.22, wall, shade(roof, 0.1), ts);
          g.fillStyle = '#9aa5ad'; g.fillRect(sx + W * 0.69, gr.wallY + ts * 0.05, W * 0.22, H * 0.22 - ts * 0.05);
          g.strokeStyle = '#7d8590'; g.lineWidth = Math.max(1, ts * 0.015);
          for (var gl = 1; gl < 4; gl++) { var gy = gr.wallY + ts * 0.05 + (H * 0.22 - ts * 0.05) * gl / 4; g.beginPath(); g.moveTo(sx + W * 0.69, gy); g.lineTo(sx + W * 0.91, gy); g.stroke(); }
          smallCar(g, sx + W * 0.67, sy + H * 0.78, W * 0.26, ts * 0.2, pick(['#e63946', '#4361ee', '#ffd23f', '#2fbf71', '#ffffff'], frac(v * 4.1)), ts);
        } else if (style === 2) {
          // モダン＋プール
          g.fillStyle = '#ffffff'; roundRectPath(g, sx + W * 0.6, sy + H * 0.66, W * 0.32, H * 0.26, ts * 0.06); g.fill();
          g.fillStyle = '#5cc8f0'; roundRectPath(g, sx + W * 0.63, sy + H * 0.69, W * 0.26, H * 0.2, ts * 0.05); g.fill();
          g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = Math.max(1, ts * 0.02);
          g.beginPath(); g.moveTo(sx + W * 0.67, sy + H * 0.78); g.quadraticCurveTo(sx + W * 0.72, sy + H * 0.75, sx + W * 0.77, sy + H * 0.78); g.stroke();
          top = drawModernHouse(g, hx, hy - ts * 0.05, hw, hd + ts * 0.05, hh * 1.25, wall, ts, 2);
          drawTree(g, sx + W * 0.2, sy + H * 0.84, ts * 0.4, 'pine');
        } else {
          // わふうの おおきい いえ（まつ・いしどうろう）
          g.fillStyle = '#b8b0a0';
          for (var s2 = 0; s2 < 3; s2++) { g.beginPath(); g.ellipse(cx - ts * 0.05 + s2 * ts * 0.06, sy + H * (0.8 + s2 * 0.06), ts * 0.08, ts * 0.04, 0, 0, 7); g.fill(); }
          top = drawWaHouse(g, hx, hy, hw, hd, hh, pick(WA_ROOFS, frac(v * 5.3)), ts, 2);
          drawTree(g, sx + W * 0.85, sy + H * 0.6, ts * 0.6, 'pine');
          g.fillStyle = '#9aa5ad';
          g.fillRect(sx + W * 0.16, sy + H * 0.8, ts * 0.06, ts * 0.12);
          g.fillRect(sx + W * 0.16 - ts * 0.05, sy + H * 0.76, ts * 0.16, ts * 0.05);
          g.fillStyle = '#ffe9a8'; g.fillRect(sx + W * 0.16 - ts * 0.02, sy + H * 0.72, ts * 0.1, ts * 0.05);
          g.fillStyle = '#7d8590'; g.beginPath(); g.moveTo(sx + W * 0.16 - ts * 0.06, sy + H * 0.72); g.lineTo(sx + W * 0.16 + ts * 0.03, sy + H * 0.68); g.lineTo(sx + W * 0.16 + ts * 0.12, sy + H * 0.72); g.closePath(); g.fill();
        }
        return top;
      }
      /* ---------- デザイナーで つくった たてものの え（designs.js の window.DENSHA_DESIGNS） ----------
         この くかくの drawDesign などは designer.html と おなじ（かえる ときは りょうほう そろえる）。
         デザインが ある しゅるい・おおきさ（よこ長／たて長）だけ この えで かく。ない ものは いままでの え */
function designNightAmt() { if (typeof demoMode !== 'undefined' && demoMode) return 1; var p = dayPhase(); return p >= 0.66 ? 1 : p >= 0.58 ? (p - 0.58) / 0.08 : 0; } // よるの つよさ 0..1
      // ↑ よる かどうか（ゲーム用）。ほかの えがき部品は js/design-draw.js（designer.html と きょうつう）
// d = { w, h, shapes, slots }。もどり値： いちばん うえの y（なまえの ふだ よう）
      function drawDesign(g, sx, sy, ts, d, seed) {
        var top = sy + d.h * ts;
        (d.shapes || []).forEach(function (s) {
          if (s.bl && Math.floor(performance.now() / 180) % 2 !== s.bl - 1) return; // ピカピカ（サイレンの ランプ。A/B が こうごに つく）
          g.save();
          DESIGN_FADE = 1; if (s.an) designAnimApply(g, s.an, sx, sy, ts);
          if (DESIGN_FADE <= 0.003) { g.restore(); return; } // うごき（タイヤが まわる・うでが ふれる など。くるまの え だけ）
          g.globalAlpha = (s.a === undefined ? 1 : s.a) * DESIGN_FADE;
          var fill = s.fill ? designSlotColor(s.fill, d.slots, seed) : null, stroke = s.stroke ? designSlotColor(s.stroke, d.slots, seed) : null;
          var lw = Math.max(1, (s.sw || 0) * ts);
          if (s.t === 'text') {
            var fs = Math.max(6, (s.size || 0.2) * ts);
            g.font = (s.bold === false ? '600 ' : '800 ') + fs + 'px "Mochiy Pop One", sans-serif';
            g.textAlign = 'center'; g.textBaseline = 'middle';
            if (stroke && s.sw) { g.lineWidth = lw; g.strokeStyle = stroke; g.lineJoin = 'round'; g.strokeText(s.text || '', sx + s.x * ts, sy + s.y * ts); }
            if (fill) { g.fillStyle = fill; g.fillText(s.text || '', sx + s.x * ts, sy + s.y * ts); }
          } else if (designShapePath(g, s, sx, sy, ts)) {
            if (fill && s.t !== 'line') { g.fillStyle = d.shade ? designShadeFill(g, s, sx, sy, ts, fill) : fill; g.fill(); if (d.shade) designShadeGloss(g, s, sx, sy, ts, fill); }
            if (s.pat && s.t !== 'line' && DESIGN_PATS.indexOf(s.pat.k) >= 0) { g.save(); g.clip(); designPattern(g, s, sx, sy, ts, designSlotColor(s.pat.c || '#000000', d.slots, seed)); g.restore(); designShapePath(g, s, sx, sy, ts); }
            if (stroke && s.sw) { g.lineWidth = lw; g.strokeStyle = stroke; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }
          }
          g.restore();
        });
        if (typeof d.top === 'number') top = sy + d.top * ts;
        return top;
      }
      // よるの あかり（lit の かたちを あたたかい いろで かさねる。ゲームでは くらく した あとの 'screen' で よぶ）
      function drawDesignLights(g, sx, sy, ts, d, amt) {
        var dan = designAnimated(d); if (dan) DESIGN_ANIM = { t: performance.now(), move: true, work: true };
        (d.shapes || []).forEach(function (s) {
          if (!s.lit || s.t === 'text' || s.t === 'line') return;
          DESIGN_FADE = 1; if (dan && s.an) { g.save(); designAnimApply(g, s.an, sx, sy, ts); }
          if (designShapePath(g, s, sx, sy, ts)) { g.fillStyle = 'rgba(255,214,120,' + (0.85 * amt * DESIGN_FADE).toFixed(3) + ')'; g.fill(); }
          if (dan && s.an) g.restore();
        });
        if (dan) DESIGN_ANIM = null;
      }
      function designFor(kind, w, h, seed) {
        var D = window.DENSHA_DESIGNS, arr = D && D.buildings && D.buildings[kind];
        if (!arr || !arr.length) return null;
        var ok = arr.filter(function (d) { return d.on !== false && d.w === w && d.h === h && d.shapes && d.shapes.length; });
        if (!ok.length) return null;
        return ok[Math.min(ok.length - 1, Math.floor((seed || 0) * ok.length))];
      }
      /* ---------- たてものの 絵の キャッシュ ----------
         うごかない デザインは 1まいの 絵（オフスクリーン）に いちど かいて つかいまわす（かたちが 100こ いじょうの つやつや たてものを まいフレーム かかない）。
         おおきさは 約6%きざみに まるめて つくり、drawImage で ちょうど よい おおきさに のばす。うごく デザイン・よるの あかり・ガレージの ベイは ふつうに かく。 */
      var DESIGN_CACHE = new WeakMap(), designCacheN = 0;
      function drawDesignCached(g, sx, sy, ts, d, seed) {
        var dpr = Math.min(window.devicePixelRatio || 1, 2), q = Math.round(Math.log(ts) / 0.0583), tq = Math.exp(q * 0.0583);
        var m = DESIGN_CACHE.get(d);
        if (!m) { m = {}; DESIGN_CACHE.set(d, m); }
        var kk = q + '|' + Math.round((seed || 0) * 1000) + '|' + dpr, e = m[kk];
        if (!e) {
          if (designCacheN > 600) { DESIGN_CACHE = new WeakMap(); designCacheN = 0; m = {}; DESIGN_CACHE.set(d, m); }
          var top = designTop(d), x0 = -0.3, y0 = Math.min(0, top - 0.06), ww = d.w + 0.6, hh = d.h - y0 + 0.08;
          var cv = document.createElement('canvas'); cv.width = Math.max(1, Math.ceil(ww * tq * dpr)); cv.height = Math.max(1, Math.ceil(hh * tq * dpr));
          var cg = cv.getContext('2d'); cg.scale(dpr, dpr);
          var oldAnim = DESIGN_ANIM; DESIGN_ANIM = null;
          try { drawDesign(cg, -x0 * tq, -y0 * tq, tq, d, seed); } finally { DESIGN_ANIM = oldAnim; }
          e = m[kk] = { cv: cv, x0: x0, y0: y0, ww: ww, hh: hh }; designCacheN++;
        }
        g.drawImage(e.cv, sx + e.x0 * ts, sy + e.y0 * ts, e.ww * ts, e.hh * ts);
        return typeof d.top === 'number' ? sy + d.top * ts : sy + d.h * ts;
      }
      // うごきの ある デザイン（かんらんしゃ など）か。はじめに 1かい しらべて おぼえる
      function designAnimated(d) { if (d._an === undefined) d._an = (d.shapes || []).some(function (s) { return !!s.an; }); return d._an; }
      function drawBuilding(g, sx, sy, ts, kind, w, h, seed) {
        w = w || baseSize(kind).w; h = h || baseSize(kind).h;
        seed = seed || 0;
        if (LOD) return drawBuildingLOD(g, sx, sy, ts, kind, w, h, seed);
        var dz = designFor(kind, w, h, seed);
        if (dz) { var dan = designAnimated(dz); if (dan) DESIGN_ANIM = { t: performance.now(), move: true, work: true }; var dtop = dan ? drawDesign(g, sx, sy, ts, dz, seed) : drawDesignCached(g, sx, sy, ts, dz, seed); if (dan) DESIGN_ANIM = null; if (kind === 'garage' && dz.bays) drawGarageBays(g, sx, sy, ts, dz.bays, curBldKey); return dtop; }
        var W = w * ts, H = h * ts, m = ts * 0.08, cx = sx + W / 2, top;
        kind = KIND_ALIAS[kind] || kind;
        var horiz = W >= H;
        if (kind === 'house') {
          top = drawHouseSmall(g, sx, sy, W, H, ts, seed);
        } else if (kind === 'house_big') {
          top = drawHouseBig(g, sx, sy, W, H, ts, seed);
        } else if (kind === 'building' || kind === 'building_big') {
          top = drawTower(g, sx, sy, W, H, ts, kind === 'building_big', seed);
        } else if (kind === 'mansion') {
          // マンション： たかい たてもの＋ベランダが ならぶ
          var mw = pick(['#f3ead8', '#e6eef5', '#f6e1d8', '#e4efe2'], seed), mr = shade(mw, -0.15);
          var mx = sx + m, mwid = W - m * 2, md = H - m * 2, mh = ts * 1.7;
          var rm = drawBlock(g, mx, sy + m, mwid, md, mh, mw, mr, ts);
          var floors = 5, fh = (mh - ts * 0.25) / floors;
          for (var fl = 0; fl < floors; fl++) {
            var fy = rm.wallY + ts * 0.08 + fl * fh;
            for (var col = 0; col < 3; col++) {
              var wx2 = mx + mwid * (0.08 + col * 0.31);
              winRect(g, wx2, fy + fh * 0.12, mwid * 0.22, fh * 0.48, ts);
              g.fillStyle = 'rgba(255,255,255,0.85)'; g.fillRect(wx2 - ts * 0.02, fy + fh * 0.62, mwid * 0.26, fh * 0.08);
              g.strokeStyle = 'rgba(90,100,110,0.6)'; g.lineWidth = 1;
              for (var rl = 0; rl < 4; rl++) { var rx = wx2 + mwid * 0.26 * rl / 3; g.beginPath(); g.moveTo(rx, fy + fh * 0.62); g.lineTo(rx, fy + fh * 0.86); g.stroke(); }
              g.fillStyle = 'rgba(255,255,255,0.85)'; g.fillRect(wx2 - ts * 0.02, fy + fh * 0.84, mwid * 0.26, fh * 0.05);
            }
          }
          g.fillStyle = '#8d99ae'; g.fillRect(mx + mwid * 0.42, sy + m + md - ts * 0.22, mwid * 0.16, ts * 0.22);
          g.fillStyle = '#9aa5ad'; g.fillRect(mx + mwid * 0.65, rm.topY + ts * 0.08, mwid * 0.2, ts * 0.14);
          top = rm.topY;
        } else if (kind === 'school') {
          // がっこう： こうしゃ（とけいつき）＋ こうてい
          g.fillStyle = '#d9b98a'; roundRectPath(g, sx + m * 0.5, sy + H * 0.5, W - m, H * 0.48, ts * 0.1); g.fill();
          g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = Math.max(1, ts * 0.03);
          g.beginPath(); g.ellipse(sx + W * 0.5, sy + H * 0.76, W * 0.3, H * 0.13, 0, 0, 7); g.stroke();
          var rs = drawBlock(g, sx + m, sy + m, W - m * 2, H * 0.5, ts * 0.85, '#fff4e0', '#c8553d', ts);
          winGrid(g, sx + m + ts * 0.05, rs.wallY + ts * 0.1, W - m * 2 - ts * 0.1, ts * 0.6, 8, 2, '#9fd3f2', ts);
          var tcx = sx + W / 2, tr2 = drawBlock(g, tcx - ts * 0.25, rs.topY - ts * 0.1, ts * 0.5, ts * 0.35, ts * 0.45, '#fff4e0', '#c8553d', ts);
          g.fillStyle = '#ffffff'; g.beginPath(); g.arc(tcx, tr2.wallY + ts * 0.2, ts * 0.13, 0, 7); g.fill();
          g.strokeStyle = '#23405a'; g.lineWidth = Math.max(1, ts * 0.025); g.stroke();
          g.beginPath(); g.moveTo(tcx, tr2.wallY + ts * 0.2); g.lineTo(tcx, tr2.wallY + ts * 0.11); g.moveTo(tcx, tr2.wallY + ts * 0.2); g.lineTo(tcx + ts * 0.07, tr2.wallY + ts * 0.2); g.stroke();
          // てつぼう と さくら
          g.strokeStyle = '#5b6670'; g.lineWidth = Math.max(1, ts * 0.03);
          g.beginPath(); g.moveTo(sx + W * 0.82, sy + H * 0.92); g.lineTo(sx + W * 0.82, sy + H * 0.74); g.lineTo(sx + W * 0.94, sy + H * 0.74); g.lineTo(sx + W * 0.94, sy + H * 0.92); g.stroke();
          drawTree(g, sx + W * 0.1, sy + H * 0.72, ts * 0.55, 'sakura');
          signBoard(g, sx + W * 0.3, sy + H * 0.93, 'がっこう', '#ffffff', '#23405a', ts, 0.14);
          top = tr2.topY;
        } else if (kind === 'fire') {
          // しょうぼうしょ： あかい たてもの・シャッター・みはりの とう・しょうぼうしゃ
          g.fillStyle = '#c9ced3'; roundRectPath(g, sx + m * 0.5, sy + m * 0.5, W - m, H - m, ts * 0.1); g.fill();
          var rf = drawBlock(g, sx + m * 1.5, sy + m * 1.5, W * 0.62, H * 0.66, ts * 0.8, '#e63946', '#b8323d', ts);
          for (var sh2 = 0; sh2 < 2; sh2++) {
            var shx = sx + m * 1.5 + ts * 0.08 + sh2 * (W * 0.3), shw = W * 0.24;
            g.fillStyle = '#eef2f4'; g.fillRect(shx, rf.wallY + ts * 0.3, shw, ts * 0.5);
            g.strokeStyle = '#b8c2cc'; g.lineWidth = 1;
            for (var sl = 1; sl < 6; sl++) { g.beginPath(); g.moveTo(shx, rf.wallY + ts * 0.3 + ts * 0.5 * sl / 6); g.lineTo(shx + shw, rf.wallY + ts * 0.3 + ts * 0.5 * sl / 6); g.stroke(); }
          }
          var tw = W * 0.2, tx2 = sx + W * 0.74, rt = drawBlock(g, tx2, sy + m, tw, H * 0.4, ts * 1.4, '#e63946', '#b8323d', ts);
          g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(tx2 + tw / 2, rt.wallY + ts * 0.15, ts * 0.06, 0, 7); g.fill();
          var fx = sx + W * 0.08, fyy = sy + H * 0.8;
          if (!(curBldKey && dispatchActive(curBldKey))) {
            smallCar(g, fx, fyy, ts * 0.62, ts * 0.22, '#e63946', ts);
            g.strokeStyle = '#c0c8ce'; g.lineWidth = Math.max(1, ts * 0.025);
            g.beginPath(); g.moveTo(fx + ts * 0.08, fyy - ts * 0.02); g.lineTo(fx + ts * 0.5, fyy - ts * 0.08); g.stroke();
            g.fillStyle = '#4cc9f0'; g.fillRect(fx + ts * 0.26, fyy - ts * 0.05, ts * 0.08, ts * 0.04);
          }
          signBoard(g, sx + W * 0.36, sy + m * 1.5 + H * 0.66 - ts * 0.84, 'しょうぼう', '#ffffff', '#e63946', ts, 0.13);
          top = rt.topY;
        } else if (kind === 'busstop') {
          // バスてい： コンクリートの しき・あおい やねの まちあいしょ・ベンチ・まるい かんばん
          g.fillStyle = '#d5d9dd'; roundRectPath(g, sx + W * 0.08, sy + H * 0.5, W * 0.84, H * 0.42, ts * 0.06); g.fill();
          g.fillStyle = '#ffffff'; g.fillRect(sx + W * 0.08, sy + H * 0.88, W * 0.84, ts * 0.03);
          g.fillStyle = '#9aa5ae'; g.fillRect(sx + W * 0.16, sy + H * 0.3, ts * 0.04, H * 0.5); g.fillRect(sx + W * 0.6, sy + H * 0.3, ts * 0.04, H * 0.5);
          g.fillStyle = '#8a5a33'; roundRectPath(g, sx + W * 0.18, sy + H * 0.62, W * 0.42, ts * 0.08, ts * 0.03); g.fill();
          g.fillStyle = 'rgba(207,233,247,0.75)'; g.fillRect(sx + W * 0.17, sy + H * 0.34, W * 0.44, H * 0.26);
          g.fillStyle = '#2f6fd0'; roundRectPath(g, sx + W * 0.1, sy + H * 0.24, W * 0.58, ts * 0.11, ts * 0.04); g.fill();
          var bpx = sx + W * 0.8, bpy = sy + H * 0.2;
          g.fillStyle = '#6b7780'; g.fillRect(bpx - ts * 0.02, bpy, ts * 0.04, H * 0.66);
          g.fillStyle = '#ffffff'; g.beginPath(); g.arc(bpx, bpy, ts * 0.13, 0, 7); g.fill();
          g.strokeStyle = '#2f6fd0'; g.lineWidth = Math.max(1.5, ts * 0.04); g.stroke();
          g.fillStyle = '#2f6fd0'; g.font = '900 ' + Math.round(ts * 0.13) + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
          g.fillText('バス', bpx, bpy + ts * 0.005);
          top = sy + H * 0.06;
        } else if (kind === 'post') {
          // ゆうびんきょく： 〒マーク と あかい ポスト
          var rp = drawBlock(g, sx + W * 0.1, sy + H * 0.36, W * 0.8, H * 0.56, H * 0.44, '#ffffff', '#e8452f', ts);
          g.fillStyle = '#e8452f'; g.fillRect(sx + W * 0.1, rp.wallY, W * 0.8, ts * 0.07);
          winRect(g, sx + W * 0.16, rp.wallY + ts * 0.14, W * 0.3, ts * 0.18, ts);
          g.fillStyle = '#8a5a33'; g.fillRect(sx + W * 0.58, rp.wallY + ts * 0.14, W * 0.2, ts * 0.3);
          g.fillStyle = '#e8452f'; g.font = '900 ' + Math.round(ts * 0.26) + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
          g.fillText('〒', sx + W / 2, rp.topY + H * 0.56 * 0.28);
          g.fillStyle = '#e8452f'; roundRectPath(g, sx + W * 0.84, sy + H * 0.7, ts * 0.12, ts * 0.22, ts * 0.04); g.fill();
          g.fillStyle = '#ffffff'; g.fillRect(sx + W * 0.855, sy + H * 0.76, ts * 0.09, ts * 0.02);
          top = rp.topY;
        } else if (kind === 'park') {
          // こうえん： しばふ・さんぽみち・いけ・ブランコ・ベンチ・き
          g.fillStyle = '#8fd884'; roundRectPath(g, sx + m * 0.4, sy + m * 0.4, W - m * 0.8, H - m * 0.8, ts * 0.2); g.fill();
          g.strokeStyle = '#6fbf5f'; g.lineWidth = Math.max(2, ts * 0.05); g.stroke();
          g.strokeStyle = '#e9dcc0'; g.lineWidth = ts * 0.16; g.lineCap = 'round';
          g.beginPath(); g.moveTo(sx + W * 0.08, sy + H * 0.86); g.quadraticCurveTo(sx + W * 0.5, sy + H * 0.45, sx + W * 0.92, sy + H * 0.2); g.stroke();
          g.fillStyle = '#5cbde6'; g.beginPath(); g.ellipse(sx + W * 0.28, sy + H * 0.32, W * 0.16, H * 0.12, 0, 0, 7); g.fill();
          g.strokeStyle = '#e8d9a8'; g.lineWidth = Math.max(1, ts * 0.03); g.stroke();
          // ブランコ
          var swx = sx + W * 0.7, swy = sy + H * 0.62, swa = Math.sin(performance.now() / 500) * 0.3;
          g.strokeStyle = '#c0392b'; g.lineWidth = Math.max(1.5, ts * 0.035);
          g.beginPath(); g.moveTo(swx - ts * 0.24, swy + ts * 0.25); g.lineTo(swx - ts * 0.18, swy - ts * 0.2); g.lineTo(swx + ts * 0.18, swy - ts * 0.2); g.lineTo(swx + ts * 0.24, swy + ts * 0.25); g.stroke();
          g.strokeStyle = '#5b6670'; g.lineWidth = 1;
          var sx2 = swx + Math.sin(swa) * ts * 0.18, sy2 = swy - ts * 0.2 + Math.cos(swa) * ts * 0.3;
          g.beginPath(); g.moveTo(swx, swy - ts * 0.2); g.lineTo(sx2, sy2); g.stroke();
          g.fillStyle = '#ffd23f'; g.fillRect(sx2 - ts * 0.06, sy2, ts * 0.12, ts * 0.03);
          // ベンチ
          g.fillStyle = '#a97c50'; g.fillRect(sx + W * 0.4, sy + H * 0.82, ts * 0.3, ts * 0.05); g.fillRect(sx + W * 0.4, sy + H * 0.76, ts * 0.3, ts * 0.03);
          drawTree(g, sx + W * 0.85, sy + H * 0.86, ts * 0.5, 'tree');
          drawTree(g, sx + W * 0.12, sy + H * 0.62, ts * 0.45, 'sakura');
          top = sy;
        } else if (PLAY.indexOf(kind) > 0 && kind !== 'ferris') {
          g.fillStyle = '#e9dcc0'; roundRectPath(g, sx + m, sy + H * 0.2, W - m * 2, H * 0.76, ts * 0.12); g.fill();
          g.font = Math.round(Math.min(W, H) * 0.6) + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#000';
          g.fillText({ merry: '🎠', swing: '🌀', coaster: '🎢', fountain: '⛲', tennis: '🎾', sports: '⚽', circus: '🎪', minitrain: '🚂', radiotower: '🗼', windmill: '🌬️', clocktower: '🕰️', balloon: '🎈', rocket: '🚀', dino: '🦕', rainbow: '🌈' }[kind], sx + W / 2, sy + H * 0.58); top = sy + H * 0.2;
        } else if (kind === 'ferris') {
          // かんらんしゃ： まわる おおきな わ と ゴンドラ
          var fcx = sx + W / 2, fcy = sy + H * 0.36, R = Math.min(W, H) * 0.46, rot = performance.now() / 6000;
          g.fillStyle = '#e9dcc0'; roundRectPath(g, sx + m, sy + H * 0.72, W - m * 2, H * 0.24, ts * 0.1); g.fill();
          g.fillStyle = 'rgba(30,50,40,0.2)'; g.beginPath(); g.ellipse(fcx + ts * 0.1, sy + H * 0.9, R * 0.8, ts * 0.12, 0, 0, 7); g.fill();
          // あし
          g.strokeStyle = '#8d99ae'; g.lineWidth = Math.max(2, ts * 0.08); g.lineCap = 'round';
          g.beginPath(); g.moveTo(fcx - R * 0.55, sy + H * 0.9); g.lineTo(fcx, fcy); g.lineTo(fcx + R * 0.55, sy + H * 0.9); g.stroke();
          // わ と スポーク
          g.strokeStyle = '#4361ee'; g.lineWidth = Math.max(2, ts * 0.06);
          g.beginPath(); g.arc(fcx, fcy, R, 0, 7); g.stroke();
          g.strokeStyle = 'rgba(67,97,238,0.6)'; g.lineWidth = Math.max(1, ts * 0.025);
          g.beginPath(); g.arc(fcx, fcy, R * 0.55, 0, 7); g.stroke();
          var cols = ['#e63946', '#ffd23f', '#3fa34d', '#ff70a6', '#4cc9f0', '#f4842b', '#8338ec', '#06d6a0'];
          for (var sp2 = 0; sp2 < 8; sp2++) {
            var ang = rot + sp2 * Math.PI / 4, px = fcx + Math.cos(ang) * R, py = fcy + Math.sin(ang) * R;
            g.strokeStyle = 'rgba(67,97,238,0.6)'; g.beginPath(); g.moveTo(fcx, fcy); g.lineTo(px, py); g.stroke();
            // ゴンドラ（いつも したむき）
            g.strokeStyle = '#5b6670'; g.lineWidth = 1; g.beginPath(); g.moveTo(px, py); g.lineTo(px, py + ts * 0.08); g.stroke();
            g.fillStyle = cols[sp2]; roundRectPath(g, px - ts * 0.13, py + ts * 0.08, ts * 0.26, ts * 0.22, ts * 0.06); g.fill();
            g.fillStyle = '#dff3ff'; g.fillRect(px - ts * 0.09, py + ts * 0.12, ts * 0.18, ts * 0.07);
          }
          g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(fcx, fcy, ts * 0.12, 0, 7); g.fill();
          // きっぷうりば
          g.fillStyle = '#ff70a6'; roundRectPath(g, sx + W * 0.1, sy + H * 0.76, ts * 0.5, ts * 0.32, ts * 0.06); g.fill();
          g.fillStyle = '#ffffff'; g.fillRect(sx + W * 0.1 + ts * 0.08, sy + H * 0.8, ts * 0.34, ts * 0.12);
          top = fcy - R - ts * 0.1;
        } else if (kind === 'hospital') {
          g.fillStyle = '#b5e3a7'; roundRectPath(g, sx + m * 0.5, sy + m * 0.5, W - m, H - m, ts * 0.1); g.fill();
          var r4 = drawBlock(g, sx + m * 1.5, sy + m * 1.5, W - m * 3, H * 0.68, ts * 0.95, '#ffffff', '#e8eef2', ts);
          winGrid(g, sx + m * 1.5 + ts * 0.05, r4.wallY + ts * 0.08, W - m * 3 - ts * 0.1, ts * 0.55, 5, 2, '#9fd3f2', ts);
          // あかい 十字（やね と かべ）
          var hx = cx, hy = r4.topY + (H * 0.68) * 0.55 / 2;
          g.fillStyle = '#ffffff'; g.beginPath(); g.arc(hx, hy, ts * 0.22, 0, 7); g.fill();
          g.fillStyle = '#e63946'; g.fillRect(hx - ts * 0.05, hy - ts * 0.16, ts * 0.1, ts * 0.32); g.fillRect(hx - ts * 0.16, hy - ts * 0.05, ts * 0.32, ts * 0.1);
          // いりぐちの ひさし
          var ey = sy + m * 1.5 + H * 0.68;
          g.fillStyle = '#e63946'; roundRectPath(g, cx - ts * 0.3, ey - ts * 0.3, ts * 0.6, ts * 0.1, ts * 0.04); g.fill();
          g.fillStyle = '#cfe9f7'; g.fillRect(cx - ts * 0.18, ey - ts * 0.2, ts * 0.36, ts * 0.2);
          if (!(curBldKey && dispatchActive(curBldKey))) {
            smallCar(g, sx + W * 0.68, sy + H * 0.8, ts * 0.42, ts * 0.22, '#ffffff', ts);
            g.fillStyle = '#e63946'; g.fillRect(sx + W * 0.68 + ts * 0.04, sy + H * 0.8 + ts * 0.09, ts * 0.34, ts * 0.04);
          }
          signBoard(g, sx + W * 0.27, sy + H * 0.86, 'びょういん', '#ffffff', '#e63946', ts, 0.15);
          top = r4.topY;
        } else if (kind === 'police') {
          g.fillStyle = '#c9ced3'; roundRectPath(g, sx + m * 0.5, sy + m * 0.5, W - m, H - m, ts * 0.1); g.fill();
          g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = Math.max(1, ts * 0.03);
          for (var pl = 0; pl < 3; pl++) { g.beginPath(); g.moveTo(sx + W * (0.5 + pl * 0.15), sy + H * 0.76); g.lineTo(sx + W * (0.5 + pl * 0.15), sy + H * 0.95); g.stroke(); }
          var r5 = drawBlock(g, sx + m * 1.5, sy + m * 1.5, W - m * 3, H * 0.62, ts * 0.85, '#e3edf7', '#2f4a8a', ts);
          winGrid(g, sx + m * 1.5 + ts * 0.05, r5.wallY + ts * 0.3, W - m * 3 - ts * 0.1, ts * 0.42, 5, 1, '#9fd3f2', ts);
          g.fillStyle = '#4361ee'; g.fillRect(sx + m * 1.5, r5.wallY, W - m * 3, ts * 0.12);
          // きんいろの バッジ
          var bcx = cx, bcy = r5.wallY + ts * 0.22;
          g.fillStyle = '#ffd23f'; g.beginPath();
          for (var si = 0; si < 10; si++) { var ra = si % 2 ? ts * 0.07 : ts * 0.15, an = -Math.PI / 2 + si * Math.PI / 5; g.lineTo(bcx + Math.cos(an) * ra, bcy + Math.sin(an) * ra); }
          g.closePath(); g.fill(); g.strokeStyle = '#c99700'; g.lineWidth = Math.max(1, ts * 0.02); g.stroke();
          // パトカー
          var pcx = sx + W * 0.66, pcy = sy + H * 0.8;
          if (!(curBldKey && dispatchActive(curBldKey))) {
            smallCar(g, pcx, pcy, ts * 0.46, ts * 0.22, '#ffffff', ts);
            g.fillStyle = '#23272b'; g.fillRect(pcx, pcy + ts * 0.11, ts * 0.46, ts * 0.11);
            g.fillStyle = '#e63946'; g.fillRect(pcx + ts * 0.18, pcy - ts * 0.04, ts * 0.1, ts * 0.06);
          }
          signBoard(g, sx + W * 0.27, sy + H * 0.86, 'けいさつ', '#4361ee', '#ffffff', ts, 0.15);
          top = r5.topY;
        } else if (kind === 'super') {
          // ちゅうしゃじょう＋おおきな おみせ
          g.fillStyle = '#7d8590'; roundRectPath(g, sx + m * 0.5, sy + m * 0.5, W - m, H - m, ts * 0.1); g.fill();
          g.strokeStyle = '#ffffff'; g.lineWidth = Math.max(1, ts * 0.03);
          for (var pk = 0; pk < 5; pk++) { var pxk = sx + W * (0.12 + pk * 0.19); g.beginPath(); g.moveTo(pxk, sy + H * 0.74); g.lineTo(pxk, sy + H * 0.94); g.stroke(); }
          smallCar(g, sx + W * 0.15, sy + H * 0.78, ts * 0.3, ts * 0.17, '#e63946', ts);
          smallCar(g, sx + W * 0.53, sy + H * 0.78, ts * 0.3, ts * 0.17, '#4cc9f0', ts);
          var r6 = drawBlock(g, sx + m * 1.5, sy + m * 1.5, W - m * 3, H * 0.58, ts * 0.62, '#fffaf0', '#dcd3e8', ts);
          var aw = SHOP_STYLE.super.awning;
          awning(g, sx + m * 1.2, r6.wallY + ts * 0.02, W - m * 2.4, ts * 0.16, aw, ts);
          g.fillStyle = '#cfe9f7'; g.fillRect(sx + m * 2.5, r6.wallY + ts * 0.26, W - m * 5, ts * 0.26);
          g.fillStyle = 'rgba(255,255,255,0.5)'; for (var gl = 0; gl < 4; gl++) g.fillRect(sx + m * 2.5 + (W - m * 5) * gl / 4, r6.wallY + ts * 0.26, ts * 0.04, ts * 0.26);
          signBoard(g, cx, r6.topY + (H * 0.58) * 0.55 / 2, '🛒 スーパー', aw, '#ffffff', ts, 0.2);
          top = r6.topY;
        } else if (SHOP_STYLE[kind]) {
          var sh = SHOP_STYLE[kind];
          var r7 = drawBlock(g, sx + W * 0.1, sy + H * 0.36, W * 0.8, H * 0.56, H * 0.42, '#fffaf0', shade(sh.awning, 0.55), ts);
          awning(g, sx + W * 0.06, r7.wallY - ts * 0.01, W * 0.88, ts * 0.15, sh.awning, ts);
          g.fillStyle = '#cfe9f7'; roundRectPath(g, sx + W * 0.16, r7.wallY + ts * 0.17, W * 0.4, ts * 0.21, ts * 0.03); g.fill();
          g.fillStyle = '#8a5a33'; roundRectPath(g, sx + W * 0.62, r7.wallY + ts * 0.15, W * 0.2, ts * 0.27, ts * 0.03); g.fill();
          g.font = Math.round(ts * 0.3) + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
          g.fillText(sh.emoji, cx, r7.topY + ts * 0.02);
          signBoard(g, cx, sy + H * 0.93, sh.label, '#ffffff', '#23405a', ts, 0.13);
          top = r7.topY - ts * 0.15;
        } else if (isStationKind(kind)) {
          top = drawStation(g, sx, sy, W, H, ts, kind === 'station_big');
        } else if (kind === 'garage') {
          top = drawGarage(g, sx, sy, W, H, ts, curBldKey);
        } else {
          top = sy;
        }
        return top;
      }
