/**
 * CBHS Members Centre proof of concept: spreadsheet API.
 * Bound to the "CBHS Dummy Data" Google Sheet. Dummy data only.
 *
 * GET  -> every data tab as JSON: { policies: [...], members: [...], ... }
 * POST -> { action: "append", tab, row }  or  { action: "update", tab, idField, id, patch }
 */
var SKIP_TABS = ["README", "lookups"];
var WRITABLE_TABS = ["dismissals", "claims", "claim_items", "extras_limits", "inbox_messages", "members"];

function doGet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var tz = ss.getSpreadsheetTimeZone();
  var out = {};
  ss.getSheets().forEach(function (sheet) {
    var name = sheet.getName();
    if (SKIP_TABS.indexOf(name) !== -1) return;
    var values = sheet.getDataRange().getValues();
    var head = values.shift();
    out[name] = values
      .filter(function (r) { return r.join("") !== ""; })
      .map(function (r) {
        var rec = {};
        head.forEach(function (key, i) { if (key) rec[key] = toJson(r[i], tz); });
        return rec;
      });
  });
  return json(out);
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var req = JSON.parse(e.postData.contents);
    if (WRITABLE_TABS.indexOf(req.tab) === -1) return json({ error: "Tab is not writable: " + req.tab });
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(req.tab);
    if (!sheet) return json({ error: "Unknown tab: " + req.tab });
    var head = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];

    if (req.action === "append") {
      sheet.appendRow(head.map(function (key) { return fromJson(req.row[key]); }));
      return json({ ok: true });
    }
    if (req.action === "update") {
      var idCol = head.indexOf(req.idField);
      if (idCol === -1) return json({ error: "Unknown id field: " + req.idField });
      var ids = sheet.getRange(2, idCol + 1, Math.max(sheet.getLastRow() - 1, 1), 1).getValues();
      for (var i = 0; i < ids.length; i++) {
        if (String(ids[i][0]) === String(req.id)) {
          Object.keys(req.patch).forEach(function (key) {
            var col = head.indexOf(key);
            if (col !== -1) sheet.getRange(i + 2, col + 1).setValue(fromJson(req.patch[key]));
          });
          return json({ ok: true });
        }
      }
      return json({ error: "Row not found: " + req.id });
    }
    return json({ error: "Unknown action: " + req.action });
  } catch (err) {
    return json({ error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// Dates go out as "yyyy-MM-dd" (or with a time) in the sheet's own time zone, so they never shift a day.
function toJson(v, tz) {
  if (Object.prototype.toString.call(v) === "[object Date]") {
    var time = Utilities.formatDate(v, tz, "HH:mm");
    return Utilities.formatDate(v, tz, time === "00:00" ? "yyyy-MM-dd" : "yyyy-MM-dd'T'HH:mm");
  }
  return v;
}
function fromJson(v) {
  if (v === null || v === undefined) return "";
  if (typeof v === "string" && /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?/.test(v)) {
    var p = v.split(/[-T:]/).map(Number);
    return new Date(p[0], p[1] - 1, p[2], p[3] || 0, p[4] || 0);
  }
  return v;
}
function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
