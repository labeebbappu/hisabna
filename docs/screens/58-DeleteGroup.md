# Delete group

![Delete group](58-DeleteGroup.png)

**Screen ID:** State of S-GRP-SET (danger zone, PF-05). **Flow:** Group settings.

## Purpose
First confirmation when an Owner deletes a group. It explains that the group disappears for everyone but can be restored for 30 days, and warns about unsettled balances.

## How you get here and where it goes
- From: Group settings, "Delete group" in the danger zone (Owner only).
- To: Home ("Delete group"); Group settings ("Keep group"). The typed-name confirmation is drawn as "Delete group, confirm name".

## Components
- **Background (dimmed Group settings):** group name "Villa 14 flatmates"; Members: You (Owner).
- **Scrim.**
- **Dialog title:** "Delete Villa 14 flatmates?"
- **Body:** "The group disappears for everyone. You can restore it for 30 days from Deleted items. Its entries are kept for 1 year."
- **Warning card:** "There are unsettled balances: QAR 96.67 still to be paid."
- **Primary button "Delete group".**
- **Ghost button "Keep group":** returns to Group settings.

## Business logic
- Only Owners can delete; for others Delete is not offered and the server rejects the call. [PF-05, T24]
- Delete stays disabled until the exact group name is typed. [PF-05, handbook S-GRP-SET]
- Never delete permanently at once. [handbook S-GRP-SET "Must not"]
- Any Owner can restore within 30 days; group and all entries come back. [PF-05, T25]
- After 30 days the group is hidden and cannot be restored; its entries are kept 1 year after deletion. [spec §9]
- Worked numbers: in Villa 14 flatmates you owe Sara 43.34 and Omar owes Sara 53.33 (see Balance with a person), so 43.34 + 53.33 = QAR 96.67 still to be paid. This agrees.

## Open points
- The mockup "Delete group" button goes straight to Home; per PF-05 it must go through the typed-name step first.
- The unsettled-balances warning has no rule in the handbook or spec; decide whether it only warns or blocks.
- The handbook says the deleted group is "visible to all members" in Recently deleted; the copy says only "from Deleted items".
