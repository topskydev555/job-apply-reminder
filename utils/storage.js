const STORAGE_KEY = 'appliedJobs';

async function getJobs() {
  const result = await chrome.storage.local.get(STORAGE_KEY);
  return result[STORAGE_KEY] || {};
}

async function setJobs(jobs) {
  await chrome.storage.local.set({ [STORAGE_KEY]: jobs });
}

async function addJob(job) {
  const jobs = await getJobs();
  const id = getJobId(job);
  if (!id) return false;
  jobs[id] = {
    ...job,
    id,
    appliedAt: job.appliedAt || Date.now()
  };
  await setJobs(jobs);
  return true;
}

async function hasJob(job) {
  const jobs = await getJobs();
  const id = getJobId(job);
  return id ? !!jobs[id] : false;
}

function parseAppliedAt(val) {
  if (typeof val === 'number') return val;
  if (typeof val === 'string') {
    const n = Date.parse(val);
    return isNaN(n) ? Date.now() : n;
  }
  return Date.now();
}

function parseJobType(val) {
  if (!val) return '';
  return String(val).toLowerCase() === 'contract' ? 'contract' : '';
}

async function importJobs(jobList) {
  const jobs = {};
  for (const job of jobList) {
    const id = getJobId(job);
    if (id) {
      jobs[id] = {
        ...job,
        id,
        jobType: parseJobType(job.jobType),
        appliedAt: parseAppliedAt(job.appliedAt)
      };
    }
  }
  await setJobs(jobs);
  return Object.keys(jobs).length;
}

async function exportJobs() {
  const jobs = await getJobs();
  return Object.values(jobs);
}
