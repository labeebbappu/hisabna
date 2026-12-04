# Send statements as PDF — design

Date: 2026-12-04. Branch: `feat/pdf-statements` (on top of `feat/members-from-contacts`, PR #11, because it shows
the saved phone numbers).

## Why

People in a group want proof of what they owe and why, in the app they already use: WhatsApp. The user wants to
send each person their own statement as a PDF, without the other person installing Hisabna.

This moves **PDF export into v1**; `docs/HANDOFF.md` listed export (CSV/Excel/PDF/JSON) as out. Only this one
PDF (a person's statement) comes in; the other export formats stay out.

## Decided with the user

- Each person gets **their own statement**: their balance, who they settle with, and the expenses and payments
  they were part of, with their share of each.
- Only **people with money to settle** get one (non-zero balance in the group). The user themself is not listed.
- Sending goes **through the phone's share menu**: tap Send next to a person, the share menu opens with their PDF,
  the user taps WhatsApp and picks that person. (WhatsApp does not let an app attach a file straight into one
  person's chat.) It also works with any other app in the share menu.
- Started from a **"Send statements" screen**, opened by a button on Balances, listing the people with a Send
  button each and a mark once shared.

## Approaches

| | HTML → PDF with `expo-print`, shared with `expo-sharing` (chosen) | Draw the PDF with a JS library (e.g. pdf-lib) |
|---|---|---|
| Layout | an HTML page with CSS: tables, wrapping, page breaks for free | every line positioned by hand |
| Text | system fonts; Arabic names and right-to-left work (Arabic UI later) | must embed fonts; no right-to-left shaping |
| Expo Go | both modules ship with Expo Go | works, but much more code |
| Why | the only one that fits the app's Arabic-first future at low cost | rejected |

## What a statement shows

One A4 page or more, English, in the app's dark-on-light print colours (not the dark UI):

1. **Header:** "Hisabna statement", the group name, the person's name, and "Made on 4 Dec 2026".
2. **Balance:** the person's balance sentence in large type, e.g. "Sara owes QAR 43.34 in total" or
   "Sara gets back QAR 96.67 in total" (same words as the Balances screen), coloured owe/owed with the arrow.
3. **To settle:** the simplified payments that involve the person, e.g. "Sara pays Khalid QAR 43.34"
   (group's simplified transfers, names as the Balances screen writes them, but "Khalid" instead of "You",
   because the reader is Sara: the statement is written for its reader — see Wording).
4. **Activity:** a table, oldest first, of every entry where the person paid or owed something:
   date · description · paid by · total · their share · effect on them.
   Payments appear as "Sara paid Khalid" rows.
5. **Footer:** "Hisabna records payments. Money moves in your bank app or Fawran." and "Sent from Hisabna".

### Wording

The PDF is read by the person it is about, so it names everyone by name — including the user (their profile
name), never "You". Example for Sara: "Sara owes QAR 43.34 in total", "Sara pays Khalid QAR 43.34".

## The Send statements screen

- Balances gets a secondary button **"Send statements"** (icon `send`) when at least one other person has a
  non-zero balance.
- The screen lists those people: avatar, name, amount with direction words, their saved number if any
  ("+974 5555 1234" — so the user knows whom to pick in WhatsApp), and a **Send** button.
- Send builds that person's PDF, saves it as `Hisabna - <group> - <person>.pdf`, and opens the share menu.
  While it builds, the button shows "Preparing…" and other Send buttons wait.
- When the share menu closes, the row shows **"Shared"** with a check. (The app can't know whether the message was
  actually sent, so it never says "Sent".) The mark lasts while the screen is open.
- If the phone can't share (`isAvailableAsync` false) or building fails: an error banner "Couldn't make the
  statement. Try again." and the button stays usable.

## Rules (in `app-core`, tested)

- `personStatement(state, groupId, personId)` returns plain data (the "Made on" date is added when the PDF is made): group name and currency, person name,
  net, the settle lines, and activity rows (date, description, paid by names, total, share paid, share owed),
  oldest first. No formatting of HTML here.
- Names: the user's profile name instead of "You" everywhere in the statement.
- Amounts are formatted with the existing `formatMoney`.
- `statementPeople(state, groupId)`: members other than the user with a non-zero net, in member order.

## Calls made after the builder check (marked as mine, check them)

- **Simplified debts.** "To settle" uses the group's simplified payments, exactly as the Balances screen does, so
  Sara may be told to pay Omar although Khalid paid her expenses. A line under it says
  "Debts are simplified: fewer payments, same totals." The totals are unchanged either way.
- **Activity columns.** Date · Description · Paid by (names, comma-separated) · Total · Their share (what the
  entry says they owe) · Effect (paid minus owed, as "↓ lent QAR 30.00" or "↑ borrowed QAR 15.00").
  A payment row reads "Sara paid Khalid", with no share and the effect of the payment. A last row,
  **Balance**, adds up the effects and equals the headline amount, so the table always reconciles.
- **Names.** The user is their profile name everywhere in the PDF. A person no longer in the group is shown by
  the name the app already uses for them (`personName`).
- **"Shared".** The mark means the share menu was opened and closed for that person (it can't tell a cancel from
  a send); an error while opening shows the banner instead.
- **Dates.** Entry dates (`YYYY-MM-DD`) and "Made on" are written in the device's locale as day, short month,
  year ("4 Dec 2026").
- **Screen.** Route `/groups/[groupId]/statements`; a person without a saved number shows no number line.
- **Tests.** `expo-print`, `expo-sharing` and `expo-file-system` are mocked in Jest; the HTML is tested as a
  string (escaping, balance, rows), and the statement data in `app-core` with real states.

## Builder's calls

- The HTML template lives in the mobile app (`src/statement/html.ts`), escapes every name and description, and
  sets `dir="auto"` on text cells so Arabic names read right to left.
- `expo-print`, `expo-sharing`, `expo-file-system` (for the file name) at the SDK 58 versions Expo bundles.
- The statement uses the device's date format for "Made on".

## Not in this piece

Sending to everyone at once; a whole-group PDF; Arabic statement text; remembering who was sent what; other
export formats; sending text messages through WhatsApp links.
