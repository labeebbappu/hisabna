# Split options (S-EXP-SPLIT)

> **Removed 2026-12-05:** every bill splits equally between everyone in the group, so the app has no split choices. Kept for reference.

![Split options (S-EXP-SPLIT)](07-Split.png)

**Screen ID:** S-EXP-SPLIT (Split options), Equal tab. **Flow:** Add expense

## Purpose
Choose how the expense amount is divided between people, with a live footer that always says what is left to assign.

## How you get here and where it goes
- From: Add expense (S-EXP-01) via "Split equally · 3 people".
- To: Add expense via Done or Back.
- To: Add expense via "Change payer" (in the mockup); multiple payers are drawn in Paid by: multiple payers.
- Other tabs: Split: Exact amounts, Percent, Shares, Adjustment; blocked states Split: Exact, not balanced and Split: Percent, not balanced.

## Components
- **Top bar**: back, title "Split options".
- **Method tabs**: Equal (selected), Exact, Percent, Shares, Adjust.
- **Expense card**: "Karahi dinner", "Total QAR 100.00 · paid by You", "Change payer" chip.
- **Section "Split between"**: one row per person with a tick box, avatar, name and computed amount: You QAR 33.34, Sara QAR 33.33, Omar QAR 33.33.
- **Rounding note**: "100.00 doesn't divide evenly by 3. The extra 0.01 goes to the person who paid."
- **Footer**: tick icon, "Shares add up to the total", QAR 100.00.
- **Done button** (primary).

## Business logic
- Validity per method: Equal needs at least 1 person ticked; Exact amounts must sum to the total; Percent must sum to 100.00%; Shares total must be > 0; Adjustment results must each be ≥ 0 [handbook S-EXP-SPLIT].
- Switching method keeps who is included [handbook S-EXP-SPLIT].
- Blocked messages: "QAR 20.00 left to assign." (T13), "10% left to assign." (T14), "Ali's share would be below zero after the adjustment." (T15) [handbook S-EXP-SPLIT, copy.md].
- Live footer format: "QAR 280.00 of QAR 300.00 — QAR 20.00 left" [handbook S-EXP-SPLIT, copy.md].
- Equal rounding: floor(total ÷ people); leftover units to the payer if in the split, else one unit each to the first people in member order (T09, T10, T11) [PF-02].
- Percent and Shares: each share rounded half-up; the difference goes to the payer, else the largest share; overshoot is taken back from the largest share (ties by member order) [PF-02, spec §7.2].
- Several payers: the remainder goes to the largest payer (ties by member order) [spec §7.2].
- Shares 2.5 / 1 / 1 on QAR 450 give 250.00 / 100.00 / 100.00 (T16) [T16].
- Never silently drop or invent a minor unit [handbook S-EXP-SPLIT Must not].
- Done changes the Add expense label to "split unequally" (or "split by group shares" when the group has default weights) [handbook S-EXP-SPLIT].
- Writes `Entry.split_method`, `split_input` JSON and EntryShare rows [handbook S-EXP-SPLIT Data].
- Worked numbers: 10000 minor units ÷ 3 = 3333 each with 1 unit left; the payer (You) takes it: 33.34 + 33.33 + 33.33 = 100.00. Correct.

## Open points
- The handbook also lists an Itemized tab; it depends on receipt scan, which is v1 [HANDOFF §2].
- In the balanced Equal state the footer reads "Shares add up to the total" rather than the handbook's "X of Y — Z left" format.
- "Change payer" goes back to Add expense in the mockup; a separate Paid by screen exists for multiple payers.
- The "You" avatar shows "Y" here but "K" on other screens.
