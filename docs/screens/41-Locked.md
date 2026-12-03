# Too many attempts (locked)

![Too many attempts (locked)](41-Locked.png)

**Screen ID:** State of S-ONB-02. **Flow:** Onboarding (phone sign-in).

## Purpose
Shown after 5 wrong sign-in codes. The user must wait 15 minutes before trying again, and sees a countdown.

## How you get here and where it goes
- From: Wrong code, after the 5th wrong code.
- To: Sign in via "Use a different number"; back to Enter code when the timer ends.

## Components
- **Top bar**: empty (no back button).
- **Icon**: large circle (lock or warning).
- **Heading**: "Too many attempts".
- **Message**: "Try again in 15 minutes."
- **Countdown**: "14:32".
- **Caption**: "Time left until you can try again."
- **Use a different number**: secondary button.

## Business logic
- 5 wrong codes lock sign-in for 15 minutes [handbook S-ONB-02] [T02] [HANDOFF §8].
- Exact message: "Too many attempts. Try again in 15 minutes." [copy.md] [T02]. The mockup splits it into a heading and a line; together the words match.
- The lock comes from the server's OTP attempt counter [handbook S-ONB-02, Data].
- Send limits per number and IP are needed against SMS pumping [HANDOFF §6.2] [HANDOFF §5 item 2].

## Open points
- The sources do not say whether the lock is per phone number, device or IP. If it is per number, "Use a different number" is fine; if it should stop abuse, the lock may also need to be per device or IP.
- The countdown is not in the handbook; it must use the server's lock end time.
- The exact copy should be checked as one string in the text catalogue, since T02 needs it exactly.
