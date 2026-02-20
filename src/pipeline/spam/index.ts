import type OpenAI from 'openai';
import type { NormalizedEmail, SpamResult } from '../types.js';
import { classifyByRules } from './rules.js';
import { classifyWithGPT } from './classifier.js';

/** Classify spam: rules first, GPT fallback for uncertain */
export async function classifySpam(
  email: NormalizedEmail,
  openai?: OpenAI,
): Promise<SpamResult> {
  const rulesResult = classifyByRules(email);

  if (rulesResult.classification !== 'uncertain') {
    return rulesResult;
  }

  // Fallback to GPT for uncertain cases
  if (openai || process.env['OPENAI_API_KEY']) {
    return classifyWithGPT(email, openai);
  }

  // No API key available — return uncertain
  return rulesResult;
}

export { classifyByRules } from './rules.js';
export { classifyWithGPT } from './classifier.js';
