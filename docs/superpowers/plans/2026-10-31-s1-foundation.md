# S1 Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A runnable local web app (`web/`) with the app shell for IELTS + TOEIC, settings, XP/streak/badges, and the AI job layer that later sprints build on.

**Architecture:** Next.js App Router app in `web/`, talking server-side to a local Supabase (Docker via `npx supabase`). No login: one default profile row, every user table keyed by `user_id`. AI calls go through an `AiProvider` interface, queued in `ai_jobs`, counted in `ai_usage`, cached in `ai_cache`.

**Tech Stack:** Next.js 15 (App Router, TypeScript, `src/` dir), React 19, Tailwind CSS 4, shadcn/ui, lucide-react, zod, @supabase/supabase-js, @google/genai, Vitest + @testing-library/react, Supabase CLI (`npx supabase`).

**Spec:** `docs/specs/index.md`, `docs/specs/architecture/`, `docs/specs/sprint-1/`.

## Global Constraints

- App lives in `web/`; Supabase project files in `web/supabase/`.
- UI copy Vietnamese by default, EN toggle for system strings; code, comments, commit titles in English. Commit messages: one-line title only + the `Co-Authored-By` line.
- No login, no payments, no Free/Pro gating anywhere.
- The browser never holds the Supabase service key or the Gemini key: DB and AI access only in server code (`import 'server-only'`).
- Gemini model IDs come from env: `GEMINI_MODEL_GRADE=gemini-3.8-flash`, `GEMINI_MODEL_LIGHT=gemini-3.5-flash-lite`.
- Daily AI cap from env `AI_DAILY_LIMIT` (default 80).
- Default profile id is the constant `DEFAULT_USER_ID = '00000000-0000-0000-0000-000000000001'`.
- Visual design: own palette, icons from lucide (see `docs/specs/design-system.md`).

- User-facing copy (added 2026-10-31, owner): never show env var names, file paths, shell commands, model IDs or "restart" to learners. Learner sees a plain message, e.g. AI off → "Chấm điểm AI đang tạm dừng. Bài của bạn đã được lưu và sẽ tự chấm khi AI hoạt động lại." Setup details (API key, models, quota, backup) live only in an admin area (`profiles.role = 'admin'`, Settings → Quản trị): admin pastes the Gemini key in a form, stored server-side encrypted (service-only table, no RLS policy), DB value overrides env. Reviewers block any task that breaks this.

## Review Focus

1. Gemini key missing or invalid → app still loads; AI features show "Chưa cấu hình AI" and jobs stay `pending`, not crash (Task 6 test `runs no job without key`).
2. Daily AI cap reached → new jobs stay `pending` with reason `quota`, and run the next day (Task 6 test `respects daily limit`).
3. Streak across midnight in the learner's timezone (Asia/Ho_Chi_Minh), not UTC (Task 5 test `uses profile timezone`).
4. Same submission graded twice → second call served from `ai_cache`, no usage counted (Task 6 test `cache hit does not count usage`).
5. Settings form with an exam date in the past or minutes outside 15–240 → rejected with a Vietnamese message (Task 7 tests).

---

### Task 1: Scaffold `web/` with local Supabase

**Files:**
- Create: `web/` (create-next-app output), `web/vitest.config.ts`, `web/src/test/setup.ts`, `web/.env.example`, `web/supabase/config.toml` (via `supabase init`), `web/README.md`
- Modify: `.gitignore` (add `web/.env.local`, `web/node_modules/`, `web/.next/`)
- Test: `web/src/test/smoke.test.ts`

**Interfaces:**
- Produces: npm scripts `dev`, `build`, `test` (`vitest run`), `db:start` (`supabase start`), `db:reset` (`supabase db reset`), `db:types` (`supabase gen types typescript --local > src/lib/db/types.ts`).

