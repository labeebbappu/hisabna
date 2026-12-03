# First action (S-ONB-04)

![First action (S-ONB-04)](13-FirstAction.png)

**Screen ID:** S-ONB-04 (First action). **Flow:** Onboarding

## Purpose
Sends a new user straight to something useful: create a group or join one.

## How you get here and where it goes
- From: Profile (S-ONB-03) via Continue.
- To: New group (S-GRP-NEW) via "Create a group".
- To: the join flow via "Join with a link or code" (the mockup links to Home; the join screens are Join with code and Web join).
- Skip: Home with no groups yet [handbook S-ONB-04].

## Components
- **Heading**: "Welcome, Khalid. Where to start?"
- **Subtext**: "Make a group for the people you share costs with, or join one you were invited to."
- **Create a group card**: "Flatmates, a trip, a couple", chevron.
- **Join with a link or code card**: "Paste the link or enter 6 characters", chevron.
- **Caption**: "Everything in Hisabna is free. No ads, no limits."

## Business logic
- Choices: Create a group goes to S-GRP-NEW; Join with a link or code lets the user paste a link, type the 6-character code or scan a QR, then follows the join flow [handbook S-ONB-04].
- Skip lands on an empty Home showing the same buttons [handbook S-ONB-04].
- A wrong join code shows "That code doesn't match any group. Check it and try again." [handbook S-ONB-04, copy.md].
- Notification permission is not asked here; it is asked only after the first group is created or joined [handbook S-ONB-04 Must not].
- This screen writes nothing; each target screen writes its own data [handbook S-ONB-04 Data].
- Continue without an account then create group and add expense must work fully (T03) [T03].
- Free for everyone: no ads, limits, trials or upsells (T49) [HANDOFF §1 rule 1].

## Open points
- The handbook's third option "Add an expense with a friend" is omitted because Friends and non-group expenses are not in the MVP [spec §9].
- No Skip control is drawn; the handbook requires one.
- "Join with a link or code" links to Home in the mockup instead of the join screen.
- "Khalid" is placeholder data.
