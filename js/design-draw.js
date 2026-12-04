'use strict';
// たてものの デザイン（designs.js）を えがく 部品。index.html（ゲーム）と designer.html の りょうほうが よむ。
// ページごとに ちがう もの（designNightAmt・drawDesign・drawDesignLights）は それぞれの ページに ある。
      function designFrac(v) { return v - Math.floor(v); }
      function designSlotColor(fill, slots, seed) {
        if (typeof fill !== 'string' || fill.charAt(0) !== '@') return fill;
        var nm = fill.slice(1), arr = slots && slots[nm];
        if (!arr || !arr.length) return '#cccccc';
        var mul = nm === 'wall' ? 7.31 : nm === 'roof' ? 13.7 : 3.97;
        return arr[Math.floor(designFrac(seed * mul) * arr.length) % arr.length];
      }
      function designRoundRect(g, x, y, w, h, r) {
        r = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2));
        g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
        g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h); g.lineTo(x + r, y + h);
        g.quadraticCurveTo(x, y + h, x, y + h - r); g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath();
      }
      function designShapePath(g, s, sx, sy, ts) {
        var X = function (v) { return sx + v * ts; }, Y = function (v) { return sy + v * ts; };
        if (s.t === 'rect') { designRoundRect(g, X(s.x), Y(s.y), s.w * ts, s.h * ts, (s.r || 0) * ts); return true; }
        if (s.t === 'ellipse') { g.beginPath(); g.ellipse(X(s.x + s.w / 2), Y(s.y + s.h / 2), Math.abs(s.w) * ts / 2, Math.abs(s.h) * ts / 2, 0, 0, Math.PI * 2); return true; }
        if (s.t === 'poly' || s.t === 'line') {
          if (!s.pts || s.pts.length < 2) return false;
          g.beginPath(); g.moveTo(X(s.pts[0][0]), Y(s.pts[0][1]));
          for (var i = 1; i < s.pts.length; i++) g.lineTo(X(s.pts[i][0]), Y(s.pts[i][1]));
          if (s.t === 'poly') g.closePath();
          return true;
        }
        return false;
      }
              // もよう ぬり（s.pat = {k, c, s}： しゅるい・いろ・1つぶんの おおきさ（マス）。ぬりの うえに かさねて、かたちの なかだけに かく）
        var DESIGN_FADE = 1; // はなび など（burst）の うすさ。1かたちごとに 1へ もどす
