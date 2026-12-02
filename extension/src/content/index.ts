console.log('AutoComment VnEdu content script loaded');

// Listen for messages from popup
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'FILL_VNEDU_FORM') {
    const students = message.data;
    console.log('AutoComment: Filling VnEdu form with', students.length, 'students');
    
    // TODO: Implement actual form filling logic
    // This would need to:
    // 1. Detect the VnEdu page structure
    // 2. Find the input fields for each student
    // 3. Fill in the data
    
    sendResponse({ success: true, message: 'Form filling triggered' });
  }
  return true;
});

// Auto-detect if we're on a VnEdu page that needs filling
if (window.location.href.includes('vnedu.vn')) {
  console.log('AutoComment: Detected VnEdu page');
  
  // Add a floating button for quick access
  const floatingBtn = document.createElement('button');
  floatingBtn.innerHTML = '📝 AutoComment';
  floatingBtn.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    z-index: 9999;
    padding: 10px 16px;
    background: #4f46e5;
    color: white;
    border: none;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    box-shadow: 0 4px 12px rgba(79, 70, 229, 0.4);
    transition: all 0.2s;
  `;
  floatingBtn.onmouseover = () => floatingBtn.style.background = '#4338ca';
  floatingBtn.onmouseout = () => floatingBtn.style.background = '#4f46e5';
  floatingBtn.onclick = () => {
    chrome.runtime.sendMessage({ type: 'OPEN_POPUP' });
  };
  document.body.appendChild(floatingBtn);
}