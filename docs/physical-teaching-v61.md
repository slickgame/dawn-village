# Safe teaching practice v61

Latest continuation: [Forearm Frame comparison v62](forearm-frame-comparison-v62.md). v62: Forearm Frame proposal screen completed. The full v61 workflow 36006965836 passed, including broader visual regressions. Twenty-five analytical scenarios compare the proposed 15% contact reduction with production Guard mitigation. At 20 damage per contact, Frame wins at four hits but loses at one to three; unequal hit order can change that result. Guard also restores up to 3 chakra and covers ranged attacks. Defer Frame pending evidence that its pressure window occurs often enough; no gameplay changes or new unlocks. Next: assess Pursuing Step as a refinement of Driving Strike before adding another command. PR #38 stays draft and unmerged.

PR #38 remains draft and unmerged. Balance is provisional. The complete v60 workflow 35946549203 passed.

## Implemented

A character who already knows Heel Pivot can now qualify to teach it by completing four distinct safe field practice sessions. Technical sparring counts for eligible students; Jōnin-coached practice counts for eligible known-move participants, including the coach. Harder sparring does not count. Existing starting-Jōnin eligibility and the alternative 16 actual uses are preserved. Other physical techniques retain their existing teaching requirements.

Progress is a separate, capped ledger on the character, keyed by mission and route node. It does not increment combat use, grant the technique, or grant extra raw stats. Unknown techniques receive no credit; old history is not retroactively converted. Loading preserves credits and cannot award them. Replaying a node or switching safe exercise cannot count that stop twice. Normal route settlement still prevents duplicate costs/rewards.

The existing practice preview/outcome show progress (for example 3 → 4/4). No training menu is added. Normal sparring qualifications, HP checks and costs remain. Four coached sessions cost the Jōnin eight fatigue and the learner twelve; technical sessions retain four fatigue per participant each. Once qualified, teaching still requires an eligible student and four +25 lessons, costing each participant 16 chakra and 12 fatigue total.

A useful safe session remains available at the Taijutsu proficiency cap when teaching-practice progress remains. Route entry checks all offered sparring modes against the entered node before substituting Rest; previously only default technical sparring was considered. No extra proficiency above the cap is granted.

## Validation

196 canonical gameplay tests pass locally, including four-session qualification, unchanged combat uses, ordinary lesson costs/unlock timing, duplicate-node protection, save/reload, capped participants, unknown/hard-practice exclusions and legacy qualification. Source `30c908ee8a297cc54d75101f6cd7224ddc21888d` passes 196 CI tests, the pressure comparison, supply/mission checks, original-art integrity, production build and the new 1440/768/390 teaching-practice browser checks in [workflow 36006965836](https://github.com/slickgame/dawn-village/actions/runs/36006965836). The preview and fourth-session outcome show readable progress; selection awards nothing, combat uses stay unchanged, no learner technique is unlocked, and reload preserves the credit/costs. No browser errors. All six captures from artifact `10811475422` were inspected against the earlier paired-practice review: original portraits, navy/gold/cream styling and existing scroll/confirmation structure are preserved. Captures are scrolled to the new progress note, not full-page screen exports. The complete workflow passed, including all broader visual regressions.

[Desktop preview](visual-review-v61/teaching-preview-1440.webp) · [Tablet preview](visual-review-v61/teaching-preview-768.webp) · [Phone preview](visual-review-v61/teaching-preview-390.webp) · [Desktop outcome](visual-review-v61/teaching-outcome-1440.webp) · [Tablet outcome](visual-review-v61/teaching-outcome-768.webp) · [Phone outcome](visual-review-v61/teaching-outcome-390.webp) · [Checks](visual-review-v61/checks.json).

## Next

Check the final broader v61 workflow status; focused visual review and evidence saving are complete. Then return to the rookie catalogue, comparing Forearm Frame with ordinary Guard before adding it; give it a distinct defensive role without increasing menu clutter. Teaching thresholds and costs remain provisional.
