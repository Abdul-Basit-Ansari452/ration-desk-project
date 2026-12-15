# Spec: Stock and distribution

- Feature: 02 Stock and distribution (R11-R21)
- Status: Draft
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
The welfare desk gives free ration every month, but stock can run out without warning and families can collect twice. Volunteers need to add arriving stock, see fixed packages by family size, give ration only under the stated rules, and reduce stock when ration is given.

## 2. User stories
- As a volunteer, I want to add arriving stock in whole numbers, so that the desk knows what is available.
- As a volunteer, I want to see a warning when an item is running low, so that the desk can order before it runs out.
- As a volunteer, I want the desk to give the correct package only to eligible, registered families, so that no family gets ration twice in a month.
- As a volunteer, I want a refused distribution to change nothing, so that stock and records stay correct.
- As a volunteer, I want every successful ration to get a slip number, so that the desk can count what was handed out.

## 3. Rules
- R11: The desk keeps exactly 5 items: flour (kg), rice (kg), sugar (kg), oil (litres), and daal (kg). Every item starts at 0.
- R12: Volunteers add stock when it arrives. The quantity must be a whole number above 0.
- R13: Each family gets a fixed package based on its size:
  - Small (1 to 4 members): Flour 10 kg, Rice 5 kg, Sugar 2 kg, Oil 2 litres, Daal 2 kg.
  - Large (5 or more members): Flour 20 kg, Rice 10 kg, Sugar 4 kg, Oil 4 litres, Daal 4 kg.
- R14: Show a warning when an item is running low. Provisional working baseline (product-owner assumption, awaiting final client confirmation): the low-stock limit is 5 for each item, and "low" means at or below 5 (`<= 5`).
- R15: Stock can never go below 0.
- R16: Only families with status **eligible** get ration. Families with status **review** or **not eligible** are refused with a clear message.
- R17: A CNIC that is not registered is refused with a clear message.
- R18: A family gets ration only once a month. Provisional working baseline (product-owner assumption, awaiting final client confirmation): "once a month" means the same calendar month (`YYYY-MM`).
- R19: The family gets the package for its size. If any one item does not have enough stock, the whole distribution is refused and nothing is changed.
- R20: Giving ration reduces the stock by the package amounts.
- R21: Every ration gets a slip number. The format and starting number are not stated in the brief and must be confirmed.

## 4. Acceptance criteria
<!-- At least one for every rule. Use Given / When / Then with real numbers. Each one becomes a test. -->
In the criteria below, "enough stock" means at least 10 kg flour, 5 kg rice, 2 kg sugar, 2 litres oil, and 2 kg daal (the Small package from R13).

### R11 - Five items, starting at 0
- R11-a: Given a new desk has received no stock, when the stock view is opened, then exactly 5 items are shown - flour 0 kg, rice 0 kg, sugar 0 kg, oil 0 litres, and daal 0 kg - and no sixth item is shown.

### R12 - Stock arrivals must be a whole number above 0 (limits at, below, and just above 0)
- R12-a: Given flour stock is 0 kg, when a volunteer adds 0 kg, then the addition is refused with a clear message, nothing is saved, and flour remains 0 kg.
- R12-b: Given flour stock is 0 kg, when a volunteer adds -1 kg (just below 0), then the addition is refused with a clear message, nothing is saved, and flour remains 0 kg.
- R12-c: Given flour stock is 0 kg, when a volunteer adds 1 kg (whole number, just above 0), then flour stock becomes 1 kg.
- R12-d: Given flour stock is 0 kg, when a volunteer adds 2 kg, then flour stock becomes 2 kg.
- R12-e: Given flour stock is 0 kg, when a volunteer adds 0.5 kg, then the addition is refused with a clear message, nothing is saved, and flour remains 0 kg.

### R13 - Package by family size (limits at 4 and 5 members)
- R13-a: Given an eligible family has 3 members (just below 4) and enough stock, when ration is given, then the Small package is used: 10 kg flour, 5 kg rice, 2 kg sugar, 2 litres oil, and 2 kg daal.
- R13-b: Given an eligible family has 4 members (at the top of Small) and enough stock, when ration is given, then the Small package is used: 10 kg flour, 5 kg rice, 2 kg sugar, 2 litres oil, and 2 kg daal.
- R13-c: Given an eligible family has 5 members (just above 4, the start of Large) and enough stock, when ration is given, then the Large package is used: 20 kg flour, 10 kg rice, 4 kg sugar, 4 litres oil, and 4 kg daal.
- R13-d: Given an eligible family has 20 members (the largest allowed family size), when ration is given and stock is at least 20 kg flour, 10 kg rice, 4 kg sugar, 4 litres oil, and 4 kg daal, then the Large package is used and no extra amount is calculated.

