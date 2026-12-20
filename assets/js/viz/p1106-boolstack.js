/* ============================================================
   P1106 · Parsing A Boolean Expression — Stack · viz(方格筆記本主題)
   使用者的解法:從左到右讀 expression,
     ',' 或 '(' → continue(跳過)
     其他不是 ')' 的字元(t / f / & / | / !)→ push
     ')' → hasT = hasF = false(每個 ')' 重新宣告);top 是 t/f 就一直 pop 並記下 hasT / hasF;
           再 pop 運算子 op,push 結果:& → hasF ? f : t,| → hasT ? t : f,! → hasT ? f : t
   最後 return st.top() == 't'。
   steps[] 照程式逐字元模擬:每個字元一步,')' 拆成兩步(② pop 值 → ③ pop 運算子、push 結果),
   第 0 步是空 stack,最後一步是 return。畫面和說明都從同一份 steps[] 產生。

   兩個實例(同一支 JS):
     init('vag', '|(&(t,f,t),!(t))')   一般情況 → false
     init('vae', '&(t,!(f))')           edge case → true(外層 ')' pop 的 t 是內層 !(f) 的結果;
                                         ! 忘了取反 → false;hasT/hasF 不重設 → false)

   響應式版面(不靠橫向捲動):
     寬版  expression 一列 → 左 stack(底 → 頂)/ 右「這一步怎麼算」→ 圖例 → 階段列 + 答案
     窄版  階段列 + 答案 → expression(太窄時折成兩列)→ stack → 這一步怎麼算 → 圖例
   canvas 高度由 layout(w) 算出(只看寬度,不看步驟);說明區高度用 GP.lockLabel 鎖住。
   依賴:_gridpaper.js(window.GP)
   ============================================================ */
