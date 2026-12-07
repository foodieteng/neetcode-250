/* ============================================================
   p209-exam.js — 209 Minimum Size Subarray Sum · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的寫法產生:
   r 往右,total 加上 nums[r];只要 total 達到 target 就先記錄長度、
   再移出 nums[l]、l 加 1;最後 minL 沒有值就回傳 0。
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
  const NUMS = [2, 3, 1, 2, 4, 3], T = 7, N = NUMS.length;
  const nw = s => '<span class="nw">' + s + '</span>';
  const steps = [];
  let total = 0, minL = null, l = 0, r = -1;
  // kind: start / add / rec / out / end;hit = 紅框的格子;len = 這次記錄的長度
  const push = (o) => steps.push(Object.assign({ total, minL, l, r, hit: -1, len: null, newT: false, newM: false, ans: null }, o));
  push({ kind: 'start', cue: '準備開始',
    txt: nw('target = ' + T) + '。' + nw('total = 0') + '，' + nw('l = 0') + '，minL 還沒有值。' });
  for (r = 0; r < N; r++) {
    total += NUMS[r];
    const reach = total >= T;
    push({ kind: 'add', hit: r, newT: true, cue: nw('r = ' + r) + ' · 加入 ' + nw('nums[' + r + '] = ' + NUMS[r]),
      txt: 'total 變成 <mark>' + total + '</mark>。' + (reach ? total + ' 已達 target，開始記錄、縮左。' : total + ' 還不到 target，r 繼續往右。') });
    while (total >= T) {
      const len = r - l + 1, old = minL;
      minL = old === null ? len : Math.min(old, len);
      const changed = minL !== old;
      push({ kind: 'rec', len, newM: changed, cue: '記錄 ' + nw('l = ' + l) + ' 到 ' + nw('r = ' + r),
        txt: '這段長度是 <mark>' + len + '</mark>，' + (changed ? nw('minL 變成 <mark>' + minL + '</mark>') : nw('minL 還是 <mark>' + minL + '</mark>')) + '。' });
      const out = l;
      total -= NUMS[l]; l++;
      push({ kind: 'out', hit: out, newT: true, cue: '移出 ' + nw('nums[' + out + '] = ' + NUMS[out]),
        txt: 'total 變成 <mark>' + total + '</mark>，l 移到 ' + l + '。' + (total >= T ? total + ' 還是達到 target，繼續記錄。' : total + ' 不到 target，停止縮左。') });
    }
  }
  r = N - 1;
  push({ kind: 'end', ans: minL === null ? 0 : minL, cue: '迴圈結束',
    txt: 'minL 有值，回傳 ' + nw('<mark>' + (minL === null ? 0 : minL) + '</mark>') + '。' });

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 278;
  let s = 0, tm = null;
  function fit() {
    const rc = cv.getBoundingClientRect(), k = rc.width / W, d = window.devicePixelRatio || 1;
    cv.style.height = (H * k) + 'px'; cv.width = rc.width * d; cv.height = H * k * d;
    ctx.setTransform(k * d, 0, 0, k * d, 0, 0);
    if (GP.lockLabel) GP.lockLabel(lab, steps.map(S => '<span class="cue">' + S.cue + '</span><br>' + S.txt));
    draw();
  }
  // st:'todo' = 虛線 + 「·」;'new' = 黃;'ok' = 綠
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
    const S = steps[s], x0 = 22, cw = 66, g = 12;
    ctx.clearRect(0, 0, W, H);

    // 帶 1:nums 陣列、視窗(藍)、紅框、▲ l / ▲ r
    title(ctx, 'nums（target = ' + T + '）', x0, 12);
    const cx = j => x0 + j * (cw + g);
    for (let j = 0; j < N; j++) {
      const x = cx(j), hit = j === S.hit, inW = S.r >= 0 && j >= S.l && j <= S.r;
      text(ctx, String(j), x + cw / 2, 42, { size: 12, align: 'center', color: hit ? C.red : C.faint, weight: hit ? 700 : 400 });
      let fill = C.cell, tc = C.ink, stroke = C.line;
      if (inW) { fill = C.blueBg; tc = C.blueT; stroke = C.blue; }
      if (hit) stroke = C.red;
      rr(ctx, x, 54, cw, 38, 7, { fill, stroke, lw: hit ? 2.6 : 1 });
      text(ctx, String(NUMS[j]), x + cw / 2, 73, { size: 17, align: 'center', color: tc, weight: hit ? 700 : 400 });
    }
    const tri = (j, t) => text(ctx, t, cx(j) + cw / 2, 116, { size: 14, align: 'center', color: C.ink, weight: 700 });
    if (S.r < 0) tri(S.l, '▲ l');
    else if (S.l === S.r) tri(S.l, '▲ l = r');
    else { tri(S.l, '▲ l'); tri(S.r, '▲ r'); }

    // 帶 2:這一步
    title(ctx, '這一步', 17, 148);
    const y = 168, bx = 11;
    box(bx, y, 66, 'r = ' + (S.r < 0 ? '·' : S.r), S.r < 0 ? 'todo' : '');
    box(bx + 76, y, 98, 'total = ' + S.total, S.newT ? 'new' : '');
    box(bx + 184, y, 86, '長度 = ' + (S.len === null ? '·' : S.len), S.len === null ? 'todo' : 'new');
    box(bx + 280, y, 98, 'minL = ' + (S.minL === null ? '·' : S.minL), S.minL === null ? 'todo' : (S.newM ? 'new' : ''));
    box(bx + 388, y, 90, '回傳 = ' + (S.ans === null ? '·' : S.ans), S.ans === null ? 'todo' : 'ok');

    // 帶 3:圖例(canvas 上每一種顏色、記號)
    const sq = (fill, stroke, lw) => (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill, stroke, lw: lw || 1 });
    const items = [
      { t: '紅框 = 剛加入／剛移出', d: sq(C.cell, C.red, 2.2) },
      { t: '藍 = 在視窗裡（l 到 r）', d: sq(C.blueBg, C.blue) },
      { t: '黃 = 剛改的值', d: sq(C.marker, C.blue) },
      { t: '虛線 · = 這一步沒有值', d: (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.cell, stroke: C.faint, lw: 1.2, dash: [3, 2] }) },
      { t: '綠 = 回傳的答案', d: sq(C.okBg, C.ok) },
      { t: '▲ = 指標 l、r', d: null }
    ];
    const rows = [items.slice(0, 3), items.slice(3)];
    rows.forEach((row, ri) => {
      const cy = 230 + ri * 28;
      let x = 17;
      row.forEach(it => {
        if (it.d) { it.d(x, cy); x += 20; }
        x += text(ctx, it.t, x, cy, { size: 13, color: C.dim }) + 20;
      });
    });

    lab.innerHTML = '<span class="cue">' + S.cue + '</span><br>' + S.txt;
    stp.textContent = String(s).padStart(2, '0') + ' / ' + String(steps.length - 1).padStart(2, '0');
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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', 'nums（target = 7）這一步 r total 長度 minL 回傳 · ▲ l = r 紅框剛加入／移出藍在視窗裡（到）黃改的值虛線這一步沒有值綠答案指標、0123456789').then(fit, fit);
})();
