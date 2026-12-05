# Web: add expense as a guest

> **Update 2026-12-05:** the built Add expense form has no split chip. Paid by is You / Other / Multiple, and every bill splits equally between everyone. See [06-AddExpense.md](06-AddExpense.md).

![Web: add expense as a guest](67-WebAddExpense.png)

**Screen ID:** State of S-WEB-JOIN (after joining), using the S-EXP-01 rules. **Flow:** Guest on the web

## Purpose
A friend who joined from an invite link in the browser, with no app and no account, adds an expense to the group. This is the 1280 px desktop browser layout, not a phone screen.

## How you get here and where it goes
- From: Web: group as a guest (the group page in the browser, after picking a name on "Who are you?").
- To: Web: group as a guest (Save expense, Cancel, or Back to group).

## Components
- **Top bar**: Hisabna mark and name, a "Guest · Hamad" pill showing the browser identity, and a **Back to group** ghost button.
- **Heading**: "Add an expense" with the group name "Villa 14 flatmates" under it.
- **Amount**: large "QAR 45.00", currency code in front.
- **Description field**: prefilled "Petrol".
- **Paid by chip**: "Hamad (you)".
- **Split chip**: "Equally · 3 people".
- **Split preview card**: "Hamad 15.00 · Sara 15.00 · Omar 15.00".
- **Save expense** (primary) and **Cancel** (ghost) buttons.

## Business logic
- A guest can see balances, add expenses and comment right after joining; T04 expects the friend to add an expense straight away [handbook S-WEB-JOIN, T04].
- Browser guests cannot record payments; that needs sign-up. So this page has no payment action [spec §9].
- The guest's role is the link default (Editor). If the Owner set the default role to Viewer, add buttons are hidden; Viewer is not in the MVP [handbook S-WEB-JOIN, spec §9].
- The browser identity is a cookie for this group, per device; a new device means picking the name again [handbook S-WEB-JOIN].
- Must not show other groups, or anyone's phone, email or payment details, to a browser identity [handbook S-WEB-JOIN].
- Expense rules are the same as Add expense: amount > 0 and at most 9,999,999 major units, no more decimals than the currency allows (2 for QAR); description required, 1-80 characters; defaults With = all, Paid by = you, Split = equally, Date = today [handbook S-EXP-01, §10.7].
- Save is blocked when paid amounts or the split do not match the total, and when only one person is involved [handbook S-EXP-01, T12-T17].
- Save writes Entry, EntryShare and an ActivityEvent with a client-generated UUID so retries do not duplicate [handbook S-EXP-01, HANDOFF §3, T38].
- Worked numbers: QAR 45.00 = 4500 minor units ÷ 3 = 1500 each with no leftover, so 15.00 / 15.00 / 15.00 is correct; if there were a leftover it would go to the payer [PF-02].
- Guest upgrade (banner "Get the app" / "Save with your phone number") keeps all data [PF-21, spec §9].

## Open points
- The handbook's S-WEB-JOIN screen list includes "record payment" for guests while its workflow calls it an open decision; the spec settles it as not allowed [spec §9, HANDOFF §6.9].
- The page shows no category, date, notes or attachments, which Add expense has on the phone; it is not stated whether the web form should offer them.
- The guest upgrade banner from S-WEB-JOIN is not shown on this page.
- Hamad, Sara, Omar, "Villa 14 flatmates" and the amounts are placeholder data. In "Add members, duplicate name" Hamad is still an unjoined placeholder; here he has joined as a guest.
- Under the spec, a guest's claim of the "Hamad" placeholder needs Owner approval before this point [spec §9].
