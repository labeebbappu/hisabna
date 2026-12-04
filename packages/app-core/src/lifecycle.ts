import { AppError } from './errors.js';
import type { AppState, Entry, HistoryEvent } from './types.js';

export function getEntry(s: AppState, entryId: string): Entry {
  const entry = s.entries.find((e) => e.id === entryId);
  if (!entry) throw new AppError('UNKNOWN_ENTRY', 'This entry no longer exists.');
  return entry;
}

/** The entry's history; an entry saved before history existed has only its creation. */
export function historyOf(e: Entry): HistoryEvent[] {
  return e.history ?? [{ at: e.createdAt, kind: 'added' }];
}

export function replaceEntry(s: AppState, entry: Entry): AppState {
  return { ...s, entries: s.entries.map((e) => (e.id === entry.id ? entry : e)) };
}

/** Soft delete: the entry stays, marked, so it can be restored exactly. A second delete changes nothing. */
export function deleteEntry(s: AppState, entryId: string, now: number): AppState {
  const entry = getEntry(s, entryId);
  if (entry.deletedAt !== undefined) return s;
  return replaceEntry(s, { ...entry, deletedAt: now, history: [...historyOf(entry), { at: now, kind: 'deleted' }] });
}

/** Bring a deleted entry back with the same shares. Restoring a live entry changes nothing. */
export function restoreEntry(s: AppState, entryId: string, now: number): AppState {
  const entry = getEntry(s, entryId);
  if (entry.deletedAt === undefined) return s;
  const restored: Entry = { ...entry, history: [...historyOf(entry), { at: now, kind: 'restored' }] };
  delete restored.deletedAt;
  return replaceEntry(s, restored);
}

/** The group's entries that count: not deleted, in stored order. */
export function liveEntries(s: AppState, groupId: string): Entry[] {
  return s.entries.filter((e) => e.groupId === groupId && e.deletedAt === undefined);
}

/** The group's deleted entries, most recently deleted first. */
export function deletedEntries(s: AppState, groupId: string): Entry[] {
  return s.entries
    .filter((e) => e.groupId === groupId && e.deletedAt !== undefined)
    .sort((a, b) => (b.deletedAt ?? 0) - (a.deletedAt ?? 0));
}
