# Plan: Families

- Spec: specs/01-families/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Build Feature 1 (R1-R10) inside the existing `lib/ration-desk.ts` contract only. Write Vitest tests first for every acceptance criterion (R1-a to R10-b), then implement `maskCnic` and the Families behavior in `createRationDesk` (`registerFamily`, `getFamily`, and saved data handling needed by the contract). Keep all logic pure in `lib/`, return result objects/errors as defined by the contract, and do not guess answers for open questions in the spec.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `lib/ration-desk.ts` | changed | Implements Families rules (R1-R10) inside the existing contract: `maskCnic`, `createRationDesk`, `registerFamily`, and `getFamily`. |
| `tests/01-families.test.ts` | new | Tests for every acceptance criterion (R1-a to R10-b) for Feature 1 Families. |
| `specs/01-families/tasks.md` | changed | Task checklist for implementing this plan one small step at a time. |

## 3. Data
<!-- What do we store? Show its shape with one example. -->
Store only the data needed for Feature 1 in the desk's saved data (shape is internal, but must round-trip through `getData()` and `createRationDesk(saved?)`).

Example (conceptual):
```ts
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
  ]
}
```

Notes:
- Full CNIC may be stored internally for lookup/duplicate checks, but any screen display must use masked CNIC (R9).
- No UI/storage code goes in `lib/ration-desk.ts`; the page/app is responsible for persisting `getData()` if needed.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `maskCnic(cnic)` | CNIC string | Masked CNIC string like `42101-*******-1` | R9 |
| `createRationDesk(saved?)` | Optional saved desk data | `RationDesk` object with its own data | Contract; supports continuing from saved data; desks do not share data |
| `registerFamily(input)` | `FamilyInput` (`name`, `cnic`, `phone`, `area`, `members`, `income`) | `Result<{ status: Status }>` (`ok: true` with status, or `ok: false` with clear error) | R1, R2, R3, R4, R5, R6, R7, R8, R10 |
| `getFamily(cnic)` | CNIC string | `Family | undefined` | Supports checking saved/registered families; used by tests for R7/R10 scenarios |
| `getData()` | none | `DeskData` | Contract; returns saved state so a new desk can continue from it |

## 5. Screens
<!-- What does the user see and click? -->
Feature 1 UI is not implemented in this plan's code tasks except through the `lib` contract, but the intended screen behavior is:
- A "Register Family" form with fields: head of family name, CNIC, phone, area, members, monthly income, and a Save/Register button.
- On success, the user sees a clear success state and the family's status (eligible/review/not eligible).
- On failure, the user sees a clear error message and no family is added.
- When family CNIC is shown on screen, it appears masked (for example `42101-*******-1`), never full.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R1-a refuses empty head-of-family name and saves nothing | R1-a | `tests/01-families.test.ts` |
| R2-a refuses CNIC with wrong format and saves nothing | R2-a | `tests/01-families.test.ts` |
| R2-b accepts CNIC in valid format | R2-b | `tests/01-families.test.ts` |
| R3-a refuses phone with 10 digits and saves nothing | R3-a | `tests/01-families.test.ts` |
| R3-b refuses 11-digit phone that does not start with 03 and saves nothing | R3-b | `tests/01-families.test.ts` |
| R4-a refuses area outside allowed list and saves nothing | R4-a | `tests/01-families.test.ts` |
| R4-b accepts an allowed area | R4-b | `tests/01-families.test.ts` |
| R5-a refuses members 0 (just below lower limit) and saves nothing | R5-a | `tests/01-families.test.ts` |
| R5-b accepts members 1 (lower limit) | R5-b | `tests/01-families.test.ts` |
| R5-c accepts members 20 (upper limit) | R5-c | `tests/01-families.test.ts` |
| R5-d refuses members 21 (just above upper limit) and saves nothing | R5-d | `tests/01-families.test.ts` |
| R5-e refuses non-whole members value 2.5 and saves nothing | R5-e | `tests/01-families.test.ts` |
| R6-a refuses non-whole monthly income and saves nothing | R6-a | `tests/01-families.test.ts` |
| R6-b refuses negative monthly income and saves nothing | R6-b | `tests/01-families.test.ts` |
| R7-a refuses duplicate CNIC and saves nothing | R7-a | `tests/01-families.test.ts` |
| R8-a marks family eligible when income per person is just below 8000 | R8-a | `tests/01-families.test.ts` |
| R8-b marks family eligible when income per person is exactly 8000 | R8-b | `tests/01-families.test.ts` |
| R8-c marks family review when income per person is just above 8000 | R8-c | `tests/01-families.test.ts` |
| R8-d marks family review when income per person is just below 12000 | R8-d | `tests/01-families.test.ts` |
| R8-e marks family review when income per person is exactly 12000 | R8-e | `tests/01-families.test.ts` |
| R8-f marks family not eligible when income per person is just above 12000 | R8-f | `tests/01-families.test.ts` |
| R9-a masks CNIC as 42101-*******-1 | R9-a | `tests/01-families.test.ts` |
| R10-a refuses invalid input with clear message and saves nothing (empty desk) | R10-a | `tests/01-families.test.ts` |
| R10-b refuses invalid duplicate-attempt scenario with clear message and keeps existing record unchanged | R10-b | `tests/01-families.test.ts` |

## 7. Risks
- "Clear message" text is not specified in the brief/spec; tests should check that a clear non-empty error message is returned without inventing exact wording.
- CNIC/phone/area normalization (spaces, casing, trimming) is not specified; tests and code must follow only the spec/brief and leave open questions unresolved.
- Income-per-person decimals and boundary handling are partially unspecified for unusual decimal cases; R8 tests use whole-number inputs that produce clear decimal/whole results.
- `DeskData` shape is `unknown` in the contract; implementation must still preserve data correctly through `getData()`/`createRationDesk(saved?)`.
- Existing contract includes later-feature methods; Feature 1 implementation must not break exported names/inputs/outputs.
