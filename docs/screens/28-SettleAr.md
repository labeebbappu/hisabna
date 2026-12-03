# Record payment (Arabic)

![Record payment (Arabic)](28-SettleAr.png)

**Screen ID:** S-SET-02 (Arabic, RTL). **Flow:** Settle up.

## Purpose
The right-to-left Arabic version of Record a payment (S-SET-02): see the payee's Fawran alias and IBAN, pay in the bank app, then record the payment here. Arabic is deferred until the English screens are signed off.

## How you get here and where it goes
- From: Balances (Arabic), "سدّد الآن".
- To: Activity (Arabic) after recording; Balances (Arabic) via "لم أدفع بعد" or back.

## Components
Only what differs from Record a payment (S-SET-02) is listed.
- **Layout**: RTL mirror; back chevron points right.
- **Title**: "تسوية" ("Settle"; English title is "Record a payment").
- **Payee header**: avatar س, "أنت تدفع لسارة", amount QAR 43.34.
- **Method label**: "كيف دفعت؟".
- **Method chips**: "فورن" (on), "حوالة بنكية", "نقدًا". English also has "Other".
- **Payment details card**: "بيانات الدفع لدى سارة"; "اسم فورن المستعار" sara.q with copy button; "رقم الآيبان" QA58 EXMP 0000 1234 5678 9012 3456 7 with copy button. Alias and IBAN are left-to-right.
- **Notice**: "حسابنا لا ينقل الأموال. ادفع من تطبيق البنك ثم سجّل الدفعة هنا. ستُطلب من سارة تأكيدها."
- **Primary button**: "دفعتُ QAR 43.34" ("I paid QAR 43.34").
- **Ghost button**: "لم أدفع بعد" ("Not yet").

## Business logic
- Same rules as Record a payment: partial payment shows what remains (T30); overpayment needs confirmation and reverses the direction (T31); a payer-recorded payment sends the payee a Received / Not received request (T32) [handbook S-SET-02].
- Guests on the web cannot record payments [spec §9].
- Payment details are shown only to members of the payee's groups [handbook S-SET-02] [HANDOFF §3].
- The app never moves money and never says "sent"; a payment is always "recorded" [copy.md] [handbook S-SET-02].
- Numbers, alias and IBAN stay left-to-right [T44]; full RTL mirror [T46].

## Open points
- Arabic is deferred: the MVP is English-first; finish this after English sign-off.
- "Other" method chip is missing (English and handbook have Cash / Fawran / Bank transfer / Other) [handbook S-SET-02].
- Button "دفعتُ" ("I paid") differs from the English "Record payment of QAR 43.34"; consider a "record" verb such as "سجّل الدفعة" to keep the wording rule.
- Title "تسوية" differs from the English "Record a payment".
- sara.q and the IBAN with bank code EXMP are fake placeholder data.
- The Arabic copy is a draft [screens.md, Open gaps].
