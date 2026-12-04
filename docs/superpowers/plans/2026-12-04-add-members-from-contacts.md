# Add Members From Contacts Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** On Add members, pick a person from the phone's contacts to fill their name and save their phone number with them.

**Architecture:** `app-core` owns the rules (phone normalisation to E.164, an optional `phone` on `Member`, duplicate-number check, saved-state parsing). The mobile app wraps `expo-contacts` in `src/contacts.ts` (picker, Android permission, result shape) and the Add members screen uses it. Saved state stays `version: 1`.

**Tech Stack:** TypeScript, Vitest (`app-core`), Expo SDK 58 / React Native / Jest + `expo-router/testing-library` (mobile), `libphonenumber-js` (MIT), `expo-contacts` `~58.0.11`.

**Spec:** `docs/superpowers/specs/2026-12-04-add-members-from-contacts-design.md`

## Global Constraints

- Work in `/Users/dev007/drive/ct-projects/hisabna-worktrees/feat-members-from-contacts` on branch `feat/members-from-contacts`. Conventional Commits, every commit signed off (`git commit -s`), ending with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- `pnpm` on this machine: use `/Users/dev007/.cache/node/corepack/v1/pnpm/12.23.0/pnpm` (the global shim is broken). For root scripts put `/private/tmp/claude-501/-Users-dev007-drive-ct-projects-hisabna/1315a028-2a26-44b6-a407-fac6a03b433a/scratchpad/bin` first on `PATH` (it holds a working `pnpm` wrapper).
- Phone numbers are stored in E.164 (`+97455551234`) and shown in international format (`+974 5555 1234`).
- A number with no country code takes the device region's country; an unknown or missing region means Qatar (`QA`).
- Saved state stays `version: 1`; a member without `phone` has no `phone` key at all.
- Typing a name by hand keeps working exactly as today.
- Copy (exact): button **"Choose from contacts"**; number line **"{formatted} · from contacts"**; remove-number button label **"Remove number"**; chooser title **"Which number?"**; duplicate error **"{Name} already has this number in this group."**; unreadable number **"This phone number can't be read. Check it in your contacts."**; Android denied banner **"Hisabna can't open your contacts. Allow contacts in Settings, or type the name."**; list subtitle **"Hasn't joined yet · {formatted}"**.
- Before finishing: `pnpm lint && pnpm typecheck && pnpm test` and `pnpm licence-check` at the repo root.

## Review Focus

- A local number with spaces, dashes, brackets or a `00` prefix (`00974 5555-1234`, `(5555) 1234`) → the same E.164 as `+974 5555 1234`. Test in Task 1.
- The same person's number already in the group but written differently → still caught as a duplicate. Test in Task 2.
- A contact with a number but no name → the name field stays empty, the number is kept, Add stays disabled until a name is typed. Test in Task 4.
- Removing a member, then adding the same number again → allowed. Test in Task 2.
- Arabic-Indic digits in a contact's number (`+٩٧٤ ٥٥٥٥ ١٢٣٤`) → read as `+97455551234`. Test in Task 1.

---

### Task 1: Phone normalising and formatting in app-core

**Files:**
- Create: `packages/app-core/src/phone.ts`
- Modify: `packages/app-core/src/errors.ts` (add codes `BAD_PHONE`, `DUPLICATE_PHONE`), `packages/app-core/src/index.ts` (export), `packages/app-core/package.json` (dependency `libphonenumber-js`)
- Test: `packages/app-core/test/phone.test.ts`

**Interfaces:**
- Produces: `normalizePhone(raw: string, region: string | null): string` — returns E.164 or throws `AppError('BAD_PHONE', "This phone number can't be read. Check it in your contacts.")`. `formatPhone(e164: string): string` — international format. `isE164(x: string): boolean`. All exported from `@hisabna/app-core`.

- [ ] **Step 1: Add the dependency**

Run in `packages/app-core`: `pnpm add libphonenumber-js` (pin the resolved version exactly, as the repo pins other deps).

- [ ] **Step 2: Write the failing tests** in `test/phone.test.ts`

