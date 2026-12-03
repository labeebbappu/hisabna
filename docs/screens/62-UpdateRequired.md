# Update required

![Update required](62-UpdateRequired.png)

**Screen ID:** Not a handbook screen (from the design spec). **Flow:** App start.

## Purpose
Blocks use of an app version that is too old to work with the server, and sends the user to update it. This protects balance accuracy.

## How you get here and where it goes
- From: app launch (or sync), when the server reports the app version is no longer supported.
- To: the app store listing ("Update now"). No link is drawn in the mockup.

## Components
- **App mark:** logo icon.
- **Heading:** "Update Hisabna".
- **Body:** "This version is too old to work with the latest changes. Update to keep your balances accurate."
- **Primary button "Update now".**
- **Caption:** "Your data is safe. Nothing is lost by updating."

## Business logic
- The shared money engine must compute splits and balances the same way on client and server; the server recomputes and rejects any entry that fails validation. [spec §2 anti-goals, spec §5]
- The MVP success rule is zero balance-mismatch bugs over the 4-week beta. [spec §1, HANDOFF §2]
- Offline changes are kept in a local queue with client UUIDs until they sync. [PF-09]

## Open points
- No source defines a minimum supported app version or a forced-update rule; the trigger and API contract need to be specified.
- What happens to queued offline changes when an update is forced is not stated; "Nothing is lost" needs the queue to survive the update.
- No skip option is shown; decide whether some updates are optional.
