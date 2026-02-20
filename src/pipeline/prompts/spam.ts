import type { NormalizedEmail } from '../types.js';

export function buildSpamPrompt(email: NormalizedEmail): { system: string; user: string } {
  return {
    system: `You are a spam classifier for a Czech business contact form.
The form receives legitimate Czech business inquiries (demolition quotes, electrical inspections, pool quotes).
Spam is typically: English SEO/marketing messages, link-building offers, unrelated promotions.

Classify the following form submission as "spam" or "not-spam".
Respond in JSON: { "classification": "spam"|"not-spam", "confidence": 0.0-1.0, "reasons": ["..."] }`,

    user: `Name: ${email.name}
Email: ${email.email}
Phone: ${email.phone}
Category: ${email.category}
Message:
${email.message}`,
  };
}
