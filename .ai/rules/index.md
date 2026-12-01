# Rules index

These files are the code conventions for this stack. They stand alone in this directory. Before creating or editing a file, read every row whose globs cover that path, then follow that file.

On conflict with a skill or a framework default, follow this directory.

| Globs                                                                                    | Rule file                  |
| ---------------------------------------------------------------------------------------- | -------------------------- |
| `app/**`, `routes/**`, `database/**`, `bootstrap/**`, `lang/**`, `config/**`, `tests/**` | [backend.md](backend.md)   |
| `resources/**/*.{ts,tsx}`                                                                | [frontend.md](frontend.md) |

A change that touches both stacks follows both files.

## Always

- Ask which skills to use before implementation, planning that implies code, or a non-trivial refactor. Do not auto-activate a skill stack.
- Change only what was asked. Do not refactor, rename, or redesign surrounding code.
- Prefer the obvious controller method, page, component, hook, or form control. Do not add a helper, utility, provider, compound kit, UseCase, Action, or Service that exists only to match a stack.
- Do not add application dependencies or new top-level `app/` folders without approval. `Actions`, `UseCases`, `Services`, and `DTOs` are already approved ([backend.md](backend.md)).
- Do not create tests unless asked. Never `RefreshDatabase`, `DatabaseMigrations`, or `migrate:fresh`. Tests use sqlite `:memory:` or an explicit testing database. Do not run tests against the development database.
- Do not add UI or browser tests, and do not drive the app in a browser to confirm UI, unless asked.
- Comment only when the why, or a non-obvious constraint, is not clear from the code.

## What lives where

**[backend.md](backend.md)** — controllers, Actions (`handle`), UseCases (`run`), Services, FormRequests, DTOs, `Result`, `JsonWrapper`, authorization, enums, models, migrations, routes, resource CRUD HTTP.

**[frontend.md](frontend.md)** — `core` and domain modules, pages and partials, React Query, forms, dialogs, Data Grid lists, MUI and Tailwind, permissions in the UI, Inertia routing.
