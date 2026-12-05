# Split: Exact, not balanced

> **Removed 2026-12-05:** every bill splits equally between everyone in the group, so the app has no split choices. Kept for reference.

![Split: Exact, not balanced](70-SplitExactBlocked.png)

**Screen ID:** State of S-EXP-SPLIT. **Flow:** Add expense

## Purpose
Shows the Exact amounts split when the typed amounts do not add up to the expense total, so the user cannot finish until they assign the rest.

## How you get here and where it goes
- From: Add expense (the split link), then the Exact tab of Split options.
- To: Add expense (Back; Done once the amounts balance).

## Components
- **Top bar**: Back and the title "Split options".
- **Method tabs**: Equal, Exact (selected), Percent, Shares, Adjust.
- **Help card**: "Type what each person owes. The amounts must add up to QAR 100.00."
- **Amount per person**: one row per member with a QAR field: You 30.00, Sara 35.00, Omar 15.00.
- **Error line** (alert): "QAR 20.00 left to assign."
- **Live footer**: "QAR 80.00 of QAR 100.00 — QAR 20.00 left".
- **Done** button, disabled.

## Business logic
- Exact amounts are valid only when the amounts sum to the total [handbook S-EXP-SPLIT, §10.6].
- When not valid, save is blocked with the exact difference: "QAR 20.00 left to assign." [T13, copy.md].
- The live footer always says what is left, in the form "QAR 280.00 of QAR 300.00 — QAR 20.00 left" [handbook §10.6, copy.md].
- Switching method keeps who is included [handbook S-EXP-SPLIT].
- Amounts are integer minor units; QAR has 2 decimals, and a 3rd decimal cannot be typed [HANDOFF §3, handbook S-EXP-01].
- An entry is accepted only if Σpaid = Σowed = total; the server rechecks [spec §7.1].
- When valid, Done sets the split label to "split unequally" [handbook S-EXP-SPLIT].
- Writes Entry.split_method, split_input JSON and EntryShare on save [handbook S-EXP-SPLIT].
- Worked numbers: 30.00 + 35.00 + 15.00 = 80.00; 100.00 − 80.00 = 20.00 left. Message and footer agree.

## Open points
- The handbook lists an Itemized tab; receipt scan and itemized split are v1, so it is correctly left out [HANDOFF §2].
- The tab names are shortened (Equal, Exact, Percent, Adjust) against the handbook's "Equally / Exact amounts / Percentages / Adjustment".
- Names and amounts are placeholder data.
