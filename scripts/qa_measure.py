#!/usr/bin/env python3
"""qa_measure.py — 送審前的機械式版面檢查(主線程在 PHASE D 之前先跑)。

用法:
  python3 scripts/qa_measure.py topics/<NN>-<slug>/problems/<pXXX>
  python3 scripts/qa_measure.py topics/10-tries/problems/p1032 --shots /tmp/nc-check/p1032/shots
  python3 scripts/qa_measure.py <dir> --widths 940,390 --pages code.html

檢查(每頁 × 每個寬度,預設 940 / 390 / 360 / 320):
  1. 頁面 scrollWidth 不可超過範本頁(topics/01-arrays-hashing/problems/p1001 的同名頁)同寬度的值
  2. code.html 陷阱卡:.pk__diff scrollWidth ≤ clientWidth、卡片內沒有元素超出卡片、
     標籤文字(.pk__tag)離格子 ≥ 12px、分數列在同一行
  3. review.html:先把所有 <details> 打開(等同交卷後),再量一次 scrollWidth
  4. 頁面上每一支方格主題動畫(.sc-viz--grid 裡的 <前綴>-canvas,例如 viz / vag 一般情況 / vae edge case):逐支逐步按 Next 走完,
     canvas 高度和 <前綴>-label 高度必須每步相同、.sc-viz__cvwrap 不可橫向溢出
  5. code.html 陷阱卡:格子上方的編號文字彼此 ≥ 6px
  6. review.html 段考卷:程式碼區在 ≥ 900px 不用橫向捲動、每行縮排是 4 的倍數、填空格放得下正解(短格)、
     4 欄選項沒有折行(390px 以上)、動畫觀察題(ep-viz)的 canvas 高度每步相同;
     說明區高度會變動只印「(提醒)」,不算 FAIL
  7. mock.html:旁邊要有 mock.mp3,而且 window.MOCK_CUES 不是空的
  8. 任何頁面:沒有 class 未定義的元件請另外跑 scripts/check_classes.py
  9. 容器溢出(index / code / review):.sc-question、.sc-dark-box、.sc-insight、.sc-formula、.sc-section、
     .ep(考卷紙張)裡,任何元素的左右緣超出它最近的容器內容區 > 1px 就 FAIL
     (常見原因:行內 <code> 太長、半形逗號或括號緊貼 <code> 讓瀏覽器不能換行)。
     不量的(共用 CSS 本來就這樣,範本 P1035 也一樣):.sc-section__head、.sc-viz / .ep-viz 動畫卡、
     陷阱卡 .pk(第 2 項另外量)、填空格 input.bl、會自己捲動的框(overflow-x 不是 visible)裡面的元素。
     review.html 會先「全部故意答錯 → 交卷 → 打開全部解答」再量,答錯時才出現的正解文字(data-show)也會量到。
 10. (提醒)行內 <code> 超過 24 個字元(SKILL.md 的規則;<pre>、.pk__diff、.ep-code、.sc-trace 裡的不算),只在第一個寬度印一次

字型:Google Fonts 連不到時(雲端 sandbox),自動改用本機的 @fontsource 字型。
  本檔量整頁時只換 LXGW WenKai TC(考卷),其他用系統字型(和過去的量測基準一致);
  qa_viz.py 量第一頁動畫時換全部(JetBrains Mono、Noto Sans TC …),因為動畫排版依賴實際字寬。
  找的順序:環境變數 NC_FONT_DIR(指向 @fontsource 資料夾)→ /tmp/fs/node_modules/@fontsource
  沒有的話先裝一次:
    npm install --prefix /tmp/fs @fontsource/jetbrains-mono @fontsource/noto-sans-tc @fontsource/noto-serif-tc @fontsource/lxgw-wenkai-tc
  找不到本機字型時照常連網;連不上就用系統字型,數字會有幾 px 誤差。

--shots DIR:每頁每寬度存一張整頁截圖(動畫先按 Next 3 次;review 打開解答),給審查者看。
結束碼:全部 PASS 為 0,有任何 FAIL 為 1。只需要 Python Playwright + Chromium。
"""
import argparse
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BASELINE_DIR = ROOT / 'topics' / '01-arrays-hashing' / 'problems' / 'p1001'
PAGES = ['index.html', 'code.html', 'review.html', 'mock.html']

