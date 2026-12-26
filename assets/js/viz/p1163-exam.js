/* ============================================================
   p1163-exam.js — 1163 Last Substring in Lexicographical Order · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的寫法產生:每次比較一步。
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
  const T = 'zzazzzb', n = T.length, steps = [], out = Array(n).fill(0);
  const nw = t => '<span class="nw">' + t + '</span>';
  let i = 0, j = 1, k = 0;
  steps.push({ i, j, k, init: true, out: out.slice(), cue: '準備開始', txt: nw('i&nbsp;=&nbsp;0') + '、' + nw('j&nbsp;=&nbsp;1') + '、' + nw('k&nbsp;=&nbsp;0') + '。' });
  while (j + k < n) {
    const a = T[i + k], b = T[j + k], S = { i, j, k, cue: nw('i&nbsp;=&nbsp;' + i) + '、' + nw('j&nbsp;=&nbsp;' + j) + '、' + nw('k&nbsp;=&nbsp;' + k) };
    for (let x = 0; x < n; x++) if (out[x] === 2) out[x] = 1;
    if (a === b) { S.txt = nw('<mark>' + a + '&nbsp;=&nbsp;' + b + '</mark>') + '，相同，k 加 1。'; k++; }
    else {
      const from = a > b ? j : i; for (let x = from; x <= from + k; x++) if (!out[x]) out[x] = 2;
      S.txt = nw('<mark>' + a + '&nbsp;' + (a > b ? '&gt;' : '&lt;') + '&nbsp;' + b + '</mark>') + '，' + (a > b ? '冠軍贏。' : '挑戰者贏。');
      if (a > b) j += k + 1; else { i = Math.max(i + k + 1, j); j = i + 1; }
      k = 0;
    }
    S.out = out.slice(); steps.push(S);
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
    title(ctx, '紅色 × 是這一步新淘汰的起點', 8, 16);
    const gx = 76, cw = 60;
    for (let c = 0; c < n; c++) text(ctx, String(c), gx + c * cw + 26, 54, { size: 13, align: 'center', color: !S.init && (c === S.i + S.k || c === S.j + S.k) ? C.red : C.dim });
    ['s', '冠軍', '挑戰者', '起點'].forEach((t, r) => {
      const y = 70 + r * 40;
      text(ctx, t, 62, y + 17, { size: 14, align: 'right', color: C.dim });
      for (let c = 0; c < n; c++) {
        const x = gx + c * cw, cur = r === 0 && !S.init && (c === S.i + S.k || c === S.j + S.k), o = S.out[c];
        const v = r === 0 ? T[c] : r === 1 ? (c >= S.i && c <= S.i + S.k ? T[c] : null) : r === 2 ? (c >= S.j && c <= S.j + S.k ? T[c] : null) : o ? '×' : null;
        const now = r === 3 && o === 2, mid = (r === 1 || r === 2) && v !== null;
        rr(ctx, x, y, 52, 32, 6, { fill: v === null ? null : cur || now ? C.redBg : mid ? C.blueBg : C.cell, stroke: cur || now ? C.red : mid ? C.blue : C.line, lw: cur || now ? 2.4 : 1, dash: v === null ? [4, 3] : [] });
        text(ctx, v === null ? '·' : v, x + 26, y + 17, { size: 16, align: 'center', color: v === null ? C.faint : now ? C.red : mid ? C.blueT : r === 3 ? C.dim : C.ink });
      }
    });
    text(ctx, '紅框 = 正在比的字元；藍 = 比過的範圍；灰 × = 早就淘汰的起點', 8, 246, { size: 13, color: C.dim });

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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', '紅色是這一步新淘汰的起點冠軍挑戰者框正在比的字元藍比過範圍灰早就 s × = 0123456789·').then(fit, fit);
})();
