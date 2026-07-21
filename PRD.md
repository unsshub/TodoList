# PRD: Weekly Planner (Rewrite)

## Problem Statement

The current app organizes tasks into named Lists with optional due dates. This is too much structure for quick daily use. The user wants a calm weekly to-do planner where the entire week is visible at a glance — add tasks to any day, drag them between days, reorder priorities, and check them off — without navigating lists or a complex productivity system.

## Solution

A single-view weekly planner replacing the current list-based app. The user sees a rolling 7-day window (today + next 6 days) in a horizontal layout. Each day is a column showing its tasks. Tasks can be added to any day, reordered within a day via drag-and-drop, and moved between days. Completed tasks render with a user-chosen accent color (orange, pink, blue, or green) for the checkmark. Auth and Supabase persistence are preserved.

## User Stories

1. As a user, I want to see my entire week (today + next 6 days) in one view, so that I can plan ahead at a glance.
2. As a user, I want each day column to show the day name and date, so that I know which day I'm looking at.
3. As a user, I want to add a task to any day directly, so that I can capture tasks in seconds.
4. As a user, I want to click a day's "+" button or an input at the top of the column to add a task to that day.
5. As a user, I want the add-task input to always put the task at the top of the open (undone) section of that day.
6. As a user, I want to toggle a task done/undone with a checkbox, so that I can track progress.
7. As a user, I want a done task to show strikethrough text and a colored checkmark (using my chosen accent color), so that I visually distinguish completed work.
8. As a user, I want to delete a task with a button that appears on hover, so that I can remove irrelevant items.
9. As a user, I want to see open tasks sorted first and done tasks sorted after, each group sorted by position (manual order) then by creation time, so that focus stays on what needs doing.
10. As a user, I want an empty day column to show a muted placeholder ("No tasks"), so that I know the day exists but is empty.
11. As a user, I want the accent color for completed task checkmarks to be stored in my profile, so that my preference persists across devices.
12. As a user, I want to change my accent color between orange, pink, blue, and green, so that I can customize the look.
13. As a user, I want unfinished tasks from past days to stay in their original day (not auto-roll), so that I can decide what to move forward.
14. As a user, I want to drag a task card to reorder it within a day, so that I can prioritize.
15. As a user, I want to drag a task card to a different day column, so that I can reschedule.
16. As a user, I want to sign in/out with email/password, so that my data is private and synced.

## Implementation Decisions

- **Routes:** `/` → WeeklyView (single route). Remove `/lists`, `/list/:id`, TodayView, ListsView, TasksView, TodoApp components.
- **Schema changes:**
  - `tasks` table: drop `list_id`, drop `due_at`, add `date DATE NOT NULL`, add `position INTEGER NOT NULL DEFAULT 0`
  - Drop `lists` table entirely
  - New `user_profiles` table: `id` (uuid PK FK → auth.users), `accent_color` text NOT NULL DEFAULT 'blue'
- **Data access:** New hook `useWeekTasks(dateRange)` fetches tasks for the 7-day window. New hook `useUserProfile()` reads/writes accent color. Task CRUD stays similar but uses `date` + `position` instead of `list_id` + `due_at`.
- **Drag-and-drop:** HTML5 Drag and Drop API (native, no library) for reordering within day and moving between days. On drop, update `date` and/or `position` via supabase.
- **Accent colors:** Stored as string in `user_profiles.accent_color`. CSS custom property or Tailwind dynamic class based on the value.
- **Layout:** Horizontal scrollable 7-column layout on desktop, stacked vertically or swipeable on mobile. Each column: day header (name + date), add-task input, task list with drag handles.
- **Task position scheme:** `position` is a float (not integer) to allow inserting between two tasks without re-indexing all siblings. On drop, assign `(prev.position + next.position) / 2`. When the gap gets too small, batch re-index on the next load.

### Type shapes

```ts
interface Task {
  id: string
  title: string
  user_id: string
  created_at: string
  done_at: string | null
  date: string        // YYYY-MM-DD, NOT NULL
  position: number    // float, for ordering within a day
}

interface UserProfile {
  id: string
  accent_color: 'orange' | 'pink' | 'blue' | 'green'
}
```

## Testing Decisions

- **Framework:** Vitest + React Testing Library (same as existing).
- **Mock strategy:** Mock `@supabase/supabase-js` at the module level (same as existing tests). No real database calls.
- **What makes a good test:** Tests verify observable behavior through the rendered UI — what the user sees and can click. Never test internal state, drag implementation details, or private functions.
- **Modules tested:**
  - `WeeklyView` — main component test (highest seam). Covers: renders 7 day columns, renders tasks grouped by date, adds task to a day, toggles task done/undone, shows strikethrough and accent color on done, deletes a task, shows empty state per day, empty week shows global empty state.
  - `useWeekTasks` — hook-level test for date filtering and CRUD return values (if needed; prefer testing through the view).
  - `useUserProfile` — hook-level test for reading/writing accent color.
- **Prior art:** `today.test.tsx` and `tasks.test.tsx` — same pattern: render component wrapped in `AuthProvider` + `MemoryRouter`, mock supabase via `vi.hoisted`, assert on screen output.

## Out of Scope

- Repeating/recurring tasks (v2)
- Local alerts / browser notifications (v2)
- Home Screen widget (not feasible in web app)
- Time-of-day on tasks (v2)
- Multi-select or batch operations
- Undo on delete
- Sharing or collaboration
- Search

## Further Notes

- The existing dark mode toggle is preserved.
- Supabase RLS policies need updating: drop the `list_id`-based policy, add a `date`-based policy. New `user_profiles` table needs its own RLS policy.
- Migration strategy: write a Supabase migration script that alters `tasks`, backfills `date` from `due_at` (or sets to today if null), assigns initial `position` values, then drops `lists` and `list_id`.
