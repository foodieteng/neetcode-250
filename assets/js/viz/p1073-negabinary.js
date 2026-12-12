/* ============================================================
   P1073 · Adding Two Negabinary Numbers — 逐位相加 + carry · viz(方格筆記本主題)
   每一欄是一位 k(最低位在右,和平常寫數字一樣),權重 (−2)^k:1, −2, 4, −8, 16 …
   迴圈每一圈分兩步:
     ① 算 s = carry + arr1[i] + arr2[j](i、j 用完就不加,和 code 一樣先檢查 i >= 0 再讀)
     ② 拆 s:這位權重 x、左邊一位權重 −2x,s·x = d·x + c·(−2x) → s = d − 2c
        d = s & 1(本位),carry = −(s >> 1)(C++ 的 >> 往下取整:−1 >> 1 = −1)
   迴圈之後:③ 去 leading zeros(size() > 1 才 pop,至少留一個)④ reverse(res 是低位在前)。
   steps[] 照使用者的程式逐圈模擬,畫面和說明都從同一份 steps[] 產生。

   兩個實例(同一支 JS):
     init('vag', 一般情況 [1,0,1] + [1,0,1](5 + 5)→ [1,1,1,1,0] = 10;兩圈只剩 carry)
     init('vae', edge case [1] + [1,1](1 + (−1))→ res [0,0] → pop 一個 → [0])

   響應式版面(不靠橫向捲動):
     寬版  BAND 1 左「逐位相加」表 / 右「這一位怎麼算」(每列對齊表格一列)→ 圖例 → BAND 2 階段列 + 答案
     窄版  階段列 + 答案 → 逐位相加表 → 這一位怎麼算 → 圖例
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

  // ── 工具 ──
  const fmt = v => (v < 0 ? '−' + (-v) : String(v));                 // U+2212 減號
  const par = v => (v < 0 ? '(' + fmt(v) + ')' : fmt(v));
  const vec = a => '[' + a.join(',') + ']';
  const cue = t => '<span class="gp-cue">' + t + '</span><br>';
  const nw = t => '<span class="gp-nw">' + t + '</span>';
  const W = k => Math.pow(-2, k);
  // 一串項相加的寫法:16 − 8 + 4 − 2
  const sumStr = vals => vals.map((v, q) => (q === 0 ? fmt(v) : (v < 0 ? ' − ' + (-v) : ' + ' + v))).join('');
  // 陣列(高位在前)換成十進位,回傳 { terms, val }
  const decOf = arr => { const t = []; let v = 0;
    arr.forEach((b, q) => { const k = arr.length - 1 - q; if (b) { t.push(W(k)); v += W(k); } }); return { terms: t, val: v }; };

  // ── 逐圈模擬(和 code 一模一樣的迴圈與短路順序)──
  const A = input.arr1, B = input.arr2, n = A.length, m = B.length;
  const dA = decOf(A), dB = decOf(B);
  const steps = [];
  const cin = [], sv = [], dv = [];                                   // 每一位:進來的 carry、s、本位
  let res = [];
  const popped = [];
  const snap = o => steps.push(Object.assign({ cin: cin.slice(), sv: sv.slice(), dv: dv.slice(), res: res.slice(), popped: popped.slice() }, o));

  let i = n - 1, j = m - 1, carry = 0, k = 0;
  cin[0] = 0;
  // 先用同一個迴圈數出總共跑幾圈(= 表格欄數)
  let P = 0;
  { let ii = i, jj = j, cc = 0;
    while (ii >= 0 || jj >= 0 || cc !== 0) { let s = cc; if (ii >= 0) s += A[ii--]; if (jj >= 0) s += B[jj--]; cc = -(s >> 1) | 0; P++; } }
  const sameIn = vec(A) === vec(B);
  const valText = (arr, d) => vec(arr) + (d.terms.length > 1 ? ':' + nw(sumStr(d.terms) + ' = <mark>' + fmt(d.val) + '</mark>') : ' = <mark>' + fmt(d.val) + '</mark>');
  snap({ phase: 0, ptr: { i, j, carry, mode: 'init' },
    text: cue('開始 · 位 k 的權重是 ' + nw('(−2)^k')) +
      (sameIn ? 'arr1 = arr2 = ' + valText(A, dA) : 'arr1 = ' + valText(A, dA) + ';arr2 = ' + valText(B, dB)) +
      '。i、j 從尾端(最低位)開始,' + nw('carry = 0') + '。' });

  let firstSplit = true;
  while (i >= 0 || j >= 0 || carry !== 0) {
    const c0 = carry, i0 = i, j0 = j, carryOnly = !(i >= 0 || j >= 0);
    let s = carry; const names = ['carry'], vals = [carry];
    let a = null, b = null, ia = null, jb = null;
    if (i >= 0) { ia = i; a = A[i--]; s += a; names.push('arr1[' + ia + ']'); vals.push(a); }
    if (j >= 0) { jb = j; b = B[j--]; s += b; names.push('arr2[' + jb + ']'); vals.push(b); }
    sv[k] = s;
    const read = [[2, k]]; if (a !== null) read.push([0, k]); if (b !== null) read.push([1, k]);
    let body;
    if (carryOnly) body = 'i、j 都 < 0,但 ' + nw('carry = ' + fmt(c0) + ' ≠ 0') + ',迴圈繼續:' + nw('s = carry = <mark>' + fmt(s) + '</mark>') + '。';
    else {
      body = (a === null ? 'i < 0,arr1 用完不加。' : '') + (b === null ? 'j < 0,arr2 用完不加。' : '') +
        nw('s = ' + names.join(' + ')) + ' ' + nw('= ' + sumStr(vals) + ' = <mark>' + fmt(s) + '</mark>') + '。';
    }
    snap({ phase: 0, cur: k, read, nw: [[3, k]], s, a, b, ia, jb, i0, j0, c0, carryOnly,
      ptr: { i: i0, j: j0, carry: c0, ia, jb, iA: i, jA: j, mode: 'a', carryOnly },
      sumPill: 's = ' + sumStr(vals) + ' = ' + fmt(s),
      text: cue('位 k = ' + k + ' · ① 算 s') + body });

    res.push(s & 1);                    // 本位:s 的奇偶
    carry = -(s >> 1) | 0;              // 高一位權重是 −2x,所以加負號(| 0 只是把 JS 的 −0 變成 0)
    dv[k] = s & 1;
    if (k + 1 < P) cin[k + 1] = carry;
    const d = s & 1, c = carry;
    let b2;
    if (firstSplit) {
      b2 = '這位權重 x,左邊一位是 −2x:' + nw('s·x = d·x + c·(−2x)') + ',所以 ' + nw('s = d − 2c') + '。' +
        nw('d = ' + s + ' & 1 = <mark>' + d + '</mark>') + ',' + nw('carry = −(' + s + ' >> 1) = <mark>' + fmt(c) + '</mark>') + ';驗算 ' + nw(s + ' = ' + d + ' − 2·' + par(c)) + '。';
    } else if (s < 0) {
      b2 = 'C++ 的 ' + nw(fmt(s) + ' >> 1 = ' + fmt(s >> 1)) + '(往下取整),所以 ' + nw('carry = <mark>' + fmt(c) + '</mark>') + ',' + nw('d = ' + fmt(s) + ' & 1 = <mark>' + d + '</mark>') +
        '。寫成 ' + nw(fmt(s) + ' / 2 = ' + fmt(Math.trunc(s / 2))) + ' 會把 carry 弄丟。';
    } else {
      b2 = nw('d = ' + s + ' & 1 = <mark>' + d + '</mark>') + ',' + nw('carry = −(' + s + ' >> 1) = <mark>' + fmt(c) + '</mark>') + ';驗算 ' + nw(s + ' = ' + d + ' − 2·' + par(c)) + '。';
    }
    const ends = !(i >= 0 || j >= 0 || carry !== 0);
    if (ends) b2 += 'i、j < 0 且 carry = 0,迴圈結束。';
    firstSplit = false;
    const nwCells = [[4, k]]; if (k + 1 < P) nwCells.push([2, k + 1]);
    const rd = [[3, k], ['w', k]]; if (k + 1 < P) rd.push(['w', k + 1]);
    snap({ phase: 1, cur: k, read: rd, nw: nwCells, s, d, c, ptr: { i, j, carry, mode: 'b' },
      checkPill: s + ' = ' + d + ' − 2·' + par(c),
      shiftPill: '−(' + fmt(s) + ' >> 1) = ' + fmt(c), andPill: fmt(s) + ' & 1 = ' + d,
      text: cue('位 k = ' + k + ' · ② 拆 ' + nw('s = ' + fmt(s))) + b2 });
    k++;
  }
  const RAW = res.slice();
  // ③ 去 leading zeros:while (res.size() > 1 && res.back() == 0) res.pop_back();
  let pops = 0;
  for (;;) {
    const len = res.length, c1 = len > 1, back = res[len - 1], c2 = c1 ? back === 0 : null;
    const top = len - 1;
    if (c1 && c2) {
      popped.push(top); res.pop(); pops++;
      snap({ phase: 2, post: 'trim', len, c1, c2, back, act: 'pop', read: [[4, top]], ptr: { i, j, carry, mode: 'end' },
        text: cue('③ 去 0 · ' + nw('size ' + len + ' > 1') + '、' + nw('back() = 0') + ' → pop') +
          '迴圈結束,' + nw('res = ' + vec(RAW)) + ',最高位多了一個 0,pop 掉剩 ' + nw(vec(res)) + '。不去 0 的寫法會回傳 <mark>' + vec(RAW) + '</mark>。' });
      continue;
    }
    let t;
    if (!c1) t = cue('③ 去 0 · ' + nw('size ' + len + ' > 1') + ' 不成立 → 停') +
      nw('size() > 1') + ' 先擋住,back() 不用看,留下一個 0。條件寫成 ' + nw('!res.empty()') + ' 會一直 pop,回傳 <mark>[]</mark>。';
    else t = cue('③ 去 0 · ' + nw('back() = ' + back) + ' 不是 0 → 不 pop') +
      '迴圈結束(i、j < 0,carry = 0)。res 最後一個是最高位,它是 ' + nw('<mark>' + back + '</mark>') + ',沒有 leading zero。';
    snap({ phase: 2, post: 'trim', len, c1, c2, back, act: 'stop', read: c1 ? [[4, top]] : [], ptr: { i, j, carry, mode: 'end' }, text: t });
    break;
  }
  const BEFORE = res.slice();
  res.reverse();
  const ANS = res.slice(), dR = decOf(ANS);
  snap({ phase: 3, post: 'rev', ptr: { i, j, carry, mode: 'end' },
    text: cue('④ reverse') + 'res 是低位在前,反轉成高位在前:' + nw(vec(BEFORE) + ' → <mark>' + vec(ANS) + '</mark>') + '。' });
  const decS = dR.terms.length ? sumStr(dR.terms) + ' = ' + fmt(dR.val) : vec(ANS) + ' = 0';
  const origS = fmt(dA.val) + ' + ' + par(dB.val) + ' = ' + fmt(dA.val + dB.val);
  snap({ phase: 3, post: 'done', done: true, ptr: { i, j, carry, mode: 'end' },
    text: cue('完成 · ' + nw('答案 ' + vec(ANS))) + '按權重加回十進位:' +
      (dR.terms.length ? nw(sumStr(dR.terms) + ' = <mark>' + fmt(dR.val) + '</mark>') : nw(vec(ANS) + ' = <mark>0</mark>')) +
      ',等於 ' + nw(origS) + ',答案對。' });
  const ANSWER = vec(ANS);
  // 標點後面接算式時給一個斷行點(算式本身不斷,手機上才不會整串撐出去)
  steps.forEach(o => { o.text = o.text.replace(/([,、;:。(])(<span class="gp-nw">)/g, '$1<wbr>$2'); });

  // ── 每一步的膠囊(畫圖和量寬共用)──
  const ST = {
    blue: { fill: C.blueBg, stroke: C.blue, color: C.blueT }, ok: { fill: C.okBg, stroke: C.ok, color: C.okT },
    no: { fill: C.noBg, stroke: C.no, color: C.noT }, plain: { fill: C.cell, stroke: C.line, color: C.ink },
    todo: { dash: [3, 3], color: C.faint }, read: { fill: C.marker, stroke: C.line, color: C.markerT }
  };
  const TAGS_LOOP = ['指標', 's', '本位 d', 'carry', 's=d−2c', 'res'];
  const TAGS_POST = ['指標', '去 0', '反轉', '十進位', '原本', 'res'];
  const tagsFor = s => (s.post ? TAGS_POST : TAGS_LOOP);
  // 回傳 5 列膠囊(res 那列另外畫方塊)
  // 精簡版(窄螢幕):去掉 ✓,也拿掉 =、→、+ 兩邊的空格(等寬字的空格很寬;三種一起拿掉,間距才一致)
  function pillsFor(s, compact) {
    const rows = pillsForRaw(s, compact);
    if (!compact) return rows;
    return rows.map(row => row.map(p => Object.assign({}, p, { t: p.t.replace(/ ?(=|→|\+) ?/g, '$1') })));
  }
  function pillsForRaw(s, compact) {
    const ok = t => (compact ? t : t + ' ✓'), no = t => t;   // 紅色本身就表示「不成立」
    const p = s.ptr, rows = [];
    // 指標列:i / j / carry,顏色 = while 條件那一項成立(綠)/ 不成立(紅);藍 = 這一步改變
    if (p.mode === 'init') rows.push([{ t: 'i = ' + fmt(p.i), o: ST.plain }, { t: 'j = ' + fmt(p.j), o: ST.plain }, { t: 'carry = 0', o: ST.plain }]);
    else if (p.mode === 'a') rows.push([
      p.ia !== null ? { t: 'i: ' + p.i + ' → ' + fmt(p.iA), o: ST.blue } : { t: no('i = ' + fmt(p.i)), o: ST.no },
      p.jb !== null ? { t: 'j: ' + p.j + ' → ' + fmt(p.jA), o: ST.blue } : { t: no('j = ' + fmt(p.j)), o: ST.no },
      p.carryOnly ? { t: ok('carry = ' + fmt(p.carry)), o: ST.ok } : { t: 'carry = ' + fmt(p.carry), o: ST.plain }]);
    else if (p.mode === 'b') rows.push([{ t: 'i = ' + fmt(p.i), o: ST.plain }, { t: 'j = ' + fmt(p.j), o: ST.plain }, { t: 'carry = ' + fmt(p.carry), o: ST.blue }]);
    else rows.push([{ t: no('i = ' + fmt(p.i)), o: ST.no }, { t: no('j = ' + fmt(p.j)), o: ST.no }, { t: no('carry = 0'), o: ST.no }]);
    if (!s.post) {
      if (s.phase === 0 && s.cur === undefined) {
        rows.push([{ t: 's = ?', o: ST.todo }], [{ t: 's & 1 = ?', o: ST.todo }], [{ t: '−(s >> 1) = ?', o: ST.todo }], [{ t: '?', o: ST.todo }]);
      } else if (s.phase === 0) {
        rows.push([{ t: s.sumPill, o: ST.blue }], [{ t: 's & 1 = ?', o: ST.todo }], [{ t: '−(s >> 1) = ?', o: ST.todo }], [{ t: '?', o: ST.todo }]);
      } else {
        rows.push([{ t: 's = ' + fmt(s.s), o: ST.read }], [{ t: s.andPill, o: ST.blue }], [{ t: s.shiftPill, o: ST.blue }], [{ t: ok(s.checkPill), o: ST.ok }]);
      }
      return rows;
    }
    if (s.post === 'trim') {
      const r = [{ t: (s.c1 ? ok : no)('size ' + s.len + ' > 1'), o: s.c1 ? ST.ok : ST.no }];
      r.push(s.c1 ? { t: (s.c2 ? ok : no)('back() = ' + s.back), o: s.c2 ? ST.ok : ST.no } : { t: 'back() 不看', o: ST.todo });
      r.push(s.act === 'pop' ? { t: '→ pop', o: ST.blue } : { t: '→ 停', o: ST.plain });
      rows.push(r, [{ t: 'reverse ?', o: ST.todo }], [{ t: '?', o: ST.todo }], [{ t: '?', o: ST.todo }]);
    } else {
      const done = s.post === 'done';
      rows.push([{ t: pops ? 'pop 了 ' + pops + ' 個' : '沒有 pop', o: ST.plain }],
        [{ t: vec(BEFORE) + ' → ' + vec(ANS), o: done ? ST.plain : ST.blue }],
        [{ t: done ? decS : '?', o: done ? ST.ok : ST.todo }],
        [{ t: done ? ok(origS) : '?', o: done ? ST.ok : ST.todo }]);
    }
    return rows;
  }
  const resNote = s => (s.post === 'rev' || s.post === 'done' ? '高位在前' : '低位在前');

  const LEGEND = [['cur', '藍框=現在這一位', '藍框=現在'], ['read', '黃=讀到 / 用到', '黃=讀'], ['new', '藍底=這一步算出', '藍=新值'],
                  ['cond', '綠/紅=成立/不成立', '綠/紅=成立/否'], ['todo', '虛線=沒有這一位 / 還沒算', '虛線=沒有'],
                  ['pop', '紅叉=pop 掉', '叉=pop'], ['fin', '綠格=答案的位', '綠=答案'], ['ph', '紅框=現在的階段', '紅=階段']];
  const legendSW = key => (key === 'cond' ? 30 : 18);
  const PH_LONG = ['① 算 s', '② 拆成本位+carry', '③ 去 leading 0', '④ reverse'], PH_SHORT = ['① 算 s', '② 拆 s', '③ 去 0', '④ 反轉'], PH_TINY = ['算 s', '拆 s', '去 0', '反轉'];
  const Q_SAMPLE = '位 k = ' + (P - 1) + ' · 第 ' + P + ' / ' + P + ' 圈';
  const ROWTAGS = ['arr1', 'arr2', 'carry', 's', '本位 d'];
  const PH = 34, RG = 6;
  let CG = 10;                                   // 欄距;窄版放不下時縮成 6

  function layout(w) {
    const L = {};
    L.PAD = w < 420 ? 10 : (w < 760 ? 12 : 24);
    L.small = w < 420;
    L.pSize = L.small ? 13 : 14; L.pGap = L.small ? 7 : 9;
    L.BOX = L.small ? 26 : 28; L.BG = 8; L.BH = 26;
    ctx.font = GP.font(13);
    const noteW = Math.max(ctx.measureText('低位在前').width, ctx.measureText('高位在前').width);
    const resW = P * (L.BOX + L.BG) - L.BG + 10 + noteW;
    const widest = compact => { let mx = resW;
      steps.forEach(s => pillsFor(s, compact).forEach(row => {
        mx = Math.max(mx, row.reduce((sum, p) => sum + GP.pillW(ctx, p.t, L.pSize), 0) + L.pGap * (row.length - 1));
      })); return mx; };
    ctx.font = GP.font(L.small ? 13 : 14);
    const tagText = Math.max(...TAGS_LOOP.concat(TAGS_POST).map(t => ctx.measureText(t).width));
    L.tagW = Math.ceil(tagText) + 12;
    ctx.font = GP.font(13);
    L.LH = Math.ceil(Math.max(...ROWTAGS.concat(['權重', 'k']).map(t => ctx.measureText(t).width))) + 14;
    CG = 10;
    const TW = c => P * (c + CG) - CG, GX = c => (c >= 40 ? 36 : 28);
    const avail = w - 2 * L.PAD;
    let maxRow = widest(false); L.compact = false;
    const band1 = c => L.LH + TW(c) + GX(c) + L.tagW + maxRow;
    let wideCell = [42, 40, 38, 36].find(c => avail >= band1(c));
    if (!wideCell) { maxRow = widest(true); L.compact = true; wideCell = [42, 40, 38, 36].find(c => avail >= band1(c)); }
    if (!wideCell) { maxRow = widest(false); L.compact = false; if (L.tagW + maxRow > avail) { L.compact = true; maxRow = widest(true); } }
    L.narrow = !wideCell;
    // 窄版還是放不下最寬的膠囊列(等寬字比較寬):膠囊字級往下縮,最小 11px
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
      const fitCell = () => Math.floor((L.contentW - 12 - L.LH + CG) / P) - CG;   // 12 = 藍框左右各凸出 6px
      if (fitCell() < 32) CG = 6;
      L.cell = Math.max(26, Math.min(42, fitCell()));
      L.gx = L.ox + (L.contentW - (L.LH + TW(L.cell))) / 2 + L.LH; L.titleX = Math.min(L.gx - L.LH, L.ox + L.contentW / 2 - 80);
      L.titleX = Math.max(L.ox, L.titleX);
      L.inlineTags = L.tagW + maxRow <= L.contentW;
      const blockW = L.inlineTags ? L.tagW + maxRow : Math.max(tagText, maxRow);
      L.RX = L.ox + Math.max(0, (L.contentW - blockW) / 2);
    }
    L.pitch = L.cell + RG; L.TW = TW(L.cell); L.TH = 5 * L.pitch - RG;
    L.vSize = L.cell >= 38 ? 16 : 15;

    // ── BAND 2:階段列 + 答案(寬版在最下面,窄版搬到最上面)──
    ctx.font = GP.font(15); const headW = ctx.measureText('現在在哪一步').width;
    ctx.font = GP.font(14); const qW = ctx.measureText(Q_SAMPLE).width;
    const qSame = headW + 16 + qW <= L.contentW;
    ctx.font = GP.font(14); const ansTextW = Math.max(ctx.measureText('答案 ?').width, ctx.measureText('答案 ' + ANSWER).width) + 24;
    function band2(y0) {
      L.B2_Y = y0;
      if (!L.narrow) {
        L.qText = qSame ? { x: L.ox + L.contentW, y: y0, align: 'right' } : { x: L.ox, y: y0 + 30, align: 'left' };
        const top = qSame ? y0 + 42 : y0 + 72;
        const ansW = Math.max(L.contentW >= 520 ? 140 : 120, ansTextW), bw = (L.contentW - ansW - 14 - 3 * 8) / 4;
        ctx.font = GP.font(14); L.phaseShort = Math.max(...PH_LONG.map(t => ctx.measureText(t).width)) + 16 > bw;
        L.phase = [0, 1, 2, 3].map(q => ({ x: L.ox + q * (bw + 8), y: top, w: bw }));
        L.ans = { x: L.ox + L.contentW - ansW, y: top, w: ansW };
        return top + PH / 2;
      }
      const ansSame = headW + 12 + ansTextW <= L.contentW;
      L.ansSize = 14; L.noHead = !ansSame;
      L.ans = ansSame ? { x: L.ox + L.contentW - ansTextW, y: y0, w: ansTextW } : { x: L.ox, y: y0, w: L.contentW };
      const py = y0 + 44, bw = (L.contentW - 3 * 6) / 4;
      L.phaseShort = true;
      ctx.font = GP.font(14);
      if (Math.max(...PH_SHORT.map(t => ctx.measureText(t).width)) + 16 > bw) { L.phaseTiny = true; L.phSize = 13; }
      L.phase = [0, 1, 2, 3].map(q => ({ x: L.ox + q * (bw + 6), y: py, w: bw }));
      L.qText = { x: L.ox, y: py + 36, align: 'left' };
      return py + 44;
    }
    let y0 = 20;
    if (L.narrow) y0 = band2(24) + 36;
    L.HEAD_Y = y0; L.IDX_Y = y0 + 32; L.W_Y = L.IDX_Y + 26; L.GY = L.W_Y + 12 + 14;
    const gridBottom = L.GY + L.TH, rowC = r => L.GY + r * L.pitch + L.cell / 2;
    L.rowC = rowC;
    if (!L.narrow) {
      L.panelTitleY = L.HEAD_Y;
      L.rowY = [L.W_Y, rowC(0), rowC(1), rowC(2), rowC(3)].map(y => ({ tag: y, pill: y }));
      L.resY = { tag: rowC(4), pill: rowC(4) };
      L.panelBottom = Math.max(gridBottom, L.resY.pill + L.BH / 2);
    } else {
      L.panelTitleY = gridBottom + 34;
      let y = L.panelTitleY + 34;
      const rowH = L.small ? 34 : 38;
      const next = () => { if (L.inlineTags) { const o = { tag: y, pill: y }; y += rowH; return o; } const o = { tag: y, pill: y + 30 }; y += 66; return o; };
      L.rowY = [0, 1, 2, 3, 4].map(next);
      L.resY = next();
      L.panelBottom = L.resY.pill + L.BH / 2;
    }
    // 圖例:最少行數 → DP 讓最寬那行最窄,每行置中
    L.legendIdx = L.contentW < 380 ? 2 : 1;
    ctx.font = GP.font(13);
    const iw = LEGEND.map(it => legendSW(it[0]) + 6 + ctx.measureText(it[L.legendIdx]).width);
    const wrap = lim => { const rows = []; let cur = [], cw = 0;
      iw.forEach((wd, q) => { const need = cur.length ? cw + 14 + wd : wd;
        if (cur.length && need > lim) { rows.push(cur); cur = [q]; cw = wd; } else { cur.push(q); cw = need; } });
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

  function drawLegend() {
    L.legendRows.forEach((row, ri) => {
      let x = L.ox + (L.contentW - row.w) / 2; const y = L.LEGEND_Y + ri * 26;
      row.items.forEach(q => {
        const key = LEGEND[q][0], t = LEGEND[q][L.legendIdx];
        if (key === 'cur') GP.rr(ctx, x + 1, y - 7, 16, 16, 3, { stroke: C.blue, lw: 2.4 });
        if (key === 'read') GP.rr(ctx, x, y - 8, 18, 16, 3, { fill: C.marker, stroke: C.line });
        if (key === 'new') GP.rr(ctx, x, y - 8, 18, 16, 3, { fill: C.blueBg, stroke: C.blue });
        if (key === 'cond') { GP.rr(ctx, x, y - 8, 14, 16, 7, { fill: C.okBg, stroke: C.ok }); GP.rr(ctx, x + 16, y - 8, 14, 16, 7, { fill: C.noBg, stroke: C.no }); }
        if (key === 'todo') GP.rr(ctx, x, y - 8, 18, 16, 3, { stroke: C.line, dash: [3, 2] });
        if (key === 'pop') GP.cross(ctx, x + 9, y, 5);
        if (key === 'fin') GP.rr(ctx, x, y - 8, 18, 16, 3, { fill: C.okBg, stroke: C.ok });
        if (key === 'ph') GP.rr(ctx, x, y - 8, 18, 16, 8, { fill: C.redBg, stroke: C.red, lw: 2 });
        GP.text(ctx, t, x + legendSW(key) + 6, y + 1, { size: 13, color: C.dim });
        x += L.legendW[q] + 14;
      });
    });
  }

  function draw() {
    const w = fit(), s = steps[step];
    GP.clear(ctx, w, L.H);
    const { gx, GY, cell, pitch } = L, colX = kk => gx + (P - 1 - kk) * (cell + CG);

    // BAND 1 · 逐位相加表(最低位在右)
    GP.title(ctx, '逐位相加 · 低位在右', L.titleX, L.HEAD_Y);
    const tagX = gx - L.LH;
    GP.text(ctx, 'k', tagX, L.IDX_Y, { size: 13, color: C.faint });
    GP.text(ctx, '權重', tagX, L.W_Y, { size: 13, color: C.dim });
    ROWTAGS.forEach((t, r) => GP.text(ctx, t, tagX, L.rowC(r), { size: 13, color: C.dim }));
    const digit = (arr, kk) => (kk < arr.length ? arr[arr.length - 1 - kk] : null);
    for (let kk = 0; kk < P; kk++) {
      const x = colX(kk);
      GP.text(ctx, String(kk), x + cell / 2, L.IDX_Y, { size: 12, color: C.faint, align: 'center' });
      const used = has(s.read, 'w', kk);
      GP.rr(ctx, x, L.W_Y - 12, cell, 24, 6, { fill: used ? C.marker : null, stroke: C.line });
      GP.text(ctx, fmt(W(kk)), x + cell / 2, L.W_Y + 1, { size: 14, color: used ? C.markerT : C.dim, align: 'center' });
      const vals = [digit(A, kk), digit(B, kk), s.cin[kk], s.sv[kk], s.dv[kk]];
      vals.forEach((v, r) => {
        const y = GY + r * pitch;
        if (v === undefined || v === null) { GP.rr(ctx, x, y, cell, cell, 6, { stroke: C.line, dash: [4, 3] }); return; }
        const isNew = has(s.nw, r, kk), isRead = has(s.read, r, kk);
        const pop = r === 4 && s.popped.includes(kk);
        const fin = s.done && r === 4 && !pop;
        const fill = isNew ? C.blueBg : isRead ? C.marker : fin ? C.okBg : C.cell;
        GP.rr(ctx, x, y, cell, cell, 6, { fill, stroke: isNew ? C.blue : fin ? C.ok : C.line, lw: isNew ? 1.5 : 1 });
        const col = pop ? C.faint : isNew ? C.blueT : isRead ? C.markerT : fin ? C.okT : C.ink;
        GP.text(ctx, fmt(v), x + cell / 2, y + cell / 2 + 1, { size: L.vSize, color: col, align: 'center' });
        if (pop) GP.cross(ctx, x + cell / 2, y + cell / 2, Math.min(11, cell / 2 - 8));
      });
    }
    if (s.cur !== undefined) GP.rr(ctx, colX(s.cur) - 4.5, GY - 4.5, cell + 9, L.TH + 9, 9, { stroke: C.blue, lw: 3 });

    // 這一位怎麼算
    GP.title(ctx, s.post ? '迴圈結束 · 收尾' : '這一位怎麼算', L.RX, L.panelTitleY);
    const rows = pillsFor(s, L.compact), tags = tagsFor(s);
    rows.forEach((row, q) => {
      const yy = L.rowY[q];
      GP.text(ctx, tags[q], L.RX, yy.tag, { size: L.small ? 13 : 14, color: C.dim });
      let x = L.RX + (L.inlineTags ? L.tagW : 0);
      row.forEach(p => { x += GP.pill(ctx, x, yy.pill, p.t, Object.assign({ size: L.pSize }, p.o)) + L.pGap; });
    });
    // res 陣列(vector 本身的順序)
    const ry = L.resY;
    GP.text(ctx, 'res', L.RX, ry.tag, { size: L.small ? 13 : 14, color: C.dim });
    let bx = L.RX + (L.inlineTags ? L.tagW : 0);
    const arr = s.res.slice();
    const popNow = s.act === 'pop';
    if (popNow) arr.push(0);                       // pop 的那一步:被 pop 的 0 打 ✕ 留著給你看
    if (!arr.length) { GP.rr(ctx, bx, ry.pill - L.BH / 2, L.BOX, L.BH, 6, { stroke: C.line, dash: [4, 3] }); bx += L.BOX + L.BG; }
    arr.forEach((v, q) => {
      const isPop = popNow && q === arr.length - 1;
      const isNew = s.phase === 1 && q === arr.length - 1;
      const isRead = !isPop && s.post === 'trim' && s.act === 'stop' && s.c1 && q === arr.length - 1;
      const fin = s.done;
      const o = isNew ? { fill: C.blueBg, stroke: C.blue, lw: 1.5 } : isRead ? { fill: C.marker, stroke: C.line } : fin ? { fill: C.okBg, stroke: C.ok } : { fill: C.cell, stroke: C.line };
      GP.rr(ctx, bx, ry.pill - L.BH / 2, L.BOX, L.BH, 6, o);
      GP.text(ctx, String(v), bx + L.BOX / 2, ry.pill + 1, { size: 15, color: isPop ? C.faint : isNew ? C.blueT : isRead ? C.markerT : fin ? C.okT : C.ink, align: 'center' });
      if (isPop) GP.cross(ctx, bx + L.BOX / 2, ry.pill, 8);
      bx += L.BOX + L.BG;
    });
    GP.text(ctx, resNote(s), bx + 2, ry.pill + 1, { size: 13, color: C.faint });

    drawLegend();

    // BAND 2 · 階段 + 答案
    if (!L.noHead) GP.title(ctx, '現在在哪一步', L.ox, L.B2_Y);
    const qs = s.cur !== undefined ? '位 k = ' + s.cur + ' · 第 ' + (s.cur + 1) + ' / ' + P + ' 圈' : (s.post ? '迴圈結束 · 收尾' : '還沒開始');
    GP.text(ctx, qs, L.qText.x, L.qText.y, { size: 14, color: s.cur !== undefined ? C.blue : C.faint, align: L.qText.align });
    (L.phaseTiny ? PH_TINY : L.phaseShort ? PH_SHORT : PH_LONG).forEach((lab, q) => {
      const p = L.phase[q], act = s.phase === q;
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


// A · 一般情況(5 + 5 = 10,兩圈只剩 carry) · B · Edge case(1 + (−1) = 0,去 0 只留一個)
init('vag', {arr1:[1,0,1], arr2:[1,0,1]}); init('vae', {arr1:[1], arr2:[1,1]});
