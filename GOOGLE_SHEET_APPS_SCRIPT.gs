/**
 * NextGen Lab — Google Form Applicant & Drive Photo Bridge (Google Apps Script)
 *
 * HOW TO INSTALL (One-Time 60-Second Setup):
 * 1. Open your Google Form's linked Google Sheet ("NextGen Lab — Student Research Membership Application (Responses)").
 * 2. Click Extensions -> Apps Script.
 * 3. Replace all code in Code.gs with this script.
 * 4. Optional: Set SECRET_KEY below (and enter the same key in NextGen Studio -> Form Applicants -> Settings).
 * 5. Click Deploy -> New deployment -> Select type: "Web app"
 *    - Execute as: "Me"
 *    - Who has access: "Anyone"
 * 6. Click Deploy, authorize once, and paste the Web App URL into NextGen Studio -> Form Applicants!
 */

var SECRET_KEY = ""; // Optional: set e.g. "ngl-bau-2026" if you want a passkey check

function doGet(e) {
  var params = (e && e.parameter) || {};
  if (SECRET_KEY && params.key !== SECRET_KEY) {
    return jsonResponse({ ok: false, error: "Invalid access key." });
  }

  // Endpoint 0A: Remove approved or cleared applicant from Google Sheet AND linked Google Form
  if (params.action === "removeApplicant") {
    var targetEmail = String(params.email || "").trim().toLowerCase();
    var targetSid   = String(params.studentId || "").trim().toLowerCase();
    var targetName  = String(params.name || "").trim().toLowerCase();
    if (!targetEmail && !targetSid && !targetName) {
      return jsonResponse({ ok: false, error: "Missing applicant identifier." });
    }
    var ssDel = SpreadsheetApp.getActiveSpreadsheet();
    var shDel = ssDel.getSheets()[0];
    var vals = shDel.getDataRange().getDisplayValues();
    var removedRows = 0;
    var removedFormResponses = 0;

    if (vals && vals.length >= 2) {
      var hdrs = vals[0].map(function (h) { return String(h || "").trim().toLowerCase(); });
      function fCol(kws) {
        for (var k2 = 0; k2 < kws.length; k2++) {
          for (var c2 = 0; c2 < hdrs.length; c2++) {
            if (hdrs[c2].indexOf(kws[k2]) !== -1) return c2;
          }
        }
        return -1;
      }
      var colEm = fCol(["email"]);
      var colId = fCol(["student id"]);
      var colNm = fCol(["full name", "name"]);

      for (var rr = vals.length - 1; rr >= 1; rr--) {
        var rEm = colEm >= 0 ? String(vals[rr][colEm] || "").trim().toLowerCase() : "";
        var rId = colId >= 0 ? String(vals[rr][colId] || "").trim().toLowerCase() : "";
        var rNm = colNm >= 0 ? String(vals[rr][colNm] || "").trim().toLowerCase() : "";
        var matched = false;
        if (targetEmail && rEm && rEm === targetEmail) matched = true;
        else if (targetSid && rId && rId === targetSid) matched = true;
        else if (!targetEmail && !targetSid && targetName && rNm === targetName) matched = true;

        if (matched) {
          shDel.deleteRow(rr + 1);
          removedRows++;
        }
      }
    }

    try {
      var formUrl = shDel.getFormUrl();
      if (formUrl) {
        var form = FormApp.openByUrl(formUrl);
        var resps = form.getResponses();
        for (var fi = resps.length - 1; fi >= 0; fi--) {
          var fResp = resps[fi];
          var fEm = String(fResp.getRespondentEmail() || "").trim().toLowerCase();
          var itemMatch = false;
          var items = fResp.getItemResponses();
          for (var ii = 0; ii < items.length; ii++) {
            var ans = String(items[ii].getResponse() || "").trim().toLowerCase();
            if (!ans) continue;
            if ((targetEmail && ans === targetEmail) || (targetSid && ans === targetSid)) {
              itemMatch = true;
              break;
            }
          }
          if ((targetEmail && fEm === targetEmail) || itemMatch) {
            form.deleteResponse(fResp.getId());
            removedFormResponses++;
          }
        }
      }
    } catch (formErr) {}

    return jsonResponse({ ok: true, removedRows: removedRows, removedFormResponses: removedFormResponses });
  }

  // Endpoint 0: Fast Batch Drive Thumbnails (?thumbIds=id1,id2,...) — ~15 KB each via Google Drive getThumbnail()
  if (params.thumbIds) {
    var ids = String(params.thumbIds).split(",").map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 15);
    var thumbs = {};
    for (var t = 0; t < ids.length; t++) {
      try {
        var tf = DriveApp.getFileById(ids[t]);
        var tb = tf.getThumbnail();
        if (!tb && tf.getSize() <= 900000) tb = tf.getBlob();
        if (tb) {
          var tMime = tb.getContentType() || "image/jpeg";
          thumbs[ids[t]] = "data:" + tMime + ";base64," + Utilities.base64Encode(tb.getBytes());
        }
      } catch (e) {}
    }
    return jsonResponse({ ok: true, thumbs: thumbs });
  }

  // Endpoint 1: Fetch an uploaded Google Drive Portrait Photo as base64 for the 240x240 Studio Cropper
  if (params.photoId) {
    try {
      var file = DriveApp.getFileById(params.photoId);
      var mime = String(file.getMimeType() || "image/jpeg").toLowerCase();
      var useThumb = params.thumb === "1" || mime.indexOf("heic") !== -1 || mime.indexOf("heif") !== -1 || file.getSize() > 3000000;
      var blob = useThumb ? (file.getThumbnail() || file.getBlob()) : file.getBlob();
      var outMime = blob.getContentType() || mime || "image/jpeg";
      var b64 = Utilities.base64Encode(blob.getBytes());
      return jsonResponse({ ok: true, dataUri: "data:" + outMime + ";base64," + b64 });
    } catch (err) {
      return jsonResponse({ ok: false, error: "Could not read Drive photo: " + err.message });
    }
  }

  // Endpoint 2: List all Google Form applicant rows cleanly mapped
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheets()[0];
  var values = sheet.getDataRange().getDisplayValues();
  if (!values || values.length < 2) {
    return jsonResponse({ ok: true, applicants: [] });
  }

  var headers = values[0].map(function (h) { return String(h || "").trim().toLowerCase(); });
  function findCol(keywords) {
    for (var k = 0; k < keywords.length; k++) {
      var kw = keywords[k].toLowerCase();
      for (var c = 0; c < headers.length; c++) {
        if (headers[c].indexOf(kw) !== -1) return c;
      }
    }
    return -1;
  }

  var cTime   = findCol(["timestamp"]);
  var cEmail  = findCol(["email"]);
  var cName   = findCol(["full name", "name"]);
  var cPhone  = findCol(["mobile", "whatsapp", "phone"]);
  var cRg     = findCol(["researchgate"]);
  var cGs     = findCol(["scholar"]);
  var cTrack  = findCol(["program track", "applying"]);
  var cSid    = findCol(["student id"]);
  var cReg    = findCol(["registration"]);
  var cLevel  = findCol(["level", "semester"]);
  var cCgpa   = findCol(["cgpa"]);
  var cArea   = findCol(["research interest", "preferred research"]);
  var cSkills = findCol(["skills"]);
  var cExp    = findCol(["previous experience", "prior project"]);
  var cMotiv  = findCol(["why do you want", "motivation"]);
  var cCv     = findCol(["cv", "resume"]);
  var cPhoto  = findCol(["portrait", "photo", "image", "picture", "headshot", "avatar"]);

  function val(row, idx) {
    return idx >= 0 && idx < row.length ? String(row[idx] || "").trim() : "";
  }

  function extractDriveId(url) {
    var s = String(url || "").trim();
    if (!s) return "";
    var mQuery = s.match(/[?&]id=([-\w]{20,})/);
    if (mQuery) return mQuery[1];
    var mPath = s.match(/\/d\/([-\w]{20,})/);
    if (mPath) return mPath[1];
    var mAny = s.match(/[-\w]{25,}/);
    return mAny ? mAny[0] : "";
  }

  var out = [];
  for (var r = values.length - 1; r >= 1; r--) {
    var row = values[r];
    var nm = val(row, cName);
    if (!nm) continue;
    var photoUrl = val(row, cPhoto);
    out.push({
      rowNumber: r + 1,
      timestamp: val(row, cTime),
      name: nm,
      email: val(row, cEmail),
      phone: val(row, cPhone),
      rgUrl: val(row, cRg),
      scholarUrl: val(row, cGs),
      track: val(row, cTrack),
      studentId: val(row, cSid),
      regNo: val(row, cReg),
      levelSemester: val(row, cLevel),
      cgpa: val(row, cCgpa),
      researchInterest: val(row, cArea),
      skills: val(row, cSkills),
      experience: val(row, cExp),
      motivation: val(row, cMotiv),
      cvUrl: val(row, cCv),
      photoDriveUrl: photoUrl,
      photoDriveId: extractDriveId(photoUrl)
    });
  }

  return jsonResponse({ ok: true, applicants: out });
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
