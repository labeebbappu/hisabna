# Web join, no install (S-WEB-JOIN)

![Web join, no install (S-WEB-JOIN)](18-WebJoin.png)

**Screen ID:** S-WEB-JOIN (Join by link, web or app). **Flow:** Join

## Purpose
A friend opens an invite link, QR or code in the browser and joins the group without installing the app or creating an account.

## How you get here and where it goes
- From: an invite link hisabna.app/j/<token> (usually from WhatsApp), a QR, or the 6-character code.
- To: Web: group as a guest, after joining as a guest (or after Owner approval when an existing name is picked).
- To: sign-in or account creation via "Sign in or create an account"; later Guest upgrade.
- With the app installed: the app opens the group (S-GRP-01) instead [handbook S-WEB-JOIN].
- Errors: Invite not valid, Group is full.

## Components
- **Top bar**: Hisabna mark and name.
- **Heading**: "Sara invited you to Villa 14 flatmates".
- **Subtext**: "3 members: Sara, Omar and Hamad. No app or account needed."
- **Label**: "Who are you?"
- **Identity list**: "I'm Hamad" (an unclaimed placeholder) and "I'm someone new".
- **Info card**: "Picking an existing name asks the group owner to approve you before you see any balances."
- **Join as a guest** (primary).
- **Sign in or create an account** (secondary).
- **Caption**: "Guests can see balances and add expenses. Recording a payment needs an account, and your data carries over."

## Business logic
- Before joining, show only the group name, member count and member first names; never other groups or anyone's phone, email or payment details [handbook S-WEB-JOIN Must not, HANDOFF §3].
- "Who are you?" lists unclaimed placeholders plus "I'm someone new"; names linked to a real account show "Joined" and cannot be picked [handbook S-WEB-JOIN, PF-14].
- Picking an existing name needs Owner approval; the Owner can also release a name [spec §7.5, §9].
- A duplicate new name: "There is already a member called Ali. Use a different name, e.g. Ali K." [handbook S-WEB-JOIN, copy.md].
- An inactive link or code: "This invite link is no longer active. Ask for a new one." [copy.md].
- Joining is rate-limited to 10 attempts per minute per IP; the 11th is rejected [handbook S-WEB-JOIN].
- A group holds up to 100 members [HANDOFF §8].
- The browser identity is saved in a cookie for this group (per device); role = link default (Editor) [handbook S-WEB-JOIN]. Stored as a GuestSession with expiry and revoke [spec §6].
- Activity logs "Ali joined 'Audit Trip' and claimed 'Ali'" [handbook S-WEB-JOIN].
- Guests can see balances, add expenses and comment; they cannot record payments [spec §9].
- Guest upgrade keeps everything (T04, T05) [spec §9, PF-21].

## Open points
- Handbook: a picked placeholder is claimed at once, and recording payments by guests is an open decision. The spec overrides both: Owner approval and no guest payments [screens.md overrides].
- The member count conflicts with other screens: Villa 14 has You (Khalid), Sara and Omar elsewhere, but here it has "3 members: Sara, Omar and Hamad".
- The rate limit should also be per code and global [HANDOFF §6.2].
- hisabna.app is a placeholder domain; names are placeholder data.
