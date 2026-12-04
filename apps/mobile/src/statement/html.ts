import { formatMoney, type Statement, type StatementRow } from '@hisabna/app-core';
import { color } from '@hisabna/tokens';

/** Print colours: dark text on white, with the light theme's owe/owed tokens (they meet contrast on white). */
const INK = color.text.light;
const MUTED = color['text-muted'].light;
const LINE = color.line.light;
const OWE = color.owe.light;
const OWED = color.owed.light;

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Every name and description goes through this: the PDF must never treat user text as markup. */
export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (c) => ESCAPES[c] ?? c);
}

/** "2026-12-04" → "4 Dec 2026" (in `locale`; the device's when omitted). */
export function formatDay(iso: string, locale?: string): string {
  const [y = 1970, m = 1, d = 1] = iso.split('-').map(Number);
  return formatDate(new Date(y, m - 1, d), locale);
}

function formatDate(date: Date, locale?: string): string {
  return date.toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' });
}

/** Each name part of a file name stays within this many UTF-8 bytes, so the whole name fits the 255-byte limit. */
const PART_BYTES = 100;

/** `text` cut at a code point boundary so it is at most `max` bytes in UTF-8 (an emoji is 4 bytes). */
function fitBytes(text: string, max: number): string {
  let out = '';
  let bytes = 0;
  for (const ch of text) {
    const size = new TextEncoder().encode(ch).length;
    if (bytes + size > max) break;
    out += ch;
    bytes += size;
  }
  return out.trim();
}

