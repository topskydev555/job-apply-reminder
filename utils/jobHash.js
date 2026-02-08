// Generates unique ID for job duplicate detection
function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(36);
}

function normalize(str) {
  if (!str || typeof str !== 'string') return '';
  return str.trim().toLowerCase().replace(/\s+/g, ' ');
}

function getJobId(job) {
  if (!job) return null;
  const url = (job.jobUrl || '').trim();
  if (url) return `url:${hashString(url)}`;
  const composite = [
    normalize(job.platform || ''),
    normalize(job.company || ''),
    normalize(job.jobTitle || ''),
    normalize(job.location || '')
  ].join('|');
  return `composite:${hashString(composite)}`;
}
