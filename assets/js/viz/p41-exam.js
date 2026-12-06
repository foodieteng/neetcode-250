/* ============================================================
   p41-exam.js — 41 First Missing Positive · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的手持值(carry)寫法產生:
   外圈 for 拿 nums[i] 的複本當手上的 x,while 把 x 放進 index x-1;之後從左往右掃描。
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
  const NUMS = [3, 4, -1, 1];
  const nums = NUMS.slice(), n = nums.length;
  const fmt = v => (v < 0 ? '−' + (-v) : String(v));          // 負號用 U+2212
  const arr = a => '[' + a.map(fmt).join(', ') + ']';
  const inRange = v => v >= 1 && v <= n;
  const steps = [];
  const push = (o) => steps.push(Object.assign({ nums: nums.slice(), i: -1, x: null, wrote: -1, ret: null }, o));
  push({ cue: '準備開始', txt: 'nums = ' + arr(nums) + '，n = ' + n + '。外圈依序拿起每一格的值，當作手上的 x；值 v 的家是 index v − 1。' });
  for (let i = 0; i < n; i++) {
    let x = nums[i];
    const home = v => (inRange(v) ? fmt(v) + ' 的家 index ' + (v - 1) + ' 現在是 ' + fmt(nums[v - 1]) : fmt(v) + ' 沒有家');
    if (!(inRange(x) && x !== nums[x - 1])) {
      push({ i, x, cue: 'i = ' + i + ' · 拿起 ' + fmt(x),
        txt: '手上 x = ' + fmt(x) + '，' + (inRange(x) ? fmt(x) + ' 的家 index ' + (x - 1) + ' 已經是 ' + fmt(x) + '，不用動。' : fmt(x) + ' 沒有家，不用動。')
          + (i === n - 1 ? '外圈結束。' : '') });
      continue;
    }
    push({ i, x, cue: 'i = ' + i + ' · 拿起 ' + fmt(x), txt: '手上 x = ' + fmt(x) + '，' + home(x) + '。' });
    while (inRange(x) && x !== nums[x - 1]) {
      const at = x - 1, put = x;
      const t = nums[at]; nums[at] = x; x = t;
      let txt = fmt(put) + ' 放進 index ' + at + '，手上換成 ' + fmt(x) + '。';
      if (!inRange(x)) txt += fmt(x) + ' 沒有家，停手。';
      else if (x === nums[x - 1]) txt += fmt(x) + ' 的家 index ' + (x - 1) + ' 已經是 ' + fmt(x) + '，停手。';
      else txt += home(x) + '。';
      push({ i, x, wrote: at, cue: 'i = ' + i + ' · ' + fmt(put) + ' 放回家', txt });
    }
  }
  for (let i = 0; i < n; i++) {
    if (nums[i] !== i + 1) {
      push({ i, cue: '掃描 i = ' + i, ret: i + 1,
        txt: 'nums[' + i + '] = ' + fmt(nums[i]) + '，不是 ' + (i + 1) + ' → 回傳 <mark>' + (i + 1) + '</mark>。' });
      break;
    }
    push({ i, cue: '掃描 i = ' + i, txt: 'nums[' + i + '] = ' + fmt(nums[i]) + '，對上了，往下一格。' });
  }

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
  function draw() {
    const S = steps[s];
    ctx.clearRect(0, 0, W, H);

    // 帶 1:nums
    title(ctx, 'nums', 8, 14);
    S.nums.forEach((v, k) => {
      const x = 8 + k * 120, y = 38, cur = k === S.i, wrote = k === S.wrote, home = v === k + 1;
      let fill = C.cell, tc = C.ink;
      if (home) { fill = C.okBg; tc = C.okT; }
      if (wrote) { fill = C.marker; tc = C.markerT; }
      rr(ctx, x, y, 104, 46, 8, { fill, stroke: cur ? C.red : C.line, lw: cur ? 2.6 : 1 });
      text(ctx, fmt(v), x + 52, y + 23, { size: 18, align: 'center', weight: cur || wrote ? 700 : 400, color: tc });
      text(ctx, 'index ' + k, x + 52, y + 62, { size: 12, align: 'center', color: C.dim });
    });

    // 帶 2:這一步的變數
    title(ctx, '這一步', 8, 134);
    const box = (x, w, label, on) => {
      rr(ctx, x, 156, w, 36, 8, { fill: on ? C.blueBg : C.cell, stroke: on ? C.blue : C.line, lw: on ? 2 : 1 });
      text(ctx, label, x + w / 2, 174, { size: 15, align: 'center', color: on ? C.blueT : C.ink, weight: on ? 700 : 400 });
    };
    box(8, 120, 'i = ' + (S.i < 0 ? '·' : S.i), false);
    box(142, 160, '手上 x = ' + (S.x === null ? '·' : fmt(S.x)), false);
    box(316, 176, '回傳 = ' + (S.ret === null ? '·' : S.ret), S.ret !== null);

    // 圖例
    text(ctx, '紅框 = 目前的 i　　黃 = 這一步剛寫入的格子', 8, 220, { size: 13, color: C.dim });
    text(ctx, '綠 = 這格已經是 index + 1　　藍 = 回傳值', 8, 244, { size: 13, color: C.dim });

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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', 'nums 這一步 手上 x 回傳 index 紅框 = 目前的 i 黃 這一步剛寫入的格子 綠 這格已經是 藍 回傳值 0123456789·−').then(fit, fit);
})();
