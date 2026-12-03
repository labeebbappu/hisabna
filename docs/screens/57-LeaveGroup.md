# Leave group

![Leave group](57-LeaveGroup.png)

**Screen ID:** State of S-GRP-SET (danger zone, PF-03). **Flow:** Group settings.

## Purpose
Confirms that the user wants to leave a group. Leaving is allowed only when their balance in the group is zero.

## How you get here and where it goes
- From: Group settings, "Leave group" in the danger zone.
- To: Home ("Leave group"); Group settings ("Stay").

## Components
- **Background (dimmed Group settings):** group name "Katara weekend"; Members: You (Editor).
- **Scrim.**
- **Dialog title:** "Leave Katara weekend?"
- **Body:** "Your balance here is QAR 0.00, so you can leave. You'll lose access to the group, but your past expenses stay in its history."
- **Primary button "Leave group":** leaves and goes to Home.
- **Ghost button "Stay":** returns to Group settings.

## Business logic
- Anyone can leave; the member's net must be exactly 0 in every currency. [PF-03, spec §7.8, HANDOFF §3 invariant 4]
- If not zero: "You can't leave while you owe or are owed money in this group. Settle up first." [copy.md, PF-03]
- The last Owner must name another Owner before leaving. [PF-03, handbook S-GRP-SET]
- Leaving sets `member.left_at`; past entries keep the name as "Ali (left)"; Activity logs "Ali left the group". [PF-03, T27]

## Open points
- Whether a leaver can still read the history is an open decision (proposal: no) [HANDOFF §10]; the mockup copy assumes no access.
- The blocked state (non-zero balance) and the last-Owner state are not drawn.
- Placeholder data: Katara weekend.
