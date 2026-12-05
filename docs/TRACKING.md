# Build tracking

Plan: docs/superpowers/plans/2026-11-27-money-ledger-core.md
Branch: work now flows through task branches into `dev` (see docs/WORKFLOW.md); tasks 1-9 landed before the split on `main`

| # | Task | Status | Commits |
|---|---|---|---|
| 1 | Monorepo scaffold, licence, CI | done, reviewed | 49b7d69, fd98cb6 |
| 2 | money: currencies and limits | done, reviewed | 1bd81c1 |
| 3 | money: parse and format | done, reviewed | 006cae7 |
| 4 | ledger: types and validation | done, reviewed | 2e0844c |
| 5 | Equal split | done, reviewed | e0b4dfd |
| 6 | Exact, Percent, Shares, Adjustment | done, reviewed | 26d2dde |
| 7 | Balance engine | done, reviewed | aba4622 |
| 8 | Simplify debts | done, reviewed | 08ab083 |
| 9 | Property-based invariant tests | done, reviewed | cd0a10f, c22c230 |
| 10 | Lint rules and licence check | done, reviewed | (this PR) |
| F | Final whole-branch review | done, reviewed | branch fix/final-review-fixes |
| D | Design: tokens package, screen mockups and design docs | done, reviewed | PR #5 (branch feat/design-tokens); details in docs/design/TRACKING.md |

Docs:
- `docs/data-model.md`: MVP ER diagram approved 2026-12-03, input to the DB schema task. Follow-ups in its §7: log retention vs Qatar Law 13 of 2016, partition log tables before launch, write-off allocation (screen 44 open point). Screen notes' spec §7 rule citations renumbered to match the spec.
- Decided 2026-12-03: auth is guest mode first, then email + password + emailed code; phone OTP, Google and Apple are not the MVP path (spec §5, §8 step 3, §9; data model §2). Sign-in screens 02, 03, 23, 24, 49, 82 still show phone OTP; update them when account auth is built. An email sending provider replaces the OTP provider as the open choice.
- Decided 2026-12-03: strict atomicity (one `SERIALIZABLE` transaction per operation) and a log for every transaction (`OperationLog` + trigger-written `RowChange`). Spec §7 rules 6, 8, 9; data model §4.

Open items:
- product spec rev 18 PDF; email sending provider (was: OTP provider); hosting region.
- commit 4eb8b1e (chore: add build tracking... on dev) lacks Signed-off-by: recorded exception; add a DCO check in CI (WORKFLOW.md follow-up).
- deferred from final review: Equal vs Shares 1:1 odd-unit rule (needs spec rev 18), percent-input parser, error context personId, CI `permissions: contents: read`.
- handbook v1.0 comparison, deferred (details in design doc §11):
  - full ISO 4217 table with verified decimals (line 5195)
  - structured error data for T12-T15 (PAID_MISMATCH / SPLIT_MISMATCH / PERCENT_NOT_100)
  - pairwise debts when Simplify is off (T29)
  - Income/Refund (PF-15) and Transfer (PF-16) entry types
  - rescale Exact amounts on edit (T18)
  - base-currency conversion (v1)
  - description/notes/member limits (lines 5134, 5138, 5198)
  - percent input parser with 2 decimals (line 5173)
  - calculator expressions (line 5193); digit display setting (line 3687)
  - developer decisions: §7.4 vs T39, 0% payer, fallback target (PF-02 vs S-EXP-SPLIT), negative-diff spreading

# Mobile one-phone cycle

Plan: docs/superpowers/plans/2026-12-03-mobile-one-phone-cycle.md
Design: docs/superpowers/specs/2026-12-03-mobile-one-phone-cycle-design.md
Auth: this cycle is guest mode, the first auth deliverable; `profile.id` is the guest identity (design decision 12). Email and password sign-in with an emailed code comes next.

Tasks were built on stream branches and merged into `feat/mobile-one-phone`; only that branch becomes a PR.

