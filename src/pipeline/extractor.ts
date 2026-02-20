import OpenAI from 'openai';
import type { NormalizedEmail, ExtractedData } from './types.js';
import { buildExtractionPrompt } from './prompts/extract.js';

/** Extract structured data from a legitimate email using GPT-4o-mini */
export async function extractData(
  email: NormalizedEmail,
  client?: OpenAI,
): Promise<ExtractedData> {
  const openai = client ?? new OpenAI();
  const { system, user } = buildExtractionPrompt(email);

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
  const parsed = JSON.parse(content) as ExtractedData;

  return {
    category: parsed.category ?? email.category,
    serviceType: parsed.serviceType ?? 'unknown',
    dimensions: parsed.dimensions,
    location: parsed.location,
    urgency: parsed.urgency ?? 'medium',
    contactPreference: parsed.contactPreference ?? 'email',
    rawFields: email.rawFields,
  };
}
