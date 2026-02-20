import type { NormalizedEmail, SpamResult } from '../types.js';

const COMMON_ENGLISH_WORDS = new Set([
  'the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'can', 'had',
  'her', 'was', 'one', 'our', 'out', 'has', 'have', 'from', 'they', 'been',
  'said', 'each', 'which', 'their', 'will', 'other', 'about', 'many', 'then',
  'them', 'these', 'some', 'would', 'make', 'like', 'into', 'time', 'very',
  'your', 'with', 'that', 'this', 'just', 'also', 'more', 'want', 'website',
  'offer', 'service', 'services', 'please', 'contact', 'business', 'free',
]);

const SPAM_KEYWORDS = [
  'seo', 'backlink', 'backlinks', 'ranking', 'google ranking',
  'link building', 'guest post', 'guest posting', 'web traffic',
  'digital marketing', 'social media marketing', 'online marketing',
  'buy now', 'limited offer', 'act now', 'click here',
  'unsubscribe', 'opt out', 'opt-out',
  'cryptocurrency', 'crypto', 'bitcoin', 'forex',
  'viagra', 'casino', 'lottery',
  'web design services', 'affordable web', 'boost your',
];

/** Check if text is likely English (simple word-ratio heuristic) */
export function isLikelyEnglish(text: string): boolean {
  const words = text.toLowerCase().split(/\s+/).filter(w => w.length > 2);
  if (words.length < 5) return false;
  const englishCount = words.filter(w => COMMON_ENGLISH_WORDS.has(w)).length;
  return englishCount / words.length > 0.25;
}

/** Check if text has 3+ URLs */
export function hasHighUrlDensity(text: string): boolean {
  const urlPattern = /https?:\/\/[^\s,)]+/gi;
  const matches = text.match(urlPattern);
  return (matches?.length ?? 0) >= 3;
}

/** Check for known spam keywords */
export function hasSpamKeywords(text: string): boolean {
  const lower = text.toLowerCase();
  return SPAM_KEYWORDS.some(kw => lower.includes(kw));
}

/** Rule-based spam classification (no API calls) */
export function classifyByRules(email: NormalizedEmail): SpamResult {
  const text = `${email.name} ${email.message}`;
  const reasons: string[] = [];

  const english = isLikelyEnglish(email.message);
  const urlDensity = hasHighUrlDensity(text);
  const spamKw = hasSpamKeywords(text);

  if (english) reasons.push('likely-english');
  if (urlDensity) reasons.push('high-url-density');
  if (spamKw) reasons.push('spam-keywords');

  // Strong spam signals
  if (reasons.length >= 2) {
    return { classification: 'spam', confidence: 0.9, method: 'rules', reasons };
  }

  // Single signal → uncertain
  if (reasons.length === 1) {
    // English alone on a Czech form is quite suspicious
    if (english && email.message.length > 50) {
      return { classification: 'spam', confidence: 0.75, method: 'rules', reasons };
    }
    return { classification: 'uncertain', confidence: 0.5, method: 'rules', reasons };
  }

  // No signals → legitimate
  return { classification: 'not-spam', confidence: 0.85, method: 'rules', reasons: ['no-spam-signals'] };
}
