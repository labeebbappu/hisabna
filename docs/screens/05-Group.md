# Group (S-GRP-01)

![Group (S-GRP-01)](05-Group.png)

**Screen ID:** S-GRP-01 (Group home). **Flow:** Groups

## Purpose
The group's ledger: your balance in this group, the main actions and every entry, newest first.

## How you get here and where it goes
- From: Home (S-HOME-01), invite links, notifications, Activity.
- To: Choose a debt (S-SET-01) via Settle up.
- To: Balances (S-BAL-01) via the Balances chip.
- To: Add expense (S-EXP-01) via the floating button.
- To: Expense detail (S-EXP-02) by tapping an entry (not linked in the mockup).
- To: Group settings (S-GRP-SET) via the settings icon (not linked in the mockup).
- Back: Home.

## Components
- **Top bar**: back, group name "Villa 14 flatmates", settings icon.
- **Balance card**: label "Your balance", QAR 43.34 "↑ You owe Sara", member avatars (3 members), **Settle up** button.
- **Chips**: Expenses (selected), Balances, Members.
- **Entry list, grouped by day**:
  - Today: "Groceries", "Omar paid QAR 90.00", QAR 30.00 "↑ You owe".
  - Yesterday: "Kahramaa bill", "Sara paid QAR 240.00", QAR 80.00 "↑ You owe".
  - Yesterday: "Karahi dinner", "You paid QAR 100.00", QAR 66.66 "↓ You lent".
- **Add expense** floating button.

## Business logic
- Group states: only you: "You're the only one here. Add members or share the link."; no entries: "No expenses yet. Add the first one." [handbook S-GRP-01].
- Entries show date, category icon, description, "Ali paid QAR 300.00" and your effect (lent / borrowed / not involved). Members not in an expense see it in grey as "not involved" [handbook S-GRP-01].
- Payments show as "Sara paid Ali QAR 100.00" [handbook S-GRP-01].
- An amount in a currency other than the group's carries its code, e.g. "KWD 31.200" [handbook S-GRP-01].
- A new entry is highlighted for 2 s with an Undo snackbar for 5 s [handbook S-GRP-01].
- Long-press +: Expense, Payment (and in the handbook Scan receipt, Income/Refund, Transfer) [handbook S-GRP-01].
- An archived group un-archives when it gets a new entry [handbook S-GRP-01, PF-05].
- All balances 0 and no entry for 30 days: "Everyone is settled. Archive this group?" [handbook S-GRP-01].
- Roles in the MVP are Owner and Editor; both can add, edit and settle. Forbidden actions get 403 from the server (T24) [spec §9, HANDOFF §3].
- No ads, Pro badges or paywall (T49) [T49].
- Worked numbers: Groceries 90.00 ÷ 3 = 30.00 each; Kahramaa 240.00 ÷ 3 = 80.00 each; Karahi 100.00 ÷ 3 = 33.33 / 33.33 / 33.34 with the payer (You) taking 33.34, so you lent 100.00 − 33.34 = 66.66. Your net: 66.66 − 30.00 − 80.00 = −43.34, which matches the card. Correct.

## Open points
- The handbook's chips are Settle up, Balances, Totals, Charts, Whiteboard, Export, Search; Totals, Charts, Search, Whiteboard and Export are v1 [HANDOFF §2]. The mockup's "Members" chip is not in the handbook.
- The handbook groups entries by month; the mockup groups by day.
- Scan receipt and Income/Transfer entries (PF-15, PF-16) are not in the MVP flow list [HANDOFF §2, §4].
- The settings icon and entry rows have no links in the mockup.
- The "You" avatar shows "Y" here but "K" (Khalid) on Profile, Activity and Settings.
- Names and the group are placeholder data.
