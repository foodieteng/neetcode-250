/* ============================================================
   p658-exam.js — 658 Find K Closest Elements · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的寫法產生:
   l = 0、r = n - 1;視窗長度大於 k 時,比較兩端到 x 的距離,
   右端不比左端近就 r--,否則 l++;最後回傳 arr[l..r]。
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

  // ---- 模擬(與 code.html 的兩端收縮同一套邏輯) ----
  const ARR = [1, 3, 3, 4, 7, 8, 9], K = 3, X = 5, N = ARR.length;
  const nw = t => '<span class="nw">' + t + '</span>';
  const steps = [];
  let l = 0, r = N - 1, cuts = 0;
  steps.push({ l, r, cut: -1, dr: null, dl: null, act: null, done: false,
    cue: '準備開始', txt: '視窗是整個陣列，' + nw('l = 0') + '、' + nw('r = ' + r) + '，長度 ' + N + '，要縮到 ' + nw('k = ' + K) + '。' });
  while (r - l + 1 > K) {
    const dr = Math.abs(ARR[r] - X), dl = Math.abs(ARR[l] - X);
    const cue = '第 ' + (cuts + 1) + ' 圈 · 長度 ' + (r - l + 1);
    const ex = '右端 ' + ARR[r] + '：' + nw('|' + ARR[r] + '−' + X + '| = ' + dr) + '；左端 ' + ARR[l] + '：' + nw('|' + ARR[l] + '−' + X + '| = ' + dl) + '。';
    if (dr >= dl) {
      steps.push({ l, r, cut: r, dr, dl, act: '砍右端，r 變 ' + (r - 1), done: false, cue,
        txt: ex + '砍掉右端，' + nw('r 變成 <mark>' + (r - 1) + '</mark>') + '。' });
      r--;
    } else {
      steps.push({ l, r, cut: l, dr, dl, act: '砍左端，l 變 ' + (l + 1), done: false, cue,
        txt: ex + '砍掉左端，' + nw('l 變成 <mark>' + (l + 1) + '</mark>') + '。' });
      l++;
    }
    cuts++;
  }
  steps.push({ l, r, cut: -1, dr: null, dl: null, act: '長度 ' + (r - l + 1) + '，停止', done: true,
    cue: '迴圈結束', txt: '長度 ' + (r - l + 1) + ' 等於 k，一共砍了 ' + cuts + ' 次。回傳 ' + nw('<mark>[' + ARR.slice(l, r + 1).join(',') + ']</mark>') + '。' });

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 324;
  let s = 0, tm = null;
  function fit() {
    const rc = cv.getBoundingClientRect(), kk = rc.width / W, d = window.devicePixelRatio || 1;
    cv.style.height = (H * kk) + 'px'; cv.width = rc.width * d; cv.height = H * kk * d;
    ctx.setTransform(kk * d, 0, 0, kk * d, 0, 0);
    if (GP.lockLabel) GP.lockLabel(lab, steps.map(S => '<span class="cue">' + S.cue + '</span><br>' + S.txt));
    draw();
  }
  // 虛線框 + 「·」= 還沒有值
  function box(x, y, w, label, st) {
    if (st === 'todo') {
      rr(ctx, x, y, w, 34, 8, { fill: C.cell, stroke: C.faint, lw: 1.2, dash: [5, 4] });
      text(ctx, label, x + w / 2, y + 17, { size: 14, align: 'center', color: C.faint });
      return;
    }
    let fill = C.cell, stroke = C.line, tc = C.ink, lw = 1;
    if (st === 'new') { fill = C.marker; stroke = C.blue; tc = C.markerT; }
    if (st === 'ok') { fill = C.okBg; stroke = C.ok; tc = C.okT; lw = 2; }
    rr(ctx, x, y, w, 34, 8, { fill, stroke, lw });
    text(ctx, label, x + w / 2, y + 17, { size: 14, align: 'center', color: tc });
  }
  function strike(x0, x1, y) {
    ctx.strokeStyle = C.faint; ctx.lineWidth = 1.4; ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
  }
  function draw() {
    const S = steps[s], x0 = 17, cw = 58, g = 10;
    ctx.clearRect(0, 0, W, H);
    const cx = j => x0 + j * (cw + g);

    // 帶 1:arr、視窗、距離、指標
    title(ctx, 'arr（k = ' + K + '，x = ' + X + '）', x0, 12);
    for (let j = 0; j < N; j++) {
      const x = cx(j), inW = j >= S.l && j <= S.r;
      const end = !S.done && s > 0 && (j === S.l || j === S.r);
      const cut = j === S.cut;
      text(ctx, String(j), x + cw / 2, 42, { size: 12, align: 'center', color: end ? C.red : C.faint, weight: end ? 700 : 400 });
      let fill = C.cell, tc = C.faint, stroke = C.line;
      if (S.done && inW) { fill = C.okBg; tc = C.okT; stroke = C.ok; }
      else if (cut) { fill = C.marker; tc = C.markerT; stroke = C.blue; }
      else if (inW) { fill = C.blueBg; tc = C.blueT; stroke = C.blue; }
      if (end) stroke = C.red;
      rr(ctx, x, 54, cw, 38, 7, { fill, stroke, lw: end ? 2.6 : (S.done && inW ? 2 : 1) });
      text(ctx, String(ARR[j]), x + cw / 2, 73, { size: 17, align: 'center', color: tc, weight: cut ? 700 : 400 });
      if (!inW) strike(x + cw / 2 - 11, x + cw / 2 + 11, 73);
      text(ctx, '距 ' + Math.abs(ARR[j] - X), x + cw / 2, 112, { size: 13, align: 'center', color: inW ? C.dim : C.faint });
    }
    text(ctx, '▲ l', cx(S.l) + cw / 2, 142, { size: 14, align: 'center', color: C.ink, weight: 700 });
    text(ctx, '▲ r', cx(S.r) + cw / 2, 142, { size: 14, align: 'center', color: C.ink, weight: 700 });

    // 帶 2:這一步
    title(ctx, '這一步', x0, 172);
    const y = 192, has = S.dr !== null;
    box(x0, y, 92, '右端距離 ' + (has ? S.dr : '·'), has ? '' : 'todo');
    box(x0 + 104, y, 92, '左端距離 ' + (has ? S.dl : '·'), has ? '' : 'todo');
    box(x0 + 208, y, 124, S.act || '·', S.done ? '' : (S.cut >= 0 ? 'new' : 'todo'));
    box(x0 + 344, y, 122, '回傳 ' + (S.done ? '[' + ARR.slice(S.l, S.r + 1).join(',') + ']' : '·'), S.done ? 'ok' : 'todo');

    // 帶 3:圖例(canvas 上每一種顏色、記號)
    const sq = (fill, stroke, lw, dash) => (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill, stroke, lw: lw || 1, dash });
    const items = [
      { t: '紅框 = 正在比較的兩端', d: sq(C.cell, C.red, 2.2) },
      { t: '藍 = 在視窗裡', d: sq(C.blueBg, C.blue) },
      { t: '黃 = 這一步砍掉', d: sq(C.marker, C.blue) },
      { t: '刪除線 = 已經砍掉', d: (x, cy) => { rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.cell, stroke: C.line }); strike(x + 2, x + 12, cy); } },
      { t: '虛線 · = 還沒有值', d: sq(C.cell, C.faint, 1.2, [3, 2]) },
      { t: '綠 = 答案', d: sq(C.okBg, C.ok) },
      { t: '▲ = 指標 l、r', d: null },
      { t: '距 = 和 x 的距離', d: null }
    ];
    const rows = [items.slice(0, 3), items.slice(3, 6), items.slice(6)];
    rows.forEach((row, ri) => {
      const cy = 258 + ri * 26;
      let x = x0;
      row.forEach(it => {
        if (it.d) { it.d(x, cy); x += 20; }
        x += text(ctx, it.t, x, cy, { size: 13, color: C.dim }) + 22;
      });
    });

    lab.innerHTML = '<span class="cue">' + S.cue + '</span><br>' + S.txt;
    stp.textContent = String(s).padStart(2, '0') + ' / ' + String(steps.length - 1).padStart(2, '0');
    bPrev.style.opacity = s === 0 ? 0.45 : 1; bNext.style.opacity = s === steps.length - 1 ? 0.45 : 1;
  }
  const go = t => { s = Math.max(0, Math.min(steps.length - 1, t)); draw(); };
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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', 'arr（k = 3，x = 5）這一步 右端左端距離 · 砍右端左端 r 變 l 長度停止回傳 [3,4] 紅框正在比較的兩端藍在視窗裡黃這一步砍掉刪除線已經虛線還沒有值綠答案▲指標、距和的 0123456789').then(fit, fit);
})();
