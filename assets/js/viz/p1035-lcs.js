/* ============================================================
   P1035 · Uncrossed Lines — 2-D DP(就是 LCS)· viz(方格筆記本主題)
   dp[i][j] = nums1 前 i 個、nums2 前 j 個最多能連幾條不交叉的線。
     nums1[i−1] == nums2[j−1] → dp[i][j] = dp[i−1][j−1] + 1(左上 +1)
     否則                     → dp[i][j] = max(dp[i−1][j], dp[i][j−1])(std::max 一樣大時回傳第一個 = 上)
   第 0 列 / 第 0 欄 = 空陣列 = 0。答案 dp[m][n]。
   steps[] 照使用者的程式逐格模擬(列優先),畫面和說明都從同一份 steps[] 產生。
   最後一步從 dp[m][n] 回推出實際的連線(相等取線往左上;不等走向較大的,一樣大走上)。

   兩個實例(同一支 JS):
     init('vag', 一般情況 [1,4,2] / [1,2,4] → 2)
     init('vae', edge case [3,1,2] / [1,2,3] → 2;Greedy 先連 3–3 只得 1)

   響應式版面(不靠橫向捲動):
     寬版  BAND 1 左 dp 表 / 右「這一格怎麼算」(比較、公式、nums1 / nums2 連線),每列對齊表格一列
           圖例 → BAND 2 階段列 + 答案
     窄版  階段列 + 答案 → dp 表 → 這一格怎麼算 → 圖例
   canvas 高度由 layout(w) 算出(只看寬度,不看步驟);說明區高度用 GP.lockLabel 鎖住。
   依賴:_gridpaper.js(window.GP)
   ============================================================ */
