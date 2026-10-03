# Dawn Village — continue from validated v81 hostile-control delivery

Repository `slickgame/dawn-village` · branch `feature/mission-routes-v33` · PR #38 **draft and unmerged**. Read the current remote head and preserve concurrent work and the complete repository tree.

## Latest completed work

Source `6cf1bd79a0907318c5551805eda8f37246bd8286` adds an explicit authored/test delivery path for Tongue Pull, Tongue Snare and Constricting Coil. Read `docs/summon-hostile-delivery-v81.md`, `docs/summon-validation-v81.json`, `src/summonHostileCommands.js` and `scripts/test-summon-hostile-commands.mjs`.

Focused GitHub Actions run `37151975946`, job `111287543385`, completed successfully with **152 passed / 0 failed / 0 skipped / 0 cancelled**: 27 new delivery tests plus all 125 retained checks. The retained foundation workflow `37151976027` also completed successfully. The broader visual workflow `37151975985` is separate; no new screenshot review or full visual-workflow approval is claimed.

`previewAuthoredSummonControl` and `playerActAuthoredSummonControl` require an explicit profile ID and a pure contest resolver. The bridge applies legal targeting/advance, recipient-specific contests, existing Clone/disguise behavior, explicit Protect/barrier adapter boundaries, exactly one payment and production turn finalization, and serializable result metadata. The single-action resolver is side-symmetric; this does not implement named enemy/allied summon AI.

## Important release boundary

**Normal Tongue Pull, Tongue Snare and Constricting Coil commands remain disabled.** No numerical resistance profile or independent Bind-strength formula was approved or installed. `TEST-ONLY-v81` probabilities and strength are test fixtures, not canonical balance. Do not remove the gates just because these tests pass.

The four v80 live commands remain unchanged: Gamae Rescue Tongue/Tongue Lash and Seki Venom Fang/Coiling Advance. Hold Position remains the no-Chakra-recovery fallback. Summon stats, call costs, ordinary combat formulas, unlocks and artwork remain unchanged.

## Immediate next work — make the design decision, not another adapter

The missing work is now an explicitly labeled numerical design proposal for physical Pull/Bind: attacking pressure, defending resistance, any size adjustment and independent Bind strength. Ground it in the current planning rules, distinguish new proposed coefficients from locked values, and obtain approval before promoting the normal commands. Preserve Pull 75, Snare 70, Coil 80 (+10 against the actual Poisoned recipient), costs, duration and cooldowns.

Drive Scaling Rules row 144 defines a **Fuinjutsu** restraint-resistance profile; it has not been approved as the physical-summon profile. Do not relabel it silently. Once the physical profile is approved, connect it through the existing bridge, define the actual Protect/barrier policy, and test ordinary command previews, enemy decisions, targeting, confirmation, animation and desktop/mobile reload before retiring Hold. Do not repeat v78 evidence transport or build another general delivery layer.

Yura's regeneration/barrier kit and Roku/Rinbo's protection/reaction kits remain later compatible batches. The new Protect/barrier callbacks are integration boundaries, not those kits.

## Separate SUM-SIM gate

SUM-SIM-001 remains **BLOCKED** by the historical/canonical-versus-production formula/fixture mismatch. The normalized v78 no-summon baseline was 84.6% Genin incapacitation versus historical T-SIM-002's 10.6%; the five contract shards were gated off. Do not retune summons or arbitrary encounter numbers to force a match. Canonical formula alignment or an explicitly approved replacement shell is required for cross-contract balance interpretation.

## Planning and preserved history

Planning workbook: [02 - Jutsu & Moves Database](https://docs.google.com/spreadsheets/d/1GGhfbDhGUc7GDM_yEaE5FJYZsGfOtkZhPOpxJilsWe0/edit). Relevant tabs: Battle Simulations, Summoning Rebuild, Formation Integration, Status Effects and Scaling Rules. v80 is recorded at Battle Simulations row 165; record v81 separately with its explicit test-entry scope.

The entire preceding handoff is preserved byte-for-byte in `docs/START_NEXT_CHAT-through-v80.md` (source blob `262ea33abc73dfaca5f430d231aa72f641b61da6`). Earlier handoffs and `docs/CONTINUE_VISUAL_REVIEW.md` retain historical context. Preserve saves, known techniques, paid supplies, growth caps, retired outcomes, approved art and PR draft status. No merge without authorization.
