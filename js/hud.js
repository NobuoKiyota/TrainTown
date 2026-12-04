      'use strict';
      // うえの バー・ガイド・あるばむ・しゃしん（もとは index.html の 1つの スクリプト。じゅんばんに よむ）
      /* ---------- HUD ---------- */
      var moneyVal = document.getElementById('moneyVal'), woodVal = document.getElementById('woodVal'), stoneVal = document.getElementById('stoneVal'), ironVal = document.getElementById('ironVal');
      var popVal = document.getElementById('popVal');
      var lastShown = { m: -1, w: -1, s: -1, i: -1, p: -1 };
      function bump(id) {
        var el = document.getElementById(id);
        el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
      }
      // どうぐボタンの ねだん（💰150 🪵10 など）： いまの おかね・しげんで たりない ものを 赤く する
      var toolCostSig = '';
      var COST_EMOJI_RES = { '💰': 'm', '🪵': 'w', '🪨': 's', '🔩': 'i' };
      function syncToolCosts() {
        var sig = [Math.floor(money), Math.floor(wood), Math.floor(stone), Math.floor(iron)].join(',');
        if (sig === toolCostSig) return;
        toolCostSig = sig;
        document.querySelectorAll('.tbtn .cost').forEach(function (el) {
          if (!el.getAttribute('data-wrapped')) {
            el.innerHTML = el.innerHTML.replace(/(💰|🪵|🪨|🔩)(\d+)/g, function (m0, em, num) {
              return '<span class="ci" data-r="' + COST_EMOJI_RES[em] + '" data-n="' + num + '">' + m0 + '</span>';
            });
            el.setAttribute('data-wrapped', '1');
          }
          el.querySelectorAll('.ci').forEach(function (ci) {
            ci.classList.toggle('short', resHave(ci.getAttribute('data-r')) < +ci.getAttribute('data-n'));
          });
        });
      }
      function syncHUD() {
        var m = Math.floor(money), w = Math.floor(wood), s = Math.floor(stone);
        if (m !== lastShown.m) { moneyVal.textContent = m; if (lastShown.m >= 0 && m > lastShown.m) bump('resMoney'); lastShown.m = m; }
        if (w !== lastShown.w) { woodVal.textContent = w; if (lastShown.w >= 0 && w > lastShown.w) bump('resWood'); lastShown.w = w; }
        if (s !== lastShown.s) { stoneVal.textContent = s; if (lastShown.s >= 0 && s > lastShown.s) bump('resStone'); lastShown.s = s; }
        var ir = Math.floor(iron);
        if (ir !== lastShown.i) { ironVal.textContent = ir; if (lastShown.i >= 0 && ir > lastShown.i) bump('resIron'); lastShown.i = ir; }
        syncToolCosts();
        var p = totalPopulation();
        if (p !== lastShown.p) { popVal.textContent = p; if (lastShown.p >= 0 && p > lastShown.p) bump('resPop'); lastShown.p = p; }
        // 🪓⛏️🪛 あつめている なかまの かず（しゅるいごと。とれない ところに いる なかまが いれば「1/2」と オレンジで）
        var cw = crewCounts(), csig = JSON.stringify(cw);
        if (csig !== lastShown.c) {
          [['cutter', 'crewCut'], ['shovel', 'crewShv'], ['drill', 'crewDrl']].forEach(function (pp) {
            var k = pp[0], el = document.getElementById(pp[1]), idle = cw.idleBy[k];
            el.textContent = idle ? cw[k] + '/' + (cw[k] + idle) : String(cw[k]);
            el.style.color = idle ? '#e07a10' : '';
          });
          if (lastShown.c !== undefined && cw.work > (lastShown.cw || 0)) bump('resCrew');
          lastShown.c = csig; lastShown.cw = cw.work;
        }
      }
      function crewCounts() {
        var o = { all: 0, work: 0, idle: 0, cutter: 0, shovel: 0, drill: 0, idleBy: { cutter: 0, shovel: 0, drill: 0 } };
        workers.forEach(function (w) {
          if (w.kind === 'bulldozer') return;
          o.all++;
          if (crewYield(w)) { o.work++; if (o[w.kind] !== undefined) o[w.kind]++; } else { o.idle++; if (o.idleBy[w.kind] !== undefined) o.idleBy[w.kind]++; }
        });
        return o;
      }
      document.getElementById('resCrew').addEventListener('click', function () {
        var c = crewCounts();
        toast(!c.all ? '🪓 なかまを おいてみよう' : c.idle ? '❓' + c.idle + 'にん とれない ところに いるよ' : '🪓🪵 ⛏️🪨 🪛🔩 はたらいてるよ');
        sfx('tap');
      });
      var toastTimer = null;
      function toast(msg) {
        var el = document.getElementById('toast');
        el.textContent = msg;
        el.classList.add('re'); void el.offsetWidth; el.classList.remove('re'); // でるたびに ふわっと
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { el.textContent = ''; }, 2600);
      }
      function canPay(cost) { return money >= (cost.m || 0) && wood >= (cost.w || 0) && stone >= (cost.s || 0) && iron >= (cost.i || 0); }
      function pay(cost) { money -= cost.m || 0; wood -= cost.w || 0; stone -= cost.s || 0; iron -= cost.i || 0; noteSpend(cost); }
      // いま いくら つかったか（おかねの よこの ふだ。2.5びょう いない に つづけて つかうと ごうけいに なる）
      var spendAcc = { m: 0, w: 0, s: 0, i: 0 }, spendUntil = 0, spendChip = null;
      function spendText(c, sign) {
        var t = '';
        if (c.m) t += '💰' + sign + c.m;
        if (c.w) t += (t ? ' ' : '') + '🪵' + sign + c.w;
        if (c.s) t += (t ? ' ' : '') + '🪨' + sign + c.s;
        if (c.i) t += (t ? ' ' : '') + '🔩' + sign + c.i;
        return t;
      }
      function noteSpend(cost) {
        if (tut) return;
        var now = performance.now();
        if (now > spendUntil) spendAcc = { m: 0, w: 0, s: 0, i: 0 };
        spendAcc.m += cost.m || 0; spendAcc.w += cost.w || 0; spendAcc.s += cost.s || 0; spendAcc.i += cost.i || 0;
        spendUntil = now + 2500;
        if (!spendChip) {
          var host = document.getElementById('resMoney'); if (!host) return;
          host.style.position = 'relative';
          spendChip = document.createElement('span');
          spendChip.style.cssText = 'position:absolute;left:50%;top:100%;transform:translateX(-50%);margin-top:3px;background:#e63946;color:#fff;font-weight:800;font-size:13px;padding:2px 8px;border-radius:999px;white-space:nowrap;pointer-events:none;z-index:60;box-shadow:0 2px 6px rgba(0,0,0,.3);transition:opacity .3s';
          host.appendChild(spendChip);
        }
        spendChip.textContent = 'ごうけい ' + spendText(spendAcc, '−');
        spendChip.style.opacity = '1';
        clearTimeout(spendChip._t);
        spendChip._t = setTimeout(function () { spendChip.style.opacity = '0'; }, 2500);
      }
      function spendFloat(x, y, cost) {
        var t = spendText(cost, '−'); if (t) addFloat(x, y, t, '#e63946');
      }
      function refund(cost) { money += cost.m || 0; wood += cost.w || 0; stone += cost.s || 0; iron += cost.i || 0; }
      function refundFloat(x, y, cost) {
        var s = '💰+' + (cost.m || 0);
        if (cost.w) s += ' 🪵+' + cost.w;
        if (cost.s) s += ' 🪨+' + cost.s;
        if (cost.i) s += ' 🔩+' + cost.i;
        addFloat(x, y, s, '#e8a100');
      }
      /* ---------- ガイド： 「なにが たりないか」「どうやって ふやすか」を 絵と みじかい ことばで おしえる ----------
         ❓ガイドは いつでも ひらける。ガイド ON の ときは、つくれなかった ときに「たりないよ」カードが じどうで でる。
         お金・しげんを ためて つかう ルールは そのまま（まてば たまる・はたらけば たまる を つたえる） */
      var guideOn = true;
      var guideTarget = null; // {x, y, until, emoji} 「ここに おいてね」の しるし
      var RES_INFO = {
        m: { icon: '💰', name: 'おかね', how: '🚃 ➜ 🚉', tip: 'でんしゃが えきに とまると ふえるよ' },
        w: { icon: '🪵', name: 'き', how: '🪓 ＋ 🌲', tip: 'きこりを はやしの ちかくに おこう' },
        s: { icon: '🪨', name: 'いし', how: '⛏️ ＋ ⛰️', tip: 'ショベルカーを いわや やまの ちかくに おこう' },
        i: { icon: '🔩', name: 'てつ', how: '🪛 ＋ 🕳️', tip: 'ドリルカーを こうざんの ちかくに おこう' }
      };
      function resHave(r) { return r === 'm' ? money : r === 'w' ? wood : r === 's' ? stone : iron; }
      // いま 1びょうに どれだけ ふえるか（なかまの しごと。はしっている ときだけ ふえる）
      function resRate(r) {
        var n = 0;
        workers.forEach(function (w) {
          if (r === 'w' && w.kind === 'cutter' && crewYield(w) === 'wood') n += CREW_RATE.wood;
          if ((r === 's' || r === 'i') && w.kind !== 'cutter') { var y = crewYield(w); if ((r === 's' && y === 'stone') || (r === 'i' && y === 'iron')) n += CREW_RATE[y]; }
        });
        return n;
      }
      function shortList(cost) {
        var out = [];
        ['m', 'w', 's', 'i'].forEach(function (r) { var need = cost[r] || 0, have = Math.floor(resHave(r)); if (need > have) out.push({ r: r, need: need, have: have }); });
        return out;
      }
      // つくれなかった ときは、その ばしょに 「たりない もの ➜ かいけつボタン」 の 絵だけを だす（もじ なし・1つだけ）
      // anchor: {x, y}（マップの マス） か {el}（ボタン）
      function cantMsg(cost, anchor) {
        sfx('ng');
        var sl = cost ? shortList(cost) : [];
        if (!sl.length) return;
        if (!guideOn) { toast(sl.map(function (s) { return RES_INFO[s.r].icon; }).join('') + ' が たりないよ'); return; }
        showHint(pickHint(sl), anchor);
      }
      // いちばん さきに やる 1つ： まだ だれも あつめて いない しげん（き→いし→てつ）→ あつめている しげん → おかね
      function pickHint(sl) {
        var order = ['w', 's', 'i', 'm'];
        sl.sort(function (a, b) { return order.indexOf(a.r) - order.indexOf(b.r); });
        for (var i = 0; i < sl.length; i++) if (sl[i].r !== 'm' && resRate(sl[i].r) <= 0) return sl[i];
        for (var j = 0; j < sl.length; j++) if (sl[j].r !== 'm') return sl[j];
        return sl[0];
      }
      var hintTimer = null, hintState = null;
      function closeHint() {
        var el = document.getElementById('hintBubble');
        if (el) el.remove();
        if (hintTimer) { clearInterval(hintTimer); hintTimer = null; }
        hintState = null;
      }
      function hintScreenPos(anchor) {
        if (anchor && anchor.el) { var r = anchor.el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top }; }
        var br = board.getBoundingClientRect(), ts = TILE * cam.zoom;
        if (anchor && typeof anchor.x === 'number') return { x: br.left + (anchor.x + 0.5 - cam.x) * ts, y: br.top + (anchor.y - cam.y) * ts };
        return { x: br.left + br.width / 2, y: br.top + br.height / 2 };
      }
      function showHint(s, anchor) {
        closeHint();
        var ri = RES_INFO[s.r], el = document.createElement('div');
        el.id = 'hintBubble'; el.className = 'hint-bubble';
        // まつと たまる？（なかまが あつめている／おかねは でんしゃが えきに とまると はいる）
        // ただし つくるモード中・とめている ときは じかんが すすまないので、🚃 で はしらせてから まつ
        var canWait = s.r === 'm' ? true : resRate(s.r) > 0;
        var waiting = canWait && !buildMode && running;
        var need = '<div class="hb-need">' + ri.icon + '</div>';
        if (waiting) {
          el.innerHTML = need + '<div class="hb-arrow">➜</div><div class="hb-wait"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="18" class="hb-ring-bg"/><circle cx="22" cy="22" r="18" class="hb-ring" stroke-dasharray="113.1" stroke-dashoffset="113.1"/></svg><span>⏳</span></div>';
        } else {
          el.innerHTML = need + '<div class="hb-arrow">➜</div>';
          var go = document.createElement('button');
          go.className = 'hb-go';
          go.textContent = canWait ? '🚃' : s.r === 'w' ? '🪓' : '⛏️';
          go.setAttribute('aria-label', 'かいけつ');
          go.addEventListener('click', function (e) {
            e.stopPropagation(); closeHint();
            if (canWait) {
              // はしらせて、そのまま ⏳ で まつ
              if (buildMode) exitBuild();
              running = true; syncRunBtn();
              setTimeout(function () { showHint(s, anchor); }, 60);
            } else guideAction(s.r);
          });
          el.appendChild(go);
        }
        document.body.appendChild(el);
        var p = hintScreenPos(anchor), w = el.offsetWidth, h = el.offsetHeight;
        el.style.left = clamp(p.x - w / 2, 6, window.innerWidth - w - 6) + 'px';
        el.style.top = clamp(p.y - h - 10, 6, window.innerHeight - h - 6) + 'px';
        hintState = { r: s.r, need: s.need, start: performance.now(), waiting: waiting };
        // まっている あいだは わが みちていく。たまったら ✅
        hintTimer = setInterval(function () {
          if (!hintState) return;
          var have = resHave(hintState.r), ring = el.querySelector('.hb-ring');
          if (ring) ring.setAttribute('stroke-dashoffset', (113.1 * (1 - clamp(have / hintState.need, 0, 1))).toFixed(1));
          if (have >= hintState.need) {
            el.innerHTML = '<div class="hb-need">' + ri.icon + '</div><div class="hb-ok">✅</div>';
            sfx('hint_ok');
            hintState = null;
            setTimeout(closeHint, 1400);
            return;
          }
          // まち では ない ときは しばらくで きえる（まちの ときは たまるまで のこる）
          if (!hintState.waiting && performance.now() - hintState.start > 7000) closeHint();
        }, 200);
      }
      // どこか ほかを さわったら ひっこめる
      document.addEventListener('pointerdown', function (e) {
        var el = document.getElementById('hintBubble');
        if (el && !el.contains(e.target) && hintState && !hintState.waiting) closeHint();
      }, true);
      function resRow(r, extra) {
        var ri = RES_INFO[r], row = document.createElement('div');
        row.className = 'guide-row';
        row.innerHTML = '<div class="g-icon">' + ri.icon + '</div><div class="g-body"><div class="g-how">' + ri.how + '</div><div class="g-tip">' + ri.tip + '</div>' + (extra || '') + '</div>';
        var go = document.createElement('button');
        go.className = 'big-btn g-go'; go.textContent = r === 'm' ? '🚃 はしらせる' : '👉 やってみる';
        go.addEventListener('click', function () { guideAction(r); });
        row.appendChild(go);
        return row;
      }
      function showShortCard(sl) {
        var box = document.getElementById('shortList');
        box.innerHTML = '';
        sl.forEach(function (s) {
          var pct = Math.max(4, Math.round(s.have / s.need * 100)), extra;
          extra = '<div class="g-bar"><span style="width:' + pct + '%"></span></div><div class="g-num">' + RES_INFO[s.r].icon + ' ' + s.have + ' / ' + s.need + '</div>';
          if (s.r !== 'm') {
            var rate = resRate(s.r);
            extra += rate > 0 ? '<div class="g-wait">⏳ あと ' + Math.ceil((s.need - s.have) / rate) + 'びょう まってね（でんしゃが はしっている あいだ）</div>'
                              : '<div class="g-wait">まだ だれも あつめて いないよ</div>';
          } else extra += '<div class="g-wait">⏳ でんしゃを はしらせて まってね</div>';
          box.appendChild(resRow(s.r, extra));
        });
        document.getElementById('shortModal').hidden = false;
      }
      function openHelp() {
        var box = document.getElementById('helpList');
        box.innerHTML = '';
        // れんしゅう（チュートリアル）を もういちど
        if (!tut) {
          var tr0 = document.createElement('div');
          tr0.className = 'guide-row';
          tr0.innerHTML = '<div class="g-icon">🎓</div><div class="g-body"><div class="g-how">れんしゅう</div><div class="g-tip">ちいさな マップで あそびかたを おぼえよう</div></div>';
          var tgo = document.createElement('button');
          tgo.className = 'big-btn g-go'; tgo.textContent = '👉 やってみる';
          tgo.addEventListener('click', function () { document.getElementById('helpModal').hidden = true; startTutorial(); });
          tr0.appendChild(tgo); box.appendChild(tr0);
        }
        ['m', 'w', 's', 'i'].forEach(function (r) {
          var rate = resRate(r), extra = '';
          if (r !== 'm') extra = '<div class="g-wait">' + (rate > 0 ? '🙂 いま あつめているよ' : 'まだ だれも あつめて いないよ') + '</div>';
          box.appendChild(resRow(r, extra));
        });
        // せんろ
        var rr = document.createElement('div');
        rr.className = 'guide-row';
        rr.innerHTML = '<div class="g-icon">🛤️</div><div class="g-body"><div class="g-how">💰5 🪵1 🔩1 ＝ 1マス</div><div class="g-tip">🔗つなぐ で えきと えきを つなげるよ</div></div>';
        var rgo = document.createElement('button');
        rgo.className = 'big-btn g-go'; rgo.textContent = '👉 やってみる';
        rgo.addEventListener('click', function () { guideAction('link'); });
        rr.appendChild(rgo); box.appendChild(rr);
        syncGuideToggle();
        document.getElementById('helpModal').hidden = false;
        sfx('tap');
      }
      function syncGuideToggle() {
        var b = document.getElementById('guideToggle');
        if (b) { b.textContent = guideOn ? '💡 ガイド ON' : '💡 ガイド OFF'; b.classList.toggle('on', guideOn); }
      }
      // いまの カメラの まんなかに いちばん ちかい「おくと とれる マス」
      function nearestYieldCell(kind, want) {
        var ts = TILE * cam.zoom, cx = cam.x + viewW / ts / 2, cy = cam.y + viewH / ts / 2, best = null, bd = 1e9;
        for (var y = 1; y < ROWS - 1; y++) for (var x = 1; x < COLS - 1; x++) {
          var d = Math.abs(x - cx) + Math.abs(y - cy);
          if (d >= bd || !isFreeGrass(x, y)) continue;
          var yv = workerYieldAt(kind, x, y);
          if (!yv || (want && yv !== want)) continue;
          best = { x: x, y: y }; bd = d;
        }
        return best;
      }
      function guideAction(r) {
        document.getElementById('shortModal').hidden = true;
        document.getElementById('helpModal').hidden = true;
        if (r === 'm') {
          if (buildMode) exitBuild();
          running = true; syncRunBtn();
          toast('🚃 えきに とまると 💰が ふえるよ');
          return;
        }
        if (r === 'link') { enterBuild('rail'); selectTool('link'); toast('🚉 えきを タップしてね'); return; }
        var kind = r === 'w' ? 'cutter' : r === 's' ? 'shovel' : 'drill', want = r === 'w' ? 'wood' : r === 's' ? 'stone' : 'iron';
        enterBuild('crew');
        selectTool('w:' + kind);
        var c = nearestYieldCell(kind, want);
        if (!c) { toast('ちかくに おける ところが ないよ'); return; }
        var ts = TILE * cam.zoom;
        cam.x = clamp(c.x + 0.5 - viewW / ts / 2, -2, COLS - 2); cam.y = clamp(c.y + 0.5 - viewH / ts / 2, -2, ROWS - 2);
        guideTarget = { x: c.x, y: c.y, until: performance.now() + 9000, emoji: kind === 'cutter' ? '🪓' : kind === 'drill' ? '🪛' : '⛏️' };
        toast('👇 ここに おいてみよう');
      }
      // 「ここに おいてね」の しるし（ぴかぴかの わ と ゆびさし）
      function drawGuideTarget(g, ts, now) {
        if (!guideTarget) return;
        if (now > guideTarget.until || (hasWorker(guideTarget.x, guideTarget.y))) { guideTarget = null; return; }
        var cx = (guideTarget.x + 0.5 - cam.x) * ts, cy = (guideTarget.y + 0.5 - cam.y) * ts, ph = (now / 600) % 1;
        g.save();
        g.strokeStyle = 'rgba(255,210,63,' + (1 - ph).toFixed(2) + ')'; g.lineWidth = Math.max(3, ts * 0.08);
        g.beginPath(); g.arc(cx, cy, ts * (0.35 + ph * 0.5), 0, 7); g.stroke();
        g.strokeStyle = '#ffd23f'; g.lineWidth = Math.max(3, ts * 0.07);
        g.strokeRect(cx - ts * 0.46, cy - ts * 0.46, ts * 0.92, ts * 0.92);
        g.font = Math.round(ts * 0.6) + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText('👇', cx, cy - ts * (0.9 + 0.15 * Math.sin(now / 200)));
        g.restore();
      }
      document.getElementById('shortOk').addEventListener('click', function () { document.getElementById('shortModal').hidden = true; });
      document.getElementById('shortModal').addEventListener('click', function (e) { if (e.target === this) this.hidden = true; });
      document.getElementById('helpOk').addEventListener('click', function () { document.getElementById('helpModal').hidden = true; });
      document.getElementById('helpModal').addEventListener('click', function (e) { if (e.target === this) this.hidden = true; });
      document.getElementById('guideToggle').addEventListener('click', function () {
        guideOn = !guideOn; syncGuideToggle(); saveSoon();
        sfx(guideOn ? 'on' : 'off');
      });
      document.querySelectorAll('.help-btn').forEach(function (b) { b.addEventListener('click', openHelp); });
      /* ---------- 📊 まちの きろく（まちの かず・つみあげ きろく・スタンプ） ----------
         つみあげ（しゅつどう・かせいだ おかね など）は localStorage `densha-stats-v1`。スタンプは `densha-stamps-v1` に `m_<id>`。れんしゅう中は かぞえない */
      var STATS_KEY = 'densha-stats-v1', pstats = {}, statsDirty = false, statsTick = 0;
      try { pstats = JSON.parse(localStorage.getItem(STATS_KEY)) || {}; } catch (e) { pstats = {}; }
      function statBump(k, n) { if (tut || demoMode) return; pstats[k] = (pstats[k] || 0) + (n === undefined ? 1 : n); statsDirty = true; }
      function townStats() {
        var t = { house: 0, tower: 0, shop: 0, station: 0, garage: 0, ferris: 0, park: 0, school: 0, service: 0, busstop: 0, bridge: 0 }, k;
        var SHOPS = ['pan', 'konbini', 'hanaya', 'honya', 'cake', 'ramen', 'restaurant', 'super'];
        for (k in buildings) {
          var b = buildings[k]; if (!b || isUC(b)) continue;
          var kd = b.kind;
          if (kd === 'house' || kd === 'house_big' || kd === 'mansion' || kd === 'cottage' || kd === 'manor' || kd === 'apartment' || kd === 'towerm') t.house++;
          else if (kd === 'building' || kd === 'building_big') t.tower++;
          else if (SHOPS.indexOf(kd) >= 0) t.shop++;
          else if (isStationKind(kd)) t.station++;
          else if (kd === 'garage') t.garage++;
          else if (PLAY.indexOf(kd) >= 0) t.ferris++;
          else if (kd === 'park') t.park++;
          else if (kd === 'school') t.school++;
          else if (SERVICE[kd]) t.service++;
          else if (kd === 'busstop') t.busstop++;
        }
        t.pop = totalPopulation(); t.trains = trains.length; t.rails = Object.keys(rails).length;
        t.roads = 0; for (k in roads) { if (roads[k] === 2) t.bridge++; else t.roads++; }
        t.cross = crossings.length; t.earned = pstats.earned || 0; t.min = Math.floor((pstats.sec || 0) / 60);
        t.dispatch = (pstats.d_fire || 0) + (pstats.d_police || 0) + (pstats.d_hospital || 0);
        return t;
      }
      var STAMPS = [
        ['house10', '🏠', 'いえ 10けん', function (t) { return t.house >= 10; }], ['house30', '🏡', 'いえ 30けん', function (t) { return t.house >= 30; }],
        ['tower5', '🏢', 'ビル 5つ', function (t) { return t.tower >= 5; }], ['shop5', '🛒', 'おみせ 5つ', function (t) { return t.shop >= 5; }],
        ['pop100', '👥', 'すむひと 100にん', function (t) { return t.pop >= 100; }], ['pop500', '🌆', 'すむひと 500にん', function (t) { return t.pop >= 500; }],
        ['st3', '🚉', 'えき 3つ', function (t) { return t.station >= 3; }], ['tr3', '🚃', 'でんしゃ 3だい', function (t) { return t.trains >= 3; }],
        ['tr6', '🚄', 'でんしゃ 6だい', function (t) { return t.trains >= 6; }], ['garage', '🏭', 'しゃこを つくった', function (t) { return t.garage >= 1; }],
        ['photo', '📷', 'しゃしんを とった', function () { return (pstats.photos || 0) >= 1; }],
        ['ferris', '🎡', 'のりものを たてた', function (t) { return t.ferris >= 1; }], ['mon', '🗼', 'めいぶつを たてた', function () { var sn = pstats.seen || {}; return !!(sn.radiotower || sn.windmill || sn.clocktower || sn.balloon || sn.rocket || sn.dino || sn.rainbow); }], ['rides4', '🎢', 'のりもの 4しゅ ぜんぶ', function () { var n = 0; RIDES.forEach(function (r) { if ((pstats.seen || {})[r]) n++; }); return n >= 4; }], ['bridge', '🌉', 'はしを かけた', function (t) { return t.bridge >= 1; }],
        ['road50', '🛣️', 'みち 50マス', function (t) { return t.roads >= 50; }], ['road200', '🗺️', 'みち 200マス', function (t) { return t.roads >= 200; }],
        ['cross', '🚧', 'ふみきり', function (t) { return t.cross >= 1; }], ['bus', '🚌', 'バスが とまった', function () { return (pstats.busStops || 0) >= 1; }],
        ['fire', '🚒', 'しょうぼうしゃ しゅつどう', function () { return (pstats.d_fire || 0) >= 1; }], ['police', '🚓', 'パトカー しゅつどう', function () { return (pstats.d_police || 0) >= 1; }],
        ['amb', '🚑', 'きゅうきゅうしゃ しゅつどう', function () { return (pstats.d_hospital || 0) >= 1; }], ['work', '🚜', 'おしごと くるま', function () { return (pstats.workCars || 0) >= 1; }],
        ['earn1k', '💰', 'おかね 1,000', function (t) { return t.earned >= 1000; }], ['earn10k', '💎', 'おかね 10,000', function (t) { return t.earned >= 10000; }],
        ['earn100k', '👑', 'おかね 100,000', function (t) { return t.earned >= 100000; }], ['play30', '⏱️', '30ぷん あそんだ', function (t) { return t.min >= 30; }],
        ['zkb10', '📖', 'たてもの 10しゅ', function () { return Object.keys(pstats.seen || {}).length >= 10; }], ['zkc6', '📗', 'くるま 6しゅ', function () { return Object.keys(pstats.seenCar || {}).length >= 6; }],
        ['play120', '🕰️', '2じかん あそんだ', function (t) { return t.min >= 120; }]
      ];
      function stampCheck() { if (demoMode) return;
        if (tut) return;
        var st = readStamps(), t = townStats(), got = [];
        STAMPS.forEach(function (d) { if (!st['m_' + d[0]] && d[3](t)) { st['m_' + d[0]] = Date.now(); got.push(d); } });
        if (!got.length) return;
        try { localStorage.setItem(STAMP_KEY, JSON.stringify(st)); } catch (e) {}
        toast('🏅 ' + got[0][1] + ' ' + got[0][2] + '！' + (got.length > 1 ? ' ほか ' + (got.length - 1) + 'こ' : ''));
        sfx('stamp');
      }
      function markCar(k) { if (tut || demoMode) return; var sc = pstats.seenCar = pstats.seenCar || {}; if (!sc[k]) { sc[k] = 1; statsDirty = true; } }
      function statsFlush() { if (!statsDirty || demoMode) return; statsDirty = false; try { localStorage.setItem(STATS_KEY, JSON.stringify(pstats)); } catch (e) {} }
      function statsStep() {
        if (!tut) statBump('sec', 1);
        if (++statsTick % 5 === 0) { if (!tut) albumSeen(); stampCheck(); statsFlush(); }
      }
      var albumTab = 'num', albumDetail = null; // albumDetail: {tab, i}（1つの 絵を おおきく みる）
      var ALBUM_CARS = [['fire', '🚒', 'しょうぼうしゃ'], ['police', '🚓', 'パトカー'], ['ambulance', '🚑', 'きゅうきゅうしゃ'], ['bus', '🚌', 'バス'], ['roller', '🚧', 'ロードローラー'], ['plow', '❄️', 'じょせつしゃ'], ['crane', '🏗️', 'クレーンしゃ'], ['tow', '🛻', 'レッカーしゃ'], ['truck', '🚚', 'トラック'], ['truck_big', '🚛', 'おおきいトラック']];
      function albumKinds() {
        var out = [];
        document.querySelectorAll('.tool[data-tool^="b:"]').forEach(function (b) {
          var kd = b.getAttribute('data-tool').slice(2); if (out.some(function (o) { return o[0] === kd; })) return;
          out.push([kd, b.querySelector('.big-emoji').textContent, b.querySelector('.lb').textContent]);
        });
        return out;
      }
      function albumSeen() {
        var sn = pstats.seen = pstats.seen || {}, sc = pstats.seenCar = pstats.seenCar || {}, k;
        for (k in buildings) if (buildings[k] && !isUC(buildings[k]) && !sn[buildings[k].kind]) { sn[buildings[k].kind] = 1; statsDirty = true; }
        if (buses.length && !sc.bus) { sc.bus = 1; statsDirty = true; }
      }
      function albumCard(parent, got, emoji, name, thumb, onTap) {
        var c = document.createElement('div');
        c.style.cssText = 'border-radius:12px;padding:6px 4px;text-align:center;font-size:11px;line-height:1.25;color:#1d3557;' + (got ? 'background:#fff;border:2px solid #cbd5e1' : 'background:#e5e9ee;opacity:.55');
        var top = document.createElement('div'); top.style.cssText = 'height:56px;display:flex;align-items:center;justify-content:center;font-size:30px';
        if (got && thumb) top.appendChild(thumb); else top.textContent = got ? emoji : '❔';
        c.appendChild(top); c.appendChild(document.createTextNode(got ? name : 'まだ…'));
        if (onTap) { c.style.cursor = 'pointer'; c.addEventListener('click', onTap); }
        parent.appendChild(c);
      }
      function albumThumb(kind, big) {
        try {
          var sz = baseSize(kind), ts = big ? 78 : 34, cv = document.createElement('canvas'), pad = 4;
          cv.width = sz.w * ts + pad * 2; cv.height = (sz.h + 1) * ts + pad; cv.style.cssText = big ? 'max-height:100%;max-width:100%;object-fit:contain' : 'max-height:56px;max-width:100%';
          var g = cv.getContext('2d'), oldLod = LOD; LOD = false;
          try { drawBuilding(g, pad, ts * 0.9 + pad * 0.5, ts, kind, sz.w, sz.h, 0.1); } finally { LOD = oldLod; }
          return cv;
        } catch (e) { return null; }
      }
      function albumCarThumb(kind, big) {
        try {
          if (!designFor('car_' + kind, 1, 1, 0.1)) return null;
          var ts = big ? 150 : 52, cv = document.createElement('canvas'); cv.width = ts; cv.height = ts; cv.style.cssText = big ? 'max-height:100%;max-width:100%;object-fit:contain' : 'height:56px';
          var g = cv.getContext('2d'); g.translate(ts / 2, ts / 2);
          drawCarDesign(g, ts, kind, 0.1, null, { view: 'side' });
          return cv;
        } catch (e) { return null; }
      }
      var ALBUM_CAR_INFO = { fire: 'ひが でたら かけつけるよ', police: 'まちを まもる パトカーだよ', ambulance: 'びょうきの ひを たすけるよ', bus: 'えきから バスていへ いくよ', roller: 'みちを ならすよ', plow: 'ゆきを どかすよ', crane: 'こうじを てつだうよ', tow: 'ふみきりの そばを みまわるよ', truck: 'にもつを とどけるよ', truck_big: 'おおきな にもつを はこぶよ' };
      function albumItems(tab) {
        var out = [], st;
        if (tab === 'bld') albumKinds().forEach(function (k) { out.push({ ok: !!pstats.seen[k[0]], emoji: k[1], name: k[2], kind: k[0] }); });
        else if (tab === 'car') ALBUM_CARS.forEach(function (k) { out.push({ ok: !!pstats.seenCar[k[0]], emoji: k[1], name: k[2], kind: k[0] }); });
        else if (tab === 'stamp') { st = readStamps(); out.push({ ok: !!st.tutorial, emoji: '🎓', name: 'れんしゅう' }); STAMPS.forEach(function (d) { out.push({ ok: !!st['m_' + d[0]], emoji: d[1], name: d[2] }); }); }
        return out;
      }
      function openAlbumDetail(tab, i) { albumDetail = { tab: tab, i: i }; openStats(); }
      function renderAlbumDetail(body) {
        var items = albumItems(albumDetail.tab), n = items.length; if (!n) { albumDetail = null; return false; }
        albumDetail.i = ((albumDetail.i % n) + n) % n;
        var it = items[albumDetail.i], tab = albumDetail.tab;
        body.innerHTML = '';
        var box = document.createElement('div'); box.style.cssText = 'text-align:center;color:#1d3557;background:#f1f5f9;border-radius:16px;padding:12px 8px';
        var pic = document.createElement('div'); pic.style.cssText = 'height:min(210px,30vh);display:flex;align-items:center;justify-content:center;font-size:min(84px,16vh)';
        var th = it.ok ? (tab === 'bld' ? albumThumb(it.kind, true) : tab === 'car' ? albumCarThumb(it.kind, true) : null) : null;
        if (th) pic.appendChild(th); else { pic.textContent = it.ok ? it.emoji : '❔'; if (!it.ok) pic.style.opacity = '.5'; }
        box.appendChild(pic);
        var nm = document.createElement('div'); nm.style.cssText = 'font-size:22px;font-weight:800;margin-top:6px'; nm.textContent = (it.ok ? it.emoji + ' ' : '') + it.name; box.appendChild(nm);
        var info = [];
        if (!it.ok) info.push(tab === 'stamp' ? '🏅 まだ もらって ないよ' : '❔ まだ みて ないよ');
        else if (tab === 'stamp') info.push('🏅 もらったよ！');
        else if (tab === 'bld') {
          var sz = baseSize(it.kind), cnt = 0, kk; for (kk in buildings) if (buildings[kk] && buildings[kk].kind === it.kind && !isUC(buildings[kk])) cnt++;
          info.push('📐 ' + sz.w + '×' + sz.h + ' マス');
          if (POP[it.kind]) info.push('👥 ' + POP[it.kind] + ' にん');
          if (SHOP_INCOME[it.kind]) info.push('💰 ときどき +' + SHOP_INCOME[it.kind]);
          if (SERVICE[it.kind]) info.push('🚨 しゅつどうするよ');
          info.push('🏠 いま ' + cnt + 'こ');
        } else if (tab === 'car') info.push(ALBUM_CAR_INFO[it.kind] || '');
        var inf = document.createElement('div'); inf.style.cssText = 'font-size:15px;margin-top:6px;min-height:3.2em;align-content:flex-start;display:flex;gap:4px 12px;justify-content:center;flex-wrap:wrap'; info.forEach(function (s) { var sp = document.createElement('span'); sp.textContent = s; inf.appendChild(sp); }); box.appendChild(inf);
        var pos = document.createElement('div'); pos.style.cssText = 'font-size:12px;color:#64748b;margin-top:6px'; pos.textContent = (albumDetail.i + 1) + ' / ' + n; box.appendChild(pos);
        body.appendChild(box);
        var nav = document.createElement('div'); nav.style.cssText = 'display:flex;gap:8px;justify-content:center;margin-top:10px';
        [['◀ まえ', function () { albumDetail.i--; openStats(); }, true], ['📖 いちらん', function () { albumDetail = null; openStats(); }, false], ['つぎ ▶', function () { albumDetail.i++; openStats(); }, true]].forEach(function (b) {
          var bt = document.createElement('button'); bt.className = 'big-btn' + (b[2] ? '' : ' sub'); bt.style.cssText = 'min-height:48px;padding:4px 16px;font-size:16px'; bt.textContent = b[0]; bt.addEventListener('click', b[1]); nav.appendChild(bt);
        });
        body.appendChild(nav);
        return true;
      }
      /* ---------- 📷 しゃしんモード ----------
         ボタンを ぜんぶ かくして まちだけを みせ、📸で いまの がめんを PNGで ほぞん。🌅☀️🌇🌙で じかんを かえて とれる（おわると もとの じかんに もどる）。キー: P ひらく・Esc とじる・Enter か Space で とる */
      var photoMode = false, photoT0 = 0, photoThumbTimer = 0;
      function enterPhoto() {
        if (tut || photoMode) return;
        if (buildMode) exitBuild();
        try { closeInspect(); closeTrainRing(); closeTrainMenu(); if (swPlan) endSwPlan(false); } catch (e) {}
        document.querySelectorAll('.modal-bg').forEach(function (m) { m.hidden = true; });
        photoMode = true; photoT0 = gameSec;
        document.body.classList.add('photo'); document.getElementById('photoBar').hidden = false;
        window.dispatchEvent(new Event('resize'));
      }
      function exitPhoto() {
        if (!photoMode) return;
        photoMode = false; gameSec = photoT0;
        document.body.classList.remove('photo'); document.getElementById('photoBar').hidden = true; document.getElementById('photoThumb').hidden = true;
        document.querySelectorAll('#photoBar [data-pt]').forEach(function (b) { b.classList.remove('on'); });
        window.dispatchEvent(new Event('resize'));
      }
      function photoShoot() {
        if (!photoMode) return;
        var fl = document.getElementById('photoFlash'); fl.classList.remove('go'); void fl.offsetWidth; fl.classList.add('go');
        try { sfx('shutter'); } catch (e) {}
        var url; try { url = board.toDataURL('image/png'); } catch (e) { return; }
        var d = new Date(), z = function (n) { return (n < 10 ? '0' : '') + n; };
        var name = 'densha-' + d.getFullYear() + z(d.getMonth() + 1) + z(d.getDate()) + '-' + z(d.getHours()) + z(d.getMinutes()) + z(d.getSeconds()) + '.png';
        var a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
        var th = document.getElementById('photoThumb'); th.src = url; th.hidden = false; clearTimeout(photoThumbTimer); photoThumbTimer = setTimeout(function () { th.hidden = true; }, 4000);
        statBump('photos'); stampCheck();
      }
      document.getElementById('photoBtn').addEventListener('click', enterPhoto);
      document.getElementById('photoOff').addEventListener('click', exitPhoto);
      document.getElementById('photoShutter').addEventListener('click', photoShoot);
      document.getElementById('photoThumb').addEventListener('click', function () { var w = window.open(); if (w) { w.document.write('<img src="' + this.src + '" style="max-width:100%">'); } });
      document.querySelectorAll('#photoBar [data-pt]').forEach(function (b) {
        b.addEventListener('click', function () {
          gameSec = Math.floor(gameSec / DAY_LEN) * DAY_LEN + (+b.getAttribute('data-pt')) * DAY_LEN;
          document.querySelectorAll('#photoBar [data-pt]').forEach(function (o) { o.classList.toggle('on', o === b); });
        });
      });

      function openStats() {
        if (tut) return;
        albumSeen(); stampCheck();
        var tabs = [['num', '📊', 'まちの かず'], ['stamp', '🏅', 'スタンプ'], ['bld', '🏠', 'たてもの'], ['car', '🚒', 'くるま'], ['train', '🚃', 'でんしゃ']];
        var tb = document.getElementById('albumTabs'); tb.innerHTML = '';
        tabs.forEach(function (t) {
          var bt = document.createElement('button'); bt.className = 'big-btn' + (albumTab === t[0] ? '' : ' sub'); bt.style.cssText = 'min-height:44px;padding:4px 10px;font-size:14px';
          bt.textContent = t[1] + ' ' + t[2];
          bt.addEventListener('click', function () { if (t[0] === 'train') { document.getElementById('statsModal').hidden = true; document.getElementById('openTrainLibBtn').click(); return; } albumTab = t[0]; albumDetail = null; openStats(); });
          tb.appendChild(bt);
        });
        var body = document.getElementById('albumBody'); body.innerHTML = '';
        if (albumDetail && albumDetail.tab === albumTab && renderAlbumDetail(body)) { document.getElementById('statsModal').hidden = false; return; }
        albumDetail = null;
        var grid = document.createElement('div'); body.appendChild(grid);
        if (albumTab === 'num') {
          var t = townStats();
          var rows = [['🏠', 'いえ', t.house], ['🏢', 'ビル', t.tower], ['🛒', 'おみせ', t.shop], ['👥', 'すむひと', t.pop], ['🚉', 'えき', t.station], ['🚃', 'でんしゃ', t.trains], ['🛤️', 'せんろ', t.rails], ['🛣️', 'みち', t.roads], ['🌉', 'はし', t.bridge], ['🚧', 'ふみきり', t.cross],
            ['🚒', 'しゅつどう', t.dispatch], ['📷', 'しゃしん', pstats.photos || 0], ['🚌', 'バス とまった', pstats.busStops || 0], ['💰', 'かせいだ おかね', t.earned], ['⏱️', 'あそんだ ぷん', t.min]];
          grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:8px';
          rows.forEach(function (r) {
            var c = document.createElement('div');
            c.style.cssText = 'background:#f1f5f9;border-radius:12px;padding:8px 6px;text-align:center;color:#1d3557';
            c.innerHTML = '<div style="font-size:26px">' + r[0] + '</div><div style="font-size:21px;font-weight:800">' + String(r[2]).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '</div><div style="font-size:12px;color:#475569">' + r[1] + '</div>';
            grid.appendChild(c);
          });
        } else if (albumTab === 'stamp') {
          var st = readStamps(), n = 0;
          grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px';
          var all = STAMPS.map(function (d) { return [d[1], d[2], !!st['m_' + d[0]]]; });
          all.unshift(['🎓', 'れんしゅう', !!st.tutorial]);
          all.forEach(function (d, di) {
            if (d[2]) n++;
            var c = document.createElement('div'); c.style.cursor = 'pointer'; c.addEventListener('click', function () { openAlbumDetail('stamp', di); });
            c.style.cssText = 'border-radius:12px;padding:6px 4px;text-align:center;font-size:11px;line-height:1.25;color:#1d3557;' + (d[2] ? 'background:#fff3c4;border:2px solid #f5b50a' : 'background:#e5e9ee;opacity:.55');
            c.innerHTML = '<div style="font-size:28px">' + (d[2] ? d[0] : '❔') + '</div>' + (d[2] ? d[1] : 'まだ…');
            grid.appendChild(c);
          });
          var cnt = document.createElement('p'); cnt.className = 'g-title'; cnt.textContent = '🏅 ' + n + ' / ' + all.length; body.insertBefore(cnt, grid);
        } else if (albumTab === 'bld') {
          var ks = albumKinds(), got = 0;
          grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(100px,1fr));gap:8px';
          ks.forEach(function (k, ki) { var ok = !!pstats.seen[k[0]]; if (ok) got++; albumCard(grid, ok, k[1], k[2], ok ? albumThumb(k[0]) : null, function () { openAlbumDetail('bld', ki); }); });
          var cnt2 = document.createElement('p'); cnt2.className = 'g-title'; cnt2.textContent = '🏠 ' + got + ' / ' + ks.length; body.insertBefore(cnt2, grid);
        } else if (albumTab === 'car') {
          var gotc = 0;
          grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(100px,1fr));gap:8px';
          ALBUM_CARS.forEach(function (k, ki) { var ok = !!pstats.seenCar[k[0]]; if (ok) gotc++; albumCard(grid, ok, k[1], k[2], ok ? albumCarThumb(k[0]) : null, function () { openAlbumDetail('car', ki); }); });
          var cnt3 = document.createElement('p'); cnt3.className = 'g-title'; cnt3.textContent = '🚒 ' + gotc + ' / ' + ALBUM_CARS.length; body.insertBefore(cnt3, grid);
        }
        document.getElementById('statsModal').hidden = false;
      }
      document.getElementById('statsBtn').addEventListener('click', function () { albumDetail = null; openStats(); });
      document.getElementById('statsOk').addEventListener('click', function () { document.getElementById('statsModal').hidden = true; albumDetail = null; });


