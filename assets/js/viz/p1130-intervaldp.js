/* ============================================================
   P1130 · Minimum Cost Tree From Leaf Values — 寫法 B 區間 DP · viz(方格筆記本主題)
   dp[left][right] = 把 arr[left..right] 合成一棵樹的最小成本(非葉節點值的總和)。
     maxLeaf[l][r] = arr[l..r] 的最大值(先用兩層迴圈算好)
     對角線 dp[i][i] = 0(一片葉子不用付)
     len 由 2 到 n:每個區間 [l, r] 試每個切點 k(l ≤ k < r):
       cost = dp[l][k] + dp[k+1][r] + maxLeaf[l][k] × maxLeaf[k+1][r],取最小
   答案 dp[0][n−1]。steps[] 照使用者的程式逐個 k 模擬,畫面和說明都從同一份 steps[] 產生。

   兩個實例(同一支 JS):
     init('vbg', 一般情況 [5,2,1,3] → 23)
     init('vbe', edge case 嚴格遞減 [4,3,2,1] → 20;點出「按 len 算」才讀得到算好的 dp[k+1][right])

   響應式版面(不靠橫向捲動):
     寬版  arr(切點 + 兩邊 max)→ 左 dp 表 / 右「這一格怎麼算」(每列對齊表格一列)→ 圖例 → 階段列 + 答案
     窄版  階段列 + 答案 → arr → dp 表 → 這一格怎麼算 → 圖例
   canvas 高度由 layout(w) 算出(只看寬度,不看步驟);說明區高度用 GP.lockLabel 鎖住。
   依賴:_gridpaper.js(window.GP)
   ============================================================ */
