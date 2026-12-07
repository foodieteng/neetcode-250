/* ============================================================
   p125-exam.js — 125 Valid Palindrome · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的寫法產生:
   while (l < r):s[l] 不是 alnum → l++;s[r] 不是 alnum → r--;
   否則比 tolower(s[l]) 和 tolower(s[r]),相符就 l++、r--,不相符就 return false。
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

  // ---- 模擬(與 code.html 第 1 節同一套邏輯) ----
  const S = 'Ab,1 b:a', N = S.length;
  const isAl = c => /[A-Za-z0-9]/.test(c);
  const low = c => c.toLowerCase();
  const NAME = { ' ': '空格', ',': '逗號', ':': '冒號' };
  const show = c => NAME[c] || c;
  const FILT = S.split('').filter(isAl).map(low), M = FILT.length;
  const steps = [];
  const matched = [], skipped = [], slots = new Array(M).fill(null);
  let l = 0, r = N - 1, lc = 0, rc = 0, it = 0, res = null;
  const snap = o => steps.push(Object.assign({
    l, r, matched: matched.slice(), skipped: skipped.slice(), slots: slots.slice(),
    chk: [], newM: [], newS: [], res
  }, o));
  snap({ cue: '準備開始', txt: '<span class="nw">l = 0</span> 指著 A，<span class="nw">r = 7</span> 指著 a。還沒檢查任何字元。' });
  while (l < r) {
    it++;
    const cue = '第 ' + it + ' 圈 · <span class="nw">l = ' + l + '</span>，<span class="nw">r = ' + r + '</span>';
    if (!isAl(S[l])) {
      const at = l; skipped.push(at); l++;
      snap({ chk: [at], newS: [at], cue,
        txt: show(S[at]) + (NAME[S[at]] ? '' : ' ') + '不是 alnum → <mark>跳過</mark>，l 往右一格，r 不動。' });
      continue;
    }
    if (!isAl(S[r])) {
      const at = r; skipped.push(at); r--;
      snap({ chk: [l, at], newS: [at], cue,
        txt: S[l] + ' 是 alnum；' + show(S[at]) + (NAME[S[at]] ? '' : ' ') + '不是 alnum → <mark>跳過</mark>，r 往左一格，l 不動。' });
      continue;
    }
    const a = l, b = r;
    if (low(S[a]) === low(S[b])) {
      matched.push(a, b);
      slots[lc] = { c: low(S[a]) }; slots[M - 1 - rc] = { c: low(S[b]) }; lc++; rc++;
      l++; r--;
      snap({ chk: [a, b], newM: [a, b], cue,
        txt: S[a] + ' 和 ' + S[b] + ' 都是 alnum，轉小寫後都是 ' + low(S[a]) + ' → <mark>相符</mark>，l、r 各往內一格。' });
      continue;
    }
    res = false;
    snap({ chk: [a, b], cue, txt: '轉小寫後不相同 → 回傳 <mark>false</mark>。' });
    break;
  }
  if (res === null) {
    res = true;
    snap({ cue: '迴圈結束 · <span class="nw">l = ' + l + '</span>，<span class="nw">r = ' + r + '</span>',
      txt: '<span class="nw">l &lt; r</span> 不成立，沒有遇到不相符 → 回傳 <mark>true</mark>。中間的 ' + S[l] + ' 不用和別人比。' });
  }

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 284;
  let s = 0, tm = null;
  function fit() {
    const rc0 = cv.getBoundingClientRect(), k = rc0.width / W, d = window.devicePixelRatio || 1;
    cv.style.height = (H * k) + 'px'; cv.width = rc0.width * d; cv.height = H * k * d;
    ctx.setTransform(k * d, 0, 0, k * d, 0, 0);
    if (GP.lockLabel) GP.lockLabel(lab, steps.map(T => '<span class="cue">' + T.cue + '</span><br>' + T.txt));
    draw();
  }
  // 空格:畫一個小凹槽代替 ␣ 字元(避免缺字)
  function spaceMark(cx, cy, col) {
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 1.6; ctx.beginPath();
    ctx.moveTo(cx - 8, cy - 2); ctx.lineTo(cx - 8, cy + 4); ctx.lineTo(cx + 8, cy + 4); ctx.lineTo(cx + 8, cy - 2);
    ctx.stroke(); ctx.restore();
  }
  function dashed(x, y, w, h) {
    rr(ctx, x, y, w, h, 7, { fill: C.cell, stroke: C.line2, lw: 1.2, dash: [4, 3] });
  }
  function draw() {
    const T = steps[s], x0 = 8, cw = 52, g = 8, done = T.res !== null;
    ctx.clearRect(0, 0, W, H);

    // 帶 1:字串 s、這一步檢查的格子(紅框)、l / r 位置
    title(ctx, 's(n = ' + N + ')', x0, 12);
    for (let k = 0; k < N; k++) {
      const x = x0 + k * (cw + g), chk = T.chk.includes(k);
      const isNewM = T.newM.includes(k), isM = T.matched.includes(k), isSk = T.skipped.includes(k);
      text(ctx, String(k), x + cw / 2, 42, { size: 12, align: 'center', color: chk ? C.red : C.faint, weight: chk ? 700 : 400 });
      let fill = C.cell, stroke = C.line, tc = C.ink;
      if (isNewM) { fill = C.marker; stroke = C.blue; tc = C.markerT; }
      else if (isM) { fill = C.blueBg; stroke = C.blue; tc = C.blueT; }
      else if (isSk) { tc = C.faint; }
      rr(ctx, x, 54, cw, 38, 7, { fill, stroke: chk ? C.red : stroke, lw: chk ? 2.6 : 1 });
      if (S[k] === ' ') spaceMark(x + cw / 2, 73, tc);
      else text(ctx, S[k], x + cw / 2, 73, { size: 18, align: 'center', color: tc, weight: isNewM ? 700 : 400 });
    }
    const px = k => x0 + k * (cw + g) + cw / 2;
    if (T.l === T.r) text(ctx, '▲ l r', px(T.l), 110, { size: 14, align: 'center', color: C.ink, weight: 700 });
    else {
      if (T.l < N) text(ctx, '▲ l', px(T.l), 110, { size: 14, align: 'center', color: C.ink, weight: 700 });
      if (T.r >= 0) text(ctx, '▲ r', px(T.r), 110, { size: 14, align: 'center', color: C.ink, weight: 700 });
    }

    // 帶 2:比對過的字元(過濾、轉小寫後)+ 狀態
    title(ctx, '比對過的字元(過濾、轉小寫後)', x0, 140);
    const sy = 160, sw = 40, sg = 8;
    for (let k = 0; k < M; k++) {
      const x = x0 + k * (sw + sg), it = T.slots[k];
      if (!it) { dashed(x, sy, sw, 34); text(ctx, '·', x + sw / 2, sy + 17, { size: 18, align: 'center', color: C.faint }); continue; }
      const isFresh = s > 0 && !steps[s - 1].slots[k];   // 這一步剛填入
      rr(ctx, x, sy, sw, 34, 7, { fill: isFresh ? C.marker : C.blueBg, stroke: C.blue, lw: 1 });
      text(ctx, it.c, x + sw / 2, sy + 17, { size: 16, align: 'center', color: isFresh ? C.markerT : C.blueT, weight: isFresh ? 700 : 400 });
    }
    const bx = x0 + M * (sw + sg) + 8;
    rr(ctx, bx, sy, 118, 34, 8, { fill: C.cell, stroke: C.line, lw: 1 });
    text(ctx, 'l = ' + T.l + '　r = ' + T.r, bx + 59, sy + 17, { size: 15, align: 'center', color: C.ink });
    const ax = bx + 130, aw = W - 8 - ax;
    rr(ctx, ax, sy, aw, 34, 8, { fill: done ? C.okBg : C.cell, stroke: done ? C.ok : C.line, lw: done ? 2 : 1 });
    text(ctx, '回傳 ' + (done ? String(T.res) : '·'), ax + aw / 2, sy + 17, { size: 15, align: 'center', color: done ? C.okT : C.ink });

    // 帶 3:圖例(canvas 上每一種顏色、記號)
    const sw14 = (fill, stroke, lw, dash) => (x, cy) =>
      rr(ctx, x, cy - 7, 14, 14, 3, { fill, stroke, lw: lw || 1, dash: dash ? [3, 2] : null });
    const items = [
      [{ t: '紅框 = 這一步檢查的格子', d: sw14(C.cell, C.red, 2.2) },
       { t: '藍 = 已比對相符', d: sw14(C.blueBg, C.blue) }],
      [{ t: '黃 = 這一步剛比對相符', d: sw14(C.marker, C.blue) },
       { t: '灰字 = 跳過的非 alnum', d: (x, cy) => text(ctx, ':', x + 7, cy, { size: 15, align: 'center', color: C.faint, weight: 700 }) }],
      [{ t: '虛線 · = 還沒比對', d: sw14(C.cell, C.line2, 1.2, true) },
       { t: '綠 = 回傳值', d: sw14(C.okBg, C.ok) },
       { t: '▲ = 這一步之後的 l、r', d: null }]
    ];
    items.forEach((row, ri) => {
      const cy = 222 + ri * 26;
      let x = x0;
      row.forEach(o => {
        if (o.d) { o.d(x, cy); x += 20; }
        x += text(ctx, o.t, x, cy, { size: 13, color: C.dim }) + 22;
      });
    });

    lab.innerHTML = '<span class="cue">' + T.cue + '</span><br>' + T.txt;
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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', 's(n = 8)Ab,1 b:a 比對過的字元過濾轉小寫後 l r 回傳 true false · ▲ 紅框這一步檢查的格子藍已比對相符黃剛灰字跳過非 alnum 虛線還沒綠值之 、 0123456789').then(fit, fit);
})();
