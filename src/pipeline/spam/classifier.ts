import OpenAI from 'openai';
import type { NormalizedEmail, SpamResult } from '../types.js';
import { buildSpamPrompt } from '../prompts/spam.js';

/** GPT-4o-mini spam classification for uncertain emails */
export async function classifyWithGPT(
  email: NormalizedEmail,
  client?: OpenAI,
): Promise<SpamResult> {
  const openai = client ?? new OpenAI();
  const { system, user } = buildSpamPrompt(email);

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
    response_format: { type: 'json_object' },
    temperature: 0,
  });

  const content = response.choices[0]?.message?.content ?? '{}';
  const parsed = JSON.parse(content) as {
    classification?: string;
    confidence?: number;
    reasons?: string[];
  };

  return {
    classification: (parsed.classification === 'spam' ? 'spam' : 'not-spam') as SpamResult['classification'],
    confidence: parsed.confidence ?? 0.5,
    method: 'gpt',
    reasons: parsed.reasons ?? [],
  };
}
