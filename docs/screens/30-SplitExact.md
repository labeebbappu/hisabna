# Split: Exact amounts

> **Removed 2026-12-05:** every bill splits equally between everyone in the group, so the app has no split choices. Kept for reference.

![Split: Exact amounts](30-SplitExact.png)

**Screen ID:** State of S-EXP-SPLIT (Exact tab). **Flow:** Add an expense.

## Purpose
The user types the exact amount each person owes. The footer shows what is still left to assign, and the split is valid only when the amounts add up to the total.

## How you get here and where it goes
- From: Add expense (S-EXP-01), split chip, then the Exact tab of Split options.
- To: Add expense (Done or back). When the amounts don't add up, see Split: Exact, not balanced.

## Components
- **Back button** and title "Split options".
- **Method tabs**: Equal, Exact (selected), Percent, Shares, Adjust.
- **Help card**: "Type what each person owes. The amounts must add up to QAR 100.00."
- **Section**: "Amount per person".
- **Person rows**: avatar, name and a QAR amount field: You 40.00, Sara 35.00, Omar 25.00.
- **Footer**: "Left to assign" QAR 0.00.
- **Done**: primary button, back to Add expense.

## Business logic
- Exact amounts must sum to the total [handbook S-EXP-SPLIT].
- If they don't, save is blocked with "QAR 20.00 left to assign." (for 280 of 300) [T13] [copy.md].
- Live footer always says what is left [handbook S-EXP-SPLIT].
- Switching method keeps who is included [handbook S-EXP-SPLIT].
- Amounts are integer minor units; QAR has 2 decimals, a 3rd decimal cannot be typed [HANDOFF §3] [handbook S-EXP-01].
- Saved: Entry.split_method, split_input JSON, EntryShare rows; accepted only if Σpaid = Σowed = total [handbook S-EXP-SPLIT] [spec §7 rule 1].
- After Done, the Add expense label becomes "split unequally" [handbook S-EXP-SPLIT].
- If the amount is later edited, exact amounts are rescaled by the same ratio [handbook S-EXP-EDIT] [T18].
- Worked numbers: 40.00 + 35.00 + 25.00 = 100.00, so 0.00 is left. Correct.

## Open points
- The handbook footer format is "QAR 280.00 of QAR 300.00 — QAR 20.00 left" [copy.md]; this mockup uses "Left to assign QAR 0.00".
- The handbook tab names are "Equally / Exact amounts / Percentages / Shares / Adjustment / Itemized"; the mockup uses short names. Itemized is v1 (needs receipt scan) and is correctly left out.
