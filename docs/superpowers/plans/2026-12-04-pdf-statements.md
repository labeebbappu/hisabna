# Send Statements As PDF Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** From Balances, open "Send statements", and share each person's own PDF statement through the phone's share menu (WhatsApp).

**Architecture:** `app-core` builds a plain-data `Statement` for one person (names, balance, settle lines, activity rows that reconcile to the balance). The mobile app turns it into HTML (`src/statement/html.ts`), prints it to a PDF with `expo-print`, gives it a readable file name with `expo-file-system`, and opens the share menu with `expo-sharing` (`src/statement/share.ts`). A new screen lists the people with money to settle.

**Tech Stack:** TypeScript, Vitest (`app-core`), Expo SDK 58 / React Native / Jest (mobile), `expo-print`, `expo-sharing`, `expo-file-system` at the versions Expo bundles.

**Spec:** `docs/superpowers/specs/2026-12-04-pdf-statements-design.md`

## Global Constraints

- Work in a task worktree on branch `feat/pdf-statements`, created from `origin/dev` (see `docs/WORKFLOW.md`). Conventional Commits, every commit signed off (`git commit -s`).
- Use the pnpm version pinned in the root `package.json` (`packageManager`). Expo's dev server rewrites `apps/mobile/tsconfig.json`; never commit that change.
- The PDF names everyone by name: the user is their **profile name**, never "You".
- Only members other than the user with a **non-zero** net get a statement.
- Copy (exact): Balances button **"Send statements"** (icon `send`); screen title **"Send statements"**; row button **"Send"**, while building **"Preparing…"**, after sharing a check and **"Shared"**; error banner **"Couldn't make the statement. Try again."**; empty state **"Everyone is settled. There are no statements to send."**
- PDF copy (exact): title **"Hisabna statement"**; **"Made on {date}"**; balance **"{Name} owes {amount} in total"** / **"{Name} gets back {amount} in total"**; section **"To settle"** with lines **"{From} pays {To} {amount}"** and the note **"Debts are simplified: fewer payments, same totals."**; section **"Activity"** with columns **Date · Description · Paid by · Total · Their share · Effect**; effect words **"↓ lent"**, **"↑ borrowed"** (expenses), **"↓ paid"**, **"↑ received"** (payments); last row **"Balance"**; footer **"Hisabna records payments. Money moves in your bank app or Fawran."** and **"Sent from Hisabna"**.
- Dates: entry dates (`YYYY-MM-DD`) and "Made on" as day, short month, year in the given locale ("4 Dec 2026" for `en-GB`).
- File name: **`Hisabna - {group} - {person}.pdf`**, with `/ \ : * ? " < > |` removed.
- The PDF uses print colours (dark text on white), not the app's dark theme; owe/owed amounts use the light-theme tokens `owe`/`owed` from `@hisabna/tokens`.
- Before finishing: `pnpm lint && pnpm typecheck && pnpm test` and `pnpm licence-check` at the root.

## Review Focus

- A name or description containing `<`, `>`, `&` or `"` (e.g. `Tom & "Jerry" <b>`) → shown as text in the PDF, never as markup. Test in Task 2.
- An Arabic name or description (`سارة`, `عشاء`) → its cell has `dir="auto"` so it reads right to left. Test in Task 2.
- A group or person name with `/` or `:` (`Flat 3/B: Doha`) → a file name the share menu accepts. Test in Task 2.
- An expense with two payers (Sara and Khalid both paid) → "Paid by" lists both names and the person's effect is their paid minus owed. Test in Task 1.
- Double-tapping Send, or tapping a second person's Send while one PDF is building → only one share menu at a time. Test in Task 4.

---

### Task 1: Statement data in app-core

**Files:**
- Create: `packages/app-core/src/statement.ts`
- Modify: `packages/app-core/src/index.ts`
- Test: `packages/app-core/test/statement.test.ts`

