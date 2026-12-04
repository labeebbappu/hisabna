# Fixing mistakes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let the user open any entry, edit an expense, delete an expense or payment (with Undo and a Deleted list
to restore it), and see each entry's history.

**Architecture:** All rules live in `packages/app-core` (pure, Vitest): a soft delete (`deletedAt`), a per-entry
`history`, and a new `edit.ts` (rebuild a draft from an expense, edit, preview, change texts) plus `detail.ts`
(what the detail screen says). The mobile app adds an Expense detail route and reuses the Add expense stack
(`DraftProvider`) in an edit mode.

**Tech Stack:** TypeScript, Vitest (app-core), Expo Router + Jest `expo-router/testing-library` (mobile).

**Spec:** `docs/superpowers/specs/2026-12-04-fix-mistakes-design.md`

## Global Constraints

- Saved state stays `version: 1`; a save written before this feature must still load (no history, not deleted).
- Money is `bigint` minor units; displayed as `formatMoney` ("QAR 100.00") or `formatMinor` ("100.00").
- Deleted entries are ignored by everything that sums or lists entries: balances, Home, the group list,
  payments' owed check, statements, PDF. `removeMember` still counts them (so a restore never names a missing member).
- On this one phone every history line's actor is "You".
- Copy, exactly: "Deleted '<description>'." · "Undo" · "Deleted (N)" · "Restore" · "Deleted <date>" ·
  "This expense is deleted." / "This payment is deleted." · "Edit expense" · "Save changes" · "What will change" ·
  confirm title "Delete '<description>'?" (payment: "Delete this payment?"), body "Balances will update. You can
  restore it from Deleted in this group." plus, for a payment, " This only removes the record. It does not send or
  refund any money." Buttons "Cancel", "Delete".
- Commits: Conventional Commits, `git commit -s`, trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- pnpm: `/Users/dev007/.cache/node/corepack/v1/pnpm/12.23.0/pnpm` (written `pnpm` below); for root scripts put the
  scratchpad `bin` wrapper first on PATH. After any `expo start`, `git checkout -- apps/mobile/tsconfig.json`.

## Correction to the spec (found while planning)

`buildEntryShares` drops all-zero rows, so an Equal split's people cannot be rebuilt from share rows (QAR 0.02
three ways keeps only the people who got a unit; a payer outside the split also has a row). So expenses now store
**`splitWith?: PersonId[]`** — the Equal split's people, in member order — set by `addExpense` and `editExpense`.
Rebuilding uses `splitWith` when present, else (older saves) the rows with `owed > 0`. The spec is updated in Task 1.

## Review Focus

1. **Editing an expense whose member set changed since** (a member added later): the Equal rebuild must keep the
   original people, not every current member — pinned in Task 3 (`entryDraft keeps the original split people`).
2. **A person who drops out of / joins an expense in an edit**: the preview must say so, not crash on a missing
   share — Task 3 (`editPreview names a person who leaves`: "Omar is not in this expense").
3. **Undo after leaving the group screen or after 5 s**: the bar disappears and Undo can't fire twice; restore via
   the Deleted list still works — Task 5 (`the Undo bar goes after 5 seconds`, `Undo restores once`).
4. **Deleting the last live entry**: group shows the empty state plus "Deleted (1)", Home treats it as a new group
   (active, not settled) — Task 2 (`homeSummary: a group whose entries are all deleted is active`) and Task 5.
5. **Opening detail/edit for an entry that no longer exists** (stale link): a "This entry no longer exists." banner,
   not a crash — Task 4 and Task 6 (`unknown entry shows a banner`).

---

### Task 1: Entry history, `deletedAt`, `splitWith` — types, saving, loading

**Files:**
- Modify: `packages/app-core/src/types.ts`, `draft.ts` (`addExpense`), `payment.ts` (`recordPayment`),
  `persist.ts` (`readEntry`, `checkPeople`), `index.ts`
- Modify: `docs/superpowers/specs/2026-12-04-fix-mistakes-design.md` (replace "everyone with a share row" in "Rebuilding the draft" with the `splitWith` rule above)
- Test: `packages/app-core/test/draft.test.ts`, `payment.test.ts`, `persist.test.ts`