- [ ] **Step 1:** `npx create-next-app@15 web --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm`, then `npx shadcn@latest init -d` and add components `button card input label select switch tabs dialog dropdown-menu badge progress separator sheet tooltip sonner`.
- [ ] **Step 2:** Install `zod @supabase/supabase-js @google/genai server-only lucide-react` and dev `vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom supabase`. Vitest config: jsdom env, `@` alias, setup file importing jest-dom.
- [ ] **Step 3:** Write `smoke.test.ts`: `expect(1 + 1).toBe(2)`; run `npm test` → PASS.
- [ ] **Step 4:** `npx supabase init` in `web/`; `npm run db:start` → prints API URL `http://127.0.0.1:54321` and service_role key. `.env.example` lists `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, `GEMINI_MODEL_GRADE`, `GEMINI_MODEL_LIGHT`, `AI_DAILY_LIMIT`, `WHISPER_URL=http://127.0.0.1:8178`, `BACKUP_DIR`. Write `.env.local` with the local values (not committed).
- [ ] **Step 5:** `npm run build` → succeeds. README: how to start (db:start, dev), env vars.
- [ ] **Step 6:** Commit `Scaffold Next.js app with local Supabase`.

### Task 2: S1 database schema + default profile

**Files:**
- Create: `web/supabase/migrations/20261031000001_foundation.sql`, `web/supabase/seed.sql`, `web/src/lib/db/types.ts` (generated)
- Test: `web/src/lib/db/schema.int.test.ts`

**Interfaces:**
- Produces tables (all with `id uuid pk default gen_random_uuid()`, `created_at timestamptz default now()`):
  - `profiles` (pk `id` = user id): `display_name text`, `program text check in ('ielts','toeic') default 'ielts'`, `ielts_module text check in ('academic','general') default 'academic'`, `target_overall numeric(2,1) default 7.0`, `target_l/r/w/s numeric(2,1)`, `current_band numeric(2,1) null`, `exam_date date null`, `minutes_per_day int default 120 check between 15 and 240`, `days_per_week int default 7 check between 3 and 7`, `timezone text default 'Asia/Ho_Chi_Minh'`, `reminder_time time default '20:00'`, `paused_until date null`, `locale text check in ('vi','en') default 'vi'`, `theme text check in ('system','light','dark') default 'system'`, `send_audio_to_ai boolean default false`, `toeic_target int null`, `toeic_exam_date date null`, `onboarded_at timestamptz null`.
  - `xp_events` (`user_id`, `kind text`, `amount int`, `ref text null`), `streaks` (`user_id` pk, `current int`, `longest int`, `last_day date null`), `badges` (`user_id`, `code text`, `earned_at`; unique (user_id, code)), `notifications` (`user_id`, `kind text`, `title text`, `body text`, `link text null`, `read_at timestamptz null`).
  - `ai_jobs` (`user_id`, `kind text`, `input jsonb`, `input_hash text`, `status text check in ('pending','running','done','failed') default 'pending'`, `attempts int default 0`, `next_run_at timestamptz default now()`, `last_error text null`, `result jsonb null`, `finished_at timestamptz null`), `ai_usage` (`day date`, `model text`, `calls int`; pk (day, model)), `ai_cache` (`input_hash text pk`, `kind text`, `result jsonb`), `content_reports` (`user_id`, `ref text`, `note text`, `resolved boolean default false`).
- Seed: one `profiles` row with `id = DEFAULT_USER_ID`, `display_name = 'Bạn'`; one `streaks` row.

- [ ] **Step 1:** Write `schema.int.test.ts` (runs only when `SUPABASE_SERVICE_ROLE_KEY` set; `describe.skipIf`): select default profile → `program === 'ielts'`, `minutes_per_day === 120`; insert profile update `minutes_per_day: 300` → error; insert two `badges` with the same code → second fails.
- [ ] **Step 2:** Run `npx vitest run src/lib/db` → FAIL (table missing).
- [ ] **Step 3:** Write migration + seed; `npm run db:reset`; `npm run db:types`.
- [ ] **Step 4:** Run tests → PASS.
- [ ] **Step 5:** Commit `Add foundation schema and default profile`.

