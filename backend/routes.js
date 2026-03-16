/**
 * API routes: /generate and /revise.
 */

import { chatCompletion, parseJsonResponse } from './llm.js';
import { DOMAIN_PACKS } from './domains/index.js';

export function registerRoutes(app) {
  app.post('/generate', async (req, res) => {
    try {
      const { domain, user_text, page_url, preferences } = req.body || {};
      const pack = DOMAIN_PACKS[domain] || DOMAIN_PACKS.other;
      const systemPrompt = `${pack.systemPrompt}\n\nOutput schema: ${JSON.stringify(pack.outputSchema)}. Reply with a single JSON object, no extra text.`;
      const userMessage = [
        `Domain: ${domain}`,
        `User description: ${user_text || '(none)'}`,
        page_url ? `Page URL (for context): ${page_url}` : '',
        preferences ? `Preferences: ${JSON.stringify(preferences)}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      const raw = await chatCompletion(systemPrompt, userMessage);
      const data = parseJsonResponse(raw);
      res.json({
        prompt: data.prompt || '',
        negative_prompt: data.negative_prompt,
        settings: data.settings,
        questions: data.questions,
      });
    } catch (err) {
      console.error('POST /generate error:', err);
      res.status(500).send(err.message || 'Generation failed');
    }
  });

  app.post('/revise', async (req, res) => {
    try {
      const { domain, prompt, revision_intent } = req.body || {};
      const pack = DOMAIN_PACKS[domain] || DOMAIN_PACKS.other;
      const systemPrompt = `You are a prompt refinement expert for the "${domain}" domain. Given the current prompt and the user's revision intent, output a revised prompt as a single JSON object: { "prompt": "...", "negative_prompt": "..." (optional), "settings": {} (optional) }. No extra text.`;
      const userMessage = `Current prompt:\n${prompt || ''}\n\nRevision intent: ${revision_intent || 'make it better'}`;

      const raw = await chatCompletion(systemPrompt, userMessage);
      const data = parseJsonResponse(raw);
      res.json({
        prompt: data.prompt || prompt,
        negative_prompt: data.negative_prompt,
        settings: data.settings,
      });
    } catch (err) {
      console.error('POST /revise error:', err);
      res.status(500).send(err.message || 'Revision failed');
    }
  });
}
