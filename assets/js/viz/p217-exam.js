/* ============================================================
   p217-exam.js — 217 Contains Duplicate · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的寫法產生:
   for i = 0..n-1:先 seen.count(nums[i]),有就 return true;沒有就 insert。
   每個 i 拆成「① 查」和「② 放」兩步,範例 [1,2,3,1](和 PHASE A 的 Trace 相同)。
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
  const NUMS = [1, 2, 3, 1];
  const n = NUMS.length;
  const seen = [];                       // 依放入順序記錄,畫成格子
  const has = x => seen.indexOf(x) >= 0;
  const setStr = () => '{' + seen.join(', ') + '}';
  const steps = [];
  steps.push({ i: -1, phase: 0, seen: [], cnt: null, ret: null, hit: -1, added: -1, cue: '準備開始',
    txt: 'seen 是空的 hash set。從 <span class="nw">i = 0</span> 開始，每個數字都先查、再放。' });
  for (let i = 0; i < n; i++) {
    const x = NUMS[i];
    const cnt = has(x) ? 1 : 0;          // unordered_set::count 只會回傳 0 或 1
    if (cnt) {
      steps.push({ i, phase: 1, seen: seen.slice(), cnt, ret: true, hit: seen.indexOf(x), added: -1,
        cue: 'i = ' + i + ' · ① 查',
        txt: 'nums[' + i + '] = ' + x + '，<span class="nw">count(' + x + ') = <mark>' + cnt + '</mark></span>，前面已經有 ' + x
          + ' → <span class="nw">return <mark>true</mark></span>，後面不用再看。' });
      break;
    }
    steps.push({ i, phase: 1, seen: seen.slice(), cnt, ret: null, hit: -1, added: -1,
      cue: 'i = ' + i + ' · ① 查',
      txt: 'nums[' + i + '] = ' + x + '，<span class="nw">count(' + x + ') = <mark>0</mark></span>，seen 裡沒有 ' + x + '，繼續。' });
    seen.push(x);
    steps.push({ i, phase: 2, seen: seen.slice(), cnt: null, ret: null, hit: -1, added: seen.length - 1,
      cue: 'i = ' + i + ' · ② 放',
      txt: '把 ' + x + ' 放進 seen，<span class="nw">seen = <mark>' + setStr() + '</mark></span>，留給後面的數字比對。' });
  }
  if (steps[steps.length - 1].ret === null) {
    steps.push({ i: n, phase: 0, seen: seen.slice(), cnt: null, ret: false, hit: -1, added: -1, cue: '迴圈結束',
      txt: '沒有任何一次查到 → <span class="nw">return <mark>false</mark></span>。' });
  }

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 262;
  const CW = 52, STEP = 62, X0 = 8;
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

    // 帶 1 左:nums(紅 = 目前的 nums[i];藍 = 已經放進 seen)
    title(ctx, 'nums(外圈 i)', X0, 10);
    NUMS.forEach((v, k) => {
      const x = X0 + k * STEP, cur = k === S.i;
      const inSet = k < S.i || (k === S.i && S.phase === 2);
      let fill = C.cell, stroke = C.line, tc = C.ink, lw = 1;
      if (inSet) { fill = C.blueBg; stroke = C.blue; tc = C.blueT; }
      if (cur) { stroke = C.red; lw = 2.6; if (!inSet) { fill = C.redBg; tc = '#992424'; } }
      rr(ctx, x, 32, CW, 40, 7, { fill, stroke, lw });
      text(ctx, String(v), x + CW / 2, 52, { size: 17, align: 'center', weight: cur ? 700 : 400, color: tc });
      text(ctx, '[' + k + ']', x + CW / 2, 86, { size: 12, align: 'center', color: cur ? C.red : C.dim });
    });

    // 帶 1 右:現在在哪一步 + count 的結果
    title(ctx, '現在在哪一步', 280, 10);
    const ph = (x, t, on) => {
      rr(ctx, x, 32, 102, 30, 15, { fill: on ? C.redBg : C.cell, stroke: on ? C.red : C.line, lw: on ? 2 : 1 });
      text(ctx, t, x + 51, 48, { size: 14, align: 'center', weight: on ? 700 : 400, color: on ? '#a31d1d' : C.dim });
    };
    ph(280, '① 查 count', S.phase === 1);
    ph(390, '② 放 insert', S.phase === 2);
    const cntOn = S.cnt !== null, cntHit = S.cnt === 1;
    rr(ctx, 280, 72, 212, 30, 8, { fill: cntHit ? C.okBg : (cntOn ? C.redBg : C.cell), stroke: cntHit ? C.ok : (cntOn ? C.red : C.line), lw: cntOn ? 2 : 1 });
    const xi = S.i >= 0 && S.i < n ? NUMS[S.i] : null;
    text(ctx, cntOn ? 'count(' + xi + ') = ' + S.cnt : 'count(x) = ·', 386, 88,
      { size: 15, align: 'center', color: cntHit ? C.okT : (cntOn ? '#992424' : C.dim) });

    // 帶 2 左:seen(依放入順序;虛線 · = 還沒用到的位置)
    title(ctx, 'seen(hash set)', X0, 118);
    for (let k = 0; k < n; k++) {
      const x = X0 + k * STEP, y = 140;
      if (k >= S.seen.length) {
        rr(ctx, x, y, CW, 40, 7, { stroke: C.line, lw: 1, dash: [4, 3] });
        text(ctx, '·', x + CW / 2, y + 20, { size: 17, align: 'center', color: C.faint });
        continue;
      }
      const isNew = k === S.added, isHit = k === S.hit;
      let fill = C.blueBg, stroke = C.blue, tc = C.blueT, lw = 1.4;
      if (isNew) { fill = C.marker; stroke = C.amber; tc = C.markerT; lw = 2; }
      if (isHit) { fill = C.okBg; stroke = C.ok; tc = C.okT; lw = 2.4; }
      rr(ctx, x, y, CW, 40, 7, { fill, stroke, lw });
      text(ctx, String(S.seen[k]), x + CW / 2, y + 20, { size: 17, align: 'center', weight: isNew || isHit ? 700 : 400, color: tc });
    }

    // 帶 2 右:回傳值
    title(ctx, '回傳', 280, 118);
    const done = S.ret !== null;
    rr(ctx, 280, 140, 212, 40, 8, { fill: done ? C.okBg : C.cell, stroke: done ? C.ok : C.line, lw: done ? 2 : 1, dash: done ? [] : [4, 3] });
    text(ctx, done ? 'return ' + S.ret : '還沒回傳', 386, 160, { size: 16, align: 'center', weight: done ? 700 : 400, color: done ? C.okT : C.faint });

    // 帶 3:圖例(每一種顏色都在這裡)
    ctx.strokeStyle = C.line; ctx.lineWidth = 1; ctx.setLineDash([4, 3]);
    ctx.beginPath(); ctx.moveTo(X0, 198); ctx.lineTo(W - 8, 198); ctx.stroke(); ctx.setLineDash([]);
    const key = (x, y, o, t) => { rr(ctx, x, y - 8, 16, 16, 4, o); text(ctx, t, x + 22, y, { size: 13, color: C.dim }); };
    key(X0, 216, { fill: C.redBg, stroke: C.red, lw: 2 }, '紅 = 目前的 nums[i]');
    key(184, 216, { fill: C.blueBg, stroke: C.blue, lw: 1.4 }, '藍 = 已在 seen');
    key(330, 216, { fill: C.marker, stroke: C.amber, lw: 2 }, '黃 = 這一步剛放入');
    key(X0, 244, { fill: C.okBg, stroke: C.ok, lw: 2 }, '綠 = 查到了、回傳');
    key(184, 244, { stroke: C.line, lw: 1, dash: [4, 3] }, '虛線 · = 空位');
    key(330, 244, { fill: C.redBg, stroke: C.red, lw: 2 }, '紅 = 這一步的動作');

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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', 'nums(外圈 i)現在在哪一步① 查 count② 放 insert seen(hash set)回傳還沒回傳 return true 紅藍黃綠虛線目前的已在這一步剛放入查到了空位 0123456789[]·').then(fit, fit);
})();