**Interfaces:**
- Produces (types.ts, exported from index):
  ```ts
  export type ChangeField = 'amount' | 'description' | 'paidBy' | 'split';
  export type HistoryEvent = {
    at: number;
    kind: 'added' | 'edited' | 'deleted' | 'restored';
    changes?: { field: ChangeField; from: string; to: string }[];
  };
  // EntryBase gains: deletedAt?: number; history?: HistoryEvent[]
  // ExpenseEntry gains: splitWith?: PersonId[]
  ```
- `addExpense` writes `history: [{ at: now, kind: 'added' }]` and, for Equal, `splitWith` = the included ids in
  member (join) order. `recordPayment` writes `history: [{ at: now, kind: 'added' }]`.

- [ ] **Step 1: Write failing tests**
  - `draft.test.ts › addExpense starts the history and keeps the Equal people`: QAR 0.02 equally between You, Sara,
    Omar paid by You at now=5000 → `entry.history` equals `[{ at: 5000, kind: 'added' }]`, `entry.splitWith` equals
    `[ME, SARA, OMAR]`, and `entry.shares` has only the rows `buildEntryShares` keeps (pin what it is).
  - `addExpense with Exact amounts has no splitWith`: `'splitWith' in entry` is false.
  - `payment.test.ts › recordPayment starts the history`: `history` equals `[{ at: now, kind: 'added' }]`.
  - `persist.test.ts › round-trips deletedAt, history and splitWith` (serialize → deserialize equal).
  - `persist.test.ts › an old save without them loads`: entry has no `history`, `deletedAt`, `splitWith` keys.
  - `persist.test.ts › rejects bad history`: kind `'renamed'`, a non-number `at`, a change field `'date'`, a
    non-string `from`, and `splitWith` naming a non-member each throw `BAD_STATE`.
- [ ] **Step 2: Run** `pnpm --filter @hisabna/app-core test` — the new tests FAIL.
- [ ] **Step 3: Implement.** Types as above. In `persist.ts` read the optional fields only when present
  (`...(o.deletedAt === undefined ? {} : { deletedAt: num(o.deletedAt) })`, same pattern for `history` via a
  `readHistory` that validates kind/field with `oneOf`, and `splitWith` via `arr(...).map(str)`); `checkPeople`
  also checks `splitWith`. Keep the key absent (not `undefined`) when not set, everywhere.
- [ ] **Step 4: Run** app-core tests — PASS (existing tests that compare whole entries may need the new
  `history`/`splitWith` keys added to their expectations; update the fixtures in `test/fixtures.ts` too).
- [ ] **Step 5: Commit** `feat(app-core): keep each entry's history and who an equal split was between`

### Task 2: Delete and restore; deleted entries count nowhere

**Files:**
- Create: `packages/app-core/src/lifecycle.ts`
- Modify: `balances.ts` (`groupEntries`, `groupNets`, `lastActivityAt`, `homeSummary`), `statement.ts` (rows), `index.ts`
- Test: `packages/app-core/test/lifecycle.test.ts`, `balances.test.ts`, `statement.test.ts`

**Interfaces:**
- Produces:
  ```ts
  export function getEntry(s: AppState, entryId: string): Entry; // throws AppError('UNKNOWN_ENTRY', 'This entry no longer exists.')
  export function deleteEntry(s: AppState, entryId: string, now: number): AppState;
  export function restoreEntry(s: AppState, entryId: string, now: number): AppState;
  export function liveEntries(s: AppState, groupId: string): Entry[];    // not deleted, stored order
  export function deletedEntries(s: AppState, groupId: string): Entry[]; // newest deletedAt first
  ```
  Add `'UNKNOWN_ENTRY'` to `AppErrorCode` in `errors.ts`.
- An entry saved without `history` is treated as `[{ at: createdAt, kind: 'added' }]` before appending.

