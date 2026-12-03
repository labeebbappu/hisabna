# Sign in, no network

![Sign in, no network](48-NoNetwork.png)

**Screen ID:** State of S-ONB-02. **Flow:** Onboarding (sign-in).

## Purpose
The phone sign-in screen when the device is offline. A code cannot be sent without a connection, so the user is told why and can retry.

## How you get here and where it goes
- From: Sign in, when the device has no connection.
- To: Sign in or Enter code once the connection is back and "Send code" succeeds (no links are drawn in the mockup).

## Components
- **Top bar:** back icon (not linked) and an empty slot.
- **Status banner:** "No connection" with "Connect to the internet to get your code." (role status).
- **Heading:** "Sign in to Hisabna" with "Hisabna" in the accent colour.
- **Mobile number field:** label "Mobile number", country code "+974", number "5512 3456".
- **"Send code" button:** primary, disabled.
- **"Try again" button:** secondary; retries the connection.

## Business logic
- +974 is preselected from SIM or locale for a user in Qatar. [handbook S-ONB-02, T01]
- The number must be valid for the chosen country, otherwise an inline error shows and Send code stays disabled. [handbook S-ONB-02]
- The code is 6 digits and is sent by SMS; it expires in 5 minutes; "Send via WhatsApp" appears after 30 s. [handbook S-ONB-02, HANDOFF §8]

## Open points
- The handbook has no rule for sign-in while offline; this state is a design addition. Send code is disabled here although the number is valid, because of the missing connection.
- The other sign-in options on the main sign-in screen (Google, Apple, continue without an account) are not shown in this state; decide whether "Continue without an account" should work offline.
- OTP send throttling per number and IP is still to be defined (HANDOFF §6.2).
- Placeholder number "5512 3456".
