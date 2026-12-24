/* ============================================================
   P1131 · Maximum of Absolute Value Expression — 枚舉正負號 · viz(方格筆記本主題)
   |a_i−a_j| + |b_i−b_j| + |i−j| 的最大值 = 四組符號 (s1, s2) 各自的 max(val) − min(val) 取最大,
   val = s1·arr1[i] + s2·arr2[i] + i(index 的符號固定為正)。
   steps[] 照使用者的程式模擬:s1、s2 依序 −1、+1;每組重設 mn / mx → 掃一遍 → ans = max(ans, mx − mn)。

   兩個實例(同一支 JS):
     init('vag', 一般情況 官方範例 1 → 13,答案在最後一組 ++)
     init('vae', edge case [1,0] / [1,0] → 3,答案只出現在第一組 −−)

   版面:寬版 左表格 / 右計算過程 → 數線 → 圖例 → 階段列;窄版 階段列 → 表格 → 計算過程 → 數線 → 圖例。
   canvas 高度由 layout(w) 算出(只看寬度);說明區高度用 GP.lockLabel 鎖住。依賴:_gridpaper.js
   ============================================================ */
function init(prefix, input) {
  const canvas = document.getElementById(prefix + '-canvas');
  if (!canvas || !window.GP) return;
  const GP = window.GP, C = GP.C, ctx = canvas.getContext('2d');
  const $ = id => document.getElementById(prefix + '-' + id);
  const stepEl = $('step'), labelEl = $('label');
  const bPrev = $('prev'), bNext = $('next'), bPlay = $('play'), bReset = $('reset');

  const A = input.arr1, B = input.arr2, n = A.length;
  const num = v => String(v).replace('-', '−');
  const par = v => v < 0 ? '(' + num(v) + ')' : num(v);
  const sg = s => s < 0 ? '−' : '+';
  const one = s => sg(s) + '1';
  const cue = t => '<span class="gp-cue">' + t + '</span><br>';
  const nw = t => '<span class="gp-nw">' + t + '</span>';
  const expr = (s1, s2, i) => (s1 < 0 ? '−' : '') + par(A[i]) + (s2 < 0 ? ' − ' : ' + ') + par(B[i]) + ' + ' + i;

  // ── 模擬(和 code 一模一樣的迴圈)──
  const steps = [], GROUPS = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  const diffs = [null, null, null, null];
  let ans = 0, best = null;
  const snap = o => steps.push(Object.assign({ diffs: diffs.slice(), ans }, o));
  snap({ phase: 0, g: -1, vals: Array(n).fill(null), mn: null, mx: null,
    text: cue('初始化 · ans = 0') + 'index 的符號固定為正，剩下 s1、s2 兩個符號，一共 <mark>4</mark> 組。每一組都掃一遍陣列。' });
  GROUPS.forEach(([s1, s2], g) => {
    const vals = Array(n).fill(null), name = nw('s1 = ' + one(s1)) + ' · ' + nw('s2 = ' + one(s2));
    let mn = null, mx = null;
    const note = (input.notes || {})['reset' + g] || '';
    snap({ phase: 0, g, s1, s2, vals: vals.slice(), mn, mx, fresh: true,
      text: cue(name) + '第 ' + (g + 1) + ' 組。' + nw('mn = INT_MAX') + '、' + nw('mx = INT_MIN') + '，重新開始。' + note });
    for (let i = 0; i < n; i++) {
      const v = s1 * A[i] + s2 * B[i] + i, dn = mn === null || v < mn, dx = mx === null || v > mx;
      vals[i] = v; if (dn) mn = v; if (dx) mx = v;
      const what = dn && dx ? '第一個值，mn 和 mx 都是 ' + num(v) + '。' : dn ? 'mn 變小，改成 ' + num(v) + '。' : dx ? 'mx 變大，改成 ' + num(v) + '。' : 'mn 和 mx 都不變。';
      snap({ phase: 1, g, s1, s2, i, vals: vals.slice(), mn, mx, dn, dx, formula: 'val = ' + expr(s1, s2, i) + ' = ' + num(v),
        text: cue(name + ' · ' + nw('i = ' + i)) + nw('val = ' + expr(s1, s2, i) + ' = <mark>' + num(v) + '</mark>') + '。' + what });
    }
    const d = mx - mn, old = ans;
    diffs[g] = d; ans = Math.max(ans, d);
    if (d > old) best = { g, s1, s2, vals: vals.slice(), mn, mx, p: vals.indexOf(mx), q: vals.indexOf(mn) };
    snap({ phase: 2, g, s1, s2, vals: vals.slice(), mn, mx, d, dAns: ans !== old, formula: 'mx − mn = ' + num(mx) + ' − ' + par(mn) + ' = ' + d,
      text: cue(name + ' · ' + nw('更新 ans')) + nw('mx − mn = ' + num(mx) + ' − ' + par(mn) + ' = <mark>' + d + '</mark>') + '，' +
        nw('ans = max(' + old + ', ' + d + ') = ' + ans) + '。' + ((input.notes || {})['ans' + g] || '') });
  });
  const ANSWER = ans;
  { const { p, q } = best, t = [Math.abs(A[p] - A[q]), Math.abs(B[p] - B[q]), Math.abs(p - q)];
    snap({ phase: 3, done: true, g: best.g, s1: best.s1, s2: best.s2, vals: best.vals, mn: best.mn, mx: best.mx, pair: [p, q], formula: t.join(' + ') + ' = ' + ANSWER,
      text: cue('完成 · ' + nw('答案 = ' + ANSWER)) + '答案來自 ' + nw('i = ' + p) + ' 和 ' + nw('j = ' + q) + '。代回原式：' +
        nw('|' + num(A[p]) + ' − ' + par(A[q]) + '|') + ' + ' + nw('|' + num(B[p]) + ' − ' + par(B[q]) + '|') + ' + ' + nw('|' + p + ' − ' + q + '|') + ' = ' + nw(t.join(' + ') + ' = <mark>' + ANSWER + '</mark>') + '。' }); }
  const allV = steps.flatMap(s => s.vals.filter(v => v !== null)), LO = Math.min(...allV), HI = Math.max(...allV);

  // ── 每一步的膠囊(畫圖和量寬共用)──
  const TAGS = ['計算', 'mn mx', '四組', 'ans'];
  const PH = 34, GAP = 4;
  const BLUE = { fill: C.blueBg, stroke: C.blue, color: C.blueT }, GREEN = { fill: C.okBg, stroke: C.ok, color: C.okT },
        PLAIN = { fill: C.cell, stroke: C.line }, NONE = { dash: [3, 3], color: C.faint }, YEL = { fill: C.marker, stroke: C.line, color: C.markerT };
  function pillsFor(s) {
    const f = [s.formula ? { t: s.formula, o: s.done ? GREEN : BLUE } : { t: '還沒開始掃', o: NONE }];
    const m = [{ t: 'mn = ' + (s.mn === null ? 'INT_MAX' : num(s.mn)), o: s.mn === null ? NONE : YEL },
               { t: 'mx = ' + (s.mx === null ? 'INT_MIN' : num(s.mx)), o: s.mx === null ? NONE : YEL }];
    const g = GROUPS.map(([a, b], k) => ({ t: sg(a) + sg(b) + ' ' + (s.diffs[k] === null ? '·' : s.diffs[k]),
      o: s.done && k === s.g ? GREEN : k === s.g ? BLUE : s.diffs[k] === null ? NONE : PLAIN }));
    return [f, m, g, [{ t: 'ans = ' + s.ans, o: s.done ? GREEN : s.dAns ? BLUE : PLAIN }]];
  }
  const LEGEND = [['cur', '藍框=現在的 i', '藍框=現在'], ['mm', '黃=目前的 mn、mx', '黃=mn、mx'], ['span', '黃線=mx − mn', '黃線=相差'],
                  ['chg', '藍膠囊=正在算', '藍膠囊=正在算'], ['todo', '虛線=還沒算', '虛線=未算'], ['sign', '−+ = s1、s2 的符號', '−+ = s1、s2'], ['fin', '綠=答案', '綠=答案']];
  const legendSW = k => k === 'sign' ? 0 : k === 'span' || k === 'chg' ? 24 : 18;
  const PH_LONG = ['選正負號', '掃一遍算 val', '更新 ans', '完成'], PH_SHORT = ['選符號', '算 val', '更新 ans', '完成'], PH_TINY = ['符號', 'val', 'ans', '完成'];
  const qStr = s => s.done ? '四組都掃完' : s.g < 0 ? '還沒開始掃' : '第 ' + (s.g + 1) + ' / 4 組';

  function layout(w) {
    const L = {};
    L.PAD = w < 420 ? 10 : (w < 760 ? 12 : 24);
    L.small = w < 420;
    L.pSize = L.small ? 13 : 14; L.pGap = L.small ? 7 : 9; L.tSize = L.small ? 13 : 14;
    const measure = () => Math.max(...steps.map(s => Math.max(...pillsFor(s).map(row => row.reduce((a, p) => a + GP.pillW(ctx, p.t, L.pSize), 0) + L.pGap * (row.length - 1)))));
    ctx.font = GP.font(L.tSize);
    const tagText = Math.max(...TAGS.map(t => ctx.measureText(t).width));
    L.tagW = Math.ceil(tagText) + 14;
    L.LH = Math.ceil(ctx.measureText('−1 × arr1').width) + 14;
    const TW = c => n * (c + GAP) - GAP, GX = 36, avail = w - 2 * L.PAD;
    let maxRow = measure();
    ctx.font = GP.font(15); const tTitle = ctx.measureText('val = s1·arr1[i] + s2·arr2[i] + i').width;
    L.tTitle = tTitle <= avail ? 'val = s1·arr1[i] + s2·arr2[i] + i' : '表格 · 每個 i 的 val';   // 很窄:換短標題
    const leftW = c => Math.max(L.LH + TW(c), tTitle);
    const band1 = c => leftW(c) + GX + L.tagW + maxRow;
    const wide = [46, 42, 40, 38].find(c => avail >= band1(c));
    L.narrow = !wide;
    while (L.narrow && maxRow > avail && L.pSize > 11) { L.pSize--; L.pGap = Math.min(L.pGap, 6); maxRow = measure(); }
    if (wide) {
      L.cell = wide; L.contentW = Math.min(avail, Math.max(band1(wide), 560)); L.ox = (w - L.contentW) / 2;
      const bx = L.ox + (L.contentW - band1(wide)) / 2;
      L.titleX = bx; L.gx = bx + L.LH; L.RX = bx + leftW(wide) + GX; L.inlineTags = true;
    } else {
      L.contentW = avail; L.ox = L.PAD;
      L.cell = Math.max(32, Math.min(46, Math.floor((avail - L.LH + GAP) / n) - GAP));
      const tw = L.LH + TW(L.cell); L.gx = L.ox + (avail - tw) / 2 + L.LH; L.titleX = L.ox;
      L.inlineTags = L.tagW + maxRow <= avail;
      L.RX = L.ox + Math.max(0, (avail - (L.inlineTags ? L.tagW + maxRow : maxRow)) / 2);
    }
    L.pitch = L.cell + GAP; L.TW = TW(L.cell);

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
    const rowC = r => L.GY + r * L.pitch + L.cell / 2, tableBottom = L.GY + 3 * L.pitch - GAP;
    if (!L.narrow) {
      L.panelTitleY = L.HEAD_Y;
      const a = L.IDX_Y + 6, b = rowC(2);
      L.rowY = [0, 1, 2, 3].map(k => { const y = a + (b - a) * k / 3; return { tag: y, pill: y }; });
      L.NL_Y = tableBottom + 36;
    } else {
      L.panelTitleY = tableBottom + 34;
      let y = L.panelTitleY + 36;
      L.rowY = [0, 1, 2, 3].map(() => {
        if (L.inlineTags) { const o = { tag: y, pill: y }; y += L.small ? 34 : 38; return o; }
        const o = { tag: y, pill: y + 28 }; y += 62; return o; });
      L.NL_Y = y + 12;
    }
    L.AX_Y = L.NL_Y + 58;
    // 圖例:最少行數 → DP 讓最寬那行最窄,每行置中
    L.legendIdx = L.contentW < 380 ? 2 : 1;
    ctx.font = GP.font(13);
    const iw = LEGEND.map(it => legendSW(it[0]) + (legendSW(it[0]) ? 6 : 0) + ctx.measureText(it[L.legendIdx]).width), LG = 16;
    let R = 1, cw = 0; iw.forEach((d, i) => { if (i && cw + LG + d > L.contentW) { R++; cw = d; } else cw += (i ? LG : 0) + d; });
    const N = iw.length, segW = (a, b) => iw.slice(a, b).reduce((x, y) => x + y, 0) + LG * (b - a - 1);
    const best = Array.from({ length: R + 1 }, () => Array(N + 1).fill(Infinity)), cut = best.map(r => r.map(() => 0));
    best[0][0] = 0;
    for (let r = 1; r <= R; r++) for (let b = 1; b <= N; b++) for (let a = r - 1; a < b; a++) {
      const sw = segW(a, b); if (sw > L.contentW) continue;
      const v = Math.max(best[r - 1][a], sw); if (v < best[r][b]) { best[r][b] = v; cut[r][b] = a; } }
    L.legendRows = []; for (let r = R, b = N; r > 0; r--) { const a = cut[r][b]; L.legendRows.unshift({ items: [...Array(b - a).keys()].map(q => a + q), w: segW(a, b) }); b = a; }
    L.legendW = iw; L.LG = LG;
    L.LEGEND_Y = L.AX_Y + 58;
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
  const line = (x1, y1, x2, y2, color, lw) => { ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore(); };

  function drawLegend() {
    L.legendRows.forEach((row, ri) => {
      let x = L.ox + (L.contentW - row.w) / 2; const y = L.LEGEND_Y + ri * 26;
      row.items.forEach(i => {
        const key = LEGEND[i][0], sw = legendSW(key);
        if (key === 'cur') GP.rr(ctx, x + 1, y - 7, 16, 16, 2, { stroke: C.blue, lw: 2.6 });
        if (key === 'mm') GP.rr(ctx, x, y - 8, 18, 16, 2, { fill: C.marker, stroke: C.line });
        if (key === 'span') line(x + 3, y, x + 21, y, C.marker, 7);
        if (key === 'chg') GP.rr(ctx, x, y - 8, 24, 16, 2, { fill: C.blueBg, stroke: C.blue });
        if (key === 'todo') GP.rr(ctx, x, y - 8, 18, 16, 2, { stroke: C.line, dash: [3, 2] });
        if (key === 'fin') GP.rr(ctx, x, y - 8, 18, 16, 2, { fill: C.okBg, stroke: C.ok });
        GP.text(ctx, LEGEND[i][L.legendIdx], x + sw + (sw ? 6 : 0), y + 1, { size: 13, color: C.dim });
        x += L.legendW[i] + L.LG;
      });
    });
  }

  function draw() {
    const w = fit(), s = steps[step];
    GP.clear(ctx, w, L.H);
    const { gx, GY, cell, pitch } = L, cx = c => gx + c * pitch + cell / 2, cy = r => GY + r * pitch + cell / 2;

    // 表格
    GP.title(ctx, L.tTitle, L.titleX, L.HEAD_Y);
    const tag = (t, y, col) => GP.text(ctx, t, gx - 14, y + 1, { size: L.tSize, color: col || C.dim, align: 'right' });
    tag('+ i', L.IDX_Y);
    tag(s.g < 0 ? 's1 × arr1' : one(s.s1) + ' × arr1', cy(0), s.g < 0 ? C.dim : C.ink);
    tag(s.g < 0 ? 's2 × arr2' : one(s.s2) + ' × arr2', cy(1), s.g < 0 ? C.dim : C.ink);
    tag('val', cy(2), C.ink);
    for (let c = 0; c < n; c++) {
      const cur = s.i === c, fin = s.done && s.pair.includes(c), v = s.vals[c], mm = v !== null && (v === s.mn || v === s.mx);
      GP.text(ctx, String(c), cx(c), L.IDX_Y + 1, { size: 14, color: cur ? C.blue : C.dim, align: 'center' });
      [A[c], B[c], v].forEach((q, r) => {
        const x = gx + c * pitch, y = GY + r * pitch;
        if (q === null) { GP.rr(ctx, x, y, cell, cell, 2, { stroke: C.line, dash: [4, 3] }); return; }
        const fill = fin ? C.okBg : r === 2 && mm ? C.marker : C.cell;
        GP.rr(ctx, x, y, cell, cell, 2, { fill, stroke: fin ? C.ok : C.line });
        if (cur) GP.rr(ctx, x + 1.5, y + 1.5, cell - 3, cell - 3, 2, { stroke: C.blue, lw: 3 });
        GP.text(ctx, num(q), cx(c), y + cell / 2 + 1, { size: 16, align: 'center', color: fin ? C.okT : r === 2 && mm ? C.markerT : C.ink });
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

    // 數線:這一組的 val 都放上去,mx − mn 就是黃線的長度
    GP.title(ctx, '數線 · 這一組的 val', L.ox, L.NL_Y);
    const ax0 = L.ox + 26, ax1 = L.ox + L.contentW - 26, X = v => ax0 + (v - LO) * (ax1 - ax0) / (HI - LO), Y = L.AX_Y;
    line(ax0 - 12, Y, ax1 + 12, Y, C.line, 1.2);
    for (let v = LO; v <= HI; v++) line(X(v), Y - 4, X(v), Y + 4, C.line, 1);
    if (s.mn !== null) {
      line(X(s.mn), Y, X(s.mx), Y, C.marker, 9);
      s.vals.forEach((v, c) => { if (v === null) return;
        const cur = s.i === c;
        ctx.beginPath(); ctx.arc(X(v), Y, cur ? 6.5 : 5, 0, Math.PI * 2);
        ctx.fillStyle = s.done && s.pair.includes(c) ? C.ok : cur ? C.blue : C.line2; ctx.fill(); });
      const lab = (t, v, y) => { ctx.font = GP.font(14); const hw = ctx.measureText(t).width / 2;
        GP.text(ctx, t, Math.max(L.ox + hw, Math.min(L.ox + L.contentW - hw, X(v))), y, { size: 14, align: 'center', color: C.ink }); };
      lab('mx = ' + num(s.mx), s.mx, Y - 22); lab('mn = ' + num(s.mn), s.mn, Y + 24);
    } else GP.text(ctx, '還沒有 val', L.ox + L.contentW / 2, Y + 24, { size: 14, align: 'center', color: C.faint });

    drawLegend();

    // 階段 + 答案
    if (!L.noHead) GP.title(ctx, '現在在哪一步', L.ox, L.B2_Y);
    GP.text(ctx, qStr(s), L.qText.x, L.qText.y, { size: 14, color: s.g < 0 || s.done ? C.faint : C.blue, align: L.qText.align });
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


// A · 一般情況(官方範例 1) · B · Edge case(兩個陣列都往下掉,答案只在第一組;錯誤寫法的數字來自窮舉對拍)
init('vag', { arr1: [1, 2, 3, 4], arr2: [-1, 4, 5, 6] });
init('vae', { arr1: [1, 0], arr2: [1, 0], notes: {
  ans0: '只枚舉 <span class="gp-nw">s1 = +1</span> 會漏掉這一組，只得到 1。',
  reset1: 'mn、mx 不重設的話，最後會得到 4。' } });
