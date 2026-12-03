# Group, everyone settled

![Group, everyone settled](85-GroupSettled.png)

**Screen ID:** State of S-GRP-01. **Flow:** Group lifecycle

## Purpose
A group where every balance is zero. The app offers to archive it so it leaves the main Home list, while keeping it readable.

## How you get here and where it goes
- From: Home (the group card, or Settled groups).
- To: Home (Archive), the same screen with the prompt dismissed (Not now), Add expense (floating button), Home (Back).

## Components
- **Top bar**: Back and the group name "Office lunch".
- **Balance card**: "Your balance", "QAR 0.00", "You are all settled up".
- **Archive prompt** card: "Everyone is settled. Archive this group?", "It moves to Archived groups on your Home. Adding an expense brings it back.", buttons **Archive** and **Not now**.
- **Entry list** under "Last week": "Team lunch", "Hamad paid QAR 160.00", "QAR 0.00", "Settled".
- **Add expense** floating button.

## Business logic
- When all balances are 0 and there is no entry for 30 days, show "Everyone is settled. Archive this group?" [handbook S-GRP-01].
- Archive: any Owner or Editor; the group moves to Archived groups and stays readable and searchable; a new entry un-archives it [PF-05, handbook S-HOME-01].
- Per-user pin, mute and archive flags live in MemberPrefs; Group.archived_at stays group-wide [spec §6].
- All-settled header copy: "You are all settled up" in grey; settled groups go under "Settled groups" on Home [handbook S-HOME-01, copy.md].
- Entry rows show date, category icon, description, "Ali paid QAR 300.00" and your effect (lent / borrowed / not involved) [handbook S-GRP-01].
- Balances are computed from EntryShare, never stored [HANDOFF §3].

## Open points
- The mockup shows an entry from last week, but the handbook offers archiving only after 30 days with no entry.
- The copy "moves to Archived groups on your Home" reads as per-user, while the handbook's archive is group-wide for any Owner or Editor; the spec keeps both a per-user flag and Group.archived_at [HANDOFF §6.5]. Which one this button sets is not decided.
- The entry row shows "QAR 0.00 · Settled" instead of the handbook's effect (lent / borrowed / not involved).
- Whether "Not now" stops the prompt for good or for a period is not stated.
- Names and amounts are placeholder data.
