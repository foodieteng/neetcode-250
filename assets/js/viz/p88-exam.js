/* ============================================================
   p88-exam.js — 88 Merge Sorted Array · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的寫法產生:
   l = m-1、r = n-1、i = m+n-1;兩邊都還有就比 nums1[l] > nums2[r],
   較大的寫進 nums1[i--];主迴圈結束後把 nums2 剩下的補進去。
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
  const M = 2, N2 = 3;
  const a = [2, 5, 0, 0, 0], b = [1, 2, 6], T = M + N2;
  const steps = [];
  let l = M - 1, r = N2 - 1, i = M + N2 - 1;
  const nw = t => '<span class="nw">' + t + '</span>';
  const snap = o => Object.assign({ a: a.slice(), l, r, i, rd1: -1, rd2: -1, wr: -1, act: '·', put: '·', done: false }, o);
  steps.push(snap({ cue: '準備開始',
    txt: nw('l = ' + l) + '、' + nw('r = ' + r) + '、' + nw('i = ' + i) + '，三個指標都從尾端出發。' }));
  while (l >= 0 && r >= 0) {
    const lv = a[l], rv = b[r], li = l, ri = r, at = i;
    let txt;
    if (lv > rv) {
      a[i--] = a[l--];
      txt = nw(lv + ' > ' + rv) + ' → 取 nums1 的 ' + lv + '，寫進 ' + nw('nums1[' + at + ']') + '；l、i 各減 1。';
    } else {
      a[i--] = b[r--];
      txt = nw(lv + ' > ' + rv) + ' 不成立 → 取 nums2 的 ' + rv + '，寫進 ' + nw('nums1[' + at + ']') + '；r、i 各減 1。';
    }
    steps.push(snap({ rd1: li, rd2: ri, wr: at, act: '比 ' + lv + ' vs ' + rv, put: 'nums1[' + at + '] = ' + a[at],
      cue: '主迴圈 · 比 nums1[' + li + '] 和 nums2[' + ri + ']', txt }));
  }
  steps.push(snap({ act: '離開主迴圈', cue: '主迴圈結束',
    txt: nw('l = ' + l) + '，nums1 的元素都讀過了，主迴圈結束。nums2 還剩 <mark>' + (r + 1) + '</mark> 個沒放。' }));
  while (r >= 0) {
    const ri = r, at = i;
    a[i--] = b[r--];
    steps.push(snap({ rd2: ri, wr: at, act: '補尾巴', put: 'nums1[' + at + '] = ' + a[at], cue: '補上 nums2 剩下的',
      txt: '把 ' + nw('nums2[' + ri + '] = ' + a[at]) + ' 寫進 ' + nw('nums1[' + at + ']') + '；r、i 各減 1。' }));
  }
  steps.push(snap({ act: '完成', put: '[' + a.join(',') + ']', done: true, cue: '合併完成',
    txt: 'nums2 全部放完，nums1 = <mark>[' + a.join(', ') + ']</mark>。' }));

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 384;
  const X0 = 8, CX = 78, CW = 68, G = 14;
  let s = 0, tm = null;
  function fit() {
    const rc = cv.getBoundingClientRect(), k = rc.width / W, d = window.devicePixelRatio || 1;
    cv.style.height = (H * k) + 'px'; cv.width = rc.width * d; cv.height = H * k * d;
    ctx.setTransform(k * d, 0, 0, k * d, 0, 0);
    if (GP.lockLabel) GP.lockLabel(lab, steps.map(S => '<span class="cue">' + S.cue + '</span><br>' + S.txt));
    draw();
  }
  const cx = k => CX + k * (CW + G);
  // 一格:kind = 'unread' | 'old' | 'empty' | 'placed' | 'new' | 'ans'
  function cell(k, y, val, kind, red) {
    let fill = C.cell, stroke = C.line, tc = C.ink, dash, t = String(val), wgt = 400;
    if (kind === 'old') { tc = C.faint; }
    else if (kind === 'empty') { dash = [4, 4]; t = '·'; tc = C.faint; }
    else if (kind === 'placed') { fill = C.blueBg; stroke = C.blue; tc = C.blueT; }
    else if (kind === 'new') { fill = C.marker; stroke = C.blue; tc = C.markerT; wgt = 700; }
    else if (kind === 'ans') { fill = C.okBg; stroke = C.ok; tc = C.okT; }
    if (red) { stroke = C.red; dash = undefined; }
    rr(ctx, cx(k), y, CW, 38, 7, { fill, stroke, lw: red ? 2.6 : (kind === 'ans' ? 1.6 : 1), dash });
    text(ctx, t, cx(k) + CW / 2, y + 19, { size: 17, align: 'center', color: tc, weight: wgt });
  }
  function box(x, y, w, label, fill, stroke, tc, lw) {
    rr(ctx, x, y, w, 34, 8, { fill, stroke, lw: lw || 1 });
    text(ctx, label, x + w / 2, y + 17, { size: 15, align: 'center', color: tc });
  }
  function marker(k, y, name) {
    if (k < 0) return;
    text(ctx, '▲ ' + name, cx(k) + CW / 2, y, { size: 14, align: 'center', color: C.ink, weight: 700 });
  }
  function draw() {
    const S = steps[s];
    ctx.clearRect(0, 0, W, H);

    // 帶 1:nums1、nums2 和三個指標
    title(ctx, 'nums1(m = ' + M + ')、nums2(n = ' + N2 + ')', X0, 12);
    text(ctx, 'nums1', X0, 73, { size: 15, color: C.dim });
    for (let k = 0; k < T; k++) {
      text(ctx, String(k), cx(k) + CW / 2, 42, { size: 12, align: 'center', color: C.faint });
      let kind;
      if (S.done) kind = 'ans';
      else if (k === S.wr) kind = 'new';
      else if (k > S.i) kind = 'placed';
      else if (k <= S.l) kind = 'unread';
      else if (k < M) kind = 'old';
      else kind = 'empty';
      cell(k, 54, S.a[k], kind, k === S.rd1);
    }
    marker(S.l, 110, 'l'); marker(S.i, 110, 'i');

    text(ctx, 'nums2', X0, 171, { size: 15, color: C.dim });
    for (let k = 0; k < N2; k++) {
      text(ctx, String(k), cx(k) + CW / 2, 140, { size: 12, align: 'center', color: C.faint });
      cell(k, 152, b[k], k <= S.r ? 'unread' : 'old', k === S.rd2);
    }
    marker(S.r, 208, 'r');

    // 帶 2:這一步
    title(ctx, '這一步', X0, 238);
    const y = 256;
    box(X0, y, 100, S.act, C.cell, C.line, C.ink);
    const wrote = S.wr >= 0;
    box(116, y, 124, S.put, S.done ? C.okBg : (wrote ? C.marker : C.cell), S.done ? C.ok : (wrote ? C.blue : C.line),
      S.done ? C.okT : (wrote ? C.markerT : C.ink), S.done ? 1.6 : 1);
    ['l', 'r', 'i'].forEach((nm, j) => box(248 + j * 82, y, 74, nm + ' = ' + S[nm], C.cell, C.line, C.ink));

    // 帶 3:圖例(canvas 上每一種顏色、記號)
    const sw = (o, t) => (x, cyy) => { rr(ctx, x, cyy - 7, 14, 14, 3, o); if (t) text(ctx, t, x + 7, cyy, { size: 11, align: 'center', color: C.faint }); };
    const items = [
      [{ t: '紅框 = 這一步讀的格子', d: sw({ fill: C.cell, stroke: C.red, lw: 2.2 }) },
       { t: '黃 = 剛寫入', d: sw({ fill: C.marker, stroke: C.blue }) },
       { t: '藍 = 已放到最終位置', d: sw({ fill: C.blueBg, stroke: C.blue }) }],
      [{ t: '白 = 還沒取走', d: sw({ fill: C.cell, stroke: C.line }) },
       { t: '灰字 = 已取走的舊值', d: sw({ fill: C.cell, stroke: C.line }, '5') },
       { t: '虛線 · = 空位', d: sw({ fill: C.cell, stroke: C.line, dash: [3, 3] }, '·') }],
      [{ t: '綠 = 合併結果', d: sw({ fill: C.okBg, stroke: C.ok }) },
       { t: '▲ = 指標指著這一格', d: null }]
    ];
    items.forEach((row, rI) => {
      const cyy = 316 + rI * 26;
      let x = X0;
      row.forEach(it => {
        if (it.d) { it.d(x, cyy); x += 20; }
        x += text(ctx, it.t, x, cyy, { size: 13, color: C.dim }) + 22;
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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', 'nums1(m = 2)、nums2(n = 3)這一步比 vs 離開主迴圈補尾巴完成 l r i ▲ 紅框讀的格子黃剛寫入藍已放到最終位置白還沒取走灰字已取走的舊值讀過虛線空位綠合併結果指標著這一格 [],-·0123456789').then(fit, fit);
})();