import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import * as schema from './schema.js';
import { resolve } from 'path';
import { mkdirSync } from 'fs';

const DB_PATH = resolve(process.cwd(), 'data/harness.db');

export function getDb() {
  mkdirSync(resolve(process.cwd(), 'data'), { recursive: true });
  const sqlite = new Database(DB_PATH);
  sqlite.pragma('journal_mode = WAL');
  return drizzle(sqlite, { schema });
}
