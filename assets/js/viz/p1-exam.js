/* ============================================================
   p1-exam.js — 1 Two Sum · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的一遍雜湊寫法產生:
   每個 i 先算 comple、查 seen.count(comple)(① 先查),查不到才 seen[nums[i]] = i(② 再存)。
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
  const M = '−';   // 減號一律用 U+2212

  // ---- 模擬(與 code.html 第 1 節的寫法同一套邏輯) ----
  const NUMS = [3, 2, 4], TARGET = 6;
  const seen = new Map();          // 值 → 索引,保留存入順序
  const steps = [];
  const snap = () => Array.from(seen, ([k, v]) => [k, v]);
  steps.push({ i: -1, phase: '', comple: null, cnt: null, seen: snap(), fresh: null, hit: null, ans: null,
    cue: '準備開始', txt: 'seen 是空的。每個 i 先算補數、查 seen，查不到才把自己存進去。' });
  for (let i = 0; i < NUMS.length; i++) {
    const comple = TARGET - NUMS[i];
    const cnt = seen.has(comple) ? 1 : 0;
    const eq = 'comple = ' + TARGET + ' ' + M + ' ' + NUMS[i] + ' = ';
    if (cnt) {
      const ans = [seen.get(comple), i];
      steps.push({ i, phase: 'q', comple, cnt, seen: snap(), fresh: null, hit: comple, ans,
        cue: 'i = ' + i + ' · ① 先查', txt: '<span class="nw">' + eq + '<mark>' + comple + '</mark></span>，<span class="nw">count(' + comple + ') = 1</span>，查到了 → 回傳 <span class="nw">{seen[' + comple + '], ' + i + '} = <mark>[' + ans.join(', ') + ']</mark></span>。' });
      break;
    }
    const self = comple === NUMS[i] ? '，剛好等於自己' : '';
    const inside = seen.size ? 'seen 裡只有 ' + Array.from(seen.keys()).join('、') : 'seen 還是空的';
    steps.push({ i, phase: 'q', comple, cnt, seen: snap(), fresh: null, hit: null, ans: null,
      cue: 'i = ' + i + ' · ① 先查', txt: '<span class="nw">' + eq + '<mark>' + comple + '</mark></span>' + self + '。' + inside + '，<span class="nw">count(' + comple + ') = 0</span>，查不到。' });
    seen.set(NUMS[i], i);
    steps.push({ i, phase: 's', comple, cnt, seen: snap(), fresh: NUMS[i], hit: null, ans: null,
      cue: 'i = ' + i + ' · ② 再存', txt: '查不到，把自己存進去：<span class="nw">seen[' + NUMS[i] + '] = <mark>' + i + '</mark></span>。現在 seen 有 ' + seen.size + ' 個 key。' });
  }

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 280;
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
    const inSeen = new Set(S.seen.map(e => e[1]));
    const partner = S.ans ? S.ans[0] : -1;

    // 帶 1:nums 與回傳
    title(ctx, 'nums(target = ' + TARGET + ')', 8, 12);
    NUMS.forEach((v, k) => {
      const x = 8 + k * 62, y = 34;
      let fill = C.cell, stroke = C.line, tc = C.ink, lw = 1;
      if (k === S.i) { fill = C.redBg; stroke = C.red; tc = '#992424'; lw = 2.6; }
      else if (k === partner) { fill = C.okBg; stroke = C.ok; tc = C.okT; lw = 2; }
      else if (inSeen.has(k)) { fill = C.blueBg; stroke = C.blue; tc = C.blueT; lw = 1.6; }
      rr(ctx, x, y, 52, 40, 7, { fill, stroke, lw });
      text(ctx, String(v), x + 26, y + 20, { size: 17, align: 'center', weight: k === S.i ? 700 : 400, color: tc });
      text(ctx, 'i = ' + k, x + 26, y + 54, { size: 12, align: 'center', color: C.dim });
    });
    title(ctx, '回傳', 300, 12);
    const done = !!S.ans;
    rr(ctx, 300, 34, 192, 40, 8, { fill: done ? C.okBg : C.cell, stroke: done ? C.ok : C.line, lw: done ? 2 : 1, dash: done ? null : [5, 4] });
    text(ctx, done ? '[' + S.ans.join(', ') + ']' : '·', 396, 54, { size: 17, align: 'center', weight: done ? 700 : 400, color: done ? C.okT : C.faint });

    // 帶 2:這一步算的補數與查詢
    title(ctx, '這一步', 8, 112);
    const has = S.comple !== null;
    rr(ctx, 8, 134, 214, 36, 8, { fill: C.cell, stroke: C.line, lw: 1 });
    text(ctx, has ? 'comple = ' + TARGET + ' ' + M + ' ' + NUMS[S.i] + ' = ' + S.comple : 'comple = ·', 115, 152, { size: 15, align: 'center' });
    const hit = S.cnt === 1;
    rr(ctx, 236, 134, 160, 36, 8, { fill: hit ? C.okBg : C.cell, stroke: hit ? C.ok : C.line, lw: hit ? 2 : 1 });
    text(ctx, has ? 'count(' + S.comple + ') = ' + S.cnt : 'count = ·', 316, 152, { size: 15, align: 'center', color: hit ? C.okT : C.ink });
    text(ctx, S.phase === 's' ? '→ 存自己' : (S.phase === 'q' ? (hit ? '→ 回傳' : '→ 查不到') : ''), 408, 152, { size: 13, color: C.dim });

    // 帶 3:seen(值 → 索引)
    title(ctx, 'seen(值 → 索引)', 8, 192);
    if (!S.seen.length) {
      rr(ctx, 8, 214, 76, 36, 8, { stroke: C.line, lw: 1.2, dash: [5, 4] });
      text(ctx, '空', 46, 232, { size: 15, align: 'center', color: C.faint });
    }
    S.seen.forEach(([key, idx], k) => {
      const x = 8 + k * 88, fresh = key === S.fresh, got = key === S.hit;
      const fill = got ? C.okBg : (fresh ? C.marker : C.blueBg);
      const stroke = got ? C.ok : (fresh ? C.line2 : C.blue);
      const tc = got ? C.okT : (fresh ? C.markerT : C.blueT);
      rr(ctx, x, 214, 78, 36, 8, { fill, stroke, lw: got || fresh ? 2 : 1.4 });
      text(ctx, key + ' → ' + idx, x + 39, 232, { size: 16, align: 'center', weight: got || fresh ? 700 : 400, color: tc });
    });

    text(ctx, '紅 = 目前的 i　藍 = 已存進 seen　黃 = 這一步剛存入　綠 = 查到的補數、回傳　虛線 = 空', 8, 270, { size: 12, color: C.dim });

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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', 'nums(target = 6)回傳這一步 comple count seen(值 → 索引)空存自己查不到紅藍黃綠虛線目前的已存進剛存入到補數 0123456789[]·−→').then(fit, fit);
})();
