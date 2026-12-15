# Plan: Monthly report

- Spec: specs/04-reports-and-remaining/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
- Build Feature 4 as a dedicated `/report` route (`app/report/page.tsx`) with clean navigation links across `/`, `/distribution`, and `/report`, keeping existing routes/features intact.
- Keep business rules in `lib/ration-desk.ts`: complete `getMonthlyReport(month)` for R22-R25 and add additive CSV helper(s) for R26 (no breaking changes to existing exported function names/inputs/outputs).
- Enforce provisional defaults in code paths: strict `YYYY-MM` month validation; invalid month -> clear message and no save/export; R22 unique families by CNIC; R23/R24 include all areas/items with zeros; R25 eligible-not-served only with masked CNICs.
- Use existing `maskCnic` for any displayed/exported CNICs (never full CNIC). Apply CSV formula/delimiter safety in the CSV helper so downloads are safe and not misleading.
- Persist/report from existing `DeskData` (`families`, `stock`, `distributions`) via shared `app/desk-storage.ts`; report view/download performs no data mutation/save.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `specs/04-reports-and-remaining/spec.md` | Changed | Approved Feature 4 spec (R22-R26, R9/R10, provisional defaults). |
| `specs/04-reports-and-remaining/plan.md` | Changed | This plan. |
| `specs/04-reports-and-remaining/tasks.md` | Changed | Ordered implementation tasks. |
| `tests/04-monthly-report.test.ts` | New | Feature 4 tests for R22-R26, R9/R10, month validation, CSV content/safety/masking. |
| `lib/ration-desk.ts` | Changed | Implement real monthly report logic and additive CSV helper(s); keep existing export signatures/contracts unchanged. |
| `app/report/page.tsx` | New | Dedicated `/report` route (client page) for month selection, report display, CSV download. |
| `app/desk-nav.tsx` | Changed | Add clean navigation link to `/report` while keeping `/` and `/distribution` links. |
| `app/globals.css` | Changed (only if needed) | Small styles for report layout/table/download feedback, consistent with existing UI. |
| `app/desk-storage.ts` | Changed (only if needed) | No behavior change expected; reuse existing load/save only if needed (report should not save). |
| `app/page.tsx` / `app/distribution/page.tsx` | Changed (only if needed) | Only for nav consistency; keep existing routes/features intact. |

## 3. Data
- No new persisted data store. Feature 4 reads existing saved desk data:
  - `families: Family[]` (includes `area`, `status`, `cnic`)
  - `distributions: Distribution[]` (includes `cnic`, `date` `YYYY-MM-DD`, `slip`, `package`)
- Monthly report (existing type, contract preserved):
```ts
type MonthlyReport = {
  familiesServed: number; // R22: unique families by CNIC in selected YYYY-MM
  byArea: Record<Area, number>; // R23: all 5 areas, 0 when none
  stockUsed: Record<Item, number>; // R24: all 5 items, exact quantities used, 0 when none
  notServed: string[]; // R25: eligible families not served in month (CNIC values; UI/CSV mask before display/export)
};
```
- Example (`getMonthlyReport("2026-12")`):
```ts
{
  familiesServed: 2,
  byArea: { "Naya Nazimabad": 0, Orangi: 0, Korangi: 1, Lyari: 1, Malir: 0 },
  stockUsed: { flour: 30, rice: 15, sugar: 6, oil: 6, daal: 6 },
  notServed: ["42101-1234567-2"]
}
```

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `getMonthlyReport` (existing, signature unchanged) | `month: string` (`"YYYY-MM"`) | `MonthlyReport` | R22-R25. Uses strict month matching on distribution dates (`YYYY-MM`). Counts unique served families by CNIC (R22). Includes all 5 areas/items with zeros (R23/R24). `notServed` contains eligible families (by registration order) with no distribution in selected month (R25). Must not mutate desk data. |
| `isValidReportMonth` (new, additive) | `month: string` | `boolean` | R10 provisional default. Strict `YYYY-MM` validation (format + valid calendar month). Used by UI and/or CSV helper to refuse invalid month clearly with no export. |
| `formatMonthlyReportCsv` (new, additive) | `month: string, report: MonthlyReport, options?` (or equivalent simple args) | `string` (CSV text) | R26/R9/R10. Produces CSV for selected month including summary, all area totals, all item totals, and not-served rows. Masks any CNIC values (`42101-*******-1`) and applies CSV formula/delimiter safety. Does not save/mutate data. |
| `maskCnic` (existing) | `cnic: string` | `string` | R9. Used by UI/CSV to ensure full CNIC never appears. |
| `createRationDesk` / existing methods (unchanged signatures) | existing | existing | R1-R21 contract preserved; Feature 4 builds on saved families/distributions/stock only. |

