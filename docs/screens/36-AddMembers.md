# Add members (S-GRP-ADD)

![Add members (S-GRP-ADD)](36-AddMembers.png)

**Screen ID:** S-GRP-ADD. **Flow:** Groups (set up members).

## Purpose
Add people to a group by name alone (as placeholders) or send them the invite link. Placeholders can be included in splits before they join.

## How you get here and where it goes
- From: Group settings (S-GRP-SET) in the mockup; the handbook also reaches it from New group (S-GRP-NEW).
- To: Invite (S-GRP-INV) via "Invite by link or QR"; back to Group settings. When the name is taken, see Add members, duplicate name. The handbook goes to Group (S-GRP-01) when done.

## Components
- **Back button** and title "Add members".
- **Invite card**: "Invite by link or QR", "People join without installing the app"; links to Invite.
- **Divider**: "or add a name now".
- **Name field**: label "Name", value "Hamad", with an **Add** button.
- **Helper text**: "They can claim this name later. You can split costs with them before they join."
- **Section**: "In this group".
- **Member list**: You (Owner), Sara (Editor), Omar (Editor), Hamad "Hasn't joined yet" (Placeholder). Each shows a role or status pill.

## Business logic
- Name must be unique in the group, else "There is already a member called Ali. Use a different name, e.g. Ali K." [handbook S-GRP-ADD] [T07] [copy.md].
- A group has at most 100 members: "A group can have up to 100 members." [handbook S-GRP-ADD] [HANDOFF §8].
- A name-only member is a placeholder; no SMS, email or WhatsApp is sent to anyone [T06] [handbook S-GRP-ADD, Must not].
- If a phone or email of an existing user is given, that user is added directly and gets a push "Ali added you to 'Audit Trip'" [handbook S-GRP-ADD].
- A just-added member can be removed (×) while their balance is 0 [handbook S-GRP-ADD].
- Writes Member and ActivityEvent "added" [handbook S-GRP-ADD].
- New joiners default to Editor; roles are Owner and Editor only [HANDOFF §2] [spec §9].
- Claiming a placeholder needs Owner approval [spec §9] (see Approve name claims).

## Open points
- "From contacts" (hashed matching) is in the handbook [handbook S-GRP-ADD] but not drawn; confirm if it is in the MVP.
- "From my friends" is out: Friends moved to a fast follow [spec §9].
- The × to remove a just-added member is not shown.
- The helper text "They can claim this name later" should mention Owner approval [spec §9].
- Names are placeholder data.
