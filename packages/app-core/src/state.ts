import type { CurrencyCode } from '@hisabna/money';
import type { PersonId } from '@hisabna/ledger';
import { AppError } from './errors.js';
import { badPhone, isE164 } from './phone.js';
import type { AppState, Group, GroupType, Profile } from './types.js';

const PERSON_NAME_MAX = 40;
const GROUP_NAME_MAX = 50;
const GROUP_MEMBERS_MAX = 100;

/** Trim and check a name; length counts code points, so an emoji is one character. */
function cleanName(raw: string, max: number): string {
  const name = raw.trim();
  if (name.length === 0) throw new AppError('NAME_REQUIRED', 'Enter a name.');
  if ([...name].length > max) throw new AppError('NAME_TOO_LONG', `Use ${max} characters or fewer.`);
  return name;
}

function replaceGroup(s: AppState, group: Group): AppState {
  return { ...s, groups: s.groups.map((g) => (g.id === group.id ? group : g)) };
}

export function emptyState(): AppState {
  return { version: 1, profile: null, groups: [], entries: [] };
}

/**
 * Set or edit the profile. Once set, the profile id (the guest identity) never changes.
 * A new name is also given to You (the member with the profile id) in every group.
 */
export function setProfile(s: AppState, p: Profile): AppState {
  const name = cleanName(p.name, PERSON_NAME_MAX);
  const id = s.profile?.id ?? p.id;
  const profile = { ...p, id, name };
  if (!s.profile || s.profile.name === name) return { ...s, profile };
  const groups = s.groups.map((g) =>
    g.members.some((m) => m.id === id) ? { ...g, members: g.members.map((m) => (m.id === id ? { ...m, name } : m)) } : g,
  );
  return { ...s, profile, groups };
}

export function getGroup(s: AppState, groupId: string): Group {
  const group = s.groups.find((g) => g.id === groupId);
  if (!group) throw new AppError('UNKNOWN_GROUP', 'This group no longer exists.');
  return group;
}

export function createGroup(
  s: AppState,
  input: { name: string; type: GroupType; currency: CurrencyCode },
  id: string,
  now: number,
): AppState {
  // Idempotent on id: a repeated create (a double tap) changes nothing.
  if (s.groups.some((g) => g.id === id)) return s;
  if (!s.profile) throw new AppError('NO_PROFILE', 'Set up your profile first.');
  const name = cleanName(input.name, GROUP_NAME_MAX);
  const group: Group = {
    id,
    name,
    type: input.type,
    currency: input.currency,
    createdAt: now,
    members: [{ id: s.profile.id, name: s.profile.name, isOwner: true, isPlaceholder: false, joinedAt: now }],
  };
  return { ...s, groups: [...s.groups, group] };
}

/**
 * Add a placeholder member: someone who has not joined yet but can be split with.
 * `phone`, when given, must already be E.164 (see normalizePhone).
 */
export function addMember(
  s: AppState,
  groupId: string,
  rawName: string,
  id: string,
  now: number,
  phone?: string,
): AppState {
  const group = getGroup(s, groupId);
  const name = cleanName(rawName, PERSON_NAME_MAX);
  const key = name.toLowerCase();
  const existing = group.members.find((m) => m.name.toLowerCase() === key);
  if (existing) {
    throw new AppError(
      'DUPLICATE_MEMBER',
      `There is already a member called ${existing.name}. Use a different name, e.g. ${name} 2.`,
    );
  }
  if (phone !== undefined) {
    if (!isE164(phone)) throw badPhone();
    const holder = group.members.find((m) => m.phone === phone);
    if (holder) throw new AppError('DUPLICATE_PHONE', `${holder.name} already has this number in this group.`);
  }
  if (group.members.length >= GROUP_MEMBERS_MAX) {
    throw new AppError('GROUP_FULL', `A group can have up to ${GROUP_MEMBERS_MAX} members.`);
  }
  const member = { id, name, isOwner: false, isPlaceholder: true, joinedAt: now, ...(phone === undefined ? {} : { phone }) };
  return replaceGroup(s, { ...group, members: [...group.members, member] });
}

/** Remove a placeholder who is in no entry. The owner and joined members stay. */
export function removeMember(s: AppState, groupId: string, memberId: PersonId): AppState {
  const group = getGroup(s, groupId);
  const member = group.members.find((m) => m.id === memberId);
  if (!member) return s;
  if (member.isOwner) throw new AppError('MEMBER_IN_USE', "You can't remove the group owner.");
  if (!member.isPlaceholder) {
    throw new AppError('MEMBER_IN_USE', `${member.name} has joined the group, so they can't be removed.`);
  }
  const uses = s.entries.filter(
    (e) =>
      e.groupId === groupId &&
      (e.shares.some((sh) => sh.personId === memberId) ||
        (e.kind === 'payment' && (e.from === memberId || e.to === memberId)) ||
        // An Equal split keeps everyone it was between, even someone whose share rounded to 0.
        (e.kind === 'expense' && e.splitWith?.includes(memberId) === true)),
  );
  if (uses.some((e) => e.deletedAt === undefined)) {
    throw new AppError('MEMBER_IN_USE', `${member.name} is part of an expense, so they can't be removed.`);
  }
  // Deleted entries keep their people so a restore never names someone who is gone.
  if (uses.length > 0) {
    throw new AppError(
      'MEMBER_IN_USE',
      `${member.name} is part of a deleted entry, so they can't be removed. Deleted entries can be restored.`,
    );
  }
  return replaceGroup(s, { ...group, members: group.members.filter((m) => m.id !== memberId) });
}
