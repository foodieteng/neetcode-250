# PHASE D prompt — grid-paper animation acceptance (send to a FRESH general-purpose agent)

Fill in the `<…>` parts. The agent must not be the one that built the animation.

**When to use:** only when the animation JS changed after B1's measured report (see SKILL.md → PHASE D scope). Otherwise reuse B1's table and spot-check one mid-step at 940 and 390. Fonts / screenshots: use `scripts/qa_viz.py` (serves the real page-1 fonts, JetBrains Mono + Noto Sans TC, from local `@fontsource` via request routing; `--shots <dir>`), don't rebuild the harness. `scripts/qa_measure.py` measures whole pages and only swaps in LXGW (other fonts are system fallbacks), so don't use its animation screenshots to judge the page-1 fonts.

---

You are a layout QA reviewer. You did NOT build this page; find problems, don't approve by default. Do NOT edit any file — only read and render.

## Target
- Page: `<path to problem index.html or a test page>`
- JS: `assets/js/viz/<pid>-<algo>.js` + `assets/js/viz/_gridpaper.js`; CSS: `assets/css/viz-gridpaper.css` over `assets/css/study-card.css`
- Problem: `<LeetCode number + title>`, input `<example>`, `<K>` steps (00–`<K-1>`), final answer `<answer>` (from the fact sheet).
- Design intent: the canvas is responsive and must NEVER need horizontal scrolling. Wide (canvas ≥ 580): structure left, state panel right, content block centered. Narrow (< 580): structure centered, state panel below (tag on its own line when content width < 300). Phase strip one row when content width ≥ 440, else 2×2 + full-width answer box. Legend wraps into centered rows. Canvas height constant across steps at a given width. On ≤480px viewports the card extends 14px into the section padding — check it causes no page-level overflow.

## Method
Python Playwright; if Google Fonts is unreachable, abort fonts.googleapis.com / fonts.gstatic.com and use the local `@fontsource` copies (JetBrains Mono + Noto Sans TC for page-1 animations). Wait 1.5 s after load, DPR 2, one page load per width. Widths 1280, 940, 720, 600, 390, 360, 320. Screenshot `.sc-viz` at every step. Hook CanvasRenderingContext2D `fillText`/`fill`/`stroke` via `add_init_script` to record bounding boxes in CSS px for the final draw of each step. Record per step: canvas W×H, cvwrap scrollWidth vs clientWidth, document scrollWidth vs viewport, top y of the 4 `.sc-btn`, `#viz-label` height.

## Pass criteria (measure, then LOOK at the screenshots)
1. No horizontal overflow (document scrollWidth ≤ viewport + 5; cvwrap no overflow); nothing drawn within 6px of the canvas left/right edge.
2. No text–text or text–foreign-shape gap < 8px; no overlaps.
3. Canvas height and `#viz-label` height constant per width.
4. All 4 buttons on one row at every width; step counter not colliding.
5. No tofu glyphs; every step visibly differs from the previous one.
6. Canvas numbers match `#viz-label` text at every step; final answer matches the fact sheet.
7. Learner clarity: active phase, current target and what changed are obvious at every width; every visual code is in the legend.

## Report (return ONLY this)
```
## Summary  PASS / FAIL (n issues)
## Per width  (canvas W×H · doc scrollWidth · label h · buttons one row?)
## Issues (most severe first)
- [high/med/low] width · step · problem · measured px · screenshot · suggested fix
## Clarity notes
## Screenshots taken
```
"Looks fine" without measurements is not acceptable.
