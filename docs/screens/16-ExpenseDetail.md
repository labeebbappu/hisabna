# Expense detail (S-EXP-02)

![Expense detail (S-EXP-02)](16-ExpenseDetail.png)

**Screen ID:** S-EXP-02 (Expense detail). **Flow:** Expenses

## Purpose
Shows exactly who paid and who owes for one entry, with notes, attachments, comments and the permanent change log. Edit, duplicate, share and delete start here.

## How you get here and where it goes
- From: any entry row in Group (S-GRP-01), Activity (S-ACT-01), a notification.
- To: Edit expense (S-EXP-EDIT) via Edit.
- To: Add expense (S-EXP-01), prefilled with today's date, via Duplicate.
- To: the share sheet (summary card) via Share.
- Delete: confirm, then back to the group with Undo.
- Back: Group.

## Components
- **Top bar**: back, title "Expense".
- **Header**: category icon, "Karahi dinner", QAR 100.00, "Yesterday, 7:40 pm · Villa 14 flatmates", "Added by You · edited by Sara".
- **Breakdown card**: label "Split equally"; "You paid QAR 100.00 and owe QAR 33.34"; "Sara owes QAR 33.33"; "Omar owes QAR 33.33".
- **Notes card**: "Best karahi in Doha. Receipt attached."
- **Attachments**: thumbnail, "receipt.jpg · 1.2 MB".
- **Action chips**: Edit, Duplicate, Share, Delete.
- **Section "Comments and changes"**:
  - Change log: "Sara edited this expense: description 'Dinner' to 'Karahi dinner'", "8:02 pm · change log, can't be edited".
  - Change log: "You added this expense", "7:40 pm · change log, can't be edited".
  - Comment, Omar, 8:10 pm: "Best karahi in Doha."
  - Comment, Sara, 8:14 pm, edited: "Next one is on me @Omar?"
- **Comment field**: "Add a comment"; caption "0 / 1,000 · Comments can't change amounts".

## Business logic
- Breakdown per person: "You paid QAR 200.00 and owe QAR 90.00" pattern, plus the split label [handbook S-EXP-02].
- Every edit adds a system change-log comment listing each changed field old -> new (T19); it can never be edited or deleted [handbook S-EXP-02, T19, HANDOFF §3].
- Delete confirm: "Delete 'Hotel Doha'? Balances will update for everyone. You can restore it from Activity." Undo for 5 s. For a payment, add "This only removes the record. It does not send or refund any money." [handbook S-EXP-02, PF-04].
- Delete is a soft delete; the entry can be restored from Activity for 1 year with the same ID, and balances return exactly (T21) [PF-04, T21].
- Comments: max 1,000 characters, editable for 15 minutes, then only deletable (shows "Comment deleted"); @mention notifies [handbook S-EXP-02, PF-18].
- Comments never change any amount [handbook S-EXP-02 Must not].
- Browser guests may comment [handbook S-EXP-02].
- Attachments: up to 5 per entry, 10 MB each; kept until the 1-year purge [handbook S-EXP-01, S-EXP-02, HANDOFF §8].
- Writes Comment, `Entry.deleted_at`, ActivityEvent [handbook S-EXP-02 Data].
- Worked numbers: 100.00 split by 3 gives the payer 33.34 and the others 33.33 each; sum 100.00. Correct.

## Open points
- The delete confirm dialog is not drawn here.
- Converted amounts ("KWD 31.200 ≈ QAR 370.00") and "Stop repeating" depend on conversion and recurring, both v1 [HANDOFF §2].
- Sara's comment is marked "edited" at 8:14 pm; fine within the 15-minute window, but the edit time is not shown.
- The note text and Omar's comment are the same sentence (placeholder data).
