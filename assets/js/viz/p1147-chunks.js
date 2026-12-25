/* ============================================================
   P1147 · Longest Chunked Palindrome Decomposition — 最短相同區塊就切 · viz(方格筆記本主題)
   left 從前往後收字元,right 從後往前收字元;兩個字串相同就切一塊、ans++、清空。
   表格四列:text / left / right / 第幾塊(left 切出來的區塊編號,所以每一塊只數一次)。
   steps[] 照使用者的程式模擬:每個 i 先「加入字元」,再「比較」。

   兩個實例(同一支 JS):
     init('vag', 一般情況 onvolvoon → 5)
     init('vae', edge case abca → 3,中間的 bc 要跨過中線才配對成功)

   版面:寬版 左表格 / 右計算過程 → 圖例 → 階段列;窄版 階段列 → 表格 → 計算過程 → 圖例。
   canvas 高度由 layout(w) 算出(只看寬度);說明區高度用 GP.lockLabel 鎖住。依賴:_gridpaper.js
   ============================================================ */
function init(prefix, input) {
  const canvas = document.getElementById(prefix + '-canvas');
  if (!canvas || !window.GP) return;
  const GP = window.GP, C = GP.C, ctx = canvas.getContext('2d');
  const $ = id => document.getElementById(prefix + '-' + id);
  const stepEl = $('step'), labelEl = $('label');
  const bPrev = $('prev'), bNext = $('next'), bPlay = $('play'), bReset = $('reset');

  const T = input.text, n = T.length, notes = input.notes || {};
  const cue = t => '<span class="gp-cue">' + t + '</span><br>';
  const nw = t => '<span class="gp-nw">' + t + '</span>';

  // ── 模擬(和 code 一模一樣的迴圈)──
  const steps = [], ids = Array(n).fill(0), blocks = [];
  let left = '', right = '', ans = 0, start = 0;       // start:目前這一塊從哪個 index 開始
  const snap = o => steps.push(Object.assign({ i: -1, left, right, start, ans, ids: ids.slice(), blocks: blocks.slice() }, o));
  snap({ phase: 0, text: cue('初始化 · ans = 0') + 'left 和 right 都是空字串。left 從前面收字元，right 從後面收字元。' });
  for (let i = 0; i < n; i++) {
    const a = T[i], b = T[n - 1 - i];
    left += a; right = b + right;
    snap({ phase: 0, i, a, b,
      text: cue(nw('i = ' + i) + ' · 加入字元') + 'left 後面接上 ' + nw('text[' + i + '] = ' + a) + '，right 前面接上 ' + nw('text[' + (n - 1 - i) + '] = ' + b) + '。' + (notes['add' + i] || '') });
    if (left === right) {
      ans++; blocks.push(left); for (let k = start; k <= i; k++) ids[k] = ans;
      snap({ phase: 2, i, a, b, eq: true,
        text: cue(nw('i = ' + i) + ' · 相同，切一塊') + nw('<mark>' + left + ' = ' + right + '</mark>') + '，' + nw('ans = ' + ans) + '，然後清空 left 和 right。' + (notes['cmp' + i] || '') });
      left = ''; right = ''; start = i + 1;
    } else {
      snap({ phase: 1, i, a, b, ne: true,
        text: cue(nw('i = ' + i) + ' · 比較') + nw(left + ' ≠ ' + right) + '，不能切，繼續收下一個字元。' + (notes['cmp' + i] || '') });
    }
  }
  const ANSWER = ans;
  snap({ phase: 3, done: true, text: cue('完成 · ' + nw('答案 = ' + ANSWER)) + 'left 由前往後切出 ' + nw('<mark>' + blocks.join(' | ') + '</mark>') + '，每一塊剛好數一次。' });

  // ── 每一步的膠囊(畫圖和量寬共用)──
  const TAGS = ['加入', '比較', '切好', 'ans'];
  const PH = 34;
  const BLUE = { fill: C.blueBg, stroke: C.blue, color: C.blueT }, GREEN = { fill: C.okBg, stroke: C.ok, color: C.okT }, RED = { fill: C.noBg, stroke: C.no, color: C.noT },
        PLAIN = { fill: C.cell, stroke: C.line }, NONE = { dash: [3, 3], color: C.faint }, YEL = { fill: C.marker, stroke: C.line, color: C.markerT };
  function pillsFor(s) {
    const cmp = s.done ? { t: '全部比完', o: PLAIN } : s.i < 0 ? { t: '還沒開始', o: NONE } : s.eq ? { t: s.left + ' = ' + s.right, o: GREEN } : s.ne ? { t: s.left + ' ≠ ' + s.right, o: RED } : { t: s.left + ' ? ' + s.right, o: PLAIN };
    return [
      s.i < 0 ? [{ t: '沒有', o: NONE }] : [{ t: 'left + ' + s.a, o: YEL }, { t: s.b + ' + right', o: BLUE }],
      [cmp],
      [s.blocks.length ? { t: s.blocks.join(' | '), o: s.done ? GREEN : PLAIN } : { t: '還沒有', o: NONE }],
      [{ t: 'ans = ' + s.ans, o: s.done || s.eq ? GREEN : PLAIN }]];
  }
  const LEGEND = [['cur', '藍框=這一步讀的字元', '藍框=這一步讀的'], ['lb', '黃=在 left 裡', '黃=left'], ['rb', '淺藍=在 right 裡', '淺藍=right'],
                  ['ok', '綠=相同、已切好', '綠=相同、已切'], ['no', '紅=不相同', '紅=不同'], ['todo', '虛線=空的', '虛線=空的']];
  const legendSW = () => 18;
  const PH_LONG = ['加入字元', '比較', 'ans++ 清空', '完成'], PH_SHORT = ['加入', '比較', '切一塊', '完成'], PH_TINY = ['加入', '比較', '切', '完成'];
  const qStr = s => s.done ? '全部掃完' : s.i < 0 ? '還沒開始掃' : 'i = ' + s.i + ' / ' + (n - 1);
  const ROWS = ['text', 'left', 'right', '第幾塊'];

  function layout(w) {
    const L = {};
    L.PAD = w < 420 ? 10 : (w < 760 ? 12 : 24);
    L.small = w < 420;
    L.pSize = L.small ? 13 : 14; L.pGap = L.small ? 7 : 9; L.tSize = L.small ? 13 : 14;
    const measure = () => Math.max(...steps.map(s => Math.max(...pillsFor(s).map(row => row.reduce((a, p) => a + GP.pillW(ctx, p.t, L.pSize), 0) + L.pGap * (row.length - 1)))));
    ctx.font = GP.font(L.tSize);
    L.tagW = Math.ceil(Math.max(...TAGS.map(t => ctx.measureText(t).width))) + 14;
    L.LH = Math.ceil(Math.max(...ROWS.map(t => ctx.measureText(t).width))) + 14;
    const GX = 36, avail = w - 2 * L.PAD;
    L.gap = w < 300 ? 2 : L.small ? 3 : 4;
    const TW = c => n * (c + L.gap) - L.gap;
    let maxRow = measure();
    const band1 = c => L.LH + TW(c) + GX + L.tagW + maxRow;
    const wide = [42, 40, 38, 36].find(c => avail >= band1(c));
    L.narrow = !wide;
    while (L.narrow && maxRow > avail && L.pSize > 11) { L.pSize--; L.pGap = Math.min(L.pGap, 6); maxRow = measure(); }
    if (wide) {
      L.cell = wide; L.contentW = Math.min(avail, Math.max(band1(wide), 560)); L.ox = (w - L.contentW) / 2;
      const bx = L.ox + (L.contentW - band1(wide)) / 2;
      L.titleX = bx; L.gx = bx + L.LH; L.RX = L.gx + TW(wide) + GX; L.inlineTags = true;
    } else {
      L.contentW = avail; L.ox = L.PAD;
      L.cell = Math.max(16, Math.min(42, Math.floor((avail - L.LH + L.gap) / n) - L.gap));
      const tw = L.LH + TW(L.cell); L.gx = L.ox + (avail - tw) / 2 + L.LH; L.titleX = L.ox;
      L.inlineTags = L.tagW + maxRow <= avail;
      L.RX = L.ox + Math.max(0, (avail - (L.inlineTags ? L.tagW + maxRow : maxRow)) / 2);
    }
    L.pitch = L.cell + L.gap; L.rowH = Math.max(L.cell, 30); L.rowP = L.rowH + 6;

    ctx.font = GP.font(15); const headW = ctx.measureText('現在在哪一步').width;
    function band2(y0) {
      L.B2_Y = y0;
      if (!L.narrow) {
        L.qText = { x: L.ox + L.contentW, y: y0, align: 'right' };
        const top = y0 + 42, ansW = 130, bw = (L.contentW - ansW - 14 - 24) / 4;
        ctx.font = GP.font(14); L.labs = Math.max(...PH_LONG.map(t => ctx.measureText(t).width)) + 16 > bw ? PH_SHORT : PH_LONG;
        L.phase = [0, 1, 2, 3].map(i => ({ x: L.ox + i * (bw + 8), y: top, w: bw }));
        L.ans = { x: L.ox + L.contentW - ansW, y: top, w: ansW };
        return top + PH / 2;
      }
      ctx.font = GP.font(14); const ansW = ctx.measureText('答案 ' + ANSWER).width + 24, ansSame = headW + 12 + ansW <= L.contentW;
      L.noHead = !ansSame;
      L.ans = ansSame ? { x: L.ox + L.contentW - ansW, y: y0, w: ansW } : { x: L.ox, y: y0, w: L.contentW };
      const py = y0 + 44, bw = (L.contentW - 18) / 4;
      L.labs = PH_SHORT;
      if (Math.max(...PH_SHORT.map(t => ctx.measureText(t).width)) + 16 > bw) { L.labs = PH_TINY; L.phSize = 13; }
      L.phase = [0, 1, 2, 3].map(i => ({ x: L.ox + i * (bw + 6), y: py, w: bw }));
      L.qText = { x: L.ox, y: py + 36, align: 'left' };
      return py + 44;
    }
    let y0 = 20;
    if (L.narrow) y0 = band2(24) + 36;
    L.HEAD_Y = y0; L.IDX_Y = y0 + 36; L.GY = L.IDX_Y + 22;
    const tableBottom = L.GY + 4 * L.rowP - 6;
    let endY;
    if (!L.narrow) {
      L.panelTitleY = L.HEAD_Y;
      L.rowY = [0, 1, 2, 3].map(k => { const y = L.GY + k * L.rowP + L.rowH / 2; return { tag: y, pill: y }; });
      endY = tableBottom + 34;
    } else {
      L.panelTitleY = tableBottom + 34;
      let y = L.panelTitleY + 36;
      L.rowY = [0, 1, 2, 3].map(() => {
        if (L.inlineTags) { const o = { tag: y, pill: y }; y += L.small ? 34 : 38; return o; }
        const o = { tag: y, pill: y + 28 }; y += 62; return o; });
      endY = y + 8;
    }
    // 圖例:最少行數 → DP 讓最寬那行最窄,每行置中
    L.legendIdx = L.contentW < 380 ? 2 : 1;
    ctx.font = GP.font(13);
    const iw = LEGEND.map(it => legendSW() + 6 + ctx.measureText(it[L.legendIdx]).width), LG = 16;
    let R = 1, cw = 0; iw.forEach((d, i) => { if (i && cw + LG + d > L.contentW) { R++; cw = d; } else cw += (i ? LG : 0) + d; });
    const N = iw.length, segW = (a, b) => iw.slice(a, b).reduce((x, y) => x + y, 0) + LG * (b - a - 1);
    const best = Array.from({ length: R + 1 }, () => Array(N + 1).fill(Infinity)), cut = best.map(r => r.map(() => 0));
    best[0][0] = 0;
    for (let r = 1; r <= R; r++) for (let b = 1; b <= N; b++) for (let a = r - 1; a < b; a++) {
      const sw = segW(a, b); if (sw > L.contentW) continue;
      const v = Math.max(best[r - 1][a], sw); if (v < best[r][b]) { best[r][b] = v; cut[r][b] = a; } }
    L.legendRows = []; for (let r = R, b = N; r > 0; r--) { const a = cut[r][b]; L.legendRows.unshift({ items: [...Array(b - a).keys()].map(q => a + q), w: segW(a, b) }); b = a; }
    L.legendW = iw; L.LG = LG;
    L.LEGEND_Y = endY;
    const lb = L.LEGEND_Y + (R - 1) * 26 + 8;
    L.H = L.narrow ? lb + 18 : band2(lb + 32) + 18;
    return L;
  }

  let step = 0, timer = null, L = null, labelW = -1;
  function fit() {
    const w = canvas.getBoundingClientRect().width || canvas.clientWidth || 620;
    L = layout(w);
    const want = Math.ceil(L.H) + 'px';
    if (canvas.style.height !== want) canvas.style.height = want;
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    const bw = Math.round(w * dpr), bh = Math.round(Math.ceil(L.H) * dpr);
    if (canvas.width !== bw || canvas.height !== bh) { canvas.width = bw; canvas.height = bh; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (labelEl && labelEl.clientWidth !== labelW) { labelW = labelEl.clientWidth; GP.lockLabel(labelEl, steps.map(x => x.text)); }
    return w;
  }

  function drawLegend() {
    L.legendRows.forEach((row, ri) => {
      let x = L.ox + (L.contentW - row.w) / 2; const y = L.LEGEND_Y + ri * 26;
      row.items.forEach(i => {
        const key = LEGEND[i][0], sw = legendSW();
        if (key === 'cur') GP.rr(ctx, x + 1, y - 7, 16, 16, 2, { stroke: C.blue, lw: 2.6 });
        else GP.rr(ctx, x, y - 8, 18, 16, 2, { lb: { fill: C.marker, stroke: C.line }, rb: { fill: C.blueBg, stroke: C.line }, ok: { fill: C.okBg, stroke: C.ok }, no: { fill: C.noBg, stroke: C.no }, todo: { stroke: C.line, dash: [3, 2] } }[key]);
        GP.text(ctx, LEGEND[i][L.legendIdx], x + sw + 6, y + 1, { size: 13, color: C.dim });
        x += L.legendW[i] + L.LG;
      });
    });
  }

  function draw() {
    const w = fit(), s = steps[step];
    GP.clear(ctx, w, L.H);
    const { gx, GY, cell, pitch, rowH, rowP } = L, cx = c => gx + c * pitch + cell / 2;
    const fs = cell < 24 ? 14 : 16;

    // 表格:text / left / right / 第幾塊
    GP.title(ctx, 'text 從兩頭往內收', L.titleX, L.HEAD_Y);
    ROWS.forEach((t, r) => GP.text(ctx, t, gx - 12, GY + r * rowP + rowH / 2 + 1, { size: L.tSize, color: r ? C.dim : C.ink, align: 'right' }));
    const on = s.i >= 0;
    for (let c = 0; c < n; c++) {
      const cur = on && (c === s.i || c === n - 1 - s.i);
      GP.text(ctx, String(c), cx(c), L.IDX_Y + 1, { size: 13, color: cur ? C.blue : C.dim, align: 'center' });
      const inL = on && c >= s.start && c <= s.i, inR = on && c >= n - 1 - s.i && c <= n - 1 - s.start;
      const cells = [{ t: T[c], o: { fill: C.cell, stroke: C.line } },
        inL ? { t: T[c], o: s.eq ? { fill: C.okBg, stroke: C.ok } : { fill: C.marker, stroke: C.line }, col: s.eq ? C.okT : C.markerT } : null,
        inR ? { t: T[c], o: s.eq ? { fill: C.okBg, stroke: C.ok } : { fill: C.blueBg, stroke: C.line }, col: s.eq ? C.okT : C.blueT } : null,
        s.ids[c] ? { t: String(s.ids[c]), o: { fill: C.okBg, stroke: C.ok }, col: C.okT } : null];
      cells.forEach((q, r) => {
        const x = gx + c * pitch, y = GY + r * rowP;
        if (!q) { GP.rr(ctx, x, y, cell, rowH, 2, { stroke: C.line, dash: [4, 3] }); return; }
        GP.rr(ctx, x, y, cell, rowH, 2, q.o);
        if (r === 0 && cur) GP.rr(ctx, x + 1.5, y + 1.5, cell - 3, rowH - 3, 2, { stroke: C.blue, lw: 3 });
        GP.text(ctx, q.t, cx(c), y + rowH / 2 + 1, { size: fs, align: 'center', color: q.col || C.ink });
      });
    }

    // 計算過程
    GP.title(ctx, '這一步怎麼算', L.narrow ? L.ox : L.RX, L.panelTitleY);
    pillsFor(s).forEach((row, i) => {
      const yy = L.rowY[i];
      GP.text(ctx, TAGS[i], L.RX, yy.tag + 1, { size: L.tSize, color: C.dim });
      let x = L.RX + (L.inlineTags ? L.tagW : 0);
      row.forEach(p => { x += GP.pill(ctx, x, yy.pill, p.t, Object.assign({ size: L.pSize }, p.o)) + L.pGap; });
    });

    drawLegend();

    // 階段 + 答案
    if (!L.noHead) GP.title(ctx, '現在在哪一步', L.ox, L.B2_Y);
    GP.text(ctx, qStr(s), L.qText.x, L.qText.y, { size: 14, color: s.i < 0 ? C.faint : C.blue, align: L.qText.align });
    L.labs.forEach((t, i) => {
      const p = L.phase[i], act = s.phase === i;
      GP.rr(ctx, p.x, p.y - PH / 2, p.w, PH, 2, act ? { fill: C.redBg, stroke: C.red, lw: 2 } : { fill: C.cell, stroke: C.line });
      GP.text(ctx, t, p.x + p.w / 2, p.y + 1, { size: L.phSize || 14, color: act ? C.redDark : C.faint, align: 'center' });
    });
    const Ab = L.ans;
    GP.rr(ctx, Ab.x, Ab.y - PH / 2, Ab.w, PH, 2, s.done ? { fill: C.okBg, stroke: C.ok, lw: 2 } : { fill: C.cell, stroke: C.ink, lw: 1.2 });
    GP.text(ctx, '答案 ' + (s.done ? ANSWER : '?'), Ab.x + Ab.w / 2, Ab.y + 1, { size: 14, color: s.done ? C.okT : C.ink, align: 'center' });
  }

  function update() {
    const s = steps[step];
    if (stepEl) stepEl.textContent = String(step).padStart(2, '0') + ' / ' + String(steps.length - 1).padStart(2, '0');
    if (labelEl) labelEl.innerHTML = s.text;
    draw();
  }
  function next() { if (step < steps.length - 1) { step++; update(); } else stop(); }
  function prev() { if (step > 0) { step--; update(); } }
  function reset() { stop(); step = 0; update(); }
  function play() { if (timer) { stop(); return; } if (step >= steps.length - 1) step = 0; bPlay.textContent = 'Pause';
    timer = setInterval(() => { if (step >= steps.length - 1) { stop(); return; } next(); }, 2200); }
  function stop() { if (timer) { clearInterval(timer); timer = null; } if (bPlay) bPlay.textContent = 'Play'; }
  bPrev && bPrev.addEventListener('click', prev); bNext && bNext.addEventListener('click', next);
  bPlay && bPlay.addEventListener('click', play); bReset && bReset.addEventListener('click', reset);
  let lastW = 0;
  const onResize = () => { const w = canvas.getBoundingClientRect().width; if (Math.abs(w - lastW) < 0.5) return; lastW = w; draw(); };
  const relock = () => { labelW = -1; draw(); };
  window.addEventListener('resize', onResize);
  if (window.ResizeObserver) new ResizeObserver(onResize).observe(canvas);
  update();
  GP.ready(relock);
}


// A · 一般情況 · B · Edge case(中間的 bc 跨過中線才相同;錯誤寫法的數字來自窮舉對拍的同一份程式)
init('vag', { text: 'onvolvoon', notes: {
  cmp3: '前半段的 vo 是第 2 塊。', cmp4: '中間的 l 自己配對自己，只數一次。', cmp6: '現在數的是後半段的 vo。' } });
init('vae', { text: 'abca', notes: {
  add2: 'i 已經過了中線，left 讀到右半邊。',
  cmp1: '迴圈只跑一半的話會停在這裡，只得到 1。',
  cmp2: 'bc 整段自己配對自己，算一塊。' } });
