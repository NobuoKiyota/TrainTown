      'use strict';
      // マップ操作・なぞる・つなぐ・もどす・わかれみち・キーボード（もとは index.html の 1つの スクリプト。じゅんばんに よむ）
      /* ---------- マップ操作 ---------- */
      function autoRot(type, x, y) {
        function back(side) {
          var c = rails[key(x + DX[side], y + DY[side])];
          return !!c && connections(c).indexOf(opp(side)) >= 0;
        }
        if (type === 's') {
          if (back(2) || back(0)) return 0;
          if (back(3) || back(1)) return 1;
          return 0;
        }
        if (type === 'c') {
          var sides = [0, 1, 2, 3].filter(back), r;
          for (r = 0; r < 4; r++) {
            var cs = [(r + 3) % 4, r % 4];
            if (sides.length >= 2 && cs.indexOf(sides[0]) >= 0 && cs.indexOf(sides[1]) >= 0) return r;
          }
          if (sides.length === 1) for (r = 0; r < 4; r++) if ([(r + 3) % 4, r % 4].indexOf(sides[0]) >= 0) return r;
          return 0;
        }
        var bs = [0, 1, 2, 3].filter(back);
        return bs.length ? (bs[0] + 2) % 4 : 0;
      }
      /* ---------- なぞる方式： 軌跡を マス単位の レールに 整形する ---------- */
      // レールが おけない マスか（ピース配置と おなじ ルール： かわの うえだけは はしとして OK）
      // 2026-11-30〜 せんろが いちばん： たてもの・なかま・木や岩・林が あっても おける（たてものと なかまは ちかくへ ひっこし、木や岩は かたづく）
      function traceCellBlocked(x, y) {
        if (x < 0 || x >= COLS || y < 0 || y >= ROWS) return true;
        var t = terrAt(x, y), k = key(x, y);
        return (t !== '.' && t !== 'W' && t !== 'M' && t !== 'F') || !!landmarkMap[k] || !!mineMap[k];
      }
      // せんろを おくと どかす ものが ある マス（つなぐ の みちさがしでは なるべく よける）
      function railSoftCell(x, y) {
        var k = key(x, y);
        return !!bldMap[k] || !!decor[k] || hasWorker(x, y) || terrAt(x, y) === 'F';
      }
      function railCostAt(x, y) { return terrAt(x, y) === 'F' ? COSTS.railForest : COSTS.rail; }
      function addCost(a, b) { var o = {}; RES_KEYS.forEach(function (rk) { var n = (a[rk[0]] || 0) + (b[rk[0]] || 0); if (n) o[rk[0]] = n; }); return o; }
      // せんろを おく まえに その マスを あける。reserved: これから せんろに なる マス（ひっこし先に しない）
      function clearForRail(x, y, reserved) {
        var k = key(x, y), moved = null;
        if (decor[k]) delete decor[k];
        var bk = bldMap[k];
        if (bk && buildings[bk]) moved = relocateBuilding(bk, reserved) || moved;
        var wi = workers.findIndex(function (w) { return w.x === x && w.y === y; });
        if (wi >= 0) moved = relocateWorker(workers[wi], reserved) || moved;
        return moved;
      }
      function nearCells(cx, cy, maxR, fn) {
        for (var r = 1; r <= maxR; r++) {
          for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx++) {
            if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
            var x = cx + dx, y = cy + dy;
            if (x < 0 || y < 0 || x >= COLS || y >= ROWS) continue;
            var res = fn(x, y);
            if (res) return res;
          }
        }
        return null;
      }
      function relocateBuilding(bk, reserved) {
        var b = buildings[bk], p = bk.split(','), sz = bSize(b), cx = +p[0], cy = +p[1];
        delete buildings[bk];
        rebuildBldMap();
        var fp = b.auto ? null : nearCells(cx, cy, 14, function (x, y) {
          var f = chooseFootprint(b.kind, x, y, null);
          if (!f) return null;
          for (var yy = f.y; yy < f.y + f.h; yy++) for (var xx = f.x; xx < f.x + f.w; xx++) if (reserved && reserved[key(xx, yy)]) return null;
          return f;
        });
        if (!fp) {
          // まちが かってに たてた たてもの（むりょう）は きえる。ひっこし先が ない ときは だいきんを かえす
          if (!b.auto && COSTS[b.kind]) { refund(COSTS[b.kind]); refundFloat(cx, cy, COSTS[b.kind]); }
          return null;
        }
        var nb = {}; for (var kk in b) nb[kk] = b[kk];
        nb.w = fp.w; nb.h = fp.h;
        buildings[key(fp.x, fp.y)] = nb;
        rebuildBldMap();
        addFloat(fp.x + (fp.w - 1) / 2, fp.y, '🚚', '#4361ee');
        return { x: fp.x + (fp.w - 1) / 2, y: fp.y };
      }
      function relocateWorker(w, reserved) {
        var free = function (x, y) { return isFreeGrass(x, y) && !(reserved && reserved[key(x, y)]); };
        var spot = nearCells(w.x, w.y, 10, function (x, y) { return free(x, y) && (w.kind === 'bulldozer' || workerYieldAt(w.kind, x, y)) ? { x: x, y: y } : null; })
          || nearCells(w.x, w.y, 10, function (x, y) { return free(x, y) ? { x: x, y: y } : null; });
        if (!spot) { var i = workers.indexOf(w); workers.splice(i, 1); if (COSTS[w.kind]) refund(COSTS[w.kind]); return null; }
        w.x = spot.x; w.y = spot.y;
        addFloat(spot.x, spot.y, '🚚', '#4361ee');
        return spot;
      }
      function dirBetween(a, b) {
        var dx = b.x - a.x, dy = b.y - a.y;
        if (dx === 1 && dy === 0) return 0;
        if (dx === -1 && dy === 0) return 2;
        if (dx === 0 && dy === 1) return 1;
        if (dx === 0 && dy === -1) return 3;
        return null;
      }
      // ドラッグが 速くて マスを とばしても、間の マスを 直交に うめて 軌跡が とぎれないようにする
      function traceAppend(cx, cy) {
        if (!tracePath || !tracePath.length) { tracePath = [{ x: cx, y: cy }]; return; }
        var last = tracePath[tracePath.length - 1];
        if (last.x === cx && last.y === cy) return;
        var x = last.x, y = last.y, guard = 0;
        while (x !== cx && guard++ < 200) { x += cx > x ? 1 : -1; tracePath.push({ x: x, y: y }); }
        while (y !== cy && guard++ < 400) { y += cy > y ? 1 : -1; tracePath.push({ x: x, y: y }); }
      }
      /* ---------- じどう つなぎなおし ----------
         ルール：「となりの レールが こちらを むいて いる（こちらへ つながりたい）向き」だけを 見る。
         ・2方向 → まっすぐ／カーブ、3方向 → わかれみち、1方向 → その向きの まっすぐ（行きどまり）
         ・となりが こちらを むいて いない レール（ならんで はしる せんろ）は 見ないので、勝手に くっつかない
         ・4方向（十字）は つくれないので、いまの つながりを のこして 1本だけ たす */
      function setRailDirs(cell, dirs) {
        if (dirs.length >= 3) {
          var missing = [0, 1, 2, 3].filter(function (d) { return dirs.indexOf(d) < 0; });
          cell.t = 'p'; cell.r = ((missing.length ? missing[0] : 1) + 3) % 4;
          if (cell.sw !== 1) cell.sw = 0;
        } else if (dirs.length === 2) {
          var a = dirs[0], b = dirs[1];
          if ((a + 2) % 4 === b) { cell.t = 's'; cell.r = a % 2 === 0 ? 0 : 1; }
          else {
            cell.t = 'c';
            for (var r = 0; r < 4; r++) if ([(r + 3) % 4, r].indexOf(a) >= 0 && [(r + 3) % 4, r].indexOf(b) >= 0) { cell.r = r; break; }
          }
          cell.sw = 0;
        } else if (dirs.length === 1) { cell.t = 's'; cell.r = dirs[0] % 2 === 0 ? 0 : 1; cell.sw = 0; }
      }
      function railWants(x, y) {
        var out = [];
        for (var d = 0; d < 4; d++) {
          var nb = rails[key(x + DX[d], y + DY[d])];
          if (nb && connections(nb).indexOf(opp(d)) >= 0) out.push(d);
        }
        return out;
      }
      function autoJoinRails(keys) {
        var check = {};
        keys.forEach(function (k) {
          var p = k.split(','), x = +p[0], y = +p[1];
          check[k] = 1;
          for (var d = 0; d < 4; d++) check[key(x + DX[d], y + DY[d])] = 1;
        });
        for (var pass = 0; pass < 2; pass++) {
          for (var k in check) {
            var cell = rails[k];
            if (!cell) continue;
            var p = k.split(','), x = +p[0], y = +p[1];
            var cur = connections(cell), want = railWants(x, y);
            if (want.length === cur.length && want.every(function (d) { return cur.indexOf(d) >= 0; })) continue;
            var target;
            if (want.length === 4) {
              target = cur.slice(0, 2);
              for (var i = 0; i < 4 && target.length < 3; i++) if (target.indexOf(want[i]) < 0) target.push(want[i]);
            } else if (want.length >= 2) target = want;
            else if (want.length === 1) {
              if (cur.indexOf(want[0]) >= 0) continue; // 行きどまりで もう そちらを むいている
              target = want;
            } else continue;
            setRailDirs(cell, target);
          }
        }
      }
      /* ---------- ぐちゃぐちゃに なぞった ときは「そのまま／きれいに／やめる」を えらべる ----------
         おなじ マスを 2かい とおったら ぐちゃぐちゃ と みなす。きれいに は、とおった ぐるぐるを けして
         はじめ→おわりの 1ぽんみち に する（はじめに もどってきた ときは わっか の コースに する） */
      var pendingTrace = null;
      function traceRevisits(path) {
        var seen = {}, n = 0;
        var last = path.length - 1;
        // さいごに はじめの マスへ もどる のは「わっか」なので かぞえない
        while (last > 0 && path[last].x === path[0].x && path[last].y === path[0].y) last--;
        for (var i = 0; i <= last; i++) { var k = key(path[i].x, path[i].y); if (seen[k]) n++; else seen[k] = 1; }
        return n;
      }
      function tidyTrace(path) {
        var body = path.slice();
        var first = body[0];
        while (body.length > 1 && body[body.length - 1].x === first.x && body[body.length - 1].y === first.y) body.pop();
        var lastC = body[body.length - 1];
        var closed = path.length > 6 && Math.abs(first.x - lastC.x) + Math.abs(first.y - lastC.y) <= 1;
        var out = [], idx = {};
        body.forEach(function (c) {
          var k = key(c.x, c.y);
          if (idx[k] != null) {
            var cut = idx[k];
            for (var i = cut + 1; i < out.length; i++) delete idx[key(out[i].x, out[i].y)];
            out.length = cut + 1;
          } else { idx[k] = out.length; out.push({ x: c.x, y: c.y }); }
        });
        var tail = out[out.length - 1];
        if (closed && out.length > 3 && Math.abs(tail.x - first.x) + Math.abs(tail.y - first.y) === 1) out.push({ x: first.x, y: first.y });
        return out;
      }
      // せんろが おけない マス（たてもの・林・木や岩 など）。すでに ある せんろは つなげるので OK
      function traceBlockedCell(x, y) {
        if (x < 0 || x >= COLS || y < 0 || y >= ROWS) return true;
        return !rails[key(x, y)] && traceCellBlocked(x, y);
      }
      // きれいに した 線が おけない マスに あたったら、まわりの おける マスを とおる いちばん みじかい まわりみちで つなぐ。
      // じぶんの 線とは まじわらない。みつからない ところは そのまま（✕ に なる）
      function routeAround(path) {
        if (!path || path.length < 2) return path;
        var closed = path.length > 3 && path[0].x === path[path.length - 1].x && path[0].y === path[path.length - 1].y;
        var body = closed ? path.slice(0, -1) : path.slice();
        var minX = COLS, minY = ROWS, maxX = 0, maxY = 0;
        body.forEach(function (c) { minX = Math.min(minX, c.x); minY = Math.min(minY, c.y); maxX = Math.max(maxX, c.x); maxY = Math.max(maxY, c.y); });
        minX = Math.max(0, minX - 8); minY = Math.max(0, minY - 8); maxX = Math.min(COLS - 1, maxX + 8); maxY = Math.min(ROWS - 1, maxY + 8);
        var out = [], used = {};
        function push(c) { out.push({ x: c.x, y: c.y }); used[key(c.x, c.y)] = 1; }
        function bfs(from, to, avoid) {
          var prev = {}, q2 = [from], qi = 0, fk = key(from.x, from.y), tk = key(to.x, to.y);
          prev[fk] = null;
          while (qi < q2.length) {
            var c = q2[qi++], ck = key(c.x, c.y);
            if (ck === tk) {
              var seq = [], kk = tk;
              while (kk && kk !== fk) { var p = kk.split(','); seq.unshift({ x: +p[0], y: +p[1] }); kk = prev[kk]; }
              return seq;
            }
            for (var d = 0; d < 4; d++) {
              var nx = c.x + DX[d], ny = c.y + DY[d], nk = key(nx, ny);
              if (nx < minX || nx > maxX || ny < minY || ny > maxY || nk in prev) continue;
              if (nk !== tk && (traceBlockedCell(nx, ny) || used[nk] || avoid[nk])) continue;
              prev[nk] = ck; q2.push({ x: nx, y: ny });
            }
          }
          return null;
        }
        var i = 0;
        while (i < body.length) {
          var c = body[i];
          if (!traceBlockedCell(c.x, c.y)) { push(c); i++; continue; }
          var j = i;
          while (j < body.length && traceBlockedCell(body[j].x, body[j].y)) j++;
          if (!out.length || j >= body.length) {
            // はじめや おわりが おけない ときは、その ぶんは つくらない
            if (!out.length && j < body.length) { i = j; continue; }
            break;
          }
          var avoid = {};
          for (var r = j + 1; r < body.length; r++) avoid[key(body[r].x, body[r].y)] = 1;
          var seq = bfs(out[out.length - 1], body[j], avoid);
          if (seq && seq.length <= (j - i + 1) * 4 + 10) { seq.forEach(push); i = j + 1; }
          else { for (var s = i; s <= j; s++) push(body[s]); i = j + 1; }
        }
        if (closed && out.length > 3) {
          var tail = out[out.length - 1], head = out[0];
          if (Math.abs(tail.x - head.x) + Math.abs(tail.y - head.y) === 1) out.push({ x: head.x, y: head.y });
          else {
            var back = bfs(tail, head, {});
            if (back) back.forEach(function (b) { out.push({ x: b.x, y: b.y }); });
          }
        }
        return out;
      }
      function pathHasBlocked(path) { return path.some(function (c) { return traceBlockedCell(c.x, c.y); }); }
      function samePath(a, b) { return a.length === b.length && a.every(function (c, i) { return c.x === b[i].x && c.y === b[i].y; }); }
      function handleTraceEnd(tp) {
        var messy = tp && tp.length >= 6 && traceRevisits(tp) >= 1;
        var blocked = tp && tp.length >= 3 && pathHasBlocked(tp);
        var tidy = (messy || blocked) ? routeAround(tidyTrace(tp)) : null;
        if (messy || (blocked && tidy && !samePath(tidy, tp))) {
          pendingTrace = { orig: tp, tidy: tidy };
          document.getElementById('traceChoice').hidden = false;
          sfx('trace_choice');
          return;
        }
        commitTrace(tp);
      }
      function resolveTrace(which) {
        var pt = pendingTrace;
        pendingTrace = null;
        document.getElementById('traceChoice').hidden = true;
        if (!pt) return;
        if (which === 'keep') commitTrace(pt.orig);
        else if (which === 'tidy') commitTrace(pt.tidy);
        else sfx('back');
        if (buildMode && gestureBefore) {
          if (mapState() !== gestureBefore) pushMapUndo(gestureBefore);
          gestureBefore = null;
        }
      }
      document.getElementById('tcKeep').addEventListener('click', function () { resolveTrace('keep'); });
      document.getElementById('tcTidy').addEventListener('click', function () { resolveTrace('tidy'); });
      document.getElementById('tcCancel').addEventListener('click', function () { resolveTrace('cancel'); });
      document.getElementById('traceChoice').addEventListener('click', function (e) { if (e.target === this) resolveTrace('cancel'); });
      /* ---------- 🔗 つなぐ： えきを 2つ タップすると、まがりの すくない みちで せんろを しく ----------
         はじめの えきの となり（せんろが あれば そこから）→ つぎの えきの となり まで。
         ほかの せんろは またがない（十字に ならない）。かかる 代金は ふつうの せんろと おなじ */
      var linkFrom = null;
      function stationCellsAround(sk) {
        var p = sk.split(','), ax = +p[0], ay = +p[1], s = bSize(buildings[sk]), out = [];
        for (var x = ax; x < ax + s.w; x++) { out.push({ x: x, y: ay - 1 }); out.push({ x: x, y: ay + s.h }); }
        for (var y = ay; y < ay + s.h; y++) { out.push({ x: ax - 1, y: y }); out.push({ x: ax + s.w, y: y }); }
        return out.filter(function (c) { return c.x >= 0 && c.y >= 0 && c.x < COLS && c.y < ROWS && (rails[key(c.x, c.y)] || !traceBlockedCell(c.x, c.y)); });
      }
      function linkRoute(fromKey, toKey) {
        var around = stationCellsAround(fromKey), goals = {}, startSet = {}, starts = [];
        stationCellsAround(toKey).forEach(function (c) { goals[key(c.x, c.y)] = 1; });
        var fp0 = fromKey.split(','), fs0 = bSize(buildings[fromKey]), fcx = +fp0[0] + fs0.w / 2, fcy = +fp0[1] + fs0.h / 2;
        // はじめの えきに せんろが あれば、その せんろが つながっている 線の どこからでも えだわかれ できる
        // （えきに ちかい ところほど 優先。もう わかれみちの マスからは えだわかれ しない）
        var seen = {}, queue = around.filter(function (c) { return rails[key(c.x, c.y)]; });
        queue.forEach(function (c) { seen[key(c.x, c.y)] = 1; });
        for (var qi = 0; qi < queue.length; qi++) {
          var qc = queue[qi], qcell = rails[key(qc.x, qc.y)];
          connections(qcell).forEach(function (d) {
            var nx = qc.x + DX[d], ny = qc.y + DY[d], nk = key(nx, ny), nc = rails[nk];
            if (!nc || seen[nk] || connections(nc).indexOf(opp(d)) < 0) return;
            seen[nk] = 1; queue.push({ x: nx, y: ny });
          });
        }
        queue.forEach(function (c) { if (connections(rails[key(c.x, c.y)]).length < 3) starts.push(c); });
        if (!starts.length) starts = around.filter(function (c) { return !rails[key(c.x, c.y)]; });
        starts.forEach(function (c) { startSet[key(c.x, c.y)] = 1; });
        var W = COLS, N = COLS * ROWS * 5, dist = new Float64Array(N).fill(Infinity), prev = new Int32Array(N).fill(-1);
        var buckets = [], TURN = 3;
        function push(cost, id) { (buckets[cost] || (buckets[cost] = [])).push(id); }
        starts.forEach(function (c) { var c0 = Math.round((Math.abs(c.x + 0.5 - fcx) + Math.abs(c.y + 0.5 - fcy)) * 0.5), id = (c.y * W + c.x) * 5 + 4; if (c0 < dist[id]) { dist[id] = c0; push(c0, id); } });
        var found = -1;
        for (var cost = 0; cost < buckets.length && found < 0; cost++) {
          var bk = buckets[cost]; if (!bk) continue;
          for (var bi = 0; bi < bk.length; bi++) {
            var id = bk[bi]; if (dist[id] !== cost) continue;
            var cell = (id / 5) | 0, dir = id % 5, cx = cell % W, cy = (cell / W) | 0, ck = key(cx, cy);
            if (goals[ck] && !startSet[ck]) { found = id; break; }
            for (var d = 0; d < 4; d++) {
              var nx = cx + DX[d], ny = cy + DY[d];
              if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) continue;
              var nk = key(nx, ny);
              var soft = 0;
              if (!goals[nk]) {
                if (traceBlockedCell(nx, ny)) continue;
                if (rails[nk]) continue; // せんろの マスには はいらない（十字に ならない）
                if (bldMap[nk] && isStationKind(buildings[bldMap[nk]].kind)) continue; // えきは どかさない
                if (railSoftCell(nx, ny)) soft = bldMap[nk] || hasWorker(nx, ny) ? 8 : 2;
              }
              var nc = cost + 1 + soft + (dir !== 4 && dir !== d ? TURN : 0), nid = (ny * W + nx) * 5 + d;
              if (nc < dist[nid]) { dist[nid] = nc; prev[nid] = id; push(nc, nid); }
            }
          }
        }
        if (found < 0) return null;
        var path = [];
        for (var cur = found; cur >= 0; cur = prev[cur]) { var cc = (cur / 5) | 0; path.unshift({ x: cc % W, y: (cc / W) | 0 }); }
        return path;
      }
      function linkTap(x, y) {
        var sk = bldMap[key(x, y)];
        if (!sk || !isStationKind(buildings[sk].kind) || isUC(buildings[sk])) {
          toast(linkFrom ? '🚉 つなぎたい えきを タップしてね' : '🚉 えきを タップしてね');
          return;
        }
        if (!linkFrom || linkFrom === sk) { linkFrom = sk; sndToggle(); toast('🚉 つぎの えきを タップしてね'); return; }
        var path = linkRoute(linkFrom, sk);
        linkFrom = null;
        if (!path) { toast('つなげる みちが みつからないよ'); sfx('ng'); return; }
        if (path.length === 1) { toast('もう つながっているよ'); return; }
        commitTrace(path);
      }
      function commitTrace(path) {
        if (!path || !path.length) return;
        // 各マスが 軌跡の 前後どちらに つながるか（向きの 集合）を 集める
        var dirsMap = {}, order = [];
        function ensure(k) { if (!dirsMap[k]) { dirsMap[k] = {}; order.push(k); } }
        path.forEach(function (c, i) {
          var k = key(c.x, c.y);
          ensure(k);
          if (i > 0) { var d1 = dirBetween(c, path[i - 1]); if (d1 !== null) dirsMap[k][d1] = true; }
          if (i < path.length - 1) { var d2 = dirBetween(c, path[i + 1]); if (d2 !== null) dirsMap[k][d2] = true; }
        });
        // 端の マス（つながる向きが 1つだけ）は、となりの 既存レールに 1本だけ つなげて 合流を 自然にする。
        // まっすぐ 前を いちばん 優先し、なければ 横。1本に しぼるので、ならんで はしる せんろが
        // 何本も まとめて くっつく ことは ない
        order.forEach(function (k) {
          var ds = Object.keys(dirsMap[k]).map(Number);
          if (ds.length !== 1) return;
          var p = k.split(','), x = +p[0], y = +p[1], ahead = opp(ds[0]);
          var cand = [ahead, (ahead + 1) % 4, (ahead + 3) % 4];
          for (var ci = 0; ci < cand.length; ci++) {
            var d = cand[ci], nk = key(x + DX[d], y + DY[d]);
            if (rails[nk] && !dirsMap[nk]) { dirsMap[k][d] = true; break; }
          }
        });
        // マスごとに 代金を はらって おく。おけない・お金が たりない マスは スキップして ✕を しばらく 残す
        var placed = 0, skipped = 0, newCells = [], noMoney = null, movedTo = null, reserved = {};
        order.forEach(function (k) { if (!rails[k]) reserved[k] = 1; });
        order.forEach(function (k) {
          if (rails[k]) return; // 既存レールは そのまま（代金なし・新しい レールが こちらに 合わせて つながる）
          var p = k.split(','), x = +p[0], y = +p[1];
          var rc = traceCellBlocked(x, y) ? null : railCostAt(x, y);
          if (!rc || !canPay(rc)) {
            if (!noMoney && rc) noMoney = { x: x, y: y, cost: rc };
            skipped++;
            if (x >= 0 && x < COLS && y >= 0 && y < ROWS) traceSkips.push({ x: x, y: y, until: performance.now() + 2600 });
            return;
          }
          movedTo = clearForRail(x, y, reserved) || movedTo;
          pay(rc);
          rails[k] = { t: 's', r: 0, sw: 0 };
          newCells.push(k);
          placed++;
        });
        // 向きの 集合から ピースの 種類と 回転を 自動判定（まっすぐ／カーブ／3方向は わかれみち）
        newCells.forEach(function (k) {
          var dirs = Object.keys(dirsMap[k] || {}).map(Number);
          var cell = rails[k];
          if (dirs.length >= 3) {
            cell.t = 'p';
            var missing = [0, 1, 2, 3].filter(function (d) { return dirs.indexOf(d) < 0; });
            var miss = missing.length ? missing[0] : (dirs[0] + 1) % 4;
            cell.r = (miss + 3) % 4; // わかれみちは (r+1)%4 の 向きだけが ない
          } else if (dirs.length === 2) {
            var a = dirs[0], b = dirs[1];
            if ((a + 2) % 4 === b) { cell.t = 's'; cell.r = (a === 0 || a === 2) ? 0 : 1; }
            else {
              cell.t = 'c';
              for (var r = 0; r < 4; r++) {
                var cs = [(r + 3) % 4, r % 4];
                if (cs.indexOf(a) >= 0 && cs.indexOf(b) >= 0) { cell.r = r; break; }
              }
            }
          } else if (dirs.length === 1) {
            cell.t = 's'; cell.r = (dirs[0] === 0 || dirs[0] === 2) ? 0 : 1;
          } else {
            cell.t = 's'; cell.r = 0;
          }
        });
        // まわりの 既存レールを 自動で つなぎなおす（まっすぐ→わかれみち など）
        if (placed > 0) autoJoinRails(newCells.concat(order.filter(function (k) { return rails[k] && newCells.indexOf(k) < 0; })));
        if (placed > 0) { sndPlace(); ensureTrains(); }
        if (noMoney) cantMsg(noMoney.cost, noMoney);
        else if (skipped > 0) toast('✕の マスは おけなかったよ');
        if (movedTo) showAdvice(movedTo.x, movedTo.y, '🚚 せんろの ために ひっこしたよ', 'info');
        else if (placed > 0) toast('🛤️ せんろが できた！');
        syncHUD();
        saveSoon();
      }
      // たてものを もっている ときに やめたら、もとの マスへ もどす
      function cancelMove() {
        // もっている なかまは もとの マスへ もどす
        if (movingW) {
          var mw0 = movingW; movingW = null;
          if (!hasWorker(mw0.x, mw0.y)) workers.push({ kind: mw0.kind, x: mw0.x, y: mw0.y, ph: mw0.ph });
          saveSoon();
        }
        if (!movingB) return;
        if (moveOrigin) {
          var o = moveOrigin, nb = { kind: movingB, w: o.w, h: o.h };
          if (movingName) nb.name = movingName;
          if (typeof movingV === 'number') nb.v = movingV;
          if (movingExtra) { if (typeof movingExtra.uc === 'number') nb.uc = movingExtra.uc; if (movingExtra.auto) nb.auto = 1; if (movingExtra.turnFor) nb.turnFor = movingExtra.turnFor; }
          if (fitsAt(o.x, o.y, o.w, o.h, null)) buildings[key(o.x, o.y)] = nb;
          else {
            // もとの ばしょが うまっていたら ちかくの あいている ところへ
            var fp = chooseFootprint(movingB, o.x, o.y, null);
            if (fp) { nb.w = fp.w; nb.h = fp.h; buildings[key(fp.x, fp.y)] = nb; }
            else { nb.w = 1; nb.h = 1; if (!bldMap[key(o.x, o.y)]) buildings[key(o.x, o.y)] = nb; }
          }
          rebuildBldMap();
        }
        movingB = null; moveOrigin = null; moveGhost = null; movingName = null; movingV = null;
        saveSoon();
      }
      function placeAt(x, y, isDrag) {
        if (x < 0 || x >= COLS || y < 0 || y >= ROWS) return;
        var k = key(x, y), t = terrAt(x, y);
        if (tool === 'e') {
          var changed = false;
          if (rails[k]) {
            // レールを けしたら 代金は ぜんぶ もどる
            delete rails[k];
            // なぞる方式では、けした あとの まわりも 自動で ととのえる（わかれみち→まっすぐ など）
            if (railMode === 'trace') autoJoinRails([k]);
            var erc = railCostAt(x, y);
            refund(erc); refundFloat(x, y, erc); sndCoin();
            changed = true;
          }
          else if (bldMap[k]) {
            // たてものを けしても 代金は ぜんぶ もどる（どの マスを タップしても その たてもの ぜんぶ）
            var bk0 = bldMap[k];
            var eKind = buildings[bk0].kind;
            var eCost = buildings[bk0].auto ? null : COSTS[eKind];
            var ePop = isUC(buildings[bk0]) ? 0 : (POP[eKind] || 0);
            delete buildings[bk0];
            rebuildBldMap();
            if (eCost) { refund(eCost); refundFloat(x, y, eCost); sndCoin(); }
            if (ePop > 0) addFloat(x, y, '👥-' + ePop + 'にん', '#5b7a94');
            syncHUD();
            changed = true;
          }
          else if (decor[k]) { showAdvice(x, y, '🚜 ブルドーザーで かたづけよう', 'ng'); } // 木・岩・鉄くずは けしゴムでは きえない（子どもの まちを まもる。ブルドーザーだけ）
          else {
            var wi = workers.findIndex(function (w) { return w.x === x && w.y === y; });
            if (wi >= 0) {
              var wCost = COSTS[workers[wi].kind];
              workers.splice(wi, 1);
              if (wCost) { refund(wCost); refundFloat(x, y, wCost); sndCoin(); }
              changed = true;
            }
          }
          if (changed) { sndErase(); ensureTrains(); saveSoon(); }
          return;
        }
        if (tool === 'link') {
          if (isDrag) return;
          linkTap(x, y);
          return;
        }
        if (tool === 'rot') {
          if (isDrag) return;
          var rcell = rails[k];
          if (rcell) { rcell.r = (rcell.r + 1) % 4; sndRotate(); saveSoon(); }
          else toast('まわす レールが ないよ');
          return;
        }
        if (tool === 's' || tool === 'c' || tool === 'p') {
          var cell = rails[k];
          if (running && cell && cell.t === 'p' && !isDrag && tool === 'p') {
            switchTapFeedback(x, y, cycleSwitch(cell)); sndToggle(); saveSoon(); return;
          }
          if (!cell) {
            // ものが ある ところには おけない（かわの うえだけは はし＝レール OK）
            if (traceCellBlocked(x, y)) { if (!isDrag) showAdvice(x, y, cellBlockAdvice(x, y, true) || '🛤️ ここは おけないよ', 'ng'); return; }
            var prc = railCostAt(x, y);
            if (!canPay(prc)) { if (!isDrag) cantMsg(prc, { x: x, y: y }); return; }
            var rsv = {}; rsv[k] = 1;
            var pmv = clearForRail(x, y, rsv);
            pay(prc);
            rails[k] = { t: tool, r: autoRot(tool, x, y), sw: 0 };
            if (pmv) showAdvice(pmv.x, pmv.y, '🚚 せんろの ために ひっこしたよ', 'info');
            sndPlace(); ensureTrains(); saveSoon();
            return;
          }
          if (isDrag) return;
          if (cell.t === tool) { cell.r = (cell.r + 1) % 4; sndRotate(); saveSoon(); }
          else if (canPay(COSTS.rail)) { pay(COSTS.rail); rails[k] = { t: tool, r: autoRot(tool, x, y), sw: 0 }; sndPlace(); ensureTrains(); saveSoon(); }
          else cantMsg(COSTS.rail, { x: x, y: y });
          return;
        }
        if (tool === 'move') {
          // たてものの うごかし： タップで もちあげ、べつの あきマスに おく（むりょう）
          moveGhost = { x: x, y: y };
          if (isDrag) return;
          var mk = bldMap[k];
          if (!movingB) {
            if (mk) {
              var mb = buildings[mk], ms = bSize(mb), mp = mk.split(',');
              movingB = mb.kind; moveOrigin = { x: +mp[0], y: +mp[1], w: ms.w, h: ms.h }; movingName = mb.name || null;
              movingV = typeof mb.v === 'number' ? mb.v : hash2(+mp[0] + 17, +mp[1] + 31);
              movingExtra = { uc: mb.uc, auto: mb.auto, turnFor: mb.turnFor };
              delete buildings[mk];
              rebuildBldMap();
              sndToggle();
              saveSoon();
            }
            return;
          }
          // おく： タップした マスを ふくむ いちばん よい むき・ばしょ（えきは せんろに そう）
          var mce = chooseFootprintEvict(movingB, x, y, null), mfp = mce && mce.fp;
          if (!mfp) { showAdvice(x, y, placeAdvice(movingB, x, y, null).text, 'ng'); return; }
          var mEvicted = takeEvicted(mce.evict);
          var madv2 = placeAdvice(movingB, x, y, null);
          var placed = { kind: movingB, w: mfp.w, h: mfp.h };
          if (movingName) placed.name = movingName;
          if (typeof movingV === 'number') placed.v = movingV;
          if (movingExtra) { if (typeof movingExtra.uc === 'number') placed.uc = movingExtra.uc; if (movingExtra.auto) placed.auto = 1; if (movingExtra.turnFor) placed.turnFor = movingExtra.turnFor; }
          buildings[key(mfp.x, mfp.y)] = placed;
          rebuildBldMap();
          relocateEvicted(mEvicted);
          afterPlaceRoadLink(key(mfp.x, mfp.y));
          var movedStation = isStationKind(movingB);
          movingB = null; moveOrigin = null; movingName = null; movingV = null;
          sndPlace(); saveSoon();
          if (movedStation) warnStationNear(mfp.x, mfp.y, mfp.w, mfp.h, key(mfp.x, mfp.y));
          if (madv2) showAdvice(mfp.x + (mfp.w - 1) / 2, mfp.y, madv2.text, madv2.level);
          return;
        }
        if (tool.indexOf('b:') === 0) {
          if (isDrag) return;
          var kind = tool.slice(2);
          var bce = chooseFootprintEvict(kind, x, y, null), bfp = bce && bce.fp;
          if (!bfp) { showAdvice(x, y, placeAdvice(kind, x, y, null).text, 'ng'); return; }
          if (kind === 'garage' && garageCount() >= GARAGE_MAX) { showAdvice(x, y, '🚃 しゃこは ' + GARAGE_MAX + 'つまでだよ', 'ng'); sfx('ng'); return; }
          var badv = placeAdvice(kind, x, y, null);
          if (!canPay(COSTS[kind])) { cantMsg(COSTS[kind], { x: x, y: y }); return; }
          pay(COSTS[kind]); spendFloat(x, y, COSTS[kind]);
          var evicted = takeEvicted(bce.evict);
          buildings[key(bfp.x, bfp.y)] = { kind: kind, w: bfp.w, h: bfp.h, v: nextBuildV };
          nextBuildV = rollV();
          rebuildBldMap();
          relocateEvicted(evicted);
          afterPlaceRoadLink(key(bfp.x, bfp.y));
          sndBuy();
          var popGain = POP[kind] || 0, fcx = bfp.x + (bfp.w - 1) / 2, fcy = bfp.y + (bfp.h - 1) / 2;
          if (popGain > 0) addFloat(fcx, fcy, '👥+' + popGain + 'にん', '#4361ee');
          else addFloat(fcx, fcy, kind.indexOf('station') === 0 ? '🚉' : '🏠', '#ff8a3d');
          if (isStationKind(kind)) warnStationNear(bfp.x, bfp.y, bfp.w, bfp.h, key(bfp.x, bfp.y));
          if (badv) showAdvice(bfp.x + (bfp.w - 1) / 2, bfp.y, badv.text, badv.level);
          else if (kind === 'garage') showAdvice(bfp.x + (bfp.w - 1) / 2, bfp.y, '🚃 でんしゃを 2だい ふやせるよ', 'info');
          syncHUD();
          saveSoon();
          return;
        }
        if (tool.indexOf('w:') === 0) {
          if (isDrag) return;
          var wk = tool.slice(2);
          if (wk === 'move') {
            // なかまの うごかし： タップで もちあげ、しげんが とれる あいている マスに おく（むりょう）
            if (isDrag) return;
            if (!movingW) {
              var wi2 = workers.findIndex(function (w) { return w.x === x && w.y === y; });
              if (wi2 < 0) { toast('✋ うごかす なかまを タップしてね'); return; }
              var lw = workers.splice(wi2, 1)[0];
              movingW = { kind: lw.kind, ph: lw.ph, x: lw.x, y: lw.y };
              sndToggle();
              return;
            }
            if (!isFreeGrass(x, y)) { toast('あいている くさはらに おいてね'); return; }
            if (!workerYieldAt(movingW.kind, x, y)) {
              toast((CREW_INFO[movingW.kind] || CREW_INFO.shovel).far);
              sfx('ng');
              return;
            }
            workers.push({ kind: movingW.kind, x: x, y: y, ph: movingW.ph });
            movingW = null;
            sndPlace(); saveSoon();
            return;
          }
          if (wk === 'bulldozer') {
            // ブルドーザーは 使い切り： 木・岩・鉄くずを タップすると 現れて、数秒で こわして 消える（1回ごとに 代金を はらう）
            if (!decor[k]) { toast('こわす ものを タップしてね'); return; }
            if (dozerJobs.some(function (j) { return j.x === x && j.y === y; })) return;
            if (!canPay(COSTS.bulldozer)) { cantMsg(COSTS.bulldozer, { x: x, y: y }); return; }
            pay(COSTS.bulldozer); spendFloat(x, y, COSTS.bulldozer);
            dozerJobs.push({ x: x, y: y, left: 2.5, ph: Math.random() * 6 });
            sndBuy();
            syncHUD();
            saveSoon();
            return;
          }
          if (!isFreeGrass(x, y)) { toast('あいている くさはらに おいてね'); return; }
          if (!workerYieldAt(wk, x, y)) {
            toast((CREW_INFO[wk] || CREW_INFO.shovel).far);
            sfx('ng');
            return;
          }
          if (!canPay(COSTS[wk])) { cantMsg(COSTS[wk], { x: x, y: y }); return; }
          pay(COSTS[wk]); spendFloat(x, y, COSTS[wk]);
          workers.push({ kind: wk, x: x, y: y, ph: Math.random() * 6 });
          sndBuy();
          toast(wk === 'cutter' ? '🪵 もくざいが ふえるよ' : wk === 'drill' ? '🔩 てつが ふえるよ' : '🪨 いしが ふえるよ');
          saveSoon();
        }
      }
      /* ---------- もどす／やりなおす（つくるモードの なかで 使える。OK で リセット） ---------- */
      var mapUndoStack = [], mapRedoStack = [], UNDO_MAX = 40;
      function mapState() {
        return JSON.stringify({
          r: rails, b: buildings, d: decor, w: workers,
          j: dozerJobs.map(function (j) { return { x: j.x, y: j.y, ph: j.ph }; }),
          m: Math.round(money * 100), wo: Math.round(wood * 100), s: Math.round(stone * 100), i: Math.round(iron * 100)
        });
      }
      function restoreMapState(str) {
        var o = JSON.parse(str);
        rails = o.r; buildings = o.b; decor = o.d; workers = o.w;
        dozerJobs = (o.j || []).map(function (j) { return { x: j.x, y: j.y, ph: j.ph, left: 2.5 }; });
        money = o.m / 100; wood = o.wo / 100; stone = o.s / 100; iron = o.i / 100;
        rebuildBldMap();
        traceActive = false; tracePath = null;
        ensureTrains();
        syncHUD();
        saveSoon();
      }
      function pushMapUndo(before) {
        mapUndoStack.push(before);
        if (mapUndoStack.length > UNDO_MAX) mapUndoStack.shift();
        mapRedoStack = [];
        syncUndoUI();
      }
      function clearUndo() { mapUndoStack = []; mapRedoStack = []; syncUndoUI(); }
      function doUndo() {
        cancelMove();
        if (!mapUndoStack.length) { sfx('ng'); return; }
        mapRedoStack.push(mapState());
        restoreMapState(mapUndoStack.pop());
        sfx('undo');
        syncUndoUI();
      }
      function doRedo() {
        cancelMove();
        if (!mapRedoStack.length) { sfx('ng'); return; }
        mapUndoStack.push(mapState());
        restoreMapState(mapRedoStack.pop());
        sfx('redo');
        syncUndoUI();
      }
      function syncUndoUI() {
        var u = document.getElementById('undoBtn'), r = document.getElementById('redoBtn');
        if (!u || !r) return;
        u.classList.toggle('cant', !mapUndoStack.length);
        r.classList.toggle('cant', !mapRedoStack.length);
      }
      document.getElementById('undoBtn').addEventListener('click', doUndo);
      document.getElementById('redoBtn').addEventListener('click', doRedo);
      var pointers = {}, dragSeen = {}, panning = false, lastPinch = 0, panStart = null;
      function cellFromEvent(e) {
        var rect = board.getBoundingClientRect();
        var ts = TILE * cam.zoom;
        return {
          x: Math.floor(cam.x + (e.clientX - rect.left) / ts),
          y: Math.floor(cam.y + (e.clientY - rect.top) / ts),
          sx: e.clientX - rect.left, sy: e.clientY - rect.top
        };
      }
      /* ---------- わかれみちの きりかえ： スマホでも わかるように 大きな やじるしを しばらく みせる ---------- */
      var switchFx = [];
      // タップした ところ（ワールド座標・マス単位）に いちばん ちかい わかれみち（1マスくらい いない）
      function nearestSwitch(wx, wy) {
        var best = null, bd = 0.95;
        for (var y = Math.floor(wy) - 1; y <= Math.floor(wy) + 1; y++) for (var x = Math.floor(wx) - 1; x <= Math.floor(wx) + 1; x++) {
          var c = rails[key(x, y)];
          if (!c || c.t !== 'p') continue;
          var d = Math.hypot(x + 0.5 - wx, y + 0.5 - wy);
          if (d < bd) { bd = d; best = key(x, y); }
        }
        return best;
      }
      function showSwitchFx(x, y, ti) {
        switchFx = switchFx.filter(function (f) { return f.x !== x || f.y !== y; });
        switchFx.push({ x: x, y: y, t0: performance.now(), dur: 2600, ti: ti === undefined ? -1 : ti });
      }
      // この さき（60マス）で、つけねから はいる わかれみち（えらべる ところ）を ちかい じゅんに（むきを かえても いつも いまの むきで）
      function trainAheadSwitches(tr) {
        var out = [], seen = {}, st = tr.st, x = st.x, y = st.y, to = st.to;
        for (var n = 0; n < 200; n++) {
          var nx = x + DX[to], ny = y + DY[to], k = key(nx, ny), c = rails[k];
          if (!c) break;
          var en = opp(to);
          if (c.t === 'p' && en === switchStem(c)) { if (seen[k]) break; seen[k] = 1; out.push({ k: k, x: nx, y: ny, n: n }); }
          var ex = exitForTrain(c, en, tr, k);
          if (ex === null) break;
          x = nx; y = ny; to = ex;
        }
        return out;
      }
      /* ---------- でんしゃを タップした ときの おおきい メニュー ----------
         ドックの チップの ボタンが ちいさいので、でんしゃを タップしたら まんなかに おおきく だす。
         ボタンは いつも おなじ ならび（📷おいかける／🔄むきを かえる／🎨おえかき／😊かお／🏷️なまえ／🏠しまう） */
      var trainMenuIdx = -1;
      function closeTrainMenu() { trainMenuIdx = -1; var el = document.getElementById('trainMenu'); if (el) el.remove(); }
      function openTrainMenu(i) {
        closeTrainMenu();
        var tr = trains[i]; if (!tr) return;
        trainMenuIdx = i;
        var el = document.createElement('div'); el.id = 'trainMenu';
        el.innerHTML = '<div class="tm-head"><canvas width="192" height="58"></canvas><span class="tm-name"></span><button type="button" class="tm-x" aria-label="とじる">✕</button></div>' +
          '<div class="tm-btns">' +
          '<button type="button" data-a="follow"><span class="ti">📷</span><span class="tl"></span></button>' +
          '<button type="button" data-a="rev"><span class="ti">🔄</span>むきを かえる</button>' +
          '<button type="button" data-a="paint"><span class="ti">🎨</span>おえかき</button>' +
          '<button type="button" data-a="face"><span class="ti">😊</span>かお</button>' +
          '<button type="button" data-a="name"><span class="ti">🏷️</span>なまえ</button>' +
          '<button type="button" data-a="store"><span class="ti">🏠</span>しまう</button></div>';
        el.querySelector('.tm-name').textContent = tr.name || ('れっしゃ ' + (i + 1) + 'ごう');
        try { var cv = el.querySelector('canvas'), cg = cv.getContext('2d'); drawTrainSide(cg, 4, 4, 184, 50, tr, null); } catch (e) {}
        function syncFollowBtn() {
          var fb = el.querySelector('[data-a="follow"]');
          fb.querySelector('.tl').textContent = followIdx === i ? 'カメラを やめる' : 'おいかける';
          fb.classList.toggle('on', followIdx === i);
        }
        syncFollowBtn();
        el.querySelector('.tm-x').addEventListener('click', closeTrainMenu);
        el.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
        el.querySelectorAll('.tm-btns button').forEach(function (b) {
          b.addEventListener('click', function () {
            var a = b.getAttribute('data-a');
            if (a === 'follow') { if (followIdx === i) { stopFollow(); guideIdx = -1; } else startFollow(i); syncFollowBtn(); return; }
            if (a === 'rev') { reverseTrain(i); return; }
            closeTrainMenu();
            if (a === 'store') { storeTrain(i); return; }
            selTrain = i;
            if (a === 'face') { showView('faceView'); return; }
            showView('trainsView');
            if (a === 'name') setTimeout(function () { try { nameInput.focus(); nameInput.select(); } catch (e) {} }, 80);
          });
        });
        document.body.appendChild(el);
        var r = board.getBoundingClientRect();
        // おいかけると でんしゃは まんなかに くるので、メニューは その うえに（でんしゃを かくさない）
        el.style.left = (r.left + r.width / 2) + 'px'; el.style.top = (r.top + 64 + el.offsetHeight / 2) + 'px';
      }
      // メニューの そとを さわったら とじる
      document.addEventListener('pointerdown', function (e) {
        if (trainMenuIdx >= 0 && !(e.target.closest && e.target.closest('#trainMenu'))) closeTrainMenu();
        if (trainRingIdx >= 0 && !(e.target.closest && e.target.closest('#trainRing'))) closeTrainRing();
      }, true);

      /* ---------- でんしゃを タップ → でんしゃの まわりに △ の 3つ ボタン（🔀ぶんき／🔍くわしく／📷カメラ）。
         ボタンは でんしゃに ついて うごく。くわしく → おおきい メニュー ---------- */
      var trainRingIdx = -1, trainRingT0 = 0, TRAIN_RING_R = 92; // さわらずに 7びょう たったら すっと きえる
      function closeTrainRing() { trainRingIdx = -1; var el = document.getElementById('trainRing'); if (el) el.remove(); }
      function openTrainRing(i) {
        closeTrainRing(); closeTrainMenu();
        var tr = trains[i]; if (!tr || !tr.st || tr.stored) return;
        trainRingIdx = i; guideIdx = i; selTrain = i; trainRingT0 = performance.now();
        var el = document.createElement('div'); el.id = 'trainRing';
        // でんしゃを かこむ わっかに、ボタンを じゅずつなぎで ぜんぶ だす（ならびは いつも おなじ。うえから とけいまわり）
        var RING = [['sw', '🔀', 'ぶんき'], ['cam', '📷', 'カメラ'], ['rev', '🔄', 'むき'], ['paint', '🎨', 'おえかき'],
          ['face', '😊', 'かお'], ['name', '🏷️', 'なまえ'], ['store', '🏠', 'しまう'], ['close', '✕', 'とじる']];
        // スマホ（ゆびで さわる たんまつ）は ボタンも わっかも おおきく
        TRAIN_RING_R = matchMedia('(pointer: coarse)').matches ? 104 : 92;
        el.classList.toggle('big', TRAIN_RING_R > 92);
        var html = '<div class="tr-loop" style="width:' + TRAIN_RING_R * 2 + 'px;height:' + TRAIN_RING_R * 2 + 'px;left:' + -TRAIN_RING_R + 'px;top:' + -TRAIN_RING_R + 'px"></div>';
        RING.forEach(function (it, n) {
          var an = -Math.PI / 2 + n * Math.PI * 2 / RING.length;
          html += '<button type="button" class="tr-b' + (it[0] === 'close' ? ' tr-close' : '') + '" data-a="' + it[0] + '" style="left:' + Math.round(Math.cos(an) * TRAIN_RING_R) + 'px;top:' + Math.round(Math.sin(an) * TRAIN_RING_R) + 'px"><span class="ti">' + it[1] + '</span>' + it[2] + '</button>';
        });
        el.innerHTML = html;
        el.addEventListener('pointerdown', function (e) { e.stopPropagation(); trainRingT0 = performance.now(); });
        function syncCam() { el.querySelector('[data-a="cam"]').classList.toggle('on', followIdx === i); }
        syncCam();
        el.querySelectorAll('.tr-b').forEach(function (b) {
          b.addEventListener('click', function () {
            var a = b.getAttribute('data-a');
            if (a === 'cam') { if (followIdx === i) stopFollow(); else startFollow(i); syncCam(); sfx('tap'); return; }
            if (a === 'rev') { reverseTrain(i); return; }
            closeTrainRing();
            if (a === 'close') { sfx('back'); return; }
            if (a === 'sw') { startSwPlan(i); return; }
            if (a === 'store') { storeTrain(i); return; }
            selTrain = i;
            if (a === 'face') { showView('faceView'); return; }
            showView('trainsView');
            if (a === 'name') setTimeout(function () { try { nameInput.focus(); nameInput.select(); } catch (e) {} }, 80);
          });
        });
        document.body.appendChild(el);
        placeTrainRing();
      }
      function placeTrainRing() {
        if (trainRingIdx < 0) return;
        var tr = trains[trainRingIdx], el = document.getElementById('trainRing');
        if (!el || !tr || !tr.st || tr.stored || buildMode || document.getElementById('mapView').hidden) { closeTrainRing(); return; }
        var age = performance.now() - trainRingT0;
        if (age > 7600) { closeTrainRing(); return; }
        el.classList.toggle('fade', age > 7000);
        var p = trainPosOf(tr), c = cellToClient(p.x / TILE, p.y / TILE), br = board.getBoundingClientRect();
        var mg = TRAIN_RING_R + (TRAIN_RING_R > 92 ? 42 : 38);
        el.style.left = (br.width > mg * 2 ? clamp(c.x, br.left + mg, br.right - mg) : br.left + br.width / 2) + 'px';
        el.style.top = (br.height > mg * 2 ? clamp(c.y, br.top + mg, br.bottom - mg) : br.top + br.height / 2) + 'px';
      }

      /* ---------- 🔀 ぶんき： この さきの わかれみちを ひとつずつ えらぶ。
         カメラが つぎの わかれみちへ うごき、まるい ボタン 2つで えらぶと、えらんだ みちの その さきの わかれみちへ。
         ぜんぶ きまるか ✅おわり で でんしゃへ もどる ---------- */
      var swPlan = null, camGlide = null;
      function startSwPlan(i) {
        var tr = trains[i]; if (!tr || !tr.st) return;
        guideIdx = i; selTrain = i;
        swPlan = { ti: i, done: {}, cur: null };
        if (!swPlanNext()) { swPlan = null; camGlide = null; toast('🔀 この さきに わかれみちは ないよ'); return; }
        stopFollow();
        var bar = document.createElement('div'); bar.id = 'swPlanBar';
        bar.innerHTML = '<span>🔀 どっちへ いく？</span><button type="button">✅ おわり</button>';
        bar.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
        bar.querySelector('button').addEventListener('click', function () { endSwPlan(false); });
        document.body.appendChild(bar);
        var br = board.getBoundingClientRect();
        bar.style.left = (br.left + br.width / 2) + 'px'; bar.style.top = (br.top + 12) + 'px';
        sfx('tap');
      }
      // まだ きめていない いちばん ちかい えらべる わかれみちへ（カメラも うごかす）。なければ false
      // この さきで ねもとから はいる（えらべる）わかれみちを とおる じゅんに。いきどまり・🔁えきで おりかえした あとも ふくむ
      function trainChoiceSwitches(tr) {
        var sim = simulateTrainRoute(tr, 300), seen = {}, out = [];
        sim.log.forEach(function (e) {
          if (e.t !== 'sw' || !e.facing || seen[e.k]) return;
          seen[e.k] = 1; var p = e.k.split(','); out.push({ k: e.k, x: +p[0], y: +p[1] });
        });
        return out;
      }
      function swPlanNext() {
        var tr = trains[swPlan.ti];
        if (!tr || !tr.st || tr.stored) return false;
        swPlan.list = trainChoiceSwitches(tr); swPlan.listAt = performance.now();
        var list = swPlan.list.filter(function (a) { return !swPlan.done[a.k]; });
        if (!list.length) return false;
        var nx = list[0];
        if (!swPlan.cur || swPlan.cur.k !== nx.k) { swPlan.cur = nx; camGlide = { x: nx.x + 0.5, y: nx.y + 0.5 }; }
        return true;
      }
      function endSwPlan(finished) {
        if (!swPlan) return;
        var ti = swPlan.ti;
        swPlan = null; camGlide = null;
        var bar = document.getElementById('swPlanBar'); if (bar) bar.remove();
        if (trains[ti] && trains[ti].st && !buildMode && !document.getElementById('mapView').hidden) startFollow(ti);
        if (finished) { toast('✅ みちが きまったよ'); sfx('route_done'); }
      }
      function swPlanTick() {
        if (!swPlan) return;
        if (buildMode || document.getElementById('mapView').hidden || guideIdx !== swPlan.ti) { endSwPlan(false); return; }
        // でんしゃが さきに とおりすぎた ときも、つぎの わかれみちへ
        // さきよみは おもいので 0.5びょうに 1かい
        if (performance.now() - (swPlan.listAt || 0) < 500) return;
        var tr = trains[swPlan.ti];
        if (tr && tr.st) { swPlan.list = trainChoiceSwitches(tr); swPlan.listAt = performance.now(); }
        var still = tr && tr.st && (swPlan.list || []).some(function (a) { return swPlan.cur && a.k === swPlan.cur.k; });
        if (!still && !swPlanNext()) endSwPlan(true);
      }

      /* つぎの わかれみちで「どっちへ いく？」を おおきな まるい ボタン 2つで えらぶ（わかれみちを ねらって タップしなくて いい）。
         おいかけ中だけ、マップの うえの わかれみちの さきに だす。えらんだ ほうは オレンジ */
      // この さきの えらべる わかれみち（みえている もの 3つまで）に、それぞれ 2つの まるい ボタン。いちばん ちかい ものは おおきく
      var SW_CHOICE_MAX = 6, swChoiceKey = null;
      function swChoiceEls() {
        var els = [];
        for (var i = 0; i < SW_CHOICE_MAX * 2; i++) {
          var el = document.getElementById('swChoice' + i);
          if (!el) {
            el = document.createElement('button'); el.type = 'button'; el.id = 'swChoice' + i; el.className = 'sw-choice'; el.style.display = 'none';
            el.innerHTML = '<span class="swc-arrow">➜</span>';
            (function (btn) {
              btn.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
              btn.addEventListener('click', function (e) { e.stopPropagation(); chooseSwitch(btn.getAttribute('data-k'), +btn.getAttribute('data-want')); });
            })(el);
            document.body.appendChild(el);
          }
          els.push(el);
        }
        return els;
      }
      function chooseSwitch(k, want) {
        var tr = guideIdx >= 0 ? trains[guideIdx] : null, cell = k && rails[k];
        if (!tr || !cell || cell.t !== 'p') return;
        tr.sw = tr.sw || {};
        if (trainSwitchOf(tr, k, cell) !== want) { tr.sw[k] = want; sndToggle(); notifySound('switch', { train: true }); var pp = k.split(','); showSwitchFx(+pp[0], +pp[1], guideIdx); saveSoon(); }
        else sfx('tap');
        if (swPlan && swPlan.cur && swPlan.cur.k === k) {
          swPlan.done[k] = 1;
          setTimeout(function () { if (swPlan && !swPlanNext()) endSwPlan(true); }, 350);
        }
      }
      function placeSwitchChoices() {
        var els = swChoiceEls(), tr = guideIdx >= 0 ? trains[guideIdx] : null, list = [];
        if (tr && tr.st && !buildMode && !document.getElementById('mapView').hidden && !document.querySelector('.modal-bg:not([hidden])') && !document.getElementById('trainMenu') && !document.getElementById('trainRing')) {
          list = swPlan ? (swPlan.cur ? [swPlan.cur] : []) : trainAheadSwitches(tr);
        }
        var br = board.getBoundingClientRect(), tsPx = TILE * cam.zoom * (br.width / (viewW || br.width)), used = 0;
        swChoiceKey = list.length ? list[0].k : null;
        // よこから はいる 合流や、この でんしゃが とおらない わかれみちには ボタンを ださない（むきが あわず まぎらわしい）
        list.forEach(function (a0) { a0.ahead = true; });
        for (var n = 0; n < list.length && used < SW_CHOICE_MAX; n++) {
          var sw0 = list[n], cell = rails[sw0.k], center = cellToClient(sw0.x + 0.5, sw0.y + 0.5);
          if (center.x < br.left || center.x > br.right || center.y < br.top || center.y > br.bottom) continue;
          var first = used === 0, size = swPlan ? 66 : first ? 58 : 50;
          // ひいた ときも 2つの ボタンが かさならないように、まんなかから すこし はなす
          var dist = Math.max(tsPx * 1.15, size * 0.8), cur = trainSwitchOf(tr, sw0.k, cell);
          [switchStraight(cell), switchBranch(cell)].forEach(function (dir, i) {
            var el = els[used * 2 + i], cx = center.x + DX[dir] * dist, cy = center.y + DY[dir] * dist;
            el.setAttribute('data-k', sw0.k); el.setAttribute('data-want', String(i));
            if (cx < br.left + 10 || cx > br.right - 10 || cy < br.top + 10 || cy > br.bottom - 10) { el.style.display = 'none'; return; }
            el.style.display = ''; el.style.left = cx + 'px'; el.style.top = cy + 'px';
            el.style.width = el.style.height = size + 'px'; el.style.margin = (-size / 2) + 'px 0 0 ' + (-size / 2) + 'px';
            el.style.fontSize = Math.round(size * 0.52) + 'px';
            el.classList.toggle('on', cur === i);
            el.classList.toggle('sub', !sw0.ahead);
            el.firstChild.style.transform = 'rotate(' + (Math.atan2(DY[dir], DX[dir]) * 180 / Math.PI) + 'deg)';
          });
          used++;
        }
        for (var h = used * 2; h < els.length; h++) els[h].style.display = 'none';
      }
      // layer === 'route' は とおりみち だけ（でんしゃの したに かく。かおを かくさない）。それ いがいは ▼ と わかれみちの やじるし
      function drawTrainSwitchGuide(g, ts, now, layer) {
        if (guideIdx < 0 || buildMode) return;
        var tr = trains[guideIdx];
        if (!tr || !tr.st || tr.stored) { guideIdx = -1; return; }
        // えらんでいる でんしゃの うえに しるし（おいかけて いない ときも どの でんしゃか わかる）
        var hp = trainPosOf(tr), hx = (hp.x / TILE - cam.x) * ts, hy = (hp.y / TILE - cam.y) * ts - ts * 0.9 - Math.abs(Math.sin(now / 260)) * ts * 0.15;
        if (layer !== 'route') {
          g.save(); g.fillStyle = '#ff8a3d'; g.strokeStyle = '#ffffff'; g.lineWidth = 2;
          g.beginPath(); g.moveTo(hx - ts * 0.22, hy - ts * 0.2); g.lineTo(hx + ts * 0.22, hy - ts * 0.2); g.lineTo(hx, hy + ts * 0.08); g.closePath(); g.fill(); g.stroke(); g.restore();
        }
        // この さき（200マス）で とおる わかれみちを、はいる がわ・でる がわ つきで しらべる
        var onPath = {}, pst = tr.st, px0 = pst.x, py0 = pst.y, pto = pst.to, route = [[hp.x / TILE, hp.y / TILE]];
        var planK = swPlan && swPlan.ti === guideIdx && swPlan.cur ? swPlan.cur.k : null, routeEnd = planK ? 200 : 36;
        for (var pn = 0; pn < 200; pn++) {
          var pnx = px0 + DX[pto], pny = py0 + DY[pto], pk = key(pnx, pny), pc = rails[pk];
          if (!pc) break;
          var pen = opp(pto), pex = exitForTrain(pc, pen, tr, pk);
          if (pex === null) break;
          if (pn < routeEnd) route.push([pnx + 0.5, pny + 0.5]);
          if (pk === planK) routeEnd = pn;
          if (pc.t === 'p') { if (onPath[pk]) break; onPath[pk] = { en: pen, ex: pex, choice: pen === switchStem(pc) }; }
          px0 = pnx; py0 = pny; pto = pex;
        }
        // とおりみち（オレンジの みち＋すすむ むきに ながれる ＞。さきは うすく）。でんしゃの したの そうで かく
        if (layer !== 'route') route = [];
        if (route.length > 1) {
          g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
          var rw = Math.max(5, ts * 0.2);
          for (var ri = 1; ri < route.length; ri++) {
            var fade = planK ? 0.85 : Math.max(0, 1 - ri / route.length);
            var ax = (route[ri - 1][0] - cam.x) * ts, ay = (route[ri - 1][1] - cam.y) * ts, bx2 = (route[ri][0] - cam.x) * ts, by2 = (route[ri][1] - cam.y) * ts;
            g.globalAlpha = 0.5 * fade; g.strokeStyle = '#ffffff'; g.lineWidth = rw + 4;
            g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx2, by2); g.stroke();
            g.globalAlpha = 0.8 * fade; g.strokeStyle = '#ff8a3d'; g.lineWidth = rw;
            g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx2, by2); g.stroke();
          }
          g.fillStyle = '#ffffff';
          var ph = (now / 500) % 1;
          for (var rj = 1; rj < route.length; rj += 3) {
            var t2 = rj - 1 + ph; if (t2 + 1 >= route.length) break;
            var i0 = Math.floor(t2), fr2 = t2 - i0, pA = route[i0], pB = route[i0 + 1];
            var mx = ((pA[0] + (pB[0] - pA[0]) * fr2) - cam.x) * ts, my = ((pA[1] + (pB[1] - pA[1]) * fr2) - cam.y) * ts;
            var an = Math.atan2(pB[1] - pA[1], pB[0] - pA[0]), hs = rw * 0.75;
            g.globalAlpha = planK ? 0.95 : Math.max(0, 1 - rj / route.length);
            g.beginPath(); g.moveTo(mx + Math.cos(an) * hs, my + Math.sin(an) * hs);
            g.lineTo(mx + Math.cos(an + 2.5) * hs, my + Math.sin(an + 2.5) * hs); g.lineTo(mx + Math.cos(an - 2.5) * hs, my + Math.sin(an - 2.5) * hs);
            g.closePath(); g.fill();
          }
          g.restore();
        }
        if (layer === 'route') return;
        var x0 = Math.max(0, Math.floor(cam.x) - 1), y0 = Math.max(0, Math.floor(cam.y) - 1);
        var x1 = Math.min(COLS - 1, Math.ceil(cam.x + viewW / ts)), y1 = Math.min(ROWS - 1, Math.ceil(cam.y + viewH / ts));
        var tcol = tr.color || '#ff8a3d';
        for (var yy = y0; yy <= y1; yy++) for (var xx = x0; xx <= x1; xx++) {
          var kk = key(xx, yy), cell = rails[kk];
          if (!cell || cell.t !== 'p') continue;
          if (switchFx.some(function (f) { return f.x === xx && f.y === yy; })) continue;
          var info = onPath[kk], cx = (xx + 0.5 - cam.x) * ts, cy = (yy + 0.5 - cam.y) * ts;
          // とおらない わかれみちは かかない。とおる ものは ぜんぶ、はいる がわ → でる がわ の やじるし（よこから はいる 合流も）
          if (!info) continue;
          // とおる ところは、でんしゃが はいる がわ から でる がわ へ（でんしゃの すすむ むきと かならず あう）。
          // えらべる ところ（ねもとから はいる）は こく てんめつ、えらべない ところ（きまった むき）は うすく
          var near = info.choice, stem = info.en, exit = info.ex;
          var L = Math.max(ts * 0.9, 20), wid = Math.max(6, ts * 0.17);
          var sx = cx + DX[stem] * L, sy = cy + DY[stem] * L, ex2 = cx + DX[exit] * L, ey2 = cy + DY[exit] * L;
          g.save();
          g.globalAlpha = near ? 0.55 + 0.25 * Math.sin(now / 300) : 0.4;
          g.lineCap = 'round'; g.lineJoin = 'round';
          g.strokeStyle = '#ffffff'; g.lineWidth = wid + 5;
          g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(cx, cy, ex2, ey2); g.stroke();
          g.strokeStyle = '#ff8a3d'; g.lineWidth = wid;
          g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(cx, cy, ex2, ey2); g.stroke();
          var a = Math.atan2(DY[exit], DX[exit]), hl = wid * 1.7;
          g.fillStyle = '#ff8a3d';
          g.beginPath(); g.moveTo(ex2 + Math.cos(a) * hl, ey2 + Math.sin(a) * hl); g.lineTo(ex2 + Math.cos(a + 2.4) * hl, ey2 + Math.sin(a + 2.4) * hl); g.lineTo(ex2 + Math.cos(a - 2.4) * hl, ey2 + Math.sin(a - 2.4) * hl); g.closePath(); g.fill();
          // この でんしゃだけの むきに して ある ときは、でんしゃの いろの まる
          if (tr.sw && tr.sw[kk] !== undefined) { g.globalAlpha = near ? 0.95 : 0.5; g.fillStyle = tcol; g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, ts * 0.14, 0, 7); g.fill(); g.stroke(); }
          g.restore();
        }
      }
      function drawSwitchFx(g, ts, now) {
        switchFx = switchFx.filter(function (f) { return now - f.t0 < f.dur && rails[key(f.x, f.y)] && rails[key(f.x, f.y)].t === 'p'; });
        switchFx.forEach(function (f) {
          var cell = rails[key(f.x, f.y)], el = (now - f.t0) / f.dur;
          var alpha = el < 0.75 ? 1 : 1 - (el - 0.75) / 0.25;
          var pop = el < 0.12 ? 0.7 + 0.3 * (el / 0.12) : 1;
          var cx = (f.x + 0.5 - cam.x) * ts, cy = (f.y + 0.5 - cam.y) * ts;
          var swv = f.ti >= 0 && trains[f.ti] ? trainSwitchOf(trains[f.ti], key(f.x, f.y), cell) : cell.sw;
          var stem = switchStem(cell), on = swv ? switchBranch(cell) : switchStraight(cell), off = swv ? switchStraight(cell) : switchBranch(cell);
          var L = ts * 1.25 * pop, W = Math.max(8, ts * 0.3) * pop;
          function route(exit, col, edge, wid) {
            var sx = cx + DX[stem] * L, sy = cy + DY[stem] * L, ex = cx + DX[exit] * L, ey = cy + DY[exit] * L;
            g.strokeStyle = edge; g.lineWidth = wid + Math.max(4, wid * 0.4); g.lineCap = 'round'; g.lineJoin = 'round';
            g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(cx, cy, ex, ey); g.stroke();
            g.strokeStyle = col; g.lineWidth = wid;
            g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(cx, cy, ex, ey); g.stroke();
            // やじるしの さき
            var a = Math.atan2(DY[exit], DX[exit]), hl = wid * 1.6;
            g.fillStyle = col;
            g.beginPath();
            g.moveTo(ex + Math.cos(a) * hl, ey + Math.sin(a) * hl);
            g.lineTo(ex + Math.cos(a + 2.4) * hl, ey + Math.sin(a + 2.4) * hl);
            g.lineTo(ex + Math.cos(a - 2.4) * hl, ey + Math.sin(a - 2.4) * hl);
            g.closePath(); g.fill();
            g.strokeStyle = edge; g.lineWidth = Math.max(2, wid * 0.2); g.stroke();
          }
          g.save();
          g.globalAlpha = 0.45 * alpha;
          route(off, 'rgba(255,255,255,0.9)', 'rgba(60,70,85,0.5)', W * 0.7);
          g.globalAlpha = 0.85 * alpha;
          route(on, '#ff8a3d', '#ffffff', W);
          // まんなかの しるし
          g.globalAlpha = 0.9 * alpha;
          g.fillStyle = '#ffffff'; g.beginPath(); g.arc(cx, cy, W * 0.75, 0, 7); g.fill();
          g.font = Math.round(W * 1.1) + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
          g.fillText('🔀', cx, cy + 1);
          g.restore();
        });
      }
      function cellAtScreen(px, py) {
        var ts = TILE * cam.zoom;
        return { x: Math.floor(cam.x + px / ts), y: Math.floor(cam.y + py / ts) };
      }
      // 画面の 点に いちばん 上に かいてある でんしゃ（なければ -1）
      function hitTrain(px, py) {
        var ts = TILE * cam.zoom, Lc = ts * 1.8, Hc = Lc * 168 / 560;
        for (var i = trains.length - 1; i >= 0; i--) {
          var tr = trains[i];
          if (!tr.st) continue;
          var cars = carPoses(tr).map(function (p) { return [p.x, p.y, p.ang]; });
          for (var c = 0; c < cars.length; c++) {
            var cx = cars[c][0] / TILE * ts - cam.x * ts, cy = cars[c][1] / TILE * ts - cam.y * ts, an = cars[c][2];
            var dx = px - cx, dy = py - cy;
            var lx = dx * Math.cos(an) + dy * Math.sin(an), ly = -dx * Math.sin(an) + dy * Math.cos(an);
            if (Math.abs(lx) < Lc / 2 + 4 && Math.abs(ly) < Hc / 2 + Math.max(8, ts * 0.12)) return i;
          }
        }
        return -1;
      }
      // もっている でんしゃを はなす： せんろの うえなら そこへ、ちがえば もとの ばしょへ
      function dropTrain() {
        var tp = trainPick; trainPick = null;
        if (!tp || !tp.lifted) return;
        var tr = trains[tp.i];
        if (!tr) return;
        var c = cellAtScreen(tp.sx, tp.sy);
        if (rails[key(c.x, c.y)] && placeTrainAt(tr, c.x, c.y, tp.ang)) { sndPlace(); sfx('ok'); }
        else if (tp.saved && rails[key(tp.saved.x, tp.saved.y)]) { tr.st = tp.saved; tr.trail = tp.trail || []; toast('🛤️ せんろの うえに おいてね'); }
        else { tr.parked = true; tr.lastSt = null; }
        renderTrainDock();
      }
      // つくるモードで、ひとつの そうさ（ゆびを おいて はなすまで）の まえの 状態を おぼえて おく（もどす用）
      var gestureBefore = null;
      /* ---------- がめんの はしで じどう スクロール（なにかを ドラッグ している 間だけ） ----------
         なぞる線路・けしゴムの なぞり消し・✋で もっている たてもの・つかんだ でんしゃ が たいしょう。
         ゆびが はしに ちかいほど すこし はやく うごき、ゆびの したの マスまで 線が のびる */
      var dragPt = null, edgeVec = { x: 0, y: 0 };
      function setDragPt(e, start) {
        var c = cellFromEvent(e);
        if (start) { dragPt = { sx: c.sx, sy: c.sy, x0: c.sx, y0: c.sy, moved: false }; return; }
        if (!dragPt) return;
        dragPt.sx = c.sx; dragPt.sy = c.sy;
        if (Math.hypot(c.sx - dragPt.x0, c.sy - dragPt.y0) > 12) dragPt.moved = true;
      }
      function edgeScrollStep(dt) {
        edgeVec.x = 0; edgeVec.y = 0;
        if (!dragPt || !dragPt.moved || panning || Object.keys(pointers).length !== 1) return;
        var holdingTrain = trainPick && trainPick.lifted;
        if (!(traceActive || holdingTrain || (buildMode && followIdx < 0 && !pendingTrace))) return;
        var M = Math.min(56, Math.min(viewW, viewH) * 0.12);
        function axis(p, size) {
          if (p < M) return -clamp(1 - p / M, 0, 1);
          if (p > size - M) return clamp(1 - (size - p) / M, 0, 1);
          return 0;
        }
        var vx = axis(dragPt.sx, viewW), vy = axis(dragPt.sy, viewH);
        if (!vx && !vy) return;
        edgeVec.x = vx; edgeVec.y = vy;
        var ts = TILE * cam.zoom, pxs = 90 + 200 * Math.max(Math.abs(vx), Math.abs(vy));
        cam.x = clamp(cam.x + vx * pxs * dt / ts, -2, COLS - 2);
        cam.y = clamp(cam.y + vy * pxs * dt / ts, -2, ROWS - 2);
        if (followIdx >= 0) stopFollow();
        // ゆびの したの マスに あわせて、つづきを する
        var cx = Math.floor(cam.x + dragPt.sx / ts), cy = Math.floor(cam.y + dragPt.sy / ts);
        if (traceActive) traceAppend(cx, cy);
        else if (holdingTrain) { trainPick.sx = dragPt.sx; trainPick.sy = dragPt.sy; }
        else if (buildMode) {
          var k = key(cx, cy);
          hoverCell = { x: cx, y: cy };
          if (!dragSeen[k]) { dragSeen[k] = true; placeAt(cx, cy, true); }
        }
      }
      function drawEdgeGlow(g) {
        if (!edgeVec.x && !edgeVec.y) return;
        var W = 46, a = 0.45;
        g.save();
        [[edgeVec.x < 0, 0, 0, W, viewH, 0, 0, W, 0], [edgeVec.x > 0, viewW - W, 0, W, viewH, viewW, 0, viewW - W, 0],
         [edgeVec.y < 0, 0, 0, viewW, W, 0, 0, 0, W], [edgeVec.y > 0, 0, viewH - W, viewW, W, 0, viewH, 0, viewH - W]].forEach(function (e) {
          if (!e[0]) return;
          var gr = g.createLinearGradient(e[5], e[6], e[7], e[8]);
          gr.addColorStop(0, 'rgba(255,138,61,' + a + ')');
          gr.addColorStop(1, 'rgba(255,138,61,0)');
          g.fillStyle = gr; g.fillRect(e[1], e[2], e[3], e[4]);
        });
        g.restore();
      }
      board.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        try { board.setPointerCapture(e.pointerId); } catch (err) {}
        pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
        if (Object.keys(pointers).length === 1) setDragPt(e, true); else dragPt = null;
        if (Object.keys(pointers).length === 2) {
          var ps = Object.values(pointers);
          lastPinch = Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y);
          panning = true;
          traceActive = false; tracePath = null; // 2本指になったら なぞりは やめる
          if (trainPick) { if (trainPick.lifted) { trainPick.sx = -99999; dropTrain(); } trainPick = null; }
          return;
        }
        // マウス： 中ボタン（いつでも）と 右ボタン（ふつうモード）は カメラを うごかすだけ
        if (e.pointerType === 'mouse' && (e.button === 1 || (e.button === 2 && !buildMode))) {
          panning = true;
          panStart = { x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y, moved: true, cell: null };
          if (followIdx >= 0) stopFollow();
          return;
        }
        // マウス： つくるモードの 右ボタンは「けす」（なぞって けせる）。✋で もっている ときは もとに もどす
        if (e.pointerType === 'mouse' && e.button === 2 && buildMode && followIdx < 0) {
          if (movingB || movingW) { cancelMove(); return; }
          if (pendingTrace) return;
          rightEraseTool = tool; tool = 'e';
        }
        if (!buildMode) {
          var tc0 = cellFromEvent(e);
          // ドックで えらんだ でんしゃを せんろへ おく
          if (trainPlaceIdx >= 0 && trains[trainPlaceIdx] && rails[key(tc0.x, tc0.y)]) {
            var ptr = trains[trainPlaceIdx];
            if (placeTrainAt(ptr, tc0.x, tc0.y, 0)) { sndPlace(); sndWhistle(); }
            trainPlaceIdx = -1;
            renderTrainDock();
            return;
          }
          // でんしゃを ゆびで つかむ（うごかしたら もちあげて、せんろの うえで はなすと そこに おける）
          var hit = hitTrain(tc0.sx, tc0.sy);
          if (hit >= 0) {
            trainPick = { i: hit, sx: tc0.sx, sy: tc0.sy, x0: e.clientX, y0: e.clientY, lifted: false, ang: trainPosOf(trains[hit]).ang };
            return;
          }
        }
        if (!buildMode || followIdx >= 0) {
          panning = true;
          var pc0 = cellFromEvent(e), tsz0 = TILE * cam.zoom;
          panStart = { x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y, moved: false, cell: { x: pc0.x, y: pc0.y }, wx: cam.x + pc0.sx / tsz0, wy: cam.y + pc0.sy / tsz0 };
          if (followIdx >= 0) { if (!buildMode) panStart.keepFollow = true; else stopFollow(); }
          // つうじょうモード： たてもの・なかま・めいしょを ダブルタップ／ダブルクリックで「しらべる」カード
          if (!buildMode) {
            var sc = cellFromEvent(e), ob = inspectTargetAt(sc.x, sc.y), nowTap = performance.now();
            if (ob && lastStationTap.k === ob.id && nowTap - lastStationTap.t < 450 && Math.hypot(e.clientX - lastStationTap.cx, e.clientY - lastStationTap.cy) < 28) {
              lastStationTap = { k: '', t: 0 };
              openInspect(ob);
              inspectOpenedAt = nowTap;
            } else {
              lastStationTap = { k: ob ? ob.id : '', t: nowTap, cx: e.clientX, cy: e.clientY };
              closeInspect();
            }
          }
          return;
        }
        if (!movingB && !movingW) gestureBefore = mapState();
        var c = cellFromEvent(e);
        hoverCell = { x: c.x, y: c.y };
        // なぞる方式： 指をおいたら 軌跡の 記録を はじめる（はなした ときに レールへ 整形）
        if (buildMode === 'rail' && railMode === 'trace' && tool === 'trace') {
          traceActive = true;
          tracePath = [{ x: c.x, y: c.y }];
          dragSeen = {};
          return;
        }
        dragSeen = {};
        dragSeen[key(c.x, c.y)] = true;
        placeAt(c.x, c.y, false);
      });
      board.addEventListener('pointermove', function (e) {
        if (!pointers[e.pointerId]) {
          // マウスで さしている マス（たてものの ゆうれい表示・✋で もっている ものの いち）
          if (buildMode && e.pointerType === 'mouse') {
            var hc = cellFromEvent(e);
            hoverCell = { x: hc.x, y: hc.y };
            if (tool === 'move' && movingB) moveGhost = { x: hc.x, y: hc.y };
          } else hoverCell = null;
          return;
        }
        pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
        if (Object.keys(pointers).length === 1) setDragPt(e, false);
        if (Object.keys(pointers).length === 2 && lastPinch > 0) {
          var ps = Object.values(pointers);
          var d = Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y);
          setZoom(cam.zoom * d / lastPinch);
          lastPinch = d;
          return;
        }
        if (trainPick) {
          var tcm = cellFromEvent(e);
          trainPick.sx = tcm.sx; trainPick.sy = tcm.sy;
          if (!trainPick.lifted && Math.hypot(e.clientX - trainPick.x0, e.clientY - trainPick.y0) > 10) {
            var ptr2 = trains[trainPick.i];
            trainPick.lifted = true;
            trainPick.saved = ptr2.st; trainPick.trail = ptr2.trail;
            ptr2.st = null;
            if (followIdx === trainPick.i) stopFollow();
            sfx('tap');
          }
          return;
        }
        if (panning && panStart) {
          var ts = TILE * cam.zoom;
          if (Math.hypot(e.clientX - panStart.x, e.clientY - panStart.y) > 8) panStart.moved = true;
          if (panStart.keepFollow && Math.hypot(e.clientX - panStart.x, e.clientY - panStart.y) > 14) { panStart.keepFollow = false; stopFollow(); panStart.cx = cam.x; panStart.cy = cam.y; panStart.x = e.clientX; panStart.y = e.clientY; }
          camGlide = null;
          cam.x = clamp(panStart.cx - (e.clientX - panStart.x) / ts, -2, COLS - 2);
          cam.y = clamp(panStart.cy - (e.clientY - panStart.y) / ts, -2, ROWS - 2);
          return;
        }
        if (traceActive) {
          var tc = cellFromEvent(e);
          traceAppend(tc.x, tc.y);
          return;
        }
        if (Object.keys(pointers).length === 1 && buildMode && followIdx < 0) {
          var c = cellFromEvent(e), k = key(c.x, c.y);
          hoverCell = { x: c.x, y: c.y };
          if (dragSeen[k]) return;
          dragSeen[k] = true;
          placeAt(c.x, c.y, true);
        }
      });
      function endPointer(e) {
        delete pointers[e.pointerId];
        if (!Object.keys(pointers).length) {
          dragPt = null; edgeVec.x = 0; edgeVec.y = 0;
          // でんしゃ： もちあげていたら おく。タップだけなら その でんしゃを カメラで おいかける
          if (trainPick) {
            if (trainPick.lifted) dropTrain();
            else { var ti = trainPick.i; trainPick = null; if (swPlan) endSwPlan(false); guideIdx = ti; setTimeout(function () { openTrainRing(ti); }, 0); /* 音は sound-module の 警笛（sndWhistle）に まかせる */ }
          }
          // ドックで えらんだ でんしゃの おき場所まち： せんろ以外を タップしたら おしえる
          if (trainPlaceIdx >= 0 && panStart && !panStart.moved) toast('🛤️ せんろを タップしてね');
          // しゃこを タップ： なかで やすんでいる でんしゃを となりの せんろへ だす
          else if (performance.now() - inspectOpenedAt < 600) { /* しらべる カードを ひらいた タップ */ }
          else if (!buildMode && panStart && !panStart.moved && panStart.cell && garageTap(panStart.cell.x, panStart.cell.y)) { /* だした */ }
          // しょうぼうしょ・けいさつしょ・びょういんを タップ： はたらく くるまが しゅつどう
          else if (!buildMode && panStart && !panStart.moved && panStart.cell && serviceTap(panStart.cell.x, panStart.cell.y)) { /* しゅつどう */ }
          // つうじょうモード： わかれみちを かるく タップすると、すすむ ほうこう（やじるし）が きりかわる
          else if (!buildMode && panStart && !panStart.moved && panStart.cell) {
            var swk = nearestSwitch(panStart.wx, panStart.wy);
            if (swk) {
              var swc = rails[swk], swp = swk.split(','), ftr = guideIdx >= 0 && trains[guideIdx] && trains[guideIdx].st ? trains[guideIdx] : null;
              if (ftr) {
                // おいかけ中： その でんしゃだけの むきを かえる
                var cur = trainSwitchOf(ftr, swk, swc);
                ftr.sw = ftr.sw || {}; ftr.sw[swk] = cur ? 0 : 1;
                showAdvice(+swp[0], +swp[1], '🚃 この でんしゃだけ かわるよ', 'info', 1800);
              } else switchTapFeedback(+swp[0], +swp[1], cycleSwitch(swc));
              sndToggle();
              notifySound('switch', { train: !!ftr });
              showSwitchFx(+swp[0], +swp[1], ftr ? guideIdx : -1);
              saveSoon();
            }
          }
          panning = false; panStart = null; lastPinch = 0;
          // なぞる方式： 指を はなしたら 軌跡を レールに 整形する
          if (traceActive) {
            traceActive = false;
            var tp = tracePath; tracePath = null;
            handleTraceEnd(tp);
          }
          if (e.pointerType !== 'mouse') hoverCell = null;
          // もどす用： なにか かわっていたら まえの 状態を つむ（✋で もちあげ中は おいた ときに まとめて。えらぶ まち中は えらんだ ときに）
          if (buildMode && gestureBefore && !movingB && !movingW && !pendingTrace) {
            if (mapState() !== gestureBefore) pushMapUndo(gestureBefore);
            gestureBefore = null;
          }
          if (rightEraseTool !== null) { tool = rightEraseTool; rightEraseTool = null; }
        }
      }
      var rightEraseTool = null; // 右ボタンで けしている あいだ、もとの どうぐを おぼえておく
      board.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      board.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && !pointers[e.pointerId]) hoverCell = null; });
      board.addEventListener('pointerup', endPointer);
      board.addEventListener('pointercancel', endPointer);
      board.addEventListener('wheel', function (e) {
        e.preventDefault();
        setZoom(cam.zoom * (e.deltaY < 0 ? 1.12 : 0.89));
      }, { passive: false });
      function minZoom() { return COLS > 64 ? 0.16 : 0.26; }
      function setZoom(z) { cam.zoom = clamp(z, minZoom(), 2.2); }
      document.getElementById('zoomIn').addEventListener('click', function () { setZoom(cam.zoom * 1.25); sfx('zoom_in'); });
      document.getElementById('zoomOut').addEventListener('click', function () { setZoom(cam.zoom / 1.25); sfx('zoom_out'); });

      /* ---------- 透明な 十字キー（タップで すこし・長押しで れんぞく移動） ---------- */
      var dpadDir = null;
      function nudgeCam(dx, dy) {
        if (followIdx >= 0) stopFollow();
        cam.x = clamp(cam.x + dx, -2, COLS - 2);
        cam.y = clamp(cam.y + dy, -2, ROWS - 2);
      }
      document.querySelectorAll('.dpad-btn').forEach(function (b) {
        var dx = +b.getAttribute('data-dx'), dy = +b.getAttribute('data-dy');
        function release() {
          if (dpadDir && dpadDir.x === dx && dpadDir.y === dy) dpadDir = null;
          b.classList.remove('held');
        }
        b.addEventListener('pointerdown', function (e) {
          e.preventDefault();
          try { b.setPointerCapture(e.pointerId); } catch (err) {}
          nudgeCam(dx * 2, dy * 2);
          dpadDir = { x: dx, y: dy };
          b.classList.add('held');
          sfx('tap');
        });
        b.addEventListener('pointerup', release);
        b.addEventListener('pointercancel', release);
        b.addEventListener('lostpointercapture', release);
      });

      /* 十字キーの まんなか（✥）を もって ドラッグすると、十字キーを すきな ばしょへ うごかせる。
         ばしょは マップの わくに たいする わりあいで 'densha-ui-v1' に ほぞん */
      var UI_KEY = 'densha-ui-v1';
      function loadUiPrefs() { try { return JSON.parse(localStorage.getItem(UI_KEY)) || {}; } catch (e) { return {}; } }
      function applyDpadPos() {
        var dp = document.getElementById('dpad'), pr = loadUiPrefs().dpad;
        if (!dp || !pr || !dp.offsetParent) return;
        var par = dp.offsetParent, W = par.clientWidth, H = par.clientHeight;
        var x = clamp(pr.x * W, 0, Math.max(0, W - dp.offsetWidth)), y = clamp(pr.y * H, 0, Math.max(0, H - dp.offsetHeight));
        dp.style.left = x + 'px'; dp.style.top = y + 'px'; dp.style.right = 'auto'; dp.style.bottom = 'auto';
      }
      (function () {
        var dp = document.getElementById('dpad'), hd = dp && dp.querySelector('.dpad-center'), drag = null;
        if (!hd) return;
        hd.addEventListener('pointerdown', function (e) {
          e.preventDefault(); e.stopPropagation();
          try { hd.setPointerCapture(e.pointerId); } catch (err) {}
          var r = dp.getBoundingClientRect();
          drag = { id: e.pointerId, ox: e.clientX - r.left, oy: e.clientY - r.top };
          hd.classList.add('held'); sfx('tap');
        });
        hd.addEventListener('pointermove', function (e) {
          if (!drag || e.pointerId !== drag.id) return;
          var par = dp.offsetParent, pr = par.getBoundingClientRect();
          var x = clamp(e.clientX - pr.left - drag.ox, 0, par.clientWidth - dp.offsetWidth), y = clamp(e.clientY - pr.top - drag.oy, 0, par.clientHeight - dp.offsetHeight);
          dp.style.left = x + 'px'; dp.style.top = y + 'px'; dp.style.right = 'auto'; dp.style.bottom = 'auto';
        });
        function end(e) {
          if (!drag || (e && e.pointerId !== drag.id)) return;
          drag = null; hd.classList.remove('held');
          var par = dp.offsetParent; if (!par) return;
          var o = loadUiPrefs(); o.dpad = { x: dp.offsetLeft / par.clientWidth, y: dp.offsetTop / par.clientHeight };
          try { localStorage.setItem(UI_KEY, JSON.stringify(o)); } catch (err) {}
        }
        hd.addEventListener('pointerup', end); hd.addEventListener('pointercancel', end);
        window.addEventListener('resize', function () { setTimeout(applyDpadPos, 50); });
        setTimeout(applyDpadPos, 0);
      })();

      /* ---------- キーボード（PC むけ ショートカット） ----------
         カメラ： WASD／やじるし（Shift で はやく）  ズーム： Q・E／＋・−
         ふつう： 1 せんろ 2 たてもの 3 なかま 4 きろく、B つくる、Space はしる／とめる、F でんしゃを おいかける（じゅんばん）、H きてき、M おと
         つくる： 1〜9 どうぐ、[ ] たてものの ページ、Ctrl+Z もどす、Ctrl+Y／Ctrl+Shift+Z やりなおす、Enter／B OK
         Esc： ひらいている まどを とじる／もっている ものを はなす／おいかけるのを やめる
         ボタンを ゆびで おすのと おなじ うごきに するため、できるだけ その ボタンを click() する */
      var keyPan = {}, keyShift = false;
      var KEY_PAN = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
      var lastBuildMode = 'rail';
      function keyPanVec() {
        var x = 0, y = 0;
        for (var c in keyPan) { if (keyPan[c] && KEY_PAN[c]) { x += KEY_PAN[c][0]; y += KEY_PAN[c][1]; } }
        return { x: clamp(x, -1, 1), y: clamp(y, -1, 1) };
      }
      function isTypingTarget(el) {
        if (!el) return false;
        var tg = el.tagName;
        return tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT' || el.isContentEditable;
      }
      function openModalBg() {
        var list = document.querySelectorAll('.modal-bg');
        for (var i = list.length - 1; i >= 0; i--) if (!list[i].hidden) return list[i];
        return null;
      }
      function clickIfShown(id) {
        var el = document.getElementById(id);
        if (el && el.offsetParent !== null && !el.disabled) { el.click(); return true; }
        return false;
      }
      // ボタンに キーの しるしを つける（.kh。CSS で PC だけ みせる）
      function setKeyHint(el, txt) {
        if (!el) return;
        var b = null;
        for (var i = 0; i < el.children.length; i++) if (el.children[i].classList.contains('kh')) b = el.children[i];
        if (!txt) { if (b) b.remove(); return; }
        if (!b) { b = document.createElement('span'); b.className = 'kh'; b.setAttribute('aria-hidden', 'true'); el.appendChild(b); }
        if (b.textContent !== txt) b.textContent = txt;
      }
      function syncKeyHints() {
        var byId = { runBtn: 'Space', soundBtn: 'M', zoomIn: 'E', zoomOut: 'Q', recordBtn: 'V',
          undoBtn: 'Ctrl+Z', redoBtn: 'Ctrl+Y', pagerPrev: '[', pagerNext: ']', tcKeep: '1', tcTidy: '2', tcCancel: '3', followOff: 'Esc' };
        for (var id in byId) setKeyHint(document.getElementById(id), byId[id]);
        var pk = { rail: 'Z', build: 'X', crew: 'C' };
        document.querySelectorAll('.tbtn.speed').forEach(function (b) { setKeyHint(b, String(+b.getAttribute('data-speed') + 1)); });
        document.querySelectorAll('.parent-btn[data-mode]').forEach(function (b) { setKeyHint(b, pk[b.getAttribute('data-mode')]); });
        document.querySelectorAll('.doneBuild').forEach(function (b) { setKeyHint(b, 'Enter'); });
        document.querySelectorAll('.dpad-btn').forEach(function (b) {
          var dx = +b.getAttribute('data-dx'), dy = +b.getAttribute('data-dy');
          setKeyHint(b, dy < 0 ? 'W' : dy > 0 ? 'S' : dx < 0 ? 'A' : 'D');
        });
        // どうぐ： いま みえている じゅんに 1〜9（ほかの パネルの しるしは けす）
        var vis = visibleTools();
        document.querySelectorAll('.build-panel .tbtn.tool').forEach(function (b) {
          var i = vis.indexOf(b);
          setKeyHint(b, i >= 0 && i < 9 ? String(i + 1) : '');
        });
      }
      // ページや しかたを かえても ✋・けす・OK の いちが かわらないように、どうぐの かずを パネルごとの さいだいに そろえる
      function padToolSlots(panelId, maxSlots) {
        var panel = document.getElementById(panelId);
        panel.querySelectorAll('.tool-ph').forEach(function (x) { x.remove(); });
        var tools = Array.prototype.filter.call(panel.querySelectorAll('.tbtn.tool'), function (b) { return b.style.display !== 'none'; });
        var firstFixed = null;
        for (var i = 0; i < tools.length; i++) {
          if (tools[i].classList.contains('tool-fixed') || tools[i].getAttribute('data-tool') === 'e') { firstFixed = tools[i]; break; }
        }
        for (var n = tools.length; n < maxSlots; n++) {
          var ph = document.createElement('span');
          ph.className = 'tool-ph'; ph.setAttribute('aria-hidden', 'true');
          panel.insertBefore(ph, firstFixed);
        }
      }
      // いまの パネルの わく（みえている どうぐ と あきわく）を ならびじゅんに。キーの 1〜9 は この わくの ばしょで きまるので、
      // ページを かえても ✋・けす は いつも おなじ キー
      function visibleTools() {
        if (!buildMode) return [];
        var panel = document.getElementById(MODE_DEFS[buildMode].panel);
        return Array.prototype.filter.call(panel.querySelectorAll('.tbtn.tool, .tool-ph'), function (b) { return b.classList.contains('tool-ph') || b.offsetParent !== null; });
      }
      var KEY_MODES = { KeyZ: 'rail', KeyX: 'build', KeyC: 'crew' };
      function followNextTrain() {
        // いま おいかけている つぎの でんしゃへ。さいごまで いったら おいかけるのを やめる
        for (var i = followIdx + 1; i < trains.length; i++) {
          var tr = trains[i];
          if (tr && tr.st && !tr.stored && !tr.parked) { startFollow(i); return; }
        }
        stopFollow();
      }
      document.addEventListener('keydown', function (e) {
        keyShift = e.shiftKey;
        if (isTypingTarget(e.target) || isTypingTarget(document.activeElement)) return;
        var code = e.code, k = e.key, ctrl = e.ctrlKey || e.metaKey;
        var handled = true;
        var modal = openModalBg();
        if (modal) {
          // まどが ひらいている ときは Esc で とじる だけ（そとがわを おしたのと おなじ）
          if (code === 'Escape') modal.click(); else handled = false;
        } else if (document.getElementById('mapView').hidden) {
          handled = false;
        } else if (ctrl && !e.altKey) {
          if (buildMode && code === 'KeyZ' && !e.shiftKey) doUndo();
          else if (buildMode && (code === 'KeyY' || (code === 'KeyZ' && e.shiftKey))) doRedo();
          else handled = false;
        } else if (e.altKey) {
          handled = false;
        } else if (KEY_PAN[code]) {
          keyPan[code] = true;
          if (followIdx >= 0) stopFollow();
        } else if (code === 'KeyQ' || k === '-' || code === 'NumpadSubtract') {
          setZoom(cam.zoom / 1.12);
        } else if (code === 'KeyE' || k === '+' || k === '=' || code === 'NumpadAdd' || k === ';') {
          setZoom(cam.zoom * 1.12);
        } else if (photoMode && code === 'Escape') {
          exitPhoto();
        } else if (photoMode && !e.repeat && (code === 'Enter' || code === 'Space')) {
          photoShoot();
        } else if (!e.repeat && code === 'KeyP') {
          if (photoMode) exitPhoto(); else enterPhoto();
        } else if (e.repeat) {
          // ここから したは おしっぱなしで くりかえさない
        } else if (pendingTrace) {
          // なぞった せんが ぐちゃぐちゃの ときの えらびなおし
          if (k === '1') resolveTrace('keep');
          else if (k === '2' || code === 'Enter') resolveTrace('tidy');
          else if (k === '3' || code === 'Escape') resolveTrace('cancel');
          else handled = false;
        } else if (code === 'Escape') {
          if (inspectObj) closeInspect();
          else if (trainMenuIdx >= 0) closeTrainMenu();
          else if (trainRingIdx >= 0) closeTrainRing();
          else if (swPlan) endSwPlan(false);
          else if (hintState && !hintState.waiting) closeHint();
          else if (movingB || movingW) cancelMove();
          else if (buildMode && linkFrom) linkFrom = null;
          else if (trainPlaceIdx >= 0) { trainPlaceIdx = -1; renderTrainDock(); }
          else if (followIdx >= 0) stopFollow();
          else if (guideIdx >= 0) guideIdx = -1;
          else handled = false;
        } else if (buildMode) {
          var n = /^Digit[1-9]$/.test(code) ? +code.slice(5) : /^Numpad[1-9]$/.test(code) ? +code.slice(6) : 0;
          if (n) {
            var tl = visibleTools()[n - 1];
            if (tl && !tl.classList.contains('tool-ph')) tl.click(); else handled = false;
          } else if (KEY_MODES[code]) { if (KEY_MODES[code] !== buildMode) { exitBuild(); enterBuild(KEY_MODES[code]); } }
          else if (code === 'KeyV') { exitBuild(); clickIfShown('recordBtn'); }
          else if (code === 'BracketLeft' && buildMode === 'build') setBuildPage(buildPage - 1);
          else if (code === 'BracketRight' && buildMode === 'build') setBuildPage(buildPage + 1);
          else if (code === 'Enter' || code === 'KeyB') exitBuild();
          else handled = false;
        } else {
          var spd = { Digit1: 0, Digit2: 1, Digit3: 2, Numpad1: 0, Numpad2: 1, Numpad3: 2 };
          if (KEY_MODES[code]) enterBuild(KEY_MODES[code]);
          else if (spd[code] !== undefined) { var sb2 = document.querySelector('.tbtn.speed[data-speed="' + spd[code] + '"]'); if (sb2 && sb2.offsetParent !== null) sb2.click(); }
          else if (code === 'KeyV') clickIfShown('recordBtn');
          else if (code === 'KeyB') enterBuild(lastBuildMode);
          else if (code === 'Space') clickIfShown('runBtn');
          else if (code === 'KeyF') followNextTrain();
          else if (code === 'KeyM') clickIfShown('soundBtn');
          else handled = false;
        }
        if (handled) {
          e.preventDefault();
          // マウスで おした ボタンに フォーカスが のこっていると Space／Enter で もう一度 おされるので はずす
          if (document.activeElement && document.activeElement.tagName === 'BUTTON') document.activeElement.blur();
        }
      });
      setTimeout(syncKeyHints, 0);
      document.addEventListener('keyup', function (e) { keyShift = e.shiftKey; if (KEY_PAN[e.code]) keyPan[e.code] = false; });
      window.addEventListener('blur', function () { keyPan = {}; keyShift = false; });

