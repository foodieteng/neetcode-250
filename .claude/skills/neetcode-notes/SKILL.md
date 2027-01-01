---
name: neetcode-notes
description: Use this skill when the user pastes a NeetCode/LeetCode problem into the NeetCode250 repo and wants it integrated into their personal study-notes site. Each problem becomes a 3-page "study card" set (Concept / Code / Review) in industrial-cream styling with manual-token-span C++ syntax highlighting and step-by-step canvas animations. Each problem also ships a two-voice spoken mock interview (mock.mp3 + click-to-seek mock.html). The skill handles file scaffolding, category placement, sidebar sync via scripts/generate_chapters.py, and git commits.
---

# neetcode-notes — NeetCode 250 study notes workflow

> 🎯 **目標樣態 = P1035**(`topics/14-2d-dp/problems/p1035/`)。每一頁、每一節長什麼樣子,看 **`references/style-guide.md`**(附截圖)。外觀以那份為準;這份檔案講流程和驗證。

## Site layout

Static HTML notebook at the NeetCode250 repo root, organized by the **18 NeetCode 250 categories** (`CHAPTERS` in the generator). **3-page study card per problem:**

```
topics/<NN>-<slug>/
├── index.html                  # category overview + outline (generated)
└── problems/<pXXX>/
    ├── index.html              # PAGE 1 · Concept (題意 + algo + viz)
    ├── code.html               # PAGE 2 · Code + Complexity
    └── review.html             # PAGE 3 · Review 段考卷(自動批改)
```