- [ ] **Step 1: Write failing tests** (`lifecycle.test.ts`, on the Villa 14 fixture)
  - `deleteEntry sets deletedAt and appends deleted`; `a second deleteEntry changes nothing` (`toBe` same state).
  - `restoreEntry clears deletedAt and appends restored`; `restoring a live entry changes nothing`.
  - `restoring brings balances back exactly` (T21): `groupNets` before delete equals after restore.
  - `deleting an old entry without history keeps an added line at createdAt`.
  - `unknown id throws UNKNOWN_ENTRY` for both.
  - `deletedEntries is newest first; liveEntries excludes them`.
  - `balances.test.ts › groupNets ignores deleted entries`; `homeSummary: a group whose entries are all deleted is
    active, not settled`; `homeSummary: an edit, delete or restore moves a group up` (lastActivityAt = max of
    createdAt and every history `at`, deleted entries included).
  - `statement.test.ts › deleted entries are not on the statement`; `statementPeople ignores them`.
- [ ] **Step 2: Run** — FAIL.
- [ ] **Step 3: Implement** `lifecycle.ts`; in `balances.ts` make `groupEntries` return live entries, pass
  `deleted: e.deletedAt !== undefined` to the ledger, and compute `lastActivityAt` over *all* the group's entries'
  `createdAt` and history `at`s. `statement.ts` filters with `deletedAt === undefined`.
- [ ] **Step 4: Run** — PASS.
- [ ] **Step 5: Commit** `feat(app-core): delete and restore entries; deleted ones count nowhere`

### Task 3: Edit an expense — draft rebuild, preview, change texts

**Files:**
- Create: `packages/app-core/src/edit.ts`, `packages/app-core/src/detail.ts` (only `shareSentence` here; the rest in Task 4)
- Modify: `draft.ts` (export a `toEntryParts(draft, group, me)` helper shared by `addExpense`/`editExpense`), `index.ts`
- Test: `packages/app-core/test/edit.test.ts`

**Interfaces:**
- Produces:
  ```ts
  // detail.ts
  /** "You paid QAR 100.00 and owe QAR 33.34" · "Sara paid QAR 240.00 and owes QAR 80.00" · "Sara paid QAR 240.00"
   *  · "Sara owes QAR 33.33" · "You owe …" · no share or all zero: "Omar is not in this expense" / "You are not in this expense". */
  export function shareSentence(group: Group, me: PersonId, personId: PersonId, share: EntryShare | undefined): string;
  // edit.ts
  export function entryDraft(s: AppState, entryId: string): ExpenseDraft;
  export type Change = { field: ChangeField; from: string; to: string }; // also used by HistoryEvent.changes
  export function editChanges(s: AppState, entryId: string, draft: ExpenseDraft): Change[]; // [] when nothing changed or draft invalid
  export function editPreview(s: AppState, entryId: string, draft: ExpenseDraft): { personId: PersonId; from: string; to: string }[];
  export function editExpense(s: AppState, entryId: string, draft: ExpenseDraft, now: number): AppState;
  export function paidByText(group: Group, me: PersonId, shares: EntryShare[]): string;   // "You" · "Sara 60.00, You 40.00"
  export function splitText(group: Group, me: PersonId, e: ExpenseEntry): string;        // "Equally · 3 people" · "Exact amounts: Sara 40.00, You 60.00"
  ```
- `entryDraft`: `amountText = formatMinor(total)`; `description`; `date`; paid by: one payer → `{mode:'one'}`,
  several → `{mode:'multiple', amounts: {id: formatMinor(paid)}}` for payers only; split: Equal →
  `included = splitWith ?? rows with owed > 0` (member order), Exact → `amounts = {id: formatMinor(owed)}` for rows
  with owed > 0. Throws `UNKNOWN_ENTRY`; a payment or deleted entry throws `AppError('CANT_EDIT', 'Only expenses that are not deleted can be edited.')` (add the code).
- Texts list people in member order with `personName` ("You"), amounts with `formatMinor`; Equal count is
  `splitWith`/fallback length, "1 person" singular. `amount` text is `formatMoney(total)`.
- `editChanges`: build the would-be entry from the draft (same path as `addExpense`); return one change per field
  whose text differs, in the order amount, description, paidBy, split. (Equal money is fixed by total, payer and
  people; Exact and several-payer texts carry the amounts — so equal texts mean equal shares; a test pins it.)
  `[]` for an invalid draft.
- `editExpense`: invalid draft → `INVALID_DRAFT` (same first message as `addExpense`); `editChanges` empty → return
  `s` unchanged (`toBe`); otherwise replace `total`, `description` (trimmed), `shares`, `splitMethod`, `splitWith`
  (removed for Exact); keep `id`, `kind`, `createdAt`, `date`, `groupId`; append `{ at: now, kind: 'edited', changes }`.
