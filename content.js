(function () {
  const normalizeUrl = (url) => {
    try {
      const u = new URL(url);
      u.hash = '';
      return u.href.replace(/\/$/, '');
    } catch {
      return url;
    }
  };

  const getJobInfo = () => {
    const url = normalizeUrl(window.location.href);
    const title = document.title || 'Untitled';
    return { url, title, appliedAt: Date.now() };
  };

  const createSaveButton = () => {
    const btn = document.createElement('button');
    btn.className = 'jat-save-btn';
    btn.textContent = 'Save Job';
    btn.id = 'jat-save-btn';
    document.body.appendChild(btn);
    return btn;
  };

  const showAlreadyAppliedBanner = () => {
    if (document.getElementById('jat-banner')) return;
    const banner = document.createElement('div');
    banner.id = 'jat-banner';
    banner.className = 'jat-banner';
    banner.innerHTML = 'You have already applied to this job. <button class="jat-banner-close" id="jat-banner-close">×</button>';
    document.body.appendChild(banner);
    document.getElementById('jat-banner-close').addEventListener('click', () => {
      banner.remove();
    });
  };

  const checkAlreadyApplied = async () => {
    try {
      const { appliedJobs } = await chrome.storage.local.get(['appliedJobs']);
      const jobs = appliedJobs || [];
      const current = normalizeUrl(window.location.href);
      const match = jobs.some(j => normalizeUrl(j.url || j) === current);
      if (match) showAlreadyAppliedBanner();
    } catch (_) {}
  };

  const init = async () => {
    await checkAlreadyApplied();

    let btn = document.getElementById('jat-save-btn');
    if (!btn) btn = createSaveButton();

    const { appliedJobs } = await chrome.storage.local.get(['appliedJobs']);
    const jobs = appliedJobs || [];
    const current = normalizeUrl(window.location.href);
    const alreadySaved = jobs.some(j => normalizeUrl((j && j.url) || j) === current);
    if (alreadySaved) {
      btn.textContent = 'Already Saved';
      btn.classList.add('saved');
    }

    btn.addEventListener('click', async () => {
      if (btn.classList.contains('saved')) return;
      try {
        const { contractOnly } = await chrome.storage.sync.get(['contractOnly']);
        const job = getJobInfo();
        job.jobType = contractOnly ? 'contract' : 'permanent';

        const { appliedJobs: existing } = await chrome.storage.local.get(['appliedJobs']);
        const list = existing || [];
        const normalized = list.map(j => (j && j.url) || j);
        if (normalized.some(u => normalizeUrl(u) === job.url)) return;

        list.push(job);
        await chrome.storage.local.set({ appliedJobs: list });
        btn.textContent = 'Saved';
        btn.classList.add('saved');
      } catch (_) {}
    });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
