# Add expense (Arabic)

> **Update 2026-12-05:** the built Add expense form has no split chip. Paid by is You / Other / Multiple, and every bill splits equally between everyone. See [06-AddExpense.md](06-AddExpense.md).

![Add expense (Arabic)](26-AddExpenseAr.png)

**Screen ID:** S-EXP-01 (Arabic, RTL). **Flow:** Add an expense.

## Purpose
The right-to-left Arabic version of Add expense (S-EXP-01): type an amount and a description and save, with defaults for payer, split and date. Arabic is deferred until the English screens are signed off.

## How you get here and where it goes
- From: Group (Arabic), + button.
- To: Group (Arabic) on save or close.
- No link to Split options in this mockup (English links the split chip to Split options).

## Components
Only what differs from Add expense (S-EXP-01) is listed.
- **Layout**: RTL mirror; close button on the right.
- **Title**: "إضافة مصروف"; group name "سكن الفيلا 14" under it.
- **Amount**: "QAR 100.00", digits left-to-right.
- **Description field**: "عشاء كراهي", aria-label "الوصف".
- **Chips**: "دفعها: أنت" (paid by you), "تقسيم بالتساوي · 3 أشخاص" (split equally, 3 people), "اليوم" (today).
- **Split preview**: "سارة 33.33 · عمر 33.33 · أنت 33.34", each number left-to-right.
- **Number keypad**: digits 0-9, decimal point, delete key; digits are Western (not Arabic-Indic).
- **Save**: primary button "حفظ المصروف".

## Business logic
- Same rules as Add expense: amount > 0 and ≤ 9,999,999; no 3rd decimal for QAR; description 1-80 characters; defaults With = all, Paid by = You, Split = Equally, Date = Today [handbook S-EXP-01] [HANDOFF §8].
- Equal split: QAR 100.00 ÷ 3 = 33.33 / 33.33 / 33.34, the payer (you) gets the extra unit [T09] [PF-02]. The preview agrees.
- Save blocked if sums don't match; entry saved with a client UUID, queued offline with "Waiting to sync" [handbook S-EXP-01] [T38].
- Numbers stay left-to-right in Arabic; full RTL mirror; no truncation at 200% font [T44] [T46].

## Open points
- Arabic is deferred: the MVP is English-first; finish this after English sign-off.
- Missing compared with English: the category chip (Food), "With everyone" chip, "More details" link, and the split chip's link to Split options.
- The handbook keypad is a calculator keypad (+ − × ÷ =) [handbook S-EXP-01]; neither this nor the English mockup shows the operators.
- The Arabic copy is a draft [screens.md, Open gaps].
