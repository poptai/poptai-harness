import express from 'express';
import cors from 'cors';
import { getDb } from '../db/index.js';
import { emails } from '../db/schema.js';
import { eq, like, or, sql, and } from 'drizzle-orm';
import { classifySpam } from '../pipeline/spam/index.js';
import { extractData } from '../pipeline/extractor.js';
import { generateResponse } from '../pipeline/responder.js';
import type { NormalizedEmail, EmailCategory } from '../pipeline/types.js';
import { errorHandler } from './middleware.js';

const app = express();
app.use(cors());
app.use(express.json());

function dbEmailToNormalized(row: typeof emails.$inferSelect): NormalizedEmail {
  const rawFields = row.rawFields ? JSON.parse(row.rawFields) as Record<string, string> : {};
  return {
    id: String(row.id),
    category: row.category as EmailCategory,
    timestamp: new Date(row.date ?? ''),
    name: row.name ?? '',
    email: row.email ?? '',
    phone: row.phone ?? '',
    message: row.message ?? '',
    rawFields,
  };
}

// GET /api/emails
app.get('/api/emails', (req, res) => {
  const db = getDb();
  const { category, status, search, limit: limitStr, offset: offsetStr } = req.query;
  const limit = parseInt(limitStr as string) || 50;
  const offset = parseInt(offsetStr as string) || 0;

  const conditions = [];
  if (category) conditions.push(eq(emails.category, category as string));
  if (status) conditions.push(eq(emails.status, status as string));
  if (search) {
    const s = `%${search}%`;
    conditions.push(or(like(emails.name, s), like(emails.email, s), like(emails.message, s))!);
  }

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const rows = db.select().from(emails).where(where).limit(limit).offset(offset).orderBy(emails.id).all();
  const total = db.select({ count: sql<number>`count(*)` }).from(emails).where(where).get()!;

  res.json({ emails: rows, total: total.count });
});

// GET /api/emails/:id
app.get('/api/emails/:id', (req, res) => {
  const db = getDb();
  const row = db.select().from(emails).where(eq(emails.id, parseInt(req.params.id!))).get();
  if (!row) return res.status(404).json({ error: 'Not found' });
  res.json(row);
});

// POST /api/emails/:id/analyze-spam
app.post('/api/emails/:id/analyze-spam', async (req, res, next) => {
  try {
    const db = getDb();
    const row = db.select().from(emails).where(eq(emails.id, parseInt(req.params.id!))).get();
    if (!row) return res.status(404).json({ error: 'Not found' });

    const normalized = dbEmailToNormalized(row);
    const result = await classifySpam(normalized);
    const now = new Date().toISOString();
    const newStatus = result.classification === 'spam' ? 'spam_filtered' : result.classification === 'not-spam' ? 'clean' : row.status;

    db.update(emails)
      .set({ spamResult: JSON.stringify(result), status: newStatus, updatedAt: now })
      .where(eq(emails.id, row.id))
      .run();

    const updated = db.select().from(emails).where(eq(emails.id, row.id)).get();
    res.json(updated);
  } catch (e) { next(e); }
});

// POST /api/emails/:id/extract
app.post('/api/emails/:id/extract', async (req, res, next) => {
  try {
    const db = getDb();
    const row = db.select().from(emails).where(eq(emails.id, parseInt(req.params.id!))).get();
    if (!row) return res.status(404).json({ error: 'Not found' });

    if (row.spamResult) {
      const spam = JSON.parse(row.spamResult) as { classification: string };
      if (spam.classification === 'spam') return res.status(400).json({ error: 'Cannot extract from spam email' });
    }

    const normalized = dbEmailToNormalized(row);
    const result = await extractData(normalized);
    const now = new Date().toISOString();

    db.update(emails)
      .set({ extraction: JSON.stringify(result), status: 'extracted', updatedAt: now })
      .where(eq(emails.id, row.id))
      .run();

    const updated = db.select().from(emails).where(eq(emails.id, row.id)).get();
    res.json(updated);
  } catch (e) { next(e); }
});

