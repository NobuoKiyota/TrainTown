      'use strict';
      // ほぞん・きろく・IndexedDB（もとは index.html の 1つの スクリプト。じゅんばんに よむ）
      /* ---------- ほぞん ---------- */
      var SAVE_KEY = 'densha-course-v3';
      var demoMode = false; // デモ（たてもの いちらん）の あいだは なにも ほぞんしない
      function save() {
        if (tut || demoMode) return; // れんしゅう中は ほんとうの セーブに かきこまない
        try {
          var data = {
            terrain: terrain.map(function (r) { return r.join(''); }),
            growth: growth.map(function (r) { return r.map(function (v) { return Math.round(v * 20); }).join(','); }),
            rails: rails, roads: roads, buildings: buildings, decor: decor, flora: flora, landmarks: landmarks, mines: mines, workers: workers,
            trains: trains.map(function (t) { return { color: t.color, name: t.name, face: t.face, shape: t.shape, parts: t.parts, stripe: t.stripe, faceStamps: t.faceStamps, facePen: t.facePen, winShape: t.winShape || 'rect', cars: t.cars || 2, stored: !!t.stored, sw: t.sw && Object.keys(t.sw).length ? t.sw : undefined, pos: trainPosData(t), tid: t.tid }; }),
            autoGrow: autoGrow, guide: guideOn, swAuto: 1, selTrain: selTrain, money: Math.floor(money), wood: Math.floor(wood), stone: Math.floor(stone), iron: Math.floor(iron),
            cam: { x: cam.x, y: cam.y, zoom: cam.zoom }, gt: Math.floor(gameSec), at: Date.now()
          };
          localStorage.setItem(SAVE_KEY, JSON.stringify(data));
          lastSaveAt = Date.now();
          if (saveDirty) { saveDirty = false; notifySaved(true); }
        } catch (e) { if (saveDirty) { saveDirty = false; notifySaved(false); } }
      }
      var saveTimer = null;
      var saveDirty = false; // 編集が あって まだ フィードバックして いないか（定期ほぞんで 表示が チカチカしないように）
      function saveSoon() { if (demoMode) return; if (typeof autoRecMark === 'function') autoRecMark(); saveDirty = true; if (saveTimer) clearTimeout(saveTimer); saveTimer = setTimeout(save, 400); }
      // まっている ほぞんを いますぐ 実行する（画面きりかえ・アプリを とじる ときに デザインを のこすため）
      function flushSave() {
        if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
        save();
      }
      window.addEventListener('pagehide', flushSave);
      document.addEventListener('visibilitychange', function () {
        if (document.visibilityState === 'hidden') flushSave();
      });
      // ほぞん フィードバック： 編集画面の 見出し横に 「✓ ほぞんした」を しばらく みせる
      var saveStateTimer = null;
      function notifySaved(ok) {
        var els = document.querySelectorAll('[data-save-state]');
        if (!els.length) return;
        els.forEach(function (el) {
          el.textContent = ok ? '✓ ほぞんした' : 'ほぞんできなかった';
          el.classList.toggle('fail', !ok);
          el.classList.add('show');
        });
        if (saveStateTimer) clearTimeout(saveStateTimer);
        saveStateTimer = setTimeout(function () {
          els.forEach(function (el) { el.classList.remove('show'); });
        }, 4000);
      }
      function load() {
        try {
          var raw = localStorage.getItem(SAVE_KEY);
          if (!raw) return 0;
          var d = JSON.parse(raw);
          if (!d || !d.terrain || !d.trains) return 0;
          // マップの おおきさが かわったら つくりなおす（64x64 化）
          if (!validMapData(d)) return 0;
          setMapSize(d.terrain.length);
          terrain = d.terrain.map(function (r) { return r.split(''); });
          growth = (d.growth || []).map(function (r) { return r.split(',').map(function (v) { return (+v) / 20; }); });
          while (growth.length < ROWS) growth.push(new Array(COLS).fill(0));
          rails = d.rails || {}; roads = d.roads || {}; buildings = d.buildings || {}; decor = d.decor || {}; flora = d.flora || {};
          if (!d.swAuto) migrateSwitchFix();
          if (d.landmarks && d.landmarks.length) { landmarks = d.landmarks; rebuildLandmarkMap(); } else setupLandmarks();
          // ブルドーザーは 使い切りに なったので、昔の 常駐ブルドーザーは のぞく
          workers = (d.workers || []).filter(function (w) { return w.kind !== 'bulldozer'; });
          if (d.mines && d.mines.length) { mines = d.mines; rebuildMineMap(); }
          trains = d.trains.map(trainFromData);
          if (!trains.length) trains = [newTrain(TRAIN_COLORS[0], '', null)];
          selTrain = clamp(d.selTrain || 0, 0, trains.length - 1);
          money = d.money || 0; wood = d.wood || 0; stone = d.stone || 0;
          // 鉄は あたらしい しげん： ふるい セーブに なければ 50 プレゼント
          iron = typeof d.iron === 'number' ? d.iron : 50;
          autoGrow = !!d.autoGrow;
          guideOn = d.guide !== false;
          if (d.cam) cam = d.cam;
          cam.zoom = clamp(+cam.zoom || 1, minZoom(), 2.2);
          gameSec = d.gt || 0;
          migrateBuildings();
          if (!mines.length) placeMines();
          migrateWorkers();
          return d.at || 0;
        } catch (e) { return 0; }
      }

      /* ---------- きろく（スナップショット保存： じどうほぞんとは 別の 3つの スロット＋ファイル） ---------- */
      // いまの 状態まるごと（マップ・線路・建物と駅名・仲間・電車とデザイン/顔・お金と資源）を そのまま 切り取る
      function snapshotData() {
        return {
          terrain: terrain.map(function (r) { return r.join(''); }),
          growth: growth.map(function (r) { return r.map(function (v) { return Math.round(v * 20); }).join(','); }),
          rails: rails, roads: roads, buildings: buildings, decor: decor, flora: flora, landmarks: landmarks, mines: mines, workers: workers,
          trains: trains.map(function (t) { return { color: t.color, name: t.name, face: t.face, shape: t.shape, parts: t.parts, stripe: t.stripe, faceStamps: t.faceStamps, facePen: t.facePen, winShape: t.winShape || 'rect', cars: t.cars || 2, stored: !!t.stored, sw: t.sw && Object.keys(t.sw).length ? t.sw : undefined, pos: trainPosData(t), tid: t.tid }; }),
          autoGrow: autoGrow, guide: guideOn, swAuto: 1, selTrain: selTrain, money: Math.floor(money), wood: Math.floor(wood), stone: Math.floor(stone), iron: Math.floor(iron),
          cam: { x: cam.x, y: cam.y, zoom: cam.zoom }, gt: Math.floor(gameSec), at: Date.now()
        };
      }
      function deepCopy(o) { return JSON.parse(JSON.stringify(o)); }
      // 切り取った 状態を ゲームに 反映する（load() と 同じ 手順）。成功したら true
      function applySnapshotData(d) {
        try {
          if (!d || !d.terrain || !d.trains) return false;
          if (!validMapData(d)) return false;
          setMapSize(d.terrain.length);
          terrain = d.terrain.map(function (r) { return String(r).split(''); });
          growth = (d.growth || []).map(function (r) { return String(r).split(',').map(function (v) { return (+v) / 20; }); });
          while (growth.length < ROWS) growth.push(new Array(COLS).fill(0));
          rails = d.rails || {}; roads = d.roads || {}; buildings = d.buildings || {}; decor = d.decor || {}; flora = d.flora || {};
          if (!d.swAuto) migrateSwitchFix();
          if (d.landmarks && d.landmarks.length) { landmarks = d.landmarks; rebuildLandmarkMap(); } else setupLandmarks();
          workers = (d.workers || []).filter(function (w) { return w.kind !== 'bulldozer'; });
          mines = d.mines || []; rebuildMineMap();
          trains = d.trains.map(trainFromData);
          if (!trains.length) trains = [newTrain(TRAIN_COLORS[0], '', null)];
          selTrain = clamp(d.selTrain || 0, 0, trains.length - 1);
          money = d.money || 0; wood = d.wood || 0; stone = d.stone || 0;
          iron = typeof d.iron === 'number' ? d.iron : 50;
          autoGrow = !!d.autoGrow;
          guideOn = d.guide !== false;
          if (d.cam) cam = d.cam;
          cam.zoom = clamp(+cam.zoom || 1, minZoom(), 2.2);
          gameSec = d.gt || 0;
          migrateBuildings();
          if (!mines.length) placeMines();
          migrateWorkers();
          dozerJobs = [];
          return true;
        } catch (e) { return false; }
      }
      // 復元して そのまま 遊べる 状態に する： つくるモードを 終わり、カメラ追従を 切り、画面を マップに もどし、じどうほぞんにも 書き込む
      function applyAndPlay(d, doneMsg) {
        if (buildMode) exitBuild();
        if (!applySnapshotData(deepCopy(d))) { toast('もどせなかったよ'); sfx('ng'); return false; }
        stopFollow();
        floats = [];
        traceActive = false; tracePath = null;
        trainPlaceIdx = -1; trainPick = null;
        clearUndo();
        ensureTrains();
        lastShown.m = -1; lastShown.w = -1; lastShown.s = -1; lastShown.i = -1; lastShown.p = -1;
        syncHUD();
        running = true; syncRunBtn(); syncClock(); syncGrowBtn();
        renderTrainDock();
        showView('mapView');
        save();
        toast(doneMsg || '💾 もどしたよ！');
        sndBuy();
        return true;
      }

      /* ---------- IndexedDB 大容量ほぞんヘルパー（失敗時は自動でフォールバック） ---------- */
      var IDB_NAME = 'densha-town-db', IDB_STORE = 'kv', idbPromise = null;
      function openIDB() {
        if (idbPromise) return idbPromise;
        idbPromise = new Promise(function (resolve) {
          try {
            if (!window.indexedDB) { resolve(null); return; }
            var req = indexedDB.open(IDB_NAME, 1);
            req.onupgradeneeded = function (e) {
              var db = e.target.result;
              if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
            };
            req.onsuccess = function (e) { resolve(e.target.result); };
            req.onerror = function () { resolve(null); };
          } catch (e) { resolve(null); }
        });
        return idbPromise;
      }
      function idbGet(k) {
        return openIDB().then(function (db) {
          if (!db) return null;
          return new Promise(function (resolve) {
            try {
              var tx = db.transaction(IDB_STORE, 'readonly');
              var req = tx.objectStore(IDB_STORE).get(k);
              req.onsuccess = function () { resolve(req.result !== undefined ? req.result : null); };
              req.onerror = function () { resolve(null); };
            } catch (e) { resolve(null); }
          });
        });
      }
      function idbSet(k, val) {
        return openIDB().then(function (db) {
          if (!db) return false;
          return new Promise(function (resolve) {
            try {
              var tx = db.transaction(IDB_STORE, 'readwrite');
              tx.objectStore(IDB_STORE).put(val, k);
              tx.oncomplete = function () { resolve(true); };
              tx.onerror = function () { resolve(false); };
            } catch (e) { resolve(false); }
          });
        });
      }

      var SLOT_KEY = 'densha-course-slots-v1';
      var SLOT_MAX = 20;
      var slots = new Array(SLOT_MAX).fill(null);
      function loadSlots() {
        try {
          var raw = localStorage.getItem(SLOT_KEY);
          if (raw) {
            var arr = JSON.parse(raw);
            if (Array.isArray(arr)) for (var i = 0; i < Math.min(arr.length, SLOT_MAX); i++) slots[i] = arr[i] || null;
          }
        } catch (e) {}
        idbGet('slots-v2').then(function (arr) {
          if (Array.isArray(arr)) {
            for (var i = 0; i < Math.min(arr.length, SLOT_MAX); i++) {
              if (arr[i]) slots[i] = arr[i];
            }
            if (!recordModal.hidden) renderSlots();
          } else {
            // 初回は旧 localStorage の内容を IndexedDB にも移しておく
            if (slots.some(Boolean)) idbSet('slots-v2', slots);
          }
        });
      }
      function persistSlots() {
        // 大容量データは IndexedDB に保存し、localStorage には先頭3件が収まる範囲で互換バックアップ
        idbSet('slots-v2', slots).then(function (ok) {
          if (!ok) toast('⚠️ ほぞんが いっぱいかも');
        });
        try { localStorage.setItem(SLOT_KEY, JSON.stringify(slots.slice(0, 3))); } catch (e) {}
        return true;
      }
      loadSlots();

      function pad2(n) { return (n < 10 ? '0' : '') + n; }
      function fmtDateTime(ts) {
        var d = new Date(ts);
        return d.getFullYear() + '/' + pad2(d.getMonth() + 1) + '/' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
      }
      function defaultSlotName() { return fmtDateTime(Date.now()) + ' のきろく'; }
      function slotSummary(s) {
        var d = s.data || {};
        var st = 0;
        if (d.buildings) for (var k in d.buildings) { var kd = d.buildings[k].kind; if (kd === 'station' || kd === 'station_big') st++; }
        return '🚃 ' + ((d.trains || []).length) + 'だい　🚉 えき ' + st + 'つ　💰 ' + (d.money || 0);
      }

      /* かくにん モーダル（上書き・復元・削除・読み込みの 前に 必ず 出す） */
      var confirmCb = null;
      var confirmModal = document.getElementById('confirmModal');
      function askConfirm(msg, cb) {
        document.getElementById('confirmText').innerHTML = msg;
        confirmCb = cb;
        confirmModal.hidden = false;
        sfx('tap');
      }
      document.getElementById('confirmYes').addEventListener('click', function () {
        confirmModal.hidden = true;
        var cb = confirmCb; confirmCb = null;
        if (cb) cb();
      });
      document.getElementById('confirmNo').addEventListener('click', function () { confirmModal.hidden = true; confirmCb = null; });
      confirmModal.addEventListener('click', function (e) { if (e.target === confirmModal) { confirmModal.hidden = true; confirmCb = null; } });

      /* きろく モーダル */
      var recordModal = document.getElementById('recordModal');
      var slotNameModal = document.getElementById('slotNameModal');
      var slotNameInput = document.getElementById('slotNameInput');
      var pendingSlotIdx = -1;
      function renderSlots() {
        var list = document.getElementById('slotList');
        list.innerHTML = '';
        var usedCount = slots.filter(Boolean).length;
        var countInfo = document.createElement('div');
        countInfo.style.cssText = 'font-size:12px;font-weight:700;color:#5a7184;text-align:right;margin-bottom:6px;';
        countInfo.textContent = 'ほぞんちゅう： ' + usedCount + ' / ' + SLOT_MAX + ' こ';
        list.appendChild(countInfo);

        var firstEmpty = -1;
        slots.forEach(function (s, i) {
          if (!s) {
            if (firstEmpty < 0) firstEmpty = i;
            return;
          }
          var card = document.createElement('div');
          card.className = 'slot-card';
          var nm = document.createElement('div');
          nm.className = 'slot-name';
          nm.textContent = (i + 1) + '. ' + (s.name || 'きろく');
          var meta = document.createElement('div');
          meta.className = 'slot-meta';
          meta.textContent = fmtDateTime(s.savedAt || s.data.at || Date.now()) + '　' + slotSummary(s);
          var acts = document.createElement('div');
          acts.className = 'slot-actions';
          var rb = document.createElement('button');
          rb.className = 'slot-btn restore';
          rb.textContent = '▶️ もどす';
          rb.addEventListener('click', function () {
            askConfirm('「' + escapeHtml(s.name || 'きろく') + '」に もどす？<br />いまの マップは 上書きされるよ。<br />のこしたい ときは、先に べつの きろくへ ほぞんしてね', function () {
              recordModal.hidden = true;
              applyAndPlay(s.data, '💾 「' + (s.name || 'きろく') + '」に もどしたよ！');
            });
          });
          var ob = document.createElement('button');
          ob.className = 'slot-btn small';
          ob.textContent = '💾 うわがき';
          ob.addEventListener('click', function () {
            askConfirm('「' + escapeHtml(s.name || 'きろく') + '」に いまの 状態で うわがきする？<br />まえの きろくは きえるよ', function () { openSlotName(i); });
          });
          var db = document.createElement('button');
          db.className = 'slot-btn small';
          db.textContent = '🗑️ けす';
          db.addEventListener('click', function () {
            askConfirm('「' + escapeHtml(s.name || 'きろく') + '」を けす？', function () {
              slots[i] = null;
              persistSlots();
              renderSlots();
              toast('🗑️ きろくを けしたよ');
              sfx('back');
            });
          });
          acts.appendChild(rb); acts.appendChild(ob); acts.appendChild(db);
          card.appendChild(nm); card.appendChild(meta); card.appendChild(acts);
          list.appendChild(card);
        });

        if (firstEmpty >= 0) {
          var eCard = document.createElement('div');
          eCard.className = 'slot-card empty';
          var et = document.createElement('p');
          et.className = 'slot-empty-txt';
          et.textContent = 'あたらしい きろく（' + (firstEmpty + 1) + ' ばんめ）';
          var sb = document.createElement('button');
          sb.className = 'slot-btn save';
          sb.textContent = '💾 いまを ほぞん';
          (function (idx) {
            sb.addEventListener('click', function () { openSlotName(idx); });
          })(firstEmpty);
          eCard.appendChild(et); eCard.appendChild(sb);
          list.appendChild(eCard);
        }
      }
      function escapeHtml(str) {
        return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      }
      function openSlotName(i) {
        pendingSlotIdx = i;
        slotNameInput.value = defaultSlotName();
        slotNameModal.hidden = false;
        setTimeout(function () { try { slotNameInput.focus(); slotNameInput.select(); } catch (err) {} }, 60);
      }
      document.getElementById('slotNameOk').addEventListener('click', function () {
        if (pendingSlotIdx < 0) { slotNameModal.hidden = true; return; }
        var name = slotNameInput.value.trim() || defaultSlotName();
        slots[pendingSlotIdx] = { name: name, savedAt: Date.now(), data: deepCopy(snapshotData()) };
        slotNameModal.hidden = true;
        pendingSlotIdx = -1;
        if (persistSlots()) {
          renderSlots();
          toast('💾 きろくに ほぞんしたよ！');
          sndBuy();
        } else {
          toast('ほぞんできなかったよ（いっぱいかも）');
          sfx('ng');
        }
      });
      document.getElementById('slotNameCancel').addEventListener('click', function () { slotNameModal.hidden = true; pendingSlotIdx = -1; });
      slotNameModal.addEventListener('click', function (e) { if (e.target === slotNameModal) { slotNameModal.hidden = true; pendingSlotIdx = -1; } });
      slotNameInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); document.getElementById('slotNameOk').click(); }
      });

      document.getElementById('recordBtn').addEventListener('click', function () {
        flushSave();
        renderSlots();
        renderAutoRec();
        recordModal.hidden = false;
        sfx('tap');
      });
      document.getElementById('recordClose').addEventListener('click', function () { recordModal.hidden = true; });
      recordModal.addEventListener('click', function (e) { if (e.target === recordModal) recordModal.hidden = true; });

      /* ファイルへの 書き出し／読み込み（ブラウザを 変えても もどせる 保険） */
      document.getElementById('exportBtn').addEventListener('click', function () {
        try {
          var payload = { type: 'densha-course-kiroku', version: 1, name: defaultSlotName(), savedAt: Date.now(), data: snapshotData() };
          var blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
          var url = URL.createObjectURL(blob);
          var a = document.createElement('a');
          var d = new Date();
          a.href = url;
          a.download = 'densha-kiroku-' + d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()) + '-' + pad2(d.getHours()) + pad2(d.getMinutes()) + '.json';
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
          toast('⬇️ ファイルに ほぞんしたよ');
          sndBuy();
        } catch (e) { toast('ファイルに できなかったよ'); sfx('ng'); }
      });
      var importFile = document.getElementById('importFile');
      document.getElementById('importBtn').addEventListener('click', function () { importFile.click(); });
      importFile.addEventListener('change', function () {
        var f = importFile.files && importFile.files[0];
        importFile.value = '';
        if (!f) return;
        var reader = new FileReader();
        reader.onload = function () {
          var parsed = null;
          try { parsed = JSON.parse(String(reader.result || '')); } catch (e) {}
          var d = parsed && parsed.data ? parsed.data : parsed;
          if (!validMapData(d)) {
            toast('この ファイルは もどせないよ');
            sfx('ng');
            return;
          }
          askConfirm('ファイルの きろくを もどす？<br />いまの マップは 上書きされるよ。<br />のこしたい ときは、先に きろくへ ほぞんしてね', function () {
            recordModal.hidden = true;
            applyAndPlay(d, '⬆️ ファイルから もどしたよ！');
          });
        };
        reader.onerror = function () { toast('ファイルを よめなかったよ'); };
        reader.readAsText(f);
      });

      /* 文字（JSON）への 書き出し／貼り付け復元： スマホで ファイルが 保存できない・ドキュメントとして 開いてしまう 場合の 代替手段 */
      var jsonArea = document.getElementById('jsonArea');
      var jsonDone = document.getElementById('jsonDone');
      function buildJsonText() {
        var payload = { type: 'densha-course-kiroku', version: 1, name: defaultSlotName(), savedAt: Date.now(), data: snapshotData() };
        return JSON.stringify(payload);
      }
      function setJsonDone(msg) { if (jsonDone) jsonDone.textContent = msg || ''; }
      document.getElementById('jsonShowBtn').addEventListener('click', function () {
        try {
          jsonArea.value = buildJsonText();
          setJsonDone('✅ 文字を だしたよ。「コピー」を おしてね');
          setTimeout(function () { try { jsonArea.focus(); jsonArea.select(); } catch (e) {} }, 30);
          sfx('tap');
        } catch (e) { toast('文字を だせなかったよ'); sfx('ng'); }
      });
      document.getElementById('jsonCopyBtn').addEventListener('click', function () {
        try {
          if (!jsonArea.value.trim()) jsonArea.value = buildJsonText();
          jsonArea.focus();
          jsonArea.select();
          try { jsonArea.setSelectionRange(0, jsonArea.value.length); } catch (e) {}
          var done = function () {
            setJsonDone('✅ コピーしたよ！ メモや ドライブに はって のこしてね');
            toast('📋 コピーしたよ！');
            sndBuy();
          };
          var fallback = function () {
            var ok = false;
            try { ok = document.execCommand('copy'); } catch (e) {}
            if (ok) done();
            else { setJsonDone('👆 文字を ぜんぶ えらんだよ。長おしして コピーしてね'); toast('長おしで コピーしてね'); }
          };
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(jsonArea.value).then(done, fallback);
          } else fallback();
        } catch (e) { setJsonDone('👆 文字を 長おしして コピーしてね'); }
      });
      document.getElementById('jsonImportBtn').addEventListener('click', function () {
        var txt = (jsonArea.value || '').trim();
        if (!txt) { setJsonDone(''); toast('まず 文字を はりつけてね'); sfx('ng'); try { jsonArea.focus(); } catch (e) {} return; }
        var parsed = null;
        try { parsed = JSON.parse(txt); } catch (e) {}
        var d = parsed && parsed.data ? parsed.data : parsed;
        if (!validMapData(d)) {
          toast('この 文字は もどせないよ');
          setJsonDone('⚠️ もどせない 文字だよ。コピーした 文字を ぜんぶ はってね');
          sfx('ng');
          return;
        }
        askConfirm('はりつけた きろくを もどす？<br />いまの マップは 上書きされるよ。<br />のこしたい ときは、先に きろくへ ほぞんしてね', function () {
          recordModal.hidden = true;
          jsonArea.value = '';
          setJsonDone('');
          applyAndPlay(d, '⬆️ 文字から もどしたよ！');
        });
      });

      /* ---------- おと：  音の しくみは 下の sound-module スクリプトに まとめてある（tone / snd* / soundEvent / soundEnv） ---------- */

      // 音の しくみへの 通知（音の がわで エラーが おきても ゲームは とまらない）
      function notifySound(name, detail) { try { if (typeof soundEvent === 'function') soundEvent(name, detail || {}); } catch (e) {} }
      var lastEnvKey = '';
      function notifyEnvIfChanged(force) {
        try {
          var es = envState(), k = es.time + (es.rain ? '+rain' : '') + (es.snow ? '+snow' : '');
          if (!force && k === lastEnvKey) return;
          lastEnvKey = k;
          if (typeof soundEnv === 'function') soundEnv(es);
        } catch (e) {}
      }
