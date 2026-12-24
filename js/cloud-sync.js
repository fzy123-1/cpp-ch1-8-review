/**
 * 新标准 C++ 第1~8章精讲与期末复习系统
 * js/cloud-sync.js — 基于 GitHub Private Gist 的跨设备双向自动云同步
 *
 * 隐私说明：同步令牌仅保存在独立的 localStorage key（cpp_ch18_njust_sync_v1），
 * 仅需 GitHub `gist` 权限（无法访问任何代码仓库），导出学习进度 JSON 时绝不包含令牌。
 */
(function () {
  'use strict';

  var CFG_KEY = 'cpp_ch18_njust_sync_v1';
  var GIST_FILE = 'cpp_ch18_njust_sync.json';
  var GIST_DESC = 'NJUST C++ Ch.1-8 Review Progress (Private Cloud Sync)';
  var API_BASE = 'https://api.github.com';
  var DEBOUNCE_MS = 2500;
  var RESUME_COOLDOWN_MS = 20000;
  var KEEPALIVE_MAX_BYTES = 58000;

  var statusListeners = [];
  var mergeListeners = [];

  var runtime = {
    status: 'idle', // 'idle' | 'syncing' | 'synced' | 'error'
    lastError: '',
    inFlight: false,
    pendingResync: false,
    debounceTimer: null,
    dirtyForPagehide: false,
    initialized: false
  };

  function createDefaultConfig() {
    return {
      enabled: false,
      token: '',
      gistId: '',
      lastSyncAt: 0,
      lastError: ''
    };
  }

  function loadConfig() {
    var def = createDefaultConfig();
    try {
      var raw = window.localStorage.getItem(CFG_KEY);
      if (!raw) return def;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return def;
      return {
        enabled: Boolean(parsed.enabled),
        token: typeof parsed.token === 'string' ? parsed.token.trim() : '',
        gistId: typeof parsed.gistId === 'string' ? parsed.gistId.trim() : '',
        lastSyncAt: Number(parsed.lastSyncAt) || 0,
        lastError: typeof parsed.lastError === 'string' ? parsed.lastError : ''
      };
    } catch (e) {
      return def;
    }
  }

  function persistConfig(cfg) {
    var cleaned = {
      enabled: Boolean(cfg.enabled),
      token: typeof cfg.token === 'string' ? cfg.token.trim() : '',
      gistId: typeof cfg.gistId === 'string' ? cfg.gistId.trim() : '',
      lastSyncAt: Number(cfg.lastSyncAt) || 0,
      lastError: typeof cfg.lastError === 'string' ? cfg.lastError : ''
    };
    try {
      window.localStorage.setItem(CFG_KEY, JSON.stringify(cleaned));
    } catch (e) {
      // Ignore storage quota / privacy mode errors
    }
    return cleaned;
  }

  var config = loadConfig();

  function getConfig() {
    return Object.assign({}, config);
  }

  function getStatus() {
    var st = runtime.status;
    if (!config.enabled || !config.token) {
      st = 'idle';
    } else if (st === 'idle' && config.lastError) {
      st = 'error';
    } else if (st === 'idle' && config.lastSyncAt > 0) {
      st = 'synced';
    }
    return {
      enabled: Boolean(config.enabled && config.token),
      hasToken: Boolean(config.token),
      gistId: config.gistId || '',
      status: st,
      lastSyncAt: config.lastSyncAt || 0,
      lastError: runtime.lastError || config.lastError || '',
      inFlight: runtime.inFlight
    };
  }

  function onStatusChange(fn) {
    if (typeof fn === 'function' && statusListeners.indexOf(fn) === -1) {
      statusListeners.push(fn);
    }
  }

  function onDataMerged(fn) {
    if (typeof fn === 'function' && mergeListeners.indexOf(fn) === -1) {
      mergeListeners.push(fn);
    }
  }

  function emitStatus() {
    var snap = getStatus();
    for (var i = 0; i < statusListeners.length; i += 1) {
      try {
        statusListeners[i](snap);
      } catch (e) {
        // Ignore callback error
      }
    }
  }

  function emitMerged(info) {
    for (var i = 0; i < mergeListeners.length; i += 1) {
      try {
        mergeListeners[i](info || {});
      } catch (e) {
        // Ignore callback error
      }
    }
  }

  function setStatus(status, errMsg) {
    runtime.status = status;
    runtime.lastError = errMsg || '';
    config.lastError = errMsg || '';
    if (status === 'synced') {
      config.lastSyncAt = Date.now();
    }
    persistConfig(config);
    emitStatus();
  }

  function canonicalStringify(val) {
    if (val === null || val === undefined) return JSON.stringify(val);
    if (typeof val !== 'object') return JSON.stringify(val);
    if (Array.isArray(val)) {
      return '[' + val.map(canonicalStringify).join(',') + ']';
    }
    var keys = Object.keys(val).sort();
    var parts = [];
    for (var i = 0; i < keys.length; i += 1) {
      var k = keys[i];
      if (val[k] !== undefined) {
        parts.push(JSON.stringify(k) + ':' + canonicalStringify(val[k]));
      }
    }
    return '{' + parts.join(',') + '}';
  }

  function utf8ToBase64Url(str) {
    var bytes;
    if (typeof TextEncoder !== 'undefined') {
      bytes = new TextEncoder().encode(str);
    } else {
      var binStr = unescape(encodeURIComponent(str));
      bytes = new Uint8Array(binStr.length);
      for (var i = 0; i < binStr.length; i += 1) bytes[i] = binStr.charCodeAt(i);
    }
    var bin = '';
    for (var j = 0; j < bytes.length; j += 1) {
      bin += String.fromCharCode(bytes[j]);
    }
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function base64UrlToUtf8(b64url) {
    var b64 = String(b64url || '').replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4 !== 0) b64 += '=';
    var bin = atob(b64);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
    if (typeof TextDecoder !== 'undefined') {
      return new TextDecoder('utf-8').decode(bytes);
    }
    var s = '';
    for (var j = 0; j < bytes.length; j += 1) {
      s += '%' + ('00' + bytes[j].toString(16)).slice(-2);
    }
    return decodeURIComponent(s);
  }

  function friendlyHttpError(status, bodyText) {
    if (status === 401) return 'GitHub Token 无效或已过期（401），请重新生成带 gist 权限的 Token';
    if (status === 403) {
      var low = String(bodyText || '').toLowerCase();
      if (low.indexOf('rate limit') !== -1) return 'GitHub API 触发频率限制（403），请稍后再试';
      return 'Token 权限不足（403），请确认已勾选 gist 权限';
    }
    if (status === 404) return '未找到对应的云端私密 Gist（404），可清空 Gist ID 后重新同步自动创建';
    if (status >= 500) return 'GitHub 服务暂时异常（HTTP ' + status + '），请稍后重试';
    if (status === 0) return '网络连接失败，请检查网络或代理设置后重试';
    return '云同步请求失败（HTTP ' + status + '）';
  }

  function apiRequest(method, path, bodyObj, token) {
    var headers = {
      'Accept': 'application/vnd.github+json',
      'Authorization': 'Bearer ' + token
    };
    var init = {
      method: method,
      headers: headers,
      cache: 'no-store'
    };
    if (bodyObj !== undefined) {
      headers['Content-Type'] = 'application/json';
      init.body = JSON.stringify(bodyObj);
    }
    return fetch(API_BASE + path, init)
      .then(function (resp) {
        return resp.text().then(function (txt) {
          var data = null;
          if (txt) {
            try {
              data = JSON.parse(txt);
            } catch (e) {
              data = null;
            }
          }
          if (!resp.ok) {
            var err = new Error(friendlyHttpError(resp.status, txt));
            err.httpStatus = resp.status;
            throw err;
          }
          return data;
        });
      })
      .catch(function (err) {
        if (err && typeof err.httpStatus === 'number') throw err;
        var netErr = new Error(friendlyHttpError(0, err && err.message));
        netErr.httpStatus = 0;
        throw netErr;
      });
  }

  function findExistingGist(token) {
    return apiRequest('GET', '/gists?per_page=100', undefined, token).then(function (list) {
      if (!Array.isArray(list)) return null;
      for (var i = 0; i < list.length; i += 1) {
        var g = list[i];
        if (g && g.files && g.files[GIST_FILE] && g.id) {
          return g.id;
        }
      }
      return null;
    });
  }

  function createPrivateGist(token, exportedJson) {
    var files = {};
    files[GIST_FILE] = { content: exportedJson };
    return apiRequest(
      'POST',
      '/gists',
      {
        description: GIST_DESC,
        public: false,
        files: files
      },
      token
    ).then(function (created) {
      if (!created || !created.id) {
        throw new Error('创建云端私密 Gist 失败，请重试');
      }
      return created.id;
    });
  }

  function updatePrivateGist(token, gistId, exportedJson) {
    var files = {};
    files[GIST_FILE] = { content: exportedJson };
    return apiRequest('PATCH', '/gists/' + encodeURIComponent(gistId), { files: files }, token);
  }

  function readGistContent(token, gistId) {
    return apiRequest('GET', '/gists/' + encodeURIComponent(gistId), undefined, token).then(function (gist) {
      var file = gist && gist.files && gist.files[GIST_FILE];
      if (!file) {
        return null;
      }
      if (file.truncated && file.raw_url) {
        return fetch(file.raw_url, {
          method: 'GET',
          cache: 'no-store',
          headers: { 'Authorization': 'Bearer ' + token }
        }).then(function (r) {
          if (!r.ok) throw new Error(friendlyHttpError(r.status, 'raw_url'));
          return r.text();
        });
      }
      return typeof file.content === 'string' ? file.content : null;
    });
  }

  function ensureGistId(token) {
    if (config.gistId) {
      return Promise.resolve({ gistId: config.gistId, created: false });
    }
    return findExistingGist(token).then(function (foundId) {
      if (foundId) {
        config.gistId = foundId;
        persistConfig(config);
        return { gistId: foundId, created: false };
      }
      var exported = window.ZHS_STORAGE.exportJSON();
      return createPrivateGist(token, exported).then(function (newId) {
        config.gistId = newId;
        persistConfig(config);
        return { gistId: newId, created: true };
      });
    });
  }

  function clearDebounce() {
    if (runtime.debounceTimer) {
      clearTimeout(runtime.debounceTimer);
      runtime.debounceTimer = null;
    }
  }

  function syncNow(reason) {
    if (!config.enabled || !config.token || !window.ZHS_STORAGE) {
      return Promise.resolve({ ok: false, skipped: true });
    }
    if (runtime.inFlight) {
      runtime.pendingResync = true;
      return Promise.resolve({ ok: false, queued: true });
    }

    clearDebounce();
    runtime.dirtyForPagehide = false;
    runtime.inFlight = true;
    runtime.pendingResync = false;
    setStatus('syncing', '');

    var token = config.token;
    var STORAGE = window.ZHS_STORAGE;
    var mergedChanged = false;
    var pushed = false;

    return ensureGistId(token)
      .then(function (res) {
        var gistId = res.gistId;
        if (res.created) {
          pushed = true;
          return { gistId: gistId, done: true };
        }
        return readGistContent(token, gistId).then(function (remoteRaw) {
          var remoteDataCanonical = '';
          var remoteObj = null;
          if (remoteRaw && remoteRaw.trim()) {
            try {
              remoteObj = JSON.parse(remoteRaw);
              if (remoteObj && typeof remoteObj === 'object') {
                var rData = (remoteObj.data && typeof remoteObj.data === 'object') ? remoteObj.data : remoteObj;
                remoteDataCanonical = canonicalStringify(rData);
              }
            } catch (e) {
              remoteObj = null;
            }
          }

          var beforeLocal = canonicalStringify(STORAGE.getState());
          if (remoteObj) {
            STORAGE.importJSON(remoteObj, 'merge', { silent: true });
          }
          var afterLocal = canonicalStringify(STORAGE.getState());
          mergedChanged = (afterLocal !== beforeLocal);

          var needPush = !remoteObj || !remoteDataCanonical || (afterLocal !== remoteDataCanonical);
          if (needPush) {
            pushed = true;
            return updatePrivateGist(token, gistId, STORAGE.exportJSON()).then(function () {
              return { gistId: gistId, done: true };
            });
          }
          return { gistId: gistId, done: true };
        });
      })
      .then(function (info) {
        runtime.inFlight = false;
        setStatus('synced', '');
        if (mergedChanged) {
          emitMerged({ reason: reason || 'sync', pushed: pushed, gistId: info.gistId });
        }
        if (runtime.pendingResync) {
          runtime.pendingResync = false;
          setTimeout(function () {
            syncNow('resync');
          }, 250);
        }
        return {
          ok: true,
          gistId: info.gistId,
          mergedChanged: mergedChanged,
          pushed: pushed
        };
      })
      .catch(function (err) {
        runtime.inFlight = false;
        var msg = (err && err.message) ? String(err.message) : '云同步失败';
        if (err && err.httpStatus === 404 && config.gistId) {
          config.gistId = '';
          persistConfig(config);
        }
        setStatus('error', msg);
        return { ok: false, error: msg };
      });
  }

  function scheduleSync() {
    if (!config.enabled || !config.token) return;
    runtime.dirtyForPagehide = true;
    clearDebounce();
    runtime.debounceTimer = setTimeout(function () {
      runtime.debounceTimer = null;
      syncNow('change');
    }, DEBOUNCE_MS);
  }

  function handlePageHide() {
    if (!config.enabled || !config.token || !config.gistId || !runtime.dirtyForPagehide) return;
    if (!window.ZHS_STORAGE) return;
    try {
      var exported = window.ZHS_STORAGE.exportJSON();
      var files = {};
      files[GIST_FILE] = { content: exported };
      var body = JSON.stringify({ files: files });
      if (body.length < KEEPALIVE_MAX_BYTES) {
        runtime.dirtyForPagehide = false;
        fetch(API_BASE + '/gists/' + encodeURIComponent(config.gistId), {
          method: 'PATCH',
          headers: {
            'Accept': 'application/vnd.github+json',
            'Authorization': 'Bearer ' + config.token,
            'Content-Type': 'application/json'
          },
          body: body,
          keepalive: true
        }).catch(function () {
          // Best effort on pagehide
        });
      }
    } catch (e) {
      // Ignore unload errors
    }
  }

  function saveConfig(opts) {
    var o = opts || {};
    var nextToken = typeof o.token === 'string' ? o.token.trim() : config.token;
    var nextGist = typeof o.gistId === 'string' ? o.gistId.trim() : '';
    if (!nextToken) {
      return Promise.resolve({ ok: false, error: '请填入 GitHub Personal Access Token（勾选 gist 权限）' });
    }
    var changedGist = nextGist !== config.gistId;
    config.enabled = true;
    config.token = nextToken;
    config.gistId = nextGist;
    config.lastError = '';
    if (changedGist) {
      config.lastSyncAt = 0;
    }
    persistConfig(config);
    emitStatus();
    return syncNow('manual-save');
  }

  function disconnect() {
    clearDebounce();
    runtime.dirtyForPagehide = false;
    runtime.pendingResync = false;
    config = createDefaultConfig();
    persistConfig(config);
    runtime.status = 'idle';
    runtime.lastError = '';
    emitStatus();
    return getStatus();
  }

  function buildPairLink(baseUrl) {
    if (!config.token) return '';
    var target = String(baseUrl || '').trim();
    if (!target) {
      target = window.location.origin + window.location.pathname;
    }
    var hashIdx = target.indexOf('#');
    if (hashIdx !== -1) target = target.slice(0, hashIdx);
    var payload = JSON.stringify({ t: config.token, g: config.gistId || '' });
    return target + '#sync=' + utf8ToBase64Url(payload);
  }

  function parseHashPairing() {
    try {
      var hash = window.location.hash || '';
      var m = hash.match(/(?:^#|&)sync=([A-Za-z0-9\-_]+)/);
      if (!m || !m[1]) return false;
      var decoded = base64UrlToUtf8(m[1]);
      var obj = JSON.parse(decoded);
      if (!obj || typeof obj !== 'object' || typeof obj.t !== 'string' || !obj.t.trim()) {
        return false;
      }
      config.enabled = true;
      config.token = obj.t.trim();
      config.gistId = typeof obj.g === 'string' ? obj.g.trim() : '';
      config.lastSyncAt = 0;
      config.lastError = '';
      persistConfig(config);
      if (window.history && typeof window.history.replaceState === 'function') {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
      return true;
    } catch (e) {
      return false;
    }
  }

  function init() {
    if (runtime.initialized) return;
    runtime.initialized = true;

    if (window.ZHS_STORAGE && typeof window.ZHS_STORAGE.onChange === 'function') {
      window.ZHS_STORAGE.onChange(function () {
        scheduleSync();
      });
    }

    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible' && config.enabled && config.token) {
        if (Date.now() - (config.lastSyncAt || 0) > RESUME_COOLDOWN_MS) {
          syncNow('resume');
        }
      }
    });

    window.addEventListener('pagehide', handlePageHide);

    var pairedFromHash = parseHashPairing();
    emitStatus();

    if (pairedFromHash) {
      syncNow('pair');
      return { paired: true };
    }
    if (config.enabled && config.token) {
      setTimeout(function () {
        syncNow('boot');
      }, 400);
    }
    return { paired: false };
  }

  window.ZHS_CLOUD_SYNC = {
    CFG_KEY: CFG_KEY,
    GIST_FILE: GIST_FILE,
    getConfig: getConfig,
    getStatus: getStatus,
    saveConfig: saveConfig,
    disconnect: disconnect,
    syncNow: syncNow,
    buildPairLink: buildPairLink,
    onStatusChange: onStatusChange,
    onDataMerged: onDataMerged,
    init: init
  };
})();
