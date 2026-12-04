# UI modernisation tracking

Branch: `feat/ui-modernize` (from `dev` at 4a48460)
Definition of done per task: [done.md](done.md)
Source: emulator review on 2026-12-04, comparing every built screen with its mockup in `docs/screens`.

Scope: the 10 screens already built in `apps/mobile`. Restyle and motion only. No new features, no copy changes,
no change to money logic in `app-core`.

| # | Task | Status | Commit |
|---|---|---|---|
| 1 | Foundation: icons, haptics, motion helpers, reduced motion | done | 33d8b05 |
| 2 | Core components: Button, Chip, TopBar, Banner, Avatar, TextField, NumberPad, Screen, section labels | done | bc34d86 |
| 3 | Money display: hero amounts, amount + direction stack, pop on change | done | 0ebedc5 |
| 4 | Home: greeting, overall hero, group cards, settled toggle, empty state | done | 053ea64 |
| 5 | Group: balance hero, avatar stack, entry rows, floating button, settled moment | done | 36a3ebe |
| 6 | Add expense: large amount, currency pill, chips with icons | done | 2827306 |
| 7 | Paid by and Split: animated check/radio, consistent avatars, amount fields, total footer | done | 95b6b63 |
| 8 | Balances: On badge, transfer cards, person rows | done | dd452d5 |
| 9 | Record a payment: hero amount, success feedback | done | 208bb15 |
| 10 | Profile, New group, Add members: chips, member rows, add on Return | done | 4f39209 |
| 11 | Navigation: sheet-style slide up for New group and Add expense | done | 2f38093 |
| 12 | Verify: checks, simulator walkthrough, screenshots, tracking, PR | done, PR open | 0259e0b |

## Decisions made while building

- Motion uses React Native's built-in `Animated` and `LayoutAnimation`, not Reanimated: no Babel plugin,
  works in Expo Go and in Jest as is, and the effects needed are simple (scale, fade, slide).
- Icons: Feather set from `@expo/vector-icons` (ships with Expo, line style closest to the mockups).
- Animations change only transform and opacity. Text always shows the final value at once, so screen readers
  and tests never see an in-between number. "Amounts count up" from the review became "amounts pop" for this reason.
- When the system "Reduce motion" setting is on, slides and pops are skipped; content just appears.
- "Simplify debts" stays a status badge, not a toggle: turning it off is not built yet (pairwise debts are deferred),
  and a switch that does nothing would mislead.
- Disabled primary buttons turn neutral (raised surface, muted text) instead of a dimmed yellow, which looked muddy.
- Record a payment keeps the number pad and buttons in a fixed footer (as Add expense does); before, Record sat
  below the fold. Payment methods and currencies scroll in one row instead of wrapping.
- Equal and Exact chips have no icons: no Feather icon says "equal" or "exact" clearly.
- The user's avatar shows the initial of their own name (as Add members already did), in accent. The mockups
  show "Y" on some screens and the real initial on others; one rule everywhere was the point.

## Found in the walkthrough, fixed

- Record button below the fold on Record a payment.
- Disabled Save expense / Create group looked muddy.
- Keyboard covering Continue / Create group / Done (now fixed by the keyboard-aware Screen).

## Out of scope (listed in the review, but they are features, not restyling)

Bottom tab bar; Percent, Shares and Adjust splits; category and date on expenses; payee payment details with copy;
group settings; light theme; Arabic. The group balance subtitle with several debtors stays a product call
(already listed in `docs/TRACKING.md`).
