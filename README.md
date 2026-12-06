# SkillForge

SkillForge is a complete learning portal built around one idea: a course's glossary is the single source of truth, and every activity is generated from it. Learners review terms, practise in six formats, track progress and earn a certificate that anyone can verify.

The repository includes the full Next.js app, Supabase schema and seed data, admin CMS, automated tests, scripts and deployment notes.

## Features

**Learner experience**

- Email/password and Google sign-in with Supabase Auth.
- Dashboard with course progress, best scores, recent attempts and certificates.
- Course catalogue with pass marks, term counts and completion badges.
- Five interactive activities per course:
  - **Flash Cards** — flip, self-assess and score recall.
  - **Quiz** — ten auto-generated multiple-choice questions.
  - **Matching** — pair terms with definitions; misses reduce the score.
  - **Crossword** — a stable generated grid with definition clues.
  - **Adventure** — a bonus battle game driven by quiz questions.
- Searchable, letter-filtered glossary.
- Automatic certificate issue after the four core activities are passed.
- Public certificate verification at `/verify/[code]` and a downloadable PDF.
- Profile and password settings.

**Admin CMS**

- Staff-only console with aggregate stats, recent attempts and activity breakdown.
- Course create/edit/delete, draft/publish/archive workflow.
- Glossary term CRUD, crossword eligibility toggle and CSV import.
- Crossword layout generation and activation.
- User list, role management and per-learner progress review.
- Audit log for staff actions.
- Role changes are guarded: the last administrator cannot be demoted and only admins can change roles.

**Engineering**

- Next.js 15 App Router, React 19, TypeScript strict mode.
- Tailwind CSS 3.4 with a small hand-built component set (no UI kit dependency).
- Supabase Row Level Security on every table.
- Service-role key used only in server code (API routes and scripts).
- Zod validation on every mutation endpoint.
- Vitest unit tests for scoring, quiz generation and crossword generation.
- Playwright smoke tests for public and signed-in flows.
- GitHub Actions workflow for typecheck, tests and production build.

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 15 (App Router) |
| UI | React 19, Tailwind CSS 3.4 |
| Language | TypeScript 5 |
| Data/Auth | Supabase (Postgres, Auth, Storage) |
| Validation | Zod |
| PDF | pdf-lib |
| CSV | Papa Parse |
| Unit tests | Vitest |
| E2E | Playwright |
| Runtime | Node.js 20 LTS |

## Quick start

### 1. Prerequisites

- Node.js 20 LTS (Node 22+ also works)
- npm
- Docker Desktop (for the Supabase CLI) or a hosted Supabase project

### 2. Install

```bash
npm install
```

### 3. Start Supabase locally

```bash
npx supabase start
```

The CLI prints the local API URL and keys. Copy them into `.env.local`:

```bash
cp .env.example .env.local
```

```dotenv
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=<local anon key>
SUPABASE_SERVICE_ROLE_KEY=<local service_role key>
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

> The service-role key bypasses RLS. Keep it server-side and never prefix it with `NEXT_PUBLIC_`.

### 4. Apply the schema and seed

```bash
npx supabase db reset
```

`supabase db reset` applies every migration in `supabase/migrations/` and then runs `supabase/seed.sql`. The seed creates the **Workplace Communication** course with 41 original glossary terms and 13 crossword-eligible terms.

For a hosted project, link and push the migrations plus the seed:

```bash
npx supabase link --project-ref <project-ref>
npx supabase db push --remote --include-seed
```

Supabase CLI 3 targets the local stack by default, so `--remote` is required. Alternatively, run the migration files in order and then `seed.sql` in the SQL editor.

### 5. Create an administrator

Register an account in the app first, then promote it with the service-role key:

```bash
npm run seed:admin -- you@example.com "Your Name"
```

The script creates a missing profile row if needed, refuses to run without the service-role key, and writes the role through the service-role client so the anti-escalation trigger is satisfied.

### 6. Run the app

```bash
npm run dev
```

Open <http://localhost:3000>, sign in, and the seeded course is ready.

## Environment variables

| Variable | Scope | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Browser/server anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server only** | Attempt writes, certificate issue, admin API, scripts |
| `NEXT_PUBLIC_SITE_URL` | Public | Canonical URL used in certificate PDFs and verification links. Falls back to the Vercel deployment URL when unset |
| `E2E_LEARNER_EMAIL` | Test only | Learner account for Playwright |
| `E2E_LEARNER_PASSWORD` | Test only | Learner password for Playwright |
| `E2E_BASE_URL` | Test only | Override the Playwright base URL |

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start Next.js in development |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Vitest unit tests |
| `npm run test:e2e` | Playwright tests |
| `npm run db:start` / `db:stop` | Start/stop local Supabase |
| `npm run db:reset` | Rebuild the local database and reseed |
| `npm run db:push` | Push migrations to a linked project |
| `npm run seed:admin -- <email> ["Name"]` | Promote an existing account to admin |
| `npm run seed:glossary -- <file.csv> [slug]` | Import a glossary CSV |

### CSV format

```csv
term,definition,crossword
Active Listening,Giving a speaker full attention and confirming what you heard.,0
Agenda,A written list of topics a meeting will cover.,1
```

`crossword` is optional and accepts `1/0`, `true/false` or `yes/no`. Imports upsert on `(course_id, term)`, so re-running is safe.

## Database

Migrations:

1. `0001_schema.sql` — enums, tables, indexes, timestamps and the auth-user profile trigger.
2. `0002_rls.sql` — row-level security, role helpers, anti-escalation trigger.
3. `0003_functions.sql` — progress/certificate trigger, public verification and admin stats.
4. `0004_storage.sql` — `covers` and `certificates` buckets with policies.

Key behaviours:

- A profile row is created automatically for every new auth user.
- Inserting an attempt updates `progress`, creates an enrollment if needed, and issues a certificate once all four core activities are completed at or above the course pass mark.
- `attempts` are read-only to clients. Writes go through `POST /api/attempts`, which authenticates the session, validates the payload and writes with the service role, setting `user_id` from the verified session rather than the request body.
- Certificate verification uses a `security definer` function that returns only name, course, date and score.
- Storage: course covers are public; certificate files are private and scoped to the owner's folder.

## Security model

- Admin pages are guarded twice: the proxy redirects non-staff, and the server layout calls `requireStaff()` / `requireAdmin()`.
- Admin API routes call `requireApiStaff()` or `requireApiAdmin()` before touching data.
- RLS is enabled on every table, with security-definer helpers to avoid recursive profile checks.
- A trigger blocks role changes unless the caller is an admin or the service role.
- The last administrator cannot be demoted through the UI/API.
- All admin mutations are validated with Zod and written to `audit_log`.
- Service-role usage is limited to `lib/supabase/admin.ts`, API routes, and local scripts.

## Testing

```bash
npm test
npm run typecheck
npm run build
```

Unit tests cover the crossword generator (placement, determinism, empty input), quiz generation and scoring.

Playwright:

```bash
# Public tests always run.
npx playwright install --with-deps chromium
npm run test:e2e
```

Set `E2E_LEARNER_EMAIL` and `E2E_LEARNER_PASSWORD` to enable the signed-in tests. The suite expects the seeded `workplace-communication` course.

## Deployment

### Vercel

1. Import the repository into Vercel.
2. Add all four environment variables for Production and Preview.
3. Deploy. `vercel.json` is included for framework defaults.
4. In Supabase Auth, set the Site URL to the production domain and add:
   - `https://your-domain/auth/callback`
   - `https://your-domain/**` for local/preview redirects if needed.
