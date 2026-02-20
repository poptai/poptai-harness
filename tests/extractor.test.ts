import { describe, it, expect } from 'vitest';
import { extractData } from '../src/pipeline/extractor.js';
import { bazenyEmails } from './fixtures/bazeny-emails.js';

describe.skipIf(!process.env['OPENAI_API_KEY'])('GPT data extractor', () => {
  it('extracts pool dimensions from bazény email', async () => {
    const result = await extractData(bazenyEmails[0]!);
    expect(result.category).toBe('bazeny');
    expect(result.serviceType).toBeTruthy();
    expect(result.dimensions).toBeDefined();
  }, 15000);

  it('extracts location when mentioned', async () => {
    const result = await extractData(bazenyEmails[2]!);
    expect(result.location).toBeTruthy();
    expect(result.location!.toLowerCase()).toContain('brno');
  }, 15000);
});
