/* ============================================================
   p122-exam.js — 122 Best Time to Buy and Sell Stock II · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的貪心寫法產生:
   start 是前一天的價;start < prices[i] 時 mx += prices[i] − start;
   每一輪最後 start = prices[i]。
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
  const M = '−';                                   // 負號與減號一律用 U+2212
  const sgn = v => (v < 0 ? M + (-v) : '+' + v);

  // ---- 模擬(與 code.html 第 1 節的寫法同一套邏輯) ----
  const P = [7, 1, 5, 3, 6, 4], n = P.length;
  const diff = new Array(n).fill(null);                // diff[i] = prices[i] − start;null = 還沒算
  const took = new Array(n).fill(null);                // true = 加進 mx,false = 跳過
  const steps = [];
  let mx = 0, start = P[0];
  steps.push({ i: 0, start, startAt: 0, mx, mxChanged: false, diff: diff.slice(), took: took.slice(), cue: '準備開始',
    txt: '<span class="nw">start = prices[0] = <mark>' + start + '</mark></span>,<span class="nw">mx = 0</span>。迴圈從 <span class="nw">i = 1</span> 開始。' });
  for (let i = 1; i < n; i++) {
    const before = start, ok = start < P[i];
    diff[i] = P[i] - before; took[i] = ok;
    if (ok) mx += P[i] - start;
    start = P[i];
    const txt = ok
      ? '<span class="nw">' + before + ' &lt; ' + P[i] + '</span>,今天比昨天貴 → <span class="nw">mx += ' + P[i] + ' ' + M + ' ' + before + ' = ' + (P[i] - before) + '</span>,<span class="nw">mx = <mark>' + mx + '</mark></span>。'
      : '<span class="nw">' + before + ' &lt; ' + P[i] + '</span> 不成立,跳過,<span class="nw">mx 維持 <mark>' + mx + '</mark></span>。';
    steps.push({ i, start: before, startAt: i - 1, mx, mxChanged: ok, diff: diff.slice(), took: took.slice(),
      cue: 'i = ' + i + ' · 今天價格 ' + P[i], txt: txt + '最後 start 前移成 ' + start + '。' });
  }
  const last = steps[steps.length - 1];
  last.txt += '全部跑完,答案 <span class="nw">mx = <mark>' + last.mx + '</mark></span>。';

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 288, CW = 60, GAP = 16, X0 = (W - (n * CW + (n - 1) * GAP)) / 2;
  const cx = k => X0 + k * (CW + GAP);
  let s = 0, tm = null;
  const html = S => '<span class="cue">' + S.cue + '</span><br>' + S.txt;
  function fit() {
    const r = cv.getBoundingClientRect(), k = r.width / W, d = window.devicePixelRatio || 1;
    cv.style.height = (H * k) + 'px'; cv.width = r.width * d; cv.height = H * k * d;
    ctx.setTransform(k * d, 0, 0, k * d, 0, 0);
    if (GP.lockLabel) GP.lockLabel(lab, steps.map(html));
    draw();
  }
  function draw() {
    const S = steps[s];
    ctx.clearRect(0, 0, W, H);

    // 帶 1:prices,紅框 = 今天 i,藍框 = start(前一天)
    title(ctx, 'prices', 8, 12);
    P.forEach((v, k) => {
      const x = cx(k), cur = s > 0 && k === S.i, prev = k === S.startAt;
      let fill = C.cell, stroke = C.line, tc = C.ink, lw = 1;
      if (cur) { stroke = C.red; tc = '#992424'; lw = 2.6; }
      else if (prev) { fill = C.blueBg; stroke = C.blue; tc = C.blueT; lw = 2.4; }
      rr(ctx, x, 34, CW, 40, 7, { fill, stroke, lw });
      text(ctx, String(v), x + CW / 2, 54, { size: 18, align: 'center', weight: cur || prev ? 700 : 400, color: tc });
      text(ctx, 'i = ' + k, x + CW / 2, 88, { size: 12, align: 'center', color: C.dim });
    });

    // 帶 2:每天的日差 prices[i] − start
    title(ctx, '日差 prices[i] ' + M + ' start', 8, 116);
    for (let k = 1; k < n; k++) {
      const x = cx(k), d = S.diff[k], cur = s > 0 && k === S.i;
      if (d === null) {
        rr(ctx, x, 140, CW, 34, 7, { stroke: C.line, dash: [4, 3] });
        text(ctx, '·', x + CW / 2, 157, { size: 16, align: 'center', color: C.faint });
      } else {
        const ok = S.took[k];
        rr(ctx, x, 140, CW, 34, 7, { fill: ok ? C.okBg : C.noBg, stroke: cur ? C.red : (ok ? C.ok : C.no), lw: cur ? 2.6 : 1.2 });
        text(ctx, sgn(d), x + CW / 2, 157, { size: 16, align: 'center', weight: cur ? 700 : 400, color: ok ? C.okT : C.noT });
      }
    }

    // 帶 3:兩個變數 + 圖例
    title(ctx, '這一步用到的變數', 8, 206);
    rr(ctx, 8, 228, 120, 36, 8, { fill: C.blueBg, stroke: C.blue, lw: 2 });
    text(ctx, 'start = ' + S.start, 68, 246, { size: 15, align: 'center', color: C.blueT });
    rr(ctx, 140, 228, 110, 36, 8, { fill: S.mxChanged ? C.marker : C.cell, stroke: S.mxChanged ? C.amber : C.line, lw: S.mxChanged ? 2.4 : 1 });
    text(ctx, 'mx = ' + S.mx, 195, 246, { size: 15, align: 'center', weight: S.mxChanged ? 700 : 400, color: S.mxChanged ? C.markerT : C.ink });
    text(ctx, '紅框 = 今天 i　藍 = start(前一天)', 268, 226, { size: 12, color: C.dim });
    text(ctx, '綠 = 加進 mx　紅底 = 跳過', 268, 246, { size: 12, color: C.dim });
    text(ctx, '黃 = mx 剛變　虛線 · = 還沒算', 268, 266, { size: 12, color: C.dim });

    lab.innerHTML = html(S);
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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', 'prices 日差 start 這一步用到的變數 紅框今天藍前一天綠加進底跳過黃剛變虛線還沒算 i = 0123456789+−·').then(fit, fit);
})();
