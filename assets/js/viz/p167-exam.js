/* ============================================================
   p167-exam.js — 167 Two Sum II · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的寫法產生:
   l = 0、r = n - 1;while (l < r) 算 sum,
   等於 target 就回傳 {l + 1, r + 1},比較小就 l++,否則 r--。
   需先載入 _gridpaper.js(window.GP)。
   ============================================================ */
(function () {
  const cv = document.getElementById('ep-viz-canvas');
  if (!cv || !window.GP) return;
  const { C, rr, text, title } = GP;
  const ctx = cv.getContext('2d');
  const $ = id => document.getElementById(id);
  const lab = $('ep-viz-label'), stp = $('ep-viz-step');
  const bReset = $('ep-viz-reset'), bPrev = $('ep-viz-prev'), bPlay = $('ep-viz-play'), bNext = $('ep-viz-next');

  // ---- 模擬(與 code.html 同一套邏輯) ----
  const A = [1, 2, 3, 5, 6, 9, 10, 14], T = 14, N = A.length;
  const steps = [];
  let l = 0, r = N - 1, it = 0;
  const out = [];                      // 已排除的索引
  steps.push({ l, r, out: [], drop: -1, sum: null, cmp: null, act: null, ans: null, cue: '準備開始',
    txt: '<span class="nw">l = 0</span>、<span class="nw">r = ' + r + '</span>，窗口是整個陣列。' });
  while (l < r) {
    it++;
    const sum = A[l] + A[r];
    const cue = '第 ' + it + ' 圈 · l = ' + l + '、r = ' + r;
    const expr = '<span class="nw">' + A[l] + ' + ' + A[r] + ' = ' + sum + '</span>';
    if (sum === T) {
      const ans = [l + 1, r + 1];
      steps.push({ l, r, out: out.slice(), drop: -1, sum, cmp: sum + ' == ' + T, act: '找到', ans, cue,
        txt: expr + '，等於 target → 回傳 <mark>[' + ans[0] + ', ' + ans[1] + ']</mark>（索引從 1 開始）。' });
      break;
    } else if (sum < T) {
      steps.push({ l, r, out: out.slice(), drop: l, sum, cmp: sum + ' < ' + T, act: 'l++', ans: null, cue,
        txt: expr + '，比 target 小 → <span class="nw">l++</span>，<mark>numbers[' + l + '] 排除</mark>。' });
      out.push(l); l++;
    } else {
      steps.push({ l, r, out: out.slice(), drop: r, sum, cmp: sum + ' > ' + T, act: 'r--', ans: null, cue,
        txt: expr + '，比 target 大 → <span class="nw">r--</span>，<mark>numbers[' + r + '] 排除</mark>。' });
      out.push(r); r--;
    }
  }

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 268;
  let s = 0, tm = null;
  function fit() {
    const rc = cv.getBoundingClientRect(), k = rc.width / W, d = window.devicePixelRatio || 1;
    cv.style.height = (H * k) + 'px'; cv.width = rc.width * d; cv.height = H * k * d;
    ctx.setTransform(k * d, 0, 0, k * d, 0, 0);
    if (GP.lockLabel) GP.lockLabel(lab, steps.map(S => '<span class="cue">' + S.cue + '</span><br>' + S.txt));
    draw();
  }
  function box(x, y, w, label, o) {
    rr(ctx, x, y, w, 34, 8, { fill: o.fill || C.cell, stroke: o.stroke || C.line, lw: o.lw || 1, dash: o.dash });
    text(ctx, label, x + w / 2, y + 17, { size: 15, align: 'center', color: o.tc || C.ink, weight: o.weight });
  }
  const DASH = [4, 3];
  function draw() {
    const S = steps[s], x0 = 8, cw = 52, g = 8;
    ctx.clearRect(0, 0, W, H);
    const done = S.ans !== null;

    // 帶 1:numbers 陣列、l / r(紅框)、窗口(藍)、已排除(灰)
    title(ctx, 'numbers(target = ' + T + ')', x0, 12);
    for (let k = 0; k < N; k++) {
      const x = x0 + k * (cw + g), cur = k === S.l || k === S.r;
      const gone = S.out.indexOf(k) >= 0, inWin = k >= S.l && k <= S.r;
      text(ctx, String(k), x + cw / 2, 42, { size: 12, align: 'center', color: cur ? C.red : C.faint, weight: cur ? 700 : 400 });
      let fill = C.cell, tc = C.ink, stroke = C.line, lw = 1;
      if (gone) { fill = 'rgba(0,0,0,0)'; tc = C.faint; }
      else if (done && cur) { fill = C.okBg; tc = C.okT; stroke = C.ok; lw = 2.2; }
      else if (k === S.drop) { fill = C.marker; tc = C.markerT; }
      else if (inWin) { fill = C.blueBg; tc = C.blueT; stroke = C.blue; }
      if (cur && !done) { stroke = C.red; lw = 2.6; }
      rr(ctx, x, 54, cw, 38, 7, { fill, stroke, lw });
      text(ctx, String(A[k]), x + cw / 2, 73, { size: 17, align: 'center', color: tc, weight: k === S.drop || (done && cur) ? 700 : 400 });
    }
    text(ctx, '▲ l', x0 + S.l * (cw + g) + cw / 2, 110, { size: 14, align: 'center', color: C.ink, weight: 700 });
    text(ctx, '▲ r', x0 + S.r * (cw + g) + cw / 2, 110, { size: 14, align: 'center', color: C.ink, weight: 700 });

    // 帶 2:這一步
    title(ctx, '這一步', x0, 138);
    const y = 158;
    const has = S.sum !== null;
    box(x0, y, 140, 'sum = ' + (has ? S.sum : '·'), has ? {} : { dash: DASH });
    box(156, y, 104, has ? S.cmp : '·', has ? {} : { dash: DASH });
    box(268, y, 96, S.act || '·', S.act ? { weight: 700 } : { dash: DASH });
    box(372, y, 120, '回傳 ' + (done ? '[' + S.ans[0] + ', ' + S.ans[1] + ']' : '·'),
      done ? { fill: C.okBg, stroke: C.ok, tc: C.okT, lw: 2, weight: 700 } : { dash: DASH });

    // 帶 3:圖例(canvas 上每一種顏色、記號)
    const items = [
      { t: '紅框 = l、r 正在比較', d: (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.cell, stroke: C.red, lw: 2.2 }) },
      { t: '藍 = 窗口內', d: (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.blueBg, stroke: C.blue }) },
      { t: '黃 = 這一步排除', d: (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.marker, stroke: C.line }) },
      { t: '灰字 = 已排除', d: null },
      { t: '虛線 · = 還沒算', d: (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.cell, stroke: C.line, dash: [3, 2] }) },
      { t: '綠 = 答案', d: (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.okBg, stroke: C.ok }) }
    ];
    const rows = [items.slice(0, 3), items.slice(3)];
    rows.forEach((row, ri) => {
      const cy = 218 + ri * 28;
      let x = x0;
      row.forEach(itm => {
        if (itm.d) { itm.d(x, cy); x += 20; }
        x += text(ctx, itm.t, x, cy, { size: 13, color: itm.d ? C.dim : C.faint }) + 22;
      });
    });

    lab.innerHTML = '<span class="cue">' + S.cue + '</span><br>' + S.txt;
    stp.textContent = String(s).padStart(2, '0') + ' / ' + String(steps.length - 1).padStart(2, '0');
    bPrev.style.opacity = s === 0 ? 0.45 : 1; bNext.style.opacity = s === steps.length - 1 ? 0.45 : 1;
  }
  const go = k => { s = Math.max(0, Math.min(steps.length - 1, k)); draw(); };
  const stop = () => { if (tm) { clearInterval(tm); tm = null; bPlay.textContent = '播放'; } };
  bReset.onclick = () => { stop(); go(0); };
  bPrev.onclick = () => { stop(); go(s - 1); };
  bNext.onclick = () => { stop(); go(s + 1); };
  bPlay.onclick = () => {
    if (tm) { stop(); return; }
    if (s >= steps.length - 1) go(0);
    bPlay.textContent = '暫停';
    tm = setInterval(() => { if (s >= steps.length - 1) { stop(); return; } go(s + 1); }, 1100);
  };
  new ResizeObserver(fit).observe(cv);
  GP.ready(fit);
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', 'numbers(target = 14)這一步 sum = · < > l++ r-- 找到 回傳 [4, 6] 紅框正在比較藍窗口內黃排除灰字已虛線還沒算綠答案 ▲ 0123456789、').then(fit, fit);
})();