Contract note: keep existing exported names/inputs/outputs unchanged. Only additive exports are allowed if needed (`isValidReportMonth`, `formatMonthlyReportCsv`).

## 5. Screens
- `/report` (new dedicated route, `app/report/page.tsx`)
  - Month input (strict `YYYY-MM`, e.g. `2026-12`) + "Show report" action.
  - Clear error area for invalid month / report errors (R10). No save/export on invalid input.
  - Report summary: selected month, families served (R22 unique-family count), optional distribution/slip count if helpful (clearly labeled).
  - Area totals table/list showing all 5 areas including zeros (R23).
  - Item totals table/list showing all 5 items including zeros (R24).
  - "Eligible families not served" list (R25) showing masked CNICs only (R9), never full CNIC.
  - "Download CSV" action (R26) that exports `ration-report-YYYY-MM.csv` for a valid selected month; disabled or refused with clear message when month invalid.
- Navigation (all pages)
  - Clean nav links across `/`, `/distribution`, and `/report` (`app/desk-nav.tsx`), visible on `/`, `/distribution`, `/report`.
  - Existing `/` and `/distribution` screens/behavior remain intact.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R22-a unique families served in selected month | R22 | `tests/04-monthly-report.test.ts` |
| R22-b zero families served when month has no distributions | R22 | `tests/04-monthly-report.test.ts` |
| R22-c same family different months counted once per month (unique by CNIC) | R22 | `tests/04-monthly-report.test.ts` |
| R23-a area totals show all areas including zeros | R23 | `tests/04-monthly-report.test.ts` |
| R23-b empty month shows every area as 0 | R23 | `tests/04-monthly-report.test.ts` |
| R24-a item totals sum exact quantities used in month | R24 | `tests/04-monthly-report.test.ts` |
| R24-b empty month shows every item as 0 | R24 | `tests/04-monthly-report.test.ts` |
| R25-a not-served includes eligible only, excludes served/review/not-eligible | R25 | `tests/04-monthly-report.test.ts` |
| R25-b not-served list empty when all eligible families served | R25 | `tests/04-monthly-report.test.ts` |
| R25-c not-served CNIC is masked (no full CNIC) | R25, R9 | `tests/04-monthly-report.test.ts` |
| R26-a CSV download/content for month includes summary/areas/items | R26 | `tests/04-monthly-report.test.ts` |
| R26-b CSV for empty month includes zeros | R26 | `tests/04-monthly-report.test.ts` |
| R26-c CSV masks CNICs and never contains full CNIC | R26, R9 | `tests/04-monthly-report.test.ts` |
| R10-a invalid month (`2026-2`) refused clearly, no export/save side effects | R10 | `tests/04-monthly-report.test.ts` |
| R10-b invalid month does not produce misleading report/CSV content | R10 | `tests/04-monthly-report.test.ts` |

## 7. Risks
- `getMonthlyReport` currently returns `MonthlyReport` (not `Result`) and cannot change signature. Invalid-month handling must be clear without misleading output: validate strictly before generating/exporting (UI + additive helper) and keep report generation deterministic for valid months.
- R22 says "families"; spec default is unique families by CNIC. Tests must lock this to avoid slip-count confusion.
- CNIC leakage risk in report UI/CSV: mitigate by masking via `maskCnic`/helper and asserting full CNIC absence in tests.
- CSV formula injection/delimiter issues: mitigate with explicit CSV escaping/safety helper and tests for risky values.
- Route/nav regression risk: keep `/` and `/distribution` unchanged except shared nav; verify with build and manual route presence.
- No-mutation risk: report/download must not call save paths; verify by test/design (pure functions; UI download only).