`<pXXX>` is `p<leetcode-number>` — e.g. Two Sum (LeetCode #1) → `p1`, Longest Consecutive Sequence (#128) → `p128`.

**Once the first problem is built it becomes the canonical template — read its three files to mirror structure.** The study-card design system (`assets/css/study-card.css`) and the animation reference library (`assets/js/viz/*.js`, carried over from ALGO_NOTES — e.g. `p114-lboard.js`, `p157-incexc.js`, `p507-closest.js`) are already in place; use those JS files as animation *patterns*, not as this repo's content. **Every problem gets 3 pages**, with or without animation. Problems without a canvas just skip the `.sc-viz` block and put the algorithm walkthrough straight into a `.sc-dark-box` proof or `.sc-trace` example.

## Single source of truth

`scripts/generate_chapters.py` holds:
- `CHAPTERS` — the 18 NeetCode 250 categories (id `01`–`18`, slug, English title, Chinese subtitle, problem count).
- `PROBLEMS` — dict of `category-id → list of (pid, title-en, url_slug, difficulty, status)`
  - `pid`        : folder slug `p<leetcode-number>` (e.g. `p1`)
  - `title-en`   : official LeetCode title
  - `url_slug`   : the kebab string in `leetcode.com/problems/<url_slug>/` (e.g. `two-sum`) — powers the "原題 ↗" link
  - `difficulty` : `easy` | `med` | `hard`
  - `status`     : `todo` | `done` | `demo`
- `RATING_NOTES` — same format as `PROBLEMS`, for **Rating 1800–2100 problems that are not in NeetCode 250**. Their pages live in `topics/<NN>-<slug>/problems/<pXXX>/` like any other problem, but they are **not** listed on category pages, in the sidebar or in the problem counts; only `rating.html`'s 筆記 column links to them (`build_rating_page.py` reads both dicts).
- `DIFF_NAMES` / `DIFF_COLOR` — difficulty chip labels + colors.

Run after editing:

```
python3 scripts/generate_chapters.py
```

It rewrites every `topics/<NN>-<slug>/index.html` category page and refreshes the `// NEETCODE 250` sidebar on `index.html` and every problem subpage. **Never hand-edit category index pages** — they get clobbered on next run. Problems render in NeetCode's curated within-category order (the order they appear in `PROBLEMS[cat]`), each with a difficulty chip and an "原題 ↗" LeetCode link.

## Parallelize with subagents — what to fan out, what to keep

The serial version of this workflow spends most of its wall-clock on two things: **compile-verify loops** and **render-and-look loops**. Both are mechanical and independent, so fan them out. **Content stays on the main thread** — see the "never parallelize" list below for why.

### PHASE A · 驗證(fan out 3 agents, all `general-purpose`)

Runs first and blocks everything else, because every page quotes its numbers. The three questions are genuinely independent, so send all three in **one message**:

| Agent | Question it answers |
| --- | --- |
| **A1 · 主解** | Compile the user's exact C++. Run every official example. Then exhaustive/randomized cross-check against an independent reference implementation. Report pass counts. |
| **A2 · 反例獵捕** | For each plausible way to get the code subtly wrong (flip a `<` to `<=`, drop a `+1`, move a line into the `else`, wrong initial bound), build that variant and **brute-force the smallest failing input**. Report `失敗筆數 / 總組數` + minimal counterexample per variant. |
| **A3 · 極端與型別** | Max-size input, overflow reachability, floating-point exactness, degenerate shapes (n=1, single column, no rotation, h == n). Report actual observed values, not bounds you reasoned out. |

**A2 is the highest-value agent** — the pitfalls table and the answer blocks live or die on whether the counterexamples are real. It is also the most tedious to do serially, so it is exactly what a subagent should own.

**Contract — every agent returns a fact sheet, and only that:**

```
## 官方範例      <input> → <output>   (expect <output>)   ✓/✗
## 對拍          <N> 組,不一致 <M>   [reference used]
## 變體反例      <變體名>:失敗 <k>/<N>,最小反例 <input> → <got>(正解 <exp>)
## 極端          <case> → <observed value>
## Trace(一般)   <the exact step-by-step the general animation, mock and exam must all use>
## Trace(edge)   <edge-case input> → <output>;為什麼選它(一句);逐步過程
```

**Edge case 怎麼挑(A3 負責):** 從 A3 實際跑過的極端輸入裡,挑**一個**讓程式走出和一般情況不同路徑的輸入 —— 迴圈只跑 0 或 1 圈(`n = 1`、空結果)、指標撞到邊界、某個分支只在這裡才會走、全部相同、負數或 0、答案落在第一個或最後一個位置。優先選和 A2 某個變體反例同一個輸入的(錯誤寫法剛好在這裡出錯,動畫就能順便指出來)。只是「比較大」的輸入不算 edge case。

**Downstream pages may only quote this sheet. They may not derive a number themselves.** That single rule is what keeps the animation, the `陷阱圖解` cards, the mock's dry-run table, and the review exam from drifting apart. If a page wants a number that isn't on the sheet, go get it verified — don't reason it out.

### PHASE B · 產出(fan out 2 agents, after the sheet exists)

| Agent | Owns |
| --- | --- |
| **B1 · 動畫** | Write `assets/js/viz/<pid>-<algo>.js` (grid-paper theme, from `p1001-illumination.js`) with **two instances — 一般情況 from `Trace(一般)` and edge case from `Trace(edge)`** (step 5 · 🎬). Verify with **`python3 scripts/qa_viz.py <題目資料夾> [--page <測試頁>]`** — do not write a new measuring script. **調排版時每改一次只跑 `--mode quick --only <前綴>`**(940 / 390 / 320,一支約 10 秒);兩支都 quick PASS 後,**最後只跑一次完整的**(不加 `--mode`,兩支約 4 分鐘)並印出 `全部 PASS`;then look at 3–4 of its `--shots`. Hand it Integration steps 5–6 + the theme section + Animation rules. **預算 15 分鐘;量測範圍就是 `qa_viz.py` 的範圍,不要自己加寬度或步驟。** Return the JS path + the final full `qa_viz.py` table — PHASE D reuses it (see PHASE D scope). |
| **B2 · mock + 語音** | Write the transcript directly as `mock.html` (the `leetcode-mock-png` dialogue spec + dark template, no PNG render), write `mock.script.json`, run `python3 scripts/make_mock_audio.py <dir> --check` (offline prose-vs-script check), then the full build → `mock.mp3` (step 7 · Audio build — 雲端也做得出來); screenshot-check 880 + 390. Hand it the fact sheet + the exact C++ + Integration step 7 verbatim. |

These two touch disjoint files and neither reads the other's output, so they parallelize cleanly. The main thread writes the three pages (PHASE C) **while B1 and B2 run** — it does not wait for them.

### PHASE C · 三頁與收尾(main thread, never delegated)

Write `index.html` / `code.html` / `review.html` yourself, then flip status → `generate_chapters.py` → commit.

### PHASE D · 版面抽查(fresh agent — blocks the commit **and every push**)

> 🔒 **沒有 fresh subagent review PASS,就不准 push**(每一次 push 都算,包括小修;主線程自己截圖不算 review)。完整條件見 **🔒 Push 前檢查清單**。
> 實際教訓(P1015):只量了溢出,沒發現第 2 節用了 CSS 沒定義的 `sc-ko__card`,整節變成純文字就上線;之後的修正又沒經過 review 就 push。

**分兩段送審,不要等 B1(P1035:審查找到的 7 個問題都不在主動畫裡,卻等了 B1 才開始):**
- **D-1 · `code.html` + `review.html` + `mock.html`:** 這三頁和 B2 一完成就送審,B1 還在跑也照送。
- **D-2 · `index.html` + 動畫抽查:** B1 回報後送審。D-1 的修正輪可以併進這一輪。

**送審前先跑機械檢查(主線程,幾秒鐘;審查者也要附上這兩個輸出):**
```bash
python3 scripts/check_classes.py topics/<NN>-<slug>/problems/<pXXX>/*.html   # 必須 0
python3 scripts/qa_measure.py topics/<NN>-<slug>/problems/<pXXX>              # 必須全部 PASS
```
`qa_measure.py` 量的是過去審查最常抓到的問題(完整清單在腳本開頭):頁面寬度和 P1001 同名頁比、**容器溢出**(`.sc-question`、`.sc-dark-box`、`.sc-insight`、`.sc-formula`、`.sc-section`、考卷紙張 `.ep` 裡任何元素超出容器內容區 > 1px)、陷阱卡(diff 溢出、超出卡片、標籤和編號間距、分數列換行)、段考卷(**先全部故意答錯再交卷**、展開解答後量寬度,答錯才出現的正解 `data-show` 也量得到;程式碼區橫向捲動和縮排、填空格寬度、4 欄選項折行、動畫觀察題高度)、方格動畫每步的 canvas／說明區高度,以及「(提醒)」行內 `<code>` 超過 24 字元。**沒有全部 PASS 不要開審查 agent**;「(提醒)」開頭的項目不算 FAIL,但新題要順手修掉。字型備援寫在腳本開頭:雲端連不到 Google Fonts 時先 `npm install --prefix /tmp/fs @fontsource/jetbrains-mono @fontsource/noto-sans-tc @fontsource/noto-serif-tc @fontsource/lxgw-wenkai-tc`(或設 `NC_FONT_DIR` 指向 `@fontsource` 資料夾)。

> 實際教訓(P1043):D-1 之後又跑了三輪審查,找到的問題大多是 360 / 320 寬時行內 `<code>` 太長、或半形標點緊貼 `<code>` 不能換行,造成文字超出框。當時 `qa_measure.py` 只量整頁寬度,所以送審前沒抓到。現在容器溢出算 FAIL:**主線程寫完三頁就先跑 `qa_measure.py`,修到全部 PASS 再開 D-1**,不要把這類問題留給審查者。
> **舊頁面(包括範本 P1035、P1001、P739)在 390 以下也會被容器溢出抓到 FAIL** —— 範本是看「長什麼樣子」,行內長算式不要照抄;重做舊題時照 Push 前檢查清單第 4 點一起修。

**審查範圍(避免重做):**
- **第一輪 = 全面審查**,但動畫只在「B1 之後 JS 有改過」時才重跑完整的方格筆記本 QA;沒改過就引用 B1 的 `qa_viz.py` 量測表,只在 940 和 390 各抽一個中間步驟看圖(一般和 edge 兩支都要抽)。考卷的 `<pid>-exam.js` 沒有人量過,審查者要在 940 和 390 逐步走一遍,確認每一步的標示和說明一致。
- **修正輪 = 只驗「上一輪的問題清單 + 這次改到的檔案」**,再對改到的頁面跑一次 `qa_measure.py`。不要整套重做。
- 審查者用 `qa_measure.py --shots <dir>` 產生截圖,不要每個 agent 重寫 Playwright 腳本和字型處理。

Everything rendered gets eyeballed by a **fresh `general-purpose` agent that did not build it** — the builder grading its own layout misses the same bugs twice. Hand the agent only the problem dir + this spec:

- **逐節和範本頁對照(要開兩張截圖並排看):** 每個 section 的元件都要長得和範本一樣 —— `.sc-ko` 對照 `topics/04-stack/problems/p155/index.html`(A/B/C 徽章、灰色刪除線淘汰卡、紅框採用卡)、段考卷對照 `p739/review.html`。任何一節看起來像「沒排版的純文字」就是 FAIL,即使沒有溢出。
- **Render every page it finds** (`index.html` / `code.html` / `review.html` / `mock.html`) full-page (`qa_measure.py --shots`): study-card pages at **940 and 390**, mock at **880 and 390**. Before shooting: review → shoot once as-is, then answer a few questions wrong and click 交卷 and shoot again; animation pages → click Next 2–3 times (mid-step is where overlaps hide); mock → confirm the sticky audio bar, then scroll mid-page and shoot again.
- **LOOK at every screenshot** and flag: clipped or overlapping text, elements touching (<12px), horizontal page overflow beyond the P1001 page at the same width (`qa_measure.py` prints both), canvas cut off, sticky bar covering content, table columns crushed into vertical letter-stacks, code escaping its box, beige chip backgrounds that should not exist (printed-ink rule).
- **Report per page × width: `PASS` or the exact issue + a cropped screenshot path.** No "looks fine" without listing what it rendered. 報告要附 `check_classes.py` 的輸出,以及每一節「和範本對照:一致 / 不一致」。

Main thread fixes every flagged issue and re-runs PHASE D (scoped, see above) until all PASS — only then step 8 (flip status) and the commit.

### Wall-clock discipline(跑快一點)

- **雲端 session 一開始就把 repo 加進 session(push 權限)**,不要等第一次 push 被 403 擋下才加。
- **A 跑的同時,主線程先搭骨架。** 加 `PROBLEMS` 條目、鋪好三頁的 chrome(nav / mast / pageind / pager / summary-bar + 空 section) — sheet 一到只剩填內容。
- **每個 A agent 給預算:單項檢查 ≤ ~90 秒。** 空間大就用編譯過的 C++ 窮舉,不用 Python;尺寸取預算內跑得完的,回報實際測的組數。五個驗完的變體勝過十一個驗一半的。
- **Sheet 一到,B1 + B2 在同一則訊息發出**,主線程同時寫三頁。
- **截圖同一個 session 抓完**:一個寬度開一次頁面,mid-step 和 final 在同一次裡抓,不要每張圖重啟瀏覽器。
- **mp3 一定要做,雲端也一樣**(step 7 · Audio build):8 分鐘的 mp3 約 1 分鐘。
- **動畫調排版用 `qa_viz.py --mode quick --only <前綴>`**,不要每改一次就跑完整量測(P1043 實測:完整一次約 4 分鐘,quick 量一支約 10 秒;那次 B1 一共用了 28 分鐘)。
- **三頁寫完先自己跑 `qa_measure.py`**(含容器溢出),全部 PASS 才送 D-1。
- **程式碼上色用腳本:** `python3 scripts/cpp_spans.py <file.cpp>` 輸出帶 `k/t/f/s/n/c/p` spans 的 HTML,貼進 `<pre class="sc-code">`(mock 的 code box 也用同一份)。貼完看一眼顏色。

### 🚫 Never parallelize these

- **The three study-card pages.** They cross-reference each other (`概念頁 → 程式碼頁 → 複習頁`), reuse one running explanation, and must not repeat or contradict each other. Three agents produce three voices and three slightly different versions of the same lemma.
- **Cross-problem links** (e.g. "和 875 唯一的差別是左界"). Only the main thread knows what the neighbouring problems' pages actually say.
- **The commit.** One commit message has to describe everything that happened, including corrections.

### 一個實測過的教訓

A subagent that is asked to "verify X" will happily report "X 安全" from a plausible argument. **Make the prompt demand an observed value**: not "does int overflow here?" but "print the largest value this accumulator actually reaches on the worst legal input". The 875 `int` analysis and the 875 `+1` correction both came from forcing that distinction — a reasoned answer would have been wrong in one of the two cases.

## Integration steps when the user pastes a problem

1. **Identify the category.** Match the problem to one of the 18 categories in `CHAPTERS`. Most map naturally (e.g. sliding-window problem → `03`); ask the user only if ambiguous.

   > 🔴 **分類頁只放 NeetCode 250 本身的題目**(使用者 2026-12-06 規則)。題目如果來自 Rating 題單、但不是 NeetCode 250 的題目,條目放進 `RATING_NOTES[cat]`,**不要**放進 `PROBLEMS`;`cat` 仍然選這題用到的演算法分類(決定資料夾位置和 rating 頁的分類標籤)。剛好也是 NeetCode 250 的題目才放 `PROBLEMS`。

2. **Add / flip the entry in `PROBLEMS[cat]`(rating-only 題目改成 `RATING_NOTES[cat]`):**
   ```python
   ('p<num>', '<LeetCode Title>', '<url-slug>', '<difficulty>', 'todo'),  # before content exists
   ('p<num>', '<LeetCode Title>', '<url-slug>', '<difficulty>', 'done'),  # once detail pages exist
   ```
   - Keep NeetCode's ordering within the category if known (easy warm-ups first).
   - `difficulty` one of `easy` / `med` / `hard`.

3. **Scaffold the 3-page set** at `topics/<NN>-<slug>/problems/<pXXX>/`. Mirror the canonical pages (**P1035 for all three pages + mock + two-instance animation + exam**; P155 for the knockout cards; P739 / P1049 as older references) and replace per-problem content. Required path adjustments:
   - CSS link uses `../../../../assets/css/study-card.css`
   - Crumb / nav back to category index uses `../../index.html`
   - Sibling subpage links use bare `index.html` / `code.html` / `review.html`
   - The "原題 ↗" link is the LeetCode URL `https://leetcode.com/problems/<url-slug>/`

4. **🔴 MANDATORY: the C++ on the page is the exact code PHASE A1 compiled and ran** (scratch dir `/tmp/nc-check/<pid>/`, never committed): every official example + an edge case (empty, single element, all-equal, max constraint), via a tiny `main()` around the LeetCode signature. Two implementations on the page → both compiled, both agree. Can't reproduce an expected output → fix the code before writing the page. No dead placeholder lines (`if (!(cond && 1)) {}`, `// 見下方`). Any `// OUTPUT` / hand-trace must match what the binary prints.

5. **If the algorithm benefits from animation**, write `assets/js/viz/<pid>-<algo>.js`. (Delegate to PHASE B1 — hand the agent this section verbatim plus step 6.)
   - **Theme: 方格筆記本 (grid-paper) · 工業風字體 — default for every new animation.** Files, markup, palette, responsive layout and clarity rules are in the **🟦 方格筆記本動畫主題** section below; start from `assets/js/viz/p1001-illumination.js`.
   - Step-by-step state machine driven by Reset / Prev / Play / Next
   - **🎬 每個寫法兩支動畫:一般情況 + edge case(required).** 概念頁「動畫演示」每個寫法都放兩支,順序固定:
     | 順序 | 動畫 | 輸入 | 要讓人看懂什麼 |
     | --- | --- | --- | --- |
     | A | **一般情況** | fact sheet 的 `Trace(一般)`(通常是官方範例) | 演算法平常怎麼一步步跑完 |
     | B | **Edge case** | fact sheet 的 `Trace(edge)`(挑法見 PHASE A) | 邊界上程式為什麼還是對的:迴圈在哪裡停、哪個條件剛好不成立、哪個分支只在這裡走 |
     - **同一支 JS、兩個實例。** 兩支演的是同一個機制,只換輸入和說明文字:JS 包成 `init(prefix, input)`,檔案最後呼叫 `init('vag', <一般輸入>); init('vae', <edge 輸入>);`。階段列、圖例、配色、`layout(w)` 都共用,兩支看起來是同一套。
     - **Edge case 的說明要點出「邊界在哪」:** 關鍵那一步的 cue 寫出邊界(例:`i = 1 · 1 < 1 不成立`),句子說明為什麼停/為什麼沒出錯;如果 A2 有變體在這個輸入出錯,那一步順便寫出錯誤寫法會得到什麼(數字來自 A2)。
     - **IDs:** 前綴 = `v` + 寫法字母 + `g`(一般)或 `e`(edge):`vag-canvas`、`vag-reset`、`vag-prev`、`vag-play`、`vag-next`、`vag-step`、`vag-label`;edge 是 `vae-*`。第二種寫法用 `vbg-*` / `vbe-*`,依此類推。每組前綴唯一,實例才不會互相干擾。
     - **多種寫法(DFS vs BFS、Union-Find vs Dijkstra…):** 每種寫法各自一組「一般 + edge」,各自一支 JS(演自己的機制,不共用動畫)。Edge case 可以共用同一個輸入,方便對照。
     - 只有很簡單的題目,edge case 也照做 —— 它通常正好是最容易寫錯的地方。舊題(單一 `viz-*` 動畫,例如 P1001)維持原樣,使用者要求時才補 edge case。
   - **📱 MOBILE (required)** — rules in the theme section (*Layout*) and Animation rules #7.

6. **🟠 MANDATORY: verify the animation layout before flipping to done** (B1 does it) — `python3 scripts/qa_viz.py <題目資料夾>` must print `全部 PASS` for **both instances**; pass criteria in theme section → *Verification*. Trust the measured boxes and the rendered PNG, never a `string.length`-based bbox stub (wrong for CJK). Anything clipped/overlapping/dead-zoned: fix the JS geometry per Animation rules #2–#3 and re-run.

7. **🎧 MANDATORY: 有聲 mock interview.** (Delegate to PHASE B2, in parallel with B1.) Every problem ships three mock files in `topics/<NN>-<slug>/problems/<pXXX>/` — no PNG; `mock.html` *is* the transcript:

   | file | what |
   | --- | --- |
   | `mock.html` | the full UMPIRE transcript as a live dark-theme page with click-to-seek audio |
   | `mock.script.json` | the spoken adaptation, one entry per dialogue turn |
   | `mock.mp3` | the two-voice audio built by `scripts/make_mock_audio.py` |

   Write the transcript straight into `mock.html`, following the `leetcode-mock-png` skill's dialogue spec (UMPIRE structure, signature phrases, simple-to-say English, Python-trace before any dry-run table) and its dark template — just skip the PNG render.

   **M — match 講演算法類型,絕不引另一題 LeetCode。**「This problem reminds me of」後面接的是 pattern 的名字和它的機制(a greedy exchange argument / a sliding-window count / a monotonic stack / binary search on the answer …),再用一句話說這題為什麼符合那個 pattern 的使用條件。不說 "this is like LeetCode 322" — 面試裡引題號不真實,聽的人也未必做過那題。此規則管 `mock.html` 全文和語音;三頁學習卡之間的互相連結(筆記站導航)不受限。 If the problem has **two implementations**, the mock covers **both**. The mock's code boxes use the **same LeetCode layout** as `code.html` (see *C++ code layout* below) — paste, never re-indent by hand. Problems built before this change still carry a `mock.png` + 🎤 link — when touching one, transcribe it into `mock.html` and delete the PNG.

   **`mock.script.json` — 廣播劇改編, not a transcript reading:**
   ```json
   [ {"v": "iv", "text": "You run a lemonade stand. Each lemonade costs five dollars. ..."},
     {"v": "cd", "text": "Before I dive in, I'd like to clarify a few things. ..."} ]
   ```
   - All English. One entry per dialogue turn, **same order as the `.turn` blocks in `mock.html`** — the audio cues bind by index.
   - Never speak the INTERVIEWER / CANDIDATE labels or the UMPIRE phase chips; the voice change carries the roles.
   - **Code is never read verbatim.** Every code block and pseudocode plan becomes the candidate explaining it in spoken English ("I keep two counters, pay-five and pay-ten. A ten always costs me one five, and I fail the moment a counter would go negative."). Symbols become words: `10^5` → "ten to the fifth", `O(n)` → "linear time", `[5,5,10]` → "five, five, ten", `--pay5 < 0` → "if that takes pay-five below zero".
   - **精簡、講重點、不報流水帳。** Every turn says what it is for, the one point that matters, and the conclusion — never a step-by-step log. Banned shapes: "At i = 0 … at i = 1 … then …", "first … second … third …" over rows, reading a loop line by line.
     - **Code turn** ≤ ~120 words: the idea in 2–3 sentences + the one line that is easy to get wrong and why.
     - **Dry-run turn** ≤ ~100 words: input + expected → **the one row where the decision happens** and why → result. ("Example two: five, five, ten, ten, twenty — expected false. The moment that matters is the twenty: I hold two tens but no five, and fifteen always needs a five. So false, on the spot.")
     - **Plan** = 3 short spoken steps; **corner cases** = at most 4, one clause each.
   - Hard cap: no turn > 150 words; whole script ~900–1,300 words (≈ 6–8 min). Length follows content — never pad. The Concept page's 「面試這樣說」 is the register to match. `make_mock_audio.py` refuses a turn over 160 words.
   - Every number spoken comes from the PHASE A fact sheet, same as the pages.

   **頁面 = 語音(看到的就是聽到的)。** In every `.turn` of `mock.html`, the prose says exactly what that turn's script entry says — same sentences, same order, same corner cases — only in written form (`<code class="chip">[5,5,10]</code>` where the audio says "five, five, ten"). The `pre.code` block, `table.trace` and the plan `.insight-box` stay as visuals the audio talks *about*; they are not prose. Write the script first, then write each turn's prose from it — never keep a longer page version. `make_mock_audio.py` compares page prose vs script per turn and fails on a > 35% word-count gap.

   **`mock.html` — click-to-seek contract:** the kept transcript HTML plus: a sticky `<audio id="mock-audio" controls preload="metadata" src="mock.mp3">` at the top; every dialogue turn tagged `class="turn"`; before `</body>`: `<script>window.MOCK_CUES = []</script>` then `<script src="../../../../assets/js/mock-audio.js"></script>`. The shared player makes turns clickable (seek + play), highlights the playing turn, and keeps it scrolled into view. `make_mock_audio.py` fills `MOCK_CUES` — never hand-edit it.

   **Audio build:**
   ```bash
   python3 scripts/make_mock_audio.py topics/<NN>-<slug>/problems/<pXXX>
   ```
   edge-tts per turn → 0.45 s gaps → ffmpeg concat → `mock.mp3`, cue offsets written into `mock.html`. **雲端 sandbox 也做得出來**(2026-12-06 實測 P1035、P1032):之前失敗是因為 edge-tts 不信任 session proxy 的憑證(`CERTIFICATE_VERIFY_FAILED`),不是 WebSocket 被擋;腳本現在會自動改用 `~/.ccr/ca-bundle.crt`(或 `SSL_CERT_FILE`)。缺套件就 `pip install edge-tts`。**🔴 沒有 `mock.mp3` 就不准 push 這一題** —— 頁面上的播放器會顯示 0:00、點任何一句都沒有聲音。真的做不出來(語音服務連不上)時:停下來告訴使用者原因,頁面先不要 push。 Voices: **two different people drawn from the Plus-grade Microsoft multilingual pool** (Andrew / Ava / Brian / Emma — the natural ones; same family NaturalReaders sells as Plus Voices), seeded by the problem number: stable across re-runs, roles not gender-fixed, speakers always differ. Don't add the older single-language voices (Guy/Jenny/Aria/Christopher…) back — noticeably more robotic. **Never commit a silent or partial mp3.**

   **Spot-check (mandatory):** the script prints total duration (expect ~6–8 min) and `N cues written` (N = turn 數);`ffmpeg -i mock.mp3 -af volumedetect -f null -` 的 `mean_volume` 要高於 −40 dB(不是靜音);在 `mock.html` 點兩句,確認播放器跳到對應的時間。能聽的環境再聽開頭 20 秒。

   Link it from `code.html` right after the code window:
   ```html
   <p style="margin-top:14px;font-family:'JetBrains Mono',monospace;font-size:12px;letter-spacing:0.04em;">
     🎧 面試模擬 · <a href="mock.html" target="_blank" rel="noopener">UMPIRE mock · 逐句點播有聲版 ↗</a>
   </p>
   <audio controls preload="metadata" src="mock.mp3" style="width:100%;margin-top:6px;"></audio>
   ```

8. **🧹 MANDATORY: PHASE D PASS → auto-fix code layout, then flip status.**
   ```bash
   python3 scripts/format_code.py            # fixes indentation of every <pre class="sc-code"> / <pre class="tcode">
   python3 scripts/format_code.py --check    # must end with "0 block(s) need fixing, 0 skipped"
   ```
   Then flip status to `'done'` in `PROBLEMS` and run `python3 scripts/generate_chapters.py` **and `python3 scripts/build_rating_page.py`** (rating.html links a problem's notes only after it is rebuilt — skipping it leaves the 筆記 column at —). If it reports `SKIPPED`, fix that block by hand (usually a stray tag inside `<pre>`), don't ignore it.

9. **Commit:**
   ```
   feat(<NN>/P<num>): <Title> — <one-line algorithm summary>
   ```
   (e.g. `feat(01/P1): Two Sum — one-pass hash map`)

10. **🚀 Push right away — no need to ask**, once every item of the **🔒 Push 前檢查清單** below is done. `git push origin HEAD` (`git -c push.negotiate=true push` from a shallow clone). One problem = one commit = one push. If the push is refused (403 / repo not attached to the session), attach the repo to the session first if a tool for that exists; otherwise send the changed files with their repo paths (or a `git format-patch -1`), never ask for tokens.

### 🔒 Push 前檢查清單(每一次 push 都要全部打勾,使用者要求「push 前要確認清楚」)

逐項做完,在回報裡寫出每一項的結果;任何一項沒過就不准 push。

1. **審查的是最後一版。** 最近一次 fresh subagent PHASE D 的 PASS,必須是在**最後一次修改之後**跑的。PASS 之後又改了任何字、任何 CSS,就要再開一個新的 subagent 審查改到的頁面(以及共用 CSS 會影響到的其他頁面,例如改 `pitfall-card.css` 要連 p1049 一起看)。
2. **機械檢查全過:**
   - `python3 scripts/check_classes.py <這次改到的每一頁>` → `0 page(s) with undefined classes`
   - 改到共用 CSS(`study-card.css`、`components.css` …)或產生的頁面時,再跑 `python3 scripts/check_classes.py --site`(全站,含首頁、分類頁、rating、cheatsheet)→ 也要是 0
   - `python3 scripts/qa_measure.py <題目資料夾>` → `全部 PASS`
   - `python3 scripts/format_code.py --check` → `0 block(s) need fixing, 0 skipped`
   - 頁面上所有數字都能在 PHASE A 事實清單裡找到;找不到的數字要嘛刪掉,要嘛先回去驗證。
3. **看 diff:** `git status --short` 和 `git diff --stat` 只能有這次要改的檔案(不能夾帶暫存檔、截圖、/tmp 腳本);`git diff` 快速掃過一遍,確認沒有誤刪段落。
4. **重做舊題時,整頁都要過一遍,不只改到的那節。** 舊頁面常有早期的壞元件(例如 P1001 第 2 節用了沒定義的 `sc-ko__card`,在網站上一直顯示成純文字)。`check_classes.py` 掃整個題目資料夾,把舊問題一起修掉再 push。
5. **語音檔在:** 這次 push 的每一題,`mock.html` 旁邊都有 `mock.mp3`,而且 `mock.html` 裡的 `window.MOCK_CUES` 不是空的(`qa_measure.py` 會檢查)。
6. **產生的頁面要更新:** 狀態改成 `done`、`generate_chapters.py`、`build_rating_page.py` 都跑過。
7. **Push 之後確認網站:** 等 GitHub Pages 更新(通常 1–2 分鐘),用 WebFetch 或瀏覽器開線上網址,確認看到的是新版(例如新的章節標題、PITFALL 卡、段考卷),再把網址給使用者。還沒更新完就說明「網站還在更新」,不要說已上線。

## 🟦 方格筆記本動畫主題(Grid-paper theme — default for every animation)

The user picked this look after comparing 14 note styles: red-underlined headings, yellow highlighter, clear phase strip. **白底、不畫方格**(使用者 2026-12-06 決定:動畫卡片改成純白紙,和段考卷、陷阱卡同一種白;名稱「方格筆記本」沿用,但卡片上沒有方格)。**Every new animation uses it.** Older animations stay as they are unless the user asks to convert them.

**第一頁動畫 = 工業風字體(使用者 2026-12-12 決定,和頁面其他區塊一致):** 第一頁的動畫卡不再用手寫字和圓角。
- **字型:** canvas 裡英數用 JetBrains Mono、中文落到 Noto Sans TC(`GP.font` 自動給);說明區內文 Noto Sans TC;按鈕、步數、卡片標題、說明開頭的 `.gp-cue` 用 JetBrains Mono。**不要載入 LXGW WenKai TC**。
- **形狀:** 卡片、格子、膠囊標籤、按鈕一律 2px 直角(`GP.rr` 在工業風下自動把圓角壓到 2px,各題 JS 照常傳半徑即可)。圓形節點(`ctx.arc`)維持圓形。
- **卡片外觀:** 外框 1px `var(--sc-line)`;卡片標題 = 等寬粗體 + 紅色 3px 左邊線;按鈕 = 頁面的 `.sc-btn`(等寬大寫 RESET / PREV / PLAY / NEXT,PLAY 紅底白字);`.gp-cue` = 紅色等寬粗體(沒有底線)。canvas 內的小標題(`GP.title`)保留紅色底線。
- **誰決定用哪一種:** `_gridpaper.js` 載入時看頁面上有沒有 `.sc-viz--grid`:有 → 工業風(第一頁);沒有 → 原本的手寫風(第三頁考卷 `.ep-viz` 動畫,維持霞鶩文楷 + 圓角)。各題 JS 不用判斷。
- **等寬字比較寬,排版要量:** 窄版放不下的膠囊列要縮字級(最小 11px,範例:P1035 / P1043 / P1073 的 `layout()`:`while (L.narrow && maxRow > avail && L.pSize > 11) …`),長句用 `GP.fitSize(ctx, texts, maxW, size, min)` 找放得下的字級(範例:P1043 的查詢列、P1015 的算式),也可以在精簡版拿掉 `=`、`→` 兩邊的空格(P1073)。`GP.title` 超出畫布右邊時會自己縮字。兩個不同顏色的字要緊貼時(例:「1,4」),逗號用圖形畫,不要用 `fillText`(P1015 的 `comma()`),不然量測會判成文字太近。

### Files (already in the repo)

| Repo path | Role |
| --- | --- |
| `assets/css/viz-gridpaper.css` | Theme for the `.sc-viz` card only (plain white paper `#ffffff`, no grid; industrial title/buttons/label: JetBrains Mono + Noto Sans TC, 2px corners; mobile rules). Page chrome stays study-card. |
| `assets/js/viz/_gridpaper.js` | Shared canvas helper `window.GP`: palette `GP.C`, `GP.font`, `GP.clear`, `GP.rr` (box; 2px corners on page 1), `GP.pill`, `GP.text`, `GP.title` (red underline, auto-shrinks to fit), `GP.cross`, `GP.fitSize` (largest size that fits), `GP.ready` (wait for the fonts), `GP.industrial`. |
| `assets/js/viz/<pid>-<algo>.js` | The problem's animation. **Start from `assets/js/viz/p1001-illumination.js`** — the canonical example (simulated `steps[]` that follow the user's exact code, short-circuit reads included → `pillsFor()` → measured `layout(w)` → `draw()`). P1001 是單一實例(`viz-*`);新題把整段包成 `function init(prefix, input) { … }`,所有 `getElementById('viz-…')` 改成 `getElementById(prefix + '-…')`,檔案最後呼叫兩次(一般 + edge,見 step 5 · 🎬)。 |

Markup(一般 + edge 兩個區塊,前綴見 step 5):

```html
<!-- <head>: the normal study-card fonts (no LXGW), then the theme css after study-card.css -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;600;700&family=Noto+Serif+TC:wght@400;500;700&family=JetBrains+Mono:wght@400;500;700&display=swap" />
<link rel="stylesheet" href="../../../../assets/css/study-card.css" />
<link rel="stylesheet" href="../../../../assets/css/viz-gridpaper.css" />

<!-- section 標題:動畫演示 // GENERAL · EDGE CASE;上方一段 <p> 各用一句話說 A、B 在演什麼 -->
<div class="sc-viz sc-viz--grid">
  <div class="sc-viz__title">▶ A · 一般情況 · <input></div>
  <div class="sc-viz__cvwrap"><canvas id="vag-canvas" class="sc-viz__canvas"></canvas></div>
  <div class="sc-viz__controls">
    <button class="sc-btn" id="vag-reset">Reset</button><button class="sc-btn" id="vag-prev">Prev</button>
    <button class="sc-btn sc-btn--primary" id="vag-play">Play</button><button class="sc-btn" id="vag-next">Next</button>
    <span class="sc-viz__step" id="vag-step">00 / 00</span>
  </div>
  <div class="sc-viz__label" id="vag-label">載入中…</div>
</div>

<div class="sc-viz sc-viz--grid" style="margin-top:18px;">
  <div class="sc-viz__title">▶ B · Edge case · <邊界是什麼,例:n = 1></div>
  <!-- 同上,前綴換成 vae- -->
</div>

<!-- end of <body> -->
<script src="../../../../assets/js/viz/_gridpaper.js"></script>
<script src="../../../../assets/js/viz/<pid>-<algo>.js"></script>
```

No inline `height` on the canvas — the JS sets it.

### Palette (only these; all live in `GP.C`)

| Meaning | Fill / stroke / text |
| --- | --- |
| Paper (CSS, canvas stays transparent) | white `#ffffff`, **no grid lines** — never add a grid back or tint the card |
| Ink / dim / faint | `#2c2c2a` / `#6b6a64` / `#9a988f`; cell border `#b4b2a9` |
| Heading underline, active phase | red `#cf3535` (bg `#fbe1e1`, text `#a31d1d`) |
| "Affected / lit / in range" highlighter | yellow `#fde68a` (text `#412402`) |
| Current target (queried cell, pointer) | blue `#185fa5` 3px frame |
| Changed / found this step | blue pill `#b5d4f4` + `#185fa5` border, text `#042c53` |
| Check passed / failed | green `#c0dd97`/`#3b6d11`/`#173404` · red `#f7c1c1`/`#a32d2d`/`#501313` |
| Zero count / empty book | dashed `#b4b2a9` outline, faint text |
| Inactive phase pill | solid faint `#b4b2a9` outline (never dashed — dashed means "count 0") |
| Objects (lamp, item) | amber `#ba7517` dot; removed = red ✕ |

Red stays the single "current/active" accent (labelled 紅), same as the base rule. Use U+2212 `−` for negative numbers everywhere (pills and label).

### Layout: responsive, never sideways scroll

This theme **replaces the 620px floor + horizontal scroll rule** for its canvases (`viz-gridpaper.css` sets `min-width:0`). Sideways scrolling hid the queried cell and the counters on phones — verified at 390px, only 35% of a 620px canvas was visible. Instead `layout(w)` re-flows:

- **Measure, don't guess:** `layout(w)` builds the pill rows for **every** step (`pillsFor(s)`, the same function `draw()` uses), measures the widest row and the widest tag, and derives everything from those numbers.
- **Wide** (try cell 42 → 40 → 38 → 36; use the first where grid + gap + tag + widest row fits; side PAD 24, or 12 below 760px): BAND 1 is centered on its real width, with the structure (grid/array) on the left and the state panel on the right, each panel row aligned to a structure row. Band 2 uses the same content width.
- **Narrow** (otherwise): order top→bottom is **phase strip + answer → structure → state panel → legend**, so on a phone the explanation, current phase, answer and structure share one screen. The phase strip is always compact in narrow mode: the answer box goes on the heading line when it fits (otherwise the heading is dropped and the answer box takes its own row), then 4 short-label pills in one row (登記 / ① 問 / ② 掃 / ③ 關), then the query text. In wide mode, the phase pills also switch to the short labels whenever the long ones don't fit with ≥ 8px padding. The structure is centered, with the state panel below it, also centered. Tags stay inline when tag + widest row fits; otherwise each tag sits on its own line above its pills (≥ 9px gap). Below 420px, pills drop to 13px.
- **Legend:** icon + `符號=意思` for **every** visual code. Each item has a long and a short label; use the short ones when the content width is < 380. Rows: first find the minimum row count, then use a small DP (contiguous partition minimising the widest row) so no row is a lone leftover item. Rows are centered, with a pitch of 26.
- **BAND 2 (phase strip, bottom in wide mode):** heading `現在在哪一步`, one pill per algorithm phase (the active one red), plus an answer box (green when done). The "查詢 k / K · (r,c)" text goes on the heading line if it fits, otherwise on its own line. When nothing is being queried it shows a faint placeholder (還沒開始查詢 / 全部查完), never a blank gap. One row when content width ≥ 440; narrow mode uses the compact form above.
- `layout()` depends only on the width, never on the step, so the canvas height is constant while stepping. `fit()` writes `canvas.style.height` from it.
- **Label never jumps:** `fit()` calls `GP.lockLabel(labelEl, steps.map(s => s.text))` whenever the label width changes. It measures with `getBoundingClientRect()` (fractional heights), not `offsetHeight`. This sets `min-height` to the tallest step text at that width. Call it again after `GP.ready` (the font changes line breaks).
- **Phones / small tablets (≤690px), already in the theme CSS:** the card becomes a flex column with the label moved **above** the canvas, and the controls bar is `position: sticky; bottom: 0` with an opaque background. This way the learner sees the explanation, the structure and Prev/Next on one screen. The card also extends 20px into the section padding, and the buttons plus the step counter stay on one non-wrapping row (tighter at ≤380px; 320px is the supported minimum), and the label uses `text-wrap: pretty` (no 1-character orphan lines). Keep step texts short: the longest one sets the locked label height.

### Clarity rules (what makes it 易懂)

1. **Label = cue + sentence.** `#viz-label` starts with `<span class="gp-cue">查詢 2 (0,1) · ① 先問</span><br>` (red mono bold), then 1–2 sentences. Key numbers are wrapped in `<mark>` (yellow). **Wrap every equation in `<span class="gp-nw">`** (`列0 = 1`, `答 <mark>1</mark>`, `行4 1→0`), so a phone never breaks it into "列 / 0 = 1". The same `gp-nw` span works in the card title (`<span class="gp-nw">nums1 = [1,4,2]</span>，<span class="gp-nw">nums2 = …</span>`, full-width ，between them).
2. **One phase strip per algorithm.** Name the 3–4 phases the code actually has (e.g. 登記 / ① 先問 / ② 掃 9 格 / ③ 關燈). Exactly one is active per step. When the user can't see which phase is running, the animation fails its job.
3. **Show what is being asked, not only the answer.** For example, draw the 4 lines through the queried cell when checking them, and colour the looked-up counters green or red.
4. **Blue = found or changed this step,** on both the structure (ring) and the state panel (pill), so the eye links them.
5. **Every visual code is in the legend,** including dashed zero pills and the helper lines drawn during a check. If something needs an explanation in the label, give it a legend item as well. Keep the codes distinct: a key that was only probed and doesn't exist is a red **dashed** pill, while a real key holding 0 is solid red. Draw a marker only in the phase its legend entry names (the blue "found" ring appears only during ② scan).
7. **Shapes don't touch either:** the ring for a found item has radius `min(lampR + 4, cell/2 − 6)`, so it never merges with the 3px frame around the cell at small cell sizes.
6. **Same numbers as the fact sheet.** The canvas and the label are generated from one simulated `steps[]` array, never typed twice.

### Verification (PHASE B1 + PHASE D, both mandatory for this theme)

B1 runs **`python3 scripts/qa_viz.py <題目資料夾>`** (`--page <html>` 可以量自己的測試頁;`--shots <dir>` 存截圖;`--mode main|phones|sweep` 單跑一段;**`--mode quick` 只量 940 / 390 / 320、`--only vag` 只量一支,調排版時用**,交件前再跑一次完整的)。它量頁面上每一支 `.sc-viz--grid` 動畫,**一般 + edge 兩支都量** — 兩支共用 `layout(w)` 但輸入不同,最寬的 pill 列和最高的說明不一樣:

- **main** — 1280, 940, 720, 690, 600, 481, 390, 360, 320,每一步。
- **phones** — 390×844, 360×800, 320×568,說明區捲到最上面,控制列要在畫面內。
- **sweep** — 320 → 1300 每 10px(加 481 / 520),只跑第 0 步和說明最長的一步(`layout(w)` 只跟寬度有關)。

腳本 hook `fillText`/`fill`/`stroke` 取得邊界框,用量的、不用看的。P1035 兩支動畫全部跑完約 2 分鐘。

Pass(腳本檢查)= 動畫卡片不超出畫面、no cvwrap overflow · nothing within 6px of the canvas side edges · no text gaps < 8px · constant canvas and label height per width · 4 buttons on one row · no tofu · every step differs。**B1 自己確認(每題不同,腳本不檢查):** pills match the label · final answer correct · 看 3–4 張截圖,加上腳本印出的「(提醒)」項目。整頁的 `scrollWidth` 由 `qa_measure.py` 和 P1001 比。

PHASE D: the full grid-paper QA (prompt in `.claude/skills/neetcode-notes/references/gridpaper-qa-prompt.md`) is re-run by a fresh agent **only when the JS changed after B1's report**; otherwise PHASE D reuses B1's `qa_viz.py` table and spot-checks one mid-step at 940 and 390 (see PHASE D scope). Loop fix → re-verify until it PASSes.

## Three sub-page contracts

All three pages use `assets/css/study-card.css` and `<body class="study-card">`. Inline `code` on all three pages is the flat printed-ink style — write plain `<code>…</code>`, then run `python3 scripts/code_tokens.py <the three pages>`: it wraps standalone numbers in `<span class="nm">` and keywords in `<span class="kw2">`, never splits a token (`2n`, `0x1F`, `1e9`, `dp2` stay plain), skips `<pre>`/`.sc-trace`, and is idempotent. Don't hand-wrap. 行內 `<code>` 不換行,所以**一個 `<code>` 最多約 24 個字元**:長算式從等號拆成兩個(`<code>dp[i][j]</code> = <code>max(…)</code>`),否則手機上整頁會被撐寬。**中文句子裡緊貼 `<code>` 的標點用全形**(「，」「：」「（）」):半形 `,` `(` 緊貼 `<code>` 時瀏覽器不能在那裡換行,320 寬會超出框。陷阱卡的 `.pk__case`、`.pk__note` 也一樣。陣列範例太長(例:`arr = [1,15,7,9,2,5,10]`)就拆成 `<code>arr</code> = <code>[…]</code>`。 Each page has:
- Top nav strip `.sc-topnav` (Home / <NN> category / P<num>  ·  原題 LeetCode link)
- Masthead `.sc-mast` (chip "學習卡 · STUDY CARD" + title + subtitle "// <page name>" + difficulty/meta row)
- Page indicator `.sc-pageind` (`PAGE N / 3 · <NAME>` with 3 dots, current is `is-active`)
- Rule divider `.sc-mast__rule`
- Numbered `<section class="sc-section">` blocks
- Pager `<nav class="sc-pager sc-pager--side">` (PREV / NEXT) — **一律加 `sc-pager--side`**:PREV 固定在畫面左側正中、NEXT 固定在右側正中,跟著捲動,頁面最下面不再有翻頁列。內部標記不變(`a.sc-pager__item--prev|--next` > `.sc-pager__label` + `.sc-pager__title`);`.sc-pager__title` 會變成 hover 提示,手機上隱藏。沒有上一頁時用 `<span class="sc-pager__item sc-pager__item--prev is-disabled">`,側邊版會整個隱藏。範本:`topics/17-math-geometry/problems/p1073/`。
  > 全站 705 頁都已改成側邊翻頁;不要再寫只有 `class="sc-pager"` 的底部翻頁列。
- Final `.sc-summary-bar` (ink-black bg, one-line summary)

### PAGE 1 · `index.html` — Concept

Sections (9, order fixed — see `references/style-guide.md` §2):
1. **題目簡介** · `.sc-question` — coral left-border quote of the problem brief. Mono `QUESTION` label.
2. **從題目判斷分類** `// PATTERN SIGNALS` · 編號清單,每點對到題目的一句話:① 看 input ② 看 output ③ 把限制翻成數學條件 ④ 排除誘答(說出為什麼不行)⑤ 用 constraint 驗證。範本:P1035 第 2 節。
3. **為什麼用 X** · `.sc-ko` knockout layout — eliminated options (`--bad`, `--mid`) → mono arrow `BOTH FAIL · ADOPT` → winner card (`--good`). Verdicts: `× REJECT · TLE`, `△ REJECT · UNSTABLE`, `● ADOPT · STABLE` (mono uppercase, never emoji). **Class names must be exactly** `.sc-ko__row` > `.sc-ko-card.sc-ko-card--bad|--mid|--good` > `__head`(`__badge` A/B/C + `__title` + `__o`) / `__body` / `__verdict` — copy `topics/04-stack/problems/p155/index.html`. The old `sc-ko__card` / `sc-ko__verdict` / `sc-ko__name` names have **no CSS** and render as plain unstyled text.
4. **核心策略 · 三步驟** · plain ordered list — terse (3–5 lines).
5. **動畫演示** `// GENERAL · EDGE CASE` · 每個寫法兩個 `.sc-viz--grid` 區塊:A 一般情況、B edge case(step 5 · 🎬),前面一段 `<p>` 各用一句話說兩支在演什麼。
6. **(optional) 兩個關鍵 / LEMMA** · `.sc-dark-box` titled `// LEMMA NAME`.
7. **最佳解證明** · `.sc-question` CLAIM(要證明什麼) → `.sc-dark-box` titled `PROOF · 手法:<交換論證|不變量|分層|必然選擇|…>` with a numbered `<ol>` of 3 steps → `.sc-question` 「面試這樣說 · 30 秒」spoken version (the mock audio reuses this register). Sits between 兩個關鍵 and 複雜度.
8. **複雜度** · brief paragraph + `.sc-formula` + a 4-row `.sc-table` (Time / Space / … / Constant factor).
9. **一句洞察** · `.sc-insight` — one-line takeaway.

Pager: PREV disabled / NEXT → `code.html`.

### PAGE 2 · `code.html` — Code + Complexity

**Canonical example: `topics/14-2d-dp/problems/p1049/code.html` — read it and mirror it.**

1. **完整實作** · `.sc-codewindow` (macOS chrome + `<pid>.cpp` tab + `C++17` label) containing `<pre class="sc-code">` with **manual token spans** — `<span class="k">` keyword, `<span class="t">` type, `<span class="f">` function, `<span class="s">` string, `<span class="n">` number, `<span class="c">` comment, `<span class="p">` punctuation. **Never use Prism + `language-cpp`** — token classes are pre-styled by `study-card.css`. Below it: one explanatory paragraph, the 🎧 mock link and `<audio>`. A second write-up (e.g. bitset) gets its own section with its own code window.
2. **複雜度分析** · per-step cost table → `.sc-formula` → summary `.sc-table`.
3. **陷阱圖解** `// PITFALLS` · 錯誤對照卡,**取代舊的「邊界與陷阱」表格和「細節走讀」**(正確流程交給概念頁動畫,這裡不再重複列 trace)。

   **Look(使用者 2026-12-05 比較 8 種「方格 × 字體 × 框線」組合後定稿為學習卡版,不要自行改成方格或手寫):** 白紙、1px 墨線框、2px 圓角,左上角等寬小標籤 `PITFALL n`(和 `.sc-formula` 的 FORMULA 同一種做法)。內文 Noto Sans TC,程式碼和數字 JetBrains Mono。`<head>` 在 `study-card.css` 之後加 `<link rel="stylesheet" href="../../../../assets/css/pitfall-card.css" />`。

   ```html
   <div class="pk-list">
     <div class="pk" data-n="1">
       <div class="pk__title">陷阱名稱(14px 粗體)</div>
       <div class="pk__diff">                                  <!-- 錯誤行 → 正確行 -->
         <div class="pk__del">錯誤那一行</div>
         <div class="pk__add">正確那一行<span class="pk__hint">← 一句為什麼</span></div>
       </div>
       <div class="pk__case">最小反例 <code>stones = [<span class="nm">1</span>, <span class="nm">3</span>]</code>…</div>
       <!-- 一張小圖,二選一:
            格子圖 .pk__grid > .pk__row(.pk__tag + .pk__cells > .pk__idx / .pk__cell[--on|--bad])
                   走歪那一列加 .pk__row--arrow,內放 svg.pk__arrow(紅色弧線指向錯的格子)+ .pk__note
            分堆圖 .pk__row > .pk__tag + .pk__piles > .pk__pile -->
       <div class="pk__p">一句結論,關鍵詞用 <strong></div>
       <div class="pk__score"><span>錯誤版本得到 <b class="pk__red"><span class="pk__circ">0</span></b></span><span>正解 <b class="pk__ok">2</b></span></div>
     </div>
   </div>
   <div class="pk-aside">小提醒:不是 bug、但常被懷疑的地方,一兩句帶過。</div>
   ```

   - **最多 3 張卡**,只挑真的會寫錯、而且反例夠小、畫得出來的陷阱。其他的一律進 `.pk-aside`,不做表格。
   - 反例、錯誤版本得到的值、正解、格子內容,**全部來自 PHASE A2 的 fact sheet**(最小反例 + 錯誤版本實際輸出)。卡上寫「最小反例」時必須是窮舉出來的最小;不是最小就只寫「反例」。
   - 寫法和其他節一致:變數、陣列、算式一律 `<code>`,code 裡的數字包 `.nm`;強調用 `<strong>`,**不要 `<mark>`**;顏色只用 `--sc-fail` / `--sc-pass` / `--sc-ink*`,不要新增別的藍色。
   - **長度(390px 放得下):** `.pk__del` / `.pk__add` 每行程式碼最多約 30 個字元 —— 只寫出錯的那個運算式,不要整行宣告;格子上方的 `.pk__idx` 最多 3 個字元(`j=0`、`0,0`),不要寫 `dp[0]` 或 `[0][0]`。
   - 中文詞和短算式不可以被拆到兩行:用 `<span class="pk__nw">` 包住(`target = 2`、「子集和 DP」這類)。380px 以下 `.pk__diff` 會自動換行並縮排,不用另外處理。
   - PHASE D 必量:940 / 390 / 360 / 320 寬,`.pk__diff` scrollWidth ≤ clientWidth、元素不超出卡片內容區、三張卡分數列各在同一行、格子編號對齊格子、陷阱卡和 `.sc-formula` 並排看起來是同一套風格。

Pager: PREV → `index.html` / NEXT → `review.html`.

### PAGE 3 · `review.html` — Review 複習考卷(段考卷版)

**Canonical example: `topics/04-stack/problems/p739/review.html` — read it and mirror it.** The page keeps the study-card chrome (`.sc-topnav`、`.sc-mast`(subtitle `// REVIEW · 複習考卷 · 寫完交卷自動批改`)、`.sc-pageind`、`.sc-mast__rule`、`.sc-pager`、`.sc-summary-bar`)。Between the rule and the pager there is **one** exam sheet `<div class="ep">`(`assets/css/exam-paper.css` + `assets/js/exam-paper.js`):白紙段考卷 × 方格筆記本配色 × 霞鶩文楷手寫字。

**Look(使用者定稿,不要自行更改):**
- 紙張純白、**不要方格**;外框 1px `#d3d1c7`、圓角 12px。最左邊虛線裝訂線 + 直寫「裝訂線內請勿作答」。
- 整張用 `LXGW WenKai TC`,只有程式碼用 `JetBrains Mono`(行內 code 藍 `#185fa5`)。
- 卷頭:`.ep-ttl`「演算法複習測驗・<分類> 單元」、`.ep-sub`「<Pattern> —— <span class="lc">LeetCode N</span>　<English title>」、`.ep-info` 四格表(範圍|座號 = 題號|建議時間|得分,得分格內放 `<span id="ep-score">`)。表格線淡灰,不要黑線。
- 大題 `.ep-sec`:`<b>一、單選題</b>`(紅色底線)+ `<small>` 灰色配分。
- 選擇題:題號前的作答括號 `(<span class="ep-pa" id="ep-p-qN"></span>) <b>N.</b>`(題號藍色);選項 `.ep-opts`(短 4 欄、`.three` 3 欄、`.two` 2 欄),字母灰色;關鍵詞用 `<mark>` 黃色螢光。
- 使用者作答一律紅色手寫字(括號、填空、問答);被選的選項變紅加底線。

**Five sections, 100 points**(配分可微調,但總分 100):

| 大題 | 內容 | 標記 |
|---|---|---|
| 一、單選題 | 4 題 × 6 分:複雜度訊號、分類、關鍵設計(存什麼／怎麼排序…)、一題變形應用(更冷/更小/改回傳索引…) | `.ep-q[data-q][data-no][data-ans][data-pts]` |
| 二、動畫觀察題 | 1 題 × 6 分:看動畫回答**不變量或關鍵行為** | 同上 + `.ep-viz` |
| 三、填充題 | 6 格 × 5 分:複雜度推演 + 手算結果(數字只引 PHASE A fact sheet) | `input.bl[data-ans][data-pts]` |
| 四、問答題 | 20 分:正確性證明(反證/交換論證/不變量…),橫線作答區 `textarea.lined`,交卷後顯示參考答案自評 | — |
| 五、程式除錯 | 2 格 × 10 分:使用者解法的**一行**改成 PHASE A2 找到的真實錯誤變體(`>`→`>=`、少 `+1`…),問「第 ⑦ 行,應改為 ⑧」 | `input.bl[data-ans]` / `input.bl[data-re][data-show]`(整行 for/if 敘述用 `class="bl l xl"`,260px 的 `.l` 會切掉結尾) |

- 每題(或每組填空)後面放 `<details class="ep-ans"><summary>解答與說明</summary><div class="ep-ans__body">…</div></details>`;交卷前隱藏,交卷後全部展開。解答第一句是粗體(紅)答案,接著理由;除錯題要附最小反例和 A2 的「失敗筆數 / 總組數」。
- 填空 `data-ans` 用 `|` 列可接受的寫法(比對前去空白、轉小寫、全形轉半形、× → *);開放寫法用 `data-re`,並用 `data-show` 給批改時顯示的正解。
- `<div class="ep-note">` 說明「自動批改 80 分,問答題 20 分自評」;`.ep-foot` 放 `.ep-err`、`.ep-btn--redo`「重寫一次」、`.ep-btn--sub`「交卷 ↗」。
- **沒寫完也能交卷(使用者 2027-01-01 決定):** 選擇題或填空有沒作答的,按「交卷」會跳出確認視窗,列出沒作答的題號。按「確認交卷」就直接批改並展開全部解答,沒作答的算 0 分(選擇題標「未作答，正解 X」,填空直接顯示 ✗ 和正解);按「回去作答」會跳到第一個沒作答的地方。全部作答時不跳視窗,直接批改。視窗由共用的 `exam-paper.js` 產生,**每題的 HTML 不用寫任何東西**;不要改回「沒寫完就擋住不給交」。問答題是自評,空白不算沒作答。
- **動畫觀察題** · `.ep-viz` 虛線圓角卡:`.ep-viz__ttl` → `.ep-viz__cvwrap > canvas#ep-viz-canvas` → `.ep-viz__ctl`(`#ep-viz-reset/prev/play/next` + `#ep-viz-step`)→ `#ep-viz-label`。JS 寫在 `assets/js/viz/<pid>-exam.js`,**用 `_gridpaper.js` 的 GP 工具**(手寫字、圓角格子、紅底線小標題),canvas 透明疊在白底上;邏輯寬 500,依寬度等比縮放(手機 `min-width:460px` 橫向捲動,照 P739;HTML 裡的 canvas **不要**加 `style="min-width:0"` —— 只有 JS 自己寫了窄版排版的題目才能加,例如 P1001。審查時這是預期行為,不算問題)。配色:目前處理 紅(`redBg` + 紅粗框)、在資料結構裡 藍(`blueBg`/`blue`)、這一步剛填入 黃(`marker`)、還沒填 虛線 + `·`。說明區第一行 `.cue`(紅底線),結果用 `<mark>`。steps[] 由 JS 跑使用者的解法產生,範例和 PHASE A 的 Trace 相同。
- Scripts at the end of `<body>`:`_gridpaper.js` → `<pid>-exam.js` → `exam-paper.js`。`<head>` 的 Google Fonts 要加 `LXGW+WenKai+TC:wght@400;700`,並在 `study-card.css` 之後載入 `exam-paper.css`。
- **考卷動畫和程式碼的三個固定寫法(`qa_measure.py` 會量):** ① `fit()` 裡呼叫 `GP.lockLabel(lab, steps.map(…))`,說明區高度才不會每步跳動;② `.ep-code` 最長的一行在 940px 不可以要橫向捲動(約 70 個字元以內,太長就用 `const auto&` 之類的寫法改短);③ 行號 `<i>N</i>` 是固定寬度,**兩位數行號後面的縮排空格不要少打**,每行縮排都是 4 的倍數。圖例說的顏色要和每一步真的標的格子一致(例:「綠 = 答案從這裡來」就只能標真正被取用的那個值)。
- 選項有任何一個超過約 8 個字元就用 `.ep-opts two`;放正解超過 5 個字元的短填空格加 `style="width:84px;"`。
- PHASE D:review 頁要拍兩次 —— 交卷前(動畫按 Next 幾步)和**故意答錯幾題後交卷**(檢查 ✓/✗、得分、展開的解答)。改到 `exam-paper.js` / `exam-paper.css` 時,還要測「留空交卷」:確認視窗、確認交卷、回去作答三條路都要走過。

Pager: PREV → `code.html` / NEXT → `../../index.html` ("↑ 回 <NN> 分類").

> 舊版考卷(`.xp-strip` + `.xq` 題卡 + PART A/B/C)仍留在其他題目上;只有新做的題目用段考卷版。使用者要求時才轉換舊題,轉換時題目要重新出(動畫、填充、除錯),不能只換 CSS。

## Required `<head>` includes per page

Copy the `<head>` of the matching canonical page (`topics/01-arrays-hashing/problems/p1001/`) and change only the title. Base: Google Fonts (Noto Sans TC / Noto Serif TC / JetBrains Mono) + `../../../../assets/css/study-card.css`, `<body class="study-card">`. Extras per page: `index.html` adds `viz-gridpaper.css` (no LXGW — page 1 animations use the industrial fonts) and, at the end of `<body>`, `_gridpaper.js` then `<pid>-<algo>.js` (theme *Markup*); `code.html` adds `pitfall-card.css`; `review.html` adds LXGW WenKai TC + `exam-paper.css` and the three scripts in PAGE 3. **Do NOT load** `tokens.css`, `base.css`, `components.css`, `problem.css`, or any Prism script — code is highlighted with manual `<span class="k/t/f/s/n/c/p">` token spans.

## C++ code layout — LeetCode editor style, automatic (user's preference)

All code windows on the site (`<pre class="sc-code">` on problem pages, `<pre class="tcode">` on cheatsheets) use **the layout of LeetCode's own C++ template**, enforced by `scripts/format_code.py` (`.sc-trace` traces and inline `<pre>` snippets in review pages are not touched — write those in the same layout by hand):
```cpp
class Solution {
public:                                  // access specifier flush with `class`
    vector<int> twoSum(vector<int>& nums, int target) {
        unordered_map<int, int> seen;    // 4 spaces per level
        ...
    }
};
```
- **4-space indent** per brace level; `public:` / `private:` / `protected:` and `}` line up with the line that opened the `{`.
- Body of a braceless `if (...)` / `for (...)` / `while (...)` / `else` = 4 spaces past its header.
- Lambda bodies (`sort(..., [&](int a, int b) {`) = 4 spaces past the line that opens them.
- No tabs, no trailing whitespace. Pointer style as LeetCode writes it (`ListNode* head` in signatures; `ListNode *slow = head, *fast = head;` for multi-declarations is fine).
- **The fixer only touches indentation.** It never joins or splits lines (compact `l++; r--;` and `{ st.push(x); continue; }` stay), never moves trailing comments (hand-aligned comment columns stay), keeps hand-aligned continuation lines (`return a\n     || b;`, wrapped signatures) at their relative offset, keeps a snippet's starting indent, never renames anything. It refuses (reports `SKIPPED`) if any line's content would change, and leaves blocks that need no fix byte-for-byte untouched.
- Highlight spans (`k/t/f/s/n/c/p`, cheatsheet `kw/ty/cm/hl`) are carried over character by character — colours never need redoing. Idempotent.
- **Not clang-format / not Google style** — that was tried and rejected: it re-flowed comments, merged hand-wrapped expressions and split the user's compact lines.
- When asked to "整理排版 / 自動修正排版 / format the code": run the script on the whole repo, confirm `--check` prints `0 block(s) need fixing, 0 skipped`, look at the diff (should be indentation-only), render-check a changed page, commit as `style: …`.

## C++ code conventions (from user's preferences)

- **Plain C arrays over STL sugar where it clarifies the layout.** Prefer parallel `int` arrays and explicit indices over opaque `struct`/`std::array` wrappers when showing grid/pointer mechanics. (LeetCode signatures using `vector<int>` are fine — this is about the internal working arrays.)
- **Descriptive variable names** rather than one-letter math shorthand (`left`/`right` not `l`/`r`, `midX`/`midY` not `mr`/`mc`).
- Always begin any `main()`/driver with:
  ```cpp
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  ```

## Study-card palette discipline (the most important rule)

Restrained industrial-mono look. **The palette is exactly three layers:**
1. **Paper** — `var(--sc-paper)` `#faf5e6` — every block's background
2. **Ink** — `var(--sc-ink)` — body text, 1px hairline borders
3. **Coral** — `var(--sc-coral)` — *one accent per block* (section number chips, one border accent per callout, the "winner", `strong` in formula/insight/question, the summary bar shadow)

**No other colors** in study-card pages — the one sanctioned exception is the inside of a `.sc-viz--grid` animation card, which uses the grid-paper palette (see the theme section). Forbidden: pastel pink/yellow/green backgrounds, emoji verdicts (`❌`/`⚠️`/`✓` → use `×`/`△`/`●` + uppercase `REJECT`/`ADOPT`), the `sn-wobble` SVG filter, decorative pseudo-element glyphs, `border-radius: 10px+` (use `2px`), coral bullets for lists (use ink-black square chips).

(Difficulty chips on the *category index pages* — Easy green `#6ba368` / Medium `#d4a017` / Hard `#c1440e` — are a `components.css` concern, separate from the study-card palette. Don't bring those colors into study-card pages.)

(One sanctioned extension — the **printed-ink set**: inline `code` on every study-card page is flat VS Code Light+ print — no background, no border(本體 `#001080`,獨立數字包 `<span class="nm">` `#098658`,關鍵字包 `<span class="kw2">` `#af00db`;spans 寫死在 HTML,不用 JS)。Steel `--sc-steel #33566b` marks the 考卷元件(題章/卡框/解答橫條)and the `.sc-trace` left bar + head。**米黃鋪底已退役**:never put a chip background under inline code, and never tint a trace block — 走讀 = 白紙 + 鋼青左線,printed like a note。The dark `.sc-codewindow` keeps its own Dark+ tokens.)

### Animation rules (learned the hard way)

1. **兩支動畫都演使用者的解法本身。** 一般情況用 `Trace(一般)`,edge case 用 `Trace(edge)`;兩支都不演暴力解或別的演算法。Edge case 不是「錯誤寫法的動畫」—— 它演正確程式在邊界上怎麼跑,錯誤寫法只在說明裡帶一句(數字來自 A2)。If a canvas shows code the user wouldn't submit, you've drawn the wrong thing.
2. **Fill the canvas — no dead zones > ~80px.** Arrays span most of the width; supplementary panels live in the lower half *inside* the canvas. Spread nodes/cells across the usable width — never cluster them at one end; a note/legend box goes on its own line below, not overlapping the nodes.
3. **Don't cram — leave ≥12px between any two text/graphics elements.** Mid markers, brackets, chips each need their own band. **Column/index headers must sit ≥12px clear of the value cells below them** (`cellTop = bandTop + ~30`) — a header baseline touching the number in a cell is the single most-reported layout bug. Stacked rows (`nums[]` over `dp[]`) need a full ~40px gap between rows, and enough canvas height to hold both (a 2-row array band + 2 lower bands ⇒ canvas ~340–360px, not 290). Row tags (`nums` / `dp`) sit vertically centered in the left margin, never on top of a cell.
4. **Show *what changes per step*.** Each step changes something visible; merge steps that would render identical pixels.
5. **Animation palette** — grid-paper animations use `GP.C` (theme section). Legacy canvases: (paper `#faf5e6`, cells `#ffffff` + ink border, left/upper tint `#e3edf5`, right/lower tint `#f6ead8`, active/answer **red `#cf3535`** (bg `#fbe1e1`, dark text `#992424`), good `#d9e8c7`, bad `#f0d4d4`, inactive `#cfcfcf`). Don't introduce new tints without reason. **The "current/active" accent is RED `#cf3535` and is labelled 紅 (one char) in legends — never coral/`#d96e4e`/珊瑚 (retired).** If a second red is needed (cycle/bridge/removed/hit), use a distinct dark-red `#a31d1d` labelled 深紅 so the two don't clash. The page CSS `--sc-coral` is also `#cf3535` (still named coral internally, but renders red).
6. **Screenshot-verify, don't eyeball** — Integration step 6 / theme *Verification*. Clear horizontal bands is the layout that reliably passes.
7. **Mobile is non-negotiable.** Grid-paper canvases: responsive `layout(w)`, no sideways scroll, verified down to 320px. Legacy canvases only: every canvas inside `<div class="sc-viz__cvwrap"><canvas id="viz-canvas" class="sc-viz__canvas" style="height:NNNpx;"></canvas></div>`, designed against the 620px floor; never remove `.sc-viz__cvwrap { overflow-x:auto }`, the canvas `min-width:620px` or body `overflow-x:hidden` (all in `study-card.css`), never emit a bare `<canvas>`.

## Common pitfalls (memorize)

1. **Trace blocks must not have `language-cpp`** — trace text has Chinese + arrows.
2. **No "Variants / 延伸題" section** — they belong in the 考卷 (一、單選題 的變形應用題).
3. **New animations use the grid-paper theme** (transparent canvas over the card's white paper, 2px-corner cells, JetBrains Mono + Noto Sans TC labels on page 1) — not dark outlined cells, no grid lines, no handwriting font on page 1.
4. **Re-run the generator** after any change to `PROBLEMS` / `CHAPTERS` — sidebars desync silently otherwise.
5. **SVG `<text>` cannot contain `<strong>`/HTML tags** — use `<tspan font-weight="700">`. Screenshot-check figures.
6. **`mock.script.json` entries and `mock.html` `.turn` blocks bind by index** — same count, same order. After any transcript edit re-run `make_mock_audio.py`; never hand-edit `window.MOCK_CUES`. Never commit an unheard mp3.

## Git workflow

Order: steps 8 → 9 → 10 (format → generate → rating → commit → checklist → push). Stage the files by path (`git add scripts/generate_chapters.py rating.html topics/<NN>-<slug>/ assets/js/viz/<pid>-*.js`), never `git add -A`, so no screenshot or temp file slips in. Scope prefixes: `feat(<NN>/P<num>)`, `fix(...)`, `style(...)`, `chore(...)`, `refactor(...)`.

## When the user simply pastes problem text

Treat it as: "integrate this into my NeetCode 250 notes." Follow the integration steps above without further prompting unless the category is ambiguous.
