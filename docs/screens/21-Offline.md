# Group, offline queue

![Group, offline queue](21-Offline.png)

**Screen ID:** State of S-GRP-01 (offline, see PF-09). **Flow:** Offline sync

## Purpose
Shows the group while the phone is offline: cached entries, changes waiting to sync, and a warning that balances may change after sync.

## How you get here and where it goes
- From: Group (S-GRP-01) when the connection drops, or after saving an expense offline in Add expense.
- To: Add expense via the floating button (still works offline).
- To: Group (normal state) once the queue syncs.
- To: Review conflicting edits if a queued money edit is rejected as stale [spec §7.4].

## Components
- **Top bar**: offline icon, group name "Villa 14 flatmates".
- **Offline banner** (status): "You're offline", "2 changes will sync when you're back online."
- **Section "Today"**:
  - "Petrol", "You paid QAR 60.00", tag "Waiting to sync", QAR 40.00 "↓ You lent".
  - "Groceries", "Omar paid QAR 90.00", QAR 30.00 "↑ You owe".
- **Caption**: "Offline — may change after sync."
- **Add expense** floating button.

## Business logic
- Offline changes save locally with a client UUID, a clock icon and "Waiting to sync"; balances are marked "Offline — may change after sync" [PF-09, copy.md].
- On reconnect the queue is sent in order with each entry's version; retries reuse the UUID so nothing is duplicated (T38) [PF-09, T38].
- Different fields edited on the server: merged automatically [PF-09]. Amount, `paid_by`, `split_method`, `split_input` and shares merge as one unit and are revalidated [spec §7.3].
- Same money field edited elsewhere: the server rejects the stale write and the user reviews both versions; non-money fields merge and the other author is notified (T39) [spec §7.4].
- A queued edit to an entry deleted on the server restores it with the edit and logs both [PF-09].
- Accepted writes raise the entry version by exactly 1, then balances are recomputed and the clock icon clears [PF-09, HANDOFF invariant 7].
- Worked numbers: Petrol 60.00 ÷ 3 = 20.00 each, so you lent 40.00; Groceries 90.00 ÷ 3 = 30.00. Correct.

## Open points
- Handbook (PF-09, T39): same-field conflicts go to the later arrival and the other author is notified. The spec overrides this for money fields with server rejection and manual review [screens.md overrides].
- The banner says 2 changes are queued but only one entry shows "Waiting to sync".
- The group balance card and Settle up are not shown offline; confirm whether settling is allowed while offline.
- The back control is an icon with no link.
