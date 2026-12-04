# UI modernisation tracking

Branch: `feat/ui-modernize` (from `dev` at 4a48460)
Definition of done per task: [done.md](done.md)
Source: emulator review on 2026-12-04, comparing every built screen with its mockup in `docs/screens`.

Scope: the 10 screens already built in `apps/mobile`. Restyle and motion only. No new features, no copy changes,
no change to money logic in `app-core`.

| # | Task | Status | Commit |
|---|---|---|---|
| 1 | Foundation: icons, haptics, motion helpers, reduced motion | not started | |
| 2 | Core components: Button, Chip, TopBar, Banner, Avatar, TextField, NumberPad, Screen, section labels | not started | |
| 3 | Money display: hero amounts, amount + direction stack, pop on change | not started | |
| 4 | Home: greeting, overall hero, group cards, settled toggle, empty state | not started | |
| 5 | Group: balance hero, avatar stack, entry rows, floating button, settled moment | not started | |
| 6 | Add expense: large amount, currency pill, chips with icons | not started | |
| 7 | Paid by and Split: animated check/radio, consistent avatars, amount fields, total footer | not started | |
| 8 | Balances: On badge, transfer cards, person rows | not started | |
| 9 | Record a payment: hero amount, success feedback | not started | |
| 10 | Profile, New group, Add members: chips, member rows, add on Return | not started | |
| 11 | Navigation: sheet-style slide up for New group and Add expense | not started | |
| 12 | Verify: checks, simulator walkthrough, screenshots, tracking, PR | not started | |

## Decisions made while building

- Motion uses React Native's built-in `Animated` and `LayoutAnimation`, not Reanimated: no Babel plugin,
  works in Expo Go and in Jest as is, and the effects needed are simple (scale, fade, slide).
- Icons: Feather set from `@expo/vector-icons` (ships with Expo, line style closest to the mockups).
- Animations change only transform and opacity. Text always shows the final value at once, so screen readers
  and tests never see an in-between number. "Amounts count up" from the review became "amounts pop" for this reason.
- When the system "Reduce motion" setting is on, slides and pops are skipped; content just appears.
- "Simplify debts" stays a status badge, not a toggle: turning it off is not built yet (pairwise debts are deferred),
  and a switch that does nothing would mislead.

## Out of scope (listed in the review, but they are features, not restyling)

Bottom tab bar; Percent, Shares and Adjust splits; category and date on expenses; payee payment details with copy;
group settings; light theme; Arabic. The group balance subtitle with several debtors stays a product call
(already listed in `docs/TRACKING.md`).
