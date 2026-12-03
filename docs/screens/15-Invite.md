# Invite (S-GRP-INV)

![Invite (S-GRP-INV)](15-Invite.png)

**Screen ID:** S-GRP-INV (Invite link, QR and code). **Flow:** Groups

## Purpose
Share the group's one active invite link, QR and code, and control or reset them.

## How you get here and where it goes
- From: New group (Create group), Group settings ("Invite people"), Group (S-GRP-01), Add members.
- To: the share sheet (WhatsApp first) or the clipboard.
- To: Group (S-GRP-01) via Done or Close.

## Components
- **Top bar**: close, title "Invite people".
- **Intro**: "Anyone with the link can join Villa 14 flatmates without installing the app."
- **QR code card**: QR of the invite link.
- **Group code**: "K7M2QX".
- **Link field**: "hisabna.app/j/9fK2xQmT7vLpA4dRb8Ew3c", shown left-to-right, with a Copy icon.
- **Share on WhatsApp** (primary).
- **Copy link** and **Share other** (secondary, side by side).
- **Section "Link settings"**:
  - "Default role", "What new people can do", chip "Editor".
  - "Turn off joining by link", "Owner only", switch Off.
  - "Reset link", "The old link and code stop working at once", Reset chip.
- **Done** (ghost).

## Business logic
- One active link, QR and code per group [handbook S-GRP-INV].
- Link: hisabna.app/j/<token> with a 22-character random token [handbook S-GRP-INV].
- Code: 6 characters, letters and digits, no 0/O/1/I [handbook S-GRP-INV].
- Copy goes to the clipboard; Share opens the share sheet with WhatsApp first [handbook S-GRP-INV].
- Reset link needs a confirm; a new token and code are made and the old ones fail at once [handbook S-GRP-INV, T04].
- Turning off joining and changing the default role are Owner only; Editors do not see them [handbook S-GRP-INV].
- With joining off or a reset link, the old link and code show "This invite link is no longer active. Ask for a new one." [copy.md, handbook S-WEB-JOIN].
- A changed default role applies to new joiners only [handbook S-GRP-INV].
- The link or code reveals only the group name and member first names before joining [handbook S-GRP-INV Must not, HANDOFF §3].
- Joining is rate-limited to 10 attempts per minute per IP; per-code and global throttling still to add [handbook S-WEB-JOIN, HANDOFF §6.2].
- Changes are logged in Activity; writes GroupInvite (token, join_code, enabled, default_role, reset_at) [handbook S-GRP-INV Data].
- Sample values check out: the token has 22 characters and K7M2QX avoids 0, O, 1 and I.

## Open points
- The MVP has only Owner and Editor roles (Viewer is v1), so "Default role" has only one possible value [spec §9]. Consider hiding it.
- Only "Turn off joining" is marked Owner only; the handbook also makes Default role Owner only.
- No confirm step for Reset is drawn.
- hisabna.app is a placeholder domain; the final name and domain are an open decision [HANDOFF §10].