| # | Task | Branch | Status |
|---|---|---|---|
| 1 | app-core: state, actions, persistence | feat/mobile-one-phone | done |
| 2 | app-core: keypad and expense draft | feat/mobile-one-phone | done |
| 3 | app-core: balances, home summary, payments | feat/mobile-one-phone | done |
| 4 | mobile foundation: Expo, theme, UI kit, store | feat/mobile-one-phone | done |
| 5 | Profile and Home | feat/mobile-one-phone | done |
| 6 | New group and Add members | feat/mobile-one-phone | done |
| 7 | Add expense, Paid by, Split | feat/mobile-one-phone | done |
| 8 | Group, Balances, Record a payment | feat/mobile-one-phone | done |
| 9 | Full-cycle test and device run | feat/mobile-one-phone | done (cycle test passes, iOS export bundles; the manual walkthrough on a device is still owed) |

## Deferred and open questions

Open product questions:
- T31 overpay sentence ("…Ali will then owe Sara QAR 20.00.") is wrong in groups of 3+ when Simplify reroutes; suggest "You will then be owed QAR 20.00."
- Copy to sign off: "Settled up" on a Home card; "Settled groups (N)"; Profile label "Name"; the phone sentence dropped from Profile under guest mode.
- A new group with no entries reads "Settled up" on its Home card.
- Unreadable saved state recovers silently to first-run Profile.
- Sign in and Enter code mockups need a redraw for email auth.
- Group "Your balance" card when You have several debts in the group: how to summarise them is a product call, left as is.

Owed:
- Manual device walkthrough of the cycle, plus a kill/reopen persistence check.
- Watch for double SafeAreaView padding. (Missing KeyboardAvoidingView: fixed in the UI modernisation, every Screen is keyboard-aware.)

Deferred follow-ups:
- Discard-expense confirm on Close (screen 06).
- Persistence banner for the `blocked` state says "keep the app open"; restarting is the real fix.
- Overpay warning uses the error-tone Banner; it needs a warning tone.
- Rounding-note wording when 1 unit is left over ("first people … 0.01 each").
- Duplicated UI helpers (length, close/back, pill style, membersInOrder): move to src/ui and app-core. (CreateIcon is gone: the top bar exports `TopBarButton`.)
- Members: removeError is not cleared on typing. (Add on Return: done in the UI modernisation.)
- Balances transfer card: accessibilityLabel on a non-accessible View.
- lightningcss-* licence prefix is broad.
- app.json template leftovers; icon attribution before any store build.
- Open jest handles ("worker failed to exit gracefully"); investigate with `--detectOpenHandles`.
- Test gaps: default currency chip selection; "edit keeps id" screen test; cycle.test:43 `[0]` ambiguity; assert Flat absent before expanding; personName 'Unknown'; NO_PROFILE in addExpense.
- deserialize doesn't check date shape.

Data-model naming map (app-core local store → docs/data-model.md, for the later sync task):
- `Entry.kind` vs `type`.
- PaymentMethod 'bank' | 'other' vs 'iban'.
- `Group.currency` vs `base_currency`.
- GroupType has no 'work'.
- `Member.isPlaceholder` vs `Participant.kind`.
- No `join_seq`.
- State is version 1, so a migration is possible.

# UI modernisation

Branch: `feat/ui-modernize`. Tracking: `docs/ui-modernize/TRACKING.md`; definition of done: `docs/ui-modernize/done.md`.
Restyle and motion for the 10 built screens, matched to the mockups: Feather icons, filled chips, hero amounts
coloured by direction, avatar rows, drawn checks, keyboard-aware screens, press scale, fade-ins, amount pops,
a settled-up moment, sheet transitions and haptics. Reduce motion is respected. No copy or money-logic changes.
Status: all 12 tasks done; PR into `dev` open.

# Members from contacts

