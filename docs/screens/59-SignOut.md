# Sign out

![Sign out](59-SignOut.png)

**Screen ID:** State of S-ACC-01 (Log out). **Flow:** Account.

## Purpose
Confirms signing out of the app on this device. It warns when offline changes have not synced yet, because they would be lost.

## How you get here and where it goes
- From: Account ("Sign out").
- To: Sign in ("Sign out"); Account ("Cancel").

## Components
- **Background (dimmed Account):** "Account" title; profile card with avatar "K", "Khalid", "+974 5512 3456".
- **Scrim.**
- **Dialog title:** "Sign out of Hisabna?"
- **Body:** "Your groups and balances stay safe. Sign in with your phone number to see them again."
- **Warning card:** "2 changes made offline haven't synced yet and will be lost if you sign out now."
- **Primary button "Sign out":** signs out and opens Sign in.
- **Ghost button "Cancel":** returns to Account.

## Business logic
- Log out leads to the sign-in screen (S-ONB-02 is reached from "Log out"). [handbook catalogue]
- Offline changes are saved locally with a client UUID and marked "Waiting to sync" until the connection returns. [PF-09, copy.md]
- Security also offers "Log out everywhere" and a list of active devices. [handbook S-ACC-01]

## Open points
- No source gives a rule for signing out with unsynced changes; the warning is a design addition. Consider offering to sync first.
- A user who continued without an account (device account) would lose everything on sign-out; this case is not drawn.
- The handbook says "Log out"; the mockup says "Sign out". Pick one term.
- The copy assumes phone sign-in; Google and Apple users sign in differently.
- Placeholder data: Khalid, +974 5512 3456.
