/* ============================================================
   exam-paper.js — PAGE 3 段考卷的互動與自動批改(所有題目共用)
   標記方式(全部寫在 HTML 上,不用改這支檔案):
     選擇題  <div class="ep-q" data-q="q1" data-ans="C" data-pts="10"> … <span class="ep-pa" id="ep-p-q1"></span>
             選項 <label class="ep-opt"><input type="radio" name="q1" value="A">…</label>
     填空    <input type="text" class="bl" data-ans="1|一" data-pts="5" placeholder="①">
             或用 data-re="正規表示式"(比對前會去空白、轉小寫、× → *)
     問答    <textarea class="lined"></textarea>(不自動批改,交卷後顯示參考答案自評)
     解答    <details class="ep-ans"><summary>解答與說明</summary><div class="ep-ans__body">…</div></details>
   交卷:檢查選擇題與填空都作答 → 紅筆 ✓ / ✗、得分寫進 #ep-score、展開所有解答。
   ============================================================ */
(function () {
  const ep = document.querySelector('.ep');
  if (!ep) return;
  const $$ = (s, r) => Array.from((r || ep).querySelectorAll(s));
  const err = ep.querySelector('.ep-err');
  const scoreEl = document.getElementById('ep-score');

  // 選了選項 → 字母寫進題號前的括號
  $$('.ep-opt input[type=radio]').forEach(r => r.addEventListener('change', () => {
    const pa = document.getElementById('ep-p-' + r.name);
    if (pa) pa.textContent = r.value;
    if (err) err.textContent = '';
  }));
  $$('input.bl, textarea').forEach(e => e.addEventListener('input', () => { if (err) err.textContent = ''; }));

  const norm = s => s.normalize('NFKC').toLowerCase().replace(/\s+/g, '').replace(/[×✕＊]/g, '*');
  const okBlank = inp => {
    const v = norm(inp.value);
    if (inp.dataset.re) return new RegExp(inp.dataset.re).test(v);
    return (inp.dataset.ans || '').split('|').some(a => norm(a) === v);
  };
  const mark = (el, ok, pts, fix, inside) => {
    const m = document.createElement('span');
    m.className = 'ep-mk' + (ok ? '' : ' no');
    m.textContent = ok ? '✓' : '✗';
    if (inside) el.appendChild(m); else el.insertAdjacentElement('afterend', m);
    if (!ok && fix) {
      const f = document.createElement('span');
      f.className = 'ep-mk ep-fix';
      f.textContent = fix;
      m.insertAdjacentElement('afterend', f);
    }
  };

  function grade() {
    const qs = $$('.ep-q[data-ans]');
    const blanks = $$('input.bl');
    const missQ = qs.filter(q => !ep.querySelector(`input[name="${q.dataset.q}"]:checked`)).map(q => q.dataset.no || q.dataset.q);
    const missB = blanks.filter(b => !b.value.trim()).map(b => b.placeholder);
    if (missQ.length) { err.textContent = '第 ' + missQ.join('、') + ' 題還沒選'; return; }
    if (missB.length) { err.textContent = '空格 ' + missB.join('') + ' 還沒填'; return; }

    let got = 0, max = 0;
    qs.forEach(q => {
      const pts = +q.dataset.pts || 0, pick = ep.querySelector(`input[name="${q.dataset.q}"]:checked`).value;
      const ok = pick === q.dataset.ans; max += pts; if (ok) got += pts;
      const pa = document.getElementById('ep-p-' + q.dataset.q);
      mark(q.lastElementChild, ok, pts, ok ? '' : '正解 ' + q.dataset.ans, true);
      if (pa && !ok) pa.style.textDecoration = 'line-through';
    });
    blanks.forEach(b => {
      const pts = +b.dataset.pts || 0, ok = okBlank(b); max += pts; if (ok) got += pts;
      mark(b, ok, pts, ok ? '' : (b.dataset.show || (b.dataset.ans || '').split('|')[0]));
    });
    if (scoreEl) scoreEl.textContent = got + ' / ' + max;
    ep.classList.add('is-graded');
    $$('details.ep-ans').forEach(d => { d.open = true; });
    if (err) err.textContent = '';
  }

  function redo() {
    $$('.ep-mk').forEach(m => m.remove());
    $$('.ep-opt input').forEach(r => { r.checked = false; });
    $$('.ep-pa').forEach(p => { p.textContent = ''; p.style.textDecoration = ''; });
    $$('input.bl, textarea').forEach(e => { e.value = ''; });
    $$('details.ep-ans').forEach(d => { d.open = false; });
    if (scoreEl) scoreEl.textContent = '';
    ep.classList.remove('is-graded');
    ep.scrollIntoView({ behavior: 'smooth' });
  }

  const sub = ep.querySelector('.ep-btn--sub'), re = ep.querySelector('.ep-btn--redo');
  if (sub) sub.addEventListener('click', grade);
  if (re) re.addEventListener('click', redo);
})();
