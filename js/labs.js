/**
 * 新标准 C++ 第1~8章精讲与期末复习系统
 * js/labs.js — 第7/第8章压轴难点交互式可视化微实验室（零依赖、深浅双主题）
 * - 实验室 A（ch7-s2）：结构体内存对齐 sizeof 字节排布实验室（支持 64/32 位、成员增删改序）
 * - 实验室 B（ch8-s2）：指针四大表达式（*p++ / (*p)++ / *++p / ++*p）单步步进演示器
 */
(function (global) {
  'use strict';

  var HL = function () {
    return global.ZHS_HIGHLIGHT || {
      escapeHtml: function (s) {
        return String(s === null || s === undefined ? '' : s)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;');
      }
    };
  };

  function esc(s) {
    return HL().escapeHtml(s);
  }

  function playClick() {
    if (global.ZHS_DELIGHT && global.ZHS_DELIGHT.sfx) {
      global.ZHS_DELIGHT.sfx.click();
    }
  }

  // ==================== Lab A: 结构体内存对齐 sizeof 实验室 (ch7-s2) ====================

  var TYPE_SPECS = {
    'char': { label: 'char', size64: 1, align64: 1, size32: 1, align32: 1 },
    'short': { label: 'short', size64: 2, align64: 2, size32: 2, align32: 2 },
    'int': { label: 'int', size64: 4, align64: 4, size32: 4, align32: 4 },
    'double': { label: 'double', size64: 8, align64: 8, size32: 8, align32: 8 },
    'void*': { label: 'void*', size64: 8, align64: 8, size32: 4, align32: 4 }
  };

  var STRUCT_PRESETS = [
    {
      id: 'cic',
      label: '{char, int, char} (12B)',
      members: [
        { type: 'char', name: 'a' },
        { type: 'int', name: 'b' },
        { type: 'char', name: 'c' }
      ]
    },
    {
      id: 'icc',
      label: '重排优化 {int, char, char} (8B)',
      members: [
        { type: 'int', name: 'b' },
        { type: 'char', name: 'a' },
        { type: 'char', name: 'c' }
      ]
    },
    {
      id: 'cdi',
      label: '含 double {char, double, int} (24B)',
      members: [
        { type: 'char', name: 'a' },
        { type: 'double', name: 'd' },
        { type: 'int', name: 'x' }
      ]
    },
    {
      id: 'cpi',
      label: '含指针 {char, void*, int} (24B/12B)',
      members: [
        { type: 'char', name: 'tag' },
        { type: 'void*', name: 'ptr' },
        { type: 'int', name: 'len' }
      ]
    }
  ];

  var structState = {
    archBits: 64,
    presetId: 'cic',
    nextNameIdx: 3,
    members: STRUCT_PRESETS[0].members.map(function (m) { return { type: m.type, name: m.name }; })
  };

  function getTypeMetric(type, archBits) {
    var spec = TYPE_SPECS[type] || TYPE_SPECS['int'];
    var is32 = Number(archBits) === 32;
    return {
      size: is32 ? spec.size32 : spec.size64,
      align: is32 ? spec.align32 : spec.align64
    };
  }

  function computeStructLayout(members, archBits) {
    var list = Array.isArray(members) ? members : [];
    if (list.length === 0) {
      return {
        totalSize: 1,
        maxAlign: 1,
        usedBytes: 0,
        padBytes: 1,
        padRatio: 100,
        fields: [],
        cells: [{ kind: 'pad', offset: 0, reason: 'C++ 空结构体占 1 字节以确保地址唯一' }]
      };
    }

    var offset = 0;
    var maxAlign = 1;
    var usedBytes = 0;
    var fields = [];
    var cells = [];

    for (var i = 0; i < list.length; i += 1) {
      var m = list[i];
      var metric = getTypeMetric(m.type, archBits);
      var sz = metric.size;
      var al = metric.align;
      if (al > maxAlign) maxAlign = al;

      var pad = (al - (offset % al)) % al;
      for (var p = 0; p < pad; p += 1) {
        cells.push({
          kind: 'pad',
          offset: offset + p,
          reason: '成员 ' + m.name + ' (' + m.type + ') 需对齐到 ' + al + 'B 边界'
        });
      }
      offset += pad;

      var cIdx = i % 5;
      fields.push({
        index: i,
        name: m.name,
        type: m.type,
        offset: offset,
        size: sz,
        align: al,
        colorIdx: cIdx
      });

      for (var b = 0; b < sz; b += 1) {
        cells.push({
          kind: 'data',
          offset: offset + b,
          fieldIdx: i,
          name: m.name,
          type: m.type,
          byteIdx: b,
          size: sz,
          colorIdx: cIdx
        });
      }
      offset += sz;
      usedBytes += sz;
    }

    var tailPad = (maxAlign - (offset % maxAlign)) % maxAlign;
    for (var tp = 0; tp < tailPad; tp += 1) {
      cells.push({
        kind: 'pad',
        offset: offset + tp,
        reason: '结构体总大小需对齐至最大对齐值 ' + maxAlign + 'B 的整数倍'
      });
    }
    var totalSize = offset + tailPad;
    var padBytes = totalSize - usedBytes;
    var padRatio = totalSize > 0 ? Math.round((padBytes / totalSize) * 100) : 0;

    return {
      totalSize: totalSize,
      maxAlign: maxAlign,
      usedBytes: usedBytes,
      padBytes: padBytes,
      padRatio: padRatio,
      fields: fields,
      cells: cells
    };
  }

  function renderStructLabInner() {
    var layout = computeStructLayout(structState.members, structState.archBits);

    var presetBtns = STRUCT_PRESETS.map(function (pr) {
      var active = structState.presetId === pr.id;
      return '<button type="button" class="zhs-chip' + (active ? ' is-active' : '') + '" data-lab-action="struct-preset" data-preset="' + esc(pr.id) + '">' + esc(pr.label) + '</button>';
    }).join('');

    var archBtns =
      '<div class="zhs-lab-seg">' +
        '<button type="button" class="zhs-lab-seg-btn' + (structState.archBits === 64 ? ' is-active' : '') + '" data-lab-action="struct-arch" data-bits="64">64 位 (x64)</button>' +
        '<button type="button" class="zhs-lab-seg-btn' + (structState.archBits === 32 ? ' is-active' : '') + '" data-lab-action="struct-arch" data-bits="32">32 位 (x86)</button>' +
      '</div>';

    var declLines = structState.members.length > 0
      ? structState.members.map(function (m, idx) {
          var f = layout.fields[idx];
          return '    ' + m.type + (m.type === 'void*' ? ' ' : ' ') + m.name + ';  // offset +' + f.offset + ', ' + f.size + 'B (align ' + f.align + ')';
        }).join('\n')
      : '    // 空结构体（C++ 规定占 1 字节）';
    var structCode = 'struct S {\n' + declLines + '\n};\n// sizeof(S) == ' + layout.totalSize + '  (alignof(S) == ' + layout.maxAlign + ')';

    var memberRowsHtml = structState.members.length === 0
      ? '<div class="zhs-muted" style="font-size:12.5px;padding:8px 0;">暂无成员，可点击下方类型按钮添加成员。</div>'
      : structState.members.map(function (m, idx) {
          var f = layout.fields[idx];
          return (
            '<div class="zhs-lab-member-row">' +
              '<span class="zhs-lab-color-dot is-c' + f.colorIdx + '"></span>' +
              '<code class="zhs-lab-member-type">' + esc(m.type) + '</code>' +
              '<span class="zhs-lab-member-name">' + esc(m.name) + '</span>' +
              '<span class="zhs-muted zhs-lab-member-meta">+' + f.offset + ' · ' + f.size + 'B</span>' +
              '<div class="zhs-lab-member-ops">' +
                '<button type="button" class="zhs-lab-mini-btn" data-lab-action="struct-move" data-idx="' + idx + '" data-dir="-1" title="上移"' + (idx === 0 ? ' disabled' : '') + '>↑</button>' +
                '<button type="button" class="zhs-lab-mini-btn" data-lab-action="struct-move" data-idx="' + idx + '" data-dir="1" title="下移"' + (idx === structState.members.length - 1 ? ' disabled' : '') + '>↓</button>' +
                '<button type="button" class="zhs-lab-mini-btn is-del" data-lab-action="struct-remove" data-idx="' + idx + '" title="删除成员">✕</button>' +
              '</div>' +
            '</div>'
          );
        }).join('');

    var addBtns = Object.keys(TYPE_SPECS).map(function (t) {
      var m = getTypeMetric(t, structState.archBits);
      return '<button type="button" class="zhs-chip" data-lab-action="struct-add" data-type="' + esc(t) + '"' + (structState.members.length >= 10 ? ' disabled' : '') + '>+ ' + esc(t) + ' (' + m.size + 'B)</button>';
    }).join('');

    var byteCellsHtml = layout.cells.map(function (c) {
      if (c.kind === 'pad') {
        return (
          '<div class="zhs-byte-cell is-pad" title="偏移 +' + c.offset + '：' + esc(c.reason) + '">' +
            '<span class="zhs-byte-off">+' + c.offset + '</span>' +
            '<span class="zhs-byte-tag">PAD</span>' +
          '</div>'
        );
      }
      return (
        '<div class="zhs-byte-cell is-data is-c' + c.colorIdx + '" title="偏移 +' + c.offset + '：' + esc(c.type + ' ' + c.name) + ' 第 ' + (c.byteIdx + 1) + '/' + c.size + ' 字节">' +
          '<span class="zhs-byte-off">+' + c.offset + '</span>' +
          '<span class="zhs-byte-tag">' + esc(c.name) + '</span>' +
        '</div>'
      );
    }).join('');

    return (
      '<div class="zhs-lab-head">' +
        '<div>' +
          '<span class="zhs-lab-kicker">交互微实验室 A · 第 7 章重难点</span>' +
          '<h3 class="zhs-lab-title">结构体内存对齐与 sizeof 字节排布实验室</h3>' +
        '</div>' +
        archBtns +
      '</div>' +
      '<div class="zhs-lab-presets">' +
        '<span class="zhs-muted" style="font-size:12px;margin-right:4px;">高频预设：</span>' +
        presetBtns +
      '</div>' +
      '<div class="zhs-lab-metrics">' +
        '<div class="zhs-lab-metric"><span class="zhs-lab-metric-val is-primary" data-lab-sizeof="' + layout.totalSize + '">' + layout.totalSize + ' B</span><span class="zhs-lab-metric-label">sizeof(S) 总大小</span></div>' +
        '<div class="zhs-lab-metric"><span class="zhs-lab-metric-val">' + layout.maxAlign + ' B</span><span class="zhs-lab-metric-label">最大对齐值 alignof</span></div>' +
        '<div class="zhs-lab-metric"><span class="zhs-lab-metric-val is-success">' + layout.usedBytes + ' B</span><span class="zhs-lab-metric-label">有效数据字节</span></div>' +
        '<div class="zhs-lab-metric"><span class="zhs-lab-metric-val is-warn">' + layout.padBytes + ' B (' + layout.padRatio + '%)</span><span class="zhs-lab-metric-label">对齐填充 Padding</span></div>' +
      '</div>' +
      '<div class="zhs-lab-struct-grid">' +
        '<div class="zhs-lab-panel">' +
          '<div class="zhs-lab-panel-title">成员定义与顺序调节（上下调整观察填充变化）</div>' +
          '<div class="zhs-lab-member-list">' + memberRowsHtml + '</div>' +
          '<div class="zhs-lab-add-row">' + addBtns + '</div>' +
          '<pre class="zhs-lab-code-preview">' + esc(structCode) + '</pre>' +
        '</div>' +
        '<div class="zhs-lab-panel">' +
          '<div class="zhs-lab-panel-title">逐字节内存布局视图（每行 8 字节 · 悬停查看对齐依据）</div>' +
          '<div class="zhs-byte-grid">' + byteCellsHtml + '</div>' +
          '<div class="zhs-lab-legend">' +
            '<span class="zhs-lab-legend-item"><span class="zhs-lab-legend-swatch is-data"></span>成员有效字节</span>' +
            '<span class="zhs-lab-legend-item"><span class="zhs-lab-legend-swatch is-pad"></span>对齐填充字节（Padding）</span>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  // ==================== Lab B: 指针四大表达式单步步进演示器 (ch8-s2) ====================

  var PTR_EXPRS = [
    {
      id: '*p++',
      label: '*p++',
      equiv: '*(p++)',
      rule: '后缀 ++ 优先级高于 *，但返回自增前的旧指针；先取 *p 的值作为结果，再让 p 向后移动一格。'
    },
    {
      id: '(*p)++',
      label: '(*p)++',
      equiv: '(*p)++',
      rule: '括号强制先解引用得到当前元素，返回该元素的旧值，再将元素值原地加 1；指针 p 指向不变。'
    },
    {
      id: '*++p',
      label: '*++p',
      equiv: '*(++p)',
      rule: '前缀 ++ 与 * 同优先级且右结合；先让指针 p 向后移动一格，再解引用取出新位置的元素值。'
    },
    {
      id: '++*p',
      label: '++*p',
      equiv: '++(*p)',
      rule: '前缀 ++ 与 * 同优先级且右结合；先解引用当前元素并原地加 1，返回自增后的新值；指针 p 指向不变。'
    }
  ];

  var ptrState = {
    arr: [10, 20, 30, 40],
    pIdx: 0,
    selectedExpr: '*p++',
    stepCount: 0,
    lastRet: null,
    lastChangedIdx: -1,
    lastNote: '初始状态：int a[4] = {10, 20, 30, 40}; int *p = a;  选择表达式后点击「执行一步」。',
    warning: '',
    history: []
  };

  function resetPtrLab() {
    ptrState.arr = [10, 20, 30, 40];
    ptrState.pIdx = 0;
    ptrState.stepCount = 0;
    ptrState.lastRet = null;
    ptrState.lastChangedIdx = -1;
    ptrState.lastNote = '已重置：int a[4] = {10, 20, 30, 40}; int *p = a;  当前 p 指向 a[0]。';
    ptrState.warning = '';
    ptrState.history = [];
  }

  function stepPtrLab() {
    var expr = ptrState.selectedExpr;
    var idx = ptrState.pIdx;
    var ret = null;
    var note = '';
    ptrState.warning = '';

    if (expr === '*p++') {
      if (idx >= ptrState.arr.length - 1) {
        ptrState.warning = '安全防越界拦截：当前 p 已指向末元素 a[3]，再执行 *p++ 会使 p 移至尾后地址 a+4（不可再解引用）。请点击「重置状态」或改试 (*p)++ / ++*p。';
        return;
      }
      ret = ptrState.arr[idx];
      ptrState.lastChangedIdx = idx;
      ptrState.pIdx = idx + 1;
      note = '*p++ 等价于 *(p++)：先取旧位置 *p = a[' + idx + '] = ' + ret + ' 作为返回值，再将 p 后移指向 a[' + ptrState.pIdx + ']（地址 +4B）。';
    } else if (expr === '(*p)++') {
      ret = ptrState.arr[idx];
      ptrState.arr[idx] = ret + 1;
      ptrState.lastChangedIdx = idx;
      note = '(*p)++：先解引用 a[' + idx + '] 返回旧值 ' + ret + '，再将 a[' + idx + '] 原地加 1 变为 ' + ptrState.arr[idx] + '，指针 p 仍指向 a[' + idx + ']。';
    } else if (expr === '*++p') {
      if (idx >= ptrState.arr.length - 1) {
        ptrState.warning = '安全防越界拦截：当前 p 已指向末元素 a[3]，执行 *++p 会先将 p 移至 a+4 再解引用导致越界 UB！请点击「重置状态」或改试 (*p)++ / ++*p。';
        return;
      }
      ptrState.pIdx = idx + 1;
      ret = ptrState.arr[ptrState.pIdx];
      ptrState.lastChangedIdx = ptrState.pIdx;
      note = '*++p 等价于 *(++p)：先将 p 后移指向 a[' + ptrState.pIdx + ']（地址 +4B），再解引用取出新位置的值 ' + ret + '。';
    } else if (expr === '++*p') {
      ptrState.arr[idx] = ptrState.arr[idx] + 1;
      ret = ptrState.arr[idx];
      ptrState.lastChangedIdx = idx;
      note = '++*p 等价于 ++(*p)：先解引用 a[' + idx + '] 并原地加 1 变为 ' + ret + '，返回自增后的新值 ' + ret + '，指针 p 仍指向 a[' + idx + ']。';
    }

    ptrState.stepCount += 1;
    ptrState.lastRet = ret;
    ptrState.lastNote = note;
    ptrState.history.unshift({
      step: ptrState.stepCount,
      expr: expr,
      ret: ret,
      pIdx: ptrState.pIdx,
      arrSnap: ptrState.arr.slice()
    });
    if (ptrState.history.length > 5) {
      ptrState.history = ptrState.history.slice(0, 5);
    }
  }

  function renderPtrLabInner() {
    var activeMeta = PTR_EXPRS[0];
    for (var i = 0; i < PTR_EXPRS.length; i += 1) {
      if (PTR_EXPRS[i].id === ptrState.selectedExpr) {
        activeMeta = PTR_EXPRS[i];
        break;
      }
    }

    var exprBtns = PTR_EXPRS.map(function (ex) {
      var active = ex.id === ptrState.selectedExpr;
      return '<button type="button" class="zhs-chip zhs-lab-expr-chip' + (active ? ' is-active' : '') + '" data-lab-action="ptr-select" data-expr="' + esc(ex.id) + '"><code>' + esc(ex.label) + '</code></button>';
    }).join('');

    var cellsHtml = ptrState.arr.map(function (val, idx) {
      var isPointed = idx === ptrState.pIdx;
      var isTouched = idx === ptrState.lastChangedIdx;
      var addrHex = '0x' + (0x1000 + idx * 4).toString(16).toUpperCase();
      return (
        '<div class="zhs-ptr-slot' + (isPointed ? ' is-pointed' : '') + (isTouched ? ' is-touched' : '') + '">' +
          '<div class="zhs-ptr-addr">' + addrHex + '</div>' +
          '<div class="zhs-ptr-val" data-ptr-cell="' + idx + '">' + val + '</div>' +
          '<div class="zhs-ptr-idx">a[' + idx + ']</div>' +
          '<div class="zhs-ptr-pin">' + (isPointed ? '<span class="zhs-ptr-arrow">▲ p (a+' + idx + ')</span>' : '&nbsp;') + '</div>' +
        '</div>'
      );
    }).join('');

    var histHtml = ptrState.history.length > 0
      ? '<div class="zhs-ptr-history">' +
          '<div class="zhs-lab-panel-title" style="margin-bottom:6px;">最近执行轨迹</div>' +
          ptrState.history.map(function (h) {
            return (
              '<div class="zhs-ptr-hist-row">' +
                '<span class="zhs-muted">#' + h.step + '</span>' +
                '<code class="zhs-inline-code">ret = ' + esc(h.expr) + '</code>' +
                '<span>ret = <strong>' + h.ret + '</strong></span>' +
                '<span class="zhs-muted">p → a[' + h.pIdx + '] · a={' + h.arrSnap.join(', ') + '}</span>' +
              '</div>'
            );
          }).join('') +
        '</div>'
      : '';

    return (
      '<div class="zhs-lab-head">' +
        '<div>' +
          '<span class="zhs-lab-kicker">交互微实验室 B · 第 8 章压轴考点</span>' +
          '<h3 class="zhs-lab-title">指针四大表达式单步步进演示器</h3>' +
        '</div>' +
        '<div class="zhs-lab-ptr-controls">' +
          '<button type="button" class="zhs-btn zhs-btn-primary zhs-btn-sm" data-lab-action="ptr-step">执行一步：' + esc(ptrState.selectedExpr) + '</button>' +
          '<button type="button" class="zhs-btn zhs-btn-outline zhs-btn-sm" data-lab-action="ptr-reset">重置状态</button>' +
        '</div>' +
      '</div>' +
      '<div class="zhs-lab-presets">' +
        '<span class="zhs-muted" style="font-size:12px;margin-right:4px;">切换表达式：</span>' +
        exprBtns +
        '<span class="zhs-weight-pill" style="margin-left:auto;">等价形式：<code>' + esc(activeMeta.equiv) + '</code></span>' +
      '</div>' +
      '<div class="zhs-ptr-stage">' +
        '<div class="zhs-ptr-array">' + cellsHtml + '</div>' +
        '<div class="zhs-lab-metrics" style="margin-top:14px;margin-bottom:0;">' +
          '<div class="zhs-lab-metric"><span class="zhs-lab-metric-val is-primary" data-ptr-ret="' + (ptrState.lastRet === null ? '' : ptrState.lastRet) + '">' + (ptrState.lastRet === null ? '—' : ptrState.lastRet) + '</span><span class="zhs-lab-metric-label">本步返回值 ret</span></div>' +
          '<div class="zhs-lab-metric"><span class="zhs-lab-metric-val" data-ptr-idx="' + ptrState.pIdx + '">a + ' + ptrState.pIdx + ' (&amp;a[' + ptrState.pIdx + '])</span><span class="zhs-lab-metric-label">当前指针 p 指向</span></div>' +
          '<div class="zhs-lab-metric"><span class="zhs-lab-metric-val is-success">' + ptrState.arr[ptrState.pIdx] + '</span><span class="zhs-lab-metric-label">当前 *p 的值</span></div>' +
          '<div class="zhs-lab-metric"><span class="zhs-lab-metric-val">' + ptrState.stepCount + ' 步</span><span class="zhs-lab-metric-label">已单步追踪</span></div>' +
        '</div>' +
      '</div>' +
      (ptrState.warning
        ? '<div class="zhs-pitfall-box" style="margin-top:12px;">' + esc(ptrState.warning) + '</div>'
        : '') +
      '<div class="zhs-ptr-explain">' +
        '<div><strong>优先级拆解：</strong>' + esc(ptrState.lastNote) + '</div>' +
        '<div class="zhs-muted" style="font-size:12.5px;margin-top:4px;">规则速记（' + esc(activeMeta.label) + '）：' + esc(activeMeta.rule) + '</div>' +
      '</div>' +
      histHtml
    );
  }

  // ==================== Public API & In-place Refresh ====================

  function renderLabForSection(sectionId) {
    if (sectionId === 'ch7-s2') {
      return '<section class="zhs-lab-card" data-lab-root="struct">' + renderStructLabInner() + '</section>';
    }
    if (sectionId === 'ch8-s2') {
      return '<section class="zhs-lab-card" data-lab-root="ptr">' + renderPtrLabInner() + '</section>';
    }
    return '';
  }

  function refreshLabDom(kind) {
    var root = document.querySelector('[data-lab-root="' + kind + '"]');
    if (!root) return;
    if (kind === 'struct') {
      root.innerHTML = renderStructLabInner();
    } else if (kind === 'ptr') {
      root.innerHTML = renderPtrLabInner();
    }
  }

  function handleAction(action, el) {
    if (action === 'struct-preset') {
      var pid = el.getAttribute('data-preset');
      for (var i = 0; i < STRUCT_PRESETS.length; i += 1) {
        if (STRUCT_PRESETS[i].id === pid) {
          structState.presetId = pid;
          structState.members = STRUCT_PRESETS[i].members.map(function (m) {
            return { type: m.type, name: m.name };
          });
          structState.nextNameIdx = structState.members.length;
          break;
        }
      }
      playClick();
      refreshLabDom('struct');
      return true;
    }
    if (action === 'struct-arch') {
      structState.archBits = Number(el.getAttribute('data-bits')) === 32 ? 32 : 64;
      playClick();
      refreshLabDom('struct');
      return true;
    }
    if (action === 'struct-add') {
      if (structState.members.length >= 10) return true;
      var t = el.getAttribute('data-type') || 'int';
      if (!TYPE_SPECS[t]) return true;
      var varName = 'm' + (structState.nextNameIdx + 1);
      structState.nextNameIdx += 1;
      structState.presetId = 'custom';
      structState.members.push({ type: t, name: varName });
      playClick();
      refreshLabDom('struct');
      return true;
    }
    if (action === 'struct-remove') {
      var rIdx = Number(el.getAttribute('data-idx'));
      if (rIdx >= 0 && rIdx < structState.members.length) {
        structState.members.splice(rIdx, 1);
        structState.presetId = 'custom';
      }
      playClick();
      refreshLabDom('struct');
      return true;
    }
    if (action === 'struct-move') {
      var mIdx = Number(el.getAttribute('data-idx'));
      var dir = Number(el.getAttribute('data-dir')) || 0;
      var target = mIdx + dir;
      if (mIdx >= 0 && mIdx < structState.members.length && target >= 0 && target < structState.members.length) {
        var tmp = structState.members[mIdx];
        structState.members[mIdx] = structState.members[target];
        structState.members[target] = tmp;
        structState.presetId = 'custom';
      }
      playClick();
      refreshLabDom('struct');
      return true;
    }
    if (action === 'ptr-select') {
      var expr = el.getAttribute('data-expr');
      if (expr) {
        ptrState.selectedExpr = expr;
        ptrState.warning = '';
      }
      playClick();
      refreshLabDom('ptr');
      return true;
    }
    if (action === 'ptr-step') {
      stepPtrLab();
      playClick();
      refreshLabDom('ptr');
      return true;
    }
    if (action === 'ptr-reset') {
      resetPtrLab();
      playClick();
      refreshLabDom('ptr');
      return true;
    }
    return false;
  }

  global.ZHS_LABS = {
    renderLabForSection: renderLabForSection,
    handleAction: handleAction,
    computeStructLayout: computeStructLayout
  };
})(window);
