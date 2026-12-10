# Dawn Village — continue from validated v83 normal physical controls

Repository `slickgame/dawn-village` · branch `feature/mission-routes-v33` · PR #38 **draft and unmerged**. Read the latest remote head before changing files; preserve concurrent work and the full repository tree.

## Completed and approved

**The user approved the full v82 physical Pull/Bind profile with “good. continue.” Do not ask for approval again.** Implementation source `bdfdb5943ab9ff3bcf775b19e57fdbc1f17a2009` enables Tongue Pull, Tongue Snare and Constricting Coil through normal public combat commands, without caller-provided test callbacks.

Read `docs/summon-physical-control-v83.md`, `docs/summon-validation-v83.json`, `src/summonPhysicalControl.js`, `src/summonCCommands.js`, `src/combatBase.js` and `scripts/test-summon-physical-control.mjs`.

Focused workflow `37166400981`, job `111330079712`: **187 passed / 0 failed / 0 skipped / 0 cancelled**. This includes 35 new normal-profile/public-command checks and 152 retained checks; obsolete pre-approval gate assertions were adapted, not skipped. The source-preservation test verifies only the two intended enemy-control changes in `combatTimelineCore.js` differ from the previous core (apart from terminal newline representation).

The approved pressure/resistance/size/Adhesive convention and independent Bind strength are now runtime code. Normal previews match the agreed examples. Enemy resolution keeps allied interceptors present. Successful and resisted attempts pay once and finish one main action. Real checkpoints after all three controls and paid later recall preserve state. Existing v80 Rescue Tongue, Tongue Lash, Venom Fang and Coiling Advance are unchanged.

## Immediate next work: actual-game interface review

Review Gamae/Seki targeting, confirmation, application versus damage wording, Pull/Delay/Bind feedback, animation and reload at desktop/tablet/phone sizes. The accurate preview data exists, but this batch did not inspect new screenshots or animate these controls in a browser. **Hold Position remains a no-Chakra-recovery fallback pending that review.** Retire it only after the complete presentation is safe.

Do not repeat the numerical proposal or build another general delivery adapter. Do not equate successful API tests with browser approval. Broader workflow `37166400983` passed original-art, production-build, focused gameplay and summon-foundation stages at inspection; browser jobs were still in progress, so check its final status separately. No complete broader-workflow success was claimed.

The runtime requires explicit size for nonhuman actors and explicit control eligibility for active Protect/barrier metadata; unclassified inputs reject before commitment. Review remaining authored encounter metadata as needed, without guessing sizes from HP/name/art. Known ordinary human factories default to approved Medium size. Explicit control-aware defenses are implemented, not entire Yura/Roku/Rinbo kits.

Full named tactical AI remains separate. Enemy tests use deterministic availability to verify the ordinary timeline and recipient rules, not completed personality/strategy behavior. Yura/Roku/Rinbo follow as compatible mechanic batches after presentation validation.

## Planning already synchronized

Workbook: https://docs.google.com/spreadsheets/d/1GGhfbDhGUc7GDM_yEaE5FJYZsGfOtkZhPOpxJilsWe0/edit

Summoning Rebuild `A666:F689` records the approved profile; its numerical contents and original proposal link are preserved. Battle Simulations `A167:N167` remains the historical v82 numerical entry with approval status updated. New `A168:N168` contains `RUN-V83-APPROVED-PHYSICAL-CONTROL` and the 187-test runtime evidence. Every written range was read back with formatting/validation metadata. Do not duplicate these records. No Google-rendered screenshot check was claimed.

## Separate balance gate and preserved history

SUM-SIM-001 remains **BLOCKED** by the historical/canonical-versus-production formula/reference mismatch. Do not retune summons or arbitrary encounter numbers to force the old baseline. Canonical formula alignment or an explicitly approved replacement shell is needed for cross-contract interpretation.

Preserve summon stats/resources/call costs, ordinary hit/damage formulas, sealing rules, growth, unlocks, paid supplies, existing saves and original artwork. The complete previous handoff is archived byte-for-byte as `docs/START_NEXT_CHAT-through-v82.md`, original blob `d3bf4da91bea322bb35cdd466d046f618482133d`. Earlier archives and `CONTINUE_VISUAL_REVIEW.md` retain history. No merge is authorized.