### Task 3: Server DB client and profile repository

**Files:**
- Create: `web/src/lib/db/server.ts`, `web/src/lib/constants.ts`, `web/src/lib/profile/repo.ts`, `web/src/lib/profile/schema.ts`
- Test: `web/src/lib/profile/schema.test.ts`, `web/src/lib/profile/repo.int.test.ts`

**Interfaces:**
- Produces:
  - `constants.ts`: `export const DEFAULT_USER_ID: string`
  - `server.ts`: `export function db(): SupabaseClient<Database>` (service key, `server-only`)
  - `schema.ts`: `export const profileUpdateSchema: z.ZodType<ProfileUpdate>` — validates: `minutes_per_day` 15–240 (msg `'Thời gian học mỗi ngày phải từ 15 đến 240 phút'`), `exam_date` null or ≥ today in profile timezone (msg `'Ngày thi phải ở tương lai'`), targets in 0.5 steps 4.0–9.0, `toeic_target` 10–990.
  - `repo.ts`: `getProfile(): Promise<Profile>`, `updateProfile(patch: ProfileUpdate): Promise<Profile>` (parses with schema, throws `ZodError`).

- [ ] **Step 1:** Unit tests for `profileUpdateSchema`: accepts `{minutes_per_day: 90}`; rejects 10 and 300 with the exact message; rejects `exam_date` yesterday; rejects `target_overall: 6.3`; accepts `exam_date: null`.
- [ ] **Step 2:** Run → FAIL. Implement. Run → PASS.
- [ ] **Step 3:** Integration test: `updateProfile({minutes_per_day: 90})` then `getProfile()` returns 90; restore 120.
- [ ] **Step 4:** Commit `Add server DB client and profile repository`.

### Task 4: App shell and navigation

**Files:**
- Create: `web/src/lib/nav.ts`, `web/src/components/shell/sidebar.tsx`, `web/src/components/shell/header.tsx`, `web/src/components/shell/program-switch.tsx`, `web/src/components/shell/theme-toggle.tsx`, `web/src/components/coming-soon.tsx`, `web/src/app/(app)/layout.tsx`, `web/src/app/(app)/[program]/[[...slug]]/page.tsx`, `web/src/app/page.tsx` (redirect to `/{profile.program}/dashboard`), `web/src/lib/i18n.ts`
- Test: `web/src/lib/nav.test.ts`, `web/src/components/shell/sidebar.test.tsx`

**Interfaces:**
- Produces:
  - `nav.ts`: `export type Program = 'ielts' | 'toeic'`; `export type NavItem = { key: string; label: { vi: string; en: string }; href: string; icon: string; group: 'learn' | 'practice' | 'tools' }`; `export function navFor(program: Program): NavItem[]`.
  - IELTS items (in order, `href` relative to `/ielts`): dashboard Tổng quan, tutor Gia sư AI, plan Lộ trình, mock-tests Đề thi thử, feedback Nhận xét, error-log Nhật ký lỗi, stats Thống kê, lessons Bài học, grammar Ngữ pháp, vocab Từ vựng, dictation Chính tả, impromptu Impromptu, shadowing Shadowing, pronunciation Phát âm, tools Công cụ, samples Bài mẫu.
  - TOEIC items (relative to `/toeic`): dashboard, plan, mock-tests, parts Luyện Part, writing, speaking, courses Khoá học, grammar, vocab, dictation, shadowing, pronunciation, tutor, progress Thống kê.
  - `i18n.ts`: `t(locale, key)` for shell strings.
  - `[program]/[[...slug]]` renders `<ComingSoon title=… />` for any route a later sprint has not implemented; later sprints add concrete routes that take precedence.
  - Header takes props `{ streak: number; xp: number; level: number }` (layout passes zeros until Task 5 wires `getProgressSummary()`), program switch (updates `profiles.program`, navigates), theme toggle (system/light/dark, stored in profile + `class` on `<html>`), locale toggle VI/EN, link to `/settings`.

