# Split: Shares

> **Removed 2026-12-05:** every bill splits equally between everyone in the group, so the app has no split choices. Kept for reference.

![Split: Shares](32-SplitShares.png)

**Screen ID:** State of S-EXP-SPLIT (Shares tab). **Flow:** Add an expense.

## Purpose
The user gives each person a number of shares, and the amount is divided in proportion. Useful when, for example, one person counts double.

## How you get here and where it goes
- From: Add expense (S-EXP-01), split chip, then the Shares tab of Split options. A group with default weights opens here.
- To: Add expense (Done or back).

## Components
- **Back button** and title "Split options".
- **Method tabs**: Equal, Exact, Percent, Shares (selected), Adjust.
- **Help card**: "Give each person a number of shares. A person with 2 shares pays twice as much as a person with 1."
- **Section**: "Shares per person".
- **Person rows**: avatar, name, computed amount, minus button, share count, plus button: You 2 (QAR 50.00), Sara 1 (QAR 25.00), Omar 1 (QAR 25.00). Buttons are labelled e.g. "Fewer shares for Sara" / "More shares for Sara".
- **Footer**: "4 shares in total" QAR 100.00.
- **Done**: primary button, back to Add expense.

## Business logic
- Total shares must be greater than 0 [handbook S-EXP-SPLIT].
- Shares may be fractional: 2.5 / 1 / 1 on QAR 450 gives 250.00 / 100.00 / 100.00 [T16].
- Each share is rounded half-up; the difference goes to the payer, else the largest share [PF-02]. Overshoot is taken back from the largest share, ties by member order [spec §7 rule 2].
- A group with default weights starts new expenses as Shares, labelled "split by group shares" [handbook S-EXP-SPLIT].
- On amount edit, shares stay unchanged and amounts are recomputed [handbook S-EXP-EDIT].
- Saved: split_method, split_input, EntryShare; Σowed = Σpaid = total [spec §7 rule 1].
- Worked numbers: 2 + 1 + 1 = 4 shares; QAR 100.00 × 2/4 = 50.00, × 1/4 = 25.00 each; sum 100.00. Correct.

## Open points
- The +/− steppers suggest whole shares only, but T16 needs 2.5. The mockup should allow typing a decimal share count.
- No rounding note is shown on this tab, unlike Percent.
