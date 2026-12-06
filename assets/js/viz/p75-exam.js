/* ============================================================
   p75-exam.js — 75 Sort Colors · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的寫法產生(l、i、r 三個指標,
   遇 0 和 nums[l] 交換、遇 2 和 nums[r] 交換、遇 1 只移動 i)。
   範例是官方範例 1 [2,0,2,1,1,0],和 PHASE A 的 Trace 相同:共 6 輪。
   每一步畫的是「這一輪做完後」的狀態;紅框標這一輪檢查的格子。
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
  const nums = [2, 0, 2, 1, 1, 0];
  const n = nums.length;
  let i = 0, l = 0, r = n - 1, round = 0;
  const steps = [];
  const snap = (o) => Object.assign({ nums: nums.slice(), l, i, r, chk: -1, sw: [], done: false }, o);
  steps.push(snap({ cue: '準備開始',
    txt: '<span class="nw">l = 0</span>、<span class="nw">i = 0</span>、<span class="nw">r = ' + r + '</span>，六格都還沒檢查。' }));
  while (i <= r) {
    round++;
    const at = i, v = nums[i];
    let txt, sw;
    if (nums[i] === 0) {
      const to = l;
      [nums[i], nums[l]] = [nums[l], nums[i]];
      sw = [at, to];
      l++; i++;
      txt = '<span class="nw">nums[' + at + '] = 0</span> → 和 <span class="nw">nums[' + to + ']</span> 交換' + (at === to ? '（同一格）' : '') +
        '，<span class="nw">l 變 ' + l + '</span>、<span class="nw">i 變 ' + i + '</span>。';
    } else if (nums[i] === 2) {
      const to = r;
      [nums[i], nums[r]] = [nums[r], nums[i]];
      sw = [at, to];
      r--;
      txt = '<span class="nw">nums[' + at + '] = 2</span> → 和 <span class="nw">nums[' + to + ']</span> 交換，<span class="nw">r 變 ' + r + '</span>。' +
        '換來的 <mark>' + nums[at] + '</mark> 還沒檢查，i 留在 ' + i + '。';
    } else {
      sw = [];
      i++;
      txt = '<span class="nw">nums[' + at + '] = 1</span> → 不交換，<span class="nw">i 變 ' + i + '</span>。';
    }
    steps.push(snap({ chk: at, sw, cue: '第 ' + round + ' 輪 · 檢查 nums[' + at + ']', txt }));
  }
  steps.push(snap({ done: true, cue: '結束',
    txt: '沒有還沒檢查的格子了，迴圈停止。共 ' + round + ' 輪，結果 <mark>[' + nums.join(',') + ']</mark>。' }));

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 262;
  const CW = 58, CH = 42, STEP = 70, X0 = Math.round((W - (n * STEP - (STEP - CW))) / 2), CY = 34;
  const cx = k => X0 + k * STEP;
  let s = 0, tm = null;
  function fit() {
    const rc = cv.getBoundingClientRect(), k = rc.width / W, d = window.devicePixelRatio || 1;
    cv.style.height = (H * k) + 'px'; cv.width = rc.width * d; cv.height = H * k * d;
    ctx.setTransform(k * d, 0, 0, k * d, 0, 0);
    if (GP.lockLabel) GP.lockLabel(lab, steps.map(S => '<span class="cue">' + S.cue + '</span><br>' + S.txt));
    draw();
  }
  function bracket(a, b, name) {               // 區段括號:墨色,只有文字,不算顏色代碼
    if (a > b) return;
    const x1 = cx(a) + 4, x2 = cx(b) + CW - 4, y = 150;
    ctx.strokeStyle = C.dim; ctx.lineWidth = 1.2; ctx.beginPath();
    ctx.moveTo(x1, y - 6); ctx.lineTo(x1, y); ctx.lineTo(x2, y); ctx.lineTo(x2, y - 6); ctx.stroke();
    text(ctx, name, (x1 + x2) / 2, y + 14, { size: 13, align: 'center', color: C.dim });
  }
  function draw() {
    const S = steps[s];
    ctx.clearRect(0, 0, W, H);

    // 帶 1:nums(綠 = 排好的結果;黃 = 這一輪交換的格子;紅框 = 這一輪檢查的格子)
    title(ctx, 'nums', 8, 10);
    S.nums.forEach((v, k) => {
      const x = cx(k), chk = k === S.chk, sw = S.sw.indexOf(k) >= 0;
      let fill = C.cell, stroke = C.line, tc = C.ink, lw = 1;
      if (S.done) { fill = C.okBg; stroke = C.ok; tc = C.okT; lw = 1.4; }
      if (sw) { fill = C.marker; tc = C.markerT; }
      if (chk) { stroke = C.red; lw = 2.6; }
      rr(ctx, x, CY, CW, CH, 7, { fill, stroke, lw });
      text(ctx, String(v), x + CW / 2, CY + CH / 2, { size: 18, align: 'center', weight: chk || sw ? 700 : 400, color: tc });
      text(ctx, String(k), x + CW / 2, CY + CH + 14, { size: 12, align: 'center', color: chk ? C.red : C.dim });
    });

    // 帶 2:指標(藍 = 這一輪做完後指標的位置)
    text(ctx, '指標', 8, 114, { size: 13, color: C.dim });
    for (let k = 0; k < n; k++) {
      const names = [];
      if (S.l === k) names.push('l');
      if (S.i === k) names.push('i');
      if (S.r === k) names.push('r');
      // 同一格有好幾個指標時,每個指標各一顆圓,並排置中
      const PW = 26, GAP = 4, tot = names.length * PW + (names.length - 1) * GAP;
      names.forEach((t, q) => {
        const x = cx(k) + CW / 2 - tot / 2 + q * (PW + GAP);
        rr(ctx, x, 101, PW, 26, 13, { fill: C.blueBg, stroke: C.blue, lw: 1.4 });
        text(ctx, t, x + PW / 2, 115, { size: 14, align: 'center', weight: 700, color: C.blueT });
      });
    }
    // i 走到最後一格右邊時,另外標在右側
    if (S.i >= n) {
      const w = 30, x = cx(n - 1) + CW + 6;
      rr(ctx, x, 101, w, 26, 13, { fill: C.blueBg, stroke: C.blue, lw: 1.4 });
      text(ctx, 'i', x + w / 2, 115, { size: 14, align: 'center', weight: 700, color: C.blueT });
    }

    // 帶 3:區段(只用文字和墨色括號)
    bracket(0, S.l - 1, '0 區');
    bracket(S.l, S.i - 1, '1 區');
    bracket(S.i, S.r, '未檢查');
    bracket(S.r + 1, n - 1, '2 區');

    // 帶 4:圖例(每一種顏色都在這裡,一種顏色只有一個意思)
    ctx.strokeStyle = C.line; ctx.lineWidth = 1; ctx.setLineDash([4, 3]);
    ctx.beginPath(); ctx.moveTo(8, 190); ctx.lineTo(W - 8, 190); ctx.stroke(); ctx.setLineDash([]);
    const key = (x, y, o, t) => { rr(ctx, x, y - 8, 16, 16, 4, o); text(ctx, t, x + 22, y, { size: 13, color: C.dim }); };
    key(8, 210, { fill: C.cell, stroke: C.red, lw: 2.4 }, '紅框 = 這一輪檢查的格子');
    key(254, 210, { fill: C.marker, stroke: C.line, lw: 1 }, '黃 = 這一輪交換的格子');
    key(8, 240, { fill: C.blueBg, stroke: C.blue, lw: 1.4 }, '藍 = 這一輪做完後的指標');
    key(254, 240, { fill: C.okBg, stroke: C.ok, lw: 1.4 }, '綠 = 排好的結果');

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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', 'nums 指標 l i r 0 區 1 區 2 區 未檢查 紅框黃藍綠 = 這一輪檢查交換的格子做完後指標排好結果 0123456789').then(fit, fit);
})();
