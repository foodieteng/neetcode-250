/* ============================================================
   p42-exam.js — 42 Trapping Rain Water · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 第一種寫法(前綴/後綴最高陣列)產生:
   l[0]、r[n-1] 先填;l 由左往右、r 由右往左各掃一次;再逐格加 min(l, r) - height。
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

  // ---- 模擬(與 code.html 第一種寫法同一套邏輯) ----
  const H0 = [3, 0, 2, 0, 4, 0, 1], N = H0.length;
  const l = new Array(N).fill(null), r = new Array(N).fill(null), wt = new Array(N).fill(null);
  const steps = [];
  let water = 0;
  const snap = (o) => Object.assign({ l: l.slice(), r: r.slice(), wt: wt.slice(), water, cur: -1, fresh: null, total: null }, o);

  l[0] = H0[0]; r[N - 1] = H0[N - 1];
  steps.push(snap({ phase: '先填兩端', fresh: [['l', 0], ['r', N - 1]], cue: '初始化',
    txt: '<span class="nw">l[0] = <mark>' + l[0] + '</mark></span>、<span class="nw">r[' + (N - 1) + '] = <mark>' + r[N - 1] + '</mark></span>，其他格還沒算。' }));
  for (let i = 1; i < N; i++) {
    const a = l[i - 1];
    l[i] = Math.max(a, H0[i]);
    steps.push(snap({ phase: '算 l：由左往右', cur: i, fresh: [['l', i]], cue: '算 l[' + i + ']',
      txt: '<span class="nw">' + a + ' 和 ' + H0[i] + '</span> 取較大的 → <span class="nw">l[' + i + '] = <mark>' + l[i] + '</mark></span>。' }));
  }
  for (let i = N - 2; i >= 0; i--) {
    const a = r[i + 1];
    r[i] = Math.max(a, H0[i]);
    steps.push(snap({ phase: '算 r：由右往左', cur: i, fresh: [['r', i]], cue: '算 r[' + i + ']',
      txt: '<span class="nw">' + a + ' 和 ' + H0[i] + '</span> 取較大的 → <span class="nw">r[' + i + '] = <mark>' + r[i] + '</mark></span>。' }));
  }
  for (let i = 0; i < N; i++) {
    const lv = Math.min(l[i], r[i]);
    wt[i] = lv - H0[i]; water += wt[i];
    steps.push(snap({ phase: '逐格加水', cur: i, fresh: [['w', i]], cue: '算 idx ' + i + ' 的水',
      txt: '<span class="nw">min(' + l[i] + ', ' + r[i] + ') − ' + H0[i] + ' = <mark>' + wt[i] + '</mark></span>，<span class="nw">water 變成 ' + water + '</span>。' }));
  }
  steps.push(snap({ phase: '迴圈結束', total: water, cue: '回傳',
    txt: '每格的水加起來，回傳 <span class="nw">water = <mark>' + water + '</mark></span>。' }));

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 454;
  let s = 0, tm = null;
  function fit() {
    const rc = cv.getBoundingClientRect(), k = rc.width / W, d = window.devicePixelRatio || 1;
    cv.style.height = (H * k) + 'px'; cv.width = rc.width * d; cv.height = H * k * d;
    ctx.setTransform(k * d, 0, 0, k * d, 0, 0);
    if (GP.lockLabel) GP.lockLabel(lab, steps.map(S => '<span class="cue">' + S.cue + '</span><br>' + S.txt));
    draw();
  }
  function box(x, y, w, label, fill, stroke, tc, lw) {
    rr(ctx, x, y, w, 34, 8, { fill, stroke, lw: lw || 1 });
    text(ctx, label, x + w / 2, y + 17, { size: 15, align: 'center', color: tc });
  }
  function draw() {
    const S = steps[s], x0 = 8, cx0 = 80, cw = 52, g = 8;
    ctx.clearRect(0, 0, W, H);
    const isFresh = (row, k) => S.fresh && S.fresh.some(f => f[0] === row && f[1] === k);

    // 帶 1:表格(idx / height / l / r / 加的水)
    title(ctx, '輸入和兩個陣列', x0, 12);
    const rows = [
      { key: 'h', tag: 'height', y: 62 },
      { key: 'l', tag: 'l[ ]', y: 132 },
      { key: 'r', tag: 'r[ ]', y: 202 },
      { key: 'w', tag: '加的水', y: 272 }
    ];
    for (let k = 0; k < N; k++) {
      const x = cx0 + k * (cw + g), on = k === S.cur;
      text(ctx, String(k), x + cw / 2, 44, { size: 12, align: 'center', color: on ? C.red : C.faint, weight: on ? 700 : 400 });
    }
    rows.forEach(R => {
      text(ctx, R.tag, cx0 - 10, R.y + 18, { size: 14, color: C.dim, align: 'right' });
      for (let k = 0; k < N; k++) {
        const x = cx0 + k * (cw + g);
        if (R.key === 'h') {
          const on = k === S.cur;
          rr(ctx, x, R.y, cw, 36, 7, { fill: C.cell, stroke: on ? C.red : C.line, lw: on ? 2.6 : 1 });
          text(ctx, String(H0[k]), x + cw / 2, R.y + 18, { size: 17, align: 'center', color: C.ink, weight: on ? 700 : 400 });
          continue;
        }
        const arr = R.key === 'l' ? S.l : R.key === 'r' ? S.r : S.wt;
        const v = arr[k];
        if (v === null) {
          rr(ctx, x, R.y, cw, 36, 7, { stroke: C.line, dash: [4, 4] });
          text(ctx, '·', x + cw / 2, R.y + 18, { size: 17, align: 'center', color: C.faint });
        } else if (isFresh(R.key, k)) {
          rr(ctx, x, R.y, cw, 36, 7, { fill: C.marker, stroke: C.blue });
          text(ctx, String(v), x + cw / 2, R.y + 18, { size: 17, align: 'center', color: C.markerT, weight: 700 });
        } else {
          rr(ctx, x, R.y, cw, 36, 7, { fill: C.blueBg, stroke: C.blue });
          text(ctx, String(v), x + cw / 2, R.y + 18, { size: 17, align: 'center', color: C.blueT });
        }
      }
    });

    // 帶 2:這一步
    title(ctx, '這一步', x0, 340);
    const y = 362;
    box(x0, y, 180, S.phase, C.cell, C.line, C.ink);
    const done = S.total !== null;
    box(200, y, 136, 'water = ' + S.water, C.cell, C.line, C.ink);
    box(352, y, 140, '回傳 ' + (done ? S.total : '·'), done ? C.okBg : C.cell, done ? C.ok : C.line, done ? C.okT : C.ink, done ? 2 : 1);

    // 帶 3:圖例(canvas 上每一種顏色、記號)
    const items = [
      { t: '紅框 = 目前的 i', d: (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.cell, stroke: C.red, lw: 2.2 }) },
      { t: '藍 = 已算好', d: (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.blueBg, stroke: C.blue }) },
      { t: '黃 = 這一步剛算', d: (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.marker, stroke: C.blue }) },
      { t: '虛線 · = 還沒算', d: (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { stroke: C.line, dash: [3, 3] }) },
      { t: '綠 = 回傳的答案', d: (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.okBg, stroke: C.ok }) }
    ];
    [items.slice(0, 3), items.slice(3)].forEach((row, ri) => {
      const cy = 418 + ri * 24;
      let x = x0;
      row.forEach(it => {
        it.d(x, cy); x += 20;
        x += text(ctx, it.t, x, cy, { size: 13, color: C.dim }) + 22;
      });
    });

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
    tm = setInterval(() => { if (s >= steps.length - 1) { stop(); return; } go(s + 1); }, 1000);
  };
  new ResizeObserver(fit).observe(cv);
  GP.ready(fit);
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', '輸入和兩個陣列 height l[ ] r[ ] 加的水這一步先填兩端算由左往右右往左逐格迴圈結束 water 回傳 · 紅框目前的 i 藍已算好黃剛還沒綠答案虛線 0123456789').then(fit, fit);
})();