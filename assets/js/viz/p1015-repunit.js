/* ============================================================
   P1015 · Smallest Integer Divisible by K — 只記餘數 · viz(方格筆記本主題)
   全 1 數 n = 1, 11, 111, … 很快就放不進 int,程式只存 r = n mod k:
     r = 1;for (len = 1; len <= k; len++) { ① if (r % k == 0) return len;② r = (r·10 + 1) % k; }  ③ return -1
   兩個實例(同一套機制、版面、圖例):
     vag 一般情況 k = 7:r 走 1 → 4 → 6 → 5 → 2 → 0,len = 6 時 r == 0 → 回傳 6(111111 = 7 × 15873)。
     vae edge case k = 6:r 只在 1 → 5 → 3 之間繞(第 4 輪回到 1),跑滿 6 輪,
                         len = 7 時 len <= k 不成立 → 回傳 −1。拿掉 len <= k 會永遠繞下去(實測 50 輪沒停)。
   steps[] 由下面的模擬照使用者的程式跑出來,畫面和說明都從同一份資料產生。

   響應式版面(不靠橫向捲動):
     並排 (放得下)    左「全 1 數 n / r」、右「餘數格 0..k−1」,下面圖例,最下面階段列
     上下 (w ≥ 580)   n 帶 → 餘數格帶(格距拉開撐滿內容寬)→ 圖例 → 階段列
     窄版 (w < 580)   階段列 + 答案 → n 帶 → 餘數格帶 → 圖例
   layout() 只看寬度,同一寬度下每一步 canvas 高度固定。
   依賴:_gridpaper.js(window.GP)
   ============================================================ */