5. Add the production domain to Google OAuth redirect URLs if Google sign-in is enabled.

### Supabase

- Run all migrations and seed data.
- Enable email confirmation if you want verified addresses before sign-in.
- Optionally configure custom SMTP for auth emails.
- Keep the service-role key in Vercel only; never expose it to the browser.

### Post-deploy checklist

- [ ] Register a learner and complete flash cards, quiz, matching and crossword.
- [ ] Confirm a certificate appears on the dashboard and `/verify/<code>`.
- [ ] Download the certificate PDF.
- [ ] Sign in as staff and verify course/term/user screens.
- [ ] Change a role and confirm the audit log entry.
- [ ] Publish a draft course and confirm it appears in the catalogue.

## Project structure

```text
app/
  (auth)/                 login, register, password reset, callback
  (learner)/              dashboard, courses, activities, certificates, settings
  admin/                  staff console
  api/                    attempts, certificates, crossword, admin CRUD
  verify/[code]/          public certificate verification
components/
  activities/             flashcards, quiz, matching, crossword, adventure, glossary
  admin/                  course/term/user management
  auth/                   auth forms
  certificates/           print/copy actions
  courses/                activity page shell
  dashboard/              progress ring, activity cards, attempt table
  layout/                 sidebars, top bar, sign out
  ui/                     button, card, input, badge, dialog, progress, toast
lib/
  crossword/              generator, types, validation
  quiz/                   question generator
  supabase/               browser, server, admin and middleware clients
  api.ts                  API auth guards and audit helper
  auth.ts                 server page guards
  certificates.ts         completion rules and certificate helpers
  scoring.ts              shared score formulas
supabase/
  migrations/             schema, RLS, functions, storage
  seed.sql                Workplace Communication course
scripts/                  admin promotion and glossary import
tests/
  unit/                   Vitest
  e2e/                    Playwright
```

## Content note

The seeded Workplace Communication definitions are original SkillForge wording written for this project. The portal, branding and UI are original and do not reuse any third-party course interface or trademark.

## Troubleshooting

**`Missing NEXT_PUBLIC_SUPABASE_URL` at runtime** — create `.env.local` and restart `npm run dev`.

**`new row violates row-level security policy` when changing a role** — use the admin API/UI or `npm run seed:admin`; direct learner updates cannot change `role`.

**Crossword is missing words** — only terms with `crossword_eligible = true` are used. Check the term table in the admin console, then regenerate the layout.

**Certificate does not appear** — confirm the course has certificates enabled, the pass mark is reachable, and all four core activities have `completed = true` in `progress`. Adventure and glossary do not count toward the certificate.

**Playwright signed-in tests are skipped** — set `E2E_LEARNER_EMAIL` and `E2E_LEARNER_PASSWORD` for a real learner account.

**`npm test` fails on an unusual Node build** — the Vitest config runs a single worker for reliability. Node 20 LTS is the supported runtime.
