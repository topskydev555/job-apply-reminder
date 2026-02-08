const countEl = document.getElementById('count');
const syncFromBtn = document.getElementById('syncFrom');
const syncToBtn = document.getElementById('syncTo');
const hintEl = document.getElementById('hint');
const optionsLink = document.getElementById('options');
const refreshRecBtn = document.getElementById('refreshRec');
const recListEl = document.getElementById('recList');

optionsLink.addEventListener('click', () => chrome.runtime.openOptionsPage());

async function refreshCount() {
  const jobs = await exportJobs();
  countEl.textContent = jobs.length;
}

async function doImport() {
  try {
    syncFromBtn.disabled = true;
    hintEl.textContent = 'Importing...';
    const rows = await fetchFromSheet();
    const n = await importJobs(rows);
    hintEl.textContent = `Imported ${n} jobs`;
    await refreshCount();
  } catch (e) {
    hintEl.textContent = e.message || 'Import failed';
  } finally {
    syncFromBtn.disabled = false;
  }
}

async function doExport() {
  try {
    syncToBtn.disabled = true;
    hintEl.textContent = 'Exporting...';
    const jobs = await exportJobs();
    await pushToSheet(jobs);
    hintEl.textContent = `Exported ${jobs.length} jobs`;
  } catch (e) {
    hintEl.textContent = e.message || 'Export failed';
  } finally {
    syncToBtn.disabled = false;
  }
}

async function loadRecommendations() {
  recListEl.innerHTML = '';
  try {
    refreshRecBtn.disabled = true;
    const jobs = await getRecommendations();
    if (jobs.length === 0) {
      recListEl.innerHTML = '<p class="rec-item">No recommendations. Add Other Sheet URLs in Options.</p>';
    } else {
      jobs.forEach(j => {
        const item = document.createElement('div');
        item.className = 'rec-item';
        const label = [j.jobTitle, j.company].filter(Boolean).join(' at ') || 'Job';
        const meta = [j.company, j.location].filter(Boolean).join(' · ');
        const link = j.jobUrl
          ? `<a href="${j.jobUrl}" target="_blank" rel="noopener">${escapeHtml(label)}</a>`
          : `<span>${escapeHtml(label)}</span>`;
        item.innerHTML = `${link}${meta ? `<div class="meta">${escapeHtml(meta)}</div>` : ''}`;
        recListEl.appendChild(item);
      });
    }
  } catch (e) {
    recListEl.innerHTML = `<p class="rec-item">${escapeHtml(e.message || 'Failed')}</p>`;
  } finally {
    refreshRecBtn.disabled = false;
  }
}

function escapeHtml(s) {
  const div = document.createElement('div');
  div.textContent = s;
  return div.innerHTML;
}

getSheetUrl().then(url => {
  hintEl.textContent = url ? 'Click Export before closing to backup to Sheet' : 'Configure Sheet URL in Options';
});

syncFromBtn.addEventListener('click', doImport);
syncToBtn.addEventListener('click', doExport);
refreshRecBtn.addEventListener('click', loadRecommendations);

refreshCount();
loadRecommendations();
