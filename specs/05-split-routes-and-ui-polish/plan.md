# Plan: Split routes and UI polish

- Spec: specs/05-split-routes-and-ui-polish/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
- Split the combined Families+Stock screen into two dedicated routes: keep `/` as the Families-only route (R1-R10) and add `/stock` (`app/stock/page.tsx`) for Stock management (R11-R15). Keep `/distribution` and `/report` intact.
- Reuse the existing shared client store (`app/use-desk.ts`) on every route so families/stock/distributions load once, stay consistent across navigation, and never get stuck on "Loading...". No business rules move into React; panels keep calling existing `lib/ration-desk.ts` methods.
- Update `app/desk-nav.tsx` to show 4 top-level links (Families `/`, Stock `/stock`, Distribution day `/distribution`, Monthly report `/report`) with a clear active-route state.
- Apply a cohesive UI/UX pass across all 4 routes via shared layout patterns and `app/globals.css` (page headers, KPI/summary cards, card/table/list styling, low-stock badges, success/error feedback banners, responsive mobile layout) while preserving R9 masking and R10 clear-error/no-save behavior.
- Add/update lightweight UI/route tests (node env, no new dependencies) for route wiring/rendered content/state interactions, then run full `npm test` and `npm run build`.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `specs/05-split-routes-and-ui-polish/spec.md` | Changed | Approved spec for route split + UI polish. |
| `specs/05-split-routes-and-ui-polish/plan.md` | Changed | This plan. |
| `specs/05-split-routes-and-ui-polish/tasks.md` | Changed | Ordered implementation tasks. |
| `app/page.tsx` | Changed | Dedicated Families route (`/`) with page header + Families panel only (no stock section). |
| `app/stock/page.tsx` | New | Dedicated Stock route (`/stock`) with page header + Stock panel. |
| `app/desk-app.tsx` | Changed or removed | Remove combined Families+Stock composition; avoid stale combined-page usage (may be replaced by route-specific composition). |
| `app/desk-nav.tsx` | Changed | 4-route top nav (Families/Stock/Distribution/Monthly report) with active-route styling/state. |
| `app/use-desk.ts` | Changed (only if needed) | Preserve shared desk load/save/loaded state across routes; no business-rule changes. |
| `app/desk-storage.ts` | Changed (only if needed) | Preserve safe load/save behavior (no UI break on storage errors). |
| `app/families-panel.tsx` | Changed | Families UI polish (header/KPI summary/cards/table/list, clear feedback) while keeping R1-R10 behavior and masked CNICs. |
| `app/stock-panel.tsx` | Changed | Stock UI polish (summary/KPI, low-stock badges `<=5`, clear feedback) while keeping R11-R15 behavior. |
| `app/distribution-panel.tsx` | Changed | Distribution UI polish (clear form/slip/history/cards, feedback) while keeping R16-R21/R9/R10 behavior and masked CNICs. |
| `app/distribution/page.tsx` | Changed | Route shell/header polish; keeps dedicated distribution workflow intact. |
| `app/report/page.tsx` | Changed | Report UI polish (summary cards, clear tables/lists, CSV action feedback) while keeping R22-R26/R9/R10 behavior. |
| `app/globals.css` | Changed | Shared design system/styles: layout, nav, headers, KPI cards, forms, buttons, badges, tables/lists, feedback banners, responsive rules. |
| `tests/ui-loading.test.ts` | Changed (only if needed) | Keep coverage that loading state resolves (no stuck "Loading..."). |
| `tests/ui-routes.test.tsx` (or `.ts`) | New | Lightweight route/UI render smoke tests (node env, `react-dom/server` renderToStaticMarkup) for route split, nav links, masked CNIC, low-stock badge, and no "Loading..." stuck text in loaded client store scenarios where applicable. |
| `lib/ration-desk.ts` | **Unchanged (contract preserved)** | Business rules only; no signature/behavior changes for this UI/route improvement. |

## 3. Data
- No data model changes. Shared persisted desk data remains:
```ts
type DeskData = { families: Family[]; stock: Stock; distributions: Distribution[] } // (current saved shape)
```
- Shared runtime state remains in `app/use-desk.ts`:
```ts
type DeskStore = { desk: RationDesk; loaded: boolean }
```
- UI-only derived summaries (computed from existing desk data/methods, not stored as new business state):
  - Families KPIs: total / eligible / review / not-eligible counts.
  - Stock KPIs: items tracked (5), low-stock count (`stock <= 5` via existing rule), current quantities.
  - Distribution summary: distributions recorded count / latest slip (from saved distributions).
  - Report summary: existing `MonthlyReport` fields (`familiesServed`, `byArea`, `stockUsed`, `notServed`).

