# Simpler Add expense Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Paid by becomes three buttons (You / Other / Multiple) on the expense form, every expense splits equally between all members, and the amount shows a blinking cursor.

**Architecture:** app-core gains two small pure helpers (`everyoneSplit`, `payerChoice`); the mobile form swaps its Paid by / Split chips for three payer buttons plus a fixed split line, and loses the Split route. A shared `AmountCursor` component is placed after the amount on the expense form and on Record a payment.

**Tech Stack:** pnpm/turbo monorepo; `packages/app-core` (TS, Vitest); `apps/mobile` (Expo SDK 58, expo-router, Jest + `expo-router/testing-library`).

**Spec:** `docs/superpowers/specs/2026-12-05-simple-expense-design.md`

## Global Constraints

- Copy: buttons read exactly `You`, `Other`, `Multiple`. With another single payer chosen, `Other` reads that person's name. With 2+ payers, `Multiple` reads `N people`.
- Split line copy: `Split equally between everyone · N people` (N = all members), followed by the existing `previewLine` when there is an amount.
- Other and Multiple are disabled when the group has one member.
- Every saved expense (add or edit) is Equal over all current members in join order (`splitWith` = all member ids).
- Cursor: accent colour, blinks about once a second, hidden from screen readers, solid (no blink) under Reduce motion.
- Never commit to `dev`; work on `feat/simple-expense`; `git commit -s` with Conventional Commits; run `pnpm lint && pnpm typecheck && pnpm test` before done; update `docs/TRACKING.md`.
- Use the pnpm binary `/Users/dev007/.cache/node/corepack/v1/pnpm/12.23.0/pnpm` with the scratchpad `bin` wrapper first on PATH for root scripts.

## Review Focus

1. Editing an expense saved with a subset split: opening Edit must re-split to everyone and show the split change in "What will change" (not silently keep the subset). Test in Task 2.
2. Switching Multiple → You must drop the per-person amounts so the chip and saved payer are You alone. Test in Task 1 (`payerChoice`) and Task 2.
3. Choosing Other, then You, then Other again: the sheet lists every member except you; choosing the current payer again is harmless. Test in Task 2.
4. A one-member group: Other and Multiple disabled, You selected, and saving still refused with the existing "only involves you" message. Test in Task 2.
5. The cursor must not change what screen readers announce for the amount (`Amount, QAR 12.5`). Test in Task 3.

---

### Task 1: app-core helpers and removing the Exact switch

**Files:**
- Modify: `packages/app-core/src/draft.ts` (add helpers; delete `switchSplitMethod`)
- Modify: `packages/app-core/src/index.ts:26` (exports)
- Test: `packages/app-core/test/draft.test.ts` (remove `switchSplitMethod` tests, add new ones)

**Interfaces:**
- Produces:
  - `everyoneSplit(draft: ExpenseDraft, group: Group): ExpenseDraft` — returns the draft with `split = { method: 'equal', included: membersInOrder(group).map(m => m.id) }`; returns the same object when already equal over exactly those ids in that order.
  - `type PayerChoice = 'you' | 'other' | 'multiple'`
  - `payerChoice(paidBy: PaidBy, me: PersonId): PayerChoice` — `one` + me → `you`; `one` + someone else → `other`; `multiple` → `multiple`.
  - `toMultiplePayers(draft: ExpenseDraft): ExpenseDraft` — moves the existing logic from `paid-by.tsx` `toMultiple` into app-core (current payer starts with the whole `amountText`; unchanged when already multiple).

- [ ] **Step 1: Write failing tests** in `draft.test.ts`:
  - `everyoneSplit` on a draft with `included: [sara]` in a 3-member group → `included` equals all three ids in join order; calling it again returns the same object (`toBe`).
  - `everyoneSplit` on an Exact split → becomes Equal over everyone.
  - `payerChoice({mode:'one', personId: me}, me) === 'you'`, `({mode:'one', personId: sara}) === 'other'`, `({mode:'multiple', amounts:{}}) === 'multiple'`.
  - `toMultiplePayers` on `amountText: '200'`, payer Sara → `{mode:'multiple', amounts:{[sara]:'200'}}`; on an already-multiple draft returns it unchanged (`toBe`).
  - `addExpense` with a draft built by `everyoneSplit(newDraft(...))` saves `splitWith` = all member ids.
- [ ] **Step 2: Run** `pnpm --filter @hisabna/app-core test` — expect the new tests to FAIL (not exported).
- [ ] **Step 3: Implement** the three helpers in `draft.ts`; delete `switchSplitMethod` and its tests; update `index.ts` exports (`everyoneSplit`, `payerChoice`, `toMultiplePayers`, `type PayerChoice`).
- [ ] **Step 4: Run** `pnpm --filter @hisabna/app-core test && pnpm --filter @hisabna/app-core typecheck` — PASS.
- [ ] **Step 5: Commit** `feat(app-core): helpers for an everyone split and the payer buttons`.

### Task 2: Paid by buttons on the form, fixed split, no Split page

