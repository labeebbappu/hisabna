# Edit payment details

![Edit payment details](51-EditPayment.png)

**Screen ID:** Part of S-ACC-01 (Payment details, PF-20). **Flow:** Account.

## Purpose
The user enters the Fawran alias and IBAN that group members use to pay them, and chooses whether to show them. Hisabna only displays these details; it never moves money.

## How you get here and where it goes
- From: Account (Payment details row).
- To: Account (back arrow, or "Save"). An invalid IBAN shows "Payment details, invalid IBAN".

## Components
- **Top bar:** back arrow to Account, title "Payment details".
- **Intro:** "People use these to pay you. Hisabna never moves money."
- **Fawran alias field:** value "khalid.q".
- **IBAN field:** value "QA58 EXMP 0000 1234 5678 9012 3456 7"; caption "Qatar IBANs have 29 characters."
- **Toggle "Show to people in my groups":** on; subtitle "Only members of your groups can see them".
- **Info card:** "Turn this off and people will have to ask you for your details."
- **Primary button "Save":** saves and returns to Account.

## Business logic
- Fields: Fawran alias or mobile, IBAN, bank name, and the toggle "Show to groups I'm in". [PF-20, handbook S-ACC-01]
- IBAN is validated by checksum; a Qatar IBAN is QA plus 27 characters (29 in total). [PF-20]
- Invalid IBAN copy: "This IBAN is not valid. Check it and try again." [copy.md, handbook S-ACC-01]
- Toggle on: details are shown on Record a payment to members of your groups only, with Copy buttons. Never shown to outsiders or to guests before they join. [PF-20, HANDOFF §3]
- Toggle off: hidden from everyone; settle-up shows no details panel for you. [PF-20]
- IBANs are never written to logs in full. [PF-20, handbook S-ACC-01]
- The mockup IBAN has 29 characters, matching the length rule.

## Open points
- The handbook lists a bank name field; the mockup has none.
- The handbook's toggle label is "Show to groups I'm in"; the mockup says "Show to people in my groups".
- The placeholder IBAN uses the fake bank code EXMP and fails the mod-97 checksum, so a real validator would reject it. Use a checksum-valid test IBAN in screenshots and tests.
- Placeholder alias "khalid.q".
