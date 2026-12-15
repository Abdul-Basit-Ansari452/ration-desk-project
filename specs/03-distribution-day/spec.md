# Spec: Distribution day

- Feature: 03 Distribution day
- Status: Approved
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
The welfare desk needs a clear distribution-day workflow so volunteers can give monthly ration only to the right families. This feature covers the brief's distribution rules (R16-R21) and builds on the existing family and stock rules without breaking the existing business-rule contract. Feature 3 (Distribution day) MUST live on its own dedicated route `/distribution` (and NOT be crammed into `/` where previous features live), while keeping existing routes intact and adding clean navigation between `/` and `/distribution`.

## 2. User stories
- As a volunteer, I want to open `/distribution` and give ration by entering a family's CNIC and the distribution date, so that eligible families receive the correct package on a dedicated distribution-day screen.
- As a volunteer, I want ineligible, unregistered, duplicate-month, invalid-input, or short-stock requests to be refused with a clear message, so that no wrong ration is handed out.
- As a volunteer, I want every successful ration to save a slip and reduce stock, so that the desk can prove what was given and stock stays accurate.
- As a volunteer, I want any CNIC shown on distribution screens to be masked and to navigate between `/` and `/distribution`, so that privacy is protected and existing features remain easy to reach.

## 3. Rules
- R16: Only families with status **eligible** get ration. Families with status **review** or **not eligible** are refused with a clear message.
- R17: A CNIC that is not registered is refused with a clear message.
- R18: A family gets ration only once a month. Provisional working default (pending final client confirmation): "once a month" means the same calendar month (`YYYY-MM`).
- R19: The family gets the package for its size (Small: 1-4 members = 10 kg flour, 5 kg rice, 2 kg sugar, 2 litres oil, 2 kg daal; Large: 5 or more members = 20 kg flour, 10 kg rice, 4 kg sugar, 4 litres oil, 4 kg daal). If any one item does not have enough stock, the whole distribution is refused and nothing is changed.
- R20: Giving ration reduces stock by the package amounts.
- R21: Every successful ration gets a slip number. Provisional working default (pending final client confirmation): use the existing non-empty sequential slip format already used by `lib/ration-desk.ts` (for example `SLIP-1`, `SLIP-2`).
- Cross-cutting (R9, R10): A full CNIC must never be shown on screen; any displayed CNIC must be masked like `42101-*******-1`. If something is wrong, save nothing and show a clear message.
- Date/input rule (provisional working default, pending final client confirmation): distribution date input must be validated as strict `YYYY-MM-DD`.
- Refusal priority order (provisional working default, pending final client confirmation): invalid input/date -> unregistered CNIC -> not eligible/review -> duplicate calendar month -> insufficient stock.
- Route/UI constraint: Feature 3 MUST live on its own dedicated route `/distribution` and MUST NOT be crammed into `/` where previous features live. Existing routes must remain intact, and the app must provide clean navigation between `/` and `/distribution`.
- Contract constraint: This feature must build on the existing distribution workflow and must not break existing exported function names, inputs, or outputs in `lib/ration-desk.ts`.

## 4. Acceptance criteria
<!-- At least one for every rule. Use Given / When / Then with real numbers. Each one becomes a test. -->
In the criteria below, "enough stock for a Small package" means at least 10 kg flour, 5 kg rice, 2 kg sugar, 2 litres oil, and 2 kg daal. "Enough stock for a Large package" means at least 20 kg flour, 10 kg rice, 4 kg sugar, 4 litres oil, and 4 kg daal.

### R16 - Only eligible families get ration
- R16-a: Given a registered family with CNIC `42101-1234567-1`, 4 members, monthly income `32000` (Rs 8,000 per person, status **eligible**), and enough stock for a Small package, when a volunteer gives ration for `2026-12-14`, then the distribution succeeds and the Small package is recorded.
- R16-b: Given a registered family with CNIC `42101-1234567-2`, 4 members, monthly income `32001` (Rs 8,000.25 per person, status **review**), and enough stock for a Small package, when a volunteer tries to give ration for `2026-12-14`, then the distribution is refused with a clear message, nothing is saved, and no stock changes.
- R16-c: Given a registered family with CNIC `42101-1234567-3`, 4 members, monthly income `48001` (Rs 12,000.25 per person, status **not eligible**), and enough stock for a Small package, when a volunteer tries to give ration for `2026-12-14`, then the distribution is refused with a clear message, nothing is saved, and no stock changes.

