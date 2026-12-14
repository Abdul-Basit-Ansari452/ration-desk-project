# AGENTS.md: rules for AI in this project

<!-- HOW TO FILL THIS FILE
Write short, clear rules. AI reads this file before every task.
Replace every "Write here" line. Look at the assignment, Part 6, for examples.
Write rules about HOW to work. Do not write features here: features go in specs. -->

## 1. About the project
<!-- 2 or 3 lines: what is this app, and who uses it? -->
- Ration Desk is a simple web app for a welfare desk in Karachi.
- It is used by volunteers and a supervisor to manage family registrations, stock, distribution, and monthly reports.

## 2. Tech and folders
<!-- Which tools? Which folder holds what? -->
- Next.js (App Router) with TypeScript. Tests with Vitest.
- `app/` holds pages and UI. `lib/` holds business logic. `tests/` holds tests. `specs/` holds `spec.md`, `plan.md`, and `tasks.md`.

## 3. Commands
- Install: `npm install`
- Run the app: `npm run dev`, then open http://localhost:3000
- Run tests: `npm test`
- Check the build: `npm run build`

## 4. How we work
<!-- The order AI must follow. Example: read the spec first, one task at a time, stop after each task. -->
- Read `specs/spec.md`, `specs/plan.md`, and `specs/tasks.md` before coding.
- Do one task at a time, in the order listed in `tasks.md`.
- After each task, stop, report what changed, and wait before starting the next task.

## 5. Code rules
<!-- Example: keep business rules in lib/ only. Small functions. Simple names. -->
- Keep business logic in `lib/ration-desk.ts`.
- Do not put React, localStorage, or database code in `lib/ration-desk.ts`.
- Do not change exported function names, inputs, or outputs in `lib/ration-desk.ts`.
- Keep functions small, clear, and consistent with existing project style.

## 6. Testing rules
<!-- Example: every rule in the spec has a test. Never delete or skip a test to make it pass. -->
- Write tests before writing code for each task.
- Name tests with the related criterion IDs from the spec.
- Run `npm test` after changes and fix the code until tests pass.
- Never delete, skip, weaken, or add `.only`/`.skip` to tests.

## 7. Git rules
<!-- Example: one branch per feature. Never push straight to main. Commit message style. -->
- Never commit directly to `main`.
- Use a feature branch for each feature or task.
- Make small, focused commits with clear messages.
- Open a pull request for review before merging.

## 8. Safety and data
<!-- Example: made-up data only. Never show a full CNIC. Ask before installing a package or deleting a file. -->
- Use made-up data only (names, CNICs, and phone numbers).
- Never show full CNICs; always use the masked CNIC format when displaying.
- Never commit secrets or `.env.local`.
- Ask before installing packages or deleting files.

## 9. A task is done when
<!-- Your checklist. Example: tests pass, build passes, tasks.md ticked. -->
- The task's tests were written first and pass.
- `npm test` passes.
- `npm run build` passes.
- The task is ticked in `tasks.md`.
- Only the files needed for that task were changed.

## 10. Function names (do not change)
The lead's tests use these. They are written in `lib/ration-desk.ts`.
- Keep every name, input and output in `lib/ration-desk.ts`. Build the insides only.
- `lib/ration-desk.ts` holds the rules only. No React, no localStorage, no database code in it.
- If a change card adds a new input, add it to `lib/ration-desk.ts` and to this list.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
