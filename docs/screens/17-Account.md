# Account (S-ACC-01)

![Account (S-ACC-01)](17-Account.png)

**Screen ID:** S-ACC-01 (Account and settings). **Flow:** Account

## Purpose
The user's profile, preferences, payment details, security and privacy controls, all free.

## How you get here and where it goes
- From: the Account tab.
- To: Edit profile via the profile card.
- To: Currency picker via Default currency.
- To: Notification settings via Notifications or Quiet hours.
- To: Edit payment details via "Fawran and IBAN".
- To: Restore deleted items via "Deleted items".
- To: Sign out (confirm) via Sign out.
- Bottom navigation: Groups, Activity, Account.

## Components
- **Title**: "Account".
- **Profile card**: avatar "K", "Khalid", "+974 5512 3456" (left-to-right), Edit chip.
- **My QR code** and **Scan QR** buttons.
- **Preferences**: Language (English), Default currency (QAR), Time zone (Asia/Qatar), Number format (0–9), Appearance (Dark), Notifications, Quiet hours (23:00–07:00).
- **Payment details**: "Fawran and IBAN", "Shown to people in my groups".
- **Security**: App lock (Off), Active devices (2), Log out everywhere.
- **Privacy**: Find me by phone (On), Show my phone to group members (Off), Blocked people (0).
- **Data**: Deleted items.
- **Caption**: "Import, export, merge and delete account arrive after launch."
- **Help**: Help and support; Version 1.0.0.
- **Sign out** (ghost).
- **Bottom navigation**: Groups, Activity, Account (current).

## Business logic
- Edit profile: name 1-40; changing phone needs an OTP to the new number; email needs a link; keep at least one sign-in method [handbook S-ACC-01, PF-19].
- Language re-renders instantly; Arabic is a full RTL mirror with numbers and IBANs kept left-to-right (T46) [handbook S-ACC-01, T46].
- Number format: 0–9 or ٠–٩ [handbook S-ACC-01].
- Quiet hours default 23:00–07:00; notifications held until they end [PF-08, HANDOFF §8].
- Payment details: Fawran alias or mobile, IBAN (checksum; Qatar = QA + 27 characters), bank name, toggle "Show to groups I'm in". Invalid IBAN: "This IBAN is not valid. Check it and try again." [handbook S-ACC-01, PF-20, copy.md].
- Payment details are shown only to members of the user's groups, never to outsiders or guests before they join [PF-20].
- Phone and email are hidden from group members by default [HANDOFF §3].
- Changes save at once and sync to all devices [handbook S-ACC-01].
- Deleted entries are restorable for 1 year, groups for 30 days [HANDOFF §3, spec §9].
- Never log phone numbers, OTPs or IBANs [handbook S-ACC-01 Must not].
- Nothing behind a paywall (T49) [handbook S-ACC-01, T49].

## Open points
- Import, export, merge accounts and delete account are v1 [HANDOFF §2]; the caption says so.
- My QR code / Scan QR come from the friends flow (S-FRD-03), which moved to a fast follow [spec §9]; confirm they stay in the MVP.
- App lock, active devices and blocked people are in the handbook but not in the HANDOFF MVP list; confirm scope.
- Language, Time zone, Number format, Appearance and App lock rows have no destination screens drawn.
- "Khalid" and the phone number are placeholder data.
