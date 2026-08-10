# Auto-Rollover of Undone Tasks at Midnight

## Status

Accepted

## Context

Undone tasks should not stagnate on past dates. When a user doesn't open the app for a day, tasks from yesterday should appear on today — and if the app is open at midnight, today's undone tasks should roll into tomorrow.

The alternatives were:

1. **Supabase Edge Function (cron)** — runs server-side at midnight regardless of client. Reliable but requires Supabase Pro plan (paid) and adds deployment complexity.
2. **Client-side only (on-app-load)** — simpler but misses the case where the tab is open at midnight.
3. **Hybrid (client-side + on-load)** — chosen. Combines a localStorage-based date check on load with a `setTimeout` for midnight while the tab is open. Covers both scenarios with zero server cost.

## Decision

Use client-side hybrid approach:
- On mount: compare `localStorage.lastVisitDate` with today; if different, move **all undone tasks dated before today** onto today (catch-up), not just yesterday's.
- Schedule `setTimeout` for midnight: move undone tasks from today to tomorrow, then `setInterval` every 24h thereafter.
- "Today" is derived from the local calendar date (see `src/lib/dates.ts`) so rollover lands on the correct day in non-UTC timezones.

## Consequences

- No server cost or cron setup needed.
- A user returning after any number of days finds all unfinished tasks moved forward to the current day — no task is stranded on a past date outside the visible week.
- Rollover is idempotent: once past-dated undone tasks have been moved forward, later loads find nothing to move.
- Depends on the device clock and `localStorage.lastVisitDate` being correct.

## Revision (2026-08-10)

Supersedes the earlier "only the most recent yesterday's tasks roll forward" behavior, which left tasks on intermediate days stranded on past dates and invisible to the Week view (which only shows today through today+6). Confirmed reproduction: a user away multiple days had 23 tasks remaining in Supabase spread across past dates while the app appeared empty. Rollover now catches up all past-dated undone tasks.
