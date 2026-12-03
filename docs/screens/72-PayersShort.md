# Paid by: amounts short

![Paid by: amounts short](72-PayersShort.png)

**Screen ID:** State of S-EXP-SPLIT (multiple payers; the handbook places "Paid by" under S-EXP-01). **Flow:** Add expense

## Purpose
Shows the Paid by screen with several payers when what they paid does not reach the expense total, so the expense cannot be saved yet.

## How you get here and where it goes
- From: Add expense ("Paid by" chip), then "Multiple people".
- To: Add expense (Back; Done once the amounts match).

## Components
- **Top bar**: Back and the title "Paid by".
- **Mode chips**: One person, Multiple people (selected).
- **Help card**: "Enter what each person paid. The amounts must add up to QAR 100.00."
- **Who paid**: one row per member with a tick box and an amount field: You 60.00, Sara 10.00, Omar 0.00 (greyed, not ticked).
- **Rounding note** card: "With an uneven split, the extra unit goes to the person who paid the most."
- **Error line** (alert): "You are QAR 30.00 short."
- **Live footer**: "QAR 70.00 of QAR 100.00 — QAR 30.00 left".
- **Done** button, disabled.

## Business logic
- Paid by is one member, or Multiple with per-person amounts and a live "left" figure [handbook S-EXP-01].
- Paid amounts must equal the total; otherwise save is blocked with the exact difference, e.g. "You are QAR 50.00 short." for 250 of 300 [T12, handbook S-EXP-01].
- An entry is accepted only if Σpaid = Σowed = total [spec §7.1, HANDOFF §3 invariant 1].
- When several people paid, the rounding remainder goes to the largest payer, ties by member order [spec §7.2].
- Amounts are integer minor units; 2 decimals for QAR [HANDOFF §3].
- Worked numbers: 60.00 + 10.00 + 0.00 = 70.00; 100.00 − 70.00 = 30.00, matching "You are QAR 30.00 short." and the footer.

## Open points
- The handbook draws Paid by inside S-EXP-01; screens.md files it under S-EXP-SPLIT. Pick one ID for routes and tickets.
- "You are QAR 30.00 short." uses "You" for the whole group of payers, as in the handbook (T12); the wording may read oddly when the user is not a payer.
- Names and amounts are placeholder data.