### R17 - Unregistered CNIC is refused
- R17-a: Given no family is registered with CNIC `42101-9999999-9` and there is enough stock for a Small package, when a volunteer tries to give ration to `42101-9999999-9` on `2026-12-14`, then the distribution is refused with a clear message, nothing is saved, and no stock changes.

### R18 - Once a month (calendar month YYYY-MM)
- R18-a: Given the month rule is the same calendar month (`YYYY-MM`) and eligible family CNIC `42101-1234567-1` already received ration on `2026-12-05`, when a volunteer tries to give ration to the same CNIC on `2026-12-31` (same month), then the distribution is refused with a clear message, nothing is saved, and no stock changes.
- R18-b: Given the month rule is the same calendar month (`YYYY-MM`) and eligible family CNIC `42101-1234567-1` already received ration on `2026-12-05`, when a volunteer tries to give ration to the same CNIC on `2027-01-01` (next month) and enough stock is available, then the distribution succeeds.

### R19 - Correct package, or refuse whole distribution when stock is short
- R19-a: Given an eligible family with 4 members and stock is exactly 10 kg flour, 5 kg rice, 2 kg sugar, 2 litres oil, and 2 kg daal, when ration is given on `2026-12-14`, then the Small package is given: 10 kg flour, 5 kg rice, 2 kg sugar, 2 litres oil, and 2 kg daal.
- R19-b: Given an eligible family with 5 members and stock is exactly 20 kg flour, 10 kg rice, 4 kg sugar, 4 litres oil, and 4 kg daal, when ration is given on `2026-12-14`, then the Large package is given: 20 kg flour, 10 kg rice, 4 kg sugar, 4 litres oil, and 4 kg daal.
- R19-c: Given an eligible family with 4 members needs a Small package and stock is 9 kg flour, 5 kg rice, 2 kg sugar, 2 litres oil, and 2 kg daal (flour is 1 kg short), when a volunteer tries to give ration on `2026-12-14`, then the whole distribution is refused with a clear message, nothing is saved, and all stock amounts remain unchanged.

### R20 - Giving ration reduces stock
- R20-a: Given stock is 12 kg flour, 7 kg rice, 3 kg sugar, 3 litres oil, and 3 kg daal and an eligible family of 4 members receives ration on `2026-12-14`, when the distribution succeeds, then stock becomes 2 kg flour, 2 kg rice, 1 kg sugar, 1 litre oil, and 1 kg daal.
- R20-b: Given an eligible family of 4 members is refused because flour is short (9 kg flour but 10 kg needed), when the refusal happens, then stock remains exactly 9 kg flour, 5 kg rice, 2 kg sugar, 2 litres oil, and 2 kg daal.

### R21 - Every successful ration gets a slip number
- R21-a: Given no distributions have been recorded and an eligible family of 4 members receives ration successfully on `2026-12-14`, when the distribution is completed, then exactly 1 distribution record exists and it has a non-empty slip number.
- R21-b: Given one successful distribution already exists and a different eligible family receives ration successfully in a later allowed month, when the distribution is completed, then a second distribution record exists and each successful ration has a non-empty sequential slip number in the existing `lib/ration-desk.ts` format.

### Cross-cutting - Masked CNIC and save-nothing refusals
- R9-a: Given a distribution record exists for CNIC `42101-1234567-1`, when the CNIC is shown on any distribution/family screen, then it is shown as `42101-*******-1` and the full CNIC is not shown.
- R10-a: Given a volunteer tries to give ration to an unregistered CNIC `42101-9999999-9`, when the distribution is refused, then a clear error message is shown, no distribution record is saved, and stock remains unchanged.
- R10-b: Given a volunteer enters an invalid distribution date `2026-2-5` (not strict `YYYY-MM-DD`) for an otherwise eligible registered family, when they try to give ration, then the distribution is refused with a clear message, nothing is saved, and no stock changes.

### Refusal priority order (provisional working default)
- R16/R17/R18/R19-priority-a: Given a volunteer submits an invalid date `2026/12/14` and an unregistered CNIC `42101-9999999-9`, when the distribution is attempted, then the refusal is for invalid input/date first (before CNIC registration/status/month/stock checks) and nothing is saved.
- R16/R17/R18/R19-priority-b: Given a registered **review** family would also be in the same calendar month and stock is short, when a volunteer tries to give ration, then the refusal follows priority order (not eligible/review before duplicate calendar month before insufficient stock) and nothing is saved.

### Route and navigation (Feature 3 UI constraint)
- Route-a: Given the app is running, when a volunteer opens `/distribution`, then the Distribution day workflow is available on that dedicated route and is not crammed into `/`.
- Route-b: Given a volunteer is on `/` or `/distribution`, when they use navigation, then they can move between `/` and `/distribution` and existing routes remain intact.

