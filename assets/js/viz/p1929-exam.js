/* ============================================================
   p1929-exam.js — 1929 Concatenation of Array · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的寫法產生:
   先存 n = nums.size(),再 for (i = 0; i < n; i++) nums.push_back(nums[i])。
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

  // ---- 模擬(與 code.html 第 1 節的寫法同一套邏輯) ----
  const nums = [1, 3, 2, 1];
  const n = nums.length;                       // 先凍住原長度
  const show = a => '[' + a.join(',') + ']';
  const steps = [];
  steps.push({ arr: nums.slice(), i: null, read: -1, write: -1, done: false, cue: '準備開始',
    txt: '先把長度存進 <span class="nw">n = ' + n + '</span>，之後不再改。nums 後面 ' + n + ' 格還沒有。' });
  let i;
  for (i = 0; i < n; i++) {
    const v = nums[i];
    nums.push(nums[i]);                        // push_back(nums[i])
    steps.push({ arr: nums.slice(), i, read: i, write: nums.length - 1, done: false,
      cue: '第 ' + (i + 1) + ' 圈',
      txt: '讀 <span class="nw">nums[' + i + '] = ' + v + '</span>，push_back 把它放到 <span class="nw">nums[' + (nums.length - 1) + ']</span>。' +
        'push 完 <span class="nw">size() = <mark>' + nums.length + '</mark></span>。' });
  }
  steps.push({ arr: nums.slice(), i, read: -1, write: -1, done: true,
    cue: '迴圈結束',
    txt: '<span class="nw">i = ' + i + '</span> 時條件不成立，離開迴圈，回傳 <mark>' + show(nums) + '</mark>，長度 <span class="nw">2n = ' + nums.length + '</span>。' });

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 256, X0 = 10, STEP = 60, CW = 52;
  let s = 0, tm = null;
  function fit() {
    const r = cv.getBoundingClientRect(), k = r.width / W, d = window.devicePixelRatio || 1;
    cv.style.height = (H * k) + 'px'; cv.width = r.width * d; cv.height = H * k * d;
    ctx.setTransform(k * d, 0, 0, k * d, 0, 0);
    if (GP.lockLabel) GP.lockLabel(lab, steps.map(S => '<span class="cue">' + S.cue + '</span><br>' + S.txt));
    draw();
  }
  function box(x, w, label, o) {
    rr(ctx, x, 162, w, 34, 8, { fill: o.fill || C.cell, stroke: o.stroke || C.line, lw: o.lw || 1 });
    text(ctx, label, x + w / 2, 179, { size: 15, align: 'center', color: o.color || C.ink, weight: o.weight });
  }
  function swatch(x, y, label, o) {
    rr(ctx, x, y - 7, 14, 14, 3, o);
    text(ctx, label, x + 20, y, { size: 12, color: C.dim });
  }
  function draw() {
    const S = steps[s];
    ctx.clearRect(0, 0, W, H);

    // 帶 1:nums 的 2n 個位置
    title(ctx, 'nums（會一直變長）', 8, 12);
    for (let k = 0; k < 2 * n; k++) {
      const x = X0 + k * STEP, y = 34, has = k < S.arr.length;
      let o = { fill: C.cell, stroke: C.line, lw: 1 }, tc = C.ink, w = 400;
      if (!has) o = { stroke: C.line, lw: 1, dash: [4, 4] };
      else if (S.done) { o = { fill: C.okBg, stroke: C.ok, lw: 2 }; tc = C.okT; }
      else if (k === S.read) { o = { fill: C.redBg, stroke: C.red, lw: 2.4 }; tc = '#992424'; w = 700; }
      else if (k === S.write) { o = { fill: C.marker, stroke: C.line2, lw: 2 }; tc = C.markerT; w = 700; }
      rr(ctx, x, y, CW, 40, 7, o);
      text(ctx, has ? String(S.arr[k]) : '·', x + CW / 2, y + 20, { size: 17, align: 'center', weight: w, color: has ? tc : C.faint });
      text(ctx, '[' + k + ']', x + CW / 2, y + 54, { size: 12, align: 'center', color: C.dim });
    }
    // 前半 / 後半的分界(細實線,和「虛線 = 還沒有的位置」區分)
    const mid = X0 + n * STEP - (STEP - CW) / 2;
    ctx.strokeStyle = C.line; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(mid, 30); ctx.lineTo(mid, 116); ctx.stroke();
    const half = (n * STEP - (STEP - CW)) / 2;
    text(ctx, '前半：原本的 n 格（只讀）', X0 + half, 108, { size: 12, align: 'center', color: C.dim });
    text(ctx, '後半：push_back 接上去', X0 + n * STEP + half, 108, { size: 12, align: 'center', color: C.dim });

    // 帶 2:變數
    title(ctx, '變數', 8, 140);
    box(8, 140, 'n = ' + n, { fill: C.blueBg, stroke: C.blue, lw: 2, color: C.blueT, weight: 700 });
    box(164, 140, 'i = ' + (S.i === null ? '·' : S.i), {});
    box(320, 140, 'size() = ' + S.arr.length, {});

    // 圖例:畫面上每一種顏色
    swatch(8, 220, '紅 = 這一步讀的 nums[i]', { fill: C.redBg, stroke: C.red, lw: 1.6 });
    swatch(175, 220, '黃 = 這一步寫入的格子', { fill: C.marker, stroke: C.line2, lw: 1.4 });
    swatch(342, 220, '藍 = 凍住的上界 n', { fill: C.blueBg, stroke: C.blue, lw: 1.4 });
    swatch(8, 242, '綠 = 回傳的結果', { fill: C.okBg, stroke: C.ok, lw: 1.4 });
    swatch(175, 242, '虛線 · = 還沒有的位置', { stroke: C.line, lw: 1, dash: [3, 3] });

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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', 'nums（會一直變長）前半：原本的格（只讀）後半接上去迴圈結束第圈時條件不成立離開變數紅綠藍黃虛線這一步讀寫入格子凍住上界回傳結果還沒有位置 0123456789[]·=').then(fit, fit);
})();
