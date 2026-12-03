# Home, no groups yet

![Home, no groups yet](20-EmptyHome.png)

**Screen ID:** State of S-HOME-01 (empty state). **Flow:** Home

## Purpose
What Home shows when the user has no groups. It points them to creating or joining a group.

## How you get here and where it goes
- From: First action (S-ONB-04) via Skip; app launch for a user with no groups; leaving or deleting the last group.
- To: New group (S-GRP-NEW) via "Create a group".
- To: Join with code via "Join with a link or code" (not linked in the mockup).
- Bottom navigation: Groups (current), Activity, Account.

## Components
- **Top bar**: greeting "Good evening", title "Your groups".
- **Illustration mark**.
- **Heading**: "No groups yet".
- **Body**: "Create a group for your flat, a trip or a couple, then add your first expense. It takes about 10 seconds."
- **Create a group** (primary).
- **Join with a link or code** (secondary).
- **Bottom navigation**: Groups, Activity, Account.

## Business logic
- With no groups, Home shows an illustration plus "Create a group" and "Join with a link or code" [handbook S-HOME-01].
- Skip on First action lands here with the same buttons [handbook S-ONB-04].
- Join accepts a pasted link, a 6-character code or a QR scan; a wrong code shows "That code doesn't match any group. Check it and try again." [handbook S-ONB-04, copy.md].
- A guest account (no phone) also sees "Add your phone number so you never lose your groups" until a phone is added (T03) [handbook S-HOME-01, T03].
- No ads, upsells or trial prompts (T49) [T49].

## Open points
- The handbook empty state also covers non-group expenses; those are out of the MVP [spec §9].
- The top-bar Create and Join icons and the Add expense button from Home are not shown here; confirm that is intended.
- "Join with a link or code" has no link in the mockup.
