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

| # | Task | Branch | Status |
|---|---|---|---|
| 1 | app-core: state, actions, persistence | feat/mobile-one-phone | done |
| 2 | app-core: keypad and expense draft | feat/app-core-draft | done |
| 3 | app-core: balances, home summary, payments | feat/app-core-balances | done |
| 4 | mobile foundation: Expo, theme, UI kit, store | feat/mobile-foundation | done |
| 5 | Profile and Home | feat/mobile-onboarding | done |
| 6 | New group and Add members | feat/mobile-onboarding | done |
| 7 | Add expense, Paid by, Split | feat/mobile-add-expense | done |
| 8 | Group, Balances, Record a payment | feat/mobile-settle | done |
| 9 | Full-cycle test and device run | test/mobile-cycle | done (cycle test passes, iOS export bundles; the manual walkthrough on a device is still owed) |
