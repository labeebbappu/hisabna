# Group settings (S-GRP-SET)

![Group settings (S-GRP-SET)](22-GroupSettings.png)

**Screen ID:** S-GRP-SET (Group settings). **Flow:** Groups

## Purpose
Edit the group's details and money rules, see members and their roles, invite people, and leave or delete the group.

## How you get here and where it goes
- From: Group (S-GRP-01) via the settings icon.
- To: Invite (S-GRP-INV) via "Invite people".
- To: Change role and Remove member and write-off from a member row (separate mockups).
- To: Leave group and Delete group (confirm screens), then Home.
- Back: Group.

## Components
- **Top bar**: back, title "Group settings".
- **Group name field**: "Villa 14 flatmates".
- **Section "Members"**: You "Owner"; Sara "Editor"; Omar "Editor"; row "Invite people".
- **Simplify debts tile**: "Fewer payments, same totals", switch On.
- **Section "Leave or delete"**:
  - **Leave group** (disabled), with "You can't leave while you owe or are owed money in this group. Settle up first."
  - **Delete group** (danger), with "Only the Owner can delete. The group can be restored for 30 days."

## Business logic
- Roles in the MVP: Owner and Editor only; Viewer and lock mode are v1 [spec §9].
- Remove member and change roles are Owner only; delete is Owner only; the server rejects non-Owner calls with 403 (T24) [handbook S-GRP-SET, PF-03, T24].
- Leave needs a zero net in every currency: "You can't leave while you owe or are owed money in this group. Settle up first." The last Owner must name another Owner first [PF-03, copy.md, spec §7.8].
- Leaving with balance 0 is allowed; past entries show "Ali (left)" (T27) [T27].
- Removing a member with a balance: handbook blocks it with "Ali still owes QAR 93.33. Settle up first." (T26); the spec lets an Owner record a write-off entry instead [handbook S-GRP-SET, spec §9].
- Delete needs the exact group name typed; the group goes to "Recently deleted" for 30 days and any Owner can restore it (T25) [PF-05, T25].
- After 30 days a deleted group is hidden and unrestorable, but its entries are kept for 1 year [spec §9].
- Archive is open to any Owner or Editor; an archived group stays readable and a new entry un-archives it [PF-05].
- Turning Simplify off after payments warns "Some payments were made against simplified debts… everyone's total stays the same." (T29) [handbook S-GRP-SET, T29].
- Never let anyone change a real User's name or phone [handbook S-GRP-SET Must not].
- Every change is logged in Activity, e.g. "Ali turned on Simplify debts" [handbook S-GRP-SET].
- Leave is disabled because you owe QAR 43.34 in this group, which matches Group and Balances.

## Open points
- Handbook vs spec: removal with a non-zero balance is blocked in the handbook; the spec allows an Owner write-off [screens.md overrides].
- Not drawn: photo, type, trip dates, base currency, default split and weights, member balances, Archive group. Reminders, lock mode and currency conversion are v1 [HANDOFF §2].
- You are the only Owner, so leaving also needs another Owner named; the message shown covers only the balance rule.
- Delete group has no link to the Delete group confirm screens in the mockup.
