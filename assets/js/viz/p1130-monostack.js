/* ============================================================
   P1130 · Minimum Cost Tree From Leaf Values — 寫法 A · 單調 stack · viz(方格筆記本主題)
   使用者的解法:
     st.push(INT_MAX)(哨兵,畫成 ∞);ans = 0
     for x in arr:
       while (st.top() <= x) { mid = top; pop; ans += mid * min(st.top(), x); }   // mid 消失,跟較小的鄰居合併
       push x
     while (st.size() > 2) { mid = top; pop; ans += mid * st.top(); }           // 收尾:右邊沒有數了,只剩左鄰
     return ans
   steps[] 照程式逐行模擬:push 一步、每次 pop + 付錢一步、最後 size = 2 停下一步。
   畫面和說明都從同一份 steps[] 產生。

   兩個實例(同一支 JS):
     init('vag', [5,2,1,3])   一般情況 → 23
     init('vae', [4,3,2,1])   edge case → 20:嚴格遞減,for 迴圈 pop 0 次,成本全部來自最後的 while
                              (沒有最後 while 的寫法:由 run(…, false) 算出最小反例 [2,1] 的錯誤答案)

   響應式版面(不靠橫向捲動):
     寬版  arr 一列 → 左 stack(底 → 頂)/ 右「這一步怎麼算」→ 圖例 → 階段列 + 答案
     窄版  階段列 + 答案 → arr → stack → 這一步怎麼算 → 圖例
   canvas 高度由 layout(w) 算出(只看寬度,不看步驟);說明區高度用 GP.lockLabel 鎖住。
   依賴:_gridpaper.js(window.GP)
   ============================================================ */
