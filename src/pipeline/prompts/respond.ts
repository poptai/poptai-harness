import type { ExtractedData } from '../types.js';

export type ResponseMode = 'yes' | 'no' | 'custom';

export function buildResponsePrompt(
  data: ExtractedData,
  mode: ResponseMode,
  customInput?: string,
): { system: string; user: string } {
  const modeInstructions = {
    yes: `Generate a professional acceptance/quote response in Czech.
The tone should be warm but professional — business Czech, not overly formal.
Include: greeting, confirmation of the inquiry, next steps, sign-off.`,

    no: `Generate a polite decline response in Czech.
The tone should be respectful and professional. Thank them for their interest.
Suggest they try elsewhere if appropriate.`,

    custom: `The user provided a short note. Expand it into a full professional email in Czech.
Keep the user's intent and any specific details (prices, timelines).
Add proper greeting, structure, and sign-off. Business Czech tone.
User's note: "${customInput ?? ''}"`,
  };

  return {
    system: `You are a Czech business email writer for a company that handles ${data.category === 'demolice' ? 'demolition services' : data.category === 'elektro' ? 'electrical inspections' : 'pool construction'}.
${modeInstructions[mode]}
Respond with the email text only, no JSON wrapping.`,

    user: `Inquiry details:
- Service: ${data.serviceType}
- Location: ${data.location ?? 'not specified'}
- Urgency: ${data.urgency}
- Dimensions: ${data.dimensions ? `${data.dimensions.length ?? '?'}x${data.dimensions.width ?? '?'}x${data.dimensions.height ?? '?'}m` : 'not specified'}
- Contact preference: ${data.contactPreference}`,
  };
}
