# Dawn Village — continue from v86 Gamae / Seki sprites and effects

Repository `slickgame/dawn-village`; branch `feature/mission-routes-v33`; PR38 draft/unmerged. Read the latest remote head and preserve the full tree and concurrent work. No merge authorized.

## Completed
The user continued after the explicit next step of Gamae/Seki sprites and tongue/coil animations, authorizing this new draft art/integration. The prior handoff's “no new artwork authorized” described the earlier state and does not block this batch. This does not claim final design approval.

Source `63c67cbc1d08f51c3256704c151427d2dc7ae6e8` adds two original transparent idle sprites, active portraits, summon-specific preload/fallback, measured-mouth tongue effects and actual-recipient Bind coils. Failed/resisted/Clone-diverted controls never show a successful binding wrap. Reduced-motion mode suppresses moving effects. Existing art and gameplay rules remain unchanged.

Read `docs/summon-art-v86.md`, `docs/summon-validation-v86.json`, `docs/summon-art-prompts-v86.json`, `docs/summon-art-assets-v86.json` and `docs/visual-review-v86/manifest.json`. Both generated PNGs are preserved byte-for-byte in `public/images/summons/v86/`, with genuine alpha. The exact approved rendering reference was fetched and inspected; its named Naruto characters were not added to gameplay.

## Evidence
221 distinct tests passed:187 runtime (run37211722118) +34 presentation/animation. Foundation37211722139 passed. All three production UI jobs in37211722114 passed:14 scenarios,13 confirmations/reloads,19 preview/details viewport checks,1 invalid blocked and zero page/HTTP errors. Ten screenshots inspected:4 previews,3 settled outcomes and3 explicitly frozen impact DOM references. Thirteen live traces verify normal-speed phases/effects before static captures. Confirmations are desktop; responsive previews/details use1440/768/390 widths. These are one sprite each plus transforms/effects, not a multi-pose sheet or motion-video approval.

v85 broader37209682734 finished successfully. Current broader37211722183 was still running at evidence recording; check its final result separately and distinguish skipped balance jobs.

## Next
Continue the compatible Yura/Roku/Rinbo mechanic batch from the existing catalogue and approved conventions, keeping named tactical AI separate. Incorporate any user feedback on the new creature designs. Hold Position remains without Chakra recovery during the presentation rollout; this batch does not retire it. Do not repeat the already-approved v82 numeric proposal or create another delivery adapter.

## Planning and constraints
Original sprites, prompts, hashes, captures, traces and handoff are saved in the v86 review package in Dawn Village - Game Planning. The planning workbook's prior v85 records (Battle Simulations A170:N170 and Summoning Rebuild A696:F698) are preserved; v86 evidence is in this package and repository.

The full v82 physical-control profile is already user-approved; do not ask again. SUM-SIM-001 remains BLOCKED by canonical/reference-versus-production mismatch. No retuning or cross-contract balance PASS. Preserve stats, costs, ordinary formulas, sealing, growth, unlocks, supplies, saves and original artwork. Explicit nonhuman size and control-aware defense metadata remain required; do not infer from HP/name/art. Exact prior handoff archived as `docs/START_NEXT_CHAT-through-v85.md`; earlier archives remain.