// POST /api/emails/:id/respond
app.post('/api/emails/:id/respond', async (req, res, next) => {
  try {
    const db = getDb();
    const row = db.select().from(emails).where(eq(emails.id, parseInt(req.params.id!))).get();
    if (!row) return res.status(404).json({ error: 'Not found' });

    const { type, shortInput } = req.body as { type: 'yes' | 'no' | 'custom'; shortInput?: string };
    if (!row.extraction) return res.status(400).json({ error: 'Must extract first' });

    const extractedData = JSON.parse(row.extraction) as Parameters<typeof generateResponse>[0];
    const result = await generateResponse(extractedData, type, shortInput);
    const now = new Date().toISOString();

    db.update(emails)
      .set({ draftResponse: JSON.stringify(result), status: 'drafted', updatedAt: now })
      .where(eq(emails.id, row.id))
      .run();

    const updated = db.select().from(emails).where(eq(emails.id, row.id)).get();
    res.json(updated);
  } catch (e) { next(e); }
});

// POST /api/batch/analyze-spam
app.post('/api/batch/analyze-spam', async (req, res, next) => {
  try {
    const db = getDb();
    const { category } = req.body as { category?: string };
    const conditions = [eq(emails.status, 'raw')];
    if (category) conditions.push(eq(emails.category, category));

    const rows = db.select().from(emails).where(and(...conditions)).all();
    const summary = { processed: 0, spam: 0, clean: 0, uncertain: 0, errors: 0 };

    for (const row of rows) {
      try {
        const normalized = dbEmailToNormalized(row);
        const result = await classifySpam(normalized);
        const now = new Date().toISOString();
        const newStatus = result.classification === 'spam' ? 'spam_filtered' : result.classification === 'not-spam' ? 'clean' : 'raw';

        db.update(emails)
          .set({ spamResult: JSON.stringify(result), status: newStatus, updatedAt: now })
          .where(eq(emails.id, row.id))
          .run();

        summary.processed++;
        if (result.classification === 'spam') summary.spam++;
        else if (result.classification === 'not-spam') summary.clean++;
        else summary.uncertain++;
      } catch {
        summary.errors++;
      }
    }

    res.json(summary);
  } catch (e) { next(e); }
});

// POST /api/batch/extract
app.post('/api/batch/extract', async (req, res, next) => {
  try {
    const db = getDb();
    const rows = db.select().from(emails).where(eq(emails.status, 'clean')).all();
    const summary = { processed: 0, errors: 0 };

    for (const row of rows) {
      try {
        const normalized = dbEmailToNormalized(row);
        const result = await extractData(normalized);
        const now = new Date().toISOString();

        db.update(emails)
          .set({ extraction: JSON.stringify(result), status: 'extracted', updatedAt: now })
          .where(eq(emails.id, row.id))
          .run();

        summary.processed++;
      } catch {
        summary.errors++;
      }
    }

    res.json(summary);
  } catch (e) { next(e); }
});

// GET /api/stats
app.get('/api/stats', (_req, res) => {
  const db = getDb();
  const total = db.select({ count: sql<number>`count(*)` }).from(emails).get()!.count;
  const byCategory = db.select({ category: emails.category, count: sql<number>`count(*)` })
    .from(emails).groupBy(emails.category).all();
  const byStatus = db.select({ status: emails.status, count: sql<number>`count(*)` })
    .from(emails).groupBy(emails.status).all();

  const spamCount = byStatus.find(s => s.status === 'spam_filtered')?.count ?? 0;

  res.json({
    total,
    byCategory: Object.fromEntries(byCategory.map(r => [r.category, r.count])),
    byStatus: Object.fromEntries(byStatus.map(r => [r.status, r.count])),
    spamRate: total > 0 ? spamCount / total : 0,
  });
});

app.use(errorHandler);

const PORT = process.env['PORT'] ?? 3001;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