## 5. Edge cases
- Same CNIC is tried twice on the same day after a successful ration: refuse the second attempt under R18, show a clear message, save nothing, and do not create a second slip.
- A family is eligible but one item is exactly 0 when the package needs more than 0: refuse the whole distribution (R19/R15), save nothing, and keep stock unchanged.
- Two or more items are short at the same time (for example rice and oil both below the Large package need): refuse the whole distribution and change nothing; the message remains clear.
- CNIC is unregistered and stock is also short: invalid input/date is checked first; if input/date is valid, refusal priority uses unregistered CNIC before insufficient stock.
- Invalid date format such as `2026/12/14`, `2026-2-5`, or empty date: refuse with a clear message, save nothing, and change nothing.
- Family has 20 members (maximum allowed): use the Large package only; do not calculate a custom package.
- A successful distribution on `2026-12-31` followed by another attempt on `2027-01-01`: under the calendar-month (`YYYY-MM`) rule this is allowed (new month) if the family is still eligible and stock is enough.
- A displayed distribution history record includes a CNIC: the UI must show the masked CNIC only, never the full CNIC.
- Navigation must not break existing `/` behavior (families/stock features already present) while making `/distribution` the dedicated Feature 3 route.

## 6. Not included
- Editing or deleting families, stock records, or distribution records.
- A supervisor approval flow that changes a **review** family into **eligible**.
- SMS, WhatsApp, or printed slips (on-screen slip number is included; printing is not).
- Custom package sizes or manual item selection.
- Monthly report totals and CSV export (Feature 4, R22-R26).
- Real people's personal data; use made-up names, CNICs, and phone numbers only.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Does "once a month" mean the same calendar month (`YYYY-MM`) or a rolling 30-day period? Which time zone/date source is used? | No client meeting has taken place yet. Provisional working default recorded for implementation (pending final client confirmation): same calendar month (`YYYY-MM`). Time zone remains open. |
| Is `2026-12-31` the same month as `2026-12-05`, and is `2027-01-01` a new month? | No client meeting has taken place yet. Provisional working default (pending final client confirmation): yes, same calendar month then new month. |
| What is the exact slip number format and starting number (for example `SLIP-1`, zero-padded, year/month prefix)? | No client meeting has taken place yet. Provisional working default (pending final client confirmation): use the existing non-empty sequential slip format in `lib/ration-desk.ts`. |
| When multiple rules fail (for example unregistered CNIC and not enough stock), which clear refusal message should be shown first? | No client meeting has taken place yet. Provisional working default (pending final client confirmation): invalid input/date -> unregistered CNIC -> not eligible/review -> duplicate calendar month -> insufficient stock. |
| Should the distribution screen accept/validate date input strictly as `YYYY-MM-DD`, and should future dates be allowed? | No client meeting has taken place yet. Provisional working default (pending final client confirmation): strict `YYYY-MM-DD` validation. Future dates remain open. |
| Should the distribution history show masked CNIC only, and should it also show package details/slip/date for audit purposes? | No client meeting has taken place yet. Open question. Masked CNIC is required by R9; other display fields need confirmation. |
| If a family is in **review**, how can a supervisor approve them later (editing is not included)? | No client meeting has taken place yet. Open question. |
| Where should Feature 3 Distribution day UI live? | Product-owner working decision recorded: Feature 3 MUST live on its own dedicated route `/distribution` (NOT crammed into `/`), while keeping existing routes intact and adding clean navigation between `/` and `/distribution`. |

## 8. Change log
- v1 (2026-12-15): first draft for Feature 3 (Distribution day) based on CLIENT-BRIEF.md rules R16-R21. Builds on existing Feature 1/2 rules and the existing `lib/ration-desk.ts` contract without changing exported signatures. R18 month rule and R21 slip format remained provisional/open pending client confirmation.
- v2 (2026-12-15): clarified Feature 3 MUST live on dedicated route `/distribution` (not crammed into `/`) with clean navigation between `/` and `/distribution` while keeping existing routes intact. Recorded provisional working defaults pending final client confirmation: R18 calendar month (`YYYY-MM`); R21 existing non-empty sequential slip format in `lib/ration-desk.ts`; refusal priority order invalid input/date -> unregistered CNIC -> not eligible/review -> duplicate calendar month -> insufficient stock; strict `YYYY-MM-DD` date validation. Status changed from Draft to Approved.
