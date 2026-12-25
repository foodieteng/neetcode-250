#!/usr/bin/env python3
"""Build rating.html — the "Rating 1800–2100" problem list page.

Reads  assets/data/rating-1800-2100.json   (filtered from zerotrac's
       leetcode_problem_rating data.json: 1800 <= rating <= 2100,
       weekly / biweekly contest number > 100,
       problem number > 1000; official difficulty from doocs/leetcode)
and    PROBLEMS + RATING_NOTES in scripts/generate_chapters.py (to link problems
       that already have study notes; RATING_NOTES are rating-only problems that
       are not in NeetCode 250 and do not appear on the category pages).

The table rows are rendered here (static HTML) so the shared
progress tracker (assets/js/progress-tracker.js — 時間 / 日期 / 自評 / 註記,
localStorage + Gist sync, keyed by LeetCode number) wires them exactly
like the category quick-index. The page script only hides / reorders rows.

Run:   python3 scripts/build_rating_page.py
"""
import html
import importlib.util
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / 'assets' / 'data' / 'rating-1800-2100.json'
OUT = ROOT / 'rating.html'
ASSET_V = '20261130b'


def load_generator():
    spec = importlib.util.spec_from_file_location('gen', ROOT / 'scripts' / 'generate_chapters.py')
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def notes_index(gen):
    """leetcode number -> (relative link to notes, category label) for built problems."""
    slugs = {c[0]: (c[1], c[2]) for c in gen.CHAPTERS}
    found = {}
    # NeetCode 250 的題目 + 只放在 rating 題單的筆記(RATING_NOTES,不進分類頁)
    sources = list(gen.PROBLEMS.items()) + list(getattr(gen, 'RATING_NOTES', {}).items())
    for cid, probs in sources:
        cat_slug, cat_title = slugs[cid]
        for pid, _title, _url, _diff, status in probs:
            num = pid[1:]
            if not num.isdigit() or status not in ('done', 'demo'):
                continue
            link = gen.resolve_problem_link(cat_slug, pid)
            found[int(num)] = (f'topics/{cat_slug}/{link}', f'{cid} · {cat_title}')
    return found


def band(r):
    return '18' if r < 1900 else '19' if r < 2000 else '20'


def track_cells(num):
    """Same self-fill fields as the category quick-index (generate_chapters.py)."""
    return (
        f'<td data-label="時間"><input class="trk-input" type="text" inputmode="text" '
        f'data-trk="time" data-pid="{num}" placeholder="—" aria-label="花費時間" /></td>'
        f'<td data-label="日期"><input class="trk-date" type="date" '
        f'data-trk="date" data-pid="{num}" aria-label="上次日期" /></td>'
        f'<td data-label="自評"><select class="trk-select" data-trk="diff" data-pid="{num}" aria-label="我的難度">'
        f'<option value="">—</option><option value="easy">Easy</option>'
        f'<option value="med">Med</option><option value="hard">Hard</option></select></td>'
        f'<td data-label="註記"><input class="trk-note" type="text" inputmode="text" '
        f'data-trk="note" data-pid="{num}" placeholder="—" aria-label="註記" /></td>'
    )


# 分類下拉選單用的短名稱(欄寬有限;完整名稱放在 option 的 title)
CAT_SHORT = {
    '01': 'Arrays/Hash', '02': 'Two Pointers', '03': 'Sliding Win', '04': 'Stack',
    '05': 'Binary Search', '06': 'Linked List', '07': 'Trees', '08': 'Heap / PQ',
    '09': 'Backtracking', '10': 'Tries', '11': 'Graphs', '12': 'Adv Graphs',
    '13': '1-D DP', '14': '2-D DP', '15': 'Greedy', '16': 'Intervals',
    '17': 'Math/Geo', '18': 'Bit Manip',
}


