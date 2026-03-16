/**
 * API client for Prompt Companion backend.
 * All calls go to API_BASE (e.g. http://localhost:3000).
 */

/**
 * @param {string} base
 * @param {{ domain: string, user_text: string, page_url?: string | null, preferences?: object }} body
 * @returns {Promise<{ prompt: string, negative_prompt?: string, settings?: object, questions?: string[] }>}
 */
export async function generatePrompt(base, body) {
  const res = await fetch(`${base}/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const t = await res.text();
    throw new Error(t || `HTTP ${res.status}`);
  }
  return res.json();
}

/**
 * @param {string} base
 * @param {{ domain: string, prompt: string, revision_intent: string }} body
 * @returns {Promise<{ prompt: string, negative_prompt?: string, settings?: object }>}
 */
export async function revisePrompt(base, body) {
  const res = await fetch(`${base}/revise`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const t = await res.text();
    throw new Error(t || `HTTP ${res.status}`);
  }
  return res.json();
}
