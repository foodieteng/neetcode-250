/* ============================================================
   p304-exam.js — 304 Range Sum Query 2D - Immutable · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 建構子的雙層迴圈產生:
   prefix 開 (m+1)×(n+1) 全 0,i 從 1 到 m、j 從 1 到 n,
   prefix[i][j] = prefix[i-1][j] + prefix[i][j-1] - prefix[i-1][j-1] + matrix[i-1][j-1]。
   範例 matrix = [[2,0,1],[1,4,3],[3,1,2]](和 PHASE A 的 Trace 相同,和填充題的資料不同)。
   需先載入 _gridpaper.js(window.GP)。
   ============================================================ */
(function () {
  const cv = document.getElementById('ep-viz-canvas');
  if (!cv || !window.GP) return;
  const { C, rr, text, title, pill } = GP;
  const ctx = cv.getContext('2d');
  const $ = id => document.getElementById(id);
  const lab = $('ep-viz-label'), stp = $('ep-viz-step');
  const bReset = $('ep-viz-reset'), bPrev = $('ep-viz-prev'), bPlay = $('ep-viz-play'), bNext = $('ep-viz-next');

  // ---- 模擬(與 code.html 的建構子同一套邏輯) ----
  const M = [[2, 0, 1], [1, 4, 3], [3, 1, 2]];
  const m = M.length, n = M[0].length;
  const f = v => String(v).replace('-', '−');                 // 負號用 U+2212
  const nw = t => '<span class="nw">' + t + '</span>';
  const P = [];
  for (let i = 0; i <= m; i++) P.push(new Array(n + 1).fill(0));
  const filled = [];                                           // filled[i][j]:這一格已經寫入
  for (let i = 0; i <= m; i++) filled.push(new Array(n + 1).fill(false));
  const snap = () => ({ P: P.map(r => r.slice()), F: filled.map(r => r.slice()) });
  const steps = [];
  steps.push(Object.assign(snap(), { i: -1, j: -1, cue: '準備開始',
    txt: 'prefix 比 matrix 多一列、一行，第 0 列和第 0 行先填 0。接著 i 一列一列往下，每一列 j 由左往右填。' }));
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const up = P[i - 1][j], left = P[i][j - 1], ul = P[i - 1][j - 1], self = M[i - 1][j - 1];
      P[i][j] = up + left - ul + self;
      filled[i][j] = true;
      steps.push(Object.assign(snap(), { i, j, up, left, ul, self, val: P[i][j], cue: 'i = ' + i + ' · j = ' + j,
        txt: nw('prefix[' + i + '][' + j + '] = ' + f(up) + ' + ' + f(left) + ' − ' + f(ul) + ' + ' + f(self) + ' = <mark>' + f(P[i][j]) + '</mark>') +
          '。綠色的 matrix 格是 ' + nw('matrix[' + (i - 1) + '][' + (j - 1) + '] = ' + f(self)) + '。' }));
    }
  }
  const last = steps[steps.length - 1];
  last.txt += '全部填完，' + nw('prefix[' + m + '][' + n + '] = <mark>' + f(last.val) + '</mark>') + '。';

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 412;
  const MX = 36, MP = 50, MW = 44;          // matrix:格子左緣、間距、寬
  const PX = 278, PP = 54, PW = 48;         // prefix
  const TOP = 62, RP = 40, CH = 34;         // 第一列上緣、列距、格高
  let s = 0, tm = null;
  function fit() {
    const r = cv.getBoundingClientRect(), k = r.width / W, d = window.devicePixelRatio || 1;
    cv.style.height = (H * k) + 'px'; cv.width = r.width * d; cv.height = H * k * d;
    ctx.setTransform(k * d, 0, 0, k * d, 0, 0);
    if (GP.lockLabel) GP.lockLabel(lab, steps.map(S => '<span class="cue">' + S.cue + '</span><br>' + S.txt));
    draw();
  }
  const ST = {
    red: { fill: C.redBg, stroke: C.red, lw: 2.6 },
    blue: { fill: C.blueBg, stroke: C.blue, lw: 1.6 },
    yel: { fill: C.marker, stroke: C.amber, lw: 2 },
    grn: { fill: C.okBg, stroke: C.ok, lw: 2.2 },
    plain: { fill: C.cell, stroke: C.line, lw: 1 },
    empty: { fill: C.cell, stroke: C.line, lw: 1, dash: [4, 3] }
  };
  const TC = { red: '#992424', blue: C.blueT, yel: C.markerT, grn: C.okT, plain: C.ink, empty: C.faint, zero: C.faint };
  function cell(x, y, w, v, kind) {
    const o = kind === 'zero' ? ST.plain : ST[kind];
    rr(ctx, x, y, w, CH, 7, o);
    text(ctx, v, x + w / 2, y + CH / 2, { size: 16, align: 'center', weight: kind === 'red' || kind === 'grn' ? 700 : 400, color: TC[kind] });
  }
  function draw() {
    const S = steps[s];
    ctx.clearRect(0, 0, W, H);

    // 帶 1 左:matrix(綠 = 這一步加的 matrix 格;白 = 這一步沒用到)
    title(ctx, 'matrix', 8, 10);
    for (let c = 0; c < n; c++) text(ctx, String(c), MX + c * MP + MW / 2, 44, { size: 12, align: 'center', color: C.dim });
    for (let r = 0; r < m; r++) {
      text(ctx, String(r), 20, TOP + r * RP + CH / 2, { size: 12, align: 'center', color: C.dim });
      for (let c = 0; c < n; c++) cell(MX + c * MP, TOP + r * RP, MW, f(M[r][c]), r === S.i - 1 && c === S.j - 1 ? 'grn' : 'plain');
    }

    // 帶 1 右:prefix(紅 = 要填的格;藍 = 加的兩格;黃 = 減的格;白 = 這一步沒用到;虛線 = 還沒填;灰字 0 = 第 0 列、第 0 行)
    title(ctx, 'prefix', PX - 16, 10);
    for (let c = 0; c <= n; c++) text(ctx, String(c), PX + c * PP + PW / 2, 44, { size: 12, align: 'center', color: C.dim });
    for (let r = 0; r <= m; r++) {
      text(ctx, String(r), PX - 16, TOP + r * RP + CH / 2, { size: 12, align: 'center', color: C.dim });
      for (let c = 0; c <= n; c++) {
        let kind;
        if (r === 0 || c === 0) kind = 'zero';
        else kind = S.F[r][c] ? 'plain' : 'empty';
        if (S.i > 0) {
          if (r === S.i && c === S.j) kind = 'red';
          else if ((r === S.i - 1 && c === S.j) || (r === S.i && c === S.j - 1)) kind = 'blue';
          else if (r === S.i - 1 && c === S.j - 1) kind = 'yel';
        }
        cell(PX + c * PP, TOP + r * RP, PW, kind === 'empty' ? '·' : f(S.P[r][c]), kind);
      }
    }

    // 帶 2:這一步的算式(顏色和上面的格子對應)
    title(ctx, '這一步的算式', 8, 234);
    if (S.i < 0) {
      text(ctx, '還沒開始填', 8, 272, { size: 15, color: C.faint });
    } else {
      const parts = [
        ['+ ' + f(S.up), 'blue'], ['+ ' + f(S.left), 'blue'], ['− ' + f(S.ul), 'yel'], ['+ ' + f(S.self), 'grn'], ['= ' + f(S.val), 'red']
      ];
      let x = 8;
      parts.forEach(([t, kind]) => {
        const o = ST[kind];
        const w = pill(ctx, x, 272, t, { size: 15, fill: o.fill, stroke: o.stroke, lw: Math.min(o.lw, 2), color: TC[kind] });
        x += w + 14;
      });
    }

    // 帶 3:圖例(canvas 上每一種顏色、每一種框都在這裡)
    ctx.strokeStyle = C.line; ctx.lineWidth = 1; ctx.setLineDash([4, 3]);
    ctx.beginPath(); ctx.moveTo(8, 300); ctx.lineTo(W - 8, 300); ctx.stroke(); ctx.setLineDash([]);
    const key = (x, y, o, mark, mc, t) => {
      rr(ctx, x, y - 9, 18, 18, 4, o);
      if (mark) text(ctx, mark, x + 9, y, { size: 12, align: 'center', color: mc });
      text(ctx, t, x + 26, y, { size: 13, color: C.dim });
    };
    key(8, 320, ST.red, '', '', '紅 = 這一步要填的格');
    key(250, 320, ST.grn, '', '', '綠 = 這一步加的 matrix 格');
    key(8, 346, ST.blue, '', '', '藍 = 這一步加的兩格');
    key(250, 346, ST.yel, '', '', '黃 = 這一步減的格');
    key(8, 372, ST.plain, '', '', '白 = 這一步沒用到');
    key(250, 372, ST.empty, '·', C.faint, '虛線 · = 還沒填');
    key(8, 398, ST.plain, '0', C.faint, '灰字 0 = 第 0 列、第 0 行');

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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', 'matrix prefix 這一步的算式還沒開始填紅綠藍黃白虛線灰字要的格加沒用到兩減第列行 0123456789[]=·+−').then(fit, fit);
})();
