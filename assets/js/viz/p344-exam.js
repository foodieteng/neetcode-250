/* ============================================================
   p344-exam.js — 344 Reverse String · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的寫法產生:
   l = 0、r = n - 1;迴圈裡 swap(s[l], s[r]),再 l++、r--。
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
  const S0 = ['s', 't', 'r', 'e', 'a', 'm'], N = S0.length;
  const s = S0.slice();
  const steps = [];
  const done = new Set();   // 已經交換過、放到最終位置的索引
  let l = 0, r = s.length - 1;
  steps.push({ s: s.slice(), l, r, done: [], hot: [], lrHot: false, act: null, res: null, fin: false, cue: '準備開始',
    txt: '<span class="nw">l = 0</span> 指最左邊，<span class="nw">r = 5</span> 指最右邊。' });
  while (l < r) {
    const a = s[l], b = s[r];
    [s[l], s[r]] = [s[r], s[l]];
    steps.push({ s: s.slice(), l, r, done: [...done], hot: [l, r], lrHot: false, act: 'swap(s[' + l + '], s[' + r + '])', res: null, fin: false,
      cue: '交換 s[' + l + '] 和 s[' + r + ']',
      txt: '<span class="nw">「' + a + '」和「' + b + '」</span>互換位置，<span class="nw">s 變成 <mark>' + s.join('') + '</mark></span>。' });
    done.add(l); done.add(r);
    l++; r--;
    const crossed = !(l < r);
    steps.push({ s: s.slice(), l, r, done: [...done], hot: [], lrHot: true, act: 'l++、r--', res: null, fin: false,
      cue: crossed ? '指標交錯 · 迴圈結束' : '兩個指標往中間走一格',
      txt: crossed
        ? '<span class="nw">l = <mark>' + l + '</mark></span>、<span class="nw">r = <mark>' + r + '</mark></span>，l 已經在 r 的右邊，迴圈結束。'
        : '<span class="nw">l = <mark>' + l + '</mark></span>、<span class="nw">r = <mark>' + r + '</mark></span>，下一圈處理這兩格。' });
  }
  steps.push({ s: s.slice(), l, r, done: [...done], hot: [], lrHot: false, act: null, res: s.join(''), fin: true, cue: '函式結束',
    txt: '<span class="nw">s = <mark>' + s.join('') + '</mark></span>，整個陣列反轉完成。' });

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 272;
  let k = 0, tm = null;
  function fit() {
    const rc = cv.getBoundingClientRect(), z = rc.width / W, d = window.devicePixelRatio || 1;
    cv.style.height = (H * z) + 'px'; cv.width = rc.width * d; cv.height = H * z * d;
    ctx.setTransform(z * d, 0, 0, z * d, 0, 0);
    if (GP.lockLabel) GP.lockLabel(lab, steps.map(S => '<span class="cue">' + S.cue + '</span><br>' + S.txt));
    draw();
  }
  function box(x, y, w, label, o) {
    o = o || {};
    const empty = o.empty;
    rr(ctx, x, y, w, 34, 8, { fill: o.fill || C.cell, stroke: o.stroke || C.line, lw: o.lw || 1, dash: empty ? [5, 4] : null });
    text(ctx, label, x + w / 2, y + 17, { size: 15, align: 'center', color: o.tc || (empty ? C.faint : C.ink) });
  }
  function draw() {
    const S = steps[k], x0 = 15, cw = 70, g = 10;
    ctx.clearRect(0, 0, W, H);

    // 帶 1:s 陣列、l / r 指標
    title(ctx, 's（n = ' + N + '）', x0, 12);
    for (let i = 0; i < N; i++) {
      const x = x0 + i * (cw + g), cur = !S.fin && (i === S.l || i === S.r);
      const hot = S.hot.includes(i), dn = S.done.includes(i);
      text(ctx, String(i), x + cw / 2, 42, { size: 12, align: 'center', color: cur ? C.red : C.faint, weight: cur ? 700 : 400 });
      let fill = C.cell, tc = C.ink, st = C.line;
      if (S.fin) { fill = C.okBg; tc = C.okT; st = C.ok; }
      else if (hot) { fill = C.marker; tc = C.markerT; st = C.blue; }
      else if (dn) { fill = C.blueBg; tc = C.blueT; st = C.blue; }
      if (cur) st = C.red;
      rr(ctx, x, 56, cw, 38, 7, { fill, stroke: st, lw: cur ? 2.6 : (S.fin ? 2 : 1) });
      text(ctx, S.s[i], x + cw / 2, 75, { size: 18, align: 'center', color: tc, weight: hot ? 700 : 400 });
    }
    if (!S.fin) {
      text(ctx, '▲ l', x0 + S.l * (cw + g) + cw / 2, 112, { size: 14, align: 'center', color: C.ink, weight: 700 });
      text(ctx, '▲ r', x0 + S.r * (cw + g) + cw / 2, 112, { size: 14, align: 'center', color: C.ink, weight: 700 });
    }

    // 帶 2:這一步
    title(ctx, '這一步', x0, 142);
    const y = 162, lr = S.lrHot ? { fill: C.marker, stroke: C.blue, tc: C.markerT } : {};
    box(x0, y, 70, 'l = ' + S.l, lr);
    box(95, y, 70, 'r = ' + S.r, lr);
    const swapped = S.hot.length > 0;
    box(175, y, 160, S.act || '·', S.act ? (swapped ? { fill: C.marker, stroke: C.blue, tc: C.markerT } : {}) : { empty: true });
    box(345, y, 140, '結果 = ' + (S.res || '·'), S.res ? { fill: C.okBg, stroke: C.ok, tc: C.okT, lw: 2 } : { empty: true });

    // 帶 3:圖例(canvas 上每一種顏色、記號)
    const items = [
      { t: '紅框 = l、r 指的格子', d: (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.cell, stroke: C.red, lw: 2.2 }) },
      { t: '藍 = 已交換', d: (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.blueBg, stroke: C.blue }) },
      { t: '黃 = 這一步剛改', d: (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.marker, stroke: C.blue }) },
      { t: '虛線 · = 還沒有值', d: (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.cell, stroke: C.line, dash: [3, 2] }) },
      { t: '綠 = 最後的答案', d: (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.okBg, stroke: C.ok }) }
    ];
    const rows = [items.slice(0, 3), items.slice(3)];
    rows.forEach((row, ri) => {
      const cy = 222 + ri * 28;
      let x = x0;
      row.forEach(it => {
        it.d(x, cy); x += 20;
        x += text(ctx, it.t, x, cy, { size: 13, color: C.dim }) + 22;
      });
    });

    lab.innerHTML = '<span class="cue">' + S.cue + '</span><br>' + S.txt;
    stp.textContent = String(k).padStart(2, '0') + ' / ' + String(steps.length - 1).padStart(2, '0');
    bPrev.style.opacity = k === 0 ? 0.45 : 1; bNext.style.opacity = k === steps.length - 1 ? 0.45 : 1;
  }
  const go = n => { k = Math.max(0, Math.min(steps.length - 1, n)); draw(); };
  const stop = () => { if (tm) { clearInterval(tm); tm = null; bPlay.textContent = '播放'; } };
  bReset.onclick = () => { stop(); go(0); };
  bPrev.onclick = () => { stop(); go(k - 1); };
  bNext.onclick = () => { stop(); go(k + 1); };
  bPlay.onclick = () => {
    if (tm) { stop(); return; }
    if (k >= steps.length - 1) go(0);
    bPlay.textContent = '暫停';
    tm = setInterval(() => { if (k >= steps.length - 1) { stop(); return; } go(k + 1); }, 1100);
  };
  new ResizeObserver(fit).observe(cv);
  GP.ready(fit);
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', 's（n = 6）這一步 l r swap(s[], s[]) ++、-- 結果 = · maerts stream 紅框指的格子藍已交換黃這一步剛改虛線還沒有值綠最後的答案▲ 0123456789').then(fit, fit);
})();