MEASURE_JS = r"""
(opts) => {
  const out = { sw: document.documentElement.scrollWidth, issues: [] };
  // 陷阱卡
  document.querySelectorAll('.pk').forEach((card, ci) => {
    const n = ci + 1, cr = card.getBoundingClientRect();
    const cs = getComputedStyle(card);
    const right = cr.right - parseFloat(cs.paddingRight) - parseFloat(cs.borderRightWidth);
    card.querySelectorAll('.pk__diff').forEach(d => {
      if (d.scrollWidth > d.clientWidth + 0.5) out.issues.push(`PITFALL ${n} .pk__diff 溢出 ${d.scrollWidth}/${d.clientWidth}`);
    });
    const seen = new Set();
    card.querySelectorAll('*').forEach(e => {
      if (e.closest('.pk__diff')) return;                       // diff 自己會捲動,上面已經量過
      const r = e.getBoundingClientRect();
      if (r.width && r.right > right + 1) {
        const k = e.className || e.tagName;
        if (!seen.has(k)) { seen.add(k); out.issues.push(`PITFALL ${n} ${k} 超出卡片內容區 ${Math.round(r.right - right)}px`); }
      }
    });
    card.querySelectorAll('.pk__row').forEach(row => {
      const t = row.querySelector('.pk__tag'), c = row.querySelector('.pk__cells');
      if (!t || !c || !t.textContent.trim()) return;
      const rg = document.createRange(); rg.selectNodeContents(t);
      const gap = c.getBoundingClientRect().left - rg.getBoundingClientRect().right;
      if (gap < 12) out.issues.push(`PITFALL ${n} 標籤「${t.textContent.trim()}」離格子只有 ${gap.toFixed(1)}px(需 ≥ 12)`);
    });
    const sc = card.querySelector('.pk__score');
    if (sc) {
      const tops = [...sc.children].map(e => Math.round(e.getBoundingClientRect().top));
      if (new Set(tops).size > 1) out.issues.push(`PITFALL ${n} 分數列換行了`);
    }
  });
  // 陷阱卡:格子上方的編號(.pk__idx)文字不可以互相貼在一起
  document.querySelectorAll('.pk__cells').forEach(cells => {
    const idx = [...cells.querySelectorAll('.pk__idx')].filter(e => e.textContent.trim());
    for (let k = 1; k < idx.length; k++) {
      const a = document.createRange(), b = document.createRange();
      a.selectNodeContents(idx[k - 1]); b.selectNodeContents(idx[k]);
      const gap = b.getBoundingClientRect().left - a.getBoundingClientRect().right;
      if (gap < 6) { out.issues.push(`陷阱卡編號「${idx[k - 1].textContent}」「${idx[k].textContent}」只隔 ${gap.toFixed(1)}px(需 ≥ 6,改短一點)`); break; }
    }
  });
  // 段考卷
  document.querySelectorAll('.ep .ep-code').forEach(c => {
    if (opts.w >= 900 && c.scrollWidth > c.clientWidth + 1) out.issues.push(`考卷程式碼在 ${opts.w}px 要橫向捲動 ${c.scrollWidth}/${c.clientWidth}(行尾被遮住,把最長的行改短)`);
    const bad = c.textContent.split('\n').map(l => l.match(/^(\d+)( *)\S/)).filter(m => m && m[2].length % 4 !== 0).map(m => m[1]);
    if (bad.length) out.issues.push(`考卷程式碼第 ${bad.join('、')} 行的縮排不是 4 的倍數(兩位數行號後面也要保留完整縮排)`);
  });
  document.querySelectorAll('.ep input.bl:not(.l):not(.xl)').forEach(inp => {      // 長格(.l / .xl)在手機會縮窄、可在格內捲動,不檢查
    const want = inp.dataset.show || (inp.dataset.ans || '').split('|')[0];
    if (!want) return;
    const keep = inp.value; inp.value = want;
    if (inp.scrollWidth > inp.clientWidth + 1) out.issues.push(`填空格太窄,正解「${want}」顯示不完(${inp.scrollWidth}/${inp.clientWidth})`);
    inp.value = keep;
  });
  if (opts.w >= 390) document.querySelectorAll('.ep .ep-opts:not(.two):not(.three)').forEach(g => {
    const wrapped = [...g.querySelectorAll('.ep-opt')].some(o => {
      const r = document.createRange(); r.selectNodeContents(o);
      return new Set([...r.getClientRects()].filter(x => x.width > 1).map(x => Math.round(x.top / 12))).size > 1;
    });
    if (wrapped) out.issues.push(`4 欄選項有選項折成兩行:「${g.textContent.trim().slice(0, 24)}…」(改用 .ep-opts two)`);
  });
  // 容器溢出:元素的左右緣不可以超出最近的容器內容區
  const BOX = '.sc-question, .sc-dark-box, .sc-insight, .sc-formula, .sc-section, .ep';
  const SKIP = '.sc-section__head, .sc-viz, .ep-viz, .pk, .pk-list, .sc-pager';
  const seenBox = new Set(), flagged = new Set();
  document.querySelectorAll(BOX).forEach(box => {
    if (box.closest(SKIP) && !box.matches('.sc-section')) return;
    const br = box.getBoundingClientRect(), cs = getComputedStyle(box);
    const right = br.right - parseFloat(cs.paddingRight) - parseFloat(cs.borderRightWidth);
    const left = br.left + parseFloat(cs.paddingLeft) + parseFloat(cs.borderLeftWidth);
    const num = box.matches('.sc-section') && box.querySelector('.sc-section__num');
    const where = box.matches('.ep') ? '考卷紙張' : (num ? `第 ${num.textContent.trim()} 節 ` : '') + '.' + box.className.split(' ')[0];
    box.querySelectorAll('*').forEach(e => {
      if (e.closest(BOX) !== box || e.closest(SKIP) || e.matches('input.bl')) return;
      for (let a = e.parentElement; a && a !== box; a = a.parentElement)
        if (getComputedStyle(a).overflowX !== 'visible') return;            // 在自己會捲動的框裡
      if (getComputedStyle(e).display === 'none') return;
      let r = -1e9, l = 1e9;
      [...e.getClientRects()].forEach(x => { if (x.width) { r = Math.max(r, x.right); l = Math.min(l, x.left); } });
      if (r < -1e8) return;
      if (r <= right + 1 && l >= left - 1) return;
      for (let a = e.parentElement; a && a !== box; a = a.parentElement) if (flagged.has(a)) return;   // 只報最外層超出的元素
      flagged.add(e);
      const txt = (e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 30);
      const key = where + '|' + txt;
      if (seenBox.has(key)) return;
      seenBox.add(key);
      out.issues.push(r > right + 1 ? `${where} 的「${txt}」超出右邊 ${Math.round(r - right)}px` : `${where} 的「${txt}」超出左邊 ${Math.round(left - l)}px`);
    });
  });
  // (提醒)行內 code 超過 24 個字元
  if (opts.first) {
    const long = [...document.querySelectorAll('code')]
      .filter(c => !c.closest('pre, .pk__diff, .ep-code, .sc-trace'))
      .map(c => c.textContent.trim()).filter(t => [...t].length > 24);
    if (long.length) out.issues.push(`(提醒) 有 ${long.length} 段行內 <code> 超過 24 個字元,手機上容易撐破版面:「${long.slice(0, 3).join('」「')}」`);
  }
  return out;
}
"""


