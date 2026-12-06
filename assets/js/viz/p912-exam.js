/* ============================================================
   p912-exam.js — 912 Sort an Array · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的 radix():
   先數每一位的 cnt,再做前綴和,最後 i 從 n-1 走到 0,把 a[i] 放進 output[--cnt[d]]。
   範例只有非負數,所以只走 pos 這一邊。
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

  // ---- 模擬(與 code.html 的 radix() 同一套邏輯) ----
  const NUMS = [42, 15, 31, 12, 25];
  const PLACE = { 1: '個位', 10: '十位' };
  const fmt = a => '[' + a.join(', ') + ']';
  const steps = [];
  steps.push({ exp: 1, a: NUMS.slice(), cnt: new Array(10).fill(0), out: new Array(NUMS.length).fill(null),
    i: -1, hiOut: -1, cue: '準備開始',
    txt: '全部是非負數，只走 pos 這一邊。每一趟看一位：先數 cnt，再把數字放進 output。' });
  let a = NUMS.slice();
  [1, 10].forEach(exp => {
    const n = a.length, cnt = new Array(10).fill(0), out = new Array(n).fill(null);
    if (exp > 1) steps.push({ exp, a: a.slice(), cnt: cnt.slice(), out: out.slice(), i: -1, hiOut: -1,
      cue: 'exp = ' + exp + ' · 開始',
      txt: '新的一趟：上一趟的 output 變成輸入，cnt 歸零，output 清空。' });
    for (let i = 0; i < n; i++) cnt[Math.floor(a[i] / exp) % 10]++;
    steps.push({ exp, a: a.slice(), cnt: cnt.slice(), out: out.slice(), i: -1,
      hiOut: -1,
      cue: 'exp = ' + exp + ' · 計數',
      txt: '數每個' + PLACE[exp] + '數字出現幾次：<span class="nw">cnt = ' + fmt(cnt) + '</span>。' });
    for (let k = 1; k < 10; k++) cnt[k] += cnt[k - 1];
    steps.push({ exp, a: a.slice(), cnt: cnt.slice(), out: out.slice(), i: -1,
      hiOut: -1,
      cue: 'exp = ' + exp + ' · 前綴和',
      txt: '每一格加上前一格：<span class="nw">cnt = ' + fmt(cnt) + '</span>。' });
    for (let i = n - 1; i >= 0; i--) {
      const d = Math.floor(a[i] / exp) % 10;
      const pos = --cnt[d];
      out[pos] = a[i];
      steps.push({ exp, a: a.slice(), cnt: cnt.slice(), out: out.slice(), i, hiOut: pos,
        cue: 'exp = ' + exp + ' · i = ' + i,
        txt: 'x = ' + a[i] + '，' + PLACE[exp] + '是 ' + d + ' → <span class="nw"><mark>output[' + pos + '] = ' + a[i] + '</mark></span>。' });
    }
    a = out.slice();
    const last = steps[steps.length - 1];
    last.txt += exp === 1
      ? '這一趟的 output <span class="nw">' + fmt(a) + '</span> 是下一趟的輸入。'
      : '十位做完，<span class="nw">答案是 <mark>' + fmt(a) + '</mark></span>。';
  });

  // 黃 = 這一步數值改變的 cnt 格子(和上一步比),以及這一步剛放進 output 的那一格
  steps.forEach((S, k) => { const P = k ? steps[k - 1].cnt : S.cnt;
    S.hiCnt = S.cnt.map((v, j) => v !== P[j] ? j : -1).filter(j => j >= 0); });

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 282;
  let s = 0, tm = null;
  function fit() {
    const r = cv.getBoundingClientRect(), k = r.width / W, d = window.devicePixelRatio || 1;
    cv.style.height = (H * k) + 'px'; cv.width = r.width * d; cv.height = H * k * d;
    ctx.setTransform(k * d, 0, 0, k * d, 0, 0);
    if (GP.lockLabel) GP.lockLabel(lab, steps.map(S => '<span class="cue">' + S.cue + '</span><br>' + S.txt));
    draw();
  }
  // 格子:kind = 'cur'(紅,這一步處理的 a[i])/'new'(黃,這一步寫入)/'empty'(虛線,還沒放)/''
  function cell(x, y, w, h, v, kind) {
    let fill = C.cell, stroke = C.line, lw = 1, tc = C.ink, dash = null, wt = 400;
    if (kind === 'cur') { fill = C.redBg; stroke = C.red; lw = 2.4; tc = '#992424'; wt = 700; }
    if (kind === 'new') { fill = C.marker; stroke = C.amber; lw = 2.2; tc = C.markerT; wt = 700; }
    if (kind === 'empty') { fill = null; dash = [4, 3]; tc = C.faint; }
    rr(ctx, x, y, w, h, 6, { fill, stroke, lw, dash });
    text(ctx, kind === 'empty' ? '·' : String(v), x + w / 2, y + h / 2, { size: 16, align: 'center', weight: wt, color: tc });
  }
  function draw() {
    const S = steps[s];
    ctx.clearRect(0, 0, W, H);

    // 帶 1:這一趟的輸入
    title(ctx, '這一趟的輸入（exp = ' + S.exp + '，看' + PLACE[S.exp] + '）', 8, 12);
    S.a.forEach((v, k) => {
      const x = 8 + k * 62;
      cell(x, 34, 54, 36, v, k === S.i ? 'cur' : '');
      text(ctx, '[' + k + ']', x + 27, 84, { size: 12, align: 'center', color: C.dim });
    });

    // 圖例
    const lg = (y, kind, t) => {
      const o = kind === 'cur' ? { fill: C.redBg, stroke: C.red, lw: 2 }
        : kind === 'new' ? { fill: C.marker, stroke: C.amber, lw: 2 } : { stroke: C.line, lw: 1, dash: [3, 2] };
      rr(ctx, 338, y - 8, 16, 16, 4, o);
      text(ctx, t, 362, y, { size: 12, color: C.dim });
    };
    lg(32, 'cur', '紅 = 這一步處理的 a[i]');
    lg(52, 'new', '黃 = 這一步改變的 cnt，');
    text(ctx, '和剛放進 output 的格子', 362, 68, { size: 12, color: C.dim });
    lg(88, 'empty', '虛線 = output 還沒放');

    // 帶 2:cnt
    title(ctx, 'cnt', 8, 108);
    S.cnt.forEach((v, k) => {
      const x = 8 + k * 48;
      cell(x, 130, 42, 36, v, S.hiCnt.includes(k) ? 'new' : '');
      text(ctx, String(k), x + 21, 180, { size: 12, align: 'center', color: C.dim });
    });

    // 帶 3:output
    title(ctx, 'output', 8, 204);
    S.out.forEach((v, k) => {
      const x = 8 + k * 62;
      cell(x, 226, 54, 36, v, v === null ? 'empty' : (k === S.hiOut ? 'new' : ''));
      text(ctx, '[' + k + ']', x + 27, 274, { size: 12, align: 'center', color: C.dim });
    });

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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', '這一趟的輸入（exp = 1，看個位十位）cnt output 紅黃虛線 = 這一步處理的 a[i] 改變的，和剛放進格子 還沒放 0123456789[]·').then(fit, fit);
})();
