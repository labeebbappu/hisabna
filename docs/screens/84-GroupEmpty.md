# Group, just created

![Group, just created](84-GroupEmpty.png)

**Screen ID:** State of S-GRP-01. **Flow:** Groups

## Purpose
A group that was just created with only the creator in it and no expenses. It points the user at the two things to do next: invite people and add the first expense.

## How you get here and where it goes
- From: New group (after creating, if nobody is added); Home.
- To: Invite (Invite chip), Add expense (floating button), Home (Back).

## Components
- **Top bar**: Back and the group name "Villa 14 flatmates".
- **Header card**: group avatar, "Villa 14 flatmates", "Home · 1 person".
- **Only-you card**: "Only you are here", "Invite people so you can split costs.", and an **Invite** chip.
- **Empty state**: "No expenses yet" and "Add the first one."
- **Add expense** floating button.

## Business logic
- Group state "only you": "You're the only one here. Add members or share the link." [handbook S-GRP-01].
- Group state "no entries": "No expenses yet. Add the first one." [handbook S-GRP-01].
- Header shows photo, name, type and "N people" [handbook S-GRP-01].
- Owners and Editors can add; Viewer is not in the MVP [handbook S-GRP-01, spec §9].
- An expense needs at least 2 different people, so with only one member nothing will change any balance until others join [handbook S-EXP-01, T17].
- Notification permission is asked after the first group is created or joined [handbook S-ONB-04].
- No ads, upsells or Pro badges [T49].

## Open points
- The only-you copy differs from the handbook: mockup "Only you are here" / "Invite people so you can split costs." against "You're the only one here. Add members or share the link."
- The handbook's chips (Settle up, Balances and others) and the balance card are not shown in this empty state; whether they are hidden or disabled is not stated.
- The Add expense button is active although an expense with one member would be rejected.
- "Villa 14 flatmates" is placeholder data.
