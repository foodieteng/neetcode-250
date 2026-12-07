/* ============================================================
   p567-exam.js — 567 Permutation in String · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的寫法產生:
   先數 s1 和首窗,比一次;之後每一圈右邊加入 s2[r]、左邊移出 s2[l],l 前進,再比一次。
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

  // ---- 模擬(與 code.html 的寫法同一套邏輯) ----
  const S1 = 'abc', S2 = 'aabdcba', M = S1.length, N = S2.length;
  const LET = ['a', 'b', 'c', 'd'];                 // 畫面只列出現過的字母
  const s1Map = new Array(26).fill(0), cmp = new Array(26).fill(0);
  const ix = ch => ch.charCodeAt(0) - 97;
  const eq = () => s1Map.every((v, k) => v === cmp[k]);
  const snap = () => LET.map(ch => cmp[ix(ch)]);
  const steps = [];
  steps.push({ filled: false, s1: null, cmp: null, chg: [], s1chg: [], l: -1, r: -1, out: -1, eq: null, ret: null,
    cue: '準備開始',
    txt: '視窗長度固定是 ' + M + '。<span class="nw">s1Map</span> 和 <span class="nw">cmp</span> 都還沒開始計數。' });

  for (let i = 0; i < M; i++) { s1Map[ix(S1[i])]++; cmp[ix(S2[i])]++; }
  let e = eq();
  steps.push({ filled: true, s1: LET.map(ch => s1Map[ix(ch)]), cmp: snap(), chg: LET.filter(ch => S2.slice(0, M).includes(ch)), s1chg: LET.filter(ch => S1.includes(ch)), l: 0, r: M - 1, out: -1, eq: e,
    ret: e ? 'true' : null, cue: '建首窗 · idx 0 到 ' + (M - 1),
    txt: 's1Map 數 "' + S1 + '"，cmp 數首窗 "' + S2.slice(0, M) + '"。比較結果：' + (e ? '<mark>相等</mark>' : '<mark>不相等</mark>，繼續滑') + '。' });

  if (!e) {
    let l = 0;
    for (let r = M; r < N; r++) {
      const cin = S2[r], cout = S2[l];
      cmp[ix(cin)]++; cmp[ix(S2[l++])]--;
      e = eq();
      const chg = cin === cout ? [] : [cin, cout];
      steps.push({ filled: true, s1: LET.map(ch => s1Map[ix(ch)]), cmp: snap(), chg, s1chg: [], l, r, out: l - 1, eq: e,
        ret: e ? 'true' : null, cue: 'r = ' + r + ' · 加入 ' + cin + '、移出 ' + cout,
        txt: '視窗變成 "' + S2.slice(l, r + 1) + '"，<span class="nw">l = ' + l + '</span>。比較結果：' +
          (e ? '<mark>相等</mark>，回傳 true。' : '<mark>不相等</mark>，繼續滑。') });
      if (e) break;
    }
  }

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 386;
  let s = 0, tm = null;
  function fit() {
    const r = cv.getBoundingClientRect(), k = r.width / W, d = window.devicePixelRatio || 1;
    cv.style.height = (H * k) + 'px'; cv.width = r.width * d; cv.height = H * k * d;
    ctx.setTransform(k * d, 0, 0, k * d, 0, 0);
    if (GP.lockLabel) GP.lockLabel(lab, steps.map(S => '<span class="cue">' + S.cue + '</span><br>' + S.txt));
    draw();
  }
  const DASH = [5, 4];
  function box(x, y, w, h, label, o) {
    rr(ctx, x, y, w, h, 8, { fill: o.fill || C.cell, stroke: o.stroke || C.line, lw: o.lw || 1, dash: o.dash });
    text(ctx, label, x + w / 2, y + h / 2, { size: o.size || 16, align: 'center', color: o.tc || C.ink, weight: o.weight });
  }
  function counts(x, vals, chg, ttl) {
    title(ctx, ttl, x, 146);
    const cw = 46, g = 8;
    LET.forEach((ch, k) => {
      const cx = x + k * (cw + g);
      text(ctx, ch, cx + cw / 2, 176, { size: 13, align: 'center', color: C.faint });
      if (!vals) { box(cx, 190, cw, 36, '·', { stroke: C.faint, dash: DASH, tc: C.faint }); return; }
      const hot = chg.indexOf(ch) >= 0;
      box(cx, 190, cw, 36, String(vals[k]), hot ? { fill: C.marker, stroke: C.blue, tc: C.markerT, weight: 700 } : {});
    });
  }
  function draw() {
    const S = steps[s], x0 = 8, cw = 58, g = 10, done = S.ret !== null;
    ctx.clearRect(0, 0, W, H);

    // 帶 1:s2、視窗(藍)、剛加入(紅框)、剛移出(✕)、▲ l / ▲ r
    title(ctx, 's2 = "' + S2 + '"（視窗長度 ' + M + '）', x0, 12);
    for (let k = 0; k < N; k++) {
      const x = x0 + k * (cw + g), inWin = S.l >= 0 && k >= S.l && k <= S.r, isR = S.out >= 0 && k === S.r;
      text(ctx, String(k), x + cw / 2, 42, { size: 12, align: 'center', color: isR ? C.red : C.faint, weight: isR ? 700 : 400 });
      let fill = C.cell, stroke = C.line, tc = C.ink;
      if (inWin && done) { fill = C.okBg; stroke = C.ok; tc = C.okT; }
      else if (inWin) { fill = C.blueBg; stroke = C.blue; tc = C.blueT; }
      if (isR) stroke = C.red;
      rr(ctx, x, 54, cw, 38, 7, { fill, stroke, lw: isR ? 2.6 : 1 });
      text(ctx, S2[k], x + cw / 2, 72, { size: 18, align: 'center', color: tc });
    }
    if (S.l >= 0) {
      const cx = k => x0 + k * (cw + g) + cw / 2;
      text(ctx, '▲ l', cx(S.l), 114, { size: 14, align: 'center', color: C.ink, weight: 700 });
      text(ctx, '▲ r', cx(S.r), 114, { size: 14, align: 'center', color: C.ink, weight: 700 });
      if (S.out >= 0) cross(ctx, cx(S.out), 114, 6);
    }

    // 帶 2:計數(左 s1Map、右 cmp)
    counts(x0, S.s1, S.s1chg, 's1Map（s1 的計數）');
    counts(262, S.cmp, S.chg, 'cmp（視窗的計數）');

    // 帶 3:比較結果、回傳
    const y = 258;
    if (S.eq === null) box(x0, y, 200, 34, '比較：·', { stroke: C.faint, dash: DASH, tc: C.faint });
    else box(x0, y, 200, 34, S.eq ? '比較：相等' : '比較：不相等', {});
    if (done) box(224, y, 150, 34, '回傳 ' + S.ret, { fill: C.okBg, stroke: C.ok, tc: C.okT, lw: 2 });
    else box(224, y, 150, 34, '回傳 ·', { stroke: C.faint, dash: DASH, tc: C.faint });

    // 帶 4:圖例(canvas 上每一種顏色、記號)
    const sw = (fill, stroke, lw, dash) => (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill, stroke, lw: lw || 1, dash });
    const rows = [
      [{ t: '紅框 = 這一圈加入的 s2[r]', d: sw(C.blueBg, C.red, 2.2) },
       { t: '藍 = 在視窗裡', d: sw(C.blueBg, C.blue) },
       { t: '= 這一步移出', d: (x, cy) => cross(ctx, x + 7, cy, 5) }],
      [{ t: '黃 = 這一步剛改的計數', d: sw(C.marker, C.blue) },
       { t: '虛線 · = 還沒有值', d: sw(C.cell, C.faint, 1.2, [3, 2]) },
       { t: '▲ = l、r 的位置', d: null }],
      [{ t: '綠 = 計數和 s1 相同的視窗、回傳值', d: sw(C.okBg, C.ok) }]
    ];
    rows.forEach((row, ri) => {
      const cy = 316 + ri * 26;
      let x = x0;
      row.forEach(it => {
        if (it.d) { it.d(x, cy); x += 20; }
        x += text(ctx, it.t, x, cy, { size: 13, color: C.dim }) + 22;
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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', 's2 = "aabdcba"（視窗長度 3）s1Map（s1 的計數）cmp（視窗的計數）比較：相等不相等·回傳 true 紅框這一圈加入的 s2[r]藍在視窗裡黃這一步剛改計數虛線還沒有值移出▲ l、r 位置綠和相同回傳值 0123456789').then(fit, fit);
})();