- `editPreview`: for each member in member order with a share in old or new, include them when paid or owed
  differs; `from`/`to` are `shareSentence` of the old and new share.

- [ ] **Step 1: Write failing tests** (`edit.test.ts`)
  - `round trip: save → entryDraft → editExpense is a no-op` for (a) QAR 100.00 equal three ways paid by You,
    (b) QAR 0.02 equal three ways, (c) Exact Sara 40.00 / You 60.00, (d) multiple payers Sara 60.00 + You 40.00,
    (e) payer Omar not in an Equal split of You + Sara. Each: `editExpense(s, id, entryDraft(s, id), 9) toBe s`.
  - `entryDraft keeps the original split people` after `addMember(…'Noor')`: `included` equals `[ME, SARA, OMAR]`.
  - `an old expense without splitWith rebuilds from owed > 0`.
  - `"100" and trailing spaces are no change`: amountText `'100'`, description `'Groceries  '` → `editChanges` `[]`.
  - `amount 100 → 120 records one change`: `[{ field: 'amount', from: 'QAR 100.00', to: 'QAR 120.00' }]`, history
    last is `{ at: 9, kind: 'edited', changes: [...] }`, `createdAt` and `date` unchanged.
  - `payer change`: paidBy `'You'` → `'Sara 60.00, You 40.00'`.
  - `method switch with the same money is a split change`: QAR 90.00 equal three ways → Exact 30/30/30 gives
    `{ field: 'split', from: 'Equally · 3 people', to: 'Exact amounts: You 30.00, Sara 30.00, Omar 30.00' }`.
  - `editExpense rejects an invalid draft with INVALID_DRAFT`, `a payment or a deleted expense with CANT_EDIT`.
  - `editPreview`: 100 → 120 equal three ways paid by You gives You `'You paid QAR 100.00 and owe QAR 33.34'` →
    `'You paid QAR 120.00 and owe QAR 40.00'`, Sara `'Sara owes QAR 33.33'` → `'Sara owes QAR 40.00'`, Omar likewise.
  - `editPreview names a person who leaves`: drop Omar from Equal → Omar `'Omar owes QAR 33.33'` → `'Omar is not in this expense'`.
- [ ] **Step 2: Run** — FAIL.
- [ ] **Step 3: Implement** as specified. Refactor `addExpense` to use the shared draft→entry-parts helper so add
  and edit validate identically.
- [ ] **Step 4: Run** app-core tests — PASS.
- [ ] **Step 5: Commit** `feat(app-core): edit an expense with a preview and a history of changes`

### Task 4: Expense detail screen and delete

**Files:**
- Modify: `packages/app-core/src/detail.ts`, `index.ts`; Test: `packages/app-core/test/detail.test.ts`
- Create: `apps/mobile/app/groups/[groupId]/entries/[entryId].tsx`, `apps/mobile/src/when.ts`
- Modify: `apps/mobile/app/_layout.tsx` (register `groups/[groupId]/entries/[entryId]`)
- Test: `apps/mobile/test/entry-detail.test.tsx`, `apps/mobile/test/when.test.ts`

**Interfaces:**
- Produces:
  ```ts
  export type EntryDetail = {
    kind: 'expense' | 'payment';
    title: string;                 // description, or entryLine's "Ahmed paid you QAR 33.33"
    total: bigint;
    date: string;                  // YYYY-MM-DD
    deleted: boolean;
    splitLabel: string | null;     // 'Split equally' | 'Exact amounts'; null for a payment
    lines: string[];               // expense: shareSentence per share row, member order; payment: ['Recorded · Fawran']
    history: { at: number; text: string }[]; // newest first; one item per change of an edit
    canEdit: boolean;              // expense and not deleted
  };
  export function entryDetail(s: AppState, entryId: string): EntryDetail;
  // apps/mobile/src/when.ts
  export function formatWhen(at: number, timeZone: string): string; // "4 Dec, 7:40 pm"
  ```
