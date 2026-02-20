import { describe, it, expect } from 'vitest';
import { classifyWithGPT } from '../src/pipeline/spam/classifier.js';
import { spamEmails } from './fixtures/spam-emails.js';
import { legitEmails } from './fixtures/legit-emails.js';

describe.skipIf(!process.env['OPENAI_API_KEY'])('GPT spam classifier', () => {
  it('classifies obvious spam', async () => {
    const result = await classifyWithGPT(spamEmails[0]!);
    expect(result.classification).toBe('spam');
    expect(result.method).toBe('gpt');
  }, 15000);

  it('classifies legitimate Czech email', async () => {
    const result = await classifyWithGPT(legitEmails[0]!);
    expect(result.classification).toBe('not-spam');
  }, 15000);
});
