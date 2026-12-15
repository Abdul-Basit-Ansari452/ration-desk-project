# Plan: Stock and distribution

- Spec: specs/02-stock-distribution/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Keep all stock and distribution rules inside the existing business-rules contract and do not change exported names, inputs, or outputs. Start with 5 items at 0, add whole-number arrivals, choose the Small or Large package by family size, then check every refusal before changing any saved data. A successful distribution reduces stock once, records one slip, and is saved so a reloaded desk continues from the same stock and history. Write one failing test for every acceptance criterion before its code; R14 and R18 tests use the spec's example numbers only as placeholders and stay blocked until the client answers the open questions.

For the UI, reuse the existing `RationDesk` contract from `lib/ration-desk.ts` (`createRationDesk`, `getData`, `addStock`, `getStock`, `getLowStockItems`, `distribute`, `maskCnic`) without changing any exported signature/contract. Keep business rules in `lib/`; `app/` only renders forms/lists, shows clear refusal/success messages, and persists the full desk data (`families`, `stock`, `distributions`) across reload. Any CNIC shown in the UI must be rendered with `maskCnic` (never full CNIC).

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `lib/ration-desk.ts` | changed (no contract/signature changes) | Holds R11-R21 rules; UI wiring reuses existing exports only. |
| `tests/02-stock-distribution.test.ts` | existing | Criterion-named tests for R11-R21; keep passing. |
| `app/desk-storage.ts` | new | Shared localStorage key + load/save helpers for full `DeskData` (`families`, `stock`, `distributions`) so reload restores everything. |
| `app/families-panel.tsx` | changed | Use shared desk/storage wiring; keep registered-family list showing masked CNICs only (`maskCnic`). |
| `app/stock-panel.tsx` | new | Stock UI (R11, R12, R14, R15): add-stock form, current 5-item stock view, low-stock warning when `getLowStockItems()` includes an item (`<= 5` provisional), clear refusal messages, no stock change on refusal. |
| `app/distribution-panel.tsx` | new | Distribution UI (R13, R16-R21): CNIC/date form, calls `distribute`, shows clear refusal/success messages, shows slip/package on success, masks any displayed CNIC, and never saves/changes state on refusal. |
| `app/page.tsx` | changed | Renders families, stock, and distribution panels together. |
| `app/globals.css` | changed if needed | Small layout/styles for the new panels only (no business rules). |
| `specs/02-stock-distribution/spec.md` | unchanged in this UI tasking step | Source of rules/criteria; already records provisional R14/R18 assumptions. |
| `specs/02-stock-distribution/tasks.md` | changed | Adds ordered UI wiring tasks (one at a time) plus final verification task. |

## 3. Data
Store the existing families, the 5 stock amounts, and one record per successful distribution. A new desk with no saved data starts with all stock at 0 and no distributions. Older saved data that has only families must still load, using 0 for stock and an empty distribution history.

Example saved shape (made-up data; the slip text is a placeholder because the format is an open question):

```text
{
  families: [
    {
      name: "Amina Bibi",
      cnic: "42101-1234567-1",
      phone: "03001234567",
      area: "Lyari",
      members: 4,
      income: 31999,
      status: "eligible"
    }
  ],
  stock: { flour: 12, rice: 7, sugar: 3, oil: 3, daal: 3 },
  distributions: [
    {
      cnic: "42101-1234567-1",
      date: "2026-12-05",
      slip: "TBD",
      package: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 }
    }
  ]
}
```

Full CNICs stay in saved data only. Every screen shows them masked with the existing masking rule.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `createRationDesk` | `saved?: DeskData` | `RationDesk` | R11, R15: restore valid saved stock and distributions, or start at 0 with none. |
| `addStock` | `item: string, quantity: number` | `Result` | R11, R12, R15: accept a known item and a whole number above 0; refuse without changing stock. |
| `getStock` | none | `Record<Item, number>` | R11, R15: return the 5 amounts and never a sixth item or a negative amount. |
| `getLowStockItems` | none | `Item[]` | R14: return low items after the client confirms the threshold; until then the named tests stay blocked. |
| `distribute` | `cnic: string, date: string` | `Result<{ slip: string; package: Record<Item, number> }>` | R13, R15-R21: check registration, status, month rule, package stock, then deduct stock and create one slip. |
| `getData` | none | `DeskData` | R11, R15, R19-R21: return families plus stock and distributions so reload continues correctly. |
| `getMonthlyReport` | `month: string` | `MonthlyReport` | Out of scope (R22-R26); keep the existing contract and do not implement here. |

## 5. Screens
- Stock view: one row per item (flour kg, rice kg, sugar kg, oil litres, daal kg) with the current amount and a low warning only after the threshold is confirmed (R11, R14).
- Add stock form: choose one of the 5 items and enter a whole number above 0; a refused entry shows a clear message and leaves stock unchanged (R12, R15).
- Distribution form: enter a CNIC and a date like `2026-12-14`; on success show the package amounts and slip number, and on refusal show a clear message with no stock or record change (R13, R16-R21).
- Saved-family list: keep the existing masked-CNIC display from Feature 1; never show a full CNIC on any new screen.
- No monthly report screen is added in this feature.

