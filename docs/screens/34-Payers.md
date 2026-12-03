# Paid by: multiple payers

![Paid by: multiple payers](34-Payers.png)

**Screen ID:** Part of S-EXP-SPLIT / S-EXP-01 "Paid by: Multiple". **Flow:** Add an expense.

## Purpose
When more than one person paid, the user enters how much each person paid. The amounts must add up to the expense total.

## How you get here and where it goes
- From: Add expense (S-EXP-01), "Paid by" chip.
- To: Add expense (Done or back). When the amounts are short, see Paid by: amounts short.

## Components
- **Back button** and title "Paid by".
- **Mode chips**: "One person", "Multiple people" (selected).
- **Help card**: "Enter what each person paid. The amounts must add up to QAR 100.00."
- **Section**: "Who paid".
- **Payer rows**: checkbox, avatar, name and amount: You 60.00 (ticked), Sara 40.00 (ticked), Omar 0.00 (not ticked, muted).
- **Rounding note**: "With an uneven split, the extra unit goes to the person who paid the most."
- **Footer**: "Payments add up to the total" QAR 100.00.
- **Done**: primary button, back to Add expense.

## Business logic
- Paid amounts must equal the total; otherwise save is blocked with the exact difference, e.g. "You are QAR 50.00 short." for 250 of 300 [T12] [handbook S-EXP-01].
- The live line shows what is left, e.g. "QAR 50.00 left" [handbook S-EXP-01].
- With several payers the rounding remainder goes to the largest payer, ties by member order [spec §7 rule 2]. The note matches the spec.
- An expense must involve at least 2 different people; one paid only for themselves is rejected: "This expense only involves Ali, so it doesn't change any balance." [T17] [handbook S-EXP-01].
- Amount, paid_by, split method, split input and shares merge as one unit and are revalidated after every merge [spec §7 rule 3].
- Accepted only if Σpaid = Σowed = total [spec §7 rule 1].
- Worked numbers: 60.00 + 40.00 + 0.00 = 100.00. Correct.

## Open points
- The handbook rounding rule sends leftovers to "the payer" [PF-02]; the spec's "largest payer" wins [spec §7 rule 2]. The Percent tab's note still says "the person who paid".
- screens.md files this under S-EXP-SPLIT; the handbook places multiple payers in Add expense's Paid by step. No functional impact.