- [ ] **Step 1:** `nav.test.ts`: `navFor('ielts')` has 16 items, first key `dashboard`, includes `dictation`; `navFor('toeic')` has 14 items; every href starts with `/{program}/`; keys unique.
- [ ] **Step 2:** Run → FAIL. Implement `nav.ts`. Run → PASS.
- [ ] **Step 3:** `sidebar.test.tsx`: renders all IELTS labels in VI; with `locale='en'` shows `Dashboard`; active item (current path) has `aria-current="page"`.
- [ ] **Step 4:** Implement shell components (responsive: sidebar collapses to a sheet under 1024px) and layout; header reads progress via a server component.
- [ ] **Step 5:** `npm run build` → PASS; `npm run dev` and open `/` → redirected to `/ielts/dashboard` showing "Sắp có"; switch to TOEIC → `/toeic/dashboard`.
- [ ] **Step 6:** Commit `Add app shell with IELTS and TOEIC navigation`.

### Task 5: XP, level, streak, badges

**Files:**
- Create: `web/src/lib/progress/xp.ts`, `web/src/lib/progress/streak.ts`, `web/src/lib/progress/badges.ts`, `web/src/lib/progress/service.ts`
- Test: `web/src/lib/progress/xp.test.ts`, `streak.test.ts`, `badges.test.ts`

**Interfaces:**
- Produces:
  - `xp.ts`: `export const XP: Record<XpKind, number>` with exact values `listening_drill 10, reading_drill 15, listening_full 40, reading_full 55, rewrite_fixed 10, rewrite_spoken 20, vocab_session 25, grammar_correct 10, shadow_sentence 10, toeic_writing 50, toeic_correct 10, dictation_sentence 10`; `export function levelFromXp(total: number): { level: number; current: number; next: number }` — level = `floor(sqrt(total / 7)) + 1` capped at 99 (so 1551 XP → level 15).
  - `streak.ts`: `export function nextStreak(s: { current: number; longest: number; last_day: string | null }, now: Date, timezone: string): { current: number; longest: number; last_day: string }` — same local day → unchanged; previous local day → +1; gap → 1; `longest = max`.
  - `badges.ts`: `export const BADGES` (codes `streak_3/7/14/30/60/100`, `level_5/10/25/50`, `cards_100/500/1000`, `first_test`, `target_reached`) and `export function newlyEarned(state: { streak: number; level: number; cards: number; tests: number; bandReached: boolean }, owned: string[]): string[]`.
  - `service.ts`: `awardXp(kind: XpKind, ref?: string): Promise<{ total: number; level: number; newBadges: string[] }>` (inserts xp_event, updates streak, inserts badges + a notification per badge); `getProgressSummary(): Promise<{ xp: number; level: number; streak: number }>`.

- [ ] **Step 1:** Tests: `levelFromXp(0).level === 1`, `levelFromXp(1551).level === 15`; `nextStreak` with last_day `2026-10-30`, now `2026-10-31T01:00:00+07:00`, tz `Asia/Ho_Chi_Minh` → current+1; **uses profile timezone**: now `2026-10-30T18:30:00Z` (= 01:30 on 31/10 in VN) with last_day `2026-10-30` → +1, but with tz `UTC` → unchanged; gap of 2 days → 1. `newlyEarned({streak: 7, …}, ['streak_3'])` → `['streak_7']`.
- [ ] **Step 2:** Run → FAIL. Implement. Run → PASS.
- [ ] **Step 3:** In `web/src/app/(app)/layout.tsx`, pass `getProgressSummary()` to the header instead of zeros.
- [ ] **Step 4:** Commit `Add XP, level, streak and badge logic`.

### Task 6: AI layer (provider, queue, budget, cache)

**Files:**
- Create: `web/src/lib/ai/provider.ts`, `web/src/lib/ai/gemini.ts`, `web/src/lib/ai/fake.ts`, `web/src/lib/ai/jobs.ts`, `web/src/lib/ai/budget.ts`, `web/src/lib/ai/hash.ts`, `web/src/app/api/ai/run/route.ts`
- Test: `web/src/lib/ai/jobs.test.ts`, `web/src/lib/ai/hash.test.ts`

