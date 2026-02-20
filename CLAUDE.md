# Poptai Harness — Email Pipeline UI

## What is this
UI-driven test harness for Popta's AI email processing pipeline. Loads 1,379 real Czech business emails into SQLite, provides a Gmail-inspired React UI for browsing and running the pipeline: spam filtering → GPT data extraction → response generation.

## Tech Stack
- Vite + React 19 + TypeScript (UI)
- Express + SQLite + Drizzle ORM (API)
- Vitest for testing
- OpenAI SDK (GPT-4o-mini)
- pnpm

## Structure
```
poptai-harness/
├── CLAUDE.md              # You are here
├── data/                  # CSV exports + SQLite DB (generated)
│   ├── formator-kontakt-*.csv          # 1,280 demolition inquiries
│   ├── formator-kontaktni-*.csv        # 16 electrical inspection requests
│   ├── formator-kontaktny-*.csv        # 83 pool quote requests
│   └── harness.db                      # SQLite (gitignored, run db:import)
├── src/
│   ├── db/                # Database layer
│   │   ├── schema.ts      # Drizzle SQLite schema
│   │   ├── index.ts       # DB connection
│   │   └── migrate.ts     # CSV → SQLite import script
│   ├── pipeline/          # Core email processing pipeline
│   │   ├── types.ts       # All data types
│   │   ├── loader.ts      # CSV loading + normalization
│   │   ├── spam/          # Spam filter (rules + GPT fallback)
│   │   ├── extractor.ts   # GPT structured data extraction
│   │   ├── responder.ts   # Response generation
│   │   └── prompts/       # Prompt templates
│   ├── server/            # Express API server (port 3001)
│   │   ├── index.ts       # Routes
│   │   └── middleware.ts   # Error handling, CORS
│   └── ui/                # React UI
│       ├── App.tsx         # Main 3-column layout
│       ├── api.ts          # API client
│       └── components/     # Sidebar, EmailList, EmailDetail, BatchToolbar
├── tests/
│   ├── spam-rules.test.ts  # Unit tests (no API needed)
│   └── fixtures/
├── scripts/
│   ├── check.sh            # lint + typecheck + test
│   └── run-pipeline.ts     # CLI pipeline runner
└── .github/workflows/ci.yml
```

## Commands
- `pnpm db:import` — import CSVs into SQLite (run first!)
- `pnpm dev` — run both API server + Vite UI
- `pnpm dev:ui` — Vite dev server only
- `pnpm dev:server` — Express API only (port 3001)
- `pnpm build` — production build
- `pnpm lint` — ESLint
- `pnpm typecheck` — tsc --noEmit
- `pnpm test` — unit tests
- `scripts/check.sh` — lint + typecheck + test (agent gate)

## API Endpoints
- `GET /api/emails?category=&status=&search=&limit=&offset=` — list emails
- `GET /api/emails/:id` — single email
- `POST /api/emails/:id/analyze-spam` — run spam filter
- `POST /api/emails/:id/extract` — extract structured data
- `POST /api/emails/:id/respond` — generate response `{ type, shortInput? }`
- `POST /api/batch/analyze-spam` — batch spam filter `{ category? }`
- `POST /api/batch/extract` — batch extraction
- `GET /api/stats` — pipeline statistics

## Pipeline Architecture
```
Raw Email (SQLite row)
  → Spam Filter (Layer 1: rules, Layer 2: GPT-4o-mini)
  → Data Extractor (GPT-4o-mini, structured output)
  → Response Generator (GPT-4o-mini, user voice)
```

## Workflow
1. Run `pnpm db:import` to populate SQLite from CSVs
2. Run `pnpm dev` to start UI + API
3. Use UI to browse emails, run spam filter, extract data, generate responses
4. Batch operations available via toolbar
5. Prompt tuning: edit `src/pipeline/prompts/`, re-run via UI

## Agent Workflow
1. Read this file first
2. Run `scripts/check.sh` after any change
3. Environment: OPENAI_API_KEY in .env (never commit)
