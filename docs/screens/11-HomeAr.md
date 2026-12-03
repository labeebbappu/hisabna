# Home in Arabic (RTL)

![Home in Arabic (RTL)](11-HomeAr.png)

**Screen ID:** S-HOME-01 (Arabic, right-to-left). **Flow:** Home

## Purpose
The right-to-left Arabic version of Home (S-HOME-01). It shows the same overall balance and group list with the layout mirrored. Arabic is deferred until the English screens are signed off.

## How you get here and where it goes
- From: same as Home, with the app language set to Arabic (Welcome or Account > Language).
- To: same destinations as Home. In the mockup every navigation link points back to this screen.

## Components
Only what differs from Home:
- **Mirrored layout**: top bar, cards, amounts and navigation run right-to-left; the floating button sits on the left.
- **Top bar**: "مساء الخير" (Good evening), "مجموعاتك" (Your groups); a single "مجموعة جديدة" (New group) icon. No join/QR icon.
- **Overall card**: label "الإجمالي" (Overall), QAR 81.66, and the line "لك مبلغ في 3 مجموعات" (roughly "you are owed in 3 groups"). No "Overall, you are owed" sentence.
- **Section "المجموعات" (Groups)**, no filter chip:
  - "سكن الفيلا 14" (Villa 14 flatmates), "3 أعضاء", QAR 43.34 "↑ عليك" (you owe).
  - "رحلة كتارا" (Katara trip), "5 أعضاء", QAR 125.00 "↓ لك" (owed to you).
  - "غداء المكتب" (Office lunch), "8 أعضاء", QAR 0.00 "تمّت التسوية" (settled), listed inline.
- **Join link**: "معك رابط دعوة أو رمز؟ انضم إلى مجموعة" (Have an invite link or code? Join a group).
- **Floating button**: "مجموعة جديدة" (New group) instead of Add expense.
- **Bottom navigation**: المجموعات (Groups), النشاط (Activity), حسابي (Account).
- **Numbers and currency**: amounts stay left-to-right with Latin digits and the "QAR" code.

## Business logic
- Same rules as Home (S-HOME-01) [handbook S-HOME-01].
- Arabic is a full RTL mirror; numbers and IBANs stay left-to-right [handbook S-ACC-01].
- Switching language re-renders at once with no restart, and no text may be truncated at 200% font size (T46) [handbook S-ONB-01, T46].
- Number format can be 0–9 or ٠–٩, set in Account [handbook S-ACC-01].
- Arabic has 6 plural forms; "3 أعضاء" / "8 أعضاء" must come from the plural rules in the text catalogue [HANDOFF §9, spec §5 i18n].
- Worked numbers: −43.34 + 125.00 + 0.00 = QAR 81.66. Correct.

## Open points
- Arabic is deferred until English is signed off [screens.md].
- This screen is not a strict mirror of English Home: no filter chip, no join icon, the FAB is "New group" not "Add expense", and the settled group is inline instead of under a collapsed "Settled groups" row [handbook S-HOME-01].
- The subline "owed in 3 groups" contradicts the list: you owe in one group and one is settled.
- Group names are user content and should not be translated; here they are shown in Arabic while English Home shows English names.
- Avatars keep Latin initials (V, K, O).
- All Arabic copy is a draft until the text catalogue exists [screens.md].
