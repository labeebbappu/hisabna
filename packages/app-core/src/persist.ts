import { isCurrencyCode } from '@hisabna/money';
import type { EntryShare } from '@hisabna/ledger';
import { AppError } from './errors.js';
import { isE164 } from './phone.js';
import type { AppState, Change, Entry, Group, HistoryEvent, Member, Profile } from './types.js';

const BIGINT_TEXT = /^-?\d+$/;
const GROUP_TYPES: readonly string[] = ['home', 'trip', 'couple', 'other'];
const PAYMENT_METHODS: readonly string[] = ['fawran', 'bank', 'cash', 'other'];
const SPLIT_METHODS: readonly string[] = ['equal', 'exact'];
const HISTORY_KINDS: readonly string[] = ['added', 'edited', 'deleted', 'restored'];
const CHANGE_FIELDS: readonly string[] = ['amount', 'description', 'paidBy', 'split'];

type Obj = Record<string, unknown>;

function bad(): never {
  throw new AppError('BAD_STATE', 'Saved data could not be read.');
}

function obj(x: unknown): Obj {
  if (typeof x !== 'object' || x === null || Array.isArray(x)) bad();
  return x as Obj;
}

function arr(x: unknown): unknown[] {
  if (!Array.isArray(x)) bad();
  return x;
}

function str(x: unknown): string {
  if (typeof x !== 'string') bad();
  return x;
}

function num(x: unknown): number {
  if (typeof x !== 'number' || !Number.isFinite(x)) bad();
  return x;
}

function e164(x: unknown): string {
  const s = str(x);
  if (!isE164(s)) bad();
  return s;
}

function bool(x: unknown): boolean {
  if (typeof x !== 'boolean') bad();
  return x;
}

function oneOf<T extends string>(x: unknown, allowed: readonly string[]): T {
  const v = str(x);
  if (!allowed.includes(v)) bad();
  return v as T;
}

function big(x: unknown): bigint {
  const v = str(x);
  if (!BIGINT_TEXT.test(v)) bad();
  return BigInt(v);
}

function currency(x: unknown) {
  if (!isCurrencyCode(x)) bad();
  return x;
}

function readProfile(x: unknown): Profile | null {
  if (x === null) return null;
  const o = obj(x);
  return { id: str(o.id), name: str(o.name), defaultCurrency: currency(o.defaultCurrency), timeZone: str(o.timeZone) };
}

function readMember(x: unknown): Member {
  const o = obj(x);
  return {
    id: str(o.id),
    name: str(o.name),
    isOwner: bool(o.isOwner),
    isPlaceholder: bool(o.isPlaceholder),
    joinedAt: num(o.joinedAt),
    ...(o.phone === undefined ? {} : { phone: e164(o.phone) }),
  };
}

function readGroup(x: unknown): Group {
  const o = obj(x);
  return {
    id: str(o.id),
    name: str(o.name),
    type: oneOf(o.type, GROUP_TYPES),
    currency: currency(o.currency),
    createdAt: num(o.createdAt),
    members: arr(o.members).map(readMember),
  };
}

function readShare(x: unknown): EntryShare {
  const o = obj(x);
  return { personId: str(o.personId), paid: big(o.paid), owed: big(o.owed) };
}

function readChange(x: unknown): Change {
  const o = obj(x);
  return { field: oneOf(o.field, CHANGE_FIELDS), from: str(o.from), to: str(o.to) };
}

function readHistoryEvent(x: unknown): HistoryEvent {
  const o = obj(x);
  return {
    at: num(o.at),
    kind: oneOf(o.kind, HISTORY_KINDS),
    ...(o.changes === undefined ? {} : { changes: arr(o.changes).map(readChange) }),
  };
}

function readEntry(x: unknown): Entry {
  const o = obj(x);
  const base = {
    id: str(o.id),
    groupId: str(o.groupId),
    total: big(o.total),
    date: str(o.date),
    createdAt: num(o.createdAt),
    shares: arr(o.shares).map(readShare),
    ...(o.deletedAt === undefined ? {} : { deletedAt: num(o.deletedAt) }),
    ...(o.history === undefined ? {} : { history: arr(o.history).map(readHistoryEvent) }),
  };
  if (o.kind === 'expense') {
    return {
      ...base,
      kind: 'expense',
      description: str(o.description),
      splitMethod: oneOf(o.splitMethod, SPLIT_METHODS),
      ...(o.splitWith === undefined ? {} : { splitWith: arr(o.splitWith).map(str) }),
    };
  }
  if (o.kind === 'payment') {
    return { ...base, kind: 'payment', from: str(o.from), to: str(o.to), method: oneOf(o.method, PAYMENT_METHODS) };
  }
  return bad();
}

/** JSON text for storage. Bigints are written as decimal strings so no precision is lost. */
export function serialize(s: AppState): string {
  return JSON.stringify(s, (_key, value: unknown) => (typeof value === 'bigint' ? value.toString() : value));
}

/** Parse and validate stored state. Throws AppError('BAD_STATE') on bad JSON, a wrong version or a wrong shape. */
export function deserialize(json: string): AppState {
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    bad();
  }
  const o = obj(raw);
  if (o.version !== 1) bad();
  const groups = arr(o.groups).map(readGroup);
  const entries = arr(o.entries).map(readEntry);
  checkPeople(groups, entries);
  return { version: 1, profile: readProfile(o.profile), groups, entries };
}

/** Every person an entry names (shares, payment from/to) must be a member of the entry's group. */
function checkPeople(groups: Group[], entries: Entry[]): void {
  const membersOf = new Map(groups.map((g) => [g.id, new Set(g.members.map((m) => m.id))]));
  for (const e of entries) {
    const members = membersOf.get(e.groupId) ?? bad();
    const people = e.shares.map((sh) => sh.personId);
    if (e.kind === 'payment') people.push(e.from, e.to);
    else if (e.splitWith) people.push(...e.splitWith);
    if (!people.every((id) => members.has(id))) bad();
  }
}
