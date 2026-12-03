# Settle: bank transfer

![Settle: bank transfer](64-SettleBank.png)

**Screen ID:** State of S-SET-02 (method Bank transfer). **Flow:** Settle up.

## Purpose
Shows the payee's IBAN and the amount, each with a Copy button, so the user can pay in their bank app and then record the payment here.

## How you get here and where it goes
- From: Record a payment, choosing the Bank transfer chip (also from Settle: cash).
- To: Activity ("Record payment of QAR 43.34"); Balances ("Not yet"); Record a payment (back arrow, Fawran chip); Settle: cash (Cash chip).

## Components
- **Top bar:** back arrow to Record a payment, title "Record a payment".
- **Summary:** avatar "S", "You pay Sara", QAR 43.34.
- **Label:** "How did you pay?"
- **Method chips:** Fawran, Bank transfer (selected), Cash, Other.
- **"Transfer to" card:**
  - Account holder: Sara.
  - IBAN: QA58 EXMP 0000 1234 5678 9012 3456 7 (left-to-right), with a "Copy IBAN" button.
  - Amount: QAR 43.34, with a "Copy amount" button.
- **Info card:** "Open your bank app, make the transfer, then come back and record it. Sara will confirm."
- **Primary button "Record payment of QAR 43.34":** saves and opens Activity.
- **Ghost button "Not yet":** returns to Balances.

## Business logic
- Payee panel: Fawran alias or mobile, IBAN, bank name, each with Copy; "Open my bank app". [handbook S-SET-02]
- Payment details show only if the payee turned on "Show to groups I'm in", and only to members of the payee's groups; never to outsiders or to guests before they join. If off, no details panel. [PF-20, HANDOFF §3]
- Numbers and IBANs stay left-to-right, also in Arabic. [handbook S-ACC-01]
- Hisabna never moves money or asks for card details; wording is "recorded", never "sent". [handbook S-SET-02, copy.md]
- Recorded by the payer: payee gets the confirm request [Received] [Not received]; Received sets Confirmed. [T32, copy.md]
- Not received: payee or an Owner can void; it stays in the log. [spec §9]
- Browser guests cannot record payments. [spec §9]
- IBANs are never written to logs in full. [PF-20]

## Open points
- The handbook lists bank name and an "Open my bank app" button; the mockup shows neither.
- Date, note, proof photo and editable amount (handbook S-SET-02) are not shown.
- The state where Sara has hidden her payment details is not drawn.
- The IBAN is a placeholder with the fake bank code EXMP and fails the checksum.
