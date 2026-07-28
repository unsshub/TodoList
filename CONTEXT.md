# TodoList — Domain Glossary

## User
A single person authenticated via email/password (Supabase Auth). Manages their own tasks organized by date.

## Task
An atomic piece of work. Belongs to exactly one date. Tasks can be toggled between open and done, reordered within a day, or moved between days.

- **title**: short description of the work
- **date**: the day this task belongs to (YYYY-MM-DD, always set)
- **position**: float used for ordering within a day. When inserting between two tasks, the new position is the midpoint of its neighbors.
- **createdAt**: timestamp when the Task was created
- **doneAt**: timestamp when the Task was last marked done; cleared if unchecked

A Task is either **open** (`doneAt` is null) or **done** (`doneAt` is set). When done, its title is displayed with strikethrough and an accent-colored checkmark.

- **notes**: free-form multi-line text attached to the task. Editable inline when the task card is expanded. Not visible when the task is done. Auto-saved on blur.

A Task's **title** is editable after creation. An always-visible pencil icon on open task cards triggers inline editing: the title becomes an input, saved on Enter/blur, cancelled on Escape. Empty titles are rejected with a visual hint and reverted.

## Week
A rolling 7-day window: today through today+6. This is the primary view of the app. Each day is a column showing its tasks.

## UserProfile
A per-user preference record stored in Supabase. Contains the user's chosen **accent color** (`orange`, `pink`, `blue`, or `green`) used for completed-task checkmarks.

## Display Order
Within a day, Tasks are sorted: **open first, done after** (each group by `position` ascending, then `createdAt` descending).

## Task Clipboard
An open Task can be copied to another day. A copy icon on each open task card sets the clipboard (title + notes). While holding a task, all day columns except the source day show a **Paste** button. Clicking it creates a new Task on that day at the bottom of its open tasks. The clipboard persists across pastes and clears on page refresh or when a new task is copied.

## Task Transfer (Auto-Rollover)
Undone Tasks are automatically moved forward when their date passes. Two triggers:

1. **On app load**: if today's date differs from the user's last visit date (stored in localStorage), undone Tasks from yesterday get their `date` updated to today.
2. **Midnight cutoff** (while the app is open): at 00:00, undone Tasks from today get their `date` updated to tomorrow.
