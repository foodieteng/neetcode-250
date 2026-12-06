/* ============================================================
   p27-exam.js — 27 Remove Element · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的寫法產生:
   for (int num : nums) 逐一讀;num == val 就 continue,否則 nums[i++] = num。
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

  // ---- 模擬(與 code.html 的覆寫法同一套邏輯) ----
  const NUMS = [0, 1, 2, 2, 3, 0, 4, 2], VAL = 2, N = NUMS.length;
  const nums = NUMS.slice();
  const steps = [];
  let i = 0;
  steps.push({ rd: -1, nums: nums.slice(), i, wr: -1, num: null, act: null, k: null, cue: '準備開始',
    txt: 'val = 2。寫指標 <span class="nw">i = 0</span>，還沒讀任何元素。' });
  // 和 range-for 一樣:每一圈讀的是「當下」的 nums[j]
  for (let j = 0; j < N; j++) {
    const num = nums[j];
    const cue = '讀 idx ' + j + ' · num = ' + num;
    if (num === VAL) {
      steps.push({ rd: j, nums: nums.slice(), i, wr: -1, num, act: '跳過', k: null, cue,
        txt: num + ' == val → 跳過，<span class="nw">i 不動，還是 <mark>' + i + '</mark></span>。' });
      continue;
    }
    const at = i;
    nums[i++] = num;
    steps.push({ rd: j, nums: nums.slice(), i, wr: at, num, act: '寫入 nums[' + at + ']', k: null, cue,
      txt: num + ' ≠ val → <span class="nw">nums[' + at + '] = ' + num + '</span>，<span class="nw">i 變成 <mark>' + i + '</mark></span>。' });
  }
  steps.push({ rd: -1, nums: nums.slice(), i, wr: -1, num: null, act: null, k: i, cue: '迴圈結束',
    txt: '回傳 <span class="nw">k = i = <mark>' + i + '</mark></span>，前 ' + i + ' 格就是所有不等於 val 的元素。' });

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 262;
  let s = 0, tm = null;
  function fit() {
    const r = cv.getBoundingClientRect(), k = r.width / W, d = window.devicePixelRatio || 1;
    cv.style.height = (H * k) + 'px'; cv.width = r.width * d; cv.height = H * k * d;
    ctx.setTransform(k * d, 0, 0, k * d, 0, 0);
    if (GP.lockLabel) GP.lockLabel(lab, steps.map(S => '<span class="cue">' + S.cue + '</span><br>' + S.txt));
    draw();
  }
  function box(x, y, w, label, fill, stroke, tc, lw) {
    rr(ctx, x, y, w, 34, 8, { fill, stroke, lw: lw || 1 });
    text(ctx, label, x + w / 2, y + 17, { size: 15, align: 'center', color: tc });
  }
  function draw() {
    const S = steps[s], x0 = 8, cw = 52, g = 8;
    ctx.clearRect(0, 0, W, H);

    // 帶 1:nums 陣列、讀指標(紅框)、寫指標 ▲ i
    title(ctx, 'nums(val = ' + VAL + ')', x0, 12);
    for (let k = 0; k < N; k++) {
      const x = x0 + k * (cw + g), rd = k === S.rd, wr = k === S.wr, kept = k < S.i;
      text(ctx, String(k), x + cw / 2, 42, { size: 12, align: 'center', color: rd ? C.red : C.faint, weight: rd ? 700 : 400 });
      let fill = C.cell, tc = C.ink;
      if (wr) { fill = C.marker; tc = C.markerT; } else if (kept) { fill = C.blueBg; tc = C.blueT; }
      rr(ctx, x, 54, cw, 38, 7, { fill, stroke: rd ? C.red : (kept || wr ? C.blue : C.line), lw: rd ? 2.6 : 1 });
      text(ctx, String(S.nums[k]), x + cw / 2, 73, { size: 17, align: 'center', color: tc, weight: wr ? 700 : 400 });
    }
    const ix = x0 + S.i * (cw + g) + cw / 2;
    text(ctx, '▲ i', ix, 110, { size: 14, align: 'center', color: C.ink, weight: 700 });

    // 帶 2:這一步
    title(ctx, '這一步', x0, 138);
    const y = 158;
    box(x0, y, 100, 'num = ' + (S.num === null ? '·' : S.num), C.cell, C.line, C.ink);
    const wrote = S.wr >= 0;
    box(116, y, 170, S.act || '·', wrote ? C.marker : C.cell, wrote ? C.blue : C.line, wrote ? C.markerT : C.ink);
    box(294, y, 84, 'i = ' + S.i, C.cell, C.line, C.ink);
    const done = S.k !== null;
    box(386, y, 104, '回傳 k = ' + (done ? S.k : '·'), done ? C.okBg : C.cell, done ? C.ok : C.line, done ? C.okT : C.ink, done ? 2 : 1);

    // 帶 3:圖例(canvas 上每一種顏色、記號)
    const items = [
      { t: '紅框 = 讀指標正在讀', d: (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.cell, stroke: C.red, lw: 2.2 }) },
      { t: '藍 = 已保留', d: (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.blueBg, stroke: C.blue }) },
      { t: '黃 = 這一步剛寫入', d: (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.marker, stroke: C.blue }) },
      { t: '▲ i = 寫指標', d: null },
      { t: '綠 = 回傳的 k', d: (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.okBg, stroke: C.ok }) }
    ];
    const rows = [items.slice(0, 3), items.slice(3)];
    rows.forEach((row, r) => {
      const cy = 214 + r * 26;
      let x = x0;
      row.forEach(it => {
        if (it.d) { it.d(x, cy); x += 20; }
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
    tm = setInterval(() => { if (s >= steps.length - 1) { stop(); return; } go(s + 1); }, 1100);
  };
  new ResizeObserver(fit).observe(cv);
  GP.ready(fit);
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', 'nums(val = 2)這一步 num = · 寫入 nums[] 跳過 i = 回傳 k 紅框讀指標正在讀藍已保留黃這一步剛寫入▲ 寫指標綠的 0123456789').then(fit, fit);
})();