```ts
describe('normalizePhone', () => {
  it('keeps an international number', () => expect(normalizePhone('+974 5555 1234', 'QA')).toBe('+97455551234'));
  it('adds the region country to a local number', () => expect(normalizePhone('5555 1234', 'QA')).toBe('+97455551234'));
  it('uses the given region', () => expect(normalizePhone('050 123 4567', 'AE')).toBe('+971501234567'));
  it('falls back to Qatar for a missing or unknown region', () => {
    expect(normalizePhone('5555 1234', null)).toBe('+97455551234');
    expect(normalizePhone('5555 1234', 'ZZ')).toBe('+97455551234');
  });
  it('ignores spaces, dashes, brackets and a 00 prefix', () => {
    expect(normalizePhone('00974 5555-1234', 'QA')).toBe('+97455551234');
    expect(normalizePhone('(5555) 1234', 'QA')).toBe('+97455551234');
  });
  it('reads Arabic-Indic digits', () => expect(normalizePhone('+٩٧٤ ٥٥٥٥ ١٢٣٤', 'QA')).toBe('+97455551234'));
  it('rejects text that is not a number', () => {
    const err = expectAppError(() => normalizePhone('call me', 'QA'), 'BAD_PHONE');
    expect(err.message).toBe("This phone number can't be read. Check it in your contacts.");
    expectAppError(() => normalizePhone('12', 'QA'), 'BAD_PHONE');
  });
});
describe('formatPhone', () => {
  it('shows the international format', () => expect(formatPhone('+97455551234')).toBe('+974 5555 1234'));
});
describe('isE164', () => {
  it('accepts E.164 only', () => {
    expect(isE164('+97455551234')).toBe(true);
    expect(isE164('97455551234')).toBe(false);
    expect(isE164('+974 5555 1234')).toBe(false);
  });
});
```

(`expectAppError` is the existing helper in `test/helpers.ts`.)

- [ ] **Step 3: Run to see them fail**

Run: `pnpm exec vitest run test/phone.test.ts` in `packages/app-core`. Expected: FAIL, module `../src/phone.js` not found.

- [ ] **Step 4: Implement `src/phone.ts`**

Use `parsePhoneNumberFromString(raw, defaultCountry)` from `libphonenumber-js`; replace a leading `00` with `+` first. The default country is `region.toUpperCase()` when `isSupportedCountry` says so, else `'QA'`. Accept only `isPossible()` numbers (not `isValid()`, so numbers in newly opened ranges still work). `formatPhone` uses `formatInternational()`. `isE164` is `/^\+[1-9]\d{6,14}$/`. If Arabic-Indic digits aren't handled by the library, map `٠-٩` and `۰-۹` to ASCII before parsing.

- [ ] **Step 5: Run to see them pass**

