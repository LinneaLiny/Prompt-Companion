/**
 * Domain packs: system prompts and output schemas per domain.
 * Used by /generate and /revise to tailor LLM behavior.
 */

export const DOMAIN_PACKS = {
  video: {
    systemPrompt: `You are a video prompt expert. Given a user's short description (in Chinese or English), output a detailed, professional prompt suitable for AI video generation (e.g. Runway, Sora). Include: subject, action, setting, camera movement, lighting, mood, duration hint, and style. Output valid JSON only.`,
    outputSchema: {
      prompt: 'string (full prompt, one paragraph)',
      negative_prompt: 'string (optional, what to avoid)',
      settings: 'object (optional: duration, aspect_ratio)',
      questions: 'array of strings (optional clarifying questions)',
    },
  },
  image: {
    systemPrompt: `You are an image prompt expert. Given a user's short description (in Chinese or English), output a detailed, professional prompt for AI image generation (e.g. Midjourney, DALL-E, Stable Diffusion). Include: subject, composition, lighting, style, mood, and quality modifiers. Output valid JSON only.`,
    outputSchema: {
      prompt: 'string (full prompt)',
      negative_prompt: 'string (optional)',
      settings: 'object (optional: aspect_ratio, style)',
      questions: 'array of strings (optional)',
    },
  },
  writing: {
    systemPrompt: `You are a writing prompt expert. Given a user's short idea (in Chinese or English), output a clear, structured prompt that could guide an AI to write a draft. Include: genre, tone, length, audience, and key points. Output valid JSON only.`,
    outputSchema: {
      prompt: 'string (full writing prompt or outline)',
      negative_prompt: 'string (optional)',
      settings: 'object (optional)',
      questions: 'array of strings (optional)',
    },
  },
  code: {
    systemPrompt: `You are a code prompt expert. Given a user's short description (in Chinese or English), output a precise, technical prompt for an AI coding assistant. Include: language, task, constraints, and expected output format. Output valid JSON only.`,
    outputSchema: {
      prompt: 'string (full code-generation prompt)',
      negative_prompt: 'string (optional, what to avoid)',
      settings: 'object (optional: language, framework)',
      questions: 'array of strings (optional)',
    },
  },
  other: {
    systemPrompt: `You are a general prompt expert. Given a user's short description (in Chinese or English), output a clear, detailed prompt that could be used with any AI assistant. Be specific and actionable. Output valid JSON only.`,
    outputSchema: {
      prompt: 'string (full prompt)',
      negative_prompt: 'string (optional)',
      settings: 'object (optional)',
      questions: 'array of strings (optional)',
    },
  },
};
