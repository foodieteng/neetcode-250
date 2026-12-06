/* ============================================================
   p271-exam.js — 271 Encode and Decode Strings · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的 encode / decode 產生:
   strs = ["1@2", "", "ab"] → s = "3@1@20@2@ab",decode 跑 3 輪。
   每一輪兩步:① 這一輪開頭的 s[i];② 找到 '@'、讀出長度、取出內容。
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

  // ---- 模擬(與 code.html 第 1 節同一套邏輯) ----
  const STRS = ['1@2', '', 'ab'];
  const s = STRS.map(t => t.length + '@' + t).join('');
  const n = s.length;
  const q = t => '"' + t + '"';
  const dec = [];
  const steps = [];
  steps.push({ i: 0, j: null, len: null, phase: 'init', dec: [], cue: '準備開始',
    txt: 's = encode(strs) 共 ' + n + ' 個字元。decode 從 <span class="nw">i = 0</span> 開始，dec 是空的。' });
  let i = 0, r = 0;
  while (i < n) {
    r++;
    const j = s.indexOf('@', i);
    const len = parseInt(s.slice(i, j), 10);
    const content = s.substr(j + 1, len);
    steps.push({ i, j: null, len: null, phase: 'start', dec: dec.slice(), cue: '第 ' + r + ' 輪 · i = ' + i,
      txt: '這一輪的開頭：<span class="nw">s[' + i + '] = \'' + s[i] + '\'</span>。' });
    dec.push(content);
    steps.push({ i, j, len, phase: 'take', dec: dec.slice(), cue: '第 ' + r + ' 輪 · j = ' + j,
      txt: '找到的 \'@\' 在 <span class="nw">j = ' + j + '</span>，前面讀出 <span class="nw">len = ' + len + '</span>，'
        + (len === 0 ? '取出空字串 <mark>""</mark>' : '取出 <mark>' + q(content) + '</mark>') + ' 加進 dec。' });
    i = j + 1 + len;
  }
  steps.push({ i, j: null, len: null, phase: 'end', dec: dec.slice(), cue: '結束 · i = ' + i,
    txt: '<span class="nw">i = ' + i + ' = n</span>，迴圈結束，dec = <mark>[' + dec.map(q).join(', ') + ']</mark>。' });

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 278;
  const CW = 38, GAP = 6, X0 = 10;
  let k = 0, tm = null;
  function fit() {
    const rc = cv.getBoundingClientRect(), sc = rc.width / W, d = window.devicePixelRatio || 1;
    cv.style.height = (H * sc) + 'px'; cv.width = rc.width * d; cv.height = H * sc * d;
    ctx.setTransform(sc * d, 0, 0, sc * d, 0, 0);
    if (GP.lockLabel) GP.lockLabel(lab, steps.map(S => '<span class="cue">' + S.cue + '</span><br>' + S.txt));
    draw();
  }
  function draw() {
    const S = steps[k];
    ctx.clearRect(0, 0, W, H);

    // 帶 1:編碼後的字串 s
    title(ctx, '編碼後的字串 s(n = ' + n + ')', X0, 12);
    for (let c = 0; c < n; c++) {
      const x = X0 + c * (CW + GAP), y = 36;
      let fill = C.cell, stroke = C.line, tc = C.ink, lw = 1, wt = 400;
      if (S.phase === 'start' && c === S.i) { fill = C.redBg; stroke = C.red; tc = '#992424'; lw = 2.6; wt = 700; }
      if (S.phase === 'take') {
        if (c >= S.i && c < S.j) { fill = C.blueBg; stroke = C.blue; tc = C.blueT; lw = 2; wt = 700; }
        else if (c === S.j) { fill = C.okBg; stroke = C.ok; tc = C.okT; lw = 2; wt = 700; }
        else if (c > S.j && c <= S.j + S.len) { fill = C.marker; stroke = C.amber; tc = C.markerT; lw = 2; wt = 700; }
      }
      rr(ctx, x, y, CW, 38, 6, { fill, stroke, lw });
      text(ctx, s[c], x + CW / 2, y + 19, { size: 17, align: 'center', weight: wt, color: tc });
      text(ctx, String(c), x + CW / 2, y + 52, { size: 12, align: 'center', color: C.dim });
    }

    // 帶 2:這一輪的變數 + 圖例
    title(ctx, '這一輪的變數', X0, 118);
    const box = (x, name, v) => {
      rr(ctx, x, 140, 96, 32, 8, { fill: C.cell, stroke: C.line, lw: 1 });
      text(ctx, name + ' = ' + (v === null || v === undefined ? '·' : v), x + 48, 156, { size: 15, align: 'center' });
    };
    box(X0, 'i', S.i);
    box(X0 + 106, 'j', S.j);
    box(X0 + 212, 'len', S.len);
    const LX = 336;
    const key = (y, fill, stroke, t) => {
      rr(ctx, LX, y - 7, 14, 14, 3, { fill, stroke, lw: 1.6 });
      text(ctx, t, LX + 22, y, { size: 12, color: C.dim });
    };
    key(122, C.redBg, C.red, '紅 = 這一輪開頭的 s[i]');
    key(141, C.blueBg, C.blue, '藍 = 讀成 len 的數字');
    key(160, C.okBg, C.ok, '綠 = 找到的 \'@\'(j)');
    key(179, C.marker, C.amber, '黃 = 這一輪取出的內容');

    // 帶 3:dec
    title(ctx, 'dec(已還原的字串)', X0, 200);
    if (!S.dec.length) {
      rr(ctx, X0, 222, 96, 36, 8, { stroke: C.line, lw: 1, dash: [4, 4] });
      text(ctx, '·', X0 + 48, 240, { size: 16, align: 'center', color: C.faint });
    }
    S.dec.forEach((t, m) => {
      const x = X0 + m * 106, isNew = S.phase === 'take' && m === S.dec.length - 1;
      rr(ctx, x, 222, 96, 36, 8, { fill: isNew ? C.marker : C.cell, stroke: isNew ? C.amber : C.line, lw: isNew ? 2 : 1 });
      text(ctx, q(t), x + 48, 240, { size: 16, align: 'center', weight: isNew ? 700 : 400, color: isNew ? C.markerT : C.ink });
      text(ctx, 'dec[' + m + ']', x + 48, 270, { size: 12, align: 'center', color: C.dim });
    });

    lab.innerHTML = '<span class="cue">' + S.cue + '</span><br>' + S.txt;
    stp.textContent = String(k).padStart(2, '0') + ' / ' + String(steps.length - 1).padStart(2, '0');
    bPrev.style.opacity = k === 0 ? 0.45 : 1; bNext.style.opacity = k === steps.length - 1 ? 0.45 : 1;
  }
  const go = t => { k = Math.max(0, Math.min(steps.length - 1, t)); draw(); };
  const stop = () => { if (tm) { clearInterval(tm); tm = null; bPlay.textContent = '播放'; } };
  bReset.onclick = () => { stop(); go(0); };
  bPrev.onclick = () => { stop(); go(k - 1); };
  bNext.onclick = () => { stop(); go(k + 1); };
  bPlay.onclick = () => {
    if (tm) { stop(); return; }
    if (k >= steps.length - 1) go(0);
    bPlay.textContent = '暫停';
    tm = setInterval(() => { if (k >= steps.length - 1) { stop(); return; } go(k + 1); }, 1100);
  };
  new ResizeObserver(fit).observe(cv);
  GP.ready(fit);
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', '編碼後的字串 s(n = 11)這一輪的變數 紅藍綠黃 = 開頭讀成數字找到取出內容 dec(已還原的字串)0123456789@ab"·[]ijlen').then(fit, fit);
})();
