#!/usr/bin/env python3
"""cpp_spans.py — 把一份 C++ 轉成 study-card 程式碼視窗用的手動上色 HTML。

用法:  python3 scripts/cpp_spans.py solution.cpp > /tmp/code.html
輸出貼進 <pre class="sc-code">…</pre>(mock.html 的 code box 也用同一份)。
span class 和 study-card.css 一致:k 關鍵字、t 型別、f 函式(後面接左括號的名稱)、s 字串/字元、n 數字、c 註解、p 符號。
只做上色,不改任何字元、不改排版(排版交給 format_code.py);行尾空白會去掉。貼完看一眼顏色。
"""
import html
import re
import sys

KW = {'class', 'struct', 'public', 'private', 'protected', 'return', 'if', 'else', 'for', 'while', 'do', 'break',
      'continue', 'const', 'constexpr', 'static', 'new', 'delete', 'true', 'false', 'nullptr', 'this', 'using',
      'namespace', 'template', 'typename', 'switch', 'case', 'default', 'sizeof', 'operator', 'virtual', 'override',
      'inline', 'friend', 'enum', 'try', 'catch', 'throw', 'typedef', 'explicit', 'mutable', 'noexcept'}
TY = {'int', 'long', 'short', 'char', 'bool', 'void', 'float', 'double', 'unsigned', 'signed', 'auto', 'size_t',
      'string', 'vector', 'pair', 'tuple', 'array', 'map', 'set', 'multiset', 'unordered_map', 'unordered_set',
      'queue', 'deque', 'stack', 'priority_queue', 'list', 'bitset', 'function', 'greater', 'less', 'optional',
      'int64_t', 'int32_t', 'uint64_t', 'uint32_t', 'string_view', 'ListNode', 'TreeNode', 'Node', 'Solution'}
TOKEN = re.compile(r'''
    (?P<c>//.*$|/\*.*?\*/)
  | (?P<s>"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')
  | (?P<n>\b(?:0[xX][0-9a-fA-F']+|\d[\d']*(?:\.\d+)?(?:[eE][+-]?\d+)?)[uUlLfF]*\b)
  | (?P<w>[A-Za-z_]\w*)
  | (?P<sp>\s+)
  | (?P<p>[^\w\s"']+?(?=//|/\*|[\w\s"']|$))
''', re.X)


def line_html(line, user_types):
    out, pos = [], 0
    while pos < len(line):
        m = TOKEN.match(line, pos)
        if not m:                                   # 不認得的字元原樣輸出
            out.append(html.escape(line[pos], quote=False)); pos += 1; continue
        kind, text = m.lastgroup, m.group(0)
        esc = html.escape(text, quote=False)
        if kind == 'sp':
            out.append(text)
        elif kind == 'w':
            if text in KW: out.append(f'<span class="k">{esc}</span>')
            elif text in TY or text in user_types: out.append(f'<span class="t">{esc}</span>')
            elif line[m.end():].lstrip().startswith('('): out.append(f'<span class="f">{esc}</span>')
            else: out.append(esc)
        else:
            out.append(f'<span class="{kind}">{esc}</span>')
        pos = m.end()
    return ''.join(out)


def main():
    src = (open(sys.argv[1], encoding='utf-8').read() if len(sys.argv) > 1 else sys.stdin.read()).rstrip('\n')
    user_types = set(re.findall(r'\b(?:class|struct)\s+([A-Za-z_]\w*)', src))
    print('\n'.join(line_html(l.rstrip(), user_types) for l in src.split('\n')))


if __name__ == '__main__':
    main()
