# Group is full

![Group is full](47-GroupFull.png)

**Screen ID:** State of S-WEB-JOIN. **Flow:** Join a group.

## Purpose
Shown when someone tries to join a group that already has the maximum number of members. It explains why they cannot join and what to do.

## How you get here and where it goes
- From: opening an invite link, QR or code for a group with 100 members.
- To: Home ("Go to my groups").

## Components
- **Icon:** large round icon at the top.
- **Heading:** "This group is full".
- **Body:** "Office lunch already has the maximum of 100 members. Ask an owner to remove someone, then try again." The group name is bold and 100 is shown as a number.
- **Primary button "Go to my groups":** opens Home.

## Business logic
- A group can have at most 100 members. [HANDOFF §8, handbook §10.4]
- Handbook message when the limit is reached: "A group can have up to 100 members." [handbook S-GRP-ADD, §10.4]
- Only Owners can remove members, and removal needs the member's balance to be 0 (or, per the spec, an Owner write-off). [PF-03, spec §9]
- Joining is rate-limited to 10 attempts per minute per IP. [handbook S-WEB-JOIN]

## Open points
- The mockup copy differs from the handbook's limit message "A group can have up to 100 members." Decide which to use (copy.md does not list it yet).
- The mockup names the group. The handbook allows only the group name and first names before joining, so this is allowed, but check it is wanted for a full group.
- The web (browser guest) version of this state is not drawn, and "Go to my groups" assumes a signed-in app user.
- Placeholder data: "Office lunch".
