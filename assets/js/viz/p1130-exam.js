/* ============================================================
   p1130-exam.js — 1130 Minimum Cost Tree From Leaf Values · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 寫法 A(monotonic stack)產生:
   底部放 INT_MAX;讀到 x 就 pop 所有 ≤ x 的 mid,付 mid × min(st.top(), x),再 push x;
   讀完後 size > 2 就 pop mid,付 mid × st.top()。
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

  // ---- 模擬(與 code.html 寫法 A 同一套邏輯)----
  const ARR = [5, 2, 1, 3], n = ARR.length, INF = Infinity;
  const st = [INF], steps = [];
  let ans = 0;
  const show = v => (v === INF ? '∞' : String(v));
  const nw = t => '<span class="nw">' + t + '</span>';
  const snap = o => steps.push(Object.assign({ st: st.slice(), ans }, o));
  snap({ k: -1, cue: '準備開始', txt: 'stack 底部先放 INT_MAX（畫成 ∞），' + nw('ans = 0') + '。按「下一步」從左往右讀。' });
  for (let k = 0; k < n; k++) {
    const x = ARR[k];
    while (st[st.length - 1] <= x) {
      const mid = st.pop(), left = st[st.length - 1], part = Math.min(left, x), term = mid * part;
      ans += term;
      snap({ k, pop: { mid, left, right: x, part, term },
        cue: '讀 x = ' + x + ' · pop ' + mid,
        txt: nw(mid + ' ≤ ' + x) + '，pop ' + mid + '。左邊大鄰居 ' + show(left) + '、右邊 ' + x + '，付 ' +
             nw(mid + ' × ' + part + ' = <mark>' + term + '</mark>') + '，' + nw('ans = ' + ans) + '。' });
    }
    st.push(x);
    snap({ k, push: true, cue: '讀 x = ' + x + ' · push',
      txt: '頂端 ' + show(st[st.length - 2]) + ' 比 ' + x + ' 大，停止 pop，push ' + nw('<mark>' + x + '</mark>') + '。' });
  }
  while (st.length > 2) {
    const mid = st.pop(), left = st[st.length - 1], term = mid * left;
    ans += term;
    snap({ k: n, fin: true, pop: { mid, left, right: null, part: left, term },
      cue: '收尾 · pop ' + mid,
      txt: '讀完了。' + mid + ' 右邊沒有更大的數，只能乘左邊的 ' + left + '：' +
           nw(mid + ' × ' + left + ' = <mark>' + term + '</mark>') + '，' + nw('ans = ' + ans) + '。' });
  }
  snap({ k: n, done: true, cue: 'size = 2 · 停',
    txt: '只剩 ∞ 和最大值 ' + st[1] + '，最大值不會消失。' + nw('答案 <mark>' + ans + '</mark>') + '。' });

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const LW = 500, H = 320, CW = 46, CH = 38, PITCH = 56;
  let s = 0, tm = null;
  const htmlOf = S => '<span class="cue">' + S.cue + '</span><br>' + S.txt;
  function fit() {
    const r = cv.getBoundingClientRect(), k = r.width / LW, d = window.devicePixelRatio || 1;
    cv.style.height = (H * k) + 'px'; cv.width = r.width * d; cv.height = H * k * d;
    ctx.setTransform(k * d, 0, 0, k * d, 0, 0);
    if (GP.lockLabel) GP.lockLabel(lab, steps.map(htmlOf));
    draw();
  }
  function cell(x, y, v, o) {
    rr(ctx, x, y, CW, CH, 7, { fill: o.fill || C.cell, stroke: o.stroke || C.line, lw: o.lw || 1, dash: o.dash });
    text(ctx, v, x + CW / 2, y + CH / 2, { size: 18, align: 'center', weight: o.bold ? 700 : 400, color: o.color || C.ink });
  }
  function draw() {
    const S = steps[s], P = S.pop;
    ctx.clearRect(0, 0, LW, H);

    // 帶 1:arr(紅框 = 這一步讀的 x;灰 = 已讀過)
    title(ctx, 'arr', 8, 12);
    for (let k = 0; k < n; k++) {
      const x = 8 + k * PITCH, cur = k === S.k;
      text(ctx, String(k), x + CW / 2, 40, { size: 12, align: 'center', color: cur ? C.red : C.dim });
      let o = {};
      if (cur) o = { fill: C.redBg, stroke: C.red, lw: 2.6, color: '#992424', bold: true };
      else if (k < S.k) o = { color: C.faint };
      cell(x, 52, String(ARR[k]), o);
    }
    text(ctx, 'ans = ' + S.ans, 492, 71, { size: 18, align: 'right', weight: 700, color: S.done ? C.okT : C.ink });

    // 帶 2:stack(底 → 頂;黃 = 剛 push;虛線紅 = 剛被 pop 的 mid)
    title(ctx, 'stack（底 → 頂）', 8, 116);
    S.st.forEach((v, j) => {
      const x = 8 + j * PITCH, top = j === S.st.length - 1;
      let o = { fill: C.blueBg, stroke: C.blue, lw: 1.2, color: C.blueT };
      if (top && S.push) o = { fill: C.marker, stroke: C.blue, lw: 1.6, color: C.markerT, bold: true };
      if (top && P) o = { fill: C.blueBg, stroke: C.blue, lw: 2.6, color: C.blueT, bold: true };
      cell(x, 138, show(v), o);
    });
    if (P) {
      const x = 8 + S.st.length * PITCH;
      cell(x, 138, String(P.mid), { stroke: C.red, lw: 2, color: C.red, dash: [4, 3] });
    }
    text(ctx, P ? 'pop' : '← 頂', 8 + (S.st.length + (P ? 1 : 0)) * PITCH - 2, 157, { size: 13, color: P ? C.red : C.dim });

    // 帶 3:這一次 pop 付多少
    title(ctx, '這一次付多少', 8, 204);
    const box = (x, w, t, on, o) => {
      rr(ctx, x, 222, w, 34, 8, { fill: (o && o.fill) || C.cell, stroke: on ? ((o && o.stroke) || C.line) : '#d3d1c7', lw: on && o ? 1.6 : 1, dash: on ? null : [3, 3] });
      text(ctx, t, x + w / 2, 239, { size: 15, align: 'center', color: on ? ((o && o.color) || C.ink) : C.faint });
    };
    const on = !!P;
    box(8, 96, 'mid = ' + (on ? P.mid : '·'), on);
    box(112, 96, '左 = ' + (on ? show(P.left) : '·'), on);
    box(216, 96, '右 = ' + (on ? (P.right === null ? '無' : P.right) : '·'), on);
    box(320, 172, on ? P.mid + ' × ' + P.part + ' = ' + P.term : '付 ·', on, on ? { fill: C.marker, stroke: C.blue, color: C.markerT } : null);

    // 圖例
    text(ctx, '紅框 = 這一步讀的 x · 粗藍框 = pop 後的新頂端（左邊大鄰居）', 8, 282, { size: 12, color: C.dim });
    text(ctx, '紅虛線 = 剛被 pop 的 mid · 黃 = 剛 push 或這次付的錢 · ∞ = INT_MAX', 8, 302, { size: 12, color: C.dim });

    lab.innerHTML = htmlOf(S);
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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', 'arr stack（底 → 頂）這一次付多少 mid 左右無付 ans 紅框讀的粗藍新頂端大鄰居虛線剛被黃 push 或這次錢 pop ∞ INT_MAX ← 0123456789×=·').then(fit, fit);
})();
