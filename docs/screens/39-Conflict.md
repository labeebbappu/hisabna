# Review conflicting edits

![Review conflicting edits](39-Conflict.png)

**Screen ID:** Not a handbook screen (from the design spec, §7 rule 5). **Flow:** Edit an expense (sync conflict).

## Purpose
Shown when the user's edit to a money field was rejected because someone else saved a newer version first. The user compares both versions and chooses which to keep.

## How you get here and where it goes
- From: Edit expense (S-EXP-EDIT) on save, or when an offline edit syncs and is rejected.
- To: Expense detail (S-EXP-02) via "Keep selected version" or "Decide later"; back to Edit expense.

## Components
- **Back button** and title "Review changes".
- **Heading**: "Sara changed Karahi dinner too".
- **Explanation**: "You both edited the amount. Choose which one to keep. The other stays in the log."
- **Your version card** (selectable): "Just now", QAR 120.00, "Split equally: 40.00 each".
- **Sara's version card** (selectable): "2 min ago", QAR 110.00, "Split equally: 36.68 (you, as payer) · 36.66 · 36.66".
- **Note**: "Amount, payer and split are kept together, so the shares always add up to the total."
- **Keep selected version**: primary button.
- **Decide later**: ghost button.

## Business logic
- Spec override: the server rejects a stale write to any money field and the user reviews both versions; the rejection is logged [spec §7 rule 4]. The handbook rule "later arrival wins, other author notified" does not apply to money fields [screens.md overrides table] [handbook S-EXP-EDIT] [T39].
- Non-money fields still merge automatically, are logged, and the other author is notified [spec §7 rule 4] [T39].
- Amount, paid_by, split_method, split_input and shares are one unit and are revalidated after every merge [spec §7 rule 3] [HANDOFF §6.3].
- Each accepted write raises the version by exactly 1 [HANDOFF §3 invariant 7].
- The activity log is append-only, so the version not kept stays in the log [spec §7 rule 6] [HANDOFF §3].
- Worked numbers: QAR 120.00 ÷ 3 = 40.00 each. QAR 110.00 = 11000 minor units; floor(11000 ÷ 3) = 3666, leftover 2 units go to the payer (you): 36.68 / 36.66 / 36.66 = 110.00. Correct [PF-02].

## Open points
- What "Decide later" does is not defined: which version stands in the meantime (presumably Sara's, already saved) and how the user is reminded.
- The spec does not say whether Sara is notified when the user keeps their own version.
- Selected state of the two cards is not shown (neither checkbox is ticked).
- Sara is placeholder data.
