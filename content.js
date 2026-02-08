(function () {
  const JOB_PATH_KEYWORDS = ['job', 'jobs', 'career', 'careers', 'position', 'positions', 'apply', 'opening', 'vacancy'];

  function getPlatformFromHost() {
    const host = window.location.hostname;
    const parts = host.replace(/^www\./, '').split('.');
    return parts.length >= 2 ? parts.slice(-2).join('.') : host;
  }

  function parseJsonLd() {
    const scripts = document.querySelectorAll('script[type="application/ld+json"]');
    for (const s of scripts) {
      try {
        const data = JSON.parse(s.textContent);
        const items = Array.isArray(data) ? data : [data];
        for (const item of items) {
          const isJobPosting = (i) => i && (Array.isArray(i['@type']) ? i['@type'].includes('JobPosting') : i['@type'] === 'JobPosting');
          const job = item['@graph'] ? item['@graph'].find(isJobPosting) : (isJobPosting(item) ? item : null);
          if (job) {
            const hiringOrg = job.hiringOrganization || {};
            const org = typeof hiringOrg === 'object' ? hiringOrg : { name: '' };
            return {
              jobTitle: job.title || '',
              company: (org.name || '').trim(),
              location: (() => {
                const loc = job.jobLocation;
                if (Array.isArray(loc)) {
                  const first = loc[0];
                  return first?.address?.addressLocality || first?.address?.streetAddress || (typeof first === 'string' ? first : '') || '';
                }
                if (loc?.address) return loc.address.addressLocality || loc.address.streetAddress || '';
                return typeof loc === 'string' ? loc : '';
              })()
            };
          }
        }
      } catch (_) {}
    }
    return null;
  }

  function parseMeta() {
    const ogTitle = document.querySelector('meta[property="og:title"]')?.getAttribute('content')?.trim();
    const ogSite = document.querySelector('meta[property="og:site_name"]')?.getAttribute('content')?.trim();
    const desc = document.querySelector('meta[name="description"]')?.getAttribute('content')?.trim();
    if (ogTitle || ogSite) {
      return {
        jobTitle: ogTitle || '',
        company: ogSite || '',
        location: ''
      };
    }
    return null;
  }

  function parseDom() {
    const selectors = {
      title: 'h1, [data-job-title], [data-testid*="job-title"], [class*="job-title"], [class*="JobTitle"], .job-title, .posting-headline h2, .app-title',
      company: '[data-company-name], [data-testid*="employer"], [class*="company-name"], [class*="employer"], .company-name, .employer-name',
      location: '[data-testid*="location"], [class*="location"], .location, .job-location'
    };
    const getText = (sel) => {
      const el = document.querySelector(sel);
      return el?.textContent?.trim() || '';
    };
    const jobTitle = getText(selectors.title);
    const company = getText(selectors.company);
    const location = getText(selectors.location);
    if (jobTitle || company) return { jobTitle, company, location };
    return null;
  }

  function parseTitle() {
    const title = document.title?.trim() || '';
    if (title.length < 5) return null;
    const parts = title.split(/[\|\-\–—·]/).map(s => s.trim()).filter(Boolean);
    if (parts.length >= 2) return { jobTitle: parts[0], company: parts[parts.length - 1], location: '' };
    if (parts.length === 1 && parts[0].length > 10) return { jobTitle: parts[0], company: '', location: '' };
    return null;
  }

  function looksLikeJobPage() {
    const path = (window.location.pathname || '').toLowerCase();
    const hasPath = JOB_PATH_KEYWORDS.some(k => path.includes(k));
    const hasJsonLd = document.querySelector('script[type="application/ld+json"]');
    const hasMeta = document.querySelector('meta[property="og:title"]');
    const hasH1 = document.querySelector('h1');
    return hasPath || !!hasJsonLd || !!hasMeta || !!hasH1;
  }

  function extractJobData() {
    if (!looksLikeJobPage()) return null;
    const data = parseJsonLd() || parseMeta() || parseDom() || parseTitle();
    if (!data) return null;
    const jobTitle = (data.jobTitle || document.title || '').trim();
    const company = (data.company || '').trim();
    if (!jobTitle && !company) return null;
    const platform = getPlatformFromHost();
    return {
      jobUrl: window.location.href,
      jobTitle: jobTitle || '(Untitled)',
      company,
      location: (data.location || '').trim(),
      platform
    };
  }

  function showDuplicateBanner() {
    if (document.getElementById('jat-duplicate-banner')) return;
    const banner = document.createElement('div');
    banner.id = 'jat-duplicate-banner';
    banner.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:999999;background:#c62828;color:#fff;padding:12px 20px;text-align:center;font-family:sans-serif;font-size:14px;box-shadow:0 2px 8px rgba(0,0,0,0.2);';
    banner.textContent = 'You have already applied to this job.';
    document.body.prepend(banner);
    setTimeout(() => banner.remove(), 8000);
  }

  function showAddButton(job) {
    if (document.getElementById('jat-add-btn')) return;
    const btn = document.createElement('button');
    btn.id = 'jat-add-btn';
    btn.textContent = 'Mark as Applied';
    btn.style.cssText = 'position:fixed;bottom:20px;right:20px;z-index:999999;padding:10px 20px;background:#2e7d32;color:#fff;border:none;border-radius:6px;cursor:pointer;font-size:14px;box-shadow:0 2px 8px rgba(0,0,0,0.2);';
    btn.onclick = () => {
      chrome.runtime.sendMessage({ type: 'ADD_JOB', job }, () => btn.remove());
    };
    document.body.appendChild(btn);
  }

  function runCheck() {
    const job = extractJobData();
    if (!job) return;
    chrome.runtime.sendMessage({ type: 'CHECK_JOB', job }, (response) => {
      if (chrome.runtime.lastError) return;
      if (response?.isDuplicate) showDuplicateBanner();
      else showAddButton(job);
    });
  }

  const observer = new MutationObserver(() => {
    if (document.querySelector('#jat-duplicate-banner, #jat-add-btn')) return;
    runCheck();
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      runCheck();
      observer.observe(document.body, { childList: true, subtree: true });
    });
  } else {
    runCheck();
    observer.observe(document.body, { childList: true, subtree: true });
  }
})();
