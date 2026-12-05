# Split: Adjustment

> **Removed 2026-12-05:** every bill splits equally between everyone in the group, so the app has no split choices. Kept for reference.

![Split: Adjustment](33-SplitAdjust.png)

**Screen ID:** State of S-EXP-SPLIT (Adjustment tab). **Flow:** Add an expense.

## Purpose
The user adds or takes off an amount for one or more people (for example, someone ordered extra), and the rest is split equally.

## How you get here and where it goes
- From: Add expense (S-EXP-01), split chip, then the Adjust tab of Split options.
- To: Add expense (Done or back).

## Components
- **Back button** and title "Split options".
- **Method tabs**: Equal, Exact, Percent, Shares, Adjust (selected).
- **Help card**: "Add or take off an amount for one person, then split the rest equally. Useful when someone ordered extra."
- **Section**: "Adjustment per person".
- **Person rows**: avatar, name, "Owes QAR n" and an adjustment field: You 0.00 (owes 30.00), Sara 0.00 (owes 30.00), Omar +10.00 (owes 40.00). Zero adjustments are shown muted.
- **Explanation card**: "QAR 100.00 minus the QAR 10.00 adjustment is QAR 90.00, split equally: 30.00 each."
- **Footer**: "Shares add up to the total" QAR 100.00.
- **Done**: primary button, back to Add expense.

## Business logic
- Each resulting share must be ≥ 0 [handbook S-EXP-SPLIT].
- If an adjustment makes a share negative, save is blocked with "Ali's share would be below zero after the adjustment." [T15] [copy.md].
- The equal part follows the equal-split rule: floor of the rest ÷ people, leftover units to the payer if included, else first in member order [PF-02].
- Saved: split_method, split_input, EntryShare; Σowed = Σpaid = total [spec §7 rule 1].
- Worked numbers: 100.00 − 10.00 = 90.00; 90.00 ÷ 3 = 30.00 exactly; Omar 30.00 + 10.00 = 40.00; total 30.00 + 30.00 + 40.00 = 100.00. Correct.

## Open points
- Negative adjustments (taking an amount off) are described in the help text but not shown.
- The footer wording "Shares add up to the total" differs from the handbook footer format "QAR 280.00 of QAR 300.00 — QAR 20.00 left" [copy.md].
- Tab label "Adjust" vs handbook "Adjustment".