function init(prefix, input) {
  const canvas = document.getElementById(prefix + '-canvas');
  if (!canvas || !window.GP) return;
  const GP = window.GP, C = GP.C, ctx = canvas.getContext('2d');
  const $ = id => document.getElementById(prefix + '-' + id);
  const stepEl = $('step'), labelEl = $('label');
  const bPrev = $('prev'), bNext = $('next'), bPlay = $('play'), bReset = $('reset');

  // ── 逐格模擬(和 code 一模一樣的迴圈)──
  const A = input.nums1, B = input.nums2, m = A.length, n = B.length;
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(null));
  const steps = [];
  const cue = t => '<span class="gp-cue">' + t + '</span><br>';
  const nw = t => '<span class="gp-nw">' + t + '</span>';
  const D = (i, j) => 'dp[' + i + '][' + j + ']';
  const pairStr = p => A[p[0]] + '–' + B[p[1]];
  const snap = o => steps.push(Object.assign({ dp: dp.map(r => r.slice()) }, o));
  // 從 (i,j) 回推:相等 → 取這條線、往左上;不等 → 走向較大的(一樣大走上,和 std::max 一致)
  function walkBack(i, j) {
    const lines = [], path = [];
    while (i > 0 && j > 0) {
      path.push([i, j]);
      if (A[i - 1] === B[j - 1]) { lines.push([i - 1, j - 1]); i--; j--; }
      else if (dp[i - 1][j] < dp[i][j - 1]) j--; else i--;
    }
    path.push([i, j]);
    return { lines: lines.reverse(), path };
  }
  const crosses = (p, q) => (p[0] - q[0]) * (p[1] - q[1]) < 0;
  const same = (p, q) => p[0] === q[0] && p[1] === q[1];
  // Greedy(錯誤寫法,只用在說明):nums1 依序連 nums2 裡「上一條線之後最早的相同值」
  const greedy = []; { let last = -1; A.forEach((x, i) => { const j = B.findIndex((y, jj) => jj > last && y === x); if (j >= 0) { greedy.push([i, j]); last = j; } }); }

  for (let i = 0; i <= m; i++) dp[i][0] = 0;
  for (let j = 0; j <= n; j++) dp[0][j] = 0;
  snap({ phase: 0, formula: 'dp[0][j] = dp[i][0] = 0',
    text: cue('初始化') + nw('dp[i][j]') + ' = nums1 前 i 個、nums2 前 j 個最多幾條線。第 0 列、第 0 欄是空陣列 ∅,全是 0:' + nw('dp[0][j] = dp[i][0] = <mark>0</mark>') + '。' });
  let k = 0, tieSaid = false;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) {
    k++;
    const a = A[i - 1], b = B[j - 1], o = { cur: [i, j], k, a, b, eq: a === b };
    if (a === b) {
      dp[i][j] = dp[i - 1][j - 1] + 1;
      Object.assign(o, { phase: 1, read: [[i - 1, j - 1]], pick: [i - 1, j - 1] });
      o.formula = D(i, j) + ' = ' + D(i - 1, j - 1) + ' + 1 = ' + dp[i][j];
      o.body = '相等 → ' + a + '–' + b + ' 可以連線,接在左上那格後面:<br>' + nw(D(i, j) + ' = ' + D(i - 1, j - 1) + ' + 1 = <mark>' + dp[i][j] + '</mark>') + '。';
    } else {
      const up = dp[i - 1][j], left = dp[i][j - 1];
      dp[i][j] = (up < left) ? left : up;                 // std::max(up, left):一樣大回傳第一個(上)
      Object.assign(o, { phase: 2, read: [[i - 1, j], [i, j - 1]], pick: up < left ? [i, j - 1] : [i - 1, j], tie: up === left });
      o.formula = D(i, j) + ' = max(上 ' + up + ', 左 ' + left + ') = ' + dp[i][j];
      o.body = '不相等 → 上 = 不用 ' + a + '、左 = 不用 ' + b + ',取大的:<br>' + nw(D(i, j) + ' = max(上 ' + up + ', 左 ' + left + ') = <mark>' + dp[i][j] + '</mark>') + '。';
      if (o.tie && !tieSaid) { tieSaid = true; o.body += '一樣大時 max 回傳上面那格。'; }
    }
    o.val = dp[i][j];
    snap(o);
  }
  // Greedy 在這個輸入會輸(edge case)→ 在關鍵兩步補一句:Greedy 先連的那條線、DP 改用別的線放棄它
  const greedyLoses = greedy.length < dp[m][n];
  steps.forEach((o, si) => {
    if (!o.cur) return;
    let note = '';
    if (greedyLoses && o.eq) {
      const here = [o.cur[0] - 1, o.cur[1] - 1];
      if (same(here, greedy[0])) note = '先連 ' + pairStr(here) + ',得到 ' + o.val + '。';
      else {
        const wl = walkBack(o.cur[0], o.cur[1]).lines;     // 這一格之前的格子都填好了,回推結果和當時一樣
        const before = steps.slice(1, si).filter(x => x.eq).map(x => [x.cur[0] - 1, x.cur[1] - 1]);
        if (wl.length > 1 && before.some(p => same(p, greedy[0])) && !wl.some(q => same(q, greedy[0])) && wl.some(q => crosses(q, greedy[0])))
          note = '改用 ' + wl.map(pairStr).join(' 和 ') + ' 得到 ' + o.val + ',放棄 ' + pairStr(greedy[0]) + '。';
      }
    }
    o.text = cue(D(o.cur[0], o.cur[1]) + ' · ' + nw(o.a + (o.eq ? ' = ' : ' ≠ ') + o.b)) + o.body + note;
  });
  const wb = walkBack(m, n);
  let fin = '從 ' + D(m, n) + ' 回推(虛線框):相等就取線、往左上;不等走向大的(一樣大走上)。回推 ' +
    wb.lines.length + ' 條線:' + wb.lines.map(pairStr).join('、') + ',互不交叉。';
  if (greedyLoses) fin += 'Greedy 先連 ' + pairStr(greedy[0]) + ' 只得到 <mark>' + greedy.length + '</mark>。';
  snap({ phase: 3, done: true, path: wb.path, lines: wb.lines, formula: '答案 ' + D(m, n) + ' = ' + dp[m][n],
    text: cue('完成 · ' + nw('答案 ' + D(m, n) + ' = ' + dp[m][n])) + fin });
  const ANSWER = dp[m][n], CELLS = m * n;

  // ── 每一步的膠囊(畫圖和量寬共用)──
  const TAGS = ['比較', '公式', 'nums1', 'nums2'];
  const PH = 34, GAP = 4;
  // compact:窄到放不下時,比較膠囊省掉 = 兩邊的空白(nums1[0]=1)
  function pillsFor(s, compact) {
    let cmp;
    if (s.cur) {
      const st = s.eq ? { fill: C.okBg, stroke: C.ok, color: C.okT } : { fill: C.noBg, stroke: C.no, color: C.noT };
      const eqs = compact ? '=' : ' = ';
      cmp = [{ t: 'nums1[' + (s.cur[0] - 1) + ']' + eqs + s.a, o: st },
             { t: s.eq ? '=' : '≠', o: { stroke: 'rgba(0,0,0,0)', color: s.eq ? C.okT : C.noT } },
             { t: 'nums2[' + (s.cur[1] - 1) + ']' + eqs + s.b, o: st }];
    } else if (s.done) cmp = [{ t: '回推 ' + s.lines.length + ' 條線', o: { fill: C.okBg, stroke: C.ok, color: C.okT } }];
    else cmp = [{ t: '還沒比較', o: { dash: [3, 3], color: C.faint } }];
    const f = [{ t: s.formula, o: s.done ? { fill: C.okBg, stroke: C.ok, color: C.okT } : { fill: C.blueBg, stroke: C.blue, color: C.blueT } }];
    return [cmp, f];
  }
  const LEGEND = [['cur', '藍框=現在算的格', '藍框=現在'], ['read', '黃底=讀到的格', '黃=讀'], ['pick', '深框=取這格', '深框=取用'],
                  ['cmp', '綠/紅=相等/不相等', '綠等/紅不等'], ['todo', '虛線格=還沒算', '虛線=未算'], ['base', '淡 0=空陣列 ∅', '淡 0=∅'],
                  ['cand', '藍虛線=相等可連', '藍虛線=可連'], ['path', '深虛線框=回推路徑', '深虛線=回推'], ['fin', '綠格/綠線=最後的連線', '綠=連線']];
  const legendSW = k => (k === 'cmp' ? 30 : ['cand', 'fin'].includes(k) ? 26 : 18);
  const PH_LONG = ['初始化', '相等:左上 + 1', '不相等:取 max', '完成'], PH_SHORT = ['初始化', '左上+1', '取 max', '完成'], PH_TINY = ['初始', '相等', '不等', '完成'];
  const Q_SAMPLE = '第 ' + CELLS + ' / ' + CELLS + ' 格 · (' + m + ',' + n + ')';

  function layout(w) {
    const L = {};
    L.PAD = w < 420 ? 10 : (w < 760 ? 12 : 24);
    L.small = w < 420;
    L.pSize = L.small ? 13 : 14; L.pGap = L.small ? 7 : 9;
    L.BOX = L.small ? 28 : 30; L.BG = 12; L.BH = 26;
    const numsW = Math.max(m, n) * (L.BOX + L.BG) - L.BG;
    const widest = compact => { let mx = numsW;
      steps.forEach(s => pillsFor(s, compact).forEach(row => {
        mx = Math.max(mx, row.reduce((sum, p) => sum + GP.pillW(ctx, p.t, L.pSize), 0) + L.pGap * (row.length - 1));
      })); return mx; };
    ctx.font = GP.font(L.small ? 13 : 14);
    const tagText = Math.max(...TAGS.map(t => ctx.measureText(t).width));
    L.tagW = Math.ceil(tagText) + 12;
    L.LH = 54;                                           // 列索引 + nums1 值的寬度
    const TW = c => (n + 1) * (c + GAP) - GAP, GX = c => (c >= 40 ? 36 : 28);
    const avail = w - 2 * L.PAD;
    // 寬版:先用完整的比較膠囊,放不下再試精簡版(nums1[0]=1);都不行才換窄版
    let maxRow = widest(false); L.compact = false;
    const band1 = c => L.LH + TW(c) + GX(c) + L.tagW + maxRow;
    let wideCell = [42, 40, 38, 36].find(c => avail >= band1(c));
    if (!wideCell) { maxRow = widest(true); L.compact = true; wideCell = [42, 40, 38, 36].find(c => avail >= band1(c)); }
    if (!wideCell) { maxRow = widest(false); L.compact = false; if (maxRow > avail) { L.compact = true; maxRow = widest(true); } }
    L.narrow = !wideCell;
    // 窄版還是放不下最寬的膠囊列(等寬字比較寬):膠囊字級往下縮,最小 11px
    while (L.narrow && maxRow > avail && L.pSize > 11) { L.pSize--; L.pGap = Math.min(L.pGap, 6); maxRow = widest(L.compact); }
    if (!L.narrow) {
      L.cell = wideCell;
      L.contentW = Math.min(avail, Math.max(band1(L.cell), 520));
      L.ox = (w - L.contentW) / 2;
      const bx = L.ox + (L.contentW - band1(L.cell)) / 2;
      L.gx = bx + L.LH; L.titleX = bx;
      L.RX = L.gx + TW(L.cell) + GX(L.cell);
      L.inlineTags = true;
    } else {
      L.contentW = avail; L.ox = L.PAD;
      L.cell = Math.max(30, Math.min(42, Math.floor((L.contentW - L.LH + GAP) / (n + 1)) - GAP));
      L.gx = L.ox + (L.contentW - (L.LH + TW(L.cell))) / 2 + L.LH; L.titleX = L.gx - L.LH;
      L.inlineTags = L.tagW + maxRow <= L.contentW;
      const blockW = L.inlineTags ? L.tagW + maxRow : Math.max(tagText, maxRow, L.tagW + numsW);
      L.RX = L.ox + Math.max(0, (L.contentW - blockW) / 2);
    }
    L.pitch = L.cell + GAP; L.TW = TW(L.cell); L.TH = (m + 1) * L.pitch - GAP;
    L.vSize = L.cell >= 38 ? 16 : 15;

    // ── BAND 2:階段列 + 答案(寬版在最下面,窄版搬到最上面)──
    ctx.font = GP.font(15); const headW = ctx.measureText('現在在哪一步').width;
    ctx.font = GP.font(14); const qW = ctx.measureText(Q_SAMPLE).width;
    const qSame = headW + 16 + qW <= L.contentW;
    function band2(y0) {
      L.B2_Y = y0;
      if (!L.narrow) {
        L.qText = qSame ? { x: L.ox + L.contentW, y: y0, align: 'right' } : { x: L.ox, y: y0 + 30, align: 'left' };
        const top = qSame ? y0 + 42 : y0 + 72;
        const ansW = L.contentW >= 520 ? 140 : 120, bw = (L.contentW - ansW - 14 - 3 * 8) / 4;
        ctx.font = GP.font(14); L.phaseShort = Math.max(...PH_LONG.map(t => ctx.measureText(t).width)) + 16 > bw;
        L.phase = [0, 1, 2, 3].map(i => ({ x: L.ox + i * (bw + 8), y: top, w: bw }));
        L.ans = { x: L.ox + L.contentW - ansW, y: top, w: ansW };
        return top + PH / 2;
      }
      ctx.font = GP.font(14); const ansW = Math.max(ctx.measureText('答案 ?').width, ctx.measureText('答案 ' + ANSWER).width) + 24;
      const ansSame = headW + 12 + ansW <= L.contentW;
      L.ansSize = 14; L.noHead = !ansSame;
      L.ans = ansSame ? { x: L.ox + L.contentW - ansW, y: y0, w: ansW } : { x: L.ox, y: y0, w: L.contentW };
      const py = y0 + 44, bw = (L.contentW - 3 * 6) / 4;
      L.phaseShort = true;
      ctx.font = GP.font(14);
      if (Math.max(...PH_SHORT.map(t => ctx.measureText(t).width)) + 16 > bw) { L.phaseTiny = true; L.phSize = 13; }   // 很窄:2 字標籤 + 13px,左右至少留 8px
      L.phase = [0, 1, 2, 3].map(i => ({ x: L.ox + i * (bw + 6), y: py, w: bw }));
      L.qText = { x: L.ox, y: py + 36, align: 'left' };
      return py + 44;
    }
    let y0 = 20;
    if (L.narrow) y0 = band2(24) + 36;
    L.HEAD_Y = y0; L.IDX_Y = y0 + 32; L.VAL_Y = L.IDX_Y + 24; L.GY = L.VAL_Y + 26;
    const gridBottom = L.GY + L.TH, rowC = r => L.GY + r * L.pitch + L.cell / 2;
    if (!L.narrow) {
      L.panelTitleY = L.HEAD_Y;
      L.rowY = [{ tag: L.VAL_Y, pill: L.VAL_Y }, { tag: rowC(0), pill: rowC(0) }];
      L.numsY = [rowC(1), rowC(Math.max(m, 3))];
      L.panelBottom = Math.max(gridBottom, L.numsY[1] + L.BH / 2);
    } else {
      L.panelTitleY = gridBottom + 34;
      let y = L.panelTitleY + 34;
      const rowH = L.small ? 34 : 38;
      L.rowY = [0, 1].map(() => {
        if (L.inlineTags) { const o = { tag: y, pill: y }; y += rowH; return o; }
        const o = { tag: y, pill: y + 30 }; y += 66; return o;
      });
      y += 2;
      L.numsY = [y, y + 72];
      L.panelBottom = L.numsY[1] + L.BH / 2;
    }
    // 圖例:最少行數 → DP 讓最寬那行最窄,每行置中
    L.legendIdx = L.contentW < 380 ? 2 : 1;
    ctx.font = GP.font(13);
    const iw = LEGEND.map(it => legendSW(it[0]) + 6 + ctx.measureText(it[L.legendIdx]).width);
    const wrap = lim => { const rows = []; let cur = [], cw = 0;
      iw.forEach((wd, i) => { const need = cur.length ? cw + 14 + wd : wd;
        if (cur.length && need > lim) { rows.push(cur); cur = [i]; cw = wd; } else { cur.push(i); cw = need; } });
      rows.push(cur); return rows; };
    const R = wrap(L.contentW).length, N = iw.length;
    const segW = (a, b) => iw.slice(a, b).reduce((x, y) => x + y, 0) + 14 * (b - a - 1);
    const best = Array.from({ length: R + 1 }, () => Array(N + 1).fill(Infinity)), cut = Array.from({ length: R + 1 }, () => Array(N + 1).fill(0));
    best[0][0] = 0;
    for (let r = 1; r <= R; r++) for (let b = 1; b <= N; b++) for (let a = r - 1; a < b; a++) {
      const sw = segW(a, b); if (sw > L.contentW) continue;
      const v = Math.max(best[r - 1][a], sw); if (v < best[r][b]) { best[r][b] = v; cut[r][b] = a; } }
    L.legendRows = []; for (let r = R, b = N; r > 0; r--) { const a = cut[r][b]; L.legendRows.unshift({ items: [...Array(b - a).keys()].map(q => a + q), w: segW(a, b) }); b = a; }
    L.legendW = iw;
    L.LEGEND_Y = L.panelBottom + 30;
    const legendBottom = L.LEGEND_Y + (L.legendRows.length - 1) * 26 + 8;
    L.H = L.narrow ? legendBottom + 18 : band2(legendBottom + 32) + 18;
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
  const has = (arr, r, c) => !!arr && arr.some(p => p[0] === r && p[1] === c);

  function drawLegend() {
    L.legendRows.forEach((row, ri) => {
      let x = L.ox + (L.contentW - row.w) / 2; const y = L.LEGEND_Y + ri * 26;
      row.items.forEach(i => {
        const key = LEGEND[i][0], t = LEGEND[i][L.legendIdx];
        if (key === 'cur') GP.rr(ctx, x + 1, y - 7, 16, 16, 3, { fill: C.blueBg, stroke: C.blue, lw: 2.4 });
        if (key === 'read') GP.rr(ctx, x, y - 8, 18, 16, 3, { fill: C.marker, stroke: C.line });
        if (key === 'pick') GP.rr(ctx, x + 1, y - 7, 16, 14, 3, { fill: C.marker, stroke: C.line2, lw: 2 });
        if (key === 'cmp') { GP.rr(ctx, x, y - 8, 14, 16, 7, { fill: C.okBg, stroke: C.ok }); GP.rr(ctx, x + 16, y - 8, 14, 16, 7, { fill: C.noBg, stroke: C.no }); }
        if (key === 'todo') GP.rr(ctx, x, y - 8, 18, 16, 3, { stroke: C.line, dash: [3, 2] });
        if (key === 'base') GP.rr(ctx, x, y - 8, 18, 16, 3, { stroke: C.line });
        if (key === 'cand') { ctx.save(); ctx.strokeStyle = C.blue; ctx.lineWidth = 2; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(x, y + 6); ctx.lineTo(x + 26, y - 6); ctx.stroke(); ctx.restore(); }
        if (key === 'path') GP.rr(ctx, x, y - 8, 18, 16, 3, { stroke: C.line2, lw: 1.6, dash: [3, 2] });
        if (key === 'fin') { GP.rr(ctx, x, y - 7, 12, 14, 3, { fill: C.okBg, stroke: C.ok }); ctx.save(); ctx.strokeStyle = C.ok; ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + 16, y + 6); ctx.lineTo(x + 26, y - 6); ctx.stroke(); ctx.restore(); }
        GP.text(ctx, t, x + legendSW(key) + 6, y + 1, { size: 13, color: C.dim });
        x += L.legendW[i] + 14;
      });
    });
  }

  function draw() {
    const w = fit(), s = steps[step];
    GP.clear(ctx, w, L.H);
    const { gx, GY, cell, pitch } = L, cx = c => gx + c * pitch + cell / 2, cy = r => GY + r * pitch + cell / 2;

    // BAND 1 · dp 表
    GP.title(ctx, 'dp 表 · 列 nums1、欄 nums2', L.titleX, L.HEAD_Y);
    GP.text(ctx, 'j', gx - 20, L.IDX_Y, { size: 12, color: C.faint, align: 'center' });
    GP.text(ctx, 'i', gx - 44, L.VAL_Y, { size: 12, color: C.faint, align: 'center' });
    const hdr = (t, x, y, on) => {
      if (on) { ctx.font = GP.font(15); const tw = Math.max(26, ctx.measureText(t).width + 14);
        GP.rr(ctx, x - tw / 2, y - 12, tw, 24, 12, s.eq ? { fill: C.okBg, stroke: C.ok } : { fill: C.noBg, stroke: C.no }); }
      GP.text(ctx, t, x, y + 1, { size: 15, color: t === '∅' ? C.faint : on ? (s.eq ? C.okT : C.noT) : C.ink, align: 'center' });
    };
    for (let c = 0; c <= n; c++) {
      GP.text(ctx, String(c), cx(c), L.IDX_Y, { size: 12, color: C.faint, align: 'center' });
      hdr(c === 0 ? '∅' : String(B[c - 1]), cx(c), L.VAL_Y, s.cur && s.cur[1] === c && c > 0);
    }
    for (let r = 0; r <= m; r++) {
      GP.text(ctx, String(r), gx - 44, cy(r), { size: 12, color: C.faint, align: 'center' });
      hdr(r === 0 ? '∅' : String(A[r - 1]), gx - 20, cy(r), s.cur && s.cur[0] === r && r > 0);
    }
    const matchCell = (r, c) => s.done && r > 0 && c > 0 && has(s.lines, r - 1, c - 1);
    for (let r = 0; r <= m; r++) for (let c = 0; c <= n; c++) {
      const x = gx + c * pitch, y = GY + r * pitch, v = s.dp[r][c], base = r === 0 || c === 0;
      const isCur = s.cur && s.cur[0] === r && s.cur[1] === c, isRead = has(s.read, r, c), isPick = s.pick && s.pick[0] === r && s.pick[1] === c;
      if (v === null) { GP.rr(ctx, x, y, cell, cell, 5, { stroke: C.line, dash: [4, 3] }); continue; }
      const fill = isCur ? C.blueBg : isRead ? C.marker : matchCell(r, c) ? C.okBg : (base ? null : C.cell);
      GP.rr(ctx, x, y, cell, cell, 5, { fill, stroke: matchCell(r, c) ? C.ok : C.line });
      if (isPick) GP.rr(ctx, x + 2, y + 2, cell - 4, cell - 4, 4, { stroke: C.line2, lw: 2 });
      if (isCur) GP.rr(ctx, x + 1.5, y + 1.5, cell - 3, cell - 3, 5, { stroke: C.blue, lw: 3 });
      if (s.done && has(s.path, r, c)) GP.rr(ctx, x + 3.5, y + 3.5, cell - 7, cell - 7, 4, { stroke: C.line2, lw: 1.6, dash: [4, 3] });
      const col = isCur ? C.blueT : isRead ? C.markerT : matchCell(r, c) ? C.okT : base ? C.faint : C.ink;
      GP.text(ctx, String(v), x + cell / 2, y + cell / 2 + 1, { size: L.vSize, color: col, align: 'center' });
    }

    // 這一格怎麼算:比較 / 公式 / nums1・nums2 連線
    GP.title(ctx, '這一格怎麼算', L.RX, L.panelTitleY);
    const rows = pillsFor(s, L.compact);
    [0, 1].forEach(i => {
      const yy = L.rowY[i];
      GP.text(ctx, TAGS[i], L.RX, yy.tag, { size: L.small ? 13 : 14, color: C.dim });
      let x = L.RX + (L.inlineTags ? L.tagW : 0);
      rows[i].forEach(p => { x += GP.pill(ctx, x, yy.pill, p.t, Object.assign({ size: L.pSize }, p.o)) + L.pGap; });
    });
    const bx = (k) => L.RX + L.tagW + k * (L.BOX + L.BG);
    const boxes = (vals, y, which) => vals.forEach((v, k) => {
      let o = { fill: C.cell, stroke: C.line }, col = C.ink;
      const compared = s.cur && s.cur[which] - 1 === k;
      const matched = s.done && s.lines.some(p => p[which] === k);
      if (compared) { o = s.eq ? { fill: C.okBg, stroke: C.ok, lw: 1.5 } : { fill: C.noBg, stroke: C.no, lw: 1.5 }; col = s.eq ? C.okT : C.noT; }
      if (matched) { o = { fill: C.okBg, stroke: C.ok, lw: 1.5 }; col = C.okT; }
      GP.rr(ctx, bx(k), y - L.BH / 2, L.BOX, L.BH, 6, o);
      GP.text(ctx, String(v), bx(k) + L.BOX / 2, y + 1, { size: 15, color: col, align: 'center' });
    });
    const [y1, y2] = L.numsY;
    GP.text(ctx, 'nums1', L.RX, y1, { size: L.small ? 13 : 14, color: C.dim });
    GP.text(ctx, 'nums2', L.RX, y2, { size: L.small ? 13 : 14, color: C.dim });
    const link = (p, q, final) => {
      ctx.save(); ctx.lineCap = 'round';
      if (final) { ctx.strokeStyle = C.ok; ctx.lineWidth = 2.5; } else { ctx.strokeStyle = C.blue; ctx.lineWidth = 2; ctx.setLineDash([5, 4]); }
      ctx.beginPath(); ctx.moveTo(bx(p) + L.BOX / 2, y1 + L.BH / 2 + 3); ctx.lineTo(bx(q) + L.BOX / 2, y2 - L.BH / 2 - 3); ctx.stroke(); ctx.restore();
    };
    if (s.cur && s.eq) link(s.cur[0] - 1, s.cur[1] - 1, false);
    if (s.done) s.lines.forEach(p => link(p[0], p[1], true));
    boxes(A, y1, 0); boxes(B, y2, 1);

    drawLegend();

    // BAND 2 · 階段 + 答案
    if (!L.noHead) GP.title(ctx, '現在在哪一步', L.ox, L.B2_Y);
    const qs = s.cur ? '第 ' + s.k + ' / ' + CELLS + ' 格 · (' + s.cur + ')' : (s.done ? '全部填完' : '還沒開始填');
    GP.text(ctx, qs, L.qText.x, L.qText.y, { size: 14, color: s.cur ? C.blue : C.faint, align: L.qText.align });
    (L.phaseTiny ? PH_TINY : L.phaseShort ? PH_SHORT : PH_LONG).forEach((lab, i) => {
      const p = L.phase[i], act = s.phase === i;
      GP.rr(ctx, p.x, p.y - PH / 2, p.w, PH, PH / 2, act ? { fill: C.redBg, stroke: C.red, lw: 2 } : { fill: C.cell, stroke: C.line });
      GP.text(ctx, lab, p.x + p.w / 2, p.y + 1, { size: L.phSize || 14, color: act ? C.redDark : C.faint, align: 'center' });
    });
    const Ab = L.ans;
    GP.rr(ctx, Ab.x, Ab.y - PH / 2, Ab.w, PH, 8, s.done ? { fill: C.okBg, stroke: C.ok, lw: 2 } : { fill: C.cell, stroke: C.ink, lw: 1.2 });
    GP.text(ctx, '答案 ' + (s.done ? ANSWER : '?'), Ab.x + Ab.w / 2, Ab.y + 1, { size: L.ansSize || 15, color: s.done ? C.okT : C.ink, align: 'center' });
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


// A · 一般情況(官方範例 1) · B · Edge case(先連 3–3 反而少一條)
init('vag', {nums1:[1,4,2], nums2:[1,2,4]}); init('vae', {nums1:[3,1,2], nums2:[1,2,3]});
