# Add expense (S-EXP-01)

![Add expense (S-EXP-01)](06-AddExpense.png)

**Screen ID:** S-EXP-01 (Add expense). **Flow:** Add expense

## Purpose
Record an expense on one screen. Defaults let the user save after typing only an amount and a description.

## How you get here and where it goes
- From: the Add expense button on Home (S-HOME-01) or Group (S-GRP-01).
- To: Split options (S-EXP-SPLIT) via "Split equally · 3 people".
- To: Add expense, more details via "More details" (category, with, notes, attachments).
- To: Group (S-GRP-01) via Save expense.
- Close: back to Group; with unsaved changes it shows Discard expense.

## Components
- **Top bar**: close, title "Add expense".
- **Group name**: "Villa 14 flatmates".
- **Amount row**: currency chip "QAR" and amount 100.00.
- **Description field**: "Karahi dinner".
- **Chips, row 1**: category "Food", "With everyone", "Paid by You".
- **Chips, row 2**: "Split equally · 3 people", "Today", "More details".
- **Split preview**: "Sara 33.33 · Omar 33.33 · You 33.34".
- **Number pad**: digits 0-9, decimal point, backspace.
- **Save expense button** (primary).

## Business logic
- Amount must be > 0 and ≤ 9,999,999, with no more decimals than the currency allows; a 3rd decimal cannot be typed for QAR. Too large: "That amount is too large." and Save disabled [handbook S-EXP-01, HANDOFF §8].
- Description is 1-80 characters, with suggestions from this group; category is auto-suggested ("taxi" -> Transport/Taxi) [handbook S-EXP-01].
- Defaults: With = all, Paid by = You, Split = Equally, Date = Today [handbook S-EXP-01].
- Currency: last used or the group base; GCC currencies pinned [handbook S-EXP-01].
- Multiple payers must add up to the total: "You are QAR 50.00 short." (T12) [handbook S-EXP-01, T12].
- At least 2 different people must be involved; otherwise "This expense only involves Ali, so it doesn't change any balance." (T17) [handbook S-EXP-01, T17].
- Save is blocked unless Σpaid = Σowed = total [spec §7.1, HANDOFF §3].
- Equal split rounding: floor(total ÷ people), leftover units to the payer if included (T09) [PF-02, T09]. With several payers the leftover goes to the largest payer (ties by member order) [spec §7.2].
- Money is integer minor units; never floating point [HANDOFF §3].
- Save writes a client-generated UUID; offline saves are queued with "Waiting to sync" and retries create no duplicates (T38) [handbook S-EXP-01, T38].
- Server: role check, invariants, write Entry + EntryShares + ActivityEvent, recompute balances, notify involved members (never the actor) [handbook S-EXP-01, T50].
- After save: back to the group, entry highlighted 2 s, Undo 5 s [handbook S-EXP-01].
- Future dates allowed up to 1 year, labelled "scheduled" [handbook S-EXP-01].
- No limit on the number of expenses and no upsell (T08) [T08, T49].
- Worked numbers: QAR 100.00 = 10000 minor units; 10000 ÷ 3 = 3333 rem 1; the payer (You) gets 33.34, Sara and Omar 33.33 each. Sum 100.00. Correct.

## Open points
- The handbook keypad is a calculator (+ − × ÷ and =); the mockup has digits only.
- Repeat (recurring) is listed among the handbook fields but recurring is v1 [HANDOFF §2].
- The "No group" option is out of the MVP (non-group expenses moved to a fast follow) [spec §9].
- The 3-decimal currencies (KWD, BHD, OMR) are not shown on this screen; see Currency picker.
