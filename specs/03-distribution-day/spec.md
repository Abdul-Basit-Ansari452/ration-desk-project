# Spec: Distribution day

- Feature: 03 Distribution day
- Status: Draft
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
The welfare desk needs a clear distribution-day workflow so volunteers can give monthly ration only to the right families. This feature covers the brief's distribution rules (R16-R21) and builds on the existing family and stock rules without breaking the existing business-rule contract.

## 2. User stories
- As a volunteer, I want to give ration by entering a family's CNIC and the distribution date, so that eligible families receive the correct package.
- As a volunteer, I want ineligible, unregistered, duplicate-month, or short-stock requests to be refused with a clear message, so that no wrong ration is handed out.
- As a volunteer, I want every successful ration to save a slip and reduce stock, so that the desk can prove what was given and stock stays accurate.
- As a volunteer, I want any CNIC shown on distribution screens to be masked, so that family privacy is protected.

## 3. Rules
- R16: Only families with status **eligible** get ration. Families with status **review** or **not eligible** are refused with a clear message.
- R17: A CNIC that is not registered is refused with a clear message.
- R18: A family gets ration only once a month. Provisional working baseline (product-owner assumption, awaiting final client confirmation): "once a month" means the same calendar month (`YYYY-MM`), matching the Feature 2 baseline.
- R19: The family gets the package for its size (Small: 1-4 members = 10 kg flour, 5 kg rice, 2 kg sugar, 2 litres oil, 2 kg daal; Large: 5 or more members = 20 kg flour, 10 kg rice, 4 kg sugar, 4 litres oil, 4 kg daal). If any one item does not have enough stock, the whole distribution is refused and nothing is changed.
- R20: Giving ration reduces stock by the package amounts.
- R21: Every successful ration gets a slip number. The exact slip number format and starting number are not stated in the brief and must be confirmed.
- Cross-cutting (R9, R10): A full CNIC must never be shown on screen; any displayed CNIC must be masked like `42101-*******-1`. If something is wrong, save nothing and show a clear message.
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

### R18 - Once a month
- R18-a: Given the provisional month rule is the same calendar month (`YYYY-MM`) and eligible family CNIC `42101-1234567-1` already received ration on `2026-12-05`, when a volunteer tries to give ration to the same CNIC on `2026-12-31` (same month), then the distribution is refused with a clear message, nothing is saved, and no stock changes.
- R18-b: Given the provisional month rule is the same calendar month (`YYYY-MM`) and eligible family CNIC `42101-1234567-1` already received ration on `2026-12-05`, when a volunteer tries to give ration to the same CNIC on `2027-01-01` (next month) and enough stock is available, then the distribution succeeds.

### R19 - Correct package, or refuse whole distribution when stock is short
- R19-a: Given an eligible family with 4 members and stock is exactly 10 kg flour, 5 kg rice, 2 kg sugar, 2 litres oil, and 2 kg daal, when ration is given on `2026-12-14`, then the Small package is given: 10 kg flour, 5 kg rice, 2 kg sugar, 2 litres oil, and 2 kg daal.
- R19-b: Given an eligible family with 5 members and stock is exactly 20 kg flour, 10 kg rice, 4 kg sugar, 4 litres oil, and 4 kg daal, when ration is given on `2026-12-14`, then the Large package is given: 20 kg flour, 10 kg rice, 4 kg sugar, 4 litres oil, and 4 kg daal.
- R19-c: Given an eligible family with 4 members needs a Small package and stock is 9 kg flour, 5 kg rice, 2 kg sugar, 2 litres oil, and 2 kg daal (flour is 1 kg short), when a volunteer tries to give ration on `2026-12-14`, then the whole distribution is refused with a clear message, nothing is saved, and all stock amounts remain unchanged.

