# Payment disputed

![Payment disputed](75-PaymentDisputed.png)

**Screen ID:** State of S-SET-02 (payee answers Not received). **Flow:** Settle up

## Purpose
Shows a recorded payment that the payee marked as not received. The payer sees the dispute, the comment thread, and the actions that resolve it.

## How you get here and where it goes
- From: Activity (the payment row or the dispute notification).
- To: Activity (Back). Void payment and Delete have no link in the mockup.

## Components
- **Top bar**: Back and the title "Payment".
- **Header**: payer avatar, "You recorded a payment to Sara", amount "QAR 43.34", and a "Disputed" pill.
- **Info card**: "Sara marked this as not received. It still counts toward your balance until it is voided or deleted."
- **Details card**: Method Fawran; Recorded "Today, 9:12 pm"; Status "Recorded, then disputed".
- **Conversation** section: a system change-log card "Sara marked this payment as not received", "9:40 pm · change log, can't be edited".
- **Comment** from Sara at 9:41 pm: "Nothing in my account yet. Can you check the Fawran reference?"
- **Reply field**.
- **Action chips**: Void payment, Delete.

## Business logic
- Payee taps Not received: status Disputed (amber), a comment thread opens, and the payment still counts [handbook S-SET-02, T33].
- Payment statuses: recorded, confirmed, disputed [copy.md].
- The payee or an Owner can void a payment; the voided payment stays in the log and is never hard-deleted [spec §9].
- System change-log comments and the activity log are append-only and are never updated or deleted [HANDOFF §3 invariant 5].
- Comments are up to 1,000 characters [HANDOFF §8].
- Deleting is a soft delete; entries can be restored for 1 year with the same ID [HANDOFF §3, T21].
- Wording: a payment is "recorded", never "sent" [copy.md].
- Worked number: QAR 43.34 is the You → Sara debt from Choose a debt.

## Open points
- Spec vs handbook: the handbook keeps a disputed payment counting until someone deletes it; the spec adds Void by the payee or an Owner [screens.md override table]. The info card mentions both.
- The viewer here is the payer ("You recorded"). Void payment is offered to them; under the spec only the payee or an Owner may void, so the chip is right only if "You" is an Owner. The rule for showing the chip is not drawn.
- Who may Delete a disputed payment, and whether Delete should still be offered next to Void, is not settled [HANDOFF §5 A7].
- No expiry for disputes is defined [HANDOFF §6.7].
- Names, times and amounts are placeholder data.
