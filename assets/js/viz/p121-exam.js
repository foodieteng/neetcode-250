/* ============================================================
   p121-exam.js — 121 Best Time to Buy and Sell Stock · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的寫法產生:
   minPrice 先放 prices[0]、maxProfit = 0;i 從 1 到 n-1,
   每一圈先用舊的 minPrice 算今天賣的利潤並取 max,再用今天的價格更新 minPrice。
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
  const P = [5, 8, 2, 6, 1, 4], N = P.length;
  const nw = s => '<span class="nw">' + s + '</span>';
  const steps = [];
  let maxProfit = 0, minPrice = P[0], minDay = 0;
  steps.push({ day: -1, minDay, minPrice, maxProfit, prof: null, minCh: true, maxCh: true, ret: null, cue: '準備開始',
    txt: 'minPrice 先放第 0 天的價格 ' + nw('<mark>' + P[0] + '</mark>') + '，maxProfit 從 ' + nw('<mark>0</mark>') + ' 開始。' });
  for (let i = 1; i < N; i++) {
    const old = minPrice, oldP = maxProfit;
    const prof = P[i] - minPrice;              // 用「今天以前」的最低價
    const pf = (prof < 0 ? '−' + (-prof) : String(prof));
    maxProfit = Math.max(maxProfit, prof);
    if (P[i] < minPrice) minDay = i;           // 和 min(minPrice, prices[i]) 同值;記下來自哪一天
    minPrice = Math.min(minPrice, P[i]);
    const maxCh = maxProfit !== oldP, minCh = minPrice !== old;
    let txt = '今天賣：' + nw(P[i] + ' − ' + old + ' = ' + pf) + '。';
    txt += maxCh ? nw('maxProfit 變成 <mark>' + maxProfit + '</mark>') + '。' : 'maxProfit 不變。';
    if (minCh) txt += nw('minPrice 變成 <mark>' + minPrice + '</mark>') + '。';
    steps.push({ day: i, minDay, minPrice, maxProfit, prof: P[i] + ' − ' + old + ' = ' + pf, minCh, maxCh, ret: null,
      cue: '第 ' + i + ' 天 · 價格 ' + P[i], txt });
  }
  steps.push({ day: -1, minDay, minPrice, maxProfit, prof: null, end: true, minCh: false, maxCh: false, ret: maxProfit, cue: '迴圈結束',
    txt: '回傳 ' + nw('maxProfit = <mark>' + maxProfit + '</mark>') + '。' });

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 300;
  let s = 0, tm = null;
  function fit() {
    const r = cv.getBoundingClientRect(), k = r.width / W, d = window.devicePixelRatio || 1;
    cv.style.height = (H * k) + 'px'; cv.width = r.width * d; cv.height = H * k * d;
    ctx.setTransform(k * d, 0, 0, k * d, 0, 0);
    if (GP.lockLabel) GP.lockLabel(lab, steps.map(S => '<span class="cue">' + S.cue + '</span><br>' + S.txt));
    draw();
  }
  function box(x, y, w, label, o) {
    rr(ctx, x, y, w, 34, 8, { fill: o.fill || C.cell, stroke: o.stroke || C.line, lw: o.lw || 1, dash: o.dash });
    text(ctx, label, x + w / 2, y + 17, { size: 16, align: 'center', color: o.tc || C.ink, weight: o.bold ? 700 : 400 });
  }
  function draw() {
    const S = steps[s], x0 = 10, cw = 70, g = 12;
    ctx.clearRect(0, 0, W, H);

    // 帶 1:prices、今天(紅框)、目前最低價(藍)
    title(ctx, 'prices（第 0 到 5 天）', x0, 12);
    for (let k = 0; k < N; k++) {
      const x = x0 + k * (cw + g), today = k === S.day, isMin = k === S.minDay;
      text(ctx, '第 ' + k + ' 天', x + cw / 2, 42, { size: 12, align: 'center', color: today ? C.red : C.faint, weight: today ? 700 : 400 });
      rr(ctx, x, 54, cw, 38, 7, { fill: isMin ? C.blueBg : C.cell, stroke: today ? C.red : (isMin ? C.blue : C.line), lw: today ? 2.6 : 1 });
      text(ctx, String(P[k]), x + cw / 2, 73, { size: 18, align: 'center', color: isMin ? C.blueT : C.ink });
    }
    if (S.day >= 0) text(ctx, '▲ 今天 i = ' + S.day, x0 + S.day * (cw + g) + cw / 2, 112, { size: 14, align: 'center', color: C.red, weight: 700 });

    // 帶 2:這一步的四個值
    title(ctx, '這一步', x0, 142);
    const ly = 172, by = 186, ws = [150, 100, 110, 84];
    const xs = [x0]; for (let k = 1; k < 4; k++) xs.push(xs[k - 1] + ws[k - 1] + 12);
    ['今天賣的利潤', 'minPrice', 'maxProfit', '回傳'].forEach((t, k) => text(ctx, t, xs[k] + 4, ly, { size: 13, color: C.dim }));
    if (S.prof !== null) box(xs[0], by, ws[0], S.prof, { stroke: C.red, lw: 2.2 });
    else if (S.end) box(xs[0], by, ws[0], '迴圈已結束', { tc: C.faint });
    else box(xs[0], by, ws[0], '·', { dash: [5, 4] });
    box(xs[1], by, ws[1], String(S.minPrice), S.minCh ? { fill: C.marker, stroke: C.blue, tc: C.markerT, bold: true } : { fill: C.blueBg, stroke: C.blue, tc: C.blueT });
    box(xs[2], by, ws[2], String(S.maxProfit), S.maxCh ? { fill: C.marker, stroke: C.blue, tc: C.markerT, bold: true } : {});
    if (S.ret !== null) box(xs[3], by, ws[3], String(S.ret), { fill: C.okBg, stroke: C.ok, tc: C.okT, lw: 2, bold: true });
    else box(xs[3], by, ws[3], '·', { dash: [5, 4] });

    // 帶 3:圖例(canvas 上每一種顏色、記號)
    const items = [
      { t: '紅框、▲ = 今天（賣出日）', d: (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.cell, stroke: C.red, lw: 2.2 }) },
      { t: '藍 = 目前最低價 minPrice', d: (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.blueBg, stroke: C.blue }) },
      { t: '黃 = 這一步剛改', d: (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.marker, stroke: C.blue }) },
      { t: '虛線 · = 還沒有值', d: (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.cell, stroke: C.line, dash: [3, 2] }) },
      { t: '綠 = 回傳的答案', d: (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.okBg, stroke: C.ok }) }
    ];
    const rows = [items.slice(0, 2), items.slice(2)];
    rows.forEach((row, r) => {
      const cy = 248 + r * 28;
      let x = x0;
      row.forEach(it => {
        it.d(x, cy); x += 20;
        x += text(ctx, it.t, x, cy, { size: 13, color: C.dim }) + 22;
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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', 'prices（第 0 到 5 天）▲ 今天 i = 這一步的利潤 minPrice maxProfit 回傳 · 迴圈已結束 紅框賣出日藍目前最低價黃剛改虛線還沒有值綠答案 − 0123456789').then(fit, fit);
})();