(function () {
  function init(prefix, arr) {
    const canvas = document.getElementById(prefix + '-canvas');
    if (!canvas || !window.GP) return;
    const GP = window.GP, C = GP.C, ctx = canvas.getContext('2d');
    const $ = id => document.getElementById(prefix + '-' + id);
    const stepEl = $('step'), labelEl = $('label');
    const bPrev = $('prev'), bNext = $('next'), bPlay = $('play'), bReset = $('reset');

    const n = arr.length, isEdge = prefix.slice(-1) === 'e';
    const INF = Infinity;
    const cue = t => '<span class="gp-cue">' + t + '</span><br>';
    const nw = t => '<span class="gp-nw">' + t + '</span>';
    const mk = t => '<mark>' + t + '</mark>';
    const V = v => (v === INF ? '∞' : String(v));
    const show = a => '[' + a.map(e => V(e.v)).join(', ') + ']';

    // ── 使用者的程式(withFinal = false:沒有最後 while 的錯誤寫法,只用在 edge case 的說明)──
    function run(a, withFinal) {
      const st = [INF]; let ans = 0;
      for (const x of a) {
        while (st[st.length - 1] <= x) { const mid = st.pop(); ans += mid * Math.min(st[st.length - 1], x); }
        st.push(x);
      }
      if (withFinal) while (st.length > 2) { const mid = st.pop(); ans += mid * st[st.length - 1]; }
      return ans;
    }
    const S5_IN = [2, 1], S5_GOT = run(S5_IN, false), S5_EXP = run(S5_IN, true);

    // ── 逐步模擬(和 code 一模一樣的迴圈;stack 每格記下它是 arr 的哪一格,哨兵 i = −1)──
    // phase:0 = ① push、1 = ② pop 結算(for 裡的 while)、2 = ③ 收尾(最後的 while)
    const steps = [];
    const st = [{ v: INF, i: -1 }];
    const gone = [];                      // 已經消失(付過錢)的 arr 下標
    let ans = 0, forPops = 0, finPops = 0, maxSize = 1;
    const cp = () => st.map(e => Object.assign({}, e));
    steps.push({ kind: 'init', phase: 0, xi: -1, read: 0, stack: cp(), gone: [], ans: 0,
      text: cue('開始 · push INT_MAX 哨兵') + 'stack 先放 INT_MAX（畫成 ∞）。它比每個數都大，永遠不會被 pop，所以 ' +
        nw('st.top()') + ' 一定有數可看。' + nw('ans = 0') + '。' + (isEdge ? '這次輸入嚴格遞減。' : '') });
    arr.forEach((x, xi) => {
      while (st[st.length - 1].v <= x) {
        const before = cp(), midE = st.pop(), left = st[st.length - 1].v, m = Math.min(left, x), cost = midE.v * m, a0 = ans;
        ans += cost; forPops++; gone.push(midE.i);
        const pick = left <= x ? '左鄰 ' + V(left) : '右鄰 ' + x;
        steps.push({ kind: 'pop', phase: 1, xi, read: xi + 1, stack: before, mid: midE, left, right: x, m, cost, a0, ans, gone: gone.slice(),
          text: cue(nw('x = ' + x) + ' · ② pop ' + midE.v) + nw('top ' + midE.v + ' ≤ ' + x) + '，' + midE.v + ' 比右邊的 ' + x + ' 小，要消失。' +
            'pop 後 top 是 ' + V(left) + '。左鄰 ' + V(left) + '、右鄰 ' + x + '，跟比較小的' + pick + ' 合併：付 ' +
            nw(midE.v + ' × min(' + V(left) + ', ' + x + ') = ' + cost) + '。' + nw('ans = ' + a0 + ' + ' + cost + ' = ' + mk(ans)) + '。' });
      }
      const top = st[st.length - 1].v;
      st.push({ v: x, i: xi }); maxSize = Math.max(maxSize, st.length);
      let t = nw('top ' + V(top) + ' > ' + x) + '，while ' + (steps[steps.length - 1].kind === 'pop' ? '停' : '不跑') + '。' + x + ' push，stack ' + nw(show(st)) + '（底 → 頂遞減）。';
      if (xi === n - 1) t += isEdge ? 'for 讀完了，pop ' + nw(mk(forPops) + ' 次') + '，' + nw('ans 還是 ' + mk(ans)) + '。' : 'for 讀完了。';
      steps.push({ kind: 'push', phase: 0, xi, read: xi + 1, top, stack: cp(), gone: gone.slice(), ans,
        text: cue(nw('x = ' + x) + ' · ① push ' + x) + t });
    });
    while (st.length > 2) {
      const before = cp(), size = st.length, midE = st.pop(), left = st[st.length - 1].v, cost = midE.v * left, a0 = ans;
      ans += cost; finPops++; gone.push(midE.i);
      let t = (finPops === 1 ? (isEdge ? '成本全部在這裡算。' : '剩下的數從底到頂遞減。') : '') + midE.v + ' pop，右邊沒有數了，只能跟左鄰 ' + V(left) + ' 合併：付 ' +
        nw(midE.v + ' × ' + V(left) + ' = ' + cost) + '。' + nw('ans = ' + a0 + ' + ' + cost + ' = ' + mk(ans)) + '。';
      steps.push({ kind: 'fin', phase: 2, xi: -1, read: n, size, stack: before, mid: midE, left, cost, a0, ans, gone: gone.slice(),
        text: cue('③ 收尾 · ' + nw('size ' + size + ' > 2') + ' · pop ' + midE.v) + t });
    }
    const ANSWER = ans, MAXV = st[1].v;
    let fin = 'stack 剩 ' + nw(show(st)) + '。' + MAXV + ' 是最大值，不會消失，不付錢。回傳 ' + mk(ANSWER) + '。';
    if (isEdge) fin = 'stack 剩 ' + nw(show(st)) + '，' + MAXV + ' 最大，不付。回傳 ' + mk(ANSWER) + '。沒有最後 while 的寫法會漏掉這些成本：最小反例 ' +
      nw('[' + S5_IN.join(',') + '] → ' + S5_GOT) + '，正解 ' + S5_EXP + '。';
    steps.push({ kind: 'stop', phase: 2, xi: -1, read: n, size: st.length, stack: cp(), gone: gone.slice(), ans, done: true,
      text: cue('③ ' + nw('size = ' + st.length) + ' → 停 · 最大值不付') + fin });
    const SLOTS = maxSize;

    // ── 每一步的膠囊(畫圖和量寬共用)──
    const PH = 34;
    const OK = { fill: C.okBg, stroke: C.ok, color: C.okT }, MID = { fill: C.noBg, stroke: C.no, color: C.noT };
    const BLUE = { fill: C.blueBg, stroke: C.blue, color: C.blueT }, PLAIN = {}, DASH = { dash: [3, 3], color: C.faint };
    const YEL = { fill: C.marker, stroke: C.line, color: C.markerT };
    const TAGS = ['x', '判斷', '鄰居', '成本', 'ans'];
    const ROWS = [0, 1, 2, 3, 4];
    function pillsFor(s) {
      const off = t => [{ t, o: DASH }];
      const xRow = s.xi >= 0 ? [{ t: 'x = ' + arr[s.xi], o: BLUE }] : off(s.kind === 'init' ? '還沒讀' : 'for 讀完了');
      const aRow = [{ t: 'ans = ' + s.ans, o: PLAIN }];
      if (s.kind === 'init') return [xRow, [{ t: 'push INT_MAX', o: BLUE }], off('還沒有 pop'), off('push 不付錢'), aRow];
      if (s.kind === 'push') return [xRow, [{ t: 'top ' + V(s.top) + ' > ' + arr[s.xi], o: PLAIN }, { t: 'push ' + arr[s.xi], o: BLUE }],
        off('沒有 pop'), off('push 不付錢'), aRow];
      if (s.kind === 'pop') return [xRow, [{ t: 'top ' + s.mid.v + ' ≤ ' + s.right, o: PLAIN }, { t: 'mid = ' + s.mid.v, o: MID }],
        [{ t: '左 = ' + V(s.left), o: YEL }, { t: '右 = ' + s.right, o: YEL }],
        [{ t: s.mid.v + ' × min(' + V(s.left) + ', ' + s.right + ') = ' + s.cost, o: BLUE }],
        [{ t: s.a0 + ' + ' + s.cost + ' = ' + s.ans, o: BLUE }]];
      if (s.kind === 'fin') return [xRow, [{ t: 'size ' + s.size + ' > 2', o: PLAIN }, { t: 'mid = ' + s.mid.v, o: MID }],
        [{ t: '左 = ' + V(s.left), o: YEL }, { t: '右：沒有', o: DASH }],
        [{ t: s.mid.v + ' × ' + V(s.left) + ' = ' + s.cost, o: BLUE }],
        [{ t: s.a0 + ' + ' + s.cost + ' = ' + s.ans, o: BLUE }]];
      return [xRow, [{ t: 'size ' + s.size + ' → 停', o: PLAIN }], off('不再 pop'),
        [{ t: '最大值 ' + MAXV + ' 不付', o: OK }], [{ t: 'ans = ' + s.ans, o: OK }]];
    }
    const LEGEND = [['cur', '藍框=x（這一步讀的數）', '藍框=x'], ['unread', '淡字=還沒讀或已消失', '淡字=沒讀/消失'],
                    ['mid', '紅底=mid，正在消失', '紅底=mid'], ['nb', '黃底=mid 的左右鄰居', '黃=鄰居'],
                    ['gone', '紅叉=已消失（付過錢）', '叉=消失'], ['max', '綠=最大值，不付錢', '綠=最大'],
                    ['inf', '∞=INT_MAX 哨兵', '∞=哨兵'], ['chg', '藍底=這一步改變的', '藍底=改變'],
                    ['dash', '虛線=空格、這一步沒有', '虛線=沒有'], ['act', '紅框=現在在哪一步', '紅框=現在']];
    const legendSW = () => 18;
    const PH_LONG = ['① push', '② pop 結算', '③ 收尾'], PH_SHORT = ['① push', '② pop', '③ 收尾'], PH_TINY = ['push', 'pop', '收尾'];
    const NPH = 3;
    const qOf = s => s.xi >= 0 ? 'for · x = arr[' + s.xi + '] = ' + arr[s.xi] : s.kind === 'init' ? '還沒開始讀' : s.done ? '全部結算完' : 'for 讀完 · 最後的 while';
    const ansOf = s => (s.done ? '答案 ' + ANSWER : 'ans = ' + s.ans);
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
      const allRows = () => steps.flatMap(s => pillsFor(s));
      let maxRow = Math.max(...allRows().map(rowW));
      ctx.font = GP.font(L.small ? 13 : 14);
      const tagText = Math.max(...TAGS.map(x => ctx.measureText(x).width));
      L.tagW = Math.ceil(tagText) + 12;
      ctx.font = GP.font(14); const baseW = Math.ceil(ctx.measureText('底').width) + 12;
      const avail = w - 2 * L.PAD;
      L.gap = 6;
      const arrW = c => n * (c + L.gap) - L.gap;
      const stkW = c => baseW + SLOTS * (c + L.gap) - L.gap, GX = 40;
      const side = c => stkW(c) + GX + L.tagW + maxRow;
      const wideCell = [42, 40, 38, 36].find(c => avail >= side(c));
      L.narrow = !wideCell;
      const maxPill = () => Math.max(...allRows().flat().map(p => GP.pillW(ctx, p.t, L.pSize)));
      while (L.narrow && maxPill() > avail && L.pSize > 11) { L.pSize--; L.pGap = Math.min(L.pGap, 6); }
      if (L.narrow) maxRow = Math.max(...allRows().map(rowW));
      if (!L.narrow) {
        L.cell = wideCell;
        L.contentW = Math.min(avail, Math.max(arrW(L.cell), side(L.cell), 680));
        L.ox = (w - L.contentW) / 2;
        L.arrX = L.ox + (L.contentW - arrW(L.cell)) / 2;
        const bx = L.ox + (L.contentW - side(L.cell)) / 2;
        L.stkX = bx; L.RX = bx + stkW(L.cell) + GX;
        L.inlineTags = true;
      } else {
        L.contentW = avail; L.ox = L.PAD;
        let c = 42; while (c > 26 && stkW(c) > L.contentW) c--;
        L.cell = c;
        L.arrX = L.ox + (L.contentW - arrW(L.cell)) / 2;
        L.stkX = L.ox + (L.contentW - stkW(L.cell)) / 2;
        L.inlineTags = L.tagW + maxRow <= L.contentW;
        L.flowW = L.inlineTags ? L.contentW - L.tagW : L.contentW;
        const lines = row => flow(row, L.flowW, L.pSize, L.pGap).length;
        L.rowLines = ROWS.map(r => Math.max(...steps.map(s => lines(pillsFor(s)[r]))));
        let widest = 0;
        steps.forEach(s => pillsFor(s).forEach(row => flow(row, L.flowW, L.pSize, L.pGap).forEach(ln => { widest = Math.max(widest, rowW(ln)); })));
        const blockW = L.inlineTags ? L.tagW + widest : Math.max(tagText, widest);
        L.RX = L.ox + Math.max(0, (L.contentW - blockW) / 2);
      }
      L.pitch = L.cell + L.gap;
      L.vSize = L.cell >= 36 ? 19 : (L.cell >= 30 ? 17 : 15);

      // ── 階段列 + 答案(寬版在最下面,窄版搬到最上面)──
      ctx.font = GP.font(15); const headW = ctx.measureText('現在在哪一步').width;
      ctx.font = GP.font(14); const qW = Math.max(...steps.map(s => ctx.measureText(qOf(s)).width));
      const qSame = headW + 16 + qW <= L.contentW;
      ctx.font = GP.font(15); const ansTxtW = Math.max(...steps.map(s => ctx.measureText(ansOf(s)).width));
      function band2(y0) {
        L.B2_Y = y0;
        if (!L.narrow) {
          L.qText = qSame ? { x: L.ox + L.contentW, y: y0, align: 'right' } : { x: L.ox, y: y0 + 30, align: 'left' };
          const top = qSame ? y0 + 42 : y0 + 72;
          const ansW = Math.max(140, Math.ceil(ansTxtW) + 28), bw = (L.contentW - ansW - 14 - (NPH - 1) * 8) / NPH;
          ctx.font = GP.font(14); L.phaseShort = Math.max(...PH_LONG.map(x => ctx.measureText(x).width)) + 16 > bw;
          L.phase = [...Array(NPH).keys()].map(i => ({ x: L.ox + i * (bw + 8), y: top, w: bw }));
          L.ans = { x: L.ox + L.contentW - ansW, y: top, w: ansW };
          return top + PH / 2;
        }
        ctx.font = GP.font(14); const ansW = Math.max(...steps.map(s => ctx.measureText(ansOf(s)).width)) + 24;
        const ansSame = headW + 12 + ansW <= L.contentW;
        L.ansSize = 14; L.noHead = !ansSame;
        L.ans = ansSame ? { x: L.ox + L.contentW - ansW, y: y0, w: ansW } : { x: L.ox, y: y0, w: L.contentW };
        const py = y0 + 44, bw = (L.contentW - (NPH - 1) * 6) / NPH;
        ctx.font = GP.font(14);
        L.phaseShort = Math.max(...PH_LONG.map(x => ctx.measureText(x).width)) + 16 > bw;
        if (L.phaseShort && Math.max(...PH_SHORT.map(x => ctx.measureText(x).width)) + 16 > bw) { L.phaseTiny = true; L.phSize = 13; }
        L.phase = [...Array(NPH).keys()].map(i => ({ x: L.ox + i * (bw + 6), y: py, w: bw }));
        L.qText = { x: L.ox, y: py + 36, align: 'left' };
        L.qSize = GP.fitSize(ctx, steps.map(qOf), L.contentW - 2, 14, 11);
        return py + 44;
      }
      let y0 = 20;
      if (L.narrow) y0 = band2(24) + 36;
      // arr:標題 → 下標列 → 格子 → 記號列(✕ 已消失 / 右 = x)
      L.HEAD_Y = y0;
      L.IDX_Y = y0 + 34; L.ARR_T = L.IDX_Y + 20;
      L.MARK_Y = L.ARR_T + L.cell + 16;
      // stack
      L.STK_HEAD = L.MARK_Y + 38;
      L.STK_T = L.STK_HEAD + 30; L.STK_C = L.STK_T + L.cell / 2;
      L.TOPLAB_Y = L.STK_T + L.cell + 16;
      const stkBottom = L.TOPLAB_Y + 7;
      if (!L.narrow) {
        L.panelTitleY = L.STK_HEAD;
        const y = L.STK_HEAD + 34;
        L.rowY = ROWS.map(r => ({ tag: y + r * 38, pill: y + r * 38 }));
        const mid = y + 2 * 38, dy = mid - L.STK_C;   // stack 放在面板 5 列的垂直中間
        if (dy > 0) { L.STK_T += dy; L.STK_C += dy; L.TOPLAB_Y += dy; }
        L.panelBottom = Math.max(L.TOPLAB_Y + 7, y + 4 * 38 + 13);
      } else {
        L.panelTitleY = stkBottom + 30;
        let y = L.panelTitleY + 34;
        const rowH = L.small ? 34 : 38;
        let last = 0;
        L.rowY = ROWS.map(r => {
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

    // 已消失的記號:小的紅 ✕(用線畫,不用 fillText)
    const goneMark = (cx, cy) => GP.cross(ctx, cx, cy, 4.5, C.no);

    function drawLegend() {
      L.legendRows.forEach((row, ri) => {
        let x = L.ox + (L.contentW - row.w) / 2; const y = L.LEGEND_Y + ri * 26;
        row.items.forEach(i => {
          const key = LEGEND[i][0], tx = LEGEND[i][L.legendIdx];
          if (key === 'cur') GP.rr(ctx, x + 1, y - 7, 16, 14, 3, { stroke: C.blue, lw: 2.4 });
          if (key === 'unread') { GP.rr(ctx, x, y - 8, 18, 16, 3, { fill: C.cell, stroke: C.line });
            ctx.fillStyle = C.faint; ctx.beginPath(); ctx.arc(x + 9, y, 2.2, 0, Math.PI * 2); ctx.fill(); }
          if (key === 'mid') GP.rr(ctx, x, y - 8, 18, 16, 3, { fill: C.noBg, stroke: C.no });
          if (key === 'nb') GP.rr(ctx, x, y - 8, 18, 16, 3, { fill: C.marker, stroke: C.line });
          if (key === 'gone') GP.cross(ctx, x + 9, y, 4.5, C.no);
          if (key === 'max') GP.rr(ctx, x, y - 8, 18, 16, 3, { fill: C.okBg, stroke: C.ok });
          if (key === 'inf') { GP.rr(ctx, x, y - 8, 18, 16, 3, { fill: C.cell, stroke: C.line });
            ctx.strokeStyle = C.dim; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x + 4, y); ctx.lineTo(x + 14, y); ctx.stroke(); }
          if (key === 'chg') GP.rr(ctx, x, y - 8, 18, 16, 8, { fill: C.blueBg, stroke: C.blue });
          if (key === 'dash') GP.rr(ctx, x, y - 8, 18, 16, 3, { stroke: C.line, dash: [3, 2] });
          if (key === 'act') GP.rr(ctx, x, y - 8, 18, 16, 3, { fill: C.redBg, stroke: C.red, lw: 2 });
          GP.text(ctx, tx, x + legendSW(key) + 6, y + 1, { size: 13, color: C.dim });
          x += L.legendW[i] + 14;
        });
      });
    }

    function draw() {
      const w = fit(), s = steps[step];
      GP.clear(ctx, w, L.H);
      const { cell, pitch } = L;
      const popping = s.kind === 'pop' || s.kind === 'fin';

      // arr
      GP.title(ctx, 'arr(n = ' + n + ')', L.arrX, L.HEAD_Y);
      for (let k = 0; k < n; k++) {
        const x = L.arrX + k * pitch, y = L.ARR_T, cx = x + cell / 2;
        GP.text(ctx, String(k), cx, L.IDX_Y, { size: 12, color: C.faint, align: 'center' });
        const isMid = popping && s.mid.i === k, isRight = s.kind === 'pop' && k === s.xi;
        const isMax = s.done && k === st[1].i, wasGone = s.gone.includes(k) && !isMid;
        const o = isMid ? { fill: C.noBg, stroke: C.no } : isRight ? { fill: C.marker, stroke: C.line } : isMax ? { fill: C.okBg, stroke: C.ok } : { fill: C.cell, stroke: C.line };
        GP.rr(ctx, x, y, cell, cell, 4, o);
        if (k === s.xi) GP.rr(ctx, x + 1.5, y + 1.5, cell - 3, cell - 3, 4, { stroke: C.blue, lw: 3 });
        const unread = k >= s.read;
        const col = isMid ? C.noT : isRight ? C.markerT : isMax ? C.okT : (unread || wasGone) ? C.faint : C.ink;
        GP.text(ctx, String(arr[k]), cx, y + cell / 2 + 1, { size: L.vSize, weight: unread ? 400 : 700, color: col, align: 'center' });
        if (s.gone.includes(k)) goneMark(cx, L.MARK_Y);
        else if (isRight) GP.text(ctx, '右', cx, L.MARK_Y, { size: 12, color: C.dim, align: 'center' });
      }

      // stack(底 → 頂)
      GP.title(ctx, 'stack（底 → 頂）', L.stkX, L.STK_HEAD);
      GP.text(ctx, '底', L.stkX, L.STK_C, { size: 14, color: C.dim });
      ctx.font = GP.font(14); const sx0 = L.stkX + Math.ceil(ctx.measureText('底').width) + 12;
      const a = s.stack, topIdx = a.length - 1;
      for (let k = 0; k < SLOTS; k++) {
        const x = sx0 + k * pitch, y = L.STK_T, cx = x + cell / 2;
        if (k >= a.length) { GP.rr(ctx, x, y, cell, cell, 4, { stroke: C.line, dash: [4, 3] }); continue; }
        const e = a[k], isMid = popping && k === topIdx, isLeft = popping && k === topIdx - 1;
        const isMax = s.done && k === 1, isNew = (s.kind === 'push' || s.kind === 'init') && k === topIdx;
        const o = isMid ? { fill: C.noBg, stroke: C.no } : isLeft ? { fill: C.marker, stroke: C.line } : isMax ? { fill: C.okBg, stroke: C.ok } : { fill: C.cell, stroke: C.line };
        GP.rr(ctx, x, y, cell, cell, 4, o);
        if (isNew) GP.rr(ctx, x + 1.5, y + 1.5, cell - 3, cell - 3, 4, { stroke: C.blue, lw: 3 });
        const col = isMid ? C.noT : isLeft ? C.markerT : isMax ? C.okT : e.v === INF ? C.dim : C.ink;
        GP.text(ctx, V(e.v), cx, y + cell / 2 + 1, { size: L.vSize, weight: 700, color: col, align: 'center' });
        if (popping && k === topIdx) GP.text(ctx, 'mid', cx, L.TOPLAB_Y, { size: 12, color: C.noT, align: 'center' });
        else if (popping && k === topIdx - 1) GP.text(ctx, '左', cx, L.TOPLAB_Y, { size: 12, color: C.dim, align: 'center' });
        else if (!popping && k === topIdx) GP.text(ctx, '頂', cx, L.TOPLAB_Y, { size: 12, color: C.dim, align: 'center' });
      }

      // 這一步怎麼算
      GP.title(ctx, '這一步怎麼算', L.RX, L.panelTitleY);
      const P = pillsFor(s);
      ROWS.forEach(r => {
        const yy = L.rowY[r];
        GP.text(ctx, TAGS[r], L.RX, yy.tag, { size: L.small ? 13 : 14, color: C.dim });
        const x0 = L.RX + (L.inlineTags ? L.tagW : 0);
        const lines = L.narrow ? flow(P[r], L.flowW, L.pSize, L.pGap) : [P[r]];
        lines.forEach((ln, m) => { let x = x0;
          ln.forEach(p => { x += GP.pill(ctx, x, yy.pill + m * 32, p.t, Object.assign({ size: L.pSize }, p.o)) + L.pGap; }); });
      });

      drawLegend();

      // 階段 + 答案
      if (!L.noHead) GP.title(ctx, '現在在哪一步', L.ox, L.B2_Y);
      GP.text(ctx, qOf(s), L.qText.x, L.qText.y, { size: L.qSize || 14, color: s.xi >= 0 ? C.blue : C.faint, align: L.qText.align });
      (L.phaseTiny ? PH_TINY : L.phaseShort ? PH_SHORT : PH_LONG).forEach((lab, i) => {
        const p = L.phase[i], act = s.phase === i;
        GP.rr(ctx, p.x, p.y - PH / 2, p.w, PH, PH / 2, act ? { fill: C.redBg, stroke: C.red, lw: 2 } : { fill: C.cell, stroke: C.line });
        GP.text(ctx, lab, p.x + p.w / 2, p.y + 1, { size: L.phSize || 14, color: act ? C.redDark : C.faint, align: 'center' });
      });
      const Ab = L.ans, ao = s.done ? { fill: C.okBg, stroke: C.ok, lw: 2 } : { fill: C.cell, stroke: C.ink, lw: 1.2 };
      GP.rr(ctx, Ab.x, Ab.y - PH / 2, Ab.w, PH, 8, ao);
      GP.text(ctx, ansOf(s), Ab.x + Ab.w / 2, Ab.y + 1, { size: L.ansSize || 15, color: s.done ? C.okT : C.ink, align: 'center' });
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


  // A · 一般情況([5,2,1,3] → 23) · B · Edge case(嚴格遞減 [4,3,2,1] → 20:for 迴圈 pop 0 次,成本全在最後的 while)
  init('vag', [5, 2, 1, 3]); init('vae', [4, 3, 2, 1]);
})();
