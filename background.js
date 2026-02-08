importScripts('utils/jobHash.js', 'utils/storage.js', 'utils/sheet.js');

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'CHECK_JOB') {
    hasJob(msg.job).then(isDuplicate => sendResponse({ isDuplicate })).catch(() => sendResponse({ isDuplicate: false }));
    return true;
  }
  if (msg.type === 'ADD_JOB') {
    addJob(msg.job).then(ok => sendResponse({ ok })).catch(() => sendResponse({ ok: false }));
    return true;
  }
});

chrome.runtime.onStartup.addListener(() => syncFromSheet());
chrome.runtime.onInstalled.addListener(() => syncFromSheet());

async function syncFromSheet() {
  try {
    const url = await getSheetUrl();
    if (!url) return;
    const rows = await fetchFromSheet();
    if (rows.length) await importJobs(rows);
  } catch (_) {}
}

chrome.runtime.onSuspend.addListener(() => {});
