/* ============================================================
   p1073-exam.js — 1073 Adding Two Negabinary Numbers · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   觀察官方範例 1:[1,1,1,1,1](11)+ [1,0,1](5)= 16 → [1,0,0,0,0]。
   steps[] 由 JS 真的跑一次使用者的解法產生。需先載入 _gridpaper.js。
   ============================================================ */
(function () {
  const cv = document.getElementById('ep-viz-canvas');
  if (!cv || !window.GP) return;
  const { C, rr, text, title } = GP;
  const ctx = cv.getContext('2d');
  const $ = id => document.getElementById(id);
  const lab = $('ep-viz-label'), stp = $('ep-viz-step');
  const bReset = $('ep-viz-reset'), bPrev = $('ep-viz-prev'), bPlay = $('ep-viz-play'), bNext = $('ep-viz-next');
  const m = n => n < 0 ? '−' + (-n) : String(n);

  // ---- 模擬:與使用者的解法同一套邏輯 ----
  const A = [1, 1, 1, 1, 1], B = [1, 0, 1];
  const cols = [];            // cols[k]:第 k 位(LSB = 0)
  let i = A.length - 1, j = B.length - 1, carry = 0, k = 0;
  const res = [];
  while (i >= 0 || j >= 0 || carry !== 0) {
    const a = i >= 0 ? A[i] : null, b = j >= 0 ? B[j] : null, cin = carry;
    let s = carry;
    if (i >= 0) s += A[i--];
    if (j >= 0) s += B[j--];
    const d = s & 1;
    carry = -(s >> 1) || 0;
    res.push(d);
    cols.push({ a, b, cin, s, d, cout: carry });
    k++;
  }
  const N = cols.length;
  const steps = [];
  steps.push({ done: 0, cue: '準備開始', txt: '從最右邊的最低位開始，每一位算 <code>s = a + b + carry</code>。' });
  cols.forEach((c, p) => {
    const terms = [], miss = [];
    if (c.a === null) miss.push('arr1'); else terms.push(String(c.a));
    if (c.b === null) miss.push('arr2'); else terms.push(String(c.b));
    terms.push('(' + m(c.cin) + ')');
    const note = miss.length ? miss.join('、') + ' 已走完：' : '';
    steps.push({ done: p + 1, cur: p,
      cue: `第 ${p} 位：s = ${m(c.s)}`,
      txt: `${note}${terms.join(' + ')} = <mark>${m(c.s)}</mark>，本位放 ${c.d}，往高一位的 carry = <mark>${m(c.cout)}</mark>。` });
  });
  const val = res.reduce((acc, d, p) => acc + d * Math.pow(-2, p), 0);
  steps.push({ done: N, end: true, cue: 'carry = 0，迴圈結束',
    txt: `最高位是 1，不用去零；reverse 後得到 <mark>[${res.slice().reverse().join(',')}]</mark> = ${val}。` });

  // ---- 版面:邏輯寬 500,等比縮放 ----
  const W = 500, H = 286;
  const rows = [['權重', 'w'], ['arr1', 'a'], ['arr2', 'b'], ['carry 進來', 'cin'], ['s', 's'], ['本位', 'd']];
  const LX = 8, CX0 = 112, CW = 62, CG = 14, RH = 30, RG = 6, RY0 = 62;
  let st = 0, tm = null;
  function fit() {
    const r = cv.getBoundingClientRect(), z = r.width / W, dpr = window.devicePixelRatio || 1;
    cv.style.height = (H * z) + 'px'; cv.width = r.width * dpr; cv.height = H * z * dpr;
    ctx.setTransform(z * dpr, 0, 0, z * dpr, 0, 0);
    if (GP.lockLabel) GP.lockLabel(lab, steps.map(S => '<span class="cue">' + S.cue + '</span><br>' + S.txt));
    draw();
  }
  const STRIP = CX0 - 6;   // 左邊列名那一條的寬度(邏輯座標)
  function scrollInfo() {
    const wrap = cv.parentElement, z = cv.getBoundingClientRect().width / W;
    return { wrap, z, can: !!wrap && wrap.scrollWidth > wrap.clientWidth };
  }
  function follow(S) {   // 手機版 canvas 比框寬時,讓目前這一位留在列名右邊那一塊的中間
    const { wrap, z, can } = scrollInfo();
    if (!can) return;
    const vis = wrap.clientWidth / z;
    const p = S.cur !== undefined ? S.cur : (S.end ? N - 1 : 0);
    const left = colX(p) + CW / 2 - (STRIP + (vis - STRIP) / 2);
    wrap.scrollLeft = Math.max(0, Math.min(wrap.scrollWidth - wrap.clientWidth, left * z));
  }
  function colX(p) { return CX0 + (N - 1 - p) * (CW + CG); }   // 最低位在最右邊
  function draw(doFollow = true) {
    const S = steps[st];
    if (doFollow) follow(S);
    const { wrap, z, can } = scrollInfo();
    const off = can ? wrap.scrollLeft / z : 0;
    ctx.clearRect(0, 0, W, H);
    for (let p = 0; p < N; p++) {
      const on = S.cur === p;
      text(ctx, '第 ' + p + ' 位', colX(p) + CW / 2, 44, { size: 13, color: on ? C.red : C.faint, align: 'center', weight: on ? 700 : 400 });
    }
    rows.forEach(([name, key], r) => {
      const y = RY0 + r * (RH + RG);
      for (let p = 0; p < N; p++) {
        const c = cols[p], x = colX(p), on = S.cur === p;
        let v, kind;
        if (key === 'w') { v = m(Math.pow(-2, p)); kind = 'fixed'; }
        else if (key === 'a' || key === 'b') { v = c[key]; kind = v === null ? 'none' : 'fixed'; v = v === null ? '—' : String(v); }
        else {
          const known = key === 'cin' ? p <= S.done : p < S.done;
          if (!known) kind = 'empty';
          else if (key === 'cin') kind = S.cur !== undefined && p === S.cur + 1 ? 'new' : 'old';
          else kind = on ? 'new' : 'old';
          v = known ? m(c[key]) : '·';
        }
        const fill = kind === 'new' ? C.marker : kind === 'old' ? C.blueBg : C.cell;
        const stroke = on ? C.red : kind === 'old' ? C.blue : C.line;
        rr(ctx, x, y, CW, RH, 6, { fill, stroke, lw: on ? 2.4 : 1, dash: kind === 'empty' || kind === 'none' ? [4, 3] : null });
        const col = kind === 'new' ? C.markerT : kind === 'old' ? C.blueT : (kind === 'empty' || kind === 'none') ? C.faint : C.ink;
        text(ctx, v, x + CW / 2, y + RH / 2 + 1, { size: key === 'w' ? 14 : 16, color: col, align: 'center', weight: kind === 'new' ? 700 : 400 });
      }
    });
    // 標題和列名固定在看得到的左邊(手機版橫向捲動時也看得到)
    if (off > 0) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(off, 0, W - off, 32);
      ctx.fillRect(off, 32, STRIP, H - 32);
    }
    title(ctx, '直式加法:由右往左一位一位算', off + LX, 14);
    rows.forEach(([name], r) => text(ctx, name, off + LX, RY0 + r * (RH + RG) + RH / 2, { size: 14, color: C.dim }));
    lab.innerHTML = '<span class="cue">' + S.cue + '</span><br>' + S.txt;
    stp.textContent = String(st).padStart(2, '0') + ' / ' + String(steps.length - 1).padStart(2, '0');
    bPrev.style.opacity = st === 0 ? 0.45 : 1; bNext.style.opacity = st === steps.length - 1 ? 0.45 : 1;
  }
  const go = n => { st = Math.max(0, Math.min(steps.length - 1, n)); draw(); };
  const stop = () => { if (tm) { clearInterval(tm); tm = null; bPlay.textContent = '播放'; } };
  bReset.onclick = () => { stop(); go(0); };
  bPrev.onclick = () => { stop(); go(st - 1); };
  bNext.onclick = () => { stop(); go(st + 1); };
  bPlay.onclick = () => {
    if (tm) { stop(); return; }
    if (st >= steps.length - 1) go(0);
    bPlay.textContent = '暫停';
    tm = setInterval(() => { if (st >= steps.length - 1) { stop(); return; } go(st + 1); }, 1100);
  };
  if (cv.parentElement) cv.parentElement.addEventListener('scroll', () => draw(false));
  new ResizeObserver(fit).observe(cv);
  GP.ready(fit);
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', '直式加法由右往左一位算權重進來本位第位已走完0123456789−—·').then(fit, fit);
})();
