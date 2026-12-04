      'use strict';
      // みち・まちが そだつ・しぜん・しらべる カード・ヒント・じどう きろく（もとは index.html の 1つの スクリプト。じゅんばんに よむ）
      /* ---------- しゅうにゅう・しげん（やさしい待ち） ---------- */
      var workFxTimer = 0;
      /* ---------- みち（どうろ）： 🏗️まち が ON の あいだ、えきの まえから じどうで すこしずつ のびる ----------
         プレイヤーは みちを しかない。たてものは みちぞいに だけ たつ（みちが さき、たてものは あと）。
         みちと みちの あいだは ROAD_GAP マス あける（いえが みちに むいて ならぶ くかく）。
         せんろを まっすぐ ちょっかくに よこぎる ところは ふみきり。
         こどもが みちの うえに せんろ・たてもの などを おいたら、その マスの みちは きえる（こどもが かつ）。
         ほぞんは roads: {"x,y": 1}（ない きゅうセーブは みち なし） */
      // (x,y) に みちを おくと 2×2 の ふとい かたまりに なるか
      function road2x2(x, y) {
        for (var ox = -1; ox <= 0; ox++) for (var oy = -1; oy <= 0; oy++) {
          var n = 0;
          for (var a = 0; a < 2; a++) for (var b = 0; b < 2; b++) { var cx = x + ox + a, cy = y + oy + b; if ((cx !== x || cy !== y) && roads[key(cx, cy)]) n++; }
          if (n === 3) return true;
        }
        return false;
      }
      // すでに できた 2×2 は 1マス へらして ほそくする（まわりに つながって いない マスを えらぶ）
      function thinRoads() {
        var gone = false;
        for (var k in roads) {
          var p = k.split(','), x = +p[0], y = +p[1];
          if (!roads[k] || !roads[key(x + 1, y)] || !roads[key(x, y + 1)] || !roads[key(x + 1, y + 1)]) continue;
          var cells = [[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]];
          for (var i = 0; i < 4; i++) {
            var cx = cells[i][0], cy = cells[i][1], ck = key(cx, cy), out = 0;
            if (roads[ck] !== 1 || rails[ck]) continue;
            for (var d = 0; d < 4; d++) { var nx = cx + DX[d], ny = cy + DY[d]; if (roads[key(nx, ny)] && !(nx >= x && nx <= x + 1 && ny >= y && ny <= y + 1)) out++; }
            if (out === 0) { delete roads[ck]; gone = true; break; }
          }
        }
        return gone;
      }
      function roadOkCell(x, y) { return cellFreeFor(x, y, null) && !roads[key(x, y)]; }
      function roadStations() {
        return Object.keys(buildings).filter(function (k) { var b = buildings[k]; return isStationKind(b.kind) && !isUC(b); }).map(function (k) {
          var p = k.split(','), s = bSize(buildings[k]); return { k: k, x: +p[0], y: +p[1], w: s.w, h: s.h };
        });
      }
      function nearAnyStation(sts, x, y, r) {
        for (var i = 0; i < sts.length; i++) if (rectDist(sts[i].x, sts[i].y, sts[i].w, sts[i].h, x, y, 1, 1) <= r) return true;
        return false;
      }
      // みちが せんろを よこぎれる マス（まっすぐの せんろを ちょっかくに、くさはらの うえ）
      function roadCrossable(x, y, d) {
        var c = rails[key(x, y)];
        return !!c && c.t === 's' && terrAt(x, y) === '.' && (c.r % 2 === 0) === (d % 2 === 1);
      }
      // n に みちを のばして よいか： よこ（d に ちょっかく）に ROAD_GAP マス いないに ほかの みちが ない。
      // まえ（d の むき）が みちなら つながって よい（くかくが とじる）
      function roadSpacingOk(nx, ny, d) {
        for (var side = 1; side <= 3; side += 2) {
          var pd = (d + side) % 4;
          for (var s = 1; s <= ROAD_GAP; s++) if (roads[key(nx + DX[pd] * s, ny + DY[pd] * s)]) return false;
        }
        return true;
      }
      function roadNbDirs(x, y) { var o = []; for (var d = 0; d < 4; d++) if (roads[key(x + DX[d], y + DY[d])]) o.push(d); return o; }
      // まがりかどや わかれみちから ROAD_GAP マス いないに ほかの わかれみちを つくらない
      function branchNear(x, y, alongD) {
        for (var s = -ROAD_GAP; s <= ROAD_GAP; s++) {
          if (!s) continue;
          var bx = x + DX[alongD] * s, by = y + DY[alongD] * s;
          if (!roads[key(bx, by)]) continue;
          if (roadNbDirs(bx, by).length !== 2 || roadNbDirs(bx, by).some(function (dd) { return dd % 2 !== alongD % 2; })) return true;
        }
        return false;
      }
      function growRoadStep() {
        var sts = roadStations();
        if (!sts.length || Object.keys(roads).length >= ROAD_MAX) return false;
        // 1) みちが まだ つながって いない えき： えきの となりに さいしょの 1マス（せんろの はんたいがわ＝えきまえ を えらぶ）
        for (var i = 0; i < sts.length; i++) {
          var s = sts[i], touch = false, best = null;
          for (var yy = s.y - 1; yy <= s.y + s.h; yy++) for (var xx = s.x - 1; xx <= s.x + s.w; xx++) {
            var inX = xx >= s.x && xx < s.x + s.w, inY = yy >= s.y && yy < s.y + s.h;
            if (inX === inY) continue; // かどと なかは のぞく（となりの 4ほうこう だけ）
            if (roads[key(xx, yy)]) { touch = true; continue; }
            if (!roadOkCell(xx, yy)) continue;
            var out = !inY ? (yy < s.y ? 3 : 1) : (xx < s.x ? 2 : 0), sc = Math.random();
            for (var d0 = 0; d0 < 4; d0++) if (rails[key(xx + DX[d0], yy + DY[d0])]) sc -= 5;
            if (roadOkCell(xx + DX[out], yy + DY[out])) sc += 3;
            if (!best || sc > best.sc) best = { x: xx, y: yy, sc: sc };
          }
          if (!touch && best) { placeRoad(best.x, best.y); return true; }
        }
        var wideA = growAnchors();
        // 2) のばす： さきっぽを まっすぐ（いちばん おおい）／まがる／とちゅうから ちょっかくに わかれる
        var cands = [];
        for (var k in roads) {
          var p = k.split(','), x = +p[0], y = +p[1], nb = roadNbDirs(x, y);
          for (var d = 0; d < 4; d++) {
            if (nb.indexOf(d) >= 0) continue;
            var nx = x + DX[d], ny = y + DY[d], cross = false;
            if (!growArea(sts, nx, ny, wideA)) continue;
            // はし： まっすぐ のびた さきが みず（かわ・みずうみ）なら、BRIDGE_MAX マスいない の むこうぎしまで はしを かけて つなぐ
            if (terrAt(nx, ny) === 'W' && roads[k] === 1 && nb.length === 1 && nb[0] === opp(d)) {
              var bn = bridgeSpan(nx, ny, d);
              if (bn && roadSpacingOk(nx + DX[d] * bn, ny + DY[d] * bn, d) && nearAnyStation(sts, nx + DX[d] * bn, ny + DY[d] * bn, STATION_AREA + 1)) cands.push({ x: nx, y: ny, d: d, bridge: bn, sc: 8 + Math.random() * 4 });
              continue;
            }
            if (rails[key(nx, ny)]) {
              // ふみきり： せんろの むこうがわも いっしょに しく
              if (!roadCrossable(nx, ny, d) || !roadOkCell(nx + DX[d], ny + DY[d]) || !roadSpacingOk(nx + DX[d], ny + DY[d], d)) continue;
              if (crossingNear(nx, ny)) continue;
              cross = true;
            } else if (!roadOkCell(nx, ny)) continue;
            if (road2x2(nx, ny)) continue;
            if (!roadSpacingOk(nx, ny, d)) continue;
            var sc;
            if (nb.length === 0) sc = 6;
            else if (nb.length === 1) sc = nb[0] === opp(d) ? 10 : 2;              // まっすぐ／まがる
            else if (nb.length === 2 && nb[0] % 2 === nb[1] % 2 && d % 2 !== nb[0] % 2) { // まっすぐな とちゅうから わかれる
              if (branchNear(x, y, nb[0])) continue;
              sc = 3;
            } else continue;
            cands.push({ x: nx, y: ny, d: d, cross: cross, sc: sc + Math.random() * 4 });
          }
        }
        if (!cands.length) return false;
        cands.sort(function (a, b) { return b.sc - a.sc; });
        var c = cands[0];
        if (c.bridge) {
          for (var bi = 0; bi < c.bridge; bi++) placeRoad(c.x + DX[c.d] * bi, c.y + DY[c.d] * bi, 2); // はし（みずの うえ）
          placeRoad(c.x + DX[c.d] * c.bridge, c.y + DY[c.d] * c.bridge);
          return true;
        }
        placeRoad(c.x, c.y);
        if (c.cross) placeRoad(c.x + DX[c.d], c.y + DY[c.d]);
        return true;
      }
      // いきどまりの みちを、ちかくの ほかの みち（12マス いない）へ つなぐ（もどかしい ぶつぎれを なくす）
      var DEAD_LINK_MAX = 12, roadDeadTick = 0;
      function connectDeadEnd() {
        var tips = [], k, i;
        for (k in roads) {
          if (roads[k] !== 1 || rails[k]) continue;
          var p = k.split(','), x = +p[0], y = +p[1], nb = roadNbDirs(x, y);
          if (nb.length !== 1) continue;
          var stn = false;
          for (var d = 0; d < 4; d++) { var bk = bldMap[key(x + DX[d], y + DY[d])]; if (bk && buildings[bk] && isStationKind(buildings[bk].kind)) stn = true; }
          if (!stn) tips.push([x, y, nb[0]]);
        }
        for (i = tips.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = tips[i]; tips[i] = tips[j]; tips[j] = t; }
        for (i = 0; i < Math.min(8, tips.length); i++) {
          var tp = tips[i], tk = key(tp[0], tp[1]), prev = {}, q = [], found = null;
          prev[tk] = null;
          for (var d0 = 0; d0 < 4; d0++) { var fx = tp[0] + DX[d0], fy = tp[1] + DY[d0]; if (d0 !== tp[2] && roadOkCell(fx, fy) && !road2x2(fx, fy) && !prev[key(fx, fy)]) { prev[key(fx, fy)] = tk; q.push([fx, fy, 1]); } }
          for (var qi = 0; qi < q.length && !found; qi++) {
            var c = q[qi];
            for (var d1 = 0; d1 < 4; d1++) {
              var nx = c[0] + DX[d1], ny = c[1] + DY[d1], nk = key(nx, ny);
              if (nk === tk || prev[nk] !== undefined) continue;
              if (roads[nk]) { found = c; break; }
              if (c[2] < DEAD_LINK_MAX && roadOkCell(nx, ny) && !road2x2(nx, ny)) { prev[nk] = key(c[0], c[1]); q.push([nx, ny, c[2] + 1]); }
            }
          }
          if (!found) continue;
          for (var ck = key(found[0], found[1]); ck && ck !== tk; ck = prev[ck]) { var cp = ck.split(','); placeRoad(+cp[0], +cp[1]); }
          return true;
        }
        return false;
      }
      var BRIDGE_MAX = 4;
      // (x,y) から d の むきに みずが つづく マスすう（BRIDGE_MAX まで）。むこうぎしが あいた くさはらなら その マスすう、ダメなら 0
      function bridgeSpan(x, y, d) {
        for (var n = 0; n <= BRIDGE_MAX; n++) {
          var cx = x + DX[d] * n, cy = y + DY[d] * n, ck = key(cx, cy);
          if (terrAt(cx, cy) === 'W') {
            if (n === BRIDGE_MAX || rails[ck] || bldMap[ck] || decor[ck] || roads[ck] || landmarkMap[ck]) return 0;
            continue;
          }
          return n > 0 && roadOkCell(cx, cy) ? n : 0;
        }
        return 0;
      }
      function crossingNear(x, y) {
        for (var k in roads) {
          if (!rails[k]) continue;
          var p = k.split(',');
          if (Math.max(Math.abs(+p[0] - x), Math.abs(+p[1] - y)) < 6) return true;
        }
        return false;
      }
      function placeRoad(x, y, v) {
        roads[key(x, y)] = v || 1; lastRoadAt = performance.now(); lastRoadCell = [x, y];
        notifySound('road-grow', soundPos(x, y));
      }
      // こどもが かつ： みちの うえに せんろ（ふみきりに ならない もの）・たてもの・かざり・なかま などが きたら その マスの みちを けす
      function tidyRoads() {
        var gone = false;
        for (var k in roads) {
          var p = k.split(','), x = +p[0], y = +p[1];
          var blocked = (terrAt(x, y) !== '.' && !(roads[k] === 2 && terrAt(x, y) === 'W')) || bldMap[k] || decor[k] || landmarkMap[k] || mineMap[k] || hasWorker(x, y);
          if (!blocked && rails[k]) {
            var nb = roadNbDirs(x, y);
            blocked = !nb.some(function (d) { return roadCrossable(x, y, d); });
          }
          if (blocked) { delete roads[k]; gone = true; }
        }
        if (thinRoads()) gone = true;
        return gone;
      }
      // ひろい ゆっくり そだつ エリア： えき（まわり 16マス）と、こどもが たてた たてもの（まわり 8マス）
      var WIDE_STATION = 16, WIDE_PLAYER = 8, WIDE_SLOW = 0.3;
      function growAnchors() {
        var out = [];
        for (var k in buildings) {
          var b = buildings[k]; if (!b || isUC(b)) continue;
          var st = isStationKind(b.kind); if (b.auto && !st) continue;
          var p = k.split(','), sz = bSize(b); out.push({ x: +p[0], y: +p[1], w: sz.w, h: sz.h, r: st ? WIDE_STATION : WIDE_PLAYER });
        }
        return out;
      }
      function growArea(sts, x, y, anchors) {
        if (nearAnyStation(sts, x, y, STATION_AREA + 1)) return true;
        if (Math.random() >= WIDE_SLOW) return false;
        for (var i = 0; i < anchors.length; i++) { var a = anchors[i]; if (rectDist(a.x, a.y, a.w, a.h, x, y, 1, 1) <= a.r) return true; }
        return false;
      }
      // みちに となりあう あいた マス（えきの はんいの なか）＝ たてものを たてる ばしょ の こうほ
      function roadSideCells(s) {
        var out = [];
        for (var k in roads) {
          var p = k.split(','), x = +p[0], y = +p[1];
          if (rectDist(s.x, s.y, s.w, s.h, x, y, 1, 1) > (s.r || STATION_AREA)) continue;
          for (var d = 0; d < 4; d++) { var nx = x + DX[d], ny = y + DY[d]; if (!roads[key(nx, ny)] && cellFreeFor(nx, ny, null)) out.push([nx, ny]); }
        }
        return out;
      }
      function fpOnRoad(fp) {
        for (var yy = fp.y; yy < fp.y + fp.h; yy++) for (var xx = fp.x; xx < fp.x + fp.w; xx++) if (roads[key(xx, yy)]) return true;
        return false;
      }
      function fpTouchesRoad(fp) {
        for (var yy = fp.y - 1; yy <= fp.y + fp.h; yy++) for (var xx = fp.x - 1; xx <= fp.x + fp.w; xx++) {
          var inX = xx >= fp.x && xx < fp.x + fp.w, inY = yy >= fp.y && yy < fp.y + fp.h;
          if (inX !== inY && roads[key(xx, yy)]) return true;
        }
        return false;
      }
      // みちを える（せんろより した）。となりの みちへ うでを のばして つなぐ。えきにも つなぐ
      function drawRoads(g, ts, x0, y0, x1, y1) {
        var any = false;
        for (var k0 in roads) { any = true; break; }
        if (!any) return;
        var W = ts * 0.72, S = ts * 0.92;
        for (var y = y0 - 1; y <= y1 + 1; y++) for (var x = x0 - 1; x <= x1 + 1; x++) {
          if (!roads[key(x, y)]) continue;
          var cx = (x + 0.5 - cam.x) * ts, cy = (y + 0.5 - cam.y) * ts, arms = [];
          for (var d = 0; d < 4; d++) {
            var nk = key(x + DX[d], y + DY[d]);
            if (roads[nk] || (bldMap[nk] && buildings[bldMap[nk]] && isStationKind(buildings[bldMap[nk]].kind))) arms.push(d);
          }
          var isBr = roads[key(x, y)] === 2;
          // ほどう → しゃどう の じゅん（はしは きの はしげた ＋ きの ゆか）
          (isBr ? [[S, '#6b4a2b'], [W, LOD ? '#b88c58' : '#c49a63']] : [[S, '#d9d3c4'], [W, LOD ? '#7f878e' : '#7d858c']]).forEach(function (lay) {
            var w = lay[0]; g.fillStyle = lay[1];
            g.fillRect(cx - w / 2, cy - w / 2, w, w);
            arms.forEach(function (d) {
              if (d === 0) g.fillRect(cx, cy - w / 2, ts / 2 + 0.5, w);
              else if (d === 2) g.fillRect(cx - ts / 2 - 0.5, cy - w / 2, ts / 2 + 0.5, w);
              else if (d === 1) g.fillRect(cx - w / 2, cy, w, ts / 2 + 0.5);
              else g.fillRect(cx - w / 2, cy - ts / 2 - 0.5, w, ts / 2 + 0.5);
            });
          });
          if (isBr) {
            if (LOD) continue;
            // いたの すじ・りょうがわの てすり
            g.strokeStyle = 'rgba(90,60,30,0.45)'; g.lineWidth = Math.max(1, ts * 0.025);
            var horiz = arms.length && arms.every(function (d) { return d % 2 === 0; });
            g.beginPath();
            for (var pi = -2; pi <= 2; pi++) { var po2 = pi * ts * 0.17; if (horiz) { g.moveTo(cx + po2, cy - W / 2); g.lineTo(cx + po2, cy + W / 2); } else { g.moveTo(cx - W / 2, cy + po2); g.lineTo(cx + W / 2, cy + po2); } }
            g.stroke();
            g.strokeStyle = '#d2403a'; g.lineWidth = Math.max(1.5, ts * 0.05); g.lineCap = 'round';
            g.beginPath();
            if (horiz) { g.moveTo(cx - ts / 2, cy - W / 2); g.lineTo(cx + ts / 2, cy - W / 2); g.moveTo(cx - ts / 2, cy + W / 2); g.lineTo(cx + ts / 2, cy + W / 2); }
            else { g.moveTo(cx - W / 2, cy - ts / 2); g.lineTo(cx - W / 2, cy + ts / 2); g.moveTo(cx + W / 2, cy - ts / 2); g.lineTo(cx + W / 2, cy + ts / 2); }
            g.stroke();
            continue;
          }
          if (LOD || rails[key(x, y)]) continue;
          // まんなかの しろい てんせん（まっすぐな ところ だけ）
          if (arms.length === 2 && arms[0] % 2 === arms[1] % 2) {
            g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = Math.max(1, ts * 0.04);
            g.beginPath();
            if (arms[0] % 2 === 0) { g.moveTo(cx - ts * 0.3, cy); g.lineTo(cx - ts * 0.08, cy); g.moveTo(cx + ts * 0.08, cy); g.lineTo(cx + ts * 0.3, cy); }
            else { g.moveTo(cx, cy - ts * 0.3); g.lineTo(cx, cy - ts * 0.08); g.moveTo(cx, cy + ts * 0.08); g.lineTo(cx, cy + ts * 0.3); }
            g.stroke();
          }
        }
      }
      /* ---------- まちが そだつ（自動発展）： 駅の ちかくに 工事現場が でき、時間が たつと たてものが できあがる ----------
         たてものの データに uc（0〜1＝工事の すすみぐあい）と auto（じどうで たった しるし）を つける。
         自動の たてものは むりょう（けしても お金は もどらない）。工事は でんしゃが はしっている 間だけ すすむ */
      var autoGrow = false, growTick = 0, GROW_EVERY = 14, GROW_MAX_SITES = 2;
      var UC_SECONDS = { house: 18, house_big: 30, building: 36, building_big: 55, super: 40, cottage: 18, manor: 36, apartment: 40, towerm: 60 };
      function isUC(b) { return b && typeof b.uc === 'number'; }
      function ucSeconds(kind) { return UC_SECONDS[kind] || 24; }
      // 線路の すぐ となりには たてない（あとから せんろを ひく じゃまに ならない ように）
      function nearRail(ax, ay, w, h) {
        for (var y = ay - 1; y <= ay + h; y++) for (var x = ax - 1; x <= ax + w; x++) if (rails[key(x, y)]) return true;
        return false;
      }
      function pickGrowKind(houses) {
        var r = Math.random();
        if (houses >= 8 && r < 0.06) return 'building_big';
        if (houses >= 6 && r < 0.12) return 'mansion';
        if (houses >= 4 && r < 0.2) return 'building';
        if (r < 0.32) { var shops = ['pan', 'konbini', 'hanaya', 'honya', 'cake', 'ramen', 'restaurant']; return houses >= 10 && Math.random() < 0.2 ? 'super' : shops[Math.floor(Math.random() * shops.length)]; }
        if (r < 0.48) return 'house_big';
        return 'house';
      }
      function trySpawnSite() {
        var stations = Object.keys(buildings).filter(function (k) { var b = buildings[k]; return isStationKind(b.kind) && !isUC(b); });
        if (!stations.length) return false;
        var anchorsW = growAnchors();
        for (var tries = 0; tries < 30; tries++) {
          var wide = Math.random() < 0.35 && anchorsW.length, rad = STATION_AREA, sk, sp, sx, sy, ss;
          if (wide) { var an = anchorsW[Math.floor(Math.random() * anchorsW.length)]; sx = an.x; sy = an.y; ss = { w: an.w, h: an.h }; rad = an.r; }
          else { sk = stations[Math.floor(Math.random() * stations.length)]; sp = sk.split(','); sx = +sp[0]; sy = +sp[1]; ss = bSize(buildings[sk]); }
          var houses = 0;
          for (var hk in buildings) { var hb = buildings[hk]; if (/^house|^building/.test(hb.kind) && !isUC(hb)) { var hp = hk.split(','), hs = bSize(hb); if (rectDist(sx, sy, ss.w, ss.h, +hp[0], +hp[1], hs.w, hs.h) <= STATION_AREA) houses++; } }
          var kind = pickGrowKind(houses);
          // みちぞいの あいた マスに たてる（みちが まだ ない えきの まわりには たてない）
          var side = roadSideCells({ x: sx, y: sy, w: ss.w, h: ss.h, r: rad });
          if (!side.length) continue;
          var pick = side[Math.floor(Math.random() * side.length)], tx = pick[0], ty = pick[1];
          var fp = chooseFootprint(kind, tx, ty, null);
          if (!fp || nearRail(fp.x, fp.y, fp.w, fp.h) || fpOnRoad(fp) || !fpTouchesRoad(fp)) continue;
          if (rectDist(sx, sy, ss.w, ss.h, fp.x, fp.y, fp.w, fp.h) > rad) continue;
          buildings[key(fp.x, fp.y)] = { kind: kind, w: fp.w, h: fp.h, v: rollV(), uc: 0, auto: 1 };
          notifySound('grow-start', { kind: kind });
          rebuildBldMap();
          addFloat(fp.x + (fp.w - 1) / 2, fp.y + (fp.h - 1) / 2, '🚧', '#ff8a3d');
          sfx('grow_start');
          return true;
        }
        return false;
      }
      // 1びょうごと（つくるモード中は よばれない）
      /* ---------- しぜんに そだつ： 平地に 花ばたけと 木が ゆっくり ふえる ----------
         花（flora）は じゃまに ならない（たてものや せんろが のると きえる）。木（decor に g＝はえた じかん）は ブルドーザーで かたづける ふつうの 木。
         まちの そだつ はんいの そとだけに はえる（みち・たてものの じゃまを しない）。ようすを ふやす ときは NATURE_* を かえる */
      var NATURE_EVERY = 10, NATURE_FLORA_MAX = 500, NATURE_TREE_MAX = 160, natureTick = 0, FLORA_COLS = ['#ff6fa5', '#ffd23f', '#ffffff', '#c77dff', '#ff8a3d'];
      function natureCellOk(x, y, tree, anchors) {
        if (x < 2 || y < 2 || x >= COLS - 2 || y >= ROWS - 2) return false;
        var k = key(x, y);
        if (terrain[y][x] !== '.' || rails[k] || roads[k] || bldMap[k] || decor[k] || flora[k] || landmarkMap[k] || mineMap[k] || hasWorker(x, y)) return false;
        if (tree) {
          for (var i = 0; i < anchors.length; i++) { var a = anchors[i]; if (rectDist(a.x, a.y, a.w, a.h, x, y, 1, 1) <= (a.r === WIDE_STATION ? 12 : 6)) return false; }
          for (var d = 0; d < 4; d++) if (rails[key(x + DX[d], y + DY[d])] || roads[key(x + DX[d], y + DY[d])]) return false;
        }
        return true;
      }
      function natureStep() {
        if (++natureTick < NATURE_EVERY) return;
        natureTick = 0;
        var fk = Object.keys(flora), tk = [], k, i;
        for (k in decor) if (decor[k].kind === 'tree' || decor[k].kind === 'pine' || decor[k].kind === 'sakura') tk.push(k);
        var grownTrees = 0; for (k in decor) if (typeof decor[k].g === 'number') grownTrees++;
        var tree = Math.random() < 0.3 && grownTrees < NATURE_TREE_MAX, anchors = tree ? growAnchors() : null;
        if (!tree && fk.length >= NATURE_FLORA_MAX) return;
        var seeds = tree ? tk : fk;
        for (var tries = 0; tries < 30; tries++) {
          var x, y;
          if (seeds.length && Math.random() < 0.85) { var sp = seeds[Math.floor(Math.random() * seeds.length)].split(','); x = +sp[0] + Math.floor(Math.random() * 5) - 2; y = +sp[1] + Math.floor(Math.random() * 5) - 2; }
          else { x = Math.floor(Math.random() * COLS); y = Math.floor(Math.random() * ROWS); }
          if (!natureCellOk(x, y, tree, anchors)) continue;
          if (tree) { var r = Math.random(); decor[key(x, y)] = { kind: r < 0.5 ? 'tree' : r < 0.8 ? 'pine' : 'sakura', g: gameSec }; return; }
          var n = 2 + Math.floor(Math.random() * 3), c = Math.floor(Math.random() * FLORA_COLS.length);
          for (i = 0; i < n; i++) { var fx = x + Math.floor(Math.random() * 3) - 1, fy = y + Math.floor(Math.random() * 3) - 1; if (natureCellOk(fx, fy, false, null)) flora[key(fx, fy)] = { c: Math.random() < 0.7 ? c : Math.floor(Math.random() * FLORA_COLS.length), t: gameSec }; }
          return;
        }
      }
      function drawFlora(g, ts, x0, y0, x1, y1) {
        if (LOD) return;
        for (var k in flora) {
          var p = k.split(','), x = +p[0], y = +p[1];
          if (x < x0 || x > x1 || y < y0 || y > y1) continue;
          if (rails[k] || roads[k] || bldMap[k] || decor[k]) { delete flora[k]; continue; }
          var f = flora[k], sc = 0.35 + 0.65 * clamp((gameSec - f.t) / 60, 0, 1), cx = (x - cam.x) * ts, cy = (y - cam.y) * ts, al = 1 - clamp(snowCover, 0, 1) * 0.85;
          g.globalAlpha = al;
          for (var i = 0; i < 5; i++) {
            var fx = cx + ts * (0.15 + 0.7 * hash2(x * 7 + i, y * 3 + 11)), fy = cy + ts * (0.2 + 0.65 * hash2(x * 5 + 3, y * 11 + i)), r = ts * 0.075 * sc;
            g.strokeStyle = '#3f9a4a'; g.lineWidth = Math.max(1, ts * 0.025); g.beginPath(); g.moveTo(fx, fy + r * 1.6); g.lineTo(fx, fy + r * 0.2); g.stroke();
            g.fillStyle = FLORA_COLS[(f.c + (i % 2 ? 1 : 0)) % FLORA_COLS.length]; g.beginPath(); g.arc(fx, fy, r, 0, 7); g.fill();
            g.fillStyle = '#fff3a0'; g.beginPath(); g.arc(fx, fy, r * 0.38, 0, 7); g.fill();
          }
          g.globalAlpha = 1;
        }
      }
      function growStep() {
        if (!running) return;
        statsStep();
        natureStep();
        var sites = 0, changed = false;
        for (var k in buildings) {
          var b = buildings[k];
          if (!isUC(b)) continue;
          b.uc = Math.min(1, b.uc + 1 / ucSeconds(b.kind));
          if (b.uc >= 1) {
            delete b.uc;
            notifySound('grow-complete', { kind: b.kind });
            var p = k.split(','), s = bSize(b), pop = POP[b.kind] || 0;
            addFloat(+p[0] + (s.w - 1) / 2, +p[1] + (s.h - 1) / 2, '🎉' + (pop ? ' 👥+' + pop : ''), '#4361ee');
            sfx('grow_done');
            changed = true;
          } else sites++;
        }
        if (++roadLinkTick >= 5) { roadLinkTick = 0; if (roadLinkStep()) changed = true; }
        if (autoGrow) {
          roadTick++;
          if (roadTick >= ROAD_EVERY) { roadTick = 0; if (growRoadStep()) changed = true; if (++roadDeadTick >= 4) { roadDeadTick = 0; if (connectDeadEnd()) changed = true; } }
          growTick++;
          if (growTick >= GROW_EVERY && sites < GROW_MAX_SITES) { growTick = 0; if (trySpawnSite()) changed = true; }
        }
        if (changed) { syncHUD(); saveSoon(); }
      }
      function syncGrowBtn() {
        var b = document.getElementById('growBtn');
        if (b) b.classList.toggle('on', autoGrow);
      }
      document.getElementById('growBtn').addEventListener('click', function () {
        autoGrow = !autoGrow;
        growTick = GROW_EVERY - 3; // すぐに はじまる
        syncGrowBtn();
        toast(autoGrow ? '🏗️ えきの まわりに まちが できていくよ' : '🏗️ まちは このまま');
        sfx(autoGrow ? 'on' : 'off');
        saveSoon();
      });
      // こうじげんば： じめん → きそ → あしばの 中で 下から だんだん できあがる（2マス以上は クレーンつき）
      function drawConstruction(g, sx, sy, ts, b, w, h, seed) {
        var W = w * ts, H = h * ts, p = clamp(b.uc, 0, 1), now = performance.now();
        g.fillStyle = '#c9a774';
        roundRectPath(g, sx + ts * 0.05, sy + ts * 0.05, W - ts * 0.1, H - ts * 0.1, ts * 0.08); g.fill();
        if (LOD) {
          g.strokeStyle = '#ff8a3d'; g.lineWidth = Math.max(1, ts * 0.1);
          g.strokeRect(sx + ts * 0.1, sy + ts * 0.1, W - ts * 0.2, H - ts * 0.2);
          return sy;
        }
        g.fillStyle = 'rgba(120,85,50,0.35)';
        for (var d = 0; d < 6 * w * h; d++) { g.beginPath(); g.arc(sx + W * hash2(d, 3 + seed * 10), sy + H * hash2(d, 7 + seed * 10), ts * 0.03, 0, 7); g.fill(); }
        var bottom = sy + H, topY = sy;
        if (p < 0.15) {
          // きそ（コンクリートと てっきん）
          g.fillStyle = '#b9bec3'; g.fillRect(sx + ts * 0.15, sy + H * 0.3, W - ts * 0.3, H * 0.55);
          g.strokeStyle = '#8a6a4a'; g.lineWidth = Math.max(1, ts * 0.025);
          for (var rb = 0; rb < 5 * w; rb++) { var rx = sx + ts * 0.2 + (W - ts * 0.4) * rb / (5 * w - 1); g.beginPath(); g.moveTo(rx, sy + H * 0.32); g.lineTo(rx, sy + H * 0.32 - ts * 0.15 * (p / 0.15)); g.stroke(); }
        } else {
          var q = (p - 0.15) / 0.85, full = H + ts * 1.7, clipTop = bottom - full * q;
          g.save(); g.beginPath(); g.rect(sx - ts, clipTop, W + ts * 2, bottom - clipTop + ts); g.clip();
          topY = drawBuilding(g, sx, sy, ts, b.kind, w, h, seed);
          g.restore();
          topY = Math.max(topY, clipTop);
          if (q < 0.98) {
            // あしば（あおい シート＋ グレーの こうし）
            var ax0 = sx + ts * 0.06, aw = W - ts * 0.12;
            g.fillStyle = 'rgba(67,97,238,0.22)'; g.fillRect(ax0, clipTop, aw, bottom - ts * 0.1 - clipTop);
            g.strokeStyle = 'rgba(110,120,130,0.9)'; g.lineWidth = Math.max(1, ts * 0.03);
            g.beginPath();
            for (var vx = 0; vx <= Math.round(aw / (ts * 0.28)); vx++) { var lx = ax0 + vx * ts * 0.28; if (lx > ax0 + aw) break; g.moveTo(lx, clipTop); g.lineTo(lx, bottom - ts * 0.1); }
            for (var hy = bottom - ts * 0.1; hy > clipTop; hy -= ts * 0.32) { g.moveTo(ax0, hy); g.lineTo(ax0 + aw, hy); }
            g.stroke();
          }
        }
        // クレーン（2マス いじょう）
        if (w * h >= 2 && p < 0.97) {
          var mx = sx + W * 0.86, mTop = sy - ts * 1.5, sw = Math.sin(now / 900 + seed * 6) * 0.3;
          g.strokeStyle = '#f2b705'; g.lineWidth = Math.max(1.5, ts * 0.05);
          g.beginPath();
          g.moveTo(mx - ts * 0.06, bottom - ts * 0.1); g.lineTo(mx - ts * 0.06, mTop);
          g.moveTo(mx + ts * 0.06, bottom - ts * 0.1); g.lineTo(mx + ts * 0.06, mTop);
          for (var cy2 = bottom - ts * 0.1; cy2 > mTop; cy2 -= ts * 0.2) { g.moveTo(mx - ts * 0.06, cy2); g.lineTo(mx + ts * 0.06, cy2 - ts * 0.2); }
          var jx = mx - W * (0.75 + sw * 0.2);
          g.moveTo(mx + ts * 0.3, mTop); g.lineTo(jx, mTop);
          g.stroke();
          g.fillStyle = '#f2b705'; g.fillRect(mx - ts * 0.12, mTop - ts * 0.16, ts * 0.24, ts * 0.16);
          g.fillStyle = '#5b6670'; g.fillRect(mx + ts * 0.18, mTop - ts * 0.02, ts * 0.16, ts * 0.12);
          var hookY = mTop + ts * (0.6 + 0.25 * Math.sin(now / 700 + seed * 3));
          g.strokeStyle = '#37474f'; g.lineWidth = 1;
          g.beginPath(); g.moveTo(jx + ts * 0.2, mTop); g.lineTo(jx + ts * 0.2, hookY); g.stroke();
          g.fillStyle = '#8a5a33'; g.fillRect(jx + ts * 0.08, hookY, ts * 0.24, ts * 0.08);
          topY = Math.min(topY, mTop);
        }
        // まえの フェンスと コーン
        var fy = bottom - ts * 0.14;
        for (var f = 0; f < Math.max(3, Math.round(W / (ts * 0.22))); f++) {
          var fx = sx + ts * 0.08 + f * ts * 0.22;
          if (fx > sx + W - ts * 0.2) break;
          g.fillStyle = f % 2 ? '#ffffff' : '#ff8a3d';
          g.fillRect(fx, fy - ts * 0.1, ts * 0.2, ts * 0.1);
        }
        g.fillStyle = '#ff8a3d';
        g.beginPath(); g.moveTo(sx + ts * 0.12, bottom - ts * 0.04); g.lineTo(sx + ts * 0.2, bottom - ts * 0.26); g.lineTo(sx + ts * 0.28, bottom - ts * 0.04); g.closePath(); g.fill();
        g.fillStyle = '#ffffff'; g.fillRect(sx + ts * 0.165, bottom - ts * 0.16, ts * 0.07, ts * 0.035);
        return topY;
      }
      var shopTick = 0;
      setInterval(function () {
        // 時計は げんじつの じこくなので、つくるモード中も つねに すすむ
        syncClock();
        // つくるモード中は でんしゃ・しゅうにゅう・しげんは すすまない（時計だけ すすむ）
        if (buildMode) return;
        gameSec += 1;
        // おかねの しゅうにゅうは「でんしゃが えきに とまったとき」と「おみせの こうえき」だけ（ここでは たさない）
        // しげんは はたらく なかま・きかいの 回収だけ（おいてあるだけ・時間だけでは ふえない）
        // 回収物は 置いた場所の 近くの スポットで きまる： きをきるひと＝林→木／ほるきかい＝鉱山→鉄、岩場・山→石
        var im = idleMul();
        syncIdle();
        workers.forEach(function (w) {
          if (w.kind === 'cutter') {
            if (crewYield(w) === 'wood') wood += CREW_RATE.wood * im;
          } else {
            var ey = crewYield(w);
            if (ey === 'iron') iron += CREW_RATE.iron * im;
            else if (ey === 'stone') stone += CREW_RATE.stone * im;
          }
        });
        var gx, gy;
        // おみせの こうえき： 8びょうごとに おみせから 小さな しゅうにゅう（💰が おみせの うえに ふわっと 出る）
        shopTick += 1;
        if (shopTick >= 8) {
          shopTick = 0;
          var shopGain = 0;
          for (var sk in buildings) {
            var sAmt = isUC(buildings[sk]) ? 0 : SHOP_INCOME[buildings[sk].kind];
            if (!sAmt) continue;
            if (im < 1) sAmt = Math.max(1, Math.round(sAmt * im));
            var sp = sk.split(','), ssz = bSize(buildings[sk]);
            money += sAmt; shopGain += sAmt; statBump('earned', sAmt);
            addFloat(+sp[0] + (ssz.w - 1) / 2, +sp[1] + (ssz.h - 1) / 2, '💰+' + sAmt, '#2fbf71');
          }
          if (shopGain > 0) sndCoin();
        }
        growStep();
        rebuildBldMap(); // ねんのため（たてものの マス表を いつも 正しく）
        // はやしが そだつ
        for (gy = 0; gy < ROWS; gy++) for (gx = 0; gx < COLS; gx++)
          if (terrain[gy][gx] === 'F' && growth[gy][gx] < 1) growth[gy][gx] = Math.min(1, growth[gy][gx] + 0.008);
        syncHUD();
        syncClock();
      }, 1000);
      // はたらく ひとから 時々 しげんが ふわっと
      setInterval(function () {
        if (!workers.length || buildMode || document.getElementById('mapView').hidden) return;
        var w = workers[Math.floor(Math.random() * workers.length)];
        if (w.kind === 'cutter') addFloat(w.x, w.y, '🪵', '#8a5a33');
        else {
          var ey2 = crewYield(w);
          if (ey2 === 'iron') addFloat(w.x, w.y, '🔩', '#5b7a94');
          else if (ey2 === 'stone') addFloat(w.x, w.y, '🪨', '#5b7a94');
        }
      }, 2400);
      // じどう ほぞん
      setInterval(save, 8000);

      /* ---------- しげんが すくない ときの ひとこと ----------
         き・いし・てつが すくなく、しかも だれも あつめて いない ときだけ、上の バーの その しげんの したに
         「🔩 すくないよ ➜ ⛏️ 👉」を 6びょう だす。おなじ しげんは 4ぷんに 1かいまで（うるさく しない）。ガイド OFF なら ださない */
      var LOW_RES = { i: { id: 'resIron', ic: '🔩', fix: '🪛', low: 15 }, w: { id: 'resWood', ic: '🪵', fix: '🪓', low: 15 }, s: { id: 'resStone', ic: '🪨', fix: '⛏️', low: 15 } };
      var lowResNext = 0, lowResLast = {}, lowResTimer = null;
      function closeLowRes() { var el = document.getElementById('lowRes'); if (el) el.remove(); if (lowResTimer) { clearTimeout(lowResTimer); lowResTimer = null; } }
      function lowResTick(now) {
        if (now < lowResNext) return;
        lowResNext = now + 5000;
        if (!guideOn || tut || buildMode || document.getElementById('lowRes') || document.getElementById('mapView').hidden || document.querySelector('.modal-bg:not([hidden])')) return;
        var order = ['i', 'w', 's'];
        for (var i = 0; i < order.length; i++) {
          var r = order[i], d = LOW_RES[r], have = Math.floor(resHave(r));
          if (have >= d.low || resRate(r) > 0) continue;
          if (lowResLast[r] && now - lowResLast[r] < 240000) continue;
          var pill = document.getElementById(d.id);
          if (!pill || pill.offsetParent === null) continue;
          lowResLast[r] = now;
          var el = document.createElement('div');
          el.id = 'lowRes';
          el.innerHTML = '<span>' + d.ic + ' すくないよ ➜ ' + d.fix + '</span><button type="button">👉 やってみる</button>';
          // ボタンに かさならない ように マップの うえの まんなかに だし、上の バーの その しげんを ひからせる
          var br0 = board.getBoundingClientRect();
          el.style.left = (br0.left + br0.width / 2) + 'px'; el.style.top = (br0.top + 70) + 'px';
          pill.classList.remove('tut-glow'); void pill.offsetWidth; pill.classList.add('tut-glow');
          setTimeout(function () { pill.classList.remove('tut-glow'); }, 3200);
          (function (rr) { el.querySelector('button').addEventListener('click', function () { closeLowRes(); guideAction(rr); }); })(r);
          document.body.appendChild(el);
          sfx('tap');
          lowResTimer = setTimeout(closeLowRes, 6000);
          return;
        }
      }
      // つくるモードに はいる・がめんを かえる ときは けす
      document.addEventListener('pointerdown', function (e) { if (!e.target.closest || !e.target.closest('#lowRes')) closeLowRes(); }, true);

      /* ---------- どうぐの おおきい みほん ----------
         ボタンの 絵が ちいさくて みえにくいので、おしている あいだ（タッチ）／マウスを のせている あいだ（すこし まってから）だけ、
         マップの まんなかに おなじ 絵・なまえ・ねだんを おおきく だす */
      var peekBtn = null, peekTimer = null, peekUntil = 0;
      function showToolPeek(b) {
        hideToolPeek(true);
        peekBtn = b;
        var icon = b.querySelector('.big-emoji, svg'), lb = b.querySelector('.lb'), cost = b.querySelector('.cost');
        var el = document.createElement('div'); el.id = 'toolPeek';
        el.innerHTML = '<div class="pk-icon"></div><div class="pk-name"></div>' + (cost ? '<div class="pk-cost"></div>' : '');
        if (icon) el.querySelector('.pk-icon').innerHTML = icon.tagName.toLowerCase() === 'svg' ? icon.outerHTML : icon.innerHTML;
        el.querySelector('.pk-name').textContent = lb ? lb.textContent : '';
        if (cost) el.querySelector('.pk-cost').innerHTML = cost.innerHTML;
        var ckind = (b.getAttribute('data-tool') || '').slice(2);
        if (b.getAttribute('data-tool').indexOf('w:') === 0 && CREW_INFO[ckind]) { var dd = document.createElement('div'); dd.className = 'pk-desc'; dd.textContent = CREW_INFO[ckind].desc; el.appendChild(dd); }
        var r = board.getBoundingClientRect();
        el.style.left = (r.left + r.width / 2) + 'px'; el.style.top = (r.top + r.height * 0.42) + 'px';
        document.body.appendChild(el);
      }
      function hideToolPeek(now) {
        if (peekTimer) { clearTimeout(peekTimer); peekTimer = null; }
        var el = document.getElementById('toolPeek');
        if (!el) { peekBtn = null; return; }
        // タッチは みじかい タップでも すこしの あいだ みえるように
        var wait = now ? 0 : Math.max(0, peekUntil - performance.now());
        if (wait > 0) { peekTimer = setTimeout(function () { hideToolPeek(true); }, wait); return; }
        el.remove(); peekBtn = null;
      }
      document.querySelectorAll('.build-panel .tbtn.tool').forEach(function (b) {
        b.addEventListener('pointerdown', function (e) {
          if (e.pointerType === 'mouse') return; // マウスは のせた ときに だす
          peekUntil = performance.now() + 700;
          showToolPeek(b);
        });
        b.addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') hideToolPeek(false); });
        b.addEventListener('pointercancel', function () { hideToolPeek(false); });
        b.addEventListener('pointerenter', function (e) {
          if (e.pointerType !== 'mouse') return;
          if (peekTimer) clearTimeout(peekTimer);
          peekUntil = 0;
          peekTimer = setTimeout(function () { peekTimer = null; showToolPeek(b); }, 350);
        });
        b.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') hideToolPeek(true); });
      });

      /* ---------- しらべる カード ----------
         つうじょうモードで たてもの・なかま・めいしょを ダブルタップ（ダブルクリック）すると、そばに 小さな カード。
         なまえ と みじかい じょうほう（絵と数字）、ボタンは いつも おなじ ならび： ✋うごかす／🏷️なまえ／けす（けすは 2かい おして たしかめる） */
      var inspectObj = null, inspectOpenedAt = 0, inspectSure = 0;
      var LM_INFO = { tower: ['🗼', 'タワー'], castle: ['🏯', 'おしろ'], torii: ['⛩️', 'とりい'] };
      function inspectTargetAt(x, y) {
        var k = key(x, y);
        if (bldMap[k] && buildings[bldMap[k]]) return { id: 'b:' + bldMap[k], type: 'b', key: bldMap[k] };
        var w = workers.find(function (ww) { return ww.x === x && ww.y === y; });
        if (w) return { id: 'w:' + k, type: 'w', w: w };
        if (landmarkMap[k]) return { id: 'l:' + landmarkMap[k].kind, type: 'l', lm: landmarkMap[k] };
        return null;
      }
      function paletteInfo(toolId) {
        var b = document.querySelector('.tbtn.tool[data-tool="' + toolId + '"]');
        var em = b && b.querySelector('.big-emoji'), lb = b && b.querySelector('.lb');
        return { emoji: em ? em.textContent : '❔', name: lb ? lb.textContent : '' };
      }
      function inspectRect(ob) {
        if (ob.type === 'b') { var p = ob.key.split(','), sz = bSize(buildings[ob.key]); return { x: +p[0], y: +p[1], w: sz.w, h: sz.h }; }
        if (ob.type === 'w') return { x: ob.w.x, y: ob.w.y, w: 1, h: 1 };
        return { x: ob.lm.x, y: ob.lm.y, w: ob.lm.w, h: ob.lm.h };
      }
      function inspectAlive(ob) {
        if (ob.type === 'b') return !!buildings[ob.key];
        if (ob.type === 'w') return workers.indexOf(ob.w) >= 0;
        return true;
      }
      var RESIDENT_KINDS = { house: 1, house_big: 1, mansion: 1, cottage: 1, manor: 1, apartment: 1, towerm: 1 };
      function inspectContent(ob) {
        var emoji, name, info = '', can = { move: false, name: false, erase: false };
        if (ob.type === 'b') {
          var b = buildings[ob.key], pi = paletteInfo('b:' + b.kind);
          emoji = pi.emoji; name = b.name || pi.name;
          can.move = true; can.erase = true; can.name = isNameable(b.kind) && !isUC(b);
          if (isUC(b)) info = '🏗️ こうじちゅう ' + Math.round(b.uc * 100) + '%';
          else if (isStationKind(b.kind)) { var si = stationInfoFor(ob.key); info = '💰 +' + si.gain + '　🏠 ' + si.houses + 'けん'; }
          else if (b.kind === 'busstop') { var bsp = ob.key.split(','); info = fpTouchesRoad({ x: +bsp[0], y: +bsp[1], w: 1, h: 1 }) ? '🚌 バスが とまるよ' : '🛣️ どうろが ちかくに ないよ'; }
          else if (b.kind === 'garage') { var gt = garageTrains(ob.key).length; info = gt ? '🚃 ×' + gt + ' やすんでるよ' : '🚃 まだ からっぽ'; }
          else if (SERVICE[b.kind]) info = '👥 ' + (POP[b.kind] || 0) + 'にん はたらいてるよ　👆 ' + (b.kind === 'fire' ? '🚒' : b.kind === 'police' ? '🚓' : '🚑');
          // いえ（いえ・おおきいいえ・マンション）は すんでる、それ いがいは はたらいてる
          else if (POP[b.kind]) info = '👥 ' + POP[b.kind] + (RESIDENT_KINDS[b.kind] ? 'にん すんでるよ' : 'にん はたらいてるよ');
          else if (SHOP_STYLE[b.kind] || b.kind === 'super' || SHOP_INCOME[b.kind]) info = '💰 ときどき ふえるよ';
          else info = '😊';
        } else if (ob.type === 'w') {
          var wk = ob.w.kind, wp = paletteInfo('w:' + wk), yv = workerYieldAt(wk, ob.w.x, ob.w.y);
          emoji = wp.emoji; name = wp.name; can.move = true; can.erase = true;
          info = yv === 'wood' ? '🪵 あつめてるよ' : yv === 'stone' ? '🪨 あつめてるよ' : yv === 'iron' ? '🔩 あつめてるよ'
            : (wk === 'cutter' ? '🌲 とおいよ ✋で うごかそう' : wk === 'drill' ? '🕳️ とおいよ ✋で うごかそう' : '⛰️ とおいよ ✋で うごかそう');
          if (CREW_INFO[wk]) info += '\n' + CREW_INFO[wk].desc;
        } else {
          var li = LM_INFO[ob.lm.kind] || ['⭐', 'めいしょ'];
          emoji = li[0]; name = li[1]; info = '⭐ まちの めいしょ';
        }
        return { emoji: emoji, name: name, info: info, can: can };
      }
      function openInspect(ob) {
        closeInspect();
        inspectObj = ob; inspectSure = 0;
        var c = inspectContent(ob);
        var el = document.createElement('div'); el.id = 'inspectCard';
        el.innerHTML = '<div class="ic-head"><span class="ic-emoji"></span><span class="ic-name"></span><button type="button" class="ic-x" aria-label="とじる">✕</button></div>' +
          '<div class="ic-info"></div><div class="ic-btns">' +
          '<button type="button" data-act="move"><span class="ib">✋</span>うごかす</button>' +
          '<button type="button" data-act="name"><span class="ib">🏷️</span>なまえ</button>' +
          '<button type="button" data-act="erase"><span class="ib"><svg viewBox="0 0 40 24" aria-hidden="true"><rect x="7" y="6" width="22" height="13" rx="3" fill="#ff9fb2" stroke="#d63d5c" stroke-width="2" transform="rotate(-8 18 12)"/><rect x="22" y="5" width="9" height="13" rx="2" fill="#cfe3f2" transform="rotate(-8 18 12)"/></svg></span><span class="il">けす</span></button>' +
          '<button type="button" data-act="turn" class="ic-turn"><span class="ib">🔁</span>おりかえし</button></div>' +
          '<div class="ic-trains" hidden></div>';
        el.querySelector('.ic-emoji').textContent = c.emoji;
        el.querySelector('.ic-name').textContent = c.name;
        el.querySelector('.ic-info').textContent = c.info;
        ['move', 'name', 'erase'].forEach(function (a) { el.querySelector('[data-act="' + a + '"]').classList.toggle('off', !c.can[a]); });
        el.querySelector('.ic-x').addEventListener('click', closeInspect);
        el.querySelector('[data-act="move"]').addEventListener('click', inspectMove);
        el.querySelector('[data-act="name"]').addEventListener('click', function () { var k = inspectObj && inspectObj.key; closeInspect(); if (k) openStationName(k); });
        el.querySelector('[data-act="erase"]').addEventListener('click', inspectErase);
        // えきだけ：🔁 おりかえし（とまったら はんたいむきに はっしゃ）。もう いちど おすと とりけし
        var turnBtn = el.querySelector('[data-act="turn"]'), tb0 = ob.type === 'b' && buildings[ob.key];
        if (tb0 && isStationKind(tb0.kind) && !isUC(tb0)) {
          var listEl = el.querySelector('.ic-trains');
          var syncTurnBtn = function () { turnBtn.classList.toggle('on', !!inspectObj && turnTrainsOf(buildings[inspectObj.key]).length > 0); };
          syncTurnBtn();
          el.querySelector('.ic-btns').classList.add('four');
          turnBtn.addEventListener('click', function () {
            if (!listEl.hidden) { listEl.hidden = true; turnBtn.classList.remove('open'); placeInspect(); sfx('back'); return; }
            renderTurnList(listEl, syncTurnBtn);
            listEl.hidden = false; turnBtn.classList.add('open');
            placeInspect();
            sfx('pick');
          });
        } else turnBtn.style.display = 'none';
        el.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
        document.body.appendChild(el);
        placeInspect();
        sfx('ok');
      }
      // でんしゃの えを ならべる。タップで 🔁（この えきで おりかえす）／もう いちど タップで はずす
      function renderTurnList(listEl, onChange) {
        listEl.innerHTML = '';
        trains.forEach(function (tr) {
          var b = document.createElement('button');
          b.type = 'button'; b.className = 'ic-tr' + (tr.stored ? ' stored' : '');
          b.setAttribute('aria-label', (tr.name || 'でんしゃ') + ' を おりかえす');
          var cv = document.createElement('canvas'); cv.width = 96; cv.height = 50;
          try { drawTrainSide(cv.getContext('2d'), 6, 12, 84, 30, tr, null); } catch (e) {}
          b.appendChild(cv);
          var ck = document.createElement('span'); ck.className = 'ck'; ck.textContent = '🔁'; b.appendChild(ck);
          var sync = function () { var sb = inspectObj && buildings[inspectObj.key]; b.classList.toggle('on', !!(sb && Array.isArray(sb.turnFor) && sb.turnFor.indexOf(tr.tid) >= 0)); };
          sync();
          b.addEventListener('click', function () {
            var sb = inspectObj && buildings[inspectObj.key]; if (!sb) return;
            // もう いない でんしゃの ばんごうは ここで そうじ
            var list = (Array.isArray(sb.turnFor) ? sb.turnFor : []).filter(function (id) { return trains.some(function (t2) { return t2.tid === id; }); });
            var at = list.indexOf(tr.tid);
            if (at >= 0) list.splice(at, 1); else list.push(tr.tid);
            if (list.length) sb.turnFor = list; else delete sb.turnFor;
            sync(); onChange();
            sfx(at >= 0 ? 'off' : 'on');
            saveSoon();
          });
          listEl.appendChild(b);
        });
      }
      function closeInspect() {
        inspectObj = null;
        var el = document.getElementById('inspectCard');
        if (el) el.remove();
      }
      function placeInspect() {
        var el = document.getElementById('inspectCard');
        if (!el || !inspectObj) return;
        if (!inspectAlive(inspectObj) || document.getElementById('mapView').hidden) { closeInspect(); return; }
        var r = inspectRect(inspectObj), top = cellToClient(r.x + r.w / 2, r.y - 0.1), br = board.getBoundingClientRect();
        var hw = el.offsetWidth / 2, x = clamp(top.x, br.left + hw + 4, br.right - hw - 4), y = top.y;
        // うえに はいらない ときは したに だす
        if (y - el.offsetHeight < br.top + 4) { y = cellToClient(0, r.y + r.h + 0.15).y + el.offsetHeight + 12; el.classList.add('below'); }
        el.style.left = x + 'px'; el.style.top = clamp(y, br.top + el.offsetHeight + 4, br.bottom) + 'px';
      }
      function inspectMove() {
        var ob = inspectObj; if (!ob) return;
        var r = inspectRect(ob);
        closeInspect();
        if (ob.type === 'b') { enterBuild('build'); selectTool('move'); }
        else { enterBuild('crew'); selectTool('w:move'); }
        gestureBefore = mapState();
        placeAt(r.x, r.y, false);
        sfx('tap');
      }
      function inspectErase() {
        var ob = inspectObj; if (!ob) return;
        var btn = document.querySelector('#inspectCard [data-act="erase"]'), now = performance.now();
        if (!inspectSure || now - inspectSure > 3000) {
          inspectSure = now;
          btn.classList.add('sure'); btn.querySelector('.il').textContent = 'ほんとに？';
          sfx('sure');
          setTimeout(function () { if (inspectSure === now && btn.isConnected) { inspectSure = 0; btn.classList.remove('sure'); btn.querySelector('.il').textContent = 'けす'; } }, 3000);
          return;
        }
        var r = inspectRect(ob), keep = tool;
        closeInspect();
        tool = 'e';
        try { placeAt(r.x, r.y, false); } finally { tool = keep; }
        syncHUD();
      }

      /* ---------- その場の ヒント（いちどだけ） ----------
         こまった ときに その ものの うえに 1かいだけ だす。おぼえた ことは densha-hints-v1 に のこす */
      var HINT_KEY = 'densha-hints-v1', hintsSeen = (function () { try { return JSON.parse(localStorage.getItem(HINT_KEY)) || {}; } catch (e) { return {}; } })();
      var hintNextCheck = 0, hintPlayStart = performance.now();
      function markHint(id) { hintsSeen[id] = Date.now(); try { localStorage.setItem(HINT_KEY, JSON.stringify(hintsSeen)); } catch (e) {} }
      function onScreen(x, y) {
        var ts = TILE * cam.zoom, sx = (x + 0.5 - cam.x) * ts, sy = (y + 0.5 - cam.y) * ts;
        return sx > ts && sy > ts * 1.5 && sx < viewW - ts && sy < viewH - ts * 2.5;
      }
      function hintTick(now) {
        if (now < hintNextCheck || tut || buildMode || advice || inspectObj || document.getElementById('mapView').hidden || document.querySelector('.modal-bg:not([hidden])')) return;
        hintNextCheck = now + 3000;
        if (now - hintPlayStart < 15000) return;
        var i, w;
        // とおくて とれない なかま → ダブルタップで うごかせる
        if (!hintsSeen.far) for (i = 0; i < workers.length; i++) {
          w = workers[i];
          if (w.kind !== 'bulldozer' && !workerYieldAt(w.kind, w.x, w.y) && onScreen(w.x, w.y)) { showAdvice(w.x, w.y, '👆👆 ダブルタップで うごかせるよ', 'info', 5000); markHint('far'); return; }
        }
        // しげんが すくなくて あつめる なかまが 1人 → ふやすと はやい
        if (!hintsSeen.more && running) {
          var cut = workers.filter(function (ww) { return ww.kind === 'cutter'; }), exc = workers.filter(function (ww) { return ww.kind === 'shovel' || ww.kind === 'drill'; });
          var drl = exc.filter(function (ww) { return ww.kind === 'drill'; }), shv = exc.filter(function (ww) { return ww.kind === 'shovel'; });
          var pick = wood < 20 && cut.length === 1 ? cut[0] : iron < 20 && drl.length === 1 ? drl[0] : stone < 20 && shv.length === 1 ? shv[0] : null;
          if (pick && onScreen(pick.x, pick.y)) { showAdvice(pick.x, pick.y, (pick.kind === 'cutter' ? '🪓' : pick.kind === 'drill' ? '🪛' : '⛏️') + ' なかまを ふやすと はやいよ', 'info', 5000); markHint('more'); return; }
        }
        // はじめての しらべる： みえている いえや えきで
        if (!hintsSeen.inspect && now - hintPlayStart > 40000) {
          for (var bk in buildings) {
            var bb = buildings[bk], bp = bk.split(',');
            if ((bb.kind === 'house' || isStationKind(bb.kind)) && !isUC(bb) && onScreen(+bp[0], +bp[1])) { showAdvice(+bp[0], +bp[1], '👆👆 ダブルタップで しらべられるよ', 'info', 5000); markHint('inspect'); return; }
          }
        }
      }

      /* ---------- じどう きろく ----------
         さいごに さわってから すこし まって（3びょう）、まえの じどう きろくから えらんだ じかん（1ぷん など）が たっていたら、
         いまの じょうたいを のこす。3つまで：「さっき」「10ぷん いじょう まえ」「1じかん いじょう まえ」に わけて もつ（IndexedDB の autorec-v1） */
      var AUTOREC_SET_KEY = 'densha-autorec-v1', AUTOREC_STEPS = [0, 1, 3, 5, 10];
      var autoRecSet = (function () { try { var v = JSON.parse(localStorage.getItem(AUTOREC_SET_KEY)); if (v && typeof v.min === 'number') return v; } catch (e) {} return { min: 1 }; })();
      var autoRecs = [null, null, null], autoRecDirtyAt = 0, autoRecLastAt = Date.now();
      idbGet('autorec-v1').then(function (a) { if (Array.isArray(a)) autoRecs = [a[0] || null, a[1] || null, a[2] || null]; });
      function autoRecMark() { autoRecDirtyAt = Date.now(); }
      function autoRecTick() {
        if (!autoRecSet.min || !autoRecDirtyAt || tut) return;
        var now = Date.now();
        if (now - autoRecDirtyAt < 3000 || now - autoRecLastAt < autoRecSet.min * 60000) return;
        if (traceActive || pendingTrace || movingB || movingW || Object.keys(pointers).length) return;
        var e = { name: 'じどう', savedAt: now, data: deepCopy(snapshotData()) };
        var a = autoRecs;
        if (a[0] && (!a[1] || now - a[1].savedAt >= 10 * 60000)) {
          if (a[1] && (!a[2] || a[1].savedAt - a[2].savedAt >= 60 * 60000)) a[2] = a[1];
          a[1] = a[0];
        }
        a[0] = e;
        autoRecDirtyAt = 0; autoRecLastAt = now;
        idbSet('autorec-v1', a);
      }
      setInterval(function () { try { autoRecTick(); } catch (e) {} }, 2000);
      function agoText(t) {
        var m = Math.floor((Date.now() - t) / 60000);
        return m < 1 ? 'いま' : m < 60 ? m + 'ぷん まえ' : Math.floor(m / 60) + 'じかん まえ';
      }
      function renderAutoRec() {
        var box = document.getElementById('autoRecBox');
        if (!box) return;
        box.innerHTML = '<p class="fh">🔁 じどう きろく</p><div class="ar-int"></div>';
        var int = box.querySelector('.ar-int');
        AUTOREC_STEPS.forEach(function (m) {
          var b = document.createElement('button'); b.type = 'button';
          b.textContent = m ? m + 'ぷん' : 'しない';
          b.classList.toggle('on', autoRecSet.min === m);
          b.addEventListener('click', function () {
            autoRecSet.min = m;
            try { localStorage.setItem(AUTOREC_SET_KEY, JSON.stringify(autoRecSet)); } catch (e) {}
            renderAutoRec(); sfx('tap');
          });
          int.appendChild(b);
        });
        autoRecs.forEach(function (r) {
          if (!r) return;
          var row = document.createElement('div'); row.className = 'ar-row';
          var t = document.createElement('span'); t.textContent = '🕐 ' + agoText(r.savedAt) + '　' + slotSummary(r);
          var rb = document.createElement('button'); rb.className = 'slot-btn restore'; rb.textContent = '▶️ もどす';
          rb.addEventListener('click', function () {
            askConfirm('🕐 ' + agoText(r.savedAt) + ' に もどす？<br />いまの マップは 上書きされるよ', function () {
              recordModal.hidden = true;
              applyAndPlay(r.data, '🔁 ' + agoText(r.savedAt) + ' に もどしたよ！');
            });
          });
          row.appendChild(t); row.appendChild(rb); box.appendChild(row);
        });
      }

