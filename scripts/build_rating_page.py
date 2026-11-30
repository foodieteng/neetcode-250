#!/usr/bin/env python3
"""Build rating.html — the "Rating 1800–2100" problem list page.

Reads  assets/data/rating-1800-2100.json   (filtered from zerotrac's
       leetcode_problem_rating data.json: 1800 <= rating <= 2100,
       weekly / biweekly contest number > 100,
       problem number > 1000)
and    PROBLEMS in scripts/generate_chapters.py (to link problems that
       already have NeetCode 250 study notes).

Run:   python3 scripts/build_rating_page.py
"""
import importlib.util
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / 'assets' / 'data' / 'rating-1800-2100.json'
OUT = ROOT / 'rating.html'


def load_generator():
    spec = importlib.util.spec_from_file_location('gen', ROOT / 'scripts' / 'generate_chapters.py')
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def notes_index(gen):
    """leetcode number -> (relative link to notes, category label) for built problems."""
    slugs = {c[0]: (c[1], c[2]) for c in gen.CHAPTERS}
    found = {}
    for cid, probs in gen.PROBLEMS.items():
        cat_slug, cat_title = slugs[cid]
        for pid, _title, _url, _diff, status in probs:
            num = pid[1:]
            if not num.isdigit() or status not in ('done', 'demo'):
                continue
            link = gen.resolve_problem_link(cat_slug, pid)
            found[int(num)] = (f'topics/{cat_slug}/{link}', f'{cid} · {cat_title}')
    return found