### R14 - Low-stock warning (provisional baseline: limit 5, low means <= 5)
- R14-a: Given the provisional low-stock limit is 5 for each item and the warning applies at or below the limit, when flour stock is 5 kg (at the limit), 4 kg (just below), and 6 kg (just above), then a low warning is shown for 5 kg and 4 kg and is not shown for 6 kg.
- R14-b: Given the provisional low-stock limit is 5 and flour stock is 1 kg (below the limit) while the other four items are 0 kg, when low-stock items are checked, then all items at or below 5 are reported as low (including flour) and stock is unchanged.

### R15 - Stock never below 0
- R15-a: Given rice stock is 0 kg (at the lowest limit), when a volunteer tries to give a Small package that needs 5 kg, then the distribution is refused with a clear message, nothing is saved, and rice remains 0 kg, never -1 kg (just below 0).
- R15-b: Given rice stock is 1 kg (just above 0) and no ration is given, when the stock view is opened, then rice still shows 1 kg and never shows 0 kg or -1 kg.

### R16 - Only eligible families get ration (eligibility limits at 8,000 and 12,000 per person)
- R16-a: Given a registered family named Amina Bibi with CNIC 42101-1234567-1, 4 members, income 31999 (Rs 7,999.75 per person, just below 8,000), and enough stock, when ration is given, then the family is eligible and the Small package is handed out.
- R16-b: Given a registered family with 4 members, income 32000 (Rs 8,000 per person, at 8,000), and enough stock, when ration is given, then the family is eligible and the Small package is handed out.
- R16-c: Given a registered family with 4 members, income 32001 (Rs 8,000.25 per person, just above 8,000, status review), and enough stock, when a volunteer tries to give ration, then it is refused with a clear message, nothing is saved, and no stock changes.
- R16-d: Given a registered family with 4 members, income 47999 (Rs 11,999.75 per person, just below 12,000, status review), and enough stock, when a volunteer tries to give ration, then it is refused with a clear message, nothing is saved, and no stock changes.
- R16-e: Given a registered family with 4 members, income 48000 (Rs 12,000 per person, at 12,000, status review), and enough stock, when a volunteer tries to give ration, then it is refused with a clear message, nothing is saved, and no stock changes.
- R16-f: Given a registered family with 4 members, income 48001 (Rs 12,000.25 per person, just above 12,000, status not eligible), and enough stock, when a volunteer tries to give ration, then it is refused with a clear message, nothing is saved, and no stock changes.

### R17 - Unregistered CNIC is refused
- R17-a: Given CNIC 42101-9999999-9 is not registered and stock is enough, when a volunteer tries to give ration to that CNIC, then the distribution is refused with a clear message, nothing is saved, and no stock changes.

### R18 - Once a month (provisional baseline: same calendar month YYYY-MM)
- R18-a: Given the provisional rule is same calendar month (`YYYY-MM`) and family 42101-1234567-1 got ration on 2026-12-05, when the same CNIC is tried again on 2026-12-31 (same calendar month, 26 days later), then the distribution is refused with a clear message, nothing is saved, and no stock changes.
- R18-b: Given the provisional rule is same calendar month (`YYYY-MM`) and family 42101-1234567-1 got ration on 2026-12-05, when the same CNIC is tried on 2027-01-01 (next calendar month, 27 days later) and the family is still eligible with enough stock, then ration is given.
- R18-c: Given the provisional rule is same calendar month (`YYYY-MM`) and family 42101-1234567-1 got ration on 2026-12-01, when the same CNIC is tried again on 2026-12-15 (same calendar month), then the distribution is refused with a clear message, nothing is saved, and no stock changes.

### R19 - Correct package or refuse the whole distribution (stock limits at, just below, and just above)
- R19-a: Given an eligible family has 4 members and stock is exactly 10 kg flour, 5 kg rice, 2 kg sugar, 2 litres oil, and 2 kg daal, when ration is given, then the Small package is handed out because every needed amount is present.
- R19-b: Given an eligible family has 4 members, flour stock is 9 kg (just below the needed 10 kg), and rice, sugar, oil, and daal are enough, when a volunteer tries to give ration, then the whole distribution is refused with a clear message, nothing is saved, and every stock amount stays unchanged.
- R19-c: Given an eligible family has 4 members, flour stock is 11 kg (just above the needed 10 kg), and the other four items are enough, when ration is given, then the Small package is handed out and 1 kg flour remains.
- R19-d: Given an eligible family has 5 members, oil stock is 3 litres (just below the needed 4 litres), and the other four items are enough, when a volunteer tries to give ration, then the whole distribution is refused with a clear message, nothing is saved, and every stock amount stays unchanged.
- R19-e: Given an eligible family has 5 members and stock is exactly 20 kg flour, 10 kg rice, 4 kg sugar, 4 litres oil, and 4 kg daal, when ration is given, then the Large package is handed out and each item reaches 0, never below 0.

