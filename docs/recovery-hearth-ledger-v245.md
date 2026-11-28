# Recovery — Hearth Ledger v245

The approved Concept A is implemented in the real Recovery activity. A brass-framed clearing sits beside the navy condition ledger. The separate hearth illustration, jade actions, portrait seals, foliage and subdued cloud flourish match the selected reference. Canonical portraits remain driven by the current deployed shinobi; the example names and portrait crops are not part of the production screen.

The ledger shows every deployed shinobi's current, after-rest and maximum HP, chakra and fatigue, including unchanged and incapacitated members. The footer totals the achievable changes. Confirmation records the actual saved result in the same layout. Continuing without rest records zero changes. Reloading a completed stop keeps its receipt instead of offering another rest. Continue mission returns to the real next-stage choices.

The existing recovery rules remain authoritative: conscious shinobi regain up to 5% of maximum HP and chakra, rounded up and capped at the maximum, and shed up to five fatigue. Rest cannot revive an incapacitated shinobi. Other locations retain their own scene artwork. The existing Squad Instruction mentor and learner rail and clear space between characters are preserved.

The two newly registered production illustrations are the exact approved clearing and transparent hearth icon. Existing brass frames, jade controls, portrait ring, cloth, foliage and gold flourishes remain separate reusable layers.

## Interactive playtest

[Open Recovery directly](https://dawn-village-playtest.vercel.app/?preview=mission-preparation&step=route&activity=recovery&v=245).

This uses the actual Recovery component and engine inside the existing disposable mission preview. Rest, skip, pause and continuation work without reading or writing a campaign. The ordinary route preview still opens at its original first stage; a contract without a compatible sample Recovery stop keeps its ordinary opening.

The Day 3 Silverleaf example demonstrates four distinct conditions:

| Shinobi | HP | Chakra | Fatigue |
| --- | --- | --- | --- |
| Rin | 202 → 214 / 231 | 139 → 147 / 151 | 12 → 7 |
| Sumi Aven | 153 → 157 / 157 | 89 → 92 / 92 | 3 → 0 |
| Yuzu Kaji | 162 / 162, unchanged | 72 / 72, unchanged | 0, unchanged |
| Akira Ibara | 0 / 143, unchanged | 38 / 77, unchanged | 20, unchanged |

The total forecast and saved rest receipt are +16 HP, +11 chakra and −8 fatigue. Skipping preserves each original value.

## Validation

All 62 mission-route tests pass. The actual Recovery screen passes six browser cases: rest and skip at 1440 × 900, 1280 × 800 and 375 × 844. Checks cover all twelve metric values, numeric content within its cell, four decoded canonical portraits, capped recovery, the exact saved receipt, keyboard activation, pause and resume, reload without a second rest, Stage 3 continuation and preservation of an unrelated campaign save. All six cases have zero HTTP or page errors. The disposable direct-preview proof also covers ordinary-route behavior, unknown activities, the cat fallback and input immutability.

The local production build passes. Both new Recovery illustrations are binary WebP assets identical to the approved concept artwork and pass the scoped LFS-pointer check. The partial local checkout still contains twenty inherited private Git LFS pointers in unrelated training-icon source files; they are excluded from this change. The normal Vercel Git deployment runs the full canonical checkout's existing LFS check and build before publication.

## Next

Compare three desktop concepts for Elemental Nature Practice. Make the selected shinobi, affinity, eligible exercise or technique, real costs and achievable growth clear before commitment. Keep permanent nature growth, new-technique learning and known-technique proficiency distinct. Continue using mission activities while routine standalone training is paused. Keep PR #38 draft and unmerged.
