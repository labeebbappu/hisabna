# Join with code

![Join with code](42-JoinCode.png)

**Screen ID:** State of S-WEB-JOIN (in-app code entry). **Flow:** Join a group.

## Purpose
The user types the 6-character group code or pastes an invite link to find a group to join.

## How you get here and where it goes
- From: First action (S-ONB-04); also Sign in "Join a group" and the Home QR / join entry.
- To: Invite preview via "Find group". On errors: Join with code, no match; Invite not valid; Group is full.

## Components
- **Back button**.
- **Heading**: "Join a group".
- **Explanation**: "Enter the 6-character code from the group owner, or paste the invite link."
- **Code boxes**: six boxes, filled K 7 M 2, cursor in the 4th position, two empty.
- **Divider**: "or".
- **Paste invite link**: secondary button.
- **Find group**: primary button.
- **Caption**: "Codes are not case sensitive."

## Business logic
- The code is 6 characters, letters and digits, with no 0 / O / 1 / I [handbook S-GRP-INV]. The sample K7M2 follows this.
- The invite link is hisabna.app/j/<token> with 22 random characters [handbook S-GRP-INV].
- No match: "That code doesn't match any group. Check it and try again." [copy.md].
- Link or code turned off or reset: "This invite link is no longer active. Ask for a new one." [handbook S-WEB-JOIN] [copy.md].
- Joining is rate-limited to 10 attempts per minute per IP; the 11th is rejected [handbook S-WEB-JOIN] [HANDOFF §8]. Per-code and global throttling are also needed against guessing [HANDOFF §6.2].
- A group has at most 100 members [HANDOFF §8].
- Nothing but the group name and member first names is revealed before joining [handbook S-GRP-INV].

## Open points
- "Codes are not case sensitive" is not in the handbook; confirm.
- The explanation says the code comes "from the group owner", but Editors can also share invites [handbook S-GRP-INV].
- hisabna.app is a placeholder domain (final name and domain are an open decision) [HANDOFF §10].
