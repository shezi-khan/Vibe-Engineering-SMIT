# Kanban Board

A single-board Kanban app with 5 fixed (renameable) columns, drag-and-drop cards,
Supabase Auth (email + password) gating access, and Postgres persistence.

## Setup

1. Copy `.env.local.example` to `.env.local` and fill in your Supabase project's
   URL and anon key (Project Settings > API).
2. Run the schema in `supabase/migration.sql` against your Supabase database
   (Supabase SQL Editor, or `psql`). It creates `columns`/`cards`, enables RLS
   for authenticated users, and seeds demo data.
3. Install dependencies and start the dev server:

```bash
npm install
npm run dev
```

Open http://localhost:3000. Sign up with an email/password to access the board.

## Testing

```bash
npm run lint
npx tsc --noEmit
npm run test:e2e
```

`npm run test:e2e` resets the board to its seeded state before running
(`e2e/global-setup.ts`, using `supabase/reset-seed.sql`), so it needs direct
Postgres credentials in `.env.local` (`SUPABASE_DB_*`, see `.env.local.example`).
It also expects a confirmed test user matching `EMAIL`/`PASSWORD` in
`e2e/board.spec.ts`.