**Interfaces:**
- Produces:
  - `provider.ts`: `export interface AiProvider { name: string; generateJson<T>(req: { model: 'grade' | 'light'; system: string; prompt: string; schema: z.ZodType<T> }): Promise<T>; chat(req: { system: string; messages: { role: 'user' | 'model'; text: string }[] }): AsyncIterable<string> }`; `export function getProvider(): AiProvider | null` (null when `GEMINI_API_KEY` unset).
  - `gemini.ts`: `GeminiProvider` using `@google/genai` with `responseMimeType: 'application/json'`, parses with the zod schema, throws `AiError('invalid_json' | 'quota' | 'network')`; maps HTTP 429 to `quota`.
  - `hash.ts`: `inputHash(kind: string, input: unknown): string` — sha256 of `kind` + stable JSON (sorted keys).
  - `budget.ts`: `canCall(day: string): Promise<boolean>`, `countCall(day: string, model: string): Promise<void>` against `AI_DAILY_LIMIT`.
  - `jobs.ts`: `export type JobHandler<I, O> = { kind: string; schema: z.ZodType<O>; build(input: I): { model: 'grade' | 'light'; system: string; prompt: string } }`; `registerHandler(h)`; `enqueue<I>(kind: string, input: I): Promise<{ jobId: string }>` (cache hit → job created already `done` with cached result); `runPending(opts?: { provider?: AiProvider | null; now?: Date; max?: number }): Promise<{ ran: number; skipped: 'no_key' | 'quota' | null }>`; retry backoff: attempts 1→+1 min, 2→+10 min, 3→+60 min, after 5 → `failed`; quota error or `canCall` false → stays `pending`, `next_run_at` = next local midnight.
  - `GET /api/ai/run` calls `runPending({ max: 5 })`; the client polls it every 15 s while any job is pending (used by later sprints).
- [ ] **Step 1:** Tests (with `FakeProvider` and an in-memory store injected into `jobs.ts` via `setStore()`): **runs no job without key** (`provider: null` → `{ ran: 0, skipped: 'no_key' }`, job still pending); **respects daily limit** (limit 1, two jobs → one done, one pending with next_run_at next midnight VN); **cache hit does not count usage** (enqueue same input twice after first done → second job done immediately, usage calls still 1); invalid JSON from provider → attempts 1, next_run_at +1 min; 5 failures → `failed`. `hash.test`: key order does not change the hash.
- [ ] **Step 2:** Run → FAIL. Implement with a `JobStore` interface (`supabaseStore` default, `memoryStore` for tests). Run → PASS.
- [ ] **Step 3:** Commit `Add AI provider layer with job queue, daily budget and cache`.

### Task 7: Settings page

**Files:**
- Create: `web/src/app/(app)/settings/page.tsx`, `web/src/app/(app)/settings/actions.ts`, `web/src/components/settings/*.tsx`
- Test: `web/src/app/(app)/settings/actions.test.ts`

**Interfaces:**
- Consumes: `updateProfile`, `profileUpdateSchema` (Task 3), `getProvider` and `ai_usage` (Task 6).
- Produces: `saveSettings(formData: FormData): Promise<{ ok: true } | { ok: false; errors: Record<string, string> }>`.
- Sections (Vietnamese): **Mục tiêu** (band tổng + 4 kỹ năng, Academic/General, ngày thi or "Chưa đặt lịch", phút/ngày, ngày/tuần, TOEIC target + date), **Học tập & nhắc nhở** (múi giờ, giờ nhắc, tạm dừng 1/7/30 ngày → `paused_until`), **Giao diện** (sáng/tối/hệ thống, VI/EN), **AI** (trạng thái key "Đã cấu hình"/"Chưa cấu hình AI", lượt hôm nay `x / AI_DAILY_LIMIT`, model IDs, công tắc "Gửi audio cho AI chấm phát âm" with note "Google có thể dùng dữ liệu gói free để huấn luyện"), **Sao lưu** (last backup time read from `BACKUP_DIR/latest.txt`, command hint), **Làm lại kiểm tra đầu vào** (link `/ielts/onboarding`, works in S5).
- [ ] **Step 1:** Tests: `saveSettings` with minutes `10` → `{ok:false, errors:{minutes_per_day:'Thời gian học mỗi ngày phải từ 15 đến 240 phút'}}`; past exam date → `'Ngày thi phải ở tương lai'`; valid → `{ok:true}` (repo mocked).
- [ ] **Step 2:** Run → FAIL. Implement action + page with toasts. Run → PASS.
- [ ] **Step 3:** Manual check in `npm run dev`: change minutes to 90, reload → 90.
- [ ] **Step 4:** Commit `Add settings page`.

