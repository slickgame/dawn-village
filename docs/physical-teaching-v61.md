# Safe teaching practice v61

PR #38 remains draft and unmerged. Balance is provisional. The complete v60 workflow 35946549203 passed.

## Implemented

A character who already knows Heel Pivot can now qualify to teach it by completing four distinct safe field practice sessions. Technical sparring counts for eligible students; Jōnin-coached practice counts for eligible known-move participants, including the coach. Harder sparring does not count. Existing starting-Jōnin eligibility and the alternative 16 actual uses are preserved. Other physical techniques retain their existing teaching requirements.

Progress is a separate, capped ledger on the character, keyed by mission and route node. It does not increment combat use, grant the technique, or grant extra raw stats. Unknown techniques receive no credit; old history is not retroactively converted. Loading preserves credits and cannot award them. Replaying a node or switching safe exercise cannot count that stop twice. Normal route settlement still prevents duplicate costs/rewards.

The existing practice preview/outcome show progress (for example 3 → 4/4). No training menu is added. Normal sparring qualifications, HP checks and costs remain. Four coached sessions cost the Jōnin eight fatigue and the learner twelve; technical sessions retain four fatigue per participant each. Once qualified, teaching still requires an eligible student and four +25 lessons, costing each participant 16 chakra and 12 fatigue total.

A useful safe session remains available at the Taijutsu proficiency cap when teaching-practice progress remains. Route entry checks all offered sparring modes against the entered node before substituting Rest; previously only default technical sparring was considered. No extra proficiency above the cap is granted.

## Validation

196 canonical gameplay tests pass locally, including four-session qualification, unchanged combat uses, ordinary lesson costs/unlock timing, duplicate-node protection, save/reload, capped participants, unknown/hard-practice exclusions and legacy qualification. Full v61 original-art build and browser checks are pending in CI. The new browser harness checks desktop/tablet/phone preview and fourth-session outcome, visible progress, unchanged combat use and reload.

## Next

Finish v61 CI and actual-game screenshot review and preserve evidence. Then return to the rookie catalogue, comparing Forearm Frame with ordinary Guard before adding it; give it a distinct defensive role without increasing menu clutter. Teaching thresholds and costs remain provisional.
