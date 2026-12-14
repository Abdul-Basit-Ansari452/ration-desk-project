# Spec: Families

- Feature: 01 Families
- Status: Draft
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
The welfare desk in Karachi needs to register families who ask for ration. Volunteers need a simple way to save correct family details, avoid duplicate registrations, and know whether a family is eligible, needs supervisor review, or is not eligible.

## 2. User stories
- As a volunteer, I want to register a family with their details, so that the desk has a clear record.
- As a volunteer, I want invalid or duplicate registrations to be refused with a clear message, so that wrong data is not saved.
- As a volunteer, I want to see a family's eligibility status and a masked CNIC, so that I can follow the rules and protect family privacy.

## 3. Rules
- R1: A family registration must include the name of the head of the family.
- R2: CNIC must match this format: 5 digits, dash, 7 digits, dash, 1 digit (example: `42101-1234567-1`).
- R3: Phone must be 11 digits and start with `03` (example: `03001234567`).
- R4: Area must be one of: Naya Nazimabad, Orangi, Korangi, Lyari, Malir.
- R5: Family members must be a whole number from 1 to 20.
- R6: Monthly income of the whole family must be a whole number of rupees.
- R7: The same CNIC cannot be registered twice.
- R8: Eligibility is decided by income per person (total monthly income divided by number of members):
  - up to Rs 8,000 per person: **eligible**
  - more than Rs 8,000 and up to Rs 12,000 per person: **review** (a supervisor must check; no ration yet)
  - more than Rs 12,000 per person: **not eligible**
- R9: Never show the full CNIC on the screen. Show it masked like `42101-*******-1`.
- R10: If something is wrong, save nothing and show a clear message.

## 4. Acceptance criteria
<!-- At least one for every rule. Use Given / When / Then with real numbers. Each one becomes a test. -->

### R1 - Head of family name is required
- R1-a: Given a volunteer enters name `""`, CNIC `42101-1234567-1`, phone `03001234567`, area `Lyari`, members `4`, and income `20000`, when they save the family, then the registration is refused with a clear message and nothing is saved.

### R2 - CNIC format
- R2-a: Given a volunteer enters name `Amina Bibi`, CNIC `42101-123456-1` (missing one digit before the last dash), phone `03001234567`, area `Lyari`, members `4`, and income `20000`, when they save the family, then the registration is refused with a clear message and nothing is saved.
- R2-b: Given a volunteer enters name `Amina Bibi`, CNIC `42101-1234567-1`, phone `03001234567`, area `Lyari`, members `4`, and income `20000`, when they save the family, then the family is saved.

### R3 - Phone format
- R3-a: Given a volunteer enters name `Amina Bibi`, CNIC `42101-1234567-1`, phone `0300123456` (10 digits), area `Lyari`, members `4`, and income `20000`, when they save the family, then the registration is refused with a clear message and nothing is saved.
- R3-b: Given a volunteer enters name `Amina Bibi`, CNIC `42101-1234567-1`, phone `04101234567` (11 digits but does not start with `03`), area `Lyari`, members `4`, and income `20000`, when they save the family, then the registration is refused with a clear message and nothing is saved.

### R4 - Allowed area
- R4-a: Given a volunteer enters name `Amina Bibi`, CNIC `42101-1234567-1`, phone `03001234567`, area `Saddar`, members `4`, and income `20000`, when they save the family, then the registration is refused with a clear message and nothing is saved.
- R4-b: Given a volunteer enters name `Amina Bibi`, CNIC `42101-1234567-1`, phone `03001234567`, area `Korangi`, members `4`, and income `20000`, when they save the family, then the family is saved.

### R5 - Members must be a whole number from 1 to 20 (limits)
- R5-a: Given a volunteer enters name `Amina Bibi`, CNIC `42101-1234567-1`, phone `03001234567`, area `Lyari`, members `0` (just below lower limit), and income `20000`, when they save the family, then the registration is refused with a clear message and nothing is saved.
- R5-b: Given a volunteer enters name `Amina Bibi`, CNIC `42101-1234567-1`, phone `03001234567`, area `Lyari`, members `1` (at lower limit), and income `20000`, when they save the family, then the family is saved.
- R5-c: Given a volunteer enters name `Amina Bibi`, CNIC `42101-1234567-1`, phone `03001234567`, area `Lyari`, members `20` (at upper limit), and income `20000`, when they save the family, then the family is saved.
- R5-d: Given a volunteer enters name `Amina Bibi`, CNIC `42101-1234567-1`, phone `03001234567`, area `Lyari`, members `21` (just above upper limit), and income `20000`, when they save the family, then the registration is refused with a clear message and nothing is saved.
- R5-e: Given a volunteer enters name `Amina Bibi`, CNIC `42101-1234567-1`, phone `03001234567`, area `Lyari`, members `2.5` (not a whole number), and income `20000`, when they save the family, then the registration is refused with a clear message and nothing is saved.

### R6 - Monthly income must be a whole number of rupees
- R6-a: Given a volunteer enters name `Amina Bibi`, CNIC `42101-1234567-1`, phone `03001234567`, area `Lyari`, members `4`, and income `20000.5` (not a whole number), when they save the family, then the registration is refused with a clear message and nothing is saved.
- R6-b: Given a volunteer enters name `Amina Bibi`, CNIC `42101-1234567-1`, phone `03001234567`, area `Lyari`, members `4`, and income `-1` (negative), when they save the family, then the registration is refused with a clear message and nothing is saved.

### R7 - Duplicate CNIC is not allowed
- R7-a: Given a family with CNIC `42101-1234567-1` is already saved, when a volunteer tries to register another family with the same CNIC `42101-1234567-1` and name `Farzana Begum`, phone `03009876543`, area `Malir`, members `3`, income `15000`, then the registration is refused with a clear message and nothing is saved.

