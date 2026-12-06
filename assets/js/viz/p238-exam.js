/* ============================================================
   p238-exam.js — 238 Product of Array Except Self · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的寫法產生:
   ans 全部是 1;Pass 1 左→右 ans[i] *= prefix 再 prefix *= nums[i];
   Pass 2 右→左 ans[i] *= suffix 再 suffix *= nums[i]。
   範例 [-1,1,0,-3,3](官方範例 2,和 PHASE A 的 Trace 相同)。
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

  // ---- 模擬(與 code.html 的寫法同一套邏輯) ----
  const NUMS = [-1, 1, 0, -3, 3];
  const n = NUMS.length;
  const f = v => String(v).replace('-', '−');                 // 負號用 U+2212
  const nw = t => '<span class="nw">' + t + '</span>';
  const ans = new Array(n).fill(1);
  const steps = [];
  // lo..hi = 這一步用到的累積值乘了哪些 nums(空區間 = 空乘積 1);done = 已經是最後答案的格子
  steps.push({ i: -1, ans: ans.slice(), lo: 0, hi: -1, wr: -1, done: [], b1: 'Pass 1 · prefix = 1', b2: '還沒開始', cue: '準備開始',
    txt: 'ans 全部填 1，' + nw('prefix = 1') + '。Pass 1 由左往右掃。' });
  let prefix = 1;
  for (let i = 0; i < n; i++) {
    const before = ans[i], used = prefix;
    ans[i] *= prefix;
    prefix *= NUMS[i];
    const what = i === 0 ? '左邊沒有數字，prefix 是空乘積 1' : 'prefix 是 nums[0..' + (i - 1) + '] 的乘積';
    steps.push({ i, ans: ans.slice(), lo: 0, hi: i - 1, wr: i, done: [], b1: '用到的 prefix = ' + f(used), b2: '乘上 nums[' + i + '] 後 = ' + f(prefix),
      cue: 'Pass 1 · i = ' + i,
      txt: what + '。' + nw('ans[' + i + '] = ' + f(before) + ' × ' + f(used) + ' = <mark>' + f(ans[i]) + '</mark>') + '，再把 ' + nw('nums[' + i + '] = ' + f(NUMS[i])) + ' 乘進 prefix。' });
  }
  steps.push({ i: -1, ans: ans.slice(), lo: 0, hi: -1, wr: -1, done: [], b1: 'Pass 1 結束 · prefix = ' + f(prefix), b2: '下一趟 suffix = 1', cue: 'Pass 1 結束',
    txt: '每一格 ans[i] 都是它左邊所有數字的乘積：' + nw('ans = [' + ans.map(f).join(', ') + ']') + '。接著 ' + nw('suffix = 1') + '，由右往左掃。' });
  let suffix = 1;
  const done = [];
  for (let i = n - 1; i >= 0; i--) {
    const before = ans[i], used = suffix;
    ans[i] *= suffix;
    suffix *= NUMS[i];
    const what = i === n - 1 ? '右邊沒有數字，suffix 是空乘積 1' : 'suffix 是 nums[' + (i + 1) + '..' + (n - 1) + '] 的乘積';
    steps.push({ i, ans: ans.slice(), lo: i + 1, hi: n - 1, wr: i, done: done.slice(), b1: '用到的 suffix = ' + f(used), b2: '乘上 nums[' + i + '] 後 = ' + f(suffix),
      cue: 'Pass 2 · i = ' + i,
      txt: what + '。' + nw('ans[' + i + '] = ' + f(before) + ' × ' + f(used) + ' = <mark>' + f(ans[i]) + '</mark>') + '，再把 ' + nw('nums[' + i + '] = ' + f(NUMS[i])) + ' 乘進 suffix。' });
    done.push(i);
  }
  steps.push({ i: -1, ans: ans.slice(), lo: 0, hi: -1, wr: -1, done: done.slice(), b1: 'Pass 2 的 suffix = ' + f(suffix), b2: '兩趟都跑完', cue: '回傳',
    txt: '每一格都是「左邊的乘積 × 右邊的乘積」，' + nw('return <mark>[' + ans.map(f).join(', ') + ']</mark>') + '。' });

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 346;
  const X0 = 8, CW = 80, STEP = 96;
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

    // 帶 1:nums(紅 = 目前的 i;藍 = 用到的累積值乘了哪些數)
    title(ctx, 'nums', X0, 10);
    NUMS.forEach((v, k) => {
      const x = X0 + k * STEP, y = 30, cur = k === S.i, inAcc = k >= S.lo && k <= S.hi;
      let o = { fill: C.cell, stroke: C.line, lw: 1 }, tc = C.ink;
      if (inAcc) { o = { fill: C.blueBg, stroke: C.blue, lw: 1.4 }; tc = C.blueT; }
      if (cur) { o = { fill: C.redBg, stroke: C.red, lw: 2.6 }; tc = '#992424'; }
      rr(ctx, x, y, CW, 40, 7, o);
      text(ctx, f(v), x + CW / 2, y + 20, { size: 17, align: 'center', weight: cur ? 700 : 400, color: tc });
      text(ctx, '[' + k + ']', x + CW / 2, 84, { size: 12, align: 'center', color: cur ? C.red : C.dim });
    });

    // 帶 2:ans(黃 = 這一步剛寫入;綠 = 已經是最後答案)
    title(ctx, 'ans(輸出陣列，也當暫存)', X0, 114);
    S.ans.forEach((v, k) => {
      const x = X0 + k * STEP, y = 136, wr = k === S.wr, fin = S.done.indexOf(k) >= 0;
      let o = { fill: C.cell, stroke: C.line, lw: 1 }, tc = C.ink;
      if (fin) { o = { fill: C.okBg, stroke: C.ok, lw: 2 }; tc = C.okT; }
      if (wr) { o = { fill: C.marker, stroke: C.amber, lw: 2.2 }; tc = C.markerT; }
      rr(ctx, x, y, CW, 40, 7, o);
      text(ctx, f(v), x + CW / 2, y + 20, { size: 17, align: 'center', weight: wr ? 700 : 400, color: tc });
      text(ctx, 'ans[' + k + ']', x + CW / 2, 190, { size: 12, align: 'center', color: C.dim });
    });

    // 帶 3:這一步的累積值
    title(ctx, '這一步的累積值', X0, 216);
    rr(ctx, X0, 236, 232, 36, 8, { fill: C.cell, stroke: C.line, lw: 1 });
    text(ctx, S.b1, X0 + 116, 254, { size: 15, align: 'center' });
    rr(ctx, 260, 236, 232, 36, 8, { fill: C.cell, stroke: C.line, lw: 1 });
    text(ctx, S.b2, 260 + 116, 254, { size: 15, align: 'center', color: C.dim });

    // 帶 4:圖例(canvas 上每一種顏色都在這裡)
    ctx.strokeStyle = C.line; ctx.lineWidth = 1; ctx.setLineDash([4, 3]);
    ctx.beginPath(); ctx.moveTo(X0, 290); ctx.lineTo(W - 8, 290); ctx.stroke(); ctx.setLineDash([]);
    const key = (x, y, o, t) => { rr(ctx, x, y - 8, 16, 16, 4, o); text(ctx, t, x + 22, y, { size: 13, color: C.dim }); };
    key(X0, 308, { fill: C.redBg, stroke: C.red, lw: 2 }, '紅 = 目前的 i');
    key(200, 308, { fill: C.blueBg, stroke: C.blue, lw: 1.4 }, '藍 = 用到的累積值乘了這些數');
    key(X0, 332, { fill: C.marker, stroke: C.amber, lw: 2 }, '黃 = 這一步剛寫入的 ans');
    key(200, 332, { fill: C.okBg, stroke: C.ok, lw: 2 }, '綠 = 已經是最後答案(回傳)');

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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', 'nums ans(輸出陣列，也當暫存)這一步的累積值用到的乘上後還沒開始兩趟都跑完結束下一趟 Pass prefix suffix 紅藍黃綠目前的了這些數剛寫入已經是最後答案回傳 0123456789[]=·−').then(fit, fit);
})();
