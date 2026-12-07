/* ============================================================
   p189-exam.js — 189 Rotate Array · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的寫法產生:
   k %= n,再反轉三段;每一段反轉都是對向 two pointers
   (和 std::reverse 一樣:l < r 時交換 nums[l]、nums[r],l 加 1、r 減 1)。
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

  // ---- 模擬(與 code.html 的三次反轉同一套邏輯) ----
  const NUMS = [1, 2, 3, 4, 5, 6, 7], K0 = 9, N = NUMS.length;
  const nums = NUMS.slice();
  const steps = [];
  let swaps = 0;
  const nw = s => '<span class="nw">' + s + '</span>';
  steps.push({ nums: nums.slice(), k: K0, kNew: false, ph: null, lo: -1, hi: -1, l: -1, r: -1, sw: false, done: false, swaps,
    cue: '準備開始', txt: 'nums 有 7 個數，' + nw('k = ' + K0) + '。先處理 k，再做三次反轉。' });
  const k = K0 % N;
  steps.push({ nums: nums.slice(), k, kNew: true, ph: null, lo: -1, hi: -1, l: -1, r: -1, sw: false, done: false, swaps,
    cue: 'k %= n', txt: nw(K0 + ' % ' + N + ' = <mark>' + k + '</mark>') + '，右轉 ' + K0 + ' 格和右轉 ' + k + ' 格的結果一樣。' });
  function rev(lo, hi, ph) {           // 反轉索引 lo..hi(含兩端)
    let l = lo, r = hi;
    const cue = ph + ' 反轉索引 ' + lo + ' 到 ' + hi;
    while (l < r) {
      const t = nums[l]; nums[l] = nums[r]; nums[r] = t; swaps++;
      steps.push({ nums: nums.slice(), k, kNew: false, ph, lo, hi, l, r, sw: true, done: false, swaps, cue,
        txt: '交換 ' + nw('nums[' + l + ']') + ' 和 ' + nw('nums[' + r + ']') + '，' +
             nw('nums[' + l + '] = <mark>' + nums[l] + '</mark>') + '、' + nw('nums[' + r + '] = <mark>' + nums[r] + '</mark>') + '。' });
      l++; r--;
    }
    steps.push({ nums: nums.slice(), k, kNew: false, ph, lo, hi, l, r, sw: false, done: false, swaps, cue,
      txt: nw('l = ' + l + '、r = ' + r) + '，' + nw('l &lt; r') + ' 不成立，這一段反轉結束。' });
  }
  rev(0, N - 1, '①');
  rev(0, k - 1, '②');
  rev(k, N - 1, '③');
  const last = steps[steps.length - 1];
  steps.push({ nums: nums.slice(), k, kNew: false, ph: null, lo: -1, hi: -1, l: last.l, r: last.r, sw: false, done: true, swaps,
    cue: '三次反轉完成', txt: '結果是 <mark>[' + nums.join(',') + ']</mark>，一共交換 ' + nw('<mark>' + swaps + '</mark> 次') + '。' });

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 270;
  let s = 0, tm = null;
  function fit() {
    const r = cv.getBoundingClientRect(), kk = r.width / W, d = window.devicePixelRatio || 1;
    cv.style.height = (H * kk) + 'px'; cv.width = r.width * d; cv.height = H * kk * d;
    ctx.setTransform(kk * d, 0, 0, kk * d, 0, 0);
    if (GP.lockLabel) GP.lockLabel(lab, steps.map(S => '<span class="cue">' + S.cue + '</span><br>' + S.txt));
    draw();
  }
  // 虛線框 + 「·」= 還沒算出
  function box(x, y, w, label, st) {
    if (st === 'todo') {
      rr(ctx, x, y, w, 34, 8, { fill: C.cell, stroke: C.faint, lw: 1.2, dash: [5, 4] });
      text(ctx, label, x + w / 2, y + 17, { size: 15, align: 'center', color: C.faint });
      return;
    }
    let fill = C.cell, stroke = C.line, tc = C.ink, lw = 1;
    if (st === 'new') { fill = C.marker; stroke = C.blue; tc = C.markerT; }
    if (st === 'ok') { fill = C.okBg; stroke = C.ok; tc = C.okT; lw = 2; }
    rr(ctx, x, y, w, 34, 8, { fill, stroke, lw });
    text(ctx, label, x + w / 2, y + 17, { size: 15, align: 'center', color: tc });
  }
  function draw() {
    const S = steps[s], x0 = 17, cw = 58, g = 10;
    ctx.clearRect(0, 0, W, H);

    // 帶 1:nums 陣列
    title(ctx, 'nums(k = ' + K0 + ')', x0, 12);
    const cx = j => x0 + j * (cw + g);
    for (let j = 0; j < N; j++) {
      const x = cx(j), cur = (j === S.l || j === S.r) && !S.done && S.ph;
      const inR = S.ph && j >= S.lo && j <= S.hi;
      const swapped = S.sw && (j === S.l || j === S.r);
      text(ctx, String(j), x + cw / 2, 42, { size: 12, align: 'center', color: cur ? C.red : C.faint, weight: cur ? 700 : 400 });
      let fill = C.cell, tc = C.ink, stroke = C.line;
      if (S.done) { fill = C.okBg; tc = C.okT; stroke = C.ok; }
      else if (swapped) { fill = C.marker; tc = C.markerT; stroke = C.blue; }
      else if (inR) { fill = C.blueBg; tc = C.blueT; stroke = C.blue; }
      if (cur) stroke = C.red;
      rr(ctx, x, 54, cw, 38, 7, { fill, stroke, lw: cur ? 2.6 : 1 });
      text(ctx, String(S.nums[j]), x + cw / 2, 73, { size: 17, align: 'center', color: tc, weight: swapped ? 700 : 400 });
    }
    // 指標 l、r
    if (S.ph && !S.done) {
      if (S.l === S.r) text(ctx, '▲ l = r', cx(S.l) + cw / 2, 114, { size: 14, align: 'center', color: C.ink, weight: 700 });
      else {
        text(ctx, '▲ l', cx(S.l) + cw / 2, 114, { size: 14, align: 'center', color: C.ink, weight: 700 });
        text(ctx, '▲ r', cx(S.r) + cw / 2, 114, { size: 14, align: 'center', color: C.ink, weight: 700 });
      }
    }

    // 帶 2:這一步
    title(ctx, '這一步', x0, 144);
    const y = 164;
    box(x0, y, 82, 'k = ' + S.k, S.kNew ? 'new' : '');
    const hasLR = S.ph || S.done;
    box(x0 + 94, y, 138, S.done ? '三段都反轉完' : (S.ph ? S.ph + ' 反轉 ' + S.lo + '..' + S.hi : '·'), hasLR ? '' : 'todo');
    box(x0 + 244, y, 108, S.ph ? 'l = ' + S.l + ',r = ' + S.r : '·', S.ph ? '' : 'todo');
    box(x0 + 364, y, 102, '交換 ' + S.swaps + ' 次', S.done ? 'ok' : (S.sw ? 'new' : ''));

    // 帶 3:圖例(canvas 上每一種顏色、記號)
    const sq = (fill, stroke, lw) => (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill, stroke, lw: lw || 1 });
    const items = [
      { t: '紅框 = l、r 指的格子', d: sq(C.cell, C.red, 2.2) },
      { t: '藍 = 這次反轉的範圍', d: sq(C.blueBg, C.blue) },
      { t: '黃 = 這一步剛改', d: sq(C.marker, C.blue) },
      { t: '虛線 · = 還沒算出', d: (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.cell, stroke: C.faint, lw: 1.2, dash: [3, 2] }) },
      { t: '綠 = 最後答案', d: sq(C.okBg, C.ok) },
      { t: '▲ = 指標 l、r', d: null }
    ];
    const rows = [items.slice(0, 3), items.slice(3)];
    rows.forEach((row, ri) => {
      const cy = 222 + ri * 28;
      let x = x0;
      row.forEach(it => {
        if (it.d) { it.d(x, cy); x += 20; }
        x += text(ctx, it.t, x, cy, { size: 13, color: C.dim }) + 20;
      });
    });

    lab.innerHTML = '<span class="cue">' + S.cue + '</span><br>' + S.txt;
    stp.textContent = String(s).padStart(2, '0') + ' / ' + (steps.length - 1);
    bPrev.style.opacity = s === 0 ? 0.45 : 1; bNext.style.opacity = s === steps.length - 1 ? 0.45 : 1;
  }
  const go = t => { s = Math.max(0, Math.min(steps.length - 1, t)); draw(); };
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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', 'nums(k = 9)三段都反轉完這一步 ·①②③ 反轉 .. l = r 交換次 紅框、指的格子藍這次反轉的範圍黃這一步剛改虛線還沒算出綠最後答案▲指標 0123456789,').then(fit, fit);
})();
