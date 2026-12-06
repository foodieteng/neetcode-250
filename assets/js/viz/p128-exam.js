/* ============================================================
   p128-exam.js — 128 Longest Consecutive Sequence · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的寫法產生:
   for (s : seen):count(s-1) 為真就 continue;否則 while (count(s)) { s++; curL++; },
   最後 maxL = max(maxL, curL)。範例 [100,4,200,1,3,2](和 PHASE A 的 Trace 相同)。
   unordered_set 的遍歷順序取自 g++(libstdc++)實測:2, 3, 1, 200, 4, 100。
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
  const NUMS = [100, 4, 200, 1, 3, 2];
  const ORDER = [2, 3, 1, 200, 4, 100];          // g++ 實測的 for (int s : seen) 順序
  const seen = new Set(NUMS);
  if (ORDER.length !== seen.size || !ORDER.every(v => seen.has(v))) throw new Error('ORDER 必須是 seen 的排列');
  const has = v => (seen.has(v) ? 1 : 0);
  const M = v => (v < 0 ? '−' + (-v) : String(v));    // 負數用 U+2212
  const nw = t => '<span class="nw">' + t + '</span>';

  const steps = [];
  const kind = ORDER.map(() => null);           // 'skip' | 'start' | null(還沒輪到)
  let maxL = 0, total = 0;
  const snap = o => Object.assign({ kind: kind.slice(), maxL, total }, o);
  steps.push(snap({ cur: -1, guard: null, curL: null, walk: [], fail: null, ret: false, cue: '準備開始',
    txt: 'seen 去重後有 <mark>' + seen.size + '</mark> 個數。for 迴圈照 g++ 實際的順序走:' + ORDER.join('、') + '。' }));
  ORDER.forEach((s0, k) => {
    const g = has(s0 - 1);
    if (g) {
      kind[k] = 'skip';
      steps.push(snap({ cur: k, guard: { v: s0 - 1, c: g }, curL: null, walk: [], fail: null, ret: false,
        cue: 's = ' + M(s0) + ' · 守衛',
        txt: nw('count(' + M(s0 - 1) + ') = 1') + ',左邊的 ' + M(s0 - 1) + ' 在集合裡,' + M(s0) + ' 不是起點 → <mark>跳過</mark>。' }));
      return;
    }
    kind[k] = 'start';
    let s = s0, curL = 0;
    const walk = [];
    steps.push(snap({ cur: k, guard: { v: s0 - 1, c: g }, curL, walk: [], fail: null, ret: false,
      cue: 's = ' + M(s0) + ' · 守衛',
      txt: nw('count(' + M(s0 - 1) + ') = 0') + ',' + M(s0) + ' 是一段的最左端 → <mark>起點</mark>,' + nw('curL = 0') + '。' }));
    while (has(s)) {
      walk.push(s); s++; curL++; total++;
      steps.push(snap({ cur: k, guard: { v: s0 - 1, c: g }, curL, walk: walk.slice(), fail: null, ret: false,
        cue: '起點 ' + M(s0) + ' · while 第 ' + curL + ' 圈',
        txt: nw('count(' + M(s - 1) + ') = 1') + ' → s++、curL++,' + nw('curL = <mark>' + curL + '</mark>') + '。' }));
    }
    const before = maxL;
    maxL = Math.max(maxL, curL);
    steps.push(snap({ cur: k, guard: { v: s0 - 1, c: g }, curL, walk: walk.slice(), fail: s, ret: false,
      cue: '起點 ' + M(s0) + ' · while 結束',
      txt: nw('count(' + M(s) + ') = 0') + ',while 停下。' + nw('maxL = max(' + before + ', ' + curL + ') = <mark>' + maxL + '</mark>') + '。' }));
  });
  steps.push(snap({ cur: -1, guard: null, curL: null, walk: [], fail: null, ret: true, cue: '迴圈結束',
    txt: 'for 迴圈走完,' + nw('return maxL = <mark>' + maxL + '</mark>') + '。看一下 while 累計停在多少。' }));

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 340;
  const CW = 62, STEP = 78, X0 = 8;
  let s = 0, tm = null;
  function fit() {
    const r = cv.getBoundingClientRect(), k = r.width / W, d = window.devicePixelRatio || 1;
    cv.style.height = (H * k) + 'px'; cv.width = r.width * d; cv.height = H * k * d;
    ctx.setTransform(k * d, 0, 0, k * d, 0, 0);
    if (GP.lockLabel) GP.lockLabel(lab, steps.map(S => '<span class="cue">' + S.cue + '</span><br>' + S.txt));
    draw();
  }
  const SKIP = { fill: 'rgba(180,178,169,0.28)', stroke: C.line, tc: C.faint };   // 灰 = 跳過
  function draw() {
    const S = steps[s];
    ctx.clearRect(0, 0, W, H);

    // 帶 1:seen 依 for 迴圈的順序(紅框 = 目前的 s;藍 = 起點;灰 = 跳過;白 = 還沒輪到)
    title(ctx, 'seen(for 迴圈實際的順序)', X0, 10);
    ORDER.forEach((v, k) => {
      const x = X0 + k * STEP, cur = k === S.cur, kd = S.kind[k];
      let fill = C.cell, stroke = C.line, tc = C.ink, lw = 1;
      if (kd === 'start') { fill = C.blueBg; stroke = C.blue; tc = C.blueT; lw = 1.4; }
      if (kd === 'skip') { fill = SKIP.fill; stroke = SKIP.stroke; tc = SKIP.tc; }
      if (cur) { stroke = C.red; lw = 2.6; }
      rr(ctx, x, 32, CW, 40, 7, { fill, stroke, lw });
      text(ctx, M(v), x + CW / 2, 52, { size: 17, align: 'center', weight: cur ? 700 : 400, color: tc });
      const tag = kd === 'start' ? '起點' : kd === 'skip' ? '跳過' : '·';
      text(ctx, tag, x + CW / 2, 86, { size: 13, align: 'center',
        color: kd === 'start' ? C.blue : kd === 'skip' ? C.dim : C.faint });
    });

    // 帶 2:while 往右數(黃 = count 為真、被 while 走過;虛線 = 查不到,while 停)
    title(ctx, 'while 往右數', X0, 118);
    const slots = S.walk.length + (S.fail !== null ? 1 : 0);
    if (!slots) {
      const msg = S.ret ? '全部查完' : S.cur < 0 ? '還沒開始' : (S.guard.c === 0 ? '起點,準備往右數' : '這一個 s 不往右數');
      text(ctx, msg, X0 + 130, 118, { size: 13, color: C.faint });
    }
    S.walk.forEach((v, k) => {
      const x = X0 + k * STEP, last = k === S.walk.length - 1 && S.fail === null;
      rr(ctx, x, 140, CW, 40, 7, { fill: C.marker, stroke: C.amber, lw: last ? 2.4 : 1.2 });
      text(ctx, M(v), x + CW / 2, 160, { size: 17, align: 'center', weight: last ? 700 : 400, color: C.markerT });
      text(ctx, 'count = 1', x + CW / 2, 194, { size: 12, align: 'center', color: C.dim });
    });
    if (S.fail !== null) {
      const x = X0 + S.walk.length * STEP;
      rr(ctx, x, 140, CW, 40, 7, { stroke: C.line, lw: 1.4, dash: [5, 3] });
      text(ctx, M(S.fail) + '?', x + CW / 2, 160, { size: 16, align: 'center', color: C.faint });
      text(ctx, 'count = 0', x + CW / 2, 194, { size: 12, align: 'center', color: C.dim });
    }

    // 帶 3:變數(純文字,不加底色;只有回傳時 maxL 加綠底)。守衛的結果寫在帶 1 標題列右邊
    const G = S.guard;
    text(ctx, G ? '守衛 count(' + M(G.v) + ') = ' + G.c : '守衛 = ·', W - 8, 10, { size: 14, align: 'right', color: C.ink });
    title(ctx, '變數', X0, 226);
    text(ctx, 'while 累計 = ' + S.total, X0 + 46, 226, { size: 14, color: C.ink });
    text(ctx, 'curL = ' + (S.curL === null ? '·' : S.curL), X0 + 190, 226, { size: 14, color: C.ink });
    if (S.ret) rr(ctx, X0 + 280, 212, 80, 28, 8, { fill: C.okBg, stroke: C.ok, lw: 2 });
    text(ctx, 'maxL = ' + S.maxL, X0 + 320, 226, { size: 14, align: 'center', weight: S.ret ? 700 : 400, color: S.ret ? C.okT : C.ink });

    // 帶 4:圖例(canvas 上每一種顏色都在這裡)
    ctx.strokeStyle = C.line; ctx.lineWidth = 1; ctx.setLineDash([4, 3]);
    ctx.beginPath(); ctx.moveTo(X0, 254); ctx.lineTo(W - 8, 254); ctx.stroke(); ctx.setLineDash([]);
    const key = (x, y, o, t) => { rr(ctx, x, y - 8, 16, 16, 4, o); text(ctx, t, x + 22, y, { size: 13, color: C.dim }); };
    key(X0, 272, { stroke: C.red, lw: 2.4 }, '紅框 = 目前的 s');
    key(170, 272, { fill: C.blueBg, stroke: C.blue, lw: 1.4 }, '藍 = 起點');
    key(320, 272, { fill: SKIP.fill, stroke: SKIP.stroke, lw: 1 }, '灰 = 跳過');
    key(X0, 298, { fill: C.cell, stroke: C.line, lw: 1 }, '白 = 還沒輪到');
    key(170, 298, { fill: C.marker, stroke: C.amber, lw: 1.6 }, '黃 = while 走過');
    key(320, 298, { stroke: C.line, lw: 1.4, dash: [5, 3] }, '虛線 = 查不到');
    key(X0, 324, { fill: C.okBg, stroke: C.ok, lw: 2 }, '綠 = 回傳 maxL');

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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', '變數 seen(for 迴圈實際的順序)while 往右數起點跳過全部查完準備這一個不守衛累計紅框目前的藍灰白還沒輪到黃走過虛線查不到綠回傳 count curL maxL 0123456789?·−').then(fit, fit);
})();
