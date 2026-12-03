# Sign in, invalid number

![Sign in, invalid number](82-SignInInvalid.png)

**Screen ID:** State of S-ONB-02. **Flow:** Onboarding

## Purpose
The user types a mobile number that is not valid for the chosen country, so the app shows an inline error and will not send a code.

## How you get here and where it goes
- From: Welcome (Back goes there).
- To: Enter code once the number is valid (Send code); Google or Apple sign-in; Join with code ("Join a group").

## Components
- **Top bar**: Back.
- **Heading**: "Sign in to Hisabna" and "We'll text you a 6-digit code. No password needed."
- **Mobile number** field: country code "+974" and the value "5512 34".
- **Error line** (alert): "Enter a valid mobile number for Qatar."
- **Send code** button, disabled.
- **Divider** "or", then **Continue with Google** and **Continue with Apple**.
- **Join link**: "Have an invite link or code? Join a group".
- **Legal line**: "By continuing you agree to the Terms and Privacy Policy."

## Business logic
- Country picker with +974 preselected from SIM or locale [handbook S-ONB-02, T01].
- Number not valid for that country: inline error under the field and Send code stays disabled [handbook S-ONB-02].
- Code: 6 digits by SMS, expires in 5 minutes; "Send via WhatsApp" appears after 30 s [handbook S-ONB-02, HANDOFF §8].
- 5 wrong codes: "Too many attempts. Try again in 15 minutes." and a 15-minute lock [T02, copy.md].
- Must not ask for a password, require email verification, or send any invite or SMS to the user's contacts [handbook S-ONB-02].
- New users go to Profile; returning users go to Home [handbook S-ONB-02].
- Google and Apple use standard OIDC [spec §5]. Apple is offered on iOS and web [handbook S-ONB-02].
- OTP sends need limits per number and IP [HANDOFF §5 A2, §6.2].

## Open points
- The handbook's sign-in screen has "Continue without an account" (T03, in the MVP exit gate); it is not on this mockup.
- The error copy "Enter a valid mobile number for Qatar." is not fixed by the handbook; it is mockup copy.
- The handbook does not say what makes a Qatar number valid (length, prefixes); "5512 34" is a short placeholder.
- +974 is shown as a label; the country picker is not drawn as tappable.
