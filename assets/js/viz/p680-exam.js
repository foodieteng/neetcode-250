/* ============================================================
   p680-exam.js — 680 Valid Palindrome II · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的寫法產生:
   主迴圈 l、r 從兩端往內比;第一次不符時先跑「刪左」的子檢查,
   不成立才跑「刪右」的子檢查(|| 短路),子檢查不再容錯。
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

  // ---- 模擬(與 code.html 同一套邏輯,每次比較記一步) ----
  const S0 = 'abccbca', N = S0.length;
  const steps = [];
  const res = { left: null, right: null, ret: null };
  let fresh = null;                       // 這一步剛算出的結果格
  const snap = o => steps.push(Object.assign({ res: Object.assign({}, res), fresh }, o));
  const NAME = { main: '主迴圈', left: '刪左檢查', right: '刪右檢查' };

  // 普通回文檢查:outer = 主迴圈已配對的格子,skip = 這次跳過的格子
  function isPalindrome(l, r, phase, outer, skip) {
    const own = [];
    while (l < r) {
      const eq = S0[l] === S0[r];
      if (!eq) {
        res[phase] = false; fresh = phase;
        if (phase === 'right') res.ret = false;
        snap({ phase, l, r, cmp: [l, r], eq, blue: outer.concat(own), skip,
          cue: '刪' + (phase === 'left' ? '左' : '右') + ' · 比較 idx ' + l + '、' + r,
          txt: S0[l] + ' ≠ ' + S0[r] + ' → 刪' + (phase === 'left' ? '左' : '右') + '<mark>不成立</mark>' + (phase === 'left' ? '，接著試刪右。' : '。') });
        return false;
      }
      fresh = null;
      snap({ phase, l, r, cmp: [l, r], eq, blue: outer.concat(own), skip,
        cue: '刪' + (phase === 'left' ? '左' : '右') + ' · 比較 idx ' + l + '、' + r,
        txt: (own.length ? '' : '跳過 idx ' + skip + '。') + S0[l] + ' == ' + S0[r] + ' → 往內走。' });
      own.push(l, r);
      l++; r--;
    }
    res[phase] = true; fresh = phase;
    if (phase === 'right' || res.left !== false) res.ret = true;
    snap({ phase, l, r, cmp: null, eq: null, blue: outer.concat(own), skip, end: true,
      cue: '刪' + (phase === 'left' ? '左' : '右') + ' · l = ' + l + '、r = ' + r,
      txt: '<span class="nw">l &gt; r</span>，迴圈結束 → 刪' + (phase === 'left' ? '左' : '右') + '成立，回傳 <mark>true</mark>。刪掉 idx ' + skip + ' 後的字串是回文。' });
    return true;
  }

  (function validPalindrome() {
    let l = 0, r = N - 1;
    const outer = [];
    snap({ phase: 'main', l, r, cmp: null, eq: null, blue: [], skip: -1, cue: '準備開始',
      txt: '<span class="nw">l = ' + l + '</span>、<span class="nw">r = ' + r + '</span>，還沒比較任何字元。' });
    while (l < r) {
      const eq = S0[l] === S0[r];
      if (eq) {
        snap({ phase: 'main', l, r, cmp: [l, r], eq, blue: outer.slice(), skip: -1, cue: '主迴圈 · 比較 idx ' + l + '、' + r,
          txt: S0[l] + ' == ' + S0[r] + ' → 往內走，<span class="nw">l = ' + (l + 1) + '</span>、<span class="nw">r = ' + (r - 1) + '</span>。' });
        outer.push(l, r);
        l++; r--;
      } else {
        snap({ phase: 'main', l, r, cmp: [l, r], eq, blue: outer.slice(), skip: -1, cue: '主迴圈 · 比較 idx ' + l + '、' + r,
          txt: S0[l] + ' ≠ ' + S0[r] + ' → 第一次不符。先試刪掉 idx ' + l + '，不成立再試刪掉 idx ' + r + '。' });
        const ok = isPalindrome(l + 1, r, 'left', outer, l) || isPalindrome(l, r - 1, 'right', outer, r);
        if (!ok) res.ret = false;
        return ok;
      }
    }
    res.ret = true;
    return true;
  })();

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 262;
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
    text(ctx, label, x + w / 2, y + 17, { size: 15, align: 'center', color: o.tc || C.ink, weight: o.bold ? 700 : 400 });
  }
  function slash(x, y, w, h) {
    ctx.strokeStyle = C.dim; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + 5, y + h - 5); ctx.lineTo(x + w - 5, y + 5); ctx.stroke();
  }
  function resBox(x, y, w, name, v, isFresh, isRet) {
    if (v === null) { box(x, y, w, name + '：·', { dash: [4, 3] }); return; }
    const t = name + '：' + (v ? 'true' : 'false');
    if (isRet) box(x, y, w, t, { fill: C.okBg, stroke: C.ok, tc: C.okT, lw: 2, bold: true });
    else if (isFresh) box(x, y, w, t, { fill: C.marker, stroke: C.blue, tc: C.markerT, bold: true });
    else box(x, y, w, t, {});
  }
  function draw() {
    const S = steps[s], x0 = 8, cw = 58, g = 10, cx0 = 17;
    ctx.clearRect(0, 0, W, H);

    // 帶 1:字串 s、比較中的兩格(紅框)、指標 ▲ l / ▲ r
    title(ctx, '字串 s', x0, 12);
    for (let k = 0; k < N; k++) {
      const x = cx0 + k * (cw + g);
      const cur = S.cmp && (k === S.cmp[0] || k === S.cmp[1]);
      const yel = cur && S.eq, blu = S.blue.indexOf(k) >= 0, skip = k === S.skip;
      text(ctx, String(k), x + cw / 2, 42, { size: 12, align: 'center', color: cur ? C.red : C.faint, weight: cur ? 700 : 400 });
      let fill = C.cell, tc = skip ? C.faint : C.ink;
      if (yel) { fill = C.marker; tc = C.markerT; } else if (blu) { fill = C.blueBg; tc = C.blueT; }
      rr(ctx, x, 54, cw, 40, 7, { fill, stroke: cur ? C.red : (blu || yel ? C.blue : C.line), lw: cur ? 2.6 : 1 });
      text(ctx, S0[k], x + cw / 2, 74, { size: 18, align: 'center', color: tc, weight: yel ? 700 : 400 });
      if (skip) slash(x, 54, cw, 40);
    }
    const px = i => cx0 + i * (cw + g) + cw / 2;
    if (S.l >= 0 && S.l < N) text(ctx, '▲ l', px(S.l), 113, { size: 14, align: 'center', color: C.ink, weight: 700 });
    if (S.r >= 0 && S.r < N) text(ctx, '▲ r', px(S.r), 113, { size: 14, align: 'center', color: C.ink, weight: 700 });

    // 帶 2:這一步(哪一條檢查、比較結果、三個結果格)
    title(ctx, '這一步', x0, 138);
    const y = 160;
    box(x0, y, 84, NAME[S.phase], {});
    const cmpT = S.cmp ? S0[S.cmp[0]] + (S.eq ? ' == ' : ' ≠ ') + S0[S.cmp[1]] : (S.end ? 'l > r' : '·');
    box(x0 + 94, y, 76, cmpT, S.cmp ? { stroke: C.red, lw: 2 } : (S.end ? {} : { dash: [4, 3] }));
    resBox(x0 + 180, y, 96, '刪左', S.res.left, S.fresh === 'left', false);
    resBox(x0 + 286, y, 96, '刪右', S.res.right, S.fresh === 'right', false);
    resBox(x0 + 392, y, 92, '回傳', S.res.ret, false, true);

    // 帶 3:圖例(canvas 上每一種顏色、記號)
    const items = [
      [
        { t: '紅框 = 這一步比較的兩格', d: (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.cell, stroke: C.red, lw: 2.2 }) },
        { t: '黃 = 剛配對／剛算出', d: (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.marker, stroke: C.blue }) },
        { t: '藍 = 已配對', d: (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.blueBg, stroke: C.blue }) }
      ],
      [
        { t: '斜線 = 跳過的格子', d: (x, cy) => { rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.cell, stroke: C.line }); ctx.strokeStyle = C.dim; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x + 3, cy + 4); ctx.lineTo(x + 11, cy - 4); ctx.stroke(); } },
        { t: '虛線 · = 還沒算出', d: (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.cell, stroke: C.line, dash: [3, 2] }) },
        { t: '綠 = 回傳值', d: (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.okBg, stroke: C.ok }) },
        { t: '▲ = 指標', d: null }
      ]
    ];
    items.forEach((row, r) => {
      const cy = 216 + r * 28;
      let x = x0;
      row.forEach(it => {
        if (it.d) { it.d(x, cy); x += 20; }
        x += text(ctx, it.t, x, cy, { size: 13, color: C.dim }) + 18;
      });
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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', '字串 s abccbca 這一步主迴圈刪左右檢查 == ≠ l > r ▲ ·：truefalse回傳紅框比較的兩格黃剛配對／算出藍已斜線跳過格子虛線還沒綠值指標 0123456').then(fit, fit);
})();
