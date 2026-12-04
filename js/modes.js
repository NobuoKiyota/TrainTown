      'use strict';
      // つくるモード・時計・しゅつどう・バス・おしごと くるま（もとは index.html の 1つの スクリプト。じゅんばんに よむ）
      /* ---------- ツール・ボタン ---------- */
      document.querySelectorAll('.tbtn.tool').forEach(function (b) {
        b.addEventListener('click', function () {
          if (b.getAttribute('data-tool') !== 'move') cancelMove();
          tool = b.getAttribute('data-tool');
          // ピース道具を えらんだら「1つずつ」方式に、なぞる道具を えらんだら「なぞる」方式に そろえる
          if (tool === 's' || tool === 'c' || tool === 'p' || tool === 'rot') { railMode = 'piece'; syncRailModeUI(); }
          if (tool === 'trace') { railMode = 'trace'; syncRailModeUI(); }
          document.querySelectorAll('.tbtn.tool').forEach(function (x) { x.classList.toggle('on', x === b); });
          sfx('tap');
        });
      });
      /* ---------- つくる モード（せんろ／たてもの／なかま） ---------- */
      function selectTool(t) {
        if (t !== 'link') linkFrom = null;
        if (t !== 'move') cancelMove();
        tool = t;
        document.querySelectorAll('.tbtn.tool').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-tool') === t); });
      }
      /* ---------- せんろの しかた きりかえ（なぞる／1つずつ） ---------- */
      function syncRailModeUI() {
        document.querySelectorAll('.rmode-btn').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-rmode') === railMode); });
        document.querySelectorAll('#toolsRail .tbtn.tool').forEach(function (x) {
          var t = x.getAttribute('data-tool');
          if (t === 'trace') x.style.display = railMode === 'trace' ? '' : 'none';
          else if (t === 's' || t === 'c' || t === 'p' || t === 'rot') x.style.display = railMode === 'trace' ? 'none' : '';
          if (t === 'trace') {
            x.classList.toggle('wide4', railMode === 'trace');
            // 4わく ぶん＝ ほかの ボタン 4つ と あいだ 3つ（ボタンの ふちと よはくも 3つぶん たす）
            var lk = document.querySelector('#toolsRail [data-tool="link"]'), cs = getComputedStyle(lk), gp = parseFloat(getComputedStyle(x.parentNode).columnGap) || 5;
            var pb = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + parseFloat(cs.borderLeftWidth) + parseFloat(cs.borderRightWidth);
            x.style.flex = railMode === 'trace' ? '4 1 ' + (3 * gp + 3 * pb) + 'px' : '';
          }
        });
        // なぞる／1つずつ を かえても つなぐ・えき・しゃこ・けす の いちと キーは おなじ（1つずつ の かずに そろえる）。
        // なぞる の ときは あきわくを みせずに、なぞる を 4わくぶんの ひろさに する（キーの ばんごうは あきわくで かぞえる）
        padToolSlots('toolsRail', document.querySelectorAll('#toolsRail .tbtn.tool:not([data-tool="trace"])').length);
        document.querySelectorAll('#toolsRail .tool-ph').forEach(function (ph) { ph.style.display = railMode === 'trace' ? 'none' : ''; });
        syncKeyHints();
      }
      document.querySelectorAll('.rmode-btn').forEach(function (b) {
        b.addEventListener('click', function () {
          railMode = b.getAttribute('data-rmode');
          if (railMode === 'trace') selectTool('trace');
          else if (tool === 'trace' || tool === 'e') selectTool('s');
          syncRailModeUI();
          sfx('tap');
          toast(railMode === 'trace' ? '👆 ゆびで なぞって かこう' : '🧩 ピースを 1つずつ おこう');
        });
      });
      var MODE_DEFS = {
        rail: { defTool: 'trace', panel: 'toolsRail' },
        build: { defTool: 'b:house', panel: 'toolsBuild' },
        crew: { defTool: 'w:cutter', panel: 'toolsCrew' }
      };
      function toolCategory(t) {
        if (t === 'trace') return 'rail';
        if (t === 'move') return 'build';
        if (t === 'b:station' || t === 'b:station_big' || t === 'b:garage') return 'rail';
        if (t.indexOf('b:') === 0) return 'build';
        if (t.indexOf('w:') === 0) return 'crew';
        return 'rail';
      }
      /* ---------- たてもの パレットの ページ送り ---------- */
      var buildPage = 0;
      var BUILD_PAGE_LABELS = ['いえ', 'おみせ', 'しせつ', 'あそび', 'めいぶつ'];
      var BUILD_PAGE_COUNT = BUILD_PAGE_LABELS.length;
      // いちばん おおい ページの どうぐの かず ＋ ✋・けす（どの ページでも この かずの わくに そろえる）
      var BUILD_SLOTS = (function () {
        var cnt = {}, mx = 0, fixed = document.querySelectorAll('#toolsBuild .tbtn.tool.tool-fixed').length;
        document.querySelectorAll('#toolsBuild .tbtn.tool[data-page]').forEach(function (b) { var pg = b.getAttribute('data-page'); cnt[pg] = (cnt[pg] || 0) + 1; mx = Math.max(mx, cnt[pg]); });
        return mx + fixed;
      })();
      function applyBuildPage() {
        document.querySelectorAll('#toolsBuild .tbtn.tool').forEach(function (b) {
          // ✋うごかす・けしゴムは どの ページでも つかえる ように いつも みせる
          if (b.classList.contains('tool-fixed')) { b.style.display = ''; return; }
          b.style.display = (+b.getAttribute('data-page') || 0) === buildPage ? '' : 'none';
        });
        document.getElementById('pagerLabel').textContent = BUILD_PAGE_LABELS[buildPage];
        var dots = document.getElementById('pagerDots');
        dots.innerHTML = '';
        for (var i = 0; i < BUILD_PAGE_COUNT; i++) {
          var d = document.createElement('button');
          d.className = 'pager-dot' + (i === buildPage ? ' on' : '');
          d.setAttribute('aria-label', (i + 1) + ' ページ目');
          (function (pg) { d.addEventListener('click', function () { setBuildPage(pg); }); })(i);
          dots.appendChild(d);
        }
        // いまの ページに ない たてもの どうぐが えらばれていたら、そのページの さきとうを えらぶ
        // （✋うごかす・けしゴムは ページに 関係なく そのまま）
        if (tool.indexOf('b:') === 0) {
          var cur = document.querySelector('#toolsBuild .tbtn.tool[data-tool="' + tool.replace(/"/g, '') + '"]');
          if (!cur || (+cur.getAttribute('data-page') || 0) !== buildPage) {
            var first = document.querySelector('#toolsBuild .tbtn.tool[data-page="' + buildPage + '"]');
            if (first) selectTool(first.getAttribute('data-tool'));
          }
        }
        padToolSlots('toolsBuild', BUILD_SLOTS);
        syncKeyHints();
      }
      function setBuildPage(pg) {
        buildPage = ((pg % BUILD_PAGE_COUNT) + BUILD_PAGE_COUNT) % BUILD_PAGE_COUNT;
        applyBuildPage();
        sfx('tap');
      }
      document.getElementById('pagerPrev').addEventListener('click', function () { setBuildPage(buildPage - 1); });
      document.getElementById('pagerNext').addEventListener('click', function () { setBuildPage(buildPage + 1); });

      function enterBuild(mode) {
        if (buildMode === mode) return;
        closeInspect();
        closeTrainMenu();
        closeTrainRing();
        endSwPlan(false);
        guideIdx = -1;
        buildMode = mode;
        lastBuildMode = mode;
        running = false;
        syncRunBtn();
        stopFollow();
        var def = MODE_DEFS[mode];
        if (toolCategory(tool) !== mode) selectTool(def.defTool);
        ['toolsRail', 'toolsBuild', 'toolsCrew'].forEach(function (id) {
          document.getElementById(id).hidden = id !== def.panel;
        });
        document.getElementById('buildPanel').hidden = false;
        document.getElementById('buildPager').hidden = mode !== 'build';
        document.getElementById('railModeBar').hidden = mode !== 'rail';
        if (mode === 'rail') syncRailModeUI();
        if (mode === 'build') applyBuildPage();
        document.getElementById('modeStartWrap').hidden = true;
        document.getElementById('driveBar').hidden = true;
        document.getElementById('undoBar').hidden = false;
        trainPlaceIdx = -1;
        clearUndo();
        document.querySelector('.board-wrap').classList.add('building');
        syncClock();
        syncKeyHints();
        notifySound('build-enter', { mode: mode });
        toast('⏸ おやすみ中');
        sfx('build_enter');
      }
      function exitBuild() {
        if (!buildMode) return;
        if (hintState && !hintState.waiting) closeHint();
        cancelMove();
        if (pendingTrace) resolveTrace('cancel');
        traceActive = false; tracePath = null;
        buildMode = false;
        document.getElementById('buildPanel').hidden = true;
        document.getElementById('buildPager').hidden = true;
        document.getElementById('railModeBar').hidden = true;
        document.getElementById('modeStartWrap').hidden = false;
        document.getElementById('driveBar').hidden = false;
        document.getElementById('undoBar').hidden = true;
        clearUndo();
        hoverCell = null;
        renderTrainDock();
        document.querySelector('.board-wrap').classList.remove('building');
        running = true;
        syncRunBtn();
        syncClock();
        notifySound('build-exit', {});
        sndWhistle();
        toast('🚃 しゅっぱつ！');
        saveSoon();
      }
      document.querySelectorAll('.parent-btn[data-mode]').forEach(function (b) {
        b.addEventListener('click', function () { enterBuild(b.getAttribute('data-mode')); });
      });
      document.querySelectorAll('.doneBuild').forEach(function (b) {
        b.addEventListener('click', exitBuild);
      });

      /* ---------- 時計（げんじつの いまの じこくを そのまま表示・モード中も とまらない） ---------- */
      var clockVal = document.getElementById('clockVal');
      function syncClock() {
        var d = new Date();
        function pad(n) { return (n < 10 ? '0' : '') + n; }
        clockVal.textContent = pad(d.getHours()) + ':' + pad(d.getMinutes());
        notifyEnvIfChanged(false);
        var envIc = document.querySelector('#resClock .ic');
        if (envIc) { var es = envState(), icTxt = es.snow ? '❄️' : es.rain ? '☔' : ENV_ICON[es.time]; if (envIc.textContent !== icTxt) envIc.textContent = icTxt; }
      }

      var runBtn = document.getElementById('runBtn');
      function syncRunBtn() {
        document.getElementById('runIcon').textContent = running ? '⏸' : '▶';
        document.getElementById('runLabel').textContent = running ? 'とめる' : 'はしる';
        runBtn.classList.toggle('go', !running);
        runBtn.classList.toggle('stop', running);
      }
      runBtn.addEventListener('click', function () {
        running = !running;
        notifySound('run', { running: running });
        if (running) sndWhistle();
        syncRunBtn();
      });
      document.querySelectorAll('.tbtn.speed').forEach(function (b) {
        b.addEventListener('click', function () {
          speedIdx = +b.getAttribute('data-speed');
          document.querySelectorAll('.tbtn.speed').forEach(function (x) { x.classList.toggle('on', x === b); });
          sfx('speed' + speedIdx);
        });
      });
      document.getElementById('soundBtn').addEventListener('click', function () {
        muted = !muted;
        document.getElementById('soundIcon').textContent = muted ? '🔇' : '🔊';
        notifySound('mute', { muted: muted });
        if (!muted) sfx('tap');
      });
      var mapModal = document.getElementById('mapModal');
      document.getElementById('newMapBtn').addEventListener('click', function () { mapModal.hidden = false; });
      document.getElementById('mapNo').addEventListener('click', function () { mapModal.hidden = true; });
      document.querySelectorAll('#mapModal .map-theme').forEach(function (b) {
        b.addEventListener('click', function () { var th = b.getAttribute('data-theme'); mapModal.hidden = true; askSaveFirst(function () { regenMap(64, th); }); });
      });
      [[64, 'mapYes64'], [128, 'mapYes128']].forEach(function (ms) {
        document.getElementById(ms[1]).addEventListener('click', function () { mapModal.hidden = true; askSaveFirst(function () { regenMap(ms[0]); }); });
      });
      /* あたらしい マップ・さいしょから の まえに、かならず「きろくに のこす？」を きく。
         のこす → あいている きろくに いまの まちを いれてから すすむ（いっぱいの ときは きろくの がめんを ひらいて とめる） */
      var saveFirstCb = null, saveFirstModal = document.getElementById('saveFirstModal');
      function askSaveFirst(cb) { saveFirstCb = cb; saveFirstModal.hidden = false; sfx('tap'); }
      function saveFirstDone(go) { var cb = saveFirstCb; saveFirstCb = null; saveFirstModal.hidden = true; if (go && cb) cb(); }
      document.getElementById('saveFirstYes').addEventListener('click', function () {
        var idx = slots.indexOf(null);
        if (idx < 0) {
          saveFirstDone(false);
          toast('💾 きろくが いっぱいだよ。いらない きろくを けしてね');
          renderSlots(); renderAutoRec(); recordModal.hidden = false;
          return;
        }
        slots[idx] = { name: defaultSlotName(), savedAt: Date.now(), data: deepCopy(snapshotData()) };
        persistSlots();
        sndBuy();
        saveFirstDone(true);
        toast('💾 まえの まちは きろくの ' + (idx + 1) + 'ばんめに のこしたよ');
      });
      document.getElementById('saveFirstNo').addEventListener('click', function () { saveFirstDone(true); });
      document.getElementById('saveFirstCancel').addEventListener('click', function () { saveFirstDone(false); });
      saveFirstModal.addEventListener('click', function (e) { if (e.target === saveFirstModal) saveFirstDone(false); });
      function regenMap(size, theme) {
        mapModal.hidden = true;
        var keepTrains = trains;
        genMap(size, theme);
        setZoom(cam.zoom);
        notifySound('new-map', { size: size, theme: theme || 'normal' });
        mapUndoStack = []; mapRedoStack = [];
        trains = keepTrains;
        trains.forEach(function (tr) { tr.st = null; tr.parked = !!tr.stored; tr.lastSt = null; tr.savedSt = null; });
        trainPlaceIdx = -1;
        followIdx = -1;
        document.getElementById('followBar').hidden = true;
        ensureTrains();
        sndBuy();
        toast(size > 64 ? '🎲 ひろい マップだよ！' : (MAP_THEME_LABEL[theme] || MAP_THEME_LABEL.normal) + ' だよ！');
        saveSoon();
      }
      mapModal.addEventListener('click', function (e) { if (e.target === mapModal) mapModal.hidden = true; });
      // さいしょから やりなおす： マップ・でんしゃ・おかね・しげん・じかんを はじめて あそぶ ときと おなじに もどす
      // （きろくの スロットや ずかんは のこる）。こどもの さくひんが きえるので かならず かくにんする
      document.getElementById('mapRestart').addEventListener('click', function () {
        mapModal.hidden = true;
        askConfirm('🌱 さいしょから やりなおす？<br />マップ・でんしゃ・おかねが ぜんぶ さいしょに もどるよ', function () { askSaveFirst(restartGame); });
      });
      function restartGame() {
        if (buildMode) exitBuild();
        stopFollow();
        if (pendingTrace) resolveTrace('cancel');
        var size = COLS;
        genMap(size);
        trains = [newTrain(TRAIN_COLORS[0], '', null)];
        selTrain = 0;
        money = 800; wood = 150; stone = 150; iron = 150;
        gameSec = 120; snowCover = 0; autoGrow = false; growTick = 0; // あさ から はじめる
        floats = []; traceSkips = []; trainPlaceIdx = -1; trainPick = null;
        movingB = null; moveOrigin = null; movingW = null;
        mapUndoStack = []; mapRedoStack = [];
        cam.zoom = 1;
        setZoom(cam.zoom);
        ensureTrains();
        lastShown.m = -1; lastShown.w = -1; lastShown.s = -1; lastShown.i = -1; lastShown.p = -1;
        syncHUD(); syncGrowBtn(); syncClock();
        renderTrainDock();
        notifySound('new-map', { size: size });
        showView('mapView');
        save();
        sndWhistle();
        toast('🌱 さいしょから スタート！');
      }

      /* ---------- えきの なまえ（ダブルタップで つける） ---------- */
      var stationModal = document.getElementById('stationModal');
      var stationNameInput = document.getElementById('stationNameInput');
      var lastStationTap = { k: '', t: 0, cx: 0, cy: 0 };
      var editingStationKey = null;
      function openStationName(k) {
        var b = buildings[k];
        if (!b) return;
        editingStationKey = k;
        var isSchool = b.kind === 'school';
        document.getElementById('nameModalTitle').textContent = isSchool ? '🏫 がっこうの なまえを つけよう' : '🚉 えきの なまえを つけよう';
        stationNameInput.placeholder = isSchool ? 'がっこうの なまえ' : 'えきの なまえ';
        stationNameInput.value = b.name || '';
        stationModal.hidden = false;
        sfx('tap');
        setTimeout(function () { try { stationNameInput.focus(); stationNameInput.select(); } catch (err) {} }, 60);
      }
      function closeStationName() { stationModal.hidden = true; editingStationKey = null; }
      document.getElementById('stationNameOk').addEventListener('click', function () {
        if (editingStationKey && buildings[editingStationKey]) {
          var v = stationNameInput.value.trim();
          if (v) { buildings[editingStationKey].name = v; addFloatAtKey(editingStationKey, (buildings[editingStationKey].kind === 'school' ? '🏫 ' : '🚉 ') + v); }
          else delete buildings[editingStationKey].name;
          saveSoon();
          sfx('ok');
        }
        closeStationName();
      });
      document.getElementById('stationNameCancel').addEventListener('click', closeStationName);
      stationModal.addEventListener('click', function (e) { if (e.target === stationModal) closeStationName(); });
      stationNameInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); document.getElementById('stationNameOk').click(); }
      });
      function addFloatAtKey(k, txt) {
        var p = k.split(',');
        addFloat(+p[0], +p[1], txt, '#4361ee');
      }

      /* ---------- 追従カメラ ---------- */
      // でんしゃを しまう（マップから おろして ドックで まつ。チップを タップ → せんろを タップで よびだせる）
      /* ---------- はたらく くるまの しゅつどう ----------
         しょうぼうしょ・けいさつしょ・びょういんを タップすると、くるまが サイレンを ならして たてものの まわりを 1しゅう する。
         はしっている あいだは ときどき じぶんでも でる（まちが いきている かんじ）。おかねは ふえない（えんしゅつ だけ）。保存しない */
      var SERVICE = {
        fire: { body: '#e63946', light: ['#ff3b3b', '#ffb703'], done: '🚒 まちを まもったよ' },
        police: { body: '#ffffff', light: ['#ff3b3b', '#3a86ff'], done: '🚓 パトロール おわり' },
        hospital: { body: '#ffffff', light: ['#ff3b3b', '#ff3b3b'], done: '🚑 げんきに なったよ' }
      };
      var dispatches = [], nextAutoDispatch = 0, DISPATCH_MS = 7000;
      function dispatchActive(bkey) { return dispatches.some(function (d) { return d.bkey === bkey; }); }
      function dispatchCount(f) { return dispatches.filter(f).length; }
      var DISPATCH_PER_KIND = 3, DISPATCH_PER_BLD = 2;
      function sirenSound(kind) { sfx(kind === 'hospital' ? 'siren_hospital' : kind === 'fire' ? 'siren_fire' : 'siren_police'); }
      function startDispatch(bkey, auto) {
        var b = buildings[bkey];
        if (!b || !SERVICE[b.kind] || isUC(b) || (!auto && dispatchActive(bkey))) return false;
        var p = bkey.split(','), sz = bSize(b);
        var d0 = { bkey: bkey, kind: b.kind, x: +p[0], y: +p[1], w: sz.w, h: sz.h, t0: performance.now(), seed: Math.random() };
        // みちに めんして いれば、みちを はしって とおくまで いって もどる（なければ いままでどおり たてものの まわりを 1しゅう）
        var rp = roadRouteFrom(d0);
        if (rp) { d0.road = true; d0.path = rp; d0.pos = 0; d0.last = d0.t0; }
        else if (ringHasRail(d0)) d0.peek = peekSide(d0);
        dispatches.push(d0); statBump('d_' + b.kind); markCar(b.kind === 'hospital' ? 'ambulance' : b.kind);
        var dc = soundPos(+p[0] + sz.w / 2, +p[1] + sz.h / 2);
        if (!auto || dc.visible) sirenSound(b.kind);
        dc.kind = b.kind; dc.auto = !!auto;
        notifySound('dispatch', dc);
        return true;
      }
      function serviceTap(x, y) {
        var bk = bldMap[key(x, y)];
        if (!bk || !buildings[bk] || !SERVICE[buildings[bk].kind] || isUC(buildings[bk])) return false;
        startDispatch(bk, false);
        return true;
      }
      /* ---------- みちを はしる はたらく くるま ----------
         たてものに となりあう みちから、つながった みちの とおくの マスまで いって、おなじ みちを もどる。
         ひだりがわを はしる。ふみきりが なっている（しゃだんきが おりている）ときは てまえで まつ */
      var CAR_SPEED = 2.6, CAR_ROUTE_MAX = 28;
      function roadRouteFrom(d) {
        var starts = [];
        for (var yy = d.y - 1; yy <= d.y + d.h; yy++) for (var xx = d.x - 1; xx <= d.x + d.w; xx++) {
          var inX = xx >= d.x && xx < d.x + d.w, inY = yy >= d.y && yy < d.y + d.h;
          if (inX !== inY && roads[key(xx, yy)]) starts.push([xx, yy]);
        }
        // みちに めんして いなくても、5マス いないの くさはらを とおって みちへ でられれば でる
        var lead = [];
        if (!starts.length) {
          var link = linkToRoad(d);
          if (!link) return null;
          lead = link.cells; starts = [link.road];
        }
        var s0 = starts[Math.floor(Math.random() * starts.length)];
        // みちの うえを ひろがって しらべる（BFS）
        var prev = {}, dist = {}, q2 = [s0], sk = key(s0[0], s0[1]), far = [];
        dist[sk] = 0;
        for (var qi = 0; qi < q2.length; qi++) {
          var c = q2[qi], ck = key(c[0], c[1]);
          if (dist[ck] >= CAR_ROUTE_MAX) continue;
          for (var dd = 0; dd < 4; dd++) {
            var nx = c[0] + DX[dd], ny = c[1] + DY[dd], nk = key(nx, ny);
            if (!roads[nk] || dist[nk] !== undefined) continue;
            dist[nk] = dist[ck] + 1; prev[nk] = ck; q2.push([nx, ny]);
          }
        }
        q2.forEach(function (c) { var dk = key(c[0], c[1]); if (dist[dk] >= 4) far.push(dk); });
        if (!far.length) return null;
        // とおい ほうの なかから えらぶ（いつも おなじ ばしょに ならない ように）
        far.sort(function (a, b) { return dist[b] - dist[a]; });
        var tk = far[Math.floor(Math.random() * Math.max(1, Math.ceil(far.length * 0.4)))];
        var go = [];
        for (var k = tk; k; k = prev[k]) { var pp = k.split(','); go.unshift([+pp[0] + 0.5, +pp[1] + 0.5]); }
        // たてものの ふちから でて、ふちへ かえる
        go = lead.map(function (c) { return [c[0] + 0.5, c[1] + 0.5]; }).concat(go);
        var first = go[0], bx = clamp(first[0], d.x + 0.3, d.x + d.w - 0.3), by = clamp(first[1], d.y + 0.3, d.y + d.h - 0.3);
        var door = [bx, by];
        var back = go.slice(0, -1).reverse();
        return [door].concat(go, back, [door]);
      }
      // たてものの まわりの あいた マスから、くさはらを とおって いちばん ちかい みちへ（せんろ・たてもの・みずは とおらない）
      function linkToRoad(d, maxDepth) {
        maxDepth = maxDepth || 5;
        var q3 = [], prev = {}, depth = {};
        for (var yy = d.y - 1; yy <= d.y + d.h; yy++) for (var xx = d.x - 1; xx <= d.x + d.w; xx++) {
          var inX = xx >= d.x && xx < d.x + d.w, inY = yy >= d.y && yy < d.y + d.h;
          if (inX === inY || !cellFreeFor(xx, yy, null)) continue;
          var k0 = key(xx, yy); depth[k0] = 1; prev[k0] = null; q3.push([xx, yy]);
        }
        for (var i = 0; i < q3.length; i++) {
          var c = q3[i], ck = key(c[0], c[1]);
          for (var dd = 0; dd < 4; dd++) {
            var nx = c[0] + DX[dd], ny = c[1] + DY[dd], nk = key(nx, ny);
            if (roads[nk] && !rails[nk]) {
              var cells = [];
              for (var k = ck; k; k = prev[k]) { var pp = k.split(','); cells.unshift([+pp[0], +pp[1]]); }
              return { cells: cells, road: [nx, ny] };
            }
            if (depth[nk] !== undefined || depth[ck] >= maxDepth || !cellFreeFor(nx, ny, null)) continue;
            depth[nk] = depth[ck] + 1; prev[nk] = ck; q3.push([nx, ny]);
          }
        }
        return null;
      }
      /* しょうぼうしょ・けいさつしょ・びょういん・えき は、みちが ちかく（ROAD_LINK_MAX マス いない）に あれば
         じどうで みちを のばして つなぐ（ながく なりすぎない ように 4マスまで）。とおい ときは 「みちが ちかくに ないよ」 */
      var ROAD_LINK_MAX = 4, roadLinkTick = 0;
      function needsRoadLink(kind) { return !!SERVICE[kind] || isStationKind(kind) || kind === 'busstop'; }
      function layRoadLink(k) {
        var b = buildings[k];
        if (!b || isUC(b) || !needsRoadLink(b.kind)) return 'none';
        var p = k.split(','), s = bSize(b), d = { x: +p[0], y: +p[1], w: s.w, h: s.h };
        if (fpTouchesRoad(d)) return 'already';
        var any = false; for (var rk in roads) { any = true; break; }
        if (!any) return 'far';
        var link = linkToRoad(d, ROAD_LINK_MAX);
        if (!link) return 'far';
        link.cells.forEach(function (c) { placeRoad(c[0], c[1]); });
        return 'ok';
      }
      // たてものを おいた／うごかした あと
      function afterPlaceRoadLink(k) {
        var b = buildings[k]; if (!b || !needsRoadLink(b.kind)) return;
        var r = layRoadLink(k), p = k.split(','), s = bSize(b), cx = +p[0] + (s.w - 1) / 2;
        if (r === 'ok') { addFloat(cx, +p[1], '🛣️', '#6b7780'); sfx('road_link'); }
        else if (r === 'far' && (SERVICE[b.kind] || b.kind === 'busstop')) showAdvice(cx, +p[1], '🛣️ どうろが ちかくに ないよ', 'warn', 3200);
      }
      // ときどき（あとから みちが ちかくに きた ときも つなぐ）
      function roadLinkStep() {
        for (var k in buildings) { var b = buildings[k]; if (needsRoadLink(b.kind) && !isUC(b) && layRoadLink(k) === 'ok') return true; }
        return false;
      }
      // path の いち（0〜path.length-1 の すうじ）→ ばしょ・むき（ひだりがわに よせる）
      function roadCarPos(d) {
        var P = d.path, i = clamp(Math.floor(d.pos), 0, P.length - 2), f = clamp(d.pos - i, 0, 1);
        var a = P[i], b = P[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
        var off = (i === 0 || i === P.length - 2) ? 0 : 0.17;
        return { x: a[0] + dx * f + dy / len * off, y: a[1] + dy * f - dx / len * off, ang: Math.atan2(dy, dx), out: i === 0 || i === P.length - 2 };
      }
      function crossingOnAt(k) { for (var i = 0; i < crossings.length; i++) if (crossings[i].k === k) return crossings[i].on || crossings[i].arm > 0.1; return false; }
      function updateRoadCar(d, now) {
        var dt = Math.min(0.1, (now - d.last) / 1000); d.last = now;
        if (buildMode) return true;
        var P = d.path, end = P.length - 1;
        if (!P || P.length < 2) return false;
        d.pos = clamp(d.pos, 0, end);
        // でる ときと もどる ときは ゆっくり
        var sp = CAR_SPEED * (d.spd || 1) * (d.pos < 1 || d.pos > end - 1 ? 0.5 : 1), np = d.pos + sp * dt;
        // この さきの ふみきり： しゃだんきが おりて いたら てまえ（まんなかの 0.75マス まえ）で まつ
        var stopAt = null;
        for (var j = Math.ceil(d.pos); j <= Math.min(end, Math.ceil(np) + 1); j++) {
          var c = P[j], ck = key(Math.floor(c[0]), Math.floor(c[1]));
          if (!rails[ck] || !roads[ck]) continue;
          if (d.pos > j - 0.72) continue; // もう わたりはじめた
          if (crossingOnAt(ck)) { stopAt = j - 0.75; break; }
        }
        if (stopAt !== null && np >= stopAt) {
          np = Math.max(d.pos, stopAt);
          d.waitT = (d.waitT || 0) + dt;
          // でんしゃが つづけて きて なかなか あかない ときは、いきの とちゅうなら ひきかえす。かえりで ずっと まつ ときは おわり
          if (d.waitT > 10 && d.pos < end / 2) { d.pos = end - d.pos; d.waiting = false; d.waitT = 0; return true; }
          if (d.waitT > 20) return false;
          if (!d.waiting) { d.waiting = true; var wi = soundPos(P[Math.round(stopAt)][0] - 0.5, P[Math.round(stopAt)][1] - 0.5); wi.kind = d.kind; notifySound('car-wait', wi); }
        } else if (d.waiting) { d.waiting = false; d.waitT = 0; var gi = soundPos(roadCarPos(d).x - 0.5, roadCarPos(d).y - 0.5); gi.kind = d.kind; notifySound('car-go', gi); }
        d.pos = Math.min(end, np);
        return d.pos < end && now - d.t0 < 90000;
      }
      // たてものの まわり（0.35マス そと）を まわる みち。かえり値： マス座標と すすむ むき
      // たてものの まわり 1マスに せんろが あるか（あると 1しゅう すると せんろの うえを はしって しまう）
      function ringHasRail(d) {
        for (var yy = d.y - 1; yy <= d.y + d.h; yy++) for (var xx = d.x - 1; xx <= d.x + d.w; xx++) {
          var inside = xx >= d.x && xx < d.x + d.w && yy >= d.y && yy < d.y + d.h;
          if (!inside && rails[key(xx, yy)]) return true;
        }
        return false;
      }
      // せんろの ない がわ（したを いちばんに）。どこも だめなら -1（その ばで ランプだけ）
      function peekSide(d) {
        var order = [1, 0, 2, 3];
        for (var i = 0; i < order.length; i++) {
          var s = order[i], ok = true;
          var cells = s === 1 || s === 3 ? d.w : d.h;
          for (var c = 0; c < cells && ok; c++) {
            var xx = s === 0 ? d.x + d.w : s === 2 ? d.x - 1 : d.x + c, yy = s === 1 ? d.y + d.h : s === 3 ? d.y - 1 : d.y + c;
            if (rails[key(xx, yy)] || terrAt(xx, yy) === 'W') ok = false;
          }
          if (ok) return s;
        }
        return -1;
      }
      function dispatchPos(d, f) {
        if (d.peek !== undefined) {
          // ちょっと でて、とまって、もどる（せんろの ない がわへ）
          var s = d.peek < 0 ? 1 : d.peek, ex = s === 0 ? d.x + d.w : s === 2 ? d.x : d.x + d.w / 2, ey = s === 1 ? d.y + d.h : s === 3 ? d.y : d.y + d.h / 2;
          var reach = d.peek < 0 ? 0 : 0.55, k = f < 0.3 ? f / 0.3 : f < 0.7 ? 1 : (1 - f) / 0.3;
          var inset = 0.25;
          return { x: ex - DX[s] * inset + DX[s] * (reach + inset) * k, y: ey - DY[s] * inset + DY[s] * (reach + inset) * k, ang: Math.atan2(DY[s], DX[s]), out: k < 0.5 };
        }
        var o = 0.35, L = d.x - o, R = d.x + d.w + o, T = d.y - o, B = d.y + d.h + o, cx = d.x + d.w / 2;
        var pts = [[cx, d.y + d.h - 0.15], [cx, B], [R, B], [R, T], [L, T], [L, B], [cx, B], [cx, d.y + d.h - 0.15]];
        var segs = [], tot = 0;
        for (var i = 1; i < pts.length; i++) { var l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(l); tot += l; }
        var dist = f * tot;
        for (var k = 0; k < segs.length; k++) {
          if (dist <= segs[k] || k === segs.length - 1) {
            var a = pts[k], bb = pts[k + 1], t = segs[k] ? Math.min(1, dist / segs[k]) : 0;
            return { x: a[0] + (bb[0] - a[0]) * t, y: a[1] + (bb[1] - a[1]) * t, ang: Math.atan2(bb[1] - a[1], bb[0] - a[0]), out: k === 0 || k === segs.length - 1 };
          }
          dist -= segs[k];
        }
      }
      function easeDispatch(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
      function updateDispatches(now) {
        dispatches = dispatches.filter(function (d) {
          if (d.road ? updateRoadCar(d, now) : now - d.t0 < DISPATCH_MS) return true;
          if (buildings[d.bkey]) showAdvice(d.x + (d.w - 1) / 2, d.y, SERVICE[d.kind].done, 'info');
          var ei = soundPos(d.x + d.w / 2 - 0.5, d.y + d.h / 2 - 0.5); ei.kind = d.kind; notifySound('dispatch-end', ei);
          return false;
        });
        // はしっている あいだは ときどき じぶんで しゅつどう
        if (running && !buildMode) {
          if (!nextAutoDispatch) nextAutoDispatch = now + 30000 + Math.random() * 30000;
          if (now > nextAutoDispatch) {
            nextAutoDispatch = now + 12000 + Math.random() * 18000;
            var cand = Object.keys(buildings).filter(function (k) { var kd = buildings[k].kind; return SERVICE[kd] && !isUC(buildings[k]) && dispatchCount(function (d) { return d.bkey === k; }) < DISPATCH_PER_BLD && dispatchCount(function (d) { return d.kind === kd; }) < DISPATCH_PER_KIND; });
            if (cand.length) startDispatch(cand[Math.floor(Math.random() * cand.length)], true);
          }
        }
      }
      // くるまの え（よこから みた かたち。すすむ むきに まわす。ひだりむきは うえしたを かえして やねを うえに）
      // くるまを うえから みた え（+x が まえ）。かげ → タイヤ → くるまの からだ → やね・まど → ライト の じゅん
      function topCarBase(g, ts, L, Wd, body, outline) {
        g.fillStyle = 'rgba(0,0,0,0.25)'; roundRectPath(g, -L / 2 + ts * 0.035, -Wd / 2 + ts * 0.06, L, Wd, Wd * 0.32); g.fill();
        g.fillStyle = '#26292d';
        [-1, 1].forEach(function (sx) { [-1, 1].forEach(function (sy) {
          roundRectPath(g, sx * L * 0.3 - ts * 0.065, sy * Wd / 2 - ts * 0.035, ts * 0.13, ts * 0.07, ts * 0.02); g.fill();
        }); });
        g.fillStyle = body; roundRectPath(g, -L / 2, -Wd / 2, L, Wd, Wd * 0.32); g.fill();
        g.strokeStyle = outline; g.lineWidth = Math.max(1, ts * 0.022); g.stroke();
      }
      function topCarLights(g, ts, L, Wd) {
        g.fillStyle = '#fff6c8';
        [-1, 1].forEach(function (sy) { roundRectPath(g, L / 2 - ts * 0.05, sy * Wd * 0.3 - ts * 0.03, ts * 0.04, ts * 0.06, ts * 0.015); g.fill(); });
        g.fillStyle = '#e63946';
        [-1, 1].forEach(function (sy) { roundRectPath(g, -L / 2 + ts * 0.01, sy * Wd * 0.3 - ts * 0.03, ts * 0.035, ts * 0.06, ts * 0.015); g.fill(); });
      }
      // まえの まど（やねの まえ）と うしろの まど
      function topCarGlass(g, ts, fx, bx, Wd) {
        g.fillStyle = '#35546e';
        g.beginPath(); g.moveTo(fx, -Wd * 0.36); g.lineTo(fx + ts * 0.09, -Wd * 0.3); g.lineTo(fx + ts * 0.09, Wd * 0.3); g.lineTo(fx, Wd * 0.36); g.closePath(); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.45)'; g.fillRect(fx + ts * 0.02, -Wd * 0.24, ts * 0.02, Wd * 0.2);
        g.fillStyle = '#35546e';
        g.beginPath(); g.moveTo(bx, -Wd * 0.34); g.lineTo(bx - ts * 0.06, -Wd * 0.28); g.lineTo(bx - ts * 0.06, Wd * 0.28); g.lineTo(bx, Wd * 0.34); g.closePath(); g.fill();
      }
      // やねの ランプ（こうごに ひかる。ひかって いる ほうは まわりも ぼんやり）
      function topLightBar(g, ts, x, Wd, cols, now) {
        var on = Math.floor(now / 180) % 2;
        g.fillStyle = '#2b2f33'; roundRectPath(g, x - ts * 0.045, -Wd * 0.34, ts * 0.09, Wd * 0.68, ts * 0.03); g.fill();
        [[-1, cols[0], on === 0], [1, cols[1], on === 1]].forEach(function (lp) {
          var yy = lp[0] * Wd * 0.17;
          if (lp[2]) { g.fillStyle = lp[1] + '55'; g.beginPath(); g.arc(x, yy, ts * 0.13, 0, 7); g.fill(); }
          g.fillStyle = lp[2] ? lp[1] : 'rgba(255,255,255,0.35)';
          roundRectPath(g, x - ts * 0.035, yy - Wd * 0.13, ts * 0.07, Wd * 0.26, ts * 0.02); g.fill();
        });
      }
      function drawServiceCar(g, kind, ts, now, seed, o) {
        var st = SERVICE[kind];
        if (drawCarDesign(g, ts, kind === 'hospital' ? 'ambulance' : kind, seed, null, o)) return;
        if (kind === 'fire') {
          // しょうぼうしゃ： ながい あかい くるま。まえに うんてんせき、うしろに はしご
          var L = ts * 1.0, Wd = ts * 0.4;
          topCarBase(g, ts, L, Wd, '#e63946', '#a8202c');
          g.fillStyle = '#ffffff'; g.fillRect(-L * 0.46, -Wd * 0.5, L * 0.9, ts * 0.025); g.fillRect(-L * 0.46, Wd * 0.5 - ts * 0.025, L * 0.9, ts * 0.025);
          g.fillStyle = '#f0525e'; roundRectPath(g, L * 0.14, -Wd * 0.4, L * 0.2, Wd * 0.8, ts * 0.05); g.fill();
          topCarGlass(g, ts, L * 0.34, L * 0.15, Wd);
          // はしご
          g.strokeStyle = '#d7dde2'; g.lineWidth = Math.max(1.2, ts * 0.03);
          g.beginPath(); g.moveTo(-L * 0.44, -Wd * 0.2); g.lineTo(L * 0.08, -Wd * 0.2); g.moveTo(-L * 0.44, Wd * 0.2); g.lineTo(L * 0.08, Wd * 0.2);
          for (var r = 0; r < 7; r++) { var rx = -L * 0.44 + r * L * 0.087; g.moveTo(rx, -Wd * 0.2); g.lineTo(rx, Wd * 0.2); }
          g.stroke();
          topLightBar(g, ts, L * 0.22, Wd, st.light, now);
          topCarLights(g, ts, L, Wd);
        } else if (kind === 'hospital') {
          // きゅうきゅうしゃ： しろい はこがた。よこに あかい せん、やねに あかい じゅうじ
          var L2 = ts * 0.92, W2 = ts * 0.4;
          topCarBase(g, ts, L2, W2, '#ffffff', '#9aa5ae');
          g.fillStyle = '#e63946'; g.fillRect(-L2 * 0.46, -W2 * 0.5, L2 * 0.9, ts * 0.04); g.fillRect(-L2 * 0.46, W2 * 0.5 - ts * 0.04, L2 * 0.9, ts * 0.04);
          topCarGlass(g, ts, L2 * 0.33, L2 * 0.24, W2);
          g.fillStyle = '#f1f4f6'; roundRectPath(g, -L2 * 0.44, -W2 * 0.38, L2 * 0.62, W2 * 0.76, ts * 0.05); g.fill();
          g.fillStyle = '#e63946'; g.fillRect(-L2 * 0.17 - ts * 0.03, -ts * 0.1, ts * 0.06, ts * 0.2); g.fillRect(-L2 * 0.17 - ts * 0.1, -ts * 0.03, ts * 0.2, ts * 0.06);
          topLightBar(g, ts, L2 * 0.24, W2, st.light, now);
          topCarLights(g, ts, L2, W2);
        } else {
          // パトカー： まえと うしろが くろ、まんなかと やねが しろ
          var L3 = ts * 0.82, W3 = ts * 0.36;
          topCarBase(g, ts, L3, W3, '#1f2328', '#0d0f11');
          g.fillStyle = '#ffffff'; g.fillRect(-L3 * 0.26, -W3 * 0.5 + ts * 0.01, L3 * 0.5, W3 - ts * 0.02);
          topCarGlass(g, ts, L3 * 0.16, -L3 * 0.2, W3);
          g.fillStyle = '#ffffff'; roundRectPath(g, -L3 * 0.2, -W3 * 0.36, L3 * 0.36, W3 * 0.72, ts * 0.05); g.fill();
          topLightBar(g, ts, -L3 * 0.02, W3, st.light, now);
          topCarLights(g, ts, L3, W3);
        }
      }
      /* ---------- 🚌 バス： みちが ある えきに 1だいずつ。えきまえの バスてい から、つながった みちの とおくまで いって もどる ----------
         バスていで 3びょう とまって、また でる。ふみきりでは はたらく くるまと おなじに まつ。
         でんしゃが はしって いる ときだけ うごく。ほぞんは しない（みちと えきから きまる）。おかねは ふえない（えんしゅつ） */
      var buses = [], BUS_MAX = 8, BUS_DWELL = 3, BUS_STOP_DWELL = 2.5, busSyncAt = 0;
      // えきの となりの みちから、つながった バスてい（じゅんばんに 1つ）までの みち。かえりは おなじ みちを もどる
      function busStopRoute(bs) {
        var b = buildings[bs.sk]; if (!b) return null;
        var p = bs.sk.split(','), s = bSize(b), x0 = +p[0], y0 = +p[1];
        var prev = {}, q = [];
        for (var yy = y0 - 1; yy <= y0 + s.h; yy++) for (var xx = x0 - 1; xx <= x0 + s.w; xx++) {
          var inX = xx >= x0 && xx < x0 + s.w, inY = yy >= y0 && yy < y0 + s.h, k0 = key(xx, yy);
          if (inX !== inY && roads[k0] && prev[k0] === undefined) { prev[k0] = null; q.push([xx, yy]); }
        }
        for (var i = 0; i < q.length; i++) {
          for (var d = 0; d < 4; d++) {
            var nx = q[i][0] + DX[d], ny = q[i][1] + DY[d], nk = key(nx, ny);
            if (roads[nk] && prev[nk] === undefined) { prev[nk] = key(q[i][0], q[i][1]); q.push([nx, ny]); }
          }
        }
        // とどく バスてい（となりの みちマス）
        var stops = [];
        Object.keys(buildings).sort().forEach(function (k) {
          var sb = buildings[k]; if (sb.kind !== 'busstop') return;
          var sp = k.split(','), sx = +sp[0], sy = +sp[1];
          for (var dd = 0; dd < 4; dd++) { var rk = key(sx + DX[dd], sy + DY[dd]); if (prev[rk] !== undefined) { stops.push({ k: k, road: rk }); return; } }
        });
        if (!stops.length) return null;
        bs.si = ((bs.si === undefined ? -1 : bs.si) + 1) % stops.length;
        var st = stops[bs.si], go = [];
        for (var c = st.road; c; c = prev[c]) { var cp = c.split(','); go.unshift([+cp[0] + 0.5, +cp[1] + 0.5]); }
        if (go.length < 2) go.push(go[0]);
        var back = go.slice(0, -1).reverse();
        return { path: go.concat(back), mid: go.length - 1, key: st.k };
      }
      var BUS_COLORS = ['#ffd23f', '#4cc9f0', '#8ed081', '#ff9fb2'];
      function busStation(sk) { var b = buildings[sk]; return b && isStationKind(b.kind) && !isUC(b); }
      function syncBuses() {
        // えきが なくなった／みちから はなれた バスは おわり。あたらしく みちに つながった えきには バスを だす
        buses = buses.filter(function (bs) { return busStation(bs.sk); });
        buses.forEach(function (bs) { bs.home = null; });
        var sts = roadStations();
        for (var i = 0; i < sts.length && buses.length < BUS_MAX; i++) {
          var s = sts[i];
          if (buses.some(function (bs) { return bs.sk === s.k; })) continue;
          if (!roadRouteFrom({ x: s.x, y: s.y, w: s.w, h: s.h })) continue;
          buses.push({ sk: s.k, kind: 'bus', col: BUS_COLORS[buses.length % BUS_COLORS.length], path: null, pos: 0, dwell: 1 + Math.random() * 3, last: performance.now() });
        }
      }
      function updateBuses(now) {
        if (now - busSyncAt > 2000) { busSyncAt = now; syncBuses(); }
        buses.forEach(function (bs) {
          if (!running || buildMode) { bs.last = now; return; }
          if (!bs.path) {
            bs.dwell -= Math.min(0.1, (now - bs.last) / 1000); bs.last = now;
            if (bs.dwell > 0) return;
            var p = bs.sk.split(','), sz = bSize(buildings[bs.sk]);
            // バスていが あれば じゅんばんに まわる（いって とまって もどる）。なければ とおくまで いって もどる
            var sr = busStopRoute(bs);
            if (sr) { bs.path = sr.path; bs.mid = sr.mid; bs.midDone = false; bs.midWait = 0; bs.midKey = sr.key; }
            else {
              var r = roadRouteFrom({ x: +p[0], y: +p[1], w: sz.w, h: sz.h });
              if (!r) { bs.dwell = 3; return; }
              bs.path = r.slice(1, -1); bs.mid = undefined;
            }
            bs.pos = 0; bs.t0 = now; bs.last = now; bs.waiting = false; bs.waitT = 0;
            bs.stop = bs.path[0];
            return;
          }
          // バスていで とまって いる
          if (bs.midWait > 0) {
            bs.midWait -= Math.min(0.1, (now - bs.last) / 1000); bs.last = now;
            if (bs.midWait <= 0) bs.midDone = true;
            return;
          }
          var before = bs.pos, ok = updateRoadCar(bs, now);
          if (bs.pos - before > 1.5) bs.midDone = true; // ふみきりで ひきかえした
          if (ok && bs.mid !== undefined && !bs.midDone && bs.pos >= bs.mid) {
            bs.pos = bs.mid; bs.midWait = BUS_STOP_DWELL;
            var mp = bs.path[bs.mid], si = soundPos(mp[0] - 0.5, mp[1] - 0.5); si.kind = 'bus'; notifySound('bus-stop', si); statBump('busStops'); markCar('bus');
            return;
          }
          if (!ok) { bs.stop = bs.path[bs.path.length - 1]; bs.path = null; bs.dwell = BUS_DWELL; }
        });
      }
      // バス（うえから）： いろの からだ、よこに まどの ならび、しろい やねに エアコン、まえに おおきな まど
      function drawBus(g, col, ts, o) {
        if (drawCarDesign(g, ts, 'bus', 0.1, col, o)) return;
        var L = ts * 1.18, Wd = ts * 0.42;
        topCarBase(g, ts, L, Wd, col, 'rgba(0,0,0,0.35)');
        g.fillStyle = '#35546e';
        [-1, 1].forEach(function (sy) {
          for (var i = 0; i < 6; i++) { var wx = -L * 0.4 + i * L * 0.13; g.fillRect(wx, sy > 0 ? Wd * 0.5 - ts * 0.075 : -Wd * 0.5 + ts * 0.025, L * 0.11, ts * 0.05); }
        });
        g.fillStyle = '#f4f6f8'; roundRectPath(g, -L * 0.43, -Wd * 0.3, L * 0.8, Wd * 0.6, ts * 0.05); g.fill();
        g.fillStyle = '#cdd5dc'; roundRectPath(g, -L * 0.3, -Wd * 0.2, L * 0.18, Wd * 0.4, ts * 0.03); g.fill();
        roundRectPath(g, L * 0.0, -Wd * 0.2, L * 0.14, Wd * 0.4, ts * 0.03); g.fill();
        g.fillStyle = '#35546e'; roundRectPath(g, L * 0.39, -Wd * 0.42, ts * 0.08, Wd * 0.84, ts * 0.03); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.45)'; g.fillRect(L * 0.4, -Wd * 0.3, ts * 0.02, Wd * 0.22);
        g.fillStyle = '#ffb703'; g.fillRect(L * 0.32, -Wd * 0.2, ts * 0.04, Wd * 0.4);
        topCarLights(g, ts, L, Wd);
      }
      function drawBuses(g, ts, now) {
        buses.forEach(function (bs) {
          var pos;
          if (bs.path) pos = roadCarPos(bs);
          else if (bs.stop) pos = { x: bs.stop[0], y: bs.stop[1], ang: bs.ang || 0 };
          else return;
          if (bs.path) bs.ang = pos.ang;
          var px = (pos.x - cam.x) * ts, py = (pos.y - cam.y) * ts;
          if (px < -ts * 2 || py < -ts * 2 || px > viewW + ts * 2 || py > viewH + ts * 2) return;
          g.save(); g.translate(px, py); carOrient(g, pos.ang, bs, 'bus', ts);
          drawBus(g, bs.col, ts, bs);
          g.restore();
        });
        // バスてい（えきまえの みちに 🚏 の かんばん）
        if (LOD) return;
        buses.forEach(function (bs) {
          var s0 = bs.home || (bs.home = busStopCell(bs.sk));
          if (!s0) return;
          var sx = (s0[0] + 0.86 - cam.x) * ts, sy = (s0[1] + 0.2 - cam.y) * ts;
          g.fillStyle = '#6b7780'; g.fillRect(sx - ts * 0.02, sy, ts * 0.04, ts * 0.42);
          g.fillStyle = '#ffffff'; g.beginPath(); g.arc(sx, sy, ts * 0.11, 0, 7); g.fill();
          g.strokeStyle = '#2f6fd0'; g.lineWidth = Math.max(1.5, ts * 0.04); g.stroke();
          g.fillStyle = '#2f6fd0'; g.fillRect(sx - ts * 0.06, sy - ts * 0.02, ts * 0.12, ts * 0.04);
        });
      }
      /* ---------- 🚧 みちの おしごと くるま（2026-12-01〜） ----------
         ロードローラー（みちが のびた あと）・じょせつしゃ（ゆきが つもった とき）・クレーンしゃ（こうじ ちゅうの たてもの）・
         レッカーしゃ（ふみきりの そば。ときどき）。えきから みちを はしって げんばへ いき、すこし とまって もどる。
         はしって いる あいだ、1だいずつ、90〜180びょうに 1かい だけ（ひんぱんに ならない ように）。保存しない。おかねは ふえない（えんしゅつ） */
      var WORK = {
        roller: { spd: 0.6, stay: 4, done: '🛞 みちが ぴかぴかに なったよ' },
        plow: { spd: 0.85, stay: 2, done: '❄️ ゆきを どけたよ' },
        crane: { spd: 0.8, stay: 4.5, done: '🏗️ たてものを てつだったよ' },
        tow: { spd: 1, stay: 3, done: '🛻 だいじょうぶ！' },
        truck: { spd: 0.9, stay: 3, done: '🚚 にもつを とどけたよ' },
        truck_big: { spd: 0.75, stay: 4, done: '🚛 おおきな にもつだよ' }
      };
      var workCars = [], nextWork = 0, lastRoadAt = 0, lastRoadCell = null, WORK_MIN_MS = 60000, WORK_RAND_MS = 60000, WORK_PER_KIND = 3, WORK_SPREAD = 10;
      var carDesignCache = {};
      // くるまの むき： デザイン（よこから みた え）は まわさず、ひだりへ すすむ ときは ひだりみぎを はんてん（たてに すすむ ときは まえの むき）。
      // デザインが ない ときは いままでの うえから みた え（すすむ むきに まわす）
      // くるまの けむり・ゆきしぶき（ひとつぶずつ じかんから きめる。とまって いても しごと ちゅうは でる）
      var CAR_EXHAUST = { police: [0.07, 0.62], ambulance: [0.06, 0.62], fire: [0.03, 0.58], bus: [0.04, 0.6], roller: [0.33, 0.37], plow: [0.05, 0.58], crane: [0.05, 0.58], tow: [0.04, 0.6], truck: [0.05, 0.62], truck_big: [0.78, 0.14] };
      function carFx(g, ts, kind, o) {
        var t = performance.now() / 1000, off = ((o && o.seed) || 0) * 7, i, ph, p, x, y;
        var ex = CAR_EXHAUST[kind];
        if (ex) {
          for (i = 0; i < 4; i++) {
            ph = (t * 0.9 + i / 4 + off) % 1; x = ex[0] - ph * 0.2; y = ex[1] - ph * 0.22 - (kind === 'truck_big' ? ph * 0.1 : 0);
            g.fillStyle = 'rgba(110,115,120,' + (0.4 * (1 - ph)).toFixed(3) + ')';
            g.beginPath(); g.arc((x - 0.5) * ts, (y - 0.5) * ts, ts * (0.018 + ph * 0.05), 0, 7); g.fill();
          }
        }
        // サイレンの ひかり（ランプが ひかる ほうの まわりが ぼんやり）
        var SIR = { fire: [0.85, 0.26, '#ff3b3b', '#ffb703'], police: [0.5, 0.26, '#ff3b3b', '#3a86ff'], ambulance: [0.77, 0.26, '#ff3b3b', '#ff3b3b'] }[kind];
        if (SIR) {
          var on = Math.floor(performance.now() / 180) % 2, gx = (SIR[0] - 0.5 + (on ? 0.035 : -0.035)) * ts, gy = (SIR[1] - 0.5) * ts, gr = g.createRadialGradient(gx, gy, 0, gx, gy, ts * 0.3);
          gr.addColorStop(0, SIR[2 + on] + '99'); gr.addColorStop(1, SIR[2 + on] + '00');
          g.fillStyle = gr; g.beginPath(); g.arc(gx, gy, ts * 0.3, 0, 7); g.fill();
        }
        // タイヤの つちぼこり（おもい くるま）
        if (o && !o.waiting && !(o.midWait > 0) && { roller: 1, crane: 1, truck: 1, truck_big: 1, plow: 1, bus: 1 }[kind]) {
          for (i = 0; i < 3; i++) {
            ph = (t * 1.4 + i / 3 + off) % 1;
            g.fillStyle = 'rgba(160,140,110,' + (0.35 * (1 - ph)).toFixed(3) + ')';
            g.beginPath(); g.arc((0.16 - ph * 0.14 - 0.5) * ts, (0.74 - ph * 0.08 - 0.5) * ts, ts * (0.012 + ph * 0.03), 0, 7); g.fill();
          }
        }
        if (kind === 'plow' && (snowCover > 0.15 || (o && o.kind === 'plow'))) {
          for (i = 0; i < 7; i++) {
            ph = (t * 1.6 + i / 7 + off) % 1; p = 4 * ph * (1 - ph);
            x = 0.92 + ph * 0.16 + (i % 3) * 0.015; y = 0.7 - p * 0.3 + (i % 2) * 0.02;
            g.fillStyle = 'rgba(255,255,255,' + (0.95 * (1 - ph * 0.7)).toFixed(3) + ')';
            g.beginPath(); g.arc((x - 0.5) * ts, (y - 0.5) * ts, ts * (0.014 + (i % 3) * 0.006), 0, 7); g.fill();
          }
        }
      }
      // よる ひかる くるまの いちと むき（バス・おしごと くるま・しゅつどう）。dx,dy は まえの むき
      function roadCarLights() {
        var out = [];
        function add(o, pos, kind) {
          if (!pos) return;
          var top = o.view === 'top', dx, dy;
          if (top || !designFor('car_' + kind, 1, 1, 0.1)) { dx = Math.cos(pos.ang); dy = Math.sin(pos.ang); }
          else { dx = o.fl ? -1 : 1; dy = 0; }
          out.push({ x: pos.x, y: pos.y, dx: dx, dy: dy, top: top });
        }
        buses.forEach(function (bs) { add(bs, bs.path ? roadCarPos(bs) : bs.stop ? { x: bs.stop[0], y: bs.stop[1], ang: bs.ang || 0 } : null, 'bus'); });
        workCars.forEach(function (wc) { add(wc, roadCarPos(wc), wc.kind); });
        dispatches.forEach(function (d) { add(d, d.road ? roadCarPos(d) : dispatchPos(d, easeDispatch(Math.min(1, (performance.now() - d.t0) / DISPATCH_MS))), d.kind === 'hospital' ? 'ambulance' : d.kind); });
        return out;
      }
      function carOrient(g, ang, o, kind, ts) {
        if (designFor('car_' + kind, 1, 1, 0.1)) {
          // たてに すすむ ときは うえから みた え（cartop_○○。まわす）、よこの ときは よこから みた え（ひだりは はんてん）。
          // きりかわり が ちらつかない よう、どちらとも いえない ときは まえの ままに する
          var c = Math.cos(ang), sn = Math.sin(ang), hasTop = !!designFor('cartop_' + kind, 1, 1, 0.1);
          if (hasTop && Math.abs(sn) > Math.abs(c) + 0.25) o.view = 'top'; else if (!hasTop || !o.view || Math.abs(c) > Math.abs(sn) + 0.25) o.view = 'side';
          if (o.view === 'top') g.rotate(ang);
          else {
            // はしって いる あいだは ほんの すこし うえしたに ゆれる（とまって いる ときは ゆれない）
            if (ts && !o.waiting && !(o.midWait > 0)) g.translate(0, Math.sin(performance.now() / 85 + (o.seed || 0) * 40) * ts * 0.012);
            if (Math.abs(c) > 0.05) o.fl = c < 0; if (o.fl) g.scale(-1, 1);
          }
        }
        else { g.rotate(ang); if (Math.cos(ang) < -1e-6) g.scale(1, -1); }
      }
      // くるまの デザイン（designs.js の car_○○）。あれば それで かく。むき・かたむきは よびだし がわで まわして ある（みぎむき が まえ）
      function drawCarDesign(g, ts, kind, seed, accent, o) {
        var top = !!o && o.view === 'top' && !!designFor('cartop_' + kind, 1, 1, seed || 0.1); // たてに すすむ ときは うえから みた え
        var dz = designFor((top ? 'cartop_' : 'car_') + kind, 1, 1, seed || 0.1);
        if (!dz) return false;
        if (accent) {
          var ck = (top ? 'T' : 'S') + kind + accent;
          dz = carDesignCache[ck] || (carDesignCache[ck] = Object.assign({}, dz, { slots: Object.assign({}, dz.slots, { accent: [accent] }) }));
        }
        // うごき： はしって いる／しごと ちゅう（とまって いる とき）で かわる
        var wk = !!(o && o.midWait > 0), mv = !!o && !wk && !o.waiting;
        DESIGN_ANIM = { t: performance.now() + ((o && o.seed) || 0) * 1000, move: mv, work: wk };
        drawDesign(g, -ts / 2, -ts / 2, ts, dz, seed || 0.1);
        DESIGN_ANIM = null;
        if ((mv || wk) && !top) carFx(g, ts, kind, o);
        return true;
      }
      // えき（sRect）の となりの みちから、まとの たてもの（tRect）の となりの みちまで。いって とまって おなじ みちを もどる
      function roadPathFromTo(sRect, tRect) {
        var prev = {}, q = [], i, d;
        for (var yy = sRect.y - 1; yy <= sRect.y + sRect.h; yy++) for (var xx = sRect.x - 1; xx <= sRect.x + sRect.w; xx++) {
          var inX = xx >= sRect.x && xx < sRect.x + sRect.w, inY = yy >= sRect.y && yy < sRect.y + sRect.h, k0 = key(xx, yy);
          if (inX !== inY && roads[k0] && !rails[k0] && prev[k0] === undefined) { prev[k0] = null; q.push([xx, yy]); }
        }
        var goal = null;
        function nextTo(c) {
          var inX = c[0] >= tRect.x && c[0] < tRect.x + tRect.w, inY = c[1] >= tRect.y && c[1] < tRect.y + tRect.h;
          if (inX && inY) return false;
          for (var dd = 0; dd < 4; dd++) { var ax = c[0] + DX[dd], ay = c[1] + DY[dd]; if (ax >= tRect.x && ax < tRect.x + tRect.w && ay >= tRect.y && ay < tRect.y + tRect.h) return true; }
          return false;
        }
        for (i = 0; i < q.length && !goal; i++) {
          if (nextTo(q[i])) { goal = q[i]; break; }
          for (d = 0; d < 4; d++) {
            var nx = q[i][0] + DX[d], ny = q[i][1] + DY[d], nk = key(nx, ny);
            if (roads[nk] && !rails[nk] && prev[nk] === undefined) { prev[nk] = key(q[i][0], q[i][1]); q.push([nx, ny]); }
          }
        }
        if (!goal) return null;
        var go = [];
        for (var c = key(goal[0], goal[1]); c; c = prev[c]) { var cp = c.split(','); go.unshift([+cp[0] + 0.5, +cp[1] + 0.5]); }
        if (go.length > CAR_ROUTE_MAX + 12) return null;
        var first = go[0], door = [clamp(first[0], sRect.x + 0.3, sRect.x + sRect.w - 0.3), clamp(first[1], sRect.y + 0.3, sRect.y + sRect.h - 0.3)];
        var back = go.slice(0, -1).reverse();
        return { path: [door].concat(go, back, [door]), mid: go.length };
      }
      // おなじ しゅるいの くるまが ほかに 10マス いないに いない ばしょを ゆうせん（かたよらない）
      function workFar(kind, x, y) { return !workCars.some(function (w) { return w.kind === kind && Math.abs(w.tx - x) + Math.abs(w.ty - y) <= WORK_SPREAD; }); }
      function workPickSpread(list, kind, fx, fy) { var far = list.filter(function (k) { var p = fx(k); return workFar(kind, p[0], p[1]); }); return far.length ? far : list; }
      function pickWorkTarget(now, only) {
        var c = [];
        function full(k) { return workCars.filter(function (w) { return w.kind === k; }).length >= WORK_PER_KIND; }
        if ((snowCover > 0.35 || only === 'plow') && !full('plow')) { c.push({ kind: 'plow' }); c.push({ kind: 'plow' }); }
        if (lastRoadCell && (only === 'roller' || now - lastRoadAt < 150000) && roads[key(lastRoadCell[0], lastRoadCell[1])] && !full('roller') && workFar('roller', lastRoadCell[0], lastRoadCell[1])) c.push({ kind: 'roller', t: { x: lastRoadCell[0], y: lastRoadCell[1], w: 1, h: 1 } });
        var ucs = Object.keys(buildings).filter(function (k) { return isUC(buildings[k]); });
        if (ucs.length && !full('crane')) { ucs = workPickSpread(ucs, 'crane', function (k) { var p = k.split(','); return [+p[0], +p[1]]; }); var uk = ucs[Math.floor(Math.random() * ucs.length)], up = uk.split(','), us = bSize(buildings[uk]); c.push({ kind: 'crane', t: { x: +up[0], y: +up[1], w: us.w, h: us.h } }); }
        if (crossings.length && !full('tow') && (only === 'tow' || Math.random() < 0.5)) { var crs = crossings.filter(function (x) { var q = x.k.split(','); return workFar('tow', +q[0], +q[1]); }); if (!crs.length) crs = crossings; var cr = crs[Math.floor(Math.random() * crs.length)], cq = cr.k.split(','); c.push({ kind: 'tow', t: { x: +cq[0], y: +cq[1], w: 1, h: 1 } }); }
        // おみせ・スーパーへ にもつを とどける トラック
        var shops = Object.keys(buildings).filter(function (k) { return ['pan', 'konbini', 'hanaya', 'honya', 'cake', 'ramen', 'restaurant', 'super', 'post'].indexOf(buildings[k].kind) >= 0 && !isUC(buildings[k]); });
        if (shops.length) {
          var big = Math.random() < 0.3, tk = big ? 'truck_big' : 'truck';
          if (full(tk)) { big = !big; tk = big ? 'truck_big' : 'truck'; }
          shops = workPickSpread(shops, tk, function (k) { var p = k.split(','); return [+p[0], +p[1]]; });
          var sk = shops[Math.floor(Math.random() * shops.length)], sp = sk.split(','), ss = bSize(buildings[sk]); if (buildings[sk].kind === 'super' && !full('truck_big')) { big = true; tk = 'truck_big'; }
          if (!full(tk)) c.push({ kind: tk, t: { x: +sp[0], y: +sp[1], w: ss.w, h: ss.h } });
        }
        if (only) c = c.filter(function (x) { return x.kind === only; });
        return c.length ? c[Math.floor(Math.random() * c.length)] : null;
      }
      function startWorkCar(now, only) {
        for (var tr = 0; tr < 6; tr++) if (startWorkCar1(now, only)) return true;
        return false;
      }
      function startWorkCar1(now, only) {
        var pick = pickWorkTarget(now, only);
        if (!pick) return false;
        var sts = roadStations(), best = null;
        sts.forEach(function (s) {
          var r;
          if (pick.t) r = roadPathFromTo(s, pick.t);
          else { var rr0 = roadRouteFrom(s); r = rr0 && { path: rr0, mid: Math.floor((rr0.length - 1) / 2) }; }
          if (!r) return;
          var cost = r.path.length + (pick.t ? 0 : (workFar(pick.kind, s.x, s.y) ? 0 : 200));
          if (!best || cost < best.cost) best = { r: r, s: s, cost: cost };
        });
        if (!best) return false;
        var tgx = pick.t ? pick.t.x : best.s.x, tgy = pick.t ? pick.t.y : best.s.y;
        workCars.push({ tx: tgx, ty: tgy, kind: pick.kind, path: best.r.path, mid: best.r.mid, midDone: false, midWait: 0, pos: 0, t0: now, last: now, spd: WORK[pick.kind].spd, seed: 0.1 + Math.random() * 0.8, sx: best.s.x, sy: best.s.y, waiting: false, waitT: 0 });
        statBump('workCars'); markCar(pick.kind); var wi = soundPos(best.s.x, best.s.y); wi.kind = pick.kind; notifySound('work-car', wi);
        return true;
      }
      function updateWorkCar(now) {
        if (!running || buildMode) { workCars.forEach(function (w) { w.last = now; }); return; }
        if (!nextWork) nextWork = now + 30000 + Math.random() * 40000;
        if (now >= nextWork) { nextWork = now + WORK_MIN_MS + Math.random() * WORK_RAND_MS; startWorkCar(now); }
        workCars = workCars.filter(function (w) {
          if (w.midWait > 0) {
            w.midWait -= Math.min(0.1, (now - w.last) / 1000); w.last = now;
            if (w.midWait <= 0) w.midDone = true;
            return true;
          }
          var before = w.pos, ok = updateRoadCar(w, now);
          if (w.pos - before > 1.5) w.midDone = true; // ふみきりで ひきかえした
          if (ok && !w.midDone && w.pos >= w.mid) { w.pos = w.mid; w.midWait = WORK[w.kind].stay; return true; }
          if (!ok) { showAdvice(w.sx, w.sy, WORK[w.kind].done, 'info'); return false; }
          return true;
        });
      }
      function drawWorkCar(g, ts, now) { workCars.forEach(function (w) { drawOneWorkCar(g, ts, w); }); }
      function drawOneWorkCar(g, ts, w) {
              var pos = roadCarPos(w);
        var px = (pos.x - cam.x) * ts, py = (pos.y - cam.y) * ts;
        if (px < -ts * 2 || py < -ts * 2 || px > viewW + ts * 2 || py > viewH + ts * 2) return;
        g.save(); g.translate(px, py); carOrient(g, pos.ang, w, w.kind, ts);
        if (!drawCarDesign(g, ts, w.kind, w.seed, null, w)) { topCarBase(g, ts, ts * 0.9, ts * 0.42, '#ffc300', 'rgba(0,0,0,0.35)'); topCarLights(g, ts, ts * 0.9, ts * 0.42); }
        g.restore();
      }
      // えきに となりあう みちの マス（バスてい）
      function busStopCell(sk) {
        var b = buildings[sk]; if (!b) return null;
        var p = sk.split(','), x0 = +p[0], y0 = +p[1], sz = bSize(b);
        for (var yy = y0 - 1; yy <= y0 + sz.h; yy++) for (var xx = x0 - 1; xx <= x0 + sz.w; xx++) {
          var inX = xx >= x0 && xx < x0 + sz.w, inY = yy >= y0 && yy < y0 + sz.h;
          if (inX !== inY && roads[key(xx, yy)] && !rails[key(xx, yy)]) return [xx, yy];
        }
        return null;
      }
      function drawDispatches(g, ts, now, lightsOnly) {
        dispatches.forEach(function (d) {
          var pos = d.road ? roadCarPos(d) : dispatchPos(d, easeDispatch(Math.min(1, (now - d.t0) / DISPATCH_MS)));
          var px = (pos.x - cam.x) * ts, py = (pos.y - cam.y) * ts;
          if (px < -ts * 2 || py < -ts * 2 || px > viewW + ts * 2 || py > viewH + ts * 2) return;
          if (lightsOnly) {
            // ランプの ひかり（よるの くらさの うえに かさねる）
            var col = SERVICE[d.kind].light[Math.floor(now / 180) % 2];
            var gr = g.createRadialGradient(px, py, 0, px, py, ts * 0.9);
            gr.addColorStop(0, col + '88'); gr.addColorStop(1, col + '00');
            g.fillStyle = gr; g.beginPath(); g.arc(px, py, ts * 0.9, 0, 7); g.fill();
            return;
          }
          g.save();
          g.translate(px, py);
          if (pos.out) g.globalAlpha = 0.85;
          carOrient(g, pos.ang, d, d.kind === 'hospital' ? 'ambulance' : d.kind, ts);
          drawServiceCar(g, d.kind, ts, now, d.seed, d);
          g.restore();
        });
      }
      function garageTap(x, y) {
        var gk = bldMap[key(x, y)];
        if (!gk || buildings[gk].kind !== 'garage' || isUC(buildings[gk])) return false;
        var inside = garageTrains(gk);
        if (!inside.length) { showAdvice(x, y, '🏠 しまった でんしゃが ここで やすむよ', 'info'); return true; }
        var p = gk.split(','), ax = +p[0], ay = +p[1], sz = bSize(buildings[gk]), spots = [];
        for (var yy = ay - 1; yy <= ay + sz.h; yy++) for (var xx = ax - 1; xx <= ax + sz.w; xx++) {
          var inRect = xx >= ax && xx < ax + sz.w && yy >= ay && yy < ay + sz.h;
          var corner = (xx === ax - 1 || xx === ax + sz.w) && (yy === ay - 1 || yy === ay + sz.h);
          if (!inRect && !corner && rails[key(xx, yy)]) spots.push([xx, yy]);
        }
        if (!spots.length) { showAdvice(x, y, '🛤️ せんろの よこに おくと でられるよ', 'warn'); return true; }
        var tr = inside[0];
        for (var si = 0; si < spots.length; si++) {
          if (placeTrainAt(tr, spots[si][0], spots[si][1], 0)) { sndPlace(); sndWhistle(); renderTrainDock(); saveSoon(); toast('🚃 しゅつどう！'); return true; }
        }
        showAdvice(x, y, '🛤️ せんろが ふさがっているよ', 'warn');
        return true;
      }
      function storeTrain(i) {
        var tr = trains[i];
        if (!tr || tr.parked) return;
        if (followIdx === i) stopFollow();
        tr.st = null; tr.trail = []; tr.lastSt = null; tr.parked = true; tr.stored = true;
        if (trainPlaceIdx === i) trainPlaceIdx = -1;
        renderTrainDock();
        toast(garageKeys().length ? '🏠 しゃこで やすむよ' : '🏠 しまったよ');
        sfx('train_store');
        saveSoon();
      }
      function startFollow(i) {
        followIdx = i; selTrain = i; guideIdx = i;
        // おいかけ中の したの バー（ぎゃくむき／しまう／カメラを やめる）は、わっかメニューに まとめたので ださない（2026-11-30）
        showView('mapView');
        renderTrainDock();
        var hasSw = false; for (var rk in rails) if (rails[rk].t === 'p') { hasSw = true; break; }
        if (hasSw && typeof hintsSeen === 'object' && !hintsSeen.trainsw) { toast('🔀 わかれみちを タップすると この でんしゃの みちが かわるよ'); markHint('trainsw'); }
        else toast('📷 ' + (trains[i].name || 'れっしゃ') + ' を おいかけるよ');
      }
      function stopFollow() {
        if (followIdx < 0) return;
        followIdx = -1;
        document.getElementById('followBar').hidden = true;
        renderTrainDock();
      }
      // 「カメラを やめる」ボタンは わかれみちの えらびも やめる（ドラッグで おいかけが とまった ときは えらんだ まま）
      document.getElementById('followOff').addEventListener('click', function () { stopFollow(); guideIdx = -1; });
      document.getElementById('followStore').addEventListener('click', function () { if (followIdx >= 0) storeTrain(followIdx); });
      function reverseTrain(i) {
        var tr = trains[i];
        if (!tr || !tr.st || tr.parked) { toast('✋ おやすみちゅうだよ'); return; }
        if (!swapTrainEnds(tr)) {
          var st = tr.st;
          var nf = st.to, nt = st.from;
          st.from = nf; st.to = nt;
          st.t = clamp(1 - st.t, 0.01, 0.99);
          st.stopPlan = null;
          st.plannedFor = '__turn__';
        }
        tr.st.wait = 0.15;
        sndToggle();
        toast('🔄 はんたいむきに したよ');
        saveSoon();
      }
      document.getElementById('followRev').addEventListener('click', function () {
        if (followIdx >= 0) reverseTrain(followIdx);
      });

