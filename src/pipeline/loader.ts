import type { RawEmail, NormalizedEmail, EmailCategory } from './types.js';

// Czech month abbreviations → month index (0-based)
const CZECH_MONTHS: Record<string, number> = {
  'Led': 0, 'Úno': 1, 'Bře': 2, 'Dub': 3,
  'Kvě': 4, 'Čvn': 5, 'Čvc': 6, 'Srp': 7,
  'Zář': 8, 'Říj': 9, 'Lis': 10, 'Pro': 11,
};

/** Parse Czech date format: "Úno 9, 2026 @ 3:47 PM" */
export function parseCzechDate(dateStr: string): Date {
  const match = dateStr.match(/^(\w+)\s+(\d+),\s+(\d{4})\s+@\s+(\d+):(\d+)\s+(AM|PM)$/);
  if (!match) return new Date(dateStr); // fallback

  const [, monthAbbr, day, year, hours, minutes, ampm] = match;
  const month = CZECH_MONTHS[monthAbbr!] ?? 0;
  let hour = parseInt(hours!, 10);
  if (ampm === 'PM' && hour !== 12) hour += 12;
  if (ampm === 'AM' && hour === 12) hour = 0;

  return new Date(parseInt(year!, 10), month, parseInt(day!, 10), hour, parseInt(minutes!, 10));
}

/** Parse CSV text into array of objects. Handles quoted fields with commas/newlines. */
export function parseCSV(text: string): RawEmail[] {
  const rows: string[][] = [];
  let current: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!;
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      current.push(field);
      field = '';
    } else if (ch === '\n' || (ch === '\r' && text[i + 1] === '\n')) {
      if (ch === '\r') i++;
      current.push(field);
      field = '';
      if (current.length > 1 || current[0] !== '') rows.push(current);
      current = [];
    } else {
      field += ch;
    }
  }
  // Last field/row
  current.push(field);
  if (current.length > 1 || current[0] !== '') rows.push(current);

  if (rows.length < 2) return [];
  const headers = rows[0]!.map(h => h.trim());
  return rows.slice(1).map(row => {
    const obj: RawEmail = {};
    headers.forEach((h, i) => {
      obj[h] = (row[i] ?? '').trim();
    });
    return obj;
  });
}

/** Detect category from filename */
export function detectCategory(filename: string): EmailCategory {
  if (filename.includes('kontaktny')) return 'bazeny';
  if (filename.includes('kontaktni')) return 'elektro';
  return 'demolice';
}

/** Normalize a raw email row into the unified format */
export function normalizeEmail(raw: RawEmail, category: EmailCategory, index: number): NormalizedEmail {
  const timestamp = parseCzechDate(raw['Čas odeslání'] ?? '');
  const emailAddr = raw['Emailová adresa'] ?? raw['E-mail'] ?? raw['E-mail '] ?? '';
  const phone = raw['Telefonní číslo'] ?? raw['Telefon'] ?? '';
  const message = raw['Zpráva'] ?? '';
  const name = raw['Jméno'] ?? '';

  const normalized: NormalizedEmail = {
    id: `${category}-${index}`,
    category,
    timestamp,
    name,
    email: emailAddr,
    phone: phone.replace(/^'|'$/g, ''),
    message,
    rawFields: raw,
  };

  if (category === 'elektro' && raw['Nahrát soubor']) {
    normalized.file = raw['Nahrát soubor'];
  }

  if (category === 'bazeny') {
    normalized.dimensions = {
      height: parseFloat(raw['Výška - m'] ?? '') || undefined,
      width: parseFloat(raw['Šírka - m'] ?? '') || undefined,
      length: parseFloat(raw['Délka - m'] ?? '') || undefined,
      poolType: raw['Vyberte druh bazénu'] || undefined,
    };
  }

  return normalized;
}

/** Load and normalize a single CSV file (Node.js — reads from filesystem) */
export async function loadCSVFile(filePath: string): Promise<NormalizedEmail[]> {
  const fs = await import('node:fs/promises');
  const path = await import('node:path');
  const text = await fs.readFile(filePath, 'utf-8');
  const filename = path.basename(filePath);
  const category = detectCategory(filename);
  const rows = parseCSV(text);
  return rows.map((row, i) => normalizeEmail(row, category, i));
}

/** Load all 3 CSV files from a directory */
export async function loadAllEmails(dataDir: string): Promise<NormalizedEmail[]> {
  const fs = await import('node:fs/promises');
  const path = await import('node:path');
  const files = await fs.readdir(dataDir);
  const csvFiles = files.filter(f => f.endsWith('.csv'));
  const all: NormalizedEmail[] = [];
  for (const file of csvFiles) {
    const emails = await loadCSVFile(path.join(dataDir, file));
    all.push(...emails);
  }
  return all;
}
