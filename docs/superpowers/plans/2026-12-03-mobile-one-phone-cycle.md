# Mobile App, One-Phone Cycle Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build 10 English screens in a new Expo app that complete one full money cycle on one phone (group → members → expense → balances → payment → settled), backed by a pure, tested `@hisabna/app-core` package.

**Architecture:** `packages/app-core` is pure TypeScript (same lint rules as `money` and `ledger`): app state, actions, expense-draft validation, balances, payment checks and user-facing copy. `apps/mobile` is Expo Router; screens render `app-core` results and call its actions through one store that persists to AsyncStorage. Every route exists as a stub after Task 4, so Tasks 5–8 touch disjoint files and run in parallel.

**Tech Stack:** Node 22, pnpm, Turborepo, TypeScript strict, Vitest (app-core), Expo (current stable SDK) + Expo Router, AsyncStorage, expo-crypto, expo-localization, jest-expo + @testing-library/react-native (mobile).

**Spec:** `docs/superpowers/specs/2026-12-03-mobile-one-phone-cycle-design.md`. Per-screen rules and copy: `docs/screens/<NN>-*.md` (numbers in each task). Exact strings: `docs/design/copy.md`. Money rules: `docs/HANDOFF.md` §3.

## Global Constraints

- Money is `bigint` minor units. Never `number`, `parseFloat` or `Math` for money. Use `parseAmount`, `formatMinor`, `decimalsOf`, `maxMinor` from `@hisabna/money`.
- Every split and balance comes from `@hisabna/ledger`: `splitEqual`, `splitExact`, `buildEntryShares`, `validateEntry`, `computeNets`, `simplifyDebts`.
- Member order is `joinedAt` ascending. Pass it as `members`/`joinOrder` to the ledger functions.
- Money display: `formatMoney(minor, code)` → `"QAR 43.34"` (code, space, `formatMinor` of the absolute value). Direction is always in words or an arrow, never colour alone.
- Wording: a payment is "recorded", never "sent". No ads, upsells or limits besides 100 members (T49).
- Max amount 9,999,999 major units. Description 1–80 characters. Profile name 1–40. Group name 1–50. Member name 1–40.
- English only. Dark theme from `@hisabna/tokens` `color.*.dark`. System font.
- `app-core` src follows `purePackageRules` (no React, no `node:*`, no `Math`). Time and IDs are passed in (`now: number`, `id: string`, `today: string` as `YYYY-MM-DD`).
- Git: each task (or stream) is its own worktree and branch from `origin/dev`, a signed-off Conventional Commit (`git commit -s`), and a PR into `dev`. Update `docs/TRACKING.md` in the same PR. Before saying done: `pnpm lint && pnpm typecheck && pnpm test` and `pnpm licence-check`.

## Order and parallelism

| Wave | Tasks | Branch |
|---|---|---|
| 1 | Task 1 | `feat/app-core-state` |
| 2 | Tasks 2, 3, 4 in parallel | `feat/app-core-draft`, `feat/app-core-balances`, `feat/mobile-foundation` |
| 3 | Tasks 5, 6, 7, 8 in parallel (Task 7 also needs 2; Task 8 needs 3) | `feat/mobile-onboarding`, `feat/mobile-groups`, `feat/mobile-add-expense`, `feat/mobile-settle` |
| 4 | Task 9 | `test/mobile-cycle` |

## Review Focus

1. **A KWD group** (3 decimals): typing "1.2345" must stop at "1.234", and 1.000 split 3 ways must show 0.333 / 0.333 / 0.334 (T10). Pinned in Task 2.
2. **The payer is not in the split** (Sara pays, split only between You and Omar): the expense must save and Sara must be owed the full amount. Pinned in Task 2.
3. **App killed and reopened**: groups, members, entries and amounts come back identical, including amounts above 2^53 minor units. Pinned in Task 1 (round-trip) and Task 4 (store reload).
4. **Partial and over-payment**: paying 20.00 of 43.34 leaves 23.34 owed (T30); paying 63.34 shows the overpayment warning and, once recorded, flips the debt to 20.00 the other way (T31). Pinned in Task 3.
5. **A member is deselected from an Equal split, then the method is switched to Exact**: the people included are kept (handbook S-EXP-SPLIT). Pinned in Task 2.

---

### Task 1: `@hisabna/app-core`: types, state actions, persistence

