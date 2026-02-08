const sheetUrlInput = document.getElementById('sheetUrl');
const otherSheetsInput = document.getElementById('otherSheets');
const saveBtn = document.getElementById('save');
const savedEl = document.getElementById('saved');

async function load() {
  const data = await chrome.storage.local.get(['sheetUrl', 'otherSheetUrls']);
  sheetUrlInput.value = data.sheetUrl || '';
  otherSheetsInput.value = Array.isArray(data.otherSheetUrls) ? data.otherSheetUrls.join('\n') : '';
}

function save() {
  const myUrl = sheetUrlInput.value.trim();
  const otherText = otherSheetsInput.value.trim();
  const otherUrls = otherText ? otherText.split(/\r?\n/).map(s => s.trim()).filter(Boolean) : [];
  chrome.storage.local.set({ sheetUrl: myUrl, otherSheetUrls: otherUrls }, () => {
    savedEl.style.display = 'block';
    setTimeout(() => { savedEl.style.display = 'none'; }, 2000);
  });
}

load();
saveBtn.addEventListener('click', save);
