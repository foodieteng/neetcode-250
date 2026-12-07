/* ============================================================
   p11-exam.js — 11 Container With Most Water · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的寫法產生:
   l = 0、r = n - 1;while (l < r) 先算 min(height[l], height[r]) × (r - l)、
   更新 maxArea,再 if (height[l] < height[r]) l++ else r--。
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
  const HT = [1, 8, 6, 2, 5, 4, 8, 3, 7], N = HT.length;
  const steps = [];
  let maxArea = 0, l = 0, r = N - 1, it = 0, bestL = -1, bestR = -1;
  steps.push({ l, r, area: null, f: null, max: maxArea, upd: false, mv: null, done: false, cue: '準備開始',
    txt: '<span style="white-space:nowrap;">l = 0</span>、<span style="white-space:nowrap;">r = 8</span>，從最寬的一對開始，<span style="white-space:nowrap;">maxArea = 0</span>。' });
  while (l < r) {
    it++;
    const a = HT[l], b = HT[r], w = r - l, cur = Math.min(a, b) * w;
    const upd = cur > maxArea;
    if (upd) { bestL = l; bestR = r; }
    maxArea = Math.max(maxArea, cur);
    const mvL = HT[l] < HT[r];
    const rel = a < b ? '<' : (a > b ? '>' : '=');
    const f = 'min(' + a + ', ' + b + ') × ' + w + ' = ' + cur;
    steps.push({ l, r, area: cur, f, max: maxArea, upd, mv: mvL ? 'l' : 'r', done: false,
      cue: '第 ' + it + ' 圈 · l = ' + l + '，r = ' + r,
      txt: '<span style="white-space:nowrap;">' + f + '</span>，' +
        (upd ? '<span style="white-space:nowrap;">maxArea 變成 <mark>' + maxArea + '</mark></span>。' : '<span style="white-space:nowrap;">maxArea 還是 ' + maxArea + '</span>。') +
        '<span style="white-space:nowrap;">' + a + ' ' + rel + ' ' + b + ' → 移 ' + (mvL ? 'l' : 'r') + '</span>。' });
    if (mvL) l++; else r--;
  }
  steps.push({ l, r, area: null, f: null, max: maxArea, upd: false, mv: null, done: true,
    cue: '迴圈結束 · l = r = ' + l,
    txt: '回傳 <span style="white-space:nowrap;">maxArea = <mark>' + maxArea + '</mark></span>，來自 <span style="white-space:nowrap;">l = ' + bestL + '</span>、<span style="white-space:nowrap;">r = ' + bestR + '</span> 這一對。' });

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 384;
  const X0 = 8, BW = 44, BG = 11, BASE = 156, UNIT = 12;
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
  const bx = i => X0 + i * (BW + BG);
  function draw() {
    const S = steps[s];
    ctx.clearRect(0, 0, W, H);

    // 帶 1:牆(長條)、水、索引、指標
    title(ctx, 'height(水 = 兩根牆中較矮的高度 × 寬)', X0, 12);
    if (!S.done) {   // 水:只填色、不描邊,牆上的數字不會壓到線
      const wh = Math.min(HT[S.l], HT[S.r]) * UNIT;
      rr(ctx, bx(S.l) + BW, BASE - wh, bx(S.r) - bx(S.l) - BW, wh, 2, { fill: C.blueBg });
    }
    for (let i = 0; i < N; i++) {
      const x = bx(i), h = HT[i] * UNIT, top = BASE - h;
      const cur = !S.done && (i === S.l || i === S.r);
      const ans = S.done && (i === bestL || i === bestR);
      const out = !ans && (S.done || i < S.l || i > S.r);
      let fill = '#ffffff', stroke = C.line, lw = 1, tc = C.ink;
      if (cur) { stroke = C.red; lw = 2.6; }
      else if (ans) { fill = C.okBg; stroke = C.ok; lw = 2; tc = C.okT; }
      else if (out) { fill = null; stroke = C.faint; tc = C.faint; }
      rr(ctx, x, top, BW, h, 4, { fill, stroke, lw, dash: out ? [4, 3] : null });
      text(ctx, String(HT[i]), x + BW / 2, top - 12, { size: 15, align: 'center', color: tc, weight: cur || ans ? 700 : 400 });
      text(ctx, String(i), x + BW / 2, BASE + 18, { size: 12, align: 'center', color: cur ? C.red : C.faint, weight: cur ? 700 : 400 });
    }
    ctx.strokeStyle = C.line2; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X0, BASE + 0.5); ctx.lineTo(W - X0, BASE + 0.5); ctx.stroke();
    if (S.l === S.r) {
      text(ctx, '▲ l = r', bx(S.l) + BW / 2, BASE + 44, { size: 14, align: 'center', weight: 700 });
    } else {
      text(ctx, '▲ l', bx(S.l) + BW / 2, BASE + 44, { size: 14, align: 'center', weight: 700 });
      text(ctx, '▲ r', bx(S.r) + BW / 2, BASE + 44, { size: 14, align: 'center', weight: 700 });
    }

    // 帶 2:這一步
    title(ctx, '這一步', X0, 230);
    const y = 254;
    const has = S.area !== null;
    box(X0, y, 168, has ? S.f : (S.done ? 'l = r，停止' : '面積 ·'), has || S.done ? {} : { dash: [5, 4] });
    box(186, y, 124, 'maxArea = ' + S.max, S.upd ? { fill: C.marker, stroke: C.blue, tc: C.markerT, weight: 700 } : {});
    box(320, y, 72, S.mv ? '移 ' + S.mv : (S.done ? '不移' : '·'), S.mv || S.done ? {} : { dash: [5, 4] });
    box(402, y, 90, '回傳 ' + (S.done ? S.max : '·'),
      S.done ? { fill: C.okBg, stroke: C.ok, tc: C.okT, lw: 2, weight: 700 } : { dash: [5, 4] });

    // 帶 3:圖例(canvas 上每一種顏色、記號)
    const sw = (fill, stroke, lw, dash) => (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill, stroke, lw: lw || 1, dash });
    const items = [
      [{ t: '紅框 = 正在比較的 l、r', d: sw(C.cell, C.red, 2.2) },
       { t: '藍 = 這一對裝的水', d: sw(C.blueBg, null) },
       { t: '▲ = 指標', d: null }],
      [{ t: '黃 = 剛更新的 maxArea', d: sw(C.marker, C.blue) },
       { t: '灰虛線 = 已排除', d: sw(null, C.faint, 1, [3, 2]) },
       { t: '虛線 · = 還沒算', d: sw(C.cell, C.line, 1, [3, 2]) }],
      [{ t: '綠 = 答案(最大面積的那一對)', d: sw(C.okBg, C.ok) }]
    ];
    items.forEach((row, ri) => {
      const cy = 318 + ri * 26;
      let x = X0;
      row.forEach(it => {
        if (it.d) { it.d(x, cy); x += 20; }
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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', 'height(水 = 兩根牆中較矮的高度 × 寬)這一步面積 · maxArea = 移 l r 回傳 ，停止不移 紅框正在比較的、藍這一對裝的水▲指標黃剛更新灰虛線已排除還沒算綠答案最大面積那 min(), 0123456789').then(fit, fit);
})();
