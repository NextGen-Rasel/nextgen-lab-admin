/*!
 * NextGen Studio — Dual-Repository GitHub Cloud Engine (github-cloud.js)
 * 1) Auto-saves private master database to <owner>/<privateRepo>/lab-data.json
 * 2) Publishes rendered website HTML to <owner>/<publicRepo>/live-pages.json for Zero-Paste BAU updates
 * 3) Hosts 240x240 JPG portraits in <owner>/<publicRepo>/photos/
 */
(function (window) {
  "use strict";

  var STORAGE_KEY = "nextgen_lab_website_admin_state";
  var STORAGE_BACKUP_KEY = "nextgen_lab_last_local_snapshot";
  var CLOUD_SESSION_KEY = "nextgen_lab_github_cloud_session";
  var PRIVATE_DB_PATH = "lab-data.json";
  var PUBLIC_LIVE_PATH = "live-pages.json";

  var cloud = {
    connected: false,
    owner: "NextGen-Rasel",
    repo: "nextgen-lab-data",
    publicRepo: "nextgen-lab-admin",
    token: "",
    sha: "",
    liveSha: "",
    dirty: false,
    syncing: false,
    publishing: false,
    autoError: false,
    lastSyncedText: "",
    lastPublishedText: ""
  };

  var editRevision = 0;
  var autoSaveTimer = null;
  var statusListener = null;

  function clone(o) {
    return JSON.parse(JSON.stringify(o));
  }

  function formatClock(d) {
    var hh = d.getHours(), mm = d.getMinutes();
    var ampm = hh >= 12 ? "PM" : "AM";
    hh = hh % 12 || 12;
    return hh + ":" + (mm < 10 ? "0" + mm : mm) + " " + ampm;
  }

  function utf8ToBase64(str) {
    var bytes = new TextEncoder().encode(str);
    var bin = "";
    var chunk = 8192;
    for (var i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(bin);
  }

  function base64ToUtf8(b64) {
    var clean = String(b64 || "").replace(/\s+/g, "");
    var bin = atob(clean);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder("utf-8").decode(bytes);
  }

  function ghHeaders(tok, withJson) {
    var h = {
      "Accept": "application/vnd.github+json",
      "Authorization": "Bearer " + String(tok || "").trim()
    };
    if (withJson) h["Content-Type"] = "application/json";
    return h;
  }

  function mergeWithDefaults(parsed) {
    var base = clone(window.NGLGen.DEFAULT_STATE);
    if (!parsed || typeof parsed !== "object") return base;
    var hadCleanSlateV2 = Boolean(parsed.cleanSlateV2Applied);
    for (var k in base) {
      if (!(k in parsed) || parsed[k] == null) {
        parsed[k] = base[k];
      } else if (typeof base[k] === "object" && !Array.isArray(base[k])) {
        for (var sk in base[k]) {
          if (!(sk in parsed[k]) || parsed[k][sk] == null) {
            parsed[k][sk] = base[k][sk];
          }
        }
      }
    }
    if (!Array.isArray(parsed.students.phd)) parsed.students.phd = [];
    /* 1-Time Production Clean-Slate Reset: clears initial demo records from Students, Alumni, Projects, and Publications while preserving Foundation pages & Google Form/Sheet URLs */
    if (!hadCleanSlateV2) {
      parsed.students.ra = [];
      parsed.students.phd = [];
      parsed.students.msResearch = [];
      parsed.students.msReading = [];
      parsed.students.ug4 = [];
      parsed.students.ug3 = [];
      parsed.alumni.phd = [];
      parsed.alumni.phdCo = [];
      parsed.alumni.ms = [];
      parsed.alumni.msCo = [];
      parsed.alumni.bsc = [];
      parsed.projects.ongoing = [];
      parsed.projects.completed = [];
      parsed.publications.intlJournals = [];
      parsed.publications.localJournals = [];
      parsed.publications.conferences = [];
      parsed.publications.books = [];
      parsed.importedApplicants = [];
      parsed.selectedApplicantsHistory = [];
      parsed.archivedApplicants = [];
      parsed.applicantPortraits = {};
      parsed.pendingAlumni = [];
      parsed.cleanSlateV2Applied = true;
      parsed._needsCleanSlateCloudSave = true;
    }
    /* Migrate legacy duplicate Research Assistant section into roleBadge on the student's academic cohort card */
    if (parsed.students && Array.isArray(parsed.students.ra) && parsed.students.ra.length > 0) {
      var stuCohorts = ["phd", "msResearch", "msReading", "ug4", "ug3"];
      parsed.students.ra.forEach(function (raItem) {
        var nm = String((raItem && raItem.name) || "").trim();
        if (!nm) return;
        var nmLow = nm.toLowerCase();
        var matched = null;
        for (var ci = 0; ci < stuCohorts.length; ci++) {
          var arr = parsed.students[stuCohorts[ci]] || [];
          for (var si = 0; si < arr.length; si++) {
            if (String((arr[si] && arr[si].name) || "").trim().toLowerCase() === nmLow) {
              matched = arr[si];
              break;
            }
          }
          if (matched) break;
        }
        if (matched) {
          if (!matched.roleBadge) matched.roleBadge = "Research Assistant";
          if (!matched.photo && raItem.photo) matched.photo = raItem.photo;
          if (!matched.email && raItem.email) matched.email = raItem.email;
          if (!matched.skills && raItem.skills) matched.skills = raItem.skills;
          if (!matched.rgUrl && raItem.rgUrl) matched.rgUrl = raItem.rgUrl;
          if (!matched.scholarUrl && raItem.scholarUrl) matched.scholarUrl = raItem.scholarUrl;
        } else {
          raItem.roleBadge = raItem.roleBadge || "Research Assistant";
          parsed.students.msResearch.unshift(raItem);
        }
      });
      parsed.students.ra = [];
    }
    if (parsed.students && /^NextGen Lab brings together research assistants,/i.test(String(parsed.students.intro || ""))) {
      parsed.students.intro = base.students.intro;
    }
    if (!Array.isArray(parsed.pendingAlumni)) parsed.pendingAlumni = [];
    if (!Array.isArray(parsed.importedApplicants)) parsed.importedApplicants = [];
    if (!Array.isArray(parsed.selectedApplicantsHistory)) parsed.selectedApplicantsHistory = [];
    /* Permanent Master Backup Rule: Never auto-delete rows from Google Form or Google Sheet */
    parsed.autoRemoveApprovedFromSheet = false;
    if (/^(ghp_|github_pat_)/i.test(String(parsed.googleSheetApiKey || "").trim())) {
      parsed.googleSheetApiKey = "";
    }
    if (!Array.isArray(parsed.archivedApplicants)) parsed.archivedApplicants = [];
    if (!parsed.applicantPortraits || typeof parsed.applicantPortraits !== "object" || Array.isArray(parsed.applicantPortraits)) {
      parsed.applicantPortraits = {};
    }
    if (parsed.joinUs && parsed.joinUs.formUrl === "PASTE_GOOGLE_FORM_LINK") parsed.joinUs.formUrl = "";
    if (Array.isArray(parsed.customPages)) {
      parsed.customPages.forEach(function (cp) {
        if (cp && !cp.navTitle && cp.menuName) cp.navTitle = cp.menuName;
      });
    }
    return parsed;
  }

  function loadLocalState() {
    var base = clone(window.NGLGen.DEFAULT_STATE);
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var p = JSON.parse(raw);
        if (p && (p.savedAt || 0) >= (base.savedAt || 0)) {
          return mergeWithDefaults(p);
        }
      }
    } catch (e) {}
    return base;
  }

  function emitStatus() {
    if (typeof statusListener === "function") statusListener(cloud);
  }

  function getPublicBaseUrl() {
    var owner = String(cloud.owner || "NextGen-Rasel").trim().toLowerCase();
    var pubRepo = String(cloud.publicRepo || "nextgen-lab-admin").trim();
    return "https://" + owner + ".github.io/" + pubRepo + "/";
  }

  function saveLocalAndScheduleCloud(state, getActiveLabelFn, markDirty) {
    state.savedAt = Date.now();
    if (markDirty !== false) {
      editRevision++;
      state._dirtyLocal = true;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}

    if (markDirty !== false && cloud.connected) {
      cloud.dirty = true;
      cloud.autoError = false;
      clearTimeout(autoSaveTimer);
      autoSaveTimer = setTimeout(function () {
        if (cloud.connected && cloud.dirty && !cloud.syncing) {
          pushPrivateState(state, getActiveLabelFn ? getActiveLabelFn() : "Studio", { auto: true });
        }
      }, 2000);
    }
    emitStatus();
  }

  function flushAutoSaveNow(state, label) {
    if (cloud.connected && cloud.dirty && !cloud.syncing) {
      clearTimeout(autoSaveTimer);
      pushPrivateState(state, label || "Studio", { auto: true });
    }
  }

  function connect(opts) {
    var cleanOwner = String(opts.owner || "").trim() || "NextGen-Rasel";
    var cleanRepo = String(opts.repo || "").trim() || "nextgen-lab-data";
    var cleanPublic = String(opts.publicRepo || "").trim() || "nextgen-lab-admin";
    var cleanTok = String(opts.token || "").trim();
    var remember = !!opts.remember;

    if (!cleanOwner || !cleanRepo || !cleanTok) {
      return Promise.reject(new Error("Please enter your Admin Access Key."));
    }

    var repoApi = "https://api.github.com/repos/" + encodeURIComponent(cleanOwner) + "/" + encodeURIComponent(cleanRepo);
    var fileApi = repoApi + "/contents/" + PRIVATE_DB_PATH;

    return fetch(repoApi, { method: "GET", headers: ghHeaders(cleanTok, false), cache: "no-store" })
      .then(function (res) {
        if (res.status === 401) throw new Error("Invalid or expired Admin Access Key.");
        if (res.status === 404) throw new Error("Private repository '" + cleanOwner + "/" + cleanRepo + "' was not found or token lacks Contents access.");
        if (!res.ok) throw new Error("GitHub API HTTP " + res.status);
        return res.json();
      })
      .then(function (repoInfo) {
        if (repoInfo && repoInfo.permissions && repoInfo.permissions.push === false) {
          throw new Error("Token is Read-Only. Enable 'Contents: Read and write' on your GitHub token.");
        }
        return fetch(fileApi, { method: "GET", headers: ghHeaders(cleanTok, false), cache: "no-store" });
      })
      .then(function (fRes) {
        if (fRes.status === 404) {
          var initState = loadLocalState();
          initState.savedAt = Date.now();
          initState._dirtyLocal = false;
          var payload = {
            message: "Initialize NextGen Lab master database",
            content: utf8ToBase64(JSON.stringify(initState, null, 2))
          };
          return fetch(fileApi, {
            method: "PUT",
            headers: ghHeaders(cleanTok, true),
            body: JSON.stringify(payload)
          }).then(function (pRes) {
            if (!pRes.ok) throw new Error("Could not initialize lab-data.json (HTTP " + pRes.status + ").");
            return pRes.json();
          }).then(function (pData) {
            return { initialized: true, sha: pData && pData.content && pData.content.sha, stateObj: initState };
          });
        }
        if (!fRes.ok) throw new Error("Failed reading lab-data.json (HTTP " + fRes.status + ").");
        return fRes.json().then(function (fJson) {
          var rawCloudText = base64ToUtf8(fJson.content || "");
          var rawParsed = JSON.parse(rawCloudText);
          if (rawParsed && !rawParsed.cleanSlateV2Applied) {
            try { localStorage.setItem("ngl_pre_cleanslate_cloud_backup", rawCloudText); } catch (e) {}
          }
          var parsed = mergeWithDefaults(rawParsed);
          return { initialized: false, sha: fJson.sha, stateObj: parsed };
        });
      })
      .then(function (result) {
        var localPre = null;
        try {
          var rawPre = localStorage.getItem(STORAGE_KEY);
          if (rawPre) {
            localPre = JSON.parse(rawPre);
            if (localPre && (localPre.savedAt || 0) > 1000) {
              localStorage.setItem(STORAGE_BACKUP_KEY, rawPre);
            }
          }
        } catch (e) {}

        var keepNewerLocal = !result.initialized &&
          localPre &&
          localPre._dirtyLocal === true &&
          (localPre.savedAt || 0) > ((result.stateObj && result.stateObj.savedAt) || 0);

        var finalState = keepNewerLocal ? mergeWithDefaults(localPre) : result.stateObj;
        var needMigrationPush = Boolean(finalState && finalState._needsCleanSlateCloudSave);
        if (finalState && "_needsCleanSlateCloudSave" in finalState) {
          delete finalState._needsCleanSlateCloudSave;
        }
        if (!keepNewerLocal) finalState._dirtyLocal = false;

        cloud.connected = true;
        cloud.owner = cleanOwner;
        cloud.repo = cleanRepo;
        cloud.publicRepo = cleanPublic;
        cloud.token = cleanTok;
        cloud.sha = result.sha || "";
        cloud.dirty = !!keepNewerLocal;
        cloud.syncing = false;
        cloud.autoError = false;
        cloud.lastSyncedText = formatClock(new Date());

        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(finalState));
          var sess = JSON.stringify({ owner: cleanOwner, repo: cleanRepo, publicRepo: cleanPublic, token: cleanTok });
          if (remember) {
            localStorage.setItem(CLOUD_SESSION_KEY, sess);
            sessionStorage.removeItem(CLOUD_SESSION_KEY);
          } else {
            sessionStorage.setItem(CLOUD_SESSION_KEY, sess);
            localStorage.removeItem(CLOUD_SESSION_KEY);
          }
        } catch (e) {}

        emitStatus();
        if (needMigrationPush) {
          pushPrivateState(finalState, "Clean Production Slate Reset", { auto: true });
        }
        return { state: finalState, initialized: result.initialized, recoveredLocal: keepNewerLocal };
      });
  }

  function pushPrivateState(state, sectionLabel, opts) {
    var isAuto = !!(opts && opts.auto);
    if (!cloud.connected || cloud.syncing) return Promise.resolve(false);

    clearTimeout(autoSaveTimer);
    cloud.syncing = true;
    cloud.autoError = false;
    emitStatus();

    var revAtStart = editRevision;
    var fileApi = "https://api.github.com/repos/" + encodeURIComponent(cloud.owner) + "/" + encodeURIComponent(cloud.repo) + "/contents/" + PRIVATE_DB_PATH;
    state.savedAt = Date.now();
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}

    var cleanCopy = clone(state);
    cleanCopy._dirtyLocal = false;
    var b64 = utf8ToBase64(JSON.stringify(cleanCopy, null, 2));
    var msg = (isAuto ? "Auto-save " : "Save ") + "NextGen Lab (" + (sectionLabel || "Studio") + ") — " + new Date().toISOString().slice(0, 16).replace("T", " ");

    function attemptPut(sha) {
      var body = { message: msg, content: b64 };
      if (sha) body.sha = sha;
      return fetch(fileApi, { method: "PUT", headers: ghHeaders(cloud.token, true), body: JSON.stringify(body) });
    }

    return attemptPut(cloud.sha)
      .then(function (res) {
        if (res.status === 409 || res.status === 422) {
          return fetch(fileApi, { method: "GET", headers: ghHeaders(cloud.token, false), cache: "no-store" })
            .then(function (g) { return g.ok ? g.json() : null; })
            .then(function (gj) { return attemptPut(gj && gj.sha ? gj.sha : ""); });
        }
        return res;
      })
      .then(function (res2) {
        if (!res2.ok) throw new Error("HTTP " + res2.status);
        return res2.json();
      })
      .then(function (out) {
        cloud.sha = (out && out.content && out.content.sha) || cloud.sha;
        cloud.syncing = false;
        cloud.autoError = false;
        cloud.lastSyncedText = formatClock(new Date());
        if (editRevision === revAtStart) {
          cloud.dirty = false;
          state._dirtyLocal = false;
          try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
        } else {
          cloud.dirty = true;
          saveLocalAndScheduleCloud(state, function () { return sectionLabel; }, true);
        }
        emitStatus();
        return true;
      })
      .catch(function (err) {
        cloud.syncing = false;
        cloud.autoError = true;
        emitStatus();
        if (!isAuto) throw err;
        return false;
      });
  }

  var publicRepoWriteQueue = Promise.resolve();

  function putFileToPublicRepoOnce(relPath, base64Content, commitMessage) {
    if (!cloud.connected) return Promise.reject(new Error("Not connected to GitHub Cloud."));
    var api = "https://api.github.com/repos/" + encodeURIComponent(cloud.owner) + "/" + encodeURIComponent(cloud.publicRepo) + "/contents/" + relPath;

    function fetchAndPut() {
      return fetch(api, { method: "GET", headers: ghHeaders(cloud.token, false), cache: "no-store" })
        .then(function (gRes) {
          if (gRes.status === 404) return null;
          if (gRes.status === 401 || gRes.status === 403) {
            var pErr = new Error("Token needs write access to '" + cloud.publicRepo + "'.");
            pErr.needsPublicPerm = true;
            throw pErr;
          }
          return gRes.ok ? gRes.json() : null;
        })
        .then(function (existing) {
          var body = {
            message: commitMessage,
            content: base64Content
          };
          if (existing && existing.sha) body.sha = existing.sha;
          return fetch(api, {
            method: "PUT",
            headers: ghHeaders(cloud.token, true),
            body: JSON.stringify(body)
          });
        });
    }

    return fetchAndPut()
      .then(function (pRes) {
        if (pRes.status === 409) {
          return fetchAndPut();
        }
        return pRes;
      })
      .then(function (pRes) {
        if (pRes.status === 403 || pRes.status === 404) {
          var pErr = new Error("Your Admin Key needs 'Contents: Read & Write' enabled on repository '" + cloud.owner + "/" + cloud.publicRepo + "'.");
          pErr.needsPublicPerm = true;
          throw pErr;
        }
        if (!pRes.ok) throw new Error("GitHub publish failed (HTTP " + pRes.status + ").");
        return pRes.json();
      });
  }

  function putFileToPublicRepo(relPath, base64Content, commitMessage) {
    var next = publicRepoWriteQueue.then(function () {
      return putFileToPublicRepoOnce(relPath, base64Content, commitMessage);
    });
    publicRepoWriteQueue = next.catch(function () {});
    return next;
  }

  function publishLiveWebsite(state) {
    if (!cloud.connected) return Promise.reject(new Error("Connect GitHub Cloud first."));
    cloud.publishing = true;
    emitStatus();

    var payload = window.NGLGen.buildAllLivePagesPayload(state);
    var b64 = utf8ToBase64(JSON.stringify(payload));
    var msg = "Publish live website bundle to ngl.bau.edu.bd — " + new Date().toISOString().slice(0, 16).replace("T", " ");

    return putFileToPublicRepo(PUBLIC_LIVE_PATH, b64, msg)
      .then(function () {
        /* Mark all page hashes as published in state & save to private DB */
        if (!state.publishedHashes || typeof state.publishedHashes !== "object") state.publishedHashes = {};
        Object.keys(payload.pages).forEach(function (k) {
          state.publishedHashes[k] = window.NGLGen.hashString(payload.pages[k]);
        });
        cloud.publishing = false;
        cloud.lastPublishedText = formatClock(new Date());
        emitStatus();
        return pushPrivateState(state, "Publish Live", { auto: true }).then(function () {
          return payload;
        });
      })
      .catch(function (err) {
        cloud.publishing = false;
        emitStatus();
        throw err;
      });
  }

  function getRawPhotoBaseUrl() {
    var owner = encodeURIComponent(String(cloud.owner || "NextGen-Rasel").trim());
    var pubRepo = encodeURIComponent(String(cloud.publicRepo || "nextgen-lab-admin").trim());
    return "https://raw.githubusercontent.com/" + owner + "/" + pubRepo + "/main/photos/";
  }

  function listPublicPhotos() {
    var rawBaseCdn = getRawPhotoBaseUrl();
    if (!cloud.connected) {
      return Promise.resolve([]);
    }

    var api = "https://api.github.com/repos/" + encodeURIComponent(cloud.owner) + "/" + encodeURIComponent(cloud.publicRepo) + "/contents/photos";
    return fetch(api, { method: "GET", headers: ghHeaders(cloud.token, false), cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (items) {
        var out = [];
        if (Array.isArray(items)) {
          items.forEach(function (it) {
            if (it && it.name && /\.(jpg|jpeg|png|webp)$/i.test(it.name)) {
              var instantUrl = it.download_url || (rawBaseCdn + it.name);
              out.push({
                filename: it.name,
                previewUrl: instantUrl,
                cdnUrl: instantUrl
              });
            }
          });
        }
        return out.sort(function (a, b) { return a.filename.localeCompare(b.filename); });
      })
      .catch(function () {
        return [];
      });
  }

  function uploadPublicPhoto(filename, rawBase64Jpg) {
    var relPath = "photos/" + filename;
    var msg = "Upload optimized 240x240 member portrait (" + filename + ")";
    return putFileToPublicRepo(relPath, rawBase64Jpg, msg).then(function (pJson) {
      var dl = pJson && pJson.content && pJson.content.download_url;
      return dl || (getRawPhotoBaseUrl() + filename);
    });
  }

  function deletePublicFileOnce(relPath, sha, commitMessage) {
    var cleanPath = String(relPath || "").replace(/^\/+/, "");
    var api = "https://api.github.com/repos/" + encodeURIComponent(cloud.owner) + "/" + encodeURIComponent(cloud.publicRepo) + "/contents/" + cleanPath;
    return fetch(api, {
      method: "DELETE",
      headers: ghHeaders(cloud.token, true),
      body: JSON.stringify({
        message: commitMessage || ("Remove " + cleanPath),
        sha: sha
      })
    }).then(function (r) {
      if (r.status === 409) {
        return fetch(api, { method: "GET", headers: ghHeaders(cloud.token, false), cache: "no-store" })
          .then(function (g) { return g.ok ? g.json() : null; })
          .then(function (ex) {
            if (!ex || !ex.sha) return null;
            return fetch(api, {
              method: "DELETE",
              headers: ghHeaders(cloud.token, true),
              body: JSON.stringify({ message: commitMessage || ("Remove " + cleanPath), sha: ex.sha })
            });
          });
      }
      return r;
    });
  }

  function extractPublicPhotoFilename(photoUrl) {
    var s = String(photoUrl || "").trim();
    if (!s || /^data:/i.test(s)) return "";
    var m = s.match(/\/photos\/([a-z0-9._-]+\.(?:jpg|jpeg|png|webp))(?:[?#].*)?$/i);
    if (m && m[1]) return m[1];
    var m2 = s.match(/^photos\/([a-z0-9._-]+\.(?:jpg|jpeg|png|webp))(?:[?#].*)?$/i);
    return (m2 && m2[1]) ? m2[1] : "";
  }

  function deletePublicPhotoByFilename(filename) {
    var cleanName = String(filename || "").trim();
    if (!cleanName || !cloud.connected) return Promise.resolve(false);
    var relPath = "photos/" + cleanName;
    var api = "https://api.github.com/repos/" + encodeURIComponent(cloud.owner) + "/" + encodeURIComponent(cloud.publicRepo) + "/contents/" + relPath;
    var next = publicRepoWriteQueue.then(function () {
      return fetch(api, { method: "GET", headers: ghHeaders(cloud.token, false), cache: "no-store" })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (ex) {
          if (!ex || !ex.sha) return false;
          return deletePublicFileOnce(relPath, ex.sha, "Remove replaced/unused portrait (" + cleanName + ")")
            .then(function (dr) { return Boolean(dr && dr.ok); });
        })
        .catch(function () { return false; });
    });
    publicRepoWriteQueue = next.catch(function () {});
    return next;
  }

  function deletePublicPhotoByUrl(photoUrl) {
    var fname = extractPublicPhotoFilename(photoUrl);
    if (!fname) return Promise.resolve(false);
    return deletePublicPhotoByFilename(fname);
  }

  function pruneUnusedPublicPhotos(usedFilenamesMap) {
    if (!cloud.connected) return Promise.resolve(0);
    var used = usedFilenamesMap || {};
    var api = "https://api.github.com/repos/" + encodeURIComponent(cloud.owner) + "/" + encodeURIComponent(cloud.publicRepo) + "/contents/photos";
    return fetch(api, { method: "GET", headers: ghHeaders(cloud.token, false), cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (items) {
        if (!Array.isArray(items) || !items.length) return 0;
        var unused = items.filter(function (it) {
          return it && it.type === "file" && it.name && it.sha && !used[it.name.toLowerCase()];
        });
        var deleted = 0;
        var chain = Promise.resolve();
        unused.forEach(function (f) {
          chain = chain.then(function () {
            var next = publicRepoWriteQueue.then(function () {
              return deletePublicFileOnce("photos/" + f.name, f.sha, "Clean unused duplicate portrait (" + f.name + ")");
            });
            publicRepoWriteQueue = next.catch(function () {});
            return next.then(function () { deleted++; }).catch(function () {});
          });
        });
        return chain.then(function () { return deleted; });
      })
      .catch(function () { return 0; });
  }

  function clearAllPublicPhotos() {
    if (!cloud.connected) return Promise.resolve(0);
    var api = "https://api.github.com/repos/" + encodeURIComponent(cloud.owner) + "/" + encodeURIComponent(cloud.publicRepo) + "/contents/photos";
    return fetch(api, { method: "GET", headers: ghHeaders(cloud.token, false), cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (items) {
        if (!Array.isArray(items) || !items.length) return 0;
        var files = items.filter(function (it) { return it && it.type === "file" && it.name && it.sha; });
        var deleted = 0;
        var chain = Promise.resolve();
        files.forEach(function (f) {
          chain = chain.then(function () {
            var next = publicRepoWriteQueue.then(function () {
              return deletePublicFileOnce("photos/" + f.name, f.sha, "Clean reset portrait (" + f.name + ")");
            });
            publicRepoWriteQueue = next.catch(function () {});
            return next.then(function () { deleted++; }).catch(function () {});
          });
        });
        return chain.then(function () { return deleted; });
      })
      .catch(function () { return 0; });
  }

  function readSavedSession() {
    try {
      var s1 = sessionStorage.getItem(CLOUD_SESSION_KEY);
      if (s1) return { session: JSON.parse(s1), remember: false };
      var s2 = localStorage.getItem(CLOUD_SESSION_KEY);
      if (s2) return { session: JSON.parse(s2), remember: true };
    } catch (e) {}
    return null;
  }

  function signOut() {
    clearTimeout(autoSaveTimer);
    try {
      localStorage.removeItem(CLOUD_SESSION_KEY);
      sessionStorage.removeItem(CLOUD_SESSION_KEY);
    } catch (e) {}
    cloud.connected = false;
    cloud.token = "";
    cloud.sha = "";
    cloud.dirty = false;
    emitStatus();
  }

  window.NGLCloud = {
    STORAGE_KEY: STORAGE_KEY,
    cloud: cloud,
    clone: clone,
    mergeWithDefaults: mergeWithDefaults,
    loadLocalState: loadLocalState,
    saveLocalAndScheduleCloud: saveLocalAndScheduleCloud,
    flushAutoSaveNow: flushAutoSaveNow,
    connect: connect,
    pushPrivateState: pushPrivateState,
    publishLiveWebsite: publishLiveWebsite,
    uploadPublicPhoto: uploadPublicPhoto,
    extractPublicPhotoFilename: extractPublicPhotoFilename,
    deletePublicPhotoByFilename: deletePublicPhotoByFilename,
    deletePublicPhotoByUrl: deletePublicPhotoByUrl,
    pruneUnusedPublicPhotos: pruneUnusedPublicPhotos,
    clearAllPublicPhotos: clearAllPublicPhotos,
    listPublicPhotos: listPublicPhotos,
    getPublicBaseUrl: getPublicBaseUrl,
    readSavedSession: readSavedSession,
    signOut: signOut,
    isConnected: function () { return cloud.connected; },
    onStatusChange: function (fn) { statusListener = fn; }
  };
})(window);
