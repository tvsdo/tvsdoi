// Google Apps Script Web App Backend for Invoice Master Pro
// Deployment ID: AKfycbzgdX7I_gxxlRA4iOPSGkFdzxwqEmHgm9I5OY1MfFbHjrqcc7rx1joZPghG7Co1Jrulcg
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents || "{}");
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheetName = data.action === "logActivity" ? "ActivityLogs" : "Snapshots";
    const sheet = ss.getSheetByName(sheetName) || ss.insertSheet(sheetName);
    sheet.appendRow([new Date(), data.profileId || "GUEST", data.action || "ping", JSON.stringify(data.payload || {})]);
    return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: err.message })).setMimeType(ContentService.MimeType.JSON);
  }
}
