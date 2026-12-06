/* ============================================================
   p229-exam.js — 229 Majority Element II · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的寫法產生:
   第一趟投票(==c1 → ==c2 → c1 空就收編 → c2 空就收編 → 兩邊各減 1),
   第二趟把 cnt1、cnt2 歸零重數,最後和 ⌊n/3⌋ 比。
   範例 [1,2,3,1,2,1](和 PHASE A 的 Trace 相同)。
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
  const NUMS = [1, 2, 3, 1, 2, 1];
  const n = NUMS.length, lim = Math.floor(n / 3);
  const nw = t => '<span class="nw">' + t + '</span>';
  const steps = [];
  let c1 = 0, cnt1 = 0, c2 = 0, cnt2 = 0;
  const snap = (o) => Object.assign({ c1, cnt1, c2, cnt2, pass: 1, i: -1, ch: [], verdict: null, ret: null }, o);
  steps.push(snap({ cue: '準備開始',
    txt: '四個變數都從 0 開始。第一趟投票選出兩個候選，第二趟再數它們真正出現幾次。' }));
  for (let i = 0; i < n; i++) {
    const num = NUMS[i];
    let txt, ch;
    if (num === c1) {
      txt = (cnt1 === 0 ? nw('cnt1 = 0') + '，但 c1 的值還是 ' + c1 + '。先比值：' : '') + num + ' 等於 c1 → ' + nw('cnt1 = <mark>' + (cnt1 + 1) + '</mark>') + '。';
      cnt1++; ch = ['cnt1'];
    } else if (num === c2) {
      txt = (cnt2 === 0 ? nw('cnt2 = 0') + '，但 c2 的值還是 ' + c2 + '。先比值：' : '') + num + ' 等於 c2 → ' + nw('cnt2 = <mark>' + (cnt2 + 1) + '</mark>') + '。';
      cnt2++; ch = ['cnt2'];
    } else if (cnt1 === 0) {
      c1 = num; cnt1++; ch = ['c1', 'cnt1'];
      txt = num + ' 不等於 c1、c2，而且 ' + nw('cnt1 = 0') + ' → 收編 ' + nw('c1 = <mark>' + num + '</mark>') + '、' + nw('cnt1 = 1') + '。';
    } else if (cnt2 === 0) {
      c2 = num; cnt2++; ch = ['c2', 'cnt2'];
      txt = num + ' 不等於 c1、c2，而且 ' + nw('cnt2 = 0') + ' → 收編 ' + nw('c2 = <mark>' + num + '</mark>') + '、' + nw('cnt2 = 1') + '。';
    } else {
      cnt1--; cnt2--; ch = ['cnt1', 'cnt2'];
      txt = num + ' 不是 c1 也不是 c2 → ' + nw('cnt1 = <mark>' + cnt1 + '</mark>') + '、' + nw('cnt2 = <mark>' + cnt2 + '</mark>') + '。';
    }
    if (i === n - 1) txt += '第一趟結束。';
    steps.push(snap({ pass: 1, i, ch, cue: '第一趟 · i = ' + i + ' · num = ' + num, txt }));
  }
  cnt1 = 0; cnt2 = 0;
  for (let i = 0; i < n; i++) {
    const num = NUMS[i];
    let txt = i === 0 ? '先把 cnt1、cnt2 歸零。' : '', ch = i === 0 ? ['cnt1', 'cnt2'] : [];
    if (num === c1) { cnt1++; if (!ch.length) ch = ['cnt1']; txt += num + ' 等於 c1 → ' + nw('cnt1 = <mark>' + cnt1 + '</mark>') + '。'; }
    else if (num === c2) { cnt2++; if (!ch.length) ch = ['cnt2']; txt += num + ' 等於 c2 → ' + nw('cnt2 = <mark>' + cnt2 + '</mark>') + '。'; }
    else txt += num + ' 不是候選，兩個 cnt 都不動。';
    steps.push(snap({ pass: 2, i, ch, cue: '第二趟 · i = ' + i + ' · num = ' + num, txt }));
  }
  const ans = [];
  if (cnt1 > lim) ans.push(c1);
  if (cnt2 > lim) ans.push(c2);
  const say = (name, v) => v > lim ? nw(name + ' = ' + v + ' > ' + lim) + ' → 放進答案' : nw(name + ' = ' + v) + ' 沒有大於 ' + lim + ' → 刷掉';
  steps.push(snap({ pass: 2, i: n, ch: [], verdict: [cnt1 > lim, cnt2 > lim], ret: '[' + ans.join(',') + ']', cue: '比較門檻',
    txt: nw('⌊' + n + '/3⌋ = ' + lim) + '。' + say('cnt1', cnt1) + '；' + say('cnt2', cnt2) + '。' + nw('return <mark>[' + ans.join(',') + ']</mark>') + '。' }));

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 318;
  const CW = 52, STEP = 66, X0 = 8;
  const GREY = '#e7e5de';
  let s = 0, tm = null;
  function fit() {
    const r = cv.getBoundingClientRect(), k = r.width / W, d = window.devicePixelRatio || 1;
    cv.style.height = (H * k) + 'px'; cv.width = r.width * d; cv.height = H * k * d;
    ctx.setTransform(k * d, 0, 0, k * d, 0, 0);
    if (GP.lockLabel) GP.lockLabel(lab, steps.map(S => '<span class="cue">' + S.cue + '</span><br>' + S.txt));
    draw();
  }
  function draw() {
    const S = steps[s];
    ctx.clearRect(0, 0, W, H);

    // 帶 1:nums
    title(ctx, S.pass === 1 ? 'nums · 第一趟(投票)' : 'nums · 第二趟(驗證)', X0, 10);
    text(ctx, 'n = ' + n, W - 8, 52, { size: 14, align: 'right', color: C.dim });
    NUMS.forEach((v, k) => {
      const x = X0 + k * STEP, y = 32, cur = k === S.i, todo = k > S.i;
      let o = { fill: C.cell, stroke: C.line, lw: 1 }, tc = C.ink;
      if (todo) o = { stroke: C.line, lw: 1, dash: [4, 3] };
      if (cur) { o = { fill: C.redBg, stroke: C.red, lw: 2.6 }; tc = '#992424'; }
      rr(ctx, x, y, CW, 40, 7, o);
      text(ctx, String(v), x + CW / 2, y + 20, { size: 17, align: 'center', weight: cur ? 700 : 400, color: tc });
      text(ctx, '[' + k + ']', x + CW / 2, 86, { size: 12, align: 'center', color: cur ? C.red : C.dim });
    });

    // 帶 2:四個變數
    title(ctx, '變數', X0, 112);
    const box = (x, w, y, t, name, slot) => {
      let o = { fill: C.cell, stroke: C.line, lw: 1 }, tc = C.ink, bold = false;
      if (S.verdict) {
        const ok = S.verdict[slot];
        o = ok ? { fill: C.okBg, stroke: C.ok, lw: 2 } : { fill: GREY, stroke: C.line, lw: 1 };
        tc = ok ? C.okT : C.faint; bold = ok;
      } else if (S.ch.includes(name)) { o = { fill: C.marker, stroke: C.amber, lw: 2 }; tc = C.markerT; bold = true; }
      rr(ctx, x, y, w, 36, 8, o);
      text(ctx, t, x + w / 2, y + 18, { size: 15, align: 'center', weight: bold ? 700 : 400, color: tc });
    };
    box(X0, 100, 134, 'c1 = ' + S.c1, 'c1', 0);
    box(118, 110, 134, 'cnt1 = ' + S.cnt1, 'cnt1', 0);
    box(238, 100, 134, 'c2 = ' + S.c2, 'c2', 1);
    box(348, 110, 134, 'cnt2 = ' + S.cnt2, 'cnt2', 1);

    // 帶 3:門檻與回傳
    title(ctx, '驗證', X0, 188);
    rr(ctx, X0, 210, 160, 36, 8, { fill: C.cell, stroke: C.line, lw: 1 });
    text(ctx, '門檻 ⌊' + n + '/3⌋ = ' + lim, X0 + 80, 228, { size: 15, align: 'center', color: C.ink });
    const done = S.ret !== null;
    rr(ctx, 178, 210, 280, 36, 8, done ? { fill: C.okBg, stroke: C.ok, lw: 2 } : { stroke: C.line, lw: 1, dash: [4, 3] });
    text(ctx, done ? 'return ' + S.ret : '還沒回傳', 318, 228, { size: 15, align: 'center', weight: done ? 700 : 400, color: done ? C.okT : C.faint });

    // 帶 4:圖例(canvas 上每一種顏色都在這裡)
    ctx.strokeStyle = C.line; ctx.lineWidth = 1; ctx.setLineDash([4, 3]);
    ctx.beginPath(); ctx.moveTo(X0, 262); ctx.lineTo(W - 8, 262); ctx.stroke(); ctx.setLineDash([]);
    const key = (x, y, o, t) => { rr(ctx, x, y - 8, 16, 16, 4, o); text(ctx, t, x + 22, y, { size: 13, color: C.dim }); };
    key(X0, 280, { fill: C.redBg, stroke: C.red, lw: 2 }, '紅 = 目前的 num');
    key(184, 280, { stroke: C.line, lw: 1, dash: [4, 3] }, '虛線 = 還沒輪到');
    key(330, 280, { fill: C.okBg, stroke: C.ok, lw: 2 }, '綠 = 超過門檻、回傳');
    key(X0, 304, { fill: C.marker, stroke: C.amber, lw: 2 }, '黃 = 這一步剛改的變數');
    key(184, 304, { fill: GREY, stroke: C.line, lw: 1 }, '灰 = 沒超過門檻、刷掉');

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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', 'nums · 第一趟(投票)第二趟(驗證)變數門檻⌊/3⌋還沒回傳 return 紅藍灰黃綠虛線目前的超過、刷掉這一步剛改的輪到 c1 cnt1 c2 cnt2 n 0123456789[]=,').then(fit, fit);
})();
