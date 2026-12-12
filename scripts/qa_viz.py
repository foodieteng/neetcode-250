#!/usr/bin/env python3
"""qa_viz.py — 方格筆記本動畫的量測(PHASE B1 用;每題不用再自己寫量測腳本)。

用法:
  python3 scripts/qa_viz.py topics/<NN>-<slug>/problems/<pXXX>            # 量 index.html 上每一支 .sc-viz--grid 動畫
  python3 scripts/qa_viz.py <dir> --page /tmp/harness.html                 # 頁面還沒寫好時量自己的測試頁
  python3 scripts/qa_viz.py <dir> --mode main|phones|sweep --shots DIR
  python3 scripts/qa_viz.py <dir> --mode quick --only vag                  # 調排版時用:只量 940 / 390 / 320、只量一支

三種量測(預設全跑,規格見 SKILL.md「Verification」):
  main    1280 / 940 / 720 / 690 / 600 / 481 / 390 / 360 / 320,每支動畫每一步
  phones  390×844 / 360×800 / 320×568,說明區捲到最上面,控制列要在畫面內
  sweep   320 → 1300 每 10px(加 481、520),只跑第 0 步和說明最長的那一步
  quick   只跑 main 的 940 / 390 / 320 三種寬度(不算在預設裡)。B1 調排版時每改一次就跑 quick,
          最後交件前才跑一次完整的(不加 --mode),回報用完整那次的表格
--only PREFIX[,PREFIX]:只量指定的動畫(例:--only vag 或 --only vag,vae)
每一步檢查(hook fillText / fill / stroke 取得邊界框,不靠眼睛):
  動畫卡片不超出畫面(整頁的 scrollWidth 由 qa_measure.py 和範本頁比)、cvwrap 不溢出、離 canvas 左右邊 ≥ 6px、不超出 canvas 上下、
  文字和文字間距 ≥ 8px、
  canvas 與說明區高度每步相同、4 個按鈕同一列、沒有缺字、相鄰兩步的畫面和說明都不同。
只提醒、不算 FAIL(要看圖判斷):框內文字留邊(水平 ≥ 5、垂直 ≥ 2)、框外文字貼到圖形。
不檢查的(每題不同,B1 自己確認):pill 的數字和說明一致、最後答案正確。
結束碼:全部 PASS 為 0。字型同 qa_measure.py(本機 @fontsource)。
"""
import argparse
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from qa_measure import ROOT, find_font_dir, install_font_routes, anim_prefixes, REQUIRED_FAMS   # noqa: E402

MAIN_W = [1280, 940, 720, 690, 600, 481, 390, 360, 320]
QUICK_W = [940, 390, 320]
PHONES = [(390, 844), (360, 800), (320, 568)]
SWEEP = sorted(set(list(range(320, 1301, 10)) + [481, 520]))
SHOT_W = (940, 600, 390, 320)

HOOK = r"""
(() => {
  const P = CanvasRenderingContext2D.prototype;
  const tf = (ctx, x, y) => { const m = ctx.getTransform(); return [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]; };
  const log = c => (c.__log = c.__log || []);
  const oClear = P.clearRect;
  P.clearRect = function (x, y, w, h) { this.canvas.__log = []; return oClear.apply(this, arguments); };
  const oBegin = P.beginPath;
  P.beginPath = function () { this.__pts = []; return oBegin.apply(this, arguments); };
  const add = (ctx, x, y) => { (ctx.__pts = ctx.__pts || []).push(tf(ctx, x, y)); };
  for (const k of ['moveTo', 'lineTo']) { const o = P[k]; P[k] = function (x, y) { add(this, x, y); return o.apply(this, arguments); }; }
  const oArcTo = P.arcTo;
  P.arcTo = function (x1, y1, x2, y2, r) { add(this, x1, y1); add(this, x2, y2); return oArcTo.apply(this, arguments); };
  const oArc = P.arc;
  P.arc = function (x, y, r) { add(this, x - r, y - r); add(this, x + r, y + r); return oArc.apply(this, arguments); };
  const box = pts => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
  const oFill = P.fill;
  P.fill = function () { if (this.__pts && this.__pts.length) log(this.canvas).push({ k: 'fill', b: box(this.__pts), c: String(this.fillStyle) }); return oFill.apply(this, arguments); };
  const oStroke = P.stroke;
  P.stroke = function () { if (this.__pts && this.__pts.length) { const m = this.getTransform(); log(this.canvas).push({ k: 'stroke', b: box(this.__pts), lw: this.lineWidth * m.a, c: String(this.strokeStyle) }); } return oStroke.apply(this, arguments); };
  const oFT = P.fillText;
  P.fillText = function (t, x, y) {
    const mt = this.measureText(t), [X, Y] = tf(this, x, y), s = this.getTransform().a;
    log(this.canvas).push({ k: 'text', t: String(t), b: [X - mt.actualBoundingBoxLeft * s, Y - mt.actualBoundingBoxAscent * s, X + mt.actualBoundingBoxRight * s, Y + mt.actualBoundingBoxDescent * s], font: this.font });
    return oFT.apply(this, arguments);
  };
})();
"""

