# Add expense, more details

![Add expense, more details](69-AddExpenseMore.png)

**Screen ID:** State of S-EXP-01. **Flow:** Add expense

## Purpose
The optional fields of an expense that the main Add expense screen keeps out of the way: category, who is involved, date, group, notes and attachments. The user can save without ever opening it.

## How you get here and where it goes
- From: Add expense ("More details" chip).
- To: Add expense (Done, or Back).

## Components
- **Top bar**: Back and the title "More details".
- **Summary card**: "Karahi dinner", "Villa 14 flatmates", "QAR 100.00".
- **Category**: scrolling chips Food (selected), Groceries, Transport, Bills; caption "Suggested from the description. Change it any time."
- **With**: one row per member with a tick box (You, Sara, Omar).
- **Date** picker showing "Today" and **Group** picker showing "Villa 14".
- **Notes**: multi-line field with placeholder "Anything worth remembering" and a counter "0 / 1,000".
- **Attachments**: an add chip and the caption "Up to 5 files, 10 MB each. Photos or PDFs."
- **Done** (primary button).

## Business logic
- Category is auto-suggested from the description (for example "taxi" → Transport/Taxi), else General; tap opens the category picker [handbook §10.7 field 4].
- With defaults to all group members; tap to add or remove [handbook §10.7 field 5].
- At least 2 different people must be involved, otherwise: "This expense only involves Ali, so it doesn't change any balance." [handbook S-EXP-01, T17].
- Date: Today / Yesterday / Pick date; future dates allowed up to 1 year, labelled "scheduled"; past dates unlimited [handbook §10.7 field 8].
- Group: changing the group re-filters With to that group's members. "No group" is not in the MVP [handbook §10.7 field 9, spec §9].
- Notes up to 1,000 characters [handbook §10.7 field 11, HANDOFF §8].
- Attachments up to 5 photos or PDFs, 10 MB each [handbook §10.7 field 12, HANDOFF §8].
- Writes Entry, EntryShare, Attachment and ActivityEvent on save [handbook S-EXP-01].
- Repeat (recurring) is a field in the handbook but recurring is v1, so it is left out here [HANDOFF §2].

## Open points
- HANDOFF §8 marks attachments "(v1 receipts)", while the MVP scope list does not mention attachments; confirm attachments are in the MVP.
- The Group picker shows "Villa 14" while the group is "Villa 14 flatmates"; truncation rule not defined.
- The tick boxes' checked state is not clear in the mockup; With should default to everyone.
- Date shows only "Today" as a picker, not the Today / Yesterday / Pick date chips.
- "Karahi dinner", names and amounts are placeholder data.
