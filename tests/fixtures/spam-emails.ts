import type { NormalizedEmail } from '../../src/pipeline/types.js';

const base: Omit<NormalizedEmail, 'id' | 'message' | 'name' | 'email'> = {
  category: 'demolice',
  timestamp: new Date('2025-10-01'),
  phone: '123456789',
  rawFields: {},
};

export const spamEmails: NormalizedEmail[] = [
  {
    ...base,
    id: 'spam-1',
    name: 'John Marketing',
    email: 'john@seoagency.com',
    message: 'Hello, I noticed your website could benefit from our SEO services. We offer affordable backlink building and guest posting to boost your Google ranking. Visit our website for a free audit. Contact us for more details about our digital marketing services.',
  },
  {
    ...base,
    id: 'spam-2',
    name: 'Sarah Links',
    email: 'sarah@linkbuilder.net',
    message: 'Hi there, we have a great offer for you. Our link building service will improve your web traffic and ranking. Check out https://example1.com https://example2.com https://example3.com for more information about our services.',
  },
  {
    ...base,
    id: 'spam-3',
    name: 'Mike WebDesign',
    email: 'mike@webdesign.io',
    message: 'Dear website owner, I would like to offer you our affordable web design services. We can boost your online presence with social media marketing and SEO optimization. Our team has helped many businesses grow their web traffic.',
  },
  {
    ...base,
    id: 'spam-4',
    name: 'CryptoBot',
    email: 'deals@crypto.spam',
    message: 'Amazing cryptocurrency opportunity! Bitcoin and forex trading made easy. Click here for limited offer. Act now before this deal expires. Visit https://crypto1.com https://crypto2.com https://crypto3.com https://crypto4.com',
  },
  {
    ...base,
    id: 'spam-5',
    name: 'Guest Post Pro',
    email: 'outreach@guestpost.biz',
    message: 'Hello, I am reaching out because I would like to publish a guest post on your website. We offer high quality content with backlinks that will help your ranking. Please contact us if you are interested in this offer for your business.',
  },
];
