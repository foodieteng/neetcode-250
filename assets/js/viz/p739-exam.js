/* ============================================================
   p739-exam.js — 739 Daily Temperatures · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),但白底。
   steps[] 由 JS 真的跑一次使用者的解法產生(嚴格 > 才 pop)。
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

  // ---- 模擬(與 code.html 的解法同一套邏輯) ----
  const T = [73, 74, 75, 71, 69, 72, 76, 73], N = T.length, steps = [];
  let st = [], ans = Array(N).fill(null);
  steps.push({ i: -1, st: [], ans: ans.slice(), cue: '準備開始', txt: 'stack 是空的。按「下一步」，從 i=0 開始往右掃。' });
  for (let i = 0; i < N; i++) {
    while (st.length && T[i] > T[st[st.length - 1]]) {
      const j = st.pop(); ans[j] = i - j;
      steps.push({ i, st: st.slice(), ans: ans.slice(), nw: j, cue: `i=${i}：${T[i]}° > 頂端 ${T[j]}°`,
        txt: `pop ${j}，它等到更熱的一天了：<mark>answer[${j}] = ${i} − ${j} = ${i - j}</mark>` });
    }
    const why = st.length ? `頂端 ${T[st[st.length - 1]]}° ≥ ${T[i]}°，不用 pop。` : 'stack 空了，直接放進去。';
    st.push(i);
    steps.push({ i, st: st.slice(), ans: ans.slice(), cue: `i=${i}：push ${i}（${T[i]}°）`,
      txt: why + ' 現在 stack 底→頂：' + st.map(k => T[k] + '°').join(' ≥ ') });
  }
  steps.push({ i: N, st: st.slice(), ans: ans.map(v => v === null ? 0 : v), cue: '掃完了',
    txt: 'stack 裡剩下的日子都等不到更高溫，<mark>answer 填 0</mark>。' });

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 262;
  let s = 0, tm = null;
  function fit() {
    const r = cv.getBoundingClientRect(), k = r.width / W, d = window.devicePixelRatio || 1;
    cv.style.height = (H * k) + 'px'; cv.width = r.width * d; cv.height = H * k * d;
    ctx.setTransform(k * d, 0, 0, k * d, 0, 0); draw();
  }
  function draw() {
    const S = steps[s], x0 = 6, cw = 56, g = 6;
    ctx.clearRect(0, 0, W, H);
    title(ctx, '溫度 temps', x0, 12);
    for (let k = 0; k < N; k++) {
      const x = x0 + k * (cw + g), cur = k === S.i, inS = S.st.includes(k), pp = k === S.nw;
      text(ctx, 'i=' + k, x + cw / 2, 38, { size: 12, color: cur ? C.red : C.faint, align: 'center', weight: cur ? 700 : 400 });
      rr(ctx, x, 50, cw, 36, 6, { fill: cur ? C.redBg : inS ? C.blueBg : C.cell, stroke: cur ? C.red : inS ? C.blue : C.line, lw: cur ? 2.4 : 1, dash: pp ? [4, 3] : null });
      text(ctx, T[k] + '°', x + cw / 2, 69, { size: 16, color: cur ? '#992424' : inS ? C.blueT : C.ink, align: 'center' });
    }
    title(ctx, 'stack（底 → 頂）', x0, 112);
    if (!S.st.length) text(ctx, '（空的）', x0 + 4, 148, { size: 14, color: C.faint });
    S.st.forEach((k, j) => {
      const x = x0 + j * 66;
      rr(ctx, x, 126, 58, 44, 8, { fill: C.blueBg, stroke: C.blue });
      text(ctx, T[k] + '°', x + 29, 142, { size: 16, color: C.blueT, align: 'center' });
      text(ctx, 'i=' + k, x + 29, 160, { size: 12, color: C.blue, align: 'center' });
    });
    if (S.st.length) text(ctx, '← 頂', x0 + (S.st.length - 1) * 66 + 64, 148, { size: 13, color: C.dim });
    title(ctx, 'answer', x0, 196);
    for (let k = 0; k < N; k++) {
      const x = x0 + k * (cw + g), v = S.ans[k], nw = S.nw === k;
      rr(ctx, x, 212, cw, 36, 6, { fill: nw ? C.marker : C.cell, stroke: v === null ? '#d3d1c7' : C.line, dash: v === null ? [3, 3] : null });
      text(ctx, v === null ? '·' : String(v), x + cw / 2, 231, { size: 16, color: v === null ? C.faint : nw ? C.markerT : C.ink, align: 'center', weight: nw ? 700 : 400 });
    }
    lab.innerHTML = '<span class="cue">' + S.cue + '</span><br>' + S.txt;
    stp.textContent = String(s).padStart(2, '0') + ' / ' + (steps.length - 1);
    bPrev.style.opacity = s === 0 ? 0.45 : 1; bNext.style.opacity = s === steps.length - 1 ? 0.45 : 1;
  }
  const go = n => { s = Math.max(0, Math.min(steps.length - 1, n)); draw(); };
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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', '溫度 temps stack（底 → 頂）answer i=0123456789°（空的）← 頂').then(fit, fit);
})();
