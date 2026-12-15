# Spec: Monthly report

- Feature: 04 Monthly report
- Status: Approved
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
At the end of the month the welfare desk needs a clear report of what was handed out and who still needs help. This feature covers the brief's monthly report rules (R22-R26) and the remaining uncovered brief section: a dedicated monthly-report view, clear month selection/validation, CSV download, and CNIC-masked handling for report data. Feature 4 (Monthly report, R22-R26 plus cross-cutting R9 CNIC masking and R10 clear error/no-save behavior) MUST live on its own dedicated route `/report` (`app/report/page.tsx`) with clean navigation links across `/`, `/distribution`, and `/report`, without breaking existing routes or features.

## 2. User stories
- As a supervisor, I want to see how many families got ration in a selected month, so that I know how many families the desk helped.
- As a supervisor, I want to see area totals and item totals for that month, so that I can understand where ration went and what stock was used.
- As a supervisor, I want to see which eligible families did not get ration in that month, so that I can follow up with them.
- As a volunteer, I want to download the monthly report as a CSV file, so that the desk can keep a simple month-end record.
- As a volunteer, I want the monthly report on its own dedicated screen with clean navigation across `/`, `/distribution`, and `/report`, so that it does not crowd existing features.

## 3. Rules
- R22: The monthly report shows how many families got ration in a selected month. Provisional working default (pending final client confirmation): the monthly count is the number of unique families (by CNIC) served in the selected `YYYY-MM` month. The report may also show slip/distribution counts if helpful, but the R22 count must be the unique-family count.
- R23: The monthly report shows how many families got ration in each area for that month. Every area must be shown, even when the count is 0 (areas: Naya Nazimabad, Orangi, Korangi, Lyari, Malir).
- R24: The monthly report shows how much of each item was used in that month. Every item must be shown, even when the amount is 0 (items: flour kg, rice kg, sugar kg, oil litres, daal kg). Provisional working default (pending final client confirmation): show exact quantities used in the selected `YYYY-MM` month (including `0` when unused).
- R25: The monthly report shows which eligible families did not get ration in that month. Provisional working default (pending final client confirmation): include eligible families in the system who have not received ration in the selected `YYYY-MM` month, with CNIC masked (`42101-*******-1`).
- R26: The monthly report can be downloaded as a CSV file. Provisional working default (pending final client confirmation): downloadable `.csv` file for the selected month named `ration-report-YYYY-MM.csv`, with all CNICs masked (`42101-*******-1`) and CSV formula/delimiter safety applied; printing remains excluded.
- Cross-cutting (R9): A full CNIC must never be shown on screen or in CSV. Any CNIC shown in the report (including "not served" families) must be masked like `42101-*******-1`.
- Cross-cutting (R10): If something is wrong (for example an invalid month selection for report generation/download), save nothing, show a clear message, and do not create a misleading report/download.
- Month validation (provisional working default, pending final client confirmation): report month selection/validation uses strict `YYYY-MM` format; an invalid month shows a clear message and saves/exports nothing.
- Route/UI constraint: Feature 4 MUST live on its own dedicated route `/report` (`app/report/page.tsx`) and MUST NOT be crammed into `/` or `/distribution`. Existing routes must remain intact, and the app must provide clean navigation links across `/`, `/distribution`, and `/report`.
- Contract constraint: This feature must build on the existing business-rule contract and must not break existing exported function names, inputs, or outputs in `lib/ration-desk.ts` (including `getMonthlyReport(month)` and existing distribution/family/stock contracts).
- Data constraint: Use only made-up names, CNICs, and phone numbers. Never use real people's details.

## 4. Acceptance criteria
<!-- At least one for every rule. Use Given / When / Then with real numbers. Each one becomes a test. -->
In the criteria below, the selected month is `2026-12` unless stated otherwise. "Served in the month" means a successful distribution record whose date is in that `YYYY-MM` month.

### R22 - How many families got ration in a month (unique families by CNIC)
- R22-a: Given 2 eligible families received ration in `2026-12` (CNIC `42101-1234567-1` on `2026-12-05`, CNIC `42101-1234567-2` on `2026-12-20`) and 1 eligible family received ration in `2027-01` (CNIC `42101-1234567-3` on `2027-01-03`), when the supervisor views the monthly report for `2026-12`, then the report shows `2` families got ration in that month.
- R22-b: Given no family received ration in `2026-11`, when the supervisor views the monthly report for `2026-11`, then the report shows `0` families got ration in that month.
- R22-c: Given the same eligible family (CNIC `42101-1234567-1`) has one successful distribution in `2026-12` and one successful distribution in `2027-01` (different months, allowed), when the supervisor views the monthly report for `2026-12`, then the R22 family-served count is `1` (unique family by CNIC) for `2026-12`.

