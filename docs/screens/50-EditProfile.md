# Edit profile

![Edit profile](50-EditProfile.png)

**Screen ID:** Part of S-ACC-01 (Edit profile, PF-19). **Flow:** Account.

## Purpose
The user changes their name and optional email, and sees their verified mobile number. Changes show everywhere in the app at once.

## How you get here and where it goes
- From: Account (profile card).
- To: Account (back arrow, or "Save").

## Components
- **Top bar:** back arrow to Account, title "Edit profile".
- **Avatar:** initial "K".
- **First name field:** value "Khalid".
- **Last name (optional) field:** empty, placeholder "Optional".
- **Mobile number:** "+974" and "5512 3456" shown read-only with a "Verified" pill; caption "Your number is hidden from group members by default."
- **Email (optional) field:** placeholder "name@example.com".
- **Primary button "Save":** saves and returns to Account.

## Business logic
- Name must be 1 to 40 characters and not only spaces; the new name shows everywhere at once (exported files are not changed). [PF-19, handbook S-ACC-01, S-ONB-03]
- Changing the phone sends a 6-digit code to the new number, with the same 5-try, 15-minute lock rule. [PF-19]
- A phone number already used by another account cannot be added; use Merge accounts instead (Merge is v1). [PF-19, HANDOFF §2]
- A new email becomes active only after the user taps a verification link. [PF-19]
- At least one sign-in method must remain. [PF-19, handbook S-ACC-01]
- After saving, placeholders matching the new phone or email are claimed (PF-14); per the spec, claims need Owner approval. [PF-19, spec §9]
- Phone and email are hidden from group members by default. [HANDOFF §3]
- Changes are saved at once and synced to all devices. [handbook S-ACC-01]
- Nobody else can change a real user's name or phone. [handbook S-GRP-SET "Must not"]

## Open points
- The handbook has one name field (1 to 40 characters); the mockup splits it into first and last name. Decide how the 40-character limit applies.
- The mockup gives no way to change the phone number or the photo, which PF-19 describes.
- The email field shows no pending-verification state.
- Placeholder data: Khalid, +974 5512 3456.
