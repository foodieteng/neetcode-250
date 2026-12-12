/* ============================================================
   P1043 · Partition Array for Maximum Sum — 1-D DP · viz(方格筆記本主題)
   dp[i] = 前 i 個數切好之後的最大總和;dp[0] = 0。
   對每個 i,L 從 1 試到 min(k, i):最後一段 = arr[i−L..i−1],
     curMx = max(curMx, arr[i−L])           (往左多包一個數,順手更新最大值)
     dp[i] = max(dp[i], dp[i−L] + curMx×L)  (最後一段全變成 curMx)
   答案 dp[n]。steps[] 照使用者的程式逐步模擬,畫面和說明都從同一份 steps[] 產生。
   每個 i 跑完多一步「定案」:內層迴圈被哪個條件擋下、勝出的 L。
   最後一步從 dp[n] 沿勝出的 L 回推最佳切法,在 arr 列上畫切點。

   版面:arr 一列在上(往右錯開半格),dp 一列在下;dp[i] 正好對齊「前 i 個數」的切點。

   兩個實例(同一支 JS):
     init('vag', 一般情況 [1,15,7,9,2,5,10], k = 3 → 84)
     init('vae', edge case [3,1,2,0], k = 3 → 10;只試 L = 1 和 L = k 的寫法得到 9)

   響應式版面(不靠橫向捲動):
     寬版  BAND 1 左 arr / dp / 右「這一步怎麼算」(三列,對齊 arr 列、兩列之間、dp 列)
           圖例 → BAND 2 階段列 + 答案
     窄版  階段列 + 答案 → arr / dp → 這一步怎麼算 → 圖例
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

  const arr = input.arr, k = input.k, n = arr.length;
  const cue = t => '<span class="gp-cue">' + t + '</span><br>';
  const nw = t => '<span class="gp-nw">' + t + '</span>';
  const mk = t => '<mark>' + t + '</mark>';
  const D = i => 'dp[' + i + ']';
  const rng = (a, b) => 'arr[' + a + '..' + b + ']';

  // ── 錯誤寫法(只用在 edge case 的說明;數字一樣由程式算出來)──
  function variant(kind) {
    const d = Array(n + 1).fill(0);
    for (let i = 1; i <= n; i++) {
      let cm = 0;
      for (let L = 1; L <= k && L <= i; L++) {
        if (kind === 'ends') {                                 // 只試 L = 1 和 L = k
          if (L !== 1 && L !== k) continue;
          cm = Math.max(...arr.slice(i - L, i));
          d[i] = Math.max(d[i], d[i - L] + cm * L); continue;
        }
        const v = kind === 'arrL' ? arr[L] : kind === 'arrL1' ? arr[L - 1] : arr[i - L];
        cm = Math.max(cm, v === undefined ? 0 : v);
        d[i] = Math.max(d[i], d[i - L] + (kind === 'noL' ? cm : cm * L));
      }
    }
    return d[n];
  }

  // ── 逐步模擬(和 code 一模一樣的迴圈)──
  const dp = Array(n + 1).fill(0);
  const win = Array(n + 1).fill(0);
  const steps = [];
  const snap = o => steps.push(Object.assign({ dp: dp.slice() }, o));
  snap({ phase: 0, upto: 0,
    text: cue('開表 · ' + nw('n = ' + n + ' · k = ' + k)) + nw('dp[i]') + ' = 前 i 個數切好的最大總和,開 ' + (n + 1) + ' 格、全是 0;' +
      nw('dp[0] = ' + mk(0)) + '。dp[i] 對齊 arr 前 i 個數後面的切點。' });
  let t = 0;
  for (let i = 1; i <= n; i++) {
    let curMx = 0, L = 1;
    for (; L <= k && L <= i; L++) {
      const cmOld = curMx, old = dp[i];
      curMx = Math.max(curMx, arr[i - L]);
      const cand = dp[i - L] + curMx * L;
      dp[i] = Math.max(dp[i], cand);
      const upd = cand > old;
      if (upd) win[i] = L;
      snap({ phase: 1, upto: i, i, L, t: ++t, cmOld, cm: curMx, cand, old, val: dp[i], upd, base: dp[i - L] });
    }
    snap({ phase: 2, upto: i, i, stopL: L, okK: L <= k, okI: L <= i, win: win[i], val: dp[i], base: dp[i - win[i]], winCm: Math.max(...arr.slice(i - win[i], i)) });
  }
  const ANSWER = dp[n], TOTAL = t;
  const segs = []; for (let i = n; i > 0; i -= win[i]) segs.unshift([i - win[i], i]);
  const path = [0].concat(segs.map(s => s[1]));
  const segMx = s => Math.max(...arr.slice(s[0], s[1]));
  const wrong = { ends: variant('ends'), arrL: variant('arrL'), arrL1: variant('arrL1'), noL: variant('noL') };
  const endsMiss = wrong.ends !== ANSWER;                    // 只試兩端的寫法在這個輸入會錯 → edge case 的說明

  // 說明文字
  steps.forEach(s => {
    if (s.phase === 1) {
      const { i, L } = s;
      let body = '最後一段 ' + nw(rng(i - L, i - 1)) + ',新包進 ' + nw('arr[' + (i - L) + '] = ' + arr[i - L]) + ',' + nw('curMx = ' + mk(s.cm)) + '。候選 ' +
        nw(D(i - L) + ' + ' + s.cm + '×' + L + ' = ' + s.base + ' + ' + s.cm * L + ' = ' + mk(s.cand)) +
        (s.upd ? ',比 ' + s.old + ' 大 → 更新。' : ',沒有比 ' + s.old + ' 大 → 不更新。');
      if (endsMiss && L !== 1 && L !== k && win[i] === L) body += '只試 L = 1 和 L = k 的寫法不會試這一步,最後得到 ' + mk(wrong.ends) + '。';
      s.text = cue(nw(D(i) + ' · L = ' + L)) + body;
    } else if (s.phase === 2) {
      const { i, stopL: L } = s;
      let why;
      if (!s.okK && !s.okI) why = nw('L <= k') + ' 和 ' + nw('L <= i') + ' 同時不成立,兩個條件一起擋下。';
      else if (!s.okI) why = nw('L <= k') + ' 還成立,是 ' + nw('L <= i') + ' 擋下:前面只有 ' + i + ' 個數。';
      else why = nw('L <= i') + ' 還成立,是 ' + nw('L <= k') + ' 擋下:一段最長 ' + k + ' 個。';
      const c = !s.okI ? L + ' <= ' + i : L + ' <= ' + k;
      s.text = cue(nw('i = ' + i + ' · L = ' + L + ' · ' + c + ' 不成立')) + why + '勝出 ' + nw('L = ' + s.win) + ',' + nw(D(i) + ' = ' + mk(s.val)) + ' 定案。';
    }
  });
  let fin = '從 ' + D(n) + ' 沿勝出的 L 往回推,切成 ' + segs.map(s => '[' + arr.slice(s[0], s[1]).join(',') + ']').join(' | ') + ',' +
    nw(segs.map(s => segMx(s) + '×' + (s[1] - s[0])).join(' + ') + ' = ' + mk(ANSWER)) + '。';
  if (endsMiss) fin += '錯誤寫法:arr[L] → ' + wrong.arrL + '、arr[L−1] → ' + wrong.arrL1 + '、只試 L = 1 和 k → ' + wrong.ends + '、少乘 L → ' + wrong.noL + '。';
  snap({ phase: 3, upto: n, done: true, text: cue('完成 · ' + nw('答案 ' + D(n) + ' = ' + ANSWER)) + fin });

  // ── 每一步的膠囊(畫圖和量寬共用)──
  const PH = 34;
  const OK = { fill: C.okBg, stroke: C.ok, color: C.okT }, NO = { fill: C.noBg, stroke: C.no, color: C.noT };
  const BLUE = { fill: C.blueBg, stroke: C.blue, color: C.blueT }, PLAIN = {};
  function pillsFor(s) {
    if (s.phase === 0) return { tags: ['L · curMx', '候選值', 'dp[i]'], rows: [
      [{ t: '還沒開始', o: { dash: [3, 3], color: C.faint } }],
      [{ t: '還沒有候選值', o: { dash: [3, 3], color: C.faint } }],
      [{ t: 'dp[0] = 0', o: BLUE }]] };
    if (s.phase === 1) return { tags: ['L · curMx', '候選值', 'dp[i]'], rows: [
      [{ t: 'L = ' + s.L, o: PLAIN }, { t: 'curMx = max(' + s.cmOld + ', ' + arr[s.i - s.L] + ') = ' + s.cm, o: s.cm !== s.cmOld ? BLUE : PLAIN }],
      [{ t: D(s.i - s.L) + ' + ' + s.cm + '×' + s.L + ' = ' + s.base + ' + ' + s.cm * s.L + ' = ' + s.cand, o: s.upd ? OK : NO }],
      [{ t: D(s.i) + ' = max(' + s.old + ', ' + s.cand + ') = ' + s.val, o: s.upd ? BLUE : PLAIN }]] };
    if (s.phase === 2) return { tags: ['迴圈條件', '勝出', 'dp[i]'], rows: [
      [{ t: 'L <= k:' + s.stopL + ' <= ' + k, o: s.okK ? OK : NO }, { t: 'L <= i:' + s.stopL + ' <= ' + s.i, o: s.okI ? OK : NO }],
      [{ t: 'L = ' + s.win + ':' + D(s.i - s.win) + ' + ' + s.winCm + '×' + s.win + ' = ' + s.val, o: PLAIN }],
      [{ t: D(s.i) + ' = ' + s.val + ' 定案', o: PLAIN }]] };
    return { tags: ['切法', '總和', '答案'], rows: [
      segs.map(sg => ({ t: segMx(sg) + '×' + (sg[1] - sg[0]) + '=' + segMx(sg) * (sg[1] - sg[0]), o: OK })),
      [{ t: segs.map(sg => segMx(sg) * (sg[1] - sg[0])).join(' + ') + ' = ' + ANSWER, o: OK }],
      [{ t: D(n) + ' = ' + ANSWER, o: OK }]] };
  }
  const ALL_TAGS = [...new Set(steps.flatMap(s => pillsFor(s).tags))];
  const LEGEND = [['seg', '黃底=最後一段 arr[i−L..i−1]', '黃=最後一段'], ['cur', '藍框=新包進的數、正在算的 dp[i]', '藍框=新數/算的格'],
                  ['chg', '藍底=這一步改變的', '藍底=改變'], ['read', '深框=讀到的 dp[i−L]', '深框=讀'],
                  ['cmp', '綠/紅=更新或成立 / 不更新或不成立', '綠是/紅否'], ['todo', '虛線格=還沒算(值 0)', '虛線=未算'],
                  ['cut', '粗線=最佳切點', '粗線=切點'], ['fin', '綠格=最佳切法', '綠=切法'], ['path', '深虛線框=回推經過', '虛線框=回推']];
  const legendSW = key => (key === 'cmp' ? 30 : key === 'cut' ? 10 : 18);
  const PH_LONG = ['開表', '① 試最後一段 L', '② 定案 dp[i]', '③ 回推切法'], PH_SHORT = ['開表', '① 試 L', '② 定案', '③ 回推'], PH_TINY = ['開表', '試L', '定案', '回推'];
  const qOf = s => s.phase === 1 ? '算 ' + D(s.i) + ' · L = ' + s.L + ' · 第 ' + s.t + ' / ' + TOTAL + ' 次'
    : s.phase === 2 ? '算 ' + D(s.i) + ' · 定案' : s.done ? '全部算完' : '還沒開始算';

  function layout(w) {
    const L = {};
    L.PAD = w < 420 ? 10 : (w < 760 ? 12 : 24);
    L.small = w < 420;
    L.pSize = L.small ? 13 : 14; L.pGap = L.small ? 7 : 9;
    const rowW = row => row.reduce((sum, p) => sum + GP.pillW(ctx, p.t, L.pSize), 0) + L.pGap * (row.length - 1);
    let maxRow = 0;
    steps.forEach(s => pillsFor(s).rows.forEach(row => { maxRow = Math.max(maxRow, rowW(row)); }));
    ctx.font = GP.font(L.small ? 13 : 14);
    const tagText = Math.max(...ALL_TAGS.map(x => ctx.measureText(x).width));
    L.tagW = Math.ceil(tagText) + 12;
    ctx.font = GP.font(14); const arrTagW = ctx.measureText('arr').width, dpTagW = ctx.measureText('dp').width;
    // 列名 arr / dp 的寬度:arr 列往右錯開半格,所以 arr 的列名可以多用半格
    const lhFor = (c, g) => Math.ceil(Math.max(arrTagW + 12 - (c + g) / 2, dpTagW + 12));
    L.gap = 6;
    const SW = c => lhFor(c, L.gap) + (n + 1) * (c + L.gap) - L.gap, GX = c => (c >= 40 ? 36 : 28);
    const avail = w - 2 * L.PAD;
    const band1 = c => SW(c) + GX(c) + L.tagW + maxRow;
    const wideCell = [42, 40, 38, 36].find(c => avail >= band1(c));
    L.narrow = !wideCell;
    // 窄版還是放不下最寬的膠囊列(等寬字比較寬):膠囊字級往下縮,最小 11px
    while (L.narrow && maxRow > avail && L.pSize > 11) {
      L.pSize--; L.pGap = Math.min(L.pGap, 6); maxRow = 0;
      steps.forEach(s => pillsFor(s).rows.forEach(row => { maxRow = Math.max(maxRow, rowW(row)); }));
    }
    if (!L.narrow) {
      L.cell = wideCell;
      L.contentW = Math.min(avail, Math.max(band1(L.cell), 520));
      L.ox = (w - L.contentW) / 2;
      const bx = L.ox + (L.contentW - band1(L.cell)) / 2;
      L.LH = lhFor(L.cell, L.gap); L.gx = bx + L.LH; L.titleX = bx;
      L.RX = bx + SW(L.cell) + GX(L.cell);
      L.inlineTags = true;
    } else {
      L.contentW = avail; L.ox = L.PAD;
      const fitCell = g => Math.floor((L.contentW - (dpTagW + 12) + g) / (n + 1)) - g;
      if (fitCell(6) < 30) L.gap = 4;                      // 很窄:格距 6 → 4,格子留大一點
      L.cell = Math.max(20, Math.min(42, fitCell(L.gap)));
      const bx = L.ox + (L.contentW - SW(L.cell)) / 2;
      L.LH = lhFor(L.cell, L.gap); L.gx = bx + L.LH; L.titleX = bx;
      L.inlineTags = L.tagW + maxRow <= L.contentW;
      const blockW = L.inlineTags ? L.tagW + maxRow : Math.max(tagText, maxRow);
      L.RX = L.ox + Math.max(0, (L.contentW - blockW) / 2);
    }
    L.pitch = L.cell + L.gap;
    L.vSize = L.cell >= 34 ? 16 : (L.cell >= 28 ? 15 : (L.cell >= 25 ? 14 : (L.cell >= 22 ? 13 : 12)));

    // ── BAND 2:階段列 + 答案(寬版在最下面,窄版搬到最上面)──
    ctx.font = GP.font(15); const headW = ctx.measureText('現在在哪一步').width;
    ctx.font = GP.font(14); const qW = Math.max(...steps.map(s => ctx.measureText(qOf(s)).width));
    const qSame = headW + 16 + qW <= L.contentW;
    function band2(y0) {
      L.B2_Y = y0;
      if (!L.narrow) {
        L.qText = qSame ? { x: L.ox + L.contentW, y: y0, align: 'right' } : { x: L.ox, y: y0 + 30, align: 'left' };
        const top = qSame ? y0 + 42 : y0 + 72;
        const ansW = L.contentW >= 520 ? 140 : 120, bw = (L.contentW - ansW - 14 - 3 * 8) / 4;
        ctx.font = GP.font(14); L.phaseShort = Math.max(...PH_LONG.map(x => ctx.measureText(x).width)) + 16 > bw;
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
      if (Math.max(...PH_SHORT.map(x => ctx.measureText(x).width)) + 16 > bw) { L.phaseTiny = true; L.phSize = 13; }
      L.phase = [0, 1, 2, 3].map(i => ({ x: L.ox + i * (bw + 6), y: py, w: bw }));
      L.qText = { x: L.ox, y: py + 36, align: 'left' };
      L.qSize = GP.fitSize(ctx, steps.map(qOf), L.contentW - 2, 14, 11);
      return py + 44;
    }
    let y0 = 20;
    if (L.narrow) y0 = band2(24) + 36;
    L.HEAD_Y = y0; L.IDX_Y = y0 + 34;
    L.ARR_T = L.IDX_Y + 20; L.ARR_C = L.ARR_T + L.cell / 2;
    L.DP_T = L.ARR_T + L.cell + 44; L.DP_C = L.DP_T + L.cell / 2;
    L.DIDX_Y = L.DP_T + L.cell + 18;
    const structBottom = L.DIDX_Y + 8;
    if (!L.narrow) {
      L.panelTitleY = L.HEAD_Y;
      const mid = (L.ARR_C + L.DP_C) / 2;
      L.rowY = [L.ARR_C, mid, L.DP_C].map(y => ({ tag: y, pill: y }));
      L.panelBottom = Math.max(structBottom, L.DP_C + 13);
    } else {
      L.panelTitleY = structBottom + 30;
      let y = L.panelTitleY + 34;
      const rowH = L.small ? 34 : 38;
      L.rowY = [0, 1, 2].map(() => {
        if (L.inlineTags) { const o = { tag: y, pill: y }; y += rowH; return o; }
        const o = { tag: y, pill: y + 30 }; y += 66; return o;
      });
      L.panelBottom = y - (L.inlineTags ? rowH : 66) + (L.inlineTags ? 13 : 43);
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

  const vline = (x, y1, y2, color, lw, dash) => {
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round'; if (dash) ctx.setLineDash(dash);
    ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x, y2); ctx.stroke(); ctx.restore();
  };

  function drawLegend() {
    L.legendRows.forEach((row, ri) => {
      let x = L.ox + (L.contentW - row.w) / 2; const y = L.LEGEND_Y + ri * 26;
      row.items.forEach(i => {
        const key = LEGEND[i][0], tx = LEGEND[i][L.legendIdx];
        if (key === 'seg') GP.rr(ctx, x, y - 8, 18, 16, 3, { fill: C.marker, stroke: C.line });
        if (key === 'cur') GP.rr(ctx, x + 1, y - 7, 16, 14, 3, { stroke: C.blue, lw: 2.4 });
        if (key === 'chg') GP.rr(ctx, x, y - 8, 18, 16, 8, { fill: C.blueBg, stroke: C.blue });
        if (key === 'read') GP.rr(ctx, x + 1, y - 7, 16, 14, 3, { fill: C.marker, stroke: C.line2, lw: 2 });
        if (key === 'cmp') { GP.rr(ctx, x, y - 8, 14, 16, 7, { fill: C.okBg, stroke: C.ok }); GP.rr(ctx, x + 16, y - 8, 14, 16, 7, { fill: C.noBg, stroke: C.no }); }
        if (key === 'todo') GP.rr(ctx, x, y - 8, 18, 16, 3, { stroke: C.line, dash: [3, 2] });
        if (key === 'cut') vline(x + 5, y - 9, y + 9, C.line2, 3);
        if (key === 'fin') GP.rr(ctx, x, y - 8, 18, 16, 3, { fill: C.okBg, stroke: C.ok });
        if (key === 'path') GP.rr(ctx, x, y - 8, 18, 16, 3, { stroke: C.line2, lw: 1.6, dash: [3, 2] });
        GP.text(ctx, tx, x + legendSW(key) + 6, y + 1, { size: 13, color: C.dim });
        x += L.legendW[i] + 14;
      });
    });
  }

  function draw() {
    const w = fit(), s = steps[step];
    GP.clear(ctx, w, L.H);
    const { gx, cell, pitch } = L;
    const ax = j => gx + pitch / 2 + j * pitch, dx = i => gx + i * pitch;

    // BAND 1 · arr / dp
    GP.title(ctx, 'arr 和 dp(dp[i] = 前 i 個)', L.titleX, L.HEAD_Y);
    GP.text(ctx, 'arr', L.titleX, L.ARR_C, { size: 14, color: C.dim });
    GP.text(ctx, 'dp', L.titleX, L.DP_C, { size: 14, color: C.dim });

    // 這一步的最後一段 / 讀到的 dp / 正在算的 dp
    let seg = null, newJ = -1, readI = -1, curI = -1, chg = false;
    if (s.phase === 1) { seg = [s.i - s.L, s.i]; newJ = s.i - s.L; readI = s.i - s.L; curI = s.i; chg = s.upd; }
    if (s.phase === 2) { seg = [s.i - s.win, s.i]; readI = s.i - s.win; curI = s.i; }
    if (s.phase === 0) chg = true;
    for (let j = 0; j < n; j++) {
      const x = ax(j), y = L.ARR_T, inSeg = seg && j >= seg[0] && j < seg[1];
      GP.text(ctx, String(j), x + cell / 2, L.IDX_Y, { size: 12, color: C.faint, align: 'center' });
      const o = s.done ? { fill: C.okBg, stroke: C.ok } : inSeg ? { fill: C.marker, stroke: C.line } : { fill: C.cell, stroke: C.line };
      GP.rr(ctx, x, y, cell, cell, 5, o);
      if (j === newJ) GP.rr(ctx, x + 1.5, y + 1.5, cell - 3, cell - 3, 5, { stroke: C.blue, lw: 3 });
      GP.text(ctx, String(arr[j]), x + cell / 2, y + cell / 2 + 1, { size: L.vSize, color: s.done ? C.okT : inSeg ? C.markerT : C.ink, align: 'center' });
    }
    if (s.done) segs.slice(0, -1).forEach(sg => vline(dx(sg[1]) + cell / 2, L.ARR_T - 7, L.ARR_T + cell + 7, C.line2, 3));

    for (let i = 0; i <= n; i++) {
      const x = dx(i), y = L.DP_T;
      GP.text(ctx, String(i), x + cell / 2, L.DIDX_Y, { size: 12, color: C.faint, align: 'center' });
      if (i > s.upto) {
        GP.rr(ctx, x, y, cell, cell, 5, { stroke: C.line, dash: [4, 3] });
        GP.text(ctx, '0', x + cell / 2, y + cell / 2 + 1, { size: L.vSize, color: C.faint, align: 'center' });
        continue;
      }
      const isCur = i === curI || (s.phase === 0 && i === 0), isRead = i === readI, onPath = s.done && path.includes(i);
      const ansCell = s.done && i === n;
      const fill = (isCur && chg) ? C.blueBg : isRead ? C.marker : ansCell ? C.okBg : C.cell;
      GP.rr(ctx, x, y, cell, cell, 5, onPath ? { fill, stroke: C.line2, lw: 1.6, dash: [4, 3] } : { fill, stroke: ansCell ? C.ok : C.line });
      if (isRead) GP.rr(ctx, x + 2, y + 2, cell - 4, cell - 4, 4, { stroke: C.line2, lw: 2 });
      if (isCur) GP.rr(ctx, x + 1.5, y + 1.5, cell - 3, cell - 3, 5, { stroke: C.blue, lw: 3 });
      const col = (isCur && chg) ? C.blueT : isRead ? C.markerT : ansCell ? C.okT : C.ink;
      GP.text(ctx, String(s.dp[i]), x + cell / 2, y + cell / 2 + 1, { size: L.vSize, color: col, align: 'center' });
    }

    // 這一步怎麼算
    GP.title(ctx, '這一步怎麼算', L.RX, L.panelTitleY);
    const P = pillsFor(s);
    [0, 1, 2].forEach(r => {
      const yy = L.rowY[r];
      GP.text(ctx, P.tags[r], L.RX, yy.tag, { size: L.small ? 13 : 14, color: C.dim });
      let x = L.RX + (L.inlineTags ? L.tagW : 0);
      P.rows[r].forEach(p => { x += GP.pill(ctx, x, yy.pill, p.t, Object.assign({ size: L.pSize }, p.o)) + L.pGap; });
    });

    drawLegend();

    // BAND 2 · 階段 + 答案
    if (!L.noHead) GP.title(ctx, '現在在哪一步', L.ox, L.B2_Y);
    GP.text(ctx, qOf(s), L.qText.x, L.qText.y, { size: L.qSize || 14, color: (s.phase === 1 || s.phase === 2) ? C.blue : C.faint, align: L.qText.align });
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


// A · 一般情況(官方範例 1) · B · Edge case(三種停止條件都出現;最佳切法是兩段長度 2)
init('vag', { arr: [1, 15, 7, 9, 2, 5, 10], k: 3 }); init('vae', { arr: [3, 1, 2, 0], k: 3 });