- History texts: added "You added this expense" / "You recorded this payment"; edited, per change: "You changed the
  amount <from> → <to>", "You changed the description <from> → <to>", "You changed who paid <from> → <to>",
  "You changed the split <from> → <to>"; "You deleted this expense|payment"; "You restored this expense|payment".
  Missing history → one added line at `createdAt`.
- `formatWhen`: `Intl.DateTimeFormat('en-GB', { timeZone, day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true })`, parts joined as `"<day> <month>, <h>:<mm> <am|pm>"` (lower-case am/pm).

- [ ] **Step 1: Write failing tests**
  - `detail.test.ts`: Karahi (QAR 100.00 equal, You paid) → `lines` `['You paid QAR 100.00 and owe QAR 33.34',
    'Sara owes QAR 33.33', 'Omar owes QAR 33.33']`, `splitLabel 'Split equally'`; a payment → title
    `'Sara paid you QAR 33.33'`, lines `['Recorded · Fawran']`, `canEdit false`; edited + deleted entry history
    newest first with exact texts; deleted → `deleted true, canEdit false`.
  - `when.test.ts › formatWhen(Date.UTC(2026, 11, 4, 16, 40), 'Asia/Qatar')` is `'4 Dec, 7:40 pm'`.
  - `entry-detail.test.tsx`: renders title, amount, lines, "History" items; Edit pushes
    `/groups/<g>/expense/edit?entryId=<id>` (assert `toHavePathname('/groups/<g>/expense/edit')` and the param);
    Delete with `jest.spyOn(Alert, 'alert')` shows the exact title/body, pressing its "Delete" button marks the
    entry deleted in the store and lands on `/groups/<g>` with `deleted=<id>`; the payment's body includes the
    refund sentence and there is no Edit; a deleted entry shows "This expense is deleted." and Restore, which
    restores it; `unknown entry shows a banner` "This entry no longer exists.".
- [ ] **Step 2: Run** `pnpm --filter @hisabna/app-core test` and `pnpm --filter mobile test -- entry-detail when` — FAIL.
- [ ] **Step 3: Implement** `entryDetail`, `formatWhen`, and the screen: `TopBar` (back to the group), header
  (icon, title, `MoneyText`, "<date> · <group name>"), split label + lines, actions row (`Button` "Edit" when
  `canEdit`, "Delete" in the error tone), deleted `Banner` + "Restore", then `SectionLabel` "History" and its lines
  with `formatWhen(at, profile.timeZone)`. Delete uses `Alert.alert(title, body, [{text:'Cancel', style:'cancel'},
  {text:'Delete', style:'destructive', onPress}])`; `onPress` runs `deleteEntry`, `haptic.success()`, then
  `router.dismissTo(`/groups/${groupId}?deleted=${entryId}`)`. Use existing motion helpers (`FadeIn`) for the body.
- [ ] **Step 4: Run** — PASS.
- [ ] **Step 5: Commit** `feat(mobile): expense detail with history, delete and restore`

### Task 5: Group screen — open rows, Undo bar, Deleted list

**Files:**
- Modify: `apps/mobile/app/groups/[groupId]/index.tsx`
- Create: `apps/mobile/src/ui/UndoBar.tsx`
- Test: `apps/mobile/test/group.test.tsx`

**Interfaces:**
- Consumes: `liveEntries`, `deletedEntries`, `restoreEntry` (Task 2); route param `deleted` (Task 4).
- `UndoBar({ text, onUndo, onTimeout, ms = 5000 })`: shows `text` and an "Undo" button; calls `onTimeout` after `ms`;
  slides in with `FadeIn` unless reduce motion.

- [ ] **Step 1: Write failing tests** (`group.test.tsx`)
  - `pressing a row opens its detail` → pathname `/groups/g1/entries/karahi`.
  - `a deleted entry is not listed and Deleted (1) is`: pressing "Deleted (1)" shows "Karahi dinner", "QAR 100.00",
    "Deleted <date>" and "Restore"; Restore puts the row back and the Deleted row goes.
  - `after a delete the Undo bar shows "Deleted 'Karahi dinner'."` (open with `?deleted=karahi` on a state where it
    is deleted); `Undo restores once` (`doubleTap` on Undo → one `restored` history event); `the Undo bar goes after
    5 seconds` (`jest.useFakeTimers`, advance 5000 → bar gone, entry still deleted).
  - `deleting the last entry`: empty text plus "Deleted (1)"; the balance card is hidden.
