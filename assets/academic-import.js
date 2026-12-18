/*!
 * NextGen Studio — Academic Importers & Applicant Analytics Classifier (academic-import.js)
 * 1) Crossref DOI single/bulk paper fetcher & auto-classifier
 * 2) OpenAlex + ORCID Public API scanner for Lab Head (0000-0002-7589-4403)
 * 3) Smart Funded Project text parser + BAU funding agency presets
 * 4) Google Form Applicant importer (Live Google Apps Script Web App + full 17-column CSV parity)
 */
(function (window) {
  "use strict";

  var COMMON_FUNDERS = [
    "Bangladesh Agricultural University Research System (BAURES)",
    "University Grants Commission (UGC), Bangladesh",
    "Krishi Gobeshona Foundation (KGF)",
    "Ministry of Science and Technology (MoST), Bangladesh",
    "Department of Fisheries, Ministry of Fisheries and Livestock",
    "Bangladesh Agricultural Research Council (BARC)",
    "Information and Communication Technology (ICT) Division, Bangladesh"
  ];

  function classifyPublication(typeStr, venueStr) {
    var t = String(typeStr || "").toLowerCase();
    var v = String(venueStr || "").toLowerCase();
    if (t.indexOf("book") !== -1 || t.indexOf("monograph") !== -1) return "books";
    if (
      t.indexOf("proceedings") !== -1 ||
      t.indexOf("conference") !== -1 ||
      /\b(conference|symposium|proceedings|annual international meeting|asabe|workshop|congress)\b/i.test(v)
    ) {
      return "conferences";
    }
    if (/\b(bangladesh|j\.\s*bangladesh|jbau|mymensingh|dhaka|progressive agriculture|fundamental and applied agriculture|bau|krishi|bina|bari|brri|rajshahi|khulna|sylhet|chittagong|gazipur)\b/i.test(v)) {
      return "localJournals";
    }
    return "intlJournals";
  }

  function extractDoi(str) {
    var m = String(str || "").trim().match(/(10\.\d{4,9}\/[-._;()/:A-Z0-9]+)/i);
    return m ? m[1].replace(/[.,;\s]+$/, "") : "";
  }

  function extractAllDois(str) {
    var matches = String(str || "").match(/10\.\d{4,9}\/[-._;()/:A-Z0-9]+/ig) || [];
    var seen = {};
    var out = [];
    matches.forEach(function (raw) {
      var clean = raw.replace(/[.,;\s]+$/, "");
      var low = clean.toLowerCase();
      if (clean && !seen[low]) {
        seen[low] = true;
        out.push(clean);
      }
    });
    return out;
  }

  function fetchPaperByDoi(rawDoiOrUrl) {
    var doi = extractDoi(rawDoiOrUrl);
    if (!doi) {
      return Promise.reject(new Error("Please enter a valid DOI (for example: 10.1016/j.atech.2025.100773)."));
    }
    return fetch("https://api.crossref.org/works/" + encodeURIComponent(doi))
      .then(function (r) {
        if (!r.ok) throw new Error("DOI not found on Crossref (HTTP " + r.status + ").");
        return r.json();
      })
      .then(function (data) {
        var w = (data && data.message) || {};
        var title = Array.isArray(w.title) && w.title[0] ? String(w.title[0]).replace(/\s+/g, " ").trim() : "";
        var venue = (Array.isArray(w["container-title"]) && w["container-title"][0]) ||
                    (w.event && w.event.name) ||
                    w.publisher || "";
        var dp = (w["published-print"] && w["published-print"]["date-parts"] && w["published-print"]["date-parts"][0]) ||
                 (w["published-online"] && w["published-online"]["date-parts"] && w["published-online"]["date-parts"][0]) ||
                 (w.published && w.published["date-parts"] && w.published["date-parts"][0]) ||
                 (w["journal-issue"] && w["journal-issue"]["published-print"] && w["journal-issue"]["published-print"]["date-parts"] && w["journal-issue"]["published-print"]["date-parts"][0]) ||
                 (w.issued && w.issued["date-parts"] && w.issued["date-parts"][0]) ||
                 (w.created && w.created["date-parts"] && w.created["date-parts"][0]);
        var year = dp && dp[0] ? String(dp[0]) : String(new Date().getFullYear());
        var authors = Array.isArray(w.author)
          ? w.author.map(function (a) {
              return [a.given, a.family].filter(Boolean).join(" ").trim();
            }).filter(Boolean).join(", ")
          : "";
        var cat = classifyPublication(w.type, venue);
        return {
          year: year,
          title: title,
          authors: authors,
          venue: String(venue || "").replace(/\s+/g, " ").trim(),
          url: "https://doi.org/" + doi,
          category: cat
        };
      });
  }

  function normalizeTitleKey(t) {
    return String(t || "").toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 65);
  }

  function collectExistingPubKeys(publicationsState) {
    var titleSet = {};
    var doiSet = {};
    ["intlJournals", "localJournals", "conferences", "books"].forEach(function (k) {
      (publicationsState[k] || []).forEach(function (p) {
        var tk = normalizeTitleKey(p.title);
        if (tk) titleSet[tk] = true;
        var d = extractDoi(p.url);
        if (d) doiSet[d.toLowerCase()] = true;
      });
    });
    return { titleSet: titleSet, doiSet: doiSet };
  }

  function extractOrcidId(input) {
    var m = String(input || "").match(/(\d{4}-\d{4}-\d{4}-\d{3}[\dX])/i);
    return m ? m[1].toUpperCase() : "0000-0002-7589-4403";
  }

  function scanOrcidWorks(orcidInput, publicationsState) {
    var orcid = extractOrcidId(orcidInput);
    var existing = collectExistingPubKeys(publicationsState || {});
    var openAlexUrl = "https://api.openalex.org/works?filter=author.orcid:https://orcid.org/" + encodeURIComponent(orcid) + "&sort=publication_year:desc&per-page=40";

    return fetch(openAlexUrl)
      .then(function (r) {
        if (!r.ok) throw new Error("OpenAlex HTTP " + r.status);
        return r.json();
      })
      .then(function (data) {
        var results = (data && data.results) || [];
        if (!results.length) throw new Error("Empty OpenAlex set, trying ORCID direct API");
        return results.map(function (w) {
          var title = String(w.display_name || w.title || "").trim();
          var year = String(w.publication_year || "");
          var loc = w.primary_location || {};
          var src = loc.source || {};
          var venue = String(src.display_name || "").trim();
          var doiUrl = String(w.doi || loc.landing_page_url || "").trim();
          var authors = Array.isArray(w.authorships)
            ? w.authorships.map(function (au) { return au.author && au.author.display_name; }).filter(Boolean).join(", ")
            : "";
          var cat = classifyPublication(w.type || src.type, venue);
          var d = extractDoi(doiUrl);
          var already = !!(existing.titleSet[normalizeTitleKey(title)] || (d && existing.doiSet[d.toLowerCase()]));
          return {
            year: year,
            title: title,
            authors: authors,
            venue: venue,
            url: doiUrl,
            category: cat,
            alreadyAdded: already
          };
        }).filter(function (x) { return x.title.length > 5; });
      })
      .catch(function () {
        return fetch("https://pub.orcid.org/v3.0/" + encodeURIComponent(orcid) + "/works", {
          headers: { "Accept": "application/json" }
        })
          .then(function (r2) {
            if (!r2.ok) throw new Error("Could not reach ORCID API (HTTP " + r2.status + ").");
            return r2.json();
          })
          .then(function (oData) {
            var groups = (oData && oData.group) || [];
            return groups.map(function (g) {
              var s = (g["work-summary"] && g["work-summary"][0]) || {};
              var title = (s.title && s.title.title && s.title.title.value) || "";
              var year = (s["publication-date"] && s["publication-date"].year && s["publication-date"].year.value) || "";
              var venue = (s["journal-title"] && s["journal-title"].value) || "";
              var extIds = (s["external-ids"] && s["external-ids"]["external-id"]) || [];
              var doiVal = "";
              extIds.forEach(function (eid) {
                if (!doiVal && String(eid["external-id-type"] || "").toLowerCase() === "doi") {
                  doiVal = eid["external-id-value"] || "";
                }
              });
              var url = doiVal ? ("https://doi.org/" + extractDoi(doiVal)) : ((s.url && s.url.value) || "");
              var cat = classifyPublication(s.type, venue);
              var d = extractDoi(url);
              var already = !!(existing.titleSet[normalizeTitleKey(title)] || (d && existing.doiSet[d.toLowerCase()]));
              return {
                year: String(year || ""),
                title: String(title || "").trim(),
                authors: "",
                venue: String(venue || "").trim(),
                url: url,
                category: cat,
                alreadyAdded: already
              };
            }).filter(function (x) { return x.title.length > 5; });
          });
      });
  }

  function parseSmartProjectText(raw) {
    var text = String(raw || "").replace(/\r/g, "\n").trim();
    if (!text) return null;

    var rangeRe = /\b(20\d{2})\s*(?:[\u2013\u2014\-]|to)\s*(20\d{2}|Present|Ongoing)\b/i;
    var singleYearRe = /\b(20\d{2})\b/;
    var date = new Date().getFullYear() + " \u2013 Present";
    var matchedDateRaw = "";

    var rm = text.match(rangeRe);
    if (rm) {
      matchedDateRaw = rm[0];
      var endPart = /^ongoing$/i.test(rm[2]) ? "Present" : rm[2];
      date = rm[1] + " \u2013 " + (endPart.charAt(0).toUpperCase() + endPart.slice(1).toLowerCase());
    } else {
      var ym = text.match(singleYearRe);
      if (ym) {
        matchedDateRaw = ym[0];
        date = ym[1];
      }
    }

    var grantMatch = text.match(/((?:Project|Grant|Award|Ref)\.?\s*(?:no\.?|number|#)?\s*[:\-]?\s*[A-Z0-9\/\-_.]+)/i);
    var grantNo = grantMatch ? grantMatch[1].trim() : "";

    var role = "Principal Investigator";
    if (/\b(co-investigator|co-pi|co\s+principal)\b/i.test(text)) role = "Co-Investigator";
    else if (/\b(team member|member|associate)\b/i.test(text)) role = "Team Member";

    var funder = "";
    if (/\bbaures\b/i.test(text)) funder = COMMON_FUNDERS[0];
    else if (/\bugc\b|university grants commission/i.test(text)) funder = COMMON_FUNDERS[1];
    else if (/\bkgf\b|krishi gobeshona/i.test(text)) funder = COMMON_FUNDERS[2];
    else if (/\bmost\b|ministry of science/i.test(text)) funder = COMMON_FUNDERS[3];
    else if (/department of fisheries/i.test(text)) funder = COMMON_FUNDERS[4];
    else if (/\bbarc\b|agricultural research council/i.test(text)) funder = COMMON_FUNDERS[5];
    else if (/\bict\s+division\b/i.test(text)) funder = COMMON_FUNDERS[6];
    else {
      var fm = text.match(/(?:funded by|funding(?:\s*agency)?|supported by|agency|sponsor)\s*[:\-]?\s*([^\n,;]+)/i);
      if (fm) funder = fm[1].trim();
    }

    var firstLine = text.split("\n")[0];
    if (grantNo) firstLine = firstLine.replace(grantNo, "");
    if (matchedDateRaw) firstLine = firstLine.replace(matchedDateRaw, "");
    firstLine = firstLine
      .replace(/\((?:20\d{2}[^)]*)\)/g, "")
      .replace(/(?:,|\s)*\b(?:funded by|funding(?:\s*agency)?|supported by|agency|sponsor)\s*[:\-]?\s*[^,;.\n]*/ig, "")
      .replace(/(?:,|\s)*\brole\s*[:\-]?\s*(?:principal investigator|co-investigator|co-pi|team member|pi)\b/ig, "")
      .replace(/^[\d.\-)\s]+/, "")
      .replace(/[,;:\-\s]+$/, "")
      .replace(/\s{2,}/g, " ")
      .trim();

    return {
      title: firstLine,
      role: role,
      date: date,
      funder: funder || COMMON_FUNDERS[0],
      grantNo: grantNo
    };
  }

  function inferCohortFromApplicant(app) {
    var tr = String((app.track || "") + " " + (app.levelSemester || "")).toLowerCase();
    if (tr.indexOf("ph.d") !== -1 || tr.indexOf("phd") !== -1 || tr.indexOf("doctoral") !== -1) return "phd";
    if (/\b(m\.?\s*s\.?|m\.?\s*sc\.?|master)\b/i.test(tr)) {
      return /\b(research|thesis|defense|defence|3rd|sem(?:ester)?\s*[\-:]?\s*3|final)\b/i.test(tr) ? "msResearch" : "msReading";
    }
    if (/\b(level[\s\-:]*4|l[\s\-:]*4|l4s[12]|4th\s*year|4\s*[\/\-]\s*[12])\b/i.test(tr)) return "ug4";
    return "ug3";
  }

  function classifyLevelGroup(app) {
    var c = inferCohortFromApplicant(app);
    if (c === "phd") return "phd";
    if (c === "msReading" || c === "msResearch") return "ms";
    if (c === "ug4") return "ug4";
    return "ug3";
  }

  function parseNumericCgpa(raw) {
    var m = String(raw || "").match(/([0-4]\.\d{1,3}|\b[34]\b)/);
    if (!m) return null;
    var v = parseFloat(m[1]);
    if (isNaN(v) || v <= 0 || v > 4.0) return null;
    return Math.round(v * 1000) / 1000;
  }

  function extractIntakeYear(ts) {
    var m = String(ts || "").match(/\b(20\d{2})\b/);
    return m ? m[1] : "";
  }

  function classifyResearchTopic(interestStr) {
    var s = String(interestStr || "").toLowerCase();
    if (!s) return "General Smart Agriculture";
    if (/\b(irrigat|water|moisture|solar\s*pump|drip|hydrolog)\b/.test(s)) return "Smart Irrigation & Water";
    if (/\b(fish|aqua|biofloc|pond|marine|feed)\b/.test(s)) return "Precision Aquaculture";
    if (/\b(poultry|livestock|egg|incubat|broiler|cattle|dairy)\b/.test(s)) return "Smart Poultry & Livestock";
    if (/\b(hydropon|vertical|indoor|greenhouse|led|controlled[\-\s]*environment)\b/.test(s)) return "Hydroponics & Indoor Ag";
    if (/\b(machin|tractor|harvester|ergonom|vibrat|cad|solidworks|fabricat|mechan)\b/.test(s)) return "Ag Machinery & Design";
    if (/\b(ai|vision|deep\s*learning|machine\s*learning|neural|spectro|model|data|drone|remote\s*sensing|iot|sensor)\b/.test(s)) return "AI, IoT & Machine Vision";
    return "Other Smart Agriculture";
  }

  function cleanApplicantSkills(rawSkills) {
    return String(rawSkills || "")
      .split(",")
      .map(function (s) { return s.trim(); })
      .filter(function (s) {
        return s && !/^beginner/i.test(s);
      })
      .join(", ");
  }

  function extractDriveFileId(url) {
    var s = String(url || "").trim();
    if (!s) return "";
    var mq = s.match(/[?&]id=([-\w]{20,})/);
    if (mq) return mq[1];
    var mp = s.match(/\/d\/([-\w]{20,})/);
    if (mp) return mp[1];
    var ma = s.match(/[-\w]{25,}/);
    return ma ? ma[0] : "";
  }

  function enrichApplicant(a) {
    var pUrl = String(a.photoDriveUrl || "").trim();
    if (!a.photoDriveId && pUrl) {
      a.photoDriveId = extractDriveFileId(pUrl);
    }
    a.suggestedCohort = inferCohortFromApplicant(a);
    a.levelGroup = classifyLevelGroup(a);
    a.cleanedSkills = cleanApplicantSkills(a.skills);
    a.numericCgpa = parseNumericCgpa(a.cgpa);
    a.intakeYear = extractIntakeYear(a.timestamp);
    a.researchDomain = classifyResearchTopic(a.researchInterest);
    return a;
  }

  function fetchGoogleSheetApplicants(apiUrl, apiKey) {
    var u = String(apiUrl || "").trim();
    if (!u) return Promise.reject(new Error("Paste your Google Sheet Web App URL first (or upload a .csv file)."));
    var sep = u.indexOf("?") === -1 ? "?" : "&";
    var full = u + (apiKey ? sep + "key=" + encodeURIComponent(apiKey) : "");
    return fetch(full, { method: "GET", cache: "no-store" })
      .then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      })
      .then(function (data) {
        if (!data || data.ok === false) throw new Error((data && data.error) || "Invalid response from Google Sheet script.");
        return (data.applicants || []).map(enrichApplicant);
      });
  }

  function fetchGoogleDrivePhotoDataUri(apiUrl, apiKey, driveFileId, preferThumb) {
    var u = String(apiUrl || "").trim();
    if (!u || !driveFileId) return Promise.reject(new Error("Missing Drive photo ID or Sheet Web App URL."));
    var sep = u.indexOf("?") === -1 ? "?" : "&";
    var full = u + sep + "photoId=" + encodeURIComponent(driveFileId) +
      (preferThumb ? "&thumb=1" : "") +
      (apiKey ? "&key=" + encodeURIComponent(apiKey) : "");
    return fetch(full, { method: "GET", cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d || !d.ok || !d.dataUri) throw new Error((d && d.error) || "Could not load Drive photo.");
        return d.dataUri;
      });
  }

  function fetchGoogleDriveThumbBatch(apiUrl, apiKey, driveFileIds) {
    var u = String(apiUrl || "").trim();
    var ids = (driveFileIds || []).filter(Boolean);
    if (!u || !ids.length) return Promise.resolve({ supported: false, thumbs: {} });
    var sep = u.indexOf("?") === -1 ? "?" : "&";
    var full = u + sep + "thumbIds=" + encodeURIComponent(ids.join(",")) + (apiKey ? "&key=" + encodeURIComponent(apiKey) : "");
    return fetch(full, { method: "GET", cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d && d.ok && d.thumbs && typeof d.thumbs === "object") {
          return { supported: true, thumbs: d.thumbs };
        }
        return { supported: false, thumbs: {} };
      })
      .catch(function () {
        return { supported: false, thumbs: {} };
      });
  }

  function removeApplicantFromGoogleSheet(apiUrl, apiKey, appObj) {
    var u = String(apiUrl || "").trim();
    if (!u || !appObj) return Promise.resolve({ ok: false });
    var sep = u.indexOf("?") === -1 ? "?" : "&";
    var full = u + sep + "action=removeApplicant" +
      "&email=" + encodeURIComponent(String(appObj.email || "").trim()) +
      "&studentId=" + encodeURIComponent(String(appObj.studentId || "").trim()) +
      "&name=" + encodeURIComponent(String(appObj.name || "").trim()) +
      (apiKey ? "&key=" + encodeURIComponent(apiKey) : "");
    return fetch(full, { method: "GET", cache: "no-store" })
      .then(function (r) { return r.json(); })
      .catch(function () { return { ok: false }; });
  }

  function parseCsvRows(csvText) {
    var rows = [];
    var row = [];
    var cur = "";
    var inQuotes = false;
    for (var i = 0; i < csvText.length; i++) {
      var ch = csvText[i];
      if (inQuotes) {
        if (ch === '"' && csvText[i + 1] === '"') {
          cur += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          cur += ch;
        }
      } else {
        if (ch === '"') inQuotes = true;
        else if (ch === ",") { row.push(cur); cur = ""; }
        else if (ch === "\n") { row.push(cur); rows.push(row); row = []; cur = ""; }
        else if (ch !== "\r") cur += ch;
      }
    }
    if (cur.length || row.length) { row.push(cur); rows.push(row); }
    return rows;
  }

  function parseApplicantsCsv(csvText) {
    var matrix = parseCsvRows(String(csvText || ""));
    if (matrix.length < 2) return [];
    var headers = matrix[0].map(function (h) { return String(h || "").trim().toLowerCase(); });
    function col(kws) {
      for (var k = 0; k < kws.length; k++) {
        for (var c = 0; c < headers.length; c++) {
          if (headers[c].indexOf(kws[k]) !== -1) return c;
        }
      }
      return -1;
    }
    var cTime = col(["timestamp", "submitted", "date"]);
    var cEmail = col(["email"]);
    var cName = col(["full name", "name"]);
    var cPhone = col(["mobile", "whatsapp", "phone"]);
    var cRg = col(["researchgate"]);
    var cGs = col(["scholar"]);
    var cTrack = col(["program track", "applying"]);
    var cSid = col(["student id"]);
    var cReg = col(["registration"]);
    var cLevel = col(["level", "semester"]);
    var cCgpa = col(["cgpa"]);
    var cArea = col(["research interest", "preferred research"]);
    var cSkills = col(["skills"]);
    var cExp = col(["previous experience", "prior project", "experience"]);
    var cMotiv = col(["why do you want", "motivation", "agricultural problem"]);
    var cCv = col(["cv", "resume"]);
    var cPhoto = col(["portrait", "photo", "image", "picture", "headshot", "avatar"]);

    function g(r, idx) { return idx >= 0 && idx < r.length ? String(r[idx] || "").trim() : ""; }
    var out = [];
    for (var i = matrix.length - 1; i >= 1; i--) {
      var r = matrix[i];
      var nm = g(r, cName);
      if (!nm) continue;
      var pUrl = g(r, cPhoto);
      var dm = pUrl.match(/[-\w]{25,}/);
      var app = enrichApplicant({
        rowNumber: i + 1,
        timestamp: g(r, cTime),
        name: nm,
        email: g(r, cEmail),
        phone: g(r, cPhone),
        rgUrl: g(r, cRg),
        scholarUrl: g(r, cGs),
        track: g(r, cTrack),
        studentId: g(r, cSid),
        regNo: g(r, cReg),
        levelSemester: g(r, cLevel),
        cgpa: g(r, cCgpa),
        researchInterest: g(r, cArea),
        skills: g(r, cSkills),
        experience: g(r, cExp),
        motivation: g(r, cMotiv),
        cvUrl: g(r, cCv),
        photoDriveUrl: pUrl,
        photoDriveId: dm ? dm[0] : ""
      });
      out.push(app);
    }
    return out;
  }

  window.NGLImport = {
    COMMON_FUNDERS: COMMON_FUNDERS,
    extractDoi: extractDoi,
    extractAllDois: extractAllDois,
    fetchPaperByDoi: fetchPaperByDoi,
    scanOrcidWorks: scanOrcidWorks,
    parseSmartProjectText: parseSmartProjectText,
    enrichApplicant: enrichApplicant,
    fetchGoogleSheetApplicants: fetchGoogleSheetApplicants,
    fetchGoogleDrivePhotoDataUri: fetchGoogleDrivePhotoDataUri,
    fetchGoogleDriveThumbBatch: fetchGoogleDriveThumbBatch,
    removeApplicantFromGoogleSheet: removeApplicantFromGoogleSheet,
    parseApplicantsCsv: parseApplicantsCsv
  };
})(window);
