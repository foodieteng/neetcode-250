/* ============================================================
   p76-exam.js — 76 Minimum Window Substring · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的寫法產生:
   freq 先存 t 的需求;r 往右,--freq[s[r]] 變成 0 就 formed++;
   formed == required 時進 while:比長度、記最短,移出 s[l](變成正數就 formed--),l++。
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

  // ---- 模擬(與 code.html 同一套邏輯) ----
  const S = 'BAXBCA', T = 'ABC', N = S.length, KEYS = ['A', 'B', 'C', 'X'];
  const freq = new Map();
  for (const c of T) freq.set(c, (freq.get(c) || 0) + 1);
  const required = freq.size;
  let formed = 0, l = 0, bestLen = Infinity, bestStart = 0;
  const steps = [];
  const snap = (o) => {
    const f = {}; KEYS.forEach(k => { f[k] = freq.has(k) ? freq.get(k) : null; });
    steps.push(Object.assign({ f, formed, best: bestLen === Infinity ? null : S.substr(bestStart, bestLen),
      chg: null, fchg: false, bchg: false, cur: -1, wl: -1, wr: -1, len: null, done: false }, o));
  };
  snap({ cue: '準備開始', txt: 'freq 先存 t 的需求：A、B、C 各 1。<span class="nw">required = 3</span>，<span class="nw">formed = 0</span>。' });
  for (let r = 0; r < N; r++) {
    const c = S[r], before = freq.has(c) ? freq.get(c) : 0;
    freq.set(c, before - 1);
    let hit = false;
    if (freq.get(c) === 0) { formed++; hit = true; }
    snap({ cue: '擴張 r = ' + r + ' · 加入 ' + c, cur: r, wl: l, wr: r, chg: c, fchg: hit,
      txt: '<span class="nw">freq[' + c + '] 從 ' + before + ' 變 ' + (before - 1) + '</span>。' +
        (hit ? c + ' 剛好湊滿，<span class="nw">formed 變成 <mark>' + formed + '</mark></span>。'
             : 'formed 不變，還是 ' + formed + '。') });
    while (formed === required) {
      const len = r - l + 1, lOld = l, d = S[l], fb = freq.get(d);
      let upd = false;
      if (len < bestLen) { bestLen = len; bestStart = l; upd = true; }
      freq.set(d, fb + 1);
      let drop = false;
      if (freq.get(d) > 0) { formed--; drop = true; }
      l++;
      snap({ cue: '縮左 · 視窗 [' + lOld + ', ' + r + '] 長 ' + len, cur: lOld, wl: lOld, wr: r, chg: d, fchg: drop, bchg: upd, len,
        txt: (upd ? '比目前最短還短，<span class="nw">best 記成 <mark>' + S.substr(lOld, len) + '</mark></span>。'
                  : '長度沒有比 best 短，best 不變。') +
          '移出 ' + d + '：<span class="nw">freq[' + d + '] 從 ' + fb + ' 變 ' + (fb + 1) + '</span>，' +
          (drop ? '又缺 ' + d + ' 了，<span class="nw">formed 變 ' + formed + '</span>，離開 while。'
                : 'formed 還是 ' + formed + '，繼續縮。') });
    }
  }
  snap({ cue: '迴圈結束', done: true, txt: 'r 走完整個 s。回傳 <span class="nw">best = <mark>' + S.substr(bestStart, bestLen) + '</mark></span>。' });

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 356;
  let s = 0, tm = null;
  function fit() {
    const r = cv.getBoundingClientRect(), k = r.width / W, d = window.devicePixelRatio || 1;
    cv.style.height = (H * k) + 'px'; cv.width = r.width * d; cv.height = H * k * d;
    ctx.setTransform(k * d, 0, 0, k * d, 0, 0);
    if (GP.lockLabel) GP.lockLabel(lab, steps.map(X => '<span class="cue">' + X.cue + '</span><br>' + X.txt));
    draw();
  }
  function box(x, y, w, label, o) {
    rr(ctx, x, y, w, 34, 8, { fill: o.fill || C.cell, stroke: o.stroke || C.line, lw: o.lw || 1, dash: o.dash });
    text(ctx, label, x + w / 2, y + 17, { size: 15, align: 'center', color: o.tc || C.ink, weight: o.weight });
  }
  const EMPTY = { stroke: C.faint, dash: [5, 4], tc: C.faint };
  const YEL = { fill: C.marker, stroke: C.blue, tc: C.markerT, weight: 700 };
  function draw() {
    const X = steps[s], x0 = 8, cw = 70, g = 10;
    ctx.clearRect(0, 0, W, H);

    // 帶 1:s 的格子、視窗、指標
    title(ctx, 's（t = ' + T + '）', x0, 12);
    for (let k = 0; k < N; k++) {
      const x = x0 + k * (cw + g), cur = k === X.cur, inW = X.wl >= 0 && k >= X.wl && k <= X.wr;
      text(ctx, String(k), x + cw / 2, 42, { size: 12, align: 'center', color: cur ? C.red : C.faint, weight: cur ? 700 : 400 });
      rr(ctx, x, 54, cw, 38, 7, { fill: inW ? C.blueBg : C.cell, stroke: cur ? C.red : (inW ? C.blue : C.line), lw: cur ? 2.6 : 1 });
      text(ctx, S[k], x + cw / 2, 73, { size: 18, align: 'center', color: inW ? C.blueT : C.ink });
    }
    if (X.wl >= 0) {
      const cx = i => x0 + i * (cw + g) + cw / 2;
      if (X.wl === X.wr) text(ctx, '▲ l r', cx(X.wl), 116, { size: 14, align: 'center', weight: 700 });
      else {
        text(ctx, '▲ l', cx(X.wl), 116, { size: 14, align: 'center', weight: 700 });
        text(ctx, '▲ r', cx(X.wr), 116, { size: 14, align: 'center', weight: 700 });
      }
    }

    // 帶 2:freq 與 formed
    title(ctx, 'freq（需要的個數 − 視窗裡的個數）', x0, 148);
    KEYS.forEach((key, i) => {
      const x = x0 + i * 88, v = X.f[key], ch = X.chg === key;
      if (v === null) box(x, 168, 80, key + ' = ·', EMPTY);
      else box(x, 168, 80, key + ' = ' + v, ch ? YEL : {});
    });
    box(360, 168, 132, 'formed = ' + X.formed + ' / 3', X.fchg ? YEL : {});

    // 帶 3:這一步的視窗長度、目前最短
    title(ctx, '目前最短', x0, 228);
    if (X.len === null) box(x0, 248, 150, '視窗長度 = ·', EMPTY);
    else box(x0, 248, 150, '視窗長度 = ' + X.len, YEL);
    const bt = 'best = ' + (X.best === null ? '·' : '"' + X.best + '"');
    if (X.best === null) box(170, 248, 180, bt, EMPTY);
    else if (X.done) box(170, 248, 180, bt, { fill: C.okBg, stroke: C.ok, tc: C.okT, lw: 2, weight: 700 });
    else box(170, 248, 180, bt, X.bchg ? YEL : {});

    // 帶 4:圖例(canvas 上每一種顏色、記號)
    const sw = (fill, stroke, lw, dash) => (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill, stroke, lw: lw || 1, dash });
    const items = [
      { t: '紅框 = 這一步加入或移出', d: sw(C.cell, C.red, 2.2) },
      { t: '藍 = 視窗 [l, r]', d: sw(C.blueBg, C.blue) },
      { t: '黃 = 這一步剛改', d: sw(C.marker, C.blue) },
      { t: '虛線 · = 這一步沒有值', d: sw(null, C.faint, 1, [3, 2]) },
      { t: '綠 = 回傳答案', d: sw(C.okBg, C.ok) },
      { t: '▲ = 指標 l、r', d: null }
    ];
    const rows = [items.slice(0, 3), items.slice(3)];
    rows.forEach((row, ri) => {
      const cy = 310 + ri * 28;
      let x = x0;
      row.forEach(it => {
        if (it.d) { it.d(x, cy); x += 20; }
        x += text(ctx, it.t, x, cy, { size: 13, color: C.dim }) + 20;
      });
    });

    lab.innerHTML = '<span class="cue">' + X.cue + '</span><br>' + X.txt;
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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', 's（t = ABC）freq（需要的個數 − 視窗裡的個數）formed = / 3 目前最短 視窗長度 best = "·" 紅框這一步加入或移出藍視窗 [l, r] 黃剛改虛線沒有值綠回傳答案▲指標 l、r BAXC 0123456789').then(fit, fit);
})();
