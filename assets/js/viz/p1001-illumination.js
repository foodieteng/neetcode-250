/* ============================================================
   P1001 · Grid Illumination — 線索引計數 · viz(方格筆記本主題)
   一盞燈 (r,c) 壓在 4 條線上:row[r]、col[c]、diag2[r−c](↘)、diag1[r+c](↙)。
   四個 map 記「每條線上還有幾盞燈」,lamp(set)記哪些格子有燈 —— 名稱與 code.html 的程式一致。
   查詢:① 先問 4 個 key 有沒有 > 0(row[r] > 0 會把不存在的 key 新增成 0)→ ② 掃 3×3 → ③ lamp 裡有燈就 erase、4 個 map 各 −1。
   例 n=5,燈 (0,0)(0,4),查詢 (0,4)(0,1)(1,4) → [1,1,0]

   響應式版面(不靠橫向捲動,任何寬度都整張看得到):
     寬版 (w ≥ 580)  BAND 1 左網格 / 右名冊+四本簿(每列對齊網格一列),內容區 572px 置中
     窄版 (w < 580)  網格置中 → 下方名冊+四本簿(太窄時標籤自成一行)
     圖例            依寬度自動換行,每行置中
     BAND 2          寬版一列;窄版 2×2 階段膠囊 + 答案框整列
   canvas 高度由 layout() 算出後寫回 style.height,同一寬度下每一步高度固定。
   依賴:_gridpaper.js(window.GP)
   ============================================================ */