function init(prefix, expr) {
  const canvas = document.getElementById(prefix + '-canvas');
  if (!canvas || !window.GP) return;
  const GP = window.GP, C = GP.C, ctx = canvas.getContext('2d');
  const $ = id => document.getElementById(prefix + '-' + id);
  const stepEl = $('step'), labelEl = $('label');
  const bPrev = $('prev'), bNext = $('next'), bPlay = $('play'), bReset = $('reset');

  const n = expr.length, isEdge = prefix.slice(-1) === 'e';
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const cue = t => '<span class="gp-cue">' + t + '</span><br>';
  const nw = t => '<span class="gp-nw">' + t + '</span>';
  const mk = t => '<mark>' + t + '</mark>';
  const q = c => "'" + c + "'";
  const B = v => (v ? 'true' : 'false');

  // ── 使用者的程式 + 兩種錯誤寫法(只用在 edge case 的說明;結果由程式算出來,和 fact sheet 一致)──
  function run(variant) {               // variant: '' 正確 / 'noNeg' ! 忘了取反 / 'noReset' hasT、hasF 不重設
    const st = []; let hasT = false, hasF = false;
    for (const c of expr) {
      if (c === ',' || c === '(') continue;
      if (c !== ')') { st.push(c); continue; }
      if (variant !== 'noReset') { hasT = false; hasF = false; }
      while (st[st.length - 1] === 't' || st[st.length - 1] === 'f') { if (st[st.length - 1] === 't') hasT = true; else hasF = true; st.pop(); }
      const op = st.pop();
      if (op === '&') st.push(hasF ? 'f' : 't');
      if (op === '|') st.push(hasT ? 't' : 'f');
      if (op === '!') st.push(variant === 'noNeg' ? (hasT ? 't' : 'f') : (hasT ? 'f' : 't'));
    }
    return st[st.length - 1] === 't';
  }
  const wrong = { noNeg: run('noNeg'), noReset: run('noReset') };

  // ── 逐步模擬(和 code 一模一樣的迴圈;stack 裡每格記下它是從 expression 哪一段來的)──
  const steps = [];
  const st = [];                        // { ch, a, b }:expression[a..b] 算出來的
  let pushes = 0, pops = 0, maxSize = 0;
  const cp = () => st.map(e => Object.assign({}, e));
  const show = arr => '[' + arr.map(e => e.ch).join(' ') + ']';
  const src = e => expr.slice(e.a, e.b + 1);
  const RULE = { '&': 'hasF ? f : t', '|': 'hasT ? t : f', '!': 'hasT ? f : t' };
  steps.push({ phase: -1, i: -1, stack: [], text: cue('開始 · stack 是空的') + '從左到右讀 ' + n + ' 個字元:' + nw("',' 和 '('") +
    ' 跳過,t / f / 運算子 push,讀到 ' + nw("')'") + ' 才把一個子式算成 t 或 f。' });
  let lastRes = null;
  for (let i = 0; i < n; i++) {
    const c = expr[i];
    if (c === ',' || c === '(') {
      const why = c === '(' ? nw("'('") + ' 不用存:運算子已經在 stack 裡,它就是這個子式的起點。'
                            : nw("','") + ' 只是分隔子式,不用存。';
      steps.push({ phase: 0, i, c, stack: cp(), text: cue(nw('i = ' + i + ' · ' + q(c)) + ' · 跳過') + why + 'continue,stack 不變 ' + nw(esc(show(st))) + '。' });
      continue;
    }
    if (c !== ')') {
      st.push({ ch: c, a: i, b: i }); pushes++; maxSize = Math.max(maxSize, st.length);
      const what = (c === 't' || c === 'f') ? '值 ' + c + ' push,等它的 ' + nw("')'") + ' 來收。'
                                            : '運算子 ' + esc(c) + ' push,等它的 ' + nw("')'") + ' 再算。';
      steps.push({ phase: 1, i, c, stack: cp(), text: cue(nw('i = ' + i + ' · ' + esc(q(c))) + ' · ① push') + what + 'stack ' + nw(esc(show(st))) + '(底 → 頂)。' });
      continue;
    }
    // ')':① 重設 + pop 值
    const before = cp();
    let hasT = false, hasF = false; const popped = [];
    while (st[st.length - 1].ch === 't' || st[st.length - 1].ch === 'f') {
      const e = st.pop(); pops++; popped.push(e);
      if (e.ch === 't') hasT = true; if (e.ch === 'f') hasF = true;
    }
    const opE = st[st.length - 1], spanA = opE.a;
    const pv = popped.map(e => e.ch).join(', ');
    const fromRes = popped.filter(e => e.a !== e.b);
    let t2 = '先把 ' + nw('hasT = hasF = false') + '(每個 ' + nw("')'") + ' 重新宣告)。top 是 t/f 就 pop:pop ' + mk(pv) + ' → ' +
      nw('hasT = ' + B(hasT)) + '、' + nw('hasF = ' + B(hasF)) + '。top 變成 ' + nw(esc(opE.ch)) + ',不是 t/f,while 停。';
    let c2 = nw('i = ' + i + " · ')'") + ' · ② pop 值';
    if (isEdge && fromRes.length) {
      const e = fromRes[0], other = popped.filter(x => x !== e);
      c2 = nw('i = ' + i + " · 外層 ')'") + ' · hasT/hasF 重設';
      t2 = '進這個 ' + nw("')'") + ' 時 ' + nw('hasT = hasF = false') + ' 重新宣告(上一個 ' + nw("')'") + ' 留下的 ' + nw('hasF = true') + ' 不算)。pop ' + mk(pv) + ':第一個 ' + e.ch +
        ' 是內層 ' + nw(esc(src(e))) + ' 算完 push 回來的結果' + (other.length ? ',' + other.map(x => '第二個是 ' + nw('i = ' + x.a) + ' 的 ' + x.ch).join('、') : '') +
        ' → ' + nw('hasT = ' + B(hasT)) + '、' + nw('hasF = ' + B(hasF)) + '。';
    }
    steps.push({ phase: 2, i, c, stack: before, keep: st.length, popped, hasT, hasF, op: opE.ch, span: [spanA, i], text: cue(c2) + t2 });
    // ③ pop 運算子、push 結果
    const op = st.pop().ch; pops++;
    let res = null;
    if (op === '&') res = hasF ? 'f' : 't';
    if (op === '|') res = hasT ? 't' : 'f';
    if (op === '!') res = hasT ? 'f' : 't';
    st.push({ ch: res, a: spanA, b: i }); pushes++; lastRes = res;
    const why = op === '&' ? '&amp; 只要有一個 f 就是 f:' + nw('hasF = ' + B(hasF))
              : op === '|' ? '| 只要有一個 t 就是 t:' + nw('hasT = ' + B(hasT))
              : '! 把唯一的值取反:' + nw('hasT = ' + B(hasT));
    let t3 = 'pop 運算子 ' + nw(esc(op)) + '。' + why + ' → push ' + mk(res) + '。stack ' + nw(esc(show(st))) + '。';
    let c3 = nw('i = ' + i + " · ')'") + ' · ③ 套 ' + esc(op);
    if (isEdge && op === '!') t3 += '這個 ' + res + ' 等一下會被外層 ' + nw("')'") + ' 當成普通的值 pop。';
    if (isEdge && i === n - 1) {
      c3 = nw('i = ' + i + ' · ③ 套 ' + esc(op) + ' · 沒有 f');
      t3 = 'pop 運算子 ' + nw(esc(op)) + ',' + nw('hasF = ' + B(hasF)) + ' → push ' + mk(res) + '。錯誤寫法在這裡出錯:! 忘了取反 → 內層 push f,這裡得 ' + mk(B(wrong.noNeg)) +
        ';hasT/hasF 沒重設 → 帶著 ' + nw('hasF = true') + ',這裡也得 ' + mk(B(wrong.noReset)) + '。';
    }
    steps.push({ phase: 3, i, c, stack: cp(), popped, hasT, hasF, op, res, span: [spanA, i], text: cue(c3) + t3 });
  }
  const top = st[st.length - 1].ch, ANSWER = top === 't';
  let fin = '讀完了,stack 剩 ' + nw(esc(show(st))) + '。' + nw(q(top) + " == 't'") + (ANSWER ? ' 成立' : ' 不成立') + ' → 回傳 ' + mk(B(ANSWER)) + '。共 push ' + pushes + ' 次、pop ' + pops + ' 次。';
  if (isEdge) fin = '讀完了,stack 剩 ' + nw(esc(show(st))) + ' → 回傳 ' + mk(B(ANSWER)) + '。! 忘了取反得 ' + B(wrong.noNeg) + ',hasT/hasF 沒重設也得 ' + B(wrong.noReset) + '。';
  steps.push({ phase: 4, i: n, stack: cp(), done: true, text: cue('④ return ' + nw("st.top() == 't'")) + fin });
  const SLOTS = maxSize;

  // ── 每一步的膠囊(畫圖和量寬共用)──
  const PH = 34;
  const OK = { fill: C.okBg, stroke: C.ok, color: C.okT }, NO = { fill: C.noBg, stroke: C.no, color: C.noT };
  const BLUE = { fill: C.blueBg, stroke: C.blue, color: C.blueT }, PLAIN = {}, DASH = { dash: [3, 3], color: C.faint };
  const YEL = { fill: C.marker, stroke: C.line, color: C.markerT }, TOP = { stroke: C.line2, lw: 2 };
  const TF = ch => (ch === 't' ? OK : NO);
  const TAGS = ['讀到', 'pop', 'hasT', 'hasF', '結果'];
  const ROWS = [0, 1, 2, 3, 4];
  const popTxt = e => (e.a === e.b ? e.ch : e.ch + ' ← ' + src(e));
  function pillsFor(s) {
    const read = s.phase >= 0 && s.phase <= 3 ? [{ t: 'c = ' + q(s.c), o: BLUE }] : [];
    const off = t => [{ t, o: DASH }];
    if (s.phase === -1) return [off('還沒讀'), off('還沒 pop'), off('只在 ) 裡宣告'), off('只在 ) 裡宣告'), off('還沒有結果')];
    if (s.phase === 0) return [read.concat({ t: '跳過', o: PLAIN }), off('沒有 pop'), off('用不到'), off('用不到'), off('stack 不變')];
    if (s.phase === 1) return [read.concat({ t: 'push ' + s.c, o: PLAIN }), off('沒有 pop'), off('用不到'), off('用不到'), off('stack 多一格')];
    const hv = (v, chg) => chg ? [{ t: 'false' + (v ? ' → true' : ''), o: v ? BLUE : PLAIN }] : [{ t: B(v), o: PLAIN }];
    if (s.phase === 2) return [read.concat({ t: '收一個子式', o: PLAIN }),
      s.popped.map(e => ({ t: popTxt(e), o: YEL })), hv(s.hasT, true), hv(s.hasF, true),
      [{ t: 'top = ' + s.op + ' · while 停', o: TOP }]];
    if (s.phase === 3) return [read.concat({ t: '收一個子式', o: PLAIN }),
      s.popped.map(e => ({ t: popTxt(e), o: PLAIN })), hv(s.hasT, false), hv(s.hasF, false),
      [{ t: 'op = ' + s.op, o: PLAIN }, { t: RULE[s.op] + ' → ' + s.res, o: TF(s.res) }]];
    return [[{ t: '讀完 ' + n + ' 個字元', o: PLAIN }], off('不再 pop'), off('用不到'), off('用不到'),
      [{ t: 'top = ' + q(top), o: PLAIN }, { t: "== 't' → " + B(ANSWER), o: ANSWER ? OK : NO }]];
  }
  const LEGEND = [['cur', '藍框=這一步讀的字元、新 push 的', '藍框=讀/新 push'], ['skip', '淡字=, ( 一律跳過', '淡字=跳過'],
                  ['pop', '黃底=這個 ) 收掉的子式、pop 出的值', '黃=收掉/pop'], ['top', '深框=while 停下時的 top(運算子)', '深框=運算子'],
                  ['tf', '綠/紅=t / f', '綠t/紅f'], ['chg', '藍底=這一步改變的', '藍底=改變'],
                  ['dash', '虛線=空格、這一步用不到', '虛線=空/用不到'], ['act', '紅框=現在在哪一步', '紅=現在']];
  const legendSW = key => (key === 'tf' ? 30 : 18);
  const PH_LONG = ['跳過 , (', '① push', '② pop 值', '③ 套運算子', '④ return'], PH_SHORT = ['跳過', '① push', '② pop', '③ 套用', '④ 回傳'],
        PH_TINY = ['跳過', 'push', 'pop', '套用', '回傳'];
  const NPH = 5;
  const qOf = s => (s.phase >= 0 && s.phase <= 3) ? '讀 i = ' + s.i + ' / ' + (n - 1) + ' · ' + q(s.c) : s.done ? '全部讀完' : '還沒開始讀';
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
    const expW = (c, k) => k * (c + L.gap) - L.gap;
    const stkW = c => baseW + SLOTS * (c + L.gap) - L.gap, GX = 36;
    const side = c => stkW(c) + GX + L.tagW + maxRow;
    const wideCell = [42, 40, 38, 36].find(c => avail >= expW(c, n) && avail >= side(c));
    L.narrow = !wideCell;
    const maxPill = () => Math.max(...allRows().flat().map(p => GP.pillW(ctx, p.t, L.pSize)));
    while (L.narrow && maxPill() > avail && L.pSize > 11) { L.pSize--; L.pGap = Math.min(L.pGap, 6); }
    if (L.narrow) maxRow = Math.max(...allRows().map(rowW));
    if (!L.narrow) {
      L.cell = wideCell; L.perRow = n;
      L.contentW = Math.min(avail, Math.max(expW(L.cell, n), side(L.cell), 680));
      L.ox = (w - L.contentW) / 2;
      L.expX = L.ox + (L.contentW - expW(L.cell, n)) / 2;
      const bx = L.ox + (L.contentW - side(L.cell)) / 2;
      L.stkX = bx; L.RX = bx + stkW(L.cell) + GX;
      L.inlineTags = true;
    } else {
      L.contentW = avail; L.ox = L.PAD;
      const fitCell = k => Math.floor((L.contentW + L.gap) / k) - L.gap;
      // 一列放得下(格子 ≥ 28)就一列;不然折成最少列數,每列格數平均分(例:16 格 → 8 + 8 或 6 + 6 + 4)
      let k = n; while (k > 1 && fitCell(k) < 28) k--;
      L.perRow = Math.ceil(n / Math.ceil(n / k));
      L.cell = Math.max(20, Math.min(42, fitCell(L.perRow)));
      L.expX = L.ox + (L.contentW - expW(L.cell, L.perRow)) / 2;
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
    L.vSize = L.cell >= 36 ? 19 : (L.cell >= 30 ? 17 : (L.cell >= 25 ? 15 : 13));
    L.expRows = Math.ceil(n / L.perRow);

    // ── 階段列 + 答案(寬版在最下面,窄版搬到最上面)──
    ctx.font = GP.font(15); const headW = ctx.measureText('現在在哪一步').width;
    ctx.font = GP.font(14); const qW = Math.max(...steps.map(s => ctx.measureText(qOf(s)).width));
    const qSame = headW + 16 + qW <= L.contentW;
    const ansTxt = ['答案 ?', '答案 ' + B(ANSWER)];
    function band2(y0) {
      L.B2_Y = y0;
      if (!L.narrow) {
        L.qText = qSame ? { x: L.ox + L.contentW, y: y0, align: 'right' } : { x: L.ox, y: y0 + 30, align: 'left' };
        const top = qSame ? y0 + 42 : y0 + 72;
        const ansW = 140, bw = (L.contentW - ansW - 14 - (NPH - 1) * 8) / NPH;
        ctx.font = GP.font(14); L.phaseShort = Math.max(...PH_LONG.map(x => ctx.measureText(x).width)) + 16 > bw;
        L.phase = [...Array(NPH).keys()].map(i => ({ x: L.ox + i * (bw + 8), y: top, w: bw }));
        L.ans = { x: L.ox + L.contentW - ansW, y: top, w: ansW };
        return top + PH / 2;
      }
      ctx.font = GP.font(14); const ansW = Math.max(...ansTxt.map(x => ctx.measureText(x).width)) + 24;
      const ansSame = headW + 12 + ansW <= L.contentW;
      L.ansSize = 14; L.noHead = !ansSame;
      L.ans = ansSame ? { x: L.ox + L.contentW - ansW, y: y0, w: ansW } : { x: L.ox, y: y0, w: L.contentW };
      const py = y0 + 44, bw = (L.contentW - (NPH - 1) * 6) / NPH;
      L.phaseShort = true;
      ctx.font = GP.font(14);
      if (Math.max(...PH_SHORT.map(x => ctx.measureText(x).width)) + 16 > bw) { L.phaseTiny = true; L.phSize = 13; }
      L.phase = [...Array(NPH).keys()].map(i => ({ x: L.ox + i * (bw + 6), y: py, w: bw }));
      L.qText = { x: L.ox, y: py + 36, align: 'left' };
      L.qSize = GP.fitSize(ctx, steps.map(qOf), L.contentW - 2, 14, 11);
      return py + 44;
    }
    let y0 = 20;
    if (L.narrow) y0 = band2(24) + 36;
    // expression:每列 = 下標列 + 格子
    L.HEAD_Y = y0;
    const rowPitch = 20 + L.cell + 16;
    L.expRowY = [...Array(L.expRows).keys()].map(r => ({ idx: y0 + 34 + r * rowPitch, top: y0 + 34 + 20 + r * rowPitch }));
    const expBottom = L.expRowY[L.expRows - 1].top + L.cell;
    // stack
    L.STK_HEAD = expBottom + 34;
    L.STK_T = L.STK_HEAD + 30; L.STK_C = L.STK_T + L.cell / 2;
    L.TOPLAB_Y = L.STK_T + L.cell + 16;
    const stkBottom = L.TOPLAB_Y + 7;
    if (!L.narrow) {
      L.panelTitleY = L.STK_HEAD;
      const y = L.STK_HEAD + 34;
      L.rowY = ROWS.map(r => ({ tag: y + r * 38, pill: y + r * 38 }));
      // stack 放在面板 5 列的垂直中間,左下不留大空白
      const mid = y + 2 * 38, dy = mid - L.STK_C;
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

  function drawLegend() {
    L.legendRows.forEach((row, ri) => {
      let x = L.ox + (L.contentW - row.w) / 2; const y = L.LEGEND_Y + ri * 26;
      row.items.forEach(i => {
        const key = LEGEND[i][0], tx = LEGEND[i][L.legendIdx];
        if (key === 'cur') GP.rr(ctx, x + 1, y - 7, 16, 14, 3, { stroke: C.blue, lw: 2.4 });
        if (key === 'skip') { GP.rr(ctx, x, y - 8, 18, 16, 3, { fill: C.cell, stroke: C.line });
          ctx.fillStyle = C.faint; ctx.beginPath(); ctx.arc(x + 9, y + 2, 1.8, 0, Math.PI * 2); ctx.fill(); }
        if (key === 'pop') GP.rr(ctx, x, y - 8, 18, 16, 3, { fill: C.marker, stroke: C.line });
        if (key === 'top') GP.rr(ctx, x + 1, y - 7, 16, 14, 3, { stroke: C.line2, lw: 2 });
        if (key === 'tf') { GP.rr(ctx, x, y - 8, 14, 16, 3, { fill: C.okBg, stroke: C.ok }); GP.rr(ctx, x + 16, y - 8, 14, 16, 3, { fill: C.noBg, stroke: C.no }); }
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

    // expression
    GP.title(ctx, 'expression(' + n + ' 個字元)', L.narrow ? L.ox : L.expX, L.HEAD_Y);
    const span = (s.phase === 2 || s.phase === 3) ? s.span : null;
    for (let k = 0; k < n; k++) {
      const r = Math.floor(k / L.perRow), col = k % L.perRow;
      const x = L.expX + col * pitch, y = L.expRowY[r].top, ch = expr[k];
      GP.text(ctx, String(k), x + cell / 2, L.expRowY[r].idx, { size: 12, color: C.faint, align: 'center' });
      const inSpan = span && k >= span[0] && k <= span[1];
      GP.rr(ctx, x, y, cell, cell, 4, { fill: inSpan ? C.marker : C.cell, stroke: C.line });
      if (k === s.i) GP.rr(ctx, x + 1.5, y + 1.5, cell - 3, cell - 3, 4, { stroke: C.blue, lw: 3 });
      const skip = ch === ',' || ch === '(';
      if (ch === ',') {                 // 逗號用圖形畫(和下標的量測分開)
        ctx.fillStyle = C.faint; ctx.beginPath(); ctx.arc(x + cell / 2, y + cell / 2 + 4, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = C.faint; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x + cell / 2 + 1.6, y + cell / 2 + 5); ctx.lineTo(x + cell / 2 - 1, y + cell / 2 + 9); ctx.stroke();
      } else {
        GP.text(ctx, ch, x + cell / 2, y + cell / 2 + 1, { size: L.vSize, weight: skip ? 400 : 700, color: skip ? C.faint : inSpan ? C.markerT : C.ink, align: 'center' });
      }
    }

    // stack(底 → 頂)
    GP.title(ctx, 'stack(底 → 頂)', L.stkX, L.STK_HEAD);
    GP.text(ctx, '底', L.stkX, L.STK_C, { size: 14, color: C.dim });
    ctx.font = GP.font(14); const sx0 = L.stkX + Math.ceil(ctx.measureText('底').width) + 12;
    const arr = s.stack, keep = s.phase === 2 ? s.keep : arr.length;
    const topIdx = keep - 1;
    for (let k = 0; k < SLOTS; k++) {
      const x = sx0 + k * pitch, y = L.STK_T;
      if (k >= arr.length) { GP.rr(ctx, x, y, cell, cell, 4, { stroke: C.line, dash: [4, 3] }); continue; }
      const e = arr[k], popped = k >= keep, isTF = e.ch === 't' || e.ch === 'f';
      const o = popped ? { fill: C.marker, stroke: C.line } : isTF ? (e.ch === 't' ? { fill: C.okBg, stroke: C.ok } : { fill: C.noBg, stroke: C.no }) : { fill: C.cell, stroke: C.line };
      GP.rr(ctx, x, y, cell, cell, 4, (s.phase === 2 && k === topIdx) ? Object.assign({}, o, { stroke: C.line2, lw: 2.4 }) : o);
      const isNew = (s.phase === 1 || s.phase === 3) && k === arr.length - 1;
      if (isNew) GP.rr(ctx, x + 1.5, y + 1.5, cell - 3, cell - 3, 4, { stroke: C.blue, lw: 3 });
      const col = popped ? C.markerT : isTF ? (e.ch === 't' ? C.okT : C.noT) : C.ink;
      GP.text(ctx, e.ch, x + cell / 2, y + cell / 2 + 1, { size: L.vSize, weight: 700, color: col, align: 'center' });
    }
    if (topIdx >= 0) GP.text(ctx, '頂', sx0 + topIdx * pitch + cell / 2, L.TOPLAB_Y, { size: 12, color: C.dim, align: 'center' });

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
    GP.text(ctx, qOf(s), L.qText.x, L.qText.y, { size: L.qSize || 14, color: (s.phase >= 0 && s.phase <= 3) ? C.blue : C.faint, align: L.qText.align });
    (L.phaseTiny ? PH_TINY : L.phaseShort ? PH_SHORT : PH_LONG).forEach((lab, i) => {
      const p = L.phase[i], act = s.phase === i;
      GP.rr(ctx, p.x, p.y - PH / 2, p.w, PH, PH / 2, act ? { fill: C.redBg, stroke: C.red, lw: 2 } : { fill: C.cell, stroke: C.line });
      GP.text(ctx, lab, p.x + p.w / 2, p.y + 1, { size: L.phSize || 14, color: act ? C.redDark : C.faint, align: 'center' });
    });
    const Ab = L.ans, ao = s.done ? (ANSWER ? { fill: C.okBg, stroke: C.ok, lw: 2 } : { fill: C.noBg, stroke: C.no, lw: 2 }) : { fill: C.cell, stroke: C.ink, lw: 1.2 };
    GP.rr(ctx, Ab.x, Ab.y - PH / 2, Ab.w, PH, 8, ao);
    GP.text(ctx, '答案 ' + (s.done ? B(ANSWER) : '?'), Ab.x + Ab.w / 2, Ab.y + 1, { size: L.ansSize || 15, color: s.done ? (ANSWER ? C.okT : C.noT) : C.ink, align: 'center' });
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


// A · 一般情況(三種運算子 + 巢狀 → false) · B · Edge case(外層 & pop 的 t 是內層 !(f) 的結果 → true)
init('vag', '|(&(t,f,t),!(t))'); init('vae', '&(t,!(f))');