### R23 - Area totals for the month (every area shown, even 0)
- R23-a: Given in `2026-12` 1 eligible family from Lyari and 1 eligible family from Korangi received ration, and no families from Naya Nazimabad, Orangi, or Malir received ration, when the supervisor views the monthly report for `2026-12`, then the report shows Lyari `1`, Korangi `1`, Naya Nazimabad `0`, Orangi `0`, and Malir `0`.
- R23-b: Given no family received ration in `2026-11`, when the supervisor views the monthly report for `2026-11`, then the report shows Naya Nazimabad `0`, Orangi `0`, Korangi `0`, Lyari `0`, and Malir `0`.

### R24 - Item totals used in the month (every item shown, even 0)
- R24-a: Given in `2026-12` one 4-member eligible family received a Small package (10 kg flour, 5 kg rice, 2 kg sugar, 2 litres oil, 2 kg daal) and one 5-member eligible family received a Large package (20 kg flour, 10 kg rice, 4 kg sugar, 4 litres oil, 4 kg daal), when the supervisor views the monthly report for `2026-12`, then the report shows flour `30` kg, rice `15` kg, sugar `6` kg, oil `6` litres, and daal `6` kg used.
- R24-b: Given no family received ration in `2026-11`, when the supervisor views the monthly report for `2026-11`, then the report shows flour `0`, rice `0`, sugar `0`, oil `0`, and daal `0`.

### R25 - Eligible families not served in that month
- R25-a: Given eligible family A (`42101-1234567-1`, Lyari) received ration in `2026-12`, eligible family B (`42101-1234567-2`, Malir) did not receive ration in `2026-12`, review family C (`42101-1234567-3`) did not receive ration, and not-eligible family D (`42101-1234567-4`) did not receive ration, when the supervisor views the monthly report for `2026-12`, then the "not served" list includes family B and does not include family A, family C, or family D.
- R25-b: Given 2 eligible families are registered and both received ration in `2026-12`, when the supervisor views the monthly report for `2026-12`, then the "not served" list is empty.
- R25-c: Given an eligible family (`42101-1234567-2`) did not receive ration in `2026-12`, when the report shows that family in the "not served" list, then the CNIC is shown as `42101-*******-2` (masked), not the full CNIC.

### R26 - Download report as CSV
- R26-a: Given the monthly report for `2026-12` shows 2 families served, area totals including Lyari `1` and Korangi `1` (others `0`), and item totals flour `30`, rice `15`, sugar `6`, oil `6`, daal `6`, when the supervisor downloads the report as CSV, then a CSV file named `ration-report-2026-12.csv` is downloaded containing those report values.
- R26-b: Given no family received ration in `2026-11`, when the supervisor downloads the monthly report for `2026-11` as CSV, then a CSV file named `ration-report-2026-11.csv` is downloaded and it shows `0` families served, all areas `0`, and all item totals `0`.
- R26-c: Given the "not served" list includes eligible family CNIC `42101-1234567-2` for `2026-12`, when the supervisor downloads the CSV, then the CSV contains `42101-*******-2` and does not contain `42101-1234567-2`.

### Cross-cutting - Masked CNIC and save-nothing refusals
- R9-a: Given the "not served" list includes eligible family CNIC `42101-1234567-2`, when the report is shown on screen or downloaded as CSV, then the CNIC is shown as `42101-*******-2` and the full CNIC is not shown.
- R10-a: Given a volunteer enters an invalid report month `2026-2` (not strict `YYYY-MM`), when they try to view or download the report, then the action is refused with a clear message, no misleading report/download is produced, and no saved data changes.

### Route and navigation (Feature 4 UI constraint)
- Route-a: Given the app is running, when a supervisor opens `/report`, then the monthly report workflow is available on that dedicated route and is not crammed into `/` or `/distribution`.
- Route-b: Given a user is on `/`, `/distribution`, or `/report`, when they use navigation, then they can move between `/`, `/distribution`, and `/report` and existing routes remain intact.

