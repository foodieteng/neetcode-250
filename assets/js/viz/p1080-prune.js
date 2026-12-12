/* ============================================================
   P1080 · Insufficient Nodes in Root to Leaf Paths — DFS 剪枝 · viz(方格筆記本主題)
   dfs(node, sum):sum = root 到 parent 的總和
     ① sum += node->val
     ② 原本就是 leaf → sum < limit ? null : node
     ③ node->left = dfs(left, sum);node->right = dfs(right, sum)(接回結果)
     ④ 兩邊都被刪(都是 null)→ 回傳 null(刪自己);否則回傳 node
   steps[] 照這段程式遞迴模擬產生(dfs(null) 也是一步),畫面和說明都從同一份 steps[] 來。
   錯誤寫法(先遞迴、再判斷 leaf)也在 JS 裡跑一次,只用在說明裡。

   兩個實例(同一支 JS):
     init('vag', 一般情況 [1,2,−3,−5,null,4],limit = −1 → [1,null,−3,4])
     init('vae', edge case [10,−100],limit = 5 → [](根不是 leaf,靠 ④ 刪掉))

   響應式版面(不靠橫向捲動):
     寬版  BAND 1 左邊是樹 / 右邊「這一步」(sum、limit、leaf?、決定)→ 圖例 → BAND 2 階段列 + 答案
     窄版  階段列 + 答案 → 樹 → 這一步 → 圖例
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

  const f = v => (v < 0 ? '−' + (-v) : String(v));            // U+2212
  const fp = v => (v < 0 ? '(' + f(v) + ')' : f(v));           // 加法裡的負數加括號
  const cue = t => '<span class="gp-cue">' + t + '</span><br>';
  const nw = t => '<span class="gp-nw">' + t + '</span>';
  const mk = t => '<mark>' + t + '</mark>';

  // ── 依 LeetCode level-order 建樹;每個 node 記 層 / 槽位(左 = 2s、右 = 2s+1)──
  const LIMIT = input.limit, nodes = [];
  const mkNode = (val, lvl, slot, par, side) => { const id = nodes.length; nodes.push({ id, val, lvl, slot, par, side, L: -1, R: -1 }); return id; };
  (function build(a) {
    if (!a.length || a[0] === null) return;
    const q = [mkNode(a[0], 0, 0, -1, '')]; let i = 1;
    while (q.length && i < a.length) {
      const p = nodes[q.shift()];
      if (i < a.length && a[i] !== null) { p.L = mkNode(a[i], p.lvl + 1, 2 * p.slot, p.id, 'L'); q.push(p.L); } i++;
      if (i < a.length && a[i] !== null) { p.R = mkNode(a[i], p.lvl + 1, 2 * p.slot + 1, p.id, 'R'); q.push(p.R); } i++;
    }
  })(input.root);
  const DEPTH = Math.max(...nodes.map(n => n.lvl)) + 1, SLOTS = 1 << (DEPTH - 1);
  const V = id => f(nodes[id].val);

  // level-order 輸出(去掉結尾的 null)
  function serialize(root, Lp, Rp) {
    if (root < 0) return '[]';
    const out = [], q = [root];
    while (q.length) { const x = q.shift(); if (x < 0) { out.push('null'); continue; } out.push(f(nodes[x].val)); q.push(Lp[x], Rp[x]); }
    while (out[out.length - 1] === 'null') out.pop();
    return '[' + out.join(',') + ']';
  }

  // ── 錯誤寫法:先遞迴 child,再判斷「現在」是不是 leaf(只用在說明)──
  const wL = nodes.map(n => n.L), wR = nodes.map(n => n.R);
  function wrong(id, sum) {
    if (id < 0) return -1;
    sum += nodes[id].val;
    wL[id] = wrong(wL[id], sum); wR[id] = wrong(wR[id], sum);
    if (wL[id] < 0 && wR[id] < 0) return sum < LIMIT ? -1 : id;
    return id;
  }
  const WRONG_OUT = serialize(wrong(0, 0), wL, wR);

  // ── 照使用者的程式模擬 ──
  const Lp = nodes.map(n => n.L), Rp = nodes.map(n => n.R);
  const st = nodes.map(() => 'todo'), sums = nodes.map(() => null);
  const steps = [];
  const snap = o => steps.push(Object.assign({ st: st.slice(), sums: sums.slice() }, o));
  const kidStr = id => 'L = ' + (Lp[id] < 0 ? 'null' : V(Lp[id])) + '、R = ' + (Rp[id] < 0 ? 'null' : V(Rp[id]));

  snap({ phase: -1, q: null,
    text: cue('準備 · ' + nw('dfs(root, 0)')) + 'sum = root 到 parent 的總和,從 ' + mk('0') + ' 開始;' + nw('limit = ' + mk(f(LIMIT))) + '。虛線框 = 還沒走到。' });

  function dfs(id, sum, par, side) {
    if (id < 0) {                                                          // if (node == nullptr) return nullptr;
      const sd = side === 'L' ? '左' : '右';
      snap({ phase: 2, cur: par, ghost: { par, side }, q: 'dfs(null) · ' + V(par) + ' 的' + sd + '邊', kind: 'null',
        text: cue('dfs(null) · ③ 遞迴 child') + V(par) + ' 的' + sd + ' child 是 null,直接回傳 null:' + nw(V(par) + '->' + (side === 'L' ? 'left' : 'right') + ' = null') + '。' });
      return -1;
    }
    const before = sum, v = nodes[id].val;
    sum += v; sums[id] = sum;                                              // ① 加上自己
    const formula = f(before) + ' + ' + fp(v) + ' = ' + f(sum);
    const sumT = nw('sum = ' + f(before) + ' + ' + fp(v) + ' = ' + mk(f(sum)));
    const q = 'dfs(' + f(v) + ') · sum ' + f(sum);
    if (Lp[id] < 0 && Rp[id] < 0) {                                        // ② 原本就是 leaf
      const del = sum < LIMIT;
      st[id] = del ? 'del' : 'keep';
      snap({ phase: 1, cur: id, call: id, q, kind: 'leaf', formula, del,
        text: cue('dfs(' + f(v) + ') · ② leaf 判斷') + sumT + '。原本就是 leaf:' + nw(f(sum) + ' < ' + f(LIMIT)) +
          (del ? ' 成立 → 回傳 null,' + mk('刪掉 ' + f(v)) + '。' : ' 不成立 → ' + mk('留下 ' + f(v)) + '。') });
      return del ? -1 : id;
    }
    st[id] = 'path';
    snap({ phase: 0, cur: id, call: id, q, kind: 'visit', formula, kids: kidStr(id),
      text: cue('dfs(' + f(v) + ') · ① 加上自己') + sumT + '。有 child(' + kidStr(id) + '),不是 leaf → 先遞迴 child。' });
    const hadL = Lp[id] >= 0, hadR = Rp[id] >= 0;                         // 原本的形狀(說明文字用)
    Lp[id] = dfs(Lp[id], sum, id, 'L');                                    // ③ 遞迴 child,接回結果
    Rp[id] = dfs(Rp[id], sum, id, 'R');
    const q4 = '回到 ' + f(v) + ' · sum ' + f(sum);
    if (Lp[id] < 0 && Rp[id] < 0) {                                        // ④ 兩邊都被刪 → 刪自己
      st[id] = 'del';
      let t = cue('回到 ' + f(v) + ' · ④ 決定自己') + (hadL && hadR ? '左右 child 都被刪了' : (hadL ? '左邊被刪、右邊本來就是 null' : '右邊被刪、左邊本來就是 null') + ',兩邊都是 null') + ' → ' + mk('刪掉 ' + f(v)) + '。';
      if (sum >= LIMIT) t += '雖然 ' + nw(f(sum) + ' ≥ ' + f(LIMIT)) + ',它原本不是 leaf,不套 leaf 規則。';
      snap({ phase: 3, cur: id, q: q4, kind: 'back', del: true, sumV: sum, text: t, wrongAt: sum >= LIMIT });
      return -1;
    }
    st[id] = 'keep';
    const alive = Lp[id] >= 0 ? '左邊 ' + V(Lp[id]) : '右邊 ' + V(Rp[id]);
    snap({ phase: 3, cur: id, q: q4, kind: 'back', del: false, alive, sumV: sum,
      text: cue('回到 ' + f(v) + ' · ④ 決定自己') + nw(kidStr(id)) + ':' + alive + ' 還在 → ' + mk('留下 ' + f(v)) + '。' });
    return id;
  }
  const rootRes = nodes.length ? dfs(0, 0, -1, '') : -1;
  const OUT = serialize(rootRes, Lp, Rp);
  // 錯誤寫法在這個輸入會錯 → 在「④ 刪掉一個原本不是 leaf 的 node」那一步補一句
  if (WRONG_OUT !== OUT) {
    const k = steps.find(s => s.wrongAt);
    if (k) k.text += '先遞迴、再判斷 leaf 的寫法會把 ' + V(k.cur) + ' 當成 leaf 留下,輸出 ' + nw(WRONG_OUT) + '。';
  }
  const kept = nodes.filter(n => st[n.id] === 'keep').map(n => f(n.val)), gone = nodes.filter(n => st[n.id] === 'del').map(n => f(n.val));
  snap({ phase: -1, done: true, q: null,
    text: cue('完成 · ' + nw('答案 ' + OUT)) + (rootRes < 0
      ? '整棵樹都被刪了,dfs(root) 回傳 null,答案是空樹 ' + mk('[]') + '。'
      : 'dfs(root) 回傳 ' + V(rootRes) + '。留下 ' + kept.join('、') + ';刪掉 ' + gone.join('、') + '。答案 ' + nw(mk(OUT)) + '。') });

  // ── 每一步的膠囊(畫圖和量寬共用)──
  const TAGS = ['sum', 'limit', 'leaf?', '決定'];
  const BLUE = { fill: C.blueBg, stroke: C.blue, color: C.blueT }, OK = { fill: C.okBg, stroke: C.ok, color: C.okT },
        NO = { fill: C.noBg, stroke: C.no, color: C.noT }, PLAIN = { fill: C.cell }, DASH = { dash: [3, 3], color: C.faint };
  function pillsFor(s) {
    const one = (t, o) => [{ t, o }];
    const lim = one(f(LIMIT), PLAIN);
    if (s.done) return [one('—', DASH), lim, one('—', DASH), one(rootRes < 0 ? 'dfs(root) 回傳 null' : 'dfs(root) 回傳 ' + V(rootRes), rootRes < 0 ? NO : OK)];
    if (s.cur === undefined) return [one('0(還沒加)', DASH), lim, one('還沒看', DASH), one('還沒決定', DASH)];
    if (s.kind === 'null') return [one(f(s.sums[s.cur]), PLAIN), lim, one('null:沒有 node', DASH), one('回傳 null', PLAIN)];
    const sumP = one(s.formula, BLUE);
    if (s.kind === 'leaf') return [sumP, lim, one('是:L、R 都 null', PLAIN),
      one(f(s.sums[s.cur]) + (s.del ? ' < ' : ' ≥ ') + f(LIMIT) + (s.del ? ' → 刪' : ' → 留'), s.del ? NO : OK)];
    if (s.kind === 'visit') return [sumP, lim, one('否:' + s.kids, PLAIN), one('先遞迴 child', PLAIN)];
    return [one(f(s.sumV), PLAIN), lim, one('否:原本有 child', PLAIN),                    // back(④)
      one(s.del ? 'L、R 都 null → 刪' : s.alive + ' 還在 → 留', s.del ? NO : OK)];
  }
  const LEGEND = [['cur', '藍框=現在的 node', '藍框=現在'], ['path', '黃=等 child 回來', '黃=等待'], ['todo', '虛線框=還沒走到', '虛線=未到'],
                  ['call', '藍線=這次呼叫', '藍線=呼叫'], ['null', '虛線 null=空 child', 'null=空'], ['sum', '藍膠囊=新算的 sum', '藍=新 sum'],
                  ['dec', '綠/紅=留/刪', '綠留/紅刪'], ['del', '紅叉=已刪(回傳 null)', '紅叉=已刪']];
  const legendSW = k => (k === 'dec' ? 30 : ['call', 'null', 'sum'].includes(k) ? 26 : 18);
  const PH_LONG = ['① 加上自己', '② leaf 判斷', '③ 遞迴 child', '④ 決定自己'], PH_SHORT = ['① 加', '② 葉', '③ 遞迴', '④ 決定'];
  const PH = 34, NH = 54, GH = 26;
  const Q_SAMPLE = steps.reduce((a, s) => (s.q && s.q.length > a.length ? s.q : a), '');
  const ANS_TEXTS = ['答案 ?', '答案 ' + OUT];

  function layout(w) {
    const L = {};
    L.PAD = w < 420 ? 10 : (w < 760 ? 12 : 24);
    L.small = w < 420;
    L.pSize = L.small ? 13 : 14; L.pGap = 9;
    ctx.font = GP.font(16); const valW = Math.max(...nodes.map(n => ctx.measureText(f(n.val)).width));
    L.sumSize = L.small ? 11 : 12;
    ctx.font = GP.font(L.sumSize); const sumW = Math.max(ctx.measureText('sum ?').width, ...steps.flatMap(s => s.sums.filter(x => x !== null).map(x => ctx.measureText('sum ' + f(x)).width)));
    const textW = Math.ceil(Math.max(valW, sumW));
    L.NW = Math.max(58, textW + 18);
    L.GW = 44;
    let maxRow = 0;
    steps.forEach(s => pillsFor(s).forEach(row => {
      maxRow = Math.max(maxRow, row.reduce((sum, p) => sum + GP.pillW(ctx, p.t, L.pSize), 0) + L.pGap * (row.length - 1));
    }));
    ctx.font = GP.font(L.small ? 13 : 14);
    const tagText = Math.max(...TAGS.map(t => ctx.measureText(t).width));
    L.tagW = Math.ceil(tagText) + 14;
    ctx.font = GP.font(15); const ttlW = ctx.measureText('二元樹 · 框內 = 值 / sum').width;
    const avail = w - 2 * L.PAD, GX = 40;
    const treeW = sw => Math.max(SLOTS * sw, ttlW);
    const band1 = sw => treeW(sw) + GX + L.tagW + maxRow;
    const minSW = L.NW + 16;
    const wideSW = [120, 110, 100, 90, 80].filter(x => x >= minSW).find(sw => avail >= band1(sw));
    L.narrow = !wideSW;
    if (!L.narrow) {
      L.SW = wideSW; L.TW = treeW(L.SW);
      L.contentW = Math.min(avail, Math.max(band1(L.SW), 520));
      L.ox = (w - L.contentW) / 2;
      const bx = L.ox + (L.contentW - band1(L.SW)) / 2;
      L.tx = bx + (L.TW - SLOTS * L.SW) / 2; L.titleX = bx;
      L.RX = bx + L.TW + GX;
      L.inlineTags = true;
    } else {
      L.contentW = avail; L.ox = L.PAD;
      L.SW = Math.min(120, Math.floor(L.contentW / SLOTS));
      L.NW = Math.max(textW + 12, Math.min(L.NW, L.SW - 6));    // 很窄時框縮小,框和框之間至少留 6px
      L.TW = SLOTS * L.SW;
      L.tx = L.ox + (L.contentW - L.TW) / 2;
      L.titleX = L.ox + Math.max(0, (L.contentW - Math.max(L.TW, ttlW)) / 2);
      L.inlineTags = L.tagW + maxRow <= L.contentW;
      const blockW = L.inlineTags ? L.tagW + maxRow : Math.max(tagText, maxRow);
      L.RX = L.ox + Math.max(0, (L.contentW - blockW) / 2);
    }
    L.LP = NH + 42;                                       // 層與層的距離
    L.nx = (lvl, slot) => L.tx + (slot + 0.5) * (L.TW / (1 << lvl));
    // 窄版時樹寬 = SLOTS * SW;寬版 TW 可能比樹寬(標題撐開),槽位照 SLOTS * SW 置中
    if (!L.narrow) { const t0 = L.tx; L.nx = (lvl, slot) => t0 + (slot + 0.5) * (SLOTS * L.SW / (1 << lvl)); }

    // ── BAND 2:階段列 + 答案(寬版在最下面,窄版搬到最上面)──
    ctx.font = GP.font(15); const headW = ctx.measureText('現在在哪一步').width;
    ctx.font = GP.font(14); const qW = ctx.measureText(Q_SAMPLE).width;
    const ansNeed = Math.max(...ANS_TEXTS.map(t => ctx.measureText(t).width)) + 24;
    const qSame = headW + 16 + qW <= L.contentW;
    function band2(y0) {
      L.B2_Y = y0;
      if (!L.narrow) {
        L.qText = qSame ? { x: L.ox + L.contentW, y: y0, align: 'right' } : { x: L.ox, y: y0 + 30, align: 'left' };
        const top = qSame ? y0 + 42 : y0 + 72;
        const ansW = Math.max(L.contentW >= 520 ? 140 : 120, ansNeed), bw = (L.contentW - ansW - 14 - 3 * 8) / 4;
        ctx.font = GP.font(14); L.phaseShort = Math.max(...PH_LONG.map(t => ctx.measureText(t).width)) + 16 > bw;
        L.phase = [0, 1, 2, 3].map(i => ({ x: L.ox + i * (bw + 8), y: top, w: bw }));
        L.ans = { x: L.ox + L.contentW - ansW, y: top, w: ansW };
        return top + PH / 2;
      }
      const ansSame = headW + 12 + ansNeed <= L.contentW;
      L.noHead = !ansSame;
      L.ans = ansSame ? { x: L.ox + L.contentW - ansNeed, y: y0, w: ansNeed } : { x: L.ox, y: y0, w: L.contentW };
      const py = y0 + 44, bw = (L.contentW - 3 * 6) / 4;
      L.phaseShort = true;
      ctx.font = GP.font(14);
      const fitsAt = sz => { ctx.font = GP.font(sz); return Math.max(...PH_SHORT.map(t => ctx.measureText(t).width)) + 16 <= bw; };
      L.phSize = fitsAt(14) ? 14 : fitsAt(13) ? 13 : 12;
      L.phase = [0, 1, 2, 3].map(i => ({ x: L.ox + i * (bw + 6), y: py, w: bw }));
      L.qText = { x: L.ox, y: py + 36, align: 'left' };
      return py + 44;
    }
    let y0 = 20;
    if (L.narrow) y0 = band2(24) + 36;
    L.HEAD_Y = y0;
    L.ny = lvl => L.HEAD_Y + 34 + NH / 2 + lvl * L.LP;
    const treeBottom = L.ny(DEPTH - 1) + NH / 2;
    const rowH = L.small ? 36 : 40;
    if (!L.narrow) {
      L.panelTitleY = L.HEAD_Y;
      L.rowY = TAGS.map((_, i) => ({ tag: L.HEAD_Y + 44 + i * rowH, pill: L.HEAD_Y + 44 + i * rowH }));
      L.panelBottom = Math.max(treeBottom, L.rowY[3].pill + 13);
    } else {
      L.panelTitleY = treeBottom + 34;
      let y = L.panelTitleY + 36;
      L.rowY = TAGS.map(() => {
        if (L.inlineTags) { const o = { tag: y, pill: y }; y += rowH; return o; }
        const o = { tag: y, pill: y + 30 }; y += 66; return o;
      });
      L.panelBottom = L.rowY[3].pill + 13;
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
    L.LEGEND_Y = L.panelBottom + 32;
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
  function seg(x1, y1, x2, y2, color, lw, dash) {
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.setLineDash(dash || []); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore();
  }
  function badge(cx, cy) {                                  // 白底小圓 + 紅 ✕(刪掉的 node,放在框的右上角)
    ctx.beginPath(); ctx.arc(cx, cy, 8, 0, Math.PI * 2); ctx.fillStyle = '#ffffff'; ctx.fill();
    GP.cross(ctx, cx, cy, 4.5);
  }

  function drawLegend() {
    L.legendRows.forEach((row, ri) => {
      let x = L.ox + (L.contentW - row.w) / 2; const y = L.LEGEND_Y + ri * 26;
      row.items.forEach(i => {
        const key = LEGEND[i][0], t = LEGEND[i][L.legendIdx];
        if (key === 'cur') GP.rr(ctx, x + 1, y - 7, 16, 16, 4, { fill: C.blueBg, stroke: C.blue, lw: 2.4 });
        if (key === 'path') GP.rr(ctx, x, y - 8, 18, 16, 4, { fill: C.marker, stroke: C.line2, lw: 1.2 });
        if (key === 'todo') GP.rr(ctx, x, y - 8, 18, 16, 4, { stroke: C.line, dash: [3, 2] });
        if (key === 'call') seg(x + 1, y + 6, x + 25, y - 6, C.blue, 2.5);
        if (key === 'null') GP.rr(ctx, x, y - 7, 26, 14, 4, { stroke: C.blue, lw: 1.4, dash: [3, 2] });
        if (key === 'sum') GP.rr(ctx, x, y - 8, 26, 16, 8, { fill: C.blueBg, stroke: C.blue });
        if (key === 'dec') { GP.rr(ctx, x, y - 8, 14, 16, 7, { fill: C.okBg, stroke: C.ok }); GP.rr(ctx, x + 16, y - 8, 14, 16, 7, { fill: C.noBg, stroke: C.no }); }
        if (key === 'del') { GP.rr(ctx, x, y - 8, 18, 16, 4, { stroke: C.line, dash: [3, 2] }); GP.cross(ctx, x + 9, y, 4.5); }
        GP.text(ctx, t, x + legendSW(key) + 6, y + 1, { size: 13, color: C.dim });
        x += L.legendW[i] + 14;
      });
    });
  }

  function draw() {
    const w = fit(), s = steps[step];
    GP.clear(ctx, w, L.H);
    const NW = L.NW, px = id => L.nx(nodes[id].lvl, nodes[id].slot), py = id => L.ny(nodes[id].lvl);

    // BAND 1 · 樹
    GP.title(ctx, '二元樹 · 框內 = 值 / sum', L.titleX, L.HEAD_Y);
    nodes.forEach(nd => {                                   // 邊:parent 框底 → child 框頂
      if (nd.par < 0) return;
      const cs = s.st[nd.id], isCall = s.call === nd.id && !s.done;
      const dead = cs === 'del';
      seg(px(nd.par), py(nd.par) + NH / 2, px(nd.id), py(nd.id) - NH / 2,
        isCall ? C.blue : dead || cs === 'todo' ? C.line : C.line2, isCall ? 2.5 : 1.4, !isCall && (dead || cs === 'todo') ? [4, 3] : null);
    });
    if (s.ghost) {                                          // dfs(null):空 child 的位置畫一個虛線 null
      const p = nodes[s.ghost.par], gx = L.nx(p.lvl + 1, 2 * p.slot + (s.ghost.side === 'R' ? 1 : 0)), gy = L.ny(p.lvl + 1) - NH / 2 + GH / 2;
      seg(px(p.id), py(p.id) + NH / 2, gx, gy - GH / 2, C.blue, 2.5, [5, 4]);
      GP.rr(ctx, gx - L.GW / 2, gy - GH / 2, L.GW, GH, 6, { stroke: C.blue, lw: 1.4, dash: [4, 3] });
      GP.text(ctx, 'null', gx, gy + 1, { size: 13, color: C.blue, align: 'center' });
    }
    nodes.forEach(nd => {
      const cx = px(nd.id), cy = py(nd.id), x = cx - NW / 2, y = cy - NH / 2;
      const cs = s.st[nd.id], isCur = s.cur === nd.id && !s.done;
      let o, vc, sc;
      if (cs === 'todo') { o = { stroke: C.line, dash: [4, 3] }; vc = sc = C.faint; }
      else if (cs === 'del') { o = { stroke: C.line, dash: [4, 3] }; vc = sc = C.faint; }
      else if (cs === 'keep') { o = { fill: C.okBg, stroke: C.ok, lw: 1.5 }; vc = sc = C.okT; }
      else { o = { fill: C.marker, stroke: C.line2, lw: 1.2 }; vc = sc = C.markerT; }        // path:等 child 回來
      if (isCur && (cs === 'path' || s.kind === 'null')) { o = { fill: C.blueBg }; vc = sc = C.blueT; }
      if (isCur && cs === 'del') o = {};
      GP.rr(ctx, x, y, NW, NH, 10, o);
      if (isCur) GP.rr(ctx, x + 1.5, y + 1.5, NW - 3, NH - 3, 9, { stroke: C.blue, lw: 3 });
      GP.text(ctx, f(nd.val), cx, cy - 10, { size: 16, color: vc, align: 'center' });
      GP.text(ctx, 'sum ' + (s.sums[nd.id] === null ? '?' : f(s.sums[nd.id])), cx, cy + 13, { size: L.sumSize, color: sc, align: 'center' });
      if (cs === 'del') badge(x + NW - 2, y + 2);
    });

    // 這一步:sum / limit / leaf? / 決定
    GP.title(ctx, '這一步', L.RX, L.panelTitleY);
    const rows = pillsFor(s);
    TAGS.forEach((tag, i) => {
      const yy = L.rowY[i];
      GP.text(ctx, tag, L.RX, yy.tag, { size: L.small ? 13 : 14, color: C.dim });
      let x = L.RX + (L.inlineTags ? L.tagW : 0);
      rows[i].forEach(p => { x += GP.pill(ctx, x, yy.pill, p.t, Object.assign({ size: L.pSize }, p.o)) + L.pGap; });
    });

    drawLegend();

    // BAND 2 · 階段 + 答案
    if (!L.noHead) GP.title(ctx, '現在在哪一步', L.ox, L.B2_Y);
    GP.text(ctx, s.q || (s.done ? '全部完成' : '還沒開始'), L.qText.x, L.qText.y, { size: 14, color: s.q ? C.blue : C.faint, align: L.qText.align });
    (L.phaseShort ? PH_SHORT : PH_LONG).forEach((lab, i) => {
      const p = L.phase[i], act = s.phase === i;
      GP.rr(ctx, p.x, p.y - PH / 2, p.w, PH, PH / 2, act ? { fill: C.redBg, stroke: C.red, lw: 2 } : { fill: C.cell, stroke: C.line });
      GP.text(ctx, lab, p.x + p.w / 2, p.y + 1, { size: L.phSize || 14, color: act ? C.redDark : C.faint, align: 'center' });
    });
    const Ab = L.ans;
    GP.rr(ctx, Ab.x, Ab.y - PH / 2, Ab.w, PH, 8, s.done ? { fill: C.okBg, stroke: C.ok, lw: 2 } : { fill: C.cell, stroke: C.ink, lw: 1.2 });
    GP.text(ctx, s.done ? ANS_TEXTS[1] : ANS_TEXTS[0], Ab.x + Ab.w / 2, Ab.y + 1, { size: 14, color: s.done ? C.okT : C.ink, align: 'center' });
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


// A · 一般情況(官方範例 3) · B · Edge case(只有一個 child 的根,靠 ④ 刪掉)
init('vag', { root: [1, 2, -3, -5, null, 4, null], limit: -1 }); init('vae', { root: [10, -100], limit: 5 });
