      /* =====================================================================
         SOUND MODULE（音の しくみ ― Antigravity 担当区画）
         1. BGMランダムプレイリスト（BGM/townBGM01〜07.mp3、曲間15秒インターバル）
         2. 走行音（SE/TrainRun01〜04.mp3、インターバル中は音量を上げてつなぎ、BGM中は控えめ）
         3. 警笛ランダム再生（マップ上の電車タップ・ドックの電車タップ・警笛ボタン等で吹鳴）
            - SM.hornCandidateFiles に列挙した SE/ の警笛ファイルからランダム再生し、無ければ6種の物理モデル合成警笛からランダム吹鳴
         4. 環境音（雨 SE/Rain.ogg、時間帯の音は SM.envCandidateFiles に足せば自動再生＋WebAudio雨音フォールバック）
         ===================================================================== */
      var AC = null;
      function ac() {
        if (typeof muted !== 'undefined' && muted) return null;
        try {
          if (!AC) {
            var Ctor = window.AudioContext || window.webkitAudioContext;
            if (!Ctor) return null;
            AC = new Ctor();
          }
          if (AC.state === 'suspended') AC.resume();
          return AC;
        } catch (e) { return null; }
      }

      function tone(freq, dur, type, vol, delay, slideTo, pan) {
        var ctx = ac(); if (!ctx) return;
        var scaledVol = (vol || 0.15) * (typeof SM !== 'undefined' ? SM.seScale : 1);
        if (scaledVol <= 0.0002) return;
        try {
          var t0 = ctx.currentTime + (delay || 0);
          var o = ctx.createOscillator(), g = ctx.createGain();
          o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t0);
          if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
          g.gain.setValueAtTime(0.0001, t0);
          g.gain.exponentialRampToValueAtTime(scaledVol, t0 + 0.015);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
          o.connect(g);
          if (typeof pan === 'number' && Math.abs(pan) > 0.02 && ctx.createStereoPanner) {
            var pNode = ctx.createStereoPanner();
            pNode.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), t0);
            g.connect(pNode);
            pNode.connect(ctx.destination);
          } else {
            g.connect(ctx.destination);
          }
          o.start(t0); o.stop(t0 + dur + 0.05);
        } catch (e) {}
      }

      /* ---------- 効果音（なまえつき。SE/wav/なまえ.wav が あれば それ、なければ 下の かりの 合成音） ----------
         さしかえ: SE/wav/ の 同じ なまえの wav を おきかえる だけ。ゲームは wav を SFX_WAV_VOL（0.2）× SFX_LOUD[なまえ] の 音量で ならす。
         かりの wav は 合成音の 5ばいの 大きさで つくって ある（node docs/render_sfx.js）。おおきさが あわない ときは SFX_LOUD に 1行 たす。 */
      var SFX = /*SFX-BEGIN*/{
 "place": [[520,0.1,"triangle",0.09,0,880]],
 "rotate": [[340,0.06,"square",0.035],[520,0.06,"square",0.03,0.05]],
 "erase": [[240,0.13,"triangle",0.07,0,130]],
 "toggle": [[700,0.07,"sine",0.07],[990,0.09,"sine",0.07,0.07]],
 "coin": [[990,0.08,"square",0.035],[1320,0.14,"square",0.035,0.07]],
 "buy": [[660,0.09,"triangle",0.065],[880,0.09,"triangle",0.065,0.09],[1100,0.14,"triangle",0.065,0.18]],
 "chug1": [[150,0.07,"triangle",0.018]],
 "chug2": [[185,0.07,"triangle",0.018]],
 "tap": [[660,0.06,"sine",0.1]],
 "pick": [[760,0.07,"sine",0.12]],
 "ok": [[880,0.07,"sine",0.12]],
 "back": [[500,0.06,"sine",0.1]],
 "ng": [[300,0.12,"sine",0.1]],
 "on": [[800,0.07,"sine",0.1]],
 "off": [[450,0.08,"sine",0.1]],
 "up": [[880,0.06,"sine",0.1]],
 "down": [[620,0.06,"sine",0.1]],
 "zoom_in": [[700,0.06,"sine",0.1]],
 "zoom_out": [[500,0.06,"sine",0.1]],
 "speed0": [[500,0.07,"sine",0.1]],
 "speed1": [[700,0.07,"sine",0.1]],
 "speed2": [[900,0.07,"sine",0.1]],
 "cars": [[680,0.07,"triangle",0.12]],
 "sure": [[520,0.08,"triangle",0.08]],
 "build_enter": [[660,0.09,"triangle",0.15]],
 "undo": [[520,0.07,"triangle",0.12],[390,0.09,"triangle",0.1,0.07]],
 "redo": [[390,0.07,"triangle",0.12],[520,0.09,"triangle",0.1,0.07]],
 "trace_choice": [[660,0.07,"sine",0.1],[880,0.07,"sine",0.1,0.08]],
 "route_done": [[784,0.08,"sine",0.12],[1047,0.12,"sine",0.12,0.09]],
 "station_chime": [[523,0.16,"sine",0.1],[784,0.22,"sine",0.1,0.14]],
 "station_near": [[440,0.1,"triangle",0.08],[370,0.14,"triangle",0.08,0.12]],
 "evict_move": [[392,0.08,"triangle",0.08],[523,0.1,"triangle",0.08,0.1]],
 "road_link": [[440,0.06,"triangle",0.08],[587,0.08,"triangle",0.08,0.08]],
 "train_store": [[660,0.07,"triangle",0.12],[440,0.1,"triangle",0.1,0.08]],
 "hint_ok": [[660,0.1,"triangle",0.12],[990,0.16,"triangle",0.12,0.1]],
 "tut_ok": [[784,0.1,"triangle",0.1],[1046,0.16,"triangle",0.1,0.1]],
 "stamp": [[784,0.1,"triangle",0.1],[988,0.1,"triangle",0.1,0.1],[1319,0.18,"triangle",0.1,0.2]],
 "grow_start": [[330,0.08,"square",0.04],[392,0.08,"square",0.04,0.1]],
 "grow_done": [[523,0.1,"triangle",0.1],[659,0.1,"triangle",0.1,0.1],[784,0.16,"triangle",0.1,0.2]],
 "shutter": [[1400,0.04,"square",0.12],[700,0.07,"square",0.12,0.05]],
 "siren_hospital": [[960,0.42,"triangle",0.05],[770,0.42,"triangle",0.05,0.45],[960,0.42,"triangle",0.05,0.9],[770,0.42,"triangle",0.05,1.35]],
 "siren_police": [[620,0.7,"triangle",0.045,0,900],[900,0.7,"triangle",0.045,0.7,620]],
 "siren_fire": [[620,0.7,"triangle",0.045,0,900],[900,0.7,"triangle",0.045,0.7,620],[1560,0.07,"square",0.025,1.5],[1560,0.07,"square",0.025,1.72],[1560,0.07,"square",0.025,1.94],[1560,0.07,"square",0.025,2.16]]
}/*SFX-END*/;
      var SFX_DIR = 'SE/wav/', SFX_WAV_VOL = 0.2, SFX_LOUD = {};
      var sfxBuf = {}, sfxRaw = {}, sfxEl = {}, sfxProbed = false, sfxHttp = /^https?:/.test(location.protocol);
      function sfxProbe() {
        if (sfxProbed) return; sfxProbed = true;
        Object.keys(SFX).forEach(function (n) {
          var src = SFX_DIR + n + '.wav';
          if (sfxHttp && window.fetch) {
            fetch(src).then(function (r) { return r.ok ? r.arrayBuffer() : null; }).then(function (b) { if (b) sfxRaw[n] = b; }).catch(function () {});
          } else {
            try { var a = new Audio(); a.preload = 'auto'; a.addEventListener('canplaythrough', function () { sfxEl[n] = a; }, { once: true }); a.src = src; } catch (e) {}
          }
        });
      }
      function sfxSynth(name, m) {
        (SFX[name] || []).forEach(function (s) { tone(s[0], s[1], s[2], s[3] * m, s[4] || 0, s[5] || 0); });
      }
      function sfx(name, vol) {
        if (typeof muted !== 'undefined' && muted) return;
        sfxProbe();
        var m = vol == null ? 1 : vol, v = SFX_WAV_VOL * (SFX_LOUD[name] || 1) * m * SM.seScale;
        if (sfxRaw[name] && !sfxBuf[name]) {
          var ctx0 = ac(), raw = sfxRaw[name]; sfxRaw[name] = null;
          if (ctx0) { try { ctx0.decodeAudioData(raw, function (b) { sfxBuf[name] = b; }, function () {}); } catch (e) {} }
        }
        if (sfxBuf[name]) {
          if (v <= 0.002) return;
          var ctx = ac(); if (!ctx) return;
          try { var src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = sfxBuf[name]; g.gain.value = Math.min(1, v); src.connect(g); g.connect(ctx.destination); src.start(); return; } catch (e) {}
        }
        if (sfxEl[name]) {
          if (v <= 0.002) return;
          try { var c = sfxEl[name].cloneNode(); c.volume = Math.min(1, v); var pr = c.play(); if (pr && pr.catch) pr.catch(function () {}); return; } catch (e) {}
        }
        sfxSynth(name, m);
      }
      sfxProbe();

      function sndPlace() { sfx('place'); }
      function sndRotate() { sfx('rotate'); }
      function sndErase() { sfx('erase'); }
      function sndToggle() { sfx('toggle'); }
      function sndCoin() { sfx('coin'); }
      function sndBuy() { sfx('buy'); }
      var chugAlt = false;
      function sndChug() {
        chugAlt = !chugAlt;
        // MP3走行音（TrainRun01〜04.mp3）が再生中のときは合成チャグ音を控えめにして馴染ませる
        sfx(chugAlt ? 'chug1' : 'chug2', SM.runPlaying ? 0.45 : 1);
      }

      /* ---------- サウンドマネージャー内部状態 ---------- */
      var SM = {
        unlocked: false,
        inBuild: false,
        isRunning: true,
        currentView: 'mapView',
        env: { time: 'day', rain: false },

        // 1. BGM ランダムプレイリスト（MP3のみ対象・曲間15秒インターバル）
        bgmFiles: [
          'BGM/townBGM01.mp3',
          'BGM/townBGM02.mp3',
          'BGM/townBGM03.mp3',
          'BGM/townBGM04.mp3',
          'BGM/townBGM05.mp3',
          'BGM/townBGM06.mp3',
          'BGM/townBGM07.mp3'
        ],
        bgmQueue: [],
        bgmAudio: null,
        bgmPlaying: false,
        bgmInInterval: false,
        bgmIntervalTimer: null,
        BGM_INTERVAL_MS: 15000,
        BGM_VOL_NORMAL: 0.56,
        BGM_VOL_BUILD: 0.32,
        bgmScale: 1.0, // 0.0〜1.0（音ボタンで調整）
        seScale: 1.0,  // 0.0〜1.0（音ボタンで調整）

        // 2. 走行音（TrainRun01〜04.mp3）
        runFiles: [
          'SE/TrainRun01.mp3',
          'SE/TrainRun02.mp3',
          'SE/TrainRun03.mp3',
          'SE/TrainRun04.mp3'
        ],
        runQueue: [],
        runAudio: null,
        runPlaying: false,
        RUN_VOL_INTERVAL: 0.42, // BGMの15秒インターバル中はしっかり聴かせる
        RUN_VOL_WITH_BGM: 0.16, // BGM再生中はうっすら重ねる

        // 3. 警笛（SE/ に実際に置いてある警笛ファイルだけを列挙。無い/読めないときはランダム合成警笛）
        //    警笛を追加したら、ここに 'SE/ファイル名.mp3' を1行足す（存在しないファイルは書かない＝404を出さない）
        hornCandidateFiles: [
          'SE/TrainHorn_aw2_std_305Hz.mp3',
          'SE/TrainHorn_ef66_freight_262Hz.mp3'
        ],
        availableHorns: [],
        hornsProbed: false,
        lastHornTime: 0,

        // 4. 踏切（カンカン）・発車ベル（プルルルル）― SE/Crossing.mp3, SE/Bell.mp3 固定
        crossings: {},        // { [id]: { audio, panner, vol, pan } }
        crossingPollTimer: null,
        lastCrossingTime: 0,  // 最後に踏切を鳴らした時刻 (ms)
        lastBellTime: 0,      // 最後に発車ベルを鳴らした時刻 (ms)
        SE_COOLDOWN_MS: 60000, // 1分経過で再び100%鳴るようにリセット

        // 5. 環境音（実際に置いてあるファイルだけを列挙。無ければWebAudio合成雨音／時間帯音はなし）
        //    時間帯の環境音を作ったら morning / day / evening / night: 'SE/Env_xxx.mp3' を足す
        envCandidateFiles: {
          rain: 'SE/Rain.ogg'
        },
        envStatus: {}, // 'ok' | 'missing'
        rainTracks: [null, null],
        rainActiveIdx: 0,
        rainCrossfading: false,
        rainMasterVol: 0,
        rainTargetVol: 0,
        rainLastTick: 0,
        rainRafId: null,
        RAIN_TARGET_VOL: 0.12, // あめの おとは ひかえめに（0.28 → 0.12。ユーザーの ようぼうで Claude Code が へんこう）
        timeEnvAudio: null,
        currentTimeEnvKey: '',
        synthRainNodes: null
      };

      function smShuffle(arr) {
        var a = arr.slice();
        for (var i = a.length - 1; i > 0; i--) {
          var j = Math.floor(Math.random() * (i + 1));
          var t = a[i]; a[i] = a[j]; a[j] = t;
        }
        return a;
      }

      /* ---------- 3. 警笛ランダム再生（ファイル優先＋6種リアル合成フォールバック） ---------- */
      function probeHornFilesOnce() {
        if (SM.hornsProbed) return;
        SM.hornsProbed = true;
        SM.hornCandidateFiles.forEach(function (src) {
          try {
            var a = new Audio();
            a.preload = 'metadata';
            a.addEventListener('loadedmetadata', function () {
              if (SM.availableHorns.indexOf(src) < 0) SM.availableHorns.push(src);
            });
            a.src = src;
          } catch (e) {}
        });
      }

      // 物理モデル風・6種類の合成警笛バリエーション（SE/Horn*.mp3 が無いとき、または混在用）
      var SYNTH_HORN_PRESETS = [
        // 0: 国鉄 AW-2 標準2和音タイフォン (305Hz + 382Hz)
        function (ctx) { playSynthTyfon(ctx, 305, 382, 0.48, 0.05, 1.08); },
        // 1: 国鉄 AW-5 高音単音タイフォン (475Hz)
        function (ctx) { playSynthTyfon(ctx, 475, 0, 0.42, 0.04, 1.05); },
        // 2: JR西 223/225系 電笛＋空笛2和音 (523+659Hz -> 312+392Hz)
        function (ctx) {
          playSynthElecHorn(ctx, 523, 659, 0.35, 0);
          playSynthTyfon(ctx, 312, 392, 0.45, 0.06, 1.06);
        },
        // 3: JR東 E233/E235系 電子ホーン2和音 (622Hz + 784Hz)
        function (ctx) { playSynthElecHorn(ctx, 622, 784, 0.45, 0); },
        // 4: 新幹線 重厚ローピッチタイフォン (245Hz + 308Hz)
        function (ctx) { playSynthTyfon(ctx, 245, 308, 0.55, 0.06, 1.07); },
        // 5: 短発2連カット警笛「ファン・ファンッ！」(318Hz + 400Hz)
        function (ctx) {
          playSynthTyfon(ctx, 318, 400, 0.18, 0.025, 1.05, 0);
          playSynthTyfon(ctx, 318, 400, 0.34, 0.035, 1.06, 0.23);
        }
      ];

      function playSynthTyfon(ctx, f1, f2, dur, atk, bendRatio, delaySec) {
        try {
          var t0 = ctx.currentTime + (delaySec || 0);
          var freqs = f2 > 0 ? [f1, f2] : [f1];
          freqs.forEach(function (f, idx) {
            var osc = ctx.createOscillator();
            var harm = ctx.createOscillator();
            var lpf = ctx.createBiquadFilter();
            var g = ctx.createGain();
            var gh = ctx.createGain();

            osc.type = 'sawtooth';
            harm.type = 'square';
            var fStart = f / (bendRatio || 1.06);
            osc.frequency.setValueAtTime(fStart, t0);
            osc.frequency.exponentialRampToValueAtTime(f, t0 + (atk || 0.05));
            osc.frequency.setValueAtTime(f, t0 + dur * 0.82);
            osc.frequency.exponentialRampToValueAtTime(f * 0.96, t0 + dur + 0.1);

            // 立ち上がりのかすれ第2倍音
            harm.frequency.setValueAtTime(f * 2.003, t0);
            gh.gain.setValueAtTime(0.001, t0);
            gh.gain.linearRampToValueAtTime(0.045, t0 + (atk || 0.05) * 0.6);
            gh.gain.exponentialRampToValueAtTime(0.005, t0 + dur);

            lpf.type = 'lowpass';
            lpf.frequency.setValueAtTime(600, t0);
            lpf.frequency.exponentialRampToValueAtTime(2400, t0 + (atk || 0.05));
            lpf.frequency.exponentialRampToValueAtTime(800, t0 + dur + 0.1);

            var peak = (freqs.length > 1 ? 0.055 : 0.08) * (idx === 1 ? 0.9 : 1);
            g.gain.setValueAtTime(0.0001, t0);
            g.gain.linearRampToValueAtTime(peak, t0 + (atk || 0.05) + idx * 0.012);
            g.gain.setValueAtTime(peak * 0.92, t0 + Math.max(0.06, dur - 0.05));
            g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur + 0.11);

            osc.connect(lpf);
            harm.connect(gh);
            gh.connect(lpf);
            lpf.connect(g);
            g.connect(ctx.destination);

            osc.start(t0);
            harm.start(t0);
            osc.stop(t0 + dur + 0.13);
            harm.stop(t0 + dur + 0.13);
          });
        } catch (e) {}
      }

      function playSynthElecHorn(ctx, f1, f2, dur, delaySec) {
        try {
          var t0 = ctx.currentTime + (delaySec || 0);
          [f1, f2].forEach(function (f) {
            if (!f) return;
            var o = ctx.createOscillator();
            var lpf = ctx.createBiquadFilter();
            var g = ctx.createGain();
            o.type = 'sawtooth';
            o.frequency.setValueAtTime(f, t0);
            lpf.type = 'lowpass';
            lpf.frequency.setValueAtTime(2600, t0);
            g.gain.setValueAtTime(0.0001, t0);
            g.gain.linearRampToValueAtTime(0.045, t0 + 0.015);
            g.gain.setValueAtTime(0.04, t0 + Math.max(0.03, dur - 0.04));
            g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur + 0.05);
            o.connect(lpf); lpf.connect(g); g.connect(ctx.destination);
            o.start(t0); o.stop(t0 + dur + 0.07);
          });
        } catch (e) {}
      }

      function sndWhistle(force) {
        if (typeof muted !== 'undefined' && muted) return;
        var now = performance.now();
        var isForced = (force === true) || SM.hornForceNext;
        SM.hornForceNext = false;

        if (!isForced) {
          // 連続鳴動ガード（最低3秒空ける）＋ 1分未満なら35%に間引く（初回・1分経過後は100%）
          if (SM.lastHornTime && (now - SM.lastHornTime) < 3000) return;
          if (!shouldPlayWithCooldown(SM.lastHornTime, 0.35)) return;
        } else {
          if (now - SM.lastHornTime < 150) return; // 手動ボタン連打の二重発火のみ防止
        }
        SM.lastHornTime = now;

        probeHornFilesOnce();

        // SM.hornCandidateFiles に登録されたMP3が見つかっている場合はそこからランダムで再生
        if (SM.availableHorns.length > 0) {
          var hVol = 0.32 * SM.seScale;
          if (hVol <= 0.002) return;
          var src = SM.availableHorns[Math.floor(Math.random() * SM.availableHorns.length)];
          try {
            var ha = new Audio(src);
            ha.volume = hVol;
            var p = ha.play();
            if (p && p.catch) p.catch(function () { playRandomSynthHorn(); });
            return;
          } catch (e) {}
        }
        playRandomSynthHorn();
      }

      function playRandomSynthHorn() {
        var ctx = ac(); if (!ctx) return;
        var fn = SYNTH_HORN_PRESETS[Math.floor(Math.random() * SYNTH_HORN_PRESETS.length)];
        fn(ctx);
      }

      /* ---------- 1. BGM ランダムプレイリスト ＆ 15秒インターバル ---------- */
      function nextBgmSrc() {
        if (!SM.bgmQueue.length) SM.bgmQueue = smShuffle(SM.bgmFiles);
        return SM.bgmQueue.pop();
      }

      function startBgmTrack() {
        if (!SM.unlocked || (typeof muted !== 'undefined' && muted)) return;
        if (SM.bgmIntervalTimer) { clearTimeout(SM.bgmIntervalTimer); SM.bgmIntervalTimer = null; }
        SM.bgmInInterval = false;

        if (!SM.bgmAudio) {
          SM.bgmAudio = new Audio();
          SM.bgmAudio.preload = 'auto';
          SM.bgmAudio.addEventListener('ended', onBgmEnded);
          SM.bgmAudio.addEventListener('error', onBgmEnded);
        }
        var src = nextBgmSrc();
        SM.bgmAudio.src = src;
        SM.bgmAudio.volume = (SM.inBuild ? SM.BGM_VOL_BUILD : SM.BGM_VOL_NORMAL) * SM.bgmScale;
        if (SM.bgmScale <= 0.005) {
          SM.bgmPlaying = false;
          return;
        }
        var p = SM.bgmAudio.play();
        if (p && p.then) {
          p.then(function () {
            SM.bgmPlaying = true;
            syncTrainRunLoop();
          }).catch(function () {
            SM.bgmPlaying = false;
          });
        } else {
          SM.bgmPlaying = true;
          syncTrainRunLoop();
        }
      }

      function onBgmEnded() {
        SM.bgmPlaying = false;
        SM.bgmInInterval = true;
        // 15秒のインターバル中は走行音（TrainRun）をしっかり鳴らしてつなぐ
        syncTrainRunLoop();
        if (SM.bgmIntervalTimer) clearTimeout(SM.bgmIntervalTimer);
        SM.bgmIntervalTimer = setTimeout(function () {
          SM.bgmIntervalTimer = null;
          SM.bgmInInterval = false;
          if (! (typeof muted !== 'undefined' && muted)) startBgmTrack();
        }, SM.BGM_INTERVAL_MS);
      }

      function syncBgmVolume() {
        if (!SM.bgmAudio) {
          // 初回タップ（unlock）時は bgmAudio がまだ無いので、ここで1曲目を始める
          if (SM.unlocked && !(typeof muted !== 'undefined' && muted) && !SM.bgmInInterval) startBgmTrack();
          return;
        }
        if (typeof muted !== 'undefined' && muted) {
          try { SM.bgmAudio.pause(); } catch (e) {}
          SM.bgmPlaying = false;
          return;
        }
        var targetVol = (SM.inBuild ? SM.BGM_VOL_BUILD : SM.BGM_VOL_NORMAL) * SM.bgmScale;
        if (SM.bgmScale <= 0.005) {
          try { SM.bgmAudio.pause(); } catch (e) {}
          SM.bgmPlaying = false;
          return;
        }
        SM.bgmAudio.volume = targetVol;
        if (SM.unlocked && !SM.bgmPlaying && !SM.bgmInInterval) {
          startBgmTrack();
        } else if (SM.bgmAudio.paused && SM.bgmPlaying) {
          try { var p = SM.bgmAudio.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
        }
      }

      /* ---------- 2. 走行音（SE/TrainRun01〜04.mp3）ループとBGM間つなぎ ---------- */
      function nextRunSrc() {
        if (!SM.runQueue.length) SM.runQueue = smShuffle(SM.runFiles);
        return SM.runQueue.pop();
      }

      function shouldPlayTrainRun() {
        if (!SM.unlocked) return false;
        if (typeof muted !== 'undefined' && muted) return false;
        if (SM.inBuild || !SM.isRunning || SM.currentView !== 'mapView') return false;
        return true;
      }

      function playNextTrainRun() {
        if (!shouldPlayTrainRun()) {
          stopTrainRunLoop();
          return;
        }
        if (!SM.runAudio) {
          SM.runAudio = new Audio();
          SM.runAudio.preload = 'auto';
          SM.runAudio.addEventListener('ended', function () {
            SM.runPlaying = false;
            if (shouldPlayTrainRun()) playNextTrainRun();
          });
          SM.runAudio.addEventListener('error', function () {
            SM.runPlaying = false;
          });
        }
        SM.runAudio.src = nextRunSrc();
        // BGMが15秒インターバルで休止中は走行音を主役に、BGM再生中は控えめにする
        SM.runAudio.volume = (SM.bgmPlaying ? SM.RUN_VOL_WITH_BGM : SM.RUN_VOL_INTERVAL) * SM.seScale;
        var p = SM.runAudio.play();
        if (p && p.then) {
          p.then(function () { SM.runPlaying = true; }).catch(function () { SM.runPlaying = false; });
        } else {
          SM.runPlaying = true;
        }
      }

      function stopTrainRunLoop() {
        SM.runPlaying = false;
        if (SM.runAudio) {
          try { SM.runAudio.pause(); } catch (e) {}
        }
      }

      function syncTrainRunLoop() {
        if (!shouldPlayTrainRun()) {
          stopTrainRunLoop();
          return;
        }
        if (SM.runAudio && SM.runPlaying) {
          SM.runAudio.volume = (SM.bgmPlaying ? SM.RUN_VOL_WITH_BGM : SM.RUN_VOL_INTERVAL) * SM.seScale;
        } else {
          playNextTrainRun();
        }
      }

      /* ---------- 4. 環境音（雨 SE/Rain.mp3 等 ＋ WebAudio雨音フォールバック） ---------- */
      function startSynthRain() {
        if (SM.synthRainNodes) return;
        var ctx = ac(); if (!ctx) return;
        try {
          var len = ctx.sampleRate * 2;
          var buf = ctx.createBuffer(1, len, ctx.sampleRate);
          var d = buf.getChannelData(0);
          for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
          var src = ctx.createBufferSource();
          src.buffer = buf;
          src.loop = true;

          var bpf = ctx.createBiquadFilter();
          bpf.type = 'bandpass';
          bpf.frequency.value = 1350;
          bpf.Q.value = 0.75;

          var g = ctx.createGain();
          g.gain.setValueAtTime(0.0001, ctx.currentTime);
          g.gain.linearRampToValueAtTime(0.045, ctx.currentTime + 1.2);

          src.connect(bpf); bpf.connect(g); g.connect(ctx.destination);
          src.start();
          SM.synthRainNodes = { src: src, gain: g };
        } catch (e) {}
      }

      function stopSynthRain() {
        if (!SM.synthRainNodes) return;
        var nodes = SM.synthRainNodes;
        SM.synthRainNodes = null;
        try {
          var ctx = ac();
          if (ctx) {
            nodes.gain.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.5);
            setTimeout(function () { try { nodes.src.stop(); nodes.gain.disconnect(); } catch (e) {} }, 550);
          } else {
            nodes.src.stop();
          }
        } catch (e) {}
      }

      function ensureRainTracks() {
        for (var i = 0; i < 2; i++) {
          if (!SM.rainTracks[i]) {
            var a = new Audio(SM.envCandidateFiles.rain);
            a.loop = false;
            a.preload = 'auto';
            a.volume = 0;
            a.addEventListener('error', function () {
              stopRainLoopImmediate();
              SM.envStatus.rain = 'missing';
              if (SM.env.rain && !(typeof muted !== 'undefined' && muted)) startSynthRain();
            });
            SM.rainTracks[i] = a;
          }
        }
      }

      function stopRainLoopImmediate() {
        if (SM.rainRafId) {
          cancelAnimationFrame(SM.rainRafId);
          SM.rainRafId = null;
        }
        SM.rainCrossfading = false;
        SM.rainMasterVol = 0;
        SM.rainTargetVol = 0;
        for (var i = 0; i < 2; i++) {
          if (SM.rainTracks[i]) {
            try { SM.rainTracks[i].pause(); SM.rainTracks[i].volume = 0; } catch (e) {}
          }
        }
      }

      function tickRainCrossfade(nowMs) {
        if (!SM.unlocked || (typeof muted !== 'undefined' && muted)) {
          stopRainLoopImmediate();
          return;
        }
        var dt = SM.rainLastTick ? Math.min(0.1, (nowMs - SM.rainLastTick) / 1000) : 0.016;
        SM.rainLastTick = nowMs;

        // 全体のフェードイン (1.8秒) / フェードアウト (2.0秒)
        if (SM.rainMasterVol < SM.rainTargetVol) {
          SM.rainMasterVol = Math.min(SM.rainTargetVol, SM.rainMasterVol + (SM.RAIN_TARGET_VOL / 1.8) * dt);
        } else if (SM.rainMasterVol > SM.rainTargetVol) {
          SM.rainMasterVol = Math.max(SM.rainTargetVol, SM.rainMasterVol - (SM.RAIN_TARGET_VOL / 2.0) * dt);
        }

        if (SM.rainTargetVol <= 0 && SM.rainMasterVol <= 0.001) {
          stopRainLoopImmediate();
          return;
        }

        var curIdx = SM.rainActiveIdx;
        var nextIdx = 1 - curIdx;
        var cur = SM.rainTracks[curIdx];
        var next = SM.rainTracks[nextIdx];
        if (!cur || !next) {
          SM.rainRafId = requestAnimationFrame(tickRainCrossfade);
          return;
        }

        var dur = (cur.duration && isFinite(cur.duration)) ? cur.duration : 0;
        // ファイル長に応じたクロスフェード幅（1.67秒なら約0.6秒、長いファイルなら1.4秒）
        var xfadeSec = dur > 0.5 ? Math.min(1.4, Math.max(0.35, dur * 0.38)) : 0.55;

        // 終端が近づいたらもう片方のトラックを先頭から重ねて再生開始
        if (!SM.rainCrossfading && dur > 0.5 && cur.currentTime >= (dur - xfadeSec)) {
          SM.rainCrossfading = true;
          try {
            next.currentTime = 0;
            next.volume = 0;
            var pn = next.play();
            if (pn && pn.catch) pn.catch(function () {});
          } catch (e) {}
        }

        if (SM.rainCrossfading) {
          var prog = Math.min(1, (next.currentTime || 0) / xfadeSec);
          // 等パワー・クロスフェード（音量の谷を作らない）
          var gainCur = Math.cos(prog * Math.PI * 0.5);
          var gainNext = Math.sin(prog * Math.PI * 0.5);
          try {
            cur.volume = Math.max(0, Math.min(1, SM.rainMasterVol * gainCur));
            next.volume = Math.max(0, Math.min(1, SM.rainMasterVol * gainNext));
          } catch (e) {}

          if (prog >= 1 || cur.ended) {
            try { cur.pause(); cur.volume = 0; } catch (e) {}
            SM.rainActiveIdx = nextIdx;
            SM.rainCrossfading = false;
          }
        } else {
          try { cur.volume = Math.max(0, Math.min(1, SM.rainMasterVol)); } catch (e) {}
          // 万が一クロスフェード前に終わってしまった場合の保険
          if (cur.ended) {
            try {
              cur.currentTime = 0;
              var pr2 = cur.play();
              if (pr2 && pr2.catch) pr2.catch(function () {});
            } catch (e) {}
          }
        }

        SM.rainRafId = requestAnimationFrame(tickRainCrossfade);
      }

      function syncEnvironmentAudio() {
        if (!SM.unlocked || (typeof muted !== 'undefined' && muted)) {
          stopRainLoopImmediate();
          if (SM.timeEnvAudio) { try { SM.timeEnvAudio.pause(); } catch (e) {} }
          stopSynthRain();
          return;
        }

        // 雨音の同期（2トラック交互クロスフェードで継ぎ目ゼロのループ再生＋フェードイン/アウト）
        if (SM.env.rain) {
          if (SM.envStatus.rain === 'missing') {
            startSynthRain();
          } else {
            ensureRainTracks();
            SM.rainTargetVol = SM.RAIN_TARGET_VOL * SM.seScale;
            var cur = SM.rainTracks[SM.rainActiveIdx];
            if (cur && cur.paused) {
              try {
                cur.currentTime = 0;
                cur.volume = 0;
                var pr = cur.play();
                if (pr && pr.catch) {
                  pr.catch(function () {
                    SM.envStatus.rain = 'missing';
                    if (SM.env.rain) startSynthRain();
                  });
                }
              } catch (e) {}
            }
            if (!SM.rainRafId) {
              SM.rainLastTick = performance.now();
              SM.rainRafId = requestAnimationFrame(tickRainCrossfade);
            }
          }
        } else {
          SM.rainTargetVol = 0;
          stopSynthRain();
        }

        // 時間帯の環境音（SE/Env_morning.mp3 等が追加されたら自動で再生）
        var tKey = SM.env.time || 'day';
        var tSrc = SM.envCandidateFiles[tKey];
        if (tSrc && SM.envStatus[tKey] !== 'missing') {
          if (SM.currentTimeEnvKey !== tKey) {
            SM.currentTimeEnvKey = tKey;
            if (!SM.timeEnvAudio) {
              SM.timeEnvAudio = new Audio();
              SM.timeEnvAudio.loop = true;
              SM.timeEnvAudio.volume = 0.20;
            }
            SM.timeEnvAudio.onerror = function () { SM.envStatus[tKey] = 'missing'; };
            SM.timeEnvAudio.src = tSrc;
          }
          var pt = SM.timeEnvAudio.play();
          if (pt && pt.catch) pt.catch(function () { SM.envStatus[tKey] = 'missing'; });
        }
      }

      /* ---------- 5. 電車タップ時のランダム警笛トリガー（sound-module内完結） ---------- */
      (function setupTrainTapWhistle() {
        var downInfo = null;
        document.addEventListener('pointerdown', function (e) {
          // 最初のユーザー操作でオーディオ＆BGM解禁
          if (!SM.unlocked) {
            SM.unlocked = true;
            ac();
            probeHornFilesOnce();
            syncBgmVolume();
            syncTrainRunLoop();
            syncEnvironmentAudio();
          }

          if (typeof buildMode !== 'undefined' && buildMode) { downInfo = null; return; }
          var boardEl = document.getElementById('board');
          if (boardEl && (e.target === boardEl || boardEl.contains(e.target))) {
            try {
              if (typeof cellFromEvent === 'function' && typeof hitTrain === 'function') {
                var c = cellFromEvent(e);
                var hit = hitTrain(c.sx, c.sy);
                if (hit >= 0) {
                  downInfo = { x: e.clientX, y: e.clientY, hit: hit };
                  return;
                }
              }
            } catch (err) {}
          }
          downInfo = null;
        }, true);

        document.addEventListener('pointerup', function (e) {
          // ① マップ上の電車をドラッグせず軽くタップしたとき → 警笛をランダム吹鳴！
          if (downInfo && Math.hypot(e.clientX - downInfo.x, e.clientY - downInfo.y) <= 10) {
            sndWhistle();
          }
          downInfo = null;
        }, true);

        // ② 右側ドックの走っている電車チップをタップしたときも警笛をランダム吹鳴！
        // ③ 画面の警笛ボタン（#whistleBtn）を直接押したときは間引かず必ず鳴らす
        document.addEventListener('click', function (e) {
          if (!e.target || !e.target.closest) return;
          if (e.target.closest('#whistleBtn')) {
            SM.hornForceNext = true;
            return;
          }
          var chip = e.target.closest('.dock-chip');
          if (chip && !chip.classList.contains('parked') && !chip.classList.contains('placing')) {
            sndWhistle();
          }
        }, true);
      })();

      /* ---------- 6. 踏切（カンカン）＆ 発車ベル（距離減衰・左右パン・1分クールダウン付き） ---------- */
      function calcSpatialVol(dist, visible, maxVol) {
        if (typeof muted !== 'undefined' && muted) return 0;
        if (visible === false) return 0;
        var d = typeof dist === 'number' ? dist : 0;
        if (d >= 12) return 0;
        var norm = Math.max(0, 1 - d / 12);
        return maxVol * Math.pow(norm, 1.6) * SM.seScale;
      }

      // 画面中央（リスナー）から見て対象が左なら負・右なら正のパン値 (-0.85〜+0.85)
      function calcSpatialPan(x) {
        try {
          if (typeof x !== 'number' || !window.densha || typeof window.densha.cameraCenter !== 'function') return 0;
          var c = window.densha.cameraCenter();
          if (!c || typeof c.x !== 'number') return 0;
          var dx = x - c.x;
          return Math.max(-0.85, Math.min(0.85, dx / 7.5));
        } catch (e) { return 0; }
      }

      // HTTP/HTTPS環境では Audio 要素にも StereoPannerNode を接続（file://直開き時はCORS無音化を防ぐため通常再生）
      function attachPannerToAudio(audio, panVal) {
        if (typeof location !== 'undefined' && location.protocol === 'file:') return null;
        var ctx = ac();
        if (!ctx || !ctx.createMediaElementSource || !ctx.createStereoPanner) return null;
        try {
          var src = ctx.createMediaElementSource(audio);
          var panner = ctx.createStereoPanner();
          panner.pan.setValueAtTime(panVal || 0, ctx.currentTime);
          src.connect(panner);
          panner.connect(ctx.destination);
          return panner;
        } catch (e) {
          return null;
        }
      }

      function updatePannerValue(panner, panVal) {
        if (!panner || !AC) return;
        try { panner.pan.setTargetAtTime(panVal || 0, AC.currentTime, 0.05); } catch (e) {}
      }

      // 初回または前回鳴動から1分経過していれば100%、それ以外は低確率に間引く
      function shouldPlayWithCooldown(lastTime, repeatProb) {
        var now = performance.now();
        if (!lastTime || (now - lastTime) >= SM.SE_COOLDOWN_MS) return true;
        return Math.random() < repeatProb;
      }

      function ensureCrossingAudio(entry) {
        if (entry.audio) return;
        try {
          var a = new Audio('SE/Crossing.mp3');
          a.loop = true;
          a.volume = entry.vol;
          entry.panner = attachPannerToAudio(a, entry.pan);
          entry.audio = a;
          var p = a.play();
          if (p && p.catch) p.catch(function () {});
        } catch (e) {}
      }

      function updateCrossingEntrySpatial(entry, vol, pan) {
        entry.vol = vol;
        entry.pan = pan;
        updatePannerValue(entry.panner, pan);
        if (entry.audio) {
          if (vol <= 0.003) {
            if (!entry.audio.paused) { try { entry.audio.pause(); } catch (e) {} }
          } else {
            entry.audio.volume = vol;
            if (entry.audio.paused && SM.unlocked && !(typeof muted !== 'undefined' && muted)) {
              try {
                var p = entry.audio.play();
                if (p && p.catch) p.catch(function () {});
              } catch (e) {}
            }
          }
        }
      }

      function startCrossingLoop(d) {
        if (!d || d.id == null) return;
        var id = String(d.id);
        var existing = SM.crossings[id];
        if (!existing) {
          // 既に別の踏切が鳴っていない場合も含め、1分以内なら確率15%に抑える（初回・1分経過後は100%）
          if (!shouldPlayWithCooldown(SM.lastCrossingTime, 0.15)) return;
          SM.lastCrossingTime = performance.now();
        }
        var vol = calcSpatialVol(d.dist, d.visible, 0.16); // BGMより控えめ
        var pan = calcSpatialPan(d.x);
        var entry = existing;
        if (!entry) {
          entry = { id: id, audio: null, panner: null, synthTimer: null, vol: vol, pan: pan, phase: 0 };
          SM.crossings[id] = entry;
          if (SM.unlocked && vol > 0.003) ensureCrossingAudio(entry);
        } else {
          updateCrossingEntrySpatial(entry, vol, pan);
          if (SM.unlocked && vol > 0.003) ensureCrossingAudio(entry);
        }
        ensureCrossingPolling();
      }

      function stopCrossingLoop(id) {
        var key = String(id);
        var entry = SM.crossings[key];
        if (!entry) return;
        SM.lastCrossingTime = performance.now();
        delete SM.crossings[key];
        if (entry.audio) {
          try { entry.audio.pause(); entry.audio.src = ''; } catch (e) {}
          entry.audio = null;
          entry.panner = null;
        }
        if (entry.synthTimer) {
          clearInterval(entry.synthTimer);
          entry.synthTimer = null;
        }
        if (Object.keys(SM.crossings).length === 0 && SM.crossingPollTimer) {
          clearInterval(SM.crossingPollTimer);
          SM.crossingPollTimer = null;
        }
      }

      function stopAllCrossings() {
        Object.keys(SM.crossings).forEach(function (id) { stopCrossingLoop(id); });
      }

      function pollCrossingsDistance() {
        var ids = Object.keys(SM.crossings);
        if (!ids.length) {
          if (SM.crossingPollTimer) { clearInterval(SM.crossingPollTimer); SM.crossingPollTimer = null; }
          return;
        }
        if (!window.densha || typeof window.densha.activeCrossings !== 'function') return;
        var active = window.densha.activeCrossings() || [];
        var activeMap = {};
        for (var i = 0; i < active.length; i++) {
          activeMap[String(active[i].id)] = active[i];
        }
        ids.forEach(function (id) {
          var info = activeMap[id];
          if (!info) {
            stopCrossingLoop(id);
            return;
          }
          var vol = calcSpatialVol(info.dist, info.visible, 0.16);
          var pan = calcSpatialPan(info.x);
          var entry = SM.crossings[id];
          if (entry) {
            updateCrossingEntrySpatial(entry, vol, pan);
            if (SM.unlocked && vol > 0.003) ensureCrossingAudio(entry);
          }
        });
      }

      function ensureCrossingPolling() {
        if (SM.crossingPollTimer) return;
        SM.crossingPollTimer = setInterval(pollCrossingsDistance, 250);
      }

      function playDepartureBell(d) {
        if (!SM.unlocked || (typeof muted !== 'undefined' && muted)) return;
        var isBig = d && d.kind === 'station_big';
        var vol = calcSpatialVol(d ? d.dist : 0, d ? d.visible : true, isBig ? 0.36 : 0.28);
        if (vol <= 0.005) return;

        // 初回・1分経過後は100%、1分以内なら20%に間引く
        if (!shouldPlayWithCooldown(SM.lastBellTime, 0.20)) return;
        SM.lastBellTime = performance.now();

        var pan = calcSpatialPan(d ? d.x : undefined);
        try {
          var ba = new Audio('SE/Bell.mp3');
          ba.volume = vol;
          attachPannerToAudio(ba, pan);
          var p = ba.play();
          if (p && p.catch) p.catch(function () {});
        } catch (e) {}
      }

      function playTrainDepartSignal(d) {
        if (!SM.unlocked || (typeof muted !== 'undefined' && muted)) return;
        var vol = calcSpatialVol(d ? d.dist : 0, d ? d.visible : true, 0.13);
        if (vol <= 0.005) return;
        // 発車合図も1分以内は25%に抑える
        if (!shouldPlayWithCooldown(SM.lastBellTime, 0.25)) return;
        var pan = calcSpatialPan(d ? d.x : undefined);
        // 発車の合図：短い控えめな空気笛「プッ」
        tone(312, 0.16, 'triangle', vol * 0.7, 0, 325, pan);
        tone(392, 0.16, 'triangle', vol * 0.55, 0.01, 405, pan);
      }

      /* ---------- ゲーム本体からの通知フック ---------- */
      function soundEvent(name, detail) {
        detail = detail || {};
        if (name === 'build-enter') {
          SM.inBuild = true;
          syncBgmVolume();
          syncTrainRunLoop();
        } else if (name === 'build-exit') {
          SM.inBuild = false;
          syncBgmVolume();
          syncTrainRunLoop();
        } else if (name === 'run') {
          SM.isRunning = !!detail.running;
          syncTrainRunLoop();
        } else if (name === 'station-stop') {
          // 駅到着＆収入時の心地よいチャイム
          var big = detail.kind === 'station_big';
          tone(big ? 880 : 784, 0.09, 'triangle', 0.06);
          tone(big ? 1175 : 1046, 0.15, 'triangle', 0.06, 0.08);
        } else if (name === 'departure-bell') {
          playDepartureBell(detail);
        } else if (name === 'train-depart') {
          playTrainDepartSignal(detail);
        } else if (name === 'crossing-start') {
          startCrossingLoop(detail);
        } else if (name === 'crossing-stop') {
          if (detail && detail.id != null) stopCrossingLoop(detail.id);
        } else if (name === 'switch') {
          // ポイント切替のガチャン音
          tone(190, 0.045, 'square', 0.04, 0, 120);
        } else if (name === 'grow-start') {
          // 工事開始のトントン音
          tone(280, 0.05, 'square', 0.028);
          tone(320, 0.05, 'square', 0.028, 0.09);
        } else if (name === 'grow-complete') {
          // 建物完成ファンファーレ
          tone(587, 0.08, 'triangle', 0.055);
          tone(740, 0.08, 'triangle', 0.055, 0.08);
          tone(880, 0.14, 'triangle', 0.06, 0.16);
        } else if (name === 'new-map') {
          stopAllCrossings();
        } else if (name === 'view') {
          SM.currentView = detail.id || 'mapView';
          syncTrainRunLoop();
          pollCrossingsDistance();
        } else if (name === 'mute') {
          if (detail.muted) {
            if (SM.bgmAudio) { try { SM.bgmAudio.pause(); } catch (e) {} }
            SM.bgmPlaying = false;
            stopTrainRunLoop();
            syncEnvironmentAudio();
            pollCrossingsDistance();
          } else {
            syncBgmVolume();
            syncTrainRunLoop();
            syncEnvironmentAudio();
            pollCrossingsDistance();
          }
        }
      }

      function soundEnv(state) {
        if (!state) return;
        SM.env = { time: state.time || 'day', rain: !!state.rain };
        syncEnvironmentAudio();
      }

      /* ---------- 7. おとボタン（#soundBtn）音量バランス調整ポップアップ ---------- */
      (function setupSoundBalanceUI() {
        var VOL_STORE_KEY = 'densha-sound-vol-v1';
        try {
          var saved = JSON.parse(localStorage.getItem(VOL_STORE_KEY) || 'null');
          if (saved) {
            if (typeof saved.bgm === 'number') SM.bgmScale = Math.max(0, Math.min(1, saved.bgm));
            if (typeof saved.se === 'number') SM.seScale = Math.max(0, Math.min(1, saved.se));
          }
        } catch (e) {}

        function saveVolPrefs() {
          try {
            localStorage.setItem(VOL_STORE_KEY, JSON.stringify({ bgm: SM.bgmScale, se: SM.seScale }));
          } catch (e) {}
        }

        function applyAllVolumes() {
          syncBgmVolume();
          syncTrainRunLoop();
          if (SM.env && SM.env.rain) {
            SM.rainTargetVol = SM.RAIN_TARGET_VOL * SM.seScale;
          }
          pollCrossingsDistance();
          saveVolPrefs();
        }

        var popup = null;
        var bgmInput = null, seInput = null, bgmPct = null, sePct = null, muteBtn = null;

        function syncPopupUI() {
          if (!popup) return;
          var isMuted = (typeof muted !== 'undefined' && muted);
          if (bgmInput) bgmInput.value = Math.round(SM.bgmScale * 100);
          if (seInput) seInput.value = Math.round(SM.seScale * 100);
          if (bgmPct) bgmPct.textContent = Math.round(SM.bgmScale * 100) + '%';
          if (sePct) sePct.textContent = Math.round(SM.seScale * 100) + '%';
          if (muteBtn) {
            muteBtn.textContent = isMuted ? '🔊 おとを つける' : '🔇 おとを けす';
            muteBtn.style.background = isMuted ? '#3fa34d' : '#ef5d7a';
          }
        }

        function ensurePopup() {
          if (popup) return popup;
          popup = document.createElement('div');
          popup.id = 'smVolPopup';
          popup.hidden = true;
          popup.style.cssText = [
            'position:fixed', 'top:64px', 'right:12px', 'z-index:9999',
            'width:270px', 'max-width:calc(100vw - 24px)',
            'background:#fffdf7', 'color:#23405a',
            'border:3px solid #4361ee', 'border-radius:18px',
            'box-shadow:0 10px 28px rgba(0,0,0,0.22)',
            'padding:14px 16px', 'font-family:inherit',
            'display:flex', 'flex-direction:column', 'gap:12px'
          ].join(';');

          popup.innerHTML =
            '<div style="display:flex;justify-content:space-between;align-items:center;font-weight:800;font-size:15px;">' +
              '<span>🔊 おとの バランス</span>' +
              '<button id="smVolClose" type="button" style="border:none;background:#e8eef7;color:#23405a;border-radius:10px;padding:4px 10px;font-weight:700;cursor:pointer;font-size:13px;">とじる</button>' +
            '</div>' +
            '<div style="display:flex;flex-direction:column;gap:4px;">' +
              '<div style="display:flex;justify-content:space-between;font-size:13px;font-weight:700;">' +
                '<span>🎵 ミュージック (BGM)</span><span id="smBgmPct">100%</span>' +
              '</div>' +
              '<input id="smBgmRange" type="range" min="0" max="100" step="5" value="100" style="width:100%;height:26px;accent-color:#4361ee;cursor:pointer;">' +
            '</div>' +
            '<div style="display:flex;flex-direction:column;gap:4px;">' +
              '<div style="display:flex;justify-content:space-between;font-size:13px;font-weight:700;">' +
                '<span>🚃 こうかおん (SE)</span><span id="smSePct">100%</span>' +
              '</div>' +
              '<input id="smSeRange" type="range" min="0" max="100" step="5" value="100" style="width:100%;height:26px;accent-color:#ff8a3d;cursor:pointer;">' +
            '</div>' +
            '<button id="smMuteBtn" type="button" style="border:none;border-radius:12px;padding:10px;color:#fff;font-weight:800;font-size:14px;cursor:pointer;"></button>';

          document.body.appendChild(popup);
          bgmInput = popup.querySelector('#smBgmRange');
          seInput = popup.querySelector('#smSeRange');
          bgmPct = popup.querySelector('#smBgmPct');
          sePct = popup.querySelector('#smSePct');
          muteBtn = popup.querySelector('#smMuteBtn');

          bgmInput.addEventListener('input', function () {
            SM.bgmScale = parseFloat(bgmInput.value) / 100;
            if (typeof muted !== 'undefined' && muted && SM.bgmScale > 0) {
              muted = false;
              var si = document.getElementById('soundIcon');
              if (si) si.textContent = '🔊';
              soundEvent('mute', { muted: false });
            }
            syncPopupUI();
            applyAllVolumes();
          });

          seInput.addEventListener('input', function () {
            SM.seScale = parseFloat(seInput.value) / 100;
            if (typeof muted !== 'undefined' && muted && SM.seScale > 0) {
              muted = false;
              var si = document.getElementById('soundIcon');
              if (si) si.textContent = '🔊';
              soundEvent('mute', { muted: false });
            }
            syncPopupUI();
            applyAllVolumes();
          });

          seInput.addEventListener('change', function () {
            if (SM.seScale > 0.05) tone(700, 0.07, 'sine', 0.10);
          });

          muteBtn.addEventListener('click', function () {
            if (typeof muted !== 'undefined') {
              muted = !muted;
              var si = document.getElementById('soundIcon');
              if (si) si.textContent = muted ? '🔇' : '🔊';
              soundEvent('mute', { muted: muted });
              if (!muted) tone(700, 0.07, 'sine', 0.10);
              syncPopupUI();
            }
          });

          popup.querySelector('#smVolClose').addEventListener('click', function () {
            popup.style.display = 'none';
            popup.hidden = true;
          });

          // 初期表示時は隠しておく
          popup.style.display = 'none';
          return popup;
        }

        document.addEventListener('click', function (e) {
          if (!e.target || !e.target.closest) return;
          var btn = e.target.closest('#soundBtn');
          if (btn) {
            e.preventDefault();
            e.stopImmediatePropagation();
            var p = ensurePopup();
            var isOpen = !p.hidden && p.style.display !== 'none';
            if (isOpen) {
              p.style.display = 'none';
              p.hidden = true;
            } else {
              syncPopupUI();
              p.hidden = false;
              p.style.display = 'flex';
            }
            return;
          }
          if (popup && !popup.hidden && popup.style.display !== 'none' && !popup.contains(e.target)) {
            popup.style.display = 'none';
            popup.hidden = true;
          }
        }, true);
      })();
