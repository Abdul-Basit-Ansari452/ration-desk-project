# Spec: Split routes and UI polish

- Feature: 05 Split routes and UI polish
- Status: Approved
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
The desk app now covers all 4 welfare-desk features, but Families and Stock are still combined on one page and the UI is plain. This improvement separates Families and Stock into dedicated routes and upgrades the UI/UX across all 4 routes so volunteers and supervisors can work faster with a clean, modern, cohesive, and intuitive screen for each job. All existing business rules (R1-R26), CNIC masking (R9), clear error/no-save behavior (R10), and existing `lib/ration-desk.ts` function contracts remain unchanged.

## 2. User stories
- As a volunteer, I want Families and Stock on separate dedicated pages, so that I can register families without distraction and manage stock without scrolling through unrelated sections.
- As a volunteer, I want clear navigation across Families, Stock, Distribution day, and Monthly report, so that I always know which desk task I am on.
- As a volunteer, I want clear page headers, forms, tables/cards, and success/error feedback, so that I can complete desk work confidently and avoid mistakes.
- As a supervisor, I want quick summary/KPI cards and visible low-stock warnings, so that I can see desk status and shortages at a glance.
- As a volunteer using a phone or small screen, I want the layout to stay readable and usable, so that I can use the desk app on mobile when needed.

## 3. Rules / Requirements

### Route split and navigation (post-Feature-4 improvement)
- Route-1: `/` is the dedicated **Families** route for R1-R10 family registration and family list viewing. Families must not be combined with Stock on the same page.
- Route-2: `/stock` is the dedicated **Stock management** route (`app/stock/page.tsx`) for R11-R15 stock entry, current stock levels, and low-stock indicators.
- Route-3: Existing dedicated routes remain intact: `/distribution` for Distribution day (R16-R21, R9/R10 cross-cutting) and `/report` for Monthly report (R22-R26, R9/R10 cross-cutting).
- Route-4: Top-level navigation must clearly show all 4 dedicated routes: Families (`/`), Stock (`/stock`), Distribution day (`/distribution`), Monthly report (`/report`). The active route must be visually clear.
- Route-5: Route changes must not break existing features, saved data loading, or actions. Shared client desk state must continue to use the existing `useDesk()` store so families/stock/distributions remain consistent across routes.

### UI/UX polish (all 4 routes)
- UX-1: All 4 routes (`/`, `/stock`, `/distribution`, `/report`) must share a clean, modern, cohesive visual design (consistent spacing, typography, colors, cards, buttons, inputs, tables/lists, and feedback styles).
- UX-2: Every route must have a clear page header (title + short helper text) and an intuitive layout for the task on that page.
- UX-3: Where helpful, pages must show KPI/summary cards (for example Families: total/eligible/review/not-eligible counts; Stock: total items tracked / low-stock count; Distribution: distributions recorded / latest slip context; Report: families served summary). KPI cards must reflect current desk data and must not invent business rules.
- UX-4: Stock must show clear low-stock badges/indicators for items at or below the existing low-stock threshold (R14, provisional `<= 5`), visible without hiding normal stock values.
- UX-5: Data displays must be easy to scan (clean tables or cards with clear labels). Families/distribution/report records that show CNICs must show masked CNICs only (`42101-*******-1`) and never full CNICs (R9).
- UX-6: Validation/refusal and success feedback must be clear and visible (banner/inline status style). Invalid input or refused actions must show a clear message and save nothing / export nothing (R10). Successful saves/exports must show clear confirmation.
- UX-7: Layout must be responsive and usable on desktop and mobile (no broken overlapping content; forms, cards, tables/lists, and navigation adapt to small screens).

### Business-rule and contract safety (must remain intact)
- R1-R10: Families rules remain unchanged (required fields, CNIC/phone/area validation, duplicate CNIC refusal, income-per-person status, full CNIC never shown, invalid actions save nothing).
- R11-R15: Stock rules remain unchanged (5 fixed items, positive whole-number add, stock levels, low-stock threshold `<= 5` provisional, no negative stock).
- R16-R21: Distribution rules remain unchanged (eligible only, registered CNIC only, one per calendar month `YYYY-MM`, correct package/atomic stock deduction, slip recorded, refusals save nothing).
- R22-R26: Monthly report rules remain unchanged (unique families served by CNIC in month, all areas/items shown including zeros, not-served eligible list, CSV download with masked CNICs and safe CSV; invalid month refused clearly).
- R9: Full CNIC must never be shown anywhere in the UI (including lists, slips/history, report, and CSV export). Masked format remains `42101-*******-1`.
- R10: When something is wrong, the app shows a clear message and saves nothing / exports nothing.
- Contract: `lib/ration-desk.ts` exported function names, inputs, and outputs remain unchanged/backwards-compatible. No business-logic rules move into React components.

## 4. Acceptance criteria
<!-- At least one for every rule. Use Given / When / Then with real numbers. Each one becomes a test. -->

