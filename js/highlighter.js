(function (global) {
  'use strict';

  var KEYWORDS = new Set([
    'int', 'char', 'double', 'float', 'void', 'bool', 'long', 'short',
    'signed', 'unsigned', 'struct', 'class', 'enum', 'union', 'static',
    'const', 'constexpr', 'return', 'if', 'else', 'for', 'while', 'do',
    'switch', 'case', 'default', 'break', 'continue', 'new', 'delete',
    'sizeof', 'typedef', 'using', 'namespace', 'nullptr', 'true', 'false',
    'auto', 'decltype', 'NULL', 'inline', 'extern', 'public', 'private',
    'protected', 'template', 'typename', 'operator', 'this', 'volatile',
    'goto', 'try', 'catch', 'throw', 'wchar_t', 'char16_t', 'char32_t',
    'alignof', 'static_assert', 'noexcept', 'register'
  ]);

  var PREPROCESSOR_RE = /^#[ \t]*(?:include|define|ifndef|ifdef|undef|endif|elif|if|else|pragma)\b/;

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function appendMultilineToken(lines, tokenClass, text) {
    var parts = text.split('\n');
    for (var i = 0; i < parts.length; i += 1) {
      if (i > 0) lines.push('');
      if (parts[i].length > 0) {
        var escaped = escapeHtml(parts[i]);
        if (tokenClass) {
          lines[lines.length - 1] += '<span class="' + tokenClass + '">' + escaped + '</span>';
        } else {
          lines[lines.length - 1] += escaped;
        }
      }
    }
  }

  function isIdentStart(ch) {
    return (ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z') || ch === '_';
  }

  function isIdentPart(ch) {
    return isIdentStart(ch) || (ch >= '0' && ch <= '9');
  }

  function isDigit(ch) {
    return ch >= '0' && ch <= '9';
  }

  function isHexDigit(ch) {
    return isDigit(ch) || (ch >= 'a' && ch <= 'f') || (ch >= 'A' && ch <= 'F');
  }

  function highlightCpp(code, options) {
    var opts = options || {};
    var showLineNumbers = opts.showLineNumbers !== false;
    var startLine = Number.isFinite(opts.startLine) ? opts.startLine : 1;
    var extraClass = opts.className ? ' ' + escapeHtml(opts.className) : '';

    var src = String(code === null || code === undefined ? '' : code)
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n');

    var lines = [''];
    var len = src.length;
    var i = 0;
    var atLineStart = true;
    var afterInclude = false;

    while (i < len) {
      var ch = src[i];
      var next = i + 1 < len ? src[i + 1] : '';

      // 1. Newline
      if (ch === '\n') {
        lines.push('');
        i += 1;
        atLineStart = true;
        afterInclude = false;
        continue;
      }

      // 2. Horizontal whitespace
      if (ch === ' ' || ch === '\t') {
        var jWs = i + 1;
        while (jWs < len && (src[jWs] === ' ' || src[jWs] === '\t')) jWs += 1;
        lines[lines.length - 1] += src.slice(i, jWs);
        i = jWs;
        continue;
      }

      // 3. Single-line comment //...
      if (ch === '/' && next === '/') {
        var jSc = i + 2;
        while (jSc < len && src[jSc] !== '\n') jSc += 1;
        appendMultilineToken(lines, 'zhs-tok-com', src.slice(i, jSc));
        i = jSc;
        atLineStart = false;
        afterInclude = false;
        continue;
      }

      // 4. Multi-line comment /* ... */
      if (ch === '/' && next === '*') {
        var jMc = i + 2;
        while (jMc < len && !(src[jMc] === '*' && jMc + 1 < len && src[jMc + 1] === '/')) {
          jMc += 1;
        }
        if (jMc < len) jMc += 2;
        appendMultilineToken(lines, 'zhs-tok-com', src.slice(i, jMc));
        i = jMc;
        atLineStart = false;
        afterInclude = false;
        continue;
      }

      // 5. Blank placeholder {{BLANK_n}}
      if (ch === '{' && next === '{') {
        var blankMatch = /^\{\{BLANK_(\d+)\}\}/.exec(src.slice(i));
        if (blankMatch) {
          var idx = blankMatch[1];
          lines[lines.length - 1] +=
            '<span class="zhs-inline-blank" data-blank-index="' + idx +
            '" role="button" tabindex="0" title="点击定位到填空 ' + idx +
            '">[ 填空 ' + idx + ' ]</span>';
          i += blankMatch[0].length;
          atLineStart = false;
          afterInclude = false;
          continue;
        }
      }

      // 6. Header name after #include <...>
      if (afterInclude && ch === '<') {
        var jInc = i + 1;
        while (jInc < len && src[jInc] !== '>' && src[jInc] !== '\n') jInc += 1;
        if (jInc < len && src[jInc] === '>') {
          jInc += 1;
          appendMultilineToken(lines, 'zhs-tok-str', src.slice(i, jInc));
          i = jInc;
          atLineStart = false;
          afterInclude = false;
          continue;
        }
      }

      // 7. Preprocessor directive at start of line
      if (atLineStart && ch === '#') {
        var preMatch = PREPROCESSOR_RE.exec(src.slice(i));
        if (preMatch) {
          var directive = preMatch[0];
          appendMultilineToken(lines, 'zhs-tok-pre', directive);
          afterInclude = /^#[ \t]*include\b/.test(directive);
          i += directive.length;
          atLineStart = false;
          continue;
        }
      }

      // 8. String literal "..."
      if (ch === '"') {
        var jStr = i + 1;
        while (jStr < len) {
          if (src[jStr] === '\\' && jStr + 1 < len) {
            jStr += 2;
            continue;
          }
          if (src[jStr] === '"') {
            jStr += 1;
            break;
          }
          if (src[jStr] === '\n') {
            break;
          }
          jStr += 1;
        }
        appendMultilineToken(lines, 'zhs-tok-str', src.slice(i, jStr));
        i = jStr;
        atLineStart = false;
        afterInclude = false;
        continue;
      }

      // 9. Character literal '...'
      if (ch === '\'') {
        var jChr = i + 1;
        while (jChr < len) {
          if (src[jChr] === '\\' && jChr + 1 < len) {
            jChr += 2;
            continue;
          }
          if (src[jChr] === '\'') {
            jChr += 1;
            break;
          }
          if (src[jChr] === '\n') {
            break;
          }
          jChr += 1;
        }
        appendMultilineToken(lines, 'zhs-tok-str', src.slice(i, jChr));
        i = jChr;
        atLineStart = false;
        afterInclude = false;
        continue;
      }

      // 10. Numbers (hex, bin, float/scientific, int)
      if (isDigit(ch) || (ch === '.' && isDigit(next))) {
        var jNum = i;
        if (ch === '0' && (next === 'x' || next === 'X')) {
          jNum += 2;
          while (jNum < len && isHexDigit(src[jNum])) jNum += 1;
        } else if (ch === '0' && (next === 'b' || next === 'B')) {
          jNum += 2;
          while (jNum < len && (src[jNum] === '0' || src[jNum] === '1')) jNum += 1;
        } else {
          var seenDot = false;
          if (ch === '.') {
            seenDot = true;
            jNum += 1;
          }
          while (jNum < len && isDigit(src[jNum])) jNum += 1;
          if (!seenDot && jNum < len && src[jNum] === '.') {
            jNum += 1;
            while (jNum < len && isDigit(src[jNum])) jNum += 1;
          }
          if (jNum < len && (src[jNum] === 'e' || src[jNum] === 'E')) {
            var kExp = jNum + 1;
            if (kExp < len && (src[kExp] === '+' || src[kExp] === '-')) kExp += 1;
            if (kExp < len && isDigit(src[kExp])) {
              jNum = kExp;
              while (jNum < len && isDigit(src[jNum])) jNum += 1;
            }
          }
        }
        while (
          jNum < len &&
          (src[jNum] === 'u' || src[jNum] === 'U' || src[jNum] === 'l' || src[jNum] === 'L' || src[jNum] === 'f' || src[jNum] === 'F')
        ) {
          jNum += 1;
        }
        appendMultilineToken(lines, 'zhs-tok-num', src.slice(i, jNum));
        i = jNum;
        atLineStart = false;
        afterInclude = false;
        continue;
      }

      // 11. Identifiers and C++ keywords
      if (isIdentStart(ch)) {
        var jId = i + 1;
        while (jId < len && isIdentPart(src[jId])) jId += 1;
        var word = src.slice(i, jId);
        if (KEYWORDS.has(word)) {
          appendMultilineToken(lines, 'zhs-tok-kw', word);
        } else {
          lines[lines.length - 1] += escapeHtml(word);
        }
        i = jId;
        atLineStart = false;
        afterInclude = false;
        continue;
      }

      // 12. Any other single character
      lines[lines.length - 1] += escapeHtml(ch);
      i += 1;
      atLineStart = false;
      afterInclude = false;
    }

    var htmlLines = lines.map(function (lineHtml, idx) {
      var content = lineHtml.length > 0 ? lineHtml : ' ';
      if (showLineNumbers) {
        return (
          '<div class="zhs-code-line">' +
            '<span class="zhs-code-ln" aria-hidden="true">' + (startLine + idx) + '</span>' +
            '<span class="zhs-code-text">' + content + '</span>' +
          '</div>'
        );
      }
      return (
        '<div class="zhs-code-line">' +
          '<span class="zhs-code-text">' + content + '</span>' +
        '</div>'
      );
    });

    var compact = Boolean(opts.compact);
    var langLabel = opts.caption
      ? escapeHtml(opts.caption)
      : (showLineNumbers ? 'C++17 · 点击行号标记追踪' : 'C++17');
    var headerHtml = compact
      ? ''
      : (
        '<div class="zhs-code-head" aria-hidden="true">' +
          '<span class="zhs-code-lang">' + langLabel + '</span>' +
          '<button type="button" class="zhs-code-copy-btn" data-action="copy-code-block" title="复制代码">复制</button>' +
        '</div>'
      );

    return '<div class="zhs-code-block' + extraClass + '">' + headerHtml + '<div class="zhs-code-body">' + htmlLines.join('') + '</div></div>';
  }

  global.ZHS_HIGHLIGHT = {
    escapeHtml: escapeHtml,
    highlightCpp: highlightCpp
  };
})(window);