(function () {
  function init(prefix, arr, opts) {
    const canvas = document.getElementById(prefix + '-canvas');
    if (!canvas || !window.GP) return;
    opts = opts || {};
    const GP = window.GP, C = GP.C, ctx = canvas.getContext('2d');
    const $ = id => document.getElementById(prefix + '-' + id);
    const stepEl = $('step'), labelEl = $('label');
    const bPrev = $('prev'), bNext = $('next'), bPlay = $('play'), bReset = $('reset');

    const cue = t => '<span class="gp-cue">' + t + '</span><br>';
    const nw = t => '<span class="gp-nw">' + t + '</span>';
    const D = (l, r) => 'dp[' + l + '][' + r + ']';
    const mk = v => '<mark>' + v + '</mark>';

    // ── 和寫法 B 一模一樣的 DP(order = 'len':按長度;'row':錯誤順序 D3,left 外層、right 內層都遞增)──
    function solve(a, order) {
      const N = a.length, ml = Array.from({ length: N }, () => Array(N).fill(0)), d = Array.from({ length: N }, () => Array(N).fill(0));
      for (let l = 0; l < N; l++) { ml[l][l] = a[l]; for (let r = l + 1; r < N; r++) ml[l][r] = Math.max(ml[l][r - 1], a[r]); }
      const cell = (l, r) => { d[l][r] = Infinity; for (let k = l; k < r; k++) d[l][r] = Math.min(d[l][r], d[l][k] + d[k + 1][r] + ml[l][k] * ml[k + 1][r]); };
      if (order === 'len') { for (let len = 2; len <= N; len++) for (let l = 0; l + len - 1 < N; l++) cell(l, l + len - 1); }
      else for (let l = 0; l < N; l++) for (let r = l + 1; r < N; r++) cell(l, r);
      return d[0][N - 1];
    }
    const D3_IN = [1, 1, 1], D3_GOT = solve(D3_IN, 'row'), D3_OK = solve(D3_IN, 'len');

    // ── 逐個 k 模擬 ──
    const n = arr.length;
    const maxLeaf = Array.from({ length: n }, () => Array(n).fill(0));
    for (let left = 0; left < n; left++) {
      maxLeaf[left][left] = arr[left];
      for (let right = left + 1; right < n; right++) maxLeaf[left][right] = Math.max(maxLeaf[left][right - 1], arr[right]);
    }
    const dp = Array.from({ length: n }, () => Array(n).fill(null));   // null = 上三角還沒算(程式裡是 0,畫成虛線格)
    for (let i = 0; i < n; i++) dp[i][i] = 0;
    const steps = [];
    const snap = o => steps.push(Object.assign({ dp: dp.map(r => r.slice()) }, o));
    snap({ phase: 0,
      text: cue('maxLeaf · 先算好') + nw('maxLeaf[l][r]') + ' = arr[l..r] 的最大值，先算好。' +
        nw('dp[l][r]') + ' = arr[l..r] 合成一棵樹的最小成本；一片葉子不用付，對角線 = ' + mk(0) + '。' });
    let TOTALK = 0; for (let len = 2; len <= n; len++) TOTALK += (n - len + 1) * (len - 1);
    const bestK = Array.from({ length: n }, () => Array(n).fill(-1));
    let kc = 0, deepReads = 0;
    for (let len = 2; len <= n; len++) {
      for (let left = 0; left + len - 1 < n; left++) {
        const right = left + len - 1;
        let best = Infinity;                                  // dp[left][right] = INT_MAX
        for (let k = left; k < right; k++) {
          kc++;
          const a = dp[left][k], b = dp[k + 1][right], mL = maxLeaf[left][k], mR = maxLeaf[k + 1][right];
          const cost = a + b + mL * mR, prev = best, upd = cost < best;
          best = Math.min(best, cost);
          if (upd) bestK[left][right] = k;
          dp[left][right] = best;
          const only = right - left === 1, first = k === left, last = k === right - 1;
          let body = nw('cost = ' + a + ' + ' + b + ' + ' + mL + '×' + mR + ' = ' + mk(cost)) + '。';
          if (only) body += '只有一個切點，' + nw(D(left, right) + ' = ' + mk(best)) + '。';
          else if (first) body += '第一個切點，目前' + nw('最小 = ' + best) + '。';
          else body += (upd ? '比 ' + prev + ' 小，換成 ' + best : (cost === prev ? '和 ' + prev + ' 一樣，不換' : '比 ' + prev + ' 大，不換')) +
            (last ? '；' + nw(D(left, right) + ' = ' + mk(best)) + ' 定案。' : '。');
          // edge case:點出「按 len 算」→ 讀到的 dp[k+1][right] 早就算好;錯誤順序 D3 在這裡讀到 0
          let tail = '';
          if (opts.edge && k + 1 < right) {
            deepReads++;
            tail = deepReads === 1 ? ' · len ' + (right - k) + ' 先算好' : deepReads === 2 ? ' · 換順序就錯' : '';
            if (deepReads === 1) body += '按 len 算，' + nw(D(k + 1, right) + ' = ' + b) + ' 在 len ' + (right - k) + ' 就算好了。';
            if (deepReads === 2) body += '若 left、right 都由小到大（不按 len），' + D(k + 1, right) + ' 這時還是 0：' +
              nw('[' + D3_IN.join(',') + '] → ' + D3_GOT) + '（正解 ' + D3_OK + '）。';
          }
          snap({ phase: len - 1, l: left, r: right, k, len, kc, a, b, mL, mR, cost, prev, upd, best, first, last, only,
            text: cue(D(left, right) + ' · len ' + len + ' · k = ' + k + tail) + body });
        }
      }
    }
    const ANSWER = dp[0][n - 1], bk = bestK[0][n - 1];
    {
      const a = dp[0][bk], b = dp[bk + 1][n - 1], mL = maxLeaf[0][bk], mR = maxLeaf[bk + 1][n - 1];
      const why = bk === 0 ? '切在 ' + arr[0] + ' 的右邊：' + arr[0] + ' 自己一片，最後才和右邊合併。'
        : bk === n - 2 ? '切在 ' + arr[n - 1] + ' 的左邊：' + arr[n - 1] + ' 自己一片，最後才和左邊合併。'
        : '左 [0,' + bk + ']、右 [' + (bk + 1) + ',' + (n - 1) + '] 各自合好，最後才合併。';
      snap({ phase: n, done: true, l: 0, r: n - 1, k: bk, a, b, mL, mR, cost: ANSWER,
        text: cue('回傳 · ' + nw(D(0, n - 1) + ' = ' + ANSWER)) + '最小在 ' + nw('k = ' + mk(bk)) + '，' + why +
          '答案 ' + nw(D(0, n - 1) + ' = ' + mk(ANSWER)) + '。' });
    }

    // ── 每一步的膠囊(畫圖和量寬共用)──
    const TAGS = ['切點', '公式', '成本', '最小'];
    const PH = 34, GAP = 4;
    const T0 = { stroke: 'rgba(0,0,0,0)' };
    const DASH = t => ({ t, o: { dash: [3, 3], color: C.faint } });
    const BLUE = { fill: C.blueBg, stroke: C.blue, color: C.blueT }, OK = { fill: C.okBg, stroke: C.ok, color: C.okT },
          READ = { fill: C.marker, stroke: C.line, color: C.markerT }, PLAIN = { stroke: C.line2, color: C.ink };
    function pillsFor(s, compact) {
      const sp = compact ? '' : ' ';
      if (s.phase === 0) return [[DASH('還沒切')],
        [{ t: ['dp[l][k]', 'dp[k+1][r]', 'maxL×maxR'].join(sp + '+' + sp), o: PLAIN }], [DASH('還沒算')], [DASH('還沒算')]];
      const kr = [{ t: 'k' + sp + '=' + sp + s.k, o: s.done ? OK : BLUE },
        { t: '[' + s.l + ',' + s.k + ']', o: READ }, { t: '|', o: T0 }, { t: '[' + (s.k + 1) + ',' + s.r + ']', o: READ }];
      const f = [{ t: [D(s.l, s.k), D(s.k + 1, s.r), s.mL + '×' + s.mR].join(sp + '+' + sp), o: PLAIN }];
      const c = [{ t: [s.a, s.b, s.mL * s.mR].join(sp + '+' + sp) + sp + '=' + sp + s.cost, o: PLAIN }];
      const m = s.done ? [{ t: D(s.l, s.r) + sp + '=' + sp + s.cost, o: OK }]
        : [{ t: 'min(' + (s.prev === Infinity ? '∞' : s.prev) + ',' + sp + s.cost + ')' + sp + '=' + sp + s.best, o: s.upd ? BLUE : PLAIN }];
      return [kr, f, c, m];
    }
    const LEGEND = [['cur', '藍框=現在算的格', '藍框=現在'], ['read', '黃底=讀的兩段', '黃=讀'], ['todo', '虛線格=還沒算', '虛線=未算'],
                    ['base', '淡 0=一片葉子', '淡0=葉子'], ['seg', '深框=這一段 arr', '深框=區間'], ['cut', '藍線=切在 arr[k] 右邊', '藍線=切點'],
                    ['br', '括號=兩邊的 max', '括號=max'], ['upd', '藍膠囊=最小值更新', '藍=更新'], ['fin', '綠=答案', '綠=答案']];
    const legendSW = k => (k === 'cut' ? 10 : k === 'br' || k === 'upd' ? 22 : 18);
    const PHN = n + 1;
    const PH_LONG = ['maxLeaf'].concat([...Array(n - 1).keys()].map(i => 'len ' + (i + 2)), ['return']);
    const PH_SHORT = ['max'].concat([...Array(n - 1).keys()].map(i => 'len' + (i + 2)), ['答案']);
    const qStr = s => s.kc ? '第 ' + s.kc + ' / ' + TOTALK + ' 個 k · ' + D(s.l, s.r) : (s.done ? '全部試完' : '還沒開始切');
    const Q_SAMPLE = qStr({ kc: TOTALK, l: n - 1, r: n - 1 });

    function layout(w) {
      const L = {};
      L.PAD = w < 420 ? 10 : (w < 760 ? 12 : 24);
      L.small = w < 420;
      L.pSize = L.small ? 13 : 14; L.pGap = L.small ? 7 : 9;
      const widest = compact => { let mx = 0;
        steps.forEach(s => pillsFor(s, compact).forEach(row => {
          mx = Math.max(mx, row.reduce((sum, p) => sum + GP.pillW(ctx, p.t, L.pSize), 0) + L.pGap * (row.length - 1));
        })); return mx; };
      ctx.font = GP.font(L.small ? 13 : 14);
      const tagText = Math.max(...TAGS.map(t => ctx.measureText(t).width));
      L.tagW = Math.ceil(tagText) + 12;
      L.LH = 28;                                           // 列索引(left)的寬度
      const TW = c => n * (c + GAP) - GAP, GX = c => (c >= 40 ? 36 : 28);
      const avail = w - 2 * L.PAD;
      let maxRow = widest(false); L.compact = false;
      const band1 = c => L.LH + TW(c) + GX(c) + L.tagW + maxRow;
      let wideCell = [42, 40, 38, 36].find(c => avail >= band1(c));
      if (!wideCell) { maxRow = widest(true); L.compact = true; wideCell = [42, 40, 38, 36].find(c => avail >= band1(c)); }
      if (!wideCell) { maxRow = widest(false); L.compact = false; if (maxRow > avail) { L.compact = true; maxRow = widest(true); } }
      L.narrow = !wideCell;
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
        L.cell = Math.max(30, Math.min(46, Math.floor((L.contentW - L.LH + GAP) / n) - GAP));
        L.gx = L.ox + (L.contentW - (L.LH + TW(L.cell))) / 2 + L.LH; L.titleX = L.ox;
        L.inlineTags = L.tagW + maxRow <= L.contentW;
        if (!L.inlineTags && !L.compact) {                 // 精簡版(拿掉 + = 兩邊的空格)放得下就讓標籤留在同一列
          const cw = widest(true); if (L.tagW + cw <= L.contentW) { L.compact = true; maxRow = cw; L.inlineTags = true; }
        }
        const blockW = L.inlineTags ? L.tagW + maxRow : Math.max(tagText, maxRow);
        L.RX = L.ox + Math.max(0, (L.contentW - blockW) / 2);
      }
      L.pitch = L.cell + GAP; L.TW = TW(L.cell); L.TH = n * L.pitch - GAP;
      L.vSize = L.cell >= 38 ? 16 : 15;

      // arr 的格子:撐開內容寬,最寬 96
      L.AG = L.small ? 18 : 22; L.BH = 36;
      L.boxW = Math.max(40, Math.min(96, Math.floor((L.contentW - (n - 1) * L.AG) / n)));
      L.AW = n * L.boxW + (n - 1) * L.AG; L.ax = L.ox + (L.contentW - L.AW) / 2;
      L.mSize = L.pSize;

      // ── BAND 2:階段列 + 答案(寬版在最下面,窄版搬到最上面)──
      ctx.font = GP.font(15); const headW = ctx.measureText('現在在哪一步').width;
      ctx.font = GP.font(14); const qW = ctx.measureText(Q_SAMPLE).width;
      const qSame = headW + 16 + qW <= L.contentW;
      function band2(y0) {
        L.B2_Y = y0;
        if (!L.narrow) {
          L.qText = qSame ? { x: L.ox + L.contentW, y: y0, align: 'right' } : { x: L.ox, y: y0 + 30, align: 'left' };
          const top = qSame ? y0 + 42 : y0 + 72;
          const ansW = L.contentW >= 520 ? 130 : 116, bw = (L.contentW - ansW - 14 - (PHN - 1) * 8) / PHN;
          ctx.font = GP.font(14); L.phaseShort = Math.max(...PH_LONG.map(t => ctx.measureText(t).width)) + 16 > bw;
          L.phase = [...Array(PHN).keys()].map(i => ({ x: L.ox + i * (bw + 8), y: top, w: bw }));
          L.ans = { x: L.ox + L.contentW - ansW, y: top, w: ansW };
          return top + PH / 2;
        }
        ctx.font = GP.font(14); const ansW = Math.max(ctx.measureText('答案 ?').width, ctx.measureText('答案 ' + ANSWER).width) + 24;
        const ansSame = headW + 12 + ansW <= L.contentW;
        L.ansSize = 14; L.noHead = !ansSame;
        L.ans = ansSame ? { x: L.ox + L.contentW - ansW, y: y0, w: ansW } : { x: L.ox, y: y0, w: L.contentW };
        const py = y0 + 44, bw = (L.contentW - (PHN - 1) * 6) / PHN;
        L.phaseShort = true;
        L.phSize = GP.fitSize(ctx, PH_SHORT, bw - 16, 14, 11);
        L.phase = [...Array(PHN).keys()].map(i => ({ x: L.ox + i * (bw + 6), y: py, w: bw }));
        L.qText = { x: L.ox, y: py + 36, align: 'left' };
        L.qSize = GP.fitSize(ctx, [Q_SAMPLE], L.contentW, 14, 11);
        return py + 44;
      }
      let y0 = 20;
      if (L.narrow) y0 = band2(24) + 36;
      // arr 帶
      L.A_HEAD = y0; L.A_IDX = y0 + 34; L.A_TOP = L.A_IDX + 18; L.A_BR = L.A_TOP + L.BH + 12; L.A_PILL = L.A_BR + 20;
      const arrBottom = L.A_PILL + 13;
      // dp 表
      L.HEAD_Y = arrBottom + 34; L.IDX_Y = L.HEAD_Y + 32; L.GY = L.IDX_Y + 20;
      const gridBottom = L.GY + L.TH, rowC = r => L.GY + r * Math.max(L.pitch, 38) + L.cell / 2;
      if (!L.narrow) {
        L.panelTitleY = L.HEAD_Y;
        L.rowY = [0, 1, 2, 3].map(i => ({ tag: rowC(i), pill: rowC(i) }));
        L.panelBottom = Math.max(gridBottom, rowC(3) + 13);
      } else {
        L.panelTitleY = gridBottom + 34;
        let y = L.panelTitleY + 34;
        const rowH = L.small ? 34 : 38;
        L.rowY = [0, 1, 2, 3].map(() => {
          if (L.inlineTags) { const o = { tag: y, pill: y }; y += rowH; return o; }
          const o = { tag: y, pill: y + 28 }; y += 64; return o;
        });
        L.panelBottom = y - (L.inlineTags ? rowH : 64) + (L.inlineTags ? 13 : 41);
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

    function bracket(x1, x2, y) {
      ctx.save(); ctx.strokeStyle = C.line2; ctx.lineWidth = 1.5; ctx.beginPath();
      ctx.moveTo(x1, y - 6); ctx.lineTo(x1, y); ctx.lineTo(x2, y); ctx.lineTo(x2, y - 6); ctx.stroke(); ctx.restore();
    }
    function vline(x, y1, y2) {
      ctx.save(); ctx.strokeStyle = C.blue; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath();
      ctx.moveTo(x, y1); ctx.lineTo(x, y2); ctx.stroke(); ctx.restore();
    }

    function drawLegend() {
      L.legendRows.forEach((row, ri) => {
        let x = L.ox + (L.contentW - row.w) / 2; const y = L.LEGEND_Y + ri * 26;
        row.items.forEach(i => {
          const key = LEGEND[i][0], t = LEGEND[i][L.legendIdx];
          if (key === 'cur') GP.rr(ctx, x + 1, y - 7, 16, 16, 3, { fill: C.blueBg, stroke: C.blue, lw: 2.4 });
          if (key === 'read') GP.rr(ctx, x, y - 8, 18, 16, 3, { fill: C.marker, stroke: C.line });
          if (key === 'todo') GP.rr(ctx, x, y - 8, 18, 16, 3, { stroke: C.line, dash: [3, 2] });
          if (key === 'base') GP.rr(ctx, x, y - 8, 18, 16, 3, { stroke: C.line });
          if (key === 'seg') GP.rr(ctx, x + 1, y - 7, 16, 14, 3, { fill: C.cell, stroke: C.line2, lw: 1.5 });
          if (key === 'cut') vline(x + 5, y - 8, y + 8);
          if (key === 'br') bracket(x + 2, x + 20, y + 4);
          if (key === 'upd') GP.rr(ctx, x, y - 7, 22, 14, 3, { fill: C.blueBg, stroke: C.blue });
          if (key === 'fin') GP.rr(ctx, x, y - 8, 18, 16, 3, { fill: C.okBg, stroke: C.ok, lw: 1.5 });
          GP.text(ctx, t, x + legendSW(key) + 6, y + 1, { size: 13, color: C.dim });
          x += L.legendW[i] + 14;
        });
      });
    }

    function draw() {
      const w = fit(), s = steps[step];
      GP.clear(ctx, w, L.H);
      const has = s.phase > 0;

      // BAND · arr(這一段 + 切點 + 兩邊的 max)
      GP.title(ctx, 'arr · 切成左右兩段', L.titleX, L.A_HEAD);
      const bxL = i => L.ax + i * (L.boxW + L.AG), bcx = i => bxL(i) + L.boxW / 2;
      for (let i = 0; i < n; i++) {
        const inSeg = has && i >= s.l && i <= s.r, out = has && !inSeg;
        GP.text(ctx, String(i), bcx(i), L.A_IDX, { size: 12, color: C.faint, align: 'center' });
        GP.rr(ctx, bxL(i), L.A_TOP, L.boxW, L.BH, 4, inSeg ? { fill: C.cell, stroke: C.line2, lw: 1.5 } : { fill: out ? null : C.cell, stroke: C.line });
        GP.text(ctx, String(arr[i]), bcx(i), L.A_TOP + L.BH / 2 + 1, { size: 16, color: out ? C.faint : C.ink, align: 'center' });
      }
      if (has) {
        const cx = bxL(s.k) + L.boxW + L.AG / 2;
        vline(cx, L.A_TOP - 5, L.A_TOP + L.BH + 5);
        const parts = [[s.l, s.k, 'maxL ' + s.mL], [s.k + 1, s.r, 'maxR ' + s.mR]];
        parts.forEach(([a, b, t]) => {
          const x1 = bxL(a) + 3, x2 = bxL(b) + L.boxW - 3;
          bracket(x1, x2, L.A_BR);
          const pw = GP.pillW(ctx, t, L.mSize);
          const px = Math.max(L.ox, Math.min(L.ox + L.contentW - pw, (x1 + x2) / 2 - pw / 2));   // 單格那一段比膠囊窄:貼齊內容邊
          GP.pill(ctx, px, L.A_PILL, t, { size: L.mSize, stroke: C.line2, color: C.ink });
        });
      }

      // BAND · dp 表(列 left、欄 right,只用上三角)
      const { gx, GY, cell, pitch } = L, cx = c => gx + c * pitch + cell / 2, cy = r => GY + r * pitch + cell / 2;
      GP.title(ctx, 'dp[left][right] 表', L.titleX, L.HEAD_Y);
      for (let c = 0; c < n; c++) GP.text(ctx, String(c), cx(c), L.IDX_Y, { size: 12, color: C.faint, align: 'center' });
      for (let r = 0; r < n; r++) GP.text(ctx, String(r), gx - 16, cy(r), { size: 12, color: C.faint, align: 'center' });
      const isAt = (p, r, c) => p && p[0] === r && p[1] === c;
      const cur = s.phase > 0 && !s.done ? [s.l, s.r] : null;
      const reads = has ? [[s.l, s.k], [s.k + 1, s.r]] : [];
      for (let r = 0; r < n; r++) for (let c = r; c < n; c++) {
        const x = gx + c * pitch, y = GY + r * pitch, v = s.dp[r][c], diag = r === c;
        const isCur = isAt(cur, r, c), isRead = reads.some(p => isAt(p, r, c)), isFin = s.done && r === 0 && c === n - 1;
        if (v === null) { GP.rr(ctx, x, y, cell, cell, 5, { stroke: C.line, dash: [4, 3] }); continue; }
        const fill = isCur ? C.blueBg : isFin ? C.okBg : isRead ? C.marker : (diag ? null : C.cell);
        GP.rr(ctx, x, y, cell, cell, 5, { fill, stroke: isFin ? C.ok : C.line, lw: isFin ? 1.5 : 1 });
        if (isCur) GP.rr(ctx, x + 1.5, y + 1.5, cell - 3, cell - 3, 5, { stroke: C.blue, lw: 3 });
        const col = isCur ? C.blueT : isFin ? C.okT : isRead ? C.markerT : diag ? C.faint : C.ink;
        GP.text(ctx, String(v), x + cell / 2, y + cell / 2 + 1, { size: L.vSize, color: col, align: 'center' });
      }

      // 這一格怎麼算:切點 / 公式 / 成本 / 最小
      GP.title(ctx, s.done ? '答案怎麼來' : '這一格怎麼算', L.RX, L.panelTitleY);
      const rows = pillsFor(s, L.compact);
      rows.forEach((row, i) => {
        const yy = L.rowY[i];
        GP.text(ctx, TAGS[i], L.RX, yy.tag, { size: L.small ? 13 : 14, color: C.dim });
        let x = L.RX + (L.inlineTags ? L.tagW : 0);
        row.forEach(p => { x += GP.pill(ctx, x, yy.pill, p.t, Object.assign({ size: L.pSize }, p.o)) + L.pGap; });
      });

      drawLegend();

      // BAND 2 · 階段 + 答案
      if (!L.noHead) GP.title(ctx, '現在在哪一步', L.ox, L.B2_Y);
      GP.text(ctx, qStr(s), L.qText.x, L.qText.y, { size: L.qSize || 14, color: s.kc ? C.blue : C.faint, align: L.qText.align });
      (L.phaseShort ? PH_SHORT : PH_LONG).forEach((lab, i) => {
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


  // C · 寫法 B 一般情況 [5,2,1,3] → 23 · D · 寫法 B Edge case 嚴格遞減 [4,3,2,1] → 20
  init('vbg', [5, 2, 1, 3]); init('vbe', [4, 3, 2, 1], { edge: true });
})();
