/**
 * LLM wrapper - OpenAI-compatible API.
 * API key is read from process.env.OPENAI_API_KEY (server-side only).
 */

import OpenAI from 'openai';

function getClient() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY is not set in .env');
  }
  return new OpenAI({ apiKey });
}

/**
 * @param {string} systemPrompt
 * @param {string} userMessage
 * @returns {Promise<string>} Raw content from LLM (expect JSON string)
 */
export async function chatCompletion(systemPrompt, userMessage) {
  const openai = getClient();
  const response = await openai.chat.completions.create({
    model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userMessage },
    ],
    temperature: 0.7,
  });
  const content = response.choices?.[0]?.message?.content;
  if (!content) throw new Error('Empty LLM response');
  return content;
}

/**
 * Parse JSON from LLM response (strip markdown code blocks if present).
 * @param {string} raw
 * @returns {object}
 */
export function parseJsonResponse(raw) {
  let text = raw.trim();
  const codeBlock = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (codeBlock) text = codeBlock[1].trim();
  return JSON.parse(text);
}
