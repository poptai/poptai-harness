import OpenAI from 'openai';
import type { ExtractedData, SuggestedResponse } from './types.js';
import { buildResponsePrompt, type ResponseMode } from './prompts/respond.js';

/** Generate a response email */
export async function generateResponse(
  data: ExtractedData,
  mode: ResponseMode,
  customInput?: string,
  client?: OpenAI,
): Promise<SuggestedResponse> {
  const openai = client ?? new OpenAI();
  const { system, user } = buildResponsePrompt(data, mode, customInput);

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
    temperature: 0.7,
  });

  const generatedText = response.choices[0]?.message?.content ?? '';

  return {
    type: mode,
    shortInput: mode === 'custom' ? customInput : undefined,
    generatedText,
  };
}
