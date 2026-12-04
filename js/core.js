      'use strict';
      // きほん・じょうたい・ねだん・マップづくり（もとは index.html の 1つの スクリプト。じゅんばんに よむ）
      /* =========================================================
         でんしゃコース作り（経営ゲーム版）
         巨大マップ＋ランダム生成＋駅の収入＋資源回収＋複数電車。
         純JS＋Canvas。保存は localStorage（失敗しても遊べる）。
         ========================================================= */
      var COLS = 64, ROWS = 64, TILE = 56;
      // マップの おおきさ： 64×64（ふつう）か 128×128（ひろい）。セーブの 地形の 行数で きまる
      var MAP_SIZES = [64, 128];
      function setMapSize(n) { COLS = ROWS = n; }
      function validMapData(d) {
        if (!d || !d.terrain || !d.trains || !d.terrain.length) return false;
        var n = d.terrain.length;
        return MAP_SIZES.indexOf(n) >= 0 && d.terrain[0] != null && String(d.terrain[0]).length === n;
      }
      var DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];
      function opp(d) { return (d + 2) % 4; }
      function key(x, y) { return x + ',' + y; }
      function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

      /* ---------- レールの つながり ---------- */
      function connections(cell) {
        if (cell.t === 's') return cell.r % 2 === 0 ? [2, 0] : [3, 1];
        if (cell.t === 'c') return [(cell.r + 3) % 4, cell.r % 4];
        return [(cell.r + 2) % 4, cell.r % 4, (cell.r + 3) % 4];
      }
      function switchStem(cell) { return (cell.r + 2) % 4; }
      function switchStraight(cell) { return cell.r % 4; }
      function switchBranch(cell) { return (cell.r + 3) % 4; }
      function exitFor(cell, entry) {
        var cs = connections(cell);
        if (cs.indexOf(entry) < 0) return null;
        if (cell.t === 's') return opp(entry);
        if (cell.t === 'c') return cs[0] === entry ? cs[1] : cs[0];
        if (entry === switchStem(cell)) return cell.sw ? switchBranch(cell) : switchStraight(cell);
        return switchStem(cell);
      }
      // でんしゃごとの わかれみち： tr.sw = { "x,y": 0|1 }（その でんしゃだけの むき）。なければ みんなの むき（cell.sw）
      function trainSwitchOf(tr, k, cell) { return tr && tr.sw && tr.sw[k] !== undefined ? tr.sw[k] : cell.sw; }
      // きめていない わかれみち（cell.fix なし）は、ねもとから でんしゃが とおる たびに まっすぐ／まがる を こうごに する。
      // cell.sw は「つぎの でんしゃが いく ほう」（やじるしで みえる）。この でんしゃだけの むき（tr.sw）が ある ときは かえない
      function swAutoPass(cell, entry, tr, k) {
        if (cell.t === 'p' && entry === switchStem(cell) && !cell.fix && !(tr && tr.sw && tr.sw[k] !== undefined)) cell.sw = cell.sw ? 0 : 1;
      }
      // わかれみちを タップ： こうご → きめる（はんたい） → きめる（もう いっぽう） → こうご … の じゅん
      function cycleSwitch(cell) {
        if (!cell.fix) { cell.fix = 1; cell.sw = cell.sw ? 0 : 1; }
        else if (cell.fix === 1) { cell.fix = 2; cell.sw = cell.sw ? 0 : 1; }
        else delete cell.fix;
        cell.swR = cell.r;
        return !!cell.fix;
      }
      // まえの セーブ（こうごが なかった ころ）： まがるに して あった わかれみちは こどもが きめた もの
      function migrateSwitchFix() {
        for (var k in rails) { var c = rails[k]; if (c.t === 'p' && c.sw === 1 && !c.fix) c.fix = 1; }
      }
      // B: かきなおしの あとかたづけ。わかれみちで なくなった／むきが かわった マスの せってい（みんなの きめ・でんしゃだけの むき）を けす
      var swTidyAt = 0;
      function tidySwitches() {
        var drop = {};
        for (var k in rails) {
          var c = rails[k];
          if (c.t === 'p') {
            if (c.swR === undefined) c.swR = c.r;
            else if (c.swR !== c.r) { c.swR = c.r; delete c.fix; drop[k] = 1; }
          } else if (c.fix !== undefined || c.swR !== undefined) { delete c.fix; delete c.swR; drop[k] = 1; }
        }
        trains.forEach(function (tr) {
          if (!tr.sw) return;
          Object.keys(tr.sw).forEach(function (k) { if (drop[k] || !rails[k] || rails[k].t !== 'p') delete tr.sw[k]; });
        });
      }
      function exitForTrain(cell, entry, tr, k) {
        if (cell.t === 'p' && entry === switchStem(cell) && tr && tr.sw && tr.sw[k] !== undefined) return tr.sw[k] ? switchBranch(cell) : switchStraight(cell);
        return exitFor(cell, entry);
      }

      /* ---------- ねだん ---------- */
      var COSTS = {
        rail: { m: 5, w: 1, i: 1 },
        mansion: { m: 350 }, school: { m: 400 }, fire: { m: 300 }, post: { m: 140 }, busstop: { m: 60 }, park: { m: 100 }, ferris: { m: 600 }, merry: { m: 500 }, swing: { m: 700 }, coaster: { m: 900 }, fountain: { m: 300 }, tennis: { m: 280 }, sports: { m: 420 }, circus: { m: 650 }, minitrain: { m: 800 }, radiotower: { m: 700 }, windmill: { m: 500 }, clocktower: { m: 400 }, balloon: { m: 600 }, rocket: { m: 900 }, dino: { m: 800 }, rainbow: { m: 1000 },
        station: { m: 150, w: 10 }, station_big: { m: 400, w: 25 }, garage: { m: 250, w: 20, i: 10 },
        house: { m: 80 }, house_big: { m: 180 }, cottage: { m: 100 }, manor: { m: 300 }, apartment: { m: 250 }, towerm: { m: 800 },
        building: { m: 250 }, building_big: { m: 500 },
        hospital: { m: 300 }, police: { m: 300 },
        pan: { m: 120 }, konbini: { m: 200 }, hanaya: { m: 120 }, honya: { m: 130 },
        cake: { m: 150 }, ramen: { m: 160 }, restaurant: { m: 180 }, super: { m: 350 },
        railForest: { m: 25, w: 1, i: 1 }, // はやしの なかの せんろ（ふつう＋💰20）
        cutter: { m: 120 }, shovel: { m: 200 }, drill: { m: 250 }, excavator: { m: 250 }, bulldozer: { m: 120 },
        train: { m: 1500 }
      };
      // じゅうにん： たてものを おくと ふえる 人のかず（びょういん・けいさつしょも 町の しせつとして じゅうにんが ふえる）
      var POP = {
        house: 3, house_big: 6, building: 10, building_big: 20, cottage: 4, manor: 9, apartment: 10, towerm: 30,
        hospital: 8, police: 8, mansion: 15, school: 10, fire: 8, post: 2,
        pan: 2, konbini: 2, hanaya: 2, honya: 2, cake: 2, ramen: 2, restaurant: 2, super: 4
      };
      // おみせの こうえき： 一定時間ごとに 入る 小さな しゅうにゅう（えきの しゅうにゅうとは べつ）
      var RIDES = ['ferris', 'merry', 'swing', 'coaster'], PLAY = RIDES.concat(['fountain', 'tennis', 'sports', 'circus', 'minitrain', 'radiotower', 'windmill', 'clocktower', 'balloon', 'rocket', 'dino', 'rainbow']);
      var SHOP_INCOME = { pan: 4, konbini: 6, hanaya: 4, honya: 4, cake: 5, ramen: 6, restaurant: 7, super: 10, ferris: 12, merry: 9, swing: 11, coaster: 16, fountain: 6, tennis: 6, sports: 9, circus: 12, minitrain: 13, radiotower: 9, windmill: 7, clocktower: 6, balloon: 9, rocket: 12, dino: 11, rainbow: 13 };
      var SHOP_STYLE = {
        pan: { emoji: '🥐', label: 'パンや', awning: '#f4842b' },
        konbini: { emoji: '🏪', label: 'コンビニ', awning: '#2fbf71' },
        hanaya: { emoji: '💐', label: 'はなや', awning: '#ff70a6' },
        honya: { emoji: '📚', label: 'ほんや', awning: '#4361ee' },
        cake: { emoji: '🍰', label: 'ケーキや', awning: '#ef5d7a' },
        ramen: { emoji: '🍜', label: 'ラーメンや', awning: '#e63946' },
        restaurant: { emoji: '🍽️', label: 'レストラン', awning: '#b83b5e' },
        super: { emoji: '🛒', label: 'スーパー', awning: '#8338ec' }
      };
      function totalPopulation() {
        var n = 0;
        for (var k in buildings) if (typeof buildings[k].uc !== 'number') n += POP[buildings[k].kind] || 0;
        return n;
      }
      var TRAIN_COLORS = ['#e63946', '#f4842b', '#ffd23f', '#3fa34d', '#4cc9f0', '#4361ee', '#8338ec', '#ff70a6',
        '#ffffff', '#b8c2cc', '#2b2d42', '#1d3557', '#8d5524', '#06d6a0', '#a7c957', '#ffb4a2'];
      // でんしゃは しゃこ 1つにつき 2だい ふやせる（さいしょの 1だいは しゃこ なし）。しゃこは 1マップ 5つまで → さいだい 11だい
      var GARAGE_MAX = 5, TRAIN_HARD_MAX = 11;
      function garageCount() { var n = 0; for (var k in buildings) if (buildings[k].kind === 'garage') n++; return n; }
      function trainCap() { return Math.min(TRAIN_HARD_MAX, 1 + 2 * garageCount()); }
      function trainCapMsg() {
        if (garageCount() < GARAGE_MAX) toast('🚃 しゃこを つくると でんしゃが ふえるよ');
        else toast('🚃 でんしゃは ' + TRAIN_HARD_MAX + ' だいまでだよ');
        sfx('ng');
      }
      // スタンプは グリッドに スナップする 配置： {x,y} の 配列で もつ（車体の わりあい・スタンプの 中心）。
      // 顔の まどは 固定で スタンプ対象外。STAMP_HOME は 旧セーブ（スロットの 真偽値）からの 変換と デフォルト配置に つかう
      // スタンプの 個数上限は なし（子どもの 自由を 優先）
      var STAMP_MAX = { win: Infinity, door: Infinity, wheel: Infinity, roof: Infinity };
      var STAMP_HOME = {
        win: { xs: [0.09, 0.27, 0.45, 0.63], y: 0.36, def: [true, true, false, false] },
        door: { xs: [0.18, 0.54], y: 0.55, def: [true, false] },
        wheel: { xs: [0.15, 0.41, 0.67], y: 1.0, def: [true, false, true] },
        roof: { xs: [0.26, 0.56], y: -0.135, def: [false, false] }
      };
      function normalizeParts(p) {
        p = p || {};
        function conv(type) {
          var home = STAMP_HOME[type], src = p[type], out = [];
          if (Array.isArray(src)) {
            src.forEach(function (v, i) {
              if (out.length >= STAMP_MAX[type]) return;
              if (v && typeof v === 'object' && isFinite(v.x) && isFinite(v.y)) {
                out.push({ x: clamp(+v.x, -0.05, 1.05), y: clamp(+v.y, -0.3, 1.05) });
              } else if (v === true && i < home.xs.length) {
                // 旧セーブ： スロット番号を そのまま 座標に 変換
                out.push({ x: home.xs[i], y: home.y });
              }
            });
            return out;
          }
          home.def.forEach(function (on, i) { if (on) out.push({ x: home.xs[i], y: home.y }); });
          return out;
        }
        // 旧セーブに front（ぜんめんまど）が 残っていても 無視する： 新幹線の 前面は 車体描画に 組み込み済み
        return { win: conv('win'), door: conv('door'), wheel: conv('wheel'), roof: conv('roof') };
      }
      // かおの まどの エリア（車体の わりあい）。スタンプは ここには おけない
      // しんかんせんは 顔を 後ろ（編集画面では 左端）に うつす： 前（右）は 流線形の 鼻で、前面窓専用の 場所にする
      function faceRectFrac(shape) {
        if (shape === 'sl') return { x0: 0.765, y0: 0.3, x1: 0.975, y1: 0.93 };
        return isBulletLike(shape)
          ? { x0: 0.015, y0: 0.08, x1: 0.23, y1: 0.92 }
          : { x0: 0.755, y0: 0.08, x1: 0.97, y1: 0.92 };
      }
      // しんかんせんの 鼻エリア（デフォルトの 前面ガラス＋ライト帯が あるので、ほかの スタンプが 入れない 専用エリア）
      // しんかんせん なかま（かおは うしろ、まえは 鼻）
      var BULLET_SHAPES = ['bullet', 'longnose', 'duck', 'roundnose'];
      function isBulletLike(s) { return BULLET_SHAPES.indexOf(s) >= 0; }
      function noseBlockRect(shape) {
        if (shape === 'longnose') return { x0: 0.52, y0: 0.08, x1: 0.99, y1: 0.9 };
        if (shape === 'duck') return { x0: 0.58, y0: 0.08, x1: 0.99, y1: 0.9 };
        if (shape === 'roundnose') return { x0: 0.64, y0: 0.08, x1: 0.99, y1: 0.9 };
        return { x0: 0.60, y0: 0.10, x1: 0.99, y1: 0.88 };
      }
      // スタンプの バウンディングボックスの 半分（わりあい）。x は プレビューの たてよこ比で 換算
      function stampHalf(type) {
        if (type === 'win') return { hx: 0.075, hy: 0.18 };
        if (type === 'door') return { hx: 0.06, hy: 0.39 };
        if (type === 'wheel') return { hx: 0.17 * PV.h / PV.w, hy: 0.17 };
        return { hx: 0.072, hy: 0.15 };
      }
      // スタンプ配置の グリッド（内部）： 完全フリーではなく、こまかい マス目に スナップさせて そろえやすくする
      var STAMP_GRID_X = 28, STAMP_GRID_Y = 8;
      function snapStampPos(fx, fy) {
        return {
          x: Math.round(fx * STAMP_GRID_X) / STAMP_GRID_X,
          y: Math.round(fy * STAMP_GRID_Y) / STAMP_GRID_Y
        };
      }
      // スタンプが 入れない エリア： かおの まど そのものは 守るが、まわりの 余白は 小さめにする
      // （まどを すこし 内側に 縮めた範囲だけを 禁止エリアにして、右側へ もっと 寄せて おけるように）
      function stampBlockRect(shape) {
        var fr = faceRectFrac(shape);
        return { x0: fr.x0 + 0.015, y0: fr.y0 + 0.04, x1: fr.x1 - 0.015, y1: fr.y1 - 0.04 };
      }
      // 配置の ルール： (1) 中心が 車体の なか（パンタグラフは 上に すこし はみ出しOK） (2) かおの まどに かさならない
      // かさなり判定は スタンプの 7割の 大きさで みるので、まどの すぐ そばまで 寄せられる
      function stampPosOK(tr, type, fx, fy) {
        var shape = tr.shape || 'normal';
        var yMin = type === 'roof' ? -0.16 : 0;
        if (fx < 0 || fx > 1 || fy < yMin || fy > 1) return false;
        var h = stampHalf(type), fr = stampBlockRect(shape);
        var hx = h.hx * 0.7, hy = h.hy * 0.7;
        if (fx + hx > fr.x0 && fx - hx < fr.x1 && fy + hy > fr.y0 && fy - hy < fr.y1) return false;
        // しんかんせんの 鼻は デフォルトの 前面デザイン専用： ほかの スタンプは 入れない
        if (isBulletLike(shape)) {
          var nb = noseBlockRect(shape);
          if (fx + hx > nb.x0 && fx - hx < nb.x1 && fy + hy > nb.y0 && fy - hy < nb.y1) return false;
        }
        return true;
      }
      // よこライン（車体の 帯）： 本数 0〜3／かたち まっすぐ・すえひろがり（後ろへ太く）・ぎゃくひろがり（前へ太く）／いろ
      var STRIPE_COLORS = ['#ffffff', '#23405a', '#ffd23f', '#e63946', '#f4842b', '#3fa34d', '#4361ee', '#ff70a6',
        '#4cc9f0', '#8338ec', '#b8c2cc', '#2b2d42', '#06d6a0', '#c99700'];
      var STRIPE_SHAPES = ['straight', 'flare', 'reverse', 'wave', 'zigzag', 'dash', 'swoosh', 'edge'];
      function normalizeStripe(s) {
        s = s || {};
        return {
          n: [0, 1, 2, 3].indexOf(s.n) >= 0 ? s.n : 0,
          shape: STRIPE_SHAPES.indexOf(s.shape) >= 0 ? s.shape : 'straight',
          color: STRIPE_COLORS.indexOf(s.color) >= 0 ? s.color : '#ffffff',
          // ふとさ： 1=ほそい／2=ふつう／3=ふとい。初期値は いままでの 太さ（ふとい）
          w: [1, 2, 3].indexOf(s.w) >= 0 ? s.w : 3
        };
      }

      /* ---------- じょうたい ---------- */
      var terrain = [];      // ROWS x COLS: '.' くさ / 'W' みず / 'F' はやし / 'M' やま
      var growth = [];       // はやしの そだち具合 0..1
      var rails = {};        // "x,y" -> {t,r,sw}
      var roads = {};        // "x,y" -> 1（みち。🏗️まちで じどうで のびる）
      var ROAD_EVERY = 3, ROAD_GAP = 4, ROAD_MAX = 900, roadTick = 0, roadTidyAt = 0;
      var buildings = {};    // "x,y" -> {kind}
      var flora = {};        // しぜんに はえた 花（"x,y" -> {c:いろ, t:はえた ゲームびょう}）。たてものや せんろが のると きえる。ほぞんする
      var decor = {};        // "x,y" -> {kind:'tree'|'pine'|'sakura'|'rock'|'rock_big'}
      var landmarks = [];    // {kind:'torii'|'castle'|'tower',x,y,w,h} かんこう めいしょ（固定）
      var landmarkMap = {};  // "x,y" -> landmark
      var mines = [];        // {x,y} こうざん（山の そば・固定。うえには おけない）
      var mineMap = {};      // "x,y" -> mine
      var workers = [];      // {kind,x,y,ph}
      var dozerJobs = [];    // ブルドーザー 使い切り さぎょう中 {x,y,left,ph}
      var trains = [];       // {color,name,face(dataURL),faceCv(canvas),st:{...}|null,cool}
      var selTrain = 0;
      var money = 800, wood = 150, stone = 150, iron = 150;
      var tool = 'trace';
      // せんろの しかた： 'trace'＝なぞる（標準）／'piece'＝1つずつ ピースを おく
      var railMode = 'trace';
      var traceActive = false, tracePath = null, traceSkips = []; // なぞり中の 軌跡と、おけなかった マスの ✕表示
      var movingB = null, moveOrigin = null, moveGhost = null, movingName = null; // たてもの うごかし中（もっている しゅるい・もとの ばしょ {x,y,w,h}・ゆうれい表示の マス・えきの なまえ）
      var hoverCell = null;  // マウスで さしている マス（おく まえの ゆうれい表示）
      var movingV = null;    // うごかし中の たてものの 見た目（v）
      var movingExtra = null; // うごかし中の たてものの 工事の ようす（uc）と 自動の しるし（auto）
      var movingW = null;     // ✋で もっている なかま {kind, ph, x, y}（x,y は もとの マス）
      // つぎに たてる たてものの 見た目（いえの かたち・いろ）。たてる たびに ランダムで かわる
      function rollV() { return Math.round(Math.random() * 1000) / 1000; }
      var nextBuildV = rollV();
      var trainPick = null;  // マップの でんしゃを ゆびで もっている {i, sx, sy, x0, y0, lifted, ang, saved}
      var trainPlaceIdx = -1; // ドックから えらんで「せんろを タップして おく」まち中の でんしゃ
      var buildMode = false;
      var gameSec = 0;
      var running = true, speedIdx = 1;
      var SPEEDS = [0.9, 1.8, 3.4];
      var muted = false;
      var cam = { x: 10, y: 6, zoom: 1 };
      var followIdx = -1;
      var guideIdx = -1; // わかれみちを えらんでいる でんしゃ（カメラの おいかけを やめても のこる。でんしゃを もう一度 タップ・Esc・つくるモードで やめる）
      var floats = [];       // ふわっと 出る 文字 {wx,wy,txt,life,color}
      var lastSaveAt = 0;

      function terrAt(x, y) {
        if (x < 0 || x >= COLS || y < 0 || y >= ROWS) return 'M';
        return terrain[y][x];
      }
      function rebuildLandmarkMap() {
        landmarkMap = {};
        landmarks.forEach(function (lm) {
          for (var yy = lm.y; yy < lm.y + lm.h; yy++) for (var xx = lm.x; xx < lm.x + lm.w; xx++) landmarkMap[key(xx, yy)] = lm;
        });
      }
      function isLandmarkCell(x, y) { return !!landmarkMap[key(x, y)]; }
      function setupLandmarks() {
        landmarks = [
          { kind: 'torii', x: 3, y: ROWS - 6, w: 3, h: 3 },
          { kind: 'castle', x: COLS - 6, y: 3, w: 3, h: 3 },
          { kind: 'tower', x: COLS - 8, y: ROWS - 8, w: 4, h: 4 }
        ];
        rebuildLandmarkMap();
      }
      function landmarkDist(lm, sx, sy) {
        var dx = sx < lm.x ? lm.x - sx : (sx > lm.x + lm.w - 1 ? sx - (lm.x + lm.w - 1) : 0);
        var dy = sy < lm.y ? lm.y - sy : (sy > lm.y + lm.h - 1 ? sy - (lm.y + lm.h - 1) : 0);
        return Math.max(dx, dy);
      }
      // なかまの いる マス（毎回 ぜんいんを しらべない ように 表で もつ）
      var workerSet = {}, workerSetRef = null, workerSetN = -1;
      function hasWorker(x, y) {
        if (workerSetRef !== workers || workerSetN !== workers.length) {
          workerSet = {}; workers.forEach(function (w) { workerSet[key(w.x, w.y)] = 1; });
          workerSetRef = workers; workerSetN = workers.length;
        }
        return !!workerSet[key(x, y)];
      }
      function isFreeGrass(x, y) {
        var k = key(x, y);
        return terrAt(x, y) === '.' && !rails[k] && !bldMap[k] && !decor[k] && !landmarkMap[k] && !mineMap[k] && !hasWorker(x, y);
      }
      /* ---------- たてものの おおきさ（なんマス つかうか） ----------
         buildings は 左上の マス "x,y" -> {kind, w, h, name?}。w,h が ない（旧セーブ）は 1マス あつかい。
         えき・ビルなど 長い たてものは たて／よこ どちらの むきにも おける */
      var BSIZE = {
        station: [2, 1], station_big: [3, 1], garage: [3, 2],
        house: [1, 1], house_big: [2, 2], cottage: [1, 1], manor: [2, 2], apartment: [2, 2], towerm: [2, 3],
        building: [1, 2], building_big: [2, 3], restaurant: [2, 2],
        super: [2, 2], hospital: [2, 2], police: [2, 2],
        mansion: [2, 2], school: [3, 2], fire: [2, 2], post: [1, 1], park: [2, 2], ferris: [3, 3], merry: [3, 3], swing: [3, 3], coaster: [4, 4], fountain: [2, 2], tennis: [2, 2], sports: [3, 2], circus: [3, 3], minitrain: [3, 3], radiotower: [2, 2], windmill: [2, 2], clocktower: [2, 2], balloon: [2, 2], rocket: [2, 2], dino: [3, 3], rainbow: [3, 3]
      };
      function baseSize(kind) { var s = BSIZE[kind] || [1, 1]; return { w: s[0], h: s[1] }; }
      function bSize(b) { return b && b.w > 0 && b.h > 0 ? { w: b.w, h: b.h } : { w: 1, h: 1 }; }
      function isStationKind(kd) { return kd === 'station' || kd === 'station_big'; }
      var bldMap = {};       // "x,y"（たてものが つかう すべての マス） -> 左上の キー
      function rebuildBldMap() {
        bldMap = {};
        for (var k in buildings) {
          var p = k.split(','), x = +p[0], y = +p[1], s = bSize(buildings[k]);
          for (var yy = y; yy < y + s.h; yy++) for (var xx = x; xx < x + s.w; xx++) bldMap[key(xx, yy)] = k;
        }
      }
      function rectDist(ax, ay, aw, ah, bx, by, bw, bh) {
        var dx = Math.max(0, bx - (ax + aw - 1), ax - (bx + bw - 1));
        var dy = Math.max(0, by - (ay + ah - 1), ay - (by + bh - 1));
        return Math.max(dx, dy);
      }
      // たてものを おける マスか（ignoreKey の たてもの 自身が いる マスは あいている あつかい）
      function cellFreeFor(x, y, ignoreKey) {
        if (x < 0 || x >= COLS || y < 0 || y >= ROWS) return false;
        var k = key(x, y);
        if (terrAt(x, y) !== '.' || rails[k] || decor[k] || landmarkMap[k] || mineMap[k]) return false;
        if (bldMap[k] && bldMap[k] !== ignoreKey) return false;
        return !hasWorker(x, y);
      }
      function fitsAt(ax, ay, w, h, ignoreKey) {
        for (var yy = ay; yy < ay + h; yy++) for (var xx = ax; xx < ax + w; xx++) if (!cellFreeFor(xx, yy, ignoreKey)) return false;
        return true;
      }
      // えきの ながい 辺に そって まっすぐな せんろが いくつ ならぶか（えきを せんろに そわせる ため）
      function railAlignScore(ax, ay, w, h) {
        var best = 0, side, n, i, c;
        if (w > h) {
          [ay - 1, ay + h].forEach(function (ry) {
            n = 0;
            for (i = ax; i < ax + w; i++) { c = rails[key(i, ry)]; if (c) { var cs = connections(c); n += (cs.indexOf(0) >= 0 && cs.indexOf(2) >= 0) ? 1 : 0.3; } }
            if (n > best) best = n;
          });
        } else if (h > w) {
          [ax - 1, ax + w].forEach(function (rx) {
            n = 0;
            for (i = ay; i < ay + h; i++) { c = rails[key(rx, i)]; if (c) { var cs2 = connections(c); n += (cs2.indexOf(1) >= 0 && cs2.indexOf(3) >= 0) ? 1 : 0.3; } }
            if (n > best) best = n;
          });
        }
        return best;
      }
      // タップした マスを ふくむ 置き方の なかから いちばん よい ものを えらぶ（入らなければ null）。
      // えきは せんろに そう むきを 自動で えらぶ。ほかの たてものも 入らない むきなら 90° まわして ためす
      // じどうで たった たてもの（auto）を ないものと して かんがえる（しせつを おく ときの ひっこし よう）
      function withoutAutoBuildings(fn) {
        var keep = bldMap; bldMap = {};
        for (var k in buildings) {
          var b = buildings[k]; if (b.auto) continue;
          var p = k.split(','), s = bSize(b);
          for (var yy = +p[1]; yy < +p[1] + s.h; yy++) for (var xx = +p[0]; xx < +p[0] + s.w; xx++) bldMap[key(xx, yy)] = k;
        }
        try { return fn(); } finally { bldMap = keep; }
      }
      // fp に かさなる じどうの たてもの（キー）
      function autoUnder(fp, ignoreKey) {
        var hit = {};
        for (var yy = fp.y; yy < fp.y + fp.h; yy++) for (var xx = fp.x; xx < fp.x + fp.w; xx++) {
          var k = bldMap[key(xx, yy)];
          if (k && k !== ignoreKey && buildings[k] && buildings[k].auto) hit[k] = 1;
        }
        return Object.keys(hit);
      }
      // ふつうに おけない ときは、じどうの いえを どかせば おけるか しらべる。{fp, evict}
      function chooseFootprintEvict(kind, x, y, ignoreKey) {
        var fp = chooseFootprint(kind, x, y, ignoreKey);
        if (fp) return { fp: fp, evict: [] };
        fp = withoutAutoBuildings(function () { return chooseFootprint(kind, x, y, ignoreKey); });
        return fp ? { fp: fp, evict: autoUnder(fp, ignoreKey) } : null;
      }
      function takeEvicted(keys) { return keys.map(function (k) { var b = buildings[k]; delete buildings[k]; return { k: k, b: b }; }); }
      // どかした いえを みちぞいの べつの ばしょへ ひっこし（🚚）。ばしょが なければ となりの まちへ（きえる）
      function relocateEvicted(list) {
        if (!list.length) return;
        rebuildBldMap();
        list.forEach(function (it) {
          var op = it.k.split(','), os = bSize(it.b);
          addFloat(+op[0] + (os.w - 1) / 2, +op[1] + (os.h - 1) / 2, '🚚', '#ff8a3d');
          var spot = findAutoSpot(it.b.kind);
          if (!spot) return;
          var nb = {}; for (var f in it.b) nb[f] = it.b[f];
          nb.w = spot.w; nb.h = spot.h;
          buildings[key(spot.x, spot.y)] = nb;
          rebuildBldMap();
          addFloat(spot.x + (spot.w - 1) / 2, spot.y + (spot.h - 1) / 2, '🏠', '#4361ee');
        });
        sfx('evict_move');
      }
      function findAutoSpot(kind) {
        var cand = [];
        roadStations().forEach(function (s) { roadSideCells(s).forEach(function (c) { cand.push(c); }); });
        for (var i = cand.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), tmp = cand[i]; cand[i] = cand[j]; cand[j] = tmp; }
        for (var n = 0; n < Math.min(cand.length, 80); n++) {
          var fp = chooseFootprint(kind, cand[n][0], cand[n][1], null);
          if (fp && !fpOnRoad(fp) && fpTouchesRoad(fp) && !nearRail(fp.x, fp.y, fp.w, fp.h)) return fp;
        }
        return null;
      }
      function chooseFootprint(kind, tx, ty, ignoreKey) {
        var s = baseSize(kind), orients = s.w === s.h ? [[s.w, s.h]] : [[s.w, s.h], [s.h, s.w]];
        var best = null;
        orients.forEach(function (o, oi) {
          var w = o[0], h = o[1];
          for (var ay = ty - h + 1; ay <= ty; ay++) for (var ax = tx - w + 1; ax <= tx; ax++) {
            if (!fitsAt(ax, ay, w, h, ignoreKey)) continue;
            var cxx = ax + (w - 1) / 2, cyy = ay + (h - 1) / 2;
            var score = -(Math.abs(cxx - tx) + Math.abs(cyy - ty)) * 0.1 - oi * 0.05;
            if (isStationKind(kind) || kind === 'garage') score += railAlignScore(ax, ay, w, h);
            if (!best || score > best.score) best = { x: ax, y: ay, w: w, h: h, score: score };
          }
        });
        return best;
      }
      // 旧セーブ（どの たてものも 1マス）を あたらしい おおきさへ。まわりが せまくて 入らない ときは
      // 1マスの まま のこす（子どもの 作品を こわさない）。✋で うごかすと ほんらいの おおきさに なる
      function migrateBuildings() {
        var keys = Object.keys(buildings).filter(function (k) { var b = buildings[k]; return !(b && b.w > 0 && b.h > 0); });
        if (!keys.length) { rebuildBldMap(); return; }
        rebuildBldMap();
        keys.sort(function (a, b) { return (isStationKind(buildings[b].kind) ? 1 : 0) - (isStationKind(buildings[a].kind) ? 1 : 0); });
        keys.forEach(function (k) {
          var b = buildings[k];
          if (!b) return;
          var s = baseSize(b.kind);
          if (s.w === 1 && s.h === 1) { b.w = 1; b.h = 1; return; }
          var p = k.split(','), fp = chooseFootprint(b.kind, +p[0], +p[1], k);
          if (fp) {
            delete buildings[k];
            b.w = fp.w; b.h = fp.h;
            buildings[key(fp.x, fp.y)] = b;
          } else { b.w = 1; b.h = 1; }
          rebuildBldMap();
        });
      }
      function stationCount() {
        var s = 0, b = 0;
        for (var k in buildings) {
          if (buildings[k].kind === 'station') s++;
          if (buildings[k].kind === 'station_big') b++;
        }
        return { s: s, b: b };
      }
      function workerCount(kind) { return workers.filter(function (w) { return w.kind === kind; }).length; }
      /* ---------- こうざん（山の そばに 固定で おく） ---------- */
      function rebuildMineMap() {
        mineMap = {};
        mines.forEach(function (mn) { mineMap[key(mn.x, mn.y)] = mn; });
      }
      function placeMines() {
        mines = []; mineMap = {};
        var cand = [], x, y, d;
        for (y = 1; y < ROWS - 1; y++) for (x = 1; x < COLS - 1; x++) {
          if (!isFreeGrass(x, y)) continue;
          var nearM = false;
          for (d = 0; d < 4; d++) if (terrAt(x + DX[d], y + DY[d]) === 'M') nearM = true;
          if (!nearM) continue;
          if (landmarks.some(function (lm) { return landmarkDist(lm, x, y) <= 2; })) continue;
          cand.push({ x: x, y: y });
        }
        for (var i = cand.length - 1; i > 0; i--) {
          var j = Math.floor(Math.random() * (i + 1)), tmp = cand[i]; cand[i] = cand[j]; cand[j] = tmp;
        }
        cand.forEach(function (c) {
          if (mines.length >= Math.round(8 * COLS * ROWS / 4096)) return;
          var far = mines.every(function (mn) { return Math.max(Math.abs(mn.x - c.x), Math.abs(mn.y - c.y)) >= 4; });
          if (far) { mines.push(c); mineMap[key(c.x, c.y)] = c; }
        });
      }
      /* ---------- 近くの スポット さがし（回収物は 置いた場所の 近くで きまる） ---------- */
      function nearCell(x, y, r, fn) {
        for (var yy = y - r; yy <= y + r; yy++) for (var xx = x - r; xx <= x + r; xx++) {
          if (xx < 0 || xx >= COLS || yy < 0 || yy >= ROWS) continue;
          if (fn(xx, yy)) return true;
        }
        return false;
      }
      function isForestCell(x, y) { return terrain[y][x] === 'F'; }
      // ほるきかいの 回収物： 近くに こうざん→鉄、岩場（岩・大きい岩）や 山→石、どちらも なければ null
      // なかま 1人（1だい）が 1びょうに あつめる りょう（2026-11-30 に ゆっくりに した。まえは 木0.7・石0.6・鉄0.6）
      var CREW_RATE = { wood: 0.25, stone: 0.2, iron: 0.15 };
      var CREW_R = 1; // なかまは となり（まわり 1マス）に ある ものだけ とれる（2026-11-30〜。まえは 4マス）
      // なかまの 回収物： きこり＝林→木／ショベルカー＝岩場・山→石／ドリルカー＝こうざん→鉄（excavator は むかしの セーブ）
      function crewYield(w) {
        if (w.kind === 'cutter') return nearCell(w.x, w.y, CREW_R, isForestCell) ? 'wood' : null;
        if (w.kind === 'drill') return nearCell(w.x, w.y, CREW_R, function (x, y) { return !!mineMap[key(x, y)]; }) ? 'iron' : null;
        if (w.kind === 'shovel') return nearCell(w.x, w.y, CREW_R, function (x, y) { var d = decor[key(x, y)]; return (d && (d.kind === 'rock' || d.kind === 'rock_big')) || terrain[y][x] === 'M'; }) ? 'stone' : null;
        if (w.kind === 'excavator') return excavatorYield(w);
        return null;
      }
      // むかしの「ほるきかい」を、いま いる ばしょで とれる ものに あわせて ドリルカー／ショベルカーに する
      function migrateWorkers() {
        workers.forEach(function (w) { if (w.kind === 'excavator') w.kind = excavatorYield(w) === 'iron' ? 'drill' : 'shovel'; });
        // とれる はんいが せまく なったので、とれない ところに いる なかまは ちかくの とれる ところへ うつす
        yieldCache = null;
        workers.forEach(function (w) {
          if (w.kind === 'bulldozer' || crewYield(w)) return;
          var best = null, bd = 1e9;
          for (var yy = w.y - 10; yy <= w.y + 10; yy++) for (var xx = w.x - 10; xx <= w.x + 10; xx++) {
            var dd = Math.abs(xx - w.x) + Math.abs(yy - w.y);
            if (dd >= bd || !isFreeGrass(xx, yy) || !workerYieldAt(w.kind, xx, yy)) continue;
            best = { x: xx, y: yy }; bd = dd;
          }
          if (best) { w.x = best.x; w.y = best.y; }
        });
      }
      // なかまの せつめい（しらべる カードと どうぐの みほんに だす。ずかんの ように）
      var CREW_INFO = {
        cutter: { desc: 'もりで きを きって 🪵を あつめるよ', far: '🌲 はやしの ちかくに おいてね' },
        shovel: { desc: 'いわや やまを ほって 🪨を あつめるよ', far: '⛰️ いわや やまの ちかくに おいてね' },
        drill: { desc: 'こうざんを ほって 🔩を あつめるよ', far: '🕳️ こうざんの ちかくに おいてね' },
        bulldozer: { desc: 'きや いわを いっきに かたづけるよ' }
      };
      function excavatorYield(w) {
        if (nearCell(w.x, w.y, 4, function (x, y) { return !!mineMap[key(x, y)]; })) return 'iron';
        if (nearCell(w.x, w.y, 4, function (x, y) {
          var d = decor[key(x, y)];
          return (d && (d.kind === 'rock' || d.kind === 'rock_big')) || terrain[y][x] === 'M';
        })) return 'stone';
        return null;
      }

      /* ---------- マップの けいこう（ちけいの わりあい）----------
         みずうみ・かわ・やま・はやし・うみ の かずや ふとさを まとめた もの。おまかせ は まいかい ランダムに きめる。
         ここに 1つ たせば あたらしい けいこうが ふえる */
      var MAP_THEMES = {
        normal: { lakes: 3, lakeR: 3, rivers: 1, riverW: 1, mtn: 10, mtR: 2, forest: 11, decor: 260, sea: 0 },
        plain:  { lakes: 1, lakeR: 2, rivers: 1, riverW: 1, mtn: 3,  mtR: 1, forest: 7,  decor: 200, sea: 0 },
        river:  { lakes: 2, lakeR: 3, rivers: 2, riverW: 3, mtn: 7,  mtR: 2, forest: 11, decor: 240, sea: 0 },
        sea:    { lakes: 1, lakeR: 2, rivers: 1, riverW: 2, mtn: 6,  mtR: 2, forest: 9,  decor: 220, sea: 0.3 },
        mount:  { lakes: 2, lakeR: 2, rivers: 1, riverW: 1, mtn: 26, mtR: 3, forest: 16, decor: 260, sea: 0 }
      };
      var MAP_THEME_LABEL = { normal: '🗺️ あたらしい マップ', plain: '🌾 ひろい とち', river: '🌊 おおきい かわ', sea: '🏖️ うみべの まち', mount: '⛰️ やまが おおい', random: '🎲 おまかせ' };
      function themeParams(theme) {
        if (theme !== 'random') return MAP_THEMES[theme] || MAP_THEMES.normal;
        function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
        return { lakes: ri(0, 4), lakeR: ri(2, 4), rivers: ri(0, 3), riverW: ri(1, 3), mtn: ri(2, 26), mtR: ri(1, 3), forest: ri(5, 17), decor: ri(180, 280),
          sea: Math.random() < 0.4 ? 0.15 + Math.random() * 0.2 : 0 };
      }
      /* ---------- マップ ランダム生成 ---------- */
      function genMap(size, theme) {
        if (size) setMapSize(size);
        roads = {}; roadTick = 0; buses = [];
        var TP = themeParams(theme || 'normal');
        var x, y, i, area = (COLS * ROWS) / 4096;
        terrain = []; growth = [];
        for (y = 0; y < ROWS; y++) {
          terrain.push(new Array(COLS).fill('.'));
          growth.push(new Array(COLS).fill(0));
        }
        rails = {}; buildings = {}; bldMap = {}; decor = {}; flora = {}; workers = []; mines = []; mineMap = {}; dozerJobs = [];
        function blob(cx, cy, r, ch) {
          for (var yy = -r; yy <= r; yy++) for (var xx = -r; xx <= r; xx++) {
            if (xx * xx + yy * yy <= r * r + Math.random() * 2) {
              var nx = cx + xx, ny = cy + yy;
              if (nx >= 1 && nx < COLS - 1 && ny >= 1 && ny < ROWS - 1) terrain[ny][nx] = ch;
            }
          }
        }
        // うみ（みぎ か した の はしに、なみうつ かいがん）
        if (TP.sea > 0) {
          var seaRight = Math.random() < 0.5, along = seaRight ? ROWS : COLS, across = seaRight ? COLS : ROWS;
          var depth = Math.round(across * TP.sea), edge = across - depth;
          for (var a = 0; a < along; a++) {
            edge = clamp(edge + Math.floor(Math.random() * 3) - 1, across - depth - 3, across - depth + 3);
            for (var b = edge; b < across; b++) { if (seaRight) terrain[a][b] = 'W'; else terrain[b][a] = 'W'; }
          }
        }
        // みずうみ
        for (i = 0; i < Math.round(TP.lakes * area); i++) blob(6 + Math.floor(Math.random() * (COLS - 12)), 6 + Math.floor(Math.random() * (ROWS - 12)), Math.max(2, TP.lakeR - Math.floor(Math.random() * 2)), 'W');
        // かわ（うえから したへ ゆらゆら）。ふとさ は けいこう しだい。スタートの まわり（ひだりうえ）は さける
        var nRiv = Math.round(TP.rivers * (COLS > 64 ? 2 : 1));
        for (var rv = 0; rv < nRiv; rv++) {
          var rx = clamp(18 + Math.floor((COLS - 26) * (rv + 0.5) / nRiv) + Math.floor(Math.random() * 9) - 4, 2, COLS - 3 - TP.riverW);
          for (y = 0; y < ROWS; y++) {
            for (var ww = 0; ww < TP.riverW; ww++) terrain[y][rx + ww] = 'W';
            if (Math.random() < 0.35) terrain[y][rx + TP.riverW] = 'W';
            var nrx = clamp(rx + Math.floor(Math.random() * 3) - 1, 2, COLS - 3 - TP.riverW);
            // ななめに ずれる ときは よこにも 1マス のばして、川が とぎれず つながる ように
            if (nrx !== rx) for (ww = 0; ww < TP.riverW; ww++) terrain[y][nrx + ww] = 'W';
            rx = nrx;
          }
        }
        // やま（ひろい マップは おおきい 山も）。うみの うえには つくらない
        function landBlob(cx, cy, r, ch) { if (terrain[cy] && terrain[cy][cx] !== 'W') blob(cx, cy, r, ch); }
        for (i = 0; i < Math.round(TP.mtn * area); i++) landBlob(3 + Math.floor(Math.random() * (COLS - 6)), 2 + Math.floor(Math.random() * (ROWS - 4)), 1 + Math.floor(Math.random() * (TP.mtR + (COLS > 64 ? 1 : 0))), 'M');
        // はやし（資源）： 子どもが せんろを ひきやすいよう、かたまりを すくなめに
        for (i = 0; i < Math.round(TP.forest * area); i++) landBlob(2 + Math.floor(Math.random() * (COLS - 4)), 2 + Math.floor(Math.random() * (ROWS - 4)), 2 + Math.floor(Math.random() * 2), 'F');
        for (y = 0; y < ROWS; y++) for (x = 0; x < COLS; x++)
          if (terrain[y][x] === 'F') growth[y][x] = 0.35 + Math.random() * 0.5;
        // かんこう めいしょ（四隅の役割は 作り直しても 同じ）
        setupLandmarks();
        // スタートは ひだりうえの 小さい エリア
        var cx0 = 4, cy0 = 4;
        for (y = cy0 - 2; y < cy0 + 8; y++) for (x = cx0 - 1; x < cx0 + 11; x++) {
          if (x >= 0 && x < COLS && y >= 0 && y < ROWS) { terrain[y][x] = '.'; growth[y][x] = 0; }
        }
        // ひろい マップは スタートの まわりを ひろく あける（林・山は なし。川・みずうみは はしが かけられるので そのまま）
        var openW = COLS > 64 ? 28 : 0, openH = COLS > 64 ? 22 : 0;
        for (y = 0; y < openH; y++) for (x = 0; x < openW; x++) {
          if (terrain[y][x] === 'F' || terrain[y][x] === 'M') { terrain[y][x] = '.'; growth[y][x] = 0; }
        }
        // めいしょの まわりは あき地（せんろと えきが おけるように）
        landmarks.forEach(function (lm) {
          for (y = lm.y - 3; y < lm.y + lm.h + 3; y++) for (x = lm.x - 3; x < lm.x + lm.w + 3; x++) {
            if (x >= 0 && x < COLS && y >= 0 && y < ROWS) { terrain[y][x] = '.'; growth[y][x] = 0; }
          }
        });
        // かざり 兼 ブルドーザーで こわせる もの（木・岩・鉄くず）： じゃまに ならない 程度に すこしだけ
        for (i = 0; i < Math.round(TP.decor * area); i++) {
          x = Math.floor(Math.random() * COLS); y = Math.floor(Math.random() * ROWS);
          if (terrain[y][x] !== '.') continue;
          if (isLandmarkCell(x, y)) continue;
          var nearLm = landmarks.some(function (lm) { return landmarkDist(lm, x, y) <= 2; });
          if (nearLm) continue;
          if (x >= cx0 - 1 && x < cx0 + 11 && y >= cy0 - 2 && y < cy0 + 8) continue;
          if (x < openW && y < openH) continue;
          var r = Math.random();
          decor[key(x, y)] = { kind: r < 0.36 ? 'tree' : r < 0.56 ? 'pine' : r < 0.68 ? 'sakura' : r < 0.84 ? 'rock' : r < 0.92 ? 'rock_big' : 'scrap' };
        }
        starterCourse(cx0, cy0);
        // こうざんは 山の そばの あき地に（スタートコースの あとで 空きを みて おく）
        placeMines();
        // さいしょの なかま： スタートの ちかくで しげんが とれる ところに 1人（1台）ずつ
        placeStarterCrew(cx0 + 5, cy0 + 3);
      }
      function placeStarterCrew(sx0, sy0) {
        yieldCache = null;
        ['cutter', 'shovel', 'drill'].forEach(function (kind) {
          var best = null, bd = 1e9;
          for (var y = 1; y < ROWS - 1; y++) for (var x = 1; x < COLS - 1; x++) {
            var d = Math.abs(x - sx0) + Math.abs(y - sy0);
            if (d >= bd || !isFreeGrass(x, y)) continue;
            // せんろの すぐ となりは さける（あとで せんろを ひく じゃまに ならない ように）
            var nearR = false;
            for (var k = 0; k < 4; k++) if (rails[key(x + DX[k], y + DY[k])]) nearR = true;
            if (nearR || !workerYieldAt(kind, x, y)) continue;
            best = { x: x, y: y }; bd = d;
          }
          if (best) workers.push({ kind: kind, x: best.x, y: best.y, ph: Math.random() * 6 });
        });
      }
      function starterCourse(ox, oy) {
        function put(x, y, t, r) { rails[key(x, y)] = { t: t, r: r, sw: 0 }; delete decor[key(x, y)]; }
        var x, y;
        for (x = ox + 1; x <= ox + 8; x++) { put(x, oy, 's', 0); put(x, oy + 5, 's', 0); }
        for (y = oy + 1; y <= oy + 4; y++) { put(ox, y, 's', 1); put(ox + 9, y, 's', 1); }
        put(ox, oy, 'c', 1); put(ox + 9, oy, 'c', 2);
        put(ox + 9, oy + 5, 'c', 3); put(ox, oy + 5, 'c', 0);
        // デフォルトで えきを 2つ（うえと した、コースに そわせて よこ2マス）
        buildings[key(ox + 4, oy - 1)] = { kind: 'station', w: 2, h: 1 };
        buildings[key(ox + 4, oy + 6)] = { kind: 'station', w: 2, h: 1 };
        [[ox + 4, oy - 1], [ox + 5, oy - 1], [ox + 4, oy + 6], [ox + 5, oy + 6]].forEach(function (c) { delete decor[key(c[0], c[1])]; });
        // うえの えきの まわりに いえを すこし（いえが おおいと しゅうにゅう アップの おてほん）
        [[ox + 2, oy - 1], [ox + 7, oy - 1], [ox + 4, oy - 2]].forEach(function (hp) {
          var hk = key(hp[0], hp[1]);
          if (hp[1] >= 0 && !buildings[hk]) { buildings[hk] = { kind: 'house', w: 1, h: 1, v: rollV() }; delete decor[hk]; }
        });
        rebuildBldMap();
        cam.x = ox - 3; cam.y = oy - 3;
      }

