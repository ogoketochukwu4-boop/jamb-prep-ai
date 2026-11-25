# My 2026 path: HTML/CSS/JS/React → full-stack + AI SaaS engineer

## Reality check (read this when you doubt it)
- SaaS still works. AI lowered the cost of building software, so **shipping fast is easy and standing out is hard**. Your edge is a real product with real users, not more tutorials.
- Jobs still exist, but entry-level hiring is tougher and growth is concentrated in senior + AI-oriented roles. Being **AI-fluent** (using tools well, knowing when they fail) is now a baseline expectation.
- You are not behind: knowing React + JS is enough to start. Backend and AI are learnable on the job and in small projects.

## My constraints → my strategy
- **Hardware:** HP Chromebook, 4GB RAM, 64GB storage.
  - No local model training. Use **Google Colab / Kaggle** (free GPUs) and **Hugging Face Spaces** for demos.
  - No heavy local stacks. Backend = hosted **Supabase** (Postgres, auth, RLS, Edge Functions). Frontend = Vite + React locally, deploy on **Vercel**.
  - Enable Linux (Crostini) for Node/npm, or use a browser IDE when you don't want installs.
- **AI calls:** OpenRouter free tier (already wired into this project), upgrade only when the product earns it.

## My rules of work
1. **Never type boilerplate; always understand it once.** Generate scaffolds with Vite, shadcn, Supabase CLI/migrations — then reuse. If I can't explain a line, I don't ship it.
2. AI drafts; **I own the spec, data model, API contracts, tests, and review.**
3. DRY at the design level: one source of truth for schema/types, shared components, reusable prompts.
4. Every feature ends with: deploy → test on a real device → document *why*.

## What I already have
This repo (`jamb-prep-ai`) is my flagship project: React 19 + Vite + Tailwind + Supabase, offline-first IndexedDB, four-subject JAMB logic, server-side CBT grading, and AI Edge Functions (`health`, `analyze-knowledge`, `generate-study-plan`, `teach-topic`, `generate-questions`). This is stronger than a tutorial project — treat it as the portfolio centerpiece.

## 90-day plan

### Days 1–14 — Understand the backend I already have
- [ ] Read `supabase/migrations/*.sql` and explain every table, trigger, and RLS policy in my own words.
- [ ] Read `supabase/functions/*/index.ts` and trace one AI request from UI → Edge Function → database → UI.
- [ ] Add one small RPC (e.g., a stats function) and test it from the Supabase SQL editor.
- [ ] Write down 10 things AI got wrong or that I didn't understand — those are my study topics.

### Days 15–30 — Backend fundamentals (JS-first)
- [ ] SQL: joins, indexes, `EXPLAIN`, transactions. Practice on my own tables.
- [ ] Auth + RLS: owner-scoped rows, service-role secrets, why `correct_option` is hidden.
- [ ] REST design, caching, basic observability (logs + error tracking).
- [ ] Start a `LEARNING.md` with short notes — "what broke, how I fixed it."

### Days 31–60 — AI engineering (apps before models)
- [ ] Prompt design for one existing function; add structured outputs and a fallback.
- [ ] Add an **evaluation**: a small set of expected inputs/outputs, run it before shipping prompt changes.
- [ ] Learn RAG basics: embeddings + `pgvector` over my syllabus topics.
- [ ] Optional: classic ML in Colab (scikit-learn) — no local GPU needed.

### Days 61–90 — Ship, distribute, prove it
- [ ] Deploy to Vercel with real env vars; add the domain to Supabase Auth settings.
- [ ] Get 10 real users (JAMB students), watch how they use it, fix what breaks.
- [ ] Write 2–3 posts: architecture, an AI failure + fix, what I learned shipping.
- [ ] Polish GitHub README, pin the project, and start applying with **direct outreach** to hiring managers (referrals beat the ATS queue).

## Daily loop
`plan → let AI draft → read + question it → test → deploy → document the why`

## Definition of "I'm making it"
- A deployed SaaS with users who would be upset if it disappeared.
- I can explain every layer: UI, state, API, database, security, AI.
- I can show a trail of shipped work and clear writing — that's what gets interviews in 2026.

## Getting the job: a 30-day campaign

### 1. Pick the right target
Aim at **Junior Frontend / Full-stack Engineer** roles (React + a backend). "AI Engineer" is usually a mid/senior title — let AI be the thing that makes you stand out in interviews, not the job title you demand on day one.

### 2. Have these four assets before applying
- **Live URL** of this app on Vercel (working on a phone, not just localhost).
- **Clean GitHub**: meaningful commits, a README with screenshots and architecture notes.
- **One-page CV** with links at the top, projects section first, no invented experience.
- **One write-up** ("How I built JAMB Prep AI") showing decisions, bugs, and AI failures you caught.

### 3. Where to look (Nigeria + remote)
- LinkedIn (filter: Entry level / Junior, Remote), Indeed Nigeria, Glassdoor, Jobberman.
- Remote boards: Wellfound, RemoteOK, Remotive, Himalayas, Crossover, Jobgether, Remote Rocketship (Africa-focused), Y Combinator "Work at a Startup", Hacker News "Who is hiring?".
- Nigerian tech companies that hire juniors: Paystack, Flutterwave, Moniepoint, Andela, Interswitch, and startups posting on X/LinkedIn.

### 4. Weekly numbers (small, repeatable)
- **10 tailored applications** per week (adjust the CV summary + one bullet for each role).
- **5 warm messages** per week to engineers/hiring managers — referrals fill a large share of junior roles.
- **1 post** per week about something you shipped or learned.
- **2 mock interviews** per week (use AI to run them out loud).

### 5. Outreach template (keep it short and human)
> Hi [name] — I'm a React developer building a JAMB prep app with Supabase and AI (live: [link]). I'm looking for a junior full-stack role and would value 10 minutes of your advice. Is your team hiring right now?

### 6. Interview prep
Be ready to: demo the app and explain three decisions; debug a broken React component; write a SQL query; explain RLS/auth and why answer keys aren't exposed; describe how you use AI and where it fails. Practice **speaking** answers, not just thinking them.

### 7. Track and follow up
Spreadsheet columns: company, role, link, date applied, contact, follow-up date, status. Follow up after 5–7 days with one polite message.

### 8. Mindset
Expect rejections — 3–6 months is normal. **Apply while you're still building**; nobody feels ready. Use AI to tailor CVs, draft messages, and run mock interviews — never to invent experience. Internships, freelance gigs and open-source contributions all count as real experience.
