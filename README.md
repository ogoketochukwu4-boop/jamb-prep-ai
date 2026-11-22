# JAMB Prep AI (2027 UTME)

A mobile-first JAMB UTME preparation platform: syllabus triage, AI diagnosis, a
6-week study planner, topic lessons, and full CBT mock exams. Built with React 19,
Vite, Tailwind CSS v4 and Supabase.

## What it does

- **Offline-first**: every change is saved to IndexedDB, so the app keeps working
  without a connection or an account.
- **20 JAMB subjects** in the catalogue, with **117 syllabus topics**, 175 learning
  objectives, prerequisite edges, 14 curated lessons and a verified question bank
  seeded into Supabase.
- **Exactly four UTME subjects**, with Use of English enforced as compulsory by a
  database trigger.
- **Server-side CBT grading**: mock exams are issued by an RPC, answers are graded
  in Postgres, and `correct_option` / `explanation` are never exposed to the client.
- **AI engine** behind authenticated Supabase Edge Functions, wired into the app:
  - **AI Diagnostic** screen — `analyze-knowledge` returns a prerequisite-aware
    diagnosis, weak-subject verdicts, gap clusters and an ordered study queue.
  - **Study Planner** — `generate-study-plan` builds a 6-week, 42-day plan with
    mock/review days. Switch between the local algorithm and the AI plan.
  - **Topic Learning Centre** — `teach-topic` writes a syllabus-aligned lesson
    (cached in `topic_lessons` and on the device), and `generate-questions`
    produces hard practice items that a second moderation call re-solves.
  - `health` — provider/model/secret status.

  AI calls require a signed-in account. The app mirrors the candidate's four
  subjects and topic assessments into Supabase before diagnosis and planning, so
  the server analyses the same data the candidate sees. Offline use is unchanged:
  the local diagnostic, planner, curated lessons and CBT still work without an
  account.
- **Cloud sync**: optional email/password account syncs one owner-scoped snapshot
  per candidate. The Supabase SDK is lazy-loaded, so offline-only users do not
  download it.

## Run locally

```bash
npm install
cp .env.example .env.local     # add your Supabase URL and anon/publishable key
npm run dev
```

Production build:

```bash
npm run build
npm run preview
```

## Supabase setup

The schema and seed are in `supabase/`:

```bash
supabase db push          # apply supabase/migrations/*
psql "$DATABASE_URL" -f supabase/seed.sql
```

Key tables: `jamb_subjects`, `syllabus_topics`, `learning_objectives`,
`topic_prerequisites`, `topic_lessons`, `question_bank`, `profiles`,
`student_subjects`, `student_assessments`, `study_plans`, `study_sessions`,
`mock_examinations`, `mock_answers`, `ai_analyses`, `student_snapshots`.

Security notes:

- RLS is enabled on every table. Curriculum is public; candidate rows are
  owner-scoped with `(select auth.uid())`.
- `question_bank` hides answer columns via column-level grants and a
  verified-questions policy. Clients read safe columns or use the grading RPCs.
- `get_ai_secret(name)` is service-role-only and reads provider keys from
  Supabase Vault. Anon and authenticated roles are explicitly denied.

## AI configuration

Set these as Edge Function secrets (or store keys in Vault under
`openrouter_api_key`, `openai_api_key`, etc.):

```bash
AI_PROVIDER=openrouter
AI_MODEL=nvidia/nemotron-3-ultra-550b-a55b:free
# OPENROUTER_API_KEY=...   (or Vault secret)
```

The default model works on OpenRouter's free tier (50 free requests/day). Paid
credits allow a stronger model such as `openai/gpt-4.1` or
`anthropic/claude-sonnet-4.6`; change `AI_MODEL` without redeploying code.

AI-generated questions are inserted with `verification_status = 'unverified'` and
`source_type = 'ai_generated'`. Only verified rows are served by practice and CBT.
The generator runs a second moderation call that independently re-solves each item
and rejects wrong keys, ambiguity and duplicate options.

Deploy the functions:

```bash
supabase functions deploy health analyze-knowledge generate-study-plan teach-topic generate-questions
```

## Vercel

Production URL: **https://jamb-prep-ai.vercel.app**

Set these environment variables in the Vercel project (Production and Preview):

| Name | Value |
|---|---|
| `VITE_SUPABASE_URL` | `https://<project-ref>.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | anon or `sb_publishable_...` key |

Build command `npm run build`, output directory `dist`.

After the first deploy, add the Vercel domain to **Supabase → Authentication → URL
Configuration** (Site URL and Redirect URLs):

- Site URL: `https://jamb-prep-ai.vercel.app`
- Redirect URL: `https://jamb-prep-ai.vercel.app`

Email confirmation links use the deployed origin, so this step is required for
sign-up to work in production. AI features also require a signed-in account
because every Edge Function validates the caller's JWT.

## Data generation

`scripts/generate-supabase-seed.mjs` regenerates the SQL seed from the app's data
files:

```bash
node scripts/generate-supabase-seed.mjs
```

## Notes

- The JAMB 2027 syllabus is not published yet. Topic blocks follow the 2026 IBASS
  syllabus; changes between years are usually small.
- Proposed 2027 UTME dates: **15–25 March 2027** (Federal Ministry of Education,
  provisional). Registration dates have not been announced.
- `correct_option` is intentionally absent from public question reads. Do not add
  a view or select that exposes it.
