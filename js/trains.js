      'use strict';
      // でんしゃ・えきの しゅうにゅう・ひとやすみ（もとは index.html の 1つの スクリプト。じゅんばんに よむ）
      /* ---------- でんしゃ ---------- */
      /* ---------- デフォルトの かお（みどりの マスコット風を 図形で えがく） ---------- */
      function drawMascotFace(g, S) {
        // 小さく 表示されても わかるように、目と口を 大きく・太く・はっきり えがく（こまかい かざりは 省く）
        function ell(cx, cy, rx, ry, col) { g.fillStyle = col; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.fill(); }
        // しょっかく（2本・赤い玉を 大きめに）
        g.strokeStyle = '#3fae4a'; g.lineWidth = S * 0.03; g.lineCap = 'round';
        g.beginPath(); g.moveTo(S * 0.40, S * 0.22); g.quadraticCurveTo(S * 0.35, S * 0.10, S * 0.29, S * 0.09); g.stroke();
        g.beginPath(); g.moveTo(S * 0.60, S * 0.22); g.quadraticCurveTo(S * 0.65, S * 0.10, S * 0.71, S * 0.09); g.stroke();
        ell(S * 0.29, S * 0.09, S * 0.055, S * 0.055, '#e63946');
        ell(S * 0.71, S * 0.09, S * 0.055, S * 0.055, '#e63946');
        // あたま（丸い顔を 大きく）
        ell(S * 0.5, S * 0.55, S * 0.38, S * 0.37, '#3fae4a');
        // かおの しろい ところ
        ell(S * 0.5, S * 0.60, S * 0.30, S * 0.28, '#ffffff');
        // とても 大きな め（たて長の たまご型＋白い ハイライト）
        ell(S * 0.385, S * 0.53, S * 0.062, S * 0.115, '#1d2b22');
        ell(S * 0.615, S * 0.53, S * 0.062, S * 0.115, '#1d2b22');
        ell(S * 0.405, S * 0.485, S * 0.02, S * 0.032, '#ffffff');
        ell(S * 0.635, S * 0.485, S * 0.02, S * 0.032, '#ffffff');
        // 大きな くち（太い にっこり）
        g.strokeStyle = '#1d2b22'; g.lineWidth = S * 0.032; g.lineCap = 'round';
        g.beginPath(); g.arc(S * 0.5, S * 0.655, S * 0.105, Math.PI * 0.12, Math.PI * 0.88); g.stroke();
      }
      function defaultFaceURL() {
        var cv = document.createElement('canvas');
        cv.width = 360; cv.height = 360;
        var c = cv.getContext('2d');
        c.fillStyle = '#fff8ec'; c.fillRect(0, 0, 360, 360);
        drawMascotFace(c, 360);
        try { return cv.toDataURL('image/png'); } catch (e) { return null; }
      }
      function makeFaceCanvas(dataURL) {
        var cv = document.createElement('canvas');
        cv.width = 360; cv.height = 360;
        var c = cv.getContext('2d');
        c.fillStyle = '#fff8ec'; c.fillRect(0, 0, 360, 360);
        if (dataURL) {
          var img = new Image();
          img.onload = function () {
            c.drawImage(img, 0, 0, 360, 360);
            // かおが よみこまれたら ドック・いちらんの 小さい でんしゃも かきなおす
            if (typeof renderTrainList === 'function') renderTrainList();
          };
          img.src = dataURL;
        }
        return cv;
      }
      // まどの かたち と 両数（あとから ふえた 項目。旧セーブに なければ いままでと 同じ）
      var WIN_SHAPES = ['rect', 'round', 'tall', 'wide', 'arch'];
      function normWinShape(s) { return WIN_SHAPES.indexOf(s) >= 0 ? s : 'rect'; }
      function normCars(n) { n = Math.round(+n); return n >= 2 && n <= 4 ? n : 2; }
      // でんしゃの いる ばしょ（マス・はいった むき・でる むき・すすみぐあい）を ほぞんする（2026-11-30〜。ない ふるい データは いままでどおり せんろの さきとうに おく）
      function trainPosData(t) {
        var st = t.stored ? null : t.st || (t.parked ? t.lastSt : null);
        if (!st) return undefined;
        return { x: st.x, y: st.y, from: st.from, to: st.to, t: Math.round((st.t || 0) * 1000) / 1000, parked: t.st ? undefined : true };
      }
      function trainFromData(t) {
        var n = newTrain(t.color, t.name, t.face, t.shape, t.parts, t.stripe, t.faceStamps, t.facePen);
        n.winShape = normWinShape(t.winShape); n.cars = normCars(t.cars);
        // しまって ある でんしゃは マップに ださない（ドックから よびだす）
        if (t.stored) { n.stored = true; n.parked = true; }
        if (t.sw && typeof t.sw === 'object') n.sw = t.sw;
        if (typeof t.tid === 'string' && t.tid) n.tid = t.tid;
        if (!t.stored && t.pos && typeof t.pos.x === 'number') n.savedSt = t.pos;
        return n;
      }
      // でんしゃの かわらない ばんごう（しまう・けすで ならびが かわっても おなじ でんしゃと わかる）
      function newTrainId() { return 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
      function newTrain(color, name, face, shape, parts, stripe, faceStamps, facePen) {
        var stamps = Array.isArray(faceStamps) ? faceStamps : null;
        var f = face;
        if (!f) {
          // あたらしい でんしゃの デフォルト顔は マスコットの スタンプ組み立て（あとから うごかしたり 大きさを かえられる）
          stamps = presetFaceStamps();
          f = bakeFaceURL(stamps) || defaultFaceURL();
        }
        return { tid: newTrainId(), color: color, name: name || '', face: f, faceCv: makeFaceCanvas(f), shape: shape || 'normal', parts: normalizeParts(parts), stripe: normalizeStripe(stripe), faceStamps: stamps, facePen: facePen || null, winShape: 'rect', cars: 2, st: null, cool: 0 };
      }
      function spawnTrain(tr, avoidIdx) {
        tr.st = null;
        tr.trail = [];
        var cells = Object.keys(rails);
        var start = avoidIdx ? (avoidIdx * 7) % Math.max(cells.length, 1) : 0;
        for (var n = 0; n < cells.length; n++) {
          var k = cells[(start + n) % cells.length];
          var p = k.split(','), x = +p[0], y = +p[1];
          var cell = rails[k], cs = connections(cell);
          for (var i = 0; i < cs.length; i++) {
            var ex = exitFor(cell, cs[i]);
            if (ex !== null) { tr.st = { x: x, y: y, from: cs[i], to: ex, t: 0, wait: 0, dist: 0 }; return; }
          }
        }
      }
      // でんしゃの いる せんろが けされたら、その でんしゃは「おやすみ（parked）」に なって マップから きえる。
      // ドックの ✋ を タップ → せんろを タップで すきな ところに おきなおせる（マップ上で ドラッグしても おきなおせる）。
      // もどす（アンドゥ）で せんろが もどったら、もとの ばしょへ じどうで もどる
      function ensureTrains() {
        var changed = false;
        trains.forEach(function (tr, i) {
          // ほぞんした ばしょに もどす（せんろが かわって いたら いままでどおり）
          if (tr.savedSt) {
            var sv = tr.savedSt, sc = rails[key(sv.x, sv.y)]; tr.savedSt = null;
            var okSv = sc && connections(sc).indexOf(sv.from) >= 0 && connections(sc).indexOf(sv.to) >= 0;
            if (okSv) {
              var st0 = { x: sv.x, y: sv.y, from: sv.from, to: sv.to, t: clamp(+sv.t || 0, 0, 0.99), wait: 0, dist: 0 };
              if (sv.parked) { tr.parked = true; tr.lastSt = st0; tr.st = null; }
              else { tr.st = st0; tr.trail = []; tr.parked = false; }
              changed = true;
            }
          }
          if (tr.parked) {
            var ls = tr.lastSt;
            if (ls && rails[key(ls.x, ls.y)] && exitFor(rails[key(ls.x, ls.y)], ls.from) === ls.to) {
              tr.st = ls; tr.trail = []; tr.parked = false; tr.lastSt = null; changed = true;
            }
            return;
          }
          if (tr.st && !rails[key(tr.st.x, tr.st.y)]) {
            tr.lastSt = { x: tr.st.x, y: tr.st.y, from: tr.st.from, to: tr.st.to, t: tr.st.t, wait: 0, dist: 0 };
            tr.st = null; tr.trail = []; tr.parked = true; changed = true;
            if (followIdx === i) stopFollow();
            return;
          }
          if (!tr.st) { spawnTrain(tr, i); if (tr.st) changed = true; }
        });
        if (changed && typeof renderTrainDock === 'function') renderTrainDock();
      }
      // せんろの マスに でんしゃを おく。prefAng（すすみたい むき）に ちかい ほうへ はしりだす
      function placeTrainAt(tr, x, y, prefAng) {
        var cell = rails[key(x, y)];
        if (!cell) return false;
        var cs = connections(cell), best = null, bd = -9;
        cs.forEach(function (en) {
          var ex = exitFor(cell, en);
          if (ex === null) return;
          var d = Math.cos(prefAng || 0) * DX[ex] + Math.sin(prefAng || 0) * DY[ex];
          if (d > bd) { bd = d; best = { en: en, ex: ex }; }
        });
        if (!best) return false;
        tr.st = { x: x, y: y, from: best.en, to: best.ex, t: 0.5, wait: 0.5, dist: 0 };
        tr.trail = []; tr.parked = false; tr.stored = false; tr.lastSt = null; tr.cellsSinceStop = 6;
        return true;
      }
      function trainPosOf(tr) {
        var st = tr.st, ts = TILE;
        function ep(side) { return [(st.x + 0.5 + DX[side] * 0.5) * ts, (st.y + 0.5 + DY[side] * 0.5) * ts]; }
        var p0 = ep(st.from), p2 = ep(st.to), p1 = [(st.x + 0.5) * ts, (st.y + 0.5) * ts];
        var t = st.t, mt = 1 - t;
        return {
          x: mt * mt * p0[0] + 2 * mt * t * p1[0] + t * t * p2[0],
          y: mt * mt * p0[1] + 2 * mt * t * p1[1] + t * t * p2[1],
          ang: Math.atan2(2 * mt * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]), 2 * mt * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]))
        };
      }
      /* ---------- 2両編成： あたまが 通った 軌跡（トレイル）を きろくして、2両目を 後ろに つなげる ---------- */
      var CAR_DIST = TILE * 1.92;  // 1両目と 2両目の 中心の きょり（車両 1.8マス＋連結 0.12マス）
      function recordTrail(tr) {
        if (!tr.st) { tr.trail = []; return; }
        if (!tr.trail) tr.trail = [];
        var pos = trainPosOf(tr);
        var last = tr.trail[tr.trail.length - 1];
        if (!last || Math.hypot(pos.x - last.x, pos.y - last.y) > 2) tr.trail.push({ x: pos.x, y: pos.y });
        // 2両目に 必要な ながさ＋よびだけ のこして、古い きろくを すてる
        var need = CAR_DIST * (carCount(tr) - 1) + TILE * 0.6, acc = 0;
        for (var i = tr.trail.length - 1; i > 0; i--) {
          acc += Math.hypot(tr.trail[i].x - tr.trail[i - 1].x, tr.trail[i].y - tr.trail[i - 1].y);
          if (acc > need) { tr.trail.splice(0, i - 1); break; }
        }
      }
      // あたまから dist（ワールド座標）だけ 軌跡を さかのぼった 点と、その 地点での 進行方向を かえす
      function trailBack(tr, dist) {
        var pos = trainPosOf(tr);
        var pts = tr.trail || [];
        var cx = pos.x, cy = pos.y;
        var fx = Math.cos(pos.ang), fy = Math.sin(pos.ang);
        var remain = dist;
        for (var i = pts.length - 1; i >= 0; i--) {
          var dx = cx - pts[i].x, dy = cy - pts[i].y;
          var seg = Math.hypot(dx, dy);
          if (seg < 0.001) continue;
          if (remain <= seg) {
            var k = remain / seg;
            return { x: cx - dx * k, y: cy - dy * k, ang: Math.atan2(dy, dx) };
          }
          remain -= seg;
          fx = dx / seg; fy = dy / seg;
          cx = pts[i].x; cy = pts[i].y;
        }
        // きろくが まだ みじかい ときは、最後の 方向へ まっすぐ のばす
        return { x: cx - fx * remain, y: cy - fy * remain, ang: Math.atan2(fy, fx) };
      }
      /* ---------- えき： とまって しゅうにゅう ---------- */
      // レールマスに となりあう えきを さがす。まわりの いえの かずで しゅうにゅうが かわる
      // レールの マスに となりあう えきの キー（なければ null）
      // なまえを つけられる たてもの（ダブルタップで なまえ）
      function isNameable(kd) { return isStationKind(kd) || kd === 'school'; }
      function stationKeyNear(x, y) {
        for (var d = 0; d < 4; d++) {
          var sk = bldMap[key(x + DX[d], y + DY[d])];
          if (sk && buildings[sk] && isStationKind(buildings[sk].kind)) return sk;
        }
        return null;
      }
      function stationAdjacent(x, y, sk) {
        for (var d = 0; d < 4; d++) if (bldMap[key(x + DX[d], y + DY[d])] === sk) return true;
        return false;
      }
      // えきが ちかすぎるか（あいだが STATION_NEAR マス いない）。おけなく する のでは なく、きづかせる だけ
      // 2026-11-30 えきの はんいを 4→6マスに ひろげた（えきを たくさん おかなくても まちが ひろく つながる。ちかすぎの めやすも 5→9）
      var STATION_NEAR = 12, STATION_AREA = 8;
      function stationsNear(ax, ay, w, h, ignoreKey) {
        var out = [];
        for (var k in buildings) {
          if (k === ignoreKey) continue;
          var b = buildings[k];
          if (!isStationKind(b.kind)) continue;
          var p = k.split(','), s = bSize(b);
          if (rectDist(ax, ay, w, h, +p[0], +p[1], s.w, s.h) <= STATION_NEAR) out.push(k);
        }
        return out;
      }
      function warnStationNear(ax, ay, w, h, selfKey) {
        var near = stationsNear(ax, ay, w, h, selfKey);
        if (!near.length) return;
        addFloat(ax + (w - 1) / 2, ay + (h - 1) / 2 - 0.6, '⚠️', '#e8a100');
        near.forEach(function (k) { var p = k.split(','), s = bSize(buildings[k]); addFloat(+p[0] + (s.w - 1) / 2, +p[1] + (s.h - 1) / 2 - 0.6, '⚠️', '#e8a100'); });
        sfx('station_near');
      }
      function stationInfoAt(x, y) {
        var sk = stationKeyNear(x, y);
        if (!sk) return null;
        return stationInfoFor(sk);
      }
      function stationInfoFor(sk) {
        var b = buildings[sk], p = sk.split(','), ax = +p[0], ay = +p[1], s = bSize(b);
        // えきから 4マス いないの いえ（たてものの どこかが 入っていれば OK）
        var pop = 0, houses = 0;
        for (var hk in buildings) {
          var hb = buildings[hk], hv = hb.kind === 'house' ? 1 : hb.kind === 'house_big' ? 2 : hb.kind === 'building' ? 2 : hb.kind === 'building_big' ? 4 : hb.kind === 'mansion' ? 3 : hb.kind === 'cottage' ? 1 : hb.kind === 'manor' ? 3 : hb.kind === 'apartment' ? 3 : hb.kind === 'towerm' ? 6 : 0;
          if (!hv || isUC(hb)) continue;
          var hp = hk.split(','), hs = bSize(hb);
          if (rectDist(ax, ay, s.w, s.h, +hp[0], +hp[1], hs.w, hs.h) <= STATION_AREA) { pop += hv; houses++; }
        }
        var base = b.kind === 'station' ? 12 : 25;
        var gain = base + pop * 5;
        // うら要素： かんこう めいしょの ちかくの えきは しゅうにゅうが 大きく あがる（説明は出さない）
        var mult = 1;
        landmarks.forEach(function (lm) {
          if (rectDist(ax, ay, s.w, s.h, lm.x, lm.y, lm.w, lm.h) <= 5) {
            var m = lm.kind === 'tower' ? 4 : 3;
            if (m > mult) mult = m;
          }
        });
        if (mult > 1) gain = gain * mult + 30;
        gain = Math.round(gain * 0.7); // 2026-11-30 おだやかに（いままでの 7わり）
        return { key: sk, sx: ax + (s.w - 1) / 2, sy: ay + (s.h - 1) / 2, kind: b.kind, houses: houses, gain: gain };
      }
      function planStationStop(tr) {
        var st = tr.st;
        st.plannedFor = key(st.x, st.y);
        st.stopPlan = null;
        var info = stationInfoAt(st.x, st.y);
        if (!info) return;
        // おなじ えきでは つづけて とまらない（すこし はなれたら また とまる）
        if (tr.lastStationKey === info.key && (tr.cellsSinceStop || 0) < 6) return;
        // ながい えき（2〜3マス）は、つぎの マスも おなじ えきの まえなら まだ とまらない：
        // えきの おくの はしで とまると、2両編成が ホームに ぴったり ならぶ
        var nx = st.x + DX[st.to], ny = st.y + DY[st.to], nc = rails[key(nx, ny)];
        if (nc && exitFor(nc, opp(st.to)) !== null && stationAdjacent(nx, ny, info.key)) return;
        st.stopPlan = info;
      }
      /* ---------- 💤 ひとやすみ： 10ぷん だれも さわらないと、でんしゃは はしるが しゅうにゅうと しげんあつめは 4ぶんの1。
         さわれば すぐ もとどおり（ながい ほうちで たまりすぎない ように） ---------- */
      var lastInputAt = Date.now(), IDLE_MS = 10 * 60 * 1000;
      function isIdle() { return Date.now() - lastInputAt > IDLE_MS; }
      function idleMul() { return isIdle() ? 0.25 : 1; }
      function syncIdle() { var el = document.getElementById('resIdle'); if (el) el.hidden = !isIdle(); }
      ['pointerdown', 'keydown', 'wheel'].forEach(function (t) {
        window.addEventListener(t, function () { var was = isIdle(); lastInputAt = Date.now(); if (was) syncIdle(); }, true);
      });
      function doStationStop(tr) {
        var st = tr.st, info = st.stopPlan;
        st.stopPlan = null;
        st.dwell = info.kind === 'station_big' ? 3.2 : 2.6;
        st.accel = true;
        tr.lastStationKey = info.key;
        tr.lastStop = { x: info.sx, y: info.sy, kind: info.kind };
        st.bellDone = false;
        notifySound('station-stop', { kind: info.kind, gain: info.gain });
        tr.cellsSinceStop = 0;
        var sGain = isIdle() ? Math.max(1, Math.round(info.gain * 0.25)) : info.gain;
        money += sGain; statBump('stops'); statBump('earned', sGain);
        addFloat(info.sx, info.sy, '💰+' + sGain + (info.houses ? ' 🏠×' + info.houses : ''), '#e8a100');
        bump('resMoney');
        sndCoin();
        sfx('station_chime');
      }
      function updateTrain(tr, dt) {
        if (!tr.st || !running) return;
        var st = tr.st;
        if (tr.cool > 0) tr.cool -= dt;
        if (st.wait > 0) { st.wait -= dt; return; }
        if (st.dwell > 0) {
          st.dwell -= dt;
          var ls = tr.lastStop || { x: st.x, y: st.y, kind: 'station' };
          // はっしゃ まえに ときどき 発車ベル（プルルル）。ならすか どうかは 4かいに 1かいくらい
          if (!st.bellDone && st.dwell <= 1.8) {
            st.bellDone = true;
            if (Math.random() < 0.4) { var bi = soundPos(ls.x, ls.y); bi.kind = ls.kind; notifySound('departure-bell', bi); }
          }
          if (st.dwell <= 0) {
            var di = soundPos(ls.x, ls.y); di.kind = ls.kind; notifySound('train-depart', di);
            // 🔁 おりかえし えき： とまった あと、はんたいむきに はっしゃ（この でんしゃが「とおりぬけ」に して いなければ）
            var tsb = tr.lastStationKey && buildings[tr.lastStationKey];
            if (tsb && Array.isArray(tsb.turnFor) && tsb.turnFor.indexOf(tr.tid) >= 0) turnAroundAtStation(tr);
          }
          return;
        }
        if (st.plannedFor !== key(st.x, st.y)) planStationStop(tr);
        // えきに ちかづくと ゆっくり、とまって、ゆっくり はっしゃ
        var factor = 1;
        if (st.stopPlan && st.t < 0.5) {
          var k1 = clamp((0.5 - st.t) / 0.5, 0, 1);
          factor = 0.1 + 0.9 * k1;
        } else if (st.accel && st.t >= 0.5) {
          var k2 = clamp((st.t - 0.5) / 0.5, 0, 1);
          factor = 0.12 + 0.88 * k2;
        }
        var step = dt * SPEEDS[speedIdx] * factor;
        var prevT = st.t;
        st.t += step;
        st.dist += step;
        if (st.dist > 0.5) { st.dist = 0; sndChug(); }
        // えきの まんなかで きちんと とまる
        if (st.stopPlan && prevT < 0.5 && st.t >= 0.5) {
          st.t = 0.5;
          doStationStop(tr);
          return;
        }
        while (st.t >= 1) {
          st.t -= 1;
          st.accel = false;
          var exitSide = st.to;
          var nx = st.x + DX[exitSide], ny = st.y + DY[exitSide];
          var entry = opp(exitSide);
          var cell = rails[key(nx, ny)];
          var ex = cell ? exitForTrain(cell, entry, tr, key(nx, ny)) : null;
          if (ex !== null) swAutoPass(cell, entry, tr, key(nx, ny));
          if (ex === null) {
            // いきどまり： さいごの しゃりょうが あたらしい せんとうに なる（りょうはしに かおが あるので しぜんに おりかえす）
            if (swapTrainEnds(tr)) break;
            var nf = st.to, nt = st.from;
            st.from = nf; st.to = nt; st.t = 0; st.wait = 0.7;
            st.stopPlan = null; st.plannedFor = '__turn__';
            break;
          }
          st.x = nx; st.y = ny; st.from = entry; st.to = ex;
          tr.cellsSinceStop = (tr.cellsSinceStop || 0) + 1;
          planStationStop(tr);
        }
      }
      // えきで おりかえす： さいごの しゃりょうが せんとうに なって はんたいへ（りょうはしに かおが あるので しぜん）。
      // おなじ えきで すぐ また とまらない ように、はなれるまで（6マス）は とまらない
      // この えきで おりかえす でんしゃ（いま いる でんしゃだけ）
      function turnTrainsOf(b) {
        if (!b || !Array.isArray(b.turnFor) || !b.turnFor.length) return [];
        return trains.filter(function (tr) { return b.turnFor.indexOf(tr.tid) >= 0; });
      }
      function turnAroundAtStation(tr) {
        if (!swapTrainEnds(tr)) {
          var st = tr.st, nf = st.to, nt = st.from;
          st.from = nf; st.to = nt; st.t = clamp(1 - st.t, 0.01, 0.99);
          st.stopPlan = null; st.plannedFor = '__turn__';
        }
        tr.st.wait = 0.4;
        tr.cellsSinceStop = 0;
      }
      function swapTrainEnds(tr) {
        var st = tr.st, D = CAR_DIST * (carCount(tr) - 1), pts = tr.trail || [];
        // きろくが みじかすぎる ときは むり（その ばで むきだけ かえる）
        var head = trainPosOf(tr), acc = 0, px = head.x, py = head.y, kept = [];
        for (var i = pts.length - 1; i >= 0 && acc < D + TILE * 0.3; i--) {
          acc += Math.hypot(px - pts[i].x, py - pts[i].y); px = pts[i].x; py = pts[i].y; kept.push(pts[i]);
        }
        if (acc < D * 0.95) return false;
        var tail = trailBack(tr, D), cx = Math.floor(tail.x / TILE), cy = Math.floor(tail.y / TILE), cell = rails[key(cx, cy)];
        if (!cell) return false;
        var want = tail.ang + Math.PI, best = null, bd = -9;
        connections(cell).forEach(function (en) {
          var ex2 = exitFor(cell, en);
          if (ex2 === null) return;
          var d = Math.cos(want) * DX[ex2] + Math.sin(want) * DY[ex2];
          if (d > bd) { bd = d; best = { en: en, ex: ex2 }; }
        });
        if (!best) return false;
        var nst = { x: cx, y: cy, from: best.en, to: best.ex, t: 0, wait: 0.7, dist: 0 };
        var bt = 0, bdist = 1e9;
        for (var tt = 0; tt <= 1.0001; tt += 0.05) {
          nst.t = tt;
          var pp = trainPosOf({ st: nst });
          var dd = Math.hypot(pp.x - tail.x, pp.y - tail.y);
          if (dd < bdist) { bdist = dd; bt = tt; }
        }
        nst.t = Math.min(bt, 0.99);
        nst.stopPlan = null; nst.plannedFor = '__turn__';
        tr.st = nst;
        tr.trail = [{ x: head.x, y: head.y }].concat(kept);
        tr.cellsSinceStop = 6;
        return true;
      }
      function addFloat(cx, cy, txt, color) {
        floats.push({ wx: (cx + 0.5) * TILE, wy: cy * TILE, txt: txt, life: 1.6, color: color || '#2fbf71' });
        if (floats.length > 24) floats.shift();
      }

