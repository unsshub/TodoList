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
- On mount: compare `localStorage.lastVisitDate` with today; if different, move undone tasks from yesterday to today.
- Schedule `setTimeout` for midnight: move undone tasks from today to tomorrow, then `setInterval` every 24h thereafter.
- Only yesterday's tasks roll forward (not older dates).

## Consequences

- No server cost or cron setup needed.
- If the tab is never opened and the PC is off for multiple days, only the most recent yesterday's tasks roll forward each time the app is opened.
- Depends on the device clock being correct.
