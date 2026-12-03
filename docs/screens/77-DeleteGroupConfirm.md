# Delete group, confirm name

![Delete group, confirm name](77-DeleteGroupConfirm.png)

**Screen ID:** State of S-GRP-SET (danger zone, PF-05). **Flow:** Group lifecycle

## Purpose
An Owner deletes a group. They must type the group's name to confirm, so a group is never deleted by a stray tap.

## How you get here and where it goes
- From: Group settings (Danger zone, Delete group).
- To: Group settings (Keep group); Home after a confirmed delete.

## Components
- **Background**: Group settings with the group name field "Villa 14 flatmates" and the member "You" with an "Owner" pill.
- **Dialog** over a scrim, title "Delete Villa 14 flatmates?".
- **Body**: "The group disappears for everyone. You can restore it for 30 days from Deleted items. Its entries are kept for 1 year."
- **Confirm field**: label "Type the group name to confirm", placeholder "Villa 14 flatmates".
- **Delete group** button, disabled until the name matches.
- **Keep group** (ghost button).

## Business logic
- Delete is Owner only; it is not offered to others and the server rejects a direct call with 403 [PF-05, T24, HANDOFF §3].
- The Delete button stays disabled until the exact group name is typed [PF-05, handbook S-GRP-SET].
- Never delete permanently at once [handbook S-GRP-SET].
- The deleted group goes to a recently deleted list, visible to all members, for 30 days; any Owner can restore it and the group and all entries come back as they were [PF-05, T25].
- After 30 days the group is hidden and cannot be restored, but its entries are kept until 1 year after deletion [spec §9].
- The change is logged in Activity [handbook S-GRP-SET].

## Open points
- Handbook says the group is permanently deleted after 30 days; the spec keeps entries for 1 year [screens.md override table]. The dialog follows the spec.
- The handbook calls the list "Recently deleted"; the dialog says "Deleted items". Pick one name.
- Whether the typed name match is case sensitive or ignores spaces is not stated.
- "Villa 14 flatmates" is placeholder data.