STATE_JS = r"""(p) => {
  const c = document.getElementById(p + '-canvas'), r = c.getBoundingClientRect(), sc = c.width / r.width;
  const wrap = c.closest('.sc-viz__cvwrap'), lab = document.getElementById(p + '-label');
  const btns = ['reset', 'prev', 'play', 'next', 'step'].map(id => document.getElementById(p + '-' + id).getBoundingClientRect());
  const log = (c.__log || []).map(e => Object.assign({}, e, { b: e.b.map(v => v / sc), lw: (e.lw || 0) / sc }));
  return { W: r.width, H: r.height, LH: lab.getBoundingClientRect().height, wrapOv: wrap.scrollWidth - wrap.clientWidth,
    sw: document.documentElement.scrollWidth, vw: window.innerWidth, label: lab.innerText, labelHTML: lab.innerHTML,
    step: document.getElementById(p + '-step').textContent, btnTops: btns.map(b => Math.round(b.top + b.height / 2)),
    btnRight: Math.max(...btns.map(b => b.right)), cardRight: c.closest('.sc-viz').getBoundingClientRect().right, cardLeft: c.closest('.sc-viz').getBoundingClientRect().left,
    img: c.toDataURL().length + ':' + c.toDataURL().slice(-200), log };
}"""


def gap(a, b):
    dx = max(b[0] - a[2], a[0] - b[2]); dy = max(b[1] - a[3], a[1] - b[3])
    return max(dx, dy)


def check_step(st, ctxname):
    issues = []
    W = st['W']; log = st['log']
    texts = [e for e in log if e['k'] == 'text' and e['t'].strip()]
    shapes = [e for e in log if e['k'] in ('fill', 'stroke') and 'rgba(0, 0, 0, 0)' not in e['c']]
    minEdge, minGap = 1e9, 1e9
    for e in log:
        pad = e.get('lw', 0) / 2 if e['k'] == 'stroke' else 0
        x0, y0, x1, y1 = e['b'][0] - pad, e['b'][1] - pad, e['b'][2] + pad, e['b'][3] + pad
        minEdge = min(minEdge, x0, W - x1)
        if y0 < 0 or y1 > st['H'] + 0.5:
            issues.append(f'{ctxname}: {e["k"]} {e.get("t","")} 超出 canvas 上下 ({y0:.1f},{y1:.1f}) H={st["H"]:.0f}')
    if minEdge < 6:
        issues.append(f'{ctxname}: 有元素離左右邊只有 {minEdge:.1f}px(需 ≥ 6)')
    for i in range(len(texts)):
        for j in range(i + 1, len(texts)):
            g = gap(texts[i]['b'], texts[j]['b'])
            minGap = min(minGap, g)
            if g < 8:
                issues.append(f'{ctxname}: 文字間距 {g:.1f}「{texts[i]["t"]}」/「{texts[j]["t"]}」(需 ≥ 8)')
    for t in texts:
        tb = t['b']; cx, cy = (tb[0] + tb[2]) / 2, (tb[1] + tb[3]) / 2
        for s in shapes:
            sb = s['b']
            if sb[0] <= cx <= sb[2] and sb[1] <= cy <= sb[3]:
                m = min(tb[0] - sb[0], sb[2] - tb[2], tb[1] - sb[1], sb[3] - tb[3])
                mx = min(tb[0] - sb[0], sb[2] - tb[2])
                if (sb[2] - sb[0]) < 400 and (m < 2 or mx < 5):
                    issues.append(f'(提醒) {ctxname}: 文字「{t["t"]}」離自己的框很近(最小 {m:.1f},水平 {mx:.1f})')
            else:
                g = gap(tb, sb)
                if g < 1.5:
                    issues.append(f'(提醒) {ctxname}: 文字「{t["t"]}」貼到圖形 {[round(v) for v in sb]}(間距 {g:.1f})')
    return issues, minEdge, minGap


