# Record a payment (S-SET-02)

![Record a payment (S-SET-02)](09-Settle.png)

**Picture:** screenshot of the app on the iPhone simulator, 2026-12-05 (replaces the design-canvas mockup).

**Screen ID:** S-SET-02 (Record a payment). **Flow:** Settle up

## Purpose
Record a repayment made outside the app (Fawran, bank, cash), with the payee's payment details one tap away. The payee is then asked to confirm.

## How you get here and where it goes
- From: Choose a debt (S-SET-01), Balances (S-BAL-01) via Settle up.
- To: Activity (S-ACT-01) via "Record payment of QAR 43.34".
- To: Balances via "Not yet".
- Back: Choose a debt.
- Variants: Settle: cash, Settle: bank transfer, Settle: part payment, Record a payment, more than owed.

## Components
- **Top bar**: back, title "Record a payment".
- **Header**: Noor's avatar, "Noor pays you", amount QAR 30.00 with a blinking cursor after the digits (the amount is typed on the number pad; solid when Reduce motion is on).
- **Method chips**: label "How was it paid?" ("How did you pay?" when you pay); Fawran (selected), Bank transfer, Cash, Other.
- **Info card** (scrolls under the pad): "Hisabna doesn't move money. Pay in your bank app, then record it here."
- **Number pad**, **Record payment of QAR 30.00** (primary) and **Not yet** (outline).
- Not built yet (from the mockup): the payee's payment details card with Copy buttons, and "Sara will be asked to confirm".

## Business logic
- The form shows payer and payee (both tappable), amount (full debt, editable), currency, date, method Cash / Fawran / Bank transfer / Other, note and proof photo [handbook S-SET-02].
- Payee panel: Fawran alias or mobile, IBAN, bank name, each with Copy, and "Open my bank app" [handbook S-SET-02].
- Payment details show only if the payee turned on "Show to groups I'm in", and only to members of their groups, never to guests before they join [PF-20].
- Partial payment: remaining shown; 100 of 193.33 leaves 93.33 (T30) [T30].
- Overpayment: "This is QAR 20.00 more than Sara owes. Record anyway? Ali will then owe Sara QAR 20.00." (T31) [handbook S-SET-02, copy.md].
- Saving writes a Payment entry; balances update immediately [handbook S-SET-02].
- Recorded by the payee: Confirmed automatically. Recorded by the payer: the payee gets "Sara says she paid you QAR 143.34 by Fawran. Confirm?" [Received] [Not received] (T32) [handbook S-SET-02, copy.md].
- Not received: the payee or an Owner can void the payment; it stays in the log [spec §9, screens.md overrides].
- Statuses: recorded, confirmed, disputed (plus void per the spec) [copy.md].
- Browser guests cannot record payments; that needs an account [spec §9].
- Wording is always "recorded", never "sent"; no card details, no money moved [handbook S-SET-02 Must not, copy.md].
- IBAN is never written to logs in full [PF-20, handbook S-ACC-01].
- Worked numbers: QAR 43.34 matches "You pay Sara" on Balances. Correct.

## Open points
- Handbook (T33): Not received sets Disputed and the payment still counts until deleted. The spec overrides this with void by payee or Owner [spec §9].
- Date, note, proof photo, bank name, "Open my bank app" and an editable amount are not drawn on this screen.
- The IBAN is fake: bank code EXMP is a placeholder, and its check digits fail the mod-97 checksum, so the app's own validation would reject it.
- "sara.q" is a placeholder Fawran alias.
