/* ============================================================
   _gridpaper.js — 方格筆記本主題的 canvas 繪圖工具(所有動畫共用)
   風格:淡藍細方格紙(由 CSS 畫在卡片上,canvas 透明疊在上面)、
         圓角格子、手寫字(霞鶩文楷 TC)、紅筆底線標題、黃色螢光重點。
   載入順序:先 <script src="_gridpaper.js">,再載入各題的 viz JS。
   提供 window.GP:
     GP.C                    調色盤(只用這幾色)
     GP.font(size)           手寫字型字串
     GP.clear(ctx,w,h)       清空(canvas 保持透明,讓 CSS 方格透出來)
     GP.rr(ctx,x,y,w,h,r,o)  圓角框 o={fill,stroke,lw,dash}
     GP.pill(ctx,x,cy,t,o)   膠囊標籤,回傳寬度
     GP.text(ctx,t,x,y,o)    手寫文字,回傳寬度
     GP.title(ctx,t,x,y)     帶紅筆底線的小標題
     GP.cross(ctx,cx,cy,r)   紅色 ✕
     GP.pillW(ctx,t,size)    量膠囊寬度(排版用)
     GP.lockLabel(el,htmls)  鎖定說明區高度 = 所有步驟中最高的
     GP.ready(cb)            手寫字型載入後再畫
   ============================================================ */
(function () {
  const C = {
    ink: '#2c2c2a', dim: '#6b6a64', faint: '#9a988f',
    line: '#b4b2a9', line2: '#5f5e5a', cell: 'rgba(255,255,255,0.75)',
    red: '#cf3535', redDark: '#a31d1d', redBg: '#fbe1e1',
    blue: '#185fa5', blueBg: '#b5d4f4', blueT: '#042c53',
    marker: '#fde68a', markerT: '#412402',
    okBg: '#c0dd97', okT: '#173404', ok: '#3b6d11',
    noBg: '#f7c1c1', noT: '#501313', no: '#a32d2d',
    amber: '#ba7517'
  };
  const FAM = '"LXGW WenKai TC", "Noto Sans TC", sans-serif';
  const font = (size, weight) => (weight || 400) + ' ' + size + 'px ' + FAM;

  function clear(ctx, w, h) { ctx.clearRect(0, 0, w, h); }

  function rr(ctx, x, y, w, h, r, o) {
    o = o || {};
    ctx.beginPath(); ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    if (o.fill) { ctx.fillStyle = o.fill; ctx.fill(); }
    if (o.stroke) { ctx.setLineDash(o.dash || []); ctx.lineWidth = o.lw || 1; ctx.strokeStyle = o.stroke; ctx.stroke(); ctx.setLineDash([]); }
  }

  function text(ctx, t, x, y, o) {
    o = o || {};
    ctx.font = font(o.size || 15, o.weight); ctx.fillStyle = o.color || C.ink;
    ctx.textAlign = o.align || 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(t, x, y);
    return ctx.measureText(t).width;
  }

  function title(ctx, t, x, y, o) {
    const w = text(ctx, t, x, y, Object.assign({ size: 15 }, o || {}));
    ctx.strokeStyle = C.red; ctx.lineWidth = 2; ctx.beginPath();
    ctx.moveTo(x, y + 12); ctx.lineTo(x + w, y + 12); ctx.stroke();
    return w;
  }

  function pillW(ctx, t, size) { ctx.font = font(size || 14); return ctx.measureText(t).width + (size && size < 14 ? 14 : 18); }
  function pill(ctx, x, cy, t, o) {
    o = o || {}; const size = o.size || 14, w = pillW(ctx, t, size), h = size < 14 ? 24 : 26;
    rr(ctx, x, cy - h / 2, w, h, h / 2, { fill: o.fill, stroke: o.stroke || C.line, lw: o.lw || 1, dash: o.dash });
    text(ctx, t, x + w / 2, cy + 1, { size, color: o.color || C.ink, align: 'center' });
    return w;
  }

  function cross(ctx, cx, cy, r, color) {
    ctx.strokeStyle = color || C.red; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - r, cy - r); ctx.lineTo(cx + r, cy + r);
    ctx.moveTo(cx + r, cy - r); ctx.lineTo(cx - r, cy + r); ctx.stroke();
  }

  function ready(cb) {
    if (!document.fonts || !document.fonts.load) { cb(); return; }
    document.fonts.load('400 15px "LXGW WenKai TC"', '網格列行簿名冊查詢關燈答案被照亮掃描範圍').then(cb, cb);
  }

  // 量出所有步驟說明在目前寬度下的最高高度,鎖成 min-height,換步時卡片不會跳動
  function lockLabel(el, htmls) {
    if (!el) return;
    const keep = el.innerHTML, cs = getComputedStyle(el);
    el.style.minHeight = '0px';
    let m = 0;
    htmls.forEach(h => { el.innerHTML = h; m = Math.max(m, el.getBoundingClientRect().height); });   // 取小數高度,避免 0.x px 的跳動
    el.innerHTML = keep;
    const pad = cs.boxSizing === 'border-box' ? 0 : parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
    el.style.minHeight = Math.ceil(m - pad) + 'px';
  }

  window.GP = { C, font, clear, rr, text, title, pill, cross, ready, lockLabel, pillW };
})();