### Task 8: Backup script

**Files:**
- Create: `web/scripts/backup.sh`, `web/scripts/restore.sh`
- Test: run the script (shell check below)

**Interfaces:**
- `backup.sh`: reads `BACKUP_DIR` (default `~/exam-prep-backups`), runs `pg_dump` against `postgresql://postgres:postgres@127.0.0.1:54322/postgres` (via `docker exec` into the supabase db container if `pg_dump` missing), tars `web/supabase/.storage` if present, writes `backup-YYYYMMDD-HHMM.tar.gz`, keeps newest 14, writes ISO time to `latest.txt`. `restore.sh <file>` restores after a `read -p` confirmation.
- [ ] **Step 1:** `BACKUP_DIR=$(mktemp -d) bash web/scripts/backup.sh` → archive exists, `latest.txt` exists, `tar tzf` lists `db.sql`.
- [ ] **Step 2:** Commit `Add backup and restore scripts`.

### Task 9: Login (Supabase Auth) + RLS, replace the default profile

Added 2026-10-31 (owner: login + onboarding survey; design for up to 10 users). Supersedes "No login" and `DEFAULT_USER_ID` in Global Constraints.

**Files:**
- Create: `web/supabase/migrations/20261031000002_auth.sql`, `web/src/lib/db/session.ts`, `web/src/middleware.ts`, `web/src/app/(auth)/login/page.tsx`, `web/src/app/(auth)/signup/page.tsx`, `web/src/app/(auth)/forgot/page.tsx`, `web/src/app/(auth)/actions.ts`, `web/src/app/auth/callback/route.ts`
- Modify: `web/src/lib/profile/repo.ts`, `web/src/lib/progress/service.ts`, `web/src/lib/ai/store.ts`, `web/src/app/(app)/layout.tsx` (also Task 5 Step 3: pass `getProgressSummary()` to the header), `web/supabase/seed.sql`, `web/src/lib/constants.ts`
- Test: `web/src/lib/db/rls.int.test.ts`, `web/src/app/(auth)/actions.test.ts`

**Interfaces:**
- Add `@supabase/ssr`. `session.ts`: `export async function userDb(): Promise<SupabaseClient<Database>>` (cookie-based, anon key, RLS applies); `export async function requireUser(): Promise<{ id: string; email: string }>` (redirects to `/login` when no session).
- Migration: `profiles.id` references `auth.users(id) on delete cascade`; trigger `on auth.users insert` creates `profiles` (display_name = email local part) + `streaks` rows; RLS policies on every user table: select/insert/update/delete `using (user_id = auth.uid())` (`profiles`: `id = auth.uid()`); `ai_usage`, `ai_cache` stay service-only (no policies).
- `repo.ts`, `progress/service.ts`: use `userDb()` + `requireUser()` instead of `db()` + `DEFAULT_USER_ID`. AI job worker keeps `db()` (service) but always sets `user_id` from the enqueuing user. Remove `DEFAULT_USER_ID` from app code (keep only in tests/seed if needed).
- Middleware: unauthenticated request to any app route → `/login?next=<path>`; authenticated user on `/login` → `/`; `/` → `/onboarding` when `profiles.onboarded_at` is null, else `/{program}/dashboard`.
- Actions: `signIn(formData)`, `signUp(formData)` (min password 8, message `'Mật khẩu tối thiểu 8 ký tự'`), `requestPasswordReset(formData)`, `signOut()`; wrong credentials → `'Email hoặc mật khẩu không đúng'`. Header gets a user menu (email + Đăng xuất).
- Seed: create one local user `owner@example.com` / `examprep123` via `auth.users` insert so the app works right after `db:reset` (document in README).

