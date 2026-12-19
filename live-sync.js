/*!
 * NextGen Lab — Zero-Paste Live Website Auto-Sync Client (live-sync.js)
 * Compatible with Nuxt/Vue SPA client-side routing (v-html) on ngl.bau.edu.bd.
 * Automatically keeps all 9 connected pages synchronized with live-pages.json.
 */
(function () {
  "use strict";
  if (window.__NGL_LIVE_SYNC_RUNNING__) {
    if (typeof window.__NGL_SYNC_REFRESH__ === "function") window.__NGL_SYNC_REFRESH__();
    return;
  }
  window.__NGL_LIVE_SYNC_RUNNING__ = true;

  var CACHE_KEY = "ngl_bau_live_pages_cache_v2";
  var CACHE_TTL_MS = 15000;
  var memoryPayload = null;
  var memoryTs = 0;
  var inFlight = false;
  var obsTimer = null;

  function detectBaseUrl() {
    var el = document.getElementById("ngl-live-sync-js");
    if (el && el.src) {
      var p = el.src.indexOf("live-sync.js");
      if (p !== -1) return el.src.slice(0, p);
    }
    var scripts = document.getElementsByTagName("script");
    for (var i = scripts.length - 1; i >= 0; i--) {
      var src = scripts[i].getAttribute("src") || "";
      var idx = src.indexOf("live-sync.js");
      if (idx !== -1) {
        return src.slice(0, idx);
      }
    }
    return "https://nextgen-rasel.github.io/nextgen-lab-admin/";
  }

  function findTargetNodes() {
    var raw = document.querySelectorAll("[data-ngl-page], [id^='ngl-live-root-']");
    var out = [];
    for (var i = 0; i < raw.length; i++) {
      var el = raw[i];
      if (el.closest && el.closest(".note-editable, [contenteditable='true']")) continue;
      out.push(el);
    }
    return out;
  }

  function resolvePageKey(el) {
    var k = el.getAttribute("data-ngl-page");
    if (k) return k;
    var id = el.id || "";
    return id.indexOf("ngl-live-root-") === 0 ? id.slice(14) : "";
  }

  function randomizeCardCovers(rootEl) {
    if (!rootEl || !rootEl.querySelectorAll) return;
    var grids = rootEl.querySelectorAll(".ngl-pgrid");
    for (var g = 0; g < grids.length; g++) {
      var bans = grids[g].querySelectorAll(".ngl-mban");
      if (!bans.length) continue;
      var pool = [];
      for (var k = 0; k < bans.length; k++) {
        if (k % 6 === 0) {
          var deck = [0, 1, 2, 3, 4, 5];
          for (var s = deck.length - 1; s > 0; s--) {
            var r = Math.floor(Math.random() * (s + 1));
            var tmp = deck[s]; deck[s] = deck[r]; deck[r] = tmp;
          }
          if (pool.length && deck[0] === pool[pool.length - 1]) {
            var sw = deck[0]; deck[0] = deck[5]; deck[5] = sw;
          }
          pool = pool.concat(deck);
        }
        bans[k].className = "ngl-mban ngl-cov-" + pool[k];
      }
    }
  }

  function applyPayload(payload) {
    if (!payload || typeof payload.pages !== "object") return;
    var nodes = findTargetNodes();
    var stamp = String(payload.publishedAt || "synced");
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var key = resolvePageKey(el);
      if (key && typeof payload.pages[key] === "string" && payload.pages[key].length > 20) {
        if (el.getAttribute("data-ngl-synced-at") !== stamp) {
          el.innerHTML = payload.pages[key];
          randomizeCardCovers(el);
          el.setAttribute("data-ngl-synced-at", stamp);
        }
      }
    }
  }

  function run(forceNetwork) {
    var nodes = findTargetNodes();
    if (!nodes.length) return;

    var now = Date.now();
    if (!forceNetwork && memoryPayload && (now - memoryTs < CACHE_TTL_MS)) {
      applyPayload(memoryPayload);
      return;
    }

    var isManualReload = false;
    try {
      var navEntries = window.performance && performance.getEntriesByType && performance.getEntriesByType("navigation");
      if (navEntries && navEntries[0] && navEntries[0].type === "reload") isManualReload = true;
    } catch (e) {}

    if (!forceNetwork && !isManualReload) {
      try {
        var cachedRaw = sessionStorage.getItem(CACHE_KEY);
        if (cachedRaw) {
          var cached = JSON.parse(cachedRaw);
          if (cached && cached.data && (now - (cached.ts || 0) < CACHE_TTL_MS)) {
            memoryPayload = cached.data;
            memoryTs = cached.ts;
            applyPayload(cached.data);
            return;
          }
        }
      } catch (e) {}
    }

    if (inFlight) return;
    inFlight = true;

    var base = detectBaseUrl();
    var bust = isManualReload || forceNetwork ? now : Math.floor(now / 15000);
    var url = base + "live-pages.json?v=" + bust;

    fetch(url, { method: "GET", cache: "no-store" })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        inFlight = false;
        memoryPayload = data;
        memoryTs = Date.now();
        try {
          sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ts: memoryTs, data: data }));
        } catch (e) {}
        applyPayload(data);
      })
      .catch(function () {
        inFlight = false;
        if (memoryPayload) {
          applyPayload(memoryPayload);
        } else {
          var fallbackNodes = findTargetNodes();
          for (var j = 0; j < fallbackNodes.length; j++) {
            randomizeCardCovers(fallbackNodes[j]);
          }
        }
      });
  }

  window.__NGL_SYNC_REFRESH__ = function () {
    run(false);
  };

  /* Watch Nuxt/Vue SPA client-side route transitions automatically */
  function startSpaObserver() {
    if (typeof MutationObserver === "undefined" || !document.body) return;
    var obs = new MutationObserver(function () {
      var unsynced = document.querySelector("[data-ngl-page]:not([data-ngl-synced-at])");
      if (!unsynced) return;
      if (unsynced.closest && unsynced.closest(".note-editable, [contenteditable='true']")) return;
      clearTimeout(obsTimer);
      obsTimer = setTimeout(function () { run(false); }, 30);
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      run(false);
      startSpaObserver();
    });
  } else {
    run(false);
    startSpaObserver();
  }
})();
