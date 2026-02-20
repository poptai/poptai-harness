# Poptai Harness — Email Pipeline Test Harness

## What is this
Test harness for Popta's AI email processing pipeline. Loads real exported Czech business emails (1,379 messages across 3 categories) and runs them through: spam filtering → GPT data extraction → response generation.

Goal: Tweak prompts, measure accuracy, prove the pipeline works before building into production.

## Tech Stack
- Vite + React 19 + TypeScript
- Vitest for testing
- OpenAI SDK (GPT-4o-mini)
- pnpm

## Monorepo Structure
```
poptai-harness/
├── CLAUDE.md              # You are here
├── AGENTS.md              # Links here
├── data/                  # Real email exports (CSV) + original viewer
│   ├── formator-kontakt-*.csv          # 1,280 demolition inquiries (~22% spam)
│   ├── formator-kontaktni-*.csv        # 16 electrical inspection requests
│   ├── formator-kontaktny-*.csv        # 83 pool quote requests (has structured fields!)
│   └── email-viewer.html               # Original Gmail-style viewer
├── src/
│   ├── pipeline/          # Core email processing pipeline
│   │   ├── types.ts       # All data types
│   │   ├── loader.ts      # CSV loading + normalization
│   │   ├── spam/
│   │   │   ├── rules.ts   # Rule-based pre-filter (fast, free)
│   │   │   ├── classifier.ts  # GPT-4o-mini fallback classifier
│   │   │   └── index.ts   # Orchestrator: rules first → GPT if unsure
│   │   ├── extractor.ts   # GPT-4o-mini structured data extraction
│   │   ├── responder.ts   # Response generation (yes/no/custom)
│   │   └── prompts/       # Prompt templates (THE thing we tune)
│   │       ├── spam.ts
│   │       ├── extract.ts
│   │       └── respond.ts
│   ├── ui/                # React viewer (evolved from email-viewer.html)
│   └── App.tsx
├── tests/
│   ├── spam-rules.test.ts      # Unit tests (no API, runs in CI)
│   ├── spam-classifier.test.ts # Integration tests (needs API key)
│   ├── extractor.test.ts       # Extraction accuracy tests
│   └── fixtures/               # Test email samples
├── scripts/
│   ├── check.sh           # lint + types + test (agent runs this)
│   └── run-pipeline.ts    # CLI to run pipeline on all emails
├── .github/workflows/ci.yml
├── vitest.config.ts
└── package.json
```

## Commands
- `pnpm dev` — run dev server (UI)
- `pnpm build` — build
- `pnpm lint` — ESLint
- `pnpm typecheck` — tsc --noEmit
- `pnpm test` — run unit tests (no API key needed)
- `pnpm test:integration` — run integration tests (needs OPENAI_API_KEY)
- `pnpm pipeline` — run full pipeline on all emails (needs OPENAI_API_KEY)
- `scripts/check.sh` — lint + typecheck + test (agent gate)

## Data
3 CSV files with Czech business form submissions:
- **Demolice** (1,280 msgs): Demolition quotes. ~22% English spam mixed in. Columns: timestamp, name, email, phone, message
- **Elektrorevize** (16 msgs): Electrical inspections. 100% clean. Columns: timestamp, name, email, phone, file, message
- **Bazény** (83 msgs): Pool quotes. Has structured dimension fields! Columns: timestamp, name, email, phone, height, width, length, poolType, message

Dates are Czech format: "Úno 9, 2026 @ 3:47 PM"
Phone numbers: Czech (+420), no country code prefix usually
Email column name differs per CSV: "Emailová adresa" vs "E-mail"

## Pipeline Architecture
```
Raw Email (CSV row)
  → Spam Filter (Layer 1: rules, Layer 2: GPT-4o-mini)
  → Data Extractor (GPT-4o-mini, structured output)
  → Response Generator (GPT-4o-mini, user voice)
```

### Spam Filter (2 layers)
**Layer 1 — Rules (free, instant):**
- Language detection: English message on Czech form = suspicious
- URL density: 3+ links = likely spam
- Known patterns: SEO, backlinks, marketing keywords
- Returns: spam | not-spam | uncertain

**Layer 2 — GPT-4o-mini (for uncertain only):**
- Only called when rules return "uncertain"
- System prompt classifies as spam/not-spam with confidence

### Data Extractor
Extracts structured data from legitimate emails:
- Category (demolice/elektro/bazeny)
- Service type, dimensions, location
- Contact preferences, urgency
- For bazény: compare against actual structured fields for accuracy measurement

### Response Generator
Three modes:
- **Yes:** Generate acceptance/quote response in business Czech
- **No:** Generate polite decline in business Czech
- **Custom:** User provides short note ("20 000kc, ozvu se o tyden") → GPT expands to full professional email

## Coding Conventions
- TypeScript strict, no `any`
- All pipeline functions are pure where possible (input → output)
- Prompts live in `src/pipeline/prompts/` as template functions
- Tests use fixtures from `tests/fixtures/`
- Environment: OPENAI_API_KEY in .env (never commit)
- Czech comments are OK in prompts, English elsewhere

## Agent Workflow
1. Read this file first
2. Run `scripts/check.sh` after any change
3. Pipeline changes → update relevant test
4. Prompt changes → run `pnpm test:integration` to check accuracy
5. Never commit .env or API keys