**Files:**
- Modify: `apps/mobile/src/ExpenseForm.tsx` (replace the two chips)
- Modify: `apps/mobile/src/draft.tsx` (`DraftProvider` applies `everyoneSplit` to the initial draft, add and edit)
- Modify: `apps/mobile/app/groups/[groupId]/expense/paid-by.tsx` (multiple-only page)
- Delete: `apps/mobile/app/groups/[groupId]/expense/split.tsx`, `apps/mobile/test/split.test.tsx`
- Modify: `apps/mobile/app/groups/[groupId]/expense/_layout.tsx:5` (comment: Paid by only)
- Test: `apps/mobile/test/add-expense.test.tsx`, `edit-expense.test.tsx`, `paid-by.test.tsx`, `cycle.test.tsx`

**Interfaces:**
- Consumes: `everyoneSplit`, `payerChoice`, `toMultiplePayers` from Task 1; `ChoiceSheet` from `src/ui/ChoiceSheet.tsx`; `Chip` (`selected`, `onPress`, `icon`; add a `disabled` prop if it lacks one).
- Produces: buttons with accessible names `You`, `Other` (or the payer's name), `Multiple` (or `N people`); the Other sheet titled `Who paid?` listing other members by name.

Behaviour:
- You → `paidBy = {mode:'one', personId: me}`.
- Other → opens the sheet; choosing a member sets `{mode:'one', personId}`; Cancel leaves the draft unchanged.
- Multiple → `setDraft(toMultiplePayers)` then `router.push('/groups/<id>/expense/paid-by')`. Pressing it when already multiple just opens the page.
- Paid by page: title `Who paid?`; remove the One person / Multiple people chips; if opened while `mode === 'one'` it calls `setDraft(toMultiplePayers)` once on mount.

- [ ] **Step 1: Update/write failing tests**
  - add-expense: shows buttons `You` (selected), `Other`, `Multiple` and text `Split equally between everyone · 3 people`; no `Split equally · 3 people` button.
  - add-expense: press `Other`, choose `Sara` → button named `Sara` is selected; press `You` → `You` selected and `Other` back to `Other`.
  - add-expense: press `Multiple` → Paid by page opens (`Who paid?`); enter Sara 150, You 50 for total 200, Done → back on form `2 people` selected; Save writes shares with Sara paid 150 and You paid 50 and all three members owing a share (owed amounts summing to 200.00; leftover units follow the existing `splitEqual` rule).
  - add-expense: after Multiple with amounts, press `You`, Save → saved entry has one payer (You) for the total.
  - add-expense: one-member group → `Other` and `Multiple` disabled.
  - edit-expense: an expense saved with `splitWith: [me, sara]` in a 3-member group → on open, "What will change" shows the split change and Save changes is enabled; saving stores `splitWith` of all three.
  - paid-by.test: drop the "one person" test; adjust the rest to open the page via `Multiple`.
  - cycle.test: Sara pays via `Other` → `Sara`; split line reads `· 2 people`.
- [ ] **Step 2: Run** `pnpm --filter mobile test` — new tests FAIL.
- [ ] **Step 3: Implement** the form buttons + sheet, the provider's `everyoneSplit`, the simplified Paid by page; delete the Split route and test.
- [ ] **Step 4: Run** `pnpm --filter mobile test && pnpm --filter mobile typecheck && pnpm --filter mobile lint` — PASS.
- [ ] **Step 5: Commit** `feat(mobile): You / Other / Multiple payer buttons and an everyone split`.

### Task 3: Blinking amount cursor

**Files:**
- Create: `apps/mobile/src/ui/AmountCursor.tsx`
- Modify: `apps/mobile/src/ExpenseForm.tsx` (after the amount `Text`, inside the amount row)
- Modify: `apps/mobile/app/groups/[groupId]/settle.tsx` (same place)
- Test: `apps/mobile/test/ui.test.tsx`, `settle.test.tsx`, `add-expense.test.tsx`

**Interfaces:**
- Produces: `AmountCursor({ height }: { height: number }): JSX.Element` — a 2-px-wide `colors.accent` bar, `testID="amount-cursor"`, `accessibilityElementsHidden` and `importantForAccessibility="no-hide-descendants"`; opacity loops 1 → 0 → 1 over ~1000 ms with `Animated.loop` (native driver); when `useReducedMotion()` is true, no loop and opacity 1.

- [ ] **Step 1: Write failing tests**: `getByTestId('amount-cursor')` exists on Add expense and Record a payment; the amount's accessibility label is unchanged (`Amount, QAR 0` on a new expense); in `ui.test.tsx`, with reduced motion mocked on, the cursor renders with opacity 1.
- [ ] **Step 2: Run** `pnpm --filter mobile test` — FAIL.
- [ ] **Step 3: Implement** `AmountCursor` and place it in both amount rows (height matches the amount line height, 60 on settle; same on the form).
- [ ] **Step 4: Run** the full check: `pnpm lint && pnpm typecheck && pnpm test` — PASS.
- [ ] **Step 5: Update `docs/TRACKING.md`** (a "Simpler Add expense" section: payer buttons, everyone split, cursor; note split choices removed by decision 2026-12-05) and **commit** `feat(mobile): blinking cursor after the amount`.
