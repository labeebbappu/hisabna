# Balances (S-BAL-01)

![Balances (S-BAL-01)](08-Balances.png)

**Screen ID:** S-BAL-01 (Balances). **Flow:** Settle up

## Purpose
Shows who gets back and who owes in the group, and the payments that would settle it. The user can start recording a payment for a debt that involves them.

## How you get here and where it goes
- From: Group (S-GRP-01) via the Balances chip; Confirm payment (after Received); Record a payment (via Not yet).
- To: Record a payment (S-SET-02), prefilled, via Settle up.
- Back: Group.

## Components
- **Top bar**: back, title "Balances".
- **Simplify debts tile**: "Simplify debts", "Fewer payments, same totals", switch shown On.
- **Section "Payments to settle"**:
  - Card "You pay Sara", group "Villa 14 flatmates", QAR 43.34, with **Settle up** button.
  - Card "Omar pays Sara", "Waiting for Omar", QAR 53.33 (no button).
- **Section "Each person's balance"**: Sara QAR 96.67 "↓ Is owed"; You QAR 43.34 "↑ Owe"; Omar QAR 53.33 "↑ Owes".
- **Caption**: "Hisabna records payments. Money moves in your bank app or Fawran."

## Business logic
- Net per member = Σ(paid − owed) over non-deleted entries, per currency; balances are computed, never stored [handbook S-BAL-01, HANDOFF §3].
- Simplify on: greedy match of the largest debtor with the largest creditor, ties by join order, at most n−1 payments per currency, and no member's net changes (T28) [PF-01, HANDOFF invariant 6].
- Simplify off: pairwise debts from the actual entries, with the banner "Turning on Simplify debts would save 1 payment." [Turn on]; on: "Simplify debts is on — saving 1 payment." [handbook S-BAL-01].
- Turning Simplify off after payments shows a warning; nets stay unchanged (T29) [T29, handbook S-GRP-SET].
- Multi-currency with conversion off: balances per currency, never a cross-currency suggestion (T40) [T40].
- Settle up appears only on debts that involve you; it opens S-SET-02 prefilled [handbook S-BAL-01].
- Member card copy: "Ali gets back QAR 286.67 in total" / "Sara owes QAR 143.34 in total" [handbook S-BAL-01, copy.md].
- Wording: payments are "recorded", never "sent" [copy.md].
- Worked numbers: from the group's entries, Sara +96.67, You −43.34, Omar −53.33; sum = 0.00 (invariant 2). Greedy: the largest debtor Omar (53.33) pays the creditor Sara, then You (43.34) pay Sara: 2 payments = n−1 for 3 people. Each net is unchanged. Correct.

## Open points
- The handbook puts a Remind action on each debt; reminders are v1 [HANDOFF §2], so it is left out.
- "Show in QAR" / "Show by currency" depends on currency conversion, which is v1 [HANDOFF §2].
- The handbook places the Simplify switch in Group settings and a banner here; the mockup puts a switch on this screen too. Confirm who may toggle it from here.
- Member cards use "Is owed" / "Owe" / "Owes" rather than the handbook copy "gets back ... in total" / "owes ... in total".
- The "You" avatar shows "Y" here but "K" on other screens.
