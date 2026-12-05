# Split: Percent

> **Removed 2026-12-05:** every bill splits equally between everyone in the group, so the app has no split choices. Kept for reference.

![Split: Percent](31-SplitPercent.png)

**Screen ID:** State of S-EXP-SPLIT (Percent tab). **Flow:** Add an expense.

## Purpose
The user sets a percentage for each person. The computed amount shows under each name, and the split is valid only when the percentages add up to 100%.

## How you get here and where it goes
- From: Add expense (S-EXP-01), split chip, then the Percent tab of Split options.
- To: Add expense (Done or back). When the total is not 100%, see Split: Percent, not balanced.

## Components
- **Back button** and title "Split options".
- **Method tabs**: Equal, Exact, Percent (selected), Shares, Adjust.
- **Help card**: "Set each person's percentage. They must add up to 100%."
- **Section**: "Percent per person".
- **Person rows**: avatar, name, computed amount and a % field: You 50% (QAR 50.00), Sara 30% (QAR 30.00), Omar 20% (QAR 20.00).
- **Rounding note**: "When a percentage doesn't divide evenly, the extra unit goes to the person who paid."
- **Footer**: "Total" 100%.
- **Done**: primary button, back to Add expense.

## Business logic
- Percentages must sum to 100.00% [handbook S-EXP-SPLIT].
- If not, save is blocked with "10% left to assign." (for 90%) [T14] [copy.md].
- Each share is rounded half-up in minor units; the difference goes to the payer, else the largest share [PF-02] [HANDOFF §3].
- Spec override: rounding that overshoots takes the difference back from the largest share (ties by member order) [spec §7 rule 2]. With several payers, the remainder goes to the largest payer [spec §7 rule 2].
- No minor unit may be dropped or invented [handbook S-EXP-SPLIT, Must not].
- On edit of the amount, percentages stay unchanged and amounts are recomputed [handbook S-EXP-EDIT].
- Saved: split_method, split_input, EntryShare; Σowed = Σpaid = total [spec §7 rule 1].
- Worked numbers: 50% / 30% / 20% of QAR 100.00 = 50.00 / 30.00 / 20.00, sum 100.00, no remainder. Correct.

## Open points
- The note says the extra unit goes "to the person who paid". That matches the handbook for an undershoot, but the spec takes an overshoot back from the largest share [spec §7 rule 2]. The note should cover both, and use "the person who paid the most" for several payers.
- The handbook footer format "QAR 280.00 of QAR 300.00 — QAR 20.00 left" [copy.md] is not used; the footer shows only "Total 100%".
- Percentages with decimals (e.g. 33.33%) are allowed by "100.00%" [handbook S-EXP-SPLIT] but the mockup shows whole numbers only.
