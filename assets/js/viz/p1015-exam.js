/* ============================================================
   p1015-exam.js — 1015 Smallest Integer Divisible by K · 複習考卷「動畫觀察題」
   方格筆記本動畫的畫法(GP 工具、手寫字、圓角格子),白底。
   觀察 k = 6:餘數只可能是 0..5,一旦重複就進入循環,永遠到不了 0。
   steps[] 由 JS 真的跑一次使用者的解法產生。需先載入 _gridpaper.js。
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
  const K = 6, steps = [];
  const seen = [];            // seen[len-1] = 這一輪檢查時的 r
  const firstLen = {};        // r → 第一次出現在第幾輪
  steps.push({ len: 0, seq: [], cue: '準備開始', txt: `k = ${K}，r 從 1 開始。按「下一步」，每一輪先檢查 <code>r % k == 0</code>，再算下一個 r。` });
  let r = 1, result = null;
  for (let len = 1; len <= K; len++) {
    const rep = firstLen[r % K] !== undefined;
    seen.push(r % K);
    if (!rep) firstLen[r % K] = len;
    if (r % K === 0) { result = len; steps.push({ len, seq: seen.slice(), cur: r % K, rep, cue: `len = ${len}：r = 0`, txt: `整除了，回傳 <mark>${len}</mark>。` }); break; }
    const nxt = (r * 10 + 1) % K;
    steps.push({ len, seq: seen.slice(), cur: r % K, rep,
      cue: `len = ${len}：r = ${r % K}` + (rep ? `（第 ${firstLen[r % K]} 輪出現過）` : ''),
      txt: rep ? `<mark>餘數 ${r % K} 重複了</mark>：下一個 r 只由這個 r 決定，所以後面會照抄第 ${firstLen[r % K]} 輪之後的序列。`
               : `不是 0，下一個 r = (${r % K}×10+1) % ${K} = ${nxt}。` });
    r = nxt;
  }
  if (result === null) steps.push({ len: K, seq: seen.slice(), cur: null, end: true, cue: `跑完 ${K} 輪`,
    txt: `0 號格從來沒被踩到，回傳 <mark>−1</mark>。` });

  // ---- 版面:邏輯寬 500,等比縮放 ----
  const W = 500, H = 232;
  let s = 0, tm = null;
  function fit() {
    const rect = cv.getBoundingClientRect(), k = rect.width / W, d = window.devicePixelRatio || 1;
    cv.style.height = (H * k) + 'px'; cv.width = rect.width * d; cv.height = H * k * d;
    ctx.setTransform(k * d, 0, 0, k * d, 0, 0); draw();
  }
  function draw() {
    const S = steps[s];
    ctx.clearRect(0, 0, W, H);
    // band 1:k 個餘數格
    title(ctx, `餘數只有 0 ~ ${K - 1} 這 ${K} 種`, 6, 12);
    const cw = 64, g = 14, x0 = (W - (K * cw + (K - 1) * g)) / 2;
    const cnt = Array(K).fill(0); S.seq.forEach(v => cnt[v]++);
    for (let v = 0; v < K; v++) {
      const x = x0 + v * (cw + g), cur = S.cur === v, hit = cnt[v] > 0;
      const tgt = v === 0;
      rr(ctx, x, 40, cw, 46, 8, {
        fill: cur ? (S.rep ? C.marker : C.redBg) : hit ? C.blueBg : C.cell,
        stroke: cur ? C.red : tgt ? C.red : hit ? C.blue : C.line,
        lw: cur ? 2.4 : 1, dash: tgt && !cur && !hit ? [4, 3] : null });
      text(ctx, String(v), x + cw / 2, 58, { size: 18, color: cur ? '#992424' : hit ? C.blueT : C.ink, align: 'center', weight: 700 });
      text(ctx, hit ? '踩過 ' + cnt[v] + ' 次' : tgt ? '目標' : '—', x + cw / 2, 76, { size: 11, color: tgt && !hit ? C.red : hit ? C.blue : C.faint, align: 'center' });
    }
    // band 2:每一輪的 r
    title(ctx, '每一輪檢查時的 r', 6, 116);
    const sw = 64, sg = 14, sx0 = (W - (K * sw + (K - 1) * sg)) / 2;
    for (let i = 0; i < K; i++) {
      const x = sx0 + i * (sw + sg), v = S.seq[i];
      text(ctx, 'len=' + (i + 1), x + sw / 2, 142, { size: 12, color: i === S.len - 1 && !S.end ? C.red : C.faint, align: 'center', weight: i === S.len - 1 && !S.end ? 700 : 400 });
      const has = v !== undefined;
      const firstTime = has && S.seq.indexOf(v) === i;
      rr(ctx, x, 154, sw, 38, 6, { fill: !has ? C.cell : firstTime ? C.cell : C.marker, stroke: has ? C.line : '#d3d1c7', dash: has ? null : [3, 3] });
      text(ctx, has ? String(v) : '·', x + sw / 2, 174, { size: 16, color: has ? (firstTime ? C.ink : C.markerT) : C.faint, align: 'center', weight: has && !firstTime ? 700 : 400 });
    }
    text(ctx, '黃色 = 這個餘數以前出現過(開始循環)', W / 2, 214, { size: 12, color: C.dim, align: 'center' });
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
    tm = setInterval(() => { if (s >= steps.length - 1) { stop(); return; } go(s + 1); }, 1100);
  };
  new ResizeObserver(fit).observe(cv);
  GP.ready(fit);
  if (document.fonts) document.fonts.load('400 16px "LXGW WenKai TC"', '餘數只有這種每一輪檢查時的踩過次目標黃色個以前出現過開始循環len=0123456789—').then(fit, fit);
})();
