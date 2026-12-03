# Guest upgrade

![Guest upgrade](38-GuestUpgrade.png)

**Screen ID:** State of S-WEB-JOIN (PF-21 Guest upgrades to a full account). **Flow:** Web join (guest).

## Purpose
A browser guest who wants to record a payment is asked to create an account first. The screen shows what will carry over, then starts phone or Google sign-up.

## How you get here and where it goes
- From: Web join, no install (S-WEB-JOIN) and the guest web screens, when the guest tries to record a payment or taps the save banner.
- To: Enter code via "Send code"; Google sign-in via "Continue with Google"; back to Web join.

## Components
- **Back button**.
- **Heading**: "Create an account to record payments".
- **Explanation**: "Guests can view balances and add expenses. To record that you paid someone, you need an account."
- **"Carried over to your account" card**: "Your name, Hamad, in Villa 14 flatmates"; "2 expenses you added"; "Your balance of QAR 20.00".
- **Mobile number field**: +974 code and placeholder "5512 3456".
- **Send code**: primary button.
- **Continue with Google**: secondary button.

## Business logic
- Browser guests cannot record payments; they can view balances and add expenses; recording requires signing up [spec §9].
- Guest upgrade must carry their data over [spec §9] [T04] [T05].
- Phone + 6-digit code, same rules as sign-in (5-minute expiry, 5 wrong codes lock 15 minutes) [PF-21] [handbook S-ONB-02].
- If the phone already has a Hisabna account, sign in to it and link the browser member to it [PF-21].
- Otherwise create the User, set member.user_id, keep all history [PF-21].
- If the phone matches placeholders in other groups, claim them too [PF-21] [PF-14].
- After upgrade the group appears on Home and the browser cookie is no longer needed [PF-21].
- "Get the app" is the other upgrade path: store link, then reopen the same invite link and sign in [PF-21].
- Two real accounts are never merged automatically [PF-14].

## Open points
- Apple sign-in is missing; the handbook offers Apple on iOS and web [handbook S-ONB-02].
- No "Get the app" option is shown here [PF-21].
- "Your balance of QAR 20.00" has no direction (owe or owed); Approve name claims says Hamad owes QAR 20.00.
- Whether phone-matched placeholder claims in other groups need Owner approval is not stated [spec §9].
- Names and the phone number are placeholder data.
