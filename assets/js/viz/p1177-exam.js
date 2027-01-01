/* ============================================================
   p1177-exam.js — 1177 Can Make Palindrome from Substring · 複習考卷「動畫觀察題」
   只演建 prefix 這一段：每讀一個字，就翻轉那個字母的位元。
   steps[] 由 JS 跑 code.html 的迴圈產生(官方範例 1 的 s)。需先載入 _gridpaper.js(window.GP)。
   ============================================================ */
(function () {
  const cv = document.getElementById('ep-viz-canvas');
  if (!cv || !window.GP) return;
  const { C, rr, text, title } = GP;
  const ctx = cv.getContext('2d');
  const $ = id => document.getElementById(id);
  const lab = $('ep-viz-label'), stp = $('ep-viz-step');
  const bReset = $('ep-viz-reset'), bPrev = $('ep-viz-prev'), bPlay = $('ep-viz-play'), bNext = $('ep-viz-next');

  const S0 = 'abcda', LET = 'abcd', n = S0.length;
  const pre = [0], steps = [];
  const nw = t => '<span class="nw">' + t + '</span>';
  steps.push({ i: 0, flip: -1, cue: '準備開始', txt: '還沒讀任何字，' + nw('prefix[0] = 0') + '，四個位元都是 0。' });
  for (let i = 1; i <= n; i++) {
    const c = S0.charCodeAt(i - 1) - 97;
    pre[i] = pre[i - 1] ^ (1 << c);
    steps.push({ i, flip: c, cue: 'i = ' + i + ' · 讀到 ' + S0[i - 1],
      txt: '翻轉 ' + S0[i - 1] + ' 的位元，其他照抄：' + nw('prefix[' + i + '] = ' + pre[i - 1] + ' ^ ' + (1 << c) + ' = <mark>' + pre[i] + '</mark>') + '。' });
  }

  const W = 500, H = 300;
  let s = 0, tm = null;
  function fit() {
    const r = cv.getBoundingClientRect(), k = r.width / W, d = window.devicePixelRatio || 1;
    cv.style.height = (H * k) + 'px'; cv.width = r.width * d; cv.height = H * k * d;
    ctx.setTransform(k * d, 0, 0, k * d, 0, 0);
    if (GP.lockLabel) GP.lockLabel(lab, steps.map(x => '<span class="cue">' + x.cue + '</span><br>' + x.txt));
    draw();
  }
  function box(x, y, v, o, tc, bold) {
    rr(ctx, x, y, 46, 36, 6, o);
    text(ctx, String(v), x + 23, y + 19, { size: 17, align: 'center', weight: bold ? 700 : 400, color: tc || C.ink });
  }
  function draw() {
    const S = steps[s];
    ctx.clearRect(0, 0, W, H);
    title(ctx, '字串 s', 8, 14);
    [...S0].forEach((c, k) => { const on = k === S.i - 1;
      box(112 + k * 58, 2, c, { fill: on ? C.redBg : C.cell, stroke: on ? C.red : C.line, lw: on ? 2.4 : 1 }, on ? '#992424' : C.ink, on); });

    title(ctx, '位元', 8, 70);
    [...LET].forEach((c, k) => text(ctx, c, 135 + k * 58, 70, { size: 15, align: 'center', color: C.dim }));
    const bits = (v, y, name, now) => {
      text(ctx, name, 8, y + 19, { size: 14, color: C.dim });
      [...LET].forEach((c, k) => {
        if (v === null) { box(112 + k * 58, y, '·', { stroke: C.line, dash: [4, 3] }, C.faint); return; }
        const on = now && k === S.flip, b = (v >> k) & 1;
        box(112 + k * 58, y, b, on ? { fill: C.marker, stroke: C.red, lw: 2.6 } : { fill: now ? C.cell : C.blueBg, stroke: now ? C.line : C.blue }, on ? '#412402' : now ? C.ink : C.blueT, on);
      });
    };
    bits(S.i ? pre[S.i - 1] : null, 88, S.i ? 'prefix[' + (S.i - 1) + ']' : '上一個', false);
    bits(pre[S.i], 136, 'prefix[' + S.i + ']', true);
    text(ctx, '藍 = 上一個', 362, 107, { size: 13, color: C.dim });
    text(ctx, '黃 = 剛翻轉', 362, 155, { size: 13, color: C.dim });

    title(ctx, 'prefix(int 值)', 8, 200);
    for (let k = 0; k <= n; k++) { const x = 8 + k * 62, on = k === S.i, has = k <= S.i;
      box(x, 222, has ? pre[k] : '·', on ? { fill: C.marker, stroke: C.red, lw: 2.4 } : has ? { fill: C.cell, stroke: C.line } : { stroke: C.line, dash: [4, 3] }, has ? C.ink : C.faint, on);
      text(ctx, 'i=' + k, x + 23, 274, { size: 12, align: 'center', color: C.dim }); }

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
    tm = setInterval(() => { if (s >= steps.length - 1) { stop(); return; } go(s + 1); }, 1400);
  };
  new ResizeObserver(fit).observe(cv);
  GP.ready(fit);
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', '字串位元上一個藍黃剛翻轉值讀到').then(fit, fit);
})();
