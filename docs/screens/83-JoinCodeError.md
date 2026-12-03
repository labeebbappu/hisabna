# Join with code, no match

![Join with code, no match](83-JoinCodeError.png)

**Screen ID:** State of S-ONB-04 (join with a code, leading to S-WEB-JOIN in the app). **Flow:** Join a group

## Purpose
The user types a 6-character group code that matches no group, so the app says so and lets them try again or paste the invite link instead.

## How you get here and where it goes
- From: First action ("Join with a link or code"), the Home join icon, or "Join a group" on Sign in.
- To: Invite preview (Find group, with a valid code); First action (Back).

## Components
- **Top bar**: Back.
- **Heading**: "Join a group" and "Enter the 6-character code from the group owner, or paste the invite link."
- **Code boxes**: six boxes showing K 7 M 2 Q Z.
- **Error line** (alert): "That code doesn't match any group. Check it and try again."
- **Divider** "or", then **Paste invite link** (secondary button).
- **Find group** (primary button) and the caption "Codes are not case sensitive."

## Business logic
- Wrong code copy: "That code doesn't match any group. Check it and try again." [handbook S-ONB-04, copy.md].
- Join by pasting a link, typing the 6-character code, or scanning a QR [handbook S-ONB-04].
- The code is 6 characters, letters and digits, without 0, O, 1 or I [handbook S-GRP-INV].
- An inactive link or code (joining turned off or reset) shows "This invite link is no longer active. Ask for a new one." [handbook S-WEB-JOIN, copy.md].
- Joining is rate-limited to 10 attempts per minute per IP; the 11th is rejected [handbook S-WEB-JOIN].
- Per-code and global throttling against distributed guessing are needed beyond the IP limit [HANDOFF §6.2, §7].
- A valid code shows only the group name and member first names before joining [handbook S-GRP-INV, S-WEB-JOIN].
- Notification permission is asked only after the first group is joined or created [handbook S-ONB-04].
- Worked example: "K7M2QZ" uses only allowed characters.

## Open points
- "Codes are not case sensitive." is mockup copy; the handbook does not say.
- The handbook offers scanning a QR here; there is no scan option on this mockup.
- The rate-limit message for the 11th attempt is not drawn.
