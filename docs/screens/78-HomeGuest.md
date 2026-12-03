# Home, guest banner

![Home, guest banner](78-HomeGuest.png)

**Screen ID:** State of S-HOME-01. **Flow:** Home

## Purpose
Home for someone who chose "Continue without an account". It works fully, and a banner keeps asking them to add a phone number so their groups are not lost with the device.

## How you get here and where it goes
- From: Sign in ("Continue without an account"), app launch, the Groups tab.
- To: Guest upgrade (Add), Group (a group card), Join with code (QR icon), New group (create icon), Add expense (floating button), Activity and Account tabs.

## Components
- **Top bar**: greeting "Good evening", title "Your groups", a Join icon (scan QR or enter code) and a Create group icon.
- **Guest banner**: "Add your phone number so you never lose your groups" with an **Add** chip.
- **Overall card**: "Overall, you are owed" and "QAR 81.66" in green.
- **Filter chip**: "All groups".
- **Group card** Villa 14 flatmates: "Home · 3 members", "QAR 43.34 ↑ You owe", line "You owe Sara QAR 43.34".
- **Group card** Katara weekend: "Trip · 5 members", "QAR 125.00 ↓ You are owed", line "Ali owes you QAR 50.00 · Noor owes you QAR 30.00 · +2 more".
- **Settled groups** collapsed row with a count of 1.
- **Add expense** floating button.
- **Bottom nav**: Groups (current), Activity (badge 3), Account.

## Business logic
- Guest account (no phone): banner "Add your phone number so you never lose your groups" until a phone is added [handbook S-HOME-01, T03].
- Continue without an account gives full use of the app [handbook S-ONB-02, T03].
- Upgrading keeps everything: phone and 6-digit code with the same rules as sign-in; a phone that already has an account links to it; matching placeholders are claimed too [PF-21].
- Header: "Overall, you are owed ..." (green) / "Overall, you owe ..." (red) / "You are all settled up" (grey), one line per currency [handbook S-HOME-01, copy.md].
- Filter chip: All groups / Outstanding balances / Groups you owe / Groups that owe you; it re-filters the list and leaves the header unchanged [handbook S-HOME-01].
- Group cards sorted by last activity, showing your balance and the top 2 debts involving you, then "+2 more" [handbook S-HOME-01].
- Settled groups and Archived groups are collapsed sections [handbook S-HOME-01].
- No ads, upsells, Pro badges or trial offers [T49].
- Balances are computed from EntryShare, never stored [HANDOFF §3].
- Worked numbers: −43.34 + 125.00 = 81.66, matching the overall card.

## Open points
- The handbook's top bar has Search; search is v1, so it is left out [HANDOFF §2].
- The handbook's pinned "Non-group expenses" card is left out because non-group expenses are not in the MVP [spec §9].
- This guest is a device account in the app; browser guests are a different identity (GuestSession) and cannot record payments [spec §6, §9]. Whether a device guest can record payments is not stated.
- The Katara card's "+2 more" hides QAR 45.00 owed by two others; not checkable from the mockup.
- Names, groups and amounts are placeholder data.
