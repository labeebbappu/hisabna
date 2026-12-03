# Mobile app, first cycle on one phone: design

Date: 2026-12-03. Size: a project (the first app code in the repo).
Builds on: `docs/superpowers/specs/2026-11-27-hisabna-mvp-design.md` (stack), `docs/HANDOFF.md` (rules), `docs/screens/*.md` (per-screen rules and copy), `docs/design/copy.md` (exact strings).

## Intent

Turn the mockups into a working app that completes one full money cycle on one phone:
create a group, add people, add an expense, see who owes whom, record a payment, see everyone settled.
It uses the real `money` and `ledger` packages, so the split and balance rules are proven in a real app before the server exists.

## Agreed in conversation

- Ten screens, chosen to close the loop (Paid by replaced Expense detail, because without it only you can ever pay):

| # | Screen | Mockup doc |
|---|---|---|
| 1 | Profile (first run) | 12 |
| 2 | Home, with the empty state | 04, 20 |
| 3 | New group | 14 |
| 4 | Add members (names only) | 36 |
| 5 | Group, with the empty and settled states | 05, 84, 85 |
| 6 | Add expense | 06 |
| 7 | Paid by (one or several payers) | 34, 72 |
| 8 | Split options: Equal and Exact | 07, 30, 70 |
| 9 | Balances | 08 |
| 10 | Record a payment | 09, 74 |

- One phone, data stored on the device. No server, no sign-in. This is guest mode, the first auth deliverable (decision 12).
- English only. Arabic and right-to-left are deferred.
- Group's "Settle up" opens Balances (Choose a debt, 68, is not built).
- Work runs as one foundation step, then three parallel screen streams. A server stream is a separate plan.

## Goals

- A person can go Profile → New group → Add members → Add expense (anyone paid, Equal or Exact split) → Balances → Record a payment → "You are all settled up".
- Every amount comes from `@hisabna/ledger` and `@hisabna/money`. Nothing is computed with floating point.
- Data survives closing the app.

## Non-goals (this plan)

Sign-in and Enter code, invites and joining, Activity, Account, Expense detail and edit, delete and restore, Percent/Shares/Adjust splits, more details (category, notes, photos), date picking, multiple currencies in one group, Simplify off, archive, pin and mute, Undo snackbar, push, offline sync, the web app, Arabic, light theme.

## Anti-goals

- A balance that does not sum to zero, or a split that loses or invents a minor unit.
- Saying a payment was "sent". The app records payments.
- Ads, upsells or limits (T49).

## Approaches considered

| | A. Logic in a pure package, thin screens (chosen) | B. Logic inside the app | C. Build the server first |
|---|---|---|---|
| How | New `packages/app-core` holds state, validation, balances and copy; screens only render and call it | Each screen computes its own state | API + database, screens call the API |
| Trade-off | Logic is unit-tested with Vitest and reused by the server and web later; one more package | Faster first screen; logic is copied between screens and hard to test in React Native | Real multi-user sooner; weeks before any screen works |
| Verdict | Chosen: lets three streams share one tested core | Rejected: the streams would diverge | Rejected for this plan: you picked one phone first |

## Decisions made in this design (my calls, please check)

1. **Store:** the whole app state is one JSON document in AsyncStorage, with `bigint` stored as strings. Replaced by the server later.
2. **Tests:** `app-core` uses Vitest like the other packages. The app uses `jest-expo` with React Native Testing Library, because Vitest does not run React Native.
3. **Navigation:** Expo Router. Routes for every screen are created as stubs in the foundation step, so each stream only edits its own files.
4. **Font:** the system font for now. Inter is a follow-up, so its licence can go through the licence check on its own.
5. **Profile currency chips:** QAR, SAR, AED, KWD, BHD, OMR. The default comes from the device region (QA→QAR, SA→SAR, AE→AED, KW→KWD, BH→BHD, OM→OMR), else the locale's currency if supported, else QAR. Never USD or UTC by default when the region is known.
6. **Member names:** 1–40 characters, unique in the group ignoring case. Duplicate message: "There is already a member called Ali. Use a different name, e.g. Ali 2." (the handbook's example says "Ali K.").
7. **Removing a member:** only a placeholder who is in no entry. Message: "Hamad is part of an expense, so they can't be removed."
8. **Over-assigned amounts** (handbook only gives "short" and "left"): "You are QAR 10.00 over." and "QAR 10.00 too much." Footer: "QAR 110.00 of QAR 100.00 — QAR 10.00 over".
9. **Single-person expense:** "This expense only involves you, so it doesn't change any balance." when it is you, otherwise the person's name.
10. **Record a payment** shows no payee bank details (no accounts yet), and its info line drops "Sara will be asked to confirm".
11. **Home** has no Add expense button and no bottom navigation in this plan: both lead to screens not built yet. "Join with a link or code" is hidden.
12. **Guest identity:** the person using the app is a guest. `profile.id`, made once with `newId()` on the Profile screen and saved with the state, is the guest's identity: every group membership and entry share points at it, and it never changes (editing the profile keeps it). When email and password sign-in arrives (the next auth deliverable, replacing the handbook's phone code), signing up upgrades this guest by linking `profile.id` to the new account, so no group or entry has to be rewritten. Edge cases: (a) a guest's data lives only on this phone, so deleting the app or clearing its storage loses it with no recovery until sign-up exists; (b) unreadable saved state is kept aside, never overwritten (Task 4 store); (c) the owner `Member.name` is a copy taken when the group is made, so renaming the profile leaves it stale, which this plan accepts because the app always shows the owner as "You".

## Left to the builder

Component styling inside the token palette, file-internal helpers, test fixture names, and the exact Expo SDK version (current stable from `create-expo-app`).