- [ ] **Step 1:** `rls.int.test.ts`: two users created with the service client (`auth.admin.createUser`); user A's `userDb`-equivalent client (signed in with password) cannot read user B's `profiles`, `xp_events`, `notifications`; signup trigger created a profile + streak row. Integration tests create their own users and clean up (fixes the flaky shared-profile runs).
- [ ] **Step 2:** `actions.test.ts`: short password → exact message; wrong credentials → exact message (Supabase client mocked).
- [ ] **Step 3:** Run → FAIL. Implement. Run full suite 3 times → PASS every time. `npm run build` → PASS.
- [ ] **Step 4:** Dev check: `/ielts/dashboard` without session → `/login`; log in as the seed user → dashboard; header shows real XP/level (level 1).
- [ ] **Step 5:** Commit `Add login with Supabase Auth and row-level security`.

### Task 10: Onboarding survey (wizard)

**Files:**
- Create: `web/src/app/(onboarding)/onboarding/page.tsx`, `web/src/components/onboarding/*.tsx`, `web/src/lib/onboarding/steps.ts`, `web/src/lib/onboarding/feasibility.ts`, `web/src/app/(onboarding)/onboarding/actions.ts`, migration `web/supabase/migrations/20261031000003_onboarding.sql`
- Test: `web/src/lib/onboarding/steps.test.ts`, `web/src/lib/onboarding/feasibility.test.ts`

**Interfaces:**
- Migration adds to `profiles`: `purpose text`, `exam_experience text check in ('first','mock','real')`, `difficulties text[] default '{}'`.
- `steps.ts`: ordered steps `name → purpose → module → experience → target → difficulties → exam_date → minutes → summary → reminder`; `export function nextStep(current: StepKey, answers: Answers): StepKey | 'done'`; `export function targetsFrom(overall: number): { l: number; r: number; w: number; s: number }` = L,R = overall+0.5, W,S = overall−0.5, clamped 4.0–9.0.
- Purpose options (4): `Du học`, `Định cư`, `Công việc`, `Mục tiêu cá nhân`. Module: Academic / General Training / "Mình chưa chắc" (stores academic). Experience: first / mock / real; optional current band (overall or 4 skills). Target 5.5–9.0 step 0.5, default 7.0. Difficulties multi-select: Nghe, Nói, Đọc, Viết, Từ vựng, Ngữ pháp. Exam date or "Chưa đặt lịch". Minutes 15 / 30 / 60 / 120.
- `feasibility.ts`: `export function feasibility(input: { current: number | null; target: number; minutesPerDay: number; daysPerWeek: number; examDate: string | null; today: string }): { hoursNeeded: [number, number]; hoursAvailable: number | null; ok: boolean }` — hours per +1 band = 150–250 (so +2.5 band → 375–625 h), current null → 3.0; available = weeks to exam × days × minutes / 60; `ok` = available ≥ lower bound or no exam date.
- Summary step shows weekly rhythm (minutes × days) + warning text `'Tăng {delta} band cần khoảng {lo}–{hi} giờ, bạn có khoảng {avail} giờ.'` when not ok.
- Finish → `updateProfile({... , onboarded_at: now})` → redirect `/{program}/dashboard`. Settings has "Làm lại khảo sát" → `/onboarding`.
- [ ] **Step 1:** Tests: `targetsFrom(7.0)` → `{l:7.5,r:7.5,w:6.5,s:6.5}`; `targetsFrom(9.0).l === 9.0`; `feasibility({current:4.5,target:7.0,minutesPerDay:30,daysPerWeek:7,examDate:'2027-01-31',today:'2026-10-31'})` → hoursNeeded `[375,625]`, hoursAvailable ≈ 46 (13 weeks × 7 × 0.5 = 45.5 → round 46), ok false; examDate null → ok true; `nextStep` order.
- [ ] **Step 2:** Run → FAIL. Implement libs + wizard UI (one question per screen, progress bar, Back/Tiếp tục, keyboard Enter). Run → PASS. Build → PASS.
- [ ] **Step 3:** Dev check with a fresh signup → lands on `/onboarding`, finishing lands on the dashboard; reload `/` → dashboard.
- [ ] **Step 4:** Commit `Add onboarding survey`.

