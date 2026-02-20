import type { NormalizedEmail } from '../types.js';

export function buildExtractionPrompt(email: NormalizedEmail): { system: string; user: string } {
  return {
    system: `You are a data extraction assistant for Czech business inquiries.
Extract structured information from the email below. These are real Czech business form submissions
for services like demolition (demolice), electrical inspections (elektrorevize), and pool construction (bazény).

Respond in JSON with this structure:
{
  "category": "demolice" | "elektro" | "bazeny",
  "serviceType": "string — what specific service is requested",
  "dimensions": { "height": number|null, "width": number|null, "length": number|null },
  "location": "string|null — city or address if mentioned",
  "urgency": "low" | "medium" | "high",
  "contactPreference": "string — how they want to be contacted",
  "rawFields": {} 
}

- Infer urgency from tone/language (e.g. "co nejdříve" = high, normal request = medium)
- Location: extract city, street, or region if mentioned
- contactPreference: extract from message or default to "email"`,

    user: `Category: ${email.category}
Name: ${email.name}
Email: ${email.email}
Phone: ${email.phone}
Message:
${email.message}`,
  };
}
