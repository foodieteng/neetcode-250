/* ============================================================
   p347-exam.js — 347 Top K Frequent Elements · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 照 code.html 的解法跑一次產生:① 計數 → ② 分桶 → ③ 由大索引往小收集。
   unordered_map 的走訪順序 JS 無法重現,分桶階段照 g++ 13 / libstdc++ 實測的順序(值 3、2、1)。
   需先載入 _gridpaper.js(window.GP)。
   ============================================================ */
(function () {
  const cv = document.getElementById('ep-viz-canvas');
  if (!cv || !window.GP) return;
  const { C, rr, text, title, pill } = GP;
  const ctx = cv.getContext('2d');
  const $ = id => document.getElementById(id);
  const lab = $('ep-viz-label'), stp = $('ep-viz-step');
  const bReset = $('ep-viz-reset'), bPrev = $('ep-viz-prev'), bPlay = $('ep-viz-play'), bNext = $('ep-viz-next');

  // ---- 模擬 ----
  const NUMS = [1, 1, 1, 2, 2, 3], K = 2, n = NUMS.length;
  const GXX_ORDER = [3, 2, 1];               // g++ / libstdc++ 實測:for (auto const& [val, freq] : counts) 的走訪順序
  const counts = new Map();                  // 依第一次出現的順序顯示
  const buckets = Array.from({ length: n + 1 }, () => []);
  const result = [];
  const steps = [];
  const snap = o => Object.assign({
    phase: -1, x: -1, cntCur: null, cntNew: null, bkCur: -1, bkNew: -1, resNew: -1, done: false,
    cnt: Array.from(counts.entries()), bk: buckets.map(b => b.slice()), res: result.slice()
  }, o);

  steps.push(snap({ cue: '準備開始', txt: 'counts 和 result 都是空的；buckets 有 [0] 到 [6] 共 7 個桶，也都是空的。' }));
  NUMS.forEach((x, xi) => {
    counts.set(x, (counts.get(x) || 0) + 1);
    steps.push(snap({ phase: 0, x: xi, cntNew: x, cue: '① 計數 · nums[' + xi + '] = ' + x,
      txt: '讀到 ' + x + '，<span class="nw">counts[' + x + '] = <mark>' + counts.get(x) + '</mark></span>。' }));
  });
  GXX_ORDER.forEach(val => {
    const freq = counts.get(val);
    buckets[freq].push(val);
    steps.push(snap({ phase: 1, cntCur: val, bkNew: freq, cue: '② 分桶 · 值 ' + val,
      txt: '值 ' + val + ' 出現 ' + freq + ' 次 → 放進 <span class="nw">buckets[' + freq + ']</span>。走訪 counts 的順序是 g++/libstdc++ 的實測結果。' }));
  });
  for (let i = n; i >= 0 && result.length < K; --i) {
    if (buckets[i].length === 0) {
      steps.push(snap({ phase: 2, bkCur: i, cue: '③ 收集 · i = ' + i, txt: 'buckets[' + i + '] 是空的，i 往下走。' }));
      continue;
    }
    for (const num of buckets[i]) {
      result.push(num);
      steps.push(snap({ phase: 2, bkCur: i, resNew: result.length - 1, cue: '③ 收集 · i = ' + i,
        txt: 'buckets[' + i + '] 有值 ' + num + ' → 放進 result，<span class="nw">result = <mark>[' + result.join(', ') + ']</mark></span>。' }));
      if (result.length === K) break;
    }
  }
  steps.push(snap({ phase: 3, done: true, cue: '④ 回傳', txt: '回傳 <span class="nw">result = <mark>[' + result.join(', ') + ']</mark></span>。' }));

  const collectedAt = steps.map(S => new Set(S.res));   // 已收進 result 的值

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 312;
  const PHASES = ['計數', '分桶', '收集', '回傳'];
  const LEGEND = [
    { k: 'red', t: '紅 = 正在處理' }, { k: 'mk', t: '黃 = 這一步寫入' }, { k: 'blue', t: '藍 = 已收進 result' },
    { k: 'ok', t: '綠 = 回傳的 result' }, { k: 'dash', t: '虛線 = 空' }, { k: 'gray', t: '灰框 = 不在這一步' }
  ];
  let s = 0, tm = null;
  const html = S => '<span class="cue">' + S.cue + '</span><br>' + S.txt;
  function fit() {
    const r = cv.getBoundingClientRect(), k = r.width / W, d = window.devicePixelRatio || 1;
    cv.style.height = (H * k) + 'px'; cv.width = r.width * d; cv.height = H * k * d;
    ctx.setTransform(k * d, 0, 0, k * d, 0, 0);
    if (GP.lockLabel) GP.lockLabel(lab, steps.map(html));
    draw();
  }
  // 格子樣式:kind = red / mk / blue / ok / gray,dash = 空
  function sty(kind, dash) {
    const m = {
      red:  { fill: C.redBg, stroke: C.red, lw: 2.4, tc: C.redDark },
      mk:   { fill: C.marker, stroke: C.line2, lw: 1.4, tc: C.markerT },
      blue: { fill: C.blueBg, stroke: C.blue, lw: 1.6, tc: C.blueT },
      ok:   { fill: C.okBg, stroke: C.ok, lw: 2, tc: C.okT },
      gray: { fill: C.cell, stroke: C.line, lw: 1, tc: C.ink }
    }[kind];
    return Object.assign({}, m, dash ? { dash: [4, 3], tc: C.faint } : {});
  }
  function box(x, y, w, h, t, kind, dash, size) {
    const o = sty(kind, dash);
    rr(ctx, x, y, w, h, 7, { fill: o.fill, stroke: o.stroke, lw: o.lw, dash: o.dash });
    text(ctx, t, x + w / 2, y + h / 2 + 1, { size: size || 16, align: 'center', color: o.tc, weight: kind === 'gray' || dash ? 400 : 700 });
  }
  function draw() {
    const S = steps[s], got = collectedAt[s];
    ctx.clearRect(0, 0, W, H);

    // 帶 1 左:nums
    title(ctx, 'nums', 8, 10);
    NUMS.forEach((v, i) => box(8 + i * 52, 30, 44, 36, String(v), i === S.x ? 'red' : 'gray', false));
    // 帶 1 右:result(k = 2)
    title(ctx, 'result（k = ' + K + '）', 340, 10);
    for (let j = 0; j < K; j++) {
      const has = j < S.res.length;
      const kind = !has ? 'gray' : S.done ? 'ok' : j === S.resNew ? 'mk' : 'blue';
      box(340 + j * 60, 30, 52, 36, has ? String(S.res[j]) : '·', kind, !has);
    }

    // 帶 2 左:counts
    title(ctx, 'counts（值 → 次數）', 8, 88);
    for (let j = 0; j < 3; j++) {
      const e = S.cnt[j];
      if (!e) { box(8 + j * 82, 108, 74, 34, '·', 'gray', true, 15); continue; }
      const kind = e[0] === S.cntNew ? 'mk' : e[0] === S.cntCur ? 'red' : 'gray';
      box(8 + j * 82, 108, 74, 34, e[0] + ' → ' + e[1], kind, false, 15);
    }
    // 帶 2 右:現在在哪一步
    title(ctx, '現在在哪一步', 270, 88);
    let px = 270;
    PHASES.forEach((p, i) => {
      const on = i === S.phase;
      px += pill(ctx, px, 125, p, { fill: on ? C.redBg : C.cell, stroke: on ? C.red : C.line, lw: on ? 2 : 1, color: on ? C.redDark : C.dim }) + 6;
    });

    // 帶 3:buckets
    title(ctx, 'buckets', 8, 166);
    S.bk.forEach((b, i) => {
      const x = 8 + i * 68, empty = b.length === 0;
      let kind = 'gray';
      if (i === S.bkCur) kind = 'red';
      else if (i === S.bkNew) kind = 'mk';
      else if (!empty && b.every(v => got.has(v))) kind = 'blue';
      box(x, 186, 60, 40, empty ? '·' : b.join(', '), kind, empty, 16);
      text(ctx, '[' + i + ']', x + 30, 240, { size: 12, align: 'center', color: C.dim });
    });

    // 圖例(兩列,置中)
    ctx.font = GP.font(13);
    const items = LEGEND.map(L => ({ L, w: 20 + ctx.measureText(L.t).width }));
    const rows = [items.slice(0, 3), items.slice(3)];
    rows.forEach((row, ri) => {
      const tot = row.reduce((a, it) => a + it.w, 0) + (row.length - 1) * 16;
      let x = (W - tot) / 2; const y = 270 + ri * 26;
      row.forEach(it => {
        const o = it.L.k === 'dash' ? sty('gray', true) : sty(it.L.k, false);
        rr(ctx, x, y - 7, 14, 14, 3, { fill: it.L.k === 'dash' ? null : o.fill, stroke: o.stroke, lw: Math.min(o.lw, 2), dash: o.dash });
        text(ctx, it.L.t, x + 20, y + 1, { size: 13, color: C.dim });
        x += it.w + 16;
      });
    });

    lab.innerHTML = html(S);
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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', 'nums result counts buckets 值次數現在在哪一步計數分桶收集回傳紅黃藍綠虛線灰框正在處理這一步寫入已收進空不在 0123456789[]→·').then(fit, fit);
})();