## 5. Edge cases
- A month with no distributions at all: report still shows `0` families served, every area `0`, every item `0`, and an empty "not served" list only if there are no eligible families.
- A family is served in `2026-12` but not in `2027-01`: that family counts as served in December and appears as not served in January (if still eligible).
- A family served twice in different months (allowed by R18): each month report counts only the distribution in that month; R22 unique-family count for that month remains `1` for that family.
- Same-month duplicate distributions are already refused by Feature 3; report must not double-count because duplicate records must not exist.
- "Not served" includes only families whose status is **eligible** at report time; review/not-eligible families are excluded.
- A family registered but never served in any month appears as not served for months where they are eligible and no serving record exists.
- Report month input uses strict `YYYY-MM` (provisional default); invalid month input (for example `2026-2`, `2026/12`, empty) is refused clearly and saves/exports nothing.
- CSV download must not expose full CNICs; masked CNICs only.
- CSV values that could be interpreted as formulas/delimiters must be made safe for spreadsheet import (CSV formula/delimiter safety) without changing meaning.
- CSV content must still be understandable when counts are zero (all areas/items present).
- Navigation must not break existing `/` and `/distribution` behavior while adding `/report`.

## 6. Not included
- Editing or deleting families, stock records, or distribution records.
- SMS, WhatsApp, or printing (CSV download is included by R26; printing is not).
- Changing eligibility rules or supervisor approval workflow.
- Charts/graphs, email delivery, or scheduled automatic reports.
- Real people's personal data; use made-up names, CNICs, and phone numbers only.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| What month format should the report accept/select (`YYYY-MM`, month name, etc.)? | No client meeting has taken place yet. Provisional working default for implementation (pending final client confirmation): strict `YYYY-MM` format; invalid month shows a clear message and saves/exports nothing. |
| Should "not served in that month" include only families who were eligible during that month, and is current eligibility status acceptable? | No client meeting has taken place yet. Provisional working default (pending final client confirmation): include eligible families in the system who have not received ration in the selected `YYYY-MM` month, with CNIC masked (`42101-*******-1`). |
| Should R22 count unique families served or total distribution slips in the month? | No client meeting has taken place yet. Provisional working default (pending final client confirmation): count unique families (by CNIC) served in the selected `YYYY-MM` month; slip/distribution counts may also be shown if helpful but R22 is the unique-family count. |
| What exact CSV columns/layout/file name are required for R26? | No client meeting has taken place yet. Provisional working default (pending final client confirmation): downloadable `.csv` file named `ration-report-YYYY-MM.csv` containing summary, area totals, item totals, and masked-CNIC not-served rows, with CSV formula/delimiter safety. |
| Should the CSV include masked CNICs for not-served families, or names only? | No client meeting has taken place yet. Provisional working default (pending final client confirmation): masked CNICs (`42101-*******-1`) may be included; full CNIC is never allowed on screen or in CSV. |
| Where should Feature 4 monthly report UI live? | Product-owner working decision recorded: Feature 4 MUST live on its own dedicated route `/report` (`app/report/page.tsx`) with clean navigation links across `/`, `/distribution`, and `/report`, without breaking existing routes or features. |
| Should report generation/download be blocked for future months? | No client meeting has taken place yet. Open question. |

## 8. Change log
- v1 (2026-12-15): first draft for Feature 4 (Monthly report) based on CLIENT-BRIEF.md rules R22-R26. Covered remaining uncovered brief section (Feature 4 monthly report including CSV download) and recorded dedicated `/report` route, masked-CNIC handling, save-nothing refusals for invalid report input, and open/provisional month/CSV details.
- v2 (2026-12-15): status changed to Approved. Confirmed dedicated `/report` route (`app/report/page.tsx`) with clean navigation across `/`, `/distribution`, and `/report` without breaking existing routes/features. Recorded provisional working defaults (pending final client confirmation): strict `YYYY-MM` month validation with clear error and no save/export on invalid month; R22 counts unique families by CNIC served in selected month; R23 shows all 5 areas including `0`; R24 shows all 5 items with exact quantities used including `0`; R25 lists eligible families not served in selected month with masked CNICs; R26 downloads `ration-report-YYYY-MM.csv` with masked CNICs and CSV formula/delimiter safety; printing remains excluded.
