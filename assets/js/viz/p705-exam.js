/* ============================================================
   p705-exam.js — 705 Design HashSet · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的寫法產生:
   add 寫 true、remove 寫 false、contains 讀 mp[key]。
   範例是官方範例的 8 個操作(和 PHASE A 的 Trace 相同),圖上只畫 mp[0..4]。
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
  const OPS = [['add', 1], ['add', 2], ['contains', 1], ['contains', 3], ['add', 2], ['contains', 2], ['remove', 2], ['contains', 2]];
  const SHOW = 5;                               // 只畫 mp[0..4]
  const mp = new Array(SHOW).fill(false);
  const tf = b => (b ? 'true' : 'false');
  const steps = [];
  const rets = new Array(OPS.length).fill(null);
  steps.push({ k: -1, key: -1, wrote: false, mp: mp.slice(), rets: rets.slice(), cue: '準備開始',
    txt: '建構完成，mp 每一格都是 false。圖上只畫 mp[0] 到 mp[4]。' });
  OPS.forEach(([op, key], k) => {
    const before = mp[key];
    let txt, wrote = false;
    if (op === 'add') {
      mp[key] = true; wrote = true;
      txt = before
        ? '寫入 mp[' + key + ']：本來就是 true，寫入後還是 <mark>true</mark>。'
        : '寫入 mp[' + key + ']：由 false 改成 <mark>true</mark>。';
    } else if (op === 'remove') {
      mp[key] = false; wrote = true;
      txt = before
        ? '寫入 mp[' + key + ']：由 true 改成 <mark>false</mark>。'
        : '寫入 mp[' + key + ']：本來就是 false，寫入後還是 <mark>false</mark>。';
    } else {
      rets[k] = mp[key];
      txt = '讀取 <span class="nw">mp[' + key + '] = ' + tf(mp[key]) + '</span> → 回傳 <mark>' + tf(mp[key]) + '</mark>。';
    }
    steps.push({ k, key, wrote, mp: mp.slice(), rets: rets.slice(), cue: '第 ' + (k + 1) + ' 步 · ' + op + '(' + key + ')', txt });
  });
  const outs = rets.filter(r => r !== null).map(tf);
  steps[steps.length - 1].txt += '全部做完，四次 contains 依序回傳 ' + outs.join('、') + '。';

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 322;
  const X0 = 8, SLOT = 122, PW = 116, CW = 60, CSTEP = 70;
  let s = 0, tm = null;
  function fit() {
    const r = cv.getBoundingClientRect(), k = r.width / W, d = window.devicePixelRatio || 1;
    cv.style.height = (H * k) + 'px'; cv.width = r.width * d; cv.height = H * k * d;
    ctx.setTransform(k * d, 0, 0, k * d, 0, 0);
    if (GP.lockLabel) GP.lockLabel(lab, steps.map(S => '<span class="cue">' + S.cue + '</span><br>' + S.txt));
    draw();
  }
  const DONE = '#ecebe6';                       // 灰 = 已執行的操作
  function draw() {
    const S = steps[s];
    ctx.clearRect(0, 0, W, H);

    // 帶 1:操作序列(紅 = 正在處理;灰 = 已執行;虛線 = 還沒執行),contains 的回傳寫在下面(綠)
    title(ctx, '操作序列', X0, 10);
    OPS.forEach(([op, key], k) => {
      const x = X0 + (k % 4) * SLOT, y = k < 4 ? 30 : 96, cur = k === S.k, done = k < S.k;
      const o = cur ? { fill: C.redBg, stroke: C.red, lw: 2.4 }
        : done ? { fill: DONE, stroke: C.line, lw: 1 }
        : { stroke: C.line, lw: 1, dash: [4, 3] };
      rr(ctx, x, y, PW, 28, 14, o);
      text(ctx, op + '(' + key + ')', x + PW / 2, y + 14, { size: 14, align: 'center', weight: cur ? 700 : 400,
        color: cur ? '#992424' : (done ? C.ink : C.faint) });
      const r = S.rets[k];
      if (r !== null) {
        rr(ctx, x + 18, y + 33, PW - 36, 24, 6, { fill: C.okBg, stroke: C.ok, lw: cur ? 2 : 1.2 });
        text(ctx, tf(r), x + PW / 2, y + 45, { size: 14, align: 'center', weight: cur ? 700 : 400, color: C.okT });
      }
    });

    // 帶 2:mp(藍 = true;白 = false;紅框 = 這一步處理的格子;黃 = 這一步寫入)
    title(ctx, 'mp（只畫前 5 格）', X0, 170);
    S.mp.forEach((v, i) => {
      const x = X0 + i * CSTEP, y = 192, cur = i === S.key;
      let fill = v ? C.blueBg : C.cell, stroke = v ? C.blue : C.line, tc = v ? C.blueT : C.ink, lw = v ? 1.4 : 1;
      if (cur && S.wrote) { fill = C.marker; tc = C.markerT; }
      if (cur) { stroke = C.red; lw = 2.6; }
      rr(ctx, x, y, CW, 40, 7, { fill, stroke, lw });
      text(ctx, tf(v), x + CW / 2, y + 20, { size: 15, align: 'center', weight: cur ? 700 : 400, color: tc });
      text(ctx, 'mp[' + i + ']', x + CW / 2, y + 54, { size: 12, align: 'center', color: cur ? C.red : C.dim });
    });

    // 帶 3:圖例(每一種顏色都在這裡,一種顏色只有一個意思)
    ctx.strokeStyle = C.line; ctx.lineWidth = 1; ctx.setLineDash([4, 3]);
    ctx.beginPath(); ctx.moveTo(X0, 266); ctx.lineTo(W - 8, 266); ctx.stroke(); ctx.setLineDash([]);
    const key = (x, y, o, t) => { rr(ctx, x, y - 8, 16, 16, 4, o); text(ctx, t, x + 22, y, { size: 13, color: C.dim }); };
    key(X0, 284, { fill: C.redBg, stroke: C.red, lw: 2 }, '紅 = 正在處理');
    key(X0 + 122, 284, { fill: C.marker, stroke: C.amber, lw: 2 }, '黃 = 這步寫入');
    key(X0 + 244, 284, { fill: C.blueBg, stroke: C.blue, lw: 1.4 }, '藍 = true');
    key(X0 + 366, 284, { fill: C.cell, stroke: C.line, lw: 1 }, '白 = false');
    key(X0, 308, { fill: C.okBg, stroke: C.ok, lw: 1.4 }, '綠 = 回傳值');
    key(X0 + 122, 308, { fill: DONE, stroke: C.line, lw: 1 }, '灰 = 已執行');
    key(X0 + 244, 308, { stroke: C.line, lw: 1, dash: [4, 3] }, '虛線 = 還沒執行');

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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', '操作序列 add remove contains mp（只畫前 5 格）true false 紅黃藍白綠灰虛線 = 正在處理這步寫入回傳值已執行還沒執行 0123456789[]()·').then(fit, fit);
})();
