# UI modernisation: definition of done

Every task is done only when all of its boxes are ticked **and** the shared checks pass.

## Shared checks (every task)

- [x] `pnpm lint && pnpm typecheck && pnpm test` pass.
- [x] No copy changes: every sentence the user reads is the same as before (layout may split it into parts).
- [x] Accessibility kept: every control still has its role and label; amounts with a direction still say it in words
      or an arrow, never by colour alone; tap targets stay at least 44 pt.
- [x] Motion only touches transform and opacity, finishes in 300 ms or less, and is skipped when Reduce motion is on.
- [x] Colours, spacing, radii and type come from `@hisabna/tokens` (through `src/theme.ts`); no hard-coded hex.

## 1. Foundation

- [x] `@expo/vector-icons` and `expo-haptics` added with Expo-compatible versions; licence check passes.
- [x] `src/ui/Icon.tsx`: one Feather icon wrapper, decorative (hidden from screen readers) unless labelled.
- [x] `src/motion.ts`: durations and springs in one place, `useReducedMotion()`, `PressScale`, `FadeIn` (with stagger), `Pop`.
- [x] `src/haptics.ts`: `tap()`, `select()`, `success()`; never throws (devices without haptics stay silent).

## 2. Core components

- [x] Button: shrinks to 0.97 while pressed, light haptic; primary actions can request a success haptic.
- [x] Chip: filled pill (accent when selected, `surface-high` otherwise), no ✓ glyph, optional leading icon, press scale.
- [x] TopBar: Back and Close are round `surface` buttons with chevron and x icons; title bold.
- [x] Banner: info and error icons instead of ⓘ and ⚠; rounded `radius-md`, no border on info.
- [x] Avatar: You is accent-filled, others `surface-high`; sizes sm, md, lg; always the initial of the real name.
- [x] TextField: accent border while focused; supports `onSubmitEditing` and `returnKeyType`.
- [x] NumberPad: delete is an icon; keys scale and tick on press.
- [x] Screen: wraps content in a KeyboardAvoidingView so footers rise above the keyboard.
- [x] SectionLabel: uppercase, letter-spaced label used for every section heading.

## 3. Money display

- [x] MoneyText has sizes (body, large, hero) and colours by direction when one is given.
- [x] AmountStack: amount on top, direction words with arrow below (as in the mockups).
- [x] Amounts pop briefly when their value changes (not on first show).

## 4. Home

- [x] Header shows a time-of-day greeting above "Your groups" and a round + button.
- [x] Overall card: label line plus the total as a hero amount in owe/owed colour; settled shows plainly.
- [x] Group card: name and "Home · 3 members" never wrap under the balance; balance shown as an AmountStack.
- [x] Settled groups row uses a chevron that rotates when opened.
- [x] Empty state uses an icon in the round mark.
- [x] Cards fade in with a short stagger.

## 5. Group

- [x] Balance card: hero amount in owe/owed colour, status line, stacked member avatars.
- [x] Entry rows: icon on the left (receipt for expenses, check for payments), divider rows, amount coloured by effect.
- [x] Floating "Add expense" has a plus icon. (No shadow: the tokens have no shadow colour, and on the Ink background it would not show.)
- [x] New entries fade in; the balance pops when it changes.
- [x] When my balance in the group reaches zero after an entry, a settled check animates in with a success haptic.

## 6. Add expense

- [x] Amount uses the largest display size with the currency in a pill beside it.
- [x] Paid by and Split chips carry icons.
- [x] Split preview line fades when it changes.

## 7. Paid by and Split

- [x] Radio and checkbox are drawn controls that animate when toggled (no ◉ ○ ☑ ☐ glyphs).
- [x] Every person row shows the same avatar as everywhere else (You is accent, real initial).
- [x] Amount fields are one rounded pill with the currency prefix inside.
- [x] Total footer uses a check icon and owed colour when balanced.
- [x] Split rows show avatars too.

## 8. Balances

- [x] "Simplify debts" shows an accent "On" badge.
- [x] Transfer cards: avatar, line, amount, and a full-width Settle up when it involves me.
- [x] Person rows: avatar, name, AmountStack; the full sentence stays as the row's accessibility label.

## 9. Record a payment

- [x] Large avatar and hero amount, as in the mockup.
- [x] Recording plays a success haptic.

## 10. Profile, New group, Add members

- [x] Profile: large avatar previews the initial and pops as the name changes.
- [x] New group: Type chips with icons; currency chips in one horizontal row.
- [x] Add members: Return adds the name; members slide in and out with a layout animation; remove is an x icon.

## 11. Navigation

- [x] New group and the Add expense flow open sliding up from the bottom; other screens slide from the side.

## 12. Verify and hand over

- [x] Full cycle walked on the iOS simulator; screenshots of each screen saved and compared with the mockups.
- [x] `docs/TRACKING.md` and this folder's TRACKING.md updated.
- [ ] PR opened into `dev` with screenshots and how it was tested.
