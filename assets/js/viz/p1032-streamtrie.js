/* ============================================================
   P1032 · Stream of Characters — 反轉 trie + deque · viz(方格筆記本主題)
   建 trie:每個 word 先 reverse 再插入,結尾標 isWord;maxL = 最長 word 長度。
   query(letter):① dq.push_back(letter) → ② size > maxL 就 dq.pop_front()
                 → ③ 從 dq 的 back 往 front 讀,沿著 trie 往下走:
                    沒有 child → false;碰到 isWord → true;讀完 → false。
   例 words = ["cd","f","kl"],stream a..l,maxL = 2
      → [F,F,F,T,F,T,F,F,F,F,F,T](與 fact sheet 的 Trace 一致,steps[] 由下面的模擬產生)

   響應式版面(不靠橫向捲動):
     寬版  上:stream 一排 12 格 / 下:deque | 反轉 trie | 目前狀態(三欄),最下 BAND 2 階段列
     窄版  階段列 + 答案 → stream(放不下就 2 排)→ deque、trie(並排或上下)→ 目前狀態 → 圖例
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

  // ── 資料 + 逐步模擬(照 code.html 的程式一行一行走) ──
  const WORDS = ['cd', 'f', 'kl'], STREAM = 'abcdefghijkl'.split('');
  const nodes = [{ id: 0, ch: '', par: -1, kids: {}, isWord: false, lvl: 0 }];   // 0 = root
  let maxL = 0;
  const dq = [], outs = [], steps = [];
  const cue = t => '<span class="gp-cue">' + t + '</span><br>';
  const nw = t => '<span class="gp-nw">' + t + '</span>';   // 算式不准從中間斷行
  const mk = t => '<mark>' + t + '</mark>';
  const nm = id => (id === 0 ? 'root' : nodes[id].ch);
  const wordOf = id => { let w = ''; for (let p = id; p > 0; p = nodes[p].par) w += nodes[p].ch; return w; };   // 反轉路徑 = 原本的 word
  const base = { built: [0], fresh: [], phase: 0, qi: -1, dq: [], ghost: null, readI: -1, reads: [], path: [], miss: null, ret: undefined, outs: [] };
  const snap = o => steps.push(JSON.parse(JSON.stringify(Object.assign({}, base, {   // 深拷貝:reads / path 之後還會變
    built: nodes.map(n => n.id), dq: dq.slice(), outs: outs.slice() }, o))));

  // 建 trie(insert:先 reverse,再從 root 往下建)
  WORDS.forEach(w => {
    const rev = w.split('').reverse().join(''), fresh = [];
    let cur = 0;
    for (const ch of rev) {
      if (nodes[cur].kids[ch] === undefined) {
        const id = nodes.length;
        nodes.push({ id, ch, par: cur, kids: {}, isWord: false, lvl: nodes[cur].lvl + 1 });
        nodes[cur].kids[ch] = id; fresh.push(id);
      }
      cur = nodes[cur].kids[ch];
    }
    nodes[cur].isWord = true;
    const before = maxL; maxL = Math.max(maxL, w.length);
    const chain = rev.split('').join(' → ');
    snap({ phase: 0, fresh, text: cue('建 trie · 插入 "' + w + '"') +
      (rev === w ? '反轉還是 ' + mk(rev) : '先反轉成 ' + mk(rev)) + ',從 root 建 ' + chain + ',' + rev[rev.length - 1] + ' 標 isWord(雙圈)。' +
      (maxL !== before ? nw('maxL = ' + mk(maxL)) + '。' : 'maxL 仍是 ' + maxL + '。') });
  });
  // 只有 trie 裡「某處有這個字元」時才補一句:它接在誰下面
  const whereIs = ch => nodes.filter(n => n.id && n.ch === ch).map(n => nm(n.par));

  // query
  STREAM.forEach((ch, qi) => {
    const Q = "query('" + ch + "')";
    dq.push(ch);
    const over = dq.length > maxL;
    snap({ phase: 1, qi, text: cue(Q + ' · ① push') + nw("push_back('" + ch + "')") + ' → ' + nw('size = ' + mk(dq.length)) +
      (over ? ' > maxL ' + maxL + ',要 pop。' : ' ≤ maxL ' + maxL + ',不用 pop。') });
    if (over) {
      const g = dq.shift();
      snap({ phase: 2, qi, ghost: g, text: cue(Q + ' · ② pop') + nw('pop_front()') + ' 丟掉最舊的 ' + mk(g) + '(虛線 ×)。deque 剩 ' + nw('[' + dq.join(', ') + ']') + '。' });
    }
    let cur = 0, ret; const path = [0], reads = [];
    for (let i = dq.length - 1; i >= 0; --i) {
      const c = dq[i], nxt = nodes[cur].kids[c], head = cue(Q + ' · ③ 往回走') + '讀 ' + nw('dq[' + i + '] = ' + mk(c)) + ':';
      if (nxt === undefined) {                       // if (!cur) return false;
        ret = false; reads.push({ ch: c, k: 'miss' }); outs.push(false);
        const at = whereIs(c);
        snap({ phase: 3, qi, readI: i, reads, path, miss: { par: cur, ch: c }, ret,
          text: head + nm(cur) + ' 沒有 child ' + c + '(紅虛線)→ 回傳 ' + mk('false') + '。' + (at.length ? 'trie 裡的 ' + c + ' 接在 ' + at.join('、') + ' 下面。' : '') });
        break;
      }
      const from = cur; cur = nxt; path.push(cur);
      if (nodes[cur].isWord) {                        // if (cur->isWord) return true;
        ret = true; reads.push({ ch: c, k: 'hit' }); outs.push(true);
        snap({ phase: 3, qi, readI: i, reads, path, ret,
          text: head + nm(from) + ' 有 child ' + c + ' → 到 ' + c + ',是 isWord → 回傳 ' + mk('true') + '。stream 結尾 = ' + nw('"' + wordOf(cur) + '"') + '。' });
        break;
      }
      reads.push({ ch: c, k: 'mv' });
      snap({ phase: 3, qi, readI: i, reads, path,
        text: head + nm(from) + ' 有 child ' + c + ' → cur 走到 ' + c + '(藍圈)。不是 isWord,繼續往前讀。' });
    }
    if (ret === undefined) {                          // 讀完 deque 都沒碰到 isWord
      outs.push(false);
      snap({ phase: 3, qi, readI: -1, reads, path, ret: false, text: cue(Q + ' · ③ 往回走') + 'deque 讀完都沒碰到 isWord → 回傳 ' + mk('false') + '。' });
    }
  });

  // ── trie 節點的欄 / 層(葉子依序排欄,父節點置中);沒有 child 的「探路」位置放在 root 右邊 ──
  const col = {};
  let leaf = 0;
  (function place(id) {
    const ks = Object.keys(nodes[id].kids).sort().map(k => nodes[id].kids[k]);
    if (!ks.length) { col[id] = leaf++; return; }
    ks.forEach(place); col[id] = (col[ks[0]] + col[ks[ks.length - 1]]) / 2;
  })(0);
  const NCOL = Math.max(...Object.values(col)) + 1;               // 3
  const DEPTH = Math.max(...nodes.map(n => n.lvl));                // 2
  const ghostPos = par => ({ c: NCOL, l: nodes[par].lvl + 1 });    // 紅虛線「探路」節點的位置
  const TCOLS = NCOL + 1;                                           // 多留一欄給探路節點

  // ── 版面 ──
  const PH = 34;
  const TAGS = ['deque', '讀到', '回傳'];
  const LEGEND = [['q', '藍框=這次 query', '藍框=query'], ['chg', '藍=這步 push/讀到/走到', '藍=這一步'],
                  ['seen', '黃=這次已讀/走過', '黃=走過'], ['edge', '藍線=往回走的路', '藍線=路'],
                  ['word', '雙圈=isWord', '雙圈=isWord'], ['hit', '綠=碰到 isWord → true', '綠=true'],
                  ['miss', '紅虛線=沒有 child → false', '紅虛線=沒路'], ['ghost', '虛線×=剛 pop 掉', '×=pop 掉'],
                  ['empty', '虛線膠囊=空 / 還沒', '虛線=空']];
  const PHASES = [['建反轉 trie', '① push_back', '② pop_front', '③ 往回走'],
                  ['建 trie', '① push', '② pop', '③ 往回走'],
                  ['建', '① 推', '② 丟', '③ 走']];
  const ANS = ['回傳 —', '回傳 ?', '回傳 true', '回傳 false'];
  const ansText = s => (s.qi < 0 ? ANS[0] : s.ret === undefined ? ANS[1] : s.ret ? ANS[2] : ANS[3]);
  const Q_SAMPLE = "query 12 / 12 · 'l'";
  const DASH = { dash: [3, 3], color: C.faint };
  const BLUE = { fill: C.blueBg, stroke: C.blue, color: C.blueT };
  // 膠囊:同 GP.pill,但單一字元(例如 l)至少畫成正圓,不會變成細長橢圓
  const pillH = size => (size < 14 ? 24 : 26);
  const pillW = (t, size) => Math.max(GP.pillW(ctx, t, size), pillH(size));
  function pill(x, cy, t, o) {
    const size = o.size || 14, w = pillW(t, size), h = pillH(size);
    GP.rr(ctx, x, cy - h / 2, w, h, h / 2, { fill: o.fill, stroke: o.stroke || C.line, lw: o.lw || 1, dash: o.dash });
    GP.text(ctx, t, x + w / 2, cy + 1, { size, color: o.color || C.ink, align: 'center' });
    return w;
  }

  // 每一步「目前狀態」三列要畫的膠囊(畫圖與排版量寬度共用同一份)
  function pillsFor(s) {
    const deq = s.dq.length ? s.dq.map((c, i) => {
      let o = {};
      if (s.phase === 1 && i === s.dq.length - 1) o = BLUE;
      if (s.phase === 3 && i === s.readI) o = s.ret === true ? { fill: C.okBg, stroke: C.ok, color: C.okT, lw: 1.5 } : BLUE;   // 碰到 isWord:和 deque 格、trie 同為綠色
      else if (s.phase === 3 && s.readI >= 0 && i > s.readI) o = { fill: C.marker, color: C.markerT };
      return { t: c, o };
    }) : [{ t: '空', o: DASH }];
    const rd = s.reads.length ? s.reads.map((r, i) => {
      if (i < s.reads.length - 1) return { t: r.ch, o: { fill: C.marker, color: C.markerT } };
      return { t: r.ch, o: r.k === 'hit' ? { fill: C.okBg, stroke: C.ok, color: C.okT, lw: 1.5 }
        : r.k === 'miss' ? { fill: C.noBg, stroke: C.no, color: C.noT, lw: 1.5, dash: [3, 3] } : BLUE };
    }) : [{ t: s.qi < 0 ? '—' : '還沒讀', o: DASH }];
    const rt = s.qi < 0 ? [{ t: '—', o: DASH }] : s.ret === undefined ? [{ t: '?', o: DASH }]
      : [{ t: String(s.ret), o: s.ret ? { fill: C.okBg, stroke: C.ok, color: C.okT, lw: 1.5 } : {} }];
    return [deq, rd, rt];
  }

  function layout(w) {
    const L = {};
    L.PAD = w < 420 ? 10 : (w < 760 ? 12 : 24);
    L.small = w < 420;
    L.pSize = L.small ? 13 : 14; L.pGap = L.small ? 7 : 9;
    const avail = w - 2 * L.PAD;
    // 量:所有步驟裡最長的一排膠囊、最寬的標籤
    let maxRow = 0;
    steps.forEach(s => pillsFor(s).forEach(row => {
      maxRow = Math.max(maxRow, row.reduce((a, p) => a + pillW(p.t, L.pSize), 0) + L.pGap * (row.length - 1));
    }));
    ctx.font = GP.font(L.pSize);
    const tagText = Math.max(...TAGS.map(t => ctx.measureText(t).width));
    L.tagW = Math.ceil(tagText) + 12;
    ctx.font = GP.font(15);
    const tW = t => ctx.measureText(t).width;
    L.dqTitle = 'deque · maxL = ' + maxL; L.trTitle = '反轉 trie'; L.pnTitle = '目前狀態'; L.stTitle = 'stream 與每次回傳';
    const dqTitleW = tW(L.dqTitle), pnTitleW = tW(L.pnTitle);
    ctx.font = GP.font(12); const capW = ctx.measureText('front → back').width;
    // 依格子大小算出 deque / trie 的尺寸
    const geo = cell => {
      const g = { cell, dgap: 12 };
      g.R = cell >= 32 ? 16 : 14; g.sx = 2 * (g.R + 4) + (cell >= 32 ? 14 : 10); g.vy = cell >= 32 ? 60 : 52;
      g.dqW = 3 * cell + 2 * g.dgap; g.dqBlock = Math.max(g.dqW, dqTitleW, capW);
      g.trW = (TCOLS - 1) * g.sx + 2 * (g.R + 4);
      return g;
    };
    const panelW = Math.max(L.tagW + maxRow, pnTitleW);
    const band1 = g => g.dqBlock + 36 + g.trW + 40 + panelW;
    const wideG = [36, 34, 32, 30].map(geo).find(g => avail >= band1(g));
    L.narrow = !wideG;
    let G;
    if (!L.narrow) {
      G = wideG; L.contentW = Math.min(avail, Math.max(band1(G), 520)); L.ox = (w - L.contentW) / 2;
    } else {
      L.contentW = avail; L.ox = L.PAD;
      G = geo(L.contentW >= 300 ? 34 : 30);
    }
    Object.assign(L, G);

    // ── BAND 2(階段 + 答案):寬版放最下面,窄版搬到最上面 ──
    ctx.font = GP.font(15); const headW = ctx.measureText('現在在哪一步').width;
    ctx.font = GP.font(14); const qW = ctx.measureText(Q_SAMPLE).width;
    const ansTW = Math.max(...ANS.map(t => ctx.measureText(t).width));
    const qSame = headW + 16 + qW <= L.contentW;
    const tier = bw => { ctx.font = GP.font(14); const k = PHASES.findIndex(ls => Math.max(...ls.map(t => ctx.measureText(t).width)) + 16 <= bw); return k < 0 ? 2 : k; };
    function band2(y0) {
      L.B2_Y = y0;
      if (!L.narrow) {
        L.qText = qSame ? { x: L.ox + L.contentW, y: y0, align: 'right' } : { x: L.ox, y: y0 + 30, align: 'left' };
        const top = qSame ? y0 + 42 : y0 + 72;
        const ansW = Math.max(L.contentW >= 520 ? 130 : 116, ansTW + 24), bw = (L.contentW - ansW - 14 - 3 * 8) / 4;
        L.tier = tier(bw);
        L.phase = [0, 1, 2, 3].map(i => ({ x: L.ox + i * (bw + 8), y: top, w: bw }));
        L.ans = { x: L.ox + L.contentW - ansW, y: top, w: ansW };
        return top + PH / 2;
      }
      // 精簡版(窄):答案框擠進標題列,四個階段排一列,query 文字放在階段下面
      const ansW = ansTW + 22, ansSame = headW + 12 + ansW <= L.contentW;
      L.noHead = !ansSame;
      L.ans = ansSame ? { x: L.ox + L.contentW - ansW, y: y0, w: ansW } : { x: L.ox, y: y0, w: L.contentW };
      const py = y0 + 44, bw = (L.contentW - 3 * 6) / 4;
      L.tier = Math.max(1, tier(bw));   // 窄版一律用短標籤
      L.phase = [0, 1, 2, 3].map(i => ({ x: L.ox + i * (bw + 6), y: py, w: bw }));
      L.qText = { x: L.ox, y: py + 36, align: 'left' };
      return py + 44;
    }

    let y = 20;
    if (L.narrow) y = band2(24) + 36;
    // ── stream:12 格一排,放不下(格子 < 26)就分成 2 排 ──
    L.stTitleY = y;
    const blockW = L.narrow ? L.contentW : band1(G);
    L.bx = L.ox + (L.contentW - blockW) / 2;
    let per = STREAM.length, sc = Math.floor((blockW + 4) / per) - 4;
    if (sc < 26) { per = Math.ceil(STREAM.length / 2); sc = Math.floor((blockW + 4) / per) - 4; }
    L.sc = Math.max(22, Math.min(40, sc));
    const sW = per * (L.sc + 4) - 4, sx0 = L.bx + (blockW - sW) / 2;
    L.stTitleX = sx0;
    L.scell = STREAM.map((_, k) => ({ x: sx0 + (k % per) * (L.sc + 4), y: y + 26 + Math.floor(k / per) * (L.sc + 38) }));
    const streamBottom = L.scell[STREAM.length - 1].y + L.sc + 26;
    // ── deque / trie / 目前狀態 ──
    const Y = streamBottom + 22;
    const dqAt = (x, ty) => { L.dqX = x + (L.dqBlock - L.dqW) / 2; L.dqTitleX = x; L.dqTitleY = ty; L.dqTop = ty + 50; return L.dqTop + L.cell + 27; };
    const trAt = (x, ty) => { L.trX = x; L.trTitleY = ty; L.rootY = ty + 40; return L.rootY + DEPTH * L.vy + L.R + 23; };
    let bottom;
    if (!L.narrow) {
      const b1 = dqAt(L.bx, Y), b2 = trAt(L.bx + L.dqBlock + 36, Y);
      L.RX = L.bx + L.dqBlock + 36 + L.trW + 40; L.pnTitleY = Y; L.inlineTags = true;
      L.rowY = TAGS.map((_, i) => ({ tag: L.dqTop + L.cell / 2 + i * 50, pill: L.dqTop + L.cell / 2 + i * 50 }));
      bottom = Math.max(b1, b2, L.rowY[2].pill + 14);
    } else {
      let b;
      if (L.dqBlock + 28 + L.trW <= L.contentW) {          // 並排
        const gx = L.ox + (L.contentW - (L.dqBlock + 28 + L.trW)) / 2;
        b = Math.max(dqAt(gx, Y), trAt(gx + L.dqBlock + 28, Y));
      } else {                                              // 上下
        const b1 = dqAt(L.ox + (L.contentW - L.dqBlock) / 2, Y);
        b = trAt(L.ox + (L.contentW - L.trW) / 2, b1 + 32);
      }
      L.inlineTags = L.tagW + maxRow <= L.contentW;
      const pw = L.inlineTags ? L.tagW + maxRow : Math.max(tagText, maxRow, pnTitleW);
      L.RX = L.ox + Math.max(0, (L.contentW - pw) / 2);
      L.pnTitleY = b + 32;
      let yy = L.pnTitleY + 34; const rowH = L.small ? 32 : 36;
      L.rowY = TAGS.map(() => { if (L.inlineTags) { const o = { tag: yy, pill: yy }; yy += rowH; return o; }
        const o = { tag: yy, pill: yy + 30 }; yy += 64; return o; });
      bottom = L.rowY[2].pill + 14;
    }
    L.tx = c => L.trX + L.R + 4 + c * L.sx;
    L.ty = l => L.rootY + l * L.vy;

    // 圖例:窄的時候用短標籤;先求最少行數,再把每行寬度收到最平均,每行置中
    L.legendIdx = L.contentW < 380 ? 2 : 1;
    ctx.font = GP.font(13);
    const iw = LEGEND.map(it => SW(it[0]) + 6 + ctx.measureText(it[L.legendIdx]).width);
    const wrap = lim => { const rows = []; let cur = [], cw = 0;
      iw.forEach((wd, i) => { const need = cur.length ? cw + 12 + wd : wd;
        if (cur.length && need > lim) { rows.push(cur); cur = [i]; cw = wd; } else { cur.push(i); cw = need; } });
      rows.push(cur); return rows; };
    const R = wrap(L.contentW).length, n = iw.length;
    const segW = (a, b) => iw.slice(a, b).reduce((x, q) => x + q, 0) + 12 * (b - a - 1);
    const best = Array.from({ length: R + 1 }, () => Array(n + 1).fill(Infinity)), cut = Array.from({ length: R + 1 }, () => Array(n + 1).fill(0));
    best[0][0] = 0;
    for (let r = 1; r <= R; r++) for (let b = 1; b <= n; b++) for (let a = r - 1; a < b; a++) {
      const sw = segW(a, b); if (sw > L.contentW) continue;
      const v = Math.max(best[r - 1][a], sw); if (v < best[r][b]) { best[r][b] = v; cut[r][b] = a; } }
    L.legendRows = []; for (let r = R, b = n; r > 0; r--) { const a = cut[r][b]; L.legendRows.unshift({ items: [...Array(b - a).keys()].map(k => a + k), w: segW(a, b) }); b = a; }
    L.legendW = iw;
    L.LEGEND_Y = bottom + 26;
    const legendBottom = L.LEGEND_Y + (L.legendRows.length - 1) * 26 + 8;
    L.H = L.narrow ? legendBottom + 18 : band2(legendBottom + 30) + 18;
    return L;
  }
  function SW(k) { return ['edge', 'miss', 'empty'].includes(k) ? 24 : 18; }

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

  function circle(cx, cy, r, o) {
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    if (o.fill) { ctx.fillStyle = o.fill; ctx.fill(); }
    if (o.stroke) { ctx.setLineDash(o.dash || []); ctx.lineWidth = o.lw || 1; ctx.strokeStyle = o.stroke; ctx.stroke(); ctx.setLineDash([]); }
  }
  function seg(x1, y1, x2, y2, color, lw, dash) {
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.setLineDash(dash || []); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore();
  }

  function drawLegend() {
    L.legendRows.forEach((row, ri) => {
      let x = L.ox + (L.contentW - row.w) / 2; const y = L.LEGEND_Y + ri * 26;
      row.items.forEach(i => {
        const k = LEGEND[i][0], t = LEGEND[i][L.legendIdx];
        if (k === 'q') GP.rr(ctx, x + 1, y - 8, 16, 16, 3, { stroke: C.blue, lw: 2.4 });
        if (k === 'chg') GP.rr(ctx, x, y - 8, 18, 16, 8, { fill: C.blueBg, stroke: C.blue });
        if (k === 'seen') GP.rr(ctx, x + 1, y - 8, 16, 16, 3, { fill: C.marker, stroke: C.line });
        if (k === 'edge') seg(x + 1, y, x + 23, y, C.blue, 2.5);
        if (k === 'word') { circle(x + 9, y, 5, { stroke: C.line2, lw: 1.2 }); circle(x + 9, y, 8.5, { stroke: C.line2, lw: 1.2 }); }
        if (k === 'hit') GP.rr(ctx, x, y - 8, 18, 16, 8, { fill: C.okBg, stroke: C.ok });
        if (k === 'miss') GP.rr(ctx, x, y - 8, 24, 16, 8, { fill: C.noBg, stroke: C.no, dash: [3, 2] });
        if (k === 'ghost') { GP.rr(ctx, x + 1, y - 8, 16, 16, 3, { stroke: C.line, dash: [3, 2] }); GP.cross(ctx, x + 9, y, 4.5); }
        if (k === 'empty') GP.rr(ctx, x, y - 8, 24, 16, 8, { stroke: C.line, dash: [3, 2] });
        GP.text(ctx, t, x + SW(k) + 6, y + 1, { size: 13, color: C.dim });
        x += L.legendW[i] + 12;
      });
    });
  }

  function draw() {
    const w = fit(), s = steps[step];
    GP.clear(ctx, w, L.H);

    // ── stream ──
    GP.title(ctx, L.stTitle, L.stTitleX, L.stTitleY);
    const sc = L.sc;
    STREAM.forEach((ch, k) => {
      const { x, y } = L.scell[k], done = k <= s.qi;
      GP.rr(ctx, x, y, sc, sc, 5, { fill: C.cell, stroke: C.line });
      if (k === s.qi) GP.rr(ctx, x + 1.5, y + 1.5, sc - 3, sc - 3, 5, { stroke: C.blue, lw: 3 });
      GP.text(ctx, ch, x + sc / 2, y + sc / 2 + 1, { size: sc >= 30 ? 16 : 15, color: done ? C.ink : C.faint, align: 'center' });
      if (k < s.outs.length) {
        const cx = x + sc / 2, cy = y + sc + 15;
        if (s.outs[k]) { GP.rr(ctx, cx - 10, cy - 10, 20, 20, 10, { fill: C.okBg, stroke: C.ok, lw: 1.5 }); GP.text(ctx, 'T', cx, cy + 1, { size: 13, color: C.okT, align: 'center' }); }
        else GP.text(ctx, 'F', cx, cy + 1, { size: 13, color: C.faint, align: 'center' });
      }
    });

    // ── deque:3 個位置,右邊 2 格是 maxL 的框;最左格放 push 後暫時多出來 / 剛 pop 掉的 ──
    GP.title(ctx, L.dqTitle, L.dqTitleX, L.dqTitleY);
    const cell = L.cell, dp = cell + L.dgap, top = L.dqTop, n = s.dq.length;
    const slotX = j => L.dqX + j * dp;
    GP.rr(ctx, slotX(1) - 5, top - 5, 2 * cell + L.dgap + 10, cell + 10, 9, { stroke: C.line2, lw: 1 });
    for (let j = 1; j <= 2; j++) if (j < 3 - n) GP.rr(ctx, slotX(j), top, cell, cell, 5, { stroke: C.line, dash: [3, 3] });   // 空位
    if (s.ghost) {
      GP.rr(ctx, slotX(0), top, cell, cell, 5, { stroke: C.line, dash: [3, 3] });
      GP.cross(ctx, slotX(0) + cell / 2, top + cell / 2, cell * 0.34);
      circle(slotX(0) + cell / 2, top + cell / 2, 8, { fill: '#fffdf6' });   // 紙色小圓:✕ 的四隻腳留著,字母看得到
      GP.text(ctx, s.ghost, slotX(0) + cell / 2, top + cell / 2 + 1, { size: 16, color: C.dim, align: 'center' });
    }
    s.dq.forEach((c, i) => {
      const x = slotX(3 - n + i);
      let o = { fill: C.cell, stroke: C.line }, tc = C.ink;
      if (s.phase === 3 && i === s.readI && s.ret === true) { o = { fill: C.okBg, stroke: C.ok, lw: 2.5 }; tc = C.okT; }   // 碰到 isWord:和 trie、讀到 panel 同為綠色
      else if ((s.phase === 1 && i === n - 1) || (s.phase === 3 && i === s.readI)) { o = { fill: C.blueBg, stroke: C.blue, lw: 2.5 }; tc = C.blueT; }
      else if (s.phase === 3 && s.readI >= 0 && i > s.readI) { o = { fill: C.marker, stroke: C.line }; tc = C.markerT; }
      GP.rr(ctx, x, top, cell, cell, 5, o);
      GP.text(ctx, c, x + cell / 2, top + cell / 2 + 1, { size: 16, color: tc, align: 'center' });
      GP.text(ctx, String(i), x + cell / 2, top - 20, { size: 12, color: C.faint, align: 'center' });
    });
    GP.text(ctx, 'front → back', slotX(1) + cell + L.dgap / 2, top + cell + 21, { size: 12, color: C.faint, align: 'center' });

    // ── 反轉 trie ──
    GP.title(ctx, L.trTitle, L.trX, L.trTitleY);
    const R = L.R, RW = 44, RH = 28, on = id => s.phase === 3 && s.path.includes(id);
    const built = new Set(s.built), fresh = new Set(s.fresh);
    const last = s.path.length ? s.path[s.path.length - 1] : -1;
    const topOf = id => L.ty(nodes[id].lvl) - R - (nodes[id].isWord ? 4 : 0);
    const botOf = id => (id === 0 ? L.rootY + RH / 2 : L.ty(nodes[id].lvl) + R + (nodes[id].isWord ? 4 : 0));
    nodes.forEach(nd => {
      if (!nd.id || !built.has(nd.id)) return;
      const p = nd.par, blue = fresh.has(nd.id) || (on(p) && on(nd.id));
      seg(L.tx(col[p]), botOf(p), L.tx(col[nd.id]), topOf(nd.id), blue ? C.blue : C.line, blue ? 2.5 : 1.4);
    });
    if (s.miss) {
      const g = ghostPos(s.miss.par), gx = L.tx(g.c), gy = L.ty(g.l);
      seg(L.tx(col[s.miss.par]), botOf(s.miss.par), gx, gy - R, C.no, 2, [4, 3]);
      circle(gx, gy, R, { fill: C.noBg, stroke: C.no, lw: 2, dash: [4, 3] });
      GP.text(ctx, s.miss.ch, gx, gy + 1, { size: 16, color: C.noT, align: 'center' });
    }
    GP.rr(ctx, L.tx(col[0]) - RW / 2, L.rootY - RH / 2, RW, RH, RH / 2, { fill: C.cell, stroke: C.line2, lw: 1.2 });
    GP.text(ctx, 'root', L.tx(col[0]), L.rootY + 1, { size: 13, color: C.ink, align: 'center' });
    nodes.forEach(nd => {
      if (!nd.id || !built.has(nd.id)) return;
      const cx = L.tx(col[nd.id]), cy = L.ty(nd.lvl);
      let o = { fill: C.cell, stroke: C.line2, lw: 1.2 }, tc = C.ink;
      if (fresh.has(nd.id) || (s.phase === 3 && nd.id === last && s.ret === undefined)) { o = { fill: C.blueBg, stroke: C.blue, lw: 2.5 }; tc = C.blueT; }
      else if (s.phase === 3 && nd.id === last && s.ret === true) { o = { fill: C.okBg, stroke: C.ok, lw: 2.5 }; tc = C.okT; }
      else if (on(nd.id)) { o = { fill: C.marker, stroke: C.line2, lw: 1.2 }; tc = C.markerT; }
      circle(cx, cy, R, o);
      if (nd.isWord) circle(cx, cy, R + 4, { stroke: o.stroke, lw: 1.2 });
      GP.text(ctx, nd.ch, cx, cy + 1, { size: 16, color: tc, align: 'center' });
      if (nd.isWord) GP.text(ctx, '"' + wordOf(nd.id) + '"', cx, cy + R + 4 + 14, { size: 12, color: C.dim, align: 'center' });
    });

    // ── 目前狀態 ──
    GP.title(ctx, L.pnTitle, L.RX, L.pnTitleY);
    const rows = pillsFor(s);
    TAGS.forEach((tag, i) => {
      const yy = L.rowY[i];
      GP.text(ctx, tag, L.RX, yy.tag, { size: L.small ? 13 : 14, color: C.dim });
      let x = L.RX + (L.inlineTags ? L.tagW : 0);
      rows[i].forEach(p => { x += pill(x, yy.pill, p.t, Object.assign({ size: L.pSize }, p.o)) + L.pGap; });
    });

    drawLegend();

    // ── BAND 2 · 階段 + 答案 ──
    if (!L.noHead) GP.title(ctx, '現在在哪一步', L.ox, L.B2_Y);
    const qs = s.qi >= 0 ? 'query ' + (s.qi + 1) + ' / ' + STREAM.length + " · '" + STREAM[s.qi] + "'" : '還沒開始 query';
    GP.text(ctx, qs, L.qText.x, L.qText.y, { size: 14, color: s.qi >= 0 ? C.blue : C.faint, align: L.qText.align });
    PHASES[L.tier].forEach((lab, i) => {
      const p = L.phase[i], act = s.phase === i;
      GP.rr(ctx, p.x, p.y - PH / 2, p.w, PH, PH / 2, act ? { fill: C.redBg, stroke: C.red, lw: 2 } : { fill: C.cell, stroke: C.line });
      GP.text(ctx, lab, p.x + p.w / 2, p.y + 1, { size: 14, color: act ? C.redDark : C.faint, align: 'center' });
    });
    const A = L.ans, yes = s.ret === true;
    GP.rr(ctx, A.x, A.y - PH / 2, A.w, PH, 8, yes ? { fill: C.okBg, stroke: C.ok, lw: 2 } : { fill: C.cell, stroke: C.ink, lw: 1.2 });
    GP.text(ctx, ansText(s), A.x + A.w / 2, A.y + 1, { size: 15, color: yes ? C.okT : (s.ret === undefined ? C.faint : C.ink), align: 'center' });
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
    timer = setInterval(() => { if (step >= steps.length - 1) { stop(); return; } next(); }, 2000); }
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