Run: `pnpm exec vitest run test/phone.test.ts`. Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add packages/app-core pnpm-lock.yaml
git commit -s -m "feat(app-core): normalise and format phone numbers"
```

---

### Task 2: Optional phone on members, duplicate check and saved state

**Files:**
- Modify: `packages/app-core/src/types.ts` (`Member`), `packages/app-core/src/state.ts` (`addMember`), `packages/app-core/src/persist.ts` (`readMember`)
- Test: `packages/app-core/test/state.test.ts`, `packages/app-core/test/persist.test.ts`

**Interfaces:**
- Consumes: `isE164`, `AppError` codes from Task 1.
- Produces: `Member = { id; name; isOwner; isPlaceholder; joinedAt; phone?: string }` (E.164). `addMember(s, groupId, rawName, id, now, phone?: string): AppState` — `phone` must already be E.164.

- [ ] **Step 1: Write the failing tests** (add to the `addMember` describe block in `state.test.ts`)

```ts
it('saves an E.164 phone with the member', () => {
  const s = addMember(withGroup(), 'g1', 'Sara', 'p2', 2000, '+97455551234');
  expect(getGroup(s, 'g1').members[1]?.phone).toBe('+97455551234');
});
it('stores no phone key when none is given', () => {
  const s = addMember(withGroup(), 'g1', 'Sara', 'p2', 2000);
  expect('phone' in (getGroup(s, 'g1').members[1] ?? {})).toBe(false);
});
it('rejects a phone that is not E.164', () => {
  expectAppError(() => addMember(withGroup(), 'g1', 'Sara', 'p2', 2000, '5555 1234'), 'BAD_PHONE');
});
it('rejects a number already in the group', () => {
  const s = addMember(withGroup(), 'g1', 'Sara', 'p2', 2000, normalizePhone('+974 5555 1234', 'QA'));
  const err = expectAppError(
    () => addMember(s, 'g1', 'Sara K', 'p3', 3000, normalizePhone('00974 5555-1234', 'QA')),
    'DUPLICATE_PHONE',
  );
  expect(err.message).toBe('Sara already has this number in this group.');
});
it('allows the number again after that member is removed', () => {
  let s = addMember(withGroup(), 'g1', 'Sara', 'p2', 2000, '+97455551234');
  s = removeMember(s, 'g1', 'p2');
  expect(() => addMember(s, 'g1', 'Sara', 'p3', 3000, '+97455551234')).not.toThrow();
});
```

And in `persist.test.ts`:

```ts
it('round-trips a member phone', () => { /* state with a member phone → serialize → deserialize → toEqual */ });
it('loads a save made before phones existed', () => { /* member object with no phone key → loads, no phone key */ });
it('rejects a member phone that is not E.164', () => { /* phone: '5555' → AppError BAD_STATE */ });
```

- [ ] **Step 2: Run to see them fail**

Run: `pnpm exec vitest run` in `packages/app-core`. Expected: the new tests FAIL (phone ignored / no error).

- [ ] **Step 3: Implement**

`addMember`: after the name checks and before `GROUP_FULL`, if `phone !== undefined`: not `isE164` → `BAD_PHONE` (same message as Task 1); a member with the same `phone` → `DUPLICATE_PHONE` with the message above, naming the existing member. Spread `phone` into the member only when given. `readMember`: if `o.phone` is present it must be a string passing `isE164`, else `bad()`; copy it only when present.

- [ ] **Step 4: Run all app-core tests**

Run: `pnpm exec vitest run && pnpm typecheck && pnpm lint` in `packages/app-core`. Expected: all PASS, including the existing `addMember` and persist tests.

- [ ] **Step 5: Commit**

```bash
git add packages/app-core
git commit -s -m "feat(app-core): optional phone on members with duplicate check"
```

---

### Task 3: Contacts wrapper and device region in the mobile app

**Files:**
- Create: `apps/mobile/src/contacts.ts`
- Modify: `apps/mobile/src/env.ts` (add `deviceRegion`), `apps/mobile/package.json` (`expo-contacts ~58.0.11` via `npx expo install`), `apps/mobile/app.json` (plugin + blocked permission)
- Test: `apps/mobile/test/contacts.test.ts`, `apps/mobile/test/env.test.ts`

**Interfaces:**
- Produces:
  - `type PickedContact = { name: string; phones: { label: string; number: string }[] }`
  - `type PickResult = { kind: 'cancelled' } | { kind: 'denied' } | { kind: 'picked'; contact: PickedContact }`
  - `pickContact(): Promise<PickResult>`
  - `deviceRegion(): string | null` (the first locale's `regionCode`, upper-cased, or null)

- [ ] **Step 1: Install and configure**

Run in `apps/mobile`: `npx expo install expo-contacts` (if it fails under pnpm, `pnpm add expo-contacts@~58.0.11`). In `app.json` add `"expo-contacts"` to `plugins` with `{ "contactsPermission": "Hisabna uses a contact you pick to fill in a member's name and number." }`, and add `"blockedPermissions": ["android.permission.WRITE_CONTACTS"]` under `android` (the app only reads).

- [ ] **Step 2: Write the failing tests** in `test/contacts.test.ts`, with `jest.mock('expo-contacts', …)` controlling `requestPermissionsAsync` and `presentContactPickerAsync`, and `Platform.OS` set per test:

```ts
test('a cancelled pick returns cancelled', …)                       // picker resolves null → { kind: 'cancelled' }
test('Android asks for permission first and reports a refusal', …) // OS android, status 'denied' → { kind: 'denied' }, picker not called
test('iOS opens the picker without asking', …)                      // OS ios → requestPermissionsAsync not called
test('builds the name from first and last name when name is empty', …) // { firstName: 'Sara', lastName: 'K' } → name 'Sara K'
test('keeps only phones with a number, label defaulting to "phone"', …)
// phoneNumbers [{ label: 'mobile', number: '+974 5555 1234' }, { number: '' }, { digits: '44441234' }]
// → [{ label: 'mobile', number: '+974 5555 1234' }, { label: 'phone', number: '44441234' }]
```

And in `env.test.ts`: `deviceRegion()` returns `'QA'` for a locale with `regionCode: 'qa'` and `null` when it is missing (mock `expo-localization` as the existing env tests do).

- [ ] **Step 3: Run to see them fail**

Run: `pnpm exec jest test/contacts.test.ts test/env.test.ts` in `apps/mobile`. Expected: FAIL, module not found / function missing.

- [ ] **Step 4: Implement `src/contacts.ts` and `deviceRegion`**

Any thrown error from the picker counts as `cancelled`. The name is `contact.name`, else first + last joined with a space, trimmed.

- [ ] **Step 5: Run to see them pass**

Run: `pnpm exec jest test/contacts.test.ts test/env.test.ts`. Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add apps/mobile pnpm-lock.yaml
git commit -s -m "feat(mobile): contact picker wrapper and device region"
```

