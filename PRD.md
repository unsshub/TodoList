# PRD: TodoList Web App

## Problem Statement

The user needs a simple, personal to-do list that works across devices (phone + laptop). Existing todo apps are either too complex, require subscriptions, or store data locally without sync. The user wants a clean app with multiple lists, due dates, a Today view, and the ability to toggle tasks done — nothing more.

## Solution

A single-page React web app deployed on GitHub Pages with a Supabase backend. Each user authenticates via email/password and manages their own tasks across multiple lists. The default landing page is the Today view (tasks due today across all lists). Users can click into individual lists, create/rename/delete lists with an emoji, and create/toggle/delete tasks with optional due dates.

## User Stories

1. As a user, I want to sign up with email/password, so that my tasks are private and accessible across devices.
2. As a user, I want to log in with email/password, so that I can access my tasks.
3. As a user, I want to log out, so that my data stays secure on shared devices.
4. As a user, I want the Today view as my default landing page, so that I immediately see what's due today.
5. As a user, I want to see a list of all my Lists, so that I can navigate between categories.
6. As a user, I want to create a new List with a name and emoji, so that I can organize tasks by category.
7. As a user, I want to rename a List, so that I can update its purpose without losing its tasks.
8. As a user, I want to delete a List, so that I can remove obsolete categories.
9. As a user, when deleting a List, I want to choose whether to delete all its tasks or keep specific ones, so that I don't lose important tasks.
10. As a user, I want to create a Task with a title and optional due date, so that I can capture work I need to do.
11. As a user, I want to see Tasks sorted open first then done (each group by createdAt descending), so that I focus on what still needs doing.
12. As a user, I want to mark a Task as done, so that I can track progress.
13. As a user, I want to see a done Task rendered with strikethrough, so that I visually distinguish completed work.
14. As a user, I want to see the createdAt timestamp on every Task, so that I know when it was added.
15. As a user, I want to see the doneAt timestamp on every done Task, so that I know when I finished it.
16. As a user, I want to uncheck a done Task (clearing doneAt), so that I can reopen it if needed.
17. As a user, I want to delete a Task individually, so that I can remove irrelevant items permanently.
18. As a user, I want to set a dueAt on a Task, so that I know when it needs to be done by.
19. As a user, I want the Today view to show only Tasks whose dueAt matches today's date, so that I focus on today's deadlines without overdue noise.
20. As a user, I want my data synced across devices via Supabase, so that phone and laptop are always in sync.
21. As a user, I want a clean, responsive UI that works well on both mobile and desktop.

## Implementation Decisions

- **Frontend:** React 18+ with Vite (static output for GitHub Pages).
- **Backend:** Supabase (Postgres, Auth, client SDK). No custom server.
- **Deployment:** GitHub Pages. Static build deploys via GitHub Actions.
- **Routing:** Client-side routing with React Router — `/` for Today view, `/list/:id` for a specific List, `/settings` for profile.
- **Supabase Schema:**
  - `lists` table: `id` (uuid, PK), `user_id` (uuid, FK to auth.users), `name` (text), `emoji` (text), `created_at` (timestamptz)
  - `tasks` table: `id` (uuid, PK), `list_id` (uuid, FK to lists), `title` (text), `created_at` (timestamptz), `done_at` (timestamptz, nullable), `due_at` (date, nullable)
- **Auth:** Supabase Auth with email/password. Row-Level Security (RLS) on all tables filtering by `user_id`.
- **State management:** React context + local state with Supabase real-time subscriptions for cross-device sync.
- **List deletion flow:** On delete, present a modal with two options: "Delete all tasks" (cascade) or "Choose tasks to keep" (checklist of tasks, uncascade the kept ones before deleting the list).

## Testing Decisions

- **Framework:** React Testing Library + Vitest.
- **Mock strategy:** Mock Supabase client at the module level (`@supabase/supabase-js`). No real database calls in tests.
- **What makes a good test:** Tests verify observable behavior through the rendered UI — what the user sees and can click. Never test internal state, private functions, or implementation details. A test should read like a spec: "when user marks task as done, strikethrough appears and doneAt is displayed."
- **Modules tested:** All React components (rendering + interaction). Auth context (login/logout flows). Domain logic helpers (date formatting, sorting).
- **Prior art:** Standard RTL patterns — render component, query by role/text, fire user events, assert on rendered output.

## Out of Scope

- Drag-and-drop reordering (lists or tasks)
- Task descriptions / notes / attachments
- Tags or categories beyond Lists
- Recurring tasks
- Sharing or collaboration
- Push notifications or reminders
- Search across tasks
- Dark mode / theming (MVP)
- Undo on delete
- Multiple user sessions per device
- OAuth providers (email/password only for MVP)

## Further Notes

- Supabase RLS policies are the security boundary. All queries must specify `.eq('user_id', userId)` patterns enforced by policy.
- The app should use Supabase's real-time subscriptions so that changes made on one device appear on another without a manual refresh.
- The emoji picker for Lists should be a simple dropdown or grid — not a complex library for MVP.
- Created date (`createdAt`) and done date (`doneAt`) should be displayed in a concise relative format ("2h ago", "Yesterday") on mobile and full datetime on hover/tooltip.
