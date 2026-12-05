# Paid by: multiple payers

![Paid by: multiple payers](34-Payers.png)

**Picture:** screenshot of the app on the iPhone simulator, 2026-12-05 (replaces the design-canvas mockup).

**Screen ID:** Part of S-EXP-01, "Paid by: Multiple". **Flow:** Add an expense.

## Purpose
When more than one person paid, the user enters how much each person paid. The amounts must add up to the expense total.

## How you get here and where it goes
- From: Add expense (S-EXP-01), the **Multiple** button. The person who was paying starts with the whole amount.
- To: Add expense (Done, or Back). The form then shows "2 people" selected. If only one person ends up paying the whole amount, the form shows **You** or their name instead. Back with amounts that don't add up keeps Multiple and the form shows the error. When the amounts are short, see Paid by: amounts short.

## Components
- **Back button** and title "Who paid?".
- **Help card**: "Enter what each person paid. The amounts must add up to QAR 200.00."
- **Payer rows**: checkbox, avatar, name and amount: You 50 (ticked), Noor 150 (ticked), Ali and Fatima 0.00 (not ticked, muted).
- **Rounding note** (only when the total doesn't divide evenly): "… doesn't divide evenly by 4. The extra … goes to the person who paid the most."
- **Footer**: "Payments add up to the total" QAR 200.00.
- **Done**: primary button, back to Add expense.

## Business logic
- Paid amounts must equal the total; otherwise save is blocked with the exact difference, e.g. "You are QAR 50.00 short." for 250 of 300 [T12] [handbook S-EXP-01].
- The live line shows what is left, e.g. "QAR 50.00 left" [handbook S-EXP-01].
- With several payers the rounding remainder goes to the largest payer, ties by member order [spec §7 rule 2]. The note matches the spec.
- An expense must involve at least 2 different people; one paid only for themselves is rejected: "This expense only involves Ali, so it doesn't change any balance." [T17] [handbook S-EXP-01].
- Amount, paid_by, split method, split input and shares merge as one unit and are revalidated after every merge [spec §7 rule 3].
- Accepted only if Σpaid = Σowed = total [spec §7 rule 1].
- Worked numbers: 50.00 + 150.00 + 0.00 + 0.00 = 200.00; each of the 4 owes 50.00, so Noor is owed 100.00 net and You 0.00. Correct.

## Open points
- The handbook rounding rule sends leftovers to "the payer" [PF-02]; the spec's "largest payer" wins [spec §7 rule 2]. The Percent tab's note still says "the person who paid".
- The One person / Multiple people chips of the mockup are gone: the form's You / Other / Multiple buttons choose the mode (2026-12-05).