def cat_cell(num, gen):
    """演算法分類:使用者自己選(預設空白),選項是 NeetCode 250 的 18 個分類。
    和時間 / 日期 / 自評 / 註記一樣由 progress-tracker.js 存在 localStorage、可雲端同步(欄位 key = cat)。"""
    opts = ''.join(f'<option value="{c[0]}" title="{html.escape(c[2])}">{html.escape(CAT_SHORT.get(c[0], c[2]))}</option>'
                   for c in gen.CHAPTERS)
    return (f'<td data-label="分類"><select class="trk-select trk-cat" data-trk="cat" data-pid="{num}" '
            f'aria-label="演算法分類"><option value="">—</option>{opts}</select></td>')


def render_row(p, gen):
    e = html.escape
    num = p['id']
    b = band(p['rating'])
    kind = 'Weekly' if p['contest'][0] == 'W' else 'Biweekly'
    search = f"{num} {p['title']} {p['zh']} {p['contest']} {p['contest'][1:]}".lower()
    note = (f'<a class="rt-note" href="{e(p["note"])}" title="{e(p["cat"])}">筆記 →</a>'
            if 'note' in p else '<span class="rt-none">—</span>')
    return (
        f'            <tr class="b{b}" data-id="{num}" data-r="{p["rating"]}" data-b="{b}" '
        f'data-k="{p["contest"][0]}" data-d="{p["diff"]}" data-n="{1 if "note" in p else 0}" '
        f'data-s="{e(search)}">'
        f'<td data-label="已解"><input type="checkbox" class="rt-cb" aria-label="已解 {num}" /></td>'
        f'<td data-label="難度">{gen.diff_chip(p["diff"])}</td>'
        f'<td data-label="#" class="rt-id">{num}</td>'
        f'<td data-label="Rating" class="rt-rating"><span class="rt-rating__num">{round(p["rating"])}</span></td>'
        f'<td data-label="題目" class="rt-title">'
        f'<a class="rt-en" href="https://leetcode.com/problems/{e(p["slug"])}/" target="_blank" rel="noopener">{e(p["title"])} ↗</a>'
        f'<span class="rt-zh">{e(p["zh"])}</span>'
        f'<span class="rt-contest">{kind} {p["contest"][1:]} · {p["q"]}</span></td>'
        f'<td data-label="筆記">{note}</td>'
        + cat_cell(num, gen) +
        f'{track_cells(num)}'
        f'</tr>'
    )


def main():
    gen = load_generator()
    data = json.loads(DATA.read_text(encoding='utf-8'))
    probs = sorted(data['problems'], key=lambda p: p['id'])
    notes = notes_index(gen)
    for p in probs:
        if p['id'] in notes:
            p['note'], p['cat'] = notes[p['id']]

    total = len(probs)
    weekly = sum(1 for p in probs if p['contest'][0] == 'W')
    counts = {
        '__TOTAL__': total, '__WEEKLY__': weekly, '__BIWEEKLY__': total - weekly,
        '__B18__': sum(1 for p in probs if band(p['rating']) == '18'),
        '__B19__': sum(1 for p in probs if band(p['rating']) == '19'),
        '__B20__': sum(1 for p in probs if band(p['rating']) == '20'),
        '__MED__': sum(1 for p in probs if p['diff'] == 'med'),
        '__HARD__': sum(1 for p in probs if p['diff'] == 'hard'),
        '__NOTES__': sum(1 for p in probs if 'note' in p),
        '__FETCHED__': data['fetched'].replace('-', '.'),
        '__SOURCE__': data['source'],
        '__V__': ASSET_V,
        '__ROWS__': '\n'.join(render_row(p, gen) for p in probs),
    }
    out = TEMPLATE
    for k, v in counts.items():
        out = out.replace(k, str(v))
    OUT.write_text(out, encoding='utf-8')
    print(f'wrote {OUT.relative_to(ROOT)}  ({total} problems, {counts["__NOTES__"]} with notes)')


