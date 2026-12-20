/* ============================================================
   p1106-exam.js — 1106 Parsing A Boolean Expression · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的寫法產生:
   ',' 和 '(' 跳過;其他字元 push;遇到 ')' 先重設 hasT/hasF,pop 頂端所有 t/f,再 pop 運算子,push 結果。
   需先載入 _gridpaper.js(window.GP)。
   ============================================================ */
(function () {
  const cv = document.getElementById('ep-viz-canvas');
  if (!cv || !window.GP) return;
  const { C, rr, text, title } = GP;
  const ctx = cv.getContext('2d');
  const $ = id => document.getElementById(id);
  const lab = $('ep-viz-label'), stp = $('ep-viz-step');
  const bReset = $('ep-viz-reset'), bPrev = $('ep-viz-prev'), bPlay = $('ep-viz-play'), bNext = $('ep-viz-next');

  // ---- 模擬(與 code.html 的寫法同一套邏輯) ----
  const EXPR = '&(t,!(f))', n = EXPR.length;
  const st = [], steps = [];
  steps.push({ k: -1, st: [], cue: '準備開始', txt: 'stack 是空的。按「下一步」，從第 0 個字元開始往右掃。' });
  for (let k = 0; k < n; k++) {
    const c = EXPR[k];
    if (c === ',' || c === '(') {
      steps.push({ k, st: st.slice(), skip: true, cue: '第 ' + k + ' 個 · ' + c + ' · 跳過',
        txt: (c === ',' ? '逗號只是分隔子式' : '運算子已經寫在 ( 前面') + '，不放進 stack。' });
      continue;
    }
    if (c !== ')') {
      st.push(c);
      steps.push({ k, st: st.slice(), push: true, cue: '第 ' + k + ' 個 · push ' + c,
        txt: (c === 't' || c === 'f' ? '值' : '運算子') + ' <span class="nw"><mark>' + c + '</mark></span> 放到頂端。' });
      continue;
    }
    let hasT = false, hasF = false;
    const popped = [];
    while (st[st.length - 1] === 't' || st[st.length - 1] === 'f') {
      const v = st.pop(); popped.push(v);
      if (v === 't') hasT = true;
      if (v === 'f') hasF = true;
    }
    const op = st.pop();
    const res = op === '&' ? (hasF ? 'f' : 't') : op === '|' ? (hasT ? 't' : 'f') : (hasT ? 'f' : 't');
    st.push(res);
    steps.push({ k, st: st.slice(), close: true, popped, hasT, hasF, op, res,
      cue: '第 ' + k + ' 個 · ) · ' + op + ' → ' + res,
      txt: 'hasT、hasF 先歸零。pop 出 <span class="nw">' + popped.join('、') + '</span>，' +
           '<span class="nw">hasT = ' + hasT + '</span>、<span class="nw">hasF = ' + hasF + '</span>；' +
           '再 pop 運算子 ' + op + '，push 結果 <span class="nw"><mark>' + res + '</mark></span>。' });
  }
  const last = steps[steps.length - 1];
  last.txt += '掃完了，<span class="nw">頂端是 ' + st[st.length - 1] + '</span>，<span class="nw">答案 <mark>' + (st[st.length - 1] === 't') + '</mark></span>。';
  last.final = true;

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const LW = 500, H = 312, CW = 44, CH = 38, PITCH = 52;
  let s = 0, tm = null;
  function fit() {
    const r = cv.getBoundingClientRect(), k = r.width / LW, d = window.devicePixelRatio || 1;
    cv.style.height = (H * k) + 'px'; cv.width = r.width * d; cv.height = H * k * d;
    ctx.setTransform(k * d, 0, 0, k * d, 0, 0);
    if (GP.lockLabel) GP.lockLabel(lab, steps.map(S => '<span class="cue">' + S.cue + '</span><br>' + S.txt));
    draw();
  }
  function cell(x, y, v, o) {
    rr(ctx, x, y, CW, CH, 7, { fill: o.fill || C.cell, stroke: o.stroke || C.line, lw: o.lw || 1, dash: o.dash });
    text(ctx, v, x + CW / 2, y + CH / 2, { size: 18, align: 'center', weight: o.bold ? 700 : 400, color: o.color || C.ink });
  }
  function draw() {
    const S = steps[s];
    ctx.clearRect(0, 0, LW, H);

    // 帶 1:字串(紅框 = 這一步讀的字元;灰 = 跳過;藍 = 已讀過)
    title(ctx, 'expression', 8, 12);
    for (let k = 0; k < n; k++) {
      const x = 8 + k * PITCH, cur = k === S.k, done = k < S.k;
      text(ctx, String(k), x + CW / 2, 40, { size: 12, align: 'center', color: cur ? C.red : C.dim });
      let o = {};
      if (cur && S.skip) o = { stroke: C.red, lw: 2.6, color: C.faint, dash: [4, 3] };
      else if (cur) o = { fill: C.redBg, stroke: C.red, lw: 2.6, color: '#992424', bold: true };
      else if (done) o = { color: C.faint };
      cell(x, 52, EXPR[k], o);
    }

    // 帶 2:stack(底 → 頂;黃 = 這一步 push 進來的結果或字元)
    title(ctx, 'stack（底 → 頂）', 8, 116);
    if (!S.st.length) text(ctx, '（空的）', 12, 158, { size: 14, color: C.faint });
    S.st.forEach((v, j) => {
      const x = 8 + j * PITCH, top = j === S.st.length - 1, fresh = top && (S.push || S.close);
      cell(x, 138, v, fresh ? { fill: C.marker, stroke: C.blue, lw: 1.6, color: C.markerT, bold: true }
        : { fill: C.blueBg, stroke: C.blue, lw: 1.2, color: C.blueT });
    });
    if (S.st.length) text(ctx, '← 頂', 8 + (S.st.length - 1) * PITCH + CW + 8, 157, { size: 13, color: C.dim });

    // 帶 3:這一個 ) 的計算
    title(ctx, '遇到 ) 時', 8, 204);
    const box = (x, w, t, on) => { rr(ctx, x, 222, w, 34, 8, { fill: C.cell, stroke: on ? C.line : '#d3d1c7', dash: on ? null : [3, 3] });
      text(ctx, t, x + w / 2, 239, { size: 14, align: 'center', color: on ? C.ink : C.faint }); };
    const on = !!S.close;
    box(8, 112, 'pop ' + (on ? S.popped.join(',') : '·'), on);
    box(128, 112, 'hasT = ' + (on ? (S.hasT ? 'T' : 'F') : '·'), on);
    box(248, 112, 'hasF = ' + (on ? (S.hasF ? 'T' : 'F') : '·'), on);
    rr(ctx, 368, 222, 124, 34, 8, { fill: on ? (S.res === 't' ? C.okBg : C.noBg) : C.cell, stroke: on ? (S.res === 't' ? C.ok : C.no) : '#d3d1c7', lw: on ? 1.6 : 1, dash: on ? null : [3, 3] });
    text(ctx, on ? S.op + ' → ' + S.res : '結果 ·', 430, 239, { size: 15, align: 'center', color: on ? (S.res === 't' ? C.okT : C.noT) : C.faint });

    // 圖例
    text(ctx, '紅框 = 這一步讀的字元 · 虛線 = 跳過 · 藍 = stack 裡的字元', 8, 278, { size: 12, color: C.dim });
    text(ctx, '黃 = 這一步剛 push · 綠 / 紅 = 這個 ) 的結果是 t / f', 8, 298, { size: 12, color: C.dim });

    lab.innerHTML = '<span class="cue">' + S.cue + '</span><br>' + S.txt;
    stp.textContent = String(s).padStart(2, '0') + ' / ' + (steps.length - 1);
    bPrev.style.opacity = s === 0 ? 0.45 : 1; bNext.style.opacity = s === steps.length - 1 ? 0.45 : 1;
  }
  const go = k => { s = Math.max(0, Math.min(steps.length - 1, k)); draw(); };
  const stop = () => { if (tm) { clearInterval(tm); tm = null; bPlay.textContent = '播放'; } };
  bReset.onclick = () => { stop(); go(0); };
  bPrev.onclick = () => { stop(); go(s - 1); };
  bNext.onclick = () => { stop(); go(s + 1); };
  bPlay.onclick = () => {
    if (tm) { stop(); return; }
    if (s >= steps.length - 1) go(0);
    bPlay.textContent = '暫停';
    tm = setInterval(() => { if (s >= steps.length - 1) { stop(); return; } go(s + 1); }, 1100);
  };
  new ResizeObserver(fit).observe(cv);
  GP.ready(fit);
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', 'expression stack（底 → 頂）遇到 ) 時 pop hasT hasF 結果 紅框這一步讀的字元虛線跳過黃剛綠 t f（空的）← 頂 0123456789·,&!()').then(fit, fit);
})();
