/* ============================================================
   p14-exam.js — 14 Longest Common Prefix · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的水平掃描寫法產生:
   prefix 先設成 strs[0];外圈每個 str 都 while (str.find(prefix) != 0) 砍尾一個。
   每一步 = 一次 find(JS 的 indexOf,−1 顯示成 npos)。
   需先載入 _gridpaper.js(window.GP)。
   ============================================================ */
(function () {
  const cv = document.getElementById('ep-viz-canvas');
  if (!cv || !window.GP) return;
  const { C, rr, text, title, cross } = GP;
  const ctx = cv.getContext('2d');
  const $ = id => document.getElementById(id);
  const lab = $('ep-viz-label'), stp = $('ep-viz-step');
  const bReset = $('ep-viz-reset'), bPrev = $('ep-viz-prev'), bPlay = $('ep-viz-play'), bNext = $('ep-viz-next');

  // ---- 模擬(與 code.html 第 1 節的寫法同一套邏輯) ----
  const STRS = ['flower', 'flow', 'flight'];
  const q = t => '"' + t + '"';
  const nw = t => '<span class="nw">' + t + '</span>';
  const steps = [];
  let prefix = STRS[0];
  steps.push({ si: -1, prefix, find: null, chop: -1, ret: null, cue: '準備開始',
    txt: 'prefix 先設成 ' + nw('strs[0] = <mark>' + q(prefix) + '</mark>') + '。' });
  let ret = null;
  for (let si = 0; si < STRS.length && ret === null; si++) {
    const str = STRS[si];
    for (;;) {
      const f = str.indexOf(prefix), fs = f < 0 ? 'npos' : String(f);
      const call = nw(q(str) + '.find(' + q(prefix) + ') = <mark>' + fs + '</mark>');
      const cue = 'str = ' + q(str);
      if (f === 0) {
        const more = si < STRS.length - 1;
        steps.push({ si, prefix, find: f, chop: -1, ret: null, cue,
          txt: call + '，prefix 就在 str 的開頭，停下來' + (more ? '，' + nw('prefix = ' + q(prefix)) + ' 帶到下一個字串。' : '。') });
        break;
      }
      const cut = prefix[prefix.length - 1];
      prefix = prefix.substring(0, prefix.length - 1);
      steps.push({ si, prefix, find: f, chop: prefix.length, ret: null, cue,
        txt: call + '，不是 0，砍掉最後的 ' + nw(cut + ' → prefix = ' + q(prefix)) + '。' });
    }
    if (prefix.length === 0) ret = '';
  }
  if (ret === null) ret = prefix;
  steps.push({ si: -2, prefix, find: null, chop: -1, ret, cue: '回傳',
    txt: '三個字串都比完，' + nw('回傳 <mark>' + q(ret) + '</mark>') + '。' });

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 266, N0 = STRS[0].length;
  // 每一種顏色只有一種意思:藍框 = 目前的 str;黃 = prefix 留下的字(回傳的就是它);
  // 虛線 = 已經砍掉;綠 = find 回傳 0;紅(紅底、紅 ✕)= find 不是 0,這一步砍尾。
  const LEG = [
    [['frame', '藍框 = 目前比對的 str'], ['yellow', '黃 = prefix 留下的字（回傳的就是它）']],
    [['dash', '虛線 = 已經砍掉'], ['green', '綠 = find 回傳 0，停'], ['red', '紅 = find 不是 0，這一步砍尾']]
  ];
  let s = 0, tm = null;
  function fit() {
    const r = cv.getBoundingClientRect(), k = r.width / W, d = window.devicePixelRatio || 1;
    cv.style.height = (H * k) + 'px'; cv.width = r.width * d; cv.height = H * k * d;
    ctx.setTransform(k * d, 0, 0, k * d, 0, 0);
    if (GP.lockLabel) GP.lockLabel(lab, steps.map(S => '<span class="cue">' + S.cue + '</span><br>' + S.txt));
    draw();
  }
  function swatch(kind, x, cy) {
    const y = cy - 7;
    if (kind === 'frame') rr(ctx, x, y, 14, 14, 3, { fill: C.cell, stroke: C.blue, lw: 2 });
    else if (kind === 'yellow') rr(ctx, x, y, 14, 14, 3, { fill: C.marker, stroke: C.line, lw: 1 });
    else if (kind === 'dash') rr(ctx, x, y, 14, 14, 3, { stroke: C.line, lw: 1, dash: [3, 2] });
    else if (kind === 'green') rr(ctx, x, y, 14, 14, 3, { fill: C.okBg, stroke: C.ok, lw: 1.4 });
    else if (kind === 'red') { rr(ctx, x, y, 14, 14, 3, { fill: C.noBg, stroke: C.no, lw: 1.4 }); cross(ctx, x + 7, cy, 3.5, C.no); }
  }
  function legend(y0) {
    ctx.font = GP.font(12);
    LEG.forEach((row, ri) => {
      const ws = row.map(([, t]) => 18 + ctx.measureText(t).width), gap = 16;
      let x = (W - ws.reduce((a, b) => a + b, 0) - gap * (row.length - 1)) / 2;
      const cy = y0 + ri * 24;
      row.forEach(([kind, t], i) => {
        swatch(kind, x, cy);
        text(ctx, t, x + 18, cy, { size: 12, color: C.dim });
        x += ws[i] + gap;
      });
    });
  }
  function draw() {
    const S = steps[s];
    ctx.clearRect(0, 0, W, H);

    // 帶 1:外圈的三個字串 + 回傳
    title(ctx, 'strs(外圈 for)', 8, 12);
    STRS.forEach((t, k) => {
      const x = 8 + k * 114, on = k === S.si;
      rr(ctx, x, 34, 104, 34, 8, { fill: C.cell, stroke: on ? C.blue : C.line, lw: on ? 2.6 : 1 });
      text(ctx, q(t), x + 52, 51, { size: 15, align: 'center', weight: on ? 700 : 400, color: on ? C.blueT : C.ink });
    });
    title(ctx, '回傳', 372, 12);
    const done = S.ret !== null;
    rr(ctx, 372, 34, 120, 34, 8, done ? { fill: C.marker, stroke: C.line, lw: 1 } : { fill: C.cell, stroke: C.line, lw: 1 });
    text(ctx, done ? q(S.ret) : '·', 432, 51, { size: 15, align: 'center', weight: done ? 700 : 400, color: done ? C.markerT : C.faint });

    // 帶 2:str 和 prefix 一格一格排開
    title(ctx, 'str.find(prefix)', 8, 96);
    title(ctx, '這一步', 372, 96);
    const X0 = 70, CW = 38, G = 6, cx = k => X0 + k * (CW + G);
    text(ctx, 'str', 8, 135, { size: 14, color: C.dim });
    text(ctx, 'prefix', 8, 183, { size: 14, color: C.dim });
    if (S.si >= 0) {
      const str = STRS[S.si], hit = S.find === 0;
      for (let k = 0; k < str.length; k++) {
        const g = hit && k < S.prefix.length;
        rr(ctx, cx(k), 118, CW, 34, 6, { fill: g ? C.okBg : C.cell, stroke: g ? C.ok : C.line, lw: g ? 1.6 : 1 });
        text(ctx, str[k], cx(k) + CW / 2, 135, { size: 16, align: 'center', color: g ? C.okT : C.ink });
      }
    } else {
      text(ctx, S.si === -1 ? '還沒開始比' : '全部比完', X0, 135, { size: 14, color: C.faint });
    }
    for (let k = 0; k < N0; k++) {
      const x = cx(k);
      if (k < S.prefix.length) {
        rr(ctx, x, 166, CW, 34, 6, { fill: C.marker, stroke: C.line, lw: 1 });
        text(ctx, S.prefix[k], x + CW / 2, 183, { size: 16, align: 'center', color: C.markerT });
      } else {
        rr(ctx, x, 166, CW, 34, 6, { stroke: C.line, lw: 1, dash: [4, 3] });
        if (k === S.chop) {
          text(ctx, STRS[0][k], x + CW / 2, 183, { size: 16, align: 'center', color: C.faint });
          cross(ctx, x + CW / 2, 183, 9, C.no);
        }
      }
    }

    // 右側:這一步 find 的回傳值和接下來的動作
    const f = S.find, has = f !== null;
    rr(ctx, 372, 118, 120, 34, 8, !has ? { fill: C.cell, stroke: C.line, lw: 1 }
      : f === 0 ? { fill: C.okBg, stroke: C.ok, lw: 2 } : { fill: C.noBg, stroke: C.no, lw: 2 });
    text(ctx, has ? 'find = ' + (f < 0 ? 'npos' : f) : '·', 432, 135,
      { size: 15, align: 'center', color: !has ? C.faint : f === 0 ? C.okT : C.noT });
    rr(ctx, 372, 166, 120, 34, 8, { fill: C.cell, stroke: C.line, lw: 1 });
    text(ctx, !has ? '·' : f === 0 ? '→ 停' : '→ 砍尾', 432, 183, { size: 15, align: 'center', color: has ? C.ink : C.faint });

    // 圖例
    legend(226);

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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', 'strs(外圈 for)回傳 str.find(prefix)這一步 還沒開始比全部比完 find = npos → 停砍尾 藍框目前比對的黃留下的字（回傳就是它）虛線已經砍掉綠停紅不是這一步砍尾， flowerigh"·0123456789').then(fit, fit);
})();
