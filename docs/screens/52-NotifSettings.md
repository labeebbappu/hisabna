# Notification settings

![Notification settings](52-NotifSettings.png)

**Screen ID:** Part of S-ACC-01 (Notifications, Quiet hours; PF-08, PF-24). **Flow:** Account.

## Purpose
The user controls push notifications: on or off overall, quiet hours, and per-group muting. It also explains how notifications are batched so they are never noisy.

## How you get here and where it goes
- From: Account (Notifications and Quiet hours rows).
- To: Account (back arrow).

## Components
- **Top bar:** back arrow to Account, title "Notifications".
- **Toggle "Push notifications":** on; "Expenses, payments and changes in your groups".
- **"Quiet hours" section:** toggle "Pause overnight" (on), subtitle "Held until the morning"; time fields "From 23:00" and "To 07:00".
- **"How we batch" card:** "We wait about a minute before sending, so several changes arrive as one message. More than 5 changes in 10 minutes become a single summary. You are never notified about your own changes."
- **"By group" list:** a toggle per group: Villa 14 flatmates (on), Katara weekend (on), Office lunch (muted).

## Business logic
- Never notify a user about their own action; it still appears in Activity. [PF-08, T50]
- Hold each notification 60 s; a newer edit by the same person replaces the pending one. [PF-08, HANDOFF §8]
- More than 5 events in a group within 10 minutes become one summary, e.g. "Ali added 7 expenses in 'Audit Trip'". [PF-08]
- Quiet hours default to 23:00 to 07:00 local time; notifications inside them are held and delivered together when they end. [PF-24, HANDOFF §8]
- Muting a group drops its pushes; Activity still records everything. Mute lasts 1 hour, 8 hours or until turned back on. [PF-24]
- If the preference for an event and channel is off, the notification is dropped (still visible in Activity). [PF-08]
- Mute is a per-user flag stored in `MemberPrefs`. [spec §6]
- No marketing notifications. [handbook §10 channel matrix]

## Open points
- The per-group switch does not show the mute duration (1 hour / 8 hours / until turned back on); that is drawn on "Mute a group".
- The handbook's channel matrix also covers email and WhatsApp/SMS per event type; this screen shows push only.
- Group names are placeholder data.