var DESIGN_ANIM = null; // {t: ミリびょう, move: はしっている, work: しごとちゅう}。くるまの え を かく ときだけ セットする（たてものは null）
        function designAnimApply(g, an, sx, sy, ts) {
          var A = DESIGN_ANIM; if (!A || !an) return;
          var w = an.w || 'move';
          if (!(w === 'all' || (w === 'move' && A.move) || (w === 'work' && A.work))) return;
          var ph = A.t / 1000 * (an.sp || 1) * Math.PI * 2, px = sx + (an.px || 0) * ts, py = sy + (an.py || 0) * ts, a = an.a === undefined ? 0.3 : an.a;
          if (an.k === 'rot') { g.translate(px, py); g.rotate(ph); g.translate(-px, -py); }
          else if (an.k === 'sway') { g.translate(px, py); g.rotate(Math.sin(ph) * a); g.translate(-px, -py); }
          else if (an.k === 'orbit') { g.translate(px, py); g.rotate(ph); g.translate(-px, -py); var ox = sx + (an.cx || 0) * ts, oy = sy + (an.cy || 0) * ts; g.translate(ox, oy); g.rotate(-ph); g.translate(-ox, -oy); }
          else if (an.k === 'path' && an.pts && an.pts.length > 1) {
            var PP = an.pts, PL = an._L;
            if (!PL) { PL = [0]; for (var pi = 1; pi <= PP.length; pi++) { var pa = PP[pi - 1], pb = PP[pi % PP.length]; PL.push(PL[pi - 1] + Math.hypot(pb[0] - pa[0], pb[1] - pa[1])); } Object.defineProperty(an, '_L', { value: PL, enumerable: false }); }
            var pu = (((A.t / 1000 * (an.sp || 0.1) + (an.ph || 0)) % 1) + 1) % 1 * PL[PL.length - 1], pk = 1;
            while (pk < PL.length - 1 && PL[pk] < pu) pk++;
            var q0 = PP[pk - 1], q1 = PP[pk % PP.length], pf = (pu - PL[pk - 1]) / ((PL[pk] - PL[pk - 1]) || 1), qx = q0[0] + (q1[0] - q0[0]) * pf, qy = q0[1] + (q1[1] - q0[1]) * pf;
            g.translate((qx - (an.cx || 0)) * ts, (qy - (an.cy || 0)) * ts);
            if (an.rot) { var rx0 = sx + (an.cx || 0) * ts, ry0 = sy + (an.cy || 0) * ts; g.translate(rx0, ry0); g.rotate(Math.atan2(q1[1] - q0[1], q1[0] - q0[0])); g.translate(-rx0, -ry0); }
          }
          else if (an.k === 'pulse') { var pk0 = 1 + Math.sin(ph) * a; g.translate(px, py); if (an.m === 'y') g.scale(1, pk0); else g.scale(pk0, pk0); g.translate(-px, -py); }
          else if (an.k === 'burst') {
            var bu = (((A.t / 1000 * (an.sp || 0.2) + (an.ph || 0)) % 1) + 1) % 1, bn = designNightAmt();
            if (bu > 0.72 || bn < 0.05) { DESIGN_FADE = 0; return; }
            var bk = bu / 0.72, be = 1 - (1 - bk) * (1 - bk);
            DESIGN_FADE = bn * (1 - bk * bk * bk) * Math.min(1, bk * 12);
            var bsc = 0.08 + 0.92 * be; g.translate(px, py); g.scale(bsc, bsc); g.translate(-px, -py);
          }
          else if (an.k === 'bob') g.translate(0, Math.sin(ph) * a * ts);
          else if (an.k === 'slide') g.translate(Math.sin(ph) * a * ts, 0);
        }
        var DESIGN_PATS = ['hline', 'stripe', 'board', 'brick', 'stone', 'tile', 'check', 'dot', 'scale'];

        // つやつや（陰影）： デザインに shade:1 を つけると、ぬりに うえから ひかりの グラデーションと ハイライトを かさねる
        function designShadeRgb(c) { var m = /^#([0-9a-f]{6})$/i.exec(c || ''); if (!m) return null; var n = parseInt(m[1], 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
        function designShadeMix(rgb, t) { var k = Math.abs(t), to = t > 0 ? [255, 250, 235] : [78, 62, 118]; return 'rgb(' + Math.round(rgb[0] + (to[0] - rgb[0]) * k) + ',' + Math.round(rgb[1] + (to[1] - rgb[1]) * k) + ',' + Math.round(rgb[2] + (to[2] - rgb[2]) * k) + ')'; } // かげは くろでなく あおむらさきへ（にごらない）
        function designShadeOk(s, rgb) { return rgb && (s.t === 'rect' || s.t === 'ellipse' || s.t === 'poly') && !s.ns && !s.lit && (s.a === undefined || s.a >= 0.9) && (rgb[0] + rgb[1] + rgb[2] > 90); }
        function designShadeFill(g, s, sx, sy, ts, fill) {
          var rgb = designShadeRgb(fill), b = designPatBox(s); if (!designShadeOk(s, rgb) || !b || b.w <= 0 || b.h <= 0) return fill;
          var y0 = sy + b.y * ts, gr = g.createLinearGradient(0, y0, 0, y0 + b.h * ts);
          gr.addColorStop(0, designShadeMix(rgb, 0.22)); gr.addColorStop(0.5, fill); gr.addColorStop(1, designShadeMix(rgb, -0.15));
          return gr;
        }
        function designShadeGloss(g, s, sx, sy, ts, fill) {
          var rgb = designShadeRgb(fill), b = designPatBox(s); if (!designShadeOk(s, rgb) || !b || b.w * b.h < 0.012) return;
          var x0 = sx + b.x * ts, y0 = sy + b.y * ts, w = b.w * ts, h = b.h * ts, r = Math.max(w, h) * 0.8;
          g.save(); g.clip();
          var rg = g.createRadialGradient(x0 + w * 0.28, y0 + h * 0.18, 0, x0 + w * 0.28, y0 + h * 0.18, r);
          rg.addColorStop(0, 'rgba(255,255,255,0.55)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
          g.fillStyle = rg; g.fillRect(x0 - 2, y0 - 2, w + 4, h + 4);
          g.restore();
        }
        function designPatBox(s) {
          if (s.t === 'rect' || s.t === 'ellipse') return { x: Math.min(s.x, s.x + s.w), y: Math.min(s.y, s.y + s.h), w: Math.abs(s.w), h: Math.abs(s.h) };
          if (!s.pts || !s.pts.length) return null;
          var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
          s.pts.forEach(function (p) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
          return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
        }
        function designPatRand(n) { var v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); }
        function designPattern(g, s, sx, sy, ts, col) {
          var p = s.pat, b = designPatBox(s); if (!p || !b || b.w <= 0 || b.h <= 0) return;
          var x0 = sx + b.x * ts, y0 = sy + b.y * ts, w = b.w * ts, h = b.h * ts, x1 = x0 + w, y1 = y0 + h;
          var st = Math.max(3, (p.s || 0.1) * ts);
          if ((w / st) * (h / st) > 8000) st = Math.sqrt(w * h / 8000);
          var lw = Math.max(1, st * 0.09), r, c, x, y;
          g.strokeStyle = col; g.fillStyle = col; g.lineWidth = lw; g.lineCap = 'butt';
          g.beginPath();
          if (p.k === 'hline') { for (y = y0 + st; y < y1; y += st) { g.moveTo(x0, y); g.lineTo(x1, y); } }
          else if (p.k === 'stripe') { for (x = x0 + st; x < x1; x += st) { g.moveTo(x, y0); g.lineTo(x, y1); } }
          else if (p.k === 'tile') { for (y = y0 + st; y < y1; y += st) { g.moveTo(x0, y); g.lineTo(x1, y); } for (x = x0 + st; x < x1; x += st) { g.moveTo(x, y0); g.lineTo(x, y1); } }
          else if (p.k === 'board') {
            for (r = 0, y = y0; y < y1; r++, y += st) {
              if (r) { g.moveTo(x0, y); g.lineTo(x1, y); }
              for (x = x0 + (r % 2 ? st * 2.2 : st * 0.7); x < x1; x += st * 4) { g.moveTo(x, y); g.lineTo(x, Math.min(y + st, y1)); }
            }
          }
          else if (p.k === 'brick') {
            var rh = st * 0.5;
            for (r = 0, y = y0; y < y1; r++, y += rh) {
              if (r) { g.moveTo(x0, y); g.lineTo(x1, y); }
              for (x = x0 + (r % 2 ? st * 0.5 : st); x < x1; x += st) { g.moveTo(x, y); g.lineTo(x, Math.min(y + rh, y1)); }
            }
          }
          else if (p.k === 'stone') {
            var sh = st * 0.6;
            for (r = 0, y = y0; y < y1; r++, y += sh) {
              if (r) { g.moveTo(x0, y); g.lineTo(x1, y); }
              x = x0 - designPatRand(r + 1) * st;
              for (c = 0; x < x1; c++) { x += st * (0.7 + 0.8 * designPatRand(r * 131 + c + 7)); if (x > x0 && x < x1) { g.moveTo(x, y); g.lineTo(x, Math.min(y + sh, y1)); } }
            }
          }
          else if (p.k === 'check') {
            for (r = 0, y = y0; y < y1; r++, y += st) for (c = 0, x = x0; x < x1; c++, x += st) if ((r + c) % 2 === 0) g.rect(x, y, st, st);
            g.fill(); return;
          }
          else if (p.k === 'dot') {
            var dr = st * 0.14;
            for (r = 0, y = y0 + st / 2; y < y1; r++, y += st * 0.5) for (x = x0 + (r % 2 ? st : st / 2); x < x1; x += st) { g.moveTo(x + dr, y); g.arc(x, y, dr, 0, Math.PI * 2); }
            g.fill(); return;
          }
          else if (p.k === 'scale') {
            var sr = st * 0.5, srh = st * 0.5;
            for (r = 0, y = y0 + sr; y < y1 + sr; r++, y += srh) for (x = x0 + (r % 2 ? 0 : sr); x < x1 + sr; x += st) { g.moveTo(x + sr, y); g.arc(x, y, sr, 0, Math.PI, false); }
          }
          g.stroke();
        }
      function designTop(d) {
        var m = d.h;
        (d.shapes || []).forEach(function (s) {
          if (s.t === 'rect' || s.t === 'ellipse') m = Math.min(m, s.y, s.y + s.h);
          else if (s.pts) s.pts.forEach(function (p) { m = Math.min(m, p[1]); });
          else if (s.t === 'text') m = Math.min(m, s.y - (s.size || 0.2) / 2);
        });
        return Math.round(m * 1000) / 1000;
      }
