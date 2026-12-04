      'use strict';
      // きどう（もとは index.html の 1つの スクリプト。じゅんばんに よむ）
      /* ---------- きどう ---------- */
      var savedAt = load();
      if (!savedAt) {
        genMap();
        trains = [newTrain(TRAIN_COLORS[0], '', null)];
        money = 800; wood = 150; stone = 150; iron = 150;
        gameSec = 120; // はじめて あそぶ ときは あさ から
        save();
      } else {
        // おみやげ（上限つき・やさしい待ち）
        var elapsed = (Date.now() - savedAt) / 1000;
        if (elapsed > 120) {
          // おみやげは しげんだけ（おかねは えきに とまったときだけ ふえる）
          var gWood = Math.min(30, Math.floor(elapsed * 0.06));
          var gStone = Math.min(20, Math.floor(elapsed * 0.04));
          if (gWood + gStone > 0) {
            wood += gWood; stone += gStone;
            document.getElementById('giftText').textContent = '🪵 ' + gWood + '　🪨 ' + gStone;
            document.getElementById('giftModal').hidden = false;
          }
        }
      }
      document.getElementById('giftOk').addEventListener('click', function () {
        document.getElementById('giftModal').hidden = true;
        sndBuy(); saveSoon();
      });
      document.getElementById('giftModal').addEventListener('click', function (e) {
        if (e.target === this) { this.hidden = true; saveSoon(); }
      });
      ensureTrains();
      syncRunBtn();
      syncGrowBtn();
      notifyEnvIfChanged(true);
      syncColorRow();
      syncShapeRow();
      renderTrainDock();
      syncHUD();
      syncClock();
      fitBoard();
      window.addEventListener('resize', fitBoard);
      window.addEventListener('load', fitBoard);
      setTimeout(fitBoard, 350);
      // はじめて あそぶ とき（セーブが ない とき）だけ、れんしゅうを じどうで はじめる
      if (!savedAt) setTimeout(function () { fitBoard(); startTutorial(); }, 500);

      /* ---------- スマホ： さいしょの タップで ぜんがめん＋よこ こてい（できる 端末だけ。iPhone は「よこに してね」で あんない） ---------- */
      (function () {
        var tried = false;
        function tryLandscape() {
          if (tried) return;
          tried = true;
          try {
            var small = Math.min(screen.width, screen.height) < 600;
            if (!small || !window.matchMedia('(pointer: coarse)').matches) return;
            var el = document.documentElement;
            if (!el.requestFullscreen || !screen.orientation || !screen.orientation.lock) return;
            el.requestFullscreen({ navigationUI: 'hide' }).then(function () { return screen.orientation.lock('landscape'); }).catch(function () {});
          } catch (e) {}
        }
        document.addEventListener('pointerdown', tryLandscape, true);
      })();
      var lastTime = performance.now();
      function loop(now) {
        var dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;
        trains.forEach(function (tr) { updateTrain(tr, dt); });
        trains.forEach(function (tr) { recordTrail(tr); });
        // ブルドーザーの さぎょう（つくるモード中でも すすむ）： 終わると ものが こわれて 空き地になり、資材が 少し はいる
        for (var ji = dozerJobs.length - 1; ji >= 0; ji--) {
          var job = dozerJobs[ji];
          job.left -= dt;
          if (job.left > 0) continue;
          dozerJobs.splice(ji, 1);
          var dk3 = decor[key(job.x, job.y)];
          if (dk3) {
            delete decor[key(job.x, job.y)];
            if (dk3.kind === 'rock') { stone += 2; addFloat(job.x, job.y, '🪨+2', '#5b7a94'); }
            else if (dk3.kind === 'rock_big') { stone += 3; addFloat(job.x, job.y, '🪨+3', '#5b7a94'); }
            else if (dk3.kind === 'scrap') { iron += 2; addFloat(job.x, job.y, '🔩+2', '#5b7a94'); }
            else { wood += 2; addFloat(job.x, job.y, '🪵+2', '#8a5a33'); }
            sndErase(); sndCoin();
            syncHUD();
            saveSoon();
          }
        }
        for (var i = floats.length - 1; i >= 0; i--) {
          floats[i].life -= dt;
          if (floats[i].life <= 0) floats.splice(i, 1);
        }
        if (dpadDir) {
          camGlide = null;
          cam.x = clamp(cam.x + dpadDir.x * dt * 16, -2, COLS - 2);
          cam.y = clamp(cam.y + dpadDir.y * dt * 16, -2, ROWS - 2);
        }
        var kpv = keyPanVec();
        if (kpv.x || kpv.y) {
          // キーボードの カメラ移動： 画面の うえで おなじ はやさに なるよう ズームで わる（Shift で 2ばい）
          var kps = Math.min(60, 9 / cam.zoom) * (keyShift ? 2 : 1);
          camGlide = null;
          cam.x = clamp(cam.x + kpv.x * dt * kps, -2, COLS - 2);
          cam.y = clamp(cam.y + kpv.y * dt * kps, -2, ROWS - 2);
        }
        if (followIdx >= 0 && trains[followIdx] && trains[followIdx].st) {
          var pos = trainPosOf(trains[followIdx]);
          var ts = TILE * cam.zoom;
          cam.x = clamp(pos.x / TILE - (viewW / ts) / 2, -2, COLS - 2);
          cam.y = clamp(pos.y / TILE - (viewH / ts) / 2, -2, ROWS - 2);
        }
        if (camGlide) {
          var tsg = TILE * cam.zoom, gx = camGlide.x - viewW / tsg / 2, gy = camGlide.y - viewH / tsg / 2, gf = Math.min(1, dt * 5);
          cam.x = clamp(cam.x + (gx - cam.x) * gf, -2, COLS - 2); cam.y = clamp(cam.y + (gy - cam.y) * gf, -2, ROWS - 2);
          if (Math.abs(gx - cam.x) < 0.03 && Math.abs(gy - cam.y) < 0.03) camGlide = null;
        }
        updateCrossings(dt);
        updateSnowCover(dt);
        if (!document.getElementById('mapView').hidden) { edgeScrollStep(dt); drawBoard(now); }
        if (!document.getElementById('trainsView').hidden) drawPreview();
        requestAnimationFrame(loop);
      }
      requestAnimationFrame(loop);
      if (/[?&]demo=1/.test(location.search)) setTimeout(function () { try { demoTown(); } catch (e) { console.error(e); } }, 400);
