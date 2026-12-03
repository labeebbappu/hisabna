# Record a payment, more than owed

![Record a payment, more than owed](74-SettleOverpay.png)

**Screen ID:** State of S-SET-02 Record a payment. **Flow:** Settle up

## Purpose
The user records a payment larger than the debt. Before saving, a dialog asks them to confirm, because the debt will flip direction.

## How you get here and where it goes
- From: Choose a debt, then Record a payment with the amount raised above the debt.
- To: Activity (Record anyway, or Record payment), Record a payment (Change amount), Balances (Not yet).

## Components
- **Top bar**: Back (to Choose a debt) and the title "Record a payment".
- **Payee header**: Sara's avatar, "You pay Sara", amount "QAR 63.34".
- **How did you pay?**: chips Fawran (selected), Bank transfer, Cash, Other.
- **Sara's payment details** card: "Fawran alias" sara.q and "IBAN" QA58 EXMP 0000 1234 5678 9012 3456 7, each with a Copy button.
- **Info card**: "Hisabna doesn't move money. Pay in your bank app, then record it here. Sara will be asked to confirm."
- **Record payment of QAR 63.34** (primary) and **Not yet** (ghost) buttons.
- **Dialog** over a scrim, title "Record anyway?", body "This is QAR 20.00 more than Sara owes. Record anyway? Sara will then owe you QAR 20.00.", buttons **Record anyway** and **Change amount**.

## Business logic
- Amount more than the debt: show the confirmation "This is QAR 20.00 more than Sara owes. Record anyway? Ali will then owe Sara QAR 20.00." [handbook S-SET-02, copy.md].
- After an overpayment the direction reverses by the excess (20.00) [T31].
- Amount less than the debt is a partial payment and the remaining is shown (100 of 193.33 leaves 93.33) [T30].
- Save writes a Payment entry (payment_method, payment_status), EntryShare and ActivityEvent; balances update at once [handbook S-SET-02].
- Recorded by the payer: the payee gets "Sara says she paid you QAR 143.34 by Fawran. Confirm?" [Received] [Not received]; recorded by the payee: Confirmed automatically [handbook S-SET-02, T32].
- Payee details come from PaymentDetails, shown only to members of the payee's groups when "Show to groups I'm in" is on, with Copy buttons; never to outsiders or guests before they join [PF-20].
- Must not move money, ask for card details, or say a payment was "sent"; the wording is always "recorded" [handbook S-SET-02, copy.md].
- Browser guests cannot record payments [spec §9].
- Worked numbers: the debt is QAR 43.34 (Choose a debt); 63.34 − 43.34 = 20.00, matching the dialog and button.

## Open points
- The dialog's first sentence is wrong for this case: You are the payer and Sara the payee, so it should say the amount is more than you owe Sara. The handbook template ("more than Sara owes ... Ali will then owe Sara") assumes Sara is the payer. The second sentence ("Sara will then owe you QAR 20.00") is correct.
- The handbook lists date, note, proof photo, bank name and "Open my bank app" on this screen; none are shown.
- The IBAN uses the fake bank code EXMP; Sara, sara.q and the amounts are placeholder data.