(function () {
  const canvas = document.getElementById('viz-canvas');
  if (!canvas || !window.GP) return;
  const GP = window.GP, C = GP.C, ctx = canvas.getContext('2d');
  const stepEl = document.getElementById('viz-step'), labelEl = document.getElementById('viz-label');
  const bPrev = document.getElementById('viz-prev'), bNext = document.getElementById('viz-next'),
        bPlay = document.getElementById('viz-play'), bReset = document.getElementById('viz-reset');

  // ── 資料 + 逐步模擬(數字與 fact sheet 的 Trace 一致:[1,1,0]) ──
  const N = 5, LAMPS = [[0, 0], [0, 4]], QUERIES = [[0, 4], [0, 1], [1, 4]];
  const st = { on: [], row: {}, col: {}, d: {}, a: {}, ans: [] }, steps = [];
  const KEYS = (r, c) => ['row:' + r, 'col:' + c, 'd:' + (r - c), 'a:' + (r + c)];
  const NAME = ['row', 'col', 'diag2', 'diag1'];
  const fmt = k => (k < 0 ? '−' + (-k) : String(k));   // 統一用 U+2212 減號
  const add = (m, k, v) => { m[k] = (m[k] || 0) + v; };
  const cue = t => '<span class="gp-cue">' + t + '</span><br>';
  const nw = t => '<span class="gp-nw">' + t + '</span>';   // 算式不准從中間斷行
  const snap = o => steps.push(Object.assign(JSON.parse(JSON.stringify(st)), o));

  snap({ phase: -1, text: cue('準備') + '網格不用存。只準備兩樣東西:<mark>lamp</mark>(set,記哪些格子有燈)和' + nw('<mark>四個計數 map</mark>') + '(row / col / diag1 / diag2,記每條線上有幾盞燈)。' });
  LAMPS.forEach(([r, c], i) => {
    st.on.push([r, c]); add(st.row, r, 1); add(st.col, c, 1); add(st.d, r - c, 1); add(st.a, r + c, 1);
    snap({ phase: 0, chg: KEYS(r, c), hot: [[r, c]], text: cue('登記燈 (' + r + ',' + c + ')') + '加進 lamp,4 個 map 各 +1:' + nw('row[' + r + ']') + '、' + nw('col[' + c + ']') + '、' + nw('diag2[' + fmt(r - c) + ']') + '、' + nw('diag1[' + (r + c) + ']') + '(藍色 = 這一步動到的)。' +
      (i ? '兩盞燈都在第 0 列 → ' + nw('row[0] = <mark>2</mark>') + '。黃色格子是用計數算出來的照亮範圍。' : '') });
  });
  QUERIES.forEach(([r, c], qi) => {
    // 照程式的 || 順序讀:row[r] → col[c] → diag1[r+c] → diag2[r−c],讀到 > 0 就短路停下
    const order = [['row', r, 'row[' + r + ']'], ['col', c, 'col[' + c + ']'], ['a', r + c, 'diag1[' + (r + c) + ']'], ['d', r - c, 'diag2[' + fmt(r - c) + ']']];
    const read = [], created = [], parts = []; let lit = 0;
    for (const [t, k, name] of order) {
      const id = t + ':' + k;
      if (!(k in st[t])) { st[t][k] = 0; created.push(id); }   // [] 查不存在的 key 會新增成 0
      read.push(id); parts.push(nw(name + ' = ' + st[t][k]) + (created.includes(id) ? '(新增)' : ''));
      if (st[t][k] > 0) { lit = 1; break; }
    }
    st.ans.push(lit);
    snap({ phase: 1, qi, q: [r, c], chk: read, created, text: cue('查詢 ' + (qi + 1) + ' (' + r + ',' + c + ') · ① 先問') + '藍色虛線是這格的 4 條線。照 ' + '<code>||</code>' + ' 的順序讀:' + parts.join('、') + '。' +
      (lit ? (read.length < 4 ? '第一個就 > 0(綠色),' + '<code>||</code>' + ' 短路,後面不讀 → ' : '讀到 > 0(綠色)→ ') + nw('答 <mark>1</mark>') + '。'
           : nw('四個都是 0') + '(紅色)→ ' + nw('答 <mark>0</mark>') + '。') +
      (created.length ? '原本不在 map 裡的 key 被 ' + nw('[ ]') + ' 新增成 0(紅虛線)。' : '') +
      (qi === 1 ? '照亮它的 (0,0) 等等會被關掉,但答案已先決定。' : '') });
    const found = st.on.filter(p => Math.abs(p[0] - r) <= 1 && Math.abs(p[1] - c) <= 1);
    snap({ phase: 2, qi, q: [r, c], scan: 1, hot: found, text: cue('查詢 ' + (qi + 1) + ' · ② 掃 9 格') + '虛線框是以 (' + r + ',' + c + ') 為中心的 3×3,一格一格去 lamp 查。' +
      (found.length ? '找到燈:' + found.map(p => '(' + p + ')').join('、') + '(藍色圈起來的)。' : '一盞都沒有 → 什麼都不用做。') +
      (r === 0 || c === 0 || r === N - 1 || c === N - 1 ? '在邊界:超出網格的格子不在 lamp 裡,查不到就跳過,不用另外判斷。' : '') });
    found.forEach(p => {
      const ks = KEYS(p[0], p[1]), before = ks.map(k => { const [t, x] = k.split(':'); return st[t][x]; });
      st.on = st.on.filter(o => !(o[0] === p[0] && o[1] === p[1]));
      add(st.row, p[0], -1); add(st.col, p[1], -1); add(st.d, p[0] - p[1], -1); add(st.a, p[0] + p[1], -1);
      const still = before.some(x => x - 1 > 0);
      snap({ phase: 3, qi, q: [r, c], scan: 1, off: p, chg: ks, text: cue('查詢 ' + (qi + 1) + ' · ③ 關燈 (' + p + ')') + '先從 lamp erase,再把 4 個 map ' + nw('各減 1') + ':' +
        ks.map((k, j) => nw(NAME[j] + '[' + fmt(Number(k.split(':')[1])) + '] ' + before[j] + '→' + (before[j] - 1))).join('、') + '。' +
        (still ? '第 0 列還剩一盞燈,計數仍 > 0 → 這列<mark>還是亮的</mark>。這就是要記「數量」而不是 0/1 的原因。' : '4 條線都歸 0 → 都暗了。黃色範圍跟著計數自己變,不用另外處理「照亮的格子」。') });
    });
  });
  snap({ phase: 4, text: cue('完成') + '答案 = <mark>[' + st.ans.join(', ') + ']</mark>。全程沒有存過「哪些格子被照亮」,只記每條線的計數。虛線膠囊(例如「4:&nbsp;0」)是'+nw('歸零的代號')+'。' });

  // ── 版面 ──
  const GAP = 4, PH = 34;
  const BOOKS = [['lamp', null], ['row r', 'row'], ['col c', 'col'], ['diag2 r−c', 'd'], ['diag1 r+c', 'a']];
  const LEGEND = [['lit', '黃底=被照亮', '黃=照亮'], ['q', '藍框=查詢格', '藍框=查詢'], ['scan', '虛線框=掃 9 格', '虛線框=掃描'],
                  ['lamp', '燈', '燈'], ['x', '剛關掉', '關掉'], ['chg', '藍=這步找到/動到的', '藍=動到'],
                  ['ok', '綠/紅=查到 >0 / =0', '綠>0 / 紅=0'], ['zero', '虛線膠囊=計數 0', '虛線膠囊=0'],
                  ['lines', '藍虛線=查詢格的 4 條線', '藍虛線=4 條線'], ['ring', '藍圈=找到的燈', '藍圈=找到'],
                  ['absent', '紅虛線=被 [ ] 新增的 0', '紅虛線=新增 0']];
  const Q_SAMPLE = '查詢 3 / 3 · (1,4)';

  // 每一步、每一本簿子要畫的膠囊(畫圖與排版量寬度共用同一份)
  function pillsFor(s) {
    return BOOKS.map(([, t]) => {
      if (!t) {
        if (!s.on.length) return [{ t: '空', o: { dash: [3, 3], color: C.faint } }];
        return s.on.map(p => ({ t: '(' + p + ')', o: has(s.hot, p[0], p[1]) ? { fill: C.blueBg, stroke: C.blue, color: C.blueT } : {} }));
      }
      const keys = Object.keys(s[t]).map(Number);
      if (!keys.length) return [{ t: '空', o: { dash: [3, 3], color: C.faint } }];
      return keys.sort((p, q) => p - q).map(k => {
        const id = t + ':' + k, v = s[t][k] || 0;
        let o = v === 0 ? { dash: [3, 3], color: C.faint } : {};
        if (s.chg && s.chg.includes(id)) o = { fill: C.blueBg, stroke: C.blue, color: C.blueT, dash: v === 0 ? [3, 3] : undefined };
        if (s.chk && s.chk.includes(id)) o = v > 0 ? { fill: C.okBg, stroke: C.ok, color: C.okT, lw: 1.5 }
          : { fill: C.noBg, stroke: C.no, color: C.noT, lw: 1.5, dash: (s.created && s.created.includes(id)) ? [3, 3] : undefined };   // 這一步被 [] 新增的 0 = 紅虛線
        return { t: fmt(k) + ': ' + v, o };
      });
    });
  }

  function layout(w) {
    const L = {};
    L.PAD = w < 420 ? 10 : (w < 760 ? 12 : 24);
    L.small = w < 420;
    L.pSize = L.small ? 13 : 14; L.pGap = L.small ? 7 : 9;
    // 量:所有步驟裡最長的一排膠囊、最寬的簿子標籤
    let maxRow = 0;
    steps.forEach(s => pillsFor(s).forEach(row => {
      const rw = row.reduce((sum, p) => sum + GP.pillW(ctx, p.t, L.pSize), 0) + L.pGap * (row.length - 1);
      maxRow = Math.max(maxRow, rw);
    }));
    ctx.font = GP.font(L.small ? 13 : 14);
    const tagText = Math.max(...BOOKS.map(([t]) => ctx.measureText(t).width));
    L.tagW = Math.ceil(tagText) + 12;
    // 寬版需要的寬度(格子 42 或 40)
    const band1 = cell => 18 + (N * (cell + GAP) - GAP) + (cell === 42 ? 36 : 30) + L.tagW + maxRow;
    const avail = w - 2 * L.PAD;
    const wideCell = [42, 40, 38, 36].find(c => avail >= band1(c));
    L.narrow = !wideCell;
    if (!L.narrow) {
      L.cell = wideCell;
      L.pitch = L.cell + GAP; L.GW = N * L.pitch - GAP;
      L.contentW = Math.min(avail, Math.max(band1(L.cell), 520));
      L.ox = (w - L.contentW) / 2;
      const b1 = band1(L.cell), bx = L.ox + (L.contentW - b1) / 2;   // BAND 1 依實際寬度置中
      L.gx = bx + 18; L.gridTitleX = bx;
      L.RX = L.gx + L.GW + (L.cell === 42 ? 36 : 30); L.inlineTags = true;
    } else {
      L.contentW = avail; L.ox = L.PAD;
      L.cell = Math.max(28, Math.min(40, Math.floor((L.contentW - 20 + GAP) / N) - GAP));
      L.pitch = L.cell + GAP; L.GW = N * L.pitch - GAP;
      L.gx = L.ox + (L.contentW - (20 + L.GW)) / 2 + 20; L.gridTitleX = L.gx - 20;
      L.inlineTags = L.tagW + maxRow <= L.contentW;
      const blockW = L.inlineTags ? L.tagW + maxRow : Math.max(tagText, maxRow);
      L.RX = L.ox + Math.max(0, (L.contentW - blockW) / 2);
    }
    // ── BAND 2(階段 + 答案)的幾何:寬版放在最下面,窄版搬到最上面(手機上和說明、網格同一屏)──
    ctx.font = GP.font(15); const headW = ctx.measureText('現在在哪一步').width;
    ctx.font = GP.font(14); const qW = ctx.measureText(Q_SAMPLE).width;
    const qSame = headW + 16 + qW <= L.contentW;
    function band2(y0) {
      L.B2_Y = y0;
      L.qText = qSame ? { x: L.ox + L.contentW, y: y0, align: 'right' } : { x: L.ox, y: y0 + 30, align: 'left' };
      const top = qSame ? y0 + 42 : y0 + 72;
      if (!L.narrow) {
        const ansW = L.contentW >= 520 ? 140 : 120, bw = (L.contentW - ansW - 14 - 3 * 8) / 4;
        ctx.font = GP.font(14); L.phaseShort = ctx.measureText('② 掃 9 格').width + 2 * 8 > bw;   // 左右各留 8px 放不下才換短標籤
        L.phase = [0, 1, 2, 3].map(i => ({ x: L.ox + i * (bw + 8), y: top, w: bw }));
        L.ans = { x: L.ox + L.contentW - ansW, y: top, w: ansW };
        return top + PH / 2;
      }
      // 精簡版(窄):答案框擠進標題列,四個階段排一列用短標籤,查詢文字放在階段下面
      ctx.font = GP.font(14); const ansW = ctx.measureText('答案 [1, 1, 0]').width + 18;
      const ansSame = headW + 12 + ansW <= L.contentW;
      L.ansSize = 14;
      L.noHead = !ansSame;   // 太窄:省掉「現在在哪一步」標題,答案框自己一列
      L.ans = ansSame ? { x: L.ox + L.contentW - ansW, y: y0, w: ansW } : { x: L.ox, y: y0, w: L.contentW };
      const py = y0 + 44, bw = (L.contentW - 3 * 6) / 4;
      L.phaseShort = true;
      L.phase = [0, 1, 2, 3].map(i => ({ x: L.ox + i * (bw + 6), y: py, w: bw }));
      L.qText = { x: L.ox, y: py + 36, align: 'left' };
      return py + 44;
    }
    let y0 = 20;
    if (L.narrow) y0 = band2(24) + 36;          // 窄版:階段列在最上面
    L.HEAD_Y = y0; L.COLIDX_Y = y0 + 28; L.GY = y0 + 48;
    const gridBottom = L.GY + L.GW;
    if (!L.narrow) {
      L.booksTitleY = L.HEAD_Y;
      L.bookY = BOOKS.map((_, i) => ({ tag: L.GY + i * L.pitch + L.cell / 2, pill: L.GY + i * L.pitch + L.cell / 2 }));
      L.booksBottom = gridBottom;
    } else {
      L.booksTitleY = gridBottom + 32;
      let y = L.booksTitleY + 32;
      const rowH = L.small ? 32 : 36;
      L.bookY = BOOKS.map(() => {
        if (L.inlineTags) { const o = { tag: y, pill: y }; y += rowH; return o; }
        const o = { tag: y, pill: y + 30 }; y += 64; return o;
      });
      L.booksBottom = L.inlineTags ? y - rowH + 14 : y - 64 + 44;
    }
    // 圖例:窄的時候用短標籤;先求最少行數,再把每行寬度收到最平均,每行置中
    L.legendIdx = L.contentW < 380 ? 2 : 1;
    ctx.font = GP.font(13);
    const sw = k => (k === 'ok' ? 30 : ['zero', 'lines', 'absent'].includes(k) ? 24 : 18);
    const iw = LEGEND.map(it => sw(it[0]) + 6 + ctx.measureText(it[L.legendIdx]).width);
    const wrap = lim => { const rows = []; let cur = [], cw = 0;
      iw.forEach((wd, i) => { const need = cur.length ? cw + 12 + wd : wd;
        if (cur.length && need > lim) { rows.push({ items: cur, w: cw }); cur = [i]; cw = wd; } else { cur.push(i); cw = need; } });
      rows.push({ items: cur, w: cw }); return rows; };
    // 最少行數 R,再用 DP 把項目切成 R 段、讓最寬那行最窄(行寬平均,不留孤單的最後一個)
    const R = wrap(L.contentW).length, n = iw.length;
    const segW = (a, b) => iw.slice(a, b).reduce((x, y) => x + y, 0) + 12 * (b - a - 1);
    const best = Array.from({ length: R + 1 }, () => Array(n + 1).fill(Infinity)), cut = Array.from({ length: R + 1 }, () => Array(n + 1).fill(0));
    best[0][0] = 0;
    for (let r = 1; r <= R; r++) for (let b = 1; b <= n; b++) for (let a = r - 1; a < b; a++) {
      const w = segW(a, b); if (w > L.contentW) continue;
      const v = Math.max(best[r - 1][a], w); if (v < best[r][b]) { best[r][b] = v; cut[r][b] = a; } }
    L.legendRows = []; for (let r = R, b = n; r > 0; r--) { const a = cut[r][b]; L.legendRows.unshift({ items: [...Array(b - a).keys()].map(k => a + k), w: segW(a, b) }); b = a; }
    L.legendW = iw;
    L.LEGEND_Y = Math.max(gridBottom, L.booksBottom) + 26;
    const legendBottom = L.LEGEND_Y + (L.legendRows.length - 1) * 26 + 8;
    L.H = L.narrow ? legendBottom + 18 : band2(legendBottom + 30) + 18;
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
  const val = (s, t, k) => s[t][k] || 0;
  const isLit = (s, r, c) => val(s, 'row', r) > 0 || val(s, 'col', c) > 0 || val(s, 'd', r - c) > 0 || val(s, 'a', r + c) > 0;
  function has(arr, r, c) { return !!arr && arr.some(p => p[0] === r && p[1] === c); }

  function drawLegend() {
    L.legendRows.forEach((row, ri) => {
      let x = L.ox + (L.contentW - row.w) / 2; const y = L.LEGEND_Y + ri * 26;
      row.items.forEach(i => {
        const k = LEGEND[i][0], t = LEGEND[i][L.legendIdx];
        if (k === 'lit') GP.rr(ctx, x, y - 8, 16, 16, 3, { fill: C.marker, stroke: C.line });
        if (k === 'q') GP.rr(ctx, x, y - 8, 16, 16, 3, { stroke: C.blue, lw: 2.4 });
        if (k === 'scan') GP.rr(ctx, x, y - 8, 16, 16, 3, { stroke: C.line2, lw: 1.6, dash: [3, 2] });
        if (k === 'lamp') { ctx.beginPath(); ctx.arc(x + 8, y, 6, 0, Math.PI * 2); ctx.fillStyle = C.amber; ctx.fill(); }
        if (k === 'x') GP.cross(ctx, x + 8, y, 5);
        if (k === 'chg') GP.rr(ctx, x, y - 8, 18, 16, 8, { fill: C.blueBg, stroke: C.blue });
        if (k === 'ok') { GP.rr(ctx, x, y - 8, 14, 16, 7, { fill: C.okBg, stroke: C.ok }); GP.rr(ctx, x + 16, y - 8, 14, 16, 7, { fill: C.noBg, stroke: C.no }); }
        if (k === 'zero') GP.rr(ctx, x, y - 8, 24, 16, 8, { stroke: C.line, dash: [3, 2] });
        if (k === 'lines') { ctx.save(); ctx.strokeStyle = 'rgba(24,95,165,0.7)'; ctx.lineWidth = 2; ctx.setLineDash([5, 3]); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 24, y); ctx.stroke(); ctx.restore(); }
        if (k === 'ring') { ctx.beginPath(); ctx.arc(x + 9, y, 4, 0, Math.PI * 2); ctx.fillStyle = C.amber; ctx.fill(); ctx.beginPath(); ctx.arc(x + 9, y, 7.5, 0, Math.PI * 2); ctx.lineWidth = 2; ctx.strokeStyle = C.blue; ctx.stroke(); }
        if (k === 'absent') GP.rr(ctx, x, y - 8, 24, 16, 8, { fill: C.noBg, stroke: C.no, dash: [3, 2] });
        const sw = k === 'ok' ? 30 : ['zero', 'lines', 'absent'].includes(k) ? 24 : 18;
        GP.text(ctx, t, x + sw + 6, y + 1, { size: 13, color: C.dim });
        x += L.legendW[i] + 12;
      });
    });
  }

  function draw() {
    const w = fit(), s = steps[step];
    GP.clear(ctx, w, L.H);
    const { gx, GY, cell, pitch, GW } = L;

    // BAND 1 · 標題
    GP.title(ctx, '網格 n = 5', L.gridTitleX, L.HEAD_Y);
    GP.title(ctx, 'lamp + 四個計數 map', L.RX, L.booksTitleY);

    // 欄 / 列索引
    for (let i = 0; i < N; i++) {
      GP.text(ctx, String(i), gx + i * pitch + cell / 2, L.COLIDX_Y, { size: 12, color: C.faint, align: 'center' });
      GP.text(ctx, String(i), gx - 15, GY + i * pitch + cell / 2, { size: 12, color: C.faint, align: 'center' });
    }
    // 格子
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++)
      GP.rr(ctx, gx + c * pitch, GY + r * pitch, cell, cell, 5, { fill: isLit(s, r, c) ? C.marker : C.cell, stroke: C.line });
    // ① 先問:查詢格的 4 條線
    if (s.phase === 1 && s.q) {
      const [qr, qc] = s.q, cx = c => gx + c * pitch + cell / 2, cy = r => GY + r * pitch + cell / 2;
      ctx.save(); ctx.strokeStyle = 'rgba(24,95,165,0.55)'; ctx.lineWidth = 2; ctx.setLineDash([5, 4]); ctx.beginPath();
      ctx.moveTo(gx + 6, cy(qr)); ctx.lineTo(gx + GW - 6, cy(qr));
      ctx.moveTo(cx(qc), GY + 6); ctx.lineTo(cx(qc), GY + GW - 6);
      const diag = (dr, dc) => { let r = qr, c = qc; while (r - dr >= 0 && r - dr < N && c - dc >= 0 && c - dc < N) { r -= dr; c -= dc; }
        ctx.moveTo(cx(c), cy(r)); while (r + dr >= 0 && r + dr < N && c + dc >= 0 && c + dc < N) { r += dr; c += dc; } ctx.lineTo(cx(c), cy(r)); };
      diag(1, 1); diag(1, -1); ctx.stroke(); ctx.restore();
    }
    // 掃描範圍 + 查詢框 + 燈 / ✕
    const lampR = Math.min(Math.max(5, cell * 0.2), cell / 2 - 10), ringR = Math.min(lampR + 3, cell / 2 - 7);   // 圈、燈、外框之間各留 ≥2px
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const x = gx + c * pitch, y = GY + r * pitch, cx = x + cell / 2, cy = y + cell / 2;
      const isQ = s.q && s.q[0] === r && s.q[1] === c;
      if (s.scan && s.q && !isQ && Math.abs(r - s.q[0]) <= 1 && Math.abs(c - s.q[1]) <= 1)
        GP.rr(ctx, x + 3, y + 3, cell - 6, cell - 6, 4, { stroke: C.line2, lw: 1.6, dash: [4, 3] });
      if (isQ) GP.rr(ctx, x + 1.5, y + 1.5, cell - 3, cell - 3, 5, { stroke: C.blue, lw: 3 });
      if (s.off && s.off[0] === r && s.off[1] === c) GP.cross(ctx, cx, cy, lampR);
      else if (has(s.on, r, c)) {
        ctx.beginPath(); ctx.arc(cx, cy, lampR, 0, Math.PI * 2); ctx.fillStyle = C.amber; ctx.fill();
        if (s.phase === 2 && has(s.hot, r, c)) { ctx.beginPath(); ctx.arc(cx, cy, ringR, 0, Math.PI * 2); ctx.lineWidth = 2; ctx.strokeStyle = C.blue; ctx.stroke(); }
      }
    }

    // 名冊 + 四本簿子
    const rows = pillsFor(s);
    BOOKS.forEach(([tag], i) => {
      const yy = L.bookY[i];
      GP.text(ctx, tag, L.RX, yy.tag, { size: L.small ? 13 : 14, color: C.dim });
      let x = L.RX + (L.inlineTags ? L.tagW : 0);
      rows[i].forEach(p => { x += GP.pill(ctx, x, yy.pill, p.t, Object.assign({ size: L.pSize }, p.o)) + L.pGap; });
    });

    drawLegend();

    // BAND 2 · 階段 + 答案
    if (!L.noHead) GP.title(ctx, '現在在哪一步', L.ox, L.B2_Y);
    const qs = s.q ? '查詢 ' + (s.qi + 1) + ' / ' + QUERIES.length + ' · (' + s.q + ')' : (s.phase === 4 ? '全部查完' : '還沒開始查詢');
    GP.text(ctx, qs, L.qText.x, L.qText.y, { size: 14, color: s.q ? C.blue : C.faint, align: L.qText.align });
    (L.phaseShort ? ['登記', '① 問', '② 掃', '③ 關'] : ['登記燈', '① 先問', '② 掃 9 格', '③ 關燈']).forEach((lab, i) => {
      const p = L.phase[i], act = s.phase === i;
      GP.rr(ctx, p.x, p.y - PH / 2, p.w, PH, PH / 2, act ? { fill: C.redBg, stroke: C.red, lw: 2 } : { fill: C.cell, stroke: C.line });   // 未進行的階段用實線淡框(虛線保留給「計數 0」)
      GP.text(ctx, lab, p.x + p.w / 2, p.y + 1, { size: 14, color: act ? C.redDark : C.faint, align: 'center' });
    });
    const done = s.phase === 4, A = L.ans;
    GP.rr(ctx, A.x, A.y - PH / 2, A.w, PH, 8, done ? { fill: C.okBg, stroke: C.ok, lw: 2 } : { fill: C.cell, stroke: C.ink, lw: 1.2 });
    GP.text(ctx, '答案 [' + s.ans.join(', ') + ']', A.x + A.w / 2, A.y + 1, { size: L.ansSize || 15, color: done ? C.okT : C.ink, align: 'center' });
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
})();