FONT_FAMS = {'jetbrains-mono': (400, 500, 600, 700), 'noto-sans-tc': (400, 500, 600, 700),
             'noto-serif-tc': (400, 500, 700), 'lxgw-wenkai-tc': (400, 700)}
REQUIRED_FAMS = ('jetbrains-mono', 'noto-sans-tc')      # 動畫(工業風)一定要有這兩個


def find_font_dir():
    """回傳 @fontsource 資料夾(底下有 jetbrains-mono/、noto-sans-tc/ …)。"""
    cands = []
    if os.environ.get('NC_FONT_DIR'):
        d = Path(os.environ['NC_FONT_DIR'])
        cands += [d, d.parent]          # 舊用法指向單一字型資料夾也接受
    cands.append(Path('/tmp/fs/node_modules/@fontsource'))
    for d in cands:    # 至少要有 LXGW(qa_measure 用);qa_viz 另外檢查動畫字型
        if (d / 'lxgw-wenkai-tc' / '400.css').exists() or all((d / f / '400.css').exists() for f in REQUIRED_FAMS):
            return d
    return None


PAGE_FAMS = ('lxgw-wenkai-tc',)   # qa_measure 量整頁:沿用原本的做法,只換 LXGW,其他字型用系統字型(和過去的量測基準一致)


