/* ============================================================
   p560-exam.js — 560 Subarray Sum Equals K · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的寫法產生:
   freq 先放 {0:1};每個 num:prefix 累加 → 查 prefix − k → 再登記 prefix。
   範例 nums = [3,4,7,2,-3,1,4,2],k = 7(和 PHASE A 的 Trace 相同,答案 4)。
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
  const NUMS = [3, 4, 7, 2, -3, 1, 4, 2], K = 7;
  const n = NUMS.length;
  const f = v => String(v).replace('-', '−');                 // 負號用 U+2212
  const nw = t => '<span class="nw">' + t + '</span>';
  const freq = new Map([[0, 1]]);                              // Map 保留登記順序,只為了畫面排列
  const pre = [];                                               // pre[i] = 走到 nums[i] 的前綴和
  const steps = [];
  const snap = () => Array.from(freq.entries());
  steps.push({ i: -1, pre: [], freq: snap(), prefix: 0, need: null, cnt: 0, seg: null, hit: null, upd: 0, cntUp: false,
    cue: '準備開始', txt: 'freq 一開始只有一個 key：' + nw('0 出現 1 次') + '。' + nw('prefix = 0') + '，' + nw('cnt = 0') + '。' });
  let prefix = 0, cnt = 0;
  for (let i = 0; i < n; i++) {
    prefix += NUMS[i];
    pre.push(prefix);
    const need = prefix - K, times = freq.has(need) ? freq.get(need) : 0;
    let seg = null;
    if (times) {
      cnt += freq.get(need);
      const j = pre.indexOf(need);                              // 這個範例裡每個 need 最多出現 1 次
      seg = [j + 1, i];                                         // 空前綴 0 不在 pre 裡 → j = −1,子陣列從 0 開始
    }
    freq.set(prefix, (freq.get(prefix) || 0) + 1);
    const head = nw('prefix = ' + f(prefix)) + '，' + nw('need = ' + f(prefix) + ' − ' + K + ' = ' + f(need)) + '。';
    const body = times
      ? nw('need = ' + f(need) + ' 之前出現過 ' + times + ' 次') + '，' + nw('cnt = <mark>' + cnt + '</mark>') + '。藍色括線標出新數到的子陣列，和是 ' + K + '。'
      : nw('need = ' + f(need) + ' 還沒出現過') + '，' + nw('cnt 維持 ' + cnt) + '。';
    const tail = i === n - 1 ? '全部跑完，' + nw('回傳 <mark>' + cnt + '</mark>') + '。' : '';
    steps.push({ i, pre: pre.slice(), freq: snap(), prefix, need, cnt, seg, hit: times ? need : null, upd: prefix, cntUp: !!times,
      cue: 'i = ' + i + ' · num = ' + f(NUMS[i]), txt: head + body + tail });
  }
  const SLOTS = steps[steps.length - 1].freq.length;

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 392;
  const X0 = 8, CW = 52, STEP = 61.5;
  let s = 0, tm = null;
  function fit() {
    const r = cv.getBoundingClientRect(), k = r.width / W, d = window.devicePixelRatio || 1;
    cv.style.height = (H * k) + 'px'; cv.width = r.width * d; cv.height = H * k * d;
    ctx.setTransform(k * d, 0, 0, k * d, 0, 0);
    if (GP.lockLabel) GP.lockLabel(lab, steps.map(S => '<span class="cue">' + S.cue + '</span><br>' + S.txt));
    draw();
  }
  const PLAIN = { fill: C.cell, stroke: C.line, lw: 1 };
  const EMPTY = { fill: C.cell, stroke: C.line, lw: 1, dash: [4, 3] };
  function draw() {
    const S = steps[s];
    ctx.clearRect(0, 0, W, H);

    // 帶 1:nums(紅 = 目前的 num;藍 = 這一步新數到的子陣列)
    title(ctx, 'nums', X0, 10);
    NUMS.forEach((v, k) => {
      const x = X0 + k * STEP, y = 30, cur = k === S.i, inSeg = S.seg && k >= S.seg[0] && k <= S.seg[1];
      let o = PLAIN, tc = C.ink;
      if (inSeg) { o = { fill: C.blueBg, stroke: C.blue, lw: 1.6 }; tc = C.blueT; }
      if (cur) { o = { fill: C.redBg, stroke: C.red, lw: 2.6 }; tc = '#992424'; }
      rr(ctx, x, y, CW, 36, 7, o);
      text(ctx, f(v), x + CW / 2, y + 18, { size: 17, align: 'center', weight: cur ? 700 : 400, color: tc });
      text(ctx, '[' + k + ']', x + CW / 2, 80, { size: 12, align: 'center', color: cur ? C.red : C.dim });
    });
    if (S.seg) {                                                // 藍色括線標出整段
      const xa = X0 + S.seg[0] * STEP, xb = X0 + S.seg[1] * STEP + CW, y = 92;
      ctx.strokeStyle = C.blue; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(xa, y - 5); ctx.lineTo(xa, y); ctx.lineTo(xb, y); ctx.lineTo(xb, y - 5); ctx.stroke();
    }

    // 帶 2:prefix(走到這一格的前綴和;黃 = 這一步剛算出來)
    title(ctx, 'prefix（走到這一格的前綴和）', X0, 106);
    NUMS.forEach((_, k) => {
      const x = X0 + k * STEP, y = 126, has = k < S.pre.length, now = k === S.i;
      rr(ctx, x, y, CW, 36, 7, now ? { fill: C.marker, stroke: C.amber, lw: 2.2 } : (has ? PLAIN : EMPTY));
      text(ctx, has ? f(S.pre[k]) : '·', x + CW / 2, y + 18, { size: 16, align: 'center', weight: now ? 700 : 400,
        color: now ? C.markerT : (has ? C.ink : C.faint) });
    });

    // 帶 3:freq(依登記順序排列;綠 = 等於 need 的 key;黃 = 這一步剛加 1)
    title(ctx, 'freq（key 與出現次數，依登記順序排列）', X0, 182);
    for (let k = 0; k < SLOTS; k++) {
      const x = X0 + k * STEP, y = 202, e = S.freq[k];
      if (!e) {
        rr(ctx, x, y, CW, 48, 7, EMPTY);
        text(ctx, '·', x + CW / 2, y + 24, { size: 16, align: 'center', color: C.faint });
        continue;
      }
      const hit = e[0] === S.hit, upd = S.i >= 0 && e[0] === S.upd;
      let o = PLAIN, tc = C.ink, sc = C.dim;
      if (hit) { o = { fill: C.okBg, stroke: C.ok, lw: 2.2 }; tc = C.okT; sc = C.okT; }
      if (upd) { o = { fill: C.marker, stroke: C.amber, lw: 2.2 }; tc = C.markerT; sc = C.markerT; }
      rr(ctx, x, y, CW, 48, 7, o);
      text(ctx, f(e[0]), x + CW / 2, y + 16, { size: 16, align: 'center', weight: hit || upd ? 700 : 400, color: tc });
      text(ctx, e[1] + ' 次', x + CW / 2, y + 36, { size: 12, align: 'center', color: sc });
    }

    // 帶 4:變數
    title(ctx, '這一步的變數', X0, 268);
    const box = (x, w, t, o, tc) => { rr(ctx, x, 288, w, 34, 8, o); text(ctx, t, x + w / 2, 305, { size: 15, align: 'center', color: tc }); };
    box(X0, 150, 'prefix = ' + f(S.prefix), PLAIN, C.ink);
    box(X0 + 165, 150, 'need = ' + (S.need === null ? '·' : f(S.need)), PLAIN, C.ink);
    box(X0 + 330, 154, 'cnt = ' + S.cnt, S.cntUp ? { fill: C.marker, stroke: C.amber, lw: 2.2 } : PLAIN, S.cntUp ? C.markerT : C.ink);

    // 帶 5:圖例(canvas 上每一種顏色都在這裡)
    ctx.strokeStyle = C.line; ctx.lineWidth = 1; ctx.setLineDash([4, 3]);
    ctx.beginPath(); ctx.moveTo(X0, 338); ctx.lineTo(W - 8, 338); ctx.stroke(); ctx.setLineDash([]);
    const key = (x, y, o, t) => { rr(ctx, x, y - 8, 16, 16, 4, o); text(ctx, t, x + 22, y, { size: 13, color: C.dim }); };
    key(X0, 356, { fill: C.redBg, stroke: C.red, lw: 2 }, '紅 = 目前的 num');
    key(180, 356, { fill: C.blueBg, stroke: C.blue, lw: 1.6 }, '藍 = 這一步新數到的子陣列（括線）');
    key(X0, 380, { fill: C.marker, stroke: C.amber, lw: 2 }, '黃 = 這一步剛改過的值');
    key(180, 380, { fill: C.okBg, stroke: C.ok, lw: 2 }, '綠 = freq 裡等於 need 的 key');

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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', 'nums prefix（走到這一格的前綴和）freq（key 與出現次數，依登記順序排列）這一步的變數 need cnt 次 紅藍黃綠 = 目前的 num 這一步新數到的子陣列（括線）剛改過的值 標出 裡等於 key 0123456789[]·−').then(fit, fit);
})();
