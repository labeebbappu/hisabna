# Balances (Arabic)

![Balances (Arabic)](27-BalancesAr.png)

**Screen ID:** S-BAL-01 (Arabic, RTL). **Flow:** Balances and settle up.

## Purpose
The right-to-left Arabic version of Balances (S-BAL-01): the suggested payments that settle the group and each person's net balance. Arabic is deferred until the English screens are signed off.

## How you get here and where it goes
- From: Group (Arabic), "سدّد الآن" button (in the prototype; English reaches Balances from the Balances chip).
- To: Record payment (Arabic) via "سدّد الآن" on your payment card; back to Group (Arabic).

## Components
Only what differs from Balances (S-BAL-01) is listed.
- **Layout**: RTL mirror; back chevron points right.
- **Title**: "الأرصدة".
- **Simplify tile**: "تبسيط الديون", "دفعات أقل، والمجاميع نفسها", switch shown on (aria-label "مفعّل").
- **Section**: "دفعات التسوية" (payments to settle).
- **Your payment card**: "أنت تدفع لسارة", group "سكن الفيلا 14", QAR 43.34, button "سدّد الآن".
- **Other payment card**: "عمر يدفع لسارة", "بانتظار عمر", QAR 53.33.
- **Section**: "رصيد كل شخص" (each person's balance).
- **Rows**: سارة QAR 96.67 "↓ لها"; أنت QAR 43.34 "↑ عليك"; عمر QAR 53.33 "↑ عليه". Direction words change with gender and person.
- **Footer note**: "حسابنا يسجّل الدفعات فقط. يتم تحويل المال في تطبيق البنك أو فورن."

## Business logic
- Same rules as Balances: balances are computed from entry shares, never stored; Simplify never changes anyone's net; at most n−1 payments per currency; no cross-currency suggestion unless conversion is on [HANDOFF §3] [handbook S-BAL-01] [T28] [T40].
- Worked numbers: Sara +96.67, You −43.34, Omar −53.33; sum = 0.00 (invariant 2). Simplified: You pay Sara 43.34, Omar pays Sara 53.33 (2 payments for 3 people) [PF-01].
- Wording: the app records payments and never moves money [copy.md] [handbook S-SET-02].
- Numbers stay left-to-right; full RTL mirror [T44] [T46].

## Open points
- Arabic is deferred: the MVP is English-first; finish this after English sign-off.
- The handbook card copy is "Ali gets back QAR 286.67 in total / Sara owes QAR 143.34 in total" [copy.md]; neither the English nor the Arabic mockup uses that wording yet.
- Remind is v1 and not shown, which is correct for the MVP [HANDOFF §2].
- The Arabic copy is a draft [screens.md, Open gaps].
