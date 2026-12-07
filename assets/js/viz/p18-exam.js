/* ============================================================
   p18-exam.js — 18 4Sum · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的寫法產生:
   排序 → for i(去重 i)→ for j(去重 j)→ l = j + 1, r = n - 1 對撞;
   命中後 l++、r--,再各自跳過重複。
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
  const RAW = [1, 0, -1, 0, -2, 2], TARGET = 0;
  const nums = RAW.slice().sort((a, b) => a - b), n = nums.length;
  const ans = [];
  const steps = [];
  const fmt = v => '[' + v.join(',') + ']';
  const add = S => steps.push(Object.assign({ i: -1, j: -1, l: -1, r: -1, skip: -1, sum: null, need: null,
    act: '·', fresh: -1, ans: ans.map(a => a.slice()), done: false, note: [] }, S));
  // 內層一圈都沒跑的 (i, j):接在上一步的說明後面
  function noRun(i, j) {
    const S = steps[steps.length - 1];
    const g = S.note.find(x => x.i === i);
    if (g) g.js.push(j); else S.note.push({ i, js: [j] });
  }
  add({ cue: '排序後開始', txt: 'nums 排序成 <span class="nw">[' + nums.join(',') + ']</span>。外層固定 i、j，內層 l、r 從兩端往中間夾。' });
  for (let i = 0; i < n; i++) {
    if (i > 0 && nums[i] === nums[i - 1]) {
      add({ i, skip: i, act: '重複 → 跳過 i', cue: 'i = ' + i,
        txt: '<span class="nw">nums[' + i + '] == nums[' + (i - 1) + ']</span>，這個 i 跳過。' });
      continue;
    }
    for (let j = i + 1; j < n; j++) {
      if (j > i + 1 && nums[j] === nums[j - 1]) {
        add({ i, j, skip: j, act: '重複 → 跳過 j', cue: 'i = ' + i + '，j = ' + j,
          txt: '<span class="nw">nums[' + j + '] == nums[' + (j - 1) + ']</span>，這個 j 跳過。' });
        continue;
      }
      let l = j + 1, r = n - 1, ran = false;
      while (l < r) {
        ran = true;
        const sum = nums[i] + nums[j] + nums[l] + nums[r];
        const need = TARGET - nums[i] - nums[j];
        const S = { i, j, l, r, sum, need, cue: 'i = ' + i + '，j = ' + j + ' · l = ' + l + '，r = ' + r };
        const terms = [nums[i], nums[j], nums[l], nums[r]].map((v, k) => (k > 0 && v < 0 ? '(' + v + ')' : String(v)));
        const eq = '<span class="nw">sum = ' + terms.join(' + ') + ' = <mark>' + sum + '</mark></span>';
        if (sum < TARGET) {
          l++;
          add(Object.assign(S, { act: 'sum < ' + TARGET + ' → l 右移', txt: eq + '，比 ' + TARGET + ' 小，l 往右移一格。' }));
        } else if (sum > TARGET) {
          r--;
          add(Object.assign(S, { act: 'sum > ' + TARGET + ' → r 左移', txt: eq + '，比 ' + TARGET + ' 大，r 往左移一格。' }));
        } else {
          const q = [nums[i], nums[j], nums[l], nums[r]];
          ans.push(q);
          l++; r--;
          while (l < r && nums[l] === nums[l - 1]) l++;
          while (l < r && nums[r] === nums[r + 1]) r--;
          add(Object.assign(S, { act: 'sum = ' + TARGET + ' → 收下', fresh: ans.length - 1,
            txt: eq + '，收下 <span class="nw">' + fmt(q) + '</span>。l、r 各往內移，再跳過重複。' }));
        }
      }
      if (!ran) noRun(i, j);
    }
  }
  add({ done: true, act: '回傳', cue: '迴圈結束',
    txt: '回傳 <mark>' + ans.length + '</mark> 組：' + ans.map(a => '<span class="nw">' + fmt(a) + '</span>').join('、') + '。' });
  // 把「內層不跑」接到說明後面
  steps.forEach(S => {
    if (!S.note.length) return;
    const parts = S.note.map(g => (g.i === S.i ? '' : 'i = ' + g.i + ' 時，') + 'j = ' + g.js.join('、'));
    S.txt += parts.join('；') + ' 的內層一圈也沒跑。';
  });

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 344;
  let s = 0, tm = null;
  function fit() {
    const rc = cv.getBoundingClientRect(), k = rc.width / W, d = window.devicePixelRatio || 1;
    cv.style.height = (H * k) + 'px'; cv.width = rc.width * d; cv.height = H * k * d;
    ctx.setTransform(k * d, 0, 0, k * d, 0, 0);
    if (GP.lockLabel) GP.lockLabel(lab, steps.map(S => '<span class="cue">' + S.cue + '</span><br>' + S.txt));
    draw();
  }
  function box(x, y, w, label, o) {
    o = o || {};
    rr(ctx, x, y, w, 34, 8, { fill: o.fill || C.cell, stroke: o.stroke || C.line, lw: o.lw || 1 });
    text(ctx, label, x + w / 2, y + 17, { size: o.size || 15, align: 'center', color: o.tc || C.ink, weight: o.weight });
  }
  function dashed(x, y, w, h) {
    rr(ctx, x, y, w, h, 8, { fill: C.cell, stroke: C.line2, dash: [4, 4] });
  }
  function draw() {
    const S = steps[s], x0 = 8, cw = 72, g = 10;
    ctx.clearRect(0, 0, W, H);

    // 帶 1:排序後的 nums,i、j 藍,這一步在比的 l、r(或被跳過的 i/j)紅框
    title(ctx, 'nums(排序後)　target = ' + TARGET, x0, 12);
    const mk = {};
    if (S.i >= 0) mk[S.i] = 'i';
    if (S.j >= 0) mk[S.j] = 'j';
    if (S.l >= 0) mk[S.l] = 'l';
    if (S.r >= 0) mk[S.r] = 'r';
    for (let k = 0; k < n; k++) {
      const x = x0 + k * (cw + g);
      const red = k === S.l || k === S.r || k === S.skip;
      const fixed = (k === S.i || k === S.j) && k !== S.skip;
      text(ctx, String(k), x + cw / 2, 42, { size: 12, align: 'center', color: red ? C.red : C.faint, weight: red ? 700 : 400 });
      rr(ctx, x, 54, cw, 38, 7, { fill: fixed ? C.blueBg : C.cell, stroke: red ? C.red : (fixed ? C.blue : C.line), lw: red ? 2.6 : 1 });
      text(ctx, String(nums[k]), x + cw / 2, 73, { size: 17, align: 'center', color: fixed ? C.blueT : C.ink });
      if (mk[k]) text(ctx, '▲ ' + mk[k], x + cw / 2, 110, { size: 14, align: 'center', color: red ? C.red : C.ink, weight: 700 });
    }

    // 帶 2:這一步
    title(ctx, '這一步', x0, 140);
    const y2 = 160;
    if (S.sum === null) { dashed(x0, y2, 110, 34); text(ctx, 'sum = ·', x0 + 55, y2 + 17, { size: 15, align: 'center', color: C.faint }); }
    else box(x0, y2, 110, 'sum = ' + S.sum);
    const hit = S.fresh >= 0;
    if (S.act === '·') { dashed(130, y2, 190, 34); text(ctx, '·', 225, y2 + 17, { size: 15, align: 'center', color: C.faint }); }
    else box(130, y2, 190, S.act, { fill: hit ? C.marker : C.cell, stroke: hit ? C.blue : C.line, tc: hit ? C.markerT : C.ink });
    if (S.need === null) { dashed(332, y2, 160, 34); text(ctx, '兩數要湊 ·', 412, y2 + 17, { size: 15, align: 'center', color: C.faint }); }
    else box(332, y2, 160, '兩數要湊 ' + S.need);

    // 帶 3:已收下的四元組
    title(ctx, '已收下', x0, 222);
    const y3 = 242, aw = 150, ag = 12;
    if (!S.ans.length) { dashed(x0, y3, aw, 34); text(ctx, '·', x0 + aw / 2, y3 + 17, { size: 15, align: 'center', color: C.faint }); }
    S.ans.forEach((q, k) => {
      const x = x0 + k * (aw + ag), fr = k === S.fresh;
      let o = {};
      if (S.done) o = { fill: C.okBg, stroke: C.ok, tc: C.okT, lw: 2 };
      else if (fr) o = { fill: C.marker, stroke: C.blue, tc: C.markerT, weight: 700 };
      box(x, y3, aw, fmt(q), o);
    });

    // 帶 4:圖例(canvas 上每一種顏色、記號)
    const items = [
      { t: '紅框 = 這一步在處理', d: (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.cell, stroke: C.red, lw: 2.2 }) },
      { t: '藍 = 固定的 i、j', d: (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.blueBg, stroke: C.blue }) },
      { t: '黃 = 這一步剛收下', d: (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.marker, stroke: C.blue }) },
      { t: '虛線 · = 還沒有值', d: (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.cell, stroke: C.line2, dash: [3, 3] }) },
      { t: '綠 = 回傳的答案', d: (x, cy) => rr(ctx, x, cy - 7, 14, 14, 3, { fill: C.okBg, stroke: C.ok }) }
    ];
    const rows = [items.slice(0, 3), items.slice(3)];
    rows.forEach((row, ri) => {
      const cy = 304 + ri * 26;
      let x = x0;
      row.forEach(it => {
        it.d(x, cy); x += 20;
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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', 'nums(排序後) target = 這一步 sum · 重複跳過 i j l r 右移左移收下回傳 兩數要湊 已收下 紅框在處理藍固定的、黃剛虛線還沒有值綠答案 ▲<>[],-0123456789').then(fit, fit);
})();
