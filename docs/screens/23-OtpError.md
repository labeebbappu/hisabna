# Wrong code

![Wrong code](23-OtpError.png)

**Screen ID:** State of S-ONB-02. **Flow:** Onboarding (phone sign-in).

## Purpose
Shown after the user types a 6-digit sign-in code that is wrong. It tells them how many attempts are left and lets them clear the boxes, resend the code or switch to WhatsApp.

## How you get here and where it goes
- From: Enter code, after a wrong 6-digit code.
- To: Enter code (Clear and try again); Profile (new user) or Home (returning user) once a correct code is entered; Too many attempts (locked) after the 5th wrong code; Code expired after 5 minutes.
- Back arrow: Sign in.

## Components
- **Back button**: top left, returns to Sign in.
- **Heading**: "Enter the code".
- **Sent-to line**: "We sent a 6-digit code to +974 5512 3456." The number is kept left-to-right.
- **Code boxes**: six boxes holding the wrong code (4 8 2 9 0 1), outlined in the "owe" (error) colour.
- **Error alert**: "That code isn't right. 3 attempts left." with an alert icon (role="alert").
- **Clear and try again**: secondary button, empties the boxes.
- **Resend timer**: "Didn't get it? You can resend in 0:00".
- **Send a new code**: chip button, sends a fresh SMS code.
- **Send via WhatsApp**: chip button, sends the code by WhatsApp.
- **Lockout note**: card at the bottom, "After 5 wrong codes you'll need to wait 15 minutes before trying again."

## Business logic
- The code is 6 digits and expires in 5 minutes [handbook S-ONB-02] [HANDOFF §8].
- Each wrong code counts as an attempt. After 5 wrong codes the number is locked for 15 minutes with the exact message "Too many attempts. Try again in 15 minutes." [handbook S-ONB-02] [T02] [copy.md].
- "3 attempts left" means this is the 2nd wrong code of 5. The counter must come from the server's OTP attempt counter, not the device [handbook S-ONB-02, Data: OTP attempt counter].
- "Send via WhatsApp" appears only after 30 s without the SMS [handbook S-ONB-02] [copy.md]. The timer at 0:00 is why both resend options are visible here.
- An expired code shows "Code expired" with Resend, not this screen [handbook S-ONB-02].
- On a correct code: find or create the User, register the Device for push, claim any placeholder matching the phone, then go to Profile (new) or Home (returning) [handbook S-ONB-02].
- Must not ask for a password or require email verification [handbook S-ONB-02].

## Open points
- "That code isn't right. N attempts left." is draft copy; the handbook fixes only the lockout message.
- No limit is set on how often "Send a new code" or "Send via WhatsApp" can be requested (SMS pumping risk) [HANDOFF §6.2]. The mockup shows no send limit or cooldown beyond the timer.
- Whether resending a code resets the wrong-attempt counter is not stated in any source.
- +974 5512 3456 is placeholder data.
