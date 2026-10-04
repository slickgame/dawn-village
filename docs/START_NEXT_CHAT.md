# Dawn Village — continue after v87 support summon mechanics

Repository `slickgame/dawn-village`; branch `feature/mission-routes-v33`; PR38 draft/unmerged. Read the latest remote head and preserve the complete tree. No merge authorized.

## Completed

The user said “ready. continue.” following the agreed Yura/Roku/Rinbo mechanics batch. Source commit `1582c45f60305c58378496af89dbfe36049298fb` implements their locked main commands and optional Roku reactions. Read `docs/summon-support-v87.md`, `docs/summon-source-v87.json`, and `docs/summon-validation-v87.json` before continuing. Exact catalogue rows were read from the live Planning workbook, not invented from role names.

Yura: Regen I (Heal4 ×2 recipient turns), Barrier18 ×2, one Burn/Poison cleanse through Tier II, P3/A82 ranged fallback. Adhesive Body grants the authored +20 percentage-point ordinary Pull resistance. Roku: P10/A86 Reach fallback, optional 3-Chakra Intercept and 2-Chakra P8/A88 miss-triggered Riposte, both two-own-turn cooldowns. Rinbo: P10/A86 Contact fallback (+10 Accuracy vs Marked Prey), one-band Loyal Rush/Protect, packet-only 15% Marked Guard. No counter recursion. Player controls reaction preferences through checkboxes, default off; only a triggered reaction spends Chakra.

Keep Hold Position without Chakra recovery. Stats/resources/call costs, three-sign summon calls, unlocks and original art were preserved. New command signs display zero. Existing original Gamae/Seki sprites and effects remain. Yura/Roku/Rinbo currently use named summon fallback presentation; no new artwork created this batch. Traversal and mission traits have metadata, not new invented terrain/check call sites.

## Verification

279 local targeted tests pass, including 20 new mechanics tests, real enemy routing, and dismiss/recall preserving paid reactions. Exact CI/build/browser outcomes are in the validation JSON. One separately executed old `test-timeline-projection-v10.mjs` assertion (pending cast absent) reproduces on unchanged v86 source. Preserve that finding rather than silently claiming an entirely green suite. Local original LFS artwork is incomplete; production build runs in CI with original assets.

The first screenshot attempt and second battle reopen timed out. The final four isolated fresh-page scenarios all passed (workflow 37214289128): 8 desktop/phone previews, 4 confirmations and reloads, zero page errors. All four production builds passed. Five screenshots manually inspected. Do not infer visual approval from runtime tests. Inspect the final validation evidence and any captured images before claiming browser coverage.

## Next

Review the new trio's presentation and make their protection/regen/reaction outcomes clearly readable in game, then move to named tactical AI using the locked kits. New creature art should use the existing exact approved early-anime style reference, preserve original roster designs, and remain reviewable drafts. Do not reopen already-approved Gamae/Seki numerical controls or invent more delivery scaffolding.

SUM-SIM-001 remains BLOCKED by canonical/reference-versus-production mismatch. No balance retuning or cross-contract PASS. The old timeline projection fixture needs a separately scoped reconciliation with current casting rules. Preserve growth, supplies, unlocks, saves, full history, explicit nonhuman size and defense metadata. Do not infer rules from HP, artwork, or names.

The v86 broader workflow 37211722183 finished successfully. The prior handoff is archived exactly as `docs/START_NEXT_CHAT-through-v86.md`; earlier archives remain. Planning evidence is saved as a v87 package in Dawn Village - Game Planning; workbook rows were read but not rewritten.
