# Code expired

![Code expired](49-OtpExpired.png)

**Screen ID:** State of S-ONB-02. **Flow:** Onboarding (sign-in).

## Purpose
Shown when the user enters a one-time code after it has expired. They can ask for a new code or go back and change their number.

## How you get here and where it goes
- From: Enter code, when the code is entered more than 5 minutes after it was sent.
- To: Enter code ("Send a new code"); Sign in ("Change number").

## Components
- **Top bar:** back icon (not linked).
- **Heading:** "That code expired" with "expired" in the accent colour.
- **Body:** "Codes work for 5 minutes. Request a new one to carry on."
- **Code boxes:** the 6 digits entered, 4 8 2 1 9 0.
- **Error line:** icon and "This code is no longer valid." (role alert, owe colour).
- **Primary button "Send a new code":** sends a new code and opens Enter code.
- **Ghost button "Change number":** opens Sign in.

## Business logic
- The code has 6 digits and expires 5 minutes after it is sent. [handbook S-ONB-02, HANDOFF §8]
- Expired code: "'Code expired' with Resend". [handbook S-ONB-02 workflow]
- Wrong codes count towards the lockout: after 5 wrong codes, "Too many attempts. Try again in 15 minutes." and a 15-minute lock. [T02, copy.md]
- "Send via WhatsApp" appears 30 s after a code is sent if it does not arrive. [handbook S-ONB-02]

## Open points
- The handbook does not say whether entering an expired code counts as a wrong attempt towards the 5-attempt lock. Decide.
- No limit is set on how often a new code can be requested (HANDOFF §6.2, SMS pumping).
- The mockup heading and error copy are drafts; the handbook only says "Code expired".
