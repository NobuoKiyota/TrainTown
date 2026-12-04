# 1かいだけ: ゲーム（js/draw-board.js）と designer.html に おなじ ものが あった デザインの えがき部品を js/design-draw.js に まとめる
import re, sys
def cut(src, a, b):
    i = src.index(a); j = src.index(b, i); return src[:i], src[i:j], src[j:]
def drop_top(src):  # function designTop(d) { ... } を とりだす
    i = src.index('function designTop(d) {')
    ls = src.rfind('\n', 0, i) + 1
    ind = src[ls:i]
    j = src.index('\n' + ind + '}', i) + len(ind) + 2
    if src[j:j + 1] == '\n': j += 1
    return src[:ls] + src[j:], src[ls:j]
NIGHT = re.compile(r'^\s*function designNightAmt\(\).*\n', re.M)

g = open('js/draw-board.js', encoding='utf8', newline='').read()
g0, gmid, g1 = cut(g, '      function designFrac(v)', '// d = { w, h, shapes, slots }')
gnight = NIGHT.search(gmid).group(0)
shared = NIGHT.sub('', gmid)
g = g0 + gnight + '      // ↑ よる かどうか（ゲーム用）。ほかの えがき部品は js/design-draw.js（designer.html と きょうつう）\n' + g1
g, gtop = drop_top(g)
open('js/draw-board.js', 'w', encoding='utf8', newline='').write(g)

d = open('designer.html', encoding='utf8', newline='').read()
d0, dmid, d1 = cut(d, 'function designFrac(v)', '// d = { w, h, shapes, slots }')
dnight = NIGHT.search(dmid).group(0)
d = d0 + dnight.lstrip() + '// ↑ デザイナーでは いつも よる あり。ほかの えがき部品は js/design-draw.js（ゲームと きょうつう）\n' + d1
d, _ = drop_top(d)
d = d.replace('<script src="samples.js"></script>\n<script>', '<script src="samples.js"></script>\n<script src="js/design-draw.js"></script>\n<script>', 1)
assert 'js/design-draw.js' in d
open('designer.html', 'w', encoding='utf8', newline='').write(d)

head = ("'use strict';\n// たてものの デザイン（designs.js）を えがく 部品。index.html（ゲーム）と designer.html の りょうほうが よむ。\n"
        "// ページごとに ちがう もの（designNightAmt・drawDesign・drawDesignLights）は それぞれの ページに ある。\n")
open('js/design-draw.js', 'w', encoding='utf8', newline='').write(head + shared + gtop)

h = open('index.html', encoding='utf8', newline='').read()
h = h.replace('    <script src="js/core.js"></script>', '    <script src="js/design-draw.js"></script>\n    <script src="js/core.js"></script>', 1)
open('index.html', 'w', encoding='utf8', newline='').write(h)
print('ok', shared.count('function '), 'functions')
