import { describe, it, expect } from 'vitest';
import { classifyByRules, isLikelyEnglish, hasHighUrlDensity, hasSpamKeywords } from '../src/pipeline/spam/rules.js';
import { spamEmails } from './fixtures/spam-emails.js';
import { legitEmails } from './fixtures/legit-emails.js';

describe('isLikelyEnglish', () => {
  it('detects English text', () => {
    expect(isLikelyEnglish('Hello, I would like to offer you our services for your business website')).toBe(true);
  });

  it('does not flag Czech text', () => {
    expect(isLikelyEnglish('Dobrý den, ráda bych nechala zbořit stodolu 10x9x5 m cca')).toBe(false);
  });

  it('returns false for very short text', () => {
    expect(isLikelyEnglish('Hi')).toBe(false);
  });
});

describe('hasHighUrlDensity', () => {
  it('detects 3+ URLs', () => {
    expect(hasHighUrlDensity('Check https://a.com https://b.com https://c.com now')).toBe(true);
  });

  it('allows 1-2 URLs', () => {
    expect(hasHighUrlDensity('See http://example.com for details')).toBe(false);
  });
});

describe('hasSpamKeywords', () => {
  it('detects SEO spam', () => {
    expect(hasSpamKeywords('We offer backlink building and guest posting')).toBe(true);
  });

  it('does not flag Czech business text', () => {
    expect(hasSpamKeywords('Prosím o cenovou kalkulaci na demolici')).toBe(false);
  });
});

describe('classifyByRules', () => {
  it('classifies English SEO spam as spam', () => {
    for (const email of spamEmails) {
      const result = classifyByRules(email);
      expect(result.classification, `Expected spam for ${email.id}: ${result.reasons.join(', ')}`).not.toBe('not-spam');
    }
  });

  it('classifies Czech legitimate emails as not-spam', () => {
    for (const email of legitEmails) {
      const result = classifyByRules(email);
      expect(result.classification, `False positive on ${email.id}: ${result.reasons.join(', ')}`).toBe('not-spam');
    }
  });

  it('returns reasons for spam classification', () => {
    const result = classifyByRules(spamEmails[0]!);
    expect(result.reasons.length).toBeGreaterThan(0);
    expect(result.method).toBe('rules');
  });
});