Branch: `feat/members-from-contacts` (stacked on `feat/ui-modernize`, PR #10).
Spec: `docs/superpowers/specs/2026-12-04-add-members-from-contacts-design.md`; plan: `docs/superpowers/plans/2026-12-04-add-members-from-contacts.md`.
Add members has "Choose from contacts" (the phone's own picker, legacy `expo-contacts` API so iOS asks for no
permission; Android asks once). The member keeps the name and the phone number (E.164, `libphonenumber-js`,
local numbers take the device region's country, Qatar by default); several numbers ask "Which number?"; the
same number twice in a group is blocked. Saved state stays `version: 1`.
Done: PDF statements (below).

# PDF statements

Branch: `feat/pdf-statements`. Spec: `docs/superpowers/specs/2026-12-04-pdf-statements-design.md`;
plan: `docs/superpowers/plans/2026-12-04-pdf-statements.md`.
Balances has "Send statements" when someone has money to settle. Each person's PDF (expo-print from an HTML page,
shared with expo-sharing, named "Hisabna - <group> - <person>.pdf") shows their balance, the simplified payments
they are part of and every entry they paid into or owed on, with a Balance row that equals the headline. The PDF
names everyone by name. Moves a per-person PDF statement into v1 (HANDOFF updated); other export formats stay out.
Known: on the iOS simulator the share menu takes about 6–8 s to appear; "Preparing…" stays while the menu is open.

# CI: ledger test timeout

Branch: `fix/ledger-test-timeout`. The ledger's exhaustive and property tests take under a second alone but timed
out at 5.7 s on CI (PR #12), where turbo runs every package's lint, typecheck and tests at once. The ledger test
timeout is now 30 s (`packages/ledger/vitest.config.ts`). Done.

# Fixing mistakes

Branch: `feat/fix-mistakes`. Spec: `docs/superpowers/specs/2026-12-04-fix-mistakes-design.md`;
plan: `docs/superpowers/plans/2026-12-04-fix-mistakes.md`.
Entry rows open an Expense detail page: who paid and what each person owes, and a history newest first (added,
each change old → new, deleted, restored). Expenses can be edited with the Add expense form, prefilled, with a
"What will change" card; payments can only be deleted. Delete asks first, then the group shows an Undo bar for
5 seconds and a "Deleted (N)" list restores any entry exactly. Deleted entries count nowhere (balances, Home,
statements, PDF). Saved state stays `version: 1`: entries gain optional `deletedAt`, `history` and, for Equal
splits, `splitWith` (who the split was between, since rows with a zero share are not kept).

# Simpler Add expense

Branch: `feat/simple-expense`. Spec: `docs/superpowers/specs/2026-12-05-simple-expense-design.md`;
plan: `docs/superpowers/plans/2026-12-05-simple-expense.md`.
Paid by is three buttons on the Add/Edit expense form: You (default), Other (a "Who paid?" sheet of the other members;
the button then shows their name) and Multiple (the Who paid? page with an amount per person, e.g. 200 = A 50 + B 150;
the button then shows "N people"; one real payer goes back to You or their name). Other and Multiple are off in a
group of one. Decided 2026-12-05: every expense splits equally between all current members; the Split page and the
Exact split choice are gone from the app (app-core still reads saved Exact splits). Editing an older expense re-splits
it between today's members. A blinking cursor follows the amount on Add/Edit expense and Record a payment (solid under
Reduce motion, hidden from screen readers).

Owed: device check of the three buttons, the sheet and the cursor (simulator and Android).

Docs (2026-12-05): `docs/screens` pictures 06, 09, 34, 35 and 72 retaken as iPhone simulator screenshots of the app, new 86 (Paid by: Other) and 87 (Add expense, two payers); split screens 07, 30–33, 70, 71 and 73 marked removed; 26, 67 and 76 note the new form.

Form focus (2026-12-05): typing the description hides the amount cursor (one cursor at a time); while the on-screen keyboard is up the number pad steps aside (a hardware keyboard keeps it); tapping the amount closes the keyboard. Form errors sit under the amount so the pad never hides them. Edit expense shows "See what will change ⌄" above the pad while the card is out of view; it scrolls to the card.
