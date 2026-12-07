/* ============================================================
   p219-exam.js — 219 Contains Duplicate II · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的計數版寫法產生:
   for r:先收縮(每移出一格,freq 減 1、l 加 1),再把 nums[r] 的次數加 1,
   加完等於 2 就回傳 true。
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

  // ---- 模擬(與 code.html 計數版同一套邏輯) ----
  const NUMS = [4, 1, 2, 4, 3, 4], K = 2, N = NUMS.length;
  const keys = [];                        // freq 的 key,照第一次出現的順序
  NUMS.forEach(v => { if (!keys.includes(v)) keys.push(v); });
  const freq = new Map();
  const steps = [];
  const snap = () => keys.map(v => (freq.has(v) ? freq.get(v) : null));
  let l = 0, ans = null;
  steps.push({ r: -1, l, cur: -1, f: snap(), chg: null, pair: null, ans: null, cue: '準備開始',
    txt: '<span class="nw">k = 2</span>，<span class="nw">l = 0</span>，<code>freq</code> 是空的。' });
  for (let r = 0; r < N && ans === null; r++) {
    while (r - l > K) {
      const out = l, v = NUMS[l++];
      freq.set(v, freq.get(v) - 1);
      steps.push({ r, l, cur: out, win: [l, r - 1], f: snap(), chg: v, pair: null, ans: null,
        cue: 'r = ' + r + ' · 移出 idx ' + out,
        txt: '<span class="nw">r = ' + r + '</span> 和 <span class="nw">l = ' + out + '</span> 相距 ' + (r - out) + '，超過 <span class="nw">k = ' + K + '</span>。' +
             '移出 <span class="nw">nums[' + out + '] = ' + v + '</span>：<span class="nw">freq[' + v + '] 變成 <mark>' + freq.get(v) + '</mark></span>，<span class="nw">l 變成 <mark>' + l + '</mark></span>。' });
    }
    const v = NUMS[r];
    freq.set(v, (freq.get(v) || 0) + 1);
    const hit = freq.get(v) === 2;
    let pair = null;
    if (hit) { ans = true; for (let i = l; i < r; i++) if (NUMS[i] === v) pair = [i, r]; }
    steps.push({ r, l, cur: r, win: [l, r], f: snap(), chg: v, pair, ans: hit ? true : null,
      cue: 'r = ' + r + ' · 加入 nums[' + r + '] = ' + v,
      txt: '<span class="nw">freq[' + v + '] 變成 <mark>' + freq.get(v) + '</mark></span>' +
           (hit ? '，等於 2：idx ' + pair[0] + ' 和 idx ' + pair[1] + ' 相距 ' + (pair[1] - pair[0]) + '，<span class="nw">回傳 <mark>true</mark></span>。'
                : '，視窗是 [' + l + '..' + r + ']。') });
  }
  if (ans === null) {
    steps.push({ r: N - 1, l, cur: -1, win: [l, N - 1], f: snap(), chg: null, pair: null, ans: false, cue: '迴圈結束',
      txt: '沒有任何一次變成 2，<span class="nw">回傳 <mark>false</mark></span>。' });
  }

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 334;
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
  function draw() {
    const S = steps[s], x0 = 8, cw = 72, g = 10;
    ctx.clearRect(0, 0, W, H);

    // 帶 1:nums 陣列、視窗(藍)、目前處理(紅框)、▲ l / ▲ r
    title(ctx, 'nums(k = ' + K + ')', x0, 12);
    for (let i = 0; i < N; i++) {
      const x = x0 + i * (cw + g), cur = i === S.cur;
      const inWin = S.win && i >= S.win[0] && i <= S.win[1];
      const ok = S.pair && (i === S.pair[0] || i === S.pair[1]);
      let fill = C.cell, stroke = C.line, tc = C.ink;
      if (ok) { fill = C.okBg; stroke = C.ok; tc = C.okT; }
      else if (inWin) { fill = C.blueBg; stroke = C.blue; tc = C.blueT; }
      if (cur) stroke = C.red;
      text(ctx, String(i), x + cw / 2, 40, { size: 12, align: 'center', color: cur ? C.red : C.faint, weight: cur ? 700 : 400 });
      rr(ctx, x, 52, cw, 38, 7, { fill, stroke, lw: cur ? 2.6 : (ok ? 2 : 1) });
      text(ctx, String(NUMS[i]), x + cw / 2, 71, { size: 17, align: 'center', color: tc, weight: ok ? 700 : 400 });
    }
    if (S.r >= 0) {
      const cx = i => x0 + i * (cw + g) + cw / 2;
      if (S.l === S.r) text(ctx, '▲ l, r', cx(S.r), 112, { size: 14, align: 'center', color: C.ink, weight: 700 });
      else {
        if (S.l < N) text(ctx, '▲ l', cx(S.l), 112, { size: 14, align: 'center', color: C.ink, weight: 700 });
        text(ctx, '▲ r', cx(S.r), 112, { size: 14, align: 'center', color: C.ink, weight: 700 });
      }
    }

    // 帶 2:freq（值 : 次數）
    title(ctx, 'freq（值 : 次數）', x0, 142);
    const fw = 110, fg = 14;
    keys.forEach((v, j) => {
      const x = x0 + j * (fw + fg), c = S.f[j];
      if (c === null) { box(x, 160, fw, '·', { fill: C.cell, stroke: C.line, dash: [5, 4], tc: C.faint }); return; }
      const chg = v === S.chg;
      let o;
      if (chg) o = { fill: C.marker, stroke: c > 0 ? C.blue : C.line, tc: C.markerT, bold: true };
      else if (c > 0) o = { fill: C.blueBg, stroke: C.blue, tc: C.blueT };
      else o = { fill: C.cell, stroke: C.line, tc: C.ink };
      box(x, 160, fw, v + ' : ' + c, o);
    });

    // 帶 3:這一步的變數
    const y = 224;
    box(x0, y, 80, 'r = ' + (S.r >= 0 ? S.r : '·'), { fill: C.cell, stroke: C.line });
    box(x0 + 94, y, 80, 'l = ' + S.l, { fill: C.cell, stroke: C.line });
    box(x0 + 188, y, 130, S.win ? '視窗 [' + S.win[0] + '..' + S.win[1] + ']' : '視窗 ·', { fill: C.cell, stroke: C.line });
    const done = S.ans !== null;
    box(x0 + 332, y, 150, '回傳 ' + (done ? String(S.ans) : '·'),
      done ? { fill: C.okBg, stroke: C.ok, tc: C.okT, lw: 2, bold: true } : { fill: C.cell, stroke: C.line });

    // 帶 4:圖例(canvas 上每一種顏色、記號)
    const sw = (o) => (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, o);
    const items = [
      { t: '紅框 = 正在處理', d: sw({ fill: C.cell, stroke: C.red, lw: 2.2 }) },
      { t: '藍 = 在視窗裡', d: sw({ fill: C.blueBg, stroke: C.blue }) },
      { t: '黃 = 這一步剛改', d: sw({ fill: C.marker, stroke: C.blue }) },
      { t: '白 = 不在視窗裡', d: sw({ fill: C.cell, stroke: C.line }) },
      { t: '虛線 · = 還沒出現', d: sw({ fill: C.cell, stroke: C.line, dash: [3, 2] }) },
      { t: '綠 = 答案', d: sw({ fill: C.okBg, stroke: C.ok }) }
    ];
    const rows = [items.slice(0, 3), items.slice(3)];
    rows.forEach((row, ri) => {
      const cy = 290 + ri * 28;
      let x = x0;
      row.forEach(it => {
        if (it.d) { it.d(x, cy); x += 20; }
        x += text(ctx, it.t, x, cy, { size: 13, color: C.dim }) + 22;
      });
      if (ri === 1) text(ctx, '▲ = 指標', x, cy, { size: 13, color: C.dim });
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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', 'nums(k = 2)freq（值 : 次數）視窗 [..] 回傳 true false r = l = · ▲ 紅框正在處理藍在視窗裡黃這一步剛改白不在虛線還沒出現綠答案指標 0123456789').then(fit, fit);
})();