### R20 - Giving ration reduces stock
- R20-a: Given stock is 12 kg flour, 7 kg rice, 3 kg sugar, 3 litres oil, and 3 kg daal and an eligible family of 4 members receives ration on `2026-12-14`, when the distribution succeeds, then stock becomes 2 kg flour, 2 kg rice, 1 kg sugar, 1 litre oil, and 1 kg daal.
- R20-b: Given an eligible family of 4 members is refused because flour is short (9 kg flour but 10 kg needed), when the refusal happens, then stock remains exactly 9 kg flour, 5 kg rice, 2 kg sugar, 2 litres oil, and 2 kg daal.

### R21 - Every successful ration gets a slip number
- R21-a: Given no distributions have been recorded and an eligible family of 4 members receives ration successfully on `2026-12-14`, when the distribution is completed, then exactly 1 distribution record exists and it has a non-empty slip number.
- R21-b: Given one successful distribution already exists and a different eligible family receives ration successfully in a later allowed month, when the distribution is completed, then a second distribution record exists and each successful ration has a non-empty slip number.

### Cross-cutting - Masked CNIC and save-nothing refusals
- R9-a: Given a distribution record exists for CNIC `42101-1234567-1`, when the CNIC is shown on any distribution/family screen, then it is shown as `42101-*******-1` and the full CNIC is not shown.
- R10-a: Given a volunteer tries to give ration to an unregistered CNIC `42101-9999999-9`, when the distribution is refused, then a clear error message is shown, no distribution record is saved, and stock remains unchanged.

## 5. Edge cases
- Same CNIC is tried twice on the same day after a successful ration: refuse the second attempt under R18, show a clear message, save nothing, and do not create a second slip.
- A family is eligible but one item is exactly 0 when the package needs more than 0: refuse the whole distribution (R19/R15), save nothing, and keep stock unchanged.
- Two or more items are short at the same time (for example rice and oil both below the Large package need): refuse the whole distribution and change nothing; the message should be clear (whether it names one or all missing items is an open question).
- CNIC is unregistered and stock is also short: the request must still be refused and save nothing; which refusal is shown first is an open question.
- Family has 20 members (maximum allowed): use the Large package only; do not calculate a custom package.
- A successful distribution on `2026-12-31` followed by another attempt on `2027-01-01`: under the provisional calendar-month rule this is allowed (new month) if the family is still eligible and stock is enough; final rule is pending client confirmation.
- A displayed distribution history record includes a CNIC: the UI must show the masked CNIC only, never the full CNIC.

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
| Does "once a month" mean the same calendar month (`YYYY-MM`) or a rolling 30-day period? Which time zone/date source is used? | No client meeting has taken place yet. Provisional product-owner assumption (used in Feature 2): same calendar month (`YYYY-MM`). Awaiting final client confirmation. |
| Is `2026-12-31` the same month as `2026-12-05`, and is `2027-01-01` a new month? | No client meeting has taken place yet. Provisional assumption: yes, same calendar month then new month. Awaiting final client confirmation. |
| What is the exact slip number format and starting number (for example `SLIP-1`, zero-padded, year/month prefix)? | No client meeting has taken place yet. Open question. Current implementation uses a simple placeholder format; contract must not break. |
| When multiple rules fail (for example unregistered CNIC and not enough stock), which clear refusal message should be shown first? | No client meeting has taken place yet. Open question. |
| Should the distribution screen accept/validate date input strictly as `YYYY-MM-DD`, and should future dates be allowed? | No client meeting has taken place yet. Open question. |
| Should the distribution history show masked CNIC only, and should it also show package details/slip/date for audit purposes? | No client meeting has taken place yet. Open question. Masked CNIC is required by R9; other display fields need confirmation. |
| If a family is in **review**, how can a supervisor approve them later (editing is not included)? | No client meeting has taken place yet. Open question. |

## 8. Change log
- v1 (2026-12-15): first draft for Feature 3 (Distribution day) based on CLIENT-BRIEF.md rules R16-R21. Builds on existing Feature 1/2 rules and the existing `lib/ration-desk.ts` contract without changing exported signatures. R18 month rule and R21 slip format remain provisional/open pending client confirmation.
