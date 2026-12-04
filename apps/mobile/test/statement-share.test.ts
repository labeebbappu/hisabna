import type { Statement } from '@hisabna/app-core';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { statementHtml } from '../src/statement/html';
import { shareStatement } from '../src/statement/share';

jest.mock('expo-print', () => ({ printToFileAsync: jest.fn() }));
jest.mock('expo-sharing', () => ({ isAvailableAsync: jest.fn(), shareAsync: jest.fn() }));
// A small stand-in for the File/Paths API: files are paths, and existing ones are tracked in a set.
jest.mock('expo-file-system', () => {
  const existing = new Set<string>();
  class File {
    uri: string;
    constructor(...parts: (string | { uri: string })[]) {
      this.uri = parts.map((p) => (typeof p === 'string' ? p : p.uri)).join('/').replace(/\/+/g, '/').replace('file:/', 'file:///');
    }
    get exists() {
      return existing.has(this.uri);
    }
    delete() {
      existing.delete(this.uri);
    }
    async move(dest: File) {
      // Like the real API: moving onto an existing file fails.
      if (existing.has(dest.uri)) throw new Error('destination exists');
      existing.add(dest.uri);
      this.uri = dest.uri;
    }
  }
  return { File, Paths: { cache: { uri: 'file:///cache' } }, __existing: existing };
});

const print = Print.printToFileAsync as jest.Mock;
const available = Sharing.isAvailableAsync as jest.Mock;
const share = Sharing.shareAsync as jest.Mock;

const omar: Statement = {
  groupName: 'Villa 14 flatmates',
  currency: 'QAR',
  personName: 'Omar',
  net: -5333n,
  balanceLine: 'Omar owes QAR 53.33 in total',
  settle: [{ from: 'Omar', to: 'Sara', amount: 5333n }],
  rows: [],
};
const madeOn = new Date(2026, 11, 4);

beforeEach(() => {
  print.mockReset().mockResolvedValue({ uri: 'file:///cache/Print/abc.pdf' });
  available.mockReset().mockResolvedValue(true);
  share.mockReset().mockResolvedValue(undefined);
});

test('prints the HTML, names the file and opens the share menu as a PDF', async () => {
  await expect(shareStatement(omar, { madeOn })).resolves.toBe('shared');
  // iOS ignores CSS page margins, so they are passed to the printer too (in points, about 15 mm).
  expect(print).toHaveBeenCalledWith({
    // English dates even on an Arabic phone, until the statement itself has Arabic text.
    html: statementHtml(omar, { madeOn, locale: 'en-GB' }),
    margins: { left: 42, right: 42, top: 48, bottom: 48 },
    // A4 in points: expo-print makes US Letter unless told, and iOS ignores CSS @page size.
    width: 595,
    height: 842,
  });
  const [uri, options] = share.mock.calls[0] as [string, Record<string, string>];
  expect(decodeURI(uri)).toBe('file:///cache/Hisabna - Villa 14 flatmates - Omar.pdf');
  expect(options).toMatchObject({ mimeType: 'application/pdf', UTI: 'com.adobe.pdf' });
});

test('replaces an older file with the same name', async () => {
  await shareStatement(omar, { madeOn });
  await expect(shareStatement(omar, { madeOn })).resolves.toBe('shared');
  expect(share).toHaveBeenCalledTimes(2);
});

test("the previous person's PDF is removed when the next one is shared", async () => {
  await shareStatement(omar, { madeOn });
  await shareStatement({ ...omar, personName: 'Sara' }, { madeOn });
  const fs = jest.requireMock('expo-file-system') as { __existing: Set<string> };
  expect([...fs.__existing].map(decodeURI)).toEqual(['file:///cache/Hisabna - Villa 14 flatmates - Sara.pdf']);
});

test('the printed file is removed when it cannot be renamed', async () => {
  const fs = jest.requireMock('expo-file-system') as { __existing: Set<string> };
  fs.__existing.clear();
  fs.__existing.add('file:///cache/Print/abc.pdf');
  fs.__existing.add('file:///cache/Hisabna - Villa 14 flatmates - Omar.pdf');
  const File = (fs as unknown as { File: { prototype: { delete: () => void } } }).File;
  const del = jest.spyOn(File.prototype, 'delete').mockImplementationOnce(() => {
    throw new Error('locked');
  });
  await expect(shareStatement(omar, { madeOn })).resolves.toBe('failed');
  del.mockRestore();
  expect(fs.__existing.has('file:///cache/Print/abc.pdf')).toBe(false);
});

test('returns failed when sharing is not available', async () => {
  available.mockResolvedValue(false);
  await expect(shareStatement(omar, { madeOn })).resolves.toBe('failed');
  expect(print).not.toHaveBeenCalled();
});

test('returns failed when printing throws', async () => {
  print.mockRejectedValue(new Error('no'));
  await expect(shareStatement(omar, { madeOn })).resolves.toBe('failed');
  expect(share).not.toHaveBeenCalled();
});

test('a closed share menu still counts as shared', async () => {
  share.mockResolvedValue(undefined);
  await expect(shareStatement(omar, { madeOn })).resolves.toBe('shared');
});
