# Invite not valid

![Invite not valid](46-InviteInvalid.png)

**Screen ID:** State of S-WEB-JOIN. **Flow:** Join a group.

## Purpose
Shown when someone opens an invite link (or code) that has been turned off or reset. It tells them the link no longer works and offers another way in.

## How you get here and where it goes
- From: opening an invite link `hisabna.app/j/<token>` or a code that is no longer active.
- To: Join with code ("Enter a code instead"); Home ("Go to my groups").

## Components
- **Icon:** large round icon at the top.
- **Heading:** "This invite link is no longer active".
- **Body:** "Ask for a new one."
- **Primary button "Enter a code instead":** opens Join with code.
- **Ghost button "Go to my groups":** opens Home.

## Business logic
- Exact copy: "This invite link is no longer active. Ask for a new one." [handbook S-WEB-JOIN, copy.md]
- Shown when the link or code is not active or joining is turned off for the group. [handbook S-WEB-JOIN]
- When an Owner resets the link, the old link and the old code stop working immediately. [handbook S-WEB-JOIN]
- Joining is rate-limited to 10 attempts per minute per IP; the 11th is rejected. [handbook S-WEB-JOIN, HANDOFF §8]
- Nothing about the group (name, members) is revealed for an inactive link. [handbook S-WEB-JOIN "Must not"]

## Open points
- "Go to my groups" assumes the person is signed in to the app. A browser guest with no account has no Home; the web version of this state is not drawn.
- If the Owner reset the link, the old code is also dead, so "Enter a code instead" only helps with a new code.
- Per-code and global throttling for code guessing is still to be added (HANDOFF §6.2).
