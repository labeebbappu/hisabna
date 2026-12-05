# Split: Percent, not balanced

> **Removed 2026-12-05:** every bill splits equally between everyone in the group, so the app has no split choices. Kept for reference.

![Split: Percent, not balanced](71-SplitPercentBlocked.png)

**Screen ID:** State of S-EXP-SPLIT. **Flow:** Add expense

## Purpose
Shows the Percent split when the percentages do not reach 100%, so the user cannot finish until they assign the rest.

## How you get here and where it goes
- From: Add expense (the split link), then the Percent tab of Split options.
- To: Add expense (Back; Done once the percentages total 100%).

## Components
- **Top bar**: Back and the title "Split options".
- **Method tabs**: Equal, Exact, Percent (selected), Shares, Adjust.
- **Help card**: "Set each person's percentage. They must add up to 100%."
- **Percent per person**: one row per member with a % field and the computed amount under the name: You 50% (QAR 50.00), Sara 30% (QAR 30.00), Omar 10% (QAR 10.00).
- **Rounding note**: "When a percentage doesn't divide evenly, the extra unit goes to the person who paid."
- **Error line** (alert): "10% left to assign."
- **Live footer**: "90% of 100% — 10% left".
- **Done** button, disabled.

## Business logic
- Percentages are valid only when they sum to 100.00%; input allows 2 decimals; the computed amount is shown under each name [handbook §10.6].
- When not valid, save is blocked: "10% left to assign." [T14, copy.md].
- Live footer format: "90% of 100% — 10% left" [handbook §10.6].
- Rounding: each share is rounded half-up; the difference (+ or −) goes to the payer, else to the largest share [PF-02, HANDOFF §3].
- Where rounding overshoots, the difference is taken back from the largest share, ties by member order [spec §7.2].
- Every remainder is assigned by the rounding rule; never drop or invent a minor unit [handbook S-EXP-SPLIT].
- An entry is accepted only if Σpaid = Σowed = total [spec §7.1].
- Worked numbers: on QAR 100.00, 50% / 30% / 10% give 50.00 / 30.00 / 10.00 exactly; 50 + 30 + 10 = 90%, so 10% is left. Message and footer agree.

## Open points
- The rounding note says the extra unit goes "to the person who paid"; with several payers the spec says the largest payer (ties by member order) [spec §7.2], and when the payer is not in the split the handbook says the largest share [PF-02]. The note does not cover those cases.
- Names and amounts are placeholder data.
