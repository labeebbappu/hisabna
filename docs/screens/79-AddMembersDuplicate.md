# Add members, duplicate name

![Add members, duplicate name](79-AddMembersDuplicate.png)

**Screen ID:** State of S-GRP-ADD. **Flow:** Group members

## Purpose
The user tries to add a member by name, but a member with that name already exists, so the name is rejected with a hint for a different one.

## How you get here and where it goes
- From: Group settings (Add members), or New group.
- To: Invite (the "Invite by link or QR" card); back to Group settings.

## Components
- **Top bar**: Back and the title "Add members".
- **Invite card**: "Invite by link or QR", "People join without installing the app".
- **Divider**: "or add a name now".
- **Name field** with the value "Omar" and an **Add** button.
- **Error line** (alert): "There is already a member called Omar. Use a different name, e.g. Omar K."
- **In this group** list: You (Owner), Sara (Editor), Omar (Editor), Hamad "Hasn't joined yet" (Placeholder).

## Business logic
- The name must be unique in the group; otherwise: "There is already a member called Ali. Use a different name, e.g. Ali K." with the typed name filled in [handbook S-GRP-ADD, T07, copy.md].
- A name-only member is added as a placeholder; phone or email optional later; no SMS or email is sent [handbook S-GRP-ADD, T06].
- Must not send SMS, email or WhatsApp to anyone automatically [handbook S-GRP-ADD].
- A group can have up to 100 members; the 101st gets "A group can have up to 100 members." [handbook S-GRP-ADD, HANDOFF §8].
- A phone or email of an existing user adds that user directly with a push "Ali added you to 'Audit Trip'" [handbook S-GRP-ADD].
- A just-added member can be removed (×) while their balance is 0 [handbook S-GRP-ADD].
- Default role is Editor; roles are Owner and Editor in the MVP [HANDOFF §2, spec §9].
- Writes Member and an ActivityEvent "added" [handbook S-GRP-ADD].

## Open points
- The handbook lists "From contacts" (hashed matching, permission asked then) and "From my friends"; neither is shown. Friends is not in the MVP [spec §9]; contacts is not addressed.
- The handbook's list of just-added people with × is not shown.
- Placeholder claims need Owner approval under the spec, against the handbook's immediate claim [spec §9, screens.md override table]; Hamad's row does not show a pending claim state.
- Names are placeholder data.
