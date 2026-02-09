function doGet(e) {
  const action = e.parameter.action || 'read';
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  const data = sheet.getDataRange().getValues();
  const headers = data[0] || [];
  const rows = data.slice(1).filter(r => r.some(c => c !== ''));
  const jobs = rows.map(row => {
    const obj = {};
    headers.forEach((h, i) => { obj[h] = row[i] || ''; });
    return obj;
  });
  return ContentService.createTextOutput(JSON.stringify(jobs))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  const data = JSON.parse(e.postData.contents);
  const jobs = data.jobs || [];
  const headers = ['url', 'title', 'appliedAt', 'jobType'];
  sheet.clear();
  sheet.appendRow(headers);
  jobs.forEach(j => {
    sheet.appendRow([
      j.url || '',
      j.title || '',
      j.appliedAt || '',
      j.jobType || 'permanent'
    ]);
  });
  return ContentService.createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}
