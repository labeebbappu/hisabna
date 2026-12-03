# Profile (S-ONB-03)

![Profile (S-ONB-03)](12-Profile.png)

**Screen ID:** S-ONB-03 (Profile setup). **Flow:** Onboarding

## Purpose
One screen for a new user to confirm their name, photo and default currency, with local defaults so a Qatar user never sees USD or UTC.

## How you get here and where it goes
- From: Enter code (new user), Sign in via "Continue without an account", or Google/Apple sign-in for a new user.
- To: First action (S-ONB-04) via Continue.
- Back: Enter code.

## Components
- **Back button**.
- **Heading**: "What should we call you?"
- **Subtext**: "Friends in your groups see this name. Your phone number stays hidden by default."
- **Avatar**: initial "K" (photo placeholder).
- **First name field**: "Khalid".
- **Currency for new groups**: chips QAR (selected), KWD, BHD, OMR, SAR.
- **Caption**: "Timezone: Asia/Qatar. You can change both later."
- **Continue button** (primary).

## Business logic
- Name is prefilled from Google/Apple, empty for phone users [handbook S-ONB-03].
- Name must be 1-40 characters and not only spaces; otherwise Continue is disabled and the counter turns red past 40 [handbook S-ONB-03].
- Default currency by country: QAR in Qatar, SAR in Saudi, AED in UAE, KWD, BHD, OMR by country; otherwise from the phone locale. GCC currencies pinned at the top [handbook S-ONB-03].
- Time zone from the device; Qatar gives QAR and Asia/Qatar (T01) [handbook S-ONB-03, T01].
- Never default to USD or UTC when the device region is known [handbook S-ONB-03 Must not, HANDOFF §1 rule 3].
- Photo is optional; camera/gallery permission is asked only when adding one, and the gallery still works if the camera is denied [handbook S-ONB-03].
- Phone and email are hidden from group members by default [HANDOFF §3 privacy].
- Writes `User.name`, `photo_url`, `default_currency`, `time_zone` [handbook S-ONB-03 Data].

## Open points
- The handbook calls the field "Name"; the mockup says "First name". Confirm the label.
- AED is missing from the GCC chips; the chips are a short list, and the full searchable list is not drawn here (see Currency picker).
- No control to add or change the photo is shown, and no character counter.
- "Khalid" is placeholder data.
