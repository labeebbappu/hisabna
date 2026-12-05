# Add expense (S-EXP-01)

![Add expense (S-EXP-01)](06-AddExpense.png)

**Picture:** screenshot of the app on the iPhone simulator, 2026-12-05 (replaces the design-canvas mockup).

**Screen ID:** S-EXP-01 (Add expense). **Flow:** Add expense

## Purpose
Record an expense on one screen. Defaults let the user save after typing only an amount and a description.

## How you get here and where it goes
- From: the Add expense button on Group (S-GRP-01).
- To: "Who paid?" list via **Other** (one other member paid; see Paid by: Other).
- To: "Who paid?" page via **Multiple** (several people paid; see Paid by: multiple payers).
- To: Group (S-GRP-01) via Save expense.
- Close: back to Group.

## Components
- **Top bar**: close, title "Add expense".
- **Group name**: "Katara trip".
- **Amount row**: currency chip "QAR", amount 200 and a blinking cursor after the digits (solid when Reduce motion is on; screen readers hear only "Amount, QAR 200").
- **Description field**: "Dinner at Al Mourjan".
- **Paid by**: three buttons, **You** (selected, the default), **Other**, **Multiple**. Other shows the chosen person's name once picked; Multiple shows "N people" once two or more people paid. Other and Multiple are greyed out in a group of one.
- **Split line**: "Split equally between everyone · 4 people". There is no split button: every expense splits equally between all members.
- **Split preview**: "Noor 50.00 · Ali 50.00 · Fatima 50.00 · You 50.00" (others first, you last).
- **Number pad**: digits 0-9, decimal point, backspace.
- **Save expense button** (primary).

## Business logic
- Amount must be > 0 and ≤ 9,999,999, with no more decimals than the currency allows; a 3rd decimal cannot be typed for QAR. Too large: "That amount is too large." and Save disabled [handbook S-EXP-01, HANDOFF §8].
- Description is 1-80 characters, with suggestions from this group; category is auto-suggested ("taxi" -> Transport/Taxi) [handbook S-EXP-01].
- Defaults: Paid by = You, Date = Today [handbook S-EXP-01].
- Split: always equal between every current member of the group (decided 2026-12-05). Exact, Percent, Shares and Adjustment are not offered; for a different split, make a separate group. Members who join later are not added to older expenses.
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
- Worked numbers: QAR 200.00 = 20000 minor units; 20000 ÷ 4 = 5000 rem 0, so 50.00 each. With QAR 100.00 between 3: 3333 rem 1, the payer gets 33.34 and the others 33.33. Correct.

## Open points
- The handbook keypad is a calculator (+ − × ÷ and =); the mockup has digits only.
- Repeat (recurring) is listed among the handbook fields but recurring is v1 [HANDOFF §2].
- The "No group" option is out of the MVP (non-group expenses moved to a fast follow) [spec §9].
- The 3-decimal currencies (KWD, BHD, OMR) are not shown on this screen; see Currency picker.
