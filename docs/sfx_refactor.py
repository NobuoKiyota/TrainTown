# 1かいだけ: index.html の tone() の かりの おとを sfx('なまえ') に おきかえる（SE/wav/なまえ.wav に さしかえ できる ように）
import re, sys
p = 'index.html'
t = open(p, encoding='utf8', newline='').read()

SFX = r'''/*SFX-BEGIN*/{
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
}/*SFX-END*/'''

ENGINE = '''
      /* ---------- 効果音（なまえつき。SE/wav/なまえ.wav が あれば それ、なければ 下の かりの 合成音） ----------
         さしかえ: SE/wav/ の 同じ なまえの wav を おきかえる だけ。ゲームは wav を SFX_WAV_VOL（0.2）× SFX_LOUD[なまえ] の 音量で ならす。
         かりの wav は 合成音の 5ばいの 大きさで つくって ある（node docs/render_sfx.js）。おおきさが あわない ときは SFX_LOUD に 1行 たす。 */
      var SFX = ''' + SFX + ''';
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
'''

# sound-module の snd 関数を おきかえ
a = t.index("      function sndPlace() {")
b = t.index("      /* ---------- サウンドマネージャー内部状態")
t = t[:a] + ENGINE.lstrip('\n') + '\n' + t[b:]

R = [
 ("tone(392, 0.08, 'triangle', 0.08); tone(523, 0.1, 'triangle', 0.08, 0.1);", "sfx('evict_move');"),
 ("tone(440, 0.1, 'triangle', 0.08); tone(370, 0.14, 'triangle', 0.08, 0.12);", "sfx('station_near');"),
 ("tone(523, 0.16, 'sine', 0.1); tone(784, 0.22, 'sine', 0.1, 0.14);", "sfx('station_chime');"),
 ("tone(660, 0.1, 'triangle', 0.12); tone(990, 0.16, 'triangle', 0.12, 0.1);", "sfx('hint_ok');"),
 ("tone(784, 0.1, 'triangle', 0.1); tone(988, 0.1, 'triangle', 0.1, 0.1); tone(1319, 0.18, 'triangle', 0.1, 0.2);", "sfx('stamp');"),
 ("tone(1400, 0.04, 'square', 0.12); tone(700, 0.07, 'square', 0.12, 0.05);", "sfx('shutter');"),
 ("tone(660, 0.07, 'sine', 0.1); tone(880, 0.07, 'sine', 0.1, 0.08);", "sfx('trace_choice');"),
 ("tone(520, 0.07, 'triangle', 0.12); tone(390, 0.09, 'triangle', 0.1, 0.07);", "sfx('undo');"),
 ("tone(390, 0.07, 'triangle', 0.12); tone(520, 0.09, 'triangle', 0.1, 0.07);", "sfx('redo');"),
 ("tone(784, 0.08, 'sine', 0.12); tone(1047, 0.12, 'sine', 0.12, 0.09);", "sfx('route_done');"),
 ("tone(660, 0.09, 'triangle', 0.15);", "sfx('build_enter');"),
 ("tone(500 + speedIdx * 200, 0.07, 'sine', 0.1);", "sfx('speed' + speedIdx);"),
 ("tone(440, 0.06, 'triangle', 0.08); tone(587, 0.08, 'triangle', 0.08, 0.08);", "sfx('road_link');"),
 ("tone(660, 0.07, 'triangle', 0.12); tone(440, 0.1, 'triangle', 0.1, 0.08);", "sfx('train_store');"),
 ("tone(520 + tr.cars * 80, 0.07, 'triangle', 0.12);", "sfx('cars');"),
 ("tone(f > 1 ? 880 : 620, 0.06, 'sine', 0.1);", "sfx(f > 1 ? 'up' : 'down');"),
 ("tone(330, 0.08, 'square', 0.04); tone(392, 0.08, 'square', 0.04, 0.1);", "sfx('grow_start');"),
 ("tone(523, 0.1, 'triangle', 0.1); tone(659, 0.1, 'triangle', 0.1, 0.1); tone(784, 0.16, 'triangle', 0.1, 0.2);", "sfx('grow_done');"),
 ("tone(autoGrow ? 700 : 450, 0.08, 'sine', 0.12);", "sfx(autoGrow ? 'on' : 'off');"),
 ("tone(guideOn ? 800 : 500, 0.07, 'sine', 0.1);", "sfx(guideOn ? 'on' : 'off');"),
 ("tone(at >= 0 ? 520 : 784, 0.07, 'sine', 0.1);", "sfx(at >= 0 ? 'off' : 'on');"),
 ("tone(520, 0.08, 'triangle', 0.08);", "sfx('sure');"),
 ("tone(784, 0.1, 'triangle', 0.1); tone(1046, 0.16, 'triangle', 0.1, 0.1);", "sfx('tut_ok');"),
 ("setZoom(cam.zoom * 1.25); tone(700, 0.06, 'sine', 0.1);", "setZoom(cam.zoom * 1.25); sfx('zoom_in');"),
 ("setZoom(cam.zoom / 1.25); tone(500, 0.06, 'sine', 0.1);", "setZoom(cam.zoom / 1.25); sfx('zoom_out');"),
]
for o, n in R:
    c = t.count(o)
    if c == 0: sys.exit('not found: ' + o)
    t = t.replace(o, n)

# サイレン
sa = t.index("      function sirenSound(kind) {")
sb = t.index("      function startDispatch(")
t = t[:sa] + "      function sirenSound(kind) { sfx(kind === 'hospital' ? 'siren_hospital' : kind === 'fire' ? 'siren_fire' : 'siren_police'); }\n" + t[sb:]

# のこりの 1つだけの sine
CLS = {300: 'ng', 400: 'back', 500: 'back', 520: 'back', 600: 'tap', 620: 'tap', 660: 'tap', 700: 'tap', 760: 'pick', 784: 'pick', 880: 'ok'}
body0 = t.index('<script src="designs.js">')
head, body = t[:body0], t[body0:]
def rep(m):
    f = int(m.group(1))
    if f not in CLS: return m.group(0)
    return "sfx('" + CLS[f] + "')"
body = re.sub(r"tone\((\d+), [\d.]+, 'sine', [\d.]+\)", rep, body)
t = head + body
open(p, 'w', encoding='utf8', newline='').write(t)
left = re.findall(r"^.*\btone\(.*$", body, re.M)
print('のこり', len(left)); [print(l.strip()[:150]) for l in left]
