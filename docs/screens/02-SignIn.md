# Sign in (S-ONB-02)

![Sign in (S-ONB-02)](02-SignIn.png)

**Screen ID:** S-ONB-02 (Welcome / sign-in). **Flow:** Onboarding

## Purpose
The user signs in without a password: phone OTP (primary), Google, Apple, or continue without an account.

## How you get here and where it goes
- From: Welcome (S-ONB-01), or Sign out.
- To: Enter code via Send code.
- To: Profile (S-ONB-03) via Continue without an account (creates a local device account).
- To: Google or Apple OS sheet, then Profile (new user) or Home (returning user).
- To: Join flow via "Join a group" (no link in the mockup; see Join with code).
- Error states: Sign in, invalid number; Sign in, no network.

## Components
- **Back button**: returns to Welcome.
- **Heading**: "Sign in to Hisabna".
- **Subtext**: "We'll text you a 6-digit code. No password needed."
- **Mobile number field**: country code picker "+974" and the number (sample 5512 3456).
- **Send code button** (primary): goes to Enter code.
- **Divider**: "or".
- **Continue with Google** (secondary).
- **Continue with Apple** (secondary).
- **Continue without an account** (ghost): goes to Profile.
- **Join link**: "Have an invite link or code? Join a group".
- **Legal caption**: "By continuing you agree to the Terms and Privacy Policy."

## Business logic
- Country +974 is preselected from SIM/locale (T01) [handbook S-ONB-02, T01].
- If the number is not valid for the country, an inline error shows under the field and Send code stays disabled [handbook S-ONB-02].
- The code is 6 digits, sent by SMS, expires in 5 minutes; "Send via WhatsApp" appears after 30 s [handbook S-ONB-02, HANDOFF §8].
- Continue with Apple is offered on iOS and web [handbook S-ONB-02].
- Google/Apple return name, email and photo; Apple "Hide my email" relay addresses are accepted [handbook S-ONB-02].
- Continue without an account gives full use of the app; Home then shows "Add your phone number so you never lose your groups" (T03) [handbook S-ONB-02, T03].
- If the phone or email matches a placeholder, it is claimed and those groups appear on Home (T05); two matches in one group ask which one is you [handbook S-ONB-02, PF-14].
- Signing in later with Google instead of phone creates a second account; accounts are never merged automatically [handbook S-ONB-02].
- Must not ask for a password, require email verification, or send anything to the user's contacts [handbook S-ONB-02 Must not].
- Writes: User, AuthIdentity, Device, `Member.user_id` on claim, ActivityEvent "claimed" [handbook S-ONB-02 Data].
- OTP send requests need per-number and per-IP limits [HANDOFF §5 A2, §6.2].

## Open points
- "Join a group" has no destination in the mockup.
- The phone number 5512 3456 is placeholder data.
- The Apple button shows on every platform in the mockup; on Android it should be hidden [handbook S-ONB-02].
- OTP send limits are not defined in the handbook (HANDOFF §6.2); no copy exists yet for a send-limit error.
