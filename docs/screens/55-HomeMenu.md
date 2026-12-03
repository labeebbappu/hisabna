# Home, group menu

![Home, group menu](55-HomeMenu.png)

**Screen ID:** State of S-HOME-01 (long-press on a group card). **Flow:** Home.

## Purpose
A long-press on a group card opens a menu to pin, mute or archive that group. These only change the user's own list.

## How you get here and where it goes
- From: Home, by long-pressing a group card.
- To: back to Home after a choice; "Mute notifications" leads to "Mute a group" (duration choice).

## Components
- **Background (dimmed Home):** greeting "Good evening", "Your groups", Overall card QAR 81.66 (owed colour), and group cards: Villa 14 flatmates, 3 members, QAR 43.34 (you owe); Katara weekend, 5 members, QAR 125.00 (owed to you); Office lunch, 8 members, QAR 0.00.
- **Scrim:** dims Home behind the sheet.
- **Bottom sheet "Group menu":** handle, group avatar and name "Villa 14 flatmates".
- **"Pin to top":** pins the group at the top of the list.
- **"Mute notifications":** mutes this group's pushes.
- **"Archive group":** moves it to Archived groups.
- **Caption:** "Pin, mute and archive only change your own list. Other members aren't affected."

## Business logic
- Long-press a card offers Pin to top / Mute notifications / Archive. [handbook S-HOME-01]
- Pin, mute and archive are per-user flags stored in `MemberPrefs`; `Group.archived_at` stays group-wide. [spec §6, HANDOFF §6.5]
- An archived group moves to "Archived groups"; adding an entry in it un-archives it. [handbook S-HOME-01, PF-05]
- Mute lasts 1 hour, 8 hours or until turned back on; pushes are dropped and Activity still records everything. [PF-24]
- Overall header: one line per currency, "Overall, you are owed QAR ..." / "you owe" / "You are all settled up". [handbook S-HOME-01, copy.md]
- Worked numbers: 125.00 owed to you minus 43.34 you owe = QAR 81.66 owed to you, which matches the Overall card.
- No ads, upsells or Pro badges. [T49]

## Open points
- The Overall card shows only the amount; the handbook copy is the full sentence "Overall, you are owed QAR 81.66".
- The handbook's group-wide Archive (danger zone, PF-05) and this per-user Archive need distinct names or behaviour.
- Group names, member counts and amounts are placeholder data.
