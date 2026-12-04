import type { PersonId } from '@hisabna/ledger';
import type { CurrencyCode } from '@hisabna/money';
import { groupNets, groupTransfers, memberOrder } from './balances.js';
import { formatMoney, personName } from './copy.js';
import { AppError } from './errors.js';
import { getGroup } from './state.js';
import type { AppState, Group } from './types.js';

/** One line of a person's statement: an entry they paid into or owed on. */
export type StatementRow = {
  kind: 'expense' | 'payment';
  /** YYYY-MM-DD, as stored. */
  date: string;
  /** The expense description, or "Sara paid Khalid" for a payment. */
  title: string;
  /** For a payment, who paid whom (names), so a layout can isolate each name; null for expenses. */
  parties: { from: string; to: string } | null;
  /** Everyone who paid, in member order, ", "-joined. */
  paidBy: string;
  total: bigint;
  /** What the entry says the person owes; null for payments. */
  share: bigint | null;
  /** The person's paid minus owed on this entry. The rows' effects add up to `net`. */
  effect: bigint;
};

/** Everything a person's statement shows, as plain data. It names everyone, the user included, by name. */
export type Statement = {
  groupName: string;
  currency: CurrencyCode;
  personName: string;
  net: bigint;
  /** "Omar owes QAR 53.33 in total" / "Sara gets back QAR 96.67 in total". */
  balanceLine: string;
  /** The group's simplified payments that involve the person, by name ("Omar" pays "Sara"). */
  settle: { from: string; to: string; amount: bigint }[];
  /** Oldest first. */
  rows: StatementRow[];
};

function profileOf(s: AppState) {
  if (!s.profile) throw new AppError('NO_PROFILE', 'Set up your profile first.');
  return s.profile;
}

/** A name for someone reading about themselves: the user is their profile name, never "You". */
function namer(s: AppState, group: Group): (id: PersonId) => string {
  const profile = profileOf(s);
  return (id) => (id === profile.id ? profile.name : personName(group, id, profile.id));
}

/** The statement of `personId` in the group. */
export function personStatement(s: AppState, groupId: string, personId: PersonId): Statement {
  const group = getGroup(s, groupId);
  const name = namer(s, group);
  const order = memberOrder(group);
  const rank = (id: PersonId) => {
    const i = order.indexOf(id);
    return i === -1 ? order.length : i;
  };
  const net = groupNets(s, groupId).get(personId) ?? 0n;
  const who = name(personId);
  const amount = formatMoney(net, group.currency);
  const balanceLine = net > 0n ? `${who} gets back ${amount} in total` : net < 0n ? `${who} owes ${amount} in total` : `${who} is settled up`;

  const settle = groupTransfers(s, groupId)
    .filter((t) => t.from === personId || t.to === personId)
    .map((t) => ({ from: name(t.from), to: name(t.to), amount: t.amount }));

  const rows: StatementRow[] = s.entries
    .filter((e) => e.groupId === groupId && e.deletedAt === undefined)
    .sort((a, b) => (a.date === b.date ? a.createdAt - b.createdAt : a.date < b.date ? -1 : 1))
    .flatMap((e): StatementRow[] => {
      const mine = e.shares.find((x) => x.personId === personId);
      if (!mine || (mine.paid === 0n && mine.owed === 0n)) return [];
      const payers = e.shares
        .filter((x) => x.paid > 0n)
        .map((x) => x.personId)
        .sort((a, b) => rank(a) - rank(b));
      const effect = mine.paid - mine.owed;
      if (e.kind === 'payment') {
        return [
          {
            kind: 'payment',
            date: e.date,
            title: `${name(e.from)} paid ${name(e.to)}`,
            parties: { from: name(e.from), to: name(e.to) },
            paidBy: payers.map(name).join(', '),
            total: e.total,
            share: null,
            effect,
          },
        ];
      }
      return [
        {
          kind: 'expense',
          date: e.date,
          title: e.description,
          parties: null,
          paidBy: payers.map(name).join(', '),
          total: e.total,
          share: mine.owed,
          effect,
        },
      ];
    });

  return { groupName: group.name, currency: group.currency, personName: who, net, balanceLine, settle, rows };
}

/** The people who get a statement: everyone but the user with money to settle, in member order. */
export function statementPeople(
  s: AppState,
  groupId: string,
): { id: PersonId; name: string; net: bigint; phone?: string }[] {
  const me = profileOf(s).id;
  const group = getGroup(s, groupId);
  const nets = groupNets(s, groupId);
  return memberOrder(group).flatMap((id) => {
    const net = nets.get(id) ?? 0n;
    if (id === me || net === 0n) return [];
    const member = group.members.find((m) => m.id === id);
    return [{ id, name: member?.name ?? 'Unknown', net, ...(member?.phone ? { phone: member.phone } : {}) }];
  });
}
