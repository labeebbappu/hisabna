# Balance with a person

![Balance with a person](60-PersonBalance.png)

**Screen ID:** Not a handbook screen (from the design spec; replaces S-FRD-02 Friend detail for the MVP, within one group). **Flow:** Balances.

## Purpose
Shows what the user owes one person (or is owed) in a group, with the shared expenses behind it, and a shortcut to settle up.

## How you get here and where it goes
- From: Balances (tapping a person).
- To: Record a payment ("Settle up"); Balances (back arrow).

## Components
- **Top bar:** back arrow to Balances, title "Sara".
- **Summary:** avatar "S", "In Villa 14 flatmates, you owe Sara", amount QAR 43.34 (owe colour).
- **Primary button "Settle up":** opens Record a payment.
- **"Shared expenses" list:** description, who paid and the total, and your effect:
  - Kahramaa bill: Sara paid QAR 240.00; QAR 80.00 (you owe)
  - Groceries: Omar paid QAR 90.00; QAR 30.00 (you owe)
  - Karahi dinner: You paid QAR 100.00; QAR 33.33 (owed to you)
- **Note card:** "Debts are simplified in this group, so what you pay Sara (QAR 43.34) can differ from the total of the lines above."

## Business logic
- Net per member = sum of (paid minus owed) over non-deleted entries, per currency; balances are computed, never stored. [handbook S-BAL-01, HANDOFF §3]
- Simplify debts: greedy match of largest debtor with largest creditor, ties by join order, at most n-1 payments; no member's net changes. Groups only. [PF-01, HANDOFF §3, T28]
- Equal split: floor(total / people); the leftover goes to the payer if in the split. QAR 100.00 / 3 = 33.33 / 33.33 / 33.34. [PF-02, T09]
- Worked numbers (3 members: You, Sara, Omar; equal splits): Kahramaa 240.00 / 3 = 80.00 each; Groceries 90.00 / 3 = 30.00 each; Karahi 100.00 / 3 gives you (payer) 33.34, Sara and Omar 33.33. Nets: You 100.00 - 143.34 = -43.34; Sara 240.00 - 143.33 = +96.67; Omar 90.00 - 143.33 = -53.33; sum 0. Simplified: you pay Sara 43.34, Omar pays Sara 53.33. The 43.34 shown agrees.
- The line total (-80.00 - 30.00 + 33.33 = -76.67) differs from 43.34 because Groceries was paid by Omar and debts are simplified; the note card explains this. [HANDOFF §6.8]
- Settle up opens Record a payment prefilled. [handbook S-BAL-01]

## Open points
- Friends (S-FRD-01..03) is not in the MVP [spec §9]; this screen is the in-group substitute. Its rules are taken from S-BAL-01 and PF-01.
- Listing Groceries (paid by Omar) as a shared expense "with Sara" may confuse; decide which entries belong on this list.
- The handbook's Remind action is not shown (reminders are v1).
- Names and amounts are placeholder data.