def open_page(browser, path, w, h, font_dir):
    page = browser.new_page(viewport={'width': w, 'height': h})
    page.add_init_script(HOOK)
    if font_dir:
        install_font_routes(page, font_dir)
    page.goto(path.resolve().as_uri())
    page.wait_for_timeout(600)
    page.evaluate("document.fonts && document.fonts.ready")
    page.wait_for_timeout(250)
    return page


def tofu_check(page, strings):
    chars = ''.join(sorted(set(''.join(strings)) - set(' \n')))
    return page.evaluate("""async (chars) => {
      await document.fonts.load('15px "JetBrains Mono"', chars);
      await document.fonts.load('15px "Noto Sans TC"', chars);
      const c = document.createElement('canvas').getContext('2d'), out = [];
      const fam = '"JetBrains Mono", "Noto Sans TC"';   // 和 _gridpaper.js 的 GP.font 同一組
      for (const ch of chars) {
        c.font = '40px ' + fam + ', monospace'; const a = c.measureText(ch).width;
        c.font = '40px ' + fam + ', serif'; const b = c.measureText(ch).width;
        if (Math.abs(a - b) > 0.01) out.push(ch);
      }
      return out;
    }""", chars)


def hard(issues):
    """會讓結果 FAIL 的問題;「(提醒)」開頭的只印出來給 B1 看圖判斷(圓形節點、細線旁的字常被誤報)。"""
    return [i for i in issues if not i.startswith('(提醒)')]


def total_steps(page, p):
    m = re.search(r'/\s*(\d+)', page.inner_text(f'#{p}-step'))
    return int(m.group(1)) if m else 0


def run_instance(page, p, w, shots=None, shot_steps=(), steps_only=None):
    page.click(f'#{p}-reset')
    total = total_steps(page, p)
    Hs, LHs, imgs, labels, issues, strings = set(), set(), [], [], [], []
    minEdge, minGap = 1e9, 1e9
    for k in range(total + 1):
        if steps_only is None or k in steps_only:
            st = page.evaluate(STATE_JS, p)
            Hs.add(round(st['H'], 1)); LHs.add(round(st['LH'], 1))
            imgs.append(st['img']); labels.append(st['label'])
            name = f'{p}@{w} 第 {k} 步'
            iss, me, mg = check_step(st, name)
            issues += iss; minEdge = min(minEdge, me); minGap = min(minGap, mg)
            if st['wrapOv'] > 0: issues.append(f'{name}: cvwrap 溢出 {st["wrapOv"]}')
            if st['cardRight'] > st['vw'] + 0.5 or st['cardLeft'] < -0.5: issues.append(f'{name}: 動畫卡片超出畫面({st["cardLeft"]:.0f} – {st["cardRight"]:.0f},畫面寬 {st["vw"]})')
            if max(st['btnTops']) - min(st['btnTops']) > 3: issues.append(f'{name}: 按鈕不在同一列 {st["btnTops"]}')
            if st['btnRight'] > st['cardRight'] + 0.5: issues.append(f'{name}: 控制列超出卡片')
            strings += [e['t'] for e in st['log'] if e['k'] == 'text'] + [st['label']]
            if shots and k in shot_steps:
                page.locator(f'#{p}-canvas').locator('xpath=ancestor::div[contains(@class,"sc-viz--grid")]').screenshot(path=str(shots / f'{p}_{w}_s{k:02d}.png'))
        if k < total:
            page.click(f'#{p}-next')
    if len(Hs) > 1: issues.append(f'{p}@{w}: canvas 高度會變 {sorted(Hs)}')
    if len(LHs) > 1: issues.append(f'{p}@{w}: 說明區高度會變 {sorted(LHs)}')
    if steps_only is None:
        for a in range(1, len(imgs)):
            if imgs[a] == imgs[a - 1]: issues.append(f'{p}@{w}: 第 {a} 步畫面和上一步相同')
            if labels[a] == labels[a - 1]: issues.append(f'{p}@{w}: 第 {a} 步說明和上一步相同')
    page.click(f'#{p}-reset')
    return dict(total=total, H=sorted(Hs), LH=sorted(LHs), minEdge=minEdge, minGap=minGap, issues=issues, strings=strings)


