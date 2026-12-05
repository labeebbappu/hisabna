# Add expense, two payers

![Add expense, two payers](87-AddExpenseTwoPayers.png)

**Picture:** screenshot of the app on the iPhone simulator, 2026-12-05.

**Screen ID:** State of S-EXP-01. **Flow:** Add an expense

## Purpose
Shows the form after "Who paid?" with more than one payer: one bill of 200, you paid 50 and Noor paid 150.

## How you get here and where it goes
- From: Paid by: multiple payers (Done or Back).
- To: Group via Save expense; **Multiple** opens the amounts again; **You** or **Other** go back to one payer and drop the amounts.

## Components
- **Paid by**: You, Other, and **2 people** (selected).
- **Split line**: "Split equally between everyone · 4 people"; preview "Noor 50.00 · Ali 50.00 · Fatima 50.00 · You 50.00".
- **Save expense** (primary), enabled.

## Business logic
- Saved shares: You paid 50.00 and owe 50.00; Noor paid 150.00 and owes 50.00; Ali and Fatima owe 50.00 each. Σpaid = Σowed = 200.00.
- The button counts only people with an amount above zero; a ticked person left at 0 is not counted.
