      'use strict';
      // しゃこ・でんしゃの え・やま・あさひるよる・ふみきり（もとは index.html の 1つの スクリプト。じゅんばんに よむ）
      /* ---------- しゃこ（しまった でんしゃが なかで やすむ） ----------
         ながい ほうこうに 2ほんの せんろ。おくは やね、てまえは あいていて でんしゃの かおが みえる。
         しまった でんしゃは しゃこの ならび（キーの じゅん）に 2りょうずつ はいる */
      var curBldKey = null; // いま えがいている たてものの キー（しゃこの なかみを えらぶ ため）
      function garageKeys() {
        return Object.keys(buildings).filter(function (k) { return buildings[k].kind === 'garage' && !isUC(buildings[k]); }).sort();
      }
      function storedTrainIdx() {
        var out = [];
        trains.forEach(function (tr, i) { if (tr.stored) out.push(i); });
        return out;
      }
      function garageTrains(k) {
        var gi = garageKeys().indexOf(k);
        if (gi < 0) return [];
        return storedTrainIdx().slice(gi * 2, gi * 2 + 2).map(function (i) { return trains[i]; });
      }
      function drawGarage(g, sx, sy, W, H, ts, bkey) {
        var horiz = W >= H, L = horiz ? W : H, S = horiz ? H : W;
        var inside = bkey ? garageTrains(bkey) : [];
        g.save();
        // よこむきに そろえて えがく（たてむきは 90° まわす）
        if (horiz) g.translate(sx, sy);
        else { g.translate(sx + W, sy); g.rotate(Math.PI / 2); }
        var m = ts * 0.06;
        dropShadow(g, m, m, L - m * 2, S - m * 2, ts * 0.1);
        g.fillStyle = '#c9ced3'; roundRectPath(g, m, m, L - m * 2, S - m * 2, ts * 0.1); g.fill();
        var lane = (S - m * 2) / 2;
        for (var li = 0; li < 2; li++) {
          var ly = m + lane * li;
          g.fillStyle = '#5d6872'; g.fillRect(m * 2, ly + lane * 0.12, L - m * 4, lane * 0.76);
          g.strokeStyle = '#9aa3ab'; g.lineWidth = Math.max(1, ts * 0.03);
          g.beginPath(); g.moveTo(m * 2, ly + lane * 0.3); g.lineTo(L - m * 2, ly + lane * 0.3); g.moveTo(m * 2, ly + lane * 0.7); g.lineTo(L - m * 2, ly + lane * 0.7); g.stroke();
          var tr = inside[li];
          if (tr) {
            var th = lane * 0.86, tw = th * 560 / 168;
            g.save();
            g.beginPath(); g.rect(m * 2, ly, L - m * 4, lane); g.clip();
            try { drawTrainSide(g, L - m * 2 - tw * 0.98, ly + (lane - th) / 2, tw, th, tr, null); } catch (e) {}
            g.restore();
          }
        }
        // おくの やね（なみいた）。てまえ 4わりは あいていて でんしゃが みえる
        var rw = L * 0.58;
        g.fillStyle = '#8796a5'; roundRectPath(g, m, m * 0.4, rw, S - m * 0.8, ts * 0.08); g.fill();
        g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = Math.max(1, ts * 0.025);
        for (var ri = 1; ri < 8; ri++) { var rx = m + rw * ri / 8; g.beginPath(); g.moveTo(rx, m); g.lineTo(rx, S - m); g.stroke(); }
        g.fillStyle = '#5b6b7a'; g.fillRect(m + rw - ts * 0.08, m * 0.4, ts * 0.08, S - m * 0.8);
        g.restore();
        signBoard(g, horiz ? sx + W * 0.3 : sx + W / 2, horiz ? sy + H * 0.5 : sy + H * 0.3, 'しゃこ', '#5b6b7a', '#ffffff', ts, 0.15);
        return sy;
      }
      // デザインの しゃこ： あいた ベイ（d.bays）に、しまった でんしゃの かおを ならべる
      function drawGarageBays(g, sx, sy, ts, bays, bkey) {
        var inside = bkey ? garageTrains(bkey) : [];
        for (var i = 0; i < bays.length && i < inside.length; i++) {
          var b = bays[i], tr = inside[i], bx = sx + b.x * ts, by = sy + b.y * ts, bw = b.w * ts, bh = b.h * ts;
          g.save();
          designRoundRect(g, bx, by + bh * 0.2, bw, bh * 0.8, ts * 0.02); g.clip();
          var sz = Math.min(bw * 0.86, bh * 0.7), fx = bx + (bw - sz) / 2, fy = by + bh - sz - bh * 0.1;
          g.fillStyle = tr.color || '#cccccc'; roundRectPath(g, bx + bw * 0.04, fy + sz * 0.12, bw * 0.92, bh * 0.8 - sz * 0.12 + bh * 0.1, ts * 0.04); g.fill();
          g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(bx + bw * 0.04, by + bh * 0.9, bw * 0.92, bh * 0.1);
          try { g.drawImage(tr.faceCv, fx, fy, sz, sz); } catch (e) {}
          g.fillStyle = '#fff6a8'; g.beginPath(); g.arc(bx + bw * 0.15, fy + sz * 0.92, Math.max(1.5, bw * 0.035), 0, 7); g.arc(bx + bw * 0.85, fy + sz * 0.92, Math.max(1.5, bw * 0.035), 0, 7); g.fill();
          g.restore();
        }
      }
      function awning(g, x, y, w, h, color, ts) {
        var n = Math.max(4, Math.round(w / ts * 5));
        for (var i = 0; i < n; i++) {
          g.fillStyle = i % 2 ? '#ffffff' : color;
          g.beginPath();
          var x0 = x + w * i / n, x1 = x + w * (i + 1) / n;
          g.moveTo(x0, y); g.lineTo(x1, y); g.lineTo(x1, y + h * 0.75);
          g.quadraticCurveTo((x0 + x1) / 2, y + h * 1.25, x0, y + h * 0.75);
          g.closePath(); g.fill();
        }
        g.strokeStyle = shade(color, -0.3); g.lineWidth = Math.max(1, ts * 0.02); g.strokeRect(x, y, w, h * 0.75);
      }
      // えき： ホーム（コンクリート＋きいろい 線）＋ えきしゃ＋ ながい やね。よこむき・たてむき どちらも
      function drawStation(g, sx, sy, W, H, ts, big) {
        var horiz = W >= H, m = ts * 0.06;
        // ホーム
        dropShadow(g, sx + m, sy + m, W - m * 2, H - m * 2, ts * 0.08);
        g.fillStyle = '#d9dde1'; roundRectPath(g, sx + m, sy + m, W - m * 2, H - m * 2, ts * 0.08); g.fill();
        g.strokeStyle = '#aab2b9'; g.lineWidth = Math.max(1, ts * 0.03); g.stroke();
        g.fillStyle = '#ffd23f';
        if (horiz) { g.fillRect(sx + m * 2, sy + m * 1.8, W - m * 4, ts * 0.045); g.fillRect(sx + m * 2, sy + H - m * 1.8 - ts * 0.045, W - m * 4, ts * 0.045); }
        else { g.fillRect(sx + m * 1.8, sy + m * 2, ts * 0.045, H - m * 4); g.fillRect(sx + W - m * 1.8 - ts * 0.045, sy + m * 2, ts * 0.045, H - m * 4); }
        var roofC = big ? '#c8553d' : '#4361ee', wallC = '#fff1d6', cx = sx + W / 2, top;
        if (horiz) {
          // ながい やね（はしらつき）
          var cy0 = sy + H * 0.22, ch = H * 0.36;
          g.fillStyle = '#8d99ae';
          for (var p = 0; p < W / ts * 2; p++) g.fillRect(sx + ts * 0.25 + p * ts * 0.5, cy0 + ch * 0.4, ts * 0.04, ch * 0.75);
          g.fillStyle = shade(roofC, 0.25); roundRectPath(g, sx + m * 1.5, cy0 - ts * 0.08, W - m * 3, ch * 0.5, ts * 0.05); g.fill();
          // えきしゃ
          var bw = big ? W * 0.42 : W * 0.5, r = drawBlock(g, cx - bw / 2, sy + H * 0.18, bw, H * 0.6, ts * (big ? 0.6 : 0.45), wallC, roofC, ts);
          g.fillStyle = '#8a5a33'; g.fillRect(cx - ts * 0.09, r.wallY + ts * (big ? 0.3 : 0.2), ts * 0.18, sy + H * 0.78 - r.wallY - ts * (big ? 0.3 : 0.2));
          winRect(g, cx - bw * 0.36, r.wallY + ts * 0.12, bw * 0.16, ts * 0.13, ts);
          winRect(g, cx + bw * 0.2, r.wallY + ts * 0.12, bw * 0.16, ts * 0.13, ts);
          top = r.topY;
          if (big) {
            // とけいだい
            var tw = ts * 0.34, tr = drawBlock(g, cx - tw / 2, r.topY - ts * 0.05, tw, ts * 0.3, ts * 0.5, '#fff7e8', roofC, ts);
            g.fillStyle = '#ffffff'; g.beginPath(); g.arc(cx, tr.wallY + ts * 0.2, ts * 0.11, 0, 7); g.fill();
            g.strokeStyle = '#23405a'; g.lineWidth = Math.max(1, ts * 0.025); g.stroke();
            g.beginPath(); g.moveTo(cx, tr.wallY + ts * 0.2); g.lineTo(cx, tr.wallY + ts * 0.12); g.moveTo(cx, tr.wallY + ts * 0.2); g.lineTo(cx + ts * 0.06, tr.wallY + ts * 0.2); g.stroke();
            top = tr.topY;
          }
          signBoard(g, cx, r.wallY + ts * 0.02, big ? 'おおきいえき' : 'えき', '#23405a', '#ffffff', ts, 0.15);
        } else {
          var cx0 = sx + W * 0.22, cw = W * 0.56;
          g.fillStyle = '#8d99ae';
          for (var q = 0; q < H / ts * 2; q++) g.fillRect(cx - ts * 0.02, sy + ts * 0.25 + q * ts * 0.5, ts * 0.04, ts * 0.2);
          g.fillStyle = shade(roofC, 0.25); roundRectPath(g, cx0, sy + m * 1.5, cw, H - m * 3, ts * 0.05); g.fill();
          var bh = big ? H * 0.4 : H * 0.48, r2 = drawBlock(g, sx + W * 0.16, sy + H / 2 - bh / 2 + ts * 0.1, W * 0.68, bh, ts * (big ? 0.6 : 0.45), wallC, roofC, ts);
          g.fillStyle = '#8a5a33'; g.fillRect(cx - ts * 0.08, sy + H / 2 + bh / 2 + ts * 0.1 - ts * 0.22, ts * 0.16, ts * 0.22);
          top = r2.topY;
          if (big) {
            var tw2 = ts * 0.32, tr2 = drawBlock(g, cx - tw2 / 2, r2.topY - ts * 0.05, tw2, ts * 0.28, ts * 0.45, '#fff7e8', roofC, ts);
            g.fillStyle = '#ffffff'; g.beginPath(); g.arc(cx, tr2.wallY + ts * 0.18, ts * 0.1, 0, 7); g.fill();
            g.strokeStyle = '#23405a'; g.lineWidth = Math.max(1, ts * 0.025); g.stroke();
            top = tr2.topY;
          }
          signBoard(g, cx, r2.wallY + ts * 0.04, 'えき', '#23405a', '#ffffff', ts, 0.15);
        }
        return top;
      }
      function drawWorker(g, sx, sy, ts, w, now) {
        var cx = sx + ts / 2, cy = sy + ts / 2;
        var bob = Math.sin(now / 220 + w.ph) * ts * 0.02;
        g.fillStyle = 'rgba(25, 50, 30, 0.22)';
        g.beginPath(); g.ellipse(cx + ts * 0.04, cy + ts * 0.36, ts * 0.36, ts * 0.09, 0, 0, 7); g.fill();
        if (LOD) {
          g.fillStyle = w.kind === 'cutter' ? '#f4842b' : w.kind === 'drill' ? '#4361ee' : (w.kind === 'excavator' || w.kind === 'shovel') ? '#ffb703' : '#fb8500';
          g.beginPath(); g.arc(cx, cy, ts * 0.32, 0, 7); g.fill();
          return;
        }
        if (w.kind === 'cutter') {
          // きを きる ひと： きりかぶ ＋ まるた、ヘルメットと オーバーオール、おのを ふる
          var ph = (now / 520 + w.ph) % 1, swing = ph < 0.6 ? -0.9 + ph / 0.6 * 1.9 : 1.0 - (ph - 0.6) / 0.4 * 1.9;
          // きりかぶ と まるた
          g.fillStyle = '#8a5a33'; g.beginPath(); g.ellipse(cx + ts * 0.3, cy + ts * 0.26, ts * 0.13, ts * 0.06, 0, 0, 7); g.fill();
          g.fillStyle = '#a97c50'; g.fillRect(cx + ts * 0.17, cy + ts * 0.14, ts * 0.26, ts * 0.12);
          g.fillStyle = '#e8c89a'; g.beginPath(); g.ellipse(cx + ts * 0.3, cy + ts * 0.14, ts * 0.13, ts * 0.055, 0, 0, 7); g.fill();
          g.strokeStyle = '#c79b63'; g.lineWidth = 1; g.beginPath(); g.ellipse(cx + ts * 0.3, cy + ts * 0.14, ts * 0.07, ts * 0.028, 0, 0, 7); g.stroke();
          g.fillStyle = '#8a5a33'; roundRectPath(g, cx - ts * 0.46, cy + ts * 0.2, ts * 0.32, ts * 0.1, ts * 0.05); g.fill();
          g.fillStyle = '#e8c89a'; g.beginPath(); g.ellipse(cx - ts * 0.14, cy + ts * 0.25, ts * 0.03, ts * 0.05, 0, 0, 7); g.fill();
          var by = cy + bob;
          // あし・ブーツ
          g.fillStyle = '#3d5a80'; g.fillRect(cx - ts * 0.1, by + ts * 0.08, ts * 0.08, ts * 0.18); g.fillRect(cx + ts * 0.02, by + ts * 0.08, ts * 0.08, ts * 0.18);
          g.fillStyle = '#4a3728'; roundRectPath(g, cx - ts * 0.13, by + ts * 0.24, ts * 0.12, ts * 0.06, ts * 0.02); g.fill(); roundRectPath(g, cx + ts * 0.01, by + ts * 0.24, ts * 0.12, ts * 0.06, ts * 0.02); g.fill();
          // からだ（チェックの シャツ＋オーバーオール）
          g.fillStyle = '#e63946'; roundRectPath(g, cx - ts * 0.15, by - ts * 0.14, ts * 0.3, ts * 0.26, ts * 0.07); g.fill();
          g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth = 1;
          g.beginPath(); g.moveTo(cx - ts * 0.15, by - ts * 0.04); g.lineTo(cx + ts * 0.15, by - ts * 0.04); g.moveTo(cx - ts * 0.05, by - ts * 0.14); g.lineTo(cx - ts * 0.05, by + ts * 0.1); g.stroke();
          g.fillStyle = '#3d5a80'; roundRectPath(g, cx - ts * 0.12, by - ts * 0.02, ts * 0.24, ts * 0.16, ts * 0.04); g.fill();
          g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(cx - ts * 0.07, by - ts * 0.0, ts * 0.018, 0, 7); g.arc(cx + ts * 0.07, by - ts * 0.0, ts * 0.018, 0, 7); g.fill();
          // あたま（かお・ヘルメット）
          g.fillStyle = '#ffe0bd'; g.beginPath(); g.arc(cx, by - ts * 0.24, ts * 0.12, 0, 7); g.fill();
          g.fillStyle = '#1d2b22'; g.beginPath(); g.arc(cx - ts * 0.04, by - ts * 0.24, ts * 0.015, 0, 7); g.arc(cx + ts * 0.04, by - ts * 0.24, ts * 0.015, 0, 7); g.fill();
          g.strokeStyle = '#c0392b'; g.lineWidth = Math.max(1, ts * 0.015); g.beginPath(); g.arc(cx, by - ts * 0.21, ts * 0.04, 0.2, Math.PI - 0.2); g.stroke();
          g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(cx, by - ts * 0.28, ts * 0.13, Math.PI, 0); g.fill();
          g.fillRect(cx - ts * 0.16, by - ts * 0.29, ts * 0.32, ts * 0.035);
          g.fillStyle = '#e0aa00'; g.fillRect(cx - ts * 0.015, by - ts * 0.4, ts * 0.03, ts * 0.11);
          // おの（かたから きりかぶへ ふりおろす）
          g.save();
          g.translate(cx + ts * 0.12, by - ts * 0.08); g.rotate(swing);
          g.strokeStyle = '#ffe0bd'; g.lineWidth = ts * 0.06; g.lineCap = 'round';
          g.beginPath(); g.moveTo(0, 0); g.lineTo(ts * 0.08, ts * 0.04); g.stroke();
          g.strokeStyle = '#8a5a33'; g.lineWidth = ts * 0.04;
          g.beginPath(); g.moveTo(ts * 0.04, ts * 0.04); g.lineTo(ts * 0.3, ts * 0.12); g.stroke();
          g.fillStyle = '#c0c8ce';
          g.beginPath(); g.moveTo(ts * 0.25, ts * 0.04); g.lineTo(ts * 0.36, ts * 0.02); g.lineTo(ts * 0.38, ts * 0.2); g.lineTo(ts * 0.27, ts * 0.16); g.closePath(); g.fill();
          g.fillStyle = '#eef2f4'; g.fillRect(ts * 0.35, ts * 0.03, ts * 0.025, ts * 0.16);
          g.restore();
          // きくず（ふりおろした とき）
          if (ph > 0.55 && ph < 0.75) {
            g.fillStyle = '#e8c89a';
            for (var c = 0; c < 4; c++) { var a = -0.5 - c * 0.5, d = ts * (0.08 + (ph - 0.55) * 0.8); g.fillRect(cx + ts * 0.3 + Math.cos(a) * d, cy + ts * 0.12 + Math.sin(a) * d, ts * 0.03, ts * 0.03); }
          }
          return;
        }
        // キャタピラ（くらい ベルト＋ちいさな わ）
        function tracks(x, y, w2, h2) {
          g.fillStyle = '#2f3a42'; roundRectPath(g, x, y, w2, h2, h2 / 2); g.fill();
          g.fillStyle = '#56636e';
          var n = 4, off = (now / 120 + w.ph * 10) % 1;
          for (var i = 0; i < n; i++) { g.beginPath(); g.arc(x + h2 / 2 + (w2 - h2) * i / (n - 1), y + h2 / 2, h2 * 0.3, 0, 7); g.fill(); }
          g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = 1;
          for (var j = 0; j < 7; j++) { var tx = x + w2 * ((j + off) / 7); g.beginPath(); g.moveTo(tx, y + 1); g.lineTo(tx, y + h2 * 0.25); g.stroke(); }
        }
        if (w.kind === 'drill') {
          // ドリルカー： キャタピラ・あおい ほんたい・たての はしらと ぐるぐる まわる ドリル
          var dbase = cy + bob, spin = (now / 90 + w.ph * 10) % 1;
          tracks(cx - ts * 0.38, dbase + ts * 0.12, ts * 0.62, ts * 0.16);
          g.fillStyle = '#4361ee'; roundRectPath(g, cx - ts * 0.36, dbase - ts * 0.12, ts * 0.42, ts * 0.22, ts * 0.05); g.fill();
          g.fillStyle = '#2f49bd'; g.fillRect(cx - ts * 0.36, dbase + ts * 0.02, ts * 0.42, ts * 0.06);
          g.fillStyle = '#bfe6fb'; roundRectPath(g, cx - ts * 0.3, dbase - ts * 0.08, ts * 0.13, ts * 0.1, ts * 0.03); g.fill();
          // たての はしら
          g.fillStyle = '#ffd23f'; g.fillRect(cx + ts * 0.08, dbase - ts * 0.42, ts * 0.07, ts * 0.5);
          g.strokeStyle = '#e0aa00'; g.lineWidth = 1;
          for (var dl = 0; dl < 4; dl++) { g.beginPath(); g.moveTo(cx + ts * 0.08, dbase - ts * 0.4 + dl * ts * 0.12); g.lineTo(cx + ts * 0.15, dbase - ts * 0.34 + dl * ts * 0.12); g.stroke(); }
          // ドリル（したむきの さんかく。しまもようが ながれて まわって みえる）
          var dx0 = cx + ts * 0.3, dy0 = dbase + ts * 0.02, dw = ts * 0.12, dh = ts * 0.26;
          g.strokeStyle = '#5b6670'; g.lineWidth = ts * 0.03; g.beginPath(); g.moveTo(cx + ts * 0.15, dbase - ts * 0.3); g.lineTo(dx0, dbase - ts * 0.3); g.lineTo(dx0, dy0); g.stroke();
          g.save();
          g.beginPath(); g.moveTo(dx0 - dw / 2, dy0); g.lineTo(dx0 + dw / 2, dy0); g.lineTo(dx0, dy0 + dh); g.closePath();
          g.fillStyle = '#c0c8ce'; g.fill(); g.clip();
          g.strokeStyle = '#7d8a96'; g.lineWidth = ts * 0.025;
          for (var ds = -1; ds < 4; ds++) { var yy0 = dy0 + (ds + spin) * dh / 3; g.beginPath(); g.moveTo(dx0 - dw, yy0); g.lineTo(dx0 + dw, yy0 + dh * 0.18); g.stroke(); }
          g.restore();
          // いしの つぶ
          if (spin < 0.5) { g.fillStyle = '#8d99ae'; g.beginPath(); g.arc(dx0 - ts * 0.1, dy0 + dh, ts * 0.03, 0, 7); g.arc(dx0 + ts * 0.1, dy0 + dh * 0.9, ts * 0.025, 0, 7); g.fill(); }
          return;
        }
        if (w.kind === 'excavator' || w.kind === 'shovel') {
          // ほる きかい（ショベルカー）： キャタピラ・うんてんせき・アームと バケット
          var dig = Math.sin(now / 600 + w.ph), base = cy + bob;
          tracks(cx - ts * 0.38, base + ts * 0.12, ts * 0.62, ts * 0.16);
          g.fillStyle = '#e0a100'; g.fillRect(cx - ts * 0.24, base + ts * 0.06, ts * 0.4, ts * 0.07);
          // ほんたい
          g.fillStyle = '#ffb703'; roundRectPath(g, cx - ts * 0.34, base - ts * 0.1, ts * 0.44, ts * 0.18, ts * 0.04); g.fill();
          g.fillStyle = '#e09a00'; g.fillRect(cx - ts * 0.34, base + ts * 0.02, ts * 0.44, ts * 0.06);
          g.fillStyle = '#2f3a42'; roundRectPath(g, cx - ts * 0.36, base - ts * 0.08, ts * 0.08, ts * 0.14, ts * 0.02); g.fill();
          // うんてんせき
          g.fillStyle = '#ffb703'; roundRectPath(g, cx - ts * 0.06, base - ts * 0.32, ts * 0.18, ts * 0.24, ts * 0.04); g.fill();
          g.fillStyle = '#bfe6fb'; roundRectPath(g, cx - ts * 0.03, base - ts * 0.29, ts * 0.12, ts * 0.12, ts * 0.03); g.fill();
          g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(cx - ts * 0.02, base - ts * 0.28, ts * 0.03, ts * 0.1);
          // アーム（ブーム → アーム → バケット）
          var bx0 = cx + ts * 0.12, by0 = base - ts * 0.16;
          var bx1 = cx + ts * 0.36, by1 = base - ts * 0.38 + dig * ts * 0.06;
          var bx2 = cx + ts * 0.5, by2 = base + ts * 0.02 + dig * ts * 0.1;
          g.strokeStyle = '#ffb703'; g.lineWidth = ts * 0.08; g.lineCap = 'round'; g.lineJoin = 'round';
          g.beginPath(); g.moveTo(bx0, by0); g.lineTo(bx1, by1); g.lineTo(bx2, by2); g.stroke();
          g.strokeStyle = '#8d99ae'; g.lineWidth = ts * 0.025;
          g.beginPath(); g.moveTo(bx0 + ts * 0.02, by0 + ts * 0.04); g.lineTo(bx1 - ts * 0.02, by1 + ts * 0.06); g.stroke();
          g.fillStyle = '#5b6670';
          g.beginPath(); g.moveTo(bx2 - ts * 0.08, by2 - ts * 0.02); g.lineTo(bx2 + ts * 0.08, by2 - ts * 0.04); g.lineTo(bx2 + ts * 0.06, by2 + ts * 0.1); g.lineTo(bx2 - ts * 0.04, by2 + ts * 0.1); g.closePath(); g.fill();
          g.fillStyle = '#9aa5ad';
          for (var tth = 0; tth < 3; tth++) g.fillRect(bx2 - ts * 0.035 + tth * ts * 0.035, by2 + ts * 0.1, ts * 0.02, ts * 0.03);
          // つちの つぶ
          if (dig > 0.6) { g.fillStyle = '#8a6a4a'; g.beginPath(); g.arc(bx2, by2 + ts * 0.02, ts * 0.04, 0, 7); g.fill(); }
          // けむり
          var sm = (now / 900 + w.ph) % 1;
          g.fillStyle = 'rgba(120,120,120,' + (0.35 * (1 - sm)).toFixed(2) + ')';
          g.beginPath(); g.arc(cx - ts * 0.32, base - ts * 0.16 - sm * ts * 0.25, ts * (0.04 + sm * 0.06), 0, 7); g.fill();
          return;
        }
        // ブルドーザー： キャタピラ・ほんたい・まえの ブレードで つちを おす
        var push = Math.sin(now / 400 + w.ph) * ts * 0.03, b0 = cy + bob;
        tracks(cx - ts * 0.34, b0 + ts * 0.12, ts * 0.56, ts * 0.16);
        g.fillStyle = '#fb8500'; roundRectPath(g, cx - ts * 0.3, b0 - ts * 0.06, ts * 0.46, ts * 0.18, ts * 0.04); g.fill();
        g.fillStyle = '#d96f00'; g.fillRect(cx - ts * 0.3, b0 + ts * 0.06, ts * 0.46, ts * 0.06);
        g.fillStyle = '#fb8500'; roundRectPath(g, cx - ts * 0.24, b0 - ts * 0.28, ts * 0.2, ts * 0.24, ts * 0.04); g.fill();
        g.fillStyle = '#bfe6fb'; roundRectPath(g, cx - ts * 0.21, b0 - ts * 0.25, ts * 0.14, ts * 0.12, ts * 0.03); g.fill();
        g.fillStyle = '#2f3a42'; g.fillRect(cx + ts * 0.02, b0 - ts * 0.16, ts * 0.04, ts * 0.12);
        // ブレード
        g.strokeStyle = '#5b6670'; g.lineWidth = ts * 0.035;
        g.beginPath(); g.moveTo(cx + ts * 0.12, b0 + ts * 0.02); g.lineTo(cx + ts * 0.3 + push, b0 + ts * 0.08); g.stroke();
        g.fillStyle = '#9aa5ad';
        g.beginPath(); g.moveTo(cx + ts * 0.3 + push, b0 - ts * 0.12); g.quadraticCurveTo(cx + ts * 0.4 + push, b0 + ts * 0.06, cx + ts * 0.32 + push, b0 + ts * 0.26); g.lineTo(cx + ts * 0.26 + push, b0 + ts * 0.26); g.lineTo(cx + ts * 0.26 + push, b0 - ts * 0.12); g.closePath(); g.fill();
        g.fillStyle = '#c3ccd2'; g.fillRect(cx + ts * 0.26 + push, b0 + ts * 0.22, ts * 0.06, ts * 0.04);
        // おされた つち
        g.fillStyle = '#a07a52';
        g.beginPath(); g.ellipse(cx + ts * 0.44 + push, b0 + ts * 0.24, ts * 0.08, ts * 0.05, 0, Math.PI, 0); g.fill();
      }
      // レール： じゃり（バラスト）→ まくらぎ → 2本の レール（ひかる 上めん つき）。
      // かわの うえは はし： 木の 橋げた＋あかい てすり＋みずに うつる かげ と はしら
      function drawRailCell(g, sx, sy, ts, cell, onWater) {
        var cx = sx + ts / 2, cy = sy + ts / 2;
        function ep(side) { return [cx + DX[side] * ts / 2, cy + DY[side] * ts / 2]; }
        var cs = connections(cell);
        var curve = cell.t === 'c', cornerX, cornerY, a0, da;
        if (curve) {
          cornerX = sx + ((cs.indexOf(0) >= 0) ? ts : 0); cornerY = sy + ((cs.indexOf(1) >= 0) ? ts : 0);
          var e0 = ep(cs[0]), e1 = ep(cs[1]);
          a0 = Math.atan2(e0[1] - cornerY, e0[0] - cornerX);
          var a1 = Math.atan2(e1[1] - cornerY, e1[0] - cornerX);
          da = a1 - a0;
          while (da > Math.PI) da -= Math.PI * 2;
          while (da < -Math.PI) da += Math.PI * 2;
        }
        // 帯（じゃり・橋げた）を レールの 形に そって ぬる
        function band(width, color) {
          g.strokeStyle = color; g.lineWidth = width; g.lineCap = 'butt';
          g.beginPath();
          if (curve) g.arc(cornerX, cornerY, ts / 2, a0, a0 + da, da < 0);
          else cs.forEach(function (side) { var e = ep(side); g.moveTo(cx, cy); g.lineTo(e[0], e[1]); });
          g.stroke();
          if (!curve && cs.length > 2) { g.fillStyle = color; g.beginPath(); g.arc(cx, cy, width / 2, 0, 7); g.fill(); }
        }
        if (LOD) { band(ts * 0.6, onWater ? '#c99a6a' : '#b8a78b'); band(ts * 0.16, '#5b6470'); return; }
        if (onWater) {
          // はしらと みずに おちる かげ
          g.fillStyle = 'rgba(20, 60, 90, 0.28)';
          g.beginPath(); g.ellipse(cx + ts * 0.06, cy + ts * 0.14, ts * 0.42, ts * 0.2, 0, 0, 7); g.fill();
          g.fillStyle = '#7d6a55';
          if (!curve && cell.t === 's') {
            if (cell.r % 2 === 0) { g.fillRect(cx - ts * 0.06, cy + ts * 0.22, ts * 0.12, ts * 0.2); }
            else { g.fillRect(cx + ts * 0.26, cy - ts * 0.06, ts * 0.1, ts * 0.22); g.fillRect(cx - ts * 0.36, cy - ts * 0.06, ts * 0.1, ts * 0.22); }
          }
          band(ts * 0.74, '#a5774d');
          band(ts * 0.6, '#c99a6a');
        } else {
          band(ts * 0.62, '#b8a78b');
          band(ts * 0.48, '#cbbd9f');
        }
        // まくらぎ
        g.strokeStyle = onWater ? '#7a4e2d' : '#8a5a33'; g.lineCap = 'butt'; g.lineWidth = ts * 0.085;
        if (curve) {
          for (var i = 0; i < 4; i++) {
            var a = a0 + da * ((i + 0.5) / 4);
            g.beginPath();
            g.moveTo(cornerX + Math.cos(a) * ts * 0.27, cornerY + Math.sin(a) * ts * 0.27);
            g.lineTo(cornerX + Math.cos(a) * ts * 0.73, cornerY + Math.sin(a) * ts * 0.73);
            g.stroke();
          }
        } else {
          cs.forEach(function (side) {
            var e = ep(side), perp = Math.atan2(e[1] - cy, e[0] - cx) + Math.PI / 2, L = ts * 0.23;
            [0.25, 0.75].forEach(function (t) {
              var px = cx + (e[0] - cx) * t, py = cy + (e[1] - cy) * t;
              g.beginPath();
              g.moveTo(px - Math.cos(perp) * L, py - Math.sin(perp) * L);
              g.lineTo(px + Math.cos(perp) * L, py + Math.sin(perp) * L);
              g.stroke();
            });
          });
        }
        // レール（くらい 下地＋あかるい 上めん）
        function rails2(width, color) {
          g.strokeStyle = color; g.lineWidth = width; g.lineCap = 'round';
          if (curve) {
            [ts * 0.38, ts * 0.62].forEach(function (r) {
              g.beginPath(); g.arc(cornerX, cornerY, r, a0, a0 + da, da < 0); g.stroke();
            });
          } else {
            cs.forEach(function (side) {
              var e = ep(side), a = Math.atan2(e[1] - cy, e[0] - cx) + Math.PI / 2, off = ts * 0.12;
              for (var s = -1; s <= 1; s += 2) {
                g.beginPath();
                g.moveTo(cx + Math.cos(a) * off * s, cy + Math.sin(a) * off * s);
                g.lineTo(e[0] + Math.cos(a) * off * s, e[1] + Math.sin(a) * off * s);
                g.stroke();
              }
            });
          }
        }
        rails2(ts * 0.065, '#5b6470');
        rails2(ts * 0.025, '#e2e7eb');
        if (onWater) {
          // あかい てすり
          g.strokeStyle = '#d63d2f'; g.lineWidth = ts * 0.045; g.lineCap = 'round';
          if (curve) {
            [ts * 0.15, ts * 0.85].forEach(function (r) { g.beginPath(); g.arc(cornerX, cornerY, r, a0, a0 + da, da < 0); g.stroke(); });
          } else if (cell.t === 's') {
            var hz = cell.r % 2 === 0;
            g.beginPath();
            if (hz) { g.moveTo(sx, cy - ts * 0.36); g.lineTo(sx + ts, cy - ts * 0.36); g.moveTo(sx, cy + ts * 0.36); g.lineTo(sx + ts, cy + ts * 0.36); }
            else { g.moveTo(cx - ts * 0.36, sy); g.lineTo(cx - ts * 0.36, sy + ts); g.moveTo(cx + ts * 0.36, sy); g.lineTo(cx + ts * 0.36, sy + ts); }
            g.stroke();
          }
        }
        if (cell.t === 'p') {
          var chosen = cell.sw ? switchBranch(cell) : switchStraight(cell);
          var e = ep(chosen), ang = Math.atan2(e[1] - cy, e[0] - cx);
          g.save(); g.translate(cx, cy); g.rotate(ang);
          g.fillStyle = '#ff8a3d';
          g.beginPath();
          g.moveTo(ts * 0.3, 0); g.lineTo(ts * 0.1, -ts * 0.12); g.lineTo(ts * 0.1, ts * 0.12);
          g.closePath(); g.fill();
          g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, ts * 0.09, 0, 7); g.fill();
          g.fillStyle = cell.fix ? '#ff8a3d' : '#2fbf71'; g.beginPath(); g.arc(0, 0, ts * 0.055, 0, 7); g.fill();
          g.restore();
          if (!cell.fix) {
            // こうご： つぎの つぎに いく ほうに うすい しろの やじるし
            var other = cell.sw ? switchStraight(cell) : switchBranch(cell), e2 = ep(other), ang2 = Math.atan2(e2[1] - cy, e2[0] - cx);
            g.save(); g.translate(cx, cy); g.rotate(ang2); g.globalAlpha = 0.6;
            g.fillStyle = '#ffffff';
            g.beginPath(); g.moveTo(ts * 0.3, 0); g.lineTo(ts * 0.1, -ts * 0.12); g.lineTo(ts * 0.1, ts * 0.12); g.closePath(); g.fill();
            g.restore();
          }
        }
      }
      /* ---------- でんしゃの 見た目（マップ・編集画面・ドックで 同じ 側面デザイン） ---------- */
      function bodyPath(g, bx, by, bw, bh, shape) {
        if (shape === 'retro') {
          // レトロ： まるく もりあがった やね
          var rr = bh * 0.14, dm = bh * 0.07;
          g.beginPath();
          g.moveTo(bx + rr, by + dm);
          g.quadraticCurveTo(bx + bw / 2, by - dm, bx + bw - rr, by + dm);
          g.quadraticCurveTo(bx + bw, by + dm, bx + bw, by + dm + rr);
          g.lineTo(bx + bw, by + bh - rr * 0.6);
          g.quadraticCurveTo(bx + bw, by + bh, bx + bw - rr * 0.6, by + bh);
          g.lineTo(bx + rr * 0.6, by + bh);
          g.quadraticCurveTo(bx, by + bh, bx, by + bh - rr * 0.6);
          g.lineTo(bx, by + dm + rr);
          g.quadraticCurveTo(bx, by + dm, bx + rr, by + dm);
          g.closePath();
          return;
        }
        if (shape === 'tram') {
          // ろめんでんしゃ： 上の かどが おおきく まるい
          var tr1 = bh * 0.42, tr2 = bh * 0.1;
          g.beginPath();
          g.moveTo(bx + tr1, by);
          g.lineTo(bx + bw - tr1, by);
          g.quadraticCurveTo(bx + bw, by, bx + bw, by + tr1);
          g.lineTo(bx + bw, by + bh - tr2);
          g.quadraticCurveTo(bx + bw, by + bh, bx + bw - tr2, by + bh);
          g.lineTo(bx + tr2, by + bh);
          g.quadraticCurveTo(bx, by + bh, bx, by + bh - tr2);
          g.lineTo(bx, by + tr1);
          g.quadraticCurveTo(bx, by, bx + tr1, by);
          g.closePath();
          return;
        }
        if (shape === 'sl') {
          // SL（きかんしゃ）： うしろが うんてんしつ、まえが まるい ボイラー
          var c = bh * 0.06;
          g.beginPath();
          g.moveTo(bx + c, by + bh * 0.02);
          g.lineTo(bx + bw * 0.3, by + bh * 0.02);
          g.lineTo(bx + bw * 0.3, by + bh * 0.24);
          g.lineTo(bx + bw - bh * 0.22, by + bh * 0.24);
          g.quadraticCurveTo(bx + bw, by + bh * 0.24, bx + bw, by + bh * 0.46);
          g.lineTo(bx + bw, by + bh - c);
          g.quadraticCurveTo(bx + bw, by + bh, bx + bw - c, by + bh);
          g.lineTo(bx + c, by + bh);
          g.quadraticCurveTo(bx, by + bh, bx, by + bh - c);
          g.lineTo(bx, by + bh * 0.02 + c);
          g.quadraticCurveTo(bx, by + bh * 0.02, bx + c, by + bh * 0.02);
          g.closePath();
          return;
        }
        if (shape === 'longnose' || shape === 'duck' || shape === 'roundnose') {
          var rr2 = bh * 0.12;
          g.beginPath();
          g.moveTo(bx + rr2, by + bh);
          if (shape === 'longnose') {
            // ロングノーズ： うしろから ながく ほそく のびる するどい 鼻
            g.lineTo(bx + bw * 0.985, by + bh);
            g.quadraticCurveTo(bx + bw * 1.005, by + bh, bx + bw, by + bh * 0.88);
            g.quadraticCurveTo(bx + bw * 0.95, by + bh * 0.5, bx + bw * 0.6, by + bh * 0.13);
            g.quadraticCurveTo(bx + bw * 0.48, by, bx + bw * 0.32, by);
          } else if (shape === 'duck') {
            // かものはし： ひらたく ひろがった 鼻
            g.lineTo(bx + bw * 0.97, by + bh);
            g.quadraticCurveTo(bx + bw * 1.01, by + bh, bx + bw, by + bh * 0.8);
            g.quadraticCurveTo(bx + bw * 0.97, by + bh * 0.62, bx + bw * 0.86, by + bh * 0.52);
            g.quadraticCurveTo(bx + bw * 0.74, by + bh * 0.42, bx + bw * 0.66, by + bh * 0.12);
            g.quadraticCurveTo(bx + bw * 0.6, by, bx + bw * 0.46, by);
          } else {
            // まるはな： みじかくて まるい 鼻
            g.lineTo(bx + bw * 0.9, by + bh);
            g.quadraticCurveTo(bx + bw, by + bh, bx + bw, by + bh * 0.7);
            g.quadraticCurveTo(bx + bw, by + bh * 0.22, bx + bw * 0.8, by + bh * 0.08);
            g.quadraticCurveTo(bx + bw * 0.74, by, bx + bw * 0.62, by);
          }
          g.lineTo(bx + rr2, by);
          g.quadraticCurveTo(bx, by, bx, by + rr2);
          g.lineTo(bx, by + bh - rr2);
          g.quadraticCurveTo(bx, by + bh, bx + rr2, by + bh);
          g.closePath();
          return;
        }
        if (shape !== 'bullet') {
          roundRectPath(g, bx, by, bw, bh, shape === 'round' ? bh * 0.5 : shape === 'square' ? bh * 0.05 : bh * 0.16);
          return;
        }
        // しんかんせん風： まえが ななめに ながい 鼻
        var r = bh * 0.12;
        g.beginPath();
        g.moveTo(bx + r, by + bh);
        g.lineTo(bx + bw * 0.97, by + bh);
        g.quadraticCurveTo(bx + bw, by + bh, bx + bw, by + bh * 0.82);
        g.quadraticCurveTo(bx + bw * 0.99, by + bh * 0.34, bx + bw * 0.66, by + bh * 0.10);
        g.quadraticCurveTo(bx + bw * 0.55, by, bx + bw * 0.4, by);
        g.lineTo(bx + r, by);
        g.quadraticCurveTo(bx, by, bx, by + r);
        g.lineTo(bx, by + bh - r);
        g.quadraticCurveTo(bx, by + bh, bx + r, by + bh);
        g.closePath();
      }
      // かたちごとの かざり（車体を ぬった あとに える）。サムネイルでも おなじ ものを つかう
      function drawShapeExtras(g, bx, by, bw, bh, shape, color) {
        var col = /^#[0-9a-f]{6}$/i.test(color) ? color : '#e63946';
        if (shape === 'retro') {
          g.save(); bodyPath(g, bx, by, bw, bh, shape); g.clip();
          g.fillStyle = shade(col, 0.6); g.fillRect(bx - 2, by + bh * 0.62, bw + 4, bh * 0.4);
          g.fillStyle = shade(col, -0.25); g.fillRect(bx - 2, by + bh * 0.6, bw + 4, bh * 0.035);
          g.fillStyle = 'rgba(0,0,0,0.22)';
          for (var i = 0; i < 16; i++) { g.beginPath(); g.arc(bx + bw * (0.03 + i * 0.063), by + bh * 0.67, Math.max(0.8, bh * 0.014), 0, 7); g.fill(); }
          g.restore();
        } else if (shape === 'tram') {
          g.save(); bodyPath(g, bx, by, bw, bh, shape); g.clip();
          g.fillStyle = shade(col, 0.7); g.fillRect(bx - 2, by - 2, bw + 4, bh * 0.2);
          g.restore();
          // いきさきの まど（やねの まえ）
          g.fillStyle = '#23272b'; roundRectPath(g, bx + bw * 0.42, by - bh * 0.1, bw * 0.16, bh * 0.11, bh * 0.03); g.fill();
          g.fillStyle = '#ffd23f'; g.fillRect(bx + bw * 0.44, by - bh * 0.08, bw * 0.12, bh * 0.07);
        } else if (shape === 'sl') {
          var dark = shade(col, -0.45);
          // えんとつ・ドーム
          g.fillStyle = dark;
          g.fillRect(bx + bw * 0.845, by - bh * 0.06, bw * 0.06, bh * 0.32);
          roundRectPath(g, bx + bw * 0.83, by - bh * 0.12, bw * 0.09, bh * 0.08, bh * 0.02); g.fill();
          g.fillStyle = col;
          g.beginPath(); g.ellipse(bx + bw * 0.58, by + bh * 0.25, bw * 0.05, bh * 0.12, 0, Math.PI, 0); g.fill();
          g.beginPath(); g.ellipse(bx + bw * 0.44, by + bh * 0.25, bw * 0.035, bh * 0.08, 0, Math.PI, 0); g.fill();
          g.fillStyle = '#ffd23f';
          g.beginPath(); g.ellipse(bx + bw * 0.58, by + bh * 0.14, bw * 0.012, bh * 0.02, 0, 0, 7); g.fill();
          // ボイラーの おび（きんいろ）
          g.strokeStyle = 'rgba(255,210,63,0.85)'; g.lineWidth = Math.max(1, bh * 0.025);
          [0.4, 0.52, 0.66].forEach(function (fx) { g.beginPath(); g.moveTo(bx + bw * fx, by + bh * 0.26); g.lineTo(bx + bw * fx, by + bh * 0.82); g.stroke(); });
          // うんてんしつの まど と やね
          g.fillStyle = dark; g.fillRect(bx - bw * 0.01, by - bh * 0.02, bw * 0.32, bh * 0.07);
          g.fillStyle = '#ffe9a8'; roundRectPath(g, bx + bw * 0.08, by + bh * 0.16, bw * 0.12, bh * 0.26, bh * 0.04); g.fill();
          g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = Math.max(1, bh * 0.02); g.stroke();
          // あかい だいわく と はいしょうき（まえの とげとげ）
          g.fillStyle = '#c0392b'; g.fillRect(bx + bw * 0.02, by + bh * 0.86, bw * 0.96, bh * 0.08);
          g.fillStyle = '#7d8590';
          g.beginPath(); g.moveTo(bx + bw * 0.97, by + bh * 0.86); g.lineTo(bx + bw * 1.04, by + bh * 1.04); g.lineTo(bx + bw * 0.93, by + bh * 1.04); g.closePath(); g.fill();
          // ヘッドライト
          g.fillStyle = '#fff3a6'; g.beginPath(); g.arc(bx + bw * 0.87, by + bh * 0.3, bh * 0.05, 0, 7); g.fill();
          g.strokeStyle = 'rgba(0,0,0,0.4)'; g.lineWidth = Math.max(1, bh * 0.015); g.stroke();
        }
      }
      // まんなかの しゃりょう（かおなし）の かたち
      function middleShape(s) { return isBulletLike(s) ? 'normal' : s === 'sl' ? 'retro' : (s || 'normal'); }
      // あたらしい しんかんせん なかまの 前面（まどガラス＋ライトの おび）。車体の かたちで きりぬくので 鼻の 線に そう
      var NOSE_DESIGN = {
        longnose: { g: [0.54, 0.84, 0.07, 0.4], l: [0.72, 0.66, 0.07] },
        duck: { g: [0.6, 0.86, 0.06, 0.46], l: [0.8, 0.6, 0.08] },
        roundnose: { g: [0.66, 0.92, 0.08, 0.5], l: [0.84, 0.64, 0.1] }
      };
      function drawNoseDesign(g, bx, by, bw, bh, shape) {
        var d = NOSE_DESIGN[shape];
        if (!d) return;
        g.save();
        bodyPath(g, bx, by, bw, bh, shape); g.clip();
        var gx0 = bx + bw * d.g[0], gx1 = bx + bw * 1.05, gy0 = by + bh * d.g[2], gy1 = by + bh * d.g[3];
        g.fillStyle = '#142a40';
        roundRectPath(g, gx0, gy0, gx1 - gx0, gy1 - gy0, bh * 0.12); g.fill();
        g.fillStyle = 'rgba(185,228,255,0.55)';
        g.beginPath(); g.moveTo(gx0 + bw * 0.03, gy1); g.lineTo(gx0 + bw * 0.1, gy0); g.lineTo(gx0 + bw * 0.15, gy0); g.lineTo(gx0 + bw * 0.08, gy1); g.closePath(); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.3)';
        g.beginPath(); g.moveTo(gx0 + bw * 0.18, gy1); g.lineTo(gx0 + bw * 0.24, gy0); g.lineTo(gx0 + bw * 0.28, gy0); g.lineTo(gx0 + bw * 0.22, gy1); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(0,0,0,0.45)'; g.lineWidth = Math.max(1.2, bh * 0.03);
        var pil = bx + bw * (d.g[0] + d.g[1]) / 2;
        g.beginPath(); g.moveTo(pil, gy0 + bh * 0.04); g.lineTo(pil, gy1 - bh * 0.04); g.stroke();
        var lx0 = bx + bw * d.l[0], ly = by + bh * d.l[1], lh = bh * d.l[2];
        g.fillStyle = 'rgba(255,244,170,0.38)'; roundRectPath(g, lx0 - bw * 0.02, ly - lh * 0.4, bw * 0.4, lh * 1.8, lh); g.fill();
        g.fillStyle = '#fff3a6'; roundRectPath(g, lx0, ly, bw * 0.4, lh, lh / 2); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.85)'; roundRectPath(g, lx0 + bw * 0.02, ly + lh * 0.25, bw * 0.38, lh * 0.5, lh / 4); g.fill();
        if (shape === 'roundnose') {
          g.fillStyle = 'rgba(255,255,255,0.28)'; g.beginPath(); g.ellipse(bx + bw * 0.93, by + bh * 0.82, bw * 0.03, bh * 0.08, 0, 0, 7); g.fill();
        }
        g.restore();
      }
      function drawPantograph(g, cx, by, bw, bh) {
        var w1 = bw * 0.055, h1 = bh * 0.27;
        g.strokeStyle = '#37474f'; g.lineWidth = Math.max(1.4, bh * 0.035); g.lineCap = 'round';
        g.beginPath();
        g.moveTo(cx - w1, by); g.lineTo(cx + w1, by - h1);
        g.moveTo(cx + w1, by); g.lineTo(cx - w1, by - h1);
        g.moveTo(cx - w1 * 1.3, by - h1); g.lineTo(cx + w1 * 1.3, by - h1);
        g.stroke();
        g.fillStyle = '#37474f';
        g.fillRect(cx - w1, by - bh * 0.03, w1 * 2, bh * 0.035);
        g.fillStyle = '#90a4ae';
        g.fillRect(cx - w1 * 1.5, by - h1 - bh * 0.02, w1 * 3, bh * 0.03);
        g.fillStyle = '#546e7a';
        g.fillRect(cx - w1 * 1.2, by - bh * 0.06, w1 * 2.4, bh * 0.035);
      }
      // しんかんせん専用の 前面デザイン（デフォルトで 車体に 組み込み・スタンプ不要）：
      // 流線形の 鼻に そった 暗い大きな 前面ガラス＋その下の 光の帯（ヘッドライト帯）。
      // 形が bullet のときだけ drawTrainSide から 常に 呼ばれる
      function drawBulletNose(g, bx, by, bw, bh) {
        g.save();
        bodyPath(g, bx, by, bw, bh, 'bullet'); g.clip();
        // --- 暗い大きな 前面ガラス： 鼻の カーブに 沿わせて ななめに 大きく ---
        var gx0 = bx + bw * 0.635, gx1 = bx + bw * 1.01;
        var gy0 = by + bh * 0.10, gy1 = by + bh * 0.60, gym = by + bh * 0.35;
        g.beginPath();
        g.moveTo(gx0, gy0 + bh * 0.10);
        g.lineTo(bx + bw * 0.80, gy0);
        g.quadraticCurveTo(gx1, gy0 + bh * 0.10, gx1, gym);
        g.quadraticCurveTo(gx1, gy1 - bh * 0.08, bx + bw * 0.82, gy1);
        g.lineTo(gx0, gy1 - bh * 0.05);
        g.quadraticCurveTo(gx0 - bw * 0.025, gym, gx0, gy0 + bh * 0.10);
        g.closePath();
        g.fillStyle = '#142a40'; g.fill();
        g.lineWidth = Math.max(1.2, bh * 0.028); g.strokeStyle = 'rgba(0,0,0,0.38)'; g.stroke();
        // ガラスの てかり（ななめの 明るい 帯 2本）
        g.save();
        g.clip();
        g.fillStyle = 'rgba(185,228,255,0.62)';
        g.beginPath();
        g.moveTo(gx0 + bw * 0.03, gy1); g.lineTo(gx0 + bw * 0.115, gy0); g.lineTo(gx0 + bw * 0.165, gy0); g.lineTo(gx0 + bw * 0.08, gy1);
        g.closePath(); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.55)';
        g.beginPath();
        g.moveTo(gx0 + bw * 0.19, gy1); g.lineTo(gx0 + bw * 0.26, gy0 + bh * 0.10); g.lineTo(gx1, gy0 + bh * 0.16); g.lineTo(gx1, gy1 - bh * 0.14); g.lineTo(gx0 + bw * 0.235, gy1);
        g.closePath(); g.fill();
        g.restore();
        // ガラス中央の 柱（左右 2枚ガラスの 境目）
        g.strokeStyle = 'rgba(0,0,0,0.45)'; g.lineWidth = Math.max(1.2, bh * 0.03);
        g.beginPath(); g.moveTo(bx + bw * 0.815, gy0 + bh * 0.04); g.lineTo(bx + bw * 0.815, gy1 - bh * 0.04); g.stroke();
        // --- 光の帯： ガラスの すぐ下を 鼻先まで 流れる 細長い ライト帯 ---
        var ly0 = by + bh * 0.665, ly1 = by + bh * 0.755;
        // ほのかな 光のにじみ
        g.fillStyle = 'rgba(255,244,170,0.38)';
        g.beginPath();
        g.moveTo(bx + bw * 0.66, ly0 - bh * 0.035);
        g.lineTo(bx + bw * 0.90, ly0 - bh * 0.02);
        g.quadraticCurveTo(bx + bw * 1.005, ly0 + bh * 0.03, bx + bw * 1.005, ly1 - bh * 0.02);
        g.quadraticCurveTo(bx + bw * 0.90, ly1 + bh * 0.02, bx + bw * 0.66, ly1 + bh * 0.03);
        g.quadraticCurveTo(bx + bw * 0.635, (ly0 + ly1) / 2, bx + bw * 0.66, ly0 - bh * 0.035);
        g.closePath(); g.fill();
        // ライト帯 本体（先端へ 向かって 少し 細くなる 流線形）
        g.beginPath();
        g.moveTo(bx + bw * 0.665, ly0);
        g.lineTo(bx + bw * 0.905, ly0 + bh * 0.008);
        g.quadraticCurveTo(bx + bw * 1.0, ly0 + bh * 0.028, bx + bw * 1.0, (ly0 + ly1) / 2);
        g.quadraticCurveTo(bx + bw * 1.0, ly1 - bh * 0.028, bx + bw * 0.905, ly1 - bh * 0.008);
        g.lineTo(bx + bw * 0.665, ly1);
        g.quadraticCurveTo(bx + bw * 0.645, (ly0 + ly1) / 2, bx + bw * 0.665, ly0);
        g.closePath();
        g.fillStyle = '#fff3a6'; g.fill();
        g.lineWidth = Math.max(1, bh * 0.02); g.strokeStyle = 'rgba(160,120,0,0.45)'; g.stroke();
        // ライトの 芯（明るい 白）
        g.fillStyle = 'rgba(255,255,255,0.85)';
        g.beginPath();
        g.moveTo(bx + bw * 0.70, ly0 + bh * 0.022);
        g.lineTo(bx + bw * 0.92, ly0 + bh * 0.026);
        g.quadraticCurveTo(bx + bw * 0.985, ly0 + bh * 0.04, bx + bw * 0.985, (ly0 + ly1) / 2);
        g.quadraticCurveTo(bx + bw * 0.985, ly1 - bh * 0.04, bx + bw * 0.92, ly1 - bh * 0.026);
        g.lineTo(bx + bw * 0.70, ly1 - bh * 0.022);
        g.quadraticCurveTo(bx + bw * 0.685, (ly0 + ly1) / 2, bx + bw * 0.70, ly0 + bh * 0.022);
        g.closePath(); g.fill();
        g.restore();
      }
      // スタンプ 1つを えがく。p は {x,y}（車体の わりあい・スタンプの 中心）
      function drawOneStamp(g, bx, by, bw, bh, type, p, winShape) {
        var cx = bx + p.x * bw, cy = by + p.y * bh;
        if (type === 'roof') { drawPantograph(g, cx, cy + bh * 0.135, bw, bh); return; }
        if (type === 'win') {
          var ws = winShape || 'rect';
          var ww = bw * 0.15, wh = bh * 0.36;
          if (ws === 'tall') { ww *= 0.62; wh *= 1.15; }
          else if (ws === 'wide') { ww *= 1.7; wh *= 0.82; }
          else if (ws === 'round') { ww = wh = bh * 0.34; }
          var wx = cx - ww / 2, wy = cy - wh / 2, fb = bh * 0.02;
          // まどの かたちの パス（わく用に すこし ふくらませる ことも できる）
          var winPath = function (pad) {
            if (ws === 'round') { g.beginPath(); g.ellipse(cx, cy, ww / 2 + pad, wh / 2 + pad, 0, 0, 7); return; }
            if (ws === 'arch') {
              var ar = ww / 2 + pad;
              g.beginPath();
              g.moveTo(wx - pad, wy + wh + pad); g.lineTo(wx - pad, wy + ar);
              g.arc(cx, wy + ar, ar, Math.PI, 0);
              g.lineTo(wx + ww + pad, wy + wh + pad); g.closePath();
              return;
            }
            roundRectPath(g, wx - pad, wy - pad, ww + pad * 2, wh + pad * 2, (ws === 'wide' ? bh * 0.08 : bh * 0.06) + pad);
          };
          g.fillStyle = 'rgba(20,40,60,0.55)';
          winPath(fb); g.fill();
          g.fillStyle = '#bfe6fb';
          winPath(0); g.fill();
          g.save(); winPath(0); g.clip();
          g.fillStyle = '#93cdee'; g.fillRect(wx, wy + wh * 0.62, ww, wh * 0.38);
          g.fillStyle = 'rgba(255,255,255,0.7)';
          g.beginPath(); g.moveTo(wx + ww * 0.1, wy + wh); g.lineTo(wx + ww * 0.45, wy); g.lineTo(wx + ww * 0.65, wy); g.lineTo(wx + ww * 0.3, wy + wh); g.closePath(); g.fill();
          g.restore();
          return;
        }
        if (type === 'door') {
          var dw = bw * 0.12, dh = bh * 0.78, dx = cx - dw / 2, dy = cy - dh / 2;
          g.fillStyle = 'rgba(0,0,0,0.16)';
          roundRectPath(g, dx, dy, dw, dh, bh * 0.04); g.fill();
          g.lineWidth = Math.max(1, bh * 0.02); g.strokeStyle = 'rgba(0,0,0,0.28)'; g.stroke();
          g.fillStyle = '#dff3ff';
          roundRectPath(g, dx + dw * 0.18, dy + dh * 0.08, dw * 0.64, dh * 0.3, bh * 0.03); g.fill();
          g.strokeStyle = 'rgba(0,0,0,0.2)';
          g.beginPath(); g.moveTo(dx + dw / 2, dy + dh * 0.44); g.lineTo(dx + dw / 2, dy + dh); g.stroke();
          g.fillStyle = 'rgba(255,255,255,0.75)';
          g.fillRect(dx + dw * 0.32, dy + dh * 0.55, dw * 0.1, dh * 0.12);
          g.fillRect(dx + dw * 0.58, dy + dh * 0.55, dw * 0.1, dh * 0.12);
          return;
        }
        // しゃりん＝ほんものの でんしゃの「だいしゃ（台車）」： わく＋ちいさい 車輪 2つ＋じくばこ＋ばね
        var u = bh, wr = u * 0.115, wb = u * 0.25;       // 車輪の はんけい・車輪の あいだ
        var fy = cy - u * 0.02, fw = wb * 2 + wr * 2.3, fh = u * 0.1;
        // まんなかの ささえ（車体に つながる）
        g.fillStyle = '#2f3a42';
        g.fillRect(cx - u * 0.09, fy - u * 0.1, u * 0.18, u * 0.12);
        // しゃりん（うしろ側の わくより 先に）
        [-1, 1].forEach(function (s) {
          var wx = cx + s * wb, wy = cy + u * 0.06;
          g.fillStyle = '#1e272c';
          g.beginPath(); g.arc(wx, wy, wr, 0, 7); g.fill();
          g.fillStyle = '#9aa7ae';
          g.beginPath(); g.arc(wx, wy, wr * 0.8, 0, 7); g.fill();
          g.fillStyle = '#6f7c84';
          g.beginPath(); g.arc(wx, wy, wr * 0.55, 0, 7); g.fill();
          g.fillStyle = '#c9d3d8';
          g.beginPath(); g.arc(wx, wy, wr * 0.22, 0, 7); g.fill();
          g.fillStyle = 'rgba(255,255,255,0.35)';
          g.beginPath(); g.arc(wx - wr * 0.3, wy - wr * 0.32, wr * 0.22, 0, 7); g.fill();
        });
        // だいしゃの わく（なかが すこし へこんだ かたち）
        g.fillStyle = '#3a464e';
        g.beginPath();
        g.moveTo(cx - fw / 2, fy - fh / 2);
        g.lineTo(cx + fw / 2, fy - fh / 2);
        g.lineTo(cx + fw / 2 - u * 0.02, fy + fh / 2);
        g.lineTo(cx + wb * 0.45, fy + fh / 2);
        g.quadraticCurveTo(cx, fy + fh * 1.3, cx - wb * 0.45, fy + fh / 2);
        g.lineTo(cx - fw / 2 + u * 0.02, fy + fh / 2);
        g.closePath(); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.18)';
        g.fillRect(cx - fw / 2 + u * 0.01, fy - fh / 2, fw - u * 0.02, fh * 0.22);
        // じくばこ（車輪の まんなか）と ばね
        [-1, 1].forEach(function (s) {
          var ax = cx + s * wb, ay = cy + u * 0.06;
          g.fillStyle = '#4b5860';
          roundRectPath(g, ax - u * 0.045, ay - u * 0.045, u * 0.09, u * 0.08, u * 0.015); g.fill();
          g.fillStyle = '#d0d7db';
          g.beginPath(); g.arc(ax, ay - u * 0.005, u * 0.018, 0, 7); g.fill();
          g.strokeStyle = '#c0841f'; g.lineWidth = Math.max(1, u * 0.018); g.lineCap = 'round';
          g.beginPath();
          var sx0 = ax, sTop = fy - fh / 2 - u * 0.01, sBot = fy + fh / 2;
          for (var c = 0; c <= 4; c++) { var yy = sTop + (sBot - sTop) * c / 4; var xx = sx0 + (c % 2 ? u * 0.025 : -u * 0.025); if (c === 0) g.moveTo(xx, yy); else g.lineTo(xx, yy); }
          g.stroke();
        });
        // ブレーキの はこ（わくの まんなか下）
        g.fillStyle = '#56636e';
        g.fillRect(cx - u * 0.04, fy + fh * 0.4, u * 0.08, u * 0.05);
      }
      // 側面デザイン本体： bx,by は 車体の 左上、bw,bh は 車体の 幅と 高さ。やね装備は 上に、車輪は 下に はみだす
      function drawTrainSide(g, bx, by, bw, bh, tr, opts) {
        var parts = tr.parts || normalizeParts(null);
        var middle = !!(opts && opts.middle);
        var shape = middle ? middleShape(tr.shape) : (tr.shape || 'normal');
        // かげ
        g.fillStyle = 'rgba(0,0,0,0.15)';
        bodyPath(g, bx + bw * 0.012, by + bh * 0.05, bw, bh, shape); g.fill();
        // 床下の きき（くらい はこ）： 車輪の うしろに ちらっと みえる
        g.fillStyle = '#3a454f';
        roundRectPath(g, bx + bw * 0.06, by + bh * 0.9, bw * 0.88, bh * 0.16, bh * 0.04); g.fill();
        g.fillStyle = '#56636e';
        for (var ub = 0; ub < 3; ub++) g.fillRect(bx + bw * (0.3 + ub * 0.14), by + bh * 0.98, bw * 0.08, bh * 0.07);
        // 車体
        g.fillStyle = tr.color;
        bodyPath(g, bx, by, bw, bh, shape); g.fill();
        // 立体かん： やねの ふち・上の ひかり・下の かげ（車体の かたちで クリップ）
        g.save();
        bodyPath(g, bx, by, bw, bh, shape); g.clip();
        var bcol = /^#[0-9a-f]{6}$/i.test(tr.color) ? tr.color : '#e63946';
        g.fillStyle = shade(bcol, -0.18); g.fillRect(bx - 2, by - 2, bw + 4, bh * 0.08 + 2);
        g.fillStyle = 'rgba(255,255,255,0.26)'; g.fillRect(bx - 2, by + bh * 0.08, bw + 4, bh * 0.07);
        g.fillStyle = 'rgba(255,255,255,0.10)'; g.fillRect(bx - 2, by + bh * 0.15, bw + 4, bh * 0.12);
        g.fillStyle = 'rgba(0,0,0,0.13)'; g.fillRect(bx - 2, by + bh * 0.86, bw + 4, bh * 0.16);
        g.restore();
        g.lineWidth = Math.max(1.4, bh * 0.03); g.strokeStyle = 'rgba(0,0,0,0.3)';
        bodyPath(g, bx, by, bw, bh, shape); g.stroke();
        drawShapeExtras(g, bx, by, bw, bh, shape, tr.color);
        // よこライン（流線形の 帯）。前＝右（顔側）、後ろ＝左。車体のかたちで クリップして はみ出さない
        var stripe = tr.stripe ? normalizeStripe(tr.stripe) : null;
        if (stripe && stripe.n > 0) {
          g.save();
          bodyPath(g, bx, by, bw, bh, shape); g.clip();
          var zTop = by + bh * 0.60, zBot = by + bh * 0.90, zH = zBot - zTop;
          var gap = zH * 0.20, bandH = (zH - gap * (stripe.n - 1)) / stripe.n;
          g.fillStyle = stripe.color;
          for (var si = 0; si < stripe.n; si++) {
            var cyB = zTop + bandH / 2 + si * (bandH + gap);
            var wMul = stripe.w === 1 ? 0.45 : stripe.w === 2 ? 0.7 : 1;
            var tMid = bandH * 0.85 * wMul, tRear = tMid, tFront = tMid, shp = stripe.shape;
            if (shp === 'flare') { tRear = tMid * 2.1; tFront = tMid * 0.3; }
            else if (shp === 'reverse') { tRear = tMid * 0.3; tFront = tMid * 2.1; }
            if (shp === 'wave' || shp === 'zigzag' || shp === 'swoosh') {
              // なみなみ・ギザギザ・ぐいっ： まんなかの せんを ずらしながら おびを かく
              var amp = shp === 'swoosh' ? 0 : Math.max(tMid * 0.7, bh * 0.025), per = bw / 4, N = 48, top = [], bot = [];
              for (var q = 0; q <= N; q++) {
                var qx = bx - 1 + (bw + 2) * q / N, ph = (qx - bx) / per, off;
                if (shp === 'wave') off = Math.sin(ph * Math.PI * 2) * amp;
                else if (shp === 'zigzag') { var fr = ph - Math.floor(ph); off = (fr < 0.5 ? fr * 4 - 1 : 3 - fr * 4) * amp; }
                else { var u = (qx - bx) / bw; off = -Math.pow(Math.max(0, u), 2.2) * zH * 1.6; }
                var th = shp === 'swoosh' ? tMid * (1 + (qx - bx) / bw * 0.6) : tMid;
                top.push([qx, cyB + off - th / 2]); bot.push([qx, cyB + off + th / 2]);
              }
              g.beginPath(); g.moveTo(top[0][0], top[0][1]);
              for (q = 1; q < top.length; q++) g.lineTo(top[q][0], top[q][1]);
              for (q = bot.length - 1; q >= 0; q--) g.lineTo(bot[q][0], bot[q][1]);
              g.closePath(); g.fill();
            } else if (shp === 'dash') {
              // てんてん： みじかい おびを ならべる
              var seg = bw / 9;
              for (var dx2 = bx + seg * 0.3; dx2 < bx + bw; dx2 += seg * 1.5) { roundRectPath(g, dx2, cyB - tMid / 2, seg, tMid, Math.min(tMid / 2, seg / 2)); g.fill(); }
            } else if (shp === 'edge') {
              // ふちどり： おびの ふちだけ
              g.strokeStyle = stripe.color; g.lineWidth = Math.max(1.5, tMid * 0.28);
              g.strokeRect(bx - 4, cyB - tMid / 2, bw + 8, tMid);
            } else {
              g.beginPath();
              g.moveTo(bx - 1, cyB - tRear / 2);
              g.lineTo(bx + bw + 1, cyB - tFront / 2);
              g.lineTo(bx + bw + 1, cyB + tFront / 2);
              g.lineTo(bx - 1, cyB + tRear / 2);
              g.closePath(); g.fill();
            }
          }
          g.restore();
        }
        // パンタグラフ・まど・ドア（スタンプ。グリッドに スナップした 座標で えがく）
        parts.roof.forEach(function (p) { drawOneStamp(g, bx, by, bw, bh, 'roof', p); });
        parts.win.forEach(function (p) { drawOneStamp(g, bx, by, bw, bh, 'win', p, tr.winShape); });
        parts.door.forEach(function (p) { drawOneStamp(g, bx, by, bw, bh, 'door', p); });
        // しんかんせんの 前面デザインは デフォルトで 組み込み（スタンプ不要・形を えらぶだけで 最初から 付いている）
        if (shape === 'bullet') drawBulletNose(g, bx, by, bw, bh);
        else if (isBulletLike(shape)) drawNoseDesign(g, bx, by, bw, bh, shape);
        // しゃりん（スタンプ）
        parts.wheel.forEach(function (p) { drawOneStamp(g, bx, by, bw, bh, 'wheel', p); });
        // かおの まど（先頭・固定エリア。スタンプでは さわれない）。かおは いちばん 手前（最前面）に えがく。
        // まどより すこし 大きく はみ出してよく、たてよこ比は 元の かお（正方形）のまま たもつ：
        // 引き伸ばさず、はみ出す分は 端を 切り取って（cover）えがくので、どこでも 顔が 潰れたり 伸びたりしない
        var frF = faceRectFrac(shape);
        // まんなかの しゃりょうは かおの かわりに まどを ひとつ
        if (middle) { drawOneStamp(g, bx, by, bw, bh, 'win', { x: (frF.x0 + frF.x1) / 2, y: 0.36 }, tr.winShape); return; }
        var fw0 = bw * (frF.x1 - frF.x0), fh0 = bh * (frF.y1 - frF.y0);
        var fcx = bx + bw * (frF.x0 + frF.x1) / 2, fcy = by + bh * (frF.y0 + frF.y1) / 2;
        var fw = fw0 * 1.12, fh = fh0 * 1.12, fx = fcx - fw / 2, fy = fcy - fh / 2;
        g.save();
        bodyPath(g, bx, by, bw, bh, shape); g.clip();
        g.save();
        roundRectPath(g, fx, fy, fw, fh, bh * 0.1); g.clip();
        g.fillStyle = '#fff8ec'; g.fillRect(fx, fy, fw, fh);
        try {
          var fcv = tr.faceCv, fsw = fcv.width || 360, fsh = fcv.height || 360;
          var fsc = Math.max(fw / fsw, fh / fsh);
          var fvw = fw / fsc, fvh = fh / fsc;
          g.drawImage(fcv, (fsw - fvw) / 2, (fsh - fvh) / 2, fvw, fvh, fx, fy, fw, fh);
        } catch (e) {}
        g.restore();
        g.lineWidth = Math.max(1.2, bh * 0.025); g.strokeStyle = 'rgba(0,0,0,0.2)';
        roundRectPath(g, fx, fy, fw, fh, bh * 0.1); g.stroke();
        g.restore();
      }
      // マップ上の でんしゃは 2両編成： 編集画面と 同じ たてよこ比（560:168）の 車両を 2つ つなげて、全長 約3.7マスで 大きく えがく（線路から はみ出しOK）。
      // 2両目は 軌跡に そって つながるので、カーブでも 比率は くずれない。bx,by,bang は 2両目の 中心と 進行方向（画面座標）
      // れっしゃの 両数（2〜4）と、マップ上の 各しゃりょうの ばしょ（せんとうから じゅんに・ワールド座標）
      function carCount(tr) { return normCars(tr.cars); }
      function carPoses(tr) {
        var pos = trainPosOf(tr), out = [{ x: pos.x, y: pos.y, ang: pos.ang }];
        for (var i = 1; i < carCount(tr); i++) out.push(trailBack(tr, CAR_DIST * i));
        return out;
      }
      // cars: [{x,y,ang,a}]（画面座標・せんとうから）。しゃりょうの あいだに ほろ（つなぎめ）を える
      function drawTrainCars(g, cars, ts, tr, now, moving) {
        var Lc = ts * 1.8, Hc = Lc * 168 / 560, n = cars.length;
        var bounce = moving ? Math.sin(now / 90) * ts * 0.012 : 0;
        // うっすら かげ（じめんに おちる。トンネルの 中は なし）
        g.save();
        g.fillStyle = 'rgba(20, 40, 30, 0.2)';
        cars.forEach(function (c) {
          if (c.a < 1) return;
          g.save(); g.translate(c.x + ts * 0.06, c.y + ts * 0.1); g.rotate(c.ang);
          roundRectPath(g, -Lc / 2, -Hc * 0.42, Lc, Hc * 0.84, Hc * 0.3); g.fill();
          g.restore();
        });
        g.restore();
        // うしろから じゅんに える： さいごの しゃりょうは かおが うしろに くるよう 左右反転、まんなかは かおなし
        for (var i = n - 1; i >= 0; i--) {
          var c = cars[i];
          g.save();
          g.globalAlpha *= c.a;
          g.translate(c.x, c.y + bounce); g.rotate(c.ang);
          // 左むきに はしるときは そのまま まわすと さかさまに なるので、上下を はんてんして やねを 上に たもつ
          if (Math.cos(c.ang) < -1e-6) g.scale(1, -1);
          // ほろ（つなぎめ）は となりの しゃりょうとの あいだに、それぞれの しゃりょうに 半分ずつ くっつける。
          // しゃりょうと いっしょに まがるので、カーブでも へんな うごきに ならない
          var gapHalf = (CAR_DIST / TILE * ts - Lc) / 2 + ts * 0.02;
          g.fillStyle = '#3a454f';
          if (i > 0) { roundRectPath(g, Lc / 2 - ts * 0.06, -Hc * 0.34, ts * 0.06 + gapHalf, Hc * 0.68, ts * 0.025); g.fill(); }
          if (i < n - 1) { roundRectPath(g, -Lc / 2 - gapHalf, -Hc * 0.34, ts * 0.06 + gapHalf, Hc * 0.68, ts * 0.025); g.fill(); }
          if (i === n - 1) g.scale(-1, 1);
          drawTrainSide(g, -Lc / 2, -Hc / 2, Lc, Hc, tr, i > 0 && i < n - 1 ? { middle: true } : null);
          g.restore();
        }
      }
      // いしどうろう（めいしょの かざり）
      function stoneLantern(g, cx, by, s) {
        g.fillStyle = 'rgba(30,50,40,0.2)'; g.beginPath(); g.ellipse(cx + s * 0.05, by, s * 0.22, s * 0.06, 0, 0, 7); g.fill();
        g.fillStyle = '#a7adb3'; g.fillRect(cx - s * 0.14, by - s * 0.08, s * 0.28, s * 0.08);
        g.fillRect(cx - s * 0.05, by - s * 0.36, s * 0.1, s * 0.3);
        g.fillStyle = '#c3c8cc'; g.fillRect(cx - s * 0.13, by - s * 0.46, s * 0.26, s * 0.12);
        g.fillStyle = '#ffe9a8'; g.fillRect(cx - s * 0.06, by - s * 0.44, s * 0.12, s * 0.08);
        g.fillStyle = '#8f969c';
        g.beginPath(); g.moveTo(cx - s * 0.2, by - s * 0.46); g.lineTo(cx, by - s * 0.6); g.lineTo(cx + s * 0.2, by - s * 0.46); g.closePath(); g.fill();
        g.beginPath(); g.arc(cx, by - s * 0.62, s * 0.04, 0, 7); g.fill();
      }
      function drawLandmark(g, sx, sy, ts, lm) {
        var W = lm.w * ts, H = lm.h * ts, cx = sx + W / 2, by = sy + H * 0.9;
        var now = performance.now();
        if (lm.kind === 'tower') {
          // ひろば（タイル＋花だん）
          dropShadow(g, sx + ts * 0.1, sy + ts * 0.1, W - ts * 0.2, H - ts * 0.2, ts * 0.2);
          g.fillStyle = '#eadfc8'; roundRectPath(g, sx + ts * 0.1, sy + ts * 0.1, W - ts * 0.2, H - ts * 0.2, ts * 0.2); g.fill();
          g.strokeStyle = 'rgba(160,140,110,0.35)'; g.lineWidth = 1;
          for (var tx = 1; tx < lm.w * 2; tx++) { g.beginPath(); g.moveTo(sx + tx * ts / 2, sy + ts * 0.15); g.lineTo(sx + tx * ts / 2, sy + H - ts * 0.15); g.stroke(); }
          for (var ty = 1; ty < lm.h * 2; ty++) { g.beginPath(); g.moveTo(sx + ts * 0.15, sy + ty * ts / 2); g.lineTo(sx + W - ts * 0.15, sy + ty * ts / 2); g.stroke(); }
          [[0.12, 0.78], [0.72, 0.78]].forEach(function (f) {
            g.fillStyle = '#7cc46b'; roundRectPath(g, sx + W * f[0], sy + H * f[1], W * 0.16, H * 0.12, ts * 0.08); g.fill();
            ['#ff70a6', '#ffd23f', '#ffffff', '#ef5d7a'].forEach(function (c, i) {
              g.fillStyle = c; g.beginPath(); g.arc(sx + W * (f[0] + 0.03 + i * 0.035), sy + H * (f[1] + 0.05 + (i % 2) * 0.03), ts * 0.05, 0, 7); g.fill();
            });
          });
          // あかしろの てっとう（4本あし → 展望台 → 上の塔 → アンテナ）
          var base = by, legW = W * 0.34, deckY = by - H * 0.62, topY = by - H * 1.25;
          function bandFill(y0, y1, w0, w1, col) {
            g.fillStyle = col;
            g.beginPath(); g.moveTo(cx - w0, y0); g.lineTo(cx + w0, y0); g.lineTo(cx + w1, y1); g.lineTo(cx - w1, y1); g.closePath(); g.fill();
          }
          var red = '#e8452f', white = '#ffffff';
          // あしの あいだ（アーチ）
          g.fillStyle = red;
          g.beginPath(); g.moveTo(cx - legW, base); g.lineTo(cx - W * 0.1, deckY + H * 0.08); g.lineTo(cx + W * 0.1, deckY + H * 0.08); g.lineTo(cx + legW, base);
          g.lineTo(cx + legW * 0.72, base); g.quadraticCurveTo(cx, by - H * 0.42, cx - legW * 0.72, base); g.closePath(); g.fill();
          // こうしの すじ
          g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = Math.max(1, ts * 0.025);
          for (var lt = 0; lt < 5; lt++) {
            var yy = base - (base - deckY) * lt / 5, ww = legW - (legW - W * 0.1) * lt / 5;
            g.beginPath(); g.moveTo(cx - ww, yy); g.lineTo(cx + ww * 0.6, yy - (base - deckY) / 5); g.moveTo(cx + ww, yy); g.lineTo(cx - ww * 0.6, yy - (base - deckY) / 5); g.stroke();
          }
          bandFill(base - H * 0.2, base - H * 0.24, legW * 0.82, legW * 0.78, white);
          // 展望台
          g.fillStyle = '#d9dde1'; roundRectPath(g, cx - W * 0.17, deckY - H * 0.04, W * 0.34, H * 0.1, ts * 0.06); g.fill();
          g.fillStyle = '#8fd0f5'; g.fillRect(cx - W * 0.15, deckY - H * 0.02, W * 0.3, H * 0.05);
          g.fillStyle = 'rgba(255,255,255,0.7)'; for (var dw = 0; dw < 6; dw++) g.fillRect(cx - W * 0.15 + W * 0.05 * dw, deckY - H * 0.02, W * 0.012, H * 0.05);
          // 上の 塔（あか・しろ 交互）
          var segs = 6, y0 = deckY - H * 0.04, w0 = W * 0.08;
          for (var sgi = 0; sgi < segs; sgi++) {
            var ya = y0 - (y0 - (topY + H * 0.12)) * sgi / segs, yb = y0 - (y0 - (topY + H * 0.12)) * (sgi + 1) / segs;
            bandFill(ya, yb, w0 * (1 - sgi / segs * 0.7), w0 * (1 - (sgi + 1) / segs * 0.7), sgi % 2 ? white : red);
          }
          g.fillStyle = '#d9dde1'; roundRectPath(g, cx - W * 0.06, deckY - H * 0.33, W * 0.12, H * 0.05, ts * 0.04); g.fill();
          g.strokeStyle = '#8d99ae'; g.lineWidth = Math.max(1.5, ts * 0.04);
          g.beginPath(); g.moveTo(cx, topY + H * 0.12); g.lineTo(cx, topY); g.stroke();
          var blink = Math.sin(now / 400) > 0;
          g.fillStyle = blink ? '#ff3b3b' : '#a02020';
          g.beginPath(); g.arc(cx, topY, ts * 0.07, 0, 7); g.fill();
          if (blink) { g.fillStyle = 'rgba(255,80,80,0.3)'; g.beginPath(); g.arc(cx, topY, ts * 0.16, 0, 7); g.fill(); }
        } else if (lm.kind === 'castle') {
          // いしがき（石垣）＋ しろい やぐら 3だん ＋ 金の かざり
          dropShadow(g, sx + ts * 0.1, sy + ts * 0.2, W - ts * 0.2, H - ts * 0.25, ts * 0.15);
          g.fillStyle = '#9edb8a'; roundRectPath(g, sx + ts * 0.05, sy + ts * 0.1, W - ts * 0.1, H - ts * 0.12, ts * 0.18); g.fill();
          var swTop = by - H * 0.28, sw0 = W * 0.44, sw1 = W * 0.36;
          g.fillStyle = '#a3a7ab';
          g.beginPath(); g.moveTo(cx - sw0, by); g.quadraticCurveTo(cx - sw1 * 1.02, by - H * 0.12, cx - sw1, swTop); g.lineTo(cx + sw1, swTop); g.quadraticCurveTo(cx + sw1 * 1.02, by - H * 0.12, cx + sw0, by); g.closePath(); g.fill();
          g.save(); g.clip();
          g.strokeStyle = 'rgba(70,75,80,0.45)'; g.lineWidth = Math.max(1, ts * 0.02);
          for (var row = 0; row < 5; row++) {
            var ry = by - (by - swTop) * row / 5;
            g.beginPath(); g.moveTo(sx, ry); g.lineTo(sx + W, ry); g.stroke();
            for (var col = 0; col < 9; col++) { var rx = sx + W * (col + (row % 2) * 0.5) / 8; g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx, ry - (by - swTop) / 5); g.stroke(); }
          }
          g.restore();
          var roofC = '#3d4a5c';
          function tier(w, h, yTop, roofH) {
            g.fillStyle = '#ffffff'; g.fillRect(cx - w / 2, yTop, w, h);
            g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth = Math.max(1, ts * 0.025); g.strokeRect(cx - w / 2, yTop, w, h);
            g.fillStyle = '#5b4636';
            for (var wi = 0; wi < 3; wi++) g.fillRect(cx - w * 0.36 + wi * w * 0.3, yTop + h * 0.3, w * 0.12, h * 0.32);
            // そりの ある やね
            g.fillStyle = roofC;
            g.beginPath();
            g.moveTo(cx - w * 0.68, yTop + ts * 0.02);
            g.quadraticCurveTo(cx - w * 0.5, yTop - roofH * 0.25, cx - w * 0.36, yTop - roofH);
            g.lineTo(cx + w * 0.36, yTop - roofH);
            g.quadraticCurveTo(cx + w * 0.5, yTop - roofH * 0.25, cx + w * 0.68, yTop + ts * 0.02);
            g.closePath(); g.fill();
            g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(cx - w * 0.36, yTop - roofH, w * 0.72, roofH * 0.18);
            // はふ（さんかくの かざり）
            g.fillStyle = '#ffffff';
            g.beginPath(); g.moveTo(cx - w * 0.14, yTop - roofH * 0.15); g.lineTo(cx, yTop - roofH * 0.75); g.lineTo(cx + w * 0.14, yTop - roofH * 0.15); g.closePath(); g.fill();
            g.strokeStyle = roofC; g.lineWidth = Math.max(1, ts * 0.03); g.stroke();
          }
          tier(W * 0.6, H * 0.2, swTop - H * 0.2, H * 0.12);
          tier(W * 0.46, H * 0.17, swTop - H * 0.49, H * 0.11);
          tier(W * 0.32, H * 0.15, swTop - H * 0.75, H * 0.12);
          // きんの かざり（しゃち）
          var shY = swTop - H * 0.87;
          g.fillStyle = '#ffd23f';
          [-1, 1].forEach(function (s) {
            g.beginPath(); g.ellipse(cx + s * W * 0.1, shY, ts * 0.06, ts * 0.11, s * 0.5, 0, 7); g.fill();
          });
          g.strokeStyle = '#c99700'; g.lineWidth = Math.max(1, ts * 0.02);
          g.beginPath(); g.moveTo(cx - W * 0.12, shY + ts * 0.06); g.lineTo(cx + W * 0.12, shY + ts * 0.06); g.stroke();
          // もん
          g.fillStyle = '#5b4636'; roundRectPath(g, cx - ts * 0.18, by - H * 0.14, ts * 0.36, H * 0.14, ts * 0.05); g.fill();
          drawTree(g, sx + W * 0.08, by - H * 0.05, ts * 0.6, 'pine');
          drawTree(g, sx + W * 0.92, by - H * 0.05, ts * 0.6, 'pine');
        } else {
          // じんじゃ： いしの さんどう＋ しゅいろの とりい ＋ いしどうろう ＋ さくら
          dropShadow(g, sx + ts * 0.1, sy + ts * 0.15, W - ts * 0.2, H - ts * 0.2, ts * 0.15);
          g.fillStyle = '#9edb8a'; roundRectPath(g, sx + ts * 0.05, sy + ts * 0.1, W - ts * 0.1, H - ts * 0.12, ts * 0.18); g.fill();
          g.fillStyle = '#d8ccb4'; g.fillRect(cx - W * 0.12, sy + H * 0.12, W * 0.24, H * 0.82);
          g.strokeStyle = 'rgba(140,120,90,0.4)'; g.lineWidth = 1;
          for (var pv = 1; pv < 9; pv++) { g.beginPath(); g.moveTo(cx - W * 0.12, sy + H * 0.12 + H * 0.82 * pv / 9); g.lineTo(cx + W * 0.12, sy + H * 0.12 + H * 0.82 * pv / 9); g.stroke(); }
          drawTree(g, sx + W * 0.13, sy + H * 0.3, ts * 0.75, 'sakura');
          drawTree(g, sx + W * 0.87, sy + H * 0.3, ts * 0.75, 'sakura');
          // とりい
          var vm = '#e2412a', pw = W * 0.08, px0 = cx - W * 0.3, px1 = cx + W * 0.3 - pw, ptop = by - H * 0.72;
          g.fillStyle = 'rgba(30,50,40,0.2)'; g.beginPath(); g.ellipse(cx + W * 0.03, by + ts * 0.02, W * 0.36, ts * 0.08, 0, 0, 7); g.fill();
          g.fillStyle = '#2b2b2b'; g.fillRect(px0 - pw * 0.15, by - H * 0.06, pw * 1.3, H * 0.06); g.fillRect(px1 - pw * 0.15, by - H * 0.06, pw * 1.3, H * 0.06);
          g.fillStyle = vm; g.fillRect(px0, ptop, pw, by - H * 0.06 - ptop); g.fillRect(px1, ptop, pw, by - H * 0.06 - ptop);
          g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(px0 + pw * 0.6, ptop, pw * 0.4, by - H * 0.06 - ptop); g.fillRect(px1 + pw * 0.6, ptop, pw * 0.4, by - H * 0.06 - ptop);
          // ぬき（下の よこぎ）
          g.fillStyle = vm; g.fillRect(cx - W * 0.38, by - H * 0.6, W * 0.76, H * 0.07);
          // がくづか（まんなかの ふだ）
          g.fillStyle = '#2b2b2b'; g.fillRect(cx - W * 0.06, by - H * 0.72, W * 0.12, H * 0.13);
          g.fillStyle = '#ffd23f'; g.fillRect(cx - W * 0.04, by - H * 0.7, W * 0.08, H * 0.09);
          // しまぎ＋ かさぎ（そりあがった 上の よこぎ）
          g.fillStyle = vm;
          g.beginPath(); g.moveTo(cx - W * 0.44, by - H * 0.72); g.lineTo(cx + W * 0.44, by - H * 0.72); g.lineTo(cx + W * 0.42, by - H * 0.8); g.lineTo(cx - W * 0.42, by - H * 0.8); g.closePath(); g.fill();
          g.fillStyle = '#2b2b2b';
          g.beginPath();
          g.moveTo(cx - W * 0.5, by - H * 0.92);
          g.quadraticCurveTo(cx, by - H * 0.8, cx + W * 0.5, by - H * 0.92);
          g.lineTo(cx + W * 0.47, by - H * 0.82);
          g.quadraticCurveTo(cx, by - H * 0.74, cx - W * 0.47, by - H * 0.82);
          g.closePath(); g.fill();
          stoneLantern(g, sx + W * 0.1, by + H * 0.04, ts * 0.85);
          stoneLantern(g, sx + W * 0.9, by + H * 0.04, ts * 0.85);
        }
      }
      /* ---------- おおきな 山（山の マスを 3×3・2×2・1×1 に まとめて えがく） ---------- */
      var mtTiles = [], mtTerrainRef = null;
      function rebuildMountains() {
        mtTiles = []; mtTerrainRef = terrain;
        var used = {}, x, y;
        function allM(ax, ay, n) {
          if (ax + n > COLS || ay + n > ROWS) return false;
          for (var yy = ay; yy < ay + n; yy++) for (var xx = ax; xx < ax + n; xx++) if (terrain[yy][xx] !== 'M' || used[key(xx, yy)]) return false;
          return true;
        }
        for (y = 0; y < ROWS; y++) for (x = 0; x < COLS; x++) {
          if (terrain[y][x] !== 'M' || used[key(x, y)]) continue;
          var n = allM(x, y, 3) ? 3 : allM(x, y, 2) ? 2 : 1;
          for (var yy = y; yy < y + n; yy++) for (var xx = x; xx < x + n; xx++) used[key(xx, yy)] = 1;
          mtTiles.push({ x: x, y: y, n: n, v: hash2(x * 3 + 1, y * 5 + 2) });
        }
      }
      function drawMountainTile(g, sx, sy, ts, mt, now) {
        var n = mt.n, S = n * ts, v = mt.v;
        // ふもと（下の せんろ＝トンネルを かくす）
        g.fillStyle = snowMix('#8dcf80');
        roundRectPath(g, sx, sy, S, S, ts * 0.45); g.fill();
        g.fillStyle = 'rgba(30,50,40,0.18)';
        g.beginPath(); g.ellipse(sx + S * 0.55, sy + S * 0.93, S * 0.5, ts * 0.12 * n, 0, 0, 7); g.fill();
        function peak(cx, baseY, half, hgt, lit, dark) {
          var px = cx + half * (v - 0.5) * 0.25, py = baseY - hgt;
          g.fillStyle = lit;
          g.beginPath(); g.moveTo(cx - half, baseY); g.lineTo(px, py); g.lineTo(cx + half, baseY); g.closePath(); g.fill();
          g.fillStyle = dark;
          g.beginPath(); g.moveTo(px, py); g.lineTo(cx + half, baseY); g.lineTo(px + half * 0.15, baseY); g.closePath(); g.fill();
          // いわの すじ
          g.strokeStyle = 'rgba(70,80,95,0.35)'; g.lineWidth = Math.max(1, ts * 0.025);
          g.beginPath();
          g.moveTo(px - half * 0.15, py + hgt * 0.45); g.lineTo(px - half * 0.35, py + hgt * 0.75);
          g.moveTo(px + half * 0.2, py + hgt * 0.5); g.lineTo(px + half * 0.45, py + hgt * 0.8);
          g.stroke();
          // ゆき
          var sh = hgt * 0.28;
          g.fillStyle = '#ffffff';
          g.beginPath();
          g.moveTo(px - half * sh / hgt * 1.05, py + sh); g.lineTo(px, py); g.lineTo(px + half * sh / hgt * 1.05, py + sh);
          g.lineTo(px + half * 0.08, py + sh * 0.8); g.lineTo(px, py + sh * 1.1); g.lineTo(px - half * 0.1, py + sh * 0.8);
          g.closePath(); g.fill();
          g.strokeStyle = 'rgba(60,70,85,0.45)'; g.lineWidth = Math.max(1, ts * 0.025); g.lineJoin = 'round';
          g.beginPath(); g.moveTo(cx - half, baseY); g.lineTo(px, py); g.lineTo(cx + half, baseY); g.stroke();
        }
        var baseY = sy + S * 0.96;
        if (n === 1) peak(sx + S * 0.5, baseY, S * 0.48, S * 0.9, '#a3adba', '#7f8a99');
        else {
          // うしろの こやま → まえの おおやま
          peak(sx + S * (v > 0.5 ? 0.28 : 0.72), baseY - S * 0.05, S * 0.3, S * 0.72, '#b2bcc8', '#8e99a8');
          peak(sx + S * (v > 0.5 ? 0.58 : 0.42), baseY, S * 0.44, S * (n === 3 ? 0.98 : 0.92), '#a3adba', '#7f8a99');
          // すそに 木
          drawTree(g, sx + S * 0.12, sy + S * 0.86, ts * 0.55, 'pine');
          drawTree(g, sx + S * 0.9, sy + S * 0.88, ts * 0.5, 'pine');
        }
        // トンネル： 中を とおる せんろを 点線（スケルトン）で、出入り口を アーチで みせる
        for (var yy = mt.y; yy < mt.y + n; yy++) for (var xx = mt.x; xx < mt.x + n; xx++) {
          var rc = rails[key(xx, yy)];
          if (!rc) continue;
          var ccx = (xx - mt.x + 0.5) * ts + sx, ccy = (yy - mt.y + 0.5) * ts + sy;
          var cs = connections(rc);
          g.save();
          g.strokeStyle = 'rgba(50, 35, 25, 0.55)'; g.lineWidth = Math.max(2, ts * 0.14); g.lineCap = 'round';
          g.setLineDash([ts * 0.12, ts * 0.12]);
          g.beginPath();
          cs.forEach(function (d) { g.moveTo(ccx, ccy); g.lineTo(ccx + DX[d] * ts / 2, ccy + DY[d] * ts / 2); });
          g.stroke();
          g.restore();
          cs.forEach(function (d) {
            if (terrAt(xx + DX[d], yy + DY[d]) === 'M') return;
            var ex = ccx + DX[d] * ts * 0.42, ey = ccy + DY[d] * ts * 0.42;
            g.fillStyle = '#8d8f91';
            if (d === 1 || d === 3) {
              g.beginPath(); g.moveTo(ex - ts * 0.36, ey + ts * 0.08); g.lineTo(ex - ts * 0.36, ey - ts * 0.12); g.arc(ex, ey - ts * 0.12, ts * 0.36, Math.PI, 0); g.lineTo(ex + ts * 0.36, ey + ts * 0.08); g.closePath(); g.fill();
              g.fillStyle = '#1d1a18';
              g.beginPath(); g.moveTo(ex - ts * 0.25, ey + ts * 0.08); g.lineTo(ex - ts * 0.25, ey - ts * 0.1); g.arc(ex, ey - ts * 0.1, ts * 0.25, Math.PI, 0); g.lineTo(ex + ts * 0.25, ey + ts * 0.08); g.closePath(); g.fill();
            } else {
              g.beginPath(); g.ellipse(ex, ccy, ts * 0.16, ts * 0.38, 0, 0, 7); g.fill();
              g.fillStyle = '#1d1a18';
              g.beginPath(); g.ellipse(ex, ccy, ts * 0.1, ts * 0.28, 0, 0, 7); g.fill();
            }
          });
        }
      }

      /* ---------- あさ・ひる・ゆうがた・よる と あめ（ゲーム内時間で うごく） ----------
         1日は DAY_LEN びょう（つくるモード中は とまる）。あめは 3分ごとに ふるか どうかが きまる。
         envState() で いまの ようすが わかる（あとで 環境音を きりかえる ときに つかう） */
      var DAY_LEN = 600, RAIN_SEG = 180;
      function dayPhase() { return frac(gameSec / DAY_LEN); }
      function timeOfDay() { var p = dayPhase(); return p < 0.18 ? 'morning' : p < 0.58 ? 'day' : p < 0.74 ? 'evening' : 'night'; }
      // ふる もの（あめ／ゆき）の つよさ 0..1。3分ごとに ふるか どうかが きまる
      function isWinterNow() { var mo = new Date().getMonth(); return mo === 11 || mo === 0 || mo === 1; }
      function precipAmt() {
        var seg = Math.floor(gameSec / RAIN_SEG);
        if (seg === 0 || hash2(seg * 7 + 3, 77) >= (isWinterNow() ? 0.34 : 0.28)) return 0;
        var local = (gameSec % RAIN_SEG) / RAIN_SEG;
        return clamp(Math.min(local, 1 - local) * 6, 0, 1);
      }
      // ゆきに なるか： ふゆ（12〜2月）は ほとんど ゆき、ほかの きせつも たまに ゆき
      function precipIsSnow() { var seg = Math.floor(gameSec / RAIN_SEG); return hash2(seg * 5 + 11, 91) < (isWinterNow() ? 0.8 : 0.15); }
      function rainAmt() { var a = precipAmt(); return a > 0 && !precipIsSnow() ? a : 0; }
      function snowAmt() { var a = precipAmt(); return a > 0 && precipIsSnow() ? a : 0; }
      function envState() { return { time: timeOfDay(), rain: rainAmt() > 0.3, snow: snowAmt() > 0.3 }; }
      // つもった ゆき 0..1（ふっている 間に すこしずつ しろく、やむと ゆっくり とける。つくるモード中は とまる）
      var snowCover = 0;
      function updateSnowCover(dt) {
        if (buildMode) return;
        if (snowAmt() > 0.2) snowCover = Math.min(1, snowCover + dt / 40);
        else snowCover = Math.max(0, snowCover - dt / 110);
      }
      function snowLevel() { return Math.round(snowCover * 5); }
      var snowMixCache = {};
      // じめんの いろを ゆきの つもりぐあいで しろく する
      function snowMix(hex) {
        var lv = snowLevel();
        if (!lv) return hex;
        var ck = hex + lv;
        if (snowMixCache[ck]) return snowMixCache[ck];
        var n = parseInt(hex.slice(1), 16), k = lv / 5 * 0.88;
        var r = (n >> 16) + (242 - (n >> 16)) * k, gg = ((n >> 8) & 255) + (246 - ((n >> 8) & 255)) * k, b = (n & 255) + (250 - (n & 255)) * k;
        return (snowMixCache[ck] = 'rgb(' + Math.round(r) + ',' + Math.round(gg) + ',' + Math.round(b) + ')');
      }
      var TINT_KEYS = [
        [0.00, 90, 95, 170, 0.68], [0.08, 255, 205, 165, 0.32], [0.20, 255, 255, 255, 0],
        [0.56, 255, 255, 255, 0], [0.64, 255, 170, 110, 0.45], [0.72, 185, 100, 130, 0.65],
        [0.80, 28, 38, 100, 0.9], [0.95, 28, 38, 100, 0.9], [1.00, 90, 95, 170, 0.68]
      ];
      function tintAt(p) {
        for (var i = 1; i < TINT_KEYS.length; i++) {
          var a = TINT_KEYS[i - 1], b = TINT_KEYS[i];
          if (p <= b[0]) {
            var k = (p - a[0]) / Math.max(1e-6, b[0] - a[0]);
            return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, a[3] + (b[3] - a[3]) * k, a[4] + (b[4] - a[4]) * k];
          }
        }
        return [255, 255, 255, 0];
      }
      function lightAmt() {
        var p = dayPhase();
        if (p >= 0.6) return clamp((p - 0.6) / 0.12, 0, 1);
        if (p < 0.12) return clamp((0.12 - p) / 0.08, 0, 1);
        return 0;
      }
      function glow(g, x, y, r, rgb, a) {
        if (a <= 0.01 || r <= 0) return;
        // とおくへ いくほど よわく（なめらかに おちる）
        var gr = g.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, 'rgba(' + rgb + ',' + a.toFixed(3) + ')');
        gr.addColorStop(0.18, 'rgba(' + rgb + ',' + (a * 0.72).toFixed(3) + ')');
        gr.addColorStop(0.4, 'rgba(' + rgb + ',' + (a * 0.36).toFixed(3) + ')');
        gr.addColorStop(0.68, 'rgba(' + rgb + ',' + (a * 0.12).toFixed(3) + ')');
        gr.addColorStop(1, 'rgba(' + rgb + ',0)');
        g.fillStyle = gr;
        g.fillRect(x - r, y - r, r * 2, r * 2);
      }
      // まちの あかり・でんしゃの ライト・あめを えがく（drawBoard の さいごの ほうで よぶ）
      function drawAllTrains(g, ts, now) {
        trains.forEach(function (tr) {
          if (!tr.st) return;
          var pos = trainPosOf(tr);
          var px = pos.x / TILE * ts - cam.x * ts, py = pos.y / TILE * ts - cam.y * ts;
          var reach = ts * (2.6 + carCount(tr) * 1.95);
          if (px < -reach || px > viewW + reach || py < -reach || py > viewH + reach) return;
          // トンネルの 中（山の マス）の しゃりょうは すけて みえる
          var cars = carPoses(tr).map(function (c) {
            return { x: c.x / TILE * ts - cam.x * ts, y: c.y / TILE * ts - cam.y * ts, ang: c.ang, a: terrAt(Math.floor(c.x / TILE), Math.floor(c.y / TILE)) === 'M' ? 0.4 : 1 };
          });
          drawTrainCars(g, cars, ts, tr, now, running && tr.st.wait <= 0 && !(tr.st.dwell > 0));
        });
      }
      function drawEnvironment(g, ts, now, x0, y0, x1, y1) {
        var p = dayPhase(), tn = tintAt(p), rain = rainAmt(), L = lightAmt();
        var aMul = buildMode ? 0.5 : 1;
        // 空の いろ（かけあわせ）
        var a = tn[3] * aMul, rr = tn[0], gg2 = tn[1], bb = tn[2];
        var snowF = snowAmt();
        if (snowF > 0) { var sa = 0.25 * snowF; rr = rr * (1 - sa) + 225 * sa; gg2 = gg2 * (1 - sa) + 232 * sa; bb = bb * (1 - sa) + 248 * sa; a = Math.max(a, 0.3 * snowF * aMul); }
        if (rain > 0) { var ra = 0.35 * rain; rr = rr * (1 - ra) + 150 * ra; gg2 = gg2 * (1 - ra) + 160 * ra; bb = bb * (1 - ra) + 180 * ra; a = Math.max(a, 0.4 * rain * aMul); }
        if (a > 0.005) {
          g.save();
          g.globalCompositeOperation = 'multiply';
          g.fillStyle = 'rgba(' + Math.round(rr) + ',' + Math.round(gg2) + ',' + Math.round(bb) + ',' + a.toFixed(3) + ')';
          g.fillRect(0, 0, viewW, viewH);
          g.restore();
          // よるや あめでも でんしゃは みやすく： くらさの うえに でんしゃを うすく かさねて えがく（まっしろには しない）
          if (a > 0.05) {
            g.save();
            g.globalAlpha = Math.min(0.62, a * 1.3);
            drawAllTrains(g, ts, now);
            // みちを はしる くるまも おなじ ように うすく かさねて、よるや あめでも みやすく
            drawBuses(g, ts, now); drawWorkCar(g, ts, now); drawDispatches(g, ts, now, false);
            g.restore();
          }
        }
        // あかり（ゆうがた・よる）
        var LL = L * aMul;
        if (LL > 0.02) {
          g.save();
          // 'screen' は かさなっても 白く とびにくい（'lighter' だと すぐ まっしろに なる）
          g.globalCompositeOperation = 'screen';
          for (var k in buildings) {
            var bp = k.split(','), bx = +bp[0], by = +bp[1], b = buildings[k], s = bSize(b);
            if (bx + s.w < x0 - 1 || bx > x1 + 1 || by + s.h < y0 - 1 || by > y1 + 2) continue;
            var gcx = (bx + s.w / 2 - cam.x) * ts, gcy = (by + s.h / 2 - cam.y) * ts - ts * 0.25;
            if (isUC(b)) continue;
            var st = isStationKind(b.kind);
            var flick = 0.9 + 0.1 * Math.sin(now / 700 + bx * 3 + by);
            glow(g, gcx, gcy, ts * (1.6 + Math.max(s.w, s.h) * 0.9), st ? '255,200,120' : '255,150,60', (st ? 0.42 : 0.34) * LL * flick);
            // デザインの「よる ひかる」かたち（まど など）
            if (!LOD) { var dzl = designFor(b.kind, s.w, s.h, typeof b.v === 'number' ? b.v : hash2(bx + 17, by + 31)); if (dzl) drawDesignLights(g, (bx - cam.x) * ts, (by - cam.y) * ts, ts, dzl, LL * flick); }
            if (b.kind === 'building_big') {
              // おおきい ビルは つよく ひかる： たかい ところに あたたかい ひかり＋まんなかの こい ひかり（オレンジ寄りで しろく とばない）
              glow(g, gcx, gcy - ts * 1.1, ts * (2.4 + Math.max(s.w, s.h) * 0.8), '255,175,80', 0.5 * LL * flick);
              glow(g, gcx, gcy - ts * 0.9, ts * 1.3, '255,210,140', 0.42 * LL * flick);
            }
          }
          landmarks.forEach(function (lm) {
            var lcx = (lm.x + lm.w / 2 - cam.x) * ts, lcy = (lm.y + lm.h / 2 - cam.y) * ts;
            if (lm.kind === 'tower') {
              glow(g, lcx, lcy - ts * 1.2, ts * 4.6, '255,110,50', 0.42 * LL);
              glow(g, lcx, lcy - ts * 2.6, ts * 1.6, '255,190,110', 0.5 * LL);
            } else if (lm.kind === 'castle') glow(g, lcx, lcy - ts * 0.8, ts * 3.8, '200,215,255', 0.36 * LL);
            else { glow(g, (lm.x + 0.3 - cam.x) * ts, (lm.y + lm.h * 0.9 - cam.y) * ts - ts * 0.4, ts * 1.5, '255,160,70', 0.55 * LL); glow(g, (lm.x + lm.w - 0.3 - cam.x) * ts, (lm.y + lm.h * 0.9 - cam.y) * ts - ts * 0.4, ts * 1.5, '255,160,70', 0.55 * LL); }
          });
          trains.forEach(function (tr) {
            if (!tr.st) return;
            var poses = carPoses(tr), pos = poses[0];
            var hx = pos.x / TILE * ts - cam.x * ts, hy = pos.y / TILE * ts - cam.y * ts;
            var fx = hx + Math.cos(pos.ang) * ts * 0.95, fy = hy + Math.sin(pos.ang) * ts * 0.95;
            // ヘッドライト（まえに のびる ひかり）
            g.save();
            g.translate(fx, fy); g.rotate(pos.ang);
            var HL = ts * 4.2, hg = g.createLinearGradient(0, 0, HL, 0);
            hg.addColorStop(0, 'rgba(255,225,150,' + (0.42 * LL).toFixed(3) + ')');
            hg.addColorStop(0.35, 'rgba(255,215,140,' + (0.18 * LL).toFixed(3) + ')');
            hg.addColorStop(1, 'rgba(255,210,130,0)');
            g.fillStyle = hg;
            g.beginPath(); g.moveTo(0, -ts * 0.12); g.lineTo(HL, -ts * 1.1); g.lineTo(HL, ts * 1.1); g.lineTo(0, ts * 0.12); g.closePath(); g.fill();
            g.restore();
            glow(g, fx, fy, ts * 0.35, '255,235,180', 0.6 * LL);
            // まどの あかり
            poses.forEach(function (c) { glow(g, c.x / TILE * ts - cam.x * ts, c.y / TILE * ts - cam.y * ts, ts * 1.7, '255,180,90', 0.26 * LL); });
          });
          // みちを はしる くるまの ヘッドライト（まえに のびる ひかり）とテールランプ
          roadCarLights().forEach(function (cl) {
            var px = (cl.x - cam.x) * ts, py = (cl.y - cam.y) * ts;
            if (px < -ts * 3 || py < -ts * 3 || px > viewW + ts * 3 || py > viewH + ts * 3) return;
            var ang = Math.atan2(cl.dy, cl.dx), lx = px + cl.dx * ts * 0.42, ly = py + cl.dy * ts * 0.42 + (cl.top ? 0 : ts * 0.04);
            g.save(); g.translate(lx, ly); g.rotate(ang);
            var HL = ts * 2.4, hg = g.createLinearGradient(0, 0, HL, 0);
            hg.addColorStop(0, 'rgba(255,230,160,' + (0.4 * LL).toFixed(3) + ')'); hg.addColorStop(1, 'rgba(255,215,140,0)');
            g.fillStyle = hg; g.beginPath(); g.moveTo(0, -ts * 0.06); g.lineTo(HL, -ts * 0.55); g.lineTo(HL, ts * 0.55); g.lineTo(0, ts * 0.06); g.closePath(); g.fill();
            g.restore();
            glow(g, lx, ly, ts * 0.28, '255,240,190', 0.55 * LL);
            glow(g, px - cl.dx * ts * 0.42, py - cl.dy * ts * 0.42 + (cl.top ? 0 : ts * 0.04), ts * 0.2, '255,70,60', 0.4 * LL);
            glow(g, px, py, ts * 0.9, '255,200,120', 0.12 * LL);
          });
          g.restore();
        }
        // あめ
        if (snowF > 0.01) {
          // ふわふわ おちる ゆき（ゆらゆら よこにも ゆれる）
          g.save();
          g.fillStyle = 'rgba(255,255,255,0.88)';
          g.beginPath();
          var sn = Math.round(150 * snowF);
          for (var si = 0; si < sn; si++) {
            var spd = 0.025 + hash2(si, 3) * 0.035, sz = 1.4 + hash2(si, 4) * 2.4;
            var syp = (hash2(si, 6) * (viewH + 20) + now * spd) % (viewH + 20) - 10;
            var sxp = (hash2(si, 7) * viewW + Math.sin(now / 900 + si) * 14 + now * 0.008) % viewW;
            g.moveTo(sxp + sz, syp); g.arc(sxp, syp, sz, 0, 7);
          }
          g.fill();
          g.restore();
        }
        if (rain > 0.01) {
          g.save();
          var n = Math.round(160 * rain);
          g.strokeStyle = 'rgba(215,230,255,0.55)'; g.lineWidth = 1.5; g.lineCap = 'round';
          g.beginPath();
          for (var i = 0; i < n; i++) {
            var spd = 0.55 + hash2(i, 5) * 0.35;
            var rx = (hash2(i, 1) * (viewW + 120) + now * 0.12 * spd) % (viewW + 120) - 60;
            var ry = (hash2(i, 2) * (viewH + 60) + now * 0.75 * spd) % (viewH + 60) - 30;
            g.moveTo(rx, ry); g.lineTo(rx - 4, ry - 16);
          }
          g.stroke();
          // じめんの しぶき
          g.strokeStyle = 'rgba(225,238,255,0.5)'; g.lineWidth = 1;
          for (var j = 0; j < Math.round(26 * rain); j++) {
            var cyc = (now / 600 + hash2(j, 9)) % 1;
            var sxp = hash2(j, Math.floor(now / 600 + hash2(j, 9)) + 11) * viewW, syp = hash2(j + 40, Math.floor(now / 600 + hash2(j, 9)) + 13) * viewH;
            g.globalAlpha = 1 - cyc;
            g.beginPath(); g.ellipse(sxp, syp, 2 + cyc * 7, 1 + cyc * 3, 0, 0, 7); g.stroke();
          }
          g.restore();
        }
      }
      var ENV_ICON = { morning: '🌅', day: '☀️', evening: '🌇', night: '🌙' };
      /* ---------- かるく する くふう： ちいさく 見る ときは 地形を 1まいの 絵に して つかいまわし、
         木・せんろ・たてものも かんたんな 形で える ---------- */
      var LOD = false, terrCache = null, terrCacheRef = null, terrCacheSnow = -1, TC = 12;
      function buildTerrainCache() {
        var cv = document.createElement('canvas');
        cv.width = COLS * TC; cv.height = ROWS * TC;
        var g = cv.getContext('2d'), x, y;
        for (y = 0; y < ROWS; y++) for (x = 0; x < COLS; x++) {
          var tt = terrain[y][x], hv = hash2(x, y), px = x * TC, py = y * TC;
          g.fillStyle = snowMix(tt === 'F' ? '#5fae55' : GRASS[Math.floor(hv * 4)]);
          g.fillRect(px, py, TC, TC);
          if (tt === 'F') {
            g.fillStyle = '#2f8a3e'; g.beginPath(); g.arc(px + TC * 0.32, py + TC * 0.4, TC * 0.3, 0, 7); g.arc(px + TC * 0.7, py + TC * 0.62, TC * 0.28, 0, 7); g.fill();
            g.fillStyle = '#5cbf5a'; g.beginPath(); g.arc(px + TC * 0.26, py + TC * 0.32, TC * 0.12, 0, 7); g.arc(px + TC * 0.64, py + TC * 0.54, TC * 0.11, 0, 7); g.fill();
          }
        }
        var wl = [];
        for (y = 0; y < ROWS; y++) for (x = 0; x < COLS; x++) if (terrain[y][x] === 'W') wl.push(x, y);
        [[1.24, '#e8d9a8'], [1.06, '#8fd6f0'], [0.88, '#5cbde6']].forEach(function (pw) {
          g.strokeStyle = pw[1]; g.lineWidth = TC * pw[0]; g.lineCap = 'round'; g.lineJoin = 'round';
          g.beginPath();
          for (var i = 0; i < wl.length; i += 2) {
            var wx = wl[i], wy = wl[i + 1], cx = (wx + 0.5) * TC, cy = (wy + 0.5) * TC;
            g.moveTo(cx, cy); g.lineTo(cx + 0.01, cy);
            for (var d = 0; d < 4; d++) {
              var ndx = [1, 0, 1, -1][d], ndy = [0, 1, 1, 1][d];
              if (wx + ndx < 0 || wx + ndx >= COLS || wy + ndy >= ROWS || terrain[wy + ndy][wx + ndx] !== 'W') continue;
              g.moveTo(cx, cy); g.lineTo(cx + ndx * TC, cy + ndy * TC);
            }
          }
          g.stroke();
        });
        terrCache = cv; terrCacheRef = terrain; terrCacheSnow = snowLevel();
      }
      var LOD_COL = {
        station: ['#d9dde1', '#4361ee'], station_big: ['#d9dde1', '#c8553d'], garage: ['#c9ced3', '#5b6b7a'], building: ['#bcd8ea', '#8fa9bf'],
        building_big: ['#8fb8d8', '#5f80a0'], hospital: ['#ffffff', '#e63946'], police: ['#e3edf7', '#2f4a8a'], super: ['#fffaf0', '#8338ec'],
        restaurant: ['#fff4e0', '#b83b5e'],
        mansion: ['#f3ead8', '#9aa5ad'], school: ['#fff4e0', '#c8553d'], fire: ['#e63946', '#b8323d'], post: ['#ffffff', '#e8452f'], busstop: ['#e8f0f8', '#2f6fd0'], park: ['#8fd884', '#5fae55'], ferris: ['#e9dcc0', '#4361ee'], merry: ['#e9dcc0', '#ef476f'], swing: ['#d8d2c8', '#ffd23f'], coaster: ['#e9dcc0', '#ef476f'], fountain: ['#cfd8df', '#5ec3f0'], tennis: ['#52b788', '#ffffff'], sports: ['#74c69d', '#ffffff'], circus: ['#ffffff', '#ef476f'], minitrain: ['#cfe8c0', '#2f6fd0'], radiotower: ['#f1f5f9', '#e63946'], windmill: ['#f3ead8', '#c7513d'], clocktower: ['#e9d8b8', '#c9302c'], balloon: ['#a8d98f', '#e63946'], rocket: ['#ffffff', '#e63946'], dino: ['#a8d98f', '#6cc36a'], rainbow: ['#8fd884', '#ffd23f']
      };
      var KIND_ALIAS = { cottage: 'house', manor: 'house_big', apartment: 'mansion', towerm: 'building_big' };
      function drawBuildingLOD(g, sx, sy, ts, kind, w, h, seed) {
        kind = KIND_ALIAS[kind] || kind;
        var W = w * ts, H = h * ts, m = ts * 0.1, col = LOD_COL[kind] || ['#fffaf0', '#e4572e'];
        if (kind === 'house' || kind === 'house_big') col = [pick(HOUSE_WALLS, frac(seed * 7.31)), pick(HOUSE_ROOFS, frac(seed * 13.7))];
        else if (SHOP_STYLE[kind] && kind !== 'super') col = ['#fffaf0', SHOP_STYLE[kind].awning];
        g.fillStyle = 'rgba(30,50,40,0.2)'; g.fillRect(sx + m * 1.5, sy + m * 1.5, W - m * 2, H - m * 2);
        g.fillStyle = col[0]; g.fillRect(sx + m, sy + m + (H - m * 2) * 0.45, W - m * 2, (H - m * 2) * 0.55);
        g.fillStyle = col[1]; g.fillRect(sx + m, sy + m, W - m * 2, (H - m * 2) * 0.5);
        return sy;
      }
      /* ---------- ふみきり（じどう）： まちの なかの まっすぐな せんろに、ひとが わたりそうな ところへ かってに つく ----------
         せんろ・たてものが かわると つけなおす（ほぞん データには はいらない）。でんしゃが ちかづくと ランプが ひかり、しゃだんきが おりる */
      var crossings = [], crossSig = '', crossAt = 0;
      function crossingSig() { return Object.keys(rails).length + '/' + Object.keys(buildings).length + '/' + COLS + '/' + Object.keys(roads).length; }
      function computeCrossings() {
        var keep = {};
        crossings.forEach(function (c) { keep[c.k] = c; });
        // みちが ある ときは、みちが せんろを よこぎる ところ だけが ふみきり
        if (Object.keys(roads).length) {
          var real = [];
          for (var rk in roads) {
            var rc = rails[rk]; if (!rc || rc.t !== 's') continue;
            var rp = rk.split(','), o2 = keep[rk];
            real.push({ k: rk, x: +rp[0], y: +rp[1], hz: rc.r % 2 === 0, real: true, on: o2 ? o2.on : false, arm: o2 ? o2.arm : 0 });
          }
          crossings = real;
          return;
        }
        var cand = [];
        for (var k in rails) {
          var cell = rails[k];
          if (cell.t !== 's') continue;
          var p = k.split(','), x = +p[0], y = +p[1];
          if (terrAt(x, y) !== '.') continue;
          var hz = cell.r % 2 === 0;
          // せんろの まえと うしろも せんろ（まっすぐ 3マス いじょう）
          if (!rails[key(x + (hz ? 1 : 0), y + (hz ? 0 : 1))] || !rails[key(x - (hz ? 1 : 0), y - (hz ? 0 : 1))]) continue;
          // りょうがわが あいている（みちが とおせる）
          var ax = x + (hz ? 0 : 1), ay = y + (hz ? 1 : 0), bx = x - (hz ? 0 : 1), by = y - (hz ? 1 : 0);
          if (!cellFreeFor(ax, ay, null) || !cellFreeFor(bx, by, null)) continue;
          // まちの ちかく ほど よい（たてもの・えき が ちかい）
          var score = 0;
          for (var bk in buildings) {
            var bp = bk.split(','), bs = bSize(buildings[bk]);
            var d = rectDist(x, y, 1, 1, +bp[0], +bp[1], bs.w, bs.h);
            if (d <= (isStationKind(buildings[bk].kind) ? STATION_AREA : 4)) score += isStationKind(buildings[bk].kind) ? 3 : 1;
          }
          if (score < 1) continue;
          cand.push({ k: k, x: x, y: y, hz: hz, score: score + (keep[k] ? 2 : 0) + hash2(x, y) * 0.5 });
        }
        cand.sort(function (a, b) { return b.score - a.score; });
        var out = [], maxN = Math.max(1, Math.floor(Object.keys(rails).length / 12));
        cand.forEach(function (c) {
          if (out.length >= maxN) return;
          if (out.some(function (o) { return Math.max(Math.abs(o.x - c.x), Math.abs(o.y - c.y)) < 8; })) return;
          var old = keep[c.k];
          out.push({ k: c.k, x: c.x, y: c.y, hz: c.hz, on: old ? old.on : false, arm: old ? old.arm : 0 });
        });
        crossings = out;
      }
      function ensureCrossings() {
        var now = performance.now();
        // こどもが かつ： みちの うえに おかれた ものが あれば その マスの みちを けす（つくるモード中も）
        if (now - roadTidyAt > 500) { roadTidyAt = now; if (tidyRoads()) saveSoon(); }
        var s = crossingSig();
        if (s !== crossSig || now - crossAt > 4000) { crossSig = s; crossAt = now; computeCrossings(); }
      }
      // おとの がわが つかう： いまの カメラの まんなか（マス単位）
      function soundPos(x, y) {
        var ts = TILE * cam.zoom, ccx = cam.x + viewW / ts / 2, ccy = cam.y + viewH / ts / 2;
        var vis = x >= cam.x - 0.5 && x <= cam.x + viewW / ts + 0.5 && y >= cam.y - 0.5 && y <= cam.y + viewH / ts + 0.5;
        return { x: x, y: y, dist: Math.hypot(x + 0.5 - ccx, y + 0.5 - ccy), visible: vis && !document.getElementById('mapView').hidden, zoom: cam.zoom };
      }
      // まいフレーム： でんしゃが ちかい ふみきりを うごかす（はいる／でる ときに おとへ しらせる）
      function updateCrossings(dt) {
        ensureCrossings();
        var tnow = performance.now();
        if (tnow - swTidyAt > 1000) { swTidyAt = tnow; tidySwitches(); }
        var poses = [];
        trains.forEach(function (tr) { if (tr.st) carPoses(tr).forEach(function (p) { poses.push(p); }); });
        crossings.forEach(function (c) {
          var cx = (c.x + 0.5) * TILE, cy = (c.y + 0.5) * TILE, near = false;
          for (var i = 0; i < poses.length; i++) if (Math.hypot(poses[i].x - cx, poses[i].y - cy) < TILE * 2.6) { near = true; break; }
          if (near !== c.on) {
            c.on = near;
            var info = soundPos(c.x, c.y); info.id = c.k;
            notifySound(near ? 'crossing-start' : 'crossing-stop', info);
          }
          c.arm += ((c.on ? 1 : 0) - c.arm) * Math.min(1, dt * 3);
        });
      }
      function crossingSide(c) {
        // みちの むき： せんろが よこ なら みちは たて
        return c.hz ? [[0, 1], [0, -1]] : [[1, 0], [-1, 0]];
      }
      // みち（せんろの したに える）
      function drawCrossingRoads(g, ts, x0, y0, x1, y1) {
        crossings.forEach(function (c) {
          if (c.x < x0 - 2 || c.x > x1 + 2 || c.y < y0 - 2 || c.y > y1 + 2) return;
          var cx = (c.x + 0.5 - cam.x) * ts, cy = (c.y + 0.5 - cam.y) * ts;
          g.save(); g.translate(cx, cy); if (!c.hz) g.rotate(Math.PI / 2);
          // みちは たて（ローカル y）に のびる（ほんとうの みちが ある ときは みちの ほうで える）
          if (!c.real) { g.fillStyle = '#8e969d'; g.fillRect(-ts * 0.36, -ts * 1.5, ts * 0.72, ts * 3); }
          g.fillStyle = '#5f676e'; g.fillRect(-ts * 0.5, -ts * 0.42, ts * 1.0, ts * 0.84);
          g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = Math.max(1, ts * 0.03);
          g.beginPath(); g.moveTo(-ts * 0.33, -ts * 1.5); g.lineTo(-ts * 0.33, -ts * 0.5); g.moveTo(ts * 0.33, -ts * 1.5); g.lineTo(ts * 0.33, -ts * 0.5);
          g.moveTo(-ts * 0.33, ts * 0.5); g.lineTo(-ts * 0.33, ts * 1.5); g.moveTo(ts * 0.33, ts * 0.5); g.lineTo(ts * 0.33, ts * 1.5); g.stroke();
          // とまれの せん
          g.lineWidth = Math.max(2, ts * 0.06);
          g.beginPath(); g.moveTo(-ts * 0.33, -ts * 0.72); g.lineTo(ts * 0.33, -ts * 0.72); g.moveTo(-ts * 0.33, ts * 0.72); g.lineTo(ts * 0.33, ts * 0.72); g.stroke();
          g.restore();
        });
      }
      // しゃだんき・ふみきりの ランプ（いちばん うえに える）
      function drawCrossingGates(g, ts, now, x0, y0, x1, y1) {
        crossings.forEach(function (c) {
          if (c.x < x0 - 2 || c.x > x1 + 2 || c.y < y0 - 2 || c.y > y1 + 2) return;
          var cx = (c.x + 0.5 - cam.x) * ts, cy = (c.y + 0.5 - cam.y) * ts;
          var blink = c.on && Math.floor(now / 380) % 2 === 0;
          if (LOD) {
            g.fillStyle = c.on ? (blink ? '#ff3b3b' : '#7a1d1d') : '#ffd23f';
            g.beginPath(); g.arc(cx, cy, ts * 0.22, 0, 7); g.fill();
            return;
          }
          // 2つの けいほうき（みちの りょうがわ、せんろを はさんで たいかくに）
          [[1, -1], [-1, 1]].forEach(function (sg) {
            var px = sg[0] * ts * 0.48, py = sg[1] * ts * 0.62;
            // はしら・ばつじるし・ランプ（ポストは まっすぐ たてに える）
            var wx = cx + (c.hz ? px : -py), wy = cy + (c.hz ? py : px);
            g.fillStyle = 'rgba(30,50,40,0.25)'; g.beginPath(); g.ellipse(wx + ts * 0.04, wy + ts * 0.02, ts * 0.1, ts * 0.04, 0, 0, 7); g.fill();
            g.fillStyle = '#e6e6e6'; g.fillRect(wx - ts * 0.025, wy - ts * 0.62, ts * 0.05, ts * 0.62);
            g.fillStyle = '#1d1d1d'; g.fillRect(wx - ts * 0.025, wy - ts * 0.3, ts * 0.05, ts * 0.06);
            g.save(); g.translate(wx, wy - ts * 0.6);
            [Math.PI / 5, -Math.PI / 5].forEach(function (ra) {
              g.save(); g.rotate(ra);
              g.fillStyle = '#ffd23f'; g.fillRect(-ts * 0.2, -ts * 0.04, ts * 0.4, ts * 0.08);
              g.fillStyle = '#1d1d1d'; g.fillRect(-ts * 0.08, -ts * 0.04, ts * 0.06, ts * 0.08); g.fillRect(ts * 0.06, -ts * 0.04, ts * 0.06, ts * 0.08);
              g.restore();
            });
            g.restore();
            g.fillStyle = '#1d1d1d'; roundRectPath(g, wx - ts * 0.17, wy - ts * 0.48, ts * 0.34, ts * 0.13, ts * 0.06); g.fill();
            [[-0.09, blink], [0.09, c.on && !blink]].forEach(function (lp) {
              g.fillStyle = lp[1] ? '#ff3b3b' : '#5a1a1a';
              g.beginPath(); g.arc(wx + ts * lp[0], wy - ts * 0.415, ts * 0.05, 0, 7); g.fill();
              if (lp[1]) { g.fillStyle = 'rgba(255,60,60,0.3)'; g.beginPath(); g.arc(wx + ts * lp[0], wy - ts * 0.415, ts * 0.13, 0, 7); g.fill(); }
            });
          });
          // しゃだんかん（はしらの うえに える）
          [[1, -1], [-1, 1]].forEach(function (sg) {
            g.save(); g.translate(cx, cy); if (!c.hz) g.rotate(Math.PI / 2);
            var px = sg[0] * ts * 0.48, py = sg[1] * ts * 0.62;
            // しゃだんかん（みちを ふさぐ よこぼう。あがって いる ときは たて）
            var ang = (1 - c.arm) * (Math.PI / 2);
            g.save(); g.translate(px, py); g.rotate(ang);
            var len = ts * 0.86;
            for (var s = 0; s < 6; s++) { g.fillStyle = s % 2 ? '#1d1d1d' : '#ffd23f'; g.fillRect(-sg[0] * len * s / 6 - (sg[0] > 0 ? len / 6 : 0), -ts * 0.025, len / 6, ts * 0.05); }
            g.restore();
            g.restore();
          });
        });
      }
