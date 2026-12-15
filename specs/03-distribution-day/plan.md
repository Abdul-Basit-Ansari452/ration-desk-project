# Plan: Distribution day

- Spec: specs/03-distribution-day/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Build Feature 3 as a dedicated Next.js App Router page at `app/distribution/page.tsx` (route `/distribution`), not inside `/`. Keep existing routes intact and add clean navigation links between `/` and `/distribution` (small shared nav component used by both pages). Reuse the existing `DistributionPanel`/desk wiring and shared persistence (`app/desk-storage.ts`, `loadDesk`/`saveDesk`, full `DeskData` with families + stock + distributions) so reload restores state.

Keep all business rules in `lib/ration-desk.ts` and do not break existing exported function names, inputs, or outputs. UI/components only collect input, call existing exports, render clear success/refusal messages, and save only after successful `desk` mutations. Any CNIC shown in UI must be rendered via `maskCnic`. Feature 3 work will add rule/acceptance-criteria tests for R16-R21/R9/R10 (and route/priority/date defaults from the approved spec) before/with the minimal implementation needed to satisfy them.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `app/distribution/page.tsx` | new | Dedicated Feature 3 route (`/distribution`) that renders the Distribution day UI; does not cram Feature 3 into `/`. |
| `app/page.tsx` | changed | Keeps existing `/` route/features intact and adds clean navigation to `/distribution`. |
| `app/desk-nav.tsx` | new (small) | Shared navigation links between `/` and `/distribution` (no business rules). |
| `app/distribution-panel.tsx` | changed (only if needed) | Reuse/adapt distribution UI for dedicated route; shows clear refusal/success messages; never renders full CNIC (uses `maskCnic` for records). |
| `app/desk-app.tsx` | changed (only if needed) | May be split/reused so `/` remains intact while `/distribution` can host distribution workflow without duplicating logic. |
| `app/desk-storage.ts` | reused/changed only if needed | Shared full-desk persistence across reload for both routes (`families`, `stock`, `distributions`). |
| `app/globals.css` | changed if needed | Small styles for nav/layout only (no business rules). |
| `lib/ration-desk.ts` | changed only if tests require it, contract-safe | Keep rules in lib; preserve existing exported names/inputs/outputs. Only minimal internal changes allowed to satisfy approved Feature 3 defaults (e.g. strict date validation / refusal priority) without breaking contract. |
| `tests/03-distribution-day.test.ts` | new | Dedicated Feature 3 rule/acceptance-criteria tests (R16-R21, R9/R10 cross-cutting, refusal priority/date defaults as specified). |
| `specs/03-distribution-day/spec.md` | changed | Approved spec (this task). |
| `specs/03-distribution-day/plan.md` | changed | This plan. |
| `specs/03-distribution-day/tasks.md` | changed | Ordered small implementation tasks. |

## 3. Data
Use the existing saved desk data shape (no new storage system). `app/desk-storage.ts` loads/saves full `DeskData` via `createRationDesk(...)` and `desk.getData()` so `/` and `/distribution` share the same persisted state.

Example saved shape (made-up data):

```text
{
  families: [
    {
      name: "Amina Bibi",
      cnic: "42101-1234567-1",
      phone: "03001234567",
      area: "Lyari",
      members: 4,
      income: 32000,
      status: "eligible"
    }
  ],
  stock: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 },
  distributions: [
    {
      cnic: "42101-1234567-1",
      date: "2026-12-14",
      slip: "SLIP-1",
      package: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 }
    }
  ]
}
```