### R20 - Giving ration reduces stock
- R20-a: Given stock is 12 kg flour, 7 kg rice, 3 kg sugar, 3 litres oil, and 3 kg daal, when an eligible family of 4 members gets the Small package, then stock becomes 2 kg flour, 2 kg rice, 1 kg sugar, 1 litre oil, and 1 kg daal.
- R20-b: Given stock is 25 kg flour, 15 kg rice, 6 kg sugar, 6 litres oil, and 6 kg daal, when an eligible family of 5 members gets the Large package, then stock becomes 5 kg flour, 5 kg rice, 2 kg sugar, 2 litres oil, and 2 kg daal.

### R21 - Every ration gets a slip number
- R21-a: Given the desk has recorded 0 slips and an eligible family of 4 members gets the Small package with enough stock, when the distribution is completed, then exactly 1 slip exists for that ration and it has a non-empty slip number; the exact number format is an open question.

## 5. Edge cases
- A family of 20 members (the largest allowed family size) still gets only the Large package: 20 kg flour, 10 kg rice, 4 kg sugar, 4 litres oil, and 4 kg daal.
- Stock of exactly 0 kg after a correct distribution: the next eligible family is refused under R19 because 0 kg is not enough for a Small or Large package; nothing is saved.
- Two items short at the same time, for example rice 4 kg and oil 1 litre for a Large package that needs 10 kg rice and 4 litres oil: refuse the whole distribution with a clear message, change nothing, and confirm later whether the message must name both items.
- A stock arrival of 2.5 kg flour or -1 kg rice: refused under R12 with a clear message, nothing is saved, and stock stays unchanged.
- The same CNIC is presented twice on the same day after a successful ration: the second attempt is refused under R18, nothing is saved, and no second slip is created.
- A CNIC is unregistered and stock is also short: the brief does not say which refusal message must win, but both rules require a refusal with nothing saved; confirm the message order with the client.
- No low-stock limit has been confirmed: do not guess a warning threshold; record it as an open question and do not change stock.

## 6. Not included
- Monthly report rules R22-R26 (Feature 4 in the brief); this spec covers R11-R21 only.
- Editing or deleting a registered family.
- Giving ration to a family in **review** or **not eligible** status, or defining a supervisor step that changes that status.
- SMS or WhatsApp messages.
- Printing a slip (the brief lists printing as not included; the on-screen slip number is still required by R21).
- Removing, discarding, or correcting stock for damage or mistakes; the brief only says volunteers add stock and successful distribution reduces it.
- Custom package amounts or packages for family sizes outside the two stated sizes.
- Saving or showing real people's personal data; use only made-up names, CNICs, and phone numbers.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| What is the low-stock limit for each of the 5 items, and does "low" mean at or below the limit or strictly below it? | No client meeting has taken place yet. Provisional product-owner assumption for implementation (awaiting final client confirmation): low-stock limit is 5 for each item, and "low" means at or below 5 (`<= 5`). |
| Should the low warning appear only on the stock view, or also during distribution? If several items are low, should all be listed? | No client meeting has taken place yet. Open question. |
| Does "once a month" mean a calendar month or a rolling 30-day period? Which date and time zone are used? | No client meeting has taken place yet. Provisional product-owner assumption for implementation (awaiting final client confirmation): "once a month" means the same calendar month (`YYYY-MM`). Time zone remains open. |
| On the month boundary, is 2026-12-31 still the same month as 2026-12-05, and is 2027-01-01 a new month? | No client meeting has taken place yet. Provisional assumption: 2026-12-31 is the same calendar month as 2026-12-05; 2027-01-01 is a new month. Awaiting final client confirmation. |
| What exact slip number format should be used, and what number should the first slip have? | No client meeting has taken place yet. Open question. |
| Should a slip or any distribution screen show a masked CNIC only? | No client meeting has taken place yet. Open question. |
| What exact clear messages should be shown for each refusal (invalid stock, review, not eligible, unregistered CNIC, same month, not enough stock)? | No client meeting has taken place yet. Open question. |
| If a family is in **review**, how can a supervisor approve them later, since editing families is not included in this version? | No client meeting has taken place yet. Open question. |
| Can stock be removed or corrected when goods are damaged or an arrival was entered wrongly? | No client meeting has taken place yet. Open question. |
| When two or more rules fail at once (for example unregistered CNIC and short stock), which refusal message should be shown first? | No client meeting has taken place yet. Open question. |
| Should R22-R26 (monthly report) be added to this spec, or written as a separate later feature? | No client meeting has taken place yet. This draft is scoped to R11-R21; open question. |

## 8. Change log
- v1 (2026-12-15): first draft based on CLIENT-BRIEF.md rules R11-R21. No client meeting has taken place yet; open questions recorded instead of guessed answers.
- v2 (2026-12-15): recorded provisional product-owner assumptions for implementation (awaiting final client confirmation): R14 low-stock limit is 5 for each item and "low" means `<= 5`; R18 "once a month" means same calendar month (`YYYY-MM`). No client meeting held yet.
