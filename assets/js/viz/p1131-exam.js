/* ============================================================
   p1131-exam.js — 1131 Maximum of Absolute Value Expression · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的寫法產生:s1、s2 四組,每組掃一遍再更新 ans。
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
  const A = [1, 2, 3, 4], B = [-1, 4, 5, 6], n = A.length;
  const num = v => String(v).replace('-', '−'), par = v => v < 0 ? '(' + num(v) + ')' : num(v);
  const nw = t => '<span class="nw">' + t + '</span>';
  const steps = [], G = [[-1, -1], [-1, 1], [1, -1], [1, 1]], diffs = [null, null, null, null];
  let ans = 0;
  const snap = o => steps.push(Object.assign({ diffs: diffs.slice(), ans }, o));
  snap({ g: -1, i: -1, vals: Array(n).fill(null), mn: null, mx: null, cue: '準備開始', txt: 'ans 從 0 開始。四組正負號依序是 ' + ['−−', '−+', '+−', '++'].map(t => '<span style="white-space:nowrap">' + t + '</span>').join('、') + '，i 的符號固定為正。' });
  G.forEach(([s1, s2], g) => {
    let mn = Infinity, mx = -Infinity; const vals = Array(n).fill(null);
    const nm = nw('s1 = ' + (s1 < 0 ? '−1' : '+1')) + '、' + nw('s2 = ' + (s2 < 0 ? '−1' : '+1'));
    for (let i = 0; i < n; i++) {
      const v = s1 * A[i] + s2 * B[i] + i; vals[i] = v; mn = Math.min(mn, v); mx = Math.max(mx, v);
      snap({ g, i, vals: vals.slice(), mn, mx, cue: nm + ' · ' + nw('i = ' + i),
        txt: nw('val = ' + (s1 < 0 ? '−' : '') + A[i] + (s2 < 0 ? ' − ' : ' + ') + par(B[i]) + ' + ' + i + ' = <mark>' + num(v) + '</mark>') + '，目前 ' + nw('mn = ' + num(mn)) + '、' + nw('mx = ' + num(mx)) + '。' });
    }
    const old = ans; ans = Math.max(ans, mx - mn); diffs[g] = mx - mn;
    snap({ g, i: -1, vals: vals.slice(), mn, mx, cue: nm + ' · 更新 ans',
      txt: nw('mx − mn = ' + num(mx) + ' − ' + par(mn) + ' = <mark>' + (mx - mn) + '</mark>') + '，' + nw('ans = max(' + old + ', ' + (mx - mn) + ') = ' + ans) + '。' });
  });

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 290;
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
    // 帶 1:四組
    title(ctx, '四組的 mx − mn', 8, 12);
    G.forEach(([a, b], g) => {
      const x = 8 + g * 92, on = g === S.g, v = S.diffs[g];
      rr(ctx, x, 34, 82, 32, 8, { fill: on ? C.redBg : v !== null ? C.cell : null, stroke: on ? C.red : C.line, lw: on ? 2.4 : 1, dash: !on && v === null ? [4, 3] : [] });
      text(ctx, (a < 0 ? '−' : '+') + (b < 0 ? '−' : '+') + '　' + (v === null ? '·' : v), x + 41, 51, { size: 16, align: 'center', color: on ? '#992424' : v === null ? C.faint : C.ink });
    });
    rr(ctx, 384, 34, 108, 32, 8, { fill: C.cell, stroke: C.ink, lw: 1.2 });
    text(ctx, 'ans = ' + S.ans, 438, 51, { size: 16, align: 'center' });
    // 帶 2:表格
    title(ctx, 'val = s1·arr1[i] + s2·arr2[i] + i', 8, 92);
    const gx = 90, cw = 62;
    for (let i = 0; i < n; i++) text(ctx, 'i=' + i, gx + i * cw + 26, 122, { size: 13, align: 'center', color: i === S.i ? C.red : C.dim });
    [['arr1', A], ['arr2', B], ['val', S.vals]].forEach(([t, arr], r) => {
      const y = 138 + r * 38;
      text(ctx, t, 72, y + 17, { size: 14, align: 'right', color: C.dim });
      arr.forEach((v, i) => {
        const x = gx + i * cw, cur = i === S.i, mm = r === 2 && v !== null && (v === S.mn || v === S.mx);
        rr(ctx, x, y, 52, 32, 6, { fill: v === null ? null : mm ? C.marker : cur ? C.redBg : C.cell, stroke: cur ? C.red : C.line, lw: cur ? 2.4 : 1, dash: v === null ? [4, 3] : [] });
        text(ctx, v === null ? '·' : num(v), x + 26, y + 17, { size: 16, align: 'center', color: v === null ? C.faint : mm ? C.markerT : C.ink });
      });
    });
    // 右側:mn、mx
    const box = (y, t, v) => {
      rr(ctx, 368, y, 124, 32, 8, { fill: v === null ? null : C.marker, stroke: C.line, dash: v === null ? [4, 3] : [] });
      text(ctx, t + ' = ' + (v === null ? '·' : num(v)), 430, y + 17, { size: 16, align: 'center', color: v === null ? C.faint : C.markerT });
    };
    box(138, 'mx', S.mx); box(176, 'mn', S.mn);
    text(ctx, '紅 = 正在算；黃 = 目前的 mn、mx；虛線 = 還沒算', 8, 272, { size: 13, color: C.dim });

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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', '四組的 mx − mn ans val = s1·arr1[i] + s2·arr2[i] + i 紅 正在算；黃 目前的 mn、mx；虛線 還沒算 0123456789·').then(fit, fit);
})();
