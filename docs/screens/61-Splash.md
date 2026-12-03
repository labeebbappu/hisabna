# Splash

![Splash](61-Splash.png)

**Screen ID:** S-ONB-01 (logo state). **Flow:** App start.

## Purpose
Shows the brand while the app checks for a saved session and loads the user's groups.

## How you get here and where it goes
- From: app launch.
- To: Home if already signed in (or the group from a pending invite link); Sign in if not. No links are drawn in the mockup.

## Components
- **App mark:** logo icon in the centre.
- **Wordmark:** "Hisabna".
- **Status caption (bottom):** "Loading your groups".

## Business logic
- Show the logo while checking for a saved session on this device. [handbook S-ONB-01]
- Signed in: open Home, or the group from a pending invite link (S-GRP-01). [handbook S-ONB-01]
- Not signed in, language chosen before: skip the choice and go to sign-in. [handbook S-ONB-01]
- First launch: show Arabic / English, preselected from the phone language; the choice applies at once with no restart. [handbook S-ONB-01, T46]
- An optional 3-card intro may be shown once and can be skipped; no other marketing carousel before sign-in. [handbook S-ONB-01]
- Home shows cached groups at once, then refreshes from the server. [handbook S-HOME-01]

## Open points
- The first-launch language choice is not drawn. The MVP is English-first and Arabic is deferred (not dropped) until English is signed off, so the choice can wait.
- "Loading your groups" only fits the signed-in case; a not-signed-in launch should not show it.
