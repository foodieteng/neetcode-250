/* ============================================================
   p49-exam.js — 49 Group Anagrams · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的寫法產生:每個字算出 key,
   用 key 找 group 裡的桶;最後走訪 group 收集答案。
   收集順序是 g++/libstdc++ unordered_map 的實測走訪順序(PHASE A 實測),
   不是通則;JS 的 Map 沒有這個順序,所以寫死在 COLLECT。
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

  // ---- 模擬(與 code.html 第 1 節的寫法同一套邏輯) ----
  const STRS = ['eat', 'tea', 'tan', 'ate', 'nat', 'bat'];
  const COLLECT = ['abt', 'ant', 'aet'];   // g++ 13 / libstdc++ 實測的 unordered_map 走訪順序
  const group = new Map();                 // 只用來記「建立順序」,畫圖時一個桶一列
  const snap = () => Array.from(group, ([k, v]) => ({ key: k, words: v.slice() }));
  const steps = [];
  steps.push({ wi: -1, key: null, isNew: null, buckets: [], cue: '準備開始',
    txt: 'group 是空的 hash map。按「下一步」，一次處理 strs 的一個字。' });
  STRS.forEach((w, wi) => {
    const key = w.split('').sort().join('');
    const isNew = !group.has(key);
    if (isNew) group.set(key, []);
    group.get(key).push(w);
    const cue = '第 ' + (wi + 1) + ' 個字 · ' + w;
    const txt = w + ' 的 key 是 ' + key + '，' +
      (isNew ? 'group 裡還沒有這個 key，新建一個桶。' : 'group 裡已經有這個 key，不新建桶。') +
      '<span class="nw">現在共有 <mark>' + group.size + '</mark> 個桶。</span>';
    steps.push({ wi, key, isNew, buckets: snap(), cue, txt });
  });
  const order = COLLECT.slice();
  steps.push({ wi: -1, key: null, isNew: null, buckets: snap(), collect: true, cue: '收集',
    txt: '走訪 group，每個桶收成 ans 的一組，<span class="nw">共 <mark>' + group.size + '</mark> 組。</span>' +
      'ans[0]～ans[2] 是 g++/libstdc++ 實測的走訪順序；題目接受任何順序。' });

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 400;
  const CW = 74, GAP = 8;
  let s = 0, tm = null;
  function fit() {
    const r = cv.getBoundingClientRect(), k = r.width / W, d = window.devicePixelRatio || 1;
    cv.style.height = (H * k) + 'px'; cv.width = r.width * d; cv.height = H * k * d;
    ctx.setTransform(k * d, 0, 0, k * d, 0, 0);
    if (GP.lockLabel) GP.lockLabel(lab, steps.map(S => '<span class="cue">' + S.cue + '</span><br>' + S.txt));
    draw();
  }
  // 一格:kind = 'red' | 'blue' | 'mark' | 'ok' | ''
  function cell(x, y, v, kind) {
    const sty = {
      red: { fill: C.redBg, stroke: C.red, lw: 2.4, tc: '#992424' },
      blue: { fill: C.blueBg, stroke: C.blue, lw: 2.4, tc: C.blueT },
      mark: { fill: C.marker, stroke: C.amber, lw: 2, tc: C.markerT },
      ok: { fill: C.okBg, stroke: C.ok, lw: 2, tc: C.okT },
      '': { fill: C.cell, stroke: C.line, lw: 1, tc: C.ink }
    }[kind || ''];
    rr(ctx, x, y, CW, 36, 7, { fill: sty.fill, stroke: sty.stroke, lw: sty.lw });
    text(ctx, v, x + CW / 2, y + 18, { size: 16, align: 'center', weight: kind ? 700 : 400, color: sty.tc });
  }
  function draw() {
    const S = steps[s];
    ctx.clearRect(0, 0, W, H);

    // 帶 1:strs
    title(ctx, 'strs', 8, 12);
    STRS.forEach((w, k) => cell(8 + k * (CW + GAP), 32, w, k === S.wi ? 'red' : ''));

    // 帶 2:這一步的字和 key
    title(ctx, '這一步', 8, 96);
    if (S.wi >= 0) {
      cell(8, 116, STRS[S.wi], 'red');
      text(ctx, '→ key →', 8 + CW + 12, 134, { size: 14, color: C.dim });
      cell(8 + CW + 78, 116, S.key, 'blue');
      text(ctx, S.isNew ? '新建一個桶' : '桶已存在', 8 + 2 * CW + 96, 134, { size: 15, color: C.ink });
    } else {
      text(ctx, S.collect ? '走訪 group，把每個桶收進 ans' : '（還沒開始）', 8, 134, { size: 15, color: C.dim });
    }

    // 帶 3:group(hash map),一個桶一列
    title(ctx, 'group（hash map）', 8, 180);
    if (!S.buckets.length) text(ctx, '（還沒有任何桶）', 8, 218, { size: 15, color: C.dim });
    S.buckets.forEach((b, r) => {
      const y = 200 + r * 46, hit = b.key === S.key;
      cell(8, y, b.key, hit ? 'blue' : '');
      text(ctx, '：', 8 + CW + 6, y + 18, { size: 16, color: C.dim });
      b.words.forEach((w, k) => {
        const fresh = hit && k === b.words.length - 1;
        cell(100 + k * (CW + GAP), y, w, S.collect ? 'ok' : (fresh ? 'mark' : ''));
      });
      if (S.collect) text(ctx, 'ans[' + order.indexOf(b.key) + ']', 100 + 3 * (CW + GAP) + 6, y + 18, { size: 15, weight: 700, color: C.okT });
    });

    // 圖例
    const lg = [[C.redBg, C.red, '紅 = 目前處理的字'], [C.blueBg, C.blue, '藍 = 這一步用到的 key'],
      [C.marker, C.amber, '黃 = 這一步剛加進桶的字'], [C.okBg, C.ok, '綠 = 收進 ans 的組']];
    lg.forEach(([f, st, t], i) => {
      const x = 8 + (i % 2) * 250, y = 362 + Math.floor(i / 2) * 24;
      rr(ctx, x, y - 7, 14, 14, 3, { fill: f, stroke: st, lw: 1.4 });
      text(ctx, t, x + 22, y, { size: 13, color: C.dim });
    });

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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', 'strs 這一步 group（hash map）→ key 新建一個桶已存在走訪把每個收進 ans 還沒開始有任何：紅藍黃綠 = 目前處理的字用到剛加組 eatnbo[]0123').then(fit, fit);
})();
