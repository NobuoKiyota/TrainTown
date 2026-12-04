      'use strict';
      // わかれみちの しらべ・デモ・ねだん・ひとこと アドバイス（もとは index.html の 1つの スクリプト。じゅんばんに よむ）
      /* ---------- 🔀 わかれみちの しらべ（おとな・かいはつ よう。ゲームの じょうたいは かえない） ----------
         ぜんぶの わかれみちと、ぜんぶの でんしゃが「どこから はいると どこへ でるか」を まとめる。
         でんしゃの コピーを ゲームと おなじ きまりで はしらせて（いきどまり・🔁えきの おりかえしも こみ）、
         くりかえしに なるまで たどる。window.densha.switchReport() で よぶ */
      var DIR_NAME = ['→', '↓', '←', '↑'];
      function switchLegInfo(x, y, d) {
        var nx = x + DX[d], ny = y + DY[d], c = rails[key(nx, ny)];
        if (!c) return 'none';
        return connections(c).indexOf(opp(d)) >= 0 ? 'ok' : 'loose';
      }
      // 1つの でんしゃを、ゲームと おなじ うごかしかた（updateTrain）で コピーを はしらせて たどる。
      // おかね・おと・ふきだしは とめて、ほんものの でんしゃや マップには さわらない
      function simulateTrainRoute(tr, cells) {
        var out = { stops: [], passes: [], reversals: [], cycle: false, log: [], cycleFrom: 0 };
        if (!tr || !tr.st) return out;
        var cp = {
          tid: tr.tid, sw: tr.sw, cars: tr.cars, cool: 0, lastStationKey: tr.lastStationKey, cellsSinceStop: tr.cellsSinceStop,
          lastStop: tr.lastStop, st: JSON.parse(JSON.stringify(tr.st)), trail: (tr.trail || []).map(function (p) { return { x: p.x, y: p.y }; })
        };
        var log = out.log, me = cp;
        var swKeep = {}; for (var sk0 in rails) if (rails[sk0].t === 'p') swKeep[sk0] = rails[sk0].sw;
        var keep = { money: money, running: running, notifySound: notifySound, addFloat: addFloat, bump: bump, sndCoin: sndCoin, sndChug: sndChug, tone: tone, exitForTrain: exitForTrain, turnAroundAtStation: turnAroundAtStation, doStationStop: doStationStop };
        try {
          notifySound = addFloat = bump = sndCoin = sndChug = tone = function () {};
          running = true;
          exitForTrain = function (cell, en, t, k) {
            var r = keep.exitForTrain(cell, en, t, k);
            if (t === me) {
              if (r === null) { var p = k.split(','); log.push({ t: 'dead', x: +p[0], y: +p[1] }); out.reversals.push({ x: me.st.x, y: me.st.y, why: 'dead', n: log.length }); }
              else if (cell.t === 'p') { var e = { t: 'sw', k: k, en: en, ex: r, facing: en === switchStem(cell), own: !!(t.sw && t.sw[k] !== undefined) }; log.push(e); out.passes.push(e); }
            }
            return r;
          };
          doStationStop = function (t) {
            var r = keep.doStationStop(t);
            if (t === me) { var s = { t: 'stop', k: t.lastStationKey, x: t.st.x, y: t.st.y }; log.push(s); out.stops.push(s); }
            return r;
          };
          turnAroundAtStation = function (t) {
            if (t === me) out.reversals.push({ x: t.st.x, y: t.st.y, why: 'turn', n: log.length });
            return keep.turnAroundAtStation(t);
          };
          // 1かいで 0.2マス すすむ きざみで、cells マスぶん（あらい きざみだと おりかえしの しっぽの いちが ずれて みちが かわる）
          var spd = SPEEDS[speedIdx] || 1.8, dt = 0.2 / spd, maxN = Math.ceil((cells || 1200) / 0.2) + 400;
          for (var n = 0; n < maxN; n++) { updateTrain(cp, dt); recordTrail(cp); }
        } finally {
          money = keep.money; running = keep.running; notifySound = keep.notifySound; addFloat = keep.addFloat; bump = keep.bump;
          sndCoin = keep.sndCoin; sndChug = keep.sndChug; tone = keep.tone; exitForTrain = keep.exitForTrain;
          turnAroundAtStation = keep.turnAroundAtStation; doStationStop = keep.doStationStop;
          for (var sk1 in swKeep) if (rails[sk1]) rails[sk1].sw = swKeep[sk1];
        }
        // くりかえし： おわりの ほうで おなじ ならびが 3かい つづく いちばん みじかい ながさ
        var sig = log.map(function (e) { return e.t + (e.k || '') + '>' + (e.ex !== undefined ? e.ex : '') + (e.x !== undefined && e.t === 'dead' ? e.x + ',' + e.y : ''); });
        var L = sig.length;
        for (var p = 1; p * 3 <= L; p++) {
          var ok = true;
          for (var i = 0; i < p * 2 && ok; i++) if (sig[L - 1 - i] !== sig[L - 1 - i - p]) ok = false;
          if (ok) { out.cycle = true; out.cycleFrom = L - p; break; }
        }
        if (!out.cycle) out.cycleFrom = Math.floor(L / 2);
        return out;
      }
      function switchReport() {
        var sws = Object.keys(rails).filter(function (k) { return rails[k].t === 'p'; }).sort(function (a, b) {
          var pa = a.split(','), pb = b.split(','); return (+pa[1] - +pb[1]) || (+pa[0] - +pb[0]);
        });
        var idOf = {};
        var switches = sws.map(function (k, i) {
          var c = rails[k], p = k.split(','), x = +p[0], y = +p[1];
          idOf[k] = 'S' + (i + 1);
          return {
            id: 'S' + (i + 1), k: k, x: x, y: y, all: c.fix ? (c.sw ? 'まがる' : 'まっすぐ') : 'こうご（つぎ ' + (c.sw ? 'まがる' : 'まっすぐ') + '）',
            stem: DIR_NAME[switchStem(c)], straight: DIR_NAME[switchStraight(c)], branch: DIR_NAME[switchBranch(c)],
            legs: { stem: switchLegInfo(x, y, switchStem(c)), straight: switchLegInfo(x, y, switchStraight(c)), branch: switchLegInfo(x, y, switchBranch(c)) }
          };
        });
        var stationKeys = Object.keys(buildings).filter(function (k) { return isStationKind(buildings[k].kind) && !isUC(buildings[k]); });
        var stationName = function (k) { var b = buildings[k]; return b && b.name ? b.name : 'えき(' + k + ')'; };
        var warnings = [], matrix = {}, trainsOut = [], usedSw = {}, usedSt = {}, usedLeg = {};
        trains.forEach(function (tr, ti) {
          var label = (tr.name || ('でんしゃ' + (ti + 1))) + (tr.stored ? '（しまってある）' : '');
          var row = {};
          sws.forEach(function (k) {
            var c = rails[k], v = trainSwitchOf(tr, k, c);
            var own = !!(tr.sw && tr.sw[k] !== undefined);
            row[idOf[k]] = { set: own || c.fix ? (v ? 'まがる' : 'まっすぐ') : 'こうご', own: own, passes: [] };
          });
          var sim = tr.stored || !tr.st ? null : simulateTrainRoute(tr);
          if (sim) {
            var cyc = sim.log.slice(sim.cycleFrom || 0);
            cyc.forEach(function (e) {
              if (e.t === 'sw') {
                usedSw[e.k] = 1; usedLeg[e.k + ':' + e.en] = 1; usedLeg[e.k + ':' + e.ex] = 1;
                var r = row[idOf[e.k]], tag = (e.facing ? 'えらぶ ' : 'ごうりゅう ') + DIR_NAME[opp(e.en)] + '⇒' + DIR_NAME[e.ex];
                if (r.passes.indexOf(tag) < 0) r.passes.push(tag);
              } else if (e.t === 'stop') usedSt[e.k] = 1;
            });
            var cStops = cyc.filter(function (e) { return e.t === 'stop'; }).map(function (e) { return stationName(e.k); });
            var cRev = sim.reversals.filter(function (r) { return r.n >= (sim.cycleFrom || 0); });
            trainsOut.push({ train: label, loopLength: cyc.filter(function (e) { return e.t === 'sw'; }).length + '分岐', stops: cStops, reversals: cRev.map(function (r) { return (r.why === 'dead' ? 'いきどまり' : '🔁えき') + '(' + r.x + ',' + r.y + ')'; }), cycle: sim.cycle });
            if (!cStops.length) warnings.push({ kind: 'えきに とまらない', train: label, detail: 'くりかえしの なかに えきが ない（おかねが はいらない）' });
            // さきよみの ガイド（trainAheadSwitches）は いきどまりの さきを みない → おりかえした あとの えらべる わかれみちは 🔀ぶんき で きめられない
            var ahead = {}; trainAheadSwitches(tr).forEach(function (a) { ahead[a.k] = 1; });
            var afterRev = {};
            cyc.forEach(function (e) { if (e.t === 'sw' && e.facing && !ahead[e.k]) afterRev[e.k] = 1; });
            var miss = Object.keys(afterRev).map(function (k) { return idOf[k]; });
            if (miss.length) warnings.push({ kind: '🔀ぶんきで みえない', train: label, detail: miss.join(' ') + '（おりかえした あとに とおる えらべる わかれみち）' });
          } else trainsOut.push({ train: label, stops: [], reversals: [], cycle: false, loopLength: '-' });
          // この でんしゃだけの むきに したのに、くりかえしの なかで ねもとから はいらない（えらぶ ばめんが こない）＝ きかない せってい
          if (sim && tr.sw) {
            var facingIn = {};
            sim.log.slice(sim.cycleFrom || 0).forEach(function (e) { if (e.t === 'sw' && e.facing) facingIn[e.k] = 1; });
            Object.keys(tr.sw).forEach(function (k) { if (rails[k] && rails[k].t === 'p' && !facingIn[k]) warnings.push({ kind: 'きかない せってい', train: label, detail: idOf[k] + '（' + k + '）は くりかえしの なかで えらぶ がわから はいらない' }); });
          }
          // もう わかれみちで ない マスに のこった この でんしゃだけの むき
          if (tr.sw) Object.keys(tr.sw).forEach(function (k) { if (!rails[k] || rails[k].t !== 'p') warnings.push({ kind: 'のこりもの', train: label, detail: k + ' は もう わかれみちで ない（tr.sw に のこっている）' }); });
          matrix[label] = row;
        });
        switches.forEach(function (s) {
          if (s.legs.straight !== 'ok' || s.legs.branch !== 'ok' || s.legs.stem !== 'ok') warnings.push({ kind: 'つながっていない あし', sw: s.id, detail: s.k + ' ねもと:' + s.legs.stem + ' まっすぐ:' + s.legs.straight + ' まがる:' + s.legs.branch });
          var sc = rails[s.k];
          if (!usedSw[s.k]) warnings.push({ kind: 'だれも とおらない', sw: s.id, detail: s.k });
          else [['まっすぐ', switchStraight(sc)], ['まがる', switchBranch(sc)]].forEach(function (lg) {
            if (!usedLeg[s.k + ':' + lg[1]]) warnings.push({ kind: 'とおらない みち', sw: s.id, detail: s.k + ' の ' + lg[0] + '（' + DIR_NAME[lg[1]] + '）へは だれも いかない' });
          });
        });
        stationKeys.forEach(function (k) { if (!usedSt[k]) warnings.push({ kind: 'だれも とまらない えき', detail: stationName(k) }); });
        return { switches: switches, matrix: matrix, trains: trainsOut, warnings: warnings };
      }
      // コンソールで みやすく
      function printSwitchReport() {
        var r = switchReport();
        console.log('🔀 わかれみち ' + r.switches.length + 'こ');
        console.table(r.switches.map(function (s) { return { id: s.id, いち: s.k, みんな: s.all, ねもと: s.stem, まっすぐ: s.straight, まがる: s.branch }; }));
        var tbl = {};
        Object.keys(r.matrix).forEach(function (tn) {
          var row = {};
          Object.keys(r.matrix[tn]).forEach(function (sid) { var m = r.matrix[tn][sid]; row[sid] = (m.own ? '★' : '') + m.set + (m.passes.length ? ' [' + m.passes.join(' / ') + ']' : ' [とおらない]'); });
          tbl[tn] = row;
        });
        console.table(tbl);
        console.table(r.trains);
        console.table(r.warnings);
        return r;
      }
      // ほかの スクリプト（おとの がわ）から よめる じょうほう
      /* ---------- 🎬 デモ： ぜんぶの たてものを マップに ならべて みせる（おとな・かくにん よう） ----------
         コンソールで densha.demo()、または index.html?demo=1。ほぞんは しない（ページを ひらきなおすと もとの まちに もどる） */
      function demoTown() {
        demoMode = true;
        if (buildMode) exitBuild();
        document.querySelectorAll('.modal-bg').forEach(function (m) { m.hidden = true; });
        genMap(64, 'plain');
        rails = {}; roads = {}; buildings = {}; decor = {}; flora = {}; workers = []; mines = []; mineMap = {}; dozerJobs = []; buses = [];
        var kinds = albumKinds().filter(function (k) { return k[0] !== 'station' && k[0] !== 'station_big'; }), items = [], DD = (window.DENSHA_DESIGNS && window.DENSHA_DESIGNS.buildings) || {};
        kinds.forEach(function (k) {
          var bs = baseSize(k[0]), n = (DD[k[0]] || []).filter(function (d) { return d.on !== false && d.w === bs.w && d.h === bs.h && d.shapes && d.shapes.length; }).length || 1;
          for (var i = 0; i < Math.min(n, 4); i++) items.push({ kind: k[0], w: bs.w, h: bs.h, v: (i + 0.5) / n });
        });
        var x = 6, y = 8, rowH = 0, placed = 0;
        items.forEach(function (it) {
          if (x + it.w > 56) { for (var rx = 5; rx < 57; rx++) roads[key(rx, y + rowH)] = 1; x = 6; y += rowH + 3; rowH = 0; }
          for (var yy = 0; yy < it.h; yy++) for (var xx = 0; xx < it.w; xx++) { var ck = key(x + xx, y + yy); if (terrAt(x + xx, y + yy) !== '.') terrain[y + yy][x + xx] = '.'; }
          buildings[key(x, y)] = { kind: it.kind, w: it.w, h: it.h, v: it.v };
          rowH = Math.max(rowH, it.h); x += it.w + 1; placed++;
        });
        for (var rx2 = 5; rx2 < 57; rx2++) roads[key(rx2, y + rowH)] = 1;
        for (var cy = 5; cy <= y + rowH; cy++) for (var cx = 5; cx < 57; cx++) { var tk = key(cx, cy); if (terrain[cy][cx] !== '.') terrain[cy][cx] = '.'; }
        rebuildBldMap();
        money = 99999; wood = stone = iron = 999; gameSec = 240; snowCover = 0; autoGrow = false; running = true;
        try { syncRunBtn(); } catch (e) {}
        cam.x = 4; cam.y = 5; setZoom(0.75);
        toast('🎬 デモ： ' + placed + 'こ ならべたよ（ほぞんしないよ）');
        return placed;
      }
      window.densha = {
        demo: demoTown,
        cameraCenter: function () { var ts = TILE * cam.zoom; return { x: cam.x + viewW / ts / 2, y: cam.y + viewH / ts / 2, zoom: cam.zoom, mapVisible: !document.getElementById('mapView').hidden }; },
        activeCrossings: function () { return crossings.filter(function (c) { return c.on; }).map(function (c) { var i = soundPos(c.x, c.y); i.id = c.k; return i; }); },
        // おとな・かいはつ よう： わかれみちと でんしゃの はしりかたの まとめ（コンソールに ひょうも だす）
        switchReport: printSwitchReport,
        // おとな・かいはつ よう： はたらく くるまを いま すぐ だす。densha.spawnWork('plow')（plow／roller／crane／tow／truck／truck_big。みちが ある ときだけ）
        spawnWork: function (kind) { workCars = []; var ok = startWorkCar(performance.now(), kind); if (!ok) console.log('だせません（みちが ない、まとが ない、など）。🏗️まちを ONにして しばらく はしらせて みちを のばして ください'); return ok; }
      };
      var GRASS = ['#8ed081', '#8bce7e', '#90d283', '#8dcf80'];
      /* ---------- これから つかう ねだん（予定）を みせる ----------
         なぞっている せんろ・マウスで さしている たてもの／せんろの ピース／なかま の ねだんを、
         ゆび（マウス）の そばの ふだ と 上の しげんバーの「−いくつ」で みせる。たりない ものは 赤 */
      var RES_KEYS = [['m', '💰'], ['w', '🪵'], ['s', '🪨'], ['i', '🔩']];
      function resHave(r) { return r === 'm' ? money : r === 'w' ? wood : r === 's' ? stone : iron; }
      function scaleCost(c, n) { var o = {}; RES_KEYS.forEach(function (rk) { if (c[rk[0]]) o[rk[0]] = c[rk[0]] * n; }); return o; }
      /* ---------- その場の ひとこと アドバイス ----------
         おけない・きをつけて の ときに、その マスの うえに みじかい ことば（えもじ＋ひらがな）を だす。
         しからない。「〜しよう」「〜だよ」で どうすれば よいかを つたえる。level: 'ng'（おけない）/'warn'（おけるけど ちゅうい）/'info' */
      var advice = null;
      // きめた／こうごに もどした ことを みじかく（えで わかる ように）
      function switchTapFeedback(x, y, fixed) { showAdvice(x, y, fixed ? '📌 きめたよ' : '🔀 こうごに いくよ', 'info', 1400); }
      function showAdvice(x, y, text, level, ms) {
        if (!text) return;
        advice = { x: x, y: y, text: text, level: level || 'ng', until: performance.now() + (ms || 2600) };
      }
      // その マスが ふさがっている わけ（forRail: せんろを おく とき）
      function cellBlockAdvice(x, y, forRail) {
        if (x < 0 || x >= COLS || y < 0 || y >= ROWS) return '🗺️ マップの なかに おこう';
        var k = key(x, y), t = terrAt(x, y);
        if (landmarkMap[k]) return '🗼 ここは めいしょだよ';
        if (mineMap[k]) return '🕳️ こうざんの そとに おこう';
        if (bldMap[k]) return forRail ? '🏠 たてものは ✋で うごかせるよ' : '🏠 たてものの ない ところに おこう';
        if (decor[k]) return '🚜 ブルドーザーで かたづけよう';
        if (workers.some(function (w) { return w.x === x && w.y === y; })) return '⛏️ なかまは ✋で うごかせるよ';
        if (!forRail && rails[k]) return '🛤️ せんろの ない ところに おこう';
        if (t === 'F') return '🌲 はやしの そとに おこう';
        if (!forRail && t === 'W') return '💧 みずの ない ところに おこう';
        if (!forRail && t === 'M') return '⛰️ やまの ない ところに おこう';
        return null;
      }
      // たてものを おく ときの ひとこと（おけない／おけるけど ちゅうい）。もんだい なしなら null
      function placeAdvice(kind, x, y, ignoreKey) {
        var fp = chooseFootprint(kind, x, y, ignoreKey || null);
        if (kind === 'garage' && !movingB && garageCount() >= GARAGE_MAX) return { text: '🚃 しゃこは ' + GARAGE_MAX + 'つまでだよ', level: 'ng', fp: fp };
        if (!fp) return { text: cellBlockAdvice(x, y, false) || '📏 もうすこし ひろい ところに おこう', level: 'ng' };
        if ((isStationKind(kind) || kind === 'garage') && railAlignScore(fp.x, fp.y, fp.w, fp.h) <= 0)
          return { text: isStationKind(kind) ? '🛤️ せんろの よこに おくと とまるよ' : '🛤️ せんろの よこに おこう', level: 'warn', fp: fp };
        if (isStationKind(kind) && stationsNear(fp.x, fp.y, fp.w, fp.h, ignoreKey || null).length)
          return { text: '⚠️ ほかの えきと ちかいよ', level: 'warn', fp: fp };
        return null;
      }
      var ADVICE_COL = { ng: '#e63946', warn: '#ff8a3d', info: '#4361ee' };
      function drawAdvicePill(g, cx, by, text, level, alpha) {
        var fs = 15, h = fs + 14;
        g.save();
        g.globalAlpha = alpha;
        g.font = '800 ' + fs + 'px "Mochiy Pop One", sans-serif';
        g.textAlign = 'center'; g.textBaseline = 'middle';
        var w = g.measureText(text).width + 22;
        var x = clamp(cx - w / 2, 4, viewW - w - 4), y = clamp(by - h, 4, viewH - h - 4);
        g.fillStyle = 'rgba(255,255,255,0.96)';
        roundRectPath(g, x, y, w, h, h / 2); g.fill();
        g.lineWidth = 2.5; g.strokeStyle = ADVICE_COL[level] || ADVICE_COL.ng; g.stroke();
        g.fillStyle = '#23405a';
        g.fillText(text, x + w / 2, y + h / 2 + 1);
        g.restore();
        return y;
      }
      function drawAdvice(g, ts, now) {
        if (!advice) return;
        var left = advice.until - now;
        if (left <= 0) { advice = null; return; }
        drawAdvicePill(g, (advice.x - cam.x + 0.5) * ts, (advice.y - cam.y) * ts - 8, advice.text, advice.level, Math.min(1, left / 400));
      }
      function plannedCost(ts) {
        if (!buildMode || pendingTrace || followIdx >= 0) return null;
        // なぞっている せんろ： あたらしく おける マスの かず ぶん
        if (traceActive && tracePath && tracePath.length) {
          var seen = {}, n = 0, tsum = {};
          tracePath.forEach(function (c) {
            var k = key(c.x, c.y);
            if (seen[k]) return; seen[k] = true;
            if (!rails[k] && !traceCellBlocked(c.x, c.y)) { n++; tsum = addCost(tsum, railCostAt(c.x, c.y)); }
          });
          var last = tracePath[tracePath.length - 1];
          return { cost: tsum, n: n, sx: (last.x - cam.x + 0.5) * ts, sy: (last.y - cam.y) * ts };
        }
        if (!hoverCell || Object.keys(pointers).length) return null;
        var hx = hoverCell.x, hy = hoverCell.y, hk = key(hx, hy);
        var ax = (hx - cam.x + 0.5) * ts, ay = (hy - cam.y) * ts;
        if ((buildMode === 'build' || buildMode === 'rail') && tool.indexOf('b:') === 0) {
          var kind = tool.slice(2), fp = chooseFootprint(kind, hx, hy, null);
          if (!COSTS[kind]) return null;
          if (fp) { ax = (fp.x + fp.w / 2 - cam.x) * ts; ay = (fp.y - cam.y) * ts; }
          var adv = placeAdvice(kind, hx, hy, null);
          return { cost: adv && adv.level === 'ng' ? null : COSTS[kind], sx: ax, sy: ay, advice: adv };
        }
        if (buildMode === 'build' && tool === 'move' && movingB) {
          var madv = placeAdvice(movingB, hx, hy, null);
          return madv ? { cost: null, sx: ax, sy: ay, advice: madv } : null;
        }
        if (buildMode === 'rail' && (tool === 's' || tool === 'c' || tool === 'p')) {
          if (rails[hk]) return null;
          if (traceCellBlocked(hx, hy)) { var radv = cellBlockAdvice(hx, hy, true); return radv ? { cost: null, sx: ax, sy: ay, advice: { text: radv, level: 'ng' } } : null; }
          var rsoft = bldMap[hk] ? { text: '🚚 たてものは ちかくへ ひっこすよ', level: 'info' } : hasWorker(hx, hy) ? { text: '🚚 なかまは ちかくへ ひっこすよ', level: 'info' } : terrAt(hx, hy) === 'F' ? { text: '🌲 はやしの なかの せんろだよ', level: 'info' } : null;
          return { cost: railCostAt(hx, hy), sx: ax, sy: ay, advice: rsoft };
        }
        if (buildMode === 'crew' && (tool === 'w:cutter' || tool === 'w:shovel' || tool === 'w:drill' || tool === 'w:bulldozer')) {
          return { cost: COSTS[tool.slice(2)], sx: ax, sy: ay };
        }
        return null;
      }
      function drawPlannedCost(g, ts) {
        var pc = plannedCost(ts);
        setHudNeed(pc ? pc.cost : null);
        if (!pc) return;
        // ひとこと アドバイスは ねだんの ふだの うえに
        if (pc.advice && !advice) { // その場の ひとことが でている あいだは かさねない
          var abot = pc.cost ? pc.sy - 30 - 10 - 4 : pc.sy - 8;
          drawAdvicePill(g, pc.sx, abot, pc.advice.text, pc.advice.level, 1);
        }
        if (!pc.cost) return;
        var items = [];
        if (pc.n !== undefined) items.push({ t: '🛤️×' + pc.n, short: false });
        RES_KEYS.forEach(function (rk) {
          var v = pc.cost[rk[0]];
          if (v) items.push({ t: rk[1] + v, short: resHave(rk[0]) < v });
        });
        if (!items.length) return;
        var fs = 16, padX = 9, gap = 8;
        g.save();
        g.font = '800 ' + fs + 'px "Mochiy Pop One", sans-serif';
        g.textAlign = 'left'; g.textBaseline = 'middle';
        var w = padX * 2 - gap;
        items.forEach(function (it) { it.w = g.measureText(it.t).width; w += it.w + gap; });
        var h = fs + 14;
        var x = clamp(pc.sx - w / 2, 4, viewW - w - 4), y = clamp(pc.sy - h - 10, 4, viewH - h - 4);
        var anyShort = items.some(function (it) { return it.short; });
        g.fillStyle = 'rgba(255,255,255,0.94)';
        roundRectPath(g, x, y, w, h, h / 2); g.fill();
        g.lineWidth = 2.5; g.strokeStyle = anyShort ? '#e63946' : '#2fbf71'; g.stroke();
        var cx = x + padX;
        items.forEach(function (it) {
          g.fillStyle = it.short ? '#e63946' : '#23405a';
          g.fillText(it.t, cx, y + h / 2 + 1);
          cx += it.w + gap;
        });
        g.restore();
      }
      // 上の しげんバー： つかう りょうを「−いくつ」で そえる（たりなければ 赤）
      var hudNeedSig = '';
      function setHudNeed(cost) {
        var sig = cost ? RES_KEYS.map(function (rk) { var v = cost[rk[0]] || 0; return v + (v && resHave(rk[0]) < v ? '!' : ''); }).join(',') : '';
        if (sig === hudNeedSig) return;
        hudNeedSig = sig;
        [['m', 'resMoney'], ['w', 'resWood'], ['s', 'resStone'], ['i', 'resIron']].forEach(function (rp) {
          var pill = document.getElementById(rp[1]);
          var el = pill.querySelector('.need');
          var v = cost ? cost[rp[0]] || 0 : 0;
          if (!v) { if (el) el.remove(); pill.classList.remove('need-short'); return; }
          if (!el) { el = document.createElement('span'); el.className = 'need'; pill.appendChild(el); }
          var sh = resHave(rp[0]) < v;
          el.textContent = '−' + v;
          el.classList.toggle('short', sh);
          pill.classList.toggle('need-short', sh);
        });
      }
      function drawBoard(now) {
        var g = bctx, ts = TILE * cam.zoom;
        // マップの そと： グレーの しましまで「ここには なにも おけない」と すぐ わかるように
        g.fillStyle = '#8f979e';
        g.fillRect(0, 0, viewW, viewH);
        var mx0 = -cam.x * ts, my0 = -cam.y * ts, mW = COLS * ts, mH = ROWS * ts;
        if (mx0 > 0 || my0 > 0 || mx0 + mW < viewW || my0 + mH < viewH) {
          g.save();
          g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = Math.max(2, ts * 0.1);
          var step = ts * 0.5, off = ((mx0 + my0) % step + step) % step;
          g.beginPath();
          for (var dd = -viewH - step; dd < viewW + step; dd += step) { g.moveTo(dd + off, 0); g.lineTo(dd + off + viewH, viewH); }
          g.stroke();
          g.restore();
        }
        var x0 = Math.max(0, Math.floor(cam.x)), y0 = Math.max(0, Math.floor(cam.y));
        var x1 = Math.min(COLS - 1, Math.ceil(cam.x + viewW / ts)), y1 = Math.min(ROWS - 1, Math.ceil(cam.y + viewH / ts));
        var x, y;
        LOD = ts < 22;
        if (LOD) {
          if (terrCacheRef !== terrain || !terrCache || terrCacheSnow !== snowLevel()) buildTerrainCache();
          g.drawImage(terrCache, mx0, my0, COLS * ts, ROWS * ts);
        } else {
        for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) {
          var sx = (x - cam.x) * ts, sy = (y - cam.y) * ts, t = terrain[y][x], hv = hash2(x, y);
          if (t === 'W') {
            g.fillStyle = snowMix(GRASS[Math.floor(hv * 4)]);
            g.fillRect(sx, sy, ts + 1, ts + 1);
          } else if (t === 'F' && rails[key(x, y)]) {
            // はやしの なかの せんろ： みちは あけて、せんろの ない すみに 小さな 木
            g.fillStyle = snowMix('#5a9f4f');
            g.fillRect(sx, sy, ts + 1, ts + 1);
            var fcs = connections(rails[key(x, y)]), fgr = growth[y][x], fsc = ts * (0.34 + fgr * 0.16);
            [[0.16, 0.2, 3, 2], [0.84, 0.2, 3, 0], [0.16, 0.86, 1, 2], [0.84, 0.86, 1, 0]].forEach(function (cn, ci) {
              if (fcs.indexOf(cn[2]) >= 0 && fcs.indexOf(cn[3]) >= 0) return; // カーブの うちがわは あける
              drawTree(g, sx + ts * cn[0], sy + ts * cn[1], fsc * (0.85 + hash2(x + ci, y) * 0.3), hash2(x, y + ci) > 0.5 ? 'pine' : 'tree');
            });
          } else if (t === 'F') {
            g.fillStyle = snowMix('#62b357');
            g.fillRect(sx, sy, ts + 1, ts + 1);
            var gr = growth[y][x], sc = ts * (0.5 + gr * 0.45);
            drawTree(g, sx + ts * 0.7, sy + ts * 0.3, sc * 0.85, hv > 0.5 ? 'pine' : 'tree');
            drawTree(g, sx + ts * 0.3, sy + ts * 0.38, sc, 'tree');
            drawTree(g, sx + ts * 0.58, sy + ts * 0.66, sc * 0.9, hv > 0.3 ? 'tree' : 'pine');
            if (gr >= 0.99) {
              g.fillStyle = 'rgba(255,255,150,0.95)';
              g.beginPath(); g.arc(sx + ts * 0.82, sy + ts * 0.14, ts * 0.05, 0, 7); g.fill();
            }
          } else if (t === 'M') {
            g.fillStyle = snowMix(GRASS[Math.floor(hv * 4)]);
            g.fillRect(sx, sy, ts + 1, ts + 1);
          } else {
            g.fillStyle = snowMix(GRASS[Math.floor(hv * 4)]);
            g.fillRect(sx, sy, ts + 1, ts + 1);
            var ck = key(x, y);
            if (!rails[ck] && !bldMap[ck] && !decor[ck]) {
              if (hv > 0.8) {
                var fx = sx + ts * (0.25 + hash2(x + 9, y) * 0.5), fy = sy + ts * (0.3 + hash2(x, y + 7) * 0.4);
                g.strokeStyle = '#5da84e'; g.lineWidth = Math.max(1.5, ts * 0.035); g.lineCap = 'round';
                for (var b = -1; b <= 1; b++) {
                  g.beginPath(); g.moveTo(fx + b * ts * 0.05, fy + ts * 0.07); g.lineTo(fx + b * ts * 0.09, fy - ts * 0.09); g.stroke();
                }
              } else if (hv > 0.74) {
                var fx2 = sx + ts * (0.2 + hash2(x + 3, y) * 0.6), fy2 = sy + ts * (0.2 + hash2(x, y + 5) * 0.6);
                g.fillStyle = hv > 0.77 ? '#ffffff' : '#ffe066';
                for (var pt = 0; pt < 5; pt++) { var pa = pt * 1.2566; g.beginPath(); g.arc(fx2 + Math.cos(pa) * ts * 0.045, fy2 + Math.sin(pa) * ts * 0.045, ts * 0.035, 0, 7); g.fill(); }
                g.fillStyle = '#f4842b'; g.beginPath(); g.arc(fx2, fy2, ts * 0.03, 0, 7); g.fill();
              }
            }
          }
        }
        // みず： マスを まるい ふとい 線で つないで えがく（川も みずうみも なめらかに つながる）
        var wcells = [];
        for (y = Math.max(0, y0 - 1); y <= Math.min(ROWS - 1, y1 + 1); y++) for (x = Math.max(0, x0 - 1); x <= Math.min(COLS - 1, x1 + 1); x++) if (terrain[y][x] === 'W') wcells.push(x, y);
        if (wcells.length) {
          var strokeWater = function (width, color) {
            g.strokeStyle = color; g.lineWidth = width; g.lineCap = 'round'; g.lineJoin = 'round';
            g.beginPath();
            for (var wi = 0; wi < wcells.length; wi += 2) {
              var wx0 = wcells[wi], wy0 = wcells[wi + 1], wcx = (wx0 + 0.5 - cam.x) * ts, wcy = (wy0 + 0.5 - cam.y) * ts;
              g.moveTo(wcx, wcy); g.lineTo(wcx + 0.01, wcy);
              for (var wd = 0; wd < 4; wd++) {
                var ndx = [1, 0, 1, -1][wd], ndy = [0, 1, 1, 1][wd];
                if (terrAt(wx0 + ndx, wy0 + ndy) !== 'W' || wx0 + ndx < 0 || wx0 + ndx >= COLS || wy0 + ndy >= ROWS) continue;
                g.moveTo(wcx, wcy); g.lineTo(wcx + ndx * ts, wcy + ndy * ts);
              }
            }
            g.stroke();
          };
          strokeWater(ts * 1.24, '#e8d9a8');
          strokeWater(ts * 1.06, '#8fd6f0');
          strokeWater(ts * 0.88, '#5cbde6');
          g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = Math.max(1.5, ts * 0.035); g.lineCap = 'round';
          for (var wj = 0; wj < wcells.length; wj += 2) {
            var qx = wcells[wj], qy = wcells[wj + 1], qh = hash2(qx, qy);
            var rsx = (qx - cam.x) * ts, rsy = (qy - cam.y) * ts;
            var wy = rsy + ts * (0.35 + 0.15 * Math.sin(now / 700 + qx + qy)), wx = rsx + ts * (0.2 + qh * 0.3);
            g.beginPath(); g.moveTo(wx, wy); g.quadraticCurveTo(wx + ts * 0.12, wy - ts * 0.07, wx + ts * 0.24, wy); g.stroke();
          }
        }
        }
        // マップの ふち        // マップの ふち
        g.strokeStyle = 'rgba(40, 50, 60, 0.6)'; g.lineWidth = Math.max(3, ts * 0.08);
        g.strokeRect(mx0, my0, mW, mH);
        // マス目（つくるモードの ときだけ うすく）
        if (buildMode) {
          g.strokeStyle = 'rgba(255,255,255,0.28)'; g.lineWidth = 1;
          g.beginPath();
          for (x = x0; x <= x1 + 1; x++) { g.moveTo((x - cam.x) * ts, Math.max(0, my0)); g.lineTo((x - cam.x) * ts, Math.min(viewH, my0 + mH)); }
          for (y = y0; y <= y1 + 1; y++) { g.moveTo(Math.max(0, mx0), (y - cam.y) * ts); g.lineTo(Math.min(viewW, mx0 + mW), (y - cam.y) * ts); }
          g.stroke();
        }
        ensureCrossings();
        drawRoads(g, ts, x0, y0, x1, y1);
        drawCrossingRoads(g, ts, x0, y0, x1, y1);
        drawFlora(g, ts, x0, y0, x1, y1);
        // レール（たてものより 先： 高い たてものが うしろの せんろに すこし かさなって 立体的に みえる）
        for (var k3 in rails) {
          var p3 = k3.split(','), rx = +p3[0], ry = +p3[1];
          if (rx < x0 || rx > x1 || ry < y0 || ry > y1) continue;
          drawRailCell(g, (rx - cam.x) * ts, (ry - cam.y) * ts, ts, rails[k3], terrain[ry][rx] === 'W');
        }
        // 下に ある ものほど 手前： かざり・たてもの・めいしょ・こうざん・なかまを 下はしの 行で ならべて えがく
        if (mtTerrainRef !== terrain) rebuildMountains();
        var items = [], labels = [];
        for (var k in decor) {
          var p = k.split(','), dx = +p[0], dy = +p[1];
          if (dx < x0 - 1 || dx > x1 + 1 || dy < y0 || dy > y1 + 1) continue;
          items.push([dy + 1, dx, 0, k, dx, dy]);
        }
        for (var k2 in buildings) {
          var p2 = k2.split(','), bx = +p2[0], by = +p2[1], bs = bSize(buildings[k2]);
          if (bx + bs.w - 1 < x0 - 1 || bx > x1 + 1 || by + bs.h - 1 < y0 || by > y1 + 2) continue;
          items.push([by + bs.h, bx, 1, k2, bx, by]);
        }
        landmarks.forEach(function (lm, li) {
          if (lm.x + lm.w - 1 < x0 || lm.x > x1 || lm.y + lm.h - 1 < y0 || lm.y > y1 + 2) return;
          items.push([lm.y + lm.h, lm.x, 2, li, lm.x, lm.y]);
        });
        mines.forEach(function (mn, mi) {
          if (mn.x < x0 || mn.x > x1 || mn.y < y0 || mn.y > y1 + 1) return;
          items.push([mn.y + 1, mn.x, 3, mi, mn.x, mn.y]);
        });
        workers.forEach(function (w, wi) {
          if (w.x < x0 || w.x > x1 || w.y < y0 || w.y > y1 + 1) return;
          items.push([w.y + 1.5, w.x, 4, wi, w.x, w.y]);
        });
        dozerJobs.forEach(function (j, ji) {
          if (j.x < x0 || j.x > x1 || j.y < y0 || j.y > y1 + 1) return;
          items.push([j.y + 1.5, j.x, 5, ji, j.x, j.y]);
        });
        mtTiles.forEach(function (mt, mi2) {
          if (mt.x + mt.n - 1 < x0 - 1 || mt.x > x1 + 1 || mt.y + mt.n - 1 < y0 || mt.y > y1 + 2) return;
          items.push([mt.y + mt.n, mt.x, 6, mi2, mt.x, mt.y]);
        });
        items.sort(function (a, b2) { return a[0] - b2[0] || a[1] - b2[1]; });
        items.forEach(function (it) {
          var isx = (it[4] - cam.x) * ts, isy = (it[5] - cam.y) * ts;
          if (it[2] === 0) {
            var dk = decor[it[3]].kind;
            if (dk === 'rock') drawRock(g, isx + ts / 2, isy + ts * 0.55, ts, false);
            else if (dk === 'rock_big') drawRock(g, isx + ts / 2, isy + ts * 0.55, ts, true);
            else if (dk === 'scrap') drawScrap(g, isx + ts / 2, isy + ts * 0.55, ts);
            else { var dg = decor[it[3]].g, dsc = typeof dg === 'number' ? 0.45 + 0.55 * clamp((gameSec - dg) / 150, 0, 1) : 1; drawTree(g, isx + ts / 2, isy + ts * (0.45 + (1 - dsc) * 0.3), ts * 0.95 * dsc, dk); }
          } else if (it[2] === 1) {
            var bb = buildings[it[3]], bsz = bSize(bb);
            var bseed = typeof bb.v === 'number' ? bb.v : hash2(it[4] + 17, it[5] + 31);
            curBldKey = it[3];
            var topY = isUC(bb) ? drawConstruction(g, isx, isy, ts, bb, bsz.w, bsz.h, bseed) : drawBuilding(g, isx, isy, ts, bb.kind, bsz.w, bsz.h, bseed);
            curBldKey = null;
            if (bb.name && isNameable(bb.kind) && !isUC(bb)) labels.push({ cx: isx + bsz.w * ts / 2, top: topY, name: bb.name });
            var tcols = isStationKind(bb.kind) && !isUC(bb) ? turnTrainsOf(bb) : null;
            if (tcols && tcols.length) {
              // 🔁 おりかえし えきの しるし（みどりの まる）＋ おりかえす でんしゃの いろの まる
              var tbx = isx + bsz.w * ts - ts * 0.18, tby = isy + ts * 0.12, tbr = Math.max(7, ts * 0.2);
              g.fillStyle = '#2fbf71'; g.beginPath(); g.arc(tbx, tby, tbr, 0, 7); g.fill();
              g.strokeStyle = '#ffffff'; g.lineWidth = Math.max(1.5, tbr * 0.22); g.stroke();
              if (!LOD) {
                g.font = Math.round(tbr * 1.25) + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🔁', tbx, tby + 1);
                var dr = Math.max(3, tbr * 0.42);
                for (var tci = 0; tci < tcols.length; tci++) {
                  var dx = tbx - tbr - dr * 1.3 - tci * dr * 2.3;
                  g.fillStyle = tcols[tci].color; g.beginPath(); g.arc(dx, tby, dr, 0, 7); g.fill();
                  g.strokeStyle = '#ffffff'; g.lineWidth = Math.max(1, dr * 0.35); g.stroke();
                }
              }
            }
          } else if (it[2] === 2) drawLandmark(g, isx, isy, ts, landmarks[it[3]]);
          else if (it[2] === 3) drawMine(g, isx, isy, ts);
          else if (it[2] === 4) {
            var wkr = workers[it[3]];
            drawWorker(g, isx, isy, ts, wkr, now);
            if (!workerYieldAt(wkr.kind, wkr.x, wkr.y)) {
              // しげんが ない： ふきだしで「なにが たりないか」を みせる（林 または 岩・山）
              var bub = 0.85 + 0.15 * Math.sin(now / 400), bx3 = isx + ts * 0.78, by3 = isy - ts * 0.08, br = ts * 0.24 * bub;
              g.save();
              g.fillStyle = 'rgba(255,255,255,0.95)'; g.strokeStyle = 'rgba(214,61,92,0.85)'; g.lineWidth = Math.max(1.5, ts * 0.03);
              roundRectPath(g, bx3 - br * 1.3, by3 - br, br * 2.6, br * 1.9, br * 0.6); g.fill(); g.stroke();
              g.beginPath(); g.moveTo(bx3 - br * 0.5, by3 + br * 0.88); g.lineTo(bx3 - br * 0.9, by3 + br * 1.5); g.lineTo(bx3 - br * 0.05, by3 + br * 0.88); g.closePath(); g.fill();
              g.font = Math.round(br * 1.05) + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
              g.fillText(wkr.kind === 'cutter' ? '🌲' : '⛰️', bx3 - br * 0.5, by3 - br * 0.05);
              g.fillStyle = '#d63d5c'; g.font = '900 ' + Math.round(br * 1.1) + 'px sans-serif';
              g.fillText('?', bx3 + br * 0.65, by3 - br * 0.02);
              g.restore();
            }
          }
          else if (it[2] === 6) drawMountainTile(g, isx, isy, ts, mtTiles[it[3]], now);
          else drawWorker(g, isx, isy, ts, { kind: 'bulldozer', ph: dozerJobs[it[3]].ph }, now);
        });
        // なぞる方式： おけなかった マスの ✕（しばらく のこして わかるように）と、なぞり中の 軌跡プレビュー
        if (traceSkips.length) {
          var nowMs = performance.now();
          traceSkips = traceSkips.filter(function (s) { return s.until > nowMs; });
          traceSkips.forEach(function (s) {
            if (s.x < x0 || s.x > x1 || s.y < y0 || s.y > y1) return;
            var ssx = (s.x - cam.x) * ts, ssy = (s.y - cam.y) * ts;
            g.fillStyle = 'rgba(239,93,122,0.30)';
            g.fillRect(ssx, ssy, ts, ts);
            g.strokeStyle = 'rgba(214,61,92,0.9)'; g.lineWidth = Math.max(3, ts * 0.07); g.lineCap = 'round';
            g.beginPath();
            g.moveTo(ssx + ts * 0.3, ssy + ts * 0.3); g.lineTo(ssx + ts * 0.7, ssy + ts * 0.7);
            g.moveTo(ssx + ts * 0.7, ssy + ts * 0.3); g.lineTo(ssx + ts * 0.3, ssy + ts * 0.7);
            g.stroke();
          });
        }
        if (tracePath && tracePath.length) {
          g.save();
          g.strokeStyle = 'rgba(255,138,61,0.85)'; g.lineWidth = Math.max(5, ts * 0.18); g.lineCap = 'round'; g.lineJoin = 'round';
          g.beginPath();
          tracePath.forEach(function (c, ci) {
            var qx = (c.x - cam.x + 0.5) * ts, qy = (c.y - cam.y + 0.5) * ts;
            if (ci === 0) g.moveTo(qx, qy); else g.lineTo(qx, qy);
          });
          g.stroke();
          tracePath.forEach(function (c) {
            var qx2 = (c.x - cam.x + 0.5) * ts, qy2 = (c.y - cam.y + 0.5) * ts, qk = key(c.x, c.y);
            if (rails[qk]) {
              // すでに レールが ある マスは 青い わく： ここで つながる
              g.strokeStyle = '#4361ee'; g.lineWidth = Math.max(3, ts * 0.06);
              g.beginPath(); g.arc(qx2, qy2, ts * 0.3, 0, 7); g.stroke();
            } else if (traceCellBlocked(c.x, c.y)) {
              g.strokeStyle = 'rgba(214,61,92,0.95)'; g.lineWidth = Math.max(3, ts * 0.07);
              g.beginPath();
              g.moveTo(qx2 - ts * 0.16, qy2 - ts * 0.16); g.lineTo(qx2 + ts * 0.16, qy2 + ts * 0.16);
              g.moveTo(qx2 + ts * 0.16, qy2 - ts * 0.16); g.lineTo(qx2 - ts * 0.16, qy2 + ts * 0.16);
              g.stroke();
            } else {
              g.fillStyle = '#ff8a3d';
              g.beginPath(); g.arc(qx2, qy2, ts * 0.12, 0, 7); g.fill();
            }
          });
          g.restore();
        }
        // たてものの ゆうれい表示： うごかし中（もとの ばしょの わく つき）と、マウスで おく ばしょを さしている とき
        var ghostKind = null, gcell = null;
        if (buildMode === 'build' && tool === 'move' && movingB && moveGhost) { ghostKind = movingB; gcell = moveGhost; }
        else if ((buildMode === 'build' || buildMode === 'rail') && tool.indexOf('b:') === 0 && hoverCell) { ghostKind = tool.slice(2); gcell = hoverCell; }
        if (buildMode === 'build' && tool === 'move' && movingB && moveOrigin) {
          g.strokeStyle = 'rgba(255, 138, 61, 0.95)';
          g.lineWidth = Math.max(2, ts * 0.06);
          g.strokeRect((moveOrigin.x - cam.x) * ts + 3, (moveOrigin.y - cam.y) * ts + 3, moveOrigin.w * ts - 6, moveOrigin.h * ts - 6);
        }
        // 🔗 つなぐ： えきを みどりの わくで しめし、えらんだ えきは オレンジで ぴかぴか
        if (buildMode === 'rail' && tool === 'link') {
          var lp = 0.55 + 0.35 * Math.sin(now / 200);
          for (var lk in buildings) {
            var lb = buildings[lk];
            if (!isStationKind(lb.kind) || isUC(lb)) continue;
            var lpp = lk.split(','), lsz = bSize(lb);
            g.strokeStyle = lk === linkFrom ? 'rgba(255,138,61,' + lp.toFixed(2) + ')' : 'rgba(47,191,113,0.85)';
            g.lineWidth = Math.max(3, ts * (lk === linkFrom ? 0.12 : 0.07));
            g.strokeRect((+lpp[0] - cam.x) * ts + 2, (+lpp[1] - cam.y) * ts + 2, lsz.w * ts - 4, lsz.h * ts - 4);
          }
        }
        // ✋で もっている なかま： もとの ばしょの わく と、ゆびの ところに うすく
        if (buildMode === 'crew' && movingW) {
          g.strokeStyle = 'rgba(255, 138, 61, 0.95)'; g.lineWidth = Math.max(2, ts * 0.06);
          g.strokeRect((movingW.x - cam.x) * ts + 3, (movingW.y - cam.y) * ts + 3, ts - 6, ts - 6);
          if (hoverCell) {
            g.save(); g.globalAlpha = 0.7;
            drawWorker(g, (hoverCell.x - cam.x) * ts, (hoverCell.y - cam.y) * ts, ts, { kind: movingW.kind, ph: movingW.ph }, now);
            g.restore();
          }
        }
        // えきを おく・うごかす ときは、えきの はんい（いえを かぞえる 4マス）を うすく みせる
        if (ghostKind && isStationKind(ghostKind)) {
          g.save();
          g.setLineDash([ts * 0.18, ts * 0.12]); g.lineWidth = Math.max(1.5, ts * 0.04);
          for (var sk5 in buildings) {
            var sb5 = buildings[sk5];
            if (!isStationKind(sb5.kind)) continue;
            var sp5 = sk5.split(','), ss5 = bSize(sb5), ax5 = +sp5[0] - STATION_AREA, ay5 = +sp5[1] - STATION_AREA;
            var aw5 = (ss5.w + STATION_AREA * 2) * ts, ah5 = (ss5.h + STATION_AREA * 2) * ts;
            g.fillStyle = 'rgba(76,201,240,0.08)'; g.fillRect((ax5 - cam.x) * ts, (ay5 - cam.y) * ts, aw5, ah5);
            g.strokeStyle = 'rgba(67,97,238,0.6)'; g.strokeRect((ax5 - cam.x) * ts, (ay5 - cam.y) * ts, aw5, ah5);
          }
          var gfp0 = gcell ? chooseFootprint(ghostKind, gcell.x, gcell.y, null) : null;
          if (gfp0) {
            var tooNear = stationsNear(gfp0.x, gfp0.y, gfp0.w, gfp0.h, null).length > 0;
            var gax = (gfp0.x - STATION_AREA - cam.x) * ts, gay = (gfp0.y - STATION_AREA - cam.y) * ts;
            var gaw = (gfp0.w + STATION_AREA * 2) * ts, gah = (gfp0.h + STATION_AREA * 2) * ts;
            g.fillStyle = tooNear ? 'rgba(255,138,61,0.16)' : 'rgba(47,191,113,0.12)'; g.fillRect(gax, gay, gaw, gah);
            g.strokeStyle = tooNear ? 'rgba(230,110,30,0.9)' : 'rgba(31,157,89,0.85)'; g.strokeRect(gax, gay, gaw, gah);
            if (tooNear) {
              g.setLineDash([]);
              g.font = Math.round(ts * 0.6) + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
              g.fillText('⚠️', (gfp0.x + gfp0.w / 2 - cam.x) * ts, (gfp0.y - 0.9 - cam.y) * ts);
            }
          }
          g.restore();
        }
        if (ghostKind && gcell) {
          var gfp = chooseFootprint(ghostKind, gcell.x, gcell.y, null);
          if (gfp) {
            var gsx = (gfp.x - cam.x) * ts, gsy = (gfp.y - cam.y) * ts;
            g.fillStyle = 'rgba(47, 191, 113, 0.22)'; g.fillRect(gsx, gsy, gfp.w * ts, gfp.h * ts);
            g.save(); g.globalAlpha = 0.7;
            drawBuilding(g, gsx, gsy, ts, ghostKind, gfp.w, gfp.h, movingB ? (typeof movingV === 'number' ? movingV : 0.3) : nextBuildV);
            g.restore();
            g.strokeStyle = 'rgba(31, 157, 89, 0.95)'; g.lineWidth = Math.max(2, ts * 0.05);
            g.strokeRect(gsx + 2, gsy + 2, gfp.w * ts - 4, gfp.h * ts - 4);
          } else {
            var rsx = (gcell.x - cam.x) * ts, rsy = (gcell.y - cam.y) * ts;
            g.fillStyle = 'rgba(239, 93, 122, 0.35)'; g.fillRect(rsx, rsy, ts, ts);
          }
        }
        // でんしゃを おく ところを さがしている とき： せんろを ぴかぴか させる
        var holding = trainPick && trainPick.lifted;
        if (trainPlaceIdx >= 0 || holding) {
          var pulse = 0.45 + 0.35 * Math.sin(now / 180);
          g.strokeStyle = 'rgba(255, 210, 63, ' + pulse.toFixed(2) + ')'; g.lineWidth = Math.max(3, ts * 0.09);
          for (var k5 in rails) {
            var p5 = k5.split(','), qx5 = +p5[0], qy5 = +p5[1];
            if (qx5 < x0 || qx5 > x1 || qy5 < y0 || qy5 > y1) continue;
            g.strokeRect((qx5 - cam.x) * ts + 3, (qy5 - cam.y) * ts + 3, ts - 6, ts - 6);
          }
        }
        // でんしゃ（えらんでいる でんしゃの とおりみちは でんしゃの したに）
        drawTrainSwitchGuide(g, ts, now, 'route');
        drawAllTrains(g, ts, now);
        // ゆびで もっている でんしゃ
        if (holding) {
          var htr = trains[trainPick.i];
          var hc = cellAtScreen(trainPick.sx, trainPick.sy), okCell = !!rails[key(hc.x, hc.y)];
          var hsx = (hc.x - cam.x) * ts, hsy = (hc.y - cam.y) * ts;
          g.fillStyle = okCell ? 'rgba(47, 191, 113, 0.35)' : 'rgba(239, 93, 122, 0.3)';
          g.fillRect(hsx, hsy, ts, ts);
          var ha = trainPick.ang, cd = CAR_DIST / TILE * ts, hcars = [];
          for (var hi = 0; hi < carCount(htr); hi++) hcars.push({ x: trainPick.sx - Math.cos(ha) * cd * hi, y: trainPick.sy - ts * 0.15 - Math.sin(ha) * cd * hi, ang: ha, a: 1 });
          g.save(); g.globalAlpha = 0.88;
          drawTrainCars(g, hcars, ts, htr, now, true);
          g.restore();
        }
        updateDispatches(now);
        updateBuses(now);
        drawBuses(g, ts, now);
        updateWorkCar(now);
        drawWorkCar(g, ts, now);
        drawDispatches(g, ts, now, false);
        drawCrossingGates(g, ts, now, x0, y0, x1, y1);
        drawEnvironment(g, ts, now, x0, y0, x1, y1);
        drawDispatches(g, ts, now, true);
        drawTrainSwitchGuide(g, ts, now);
        drawSwitchFx(g, ts, now);
        drawGuideTarget(g, ts, now);
        drawTutorial(g, ts, now);
        drawEdgeGlow(g);
        // えきの なまえ（つけたら 白い ふだで つねに みせる）
        labels.forEach(function (lb) {
          var nfs = Math.max(13, Math.round(ts * 0.3));
          g.font = '800 ' + nfs + 'px "Mochiy Pop One", sans-serif';
          g.textAlign = 'center'; g.textBaseline = 'middle';
          var ntw = g.measureText(lb.name).width;
          var npw = ntw + nfs * 0.9, nph = nfs * 1.55;
          var npx = lb.cx - npw / 2, npy = lb.top - ts * 0.08 - nph;
          g.fillStyle = 'rgba(255,255,255,0.95)';
          roundRectPath(g, npx, npy, npw, nph, nph * 0.32); g.fill();
          g.lineWidth = Math.max(2, ts * 0.035); g.strokeStyle = '#4361ee'; g.stroke();
          g.fillStyle = '#23405a';
          g.fillText(lb.name, lb.cx, npy + nph / 2 + 1);
        });
        // ぐちゃぐちゃ えらび中： もとの 線（オレンジ・てんせん）と きれいに した 線（みどり）を ならべて みせる
        if (pendingTrace) {
          var drawPath = function (pth, col, wd, dash) {
            g.save();
            g.strokeStyle = col; g.lineWidth = wd; g.lineCap = 'round'; g.lineJoin = 'round';
            if (dash) g.setLineDash(dash);
            g.beginPath();
            pth.forEach(function (c, ci) { var qx = (c.x - cam.x + 0.5) * ts, qy = (c.y - cam.y + 0.5) * ts; if (ci === 0) g.moveTo(qx, qy); else g.lineTo(qx, qy); });
            g.stroke(); g.restore();
          };
          drawPath(pendingTrace.orig, 'rgba(255,138,61,0.75)', Math.max(3, ts * 0.1), [ts * 0.15, ts * 0.12]);
          drawPath(pendingTrace.tidy, 'rgba(255,255,255,0.9)', Math.max(7, ts * 0.3));
          drawPath(pendingTrace.tidy, 'rgba(47,191,113,0.95)', Math.max(5, ts * 0.2));
        }
        // ふわっと 文字
        g.font = '800 ' + Math.round(ts * 0.34) + 'px "Mochiy Pop One", sans-serif';
        g.textAlign = 'center';
        floats.forEach(function (f) {
          var fx3 = f.wx / TILE * ts - cam.x * ts, fy3 = f.wy / TILE * ts - cam.y * ts - (1.6 - f.life) * ts * 0.5;
          g.globalAlpha = Math.min(1, f.life);
          g.lineWidth = Math.max(2, ts * 0.06); g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineJoin = 'round';
          g.strokeText(f.txt, fx3, fy3);
          g.fillStyle = f.color;
          g.fillText(f.txt, fx3, fy3);
          g.globalAlpha = 1;
        });
        // つくるモード： えらんだ どうぐで おけない マスを うすく ✕で しめす
        if (buildMode && (tool === 'trace' || tool === 's' || tool === 'c' || tool === 'p' || tool === 'move' || tool.indexOf('b:') === 0 || tool.indexOf('w:') === 0)) {
          g.fillStyle = 'rgba(239, 93, 122, 0.18)';
          g.strokeStyle = 'rgba(214, 61, 92, 0.6)';
          g.lineWidth = Math.max(2, ts * 0.05);
          for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) {
            var bk = key(x, y), blocked;
            if (tool === 'trace' || tool === 's' || tool === 'c' || tool === 'p') {
              if (rails[bk]) continue;
              blocked = traceCellBlocked(x, y);
            } else if (tool === 'move') {
              blocked = !isFreeGrass(x, y) && !bldMap[bk];
            } else if (tool === 'w:bulldozer') {
              // ブルドーザーは こわせる もの（木・岩・鉄くず）だけが 対象
              blocked = !decor[bk];
            } else if (tool === 'w:move' && !movingW) {
              continue;
            } else if (tool === 'w:cutter' || tool === 'w:shovel' || tool === 'w:drill' || tool === 'w:move') {
              // なかま： あいていて、しげんが とれる マスだけ OK（いろと えで しめす）
              var yk = isFreeGrass(x, y) ? workerYieldAt(tool === 'w:move' ? movingW.kind : tool.slice(2), x, y) : null;
              blocked = !yk;
              if (yk) {
                // おける マス： ゆっくり 明滅して、まわりの ふちを ひからせる（いろだけだと わかりにくい）
                var osx = (x - cam.x) * ts, osy = (y - cam.y) * ts, ykind = tool === 'w:move' ? movingW.kind : tool.slice(2);
                var pulse = 0.5 + 0.5 * Math.sin(now / 260);
                var ykRgb = yk === 'wood' ? '47,191,113' : yk === 'iron' ? '67,97,238' : '214,140,40';
                g.save();
                g.fillStyle = 'rgba(' + ykRgb + ',' + (0.22 + pulse * 0.28).toFixed(2) + ')';
                g.fillRect(osx, osy, ts, ts);
                // となりが おけない ところだけ ふちを ひく（かたまりの そとがわが ひかる）
                g.strokeStyle = 'rgba(255,255,255,' + (0.55 + pulse * 0.45).toFixed(2) + ')';
                g.shadowColor = 'rgb(' + ykRgb + ')'; g.shadowBlur = ts * (0.15 + pulse * 0.25);
                g.lineWidth = Math.max(2, ts * 0.07); g.lineCap = 'round';
                g.beginPath();
                for (var ed = 0; ed < 4; ed++) {
                  var nx2 = x + DX[ed], ny2 = y + DY[ed];
                  if (isFreeGrass(nx2, ny2) && workerYieldAt(ykind, nx2, ny2)) continue;
                  var ex0 = osx + (ed === 0 ? ts : 0), ey0 = osy + (ed === 1 ? ts : 0);
                  if (ed === 0 || ed === 2) { g.moveTo(ex0, osy + 2); g.lineTo(ex0, osy + ts - 2); }
                  else { g.moveTo(osx + 2, ey0); g.lineTo(osx + ts - 2, ey0); }
                }
                g.stroke();
                g.shadowBlur = 0;
                if (ts >= 26) {
                  g.globalAlpha = 0.6;
                  g.font = Math.round(ts * 0.36) + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
                  g.fillText(yk === 'wood' ? '🪵' : yk === 'iron' ? '🔩' : '🪨', osx + ts / 2, osy + ts / 2);
                }
                g.restore();
              }
            } else {
              blocked = !isFreeGrass(x, y);
            }
            if (!blocked) continue;
            var bsx = (x - cam.x) * ts, bsy = (y - cam.y) * ts;
            g.fillRect(bsx, bsy, ts, ts);
            g.beginPath();
            g.moveTo(bsx + ts * 0.32, bsy + ts * 0.32); g.lineTo(bsx + ts * 0.68, bsy + ts * 0.68);
            g.moveTo(bsx + ts * 0.68, bsy + ts * 0.32); g.lineTo(bsx + ts * 0.32, bsy + ts * 0.68);
            g.stroke();
          }
        }
        drawPlannedCost(g, ts);
        drawAdvice(g, ts, now);
      }

      /* ---------- なかまの おき場所ガイド： どの マスなら しげんが とれるかを すばやく しらべる ----------
         林・鉱山・岩場（岩・大きい岩・山）の かずを マップ全体の 累積和に して、まわり4マスに あるかを すぐ わかる ように */
      var yieldCache = null;
      function buildYieldCache() {
        var W1 = COLS + 1, F = new Int32Array(W1 * (ROWS + 1)), Mn = new Int32Array(W1 * (ROWS + 1)), S = new Int32Array(W1 * (ROWS + 1));
        for (var y = 0; y < ROWS; y++) for (var x = 0; x < COLS; x++) {
          var k = key(x, y), d = decor[k], tt = terrain[y][x], i = (y + 1) * W1 + (x + 1), up = y * W1 + (x + 1), lf = (y + 1) * W1 + x, ul = y * W1 + x;
          F[i] = (tt === 'F' ? 1 : 0) + F[up] + F[lf] - F[ul];
          Mn[i] = (mineMap[k] ? 1 : 0) + Mn[up] + Mn[lf] - Mn[ul];
          S[i] = ((d && (d.kind === 'rock' || d.kind === 'rock_big')) || tt === 'M' ? 1 : 0) + S[up] + S[lf] - S[ul];
        }
        yieldCache = { F: F, M: Mn, S: S, W1: W1, t: performance.now(), ref: terrain, dn: Object.keys(decor).length, mn: mines.length };
      }
      function areaSum(P, W1, x0, y0, x1, y1) {
        x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(COLS - 1, x1); y1 = Math.min(ROWS - 1, y1);
        if (x1 < x0 || y1 < y0) return 0;
        return P[(y1 + 1) * W1 + (x1 + 1)] - P[y0 * W1 + (x1 + 1)] - P[(y1 + 1) * W1 + x0] + P[y0 * W1 + x0];
      }
      // そこに おいたら なにが とれるか： 'wood' / 'iron' / 'stone' / null（きをきるひと・ほるきかいの ルールと おなじ）
      function workerYieldAt(kind, x, y) {
        if (!yieldCache || yieldCache.ref !== terrain || yieldCache.dn !== Object.keys(decor).length || yieldCache.mn !== mines.length || performance.now() - yieldCache.t > 1500) buildYieldCache();
        var c = yieldCache, r = CREW_R;
        if (kind === 'cutter') return areaSum(c.F, c.W1, x - r, y - r, x + r, y + r) > 0 ? 'wood' : null;
        if (kind === 'drill') return areaSum(c.M, c.W1, x - r, y - r, x + r, y + r) > 0 ? 'iron' : null;
        if (kind === 'shovel') return areaSum(c.S, c.W1, x - r, y - r, x + r, y + r) > 0 ? 'stone' : null;
        if (kind === 'excavator') {
          if (areaSum(c.M, c.W1, x - r, y - r, x + r, y + r) > 0) return 'iron';
          if (areaSum(c.S, c.W1, x - r, y - r, x + r, y + r) > 0) return 'stone';
        }
        return null;
      }
