/* ============================================================
   p1147-exam.js — 1147 Longest Chunked Palindrome Decomposition · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的寫法產生:每個 i 一步(加入字元 + 比較)。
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
  const T = 'onvolvoon', n = T.length, steps = [], ids = Array(n).fill(0);
  const nw = t => '<span class="nw">' + t + '</span>';
  let left = '', right = '', ans = 0, start = 0;
  steps.push({ i: -1, start: 0, ans, ids: ids.slice(), cue: '準備開始', txt: 'left 和 right 都是空的，' + nw('ans = 0') + '。' });
  for (let i = 0; i < n; i++) {
    left += T[i]; right = T[n - 1 - i] + right;
    const eq = left === right;
    if (eq) { ans++; for (let k = start; k <= i; k++) ids[k] = ans; }
    steps.push({ i, start, eq, ans, ids: ids.slice(), cue: nw('i = ' + i),
      txt: nw('left = ' + left) + '，' + nw('right = ' + right) + '。' + (eq ? '相同，' + nw('<mark>ans&nbsp;=&nbsp;' + ans + '</mark>') + '，清空。' : '不同，繼續讀。') });
    if (eq) { left = ''; right = ''; start = i + 1; }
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
    const S = steps[s], on = S.i >= 0;
    ctx.clearRect(0, 0, W, H);
    title(ctx, 'left 從前面讀，right 從後面讀', 8, 16);
    rr(ctx, 392, 3, 100, 32, 8, { fill: S.eq ? C.marker : C.cell, stroke: C.ink, lw: 1.2 });
    text(ctx, 'ans = ' + S.ans, 442, 20, { size: 16, align: 'center' });
    const gx = 76, cw = 47;
    for (let c = 0; c < n; c++) text(ctx, String(c), gx + c * cw + 20, 54, { size: 13, align: 'center', color: on && (c === S.i || c === n - 1 - S.i) ? C.red : C.dim });
    ['text', 'left', 'right', '第幾塊'].forEach((t, r) => {
      const y = 70 + r * 40;
      text(ctx, t, 62, y + 17, { size: 14, align: 'right', color: C.dim });
      for (let c = 0; c < n; c++) {
        const x = gx + c * cw, cur = r === 0 && on && (c === S.i || c === n - 1 - S.i);
        const inL = on && c >= S.start && c <= S.i, inR = on && c >= n - 1 - S.i && c <= n - 1 - S.start;
        const v = r === 0 ? T[c] : r === 1 ? (inL ? T[c] : null) : r === 2 ? (inR ? T[c] : null) : (S.ids[c] || null);
        const now = r === 3 && S.eq && S.ids[c] === S.ans;
        rr(ctx, x, y, 40, 32, 6, { fill: v === null ? null : cur ? C.redBg : r === 1 || r === 2 ? C.blueBg : now ? C.marker : C.cell,
          stroke: cur ? C.red : v !== null && (r === 1 || r === 2) ? C.blue : C.line, lw: cur ? 2.4 : 1, dash: v === null ? [4, 3] : [] });
        text(ctx, v === null ? '·' : String(v), x + 20, y + 17, { size: 16, align: 'center', color: v === null ? C.faint : r === 1 || r === 2 ? C.blueT : now ? C.markerT : C.ink });
      }
    });
    text(ctx, '紅 = 這一步讀的字元；藍 = left、right；黃 = 剛數的那一塊；虛線 = 空的', 8, 246, { size: 13, color: C.dim });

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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', '從前面讀後第幾塊紅這一步的字元藍黃剛數那虛線空 left right text ans = 0123456789·').then(fit, fit);
})();
