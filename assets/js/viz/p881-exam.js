/* ============================================================
   p881-exam.js — 881 Boats to Save People · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的寫法產生:
   排序後 l = 0、r = n - 1;每圈 boats++,sum = people[l] + people[r],
   超過 limit 就只送最重的人,否則最輕和最重一起送。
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

  // ---- 模擬(與 code.html 同一套邏輯) ----
  const PEOPLE = [6, 1, 9, 5, 1, 7], LIMIT = 9;
  const people = PEOPLE.slice().sort((a, b) => a - b), N = people.length;
  const steps = [];
  const boarded = new Array(N).fill(false);
  const boatList = [];
  let l = 0, r = N - 1, boats = 0;
  steps.push({ l, r, cmp: [], fresh: [], on: boarded.slice(), boatList: [], sum: null, act: null, boats, ret: null,
    cue: '排序完成',
    txt: '排序後 <span class="nw">l = 0</span>、<span class="nw">r = ' + r + '</span>，<span class="nw">boats = 0</span>。' });
  while (l <= r) {
    boats++;
    const sum = people[l] + people[r];
    const L0 = l, R0 = r, cmp = L0 === R0 ? [L0] : [L0, R0];
    let fresh, act, txt;
    const head = '<span class="nw">' + people[L0] + ' + ' + people[R0] + ' = ' + sum + '</span>';
    if (sum > LIMIT) {
      fresh = [R0];
      boatList.push('{' + people[R0] + '}');
      act = '超過 ' + LIMIT + ' → 單獨';
      txt = head + '，超過 ' + LIMIT + '。' + people[R0] + ' 單獨上船，<span class="nw">boats = <mark>' + boats + '</mark></span>。';
      r--;
    } else {
      fresh = [L0, R0];
      boatList.push('{' + people[L0] + ', ' + people[R0] + '}');
      act = '不超過 ' + LIMIT + ' → 同船';
      txt = head + '，不超過 ' + LIMIT + '。' + people[L0] + ' 和 ' + people[R0] + ' 同船，<span class="nw">boats = <mark>' + boats + '</mark></span>。';
      l++; r--;
    }
    fresh.forEach(k => { boarded[k] = true; });
    const on = boarded.slice();
    steps.push({ l: L0, r: R0, cmp, fresh, on, boatList: boatList.slice(), sum: people[L0] + ' + ' + people[R0] + ' = ' + sum, act, boats, ret: null,
      cue: '第 ' + boats + ' 艘船', txt });
  }
  steps.push({ l, r, cmp: [], fresh: [], on: boarded.slice(), boatList: boatList.slice(), sum: null, act: null, boats, ret: boats,
    cue: '迴圈結束',
    txt: N + ' 個人都上船了，回傳 <span class="nw">boats = <mark>' + boats + '</mark></span>。' });

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 338;
  let s = 0, tm = null;
  function fit() {
    const rc = cv.getBoundingClientRect(), k = rc.width / W, d = window.devicePixelRatio || 1;
    cv.style.height = (H * k) + 'px'; cv.width = rc.width * d; cv.height = H * k * d;
    ctx.setTransform(k * d, 0, 0, k * d, 0, 0);
    if (GP.lockLabel) GP.lockLabel(lab, steps.map(S => '<span class="cue">' + S.cue + '</span><br>' + S.txt));
    draw();
  }
  function box(x, y, w, label, o) {
    rr(ctx, x, y, w, 34, 8, { fill: o.fill || C.cell, stroke: o.stroke || C.line, lw: o.lw || 1, dash: o.dash });
    text(ctx, label, x + w / 2, y + 17, { size: 15, align: 'center', color: o.tc || C.ink, weight: o.weight || 400 });
  }
  const DASH = [5, 4];
  function draw() {
    const S = steps[s], x0 = 10, cw = 70, g = 12;
    ctx.clearRect(0, 0, W, H);

    // 帶 1:people(排序後)、比較中的人(紅框)、指標 ▲ l / ▲ r
    title(ctx, 'people(排序後),limit = ' + LIMIT, x0, 12);
    for (let k = 0; k < N; k++) {
      const x = x0 + k * (cw + g), cmp = S.cmp.includes(k), fresh = S.fresh.includes(k), on = S.on[k];
      text(ctx, String(k), x + cw / 2, 42, { size: 12, align: 'center', color: cmp ? C.red : C.faint, weight: cmp ? 700 : 400 });
      let fill = C.cell, tc = C.ink, stroke = C.line, lw = 1;
      if (fresh) { fill = C.marker; tc = C.markerT; stroke = C.blue; }
      else if (on) { fill = C.blueBg; tc = C.blueT; stroke = C.blue; }
      if (cmp) { stroke = C.red; lw = 2.6; }
      rr(ctx, x, 54, cw, 38, 7, { fill, stroke, lw });
      text(ctx, String(people[k]), x + cw / 2, 73, { size: 17, align: 'center', color: tc, weight: fresh ? 700 : 400 });
    }
    const px = k => x0 + k * (cw + g) + cw / 2;
    if (S.l === S.r) {
      text(ctx, '▲ l, r', px(S.l), 110, { size: 14, align: 'center', color: C.ink, weight: 700 });
    } else {
      if (S.r >= 0) text(ctx, '▲ r', px(S.r), 110, { size: 14, align: 'center', color: C.ink, weight: 700 });
      if (S.l < N) text(ctx, '▲ l', px(S.l), 110, { size: 14, align: 'center', color: C.ink, weight: 700 });
    }

    // 帶 2:已經開出的船
    title(ctx, '船', x0, 140);
    const bw = 110, bg = 12;
    if (S.boatList.length === 0) {
      box(x0, 160, bw, '·', { dash: DASH, tc: C.faint });
    } else {
      S.boatList.forEach((t, k) => {
        const last = k === S.boatList.length - 1 && S.fresh.length > 0;
        box(x0 + k * (bw + bg), 160, bw, t, last ? { fill: C.marker, stroke: C.blue, tc: C.markerT, weight: 700 } : { fill: C.blueBg, stroke: C.blue, tc: C.blueT });
      });
    }

    // 帶 3:這一步
    title(ctx, '這一步', x0, 218);
    const y = 238;
    const has = S.sum !== null;
    box(x0, y, 120, has ? S.sum : '·', has ? {} : { dash: DASH, tc: C.faint });
    box(142, y, 142, has ? S.act : '·', has ? {} : { dash: DASH, tc: C.faint });
    box(296, y, 92, 'boats = ' + S.boats, {});
    const done = S.ret !== null;
    box(400, y, 90, '回傳 ' + (done ? S.ret : '·'), done ? { fill: C.okBg, stroke: C.ok, tc: C.okT, lw: 2, weight: 700 } : { dash: DASH, tc: C.faint });

    // 帶 4:圖例(canvas 上每一種顏色、記號)
    const items = [
      { t: '紅框 = 這一步比較的人', d: (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.cell, stroke: C.red, lw: 2.2 }) },
      { t: '藍 = 已經上船', d: (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.blueBg, stroke: C.blue }) },
      { t: '黃 = 這一步剛上船', d: (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.marker, stroke: C.blue }) },
      { t: '虛線 · = 還沒有值', d: (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.cell, stroke: C.line, dash: [3, 2] }) },
      { t: '▲ = 指標 l、r', d: null },
      { t: '綠 = 回傳值', d: (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.okBg, stroke: C.ok }) }
    ];
    const rows = [items.slice(0, 3), items.slice(3)];
    rows.forEach((row, ri) => {
      const cy = 298 + ri * 26;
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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', 'people(排序後),limit = 船這一步 boats 回傳 超過不超過 → 單獨同船 {, } · 紅框這一步比較的人藍已經上船黃剛虛線還沒有值▲指標 l、r綠回傳值 0123456789+').then(fit, fit);
})();
