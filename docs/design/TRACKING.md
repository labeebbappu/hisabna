# Design tracking

Branch: feat/design-tokens
Scope: English MVP first. Arabic and right-to-left are deferred, not dropped.
Mockups live in a private design canvas (not linked here). The design system is a private reference page. Both follow `packages/tokens`.

## Work items

| # | Item | Status | Notes |
|---|---|---|---|
| 1 | Palette: Ink `#101820` + Signal yellow `#FEE715` | done | Chosen over amber. Dark default, light theme. |
| 2 | `@hisabna/tokens` package | done | Typed tokens, generated `tokens.css` (type classes prefixed `type-`), `accent-edge` outline token for the light theme, 44 tests (contrast in both themes, CSS completeness and sync). |
| 3 | Design system reference page | done | Tokens, Button, TextField, AmountTag, cover. Private. |
| 4 | Mockups, first pass (S-IDs from HANDOFF.md) | done | 85 screens on the canvas. |
| 5 | Handbook check (92-page PDF vs mockups) | done, first pass | Four independent readers, one per screen area. |
| 6 | Fix round 1: wrong items | done | S-SET-01 picker added, rounding, exact wording, buttons say "Record" (the handbook bans "sent"), Delete moved, invite token. |
| 7 | Fix round 2: incomplete screens | done | Home, Add expense (+ more details), Expense detail, Activity, Account, Invite. |
| 8 | Fix round 3: blocked and error states | done | Exit-test states (T12-T14, T18, T31, T33) plus cheap handbook states. |
| 9 | Render check of every screen | in progress | All 85 exported to PNG in `docs/screens`; spot-checked, a full visual pass is still to do. |
| 10 | Re-run handbook check on changed screens | not started | Use `screens.md` as the checklist. |
| 11 | Pull request into `dev` | done | PR #5, rebased on `dev`, reviewed with `/code-review`. |
| 12 | Screen export with companion docs | done | `docs/screens`: 85 PNGs, one `.md` per screen, README index. |
| 13 | Mockups built in the mobile app (one-phone cycle) | done | Built in `apps/mobile` and covered by `apps/mobile/test/cycle.test.tsx`: 12 Profile; 04 Home and 20 Empty home; 14 New group; 36 Add members (names only); 05 Group with 84, 85 (empty and settled); 06 Add expense; 34, 72 Paid by; 07, 30, 70 Split (Equal and Exact); 08 Balances; 09, 74 Record a payment. English only, data on the phone. |

## Decisions needed

The design spec overrides the handbook on these. The mockups follow the spec. Table is in `screens.md`.

| Topic | Needs a decision |
|---|---|
| Not-received payment | Void (spec) or Disputed and still counts (handbook) |
| Member leaves owing money | Owner write-off (spec) or removal blocked (handbook) |
| Claiming a placeholder name | Owner approves (spec) or claim at once (handbook) |
| Conflicting money edits | Review both versions (spec) or later write wins (handbook) |
| Guests recording payments | Not allowed (spec) or open (handbook) |

## Known gaps

- The design system reference page does not yet have the `accent-edge` token or the `type-` class prefix from `packages/tokens`.

- Several screens have rules with no handbook or spec source; each is listed under Open points in its `docs/screens` file.

- Split "Adjustment" blocked state (negative share) is not drawn.
- Linked cross-group payments (T34) belong to Friends, which is not in the MVP.
- Web guest rate-limit state is not drawn.
- Final wording must come from the text catalogue; mockup wording is a draft. Exact handbook strings are in `copy.md`.
- Mockup people and the IBAN are invented. The IBAN uses a fake bank code.
- Arabic: 7 screens exist, none planned until English is signed off.

## Files

- `docs/design/screens.md`: screen ID to mockup map, spec overrides, flows and states.
- `docs/design/copy.md`: exact copy from the handbook.
- `packages/tokens`: tokens source and generated CSS.
