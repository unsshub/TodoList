# Handoff: TodoList MVP

## Current State

A working React + Supabase todo app. 12 tests pass, 0 type errors. All commits on `main`.

**Existing artifacts (do not re-read/re-derive):**
- `CONTEXT.md` — domain glossary
- `PRD.md` — full product requirements
- `docs/adr/0001-supabase-for-backend.md` — Supabase decision record
- Commit `db46ba6` — MVP implementation
- Commit `010a24b` — handle missing config
- Commit `0fade8e` — clear config error message

## What's Built (all tested)

- Auth: sign up, sign in, sign out (Supabase email/password)
- Lists: create with name + emoji, rename, delete with task-keep modal
- Tasks: create with optional due date, toggle done/undone (strikethrough), delete, createdAt/doneAt display, sorted open-first
- Today view: default landing, shows tasks due today across all lists
- user_id filtering on all queries, error logging on DB failures
- Chained `.eq()` supabase mock pattern in tests

## What's Blocked / Remaining

**Blocker:** Supabase email confirmation + rate limit. The Supabase project has email confirmation enabled by default, and rate-limiting on signups. The user needs to either:
1. Disable email confirmation in Supabase dashboard → Authentication → Settings → toggle off "Confirm email"
2. Wait ~1 hour for rate limit to reset, then sign up

**Env setup needed:**
- Create `/home/unss/TodoList/.env` with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`

**Not yet implemented (from PRD):**
- Emoji picker (needs a proper grid/dropdown instead of text input)
- Relative timestamp formatting ("2h ago" on mobile)
- Real-time Supabase subscriptions (cross-device sync without refresh)
- Responsive/mobile layout
- GitHub Pages deployment (`.github/workflows/deploy.yml`)

## Code Conventions

- Components in `src/components/`, lib in `src/lib/`, tests in `src/__tests__/`
- Tests wrap components in `AuthProvider` + `MemoryRouter` where needed
- Mock `@supabase/supabase-js` with `vi.hoisted` in each test file
- Use `vi.fn().mockReturnValue({ eq: vi.fn().mockReturnValue({ eq: ... }) })` for chained supabase queries

## Suggested Skills for Next Session

- `tdd` — for any new feature work (test-first at component seam)
- `setup-pre-commit` — for pre-commit hooks if adding to the project
- `ci-cd-and-automation` — for GitHub Pages deploy workflow