(function () {
function init(prefix, input) {
  const $ = id => document.getElementById(prefix + '-' + id);
  const canvas = $('canvas');
  if (!canvas || !window.GP) return;
  const GP = window.GP, C = GP.C, ctx = canvas.getContext('2d');
  const stepEl = $('step'), labelEl = $('label');
  const bPrev = $('prev'), bNext = $('next'), bPlay = $('play'), bReset = $('reset');

  // ── 逐步模擬:照使用者的程式跑 ──
  const K = input.k, steps = [];
  const neg = v => (v < 0 ? '−' + (-v) : String(v));   // 負數一律用 U+2212
    const cue = t => '<span class="gp-cue">' + t + '</span><br>';
  const nw = t => '<span class="gp-nw">' + t + '</span>';
  const ones = m => '1'.repeat(m);
  const vis = {};                       // 餘數 → 走到它的每一輪(len),第 2 個起就是「重複」
  let r = 1, ans = null, looped = false;
  const snap = o => steps.push(Object.assign({ r, ans, vis: Object.fromEntries(Object.entries(vis).map(([a, b]) => [a, b.slice()])) }, o));
  const hit = (v, len) => { (vis[v] = vis[v] || []).push(len); };

  hit(r, 1);
  snap({ phase: -1, len: 0, nlen: 1, text: cue('準備 · r = 1') + '全 1 數 n 會一直變長(1、11、111…),很快就超過 int。所以程式<mark>只存餘數 r</mark>,不存 n:一開始 ' + nw('r = <mark>1</mark>') + '(就是 1 mod ' + K + ')。' });
  for (let len = 1; len <= K; len++) {
    const pass = r % K === 0;
    if (pass) {
      const q = Number(ones(len)) / K;
      snap({ phase: 0, len, nlen: len, pass, text: cue('len = ' + len + ' · ① 檢查') + nw('r % ' + K + ' = <mark>' + (r % K) + '</mark>') + ',成立!長度 ' + len + ' 的全 1 數 ' + nw(ones(len) + ' = ' + K + ' × ' + q) + '。' });
      ans = len;
      const path = Object.keys(vis).map(Number).sort((a, b) => vis[a][0] - vis[b][0]).join('→');
      snap({ phase: 2, len, nlen: len, text: cue('len = ' + len + ' · ③ 回傳') + '回傳 ' + nw('len = <mark>' + len + '</mark>') + '。走過 ' + nw(path) + ' 沒重複。餘數只有 ' + K + ' 種,跑到 ' + nw('len = k') + ' 還沒遇到 0 就回傳 −1。' });
      break;
    }
    const again = vis[r].length > 1, last = len === K, first = again && !looped;
    if (again) looped = true;
    const head = nw('r % ' + K + ' = <mark>' + (r % K) + '</mark>') + ',不是 0';
    const ctext = first ? head + '。r 又是 ' + r + ',和第 ' + vis[r][0] + ' 輪一樣 → 之後只會照原路<mark>重複</mark>。'
      : last ? head + (again ? '(第 ' + vis[r][0] + ' 輪也是 ' + r + ')' : '') + '。這是 ' + nw('len = k') + ' 的<mark>最後一輪</mark>。'
      : again ? head + '(第 ' + vis[r][0] + ' 輪也是 ' + r + '),繼續繞。'
      : head + ' → ' + nw('n = ' + ones(len)) + ' 不能被 ' + K + ' 整除,繼續。';
    snap({ phase: 0, len, nlen: len, pass, text: cue('len = ' + len + ' · ① 檢查' + (last ? ' · 最後一輪' : '')) + ctext });
    const raw = r * 10 + 1, nr = raw % K, from = r, seen = nr in vis;
    r = nr; hit(nr, len + 1);
    const tail = nr === 0 ? '落到 0 號格了!'
      : last ? '下一輪 ' + nw('len = ' + (len + 1)) + '。'
      : seen && !looped ? nr + ' 號格<mark>走過了</mark>(第 ' + vis[nr][0] + ' 輪)!' : '';
    snap({ phase: 1, len, nlen: len + 1, calc: { from, raw, to: nr }, text: cue('len = ' + len + ' · ② 算下一個 r') +
      'n 接一個 1 → ' + nw(ones(len + 1)) + '。' + (len === 1 ? '餘數也跟著接:' : '不碰大數,只算 ') +
      nw('(' + from + '·10 + 1) % ' + K + ' = ' + raw + ' % ' + K + ' = <mark>' + nr + '</mark>') + '。' + tail });
  }
  if (ans === null) {
    const cyc = Object.keys(vis).map(Number).sort((a, b) => vis[a][0] - vis[b][0]).join('→');
    snap({ phase: 2, len: K + 1, nlen: K + 1, exit: true, text: cue(nw('len = ' + (K + 1)) + ' · ' + nw((K + 1) + ' <= ' + K) + ' 不成立') +
      '跳出迴圈,回傳 ' + nw('<mark>−1</mark>') + '。餘數只有 ' + K + ' 種,' + K + ' 輪沒碰到 0,之後只會照 ' + nw(cyc) + ' 重複;拿掉 ' + nw('len <= k') + ' 就永遠停不下來。' });
  }
  const MAXD = Math.max(...steps.map(s => s.nlen));
  const lenText = (s, v) => (s.vis[v] || []).join(',');

  // ── 版面 ──
  const PH = 34, RGAP = 6, DGAP = 3;
  const LEGEND = [['n', '灰字格=n(只在腦中,不存)', '灰字=n 不存'], ['cur', '紅=目前的 r', '紅=目前 r'],
                  ['vis', '藍=走過的 r', '藍=走過'], ['tgt', '紅虛框=目標 0', '虛框=目標 0'],
                  ['ok', '綠/紅=檢查成立 / 不成立', '綠/紅=成立/否'], ['ans', '黃底=答案', '黃=答案'],
                  ['len', '格下數字=第幾輪走到(深紅=又走到)', '下方=第幾輪,深紅重複']];
  const PHASES = [['① 檢查 r % k', '① 檢查', '① 檢查'], ['② 算下一個 r', '② 下一個 r', '② 算 r'], ['③ 回傳答案', '③ 回傳', '③ 回傳']];
  // 階段膠囊的標籤:長 → 中 → 短,取第一個「每個都放得下且左右各留 ≥ 8px」的
  const phaseTier = (bw, mw) => { for (let t = 0; t < 3; t++) if (Math.max(...PHASES.map(p => mw(p[t], 14))) + 16 <= bw) return t; return 2; };
  const swOf = k => (k === 'ok' ? 30 : k === 'n' ? 18 : k === 'len' ? 26 : 18);

  // 每一步 r 那一行右邊要畫的東西(畫圖與量寬度共用)
  function actionFor(s) {
    if (s.phase === -1) return { kind: 'text', t: '初始 r = 1', color: C.dim };
    if (s.phase === 0) return { kind: 'pill', t: s.r + ' % ' + K + ' = ' + (s.r % K) + (s.pass ? ',成立' : ' ≠ 0'),
      o: s.pass ? { fill: C.okBg, stroke: C.ok, color: C.okT, lw: 1.5 } : { fill: C.noBg, stroke: C.no, color: C.noT, lw: 1.5 } };
    if (s.phase === 1) return { kind: 'text', t: '← (' + s.calc.from + '·10 + 1) % ' + K + ' = ' + s.calc.raw + ' % ' + K + ' = ' + s.calc.to, color: C.ink };
    return { kind: 'text', t: s.exit ? 'len = ' + s.len + ' > ' + K + ' → 回傳 −1' : 'r == 0 → 回傳 ' + neg(s.ans), color: C.ink };
  }
  const modText = s => 'mod ' + K + ' = ' + (Number(ones(s.nlen)) % K);
  const qTextOf = s => s.phase === -1 ? '還沒進迴圈' : s.phase === 2 ? (s.exit ? 'len = ' + s.len + ' > k = ' + K : 'len = ' + s.len + ' · 回傳') : 'len = ' + s.len + ' / k = ' + K;

  // 「1,4」裡的逗號:用小圓點 + 尾巴畫,不用 fillText(等寬字的逗號緊貼數字,量測會當成兩段文字太近)
  function comma(x, y, size) {
    ctx.font = GP.font(size); const adv = ctx.measureText(',').width, cx = x + adv / 2, cy = y + size * 0.28;
    ctx.fillStyle = C.dim; ctx.beginPath(); ctx.arc(cx, cy, size * 0.09, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = C.dim; ctx.lineWidth = size * 0.09; ctx.lineCap = 'round'; ctx.beginPath();
    ctx.moveTo(cx + size * 0.08, cy); ctx.lineTo(cx - size * 0.05, cy + size * 0.22); ctx.stroke();
    return adv;
  }

  function layout(w) {
    const L = {};
    L.PAD = w < 420 ? 10 : (w < 760 ? 12 : 24);
    L.small = w < 420;
    L.tSize = L.small ? 14 : 15; L.pSize = L.small ? 13 : 14; L.tagSize = L.small ? 13 : 14;
    const avail = w - 2 * L.PAD;
    const mw = (t, size) => { ctx.font = GP.font(size); return ctx.measureText(t).width; };
    // 等寬字比較寬:算式句子(mod / 下一個 r)整句要放得下一行,放不下就縮字級(最小 11px)
    L.tSize = GP.fitSize(ctx, steps.flatMap(s => { const a = actionFor(s); return a.kind === 'pill' ? [modText(s)] : [modText(s), a.t]; }), avail, L.tSize, 11);
    L.tagW = Math.ceil(Math.max(...['n', 'r', '餘數', 'len'].map(t => mw(t, L.tagSize)))) + 12;
    L.nTagW = L.tagW;                    // n / r 兩行的標籤欄;窄版只要放得下 n、r 就好,省下來給位數格
    L.dw = L.small ? 22 : 26; L.dh = 30;
    let digitsW = MAXD * (L.dw + DGAP) - DGAP;
    const modW = Math.max(...steps.map(s => mw(modText(s), L.tSize)));
    const rPillW = Math.max(...steps.map(s => GP.pillW(ctx, String(s.r), L.pSize)));
    const actW = Math.max(...steps.map(s => { const a = actionFor(s); return a.kind === 'pill' ? GP.pillW(ctx, a.t, L.pSize) : mw(a.t, L.tSize); }));
    let row1 = digitsW + 12 + modW;
    const row2 = rPillW + 12 + actW;
    const nTitleW = mw('全 1 數 n · 只存 r', 15), rTitleW = mw('餘數格 · 只有 0..' + (K - 1) + ' 共 ' + K + ' 種', 15);
    const nW = c => Math.max(nTitleW, L.tagW + Math.max(row1, row2));
    const resW = cell => Math.max(rTitleW, L.tagW + K * (cell + RGAP) - RGAP);
    const SIDE = 40;
    L.lenW = Math.max(...steps.map(s => Math.max(0, ...Object.keys(s.vis).map(v => mw(lenText(s, v), 14)))));
    const lenOk = cell => cell + RGAP - L.lenW >= 10;          // 相鄰兩格的「第幾輪」數字之間至少 10px

    const sideCell = [48, 46, 44, 42, 40, 38].find(c => lenOk(c) && nW() + SIDE + resW(c) <= avail);
    L.mode = sideCell ? 'side' : (w >= 580 ? 'stack' : 'narrow');
    L.narrow = L.mode === 'narrow';
    if (L.mode === 'side') {
      L.rc = sideCell; L.rg = RGAP;
      const blockW = nW() + SIDE + resW(L.rc);
      L.contentW = Math.min(avail, Math.max(blockW, 560));
      L.ox = (w - L.contentW) / 2;
      L.nx = L.ox + (L.contentW - blockW) / 2; L.resX = L.nx + nW() + SIDE;
    } else {
      L.contentW = avail;
      L.ox = (w - L.contentW) / 2;
      // 餘數格:放得下就留左邊的「餘數 / len」標籤;太窄就省掉標籤(標題和圖例已經說明)
      const withTag = Math.floor((L.contentW - L.tagW + RGAP) / K) - RGAP;
      L.resTag = withTag >= 28 && lenOk(withTag);
      L.rc = Math.min(64, L.resTag ? withTag : Math.floor((L.contentW + RGAP) / K) - RGAP);
      // 格子到上限還有空位時,把格距拉開(最多 30),餘數格撐滿內容寬,左右不留大片空白
      const gridAvail = L.contentW - (L.resTag ? L.tagW : 0);
      L.rg = Math.max(RGAP, Math.min(30, Math.floor((gridAvail - K * L.rc) / (K - 1))));
      if (L.narrow) {
        L.nTagW = Math.ceil(Math.max(mw('n', L.tagSize), mw('r', L.tagSize))) + 14;
        // 位數格窄 2px 就能讓「mod k = …」留在同一行時,就縮(省下一整行高度)
        const dw2 = L.dw - 2, d2 = MAXD * (dw2 + DGAP) - DGAP;
        if (L.nTagW + row1 > L.contentW && L.nTagW + d2 + 12 + modW <= L.contentW) { L.dw = dw2; digitsW = d2; row1 = d2 + 12 + modW; }
      }
      L.wrapAct = L.nTagW + row2 > L.contentW;          // 太窄:算式自己一行(不縮排)
      L.wrapMod = L.nTagW + row1 > L.contentW;
      const nBlock = Math.max(nTitleW, L.nTagW + (L.wrapMod ? Math.max(digitsW, modW) : row1), L.nTagW + (L.wrapAct ? rPillW : row2), L.wrapAct ? actW : 0);
      const gridW = K * (L.rc + L.rg) - L.rg;
      const resBlock = Math.max(rTitleW, (L.resTag ? L.tagW : 0) + gridW);
      const blockW = Math.max(nBlock, resBlock);
      L.nx = L.ox + Math.max(0, (L.contentW - blockW) / 2); L.resX = L.nx;
      L.resBlockW = resBlock;
    }

    // ── 階段列(寬版在最下面,窄版搬到最上面) ──
    const headW = mw('現在在哪一步', 15);
    const qW = Math.max(...steps.map(s => mw(qTextOf(s), 14)));
    const qSame = headW + 16 + qW <= L.contentW;
    function band2(y0) {
      L.B2_Y = y0;
      if (!L.narrow) {
        L.qText = qSame ? { x: L.ox + L.contentW, y: y0, align: 'right' } : { x: L.ox, y: y0 + 30, align: 'left' };
        const top = qSame ? y0 + 42 : y0 + 72;
        const ansW = L.contentW >= 520 ? 130 : 110, bw = (L.contentW - ansW - 14 - 2 * 8) / 3;
        L.phaseTier = phaseTier(bw, mw);
        L.phase = [0, 1, 2].map(i => ({ x: L.ox + i * (bw + 8), y: top, w: bw }));
        L.ans = { x: L.ox + L.contentW - ansW, y: top, w: ansW };
        return top + PH / 2;
      }
      const ansW = mw('答案 ' + neg(steps[steps.length - 1].ans ?? -1), 14) + 28;
      const ansSame = headW + 12 + ansW <= L.contentW;
      L.noHead = !ansSame;
      L.ans = ansSame ? { x: L.ox + L.contentW - ansW, y: y0, w: ansW } : { x: L.ox, y: y0, w: L.contentW };
      const py = y0 + 44, bw = (L.contentW - 2 * 6) / 3;
      L.phaseTier = phaseTier(bw, mw);
      L.phase = [0, 1, 2].map(i => ({ x: L.ox + i * (bw + 6), y: py, w: bw }));
      L.qText = { x: L.ox, y: py + 36, align: 'left' };
      return py + 44;
    }

    let y0 = 20;
    if (L.narrow) y0 = band2(24) + 36;
    // n 帶
    L.nTitleY = y0;
    L.nRow1 = y0 + 44;
    L.modPos = L.wrapMod ? { x: L.nx + L.nTagW, y: L.nRow1 + 34 } : null;   // null = 緊接在目前的位數後面
    L.nRow2 = (L.wrapMod ? L.modPos.y : L.nRow1) + 42;
    L.actPos = L.wrapAct ? { x: L.nx, y: L.nRow2 + 36 } : null;              // null = 緊接在 r 膠囊後面
    const nBottom = (L.actPos ? L.actPos.y : L.nRow2) + 14;
    // 餘數格帶
    L.resTitleY = L.mode === 'side' ? y0 : nBottom + 32;
    L.cellTop = L.resTitleY + 30;
    L.lenY = L.cellTop + L.rc + 20;
    const resBottom = L.lenY + 8;
    const bandsBottom = Math.max(nBottom, resBottom);

    // 圖例:窄時用短標籤;最少行數 + DP 讓每行寬度平均,每行置中
    L.legendIdx = L.contentW < 380 ? 2 : 1;
    ctx.font = GP.font(13);
    const iw = LEGEND.map(it => swOf(it[0]) + 6 + ctx.measureText(it[L.legendIdx]).width);
    const wrap = lim => { const rows = []; let cur = [], cw = 0;
      iw.forEach((wd, i) => { const need = cur.length ? cw + 12 + wd : wd;
        if (cur.length && need > lim) { rows.push(cur); cur = [i]; cw = wd; } else { cur.push(i); cw = need; } });
      rows.push(cur); return rows; };
    const R = wrap(L.contentW).length, n = iw.length;
    const segW = (a, b) => iw.slice(a, b).reduce((x, y) => x + y, 0) + 12 * (b - a - 1);
    const best = Array.from({ length: R + 1 }, () => Array(n + 1).fill(Infinity)), cut = Array.from({ length: R + 1 }, () => Array(n + 1).fill(0));
    best[0][0] = 0;
    for (let rr = 1; rr <= R; rr++) for (let b = 1; b <= n; b++) for (let a = rr - 1; a < b; a++) {
      const sw = segW(a, b); if (sw > L.contentW) continue;
      const v = Math.max(best[rr - 1][a], sw); if (v < best[rr][b]) { best[rr][b] = v; cut[rr][b] = a; } }
    L.legendRows = []; for (let rr = R, b = n; rr > 0; rr--) { const a = cut[rr][b]; L.legendRows.unshift({ items: [...Array(b - a).keys()].map(k => a + k), w: segW(a, b) }); b = a; }
    L.legendW = iw;
    L.LEGEND_Y = bandsBottom + 26;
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

  function drawLegend() {
    L.legendRows.forEach((row, ri) => {
      let x = L.ox + (L.contentW - row.w) / 2; const y = L.LEGEND_Y + ri * 26;
      row.items.forEach(i => {
        const k = LEGEND[i][0], t = LEGEND[i][L.legendIdx];
        if (k === 'n') { GP.rr(ctx, x, y - 9, 16, 18, 3, { fill: C.cell, stroke: C.line }); GP.text(ctx, '1', x + 8, y + 1, { size: 12, color: C.faint, align: 'center' }); }
        if (k === 'cur') GP.rr(ctx, x + 1, y - 8, 16, 16, 3, { fill: C.redBg, stroke: C.red, lw: 2 });
        if (k === 'vis') GP.rr(ctx, x, y - 8, 18, 16, 3, { fill: C.blueBg, stroke: C.blue });
        if (k === 'tgt') GP.rr(ctx, x + 1, y - 8, 16, 16, 3, { fill: C.cell, stroke: C.red, lw: 1.6, dash: [3, 2] });
        if (k === 'ok') { GP.rr(ctx, x, y - 8, 14, 16, 7, { fill: C.okBg, stroke: C.ok }); GP.rr(ctx, x + 16, y - 8, 14, 16, 7, { fill: C.noBg, stroke: C.no }); }
        if (k === 'len') {                                // "1,4":藍=第一次走到,深紅=又走到
          let tx = x + 1; tx += GP.text(ctx, '1', tx, y + 1, { size: 13, color: C.blue });
          tx += comma(tx, y + 1, 13); GP.text(ctx, '4', tx, y + 1, { size: 13, color: C.redDark });
        }
        if (k === 'ans') GP.rr(ctx, x, y - 8, 18, 16, 3, { fill: C.marker, stroke: C.line });
        GP.text(ctx, t, x + swOf(k) + 6, y + 1, { size: 13, color: C.dim });
        x += L.legendW[i] + 12;
      });
    });
  }

  function draw() {
    const w = fit(), s = steps[step];
    GP.clear(ctx, w, L.H);

    // ── n 帶:全 1 數(灰,只在腦中)+ 只存的 r ──
    GP.title(ctx, '全 1 數 n · 只存 r', L.nx, L.nTitleY);
    GP.text(ctx, 'n', L.nx, L.nRow1, { size: L.tagSize, color: C.dim });
    for (let i = 0; i < s.nlen; i++) {
      const x = L.nx + L.nTagW + i * (L.dw + DGAP);
      GP.rr(ctx, x, L.nRow1 - L.dh / 2, L.dw, L.dh, 5, { fill: C.cell, stroke: C.line });
      GP.text(ctx, '1', x + L.dw / 2, L.nRow1 + 1, { size: 15, color: C.faint, align: 'center' });
    }
    const mp = L.modPos || { x: L.nx + L.nTagW + s.nlen * (L.dw + DGAP) - DGAP + 12, y: L.nRow1 };
    GP.text(ctx, modText(s), mp.x, mp.y, { size: L.tSize, color: C.ink });
    GP.text(ctx, 'r', L.nx, L.nRow2, { size: L.tagSize, color: C.dim });
    const done = s.phase === 2;
    const pw = GP.pill(ctx, L.nx + L.nTagW, L.nRow2, String(s.r), { size: L.pSize, fill: done && s.r === 0 ? C.marker : C.redBg, stroke: C.red, lw: 2, color: C.redDark });
    const a = actionFor(s), ap = L.actPos || { x: L.nx + L.nTagW + pw + 12, y: L.nRow2 };
    if (a.kind === 'pill') GP.pill(ctx, ap.x, ap.y, a.t, Object.assign({ size: L.pSize }, a.o));
    else GP.text(ctx, a.t, ap.x, ap.y, { size: L.tSize, color: a.color });

    // ── 餘數格帶:0..k−1 ──
    GP.title(ctx, '餘數格 · 只有 0..' + (K - 1) + ' 共 ' + K + ' 種', L.resX, L.resTitleY);
    const cy = L.cellTop + L.rc / 2, noTag = L.resTag === false;
    const gx = noTag ? L.resX + (L.resBlockW - (K * (L.rc + L.rg) - L.rg)) / 2 : L.resX + L.tagW;
    if (!noTag) {
      GP.text(ctx, '餘數', L.resX, cy, { size: L.tagSize, color: C.dim });
      GP.text(ctx, 'len', L.resX, L.lenY, { size: L.tagSize, color: C.dim });
    }
    for (let v = 0; v < K; v++) {
      const x = gx + v * (L.rc + L.rg), isCur = v === s.r, seen = v in s.vis, isAns = done && isCur && s.ans !== null;
      let o = { fill: C.cell, stroke: C.line }, col = C.dim;
      if (seen) { o = { fill: C.blueBg, stroke: C.blue }; col = C.blueT; }
      if (v === 0 && !isCur) o = Object.assign({}, o, { stroke: C.red, lw: 1.8, dash: [4, 3] });
      if (isCur) { o = { fill: isAns ? C.marker : C.redBg, stroke: C.red, lw: 3 }; col = isAns ? C.markerT : C.redDark; }
      const inset = isCur ? 1.5 : 0;
      GP.rr(ctx, x + inset, L.cellTop + inset, L.rc - 2 * inset, L.rc - 2 * inset, 6, o);
      GP.text(ctx, String(v), x + L.rc / 2, cy + 1, { size: L.small ? 16 : L.rc >= 56 ? 20 : 18, color: col, align: 'center' });
      if (seen) {
        // 第一次走到:藍字;之後又走到(重複):深紅字。例 "1,4,7"
        const lt = lenText(s, v); ctx.font = GP.font(14); const tw = ctx.measureText(lt).width;
        if (isAns) GP.rr(ctx, x + L.rc / 2 - tw / 2 - 6, L.lenY - 10, tw + 12, 20, 4, { fill: C.marker });
        let tx = x + L.rc / 2 - tw / 2;
        s.vis[v].forEach((n, j) => {
          if (j) tx += comma(tx, L.lenY + 1, 14);
          tx += GP.text(ctx, String(n), tx, L.lenY + 1, { size: 14, color: isAns ? C.markerT : j ? C.redDark : C.blue });
        });
      }
    }

    drawLegend();

    // ── 階段列 + 答案 ──
    if (!L.noHead) GP.title(ctx, '現在在哪一步', L.ox, L.B2_Y);
    GP.text(ctx, qTextOf(s), L.qText.x, L.qText.y, { size: 14, color: s.phase === -1 ? C.faint : C.ink, align: L.qText.align });
    PHASES.forEach((lab, i) => {
      const p = L.phase[i], act = s.phase === i;
      GP.rr(ctx, p.x, p.y - PH / 2, p.w, PH, PH / 2, act ? { fill: C.redBg, stroke: C.red, lw: 2 } : { fill: C.cell, stroke: C.line });
      GP.text(ctx, lab[L.phaseTier], p.x + p.w / 2, p.y + 1, { size: 14, color: act ? C.redDark : C.faint, align: 'center' });
    });
    const A = L.ans;
    GP.rr(ctx, A.x, A.y - PH / 2, A.w, PH, 8, done ? { fill: C.okBg, stroke: C.ok, lw: 2 } : { fill: C.cell, stroke: C.ink, lw: 1.2 });
    GP.text(ctx, '答案 ' + (done ? neg(s.ans ?? -1) : '?'), A.x + A.w / 2, A.y + 1, { size: L.narrow ? 14 : 15, color: done ? C.okT : C.ink, align: 'center' });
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

init('vag', { k: 7 });
init('vae', { k: 6 });
})();
