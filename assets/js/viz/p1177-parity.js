/* ============================================================
   P1177 · Can Make Palindrome from Substring — prefix XOR bitmask · viz(方格筆記本主題)
   表格：一欄 = 一個 prefix 值，一列 = 一個字母的位元(1 = 出現奇數次),最下面一列是 int 值。
   steps[] 照使用者的程式模擬：先建 prefix(每個字一步),每個查詢兩步(XOR 取 mask → 數 odd 判斷)。
   兩個實例(同一支 JS):
     init('vag', 官方範例 1 abcda)
     init('vae', edge case aba:碰到頭尾兩端、l = r、odd = 1)
   寬版  左表格 / 右「這一步怎麼算」→ 圖例 → 階段列 + 進度
   窄版  階段列 + 進度 → 表格 → 這一步怎麼算 → 圖例
   canvas 高度由 layout(w) 算出(只看寬度);說明區高度用 GP.lockLabel 鎖住。
   依賴：_gridpaper.js(window.GP)
   ============================================================ */
function init(prefix, input) {
  const canvas = document.getElementById(prefix + '-canvas');
  if (!canvas || !window.GP) return;
  const GP = window.GP, C = GP.C, ctx = canvas.getContext('2d');
  const $ = id => document.getElementById(prefix + '-' + id);
  const stepEl = $('step'), labelEl = $('label');
  const bPrev = $('prev'), bNext = $('next'), bPlay = $('play'), bReset = $('reset');

  // ── 模擬(和 code 同一套邏輯)──
  const S = input.s, Q = input.queries, n = S.length, notes = input.notes || {};
  const R = input.letters.length, LET = input.letters;
  const pre = [0];
  for (let i = 1; i <= n; i++) pre[i] = pre[i - 1] ^ (1 << (S.charCodeAt(i - 1) - 97));
  const bit = (v, r) => (v >> (LET.charCodeAt(r) - 97)) & 1;
  const popcount = v => { let c = 0; while (v) { v &= v - 1; c++; } return c; };
  const cue = t => '<span class="gp-cue">' + t + '</span><br>';
  const nw = t => '<span class="gp-nw">' + t + '</span>';
  const steps = [], ans = [];
  const snap = o => steps.push(Object.assign({ ans: ans.slice() }, o));
  const rows = [...LET].map((_, r) => r);

  snap({ phase: 0, filled: 0, now: '還沒讀字', calc: 'prefix[0] = 0',
    text: cue('初始化 · ' + nw('prefix[0] = 0')) + '一欄是一個 prefix 值，一列是一個字母的位元：<mark>1 = 出現奇數次</mark>。還沒讀任何字，全部是 0。' });
  for (let i = 1; i <= n; i++) {
    const ch = S[i - 1], r = LET.indexOf(ch), was = bit(pre[i - 1], r);
    snap({ phase: 0, filled: i, write: i, flip: r, read: [i - 1], now: '讀 s[' + (i - 1) + '] = ' + ch,
      calc: 'prefix[' + i + '] = ' + pre[i - 1] + ' ^ ' + (1 << (ch.charCodeAt(0) - 97)) + ' = ' + pre[i],
      text: cue('i = ' + i + ' · ' + nw('讀到 ' + ch)) + '複製第 ' + (i - 1) + ' 欄，只翻 ' + ch + ' 的位元：<mark>' + was + ' → ' + (1 - was) + '</mark>。' +
        (was ? ch + ' 出現第 2 次，變回偶數次。' : '') });
  }
  Q.forEach((q, qi) => {
    const [l, r, k] = q, mask = pre[r + 1] ^ pre[l], odd = popcount(mask), ok = Math.floor(odd / 2) <= k;
    const sub = S.slice(l, r + 1), name = '查詢 ' + (qi + 1), on = rows.filter(x => bit(mask, x)).map(x => LET[x]);
    const base = { filled: n, q: qi, range: [l, r], read: [l, r + 1], mask, now: 's[' + l + '..' + r + '] = ' + sub + ', k = ' + k,
      calc: pre[r + 1] + ' ^ ' + pre[l] + ' = ' + mask };
    snap(Object.assign({}, base, { phase: 1,
      text: cue(name + ' · ' + nw('s[' + l + '..' + r + '] = ' + sub)) + '讀第 r+1 = ' + (r + 1) + ' 欄和第 l = ' + l + ' 欄：' +
        nw('mask = ' + pre[r + 1] + ' ^ ' + pre[l] + ' = <mark>' + mask + '</mark>') + '。奇數次的字母：' + nw(on.join('、') || '沒有') + '。' + ((notes[qi] || [])[0] || '') }));
    ans.push(ok);
    const need = Math.floor(odd / 2);
    snap(Object.assign({}, base, { phase: 2, odd, need, k, ok,
      text: cue(name + ' · ' + nw('odd = ' + odd)) + '要換 ' + nw(odd + ' / 2 = ' + need) + ' 個字，' + nw('k = ' + k) + '，所以 ' +
        nw(need + (ok ? ' ≤ ' : ' > ') + k + ' → <mark>' + ok + '</mark>') + '。' + ((notes[qi] || [])[1] || '') }));
  });
  snap({ phase: 3, filled: n, done: true, now: Q.length + ' 個查詢都答完', calc: '每個查詢只讀 2 欄',
    text: cue('完成') + 'prefix 只建一次，每個查詢只讀 <mark>2 欄</mark>，和 substring 多長無關。答案依序是 ' + ans.map(a => nw(String(a))).join('、') + '。' });

  // ── 右邊面板的膠囊(畫圖和量寬共用)──
  const TAGS = ['現在', '算式', 'mask', '判斷', 'ans'];
  const OKP = { fill: C.okBg, stroke: C.ok, color: C.okT }, NOP = { fill: C.noBg, stroke: C.no, color: C.noT };
  const BLUE = { fill: C.blueBg, stroke: C.blue, color: C.blueT }, TODO = { dash: [3, 3], color: C.faint };
  function pillsFor(s) {
    const maskRow = s.done ? [{ t: '全部算完', o: OKP }] : s.mask === undefined ? [{ t: '還沒有 mask', o: TODO }]
      : rows.map(r => bit(s.mask, r) ? { t: LET[r] + ':1', o: BLUE } : { t: LET[r] + ':0', o: { color: C.faint } });
    const judge = s.done ? [{ t: '全部判斷完', o: OKP }] : s.odd === undefined ? [{ t: '還沒判斷', o: TODO }]
      : [{ t: s.odd + '/2 = ' + s.need + (s.ok ? ' ≤ ' : ' > ') + s.k, o: s.ok ? OKP : NOP }];
    const ansRow = Q.map((_, i) => s.ans[i] === undefined ? { t: '·', o: TODO } : { t: s.ans[i] ? 'T' : 'F', o: s.ans[i] ? OKP : NOP });
    return [[{ t: s.now, o: {} }], [{ t: s.calc, o: BLUE }], maskRow, judge, ansRow];
  }
  const LEGEND = [['flip', '藍框=這一步翻的位元', '藍框=翻這格'], ['read', '黃底=讀到的欄', '黃=讀到'], ['diff', '深框=兩欄不同，mask 是 1', '深框=兩欄不同'],
                  ['range', '藍底字=查詢範圍', '藍底字=範圍'], ['odd', '藍膠囊=奇數次', '藍膠囊=奇數次'], ['tf', 'T/F=true/false', 'T/F=真/假'], ['todo', '虛線=還沒算', '虛線=未算']];
  const legendSW = k => (k === 'tf' ? 30 : 18);
  const PH_LONG = ['建 prefix', 'XOR 取 mask', '比 odd/2 和 k', '完成'], PH_SHORT = ['建表', 'XOR', '判斷', '完成'];
  const PH = 34, GAP = 4;
  const doneText = s => '已答 ' + s.ans.length + ' / ' + Q.length;

  function layout(w) {
    const L = {};
    L.PAD = w < 420 ? 10 : (w < 760 ? 12 : 24);
    L.small = w < 420;
    L.pSize = L.small ? 13 : 14; L.pGap = L.small ? 6 : 8;
    const widest = () => { let mx = 0; steps.forEach(s => pillsFor(s).forEach(row => {
      mx = Math.max(mx, row.reduce((sum, p) => sum + GP.pillW(ctx, p.t, L.pSize), 0) + L.pGap * (row.length - 1)); })); return mx; };
    ctx.font = GP.font(L.small ? 13 : 14);
    L.tagW = Math.ceil(Math.max(...TAGS.map(t => ctx.measureText(t).width))) + 12;
    L.LH = 34;
    const TW = c => (n + 1) * (c + GAP) - GAP, GX = 32, avail = w - 2 * L.PAD;
    let maxRow = widest();
    const band1 = c => L.LH + TW(c) + GX + L.tagW + maxRow;
    const wideCell = [42, 40, 38, 36].find(c => avail >= band1(c));
    L.narrow = !wideCell;
    while (L.narrow && maxRow + L.tagW > avail && L.pSize > 11) { L.pSize--; maxRow = widest(); }
    if (!L.narrow) {
      L.cell = wideCell; L.contentW = Math.min(avail, Math.max(band1(L.cell), 520)); L.ox = (w - L.contentW) / 2;
      const bx = L.ox + (L.contentW - band1(L.cell)) / 2;
      L.titleX = bx; L.gx = bx + L.LH; L.RX = L.gx + TW(L.cell) + GX;
    } else {
      L.contentW = avail; L.ox = L.PAD;
      L.cell = Math.max(28, Math.min(40, Math.floor((avail - L.LH + GAP) / (n + 1)) - GAP));
      L.titleX = L.ox + (avail - L.LH - TW(L.cell)) / 2; L.gx = L.titleX + L.LH;
      L.RX = L.ox + Math.max(0, (avail - L.tagW - maxRow) / 2);
    }
    L.pitch = L.cell + GAP;
    ctx.font = GP.font(15); const headW = ctx.measureText('現在在哪一步').width;
    ctx.font = GP.font(14); const ansW = ctx.measureText('已答 ' + Q.length + ' / ' + Q.length).width + 24;
    function band2(y0) {          // 標題 + 進度框一行，階段列一行
      L.B2_Y = y0;
      L.ans = { x: L.ox + L.contentW - ansW, y: y0, w: ansW };
      const g = L.narrow ? 6 : 8, bw = (L.contentW - 3 * g) / 4;
      ctx.font = GP.font(14); L.phaseShort = Math.max(...PH_LONG.map(t => ctx.measureText(t).width)) + 16 > bw;
      L.phase = [0, 1, 2, 3].map(i => ({ x: L.ox + i * (bw + g), y: y0 + 44, w: bw }));
      L.noHead = headW + 12 + ansW > L.contentW;
      return y0 + 44 + PH / 2;
    }
    let y0 = 22;
    if (L.narrow) y0 = band2(24) + 30;
    L.HEAD_Y = y0; L.IDX_Y = y0 + 32; L.VAL_Y = L.IDX_Y + 24; L.GY = L.VAL_Y + 26;
    L.INT_Y = L.GY + R * L.pitch + 12;
    let bottom;
    if (!L.narrow) {
      L.panelTitleY = L.HEAD_Y;
      const first = L.IDX_Y + 10, last = Math.max(L.INT_Y - 8, first + 4 * 38);
      L.rowY = [0, 1, 2, 3, 4].map(i => first + i * (last - first) / 4);
      bottom = Math.max(L.INT_Y + 8, last + 13);
    } else {
      L.panelTitleY = L.INT_Y + 36;
      L.rowY = [0, 1, 2, 3, 4].map(i => L.panelTitleY + 36 + i * 36);
      bottom = L.rowY[4] + 13;
    }
    // 圖例：最少行數 → DP 讓最寬那行最窄，每行置中
    L.legendIdx = L.contentW < 380 ? 2 : 1;
    ctx.font = GP.font(13);
    const iw = LEGEND.map(it => legendSW(it[0]) + 6 + ctx.measureText(it[L.legendIdx]).width), N = iw.length;
    const segW = (a, b) => iw.slice(a, b).reduce((x, y) => x + y, 0) + 14 * (b - a - 1);
    let RN = 1, lim = 0; iw.forEach(x => { if (lim && lim + 14 + x > L.contentW) { RN++; lim = x; } else lim += (lim ? 14 : 0) + x; });
    const best = Array.from({ length: RN + 1 }, () => Array(N + 1).fill(Infinity)), cut = Array.from({ length: RN + 1 }, () => Array(N + 1).fill(0));
    best[0][0] = 0;
    for (let r = 1; r <= RN; r++) for (let b = 1; b <= N; b++) for (let a = r - 1; a < b; a++) {
      const sw = segW(a, b); if (sw > L.contentW) continue;
      const v = Math.max(best[r - 1][a], sw); if (v < best[r][b]) { best[r][b] = v; cut[r][b] = a; } }
    L.legendRows = [];
    for (let r = RN, b = N; r > 0; r--) { const a = cut[r][b]; L.legendRows.unshift({ items: [...Array(b - a).keys()].map(q => a + q), w: segW(a, b) }); b = a; }
    L.legendW = iw; L.LEGEND_Y = bottom + 30;
    const lb = L.LEGEND_Y + (L.legendRows.length - 1) * 26 + 8;
    L.H = L.narrow ? lb + 16 : band2(lb + 34) + 18;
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
        const key = LEGEND[i][0];
        if (key === 'flip') GP.rr(ctx, x + 1, y - 7, 16, 14, 3, { fill: C.blueBg, stroke: C.blue, lw: 2.4 });
        if (key === 'read') GP.rr(ctx, x, y - 8, 18, 16, 3, { fill: C.marker, stroke: C.line });
        if (key === 'diff') GP.rr(ctx, x + 1, y - 7, 16, 14, 3, { fill: C.marker, stroke: C.line2, lw: 2 });
        if (key === 'range') { GP.rr(ctx, x, y - 8, 18, 16, 3, { fill: C.blueBg }); GP.text(ctx, 'a', x + 9, y + 1, { size: 12, color: C.blueT, align: 'center' }); }
        if (key === 'odd') GP.rr(ctx, x, y - 6, 18, 12, 3, { fill: C.blueBg, stroke: C.blue });
        if (key === 'tf') { GP.rr(ctx, x, y - 8, 14, 16, 3, { fill: C.okBg, stroke: C.ok }); GP.rr(ctx, x + 16, y - 8, 14, 16, 3, { fill: C.noBg, stroke: C.no }); }
        if (key === 'todo') GP.rr(ctx, x, y - 8, 18, 16, 3, { stroke: C.line, dash: [3, 2] });
        GP.text(ctx, LEGEND[i][L.legendIdx], x + legendSW(key) + 6, y + 1, { size: 13, color: C.dim });
        x += L.legendW[i] + 14;
      });
    });
  }

  function draw() {
    const w = fit(), s = steps[step];
    GP.clear(ctx, w, L.H);
    const { gx, GY, cell, pitch } = L, cx = c => gx + c * pitch + cell / 2, cy = r => GY + r * pitch + cell / 2;

    GP.title(ctx, 'prefix · 每個字母的奇偶', L.titleX, L.HEAD_Y);
    GP.text(ctx, 'i', gx - 20, L.IDX_Y, { size: 12, color: C.faint, align: 'center' });
    GP.text(ctx, 's', gx - 20, L.VAL_Y, { size: 12, color: C.faint, align: 'center' });
    for (let c = 0; c <= n; c++) {
      const read = s.read && s.read.includes(c);
      GP.text(ctx, String(c), cx(c), L.IDX_Y, { size: 12, color: read ? C.ink : C.faint, align: 'center' });
      const inR = c > 0 && ((s.range && c - 1 >= s.range[0] && c - 1 <= s.range[1]) || s.write === c);
      if (inR) GP.rr(ctx, cx(c) - 13, L.VAL_Y - 12, 26, 24, 2, { fill: C.blueBg });
      GP.text(ctx, c ? S[c - 1] : '–', cx(c), L.VAL_Y + 1, { size: 15, color: inR ? C.blueT : c ? C.ink : C.faint, align: 'center' });
      const has = c <= s.filled;
      rows.forEach(r => {
        const x = gx + c * pitch, y = GY + r * pitch;
        if (!has) { GP.rr(ctx, x, y, cell, cell, 2, { stroke: C.line, dash: [4, 3] }); return; }
        const v = bit(pre[c], r), flipped = s.write === c && s.flip === r;
        const diff = s.mask !== undefined && read && bit(s.mask, r);
        GP.rr(ctx, x, y, cell, cell, 2, { fill: flipped ? C.blueBg : read ? C.marker : C.cell, stroke: C.line });
        if (diff) GP.rr(ctx, x + 2, y + 2, cell - 4, cell - 4, 2, { stroke: C.line2, lw: 2 });
        if (flipped) GP.rr(ctx, x + 1.5, y + 1.5, cell - 3, cell - 3, 2, { stroke: C.blue, lw: 3 });
        GP.text(ctx, String(v), x + cell / 2, y + cell / 2 + 1, { size: 16, color: flipped ? C.blueT : read ? C.markerT : v ? C.ink : C.faint, align: 'center' });
      });
      GP.text(ctx, has ? String(pre[c]) : '·', cx(c), L.INT_Y, { size: 13, color: has ? C.ink : C.faint, align: 'center' });
    }
    rows.forEach(r => GP.text(ctx, LET[r], gx - 20, cy(r) + 1, { size: 15, color: C.dim, align: 'center' }));
    GP.text(ctx, 'int', gx - 20, L.INT_Y, { size: 12, color: C.faint, align: 'center' });

    GP.title(ctx, '這一步怎麼算', L.RX, L.panelTitleY);
    pillsFor(s).forEach((row, i) => {
      GP.text(ctx, TAGS[i], L.RX, L.rowY[i], { size: L.small ? 13 : 14, color: C.dim });
      let x = L.RX + L.tagW;
      row.forEach(p => { x += GP.pill(ctx, x, L.rowY[i], p.t, Object.assign({ size: L.pSize }, p.o)) + L.pGap; });
    });
    drawLegend();

    if (!L.noHead) GP.title(ctx, '現在在哪一步', L.ox, L.B2_Y);
    (L.phaseShort ? PH_SHORT : PH_LONG).forEach((t, i) => {
      const p = L.phase[i], act = s.phase === i;
      GP.rr(ctx, p.x, p.y - PH / 2, p.w, PH, 2, act ? { fill: C.redBg, stroke: C.red, lw: 2 } : { fill: C.cell, stroke: C.line });
      GP.text(ctx, t, p.x + p.w / 2, p.y + 1, { size: 14, color: act ? C.redDark : C.faint, align: 'center' });
    });
    const A = L.ans;
    GP.rr(ctx, A.x, A.y - 15, A.w, 30, 2, s.done ? { fill: C.okBg, stroke: C.ok, lw: 2 } : { fill: C.cell, stroke: C.ink, lw: 1.2 });
    GP.text(ctx, doneText(s), A.x + A.w / 2, A.y + 1, { size: 14, color: s.done ? C.okT : C.ink, align: 'center' });
  }

  function update() {
    if (stepEl) stepEl.textContent = String(step).padStart(2, '0') + ' / ' + String(steps.length - 1).padStart(2, '0');
    if (labelEl) labelEl.innerHTML = steps[step].text;
    draw();
  }
  function next() { if (step < steps.length - 1) { step++; update(); } else stop(); }
  function prev() { stop(); if (step > 0) { step--; update(); } }
  function reset() { stop(); step = 0; update(); }
  function play() { if (timer) { stop(); return; } if (step >= steps.length - 1) step = 0; bPlay.textContent = 'Pause';
    timer = setInterval(() => { if (step >= steps.length - 1) { stop(); return; } next(); }, 2200); }
  function stop() { if (timer) { clearInterval(timer); timer = null; } if (bPlay) bPlay.textContent = 'Play'; }
  bPrev && bPrev.addEventListener('click', prev); bNext && bNext.addEventListener('click', () => { stop(); next(); });
  bPlay && bPlay.addEventListener('click', play); bReset && bReset.addEventListener('click', reset);
  let lastW = 0;
  const onResize = () => { const w = canvas.getBoundingClientRect().width; if (Math.abs(w - lastW) < 0.5) return; lastW = w; draw(); };
  const relock = () => { labelW = -1; draw(); };
  window.addEventListener('resize', onResize);
  if (window.ResizeObserver) new ResizeObserver(onResize).observe(canvas);
  update();
  GP.ready(relock);
}

// A · 一般情況(官方範例 1) · B · Edge case(頭尾兩端、l = r、odd = 1)
init('vag', { s: 'abcda', letters: 'abcd', queries: [[3, 3, 0], [1, 2, 0], [0, 3, 1], [0, 3, 2], [0, 4, 1]] });
init('vae', { s: 'aba', letters: 'abc', queries: [[0, 2, 0], [1, 1, 0], [0, 1, 0]], notes: {
  0: ['整個字串都查，r+1 剛好是最後一欄，所以 prefix 要開 n+1 格。', '奇數次的 b 放正中間。如果寫成 odd ≤ k，會得到 false。'],
  1: ['l = r，範圍只有 1 個字。', '1 個字本來就是回文。'],
  2: ['', '如果 r 忘了加 1，會讀成第 1 欄，只看到 a，誤判成 true。'] } });
