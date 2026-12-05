# Edit expense, shares rescaled

> **Removed 2026-12-05:** every bill splits equally between everyone in the group, so the app has no split choices. Kept for reference.

![Edit expense, shares rescaled](73-EditRescaled.png)

**Screen ID:** State of S-EXP-EDIT. **Flow:** Edit expense

## Purpose
When the user changes the amount of an expense that has an unequal split, the app rescales the shares instead of blocking the edit, and asks the user to check them before saving.

## How you get here and where it goes
- From: Expense detail (Edit).
- To: Expense detail (Save changes, or Close).

## Components
- **Top bar**: Close and the title "Edit expense".
- **Amount field**: "QAR 120.00".
- **Status banner**: "Shares were rescaled to the new total. Check them before saving."
- **Paid by chip** ("You") and **Split chip** ("Exact amounts").
- **Each person's share** card: old value greyed next to the new one: You 40.00 → 48.00, Sara 35.00 → 42.00, Omar 25.00 → 30.00; Total QAR 120.00.
- **Caption**: "Percent and shares stay as they are. Exact amounts are scaled by the same ratio."
- **Save changes** (primary button).

## Business logic
- Amount change on an unequal split: exact amounts are scaled by the same ratio; percentages and shares are unchanged; a banner asks the user to check [handbook S-EXP-EDIT].
- Banner copy is fixed: "Shares were rescaled to the new total. Check them before saving." [copy.md, T18].
- Save is allowed after rescaling [T18].
- Split and payers must still be valid, with the same blocking messages as Add [handbook S-EXP-EDIT].
- Amount, paid_by, split_method, split_input and shares are one unit in sync merges and are revalidated after every merge [spec §7.3].
- A stale write to any money field is rejected by the server and the user reviews both versions (see Review conflicting edits) [spec §7.4].
- Save: version + 1, balances recomputed [handbook S-EXP-EDIT, HANDOFF §3 invariant 7].
- A system change-log comment "Sara edited this expense:" lists every changed field old → new; it cannot be edited or deleted [handbook S-EXP-EDIT, T19].
- Two edits within 60 s by the same person become one log entry and one notification [T20].
- Worked numbers: 100.00 → 120.00 is a ratio of 1.2; 40.00 → 48.00, 35.00 → 42.00, 25.00 → 30.00; 48 + 42 + 30 = 120.00. Correct, no remainder.

## Open points
- The handbook says a same-field conflict is won by the later arrival (T39); the spec overrides this with server rejection and user review [spec §7.4, screens.md].
- The handbook does not say how a scaled exact split that does not divide evenly is rounded (where the leftover unit goes); this example avoids it.
- Recurring "Only this one / This and future ones" is v1 and not shown [HANDOFF §2].
- Lock mode ("Only Ali or an Owner can change this.") is v1 and not shown [spec §9].
- Names and amounts are placeholder data.
