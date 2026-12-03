# Group (Arabic)

![Group (Arabic)](25-GroupAr.png)

**Screen ID:** S-GRP-01 (Arabic, RTL). **Flow:** Groups.

## Purpose
The right-to-left Arabic version of Group (S-GRP-01): the group's ledger with your balance and the list of entries. Arabic is deferred until the English screens are signed off.

## How you get here and where it goes
- From: Home in Arabic (RTL), Sign in (Arabic) in the prototype.
- To: Balances (Arabic) via "سدّد الآن" (English goes to Choose a debt instead); Add expense (Arabic) via the + button; back to Home in Arabic (RTL).

## Components
Only what differs from Group (S-GRP-01) is listed.
- **Layout**: RTL mirror; back chevron points right; settings button on the left.
- **Title**: "سكن الفيلا 14" (Villa 14 flatmates).
- **Balance card**: label "رصيدك", amount QAR 43.34 in the owe colour, caption "↑ عليك لسارة"; avatars خ / س / ع with label "3 أعضاء".
- **Settle button**: "سدّد الآن" ("Settle now"; English says "Settle up").
- **Chips**: "المصروفات" (on), "الأرصدة", "الأعضاء".
- **Section headings**: "اليوم", "أمس".
- **Entries**: "مقاضي" (Groceries), "دفع عمر QAR 90.00", QAR 30.00 "↑ عليك"; "فاتورة كهرماء" (Kahramaa bill), "دفعت سارة QAR 240.00", QAR 80.00 "↑ عليك"; "عشاء كراهي" (Karahi dinner), "دفعتَ أنت QAR 100.00", QAR 66.66 "↓ لك".
- **Add expense button**: floating "إضافة مصروف".
- Amounts keep the "QAR" code and Western digits, left-to-right.

## Business logic
- Same rules as Group (S-GRP-01): entries by date, "X paid QAR n", your effect per entry, new entry highlighted 2 s with a 5 s Undo [handbook S-GRP-01].
- Amounts and numbers stay left-to-right inside Arabic text [handbook S-CHT-01] [T44]; full RTL mirror [T46].
- Gendered verb forms differ by member ("دفع عمر", "دفعت سارة", "دفعتَ أنت"); the text catalogue must cover them. Arabic has 6 plural forms [HANDOFF §9].
- Worked numbers agree with the English Group: your net = -30.00 - 80.00 + 66.66 = -43.34. QAR 100.00 ÷ 3 gives 33.33 / 33.33 / 33.34 with the payer (you) keeping 33.34, so others owe you 66.66 [T09] [PF-02].
- No ads, Pro badges or upsells [T49].

## Open points
- Arabic is deferred: the MVP is English-first; finish this after English sign-off.
- "سدّد الآن" goes to Balances here but to Choose a debt in English; align with English.
- The Arabic copy is a draft [screens.md, Open gaps].
- Names (Sara, Omar) and "Villa 14 flatmates" are placeholder data.
