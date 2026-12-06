/* ============================================================
   p706-exam.js — 706 Design HashMap · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的寫法產生:
   put 寫 mp[key]、get 讀 mp[key]、remove 把 mp[key] 寫回 −1。
   範例 = LeetCode 官方範例 1 的 8 個操作(和 PHASE A 的 Trace 相同,
   get 依序回傳 1、−1、1、−1)。畫面只畫 mp[0]～mp[5]。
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
  const OPS = [['put', 1, 1], ['put', 2, 2], ['get', 1], ['get', 3], ['put', 2, 1], ['get', 2], ['remove', 2], ['get', 2]];
  const SHOW = 6;                                               // 畫面上的格子數:mp[0]～mp[5]
  const f = v => String(v).replace('-', '−');                   // 負號用 U+2212
  const nw = t => '<span class="nw">' + t + '</span>';
  const opName = o => o[0] + '(' + o[1] + (o.length > 2 ? ',' + o[2] : '') + ')';
  const mp = new Array(SHOW).fill(-1);                          // 和建構子之後的 mp 前 6 格相同
  const GETS = OPS.map((o, i) => o[0] === 'get' ? i : -1).filter(i => i >= 0);
  const out = [];                                               // get 的回傳值,依序
  const steps = [];
  steps.push({ op: -1, mp: mp.slice(), out: [], wr: -1, rd: -1, ret: -1,
    cue: '準備開始', txt: '一開始 mp 每一格都是 −1，代表沒有映射。畫面只畫出 ' + nw('mp[0]～mp[5]') + '。' });
  OPS.forEach((o, i) => {
    const k = o[1];
    let txt, wr = -1, rd = -1, ret = -1;
    if (o[0] === 'put') {
      const old = mp[k]; mp[k] = o[2]; wr = k;
      txt = nw('mp[' + k + '] 從 ' + f(old) + ' 改成 <mark>' + f(mp[k]) + '</mark>') + '。';
    } else if (o[0] === 'remove') {
      const old = mp[k]; mp[k] = -1; wr = k;
      txt = nw('mp[' + k + '] 從 ' + f(old) + ' 改成 <mark>' + f(mp[k]) + '</mark>') + '。';
    } else {
      const v = mp[k]; out.push(v); rd = k; ret = out.length - 1;
      txt = '讀 ' + nw('mp[' + k + '] = ' + f(v)) + '，' + nw('回傳 <mark>' + f(v) + '</mark>') + '。';
      if (v === -1) txt += nw('key ' + k + ' 沒有映射') + '。';
    }
    if (i === OPS.length - 1) txt += '全部跑完，get 依序回傳 ' + out.map(f).join('、') + '。';
    steps.push({ op: i, mp: mp.slice(), out: out.slice(), wr, rd, ret,
      cue: '操作 ' + (i + 1) + ' · ' + opName(o), txt });
  });

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 392, X0 = 8;
  let s = 0, tm = null;
  function fit() {
    const r = cv.getBoundingClientRect(), k = r.width / W, d = window.devicePixelRatio || 1;
    cv.style.height = (H * k) + 'px'; cv.width = r.width * d; cv.height = H * k * d;
    ctx.setTransform(k * d, 0, 0, k * d, 0, 0);
    if (GP.lockLabel) GP.lockLabel(lab, steps.map(S => '<span class="cue">' + S.cue + '</span><br>' + S.txt));
    draw();
  }
  const PLAIN = { fill: C.cell, stroke: C.line, lw: 1 };
  const TODO = { fill: C.cell, stroke: C.line, lw: 1, dash: [4, 3] };
  const RED = { fill: C.redBg, stroke: C.red, lw: 2.6 };
  const YEL = { fill: C.marker, stroke: C.amber, lw: 2.2 };
  const BLU = { fill: C.blueBg, stroke: C.blue, lw: 2.2 };
  const GRN = { fill: C.okBg, stroke: C.ok, lw: 2.2 };
  const valColor = v => v === -1 ? C.faint : C.ink;             // 灰字 −1 = 沒有映射
  function draw() {
    const S = steps[s];
    ctx.clearRect(0, 0, W, H);

    // 帶 1:8 個操作(紅 = 目前的操作;虛線 = 還沒執行)
    title(ctx, '操作（依序執行）', X0, 10);
    OPS.forEach((o, i) => {
      const x = X0 + (i % 4) * 123, y = 34 + Math.floor(i / 4) * 40, cur = i === S.op, done = i < S.op;
      rr(ctx, x, y, 113, 30, 8, cur ? RED : (done ? PLAIN : TODO));
      text(ctx, (i + 1) + '. ' + opName(o), x + 56.5, y + 15, { size: 14, align: 'center', weight: cur ? 700 : 400,
        color: cur ? '#992424' : (done ? C.ink : C.faint) });
    });

    // 帶 2:mp 的前 6 格(黃 = 這一步改寫;藍 = 這一步讀取;灰字 −1 = 沒有映射)
    title(ctx, 'mp（只畫出前 6 格）', X0, 122);
    S.mp.forEach((v, k) => {
      const x = X0 + k * 72, y = 146, wr = k === S.wr, rd = k === S.rd;
      rr(ctx, x, y, 62, 40, 7, wr ? YEL : (rd ? BLU : PLAIN));
      text(ctx, f(v), x + 31, y + 20, { size: 17, align: 'center', weight: wr || rd ? 700 : 400,
        color: wr ? C.markerT : (rd ? C.blueT : valColor(v)) });
      text(ctx, 'mp[' + k + ']', x + 31, y + 54, { size: 12, align: 'center', color: C.dim });
    });
    text(ctx, '…', X0 + SHOW * 72 + 10, 166, { size: 18, align: 'left', color: C.dim });

    // 帶 3:get 的回傳值(綠 = 這一步回傳的值;虛線 = 還沒執行)
    title(ctx, 'get 的回傳值', X0, 220);
    GETS.forEach((oi, j) => {
      const x = X0 + j * 123, y = 244, has = j < S.out.length, now = j === S.ret;
      rr(ctx, x, y, 100, 36, 7, now ? GRN : (has ? PLAIN : TODO));
      text(ctx, has ? f(S.out[j]) : '·', x + 50, y + 18, { size: 17, align: 'center', weight: now ? 700 : 400,
        color: now ? C.okT : (has ? valColor(S.out[j]) : C.faint) });
      text(ctx, (oi + 1) + '. ' + opName(OPS[oi]), x + 50, y + 52, { size: 12, align: 'center', color: C.dim });
    });

    // 帶 4:圖例(canvas 上每一種顏色都在這裡)
    ctx.strokeStyle = C.line; ctx.lineWidth = 1; ctx.setLineDash([4, 3]);
    ctx.beginPath(); ctx.moveTo(X0, 316); ctx.lineTo(W - 8, 316); ctx.stroke(); ctx.setLineDash([]);
    const key = (x, y, o, t) => { rr(ctx, x, y - 8, 16, 16, 4, o); text(ctx, t, x + 22, y, { size: 13, color: C.dim }); };
    key(X0, 334, RED, '紅 = 目前的操作');
    key(250, 334, TODO, '虛線 = 還沒執行');
    key(X0, 358, YEL, '黃 = 這一步改寫的格子');
    key(250, 358, BLU, '藍 = 這一步讀取的格子');
    key(X0, 382, GRN, '綠 = 這一步回傳的值');
    text(ctx, '−1', 250 + 8, 382, { size: 14, align: 'center', color: C.faint });
    text(ctx, '灰字 −1 = 沒有映射', 250 + 26, 382, { size: 13, color: C.dim });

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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', '操作（依序執行）mp（只畫出前 6 格）get 的回傳值 put remove 紅黃藍綠虛線灰字 = 目前的操作 還沒執行 這一步改寫的格子 讀取 回傳的值 沒有映射 0123456789[](),.·…−').then(fit, fit);
})();
