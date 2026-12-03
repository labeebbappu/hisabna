# Activity (S-ACT-01)

![Activity (S-ACT-01)](10-Activity.png)

**Screen ID:** S-ACT-01 (Activity feed). **Flow:** Activity

## Purpose
The full, unlimited history of every change in the user's groups, with Restore and Confirm actions inline.

## How you get here and where it goes
- From: the Activity tab, notifications, Record a payment (after recording).
- To: Expense detail (S-EXP-02) or Group (S-GRP-01) by tapping an item.
- To: Confirm payment via "Confirm received".
- Bottom navigation: Groups (Home), Activity, Account.

## Components
- **Title**: "Activity".
- **Filter chips**: All (selected), Only me involved, By group (dropdown).
- **Section "Today"**:
  - Omar: "Omar recorded a payment of QAR 20.00 to you", "Katara weekend · by Fawran", **Confirm received** chip, "Just now" (unread, bold).
  - Omar: "Omar added 'Groceries' in 'Villa 14 flatmates'", "You owe QAR 30.00", "2 h ago" (unread, bold).
  - You: "You recorded a payment of QAR 43.34 to Sara", "Villa 14 flatmates · waiting for Sara to confirm", "3 h ago".
- **Section "Yesterday"**:
  - Omar: "Omar deleted 'Water delivery' (QAR 25.00)", **Restore** chip, "9:30 pm".
  - Sara: "Sara edited 'Kahramaa bill'", "QAR 230.00 to QAR 240.00 · You owe QAR 80.00", "8:12 pm".
  - You: "You added 'Karahi dinner' in 'Villa 14 flatmates'", "You are owed QAR 66.66", "7:40 pm".
  - Sara: "Sara joined 'Villa 14 flatmates'", "Invited by link", "9:05 am".
- **Caption**: "Every change is logged and the history can't be cleared."
- **Bottom navigation**: Groups, Activity (current), Account.

## Business logic
- Reverse-chronological feed: avatar, sentence, money effect, time; paged with no cap (5,000 events all reachable) [handbook S-ACT-01].
- Copy patterns: "Ali added 'Taxi' in 'Audit Trip'. You owe QAR 33.33." / "Omar deleted 'Dinner' (QAR 90.00)." [Restore] / "Sara recorded a payment of QAR 100.00 to you." [Confirm received] [handbook S-ACT-01].
- Filters: All / Only me involved / By group. Unread items are bold; the tab badge caps at "99+" [handbook S-ACT-01].
- Restore brings the entry back with the same ID and history; balances return exactly; both actions are logged, e.g. "Sara restored 'Hotel Doha'" (T21). Entries can be restored for 1 year [handbook S-ACT-01, PF-04, T21].
- Confirm received sets the payment status to Confirmed [handbook S-ACT-01].
- The activity log is append-only; the feed cannot be cleared [HANDOFF §3, handbook S-ACT-01 Must not].
- Your own actions appear here but never trigger a notification (T50) [T50, PF-08].
- Repeat edits by the same person within 60 s merge into one entry and one notification (T20) [T20, spec §7.7].
- Worked numbers: Groceries 90.00 ÷ 3 = 30.00; Kahramaa 240.00 ÷ 3 = 80.00; Karahi you lent 100.00 − 33.34 = 66.66. Correct.

## Open points
- The handbook also has a search box on this screen; search is v1 [HANDOFF §2].
- Home and Group still show "You owe Sara QAR 43.34", while this feed shows that payment already recorded 3 h ago; payments count at once, so the screens show different moments.
- The "You" avatar is "K" here but "Y" on Group, Split and Balances.
- Names, groups and times are placeholder data.