---

### Task 4: Choose from contacts on Add members

**Files:**
- Modify: `apps/mobile/app/groups/[groupId]/members.tsx`
- Create: `apps/mobile/src/ui/ChoiceSheet.tsx` (a bottom-sheet `Modal` listing options plus Cancel; reused later)
- Test: `apps/mobile/test/members.test.tsx`

**Interfaces:**
- Consumes: `pickContact`, `PickResult` (Task 3); `deviceRegion` (Task 3); `normalizePhone`, `formatPhone`, `addMember(..., phone?)` (Tasks 1–2).
- Produces: `ChoiceSheet({ visible, title, options: { key: string; label: string; detail?: string }[], onChoose: (key: string) => void, onCancel: () => void })`.

- [ ] **Step 1: Write the failing tests** in `members.test.tsx`, with `jest.mock('../src/contacts')` controlling `pickContact`:

```ts
test('picking a contact with one number fills the name and shows the number', …)
// picked { name: 'Sara Al-Kuwari', phones: [{ label: 'mobile', number: '5555 1234' }] }
// → field 'Sara Al-Kuwari'; text '+974 5555 1234 · from contacts'
test('Add saves the name and number, and the list shows the number', …)
// change name to 'Sara', press Add → saved member { name: 'Sara', phone: '+97455551234' }; text "Hasn't joined yet · +974 5555 1234"
test('a contact with several numbers asks which one', …)
// two phones → 'Which number?' shown; choose the second → its formatted number shown
test('a contact with no name keeps the number and waits for a name', …)
// { name: '', phones: [...] } → field empty, number shown, Add disabled
test('a contact with no number fills only the name', …)
// { name: 'Noor', phones: [] } → field 'Noor', no number line; Add saves a member with no phone
test('Remove number drops the number but keeps the name', …)
test('a refused permission shows the banner and typing still works', …)
// { kind: 'denied' } → banner text; changeText + Add still adds the member
test('a cancelled pick changes nothing', …)
test('the same number twice shows the duplicate message', …)
// seeded member with '+97455551234', pick '00974 5555 1234' and Add → 'Sara already has this number in this group.'
```

- [ ] **Step 2: Run to see them fail**

Run: `pnpm exec jest test/members.test.tsx` in `apps/mobile`. Expected: the new tests FAIL (button not found).

- [ ] **Step 3: Implement**

State: `phone: string | null` (E.164) next to `name`. "Choose from contacts" is a secondary `Button` with icon `book-open`, under the helper text. On `picked`: set the name (unless the contact name is empty, which leaves the field empty); with one phone, `normalizePhone(number, deviceRegion())`; with several, open `ChoiceSheet` (option label = formatted number if readable else the raw number, detail = the label); a `BAD_PHONE` error goes to `addError`. Under the field show the number line with a `Remove number` x (`TopBarButton`-style round icon). `onAdd` passes `phone ?? undefined` and clears it after a successful add. Typing in the name keeps the number. The member row subtitle shows `Hasn't joined yet · {formatPhone(m.phone)}` when a phone exists. Use `animateNextLayout()` when the number line appears or goes away.

- [ ] **Step 4: Run all mobile tests**

Run: `pnpm exec jest` in `apps/mobile`. Expected: all PASS.

- [ ] **Step 5: Commit**

```bash
git add apps/mobile
git commit -s -m "feat(mobile): choose members from contacts with their number"
```

---

### Task 5: Verify on a device and hand over

**Files:**
- Modify: `docs/TRACKING.md` (a "Members from contacts" section: what shipped, the spec and plan paths, PDF statement as the next piece and that it moves PDF export into v1)

- [ ] **Step 1: Root checks**

Run at the repo root (pnpm wrapper on `PATH`): `pnpm lint && pnpm typecheck && pnpm test && pnpm licence-check`. Expected: all pass; `libphonenumber-js` and `expo-contacts` accepted by the licence check.

- [ ] **Step 2: Simulator walkthrough**

In Expo Go on the iOS simulator: add a test contact with two numbers to the simulator's Contacts app first (through `agent-device`), then on Add members: pick it, choose a number, shorten the name, Add; pick a contact with no number; pick the same number again and see the duplicate message. Save screenshots.

- [ ] **Step 3: Commit, push, PR**

```bash
git add docs
git commit -s -m "docs: track members from contacts"
git push -u origin feat/members-from-contacts
```

Open a PR into `dev` (`gh pr create --base dev` from the worktree), noting it is stacked on #10 and must merge after it; link it to the thread.
