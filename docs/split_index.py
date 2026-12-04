# 1かいだけ: index.html を css/・js/ に わける（なかみは かえない。うごかす だけ）
import re, sys, os
p = 'index.html'
L = open(p, encoding='utf8', newline='').read().split('\n')
def find(s, start=0):
    for i in range(start, len(L)):
        if L[i].strip() == s or L[i].startswith(s): return i
    sys.exit('not found ' + s)

st0 = find('    <style>'); st1 = find('    </style>', st0)
snd0 = find('    <script id="sound-module">'); snd1 = find('    </script>', snd0)
m0 = find('    <script>', snd1); m1 = find('    </script>', m0)
assert L[m0 + 1].strip() == "'use strict';"

os.makedirs('css', exist_ok=True); os.makedirs('js', exist_ok=True)
css = L[st0 + 1:st1]
css = [l.replace('url("fonts/', 'url("../fonts/') for l in css]
open('css/style.css', 'w', encoding='utf8', newline='').write('\n'.join(css) + '\n')
open('js/sound.js', 'w', encoding='utf8', newline='').write('\n'.join(L[snd0 + 1:snd1]) + '\n')

# ゲーム本体： みだしの コメント（せつめいの 1ぎょうめ）で くぎる。じゅんばんは もとの まま
PARTS = [
 ('core.js',      None,                                           'きほん・じょうたい・ねだん・マップづくり'),
 ('trains.js',    '      /* ---------- でんしゃ ---------- */',  'でんしゃ・えきの しゅうにゅう・ひとやすみ'),
 ('save.js',      '      /* ---------- ほぞん ---------- */',    'ほぞん・きろく・IndexedDB'),
 ('hud.js',       '      /* ---------- HUD ---------- */',       'うえの バー・ガイド・あるばむ・しゃしん'),
 ('draw-board.js','      /* ---------- ボード描画 ---------- */', 'マップと たてものの え・デザイン・キャッシュ'),
 ('draw-world.js','      /* ---------- しゃこ（しまった でんしゃが なかで やすむ）', 'しゃこ・でんしゃの え・やま・あさひるよる・ふみきり'),
 ('advice.js',    '      /* ---------- 🔀 わかれみちの しらべ',   'わかれみちの しらべ・デモ・ねだん・ひとこと アドバイス'),
 ('input.js',     '      /* ---------- マップ操作 ---------- */', 'マップ操作・なぞる・つなぐ・もどす・わかれみち・キーボード'),
 ('modes.js',     '      /* ---------- ツール・ボタン ---------- */', 'つくるモード・時計・しゅつどう・バス・おしごと くるま'),
 ('train-edit.js','      /* ---------- 画面右の でんしゃドック ---------- */', 'ドック・でんしゃ画面・スタンプ・ずかん・かお'),
 ('town.js',      '      /* ---------- しゅうにゅう・しげん（やさしい待ち） ---------- */', 'みち・まちが そだつ・しぜん・しらべる カード・ヒント・じどう きろく'),
 ('tutorial.js',  '      /* ---------- れんしゅう（チュートリアル）', 'れんしゅう'),
 ('boot.js',      '      /* ---------- きどう ---------- */',   'きどう'),
]
body = L[m0 + 2:m1]
cuts = [0]
for name, head, _ in PARTS[1:]:
    idx = [i for i, l in enumerate(body) if l.startswith(head)]
    if len(idx) != 1: sys.exit('cut ' + name + ' ' + str(len(idx)))
    cuts.append(idx[0])
assert cuts == sorted(cuts)
cuts.append(len(body))
tags = []
for k, (name, _, desc) in enumerate(PARTS):
    chunk = body[cuts[k]:cuts[k + 1]]
    open('js/' + name, 'w', encoding='utf8', newline='').write("      'use strict';\n      // " + desc + "（もとは index.html の 1つの スクリプト。じゅんばんに よむ）\n" + '\n'.join(chunk) + '\n')
    tags.append('    <script src="js/' + name + '"></script>')
    print(name, len(chunk))

out = L[:st0] + ['    <link rel="stylesheet" href="css/style.css" />'] + L[st1 + 1:snd0] \
    + ['    <script id="sound-module" src="js/sound.js"></script>'] + L[snd1 + 1:m0] + tags + L[m1 + 1:]
open(p, 'w', encoding='utf8', newline='').write('\n'.join(out))
print('index.html', len(out))