def install_font_routes(page, font_dir, families=None):
    """把 Google Fonts 的請求換成本機 @fontsource 檔案,字型在頁面載入時就到位(動畫才會用對的字型量寬度、鎖高度)。
    families:要換成本機檔的字型(預設全部,qa_viz 用);其他字型的請求直接擋掉,改用系統字型。"""
    css = ''
    for fam, weights in FONT_FAMS.items():
        if families is not None and fam not in families:
            continue
        for w in weights:
            f = font_dir / fam / f'{w}.css'
            if f.exists():
                css += re.sub(r'url\(\./files/', f'url(https://fonts.gstatic.com/local/{fam}/', f.read_text())

    def handle(route):
        url = route.request.url
        if 'fonts.googleapis.com' in url:
            route.fulfill(status=200, content_type='text/css', body=css, headers={'Access-Control-Allow-Origin': '*'})
        elif '/local/' in url:
            fam, name = url.split('/local/', 1)[1].split('/', 1)
            f = font_dir / fam / 'files' / name
            if f.exists():
                route.fulfill(status=200, content_type='font/woff2', body=f.read_bytes(), headers={'Access-Control-Allow-Origin': '*'})
            else:
                route.abort()
        else:
            route.abort()
    page.route(re.compile(r'https://fonts\.(googleapis|gstatic)\.com/.*'), handle)


def open_page(browser, path, width, font_dir):
    page = browser.new_page(viewport={'width': width, 'height': 900})
    if font_dir:
        install_font_routes(page, font_dir, PAGE_FAMS)
    page.goto(path.resolve().as_uri())
    page.wait_for_timeout(700)
    page.evaluate("document.fonts && document.fonts.ready")
    page.wait_for_timeout(300)
    return page


def submit_all_wrong(page):
    """段考卷:每題都故意答錯再交卷,讓「✗ + 正解(data-show)」全部顯示出來,最長的版面才量得到。"""
    if not page.query_selector('.ep-btn--sub'):
        return
    page.evaluate("""() => {
      const fire = (e, t) => e.dispatchEvent(new Event(t, { bubbles: true }));
      document.querySelectorAll('.ep-q[data-q]').forEach(q => {
        const rs = [...document.querySelectorAll(`input[type=radio][name="${q.dataset.q}"]`)];
        const wrong = rs.find(r => r.value !== q.dataset.ans) || rs[0];
        if (wrong) { wrong.checked = true; fire(wrong, 'change'); }
      });
      document.querySelectorAll('.ep input.bl').forEach(i => { i.value = '?'; fire(i, 'input'); });
      document.querySelectorAll('.ep textarea').forEach(t => { t.value = '?'; fire(t, 'input'); });
    }""")
    page.click('.ep-btn--sub')
    page.wait_for_timeout(300)


def anim_prefixes(page):
    """頁面上每一支動畫的 ID 前綴(viz / vag / vae / vbg …):有 <prefix>-canvas 且有 <prefix>-next 才算。"""
    return page.evaluate("""() => [...document.querySelectorAll('.sc-viz--grid canvas[id$="-canvas"]')]   // 只管方格主題動畫卡;舊版 canvas 照規則靠橫向捲動,考卷的 ep-viz 也不在此規則內
        .map(c => c.id.slice(0, -'-canvas'.length))
        .filter(p => document.getElementById(p + '-next') && document.getElementById(p + '-step'))""")


def check_animation(page):
    """逐支、逐步走完動畫:canvas / label 高度每步相同、cvwrap 不溢出。回傳問題清單。"""
    issues = []
    for p in anim_prefixes(page):
        tag = '動畫' if p == 'viz' else f'動畫 {p}'
        step_txt = page.inner_text(f'#{p}-step')
        m = re.search(r'/\s*(\d+)', step_txt)
        total = int(m.group(1)) if m else 0
        page.click(f'#{p}-reset')
        heights, labels = set(), set()
        for k in range(total + 1):
            h = page.evaluate("""(p) => {
              const c = document.getElementById(p + '-canvas'), w = c.closest('.sc-viz__cvwrap'), l = document.getElementById(p + '-label');
              return [Math.round(c.getBoundingClientRect().height), l ? Math.round(l.getBoundingClientRect().height) : 0,
                      w ? w.scrollWidth - w.clientWidth : 0];
            }""", p)
            heights.add(h[0]); labels.add(h[1])
            if h[2] > 0:
                issues.append(f'{tag}第 {k} 步 .sc-viz__cvwrap 橫向溢出 {h[2]}px')
                break
            if k < total:
                page.click(f'#{p}-next')
        if len(heights) > 1:
            issues.append(f'{tag} canvas 高度會變動:{sorted(heights)}')
        if len(labels) > 1:
            issues.append(f'{tag}說明區高度會變動:{sorted(labels)}')
        page.click(f'#{p}-reset')
    return issues