Execution order after Task 8: Task 9 → (Task 7 ∥ Task 10).
- Task 9 addition: `profiles.ai_daily_limit int default 8`; `budget.canCall` also checks the enqueuing user's calls today (count `ai_jobs` done for that user today) against it. Test: user limit 1 → second job for that user stays pending while another user's job runs.

### Task 9b: Clickable S1 UI with sample data (owner chose 2026-10-31: real web UI first, then wire data)

Runs after Task 9 merges, before Task 10 and Task 7. Execution order becomes: Task 9 → 9b → owner clicks through and gives feedback → Task 10 → Task 7 (sequential, they share `profiles`/`schema.ts`).

- Build every S1 screen in the real Next.js app with fixed sample data from `web/src/lib/sample/*.ts` (no DB/AI calls in new screens): login/signup/forgot (visual only on top of Task 9), onboarding wizard (all steps clickable, Back/Next, progress bar), IELTS + TOEIC dashboards, settings for learners, Settings → Quản trị for admin (Gemini key form, models, AI quota, backup status). Follow `docs/specs/sprint-1/design/` and `docs/specs/design-system.md`, but obey the user-facing copy rule.
- Responsive: desktop 1440, laptop 1280, mobile 390; light + dark.
- Playwright e2e (`web/e2e/`): click through login → onboarding → dashboard → settings → admin; theme + language toggle persists after reload.
- Screenshots of every screen × (desktop, mobile) × (light, dark) → `docs/specs/sprint-1/screenshots/`.
- VI mode: learner-facing text in Vietnamese, except well-known learning-method names that stay in English (owner, 2026-10-31: "Impromptu", "Shadowing", "Dictation" if needed). Such a screen shows a one-line Vietnamese explanation under the title, e.g. Shadowing → "Nghe một câu rồi nói lặp lại theo ngay".
- Review blocks on: broken layout, overflow/horizontal scroll, mismatch with design system, technical text visible to learners.

### Task 9c: FE/BE split (owner approved 2026-10-31; mobile app later)

Runs after Task 9 merges, before Task 9b. Order: 9 → 9c → 9b → owner click-through → 10 → 7.

- npm workspaces monorepo: `apps/web` (Next.js FE), `apps/api` (BE), `packages/core` (domain logic: XP/streak/badges, AI jobs/budget/hash, profile schema — no Next.js/React imports), `packages/shared` (zod schemas + DTO types for FE, BE, future `apps/mobile`).
- BE: REST `/api/v1/*`, auth = `Authorization: Bearer <Supabase access token>` (web may also use the cookie session), RLS-bound per-user client. Framework: Hono (runs standalone on Node and can be mounted inside Next.js route handler `apps/web/src/app/api/[...route]` so dev and deploy stay one process). OpenAPI spec generated from zod (`apps/api/openapi.json`).
- FE: never imports `server-only` DB code or Supabase service key; uses a typed API client from `packages/shared`. Server actions only forward to the API.
- Move existing S1 code + tests; migrations move to `supabase/` at repo root. All existing tests pass; add API tests (auth required → 401; user A cannot read user B via API).
- Docs: `docs/specs/architecture/` updated with the diagram and folder map.
