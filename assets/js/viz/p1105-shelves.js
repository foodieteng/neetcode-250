/* ============================================================
   P1105 · Filling Bookcase Shelves — 1-D DP · viz(方格筆記本主題)
   dp[i] = 前 i 本書擺好之後的最小總高度;dp[0] = 0,其他先是 INT_MAX(畫成 ∞)。
   對每個 i,j 從 i 往左走到 1:最後一層 = 書 j..i(books[j−1..i−1]),
     w += books[j−1][0];  if (w > shelfWidth) break;   (先加寬度、再檢查)
     h = max(h, books[j−1][1]);
     dp[i] = min(dp[i], dp[j−1] + h)                    (嚴格更小才算更新,平手不更新)
   答案 dp[n]。steps[] 照使用者的程式逐步模擬:內層迴圈每跑一圈(含觸發 break 的那圈)一步,
   畫面和說明都從同一份 steps[] 產生。最後一步沿「最後一次更新 dp[i] 的 j」回推最佳分層。

   版面:books 一列在上(往右錯開半格,格內 寬/高),dp 一列在下;
         書 j 夾在 dp[j−1] 和 dp[j] 中間,所以 dp[j−1] 就是「書 j 左邊的切點」。

   兩個實例(同一支 JS):
     init('vag', 一般情況 官方範例 1,W = 4 → 6)
     init('vae', edge case [[1,1],[1,3],[1,3]],W = 2 → 4;貪心 6、w >= shelfWidth 得 7)

   響應式版面(不靠橫向捲動):
     寬版  BAND 1 左 books / dp / 右「這一步怎麼算」(三列,對齊 books 列、兩列之間、dp 列)
           圖例 → BAND 2 階段列 + 答案
     窄版  階段列 + 答案 → books / dp → 這一步怎麼算 → 圖例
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

  const books = input.books, W = input.W, n = books.length;
  const isEdge = prefix.slice(-1) === 'e';
  const INF = Infinity, fmt = v => (v === INF ? '∞' : String(v));
  const cue = t => '<span class="gp-cue">' + t + '</span><br>';
  const nw = t => '<span class="gp-nw">' + t + '</span>';
  const mk = t => '<mark>' + t + '</mark>';
  const D = i => 'dp[' + i + ']';
  const rng = (a, b) => (a === b ? String(a) : a + '–' + b);         // 書 a..b(1-based)

  // ── 錯誤寫法(只用在 edge case 的說明;數字由程式算出來,和 fact sheet 一致)──
  function geq() {                                                      // if (w >= shelfWidth) break;
    const d = Array(n + 1).fill(2147483647); d[0] = 0;
    for (let i = 1; i <= n; i++) { let w = 0, h = 0;
      for (let j = i; j >= 1; j--) { w += books[j - 1][0]; if (w >= W) break;
        h = Math.max(h, books[j - 1][1]); d[i] = Math.min(d[i], d[j - 1] + h); } }
    return d[n];
  }
  function greedy() {                                                   // 塞滿就換層
    let tot = 0, w = 0, h = 0;
    books.forEach(b => { if (w + b[0] > W) { tot += h; w = 0; h = 0; } w += b[0]; h = Math.max(h, b[1]); });
    return tot + h;
  }

  // ── 逐步模擬(和 code 一模一樣的迴圈)──
  const dp = Array(n + 1).fill(INF); dp[0] = 0;
  const win = Array(n + 1).fill(0);
  const steps = [];
  const snap = o => steps.push(Object.assign({ dp: dp.slice() }, o));
  snap({ phase: 0, upto: 0,
    text: cue('開表 · ' + nw('n = ' + n + ' · shelfWidth = ' + W)) + nw('dp[i]') + ' = 前 i 本書擺好的最小總高度,開 ' + (n + 1) + ' 格:' +
      nw('dp[0] = ' + mk(0)) + ',其他是 INT_MAX(∞)。dp[j−1] 對齊書 j 左邊的切點。' });
  let t = 0;
  for (let i = 1; i <= n; i++) {
    let w = 0, h = 0;
    for (let j = i; j >= 1; j--) {
      const wOld = w, th = books[j - 1][0], bh = books[j - 1][1];
      w += th; t++;
      if (w > W) { snap({ phase: 2, upto: i, i, j, t, wOld, th, w, val: dp[i] }); break; }
      const hOld = h; h = Math.max(h, bh);
      const old = dp[i], base = dp[j - 1], cand = base + h;
      const upd = cand < old;
      if (upd) { dp[i] = cand; win[i] = j; }
      snap({ phase: 1, upto: i, i, j, t, wOld, th, w, hOld, bh, h, base, cand, old, val: dp[i], upd });
    }
  }
  const ANSWER = dp[n], TOTAL = t;
  const segs = []; for (let i = n; i > 0; i = win[i] - 1) segs.unshift([win[i] - 1, i]);   // dp 下標 [a, b]:書 a+1..b
  const path = [0].concat(segs.map(s => s[1]));
  const segH = s => Math.max(...books.slice(s[0], s[1]).map(b => b[1]));
  const segName = s => '書' + rng(s[0] + 1, s[1]);
  const wrong = { geq: geq(), greedy: greedy() };

  // 說明文字
  steps.forEach(s => {
    if (s.phase === 1) {
      const { i, j } = s;
      let body = '最後一層 = 書' + rng(j, i) + ',放進書' + j + ':' + nw('w = ' + s.w) + '(' + nw(s.w + ' > ' + W) + ' 不成立)。' +
        nw('h = ' + mk(s.h)) + ',候選 ' + nw(D(j - 1) + ' + ' + s.h + ' = ' + mk(s.cand)) +
        (s.old === INF ? ',dp[' + i + '] 原本 ∞ → 更新。' : s.upd ? ',比 ' + s.old + ' 小 → 更新。'
          : s.cand === s.old ? ',和 ' + s.old + ' 平手,不是更小 → 不更新。' : ',比 ' + s.old + ' 大 → 不更新。');
      if (isEdge && i === n && j === win[n])
        body += '邊界在這:w 剛好等於 ' + W + ' 還放得下(條件是 > 不是 >=)。矮的書1自己一層、兩本高書同一層 ' + nw(s.base + ' + ' + s.h + ' = ' + s.cand) +
          '。貪心(塞滿才換層)得 ' + mk(wrong.greedy) + ';寫成 ' + nw('w >= shelfWidth') + ' 得 ' + mk(wrong.geq) + '。';
      s.text = cue(nw(D(i) + ' · j = ' + j)) + body;
    } else if (s.phase === 2) {
      const { i, j } = s;
      s.text = cue(nw(D(i) + ' · j = ' + j) + ' · ' + nw('w = ' + s.w + ' > ' + W + ' · break')) + '再放書' + j + ',' +
        nw('w = ' + s.wOld + ' + ' + s.th + ' = ' + mk(s.w)) + ' 超過 ' + W + '。j 再往左只會更寬,所以 break,' +
        nw(D(i) + ' = ' + mk(s.val)) + ' 定案。';
    }
  });
  let fin = '從 ' + D(n) + ' 沿最後一次更新的 j 往回推,分成 ' + segs.map(segName).join(' | ') + ',高 ' +
    nw(segs.map(segH).join(' + ') + ' = ' + mk(ANSWER)) + '。';
  if (isEdge) fin += '貪心得 ' + wrong.greedy + '、' + nw('w >= shelfWidth') + ' 得 ' + wrong.geq + '。';
  snap({ phase: 3, upto: n, done: true, text: cue('完成 · ' + nw('答案 ' + D(n) + ' = ' + ANSWER)) + fin });

  // ── 每一步的膠囊(畫圖和量寬共用)──
  const PH = 34;
  const OK = { fill: C.okBg, stroke: C.ok, color: C.okT }, NO = { fill: C.noBg, stroke: C.no, color: C.noT };
  const BLUE = { fill: C.blueBg, stroke: C.blue, color: C.blueT }, PLAIN = {}, DASH = { dash: [3, 3], color: C.faint };
  const TAGS = ['寬 w', '高 h', '候選 · dp[i]'];
  function pillsFor(s) {
    if (s.phase === 0) return { tags: TAGS, rows: [
      [{ t: '還沒放書', o: DASH }],
      [{ t: '還沒有候選值', o: DASH }],
      [{ t: 'dp[0] = 0', o: BLUE }, { t: 'dp[1..' + n + '] = ∞', o: DASH }]] };
    if (s.phase === 1) return { tags: TAGS, rows: [
      [{ t: 'w = ' + s.wOld + ' + ' + s.th + ' = ' + s.w, o: BLUE }, { t: s.w + ' > ' + W + ' 不成立', o: OK }],
      [{ t: 'h = max(' + s.hOld + ', ' + s.bh + ') = ' + s.h, o: s.h !== s.hOld ? BLUE : PLAIN }],
      [{ t: D(s.j - 1) + ' + ' + s.h + ' = ' + s.base + ' + ' + s.h + ' = ' + s.cand, o: s.upd ? OK : NO },
       { t: D(s.i) + ' = min(' + fmt(s.old) + ', ' + s.cand + ') = ' + s.val, o: s.upd ? BLUE : PLAIN }]] };
    if (s.phase === 2) return { tags: TAGS, rows: [
      [{ t: 'w = ' + s.wOld + ' + ' + s.th + ' = ' + s.w, o: PLAIN }, { t: s.w + ' > ' + W + ' · break', o: NO }],
      [{ t: '已 break,h 不再更新', o: DASH }],
      [{ t: D(s.i) + ' = ' + s.val + ' 定案', o: PLAIN }]] };
    return { tags: ['分層', '總高', '答案'], rows: [
      segs.map(sg => ({ t: segName(sg) + ' 高' + segH(sg), o: OK })),
      [{ t: segs.map(segH).join(' + ') + ' = ' + ANSWER, o: OK }],
      [{ t: D(n) + ' = ' + ANSWER, o: OK }]] };
  }
  const ALL_TAGS = [...new Set(steps.flatMap(s => pillsFor(s).tags))];
  const LEGEND = [['seg', '黃底=最後一層 書 j..i', '黃=最後一層'], ['cur', '藍框=新放的書、正在算的 dp[i]', '藍框=新書/算的格'],
                  ['chg', '藍底=這一步改變的', '藍底=改變'], ['read', '深框=讀到的 dp[j−1]', '深框=讀'],
                  ['over', '紅底=放不下的書(break)', '紅底=放不下'],
                  ['cmp', '綠/紅=成立或更新 / 不更新或 break', '綠是/紅否'], ['todo', '虛線 ∞=還沒算(INT_MAX)', '虛線=∞'],
                  ['cut', '粗線=層的分界', '粗線=分層'], ['fin', '綠格=最佳分層', '綠=分層'], ['path', '深虛線框=回推經過', '虛線框=回推']];
  const legendSW = key => (key === 'cmp' ? 30 : key === 'cut' ? 10 : 18);
  const PH_LONG = ['開表', '① 放書 · 更新', '② 太寬 break', '③ 答案 · 分層'], PH_SHORT = ['開表', '① 放書', '② break', '③ 答案'], PH_TINY = ['開表', '放書', 'break', '答案'];
  const qOf = s => (s.phase === 1 || s.phase === 2) ? '算 ' + D(s.i) + ' · j = ' + s.j + ' · 第 ' + s.t + ' / ' + TOTAL + ' 次'
    : s.done ? '全部算完' : '還沒開始算';
  const bookTxt = books.map(b => b[0] + '/' + b[1]);
  // 膠囊換行(窄版用):照順序塞,塞不下就換下一行
  function flow(row, maxW, size, gap) {
    const out = []; let cur = [], cw = 0;
    row.forEach(p => { const pw = GP.pillW(ctx, p.t, size), need = cur.length ? cw + gap + pw : pw;
      if (cur.length && need > maxW) { out.push(cur); cur = [p]; cw = pw; } else { cur.push(p); cw = need; } });
    if (cur.length) out.push(cur);
    return out;
  }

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
    ctx.font = GP.font(14); const arrTagW = ctx.measureText('書').width, dpTagW = ctx.measureText('dp').width;
    // 列名 書 / dp 的寬度:books 列往右錯開半格,所以它的列名可以多用半格
    const lhFor = (c, g) => Math.ceil(Math.max(arrTagW + 12 - (c + g) / 2, dpTagW + 12));
    L.gap = 6;
    const SW = c => lhFor(c, L.gap) + (n + 1) * (c + L.gap) - L.gap, GX = c => (c >= 40 ? 36 : 28);
    const avail = w - 2 * L.PAD;
    const band1 = c => SW(c) + GX(c) + L.tagW + maxRow;
    const wideCell = [42, 40, 38, 36].find(c => avail >= band1(c));
    L.narrow = !wideCell;
    // 窄版還是放不下最寬的膠囊列(等寬字比較寬):膠囊字級往下縮,最小 11px
    // 窄版:一列放不下就換行(見下面 flow);只有單顆膠囊還放不下時才縮字級,最小 11px
    const maxPill = () => Math.max(...steps.flatMap(s => pillsFor(s).rows.flat().map(p => GP.pillW(ctx, p.t, L.pSize))));
    while (L.narrow && maxPill() > avail && L.pSize > 11) { L.pSize--; L.pGap = Math.min(L.pGap, 6); }
    if (L.narrow) { maxRow = 0; steps.forEach(s => pillsFor(s).rows.forEach(row => { maxRow = Math.max(maxRow, rowW(row)); })); }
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
      const fitCell = (g, lh) => Math.floor((L.contentW - lh + g) / (n + 1)) - g;
      if (fitCell(6, dpTagW + 12) < 30) L.gap = 4;         // 很窄:格距 6 → 4,格子留大一點
      L.cell = Math.max(20, Math.min(42, fitCell(L.gap, dpTagW + 12)));
      // 書格內「寬/高」放不下 11px:左邊的列名 書 / dp 拿掉(改寫在小標題「上 books · 下 dp」),格子變大
      const bookFits = c => GP.fitSize(ctx, bookTxt, Math.min(c - 4, c + L.gap - 9), 11, 10) >= 11 &&
        (ctx.font = GP.font(11), Math.max(...bookTxt.map(x => ctx.measureText(x).width)) <= Math.min(c - 4, c + L.gap - 9));
      L.noTags = !bookFits(L.cell);
      if (L.noTags) L.cell = Math.max(20, Math.min(42, fitCell(L.gap, 0)));
      const sw = L.noTags ? (n + 1) * (L.cell + L.gap) - L.gap : SW(L.cell);
      const bx = L.ox + (L.contentW - sw) / 2;
      L.LH = L.noTags ? 0 : lhFor(L.cell, L.gap); L.gx = bx + L.LH; L.titleX = L.noTags ? L.ox : bx;
      L.inlineTags = L.tagW + maxRow <= L.contentW;
      L.flowW = L.inlineTags ? L.contentW - L.tagW : L.contentW;
      const lines = row => flow(row, L.flowW, L.pSize, L.pGap).length;
      L.rowLines = [0, 1, 2].map(r => Math.max(...steps.map(s => lines(pillsFor(s).rows[r]))));
      let widest = 0;
      steps.forEach(s => pillsFor(s).rows.forEach(row => flow(row, L.flowW, L.pSize, L.pGap).forEach(ln => { widest = Math.max(widest, rowW(ln)); })));
      const blockW = L.inlineTags ? L.tagW + widest : Math.max(tagText, widest);
      L.RX = L.ox + Math.max(0, (L.contentW - blockW) / 2);
    }
    L.pitch = L.cell + L.gap;
    L.vSize = L.cell >= 34 ? 16 : (L.cell >= 28 ? 15 : (L.cell >= 25 ? 14 : (L.cell >= 22 ? 13 : 12)));
    L.bSize = GP.fitSize(ctx, bookTxt, Math.min(L.cell - 11, L.pitch - 9), L.vSize, 10);   // 書格內「寬/高」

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
      let last = 0;
      L.rowY = [0, 1, 2].map(r => {
        const k = L.rowLines[r];
        if (L.inlineTags) { const o = { tag: y, pill: y }; last = y + (k - 1) * 32; y += rowH + (k - 1) * 32; return o; }
        const o = { tag: y, pill: y + 30 }; last = y + 30 + (k - 1) * 32; y += 66 + (k - 1) * 32; return o;
      });
      L.panelBottom = last + 13;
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
        if (key === 'over') GP.rr(ctx, x, y - 8, 18, 16, 3, { fill: C.noBg, stroke: C.no, lw: 2 });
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
    const ax = b => gx + pitch / 2 + b * pitch, dx = i => gx + i * pitch;

    // BAND 1 · books / dp
    GP.title(ctx, L.noTags ? '上 books(寬/高)· 下 dp' : 'books(寬/高)和 dp', L.titleX, L.HEAD_Y);
    if (!L.noTags) {
      GP.text(ctx, '書', L.titleX, L.ARR_C, { size: 14, color: C.dim });
      GP.text(ctx, 'dp', L.titleX, L.DP_C, { size: 14, color: C.dim });
    }

    // 這一步的最後一層 / 新放的書 / 放不下的書 / 讀到的 dp / 正在算的 dp(書用 0-based 下標 b,書號 = b + 1)
    let seg = null, newB = -1, overB = -1, readI = -1, curI = -1, chg = false;
    if (s.phase === 1) { seg = [s.j - 1, s.i]; newB = s.j - 1; readI = s.j - 1; curI = s.i; chg = s.upd; }
    if (s.phase === 2) { seg = [s.j, s.i]; overB = s.j - 1; curI = s.i; }
    if (s.phase === 0) chg = true;
    for (let b = 0; b < n; b++) {
      const x = ax(b), y = L.ARR_T, inSeg = seg && b >= seg[0] && b < seg[1], over = b === overB;
      GP.text(ctx, String(b + 1), x + cell / 2, L.IDX_Y, { size: 12, color: C.faint, align: 'center' });
      const o = s.done ? { fill: C.okBg, stroke: C.ok } : over ? { fill: C.noBg, stroke: C.no, lw: 2 } : inSeg ? { fill: C.marker, stroke: C.line } : { fill: C.cell, stroke: C.line };
      GP.rr(ctx, x, y, cell, cell, 5, o);
      if (b === newB) GP.rr(ctx, x + 1.5, y + 1.5, cell - 3, cell - 3, 5, { stroke: C.blue, lw: 3 });
      GP.text(ctx, bookTxt[b], x + cell / 2, y + cell / 2 + 1, { size: L.bSize, color: s.done ? C.okT : over ? C.noT : inSeg ? C.markerT : C.ink, align: 'center' });
    }
    if (s.done) segs.slice(0, -1).forEach(sg => vline(dx(sg[1]) + cell / 2, L.ARR_T - 7, L.ARR_T + cell + 7, C.line2, 3));

    for (let i = 0; i <= n; i++) {
      const x = dx(i), y = L.DP_T;
      GP.text(ctx, String(i), x + cell / 2, L.DIDX_Y, { size: 12, color: C.faint, align: 'center' });
      if (i > s.upto) {
        GP.rr(ctx, x, y, cell, cell, 5, { stroke: C.line, dash: [4, 3] });
        GP.text(ctx, '∞', x + cell / 2, y + cell / 2 + 1, { size: L.vSize, color: C.faint, align: 'center' });
        continue;
      }
      const isCur = i === curI || (s.phase === 0 && i === 0), isRead = i === readI, onPath = s.done && path.includes(i);
      const ansCell = s.done && i === n;
      const fill = (isCur && chg) ? C.blueBg : isRead ? C.marker : ansCell ? C.okBg : C.cell;
      GP.rr(ctx, x, y, cell, cell, 5, onPath ? { fill, stroke: C.line2, lw: 1.6, dash: [4, 3] } : { fill, stroke: ansCell ? C.ok : C.line });
      if (isRead) GP.rr(ctx, x + 2, y + 2, cell - 4, cell - 4, 4, { stroke: C.line2, lw: 2 });
      if (isCur) GP.rr(ctx, x + 1.5, y + 1.5, cell - 3, cell - 3, 5, { stroke: C.blue, lw: 3 });
      const col = (isCur && chg) ? C.blueT : isRead ? C.markerT : ansCell ? C.okT : C.ink;
      GP.text(ctx, fmt(s.dp[i]), x + cell / 2, y + cell / 2 + 1, { size: L.vSize, color: col, align: 'center' });
    }

    // 這一步怎麼算
    GP.title(ctx, '這一步怎麼算', L.RX, L.panelTitleY);
    const P = pillsFor(s);
    [0, 1, 2].forEach(r => {
      const yy = L.rowY[r];
      GP.text(ctx, P.tags[r], L.RX, yy.tag, { size: L.small ? 13 : 14, color: C.dim });
      const x0 = L.RX + (L.inlineTags ? L.tagW : 0);
      const lines = L.narrow ? flow(P.rows[r], L.flowW, L.pSize, L.pGap) : [P.rows[r]];
      lines.forEach((ln, m) => { let x = x0;
        ln.forEach(p => { x += GP.pill(ctx, x, yy.pill + m * 32, p.t, Object.assign({ size: L.pSize }, p.o)) + L.pGap; }); });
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


// A · 一般情況(官方範例 1,shelfWidth = 4 → 6) · B · Edge case(i = 3 取較小的 j:矮書自己一層 → 4;貪心 6)
init('vag', {books:[[1,1],[2,3],[2,3],[1,1],[1,1],[1,1],[1,2]], W:4}); init('vae', {books:[[1,1],[1,3],[1,3]], W:2});
