/* ============================================================
   p15-exam.js — 15 3Sum · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的寫法產生:
   sort → for i(和前一個相同就 continue)→ l = i + 1、r = n - 1 對撞;
   sum == 0 收下後 l++、r--,再跳過和剛用過的左值/右值相同的格子。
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
  const nums = [-2, -2, 0, 0, 2, 2].sort((a, b) => a - b), n = nums.length;
  const ans = [], steps = [];
  const nw = t => '<span class="nw">' + t + '</span>';
  const tri = t => '[' + t.join(',') + ']';
  let sums = 0;
  const push = o => steps.push(Object.assign({ hl: [], lo: -1, hi: -1, i: null, l: null, r: null,
    sum: null, act: null, ans: ans.map(t => t.slice()), fresh: -1, done: false }, o));
  push({ cue: '排序後', txt: '排序後 ' + nw('nums = ' + tri(nums)) + '。外層 ' + nw('i') + ' 從 0 開始。' });
  for (let i = 0; i < n; i++) {
    if (i > 0 && nums[i] === nums[i - 1]) {
      push({ hl: [i], i, act: 'continue', cue: 'i = ' + i,
        txt: 'nums[' + i + '] 和 nums[' + (i - 1) + '] 一樣是 ' + nums[i] + ' → ' + nw('<mark>continue</mark>') + '。' });
      continue;
    }
    let l = i + 1, r = n - 1;
    if (!(l < r)) {
      push({ hl: [i], i, l, r, act: '內層不跑', cue: 'i = ' + i + ' · l = ' + l + ' · r = ' + r,
        txt: '一開始 l 就追上 r，內層<mark>一圈都不跑</mark>。' });
    }
    while (l < r) {
      const sum = nums[i] + nums[l] + nums[r]; sums++;
      const S = { hl: [i, l, r], lo: l, hi: r, i, l, r, cue: 'i = ' + i + ' · l = ' + l + ' · r = ' + r,
        sum: nums[i] + ' + ' + nums[l] + ' + ' + nums[r] + ' = ' + sum };
      const expr = nw(nums[i] + ' + ' + nums[l] + ' + ' + nums[r] + ' = <mark>' + sum + '</mark>');
      if (sum < 0) {
        l++;
        push(Object.assign(S, { act: '< 0 → l++', txt: expr + '，小於 0 → ' + nw('l 變成 ' + l) + '。' }));
      } else if (sum > 0) {
        r--;
        push(Object.assign(S, { act: '> 0 → r--', txt: expr + '，大於 0 → ' + nw('r 變成 ' + r) + (l < r ? '。' : '，l 追上 r，內層結束。') }));
      } else {
        ans.push([nums[i], nums[l], nums[r]]);
        push(Object.assign(S, { act: '= 0 → 收下', fresh: ans.length - 1, txt: expr + ' → 收下 ' + nw(tri(ans[ans.length - 1])) + '。' }));
        l++; r--;
        const l0 = l, r0 = r, skipped = [];
        while (l < r && nums[l] === nums[l - 1]) { skipped.push(l); l++; }
        while (l < r && nums[r] === nums[r + 1]) { skipped.push(r); r--; }
        let t = 'l++、r-- 後 ' + nw('l = ' + l0 + '、r = ' + r0) + '；';
        if (skipped.length) t += '跳過和剛用過的值相同的格子，' + nw('l = <mark>' + l + '</mark>、r = <mark>' + r + '</mark>') + '。';
        else t += '沒有重複可跳。';
        if (!(l < r)) t += 'l 追上 r，內層結束。';
        push({ hl: skipped, i, l, r, act: skipped.length ? '跳過重複' : '兩端收縮', cue: '收下之後', txt: t });
      }
    }
  }
  push({ done: true, cue: '迴圈結束', txt: '回傳 ' + nw('<mark>[' + ans.map(tri).join(',') + ']</mark>') + '，sum 一共算了 ' + nw(sums + ' 次') + '。' });

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 340;
  let s = 0, tm = null;
  function fit() {
    const r = cv.getBoundingClientRect(), k = r.width / W, d = window.devicePixelRatio || 1;
    cv.style.height = (H * k) + 'px'; cv.width = r.width * d; cv.height = H * k * d;
    ctx.setTransform(k * d, 0, 0, k * d, 0, 0);
    if (GP.lockLabel) GP.lockLabel(lab, steps.map(S => '<span class="cue">' + S.cue + '</span><br>' + S.txt));
    draw();
  }
  function box(x, y, w, label, o) {
    rr(ctx, x, y, w, 34, 8, { fill: o.fill || C.cell, stroke: o.stroke || C.line, lw: o.lw || 1, dash: o.dash });
    text(ctx, label, x + w / 2, y + 17, { size: 15, align: 'center', color: o.tc || C.ink, weight: o.weight || 400 });
  }
  function draw() {
    const S = steps[s], x0 = 8, cw = 72, g = 10;
    ctx.clearRect(0, 0, W, H);

    // 帶 1:排序後的 nums、指標
    title(ctx, 'nums(排序後)', x0, 12);
    for (let k = 0; k < n; k++) {
      const x = x0 + k * (cw + g), hot = S.hl.includes(k), inWin = k >= S.lo && k <= S.hi;
      text(ctx, String(k), x + cw / 2, 42, { size: 12, align: 'center', color: hot ? C.red : C.faint, weight: hot ? 700 : 400 });
      rr(ctx, x, 54, cw, 38, 7, { fill: inWin ? C.blueBg : C.cell, stroke: hot ? C.red : (inWin ? C.blue : C.line), lw: hot ? 2.6 : 1 });
      text(ctx, String(nums[k]), x + cw / 2, 73, { size: 17, align: 'center', color: inWin ? C.blueT : C.ink });
      const p = [];
      if (S.i === k) p.push('i');
      if (S.l === k) p.push('l');
      if (S.r === k) p.push('r');
      if (p.length) text(ctx, '▲ ' + p.join(' '), x + cw / 2, 110, { size: 14, align: 'center', color: C.ink, weight: 700 });
    }

    // 帶 2:這一步
    title(ctx, '這一步', x0, 140);
    const y = 158;
    const empty = { stroke: C.faint, dash: [5, 4], tc: C.faint };
    box(x0, y, 262, S.sum === null ? 'sum = ·' : 'sum = ' + S.sum, S.sum === null ? empty : {});
    box(282, y, 210, S.act || '·', S.act ? {} : empty);

    // 帶 3:ans
    title(ctx, 'ans', x0, 214);
    const ay = 230, aw = 120;
    let ax = x0;
    S.ans.forEach((t, k) => {
      const fresh = k === S.fresh;
      const o = S.done ? { fill: C.okBg, stroke: C.ok, tc: C.okT, lw: 2, weight: 700 }
        : fresh ? { fill: C.marker, stroke: C.blue, tc: C.markerT, weight: 700 }
        : { fill: C.blueBg, stroke: C.blue, tc: C.blueT };
      box(ax, ay, aw, tri(t), o);
      ax += aw + 12;
    });
    if (!S.done) box(ax, ay, aw, '·', empty);

    // 帶 4:圖例(canvas 上每一種顏色、記號)
    const sw = (fill, stroke, lw, dash) => (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill, stroke, lw: lw || 1, dash });
    const items = [
      { t: '紅框 = 這一步在看的格子', d: sw(C.cell, C.red, 2.2) },
      { t: '藍 = 這一圈的 l..r', d: sw(C.blueBg, C.blue) },
      { t: '▲ = 指標位置', d: null },
      { t: '黃 = 剛收下的組', d: sw(C.marker, C.blue) },
      { t: '藍 = 已在 ans', d: sw(C.blueBg, C.blue) },
      { t: '虛線 · = 空位', d: sw(C.cell, C.faint, 1, [3, 2]) },
      { t: '綠 = 回傳的答案', d: sw(C.okBg, C.ok, 2) }
    ];
    const rows = [items.slice(0, 3), items.slice(3, 5), items.slice(5)];
    rows.forEach((row, ri) => {
      const cy = 288 + ri * 22;
      let x = x0;
      row.forEach(it => {
        if (it.d) { it.d(x, cy); x += 20; }
        x += text(ctx, it.t, x, cy, { size: 13, color: C.dim }) + 22;
      });
    });

    lab.innerHTML = '<span class="cue">' + S.cue + '</span><br>' + S.txt;
    stp.textContent = String(s).padStart(2, '0') + ' / ' + (steps.length - 1);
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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', 'nums(排序後)這一步 ans sum = · continue 內層不跑 收下 跳過重複 兩端收縮 < > → l++ r-- 紅框在看的格子藍圈的 ▲ 指標位置黃剛收下組已在 虛線空位綠回傳答案 [-0123456789,] i l r').then(fit, fit);
})();
