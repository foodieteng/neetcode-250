/* ============================================================
   p36-exam.js — 36 Valid Sudoku · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的寫法產生:
   由上到下、由左到右掃,遇到數字就依序查 row[r]、col[c]、box[boxId](短路),
   都沒有才放進三個集合;有就回傳 false。盤面是 LeetCode 範例 2。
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

  // ---- 模擬(與 code.html 第 1 節的寫法同一套邏輯) ----
  const BOARD = ['83..7....', '6..195...', '.98....6.', '8...6...3', '4..8.3..1',
    '7...2...6', '.6....28.', '...419..5', '....8..79'].map(s => s.split(''));
  const row = [], col = [], box = [];
  for (let k = 0; k < 9; k++) { row.push(new Set()); col.push(new Set()); box.push(new Set()); }
  const sorted = st => Array.from(st).sort();
  const steps = [];
  const done = new Set();                       // 已經放進集合的格子 "r,c"
  steps.push({ r: -1, c: -1, done: [], cue: '準備開始',
    txt: '27 個集合一開始都是空的。按「下一步」，每一步看一個有數字的格子。' });
  let k = 0, result = null;
  outer:
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (BOARD[r][c] === '.') continue;
      const b = Math.floor(r / 3) * 3 + Math.floor(c / 3), d = BOARD[r][c];
      k++;
      const sets = [['row[' + r + ']', sorted(row[r])], ['col[' + c + ']', sorted(col[c])], ['box[' + b + ']', sorted(box[b])]];
      const hit = [row[r], col[c], box[b]].map(st => st.has(d));
      const first = hit.indexOf(true);
      const res = hit.map((h, i) => (first === -1 || i <= first) ? (h ? 'yes' : 'no') : 'skip');
      const S = { r, c, b, d, sets, res, done: Array.from(done), cue: '第 ' + k + ' 個數字 · (' + r + ', ' + c + ') = ' + d + ' · 宮 ' + b };
      if (first === -1) {
        S.txt = '<span class="nw">row[' + r + ']</span>、<span class="nw">col[' + c + ']</span>、<span class="nw">box[' + b + ']</span> 都沒有 ' + d +
          ' → 三個集合都放入 <mark>' + d + '</mark>。';
        row[r].add(d); col[c].add(d); box[b].add(d); done.add(r + ',' + c);
        steps.push(S);
      } else {
        const names = sets.map(x => x[0]);
        S.txt = (first > 0 ? names.slice(0, first).join('、') + ' 都沒有 ' + d + '，' : '') +
          '<span class="nw">' + names[first] + '</span> 已經有 <mark>' + d + '</mark> → 回傳 <mark>false</mark>。';
        S.final = true; result = false;
        steps.push(S);
        break outer;
      }
    }
  }
  if (result === null) steps[steps.length - 1].txt += ' 全部掃完，回傳 <mark>true</mark>。';

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 350;
  const CS = 23, BX = 30, BY = 52;              // 盤面格子大小與左上角
  const PX = 262;                               // 右邊面板的 x
  let s = 0, tm = null;
  function fit() {
    const rc = cv.getBoundingClientRect(), kk = rc.width / W, dpr = window.devicePixelRatio || 1;
    cv.style.height = (H * kk) + 'px'; cv.width = rc.width * dpr; cv.height = H * kk * dpr;
    ctx.setTransform(kk * dpr, 0, 0, kk * dpr, 0, 0);
    if (GP.lockLabel) GP.lockLabel(lab, steps.map(S => '<span class="cue">' + S.cue + '</span><br>' + S.txt));
    draw();
  }
  function draw() {
    const S = steps[s];
    ctx.clearRect(0, 0, W, H);

    // 帶 1(左):盤面
    title(ctx, '盤面 board', 8, 12);
    for (let j = 0; j < 9; j++) text(ctx, String(j), BX + j * CS + CS / 2, BY - 14, { size: 11, align: 'center', color: C.dim });
    for (let i = 0; i < 9; i++) text(ctx, String(i), BX - 12, BY + i * CS + CS / 2, { size: 11, align: 'center', color: C.dim });
    const doneSet = new Set(S.done);
    for (let i = 0; i < 9; i++) {
      for (let j = 0; j < 9; j++) {
        const x = BX + j * CS, y = BY + i * CS;
        const inRegion = S.r >= 0 && (i === S.r || j === S.c || (Math.floor(i / 3) === Math.floor(S.r / 3) && Math.floor(j / 3) === Math.floor(S.c / 3)));
        rr(ctx, x + 1, y + 1, CS - 2, CS - 2, 4, { fill: inRegion ? C.marker : C.cell, stroke: C.line, lw: 1 });
        const v = BOARD[i][j];
        if (v === '.') continue;
        const isCur = i === S.r && j === S.c, isDone = doneSet.has(i + ',' + j);
        text(ctx, v, x + CS / 2, y + CS / 2 + 1, { size: 14, align: 'center', weight: (isCur || isDone) ? 700 : 400,
          color: isCur ? C.ink : (isDone ? C.blue : C.faint) });
      }
    }
    // 宮的粗線
    ctx.strokeStyle = C.line2; ctx.lineWidth = 1.6;
    for (let t = 0; t <= 3; t++) {
      ctx.beginPath(); ctx.moveTo(BX + t * 3 * CS, BY); ctx.lineTo(BX + t * 3 * CS, BY + 9 * CS); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(BX, BY + t * 3 * CS); ctx.lineTo(BX + 9 * CS, BY + t * 3 * CS); ctx.stroke();
    }
    if (S.r >= 0) rr(ctx, BX + S.c * CS, BY + S.r * CS, CS, CS, 5, { stroke: C.red, lw: 2.8 });

    // 帶 1(右):這一格要查的三個集合
    title(ctx, '這一格要查的三個集合', PX, 12);
    if (S.r < 0) {
      text(ctx, '還沒開始查', PX, 64, { size: 14, color: C.dim });
    } else {
      S.sets.forEach(([name, arr], i) => {
        const y = 52 + i * 56, st = S.res[i];
        text(ctx, name, PX, y + 8, { size: 15, weight: 700 });
        if (st !== 'skip') {
          const tag = st === 'yes' ? '已經有 ' + S.d : '沒有 ' + S.d;
          rr(ctx, PX + 70, y - 3, 76, 22, 11, { fill: st === 'yes' ? C.noBg : C.okBg, stroke: st === 'yes' ? C.no : C.ok, lw: 1.6 });
          text(ctx, tag, PX + 108, y + 8, { size: 13, align: 'center', color: st === 'yes' ? C.noT : C.okT });
        }
        if (!arr.length) text(ctx, '{ } 空的', PX + 4, y + 34, { size: 13, color: C.dim });
        arr.forEach((v, q) => {
          const x = PX + q * 30, hit = st === 'yes' && v === S.d;
          rr(ctx, x, y + 22, 24, 24, 6, { fill: hit ? C.noBg : C.cell, stroke: hit ? C.no : C.line, lw: hit ? 1.8 : 1 });
          text(ctx, v, x + 12, y + 35, { size: 14, align: 'center', color: hit ? C.noT : C.ink, weight: hit ? 700 : 400 });
        });
      });
    }
    // 回傳
    const fin = !!S.final;
    rr(ctx, PX, 222, 160, 32, 8, { fill: fin ? C.noBg : C.cell, stroke: fin ? C.no : C.line, lw: fin ? 2 : 1 });
    text(ctx, fin ? '回傳 false' : '回傳：還沒結束', PX + 80, 238, { size: 15, align: 'center', color: fin ? C.noT : C.dim, weight: fin ? 700 : 400 });

    // 帶 2:圖例(canvas 上每一種顏色都在這裡)
    ctx.strokeStyle = C.line; ctx.lineWidth = 1; ctx.setLineDash([4, 3]);
    ctx.beginPath(); ctx.moveTo(8, 272); ctx.lineTo(W - 8, 272); ctx.stroke(); ctx.setLineDash([]);
    const key = (x, y, o, t) => { rr(ctx, x, y - 8, 16, 16, 4, o); text(ctx, t, x + 22, y, { size: 13, color: C.dim }); };
    const keyT = (x, y, ch, color, t) => { text(ctx, ch, x + 8, y, { size: 14, align: 'center', weight: 700, color }); text(ctx, t, x + 22, y, { size: 13, color: C.dim }); };
    key(8, 290, { stroke: C.red, lw: 2.4 }, '紅框 = 目前這一格');
    key(250, 290, { fill: C.marker, stroke: C.line, lw: 1 }, '黃底 = 同一列、同一行、同一宮');
    keyT(8, 314, '5', C.blue, '藍字 = 已經放進集合');
    keyT(250, 314, '5', C.faint, '灰字 = 還沒掃到');
    key(8, 338, { fill: C.okBg, stroke: C.ok, lw: 1.6 }, '綠 = 集合裡沒有這個數字');
    key(250, 338, { fill: C.noBg, stroke: C.no, lw: 1.6 }, '紅底 = 集合裡已經有、回傳 false');

    lab.innerHTML = '<span class="cue">' + S.cue + '</span><br>' + S.txt;
    stp.textContent = String(s).padStart(2, '0') + ' / ' + String(steps.length - 1).padStart(2, '0');
    bPrev.style.opacity = s === 0 ? 0.45 : 1; bNext.style.opacity = s === steps.length - 1 ? 0.45 : 1;
  }
  const go = q => { s = Math.max(0, Math.min(steps.length - 1, q)); draw(); };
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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', '盤面 board 這一格要查的三個集合 還沒開始查 已經有沒有 空的 回傳 false 還沒結束 紅框目前黃底同一列行宮藍字放進灰字掃到綠數字 0123456789[]{}=·、：').then(fit, fit);
})();
