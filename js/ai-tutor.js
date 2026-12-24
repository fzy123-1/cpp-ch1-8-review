/**
 * 新标准 C++ 第1~8章精讲与期末复习系统
 * js/ai-tutor.js — 划词即问 AI 解答助教（默认适配 Google Gemini OpenAI 兼容端点）
 *
 * 隐私说明：API Key 仅保存在独立的 localStorage key（cpp_ch18_njust_ai_cfg_v1），
 * 不会写入 ZHS_STORAGE 学习进度，导出备份 JSON 时绝不包含 API Key。
 */
(function () {
  'use strict';

  var CFG_KEY = 'cpp_ch18_njust_ai_cfg_v1';

  var PRESETS = {
    gemini: {
      id: 'gemini',
      name: 'Google Gemini（推荐）',
      baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai/',
      model: 'gemini-4-hydrogen',
      models: ['gemini-helium', 'gemini-4-hydrogen', 'gemini-3.5-flash-lite', 'gemini-3.8-flash'],
      needsKey: true,
      tip: '可在 Google AI Studio 免费申请 AIza... 密钥，或设置环境变量 GEMINI_API_KEY。'
    },
    deepseek: {
      id: 'deepseek',
      name: 'DeepSeek',
      baseUrl: 'https://api.deepseek.com/v1',
      model: 'deepseek-chat',
      models: ['deepseek-chat', 'deepseek-reasoner'],
      needsKey: true,
      tip: '使用 DeepSeek 开放平台 API Key，夜间与周末通常有半价优惠。'
    },
    dashscope: {
      id: 'dashscope',
      name: '阿里云百炼 (Qwen)',
      baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
      model: 'qwen-plus',
      models: ['qwen-plus', 'qwen-turbo', 'qwen-max'],
      needsKey: true,
      tip: '使用阿里云百炼 DashScope 兼容模式 API Key。'
    },
    ollama: {
      id: 'ollama',
      name: '本地 Ollama',
      baseUrl: 'http://127.0.0.1:11434/v1',
      model: 'qwen2.5-coder:7b',
      models: ['qwen2.5-coder:7b', 'qwen2.5:7b'],
      needsKey: false,
      tip: '本地离线模型无需 API Key；请确保 Ollama 服务已启动。'
    },
    custom: {
      id: 'custom',
      name: '自定义 OpenAI 兼容',
      baseUrl: '',
      model: '',
      models: [],
      needsKey: true,
      tip: '填入任意兼容 /chat/completions 的接口 Base URL、模型名与密钥。'
    }
  };

  var QUICK_PROMPTS = [
    { label: '逐行追踪变量', text: '请逐行追踪这段代码的执行过程，列出每一步关键变量（或指针指向）的变化。' },
    { label: '为什么我选错了', text: '请结合我当前的作答，指出我错在哪一步逻辑或概念上，以及正确的判断方法。' },
    { label: '拆解核心语法', text: '请结合《新标准 C++ 程序设计（第2版）》第1~8章范围，用通俗直观的方式拆解这里最核心的语法与易错点。' },
    { label: '出道同考点变式题', text: '请围绕当前核心考点，出一道南理工期末风格的变式题（仅限第1~8章，先不给答案）。' }
  ];

  var HL = window.ZHS_HIGHLIGHT || {
    escapeHtml: function (s) {
      return String(s === null || s === undefined ? '' : s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    },
    highlightCpp: function (c) {
      return '<div class="zhs-code-block"><pre>' + this.escapeHtml(c) + '</pre></div>';
    }
  };

  var state = {
    open: false,
    settingsOpen: false,
    config: loadConfig(),
    proxyAvailable: false,
    proxyVersion: 0,
    proxyStreaming: false,
    hasEnvGeminiKey: false,
    proxyChecked: false,
    dismissedModelTip: false,
    chatsByContextKey: {},
    currentCtxKey: 'global',
    quotedText: '',
    inputDraft: '',
    isLoading: false,
    loadingTimerId: null,
    loadingStartedAt: 0,
    abortCtrl: null,
    abortReason: '',
    pendingSelection: ''
  };

  var rootEl = null;
  var floatEl = null;
  var drawerEl = null;
  var backdropEl = null;
  var settingsModalEl = null;

  // ==================== Config Storage ====================

  function createDefaultConfig() {
    return {
      provider: 'gemini',
      baseUrl: PRESETS.gemini.baseUrl,
      model: PRESETS.gemini.model,
      apiKey: '',
      tutorMode: false,
      attachContext: true,
      autoFallback: true,
      reasoningEffort: 'low'
    };
  }

  function loadConfig() {
    var def = createDefaultConfig();
    try {
      var raw = window.localStorage.getItem(CFG_KEY);
      if (!raw) return def;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return def;
      var provider = PRESETS[parsed.provider] ? parsed.provider : 'gemini';
      var eff = parsed.reasoningEffort;
      if (eff !== 'low' && eff !== 'medium' && eff !== 'high') eff = 'low';
      return {
        provider: provider,
        baseUrl: typeof parsed.baseUrl === 'string' ? parsed.baseUrl : PRESETS[provider].baseUrl,
        model: typeof parsed.model === 'string' ? parsed.model : PRESETS[provider].model,
        apiKey: typeof parsed.apiKey === 'string' ? parsed.apiKey : '',
        tutorMode: Boolean(parsed.tutorMode),
        attachContext: parsed.attachContext !== false,
        autoFallback: parsed.autoFallback !== false,
        reasoningEffort: eff
      };
    } catch (e) {
      return def;
    }
  }

  function saveConfig(next) {
    state.config = Object.assign({}, state.config, next || {});
    try {
      window.localStorage.setItem(CFG_KEY, JSON.stringify(state.config));
    } catch (e) {
      // Ignore storage failures
    }
  }

  // ==================== Utilities ====================

  function esc(str) {
    return HL.escapeHtml(str);
  }

  function toast(msg, type) {
    if (window.ZHS_APP_CONTEXT && typeof window.ZHS_APP_CONTEXT.showToast === 'function') {
      window.ZHS_APP_CONTEXT.showToast(msg, type || 'info');
    }
  }

  function getAppContext() {
    if (window.ZHS_APP_CONTEXT && typeof window.ZHS_APP_CONTEXT.getCurrentContext === 'function') {
      return window.ZHS_APP_CONTEXT.getCurrentContext() || { view: 'hub', mode: 'hub', readOnlyReview: false, question: null, chapter: null };
    }
    return { view: 'hub', mode: 'hub', readOnlyReview: false, question: null, chapter: null };
  }

  function getContextKey(ctx) {
    if (ctx && ctx.question && ctx.question.id) {
      return 'q:' + ctx.question.id;
    }
    if (ctx && ctx.chapter && ctx.chapter.id) {
      return 'ch:' + ctx.chapter.id;
    }
    return 'global';
  }

  function getMessages(ctxKey) {
    var k = ctxKey || state.currentCtxKey;
    if (!state.chatsByContextKey[k]) {
      state.chatsByContextKey[k] = [];
    }
    return state.chatsByContextKey[k];
  }

  function buildChatEndpoint(baseUrl) {
    var u = String(baseUrl || '').trim().replace(/\/+$/, '');
    if (!u) return '';
    return /\/chat\/completions$/i.test(u) ? u : (u + '/chat/completions');
  }

  function isGeminiBaseUrl(url) {
    return /generativelanguage\.googleapis\.com/i.test(String(url || ''));
  }

  function hasEffectiveKey() {
    var preset = PRESETS[state.config.provider];
    if (preset && preset.needsKey === false) return true;
    if (state.config.apiKey && state.config.apiKey.trim().length > 0) return true;
    if (state.proxyAvailable && state.hasEnvGeminiKey && isGeminiBaseUrl(state.config.baseUrl)) return true;
    return false;
  }

  function isPublicStaticHost() {
    if (!window.location) return false;
    var proto = window.location.protocol;
    var host = window.location.hostname || '';
    return proto === 'https:' && !/^(localhost|127\.0\.0\.1|\[::1\])$/i.test(host);
  }

  function checkProxyHealth() {
    if ((window.location && window.location.protocol === 'file:') || isPublicStaticHost()) {
      state.proxyAvailable = false;
      state.hasEnvGeminiKey = false;
      state.proxyChecked = true;
      updateSettingsProxyBadge();
      return Promise.resolve(false);
    }
    return fetch('/api/health', { method: 'GET', cache: 'no-store' })
      .then(function (r) {
        if (!r.ok) throw new Error('status ' + r.status);
        return r.json();
      })
      .then(function (data) {
        state.proxyAvailable = Boolean(data && data.proxy);
        state.proxyVersion = Number(data && data.version) || 0;
        state.proxyStreaming = Boolean(data && data.streaming);
        state.hasEnvGeminiKey = Boolean(data && data.hasEnvGeminiKey);
        state.proxyChecked = true;
        updateSettingsProxyBadge();
        if (state.open && !state.isLoading) {
          renderDrawer();
        }
        return state.proxyAvailable;
      })
      .catch(function () {
        state.proxyAvailable = false;
        state.proxyVersion = 0;
        state.proxyStreaming = false;
        state.hasEnvGeminiKey = false;
        state.proxyChecked = true;
        updateSettingsProxyBadge();
        return false;
      });
  }

  // ==================== Markdown Renderer (Safe) ====================

  function formatInlineMd(rawText) {
    var escaped = esc(rawText);
    var tokens = [];
    escaped = escaped.replace(/`([^`\n]+)`/g, function (_, code) {
      var tok = '\u0000IC' + tokens.length + '\u0000';
      tokens.push('<code class="zhs-inline-code">' + code + '</code>');
      return tok;
    });
    escaped = escaped.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
    escaped = escaped.replace(/\*([^*\n]+)\*/g, '<em>$1</em>');
    escaped = escaped.replace(/\u0000IC(\d+)\u0000/g, function (_, idx) {
      return tokens[Number(idx)] || '';
    });
    return escaped;
  }

  function renderAiMarkdown(md) {
    if (!md) return '';
    var src = String(md).replace(/\r\n/g, '\n');
    var codeBlocks = [];
    src = src.replace(/```([a-zA-Z0-9_+\-]*)\n?([\s\S]*?)```/g, function (_, lang, code) {
      var normLang = (lang || '').toLowerCase();
      var cleaned = code.replace(/\n$/, '');
      var html;
      if (!normLang || normLang === 'cpp' || normLang === 'c++' || normLang === 'c' || normLang === 'cc' || normLang === 'cxx' || normLang === 'h') {
        html = HL.highlightCpp(cleaned);
      } else {
        html = '<pre class="zhs-ai-pre"><code>' + esc(cleaned) + '</code></pre>';
      }
      var token = '\u0000CB' + codeBlocks.length + '\u0000';
      codeBlocks.push(html);
      return '\n' + token + '\n';
    });

    var lines = src.split('\n');
    var out = [];
    var inUl = false;
    var inOl = false;

    function closeLists() {
      if (inUl) { out.push('</ul>'); inUl = false; }
      if (inOl) { out.push('</ol>'); inOl = false; }
    }

    for (var i = 0; i < lines.length; i += 1) {
      var line = lines[i];
      var trimmed = line.trim();

      if (!trimmed) {
        closeLists();
        continue;
      }

      var cbMatch = /^\u0000CB(\d+)\u0000$/.exec(trimmed);
      if (cbMatch) {
        closeLists();
        out.push(codeBlocks[Number(cbMatch[1])] || '');
        continue;
      }

      var hMatch = /^(#{1,4})\s+(.+)$/.exec(trimmed);
      if (hMatch) {
        closeLists();
        var level = Math.min(4, Math.max(2, hMatch[1].length + 1));
        out.push('<h' + level + ' class="zhs-ai-h">' + formatInlineMd(hMatch[2]) + '</h' + level + '>');
        continue;
      }

      var ulMatch = /^[-*•]\s+(.+)$/.exec(trimmed);
      if (ulMatch) {
        if (inOl) { out.push('</ol>'); inOl = false; }
        if (!inUl) { out.push('<ul class="zhs-ai-list">'); inUl = true; }
        out.push('<li>' + formatInlineMd(ulMatch[1]) + '</li>');
        continue;
      }

      var olMatch = /^\d+[.)、]\s+(.+)$/.exec(trimmed);
      if (olMatch) {
        if (inUl) { out.push('</ul>'); inUl = false; }
        if (!inOl) { out.push('<ol class="zhs-ai-list">'); inOl = true; }
        out.push('<li>' + formatInlineMd(olMatch[1]) + '</li>');
        continue;
      }

      var bqMatch = /^>\s*(.+)$/.exec(trimmed);
      if (bqMatch) {
        closeLists();
        out.push('<blockquote class="zhs-ai-quote">' + formatInlineMd(bqMatch[1]) + '</blockquote>');
        continue;
      }

      closeLists();
      out.push('<p class="zhs-ai-p">' + formatInlineMd(line) + '</p>');
    }
    closeLists();

    var joined = out.join('');
    joined = joined.replace(/\u0000CB(\d+)\u0000/g, function (_, idx) {
      return codeBlocks[Number(idx)] || '';
    });
    return joined;
  }

  // ==================== Prompt Construction ====================

  function formatUserAnswer(q, userAns) {
    if (!q) return '（无）';
    if (q.type === 'single') {
      return userAns ? String(userAns) : '（未作答）';
    }
    if (q.type === 'fill' || q.type === 'reading' || q.type === 'complete') {
      if (!Array.isArray(userAns) || userAns.every(function (v) { return !String(v || '').trim(); })) {
        return '（未作答）';
      }
      return userAns.map(function (v, i) {
        return '填空' + (i + 1) + ': ' + (String(v || '').trim() || '(空)');
      }).join(' | ');
    }
    if (q.type === 'coding') {
      return (typeof userAns === 'string' && userAns.trim()) ? ('```cpp\n' + userAns.trim() + '\n```') : '（未作答）';
    }
    return String(userAns || '（未作答）');
  }

  function formatOfficialAnswer(q) {
    if (!q) return '';
    if (q.type === 'single') return q.answer || '';
    if (q.type === 'fill' || q.type === 'reading' || q.type === 'complete') {
      return (q.blanks || []).map(function (b, i) {
        return '填空' + (i + 1) + ': ' + (b.accepted ? b.accepted[0] : '');
      }).join(' | ');
    }
    var refs = Array.isArray(q.referenceSolutions) && q.referenceSolutions.length > 0
      ? q.referenceSolutions
      : (Array.isArray(q.referenceAnswers) ? q.referenceAnswers : []);
    if (q.type === 'coding' && refs[0]) {
      return (refs[0].title || '参考解') + '\n```cpp\n' + (refs[0].code || '') + '\n```';
    }
    return '';
  }

  function buildSystemPrompt(ctx) {
    var inMockExam = Boolean(ctx && ctx.mode === 'exam' && !ctx.readOnlyReview);
    var lines = [
      '你是南京理工大学大一《程序设计基础(I)》——《新标准 C++ 程序设计（第2版）》（严悍、陆建峰、衷宜）第 1~8 章复习助教。',
      '回答要求：',
      '1. 全程使用简洁清晰的中文，直击考点与原理，不要客套或堆砌空话。',
      '2. 严格限定在教材第 1~8 章范围内讲解：第1章概述、第2章基本类型与变量、第3章运算符与表达式、第4章基本语句、第5章函数和编译预处理、第6章数组与字符串（含基础 vector/string）、第7章结构/枚举与联合体、第8章指针与引用（含动态内存、单向链表与基础 Lambda）。',
      '3. 【严格守界】：严禁超纲引入第 9 章及以后的面向对象特性（如 class 类与对象封装、构造/析构函数、继承、多态、虚函数、运算符重载等），也不要使用未学的高阶标准库或模板元编程。',
      '4. 涉及代码执行、补码位运算、宏展开、递归调用栈或指针运算时，务必先逐行验算准确再输出；使用 Markdown 代码块（```cpp）展示关键片段。'
    ];

    if (state.config.tutorMode) {
      lines.push('5. 【导师模式已开启】：不要直接剧透最终答案或整段完整解答！先指出用户思路/选中片段的关键点，再给出 1~2 个分层提示或引导问题，帮助用户自己推出结论（仅当用户明确要求“直接给完整答案”时再完整展开）。');
    } else {
      lines.push('5. 直接讲清原理、关键步骤和期末易错陷阱。');
    }

    if (inMockExam) {
      lines.push('6. 【当前为全真模拟考模式】：严禁直接剧透本题的最终选项、填空答案或完整代码！只允许解释 C++ 通用语法规则、运算符优先级或解题思路方向。');
    }

    if (state.config.attachContext && ctx && ctx.question) {
      var q = ctx.question;
      var typeNames = {
        single: '单选题',
        fill: '填空题',
        reading: '读程题',
        complete: '填程题',
        coding: '编程题'
      };
      lines.push('');
      lines.push('--- 当前题目上下文 ---');
      lines.push('题型：' + (typeNames[q.type] || q.type) + ' | 分值：' + q.score + '分 | 章节考点：' + (q.topic || '综合'));
      if (q.prompt) lines.push('题干：\n' + q.prompt);
      if (q.code) lines.push('题目代码：\n```cpp\n' + q.code + '\n```');
      if (q.type === 'single' && Array.isArray(q.options)) {
        lines.push('选项：\n' + q.options.map(function (o) { return o.key + '. ' + o.text; }).join('\n'));
      }
      if (q.type === 'coding') {
        if (q.inputFormat) lines.push('输入格式：' + q.inputFormat);
        if (q.outputFormat) lines.push('输出格式：' + q.outputFormat);
      }
      lines.push('用户当前作答：' + formatUserAnswer(q, ctx.userAnswer));
      if (ctx.result) {
        lines.push('判题结果：' + (ctx.result.isCorrect ? '正确' : (ctx.result.status === 'partial' ? '部分正确' : '有误')) +
          '（得分 ' + ctx.result.earnedScore + '/' + ctx.result.maxScore + '）');
      }

      if (!inMockExam) {
        lines.push('');
        lines.push('[后台核验参考，用于确保推导准确]');
        var ans = formatOfficialAnswer(q);
        if (ans) lines.push('参考答案：' + ans);
        if (q.explanation) lines.push('官方解析：' + q.explanation);
        if (q.pitfall) lines.push('易错陷阱：' + q.pitfall);
      }
    } else if (state.config.attachContext && ctx && ctx.chapter) {
      var ch = ctx.chapter;
      lines.push('');
      lines.push('--- 当前教材精讲章节上下文 ---');
      lines.push('章节：' + (ch.title || '') + (ch.subtitle ? (' · ' + ch.subtitle) : ''));
      if (ch.summary) lines.push('本章概述：' + ch.summary);
      if (Array.isArray(ch.objectives) && ch.objectives.length > 0) {
        lines.push('学习目标：' + ch.objectives.join('；'));
      }
    }

    return lines.join('\n');
  }

  // ==================== API Client ====================

  function callChatApi(messages, signal, overrideCfg) {
    var cfg = overrideCfg || state.config;
    var baseUrl = String(cfg.baseUrl || '').trim();
    var model = String(cfg.model || '').trim();
    var apiKey = String(cfg.apiKey || '').trim();

    if (!baseUrl) {
      return Promise.resolve({ ok: false, error: '请先在设置中填写 Base URL' });
    }
    if (!model) {
      return Promise.resolve({ ok: false, error: '请先在设置中填写模型名称' });
    }

    if (state.proxyAvailable) {
      return fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: signal,
        body: JSON.stringify({
          baseUrl: baseUrl,
          apiKey: apiKey,
          model: model,
          messages: messages,
          temperature: 0.3,
          autoFallback: cfg.autoFallback !== false,
          reasoningEffort: cfg.reasoningEffort || 'low'
        })
      })
        .then(function (r) { return r.json(); })
        .catch(function (err) {
          if (err && err.name === 'AbortError') {
            if (state.abortReason === 'timeout') {
              return { ok: false, status: 0, error: '请求超过 45 秒未响应，已自动停止。建议点击重试或切换更快模型。' };
            }
            return { ok: false, aborted: true, error: '已停止生成' };
          }
          return { ok: false, status: 0, error: '本地代理请求失败：' + (err ? err.message : '未知错误') };
        });
    }

    var endpoint = buildChatEndpoint(baseUrl);
    var headers = { 'Content-Type': 'application/json' };
    if (apiKey) headers['Authorization'] = 'Bearer ' + apiKey;

    return fetch(endpoint, {
      method: 'POST',
      headers: headers,
      signal: signal,
      body: JSON.stringify({
        model: model,
        messages: messages,
        temperature: 0.3
      })
    })
      .then(function (r) {
        return r.text().then(function (txt) {
          var data = null;
          try { data = JSON.parse(txt); } catch (e) { data = null; }
          if (!r.ok) {
            var msg = (data && data.error && (data.error.message || data.error)) || ('HTTP ' + r.status);
            return { ok: false, status: r.status, error: '接口返回错误（' + r.status + '）：' + msg };
          }
          var content = '';
          if (data && data.choices && data.choices[0] && data.choices[0].message) {
            var c = data.choices[0].message.content;
            if (typeof c === 'string') content = c;
            else if (Array.isArray(c)) content = c.map(function (p) { return (p && p.text) || ''; }).join('');
          }
          if (!content) {
            return { ok: false, error: '接口返回内容为空，请检查模型名和端点' };
          }
          return { ok: true, content: content, model: (data && data.model) || model };
        });
      })
      .catch(function (err) {
        if (err && err.name === 'AbortError') {
          return { ok: false, aborted: true, error: '已停止生成' };
        }
        return {
          ok: false,
          error: '浏览器直连失败（可能被 CORS 跨域拦截）。请双击 start_review.bat 通过本地代理启动网站。',
          detail: err ? err.message : ''
        };
      });
  }

  function callChatStream(messages, signal, handlers, overrideCfg) {
    var cfg = overrideCfg || state.config;
    var baseUrl = String(cfg.baseUrl || '').trim();
    var model = String(cfg.model || '').trim();
    var apiKey = String(cfg.apiKey || '').trim();
    var cb = handlers || {};

    return fetch('/api/chat/stream', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: signal,
      body: JSON.stringify({
        baseUrl: baseUrl,
        apiKey: apiKey,
        model: model,
        messages: messages,
        temperature: 0.3,
        autoFallback: cfg.autoFallback !== false,
        reasoningEffort: cfg.reasoningEffort || 'low'
      })
    }).then(function (res) {
      if (!res.ok) {
        return res.json().catch(function () { return { ok: false, status: res.status, error: '流式请求失败（HTTP ' + res.status + '）' }; }).then(function (errObj) {
          if (cb.onError) cb.onError(errObj);
        });
      }
      if (!res.body || typeof res.body.getReader !== 'function') {
        if (cb.onError) cb.onError({ ok: false, status: 0, error: '当前浏览器不支持流式读取' });
        return;
      }

      var reader = res.body.getReader();
      var decoder = new TextDecoder('utf-8');
      var buffer = '';
      var finished = false;

      function processBlock(block) {
        var lines = block.split(/\r?\n/);
        var eventName = 'message';
        var dataLines = [];
        for (var i = 0; i < lines.length; i += 1) {
          var ln = lines[i];
          if (!ln || ln.charAt(0) === ':') continue;
          if (ln.indexOf('event:') === 0) {
            eventName = ln.slice(6).trim();
          } else if (ln.indexOf('data:') === 0) {
            dataLines.push(ln.slice(5).trim());
          }
        }
        if (dataLines.length === 0) return;
        var parsed = null;
        try { parsed = JSON.parse(dataLines.join('\n')); } catch (e) { return; }
        if (eventName === 'status' && cb.onStatus) {
          cb.onStatus(parsed);
        } else if (eventName === 'delta' && cb.onDelta) {
          cb.onDelta(parsed);
        } else if (eventName === 'done') {
          finished = true;
          if (cb.onDone) cb.onDone(parsed);
        } else if (eventName === 'error') {
          finished = true;
          if (cb.onError) cb.onError(parsed);
        }
      }

      function pump() {
        return reader.read().then(function (step) {
          if (step.done) {
            if (buffer.trim()) {
              processBlock(buffer);
              buffer = '';
            }
            if (!finished && cb.onError) {
              cb.onError({ ok: false, status: 0, error: '流式连接意外中断，请点击重试' });
            }
            return;
          }
          buffer += decoder.decode(step.value, { stream: true });
          var sepIdx = buffer.indexOf('\n\n');
          while (sepIdx !== -1) {
            var block = buffer.slice(0, sepIdx);
            buffer = buffer.slice(sepIdx + 2);
            if (block.trim()) processBlock(block);
            sepIdx = buffer.indexOf('\n\n');
          }
          return pump();
        });
      }

      return pump();
    }).catch(function (err) {
      if (err && err.name === 'AbortError') {
        if (cb.onAbort) cb.onAbort();
        return;
      }
      if (cb.onError) {
        cb.onError({ ok: false, status: 0, error: '本地流式代理连接失败：' + (err ? err.message : '网络异常') });
      }
    });
  }

  function clearLoadingTimer() {
    if (state.loadingTimerId !== null) {
      clearInterval(state.loadingTimerId);
      state.loadingTimerId = null;
    }
  }

  function updateStreamDomStatus(text) {
    if (!drawerEl) return;
    var el = drawerEl.querySelector('.zhs-ai-stream-status');
    if (el) el.textContent = text;
  }

  function updateStreamDomBody(content) {
    if (!drawerEl) return;
    var el = drawerEl.querySelector('.zhs-ai-stream-body');
    if (el) {
      el.innerHTML = renderAiMarkdown(content) + '<span class="zhs-ai-stream-cursor" aria-hidden="true"></span>';
      scrollMessagesToBottom();
    }
  }

  // ==================== Sending Messages ====================

  function sendUserMessage(text, quoteOverride) {
    if (state.isLoading) return;
    var cleanText = String(text || '').trim();
    var quote = quoteOverride !== undefined ? String(quoteOverride || '').trim() : state.quotedText;
    if (!cleanText && !quote) return;

    var finalQuestion = cleanText || '请解释我选中的这段内容在 C++ 第1~8章中的含义与执行结果。';
    var ctx = getAppContext();
    var ctxKey = getContextKey(ctx);
    state.currentCtxKey = ctxKey;
    var msgs = getMessages(ctxKey);

    if (!hasEffectiveKey()) {
      msgs.push({ role: 'user', content: finalQuestion, quote: quote });
      msgs.push({
        role: 'assistant',
        content: '还没有配置可用的 API Key。请点击下方按钮打开 **AI 助教设置**，填入你的 Google Gemini（推荐，免费层可用）或其他 OpenAI 兼容密钥后即可直接提问。',
        error: true,
        needsConfig: true
      });
      state.quotedText = '';
      state.inputDraft = '';
      renderDrawer();
      return;
    }

    msgs.push({ role: 'user', content: finalQuestion, quote: quote });
    state.quotedText = '';
    state.inputDraft = '';
    state.isLoading = true;
    state.abortReason = '';

    var apiMessages = [{ role: 'system', content: buildSystemPrompt(ctx) }];
    var history = msgs.filter(function (m) { return !m.error && !m.streaming; }).slice(-10);
    history.forEach(function (m) {
      var content = m.content;
      if (m.role === 'user' && m.quote) {
        content = '我选中的内容/代码片段如下：\n```\n' + m.quote + '\n```\n\n我的问题：' + m.content;
      }
      apiMessages.push({ role: m.role, content: content });
    });

    var ctrl = new AbortController();
    state.abortCtrl = ctrl;

    if (state.proxyAvailable && state.proxyStreaming) {
      var baseStatus = '正在连接 ' + (state.config.model || '模型');
      var assistantMsg = {
        role: 'assistant',
        content: '',
        meta: '',
        streaming: true,
        statusText: baseStatus + '…'
      };
      msgs.push(assistantMsg);
      state.loadingStartedAt = Date.now();
      clearLoadingTimer();
      state.loadingTimerId = setInterval(function () {
        if (!state.isLoading || assistantMsg.content) {
          clearLoadingTimer();
          return;
        }
        var sec = Math.max(1, Math.floor((Date.now() - state.loadingStartedAt) / 1000));
        assistantMsg.statusText = baseStatus + '（' + sec + 's）…';
        updateStreamDomStatus(assistantMsg.statusText);
      }, 1000);

      var renderTimer = null;
      function scheduleStreamPaint() {
        if (renderTimer !== null) return;
        renderTimer = setTimeout(function () {
          renderTimer = null;
          updateStreamDomBody(assistantMsg.content);
        }, 50);
      }

      renderDrawer();
      scrollMessagesToBottom();

      callChatStream(apiMessages, ctrl.signal, {
        onStatus: function (ev) {
          if (ev && ev.switched) {
            baseStatus = (ev.requestedModel || '主模型') + ' 繁忙，正切换至 ' + (ev.model || '备用模型');
          } else if (ev && ev.model) {
            baseStatus = '正在连接 ' + ev.model;
          }
          var sec = Math.max(0, Math.floor((Date.now() - state.loadingStartedAt) / 1000));
          assistantMsg.statusText = baseStatus + (sec > 0 ? '（' + sec + 's）…' : '…');
          updateStreamDomStatus(assistantMsg.statusText);
        },
        onDelta: function (ev) {
          if (ev && ev.text) {
            if (!assistantMsg.content) {
              clearLoadingTimer();
            }
            assistantMsg.content += ev.text;
            scheduleStreamPaint();
          }
        },
        onDone: function (ev) {
          clearLoadingTimer();
          if (renderTimer !== null) {
            clearTimeout(renderTimer);
            renderTimer = null;
          }
          if (state.abortCtrl === ctrl) state.abortCtrl = null;
          state.isLoading = false;
          assistantMsg.streaming = false;

          var metaParts = [(ev && ev.model) || state.config.model];
          if (ev && ev.fallbackFrom) metaParts.push('已自动切换');
          if (ev && ev.firstTokenMs) metaParts.push('首字 ' + (ev.firstTokenMs / 1000).toFixed(1) + 's');
          if (ev && ev.partial) {
            assistantMsg.content += '\n\n> （连接中途断开，已保留已生成内容）';
            metaParts.push('部分内容');
          }
          assistantMsg.meta = metaParts.join(' · ');
          if (state.open) {
            renderDrawer();
            scrollMessagesToBottom();
          }
        },
        onAbort: function () {
          clearLoadingTimer();
          if (renderTimer !== null) {
            clearTimeout(renderTimer);
            renderTimer = null;
          }
          if (state.abortCtrl === ctrl) state.abortCtrl = null;
          state.isLoading = false;
          assistantMsg.streaming = false;
          if (!assistantMsg.content) {
            assistantMsg.content = '（已手动停止生成）';
            assistantMsg.error = true;
          } else {
            assistantMsg.meta = '已手动停止';
          }
          if (state.open) {
            renderDrawer();
            scrollMessagesToBottom();
          }
        },
        onError: function (res) {
          clearLoadingTimer();
          if (renderTimer !== null) {
            clearTimeout(renderTimer);
            renderTimer = null;
          }
          if (state.abortCtrl === ctrl) state.abortCtrl = null;
          state.isLoading = false;
          assistantMsg.streaming = false;

          if (assistantMsg.content) {
            assistantMsg.content += '\n\n> （流式中断，已保留已生成内容）';
            assistantMsg.meta = '部分内容';
          } else {
            var statusCode = res && res.status !== undefined ? Number(res.status) : 0;
            var isTransient = statusCode === 0 || statusCode === 503 || statusCode === 429 || statusCode === 500 || statusCode === 502 || statusCode === 504;
            var errMsg = (res && res.error) || '请求失败，请稍后重试。';
            if (res && res.detail) {
              errMsg += '\n\n> 详情：' + String(res.detail).slice(0, 300);
            }
            if (res && Array.isArray(res.triedModels) && res.triedModels.length > 0) {
              errMsg += '\n\n**已尝试模型：**\n' + res.triedModels.map(function (tm) {
                return '- `' + tm.model + '`：HTTP ' + tm.status + (tm.upstreamStatus ? ' ' + tm.upstreamStatus : '') + '，尝试 ' + tm.attempts + ' 次';
              }).join('\n');
            }
            assistantMsg.content = errMsg;
            assistantMsg.error = true;
            assistantMsg.canRetry = isTransient;
            assistantMsg.needsConfig = isTransient ? false : Boolean(res && (statusCode === 401 || statusCode === 403 || statusCode === 404));
          }
          if (state.open) {
            renderDrawer();
            scrollMessagesToBottom();
          }
        }
      });
      return;
    }

    var fallbackTimeout = setTimeout(function () {
      if (state.abortCtrl === ctrl) {
        state.abortReason = 'timeout';
        try { ctrl.abort(); } catch (e) {}
      }
    }, 45000);

    renderDrawer();
    scrollMessagesToBottom();

    callChatApi(apiMessages, ctrl.signal).then(function (res) {
      clearTimeout(fallbackTimeout);
      if (state.abortCtrl === ctrl) {
        state.abortCtrl = null;
      }
      state.isLoading = false;

      if (res && res.ok) {
        var metaText = res.model || state.config.model;
        if (res.fallbackFrom) {
          metaText += '（' + res.fallbackFrom + ' 繁忙，已自动切换）';
        }
        if (res.attempts && res.attempts > 1) {
          metaText += ' · 重试 ' + res.attempts + ' 次';
        }
        msgs.push({
          role: 'assistant',
          content: res.content,
          meta: metaText
        });
      } else if (res && res.aborted) {
        msgs.push({
          role: 'assistant',
          content: '（已手动停止生成）',
          error: true
        });
      } else {
        var statusCode = res && res.status !== undefined ? Number(res.status) : 0;
        var isTransient = statusCode === 0 || statusCode === 503 || statusCode === 429 || statusCode === 500 || statusCode === 502 || statusCode === 504;
        var errMsg = (res && res.error) || '请求失败，请稍后重试。';
        if (res && res.detail) {
          errMsg += '\n\n> 详情：' + String(res.detail).slice(0, 300);
        }
        if (res && Array.isArray(res.triedModels) && res.triedModels.length > 0) {
          errMsg += '\n\n**已尝试模型：**\n' + res.triedModels.map(function (tm) {
            return '- `' + tm.model + '`：HTTP ' + tm.status + (tm.upstreamStatus ? ' ' + tm.upstreamStatus : '') + '，尝试 ' + tm.attempts + ' 次';
          }).join('\n');
        }
        msgs.push({
          role: 'assistant',
          content: errMsg,
          error: true,
          canRetry: isTransient,
          needsConfig: isTransient ? false : Boolean(res && (statusCode === 401 || statusCode === 403 || statusCode === 404))
        });
      }

      if (state.open) {
        renderDrawer();
        scrollMessagesToBottom();
      }
    });
  }

  function stopGeneration() {
    clearLoadingTimer();
    if (state.abortCtrl) {
      state.abortReason = 'user';
      try { state.abortCtrl.abort(); } catch (e) {}
      state.abortCtrl = null;
    }
    state.isLoading = false;
    renderDrawer();
  }

  function scrollMessagesToBottom() {
    if (!drawerEl) return;
    var box = drawerEl.querySelector('.zhs-ai-messages');
    if (box) {
      box.scrollTop = box.scrollHeight;
    }
  }

  // ==================== DOM Mounting & Rendering ====================

  function ensureRoot() {
    if (rootEl) return;
    rootEl = document.getElementById('zhs-ai-root');
    if (!rootEl) {
      rootEl = document.createElement('div');
      rootEl.id = 'zhs-ai-root';
      document.body.appendChild(rootEl);
    }

    rootEl.innerHTML =
      '<div id="zhs-ai-float-btn" class="zhs-ai-float" hidden role="toolbar" aria-label="划词 AI 提问">' +
        '<button type="button" class="zhs-ai-float-btn is-primary" data-ai-action="float-explain">解释选中</button>' +
        '<span class="zhs-ai-float-sep"></span>' +
        '<button type="button" class="zhs-ai-float-btn" data-ai-action="float-quote">引用追问</button>' +
      '</div>' +
      '<div id="zhs-ai-backdrop" class="zhs-ai-backdrop" hidden></div>' +
      '<aside id="zhs-ai-drawer" class="zhs-ai-drawer" aria-label="AI 解答助教" aria-hidden="true"></aside>' +
      '<div id="zhs-ai-settings-root"></div>';

    floatEl = document.getElementById('zhs-ai-float-btn');
    backdropEl = document.getElementById('zhs-ai-backdrop');
    drawerEl = document.getElementById('zhs-ai-drawer');
    settingsModalEl = document.getElementById('zhs-ai-settings-root');

    bindGlobalEvents();
  }

  function renderDrawer() {
    ensureRoot();
    if (!drawerEl) return;

    drawerEl.classList.toggle('is-open', state.open);
    drawerEl.setAttribute('aria-hidden', state.open ? 'false' : 'true');
    if (backdropEl) {
      backdropEl.hidden = !state.open;
    }
    if (!state.open) return;

    var ctx = getAppContext();
    var ctxKey = getContextKey(ctx);
    state.currentCtxKey = ctxKey;
    var msgs = getMessages(ctxKey);
    var inMockExam = Boolean(ctx.mode === 'exam' && !ctx.readOnlyReview);

    var ctxStripHtml = '';
    if (ctx.question) {
      var q = ctx.question;
      ctxStripHtml =
        '<div class="zhs-ai-context-strip">' +
          '<div class="zhs-ai-context-info">' +
            '<span class="zhs-q-tag">' + esc(q.topic || '当前题目') + '</span>' +
            '<span class="zhs-ai-context-title">' + esc((q.prompt || '').replace(/\s+/g, ' ').slice(0, 38)) + '</span>' +
          '</div>' +
          '<label class="zhs-ai-mini-toggle" title="关闭后仅发送你的问题，不附带题目上下文">' +
            '<input type="checkbox" id="zhs-ai-attach-ctx"' + (state.config.attachContext ? ' checked' : '') + '>' +
            '<span>带入题境</span>' +
          '</label>' +
        '</div>' +
        (inMockExam ? '<div class="zhs-ai-exam-guard">模拟考防剧透已开启：AI 仅提示语法与思路，不透露最终答案。</div>' : '');
    } else if (ctx.chapter) {
      ctxStripHtml =
        '<div class="zhs-ai-context-strip">' +
          '<div class="zhs-ai-context-info">' +
            '<span class="zhs-q-tag">章节精讲</span>' +
            '<span class="zhs-ai-context-title">' + esc(ctx.chapter.title || '') + '</span>' +
          '</div>' +
          '<label class="zhs-ai-mini-toggle" title="关闭后仅发送你的问题，不附带本章精讲上下文">' +
            '<input type="checkbox" id="zhs-ai-attach-ctx"' + (state.config.attachContext ? ' checked' : '') + '>' +
            '<span>带入章节</span>' +
          '</label>' +
        '</div>';
    } else {
      ctxStripHtml =
        '<div class="zhs-ai-context-strip">' +
          '<span class="zhs-muted" style="font-size:12.5px;">打开章节精讲、任意题目或划选速查文字即可带入上下文提问</span>' +
        '</div>';
    }

    var configWarnHtml = '';
    if (!hasEffectiveKey()) {
      configWarnHtml =
        '<div class="zhs-ai-warn-bar">' +
          '<span>尚未配置 API Key（当前：' + esc(PRESETS[state.config.provider] ? PRESETS[state.config.provider].name : '自定义') + '）</span>' +
          '<button type="button" class="zhs-btn zhs-btn-primary zhs-btn-sm" data-ai-action="open-settings">去配置</button>' +
        '</div>';
    } else if (state.proxyChecked && !state.proxyAvailable && state.config.provider !== 'custom') {
      if (isPublicStaticHost()) {
        configWarnHtml =
          '<div class="zhs-ai-tip-bar">' +
            '<span>在线直连模式（适配手机与 GitHub Pages）：填入 Gemini / DeepSeek / 百炼 API Key 即可直接提问。</span>' +
          '</div>';
      } else {
        configWarnHtml =
          '<div class="zhs-ai-warn-bar">' +
            '<span>未检测到本地代理，直连可能触发跨域报错；建议双击 <code>start_review.bat</code> 启动。</span>' +
          '</div>';
      }
    } else if (state.proxyChecked && state.proxyAvailable && state.proxyVersion < 3) {
      configWarnHtml =
        '<div class="zhs-ai-tip-bar">' +
          '<span>当前运行的是旧版 <code>server.py</code>，请重新双击 <code>start_review.bat</code> 以启用流式加速。</span>' +
        '</div>';
    } else if (!state.dismissedModelTip && isGeminiBaseUrl(state.config.baseUrl) && state.config.model === 'gemini-3.8-flash') {
      configWarnHtml =
        '<div class="zhs-ai-tip-bar">' +
          '<span>当前 <code>gemini-3.8-flash</code> 较易拥堵，建议切换至更快的 <code>gemini-4-hydrogen</code>。</span>' +
          '<div class="zhs-ai-tip-bar-actions">' +
            '<button type="button" class="zhs-btn zhs-btn-primary zhs-btn-sm" data-ai-action="switch-fast-model">一键切换</button>' +
            '<button type="button" class="zhs-ai-quote-clear" data-ai-action="dismiss-model-tip" title="忽略提示">✕</button>' +
          '</div>' +
        '</div>';
    }

    var messagesHtml = '';
    if (msgs.length === 0) {
      messagesHtml =
        '<div class="zhs-ai-welcome">' +
          '<div class="zhs-ai-welcome-mark">C++</div>' +
          '<div style="font-weight:700;font-size:16px;margin-bottom:8px;">新标准 C++ 第1~8章助教</div>' +
          '<div class="zhs-muted" style="font-size:13px;line-height:1.7;">' +
            '在精讲卡片或题目中<strong>划选代码或概念</strong>点击「解释选中」，或点下方快捷按钮一键追问。<br>' +
            '严格紧扣教材第 1~8 章，绝不超纲。当前模型：<code>' + esc(state.config.model || '未设置') + '</code>' +
          '</div>' +
        '</div>';
    } else {
      messagesHtml = msgs.map(function (m, i) {
        if (m.role === 'user') {
          var quoteHtml = m.quote
            ? '<div class="zhs-ai-msg-quote"><pre>' + esc(m.quote.slice(0, 500)) + (m.quote.length > 500 ? '…' : '') + '</pre></div>'
            : '';
          return (
            '<div class="zhs-ai-msg is-user">' +
              '<div class="zhs-ai-bubble">' +
                quoteHtml +
                '<div>' + esc(m.content).replace(/\n/g, '<br>') + '</div>' +
              '</div>' +
            '</div>'
          );
        }

        if (m.streaming) {
          return (
            '<div class="zhs-ai-msg is-assistant">' +
              '<div class="zhs-ai-bubble">' +
                (m.content
                  ? '<div class="zhs-ai-md zhs-ai-stream-body">' + renderAiMarkdown(m.content) + '<span class="zhs-ai-stream-cursor" aria-hidden="true"></span></div>'
                  : '<div class="zhs-ai-loading"><span class="zhs-ai-dot"></span><span class="zhs-ai-dot"></span><span class="zhs-ai-dot"></span><span class="zhs-ai-stream-status" style="margin-left:6px;">' + esc(m.statusText || '正在连接模型…') + '</span></div>') +
              '</div>' +
            '</div>'
          );
        }

        var actionBtns = '';
        if (m.canRetry) {
          actionBtns += '<button type="button" class="zhs-btn zhs-btn-outline zhs-btn-sm" data-ai-action="retry-last">重试</button>';
        }
        if (m.needsConfig) {
          actionBtns += '<button type="button" class="zhs-btn zhs-btn-primary zhs-btn-sm" data-ai-action="open-settings">打开 API 设置</button>';
        }
        if (!m.error) {
          actionBtns +=
            '<button type="button" class="zhs-ai-msg-act" data-ai-action="copy-msg" data-idx="' + i + '">复制</button>' +
            (ctx.question ? '<button type="button" class="zhs-ai-msg-act" data-ai-action="save-note-msg" data-idx="' + i + '">存入本题笔记</button>' : '');
        }
        return (
          '<div class="zhs-ai-msg is-assistant' + (m.error ? ' is-error' : '') + '">' +
            '<div class="zhs-ai-bubble">' +
              '<div class="zhs-ai-md">' + renderAiMarkdown(m.content) + '</div>' +
              '<div class="zhs-ai-msg-foot">' +
                '<span class="zhs-ai-msg-meta">' + esc(m.meta || (m.error ? '提示' : '')) + '</span>' +
                '<div class="zhs-ai-msg-actions">' + actionBtns + '</div>' +
              '</div>' +
            '</div>' +
          '</div>'
        );
      }).join('');

      if (state.isLoading && !(msgs.length > 0 && msgs[msgs.length - 1].streaming)) {
        messagesHtml +=
          '<div class="zhs-ai-msg is-assistant">' +
            '<div class="zhs-ai-bubble zhs-ai-loading">' +
              '<span class="zhs-ai-dot"></span><span class="zhs-ai-dot"></span><span class="zhs-ai-dot"></span>' +
              '<span style="margin-left:6px;">正在思考并验算 C++ 逻辑…（服务繁忙时会自动重试/切换备用模型）</span>' +
            '</div>' +
          '</div>';
      }
    }

    var quickChipsHtml = QUICK_PROMPTS.map(function (qp, i) {
      return '<button type="button" class="zhs-chip zhs-ai-quick-chip" data-ai-action="quick-prompt" data-idx="' + i + '"' + (state.isLoading ? ' disabled' : '') + '>' + esc(qp.label) + '</button>';
    }).join('');

    var quoteChipHtml = state.quotedText
      ? '<div class="zhs-ai-quote-chip">' +
          '<span class="zhs-ai-quote-chip-text" title="' + esc(state.quotedText) + '">引用：' + esc(state.quotedText.replace(/\s+/g, ' ').slice(0, 72)) + (state.quotedText.length > 72 ? '…' : '') + '</span>' +
          '<button type="button" class="zhs-ai-quote-clear" data-ai-action="clear-quote" title="取消引用">✕</button>' +
        '</div>'
      : '';

    drawerEl.innerHTML =
      '<div class="zhs-ai-head">' +
        '<div class="zhs-ai-head-left">' +
          '<span class="zhs-ai-title">AI 解答助教</span>' +
          '<span class="zhs-ai-model-pill" title="当前模型">' + esc(state.config.model || '未配置') + '</span>' +
        '</div>' +
        '<div class="zhs-ai-head-actions">' +
          '<button type="button" class="zhs-btn zhs-btn-ghost zhs-btn-sm" data-ai-action="open-settings" title="API 设置">设置</button>' +
          '<button type="button" class="zhs-btn zhs-btn-ghost zhs-btn-sm" data-ai-action="clear-chat" title="清空当前对话">清空</button>' +
          '<button type="button" class="zhs-btn zhs-btn-ghost zhs-btn-sm" data-ai-action="close-drawer" title="关闭（Esc）">✕</button>' +
        '</div>' +
      '</div>' +
      ctxStripHtml +
      configWarnHtml +
      '<div class="zhs-ai-messages">' + messagesHtml + '</div>' +
      '<div class="zhs-ai-composer">' +
        '<div class="zhs-ai-quick-row">' + quickChipsHtml + '</div>' +
        quoteChipHtml +
        '<div class="zhs-ai-input-wrap">' +
          '<textarea id="zhs-ai-input" class="zhs-ai-input" rows="2" placeholder="输入你的疑问（Enter 发送，Shift+Enter 换行）…">' + esc(state.inputDraft) + '</textarea>' +
        '</div>' +
        '<div class="zhs-ai-composer-foot">' +
          '<label class="zhs-ai-tutor-toggle" title="开启后先引导提示、不直接剧透最终答案">' +
            '<input type="checkbox" id="zhs-ai-tutor-mode"' + (state.config.tutorMode ? ' checked' : '') + '>' +
            '<span>导师模式（不剧透）</span>' +
          '</label>' +
          '<div style="display:flex;gap:8px;">' +
            (state.isLoading
              ? '<button type="button" class="zhs-btn zhs-btn-danger zhs-btn-sm" data-ai-action="stop-gen">停止生成</button>'
              : '<button type="button" class="zhs-btn zhs-btn-primary zhs-btn-sm" data-ai-action="send">发送提问</button>') +
          '</div>' +
        '</div>' +
      '</div>';

    var inputEl = document.getElementById('zhs-ai-input');
    if (inputEl) {
      inputEl.addEventListener('input', function () {
        state.inputDraft = inputEl.value;
      });
      inputEl.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
          e.preventDefault();
          sendUserMessage(inputEl.value);
        }
      });
    }

    var attachEl = document.getElementById('zhs-ai-attach-ctx');
    if (attachEl) {
      attachEl.addEventListener('change', function () {
        saveConfig({ attachContext: attachEl.checked });
      });
    }

    var tutorEl = document.getElementById('zhs-ai-tutor-mode');
    if (tutorEl) {
      tutorEl.addEventListener('change', function () {
        saveConfig({ tutorMode: tutorEl.checked });
        toast(tutorEl.checked ? '已开启导师模式：先给提示不直接剧透' : '已关闭导师模式：直接给出完整解析', 'info');
      });
    }
  }

  // ==================== Settings Modal ====================

  function getProxyBadgeHtml() {
    if (!state.proxyChecked) {
      return '<span class="zhs-ai-proxy-badge">正在检测本地代理…</span>';
    }
    if (state.proxyAvailable) {
      var envTip = state.hasEnvGeminiKey ? '（已检测到环境变量 GEMINI_API_KEY，留空也可直接用）' : '';
      return '<span class="zhs-ai-proxy-badge is-ok">已连接本地无跨域代理 server.py ' + esc(envTip) + '</span>';
    }
    return '<span class="zhs-ai-proxy-badge is-warn">未通过 server.py 启动，直连可能受浏览器跨域限制（建议运行 start_review.bat）</span>';
  }

  function updateSettingsProxyBadge() {
    var el = document.getElementById('zhs-ai-proxy-status');
    if (el) {
      el.innerHTML = getProxyBadgeHtml();
    }
  }

  function openSettingsModal() {
    ensureRoot();
    state.settingsOpen = true;
    renderSettingsModal(state.config);
    checkProxyHealth();
  }

  function closeSettingsModal() {
    state.settingsOpen = false;
    if (settingsModalEl) settingsModalEl.innerHTML = '';
  }

  function renderSettingsModal(draft) {
    if (!settingsModalEl) return;
    var providerId = PRESETS[draft.provider] ? draft.provider : 'gemini';
    var preset = PRESETS[providerId];

    var presetChips = Object.keys(PRESETS).map(function (id) {
      var p = PRESETS[id];
      return '<button type="button" class="zhs-chip' + (id === providerId ? ' is-active' : '') + '" data-ai-preset="' + esc(id) + '">' + esc(p.name) + '</button>';
    }).join('');

    var modelChips = (preset.models || []).map(function (m) {
      return '<button type="button" class="zhs-chip' + (m === draft.model ? ' is-active' : '') + '" data-ai-model-pick="' + esc(m) + '">' + esc(m) + '</button>';
    }).join('');

    var effVal = draft.reasoningEffort || 'low';
    var effortChips = [
      { id: 'low', label: '快速响应（推荐）' },
      { id: 'medium', label: '均衡' },
      { id: 'high', label: '深度推理' }
    ].map(function (ef) {
      return '<button type="button" class="zhs-chip' + (ef.id === effVal ? ' is-active' : '') + '" data-ai-effort-pick="' + ef.id + '">' + ef.label + '</button>';
    }).join('');

    settingsModalEl.innerHTML =
      '<div class="zhs-modal-backdrop" id="zhs-ai-settings-backdrop">' +
        '<div class="zhs-modal" role="dialog" aria-modal="true" aria-label="AI 助教设置" style="max-width:580px;">' +
          '<div class="zhs-modal-head">' +
            '<h3 style="margin:0;font-size:17px;">AI 助教 API 设置</h3>' +
            '<button type="button" class="zhs-btn zhs-btn-ghost zhs-btn-sm" data-ai-action="close-settings">✕</button>' +
          '</div>' +
          '<div class="zhs-modal-body">' +
            '<div id="zhs-ai-proxy-status" style="margin-bottom:12px;">' + getProxyBadgeHtml() + '</div>' +
            '<div class="zhs-ai-field">' +
              '<label class="zhs-ai-label">服务商预设</label>' +
              '<div class="zhs-chip-row">' + presetChips + '</div>' +
              (preset.tip ? '<div class="zhs-muted" style="font-size:12px;margin-top:6px;">' + esc(preset.tip) + '</div>' : '') +
            '</div>' +
            '<div class="zhs-ai-field">' +
              '<label class="zhs-ai-label" for="zhs-ai-cfg-url">Base URL（OpenAI 兼容接口地址）</label>' +
              '<input id="zhs-ai-cfg-url" class="zhs-search-input" style="width:100%;" type="text" value="' + esc(draft.baseUrl) + '" placeholder="https://generativelanguage.googleapis.com/v1beta/openai/">' +
            '</div>' +
            '<div class="zhs-ai-field">' +
              '<label class="zhs-ai-label" for="zhs-ai-cfg-model">模型名称</label>' +
              '<input id="zhs-ai-cfg-model" class="zhs-search-input" style="width:100%;" type="text" value="' + esc(draft.model) + '" placeholder="gemini-4-hydrogen">' +
              (modelChips ? '<div class="zhs-chip-row" style="margin-top:8px;">' + modelChips + '</div>' : '') +
            '</div>' +
            '<div class="zhs-ai-field">' +
              '<label class="zhs-ai-label" for="zhs-ai-cfg-key">API Key' + (preset.needsKey === false ? '（本地 Ollama 可留空）' : '') + '</label>' +
              '<div style="display:flex;gap:8px;">' +
                '<input id="zhs-ai-cfg-key" class="zhs-search-input" style="flex:1;" type="password" autocomplete="off" value="' + esc(draft.apiKey) + '" placeholder="' + (preset.needsKey === false ? '可留空' : '粘贴你的 API Key（仅保存在本机浏览器）') + '">' +
                '<button type="button" class="zhs-btn zhs-btn-outline zhs-btn-sm" data-ai-action="toggle-key-vis">显示</button>' +
              '</div>' +
              '<div class="zhs-muted" style="font-size:12px;margin-top:6px;">密钥独立存于 <code>localStorage</code>（<code>' + CFG_KEY + '</code>），导出刷题进度 JSON 时不会包含密钥。</div>' +
            '</div>' +
            '<div class="zhs-ai-field">' +
              '<label class="zhs-ai-label">推理速度（Gemini 思考深度）</label>' +
              '<div class="zhs-chip-row">' + effortChips + '</div>' +
            '</div>' +
            '<div class="zhs-ai-field">' +
              '<label class="zhs-ai-tutor-toggle" style="font-size:13px;color:var(--zhs-text);">' +
                '<input type="checkbox" id="zhs-ai-cfg-fallback"' + (draft.autoFallback !== false ? ' checked' : '') + '>' +
                '<span>服务繁忙时自动切换备用模型（推荐）</span>' +
              '</label>' +
            '</div>' +
            '<div id="zhs-ai-test-result"></div>' +
          '</div>' +
          '<div class="zhs-modal-foot">' +
            '<button type="button" class="zhs-btn zhs-btn-outline" data-ai-action="test-settings">测试连接</button>' +
            '<button type="button" class="zhs-btn zhs-btn-outline" data-ai-action="diagnose-settings">一键诊断</button>' +
            '<div style="flex:1;"></div>' +
            '<button type="button" class="zhs-btn zhs-btn-ghost" data-ai-action="close-settings">取消</button>' +
            '<button type="button" class="zhs-btn zhs-btn-primary" data-ai-action="save-settings">保存配置</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    var currentDraft = Object.assign({}, draft);

    settingsModalEl.querySelectorAll('[data-ai-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pid = btn.getAttribute('data-ai-preset');
        var p = PRESETS[pid];
        if (!p) return;
        currentDraft.provider = pid;
        currentDraft.baseUrl = p.baseUrl;
        currentDraft.model = p.model;
        var keyInp = document.getElementById('zhs-ai-cfg-key');
        if (pid === state.config.provider) {
          currentDraft.apiKey = state.config.apiKey;
        } else if (keyInp) {
          currentDraft.apiKey = pid === 'ollama' ? '' : keyInp.value;
        }
        renderSettingsModal(currentDraft);
      });
    });

    settingsModalEl.querySelectorAll('[data-ai-model-pick]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var m = btn.getAttribute('data-ai-model-pick');
        var inp = document.getElementById('zhs-ai-cfg-model');
        if (inp) inp.value = m;
        currentDraft.model = m;
        settingsModalEl.querySelectorAll('[data-ai-model-pick]').forEach(function (x) {
          x.classList.toggle('is-active', x.getAttribute('data-ai-model-pick') === m);
        });
      });
    });

    settingsModalEl.querySelectorAll('[data-ai-effort-pick]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var ef = btn.getAttribute('data-ai-effort-pick');
        currentDraft.reasoningEffort = ef;
        settingsModalEl.querySelectorAll('[data-ai-effort-pick]').forEach(function (x) {
          x.classList.toggle('is-active', x.getAttribute('data-ai-effort-pick') === ef);
        });
      });
    });

    var backdrop = document.getElementById('zhs-ai-settings-backdrop');
    if (backdrop) {
      backdrop.addEventListener('click', function (e) {
        if (e.target === backdrop) closeSettingsModal();
      });
    }

    settingsModalEl._getDraft = function () {
      var u = document.getElementById('zhs-ai-cfg-url');
      var m = document.getElementById('zhs-ai-cfg-model');
      var k = document.getElementById('zhs-ai-cfg-key');
      var f = document.getElementById('zhs-ai-cfg-fallback');
      return {
        provider: currentDraft.provider,
        baseUrl: u ? u.value.trim() : currentDraft.baseUrl,
        model: m ? m.value.trim() : currentDraft.model,
        apiKey: k ? k.value.trim() : currentDraft.apiKey,
        autoFallback: f ? Boolean(f.checked) : (currentDraft.autoFallback !== false),
        reasoningEffort: currentDraft.reasoningEffort || 'low'
      };
    };
  }

  // ==================== Selection-to-Ask Popover ====================

  function hideFloat() {
    state.pendingSelection = '';
    if (floatEl) floatEl.hidden = true;
  }

  function isInsideAllowedSelectionArea(node) {
    var el = node && node.nodeType === 1 ? node : (node ? node.parentElement : null);
    if (!el) return false;
    if (el.closest('#zhs-ai-drawer') || el.closest('#zhs-ai-float-btn') || el.closest('#zhs-ai-settings-root')) {
      return false;
    }
    if (el.closest('input, textarea, select, button')) {
      return false;
    }
    return Boolean(
      el.closest('.zhs-question-card') ||
      el.closest('.zhs-study-card') ||
      el.closest('.zhs-study-hero') ||
      el.closest('.zhs-cheat-card') ||
      el.closest('.zhs-wrong-card') ||
      el.closest('.zhs-modal-body')
    );
  }

  function handleSelectionMouseUp() {
    if (!floatEl) return;
    setTimeout(function () {
      var sel = window.getSelection ? window.getSelection() : null;
      if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
        hideFloat();
        return;
      }
      var text = String(sel.toString() || '').trim();
      if (text.length < 2 || text.length > 1500) {
        hideFloat();
        return;
      }
      var range = sel.getRangeAt(0);
      if (!isInsideAllowedSelectionArea(range.commonAncestorContainer)) {
        hideFloat();
        return;
      }
      var rect = range.getBoundingClientRect();
      if (!rect || (rect.width === 0 && rect.height === 0)) {
        hideFloat();
        return;
      }

      state.pendingSelection = text;
      floatEl.hidden = false;

      var popW = floatEl.offsetWidth || 210;
      var popH = floatEl.offsetHeight || 36;
      var left = rect.left + (rect.width / 2) - (popW / 2);
      left = Math.max(10, Math.min(window.innerWidth - popW - 10, left));
      var top = rect.top - popH - 10;
      if (top < 64) {
        top = Math.min(window.innerHeight - popH - 10, rect.bottom + 10);
      }
      floatEl.style.left = Math.round(left) + 'px';
      floatEl.style.top = Math.round(top) + 'px';
    }, 10);
  }

  // ==================== Event Binding ====================

  function bindGlobalEvents() {
    document.addEventListener('mouseup', handleSelectionMouseUp);

    document.addEventListener('mousedown', function (e) {
      if (floatEl && !floatEl.hidden && !floatEl.contains(e.target)) {
        var sel = window.getSelection ? window.getSelection() : null;
        if (sel && sel.isCollapsed) hideFloat();
      }
    });

    window.addEventListener('scroll', function () {
      if (floatEl && !floatEl.hidden) hideFloat();
    }, true);

    if (backdropEl) {
      backdropEl.addEventListener('click', function () {
        closeDrawer();
      });
    }

    rootEl.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-ai-action]');
      if (!btn) return;
      var action = btn.getAttribute('data-ai-action');

      if (action === 'float-explain') {
        var txtExp = state.pendingSelection;
        hideFloat();
        if (txtExp) {
          openDrawer();
          sendUserMessage('请结合当前上下文，详细解释我选中的这段内容。', txtExp);
        }
        return;
      }
      if (action === 'float-quote') {
        var txtQ = state.pendingSelection;
        hideFloat();
        if (txtQ) {
          state.quotedText = txtQ;
          openDrawer();
          setTimeout(function () {
            var inp = document.getElementById('zhs-ai-input');
            if (inp) inp.focus();
          }, 50);
        }
        return;
      }
      if (action === 'close-drawer') {
        closeDrawer();
        return;
      }
      if (action === 'clear-chat') {
        state.chatsByContextKey[state.currentCtxKey] = [];
        renderDrawer();
        toast('已清空当前对话', 'info');
        return;
      }
      if (action === 'clear-quote') {
        state.quotedText = '';
        renderDrawer();
        return;
      }
      if (action === 'quick-prompt') {
        var qp = QUICK_PROMPTS[Number(btn.getAttribute('data-idx'))];
        if (qp) sendUserMessage(qp.text);
        return;
      }
      if (action === 'send') {
        var inpSend = document.getElementById('zhs-ai-input');
        sendUserMessage(inpSend ? inpSend.value : state.inputDraft);
        return;
      }
      if (action === 'stop-gen') {
        stopGeneration();
        return;
      }
      if (action === 'retry-last') {
        var curMsgs = getMessages();
        if (curMsgs.length > 0 && curMsgs[curMsgs.length - 1].error) {
          curMsgs.pop();
        }
        var lastUser = null;
        if (curMsgs.length > 0 && curMsgs[curMsgs.length - 1].role === 'user') {
          lastUser = curMsgs.pop();
        }
        if (lastUser) {
          sendUserMessage(lastUser.content, lastUser.quote || '');
        } else {
          renderDrawer();
        }
        return;
      }
      if (action === 'copy-msg') {
        var msgC = getMessages()[Number(btn.getAttribute('data-idx'))];
        if (msgC && msgC.content) copyText(msgC.content);
        return;
      }
      if (action === 'save-note-msg') {
        var msgN = getMessages()[Number(btn.getAttribute('data-idx'))];
        var ctxN = getAppContext();
        if (msgN && ctxN && ctxN.question && window.ZHS_STORAGE) {
          var qid = ctxN.question.id;
          var st = window.ZHS_STORAGE.getQuestionStat(qid);
          var existing = (st && st.note) ? st.note.trim() : '';
          var snippet = '【AI 助教】\n' + msgN.content.trim();
          var merged = existing ? (existing + '\n\n' + snippet) : snippet;
          window.ZHS_STORAGE.saveNote(qid, merged);
          if (window.ZHS_APP_CONTEXT && typeof window.ZHS_APP_CONTEXT.refreshNoteField === 'function') {
            window.ZHS_APP_CONTEXT.refreshNoteField(qid, merged);
          }
          toast('已追加到本题学习笔记', 'success');
        }
        return;
      }
      if (action === 'open-settings') {
        openSettingsModal();
        return;
      }
      if (action === 'close-settings') {
        closeSettingsModal();
        return;
      }
      if (action === 'toggle-key-vis') {
        var keyEl = document.getElementById('zhs-ai-cfg-key');
        if (keyEl) {
          var show = keyEl.type === 'password';
          keyEl.type = show ? 'text' : 'password';
          btn.textContent = show ? '隐藏' : '显示';
        }
        return;
      }
      if (action === 'save-settings') {
        if (!settingsModalEl || !settingsModalEl._getDraft) return;
        var nextCfg = settingsModalEl._getDraft();
        if (!nextCfg.baseUrl) {
          toast('请填写 Base URL', 'error');
          return;
        }
        if (!nextCfg.model) {
          toast('请填写模型名称', 'error');
          return;
        }
        saveConfig(nextCfg);
        closeSettingsModal();
        renderDrawer();
        toast('AI 助教配置已保存（仅存本机）', 'success');
        return;
      }
      if (action === 'switch-fast-model') {
        saveConfig({ model: 'gemini-4-hydrogen' });
        state.dismissedModelTip = false;
        renderDrawer();
        toast('已切换至更快的 gemini-4-hydrogen', 'success');
        return;
      }
      if (action === 'dismiss-model-tip') {
        state.dismissedModelTip = true;
        renderDrawer();
        return;
      }
      if (action === 'apply-recommended-model') {
        var recModel = btn.getAttribute('data-model');
        if (recModel) {
          saveConfig({ model: recModel });
          var mInp = document.getElementById('zhs-ai-cfg-model');
          if (mInp) mInp.value = recModel;
          renderDrawer();
          toast('已切换并保存最快可用模型：' + recModel, 'success');
        }
        return;
      }
      if (action === 'test-settings') {
        if (!settingsModalEl || !settingsModalEl._getDraft) return;
        var testCfg = Object.assign({}, settingsModalEl._getDraft(), { reasoningEffort: 'low' });
        var resBox = document.getElementById('zhs-ai-test-result');
        if (resBox) {
          resBox.innerHTML = '<div class="zhs-ai-test-msg">正在测试连接 <code>' + esc(testCfg.model || '') + '</code>…</div>';
        }
        btn.disabled = true;
        callChatApi(
          [{ role: 'user', content: '请只回复 OK 两个字母。' }],
          null,
          testCfg
        ).then(function (r) {
          btn.disabled = false;
          if (!resBox) return;
          if (r && r.ok) {
            var fbNote = r.fallbackFrom ? '（' + r.fallbackFrom + ' 繁忙，已自动切换）' : '';
            resBox.innerHTML = '<div class="zhs-ai-test-msg is-ok">连接成功 · 模型 <code>' + esc(r.model || testCfg.model) + '</code>' + esc(fbNote) + ' 回复：' + esc(String(r.content || '').slice(0, 40)) + '</div>';
          } else {
            resBox.innerHTML = '<div class="zhs-ai-test-msg is-err">连接失败：' + esc((r && r.error) || '未知错误') + (r && r.detail ? '<div style="margin-top:4px;font-size:12px;opacity:0.85;">' + esc(String(r.detail).slice(0, 260)) + '</div>' : '') + '</div>';
          }
        });
        return;
      }
      if (action === 'diagnose-settings') {
        if (!state.proxyAvailable) {
          toast('请先双击 start_review.bat 启动本地代理', 'error');
          return;
        }
        if (!settingsModalEl || !settingsModalEl._getDraft) return;
        var diagCfg = settingsModalEl._getDraft();
        var diagBox = document.getElementById('zhs-ai-test-result');
        if (diagBox) {
          diagBox.innerHTML = '<div class="zhs-ai-test-msg">正在诊断模型列表与各模型可用性，请稍候…</div>';
        }
        btn.disabled = true;
        var diagPayload = {
          baseUrl: diagCfg.baseUrl,
          apiKey: diagCfg.apiKey
        };
        if (!isGeminiBaseUrl(diagCfg.baseUrl) && diagCfg.model) {
          diagPayload.models = [diagCfg.model];
        }
        fetch('/api/diagnose', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(diagPayload)
        })
          .then(function (r) { return r.json(); })
          .then(function (data) {
            btn.disabled = false;
            if (!diagBox) return;
            if (!data || !data.ok) {
              diagBox.innerHTML = '<div class="zhs-ai-test-msg is-err">诊断失败：' + esc((data && data.error) || '未知错误') + '</div>';
              return;
            }
            var lm = data.listModels || {};
            var probes = Array.isArray(data.probes) ? data.probes : [];
            var summary = String(data.summary || '');
            var rowsHtml = probes.map(function (p) {
              var infoText = p.ok ? ('回复：' + (p.reply || 'OK')) : (p.message || '');
              return (
                '<tr>' +
                  '<td><code>' + esc(p.model || '') + '</code></td>' +
                  '<td style="text-align:center;font-weight:600;color:' + (p.ok ? 'var(--zhs-success)' : 'var(--zhs-danger)') + ';">' + (p.ok ? 'OK' : 'FAIL') + '</td>' +
                  '<td>' + esc(String(p.http)) + '</td>' +
                  '<td>' + esc(p.upstreamStatus || '-') + '</td>' +
                  '<td>' + esc(String(p.latencyMs)) + 'ms</td>' +
                  '<td>' + esc(infoText) + '</td>' +
                '</tr>'
              );
            }).join('');
            var listLine = '模型列表接口：HTTP ' + String(lm.http || 0) + '，共 ' + String(lm.count || 0) + ' 个模型' + (lm.error ? '（' + lm.error + '）' : '');
            var reportLines = [
              '【新标准 C++ AI 助教诊断报告】',
              'Base URL: ' + diagCfg.baseUrl,
              '结论: ' + summary,
              listLine
            ];
            probes.forEach(function (p) {
              reportLines.push(
                '- ' + p.model + ' | ' + (p.ok ? 'OK' : 'FAIL') +
                ' | HTTP ' + p.http +
                ' | ' + (p.upstreamStatus || '-') +
                ' | ' + p.latencyMs + 'ms | ' +
                (p.ok ? (p.reply || 'OK') : (p.message || ''))
              );
            });
            settingsModalEl._lastDiagText = reportLines.join('\n');

            var allOk = probes.length > 0 && probes.every(function (p) { return p.ok; });
            var recModel = data.recommendedModel || '';
            var recBtnHtml = (recModel && recModel !== diagCfg.model)
              ? '<button type="button" class="zhs-btn zhs-btn-primary zhs-btn-sm" data-ai-action="apply-recommended-model" data-model="' + esc(recModel) + '">切换为最快可用模型 ' + esc(recModel) + ' 并保存</button>'
              : '';
            diagBox.innerHTML =
              '<div class="zhs-ai-test-msg ' + (allOk ? 'is-ok' : '') + '">' +
                '<div style="font-weight:700;margin-bottom:8px;">' + esc(summary) + '</div>' +
                (rowsHtml
                  ? '<div class="zhs-ai-diag-wrap"><table class="zhs-ai-diag-table">' +
                      '<thead><tr><th>模型</th><th>结果</th><th>HTTP</th><th>上游状态</th><th>耗时</th><th>信息</th></tr></thead>' +
                      '<tbody>' + rowsHtml + '</tbody>' +
                    '</table></div>'
                  : '') +
                '<div class="zhs-muted" style="font-size:12px;margin-top:8px;">' + esc(listLine) + '</div>' +
                '<div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;">' +
                  recBtnHtml +
                  '<button type="button" class="zhs-btn zhs-btn-outline zhs-btn-sm" data-ai-action="copy-diag">复制诊断结果</button>' +
                '</div>' +
              '</div>';
          })
          .catch(function (err) {
            btn.disabled = false;
            if (diagBox) {
              diagBox.innerHTML = '<div class="zhs-ai-test-msg is-err">诊断请求失败：' + esc(err ? err.message : '网络错误') + '</div>';
            }
          });
        return;
      }
      if (action === 'copy-diag') {
        if (settingsModalEl && settingsModalEl._lastDiagText) {
          copyText(settingsModalEl._lastDiagText);
        }
        return;
      }
    });
  }

  function copyText(txt) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () {
        toast('已复制到剪贴板', 'success');
      }).catch(function () {
        fallbackCopy(txt);
      });
    } else {
      fallbackCopy(txt);
    }
  }

  function fallbackCopy(txt) {
    var ta = document.createElement('textarea');
    ta.value = txt;
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      toast('已复制到剪贴板', 'success');
    } catch (e) {
      toast('复制失败，请手动选中复制', 'error');
    }
    document.body.removeChild(ta);
  }

  // ==================== Public API ====================

  function openDrawer(quoteText) {
    ensureRoot();
    if (quoteText) state.quotedText = String(quoteText);
    state.open = true;
    hideFloat();
    renderDrawer();
    if (!state.proxyChecked) checkProxyHealth();
  }

  function closeDrawer() {
    state.open = false;
    hideFloat();
    if (drawerEl) {
      drawerEl.classList.remove('is-open');
      drawerEl.setAttribute('aria-hidden', 'true');
    }
    if (backdropEl) backdropEl.hidden = true;
  }

  function toggleDrawer() {
    if (state.open) closeDrawer();
    else openDrawer();
  }

  function onContextChange() {
    var ctx = getAppContext();
    var nextKey = getContextKey(ctx);
    if (nextKey !== state.currentCtxKey) {
      state.currentCtxKey = nextKey;
      state.quotedText = '';
    }
    if (state.open) {
      renderDrawer();
    }
  }

  function isOpen() {
    return state.open || state.settingsOpen;
  }

  function handleEscape() {
    if (state.settingsOpen) {
      closeSettingsModal();
      return true;
    }
    if (state.open) {
      closeDrawer();
      return true;
    }
    return false;
  }

  ensureRoot();
  checkProxyHealth();

  window.ZHS_AI_TUTOR = {
    openDrawer: openDrawer,
    closeDrawer: closeDrawer,
    toggleDrawer: toggleDrawer,
    openSettings: openSettingsModal,
    onContextChange: onContextChange,
    isOpen: isOpen,
    handleEscape: handleEscape,
    getConfigSummary: function () {
      return {
        provider: state.config.provider,
        baseUrl: state.config.baseUrl,
        model: state.config.model,
        hasKey: Boolean(state.config.apiKey),
        tutorMode: state.config.tutorMode
      };
    }
  };
})();
