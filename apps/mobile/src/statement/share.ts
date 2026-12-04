import type { Statement } from '@hisabna/app-core';
import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { statementFileName, statementHtml } from './html';

/**
 * The last statement PDF handed to the share menu. It is removed when the next one is made, not right after
 * sharing: the receiving app (WhatsApp on Android) may still be reading it when the menu closes.
 */
let lastShared: string | null = null;

function removeQuietly(file: File | null): void {
  try {
    if (file?.exists) file.delete();
  } catch {
    // Cleaning up must never turn a share into a failure.
  }
}

/**
 * Make the person's statement as a PDF and open the share menu with it (WhatsApp, Mail, Files…).
 * 'shared' means the menu opened and closed: the app can't tell a send from a cancel.
 * 'failed' means the phone can't share, or the PDF couldn't be made.
 */
export async function shareStatement(s: Statement, opts: { madeOn?: Date } = {}): Promise<'shared' | 'failed'> {
  let printed: File | null = null;
  try {
    if (!(await Sharing.isAvailableAsync())) return 'failed';
    // A statement holds someone's debts: keep at most one on the phone.
    if (lastShared) removeQuietly(new File(lastShared));
    lastShared = null;
    const { uri } = await Print.printToFileAsync({
      // English dates even on an Arabic phone, until the statement itself has Arabic text.
      html: statementHtml(s, { madeOn: opts.madeOn ?? new Date(), locale: 'en-GB' }),
      // iOS ignores CSS @page margins, so they go to the printer too (points; Android uses the CSS).
      margins: { left: 42, right: 42, top: 48, bottom: 48 },
      // A4 in points: expo-print makes US Letter unless told, and iOS ignores CSS @page size.
      width: 595,
      height: 842,
    });
    printed = new File(uri);
    // A readable name, so the chat shows "Hisabna - Villa 14 flatmates - Omar.pdf", not a random id.
    const name = statementFileName(s.groupName, s.personName);
    const named = new File(Paths.cache, name);
    if (named.exists) named.delete();
    await printed.move(named);
    printed = null;
    lastShared = named.uri;
    await Sharing.shareAsync(named.uri, {
      mimeType: 'application/pdf',
      UTI: 'com.adobe.pdf',
      dialogTitle: name.replace(/\.pdf$/, ''),
    });
    return 'shared';
  } catch {
    // A PDF that was printed but never renamed would otherwise stay behind.
    removeQuietly(printed);
    return 'failed';
  }
}
