/* ============================================================
   p1092-exam.js — 1092 Shortest Common Supersequence · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的寫法產生:先填好 LCS 表,
   再從 dp[m][n] 往回走(相等 → 左上;dp[i-1][j] >= dp[i][j-1] → 寫 str1、往上;否則寫 str2、往左),
   兩個 while 收尾,最後 reverse。範例 = 官方範例 1(和 PHASE A 的 Trace 相同)。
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

  // ---- 模擬(和 code.html 同一套邏輯) ----
  const A = 'abac', B = 'cab', m = A.length, n = B.length;
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++)
    dp[i][j] = A[i - 1] === B[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);

  const steps = [], path = [];
  let res = '', i = m, j = n;
  const nw = t => '<span class="nw">' + t + '</span>';
  const push = o => steps.push(Object.assign({ res, path: path.slice(), cur: null, read: [], add: -1, done: false }, o));
  push({ cur: [i, j], cue: '準備回推',
    txt: 'LCS 表已經填好,' + nw('dp[4][3] = <mark>2</mark>') + '。從右下角往回走,字元從後往前加進 res。' });
  while (i > 0 && j > 0) {
    const a = A[i - 1], b = B[j - 1], at = [i, j];
    path.push(at);
    let txt, read = [];
    if (a === b) {
      res += a; txt = a + ' 和 ' + b + ' 相等 → 加一次 <mark>' + a + '</mark>,往左上。';
      i--; j--;
    } else if (dp[i - 1][j] >= dp[i][j - 1]) {
      res += a; read = [[i - 1, j], [i, j - 1]];
      txt = a + ' ≠ ' + b + ',' + nw('上 ' + dp[i - 1][j] + ' ≥ 左 ' + dp[i][j - 1]) + ' → 加 str1 的 <mark>' + a + '</mark>,往上。';
      i--;
    } else {
      res += b; read = [[i - 1, j], [i, j - 1]];
      txt = a + ' ≠ ' + b + ',' + nw('上 ' + dp[i - 1][j] + ' < 左 ' + dp[i][j - 1]) + ' → 加 str2 的 <mark>' + b + '</mark>,往左。';
      j--;
    }
    push({ cur: at, read, add: res.length - 1, cue: nw('i = ' + at[0] + ' · j = ' + at[1]), txt: txt + ' res = ' + nw('"' + res + '"') + '。' });
  }
  path.push([i, j]);
  push({ cur: [i, j], cue: '主迴圈結束', txt: nw('i = ' + i + ',j = ' + j) + ',有一邊已經走完,迴圈停下來。另一邊可能還有字元沒寫。' });
  while (i > 0) { res += A[--i]; push({ cur: [i, j], add: res.length - 1, cue: '收尾 · str1', txt: '把 str1 剩下的 <mark>' + A[i] + '</mark> 加進去,res = ' + nw('"' + res + '"') + '。' }); }
  while (j > 0) { res += B[--j]; push({ cur: [i, j], add: res.length - 1, cue: '收尾 · str2', txt: '把 str2 剩下的 <mark>' + B[j] + '</mark> 加進去,res = ' + nw('"' + res + '"') + '。' }); }
  const ans = res.split('').reverse().join('');
  push({ cur: [i, j], done: true, cue: 'reverse', txt: 'res 是倒著寫的,反轉後得到答案 <mark>"' + ans + '"</mark>,長度 ' + nw('4 + 3 − 2 = <mark>5</mark>') + '。' });

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 266;
  const TX = 44, TY = 44, CW = 40, CH = 30, G = 4;     // dp 表左上角、格子大小
  const cx = c => TX + c * (CW + G), cy = r => TY + r * (CH + G);
  let s = 0, tm = null;
  function fit() {
    const r = cv.getBoundingClientRect(), k = r.width / W, d = window.devicePixelRatio || 1;
    cv.style.height = (H * k) + 'px'; cv.width = r.width * d; cv.height = H * k * d;
    ctx.setTransform(k * d, 0, 0, k * d, 0, 0);
    if (GP.lockLabel) GP.lockLabel(lab, steps.map(S => '<span class="cue">' + S.cue + '</span><br>' + S.txt));
    draw();
  }
  const has = (list, r, c) => list.some(p => p[0] === r && p[1] === c);
  function draw() {
    const S = steps[s];
    ctx.clearRect(0, 0, W, H);

    // 帶 1(左):LCS 表
    title(ctx, 'LCS 表', 8, 8);
    const colH = ['∅'].concat(B.split('')), rowH = ['∅'].concat(A.split(''));
    colH.forEach((h, c) => text(ctx, h, cx(c) + CW / 2, TY - 10, { size: 14, align: 'center', color: c ? C.ink : C.faint }));
    rowH.forEach((h, r) => text(ctx, h, TX - 16, cy(r) + CH / 2, { size: 14, align: 'center', color: r ? C.ink : C.faint }));
    for (let r = 0; r <= m; r++) for (let c = 0; c <= n; c++) {
      const isCur = S.cur && S.cur[0] === r && S.cur[1] === c && !S.done;
      const isRead = has(S.read, r, c), onPath = has(S.path, r, c);
      let fill = C.cell, stroke = C.line, lw = 1, tc = (r && c) ? C.ink : C.faint;
      if (onPath) { fill = C.blueBg; stroke = C.blue; tc = C.blueT; }
      if (isRead) { fill = C.marker; stroke = C.line2; tc = C.markerT; }
      if (isCur) { fill = C.redBg; stroke = C.red; lw = 2.4; tc = '#992424'; }
      rr(ctx, cx(c), cy(r), CW, CH, 6, { fill, stroke, lw });
      text(ctx, String(dp[r][c]), cx(c) + CW / 2, cy(r) + CH / 2 + 1, { size: 15, align: 'center', weight: isCur ? 700 : 400, color: tc });
    }

    // 帶 1(右):res
    const RX = 236;
    title(ctx, 'res(倒著寫)', RX, 8);
    const RC = 34;
    if (!S.res.length) text(ctx, '(還是空的)', RX, 58, { size: 14, color: C.faint });
    S.res.split('').forEach((ch, k) => {
      const on = k === S.add;
      rr(ctx, RX + k * (RC + 6), 42, RC, RC, 6, { fill: on ? C.marker : C.cell, stroke: on ? C.line2 : C.line, lw: on ? 2 : 1 });
      text(ctx, ch, RX + k * (RC + 6) + RC / 2, 60, { size: 16, align: 'center', color: on ? C.markerT : C.ink });
    });

    title(ctx, '答案(reverse 之後)', RX, 104);
    if (S.done) {
      ans.split('').forEach((ch, k) => {
        rr(ctx, RX + k * (RC + 6), 138, RC, RC, 6, { fill: C.okBg, stroke: C.ok, lw: 1.6 });
        text(ctx, ch, RX + k * (RC + 6) + RC / 2, 156, { size: 16, align: 'center', color: C.okT });
      });
    } else {
      rr(ctx, RX, 138, RC, RC, 6, { fill: C.cell, stroke: C.line, lw: 1, dash: [4, 3] });
      text(ctx, '·', RX + RC / 2, 156, { size: 16, align: 'center', color: C.faint });
    }

    // 圖例
    const key = (x, y, fill, stroke, t) => { rr(ctx, x, y - 8, 16, 16, 4, { fill, stroke, lw: 1.4 }); text(ctx, t, x + 22, y + 1, { size: 12, color: C.dim }); };
    key(8, 228, C.redBg, C.red, '紅 = 現在這一格');
    key(236, 228, C.marker, C.line2, '黃 = 這一步讀到 / 剛加入');
    key(8, 250, C.blueBg, C.blue, '藍 = 走過的格子');
    key(236, 250, C.okBg, C.ok, '綠 = 答案（虛線 = 還沒算出）');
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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', 'LCS 表res(倒著寫)答案(reverse 之後)還是空的紅現在這一格黃讀到剛加入藍走過的格子綠最後的答案∅abc0123456789·').then(fit, fit);
})();
