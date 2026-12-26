/* ============================================================
   P1163 · Last Substring in Lexicographical Order — 兩個起點互比,輸的整段淘汰 · viz(方格筆記本主題)
   i = 冠軍的起點,j = 挑戰者的起點,k = 前面已經有幾格相同。
   表格四列:s / 冠軍(i … i+k)/ 挑戰者(j … j+k)/ 起點(冠、挑、× = 已淘汰)。
   steps[] 照使用者的程式模擬:相同是一步;不同分兩步,先「比較」,再「淘汰 + 跳」。

   三個實例(同一支 JS):
     init('vag', zzazzzb → zzzb,兩個淘汰邊界剛好相等)
     init('vae', zaabzb → zb,j 比較遠)
     init('vaf', aaab → b,i + k + 1 比較遠)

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
  const range = (a, b) => a === b ? '起點 ' + a : '起點 ' + a + ' 到 ' + b;

  // ── 模擬(和 code 一模一樣的迴圈)──
  const steps = [], out = Array(n).fill(0);            // out:0 還在、1 早就淘汰、2 這一步淘汰
  let i = 0, j = 1, k = 0, turn = 0;
  const snap = o => steps.push(Object.assign({ i, j, k, out: out.slice() }, o));
  const kill = (a, b) => { for (let x = 0; x < n; x++) if (out[x] === 2) out[x] = 1; for (let x = a; x <= b && x < n; x++) if (!out[x]) out[x] = 2; };
  snap({ phase: 0, init: true, text: cue('初始化 · ' + nw('i = 0、j = 1、k = 0')) + '冠軍從起點 0 開始，挑戰者從起點 1 開始。' });
  while (j + k < n) {
    const a = T[i + k], b = T[j + k], where = nw('i = ' + i + '、j = ' + j + '、k = ' + k);
    for (let x = 0; x < n; x++) if (out[x] === 2) out[x] = 1;
    if (a === b) {
      snap({ phase: 0, a, b, op: '=', act: 'k = ' + k + ' + 1', text: cue(where + ' · 相同') + nw(a + ' = ' + b) + '，還分不出勝負，' + nw('<mark>k++</mark>') + '，往右比下一格。' + (notes[turn] || '') });
      k++;
    } else if (a > b) {
      snap({ phase: 0, a, b, op: '>', text: cue(where + ' · 比較') + nw(a + ' > ' + b) + '，冠軍比較大。' });
      kill(j, j + k); const nj = j + k + 1;
      snap({ phase: 1, a, b, op: '>', dead: range(j, j + k), act: 'j = ' + j + ' + ' + k + ' + 1 = ' + nj, text: cue('冠軍贏 · 淘汰' + range(j, j + k)) + 'i 不變，挑戰者跳到 ' + nw('<mark>j = ' + nj + '</mark>') + '，' + nw('k = 0') + '。' + (notes[turn] || '') });
      j = nj; k = 0;
    } else {
      snap({ phase: 0, a, b, op: '<', text: cue(where + ' · 比較') + nw(a + ' < ' + b) + '，挑戰者比較大。' });
      kill(i, i + k); const e = i + k + 1, ni = Math.max(e, j);
      snap({ phase: 2, a, b, op: '<', dead: range(i, i + k), act: 'i = max(' + e + ', ' + j + ') = ' + ni, text: cue('挑戰者贏 · 淘汰' + range(i, i + k)) + '兩個邊界是 ' + nw('i + k + 1 = ' + e) + ' 和 ' + nw('j = ' + j) + '，取比較遠的，' + nw('<mark>i = ' + ni + '</mark>') + '，' + nw('j = ' + (ni + 1)) + '。' + (notes[turn] || '') });
      i = ni; j = i + 1; k = 0;
    }
    turn++;
  }
  const ANSWER = T.slice(i);
  for (let x = 0; x < n; x++) out[x] = x === i ? 0 : 1;
  snap({ phase: 3, done: true, text: cue('完成 · ' + nw('答案 = ' + ANSWER)) + nw('j + k = ' + (j + k)) + '，挑戰者沒有字元了。回傳冠軍 ' + nw('<mark>s.substr(' + i + ')</mark>') + '，不是 j。' });

  // ── 每一步的膠囊(畫圖和量寬共用)──
  const TAGS = ['位置', '比較', '淘汰', '動作'];
  const PH = 34;
  const BLUE = { fill: C.blueBg, stroke: C.blue, color: C.blueT }, GREEN = { fill: C.okBg, stroke: C.ok, color: C.okT }, RED = { fill: C.noBg, stroke: C.no, color: C.noT },
        PLAIN = { fill: C.cell, stroke: C.line }, NONE = { dash: [3, 3], color: C.faint }, YEL = { fill: C.marker, stroke: C.line, color: C.markerT };
  function pillsFor(s) {
    return [
      [{ t: 'i = ' + s.i, o: YEL }, { t: 'j = ' + s.j, o: BLUE }, { t: 'k = ' + s.k, o: PLAIN }],
      [s.done ? { t: '全部比完', o: PLAIN } : s.init ? { t: '還沒開始', o: NONE } : { t: s.a + ' ' + s.op + ' ' + s.b, o: PLAIN }],
      [s.dead ? { t: s.dead, o: RED } : { t: '沒有', o: NONE }],
      [s.done ? { t: 's.substr(' + s.i + ')', o: GREEN } : s.act ? { t: s.act, o: PLAIN } : { t: '還沒決定', o: NONE }]];
  }
  const LEGEND = [['cur', '藍框=正在比的字元', '藍框=正在比'], ['lb', '黃=冠軍', '黃=冠軍'], ['rb', '淺藍=挑戰者', '淺藍=挑戰者'],
                  ['no', '紅=這一步淘汰的起點', '紅=剛淘汰'], ['out', '灰×=早就淘汰', '灰×=已淘汰'], ['ok', '綠=答案', '綠=答案']];
  const legendSW = () => 18;
  const PH_LONG = ['比較', '淘汰挑戰者', '換冠軍', '完成'], PH_SHORT = ['比較', '冠軍贏', '換冠軍', '完成'], PH_TINY = ['比較', '淘汰', '換', '完成'];
  const qStr = s => s.done ? '挑戰者用完字元' : 'j + k = ' + (s.j + s.k) + ' < ' + n;
  const ROWS = ['s', '冠軍', '挑戰者', '起點'];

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
        else GP.rr(ctx, x, y - 8, 18, 16, 2, { lb: { fill: C.marker, stroke: C.line }, rb: { fill: C.blueBg, stroke: C.line }, ok: { fill: C.okBg, stroke: C.ok }, no: { fill: C.noBg, stroke: C.no }, out: { fill: C.cell, stroke: C.line } }[key]);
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

    // 表格:s / 冠軍 / 挑戰者 / 起點
    GP.title(ctx, '兩個起點互比', L.titleX, L.HEAD_Y);
    ROWS.forEach((t, r) => GP.text(ctx, t, gx - 12, GY + r * rowP + rowH / 2 + 1, { size: L.tSize, color: r ? C.dim : C.ink, align: 'right' }));
    const cmp = !s.init && !s.done;
    for (let c = 0; c < n; c++) {
      const cur = cmp && (c === s.i + s.k || c === s.j + s.k), ans = s.done && c >= s.i;
      GP.text(ctx, String(c), cx(c), L.IDX_Y + 1, { size: 13, color: cur ? C.blue : C.dim, align: 'center' });
      const inI = s.done ? c >= s.i : c >= s.i && c <= s.i + s.k, inJ = !s.done && c >= s.j && c <= s.j + s.k;
      const st = s.out[c];
      const cells = [{ t: T[c], o: ans ? { fill: C.okBg, stroke: C.ok } : { fill: C.cell, stroke: C.line }, col: ans ? C.okT : C.ink },
        inI ? { t: T[c], o: ans ? { fill: C.okBg, stroke: C.ok } : { fill: C.marker, stroke: C.line }, col: ans ? C.okT : C.markerT } : null,
        inJ ? { t: T[c], o: { fill: C.blueBg, stroke: C.line }, col: C.blueT } : null,
        st === 2 ? { t: '×', o: { fill: C.noBg, stroke: C.no }, col: C.noT } : st === 1 ? { t: '×', o: { fill: C.cell, stroke: C.line }, col: C.dim }
          : c === s.i ? { t: 'i', o: ans ? { fill: C.okBg, stroke: C.ok } : { fill: C.marker, stroke: C.line }, col: ans ? C.okT : C.markerT } : c === s.j ? { t: 'j', o: { fill: C.blueBg, stroke: C.line }, col: C.blueT } : null];
      cells.forEach((q, r) => {
        const x = gx + c * pitch, y = GY + r * rowP;
        if (!q) { GP.rr(ctx, x, y, cell, rowH, 2, { stroke: C.line, dash: [4, 3] }); return; }
        GP.rr(ctx, x, y, cell, rowH, 2, q.o);
        if (r === 0 && cur) GP.rr(ctx, x + 1.5, y + 1.5, cell - 3, rowH - 3, 2, { stroke: C.blue, lw: 3 });
        GP.text(ctx, q.t, cx(c), y + rowH / 2 + 1, { size: fs, align: 'center', color: q.col });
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


// A · 兩個邊界相等 · B · j 比較遠 · C · i + k + 1 比較遠(步數來自同一份對拍程式)
init('vag', { text: 'zzazzzb', notes: { 1: '起點 1 的 za 輸給起點 0 的 zz，起點 2 的 a 輸給起點 1 的 za。', 4: '兩個邊界剛好一樣。' } });
init('vae', { text: 'zaabzb', notes: { 4: '起點 2、3 早就淘汰了，不用回頭。' } });
init('vaf', { text: 'aaab', notes: { 2: '起點 1、2 也一起淘汰了，不能只寫 i = j。' } });
