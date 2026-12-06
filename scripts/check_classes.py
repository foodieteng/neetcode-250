#!/usr/bin/env python3
"""找出頁面上用了、但沒有任何 CSS 定義的 class(會變成沒套樣式的純文字)。

用法:
  python3 scripts/check_classes.py topics/17-math-geometry/problems/p1015/*.html
  python3 scripts/check_classes.py --all        # 掃全部題目頁
  python3 scripts/check_classes.py --site       # 掃全站(題目頁 + 首頁、分類頁、rating、cheatsheet)

每頁會讀:<link rel=stylesheet> 指到的本機 CSS、頁內 <style>、
以及 <script src> 指到的本機 JS(JS 用到的 class 只當作「有在用」的 hook,不算定義)。
結尾印出 "N page(s) with undefined classes";PHASE D 要求 0。
"""
import glob
import os
import re
import sys
from html.parser import HTMLParser

# 只當 JS / 狀態 hook、本來就不需要 CSS 的 class
IGNORE = {"k", "t", "f", "s", "n", "c", "p", "nm", "kw2"}
IGNORE_PREFIX = ("js-",)


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.used = {}
        self.css_links, self.js_links, self.styles = [], [], []
        self._in_style = False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        for c in (a.get("class") or "").split():
            self.used.setdefault(c, self.getpos()[0])
        if tag == "link" and "stylesheet" in (a.get("rel") or "") and a.get("href"):
            self.css_links.append(a["href"])
        if tag == "script" and a.get("src"):
            self.js_links.append(a["src"])
        if tag == "style":
            self._in_style = True

    def handle_endtag(self, tag):
        if tag == "style":
            self._in_style = False

    def handle_data(self, data):
        if self._in_style:
            self.styles.append(data)


SEL_RE = re.compile(r"\.(-?[_a-zA-Z][_a-zA-Z0-9-]*)")


def css_classes(text):
    text = re.sub(r"/\*.*?\*/", "", text, flags=re.S)
    out = set()
    # 只看選擇器部分(大括號前),避免把 1.5em 之類當成 class
    for sel in re.findall(r"([^{}]+)\{", text):
        out |= set(SEL_RE.findall(sel))
    return out


def check(path):
    p = Page()
    p.feed(open(path, encoding="utf-8").read())
    base = os.path.dirname(path)
    defined = set()
    for s in p.styles:
        defined |= css_classes(s)
    for href in p.css_links:
        if href.startswith("http"):
            continue
        f = os.path.normpath(os.path.join(base, href.split('?')[0].split('#')[0]))   # tracker.css?v=… 之類的版本參數
        if os.path.exists(f):
            defined |= css_classes(open(f, encoding="utf-8").read())
    js_text = ""
    for src in p.js_links:
        f = os.path.normpath(os.path.join(base, src.split('?')[0].split('#')[0]))
        if os.path.exists(f):
            js_text += open(f, encoding="utf-8").read()
    bad = []
    for c, line in sorted(p.used.items(), key=lambda x: x[1]):
        if c in defined or c in IGNORE or c.startswith(IGNORE_PREFIX):
            continue
        if re.search(r"['\".]" + re.escape(c) + r"\b", js_text):
            continue  # JS hook
        bad.append((c, line))
    return bad


def main(argv):
    if argv[:1] == ["--site"]:
        root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        argv = sorted(glob.glob(os.path.join(root, "*.html")) + glob.glob(os.path.join(root, "topics", "**", "*.html"), recursive=True))
    if argv[:1] == ["--all"]:
        files = sorted(glob.glob("topics/*/problems/*/*.html"))
    else:
        files = argv
    if not files:
        print(__doc__)
        return 2
    n_bad = 0
    for f in files:
        bad = check(f)
        if bad:
            n_bad += 1
            print(f"{f}")
            for c, line in bad:
                print(f"    line {line:>4}  .{c}")
    print(f"{n_bad} page(s) with undefined classes")
    return 1 if n_bad else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