### R8 - Eligibility by income per person (limits at 8,000 and 12,000)
- R8-a: Given a volunteer enters name `Amina Bibi`, CNIC `42101-1234567-1`, phone `03001234567`, area `Lyari`, members `4`, and income `31999` (income per person is Rs 7,999.75, just below 8,000), when they save the family, then the family is saved with status **eligible**.
- R8-b: Given a volunteer enters name `Amina Bibi`, CNIC `42101-1234567-1`, phone `03001234567`, area `Lyari`, members `4`, and income `32000` (income per person is Rs 8,000, at 8,000), when they save the family, then the family is saved with status **eligible**.
- R8-c: Given a volunteer enters name `Amina Bibi`, CNIC `42101-1234567-1`, phone `03001234567`, area `Lyari`, members `4`, and income `32001` (income per person is Rs 8,000.25, just above 8,000), when they save the family, then the family is saved with status **review**.
- R8-d: Given a volunteer enters name `Amina Bibi`, CNIC `42101-1234567-1`, phone `03001234567`, area `Lyari`, members `4`, and income `47999` (income per person is Rs 11,999.75, just below 12,000), when they save the family, then the family is saved with status **review**.
- R8-e: Given a volunteer enters name `Amina Bibi`, CNIC `42101-1234567-1`, phone `03001234567`, area `Lyari`, members `4`, and income `48000` (income per person is Rs 12,000, at 12,000), when they save the family, then the family is saved with status **review**.
- R8-f: Given a volunteer enters name `Amina Bibi`, CNIC `42101-1234567-1`, phone `03001234567`, area `Lyari`, members `4`, and income `48001` (income per person is Rs 12,000.25, just above 12,000), when they save the family, then the family is saved with status **not eligible**.

### R9 - CNIC is masked on screen
- R9-a: Given a family is saved with CNIC `42101-1234567-1`, when the family’s CNIC is shown on the screen, then it is shown as `42101-*******-1` and the full CNIC is not shown.

### R10 - Wrong input saves nothing and shows a clear message
- R10-a: Given no families are saved yet, when a volunteer tries to register a family with name `Amina Bibi`, CNIC `42101-123456-1` (invalid format), phone `03001234567`, area `Lyari`, members `4`, and income `20000`, then the registration is refused with a clear message and the number of saved families remains `0`.
- R10-b: Given a family with CNIC `42101-1234567-1` is already saved, when a volunteer tries to register another family with the same CNIC but an invalid phone `12345`, then the registration is refused with a clear message and the previously saved family record is unchanged and no second family is saved.

## 5. Edge cases
- CNIC with spaces or missing dashes (for example `4210112345671` or `42101 1234567 1`): treat as invalid format, refuse with a clear message, and save nothing (unless the client later confirms a different input rule).
- Phone number with spaces, dashes, or country code (for example `0300-1234567` or `+923001234567`): treat as invalid for this version, refuse with a clear message, and save nothing (unless the client later confirms accepted formats).
- Income is `0` rupees (a whole number): the brief does not explicitly allow or forbid it; this is an open question. If entered, the system must follow the confirmed rule and still save nothing when the input is considered invalid.
- Income-per-person result is a decimal near a boundary (for example income `25001` and members `3` gives `8333.67` per person): the brief does not specify rounding; the decision rule must be confirmed by the client.
- Name contains only spaces (for example `"   "`): treat as missing name, refuse with a clear message, and save nothing.
- Area text has different capitalization or extra spaces (for example `lyari` or ` Lyari `): matching rule is not specified; treat as unclear and confirm with the client.

## 6. Not included
- Editing or deleting a registered family.
- Supervisor approval workflow for families in **review** status (no way to change status after registration is defined in this feature).
- SMS or WhatsApp messages.
- Printing.
- Login, user accounts, or role/permission controls.
- Saving or showing real people's personal data.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Should the name of the head of family have any limits (minimum/maximum length) or allowed characters? Is a name with only spaces invalid? | No client meeting yet. Open question. |
| For CNIC input, should the system accept only the exact format `42101-1234567-1`? Should spaces be trimmed or rejected? | No client meeting yet. Open question. |
| For phone input, should the system accept only `03XXXXXXXXX` (11 digits, no spaces/dashes)? Should `+92...` be accepted or rejected? | No client meeting yet. Open question. |
| Is area matching case-sensitive? Should extra spaces be trimmed before matching? | No client meeting yet. Open question. |
| Is monthly income `0` allowed? Is there a maximum income value? | No client meeting yet. Open question. |
| When income per person is a decimal (for example `25001 / 3 = 8333.67`), should the system use the exact decimal value, round it, or truncate it? | No client meeting yet. Open question. |
| How should boundary decisions be applied when decimals are involved (for example exactly `8000.00` vs `8000.01`)? | No client meeting yet. Open question. |
| If a family is marked **review**, how can a supervisor approve them later (since editing families is not included in this version)? | No client meeting yet. Open question. |
| Should the duplicate CNIC check treat differently formatted values as the same CNIC (for example with/without spaces), or only exact matches? | No client meeting yet. Open question. |
| Where must the CNIC be masked (registration form, saved-family view, lists, reports, CSV, slips)? The brief states "Never show the full CNIC on the screen." | No client meeting yet. Open question. |
| What exact clear messages should be shown for each type of invalid input or duplicate? | No client meeting yet. Open question. |

## 8. Change log
- v1 (2026-12-15): first draft based on CLIENT-BRIEF.md (R1-R10). No client meeting has taken place yet; open questions recorded.
