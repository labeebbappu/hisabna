# Dispute and void payment

![Dispute and void payment](40-Dispute.png)

**Screen ID:** Not a handbook screen (from the design spec, §9; replaces the Disputed branch of S-SET-02). **Flow:** Settle up (payee confirmation).

## Purpose
The payee says a recorded payment did not arrive, picks a reason, adds an optional note and voids the payment so the debt comes back.

## How you get here and where it goes
- From: Confirm payment (payee), "Not received".
- To: Balances (S-BAL-01) after "Void this payment"; back to Confirm payment via back or "Cancel".

## Components
- **Back button** and title "Payment not received".
- **Payment card**: avatar K, "Khalid's payment", "Fawran · Today, 9:12 pm", QAR 43.34.
- **Label**: "What happened?"
- **Reason chips** (one selected): "It hasn't reached my account" (on), "The amount is wrong", "I wasn't expecting a payment".
- **Note field**: "Note for Khalid (optional)", placeholder "Check your bank app and try again".
- **Explanation card**: "Voiding puts the QAR 43.34 debt back. The payment stays in the log, marked void. The group owner can also void it."
- **Void this payment**: primary button.
- **Cancel**: ghost button.

## Business logic
- Spec override: the payee or an Owner can void a payment; the voided payment stays in the log and is never hard-deleted [spec §9] [screens.md overrides table]. The handbook instead marks it Disputed, opens a thread and keeps counting it until deleted [handbook S-SET-02] [T33].
- Voiding removes the payment's effect, so the original debt returns.
- A payment recorded by the payee is confirmed automatically; one recorded by the payer gets the request "Sara says she paid you QAR 143.34 by Fawran. Confirm? [Received] [Not received]" [handbook S-SET-02] [copy.md].
- Wording: a payment is always "recorded", never "sent"; the app does not move money [copy.md].
- Payment statuses: recorded, confirmed, disputed, plus void per the spec override [copy.md].
- Comments are up to 1,000 characters [HANDOFF §8].
- No hard delete before 1 year; the activity log is never updated or deleted [HANDOFF §3 invariant 5].

## Open points
- The handbook's Disputed status and comment thread are dropped here; Payment disputed is drawn as a separate screen. Confirm whether "Not received" first sets Disputed or voids straight away.
- Reason chips are not in any source.
- Whether a dispute or void has an expiry is still open [HANDOFF §6.7].
- The payer's avatar uses the "me" style although the viewer is the payee.
- Khalid is placeholder data.
