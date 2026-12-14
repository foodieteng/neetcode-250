/* ============================================================
   P1092 · Shortest Common Supersequence — LCS 表 + 回推 · viz(方格筆記本主題)
   照使用者的程式逐步模擬:
     ① 填表  dp[i][j] = str1 前 i 個、str2 前 j 個的 LCS 長度(列優先逐格)
     ② 回推  while (i > 0 && j > 0):相等 → 寫一次、往左上;
             不等 → dp[i−1][j] >= dp[i][j−1] 往上(寫 str1[i−1]),否則往左(寫 str2[j−1])
     ③ 收尾  while (i > 0) res += str1[--i];  while (j > 0) res += str2[--j];
     ④ 反轉  res 是倒著寫的,reverse 後才是答案
   畫面和說明都從同一份 steps[] 產生。

   兩個實例(同一支 JS):
     init('vag', 一般情況 "abac" / "cab" → "cabac")
     init('vae', edge case "ab" / "bc" → "abc";往左一次、str1 剩下 'a')

   響應式版面(不靠橫向捲動):
     寬版  BAND 1 左 dp 表 / 右「這一步做什麼」(判斷、動作、res、反轉後),圖例 → BAND 2 階段列 + 答案
     窄版  階段列 + 答案 → dp 表 → 這一步做什麼 → 圖例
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

  const A = input.str1, B = input.str2, m = A.length, n = B.length;
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(null));
  const steps = [];
  const cue = t => '<span class="gp-cue">' + t + '</span><br>';
  const nw = t => '<span class="gp-nw">' + t + '</span>';
  const D = (i, j) => 'dp[' + i + '][' + j + ']';
  const q = c => "'" + c + "'", qq = s => '"' + s + '"';
  const snap = o => steps.push(Object.assign({ dp: dp.map(r => r.slice()), res: [], newIdx: -1 }, o));
  const ST = {
    ok: { fill: C.okBg, stroke: C.ok, color: C.okT }, no: { fill: C.noBg, stroke: C.no, color: C.noT },
    blue: { fill: C.blueBg, stroke: C.blue, color: C.blueT }, read: { fill: C.marker, stroke: C.line, color: C.markerT },
    plain: { fill: C.cell, stroke: C.line, color: C.ink }, dash: { dash: [3, 3], color: C.faint }
  };
  const cmpPills = (i, j, a, b) => [{ t: 'str1[' + (i - 1) + '] = ' + a, o: a === b ? ST.ok : ST.no, c: 'str1[' + (i - 1) + ']=' + a },
    { t: a === b ? '=' : '≠', o: { stroke: 'rgba(0,0,0,0)', color: a === b ? C.okT : C.noT } },
    { t: 'str2[' + (j - 1) + '] = ' + b, o: a === b ? ST.ok : ST.no, c: 'str2[' + (j - 1) + ']=' + b }];
  const condPills = (i, j) => [{ t: 'i = ' + i, o: i > 0 ? ST.ok : ST.no }, { t: 'j = ' + j, o: j > 0 ? ST.ok : ST.no }];

  // ── ① 填表(和 code 一模一樣的迴圈)──
  for (let i = 0; i <= m; i++) dp[i][0] = 0;
  for (let j = 0; j <= n; j++) dp[0][j] = 0;
  snap({ phase: 0, cmp: [{ t: '還沒比較', o: ST.dash }], act: [{ t: '還沒開始', o: ST.dash }], q: '還沒開始填',
    text: cue('初始化') + nw('dp[i][j]') + ' = str1 前 i 個、str2 前 j 個的 LCS 長度。第 0 列、第 0 欄是空字串，全是 <mark>0</mark>。' });
  let k = 0;
  const CELLS = m * n;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) {
    k++;
    const a = A[i - 1], b = B[j - 1], o = { phase: 0, cur: [i, j], eq: a === b, hdr: true, q: '第 ' + k + ' / ' + CELLS + ' 格 · (' + i + ',' + j + ')' };
    let f, body;
    if (a === b) {
      dp[i][j] = dp[i - 1][j - 1] + 1;
      Object.assign(o, { read: [[i - 1, j - 1]], pick: [i - 1, j - 1] });
      f = D(i, j) + ' = ' + D(i - 1, j - 1) + ' + 1 = ' + dp[i][j];
      body = '相等 → 左上 + 1：' + nw(D(i, j) + ' = ' + D(i - 1, j - 1) + ' + 1 = <mark>' + dp[i][j] + '</mark>') + '。';
    } else {
      const up = dp[i - 1][j], left = dp[i][j - 1];
      dp[i][j] = Math.max(up, left);
      Object.assign(o, { read: [[i - 1, j], [i, j - 1]], pick: up < left ? [i, j - 1] : [i - 1, j] });
      f = D(i, j) + ' = max(上 ' + up + ', 左 ' + left + ') = ' + dp[i][j];
      body = '不相等 → 取上、左較大的：' + nw(D(i, j) + ' = max(上 ' + up + ', 左 ' + left + ') = <mark>' + dp[i][j] + '</mark>') + '。';
    }
    if (i === m && j === n) body += 'LCS 長度 <mark>' + dp[m][n] + '</mark>。';
    o.cmp = cmpPills(i, j, a, b); o.act = [{ t: f, o: ST.blue }];
    o.text = cue('① ' + D(i, j) + ' · ' + nw(a + (a === b ? ' = ' : ' ≠ ') + b)) + body;
    snap(o);
  }
  const LCS = dp[m][n];

  // ── ② 回推 ──
  const res = [], path = [];
  let i = m, j = n, first = true;
  while (i > 0 && j > 0) {
    const a = A[i - 1], b = B[j - 1];
    const o = { phase: 1, cur: [i, j], eq: a === b, hdr: true, path: path.slice(), cmp: cmpPills(i, j, a, b), q: '回推 (' + i + ',' + j + ')' };
    path.push([i, j]);
    let body;
    if (a === b) {
      res.push(a); o.pick = [i - 1, j - 1];
      o.act = [{ t: '相等 → 左上', o: ST.plain }, { t: '寫 ' + a, o: ST.blue }];
      body = '相等 → 只寫一次 ' + nw(q(a)) + '，往左上（i−−、j−−）。';
      i--; j--;
    } else {
      const up = dp[i - 1][j], left = dp[i][j - 1];
      o.read = [[i - 1, j], [i, j - 1]];
      if (up >= left) {
        res.push(a); o.pick = [i - 1, j];
        o.act = [{ t: '上 ' + up + ' ≥ 左 ' + left, o: ST.read }, { t: '↑ 寫 ' + a, o: ST.blue }];
        body = '上 ' + nw(D(i - 1, j) + ' = <mark>' + up + '</mark>') + ' ≥ 左 ' + nw(D(i, j - 1) + ' = <mark>' + left + '</mark>') + ' → 往上，寫 ' + nw('str1[' + (i - 1) + '] = ' + q(a)) + '。';
        i--;
      } else {
        res.push(b); o.pick = [i, j - 1];
        o.act = [{ t: '上 ' + up + ' < 左 ' + left, o: ST.read }, { t: '← 寫 ' + b, o: ST.blue }];
        body = '上 ' + nw(D(i - 1, j) + ' = <mark>' + up + '</mark>') + ' < 左 ' + nw(D(i, j - 1) + ' = <mark>' + left + '</mark>') + ' → 往左，寫 ' + nw('str2[' + (j - 1) + '] = ' + q(b)) + '。';
        j--;
      }
    }
    if (first) { body += 'res 是倒著寫的。'; first = false; }
    o.res = res.slice(); o.newIdx = res.length - 1;
    o.text = cue('② 回推 (' + o.cur + ') · ' + nw(a + (a === b ? ' = ' : ' ≠ ') + b)) + body;
    snap(o);
  }

  // ── ③ 收尾 ──
  const noTail = res.slice().reverse().join('');           // 刪掉收尾迴圈時的回傳值
  const isSub = (s, t) => { let p = 0; for (const ch of t) if (p < s.length && s[p] === ch) p++; return p === s.length; };
  const missed = !isSub(A, noTail) ? A : B;
  let exitSaid = false;
  const tail = (which) => {
    const S = which === 1 ? A : B, idx = which === 1 ? i : j;
    const o = { phase: 2, cur: [i, j], path: path.slice(), cmp: condPills(i, j), leftHdr: which === 1 ? [i, 0] : [0, j], q: '收尾 (' + i + ',' + j + ')' };
    path.push([i, j]);
    const ch = S[idx - 1];
    res.push(ch);
    o.act = [{ t: 'while (' + (which === 1 ? 'i' : 'j') + ' > 0)', o: ST.plain }, { t: '寫 ' + ch, o: ST.blue }];
    o.pick = which === 1 ? [i - 1, j] : [i, j - 1];
    o.res = res.slice(); o.newIdx = res.length - 1;
    const name = which === 1 ? 'str1' : 'str2';
    if (!exitSaid) {
      exitSaid = true;
      o.text = cue(nw((i === 0 ? 'i' : 'j') + ' = 0') + ' · 迴圈結束 · ③ 收尾') + nw(name) + ' 還剩 ' + nw(q(ch)) + '，由 ' + nw('while (' + (which === 1 ? 'i' : 'j') + ' > 0)') + ' 寫入。' +
        '刪掉收尾迴圈會回傳 ' + nw(qq(noTail)) + '，不是 ' + nw(qq(missed)) + ' 的超序列。';
    } else o.text = cue('③ 收尾') + nw(name) + ' 還剩 ' + nw(q(ch)) + '，繼續寫入。';
    if (which === 1) i--; else j--;
    snap(o);
  };
  while (i > 0) tail(1);
  while (j > 0) tail(2);
  path.push([i, j]);

  // ── ④ 反轉 ──
  const ANS = res.slice().reverse();
  const ANSWER = ANS.join('');
  snap({ phase: 3, done: true, path: path.slice(), res: res.slice(), cmp: condPills(i, j), act: [{ t: 'reverse(res)', o: ST.ok }], q: '全部完成',
    text: cue('④ 反轉 · ' + nw('答案 ' + qq(ANSWER))) + 'res = ' + nw(qq(res.join(''))) + ' 是倒著寫的，反轉後得到 <mark>' + qq(ANSWER) + '</mark>' + (res.join('') === ANSWER ? '（這次剛好對稱）' : '') + '，長度 ' +
      nw(m + ' + ' + n + ' − ' + LCS + ' = <mark>' + ANSWER.length + '</mark>') + '。' });
  const LEN = ANSWER.length;

  // ── 每一步的膠囊(畫圖和量寬共用)──
  const TAGS = ['判斷', '動作', 'res', '反轉後'];
  const PH = 34, GAP = 4;
  function pillsFor(s, compact) {
    const cm = s.cmp.map(p => ({ t: compact && p.c ? p.c : p.t, o: p.o }));
    return [cm, s.act];
  }
  const LEGEND = [['cur', '藍框=現在的格', '藍框=現在'], ['read', '黃底=讀到的格', '黃=讀'], ['pick', '深框=取用/下一格', '深框=下一格'],
                  ['cmp', '綠/紅=成立/不成立', '綠是/紅否'], ['todo', '虛線格=還沒算/還沒寫', '虛線=未填'], ['base', '淡 0=空字串', '淡 0=空'],
                  ['path', '深虛線框=回推路徑', '深虛線=路徑'], ['new', '藍=這步寫入', '藍=寫入'], ['rev', '藍虛線=反轉對應', '藍虛線=反轉'],
                  ['fin', '綠格=答案', '綠=答案']];
  const legendSW = k => (k === 'cmp' ? 30 : k === 'rev' ? 26 : 18);
  const PH_LONG = ['① 填表', '② 回推', '③ 收尾', '④ 反轉'], PH_SHORT = ['①填表', '②回推', '③收尾', '④反轉'], PH_TINY = ['填表', '回推', '收尾', '反轉'];
  const ANS_TXT = '答案 ' + qq(ANSWER), DP_TITLE = 'dp 表 · 列 str1、欄 str2';

  function layout(w) {
    const L = {};
    L.PAD = w < 420 ? 10 : (w < 760 ? 12 : 24);
    L.small = w < 420;
    L.pSize = L.small ? 13 : 14; L.pGap = L.small ? 7 : 9;
    L.BOX = L.small ? 28 : 30; L.BG = 12; L.BH = 26;
    const numsW = () => LEN * (L.BOX + L.BG) - L.BG;
    const widest = compact => { let mx = numsW();
      steps.forEach(s => pillsFor(s, compact).forEach(row => {
        mx = Math.max(mx, row.reduce((sum, p) => sum + GP.pillW(ctx, p.t, L.pSize), 0) + L.pGap * (row.length - 1));
      })); return mx; };
    ctx.font = GP.font(L.small ? 13 : 14);
    const tagText = Math.max(...TAGS.map(t => ctx.measureText(t).width));
    L.tagW = Math.ceil(tagText) + 12;
    L.LH = 54;
    const TW = c => (n + 1) * (c + GAP) - GAP, GX = c => (c >= 40 ? 36 : 28);
    const avail = w - 2 * L.PAD;
    let maxRow = widest(false); L.compact = false;
    ctx.font = GP.font(15); const titleW = ctx.measureText(DP_TITLE).width;
    const leftW = c => Math.max(L.LH + TW(c) + GX(c), titleW + 24);     // 表格很窄時(edge 只有 3 欄)標題比表格寬
    const band1 = c => leftW(c) + L.tagW + maxRow;
    let wideCell = [42, 40, 38, 36].find(c => avail >= band1(c));
    if (!wideCell) { maxRow = widest(true); L.compact = true; wideCell = [42, 40, 38, 36].find(c => avail >= band1(c)); }
    if (!wideCell) { maxRow = widest(false); L.compact = false; if (maxRow > avail) { L.compact = true; maxRow = widest(true); } }
    L.narrow = !wideCell;
    // 窄版:res / 反轉後 的格子放不下 → 先縮格距,再縮格寬(最小 24)
    if (L.narrow) {
      while (L.tagW + numsW() > avail && L.BG > 6) L.BG--;
      while (L.tagW + numsW() > avail && L.BOX > 24) L.BOX--;
      maxRow = widest(L.compact);
    }
    while (L.narrow && maxRow > avail && L.pSize > 11) { L.pSize--; L.pGap = Math.min(L.pGap, 6); maxRow = widest(L.compact); }
    if (!L.narrow) {
      L.cell = wideCell;
      L.contentW = Math.min(avail, Math.max(band1(L.cell), 520));
      L.ox = (w - L.contentW) / 2;
      const bx = L.ox + (L.contentW - band1(L.cell)) / 2;
      L.gx = bx + L.LH; L.titleX = bx;
      L.RX = bx + leftW(L.cell);
      L.inlineTags = true;
    } else {
      L.contentW = avail; L.ox = L.PAD;
      L.cell = Math.max(30, Math.min(42, Math.floor((L.contentW - L.LH + GAP) / (n + 1)) - GAP));
      L.gx = L.ox + (L.contentW - (L.LH + TW(L.cell))) / 2 + L.LH; L.titleX = L.gx - L.LH;
      L.inlineTags = L.tagW + maxRow <= L.contentW;
      const blockW = L.inlineTags ? L.tagW + maxRow : Math.max(tagText, maxRow, L.tagW + numsW());
      L.RX = L.ox + Math.max(0, (L.contentW - blockW) / 2);
    }
    L.pitch = L.cell + GAP; L.TW = TW(L.cell); L.TH = (m + 1) * L.pitch - GAP;
    L.vSize = L.cell >= 38 ? 16 : 15;

    // ── BAND 2:階段列 + 答案(寬版在最下面,窄版搬到最上面)──
    ctx.font = GP.font(15); const headW = ctx.measureText('現在在哪一步').width;
    ctx.font = GP.font(14); const qW = Math.max(...steps.map(s => ctx.measureText(s.q).width));
    const qSame = headW + 16 + qW <= L.contentW;
    ctx.font = GP.font(15); const ansNeed = ctx.measureText(ANS_TXT).width + 24;
    function band2(y0) {
      L.B2_Y = y0;
      if (!L.narrow) {
        L.qText = qSame ? { x: L.ox + L.contentW, y: y0, align: 'right' } : { x: L.ox, y: y0 + 30, align: 'left' };
        const top = qSame ? y0 + 42 : y0 + 72;
        const ansW = Math.max(L.contentW >= 520 ? 140 : 120, Math.ceil(ansNeed)), bw = (L.contentW - ansW - 14 - 3 * 8) / 4;
        ctx.font = GP.font(14); L.phaseShort = Math.max(...PH_LONG.map(t => ctx.measureText(t).width)) + 16 > bw;
        L.phase = [0, 1, 2, 3].map(i => ({ x: L.ox + i * (bw + 8), y: top, w: bw }));
        L.ans = { x: L.ox + L.contentW - ansW, y: top, w: ansW };
        return top + PH / 2;
      }
      ctx.font = GP.font(14); const ansW = Math.max(ctx.measureText('答案 ?').width, ctx.measureText(ANS_TXT).width) + 24;
      const ansSame = headW + 12 + ansW <= L.contentW;
      L.ansSize = 14; L.noHead = !ansSame;
      L.ans = ansSame ? { x: L.ox + L.contentW - ansW, y: y0, w: ansW } : { x: L.ox, y: y0, w: L.contentW };
      const py = y0 + 44, bw = (L.contentW - 3 * 6) / 4;
      L.phaseShort = true;
      ctx.font = GP.font(14);
      if (Math.max(...PH_SHORT.map(t => ctx.measureText(t).width)) + 16 > bw) { L.phaseTiny = true; L.phSize = 13; }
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
      const r1 = rowC(1);
      L.numsY = [r1, Math.max(rowC(Math.max(m, 3)), r1 + 72)];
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
  const dline = (x1, y1, x2, y2, color, lw, dash) => { ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round'; if (dash) ctx.setLineDash(dash);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore(); };

  function drawLegend() {
    L.legendRows.forEach((row, ri) => {
      let x = L.ox + (L.contentW - row.w) / 2; const y = L.LEGEND_Y + ri * 26;
      row.items.forEach(i => {
        const key = LEGEND[i][0], t = LEGEND[i][L.legendIdx];
        if (key === 'cur') GP.rr(ctx, x + 1, y - 7, 16, 16, 3, { fill: C.blueBg, stroke: C.blue, lw: 2.4 });
        if (key === 'read') GP.rr(ctx, x, y - 8, 18, 16, 3, { fill: C.marker, stroke: C.line });
        if (key === 'pick') GP.rr(ctx, x + 1, y - 7, 16, 14, 3, { stroke: C.line2, lw: 2 });
        if (key === 'cmp') { GP.rr(ctx, x, y - 8, 14, 16, 7, { fill: C.okBg, stroke: C.ok }); GP.rr(ctx, x + 16, y - 8, 14, 16, 7, { fill: C.noBg, stroke: C.no }); }
        if (key === 'todo') GP.rr(ctx, x, y - 8, 18, 16, 3, { stroke: C.line, dash: [3, 2] });
        if (key === 'base') GP.rr(ctx, x, y - 8, 18, 16, 3, { stroke: C.line });
        if (key === 'path') GP.rr(ctx, x, y - 8, 18, 16, 3, { stroke: C.line2, lw: 1.6, dash: [3, 2] });
        if (key === 'new') GP.rr(ctx, x, y - 8, 18, 16, 3, { fill: C.blueBg, stroke: C.blue, lw: 1.5 });
        if (key === 'rev') dline(x, y + 6, x + 26, y - 6, C.blue, 1.6, [4, 3]);
        if (key === 'fin') GP.rr(ctx, x, y - 8, 18, 16, 3, { fill: C.okBg, stroke: C.ok, lw: 1.5 });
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
    GP.title(ctx, DP_TITLE, L.titleX, L.HEAD_Y);
    GP.text(ctx, 'j', gx - 20, L.IDX_Y, { size: 12, color: C.faint, align: 'center' });
    GP.text(ctx, 'i', gx - 44, L.VAL_Y, { size: 12, color: C.faint, align: 'center' });
    const hdr = (t, x, y, st) => {
      if (st) { ctx.font = GP.font(15); const tw = Math.max(26, ctx.measureText(t).width + 14);
        GP.rr(ctx, x - tw / 2, y - 12, tw, 24, 12, { fill: st.fill, stroke: st.stroke }); }
      GP.text(ctx, t, x, y + 1, { size: 15, color: t === '∅' ? C.faint : st ? st.color : C.ink, align: 'center' });
    };
    const hdrSt = (r, c) => {                               // r = 列標題(c = −1)或 c = 欄標題(r = −1)
      if (s.hdr && s.cur && ((c < 0 && s.cur[0] === r) || (r < 0 && s.cur[1] === c))) return s.eq ? ST.ok : ST.no;
      if (s.leftHdr && ((c < 0 && s.leftHdr[0] === r && r > 0) || (r < 0 && s.leftHdr[1] === c && c > 0))) return ST.blue;
      return null;
    };
    for (let c = 0; c <= n; c++) {
      GP.text(ctx, String(c), cx(c), L.IDX_Y, { size: 12, color: C.faint, align: 'center' });
      hdr(c === 0 ? '∅' : B[c - 1], cx(c), L.VAL_Y, c > 0 ? hdrSt(-1, c) : null);
    }
    for (let r = 0; r <= m; r++) {
      GP.text(ctx, String(r), gx - 44, cy(r), { size: 12, color: C.faint, align: 'center' });
      hdr(r === 0 ? '∅' : A[r - 1], gx - 20, cy(r), r > 0 ? hdrSt(r, -1) : null);
    }
    for (let r = 0; r <= m; r++) for (let c = 0; c <= n; c++) {
      const x = gx + c * pitch, y = GY + r * pitch, v = s.dp[r][c], base = r === 0 || c === 0;
      const isCur = s.cur && s.cur[0] === r && s.cur[1] === c, isRead = has(s.read, r, c), isPick = s.pick && s.pick[0] === r && s.pick[1] === c;
      if (v === null) { GP.rr(ctx, x, y, cell, cell, 5, { stroke: C.line, dash: [4, 3] }); continue; }
      const fill = isCur ? C.blueBg : isRead ? C.marker : (base ? null : C.cell);
      GP.rr(ctx, x, y, cell, cell, 5, { fill, stroke: C.line });
      if (isPick) GP.rr(ctx, x + 2, y + 2, cell - 4, cell - 4, 4, { stroke: C.line2, lw: 2 });
      if (isCur) GP.rr(ctx, x + 1.5, y + 1.5, cell - 3, cell - 3, 5, { stroke: C.blue, lw: 3 });
      if (has(s.path, r, c)) GP.rr(ctx, x + 3.5, y + 3.5, cell - 7, cell - 7, 4, { stroke: C.line2, lw: 1.6, dash: [4, 3] });
      const col = isCur ? C.blueT : isRead ? C.markerT : base ? C.faint : C.ink;
      GP.text(ctx, String(v), x + cell / 2, y + cell / 2 + 1, { size: L.vSize, color: col, align: 'center' });
    }

    // 這一步做什麼:判斷 / 動作 / res / 反轉後
    GP.title(ctx, '這一步做什麼', L.RX, L.panelTitleY);
    const rows = pillsFor(s, L.compact);
    [0, 1].forEach(i => {
      const yy = L.rowY[i];
      GP.text(ctx, TAGS[i], L.RX, yy.tag, { size: L.small ? 13 : 14, color: C.dim });
      let x = L.RX + (L.inlineTags ? L.tagW : 0);
      rows[i].forEach(p => { x += GP.pill(ctx, x, yy.pill, p.t, Object.assign({ size: L.pSize }, p.o)) + L.pGap; });
    });
    const bx = k => L.RX + L.tagW + k * (L.BOX + L.BG);
    const [y1, y2] = L.numsY;
    GP.text(ctx, TAGS[2], L.RX, y1, { size: L.small ? 13 : 14, color: C.dim });
    GP.text(ctx, TAGS[3], L.RX, y2, { size: L.small ? 13 : 14, color: C.dim });
    if (s.done) for (let k = 0; k < LEN; k++)
      dline(bx(k) + L.BOX / 2, y1 + L.BH / 2 + 3, bx(LEN - 1 - k) + L.BOX / 2, y2 - L.BH / 2 - 3, C.blue, 1.6, [4, 3]);
    const box = (k, y, ch, o, col) => {
      GP.rr(ctx, bx(k), y - L.BH / 2, L.BOX, L.BH, 6, o);
      if (ch) GP.text(ctx, ch, bx(k) + L.BOX / 2, y + 1, { size: 15, color: col, align: 'center' });
    };
    for (let k = 0; k < LEN; k++) {
      const ch = s.res[k];
      if (!ch) box(k, y1, '', { stroke: C.line, dash: [3, 2] });
      else if (k === s.newIdx) box(k, y1, ch, { fill: C.blueBg, stroke: C.blue, lw: 1.5 }, C.blueT);
      else box(k, y1, ch, { fill: C.cell, stroke: C.line }, C.ink);
      if (s.done) box(k, y2, ANS[k], { fill: C.okBg, stroke: C.ok, lw: 1.5 }, C.okT);
      else box(k, y2, '', { stroke: C.line, dash: [3, 2] });
    }

    drawLegend();

    // BAND 2 · 階段 + 答案
    if (!L.noHead) GP.title(ctx, '現在在哪一步', L.ox, L.B2_Y);
    GP.text(ctx, s.q, L.qText.x, L.qText.y, { size: 14, color: s.cur ? C.blue : C.faint, align: L.qText.align });
    (L.phaseTiny ? PH_TINY : L.phaseShort ? PH_SHORT : PH_LONG).forEach((lab, i) => {
      const p = L.phase[i], act = s.phase === i;
      GP.rr(ctx, p.x, p.y - PH / 2, p.w, PH, PH / 2, act ? { fill: C.redBg, stroke: C.red, lw: 2 } : { fill: C.cell, stroke: C.line });
      GP.text(ctx, lab, p.x + p.w / 2, p.y + 1, { size: L.phSize || 14, color: act ? C.redDark : C.faint, align: 'center' });
    });
    const Ab = L.ans;
    GP.rr(ctx, Ab.x, Ab.y - PH / 2, Ab.w, PH, 8, s.done ? { fill: C.okBg, stroke: C.ok, lw: 2 } : { fill: C.cell, stroke: C.ink, lw: 1.2 });
    GP.text(ctx, s.done ? ANS_TXT : '答案 ?', Ab.x + Ab.w / 2, Ab.y + 1, { size: L.ansSize || 15, color: s.done ? C.okT : C.ink, align: 'center' });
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


// A · 一般情況(官方範例 1) · B · Edge case(往左一次、str1 剩下 'a')
init('vag', {str1:'abac', str2:'cab'}); init('vae', {str1:'ab', str2:'bc'});
