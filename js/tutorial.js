      'use strict';
      // れんしゅう（もとは index.html の 1つの スクリプト。じゅんばんに よむ）
      /* ---------- れんしゅう（チュートリアル） ----------
         18×18 の ちいさな マップで 7つの てじゅんを ひとつずつ。おす ところを 👇 で みせ、できたら ✅。
         ほんとうの セーブには かきこまない（はじめる まえの じょうたいを tutBackup に とっておき、おわったら もどす）。
         さいごまで できたら スタンプ（densha-stamps-v1）と、いちどだけ おまけ しげん */
      var tut = null, tutBackup = null, TUT_N = 18;
      var TUT_ST_A = { x: 3, y: 6 }, TUT_ST_B = { x: 13, y: 6 }, TUT_PATH_Y = 7, TUT_HOUSE = { x: 6, y: 5 }, TUT_GARAGE = { x: 8, y: 9 };
      var TUT_BONUS = { m: 200, w: 30, s: 30, i: 30 }, STAMP_KEY = 'densha-stamps-v1';
      function readStamps() { try { return JSON.parse(localStorage.getItem(STAMP_KEY)) || {}; } catch (e) { return {}; } }
      function tutPath() { var out = []; for (var x = 2; x <= 15; x++) out.push({ x: x, y: TUT_PATH_Y }); return out; }
      function buildTutorialWorld() {
        setMapSize(TUT_N);
        terrain = []; growth = [];
        for (var y = 0; y < TUT_N; y++) { terrain.push(new Array(TUT_N).fill('.')); growth.push(new Array(TUT_N).fill(0)); }
        // ちいさな はやし（みぎした）と いけ（ひだりした）
        for (y = 11; y <= 15; y++) for (var x = 11; x <= 15; x++) if ((x - 13) * (x - 13) + (y - 13) * (y - 13) <= 5) { terrain[y][x] = 'F'; growth[y][x] = 0.8; }
        for (y = 12; y <= 14; y++) for (x = 2; x <= 4; x++) if ((x - 3) * (x - 3) + (y - 13) * (y - 13) <= 1) terrain[y][x] = 'W';
        rails = {}; buildings = {}; decor = {}; workers = []; mines = []; dozerJobs = []; dispatches = [];
        rebuildMineMap();
        landmarks = []; rebuildLandmarkMap();
        [[1, 1, 'tree'], [16, 1, 'pine'], [8, 15, 'sakura'], [16, 9, 'tree'], [1, 9, 'pine']].forEach(function (d) { decor[key(d[0], d[1])] = { kind: d[2] }; });
        buildings[key(TUT_ST_A.x, TUT_ST_A.y)] = { kind: 'station', w: 2, h: 1 };
        buildings[key(TUT_ST_B.x, TUT_ST_B.y)] = { kind: 'station', w: 2, h: 1 };
        rebuildBldMap();
        yieldCache = null;
        trains = [newTrain(TRAIN_COLORS[0], '', null)];
        selTrain = 0;
        money = 800; wood = 60; stone = 60; iron = 60;
        gameSec = 150; snowCover = 0; autoGrow = false; growTick = 0;
        floats = []; traceSkips = []; trainPlaceIdx = -1; trainPick = null;
        movingB = null; moveOrigin = null; movingW = null;
        mapUndoStack = []; mapRedoStack = [];
        var z = Math.min(viewW / (TUT_N * TILE), viewH / (13 * TILE));
        setZoom(z);
        var ts = TILE * cam.zoom;
        cam.x = TUT_N / 2 - viewW / ts / 2; cam.y = 8.5 - viewH / ts / 2;
      }
      function startTutorial() {
        if (tut) return;
        if (buildMode) exitBuild();
        stopFollow();
        if (pendingTrace) resolveTrace('cancel');
        flushSave();
        tutBackup = deepCopy(snapshotData());
        tut = { step: 0, wait: 0, base: 0, colors: null, recordPressed: false };
        buildTutorialWorld();
        lastShown.m = -1; lastShown.w = -1; lastShown.s = -1; lastShown.i = -1; lastShown.p = -1;
        running = true;
        syncHUD(); syncGrowBtn(); syncClock(); syncRunBtn(); syncColorRow(); syncShapeRow();
        renderTrainDock();
        showView('mapView');
        tutEnterStep(0);
        tutUI(true);
        sndWhistle();
      }
      // はやしの すぐ そばで きが とれる あき地（せんろの となりは さける）
      function tutCutCell() {
        var best = null, bd = 1e9;
        for (var y = 1; y < ROWS - 1; y++) for (var x = 1; x < COLS - 1; x++) {
          if (!isFreeGrass(x, y) || workerYieldAt('cutter', x, y) !== 'wood' || Math.abs(y - TUT_PATH_Y) <= 1) continue;
          var d = Math.abs(x - 13) + Math.abs(y - 13);
          if (d < bd) { bd = d; best = { x: x, y: y }; }
        }
        return best;
      }
      function stationsLinked() {
        function around(st) {
          var out = [];
          for (var dx = -1; dx <= 2; dx++) for (var dy = -1; dy <= 1; dy++) {
            if ((dx === -1 || dx === 2) && dy !== 0) continue;
            if (dx >= 0 && dx <= 1 && dy === 0) continue;
            if (rails[key(st.x + dx, st.y + dy)]) out.push(key(st.x + dx, st.y + dy));
          }
          return out;
        }
        var goal = {}; around(TUT_ST_B).forEach(function (k) { goal[k] = 1; });
        var q = around(TUT_ST_A), seen = {};
        q.forEach(function (k) { seen[k] = 1; });
        while (q.length) {
          var k = q.shift();
          if (goal[k]) return true;
          var p = k.split(','), x = +p[0], y = +p[1];
          for (var d = 0; d < 4; d++) { var nk = key(x + DX[d], y + DY[d]); if (rails[nk] && !seen[nk]) { seen[nk] = 1; q.push(nk); } }
        }
        return false;
      }
      function tutVisible(el) { if (!el) return null; var r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && el.offsetParent !== null ? el : null; }
      function tutDoneBtn() { return tutVisible(document.querySelector('#buildPanel:not([hidden]) .doneBuild')); }
      // いまの もくひょう： { el } か { cell } か { path } か { train }
      // もくひょう： { el | cell | path | train, sub: したに だす くわしい ひとこと, also: いっしょに わで かこむ ボタン }
      var TUT_MODE_SUB = { rail: '🚉 「てつどう」を おしてね', build: '🏠 「たてもの」を おしてね', crew: '🪓 「なかま」を おしてね' };
      function tutMapBack() { return document.getElementById('mapView').hidden ? { el: document.querySelector('.vnav-btn[data-view="mapView"]'), sub: '🗺️ 「マップ」に もどろう' } : null; }
      function tutOk(sub) { return { el: tutDoneBtn(), sub: sub || '✅ 「OK」を おしてね' }; }
      function tutGoToMode(mode) {
        var m = tutMapBack(); if (m) return m;
        if (buildMode && buildMode !== mode) return tutOk();
        if (!buildMode) return { el: document.querySelector('.parent-btn[data-mode="' + mode + '"]'), sub: TUT_MODE_SUB[mode] };
        return null;
      }
      function tutRunTarget() {
        var m = tutMapBack(); if (m) return m;
        if (buildMode) return tutOk('✅ 「OK」を おすと はしるよ');
        if (!running) return { el: document.getElementById('runBtn'), sub: '▶ 「はしる」を おしてね' };
        return null;
      }
      var TUT_STEPS = [
        { icon: '🚃', text: 'しゃこを つくろう',
          target: function () {
            var t = tutGoToMode('rail'); if (t) return t;
            var gb = tutVisible(document.querySelector('#toolsRail [data-tool="b:garage"]'));
            if (tool !== 'b:garage') return { el: gb, sub: '🚃 「しゃこ」を えらぼう' };
            return { cell: TUT_GARAGE, also: gb, sub: '🚃 あかい わの ところを タップ' };
          },
          done: function () {
            var ok = garageCount() > 0;
            if (ok && !tut.garageTold) { tut.garageTold = 1; toast('🚃 しゃこ 1つで でんしゃが 2だい ふやせるよ'); }
            return ok;
          } },
        { icon: '🛤️', text: 'えきから えきへ なぞろう',
          target: function () {
            var t = tutGoToMode('rail'); if (t) return t;
            if (tool !== 'trace') { var tb = tutVisible(document.querySelector('#toolsRail [data-tool="trace"]')); if (tb) return { el: tb, sub: '〰️ 「なぞる」を えらぼう' }; }
            return { path: tutPath(), sub: '👉 あかい わ から てんせんを なぞろう' };
          },
          done: stationsLinked },
        { icon: '▶', text: 'はしらせて 💰を ふやそう', glow: ['resMoney'],
          enter: function () { tut.base = money; },
          target: function () { return tutRunTarget() || { train: 0, sub: '🚉 えきに とまると 💰が ふえるよ' }; },
          done: function () { if (buildMode || !running) tut.base = Math.min(tut.base, money); return money > tut.base; } },
        { icon: '🏠', text: 'えきの ちかくに いえを たてよう', glow: ['resPop'],
          target: function () {
            var t = tutGoToMode('build'); if (t) return t;
            var hb = tutVisible(document.querySelector('#toolsBuild [data-tool="b:house"]'));
            if (tool !== 'b:house') return hb ? { el: hb, sub: '🏠 「いえ」を えらぼう' } : { el: document.getElementById('pagerNext'), sub: '▶ で いえの ページへ' };
            return { cell: isFreeGrass(TUT_HOUSE.x, TUT_HOUSE.y) ? TUT_HOUSE : null, also: hb, sub: '🏠 あかい わの ところを タップ' };
          },
          done: function () { return Object.keys(buildings).some(function (k) { return buildings[k].kind === 'house'; }); } },
        { icon: '🪓', text: 'はやしの そばに おこう', glow: ['resWood'],
          target: function () {
            var t = tutGoToMode('crew'); if (t) return t;
            var cb = tutVisible(document.querySelector('#toolsCrew [data-tool="w:cutter"]'));
            if (tool !== 'w:cutter') return { el: cb, sub: '🪓 「きこり」を えらぼう' };
            if (!tut.cutCell || !isFreeGrass(tut.cutCell.x, tut.cutCell.y)) tut.cutCell = tutCutCell();
            return { cell: tut.cutCell, also: cb, sub: '🌲 はやしの そばの あかい わを タップ' };
          },
          done: function () { return workers.some(function (w) { return w.kind === 'cutter'; }); } },
        { icon: '🚃', text: 'でんしゃを タップしよう',
          target: function () { return tutRunTarget() || { train: 0, sub: '🚃 うごいている でんしゃを タップ' }; },
          done: function () { return followIdx >= 0 || trainRingIdx >= 0; } },
        { icon: '🎨', text: 'でんしゃの いろを かえよう',
          enter: function () { tut.colors = trains.map(function (t) { return t.color; }); },
          target: function () {
            if (document.getElementById('trainsView').hidden) return { el: document.querySelector('.vnav-btn[data-view="trainsView"]'), sub: '🚃 「でんしゃ」の がめんへ' };
            var sw = document.querySelectorAll('#colorRow > *');
            for (var i = 0; i < sw.length; i++) if (i >= 3 && !sw[i].classList.contains('on') && tutVisible(sw[i])) return { el: sw[i], sub: '🎨 すきな いろを タップ' };
            return null;
          },
          done: function () { return trains.some(function (t, i) { return t.color !== tut.colors[i]; }); } },
        { icon: '🏗️', text: 'まちを そだてよう', glow: ['resPop'],
          target: function () {
            var m = tutMapBack(); if (m) return m;
            if (buildMode) return tutOk();
            if (!autoGrow) return { el: document.getElementById('growBtn'), sub: '🏗️ 「まち」を おすと えきの まわりが そだつよ' };
            if (!running) return { el: document.getElementById('runBtn'), sub: '▶ 「はしる」を おしてね' };
            return { sub: '🚃 でんしゃが はしると こうじが すすむよ' };
          },
          done: function () {
            if (!autoGrow) { tut.growAt = 0; return false; }
            if (!tut.growAt) tut.growAt = performance.now();
            return Object.keys(buildings).some(function (k) { return isUC(buildings[k]); }) || performance.now() - tut.growAt > 15000;
          } }
      ];
      function tutEnterStep(i) {
        tut.step = i; tut.cutCell = null;
        var st = TUT_STEPS[i];
        if (st && st.enter) st.enter();
        tutSyncBar();
      }
      function tutUI(on) {
        ['tutHand', 'tutRing', 'tutRing2', 'tutSub', 'tutBar'].forEach(function (id) { var el = document.getElementById(id); if (el) el.remove(); });
        if (!on) return;
        ['tutRing', 'tutRing2', 'tutSub'].forEach(function (id) { var d = document.createElement('div'); d.id = id; d.style.display = 'none'; document.body.appendChild(d); });
        var hand = document.createElement('div'); hand.id = 'tutHand'; hand.textContent = '👇'; hand.style.display = 'none';
        document.body.appendChild(hand);
        var bar = document.createElement('div'); bar.id = 'tutBar';
        bar.innerHTML = '<span class="tut-dots"></span><span class="tut-txt"></span><button type="button">⏭ とばす</button>';
        bar.querySelector('button').addEventListener('click', function () { askConfirm('⏭ れんしゅうを おわる？', function () { endTutorial(false); }); });
        document.body.appendChild(bar);
        tutSyncBar();
      }
      function tutSyncBar() {
        var bar = document.getElementById('tutBar');
        if (!bar || !tut) return;
        var st = TUT_STEPS[tut.step], dots = '';
        for (var i = 0; i < TUT_STEPS.length; i++) dots += '<i class="' + (i < tut.step ? 'done' : i === tut.step ? 'now' : '') + '"></i>';
        bar.querySelector('.tut-dots').innerHTML = dots;
        bar.querySelector('.tut-txt').textContent = st ? st.icon + ' ' + st.text : '🏅';
      }
      function tutGlow(ids) {
        (ids || []).forEach(function (id) {
          var el = document.getElementById(id);
          if (!el) return;
          el.classList.remove('tut-glow'); void el.offsetWidth; el.classList.add('tut-glow');
          setTimeout(function () { el.classList.remove('tut-glow'); }, 3200);
        });
      }
      function tutCelebrate() {
        var ok = document.createElement('div'); ok.id = 'tutOk'; ok.textContent = '✅';
        document.body.appendChild(ok);
        setTimeout(function () { ok.remove(); }, 1150);
        sfx('tut_ok');
      }
      function cellToClient(cx, cy) {
        var r = board.getBoundingClientRect(), ts = TILE * cam.zoom, sc = r.width / (viewW || r.width);
        return { x: r.left + (cx - cam.x) * ts * sc, y: r.top + (cy - cam.y) * ts * sc, inside: true };
      }
      function tutTick(now) {
        if (!tut) return;
        var st = TUT_STEPS[tut.step];
        if (!st) return;
        // せんろが できたら でんしゃを のせる
        if (tut.step >= 2 && trains.some(function (t) { return !t.st && !t.parked && !t.stored; })) ensureTrains();
        if (now > tut.wait && st.done()) {
          tutCelebrate(); tutGlow(st.glow);
          if (tut.step + 1 >= TUT_STEPS.length) { tut.step++; tutSyncBar(); setTimeout(function () { finishTutorial(); }, 900); }
          else { tutEnterStep(tut.step + 1); tut.wait = now + 1200; }
        }
        // 👇 の いち
        var hand = document.getElementById('tutHand');
        if (!hand) return;
        var tg = now > tut.wait && TUT_STEPS[tut.step] ? TUT_STEPS[tut.step].target() : null, pt = null, rc = null;
        var mapOn = !document.getElementById('mapView').hidden;
        var cpx = TILE * cam.zoom * (board.getBoundingClientRect().width / (viewW || 1)); // 1マスの がめん上の おおきさ
        if (tg && tg.el && tutVisible(tg.el)) {
          var r = tg.el.getBoundingClientRect(); pt = { x: r.left + r.width / 2, y: r.top + 6 };
          rc = { x: r.left + r.width / 2, y: r.top + r.height / 2, d: Math.max(72, Math.max(r.width, r.height) + 26) };
        }
        else if (tg && tg.cell && mapOn) {
          pt = cellToClient(tg.cell.x + 0.5, tg.cell.y + 0.1);
          var cc = cellToClient(tg.cell.x + 0.5, tg.cell.y + 0.5); rc = { x: cc.x, y: cc.y, d: Math.max(72, cpx * 1.7) };
        }
        else if (tg && tg.path && mapOn) {
          var p0 = cellToClient(tg.path[0].x + 0.5, tg.path[0].y + 0.5); rc = { x: p0.x, y: p0.y, d: Math.max(64, cpx * 1.4) };
          var f = (now % 2600) / 2600, pth = tg.path, pf = Math.min(1, f * 1.25) * (pth.length - 1), i0 = Math.floor(pf), i1 = Math.min(pth.length - 1, i0 + 1), fr = pf - i0;
          pt = cellToClient(pth[i0].x + 0.5 + (pth[i1].x - pth[i0].x) * fr, pth[i0].y + 0.5 + (pth[i1].y - pth[i0].y) * fr);
          pt.y += 4;
        } else if (tg && tg.train !== undefined && mapOn) {
          var tr = trains[tg.train];
          if (tr && tr.st) { var tp = trainPosOf(tr); pt = cellToClient(tp.x / TILE, tp.y / TILE - 0.3); var tc = cellToClient(tp.x / TILE, tp.y / TILE); rc = { x: tc.x, y: tc.y, d: Math.max(90, cpx * 2.6) }; }
        }
        var modalOn = !!document.querySelector('.modal-bg:not([hidden])');
        if (pt && !modalOn) { hand.style.display = ''; hand.style.left = pt.x + 'px'; hand.style.top = pt.y + 'px'; }
        else hand.style.display = 'none';
        var rc2 = null;
        if (tg && tg.also && tutVisible(tg.also)) { var ra = tg.also.getBoundingClientRect(); rc2 = { x: ra.left + ra.width / 2, y: ra.top + ra.height / 2, d: Math.max(72, Math.max(ra.width, ra.height) + 26) }; }
        [['tutRing', rc], ['tutRing2', rc2]].forEach(function (rr) {
          var ring = document.getElementById(rr[0]), c = rr[1];
          if (!ring) return;
          if (c && !modalOn) { ring.style.display = ''; ring.style.left = c.x + 'px'; ring.style.top = c.y + 'px'; ring.style.width = ring.style.height = Math.round(c.d) + 'px'; }
          else ring.style.display = 'none';
        });
        // くわしい ひとこと（マップの まんなかより すこし した）
        var sub = document.getElementById('tutSub');
        if (sub) {
          if (tg && tg.sub && !modalOn) {
            var vr = (mapOn ? board : document.querySelector('main') || document.body).getBoundingClientRect();
            if (sub.textContent !== tg.sub) sub.textContent = tg.sub;
            sub.style.display = ''; sub.style.left = (vr.left + vr.width / 2) + 'px'; sub.style.top = (vr.top + vr.height * (mapOn ? 0.58 : 0.5)) + 'px';
          } else sub.style.display = 'none';
        }
      }
      // マップの うえの しるし（なぞる みちの てんせん・おく マスの わく）
      function drawTutorial(g, ts, now) {
        if (!tut || now < tut.wait) return;
        var st = TUT_STEPS[tut.step];
        if (!st) return;
        var tg = st.target();
        if (!tg) return;
        g.save();
        if (tg.path) {
          g.strokeStyle = 'rgba(255,183,3,0.95)'; g.lineWidth = Math.max(4, ts * 0.16); g.lineCap = 'round';
          g.setLineDash([ts * 0.22, ts * 0.22]); g.lineDashOffset = -now / 40;
          g.beginPath();
          tg.path.forEach(function (c, i) { var x = (c.x + 0.5 - cam.x) * ts, y = (c.y + 0.5 - cam.y) * ts; if (i) g.lineTo(x, y); else g.moveTo(x, y); });
          g.stroke(); g.setLineDash([]);
          [tg.path[0], tg.path[tg.path.length - 1]].forEach(function (c) {
            g.fillStyle = '#ffb703'; g.beginPath(); g.arc((c.x + 0.5 - cam.x) * ts, (c.y + 0.5 - cam.y) * ts, ts * 0.2, 0, 7); g.fill();
          });
        }
        if (tg.cell) {
          var cx = (tg.cell.x + 0.5 - cam.x) * ts, cy = (tg.cell.y + 0.5 - cam.y) * ts, ph = (now / 600) % 1;
          g.strokeStyle = 'rgba(255,210,63,' + (1 - ph).toFixed(2) + ')'; g.lineWidth = Math.max(3, ts * 0.08);
          g.beginPath(); g.arc(cx, cy, ts * (0.35 + ph * 0.5), 0, 7); g.stroke();
          g.strokeStyle = '#ffd23f'; g.lineWidth = Math.max(3, ts * 0.07);
          g.strokeRect(cx - ts * 0.46, cy - ts * 0.46, ts * 0.92, ts * 0.92);
        }
        g.restore();
      }
      function finishTutorial() {
        if (!tut) return;
        var stamps = readStamps(), first = !stamps.tutorial;
        var bg = document.createElement('div'); bg.className = 'modal-bg'; bg.id = 'tutDone';
        bg.innerHTML = '<div class="modal" role="dialog" aria-label="できた" style="text-align:center">' +
          '<div class="tut-stamp">🏅</div><p style="font-size:22px;font-weight:800;margin:4px 0">はじめての うんてんし！</p>' +
          (first ? '<p style="font-size:20px;font-weight:800;margin:6px 0">💰+' + TUT_BONUS.m + ' 🪵+' + TUT_BONUS.w + ' 🪨+' + TUT_BONUS.s + ' 🔩+' + TUT_BONUS.i + '</p>' : '') +
          '<div class="row"><button class="big-btn" type="button">▶ あそぶ</button></div></div>';
        bg.querySelector('button').addEventListener('click', function () { bg.remove(); endTutorial(true); });
        document.body.appendChild(bg);
        var hand = document.getElementById('tutHand'); if (hand) hand.style.display = 'none';
        ['tutRing', 'tutRing2', 'tutSub'].forEach(function (id) { var e0 = document.getElementById(id); if (e0) e0.style.display = 'none'; });
        sndBuy(); sndWhistle();
      }
      function endTutorial(completed) {
        if (!tut) return;
        tut = null;
        tutUI(false);
        var d = tutBackup; tutBackup = null;
        dispatches = []; yieldCache = null;
        var stamps = readStamps(), bonus = completed && !stamps.tutorial;
        if (completed && !stamps.tutorial) { stamps.tutorial = Date.now(); try { localStorage.setItem(STAMP_KEY, JSON.stringify(stamps)); } catch (e) {} }
        if (!d || !applyAndPlay(d, bonus ? '🏅 おまけを もらったよ！' : '🗺️ マップに もどったよ')) {
          // もどせない ときは あたらしい マップで はじめる
          setMapSize(64); restartGame();
        }
        if (bonus) { money += TUT_BONUS.m; wood += TUT_BONUS.w; stone += TUT_BONUS.s; iron += TUT_BONUS.i; tutGlow(['resMoney', 'resWood', 'resStone', 'resIron']); }
        syncHUD(); syncColorRow(); syncShapeRow(); renderTrainDock();
        save();
      }
      // れんしゅう中： きろく は「おした」だけ（ほんとうには ほぞんしない）。🎲マップ は あとで
      document.getElementById('recordBtn').addEventListener('click', function (e) {
        if (!tut) return;
        e.stopImmediatePropagation(); e.preventDefault();
        toast('💾 れんしゅうの あとでね');
      }, true);
      document.getElementById('newMapBtn').addEventListener('click', function (e) {
        if (!tut) return;
        e.stopImmediatePropagation(); e.preventDefault();
        toast('🎲 れんしゅうの あとでね');
      }, true);
      (function tutLoop() { var n = performance.now(); try { tutTick(n); placeInspect(); hintTick(n); lowResTick(n); swPlanTick(); placeTrainRing(); placeSwitchChoices(); } catch (e) {} requestAnimationFrame(tutLoop); })();

