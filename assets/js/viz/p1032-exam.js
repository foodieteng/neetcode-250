/* ============================================================
   p1032-exam.js — 1032 Stream of Characters · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),但白底。
   steps[] 由 JS 真的跑一次使用者的解法產生:
   反轉 word 插進 trie、deque push_back / pop_front、從 back 往 front 走。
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

  // ---- 模擬(與 code.html 的解法同一套邏輯) ----
  const WORDS = ['cd', 'f', 'kl'], STREAM = 'abcdefghijkl';
  const maxL = Math.max(...WORDS.map(w => w.length));
  const T = { '': { ch: {}, end: false } };          // key = 從 root 走過的字元(也就是反轉後 word 的前綴)
  WORDS.forEach(w => {
    let p = '';
    for (const c of [...w].reverse()) { const q = p + c; if (!T[q]) { T[q] = { ch: {}, end: false }; T[p].ch[c] = q; } p = q; }
    T[p].end = true;
  });
  const POS = { '': [370, 140], d: [296, 190], f: [370, 190], l: [444, 190], dc: [296, 240], lk: [444, 240] };

  const steps = [];
  let dq = [], res = [];
  steps.push({ t: -1, dq: [], res: [], path: [], act: -1, cue: '準備開始',
    txt: 'trie 裡存的是反轉後的 word：cd → dc、f → f、kl → lk。<span class="nw">maxL = 2</span>，deque 最多留 2 個字元。' });
  for (let t = 0; t < STREAM.length; t++) {
    const ch = STREAM[t], cue = 'query(\'' + ch + '\')';
    dq.push(ch);
    let pop = null;
    if (dq.length > maxL) pop = dq.shift();
    steps.push({ t, dq: dq.slice(), pop, res: res.slice(), path: [], act: -1, cue,
      txt: 'push_back(\'' + ch + '\')' + (pop ? '，長度超過 2，pop_front() 丟掉 \'' + pop + '\'' : '') + '。現在 deque 是 <span class="nw">[' + dq.join(', ') + ']</span>。' });
    let p = '', path = [''], ans = false, done = false;
    for (let i = dq.length - 1; i >= 0; i--) {
      const c = dq[i], q = T[p].ch[c];
      if (!q) {
        steps.push({ t, dq: dq.slice(), res: res.concat(false), path: path.slice(), act: i, miss: true, cue,
          txt: '從 back 讀到 \'' + c + '\'，這個節點沒有 \'' + c + '\' 的子節點 → <mark>回傳 false</mark>。' });
        done = true; break;
      }
      p = q; path.push(p);
      if (T[p].end) {
        ans = true;
        steps.push({ t, dq: dq.slice(), res: res.concat(true), path: path.slice(), act: i, hit: true, cue,
          txt: '讀到 \'' + c + '\'，走到的節點 isWord = true → <mark>回傳 true</mark>（word "' + [...p].reverse().join('') + '"）。' });
        done = true; break;
      }
      steps.push({ t, dq: dq.slice(), res: res.slice(), path: path.slice(), act: i, cue,
        txt: '讀到 \'' + c + '\'，有這條路但還不是結尾，繼續往 front 讀。' });
    }
    if (!done) steps.push({ t, dq: dq.slice(), res: res.concat(false), path: path.slice(), act: -1, miss: true, cue,
      txt: 'deque 讀完了，沒碰到 isWord → <mark>回傳 false</mark>。' });
    res.push(ans);
  }

  // ---- 版面:邏輯寬 500,依實際寬度等比縮放 ----
  const W = 500, H = 290;
  let s = 0, tm = null;
  function fit() {
    const r = cv.getBoundingClientRect(), k = r.width / W, d = window.devicePixelRatio || 1;
    cv.style.height = (H * k) + 'px'; cv.width = r.width * d; cv.height = H * k * d;
    ctx.setTransform(k * d, 0, 0, k * d, 0, 0); draw();
  }
  function draw() {
    const S = steps[s], x0 = 6, cw = 35, g = 5;
    ctx.clearRect(0, 0, W, H);

    // 帶 1:stream 與每次 query 的回傳值
    title(ctx, 'stream（下方是回傳值）', x0, 12);
    for (let k = 0; k < STREAM.length; k++) {
      const x = x0 + k * (cw + g), cur = k === S.t;
      rr(ctx, x, 32, cw, 32, 6, { fill: cur ? C.redBg : C.cell, stroke: cur ? C.red : C.line, lw: cur ? 2.4 : 1 });
      text(ctx, STREAM[k], x + cw / 2, 48, { size: 16, color: cur ? '#992424' : C.ink, align: 'center', weight: cur ? 700 : 400 });
      if (k < S.res.length) {
        const v = S.res[k], nw = k === S.t;
        text(ctx, v ? 'T' : 'F', x + cw / 2, 80, { size: 14, color: v ? C.ok : C.faint, align: 'center', weight: v || nw ? 700 : 400 });
      }
    }

    // 帶 2 左:deque
    title(ctx, 'deque（front → back）', x0, 112);
    const slot = i => x0 + 62 + i * 60;
    if (S.pop) {
      rr(ctx, x0, 134, 50, 44, 8, { fill: C.cell, stroke: C.line, dash: [4, 3] });
      text(ctx, S.pop, x0 + 25, 156, { size: 17, color: C.faint, align: 'center' });
      ctx.strokeStyle = C.red; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x0 + 10, 156); ctx.lineTo(x0 + 40, 156); ctx.stroke();
    }
    if (!S.dq.length) text(ctx, '（空的）', slot(0), 156, { size: 14, color: C.faint });
    S.dq.forEach((c, i) => {
      const x = slot(i), a = i === S.act, h = a && S.hit;
      rr(ctx, x, 134, 50, 44, 8, { fill: h ? C.okBg : a ? C.blueBg : C.cell, stroke: h ? C.ok : a ? C.blue : C.line, lw: a ? 2.4 : 1 });
      text(ctx, c, x + 25, 156, { size: 17, color: h ? C.okT : a ? C.blueT : C.ink, align: 'center', weight: a ? 700 : 400 });
    });
    if (S.dq.length === 1) text(ctx, 'front = back', slot(0) + 25, 194, { size: 12, color: C.dim, align: 'center' });
    else if (S.dq.length) {
      text(ctx, 'front', slot(0) + 25, 194, { size: 12, color: C.dim, align: 'center' });
      text(ctx, 'back', slot(S.dq.length - 1) + 25, 194, { size: 12, color: C.dim, align: 'center' });
    }
    if (S.act >= 0) text(ctx, '↑ 正在讀', slot(S.act) + 25, 220, { size: 13, color: S.hit ? C.ok : C.blue, align: 'center' });

    // 帶 2 右:反轉後的 trie
    title(ctx, '反轉 trie', 300, 112);
    const last = S.path[S.path.length - 1];
    Object.keys(POS).forEach(key => {
      if (key === '') return;
      const a = POS[key.slice(0, -1)], b = POS[key], on = S.path.includes(key);
      ctx.strokeStyle = on ? C.blue : C.line; ctx.lineWidth = on ? 2.4 : 1;
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    });
    Object.keys(POS).forEach(key => {
      const [x, y] = POS[key], on = S.path.includes(key), isLast = key === last && S.path.length > 0;
      let fill = C.cell, stroke = C.line, tc = C.ink;
      if (on) { fill = C.blueBg; stroke = C.blue; tc = C.blueT; }
      if (isLast && S.hit) { fill = C.okBg; stroke = C.ok; tc = C.okT; }
      if (isLast && S.miss) { fill = C.noBg; stroke = C.no; tc = C.noT; }
      if (key !== '' && T[key].end) {
        ctx.strokeStyle = on ? C.blue : C.line2; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(x, y, 19, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(x, y, 14, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill();
      ctx.strokeStyle = stroke; ctx.lineWidth = on ? 2 : 1; ctx.stroke();
      text(ctx, key === '' ? 'root' : key.slice(-1), x, y + 1, { size: key === '' ? 11 : 15, color: tc, align: 'center' });
    });
    text(ctx, '雙圈 = isWord', 300, 280, { size: 12, color: C.dim });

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
    tm = setInterval(() => { if (s >= steps.length - 1) { stop(); return; } go(s + 1); }, 1000);
  };
  new ResizeObserver(fit).observe(cv);
  GP.ready(fit);
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', 'stream（下方是回傳值）deque（front → back）反轉 trie 雙圈 = isWord root front back ↑ 正在讀（空的）abcdefghijklTF').then(fit, fit);
})();
