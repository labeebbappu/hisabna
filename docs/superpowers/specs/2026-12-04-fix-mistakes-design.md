# Fixing mistakes: view, edit, delete and restore entries — design

Date: 2026-12-04. Branch: `feat/fix-mistakes` (from `dev`).

## Why

Nobody can correct an expense today: a wrong amount or a duplicate stays in the balances, and since PR #12 those
balances go out to people as PDF statements. This is the first thing a real user needs after adding expenses.

Screens follow the approved mockups 16 (Expense detail), 35 (Edit expense) and 45 (Restore), cut down to one phone:
no comments, attachments, notes, notifications, conflict review, categories or duplicate.

## Decided with the user

- **Expenses** can be edited and deleted. **Payments** can be deleted (and recorded again), not edited.
- Every entry keeps a **history**: when it was added, each change with old → new values, deletes and restores.
- A delete has a short **Undo**, and a **Deleted** list in the group restores any deleted entry exactly.
- No Duplicate button in this piece.

## Approaches

| | Reuse the Add expense flow for editing (chosen) | A separate edit form |
|---|---|---|
| Form | the same amount pad, Paid by and Split screens, prefilled | a second copy of every field and rule |
| Rules | one `checkDraft` for add and edit, so edit can't accept what add rejects | two places to keep in step |
| Why | the mockup says "the form is the Add expense form, prefilled" | rejected |

Deleting is a **soft delete** (`deletedAt` on the entry), as the data model and mockup 45 require; the ledger
already skips deleted entries.

## What the user sees

### Group screen
- Entry rows open **Expense detail** (payments open the same screen in payment form).
- After a delete, a bar at the bottom: "Deleted 'Groceries'." with **Undo** for 5 seconds.
- At the end of the list, a collapsed **"Deleted (N)"** row when the group has deleted entries; opened, each shows
  description, amount, "Deleted <date>" and a **Restore** button.

### Expense detail (route `/groups/[groupId]/entries/[entryId]`)
- Header: icon, description, amount, date · group name.
- Breakdown, as in mockup 16: the split label ("Split equally" / "Exact amounts"), then one line per person:
  "You paid QAR 100.00 and owe QAR 33.34", "Sara owes QAR 33.33", a payer who owes nothing: "Sara paid QAR 240.00".
- Payment form: "Ahmed paid you QAR 33.33", "Recorded · Fawran".
- Actions: **Edit** (expenses only) and **Delete**.
- **History**: newest first — "You added this expense · 4 Dec, 7:40 pm",
  "You changed the amount QAR 100.00 → QAR 120.00 · 4 Dec, 8:02 pm", "You deleted this…", "You restored this…".
  Entries saved before this feature show only "Added" (from their creation time).
- A deleted entry's detail shows a banner "This expense is deleted." with **Restore** instead of Edit/Delete.

### Delete
- Confirm dialog: "Delete 'Groceries'? Balances will update. You can restore it from Deleted in this group."
  For a payment, add: "This only removes the record. It does not send or refund any money."
  Buttons: Cancel, Delete (destructive).
- Then back to the group with the Undo bar.

### Edit expense (route `/groups/[groupId]/expense/edit?entryId=…`)
- The Add expense screens, prefilled: amount, description, Paid by (one or several), Split (Equal with the same
  people, or Exact with the same amounts). Title "Edit expense", button **Save changes** (disabled until something
  changed and the draft is valid).
- A **"What will change"** card when the money changed: one line per person whose share changed,
  "Sara owes QAR 33.33 → QAR 40.00" (old value muted).
- Save writes the change and its history line, then returns to Expense detail. Close discards.

## Rules (in `app-core`, tested)

- `Entry` gains optional `deletedAt?: number` and `history?: HistoryEvent[]`; saved state stays `version: 1`
  (old saves load: no history, not deleted).
- `HistoryEvent = { at: number; kind: 'added' | 'edited' | 'deleted' | 'restored'; changes?: { field: 'amount' |
  'description' | 'paidBy' | 'split'; from: string; to: string }[] }`; the `from`/`to` texts are what the screen
  shows ("QAR 100.00", "Sara", "Equally · 3 people").
- `addExpense` and `recordPayment` start the history with `added`.
- `entryDraft(s, entryId): ExpenseDraft` rebuilds the draft from a saved expense (inverse of saving).
- `editExpense(s, entryId, draft, now)`: same validation as `addExpense`; keeps id, kind, `createdAt` and date;
  replaces total, description, shares and split method; appends `edited` with only the fields that changed; a draft
  with no change is a no-op; editing a payment or a deleted entry throws.
- `deleteEntry(s, entryId, now)` and `restoreEntry(s, entryId, now)`: set/clear `deletedAt`, append history; both
  idempotent (a double tap does nothing more).
- Everything that sums or lists entries ignores deleted ones: balances, Home, group list, statements, PDF.
- Restoring brings back the same shares, so balances return exactly (T21).
- `editPreview(s, entryId, draft)`: per person, old and new owed amounts where they differ.

## Calls made after the builder check (mine, check them)

- **"What will change" compares what each person paid and owes**, not only what they owe: a person appears when
  either changed, written with the detail screen's sentence, old (muted) above new — "Sara owes QAR 33.33" →
  "Sara owes QAR 40.00"; "You paid QAR 100.00 and owe QAR 33.34" → "You paid QAR 120.00 and owe QAR 40.00". So a
  change of payer always shows.
- **What counts as a change:** total, trimmed description, split method, or any person's paid/owed. Nothing else
  (so "100" vs "100.00" or trailing spaces are no change). Save stays disabled while nothing changed. The history
  line lists each changed field with display text: amount "QAR 100.00"; description; paid by "You" or
  "Sara 60.00, You 40.00"; split "Equally · 3 people" or "Exact amounts: Sara 40.00, You 60.00". A method switch
  that leaves the money the same is still a (split) change.
- **Rebuilding the draft:** an Equal split's people are stored on the expense as `splitWith` (share rows drop people whose share is 0; older saves fall back to rows with owed > 0),
  and Exact amounts come from each row's owed. A round-trip test (save → rebuild → save) must reproduce the same
  shares, including a tiny total such as QAR 0.02 split three ways; the builder confirms which rows splitting
  creates and pins it in that test.
- **Home with deleted entries:** deleted entries are ignored everywhere, so a group whose entries are all deleted
  reads like a new group (not "settled"). A group's latest activity is the latest of its entries' creation and
  history times, so an edit, delete or restore moves the group up Home.

## Not in this piece

Comments, notes, attachments, categories, Duplicate, Share summary, notifications, conflict review, editing
payments, purging after a year, deleting groups, an Account → Deleted items screen.
