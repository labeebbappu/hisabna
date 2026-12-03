# Welcome (S-ONB-01)

![Welcome (S-ONB-01)](01-Main.png)

**Screen ID:** S-ONB-01 (Splash and language). **Flow:** Onboarding

## Purpose
The first screen on first launch. It shows the brand and lets the user pick English or Arabic before signing in. The choice flips the whole layout direction at once.

## How you get here and where it goes
- From: App launch, after the splash checks for a saved session (Splash) and finds none.
- To: Sign in (S-ONB-02) via Continue.
- If already signed in, the app skips this screen and opens Home (S-HOME-01), or the group from a pending invite link (S-GRP-01) [handbook S-ONB-01].
- On a second launch, not signed in, the language prompt is skipped and the app goes straight to Sign in [handbook S-ONB-01].

## Components
- **Brand mark**: the Hisabna logo mark at the top.
- **Headline**: "Split bills, settle up fast." with "settle up" in the accent colour.
- **Intro line**: "Track who paid and who owes, with friends, family and flatmates. Hisabna never holds your money."
- **Label**: "Choose your language".
- **Language chips**: English (selected, with a tick) and العربية, side by side, large tap targets.
- **Continue button** (primary): goes to Sign in.
- **Caption**: "The language follows your phone and can be changed any time."

## Business logic
- The language buttons appear on first launch only, preselected from the phone language [handbook S-ONB-01].
- Tapping a language applies it instantly and flips the layout RTL/LTR with no restart; the choice is saved [handbook S-ONB-01, T46, HANDOFF §1 rule 2].
- The language is stored locally, then written to `User.language` after sign-in [handbook S-ONB-01 Data].
- The language can be changed later in Account (S-ACC-01) [handbook S-ONB-01].
- An optional 3-card intro may follow; it is swipeable, skippable and shown once only. No marketing carousel beyond that [handbook S-ONB-01 Must not].
- The app never holds or moves money; the intro copy states this [HANDOFF §1].

## Open points
- The mockup always shows English selected; it should reflect the phone language (Arabic preselected and already RTL on an Arabic phone) [handbook S-ONB-01].
- The optional 3-card intro is not drawn.
- Arabic is deferred in the MVP (English first), but the language choice still has to exist; confirm whether the Arabic chip is live for the beta.