## 4. Functions / interfaces
| Function / interface | Input | Output | Rules / notes |
|---|---|---|---|
| Existing `lib/ration-desk.ts` exports (`createRationDesk`, `maskCnic`, `formatMonthlyReportCsv`, types/constants) | unchanged | unchanged | **Must remain backwards-compatible; no signature/output contract changes.** |
| `useDesk()` (`app/use-desk.ts`) | none | `{ desk, loaded, save }` | Shared client state for all routes. Loads stored desk on client, exposes `loaded` to prevent stuck loading UI, `save()` persists after successful mutations only. |
| `DeskNav` | none | nav UI | Renders 4 links (`/`, `/stock`, `/distribution`, `/report`) and marks active route. |
| `FamiliesPanel` | `{ desk, loaded, onSaved }` (existing) | family form + KPI/list UI | R1-R10, R9. Calls `registerFamily`; saves only on success; shows clear success/error feedback. |
| `StockPanel` | `{ desk, loaded, onSaved }` (existing) | stock form + KPI/list UI | R11-R15. Calls `addStock`/`getStock`/`getLowStockItems`; saves only on success; shows low-stock badge when `<=5`. |
| `DistributionPanel` | `{ desk, loaded, onSaved }` (existing) | distribution form + slip/history UI | R16-R21, R9/R10. Calls `distribute`; saves only on success; masked CNICs only. |
| Report page handlers | month input | report view / CSV download | R22-R26, R9/R10. Uses `getMonthlyReport` + `formatMonthlyReportCsv`; invalid month => clear error, no export/save. |

## 5. Screens / UI structure

### Shared shell (all routes)
- Top nav: Families / Stock / Distribution day / Monthly report (active state visible).
- Page shell: title, short helper text, responsive content width.
- Shared UI primitives (CSS classes): page header, KPI card grid, content card, form grid, primary button, table/list rows, status badge, low-stock badge, success/error feedback banner.

### `/` Families (dedicated)
- Header: "Families" + helper text.
- KPI cards: Total families, Eligible, Review, Not eligible.
- Left/card: Register family form (existing fields) + clear success/error feedback.
- Right/card: Registered families table/list with masked CNIC, status badge, area/members/income.
- No Stock section.

### `/stock` Stock (dedicated)
- Header: "Stock management" + helper text.
- KPI cards: Items tracked (5), Low-stock items, Total units on hand (or equivalent clear summary).
- Left/card: Add stock form (item + quantity) + clear success/error feedback.
- Right/card: Current stock list/table with quantity and low-stock badge (`5 or below`) per R14.

### `/distribution` Distribution day (dedicated, polished)
- Header + helper text.
- KPI/summary cards: distributions recorded, latest slip (when available).
- Give-ration form + clear refusal/success feedback.
- Issued slip summary card and distribution history list/table (masked CNIC only).

### `/report` Monthly report (dedicated, polished)
- Header + helper text.
- Month input + Show report / Download CSV actions with clear invalid-month feedback.
- Summary KPI cards (families served unique; optional distribution count only if clearly labeled and derived safely).
- Area totals and item totals tables/lists (all 5 shown, zeros shown).
- Not-served eligible families list/table (masked CNIC only).

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| Existing R1-R26/R9/R10 business-rule tests remain green | Regression safety for rules/contracts | `tests/01-families.test.ts`, `tests/02-stock-distribution.test.ts`, `tests/03-distribution-day.test.ts`, `tests/04-monthly-report.test.ts` |
| UI loading/store resolves to loaded (no stuck loading state) | Route-5 / loading regression | `tests/ui-loading.test.ts` |
| Nav renders 4 dedicated route links with labels/hrefs | Route-4 | `tests/ui-routes.test.tsx` (new) |
| Families page renders Families header/form and no Stock section | Route-1 | `tests/ui-routes.test.tsx` |
| Stock page renders Stock header/form and no Families registration form | Route-2 | `tests/ui-routes.test.tsx` |
| Low-stock badge appears only for items `<= 5` | UX-4 / R14 | `tests/ui-routes.test.tsx` |
| Masked CNIC is rendered and full CNIC is absent in UI output | R9 / UX-5 | `tests/ui-routes.test.tsx` |
| Invalid report month shows clear error and no export side effect path (UI/store-level where possible) | R10 / UX-6 | `tests/ui-routes.test.tsx` or existing report tests |
| Build includes `/`, `/stock`, `/distribution`, `/report` | Route-1/2/3/4 | `npm run build` (task verification) |

## 7. Risks
- **Route regression:** moving Stock off `/` can break existing links/bookmarks/tests that assume combined page. Mitigation: add `/stock` page, update nav/labels consistently, and add route smoke tests.
- **Client-state regression ("Loading..." stuck):** multiple routes depend on `useDesk()`. Mitigation: keep one shared store, avoid per-page effect-only loading gates, preserve `ui-loading.test.ts`.
- **UI refactor accidentally changes behavior:** styling changes could break form submission/handlers. Mitigation: keep panel logic/handlers intact, only restructure markup/classes, run all tests and build.
- **CNIC leak during UI redesign:** new tables/cards may render raw CNIC. Mitigation: continue using `maskCnic()` in UI and add render test asserting full CNIC not present.
- **Test tooling constraint:** project has Vitest node env and no React Testing Library dependency. Mitigation: use `react-dom/server` `renderToStaticMarkup` for markup smoke tests (no new deps) and keep business-rule tests as primary safety net.
- **CSS responsiveness regressions:** desktop polish may overflow on mobile. Mitigation: mobile-first/stacking breakpoints and manual responsive acceptance criteria in spec/tasks.