## 6. Test plan
One test per acceptance criterion. R14-a and R18-a/b/c are written with the spec's example numbers as placeholders only; they must not be made to pass by guessing a low-stock limit or a month definition. No test is skipped or marked `.only`.

| Test name | Checks criterion | Test file |
|---|---|---|
| R11-a: new desk has exactly 5 items all at 0 | R11-a | `tests/02-stock-distribution.test.ts` |
| R12-a: adding 0 is refused and flour stays 0 | R12-a | `tests/02-stock-distribution.test.ts` |
| R12-b: adding -1 is refused and flour stays 0 | R12-b | `tests/02-stock-distribution.test.ts` |
| R12-c: adding 1 is accepted and flour becomes 1 | R12-c | `tests/02-stock-distribution.test.ts` |
| R12-d: adding 2 is accepted and flour becomes 2 | R12-d | `tests/02-stock-distribution.test.ts` |
| R12-e: adding 0.5 is refused and flour stays 0 | R12-e | `tests/02-stock-distribution.test.ts` |
| R13-a: family of 3 gets the Small package | R13-a | `tests/02-stock-distribution.test.ts` |
| R13-b: family of 4 gets the Small package | R13-b | `tests/02-stock-distribution.test.ts` |
| R13-c: family of 5 gets the Large package | R13-c | `tests/02-stock-distribution.test.ts` |
| R13-d: family of 20 gets only the Large package | R13-d | `tests/02-stock-distribution.test.ts` |
| R14-a: low warning at, just below, and just above a confirmed limit (placeholder 5 kg) | R14-a | `tests/02-stock-distribution.test.ts` |
| R14-b: no low-stock limit is guessed while the question is open | R14-b | `tests/02-stock-distribution.test.ts` |
| R15-a: rice at 0 stays 0 after a refused Small package | R15-a | `tests/02-stock-distribution.test.ts` |
| R15-b: rice at 1 stays 1 when no ration is given | R15-b | `tests/02-stock-distribution.test.ts` |
| R16-a: income 31999 is eligible and gets Small | R16-a | `tests/02-stock-distribution.test.ts` |
| R16-b: income 32000 is eligible and gets Small | R16-b | `tests/02-stock-distribution.test.ts` |
| R16-c: income 32001 is review and is refused with nothing saved | R16-c | `tests/02-stock-distribution.test.ts` |
| R16-d: income 47999 is review and is refused with nothing saved | R16-d | `tests/02-stock-distribution.test.ts` |
| R16-e: income 48000 is review and is refused with nothing saved | R16-e | `tests/02-stock-distribution.test.ts` |
| R16-f: income 48001 is not eligible and is refused with nothing saved | R16-f | `tests/02-stock-distribution.test.ts` |
| R17-a: unregistered CNIC is refused with nothing saved | R17-a | `tests/02-stock-distribution.test.ts` |
| R18-a: same calendar month is refused with nothing saved (placeholder) | R18-a | `tests/02-stock-distribution.test.ts` |
| R18-b: next calendar month is allowed (placeholder) | R18-b | `tests/02-stock-distribution.test.ts` |
| R18-c: rolling 30 days refuses days 29 and 30 and allows day 31 (placeholder) | R18-c | `tests/02-stock-distribution.test.ts` |
| R19-a: exact Small stock succeeds | R19-a | `tests/02-stock-distribution.test.ts` |
| R19-b: flour 9 refuses the whole Small package and changes nothing | R19-b | `tests/02-stock-distribution.test.ts` |
| R19-c: flour 11 succeeds and leaves 1 kg | R19-c | `tests/02-stock-distribution.test.ts` |
| R19-d: oil 3 refuses the whole Large package and changes nothing | R19-d | `tests/02-stock-distribution.test.ts` |
| R19-e: exact Large stock succeeds and reaches 0, never below | R19-e | `tests/02-stock-distribution.test.ts` |
| R20-a: Small package reduces stock to 2, 2, 1, 1, 1 | R20-a | `tests/02-stock-distribution.test.ts` |
| R20-b: Large package reduces stock to 5, 5, 2, 2, 2 | R20-b | `tests/02-stock-distribution.test.ts` |
| R21-a: first ration creates exactly 1 slip with a non-empty number | R21-a | `tests/02-stock-distribution.test.ts` |

## 7. Risks
- The low-stock threshold and the meaning of "once a month" are open questions. Write their tests but do not implement a guessed value; ask the client and update the spec before the blocked code task.
- A refusal could partially change stock or save a slip. Check all rules first, then make one change only on success, and assert stock, slips, and family records are unchanged in every refusal test.
- Saved data from Feature 1 contains only families. Restore missing stock as 0 and missing distributions as none so older saved data still opens.
- A successful distribution could give the wrong package at the 4/5 member boundary. Keep the package choice in one small rule and test both sides of the boundary.
- Dates could be parsed differently. Use the exact `YYYY-MM-DD` string from the test and confirm the time-zone rule with the client.
- Slip uniqueness and format are not specified. Ensure exactly one non-empty slip per ration now, and change the format only after the client answers.
- A new screen could show a full CNIC. Reuse the existing masking rule and check the rendered text in the UI work.
