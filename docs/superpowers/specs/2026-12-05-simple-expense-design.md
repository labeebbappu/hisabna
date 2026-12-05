# Simpler Add expense: Paid by buttons, always-equal split, amount cursor

Date: 2026-12-05. Status: approved by the user in conversation (3 buttons, no old data, new members not added to old bills).

## Why

The user couldn't find "Multiple people" behind the Paid by page. A common case is one bill paid by two people
(bill 200: A paid 50, B paid 150), and someone else in the group records it. The user wants every bill split
equally between everyone in the group; anyone who wants a different split makes a new group. The amount on Add
expense and Record a payment has no cursor, so it doesn't look like you can type into it.

## Goals

- Paid by on the Add/Edit expense form is three buttons: **You**, **Other**, **Multiple**.
  - You: the default; you paid the whole bill.
  - Other: opens a list of the other members; pick one and return to the form. The button then reads the name (e.g. "Sara").
  - Multiple: opens the existing Paid by page already in "Multiple people" mode, where each person's amount is typed.
    The button then reads "2 people".
  - With only one member, Other and Multiple are disabled.
- Every new or edited expense is split equally between all current group members. The Split chip and Split page go away;
  the form shows a line like "Split equally between everyone: QAR 66.67 each".
- A blinking cursor after the amount on Add expense, Edit expense and Record a payment.

## Non-goals

- No change to Record a payment's who-pays-whom rules (still opened from Settle up on Balances).
- No exact/percent/shares split. Existing saved data with other splits: the user says there is none; no migration or warning.
- New members are not added to old bills. An edit re-splits between the members at the time of the edit
  (the builder's call: editing an old bill uses today's members, since that's what "everyone" means on the form).

## Approaches

- **A. Three buttons on the form, small pages behind them (picked).** Reuses the tested Paid by page; little new UI.
- B. Payer lines inline on the form with the number pad typing into the tapped line. Fewer screens but crowded and much more work.

## Design notes for the builder

- app-core: the draft's split becomes "equal, all members" always; `checkSplit` input stays but the UI always passes all
  member ids. Keep the exact-split code path only if removing it is risky; otherwise delete the unused branch and its tests.
- The Other picker can be a ChoiceSheet or a small route; builder's call, matching the existing Paid by page style.
- Paid by "multiple" page: drop the One person / Multiple chips; the form's buttons choose the mode. Back from the page
  with fewer than two payers ticked keeps Multiple but the form shows the existing payers error.
- Cursor: a thin accent-coloured bar after the digits that blinks (~1s); hidden from screen readers; respects reduce-motion
  (shown solid). Shared component used by ExpenseForm and settle.tsx.
- Update tests (Jest + Vitest) and docs/TRACKING.md.
