# Confirm payment (payee)

![Confirm payment (payee)](19-Confirm.png)

**Screen ID:** State of S-SET-02 (payee confirmation; no separate handbook ID). **Flow:** Settle up

## Purpose
The payee sees that someone recorded a payment to them and answers Received or Not received after checking their bank app.

## How you get here and where it goes
- From: Activity (S-ACT-01) "Confirm received", or the push notification sent when the payer records the payment.
- To: Balances (S-BAL-01) via Received.
- To: Dispute and void payment / Payment disputed via Not received (not linked in the mockup).
- Back: Activity.

## Components
- **Top bar**: back, title "Confirm payment".
- **Header**: payer avatar "K", "Khalid says they paid you", amount QAR 43.34.
- **Details card**: Group "Villa 14 flatmates"; Method "Fawran"; Recorded "Today, 9:12 pm".
- **Info card**: "Check your bank app first. Until you confirm, this payment already counts toward your balance."
- **Received** (primary).
- **Not received** (ghost).

## Business logic
- When the payer records a payment, the payee gets: "Sara says she paid you QAR 143.34 by Fawran. Confirm?" [Received] [Not received] (T32) [handbook S-SET-02, copy.md].
- A payment recorded by the payee is Confirmed automatically, so this screen only appears for payer-recorded payments [handbook S-SET-02].
- Received sets the status to Confirmed [handbook S-SET-02, S-ACT-01].
- The payment counts toward balances as soon as it is recorded, before confirmation [handbook S-SET-02, T33].
- Not received: the payee or an Owner can void the payment; the voided payment stays in the log and is never hard-deleted [spec §9].
- Statuses: recorded, confirmed, disputed (plus void per the spec) [copy.md].
- Wording: a payment is "recorded", never "sent" [copy.md].
- The notification goes to the payee only, never to the person who recorded it (T50), and follows batching and quiet hours [PF-08, T50].
- Worked numbers: QAR 43.34 matches "You pay Sara" on Balances and "You recorded a payment of QAR 43.34 to Sara" in Activity. Correct.

## Open points
- Handbook (T33): Not received sets Disputed, opens a comment thread, and the payment still counts until deleted. The spec replaces deletion with void by payee or Owner [screens.md overrides]. The exit test T33 needs rewording to match.
- The payer avatar uses the "me" style although the viewer here is Sara, the payee.
- "Khalid says they paid you" differs from the handbook pattern "Sara says she paid you QAR 143.34 by Fawran. Confirm?".
- Not received has no link in the mockup.
- Names are placeholder data.
