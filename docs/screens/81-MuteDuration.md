# Mute a group

![Mute a group](81-MuteDuration.png)

**Screen ID:** State of S-HOME-01 (long-press menu, PF-24). **Flow:** Notifications

## Purpose
The user silences push notifications from one group for a while, without leaving it or losing any history.

## How you get here and where it goes
- From: Home, long-press a group card (Home, group menu), then Mute.
- To: Home (pick a duration or dismiss the sheet).

## Components
- **Background**: Home with the Overall card (QAR 81.66) and group rows Villa 14 flatmates (QAR 43.34 owed by you), Katara weekend (QAR 125.00 owed to you) and Office lunch (QAR 0.00).
- **Bottom sheet** over a scrim, with a handle.
- **Sheet header**: group avatar, "Mute Villa 14 flatmates", "You'll still see changes in Activity".
- **Options**: "For 1 hour", "For 8 hours", "Until I turn it back on".
- **Caption**: "Quiet hours 23:00–07:00 apply to every group on top of this."

## Business logic
- Mute choices: 1 hour / 8 hours / until I turn it back on; pushes for that group are dropped and Activity still records everything [PF-24].
- Quiet hours default 23:00–07:00 local time; notifications inside quiet hours are held and delivered together when they end [PF-24, HANDOFF §8].
- Long-press on a Home card offers Pin to top / Mute notifications / Archive [handbook S-HOME-01].
- Mute is a per-user flag stored in MemberPrefs, not on the group [spec §6, HANDOFF §6.5].
- Never notify a user about their own action [T50].
- Worked numbers: −43.34 + 125.00 + 0.00 = 81.66, matching the Overall card.

## Open points
- PF-24 says muted pushes are "dropped"; whether they are delivered when the mute ends is not stated (the mockup implies not).
- How a muted group is marked on Home, and how to unmute, is not shown.
- Group names and amounts are placeholder data.
