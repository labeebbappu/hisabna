import type { Statement } from '@hisabna/app-core';
import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { statementFileName, statementHtml } from './html';

/**
 * Make the person's statement as a PDF and open the share menu with it (WhatsApp, Mail, Files…).
 * 'shared' means the menu opened and closed: the app can't tell a send from a cancel.
 * 'failed' means the phone can't share, or the PDF couldn't be made.
 */
export async function shareStatement(s: Statement, opts: { madeOn?: Date } = {}): Promise<'shared' | 'failed'> {
  try {
    if (!(await Sharing.isAvailableAsync())) return 'failed';
    const { uri } = await Print.printToFileAsync({ html: statementHtml(s, { madeOn: opts.madeOn ?? new Date() }) });
    // A readable name, so the chat shows "Hisabna - Villa 14 flatmates - Omar.pdf", not a random id.
    const name = statementFileName(s.groupName, s.personName);
    const named = new File(Paths.cache, name);
    if (named.exists) named.delete();
    await new File(uri).move(named);
    await Sharing.shareAsync(named.uri, {
      mimeType: 'application/pdf',
      UTI: 'com.adobe.pdf',
      dialogTitle: name.replace(/\.pdf$/, ''),
    });
    return 'shared';
  } catch {
    return 'failed';
  }
}
