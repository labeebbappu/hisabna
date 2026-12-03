# Settle: part payment

![Settle: part payment](65-SettlePartial.png)

**Screen ID:** State of S-SET-02 (amount less than the debt). **Flow:** Settle up.

## Purpose
The user records paying only part of what they owe. The screen shows what they paid now and what is still owed.

## How you get here and where it goes
- From: Record a payment (back arrow target), when the amount is changed to less than the debt.
- To: Activity ("Record QAR 20.00"); Record a payment (back arrow).

## Components
- **Top bar:** back arrow to Record a payment, title "Part payment".
- **Prompt:** avatar "S", "You owe Sara QAR 43.34. How much did you pay?"
- **Amount display:** "QAR 20.00".
- **Quick chips:** "Full 43.34", "Half 21.67" (selected), "Other".
- **Summary card:** "You paid now" QAR 20.00; "Still owed to Sara" QAR 23.34 (owe colour).
- **Note card:** "The rest stays on your balance until you pay it. You can record another payment any time."
- **Number pad:** 1-9, ".", 0, delete.
- **Primary button "Record QAR 20.00":** saves and opens Activity.

## Business logic
- Amount defaults to the full debt and is editable; less than the debt is a partial payment with the remainder shown. [handbook S-SET-02]
- Handbook example: 100.00 of 193.33 leaves 93.33. [T30]
- More than the debt asks "This is QAR 20.00 more than Sara owes. Record anyway? ..." and the direction then reverses. [T31, copy.md]
- Amounts are integer minor units; QAR allows 2 decimals, so a 3rd decimal is refused. [HANDOFF §3, handbook S-EXP-01]
- Worked numbers: 43.34 - 20.00 = 23.34 still owed, which agrees. Half of 43.34 is 21.67 exactly (4334 / 2 = 2167 minor units).
- Payer-recorded payments go to the payee to confirm; browser guests cannot record payments. [T32, spec §9]
- Wording is "recorded", never "sent". [copy.md]

## Open points
- The "Half 21.67" chip is selected but the amount is QAR 20.00; it should be "Other" when the user types a custom amount.
- Half of an odd number of minor units (for example 43.35) needs a rounding rule; none is given in the sources.
- The payment method chips and payee details are not shown on this variant.
- No link reaches this screen in the mockups.