def check_exam_animation(page):
    """段考卷的動畫觀察題(ep-viz):逐步走完,canvas 和說明區高度每步都要相同。"""
    if not page.query_selector('#ep-viz-canvas') or not page.query_selector('#ep-viz-next'):
        return []
    m = re.search(r'/\s*(\d+)', page.inner_text('#ep-viz-step'))
    total = int(m.group(1)) if m else 0
    page.click('#ep-viz-reset')
    hs, ls = set(), set()
    for k in range(total + 1):
        h = page.evaluate("""() => [Math.round(document.getElementById('ep-viz-canvas').getBoundingClientRect().height),
                                    Math.round(document.getElementById('ep-viz-label').getBoundingClientRect().height)]""")
        hs.add(h[0]); ls.add(h[1])
        if k < total:
            page.click('#ep-viz-next')
    page.click('#ep-viz-reset')
    issues = []
    if len(hs) > 1:
        issues.append(f'考卷動畫 canvas 高度會變動:{sorted(hs)}')
    if len(ls) > 1:
        issues.append(f'(提醒) 考卷動畫說明區高度會變動:{sorted(ls)}(fit() 裡呼叫 GP.lockLabel 就會固定;舊題沒有,所以不算 FAIL)')
    return issues


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('problem_dir')
    ap.add_argument('--widths', default='940,390,360,320')
    ap.add_argument('--pages', default=','.join(PAGES))
    ap.add_argument('--shots', default='')
    a = ap.parse_args()

    from playwright.sync_api import sync_playwright

    pdir = (ROOT / a.problem_dir) if not Path(a.problem_dir).is_absolute() else Path(a.problem_dir)
    widths = [int(w) for w in a.widths.split(',')]
    font_dir = find_font_dir()
    print('字型:' + ('本機 @fontsource LXGW WenKai TC(其他用系統字型)' if font_dir else '連網 / 系統字型(數字可能有幾 px 誤差)'))
    shots = Path(a.shots) if a.shots else None
    if shots:
        shots.mkdir(parents=True, exist_ok=True)

    fails = 0
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for name in a.pages.split(','):
            path = pdir / name
            if not path.exists():
                continue
            base = BASELINE_DIR / name
            for w in widths:
                page = open_page(browser, path, w, font_dir)
                if name == 'review.html':
                    submit_all_wrong(page)
                    page.evaluate("document.querySelectorAll('details').forEach(d => d.open = true)")
                    page.wait_for_timeout(150)
                r = page.evaluate(MEASURE_JS, {'w': w, 'first': w == widths[0]})
                issues = list(r['issues'])
                issues += check_animation(page)
                issues += check_exam_animation(page)
                bsw = None
                if base.exists() and base != path:
                    bp = open_page(browser, base, w, font_dir)
                    if name == 'review.html':
                        submit_all_wrong(bp)
                        bp.evaluate("document.querySelectorAll('details').forEach(d => d.open = true)")
                        bp.wait_for_timeout(150)
                    bsw = bp.evaluate('document.documentElement.scrollWidth')
                    bp.close()
                    if r['sw'] > bsw:
                        issues.append(f'頁面 scrollWidth {r["sw"]} > 範本 p1001 的 {bsw}')
                elif base != path and r['sw'] > w + 5:      # 範本頁本身(p1001)不和自己比
                    issues.append(f'頁面 scrollWidth {r["sw"]} > {w}+5')
                if name == 'mock.html':
                    if not (pdir / 'mock.mp3').exists():
                        issues.append('沒有 mock.mp3(跑 python3 scripts/make_mock_audio.py <題目資料夾>;沒有語音檔不可以 push)')
                    elif not page.evaluate('Array.isArray(window.MOCK_CUES) && window.MOCK_CUES.length > 0'):
                        issues.append('window.MOCK_CUES 是空的(重跑 make_mock_audio.py)')
                if shots:
                    for pf in anim_prefixes(page):      # 每支動畫都停在中間步驟(重疊常藏在這裡)
                        for _ in range(3):
                            page.click(f'#{pf}-next')
                    page.screenshot(path=str(shots / f'{path.stem}_{w}.png'), full_page=True)
                page.close()
                hard = [i for i in issues if not i.startswith('(提醒)')]
                tag = 'PASS' if not hard else 'FAIL'
                fails += bool(hard)
                extra = f'(範本 {bsw})' if bsw is not None else ''
                print(f'{tag}  {name:12s} {w:5d}px  scrollWidth {r["sw"]}{extra}')
                for i in issues:
                    print('      - ' + i)
        browser.close()
    print(('全部 PASS' if not fails else f'{fails} 項 FAIL') + (f';截圖在 {shots}' if shots else ''))
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
