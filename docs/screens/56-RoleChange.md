# Change role

![Change role](56-RoleChange.png)

**Screen ID:** State of S-GRP-SET (members and roles). **Flow:** Group settings.

## Purpose
An Owner chooses whether a member is an Editor or an Owner. Only Owners can change roles.

## How you get here and where it goes
- From: Group settings, tapping a member.
- To: Group settings ("Save role").

## Components
- **Background (dimmed Group settings):** "Members" list: You (Owner), Sara (Editor), Omar (Editor).
- **Scrim:** dims the settings behind the sheet.
- **Bottom sheet "Change role":** handle, avatar "S", "Sara", "Choose what Sara can do".
- **Option "Editor" (selected):** "Add and edit expenses, record payments".
- **Option "Owner":** "Everything an Editor can do, plus remove members, change roles and delete the group".
- **Primary button "Save role":** saves and returns to Group settings.
- **Caption:** "Only owners can change roles. A group needs at least one owner."

## Business logic
- MVP roles are Owner and Editor only; Viewer is v1. [spec §9, HANDOFF §2]
- Only Owners remove members, change roles and delete the group. [HANDOFF §3, handbook S-GRP-SET]
- The server returns 403 for forbidden actions even if the UI hides them. [T24, HANDOFF §3]
- The default role for new members is Editor. [HANDOFF §2]
- The group creator becomes Owner. [handbook S-GRP-NEW]
- The last Owner cannot leave without naming another Owner. [PF-03]
- Changes are saved and logged in Activity. [handbook S-GRP-SET]

## Open points
- The mockup does not show what happens when the last Owner tries to make themselves an Editor (needs at least one Owner).
- The background shows members without balances; the handbook settings list shows role and balance.
- The back icon in the background bar is not linked. Names are placeholder data.
