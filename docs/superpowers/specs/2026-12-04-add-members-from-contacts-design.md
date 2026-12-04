# Add members from contacts — design (short)

Date: 2026-12-04. Branch: `feat/members-from-contacts` (on top of `feat/ui-modernize`, PR #10, because both change
the Add members screen).

## Why

Typing every name is slow, and the app will need each person's phone number for the next feature: sending each
person their own PDF statement on WhatsApp. Picking from contacts gives both the name and the number in one tap.
The number also matches a placeholder to the real person when they sign up later (data model: `contact_phone`).

## Decided with the user

- Picking a contact keeps the **name and the phone number**.
- Typing a name by hand **stays**; contacts are an extra way, not the only way.
- Picker: the **phone's own contact picker** (one person per pick), not a list inside the app.
- The PDF statement (each person gets their own) is the **next** piece, planned separately. It moves PDF export
  into v1, which `docs/HANDOFF.md` had listed as out.

## Approaches considered

| | System contact picker (chosen) | Contact list inside the app |
|---|---|---|
| Picking | one person per pick | search and tick several at once |
| Permission | none on iOS; Android asks once for contacts | must read the whole address book on both |
| Work | small (`expo-contacts`, works in Expo Go) | larger: list, search, multi-select, denied state |
| Why | simpler, asks for less trust | faster for big groups only |

## How it works

1. Add members gets a **"Choose from contacts"** button under the name field.
2. It opens the system picker. Cancelling does nothing.
3. A contact with **one** number fills the name field and shows the number under it ("+974 5555 1234 · from
   contacts", with an x to drop the number). The user can shorten the name, then taps Add (or Return) as today.
4. A contact with **several** numbers first asks which one (a simple list sheet). A contact with **no** number
   fills only the name.
5. On Android, if the user refuses the contacts permission, a banner explains it and typing still works.
6. The members list shows the number under the name ("Hasn't joined yet · +974 5555 1234").

## Rules (in `app-core`, tested)

- `Member` gains an optional `phone` (E.164, e.g. `+97455551234`). Saved state stays `version: 1`: old saves have
  no phone and still load.
- `addMember` takes an optional phone. It is normalised to E.164; a number with no country code gets the
  country of the user's region (Qatar → +974). An unreadable number is rejected with a clear message.
- The same number twice in one group is blocked: "Sara already has this number in this group."
- The name rules (length, duplicate name) are unchanged.
- The number is only on this phone and is never shown to other members (there are no other members' devices yet;
  this matches the data model's "hidden from members by default").

## Builder's calls

- Phone parsing uses `libphonenumber-js` (MIT) in `app-core`, not a hand-written parser, so non-GCC contacts work.
- Picker access sits behind a small `src/contacts.ts` wrapper so tests can mock it.

## Not in this piece

Editing or removing a number after the member is added; several numbers per member; email; inviting the person;
the PDF and WhatsApp sharing.
