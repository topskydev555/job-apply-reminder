const DEFAULT_API_URL = 'https://script.google.com/macros/s/AKfycbwHkUtiQJ-SqpfmJ6zXNWGtnBwrTghuLs0-7m_BUKwQ3GrjjOZeo96m_rE4AKNVzilp/exec';

async function load() {
  const { myApiUrl, othersUrl } = await chrome.storage.sync.get(['myApiUrl', 'othersUrl']);
  document.getElementById('myApiUrl').value = myApiUrl || DEFAULT_API_URL;
  document.getElementById('othersUrl').value = othersUrl || '';
}

document.getElementById('saveBtn').addEventListener('click', async () => {
  const myApiUrl = document.getElementById('myApiUrl').value.trim();
  const othersUrl = document.getElementById('othersUrl').value.trim();
  await chrome.storage.sync.set({
    myApiUrl: myApiUrl || DEFAULT_API_URL,
    othersUrl: othersUrl || ''
  });
  document.getElementById('saveBtn').textContent = 'Saved';
  setTimeout(() => {
    document.getElementById('saveBtn').textContent = 'Save';
  }, 1500);
});

load();
