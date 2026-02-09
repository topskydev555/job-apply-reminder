(function () {
  const listEl = document.getElementById('list');

  chrome.storage.local.get(['recommendationsCache'], (result) => {
    const jobs = result.recommendationsCache || [];
    chrome.storage.local.remove('recommendationsCache');
    if (!jobs.length) {
      listEl.innerHTML = '<span class="empty">No unapplied jobs found.</span>';
      return;
    }
    jobs.forEach(j => {
      const url = (j && j.url) || j;
      const title = (j && j.title) || url;
      const a = document.createElement('a');
      a.className = 'item';
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = title;
      listEl.appendChild(a);
    });
  });
})();
