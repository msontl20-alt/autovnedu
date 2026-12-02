console.log('AutoComment VnEdu background service worker started');

chrome.runtime.onInstalled.addListener((details) => {
  console.log('AutoComment VnEdu installed:', details.reason);
  
  if (details.reason === 'install') {
    // Set default settings
    chrome.storage.sync.set({
      autoFillEnabled: false,
      defaultGradeBlock: 'k12'
    });
  }
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'GET_STUDENTS_DATA') {
    // Could retrieve stored data here
    sendResponse({ success: true });
  }
  
  if (message.type === 'SAVE_STUDENTS_DATA') {
    // Could save data for later use
    chrome.storage.local.set({ lastStudentsData: message.data });
    sendResponse({ success: true });
  }
  
  return true;
});

// Handle extension icon click
chrome.action.onClicked.addListener((tab) => {
  // This is handled by default_popup in manifest
  console.log('Extension icon clicked on tab:', tab.id);
});