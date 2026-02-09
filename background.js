const DEFAULT_API_URL = 'https://script.google.com/macros/s/AKfycbwHkUtiQJ-SqpfmJ6zXNWGtnBwrTghuLs0-7m_BUKwQ3GrjjOZeo96m_rE4AKNVzilp/exec';

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.sync.get(['myApiUrl'], (result) => {
    if (!result.myApiUrl) {
      chrome.storage.sync.set({
        myApiUrl: DEFAULT_API_URL,
        contractOnly: false
      });
    }
  });
});