- [ ] **Step 2: Run** `pnpm --filter mobile test -- group` — FAIL.
- [ ] **Step 3: Implement.** Rows become `PressScale` with `accessibilityRole="button"` (keep the existing
  accessibility label) pushing `${path}/entries/${e.id}`. Use `liveEntries` for the list and balance card.
  The Undo bar shows when the `deleted` param names an entry that is still deleted; Undo and timeout both clear the
  param with `router.setParams({ deleted: undefined })`; Undo runs `restoreEntry` guarded by a ref. The Deleted row
  is a collapsed toggle (`animateNextLayout`) listing `deletedEntries` with `formatWhen` for the date part
  ("Deleted 4 Dec, 7:40 pm").
- [ ] **Step 4: Run** mobile tests — PASS (fix the existing group tests' order assertion if the row markup changed).
- [ ] **Step 5: Commit** `feat(mobile): open entries from the group, undo a delete, restore from Deleted`

### Task 6: Edit expense screens

**Files:**
- Modify: `apps/mobile/src/draft.tsx` (`DraftProvider`/`Ready` take `entryId?: string`; `Draft` gains `editing`),
  `apps/mobile/app/groups/[groupId]/expense/_layout.tsx` (read `entryId` with `useGlobalSearchParams`),
  `apps/mobile/app/groups/[groupId]/expense/new.tsx` (extract the body into a shared `ExpenseForm` in
  `apps/mobile/src/ExpenseForm.tsx` taking `title`, `saveLabel`, `canSave`, `onSave`, `extra?: ReactNode`)
- Create: `apps/mobile/app/groups/[groupId]/expense/edit.tsx`, `docs/TRACKING.md` section "Fixing mistakes"
- Test: `apps/mobile/test/edit-expense.test.tsx`

**Interfaces:**
- Consumes: `entryDraft`, `editChanges`, `editPreview`, `editExpense` (Task 3).
- `Draft.editing: { entryId: string } | null`. When `entryId` is given, the initial draft is `entryDraft(state, entryId)`;
  if that throws an `AppError`, the provider shows its message in a `Banner` (title "Edit expense").

- [ ] **Step 1: Write failing tests** (`edit-expense.test.tsx`, from `/groups/g1/expense/edit?entryId=karahi`)
  - shows "Edit expense", amount "100.00", description "Karahi dinner", "Paid by You", "Split equally · 3 people";
    "Save changes" is disabled.
  - typing a new amount (backspace keys then `1 2 0`) enables Save and shows "What will change" with
    "Sara owes QAR 33.33" and "Sara owes QAR 40.00"; Save writes the edit (store entry total 12000n, one `edited`
    event) and lands on `/groups/g1/entries/karahi`; a double tap saves once.
  - changing Paid by on its screen and coming back keeps the edit draft (not a fresh one).
  - Close discards: the entry is unchanged.
  - `unknown entry shows a banner` "This entry no longer exists."; a payment id shows "Only expenses that are not
    deleted can be edited."
  - Add expense (`new.tsx`) tests still pass unchanged.
- [ ] **Step 2: Run** `pnpm --filter mobile test -- edit-expense add-expense paid-by split` — FAIL.
- [ ] **Step 3: Implement** `ExpenseForm` (moved from `new.tsx`, no behaviour change), `new.tsx` on top of it, and
  `edit.tsx`: `canSave = check.canSave && editChanges(...).length > 0`; the "What will change" card (when
  `editPreview` is non-empty) lists each person with the old line muted above the new; Save runs
  `editExpense(s, entryId, draft, now())` under the double-tap guard, `haptic.success()`, then
  `router.dismissTo(`/groups/${groupId}/entries/${entryId}`)`. Close goes to the same path without saving. Add
  the "Fixing mistakes" section to `docs/TRACKING.md` (branch, spec, plan, what it does, saved state still v1).
- [ ] **Step 4: Run the full check** from the worktree root:
  `pnpm lint && pnpm typecheck && pnpm test` — all PASS. `git checkout -- apps/mobile/tsconfig.json` if touched.
- [ ] **Step 5: Commit** `feat(mobile): edit an expense with a preview of what will change`
