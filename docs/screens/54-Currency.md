# Currency picker

![Currency picker](54-Currency.png)

**Screen ID:** Part of S-GRP-NEW and S-ONB-03 (currency choice). **Flow:** Create group / Account.

## Purpose
The user picks a currency. Each row shows how many decimals the currency uses, with an example amount, so 3-decimal currencies are clear.

## How you get here and where it goes
- From: Account (Default currency row). The back arrow points to New group, so it is also meant for the group currency.
- To: New group (back arrow).

## Components
- **Top bar:** back arrow, title "Currency".
- **Intro:** "A group uses one currency. Amounts are stored exactly, with the decimals each currency uses."
- **Currency rows:** code, name, decimals and an example, with a check on the selected one:
  - QAR, Qatari riyal: 2 decimals, QAR 42.50 (selected)
  - KWD, Kuwaiti dinar: 3 decimals, KWD 3.250
  - BHD, Bahraini dinar: 3 decimals, BHD 3.250
  - OMR, Omani rial: 3 decimals, OMR 3.250
  - SAR, Saudi riyal: 2 decimals, SAR 42.50
  - AED, UAE dirham: 2 decimals, AED 42.50
  - USD, US dollar: 2 decimals, USD 42.50

## Business logic
- Money is stored as 64-bit integers in the currency's smallest unit: QAR 2 decimals; KWD, BHD and OMR 3; JPY 0. Never floating point. [HANDOFF §3]
- Amount precision must match the currency's minor unit (invariant 3); a 3rd decimal is not accepted for a 2-decimal currency. [HANDOFF §3, handbook S-EXP-01]
- 3-decimal currencies (KWD, BHD, OMR) are in the MVP. [HANDOFF §2]
- Default currency follows the device region: QAR in Qatar, SAR in Saudi, AED in UAE, KWD, BHD, OMR by country. Never default to USD when the region is known. [handbook S-ONB-03, T01]
- GCC currencies are pinned at the top of a searchable list. [handbook S-ONB-03]
- A new group's base currency defaults to the user's default currency. [handbook S-GRP-NEW]
- Multi-currency conversion is out of the MVP. [HANDOFF §2]

## Open points
- The handbook asks for a searchable list; the mockup has no search and lists only 7 currencies.
- "A group uses one currency" conflicts with the handbook, which lets each expense pick a currency (S-EXP-01) and shows balances per currency (T40). Decide the MVP rule.
- Account links here for the default currency, but the back arrow goes to New group. Decide whether one screen serves both and fix the back target.
