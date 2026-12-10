# v88 — Yura / Roku / Rinbo sprites and support feedback

New draft designs and presentation integration, authorized by “ready. continue.” after the v87 next-step proposal. These are reviewable drafts, not a claim of final user art approval.

## Artwork

Three original transparent idle sprites replace named placeholders in battle and active portraits. Existing Gamae/Seki and all human character assets are unchanged. Each PNG is retained byte-for-byte from the built-in image tool. See `summon-art-assets-v88.json` for sizes, alpha bounds, SHA-256 and repository paths; `summon-art-prompts-v88.json` contains the exact initial/correction prompts and style-reference hash.

- Yura: gold/umber slug, cream underside, wrapped Dawn headband.
- Roku: russet, dark-faced monkey with plain wooden staff and minimal wraps.
- Rinbo: black-and-tan guard dog with indigo scarf and wrapped headband.

The exact approved September 23 reference was inspected and supplied as rendering-style guidance only. The named Naruto characters in that reference were not added to the roster. Roku and Rinbo were corrected to the three separated parallel diagonal rays over the horizon; Rinbo also received room above the ears. No post-generation pixel processing was used. These remain one pose per creature plus existing transforms/effects, not complete multi-pose animation sheets.

Paths: `public/images/summons/v88/yura-idle.png`, `roku-idle.png`, `rinbo-idle.png`.

## In-game feedback

- Regenerative Coat shows Regeneration I and its duration, not an immediate HP restoration popup.
- Actual regeneration ticks report the capped, Poison-adjusted healing already calculated by the existing condition resolver. Burn/Poison and healing are separate playback beats, including zero net HP change.
- Protective Mucus shows a shield on the actual ally. Barrier damage displays the absorbed amount, and condition labels show remaining integrity.
- Purifying Film has distinct cleanse feedback.
- Loyal Rush distinguishes Protect ready from movement that leaves the ally out of reach. Movement-only results never show a protection shield.
- Interception identifies the actual protector before the redirected attack. A miss-triggered Staff Riposte uses its own recipient and explicit miss label where applicable.
- Reduced-motion mode retains outcome text and numeric state while suppressing moving effects through the existing effects-layer gate.

Presentation reads resolved results and does not roll RNG. Application feedback does not apply extra buffs, damage or healing. The only condition-resolver addition reports the exact regeneration amount it already applied; the timeline logs that amount for playback. Existing costs, stats, cooldowns, probabilities, formation rules and canonical/reference balance discrepancy are unchanged.

## Verification

See `summon-validation-v88.json` for exact commits and workflow results. Local targeted tests: 289 pass, zero failures/skips, including 10 new artwork/feedback cases. Coverage includes no instant healing on Coat, capped/Poison-adjusted regeneration with DOT, actual barrier recipient, one-band movement without false Protect, interception before a miss, Riposte miss feedback, input immutability and no replay of unchanged checkpoints.

Browser review uses production builds with original repository/LFS assets. Each scenario runs in its own job and reloads through a fresh page, following v87's validated harness approach. Screenshots at impact are frozen copies of the observed live DOM after the action was exercised; they are static references, not real-time video. Preview screenshots are ordinary viewport captures. The observer separately verifies that the actual support effect reached the actual recipient during impact.

Known constraints: SUM-SIM-001 remains blocked; no cross-contract balance PASS or retuning. The legacy pending-cast timeline test reproduced a failure on unchanged v86 and remains separately flagged. Local original LFS art is incomplete, so production-build evidence comes from CI. This batch does not implement named tactical AI or mission traversal/check call sites.

Final dedicated browser workflow 37216145529 passed all five scenarios: 10 desktop/phone previews, five action confirmations and fresh-page reloads, and observed regeneration/barrier/protect/intercept/riposte effects. All five production builds and their 58-test runtime batches passed; seven captures were manually inspected. The initial four failures came from review-harness assertions/target selection and were corrected without gameplay changes. The reordered reaction fixture partly clips the intended ally in its static image; do not use it as general formation-layout certification.
