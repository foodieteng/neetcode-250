/* ============================================================
   p169-exam.js — 169 Majority Element · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的寫法產生:
   cnt == 0 → 換人、cnt = 1;同票 → cnt++;異票 → cnt--。
   範例 [2,2,1,1,1,2,2](官方範例 2,和 PHASE A 的 Trace 相同)。
   「一局」= 從換人那一步到 cnt 回到 0 的那一段。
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
  const NUMS = [2, 2, 1, 1, 1, 2, 2];
  const n = NUMS.length;
  const steps = [];
  let cnt = 0, candidate = 0, start = -1;
  steps.push({ i: -1, cnt, candidate, start: -1, end: -1, chC: false, chN: false, tie: false, ret: null, cue: '準備開始',
    txt: '<span class="nw">cnt = 0</span>、<span class="nw">candidate = 0</span>。從 <span class="nw">i = 0</span> 開始，每個數字只看一次。' });
  for (let i = 0; i < n; i++) {
    const num = NUMS[i];
    let txt, chC = false;
    if (cnt === 0) {
      cnt++; candidate = num; start = i; chC = true;
      txt = 'cnt 是 0，沒有候選人 → <span class="nw">candidate = <mark>' + num + '</mark></span>，<span class="nw">cnt = 1</span>，開始新的一局。';
    } else if (candidate === num) {
      cnt++;
      txt = num + ' 和 candidate 相同 → 加一票，<span class="nw">cnt = <mark>' + cnt + '</mark></span>。';
    } else {
      cnt--;
      txt = num + ' 和 candidate ' + candidate + ' 不同 → 互相抵銷一票，<span class="nw">cnt = <mark>' + cnt + '</mark></span>。';
    }
    const tie = cnt === 0;
    if (tie) txt += '這一局 <span class="nw">[' + NUMS.slice(start, i + 1).join(',') + ']</span> 打平，下一個數字換人。';
    steps.push({ i, cnt, candidate, start, end: i, chC, chN: true, tie, ret: null, cue: 'i = ' + i + ' · num = ' + num, txt });
  }
  steps.push({ i: n, cnt, candidate, start, end: n - 1, chC: false, chN: false, tie: false, ret: candidate, cue: '迴圈結束',
    txt: '全部掃完，最後一局還沒打平（<span class="nw">cnt = ' + cnt + '</span>）→ <span class="nw">return <mark>' + candidate + '</mark></span>。' });

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 272;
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
    title(ctx, 'nums(一次掃一個)', X0, 10);
    NUMS.forEach((v, k) => {
      const x = X0 + k * STEP, y = 32, cur = k === S.i;
      const inRound = S.start >= 0 && k >= S.start && k <= S.end;
      const done = S.start >= 0 && k < S.start;                 // 前面已經打平的局
      const todo = k > S.end;                                     // 還沒掃到
      let o = { fill: C.cell, stroke: C.line, lw: 1 }, tc = C.ink;
      if (todo) { o = { stroke: C.line, lw: 1, dash: [4, 3] }; tc = C.ink; }
      if (done) { o = { fill: GREY, stroke: C.line, lw: 1 }; tc = C.faint; }
      if (inRound) { o = { fill: C.blueBg, stroke: C.blue, lw: 1.4 }; tc = C.blueT; }
      if (cur) { o = { fill: C.redBg, stroke: C.red, lw: 2.6 }; tc = '#992424'; }
      rr(ctx, x, y, CW, 40, 7, o);
      text(ctx, String(v), x + CW / 2, y + 20, { size: 17, align: 'center', weight: cur ? 700 : 400, color: tc });
      text(ctx, '[' + k + ']', x + CW / 2, 86, { size: 12, align: 'center', color: cur ? C.red : C.dim });
    });

    // 帶 1 下:這一局的括號
    if (S.start >= 0) {
      const xa = X0 + S.start * STEP + 4, xb = X0 + S.end * STEP + CW - 4;
      ctx.strokeStyle = C.blue; ctx.lineWidth = 2; ctx.beginPath();
      ctx.moveTo(xa, 98); ctx.lineTo(xa, 105); ctx.lineTo(xb, 105); ctx.lineTo(xb, 98); ctx.stroke();
      text(ctx, S.tie ? '這一局打平' : '這一局', (xa + xb) / 2, 121, { size: 13, align: 'center', color: C.blue, weight: S.tie ? 700 : 400 });
    }

    // 帶 2:變數與回傳
    title(ctx, '目前的變數', X0, 146);
    const box = (x, w, t, on) => {
      rr(ctx, x, 168, w, 36, 8, on ? { fill: C.marker, stroke: C.amber, lw: 2 } : { fill: C.cell, stroke: C.line, lw: 1 });
      text(ctx, t, x + w / 2, 186, { size: 15, align: 'center', weight: on ? 700 : 400, color: on ? C.markerT : C.ink });
    };
    box(X0, 142, 'candidate = ' + S.candidate, S.chC);
    box(160, 106, 'cnt = ' + S.cnt, S.chN);
    title(ctx, '回傳', 290, 146);
    const done = S.ret !== null;
    rr(ctx, 290, 168, 202, 36, 8, done ? { fill: C.okBg, stroke: C.ok, lw: 2 } : { stroke: C.line, lw: 1, dash: [4, 3] });
    text(ctx, done ? 'return ' + S.ret : '還沒回傳', 391, 186, { size: 15, align: 'center', weight: done ? 700 : 400, color: done ? C.okT : C.faint });

    // 帶 3:圖例(canvas 上每一種顏色都在這裡)
    ctx.strokeStyle = C.line; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.moveTo(X0, 220); ctx.lineTo(W - 8, 220); ctx.stroke();
    const key = (x, y, o, t) => { rr(ctx, x, y - 8, 16, 16, 4, o); text(ctx, t, x + 22, y, { size: 13, color: C.dim }); };
    key(X0, 238, { fill: C.redBg, stroke: C.red, lw: 2 }, '紅 = 目前的 num');
    key(184, 238, { fill: C.blueBg, stroke: C.blue, lw: 1.4 }, '藍 = 這一局');
    key(330, 238, { fill: GREY, stroke: C.line, lw: 1 }, '灰 = 已打平的局');
    key(X0, 262, { fill: C.marker, stroke: C.amber, lw: 2 }, '黃 = 這一步剛改的變數');
    key(184, 262, { stroke: C.line, lw: 1, dash: [4, 3] }, '虛線 = 還沒輪到');
    key(330, 262, { fill: C.okBg, stroke: C.ok, lw: 2 }, '綠 = 回傳');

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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', 'nums(一次掃一個)這一局打平目前的變數回傳還沒 return candidate cnt 紅藍灰黃綠虛線目前的已打平的局這一步剛改的變數還沒輪到 0123456789[]=·').then(fit, fit);
})();
