# Web: group as a guest

![Web: group as a guest](66-WebGroup.png)

**Screen ID:** S-WEB-JOIN (after joining, group view in the browser). **Flow:** Join a group (web guest).

## Purpose
A 1280 px wide browser page, not a phone screen. A guest who joined from a link without the app sees the group's expenses, their balance and who pays whom, and can add expenses. Recording a payment needs an account.

## How you get here and where it goes
- From: Web join, after the guest picks "Who are you?"; also back from Web: add expense as a guest.
- To: Web: add expense as a guest ("Add expense"). "Create account" also links there in the mockup; it should start the guest upgrade.

## Components
- **Top bar:** Hisabna mark and name; pill "Guest · Hamad"; button "Create account".
- **Left column, header:** "Villa 14 flatmates", "3 members: Sara, Omar and Hamad", button "Add expense".
- **"Expenses" list:** icon, description, "<payer> paid <total> · <day>", your share and "↑ You owe":
  - Groceries: Omar paid QAR 90.00, Today; QAR 30.00
  - Kahramaa bill: Sara paid QAR 240.00, Yesterday; QAR 80.00
  - Karahi dinner: Sara paid QAR 100.00, Yesterday; QAR 33.33
- **Right column, "Your balance" card:** QAR 143.33, "↑ You owe in this group".
- **"Who pays whom" card:** "Hamad pays Sara" QAR 143.33.
- **Guest card:** "You're browsing as a guest" / "You can see balances and add expenses. To record a payment, create an account. Your name and expenses carry over."

## Business logic
- Browser guests can view balances and add expenses; they cannot record payments. [spec §9, screens.md overrides]
- Guest identity is a cookie per device per group; role is the link default (Editor). [handbook S-WEB-JOIN]
- Never show other groups, or anyone's phone, email or payment details, to a browser identity. [handbook S-WEB-JOIN]
- Upgrading keeps all history: phone + 6-digit code, member linked to the new user, matching placeholders claimed. [PF-21, T04, T05]
- Simplify debts is on by default for new groups; no member's net changes. [handbook S-GRP-NEW, PF-01]
- Worked numbers (equal splits, payer takes the leftover): Hamad owes 30.00 + 80.00 + 33.33 = 143.33. Sara paid 340.00 and owes 30.00 + 80.00 + 33.34 = 143.34, net +196.66. Omar paid 90.00 and owes 143.33, net -53.33. Sum 0. Simplified: Hamad pays Sara 143.33 and Omar pays Sara 53.33. The 143.33 shown agrees.

## Open points
- "Who pays whom" lists only Hamad's payment; Omar pays Sara 53.33 is missing. Either show all suggested payments or rename the card.
- The handbook banner is "Get the app" / "Save with your phone number"; the mockup has a "Create account" button and a guest card.
- "Create account" links to the add-expense page in the mockup; it should open the guest upgrade.
- The handbook also lets guests comment; no comments are shown.
- Placeholder data: Hamad replaces Khalid as the third member of Villa 14 flatmates here, which differs from the phone mockups.
