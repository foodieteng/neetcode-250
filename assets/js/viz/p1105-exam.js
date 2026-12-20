/* ============================================================
   p1105-exam.js — 1105 Filling Bookcase Shelves · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的寫法產生:
   外圈 i 從 1 到 n,內圈 j 從 i 往左;w 累加厚度,w > W 就 break;h 取 max;候選值 dp[j - 1] + h,嚴格比較小才更新。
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
  const BOOKS = [[1, 1], [1, 3], [1, 3]], W = 2, n = BOOKS.length, INF = Infinity;
  const dp = new Array(n + 1).fill(INF); dp[0] = 0;
  const show = v => (v === INF ? '∞' : String(v));
  const steps = [];
  steps.push({ i: 0, j: 0, dp: dp.slice(), done: 0, cue: '準備開始',
    txt: 'dp 開 n + 1 = ' + (n + 1) + ' 格，<span class="nw">dp[0] = <mark>0</mark></span>，其他先設成 ∞（INT_MAX）。' });
  for (let i = 1; i <= n; i++) {
    let w = 0, h = 0;
    for (let j = i; j >= 1; j--) {
      w += BOOKS[j - 1][0];
      if (w > W) {
        steps.push({ i, j, w, brk: true, dp: dp.slice(), done: i - 1, cue: 'i = ' + i + ' · j = ' + j + ' · break',
          txt: '加入書' + j + '後 <span class="nw">w = ' + w + ' &gt; ' + W + '</span>，放不下。再往左只會更寬，直接 break，<span class="nw">dp[' + i + '] = <mark>' + show(dp[i]) + '</mark></span>。' });
        break;
      }
      h = Math.max(h, BOOKS[j - 1][1]);
      const old = dp[i], prev = dp[j - 1], cand = prev + h;
      const upd = cand < old;
      if (upd) dp[i] = cand;
      const cmp = old === INF ? 'dp[' + i + '] 先記成 <mark>' + dp[i] + '</mark>。'
        : upd ? '比原本的 ' + old + ' 小，<span class="nw">dp[' + i + '] 更新成 <mark>' + dp[i] + '</mark></span>。'
        : '沒有比原本的 ' + old + ' 小，dp[' + i + '] 不變。';
      steps.push({ i, j, w, h, prev, cand, upd, dp: dp.slice(), done: i - 1,
        cue: 'i = ' + i + ' · j = ' + j,
        txt: (j === i ? '最後一層只放書' + i : '最後一層放書' + j + '到書' + i) + '，<span class="nw">w = ' + w + '</span>、<span class="nw">h = ' + h + '</span>。' +
             '候選值 <span class="nw">dp[' + (j - 1) + '] + ' + h + ' = ' + prev + ' + ' + h + ' = ' + (upd ? '<mark>' + cand + '</mark>' : cand) + '</span>，' + cmp });
    }
  }
  const last = steps[steps.length - 1];
  last.txt += '全部跑完，<span class="nw">答案 dp[' + n + '] = <mark>' + last.dp[n] + '</mark></span>。';
  last.final = true;

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const H = 300, PITCH = 62, CW = 52, CH = 38, LW = 500;
  let s = 0, tm = null;
  function fit() {
    const r = cv.getBoundingClientRect(), k = r.width / LW, d = window.devicePixelRatio || 1;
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
    ctx.clearRect(0, 0, LW, H);

    // 帶 1:books(格子寫「厚/高」;藍 = 最後一層,紅框 = 這一步新加的書 j,紅底 = 加了放不下)
    title(ctx, 'books（厚/高）', 8, 12);
    BOOKS.forEach((b, t) => {
      const x = 8 + t * PITCH, idx = t + 1;
      const inShelf = S.j && idx >= S.j && idx <= S.i, isNew = S.j && idx === S.j;
      text(ctx, '書' + idx, x + CW / 2, 40, { size: 12, align: 'center', color: C.dim });
      let o = {};
      if (isNew && S.brk) o = { fill: C.noBg, stroke: C.red, lw: 2.6, color: C.noT, bold: true };
      else if (isNew) o = { fill: C.blueBg, stroke: C.red, lw: 2.6, color: C.blueT, bold: true };
      else if (inShelf) o = { fill: C.blueBg, stroke: C.blue, lw: 1.6, color: C.blueT };
      cell(x, 52, b[0] + '/' + b[1], o);
    });

    // 右側:這一步的變數
    title(ctx, '這一步的變數', 300, 12);
    const vbox = (x, y, w, t) => { rr(ctx, x, y, w, 32, 8, { fill: C.cell, stroke: C.line }); text(ctx, t, x + w / 2, y + 16, { size: 15, align: 'center' }); };
    vbox(300, 34, 92, 'w = ' + (S.j ? S.w : '·') + ' / ' + W);
    vbox(400, 34, 92, 'h = ' + (S.j && !S.brk ? S.h : '·'));
    vbox(300, 74, 192, 'i = ' + (S.j ? S.i : '·') + ' · j = ' + (S.j ? S.j : '·'));

    // 帶 2:dp(紅框 = 正在算的 dp[i],藍 = 這一步讀的 dp[j-1],黃 = 這一步更新,虛線 = 還沒算)
    title(ctx, 'dp', 8, 124);
    S.dp.forEach((v, t) => {
      const x = 8 + t * PITCH;
      text(ctx, 'dp[' + t + ']', x + CW / 2, 152, { size: 12, align: 'center', color: C.dim });
      const isCur = S.j && t === S.i;
      const computed = t === 0 || t <= S.done || isCur || S.final;
      if (!computed) { cell(x, 164, '∞', { dash: [4, 4], color: C.faint }); return; }
      let o = {};
      if (isCur) o = { fill: S.upd ? C.marker : C.cell, stroke: C.red, lw: 2.6, color: S.upd ? C.markerT : C.ink, bold: true };
      else if (S.j && !S.brk && t === S.j - 1) o = { fill: C.blueBg, stroke: C.blue, lw: 1.6, color: C.blueT };
      else if (s === 0 && t === 0) o = { fill: C.marker, color: C.markerT, bold: true };
      cell(x, 164, show(v), o);
    });

    // 帶 3:候選值
    title(ctx, '候選值 dp[j−1] + h', 8, 226);
    const ok = S.j && !S.brk && S.upd;
    rr(ctx, 8, 244, 484, 34, 8, { fill: !S.j ? C.cell : ok ? C.okBg : C.noBg, stroke: !S.j ? C.line : ok ? C.ok : C.no, lw: S.j ? 1.6 : 1 });
    const f = !S.j ? '還沒開始放書'
      : S.brk ? 'w = ' + S.w + ' > ' + W + '  → break，不算候選值'
      : S.prev + ' + ' + S.h + ' = ' + S.cand + (S.upd ? '  → 更新 dp[' + S.i + ']' : '  → 不更新');
    text(ctx, f, 250, 261, { size: 15, align: 'center', color: !S.j ? C.faint : ok ? C.okT : C.noT });

    // 圖例(右側變數下方)
    [['紅框 = 這一步處理的', 124], ['藍 = 最後一層 / 讀的 dp', 142], ['黃 = 更新 · 虛線 = 還沒算', 160], ['綠 = 更新 · 紅 = 不更新 / break', 178]]
      .forEach(([t, y]) => text(ctx, t, 300, y, { size: 12, color: C.dim }));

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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', 'books（）厚高 書 dp 這一步的變數 候選值 紅框藍黃綠虛線更新不更新最後一層讀的還沒算處理開始放 break 0123456789[]·×→−∞/').then(fit, fit);
})();
