/*!
 * NextGen Studio — Enterprise Admin Application Controller (studio-app.js)
 * Connects NGLGen, NGLCloud, NGLCropper, and NGLImport into a unified 3-zone workspace.
 */
(function (window, document) {
  "use strict";

  var Gen = window.NGLGen;
  var Cloud = window.NGLCloud;
  var Cropper = window.NGLCropper;
  var Imp = window.NGLImport;
  var esc = Gen.esc;

  /* ==========================================================================
     1. APPLICATION STATE & METADATA
     ========================================================================== */
  var state = Cloud.loadLocalState();
  var activeView = "overview";
  var viewMode = "editor"; // "editor" | "split" | "preview" | "code"
  var previewDevice = "desktop"; // "desktop" | "mobile"

  var filters = {
    students: "all",
    alumni: "all",
    publications: "all",
    projects: "all"
  };

  var pubYearFilter = "all";
  var pubQuickAdding = false;
  var applicantBulkCohort = "auto";

  var searches = {
    students: "",
    alumni: "",
    publications: "",
    projects: "",
    applicants: ""
  };

  /* Form Applicants Analytics & Onboarding State */
  var applicantSubTab = "pending";   // "pending" | "analytics" | "selected" | "archived"
  var applicantLevelFilter = "all";  // "all" | "ug3" | "ug4" | "ms" | "phd"
  var applicantYearFilter = "all";   // "all" | "2026" | ...
  var applicantStatusFilter = "pending";
  var applicantSort = "newest";      // "newest" | "cgpa"
  var applicantHighCgpaOnly = false; // Quick filter: CGPA >= 3.50
  var showSheetSettings = false;
  var sheetAutoFetched = false;
  var sheetFetching = false;
  var isSampleApplicantsMode = false;

  var selectedRows = {};
  var loadedApplicants = [];
  var applicantTargetOverrides = {};
  var applicantPhotoOverrides = {};
  var applicantDriveThumbCache = {};
  var applicantFullDriveCache = {};
  var applicantThumbFailedMap = {};
  var thumbPumpRunning = false;
  var batchThumbsUnsupported = false;
  var APPLICANT_THUMB_STORAGE_KEY = "ngl_applicant_thumbs_cache_v1";

  (function loadPersistedApplicantThumbs() {
    try {
      var raw = localStorage.getItem(APPLICANT_THUMB_STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          applicantDriveThumbCache = parsed;
        }
      }
    } catch (e) {}
  })();

  function persistApplicantThumbs() {
    try {
      var keys = Object.keys(applicantDriveThumbCache);
      if (keys.length > 90) {
        keys.slice(0, keys.length - 90).forEach(function (k) { delete applicantDriveThumbCache[k]; });
      }
      localStorage.setItem(APPLICANT_THUMB_STORAGE_KEY, JSON.stringify(applicantDriveThumbCache));
    } catch (e) {}
  }

  var undoSnapshot = null;
  var toastTimer = null;
  var previewResizeObserver = null;
  var activeSheetCleanup = null;

  var STUDENT_COHORTS = [
    { key: "phd", label: "Ph.D. Researchers", short: "Ph.D." },
    { key: "msResearch", label: "M.S. (Research Semester)", short: "M.S. Research" },
    { key: "msReading", label: "M.S. (Reading Semester)", short: "M.S. Reading" },
    { key: "ug4", label: "UG Level 4", short: "Level 4" },
    { key: "ug3", label: "UG Level 3", short: "Level 3" }
  ];

  var APPLICANT_LEVEL_GROUPS = [
    { key: "ug3", label: "B.Sc. Level 3", short: "B.Sc. L-3", color: "#073D3D" },
    { key: "ug4", label: "B.Sc. Level 4", short: "B.Sc. L-4", color: "#0F766E" },
    { key: "ms", label: "M.S. Students", short: "M.S.", color: "#C5A358" },
    { key: "phd", label: "Ph.D. Candidates", short: "Ph.D.", color: "#2563EB" }
  ];

  var ALUMNI_COHORTS = [
    { key: "phd", label: "Ph.D.", short: "Ph.D." },
    { key: "phdCo", label: "Ph.D. (Co-supervised)", short: "Ph.D. (Co-sup)" },
    { key: "ms", label: "M.S.", short: "M.S." },
    { key: "msCo", label: "M.S. (Co-supervised)", short: "M.S. (Co-sup)" },
    { key: "bsc", label: "B.Sc.", short: "B.Sc." }
  ];

  var PUB_CATEGORIES = [
    { key: "intlJournals", label: "International Journal Articles", short: "Intl. Journal" },
    { key: "localJournals", label: "Local Journal Articles", short: "Local Journal" },
    { key: "conferences", label: "Conference Papers", short: "Conference" },
    { key: "books", label: "Books", short: "Book" }
  ];

  var PROJECT_CATEGORIES = [
    { key: "ongoing", label: "Ongoing Projects", short: "Ongoing" },
    { key: "completed", label: "Recently Completed", short: "Completed" }
  ];

  var SAMPLE_BAU_APPLICANTS = [
    { rowNumber: 2, timestamp: "2026-12-10 10:15", name: "Md. Tanvir Hasan", email: "tanvir.fpm@bau.edu.bd", phone: "01711-000101", rgUrl: "", scholarUrl: "", track: "B.Sc. Student", studentId: "2105012", regNo: "52112", levelSemester: "Level 3, Semester 1", cgpa: "3.89", researchInterest: "IoT-based solar drip irrigation and soil moisture sensing", skills: "Engineering Design, Programming, Data Analysis", experience: "Built an Arduino-based automatic plant watering prototype for FAET tech fair.", motivation: "I want to develop affordable solar-powered irrigation controllers for smallholder farmers in northern Bangladesh.", cvUrl: "", photoDriveUrl: "" },
    { rowNumber: 3, timestamp: "2026-12-11 14:22", name: "Nusrat Jahan Mim", email: "nusrat.mim@bau.edu.bd", phone: "01711-000102", rgUrl: "", scholarUrl: "", track: "B.Sc. Student", studentId: "2105024", regNo: "52124", levelSemester: "Level 3, Semester 1", cgpa: "3.93", researchInterest: "Machine vision and deep learning for crop disease and grain quality grading", skills: "Programming, Data Analysis, Writing, Debate", experience: "Python data analysis coursework and inter-university science writing award.", motivation: "Post-harvest quality loss is a major problem in Bangladesh; I want to apply computer vision to non-destructive grading.", cvUrl: "", photoDriveUrl: "" },
    { rowNumber: 4, timestamp: "2026-12-12 09:40", name: "Sajidul Islam", email: "sajid.fpm@bau.edu.bd", phone: "01711-000103", rgUrl: "", scholarUrl: "", track: "B.Sc. Student", studentId: "2105037", regNo: "52137", levelSemester: "Level 3, Semester 1", cgpa: "3.68", researchInterest: "Agricultural machinery CAD design, ergonomics and vibration reduction", skills: "Engineering Design, Mechanical Development", experience: "SolidWorks 3D modelling of a pedal-operated grain cleaner.", motivation: "Ergonomic small machinery can reduce drudgery for rural agricultural workers.", cvUrl: "", photoDriveUrl: "" },
    { rowNumber: 5, timestamp: "2026-12-12 16:05", name: "Farhana Yeasmin", email: "farhana.y@bau.edu.bd", phone: "01711-000104", rgUrl: "", scholarUrl: "", track: "B.Sc. Student", studentId: "2105049", regNo: "52149", levelSemester: "Level 3, Semester 1", cgpa: "3.76", researchInterest: "Controlled-environment hydroponics and LED grow-light optimization", skills: "Engineering Design, Data Analysis, Writing", experience: "Assisted senior students in greenhouse temperature logging.", motivation: "Year-round indoor vegetable cultivation can strengthen urban food security.", cvUrl: "", photoDriveUrl: "" },
    { rowNumber: 6, timestamp: "2026-12-13 11:30", name: "Mehedi Hasan Rony", email: "rony.fpm@bau.edu.bd", phone: "01711-000105", rgUrl: "", scholarUrl: "", track: "B.Sc. Student", studentId: "2105058", regNo: "52158", levelSemester: "Level 3, Semester 1", cgpa: "3.54", researchInterest: "Automated fish feeding and biofloc water quality monitoring", skills: "Mechanical Development, Programming, Playing / Singing", experience: "Fabricated a low-cost DC hopper mechanism.", motivation: "Aquaculture farmers in Mymensingh need reliable low-cost dissolved oxygen alerts and uniform feeders.", cvUrl: "", photoDriveUrl: "" },
    { rowNumber: 7, timestamp: "2026-12-14 19:10", name: "Ariful Haque", email: "ariful.ms@bau.edu.bd", phone: "01711-000106", rgUrl: "https://www.researchgate.net", scholarUrl: "", track: "M.S. Student", studentId: "2525004", regNo: "48904", levelSemester: "M.S. Reading Semester", cgpa: "3.82", researchInterest: "AIoT edge computing for poultry house microclimate control", skills: "Programming, Data Analysis, Engineering Design, Writing", experience: "B.Sc. project on ammonia and temperature sensing in broiler sheds.", motivation: "Heat stress causes severe poultry mortality; I want to pursue M.S. thesis research on edge-AI ventilation control.", cvUrl: "", photoDriveUrl: "" },
    { rowNumber: 8, timestamp: "2026-12-15 10:50", name: "Sumaiya Akter", email: "sumaiya.ms@bau.edu.bd", phone: "01711-000107", rgUrl: "https://www.researchgate.net", scholarUrl: "https://scholar.google.com", track: "M.S. Student", studentId: "2525009", regNo: "49112", levelSemester: "M.S. Reading Semester", cgpa: "3.87", researchInterest: "Solar PV water pumping optimization and predictive irrigation scheduling", skills: "Data Analysis, Programming, Writing, Debate", experience: "Published 1 conference abstract on renewable energy in irrigation.", motivation: "Joining NextGen Lab will let me combine field instrumentation with predictive water-energy modelling.", cvUrl: "", photoDriveUrl: "" },
    { rowNumber: 9, timestamp: "2026-12-16 15:20", name: "Md. Rezaul Karim", email: "rezaul.phd@bau.edu.bd", phone: "01711-000108", rgUrl: "https://www.researchgate.net", scholarUrl: "https://scholar.google.com", track: "Ph.D. Candidate", studentId: "2635001", regNo: "41205", levelSemester: "Ph.D. 1st Year", cgpa: "3.91", researchInterest: "Autonomous precision machinery and NIR spectroscopy for crop yield sensing", skills: "Engineering Design, Mechanical Development, Data Analysis, Writing", experience: "M.S. in Farm Power and Machinery; 3 peer-reviewed journal articles.", motivation: "Seeking doctoral supervision on intelligent sensor-guided agricultural machinery tailored for Bangladesh.", cvUrl: "", photoDriveUrl: "" }
  ];

  /* Monochrome 1.75px stroke SVGs — zero casual emojis */
  var ICONS = {
    overview: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>',
    approval: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>',
    applicants: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M9 14h6"/><path d="M9 10h6"/><path d="M9 18h4"/></svg>',
    students: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    alumni: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5"/></svg>',
    publications: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><path d="M8 7h8"/><path d="M8 11h6"/></svg>',
    projects: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>',
    researchAreas: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v3"/><path d="M12 19v3"/><path d="m4.93 4.93 2.12 2.12"/><path d="m16.95 16.95 2.12 2.12"/><path d="M2 12h3"/><path d="M19 12h3"/><path d="m4.93 19.07 2.12-2.12"/><path d="m16.95 7.05 2.12-2.12"/></svg>',
    about: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>',
    labHead: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    joinUs: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>',
    contact: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    custom: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>',
    connector: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
    search: '<svg width="13.5" height="13.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>'
  };

  /* ==========================================================================
     2. CORE HELPERS, PERSISTENCE, TOAST & UNDO
     ========================================================================== */
  function $(id) {
    return document.getElementById(id);
  }

  function isLocalEnvironment() {
    return location.protocol === "file:" || location.hostname === "localhost" || location.hostname === "127.0.0.1";
  }

  function resolveAvatarPreviewSrc(rawUrl) {
    var norm = Gen.normUrl(rawUrl);
    if (!norm) return "";
    if (Cropper && typeof Cropper.getCachedDataUri === "function") {
      var localData = Cropper.getCachedDataUri(norm);
      if (localData) return localData;
    }
    return norm;
  }

  function isWebsitePageView(v) {
    return Boolean(Gen.PAGE_META[v] || String(v || "").indexOf("custom:") === 0);
  }

  function getCustomPage(viewId) {
    if (String(viewId || "").indexOf("custom:") !== 0) return null;
    var cid = viewId.slice(7);
    return (state.customPages || []).find(function (x) { return x.id === cid; }) || null;
  }

  function getViewMeta(v) {
    if (v === "overview") return { group: "Operations", title: "Overview", route: "" };
    if (v === "approval") return { group: "Operations", title: "Lab Head Approval", route: "/forum/alumni" };
    if (v === "applicants") return { group: "Operations", title: "Form Applicants", route: "/forum/join-us" };
    if (v === "connector") return { group: "System", title: "BAU Live Connector & Backups", route: "" };
    if (Gen.PAGE_META[v]) return Gen.PAGE_META[v];
    var cp = getCustomPage(v);
    if (cp) return { group: "Custom Sub-Menus", title: cp.navTitle || "Custom Page", route: cp.route || "" };
    return { group: "Studio", title: "Workspace", route: "" };
  }

  function buildRoutePillHtml(viewKey) {
    var m = getViewMeta(viewKey);
    if (!m || !m.route) return "";
    return ' <a href="https://ngl.bau.edu.bd' + esc(m.route) + '" target="_blank" rel="noopener noreferrer" class="route-ext" style="margin-left:4px">ngl.bau.edu.bd' + esc(m.route) + " &#8599;</a>";
  }

  function cohortLabel(list, key) {
    var f = list.find(function (c) { return c.key === key; });
    return f ? f.label : key;
  }

  function cohortShort(list, key) {
    var f = list.find(function (c) { return c.key === key; });
    return f ? f.short : key;
  }

  function countItems(obj, keys, field) {
    var n = 0;
    keys.forEach(function (k) {
      n += Gen.activeRows((obj && obj[k]) || [], field).length;
    });
    return n;
  }

  function totalStudentsCount() {
    return countItems(state.students, ["phd", "msResearch", "msReading", "ug4", "ug3"], "name");
  }

  function totalAlumniCount() {
    return countItems(state.alumni, ["phd", "phdCo", "ms", "msCo", "bsc"], "name");
  }

  function totalPubsCount() {
    return countItems(state.publications, ["intlJournals", "localJournals", "conferences", "books"], "title");
  }

  function totalProjectsCount() {
    return countItems(state.projects, ["ongoing", "completed"], "title");
  }

  function parsePubYearNum(y) {
    var m = String(y || "").match(/\b(19|20)\d{2}\b/);
    return m ? parseInt(m[0], 10) : 0;
  }

  function sortAllPublicationsByYearDesc() {
    PUB_CATEGORIES.forEach(function (c) {
      var arr = state.publications[c.key];
      if (!Array.isArray(arr) || arr.length < 2) return;
      var sorted = arr.map(function (item, idx) { return { item: item, idx: idx }; })
        .sort(function (a, b) {
          var diff = parsePubYearNum(b.item.year) - parsePubYearNum(a.item.year);
          return diff !== 0 ? diff : (a.idx - b.idx);
        })
        .map(function (x) { return x.item; });
      state.publications[c.key] = sorted;
    });
  }

  function collectPublicationYears() {
    var map = {};
    PUB_CATEGORIES.forEach(function (c) {
      (state.publications[c.key] || []).forEach(function (p) {
        var yr = parsePubYearNum(p && p.year);
        if (yr > 0) map[String(yr)] = true;
      });
    });
    return Object.keys(map).sort().reverse();
  }

  function findExistingPublicationDuplicate(titleStr, doiOrUrl) {
    var cleanTitle = String(titleStr || "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "");
    var cleanDoi = Imp.extractDoi(doiOrUrl || "").toLowerCase();
    for (var i = 0; i < PUB_CATEGORIES.length; i++) {
      var arr = state.publications[PUB_CATEGORIES[i].key] || [];
      for (var j = 0; j < arr.length; j++) {
        var p = arr[j];
        if (!p) continue;
        var exDoi = Imp.extractDoi(p.url || "").toLowerCase();
        if (cleanDoi && exDoi && cleanDoi === exDoi) return PUB_CATEGORIES[i].short;
        var exTitle = String(p.title || "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "");
        if (cleanTitle && cleanTitle.length > 10 && exTitle === cleanTitle) return PUB_CATEGORIES[i].short;
      }
    }
    return "";
  }

  function isPageModified(pageKey) {
    var html = Gen.generatePageHtml(state, pageKey);
    var curHash = Gen.hashString(html);
    var pubHash = state.publishedHashes && state.publishedHashes[pageKey];
    if (!pubHash) return true;
    return curHash !== pubHash;
  }

  function getAllWebsitePageKeys() {
    var keys = Object.keys(Gen.PAGE_META);
    (state.customPages || []).forEach(function (cp) {
      keys.push("custom:" + cp.id);
    });
    return keys;
  }

  function countModifiedWebsitePages() {
    var keys = getAllWebsitePageKeys();
    var c = 0;
    keys.forEach(function (k) {
      if (isPageModified(k)) c++;
    });
    return c;
  }

  function triggerStageAnimation() {
    var root = $("stage-root");
    if (!root) return;
    root.classList.remove("view-enter");
    void root.offsetWidth;
    root.classList.add("view-enter");
  }

  function commitChange(opts) {
    opts = opts || {};
    Cloud.saveLocalAndScheduleCloud(state, function () {
      return getViewMeta(activeView).title;
    }, opts.markDirty !== false);

    updatePublishIndicator();
    renderRail();
    if (opts.rerenderStage !== false) {
      renderStage();
    }
    if (isWebsitePageView(activeView) && viewMode !== "editor") {
      renderPreviewPane();
    }
  }

  function recordUndoSnapshot() {
    undoSnapshot = Cloud.clone(state);
  }

  function showToast(msg, withUndo) {
    var el = $("toast");
    var txt = $("toast-msg");
    var undoBtn = $("btn-toast-undo");
    if (!el || !txt) return;
    txt.textContent = msg;
    if (undoBtn) {
      undoBtn.style.display = withUndo && undoSnapshot ? "inline-flex" : "none";
    }
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove("show");
    }, withUndo ? 8000 : 3400);
  }

  function copyToClipboard(str, okMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(str).then(function () {
        showToast(okMsg || "Copied to clipboard.");
      }).catch(function () {
        fallbackCopy(str, okMsg);
      });
    } else {
      fallbackCopy(str, okMsg);
    }
  }

  function fallbackCopy(str, okMsg) {
    var ta = document.createElement("textarea");
    ta.value = str;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(ta);
    showToast(okMsg || "Copied to clipboard.");
  }

  function downloadFile(filename, content, mime) {
    var blob = new Blob([content], { type: mime || "application/json;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function renderAvatarSm(person, driveIdAttr) {
    var pUrl = resolveAvatarPreviewSrc(person && person.photo);
    var nm = String((person && person.name) || "").trim();
    var dAttr = driveIdAttr ? ' data-drive-avatar="' + esc(driveIdAttr) + '"' : "";
    if (pUrl) {
      return '<img class="avatar-sm" src="' + esc(pUrl) + '" alt="' + esc(nm) + '" data-person-name="' + esc(nm) + '"' + dAttr + ' loading="lazy" />';
    }
    return '<span class="avatar-sm" data-person-name="' + esc(nm) + '"' + dAttr + '>' + esc(Gen.smartInitials(nm)) + "</span>";
  }

  /* ==========================================================================
     3. NAVIGATION RAIL, TOP HEADER & CLOUD / PUBLISH STATUS
     ========================================================================== */
  function updateCloudStatusUI(c) {
    var chip = $("btn-cloud-chip");
    var dot = $("autosave-dot");
    var txt = $("autosave-text");
    var railDb = $("rail-db-status");
    var backupsLink = $("rail-backups-link");

    if (backupsLink && c.owner && c.repo) {
      backupsLink.href = "https://github.com/" + encodeURIComponent(c.owner) + "/" + encodeURIComponent(c.repo) + "/commits";
    }

    if (!chip || !dot || !txt || !railDb) return;

    chip.classList.toggle("saving", Boolean(c.syncing));

    if (!c.connected) {
      dot.style.background = "#94A3B8";
      txt.textContent = "Local Mode (Sign In)";
      railDb.textContent = "Offline Browser";
      railDb.style.color = "#CBD5E1";
    } else if (c.syncing) {
      dot.style.background = "var(--warn-dot)";
      txt.textContent = "Saving to Cloud...";
      railDb.textContent = "Syncing...";
      railDb.style.color = "#FDE68A";
    } else if (c.autoError) {
      dot.style.background = "#EF4444";
      txt.textContent = "Retry Cloud Sync";
      railDb.textContent = "Sync Retry Needed";
      railDb.style.color = "#FCA5A5";
    } else if (c.dirty) {
      dot.style.background = "var(--warn-dot)";
      txt.textContent = "Auto-saving...";
      railDb.textContent = "Pending Save";
      railDb.style.color = "#FDE68A";
    } else {
      dot.style.background = "var(--ok-dot)";
      txt.textContent = c.lastSyncedText ? ("Saved · " + c.lastSyncedText) : "Auto-Saved";
      railDb.textContent = "Synced";
      railDb.style.color = "#6EE7B7";
    }
  }

  function updatePublishIndicator() {
    var btn = $("btn-publish-live");
    var txt = $("publish-btn-text");
    var railPub = $("rail-pub-status");
    if (!btn || !txt || !railPub) return;

    var modCount = countModifiedWebsitePages();
    var c = Cloud.cloud;

    if (c.publishing) {
      btn.disabled = true;
      txt.textContent = "Publishing...";
      railPub.textContent = "Publishing...";
      return;
    }

    btn.disabled = false;
    var hasPublishedBaseline = state.publishedHashes && Object.keys(state.publishedHashes).length > 0;

    if (!hasPublishedBaseline) {
      btn.classList.add("has-changes");
      txt.textContent = "Publish Live";
      railPub.textContent = "Ready to Publish";
      railPub.style.color = "#E6C981";
    } else if (modCount > 0) {
      btn.classList.add("has-changes");
      txt.textContent = "Publish Live (" + modCount + ")";
      railPub.textContent = modCount + " Unsynced";
      railPub.style.color = "#FDE68A";
    } else {
      btn.classList.remove("has-changes");
      txt.textContent = "Published Live";
      railPub.textContent = c.lastPublishedText ? ("Live · " + c.lastPublishedText) : "All Live";
      railPub.style.color = "#6EE7B7";
    }
  }

  function renderRail() {
    var root = $("rail-nav-root");
    if (!root) return;

    var pendingCount = (state.pendingAlumni || []).length;
    var stuCount = totalStudentsCount();
    var alumCount = totalAlumniCount();
    var pubCount = totalPubsCount();
    var projCount = Gen.activeRows(state.projects.ongoing, "title").length;
    var areaCount = Gen.activeRows(state.researchAreas.areas, "title").length;
    var pendingAppCnt = loadedApplicants.filter(function (a) {
      return !isApplicantImported(a) && !isApplicantArchived(a);
    }).length;
    var appBadge = loadedApplicants.length && !isSampleApplicantsMode ? pendingAppCnt : null;

    function navBtn(id, label, iconSvg, countVal, goldBadge) {
      var isAct = activeView === id;
      var badge = "";
      if (countVal !== null && countVal !== undefined && countVal !== "") {
        badge = '<span class="nav-count' + (goldBadge ? " gold" : "") + '">' + esc(countVal) + "</span>";
      }
      return (
        '<button type="button" class="nav-btn' + (isAct ? " active" : "") + '" data-nav="' + esc(id) + '">' +
          '<span class="nav-btn-left">' + iconSvg + '<span class="nav-btn-text">' + esc(label) + "</span></span>" +
          badge +
        "</button>"
      );
    }

    var customHtml = (state.customPages || []).map(function (cp) {
      var cid = "custom:" + cp.id;
      var cnt = Gen.activeRows(cp.cards, "title").length;
      return navBtn(cid, cp.navTitle || "Custom Page", ICONS.custom, cnt, false);
    }).join("");

    root.innerHTML =
      '<div class="rail-group-label"><span>Operations</span></div>' +
      navBtn("overview", "Overview", ICONS.overview, null, false) +
      navBtn("approval", "Lab Head Approval", ICONS.approval, pendingCount > 0 ? pendingCount : "0", pendingCount > 0) +
      navBtn("applicants", "Form Applicants", ICONS.applicants, appBadge, false) +

      '<div class="rail-group-label"><span>Collections</span></div>' +
      navBtn("students", "Current Students", ICONS.students, stuCount, false) +
      navBtn("alumni", "Alumni", ICONS.alumni, alumCount, false) +
      navBtn("publications", "Publications", ICONS.publications, pubCount, false) +
      navBtn("projects", "Funded Projects", ICONS.projects, projCount + " active", false) +
      navBtn("researchAreas", "Research Areas", ICONS.researchAreas, areaCount, false) +

      '<div class="rail-group-label"><span>Foundation Pages</span></div>' +
      navBtn("about", "About Lab", ICONS.about, null, false) +
      navBtn("labHead", "Lab Head", ICONS.labHead, null, false) +
      navBtn("joinUs", "Join Us", ICONS.joinUs, null, false) +
      navBtn("contact", "Contact Us", ICONS.contact, null, false) +

      '<div class="rail-group-label"><span>Custom Sub-Menus</span><button type="button" class="rail-mini-add" id="btn-add-custom-page">+ New</button></div>' +
      (customHtml || '<div style="padding:3px 10px 6px;font-size:11.5px;color:rgba(157,183,178,0.65)">Optional extra BAU pages</div>') +

      '<div class="rail-group-label"><span>System</span></div>' +
      navBtn("connector", "BAU Live Connector", ICONS.connector, null, false);
  }

  function updateHeaderBar() {
    var meta = getViewMeta(activeView);
    var cg = $("crumb-group");
    var cc = $("crumb-current");
    var rl = $("top-route-link");
    var vm = $("view-mode-group");
    var sw = $("stage-wrap");

    if (cg) cg.textContent = meta.group;
    if (cc) cc.textContent = meta.title;
    if (rl) {
      var fullUrl = "https://ngl.bau.edu.bd" + (meta.route || "");
      rl.href = fullUrl;
      rl.textContent = (meta.route ? ("ngl.bau.edu.bd" + meta.route) : "ngl.bau.edu.bd") + " \u2197";
    }

    var isWeb = isWebsitePageView(activeView);
    if (vm) {
      vm.style.display = isWeb ? "inline-flex" : "none";
      var btns = vm.querySelectorAll(".seg-btn");
      for (var i = 0; i < btns.length; i++) {
        btns[i].classList.toggle("active", btns[i].getAttribute("data-mode") === viewMode);
      }
    }

    if (sw) {
      sw.classList.remove("mode-split", "mode-preview");
      if (isWeb) {
        if (viewMode === "split") sw.classList.add("mode-split");
        else if (viewMode === "preview" || viewMode === "code") sw.classList.add("mode-preview");
      }
    }
  }

  function maybeAutoFetchGoogleSheet(forceManual) {
    var apiUrl = String(state.googleSheetApiUrl || "").trim();
    if (!apiUrl) return;
    if (!forceManual && (sheetAutoFetched || sheetFetching)) return;

    sheetFetching = true;
    if (activeView === "applicants") renderStage();

    Imp.fetchGoogleSheetApplicants(apiUrl, state.googleSheetApiKey)
      .then(function (apps) {
        sheetFetching = false;
        sheetAutoFetched = true;
        isSampleApplicantsMode = false;
        loadedApplicants = apps;
        applicantTargetOverrides = {};
        applicantThumbFailedMap = {};
        showSheetSettings = false;
        renderRail();
        if (activeView === "applicants") renderStage();
        pumpApplicantThumbnails();
        autoHealDuplicateStudentPhotosFromSheet();
        if (forceManual) showToast("Synced " + apps.length + " response(s) from Google Sheet.");
      })
      .catch(function (err) {
        sheetFetching = false;
        sheetAutoFetched = true;
        if (activeView === "applicants") renderStage();
        if (forceManual) showToast(err.message || "Could not fetch Google Sheet.");
      });
  }

  function navigateTo(viewId, opts) {
    opts = opts || {};
    clearBulkSelection();
    activeView = viewId;
    document.body.classList.remove("mob-nav-open");
    if (opts.forceMode) viewMode = opts.forceMode;
    if (viewId === "applicants") {
      maybeAutoFetchGoogleSheet(false);
    }
    renderRail();
    updateHeaderBar();
    renderStage();
    triggerStageAnimation();
    if (isWebsitePageView(activeView) && viewMode !== "editor") {
      renderPreviewPane();
    }
    var pm = $("pane-main");
    if (pm && !opts.preserveScroll) pm.scrollTop = 0;
  }

  /* ==========================================================================
     4. LIVE PORTAL PREVIEW & HTML CODE INSPECTOR (#pane-preview)
     ========================================================================== */
  function applyPreviewScale() {
    var outer = document.getElementById("portal-scale-outer");
    var frame = document.getElementById("portal-scale-frame");
    if (!outer || !frame) return;

    if (previewDevice === "mobile") {
      frame.style.width = "375px";
      frame.style.transform = "none";
      outer.style.height = "auto";
      return;
    }

    var targetWidth = 1140;
    var avail = outer.clientWidth || 560;
    if (avail >= targetWidth) {
      frame.style.width = "100%";
      frame.style.transform = "none";
      outer.style.height = "auto";
    } else {
      var ratio = Math.max(0.36, avail / targetWidth);
      frame.style.width = targetWidth + "px";
      frame.style.transform = "scale(" + ratio.toFixed(4) + ")";
      outer.style.height = Math.ceil(frame.offsetHeight * ratio + 12) + "px";
    }
  }

  function renderPreviewPane() {
    var pane = $("pane-preview");
    if (!pane || !isWebsitePageView(activeView)) return;

    var meta = getViewMeta(activeView);
    var staticHtml = Gen.generatePageHtml(state, activeView);
    var connectorSnippet = Gen.buildBauConnectorSnippet(state, activeView, Cloud.getPublicBaseUrl());

    if (viewMode === "code") {
      var hasNewline = /[\r\n]/.test(connectorSnippet) || /[\r\n]/.test(staticHtml);
      pane.innerHTML =
        '<div style="max-width:980px;margin:0 auto">' +
          '<div class="surface-card">' +
            '<div class="surface-card-head">' +
              '<div>' +
                '<h2>1-Time BAU Auto-Sync Connector (' + esc(meta.title) + ')</h2>' +
                '<div style="font-size:12px;color:var(--text-muted);margin-top:2px">Paste once into BAU Admin &rarr; <code>&lt;/&gt;</code> Code View. Future updates publish automatically via <strong>Publish Live</strong>.</div>' +
              '</div>' +
              '<button type="button" class="btn btn-primary" data-act="copy-connector" data-page="' + esc(activeView) + '">Copy 1-Time Connector</button>' +
            '</div>' +
            '<div class="surface-card-body">' +
              '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">' +
                '<span class="badge badge-ok">' + (hasNewline ? "Check Lines" : "Single-Line BAU Safe (0 raw newlines)") + '</span>' +
                '<span class="badge tabular">' + connectorSnippet.length.toLocaleString() + ' chars</span>' +
                '<span class="badge badge-teal">Target: ' + esc(meta.menu || meta.route || meta.title) + '</span>' +
              '</div>' +
              '<textarea class="txt" readonly style="font-family:var(--font-mono);font-size:11.5px;min-height:140px;background:var(--surface-subtle)">' + esc(connectorSnippet) + '</textarea>' +
            '</div>' +
          '</div>' +

          '<div class="surface-card">' +
            '<div class="surface-card-head">' +
              '<div>' +
                '<h2>Static Single-Line HTML Only (Fallback)</h2>' +
                '<div style="font-size:12px;color:var(--text-muted);margin-top:2px">Pure rendered HTML without the live-sync loader script.</div>' +
              '</div>' +
              '<button type="button" class="btn" data-act="copy-static-html" data-page="' + esc(activeView) + '">Copy Static HTML</button>' +
            '</div>' +
            '<div class="surface-card-body">' +
              '<textarea class="txt" readonly style="font-family:var(--font-mono);font-size:11.5px;min-height:130px;background:var(--surface-subtle)">' + esc(staticHtml) + '</textarea>' +
            '</div>' +
          '</div>' +
        '</div>';
      return;
    }

    var previewHtml = staticHtml;

    pane.innerHTML =
      '<div class="preview-bar">' +
        '<div style="display:flex;align-items:center;gap:8px">' +
          '<span class="badge badge-teal">BAU Portal Canvas</span>' +
          '<span style="font-size:12px;color:var(--text-secondary);font-weight:600">' + esc(meta.title) + '</span>' +
        '</div>' +
        '<div style="display:flex;align-items:center;gap:6px">' +
          '<div class="seg-modes">' +
            '<button type="button" class="seg-btn' + (previewDevice === "desktop" ? " active" : "") + '" data-prev-dev="desktop">Desktop</button>' +
            '<button type="button" class="seg-btn' + (previewDevice === "mobile" ? " active" : "") + '" data-prev-dev="mobile">Mobile 375px</button>' +
          '</div>' +
          '<button type="button" class="btn btn-sm" data-act="copy-connector" data-page="' + esc(activeView) + '">Copy Connector</button>' +
        '</div>' +
      '</div>' +
      '<div class="portal-scale-outer" id="portal-scale-outer">' +
        '<div class="portal-frame' + (previewDevice === "mobile" ? " is-mobile" : "") + '" id="portal-scale-frame">' +
          previewHtml +
        '</div>' +
      '</div>';

    if (previewResizeObserver) {
      previewResizeObserver.disconnect();
    }
    var outer = document.getElementById("portal-scale-outer");
    if (outer && typeof ResizeObserver !== "undefined") {
      previewResizeObserver = new ResizeObserver(function () {
        applyPreviewScale();
      });
      previewResizeObserver.observe(outer);
    }
    requestAnimationFrame(applyPreviewScale);
  }

  /* ==========================================================================
     5. FLOATING LINEAR-STYLE BULK PROMOTION DOCK
     ========================================================================== */
  function clearBulkSelection() {
    selectedRows = {};
    updateBulkDock();
  }

  function getSelectedKeys() {
    return Object.keys(selectedRows).filter(function (k) { return selectedRows[k]; });
  }

  function updateBulkDock() {
    var dock = $("bulk-dock");
    var cntEl = $("bulk-count");
    var btnsEl = $("bulk-btns");
    if (!dock || !cntEl || !btnsEl) return;

    var keys = getSelectedKeys();
    if (!keys.length) {
      dock.classList.remove("visible");
      return;
    }

    cntEl.textContent = keys.length + " selected";

    if (activeView === "students") {
      var cohortMap = {};
      keys.forEach(function (k) {
        var c = k.split(":")[0];
        cohortMap[c] = (cohortMap[c] || 0) + 1;
      });
      var distinctCohorts = Object.keys(cohortMap);
      var singleCohort = distinctCohorts.length === 1 ? distinctCohorts[0] : null;
      var html = "";

      if (singleCohort === "ug3") {
        html += '<button type="button" class="btn btn-sm btn-gold" data-bulk="stu-move" data-to="ug4">Promote to Level 4</button>';
      } else if (singleCohort === "ug4") {
        html += '<button type="button" class="btn btn-sm btn-gold" data-bulk="stu-move" data-to="msReading" title="Moves directly to M.S. Reading without adding to B.Sc. Alumni">Promote to M.S. (Reading)</button>';
        html += '<button type="button" class="btn btn-sm" style="background:#0A4F4F;color:#FFFFFF;border-color:#136C6C" data-bulk="stu-graduate" data-target="bsc">Graduate to B.Sc. Alumni</button>';
      } else if (singleCohort === "msReading") {
        html += '<button type="button" class="btn btn-sm btn-gold" data-bulk="stu-move" data-to="msResearch">Promote to M.S. (Research)</button>';
      } else if (singleCohort === "msResearch") {
        html += '<button type="button" class="btn btn-sm btn-gold" data-bulk="stu-graduate" data-target="ms">Graduate to M.S. Alumni</button>';
      } else if (singleCohort === "phd") {
        html += '<button type="button" class="btn btn-sm btn-gold" data-bulk="stu-graduate" data-target="phd">Graduate to Ph.D. Alumni</button>';
      }

      html +=
        '<select id="bulk-move-cohort-sel" class="sel" style="width:auto;height:28px;padding:0 8px;font-size:12px;background:#083434;color:#FFFFFF;border-color:rgba(255,255,255,0.2)">' +
          '<option value="">Change Level / Cohort...</option>' +
          STUDENT_COHORTS.map(function (c) {
            return '<option value="' + esc(c.key) + '">' + esc(c.label) + "</option>";
          }).join("") +
        "</select>" +
        '<button type="button" class="btn btn-sm btn-danger" data-bulk="stu-delete">Delete</button>';

      btnsEl.innerHTML = html;
      dock.classList.add("visible");
      return;
    }

    if (activeView === "applicants") {
      btnsEl.innerHTML =
        '<select id="bulk-app-cohort-sel" class="sel" style="width:auto;height:28px;padding:0 8px;font-size:12px;background:#083434;color:#FFFFFF;border-color:rgba(255,255,255,0.25)" title="Target Current Students section">' +
          '<option value="auto"' + (applicantBulkCohort === "auto" ? " selected" : "") + '>Place: Row Level (Auto)</option>' +
          STUDENT_COHORTS.map(function (c) {
            return '<option value="' + esc(c.key) + '"' + (applicantBulkCohort === c.key ? " selected" : "") + '>Place into: ' + esc(c.short) + '</option>';
          }).join("") +
        '</select>' +
        '<button type="button" class="btn btn-sm btn-gold" data-bulk="app-import">Add Selected to Lab</button>' +
        '<button type="button" class="btn btn-sm" style="background:#083434;color:#CBD5E1;border-color:rgba(255,255,255,0.2)" data-bulk="app-archive">Archive Unselected</button>';
      dock.classList.add("visible");
      return;
    }

    dock.classList.remove("visible");
  }

  function parseSelectedStudentRefs() {
    var refs = [];
    getSelectedKeys().forEach(function (k) {
      var parts = k.split(":");
      var c = parts[0];
      var idx = parseInt(parts[1], 10);
      if (state.students[c] && state.students[c][idx]) {
        refs.push({ cohort: c, index: idx, item: state.students[c][idx] });
      }
    });
    return refs;
  }

  function removeSelectedStudentRefs(refs) {
    var byCohort = {};
    refs.forEach(function (r) {
      if (!byCohort[r.cohort]) byCohort[r.cohort] = [];
      byCohort[r.cohort].push(r.index);
    });
    Object.keys(byCohort).forEach(function (c) {
      byCohort[c].sort(function (a, b) { return b - a; }).forEach(function (idx) {
        state.students[c].splice(idx, 1);
      });
    });
  }

  function bulkMoveStudents(targetCohort) {
    if (!targetCohort || !state.students[targetCohort]) return;
    var refs = parseSelectedStudentRefs().filter(function (r) { return r.cohort !== targetCohort; });
    if (!refs.length) {
      clearBulkSelection();
      renderStage();
      return;
    }
    recordUndoSnapshot();
    var movedItems = refs.map(function (r) { return Cloud.clone(r.item); });
    removeSelectedStudentRefs(refs);
    movedItems.forEach(function (it) {
      state.students[targetCohort].push(it);
    });
    clearBulkSelection();
    commitChange();
    showToast("Moved " + movedItems.length + " student(s) to " + cohortLabel(STUDENT_COHORTS, targetCohort) + ".", true);
  }

  function bulkSendStudentsToApproval(targetAlumniCohort) {
    var refs = parseSelectedStudentRefs();
    if (!refs.length) return;
    recordUndoSnapshot();
    if (!Array.isArray(state.pendingAlumni)) state.pendingAlumni = [];

    refs.forEach(function (r) {
      var p = r.item;
      state.pendingAlumni.push({
        id: "pa_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6),
        name: p.name || "",
        email: p.email || "",
        photo: p.photo || "",
        rgUrl: p.rgUrl || "",
        scholarUrl: p.scholarUrl || "",
        targetCohort: targetAlumniCohort || "bsc",
        fromCohort: r.cohort,
        savedSkills: p.skills || "",
        savedRoleBadge: p.roleBadge || "",
        queuedAt: new Date().toISOString().slice(0, 10)
      });
    });

    removeSelectedStudentRefs(refs);
    clearBulkSelection();
    commitChange();
    showToast("Sent " + refs.length + " graduate(s) to Lab Head Approval Queue.", true);
  }

  function bulkDeleteStudents() {
    var refs = parseSelectedStudentRefs();
    if (!refs.length) return;
    recordUndoSnapshot();
    var oldPhotos = [];
    refs.forEach(function (r) {
      if (r.item) {
        if (r.item.photo) oldPhotos.push(r.item.photo);
        releaseDeletedMemberToPending(r.item);
      }
    });
    removeSelectedStudentRefs(refs);
    clearBulkSelection();
    commitChange();
    oldPhotos.forEach(maybeDeleteUnreferencedPhoto);
    showToast("Removed " + refs.length + " student(s) (restored to Pending if in Form).", true);
  }

  /* ==========================================================================
     6. STAGE VIEW RENDERERS
     ========================================================================== */
  function renderStage() {
    var root = $("stage-root");
    if (!root) return;

    if (activeView === "overview") root.innerHTML = buildOverviewView();
    else if (activeView === "approval") root.innerHTML = buildApprovalView();
    else if (activeView === "applicants") root.innerHTML = buildApplicantsView();
    else if (activeView === "students") root.innerHTML = buildStudentsView();
    else if (activeView === "alumni") root.innerHTML = buildAlumniView();
    else if (activeView === "publications") root.innerHTML = buildPublicationsView();
    else if (activeView === "projects") root.innerHTML = buildProjectsView();
    else if (activeView === "researchAreas") root.innerHTML = buildResearchAreasView();
    else if (activeView === "about") root.innerHTML = buildAboutView();
    else if (activeView === "labHead") root.innerHTML = buildLabHeadView();
    else if (activeView === "joinUs") root.innerHTML = buildJoinUsView();
    else if (activeView === "contact") root.innerHTML = buildContactView();
    else if (activeView === "connector") root.innerHTML = buildConnectorView();
    else if (String(activeView).indexOf("custom:") === 0) root.innerHTML = buildCustomPageView(getCustomPage(activeView));
  }

  /* ---------- 6.1 OVERVIEW ---------- */
  function buildOverviewView() {
    var stuTotal = totalStudentsCount();
    var phdCnt = Gen.activeRows(state.students.phd, "name").length;
    var msCnt = Gen.activeRows(state.students.msResearch, "name").length + Gen.activeRows(state.students.msReading, "name").length;
    var ugCnt = Gen.activeRows(state.students.ug4, "name").length + Gen.activeRows(state.students.ug3, "name").length;

    var alumTotal = totalAlumniCount();
    var pendingCnt = (state.pendingAlumni || []).length;
    var pubTotal = totalPubsCount();
    var ongoingCnt = Gen.activeRows(state.projects.ongoing, "title").length;
    var compCnt = Gen.activeRows(state.projects.completed, "title").length;

    var alertsHtml = "";
    if (pendingCnt > 0) {
      alertsHtml +=
        '<div class="surface-card" style="border-left:4px solid var(--brand-gold);background:var(--brand-gold-tint)">' +
          '<div class="surface-card-body" style="padding:14px 18px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px">' +
            '<div>' +
              '<div style="font-weight:700;color:var(--brand-teal)">' + pendingCnt + ' Graduated Researcher(s) Awaiting Lab Head Approval</div>' +
              '<div style="font-size:12.5px;color:var(--text-secondary)">Review and approve profiles before they appear on the public Alumni page.</div>' +
            '</div>' +
            '<button type="button" class="btn btn-primary" data-nav="approval">Review Approval Queue &rarr;</button>' +
          '</div>' +
        '</div>';
    }

    if (!Gen.normUrl(state.joinUs.formUrl)) {
      alertsHtml +=
        '<div class="surface-card" style="border-left:4px solid #0F766E">' +
          '<div class="surface-card-body" style="padding:13px 18px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px">' +
            '<div>' +
              '<div style="font-weight:600;color:var(--text-primary)">Connect Your Published Google Form Link on Join Us</div>' +
              '<div style="font-size:12.5px;color:var(--text-muted)">Currently using safe email enquiry fallback (' + esc(state.joinUs.contactEmail || "ashik@bau.edu.bd") + '). Paste your Google Form responder URL anytime.</div>' +
            '</div>' +
            '<button type="button" class="btn btn-sm" data-nav="joinUs">Configure Join Us</button>' +
          '</div>' +
        '</div>';
    }

    var pageRows = getAllWebsitePageKeys().map(function (k) {
      var m = getViewMeta(k);
      var mod = isPageModified(k);
      var hasBase = state.publishedHashes && state.publishedHashes[k];
      var statusBadge = !hasBase
        ? '<span class="badge badge-warn">Ready to Publish</span>'
        : (mod ? '<span class="badge badge-warn">Modified</span>' : '<span class="badge badge-ok">Live</span>');

      var summary = "";
      if (k === "students") summary = stuTotal + " active members" + (phdCnt > 0 ? " (Ph.D. visible)" : " (Ph.D. hidden)");
      else if (k === "alumni") summary = alumTotal + " graduates";
      else if (k === "publications") summary = pubTotal + " publications";
      else if (k === "projects") summary = ongoingCnt + " ongoing · " + compCnt + " completed";
      else if (k === "researchAreas") summary = Gen.activeRows(state.researchAreas.areas, "title").length + " core domains";
      else if (k === "labHead") summary = state.labHead.name;
      else if (k === "joinUs") summary = Gen.normUrl(state.joinUs.formUrl) ? "Google Form active" : "Email fallback active";
      else if (k === "contact") summary = state.contact.email;
      else if (k === "about") summary = "Mission, Vision & Pathways";
      else summary = "Custom BAU page";

      return (
        "<tr>" +
          '<td style="font-weight:600;color:var(--text-primary)">' + esc(m.title) + "</td>" +
          '<td><span style="font-family:var(--font-mono);font-size:12px;color:var(--text-secondary)">' + esc(m.menu || m.route || "Sub-Menu") + "</span></td>" +
          '<td style="color:var(--text-secondary);font-size:12.5px">' + esc(summary) + "</td>" +
          "<td>" + statusBadge + "</td>" +
          '<td style="text-align:right">' +
            '<div class="row-actions">' +
              '<button type="button" class="btn btn-sm" data-act="open-page-mode" data-page="' + esc(k) + '" data-mode="editor">Edit</button>' +
              '<button type="button" class="btn btn-sm" data-act="open-page-mode" data-page="' + esc(k) + '" data-mode="preview">Preview</button>' +
              '<button type="button" class="btn btn-sm" data-act="copy-connector" data-page="' + esc(k) + '">1-Time Connector</button>' +
            "</div>" +
          "</td>" +
        "</tr>"
      );
    }).join("");

    return (
      '<div class="view-head">' +
        '<div>' +
          '<h1>NextGen Lab Control Center</h1>' +
          '<p>Department of Farm Power and Machinery · Bangladesh Agricultural University <a href="https://ngl.bau.edu.bd" target="_blank" rel="noopener noreferrer" class="route-ext" style="margin-left:4px">ngl.bau.edu.bd &#8599;</a></p>' +
        '</div>' +
        '<div class="view-actions">' +
          '<button type="button" class="btn" data-act="quick-add-student">+ Add Student</button>' +
          '<button type="button" class="btn" data-act="quick-add-paper">+ Add Paper (DOI)</button>' +
          '<button type="button" class="btn btn-primary" data-nav="connector">1-Time BAU Connector</button>' +
        '</div>' +
      '</div>' +

      alertsHtml +

      '<div class="kpi-grid">' +
        '<div class="kpi-card" style="cursor:pointer" data-nav="students">' +
          '<div class="kpi-label"><span>Active Students</span><span class="badge badge-teal">Team</span></div>' +
          '<div class="kpi-val">' + stuTotal + '</div>' +
          '<div class="kpi-sub">' + (phdCnt ? (phdCnt + " Ph.D. · ") : "") + msCnt + " M.S. · " + ugCnt + " UG</div>" +
        '</div>' +
        '<div class="kpi-card" style="cursor:pointer" data-nav="alumni">' +
          '<div class="kpi-label"><span>Graduated Alumni</span>' + (pendingCnt ? '<span class="badge badge-warn">' + pendingCnt + ' pending</span>' : '<span class="badge">Verified</span>') + '</div>' +
          '<div class="kpi-val">' + alumTotal + '</div>' +
          '<div class="kpi-sub">Ph.D., M.S. &amp; B.Sc. cohorts</div>' +
        '</div>' +
        '<div class="kpi-card" style="cursor:pointer" data-nav="publications">' +
          '<div class="kpi-label"><span>Publications</span><span class="badge">DOI / ORCID</span></div>' +
          '<div class="kpi-val">' + pubTotal + '</div>' +
          '<div class="kpi-sub">Journals, conferences &amp; books</div>' +
        '</div>' +
        '<div class="kpi-card" style="cursor:pointer" data-nav="projects">' +
          '<div class="kpi-label"><span>Funded Projects</span><span class="badge badge-ok">' + ongoingCnt + ' ongoing</span></div>' +
          '<div class="kpi-val">' + (ongoingCnt + compCnt) + '</div>' +
          '<div class="kpi-sub">' + ongoingCnt + ' ongoing · ' + compCnt + ' recently completed</div>' +
        '</div>' +
      '</div>' +

      '<div class="surface-card">' +
        '<div class="surface-card-head">' +
          '<h2>BAU Website Pages &amp; Live Auto-Sync Status</h2>' +
          '<span style="font-size:12px;color:var(--text-muted)">Click <strong>Publish Live</strong> in the top bar after editing to update ngl.bau.edu.bd automatically</span>' +
        '</div>' +
        '<div class="table-scroll">' +
          '<table class="data-grid">' +
            '<thead><tr><th>Page</th><th>BAU Menu Path</th><th>Content Summary</th><th>Live Status</th><th style="text-align:right">Actions</th></tr></thead>' +
            '<tbody>' + pageRows + '</tbody>' +
          '</table>' +
        '</div>' +
      '</div>'
    );
  }

  /* ---------- 6.2 LAB HEAD APPROVAL QUEUE ---------- */
  function buildApprovalView() {
    var list = state.pendingAlumni || [];

    var cardsHtml = "";
    if (!list.length) {
      cardsHtml =
        '<div class="surface-card">' +
          '<div class="empty-box">' +
            '<div style="font-weight:700;color:var(--text-primary);font-size:14.5px;margin-bottom:4px">Lab Head Approval Queue is Clear</div>' +
            '<div>When B.Sc., M.S., or Ph.D. students complete their degree in <strong>Current Students</strong>, send them here for final verification before publishing to Alumni.</div>' +
            '<div style="margin-top:14px"><button type="button" class="btn" data-nav="students">Go to Current Students</button></div>' +
          '</div>' +
        '</div>';
    } else {
      cardsHtml = Gen.PERSON_CARD_STYLE + '<div class="approval-grid">' + list.map(function (item, idx) {
        var opts = ALUMNI_COHORTS.map(function (c) {
          return '<option value="' + esc(c.key) + '"' + (item.targetCohort === c.key ? " selected" : "") + '>' + esc(c.short) + " Alumni</option>";
        }).join("");
        var fromLabel = item.fromCohort ? cohortShort(STUDENT_COHORTS, item.fromCohort) : "Current Students";
        var itemForCard = Cloud.clone(item);
        itemForCard.photo = resolveAvatarPreviewSrc(item.photo);
        var alStatus = /^phd/i.test(item.targetCohort || "") ? "Ph.D. Graduate" : (/^ms/i.test(item.targetCohort || "") ? "M.S. Graduate" : "B.Sc. Graduate");

        return (
          '<div class="approval-card">' +
            '<div style="padding:11px 14px;border-bottom:1px solid var(--border);background:var(--surface-subtle);display:flex;align-items:center;justify-content:space-between;gap:10px">' +
              '<span class="badge" style="flex-shrink:0">From ' + esc(fromLabel) + '</span>' +
              '<select class="sel" style="width:auto;max-width:195px;min-width:0;height:30px;padding:0 26px 0 10px;font-size:12px;font-weight:600" data-act="pa-target-change" data-idx="' + idx + '">' + opts + '</select>' +
            '</div>' +
            '<div style="padding:16px;background:#F4F5EC">' +
              Gen.buildSinglePersonCard(itemForCard, state.alumni.autoSearchFallback, false, alStatus, idx % 6) +
            '</div>' +
            '<div style="padding:11px 14px;border-top:1px solid var(--border);display:flex;align-items:center;gap:6px;flex-wrap:nowrap">' +
              '<button type="button" class="btn btn-sm btn-primary" style="flex:1;min-width:0" data-act="pa-approve" data-idx="' + idx + '">Approve to Alumni</button>' +
              '<button type="button" class="btn btn-sm" style="flex-shrink:0" data-act="pa-edit" data-idx="' + idx + '">Edit</button>' +
              '<button type="button" class="btn btn-sm" style="flex-shrink:0" data-act="pa-return" data-idx="' + idx + '" title="Move back to Current Students">Return</button>' +
              '<button type="button" class="btn btn-sm btn-danger" style="flex-shrink:0;padding:0 9px" data-act="pa-remove" data-idx="' + idx + '" title="Remove">&#10005;</button>' +
            '</div>' +
          '</div>'
        );
      }).join("") + '</div>';
    }

    return (
      '<div class="view-head">' +
        '<div>' +
          '<h1>Lab Head Alumni Approval</h1>' +
          '<p>Verify graduated student cards before publishing them to the public Alumni directory.</p>' +
        '</div>' +
        '<div class="view-actions">' +
          (list.length ? '<button type="button" class="btn btn-primary" data-act="pa-approve-all">Approve All (' + list.length + ') &rarr; Alumni</button>' : "") +
          '<button type="button" class="btn" data-nav="alumni">View Alumni Directory</button>' +
        '</div>' +
      '</div>' +
      cardsHtml
    );
  }

  /* ---------- 6.3 FORM APPLICANTS: LAB HEAD ANALYTICS, DOSSIER & ONBOARDING ---------- */
  function applicantUniqueKey(app) {
    if (!app) return "";
    var em = String(app.email || "").toLowerCase().trim();
    var nm = String(app.name || "").toLowerCase().trim();
    var sid = String(app.studentId || "").toLowerCase().trim();
    return (em || nm) + "|" + sid;
  }

  function isStudentAlreadyInLab(app) {
    if (!app) return false;
    var nmLow = String(app.name || "").trim().toLowerCase();
    var emLow = String(app.email || "").trim().toLowerCase();
    for (var i = 0; i < STUDENT_COHORTS.length; i++) {
      var arr = state.students[STUDENT_COHORTS[i].key] || [];
      for (var j = 0; j < arr.length; j++) {
        var p = arr[j];
        if (!p) continue;
        if (nmLow && String(p.name || "").trim().toLowerCase() === nmLow) return true;
        if (emLow && String(p.email || "").trim().toLowerCase() === emLow) return true;
      }
    }
    return false;
  }

  function isPersonInLabOrAlumni(app) {
    if (!app) return false;
    if (isStudentAlreadyInLab(app)) return true;
    var nmLow = String(app.name || "").trim().toLowerCase();
    var emLow = String(app.email || "").trim().toLowerCase();
    var pend = state.pendingAlumni || [];
    var i, j, p, arr;
    for (j = 0; j < pend.length; j++) {
      p = pend[j];
      if (!p) continue;
      if (nmLow && String(p.name || "").trim().toLowerCase() === nmLow) return true;
      if (emLow && String(p.email || "").trim().toLowerCase() === emLow) return true;
    }
    for (i = 0; i < ALUMNI_COHORTS.length; i++) {
      arr = (state.alumni && state.alumni[ALUMNI_COHORTS[i].key]) || [];
      for (j = 0; j < arr.length; j++) {
        p = arr[j];
        if (!p) continue;
        if (nmLow && String(p.name || "").trim().toLowerCase() === nmLow) return true;
        if (emLow && String(p.email || "").trim().toLowerCase() === emLow) return true;
      }
    }
    return false;
  }

  function isApplicantImported(app) {
    return isPersonInLabOrAlumni(app);
  }

  function releaseDeletedMemberToPending(person) {
    if (!person) return;
    var nmLow = String(person.name || "").trim().toLowerCase();
    var emLow = String(person.email || "").trim().toLowerCase();
    if (Array.isArray(state.importedApplicants)) {
      state.importedApplicants = state.importedApplicants.filter(function (k) {
        var prefix = String(k || "").split("|")[0];
        return !((emLow && prefix === emLow) || (nmLow && prefix === nmLow));
      });
    }
    if (Array.isArray(state.selectedApplicantsHistory)) {
      state.selectedApplicantsHistory = state.selectedApplicantsHistory.filter(function (h) {
        if (!h) return false;
        var hEm = String(h.email || "").trim().toLowerCase();
        var hNm = String(h.name || "").trim().toLowerCase();
        return !((emLow && hEm === emLow) || (nmLow && hNm === nmLow));
      });
    }
    if (state.applicantPortraits && typeof state.applicantPortraits === "object") {
      Object.keys(state.applicantPortraits).forEach(function (k) {
        var prefix = String(k || "").split("|")[0];
        if ((emLow && prefix === emLow) || (nmLow && prefix === nmLow)) {
          delete state.applicantPortraits[k];
        }
      });
    }
    Object.keys(applicantPhotoOverrides).forEach(function (k) {
      var prefix = String(k || "").split("|")[0];
      if ((emLow && prefix === emLow) || (nmLow && prefix === nmLow)) {
        delete applicantPhotoOverrides[k];
      }
    });
  }

  function photoUrlBelongsToPerson(photoUrl, personName) {
    var u = String(photoUrl || "").trim();
    if (!u) return false;
    if (/^data:image\//i.test(u)) return true;
    var fname = Cloud.extractPublicPhotoFilename ? Cloud.extractPublicPhotoFilename(u) : "";
    if (!fname) return true;
    var expectedSlug = Cropper.slugifyName ? Cropper.slugifyName(personName || "") : "";
    if (!expectedSlug || expectedSlug === "member" || expectedSlug === "applicant") return true;
    return fname.toLowerCase().indexOf(expectedSlug.toLowerCase()) === 0;
  }

  function buildUsedPhotoFilenameMap() {
    var used = {};
    function mark(url, ownerName) {
      if (!url || !Cloud.extractPublicPhotoFilename) return;
      var fn = Cloud.extractPublicPhotoFilename(url);
      if (fn) {
        var key = fn.toLowerCase();
        used[key] = used[key] ? (used[key] + ", " + ownerName) : (ownerName || "Active Member");
      }
    }
    if (state.labHead && state.labHead.photoUrl) mark(state.labHead.photoUrl, "Lab Head");
    STUDENT_COHORTS.forEach(function (c) {
      (state.students[c.key] || []).forEach(function (p) { if (p && p.photo) mark(p.photo, p.name || "Student"); });
    });
    (state.pendingAlumni || []).forEach(function (p) { if (p && p.photo) mark(p.photo, p.name || "Pending Alumni"); });
    ALUMNI_COHORTS.forEach(function (c) {
      (state.alumni[c.key] || []).forEach(function (p) { if (p && p.photo) mark(p.photo, p.name || "Alumni"); });
    });
    return used;
  }

  function maybeDeleteUnreferencedPhoto(oldPhotoUrl) {
    var u = String(oldPhotoUrl || "").trim();
    if (!u || !Cloud.extractPublicPhotoFilename || !Cloud.deletePublicPhotoByFilename) return;
    var fn = Cloud.extractPublicPhotoFilename(u);
    if (!fn) return;
    var usedMap = buildUsedPhotoFilenameMap();
    if (usedMap[fn.toLowerCase()]) return;
    if (Cropper.forgetCachedPortrait) Cropper.forgetCachedPortrait(u);
    Cloud.deletePublicPhotoByFilename(fn);
  }

  var autoHealRunning = false;
  function autoHealDuplicateStudentPhotosFromSheet() {
    if (autoHealRunning || isSampleApplicantsMode || !loadedApplicants.length || !state.googleSheetApiUrl) return;
    var photoCounts = {};
    STUDENT_COHORTS.forEach(function (c) {
      (state.students[c.key] || []).forEach(function (p) {
        if (p && p.photo) photoCounts[p.photo] = (photoCounts[p.photo] || 0) + 1;
      });
    });

    var needsHeal = [];
    STUDENT_COHORTS.forEach(function (c) {
      (state.students[c.key] || []).forEach(function (p) {
        if (!p || !p.name) return;
        var isDupMismatch = p.photo && photoCounts[p.photo] > 1 && !photoUrlBelongsToPerson(p.photo, p.name);
        var isEmpty = !p.photo;
        if (!isDupMismatch && !isEmpty) return;
        var emLow = String(p.email || "").trim().toLowerCase();
        var nmLow = String(p.name || "").trim().toLowerCase();
        var matchApp = loadedApplicants.find(function (a) {
          if (!a || !a.photoDriveId) return false;
          return (emLow && String(a.email || "").trim().toLowerCase() === emLow) ||
                 (nmLow && String(a.name || "").trim().toLowerCase() === nmLow);
        });
        if (matchApp) needsHeal.push({ stu: p, app: matchApp });
      });
    });

    if (!needsHeal.length) return;
    autoHealRunning = true;
    var healedNames = [];
    var chain = Promise.resolve();
    needsHeal.forEach(function (pair) {
      chain = chain.then(function () {
        return Imp.fetchGoogleDrivePhotoDataUri(state.googleSheetApiUrl, state.googleSheetApiKey, pair.app.photoDriveId, false)
          .then(function (dataUri) {
            cacheAndApplyDriveThumb(pair.app.photoDriveId, dataUri, true);
            return Cropper.autoConvertAndHostPortrait(dataUri, pair.stu.name);
          })
          .then(function (res) {
            if (res && res.url) {
              var uKey = applicantUniqueKey(pair.app);
              pair.stu.photo = res.url;
              applicantPhotoOverrides[uKey] = res.url;
              if (!state.applicantPortraits || typeof state.applicantPortraits !== "object") state.applicantPortraits = {};
              state.applicantPortraits[uKey] = res.url;
              healedNames.push(pair.stu.name);
            }
          })
          .catch(function () {});
      });
    });
    chain.then(function () {
      autoHealRunning = false;
      if (healedNames.length) {
        commitChange();
        showToast("Auto-restored original portrait(s) from Google Form for: " + healedNames.join(", "));
      }
    });
  }

  function isApplicantArchived(app) {
    var k = applicantUniqueKey(app);
    return (state.archivedApplicants || []).indexOf(k) !== -1;
  }

  function findSavedLabPhotoForApplicant(app) {
    if (!app) return "";
    var nmLow = String(app.name || "").trim().toLowerCase();
    var emLow = String(app.email || "").trim().toLowerCase();
    var i, j, arr, p;

    for (i = 0; i < STUDENT_COHORTS.length; i++) {
      arr = (state.students && state.students[STUDENT_COHORTS[i].key]) || [];
      for (j = 0; j < arr.length; j++) {
        p = arr[j];
        if (!p || !p.photo) continue;
        if ((emLow && String(p.email || "").trim().toLowerCase() === emLow) ||
            (nmLow && String(p.name || "").trim().toLowerCase() === nmLow)) {
          return p.photo;
        }
      }
    }
    var pend = state.pendingAlumni || [];
    for (j = 0; j < pend.length; j++) {
      p = pend[j];
      if (!p || !p.photo) continue;
      if ((emLow && String(p.email || "").trim().toLowerCase() === emLow) ||
          (nmLow && String(p.name || "").trim().toLowerCase() === nmLow)) {
        return p.photo;
      }
    }
    for (i = 0; i < ALUMNI_COHORTS.length; i++) {
      arr = (state.alumni && state.alumni[ALUMNI_COHORTS[i].key]) || [];
      for (j = 0; j < arr.length; j++) {
        p = arr[j];
        if (!p || !p.photo) continue;
        if ((emLow && String(p.email || "").trim().toLowerCase() === emLow) ||
            (nmLow && String(p.name || "").trim().toLowerCase() === nmLow)) {
          return p.photo;
        }
      }
    }
    return "";
  }

  function downscaleToThumbDataUri(rawDataUri) {
    return new Promise(function (resolve) {
      if (!rawDataUri) { resolve(""); return; }
      var img = new Image();
      img.onload = function () {
        try {
          var iw = img.naturalWidth || img.width || 144;
          var ih = img.naturalHeight || img.height || 144;
          var size = 144;
          var cv = document.createElement("canvas");
          cv.width = size;
          cv.height = size;
          var ctx = cv.getContext("2d");
          ctx.fillStyle = "#FFFFFF";
          ctx.fillRect(0, 0, size, size);
          var sc = Math.max(size / iw, size / ih);
          var ox = (size - iw * sc) / 2;
          var oy = Math.min(0, (size - ih * sc) * 0.14);
          ctx.drawImage(img, ox, oy, iw * sc, ih * sc);
          resolve(cv.toDataURL("image/jpeg", 0.82));
        } catch (e) {
          resolve(rawDataUri.length < 65000 ? rawDataUri : "");
        }
      };
      img.onerror = function () { resolve(""); };
      img.src = rawDataUri;
    });
  }

  function applyDriveAvatarToDom(driveId, srcUrl) {
    if (!driveId || !srcUrl) return;
    var nodes = document.querySelectorAll('[data-drive-avatar="' + driveId.replace(/"/g, "") + '"]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.tagName === "IMG") {
        if (!el.getAttribute("src")) el.src = srcUrl;
      } else if (el.parentNode) {
        var nm = el.getAttribute("data-person-name") || "";
        var img = document.createElement("img");
        if (el.id) img.id = el.id;
        img.className = el.className;
        img.src = srcUrl;
        img.alt = nm;
        img.setAttribute("data-person-name", nm);
        img.setAttribute("data-drive-avatar", driveId);
        el.parentNode.replaceChild(img, el);
      }
    }
  }

  function cacheAndApplyDriveThumb(driveId, rawDataUri, isFullRes) {
    if (!driveId || !rawDataUri) return Promise.resolve("");
    if (isFullRes) {
      applicantFullDriveCache[driveId] = rawDataUri;
    }
    return downscaleToThumbDataUri(rawDataUri).then(function (compact) {
      var finalThumb = compact || (rawDataUri.length < 80000 ? rawDataUri : "");
      if (finalThumb) {
        applicantDriveThumbCache[driveId] = finalThumb;
        persistApplicantThumbs();
        applyDriveAvatarToDom(driveId, finalThumb);
      }
      return finalThumb;
    });
  }

  function pumpApplicantThumbnails() {
    if (thumbPumpRunning || isSampleApplicantsMode) return;
    var apiUrl = String(state.googleSheetApiUrl || "").trim();
    if (!apiUrl || !loadedApplicants.length) return;

    var missing = [];
    var seen = {};
    loadedApplicants.forEach(function (a) {
      var did = a && a.photoDriveId;
      if (!did || seen[did] || applicantThumbFailedMap[did]) return;
      if (applicantDriveThumbCache[did]) return;
      var uKey = applicantUniqueKey(a);
      if (applicantPhotoOverrides[uKey] && photoUrlBelongsToPerson(applicantPhotoOverrides[uKey], a.name)) return;
      if (state.applicantPortraits && state.applicantPortraits[uKey] && photoUrlBelongsToPerson(state.applicantPortraits[uKey], a.name)) return;
      var savedPh = findSavedLabPhotoForApplicant(a);
      if (savedPh && photoUrlBelongsToPerson(savedPh, a.name)) return;
      seen[did] = true;
      missing.push(did);
    });

    if (!missing.length) return;
    thumbPumpRunning = true;

    function runIndividualFallbackQueue(idsQueue) {
      var cursor = 0;
      var concurrency = 3;
      function worker() {
        if (cursor >= idsQueue.length) return Promise.resolve();
        var nextId = idsQueue[cursor++];
        return Imp.fetchGoogleDrivePhotoDataUri(apiUrl, state.googleSheetApiKey, nextId, true)
          .then(function (dUri) {
            return cacheAndApplyDriveThumb(nextId, dUri, false);
          })
          .catch(function () {
            applicantThumbFailedMap[nextId] = true;
          })
          .then(worker);
      }
      var workers = [];
      for (var w = 0; w < Math.min(concurrency, idsQueue.length); w++) {
        workers.push(worker());
      }
      return Promise.all(workers);
    }

    function runBatchChunks(chunks, cIdx) {
      if (cIdx >= chunks.length) return Promise.resolve();
      var batch = chunks[cIdx];
      return Imp.fetchGoogleDriveThumbBatch(apiUrl, state.googleSheetApiKey, batch)
        .then(function (res) {
          if (!res || !res.supported) {
            batchThumbsUnsupported = true;
            var remaining = [];
            for (var r = cIdx; r < chunks.length; r++) remaining = remaining.concat(chunks[r]);
            return runIndividualFallbackQueue(remaining);
          }
          var jobs = [];
          batch.forEach(function (id) {
            if (res.thumbs && res.thumbs[id]) {
              jobs.push(cacheAndApplyDriveThumb(id, res.thumbs[id], false));
            } else {
              applicantThumbFailedMap[id] = true;
            }
          });
          return Promise.all(jobs).then(function () {
            return runBatchChunks(chunks, cIdx + 1);
          });
        });
    }

    var promiseChain;
    if (batchThumbsUnsupported || typeof Imp.fetchGoogleDriveThumbBatch !== "function") {
      promiseChain = runIndividualFallbackQueue(missing);
    } else {
      var chunks = [];
      for (var i = 0; i < missing.length; i += 10) {
        chunks.push(missing.slice(i, i + 10));
      }
      promiseChain = runBatchChunks(chunks, 0);
    }

    promiseChain.then(function () {
      thumbPumpRunning = false;
    }).catch(function () {
      thumbPumpRunning = false;
    });
  }

  function getApplicantAvatarSrc(app) {
    var uKey = applicantUniqueKey(app);
    if (applicantPhotoOverrides[uKey] && photoUrlBelongsToPerson(applicantPhotoOverrides[uKey], app.name)) {
      return resolveAvatarPreviewSrc(applicantPhotoOverrides[uKey]);
    }
    if (state.applicantPortraits && state.applicantPortraits[uKey] && photoUrlBelongsToPerson(state.applicantPortraits[uKey], app.name)) {
      return resolveAvatarPreviewSrc(state.applicantPortraits[uKey]);
    }
    var savedLabPhoto = findSavedLabPhotoForApplicant(app);
    if (savedLabPhoto && photoUrlBelongsToPerson(savedLabPhoto, app.name)) {
      return resolveAvatarPreviewSrc(savedLabPhoto);
    }
    if (app.photoDriveId && applicantDriveThumbCache[app.photoDriveId]) {
      return applicantDriveThumbCache[app.photoDriveId];
    }
    return "";
  }

  function collectApplicantYears() {
    var map = {};
    loadedApplicants.forEach(function (a) {
      if (a.intakeYear) map[a.intakeYear] = true;
    });
    return Object.keys(map).sort().reverse();
  }

  function getFilteredApplicantEntries(opts) {
    opts = opts || {};
    var lvl = opts.ignoreLevel ? "all" : applicantLevelFilter;
    var yr = applicantYearFilter;
    var mode = opts.forceMode || (applicantSubTab === "archived" ? "archived" : "pending");
    var q = opts.ignoreSearch ? "" : searches.applicants.toLowerCase().trim();

    var list = loadedApplicants.map(function (a, i) {
      return { app: a, idx: i };
    }).filter(function (entry) {
      var a = entry.app;
      var imp = isApplicantImported(a);
      var arch = isApplicantArchived(a);

      if (yr !== "all" && a.intakeYear !== yr) return false;
      if (lvl !== "all" && a.levelGroup !== lvl) return false;
      if (!opts.ignoreTier && applicantHighCgpaOnly && (a.numericCgpa == null || a.numericCgpa < 3.5)) return false;

      if (mode === "pending" && (imp || arch)) return false;
      if (mode === "archived" && !arch) return false;
      if (mode === "selected" && !imp) return false;

      if (q) {
        var hay = [a.name, a.email, a.studentId, a.regNo, a.researchInterest, a.skills, a.levelSemester, a.track].join(" ").toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    if (opts.applySort && applicantSort === "cgpa") {
      list.sort(function (x, y) {
        return (y.app.numericCgpa || 0) - (x.app.numericCgpa || 0);
      });
    }
    return list;
  }

  function getCombinedSelectedHistory() {
    var out = [];
    var seen = {};
    function makeKey(o) {
      var em = String(o.email || "").trim().toLowerCase();
      var sid = String(o.studentId || "").trim().toLowerCase();
      var nm = String(o.name || "").trim().toLowerCase();
      return (em || nm) + "|" + sid;
    }
    (state.selectedApplicantsHistory || []).forEach(function (h, hIdx) {
      if (!h || !h.name) return;
      if (!isPersonInLabOrAlumni(h)) return;
      var k = makeKey(h);
      seen[k] = true;
      var savedPhoto = findSavedLabPhotoForApplicant(h) || h.photo || "";
      out.push({
        source: "history",
        histIdx: hIdx,
        name: h.name,
        email: h.email || "",
        phone: h.phone || "",
        studentId: h.studentId || "",
        regNo: h.regNo || "",
        track: h.track || "",
        levelSemester: h.levelSemester || "",
        cgpa: h.cgpa || "",
        researchInterest: h.researchInterest || "",
        skills: h.skills || "",
        cohortKey: h.cohortKey || "",
        selectedAt: h.selectedAt || "",
        photo: savedPhoto,
        photoDriveId: h.photoDriveId || ""
      });
    });
    /* Also include any approved applicant still present in loadedApplicants (e.g. before Sheet row removal) */
    loadedApplicants.forEach(function (a, aIdx) {
      if (!a || !isApplicantImported(a)) return;
      var k = makeKey(a);
      if (seen[k]) return;
      seen[k] = true;
      out.push({
        source: "sheet",
        sheetIdx: aIdx,
        name: a.name,
        email: a.email || "",
        phone: a.phone || "",
        studentId: a.studentId || "",
        regNo: a.regNo || "",
        track: a.track || "",
        levelSemester: a.levelSemester || "",
        cgpa: a.numericCgpa != null ? a.numericCgpa.toFixed(2) : (a.cgpa || ""),
        researchInterest: a.researchInterest || "",
        skills: a.cleanedSkills || a.skills || "",
        cohortKey: a.suggestedCohort || "",
        selectedAt: a.timestamp ? a.timestamp.split(" ")[0] : "",
        photo: getApplicantAvatarSrc(a, aIdx),
        photoDriveId: a.photoDriveId || ""
      });
    });
    return out;
  }

  function buildSelectedApplicantsSubView() {
    var q = searches.applicants.toLowerCase().trim();
    var allSel = getCombinedSelectedHistory().filter(function (item) {
      if (!q) return true;
      var hay = [item.name, item.email, item.studentId, item.regNo, item.researchInterest, item.skills].join(" ").toLowerCase();
      return hay.indexOf(q) !== -1;
    });

    var tableHtml = !allSel.length
      ? '<div class="empty-box"><div style="font-weight:700;color:var(--text-primary);margin-bottom:4px">No selected applicants recorded yet</div><div>When you click <strong>Add to Lab</strong> on a pending applicant, they move here and into <strong>Current Students</strong> automatically.</div></div>'
      : '<div class="table-scroll"><table class="data-grid">' +
          '<thead><tr>' +
            '<th style="width:44px">#</th>' +
            '<th>Selected Student</th>' +
            '<th>BAU ID &amp; Reg</th>' +
            '<th>CGPA</th>' +
            '<th>Placed Into Cohort</th>' +
            '<th style="text-align:right">Actions</th>' +
          '</tr></thead><tbody>' +
          allSel.map(function (it, i) {
            var cohText = it.cohortKey ? cohortShort(STUDENT_COHORTS, it.cohortKey) : (it.levelSemester || it.track || "Current Students");
            var stillInSheet = it.source === "sheet" || loadedApplicants.some(function (la) {
              var em1 = String(la.email || "").trim().toLowerCase();
              var em2 = String(it.email || "").trim().toLowerCase();
              return (em1 && em2 && em1 === em2) || (String(la.name || "").trim().toLowerCase() === String(it.name || "").trim().toLowerCase());
            });
            return (
              '<tr>' +
                '<td class="tabular" style="font-size:12px;font-weight:700;color:var(--text-muted)">' + (i + 1) + '</td>' +
                '<td>' +
                  '<div class="person-cell">' +
                    renderAvatarSm({ name: it.name, photo: it.photo }, it.photoDriveId) +
                    '<div>' +
                      '<div class="person-name">' + esc(it.name) + ' <span class="badge badge-ok" style="margin-left:4px">In Lab &#10003;</span></div>' +
                      '<div class="person-sub">' + esc(it.email || "") + (it.selectedAt ? (" · Selected " + esc(it.selectedAt)) : "") + '</div>' +
                    '</div>' +
                  '</div>' +
                '</td>' +
                '<td><div style="font-size:12.5px;font-weight:600">ID: ' + esc(it.studentId || "—") + '</div><div class="person-sub">Reg: ' + esc(it.regNo || "—") + '</div></td>' +
                '<td><span class="badge badge-teal tabular" style="font-weight:700">' + esc(it.cgpa || "—") + '</span></td>' +
                '<td><span class="badge badge-warn">' + esc(cohText) + '</span></td>' +
                '<td style="text-align:right">' +
                  '<div class="row-actions">' +
                    (stillInSheet && state.googleSheetApiUrl && !isSampleApplicantsMode
                      ? '<button type="button" class="btn btn-sm" data-act="app-resync-photo" data-email="' + esc(it.email) + '" data-name="' + esc(it.name) + '" title="Re-fetch original portrait from Google Form backup">Re-Sync Form Photo</button>'
                      : "") +
                    '<button type="button" class="btn btn-sm btn-primary" data-nav="students">Current Students &rarr;</button>' +
                  '</div>' +
                '</td>' +
              '</tr>'
            );
          }).join("") +
          '</tbody></table></div>';

    return (
      '<div class="toolbar-row no-print">' +
        '<div style="font-size:12.5px;color:var(--text-secondary)">Approved candidates are saved permanently in <strong>Current Students</strong> and moved out of <strong>Pending Applications</strong>.</div>' +
        '<div class="search-box">' + ICONS.search +
          '<input type="search" placeholder="Search selected students..." value="' + esc(searches.applicants) + '" data-search="applicants" />' +
        '</div>' +
      '</div>' +
      '<div class="surface-card no-print">' + tableHtml + '</div>'
    );
  }

  function buildDonutSvg(segments, total) {
    if (!total) {
      return '<svg width="128" height="128" viewBox="0 0 42 42"><circle cx="21" cy="21" r="15.9155" fill="none" stroke="#EDF2F4" stroke-width="5.5"/></svg>';
    }
    var offset = 25;
    var circles = '<circle cx="21" cy="21" r="15.9155" fill="none" stroke="#EDF2F4" stroke-width="5.5"/>';
    segments.forEach(function (seg) {
      if (!seg.count) return;
      var pct = (seg.count / total) * 100;
      circles +=
        '<circle cx="21" cy="21" r="15.9155" fill="none" stroke="' + esc(seg.color) + '" stroke-width="5.5" ' +
        'stroke-dasharray="' + pct.toFixed(2) + " " + (100 - pct).toFixed(2) + '" stroke-dashoffset="' + offset.toFixed(2) + '"/>';
      offset -= pct;
    });
    return (
      '<svg width="132" height="132" viewBox="0 0 42 42" style="flex-shrink:0">' +
        circles +
        '<text x="21" y="20.5" text-anchor="middle" fill="#0F172A" font-size="8.2" font-weight="700">' + total + '</text>' +
        '<text x="21" y="25.5" text-anchor="middle" fill="#64748B" font-size="3.6" font-weight="600">APPLICANTS</text>' +
      '</svg>'
    );
  }

  function buildApplicantAnalyticsSubView(filteredEntries) {
    /* Level breakdown uses current year/status filter without restricting level so Donut & Level Table compare all levels */
    var acrossLevels = getFilteredApplicantEntries({ ignoreLevel: true, ignoreSearch: true });

    var totalCnt = filteredEntries.length;
    var topCgpa = 0;
    var topStudentName = "—";
    var highCgpaCnt = 0;
    var selectedCnt = 0;

    filteredEntries.forEach(function (entry) {
      var a = entry.app;
      if (isApplicantImported(a)) selectedCnt++;
      if (a.numericCgpa != null) {
        if (a.numericCgpa >= 3.5) highCgpaCnt++;
        if (a.numericCgpa > topCgpa) {
          topCgpa = a.numericCgpa;
          topStudentName = a.name;
        }
      }
    });

    /* Chart 1: Donut by Level */
    var levelSegments = APPLICANT_LEVEL_GROUPS.map(function (lg) {
      var cnt = acrossLevels.filter(function (e) { return e.app.levelGroup === lg.key; }).length;
      return { key: lg.key, label: lg.label, short: lg.short, color: lg.color, count: cnt };
    });

    var donutLegendHtml = levelSegments.map(function (seg) {
      var pct = acrossLevels.length ? Math.round((seg.count / acrossLevels.length) * 100) : 0;
      var isAct = applicantLevelFilter === seg.key;
      return (
        '<div class="donut-leg-row' + (isAct ? " is-active" : "") + '" data-act="app-set-level" data-level="' + esc(isAct ? "all" : seg.key) + '" title="Click to filter by ' + esc(seg.label) + '">' +
          '<span style="display:inline-flex;align-items:center;gap:8px;font-weight:600;color:var(--text-primary)">' +
            '<span style="width:9px;height:9px;border-radius:50%;background:' + esc(seg.color) + ';display:inline-block"></span>' +
            esc(seg.label) +
          '</span>' +
          '<span class="tabular" style="font-weight:700;color:var(--text-secondary)">' + seg.count + ' <span style="font-weight:500;color:var(--text-muted)">(' + pct + '%)</span></span>' +
        '</div>'
      );
    }).join("");

    /* Chart 2: All Students' Individual CGPAs (Ranked Highest to Lowest — NO Average CGPA) */
    var rankedByCgpa = filteredEntries.slice().sort(function (x, y) {
      return (y.app.numericCgpa || 0) - (x.app.numericCgpa || 0);
    });

    var cgpaBarsHtml = !rankedByCgpa.length
      ? '<div class="empty-box" style="padding:18px">No applicants in current filter.</div>'
      : '<div class="bar-list">' + rankedByCgpa.map(function (entry, rankIdx) {
          var a = entry.app;
          var val = a.numericCgpa;
          var pct = val != null ? Math.max(8, Math.min(100, (val / 4.0) * 100)) : 4;
          var isHighest = val != null && topCgpa > 0 && Math.abs(val - topCgpa) < 0.0005;
          var fillCls = isHighest ? "gold" : (val != null && val >= 3.5 ? "emerald" : "");
          var lvlShort = cohortShort(APPLICANT_LEVEL_GROUPS, a.levelGroup);
          return (
            '<div class="bar-row clickable" data-act="app-open-dossier" data-idx="' + entry.idx + '" title="Click to open full application">' +
              '<div class="bar-meta">' +
                '<span style="font-weight:600;color:var(--text-primary);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' +
                  '<span class="tabular" style="color:var(--text-muted);margin-right:5px">#' + (rankIdx + 1) + '</span>' +
                  esc(a.name) +
                  ' <span class="badge" style="margin-left:5px;padding:1px 6px;font-size:10.5px">' + esc(lvlShort) + '</span>' +
                '</span>' +
                '<span class="tabular" style="font-weight:700;color:' + (isHighest ? "#92400E" : "var(--brand-teal)") + ';flex-shrink:0">' +
                  (val != null ? val.toFixed(2) : esc(a.cgpa || "N/A")) +
                  (isHighest ? ' <span class="badge badge-warn" style="padding:0 5px;font-size:10px">Highest</span>' : "") +
                '</span>' +
              '</div>' +
              '<div class="bar-track"><div class="bar-fill ' + fillCls + '" style="width:' + pct.toFixed(1) + '%"></div></div>' +
            '</div>'
          );
        }).join("") + '</div>';

    /* Chart 3: Technical & Co-Curricular Skills Distribution */
    var skillCounts = {};
    filteredEntries.forEach(function (entry) {
      Gen.splitTags(entry.app.cleanedSkills).forEach(function (sk) {
        skillCounts[sk] = (skillCounts[sk] || 0) + 1;
      });
    });
    var sortedSkills = Object.keys(skillCounts).sort(function (a, b) { return skillCounts[b] - skillCounts[a]; });
    var skillBarsHtml = !sortedSkills.length
      ? '<div class="empty-box" style="padding:18px">No skills listed in current filter.</div>'
      : '<div class="bar-list">' + sortedSkills.map(function (sk) {
          var c = skillCounts[sk];
          var pct = totalCnt ? Math.round((c / totalCnt) * 100) : 0;
          return (
            '<div class="bar-row">' +
              '<div class="bar-meta"><span style="font-weight:600">' + esc(sk) + '</span><span class="tabular" style="color:var(--text-secondary)">' + c + ' (' + pct + '%)</span></div>' +
              '<div class="bar-track"><div class="bar-fill" style="width:' + Math.max(6, pct) + '%"></div></div>' +
            '</div>'
          );
        }).join("") + '</div>';

    /* Chart 4: Research Interest Areas */
    var domainCounts = {};
    filteredEntries.forEach(function (entry) {
      var d = entry.app.researchDomain || "General Smart Agriculture";
      domainCounts[d] = (domainCounts[d] || 0) + 1;
    });
    var sortedDomains = Object.keys(domainCounts).sort(function (a, b) { return domainCounts[b] - domainCounts[a]; });
    var domainBarsHtml = !sortedDomains.length
      ? '<div class="empty-box" style="padding:18px">No research topics in current filter.</div>'
      : '<div class="bar-list">' + sortedDomains.map(function (dm) {
          var c = domainCounts[dm];
          var pct = totalCnt ? Math.round((c / totalCnt) * 100) : 0;
          return (
            '<div class="bar-row">' +
              '<div class="bar-meta"><span style="font-weight:600">' + esc(dm) + '</span><span class="tabular" style="color:var(--text-secondary)">' + c + ' (' + pct + '%)</span></div>' +
              '<div class="bar-track"><div class="bar-fill emerald" style="width:' + Math.max(6, pct) + '%"></div></div>' +
            '</div>'
          );
        }).join("") + '</div>';

    /* Level-Wise Summary Comparison Table (All 4 Levels Side-by-Side — Highest CGPA, No Average CGPA) */
    var levelMatrixRows = APPLICANT_LEVEL_GROUPS.map(function (lg) {
      var groupItems = acrossLevels.filter(function (e) { return e.app.levelGroup === lg.key; });
      var gMax = 0;
      var gTopName = "—";
      var gHighCnt = 0;
      var gSelCnt = 0;
      var gSkMap = {};

      groupItems.forEach(function (e) {
        var a = e.app;
        if (isApplicantImported(a)) gSelCnt++;
        if (a.numericCgpa != null) {
          if (a.numericCgpa >= 3.5) gHighCnt++;
          if (a.numericCgpa > gMax) { gMax = a.numericCgpa; gTopName = a.name; }
        }
        Gen.splitTags(a.cleanedSkills).forEach(function (sk) { gSkMap[sk] = (gSkMap[sk] || 0) + 1; });
      });

      var topSkill = Object.keys(gSkMap).sort(function (a, b) { return gSkMap[b] - gSkMap[a]; })[0] || "—";

      return (
        '<tr>' +
          '<td style="font-weight:700;color:var(--text-primary)">' + esc(lg.label) + '</td>' +
          '<td class="tabular" style="font-weight:700">' + groupItems.length + '</td>' +
          '<td>' + (gMax > 0 ? ('<span class="badge badge-warn tabular" style="font-weight:700">' + gMax.toFixed(2) + '</span> <span style="font-size:12px;color:var(--text-secondary)">' + esc(gTopName) + '</span>') : '<span style="color:var(--text-muted)">—</span>') + '</td>' +
          '<td class="tabular">' + (groupItems.length ? (gHighCnt + " of " + groupItems.length) : "0") + '</td>' +
          '<td>' + (topSkill !== "—" ? '<span class="skill-chip">' + esc(topSkill) + '</span>' : "—") + '</td>' +
          '<td>' + (gSelCnt > 0 ? '<span class="badge badge-ok tabular">' + gSelCnt + ' Added</span>' : '<span style="color:var(--text-muted)">0</span>') + '</td>' +
          '<td style="text-align:right">' +
            '<button type="button" class="btn btn-sm" data-act="app-inspect-level" data-level="' + esc(lg.key) + '"' + (!groupItems.length ? " disabled" : "") + '>View Records &rarr;</button>' +
          '</td>' +
        '</tr>'
      );
    }).join("");

    return (
      '<div class="kpi-grid">' +
        '<div class="kpi-card">' +
          '<div class="kpi-label"><span>Applicants in View</span><span class="badge badge-teal">' + esc(applicantLevelFilter === "all" ? "All Levels" : cohortShort(APPLICANT_LEVEL_GROUPS, applicantLevelFilter)) + '</span></div>' +
          '<div class="kpi-val">' + totalCnt + '</div>' +
          '<div class="kpi-sub">' + Math.max(0, totalCnt - selectedCnt) + ' not yet selected</div>' +
        '</div>' +
        '<div class="kpi-card">' +
          '<div class="kpi-label"><span>Highest CGPA</span><span class="badge badge-warn">Top Rank</span></div>' +
          '<div class="kpi-val">' + (topCgpa > 0 ? topCgpa.toFixed(2) : "—") + '</div>' +
          '<div class="kpi-sub" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(topStudentName) + '</div>' +
        '</div>' +
        '<div class="kpi-card">' +
          '<div class="kpi-label"><span>CGPA &ge; 3.50</span><span class="badge">Academic Tier</span></div>' +
          '<div class="kpi-val">' + highCgpaCnt + ' <span style="font-size:15px;font-weight:500;color:var(--text-muted)">/ ' + totalCnt + '</span></div>' +
          '<div class="kpi-sub">' + (totalCnt ? Math.round((highCgpaCnt / totalCnt) * 100) : 0) + '% of filtered pool</div>' +
        '</div>' +
        '<div class="kpi-card">' +
          '<div class="kpi-label"><span>Selected into Lab</span><span class="badge badge-ok">Onboarded</span></div>' +
          '<div class="kpi-val">' + selectedCnt + '</div>' +
          '<div class="kpi-sub">Added to Current Students</div>' +
        '</div>' +
      '</div>' +

      '<div class="analytics-grid">' +
        '<div class="chart-card">' +
          '<div class="chart-head"><h3>Applicants by Program &amp; Level</h3><span style="font-size:11.5px;color:var(--text-muted)">Click a level to filter</span></div>' +
          '<div class="chart-body"><div class="donut-layout">' + buildDonutSvg(levelSegments, acrossLevels.length) + '<div class="donut-leg">' + donutLegendHtml + '</div></div></div>' +
        '</div>' +

        '<div class="chart-card">' +
          '<div class="chart-head"><h3>All Applicants\' Individual CGPAs (' + rankedByCgpa.length + ')</h3><span style="font-size:11.5px;color:var(--text-muted)">Ranked highest &rarr; lowest</span></div>' +
          '<div class="chart-body">' + cgpaBarsHtml + '</div>' +
        '</div>' +

        '<div class="chart-card">' +
          '<div class="chart-head"><h3>Technical &amp; Co-Curricular Skills</h3><span style="font-size:11.5px;color:var(--text-muted)">Team balance</span></div>' +
          '<div class="chart-body">' + skillBarsHtml + '</div>' +
        '</div>' +

        '<div class="chart-card">' +
          '<div class="chart-head"><h3>Research Interest Areas</h3><span style="font-size:11.5px;color:var(--text-muted)">Topic distribution</span></div>' +
          '<div class="chart-body">' + domainBarsHtml + '</div>' +
        '</div>' +
      '</div>' +

      '<div class="surface-card">' +
        '<div class="surface-card-head">' +
          '<h2>Level-Wise Applicant Breakdown</h2>' +
          '<span style="font-size:12px;color:var(--text-muted)">Side-by-side cohort comparison across degree tracks</span>' +
        '</div>' +
        '<div class="table-scroll"><table class="data-grid">' +
          '<thead><tr><th>Program / Level</th><th>Applied</th><th>Highest CGPA</th><th>CGPA &ge; 3.50</th><th>Most Common Skill</th><th>Selected</th><th style="text-align:right">Inspect</th></tr></thead>' +
          '<tbody>' + levelMatrixRows + '</tbody>' +
        '</table></div>' +
      '</div>'
    );
  }

  function buildApplicantRecordsSubView(filteredEntries) {
    var topCgpa = 0;
    filteredEntries.forEach(function (e) {
      if ((e.app.numericCgpa || 0) > topCgpa) topCgpa = e.app.numericCgpa;
    });

    var allChecked = filteredEntries.length > 0 && filteredEntries.every(function (e) {
      return Boolean(selectedRows["app:" + e.idx]);
    });

    var tableHtml = !filteredEntries.length
      ? '<div class="empty-box">No applicants match the active filter.</div>'
      : '<div class="table-scroll"><table class="data-grid">' +
          '<thead><tr>' +
            '<th style="width:36px"><input type="checkbox" id="chk-all-applicants"' + (allChecked ? " checked" : "") + ' /></th>' +
            '<th>Applicant</th>' +
            '<th>Level &amp; BAU ID</th>' +
            '<th>CGPA</th>' +
            '<th>Research Interest &amp; Skills</th>' +
            '<th>CV</th>' +
            '<th>Final Selection</th>' +
          '</tr></thead><tbody>' +
          filteredEntries.map(function (entry) {
            var a = entry.app;
            var idx = entry.idx;
            var rKey = "app:" + idx;
            var isSel = Boolean(selectedRows[rKey]);
            var imported = isApplicantImported(a);
            var archived = isApplicantArchived(a);
            var targetCoh = applicantTargetOverrides[applicantUniqueKey(a)] || a.suggestedCohort || "ug3";
            var avatarSrc = getApplicantAvatarSrc(a, idx);
            var sks = Gen.splitTags(a.cleanedSkills).slice(0, 3);
            var isTop = a.numericCgpa != null && topCgpa > 0 && Math.abs(a.numericCgpa - topCgpa) < 0.0005;

            return (
              '<tr class="' + (isSel ? "is-selected" : "") + '">' +
                '<td><input type="checkbox" data-sel-row="' + rKey + '"' + (isSel ? " checked" : "") + ' /></td>' +
                '<td style="cursor:pointer" data-act="app-open-dossier" data-idx="' + idx + '">' +
                  '<div class="person-cell">' +
                    renderAvatarSm({ name: a.name, photo: avatarSrc }, a.photoDriveId) +
                    '<div>' +
                      '<div class="person-name">' + esc(a.name) + (imported ? ' <span class="badge badge-ok" style="margin-left:4px">Selected &#10003;</span>' : "") + '</div>' +
                      '<div class="person-sub">' + esc(a.timestamp ? a.timestamp.split(" ")[0] : "") + (a.email ? (" · " + esc(a.email)) : "") + '</div>' +
                    '</div>' +
                  '</div>' +
                '</td>' +
                '<td style="cursor:pointer" data-act="app-open-dossier" data-idx="' + idx + '">' +
                  '<div style="font-weight:600;font-size:12.5px">' + esc(a.levelSemester || a.track || "Applicant") + '</div>' +
                  '<div class="person-sub">ID: ' + esc(a.studentId || "—") + (a.regNo ? " · Reg: " + esc(a.regNo) : "") + '</div>' +
                '</td>' +
                '<td>' +
                  '<span class="badge ' + (isTop ? "badge-warn" : "badge-teal") + ' tabular" style="font-weight:700;font-size:12.5px">' +
                    esc(a.numericCgpa != null ? a.numericCgpa.toFixed(2) : (a.cgpa || "—")) +
                  '</span>' +
                '</td>' +
                '<td style="max-width:260px;cursor:pointer" data-act="app-open-dossier" data-idx="' + idx + '">' +
                  '<div style="font-size:12.5px;color:var(--text-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-bottom:4px">' + esc(a.researchInterest || "—") + '</div>' +
                  '<div class="chip-list">' + sks.map(function (s) { return '<span class="skill-chip">' + esc(s) + '</span>'; }).join("") + '</div>' +
                '</td>' +
                '<td>' +
                  (Gen.normUrl(a.cvUrl)
                    ? '<a class="btn btn-sm" href="' + esc(Gen.normUrl(a.cvUrl)) + '" target="_blank" rel="noopener noreferrer">CV &#8599;</a>'
                    : '<span style="color:var(--text-muted);font-size:12px">—</span>') +
                '</td>' +
                '<td>' +
                  '<div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap">' +
                    '<select class="sel" style="width:126px;height:28px;padding:0 6px;font-size:11.5px" data-act="app-target-coh" data-idx="' + idx + '">' +
                      STUDENT_COHORTS.map(function (c) {
                        return '<option value="' + esc(c.key) + '"' + (targetCoh === c.key ? " selected" : "") + '>' + esc(c.short) + '</option>';
                      }).join("") +
                    '</select>' +
                    (imported
                      ? '<button type="button" class="btn btn-sm" data-act="app-open-dossier" data-idx="' + idx + '">View</button>'
                      : '<button type="button" class="btn btn-sm btn-primary" data-act="app-import-one" data-idx="' + idx + '">Add to Lab</button>') +
                    (!imported
                      ? '<button type="button" class="btn btn-sm" data-act="app-toggle-archive" data-idx="' + idx + '" title="' + (archived ? "Restore to Pending" : "Move to Archived") + '">' + (archived ? "Restore" : "Archive") + '</button>'
                      : "") +
                  '</div>' +
                '</td>' +
              '</tr>'
            );
          }).join("") +
          '</tbody></table></div>';

    return (
      '<div class="toolbar-row no-print">' +
        '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
          '<div class="seg-modes">' +
            '<button type="button" class="seg-btn' + (applicantSort === "newest" ? " active" : "") + '" data-act="app-set-sort" data-sort="newest">Newest First</button>' +
            '<button type="button" class="seg-btn' + (applicantSort === "cgpa" ? " active" : "") + '" data-act="app-set-sort" data-sort="cgpa">Highest CGPA First</button>' +
          '</div>' +
          '<button type="button" class="f-pill' + (applicantHighCgpaOnly ? " active" : "") + '" data-act="app-toggle-high-cgpa" title="Show only applicants with CGPA 3.50 or above">CGPA &ge; 3.50</button>' +
          '<button type="button" class="btn btn-sm" data-act="app-print-list">Print / Save PDF List</button>' +
        '</div>' +
        '<div class="search-box">' + ICONS.search +
          '<input type="search" placeholder="Search name, BAU ID, skill..." value="' + esc(searches.applicants) + '" data-search="applicants" />' +
        '</div>' +
      '</div>' +
      '<div class="surface-card no-print">' + tableHtml + '</div>'
    );
  }

  function buildApplicantPrintSheet(filteredEntries) {
    var lvlText = applicantLevelFilter === "all" ? "All Program Tracks" : cohortLabel(APPLICANT_LEVEL_GROUPS, applicantLevelFilter);
    var yrText = applicantYearFilter === "all" ? "All Intake Years" : ("Intake Year " + applicantYearFilter);
    var dStr = new Date().toISOString().slice(0, 10);

    var rows = filteredEntries.map(function (entry, i) {
      var a = entry.app;
      return (
        '<tr>' +
          '<td>' + (i + 1) + '</td>' +
          '<td><strong>' + esc(a.name) + '</strong><br><span style="font-size:10.5px;color:#475569">' + esc(a.email || "") + (a.phone ? (" · " + esc(a.phone)) : "") + '</span></td>' +
          '<td>' + esc(a.levelSemester || a.track || "") + '<br><span style="font-size:10.5px;color:#475569">ID: ' + esc(a.studentId || "—") + (a.regNo ? (" · Reg: " + esc(a.regNo)) : "") + '</span></td>' +
          '<td style="font-weight:700">' + esc(a.numericCgpa != null ? a.numericCgpa.toFixed(2) : (a.cgpa || "—")) + '</td>' +
          '<td>' + esc(a.researchInterest || "—") + '<br><span style="font-size:10px;color:#475569">Skills: ' + esc(a.cleanedSkills || "—") + '</span></td>' +
          '<td style="min-width:130px"></td>' +
        '</tr>'
      );
    }).join("");

    return (
      '<div class="print-only-sheet">' +
        '<div style="border-bottom:2px solid #073D3D;padding-bottom:10px;margin-bottom:10px;display:flex;justify-content:space-between;align-items:flex-end">' +
          '<div>' +
            '<div style="font-size:16px;font-weight:800;color:#073D3D">NextGen Lab — Student Membership Applicant List</div>' +
            '<div style="font-size:11.5px;color:#334155">Department of Farm Power and Machinery · Bangladesh Agricultural University, Mymensingh</div>' +
          '</div>' +
          '<div style="text-align:right;font-size:11px;color:#475569">' +
            '<div><strong>Filter:</strong> ' + esc(lvlText) + ' · ' + esc(yrText) + '</div>' +
            '<div><strong>Total Listed:</strong> ' + filteredEntries.length + ' · <strong>Printed:</strong> ' + dStr + '</div>' +
          '</div>' +
        '</div>' +
        '<table>' +
          '<thead><tr><th style="width:28px">#</th><th>Applicant &amp; Contact</th><th>Level &amp; BAU ID</th><th style="width:54px">CGPA</th><th>Research Interest &amp; Skills</th><th>Offline Viva / Remarks</th></tr></thead>' +
          '<tbody>' + (rows || '<tr><td colspan="6">No applicants listed.</td></tr>') + '</tbody>' +
        '</table>' +
      '</div>'
    );
  }

  function buildApplicantsView() {
    if (loadedApplicants.length && !isSampleApplicantsMode) {
      setTimeout(pumpApplicantThumbnails, 20);
    }
    var hasUrl = Boolean(String(state.googleSheetApiUrl || "").trim());
    var selectedHistList = getCombinedSelectedHistory();
    var hasAnyData = loadedApplicants.length > 0 || selectedHistList.length > 0;
    var settingsOpen = showSheetSettings || (!hasUrl && !hasAnyData);
    var years = collectApplicantYears();

    if (applicantSubTab === "records") applicantSubTab = "pending";

    var pendingTotal = loadedApplicants.filter(function (a) { return !isApplicantImported(a) && !isApplicantArchived(a); }).length;
    var archivedTotal = loadedApplicants.filter(isApplicantArchived).length;
    var selectedTotal = selectedHistList.length;
    var filteredEntries = getFilteredApplicantEntries({ applySort: true });

    var settingsHtml = !settingsOpen ? "" :
      '<div class="surface-card no-print" style="border-left:4px solid var(--brand-teal)">' +
        '<div class="surface-card-head">' +
          '<h2>Google Form &rarr; Google Sheet Live Connection</h2>' +
          '<div style="display:flex;gap:6px">' +
            '<button type="button" class="btn btn-sm" data-act="app-script-help">1-Time Apps Script Code</button>' +
            (hasUrl || hasAnyData ? '<button type="button" class="btn btn-sm" data-act="app-toggle-settings">Hide</button>' : "") +
          '</div>' +
        '</div>' +
        '<div class="surface-card-body" style="padding:14px 18px">' +
          '<div class="grid-2">' +
            '<div class="field">' +
              '<label>Google Sheet Web App URL (Auto-loads responses on open)</label>' +
              '<input type="url" class="inp" placeholder="https://script.google.com/macros/s/.../exec" value="' + esc(state.googleSheetApiUrl || "") + '" data-bind="googleSheetApiUrl" />' +
            '</div>' +
            '<div class="field">' +
              '<label>Optional Sheet Passkey</label>' +
              '<input type="text" autocomplete="off" spellcheck="false" class="inp" placeholder="Leave blank unless set in SECRET_KEY" value="' + esc(state.googleSheetApiKey || "") + '" data-bind="googleSheetApiKey" />' +
            '</div>' +
          '</div>' +
          '<div style="margin-top:10px;padding:8px 12px;border-radius:8px;background:#ECFDF5;border:1px solid #A7F3D0;font-size:12px;color:#065F46">' +
            '<strong>&#10003; Permanent Master Backup Protected:</strong> Google Form &amp; Google Sheet responses stay intact forever. Approved students automatically move out of <strong>Pending</strong> into <strong>Selected</strong> (and return to <strong>Pending</strong> if ever removed from Current Students).' +
          '</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">' +
            '<button type="button" class="btn btn-sm btn-primary" data-act="app-fetch-sheet"' + (sheetFetching ? " disabled" : "") + '>' + (sheetFetching ? "Syncing Sheet..." : "Save &amp; Sync Live Sheet") + '</button>' +
            '<button type="button" class="btn btn-sm" data-act="app-upload-csv">Upload Google Form .CSV</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    var sampleBanner = !isSampleApplicantsMode ? "" :
      '<div class="surface-card no-print" style="border-left:4px solid var(--brand-gold);background:var(--brand-gold-tint)">' +
        '<div class="surface-card-body" style="padding:11px 16px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px">' +
          '<div style="font-size:12.5px;color:var(--brand-teal)"><strong>Sample BAU Cohort Preview:</strong> Exploring Lab Head charts &amp; full application dossiers with 8 sample BAU records.</div>' +
          '<button type="button" class="btn btn-sm" data-act="app-clear-sample">Clear Sample Data</button>' +
        '</div>' +
      '</div>';

    var bodyContent = "";
    if (!hasAnyData) {
      bodyContent =
        '<div class="surface-card no-print">' +
          '<div class="empty-box">' +
            '<div style="font-weight:700;color:var(--text-primary);font-size:14.5px;margin-bottom:5px">' +
              (sheetFetching ? "Loading Live Google Form Responses..." : "Connect Your Google Form Response Sheet") +
            '</div>' +
            '<div style="max-width:540px;margin:0 auto 14px">Paste your 1-time Google Sheet Web App URL above for automatic live sync, upload a downloaded Google Form <strong>.csv</strong> file, or preview the Lab Head analytics charts with sample BAU data.</div>' +
            '<div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap">' +
              '<button type="button" class="btn btn-primary" data-act="app-load-sample">Preview with Sample BAU Cohort (8)</button>' +
              '<button type="button" class="btn" data-act="app-upload-csv">Upload Form .CSV</button>' +
            '</div>' +
          '</div>' +
        '</div>';
    } else if (applicantSubTab === "selected") {
      bodyContent = buildSelectedApplicantsSubView();
    } else {
      var poolMatcher = function (a) {
        return applicantSubTab === "archived"
          ? isApplicantArchived(a)
          : (!isApplicantImported(a) && !isApplicantArchived(a));
      };
      var filterBarHtml =
        '<div class="surface-card no-print" style="margin-bottom:16px">' +
          '<div class="surface-card-body" style="padding:12px 16px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px">' +
            '<div class="filter-pills">' +
              '<button type="button" class="f-pill' + (applicantLevelFilter === "all" ? " active" : "") + '" data-act="app-set-level" data-level="all">All Levels <span class="cnt">' + loadedApplicants.filter(poolMatcher).length + '</span></button>' +
              APPLICANT_LEVEL_GROUPS.map(function (lg) {
                var cnt = loadedApplicants.filter(function (a) {
                  return a.levelGroup === lg.key && poolMatcher(a);
                }).length;
                return '<button type="button" class="f-pill' + (applicantLevelFilter === lg.key ? " active" : "") + '" data-act="app-set-level" data-level="' + esc(lg.key) + '">' + esc(lg.label) + ' <span class="cnt">' + cnt + '</span></button>';
              }).join("") +
            '</div>' +

            '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
              '<select class="sel" id="sel-app-year" style="width:auto;height:30px;padding:0 10px;font-size:12px">' +
                '<option value="all"' + (applicantYearFilter === "all" ? " selected" : "") + '>All Intake Years</option>' +
                years.map(function (y) {
                  return '<option value="' + esc(y) + '"' + (applicantYearFilter === y ? " selected" : "") + '>Intake ' + esc(y) + '</option>';
                }).join("") +
              '</select>' +
            '</div>' +
          '</div>' +
        '</div>';

      bodyContent =
        filterBarHtml +
        (applicantSubTab === "analytics"
          ? buildApplicantAnalyticsSubView(filteredEntries)
          : buildApplicantRecordsSubView(filteredEntries)) +
        buildApplicantPrintSheet(filteredEntries);
    }

    return (
      '<div class="view-head no-print">' +
        '<div>' +
          '<h1>Form Applicants &amp; Lab Head Analytics</h1>' +
          '<p>Evaluate pending applications, compare CGPAs &amp; skills, and onboard selected students cleanly into Current Students.</p>' +
        '</div>' +
        '<div class="view-actions">' +
          (hasAnyData
            ? '<div class="subtab-bar">' +
                '<button type="button" class="subtab-btn' + (applicantSubTab === "pending" ? " active" : "") + '" data-act="app-subtab" data-tab="pending">Pending (' + pendingTotal + ')</button>' +
                '<button type="button" class="subtab-btn' + (applicantSubTab === "analytics" ? " active" : "") + '" data-act="app-subtab" data-tab="analytics">Visual Analytics</button>' +
                '<button type="button" class="subtab-btn' + (applicantSubTab === "selected" ? " active" : "") + '" data-act="app-subtab" data-tab="selected">Selected (' + selectedTotal + ')</button>' +
                (archivedTotal > 0 || applicantSubTab === "archived"
                  ? '<button type="button" class="subtab-btn' + (applicantSubTab === "archived" ? " active" : "") + '" data-act="app-subtab" data-tab="archived">Archived (' + archivedTotal + ')</button>'
                  : "") +
              '</div>'
            : "") +
          (hasUrl ? '<button type="button" class="btn" data-act="app-fetch-sheet"' + (sheetFetching ? " disabled" : "") + '>' + (sheetFetching ? "Syncing..." : "Refresh") + '</button>' : "") +
          '<button type="button" class="btn" data-act="app-upload-csv">Upload .CSV</button>' +
          '<button type="button" class="btn" data-act="app-toggle-settings">Sheet Settings</button>' +
        '</div>' +
      '</div>' +
      settingsHtml +
      sampleBanner +
      bodyContent
    );
  }

  /* ---------- 6.4 CURRENT STUDENTS ---------- */
  function buildFilterPill(scope, key, label, cnt) {
    var act = filters[scope] === key;
    var cntHtml = (cnt !== null && cnt !== undefined) ? '<span class="cnt">' + esc(cnt) + "</span>" : "";
    return '<button type="button" class="f-pill' + (act ? " active" : "") + '" data-filter-scope="' + esc(scope) + '" data-filter-key="' + esc(key) + '">' + esc(label) + cntHtml + "</button>";
  }

  function buildStudentsView() {
    var f = filters.students;
    var q = searches.students.toLowerCase().trim();
    var phdActiveCnt = Gen.activeRows(state.students.phd, "name").length;

    var flat = [];
    STUDENT_COHORTS.forEach(function (c) {
      if (f !== "all" && f !== c.key) return;
      (state.students[c.key] || []).forEach(function (p, idx) {
        if (!String(p.name || "").trim()) return;
        if (q) {
          var hay = [p.name, p.roleBadge, p.email, p.skills, c.label].join(" ").toLowerCase();
          if (hay.indexOf(q) === -1) return;
        }
        flat.push({ cohort: c.key, cohortLabel: c.short, index: idx, item: p });
      });
    });

    var allVisibleSelected = flat.length > 0 && flat.every(function (r) {
      return Boolean(selectedRows[r.cohort + ":" + r.index]);
    });

    var tableHtml = "";
    if (!flat.length) {
      tableHtml =
        '<div class="empty-box">' +
          '<div style="font-weight:600;color:var(--text-primary);margin-bottom:4px">No students in this view</div>' +
          '<div>Click <strong>+ Add Student</strong> or add confirmed candidates from <strong>Form Applicants</strong>.</div>' +
        '</div>';
    } else {
      tableHtml =
        '<div class="table-scroll"><table class="data-grid">' +
          '<thead><tr>' +
            '<th style="width:36px"><input type="checkbox" id="chk-all-visible-students"' + (allVisibleSelected ? " checked" : "") + ' title="Select visible rows" /></th>' +
            '<th style="width:46px">#</th>' +
            '<th>Member</th>' +
            '<th>Cohort</th>' +
            '<th>Skills</th>' +
            '<th>Links &amp; Photo</th>' +
            '<th style="text-align:right">Actions</th>' +
          '</tr></thead><tbody>' +
          flat.map(function (r) {
            var p = r.item;
            var rKey = r.cohort + ":" + r.index;
            var isSel = Boolean(selectedRows[rKey]);
            var skArr = Gen.splitTags(p.skills);
            var shownSk = skArr.slice(0, 3).map(function (s) {
              return '<span class="skill-chip">' + esc(s) + '</span>';
            }).join("");
            if (skArr.length > 3) shownSk += '<span class="badge">+' + (skArr.length - 3) + '</span>';
            if (!shownSk) shownSk = '<span style="color:var(--text-muted);font-size:12px">—</span>';

            var hasPhoto = Boolean(Gen.normUrl(p.photo));
            var hasRg = Boolean(Gen.normUrl(p.rgUrl));
            var hasGs = Boolean(Gen.normUrl(p.scholarUrl));
            var hasEm = Boolean(String(p.email || "").trim());
            var cohortArrLen = (state.students[r.cohort] || []).length;
            var lockMove = Boolean(q);

            return (
              '<tr class="' + (isSel ? "is-selected" : "") + '">' +
                '<td><input type="checkbox" data-sel-row="' + esc(rKey) + '"' + (isSel ? " checked" : "") + ' /></td>' +
                '<td class="tabular" style="font-size:12px;font-weight:700;color:var(--text-muted)">' + (r.index + 1) + '</td>' +
                '<td style="cursor:pointer" data-act="edit-student" data-cohort="' + esc(r.cohort) + '" data-idx="' + r.index + '">' +
                  '<div class="person-cell">' +
                    renderAvatarSm(p) +
                    '<div>' +
                      '<div class="person-name">' + esc(p.name) + (String(p.roleBadge || "").trim() ? ' <span class="badge badge-warn" style="margin-left:5px">' + esc(p.roleBadge) + '</span>' : "") + '</div>' +
                      '<div class="person-sub">' + esc(p.email || "Click to add email, photo & skills") + '</div>' +
                    '</div>' +
                  '</div>' +
                '</td>' +
                '<td><span class="badge badge-teal">' + esc(r.cohortLabel) + '</span></td>' +
                '<td><div class="chip-list">' + shownSk + '</div></td>' +
                '<td>' +
                  '<div class="link-dots">' +
                    '<span class="ldot' + (hasPhoto ? " on" : "") + '" title="240x240 Portrait">IMG</span>' +
                    '<span class="ldot' + (hasEm ? " on" : "") + '" title="Email">MAIL</span>' +
                    '<span class="ldot' + (hasRg ? " on" : "") + '" title="Direct ResearchGate URL">RG</span>' +
                    '<span class="ldot' + (hasGs ? " on" : "") + '" title="Direct Google Scholar URL">GS</span>' +
                  '</div>' +
                '</td>' +
                '<td style="text-align:right">' +
                  '<div class="row-actions">' +
                    '<button type="button" class="btn btn-sm" data-act="move-item" data-col="students" data-sub="' + esc(r.cohort) + '" data-idx="' + r.index + '" data-dir="-1"' + (lockMove || r.index === 0 ? " disabled" : "") + ' title="' + (lockMove ? "Clear search to reorder" : "Move Up") + '">&uarr;</button>' +
                    '<button type="button" class="btn btn-sm" data-act="move-item" data-col="students" data-sub="' + esc(r.cohort) + '" data-idx="' + r.index + '" data-dir="1"' + (lockMove || r.index >= cohortArrLen - 1 ? " disabled" : "") + ' title="' + (lockMove ? "Clear search to reorder" : "Move Down") + '">&darr;</button>' +
                    '<button type="button" class="btn btn-sm" data-act="edit-student" data-cohort="' + esc(r.cohort) + '" data-idx="' + r.index + '">Edit</button>' +
                  '</div>' +
                '</td>' +
              '</tr>'
            );
          }).join("") +
          '</tbody></table></div>';
    }

    return (
      '<div class="view-head">' +
        '<div>' +
          '<h1>Current Students</h1>' +
          '<p>Tick the checkbox on any student row to promote their level or graduate them to Alumni. ' +
            '<span class="badge ' + (phdActiveCnt > 0 ? "badge-ok" : "") + '" style="margin-left:4px">' +
              (phdActiveCnt > 0 ? ("Ph.D. Visible (" + phdActiveCnt + ")") : "Ph.D. Auto-Hidden (0)") +
            '</span>' +
            buildRoutePillHtml("students") +
          '</p>' +
        '</div>' +
        '<div class="view-actions">' +
          '<button type="button" class="btn" data-act="open-skill-library">Skill Library</button>' +
          '<button type="button" class="btn" data-act="open-page-settings" data-section="students">Page Intro &amp; Settings</button>' +
          '<button type="button" class="btn btn-primary" data-act="add-student">+ Add Student</button>' +
        '</div>' +
      '</div>' +

      '<div class="toolbar-row">' +
        '<div class="filter-pills">' +
          buildFilterPill("students", "all", "All", totalStudentsCount()) +
          STUDENT_COHORTS.map(function (c) {
            return buildFilterPill("students", c.key, c.short, Gen.activeRows(state.students[c.key], "name").length);
          }).join("") +
        '</div>' +
        '<div class="search-box">' + ICONS.search +
          '<input type="search" placeholder="Filter students or skills..." value="' + esc(searches.students) + '" data-search="students" />' +
        '</div>' +
      '</div>' +

      '<div class="surface-card">' + tableHtml + '</div>'
    );
  }

  /* ---------- 6.5 ALUMNI ---------- */
  function buildAlumniView() {
    var f = filters.alumni;
    var q = searches.alumni.toLowerCase().trim();
    var pendingCnt = (state.pendingAlumni || []).length;

    var flat = [];
    ALUMNI_COHORTS.forEach(function (c) {
      if (f !== "all" && f !== c.key) return;
      (state.alumni[c.key] || []).forEach(function (p, idx) {
        if (!String(p.name || "").trim()) return;
        if (q) {
          var hay = [p.name, p.email, c.label].join(" ").toLowerCase();
          if (hay.indexOf(q) === -1) return;
        }
        flat.push({ cohort: c.key, cohortLabel: c.label, index: idx, item: p });
      });
    });

    var tableHtml = !flat.length
      ? '<div class="empty-box">No alumni records in this category yet. Click <strong>+ Add Historical Alumni</strong> above, or approve completed students from <strong>Lab Head Approval</strong>.</div>'
      : '<div class="table-scroll"><table class="data-grid">' +
          '<thead><tr><th style="width:46px">#</th><th>Graduate</th><th>Degree Category</th><th>Links &amp; Photo</th><th style="text-align:right">Actions</th></tr></thead>' +
          '<tbody>' +
          flat.map(function (r) {
            var p = r.item;
            var hasPhoto = Boolean(Gen.normUrl(p.photo));
            var hasRg = Boolean(Gen.normUrl(p.rgUrl));
            var hasGs = Boolean(Gen.normUrl(p.scholarUrl));
            var hasEm = Boolean(String(p.email || "").trim());
            var arrLen = (state.alumni[r.cohort] || []).length;
            var lockMove = Boolean(q);
            return (
              '<tr>' +
                '<td class="tabular" style="font-size:12px;font-weight:700;color:var(--text-muted)">' + (r.index + 1) + '</td>' +
                '<td style="cursor:pointer" data-act="edit-alumni" data-cohort="' + esc(r.cohort) + '" data-idx="' + r.index + '">' +
                  '<div class="person-cell">' +
                    renderAvatarSm(p) +
                    '<div>' +
                      '<div class="person-name">' + esc(p.name) + '</div>' +
                      '<div class="person-sub">' + esc(p.email || "Graduated Researcher") + '</div>' +
                    '</div>' +
                  '</div>' +
                '</td>' +
                '<td><span class="badge">' + esc(r.cohortLabel) + '</span></td>' +
                '<td>' +
                  '<div class="link-dots">' +
                    '<span class="ldot' + (hasPhoto ? " on" : "") + '">IMG</span>' +
                    '<span class="ldot' + (hasEm ? " on" : "") + '">MAIL</span>' +
                    '<span class="ldot' + (hasRg ? " on" : "") + '">RG</span>' +
                    '<span class="ldot' + (hasGs ? " on" : "") + '">GS</span>' +
                  '</div>' +
                '</td>' +
                '<td style="text-align:right">' +
                  '<div class="row-actions">' +
                    '<button type="button" class="btn btn-sm" data-act="move-item" data-col="alumni" data-sub="' + esc(r.cohort) + '" data-idx="' + r.index + '" data-dir="-1"' + (lockMove || r.index === 0 ? " disabled" : "") + ' title="' + (lockMove ? "Clear search to reorder" : "Move Up") + '">&uarr;</button>' +
                    '<button type="button" class="btn btn-sm" data-act="move-item" data-col="alumni" data-sub="' + esc(r.cohort) + '" data-idx="' + r.index + '" data-dir="1"' + (lockMove || r.index >= arrLen - 1 ? " disabled" : "") + ' title="' + (lockMove ? "Clear search to reorder" : "Move Down") + '">&darr;</button>' +
                    '<button type="button" class="btn btn-sm" data-act="edit-alumni" data-cohort="' + esc(r.cohort) + '" data-idx="' + r.index + '">Edit</button>' +
                  '</div>' +
                '</td>' +
              '</tr>'
            );
          }).join("") +
          '</tbody></table></div>';

    return (
      '<div class="view-head">' +
        '<div>' +
          '<h1>Alumni Directory</h1>' +
          '<p>Graduated Ph.D., M.S. and B.Sc. researchers (clean portrait cards without skill chips).' + buildRoutePillHtml("alumni") + '</p>' +
        '</div>' +
        '<div class="view-actions">' +
          (pendingCnt > 0 ? '<button type="button" class="btn btn-gold" data-nav="approval">' + pendingCnt + ' Awaiting Lab Head Approval</button>' : "") +
          '<button type="button" class="btn" data-act="open-page-settings" data-section="alumni">Page Intro &amp; Settings</button>' +
          '<button type="button" class="btn btn-primary" data-act="add-alumni">+ Add Historical Alumni</button>' +
        '</div>' +
      '</div>' +

      '<div class="toolbar-row">' +
        '<div class="filter-pills">' +
          buildFilterPill("alumni", "all", "All", totalAlumniCount()) +
          ALUMNI_COHORTS.map(function (c) {
            return buildFilterPill("alumni", c.key, c.short, Gen.activeRows(state.alumni[c.key], "name").length);
          }).join("") +
        '</div>' +
        '<div class="search-box">' + ICONS.search +
          '<input type="search" placeholder="Filter alumni..." value="' + esc(searches.alumni) + '" data-search="alumni" />' +
        '</div>' +
      '</div>' +

      '<div class="surface-card">' + tableHtml + '</div>'
    );
  }

  /* ---------- 6.6 PUBLICATIONS ---------- */
  function buildPublicationsView() {
    var f = filters.publications;
    var q = searches.publications.toLowerCase().trim();
    var years = collectPublicationYears();
    if (pubYearFilter !== "all" && years.indexOf(pubYearFilter) === -1) {
      pubYearFilter = "all";
    }

    var flat = [];
    PUB_CATEGORIES.forEach(function (c, catOrder) {
      if (f !== "all" && f !== c.key) return;
      (state.publications[c.key] || []).forEach(function (p, idx) {
        if (!String(p.title || "").trim()) return;
        var pYr = String(parsePubYearNum(p.year) || "");
        if (pubYearFilter !== "all" && pYr !== pubYearFilter) return;
        if (q) {
          var hay = [p.year, p.title, p.authors, p.venue, p.url].join(" ").toLowerCase();
          if (hay.indexOf(q) === -1) return;
        }
        flat.push({ cat: c.key, catShort: c.short, catOrder: catOrder, index: idx, item: p, numYear: parsePubYearNum(p.year) });
      });
    });

    /* In "All" view, display strictly year-wise newest-first across all categories */
    if (f === "all") {
      flat.sort(function (a, b) {
        if (b.numYear !== a.numYear) return b.numYear - a.numYear;
        if (a.catOrder !== b.catOrder) return a.catOrder - b.catOrder;
        return a.index - b.index;
      });
    }

    var tableHtml = !flat.length
      ? '<div class="empty-box">No publications listed yet. Paste a DOI above and click <strong>Fetch &amp; Add by DOI</strong> (auto-sorted year-wise newest first), or click <strong>Scan Lab Head ORCID</strong>.</div>'
      : '<div class="table-scroll"><table class="data-grid">' +
          '<thead><tr><th style="width:44px">#</th><th style="width:74px">Year</th><th>Publication Details</th><th>Category</th><th>DOI / Link</th><th style="text-align:right">Actions</th></tr></thead>' +
          '<tbody>' +
          flat.map(function (r, visIdx) {
            var p = r.item;
            var pUrl = Gen.normPaperUrl(p.url);
            var catArr = state.publications[r.cat] || [];
            var lockMove = Boolean(q || pubYearFilter !== "all");
            /* Keep within-category ordering strictly year-wise newest-first; allow ↑/↓ reordering among papers of the same year */
            var prevSameYr = r.index > 0 && parsePubYearNum(catArr[r.index - 1] && catArr[r.index - 1].year) === r.numYear;
            var nextSameYr = r.index < catArr.length - 1 && parsePubYearNum(catArr[r.index + 1] && catArr[r.index + 1].year) === r.numYear;
            var serialNum = f === "all" ? (visIdx + 1) : (r.index + 1);

            return (
              '<tr>' +
                '<td class="tabular" style="font-size:12px;font-weight:700;color:var(--text-muted)">' + serialNum + '</td>' +
                '<td><span class="badge badge-teal tabular" style="font-weight:700">' + esc(p.year || "—") + '</span></td>' +
                '<td style="cursor:pointer;max-width:520px" data-act="edit-pub" data-cat="' + esc(r.cat) + '" data-idx="' + r.index + '">' +
                  '<div style="font-weight:700;color:var(--text-primary);line-height:1.35">' + esc(p.title) + '</div>' +
                  (p.authors ? '<div style="font-size:12px;color:var(--text-secondary);margin-top:2px">' + esc(p.authors) + '</div>' : "") +
                  '<div style="font-size:12px;font-style:italic;color:var(--text-muted);margin-top:2px">' + esc(p.venue || "") + '</div>' +
                '</td>' +
                '<td><span class="badge">' + esc(r.catShort) + '</span></td>' +
                '<td>' + (pUrl ? '<a class="ldot on" href="' + esc(pUrl) + '" target="_blank" rel="noopener noreferrer">DOI &#8599;</a>' : '<span class="ldot">None</span>') + '</td>' +
                '<td style="text-align:right">' +
                  '<div class="row-actions">' +
                    '<button type="button" class="btn btn-sm" data-act="move-item" data-col="publications" data-sub="' + esc(r.cat) + '" data-idx="' + r.index + '" data-dir="-1"' + (lockMove || !prevSameYr ? " disabled" : "") + ' title="Reorder within same publication year">&uarr;</button>' +
                    '<button type="button" class="btn btn-sm" data-act="move-item" data-col="publications" data-sub="' + esc(r.cat) + '" data-idx="' + r.index + '" data-dir="1"' + (lockMove || !nextSameYr ? " disabled" : "") + ' title="Reorder within same publication year">&darr;</button>' +
                    '<button type="button" class="btn btn-sm" data-act="edit-pub" data-cat="' + esc(r.cat) + '" data-idx="' + r.index + '">Edit</button>' +
                  '</div>' +
                '</td>' +
              '</tr>'
            );
          }).join("") +
          '</tbody></table></div>';

    return (
      '<div class="view-head">' +
        '<div>' +
          '<h1>Research Publications</h1>' +
          '<p>Paste any DOI below — papers auto-classify and display year-wise (newest year first).' + buildRoutePillHtml("publications") + '</p>' +
        '</div>' +
        '<div class="view-actions">' +
          '<button type="button" class="btn" data-act="sort-pubs-year">Sort Year-Wise</button>' +
          '<button type="button" class="btn" data-act="scan-orcid">Scan Lab Head ORCID</button>' +
          '<button type="button" class="btn" data-act="open-page-settings" data-section="publications">Page Settings</button>' +
          '<button type="button" class="btn btn-primary" data-act="add-pub">+ Add Manually</button>' +
        '</div>' +
      '</div>' +

      '<div class="surface-card" style="border-left:4px solid var(--brand-gold);margin-bottom:14px">' +
        '<div class="surface-card-body" style="padding:12px 16px;display:flex;flex-wrap:wrap;align-items:center;gap:8px">' +
          '<input type="text" id="pub-quick-doi-inp" class="inp" style="flex:1 1 280px" placeholder="Paste DOI or https://doi.org/... (single or multiple DOIs separated by comma)" />' +
          '<select id="pub-quick-cat-sel" class="sel" style="width:auto;min-width:162px">' +
            '<option value="auto">Auto-Detect Category</option>' +
            PUB_CATEGORIES.map(function (c) {
              return '<option value="' + esc(c.key) + '">' + esc(c.short) + '</option>';
            }).join("") +
          '</select>' +
          '<button type="button" class="btn btn-primary" id="btn-pub-quick-doi" data-act="pub-quick-doi-add"' + (pubQuickAdding ? " disabled" : "") + '>' + (pubQuickAdding ? "Fetching DOI..." : "Fetch &amp; Add by DOI") + '</button>' +
        '</div>' +
      '</div>' +

      '<div class="toolbar-row">' +
        '<div class="filter-pills">' +
          buildFilterPill("publications", "all", "All", totalPubsCount()) +
          PUB_CATEGORIES.map(function (c) {
            return buildFilterPill("publications", c.key, c.short, Gen.activeRows(state.publications[c.key], "title").length);
          }).join("") +
        '</div>' +
        '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
          '<select id="sel-pub-year" class="sel" style="width:auto;height:32px;padding:0 10px;font-size:12.5px">' +
            '<option value="all"' + (pubYearFilter === "all" ? " selected" : "") + '>All Years</option>' +
            years.map(function (yr) {
              return '<option value="' + esc(yr) + '"' + (pubYearFilter === yr ? " selected" : "") + '>Year ' + esc(yr) + '</option>';
            }).join("") +
          '</select>' +
          '<div class="search-box">' + ICONS.search +
            '<input type="search" placeholder="Search title, author, year..." value="' + esc(searches.publications) + '" data-search="publications" />' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="surface-card">' + tableHtml + '</div>'
    );
  }

  /* ---------- 6.7 FUNDED PROJECTS ---------- */
  function buildProjectsView() {
    var f = filters.projects;
    var q = searches.projects.toLowerCase().trim();

    var flat = [];
    PROJECT_CATEGORIES.forEach(function (c) {
      if (f !== "all" && f !== c.key) return;
      (state.projects[c.key] || []).forEach(function (p, idx) {
        if (!String(p.title || "").trim()) return;
        if (q) {
          var hay = [p.title, p.role, p.funder, p.grantNo, p.date].join(" ").toLowerCase();
          if (hay.indexOf(q) === -1) return;
        }
        flat.push({ cat: c.key, catShort: c.short, index: idx, item: p });
      });
    });

    var tableHtml = !flat.length
      ? '<div class="empty-box">No funded projects listed yet. Paste a grant line above for 1-click parsing or click <strong>+ Add Project</strong>.</div>'
      : '<div class="table-scroll"><table class="data-grid">' +
          '<thead><tr><th style="width:44px">#</th><th>Status</th><th>Project Title &amp; Funding Agency</th><th>Role</th><th>Period</th><th style="text-align:right">Actions</th></tr></thead>' +
          '<tbody>' +
          flat.map(function (r) {
            var p = r.item;
            var isOng = r.cat === "ongoing";
            var arrLen = (state.projects[r.cat] || []).length;
            var lockMove = Boolean(q);
            return (
              '<tr>' +
                '<td class="tabular" style="font-size:12px;font-weight:700;color:var(--text-muted)">' + (r.index + 1) + '</td>' +
                '<td><span class="badge ' + (isOng ? "badge-ok" : "") + '">' + (isOng ? "Ongoing" : "Completed") + '</span></td>' +
                '<td style="cursor:pointer;max-width:480px" data-act="edit-project" data-cat="' + esc(r.cat) + '" data-idx="' + r.index + '">' +
                  '<div style="font-weight:700;color:var(--text-primary);line-height:1.35">' + esc(p.title) + '</div>' +
                  '<div style="font-size:12px;color:var(--text-secondary);margin-top:3px">' + esc(p.funder || "") + (p.grantNo ? " · " + esc(p.grantNo) : "") + '</div>' +
                '</td>' +
                '<td style="font-size:12.5px;font-weight:600;white-space:nowrap">' + esc(p.role || "—") + '</td>' +
                '<td style="font-size:12.5px;color:var(--text-muted);white-space:nowrap">' + esc(p.date || "—") + '</td>' +
                '<td style="text-align:right">' +
                  '<div class="row-actions">' +
                    '<button type="button" class="btn btn-sm" data-act="toggle-project-status" data-cat="' + esc(r.cat) + '" data-idx="' + r.index + '">' + (isOng ? "Mark Completed" : "Reopen") + '</button>' +
                    '<button type="button" class="btn btn-sm" data-act="move-item" data-col="projects" data-sub="' + esc(r.cat) + '" data-idx="' + r.index + '" data-dir="-1"' + (lockMove || r.index === 0 ? " disabled" : "") + '>&uarr;</button>' +
                    '<button type="button" class="btn btn-sm" data-act="move-item" data-col="projects" data-sub="' + esc(r.cat) + '" data-idx="' + r.index + '" data-dir="1"' + (lockMove || r.index >= arrLen - 1 ? " disabled" : "") + '>&darr;</button>' +
                    '<button type="button" class="btn btn-sm" data-act="edit-project" data-cat="' + esc(r.cat) + '" data-idx="' + r.index + '">Edit</button>' +
                  '</div>' +
                '</td>' +
              '</tr>'
            );
          }).join("") +
          '</tbody></table></div>';

    return (
      '<div class="view-head">' +
        '<div>' +
          '<h1>Funded Research Projects</h1>' +
          '<p>Manage active grants and recently completed projects with 1-click completion transition.' + buildRoutePillHtml("projects") + '</p>' +
        '</div>' +
        '<div class="view-actions">' +
          '<button type="button" class="btn" data-act="open-page-settings" data-section="projects">Page Settings</button>' +
          '<button type="button" class="btn btn-primary" data-act="add-project">+ Add Project</button>' +
        '</div>' +
      '</div>' +

      '<div class="surface-card" style="border-left:4px solid var(--brand-gold);margin-bottom:14px">' +
        '<div class="surface-card-body" style="padding:12px 16px;display:flex;flex-wrap:wrap;align-items:center;gap:8px">' +
          '<input type="text" id="proj-quick-parse-inp" class="inp" style="flex:1 1 280px" placeholder="Quick paste grant line (e.g., Smart solar irrigation controller, Funding: BAURES, Role: Principal Investigator, 2025 - Present)" />' +
          '<select id="proj-quick-cat-sel" class="sel" style="width:auto">' +
            '<option value="ongoing">Ongoing Project</option>' +
            '<option value="completed">Recently Completed</option>' +
          '</select>' +
          '<button type="button" class="btn btn-primary" data-act="proj-quick-parse-add">Parse &amp; Add</button>' +
        '</div>' +
      '</div>' +

      '<div class="toolbar-row">' +
        '<div class="filter-pills">' +
          buildFilterPill("projects", "all", "All", totalProjectsCount()) +
          PROJECT_CATEGORIES.map(function (c) {
            return buildFilterPill("projects", c.key, c.label, Gen.activeRows(state.projects[c.key], "title").length);
          }).join("") +
        '</div>' +
        '<div class="search-box">' + ICONS.search +
          '<input type="search" placeholder="Search grant, funder, role..." value="' + esc(searches.projects) + '" data-search="projects" />' +
        '</div>' +
      '</div>' +

      '<div class="surface-card">' + tableHtml + '</div>'
    );
  }

  /* ---------- 6.8 RESEARCH AREAS ---------- */
  function buildResearchAreasView() {
    var areas = state.researchAreas.areas || [];
    var rows = areas.map(function (a, idx) {
      var num = idx + 1 < 10 ? "0" + (idx + 1) : String(idx + 1);
      var ic = (Gen.DOMAIN_ICONS[a.iconKey] && Gen.DOMAIN_ICONS[a.iconKey].svg) || Gen.DOMAIN_ICONS.cpu.svg;
      var topics = Gen.splitTags(a.topics).map(function (t) {
        return '<span class="skill-chip">' + esc(t) + '</span>';
      }).join("");
      return (
        '<tr>' +
          '<td><span class="badge badge-teal tabular" style="font-weight:700">' + num + '</span></td>' +
          '<td style="cursor:pointer" data-act="edit-area" data-idx="' + idx + '">' +
            '<div style="display:flex;align-items:center;gap:10px">' +
              '<span style="width:32px;height:32px;border-radius:8px;background:var(--rail-bg);color:var(--brand-gold-soft);display:inline-flex;align-items:center;justify-content:center;flex-shrink:0">' + ic + '</span>' +
              '<div>' +
                '<div style="font-weight:700;color:var(--text-primary)">' + esc(a.title) + '</div>' +
                '<div style="font-size:12px;color:var(--text-muted);max-width:420px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(a.description) + '</div>' +
              '</div>' +
            '</div>' +
          '</td>' +
          '<td><div class="chip-list">' + topics + '</div></td>' +
          '<td style="text-align:right">' +
            '<div class="row-actions">' +
              '<button type="button" class="btn btn-sm" data-act="move-item" data-col="researchAreas" data-sub="areas" data-idx="' + idx + '" data-dir="-1"' + (idx === 0 ? " disabled" : "") + '>&uarr;</button>' +
              '<button type="button" class="btn btn-sm" data-act="move-item" data-col="researchAreas" data-sub="areas" data-idx="' + idx + '" data-dir="1"' + (idx >= areas.length - 1 ? " disabled" : "") + '>&darr;</button>' +
              '<button type="button" class="btn btn-sm" data-act="edit-area" data-idx="' + idx + '">Edit</button>' +
            '</div>' +
          '</td>' +
        '</tr>'
      );
    }).join("");

    return (
      '<div class="view-head">' +
        '<div>' +
          '<h1>Research Areas</h1>' +
          '<p>Core smart agriculture domains.' + buildRoutePillHtml("researchAreas") + '</p>' +
        '</div>' +
        '<div class="view-actions">' +
          '<button type="button" class="btn" data-act="open-page-settings" data-section="researchAreas">Page Intro &amp; CTA</button>' +
          '<button type="button" class="btn btn-primary" data-act="add-area">+ Add Domain</button>' +
        '</div>' +
      '</div>' +

      '<div class="surface-card">' +
        '<div class="table-scroll"><table class="data-grid">' +
          '<thead><tr><th style="width:60px">#</th><th>Domain &amp; Summary</th><th>Key Topics</th><th style="text-align:right">Actions</th></tr></thead>' +
          '<tbody>' + rows + '</tbody>' +
        '</table></div>' +
      '</div>'
    );
  }

  /* ---------- 6.9 FOUNDATION PAGES (ABOUT, LAB HEAD, JOIN US, CONTACT) ---------- */
  function buildAboutView() {
    var ab = state.about;
    var pwRows = (ab.pathways || []).map(function (pw, idx) {
      return (
        '<div class="grid-3" style="margin-bottom:10px;align-items:end">' +
          '<div class="field"><label>Card ' + (idx + 1) + ' Title</label><input class="inp" value="' + esc(pw.title) + '" data-bind="about.pathways.' + idx + '.title" /></div>' +
          '<div class="field"><label>Subtitle</label><input class="inp" value="' + esc(pw.subtitle) + '" data-bind="about.pathways.' + idx + '.subtitle" /></div>' +
          '<div class="field"><label>Target Link</label><input class="inp" value="' + esc(pw.url) + '" data-bind="about.pathways.' + idx + '.url" /></div>' +
        '</div>'
      );
    }).join("");

    return (
      '<div class="view-head">' +
        '<div><h1>About Lab</h1><p>Institutional overview, mission, vision, and navigation pathways.' + buildRoutePillHtml("about") + '</p></div>' +
        '<div class="view-actions"><button type="button" class="btn" data-act="copy-connector" data-page="about">Copy 1-Time BAU Connector</button></div>' +
      '</div>' +

      '<div class="surface-card">' +
        '<div class="surface-card-head"><h2>Header &amp; Institutional Introduction</h2></div>' +
        '<div class="surface-card-body">' +
          '<div class="grid-2" style="margin-bottom:14px">' +
            '<div class="field"><label>Eyebrow Label</label><input class="inp" value="' + esc(ab.eyebrow) + '" data-bind="about.eyebrow" /></div>' +
            '<div class="field"><label>Highlighted Leader Name (Auto-bolded in intro)</label><input class="inp" value="' + esc(ab.boldLeaderName) + '" data-bind="about.boldLeaderName" /></div>' +
          '</div>' +
          '<div class="field" style="margin-bottom:14px"><label>Page Heading</label><input class="inp" value="' + esc(ab.heading) + '" data-bind="about.heading" /></div>' +
          '<div class="field"><label>Introduction Paragraph</label><textarea class="txt" data-bind="about.intro">' + esc(ab.intro) + '</textarea></div>' +
        '</div>' +
      '</div>' +

      '<div class="surface-card">' +
        '<div class="surface-card-head"><h2>Mission &amp; Vision</h2></div>' +
        '<div class="surface-card-body"><div class="grid-2">' +
          '<div style="display:flex;flex-direction:column;gap:10px">' +
            '<div class="field"><label>Mission Title</label><input class="inp" value="' + esc(ab.missionTitle) + '" data-bind="about.missionTitle" /></div>' +
            '<div class="field"><label>Mission Statement</label><textarea class="txt" data-bind="about.mission">' + esc(ab.mission) + '</textarea></div>' +
          '</div>' +
          '<div style="display:flex;flex-direction:column;gap:10px">' +
            '<div class="field"><label>Vision Title</label><input class="inp" value="' + esc(ab.visionTitle) + '" data-bind="about.visionTitle" /></div>' +
            '<div class="field"><label>Vision Statement</label><textarea class="txt" data-bind="about.vision">' + esc(ab.vision) + '</textarea></div>' +
          '</div>' +
        '</div></div>' +
      '</div>' +

      '<div class="surface-card">' +
        '<div class="surface-card-head">' +
          '<h2>Quick Pathway Cards</h2>' +
          '<label class="chk-inline"><input type="checkbox"' + (ab.showPathways !== false ? " checked" : "") + ' data-bind-bool="about.showPathways" /><span>Display pathway row</span></label>' +
        '</div>' +
        '<div class="surface-card-body">' + pwRows + '</div>' +
      '</div>' +

      '<div class="surface-card">' +
        '<div class="surface-card-head"><h2>Bottom Call-to-Action Banner</h2></div>' +
        '<div class="surface-card-body">' +
          '<div class="grid-2" style="margin-bottom:12px">' +
            '<div class="field"><label>Banner Heading</label><input class="inp" value="' + esc(ab.ctaTitle) + '" data-bind="about.ctaTitle" /></div>' +
            '<div class="field"><label>Button Label</label><input class="inp" value="' + esc(ab.ctaBtnText) + '" data-bind="about.ctaBtnText" /></div>' +
          '</div>' +
          '<div class="grid-2">' +
            '<div class="field"><label>Banner Subtext</label><input class="inp" value="' + esc(ab.ctaText) + '" data-bind="about.ctaText" /></div>' +
            '<div class="field"><label>Button URL</label><input class="inp" value="' + esc(ab.ctaBtnUrl) + '" data-bind="about.ctaBtnUrl" /></div>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function buildLabHeadView() {
    var lh = state.labHead;
    var eduHtml = (lh.education || []).map(function (ed, idx) {
      return (
        '<div style="display:grid;grid-template-columns:90px 1fr 1fr auto;gap:10px;margin-bottom:10px;align-items:end">' +
          '<div class="field"><label>Year</label><input class="inp" value="' + esc(ed.year) + '" data-bind="labHead.education.' + idx + '.year" /></div>' +
          '<div class="field"><label>Degree</label><input class="inp" value="' + esc(ed.degree) + '" data-bind="labHead.education.' + idx + '.degree" /></div>' +
          '<div class="field"><label>Institution</label><input class="inp" value="' + esc(ed.institution) + '" data-bind="labHead.education.' + idx + '.institution" /></div>' +
          '<button type="button" class="btn btn-danger" style="height:34px" data-act="remove-list-row" data-list="labHead.education" data-idx="' + idx + '">&#10005;</button>' +
        '</div>'
      );
    }).join("");

    var honHtml = (lh.honours || []).map(function (h, idx) {
      return (
        '<div style="display:grid;grid-template-columns:220px 1fr auto;gap:10px;margin-bottom:10px;align-items:end">' +
          '<div class="field"><label>Title / Role</label><input class="inp" value="' + esc(h.title) + '" data-bind="labHead.honours.' + idx + '.title" /></div>' +
          '<div class="field"><label>Organization / Details</label><input class="inp" value="' + esc(h.detail) + '" data-bind="labHead.honours.' + idx + '.detail" /></div>' +
          '<button type="button" class="btn btn-danger" style="height:34px" data-act="remove-list-row" data-list="labHead.honours" data-idx="' + idx + '">&#10005;</button>' +
        '</div>'
      );
    }).join("");

    return (
      '<div class="view-head">' +
        '<div><h1>Lab Head Profile</h1><p>Principal Investigator credentials, links, education, and honours.' + buildRoutePillHtml("labHead") + '</p></div>' +
        '<div class="view-actions"><button type="button" class="btn" data-act="copy-connector" data-page="labHead">Copy 1-Time BAU Connector</button></div>' +
      '</div>' +

      '<div class="surface-card">' +
        '<div class="surface-card-head"><h2>Principal Investigator Banner &amp; Portrait</h2></div>' +
        '<div class="surface-card-body">' +
          '<div class="photo-studio-card" style="margin-bottom:16px">' +
            (Gen.normUrl(lh.photoUrl)
              ? '<img src="' + esc(Gen.normUrl(lh.photoUrl)) + '" alt="' + esc(lh.name) + '" style="width:72px;height:86px;object-fit:cover;border-radius:10px;border:2px solid var(--brand-gold)" />'
              : '<span class="photo-studio-preview">PI</span>') +
            '<div style="flex:1;min-width:0">' +
              '<div style="font-weight:700;font-size:13.5px;margin-bottom:4px">Principal Investigator Portrait</div>' +
              '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
                '<button type="button" class="btn btn-sm btn-primary" data-act="crop-labhead-photo">Upload &amp; Crop Portrait</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="grid-2" style="margin-bottom:12px">' +
            '<div class="field"><label>Eyebrow</label><input class="inp" value="' + esc(lh.eyebrow) + '" data-bind="labHead.eyebrow" /></div>' +
            '<div class="field"><label>Full Name &amp; Title</label><input class="inp" value="' + esc(lh.name) + '" data-bind="labHead.name" /></div>' +
          '</div>' +
          '<div class="field" style="margin-bottom:12px"><label>Portrait Image URL</label><input class="inp" value="' + esc(lh.photoUrl) + '" data-bind="labHead.photoUrl" /></div>' +
          '<div class="grid-3" style="margin-bottom:12px">' +
            '<div class="field"><label>Designation Line 1</label><input class="inp" value="' + esc(lh.roleLine1) + '" data-bind="labHead.roleLine1" /></div>' +
            '<div class="field"><label>Department Line 2</label><input class="inp" value="' + esc(lh.roleLine2) + '" data-bind="labHead.roleLine2" /></div>' +
            '<div class="field"><label>University Line 3</label><input class="inp" value="' + esc(lh.roleLine3) + '" data-bind="labHead.roleLine3" /></div>' +
          '</div>' +
          '<div class="grid-3">' +
            '<div class="field"><label>Official Email</label><input class="inp" value="' + esc(lh.email) + '" data-bind="labHead.email" /></div>' +
            '<div class="field"><label>ORCID URL</label><input class="inp" value="' + esc(lh.orcidUrl) + '" data-bind="labHead.orcidUrl" /></div>' +
            '<div class="field"><label>BAU Faculty Profile URL</label><input class="inp" value="' + esc(lh.bauUrl) + '" data-bind="labHead.bauUrl" /></div>' +
          '</div>' +
          '<div class="grid-2" style="margin-top:12px">' +
            '<div class="field"><label>ResearchGate Profile URL</label><input class="inp" value="' + esc(lh.rgUrl) + '" data-bind="labHead.rgUrl" /></div>' +
            '<div class="field"><label>Google Scholar URL</label><input class="inp" value="' + esc(lh.scholarUrl || "") + '" data-bind="labHead.scholarUrl" /></div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="surface-card">' +
        '<div class="surface-card-head"><h2>Biography &amp; Research Interests</h2></div>' +
        '<div class="surface-card-body">' +
          '<div class="field" style="margin-bottom:14px"><label>Biography Paragraph</label><textarea class="txt" style="min-height:95px" data-bind="labHead.biography">' + esc(lh.biography) + '</textarea></div>' +
          '<div class="field"><label>Research Interests (Comma-separated tags)</label><input class="inp" value="' + esc(lh.interests) + '" data-bind="labHead.interests" /></div>' +
        '</div>' +
      '</div>' +

      '<div class="surface-card">' +
        '<div class="surface-card-head">' +
          '<h2>Education Timeline</h2>' +
          '<button type="button" class="btn btn-sm" data-act="add-edu-row">+ Add Degree</button>' +
        '</div>' +
        '<div class="surface-card-body">' + eduHtml + '</div>' +
      '</div>' +

      '<div class="surface-card">' +
        '<div class="surface-card-head">' +
          '<h2>Honours &amp; Professional Memberships</h2>' +
          '<button type="button" class="btn btn-sm" data-act="add-honour-row">+ Add Entry</button>' +
        '</div>' +
        '<div class="surface-card-body">' + honHtml + '</div>' +
      '</div>'
    );
  }

  function buildJoinUsView() {
    var ju = state.joinUs;
    var hasForm = Boolean(Gen.normUrl(ju.formUrl));

    var whoHtml = (ju.whoCanApply || []).map(function (w, idx) {
      return (
        '<div class="grid-2" style="margin-bottom:12px">' +
          '<div class="field"><label>Track ' + (idx + 1) + ' Heading</label><input class="inp" value="' + esc(w.title) + '" data-bind="joinUs.whoCanApply.' + idx + '.title" /></div>' +
          '<div class="field"><label>Eligibility Description</label><input class="inp" value="' + esc(w.description) + '" data-bind="joinUs.whoCanApply.' + idx + '.description" /></div>' +
        '</div>'
      );
    }).join("");

    var benHtml = (ju.benefits || []).map(function (b, idx) {
      return (
        '<div class="grid-2" style="margin-bottom:12px">' +
          '<div class="field"><label>Benefit ' + (idx + 1) + ' Title</label><input class="inp" value="' + esc(b.title) + '" data-bind="joinUs.benefits.' + idx + '.title" /></div>' +
          '<div class="field"><label>Short Detail</label><input class="inp" value="' + esc(b.description) + '" data-bind="joinUs.benefits.' + idx + '.description" /></div>' +
        '</div>'
      );
    }).join("");

    var stepHtml = (ju.steps || []).map(function (st, idx) {
      return (
        '<div class="field" style="margin-bottom:10px">' +
          '<label>Step ' + (idx + 1) + '</label>' +
          '<input class="inp" value="' + esc(st.text) + '" data-bind="joinUs.steps.' + idx + '.text" />' +
        '</div>'
      );
    }).join("");

    return (
      '<div class="view-head">' +
        '<div><h1>Join Us (Student Applications)</h1><p>Connects your Google Form directly to the website\'s Apply Online button.' + buildRoutePillHtml("joinUs") + '</p></div>' +
        '<div class="view-actions"><button type="button" class="btn" data-act="copy-connector" data-page="joinUs">Copy 1-Time BAU Connector</button></div>' +
      '</div>' +

      '<div class="surface-card" style="border-left:4px solid ' + (hasForm ? "var(--ok-dot)" : "var(--brand-gold)") + '">' +
        '<div class="surface-card-head">' +
          '<h2>Google Form Application Link</h2>' +
          (hasForm ? '<span class="badge badge-ok">Google Form Connected</span>' : '<span class="badge badge-warn">Using Safe Email Fallback</span>') +
        '</div>' +
        '<div class="surface-card-body">' +
          '<div class="grid-2">' +
            '<div class="field"><label>Published Google Form URL (https://forms.gle/...)</label><input type="url" class="inp" placeholder="Paste Google Form responder link here" value="' + esc(ju.formUrl) + '" data-bind="joinUs.formUrl" /></div>' +
            '<div class="field"><label>Fallback Enquiry Email (Used if Form URL is empty)</label><input type="email" class="inp" value="' + esc(ju.contactEmail) + '" data-bind="joinUs.contactEmail" /></div>' +
          '</div>' +
          '<div class="grid-2" style="margin-top:12px">' +
            '<div class="field"><label>Bottom CTA Heading</label><input class="inp" value="' + esc(ju.ctaTitle) + '" data-bind="joinUs.ctaTitle" /></div>' +
            '<div class="field"><label>Apply Button Text</label><input class="inp" value="' + esc(ju.ctaBtnText) + '" data-bind="joinUs.ctaBtnText" /></div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="surface-card">' +
        '<div class="surface-card-head"><h2>Page Header &amp; Introduction</h2></div>' +
        '<div class="surface-card-body">' +
          '<div class="grid-2" style="margin-bottom:12px">' +
            '<div class="field"><label>Eyebrow</label><input class="inp" value="' + esc(ju.eyebrow) + '" data-bind="joinUs.eyebrow" /></div>' +
            '<div class="field"><label>Heading</label><input class="inp" value="' + esc(ju.heading) + '" data-bind="joinUs.heading" /></div>' +
          '</div>' +
          '<div class="field"><label>Introduction</label><textarea class="txt" data-bind="joinUs.intro">' + esc(ju.intro) + '</textarea></div>' +
        '</div>' +
      '</div>' +

      '<div class="surface-card">' +
        '<div class="surface-card-head"><h2>Who Can Apply (3 Tracks)</h2></div>' +
        '<div class="surface-card-body">' + whoHtml + '</div>' +
      '</div>' +

      '<div class="surface-card">' +
        '<div class="surface-card-head"><h2>What Members Gain &amp; Application Steps</h2></div>' +
        '<div class="surface-card-body">' +
          benHtml +
          '<div style="border-top:1px solid var(--border);margin:14px 0;padding-top:14px">' + stepHtml + '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function buildContactView() {
    var ct = state.contact;
    return (
      '<div class="view-head">' +
        '<div><h1>Contact Us</h1><p>Official department address, Lab Head contact card, and campus map link.' + buildRoutePillHtml("contact") + '</p></div>' +
        '<div class="view-actions"><button type="button" class="btn" data-act="copy-connector" data-page="contact">Copy 1-Time BAU Connector</button></div>' +
      '</div>' +

      '<div class="surface-card">' +
        '<div class="surface-card-head"><h2>Page Header</h2></div>' +
        '<div class="surface-card-body">' +
          '<div class="grid-2" style="margin-bottom:12px">' +
            '<div class="field"><label>Eyebrow</label><input class="inp" value="' + esc(ct.eyebrow) + '" data-bind="contact.eyebrow" /></div>' +
            '<div class="field"><label>Heading</label><input class="inp" value="' + esc(ct.heading) + '" data-bind="contact.heading" /></div>' +
          '</div>' +
          '<div class="field"><label>Introduction</label><input class="inp" value="' + esc(ct.intro) + '" data-bind="contact.intro" /></div>' +
        '</div>' +
      '</div>' +

      '<div class="surface-card">' +
        '<div class="surface-card-head"><h2>Lab Head &amp; Institutional Address Card</h2></div>' +
        '<div class="surface-card-body">' +
          '<div class="grid-2" style="margin-bottom:12px">' +
            '<div class="field"><label>Lab Head Name</label><input class="inp" value="' + esc(ct.headName) + '" data-bind="contact.headName" /></div>' +
            '<div class="field"><label>Role Subtitle</label><input class="inp" value="' + esc(ct.headRole) + '" data-bind="contact.headRole" /></div>' +
          '</div>' +
          '<div class="grid-3" style="margin-bottom:12px">' +
            '<div class="field"><label>Address Line 1</label><input class="inp" value="' + esc(ct.addressLine1) + '" data-bind="contact.addressLine1" /></div>' +
            '<div class="field"><label>Address Line 2</label><input class="inp" value="' + esc(ct.addressLine2) + '" data-bind="contact.addressLine2" /></div>' +
            '<div class="field"><label>Address Line 3</label><input class="inp" value="' + esc(ct.addressLine3) + '" data-bind="contact.addressLine3" /></div>' +
          '</div>' +
          '<div class="grid-2">' +
            '<div class="field"><label>Office / Lab Room (Optional)</label><input class="inp" placeholder="e.g., Room 204, FPM Building" value="' + esc(ct.officeRoom || "") + '" data-bind="contact.officeRoom" /></div>' +
            '<div class="field"><label>Official Email</label><input class="inp" value="' + esc(ct.email) + '" data-bind="contact.email" /></div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="surface-card">' +
        '<div class="surface-card-head"><h2>Campus Location &amp; Action Links</h2></div>' +
        '<div class="surface-card-body">' +
          '<div class="field" style="margin-bottom:12px"><label>Location Card Title</label><input class="inp" value="' + esc(ct.visitTitle) + '" data-bind="contact.visitTitle" /></div>' +
          '<div class="field" style="margin-bottom:12px"><label>Campus Directions Description</label><textarea class="txt" data-bind="contact.visitText">' + esc(ct.visitText) + '</textarea></div>' +
          '<div class="grid-2" style="margin-bottom:12px">' +
            '<div class="field"><label>Google Maps Button Text</label><input class="inp" value="' + esc(ct.mapsBtnText) + '" data-bind="contact.mapsBtnText" /></div>' +
            '<div class="field"><label>Google Maps URL</label><input class="inp" value="' + esc(ct.mapsUrl) + '" data-bind="contact.mapsUrl" /></div>' +
          '</div>' +
          '<div class="grid-2">' +
            '<div class="field"><label>Secondary Button Label (Optional)</label><input class="inp" value="' + esc(ct.secondaryBtnText || "") + '" data-bind="contact.secondaryBtnText" /></div>' +
            '<div class="field"><label>Secondary Button Route</label><input class="inp" value="' + esc(ct.secondaryBtnUrl || "") + '" data-bind="contact.secondaryBtnUrl" /></div>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  /* ---------- 6.10 CUSTOM SUB-MENU PAGES ---------- */
  function buildCustomPageView(cp) {
    if (!cp) return '<div class="empty-box">Custom page not found.</div>';
    var pIdx = (state.customPages || []).findIndex(function (x) { return x.id === cp.id; });
    var cards = cp.cards || [];

    var rows = !cards.length
      ? '<div class="empty-box">No content cards yet. Click <strong>+ Add Card</strong>.</div>'
      : '<div class="table-scroll"><table class="data-grid">' +
          '<thead><tr><th>Card Title &amp; Subtitle</th><th>Tags</th><th>Link</th><th style="text-align:right">Actions</th></tr></thead>' +
          '<tbody>' +
          cards.map(function (c, idx) {
            return (
              '<tr>' +
                '<td style="cursor:pointer" data-act="edit-custom-card" data-pidx="' + pIdx + '" data-idx="' + idx + '">' +
                  '<div style="font-weight:700">' + esc(c.title || "Untitled Card") + '</div>' +
                  '<div class="person-sub">' + esc(c.subtitle || c.description || "") + '</div>' +
                '</td>' +
                '<td><div class="chip-list">' + Gen.splitTags(c.tags).slice(0, 3).map(function (t) { return '<span class="skill-chip">' + esc(t) + '</span>'; }).join("") + '</div></td>' +
                '<td>' + (Gen.normUrl(c.linkUrl) ? '<span class="ldot on">LINK</span>' : '<span class="ldot">—</span>') + '</td>' +
                '<td style="text-align:right">' +
                  '<button type="button" class="btn btn-sm" data-act="edit-custom-card" data-pidx="' + pIdx + '" data-idx="' + idx + '">Edit</button>' +
                '</td>' +
              '</tr>'
            );
          }).join("") +
          '</tbody></table></div>';

    return (
      '<div class="view-head">' +
        '<div><h1>' + esc(cp.navTitle || "Custom Sub-Menu Page") + '</h1><p>Custom BAU Sub-Menu / Child-Menu page with Zero-Paste Live Auto-Sync.</p></div>' +
        '<div class="view-actions">' +
          '<button type="button" class="btn btn-danger" data-act="delete-custom-page" data-pidx="' + pIdx + '">Delete Page</button>' +
          '<button type="button" class="btn" data-act="copy-connector" data-page="custom:' + esc(cp.id) + '">Copy 1-Time Connector</button>' +
          '<button type="button" class="btn btn-primary" data-act="add-custom-card" data-pidx="' + pIdx + '">+ Add Card</button>' +
        '</div>' +
      '</div>' +

      '<div class="surface-card">' +
        '<div class="surface-card-head"><h2>Page Identity &amp; Introduction</h2></div>' +
        '<div class="surface-card-body">' +
          '<div class="grid-3" style="margin-bottom:12px">' +
            '<div class="field"><label>Sidebar Menu Name</label><input class="inp" value="' + esc(cp.navTitle) + '" data-bind="customPages.' + pIdx + '.navTitle" /></div>' +
            '<div class="field"><label>BAU Route (Optional, e.g. /forum/facilities)</label><input class="inp" value="' + esc(cp.route || "") + '" data-bind="customPages.' + pIdx + '.route" /></div>' +
            '<div class="field"><label>Eyebrow</label><input class="inp" value="' + esc(cp.eyebrow) + '" data-bind="customPages.' + pIdx + '.eyebrow" /></div>' +
          '</div>' +
          '<div class="grid-2" style="margin-bottom:12px">' +
            '<div class="field"><label>Main Heading</label><input class="inp" value="' + esc(cp.heading) + '" data-bind="customPages.' + pIdx + '.heading" /></div>' +
            '<div class="field"><label>Cards Section Heading</label><input class="inp" value="' + esc(cp.sectionHeading || "") + '" data-bind="customPages.' + pIdx + '.sectionHeading" /></div>' +
          '</div>' +
          '<div class="field"><label>Introduction</label><textarea class="txt" data-bind="customPages.' + pIdx + '.intro">' + esc(cp.intro) + '</textarea></div>' +
        '</div>' +
      '</div>' +

      '<div class="surface-card">' +
        '<div class="surface-card-head"><h2>Content Cards</h2></div>' +
        rows +
      '</div>'
    );
  }

  /* ---------- 6.11 BAU LIVE CONNECTOR & BACKUPS ---------- */
  function buildConnectorView() {
    var rows = getAllWebsitePageKeys().map(function (k) {
      var m = getViewMeta(k);
      return (
        '<tr>' +
          '<td style="font-weight:700">' + esc(m.title) + '</td>' +
          '<td><span style="font-family:var(--font-mono);font-size:12px;color:var(--text-secondary)">' + esc(m.menu || m.route || "Custom Menu") + '</span></td>' +
          '<td style="text-align:right">' +
            '<div class="row-actions">' +
              '<button type="button" class="btn btn-sm btn-primary" data-act="copy-connector" data-page="' + esc(k) + '">Copy 1-Time Live Connector</button>' +
              '<button type="button" class="btn btn-sm" data-act="copy-static-html" data-page="' + esc(k) + '">Static HTML Only</button>' +
            '</div>' +
          '</td>' +
        '</tr>'
      );
    }).join("");

    return (
      '<div class="view-head">' +
        '<div>' +
          '<h1>BAU Live Auto-Sync Connector &amp; Backups</h1>' +
          '<p>Connect each BAU page once — future changes publish directly from NextGen Studio without copy-pasting.</p>' +
        '</div>' +
      '</div>' +

      '<div class="surface-card" style="border-left:4px solid var(--brand-gold)">' +
        '<div class="surface-card-head"><h2>How Zero-Paste Live Auto-Sync Works (One-Time Setup)</h2></div>' +
        '<div class="surface-card-body">' +
          '<div class="grid-3">' +
            '<div><div style="font-weight:700;color:var(--brand-teal);margin-bottom:3px">1. Copy 1-Time Connector</div><div style="font-size:12.5px;color:var(--text-secondary)">Click <strong>Copy 1-Time Live Connector</strong> for a page below. It includes full instant HTML plus the live-sync loader.</div></div>' +
            '<div><div style="font-weight:700;color:var(--brand-teal);margin-bottom:3px">2. Paste Once in BAU Admin</div><div style="font-size:12.5px;color:var(--text-secondary)">Open BAU Website Control Panel &rarr; Edit Sub-Menu &rarr; click <code>&lt;/&gt;</code> Code View &rarr; replace &amp; click <code>&lt;/&gt;</code> back &rarr; Submit.</div></div>' +
            '<div><div style="font-weight:700;color:var(--brand-teal);margin-bottom:3px">3. Publish Live Forever</div><div style="font-size:12.5px;color:var(--text-secondary)">Whenever you edit students, alumni, papers, or text here, just click <strong>Publish Live</strong> in the top-right bar.</div></div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="surface-card">' +
        '<div class="surface-card-head"><h2>All BAU Website Pages (' + getAllWebsitePageKeys().length + ')</h2></div>' +
        '<div class="table-scroll"><table class="data-grid">' +
          '<thead><tr><th>Website Page</th><th>BAU Control Panel Menu</th><th style="text-align:right">Connector Snippet</th></tr></thead>' +
          '<tbody>' + rows + '</tbody>' +
        '</table></div>' +
      '</div>' +

      '<div class="surface-card">' +
        '<div class="surface-card-head"><h2>Master Database Backups &amp; Portability</h2></div>' +
        '<div class="surface-card-body" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px">' +
          '<div style="font-size:13px;color:var(--text-secondary)">Every edit auto-saves to your private GitHub repository (<code>lab-data.json</code>). You can also export or restore local snapshots anytime.</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:8px">' +
            '<button type="button" class="btn" data-act="export-json">Download Master JSON</button>' +
            '<button type="button" class="btn" data-act="import-json">Restore JSON Backup</button>' +
            '<button type="button" class="btn" data-act="download-live-bundle">Download live-pages.json</button>' +
            '<button type="button" class="btn btn-primary" data-act="clean-reset-records">Clean Reset Records (0 Data)</button>' +
            '<button type="button" class="btn btn-danger" data-act="reset-defaults">Factory Reset</button>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  /* ==========================================================================
     7. SLIDE-OVER ENTITY EDITOR SHEET (#sheet-backdrop)
     ========================================================================== */
  function openSheet(opts) {
    var backdrop = $("sheet-backdrop");
    var titleEl = $("sheet-title");
    var subEl = $("sheet-sub");
    var bodyEl = $("sheet-body");
    var footEl = $("sheet-foot");
    if (!backdrop || !bodyEl || !footEl) return;

    if (typeof activeSheetCleanup === "function") {
      activeSheetCleanup();
      activeSheetCleanup = null;
    }

    titleEl.textContent = opts.title || "Edit Record";
    subEl.textContent = opts.subtitle || "Changes auto-save to your private GitHub database";
    bodyEl.innerHTML = opts.bodyHtml || "";
    footEl.innerHTML = opts.footHtml || '<button type="button" class="btn btn-primary" data-sheet-close="1">Done</button>';

    backdrop.classList.add("open");
    if (typeof opts.onMount === "function") {
      activeSheetCleanup = opts.onMount(bodyEl, footEl) || null;
    }
  }

  function closeSheet() {
    var backdrop = $("sheet-backdrop");
    if (backdrop) backdrop.classList.remove("open");
    if (typeof activeSheetCleanup === "function") {
      activeSheetCleanup();
      activeSheetCleanup = null;
    }
  }

  /* ---------- 7.0 FULL APPLICANT DOSSIER READER DRAWER ---------- */
  function openApplicantDossierSheet(idx) {
    var app = loadedApplicants[idx];
    if (!app) return;

    var navEntries = getFilteredApplicantEntries({ applySort: applicantSubTab === "records" });
    var posInFiltered = navEntries.findIndex(function (e) { return e.idx === idx; });
    var prevIdx = posInFiltered > 0 ? navEntries[posInFiltered - 1].idx : null;
    var nextIdx = (posInFiltered >= 0 && posInFiltered < navEntries.length - 1) ? navEntries[posInFiltered + 1].idx : null;

    var imported = isApplicantImported(app);
    var archived = isApplicantArchived(app);
    var appUKey = applicantUniqueKey(app);
    var targetCoh = applicantTargetOverrides[appUKey] || app.suggestedCohort || "ug3";
    var avatarSrc = getApplicantAvatarSrc(app, idx);

    var skChips = Gen.splitTags(app.cleanedSkills).map(function (s) {
      return '<span class="skill-chip">' + esc(s) + '</span>';
    }).join("") || '<span style="color:var(--text-muted)">None listed</span>';

    var bodyHtml =
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px">' +
        '<span class="badge">' + (posInFiltered >= 0 ? ("Applicant " + (posInFiltered + 1) + " of " + navEntries.length) : "Applicant Record") + '</span>' +
        '<div style="display:flex;gap:6px">' +
          '<button type="button" class="btn btn-sm" id="dos-btn-prev"' + (prevIdx === null ? " disabled" : "") + '>&larr; Previous</button>' +
          '<button type="button" class="btn btn-sm" id="dos-btn-next"' + (nextIdx === null ? " disabled" : "") + '>Next &rarr;</button>' +
        '</div>' +
      '</div>' +

      '<div class="photo-studio-card">' +
        (avatarSrc
          ? '<img id="dos-avatar-img" class="photo-studio-preview" src="' + esc(avatarSrc) + '" alt="' + esc(app.name) + '" data-person-name="' + esc(app.name) + '"' + (app.photoDriveId ? ' data-drive-avatar="' + esc(app.photoDriveId) + '"' : "") + ' />'
          : '<span id="dos-avatar-img" class="photo-studio-preview" data-person-name="' + esc(app.name) + '"' + (app.photoDriveId ? ' data-drive-avatar="' + esc(app.photoDriveId) + '"' : "") + '>' + esc(Gen.smartInitials(app.name)) + '</span>') +
        '<div style="flex:1;min-width:0">' +
          '<div style="font-weight:700;font-size:15px;color:var(--text-primary)">' + esc(app.name) + '</div>' +
          '<div style="font-size:12px;color:var(--text-secondary);margin-bottom:8px">' + esc(app.track || "") + (app.levelSemester ? (" · " + esc(app.levelSemester)) : "") + '</div>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap">' +
            '<button type="button" class="btn btn-sm" id="dos-btn-crop">Crop / Re-Fit 240&times;240</button>' +
            (Gen.normUrl(app.cvUrl) ? '<a class="btn btn-sm btn-primary" href="' + esc(Gen.normUrl(app.cvUrl)) + '" target="_blank" rel="noopener noreferrer">Open CV (PDF) &#8599;</a>' : "") +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="dossier-block">' +
        '<h4>Academic Identity &amp; Contact</h4>' +
        '<div class="grid-2" style="font-size:13px;gap:8px 12px">' +
          '<div><span style="color:var(--text-muted)">CGPA:</span> <strong class="tabular" style="color:var(--brand-teal)">' + esc(app.numericCgpa != null ? app.numericCgpa.toFixed(2) : (app.cgpa || "—")) + '</strong></div>' +
          '<div><span style="color:var(--text-muted)">Submitted:</span> ' + esc(app.timestamp || "—") + '</div>' +
          '<div><span style="color:var(--text-muted)">BAU Student ID:</span> <strong class="tabular">' + esc(app.studentId || "—") + '</strong></div>' +
          '<div><span style="color:var(--text-muted)">Registration No:</span> <strong class="tabular">' + esc(app.regNo || "—") + '</strong></div>' +
          '<div><span style="color:var(--text-muted)">Email:</span> ' + (app.email ? '<a href="mailto:' + esc(app.email) + '" style="color:var(--brand-teal)">' + esc(app.email) + '</a>' : "—") + '</div>' +
          '<div><span style="color:var(--text-muted)">Phone / WhatsApp:</span> ' + esc(app.phone || "—") + '</div>' +
        '</div>' +
        ((Gen.normUrl(app.rgUrl) || Gen.normUrl(app.scholarUrl))
          ? '<div style="display:flex;gap:8px;margin-top:10px;padding-top:8px;border-top:1px solid var(--border)">' +
              (Gen.normUrl(app.rgUrl) ? '<a class="btn btn-sm" href="' + esc(Gen.normUrl(app.rgUrl)) + '" target="_blank" rel="noopener noreferrer">ResearchGate &#8599;</a>' : "") +
              (Gen.normUrl(app.scholarUrl) ? '<a class="btn btn-sm" href="' + esc(Gen.normUrl(app.scholarUrl)) + '" target="_blank" rel="noopener noreferrer">Google Scholar &#8599;</a>' : "") +
            '</div>'
          : "") +
      '</div>' +

      '<div class="dossier-block">' +
        '<h4>Research Interest</h4>' +
        '<p>' + esc(app.researchInterest || "Not specified.") + '</p>' +
      '</div>' +

      '<div class="dossier-block">' +
        '<h4>Technical &amp; Co-Curricular Skills</h4>' +
        '<div class="chip-list" style="margin-top:2px">' + skChips + '</div>' +
      '</div>' +

      '<div class="dossier-block">' +
        '<h4>Previous Experience</h4>' +
        '<p>' + esc(app.experience || "None listed.") + '</p>' +
      '</div>' +

      '<div class="dossier-block">' +
        '<h4>Motivation &amp; Agricultural Problem of Interest</h4>' +
        '<p>' + esc(app.motivation || "Not provided.") + '</p>' +
      '</div>';

    var footHtml =
      (!imported
        ? '<button type="button" class="btn" id="dos-btn-archive">' + (archived ? "Restore" : "Archive") + '</button>'
        : '<span class="badge badge-ok">Selected in Current Students &#10003;</span>') +
      '<div style="display:flex;align-items:center;gap:6px">' +
        (!imported
          ? '<select class="sel" id="dos-target-coh" style="width:130px;height:34px;padding:0 8px;font-size:12.5px">' +
              STUDENT_COHORTS.map(function (c) {
                return '<option value="' + esc(c.key) + '"' + (targetCoh === c.key ? " selected" : "") + '>' + esc(c.short) + '</option>';
              }).join("") +
            '</select>' +
            '<button type="button" class="btn btn-primary" id="dos-btn-import">Add to Lab</button>'
          : '<button type="button" class="btn btn-primary" data-sheet-close="1">Done</button>') +
      '</div>';

    openSheet({
      title: "Student Application Sheet",
      subtitle: (app.track || "Applicant") + (app.numericCgpa != null ? (" · CGPA " + app.numericCgpa.toFixed(2)) : ""),
      bodyHtml: bodyHtml,
      footHtml: footHtml,
      onMount: function () {
        if (prevIdx !== null && $("dos-btn-prev")) {
          $("dos-btn-prev").addEventListener("click", function () { openApplicantDossierSheet(prevIdx); });
        }
        if (nextIdx !== null && $("dos-btn-next")) {
          $("dos-btn-next").addEventListener("click", function () { openApplicantDossierSheet(nextIdx); });
        }

        /* Background-load Google Drive portrait preview if not yet cached */
        if (!avatarSrc && app.photoDriveId && state.googleSheetApiUrl) {
          Imp.fetchGoogleDrivePhotoDataUri(state.googleSheetApiUrl, state.googleSheetApiKey, app.photoDriveId, true)
            .then(function (dataUri) {
              return cacheAndApplyDriveThumb(app.photoDriveId, dataUri, false);
            })
            .catch(function () {});
        }

        var cropBtn = $("dos-btn-crop");
        if (cropBtn) {
          cropBtn.addEventListener("click", function () {
            launchApplicantCropper(idx, function () {
              openApplicantDossierSheet(idx);
            });
          });
        }

        var cohSel = $("dos-target-coh");
        if (cohSel) {
          cohSel.addEventListener("change", function () {
            applicantTargetOverrides[appUKey] = cohSel.value;
          });
        }

        var impBtn = $("dos-btn-import");
        if (impBtn) {
          impBtn.addEventListener("click", function () {
            if (cohSel) applicantTargetOverrides[appUKey] = cohSel.value;
            impBtn.disabled = true;
            impBtn.textContent = "Adding...";
            importApplicantIndices([idx]).then(function () {
              openApplicantDossierSheet(idx);
            });
          });
        }

        var archBtn = $("dos-btn-archive");
        if (archBtn) {
          archBtn.addEventListener("click", function () {
            toggleArchiveApplicant(idx);
            closeSheet();
          });
        }
      }
    });
  }

  /* ---------- 7.1 STUDENT & ALUMNI & PENDING APPROVAL DRAWER ---------- */
  function openExistingPhotoGalleryModal(onSelectPhoto) {
    openDialog({
      title: "Manage & Choose 240x240 Portraits (photos/)",
      bodyHtml: '<div id="photo-gal-root"><div class="empty-box">Loading uploaded portraits...</div></div>',
      footHtml: '<button type="button" class="btn" data-dialog-close="1">Close</button>',
      onMount: function () {
        var box = $("photo-gal-root");
        function renderGalleryList() {
          box.innerHTML = '<div class="empty-box">Loading uploaded portraits...</div>';
          var usedMap = buildUsedPhotoFilenameMap();
          Cloud.listPublicPhotos().then(function (photos) {
            if (!photos.length) {
              box.innerHTML = '<div class="empty-box">No portraits found in photos/ yet.</div>';
              return;
            }
            var unusedCnt = photos.filter(function (p) { return !usedMap[p.filename.toLowerCase()]; }).length;
            box.innerHTML =
              '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:12px">' +
                '<div style="font-size:12.5px;color:var(--text-secondary)">Click any <code>240 &times; 240 px</code> portrait to assign it (' + photos.length + ' total, ' + unusedCnt + ' unused):</div>' +
                (unusedCnt > 0
                  ? '<button type="button" class="btn btn-sm btn-danger" id="btn-prune-unused-photos">Clean Unused Duplicates (' + unusedCnt + ')</button>'
                  : '<span class="badge badge-ok">&#10003; Zero duplicate/unused photos</span>') +
              '</div>' +
              '<div class="photo-gallery-grid">' +
                photos.map(function (p, i) {
                  var owner = usedMap[p.filename.toLowerCase()];
                  return (
                    '<div class="photo-gal-item" data-gal-idx="' + i + '" style="position:relative">' +
                      (!owner
                        ? '<button type="button" data-del-photo="' + esc(p.filename) + '" title="Delete unused photo" style="position:absolute;top:6px;right:6px;width:22px;height:22px;border-radius:6px;border:1px solid #FECACA;background:#FEF2F2;color:#B91C1C;font-size:11px;font-weight:800;cursor:pointer;z-index:2">&#10005;</button>'
                        : "") +
                      '<img src="' + esc(p.previewUrl) + '" alt="' + esc(p.filename) + '" loading="lazy" />' +
                      '<div class="photo-gal-name" title="' + esc(p.filename) + '">' + esc(p.filename) + '</div>' +
                      '<div style="font-size:10.5px;margin-top:2px;font-weight:600;color:' + (owner ? "#0D7A5F" : "#B45309") + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' +
                        (owner ? ("In use: " + esc(owner)) : "Unused duplicate") +
                      '</div>' +
                    '</div>'
                  );
                }).join("") +
              '</div>';

            var pruneBtn = $("btn-prune-unused-photos");
            if (pruneBtn) {
              pruneBtn.onclick = function () {
                pruneBtn.disabled = true;
                pruneBtn.textContent = "Cleaning...";
                Cloud.pruneUnusedPublicPhotos(usedMap).then(function (delCnt) {
                  showToast("Cleaned " + delCnt + " unused duplicate photo(s) from GitHub /photos.");
                  renderGalleryList();
                });
              };
            }

            box.onclick = function (ev) {
              var delBtn = ev.target.closest("[data-del-photo]");
              if (delBtn) {
                ev.stopPropagation();
                var fname = delBtn.getAttribute("data-del-photo");
                delBtn.disabled = true;
                Cloud.deletePublicPhotoByFilename(fname).then(function () {
                  showToast("Removed unused photo " + fname + ".");
                  renderGalleryList();
                });
                return;
              }
              var card = ev.target.closest("[data-gal-idx]");
              if (!card) return;
              var chosen = photos[parseInt(card.getAttribute("data-gal-idx"), 10)];
              if (chosen) {
                closeDialog();
                onSelectPhoto(chosen.cdnUrl);
              }
            };
          });
        }
        renderGalleryList();
      }
    });
  }

  function openPersonSheet(mode, cohortKey, index) {
    var isStudent = mode === "student";
    var isPending = mode === "pending";
    var list = isPending ? state.pendingAlumni : (isStudent ? state.students[cohortKey] : state.alumni[cohortKey]);
    if (!list || !list[index]) return;
    var person = list[index];
    var cohortDefs = isStudent ? STUDENT_COHORTS : ALUMNI_COHORTS;

    function buildSkillChipsHtml() {
      if (!isStudent) return "";
      var activeSet = {};
      Gen.splitTags(person.skills).forEach(function (s) { activeSet[s.toLowerCase()] = s; });
      var allSkills = (state.skillLibrary || []).slice();
      Gen.splitTags(person.skills).forEach(function (s) {
        var exists = allSkills.some(function (x) { return x.toLowerCase() === s.toLowerCase(); });
        if (!exists) allSkills.push(s);
      });

      return (
        '<div class="field">' +
          '<label><span>Engineering &amp; Co-Curricular Skills</span><span style="font-weight:400;color:var(--text-muted)">Click to toggle</span></label>' +
          '<div class="skill-picker-wrap" id="sheet-skill-chips">' +
            allSkills.map(function (sk) {
              var on = Boolean(activeSet[sk.toLowerCase()]);
              return '<button type="button" class="sk-toggle' + (on ? " on" : "") + '" data-sk-val="' + esc(sk) + '">' + esc(sk) + '</button>';
            }).join("") +
          '</div>' +
          '<div style="display:flex;gap:6px;margin-top:6px">' +
            '<input type="text" id="sheet-custom-skill-inp" class="inp" placeholder="Add new skill (e.g., Robotics, PLC)..." style="height:32px;font-size:12.5px" />' +
            '<button type="button" class="btn btn-sm" id="sheet-btn-add-skill" style="height:32px">+ Add Skill</button>' +
          '</div>' +
        '</div>'
      );
    }

    var curCohortVal = isPending ? (person.targetCohort || "bsc") : cohortKey;
    var previewPhotoUrl = resolveAvatarPreviewSrc(person.photo);

    var bodyHtml =
      '<div class="photo-studio-card">' +
        (previewPhotoUrl
          ? '<img id="sheet-avatar-img" class="photo-studio-preview" src="' + esc(previewPhotoUrl) + '" alt="' + esc(person.name) + '" />'
          : '<span id="sheet-avatar-img" class="photo-studio-preview">' + esc(Gen.smartInitials(person.name)) + '</span>') +
        '<div style="flex:1;min-width:0">' +
          '<div style="font-weight:700;font-size:13px;color:var(--text-primary)">Card Portrait (240 &times; 240 px)</div>' +
          '<div style="font-size:11.5px;color:var(--text-muted);margin-bottom:7px">Upload &amp; crop new photo or pick from <code>photos/</code></div>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap">' +
            '<button type="button" class="btn btn-sm btn-primary" id="sheet-btn-crop">Upload &amp; Crop</button>' +
            '<button type="button" class="btn btn-sm" id="sheet-btn-pick-existing">Choose Existing</button>' +
            (previewPhotoUrl ? '<button type="button" class="btn btn-sm" id="sheet-btn-recrop">Re-Fit</button><button type="button" class="btn btn-sm btn-danger" id="sheet-btn-clear-photo">Clear</button>' : "") +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="field">' +
        '<label>Full Academic Name</label>' +
        '<input type="text" class="inp" id="sheet-p-name" value="' + esc(person.name || "") + '" placeholder="e.g., Md. Bashirul Islam" />' +
      '</div>' +

      '<div class="grid-2">' +
        '<div class="field">' +
          '<label>' + (isPending ? "Target Alumni Category" : (isStudent ? "Current Cohort" : "Alumni Category")) + '</label>' +
          '<select class="sel" id="sheet-p-cohort">' +
            cohortDefs.map(function (c) {
              return '<option value="' + esc(c.key) + '"' + (c.key === curCohortVal ? " selected" : "") + '>' + esc(c.label) + '</option>';
            }).join("") +
          '</select>' +
        '</div>' +
        '<div class="field">' +
          '<label>Email (Top-Right Card Icon)</label>' +
          '<input type="email" class="inp" id="sheet-p-email" value="' + esc(person.email || "") + '" placeholder="student@bau.edu.bd" />' +
        '</div>' +
      '</div>' +

      (isStudent
        ? '<div class="field">' +
            '<label><span>Appointed Lab Post / Role Badge (Optional)</span><span style="font-weight:400;color:var(--text-muted)">Gold badge on card</span></label>' +
            '<input type="text" class="inp" id="sheet-p-role" list="dl-stu-roles" value="' + esc(person.roleBadge || "") + '" placeholder="Leave blank for regular student (or e.g., Research Assistant)" />' +
            '<datalist id="dl-stu-roles"><option value="Research Assistant"/><option value="M.S. Fellow"/><option value="Ph.D. Fellow"/><option value="Lab Coordinator"/></datalist>' +
          '</div>'
        : "") +

      buildSkillChipsHtml() +

      '<div class="field">' +
        '<label><span>ResearchGate Profile URL</span><span style="font-weight:400;color:var(--text-muted)">Blank = smart search; "none" = hide</span></label>' +
        '<input type="text" class="inp" id="sheet-p-rg" value="' + esc(person.rgUrl || "") + '" placeholder="https://www.researchgate.net/profile/..." />' +
      '</div>' +

      '<div class="field">' +
        '<label><span>Google Scholar Profile URL</span><span style="font-weight:400;color:var(--text-muted)">Blank = smart search; "none" = hide</span></label>' +
        '<input type="text" class="inp" id="sheet-p-gs" value="' + esc(person.scholarUrl || "") + '" placeholder="https://scholar.google.com/citations?user=..." />' +
      '</div>' +

      '<div class="field">' +
        '<label>Direct Portrait URL</label>' +
        '<input type="text" class="inp" id="sheet-p-photo" value="' + esc(person.photo || "") + '" placeholder="https://raw.githubusercontent.com/NextGen-Rasel/nextgen-lab-admin/main/photos/..." />' +
      '</div>';

    var footHtml =
      '<button type="button" class="btn btn-danger" id="sheet-btn-delete">Delete</button>' +
      '<div style="display:flex;gap:8px">' +
        (isStudent ? '<button type="button" class="btn" id="sheet-btn-send-approval" title="Send graduated student to Lab Head Alumni Approval">Graduate to Alumni</button>' : "") +
        '<button type="button" class="btn btn-primary" data-sheet-close="1">Done</button>' +
      '</div>';

    openSheet({
      title: isPending ? "Review Pending Graduate" : (isStudent ? "Edit Current Student" : "Edit Alumni Profile"),
      subtitle: person.name || "Member Profile",
      bodyHtml: bodyHtml,
      footHtml: footHtml,
      onMount: function () {
        function syncFields() {
          person.name = $("sheet-p-name").value;
          person.email = $("sheet-p-email").value.trim();
          if (isStudent && $("sheet-p-role")) person.roleBadge = $("sheet-p-role").value.trim();
          person.rgUrl = $("sheet-p-rg").value.trim();
          person.scholarUrl = $("sheet-p-gs").value.trim();
          person.photo = $("sheet-p-photo").value.trim();
          commitChange();
        }

        ["sheet-p-name", "sheet-p-email", "sheet-p-role", "sheet-p-rg", "sheet-p-gs", "sheet-p-photo"].forEach(function (id) {
          var el = $(id);
          if (el) el.addEventListener("input", syncFields);
        });

        var cohSel = $("sheet-p-cohort");
        if (cohSel) {
          cohSel.addEventListener("change", function () {
            var nextCoh = cohSel.value;
            if (isPending) {
              person.targetCohort = nextCoh;
              commitChange();
              return;
            }
            if (nextCoh !== cohortKey) {
              var targetContainer = isStudent ? state.students : state.alumni;
              var moved = list.splice(index, 1)[0];
              targetContainer[nextCoh].push(moved);
              cohortKey = nextCoh;
              list = targetContainer[nextCoh];
              index = list.length - 1;
              commitChange();
            }
          });
        }

        function launchCropper(existingSrc) {
          var prevPhoto = person.photo || "";
          var opts = {
            personName: person.name || "member",
            width: 240,
            height: 240,
            onComplete: function (finalUrl, info) {
              person.photo = finalUrl;
              commitChange();
              if (prevPhoto && prevPhoto !== finalUrl) {
                maybeDeleteUnreferencedPhoto(prevPhoto);
              }
              showToast(info && info.hosted ? "240x240 portrait updated (previous file cleaned automatically)." : "240x240 portrait embedded.");
              openPersonSheet(mode, cohortKey, index);
            }
          };
          if (existingSrc) Cropper.openFromImageSource(existingSrc, opts);
          else Cropper.openFilePicker(opts);
        }

        var btnCrop = $("sheet-btn-crop");
        if (btnCrop) btnCrop.addEventListener("click", function () { launchCropper(null); });

        var btnPickExisting = $("sheet-btn-pick-existing");
        if (btnPickExisting) {
          btnPickExisting.addEventListener("click", function () {
            openExistingPhotoGalleryModal(function (chosenCdnUrl) {
              var prevPhoto = person.photo || "";
              person.photo = chosenCdnUrl;
              commitChange();
              if (prevPhoto && prevPhoto !== chosenCdnUrl) {
                maybeDeleteUnreferencedPhoto(prevPhoto);
              }
              showToast("Assigned 240x240 portrait.");
              openPersonSheet(mode, cohortKey, index);
            });
          });
        }

        var btnRecrop = $("sheet-btn-recrop");
        if (btnRecrop) btnRecrop.addEventListener("click", function () { launchCropper(previewPhotoUrl); });
        var btnClearPhoto = $("sheet-btn-clear-photo");
        if (btnClearPhoto) {
          btnClearPhoto.addEventListener("click", function () {
            var prevPhoto = person.photo || "";
            person.photo = "";
            commitChange();
            if (prevPhoto) maybeDeleteUnreferencedPhoto(prevPhoto);
            openPersonSheet(mode, cohortKey, index);
          });
        }

        if (isStudent) {
          var chipWrap = $("sheet-skill-chips");
          if (chipWrap) {
            chipWrap.addEventListener("click", function (e) {
              var btn = e.target.closest(".sk-toggle");
              if (!btn) return;
              var sk = btn.getAttribute("data-sk-val");
              var cur = Gen.splitTags(person.skills);
              var existIdx = cur.findIndex(function (x) { return x.toLowerCase() === sk.toLowerCase(); });
              if (existIdx >= 0) {
                cur.splice(existIdx, 1);
                btn.classList.remove("on");
              } else {
                cur.push(sk);
                btn.classList.add("on");
              }
              person.skills = cur.join(", ");
              commitChange();
            });
          }

          var addSkBtn = $("sheet-btn-add-skill");
          var addSkInp = $("sheet-custom-skill-inp");
          function addNewCustomSkill() {
            var val = String((addSkInp && addSkInp.value) || "").trim();
            if (!val) return;
            if (!state.skillLibrary.some(function (x) { return x.toLowerCase() === val.toLowerCase(); })) {
              state.skillLibrary.push(val);
            }
            var cur = Gen.splitTags(person.skills);
            if (!cur.some(function (x) { return x.toLowerCase() === val.toLowerCase(); })) {
              cur.push(val);
              person.skills = cur.join(", ");
            }
            commitChange();
            openPersonSheet(mode, cohortKey, index);
          }
          if (addSkBtn) addSkBtn.addEventListener("click", addNewCustomSkill);
          if (addSkInp) {
            addSkInp.addEventListener("keydown", function (e) {
              if (e.key === "Enter") { e.preventDefault(); addNewCustomSkill(); }
            });
          }

          var gradBtn = $("sheet-btn-send-approval");
          if (gradBtn) {
            gradBtn.addEventListener("click", function () {
              recordUndoSnapshot();
              var defTarget = cohortKey === "phd" ? "phd" : (cohortKey === "msResearch" || cohortKey === "msReading" ? "ms" : "bsc");
              state.pendingAlumni.push({
                id: "pa_" + Date.now().toString(36),
                name: person.name || "",
                email: person.email || "",
                photo: person.photo || "",
                rgUrl: person.rgUrl || "",
                scholarUrl: person.scholarUrl || "",
                targetCohort: defTarget,
                fromCohort: cohortKey,
                savedSkills: person.skills || "",
                savedRoleBadge: person.roleBadge || "",
                queuedAt: new Date().toISOString().slice(0, 10)
              });
              list.splice(index, 1);
              closeSheet();
              commitChange();
              showToast("Sent " + (person.name || "graduate") + " to Lab Head Approval.", true);
            });
          }
        }

        var delBtn = $("sheet-btn-delete");
        if (delBtn) {
          delBtn.addEventListener("click", function () {
            recordUndoSnapshot();
            var nm = person.name || "record";
            var prevPhoto = person.photo || "";
            if (isStudent || isPending) {
              releaseDeletedMemberToPending(person);
            }
            list.splice(index, 1);
            closeSheet();
            commitChange();
            if (prevPhoto) maybeDeleteUnreferencedPhoto(prevPhoto);
            showToast("Deleted " + nm + (isStudent ? " (backup application remains available in Pending)." : "."), true);
          });
        }
      }
    });
  }

  /* ---------- 7.2 PUBLICATION DRAWER (WITH 1-CLICK DOI AUTO-FILL) ---------- */
  function openPublicationSheet(catKey, index) {
    var list = state.publications[catKey];
    if (!list || !list[index]) return;
    var pub = list[index];

    var bodyHtml =
      '<div style="padding:12px;border-radius:var(--radius-md);background:var(--brand-gold-tint);border:1px solid #E5DEC9">' +
        '<div style="font-size:12px;font-weight:700;color:var(--brand-teal);margin-bottom:6px">1-Click DOI Auto-Fill (Crossref)</div>' +
        '<div style="display:flex;gap:6px">' +
          '<input type="text" id="sheet-doi-lookup" class="inp" placeholder="Paste DOI (e.g., 10.1016/j.atech.2025.100773)" value="' + esc(Imp.extractDoi(pub.url)) + '" style="height:32px;font-size:12.5px" />' +
          '<button type="button" class="btn btn-sm btn-primary" id="sheet-btn-doi-fetch" style="height:32px">Auto-Fill</button>' +
        '</div>' +
      '</div>' +

      '<div class="grid-2">' +
        '<div class="field">' +
          '<label>Category</label>' +
          '<select class="sel" id="sheet-pub-cat">' +
            PUB_CATEGORIES.map(function (c) {
              return '<option value="' + esc(c.key) + '"' + (c.key === catKey ? " selected" : "") + '>' + esc(c.short) + '</option>';
            }).join("") +
          '</select>' +
        '</div>' +
        '<div class="field">' +
          '<label>Publication Year</label>' +
          '<input type="text" class="inp" id="sheet-pub-year" value="' + esc(pub.year || "") + '" placeholder="2026" />' +
        '</div>' +
      '</div>' +

      '<div class="field">' +
        '<label>Paper / Book Title</label>' +
        '<textarea class="txt" id="sheet-pub-title" style="min-height:68px">' + esc(pub.title || "") + '</textarea>' +
      '</div>' +

      '<div class="field">' +
        '<label>Authors (Full Academic Order)</label>' +
        '<textarea class="txt" id="sheet-pub-authors" style="min-height:62px" placeholder="Md. Rasel Al Mamun, Muhammad Ashik-E-Rabbani...">' + esc(pub.authors || "") + '</textarea>' +
      '</div>' +

      '<div class="field">' +
        '<label>Journal / Conference / Publisher Name</label>' +
        '<input type="text" class="inp" id="sheet-pub-venue" value="' + esc(pub.venue || "") + '" placeholder="Smart Agricultural Technology" />' +
      '</div>' +

      '<div class="field">' +
        '<label>DOI or Paper Link</label>' +
        '<input type="text" class="inp" id="sheet-pub-url" value="' + esc(pub.url || "") + '" placeholder="https://doi.org/10.1016/..." />' +
      '</div>';

    var footHtml =
      '<button type="button" class="btn btn-danger" id="sheet-pub-del">Delete</button>' +
      '<button type="button" class="btn btn-primary" data-sheet-close="1">Done</button>';

    openSheet({
      title: "Edit Publication",
      subtitle: cohortShort(PUB_CATEGORIES, catKey),
      bodyHtml: bodyHtml,
      footHtml: footHtml,
      onMount: function () {
        function sync() {
          pub.year = $("sheet-pub-year").value.trim();
          pub.title = $("sheet-pub-title").value.trim();
          pub.authors = $("sheet-pub-authors").value.trim();
          pub.venue = $("sheet-pub-venue").value.trim();
          pub.url = $("sheet-pub-url").value.trim();
          commitChange();
        }
        ["sheet-pub-year", "sheet-pub-title", "sheet-pub-authors", "sheet-pub-venue", "sheet-pub-url"].forEach(function (id) {
          $(id).addEventListener("input", sync);
        });

        $("sheet-pub-year").addEventListener("change", function () {
          sortAllPublicationsByYearDesc();
          list = state.publications[catKey];
          var newIdx = list.indexOf(pub);
          if (newIdx >= 0) index = newIdx;
          commitChange();
        });

        $("sheet-pub-cat").addEventListener("change", function () {
          var nextCat = $("sheet-pub-cat").value;
          if (nextCat !== catKey) {
            var moved = list.splice(index, 1)[0];
            state.publications[nextCat].unshift(moved);
            sortAllPublicationsByYearDesc();
            catKey = nextCat;
            list = state.publications[nextCat];
            var foundIdx = list.indexOf(moved);
            index = foundIdx >= 0 ? foundIdx : 0;
            commitChange();
          }
        });

        $("sheet-btn-doi-fetch").addEventListener("click", function () {
          var btn = $("sheet-btn-doi-fetch");
          var raw = $("sheet-doi-lookup").value.trim() || $("sheet-pub-url").value.trim();
          btn.disabled = true;
          btn.textContent = "Fetching...";
          Imp.fetchPaperByDoi(raw).then(function (res) {
            btn.disabled = false;
            btn.textContent = "Auto-Fill";
            pub.year = res.year || pub.year;
            pub.title = res.title || pub.title;
            pub.authors = res.authors || pub.authors;
            pub.venue = res.venue || pub.venue;
            pub.url = res.url || pub.url;
            if (res.category && res.category !== catKey && state.publications[res.category]) {
              var moved = list.splice(index, 1)[0];
              state.publications[res.category].unshift(moved);
              catKey = res.category;
            }
            sortAllPublicationsByYearDesc();
            list = state.publications[catKey];
            var newIdx = list.indexOf(pub);
            index = newIdx >= 0 ? newIdx : 0;
            commitChange();
            showToast("Auto-filled & placed year-wise (" + (pub.year || "") + ").");
            openPublicationSheet(catKey, index);
          }).catch(function (err) {
            btn.disabled = false;
            btn.textContent = "Auto-Fill";
            showToast(err.message || "DOI lookup failed.");
          });
        });

        $("sheet-pub-del").addEventListener("click", function () {
          recordUndoSnapshot();
          list.splice(index, 1);
          closeSheet();
          commitChange();
          showToast("Deleted publication.", true);
        });
      }
    });
  }

  /* ---------- 7.3 PROJECT DRAWER (WITH SMART CITATION PARSER) ---------- */
  function openProjectSheet(catKey, index) {
    var list = state.projects[catKey];
    if (!list || !list[index]) return;
    var proj = list[index];

    var funderOpts = Imp.COMMON_FUNDERS.map(function (f) {
      return '<option value="' + esc(f) + '">' + esc(f) + '</option>';
    }).join("");

    var bodyHtml =
      '<div style="padding:12px;border-radius:var(--radius-md);background:var(--brand-gold-tint);border:1px solid #E5DEC9">' +
        '<div style="font-size:12px;font-weight:700;color:var(--brand-teal);margin-bottom:5px">Smart Grant Line Parser (Optional)</div>' +
        '<div style="display:flex;gap:6px">' +
          '<input type="text" id="sheet-proj-raw" class="inp" placeholder="Paste project line from CV or grant letter..." style="height:32px;font-size:12.5px" />' +
          '<button type="button" class="btn btn-sm btn-primary" id="sheet-btn-proj-parse" style="height:32px">Parse</button>' +
        '</div>' +
      '</div>' +

      '<div class="grid-2">' +
        '<div class="field">' +
          '<label>Project Status</label>' +
          '<select class="sel" id="sheet-proj-cat">' +
            '<option value="ongoing"' + (catKey === "ongoing" ? " selected" : "") + '>Ongoing Project</option>' +
            '<option value="completed"' + (catKey === "completed" ? " selected" : "") + '>Recently Completed</option>' +
          '</select>' +
        '</div>' +
        '<div class="field">' +
          '<label>Duration / Period</label>' +
          '<input type="text" class="inp" id="sheet-proj-date" value="' + esc(proj.date || "") + '" placeholder="2024 – Present" />' +
        '</div>' +
      '</div>' +

      '<div class="field">' +
        '<label>Project Title</label>' +
        '<textarea class="txt" id="sheet-proj-title" style="min-height:72px">' + esc(proj.title || "") + '</textarea>' +
      '</div>' +

      '<div class="field">' +
        '<label>Investigator Role</label>' +
        '<input type="text" class="inp" id="sheet-proj-role" list="dl-proj-roles" value="' + esc(proj.role || "") + '" placeholder="Principal Investigator" />' +
        '<datalist id="dl-proj-roles"><option value="Principal Investigator"/><option value="Co-Investigator"/><option value="Team Member"/></datalist>' +
      '</div>' +

      '<div class="field">' +
        '<label>Funding Agency</label>' +
        '<input type="text" class="inp" id="sheet-proj-funder" list="dl-proj-funders" value="' + esc(proj.funder || "") + '" />' +
        '<datalist id="dl-proj-funders">' + funderOpts + '</datalist>' +
      '</div>' +

      '<div class="field">' +
        '<label>Project / Grant Number (Optional)</label>' +
        '<input type="text" class="inp" id="sheet-proj-grant" value="' + esc(proj.grantNo || "") + '" placeholder="Project no. 2024/20/BAU" />' +
      '</div>';

    var footHtml =
      '<button type="button" class="btn btn-danger" id="sheet-proj-del">Delete</button>' +
      '<button type="button" class="btn btn-primary" data-sheet-close="1">Done</button>';

    openSheet({
      title: "Edit Funded Project",
      subtitle: catKey === "ongoing" ? "Ongoing Grant" : "Completed Grant",
      bodyHtml: bodyHtml,
      footHtml: footHtml,
      onMount: function () {
        function sync() {
          proj.date = $("sheet-proj-date").value.trim();
          proj.title = $("sheet-proj-title").value.trim();
          proj.role = $("sheet-proj-role").value.trim();
          proj.funder = $("sheet-proj-funder").value.trim();
          proj.grantNo = $("sheet-proj-grant").value.trim();
          commitChange();
        }
        ["sheet-proj-date", "sheet-proj-title", "sheet-proj-role", "sheet-proj-funder", "sheet-proj-grant"].forEach(function (id) {
          $(id).addEventListener("input", sync);
        });

        $("sheet-proj-cat").addEventListener("change", function () {
          var nextCat = $("sheet-proj-cat").value;
          if (nextCat !== catKey) {
            var moved = list.splice(index, 1)[0];
            state.projects[nextCat].unshift(moved);
            catKey = nextCat;
            list = state.projects[nextCat];
            index = 0;
            commitChange();
          }
        });

        $("sheet-btn-proj-parse").addEventListener("click", function () {
          var parsed = Imp.parseSmartProjectText($("sheet-proj-raw").value);
          if (!parsed) return;
          if (parsed.title) proj.title = parsed.title;
          if (parsed.role) proj.role = parsed.role;
          if (parsed.date) proj.date = parsed.date;
          if (parsed.funder) proj.funder = parsed.funder;
          if (parsed.grantNo) proj.grantNo = parsed.grantNo;
          commitChange();
          showToast("Parsed project fields.");
          openProjectSheet(catKey, index);
        });

        $("sheet-proj-del").addEventListener("click", function () {
          recordUndoSnapshot();
          list.splice(index, 1);
          closeSheet();
          commitChange();
          showToast("Deleted project.", true);
        });
      }
    });
  }

  /* ---------- 7.4 RESEARCH AREA & CUSTOM CARD & PAGE SETTINGS DRAWERS ---------- */
  function openResearchAreaSheet(index) {
    var list = state.researchAreas.areas;
    if (!list || !list[index]) return;
    var area = list[index];

    var iconOpts = Object.keys(Gen.DOMAIN_ICONS).map(function (k) {
      return '<option value="' + esc(k) + '"' + (area.iconKey === k ? " selected" : "") + '>' + esc(Gen.DOMAIN_ICONS[k].label) + '</option>';
    }).join("");

    openSheet({
      title: "Edit Research Domain",
      subtitle: "Domain 0" + (index + 1),
      bodyHtml:
        '<div class="field"><label>Domain Icon</label><select class="sel" id="sheet-ra-icon">' + iconOpts + '</select></div>' +
        '<div class="field"><label>Domain Title</label><input class="inp" id="sheet-ra-title" value="' + esc(area.title) + '" /></div>' +
        '<div class="field"><label>Description</label><textarea class="txt" id="sheet-ra-desc">' + esc(area.description) + '</textarea></div>' +
        '<div class="field"><label>Key Topics (Comma-separated pills)</label><input class="inp" id="sheet-ra-topics" value="' + esc(area.topics) + '" /></div>',
      footHtml:
        '<button type="button" class="btn btn-danger" id="sheet-ra-del">Delete</button>' +
        '<button type="button" class="btn btn-primary" data-sheet-close="1">Done</button>',
      onMount: function () {
        function sync() {
          area.iconKey = $("sheet-ra-icon").value;
          area.title = $("sheet-ra-title").value;
          area.description = $("sheet-ra-desc").value;
          area.topics = $("sheet-ra-topics").value;
          commitChange();
        }
        ["sheet-ra-icon", "sheet-ra-title", "sheet-ra-desc", "sheet-ra-topics"].forEach(function (id) {
          $(id).addEventListener("input", sync);
          $(id).addEventListener("change", sync);
        });
        $("sheet-ra-del").addEventListener("click", function () {
          recordUndoSnapshot();
          list.splice(index, 1);
          closeSheet();
          commitChange();
          showToast("Removed research domain.", true);
        });
      }
    });
  }

  function openCustomCardSheet(pageIdx, cardIdx) {
    var cp = state.customPages[pageIdx];
    if (!cp || !cp.cards[cardIdx]) return;
    var card = cp.cards[cardIdx];

    openSheet({
      title: "Edit Custom Card",
      subtitle: cp.navTitle || "Custom Page",
      bodyHtml:
        '<div class="field"><label>Card Title</label><input class="inp" id="sheet-cc-title" value="' + esc(card.title || "") + '" /></div>' +
        '<div class="field"><label>Subtitle / Eyebrow (Optional)</label><input class="inp" id="sheet-cc-sub" value="' + esc(card.subtitle || "") + '" /></div>' +
        '<div class="field"><label>Description</label><textarea class="txt" id="sheet-cc-desc">' + esc(card.description || "") + '</textarea></div>' +
        '<div class="field"><label>Tags (Comma-separated, optional)</label><input class="inp" id="sheet-cc-tags" value="' + esc(card.tags || "") + '" /></div>' +
        '<div class="field"><label>External / Detail Link URL (Optional)</label><input class="inp" id="sheet-cc-url" value="' + esc(card.linkUrl || "") + '" /></div>',
      footHtml:
        '<button type="button" class="btn btn-danger" id="sheet-cc-del">Delete</button>' +
        '<button type="button" class="btn btn-primary" data-sheet-close="1">Done</button>',
      onMount: function () {
        function sync() {
          card.title = $("sheet-cc-title").value;
          card.subtitle = $("sheet-cc-sub").value;
          card.description = $("sheet-cc-desc").value;
          card.tags = $("sheet-cc-tags").value;
          card.linkUrl = $("sheet-cc-url").value;
          commitChange();
        }
        ["sheet-cc-title", "sheet-cc-sub", "sheet-cc-desc", "sheet-cc-tags", "sheet-cc-url"].forEach(function (id) {
          $(id).addEventListener("input", sync);
        });
        $("sheet-cc-del").addEventListener("click", function () {
          recordUndoSnapshot();
          cp.cards.splice(cardIdx, 1);
          closeSheet();
          commitChange();
          showToast("Deleted card.", true);
        });
      }
    });
  }

  function openCollectionPageSettingsSheet(secKey) {
    var sec = state[secKey];
    if (!sec) return;

    var togglesHtml = "";
    if ("showStatsBar" in sec) {
      togglesHtml += '<label class="chk-inline"><input type="checkbox" id="ps-stats"' + (sec.showStatsBar !== false ? " checked" : "") + ' /><span>Display top summary counter strip</span></label>';
    }
    if ("autoSearchFallback" in sec) {
      togglesHtml += '<label class="chk-inline"><input type="checkbox" id="ps-fallback"' + (sec.autoSearchFallback !== false ? " checked" : "") + ' /><span>Smart ResearchGate / Scholar search link when URL is blank</span></label>';
    }
    if ("hideEmptySections" in sec) {
      togglesHtml += '<label class="chk-inline"><input type="checkbox" id="ps-hideempty"' + (sec.hideEmptySections ? " checked" : "") + ' /><span>Hide empty publication categories (e.g. Books when 0)</span></label>';
    }
    if ("showOngoingCount" in sec) {
      togglesHtml += '<label class="chk-inline"><input type="checkbox" id="ps-ongcnt"' + (sec.showOngoingCount !== false ? " checked" : "") + ' /><span>Show Ongoing Projects count badge</span></label>';
    }

    var ctaFields = "";
    if ("ctaTitle" in sec) {
      ctaFields =
        '<div style="border-top:1px solid var(--border);padding-top:12px;margin-top:4px;display:flex;flex-direction:column;gap:12px">' +
          '<div class="field"><label>Bottom Banner Heading</label><input class="inp" id="ps-cta-title" value="' + esc(sec.ctaTitle || "") + '" /></div>' +
          '<div class="field"><label>Bottom Banner Subtext</label><input class="inp" id="ps-cta-text" value="' + esc(sec.ctaText || "") + '" /></div>' +
          ("ctaBtnText" in sec
            ? '<div class="grid-2"><div class="field"><label>Button Text</label><input class="inp" id="ps-btn-txt" value="' + esc(sec.ctaBtnText || "") + '" /></div><div class="field"><label>Button Link</label><input class="inp" id="ps-btn-url" value="' + esc(sec.ctaBtnUrl || "") + '" /></div></div>'
            : '<div class="grid-2"><div class="field"><label>Primary Button</label><input class="inp" id="ps-b1-txt" value="' + esc(sec.btn1Text || "") + '" /></div><div class="field"><label>Secondary Button</label><input class="inp" id="ps-b2-txt" value="' + esc(sec.btn2Text || "") + '" /></div></div>') +
        '</div>';
    }

    openSheet({
      title: "Page Intro & Display Settings",
      subtitle: getViewMeta(secKey).title,
      bodyHtml:
        '<div class="field"><label>Eyebrow</label><input class="inp" id="ps-eyebrow" value="' + esc(sec.eyebrow || "") + '" /></div>' +
        '<div class="field"><label>Main Page Heading</label><input class="inp" id="ps-heading" value="' + esc(sec.heading || "") + '" /></div>' +
        '<div class="field"><label>Introduction Paragraph</label><textarea class="txt" id="ps-intro">' + esc(sec.intro || "") + '</textarea></div>' +
        (togglesHtml ? '<div style="display:flex;flex-direction:column;gap:8px">' + togglesHtml + '</div>' : "") +
        ctaFields,
      onMount: function () {
        function sync() {
          sec.eyebrow = $("ps-eyebrow").value;
          sec.heading = $("ps-heading").value;
          sec.intro = $("ps-intro").value;
          if ($("ps-stats")) sec.showStatsBar = $("ps-stats").checked;
          if ($("ps-fallback")) sec.autoSearchFallback = $("ps-fallback").checked;
          if ($("ps-hideempty")) sec.hideEmptySections = $("ps-hideempty").checked;
          if ($("ps-ongcnt")) sec.showOngoingCount = $("ps-ongcnt").checked;
          if ($("ps-cta-title")) sec.ctaTitle = $("ps-cta-title").value;
          if ($("ps-cta-text")) sec.ctaText = $("ps-cta-text").value;
          if ($("ps-btn-txt")) sec.ctaBtnText = $("ps-btn-txt").value;
          if ($("ps-btn-url")) sec.ctaBtnUrl = $("ps-btn-url").value;
          if ($("ps-b1-txt")) sec.btn1Text = $("ps-b1-txt").value;
          if ($("ps-b2-txt")) sec.btn2Text = $("ps-b2-txt").value;
          commitChange();
        }
        var inputs = $("sheet-body").querySelectorAll("input, textarea");
        for (var i = 0; i < inputs.length; i++) {
          inputs[i].addEventListener("input", sync);
          inputs[i].addEventListener("change", sync);
        }
      }
    });
  }

  /* ==========================================================================
     8. DIALOG MODALS (COMMAND PALETTE, ORCID SCANNER, SKILL LIBRARY, PERMS)
     ========================================================================== */
  function openDialog(opts) {
    var modal = $("dialog-modal");
    var title = $("dialog-title");
    var body = $("dialog-body");
    var foot = $("dialog-foot");
    if (!modal || !title || !body || !foot) return;

    title.textContent = opts.title || "Dialog";
    body.innerHTML = opts.bodyHtml || "";
    foot.innerHTML = opts.footHtml !== undefined ? opts.footHtml : '<button type="button" class="btn" data-dialog-close="1">Close</button>';
    modal.classList.add("open");
    if (typeof opts.onMount === "function") opts.onMount(body, foot);
  }

  function closeDialog() {
    var modal = $("dialog-modal");
    if (modal) modal.classList.remove("open");
  }

  /* ---------- 8.1 CTRL+K QUICK JUMP COMMAND PALETTE ---------- */
  function openCommandPalette() {
    var entries = [
      { type: "Action", label: "Publish Live Website to ngl.bau.edu.bd", sub: "Push latest HTML bundle", run: function () { triggerPublishLive(); } },
      { type: "Action", label: "+ Add New Current Student", sub: "Create profile card & crop portrait", run: function () { navigateTo("students"); createNewStudent(); } },
      { type: "Action", label: "+ Add New Publication by DOI", sub: "Auto-fill via Crossref", run: function () { navigateTo("publications"); createNewPub(); } },
      { type: "Action", label: "Scan Lab Head ORCID (0000-0002-7589-4403)", sub: "Discover & import recent papers", run: function () { openOrcidScannerModal(); } },
      { type: "View", label: "Overview", sub: "Operations", run: function () { navigateTo("overview"); } },
      { type: "View", label: "Lab Head Approval Queue (" + (state.pendingAlumni || []).length + ")", sub: "Operations", run: function () { navigateTo("approval"); } },
      { type: "View", label: "Form Applicants & Lab Head Analytics", sub: "Operations", run: function () { navigateTo("applicants"); } },
      { type: "Page", label: "Current Students", sub: "/forum/current-members", run: function () { navigateTo("students"); } },
      { type: "Page", label: "Alumni Directory", sub: "/forum/alumni", run: function () { navigateTo("alumni"); } },
      { type: "Page", label: "Publications", sub: "/forum/publications", run: function () { navigateTo("publications"); } },
      { type: "Page", label: "Funded Projects", sub: "/forum/projects", run: function () { navigateTo("projects"); } },
      { type: "Page", label: "Research Areas", sub: "/forum/research-areas", run: function () { navigateTo("researchAreas"); } },
      { type: "Page", label: "About Lab", sub: "/forum/about", run: function () { navigateTo("about"); } },
      { type: "Page", label: "Lab Head", sub: "/forum/lab-head", run: function () { navigateTo("labHead"); } },
      { type: "Page", label: "Join Us", sub: "/forum/join-us", run: function () { navigateTo("joinUs"); } },
      { type: "Page", label: "Contact Us", sub: "/forum/contact", run: function () { navigateTo("contact"); } },
      { type: "System", label: "BAU 1-Time Live Connector & Backups", sub: "System", run: function () { navigateTo("connector"); } }
    ];

    STUDENT_COHORTS.forEach(function (c) {
      (state.students[c.key] || []).forEach(function (p, idx) {
        if (!p.name) return;
        entries.push({
          type: "Student",
          label: p.name,
          sub: c.short,
          run: function () {
            filters.students = "all";
            searches.students = "";
            navigateTo("students");
            openPersonSheet("student", c.key, idx);
          }
        });
      });
    });

    ALUMNI_COHORTS.forEach(function (c) {
      (state.alumni[c.key] || []).forEach(function (p, idx) {
        if (!p.name) return;
        entries.push({
          type: "Alumni",
          label: p.name,
          sub: c.short,
          run: function () {
            filters.alumni = "all";
            searches.alumni = "";
            navigateTo("alumni");
            openPersonSheet("alumni", c.key, idx);
          }
        });
      });
    });

    PUB_CATEGORIES.forEach(function (c) {
      (state.publications[c.key] || []).forEach(function (p, idx) {
        if (!p.title) return;
        entries.push({
          type: "Paper",
          label: p.title,
          sub: (p.year || "") + " · " + c.short,
          run: function () {
            filters.publications = "all";
            searches.publications = "";
            navigateTo("publications");
            openPublicationSheet(c.key, idx);
          }
        });
      });
    });

    PROJECT_CATEGORIES.forEach(function (c) {
      (state.projects[c.key] || []).forEach(function (p, idx) {
        if (!p.title) return;
        entries.push({
          type: "Project",
          label: p.title,
          sub: c.short,
          run: function () {
            filters.projects = "all";
            searches.projects = "";
            navigateTo("projects");
            openProjectSheet(c.key, idx);
          }
        });
      });
    });

    openDialog({
      title: "Quick Jump",
      bodyHtml:
        '<input type="search" id="cmd-search-inp" class="inp" placeholder="Search pages, students, alumni, papers, or projects..." style="margin-bottom:12px" />' +
        '<div id="cmd-results-list" style="max-height:340px;overflow-y:auto;display:flex;flex-direction:column;gap:4px"></div>',
      footHtml: '<span style="font-size:12px;color:var(--text-muted);margin-right:auto">Press Enter to open top match</span><button type="button" class="btn" data-dialog-close="1">Close</button>',
      onMount: function () {
        var inp = $("cmd-search-inp");
        var listEl = $("cmd-results-list");
        var currentFiltered = entries.slice(0, 14);

        function draw(q) {
          var clean = String(q || "").toLowerCase().trim();
          currentFiltered = entries.filter(function (e) {
            return !clean || (e.label + " " + e.sub + " " + e.type).toLowerCase().indexOf(clean) !== -1;
          }).slice(0, 20);

          if (!currentFiltered.length) {
            listEl.innerHTML = '<div class="empty-box" style="padding:18px">No matching commands or records.</div>';
            return;
          }
          listEl.innerHTML = currentFiltered.map(function (e, i) {
            return (
              '<button type="button" class="btn" data-cmd-idx="' + i + '" style="justify-content:space-between;height:38px;padding:0 12px;text-align:left;gap:10px">' +
                '<span style="font-weight:600;overflow:hidden;text-overflow:ellipsis;min-width:0">' + esc(e.label) + '</span>' +
                '<span class="badge" style="flex-shrink:0">' + esc(e.type + " · " + e.sub) + '</span>' +
              '</button>'
            );
          }).join("");
        }

        draw("");
        setTimeout(function () { inp.focus(); }, 20);
        inp.addEventListener("input", function () { draw(inp.value); });
        inp.addEventListener("keydown", function (ev) {
          if (ev.key === "Enter" && currentFiltered[0]) {
            ev.preventDefault();
            var chosen = currentFiltered[0];
            closeDialog();
            chosen.run();
          }
        });
        listEl.addEventListener("click", function (ev) {
          var b = ev.target.closest("[data-cmd-idx]");
          if (!b) return;
          var item = currentFiltered[parseInt(b.getAttribute("data-cmd-idx"), 10)];
          if (item) {
            closeDialog();
            item.run();
          }
        });
      }
    });
  }

  /* ---------- 8.2 ORCID LIVE WORKS SCANNER MODAL ---------- */
  function openOrcidScannerModal() {
    var orcidId = state.labHead.orcidUrl || "0000-0002-7589-4403";
    openDialog({
      title: "Scan Lab Head ORCID Works",
      bodyHtml:
        '<div style="display:flex;gap:8px;margin-bottom:14px">' +
          '<input type="text" id="orcid-inp-id" class="inp" value="' + esc(orcidId) + '" placeholder="0000-0002-7589-4403" />' +
          '<button type="button" class="btn btn-primary" id="btn-run-orcid-scan">Scan ORCID</button>' +
        '</div>' +
        '<div id="orcid-scan-results"><div class="empty-box">Scanning OpenAlex &amp; ORCID Public Registry...</div></div>',
      footHtml:
        '<button type="button" class="btn" data-dialog-close="1">Cancel</button>' +
        '<button type="button" class="btn btn-primary" id="btn-import-orcid-sel" disabled>Import Selected Papers</button>',
      onMount: function () {
        var discovered = [];
        var resBox = $("orcid-scan-results");
        var impBtn = $("btn-import-orcid-sel");

        function runScan() {
          resBox.innerHTML = '<div class="empty-box">Fetching latest indexed publications...</div>';
          impBtn.disabled = true;
          Imp.scanOrcidWorks($("orcid-inp-id").value, state.publications).then(function (works) {
            discovered = works;
            if (!works.length) {
              resBox.innerHTML = '<div class="empty-box">No public works returned for this ORCID ID.</div>';
              return;
            }
            impBtn.disabled = false;
            resBox.innerHTML =
              '<div style="max-height:360px;overflow-y:auto;border:1px solid var(--border);border-radius:var(--radius-md)">' +
                '<table class="data-grid"><thead><tr><th style="width:34px"></th><th>Year</th><th>Title &amp; Venue</th><th>Category</th></tr></thead><tbody>' +
                works.map(function (w, i) {
                  return (
                    '<tr>' +
                      '<td><input type="checkbox" class="orcid-chk" data-idx="' + i + '"' + (!w.alreadyAdded ? " checked" : "") + ' /></td>' +
                      '<td class="tabular" style="font-weight:700">' + esc(w.year || "—") + '</td>' +
                      '<td>' +
                        '<div style="font-weight:600;font-size:12.5px">' + esc(w.title) + (w.alreadyAdded ? ' <span class="badge badge-ok">Already on site</span>' : "") + '</div>' +
                        '<div style="font-size:11.5px;color:var(--text-muted);font-style:italic">' + esc(w.venue || "") + '</div>' +
                      '</td>' +
                      '<td>' +
                        '<select class="sel orcid-cat-sel" data-idx="' + i + '" style="height:28px;padding:0 6px;font-size:11.5px;width:128px">' +
                          PUB_CATEGORIES.map(function (c) {
                            return '<option value="' + esc(c.key) + '"' + (w.category === c.key ? " selected" : "") + '>' + esc(c.short) + '</option>';
                          }).join("") +
                        '</select>' +
                      '</td>' +
                    '</tr>'
                  );
                }).join("") +
                '</tbody></table>' +
              '</div>';
          }).catch(function (err) {
            resBox.innerHTML = '<div class="empty-box" style="color:var(--err-text)">' + esc(err.message || "ORCID scan failed.") + '</div>';
          });
        }

        $("btn-run-orcid-scan").addEventListener("click", runScan);
        impBtn.addEventListener("click", function () {
          var chks = resBox.querySelectorAll(".orcid-chk:checked");
          if (!chks.length) { closeDialog(); return; }
          recordUndoSnapshot();
          var count = 0;
          for (var i = 0; i < chks.length; i++) {
            var idx = parseInt(chks[i].getAttribute("data-idx"), 10);
            var catSel = resBox.querySelector('.orcid-cat-sel[data-idx="' + idx + '"]');
            var w = discovered[idx];
            var cat = (catSel && catSel.value) || w.category || "intlJournals";
            var dup = (state.publications[cat] || []).some(function (ex) {
              return String(ex.title || "").trim().toLowerCase() === String(w.title || "").trim().toLowerCase();
            });
            if (!dup) {
              state.publications[cat].push({
                year: w.year || String(new Date().getFullYear()),
                title: w.title,
                authors: w.authors || "",
                venue: w.venue || "",
                url: w.url || ""
              });
              count++;
            }
          }
          sortAllPublicationsByYearDesc();
          closeDialog();
          navigateTo("publications");
          commitChange();
          showToast("Imported " + count + " publication(s) sorted year-wise.", true);
        });

        runScan();
      }
    });
  }

  /* ---------- 8.3 SKILL LIBRARY MANAGER MODAL ---------- */
  function openSkillLibraryModal() {
    openDialog({
      title: "Common Engineering & Co-Curricular Skill Library",
      bodyHtml:
        '<div style="font-size:12.5px;color:var(--text-secondary);margin-bottom:10px">Skills listed here appear as 1-click toggle chips inside every Current Student profile drawer.</div>' +
        '<div style="display:flex;gap:8px;margin-bottom:14px">' +
          '<input type="text" id="lib-new-skill" class="inp" placeholder="Add new common skill..." />' +
          '<button type="button" class="btn btn-primary" id="btn-lib-add">Add</button>' +
        '</div>' +
        '<div id="lib-chips-box" style="display:flex;flex-wrap:wrap;gap:7px"></div>',
      onMount: function () {
        var box = $("lib-chips-box");
        var inp = $("lib-new-skill");
        function draw() {
          box.innerHTML = (state.skillLibrary || []).map(function (sk, idx) {
            return (
              '<span class="badge" style="padding:5px 10px;font-size:12.5px;gap:7px">' +
                esc(sk) +
                '<button type="button" data-del-sk="' + idx + '" style="background:none;border:none;cursor:pointer;color:var(--err-text);font-weight:700;padding:0">&times;</button>' +
              '</span>'
            );
          }).join("");
        }
        draw();
        function add() {
          var v = String(inp.value || "").trim();
          if (!v) return;
          if (!state.skillLibrary.some(function (x) { return x.toLowerCase() === v.toLowerCase(); })) {
            state.skillLibrary.push(v);
            commitChange({ rerenderStage: false });
          }
          inp.value = "";
          draw();
        }
        $("btn-lib-add").addEventListener("click", add);
        inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); add(); } });
        box.addEventListener("click", function (e) {
          var b = e.target.closest("[data-del-sk]");
          if (!b) return;
          state.skillLibrary.splice(parseInt(b.getAttribute("data-del-sk"), 10), 1);
          commitChange({ rerenderStage: false });
          draw();
        });
      }
    });
  }

  /* ---------- 8.4 PUBLIC REPO TOKEN PERMISSION HELPER MODAL ---------- */
  function openPublicPermGuideModal(errMsg) {
    var pubRepo = Cloud.cloud.publicRepo || "nextgen-lab-admin";
    var privRepo = Cloud.cloud.repo || "nextgen-lab-data";
    openDialog({
      title: "Enable Public Live-Sync Repository on Your GitHub Key",
      bodyHtml:
        '<div style="padding:12px 14px;border-radius:var(--radius-md);background:var(--warn-bg);border:1px solid var(--warn-border);color:var(--warn-text);font-size:13px;margin-bottom:14px">' +
          esc(errMsg || ("Your Admin Key currently writes to '" + privRepo + "', and also needs write permission on '" + pubRepo + "' to publish live-pages.json.")) +
        '</div>' +
        '<ol style="margin:0;padding-left:20px;line-height:1.75;font-size:13px;color:var(--text-primary)">' +
          '<li>Open <strong>GitHub &rarr; Settings &rarr; Developer settings &rarr; Fine-grained tokens</strong>.</li>' +
          '<li>Click your existing NextGen Lab token &rarr; under <strong>Repository access</strong>, make sure <strong>both</strong> <code>' + esc(privRepo) + '</code> and <code>' + esc(pubRepo) + '</code> are selected.</li>' +
          '<li>Verify <strong>Repository permissions &rarr; Contents: Read and write</strong> is saved, then click <strong>Publish Live</strong> again.</li>' +
        '</ol>',
      footHtml:
        '<button type="button" class="btn" data-act="download-live-bundle">Download live-pages.json Manually</button>' +
        '<button type="button" class="btn btn-primary" data-dialog-close="1">Got It</button>'
    });
  }

  /* ==========================================================================
     9. RECORD CREATION, PUBLISH & APPLICANT ONBOARDING ACTIONS
     ========================================================================== */
  function createNewStudent() {
    var targetCoh = filters.students !== "all" ? filters.students : "ug3";
    state.students[targetCoh].push({
      name: "New Student",
      roleBadge: "",
      email: "",
      photo: "",
      skills: "",
      rgUrl: "",
      scholarUrl: ""
    });
    commitChange();
    openPersonSheet("student", targetCoh, state.students[targetCoh].length - 1);
  }

  function createNewAlumni() {
    var targetCoh = filters.alumni !== "all" ? filters.alumni : "ms";
    state.alumni[targetCoh].push({
      name: "New Graduate",
      email: "",
      photo: "",
      rgUrl: "",
      scholarUrl: ""
    });
    commitChange();
    openPersonSheet("alumni", targetCoh, state.alumni[targetCoh].length - 1);
  }

  function createNewPub() {
    var targetCat = filters.publications !== "all" ? filters.publications : "intlJournals";
    var newEntry = {
      year: String(new Date().getFullYear()),
      title: "New Research Publication",
      authors: "",
      venue: "",
      url: ""
    };
    state.publications[targetCat].unshift(newEntry);
    sortAllPublicationsByYearDesc();
    var idx = state.publications[targetCat].indexOf(newEntry);
    commitChange();
    openPublicationSheet(targetCat, idx >= 0 ? idx : 0);
  }

  function quickAddPublicationsByDoi() {
    var inp = $("pub-quick-doi-inp");
    var catSel = $("pub-quick-cat-sel");
    if (!inp || pubQuickAdding) return;
    var raw = String(inp.value || "").trim();
    var dois = Imp.extractAllDois(raw);
    if (!dois.length) {
      showToast("Paste at least one valid DOI (e.g., 10.1016/j.atech.2025.100773).");
      inp.focus();
      return;
    }
    var catOverride = (catSel && catSel.value !== "auto") ? catSel.value : "";
    pubQuickAdding = true;
    var btn = $("btn-pub-quick-doi");
    if (btn) {
      btn.disabled = true;
      btn.textContent = "Fetching " + dois.length + " DOI(s)...";
    }

    Promise.all(dois.map(function (d) {
      return Imp.fetchPaperByDoi(d).then(function (paper) {
        return { ok: true, paper: paper };
      }).catch(function (err) {
        return { ok: false, doi: d, error: (err && err.message) || "Failed" };
      });
    })).then(function (results) {
      pubQuickAdding = false;
      var added = 0;
      var skippedDup = 0;
      var failed = 0;
      var hasGood = results.some(function (r) { return r.ok; });
      if (hasGood) recordUndoSnapshot();

      results.forEach(function (r) {
        if (!r.ok) { failed++; return; }
        var p = r.paper;
        if (findExistingPublicationDuplicate(p.title, p.url)) {
          skippedDup++;
          return;
        }
        var targetCat = catOverride || p.category || "intlJournals";
        if (!state.publications[targetCat]) targetCat = "intlJournals";
        state.publications[targetCat].unshift({
          year: p.year || String(new Date().getFullYear()),
          title: p.title || "",
          authors: p.authors || "",
          venue: p.venue || "",
          url: p.url || ""
        });
        added++;
      });

      if (added > 0) {
        sortAllPublicationsByYearDesc();
        commitChange();
      } else {
        renderStage();
      }

      var msgParts = [];
      if (added) msgParts.push("Added " + added + " paper(s) sorted year-wise");
      if (skippedDup) msgParts.push(skippedDup + " already listed");
      if (failed) msgParts.push(failed + " DOI not found");
      showToast(msgParts.join(" · ") + ".", added > 0);
    });
  }

  function quickAddProjectBySmartLine() {
    var inp = $("proj-quick-parse-inp");
    var catSel = $("proj-quick-cat-sel");
    if (!inp) return;
    var raw = String(inp.value || "").trim();
    if (!raw) {
      showToast("Paste a project title or grant line first.");
      inp.focus();
      return;
    }
    var parsed = Imp.parseSmartProjectText(raw);
    if (!parsed || !parsed.title) {
      showToast("Could not parse project title.");
      return;
    }
    recordUndoSnapshot();
    var targetCat = (catSel && catSel.value) || (filters.projects !== "all" ? filters.projects : "ongoing");
    if (targetCat === "completed" && /present/i.test(parsed.date || "")) {
      parsed.date = parsed.date.replace(/present/i, String(new Date().getFullYear()));
    }
    state.projects[targetCat].unshift(parsed);
    commitChange();
    showToast("Added project to " + (targetCat === "ongoing" ? "Ongoing Projects" : "Recently Completed") + ".", true);
  }

  function createNewProject() {
    var targetCat = filters.projects !== "all" ? filters.projects : "ongoing";
    state.projects[targetCat].unshift({
      title: "New Funded Research Project",
      role: "Principal Investigator",
      date: new Date().getFullYear() + " \u2013 Present",
      funder: Imp.COMMON_FUNDERS[0],
      grantNo: ""
    });
    commitChange();
    openProjectSheet(targetCat, 0);
  }

  function launchApplicantCropper(aIdx, afterDone) {
    var appObj = loadedApplicants[aIdx];
    if (!appObj) return;
    var uKey = applicantUniqueKey(appObj);
    var prevOverride = applicantPhotoOverrides[uKey] || (state.applicantPortraits && state.applicantPortraits[uKey]) || "";
    var cropOpts = {
      personName: appObj.name || "applicant",
      width: 240,
      height: 240,
      onComplete: function (cdnUrl) {
        applicantPhotoOverrides[uKey] = cdnUrl;
        if (!state.applicantPortraits || typeof state.applicantPortraits !== "object") state.applicantPortraits = {};
        state.applicantPortraits[uKey] = cdnUrl;
        /* Also update matching student record if already imported */
        var nmLow = String(appObj.name || "").trim().toLowerCase();
        var emLow = String(appObj.email || "").trim().toLowerCase();
        var replacedPhotos = prevOverride && prevOverride !== cdnUrl ? [prevOverride] : [];
        STUDENT_COHORTS.forEach(function (c) {
          (state.students[c.key] || []).forEach(function (stu) {
            if (!stu) return;
            if ((emLow && String(stu.email || "").trim().toLowerCase() === emLow) ||
                (nmLow && String(stu.name || "").trim().toLowerCase() === nmLow)) {
              if (stu.photo && stu.photo !== cdnUrl) replacedPhotos.push(stu.photo);
              stu.photo = cdnUrl;
            }
          });
        });
        commitChange();
        replacedPhotos.forEach(maybeDeleteUnreferencedPhoto);
        showToast("Applicant 240x240 portrait saved.");
        if (typeof afterDone === "function") afterDone(cdnUrl);
      }
    };
    var fullCached = appObj.photoDriveId && applicantFullDriveCache[appObj.photoDriveId];
    var thumbCached = appObj.photoDriveId && applicantDriveThumbCache[appObj.photoDriveId];
    if (fullCached) {
      Cropper.openFromImageSource(fullCached, cropOpts);
    } else if (appObj.photoDriveId && state.googleSheetApiUrl) {
      showToast("Loading full-resolution portrait from Google Drive...");
      Imp.fetchGoogleDrivePhotoDataUri(state.googleSheetApiUrl, state.googleSheetApiKey, appObj.photoDriveId, false)
        .then(function (dataUri) {
          cacheAndApplyDriveThumb(appObj.photoDriveId, dataUri, true);
          Cropper.openFromImageSource(dataUri, cropOpts);
        })
        .catch(function () {
          if (thumbCached) Cropper.openFromImageSource(thumbCached, cropOpts);
          else Cropper.openFilePicker(cropOpts);
        });
    } else if (thumbCached) {
      Cropper.openFromImageSource(thumbCached, cropOpts);
    } else {
      Cropper.openFilePicker(cropOpts);
    }
  }

  function resolveAutoPortraitForApplicant(app) {
    var uKey = applicantUniqueKey(app);
    if (applicantPhotoOverrides[uKey] && photoUrlBelongsToPerson(applicantPhotoOverrides[uKey], app.name)) {
      return Promise.resolve(applicantPhotoOverrides[uKey]);
    }
    if (state.applicantPortraits && state.applicantPortraits[uKey] && photoUrlBelongsToPerson(state.applicantPortraits[uKey], app.name)) {
      return Promise.resolve(state.applicantPortraits[uKey]);
    }
    var fullCached = app.photoDriveId && applicantFullDriveCache[app.photoDriveId];
    var thumbCached = app.photoDriveId && applicantDriveThumbCache[app.photoDriveId];
    if (fullCached) {
      return Cropper.autoConvertAndHostPortrait(fullCached, app.name)
        .then(function (res) { applicantPhotoOverrides[uKey] = res.url; return res.url; })
        .catch(function () { return ""; });
    }
    if (app.photoDriveId && state.googleSheetApiUrl) {
      return Imp.fetchGoogleDrivePhotoDataUri(state.googleSheetApiUrl, state.googleSheetApiKey, app.photoDriveId, false)
        .then(function (dataUri) {
          cacheAndApplyDriveThumb(app.photoDriveId, dataUri, true);
          return Cropper.autoConvertAndHostPortrait(dataUri, app.name);
        })
        .then(function (res) {
          applicantPhotoOverrides[uKey] = res.url;
          return res.url;
        })
        .catch(function () {
          if (thumbCached) {
            return Cropper.autoConvertAndHostPortrait(thumbCached, app.name)
              .then(function (res2) { applicantPhotoOverrides[uKey] = res2.url; return res2.url; })
              .catch(function () { return ""; });
          }
          return "";
        });
    }
    if (thumbCached) {
      return Cropper.autoConvertAndHostPortrait(thumbCached, app.name)
        .then(function (res) { applicantPhotoOverrides[uKey] = res.url; return res.url; })
        .catch(function () { return ""; });
    }
    return Promise.resolve("");
  }

  function importApplicantIndices(indices, forcedCohort) {
    if (!indices.length) return Promise.resolve(0);
    var validIndices = indices.filter(function (idx) {
      var a = loadedApplicants[idx];
      return a && !isPersonInLabOrAlumni(a);
    });

    if (!validIndices.length) {
      showToast("Selected student(s) are already in Current Students or Alumni.");
      return Promise.resolve(0);
    }

    recordUndoSnapshot();
    var hasDrivePhotos = validIndices.some(function (idx) {
      var a = loadedApplicants[idx];
      var uKey = applicantUniqueKey(a);
      return !(applicantPhotoOverrides[uKey] && photoUrlBelongsToPerson(applicantPhotoOverrides[uKey], a.name)) &&
             a && a.photoDriveId && state.googleSheetApiUrl;
    });
    if (hasDrivePhotos) {
      showToast("Converting Drive portrait(s) to 240x240 & onboarding...");
    }

    return Promise.all(validIndices.map(function (idx) {
      return resolveAutoPortraitForApplicant(loadedApplicants[idx]).then(function (photoUrl) {
        return { idx: idx, photoUrl: photoUrl };
      });
    })).then(function (resolved) {
      var importedCnt = 0;
      var overrideCoh = (forcedCohort && forcedCohort !== "auto" && state.students[forcedCohort]) ? forcedCohort : "";
      if (!Array.isArray(state.selectedApplicantsHistory)) state.selectedApplicantsHistory = [];
      var todayStr = new Date().toISOString().slice(0, 10);

      resolved.forEach(function (item) {
        var idx = item.idx;
        var a = loadedApplicants[idx];
        if (!a || isPersonInLabOrAlumni(a)) return;
        var uKey = applicantUniqueKey(a);
        var coh = overrideCoh || applicantTargetOverrides[uKey] || a.suggestedCohort || "ug3";
        if (!state.students[coh]) coh = "ug3";

        Gen.splitTags(a.cleanedSkills).forEach(function (sk) {
          if (!state.skillLibrary.some(function (x) { return x.toLowerCase() === sk.toLowerCase(); })) {
            state.skillLibrary.push(sk);
          }
        });

        state.students[coh].push({
          name: a.name || "",
          roleBadge: "",
          email: a.email || "",
          photo: item.photoUrl || "",
          skills: a.cleanedSkills || "",
          rgUrl: a.rgUrl || "",
          scholarUrl: a.scholarUrl || ""
        });

        if (item.photoUrl) {
          if (!state.applicantPortraits || typeof state.applicantPortraits !== "object") state.applicantPortraits = {};
          state.applicantPortraits[uKey] = item.photoUrl;
        }
        if (state.importedApplicants.indexOf(uKey) === -1) {
          state.importedApplicants.push(uKey);
        }

        /* Save permanent selection history in lab-data.json while keeping Google Form & Google Sheet untouched as master backup */
        var emLow = String(a.email || "").trim().toLowerCase();
        var nmLow = String(a.name || "").trim().toLowerCase();
        var alreadyHist = state.selectedApplicantsHistory.some(function (h) {
          return (emLow && String(h.email || "").trim().toLowerCase() === emLow) ||
                 (nmLow && String(h.name || "").trim().toLowerCase() === nmLow);
        });
        if (!alreadyHist) {
          state.selectedApplicantsHistory.unshift({
            name: a.name || "",
            email: a.email || "",
            phone: a.phone || "",
            studentId: a.studentId || "",
            regNo: a.regNo || "",
            track: a.track || "",
            levelSemester: a.levelSemester || "",
            cgpa: a.numericCgpa != null ? a.numericCgpa.toFixed(2) : (a.cgpa || ""),
            researchInterest: a.researchInterest || "",
            skills: a.cleanedSkills || a.skills || "",
            cohortKey: coh,
            selectedAt: todayStr,
            photo: item.photoUrl || "",
            photoDriveId: a.photoDriveId || ""
          });
        }

        /* Remove from archived if previously archived */
        var archPos = (state.archivedApplicants || []).indexOf(uKey);
        if (archPos !== -1) state.archivedApplicants.splice(archPos, 1);
        importedCnt++;
      });

      clearBulkSelection();
      commitChange();
      showToast("Added " + importedCnt + " student(s) to Current Students (Google Sheet backup preserved).", true);
      return importedCnt;
    });
  }

  function toggleArchiveApplicant(idx) {
    var a = loadedApplicants[idx];
    if (!a) return;
    recordUndoSnapshot();
    if (!Array.isArray(state.archivedApplicants)) state.archivedApplicants = [];
    var uKey = applicantUniqueKey(a);
    var pos = state.archivedApplicants.indexOf(uKey);
    if (pos >= 0) {
      state.archivedApplicants.splice(pos, 1);
      commitChange();
      showToast("Restored " + a.name + " to active applicants.", true);
    } else {
      state.archivedApplicants.push(uKey);
      commitChange();
      showToast("Archived " + a.name + ".", true);
    }
  }

  function bulkArchiveApplicants(indices) {
    var targets = indices.filter(function (idx) {
      var a = loadedApplicants[idx];
      return a && !isApplicantImported(a) && !isApplicantArchived(a);
    });
    if (!targets.length) {
      clearBulkSelection();
      renderStage();
      return;
    }
    recordUndoSnapshot();
    if (!Array.isArray(state.archivedApplicants)) state.archivedApplicants = [];
    targets.forEach(function (idx) {
      var uKey = applicantUniqueKey(loadedApplicants[idx]);
      if (state.archivedApplicants.indexOf(uKey) === -1) {
        state.archivedApplicants.push(uKey);
      }
    });
    clearBulkSelection();
    commitChange();
    showToast("Archived " + targets.length + " unselected applicant(s).", true);
  }

  function triggerPublishLive() {
    if (!Cloud.isConnected()) {
      openAuthGateForReconnect();
      showToast("Sign in with your GitHub Admin Key to publish live.");
      return;
    }
    updatePublishIndicator();
    Cloud.publishLiveWebsite(state).then(function () {
      updatePublishIndicator();
      renderStage();
      showToast("Published all pages live to ngl.bau.edu.bd!");
    }).catch(function (err) {
      updatePublishIndicator();
      if (err && err.needsPublicPerm) {
        openPublicPermGuideModal(err.message);
      } else {
        showToast("Publish failed: " + ((err && err.message) || "Network error"));
      }
    });
  }

  /* ==========================================================================
     10. DEEP DATA-BINDING & EVENT DELEGATION
     ========================================================================== */
  function setByPath(obj, pathStr, val) {
    var parts = pathStr.split(".");
    var cur = obj;
    for (var i = 0; i < parts.length - 1; i++) {
      var k = /^\d+$/.test(parts[i]) ? parseInt(parts[i], 10) : parts[i];
      if (cur[k] == null) return;
      cur = cur[k];
    }
    var last = /^\d+$/.test(parts[parts.length - 1]) ? parseInt(parts[parts.length - 1], 10) : parts[parts.length - 1];
    cur[last] = val;
  }

  function openAuthGateForReconnect() {
    var cancelBtn = $("btn-auth-cancel");
    if (cancelBtn) cancelBtn.style.display = "inline-flex";
    var gate = $("auth-gate");
    if (gate) gate.style.display = "flex";
    document.body.classList.add("is-locked");
  }

  function unlockStudio() {
    document.body.classList.remove("is-locked");
    var gate = $("auth-gate");
    if (gate) gate.style.display = "none";
    renderRail();
    updateHeaderBar();
    updatePublishIndicator();
    renderStage();
    maybeAutoFetchGoogleSheet(false);
  }

  function bindGlobalEvents() {
    /* 1. Auth Gate Events */
    var authForm = $("auth-form");
    var tokInp = $("gh-token");
    var tokBtn = $("btn-toggle-tok");
    var advBtn = $("btn-toggle-adv");
    var advBox = $("auth-adv");
    var errBox = $("auth-error");
    var subBtn = $("btn-auth-submit");
    var offBtn = $("btn-work-offline");
    var cancelAuthBtn = $("btn-auth-cancel");

    if (tokBtn && tokInp) {
      tokBtn.addEventListener("click", function () {
        var isPw = tokInp.type === "password";
        tokInp.type = isPw ? "text" : "password";
        tokBtn.textContent = isPw ? "Hide" : "Show";
      });
    }

    if (advBtn && advBox) {
      advBtn.addEventListener("click", function () {
        advBox.classList.toggle("open");
      });
    }

    if (offBtn && isLocalEnvironment()) {
      offBtn.style.display = "inline-flex";
      offBtn.addEventListener("click", function () {
        unlockStudio();
        updateCloudStatusUI(Cloud.cloud);
      });
    }

    if (cancelAuthBtn) {
      cancelAuthBtn.addEventListener("click", function () {
        document.body.classList.remove("is-locked");
        var gate = $("auth-gate");
        if (gate) gate.style.display = "none";
      });
    }

    if (authForm) {
      authForm.addEventListener("submit", function (e) {
        e.preventDefault();
        if (errBox) errBox.style.display = "none";
        subBtn.disabled = true;
        subBtn.textContent = "Connecting...";

        Cloud.connect({
          owner: $("gh-owner").value,
          repo: $("gh-repo").value,
          publicRepo: $("gh-pub-repo").value,
          token: tokInp.value,
          remember: $("gh-remember").checked
        }).then(function (res) {
          subBtn.disabled = false;
          subBtn.textContent = "Sign In";
          state = res.state;
          unlockStudio();
          if (res.recoveredLocal) {
            Cloud.pushPrivateState(state, "Recovered Unsaved Edits", { auto: true });
            showToast("Recovered newer local edits & synced to GitHub Cloud.");
          } else {
            showToast("Connected to NextGen Lab Cloud.");
          }
        }).catch(function (err) {
          subBtn.disabled = false;
          subBtn.textContent = "Sign In";
          if (errBox) {
            errBox.textContent = (err && err.message) || "Authentication failed.";
            errBox.style.display = "block";
          }
        });
      });
    }

    /* 2. Sidebar, Resize & Header Controls */
    $("btn-toggle-rail").addEventListener("click", function () {
      if (window.innerWidth <= 1024) {
        document.body.classList.toggle("mob-nav-open");
      } else {
        document.body.classList.remove("mob-nav-open");
        document.body.classList.toggle("rail-collapsed");
        setTimeout(applyPreviewScale, 220);
      }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 1024 && document.body.classList.contains("mob-nav-open")) {
        document.body.classList.remove("mob-nav-open");
      }
    });
    $("btn-close-mob").addEventListener("click", function () { document.body.classList.remove("mob-nav-open"); });
    $("mob-backdrop").addEventListener("click", function () { document.body.classList.remove("mob-nav-open"); });

    $("btn-sign-out").addEventListener("click", function () {
      Cloud.flushAutoSaveNow(state, getViewMeta(activeView).title);
      Cloud.signOut();
      closeSheet();
      closeDialog();
      clearBulkSelection();
      $("gh-token").value = "";
      if ($("btn-auth-cancel")) $("btn-auth-cancel").style.display = "none";
      var gate = $("auth-gate");
      if (gate) gate.style.display = "flex";
      document.body.classList.add("is-locked");
    });

    $("btn-open-cmd").addEventListener("click", openCommandPalette);

    $("view-mode-group").addEventListener("click", function (e) {
      var b = e.target.closest("[data-mode]");
      if (!b) return;
      viewMode = b.getAttribute("data-mode");
      updateHeaderBar();
      if (viewMode !== "editor") renderPreviewPane();
    });

    $("btn-cloud-chip").addEventListener("click", function () {
      if (!Cloud.isConnected()) {
        openAuthGateForReconnect();
        return;
      }
      Cloud.pushPrivateState(state, getViewMeta(activeView).title, { auto: false })
        .then(function () { showToast("Saved to private GitHub database."); })
        .catch(function (err) { showToast("Cloud sync error: " + (err.message || "Retry")); });
    });

    $("btn-publish-live").addEventListener("click", triggerPublishLive);

    $("btn-bulk-clear").addEventListener("click", function () {
      clearBulkSelection();
      renderStage();
    });

    $("btn-sheet-close").addEventListener("click", closeSheet);
    $("sheet-backdrop").addEventListener("click", function (e) {
      if (e.target === $("sheet-backdrop") || e.target.closest("[data-sheet-close]")) closeSheet();
    });

    $("btn-dialog-close").addEventListener("click", closeDialog);
    $("dialog-modal").addEventListener("click", function (e) {
      if (e.target === $("dialog-modal") || e.target.closest("[data-dialog-close]")) closeDialog();
    });

    $("btn-toast-undo").addEventListener("click", function () {
      if (!undoSnapshot) return;
      state = Cloud.clone(undoSnapshot);
      undoSnapshot = null;
      $("toast").classList.remove("show");
      commitChange();
      showToast("Last change undone.");
    });

    var toastCloseBtn = $("btn-toast-close");
    if (toastCloseBtn) {
      toastCloseBtn.addEventListener("click", function () {
        clearTimeout(toastTimer);
        $("toast").classList.remove("show");
      });
    }

    /* 3. Keyboard Shortcuts (Ctrl+K & Escape) + Lifecycle Flush */
    document.addEventListener("keydown", function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        if (document.body.classList.contains("is-locked")) return;
        e.preventDefault();
        openCommandPalette();
      } else if (e.key === "Enter") {
        if (e.target && e.target.id === "pub-quick-doi-inp") {
          e.preventDefault();
          quickAddPublicationsByDoi();
        } else if (e.target && e.target.id === "proj-quick-parse-inp") {
          e.preventDefault();
          quickAddProjectBySmartLine();
        }
      } else if (e.key === "Escape") {
        if ($("cropper-modal").classList.contains("open")) Cropper.closeModal();
        else if ($("dialog-modal").classList.contains("open")) closeDialog();
        else if ($("sheet-backdrop").classList.contains("open")) closeSheet();
      }
    });

    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "hidden") {
        Cloud.flushAutoSaveNow(state, getViewMeta(activeView).title);
      }
    });

    /* 4. Delegated Clicks Across Rail, Stage, Preview, Dock & Modals */
    document.addEventListener("click", function (e) {
      var navEl = e.target.closest("[data-nav]");
      if (navEl) {
        navigateTo(navEl.getAttribute("data-nav"));
        return;
      }

      if (e.target.closest("#btn-add-custom-page")) {
        var newId = "page-" + Date.now().toString(36);
        state.customPages.push({
          id: newId,
          navTitle: "New Sub-Menu",
          route: "",
          eyebrow: "NEXTGEN LAB",
          heading: "New Lab Section",
          intro: "Add details for this custom BAU sub-menu page.",
          sectionHeading: "Highlights",
          showCta: true,
          ctaTitle: "Learn more about our work",
          ctaText: "Explore our active research projects and publications.",
          ctaBtnText: "Contact Us \u2192",
          ctaBtnUrl: "/forum/contact",
          cards: [
            { title: "Example Card", subtitle: "OVERVIEW", description: "Edit or replace this card.", tags: "Smart Agriculture", linkUrl: "" }
          ]
        });
        commitChange({ rerenderStage: false });
        navigateTo("custom:" + newId);
        return;
      }

      var fPill = e.target.closest("[data-filter-scope]");
      if (fPill) {
        var sc = fPill.getAttribute("data-filter-scope");
        filters[sc] = fPill.getAttribute("data-filter-key");
        clearBulkSelection();
        renderStage();
        return;
      }

      var pDev = e.target.closest("[data-prev-dev]");
      if (pDev) {
        previewDevice = pDev.getAttribute("data-prev-dev");
        renderPreviewPane();
        return;
      }

      var bulkBtn = e.target.closest("[data-bulk]");
      if (bulkBtn) {
        var bType = bulkBtn.getAttribute("data-bulk");
        if (bType === "stu-move") bulkMoveStudents(bulkBtn.getAttribute("data-to"));
        else if (bType === "stu-graduate") bulkSendStudentsToApproval(bulkBtn.getAttribute("data-target"));
        else if (bType === "stu-delete") bulkDeleteStudents();
        else if (bType === "app-import") {
          var bulkCohEl = $("bulk-app-cohort-sel");
          var chosenCoh = (bulkCohEl && bulkCohEl.value) || applicantBulkCohort || "auto";
          var appIdxs = getSelectedKeys()
            .filter(function (k) { return k.indexOf("app:") === 0; })
            .map(function (k) { return parseInt(k.split(":")[1], 10); });
          importApplicantIndices(appIdxs, chosenCoh);
        } else if (bType === "app-archive") {
          var archIdxs = getSelectedKeys()
            .filter(function (k) { return k.indexOf("app:") === 0; })
            .map(function (k) { return parseInt(k.split(":")[1], 10); });
          bulkArchiveApplicants(archIdxs);
        }
        return;
      }

      var actEl = e.target.closest("[data-act]");
      if (!actEl) return;
      var act = actEl.getAttribute("data-act");

      if (act === "open-page-mode") {
        navigateTo(actEl.getAttribute("data-page"), { forceMode: actEl.getAttribute("data-mode") });
      } else if (act === "copy-connector") {
        var pk = actEl.getAttribute("data-page");
        copyToClipboard(Gen.buildBauConnectorSnippet(state, pk, Cloud.getPublicBaseUrl()), "Copied 1-Time BAU Live Connector (" + getViewMeta(pk).title + ").");
      } else if (act === "copy-static-html") {
        var pk2 = actEl.getAttribute("data-page");
        copyToClipboard(Gen.generatePageHtml(state, pk2), "Copied static single-line HTML.");
      } else if (act === "quick-add-student") {
        navigateTo("students");
        createNewStudent();
      } else if (act === "quick-add-paper") {
        navigateTo("publications");
        createNewPub();
      } else if (act === "add-student") {
        createNewStudent();
      } else if (act === "edit-student") {
        openPersonSheet("student", actEl.getAttribute("data-cohort"), parseInt(actEl.getAttribute("data-idx"), 10));
      } else if (act === "add-alumni") {
        createNewAlumni();
      } else if (act === "edit-alumni") {
        openPersonSheet("alumni", actEl.getAttribute("data-cohort"), parseInt(actEl.getAttribute("data-idx"), 10));
      } else if (act === "add-pub") {
        createNewPub();
      } else if (act === "pub-quick-doi-add") {
        quickAddPublicationsByDoi();
      } else if (act === "proj-quick-parse-add") {
        quickAddProjectBySmartLine();
      } else if (act === "edit-pub") {
        openPublicationSheet(actEl.getAttribute("data-cat"), parseInt(actEl.getAttribute("data-idx"), 10));
      } else if (act === "sort-pubs-year") {
        recordUndoSnapshot();
        sortAllPublicationsByYearDesc();
        commitChange();
        showToast("Sorted all publications year-wise (newest first).", true);
      } else if (act === "scan-orcid") {
        openOrcidScannerModal();
      } else if (act === "add-project") {
        createNewProject();
      } else if (act === "edit-project") {
        openProjectSheet(actEl.getAttribute("data-cat"), parseInt(actEl.getAttribute("data-idx"), 10));
      } else if (act === "toggle-project-status") {
        recordUndoSnapshot();
        var curCat = actEl.getAttribute("data-cat");
        var pIdx = parseInt(actEl.getAttribute("data-idx"), 10);
        var nextCat = curCat === "ongoing" ? "completed" : "ongoing";
        var movedProj = state.projects[curCat].splice(pIdx, 1)[0];
        if (nextCat === "completed" && /present/i.test(movedProj.date || "")) {
          movedProj.date = movedProj.date.replace(/present/i, String(new Date().getFullYear()));
        } else if (nextCat === "ongoing" && /\b(20\d{2})\s*[\u2013\u2014\-]\s*(20\d{2})\s*$/.test(movedProj.date || "")) {
          movedProj.date = movedProj.date.replace(/\s*[\u2013\u2014\-]\s*20\d{2}\s*$/, " \u2013 Present");
        }
        state.projects[nextCat].unshift(movedProj);
        commitChange();
        showToast(nextCat === "completed" ? "Moved project to Recently Completed." : "Reopened project to Ongoing.", true);
      } else if (act === "add-area") {
        state.researchAreas.areas.push({
          iconKey: "cpu",
          title: "New Research Domain",
          description: "Describe the engineering focus and objectives of this area.",
          topics: "Smart Sensors, Modelling"
        });
        commitChange();
        openResearchAreaSheet(state.researchAreas.areas.length - 1);
      } else if (act === "edit-area") {
        openResearchAreaSheet(parseInt(actEl.getAttribute("data-idx"), 10));
      } else if (act === "move-item") {
        var col = actEl.getAttribute("data-col");
        var sub = actEl.getAttribute("data-sub");
        var idx = parseInt(actEl.getAttribute("data-idx"), 10);
        var dir = parseInt(actEl.getAttribute("data-dir"), 10);
        var arr = state[col] && state[col][sub];
        if (!arr || idx + dir < 0 || idx + dir >= arr.length) return;
        var tmp = arr[idx];
        arr[idx] = arr[idx + dir];
        arr[idx + dir] = tmp;
        commitChange();
      } else if (act === "open-skill-library") {
        openSkillLibraryModal();
      } else if (act === "open-page-settings") {
        openCollectionPageSettingsSheet(actEl.getAttribute("data-section"));
      } else if (act === "crop-labhead-photo") {
        Cropper.openFilePicker({
          personName: state.labHead.name || "lab-head",
          width: 440,
          height: 520,
          onComplete: function (url) {
            state.labHead.photoUrl = url;
            commitChange();
            showToast("Updated Lab Head portrait.");
          }
        });
      } else if (act === "add-edu-row") {
        state.labHead.education.push({ year: "2025", degree: "Degree Title", institution: "University" });
        commitChange();
      } else if (act === "add-honour-row") {
        state.labHead.honours.push({ title: "Member / Award", detail: "Organization" });
        commitChange();
      } else if (act === "remove-list-row") {
        recordUndoSnapshot();
        var lp = actEl.getAttribute("data-list").split(".");
        var targetArr = state[lp[0]][lp[1]];
        targetArr.splice(parseInt(actEl.getAttribute("data-idx"), 10), 1);
        commitChange();
        showToast("Removed row.", true);
      } else if (act === "add-custom-card") {
        var cpi = parseInt(actEl.getAttribute("data-pidx"), 10);
        state.customPages[cpi].cards.push({ title: "New Card", subtitle: "", description: "", tags: "", linkUrl: "" });
        commitChange();
        openCustomCardSheet(cpi, state.customPages[cpi].cards.length - 1);
      } else if (act === "edit-custom-card") {
        openCustomCardSheet(parseInt(actEl.getAttribute("data-pidx"), 10), parseInt(actEl.getAttribute("data-idx"), 10));
      } else if (act === "delete-custom-page") {
        var delIdx = parseInt(actEl.getAttribute("data-pidx"), 10);
        var cpName = state.customPages[delIdx] && state.customPages[delIdx].navTitle;
        if (!confirm("Delete custom sub-menu page '" + cpName + "'?")) return;
        recordUndoSnapshot();
        state.customPages.splice(delIdx, 1);
        navigateTo("overview");
        commitChange();
        showToast("Deleted custom page.", true);
      } else if (act === "pa-approve") {
        recordUndoSnapshot();
        var paIdx = parseInt(actEl.getAttribute("data-idx"), 10);
        var pa = state.pendingAlumni.splice(paIdx, 1)[0];
        var tCoh = pa.targetCohort || "bsc";
        if (!state.alumni[tCoh]) tCoh = "bsc";
        state.alumni[tCoh].unshift({
          name: pa.name,
          email: pa.email || "",
          photo: pa.photo || "",
          rgUrl: pa.rgUrl || "",
          scholarUrl: pa.scholarUrl || ""
        });
        commitChange();
        showToast("Approved " + pa.name + " to " + cohortLabel(ALUMNI_COHORTS, tCoh) + " Alumni.", true);
      } else if (act === "pa-approve-all") {
        if (!state.pendingAlumni.length) return;
        recordUndoSnapshot();
        var nAll = state.pendingAlumni.length;
        state.pendingAlumni.forEach(function (paItem) {
          var tc = paItem.targetCohort || "bsc";
          if (!state.alumni[tc]) tc = "bsc";
          state.alumni[tc].unshift({
            name: paItem.name,
            email: paItem.email || "",
            photo: paItem.photo || "",
            rgUrl: paItem.rgUrl || "",
            scholarUrl: paItem.scholarUrl || ""
          });
        });
        state.pendingAlumni = [];
        commitChange();
        showToast("Approved all " + nAll + " graduates to Alumni!", true);
      } else if (act === "pa-edit") {
        openPersonSheet("pending", null, parseInt(actEl.getAttribute("data-idx"), 10));
      } else if (act === "pa-return") {
        recordUndoSnapshot();
        var rIdx = parseInt(actEl.getAttribute("data-idx"), 10);
        var ret = state.pendingAlumni.splice(rIdx, 1)[0];
        var backCoh = (ret.fromCohort && state.students[ret.fromCohort]) ? ret.fromCohort : "ug4";
        state.students[backCoh].push({
          name: ret.name,
          roleBadge: ret.savedRoleBadge || "",
          email: ret.email || "",
          photo: ret.photo || "",
          skills: ret.savedSkills || "",
          rgUrl: ret.rgUrl || "",
          scholarUrl: ret.scholarUrl || ""
        });
        commitChange();
        showToast("Returned " + ret.name + " to Current Students.", true);
      } else if (act === "pa-remove") {
        recordUndoSnapshot();
        var remPa = state.pendingAlumni.splice(parseInt(actEl.getAttribute("data-idx"), 10), 1)[0];
        if (remPa) {
          releaseDeletedMemberToPending(remPa);
        }
        commitChange();
        if (remPa && remPa.photo) maybeDeleteUnreferencedPhoto(remPa.photo);
        showToast("Removed from approval queue (restored to Pending if in Form).", true);
      } else if (act === "app-subtab") {
        applicantSubTab = actEl.getAttribute("data-tab");
        clearBulkSelection();
        renderStage();
        triggerStageAnimation();
      } else if (act === "app-set-level") {
        applicantLevelFilter = actEl.getAttribute("data-level") || "all";
        clearBulkSelection();
        renderStage();
      } else if (act === "app-inspect-level") {
        applicantLevelFilter = actEl.getAttribute("data-level") || "all";
        applicantSubTab = "pending";
        clearBulkSelection();
        renderStage();
        triggerStageAnimation();
      } else if (act === "app-set-sort") {
        applicantSort = actEl.getAttribute("data-sort") || "newest";
        renderStage();
      } else if (act === "app-toggle-high-cgpa") {
        applicantHighCgpaOnly = !applicantHighCgpaOnly;
        clearBulkSelection();
        renderStage();
      } else if (act === "app-print-list") {
        window.print();
      } else if (act === "app-toggle-settings") {
        showSheetSettings = !showSheetSettings;
        renderStage();
      } else if (act === "app-load-sample") {
        isSampleApplicantsMode = true;
        showSheetSettings = false;
        loadedApplicants = Cloud.clone(SAMPLE_BAU_APPLICANTS).map(Imp.enrichApplicant);
        applicantTargetOverrides = {};
        applicantSubTab = "analytics";
        renderRail();
        renderStage();
        triggerStageAnimation();
      } else if (act === "app-clear-sample") {
        isSampleApplicantsMode = false;
        loadedApplicants = [];
        clearBulkSelection();
        renderRail();
        renderStage();
      } else if (act === "app-fetch-sheet") {
        maybeAutoFetchGoogleSheet(true);
      } else if (act === "app-upload-csv") {
        var csvInp = $("hidden-csv-file-input");
        csvInp.value = "";
        csvInp.click();
      } else if (act === "app-script-help") {
        var gsCode =
          'var SECRET_KEY = ""; // Optional passkey\n' +
          "function doGet(e) {\n" +
          "  var params = (e && e.parameter) || {};\n" +
          '  if (SECRET_KEY && params.key !== SECRET_KEY) return jsonOut({ ok: false, error: "Invalid access key." });\n' +
          "  if (params.action === 'removeApplicant') {\n" +
          "    var tEm = String(params.email||'').trim().toLowerCase(), tId = String(params.studentId||'').trim().toLowerCase(), tNm = String(params.name||'').trim().toLowerCase();\n" +
          "    var shD = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0], vs = shD.getDataRange().getDisplayValues(), rmR = 0, rmF = 0;\n" +
          "    if (vs && vs.length >= 2) {\n" +
          "      var hs = vs[0].map(function(h){ return String(h||'').trim().toLowerCase(); });\n" +
          "      function fc(ks){ for(var k=0;k<ks.length;k++){ for(var c=0;c<hs.length;c++){ if(hs[c].indexOf(ks[k])!==-1) return c; } } return -1; }\n" +
          "      var ce = fc(['email']), ci = fc(['student id']), cn = fc(['full name','name']);\n" +
          "      for (var rr = vs.length - 1; rr >= 1; rr--) {\n" +
          "        var re = ce>=0?String(vs[rr][ce]||'').trim().toLowerCase():'', ri = ci>=0?String(vs[rr][ci]||'').trim().toLowerCase():'', rn = cn>=0?String(vs[rr][cn]||'').trim().toLowerCase():'';\n" +
          "        if ((tEm && re === tEm) || (tId && ri === tId) || (!tEm && !tId && tNm && rn === tNm)) { shD.deleteRow(rr + 1); rmR++; }\n" +
          "      }\n" +
          "    }\n" +
          "    try {\n" +
          "      var fUrl = shD.getFormUrl();\n" +
          "      if (fUrl) {\n" +
          "        var fm = FormApp.openByUrl(fUrl), rs = fm.getResponses();\n" +
          "        for (var fi = rs.length - 1; fi >= 0; fi--) {\n" +
          "          var fr = rs[fi], fe = String(fr.getRespondentEmail()||'').trim().toLowerCase(), im = false, its = fr.getItemResponses();\n" +
          "          for (var ii = 0; ii < its.length; ii++) { var a2 = String(its[ii].getResponse()||'').trim().toLowerCase(); if (a2 && ((tEm && a2===tEm) || (tId && a2===tId))) { im = true; break; } }\n" +
          "          if ((tEm && fe === tEm) || im) { fm.deleteResponse(fr.getId()); rmF++; }\n" +
          "        }\n" +
          "      }\n" +
          "    } catch (eF) {}\n" +
          "    return jsonOut({ ok: true, removedRows: rmR, removedFormResponses: rmF });\n" +
          "  }\n" +
          "  if (params.thumbIds) {\n" +
          "    var ids = String(params.thumbIds).split(',').map(function(s){ return s.trim(); }).filter(Boolean).slice(0, 15);\n" +
          "    var thumbs = {};\n" +
          "    for (var t = 0; t < ids.length; t++) {\n" +
          "      try {\n" +
          "        var tf = DriveApp.getFileById(ids[t]);\n" +
          "        var tb = tf.getThumbnail();\n" +
          "        if (!tb && tf.getSize() <= 900000) tb = tf.getBlob();\n" +
          "        if (tb) thumbs[ids[t]] = 'data:' + (tb.getContentType() || 'image/jpeg') + ';base64,' + Utilities.base64Encode(tb.getBytes());\n" +
          "      } catch (e2) {}\n" +
          "    }\n" +
          "    return jsonOut({ ok: true, thumbs: thumbs });\n" +
          "  }\n" +
          "  if (params.photoId) {\n" +
          "    try {\n" +
          "      var file = DriveApp.getFileById(params.photoId);\n" +
          "      var mime = String(file.getMimeType() || 'image/jpeg').toLowerCase();\n" +
          "      var useThumb = params.thumb === '1' || mime.indexOf('heic') !== -1 || mime.indexOf('heif') !== -1 || file.getSize() > 3000000;\n" +
          "      var blob = useThumb ? (file.getThumbnail() || file.getBlob()) : file.getBlob();\n" +
          "      var outMime = blob.getContentType() || mime || 'image/jpeg';\n" +
          "      var b64 = Utilities.base64Encode(blob.getBytes());\n" +
          '      return jsonOut({ ok: true, dataUri: "data:" + outMime + ";base64," + b64 });\n' +
          "    } catch (err) { return jsonOut({ ok: false, error: err.message }); }\n" +
          "  }\n" +
          "  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];\n" +
          "  var values = sheet.getDataRange().getDisplayValues();\n" +
          "  if (!values || values.length < 2) return jsonOut({ ok: true, applicants: [] });\n" +
          "  var headers = values[0].map(function(h){ return String(h || '').trim().toLowerCase(); });\n" +
          "  function col(kws){ for (var k=0;k<kws.length;k++){ for (var c=0;c<headers.length;c++){ if (headers[c].indexOf(kws[k])!==-1) return c; } } return -1; }\n" +
          "  var cTime=col(['timestamp']), cEmail=col(['email']), cName=col(['full name','name']), cPhone=col(['mobile','whatsapp','phone']), cRg=col(['researchgate']), cGs=col(['scholar']), cTrack=col(['program track','applying']), cSid=col(['student id']), cReg=col(['registration']), cLevel=col(['level','semester']), cCgpa=col(['cgpa']), cArea=col(['research interest','preferred research']), cSkills=col(['skills']), cExp=col(['previous experience']), cMotiv=col(['why do you want','motivation']), cCv=col(['cv','resume']), cPhoto=col(['portrait','photo','image','picture','headshot','avatar']);\n" +
          "  function v(r,i){ return i>=0 && i<r.length ? String(r[i]||'').trim() : ''; }\n" +
          "  function did(u){ var s=String(u||'').trim(); if(!s) return ''; var mq=s.match(/[?&]id=([-\\w]{20,})/); if(mq) return mq[1]; var mp=s.match(/\\/d\\/([-\\w]{20,})/); if(mp) return mp[1]; var ma=s.match(/[-\\w]{25,}/); return ma?ma[0]:''; }\n" +
          "  var out = [];\n" +
          "  for (var r = values.length - 1; r >= 1; r--) {\n" +
          "    var row = values[r], nm = v(row, cName); if (!nm) continue;\n" +
          "    var pUrl = v(row, cPhoto);\n" +
          "    out.push({ rowNumber:r+1, timestamp:v(row,cTime), name:nm, email:v(row,cEmail), phone:v(row,cPhone), rgUrl:v(row,cRg), scholarUrl:v(row,cGs), track:v(row,cTrack), studentId:v(row,cSid), regNo:v(row,cReg), levelSemester:v(row,cLevel), cgpa:v(row,cCgpa), researchInterest:v(row,cArea), skills:v(row,cSkills), experience:v(row,cExp), motivation:v(row,cMotiv), cvUrl:v(row,cCv), photoDriveUrl:pUrl, photoDriveId:did(pUrl) });\n" +
          "  }\n" +
          "  return jsonOut({ ok: true, applicants: out });\n" +
          "}\n" +
          "function jsonOut(o){ return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }";

        openDialog({
          title: "1-Click Google Form Sheet Bridge Setup",
          bodyHtml:
            '<ol style="margin:0 0 12px;padding-left:20px;line-height:1.75;font-size:13px">' +
              '<li>Open your Google Form &rarr; <strong>Responses</strong> tab &rarr; click <strong>View in Sheets</strong> (green Sheets icon).</li>' +
              '<li>Inside that Google Sheet, click <strong>Extensions &rarr; Apps Script</strong>.</li>' +
              '<li>Delete the default <code>myFunction()</code>, click <strong>Copy Apps Script Code</strong> below, and paste it into <code>Code.gs</code> (Ctrl+S to save).</li>' +
              '<li>Click <strong>Deploy &rarr; New deployment</strong> &rarr; click gear icon &rarr; select <strong>Web app</strong> &rarr; set <em>Execute as:</em> <strong>Me</strong> and <em>Who has access:</em> <strong>Anyone</strong> &rarr; click <strong>Deploy</strong> (Authorize once).</li>' +
              '<li>Copy the generated <strong>Web app URL</strong> (ending in <code>/exec</code>) and paste it into the <strong>Google Sheet Web App URL</strong> field on this page.</li>' +
            '</ol>' +
            '<textarea class="txt" readonly style="font-family:var(--font-mono);font-size:11.5px;min-height:120px;background:var(--surface-subtle)">' + esc(gsCode) + '</textarea>',
          footHtml:
            '<button type="button" class="btn" data-dialog-close="1">Close</button>' +
            '<button type="button" class="btn btn-primary" id="btn-copy-gs-bridge">Copy Apps Script Code</button>',
          onMount: function () {
            var b = $("btn-copy-gs-bridge");
            if (b) b.addEventListener("click", function () { copyToClipboard(gsCode, "Copied Google Apps Script code."); });
          }
        });
      } else if (act === "app-open-dossier") {
        openApplicantDossierSheet(parseInt(actEl.getAttribute("data-idx"), 10));
      } else if (act === "app-import-one") {
        actEl.disabled = true;
        actEl.textContent = "Adding...";
        importApplicantIndices([parseInt(actEl.getAttribute("data-idx"), 10)]);
      } else if (act === "app-toggle-archive") {
        toggleArchiveApplicant(parseInt(actEl.getAttribute("data-idx"), 10));
      } else if (act === "app-resync-photo") {
        var rsEm = (actEl.getAttribute("data-email") || "").trim().toLowerCase();
        var rsNm = (actEl.getAttribute("data-name") || "").trim().toLowerCase();
        var rsApp = loadedApplicants.find(function (la) {
          return (rsEm && String(la.email || "").trim().toLowerCase() === rsEm) ||
                 (rsNm && String(la.name || "").trim().toLowerCase() === rsNm);
        });
        if (!rsApp || !rsApp.photoDriveId || !state.googleSheetApiUrl) {
          showToast("Restore Google Sheet Version History first so original Drive photo link is available.");
          return;
        }
        actEl.disabled = true;
        actEl.textContent = "Syncing...";
        Imp.fetchGoogleDrivePhotoDataUri(state.googleSheetApiUrl, state.googleSheetApiKey, rsApp.photoDriveId, false)
          .then(function (dataUri) {
            cacheAndApplyDriveThumb(rsApp.photoDriveId, dataUri, true);
            return Cropper.autoConvertAndHostPortrait(dataUri, rsApp.name);
          })
          .then(function (res) {
            var replaced = [];
            var uKey = applicantUniqueKey(rsApp);
            applicantPhotoOverrides[uKey] = res.url;
            if (!state.applicantPortraits || typeof state.applicantPortraits !== "object") state.applicantPortraits = {};
            state.applicantPortraits[uKey] = res.url;
            STUDENT_COHORTS.forEach(function (c) {
              (state.students[c.key] || []).forEach(function (stu) {
                if (!stu) return;
                if ((rsEm && String(stu.email || "").trim().toLowerCase() === rsEm) ||
                    (rsNm && String(stu.name || "").trim().toLowerCase() === rsNm)) {
                  if (stu.photo && stu.photo !== res.url) replaced.push(stu.photo);
                  stu.photo = res.url;
                }
              });
            });
            commitChange();
            replaced.forEach(maybeDeleteUnreferencedPhoto);
            showToast("Restored original 240x240 portrait for " + rsApp.name + "!");
          })
          .catch(function () {
            actEl.disabled = false;
            actEl.textContent = "Re-Sync Form Photo";
            showToast("Could not fetch portrait from Google Drive.");
          });
      } else if (act === "app-crop-photo") {
        launchApplicantCropper(parseInt(actEl.getAttribute("data-idx"), 10));
      } else if (act === "export-json") {
        var dStr = new Date().toISOString().slice(0, 10);
        downloadFile("nextgen-lab-backup-" + dStr + ".json", JSON.stringify(state, null, 2), "application/json");
        showToast("Downloaded master JSON backup.");
      } else if (act === "import-json") {
        var jInp = $("hidden-json-file-input");
        jInp.value = "";
        jInp.click();
      } else if (act === "download-live-bundle") {
        var bundle = Gen.buildAllLivePagesPayload(state);
        downloadFile("live-pages.json", JSON.stringify(bundle), "application/json");
        showToast("Downloaded live-pages.json bundle.");
      } else if (act === "clean-reset-records") {
        if (!confirm("Clean-reset all Lab records (Students, Alumni, Approvals, Publications & Projects) to 0 while keeping your Google Form & Google Sheet links connected?\n\n(Your 19 real Google Sheet responses will NOT be modified or deleted.)")) return;
        recordUndoSnapshot();
        var keepSheetUrl = String(state.googleSheetApiUrl || "").trim();
        var keepFormUrl = String((state.joinUs && state.joinUs.formUrl) || "https://forms.gle/nYPY1ksYWKHPp47H9").trim();
        state.students.ra = [];
        state.students.phd = [];
        state.students.msResearch = [];
        state.students.msReading = [];
        state.students.ug4 = [];
        state.students.ug3 = [];
        state.alumni.phd = [];
        state.alumni.phdCo = [];
        state.alumni.ms = [];
        state.alumni.msCo = [];
        state.alumni.bsc = [];
        state.pendingAlumni = [];
        state.publications.intlJournals = [];
        state.publications.localJournals = [];
        state.publications.conferences = [];
        state.publications.books = [];
        state.projects.ongoing = [];
        state.projects.completed = [];
        state.importedApplicants = [];
        state.selectedApplicantsHistory = [];
        state.archivedApplicants = [];
        state.applicantPortraits = {};
        state.googleSheetApiUrl = keepSheetUrl;
        state.googleSheetApiKey = "";
        state.autoRemoveApprovedFromSheet = false;
        if (state.joinUs) state.joinUs.formUrl = keepFormUrl;
        clearBulkSelection();
        applicantTargetOverrides = {};
        applicantPhotoOverrides = {};
        applicantSubTab = "pending";
        if (window.NGLCropper && typeof window.NGLCropper.clearCachedPortraits === "function") {
          window.NGLCropper.clearCachedPortraits();
        }
        commitChange();
        showToast("Clean-reset complete (0 records). Cleaning GitHub photos & syncing Sheet...", true);
        if (Cloud.clearAllPublicPhotos) {
          Cloud.clearAllPublicPhotos().then(function (delCnt) {
            if (delCnt > 0) showToast("Removed " + delCnt + " old photo(s) from GitHub /photos.");
          });
        }
        if (keepSheetUrl) {
          maybeAutoFetchGoogleSheet(true);
        }
      } else if (act === "reset-defaults") {
        if (!confirm("Reset local workspace to factory defaults? (Undo will remain available)")) return;
        recordUndoSnapshot();
        var preservedSheetUrl = String(state.googleSheetApiUrl || "").trim();
        var preservedFormUrl = String((state.joinUs && state.joinUs.formUrl) || "").trim();
        state = Cloud.clone(Gen.DEFAULT_STATE);
        if (preservedSheetUrl) state.googleSheetApiUrl = preservedSheetUrl;
        if (preservedFormUrl && state.joinUs) state.joinUs.formUrl = preservedFormUrl;
        clearBulkSelection();
        applicantTargetOverrides = {};
        applicantPhotoOverrides = {};
        applicantSubTab = "pending";
        if (window.NGLCropper && typeof window.NGLCropper.clearCachedPortraits === "function") {
          window.NGLCropper.clearCachedPortraits();
        }
        commitChange();
        if (Cloud.clearAllPublicPhotos) Cloud.clearAllPublicPhotos();
        if (preservedSheetUrl) maybeAutoFetchGoogleSheet(true);
        showToast("Reset to clean defaults (Google links preserved).", true);
      }
    });

    /* 5. Delegated Input & Change Events */
    document.addEventListener("input", function (e) {
      var t = e.target;
      var bindPath = t.getAttribute("data-bind");
      if (bindPath) {
        if (bindPath === "googleSheetApiKey" && /^(ghp_|github_pat_)/i.test(String(t.value || "").trim())) {
          t.value = "";
        }
        setByPath(state, bindPath, t.value);
        if (bindPath === "googleSheetApiUrl") sheetAutoFetched = false;
        commitChange({ rerenderStage: false });
        return;
      }

      var searchScope = t.getAttribute("data-search");
      if (searchScope) {
        searches[searchScope] = t.value;
        var pos = t.selectionStart;
        renderStage();
        var refocused = document.querySelector('[data-search="' + searchScope + '"]');
        if (refocused) {
          refocused.focus();
          try { refocused.setSelectionRange(pos, pos); } catch (err) {}
        }
      }
    });

    document.addEventListener("change", function (e) {
      var t = e.target;

      var boolPath = t.getAttribute("data-bind-bool");
      if (boolPath) {
        setByPath(state, boolPath, Boolean(t.checked));
        commitChange({ rerenderStage: false });
        return;
      }

      var selRow = t.getAttribute("data-sel-row");
      if (selRow) {
        selectedRows[selRow] = Boolean(t.checked);
        var tr = t.closest("tr");
        if (tr) tr.classList.toggle("is-selected", Boolean(t.checked));
        updateBulkDock();
        return;
      }

      if (t.id === "chk-all-visible-students") {
        var boxes = $("stage-root").querySelectorAll("[data-sel-row]");
        for (var i = 0; i < boxes.length; i++) {
          boxes[i].checked = t.checked;
          selectedRows[boxes[i].getAttribute("data-sel-row")] = t.checked;
          var rowEl = boxes[i].closest("tr");
          if (rowEl) rowEl.classList.toggle("is-selected", t.checked);
        }
        updateBulkDock();
        return;
      }

      if (t.id === "chk-all-applicants") {
        var aboxes = $("stage-root").querySelectorAll("[data-sel-row]");
        for (var j = 0; j < aboxes.length; j++) {
          aboxes[j].checked = t.checked;
          selectedRows[aboxes[j].getAttribute("data-sel-row")] = t.checked;
          var arow = aboxes[j].closest("tr");
          if (arow) arow.classList.toggle("is-selected", t.checked);
        }
        updateBulkDock();
        return;
      }

      if (t.id === "sel-app-year") {
        applicantYearFilter = t.value;
        clearBulkSelection();
        renderStage();
        return;
      }

      if (t.id === "sel-app-status") {
        applicantStatusFilter = t.value;
        clearBulkSelection();
        renderStage();
        return;
      }

      if (t.id === "sel-pub-year") {
        pubYearFilter = t.value;
        renderStage();
        return;
      }

      if (t.id === "bulk-app-cohort-sel") {
        applicantBulkCohort = t.value;
        return;
      }

      if (t.id === "bulk-move-cohort-sel" && t.value) {
        bulkMoveStudents(t.value);
        return;
      }

      if (t.getAttribute("data-act") === "pa-target-change") {
        var idx = parseInt(t.getAttribute("data-idx"), 10);
        if (state.pendingAlumni[idx]) {
          state.pendingAlumni[idx].targetCohort = t.value;
          commitChange();
        }
        return;
      }

      if (t.getAttribute("data-act") === "app-target-coh") {
        var cohApp = loadedApplicants[parseInt(t.getAttribute("data-idx"), 10)];
        if (cohApp) applicantTargetOverrides[applicantUniqueKey(cohApp)] = t.value;
        return;
      }
    });

    /* 6. Graceful Broken-Avatar Recovery (Retry raw.githubusercontent.com or Fall Back to Initials) */
    document.addEventListener("error", function (e) {
      var img = e.target;
      if (!img || img.tagName !== "IMG") return;
      var cls = img.className || "";
      if (cls.indexOf("avatar-sm") === -1 && cls.indexOf("photo-studio-preview") === -1 && cls.indexOf("ngl-mavatar") === -1) return;

      var curSrc = img.getAttribute("src") || "";
      var ghMatch = curSrc.match(/^https:\/\/([a-z0-9-]+)\.github\.io\/([^/]+)\/photos\/([^?#]+)$/i);
      if (ghMatch && !img.getAttribute("data-raw-retried")) {
        img.setAttribute("data-raw-retried", "1");
        img.src = "https://raw.githubusercontent.com/" + ghMatch[1] + "/" + ghMatch[2] + "/main/photos/" + ghMatch[3];
        return;
      }

      if (img.parentNode) {
        var nm = img.getAttribute("data-person-name") || img.getAttribute("alt") || "";
        if (cls.indexOf("ngl-mavatar") !== -1) {
          var mono = document.createElement("div");
          mono.className = "ngl-mmono";
          mono.textContent = Gen.smartInitials(nm);
          img.parentNode.replaceChild(mono, img);
        } else {
          var sp = document.createElement("span");
          if (img.id) sp.id = img.id;
          sp.className = cls;
          sp.setAttribute("data-person-name", nm);
          var did = img.getAttribute("data-drive-avatar");
          if (did) sp.setAttribute("data-drive-avatar", did);
          sp.textContent = Gen.smartInitials(nm);
          img.parentNode.replaceChild(sp, img);
        }
      }
    }, true);

    /* 7. Hidden File Inputs (JSON Restore & CSV Applicants) */
    $("hidden-json-file-input").addEventListener("change", function (e) {
      var f = e.target.files && e.target.files[0];
      if (!f) return;
      var reader = new FileReader();
      reader.onload = function (ev) {
        try {
          var parsed = JSON.parse(ev.target.result);
          if (parsed && typeof parsed === "object") parsed.cleanSlateV2Applied = true;
          recordUndoSnapshot();
          state = Cloud.mergeWithDefaults(parsed);
          commitChange();
          showToast("Restored master JSON backup.", true);
        } catch (err) {
          showToast("Invalid JSON backup file.");
        }
      };
      reader.readAsText(f);
    });

    $("hidden-csv-file-input").addEventListener("change", function (e) {
      var f = e.target.files && e.target.files[0];
      if (!f) return;
      var reader = new FileReader();
      reader.onload = function (ev) {
        var apps = Imp.parseApplicantsCsv(ev.target.result);
        isSampleApplicantsMode = false;
        showSheetSettings = false;
        loadedApplicants = apps;
        applicantTargetOverrides = {};
        renderRail();
        renderStage();
        showToast("Loaded " + apps.length + " applicant(s) from CSV.");
      };
      reader.readAsText(f);
    });
  }

  /* ==========================================================================
     11. BOOTSTRAP
     ========================================================================== */
  function init() {
    Cropper.bindCropperEvents();
    Cloud.onStatusChange(updateCloudStatusUI);
    bindGlobalEvents();

    var hostMatch = location.hostname.match(/^([a-z0-9-]+)\.github\.io$/i);
    if (hostMatch) {
      var segs = location.pathname.split("/").filter(Boolean);
      if (segs[0] && $("gh-pub-repo")) $("gh-pub-repo").value = segs[0];
    }

    var saved = Cloud.readSavedSession();
    if (saved && saved.session && saved.session.token) {
      var s = saved.session;
      if (s.owner) $("gh-owner").value = s.owner;
      if (s.repo) $("gh-repo").value = s.repo;
      if (s.publicRepo) $("gh-pub-repo").value = s.publicRepo;
      $("gh-token").value = s.token;
      $("gh-remember").checked = saved.remember;

      var subBtn = $("btn-auth-submit");
      subBtn.disabled = true;
      subBtn.textContent = "Restoring Session...";

      Cloud.connect({
        owner: s.owner,
        repo: s.repo,
        publicRepo: s.publicRepo || "nextgen-lab-admin",
        token: s.token,
        remember: saved.remember
      }).then(function (res) {
        subBtn.disabled = false;
        subBtn.textContent = "Sign In";
        state = res.state;
        unlockStudio();
        if (res.recoveredLocal) {
          Cloud.pushPrivateState(state, "Recovered Unsaved Edits", { auto: true });
        }
      }).catch(function () {
        subBtn.disabled = false;
        subBtn.textContent = "Sign In";
      });
    } else {
      updateCloudStatusUI(Cloud.cloud);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window, document);