**Interfaces:**
- Produces:
  ```ts
  export type StatementRow = {
    kind: 'expense' | 'payment';
    date: string;          // YYYY-MM-DD, as stored
    title: string;         // expense description, or "Sara paid Khalid"
    parties: { from: string; to: string } | null; // payments only, so the PDF can isolate each name
    paidBy: string;        // names of everyone who paid, ", "-joined
    total: bigint;
    share: bigint | null;  // what the entry says the person owes; null for payments
    effect: bigint;        // the person's paid minus owed on this entry
  };
  export type Statement = {
    groupName: string;
    currency: CurrencyCode;
    personName: string;
    net: bigint;
    balanceLine: string;                                  // "Omar owes QAR 53.33 in total"
    settle: { from: string; to: string; amount: bigint }[]; // { from: "Omar", to: "Sara", amount }, in the simplifier's order (largest first)
    rows: StatementRow[];                                  // oldest first (date, then createdAt)
  };
  export function personStatement(s: AppState, groupId: string, personId: PersonId): Statement;
  export function statementPeople(s: AppState, groupId: string): { id: PersonId; name: string; net: bigint; phone?: string }[];
  ```
  Throws `AppError('NO_PROFILE')` without a profile (reuse the existing message).

- [ ] **Step 1: Write the failing tests** with the existing `villa()` fixture (Khalid paid Karahi dinner 100.00, Sara paid Kahramaa bill 240.00, Omar paid Groceries 90.00, all split equally by Khalid, Sara and Omar):

```ts
it("builds Omar's statement with names, not You", () => {
  const st = personStatement(villa(), VILLA, OMAR);
  expect(st.personName).toBe('Omar');
  expect(st.net).toBe(-5333n);
  expect(st.balanceLine).toBe('Omar owes QAR 53.33 in total');
  expect(st.settle).toEqual([{ from: 'Omar', to: 'Sara', amount: 5333n }]);
  expect(st.rows.map((r) => [r.title, r.paidBy, r.total, r.share, r.effect])).toEqual([
    ['Karahi dinner', 'Khalid', 10000n, 3333n, -3333n],
    ['Kahramaa bill', 'Sara', 24000n, 8000n, -8000n],
    ['Groceries', 'Omar', 9000n, 3000n, 6000n],
  ]);
});
it('rows always add up to the balance', () => { /* for SARA and OMAR: sum(effect) === net */ });
it("says gets back for a creditor and names the user by profile name", () => {
  const st = personStatement(villa(), VILLA, SARA);
  expect(st.balanceLine).toBe('Sara gets back QAR 96.67 in total');
  expect(st.settle).toEqual([{ from: 'Omar', to: 'Sara', amount: 5333n }, { from: 'Khalid', to: 'Sara', amount: 4334n }]);
});
it('lists a payment as "From paid To" with no share', () => {
  // villa() + recordPayment Omar → Sara 53.33 (fawran): Omar's last row
  // { kind: 'payment', title: 'Omar paid Sara', paidBy: 'Omar', total: 5333n, share: null, effect: 5333n }
});
it('names every payer of a multi-payer expense', () => {
  // an expense of 100.00 paid 60.00 by Sara and 40.00 by Khalid, split equally by all three:
  // Sara's row: paidBy 'Khalid, Sara' (payers in member order), effect 6000n - 3333n
});
it('leaves out entries the person had no part in', () => { /* villaAndKatara(): Katara hotel never in Sara's rows */ });
it('statementPeople lists others with a non-zero net, in member order, with their phone', () => {
  // villa() with Sara given phone '+97455551234' → [{ id: SARA, name: 'Sara', net: 9667n, phone: '+97455551234' }, { id: OMAR, ..., net: -5333n }]
});
it('throws NO_PROFILE without a profile', () => { /* expectAppError(..., 'NO_PROFILE') */ });
```

(Pin the multi-payer expected `paidBy` to member order; build its shares directly as `equalExpense` does, with two `paid` values.)

- [ ] **Step 2: Run to see them fail**

Run: `pnpm exec vitest run test/statement.test.ts` in `packages/app-core`. Expected: FAIL, module not found.

- [ ] **Step 3: Implement `src/statement.ts`**

Use `groupNets`, `groupTransfers`, `formatMoney`; rows from the group's entries where the person's share has `paid !== 0n || owed !== 0n`, sorted by `date` then `createdAt`. A name helper returns the profile name for the user, else the member name, else `personName`'s fallback. Payers are listed in member order.

- [ ] **Step 4: Run to see them pass**, then `pnpm exec vitest run && pnpm typecheck && pnpm lint` in `packages/app-core`. Expected: all PASS.

- [ ] **Step 5: Commit** — `feat(app-core): per-person statement data`

---

### Task 2: Statement HTML and file name

**Files:**
- Create: `apps/mobile/src/statement/html.ts`
- Test: `apps/mobile/test/statement-html.test.ts`

