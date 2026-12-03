# Turn on notifications

![Turn on notifications](53-PushPrompt.png)

**Screen ID:** Not a handbook screen (pre-permission prompt; the handbook asks for permission in S-GRP-NEW). **Flow:** Notifications permission.

## Purpose
Explains why notifications are useful before the system permission dialog appears, so the user is more likely to allow them. The user can turn them on or skip.

## How you get here and where it goes
- From: after creating the first group (handbook S-GRP-NEW).
- To: Home, from both "Turn on notifications" (after the system dialog) and "Not now".

## Components
- **App mark:** logo icon.
- **Heading:** "Know when someone pays you" with "pays you" in the accent colour.
- **Benefit rows (icon + text):** "Payments waiting for your confirmation"; "New expenses you're part of"; "Quiet overnight, and batched so it's never noisy".
- **Primary button "Turn on notifications":** triggers the system permission request.
- **Ghost button "Not now":** skips.

## Business logic
- Ask for notifications permission after the first group is created (first group only). [handbook S-GRP-NEW]
- Payee gets a confirmation request when a payment is recorded: "Sara says she paid you QAR 143.34 by Fawran. Confirm?" [S-SET-02, T32, copy.md]
- Batching: wait 60 s; more than 5 events in 10 minutes become one summary. Quiet hours 23:00 to 07:00. [PF-08, PF-24]
- Never notify a user about their own action. [T50]

## Open points
- In the handbook flow the user goes from New group to Add members; the mockup sends both buttons to Home.
- "Know when someone pays you": the wording rule says a payment is always "recorded", never "sent" (copy.md). "Pays you" is not banned, but consider "records a payment to you".
- The handbook does not describe this pre-prompt screen; it only says when to ask.