### Route split
- Route-1a: Given the app is running, when a volunteer opens `/`, then they see the dedicated Families page (family registration form and registered families list) and they do not see Stock management controls on that page.
- Route-1b: Given a volunteer registers an eligible family on `/` with CNIC `42101-1234567-1`, 4 members, and monthly income `32000`, when registration succeeds, then a clear success message is shown, the family appears in the list as `Eligible`, and the CNIC is shown as `42101-*******-1` (not the full CNIC).
- Route-2a: Given the app is running, when a volunteer opens `/stock`, then they see the dedicated Stock management page (add-stock form and current stock levels) and they do not see the family registration form on that page.
- Route-2b: Given stock is empty, when a volunteer adds `6` units of `flour` on `/stock`, then a clear success message is shown and the Flour stock level shows `6`.
- Route-3a: Given the app is running, when a volunteer opens `/distribution` and `/report`, then the existing Distribution day and Monthly report workflows still work on their dedicated routes.
- Route-4a: Given a user is on any of `/`, `/stock`, `/distribution`, or `/report`, when they look at the top navigation, then they can see links to Families (`/`), Stock (`/stock`), Distribution day (`/distribution`), and Monthly report (`/report`) and the current route is clearly marked active.
- Route-4b: Given a user starts on `/`, when they navigate to `/stock`, then `/distribution`, then `/report`, and back to `/`, then each page loads without a broken route and existing page content/actions remain available.
- Route-5a: Given a volunteer adds `6` units of `flour` on `/stock`, when they navigate to `/distribution` and then back to `/stock`, then the Flour stock level still shows `6` (shared client state preserved).
- Route-5b: Given a family is registered on `/` and ration is distributed on `/distribution`, when the user opens `/report` for `2026-12`, then the report reflects the saved desk data (no data loss across route split/navigation).

### UI/UX polish
- UX-1a: Given a user visits `/`, `/stock`, `/distribution`, and `/report`, when they compare the pages, then all pages share the same visual system (header area, navigation style, card/button/input/feedback styling) and no page appears as an unstyled/default browser layout.
- UX-2a: Given a user opens any of the 4 routes, when the page loads, then they see a clear page title and short helper text describing what to do on that page.
- UX-3a: Given there are 2 registered families (1 eligible, 1 review) on `/`, when the Families page renders, then KPI/summary cards show total `2`, eligible `1`, review `1`, not eligible `0` (or equivalent clear labels with the same values).
- UX-3b: Given stock is Flour `6`, Rice `0`, Sugar `0`, Oil `0`, Daal `0` (so 4 items are low at `<= 5`), when `/stock` renders, then summary/KPI indicators show low-stock count `4` (or equivalent clear summary) and the values match the stock list.
- UX-4a: Given Flour is `6` and Rice is `4`, when `/stock` renders, then Rice shows a visible low-stock badge/indicator and Flour does not show a low-stock badge/indicator (threshold `<= 5`).
- UX-5a: Given a registered family has CNIC `42101-1234567-1`, when the family is shown on `/` or appears in distribution/report history/not-served output, then the UI shows `42101-*******-1` and never shows `42101-1234567-1`.
- UX-6a: Given a volunteer submits an invalid family form (empty name) on `/`, when validation runs, then a clear error message is shown and no family is saved.
- UX-6b: Given a volunteer enters invalid report month `2026-2` on `/report`, when they click Show report or Download CSV, then a clear error message is shown and no misleading report/CSV is produced.
- UX-7a: Given the viewport is a mobile width (for example 390px), when a user opens `/`, `/stock`, `/distribution`, or `/report`, then navigation, forms, cards/tables/lists, and buttons remain readable and usable without horizontal page breakage.

### Cross-cutting regression safety
- R9-a: Given any screen shows a CNIC, when rendered, then the value is masked as `42101-*******-1` format and the full CNIC is never visible.
- R10-a: Given any invalid/refused action (duplicate CNIC, invalid stock quantity, ineligible/unregistered distribution, invalid report month), when the user submits it, then the app shows a clear message and saves nothing / exports nothing.

## 5. Edge cases
- Direct browser load/refresh on `/stock` must work (not only client-side navigation from `/`).
- `/` must no longer show stock controls; users who previously used the combined page must find stock via the Stock nav link.
- Shared `useDesk()` state must keep working across route changes; loading state must not get stuck on "Loading..." on any of the 4 routes.
- If localStorage is unavailable/corrupted, the UI still loads with a safe empty desk and actions remain usable (existing hardening preserved).
- Mobile layout must handle long area names, masked CNICs, and report tables/lists without overflow.
- Low-stock badge logic remains exactly the existing R14 rule (`<= 5`); UI polish must not change the threshold.
- CSV export remains masked and safe; UI changes must not expose full CNICs in report tables or download content.
- Existing distribution/report business behavior remains unchanged (month rule `YYYY-MM`, strict date/month validation, atomic stock deduction, refusal priority).

## 6. Not included
- No new business rules or changes to R1-R26.
- No changes to `lib/ration-desk.ts` exported function names, inputs, or outputs.
- No backend/database/auth/multi-user sync work.
- No editing/deleting families, stock records, or distribution records.
- No printing, WhatsApp/SMS, charts, or scheduled reports.
- No new dependencies unless absolutely required (prefer existing stack).

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Should Families remain at `/` or move to `/families`? | Product-owner working decision recorded: keep `/` as the dedicated Families route (clean, no Stock section). `/stock` is the new dedicated Stock route. |
| Should the UI redesign change any business rules or thresholds? | No. This is a route-split + UI/UX polish only. R1-R26, R9, R10, and existing provisional defaults (R14 `<= 5`, R18/R22-R26 month/report defaults) remain unchanged. |
| Should route split/navigation keep existing Distribution and Report routes? | Yes. Keep `/distribution` and `/report` intact and add `/stock` with clear navigation across all 4 routes. |
| What visual direction is expected? | Clean, modern, cohesive, and intuitive for welfare desk volunteers/supervisors; responsive on desktop and mobile; clear feedback and low-stock visibility. |

## 8. Change log
- v1 (2026-12-16): first approved spec for post-Feature-4 improvement covering dedicated Families/Stock route split (`/` and `/stock`), 4-route navigation polish, and UI/UX modernization across `/`, `/stock`, `/distribution`, `/report` without changing R1-R26, R9/R10, or `lib/ration-desk.ts` contracts.
