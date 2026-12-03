# Activity (Arabic)

![Activity (Arabic)](29-ActivityAr.png)

**Screen ID:** S-ACT-01 (Arabic, RTL). **Flow:** Activity.

## Purpose
The right-to-left Arabic version of Activity (S-ACT-01): the full history of changes in the user's groups. Arabic is deferred until the English screens are signed off.

## How you get here and where it goes
- From: the Activity tab; Record payment (Arabic) after recording.
- To: Home in Arabic (RTL) via the Groups tab and, in the prototype, the Account tab (no Arabic Account screen is drawn).

## Components
Only what differs from Activity (S-ACT-01) is listed.
- **Layout**: RTL mirror; title "النشاط" on the right.
- **Section headings**: "اليوم", "أمس".
- **Feed items** (avatar, sentence, detail, amount, time):
  - "أنت سجّلتَ دفعة إلى سارة", "سكن الفيلا 14 · بانتظار تأكيد سارة", QAR 43.34, "الآن".
  - "عمر أضاف «مقاضي»", QAR 90.00, "قبل ساعتين".
  - "سارة عدّلت مبلغ «فاتورة كهرماء»", "من QAR 230.00 إلى QAR 240.00", "8:12 م".
  - "أنت أضفتَ «عشاء كراهي»", QAR 100.00, "7:40 م".
  - "سارة انضمت إلى سكن الفيلا 14", "عبر رابط دعوة", "9:05 ص".
- **Footer**: "كل تغيير يُسجَّل ولا يمكن محوه."
- **Bottom navigation**: "المجموعات", "النشاط" (current), "حسابي".
- Entry names use Arabic quotation marks « »; times use م / ص.

## Business logic
- Same rules as Activity: unlimited, append-only history; cannot be cleared; inline Restore and Confirm actions; own actions never notify [handbook S-ACT-01] [T21] [T50] [HANDOFF §3].
- Payment wording is "recorded" (سجّلتَ دفعة), never "sent" [copy.md].
- Numbers and amounts stay left-to-right [T44]; full RTL mirror [T46].
- Verbs change with gender and person; Arabic has 6 plural forms [HANDOFF §9].

## Open points
- Arabic is deferred: the MVP is English-first; finish this after English sign-off.
- Missing compared with English: the filter chips (All / Only me involved / By group), the "Confirm received" item, the deleted item with Restore, and the "You owe / You are owed" effect lines.
- The Account tab links to Home in the prototype.
- The Arabic copy is a draft [screens.md, Open gaps].
