/* ============================================================
   p424-exam.js — 424 Longest Repeating Character Replacement · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的寫法產生:
   每個 r 先把 s[r] 放進視窗、更新 maxF(只增不減);
   視窗長 − maxF > k 就縮左;最後用視窗長更新 maxL。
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

  // ---- 模擬(與 code.html 的解法同一套邏輯) ----
  const S0 = 'AABABBA', K = 1, N = S0.length, LET = ['A', 'B'];
  const freq = {};
  let maxL = 0, l = 0, maxF = 0;
  const steps = [];
  const snap = o => Object.assign({ l, maxF, maxL, freq: Object.assign({}, freq), hot: [] }, o);
  steps.push(snap({ r: -1, cur: -1, need: null, cue: '準備開始',
    txt: 'k = 1。<span class="nw">l = 0</span>，視窗還是空的，<span class="nw">maxF = 0</span>。' }));
  for (let r = 0; r < N; r++) {
    const c = S0[r];
    freq[c] = (freq[c] || 0) + 1;
    const oldF = maxF, oldL = maxL;
    maxF = Math.max(maxF, freq[c]);
    let need = r - l + 1 - maxF;
    const hot = ['f' + c];
    if (maxF !== oldF) hot.push('maxF');
    if (need > K) {
      // 擴張後不合法:先畫這一步,下一步再縮左
      steps.push(snap({ r, cur: r, need, hot, cue: 'r = ' + r + ' · 放進 ' + c,
        txt: c + ' 的次數變 ' + freq[c] + '，<span class="nw">maxF 是 ' + maxF + '</span>。要換 <span class="nw">' + (r - l + 1) + ' − ' + maxF + ' = ' + need + '</span>，超過 k。' }));
      while (r - l + 1 - maxF > K) {
        const out = l, oc = S0[l];
        freq[S0[l++]]--;
        need = r - l + 1 - maxF;
        maxL = Math.max(maxL, r - l + 1);
        steps.push(snap({ r, cur: out, need, hot: ['f' + oc], cue: 'r = ' + r + ' · 縮左',
          txt: '移出 s[' + out + '] = ' + oc + '，<span class="nw">l 變成 ' + l + '</span>。要換 <span class="nw">' + (r - l + 1) + ' − ' + maxF + ' = ' + need + '</span>，<span class="nw">maxL 還是 <mark>' + maxL + '</mark></span>。' }));
      }
      continue;
    }
    maxL = Math.max(maxL, r - l + 1);
    if (maxL !== oldL) hot.push('maxL');
    steps.push(snap({ r, cur: r, need, hot, cue: 'r = ' + r + ' · 放進 ' + c,
      txt: c + ' 的次數變 ' + freq[c] + '，<span class="nw">maxF 是 ' + maxF + '</span>。要換 <span class="nw">' + (r - l + 1) + ' − ' + maxF + ' = ' + need + '</span>，不超過 k，<span class="nw">maxL = <mark>' + maxL + '</mark></span>。' }));
  }
  steps.push(snap({ r: N - 1, cur: -1, need: N - 1 - l + 1 - maxF, done: true, cue: '迴圈結束',
    txt: '回傳 <span class="nw">maxL = <mark>' + maxL + '</mark></span>。' }));

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 300;
  let s = 0, tm = null;
  function fit() {
    const r = cv.getBoundingClientRect(), k = r.width / W, d = window.devicePixelRatio || 1;
    cv.style.height = (H * k) + 'px'; cv.width = r.width * d; cv.height = H * k * d;
    ctx.setTransform(k * d, 0, 0, k * d, 0, 0);
    if (GP.lockLabel) GP.lockLabel(lab, steps.map(S => '<span class="cue">' + S.cue + '</span><br>' + S.txt));
    draw();
  }
  function box(x, y, w, label, o) {
    rr(ctx, x, y, w, 34, 8, { fill: o.fill, stroke: o.stroke, lw: o.lw || 1, dash: o.dash });
    text(ctx, label, x + w / 2, y + 17, { size: 15, align: 'center', color: o.tc || C.ink, weight: o.bold ? 700 : 400 });
  }
  const PLAIN = { fill: C.cell, stroke: C.line };
  const HOT = { fill: C.marker, stroke: C.blue, tc: C.markerT, bold: true };
  const EMPTY = { fill: C.cell, stroke: C.line, dash: [5, 4], tc: C.faint };
  function draw() {
    const S = steps[s], x0 = 10, cw = 60, g = 10;
    ctx.clearRect(0, 0, W, H);

    // 帶 1:字串 s、視窗(藍)、正在處理的字元(紅框)、▲ l / ▲ r
    title(ctx, 's（k = ' + K + '）', x0, 12);
    for (let i = 0; i < N; i++) {
      const x = x0 + i * (cw + g), inWin = S.r >= 0 && i >= S.l && i <= S.r, cur = i === S.cur;
      text(ctx, String(i), x + cw / 2, 42, { size: 12, align: 'center', color: cur ? C.red : C.faint, weight: cur ? 700 : 400 });
      rr(ctx, x, 54, cw, 38, 7, { fill: inWin ? C.blueBg : C.cell, stroke: cur ? C.red : (inWin ? C.blue : C.line), lw: cur ? 2.6 : 1 });
      text(ctx, S0[i], x + cw / 2, 73, { size: 17, align: 'center', color: inWin ? C.blueT : C.ink });
    }
    const mark = (i, t) => text(ctx, t, x0 + i * (cw + g) + cw / 2, 110, { size: 14, align: 'center', color: C.ink, weight: 700 });
    if (S.r < 0 || S.r === S.l) mark(S.l, S.r < 0 ? '▲ l' : '▲ l r');
    else { mark(S.l, '▲ l'); mark(S.r, '▲ r'); }

    // 帶 2:這一步的計數
    title(ctx, '這一步', x0, 140);
    const y = 160, hot = k => S.hot.indexOf(k) >= 0;
    let x = x0;
    LET.forEach(c => {
      const v = S.freq[c];
      if (v === undefined) box(x, y, 70, c + ': ·', EMPTY);
      else box(x, y, 70, c + ': ' + v, hot('f' + c) ? HOT : PLAIN);
      x += 80;
    });
    box(x, y, 90, 'maxF = ' + S.maxF, hot('maxF') ? HOT : PLAIN); x += 100;
    const bad = S.need !== null && S.need > K;
    box(x, y, 120, '要換 = ' + (S.need === null ? '·' : S.need),
      S.need === null ? EMPTY : (bad ? { fill: C.noBg, stroke: C.no, tc: C.noT, lw: 2 } : PLAIN)); x += 130;
    box(x, y, 90, 'maxL = ' + S.maxL,
      S.done ? { fill: C.okBg, stroke: C.ok, tc: C.okT, lw: 2, bold: true } : (hot('maxL') ? HOT : PLAIN));

    // 帶 3:圖例(canvas 上每一種顏色、記號)
    const sw = (o) => (lx, cy) => rr(ctx, lx, cy - 7, 14, 14, 3, o);
    const items = [
      { t: '紅框 = 正在處理的字元', d: sw({ fill: C.cell, stroke: C.red, lw: 2.2 }) },
      { t: '藍 = 在視窗裡', d: sw({ fill: C.blueBg, stroke: C.blue }) },
      { t: '黃 = 這一步剛改的值', d: sw({ fill: C.marker, stroke: C.blue }) },
      { t: '虛線 · = 還沒有值', d: sw({ fill: C.cell, stroke: C.line, dash: [3, 2] }) },
      { t: '紅底 = 要換的超過 k', d: sw({ fill: C.noBg, stroke: C.no, lw: 2 }) },
      { t: '綠 = 回傳的答案', d: sw({ fill: C.okBg, stroke: C.ok, lw: 2 }) },
      { t: '▲ = 視窗左右端', d: null }
    ];
    let lx = x0, cy = 226;
    items.forEach(it => {
      ctx.font = GP.font(13);
      const need = (it.d ? 20 : 0) + ctx.measureText(it.t).width;
      if (lx > x0 && lx + need > W - 10) { lx = x0; cy += 28; }
      if (it.d) { it.d(lx, cy); lx += 20; }
      lx += text(ctx, it.t, lx, cy, { size: 13, color: C.dim }) + 22;
    });

    lab.innerHTML = '<span class="cue">' + S.cue + '</span><br>' + S.txt;
    stp.textContent = String(s).padStart(2, '0') + ' / ' + String(steps.length - 1).padStart(2, '0');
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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', 's（k = 1）這一步 A: B: · maxF maxL 要換 紅框正在處理的字元藍在視窗裡黃這一步剛改的值虛線還沒有值紅底超過綠回傳答案▲左右端 lr 0123456789').then(fit, fit);
})();
