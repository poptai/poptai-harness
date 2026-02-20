import { loadAllEmails } from '../src/pipeline/loader.js';
import { classifySpam } from '../src/pipeline/spam/index.js';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, '..', 'data');

async function main() {
  console.log('Loading emails...');
  const emails = await loadAllEmails(dataDir);
  console.log(`Loaded ${emails.length} emails\n`);

  const stats = { spam: 0, notSpam: 0, uncertain: 0 };

  for (const email of emails) {
    const result = await classifySpam(email);
    stats[result.classification === 'spam' ? 'spam' : result.classification === 'not-spam' ? 'notSpam' : 'uncertain']++;
  }

  console.log('=== Spam Filter Results ===');
  console.log(`Spam:      ${stats.spam}`);
  console.log(`Not spam:  ${stats.notSpam}`);
  console.log(`Uncertain: ${stats.uncertain}`);
  console.log(`Total:     ${emails.length}`);
}

main().catch(console.error);
