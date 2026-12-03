# Invite preview

![Invite preview](43-InvitePreview.png)

**Screen ID:** State of S-WEB-JOIN (join confirm in the app). **Flow:** Join a group.

## Purpose
Before joining, the user sees which group they are about to join and its members' first names, then joins or backs out.

## How you get here and where it goes
- From: Join with code ("Find group"), or opening an invite link with the app installed and signed in.
- To: Group (S-GRP-01) via "Join group"; Home (S-HOME-01) via "Not now"; back to Join with code. If the group has 100 members, Group is full.

## Components
- **Back button**.
- **Group avatar**: large "V".
- **Heading**: "Join Villa 14 flatmates?"
- **Inviter line**: "Sara invited you."
- **Members card**: label "Members", avatars S / O / H, "Sara, Omar and Hamad".
- **Privacy note**: "Until you join, you only see the group name and first names. Your phone number stays hidden from members."
- **Join group**: primary button.
- **Not now**: ghost button.

## Business logic
- Before joining, only the group name, member count and member first names are shown [handbook S-WEB-JOIN] [handbook S-GRP-INV, Must not] [HANDOFF §3].
- Phone and email are hidden from group members by default [HANDOFF §3].
- App installed and signed in: join confirm, then Group (S-GRP-01); not signed in: onboarding, then join [handbook S-WEB-JOIN].
- A signed-in user who is already a member is taken to the group with no duplicate member [handbook S-WEB-JOIN].
- The new member's role is the link's default role, Editor [handbook S-WEB-JOIN] [spec §9].
- Joining writes Member and ActivityEvent "joined" [handbook S-WEB-JOIN].
- The link or code must be active and joining turned on, else "This invite link is no longer active. Ask for a new one." [handbook S-WEB-JOIN] [copy.md].
- At most 100 members per group [HANDOFF §8].

## Open points
- "Sara invited you." The invite token and code belong to the group, not to a person [handbook S-GRP-INV, Data], so the inviter is not known when the user typed a code. Drop the line or define how it is known.
- The member count is in the handbook but only implied here by the names.
- The handbook web flow asks "Who are you?" to pick a placeholder; this in-app preview has no such step. How a signed-in user claims Hamad-style placeholders on join (with Owner approval, spec §9) is not drawn.
- Names and the group are placeholder data.
