const DEFAULT_API_URL = 'https://script.google.com/macros/s/AKfycbwHkUtiQJ-SqpfmJ6zXNWGtnBwrTghuLs0-7m_BUKwQ3GrjjOZeo96m_rE4AKNVzilp/exec';

document.getElementById('importBtn').addEventListener('click', async () => {
  const btn = document.getElementById('importBtn');
  btn.disabled = true;
  try {
    const { myApiUrl } = await chrome.storage.sync.get(['myApiUrl']);
    const url = myApiUrl || DEFAULT_API_URL;
    const res = await fetch(url + '?action=read');
    if (!res.ok) throw new Error('Import failed');
    const data = await res.json();
    const jobs = Array.isArray(data) ? data : (data.jobs || data.data || []);
    await chrome.storage.local.set({ appliedJobs: jobs });
    showStatus('Imported ' + jobs.length + ' jobs', 'success');
  } catch (e) {
    showStatus('Import failed: ' + (e.message || 'Unknown error'), 'error');
  } finally {
    btn.disabled = false;
  }
});

document.getElementById('exportBtn').addEventListener('click', async () => {
  const btn = document.getElementById('exportBtn');
  btn.disabled = true;
  try {
    const { appliedJobs } = await chrome.storage.local.get(['appliedJobs']);
    const jobs = appliedJobs || [];
    const { myApiUrl } = await chrome.storage.sync.get(['myApiUrl']);
    const url = myApiUrl || DEFAULT_API_URL;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'write', jobs })
    });
    if (!res.ok) throw new Error('Export failed');
    showStatus('Exported ' + jobs.length + ' jobs', 'success');
  } catch (e) {
    showStatus('Export failed: ' + (e.message || 'Unknown error'), 'error');
  } finally {
    btn.disabled = false;
  }
});

document.getElementById('contractOnly').addEventListener('change', async (e) => {
  await chrome.storage.sync.set({ contractOnly: e.target.checked });
});

document.getElementById('recommendBtn').addEventListener('click', async () => {
  const btn = document.getElementById('recommendBtn');
  btn.disabled = true;
  try {
    const { othersUrl } = await chrome.storage.sync.get(['othersUrl']);
    if (!othersUrl) {
      showStatus('Set Recommendations URL in Settings', 'error');
      return;
    }
    const res = await fetch(othersUrl + (othersUrl.includes('?') ? '&' : '?') + 'action=read');
    if (!res.ok) throw new Error('Failed to fetch');
    const data = await res.json();
    const allJobs = Array.isArray(data) ? data : (data.jobs || data.data || []);
    const { appliedJobs } = await chrome.storage.local.get(['appliedJobs']);
    const normalize = (u) => {
      try {
        const x = new URL(u);
        x.hash = '';
        return x.href.replace(/\/$/, '').toLowerCase();
      } catch { return (u || '').toLowerCase(); }
    };
    const applied = (appliedJobs || []).map(j => normalize((j && j.url) || j));
    const { contractOnly } = await chrome.storage.sync.get(['contractOnly']);
    let filtered = allJobs.filter(j => {
      const url = normalize((j && j.url) || j);
      return url && !applied.includes(url);
    });
    if (contractOnly) {
      filtered = filtered.filter(j => (j && j.jobType) === 'contract');
    }
    await chrome.storage.local.set({ recommendationsCache: filtered });
    chrome.tabs.create({ url: chrome.runtime.getURL('recommendations.html') });
    showStatus(filtered.length + ' recommendations', 'success');
  } catch (e) {
    showStatus('Recommendations failed: ' + (e.message || 'Unknown error'), 'error');
  } finally {
    btn.disabled = false;
  }
});

document.getElementById('settingsLink').addEventListener('click', (e) => {
  e.preventDefault();
  chrome.runtime.openOptionsPage();
});

async function init() {
  const { contractOnly } = await chrome.storage.sync.get(['contractOnly']);
  document.getElementById('contractOnly').checked = !!contractOnly;
}

function showStatus(msg, type) {
  let el = document.querySelector('.status');
  if (!el) {
    el = document.createElement('div');
    el.className = 'status';
    document.querySelector('.actions').appendChild(el);
  }
  el.textContent = msg;
  el.className = 'status ' + type;
  el.style.display = 'block';
  setTimeout(() => { el.style.display = 'none'; }, 3000);
}

init();
