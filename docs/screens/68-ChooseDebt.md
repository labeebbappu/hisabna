# Choose a debt (S-SET-01)

![Choose a debt (S-SET-01)](68-ChooseDebt.png)

**Screen ID:** S-SET-01 Choose a debt to settle. **Flow:** Settle up

## Purpose
The user picks which debt to record a payment for: one of the suggested payments, or any payer and receiver pair. It is a picker; the payment itself is recorded on the next screen.

## How you get here and where it goes
- From: Group (Settle up chip), Balances.
- To: Record a payment (tap a suggested row, or Continue under More options); back to Group.

## Components
- **Top bar**: Back (to Group) and the title "Settle up".
- **Intro line**: "Villa 14 flatmates. Tap a payment to record it, or tick the box to record the full amount now."
- **Suggested payments** section: one row "You → Sara", "Tap to choose how you paid", amount "QAR 43.34".
- **Tick box** on the row: records QAR 43.34 to Sara in full in one tap.
- **Caption**: "Payments are suggested from Balances. Simplify debts is on, so this is the fewest payments that settle the group."
- **More options** card: explanation "Record a payment between any two members, such as one you saw but weren't part of.", **Paid by** picker (Omar), **Paid to** picker (Sara), and a **Continue** button.

## Business logic
- Suggested payments come from the Balances logic (simplified debts when Simplify is on) [handbook S-SET-01].
- Simplify debts: greedy match of largest debtor with largest creditor, ties by join order, at most n-1 payments per currency, and no member's net changes [PF-01, HANDOFF §3, T28].
- The tick box records that payment at the full amount in one tap [handbook S-SET-01].
- Tapping a row opens Record a payment, prefilled [handbook S-SET-01].
- More options lets Owners and Editors record a payment between two other members [handbook S-SET-01].
- Settle up must not be offered to Viewers; Viewer is not in the MVP, roles are Owner and Editor [handbook S-SET-01, spec §9].
- Browser guests cannot record payments, so this screen is not reached by guests [spec §9].
- Writes nothing itself; the Payment entry is written via Record a payment [handbook S-SET-01].
- Wording: a payment is "recorded", never "sent" [copy.md, handbook S-SET-02].
- Worked number: QAR 43.34 matches the "You owe Sara QAR 43.34" balance used on Home and Group; it has 2 decimals as QAR requires.

## Open points
- Opening from a friend page (total across groups, T34 linked payments) is in the handbook but Friends is not in the MVP [spec §9].
- The tick box gives no confirmation step in the mockup; the handbook does not ask for one, but the result (status Recorded, payee asked to confirm) is not shown.
- Only one suggested payment is shown; a list with several rows and the "Sara → You" direction from the handbook example is not drawn.
- Names, group and amounts are placeholder data.
