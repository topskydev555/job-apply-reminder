/**
 * Deploy as Web app: Execute as Me, Who has access: Anyone.
 * Use the deployed URL in the extension Options.
 */

const SHEET_NAME = 'Sheet1';
const HEADERS = ['jobUrl', 'company', 'jobTitle', 'location', 'platform', 'appliedAt'];

function doGet(e) {
  const sheet = getSheet();
  const data = sheet.getDataRange().getValues();
  const rows = [];
  const headerRow = data[0] || [];
  const colIndex = (name) => headerRow.indexOf(name);

  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    if (!row || row.every(c => c === '' || c === null)) continue;
    rows.push({
      jobUrl: row[colIndex('jobUrl')] || '',
      company: row[colIndex('company')] || '',
      jobTitle: row[colIndex('jobTitle')] || '',
      location: row[colIndex('location')] || '',
      platform: row[colIndex('platform')] || '',
      appliedAt: row[colIndex('appliedAt')] || Date.now()
    });
  }

  return ContentService.createTextOutput(JSON.stringify(rows))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const payload = JSON.parse(e.postData.contents || '{}');
  const rows = payload.rows || [];

  if (rows.length === 0) return ContentService.createTextOutput('OK').setMimeType(ContentService.MimeType.TEXT);

  const sheet = getSheet();
  sheet.clear();
  sheet.appendRow(HEADERS);

  for (const r of rows) {
    sheet.appendRow([
      r.jobUrl || '',
      r.company || '',
      r.jobTitle || '',
      r.location || '',
      r.platform || '',
      r.appliedAt || ''
    ]);
  }

  return ContentService.createTextOutput('OK').setMimeType(ContentService.MimeType.TEXT);
}

function getSheet() {
  return SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME) ||
    SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
}
