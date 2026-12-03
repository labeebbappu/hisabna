# Approve name claims (owner)

![Approve name claims (owner)](37-Claims.png)

**Screen ID:** Not a handbook screen (from the design spec; replaces the instant claim in PF-14). **Flow:** Join and claim a placeholder.

## Purpose
The group Owner approves or rejects someone who picked an existing placeholder name from an invite, and can release a claimed name. This closes the impersonation hole in guest claiming.

## How you get here and where it goes
- From: Group settings (S-GRP-SET); likely also from a notification of a new claim.
- To: Group settings after "Yes, it's Hamad"; back to Group settings.

## Components
- **Back button** and title "Name claims".
- **Intro text**: "Someone opened your invite and picked an existing name. Approve only if you know it's them. They can't see balances until you do."
- **Pending claim card**: avatar H, "Wants to be "Hamad"", "Opened the link from a browser · 4 min ago".
- **Balance context**: "Hamad currently owes QAR 20.00 in this group."
- **Approve**: primary button "Yes, it's Hamad".
- **Reject**: ghost button "Not them".
- **Section**: "Names already claimed".
- **Claimed rows**: Sara and Omar, each "Account verified by phone", with a **Release** chip.
- **Release note**: "Releasing a name signs that person out and makes the name free to claim again. Their past expenses stay."

## Business logic
- Placeholder claims need Owner approval, plus an Owner "release identity" action [spec §9] [spec §7 rule 5] [HANDOFF §6.1].
- Until approved, the claimant must not see balances (mockup text; follows from HANDOFF §6.1, where a claimant could otherwise see the member's balances and history).
- A placeholder already linked to a real account cannot be claimed and shows "Joined" [PF-14] [handbook S-WEB-JOIN].
- Two placeholders that could match in one group: ask which one is you [PF-14].
- On claim: member.user_id = user, all entries keep their history; Activity "Sara joined and claimed 'Sara'"; two real accounts are never merged automatically [PF-14].
- Only Owners manage members; the server returns 403 otherwise [HANDOFF §3].
- Rate limits and abuse controls apply to claims [HANDOFF §5 item 29].

## Open points
- What "Not them" does (block the browser identity, notify, let them pick "I'm someone new") is not defined.
- Release is offered on phone-verified accounts. HANDOFF §6.1 frames release for wrongly claimed placeholders; releasing a real account conflicts with PF-14's "linked to a real account cannot be claimed". Confirm the scope.
- Whether a claim by phone match at sign-up (T05) also needs approval is not stated in the spec.
- Hamad owing QAR 20.00 does not fit the three-person balances used elsewhere (Sara +96.67, You −43.34, Omar −53.33 sum to 0 without him). Placeholder data.
