import Database from 'better-sqlite3';
import { resolve } from 'path';
import { mkdirSync } from 'fs';
import { loadAllEmails } from '../pipeline/loader.js';

const DB_PATH = resolve(process.cwd(), 'data/harness.db');

async function migrate() {
  mkdirSync(resolve(process.cwd(), 'data'), { recursive: true });
  const sqlite = new Database(DB_PATH);
  sqlite.pragma('journal_mode = WAL');

  // Create table
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS emails (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category TEXT NOT NULL,
      name TEXT,
      email TEXT,
      phone TEXT,
      message TEXT,
      date TEXT,
      date_raw TEXT,
      raw_fields TEXT,
      spam_result TEXT,
      extraction TEXT,
      draft_response TEXT,
      status TEXT NOT NULL DEFAULT 'raw',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);

  // Check if already imported
  const count = sqlite.prepare('SELECT COUNT(*) as cnt FROM emails').get() as { cnt: number };
  if (count.cnt > 0) {
    console.log(`Database already has ${count.cnt} emails, skipping import.`);
    sqlite.close();
    return;
  }

  // Load all emails
  const dataDir = resolve(process.cwd(), 'data');
  const allEmails = await loadAllEmails(dataDir);

  const insert = sqlite.prepare(`
    INSERT INTO emails (category, name, email, phone, message, date, date_raw, raw_fields, status, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'raw', ?, ?)
  `);

  const now = new Date().toISOString();
  const counts: Record<string, number> = {};

  const insertAll = sqlite.transaction(() => {
    for (const em of allEmails) {
      const dateRaw = em.rawFields['Čas odeslání'] ?? '';
      const dateIso = isNaN(em.timestamp.getTime()) ? null : em.timestamp.toISOString();
      insert.run(
        em.category,
        em.name,
        em.email,
        em.phone,
        em.message,
        dateIso,
        dateRaw,
        JSON.stringify(em.rawFields),
        now,
        now,
      );
      counts[em.category] = (counts[em.category] ?? 0) + 1;
    }
  });

  insertAll();

  for (const [cat, cnt] of Object.entries(counts)) {
    console.log(`Imported ${cnt} ${cat} emails`);
  }
  console.log(`Total: ${allEmails.length} emails imported`);
  sqlite.close();
}

migrate().catch(console.error);
