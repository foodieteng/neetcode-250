/* ============================================================
   p1001-exam.js — 1001 Grid Illumination · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   範例:n = 5,燈 (0,0)、(0,4),查詢 (0,4) → (0,1) → (1,4),答案 [1, 1, 0]。
   steps[] 由 JS 真的跑一次使用者的解法產生(含 || 短路)。需先載入 _gridpaper.js。
   ============================================================ */
(function () {
  const cv = document.getElementById('ep-viz-canvas');
  if (!cv || !window.GP) return;
  const { C, rr, text, title } = GP;
  const ctx = cv.getContext('2d');
  const $ = id => document.getElementById(id);
  const lab = $('ep-viz-label'), stp = $('ep-viz-step');
  const bReset = $('ep-viz-reset'), bPrev = $('ep-viz-prev'), bPlay = $('ep-viz-play'), bNext = $('ep-viz-next');

  // ---- 模擬:與使用者的解法同一套邏輯 ----
  const N = 5, LAMPS = [[0, 0], [0, 4]], QUERIES = [[0, 4], [0, 1], [1, 4]];
  const M = { row: new Map(), col: new Map(), d1: new Map(), d2: new Map() };
  const lamp = new Set(), key = (r, c) => r + ',' + c;
  const get = (m, k) => m.get(k) || 0;
  const snap = () => ({
    lamps: [...lamp].map(s => s.split(',').map(Number)),
    maps: Object.fromEntries(Object.entries(M).map(([n, m]) => [n, [...m.entries()].filter(e => e[1] > 0).sort((a, b) => a[0] - b[0])]))
  });
  const steps = [], ans = [];
  const push = o => steps.push(Object.assign(snap(), { ans: ans.slice() }, o));
  push({ cue: '準備開始', txt: '<span class="gp-nw">n = 5</span>,兩盞燈。按「下一步」先開燈,再依序處理 3 個查詢。' });

  for (const [r, c] of LAMPS) {
    if (lamp.has(key(r, c))) continue;
    lamp.add(key(r, c));
    const ch = { row: r, col: c, d1: r + c, d2: r - c };
    for (const n in ch) M[n].set(ch[n], get(M[n], ch[n]) + 1);
    push({ phase: 0, newLamp: [r, c], changed: ch,
      cue: `開燈 (${r},${c})`, txt: `四條線各 +1:<span class="gp-nw">row[${r}]</span>、<span class="gp-nw">col[${c}]</span>、<span class="gp-nw">diag1[${r + c}]</span>、<span class="gp-nw">diag2[${r - c}]</span>。` });
  }

  QUERIES.forEach(([r, c], qi) => {
    // ① 先回答(|| 短路:讀到第一個 > 0 就停)
    const order = [['row', r], ['col', c], ['d1', r + c], ['d2', r - c]], reads = [];
    let lit = false;
    for (const [n, k] of order) { const v = get(M[n], k); reads.push([n, k, v]); if (v > 0) { lit = true; break; } }
    ans.push(lit ? 1 : 0);
    const nm = { row: 'row', col: 'col', d1: 'diag1', d2: 'diag2' };
    const last = reads[reads.length - 1];
    push({ phase: 1, q: [r, c], reads,
      cue: `查詢 ${qi + 1} (${r},${c}) · ① 先回答`,
      txt: lit ? `讀到 <span class="gp-nw">${nm[last[0]]}[${last[1]}] = ${last[2]}</span> > 0,短路停下,答 <mark>1</mark>。`
               : `四個都是 0,答 <mark>0</mark>。` });
    // ② 再關燈(3×3)
    const off = [];
    for (let dr = -1; dr < 2; dr++) for (let dc = -1; dc < 2; dc++) {
      const nr = r + dr, nc = c + dc;
      if (!lamp.has(key(nr, nc))) continue;
      lamp.delete(key(nr, nc)); off.push([nr, nc]);
      const ch = { row: nr, col: nc, d1: nr + nc, d2: nr - nc };
      for (const n in ch) M[n].set(ch[n], get(M[n], ch[n]) - 1);
    }
    push({ phase: 2, q: [r, c], off,
      cue: `查詢 ${qi + 1} (${r},${c}) · ② 再關燈`,
      txt: off.length ? `3×3 內有燈 ${off.map(p => `(${p[0]},${p[1]})`).join('、')},關掉,四條線各 −1。`
                      : '3×3 內沒有燈,什麼都不用關。' +
                        (qi === QUERIES.length - 1 ? `答案 <mark>[${ans.join(', ')}]</mark>。` : '') });
  });

  // ---- 版面:寬版邏輯寬 500(格子左、map 右);窄版邏輯寬 300(格子上、map 下)。都等比縮放 ----
  // 窄版讓手機不用橫向捲動就看得到四個 map(這張卡的 canvas 設 min-width:0)。
  let W = 500, H = 262, NARROW = false;
  const CS = 30, GX = 22, GY = 48;
  let PX, PY, AY;
  function layout(px) {
    NARROW = px < 430;
    if (NARROW) { W = 300; PX = 8; PY = GY + N * CS + 34; AY = PY + 22 + 4 * 34 + 18; H = AY + 74; }
    else { W = 500; PX = GX + N * CS + 26; PY = 16; AY = GY + N * CS + 22; H = 262; }
  }
  let s = 0, tm = null;
  function fit() {
    const rect = cv.getBoundingClientRect(); layout(rect.width);
    const k = rect.width / W, d = window.devicePixelRatio || 1;
    cv.style.height = (H * k) + 'px'; cv.width = rect.width * d; cv.height = H * k * d;
    ctx.setTransform(k * d, 0, 0, k * d, 0, 0); draw();
  }
  function draw() {
    const S = steps[s];
    ctx.clearRect(0, 0, W, H);
    // ── 格子 ──
    title(ctx, '5 × 5 格子', NARROW ? 8 : GX, 16);
    const inZone = (r, c) => S.phase === 2 && Math.abs(r - S.q[0]) <= 1 && Math.abs(c - S.q[1]) <= 1;
    const gx = NARROW ? (W - N * CS) / 2 : GX;
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const x = gx + c * CS, y = GY + r * CS;
      rr(ctx, x + 1.5, y + 1.5, CS - 3, CS - 3, 5, { fill: inZone(r, c) ? C.marker : C.cell, stroke: C.line, lw: 1 });
    }
    for (let i = 0; i < N; i++) {
      text(ctx, String(i), gx + i * CS + CS / 2, GY - 8, { size: 11, color: C.faint, align: 'center' });
      text(ctx, String(i), gx - 8, GY + i * CS + CS / 2, { size: 11, color: C.faint, align: 'center' });
    }
    for (const [r, c] of S.lamps) {
      ctx.beginPath(); ctx.arc(gx + c * CS + CS / 2, GY + r * CS + CS / 2, 7.5, 0, Math.PI * 2);
      ctx.fillStyle = C.amber; ctx.fill();
      if (S.newLamp && S.newLamp[0] === r && S.newLamp[1] === c) {
        ctx.beginPath(); ctx.arc(gx + c * CS + CS / 2, GY + r * CS + CS / 2, 11, 0, Math.PI * 2);
        ctx.strokeStyle = C.blue; ctx.lineWidth = 2; ctx.stroke();
      }
    }
    if (S.off) for (const [r, c] of S.off) GP.cross(ctx, gx + c * CS + CS / 2, GY + r * CS + CS / 2, 7, C.red);
    if (S.q) rr(ctx, gx + S.q[1] * CS + 1, GY + S.q[0] * CS + 1, CS - 2, CS - 2, 5, { fill: null, stroke: C.blue, lw: 3 });

    // ── 右:四個 map ──
    title(ctx, '四個 map(只列 > 0 的 key)', PX, PY);
    const rows = [['row', 'row[r]'], ['col', 'col[c]'], ['d1', 'diag1[r+c]'], ['d2', 'diag2[r−c]']];
    const read = {}; (S.reads || []).forEach(([n, k, v]) => { read[n] = [k, v]; });
    rows.forEach(([n, tag], i) => {
      const y = (NARROW ? PY + 22 : GY) + i * (NARROW ? 34 : 36);
      text(ctx, tag, PX, y + 14, { size: 13, color: C.dim });
      let x = PX + 86;
      const ent = S.maps[n].slice();
      if (read[n] && read[n][1] === 0) ent.push([read[n][0], 0]);
      if (!ent.length) text(ctx, '(空)', x, y + 14, { size: 12, color: C.faint });
      for (const [k, v] of ent) {
        const lbl = (k < 0 ? '−' + (-k) : k) + ' : ' + v;
        const w = GP.pillW(ctx, lbl, 13);
        const isRead = read[n] && read[n][0] === k;
        const chg = S.changed && S.changed[n] === k;
        const st = isRead ? (v > 0 ? { fill: C.okBg, stroke: C.ok, t: C.okT } : { fill: C.noBg, stroke: C.no, t: C.noT, dash: [4, 3] })
                 : chg ? { fill: C.blueBg, stroke: C.blue, t: C.blueT } : { fill: C.cell, stroke: C.line, t: C.ink };
        rr(ctx, x, y, w, 26, 13, { fill: st.fill, stroke: st.stroke, lw: isRead || chg ? 1.5 : 1, dash: st.dash || null });
        text(ctx, lbl, x + w / 2, y + 14, { size: 13, color: st.t, align: 'center' });
        x += w + 6;
      }
    });

    // ── 答案 + 圖例 ──
    const ay = AY;
    title(ctx, 'ans', NARROW ? 8 : GX, ay + 10);
    let ax = (NARROW ? 8 : GX) + 46;
    for (let i = 0; i < QUERIES.length; i++) {
      const has = i < S.ans.length, cur = has && i === S.ans.length - 1 && S.phase === 1;
      rr(ctx, ax, ay - 4, 34, 28, 6, { fill: cur ? C.marker : C.cell, stroke: has ? C.line : '#d3d1c7', dash: has ? null : [3, 3] });
      text(ctx, has ? String(S.ans[i]) : '·', ax + 17, ay + 10, { size: 15, color: has ? C.ink : C.faint, align: 'center', weight: 700 });
      ax += 42;
    }
    const lx = NARROW ? 8 : PX, ly = NARROW ? ay + 36 : ay + 2;
    text(ctx, '綠 = 讀到 > 0 · 紅虛線 = 讀到 0', lx, ly, { size: 11.5, color: C.dim });
    text(ctx, '藍 = 這一步 +1 · 黃 = 3×3 關燈範圍', lx, ly + 18, { size: 11.5, color: C.dim });

    lab.innerHTML = '<span class="cue">' + S.cue + '</span><br>' + S.txt;
    stp.textContent = String(s).padStart(2, '0') + ' / ' + String(steps.length - 1).padStart(2, '0');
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
    tm = setInterval(() => { if (s >= steps.length - 1) { stop(); return; } go(s + 1); }, 1200);
  };
  new ResizeObserver(fit).observe(cv);
  GP.ready(fit);
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', '格子四個只列的空答案綠讀到紅虛線藍這一步黃關燈範圍0123456789').then(fit, fit);
})();
