# Discard expense

> **Update 2026-12-05:** the built Add expense form has no split chip. Paid by is You / Other / Multiple, and every bill splits equally between everyone. See [06-AddExpense.md](06-AddExpense.md).

![Discard expense](76-DiscardExpense.png)

**Screen ID:** State of S-EXP-01. **Flow:** Add expense

## Purpose
When the user closes Add expense with unsaved input, a dialog asks whether to throw it away, so a typed expense is not lost by accident.

## How you get here and where it goes
- From: Add expense, tapping Close (or back) after typing.
- To: Group (Discard), Add expense (Keep editing).

## Components
- **Top bar**: Close and the title "Add expense".
- **Group name**: "Villa 14 flatmates".
- **Amount**: currency chip "QAR" and "100.00".
- **Description field**: "Karahi dinner".
- **Chips row 1**: Food, With everyone, Paid by You.
- **Chips row 2**: "Split equally · 3 people" (opens Split options), Today, "More details" (opens Add expense, more details).
- **Split preview**: "Sara 33.33 · Omar 33.33 · You 33.34".
- **Number pad** and **Save expense** button.
- **Dialog** over a scrim: title "Discard this expense?", body "What you typed won't be saved.", buttons **Discard** and **Keep editing**.

## Business logic
- Back with unsaved changes shows "Discard this expense?" with Discard / Keep editing [handbook S-EXP-01].
- Discard writes nothing; Keep editing returns to the form with the input intact.
- Form defaults: With = all, Paid by = You, Split = Equally, Date = Today [handbook S-EXP-01].
- Equal split: floor(total ÷ people); leftover units go to the payer if in the split [PF-02, HANDOFF §3].
- Worked numbers: QAR 100.00 = 10000 minor units ÷ 3 = 3333 each, leftover 1 unit to the payer (You): 33.33 / 33.33 / 33.34, total 100.00 [T09].
- Amount > 0, at most 9,999,999 major units, at most 2 decimals for QAR [handbook S-EXP-01].

## Open points
- The body line "What you typed won't be saved." is mockup copy; the handbook fixes only the title and the two buttons.
- The number pad shows digits and a decimal point only; the handbook's keypad has + − × ÷ and "=" for a calculator [handbook §10.7].
- Names and amounts are placeholder data.
