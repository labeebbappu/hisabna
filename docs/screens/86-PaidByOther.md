# Paid by: Other

![Paid by: Other](86-PaidByOther.png)

**Picture:** screenshot of the app on the iPhone simulator, 2026-12-05.

**Screen ID:** State of S-EXP-01 (Add expense) and S-EXP-EDIT. **Flow:** Add or edit an expense

## Purpose
Record a bill that one other member paid, for example a friend paid and you are writing it down.

## How you get here and where it goes
- From: Add expense or Edit expense, the **Other** button.
- To: back to the form with that person as the payer; the Other button then shows their name ("Noor"), selected.
- Cancel (or tapping outside): back to the form, nothing changed.

## Components
- **Sheet title**: "Who paid?".
- **One row per other member**, in join order: Noor, Ali, Fatima. You are not listed (use the You button).
- **Cancel**.

## Business logic
- Picking a person sets "paid by" to that person for the whole amount; the split stays equal between everyone.
- Pressing **You** afterwards switches back to you as the payer.
- In a group of one, the Other button is greyed out.
