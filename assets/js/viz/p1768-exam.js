/* ============================================================
   p1768-exam.js — 1768 Merge Strings Alternately · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的寫法產生:
   while (l < m && r < n) 交替各取一個;之後 word1、word2 各自有剩就用 substr 整段接上。
   需先載入 _gridpaper.js(window.GP)。
   ============================================================ */
(function () {
  const cv = document.getElementById('ep-viz-canvas');
  if (!cv || !window.GP) return;
  const { C, rr, text } = GP;
  const ctx = cv.getContext('2d');
  const $ = id => document.getElementById(id);
  const lab = $('ep-viz-label'), stp = $('ep-viz-step');
  const bReset = $('ep-viz-reset'), bPrev = $('ep-viz-prev'), bPlay = $('ep-viz-play'), bNext = $('ep-viz-next');

  // ---- 模擬(與 code.html 的寫法同一套邏輯) ----
  const W1 = 'abcd', W2 = 'pq', M = W1.length, N = W2.length;
  const steps = [];
  let l = 0, r = 0, res = '', used1 = 0, used2 = 0;
  const push = (o) => steps.push(Object.assign({ l, r, res, used1, used2, rd1: [], rd2: [], from: res.length, done: false }, o));
  push({ phase: '準備開始', cue: '準備開始',
    txt: '<span class="nw">m = ' + M + '</span>、<span class="nw">n = ' + N + '</span>，<span class="nw">l = r = 0</span>，res 是空字串。' });
  let round = 0;
  while (l < M && r < N) {
    const from = res.length, a = W1[l], b = W2[r], rd1 = [l], rd2 = [r];
    res += a; res += b; used1 = l + 1; used2 = r + 1;
    l++; r++; round++;
    push({ rd1, rd2, from, phase: '主迴圈 第 ' + round + ' 圈', cue: '主迴圈 · 第 ' + round + ' 圈',
      txt: '兩邊都還有字元 → 依序放進 ' + a + '、' + b + '，<span class="nw">res = <mark>"' + res + '"</mark></span>。l、r 各加 1。' });
  }
  push({ phase: '主迴圈停', cue: '主迴圈停下',
    txt: (r < N ? '<span class="nw">l = ' + l + '</span>，已經等於 <span class="nw">m = ' + M + '</span>：word1 用完了'
                : '<span class="nw">r = ' + r + '</span>，已經等於 <span class="nw">n = ' + N + '</span>：word2 用完了') + '，主迴圈停。' });
  while (l < M) {
    const from = res.length, rd1 = [];
    for (let k = l; k < M; k++) rd1.push(k);
    res += W1.substr(l); used1 = M;
    push({ rd1, from, phase: 'word1 接尾', cue: 'word1 接尾',
      txt: 'word1 從索引 ' + l + ' 到結尾整段接上，<span class="nw">res = <mark>"' + res + '"</mark></span>。' });
    break;
  }
  if (!(l < M)) push({ phase: 'word1 接尾：跳過', cue: 'word1 接尾', txt: 'word1 沒有剩下的字元，這一步什麼都不接。' });
  while (r < N) {
    const from = res.length, rd2 = [];
    for (let k = r; k < N; k++) rd2.push(k);
    res += W2.substr(r); used2 = N;
    push({ rd2, from, phase: 'word2 接尾', cue: 'word2 接尾',
      txt: 'word2 從索引 ' + r + ' 到結尾整段接上，<span class="nw">res = <mark>"' + res + '"</mark></span>。' });
    break;
  }
  if (!(r < N)) push({ phase: 'word2 接尾：跳過', cue: 'word2 接尾', txt: 'word2 沒有剩下的字元，這一步什麼都不接。' });
  push({ phase: '回傳', cue: '回傳', done: true,
    txt: '回傳 <mark>"' + res + '"</mark>，長度是 <span class="nw">' + M + ' + ' + N + ' = ' + res.length + '</span>。' });

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 340, TOT = M + N;
  const x0 = 8, cx0 = 72, cw = 56, g = 10, ch = 36;
  const colX = k => cx0 + k * (cw + g);
  const Y1 = 32, YL = 88, Y2 = 108, YR = 164, Y3 = 184, YS = 238, YG = 296;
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
  function wordRow(word, y, used, rd) {
    for (let k = 0; k < word.length; k++) {
      const x = colX(k), red = rd.indexOf(k) >= 0, taken = k < used;
      rr(ctx, x, y, cw, ch, 7, { fill: taken ? C.blueBg : C.cell, stroke: red ? C.red : (taken ? C.blue : C.line), lw: red ? 2.6 : 1 });
      text(ctx, word[k], x + cw / 2, y + ch / 2, { size: 18, align: 'center', color: taken ? C.blueT : C.ink });
    }
  }
  function draw() {
    const S = steps[s];
    ctx.clearRect(0, 0, W, H);

    // 帶 1:欄位索引、word1、l、word2、r
    for (let k = 0; k < M; k++) text(ctx, String(k), colX(k) + cw / 2, 12, { size: 12, align: 'center', color: C.faint });
    const tagY = y => y + ch / 2;
    text(ctx, 'word1', x0, tagY(Y1), { size: 15, color: C.ink, weight: 700 });
    text(ctx, 'word2', x0, tagY(Y2), { size: 15, color: C.ink, weight: 700 });
    text(ctx, 'res', x0, tagY(Y3), { size: 15, color: C.ink, weight: 700 });
    text(ctx, 'm = ' + M, W - 8, tagY(Y1), { size: 14, align: 'right', color: C.dim });
    text(ctx, 'n = ' + N, W - 8, tagY(Y2), { size: 14, align: 'right', color: C.dim });
    wordRow(W1, Y1, S.used1, S.rd1);
    text(ctx, '▲ l', colX(S.l) + cw / 2, YL, { size: 14, align: 'center', color: C.ink, weight: 700 });
    wordRow(W2, Y2, S.used2, S.rd2);
    text(ctx, '▲ r', colX(S.r) + cw / 2, YR, { size: 14, align: 'center', color: C.ink, weight: 700 });

    // 帶 2:res(還沒填 = 虛線 ·;剛放進 = 黃;之前放的 = 藍;回傳 = 綠)
    for (let k = 0; k < TOT; k++) {
      const x = colX(k);
      if (k >= S.res.length) {
        rr(ctx, x, Y3, cw, ch, 7, { fill: null, stroke: C.line, lw: 1, dash: [4, 4] });
        text(ctx, '·', x + cw / 2, Y3 + ch / 2, { size: 18, align: 'center', color: C.faint });
        continue;
      }
      let fill = C.blueBg, stroke = C.blue, tc = C.blueT, lw = 1;
      if (S.done) { fill = C.okBg; stroke = C.ok; tc = C.okT; lw = 2; }
      else if (k >= S.from) { fill = C.marker; tc = C.markerT; }
      rr(ctx, x, Y3, cw, ch, 7, { fill, stroke, lw });
      text(ctx, S.res[k], x + cw / 2, Y3 + ch / 2, { size: 18, align: 'center', color: tc, weight: (!S.done && k >= S.from) ? 700 : 400 });
    }

    // 帶 3:這一步的狀態
    box(x0, YS, 80, 'l = ' + S.l, C.cell, C.line, C.ink);
    box(96, YS, 80, 'r = ' + S.r, C.cell, C.line, C.ink);
    box(184, YS, 180, S.phase, C.cell, C.line, C.ink);
    box(372, YS, 120, '回傳 ' + (S.done ? '"' + S.res + '"' : '·'), S.done ? C.okBg : C.cell, S.done ? C.ok : C.line, S.done ? C.okT : C.ink, S.done ? 2 : 1);

    // 帶 4:圖例(canvas 上每一種顏色、記號)
    const sw = (o) => (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, o);
    const items = [
      { t: '紅框 = 這一步取的字元', d: sw({ fill: C.cell, stroke: C.red, lw: 2.2 }) },
      { t: '藍 = 已放進 res', d: sw({ fill: C.blueBg, stroke: C.blue }) },
      { t: '黃 = 剛放進 res', d: sw({ fill: C.marker, stroke: C.blue }) },
      { t: '虛線 · = 還沒填', d: sw({ fill: null, stroke: C.line, dash: [3, 3] }) },
      { t: '綠 = 回傳的答案', d: sw({ fill: C.okBg, stroke: C.ok }) },
      { t: '▲ = 指標位置', d: null }
    ];
    [items.slice(0, 3), items.slice(3)].forEach((row, ri) => {
      const cy = YG + ri * 26;
      let x = x0;
      row.forEach(it => {
        if (it.d) { it.d(x, cy); x += 20; }
        x += text(ctx, it.t, x, cy, { size: 13, color: C.dim }) + 22;
      });
    });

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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', 'word1word2res m = n = ▲ l r 0123456789 abcdpq 準備開始主迴圈第圈停接尾：跳過回傳 · "紅框這一步取的字元藍已放進黃剛虛線還沒填綠答案指標位置').then(fit, fit);
})();