**Interfaces:**
- Consumes: `Statement`, `StatementRow` (Task 1), `formatMoney` from `@hisabna/app-core`, `color` from `@hisabna/tokens`.
- Produces: `statementHtml(s: Statement, opts: { madeOn: Date; locale?: string }): string`; `statementFileName(groupName: string, personName: string): string`; `formatDay(iso: string, locale?: string): string`.

- [ ] **Step 1: Write the failing tests**

```ts
test('the PDF says the balance, the settle lines and every row', () => {
  const html = statementHtml(omarStatement, { madeOn: new Date(2026, 11, 4), locale: 'en-GB' });
  for (const t of ['Hisabna statement', 'Villa 14 flatmates', 'Made on 4 Dec 2026', 'Omar owes QAR 53.33 in total',
    'To settle', 'Omar pays Sara', 'QAR 53.33', 'Debts are simplified: fewer payments, same totals.',
    'Karahi dinner', '↑ borrowed', '↓ lent', 'Balance', 'Hisabna records payments. Money moves in your bank app or Fawran.',
    'Sent from Hisabna']) expect(html).toContain(t);
});
test('payment rows use paid and received', () => { /* a payment row with effect > 0 → '↓ paid', < 0 → '↑ received' */ });
test('names and descriptions are escaped, never markup', () => {
  // personName 'Tom & "Jerry" <b>' → contains 'Tom &amp; &quot;Jerry&quot; &lt;b&gt;' and not '<b>'
});
test('text cells read in their own direction', () => {
  // personName 'سارة', a row title 'عشاء' → html contains '<td dir="auto">عشاء</td>' (or the name inside an element with dir="auto")
});
test('formatDay writes day, short month and year', () => expect(formatDay('2026-12-04', 'en-GB')).toBe('4 Dec 2026'));
test('the file name drops characters a file name cannot have', () => {
  expect(statementFileName('Flat 3/B: Doha', 'Sara')).toBe('Hisabna - Flat 3B Doha - Sara.pdf');
});
```

