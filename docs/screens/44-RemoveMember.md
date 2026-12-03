# Remove member and write-off

![Remove member and write-off](44-RemoveMember.png)

**Screen ID:** Not a handbook screen (from the design spec, §9; changes PF-03). **Flow:** Group settings (remove a member).

## Purpose
The Owner removes a member who still owes money. Instead of being blocked, the Owner can write off the debt as a ledger entry and then remove the member.

## How you get here and where it goes
- From: Group settings (S-GRP-SET), Remove on a member with a non-zero balance.
- To: Group settings via "Write off and remove Omar", "Cancel" or back.

## Components
- **Back button** and title "Remove Omar".
- **Member card**: avatar O, "Omar", role "Editor", QAR 53.33 with "↑ Owes".
- **Blocking notice**: "Omar still owes QAR 53.33. Settle up first, or write off the debt as the owner."
- **Section**: "Write off the debt".
- **Write-off card**: "This adds a normal entry to the log: Omar's debt of QAR 53.33 written off by You."; "The people Omar owed (Sara) are credited, so the group still adds up to zero."; "Sara receives" QAR 53.33.
- **Caption**: "Written-off debts show in the log and can't be erased."
- **Write off and remove Omar**: primary button.
- **Cancel**: ghost button.

## Business logic
- Only Owners remove members; the server returns 403 otherwise [HANDOFF §3] [PF-03].
- Handbook rule: removal needs a net of exactly 0 in all currencies, else "Ali still owes QAR 93.33. Settle up first." [PF-03] [T26].
- Spec override: an Owner can record a write-off entry for a member leaving with a non-zero net; it is a normal ledger entry, so invariant 2 still holds [spec §9] [screens.md overrides table].
- Invariant 4: a member with a non-zero net cannot have left_at set, so the write-off must be saved before removal [HANDOFF §3].
- After removal: left_at set, past entries show "Omar (left)", Activity logs it [PF-03] [T27].
- The activity log is append-only; entries are soft-deleted only [HANDOFF §3].
- Worked numbers: Omar −53.33, Sara +96.67, You −43.34 (sum 0). After the write-off: Omar 0.00, Sara +43.34, You −43.34 (sum 0). Correct.

## Open points
- "Sara receives QAR 53.33" and "are credited" read as if Sara gains money. In fact Sara's balance falls by QAR 53.33 (from +96.67 to +43.34): she absorbs the loss. Reword, e.g. "Sara is owed QAR 53.33 less".
- The spec does not say how a write-off is split between creditors. The mockup uses the simplified debt (Omar pays Sara). Pairwise, Omar owes Sara 50.00 and You 3.33.
- Removing a member with money owed to them (positive net) is not drawn.
- Names are placeholder data.
