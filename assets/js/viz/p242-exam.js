/* ============================================================
   p242-exam.js — 242 Valid Anagram · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   steps[] 由 JS 真的跑一次 code.html 的寫法產生:
   先比長度 → 掃 s 建表 freq[c]++ → 掃 t,count(c) == 0 或 --freq[c] < 0 就回傳 false。
   需先載入 _gridpaper.js(window.GP)。
   ============================================================ */
(function () {
  const cv = document.getElementById('ep-viz-canvas');
  if (!cv || !window.GP) return;
  const { C, rr, text, title, pill, pillW } = GP;
  const ctx = cv.getContext('2d');
  const $ = id => document.getElementById(id);
  const lab = $('ep-viz-label'), stp = $('ep-viz-step');
  const bReset = $('ep-viz-reset'), bPrev = $('ep-viz-prev'), bPlay = $('ep-viz-play'), bNext = $('ep-viz-next');

  // ---- 模擬(與 code.html 第 1 節的寫法同一套邏輯) ----
  // unordered_map 沒有固定順序;畫面上依「第一次出現」的順序排表格。
  const S = 'anagram', T = 'nagaram';
  const keys = [], freq = {};
  const steps = [];
  const snap = () => keys.map(k => freq[k]);
  const q = c => "'" + c + "'";
  const nw = h => '<span class="nw">' + h + '</span>';
  let ans = null;
  // ① 比長度
  steps.push({ ph: 0, si: -1, ti: -1, hit: -1, f: snap(), ans,
    cue: '① 比長度', txt: 's 和 t 的長度都是 <mark>' + S.length + '</mark>，不會在第一行就回傳 false。' });
  // ② 建表
  for (let i = 0; i < S.length; i++) {
    const c = S[i], fresh = !(c in freq);
    if (fresh) { keys.push(c); freq[c] = 0; }
    const old = freq[c]; freq[c]++;
    steps.push({ ph: 1, si: i, ti: -1, hit: keys.indexOf(c), f: snap(), ans,
      cue: '② 建表 · s[' + i + '] = ' + q(c),
      txt: (fresh ? '表裡還沒有 ' + q(c) + '，先建一格 0，' : '') +
        nw('freq[' + q(c) + '] 從 ' + old + ' 加到 <mark>' + freq[c] + '</mark>') + '。' });
  }
  // ③ 消耗
  let fail = false;
  for (let i = 0; i < T.length && !fail; i++) {
    const c = T[i];
    if (!(c in freq)) {             // 這個範例不會走到;留著讓邏輯和程式一致
      fail = true; ans = false;
      steps.push({ ph: 2, si: S.length, ti: i, hit: -1, f: snap(), ans,
        cue: '③ 消耗 · t[' + i + '] = ' + q(c), txt: '表裡沒有 ' + q(c) + ' → 回傳 <mark>false</mark>。' });
      break;
    }
    freq[c]--;
    if (freq[c] < 0) { fail = true; ans = false; }
    steps.push({ ph: 2, si: S.length, ti: i, hit: keys.indexOf(c), f: snap(), ans,
      cue: '③ 消耗 · t[' + i + '] = ' + q(c),
      txt: '表裡有 ' + q(c) + '，' + nw('freq[' + q(c) + '] 減 1 後是 <mark>' + freq[c] + '</mark>') +
        (fail ? '，小於 0 → 回傳 <mark>false</mark>。' : '，沒有小於 0，繼續。') });
  }
  // ④ 回傳
  if (!fail) {
    ans = true;
    steps.push({ ph: 3, si: S.length, ti: T.length, hit: -1, f: snap(), ans,
      cue: '④ 回傳', txt: 't 的字元全部處理完，沒有次數變成負數 → 回傳 <mark>true</mark>。' });
  }

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 304;
  let s = 0, tm = null;
  const html = St => '<span class="cue">' + St.cue + '</span><br>' + St.txt;
  function fit() {
    const r = cv.getBoundingClientRect(), k = r.width / W, d = window.devicePixelRatio || 1;
    cv.style.height = (H * k) + 'px'; cv.width = r.width * d; cv.height = H * k * d;
    ctx.setTransform(k * d, 0, 0, k * d, 0, 0);
    if (GP.lockLabel) GP.lockLabel(lab, steps.map(html));
    draw();
  }
  // 一列字元:cur = 紅框(正在處理);i < cur 的字元已處理,淡色
  function chars(label, str, x0, y, cur) {
    title(ctx, label, x0, y);
    for (let k = 0; k < str.length; k++) {
      const x = x0 + k * 34, on = k === cur, done = k < cur;
      rr(ctx, x, y + 22, 30, 34, 6, { fill: on ? C.redBg : C.cell, stroke: on ? C.red : C.line, lw: on ? 2.4 : 1 });
      text(ctx, str[k], x + 15, y + 39, { size: 17, align: 'center', weight: on ? 700 : 400,
        color: on ? C.redDark : (done ? C.faint : C.ink) });
    }
  }
  function draw() {
    const St = steps[s];
    ctx.clearRect(0, 0, W, H);

    // 帶 1:s 和 t
    chars('s = "' + S + '"', S, 8, 10, St.si);
    chars('t = "' + T + '"', T, 256, 10, St.ti);

    // 帶 2:freq 表(5 格,還沒建的格子畫虛線 + ·)
    title(ctx, 'freq(hash map)', 8, 94);
    const nSlots = new Set(S).size;
    for (let k = 0; k < nSlots; k++) {
      const x = 8 + k * 66, y = 116, has = k < St.f.length, on = k === St.hit;
      if (!has) {
        rr(ctx, x, y, 54, 40, 7, { stroke: C.line, lw: 1, dash: [4, 3] });
        text(ctx, '·', x + 27, y + 20, { size: 17, align: 'center', color: C.faint });
        continue;
      }
      rr(ctx, x, y, 54, 40, 7, { fill: on ? C.marker : C.cell, stroke: on ? C.red : C.line, lw: on ? 2.6 : 1 });
      text(ctx, String(St.f[k]).replace('-', '−'), x + 27, y + 20,
        { size: 17, align: 'center', weight: on ? 700 : 400, color: on ? C.markerT : C.ink });
      text(ctx, q(keys[k]), x + 27, y + 54, { size: 13, align: 'center', color: C.dim });
    }

    // 帶 2 右側:回傳值
    title(ctx, '回傳值', 392, 94);
    const done = St.ans !== null;
    rr(ctx, 392, 116, 100, 40, 8, done
      ? { fill: St.ans ? C.okBg : C.noBg, stroke: St.ans ? C.ok : C.no, lw: 2 }
      : { stroke: C.line, lw: 1, dash: [4, 3] });
    text(ctx, done ? String(St.ans) : '·', 442, 136, { size: 17, align: 'center',
      color: done ? (St.ans ? C.okT : C.noT) : C.faint, weight: done ? 700 : 400 });

    // 帶 3:現在在哪一步
    title(ctx, '現在在哪一步', 8, 200);
    const names = ['① 比長度', '② 建表 ++', '③ 消耗 --', '④ 回傳'];
    const ws = names.map(t => pillW(ctx, t, 14));
    const gap = (484 - ws.reduce((a, b) => a + b, 0)) / (names.length - 1);
    let px = 8;
    names.forEach((t, k) => {
      const on = k === St.ph;
      pill(ctx, px, 236, t, { size: 14, fill: on ? C.redBg : C.cell, stroke: on ? C.red : C.line,
        lw: on ? 2 : 1, color: on ? C.redDark : C.dim });
      px += ws[k] + gap;
    });

    // 圖例
    text(ctx, '紅框 = 正在處理　黃 = 這一步改到的次數　淡字 = 已處理', 250, 274,
      { size: 12, align: 'center', color: C.dim });
    text(ctx, '虛線 = 還沒有　綠 = 回傳 true', 250, 294, { size: 12, align: 'center', color: C.dim });

    lab.innerHTML = html(St);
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
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', 's t = "anagram" "nagaram" freq(hash map) 回傳值 現在在哪一步 ① 比長度 ② 建表 ++ ③ 消耗 -- ④ 回傳 紅框正在處理黃這一步改到的次數淡字已處理虛線還沒有 true false 0123456789·').then(fit, fit);
})();
