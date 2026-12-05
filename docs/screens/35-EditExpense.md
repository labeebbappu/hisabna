# Edit expense (S-EXP-EDIT)

![Edit expense (S-EXP-EDIT)](35-EditExpense.png)

**Picture:** screenshot of the app on the iPhone simulator, 2026-12-05 (replaces the design-canvas mockup).

**Screen ID:** S-EXP-EDIT. **Flow:** Edit an expense.

## Purpose
Change any field of an existing expense. The screen previews how each person's balance will change before saving.

## How you get here and where it goes
- From: Expense detail (S-EXP-02), Edit.
- To: Expense detail on "Save changes" or close. If someone else changed a money field first, to Review conflicting edits.

## Components
- **Close button** and title "Edit expense".
- **Amount**: QAR 120 with the blinking cursor (scrolled up out of view in the picture).
- **Description field**: "Karak and chips".
- **Paid by**: You (selected), Other, Multiple, as on Add expense.
- **Split line**: "Split equally between everyone · 4 people"; preview "Noor 30.00 · Ali 30.00 · Fatima 30.00 · You 30.00".
- **"What will change" card**: each changed line struck through, then the new one: "You paid QAR 90.00 and owe QAR 30.00" → "You paid QAR 120.00 and owe QAR 30.00"; "Fatima is not in this expense" → "Fatima owes QAR 30.00".
- **Save changes**: primary button, on only when something changed.

## Business logic
- The form is the Add expense form, prefilled [handbook S-EXP-EDIT].
- Owner and Editor can edit; roles are Owner and Editor only in the MVP; the server returns 403 for forbidden actions [spec §9] [HANDOFF §3]. Lock mode (T23) is v1 [spec §9].
- Every edit splits equally between today's members (decided 2026-12-05). An expense split between only some people (here 3 of 4: Fatima joined later) is re-split to everyone when edited, and the card shows it before saving. The rescaling of unequal splits (T18) no longer applies.
- Same blocking messages as Add expense when split or payers are invalid [handbook S-EXP-EDIT].
- On save: version + 1, balances recomputed [handbook S-EXP-EDIT] [HANDOFF §3 invariant 7].
- A system change-log comment lists every changed field old → new [T19]; two edits within 60 s merge into one log entry and one notification [T20] [spec §7 rule 6].
- Conflicts (spec override): a stale write to a money field is rejected and the user reviews both versions; non-money fields merge automatically, logged, other author notified [spec §7 rule 4] [T39].
- The actor is never notified of their own change [T50].
- Worked numbers: old QAR 100.00 ÷ 3 = 33.33 / 33.33 / 33.34 (payer keeps 33.34); new QAR 120.00 ÷ 3 = 40.00 each. Correct [T09] [PF-02].

## Open points
- Caption says "Everyone in the group is notified"; the handbook notifies the people involved [handbook S-EXP-01]. Confirm the audience.
- Recurring "Only this one / This and future ones" is v1 and correctly not shown [HANDOFF §2].
- Paid by and Split are shown as static chips; it is not shown that they open the payer and split screens.
- Payment entries must not be raised above the original amount without the new-payment confirmation [handbook S-EXP-EDIT]; the payment edit case is not drawn.
