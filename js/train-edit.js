      'use strict';
      // ドック・でんしゃ画面・スタンプ・ずかん・かお（もとは index.html の 1つの スクリプト。じゅんばんに よむ）
      /* ---------- 画面右の でんしゃドック ---------- */
      // はしっている でんしゃを 小さく ならべる。タップ＝カメラ ON/OFF、🔧＝その でんしゃの 編集へ
      function renderTrainDock() {
        var dock = document.getElementById('trainDock');
        if (!dock) return;
        dock.innerHTML = '';
        trains.forEach(function (tr, i) {
          var item = document.createElement('div');
          item.className = 'dock-item';
          var chip = document.createElement('button');
          chip.className = 'dock-chip' + (followIdx === i ? ' on' : '') + (tr.parked ? (trainPlaceIdx === i ? ' placing' : ' parked') : '');
          chip.style.background = 'var(--panel)';
          chip.setAttribute('aria-label', (tr.name ? tr.name + ' ごう' : 'れっしゃ' + (i + 1) + 'ごう') + ' の カメラを つける／けす');
          var dcv = document.createElement('canvas');
          dcv.className = 'dock-cv'; dcv.width = 120; dcv.height = 84;
          drawTrainSide(dcv.getContext('2d'), 8, 24, 104, 38, tr);
          chip.appendChild(dcv);
          chip.addEventListener('click', function () {
            if (buildMode) exitBuild();
            // おやすみ中の でんしゃ： タップ → せんろを タップして おく（もういちど タップで やめる）
            if (tr.parked) {
              stopFollow();
              if (trainPlaceIdx === i) { trainPlaceIdx = -1; sfx('back'); }
              else if (!Object.keys(rails).length) { trainPlaceIdx = -1; toast('🛤️ さきに せんろを つくろう'); sfx('ng'); }
              else { trainPlaceIdx = i; toast('🛤️ せんろを タップしてね'); sfx('pick'); }
              renderTrainDock();
              return;
            }
            if (swPlan) endSwPlan(false);
            if (followIdx !== i) startFollow(i);
            setTimeout(function () { openTrainRing(i); }, 0);
          });
          item.appendChild(chip);
          if (tr.parked) {
            var hand = document.createElement('span');
            hand.className = 'dock-hand';
            hand.textContent = tr.stored ? '🏠' : '✋';
            item.appendChild(hand);
          }
          // ちいさい ボタン（しまう・むき・へんしゅう）は でんしゃの わっかメニューに まとめたので おかない（2026-11-30）
          if (tr.name) {
            var nm = document.createElement('span');
            nm.className = 'dock-name';
            nm.textContent = tr.name;
            item.appendChild(nm);
          }
          dock.appendChild(item);
        });
      }

      /* ---------- タブ ---------- */
      var views = ['mapView', 'trainsView', 'faceView'];
      /* でんしゃ編集の タブ（いろ／かたち／まど・りょう／スタンプ／ライン）。パネルの たかさは いつも おなじ */
      var teTab = 'color';
      // そらの どうぐを グレーの ときに おしたら、スタンプ タブへ（その どうぐも えらぶ）
      document.getElementById('teSky').addEventListener('click', function () {
        if (teTab !== 'parts') { var st = document.querySelector('#trainsView .te-tab[data-tab="parts"]'); if (st) st.click(); }
      }, true);
      document.querySelectorAll('#trainsView .te-tab').forEach(function (t) {
        t.addEventListener('click', function () {
          var tab = t.getAttribute('data-tab');
          document.querySelectorAll('#trainsView .te-tab').forEach(function (x) { x.classList.toggle('on', x === t); });
          document.querySelectorAll('#trainsView .te-pane').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-pane') === tab); });
          teTab = tab;
          document.getElementById('teSky').classList.toggle('dim', tab !== 'parts');
          if (tab !== 'parts') returnStampHold();
          sfx('tap');
        });
      });
      // プレビューを ステージに あわせて 680:400 で いっぱいに（CSS だけだと たかさが きまらない ことが あったので JS で）
      function fitPreview() {
        var st = document.getElementById('previewStage'), cv = document.getElementById('preview');
        if (!st || !cv || document.getElementById('trainsView').hidden) return;
        var w = st.clientWidth, h = st.clientHeight;
        if (w < 10 || h < 10) return;
        var cw = Math.min(w, h * 680 / 400);
        cv.style.width = Math.floor(cw) + 'px'; cv.style.height = Math.floor(cw * 400 / 680) + 'px';
        var sky = document.getElementById('teSky');
        if (sky) { sky.style.left = (cv.offsetLeft + 10) + 'px'; sky.style.top = (cv.offsetTop + 10) + 'px'; }
      }
      window.addEventListener('resize', fitPreview);
      function showView(id) {
        var prevView = views.filter(function (v) { return !document.getElementById(v).hidden; })[0];
        if ((prevView === 'trainsView' || prevView === 'faceView') && id !== prevView) { try { autoZukan(); } catch (e) {} }
        closeInspect();
        if (id !== 'mapView') { closeTrainMenu(); closeTrainRing(); endSwPlan(false); }
        flushSave(); // 画面を かえる前に 編集中の デザインを 確実に ほぞんする
        if (id !== 'mapView' && buildMode) exitBuild();
        views.forEach(function (v) { document.getElementById(v).hidden = v !== id; });
        notifySound('view', { id: id });
        document.querySelectorAll('.vnav-btn').forEach(function (t) { t.classList.toggle('on', t.getAttribute('data-view') === id); });
        if (id === 'trainsView') { drawPreview(); renderTrainList(); syncColorRow(); syncShapeRow(); requestAnimationFrame(fitPreview); setTimeout(fitPreview, 60); }
        if (id === 'faceView') openFaceEditor();
        if (id === 'mapView') fitBoard();
        window.scrollTo(0, 0);
      }
      document.querySelectorAll('.vnav-btn').forEach(function (t) {
        t.addEventListener('click', function () { showView(t.getAttribute('data-view')); });
      });

      /* ---------- でんしゃ画面 ---------- */
      var preview = document.getElementById('preview');
      var pvCtx = preview.getContext('2d');
      function curTrain() { return trains[selTrain] || trains[0]; }
      var PV = { x: 60, y: 120, w: 560, h: 168 };
      function drawPreview() {
        var tr = curTrain(); if (!tr) return;
        var g = pvCtx, W = preview.width, H = preview.height;
        g.clearRect(0, 0, W, H);
        g.fillStyle = '#bfe6ff'; roundRectPath(g, 0, 0, W, H, 24); g.fill();
        g.fillStyle = '#8ed081'; g.fillRect(0, H * 0.78, W, H * 0.22);
        g.strokeStyle = '#7d8590'; g.lineWidth = 6;
        g.beginPath(); g.moveTo(0, H * 0.82); g.lineTo(W, H * 0.82); g.stroke();
        g.beginPath(); g.moveTo(0, H * 0.9); g.lineTo(W, H * 0.9); g.stroke();
        g.strokeStyle = '#a97c50'; g.lineWidth = 8;
        for (var i = 0; i < 9; i++) { var tx = 20 + i * 80; g.beginPath(); g.moveTo(tx, H * 0.79); g.lineTo(tx, H * 0.93); g.stroke(); }
        // 編集画面も マップと 同じ 側面デザインで えがく
        drawTrainSide(g, PV.x, PV.y, PV.w, PV.h, tr);
        if (tr.name) {
          g.font = '800 38px "Mochiy Pop One", sans-serif';
          var tw = g.measureText(tr.name).width;
          // しんかんせんは 顔が 後ろ（左）に あるので、なまえは 真ん中へ ずらして 顔に かさならないように
          var nameX = isBulletLike(tr.shape || 'normal') ? PV.x + PV.w * 0.30 : PV.x + 16;
          g.fillStyle = 'rgba(255,255,255,0.88)';
          roundRectPath(g, nameX, PV.y + PV.h * 0.58, tw + 28, 52, 12); g.fill();
          g.fillStyle = '#23405a'; g.textAlign = 'center'; g.textBaseline = 'middle';
          g.fillText(tr.name, nameX + (tw + 28) / 2, PV.y + PV.h * 0.58 + 27);
        }
        drawStampOverlay(g, tr);
      }
      var colorRow = document.getElementById('colorRow');
      TRAIN_COLORS.forEach(function (col) {
        var b = document.createElement('button');
        b.className = 'cbtn';
        b.style.background = col;
        b.setAttribute('aria-label', 'でんしゃの いろ');
        b.addEventListener('click', function () {
          curTrain().color = col;
          syncColorRow(); syncShapeRow(); drawPreview(); renderTrainList();
          sfx('tap');
          saveSoon();
        });
        colorRow.appendChild(b);
      });
      function syncColorRow() {
        var tr = curTrain(); if (!tr) return;
        colorRow.querySelectorAll('.cbtn').forEach(function (x, i) { x.classList.toggle('on', TRAIN_COLORS[i] === tr.color); });
        nameInput.value = tr.name || '';
      }
      /* ---------- かたち えらび ---------- */
      var TRAIN_SHAPES = [
        { id: 'normal', label: 'ふつう' },
        { id: 'round', label: 'まるい' },
        { id: 'square', label: 'しかくい' },
        { id: 'bullet', label: 'しんかんせん' },
        { id: 'longnose', label: 'ロングノーズ' },
        { id: 'duck', label: 'かものはし' },
        { id: 'roundnose', label: 'まるはな' },
        { id: 'retro', label: 'レトロ' },
        { id: 'tram', label: 'ろめん' },
        { id: 'sl', label: 'SL' }
      ];
      var shapeRow = document.getElementById('shapeRow');
      TRAIN_SHAPES.forEach(function (sh) {
        var b = document.createElement('button');
        b.className = 'shape-btn';
        b.setAttribute('aria-label', 'かたち ' + sh.label);
        var cv = document.createElement('canvas');
        cv.width = 96; cv.height = 50;
        var lb = document.createElement('span');
        lb.textContent = sh.label;
        b.appendChild(cv); b.appendChild(lb);
        b.addEventListener('click', function () {
          returnStampHold();
          curTrain().shape = sh.id;
          syncShapeRow(); syncStampMode(); drawPreview(); renderTrainDock();
          sfx('tap');
          saveSoon();
        });
        shapeRow.appendChild(b);
      });
      function drawShapeThumb(cv, shape, color) {
        var g = cv.getContext('2d');
        g.clearRect(0, 0, cv.width, cv.height);
        g.fillStyle = color;
        bodyPath(g, 8, 14, 80, 26, shape); g.fill();
        g.lineWidth = 2; g.strokeStyle = 'rgba(0,0,0,0.25)'; g.stroke();
        drawShapeExtras(g, 8, 14, 80, 26, shape, color);
        g.fillStyle = '#fff8ec';
        if (shape === 'sl') roundRectPath(g, 70, 22, 16, 16, 4);
        else roundRectPath(g, isBulletLike(shape) ? 10 : 65, 17, 18, 20, 4);
        g.fill();
        g.strokeStyle = 'rgba(0,0,0,0.2)'; g.lineWidth = 1.5; g.stroke();
        if (shape === 'bullet') {
          // しんかんせんの 鼻には デフォルトの 前面デザイン（顔は 後ろ＝左）— 本体と 同じ 描画で しめす
          drawBulletNose(g, 8, 14, 80, 26);
        } else if (isBulletLike(shape)) drawNoseDesign(g, 8, 14, 80, 26, shape);
        g.fillStyle = '#37474f';
        [24, 62].forEach(function (wx) { g.beginPath(); g.arc(wx, 41, 5, 0, 7); g.fill(); });
      }
      function syncShapeRow() {
        var tr = curTrain(); if (!tr) return;
        shapeRow.querySelectorAll('.shape-btn').forEach(function (b, i) {
          b.classList.toggle('on', TRAIN_SHAPES[i].id === tr.shape);
          var cv = b.querySelector('canvas');
          if (cv) drawShapeThumb(cv, TRAIN_SHAPES[i].id, tr.color);
        });
        syncStripeRow();
        syncWinCarsRow();
      }
      /* ---------- まどの かたち／りょうすう ---------- */
      document.querySelectorAll('.win-shape').forEach(function (b) {
        b.addEventListener('click', function () {
          var tr = curTrain(); if (!tr) return;
          tr.winShape = normWinShape(b.getAttribute('data-win'));
          syncWinCarsRow(); drawPreview(); renderTrainDock(); renderTrainList();
          sfx('tap');
          saveSoon();
        });
      });
      document.querySelectorAll('.cars-btn').forEach(function (b) {
        b.addEventListener('click', function () {
          var tr = curTrain(); if (!tr) return;
          tr.cars = normCars(b.getAttribute('data-cars'));
          syncWinCarsRow();
          sfx('cars');
          saveSoon();
        });
      });
      function syncWinCarsRow() {
        var tr = curTrain(); if (!tr) return;
        document.querySelectorAll('.win-shape').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-win') === normWinShape(tr.winShape)); });
        document.querySelectorAll('.cars-btn').forEach(function (x) { x.classList.toggle('on', +x.getAttribute('data-cars') === normCars(tr.cars)); });
      }
      /* ---------- よこライン（本数・かたち・いろ） ---------- */
      var stripeColorRow = document.getElementById('stripeColorRow');
      STRIPE_COLORS.forEach(function (col) {
        var b = document.createElement('button');
        b.className = 'cbtn small';
        b.style.background = col;
        b.setAttribute('aria-label', 'ラインの いろ');
        b.addEventListener('click', function () {
          var tr = curTrain(); if (!tr) return;
          tr.stripe = normalizeStripe(tr.stripe);
          tr.stripe.color = col;
          if (tr.stripe.n === 0) tr.stripe.n = 1;
          syncStripeRow(); drawPreview(); renderTrainDock();
          sfx('tap');
          saveSoon();
        });
        stripeColorRow.appendChild(b);
      });
      document.querySelectorAll('.stripe-count').forEach(function (b) {
        b.addEventListener('click', function () {
          var tr = curTrain(); if (!tr) return;
          tr.stripe = normalizeStripe(tr.stripe);
          tr.stripe.n = +b.getAttribute('data-n');
          syncStripeRow(); drawPreview(); renderTrainDock();
          sfx('tap');
          saveSoon();
        });
      });
      document.querySelectorAll('.stripe-shape').forEach(function (b) {
        b.addEventListener('click', function () {
          var tr = curTrain(); if (!tr) return;
          tr.stripe = normalizeStripe(tr.stripe);
          tr.stripe.shape = b.getAttribute('data-shape');
          if (tr.stripe.n === 0) tr.stripe.n = 1;
          syncStripeRow(); drawPreview(); renderTrainDock();
          sfx('tap');
          saveSoon();
        });
      });
      document.querySelectorAll('.stripe-width').forEach(function (b) {
        b.addEventListener('click', function () {
          var tr = curTrain(); if (!tr) return;
          tr.stripe = normalizeStripe(tr.stripe);
          tr.stripe.w = +b.getAttribute('data-w');
          if (tr.stripe.n === 0) tr.stripe.n = 1;
          syncStripeRow(); drawPreview(); renderTrainDock();
          sfx('tap');
          saveSoon();
        });
      });
      function syncStripeRow() {
        var tr = curTrain(); if (!tr || !stripeColorRow) return;
        var st = normalizeStripe(tr.stripe);
        document.querySelectorAll('.stripe-count').forEach(function (x) { x.classList.toggle('on', +x.getAttribute('data-n') === st.n); });
        document.querySelectorAll('.stripe-shape').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-shape') === st.shape); });
        document.querySelectorAll('.stripe-width').forEach(function (x) { x.classList.toggle('on', +x.getAttribute('data-w') === st.w); });
        stripeColorRow.querySelectorAll('.cbtn').forEach(function (x, i) { x.classList.toggle('on', STRIPE_COLORS[i] === st.color); });
      }
      /* ---------- スタンプ（まど・ドア・しゃりん・パンタグラフを グリッドに そろえて ぺたっ） ---------- */
      var stampTool = 'win';
      /* ---------- スタンプの どうぐ分け： 🖊️かく／✋うごかす／けしゴム＝けす を 明確に わける ---------- */
      var stampMode = 'add';
      var STAMP_HINTS = {
        add: '🖊️ えらんで でんしゃに かこう',
        move: '✋ スタンプを もって うごかそう',
        erase: '🧽 けしたい スタンプを タップ'
      };
      function syncStampMode() {
        document.querySelectorAll('#stampModeRow .stamp-mode').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-smode') === stampMode); });
        document.getElementById('stampRow').classList.toggle('dim', stampMode !== 'add');
        var hint = STAMP_HINTS[stampMode];
        var tr = curTrain();
        if (tr && isBulletLike(tr.shape || 'normal') && stampMode === 'add') hint += '（かおは うしろ）';
        document.getElementById('stampHint').textContent = hint;
      }
      document.querySelectorAll('#stampModeRow .stamp-mode').forEach(function (b) {
        b.addEventListener('click', function () {
          returnStampHold();
          stampMode = b.getAttribute('data-smode');
          syncStampMode();
          sfx('tap');
          drawPreview();
        });
      });
      syncStampMode();
      /* ---------- スタンプの うごかし（おいた スタンプを もちあげて 好きな ばしょへ） ---------- */
      var stampHeld = null;  // もちあげ中の スタンプ {type, origPos:{x,y}|null（あたらしい）, origIdx}
      var stampDrag = null;  // ドラッグ中 {id, sx, sy, moved}
      var stampGhost = null; // もっている スタンプの 表示位置（プレビュー座標）
      function returnStampHold() {
        if (!stampHeld) return;
        var tr = curTrain();
        if (tr && stampHeld.origPos) {
          var arr = tr.parts[stampHeld.type];
          arr.splice(Math.min(stampHeld.origIdx, arr.length), 0, stampHeld.origPos);
        }
        stampHeld = null; stampDrag = null; stampGhost = null;
      }
      function commitStampHold(fx, fy) {
        var tr = curTrain(); if (!tr || !stampHeld) return;
        var sp = snapStampPos(fx, fy);
        var pos = { x: Math.round(sp.x * 1000) / 1000, y: Math.round(sp.y * 1000) / 1000 };
        var arr = tr.parts[stampHeld.type];
        if (stampHeld.origPos) arr.splice(Math.min(stampHeld.origIdx, arr.length), 0, pos);
        else arr.push(pos);
        stampHeld = null; stampGhost = null;
      }
      function hitPlacedStamp(tr, fx, fy) {
        var best = null, bd = 56;
        ['win', 'door', 'wheel', 'roof'].forEach(function (tp) {
          if (!tr.parts[tp]) return;
          tr.parts[tp].forEach(function (p, idx) {
            var d = Math.hypot((fx - p.x) * PV.w, (fy - p.y) * PV.h);
            if (d < bd) { bd = d; best = { type: tp, idx: idx, pos: p }; }
          });
        });
        return best;
      }
      var stampHover = null;  // マウスで さしている ばしょ（🖊️かく の とき、かく まえに 半透明で みせる）
      function drawStampOverlay(g, tr) {
        if (!stampHeld) {
          if (stampHover && stampMode === 'add' && teTab === 'parts' && ['win', 'door', 'wheel', 'roof'].indexOf(stampTool) >= 0) drawStampGhost(g, tr, stampTool, stampHover, 0.5);
          return;
        }
        // かおの まど（おけない エリア）を 点線で しめす。しんかんせんは 鼻の 前面デザインの エリアも しめす
        g.save();
        var fr = stampBlockRect(tr.shape || 'normal');
        g.strokeStyle = 'rgba(239,93,122,0.55)'; g.lineWidth = 3; g.setLineDash([8, 6]);
        g.strokeRect(PV.x + fr.x0 * PV.w, PV.y + fr.y0 * PV.h, (fr.x1 - fr.x0) * PV.w, (fr.y1 - fr.y0) * PV.h);
        if (isBulletLike(tr.shape || 'normal')) {
          var nb2 = noseBlockRect(tr.shape);
          g.strokeRect(PV.x + nb2.x0 * PV.w, PV.y + nb2.y0 * PV.h, (nb2.x1 - nb2.x0) * PV.w, (nb2.y1 - nb2.y0) * PV.h);
        }
        g.restore();
        // あたらしく かく ものは はなすまで 半透明（かりの え）。うごかしている ものは こく
        if (stampGhost) drawStampGhost(g, tr, stampHeld.type, stampGhost, stampHeld.origPos ? 0.9 : 0.55);
      }
      // ゴーストも グリッドに スナップした 位置で みせる（おける ばしょが そのまま わかる）
      function drawStampGhost(g, tr, type, at, alpha) {
        var sp = snapStampPos((at.x - PV.x) / PV.w, (at.y - PV.y) / PV.h);
        var ok = stampPosOK(tr, type, sp.x, sp.y);
        var spPx = PV.x + sp.x * PV.w, spPy = PV.y + sp.y * PV.h;
        g.save();
        g.globalAlpha = ok ? alpha : alpha * 0.6;
        drawOneStamp(g, PV.x, PV.y, PV.w, PV.h, type, { x: sp.x, y: sp.y }, tr.winShape);
        g.globalAlpha = 1;
        g.strokeStyle = ok ? 'rgba(47,191,113,0.9)' : 'rgba(239,93,122,0.9)';
        g.lineWidth = 4; g.setLineDash([8, 6]);
        g.beginPath(); g.arc(spPx, spPy, 42, 0, 7); g.stroke();
        if (!ok) { g.setLineDash([]); g.lineWidth = 5; g.beginPath(); g.moveTo(spPx - 14, spPy - 14); g.lineTo(spPx + 14, spPy + 14); g.moveTo(spPx + 14, spPy - 14); g.lineTo(spPx - 14, spPy + 14); g.stroke(); }
        g.restore();
      }
      document.querySelectorAll('#stampRow .stamp-tool').forEach(function (b) {
        b.addEventListener('click', function () {
          returnStampHold();
          stampTool = b.getAttribute('data-stamp-tool');
          document.querySelectorAll('#stampRow .stamp-tool').forEach(function (x) { x.classList.toggle('on', x === b); });
          sfx('tap');
          drawPreview();
        });
      });
      preview.addEventListener('pointerdown', function (e) {
        var tr = curTrain(); if (!tr) return;
        if (typeof teTab === 'string' && teTab !== 'parts') { sfx('back'); return; }
        var rect = preview.getBoundingClientRect();
        var px = (e.clientX - rect.left) * preview.width / rect.width;
        var py = (e.clientY - rect.top) * preview.height / rect.height;
        var fx = (px - PV.x) / PV.w, fy = (py - PV.y) / PV.h;
        // もちあげ中の スタンプが あるときは、タップした ばしょに おく（タップで うごかす）。位置は グリッドに スナップ
        if (stampHeld) {
          var spT = snapStampPos(fx, fy);
          if (stampPosOK(tr, stampHeld.type, spT.x, spT.y)) {
            commitStampHold(spT.x, spT.y);
            sfx('pick');
            drawPreview(); renderTrainDock(); saveSoon();
          } else if (stampHeld.origPos && Math.hypot((fx - stampHeld.origPos.x) * PV.w, (fy - stampHeld.origPos.y) * PV.h) < 56) {
            returnStampHold();
            sfx('back');
            drawPreview(); renderTrainDock();
          } else {
            toast('そこには おけないよ');
            sfx('ng');
          }
          return;
        }
        if (stampMode === 'erase') {
          var hitE = hitPlacedStamp(tr, fx, fy);
          if (hitE) {
            tr.parts[hitE.type].splice(hitE.idx, 1);
            sndErase();
            drawPreview(); renderTrainDock(); saveSoon();
          }
          return;
        }
        var hit = hitPlacedStamp(tr, fx, fy);
        if (stampMode === 'move') {
          // ✋ うごかす： おいてある スタンプを タップしたら もちあげる（そのまま ドラッグでも、タップ→タップでも うごかせる）
          if (hit) {
            tr.parts[hit.type].splice(hit.idx, 1);
            stampHeld = { type: hit.type, origPos: hit.pos, origIdx: hit.idx };
            stampDrag = { id: e.pointerId, sx: px, sy: py, moved: false };
            stampGhost = { x: px, y: py };
            try { preview.setPointerCapture(e.pointerId); } catch (err) {}
            sfx('ok');
            drawPreview(); renderTrainDock();
          }
          return;
        }
        // 🖊️ つける モードで おいてある スタンプを さわったら、うごかし方を おしえる（まちがえて もちあげない）
        if (hit) {
          toast('うごかす ときは ✋ うごかす を えらんでね');
          sfx('back');
          return;
        }
        // あたらしい スタンプ： タップした ばしょに おく（そのまま ドラッグでも うごかせる）
        if (['win', 'door', 'wheel', 'roof'].indexOf(stampTool) < 0) return;
        if (!tr.parts[stampTool]) tr.parts[stampTool] = [];
        if (tr.parts[stampTool].length >= STAMP_MAX[stampTool]) { toast('いっぱいだよ'); sfx('ng'); return; }
        stampHover = null;
        stampHeld = { type: stampTool, origPos: null, origIdx: -1 };
        stampDrag = { id: e.pointerId, sx: px, sy: py, moved: false };
        stampGhost = { x: px, y: py };
        try { preview.setPointerCapture(e.pointerId); } catch (err) {}
        sfx('tap');
        drawPreview();
      });
      preview.addEventListener('pointermove', function (e) {
        if (!stampDrag && e.pointerType === 'mouse' && !stampHeld) {
          var rH = preview.getBoundingClientRect();
          var nh = stampMode === 'add' && teTab === 'parts' ? { x: (e.clientX - rH.left) * preview.width / rH.width, y: (e.clientY - rH.top) * preview.height / rH.height } : null;
          if (nh || stampHover) { stampHover = nh; drawPreview(); }
          return;
        }
        if (!stampDrag || e.pointerId !== stampDrag.id) return;
        var rect = preview.getBoundingClientRect();
        var px = (e.clientX - rect.left) * preview.width / rect.width;
        var py = (e.clientY - rect.top) * preview.height / rect.height;
        stampGhost = { x: px, y: py };
        if (Math.hypot(px - stampDrag.sx, py - stampDrag.sy) > 14) stampDrag.moved = true;
        drawPreview();
      });
      function endStampDrag(e) {
        if (!stampDrag || (e && e.pointerId !== stampDrag.id)) return;
        var wasMoved = stampDrag.moved;
        stampDrag = null;
        var tr = curTrain();
        if (!tr || !stampHeld) { drawPreview(); return; }
        if (wasMoved && stampGhost) {
          var spE = snapStampPos((stampGhost.x - PV.x) / PV.w, (stampGhost.y - PV.y) / PV.h);
          if (stampPosOK(tr, stampHeld.type, spE.x, spE.y)) {
            commitStampHold(spE.x, spE.y);
            sfx('pick');
            renderTrainDock(); saveSoon();
          } else {
            // おけない ばしょで はなしたら、もとの ばしょへ もどす（あたらしい スタンプは きえる）
            returnStampHold();
            sfx('back');
            toast('そこには おけないよ');
            renderTrainDock();
          }
          drawPreview();
        } else if (stampHeld.origPos) {
          // タップだけ（ドラッグなし）で もちあげた ときは、つぎの タップで おく モードのまま
          toast('うごかしたい ばしょを タップしてね');
          drawPreview();
        } else if (stampGhost) {
          // タップで あたらしい スタンプを かいた（おけない ばしょなら やめる）
          var spA = snapStampPos((stampGhost.x - PV.x) / PV.w, (stampGhost.y - PV.y) / PV.h);
          if (stampPosOK(tr, stampHeld.type, spA.x, spA.y)) {
            commitStampHold(spA.x, spA.y);
            sfx('pick');
            renderTrainDock(); saveSoon();
          } else {
            returnStampHold();
            toast('そこには おけないよ'); sfx('ng');
          }
          drawPreview();
        }
      }
      preview.addEventListener('pointerup', endStampDrag);
      preview.addEventListener('pointerleave', function () { if (stampHover) { stampHover = null; drawPreview(); } });
      preview.addEventListener('pointercancel', endStampDrag);
      var nameInput = document.getElementById('nameInput');
      nameInput.addEventListener('input', function () {
        curTrain().name = nameInput.value;
        renderTrainList();
        saveSoon();
      });
      nameInput.addEventListener('blur', flushSave);
      function renderTrainList() {
        var list = document.getElementById('trainList');
        list.innerHTML = '';
        trains.forEach(function (tr, i) {
          var row = document.createElement('div');
          row.className = 'train-item' + (i === selTrain ? ' on' : '');
          var sw = document.createElement('canvas');
          sw.className = 'swatch-cv'; sw.width = 132; sw.height = 84;
          drawTrainSide(sw.getContext('2d'), 10, 26, 112, 42, tr);
          var nm = document.createElement('span');
          nm.className = 'tname';
          nm.textContent = (tr.name ? tr.name + ' ごう' : 'れっしゃ' + (i + 1) + 'ごう');
          row.setAttribute('role', 'button'); row.tabIndex = 0;
          row.addEventListener('click', function () { returnStampHold(); selTrain = i; syncColorRow(); syncShapeRow(); syncStampMode(); drawPreview(); renderTrainList(); sfx('tap'); });
          row.appendChild(sw); row.appendChild(nm);
          list.appendChild(row);
        });
        document.getElementById('buyTrainBtn').style.opacity = trains.length >= trainCap() || !canPay(COSTS.train) ? 0.5 : 1;
        renderTrainDock();
      }
      // かうボタンの すぐ よこに 出す ガイド（かえない りゆうと、つぎに やること）
      var buyGuideT = 0;
      function buyGuide(icon, big, small) {
        var b = document.getElementById('buyTrainBtn'), r = b.getBoundingClientRect(), el = document.getElementById('buyGuide');
        if (!el) { el = document.createElement('div'); el.id = 'buyGuide'; el.style.cssText = 'position:fixed;z-index:60;background:#fff;color:#1d3557;border:3px solid #ef4444;border-radius:14px;padding:8px 12px;font:700 15px/1.3 sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.35);max-width:270px;pointer-events:none'; document.body.appendChild(el); }
        el.innerHTML = '<span style="font-size:26px;vertical-align:middle">' + icon + '</span> ' + big + (small ? '<br><span style="font-size:13px;color:#475569">' + small + '</span>' : '');
        el.style.display = 'block'; el.style.left = Math.max(6, r.left) + 'px'; el.style.top = Math.max(6, r.top - el.offsetHeight - 10) + 'px';
        clearTimeout(buyGuideT); buyGuideT = setTimeout(function () { el.style.display = 'none'; }, 4500);
        sfx('ng');
      }
      document.getElementById('buyTrainBtn').addEventListener('click', function () {
        if (trains.length >= trainCap()) {
          if (garageCount() < GARAGE_MAX) buyGuide('🚃🏠', 'さきに しゃこを つくろう', 'まちの「たてもの」で しゃこを おくと でんしゃが 2だい ふやせるよ');
          else buyGuide('🚃', 'でんしゃは ' + TRAIN_HARD_MAX + ' だいまでだよ', '');
          return;
        }
        if (!Object.keys(rails).length) { buyGuide('🛤️', 'まず せんろを ひこう', ''); return; }
        if (!canPay(COSTS.train)) { buyGuide('💰', 'おかねが たりないよ', 'でんしゃを はしらせて ためよう'); return; }
        pay(COSTS.train);
        var tr = newTrain(TRAIN_COLORS[trains.length % TRAIN_COLORS.length], '', null);
        trains.push(tr);
        selTrain = trains.length - 1;
        spawnTrain(tr, selTrain);
        sndBuy();
        toast('🚃 あたらしい でんしゃが きたよ！');
        syncColorRow(); syncShapeRow(); drawPreview(); renderTrainList();
        saveSoon();
      });

      /* ---------- でんしゃ ずかん ＆ かお ずかん（ほかの マップでも つかえる ほぞん・よみこみ） ---------- */
      var TRAIN_CAT_KEY = 'densha-train-catalog-v1';
      var FACE_CAT_KEY = 'densha-face-catalog-v1';
      var trainCatalog = [];
      var faceCatalog = [];

      function loadCatalogs() {
        try {
          var tc = JSON.parse(localStorage.getItem(TRAIN_CAT_KEY) || 'null');
          if (Array.isArray(tc)) trainCatalog = tc;
        } catch (e) {}
        try {
          var fc = JSON.parse(localStorage.getItem(FACE_CAT_KEY) || 'null');
          if (Array.isArray(fc)) faceCatalog = fc;
        } catch (e) {}
        idbGet('train-catalog-v1').then(function (arr) {
          if (Array.isArray(arr) && arr.length >= trainCatalog.length) {
            trainCatalog = arr;
            if (!document.getElementById('trainLibModal').hidden) renderTrainLib();
          } else if (trainCatalog.length) {
            idbSet('train-catalog-v1', trainCatalog);
          }
        });
        idbGet('face-catalog-v1').then(function (arr) {
          if (Array.isArray(arr) && arr.length >= faceCatalog.length) {
            faceCatalog = arr;
            if (!document.getElementById('faceLibModal').hidden) renderFaceLib();
          } else if (faceCatalog.length) {
            idbSet('face-catalog-v1', faceCatalog);
          }
        });
      }
      function persistTrainCatalog() {
        idbSet('train-catalog-v1', trainCatalog);
        try { localStorage.setItem(TRAIN_CAT_KEY, JSON.stringify(trainCatalog)); } catch (e) {}
      }
      function persistFaceCatalog() {
        idbSet('face-catalog-v1', faceCatalog);
        try { localStorage.setItem(FACE_CAT_KEY, JSON.stringify(faceCatalog)); } catch (e) {}
      }
      loadCatalogs();

      function snapshotTrainDesign(tr) {
        return {
          id: 'tr_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
          name: tr.name || 'れっしゃ',
          savedAt: Date.now(),
          color: tr.color,
          shape: tr.shape || 'normal',
          winShape: tr.winShape || 'rect',
          cars: tr.cars || 2,
          parts: deepCopy(normalizeParts(tr.parts)),
          stripe: deepCopy(normalizeStripe(tr.stripe)),
          face: tr.face || defaultFaceURL(),
          faceStamps: Array.isArray(tr.faceStamps) ? deepCopy(tr.faceStamps) : null,
          facePen: tr.facePen || null
        };
      }

      function applyTrainDesign(tr, item) {
        tr.color = item.color || TRAIN_COLORS[0];
        tr.shape = item.shape || 'normal';
        tr.winShape = item.winShape || 'rect';
        tr.cars = item.cars || 2;
        tr.parts = normalizeParts(deepCopy(item.parts));
        tr.stripe = normalizeStripe(deepCopy(item.stripe));
        tr.face = item.face || defaultFaceURL();
        tr.faceCv = makeFaceCanvas(tr.face);
        tr.faceStamps = Array.isArray(item.faceStamps) ? deepCopy(item.faceStamps) : null;
        tr.facePen = item.facePen || null;
        if (item.name) tr.name = String(item.name).slice(0, 10);
      }

      // でんしゃの がめん・かおの がめんを とじた ときに、ずかんに ない デザインを じどうで いれる（同じ ものは いれない）。
      // じどうの ものは 50こまで、ふるい ものから けす。じぶんで いれた ものは けさない
      var AUTO_ZUKAN_MAX = 50;
      function designSig(o) { return JSON.stringify([o.color, o.shape || 'normal', o.winShape || 'rect', o.cars || 2, o.parts, o.stripe, o.face || null, o.faceStamps || null, o.facePen || null]); }
      function autoZukan() {
        if (tut) return;
        var sigs = {}, added = 0;
        trainCatalog.forEach(function (it) { sigs[designSig(it)] = 1; });
        trains.forEach(function (tr) {
          var sn = snapshotTrainDesign(tr), sg = designSig(sn);
          if (sigs[sg]) return;
          sigs[sg] = 1; sn.auto = true; trainCatalog.unshift(sn); added++;
        });
        if (!added) return;
        var cnt = 0;
        for (var i = 0; i < trainCatalog.length; i++) if (trainCatalog[i].auto && ++cnt > AUTO_ZUKAN_MAX) { trainCatalog.splice(i, 1); i--; }
        persistTrainCatalog();
      }
      function renderTrainLib() {
        var list = document.getElementById('trainLibList');
        list.innerHTML = '';
        if (!trainCatalog.length) {
          var emp = document.createElement('p');
          emp.style.cssText = 'text-align:center;color:#5a7184;padding:18px 8px;font-weight:700;';
          emp.textContent = 'まだ ずかんに ないよ。「📚 ずかんに ほぞん」で いれてね！';
          list.appendChild(emp);
          return;
        }
        trainCatalog.forEach(function (item, idx) {
          var card = document.createElement('div');
          card.className = 'slot-card';
          var top = document.createElement('div');
          top.style.cssText = 'display:flex;align-items:center;gap:10px;';
          var cv = document.createElement('canvas');
          cv.width = 140; cv.height = 60;
          cv.style.cssText = 'background:#bfe6ff;border-radius:10px;flex:none;';
          var dummy = {
            color: item.color, shape: item.shape || 'normal', winShape: item.winShape || 'rect',
            parts: normalizeParts(item.parts), stripe: normalizeStripe(item.stripe),
            faceCv: makeFaceCanvas(item.face || defaultFaceURL())
          };
          drawTrainSide(cv.getContext('2d'), 8, 12, 124, 38, dummy);
          var info = document.createElement('div');
          info.style.cssText = 'flex:1;min-width:0;';
          if (item.auto) { var ab = document.createElement('div'); ab.textContent = '⏱️ じどう'; ab.style.cssText = 'font-size:11px;color:#6a5acd;font-weight:800;'; info.appendChild(ab); }
          var nm = document.createElement('div');
          nm.className = 'slot-name';
          nm.textContent = item.name || 'れっしゃ';
          var meta = document.createElement('div');
          meta.className = 'slot-meta';
          meta.textContent = (item.cars || 2) + 'りょう　' + fmtDateTime(item.savedAt || Date.now());
          info.appendChild(nm); info.appendChild(meta);
          top.appendChild(cv); top.appendChild(info);

          var acts = document.createElement('div');
          acts.className = 'slot-actions';
          var bApply = document.createElement('button');
          bApply.className = 'slot-btn restore';
          bApply.textContent = '🎨 このかたちに する';
          bApply.addEventListener('click', function () {
            var tr = curTrain();
            if (!tr) return;
            applyTrainDesign(tr, item);
            document.getElementById('trainLibModal').hidden = true;
            syncColorRow(); syncShapeRow(); syncStampMode(); drawPreview(); renderTrainList();
            saveSoon();
            sndBuy();
            toast('🎨 ずかんの でんしゃに したよ！');
          });
          var bAdd = document.createElement('button');
          bAdd.className = 'slot-btn save';
          bAdd.textContent = '➕ ふやす（💰1500）';
          bAdd.addEventListener('click', function () {
            if (trains.length >= trainCap()) { trainCapMsg(); return; }
            if (!Object.keys(rails).length) { toast('まず レールを おいてね'); return; }
            if (!canPay(COSTS.train)) { cantMsg(COSTS.train, { el: bAdd }); return; }
            pay(COSTS.train);
            var ntr = newTrain(item.color || TRAIN_COLORS[0], item.name || '', item.face, item.shape, item.parts, item.stripe, item.faceStamps, item.facePen);
            ntr.winShape = item.winShape || 'rect';
            ntr.cars = item.cars || 2;
            trains.push(ntr);
            selTrain = trains.length - 1;
            spawnTrain(ntr, selTrain);
            document.getElementById('trainLibModal').hidden = true;
            syncColorRow(); syncShapeRow(); drawPreview(); renderTrainList();
            saveSoon();
            sndBuy();
            toast('🚃 ずかんから でんしゃが きたよ！');
          });
          var bDel = document.createElement('button');
          bDel.className = 'slot-btn small';
          bDel.textContent = '🗑️';
          bDel.addEventListener('click', function () {
            askConfirm('「' + escapeHtml(item.name || 'れっしゃ') + '」を ずかんから けす？', function () {
              trainCatalog.splice(idx, 1);
              persistTrainCatalog();
              renderTrainLib();
              toast('🗑️ ずかんから けしたよ');
            });
          });
          acts.appendChild(bApply); acts.appendChild(bAdd); acts.appendChild(bDel);
          card.appendChild(top); card.appendChild(acts);
          list.appendChild(card);
        });
      }

      document.getElementById('saveTrainLibBtn').addEventListener('click', function () {
        flushSave();
        var tr = curTrain();
        if (!tr) return;
        trainCatalog.unshift(snapshotTrainDesign(tr));
        persistTrainCatalog();
        sndBuy();
        toast('📚 でんしゃ ずかんに ほぞんしたよ！');
      });
      document.getElementById('openTrainLibBtn').addEventListener('click', function () {
        renderTrainLib();
        document.getElementById('trainLibModal').hidden = false;
        sfx('tap');
      });
      document.getElementById('trainLibClose').addEventListener('click', function () { document.getElementById('trainLibModal').hidden = true; });
      document.getElementById('trainLibModal').addEventListener('click', function (e) { if (e.target === this) this.hidden = true; });

      document.getElementById('trainLibExportBtn').addEventListener('click', function () {
        try {
          var payload = { type: 'densha-train-catalog', version: 1, savedAt: Date.now(), items: trainCatalog };
          var blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
          var url = URL.createObjectURL(blob);
          var a = document.createElement('a');
          a.href = url; a.download = 'densha-zukan.json';
          document.body.appendChild(a); a.click(); document.body.removeChild(a);
          setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
          toast('⬇️ でんしゃ ずかんを 書き出したよ！');
        } catch (e) { toast('書き出せなかったよ'); }
      });
      document.getElementById('trainLibImportBtn').addEventListener('click', function () {
        document.getElementById('trainLibFile').value = '';
        document.getElementById('trainLibFile').click();
      });
      document.getElementById('trainLibFile').addEventListener('change', function (e) {
        var f = e.target.files && e.target.files[0]; if (!f) return;
        var rd = new FileReader();
        rd.onload = function () {
          try {
            var o = JSON.parse(rd.result);
            var arr = (o && o.type === 'densha-train-catalog' && Array.isArray(o.items)) ? o.items : (Array.isArray(o) ? o : null);
            if (!arr) { toast('でんしゃ ずかんの ファイルじゃないみたい'); return; }
            trainCatalog = arr.concat(trainCatalog);
            persistTrainCatalog();
            renderTrainLib();
            sndBuy();
            toast('⬆️ でんしゃ ずかんに ' + arr.length + ' だい いれたよ！');
          } catch (err) { toast('よみこめなかったよ'); }
        };
        rd.readAsText(f);
      });

      /* ---------- かお ずかん ---------- */
      function renderFaceLib() {
        var list = document.getElementById('faceLibList');
        list.innerHTML = '';
        if (!faceCatalog.length) {
          var emp = document.createElement('p');
          emp.style.cssText = 'grid-column:1/-1;text-align:center;color:#5a7184;padding:18px 8px;font-weight:700;';
          emp.textContent = 'まだ かおが ないよ。「📚 かおを ずかんに ほぞん」で いれてね！';
          list.appendChild(emp);
          return;
        }
        faceCatalog.forEach(function (item, idx) {
          var card = document.createElement('div');
          card.className = 'slot-card';
          card.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px;';
          var img = document.createElement('img');
          img.src = item.face || defaultFaceURL();
          img.alt = item.name || 'かお';
          img.style.cssText = 'width:84px;height:84px;border-radius:16px;border:2px solid #cbd5e1;object-fit:cover;background:#fff8ec;';
          var nm = document.createElement('div');
          nm.className = 'slot-name';
          nm.style.fontSize = '13px';
          nm.textContent = item.name || 'かお';
          var acts = document.createElement('div');
          acts.style.cssText = 'display:flex;gap:4px;width:100%;';
          var bUse = document.createElement('button');
          bUse.className = 'slot-btn restore';
          bUse.style.cssText = 'flex:1;padding:6px 4px;font-size:12px;';
          bUse.textContent = '😊 つかう';
          bUse.addEventListener('click', function () {
            var tr = curTrain();
            if (!tr) return;
            tr.face = item.face || defaultFaceURL();
            tr.faceCv = makeFaceCanvas(tr.face);
            tr.faceStamps = Array.isArray(item.faceStamps) ? deepCopy(item.faceStamps) : null;
            tr.facePen = item.facePen || null;
            document.getElementById('faceLibModal').hidden = true;
            openFaceEditor();
            drawPreview(); renderTrainDock(); saveSoon();
            sndBuy();
            toast('😊 かおを よみこんだよ！');
          });
          var bDel = document.createElement('button');
          bDel.className = 'slot-btn small';
          bDel.style.cssText = 'padding:6px 8px;font-size:12px;';
          bDel.textContent = '🗑️';
          bDel.addEventListener('click', function () {
            askConfirm('この かおを ずかんから けす？', function () {
              faceCatalog.splice(idx, 1);
              persistFaceCatalog();
              renderFaceLib();
              toast('🗑️ かおを けしたよ');
            });
          });
          acts.appendChild(bUse); acts.appendChild(bDel);
          card.appendChild(img); card.appendChild(nm); card.appendChild(acts);
          list.appendChild(card);
        });
      }

      document.getElementById('saveFaceLibBtn').addEventListener('click', function () {
        var tr = curTrain();
        if (!tr) return;
        commitFace();
        faceCatalog.unshift({
          id: 'fc_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
          name: (tr.name ? tr.name + ' のかお' : 'かお ' + (faceCatalog.length + 1)),
          savedAt: Date.now(),
          face: tr.face || defaultFaceURL(),
          faceStamps: Array.isArray(tr.faceStamps) ? deepCopy(tr.faceStamps) : null,
          facePen: tr.facePen || null
        });
        persistFaceCatalog();
        sndBuy();
        toast('📚 かおを ずかんに ほぞんしたよ！');
      });
      document.getElementById('openFaceLibBtn').addEventListener('click', function () {
        renderFaceLib();
        document.getElementById('faceLibModal').hidden = false;
        sfx('tap');
      });
      document.getElementById('faceLibClose').addEventListener('click', function () { document.getElementById('faceLibModal').hidden = true; });
      document.getElementById('faceLibModal').addEventListener('click', function (e) { if (e.target === this) this.hidden = true; });

      document.getElementById('faceLibExportBtn').addEventListener('click', function () {
        try {
          var payload = { type: 'densha-face-catalog', version: 1, savedAt: Date.now(), items: faceCatalog };
          var blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
          var url = URL.createObjectURL(blob);
          var a = document.createElement('a');
          a.href = url; a.download = 'kao-zukan.json';
          document.body.appendChild(a); a.click(); document.body.removeChild(a);
          setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
          toast('⬇️ かお ずかんを 書き出したよ！');
        } catch (e) { toast('書き出せなかったよ'); }
      });
      document.getElementById('faceLibImportBtn').addEventListener('click', function () {
        document.getElementById('faceLibFile').value = '';
        document.getElementById('faceLibFile').click();
      });
      document.getElementById('faceLibFile').addEventListener('change', function (e) {
        var f = e.target.files && e.target.files[0]; if (!f) return;
        var rd = new FileReader();
        rd.onload = function () {
          try {
            var o = JSON.parse(rd.result);
            var arr = (o && o.type === 'densha-face-catalog' && Array.isArray(o.items)) ? o.items : (Array.isArray(o) ? o : null);
            if (!arr) { toast('かお ずかんの ファイルじゃないみたい'); return; }
            faceCatalog = arr.concat(faceCatalog);
            persistFaceCatalog();
            renderFaceLib();
            sndBuy();
            toast('⬆️ かお ずかんに ' + arr.length + ' こ いれたよ！');
          } catch (err) { toast('よみこめなかったよ'); }
        };
        rd.readAsText(f);
      });

      /* ---------- かおをかく ---------- */
      // 顔は 2つの 層で もつ： ペンで かいた 層（とうめいキャンバス）と、スタンプの 層（オブジェクトの 配列）。
      // スタンプは 焼き付けず、置いた後も 選択・移動・拡大縮小・削除が できる。保存時は 2層を かさねて 1枚に する
      var faceCanvas = document.getElementById('face');
      var fctx = faceCanvas.getContext('2d');
      var undoStack = [];
      var FACE_BG = '#fff8ec';
      var penCv = document.createElement('canvas');
      penCv.width = 360; penCv.height = 360;
      var pctx = penCv.getContext('2d');
      var faceStamps = [];      // {kind, x, y, s} いま 編集中の スタンプ
      var selStampIdx = -1;
      // スタンプの 当たり判定・選択わくの 大きさ（scale=1 のとき・360キャンバス座標）。dy は わくの 中心の ずれ
      var FACE_STAMP_SIZE = {
        eye: { w: 56, h: 80 }, eyes: { w: 92, h: 56 }, eyehappy: { w: 62, h: 42 },
        mouth: { w: 72, h: 40 }, mouthopen: { w: 48, h: 66 }, mouthcat: { w: 62, h: 34 },
        cheek: { w: 48, h: 34 }, star: { w: 62, h: 62 }, heart: { w: 78, h: 56 },
        mascotbase: { w: 274, h: 318, dy: -26 },
        faceround: { w: 274, h: 270 }, plate: { w: 288, h: 268 },
        realeye: { w: 62, h: 50 }, brow: { w: 64, h: 28 }, nose: { w: 32, h: 26 }, smile: { w: 70, h: 44 },
        bigeye: { w: 92, h: 108 }, grin: { w: 100, h: 64 }
      };
      function stampBBox(st) {
        var sz = FACE_STAMP_SIZE[st.kind] || { w: 80, h: 80 };
        return { w: sz.w * st.s, h: sz.h * st.s, dy: (sz.dy || 0) * st.s };
      }
      function clearFaceCanvas() {
        fctx.fillStyle = FACE_BG;
        fctx.fillRect(0, 0, faceCanvas.width, faceCanvas.height);
      }
      function renderFace() {
        clearFaceCanvas();
        fctx.drawImage(penCv, 0, 0);
        faceStamps.forEach(function (st) { drawStampAt(fctx, st.kind, st.x, st.y, st.s, st.c); });
        if (selStampIdx >= 0 && faceStamps[selStampIdx]) {
          var st = faceStamps[selStampIdx], b = stampBBox(st);
          fctx.save();
          fctx.strokeStyle = '#ff8a3d'; fctx.lineWidth = 5; fctx.setLineDash([12, 8]);
          roundRectPath(fctx, st.x - b.w / 2 - 7, st.y + b.dy - b.h / 2 - 7, b.w + 14, b.h + 14, 14);
          fctx.stroke();
          fctx.restore();
        }
        document.getElementById('faceSelRow').hidden = !(selStampIdx >= 0 && faceStamps[selStampIdx]);
      }
      function openFaceEditor() {
        var tr = curTrain(); if (!tr) return;
        document.getElementById('faceTrainName').textContent = tr.name ? tr.name + ' ごう' : 'れっしゃ';
        undoStack = [];
        selStampIdx = -1;
        dragStamp = null; drawing = false;
        pctx.clearRect(0, 0, 360, 360);
        if (Array.isArray(tr.faceStamps)) {
          faceStamps = tr.faceStamps.map(function (st) { return { kind: st.kind, x: st.x, y: st.y, s: st.s || 1, c: st.c }; });
          if (tr.facePen) {
            var img = new Image();
            img.onload = function () { pctx.clearRect(0, 0, 360, 360); pctx.drawImage(img, 0, 0); renderFace(); };
            img.src = tr.facePen;
          }
        } else {
          // ふるい 顔（1枚に 焼き付いている）は ペンの 層として よみこむ（スタンプは あとから 追加できる）
          faceStamps = [];
          try { pctx.drawImage(tr.faceCv, 0, 0); } catch (e) {}
        }
        renderFace();
      }
      function commitFace() {
        var tr = curTrain(); if (!tr) return;
        // 選択わくは 保存しない： わくなしで かき直してから 1枚に かさねる
        var keepSel = selStampIdx;
        selStampIdx = -1;
        renderFace();
        var c = tr.faceCv.getContext('2d');
        c.fillStyle = FACE_BG; c.fillRect(0, 0, 360, 360);
        c.drawImage(faceCanvas, 0, 0);
        try { tr.face = faceCanvas.toDataURL('image/png'); } catch (e) { tr.face = null; }
        tr.faceStamps = faceStamps.map(function (st) { return { kind: st.kind, x: st.x, y: st.y, s: st.s, c: st.c }; });
        try { tr.facePen = penCv.toDataURL('image/png'); } catch (e) { tr.facePen = null; }
        selStampIdx = keepSel;
        renderFace();
        renderTrainDock();
        saveSoon();
      }
      function pushUndo() {
        try {
          undoStack.push({ p: penCv.toDataURL('image/png'), s: JSON.stringify(faceStamps) });
          if (undoStack.length > 20) undoStack.shift();
        } catch (e) {}
      }
      var PEN_COLORS = ['#23405a', '#e63946', '#f4842b', '#ffd23f', '#3fa34d', '#4361ee', '#ff70a6'];
      var penColor = PEN_COLORS[0];
      var drawMode = 'pen';
      var penRow = document.getElementById('penRow');
      PEN_COLORS.forEach(function (col) {
        var b = document.createElement('button');
        b.className = 'pbtn' + (col === penColor ? ' on' : '');
        b.style.background = col;
        b.setAttribute('aria-label', 'ペンの いろ');
        b.addEventListener('click', function () {
          // ✋うごかす で スタンプを えらんでいるときは、その スタンプの いろを かえる（ペンには もどらない）
          if (drawMode === 'move' && selStampIdx >= 0 && faceStamps[selStampIdx]) {
            pushUndo();
            faceStamps[selStampIdx].c = col;
            penColor = col;
            penRow.querySelectorAll('.pbtn').forEach(function (x) { x.classList.toggle('on', x === b); });
            sfx('pick');
            renderFace();
            commitFace();
            return;
          }
          penColor = col;
          if (drawMode !== 'pen' && drawMode.indexOf('stamp:') !== 0) setMode('pen');
          penRow.querySelectorAll('.pbtn').forEach(function (x) { x.classList.toggle('on', x === b); });
        });
        penRow.appendChild(b);
      });
      function setMode(m) {
        drawMode = m;
        document.querySelectorAll('.sbtn.mode').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-mode') === m); });
        document.querySelectorAll('.sbtn.stamp').forEach(function (x) { x.classList.toggle('on', m === 'stamp:' + x.getAttribute('data-stamp')); });
      }
      document.querySelectorAll('.sbtn.mode').forEach(function (b) {
        b.addEventListener('click', function () { setMode(b.getAttribute('data-mode')); });
      });
      document.querySelectorAll('.sbtn.stamp').forEach(function (b) {
        b.addEventListener('click', function () { setMode('stamp:' + b.getAttribute('data-stamp')); sfx('pick'); });
      });
      document.getElementById('faceClearBtn').addEventListener('click', function () {
        pushUndo();
        pctx.clearRect(0, 0, 360, 360);
        faceStamps = []; selStampIdx = -1;
        renderFace();
        sndErase(); commitFace();
      });
      [['facePresetLoco', presetLocoFace], ['facePresetGenki', presetGenkiFace]].forEach(function (pp) {
        document.getElementById(pp[0]).addEventListener('click', function () {
          pushUndo();
          pctx.clearRect(0, 0, 360, 360);
          faceStamps = pp[1]();
          selStampIdx = -1;
          renderFace();
          sfx('pick');
          commitFace();
        });
      });
      document.getElementById('facePresetBtn').addEventListener('click', function () {
        // プリセットは スタンプの 組み立て： 呼び出した後も 1つずつ うごかしたり 大きさを かえられる
        pushUndo();
        pctx.clearRect(0, 0, 360, 360);
        faceStamps = presetFaceStamps();
        selStampIdx = -1;
        renderFace();
        sfx('pick');
        commitFace();
      });
      document.getElementById('faceUndoBtn').addEventListener('click', function () {
        var prev = undoStack.pop();
        if (!prev) return;
        try { faceStamps = JSON.parse(prev.s); } catch (e) { faceStamps = []; }
        selStampIdx = -1; dragStamp = null; drawing = false;
        var img = new Image();
        img.onload = function () { pctx.clearRect(0, 0, 360, 360); pctx.drawImage(img, 0, 0); renderFace(); commitFace(); };
        img.src = prev.p;
        sfx('back');
      });
      function scaleSelStamp(f) {
        if (selStampIdx < 0 || !faceStamps[selStampIdx]) return;
        pushUndo();
        var st = faceStamps[selStampIdx];
        st.s = clamp(Math.round(st.s * f * 100) / 100, 0.35, 3);
        sfx(f > 1 ? 'up' : 'down');
        renderFace();
        commitFace();
      }
      document.getElementById('faceBiggerBtn').addEventListener('click', function () { scaleSelStamp(1.25); });
      document.getElementById('faceSmallerBtn').addEventListener('click', function () { scaleSelStamp(0.8); });
      document.getElementById('faceDelBtn').addEventListener('click', function () {
        if (selStampIdx < 0 || !faceStamps[selStampIdx]) return;
        pushUndo();
        faceStamps.splice(selStampIdx, 1);
        selStampIdx = -1;
        sndErase();
        renderFace();
        commitFace();
      });
      // デフォルト／プリセットの マスコット顔を スタンプの 組み立てで あらわす（土台＋目×2＋口）
      // きかんしゃがお： まるい かお・まゆ・ひとの ような め・はな・にっこり くち・ほっぺ
      function presetLocoFace() {
        return [
          { kind: 'faceround', x: 180, y: 185, s: 1 },
          { kind: 'brow', x: 130, y: 122, s: 0.95 }, { kind: 'brow', x: 230, y: 122, s: 0.95 },
          { kind: 'realeye', x: 130, y: 158, s: 1.05 }, { kind: 'realeye', x: 230, y: 158, s: 1.05 },
          { kind: 'nose', x: 180, y: 200, s: 1 },
          { kind: 'cheek', x: 108, y: 222, s: 0.7 }, { kind: 'cheek', x: 252, y: 222, s: 0.7 },
          { kind: 'smile', x: 180, y: 245, s: 1.15 }
        ];
      }
      // げんきがお： まえの いた・おおきな め・おおきく ひらいた くち
      function presetGenkiFace() {
        return [
          { kind: 'plate', x: 180, y: 186, s: 1 },
          { kind: 'bigeye', x: 126, y: 148, s: 1.1 }, { kind: 'bigeye', x: 234, y: 148, s: 1.1 },
          { kind: 'grin', x: 180, y: 258, s: 1.15 }
        ];
      }
      function presetFaceStamps() {
        return [
          { kind: 'mascotbase', x: 180, y: 198, s: 1 },
          { kind: 'eye', x: 139, y: 191, s: 0.95 },
          { kind: 'eye', x: 221, y: 191, s: 0.95 },
          { kind: 'mouth', x: 180, y: 248, s: 1 }
        ];
      }
      // スタンプだけを 1枚に かいた 顔画像（あたらしい でんしゃの デフォルト顔用）
      function bakeFaceURL(stamps) {
        var cv = document.createElement('canvas');
        cv.width = 360; cv.height = 360;
        var c = cv.getContext('2d');
        c.fillStyle = FACE_BG; c.fillRect(0, 0, 360, 360);
        (stamps || []).forEach(function (st) { drawStampAt(c, st.kind, st.x, st.y, st.s || 1, st.c); });
        try { return cv.toDataURL('image/png'); } catch (e) { return null; }
      }
      // スタンプの デフォルトの いろ（しゅるいごと）。あとから ●パレットで かえられる
      function stampDefaultColor(kind) {
        return kind === 'cheek' ? '#ff8ca0' : kind === 'star' ? '#ffd23f' : kind === 'heart' ? '#ff70a6' : kind === 'mascotbase' ? '#3fae4a'
          : kind === 'faceround' ? '#c9ced3' : kind === 'plate' ? '#7ed957' : kind === 'realeye' ? '#3d6a8c' : kind === 'brow' ? '#4a3728'
          : kind === 'nose' ? '#aeb5bc' : kind === 'smile' ? '#5a2a2a' : kind === 'bigeye' ? '#4361ee' : kind === 'grin' ? '#3a1a1a' : '#23405a';
      }
      function drawStampAt(g, kind, x, y, scale, color) {
        // 目と口は 小さく 表示されても わかるように 大きく・太く えがく
        var s = (kind === 'cheek' || kind === 'star' || kind === 'heart') ? 54 * scale : 88 * scale;
        var ink = color || stampDefaultColor(kind);
        g.save(); g.translate(x, y);
        if (kind === 'mascotbase') {
          // マスコットの 土台： しょっかく＋みどりの あたま＋しろい かお（目と口は べつの スタンプ）
          var u = 137 * scale;
          function ell2(cx, cy, rx, ry, col) { g.fillStyle = col; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.fill(); }
          g.strokeStyle = ink; g.lineWidth = u * 0.08; g.lineCap = 'round';
          g.beginPath(); g.moveTo(-u * 0.26, -u * 0.85); g.quadraticCurveTo(-u * 0.36, -u * 1.10, -u * 0.55, -u * 1.18); g.stroke();
          g.beginPath(); g.moveTo(u * 0.26, -u * 0.85); g.quadraticCurveTo(u * 0.36, -u * 1.10, u * 0.55, -u * 1.18); g.stroke();
          ell2(-u * 0.55, -u * 1.21, u * 0.145, u * 0.145, '#e63946');
          ell2(u * 0.55, -u * 1.21, u * 0.145, u * 0.145, '#e63946');
          ell2(0, 0, u, u * 0.97, ink);
          ell2(0, u * 0.13, u * 0.79, u * 0.74, '#ffffff');
        } else if (kind === 'faceround') {
          // まるい かお（きかんしゃの まえに ついた かお）： ふちが すこし こく、ひだりうえが あかるい
          var u2 = 137 * scale;
          g.fillStyle = ink; g.beginPath(); g.ellipse(0, 0, u2, u2 * 0.98, 0, 0, 7); g.fill();
          g.fillStyle = 'rgba(255,255,255,0.28)'; g.beginPath(); g.ellipse(-u2 * 0.22, -u2 * 0.3, u2 * 0.6, u2 * 0.45, -0.4, 0, 7); g.fill();
          g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = u2 * 0.05; g.beginPath(); g.ellipse(0, 0, u2 * 0.97, u2 * 0.95, 0, 0, 7); g.stroke();
        } else if (kind === 'plate') {
          // まえの いた（かおの だい）： かどの まるい いた と ボルト
          var u3 = 137 * scale;
          g.fillStyle = ink; roundRectPath(g, -u3 * 1.05, -u3 * 0.97, u3 * 2.1, u3 * 1.95, u3 * 0.32); g.fill();
          g.fillStyle = 'rgba(255,255,255,0.25)'; roundRectPath(g, -u3 * 0.95, -u3 * 0.88, u3 * 1.9, u3 * 0.35, u3 * 0.2); g.fill();
          g.strokeStyle = 'rgba(0,0,0,0.22)'; g.lineWidth = u3 * 0.04; roundRectPath(g, -u3 * 1.03, -u3 * 0.95, u3 * 2.06, u3 * 1.91, u3 * 0.3); g.stroke();
          g.fillStyle = 'rgba(0,0,0,0.25)';
          [[-0.85, -0.75], [0.85, -0.75], [-0.85, 0.78], [0.85, 0.78]].forEach(function (b) { g.beginPath(); g.arc(u3 * b[0], u3 * b[1], u3 * 0.05, 0, 7); g.fill(); });
        } else if (kind === 'realeye') {
          // ひとの ような め： しろめ・くろめ（いろ）・ひとみ・ひかり・うわまぶた
          g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(0, 0, s * 0.34, s * 0.27, 0, 0, 7); g.fill();
          g.strokeStyle = '#2a2a2a'; g.lineWidth = s * 0.035; g.stroke();
          g.save(); g.beginPath(); g.ellipse(0, 0, s * 0.34, s * 0.27, 0, 0, 7); g.clip();
          g.fillStyle = ink; g.beginPath(); g.arc(s * 0.02, s * 0.03, s * 0.19, 0, 7); g.fill();
          g.fillStyle = '#111'; g.beginPath(); g.arc(s * 0.02, s * 0.03, s * 0.09, 0, 7); g.fill();
          g.fillStyle = '#fff'; g.beginPath(); g.arc(s * 0.08, -s * 0.04, s * 0.05, 0, 7); g.fill();
          g.restore();
          g.strokeStyle = '#2a2a2a'; g.lineWidth = s * 0.06; g.lineCap = 'round';
          g.beginPath(); g.ellipse(0, s * 0.02, s * 0.36, s * 0.3, 0, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
        } else if (kind === 'brow') {
          g.strokeStyle = ink; g.lineWidth = s * 0.11; g.lineCap = 'round';
          g.beginPath(); g.moveTo(-s * 0.32, s * 0.08); g.quadraticCurveTo(0, -s * 0.16, s * 0.32, s * 0.06); g.stroke();
        } else if (kind === 'nose') {
          g.fillStyle = ink; g.beginPath(); g.ellipse(0, 0, s * 0.17, s * 0.13, 0, 0, 7); g.fill();
          g.fillStyle = 'rgba(255,255,255,0.4)'; g.beginPath(); g.arc(-s * 0.05, -s * 0.04, s * 0.05, 0, 7); g.fill();
        } else if (kind === 'smile') {
          // にっこり わらう くち（すこし ひらいて はが みえる）
          g.fillStyle = ink;
          g.beginPath(); g.moveTo(-s * 0.38, -s * 0.06); g.quadraticCurveTo(0, s * 0.46, s * 0.38, -s * 0.06); g.quadraticCurveTo(0, s * 0.12, -s * 0.38, -s * 0.06); g.fill();
          g.fillStyle = '#ffffff';
          g.beginPath(); g.moveTo(-s * 0.26, s * 0.03); g.quadraticCurveTo(0, s * 0.16, s * 0.26, s * 0.03); g.quadraticCurveTo(0, s * 0.1, -s * 0.26, s * 0.03); g.fill();
          g.strokeStyle = ink; g.lineWidth = s * 0.04; g.lineCap = 'round';
          g.beginPath(); g.moveTo(-s * 0.44, -s * 0.1); g.lineTo(-s * 0.36, -s * 0.04); g.moveTo(s * 0.44, -s * 0.1); g.lineTo(s * 0.36, -s * 0.04); g.stroke();
        } else if (kind === 'bigeye') {
          // おおきな め（げんきな アニメふう）： ふとい ふち・おおきな くろめ（いろ）・ひかり 2つ
          var e2 = s * 1.25;
          g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(0, 0, e2 * 0.34, e2 * 0.4, 0, 0, 7); g.fill();
          g.strokeStyle = '#1d1d1d'; g.lineWidth = e2 * 0.05; g.stroke();
          g.save(); g.beginPath(); g.ellipse(0, 0, e2 * 0.34, e2 * 0.4, 0, 0, 7); g.clip();
          g.fillStyle = ink; g.beginPath(); g.ellipse(0, e2 * 0.06, e2 * 0.2, e2 * 0.25, 0, 0, 7); g.fill();
          g.fillStyle = '#111'; g.beginPath(); g.ellipse(0, e2 * 0.07, e2 * 0.11, e2 * 0.14, 0, 0, 7); g.fill();
          g.fillStyle = '#fff'; g.beginPath(); g.arc(e2 * 0.07, -e2 * 0.04, e2 * 0.06, 0, 7); g.fill();
          g.beginPath(); g.arc(-e2 * 0.06, e2 * 0.14, e2 * 0.03, 0, 7); g.fill();
          g.restore();
        } else if (kind === 'grin') {
          // おおきく ひらいた くち： うえの は・したの ベロ
          g.save();
          g.beginPath(); g.moveTo(-s * 0.56, -s * 0.12); g.lineTo(s * 0.56, -s * 0.12);
          g.quadraticCurveTo(s * 0.52, s * 0.56, 0, s * 0.58); g.quadraticCurveTo(-s * 0.52, s * 0.56, -s * 0.56, -s * 0.12); g.closePath();
          g.fillStyle = ink; g.fill();
          g.clip();
          g.fillStyle = '#ffffff'; g.fillRect(-s * 0.6, -s * 0.14, s * 1.2, s * 0.17);
          g.fillStyle = '#ff6b81'; g.beginPath(); g.ellipse(0, s * 0.5, s * 0.3, s * 0.2, 0, 0, 7); g.fill();
          g.restore();
          g.strokeStyle = '#1d1d1d'; g.lineWidth = s * 0.04;
          g.beginPath(); g.moveTo(-s * 0.56, -s * 0.12); g.lineTo(s * 0.56, -s * 0.12);
          g.quadraticCurveTo(s * 0.52, s * 0.56, 0, s * 0.58); g.quadraticCurveTo(-s * 0.52, s * 0.56, -s * 0.56, -s * 0.12); g.stroke();
        } else if (kind === 'eye') {
          g.fillStyle = ink;
          g.beginPath(); g.ellipse(0, 0, s * 0.30, s * 0.44, 0, 0, 7); g.fill();
          g.fillStyle = '#fff'; g.beginPath(); g.arc(s * 0.10, -s * 0.16, s * 0.11, 0, 7); g.fill();
        } else if (kind === 'eyes') {
          g.fillStyle = ink;
          [-0.34, 0.34].forEach(function (o) {
            g.beginPath(); g.ellipse(s * o, 0, s * 0.17, s * 0.30, 0, 0, 7); g.fill();
          });
          g.fillStyle = '#fff';
          [-0.34, 0.34].forEach(function (o) { g.beginPath(); g.arc(s * o + s * 0.06, -s * 0.11, s * 0.065, 0, 7); g.fill(); });
        } else if (kind === 'eyehappy') {
          g.strokeStyle = ink; g.lineWidth = s * 0.13; g.lineCap = 'round';
          g.beginPath(); g.arc(0, s * 0.10, s * 0.34, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
        } else if (kind === 'mouth') {
          g.strokeStyle = ink; g.lineWidth = s * 0.12; g.lineCap = 'round';
          g.beginPath(); g.arc(0, -s * 0.14, s * 0.40, Math.PI * 0.12, Math.PI * 0.88); g.stroke();
        } else if (kind === 'mouthopen') {
          g.fillStyle = ink;
          g.beginPath(); g.ellipse(0, 0, s * 0.26, s * 0.36, 0, 0, 7); g.fill();
          g.fillStyle = '#ff8fa3';
          g.beginPath(); g.ellipse(0, s * 0.16, s * 0.15, s * 0.13, 0, 0, 7); g.fill();
        } else if (kind === 'mouthcat') {
          g.strokeStyle = ink; g.lineWidth = s * 0.11; g.lineCap = 'round';
          g.beginPath(); g.arc(-s * 0.17, -s * 0.05, s * 0.17, Math.PI * 0.1, Math.PI * 0.95); g.stroke();
          g.beginPath(); g.arc(s * 0.17, -s * 0.05, s * 0.17, Math.PI * 0.05, Math.PI * 0.9); g.stroke();
        } else if (kind === 'cheek') {
          g.globalAlpha = 0.75; g.fillStyle = ink;
          g.beginPath(); g.ellipse(0, 0, s * 0.42, s * 0.3, 0, 0, 7); g.fill();
          g.globalAlpha = 1;
        } else if (kind === 'star') {
          g.fillStyle = ink; g.strokeStyle = '#e0aa00'; g.lineWidth = 3;
          g.beginPath();
          for (var i = 0; i < 10; i++) {
            var r = i % 2 === 0 ? s * 0.55 : s * 0.24, a = -Math.PI / 2 + i * Math.PI / 5;
            var px = Math.cos(a) * r, py = Math.sin(a) * r;
            if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
          }
          g.closePath(); g.fill(); g.stroke();
        } else if (kind === 'heart') {
          g.fillStyle = ink;
          g.beginPath();
          g.moveTo(0, s * 0.45);
          g.bezierCurveTo(-s * 0.7, -s * 0.05, -s * 0.35, -s * 0.55, 0, -s * 0.22);
          g.bezierCurveTo(s * 0.35, -s * 0.55, s * 0.7, -s * 0.05, 0, s * 0.45);
          g.fill();
        }
        g.restore();
      }
      var drawing = false, lastPt = null;
      var dragStamp = null;   // うごかし中の スタンプ {idx, dx, dy}
      function facePoint(e) {
        var rect = faceCanvas.getBoundingClientRect();
        return {
          x: (e.clientX - rect.left) * faceCanvas.width / rect.width,
          y: (e.clientY - rect.top) * faceCanvas.height / rect.height
        };
      }
      function hitStamp(p) {
        for (var i = faceStamps.length - 1; i >= 0; i--) {
          var st = faceStamps[i], b = stampBBox(st);
          if (Math.abs(p.x - st.x) <= b.w / 2 + 6 && Math.abs(p.y - (st.y + b.dy)) <= b.h / 2 + 6) return i;
        }
        return -1;
      }
      faceCanvas.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        try { faceCanvas.setPointerCapture(e.pointerId); } catch (err) {}
        var p = facePoint(e);
        if (drawMode.indexOf('stamp:') === 0) {
          // スタンプを 置く： 置いたら そのまま ✋うごかす に きりかえて 選択状態にする（すぐ 場所と 大きさを なおせる）
          pushUndo();
          faceStamps.push({ kind: drawMode.slice(6), x: clamp(p.x, -20, 380), y: clamp(p.y, -20, 380), s: 1 });
          selStampIdx = faceStamps.length - 1;
          sfx('ok');
          setMode('move');
          renderFace();
          commitFace();
          return;
        }
        if (drawMode === 'move') {
          var idx = hitStamp(p);
          if (idx >= 0) {
            pushUndo();
            selStampIdx = idx;
            dragStamp = { idx: idx, dx: faceStamps[idx].x - p.x, dy: faceStamps[idx].y - p.y };
            sfx('tap');
            // えらんだ スタンプの いまの いろを パレットに しめす（タップで かえられる）
            var sc = faceStamps[idx].c || stampDefaultColor(faceStamps[idx].kind);
            penRow.querySelectorAll('.pbtn').forEach(function (x, xi) { x.classList.toggle('on', PEN_COLORS[xi] === sc); });
          } else {
            selStampIdx = -1;
          }
          renderFace();
          return;
        }
        if (drawMode === 'eraser') {
          // けしゴム： スタンプを タップすると その スタンプを けす／それ以外は ペンの 層を けす
          var hi = hitStamp(p);
          pushUndo();
          if (hi >= 0) {
            faceStamps.splice(hi, 1);
            if (selStampIdx === hi) selStampIdx = -1;
            sndErase();
            renderFace();
            commitFace();
            return;
          }
          drawing = true; lastPt = p;
          pctx.save();
          pctx.globalCompositeOperation = 'destination-out';
          pctx.beginPath(); pctx.arc(p.x, p.y, 18, 0, 7); pctx.fill();
          pctx.restore();
          renderFace();
          return;
        }
        // ペン： ペンの 層に かく
        pushUndo();
        drawing = true; lastPt = p;
        pctx.fillStyle = penColor;
        pctx.beginPath(); pctx.arc(p.x, p.y, 10, 0, 7); pctx.fill();
        renderFace();
      });
      faceCanvas.addEventListener('pointermove', function (e) {
        var p = facePoint(e);
        if (dragStamp) {
          var st = faceStamps[dragStamp.idx];
          if (st) {
            st.x = clamp(p.x + dragStamp.dx, -30, 390);
            st.y = clamp(p.y + dragStamp.dy, -30, 390);
          }
          renderFace();
          return;
        }
        if (!drawing) return;
        pctx.lineCap = 'round'; pctx.lineJoin = 'round';
        pctx.beginPath(); pctx.moveTo(lastPt.x, lastPt.y); pctx.lineTo(p.x, p.y);
        if (drawMode === 'eraser') {
          pctx.save();
          pctx.globalCompositeOperation = 'destination-out';
          pctx.strokeStyle = '#000'; pctx.lineWidth = 36;
          pctx.stroke();
          pctx.restore();
        } else {
          pctx.strokeStyle = penColor; pctx.lineWidth = 20;
          pctx.stroke();
        }
        lastPt = p;
        renderFace();
      });
      function endDraw() {
        if (dragStamp) { dragStamp = null; commitFace(); return; }
        if (drawing) { drawing = false; commitFace(); }
      }
      faceCanvas.addEventListener('pointerup', endDraw);
      faceCanvas.addEventListener('pointercancel', endDraw);

