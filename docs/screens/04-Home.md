# Home (S-HOME-01)

![Home (S-HOME-01)](04-Home.png)

**Screen ID:** S-HOME-01 (Home, groups list). **Flow:** Home

## Purpose
Shows where the user stands overall and in each group, and gives one-tap access to every group and to adding an expense.

## How you get here and where it goes
- From: App launch (signed in), the Groups tab, Enter code (returning user), First action.
- To: Group (S-GRP-01) by tapping a group card.
- To: Join with code via the QR/join icon; New group (S-GRP-NEW) via the create icon.
- To: Add expense (S-EXP-01) via the floating button.
- To: Activity (S-ACT-01) and Account (S-ACC-01) via the bottom navigation.
- Long-press a card: Home, group menu (pin, mute, archive).

## Components
- **Top bar**: greeting "Good evening" and title "Your groups"; icons for Join a group (scan QR or enter code) and Create group.
- **Overall card**: label "Overall", line "Overall, you are owed" and amount QAR 81.66 in the owed colour.
- **Filter chip**: "All groups" with a dropdown.
- **Group card, Villa 14 flatmates**: avatar, "Home · 3 members", QAR 43.34 "↑ You owe"; detail "You owe Sara QAR 43.34".
- **Group card, Katara weekend**: "Trip · 5 members", QAR 125.00 "↓ You are owed"; detail "Ali owes you QAR 50.00 · Noor owes you QAR 30.00 · +2 more".
- **Settled groups row**: collapsed, count 1.
- **Add expense** floating button.
- **Bottom navigation**: Groups (current), Activity (badge 3), Account.

## Business logic
- Header copy: "Overall, you are owed QAR 286.67" (green) / "Overall, you owe QAR 120.00" (red) / "You are all settled up" (grey); one line per currency [handbook S-HOME-01, copy.md].
- Filter chip options: All groups / Outstanding balances / Groups you owe / Groups that owe you; filtering never changes the header [handbook S-HOME-01].
- Cards are ordered by last activity and show your balance, the top 2 debts involving you and "+N more" [handbook S-HOME-01].
- Settled groups and archived groups sit in collapsed sections; adding an entry to an archived group un-archives it [handbook S-HOME-01, PF-05].
- Long-press: Pin to top / Mute notifications / Archive; these flags are per user (MemberPrefs) [handbook S-HOME-01, spec §6].
- Cached groups show at once, then refresh. Offline: "Offline — may change after sync" [handbook S-HOME-01, copy.md].
- Guest account (no phone): banner "Add your phone number so you never lose your groups" until added [handbook S-HOME-01, T03].
- Balances are computed from EntryShare rows, never stored [HANDOFF §3].
- No ads, upsell cards, Pro badges or trial offers (T49) [handbook S-HOME-01, T49].
- Worked numbers: Villa 14 net is −43.34 and Katara weekend is +125.00, so the overall is 125.00 − 43.34 = QAR 81.66. Correct, 2 decimals.

## Open points
- Search (S-SRCH-01) and the pinned "Non-group expenses" card are in the handbook but out of the MVP (search is v1; Friends and non-group expenses moved to a fast follow) [HANDOFF §2, spec §9].
- The "Archived groups" section is not drawn.
- The handbook's floating button asks "which group, or 'No group'"; with non-group expenses out, it should ask which group only. The mockup goes straight to Add expense for Villa 14.
- Katara weekend's "+2 more" hides QAR 45.00 of the 125.00; the hidden debts are not shown anywhere on this screen.
- Names (Sara, Ali, Noor) and group names are placeholder data.
