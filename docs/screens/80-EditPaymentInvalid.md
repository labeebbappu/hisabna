# Payment details, invalid IBAN

![Payment details, invalid IBAN](80-EditPaymentInvalid.png)

**Screen ID:** State of S-ACC-01 (Payment details, PF-20). **Flow:** Account

## Purpose
The user enters the details others use to pay them (Fawran alias and IBAN). Here the IBAN fails validation, so it cannot be saved.

## How you get here and where it goes
- From: Account (Payment details).
- To: Account (Back; Save once valid).

## Components
- **Top bar**: Back and the title "Payment details".
- **Intro**: "People use these to pay you. Hisabna never moves money."
- **Fawran alias** field: "khalid.q".
- **IBAN** field: "QA58 EXMP 0000 1234 5678 9012 3456".
- **Error line** (alert): "This IBAN is not valid. Check it and try again."
- **Toggle row**: "Show to people in my groups", "Only members of your groups can see them", switched on.
- **Info card**: "Turn this off and people will have to ask you for your details."
- **Save** button, disabled.

## Business logic
- Fields: Fawran alias or mobile, IBAN, bank name, and the toggle "Show to groups I'm in" [PF-20, handbook S-ACC-01].
- IBAN is checked by checksum; a Qatar IBAN is QA + 27 characters [PF-20].
- Invalid IBAN copy: "This IBAN is not valid. Check it and try again." [handbook S-ACC-01, copy.md].
- Toggle on: details are shown on Record a payment to members of your groups only, with Copy buttons; never to outsiders or to guests before they join [PF-20, HANDOFF §3].
- Toggle off: hidden from everyone; settle-up shows no details panel for you [PF-20].
- IBANs are never written to logs in full; must not log phone numbers, OTPs or IBANs [PF-20, handbook S-ACC-01].
- Changes save at once and sync to all devices [handbook S-ACC-01].
- IBANs stay left-to-right in Arabic [handbook S-ACC-01].
- Worked example: without spaces the IBAN is 28 characters (QA + 26), one short of QA + 27, so it is rightly rejected. The full example in Record a payment has 29.

## Open points
- The handbook lists a bank name field; it is not shown.
- The toggle label is "Show to people in my groups" against the handbook's "Show to groups I'm in".
- The IBAN uses the fake bank code EXMP; "khalid.q" is placeholder data.
