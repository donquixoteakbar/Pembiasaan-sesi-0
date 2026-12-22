/*!
 * HeaderAssetCache (v1.0.0)
 * Cache aset header animasi sekali unduh ke IndexedDB (aman fallback di file://).
 */
(function (global) {
  'use strict';

  var DB_NAME = 'dafa_header_anim_cache_v1';
  var STORE = 'assets';
  var DB_VER = 1;
  var dbPromise = null;
  var objectUrlMap = {};

  function canUseIndexedDB() {
    try {
      return typeof indexedDB !== 'undefined' &&
        location.protocol !== 'file:' &&
        typeof fetch === 'function' &&
        typeof URL !== 'undefined' &&
        typeof URL.createObjectURL === 'function';
    } catch (_) {
      return false;
    }
  }

  function openDb() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise(function (resolve, reject) {
      var req = indexedDB.open(DB_NAME, DB_VER);
      req.onupgradeneeded = function (e) {
        var db = e.target.result;
        if (!db.objectStoreNames.contains(STORE)) {
          db.createObjectStore(STORE, { keyPath: 'key' });
        }
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
    return dbPromise;
  }

  function idbGet(key) {
    return openDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(STORE, 'readonly');
        var req = tx.objectStore(STORE).get(key);
        req.onsuccess = function () { resolve(req.result || null); };
        req.onerror = function () { reject(req.error); };
      });
    });
  }

  function idbPut(record) {
    return openDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(STORE, 'readwrite');
        var req = tx.objectStore(STORE).put(record);
        req.onsuccess = function () { resolve(true); };
        req.onerror = function () { reject(req.error); };
      });
    });
  }

  function idbDeleteByPrefix(prefix) {
    return openDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(STORE, 'readwrite');
        var store = tx.objectStore(STORE);
        var req = store.openCursor();
        req.onsuccess = function (e) {
          var cursor = e.target.result;
          if (cursor) {
            if (typeof cursor.key === 'string' && cursor.key.indexOf(prefix) === 0) {
              cursor.delete();
            }
            cursor.continue();
          } else {
            resolve(true);
          }
        };
        req.onerror = function () { reject(req.error); };
      });
    });
  }

  function normalizeBase(basePath) {
    if (!basePath) return './';
    return basePath.charAt(basePath.length - 1) === '/' ? basePath : basePath + '/';
  }

  /**
   * Memuat daftar aset lewat IndexedDB.
   * @param {Object} opts { themeId, version, basePath, assets: ['bg.jpg', ...], onProgress(info) }
   * @returns {Promise<{ urls: Object, fromCache: boolean, downloaded: number, cached: number, mode: string }>}
   */
  function loadThemeAssets(opts) {
    var themeId = opts.themeId || 'default';
    var version = opts.version || '1.0.0';
    var base = normalizeBase(opts.basePath);
    var files = opts.assets || [];
    var onProgress = typeof opts.onProgress === 'function' ? opts.onProgress : function () {};

    var urls = {};
    if (!canUseIndexedDB()) {
      for (var i = 0; i < files.length; i++) {
        urls[files[i]] = base + files[i];
      }
      onProgress({ done: files.length, total: files.length, cached: 0, downloaded: 0, mode: 'direct' });
      return Promise.resolve({ urls: urls, fromCache: false, downloaded: 0, cached: 0, mode: 'direct' });
    }

    var cachedCount = 0;
    var downloadedCount = 0;
    var doneCount = 0;

    return Promise.all(files.map(function (file) {
      var key = themeId + '::' + file;
      var fullUrl = base + file;
      return idbGet(key).then(function (rec) {
        if (rec && rec.version === version && rec.blob) {
          var existing = objectUrlMap[key];
          if (!existing) {
            existing = URL.createObjectURL(rec.blob);
            objectUrlMap[key] = existing;
          }
          urls[file] = existing;
          cachedCount++;
          doneCount++;
          onProgress({ done: doneCount, total: files.length, cached: cachedCount, downloaded: downloadedCount, file: file, mode: 'idb' });
          return;
        }
        return fetch(fullUrl, { cache: 'no-cache' })
          .then(function (res) {
            if (!res.ok) throw new Error('HTTP ' + res.status);
            return res.blob();
          })
          .then(function (blob) {
            var objUrl = URL.createObjectURL(blob);
            if (objectUrlMap[key]) {
              try { URL.revokeObjectURL(objectUrlMap[key]); } catch (_) {}
            }
            objectUrlMap[key] = objUrl;
            urls[file] = objUrl;
            downloadedCount++;
            return idbPut({
              key: key,
              themeId: themeId,
              version: version,
              file: file,
              size: blob.size,
              savedAt: Date.now(),
              blob: blob
            }).catch(function () {});
          })
          .then(function () {
            doneCount++;
            onProgress({ done: doneCount, total: files.length, cached: cachedCount, downloaded: downloadedCount, file: file, mode: 'idb' });
          })
          .catch(function () {
            urls[file] = fullUrl;
            doneCount++;
            onProgress({ done: doneCount, total: files.length, cached: cachedCount, downloaded: downloadedCount, file: file, mode: 'fallback' });
          });
      }).catch(function () {
        urls[file] = fullUrl;
        doneCount++;
      });
    })).then(function () {
      return {
        urls: urls,
        fromCache: downloadedCount === 0 && cachedCount > 0,
        downloaded: downloadedCount,
        cached: cachedCount,
        mode: 'idb'
      };
    });
  }

  function clearThemeCache(themeId) {
    if (!canUseIndexedDB()) return Promise.resolve(false);
    var prefix = (themeId || '') + '::';
    Object.keys(objectUrlMap).forEach(function (k) {
      if (k.indexOf(prefix) === 0) {
        try { URL.revokeObjectURL(objectUrlMap[k]); } catch (_) {}
        delete objectUrlMap[k];
      }
    });
    return idbDeleteByPrefix(prefix);
  }

  global.HeaderAssetCache = {
    loadThemeAssets: loadThemeAssets,
    clearThemeCache: clearThemeCache,
    isSupported: canUseIndexedDB
  };
})(window);
