# TodoList — Domain Glossary

## User
A single person authenticated via email/password (Supabase Auth). Manages their own tasks across multiple lists.

## List
A named collection of Tasks with an emoji. A User can have zero or more Lists. Lists are independent of each other.

## Task
An atomic piece of work. Belongs to exactly one List. Tasks can be toggled between open and done, or deleted individually. Tasks are also removed when their parent List is deleted (user can choose to delete all tasks or select specific ones to keep).

- **title**: short description of the work
- **createdAt**: timestamp when the Task was created
- **doneAt**: timestamp when the Task was last marked done; cleared if unchecked
- **dueAt**: optional deadline date

A Task is either **open** (`doneAt` is null) or **done** (`doneAt` is set).

When a Task is done, its title is displayed with strikethrough. A done Task can be unchecked, which clears `doneAt` and removes the strikethrough.

## Display Order
Within a List, Tasks are sorted: **open first, done after** (each group by `createdAt` descending).

## Today View
An aggregate view showing all Tasks across all Lists whose `dueAt` matches the current date.
