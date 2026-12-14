# Tasks: Families

- Plan: specs/01-families/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R1, R2): Write failing tests for head-of-family name and CNIC format criteria (R1-a, R2-a, R2-b) | Files: `tests/01-families.test.ts` | Done when: tests run, the new R1/R2 tests fail for the expected reason, and test names include `R1-a`, `R2-a`, `R2-b`.
- [x] 2 (R1, R2): Implement minimal validation for required name and CNIC format in `registerFamily` | Files: `lib/ration-desk.ts` | Done when: R1-a, R2-a, and R2-b tests pass without changing exported function names/inputs/outputs.
- [x] 3 (R3, R4): Write failing tests for phone and area criteria (R3-a, R3-b, R4-a, R4-b) | Files: `tests/01-families.test.ts` | Done when: tests run, the new R3/R4 tests fail for the expected reason, and test names include `R3-a`, `R3-b`, `R4-a`, `R4-b`.
- [x] 4 (R3, R4): Implement phone and area validation in `registerFamily` | Files: `lib/ration-desk.ts` | Done when: R3-a, R3-b, R4-a, and R4-b tests pass.
- [x] 5 (R5, R6): Write failing tests for members and income validation criteria (R5-a to R5-e, R6-a, R6-b) | Files: `tests/01-families.test.ts` | Done when: tests run, the new R5/R6 tests fail for the expected reason, and test names include `R5-a` to `R5-e`, `R6-a`, `R6-b`.
- [x] 6 (R5, R6): Implement members and monthly income validation in `registerFamily` | Files: `lib/ration-desk.ts` | Done when: R5-a to R5-e and R6-a, R6-b tests pass.
- [x] 7 (R7, R10): Write failing tests for duplicate CNIC and "save nothing / clear message" criteria (R7-a, R10-a, R10-b) | Files: `tests/01-families.test.ts` | Done when: tests run, the new R7/R10 tests fail for the expected reason, and test names include `R7-a`, `R10-a`, `R10-b`.
- [x] 8 (R7, R10): Implement duplicate-CNIC refusal and no-save behavior for invalid registrations | Files: `lib/ration-desk.ts` | Done when: R7-a, R10-a, and R10-b tests pass and invalid attempts do not create or change saved families.
- [x] 9 (R8): Write failing tests for income-per-person eligibility boundaries (R8-a to R8-f) | Files: `tests/01-families.test.ts` | Done when: tests run, the new R8 tests fail for the expected reason, and test names include `R8-a` to `R8-f`.
- [x] 10 (R8): Implement income-per-person status calculation in `registerFamily` | Files: `lib/ration-desk.ts` | Done when: R8-a to R8-f tests pass and returned/saved statuses match the spec.
- [x] 11 (R9): Write failing test for CNIC masking criterion (R9-a) | Files: `tests/01-families.test.ts` | Done when: test runs, `R9-a` fails for the expected reason, and the test name includes `R9-a`.
- [x] 12 (R9): Implement `maskCnic` to return the masked CNIC format | Files: `lib/ration-desk.ts` | Done when: R9-a passes and full CNIC is not returned by the masking function.
- [x] 13 (R1-R10): Refactor/test cleanup for Feature 1 only (no behavior changes) | Files: `lib/ration-desk.ts`, `tests/01-families.test.ts` | Done when: code is clearer, contract is unchanged, and all Feature 1 tests still pass.
- [x] Last (R1-R10): Run `npm test` and `npm run build`, then tick completed tasks and set `specs/01-families/spec.md` status to Done when the feature is complete | Files: `specs/01-families/tasks.md`, `specs/01-families/spec.md` | Done when: both commands are green and the checklist/status are updated.
- [x] UI (R1-R10): Build the Families UI in `app/` connected to `lib/ration-desk.ts`, with masked CNICs, clear refusal messages, and data that persists across reload | Files: `app/page.tsx`, `app/families-panel.tsx`, `app/globals.css`, `lib/ration-desk.ts`, `tests/01-families.test.ts`, `specs/01-families/tasks.md` | Done when: the placeholder is gone, `npm test` and `npm run build` pass, and saved families continue to work after reload.
