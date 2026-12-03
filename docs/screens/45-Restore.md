# Restore deleted items

![Restore deleted items](45-Restore.png)

**Screen ID:** Not a handbook screen (from the design spec; restore lives in S-ACT-01 and PF-04/PF-05 in the handbook). **Flow:** Restore deleted entries and groups.

## Purpose
One place to see deleted expenses and deleted groups and bring them back. Restoring an expense returns its original amounts and shares, so balances go back exactly as they were.

## How you get here and where it goes
- From: Account (the Deleted items row).
- To: Account (back arrow). Restore actions stay on this screen.

## Components
- **Top bar:** back arrow to Account, title "Deleted items".
- **Filter chips:** "Expenses" (selected) and "Groups".
- **Retention note:** "Deleted expenses are kept for 1 year. Restoring one brings back its original amounts and shares."
- **Group section header:** "Villa 14 flatmates".
- **Deleted expense rows:** icon, description, "Deleted by <name> · <time ago>", amount, and a "Restore" chip. Examples: Water delivery, QAR 25.00, deleted by Sara 3 days ago; Kahramaa bill (October), QAR 215.00, deleted by You 2 months ago.
- **"Deleted groups" section:** card for Katara weekend with "Can be restored for 12 more days" and a "Restore" chip.
- **Footer note:** "After 30 days a deleted group can't be restored. Its entries are still kept for 1 year."

## Business logic
- Deletion is a soft delete (`deleted_at`); balances recompute when an entry is deleted and again when it is restored. [PF-04, HANDOFF §3]
- An entry can be restored for 1 year; after that it is purged with its attachments. [PF-04, HANDOFF §8]
- Restore brings the entry back with the same ID and history; balances return exactly and both actions are logged ("Sara restored 'Hotel Doha'"). [S-ACT-01, T21]
- A deleted group can be restored by any Owner within 30 days; group and all entries come back as they were. [PF-05, T25]
- After 30 days a deleted group is hidden and cannot be restored, but its entries are kept until 1 year after deletion. [spec §9]
- Entry restore re-checks invariant 4 (a member with a non-zero net cannot have left the group). [spec §7.8, HANDOFF §3 invariant 4]
- A restored offline edit of a deleted entry restores it with the edit, and both are logged. [PF-09]
- The Activity log is append-only; deleting and restoring add events and never remove any. [HANDOFF §3]

## Open points
- The handbook puts Restore inline in Activity (S-ACT-01); this separate screen is a design addition. Both should use the same restore action.
- Who may restore an entry is not stated beyond the delete rules (PF-04); group restore is Owner only (PF-05). The mockup shows Restore on every row without role context.
- The mockup does not show what happens when restoring an entry would give a member who has left a non-zero net (spec §7.8 says restore re-checks invariant 4).
- The "Groups" chip view is not drawn; groups appear on the Expenses tab as a second section.
