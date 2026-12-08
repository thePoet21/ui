# @thepoet21/blade2react

Converts a Laravel app's Blade views into **Inertia + React** pages and points its
controllers and routes at them.

```bash
npx @thepoet21/blade2react /path/to/laravel-app                       # dry run
npx @thepoet21/blade2react /path/to/laravel-app --only admin.users --write
```

From this repo: `npm run blade2react -- /path/to/laravel-app`.

| Option | Effect |
|---|---|
| `--write` | Write the files (otherwise nothing changes) |
| `--only <view>` | One view or folder; its layouts and includes come with it |
| `--all` | Switch controllers/routes even for pages that still have TODOs |
| `--force` | Regenerate existing React files (loses your edits); skip the git check |

## Workflow

1. Commit, then run with `--write` on one folder (`--only`). Pages are generated, but controllers
   and routes are switched only for pages that converted completely (including their layout).
2. Fix the `TODO(blade2react)` comments (start with the layouts), delete them and commit.
3. Run again: your edits are kept and the finished pages are switched.

## Finishing the TODOs with a coding agent

```bash
npx @thepoet21/blade2react app --only admin.users --write --agent claude --limit 3
```

`--agent` takes `claude`, `copilot`, `codex` or `grok` (install and sign in to that CLI first).
Layouts and partials go first. After each page the tool stops if the agent changed anything
outside `resources/js` and `app/Http`, and marks the page unfinished if the agent failed or the
file has a syntax error. Controllers and routes then switch for pages with no TODOs left.

- The agent sends your source code to its provider. Check that you are allowed to do that.
- Each page is a separate agent run that uses your plan or credits; raise `--limit` gradually.
- A removed TODO is the agent's claim, not proof. Review the diff and try the page.
- For an agent without a CLI (an editor chat, say), use `--tasks` and give it the files in
  `blade2react-tasks/`.

## What it does

- `resources/views/users/index.blade.php` becomes `resources/js/Pages/Users/Index.jsx`
  (`layouts.*` go to `Layouts/`, `components.*` to `Components/`).
- `view('users.index', …)` becomes `Inertia::render('Users/Index', …)`, including chained `->with()`.
- `Route::view` becomes `Route::inertia`.
- Handles `@extends`/`@section`/`@yield`, `@include`, `<x-…>`, conditions, loops, `@error`,
  `@auth`/`@can`/`@role`, forms (Inertia `<Form>`), `old()`, `route()` and pagination.
- Mail, PDF, error and vendor views stay Blade. Blade files are never deleted.

## What it does not do

It is a head start, not a finished migration. Model method calls, `@php` blocks, `<script>`,
Alpine and anything else it cannot translate become `TODO(blade2react)` comments, listed in
`blade2react-report.md`. Content behind a condition it cannot translate is left out.
It does not install Inertia; the report lists the setup steps.
