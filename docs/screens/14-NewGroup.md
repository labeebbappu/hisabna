# New group (S-GRP-NEW)

![New group (S-GRP-NEW)](14-NewGroup.png)

**Screen ID:** S-GRP-NEW (Create group). **Flow:** Groups

## Purpose
Create a group in one screen: name, type and currency, then add people.

## How you get here and where it goes
- From: Home (create icon), Home with no groups, First action, "Start a similar group".
- To: Invite (S-GRP-INV) via Create group (as linked in the mockup).
- Close: First action (in the mockup) or the previous screen.

## Components
- **Top bar**: close, title "New group".
- **Group name field**: "Villa 14 flatmates".
- **Type chips**: Home (selected), Trip, Couple, Other.
- **Currency field**: "QAR · Qatari riyal".
- **Members**: "You" with an "Owner" tag; "Add people" row: "Share a link, or add a name now and let them claim it later".
- **Create group button** (primary).

## Business logic
- Name is required, 1-50 characters; at 51 the counter turns red and Create is disabled [handbook S-GRP-NEW].
- Types: Trip / Home / Couple / Work / Other, with optional photo [handbook S-GRP-NEW].
- Type extras: Trip = start and end dates (optional, but if one is set both are required: "Add an end date too, or clear the start date."); Home = monthly settle-up reminder day 1-28; Couple = balance alert threshold [handbook S-GRP-NEW].
- Creation must not be blocked because trip dates are empty [handbook S-GRP-NEW Must not].
- Base currency defaults to the user's default currency [handbook S-GRP-NEW].
- On Create: creator becomes Owner, Simplify debts is on, an invite token and 6-character code are generated, Activity logs "Ali created the group", and notification permission is asked (first group only) [handbook S-GRP-NEW, S-ONB-04].
- "Start a similar group" copies name + " 2", type, currency, members and default split, with no entries [handbook S-GRP-NEW].
- Members can be added by name only as placeholders, no SMS or email sent (T06) [handbook S-GRP-ADD, T06].
- Must not ask for payment or show plan choices (T49) [handbook S-GRP-NEW, T49].
- Writes Group, Member (Owner), GroupInvite, ActivityEvent [handbook S-GRP-NEW Data].

## Open points
- The handbook's "Work" type and the optional photo are missing from the mockup.
- Type extras (trip dates, reminder day, alert threshold) are not drawn; monthly reminders are v1 [HANDOFF §2].
- The handbook goes from here to Add members (S-GRP-ADD); the mockup goes to Invite.
- Placeholder names need Owner approval when claimed [spec §9].
