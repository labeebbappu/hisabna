import { computeNets, simplifyDebts } from '@hisabna/ledger';
import type { LedgerEntry, PersonId, Transfer } from '@hisabna/ledger';
import type { CurrencyCode } from '@hisabna/money';
import { formatMoney, personName } from './copy.js';
import { AppError } from './errors.js';
import { historyOf, liveEntries } from './lifecycle.js';
import { getGroup } from './state.js';
import type { AppState, Entry, Group, PaymentMethod } from './types.js';

export type GroupCard = { group: Group; net: bigint; debts: Transfer[]; lastActivityAt: number };
export type EntryLine = {
  title: string;
  subtitle: string;
  effect: 'lent' | 'borrowed' | 'not-involved' | 'payment';
  amount: bigint;
};

export const METHOD_LABEL: Record<PaymentMethod, string> = {
  fawran: 'Fawran',
  bank: 'Bank transfer',
  cash: 'Cash',
  other: 'Other',
};

/** Member ids in join order (`joinedAt` ascending): debt simplification ties depend on it. */
export function memberOrder(group: Group): PersonId[] {
  return [...group.members].sort((a, b) => a.joinedAt - b.joinedAt).map((m) => m.id);
}

/** The group's entries that count (not deleted). */
function groupEntries(s: AppState, groupId: string): Entry[] {
  return liveEntries(s, groupId);
}

function me(s: AppState): PersonId {
  if (!s.profile) throw new AppError('NO_PROFILE', 'Set up your profile first.');
  return s.profile.id;
}

/** Each member's net in the group's currency (paid minus owed); every member is present, 0 by default. */
export function groupNets(s: AppState, groupId: string): Map<PersonId, bigint> {
  const group = getGroup(s, groupId);
  const ledger: LedgerEntry[] = groupEntries(s, groupId).map((e) => ({
    id: e.id,
    currency: group.currency,
    deleted: e.deletedAt !== undefined,
    shares: e.shares,
  }));
  const computed = computeNets(ledger).get(group.currency) ?? new Map<PersonId, bigint>();
  const nets = new Map<PersonId, bigint>();
  for (const id of memberOrder(group)) nets.set(id, computed.get(id) ?? 0n);
  for (const [id, v] of computed) if (!nets.has(id)) nets.set(id, v);
  return nets;
}

/** The simplified "who pays whom" list for the group. */
export function groupTransfers(s: AppState, groupId: string): Transfer[] {
  return simplifyDebts(groupNets(s, groupId), memberOrder(getGroup(s, groupId)));
}

/** My net in the group and the simplified debts I am part of. */
export function myStatus(s: AppState, groupId: string): { net: bigint; debts: Transfer[] } {
  const id = me(s);
  const net = groupNets(s, groupId).get(id) ?? 0n;
  const debts = groupTransfers(s, groupId).filter((t) => t.from === id || t.to === id);
  return { net, debts };
}

function lastActivityAt(s: AppState, group: Group): number {
  // Every entry, deleted ones too: adding, editing, deleting and restoring are all activity.
  let latest: number | null = null;
  for (const e of s.entries) {
    if (e.groupId !== group.id) continue;
    for (const at of [e.createdAt, ...historyOf(e).map((h) => h.at)]) if (latest === null || at > latest) latest = at;
  }
  return latest ?? group.createdAt;
}

/** Home: the overall line per currency, then group cards split into active and settled, latest first. */
export function homeSummary(s: AppState): { overall: string[]; active: GroupCard[]; settled: GroupCard[] } {
  if (!s.profile || s.groups.length === 0) return { overall: ['You are all settled up'], active: [], settled: [] };
  const totals = new Map<CurrencyCode, bigint>();
  const active: GroupCard[] = [];
  const settled: GroupCard[] = [];
  for (const group of s.groups) {
    const { net, debts } = myStatus(s, group.id);
    totals.set(group.currency, (totals.get(group.currency) ?? 0n) + net);
    const card: GroupCard = { group, net, debts, lastActivityAt: lastActivityAt(s, group) };
    const allZero = [...groupNets(s, group.id).values()].every((v) => v === 0n);
    if (allZero && groupEntries(s, group.id).length > 0) settled.push(card);
    else active.push(card);
  }
  const byLatest = (a: GroupCard, b: GroupCard) => b.lastActivityAt - a.lastActivityAt;
  active.sort(byLatest);
  settled.sort(byLatest);
  const overall: string[] = [];
  for (const [code, net] of totals) {
    if (net > 0n) overall.push(`Overall, you are owed ${formatMoney(net, code)}`);
    else if (net < 0n) overall.push(`Overall, you owe ${formatMoney(net, code)}`);
  }
  if (overall.length === 0) overall.push('You are all settled up');
  return { overall, active, settled };
}

/** A person's name for mid-sentence use: "you" for me, otherwise their name. Never capitalised. */
export function nameMid(group: Group, id: PersonId, me: PersonId): string {
  return id === me ? 'you' : personName(group, id, me);
}

/** "You pay Sara", "Omar pays Sara", "Sara pays you". */
export function debtLine(t: Transfer, group: Group, me: PersonId): string {
  const verb = t.from === me ? 'pay' : 'pays';
  return `${personName(group, t.from, me)} ${verb} ${nameMid(group, t.to, me)}`;
}

/** One row of the group's entry list: what it was and how it affects me. */
export function entryLine(entry: Entry, group: Group, me: PersonId): EntryLine {
  const money = formatMoney(entry.total, group.currency);
  if (entry.kind === 'payment') {
    return {
      title: `${personName(group, entry.from, me)} paid ${nameMid(group, entry.to, me)} ${money}`,
      subtitle: `Payment recorded · ${METHOD_LABEL[entry.method]}`,
      effect: 'payment',
      amount: entry.total,
    };
  }
  const payers = entry.shares.filter((sh) => sh.paid > 0n);
  const first = payers[0];
  const subtitle =
    payers.length === 1 && first
      ? `${personName(group, first.personId, me)} paid ${money}`
      : `${payers.length} people paid ${money}`;
  const mine = entry.shares.find((sh) => sh.personId === me);
  const diff = mine ? mine.paid - mine.owed : 0n;
  if (diff > 0n) return { title: entry.description, subtitle, effect: 'lent', amount: diff };
  if (diff < 0n) return { title: entry.description, subtitle, effect: 'borrowed', amount: -diff };
  return { title: entry.description, subtitle, effect: 'not-involved', amount: 0n };
}
