/**
 * Prompt Companion - Content Script
 * Listens for insert requests from background (actual insertion is done via injected script
 * in background.js for full DOM access). This script can be used for pre-checks or
 * alternative insertion logic if needed.
 */
// Insertion is performed by background.js via executeScript (insertPromptIntoPage).
// Content script can expose page context if we need it later.
chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg.type === 'PING') {
    sendResponse({ ok: true, hasDocument: !!document.body });
  }
});