def main():
    gen = load_generator()
    data = json.loads(DATA.read_text(encoding='utf-8'))
    probs = data['problems']
    notes = notes_index(gen)
    for p in probs:
        if p['id'] in notes:
            p['note'], p['cat'] = notes[p['id']]

    total = len(probs)
    weekly = sum(1 for p in probs if p['contest'][0] == 'W')
    biweekly = total - weekly
    b18 = sum(1 for p in probs if p['rating'] < 1900)
    b19 = sum(1 for p in probs if 1900 <= p['rating'] < 2000)
    b20 = total - b18 - b19
    with_notes = sum(1 for p in probs if 'note' in p)
    fetched = data['fetched'].replace('-', '.')

    payload = json.dumps(probs, ensure_ascii=False, separators=(',', ':'))
    html = TEMPLATE
    for k, v in {
        '__TOTAL__': total, '__WEEKLY__': weekly, '__BIWEEKLY__': biweekly,
        '__B18__': b18, '__B19__': b19, '__B20__': b20,
        '__NOTES__': with_notes, '__FETCHED__': fetched,
        '__SOURCE__': data['source'], '__DATA__': payload,
    }.items():
        html = html.replace(k, str(v))
    OUT.write_text(html, encoding='utf-8')
    print(f'wrote {OUT.relative_to(ROOT)}  ({total} problems, {with_notes} with notes)')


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
  <style>
    .shell--wide { max-width: 1080px; }
    .shell--wide .content { max-width: none; }
    .crumb { font-family: var(--font-mono); font-size: 12px; letter-spacing: .06em; color: var(--ink-dim); margin-bottom: 18px; }
    .crumb a { color: var(--ink-dim); border-bottom: none; }
    .crumb a:hover { color: var(--rust-bright); }
    .crumb__sep { color: var(--line-bright); margin: 0 8px; }

    /* ---------- bucket bar ---------- */
    .rt-bands { display: flex; height: 10px; margin: 18px 0 6px; border: 1px solid var(--line); }
    .rt-bands span { display: block; height: 100%; }
    .rt-legend { display: flex; flex-wrap: wrap; gap: 6px 18px; font-family: var(--font-mono); font-size: 11px; color: var(--ink-dim); letter-spacing: .04em; }
    .rt-legend i { display: inline-block; width: 9px; height: 9px; margin-right: 6px; vertical-align: 0; }
    .b18 { --b: var(--steel); } .b19 { --b: var(--warning); } .b20 { --b: var(--rust-bright); }

    /* ---------- progress ---------- */
    .rt-progress { margin-top: 14px; display: flex; align-items: center; gap: 14px; font-family: var(--font-mono); font-size: 12px; color: var(--ink-dim); }
    .rt-progress__track { flex: 1; height: 6px; background: var(--bg-code); border: 1px solid var(--line); }
    .rt-progress__fill { height: 100%; width: 0; background: var(--success); transition: width var(--dur-base) var(--ease-out); }
    .rt-progress b { color: var(--ink); font-weight: 700; }

    /* ---------- toolbar ---------- */
    .rt-tools { display: grid; gap: 12px; margin-bottom: 18px; }
    .rt-search { width: 100%; box-sizing: border-box; background: var(--bg-code); border: 1px solid var(--line-bright); color: var(--ink); font-family: var(--font-mono); font-size: 14px; padding: 10px 12px; outline: none; }
    .rt-search:focus { border-color: var(--rust-bright); }
    .rt-row { display: flex; flex-wrap: wrap; gap: 8px 16px; align-items: center; }
    .rt-seg { display: inline-flex; border: 1px solid var(--line-bright); }
    .rt-seg button { background: transparent; color: var(--ink-dim); border: none; border-right: 1px solid var(--line); font-family: var(--font-mono); font-size: 11px; letter-spacing: .06em; padding: 7px 11px; cursor: pointer; text-transform: uppercase; }
    .rt-seg button:last-child { border-right: none; }
    .rt-seg button:hover { color: var(--ink); }
    .rt-seg button.is-on { background: var(--rust); color: #fff; }
    .rt-grp { display: inline-flex; align-items: center; gap: 12px; }
    .rt-label { font-family: var(--font-mono); font-size: 10px; letter-spacing: .12em; color: var(--concrete); text-transform: uppercase; }
    .rt-check { font-family: var(--font-mono); font-size: 11px; color: var(--ink-dim); display: inline-flex; align-items: center; gap: 6px; cursor: pointer; letter-spacing: .04em; }
    .rt-count { margin-left: auto; font-family: var(--font-mono); font-size: 11px; color: var(--concrete); letter-spacing: .06em; }

    /* ---------- table ---------- */
    .rt-table { width: 100%; border-collapse: collapse; font-size: 14px; }
    .rt-table th { position: sticky; top: 0; z-index: 1; background: var(--bg); text-align: left; font-family: var(--font-mono); font-size: 10px; font-weight: 500; letter-spacing: .12em; color: var(--concrete); text-transform: uppercase; padding: 10px 8px; border-bottom: 1px solid var(--line-bright); }
    .rt-table td { padding: 10px 8px; border-bottom: 1px solid var(--line); vertical-align: middle; }
    .rt-table tr:hover td { background: rgba(255,255,255,.025); }
    .rt-table tr.is-done td { opacity: .45; }
    .rt-table tr.is-done .rt-en { text-decoration: line-through; text-decoration-color: var(--line-bright); }
    .rt-cb { width: 16px; height: 16px; accent-color: var(--success); cursor: pointer; margin: 0; }
    .rt-id { font-family: var(--font-mono); font-weight: 700; color: var(--ink); white-space: nowrap; }
    .rt-rating { white-space: nowrap; font-family: var(--font-mono); font-size: 13px; }
    .rt-rating__num { display: inline-block; min-width: 38px; color: var(--b); font-weight: 700; }
    .rt-rating__bar { display: inline-block; width: 46px; height: 4px; background: var(--bg-code); vertical-align: middle; margin-left: 6px; }
    .rt-rating__bar span { display: block; height: 100%; background: var(--b); }
    .rt-en { color: var(--ink); border-bottom: none; font-weight: 500; }
    .rt-en:hover { color: var(--rust-bright); }
    .rt-zh { display: block; color: var(--ink-dim); font-size: 12px; margin-top: 2px; }
    .rt-contest { font-family: var(--font-mono); font-size: 12px; color: var(--ink-dim); white-space: nowrap; }
    .rt-contest b { color: var(--ink); font-weight: 500; }
    .rt-q { display: inline-block; border: 1px solid var(--line-bright); padding: 0 5px; margin-left: 6px; font-size: 10px; color: var(--concrete); }
    .rt-note { font-family: var(--font-mono); font-size: 11px; color: var(--success); border: 1px solid var(--success); padding: 2px 7px; white-space: nowrap; border-bottom-width: 1px; }
    .rt-note:hover { background: var(--success); color: var(--bg); }
    .rt-empty { text-align: center; padding: 40px 0; color: var(--concrete); font-family: var(--font-mono); font-size: 12px; }

    @media (max-width: 720px) {
      .rt-col-contest { display: none; }
      .rt-rating__bar { display: none; }
      .rt-table td, .rt-table th { padding: 9px 5px; }
      .rt-count { margin-left: 0; width: 100%; }
      .rt-table th { width: auto !important; }
      .rt-table th:nth-child(2), .rt-table th:nth-child(3) { width: 1% !important; }
      .rt-rating__num { min-width: 0; }
      .rt-id { font-size: 13px; }
      .rt-en { font-size: 13.5px; }
      .rt-note { padding: 1px 5px; font-size: 10px; }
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
        <a href="index.html">Home</a>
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

        <div class="rt-bands" aria-hidden="true">
          <span class="b18" style="flex:__B18__;background:var(--b)"></span>
          <span class="b19" style="flex:__B19__;background:var(--b)"></span>
          <span class="b20" style="flex:__B20__;background:var(--b)"></span>
        </div>
        <div class="rt-legend">
          <span class="b18"><i style="background:var(--b)"></i>1800–1899 · __B18__</span>
          <span class="b19"><i style="background:var(--b)"></i>1900–1999 · __B19__</span>
          <span class="b20"><i style="background:var(--b)"></i>2000–2100 · __B20__</span>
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

        <div class="rt-tools">
          <input id="rt-q" class="rt-search" type="search" placeholder="搜尋 題號 / 題名 / 場次（2402、stone、石子、W300）" autocomplete="off" />
          <div class="rt-row">
            <span class="rt-grp"><span class="rt-label">Rating</span>
            <div class="rt-seg" id="rt-band">
              <button data-v="all" class="is-on">全部</button>
              <button data-v="18">1800s</button>
              <button data-v="19">1900s</button>
              <button data-v="20">2000s</button>
            </div></span>
            <span class="rt-grp"><span class="rt-label">Contest</span>
            <div class="rt-seg" id="rt-type">
              <button data-v="all" class="is-on">全部</button>
              <button data-v="W">Weekly</button>
              <button data-v="B">Biweekly</button>
            </div></span>
          </div>
          <div class="rt-row">
            <span class="rt-grp"><span class="rt-label">Sort</span>
            <div class="rt-seg" id="rt-sort">
              <button data-v="id" class="is-on">題號 ↑</button>
              <button data-v="ra">Rating ↑</button>
              <button data-v="rd">Rating ↓</button>
            </div></span>
            <label class="rt-check"><input type="checkbox" id="rt-todo" class="rt-cb" />只看未解</label>
            <label class="rt-check"><input type="checkbox" id="rt-notes" class="rt-cb" />只看有筆記</label>
            <span class="rt-count" id="rt-count"></span>
          </div>
        </div>

        <table class="rt-table">
          <thead>
            <tr>
              <th style="width:28px">✓</th>
              <th style="width:58px">#</th>
              <th style="width:110px">Rating</th>
              <th>題目</th>
              <th class="rt-col-contest" style="width:132px">競賽</th>
              <th style="width:58px">筆記</th>
            </tr>
          </thead>
          <tbody id="rt-body"></tbody>
        </table>
      </article>

    </main>
  </div>

  <footer class="workshop-footer">
    <div>© 2026 // NEETCODE 250 // RATING LIST</div>
    <div><a href="index.html">← BACK TO INDEX</a></div>
    <div>SERIAL_NO. NC-RT-1821</div>
  </footer>

<script>
(function () {
  var DATA = __DATA__;
  var KEY = 'nc250-rating-done-v1';
  var done = {};
  try { done = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { done = {}; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(done)); } catch (e) {} }

  var state = { q: '', band: 'all', type: 'all', sort: 'id', todo: false, notes: false };
  var body = document.getElementById('rt-body');

  function band(r) { return r < 1900 ? '18' : r < 2000 ? '19' : '20'; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }

  function row(p) {
    var b = band(p.rating);
    var w = Math.max(4, Math.min(100, (p.rating - 1800) / 3));
    var kind = p.contest[0] === 'W' ? 'Weekly' : 'Biweekly';
    var note = p.note
      ? '<a class="rt-note" href="' + esc(p.note) + '" title="' + esc(p.cat) + '">筆記</a>'
      : '';
    return '<tr class="b' + b + (done[p.id] ? ' is-done' : '') + '" data-id="' + p.id + '">' +
      '<td><input type="checkbox" class="rt-cb" aria-label="已解 ' + p.id + '"' + (done[p.id] ? ' checked' : '') + '></td>' +
      '<td class="rt-id">' + p.id + '</td>' +
      '<td class="rt-rating"><span class="rt-rating__num">' + Math.round(p.rating) + '</span><span class="rt-rating__bar"><span style="width:' + w + '%"></span></span></td>' +
      '<td><a class="rt-en" href="https://leetcode.com/problems/' + esc(p.slug) + '/" target="_blank" rel="noopener">' + esc(p.title) + '</a><span class="rt-zh">' + esc(p.zh) + '</span></td>' +
      '<td class="rt-contest rt-col-contest">' + kind + ' <b>' + p.contest.slice(1) + '</b><span class="rt-q">' + p.q + '</span></td>' +
      '<td>' + note + '</td>' +
      '</tr>';
  }

  function render() {
    var q = state.q.trim().toLowerCase();
    var list = DATA.filter(function (p) {
      if (state.band !== 'all' && band(p.rating) !== state.band) return false;
      if (state.type !== 'all' && p.contest[0] !== state.type) return false;
      if (state.todo && done[p.id]) return false;
      if (state.notes && !p.note) return false;
      if (q) {
        var hay = (p.id + ' ' + p.title + ' ' + p.zh + ' ' + p.contest + ' ' + p.contest.slice(1)).toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    });
    list.sort(function (a, b) {
      if (state.sort === 'ra') return a.rating - b.rating || a.id - b.id;
      if (state.sort === 'rd') return b.rating - a.rating || a.id - b.id;
      return a.id - b.id;
    });
    body.innerHTML = list.length
      ? list.map(row).join('')
      : '<tr><td colspan="6" class="rt-empty">// 沒有符合條件的題目</td></tr>';
    document.getElementById('rt-count').textContent = '顯示 ' + list.length + ' / ' + DATA.length + ' 題';
    progress();
  }

  function progress() {
    var n = DATA.filter(function (p) { return done[p.id]; }).length;
    var pct = Math.round(n * 100 / DATA.length);
    document.getElementById('rt-done').textContent = n;
    document.getElementById('rt-pct').textContent = pct + '%';
    document.getElementById('rt-fill').style.width = pct + '%';
  }

  body.addEventListener('change', function (e) {
    if (!e.target.classList.contains('rt-cb')) return;
    var tr = e.target.closest('tr');
    var id = tr.getAttribute('data-id');
    if (e.target.checked) done[id] = 1; else delete done[id];
    tr.classList.toggle('is-done', e.target.checked);
    save();
    if (state.todo) render(); else progress();
  });

  function seg(id, key) {
    var box = document.getElementById(id);
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      [].forEach.call(box.children, function (x) { x.classList.toggle('is-on', x === b); });
      state[key] = b.getAttribute('data-v');
      render();
    });
  }
  seg('rt-band', 'band'); seg('rt-type', 'type'); seg('rt-sort', 'sort');
  document.getElementById('rt-q').addEventListener('input', function (e) { state.q = e.target.value; render(); });
  document.getElementById('rt-todo').addEventListener('change', function (e) { state.todo = e.target.checked; render(); });
  document.getElementById('rt-notes').addEventListener('change', function (e) { state.notes = e.target.checked; render(); });

  render();
})();
</script>
</body>
</html>
'''

if __name__ == '__main__':
    main()
