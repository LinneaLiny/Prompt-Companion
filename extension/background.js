/**
 * Prompt Companion - Service Worker (MV3)
 * Handles messaging between popup and content script for "Insert into page".
 */

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'INSERT_PROMPT') {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (!tabs[0]?.id) {
        sendResponse({ ok: false, error: 'No active tab' });
        return;
      }
      chrome.scripting.executeScript(
        {
          target: { tabId: tabs[0].id },
          func: insertPromptIntoPage,
          args: [message.prompt],
        },
        (results) => {
          if (chrome.runtime.lastError) {
            sendResponse({ ok: false, error: chrome.runtime.lastError.message });
            return;
          }
          const result = results?.[0]?.result;
          sendResponse(result ?? { ok: false, error: 'No result from content script' });
        }
      );
    });
    return true; // keep channel open for async sendResponse
  }
});

/**
 * Injected into the tab to find and fill the best text field.
 * @param {string} prompt
 * @returns {{ ok: boolean, error?: string }}
 */
function insertPromptIntoPage(prompt) {
  const selectors = [
    'textarea',
    'input[type="text"]',
    'input:not([type])',
    '[contenteditable="true"]',
    '[contenteditable=""]',
    '[data-placeholder]',
    '.prompt-input',
    '.prompt-input textarea',
    '#prompt',
    '[name="prompt"]',
    '[aria-label*="prompt" i]',
    '[aria-label*="input" i]',
  ];

  for (const sel of selectors) {
    try {
      const el = document.querySelector(sel);
      if (!el) continue;
      if (el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && /text|search|email/i.test(el.type || 'text'))) {
        el.focus();
        const start = el.value.length;
        el.value = (el.value ? el.value + '\n\n' : '') + prompt;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
        el.setSelectionRange(start, el.value.length);
        return { ok: true };
      }
      if (el.isContentEditable) {
        el.focus();
        document.execCommand('selectAll', false, null);
        document.execCommand('insertText', false, prompt);
        el.dispatchEvent(new Event('input', { bubbles: true }));
        return { ok: true };
      }
    } catch (_) {
      continue;
    }
  }

  return { ok: false, error: 'No suitable textarea or input found on this page' };
}
