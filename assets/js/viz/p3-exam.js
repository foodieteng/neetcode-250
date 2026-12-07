/* ============================================================
   p3-exam.js — 3 Longest Substring Without Repeating Characters · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的寫法產生:
   for r:freq[s[r]]++;計數大於 1 就從左端移出(freq[s[l++]]--)直到不重複;maxL = max(maxL, r - l + 1)。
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
  const S0 = 'abcbdab', N = S0.length;
  const KEYS = Array.from(new Set(S0.split(''))).sort();
  const freq = {};                       // 沒有的 key = unordered_map 還沒建立
  const snap = () => Object.assign({}, freq);
  const nw = t => '<span class="nw">' + t + '</span>';
  const steps = [];
  let l = 0, maxL = 0;
  steps.push({ r: -1, l, freq: snap(), rem: [], touched: [], len: null, maxL, done: false, cue: '準備開始',
    txt: nw('l = 0') + '、' + nw('maxL = 0') + '，freq 還是空的。' });
  for (let r = 0; r < N; r++) {
    const c = S0[r];
    freq[c] = (freq[c] || 0) + 1;
    const dup = freq[c] > 1;
    const rem = [];
    while (freq[c] > 1) { rem.push(l); freq[S0[l]]--; l++; }
    const len = r - l + 1, old = maxL;
    maxL = Math.max(maxL, len);
    const touched = Array.from(new Set([c].concat(rem.map(k => S0[k]))));
    const win = '「' + S0.slice(l, r + 1) + '」';
    let txt;
    if (!dup) {
      txt = c + ' 的計數變成 1，沒有重複。視窗' + win + '，' + nw('長 ' + len) + '，';
    } else {
      txt = c + ' 的計數變成 2。從左端移出 ' + rem.map(k => S0[k]).join('、') + '，' + nw('l 變成 ' + l) + '，' + c + ' 的計數回到 1。視窗' + win + '，' + nw('長 ' + len) + '，';
    }
    txt += maxL > old ? nw('maxL 變成 <mark>' + maxL + '</mark>') + '。' : nw('maxL 不變') + '。';
    steps.push({ r, l, freq: snap(), rem, touched, len, maxL, done: false, cue: 'r = ' + r + ' · 加入 ' + c, txt });
  }
  steps.push({ r: -1, l, freq: snap(), rem: [], touched: [], len: null, maxL, done: true, cue: '迴圈結束',
    txt: 'r 走完整個字串，回傳 ' + nw('maxL = <mark>' + maxL + '</mark>') + '。' });

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 382;
  let s = 0, tm = null;
  function fit() {
    const r = cv.getBoundingClientRect(), k = r.width / W, d = window.devicePixelRatio || 1;
    cv.style.height = (H * k) + 'px'; cv.width = r.width * d; cv.height = H * k * d;
    ctx.setTransform(k * d, 0, 0, k * d, 0, 0);
    if (GP.lockLabel) GP.lockLabel(lab, steps.map(S => '<span class="cue">' + S.cue + '</span><br>' + S.txt));
    draw();
  }
  function box(x, y, w, label, o) {
    rr(ctx, x, y, w, 34, 8, { fill: o.fill || C.cell, stroke: o.stroke || C.line, lw: o.lw || 1, dash: o.dash });
    text(ctx, label, x + w / 2, y + 17, { size: 15, align: 'center', color: o.tc || C.ink, weight: o.weight || 400 });
  }
  function draw() {
    const S = steps[s], cw = 60, g = 10, x0 = (W - (N * cw + (N - 1) * g)) / 2;
    ctx.clearRect(0, 0, W, H);

    // 帶 1:字串 s、視窗(藍)、s[r](紅框)、剛移出(黃)、▲ l / ▲ r
    title(ctx, '字串 s', 10, 12);
    const inWin = k => S.r >= 0 ? (k >= S.l && k <= S.r) : (S.done && k >= S.l);
    for (let k = 0; k < N; k++) {
      const x = x0 + k * (cw + g), cur = k === S.r, w = inWin(k), rm = S.rem.indexOf(k) >= 0;
      text(ctx, String(k), x + cw / 2, 44, { size: 12, align: 'center', color: cur ? C.red : C.faint, weight: cur ? 700 : 400 });
      let fill = C.cell, tc = C.ink, stroke = C.line;
      if (rm) { fill = C.marker; tc = C.markerT; stroke = C.amber; }
      else if (w) { fill = C.blueBg; tc = C.blueT; stroke = C.blue; }
      rr(ctx, x, 62, cw, 38, 7, { fill, stroke: cur ? C.red : stroke, lw: cur ? 2.6 : 1 });
      text(ctx, S0[k], x + cw / 2, 81, { size: 18, align: 'center', color: tc, weight: cur ? 700 : 400 });
    }
    const px = k => x0 + k * (cw + g) + cw / 2;
    if (S.r >= 0 && S.r === S.l) {
      text(ctx, '▲ l, r', px(S.l), 122, { size: 14, align: 'center', color: C.ink, weight: 700 });
    } else {
      text(ctx, '▲ l', px(S.l), 122, { size: 14, align: 'center', color: C.ink, weight: 700 });
      if (S.r >= 0) text(ctx, '▲ r', px(S.r), 122, { size: 14, align: 'center', color: C.red, weight: 700 });
    }

    // 帶 2:freq(unordered_map)
    title(ctx, 'freq（視窗內每個字元的計數）', 10, 154);
    const fw = 104, fg = (W - 20 - KEYS.length * fw) / (KEYS.length - 1);
    KEYS.forEach((c, i) => {
      const x = 10 + i * (fw + fg), has = c in S.freq, t = S.touched.indexOf(c) >= 0;
      if (!has) box(x, 172, fw, c + ' : ·', { stroke: C.line, dash: [5, 4], tc: C.faint });
      else if (t) box(x, 172, fw, c + ' : ' + S.freq[c], { fill: C.marker, stroke: C.amber, tc: C.markerT, weight: 700 });
      else box(x, 172, fw, c + ' : ' + S.freq[c], {});
    });

    // 帶 3:這一步
    title(ctx, '這一步', 10, 236);
    const y = 254;
    box(10, y, 150, '移出：' + (S.rem.length ? S.rem.map(k => S0[k]).join('、') : '·'), {});
    box(172, y, 166, S.len === null ? '視窗長 = ·' : '視窗長 = ' + S.len, {});
    box(350, y, 140, 'maxL = ' + S.maxL, S.done ? { fill: C.okBg, stroke: C.ok, tc: C.okT, lw: 2, weight: 700 } : {});

    // 帶 4:圖例(canvas 上每一種顏色、記號)
    const items = [
      { t: '紅框 = s[r] 剛加入', d: (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.blueBg, stroke: C.red, lw: 2.2 }) },
      { t: '藍 = 在視窗 s[l..r] 裡', d: (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.blueBg, stroke: C.blue }) },
      { t: '黃 = 這一步剛移出／計數剛改', d: (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.marker, stroke: C.amber }) },
      { t: '虛線 · = freq 還沒有這個 key', d: (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.cell, stroke: C.line, dash: [3, 2] }) },
      { t: '綠 = 回傳的 maxL', d: (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.okBg, stroke: C.ok }) },
      { t: '▲ = 指標 l、r', d: null }
    ];
    const rows = [items.slice(0, 2), items.slice(2, 4), items.slice(4)];
    rows.forEach((row, ri) => {
      const cy = 314 + ri * 26;
      let x = 10;
      row.forEach(it => {
        if (it.d) { it.d(x, cy); x += 20; }
        x += text(ctx, it.t, x, cy, { size: 13, color: C.dim }) + 26;
      });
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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', '字串 s freq（視窗內每個字元的計數）這一步 移出：· 視窗長 maxL 紅框 s[r] 剛加入藍在視窗 l..r 裡黃這一步剛移出／計數剛改虛線還沒有這個 key 綠回傳的 ▲ 指標、 0123456789').then(fit, fit);
})();