TEMPLATE = r'''<!DOCTYPE html>
<html lang="zh-Hant">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>RATING 1800–2100 // NEETCODE 250</title>

  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Oswald:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&family=Noto+Sans+TC:wght@400;500;700&display=swap" />

  <link rel="stylesheet" href="assets/css/tokens.css" />
  <link rel="stylesheet" href="assets/css/base.css" />
  <link rel="stylesheet" href="assets/css/components.css" />
  <link rel="stylesheet" href="assets/css/tracker.css?v=__V__" />
  <style>
    .shell--wide { max-width: 1280px; }
    .shell--wide .content { max-width: none; }
    .crumb { font-family: var(--font-mono); font-size: 12px; letter-spacing: .06em; color: var(--ink-dim); margin-bottom: 18px; }
    .crumb a { color: var(--ink-dim); border-bottom: none; }
    .crumb a:hover { color: var(--rust-bright); }
    .crumb__sep { color: var(--line-bright); margin: 0 8px; }
    .crumb .rt-home-link { color: var(--ink); border: 1px solid var(--line-bright); border-radius: 2px; padding: 3px 10px; }
    .crumb .rt-home-link:hover { color: var(--rust-bright); border-color: var(--rust-bright); }
    /* 捲到表格中間也能一鍵回主頁:固定在左下角(右下角是雲端同步按鈕) */
    .rt-home-fab { position: fixed; left: 14px; bottom: 14px; z-index: 50;
      font-family: var(--font-mono); font-size: var(--fs-xs); letter-spacing: 0.04em;
      color: var(--ink); background: var(--bg-2, #222); border: 1px solid var(--line-bright); border-radius: 999px;
      padding: 6px 12px; opacity: 0.9; text-decoration: none; }
    .rt-home-fab:hover { opacity: 1; color: var(--rust-bright); border-color: var(--rust-bright); }
    .rt-rating { white-space: nowrap; }
    body { padding-bottom: 56px; }   /* 頁尾的 BACK TO INDEX 不被左下角的回主頁按鈕蓋住 */

    .b18 { --b: var(--steel); } .b19 { --b: var(--warning); } .b20 { --b: var(--rust-bright); }

    /* ---------- overview ---------- */
    .rt-bands { display: flex; height: 10px; margin: 18px 0 6px; border: 1px solid var(--line); }
    .rt-bands span { display: block; height: 100%; background: var(--b); }
    .rt-legend { display: flex; flex-wrap: wrap; gap: 6px 18px; font-family: var(--font-mono); font-size: 11px; color: var(--ink-dim); letter-spacing: .04em; }
    .rt-legend i { display: inline-block; width: 9px; height: 9px; margin-right: 6px; background: var(--b); }
    .rt-progress { margin-top: 14px; display: flex; align-items: center; gap: 14px; font-family: var(--font-mono); font-size: 12px; color: var(--ink-dim); }
    .rt-progress__track { flex: 1; height: 6px; background: var(--bg-code); border: 1px solid var(--line); }
    .rt-progress__fill { height: 100%; width: 0; background: var(--success); transition: width var(--dur-base) var(--ease-out); }
    .rt-progress b { color: var(--ink); font-weight: 700; }

    /* ---------- toolbar ---------- */
    .rt-tools { display: grid; gap: 12px; margin-bottom: 6px; }
    .rt-search { width: 100%; box-sizing: border-box; background: var(--bg-code); border: 1px solid var(--line-bright); color: var(--ink); font-family: var(--font-mono); font-size: 14px; padding: 10px 12px; outline: none; }
    .rt-search:focus { border-color: var(--rust-bright); }
    .rt-row { display: flex; flex-wrap: wrap; gap: 10px 18px; align-items: center; }
    .rt-grp { display: inline-flex; align-items: center; gap: 12px; }
    .rt-label { font-family: var(--font-mono); font-size: 10px; letter-spacing: .12em; color: var(--concrete); text-transform: uppercase; }
    .rt-seg { display: inline-flex; border: 1px solid var(--line-bright); }
    .rt-seg button { background: transparent; color: var(--ink-dim); border: none; border-right: 1px solid var(--line); font-family: var(--font-mono); font-size: 11px; letter-spacing: .06em; padding: 7px 11px; cursor: pointer; text-transform: uppercase; }
    .rt-seg button:last-child { border-right: none; }
    .rt-seg button:hover { color: var(--ink); }
    .rt-seg button.is-on { background: var(--rust); color: #fff; }
    .rt-check { font-family: var(--font-mono); font-size: 11px; color: var(--ink-dim); display: inline-flex; align-items: center; gap: 6px; cursor: pointer; letter-spacing: .04em; }
    .rt-count { margin-left: auto; font-family: var(--font-mono); font-size: 11px; color: var(--concrete); letter-spacing: .06em; }

    /* ---------- table (shares tracker.css field styles + mobile card layout) ---------- */
    .rt-wrap table { min-width: 1120px; }
    .rt-table td { vertical-align: middle; }
    .rt-table th, .rt-table td { padding-left: 8px; padding-right: 8px; }
    .rt-table tr[hidden] { display: none !important; }

    /* 每 10 題一組:組與組之間空一排,最左邊標第幾題到第幾題 */
    .rt-table tr.rt-sep td { padding: 26px 8px 8px; border-bottom: 1px solid var(--line-bright);
      font-family: var(--font-mono); font-size: 12px; font-weight: 700; letter-spacing: .06em; color: var(--rust-bright); }
    .rt-table tr.rt-sep:first-child td { padding-top: 12px; }
    .rt-cb { width: 16px; height: 16px; accent-color: var(--success); cursor: pointer; margin: 0; }
    .rt-id { font-family: var(--font-mono); font-weight: 700; color: var(--ink); white-space: nowrap; }
    .rt-rating__num { font-family: var(--font-mono); font-size: 13px; font-weight: 700; color: var(--b); }
    .rt-title { min-width: 224px; }   /* 多了「分類」欄,題目欄讓出 36px,1280 寬仍不溢出 */
    .rt-en { color: var(--ink); border-bottom: none; font-weight: 500; }
    .rt-en:hover { color: var(--rust-bright); }
    .rt-zh { display: block; color: var(--ink-dim); font-size: 12px; margin-top: 2px; }
    .rt-contest { display: block; font-family: var(--font-mono); font-size: 10.5px; color: var(--concrete); letter-spacing: .04em; margin-top: 3px; }
    .rt-note { font-family: var(--font-mono); font-size: 11px; color: var(--success); border: 1px solid var(--success); padding: 2px 7px; white-space: nowrap; }
    .rt-note:hover { background: var(--success); color: var(--bg); }
    .rt-none { color: var(--line-bright); font-family: var(--font-mono); }
    .rt-table tr.is-done .rt-en,
    .rt-table tr.is-done .rt-zh { opacity: .45; }
    .rt-table tr.is-done .rt-en { text-decoration: line-through; text-decoration-color: var(--line-bright); }
    .rt-empty { text-align: center; padding: 40px 0; color: var(--concrete); font-family: var(--font-mono); font-size: 12px; }

    .rt-table th { white-space: nowrap; }
    /* 演算法分類(自己選):選了之後框線變鋼青,和填過的時間 / 日期 / 註記一致 */
    .trk-select.trk-cat { width: 118px; }
    .rt-table .trk-note { width: 136px; }
    .trk-select.trk-cat.is-set { border-color: var(--steel); }

    /* mobile: tracker.css turns each row into a labelled card — make the
       first four cells one compact line and give the title the full width */
    @media (max-width: 680px) {
      .rt-count { margin-left: 0; width: 100%; }
      .rt-wrap table { min-width: 0; }
      .rt-title { min-width: 0; }
      .rt-wrap tr { padding: 8px 12px 6px; }
      .rt-wrap td[data-label="已解"], .rt-wrap td[data-label="難度"],
      .rt-wrap td[data-label="#"], .rt-wrap td[data-label="Rating"] {
        display: inline-flex; width: auto; padding: 4px 12px 8px 0; border-top: none !important; vertical-align: middle;
      }
      .rt-wrap td[data-label="已解"]::before, .rt-wrap td[data-label="難度"]::before,
      .rt-wrap td[data-label="#"]::before, .rt-wrap td[data-label="Rating"]::before,
      .rt-wrap td[data-label="題目"]::before { display: none; }
      .rt-wrap td[data-label="題目"] { display: block; padding: 10px 0; border-top: 1px dashed var(--line) !important; }
      .rt-wrap td[data-label="筆記"]:has(.rt-none) { display: none; }
      .rt-wrap tr.rt-sep { border: none; background: none; padding: 0; margin: 0 0 10px; }
      .rt-wrap tr.rt-sep td { display: block; padding: 14px 0 6px; }
      .rt-wrap tr.rt-sep td::before { display: none; }
    }
  </style>
</head>
<body>

  <div class="rivet tl"></div>
  <div class="rivet tr"></div>
  <div class="rivet bl"></div>
  <div class="rivet br"></div>

  <div class="top-strip">
    <div class="marquee">
      <span>※ NEETCODE 250 ※</span>
      <span>RATING 1800 – 2100</span>
      <span>CONTEST &gt; 100</span>
      <span>#ID &gt; 1000</span>
      <span>※ NEETCODE 250 ※</span>
      <span>RATING 1800 – 2100</span>
      <span>CONTEST &gt; 100</span>
      <span>#ID &gt; 1000</span>
    </div>
  </div>

  <header class="workshop-header">
    <div class="meta-row">
      <span><span class="dot"></span>PROBLEM LIST</span>
      <span>ZEROTRAC RATING</span>
      <span>LOG___FETCHED__</span>
    </div>
    <h1 class="workshop-title">Rating<br/>1800–2100.</h1>
    <p class="workshop-subtitle">
      周賽 / 雙周賽第 100 場以後 ／ 題號 &gt; 1000 ／ 難度分 1800–2100 ／ 依題號由小到大<br/>
      <span class="num">[ __TOTAL__ ]</span> problems · <span class="num">[ __NOTES__ ]</span> already in NC250 notes
    </p>
  </header>

  <div class="shell shell--no-sidebar shell--wide">
    <main class="content">

      <div class="crumb">
        <a class="rt-home-link" href="index.html">← 回主頁 HOME</a>
        <span class="crumb__sep">/</span>
        <span>Rating 1800–2100</span>
      </div>

      <article>
        <span class="stamp">▼ OVERVIEW</span>
        <h2>題單概覽</h2>
        <div class="article-meta">
          <span>SOURCE: <a href="__SOURCE__" target="_blank" rel="noopener">zerotrac / leetcode_problem_rating ↗</a></span>
          <span>FETCHED __FETCHED__</span>
        </div>

        <div class="stats">
          <div class="stat"><div class="stat__label">Total</div><div class="stat__value"><span class="stat__value--accent">__TOTAL__</span></div></div>
          <div class="stat"><div class="stat__label">Weekly 101+</div><div class="stat__value">__WEEKLY__</div></div>
          <div class="stat"><div class="stat__label">Biweekly 101+</div><div class="stat__value">__BIWEEKLY__</div></div>
        </div>
        <div class="stats" style="margin-top:12px;">
          <div class="stat"><div class="stat__label" style="color:#d4a017;">Medium</div><div class="stat__value">__MED__</div></div>
          <div class="stat"><div class="stat__label" style="color:#c1440e;">Hard</div><div class="stat__value">__HARD__</div></div>
          <div class="stat"><div class="stat__label" style="color:#6ba368;">有筆記</div><div class="stat__value">__NOTES__</div></div>
        </div>

        <div class="rt-bands" aria-hidden="true">
          <span class="b18" style="flex:__B18__"></span>
          <span class="b19" style="flex:__B19__"></span>
          <span class="b20" style="flex:__B20__"></span>
        </div>
        <div class="rt-legend">
          <span class="b18"><i></i>Rating 1800–1899 · __B18__</span>
          <span class="b19"><i></i>1900–1999 · __B19__</span>
          <span class="b20"><i></i>2000–2100 · __B20__</span>
        </div>

        <div class="rt-progress">
          <span>已解 <b id="rt-done">0</b> / __TOTAL__</span>
          <div class="rt-progress__track"><div class="rt-progress__fill" id="rt-fill"></div></div>
          <span id="rt-pct">0%</span>
        </div>
      </article>

      <article>
        <span class="stamp">▼ LIST</span>
        <h2>題目清單</h2>
        <div class="article-meta">
          <span>分類欄自己選 · 時間 / 日期 / 自評 / 註記 與分類頁共用 · 可雲端同步</span>
        </div>

        <div class="rt-tools">
          <input id="rt-q" class="rt-search" type="search" placeholder="搜尋 題號 / 題名 / 場次（2402、stone、石子、W300）" autocomplete="off" />
          <div class="rt-row">
            <span class="rt-grp"><span class="rt-label">難度</span>
              <div class="rt-seg" id="rt-diff">
                <button data-v="all" class="is-on">全部</button>
                <button data-v="med">Medium</button>
                <button data-v="hard">Hard</button>
              </div></span>
            <span class="rt-grp"><span class="rt-label">Rating</span>
              <div class="rt-seg" id="rt-band">
                <button data-v="all" class="is-on">全部</button>
                <button data-v="18">1800s</button>
                <button data-v="19">1900s</button>
                <button data-v="20">2000s</button>
              </div></span>
          </div>
          <div class="rt-row">
            <span class="rt-grp"><span class="rt-label">Contest</span>
              <div class="rt-seg" id="rt-type">
                <button data-v="all" class="is-on">全部</button>
                <button data-v="W">Weekly</button>
                <button data-v="B">Biweekly</button>
              </div></span>
            <span class="rt-grp"><span class="rt-label">Sort</span>
              <div class="rt-seg" id="rt-sort">
                <button data-v="id" class="is-on">題號 ↑</button>
                <button data-v="ra">Rating ↑</button>
                <button data-v="rd">Rating ↓</button>
              </div></span>
          </div>
          <div class="rt-row">
            <label class="rt-check"><input type="checkbox" id="rt-todo" class="rt-cb" />只看未解</label>
            <label class="rt-check"><input type="checkbox" id="rt-notes" class="rt-cb" />只看有筆記</label>
            <span class="rt-count" id="rt-count"></span>
          </div>
        </div>

        <div class="table-scroll rt-wrap">
        <table class="rt-table">
          <thead>
            <tr><th>已解</th><th>難度</th><th>#</th><th>Rating</th><th>題目</th><th>筆記</th><th class="trk-th">分類</th><th class="trk-th">時間</th><th class="trk-th">日期</th><th class="trk-th">自評</th><th class="trk-th">註記</th></tr>
          </thead>
          <tbody id="rt-body">
__ROWS__
          </tbody>
        </table>
        </div>
        <p class="rt-empty" id="rt-empty" hidden>// 沒有符合條件的題目</p>
      </article>

    </main>
  </div>

  <a class="rt-home-fab" href="index.html" aria-label="回主頁">← 回主頁</a>

  <footer class="workshop-footer">
    <div>© 2026 // NEETCODE 250 // RATING LIST</div>
    <div><a href="index.html">← BACK TO INDEX</a></div>
    <div>SERIAL_NO. NC-RT-1821</div>
  </footer>

<script>
(function () {
  var KEY = 'nc250-rating-done-v1';
  var done = {};
  try { done = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { done = {}; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(done)); } catch (e) {} }

  var body = document.getElementById('rt-body');
  var rows = [].slice.call(body.querySelectorAll('tr'));
  var total = rows.length;
  var state = { q: '', diff: 'all', band: 'all', type: 'all', sort: 'id', todo: false, notes: false };

  rows.forEach(function (tr) {
    var id = tr.getAttribute('data-id');
    var cb = tr.querySelector('.rt-cb');
    cb.checked = !!done[id];
    tr.classList.toggle('is-done', cb.checked);
    cb.addEventListener('change', function () {
      if (cb.checked) done[id] = 1; else delete done[id];
      tr.classList.toggle('is-done', cb.checked);
      save();
      if (state.todo) apply(); else progress();
    });
  });

  function num(tr, k) { return parseFloat(tr.getAttribute(k)); }
  var orders = {
    id: function (a, b) { return num(a, 'data-id') - num(b, 'data-id'); },
    ra: function (a, b) { return num(a, 'data-r') - num(b, 'data-r') || num(a, 'data-id') - num(b, 'data-id'); },
    rd: function (a, b) { return num(b, 'data-r') - num(a, 'data-r') || num(a, 'data-id') - num(b, 'data-id'); }
  };

  function apply() {
    var q = state.q.trim().toLowerCase(), shown = 0;
    rows.forEach(function (tr) {
      var ok = (state.diff === 'all' || tr.getAttribute('data-d') === state.diff) &&
               (state.band === 'all' || tr.getAttribute('data-b') === state.band) &&
               (state.type === 'all' || tr.getAttribute('data-k') === state.type) &&
               (!state.todo || !done[tr.getAttribute('data-id')]) &&
               (!state.notes || tr.getAttribute('data-n') === '1') &&
               (!q || tr.getAttribute('data-s').indexOf(q) >= 0);
      tr.hidden = !ok;
      if (ok) shown++;
    });
    document.getElementById('rt-count').textContent = '顯示 ' + shown + ' / ' + total + ' 題';
    document.getElementById('rt-empty').hidden = shown > 0;
    group();
    progress();
  }

  /* 依「目前的排序 + 篩選結果」每 10 題插一排分隔列 */
  function group() {
    [].forEach.call(body.querySelectorAll('.rt-sep'), function (s) { body.removeChild(s); });
    var vis = [].filter.call(body.children, function (tr) { return !tr.hidden; });
    for (var i = 0; i < vis.length; i += 10) {
      var sep = document.createElement('tr'), td = document.createElement('td');
      var last = Math.min(i + 10, vis.length);
      sep.className = 'rt-sep';
      td.colSpan = 11;
      td.textContent = last > i + 1 ? (i + 1) + ' – ' + last : String(last);
      sep.appendChild(td);
      body.insertBefore(sep, vis[i]);
    }
  }

  function sortRows() {
    rows.slice().sort(orders[state.sort]).forEach(function (tr) { body.appendChild(tr); });
    group();
  }

  function progress() {
    var n = rows.filter(function (tr) { return done[tr.getAttribute('data-id')]; }).length;
    var pct = Math.round(n * 100 / total);
    document.getElementById('rt-done').textContent = n;
    document.getElementById('rt-pct').textContent = pct + '%';
    document.getElementById('rt-fill').style.width = pct + '%';
  }

  function seg(id, key, then) {
    var box = document.getElementById(id);
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      [].forEach.call(box.children, function (x) { x.classList.toggle('is-on', x === b); });
      state[key] = b.getAttribute('data-v');
      (then || apply)();
    });
  }
  seg('rt-diff', 'diff'); seg('rt-band', 'band'); seg('rt-type', 'type'); seg('rt-sort', 'sort', sortRows);
  document.getElementById('rt-q').addEventListener('input', function (e) { state.q = e.target.value; apply(); });
  document.getElementById('rt-todo').addEventListener('change', function (e) { state.todo = e.target.checked; apply(); });
  document.getElementById('rt-notes').addEventListener('change', function (e) { state.notes = e.target.checked; apply(); });

  apply();
})();
</script>
<script src="assets/js/progress-tracker.js?v=__V__"></script>
</body>
</html>
'''

if __name__ == '__main__':
    main()