UI state on `/distribution` (ephemeral): CNIC input, date input (`YYYY-MM-DD`), current feedback message (clear error/success), and last issued slip/package for display. Ephemeral UI state is not persisted; desk data is persisted only through `saveDesk`.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `loadDesk` (`app/desk-storage.ts`) | none | `RationDesk` | Loads full saved desk data (families/stock/distributions), restores safely across reload. |
| `saveDesk` (`app/desk-storage.ts`) | `desk: RationDesk` | `void` | Persists full `desk.getData()` after successful mutations only. |
| `createRationDesk` (`lib/ration-desk.ts`, existing) | optional saved `DeskData` | `RationDesk` | Existing contract unchanged; restores families/stock/distributions. |
| `distribute` (`lib/ration-desk.ts`, existing) | `cnic: string, date: string` | `Result<{ slip: string; package: Record<Item, number> }>` | R16-R21, R9/R10. Must enforce provisional defaults: strict `YYYY-MM-DD` date, calendar-month (`YYYY-MM`) repeat check, existing non-empty sequential slip format, refusal priority invalid input/date -> unregistered CNIC -> not eligible/review -> duplicate month -> insufficient stock. Save nothing on refusal. |
| `getData` (`lib/ration-desk.ts`, existing) | none | `DeskData` | Used for UI rendering/persistence; includes distributions for history. |
| `maskCnic` (`lib/ration-desk.ts`, existing) | `cnic: string` | `string` | R9: every displayed CNIC in UI uses this; never show full CNIC. |
| `getStock` / `getLowStockItems` (`lib/ration-desk.ts`, existing) | none | stock/low-stock data | Reused where needed; no contract changes. |

## 5. Screens
- `/` (existing, intact): keeps current families/stock features and includes clean navigation link to `/distribution`.
- `/distribution` (new, dedicated): Distribution day screen only for Feature 3 workflow.
  - Navigation link back to `/`.
  - Distribution form: CNIC input + strict `YYYY-MM-DD` date input + "Give ration" action.
  - Clear feedback area: refusal message (error) or success message.
  - Success details: slip number and package amounts.
  - Distribution history list: slip/date/package and masked CNIC only (`maskCnic`); never full CNIC.
- No monthly report screen.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| `R16-a/R16-b/R16-c` eligible/review/not-eligible distribution outcomes | R16-a/b/c | `tests/03-distribution-day.test.ts` |
| `R17-a` unregistered CNIC refused, nothing saved | R17-a | `tests/03-distribution-day.test.ts` |
| `R18-a/R18-b` same calendar month refused, next month allowed (`YYYY-MM`) | R18-a/b | `tests/03-distribution-day.test.ts` |
| `R19-a/R19-b/R19-c` correct Small/Large package or whole refusal on shortage | R19-a/b/c | `tests/03-distribution-day.test.ts` |
| `R20-a/R20-b` stock reduced on success, unchanged on refusal | R20-a/b | `tests/03-distribution-day.test.ts` |
| `R21-a/R21-b` non-empty sequential slip number per successful ration | R21-a/b | `tests/03-distribution-day.test.ts` |
| `R9-a` masked CNIC formatting preserved for displayed records | R9-a (cross-cutting) | `tests/03-distribution-day.test.ts` (and UI uses `maskCnic`) |
| `R10-a/R10-b` clear refusal + save nothing for invalid/unregistered/invalid-date cases | R10-a/b | `tests/03-distribution-day.test.ts` |
| `R16-R19 priority` refusal priority order (invalid date/input first, then unregistered, then status, then month, then stock) | Priority criteria | `tests/03-distribution-day.test.ts` |
| Existing Feature 1/2 suites remain green | no regression / contract safety | `tests/01-families.test.ts`, `tests/02-stock-distribution.test.ts` |

## 7. Risks
- Route refactor could break `/` or hide existing features: keep `/` intact and add `/distribution` as a separate page with simple nav links.
- Shared persistence could diverge between pages: use the same `app/desk-storage.ts` helpers and same stored key/data shape.
- Accidental contract break in `lib/ration-desk.ts`: do not rename/change exported signatures/inputs/outputs; only minimal internal logic if required by approved defaults.
- Full CNIC leak in UI: render all displayed CNICs via `maskCnic` and avoid showing raw CNIC in history/messages.
- Refusal side effects: ensure distribute refusals save nothing/change nothing (assert stock/distributions unchanged in tests).
- Date/priority ambiguity: follow approved provisional defaults exactly (strict `YYYY-MM-DD`, fixed refusal priority) and keep them recorded in spec.
