# Settle: cash

![Settle: cash](63-SettleCash.png)

**Screen ID:** State of S-SET-02 (method Cash). **Flow:** Settle up.

## Purpose
The user records a cash payment they made in person. No bank details are needed; the payee is asked to confirm.

## How you get here and where it goes
- From: Record a payment, choosing the Cash method chip (also from Settle: bank transfer).
- To: Activity ("Record cash payment"); Balances ("Not yet"); Record a payment (back arrow, Fawran chip); Settle: bank transfer (Bank transfer chip).

## Components
- **Top bar:** back arrow to Record a payment, title "Record a payment".
- **Summary:** avatar "S", "You pay Sara", QAR 43.34.
- **Label:** "How did you pay?"
- **Method chips:** Fawran, Bank transfer, Cash (selected), Other.
- **Instruction card:** "Hand over the cash", "Give Sara QAR 43.34 in person, then record it here."
- **Info card:** "Sara will be asked to confirm she received it. No bank details are needed for cash."
- **Primary button "Record cash payment":** saves the payment and opens Activity.
- **Ghost button "Not yet":** returns to Balances.

## Business logic
- Method chips: Cash / Fawran / Bank transfer / Other. [handbook S-SET-02]
- Saving writes a payment Entry with `payment_method` and `payment_status`, plus EntryShare rows; balances update at once. [handbook S-SET-02]
- Recorded by the payer: the payee gets a confirm request in the form "Sara says she paid you QAR 143.34 by Fawran. Confirm?" [Received] [Not received]; here Sara would be asked about Khalid's QAR 43.34 cash payment. Received sets status Confirmed. Recorded by the payee: Confirmed automatically. [S-SET-02, T32, copy.md]
- Not received: per the spec, the payee or an Owner can void the payment; it stays in the log. [spec §9, screens.md overrides]
- Wording is always "recorded", never "sent"; the app never moves money. [copy.md, handbook S-SET-02]
- Browser guests cannot record payments. [spec §9]
- Amount 43.34 is the simplified debt from you to Sara in Villa 14 flatmates (see Balance with a person).

## Open points
- The handbook also lists date, note, proof photo and an editable amount on this screen; the cash variant does not show them.
- The handbook example message reads "by Fawran"; the cash wording of the confirm request is inferred.
- The "Other" chip has no drawn state.
- Names and amounts are placeholder data.
