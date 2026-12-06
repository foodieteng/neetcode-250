/* ============================================================
   p1035-exam.js — 1035 Uncrossed Lines · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的 1-D 滾動陣列寫法產生:
   外圈 x 走比較長的陣列,內圈 j 從 1 到 n;up 先存舊的 dp[j],prev 記左上角。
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

  // ---- 模擬(與 code.html 第 2 節的寫法同一套邏輯) ----
  const NUMS1 = [1, 4, 2], NUMS2 = [1, 2, 4];
  const longer = NUMS1.length >= NUMS2.length ? NUMS1 : NUMS2;
  const shorter = NUMS1.length >= NUMS2.length ? NUMS2 : NUMS1;
  const n = shorter.length;
  const dp = new Array(n + 1).fill(0);
  const steps = [];
  steps.push({ i: -1, j: -1, dp: dp.slice(), prev: null, up: null, eq: null, cue: '準備開始',
    txt: 'dp 只留一列,一開始全部是 0,對應 2-D 表的第 0 列。' });
  longer.forEach((x, xi) => {
    let prev = 0;
    for (let j = 1; j <= n; j++) {
      const up = dp[j], left = dp[j - 1], eq = x === shorter[j - 1], before = prev;
      dp[j] = eq ? prev + 1 : Math.max(dp[j], dp[j - 1]);
      prev = up;
      const cue = 'i = ' + (xi + 1) + ' · j = ' + j;
      const txt = eq
        ? x + ' 和 ' + shorter[j - 1] + ' 相等 → <span class="nw">dp[' + j + '] = prev + 1 = <mark>' + dp[j] + '</mark></span>。'
        : x + ' 和 ' + shorter[j - 1] + ' 不相等 → <span class="nw">dp[' + j + '] = max(' + up + ', ' + left + ') = <mark>' + dp[j] + '</mark></span>。';
      steps.push({ i: xi, j, dp: dp.slice(), prev: before, up, left, eq, cue, txt: txt + ' 這一步用到的 <span class="nw">prev = ' + before + '</span>。' });
    }
  });
  const last = steps[steps.length - 1];
  last.txt += ' 全部跑完,<span class="nw">dp[' + n + '] = <mark>' + last.dp[n] + '</mark></span>。';

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 268;
  let s = 0, tm = null;
  function fit() {
    const r = cv.getBoundingClientRect(), k = r.width / W, d = window.devicePixelRatio || 1;
    cv.style.height = (H * k) + 'px'; cv.width = r.width * d; cv.height = H * k * d;
    ctx.setTransform(k * d, 0, 0, k * d, 0, 0);
    if (GP.lockLabel) GP.lockLabel(lab, steps.map(S => '<span class="cue">' + S.cue + '</span><br>' + S.txt));
    draw();
  }
  function row(label, arr, x0, y, cur, color) {
    title(ctx, label, x0, y);
    arr.forEach((v, k) => {
      const x = x0 + k * 52, on = k === cur;
      rr(ctx, x, y + 22, 44, 36, 6, { fill: on ? (color === 'red' ? C.redBg : C.blueBg) : C.cell,
        stroke: on ? (color === 'red' ? C.red : C.blue) : C.line, lw: on ? 2.4 : 1 });
      text(ctx, String(v), x + 22, y + 40, { size: 16, align: 'center', weight: on ? 700 : 400,
        color: on ? (color === 'red' ? '#992424' : C.blueT) : C.ink });
    });
  }
  function draw() {
    const S = steps[s];
    ctx.clearRect(0, 0, W, H);

    // 帶 1:外圈與內圈
    row('外圈 x(nums1)', longer, 8, 10, S.i, 'red');
    row('內圈 j(nums2)', shorter, 262, 10, S.j - 1, 'blue');

    // 帶 2:一維 dp
    title(ctx, 'dp(只留一列)', 8, 92);
    S.dp.forEach((v, k) => {
      const x = 8 + k * 62, y = 114, cur = k === S.j, left = S.j > 0 && k === S.j - 1;
      let fill = C.cell, stroke = C.line, tc = C.ink, lw = 1;
      if (cur) { fill = C.marker; stroke = C.red; tc = '#412402'; lw = 2.6; }
      rr(ctx, x, y, 52, 40, 7, { fill, stroke, lw });
      text(ctx, String(v), x + 26, y + 20, { size: 17, align: 'center', weight: cur ? 700 : 400, color: tc });
      text(ctx, 'dp[' + k + ']', x + 26, y + 54, { size: 12, align: 'center', color: C.dim });
    });

    // 帶 3:prev 與 up
    title(ctx, '這一步用到的變數', 8, 196);
    const box = (x, name, v, on) => {
      rr(ctx, x, 218, 112, 34, 8, { fill: on ? C.okBg : C.cell, stroke: on ? C.ok : C.line, lw: on ? 2 : 1 });
      text(ctx, name + ' = ' + (v === null || v === undefined ? '·' : v), x + 56, 235, { size: 15, align: 'center', color: on ? C.okT : C.ink });
    };
    // 綠框 = 這一步的答案從哪個變數來:相等用 prev;不相等用 up 和 dp[j-1] 比較大的那個(一樣大取 up,和 std::max 相同)
    const upWins = S.eq === false && S.up >= S.left, leftWins = S.eq === false && S.left > S.up;
    box(8, 'prev', S.prev, S.eq === true);
    box(130, 'up', S.up, upWins);
    box(252, 'dp[j-1]', S.left, leftWins);
    text(ctx, '綠 = 答案從這裡來', 376, 235, { size: 12, color: C.dim });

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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', '外圈 x(nums1)內圈 j(nums2)dp(只留一列)這一步用到的變數 prev up dp[j-1] 綠 = 答案從這裡來 0123456789[]·').then(fit, fit);
})();