def longest_label_step(page, p):
    total = total_steps(page, p)
    page.click(f'#{p}-reset')
    lens = []
    for k in range(total + 1):
        lens.append(len(page.inner_text(f'#{p}-label')))
        if k < total: page.click(f'#{p}-next')
    page.click(f'#{p}-reset')
    return max(range(total + 1), key=lambda k: lens[k])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('problem_dir')
    ap.add_argument('--page', default='', help='要量的頁面(預設 <problem_dir>/index.html)')
    ap.add_argument('--mode', default='all', choices=['all', 'main', 'phones', 'sweep', 'quick'])
    ap.add_argument('--only', default='', help='只量這幾支動畫的前綴,逗號分隔(例:vag,vae)')
    ap.add_argument('--shots', default='')
    a = ap.parse_args()
    from playwright.sync_api import sync_playwright

    pdir = (ROOT / a.problem_dir) if not Path(a.problem_dir).is_absolute() else Path(a.problem_dir)
    path = Path(a.page) if a.page else pdir / 'index.html'
    shots = Path(a.shots) if a.shots else None
    if shots: shots.mkdir(parents=True, exist_ok=True)
    font_dir = find_font_dir()
    if font_dir and not all((font_dir / f / '400.css').exists() for f in REQUIRED_FAMS):
        print('⚠ 缺本機 JetBrains Mono / Noto Sans TC,動畫字寬會不準:npm install --prefix /tmp/fs @fontsource/jetbrains-mono @fontsource/noto-sans-tc')
    print('字型:' + ('本機 @fontsource(JetBrains Mono / Noto Sans TC)' if font_dir else '連網 / 系統字型(數字可能有幾 px 誤差)'))
    fails = 0
    with sync_playwright() as pw:
        br = pw.chromium.launch()
        page = open_page(br, path, 940, 900, font_dir)
        prefixes = anim_prefixes(page)
        page.close()
        if a.only:
            want = [x.strip() for x in a.only.split(',') if x.strip()]
            miss = [x for x in want if x not in prefixes]
            if miss:
                print('找不到這些動畫:' + '、'.join(miss) + '(頁面上有:' + '、'.join(prefixes) + ')'); br.close(); sys.exit(1)
            prefixes = want
        if not prefixes:
            print('這一頁沒有 .sc-viz--grid 動畫'); br.close(); sys.exit(1)
        print('動畫:' + '、'.join(prefixes))
        if a.mode in ('all', 'main', 'quick'):
            print('== main:每支動畫每一步 ==' if a.mode != 'quick' else '== quick:940 / 390 / 320,每支動畫每一步(交件前要再跑一次完整的) ==')
            print(f'{"動畫":4} {"寬":>5} {"步數":>4} {"canvasH":>8} {"labelH":>8} {"minGap":>7} {"edge":>6} {"sw":>5}  結果')
            for w in (QUICK_W if a.mode == 'quick' else MAIN_W):
                page = open_page(br, path, w, 900, font_dir)
                sw = page.evaluate('document.documentElement.scrollWidth')
                for p in prefixes:
                    total = total_steps(page, p)
                    ss = {0, total // 2, total} if (shots and w in SHOT_W) else ()
                    r = run_instance(page, p, w, shots=shots, shot_steps=ss)
                    tofu = tofu_check(page, r['strings']) if font_dir else []
                    if tofu: r['issues'].append(f'{p}@{w}: JetBrains Mono / Noto Sans TC 都沒有這些字 {tofu}')
                    res = 'PASS' if not hard(r['issues']) else 'FAIL'
                    fails += res == 'FAIL'
                    print(f'{p:4} {w:5d} {r["total"]+1:4d} {"/".join(map(str,r["H"])):>8} {"/".join(map(str,r["LH"])):>8} {r["minGap"]:7.1f} {r["minEdge"]:6.1f} {sw:5d}  {res}')
                    for i in r['issues'][:12]: print('    - ' + i)
                page.close()
        if a.mode in ('all', 'phones'):
            print('== phones:說明區捲到最上面 ==')
            for (w, h) in PHONES:
                page = open_page(br, path, w, h, font_dir)
                for p in prefixes:
                    page.click(f'#{p}-reset')
                    for _ in range(total_steps(page, p) // 2): page.click(f'#{p}-next')
                    page.evaluate("(p) => { const l = document.getElementById(p + '-label'); window.scrollTo(0, l.getBoundingClientRect().top + window.scrollY - 4); }", p)
                    page.wait_for_timeout(150)
                    m = page.evaluate("""(p) => { const c = document.getElementById(p + '-canvas').getBoundingClientRect(), ctl = document.getElementById(p + '-next').closest('.sc-viz__controls').getBoundingClientRect(), l = document.getElementById(p + '-label').getBoundingClientRect();
                      return { labelH: l.height, canvasTop: c.top, canvasH: c.height, ctlTop: ctl.top, ctlBottom: ctl.bottom, ctlRight: ctl.right, vh: innerHeight, sw: document.documentElement.scrollWidth }; }""", p)
                    vis = max(0, min(m['ctlTop'], m['canvasTop'] + m['canvasH']) - m['canvasTop'])
                    if shots: page.screenshot(path=str(shots / f'phone_{p}_{w}x{h}.png'))
                    ok = m['ctlBottom'] <= m['vh'] + 1 and m['ctlRight'] <= w + 0.5
                    fails += not ok
                    print(f'{p} {w}x{h}: 說明區 {m["labelH"]:.0f}px,canvas {m["canvasH"]:.0f}px 中有 {vis:.0f}px 在控制列上方  {"PASS" if ok else "FAIL"}')
                page.close()
        if a.mode in ('all', 'sweep'):
            print('== sweep:320 → 1300,第 0 步 + 說明最長的一步 ==')
            bad, stat = [], {}
            page = open_page(br, path, 940, 900, font_dir)
            longest = {p: longest_label_step(page, p) for p in prefixes}      # 字數最多的一步,和寬度無關
            for w in SWEEP:
                page.set_viewport_size({'width': w, 'height': 900})
                page.wait_for_timeout(120)                                     # 等 ResizeObserver 重排
                for p in prefixes:
                    r = run_instance(page, p, w, steps_only={0, longest[p]})
                    s = stat.setdefault(p, [1e9, 1e9])
                    s[0] = min(s[0], r['minGap']); s[1] = min(s[1], r['minEdge'])
                    if hard(r['issues']): bad.append((w, p, hard(r['issues'])[:4]))
            page.close()
            for p, s in stat.items():
                print(f'{p}: 最小文字間距 {s[0]:.1f},最小邊距 {s[1]:.1f}')
            print(f'{len(SWEEP)} 種寬度 × {len(prefixes)} 支:{"PASS" if not bad else "FAIL"}')
            for f in bad[:20]: print('   ', f)
            fails += len(bad)
        br.close()
    print('全部 PASS' if not fails else f'{fails} 項 FAIL')
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
