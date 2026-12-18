/*!
 * NextGen Lab — Zero-Paste Live Website Auto-Sync Client (live-sync.js)
 * Automatically keeps all 9 connected pages on ngl.bau.edu.bd synchronized
 * with the latest published live-pages.json on GitHub Pages.
 */
(function () {
  "use strict";
  if (window.__NGL_LIVE_SYNC_RUNNING__) return;
  window.__NGL_LIVE_SYNC_RUNNING__ = true;

  var CACHE_KEY = "ngl_bau_live_pages_cache_v1";
  var CACHE_TTL_MS = 45000;

  function detectBaseUrl() {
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
    var nodes = document.querySelectorAll("[data-ngl-page]");
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      /* Never mutate inside BAU Admin Summernote rich-text editor */
      if (el.closest && el.closest(".note-editable, [contenteditable='true']")) continue;
      var key = el.getAttribute("data-ngl-page");
      if (key && typeof payload.pages[key] === "string" && payload.pages[key].length > 20) {
        if (el.innerHTML !== payload.pages[key]) {
          el.innerHTML = payload.pages[key];
        }
        randomizeCardCovers(el);
        el.setAttribute("data-ngl-synced-at", String(payload.publishedAt || ""));
      }
    }
  }

  function run() {
    var nodes = document.querySelectorAll("[data-ngl-page]");
    if (!nodes.length) return;

    var activeTargets = 0;
    for (var i = 0; i < nodes.length; i++) {
      if (!(nodes[i].closest && nodes[i].closest(".note-editable, [contenteditable='true']"))) {
        activeTargets++;
      }
    }
    if (!activeTargets) return;

    var isManualReload = false;
    try {
      var navEntries = window.performance && performance.getEntriesByType && performance.getEntriesByType("navigation");
      if (navEntries && navEntries[0] && navEntries[0].type === "reload") isManualReload = true;
    } catch (e) {}

    if (!isManualReload) {
      try {
        var cachedRaw = sessionStorage.getItem(CACHE_KEY);
        if (cachedRaw) {
          var cached = JSON.parse(cachedRaw);
          if (cached && cached.data && (Date.now() - (cached.ts || 0) < CACHE_TTL_MS)) {
            applyPayload(cached.data);
            return;
          }
        }
      } catch (e) {}
    }

    var base = detectBaseUrl();
    var bust = isManualReload ? Date.now() : Math.floor(Date.now() / 45000);
    var url = base + "live-pages.json?v=" + bust;

    fetch(url, { method: "GET", cache: "no-store" })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        try {
          sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data: data }));
        } catch (e) {}
        applyPayload(data);
      })
      .catch(function () {
        /* Silently retain embedded static fallback HTML if offline, while still randomizing card covers */
        for (var j = 0; j < nodes.length; j++) {
          if (!(nodes[j].closest && nodes[j].closest(".note-editable, [contenteditable='true']"))) {
            randomizeCardCovers(nodes[j]);
          }
        }
      });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run);
  } else {
    run();
  }
})();
