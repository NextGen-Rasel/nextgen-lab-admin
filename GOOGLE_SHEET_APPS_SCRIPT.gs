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

  // Endpoint 1: Fetch an uploaded Google Drive Portrait Photo as base64 for the 240x240 Studio Cropper
  if (params.photoId) {
    try {
      var file = DriveApp.getFileById(params.photoId);
      var mime = file.getMimeType() || "image/jpeg";
      var b64 = Utilities.base64Encode(file.getBlob().getBytes());
      return jsonResponse({ ok: true, dataUri: "data:" + mime + ";base64," + b64 });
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
  var cPhoto  = findCol(["portrait", "photo"]);

  function val(row, idx) {
    return idx >= 0 && idx < row.length ? String(row[idx] || "").trim() : "";
  }

  function extractDriveId(url) {
    if (!url) return "";
    var m = url.match(/[-\w]{25,}/);
    return m ? m[0] : "";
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
