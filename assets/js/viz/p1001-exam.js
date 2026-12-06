/* ============================================================
   p1001-exam.js — 1001 Grid Illumination · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   範例 2:n = 5,燈 (0,0)、(4,4),查詢 (1,1) → (1,1),答案 [1, 1]。
   steps[] 由 JS 真的跑一次使用者的解法產生:
   operator[] 讀取會把不存在的 key 插成 0、|| 讀到第一個 > 0 就短路。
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

  // ---- 模擬:與使用者的解法同一套邏輯 ----
  const N = 5, LAMPS = [[0, 0], [4, 4]], QUERIES = [[1, 1], [1, 1]];
  const NAMES = ['row', 'col', 'diag1', 'diag2'];
  const M = { row: new Map(), col: new Map(), diag1: new Map(), diag2: new Map() };
  const lamp = new Set(), key = (r, c) => r + ',' + c;
  const keysOf = (r, c) => ({ row: r, col: c, diag1: r + c, diag2: r - c });
  const at = (m, k) => { if (!m.has(k)) m.set(k, 0); return m.get(k); };   // 和 operator[] 一樣:沒有就插入 0
  const neg = k => (k < 0 ? '−' + (-k) : String(k));
  const snap = () => ({
    lamps: [...lamp].map(s => s.split(',').map(Number)),
    maps: Object.fromEntries(NAMES.map(n => [n, [...M[n].entries()].sort((a, b) => a[0] - b[0])]))
  });
  const steps = [], ans = [];
  const push = o => steps.push(Object.assign(snap(), { ans: ans.slice() }, o));
  push({ cue: '準備開始',
    txt: '<span class="nw">n = 5</span>,燈在 (0,0)、(4,4),兩次查詢都是 (1,1)。按「下一步」先開燈,再處理查詢。' });

  for (const [r, c] of LAMPS) {
    if (lamp.has(key(r, c))) continue;
    lamp.add(key(r, c));
    const ch = keysOf(r, c);
    for (const n of NAMES) M[n].set(ch[n], at(M[n], ch[n]) + 1);
    push({ newLamp: [r, c], changed: ch, cue: '開燈 (' + r + ',' + c + ')',
      txt: 'lamp 裡沒有這一格,加進去;四條線各 +1:' + NAMES.map(n => '<span class="nw">' + n + '[' + neg(ch[n]) + ']</span>').join('、') +
        '。現在 <span class="nw">diag2[0] = ' + M.diag2.get(0) + '</span>。' });
  }

  QUERIES.forEach(([r, c], qi) => {
    // ① 先回答:依序讀四個 key,讀到第一個 > 0 就短路
    const ks = keysOf(r, c), reads = [];
    let lit = false;
    let inserted = false;
    for (const n of NAMES) {
      if (!M[n].has(ks[n])) inserted = true;
      const v = at(M[n], ks[n]); reads.push([n, ks[n], v]); if (v > 0) { lit = true; break; }
    }
    ans.push(lit ? 1 : 0);
    const hit = reads[reads.length - 1];
    push({ q: [r, c], reads, cue: '查詢 ' + (qi + 1) + ' (' + r + ',' + c + ') · ① 先回答',
      txt: (reads.length > 1 ? reads.slice(0, -1).map(e => '<span class="nw">' + e[0] + '[' + neg(e[1]) + ']</span>').join('、') + ' 都是 0' + (inserted ? '(沒有的 key 被 [] 插入成 0)' : '') + ',' : '') +
        (lit ? '讀到 <span class="nw">' + hit[0] + '[' + neg(hit[1]) + '] = ' + hit[2] + '</span> &gt; 0,答 <mark>1</mark>。'
             : '四個都是 0,答 <mark>0</mark>。') });
    // ② 再關燈:3×3,lamp 找得到才 erase、四條線各 −1
    const off = [], changed = {};
    for (let dr = -1; dr < 2; dr++) for (let dc = -1; dc < 2; dc++) {
      const nr = r + dr, nc = c + dc;
      if (!lamp.has(key(nr, nc))) continue;
      lamp.delete(key(nr, nc)); off.push([nr, nc]);
      const ch = keysOf(nr, nc);
      for (const n of NAMES) { M[n].set(ch[n], at(M[n], ch[n]) - 1); changed[n] = ch[n]; }
    }
    const isLast = qi === QUERIES.length - 1;
    push({ q: [r, c], off, zone: true, changed: off.length ? changed : null,
      cue: '查詢 ' + (qi + 1) + ' (' + r + ',' + c + ') · ② 再關燈',
      txt: (off.length
        ? '3×3 裡有燈 ' + off.map(p => '(' + p[0] + ',' + p[1] + ')').join('、') + ',erase 後四條線各 −1:' +
          NAMES.map(n => '<span class="nw">' + n + '[' + neg(changed[n]) + '] → ' + M[n].get(changed[n]) + '</span>').join('、') + '。'
        : '3×3 裡沒有燈,什麼都不用關。') +
        (isLast ? '全部跑完,答案 <mark>[' + ans.join(', ') + ']</mark>。' : '') });
  });

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放(手機由 CSS 的 min-width 橫向捲動) ----
  const W = 500, H = 410, CS = 30, GX = 26, GY = 50, PX = 214;
  const RY = 230, AY = 312;
  let s = 0, tm = null;
  const html = S => '<span class="cue">' + S.cue + '</span><br>' + S.txt;
  function fit() {
    const r = cv.getBoundingClientRect(), k = r.width / W, d = window.devicePixelRatio || 1;
    cv.style.height = (H * k) + 'px'; cv.width = r.width * d; cv.height = H * k * d;
    ctx.setTransform(k * d, 0, 0, k * d, 0, 0);
    if (GP.lockLabel) GP.lockLabel(lab, steps.map(html));
    draw();
  }
  const cx = c => GX + c * CS + CS / 2, cy = r => GY + r * CS + CS / 2;
  // 一條線在 N×N 格子內的兩個端點(格子中心)
  function seg(n, k) {
    const pts = [];
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const on = n === 'row' ? i === k : n === 'col' ? j === k : n === 'diag1' ? i + j === k : i - j === k;
      if (on) pts.push([i, j]);
    }
    return pts.length ? [pts[0], pts[pts.length - 1]] : null;
  }
  const readStyle = v => (v > 0 ? { fill: C.okBg, stroke: C.ok, t: C.okT, dash: null }
                                : { fill: C.noBg, stroke: C.no, t: C.noT, dash: [4, 3] });

  function draw() {
    const S = steps[s];
    ctx.clearRect(0, 0, W, H);
    const read = {}; (S.reads || []).forEach(([n, k, v]) => { read[n] = [k, v]; });

    // ── 左:5 × 5 格子 ──
    title(ctx, '5 × 5 格子', 8, 16);
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const isQ = S.q && S.q[0] === r && S.q[1] === c;
      rr(ctx, GX + c * CS + 1.5, GY + r * CS + 1.5, CS - 3, CS - 3, 5, { fill: isQ ? C.redBg : C.cell, stroke: C.line, lw: 1 });
    }
    for (let i = 0; i < N; i++) {
      text(ctx, String(i), cx(i), GY - 10, { size: 11, color: C.faint, align: 'center' });
      text(ctx, String(i), GX - 10, cy(i), { size: 11, color: C.faint, align: 'center' });
    }
    // 回答那一步:畫出讀過的線(綠 = > 0,紅虛線 = 0)
    if (S.reads) for (const [n, k, v] of S.reads) {
      const e = seg(n, k); if (!e) continue;
      ctx.save(); ctx.globalAlpha = v > 0 ? 0.9 : 0.55;
      ctx.strokeStyle = v > 0 ? C.ok : C.no; ctx.lineWidth = v > 0 ? 3 : 1.6; ctx.setLineDash(v > 0 ? [] : [5, 4]);
      ctx.beginPath(); ctx.moveTo(cx(e[0][1]), cy(e[0][0])); ctx.lineTo(cx(e[1][1]), cy(e[1][0])); ctx.stroke();
      ctx.restore();
    }
    // 關燈那一步:3×3 範圍(紅虛框,裁在格子內)
    if (S.zone) {
      const r0 = Math.max(0, S.q[0] - 1), r1 = Math.min(N - 1, S.q[0] + 1), c0 = Math.max(0, S.q[1] - 1), c1 = Math.min(N - 1, S.q[1] + 1);
      rr(ctx, GX + c0 * CS - 1, GY + r0 * CS - 1, (c1 - c0 + 1) * CS + 2, (r1 - r0 + 1) * CS + 2, 7, { stroke: C.red, lw: 2, dash: [5, 4] });
    }
    for (const [r, c] of S.lamps) {
      ctx.beginPath(); ctx.arc(cx(c), cy(r), 7.5, 0, Math.PI * 2); ctx.fillStyle = C.amber; ctx.fill();
      if (S.newLamp && S.newLamp[0] === r && S.newLamp[1] === c) {
        ctx.beginPath(); ctx.arc(cx(c), cy(r), 11, 0, Math.PI * 2); ctx.strokeStyle = C.blue; ctx.lineWidth = 2; ctx.stroke();
      }
    }
    if (S.off) for (const [r, c] of S.off) GP.cross(ctx, cx(c), cy(r), 7, C.red);
    if (S.q) rr(ctx, GX + S.q[1] * CS + 1, GY + S.q[0] * CS + 1, CS - 2, CS - 2, 5, { stroke: C.red, lw: 2.6 });

    // ── 右:四個 map 的實際內容(含被 [] 插入的 0) ──
    title(ctx, '四個 map(key : 燈數)', PX, 16);
    NAMES.forEach((n, i) => {
      const y = GY + i * 38;
      text(ctx, n, PX, y + 13, { size: 13, color: C.dim });
      let x = PX + 50;
      const ent = S.maps[n];
      if (!ent.length) text(ctx, '(空)', x, y + 13, { size: 12, color: C.faint });
      for (const [k, v] of ent) {
        const lbl = neg(k) + ' : ' + v, w = GP.pillW(ctx, lbl, 13);
        const isRead = read[n] && read[n][0] === k, chg = S.changed && S.changed[n] === k;
        const st = isRead ? readStyle(v) : chg ? { fill: C.blueBg, stroke: C.blue, t: C.blueT }
                 : v === 0 ? { fill: null, stroke: '#d3d1c7', t: C.faint, dash: [3, 3] } : { fill: C.cell, stroke: C.line, t: C.ink };
        rr(ctx, x, y, w, 26, 13, { fill: st.fill, stroke: st.stroke, lw: isRead || chg ? 1.6 : 1, dash: st.dash || null });
        text(ctx, lbl, x + w / 2, y + 13, { size: 13, color: st.t, align: 'center' });
        x += w + 6;
      }
    });

    // ── 中:查詢格的四個 key(依序讀,|| 讀到 > 0 就停) ──
    title(ctx, '查詢格的四個 key(由左往右讀)', 8, RY);
    const q = S.q || QUERIES[0], ks = keysOf(q[0], q[1]);
    NAMES.forEach((n, i) => {
      const x = 8 + i * 122, y = RY + 22;
      const has = !!read[n], st = has ? readStyle(read[n][1]) : { fill: null, stroke: '#d3d1c7', t: C.faint, dash: [3, 3] };
      rr(ctx, x, y, 112, 32, 8, { fill: st.fill, stroke: st.stroke, lw: has ? 1.6 : 1, dash: st.dash });
      text(ctx, n + '[' + neg(ks[n]) + '] = ' + (has ? read[n][1] : '·'), x + 56, y + 16, { size: 14, color: st.t, align: 'center' });
    });

    // ── 下:答案 + 圖例 ──
    title(ctx, 'ans', 8, AY);
    for (let i = 0; i < QUERIES.length; i++) {
      const has = i < S.ans.length, cur = has && i === S.ans.length - 1 && !!S.reads;
      const x = 50 + i * 42;
      rr(ctx, x, AY - 14, 34, 28, 6, { fill: cur ? C.marker : C.cell, stroke: has ? C.line : '#d3d1c7', dash: has ? null : [3, 3] });
      text(ctx, has ? String(S.ans[i]) : '·', x + 17, AY, { size: 15, color: has ? C.ink : C.faint, align: 'center', weight: 700 });
    }
    // 圖例:畫布上用到的每一種顏色都列出來
    const LG = [
      '橘點 = 亮著的燈 · 紅底紅框 = 查詢格 · 紅 ✕ = 這一步關掉的燈',
      '紅虛框 = 3×3 關燈範圍 · 綠 = 讀到 > 0 · 紅虛線(粉紅底)= 讀到 0',
      '藍 = 這一步 +1 或 −1 的 key(藍圈 = 剛開的燈)· 黃 = 這一步寫入的答案',
      '灰虛線 = 值是 0 的 key、這一步還沒讀的 key、還沒寫入的答案'
    ];
    LG.forEach((t, i) => text(ctx, t, 8, AY + 30 + i * 18, { size: 11.5, color: C.dim }));

    lab.innerHTML = html(S);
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
    tm = setInterval(() => { if (s >= steps.length - 1) { stop(); return; } go(s + 1); }, 1200);
  };
  new ResizeObserver(fit).observe(cv);
  GP.ready(fit);
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', '格子四個的燈數空查詢格由左往右讀答案橘點亮著底框這一步關掉虛範圍綠讀到線藍或圈剛開黃寫入灰值是還沒的粉 rowcoldiag0123456789[]:·−✕').then(fit, fit);
})();