**Files:**
- Create: `packages/app-core/{package.json,tsconfig.json,vitest.config.ts,eslint.config.js}` (copy `packages/ledger`'s, name `@hisabna/app-core`, dependencies `@hisabna/money`, `@hisabna/ledger` as `workspace:*`)
- Create: `packages/app-core/src/{index.ts,types.ts,errors.ts,copy.ts,state.ts,persist.ts}`
- Test: `packages/app-core/test/{state.test.ts,persist.test.ts,copy.test.ts}`

**Interfaces:**
- Produces (`types.ts`):
  ```ts
  export type GroupType = 'home' | 'trip' | 'couple' | 'other';
  export type Profile = { id: PersonId; name: string; defaultCurrency: CurrencyCode; timeZone: string };
  export type Member = { id: PersonId; name: string; isOwner: boolean; isPlaceholder: boolean; joinedAt: number };
  export type Group = { id: string; name: string; type: GroupType; currency: CurrencyCode; createdAt: number; members: Member[] };
  export type PaymentMethod = 'fawran' | 'bank' | 'cash' | 'other';
  type EntryBase = { id: string; groupId: string; total: bigint; date: string; createdAt: number; shares: EntryShare[] };
  export type ExpenseEntry = EntryBase & { kind: 'expense'; description: string; splitMethod: 'equal' | 'exact' };
  export type PaymentEntry = EntryBase & { kind: 'payment'; from: PersonId; to: PersonId; method: PaymentMethod };
  export type Entry = ExpenseEntry | PaymentEntry;
  export type AppState = { version: 1; profile: Profile | null; groups: Group[]; entries: Entry[] };
  ```
- Produces (`errors.ts`): `class AppError extends Error { code: AppErrorCode }`, `AppErrorCode = 'NAME_REQUIRED' | 'NAME_TOO_LONG' | 'DUPLICATE_MEMBER' | 'GROUP_FULL' | 'MEMBER_IN_USE' | 'UNKNOWN_GROUP' | 'NO_PROFILE' | 'INVALID_DRAFT' | 'INVALID_PAYMENT' | 'BAD_STATE'`. `message` is the user-facing copy.
- Produces (`copy.ts`): `formatMoney(minor: bigint, code: CurrencyCode): string`; `personName(group: Group, id: PersonId, me: PersonId): string` (`"You"` for me).
- Produces (`state.ts`):
  - `emptyState(): AppState`
  - `setProfile(s: AppState, p: Profile): AppState`: name trimmed, 1–40. If a profile already exists, its `id` is kept and `p.id` is ignored: the profile id is the guest identity (design decision 12) and never changes.
  - `createGroup(s, input: { name: string; type: GroupType; currency: CurrencyCode }, id: string, now: number): AppState`: needs a profile; adds the profile as the first member `{ id: profile.id, name: profile.name, isOwner: true, isPlaceholder: false, joinedAt: now }`.
  - `addMember(s, groupId: string, name: string, id: string, now: number): AppState`: `isPlaceholder: true`.
  - `removeMember(s, groupId: string, memberId: PersonId): AppState`: only a placeholder that appears in no entry.
  - `getGroup(s, groupId): Group` (throws `UNKNOWN_GROUP`).
- Produces (`persist.ts`): `serialize(s: AppState): string`, `deserialize(json: string): AppState` (bigints as decimal strings; throws `AppError('BAD_STATE')` on a wrong `version` or shape).

- [ ] **Step 1: Write failing tests**
  - `formatMoney(4334n, 'QAR') === 'QAR 43.34'`, `formatMoney(-4334n, 'QAR') === 'QAR 43.34'`, `formatMoney(1000n, 'KWD') === 'KWD 1.000'`.
  - `setProfile` with name `"   "` throws code `NAME_REQUIRED`; with 41 characters throws `NAME_TOO_LONG`; `" Khalid "` is stored as `"Khalid"`.
  - `setProfile` a second time with a different `id` and name `"Khalid A"` keeps the first `id` and stores the new name.
  - `createGroup` without a profile throws `NO_PROFILE`; a name of 51 characters throws `NAME_TOO_LONG`; on success the group has one member who is the owner and not a placeholder.
  - `addMember(s, g, "sara")` after `"Sara"` throws `DUPLICATE_MEMBER` with message `There is already a member called Sara. Use a different name, e.g. sara 2.`
  - Adding member 101 throws `GROUP_FULL` with message `A group can have up to 100 members.`
  - `removeMember` on a placeholder used in an entry throws `MEMBER_IN_USE` with message `Hamad is part of an expense, so they can't be removed.`; on an unused placeholder it is removed; on the owner it throws `MEMBER_IN_USE`.
  - Actions never mutate their input (`Object.freeze` the input state in the test).
  - `deserialize(serialize(s))` deep-equals `s` for a state holding an entry with `total: 9007199254740993n`; `deserialize('{"version":2}')` throws `BAD_STATE`.

- [ ] **Step 2: Run and see them fail.** `pnpm --filter @hisabna/app-core test`. Expected: FAIL, modules not found.
- [ ] **Step 3: Implement** the files above. Export everything from `src/index.ts`. `eslint.config.js` applies `purePackageRules` like `packages/money`.
- [ ] **Step 4: Run and see them pass.** `pnpm --filter @hisabna/app-core test && pnpm --filter @hisabna/app-core lint && pnpm --filter @hisabna/app-core typecheck`. Expected: all pass.
- [ ] **Step 5: Commit and update tracking.** Mark Task 1 done in the "Mobile one-phone cycle" table in `docs/TRACKING.md`. `git commit -s -m "feat(app-core): app state, actions and persistence"`

---

### Task 2: `app-core`: amount keypad and expense draft

**Files:**
- Create: `packages/app-core/src/{keypad.ts,draft.ts}`, export from `index.ts`
- Test: `packages/app-core/test/{keypad.test.ts,draft.test.ts}`

**Interfaces:**
- Consumes: Task 1 types, `getGroup`, `formatMoney`, `personName`, `AppError`.
- Produces:
  ```ts
  export type Key = '0'|'1'|'2'|'3'|'4'|'5'|'6'|'7'|'8'|'9'|'.'|'back';
  export function applyKey(text: string, key: Key, currency: CurrencyCode): string;
  export type PaidBy = { mode: 'one'; personId: PersonId } | { mode: 'multiple'; amounts: Record<PersonId, string> };
  export type SplitInput = { method: 'equal'; included: PersonId[] } | { method: 'exact'; amounts: Record<PersonId, string> };
  export type ExpenseDraft = { amountText: string; description: string; paidBy: PaidBy; split: SplitInput; date: string };
  export function newDraft(group: Group, me: PersonId, today: string): ExpenseDraft; // paid by me, equal, all members
  export function switchSplitMethod(draft: ExpenseDraft, method: 'equal' | 'exact'): ExpenseDraft; // keeps who is included
  export type DraftCheck = {
    total: bigint | null;
    amountError: string | null;
    descriptionError: string | null;
    payers: { error: string | null; footer: string | null };
    split: { error: string | null; footer: string | null; preview: Allocation[] | null; label: string };
    involvementError: string | null;
    shares: EntryShare[] | null; // set only when canSave
    canSave: boolean;
  };
  export function checkDraft(draft: ExpenseDraft, group: Group, me: PersonId): DraftCheck;
  export function addExpense(s: AppState, groupId: string, draft: ExpenseDraft, id: string, now: number): AppState; // throws INVALID_DRAFT unless canSave
  ```
- Rules (`docs/screens/06, 07, 30, 34, 70, 72`):
  - `applyKey` returns `text` unchanged for: a second `.`, `.` in JPY, a digit past `decimalsOf(currency)` decimals, or a result above `maxMinor`. `"0"` + `"5"` → `"5"`, `""` + `"."` → `"0."`, `back` drops one character.
  - Amount empty → `total: null`, no error, cannot save. Above max: `That amount is too large.`
  - Description trimmed 1–80, else `descriptionError` (`Add a description.` / `Use 80 characters or fewer.`).
  - Multiple payers: empty fields count as 0. Short: `You are QAR 30.00 short.`; over: `You are QAR 10.00 over.`; footer `QAR 70.00 of QAR 100.00 — QAR 30.00 left` / `… — QAR 10.00 over`; `null` footer when there is no total.
  - Equal: `splitEqual(total, includedInMemberOrder, payments)`; none included → error `Choose at least one person.`. `label`: `Split equally · 3 people`.
  - Exact: short `QAR 20.00 left to assign.`; over `QAR 10.00 too much.`; same footer pattern; `label`: `Split unequally`.
  - Then `buildEntryShares` + `validateEntry`; `SINGLE_PERSON` → `involvementError`: `This expense only involves you, so it doesn't change any balance.` (or the person's name).

- [ ] **Step 1: Write failing tests**
  - `applyKey('1.23','4','QAR') === '1.23'`, `applyKey('1.234','5','KWD') === '1.234'`, `applyKey('12','.','JPY') === '12'`, `applyKey('9999999','0','QAR') === '9999999'`, `applyKey('0','5','QAR') === '5'`, `applyKey('','.','QAR') === '0.'`.
  - QAR 100.00, paid by You, Equal over You/Sara/Omar → shares owed 3334/3333/3333 for You/Sara/Omar, `canSave` true (T09).
  - KWD `"1"` Equal over 3, paid by You → owed 334/333/333 (T10).
  - Sara pays 100.00, Equal over only You and Omar → Sara `paid 10000 owed 0`, You and Omar owe 5000 each, `canSave` true.
  - Multiple payers You 60.00 + Sara 10.00 of 100.00 → `payers.error === 'You are QAR 30.00 short.'`, footer `QAR 70.00 of QAR 100.00 — QAR 30.00 left`, `canSave` false (T12).
  - Exact 30.00/35.00/15.00 of 100.00 → `split.error === 'QAR 20.00 left to assign.'`, `canSave` false (T13).
  - Only You included and You paid → `involvementError === "This expense only involves you, so it doesn't change any balance."` (T17).
  - Deselect Omar under Equal, `switchSplitMethod(d,'exact')` → `amounts` has keys You and Sara only; switching back gives `included` You and Sara.
  - `addExpense` with an invalid draft throws `INVALID_DRAFT`; with a valid one appends one `ExpenseEntry` whose shares sum to the total.
- [ ] **Step 2: Run and see them fail.** `pnpm --filter @hisabna/app-core test`. Expected: FAIL.
- [ ] **Step 3: Implement** `keypad.ts` and `draft.ts`. Parse field text with `parseAmount`; treat `""` and an all-zero value as `0n` (`parseAmount` rejects 0); any other parse error is `Check the amounts.` on the relevant `error`.
- [ ] **Step 4: Run and see them pass,** plus lint and typecheck as in Task 1.
- [ ] **Step 5: Commit.** Mark Task 2 done in `docs/TRACKING.md`. `git commit -s -m "feat(app-core): amount keypad and expense draft validation"`

---

### Task 3: `app-core`: balances, Home summary, entry lines, payments

**Files:**
- Create: `packages/app-core/src/{balances.ts,payment.ts}`, export from `index.ts`
- Test: `packages/app-core/test/{balances.test.ts,payment.test.ts}`

**Interfaces:**
- Consumes: Task 1 types and helpers; `Transfer` from `@hisabna/ledger`.
- Produces:
  ```ts
  export function groupNets(s: AppState, groupId: string): Map<PersonId, bigint>; // every member present, 0 by default
  export function groupTransfers(s: AppState, groupId: string): Transfer[];   // simplifyDebts(nets, memberOrder)
  export function myStatus(s: AppState, groupId: string): { net: bigint; debts: Transfer[] }; // debts with me as from or to
  export type GroupCard = { group: Group; net: bigint; debts: Transfer[]; lastActivityAt: number };
  export function homeSummary(s: AppState): { overall: string[]; active: GroupCard[]; settled: GroupCard[] };
  export type EntryLine = { title: string; subtitle: string; effect: 'lent' | 'borrowed' | 'not-involved' | 'payment'; amount: bigint };
  export function entryLine(entry: Entry, group: Group, me: PersonId): EntryLine;
  export function debtLine(t: Transfer, group: Group, me: PersonId): string; // "You pay Sara", "Omar pays Sara", "Sara pays you"
  export type PaymentInput = { groupId: string; from: PersonId; to: PersonId; amountText: string; method: PaymentMethod };
  export function checkPayment(s: AppState, input: PaymentInput): { amount: bigint | null; owed: bigint; error: string | null; overpayWarning: string | null; canRecord: boolean };
  export function recordPayment(s: AppState, input: PaymentInput, id: string, now: number, today: string): AppState; // throws INVALID_PAYMENT unless canRecord
  ```
- Rules (`docs/screens/04, 05, 08, 09, 74, 85`):
  - `overall`: one line per currency with a non-zero net, `Overall, you are owed QAR 81.66` / `Overall, you owe QAR 43.34`; none → `["You are all settled up"]`.
  - `active` sorted by `lastActivityAt` descending (latest entry `createdAt`, else group `createdAt`); `settled` = every member's net is 0 and the group has at least one entry. A group with no entries is active.
  - `entryLine` for an expense: title = description; subtitle `Omar paid QAR 90.00` (one payer) or `2 people paid QAR 100.00`; effect `lent` with amount = my paid − my owed when positive, `borrowed` when negative, `not-involved` (amount 0) when I have no share. For a payment: title `Sara paid Ali QAR 100.00` using `personName`, effect `payment`.
  - Payment: entry shares `from: paid=amount owed=0`, `to: paid=0 owed=amount`. `owed` = the transfer `from→to` amount in `groupTransfers` (0 if none). `from === to` → `INVALID_PAYMENT`. Overpay warning: `This is QAR 20.00 more than Sara owes. Record anyway? Ali will then owe Sara QAR 20.00.` (payer, then payee, using `personName`; "you" lower-case mid-sentence).

- [ ] **Step 1: Write failing tests**, using the Villa 14 fixture from `docs/screens/05-Group.md`: You/Sara/Omar; Omar paid Groceries 90.00; Sara paid Kahramaa 240.00; You paid Karahi 100.00 (all Equal).
  - `groupNets` → Sara 9667, You −4334, Omar −5333; sum 0.
  - `groupTransfers` → `[Omar→Sara 5333, You→Sara 4334]` (T28, worked example in `08-Balances.md`).
  - `myStatus.net === -4334n`; `debtLine` gives `You pay Sara` and `Omar pays Sara`.
  - `entryLine` Karahi → `lent 6666`; Groceries → `borrowed 3000`, subtitle `Omar paid QAR 90.00`.
  - `homeSummary.overall` with this group plus a second group where you are owed 125.00 → `['Overall, you are owed QAR 81.66']`.
  - Record You→Sara `"43.34"` → `myStatus.net === 0n`, `debts` empty, and once Omar→Sara 53.33 is recorded too the group moves to `settled` and `overall` is `['You are all settled up']`.
  - Partial: You→Sara `"20.00"` → remaining transfer You→Sara 2334 (T30).
  - Over: You→Sara `"63.34"` → `overpayWarning === 'This is QAR 20.00 more than you owe. Record anyway? Sara will then owe you QAR 20.00.'`, `canRecord` true; after recording, the transfer is Sara→You 2000 (T31).
  - `"0"` or `""` → `canRecord` false.
- [ ] **Step 2: Run and see them fail.**
- [ ] **Step 3: Implement.** Build `LedgerEntry` from each entry with the group's currency and `deleted: false`; call `computeNets`, take the group currency's map, fill missing members with `0n`.
- [ ] **Step 4: Run and see them pass,** plus lint and typecheck.
- [ ] **Step 5: Commit.** `git commit -s -m "feat(app-core): balances, home summary and payments"`

---

### Task 4: `apps/mobile` foundation: Expo app, theme, UI kit, store, route stubs

**Files:**
- Create: `apps/mobile` from `pnpm create expo-app apps/mobile --template blank-typescript`, then add Expo Router per the Expo docs. Rename the package to `@hisabna/mobile`, `"license": "Apache-2.0"`, `"private": true`. Add scripts `lint` (`eslint .`), `typecheck` (`tsc --noEmit`), `test` (`jest`).
- Create: `apps/mobile/eslint.config.js` (base config only, no `purePackageRules`), `apps/mobile/jest.config.js` (preset `jest-expo`, AsyncStorage jest mock)
- Create: `apps/mobile/src/theme.ts`, `apps/mobile/src/store.tsx`, `apps/mobile/src/env.ts`
- Create: `apps/mobile/src/ui/{Screen,TopBar,Button,TextField,Chip,Avatar,MoneyText,NumberPad,Banner}.tsx`
- Create route stubs (each renders `<Screen><TopBar title="…"/></Screen>` only): `app/_layout.tsx`, `app/index.tsx`, `app/profile.tsx`, `app/groups/new.tsx`, `app/groups/[groupId]/index.tsx`, `app/groups/[groupId]/members.tsx`, `app/groups/[groupId]/balances.tsx`, `app/groups/[groupId]/settle.tsx`, `app/groups/[groupId]/expense/_layout.tsx`, `app/groups/[groupId]/expense/new.tsx`, `app/groups/[groupId]/expense/paid-by.tsx`, `app/groups/[groupId]/expense/split.tsx`
- Test: `apps/mobile/test/{store.test.tsx,ui.test.tsx}`

**Interfaces:**
- Consumes: all of `@hisabna/app-core`, `@hisabna/tokens`.
- Produces:
  - `theme.ts`: `colors: Record<ColorName, string>` from `color[name].dark`; `space`, `radius`, `type` as numbers (`'16px'` → `16`).
  - `env.ts`: `newId(): string` (`expo-crypto` `randomUUID`), `now(): number`, `today(): string` (`YYYY-MM-DD` in the device time zone), `deviceDefaults(): { currency: CurrencyCode; timeZone: string }` (region rules from design decision 5, via `expo-localization`).
  - `store.tsx`: `<StoreProvider storage?>`, `useStore(): { state: AppState; ready: boolean; update(fn: (s: AppState) => AppState): void }`. Loads with `deserialize` on start (on `BAD_STATE` it first copies the unreadable text to `hisabna.state.v1.unreadable`, so the next save cannot destroy the guest's only copy, then falls back to `emptyState()` and logs), saves with `serialize` after every `update`. Key `hisabna.state.v1`. `update` lets `AppError` escape to the caller, so screens can show `error.message`.
  - `ui/*`: `Button({ label, onPress, variant: 'primary' | 'secondary' | 'ghost', disabled })`, `TextField({ label, value, onChangeText, error, maxLength })`, `Chip({ label, selected, onPress })`, `TopBar({ title, onBack?, onClose?, right? })`, `Avatar({ name })` (initial), `MoneyText({ minor, currency, direction?: 'owe' | 'owed' })` (renders `↑ You owe` / `↓ You are owed` in words, never colour alone), `NumberPad({ onKey(key: Key) })`, `Banner({ tone: 'info' | 'error', text })`, `Screen({ children })` (safe area, `colors.bg`).
  - `app/_layout.tsx`: wraps a `Stack` in `StoreProvider`; until `ready` renders nothing; if `state.profile` is null, redirects to `/profile`.

- [ ] **Step 1: Scaffold** the app, add the workspace dependencies (`@hisabna/app-core`, `@hisabna/money`, `@hisabna/ledger`, `@hisabna/tokens`: `workspace:*`) and `expo-router`, `expo-crypto`, `expo-localization`, `@react-native-async-storage/async-storage`, `jest-expo`, `@testing-library/react-native`. Use `npx expo install` for Expo packages, so their versions match the SDK.
- [ ] **Step 2: Check Metro resolves workspace packages.** `cd apps/mobile && npx expo start --ios` (or `--android`): the stub Home renders. Only if Metro fails to resolve `@hisabna/*`, add `watchFolders` and `nodeModulesPaths` to `metro.config.js` (design spec §Architecture).
- [ ] **Step 3: Write failing tests**
  - `store.test.tsx`: `update(s => setProfile(s, p))` and then a fresh `StoreProvider` on the same mock storage loads a state whose `profile.name` matches; storage holding `"{bad"` loads `emptyState()`, and after one `update` the key `hisabna.state.v1.unreadable` still holds `"{bad"`.
  - `ui.test.tsx`: `MoneyText` with `direction: 'owe'` renders the text `You owe`; `Button` with `disabled` does not call `onPress`; `NumberPad` calls `onKey('back')` when the backspace is pressed (accessibility label `Delete`).
- [ ] **Step 4: Run and see them fail.** `pnpm --filter @hisabna/mobile test`.
- [ ] **Step 5: Implement** `theme`, `env`, `store`, `ui/*` and the route stubs. Every pressable has an accessibility label and a 44 pt minimum tap target.
- [ ] **Step 6: Verify the whole repo.** `pnpm lint && pnpm typecheck && pnpm test && pnpm licence-check`. Expected: all pass. If the licence check flags a package, stop and report it; don't change the allow-list.
- [ ] **Step 7: Commit.** `git commit -s -m "feat(mobile): expo app foundation, theme, ui kit and store"`

---

### Task 5 (Stream A1): Profile and Home

**Files:**
- Modify: `apps/mobile/app/profile.tsx`, `apps/mobile/app/index.tsx`
- Test: `apps/mobile/test/{profile.test.tsx,home.test.tsx}`

**Interfaces:**
- Consumes: `useStore`, `setProfile`, `homeSummary`, `debtLine`, `formatMoney`, `deviceDefaults`, `newId`, `ui/*`.
- Screens: Profile = `docs/screens/12-Profile.md`; Home = `04-Home.md`, `20-EmptyHome.md`. Copy as written there, except for design decisions 5 and 11.
  - Profile: name field (max 40, Continue disabled when blank or too long), currency chips QAR SAR AED KWD BHD OMR with `deviceDefaults().currency` selected, caption `Timezone: <tz>. You can change both later.`, Continue → `setProfile` with `id: newId()` → `router.replace('/')`.
  - Home: header lines from `homeSummary.overall`; with no groups, the empty state with **Create a group** → `/groups/new`; otherwise group cards (name, `<Type> · N members`, `MoneyText` of `net`, the first 2 `debtLine`s with amounts and `+N more`), then a collapsed **Settled groups (N)** section. A card tap → `/groups/<id>`. The top bar's create icon → `/groups/new`.

- [ ] **Step 1: Write failing tests**
  - Profile: Continue is disabled with an empty name; after typing `Khalid` and pressing Continue, the store holds `profile.name === 'Khalid'` and `defaultCurrency` is the selected chip.
  - Home: with no groups it shows `No groups yet` and `Create a group`; with the Villa 14 fixture (build it with `app-core` actions) it shows `Overall, you owe QAR 43.34` and the text `You pay Sara`.
- [ ] **Step 2: Run and see them fail.**
- [ ] **Step 3: Implement** both screens.
- [ ] **Step 4: Run and see them pass,** then `pnpm lint && pnpm typecheck && pnpm test`.
- [ ] **Step 5: Commit.** `git commit -s -m "feat(mobile): profile and home screens"`

---

### Task 6 (Stream A2): New group and Add members

**Files:**
- Modify: `apps/mobile/app/groups/new.tsx`, `apps/mobile/app/groups/[groupId]/members.tsx`
- Test: `apps/mobile/test/{new-group.test.tsx,members.test.tsx}`

**Interfaces:**
- Consumes: `createGroup`, `addMember`, `removeMember`, `getGroup`, `AppError`, `useStore`, `newId`, `now`, `ui/*`.
- Screens: `docs/screens/14-NewGroup.md`, `36-AddMembers.md`, `79-AddMembersDuplicate.md`.
  - New group: name (max 50), type chips Home Trip Couple Other (Home selected), currency chips as Profile, defaulting to `profile.defaultCurrency`; members preview "You · Owner"; **Create group** → `createGroup` → `router.replace('/groups/<id>/members')`. No trip dates, no photo.
  - Add members: name field + **Add** → `addMember`; an `AppError` shows its `message` under the field. Helper `They can claim this name later. You can split costs with them before they join.` List "In this group": You (Owner) and each placeholder with `Hasn't joined yet` and a remove (×) button; a remove error shows as a `Banner`. **Done** → `router.replace('/groups/<id>')`. No invite card.

- [ ] **Step 1: Write failing tests**
  - New group: Create is disabled with an empty name; creating `Villa 14 flatmates` stores one group with currency `QAR` and one owner member.
  - Add members: adding `Sara` lists `Sara` with `Hasn't joined yet`; adding `sara` again shows `There is already a member called Sara. Use a different name, e.g. sara 2.`
- [ ] **Step 2: Run and see them fail.**
- [ ] **Step 3: Implement** both screens.
- [ ] **Step 4: Run and see them pass,** then `pnpm lint && pnpm typecheck && pnpm test`.
- [ ] **Step 5: Commit.** `git commit -s -m "feat(mobile): new group and add members screens"`

Tasks 5 and 6 may share one branch (`feat/mobile-onboarding`) and one PR, since they are one stream.

---

### Task 7 (Stream B): Add expense, Paid by, Split options

**Files:**
- Create: `apps/mobile/src/draft.tsx`
- Modify: `apps/mobile/app/groups/[groupId]/expense/{_layout,new,paid-by,split}.tsx`
- Test: `apps/mobile/test/{add-expense.test.tsx,paid-by.test.tsx,split.test.tsx}`

**Interfaces:**
- Consumes: `newDraft`, `checkDraft`, `switchSplitMethod`, `applyKey`, `addExpense`, `getGroup`, `personName`, `formatMoney`, `useStore`, `newId`, `now`, `today`, `ui/*`.
- Produces: `draft.tsx`: `<DraftProvider groupId>` (mounted in `expense/_layout.tsx`, starts from `newDraft(group, profile.id, today())`) and `useDraft(): { draft: ExpenseDraft; setDraft(fn: (d: ExpenseDraft) => ExpenseDraft): void; check: DraftCheck }`. `check` is recomputed on every change.
- Screens: `docs/screens/06-AddExpense.md`, `34-Payers.md`, `72-PayersShort.md`, `07-Split.md`, `30-SplitExact.md`, `70-SplitExactBlocked.md`.
  - Add expense: close (X) → back to the group; group name; amount row (currency code + `amountText`, driven by `NumberPad` → `applyKey`); description field (max 80); chips **Paid by <name | N people>** → `paid-by`, **<check.split.label>** → `split`; preview `Sara 33.33 · Omar 33.33 · You 33.34` from `check.split.preview`; any of `amountError`, `payers.error`, `split.error`, `involvementError` shown as a `Banner`; **Save expense** enabled only when `check.canSave` → `addExpense` → `router.dismissTo('/groups/<id>')`. No category, "With", date or "More details" chips.
  - Paid by: chips **One person** / **Multiple people**. One person: a member list with a single choice. Multiple: a checkbox and an amount field per member, the rounding note, `payers.footer` or `Payments add up to the total`, and the error. **Done** is disabled while `payers.error` is set.
  - Split options: tabs **Equal** and **Exact** only (`switchSplitMethod`). Equal: a tick per member with the computed amount, and the rounding note when `total % included` ≠ 0: `100.00 doesn't divide evenly by 3. The extra 0.01 goes to the person who paid.`. Exact: an amount field per member, then `split.footer` or `Shares add up to the total`, and the error. **Done** is disabled while `split.error` is set.

- [ ] **Step 1: Write failing tests** (render the expense stack with a store holding the You/Sara/Omar group)
  - Add expense: keys `1 0 0` and description `Karahi dinner` show the preview `Sara 33.33 · Omar 33.33 · You 33.34`; Save stores one expense of 10000.
  - Typing `1 . 2 3 4` in a QAR group shows `1.23`.
  - Paid by: choosing Multiple with You `60.00` and Sara `10.00` on 100.00 shows `You are QAR 30.00 short.` and Done is disabled.
  - Split: Exact with `30.00`/`35.00`/`15.00` shows `QAR 20.00 left to assign.` and Done is disabled; after correcting Omar to `35.00`, Done is enabled and Add expense shows the chip `Split unequally`.
- [ ] **Step 2: Run and see them fail.**
- [ ] **Step 3: Implement** `draft.tsx` and the four route files.
- [ ] **Step 4: Run and see them pass,** then `pnpm lint && pnpm typecheck && pnpm test`.
- [ ] **Step 5: Commit.** `git commit -s -m "feat(mobile): add expense, paid by and split screens"`

---

### Task 8 (Stream C): Group, Balances, Record a payment

**Files:**
- Modify: `apps/mobile/app/groups/[groupId]/{index,balances,settle}.tsx`
- Test: `apps/mobile/test/{group.test.tsx,balances.test.tsx,settle.test.tsx}`

**Interfaces:**
- Consumes: `myStatus`, `groupTransfers`, `groupNets`, `entryLine`, `debtLine`, `checkPayment`, `recordPayment`, `getGroup`, `personName`, `formatMoney`, `useStore`, `newId`, `now`, `today`, `ui/*`.
- Screens: `docs/screens/05-Group.md`, `84-GroupEmpty.md`, `85-GroupSettled.md`, `08-Balances.md`, `09-Settle.md`, `74-SettleOverpay.md`.
  - Group: top bar (back → `/`, group name); balance card: `MoneyText` of `myStatus.net` with `You owe Sara` / `Sara owes you` (the first debt), or `You are all settled up` when the net is 0 and the group has entries; **Settle up** → `balances` (hidden when there are no debts). Chips **Expenses** (selected), **Balances** → `balances`, **Members** → `members`. Entries newest first, grouped by `date` (`Today`, `Yesterday`, else the date), each row from `entryLine`. Empty states: only you → `You're the only one here. Add members or share the link.` plus an **Add members** chip; no entries → `No expenses yet. Add the first one.`. Floating **Add expense** → `expense/new` (hidden while you are the only member, because an expense needs 2 people).
  - Balances: a "Simplify debts" tile showing On, not switchable (design non-goal). "Payments to settle": one card per transfer with `debtLine` and the amount, and **Settle up** only on transfers that involve you → `settle?from=<id>&to=<id>`. "Each person's balance": per member, `gets back QAR X in total` / `owes QAR X in total` (copy.md, Balances card) / `is settled up`. Caption `Hisabna records payments. Money moves in your bank app or Fawran.`
  - Record a payment: header `You pay Sara` with an editable amount prefilled with `owed` (`NumberPad` → `applyKey`); method chips Fawran (selected), Bank transfer, Cash, Other; info `Hisabna doesn't move money. Pay in your bank app, then record it here.`; `overpayWarning` as a `Banner`; **Record payment of QAR X** (enabled when `canRecord`) → `recordPayment` → `router.dismissTo('/groups/<id>/balances')`; **Not yet** → back.

- [ ] **Step 1: Write failing tests** (Villa 14 fixture)
  - Group shows `You owe Sara`, the row `Karahi dinner` with `You lent`, and the row `Groceries` with `Omar paid QAR 90.00`.
  - Group with only you shows `You're the only one here. Add members or share the link.` and no Add expense button.
  - Balances shows `You pay Sara` with a Settle up button and `Omar pays Sara` without one.
  - Record a payment prefilled with `43.34`; pressing **Record payment of QAR 43.34** leaves Balances with only `Omar pays Sara`.
  - Changing the amount to `63.34` shows `This is QAR 20.00 more than you owe. Record anyway? Sara will then owe you QAR 20.00.`
- [ ] **Step 2: Run and see them fail.**
- [ ] **Step 3: Implement** the three screens.
- [ ] **Step 4: Run and see them pass,** then `pnpm lint && pnpm typecheck && pnpm test`.
- [ ] **Step 5: Commit.** `git commit -s -m "feat(mobile): group, balances and record payment screens"`

---

### Task 9: Full-cycle test and a run on a device

**Files:**
- Test: `apps/mobile/test/cycle.test.tsx`
- Modify: `docs/TRACKING.md`, `docs/design/TRACKING.md` (note which mockups are now built)

**Interfaces:**
- Consumes: the whole app through its routes (`expo-router/testing-library` `renderRouter`).

- [ ] **Step 1: Write the cycle test.** It uses two people, because on one phone you can only record payments that involve you, so a third person's debt could never be settled. Start with empty storage:
  1. Profile `Khalid` → Continue → Home shows `No groups yet`.
  2. Create a group `Flat` → add `Sara` → Done → the group shows `No expenses yet. Add the first one.`
  3. Add expense: keys `1 0 0`, `Dinner`, Paid by Sara, Equal → Save → the group shows `You owe Sara` and `QAR 50.00`.
  4. Settle up → Balances shows `You pay Sara` `QAR 50.00` → Settle up → **Record payment of QAR 50.00**.
  5. Balances has no payments to settle; the group shows `You are all settled up`; Home shows `You are all settled up` and lists `Flat` under `Settled groups (1)`.
  Expected first run: PASS once Tasks 5–8 are merged. A failure here is an integration bug: fix it in the task that owns the screen.
- [ ] **Step 2: Run on a simulator or device.** `cd apps/mobile && npx expo start`; walk the same cycle by hand, then kill the app and reopen it: the data is still there and Home shows the same overall line.
- [ ] **Step 3: Full verification.** `pnpm lint && pnpm typecheck && pnpm test && pnpm licence-check`. All pass.
- [ ] **Step 4: Commit.** `git commit -s -m "test(mobile): full one-phone cycle"`
