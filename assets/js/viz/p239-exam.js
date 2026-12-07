/* ============================================================
   p239-exam.js — 239 Sliding Window Maximum · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的寫法產生:
   每個 i:先從 back 彈掉值 <= nums[i] 的索引,再從 front 彈掉過期的索引
   (i - k >= front),放入 i;i >= k - 1 時輸出視窗最大值。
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

  // ---- 模擬(與 code.html 的寫法同一套邏輯) ----
  const nums = [6, 4, 2, 3, 5, 1], K = 3, N = nums.length, M = N - K + 1;
  const nw = t => '<span class="nw">' + t + '</span>';
  const steps = [];
  const dq = [], ans = [];
  steps.push({ i: -1, dq: [], bp: [], fp: [], ans: [], fresh: -1, done: false, cue: '準備開始',
    txt: nw('k = ' + K) + '。dq 和 ans 都是空的，i 從 0 開始。' });
  for (let i = 0; i < N; i++) {
    const bp = [], fp = [];
    while (dq.length && nums[i] >= nums[dq[dq.length - 1]]) bp.push(dq.pop());
    while (dq.length && i - K >= dq[0]) fp.push(dq.shift());
    dq.push(i);
    let fresh = -1;
    if (i >= K - 1) { ans.push(nums[dq[0]]); fresh = ans.length - 1; }
    const parts = [];
    if (bp.length) parts.push('從 back 彈掉 ' + bp.join('、') + '（' + (bp.length > 1 ? '值都 ' : '值 ') + nw('≤ ' + nums[i]) + '）');
    if (fp.length) parts.push((bp.length ? '再' : '') + '從 front 彈掉過期的 ' + fp.join('、') + '（' + nw(i + ' − ' + K + ' ≥ ' + fp[0]) + '）');
    if (!parts.length) parts.push('不用彈');
    let t = parts.join('，') + '，放入 ' + i + '。';
    if (fresh >= 0) t += '視窗 ' + nw('[' + (i - K + 1) + '..' + i + ']') + ' 的最大值是 <mark>' + ans[fresh] + '</mark>。';
    else t += '視窗還不滿 ' + K + ' 格，不輸出。';
    steps.push({ i, dq: dq.slice(), bp, fp, ans: ans.slice(), fresh, done: false,
      cue: 'i = ' + i + ' · nums[' + i + '] = ' + nums[i], txt: t });
  }
  steps.push({ i: -1, dq: dq.slice(), bp: [], fp: [], ans: ans.slice(), fresh: -1, done: true, cue: '迴圈結束',
    txt: '回傳 ' + nw('ans = <mark>[' + ans.join(',') + ']</mark>') + '。' });

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 452;
  let s = 0, tm = null;
  function fit() {
    const r = cv.getBoundingClientRect(), k = r.width / W, d = window.devicePixelRatio || 1;
    cv.style.height = (H * k) + 'px'; cv.width = r.width * d; cv.height = H * k * d;
    ctx.setTransform(k * d, 0, 0, k * d, 0, 0);
    if (GP.lockLabel) GP.lockLabel(lab, steps.map(S => '<span class="cue">' + S.cue + '</span><br>' + S.txt));
    draw();
  }
  const EMPTY = { stroke: C.faint, dash: [5, 4], tc: C.faint };
  function box(x, y, w, h, label, o) {
    rr(ctx, x, y, w, h, 8, { fill: o.fill || C.cell, stroke: o.stroke || C.line, lw: o.lw || 1, dash: o.dash });
    text(ctx, label, x + w / 2, y + h / 2, { size: o.size || 15, align: 'center', color: o.tc || C.ink, weight: o.weight || 400 });
  }
  function draw() {
    const S = steps[s], x0 = 8, cw = 70, g = 10;
    ctx.clearRect(0, 0, W, H);

    // 帶 1:nums、灰底視窗、紅框 = 目前的 i、藍 = 在 dq 裡、▲ i
    title(ctx, 'nums（k = ' + K + '）', x0, 12);
    if (S.i >= 0) {
      const lo = Math.max(0, S.i - K + 1);
      rr(ctx, x0 + lo * (cw + g) - 5, 48, (S.i - lo + 1) * (cw + g) - g + 10, 48, 10, { fill: '#ecebe4' });
    }
    for (let j = 0; j < N; j++) {
      const x = x0 + j * (cw + g), cur = j === S.i, inQ = S.dq.includes(j);
      text(ctx, String(j), x + cw / 2, 36, { size: 12, align: 'center', color: cur ? C.red : C.faint, weight: cur ? 700 : 400 });
      rr(ctx, x, 53, cw, 38, 7, { fill: inQ ? C.blueBg : C.cell, stroke: cur ? C.red : (inQ ? C.blue : C.line), lw: cur ? 2.6 : 1 });
      text(ctx, String(nums[j]), x + cw / 2, 72, { size: 17, align: 'center', color: inQ ? C.blueT : C.ink });
    }
    if (S.i >= 0) text(ctx, '▲ i', x0 + S.i * (cw + g) + cw / 2, 117, { size: 14, align: 'center', color: C.ink, weight: 700 });

    // 帶 2:這一步彈掉哪些索引
    title(ctx, '這一步彈掉', x0, 148);
    const by = 168;
    box(x0, by, 230, 34, 'back 彈掉：' + (S.bp.length ? S.bp.join('、') : '·'), S.bp.length ? {} : EMPTY);
    box(256, by, 236, 34, 'front 過期：' + (S.fp.length ? S.fp.join('、') : '·'), S.fp.length ? {} : EMPTY);

    // 帶 3:dq(存索引,左邊是 front),格子下方小字是那個索引的值
    title(ctx, 'dq（存索引，左邊是 front）', x0, 234);
    const qy = 254, qw = 90;
    if (!S.dq.length) box(x0, qy, qw, 46, '·', EMPTY);
    S.dq.forEach((j, t) => {
      const x = x0 + t * (qw + 12), fresh = !S.done && j === S.i;
      rr(ctx, x, qy, qw, 46, 8, { fill: fresh ? C.marker : C.blueBg, stroke: C.blue });
      text(ctx, String(j), x + qw / 2, qy + 16, { size: 17, align: 'center', color: fresh ? C.markerT : C.blueT, weight: fresh ? 700 : 400 });
      text(ctx, '值 ' + nums[j], x + qw / 2, qy + 35, { size: 12, align: 'center', color: C.dim });
    });

    // 帶 4:ans
    title(ctx, 'ans', x0, 332);
    const ay = 352, aw = 70;
    for (let t = 0; t < M; t++) {
      const x = x0 + t * (aw + g);
      if (t >= S.ans.length) { box(x, ay, aw, 34, '·', EMPTY); continue; }
      const o = S.done ? { fill: C.okBg, stroke: C.ok, tc: C.okT, lw: 2, weight: 700 }
        : t === S.fresh ? { fill: C.marker, stroke: C.blue, tc: C.markerT, weight: 700 }
        : { fill: C.blueBg, stroke: C.blue, tc: C.blueT };
      box(x, ay, aw, 34, String(S.ans[t]), o);
    }

    // 帶 5:圖例(canvas 上每一種顏色、記號)
    const sw = (fill, stroke, lw, dash) => (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill, stroke, lw: lw || 1, dash });
    const items = [
      { t: '紅框、▲ i = 目前的 i', d: sw(C.cell, C.red, 2.2) },
      { t: '灰底 = 目前視窗', d: sw('#ecebe4', null) },
      { t: '藍 = 在 dq／ans 裡', d: sw(C.blueBg, C.blue) },
      { t: '黃 = 這一步剛放入', d: sw(C.marker, C.blue) },
      { t: '虛線 · = 空的', d: sw(C.cell, C.faint, 1, [3, 2]) },
      { t: '綠 = 回傳的答案', d: sw(C.okBg, C.ok, 2) }
    ];
    const rows = [items.slice(0, 3), items.slice(3)];
    rows.forEach((row, ri) => {
      const cy = 414 + ri * 26;
      let x = x0;
      row.forEach(it => {
        if (it.d) { it.d(x, cy); x += 20; }
        x += text(ctx, it.t, x, cy, { size: 13, color: C.dim }) + 20;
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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', 'nums（k = 3）這一步彈掉 back 彈掉：front 過期：· dq（存索引，左邊是 front）值 ans 紅框、▲ i = 目前的 i 灰底目前視窗藍在／裡黃剛放入虛線空的綠回傳答案 0123456789、').then(fit, fit);
})();
