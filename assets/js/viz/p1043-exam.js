/* ============================================================
   p1043-exam.js — 1043 Partition Array for Maximum Sum · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的寫法產生:
   外圈 i 從 1 到 n,內圈 L 從 1 跑到 min(k, i);curMx 讀 arr[i - L],候選值 dp[i - L] + curMx * L。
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

  // ---- 模擬(與 code.html 的寫法同一套邏輯) ----
  const ARR = [3, 1, 2, 0], K = 3, n = ARR.length;
  const dp = new Array(n + 1).fill(0);
  const steps = [];
  steps.push({ i: 0, L: 0, dp: dp.slice(), done: 0, cue: '準備開始',
    txt: 'dp 開 n + 1 = ' + (n + 1) + ' 格,<span class="nw">dp[0] = <mark>0</mark></span>:前 0 個元素的總和是 0。' });
  for (let i = 1; i <= n; i++) {
    let curMx = 0;
    for (let L = 1; L <= K && L <= i; L++) {
      curMx = Math.max(curMx, ARR[i - L]);
      const old = dp[i], prev = dp[i - L], cand = prev + curMx * L;
      dp[i] = Math.max(dp[i], cand);
      const cmp = L === 1 ? 'dp[' + i + '] 先記成 <mark>' + dp[i] + '</mark>。'
        : cand > old ? '比原本的 ' + old + ' 大,<span class="nw">dp[' + i + '] 更新成 <mark>' + dp[i] + '</mark></span>。'
        : '沒有比原本的 ' + old + ' 大,dp[' + i + '] 不變。';
      steps.push({ i, L, curMx, prev, cand, upd: L === 1 || cand > old, dp: dp.slice(), done: i - 1,
        cue: 'i = ' + i + ' · L = ' + L,
        txt: '最後一段 <span class="nw">arr[' + (i - L) + '..' + (i - 1) + ']</span>,<span class="nw">curMx = ' + curMx + '</span>。' +
             '候選值 <span class="nw">dp[' + (i - L) + '] + ' + curMx + ' × ' + L + ' = ' + prev + ' + ' + (curMx * L) + ' = ' + ((L === 1 || cand > old) ? '<mark>' + cand + '</mark>' : cand) + '</span>,' + cmp });
    }
  }
  const last = steps[steps.length - 1];
  last.txt += '全部跑完,<span class="nw">答案 dp[' + n + '] = <mark>' + last.dp[n] + '</mark></span>。';
  last.final = true;

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 300, PITCH = 62, CW = 52, CH = 38;
  let s = 0, tm = null;
  function fit() {
    const r = cv.getBoundingClientRect(), k = r.width / W, d = window.devicePixelRatio || 1;
    cv.style.height = (H * k) + 'px'; cv.width = r.width * d; cv.height = H * k * d;
    ctx.setTransform(k * d, 0, 0, k * d, 0, 0);
    if (GP.lockLabel) GP.lockLabel(lab, steps.map(S => '<span class="cue">' + S.cue + '</span><br>' + S.txt));
    draw();
  }
  function cell(x, y, v, o) {
    rr(ctx, x, y, CW, CH, 7, { fill: o.fill || C.cell, stroke: o.stroke || C.line, lw: o.lw || 1, dash: o.dash });
    text(ctx, v, x + CW / 2, y + CH / 2, { size: 17, align: 'center', weight: o.bold ? 700 : 400, color: o.color || C.ink });
  }
  function draw() {
    const S = steps[s];
    ctx.clearRect(0, 0, W, H);
    const lo = S.L ? S.i - S.L : -1, hi = S.L ? S.i - 1 : -2;   // 最後一段 arr[lo..hi]

    // 帶 1:arr(藍 = 最後一段,紅框 = 這一步新包進來的 arr[i-L])
    title(ctx, 'arr', 8, 12);
    ARR.forEach((v, j) => {
      const x = 8 + j * PITCH, inSeg = j >= lo && j <= hi, isNew = S.L && j === lo;
      text(ctx, 'j=' + j, x + CW / 2, 40, { size: 12, align: 'center', color: C.dim });
      cell(x, 52, String(v), isNew ? { fill: C.blueBg, stroke: C.red, lw: 2.6, color: C.blueT, bold: true }
        : inSeg ? { fill: C.blueBg, stroke: C.blue, lw: 1.6, color: C.blueT } : {});
    });

    // 右側:這一步的變數
    title(ctx, '這一步的變數', 300, 12);
    const vbox = (x, y, w, t) => { rr(ctx, x, y, w, 32, 8, { fill: C.cell, stroke: C.line }); text(ctx, t, x + w / 2, y + 16, { size: 15, align: 'center' }); };
    vbox(300, 34, 88, 'L = ' + (S.L || '·'));
    vbox(396, 34, 96, 'curMx = ' + (S.L ? S.curMx : '·'));
    vbox(300, 74, 192, 'k = ' + K + ' · i = ' + (S.L ? S.i : '·'));

    // 帶 2:dp(紅框 = 正在算的 dp[i],藍 = 這一步讀的 dp[i-L],黃 = 這一步更新,虛線 = 還沒算)
    title(ctx, 'dp', 8, 124);
    S.dp.forEach((v, j) => {
      const x = 8 + j * PITCH;
      text(ctx, 'dp[' + j + ']', x + CW / 2, 152, { size: 12, align: 'center', color: C.dim });
      let o = {};
      const computed = j === 0 || j <= S.done || (S.L && j === S.i) || S.final;
      if (!computed) { cell(x, 164, '·', { dash: [4, 4], color: C.faint }); return; }
      if (S.L && j === S.i) o = { fill: S.upd ? C.marker : C.cell, stroke: C.red, lw: 2.6, color: S.upd ? C.markerT : C.ink, bold: true };
      else if (S.L && j === S.i - S.L) o = { fill: C.blueBg, stroke: C.blue, lw: 1.6, color: C.blueT };
      else if (s === 0 && j === 0) o = { fill: C.marker, color: C.markerT, bold: true };
      cell(x, 164, String(v), o);
    });

    // 帶 3:候選值
    title(ctx, '候選值 dp[i−L] + curMx × L', 8, 226);
    const ok = S.L && S.upd;
    rr(ctx, 8, 244, 484, 34, 8, { fill: !S.L ? C.cell : ok ? C.okBg : C.noBg, stroke: !S.L ? C.line : ok ? C.ok : C.no, lw: S.L ? 1.6 : 1 });
    const f = S.L ? S.prev + ' + ' + S.curMx + ' × ' + S.L + ' = ' + S.cand + (ok ? '  → 更新 dp[' + S.i + ']' : '  → 不更新')
      : '還沒開始試長度';
    text(ctx, f, 250, 261, { size: 15, align: 'center', color: !S.L ? C.faint : ok ? C.okT : C.noT });

    // 圖例(右側變數下方)
    [['紅框 = 這一步處理的', 124], ['藍 = 最後一段 / 讀的 dp', 142], ['黃 = 更新 · 虛線 = 還沒算', 160], ['綠 / 紅 = 更新 / 不更新', 178]]
      .forEach(([t, y]) => text(ctx, t, 336, y, { size: 12, color: C.dim }));

    lab.innerHTML = '<span class="cue">' + S.cue + '</span><br>' + S.txt;
    stp.textContent = String(s).padStart(2, '0') + ' / ' + (steps.length - 1);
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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', 'arr dp 這一步的變數 候選值 curMx 紅框藍黃綠虛線更新不更新最後一段讀的還沒算處理開始試長度 0123456789[]·×→−').then(fit, fit);
})();
