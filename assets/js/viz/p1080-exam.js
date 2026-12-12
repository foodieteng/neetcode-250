/* ============================================================
   p1080-exam.js — 1080 Insufficient Nodes in Root to Leaf Paths · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),但白底。
   steps[] 由 JS 真的跑一次使用者的解法產生:
   sum 往下傳;原本的 leaf 先判斷;非 leaf 先處理 child,兩邊都被刪才刪自己。
   需先載入 _gridpaper.js(window.GP)。
   ============================================================ */
(function () {
  const cv = document.getElementById('ep-viz-canvas');
  if (!cv || !window.GP) return;
  const { C, rr, text, title, cross } = GP;
  const ctx = cv.getContext('2d');
  const $ = id => document.getElementById(id);
  const lab = $('ep-viz-label'), stp = $('ep-viz-step');
  const bReset = $('ep-viz-reset'), bPrev = $('ep-viz-prev'), bPlay = $('ep-viz-play'), bNext = $('ep-viz-next');

  // ---- 輸入:[1,2,3,4,-5],limit = 5(left / right 是陣列 index,-1 = null) ----
  const LIMIT = 5;
  const N = [
    { v: 1,  l: 1,  r: 2,  x: 250, y: 58 },
    { v: 2,  l: 3,  r: 4,  x: 150, y: 128 },
    { v: 3,  l: -1, r: -1, x: 350, y: 128 },
    { v: 4,  l: -1, r: -1, x: 95,  y: 198 },
    { v: -5, l: -1, r: -1, x: 205, y: 198 }
  ];
  const fmt = n => (n < 0 ? '−' + (-n) : String(n));

  // ---- 模擬(與 code.html 的解法同一套邏輯) ----
  const steps = [];
  const st = N.map(() => ({ seen: false, sum: null, res: null }));   // res: 'keep' | 'del'
  const snap = (cur, hot, cue, txt) => steps.push({ cur, hot, cue, txt, st: st.map(o => Object.assign({}, o)) });

  snap(-1, -1, '準備開始', '從 root 開始，<span class="nw">sum = 0</span>。虛線節點還沒走到。');
  function dfs(i, sum) {
    if (i < 0) return false;                       // nullptr:直接回傳(不畫一步)
    const n = N[i];
    sum += n.v;
    st[i].seen = true; st[i].sum = sum;
    if (n.l < 0 && n.r < 0) {
      const keep = !(sum < LIMIT);
      st[i].res = keep ? 'keep' : 'del';
      snap(i, i, 'dfs(' + fmt(n.v) + ') · 原本就是 leaf',
        'path 總和 <span class="nw">' + fmt(sum) + (keep ? ' ≥ ' : ' &lt; ') + LIMIT + '</span> → <mark>' + (keep ? '留下' : '刪除') + '</mark>。');
      return keep;
    }
    snap(i, -1, 'dfs(' + fmt(n.v) + ') · sum = ' + fmt(sum),
      '不是 leaf，先往下處理 child，把 <span class="nw">sum = ' + fmt(sum) + '</span> 傳下去。');
    const L = dfs(n.l, sum), R = dfs(n.r, sum);
    const keep = L || R;
    st[i].res = keep ? 'keep' : 'del';
    const who = L ? '左邊的 ' + fmt(N[n.l].v) : '右邊的 ' + fmt(N[n.r].v);
    snap(i, i, '回到 ' + fmt(n.v) + ' · 決定自己',
      keep ? who + ' 留下，有一條夠的 path 經過 ' + fmt(n.v) + ' → <mark>留下</mark>。'
           : '兩個 child 都被刪 → <mark>刪除</mark>。');
    return keep;
  }
  dfs(0, 0);

  // 最後回傳的樹(level-order,去掉結尾的 null)
  const out = [], q = [st[0].res === 'keep' ? 0 : -1];
  while (q.length) {
    const i = q.shift();
    if (i < 0) { out.push('null'); continue; }
    out.push(fmt(N[i].v));
    [N[i].l, N[i].r].forEach(c => q.push(c >= 0 && st[c].res === 'keep' ? c : -1));
  }
  while (out.length && out[out.length - 1] === 'null') out.pop();
  const ANS = '[' + out.join(',') + ']';
  snap(-1, -1, '完成', '回傳 root，結果是 <mark>' + ANS + '</mark>。');

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 282, R = 19;
  let s = 0, tm = null;
  function fit() {
    const r = cv.getBoundingClientRect(), k = r.width / W, d = window.devicePixelRatio || 1;
    cv.style.height = (H * k) + 'px'; cv.width = r.width * d; cv.height = H * k * d;
    ctx.setTransform(k * d, 0, 0, k * d, 0, 0); draw();
  }
  function draw() {
    const S = steps[s];
    ctx.clearRect(0, 0, W, H);
    title(ctx, '樹（圓圈裡是節點值，右邊是 root 到它的 sum）', 6, 14);

    // 邊
    N.forEach((n, i) => [n.l, n.r].forEach(c => {
      if (c < 0) return;
      const gone = S.st[c].res === 'del';
      ctx.setLineDash(!S.st[c].seen ? [4, 3] : []);
      ctx.strokeStyle = gone ? C.line : C.line2; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(n.x, n.y + R); ctx.lineTo(N[c].x, N[c].y - R); ctx.stroke();
      ctx.setLineDash([]);
    }));

    // 節點
    N.forEach((n, i) => {
      const o = S.st[i], cur = i === S.cur, hot = i === S.hot;
      let fill = C.cell, stroke = C.line2, tc = C.ink, lw = 1.2, dash = null;
      if (!o.seen) { stroke = C.line; tc = C.faint; dash = [4, 3]; }
      else if (o.res === 'keep') { fill = C.blueBg; stroke = C.blue; tc = C.blueT; }
      else if (o.res === 'del') { fill = C.cell; stroke = C.line; tc = C.faint; }
      if (hot) fill = C.marker;
      if (cur) { stroke = C.red; lw = 2.6; if (!hot && o.res !== 'keep') fill = C.redBg; }
      ctx.beginPath(); ctx.arc(n.x, n.y, R, 0, Math.PI * 2);
      ctx.fillStyle = fill; ctx.fill();
      ctx.setLineDash(dash || []); ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); ctx.setLineDash([]);
      text(ctx, fmt(n.v), n.x, n.y + 1, { size: 16, color: hot ? C.markerT : tc, align: 'center', weight: cur ? 700 : 400 });
      if (o.res === 'del') cross(ctx, n.x + R - 2, n.y - R + 2, 6);
      text(ctx, o.seen ? 'sum ' + fmt(o.sum) : 'sum ·', n.x + R + 7, n.y + 1, { size: 13, color: o.seen ? C.dim : C.faint });
    });

    // 狀態列
    const cn = S.cur >= 0 ? N[S.cur] : null;
    rr(ctx, 6, 246, 488, 26, 8, { fill: C.cell, stroke: C.line });
    const info = cn ? '目前：dfs(' + fmt(cn.v) + ')　sum = ' + fmt(S.st[S.cur].sum) + '　limit = ' + LIMIT
                    : (s === 0 ? '還沒開始　limit = ' + LIMIT : '回傳 ' + ANS + '　limit = ' + LIMIT);
    text(ctx, info, 16, 259, { size: 14, color: C.ink });


    lab.innerHTML = '<span class="cue">' + S.cue + '</span><br>' + S.txt;
    stp.textContent = String(s).padStart(2, '0') + ' / ' + (steps.length - 1);
    bPrev.style.opacity = s === 0 ? 0.45 : 1; bNext.style.opacity = s === steps.length - 1 ? 0.45 : 1;
  }
  const go = n => { s = Math.max(0, Math.min(steps.length - 1, n)); draw(); };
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
  function fitAll() { GP.lockLabel(lab, steps.map(t => '<span class="cue">' + t.cue + '</span><br>' + t.txt)); fit(); }
  new ResizeObserver(fitAll).observe(cv);
  GP.ready(fitAll);
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', '樹圓圈裡是節點值右邊是到它的目前還沒開始回傳').then(fitAll, fitAll);
})();
