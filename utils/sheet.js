const STORAGE_MY_SHEET = 'sheetUrl';
const STORAGE_OTHER_SHEETS = 'otherSheetUrls';

async function getSheetUrl() {
  const result = await chrome.storage.local.get(STORAGE_MY_SHEET);
  return result[STORAGE_MY_SHEET] || '';
}

async function setSheetUrl(url) {
  await chrome.storage.local.set({ [STORAGE_MY_SHEET]: url });
}

async function getOtherSheetUrls() {
  const result = await chrome.storage.local.get(STORAGE_OTHER_SHEETS);
  const urls = result[STORAGE_OTHER_SHEETS];
  return Array.isArray(urls) ? urls.filter(Boolean) : [];
}

async function setOtherSheetUrls(urls) {
  await chrome.storage.local.set({ [STORAGE_OTHER_SHEETS]: Array.isArray(urls) ? urls : [] });
}

async function fetchFromSheet(sheetUrl) {
  const url = sheetUrl || await getSheetUrl();
  if (!url) throw new Error('Sheet URL not configured');
  const res = await fetch(url, { method: 'GET' });
  if (!res.ok) throw new Error(`Sheet fetch failed: ${res.status}`);
  const data = await res.json();
  return Array.isArray(data) ? data : (data.rows || []);
}

async function pushToSheet(jobs) {
  const url = await getSheetUrl();
  if (!url) throw new Error('Sheet URL not configured');
  const payload = jobs.map(j => {
    const jt = (j.jobType || '').toString().toLowerCase();
    return {
      jobUrl: j.jobUrl || '',
      company: j.company || '',
      jobTitle: j.jobTitle || '',
      location: j.location || '',
      platform: j.platform || '',
      jobType: jt === 'contract' ? 'contract' : '',
      appliedAt: j.appliedAt || Date.now()
    };
  });
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ rows: payload })
  });
  if (!res.ok) throw new Error(`Sheet push failed: ${res.status}`);
}

function normalizeJobFromSheet(row) {
  return {
    jobUrl: row.jobUrl || '',
    company: row.company || '',
    jobTitle: row.jobTitle || '',
    location: row.location || '',
    platform: row.platform || '',
    jobType: (row.jobType || '').toLowerCase() === 'contract' ? 'contract' : ''
  };
}

async function getRecommendations(contractOnly = false) {
  const otherUrls = await getOtherSheetUrls();
  if (otherUrls.length === 0) return [];

  const allFromOthers = [];
  for (const url of otherUrls) {
    try {
      const rows = await fetchFromSheet(url);
      allFromOthers.push(...rows.map(normalizeJobFromSheet));
    } catch (_) {}
  }

  const seen = new Set();
  const unique = [];
  for (const job of allFromOthers) {
    const id = getJobId(job);
    if (id && !seen.has(id)) {
      seen.add(id);
      unique.push(job);
    }
  }

  const recommended = [];
  for (const job of unique) {
    const applied = await hasJob(job);
    if (!applied) {
      if (contractOnly && job.jobType !== 'contract') continue;
      recommended.push(job);
    }
  }
  return recommended;
}
