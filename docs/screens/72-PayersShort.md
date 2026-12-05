# Paid by: amounts short

![Paid by: amounts short](72-PayersShort.png)

**Picture:** screenshot of the app on the iPhone simulator, 2026-12-05 (replaces the design-canvas mockup).

**Screen ID:** State of S-EXP-01, "Paid by: Multiple". **Flow:** Add expense

## Purpose
Shows the Paid by screen with several payers when what they paid does not reach the expense total, so the expense cannot be saved yet.

## How you get here and where it goes
- From: Add expense, the **Multiple** button.
- To: Add expense (Back keeps Multiple and shows the same error on the form; Done once the amounts match).

## Components
- **Top bar**: Back and the title "Who paid?".
- **Help card**: "Enter what each person paid. The amounts must add up to QAR 200.00."
- **Payer rows**: tick box, avatar, name and amount field: You 50, Noor 100, Ali and Fatima 0.00 (greyed, not ticked).
- **Error line** (alert): "You are QAR 50.00 short."
- **Live footer**: "QAR 150.00 of QAR 200.00 — QAR 50.00 left".
- **Done** button, disabled.

## Business logic
- Paid by is one member, or Multiple with per-person amounts and a live "left" figure [handbook S-EXP-01].
- Paid amounts must equal the total; otherwise save is blocked with the exact difference, e.g. "You are QAR 50.00 short." for 250 of 300 [T12, handbook S-EXP-01].
- An entry is accepted only if Σpaid = Σowed = total [spec §7.1, HANDOFF §3 invariant 1].
- When several people paid, the rounding remainder goes to the largest payer, ties by member order [spec §7.2].
- Amounts are integer minor units; 2 decimals for QAR [HANDOFF §3].
- Worked numbers: 50.00 + 100.00 = 150.00; 200.00 − 150.00 = 50.00, matching "You are QAR 50.00 short." and the footer.

## Open points
- The handbook draws Paid by inside S-EXP-01; screens.md files it under S-EXP-SPLIT. Pick one ID for routes and tickets.
- "You are QAR 30.00 short." uses "You" for the whole group of payers, as in the handbook (T12); the wording may read oddly when the user is not a payer.
- Names and amounts are placeholder data.