/** "Hisabna - Villa 14 flatmates - Omar.pdf", without characters a file name can't hold. */
export function statementFileName(groupName: string, personName: string): string {
  const safe = (s: string) => fitBytes(s.replace(/[/\\:*?"<>|]/g, '').replace(/\s+/g, ' ').trim(), PART_BYTES);
  return `Hisabna - ${safe(groupName)} - ${safe(personName)}.pdf`;
}

/**
 * An English sentence around names: the sentence stays left to right and each name is isolated, so an Arabic
 * name reads right to left inside it without turning the whole line around (Unicode bidi).
 */
function sentence(parts: (string | { name: string })[]): string {
  return parts.map((p) => (typeof p === 'string' ? escapeHtml(p) : `<bdi>${escapeHtml(p.name)}</bdi>`)).join('');
}

function abs(n: bigint): bigint {
  return n < 0n ? -n : n;
}

/** The effect of one row on the person, in words and colour (never colour alone). */
function effectCell(row: StatementRow, currency: Statement['currency']): string {
  if (row.effect === 0n) return '<td class="num muted">—</td>';
  const plus = row.effect > 0n;
  const words =
    row.kind === 'payment' ? (plus ? '↓ paid' : '↑ received') : plus ? '↓ lent' : '↑ borrowed';
  return `<td class="num ${plus ? 'owed' : 'owe'}">${words} ${escapeHtml(formatMoney(abs(row.effect), currency))}</td>`;
}

function rowHtml(row: StatementRow, s: Statement, locale?: string): string {
  const money = (n: bigint) => escapeHtml(formatMoney(n, s.currency));
  return [
    '<tr>',
    `<td class="date">${escapeHtml(formatDay(row.date, locale))}</td>`,
    row.parties
      ? `<td dir="ltr">${sentence([{ name: row.parties.from }, ' paid ', { name: row.parties.to }])}</td>`
      : `<td dir="auto">${escapeHtml(row.title)}</td>`,
    `<td dir="auto">${escapeHtml(row.paidBy)}</td>`,
    `<td class="num">${money(row.total)}</td>`,
    `<td class="num">${row.share === null ? '—' : money(row.share)}</td>`,
    effectCell(row, s.currency),
    '</tr>',
  ].join('');
}

/** "Omar owes QAR 53.33 in total" (the words of `balanceLine`), with the name isolated. */
function balanceSentence(s: Statement): string {
  const amount = formatMoney(abs(s.net), s.currency);
  if (s.net < 0n) return sentence([{ name: s.personName }, ` owes ${amount} in total`]);
  if (s.net > 0n) return sentence([{ name: s.personName }, ` gets back ${amount} in total`]);
  return sentence([{ name: s.personName }, ' is settled up']);
}

/** A self-contained A4 page for one person's statement, ready for expo-print. */
export function statementHtml(s: Statement, opts: { madeOn: Date; locale?: string }): string {
  const money = (n: bigint) => escapeHtml(formatMoney(n, s.currency));
  const tone = s.net < 0n ? 'owe' : s.net > 0n ? 'owed' : '';
  const arrow = s.net < 0n ? '↑ ' : s.net > 0n ? '↓ ' : '';
  const balanceWords = s.net < 0n ? '↑ owes' : s.net > 0n ? '↓ gets back' : 'settled';
  const settle =
    s.settle.length === 0
      ? ''
      : `<h2>To settle</h2>
<ul class="settle">${s.settle
          .map(
            (t) =>
              `<li><span dir="ltr">${sentence([{ name: t.from }, ' pays ', { name: t.to }])}</span><span class="num">${money(t.amount)}</span></li>`,
          )
          .join('')}</ul>
<p class="note">Debts are simplified: fewer payments, same totals.</p>`;

  return `<!doctype html>
<html><head><meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(statementFileName(s.groupName, s.personName).replace(/\.pdf$/, ''))}</title>
<style>
  @page { size: A4; margin: 18mm 16mm; }
  * { box-sizing: border-box; }
  body { font-family: -apple-system, "Segoe UI", Roboto, "Noto Sans", "Noto Sans Arabic", sans-serif; color: ${INK}; font-size: 11pt; margin: 0; }
  header { border-bottom: 2px solid ${INK}; padding-bottom: 8pt; margin-bottom: 14pt; }
  .brand { font-size: 9pt; letter-spacing: 0.08em; text-transform: uppercase; color: ${MUTED}; }
  h1 { font-size: 20pt; margin: 2pt 0; }
  .meta { color: ${MUTED}; }
  .balance { font-size: 18pt; font-weight: 700; margin: 4pt 0 14pt; }
  .owe { color: ${OWE}; }
  .owed { color: ${OWED}; }
  .muted { color: ${MUTED}; }
  h2 { font-size: 10pt; letter-spacing: 0.08em; text-transform: uppercase; color: ${MUTED}; margin: 16pt 0 6pt; }
  ul.settle { list-style: none; padding: 0; margin: 0; }
  ul.settle li { display: flex; justify-content: space-between; padding: 4pt 0; border-bottom: 1px solid ${LINE}; font-weight: 600; }
  .note { color: ${MUTED}; font-size: 9pt; margin: 4pt 0 0; }
  table { width: 100%; border-collapse: collapse; }
  thead { display: table-header-group; }
  th { text-align: left; font-size: 9pt; color: ${MUTED}; border-bottom: 1px solid ${INK}; padding: 4pt; }
  td { padding: 5pt 4pt; border-bottom: 1px solid ${LINE}; vertical-align: top; }
  tr { page-break-inside: avoid; }
  .num { text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }
  th.num { text-align: right; }
  .date { white-space: nowrap; }
  tfoot td { font-weight: 700; border-top: 2px solid ${INK}; border-bottom: none; }
  footer { margin-top: 18pt; color: ${MUTED}; font-size: 9pt; }
</style></head>
<body>
<header>
  <div class="brand">Hisabna statement</div>
  <h1 dir="auto">${escapeHtml(s.personName)}</h1>
  <div class="meta"><span dir="auto">${escapeHtml(s.groupName)}</span> · Made on ${escapeHtml(formatDate(opts.madeOn, opts.locale))}</div>
</header>
<p class="balance ${tone}" dir="ltr">${arrow}${balanceSentence(s)}</p>
${settle}
<h2>Activity</h2>
<table>
  <thead><tr><th>Date</th><th>Description</th><th>Paid by</th><th class="num">Total</th><th class="num">Their share</th><th class="num">Effect</th></tr></thead>
  <tbody>${s.rows.map((r) => rowHtml(r, s, opts.locale)).join('')}</tbody>
  <tfoot><tr><td colspan="5">Balance</td><td class="num ${tone}">${balanceWords} ${money(abs(s.net))}</td></tr></tfoot>
</table>
<footer>
  <p>Hisabna records payments. Money moves in your bank app or Fawran.</p>
  <p>Sent from Hisabna</p>
</footer>
</body></html>`;
}
