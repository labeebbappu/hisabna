# Enter code

![Enter code](03-Otp.png)

**Screen ID:** State of S-ONB-02 (phone path, code entry). **Flow:** Onboarding

## Purpose
The user types the 6-digit code sent to their phone to finish phone sign-in.

## How you get here and where it goes
- From: Sign in (S-ONB-02) via Send code.
- To: Home (S-HOME-01) via Verify (returning user, as linked in the mockup).
- To: Profile (S-ONB-03) for a new user [handbook S-ONB-02].
- Back: Sign in.
- Error states: Wrong code, Too many attempts, Code expired.

## Components
- **Back button**: returns to Sign in.
- **Heading**: "Enter the code".
- **Subtext**: "We sent a 6-digit code to +974 5512 3456. It expires in 5 minutes." The number is shown left-to-right.
- **Code boxes**: six digit cells; the sample shows 4, 8, 2, 1 typed with the cursor on the fourth.
- **Verify button** (primary).
- **Resend timer**: "Resend code in 0:24".
- **Send via WhatsApp chip**: disabled until 30 seconds have passed.
- **Caption**: "WhatsApp becomes available after 30 seconds."
- **Info card**: "After 5 wrong codes you can try again in 15 minutes."

## Business logic
- Code: 6 digits, expires in 5 minutes [handbook S-ONB-02, HANDOFF §8].
- "Send via WhatsApp" appears after 30 s; a new code is then sent by WhatsApp [handbook S-ONB-02].
- Each wrong code counts as an attempt. After 5 wrong codes the account is locked for 15 minutes with the exact message "Too many attempts. Try again in 15 minutes." (T02) [handbook S-ONB-02, T02, copy.md].
- An expired code shows "Code expired" with Resend [handbook S-ONB-02].
- On success: find or create the User and register the Device for push; check placeholder claims; profile complete goes to Home, new user goes to Profile [handbook S-ONB-02].
- Never log phone numbers or OTPs [handbook S-ACC-01 Must not].

## Open points
- Verify links to Home in the mockup; that is the returning-user path. A new user must go to Profile (S-ONB-03), and Profile's back button returns here.
- The resend countdown (0:24) and the 30 s WhatsApp timer look like separate timers; confirm whether they share one clock.
- The phone number is placeholder data.
- Limits on how often "Send code" and "Send via WhatsApp" can be requested are not defined [HANDOFF §6.2].