(`omarStatement` is a literal `Statement` in the test, matching Task 1's Omar values, so this test does not depend on app-core fixtures.)

- [ ] **Step 2: Run to see them fail**: `pnpm exec jest test/statement-html.test.ts` in `apps/mobile`. Expected: FAIL, module not found.

- [ ] **Step 3: Implement `src/statement/html.ts`**: one self-contained HTML document (inline CSS, A4, system font stack, table with header row repeated on page breaks via `thead`), every interpolated string through `escapeHtml`, text cells and names with `dir="auto"`, amounts with `formatMoney`, effect colours from the light-theme `owe`/`owed` tokens with the arrow words (never colour alone). File name: remove `/\\:*?"<>|`, collapse spaces.

- [ ] **Step 4: Run to see them pass.** Expected: PASS.

- [ ] **Step 5: Commit** — `feat(mobile): statement HTML and file name`

---

### Task 3: Make and share the PDF

**Files:**
- Create: `apps/mobile/src/statement/share.ts`
- Modify: `apps/mobile/package.json` (`npx expo install expo-print expo-sharing expo-file-system`; fall back to `pnpm add` with the bundled `~58` ranges), `apps/mobile/test/setup.ts` (default mocks)
- Test: `apps/mobile/test/statement-share.test.ts`

**Interfaces:**
- Consumes: `statementHtml`, `statementFileName` (Task 2).
- Produces: `shareStatement(s: Statement, opts?: { madeOn?: Date }): Promise<'shared' | 'failed'>`.

- [ ] **Step 1: Write the failing tests** (mocks for `expo-print`, `expo-sharing`, `expo-file-system` set per test):

```ts
test('prints the HTML, names the file and opens the share menu as a PDF', async () => {
  // printToFileAsync → { uri: 'file:///cache/abc.pdf' }; expect result 'shared';
  // printToFileAsync called with { html: statementHtml(st, …) }; the shared uri ends with
  // 'Hisabna%20-%20Villa%2014%20flatmates%20-%20Omar.pdf' or 'Hisabna - Villa 14 flatmates - Omar.pdf';
  // shareAsync options include { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' }
});
test('returns failed when sharing is not available', async () => { /* isAvailableAsync → false; printToFileAsync not called */ });
test('returns failed when printing throws', async () => { /* printToFileAsync rejects → 'failed' */ });
test('a closed share menu still counts as shared', async () => { /* shareAsync resolves → 'shared' */ });
```

- [ ] **Step 2: Run to see them fail.** Expected: FAIL, module not found.

- [ ] **Step 3: Implement.** Check `Sharing.isAvailableAsync()` first; `Print.printToFileAsync({ html })`; copy the result into the cache directory under `statementFileName(...)`, replacing an older file of the same name; `Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: <file name without .pdf> })`. Any thrown error → `'failed'`. Lesson from the contacts work: use the API that works in Expo Go on SDK 58 (check for deprecation warnings in Metro; `expo-file-system`'s legacy entry is acceptable if the new `File`/`Paths` API misbehaves) and confirm on the simulator in Task 5.

- [ ] **Step 4: Run all mobile tests.** Expected: PASS (the default mocks in `setup.ts` keep screen tests loading).

- [ ] **Step 5: Commit** — `feat(mobile): print a statement to PDF and share it`

---

### Task 4: Send statements screen and Balances button

**Files:**
- Create: `apps/mobile/app/groups/[groupId]/statements.tsx`
- Modify: `apps/mobile/app/groups/[groupId]/balances.tsx`, `apps/mobile/app/_layout.tsx` (register the route inside the profile guard)
- Test: `apps/mobile/test/statements.test.tsx`

**Interfaces:**
- Consumes: `statementPeople`, `personStatement` (Task 1); `shareStatement` (Task 3, mocked in these tests via `jest.mock('../src/statement/share')`); `formatPhone`; existing `AmountStack`, `Avatar`, `Button`, `Banner`, `Screen`, `TopBar`.

- [ ] **Step 1: Write the failing tests** (state: the mobile `villa14()` helper from `test/helpers/settle.ts`, with Sara given `phone: '+97455551234'`):

```ts
test('Balances opens Send statements', …)              // press 'Send statements' → pathname /groups/villa14/statements
test('Balances hides the button when everyone is settled', …)
test('lists Sara and Omar with amounts and Sara's number, not You', …)
// texts 'Sara', 'Omar', '+974 5555 1234'; no row named 'You'; two 'Send' buttons
test('Send shares that person's statement and marks the row Shared', …)
// shareStatement resolves 'shared' → called with a Statement whose personName is 'Omar'; 'Shared' shown in Omar's row
test('a failed share shows the error and keeps Send', …)   // 'failed' → banner text; Send still enabled
test('while one statement is preparing, every Send waits', …)
// shareStatement returns a pending promise; Omar's button reads 'Preparing…'; pressing Sara's Send does not call it again
test('the empty state when nobody has money to settle', …)
```

- [ ] **Step 2: Run to see them fail.** Expected: FAIL (button and route missing).

- [ ] **Step 3: Implement.** Screen state: `busy: PersonId | null`, `shared: Set<PersonId>`, `error: boolean`. Rows: `Avatar`, name, `AmountStack` (owe/owed words as on Balances: "↑ Owes" / "↓ Gets back"), phone line when present, then `Button` "Send" (secondary; `"Preparing…"` and disabled for the busy row; disabled for all while busy) or a check + "Shared" after success (Send stays available to send again). Balances: secondary `Button` "Send statements" with icon `send` under "Each person's balance" when `statementPeople` is non-empty.

- [ ] **Step 4: Run all mobile tests, typecheck and lint.** Expected: PASS.

- [ ] **Step 5: Commit** — `feat(mobile): send each person their statement`

---

### Task 5: Verify on the simulator, document, PR

**Files:**
- Modify: `docs/TRACKING.md` (a "PDF statements" section), `docs/HANDOFF.md` (scope: "export (CSV/Excel/PDF/JSON)" becomes "export (CSV/Excel/JSON; a per-person PDF statement is in)")

- [ ] **Step 1: Root checks**: `pnpm lint && pnpm typecheck && pnpm test && pnpm licence-check`. Expected: all pass, new packages accepted.
- [ ] **Step 2: Simulator**: in Expo Go, Villa-style data → Balances → Send statements → Send for one person: the share menu opens with the named PDF. Save the PDF to Files from the share menu (or open its preview) and screenshot it; check the balance, the table and the Balance row against the app. Watch Metro for deprecation warnings.
- [ ] **Step 3: Commit, push, PR into `dev`**, link it to the thread.

## As built

The plan above is kept as written, with the interfaces corrected to what shipped: `settle` entries carry
`from`/`to` names (largest debt first, as on Balances) and payment rows carry `parties`, so the PDF writes English
sentences left to right and isolates each name in `<bdi>` (Arabic names). "Made on" comes from `shareStatement`,
so `personStatement` takes no `now`. The PDF is A4 with print margins passed to `expo-print`, uses `en-GB` dates,
and the previous statement PDF is removed when the next one is made.
