import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const emails = sqliteTable('emails', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  category: text('category').notNull(),
  name: text('name'),
  email: text('email'),
  phone: text('phone'),
  message: text('message'),
  date: text('date'),
  dateRaw: text('date_raw'),
  rawFields: text('raw_fields'),
  spamResult: text('spam_result'),
  extraction: text('extraction'),
  draftResponse: text('draft_response'),
  status: text('status').notNull().default('raw'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});
