# Firestorm damage phase — v164

STAGED, NOT playable. Parent e2dbd5c0385a65dd62efeb5a189d2379867010ea. CJ-001/COM-001 remains runtimeReady:false. No live timeline/menu/creator changes and no new grants.

## Implemented gameplay calculations

src/firestormDamage.js resolves actual HP packets from the committed fusion budget, not mock test damage. It uses one base28/average-output/coordination budget already committed by v162, with separate hit and variance rolls for each eligible committed enemy. It never adds full component damage or pays Chakra/cooldowns again.

Existing shared combat helpers handle area-clone clearing, ordinary Guard, band walls, prepared Substitution, Chakra Guard, personal/shared summon barriers, Dampening, Pain Suppression, target vulnerability/reduction, Wet, positive-hit condition cleanup and KO. Shared wall integrity is spent across targets in committed order, not recreated per enemy. Hidden, moved, fallen or newly allied targets are skipped without replacement.

Each result records hit/miss/substituted/ineligible, actual HP damage, original Wet state and survival for the future riders. No Pull/BurnII/hazard is silently applied. Fire drying follows the existing directHitConditions helper; the original Wet flag is retained so a later rider cannot burn a target merely because this packet just dried it.

Damage-phase receipts preserve results after JSON reload and reject altered commitments. This is separate from the whole-settlement receipt. The damage function deliberately returns damageResolved/ridersPending, NOT ok:true. Passing it alone to v163's atomic consumer rolls back rather than falsely completing the combo. A future composed adapter must finish all legal riders and aftermath before returning ok:true. Exceptions inside that parent transaction roll back HP and the damage-phase receipt together.

## Explicit WORKING choices, not locked source rules

The recipe and canonical damage snapshot remain docs/firestorm-source-v162.json. No workbook values changed. This batch's damage policy uses80% area efficiency, post-synchronization target hit chance clamp(10,95,72 + .25×[committed average Execution − E(target Agility)]), variance.88–1.12 and no critical multiplier beyond1. These are WORKING adapter choices, not authored Firestorm source values. The synchronization75 score is not reused as an automatic target hit. The80% area factor sits inside the earlier working70–85% benchmark; it is not a locked cap.

Current output modifiers average each participant's Damage Up/Down, sealing suppression and weakened factor. Base Control/proficiency multipliers are not applied twice. Effective equipment defaults1; equipment, critical bonuses, elemental matchup revelation, oil amplification and all broad canonical outgoing/accuracy modifier reconciliation remain OPEN. Do not claim this closes the global canonical formula/defense-order audit.

Compatibility order: rounded budget×area×outgoing×target defense×Wet×variance; shared wall; ordinary Guard; Substitution; Chakra Guard/barrier; Dampening; Pain Suppression; HP clamp and condition cleanup. This deliberately reuses current helpers, including their intermediate rounding. Global single-rounding/order reconciliation remains OPEN. Contact-only interception does not apply to this area packet; all summon/puppet/custom reaction adapters still require integration audit.

## Invocation and saving

resolveFirestormDamage mutates ONLY a caller-owned detached draft. Never call it on the live save directly: a thrown random source can leave that draft partially changed. Compose it within applyFirestormSettlement for atomic rollback. The caller supplies a replayable random source; no global RNG is used here. Persisted random-tape generation/storage remains unfinished. A damage receipt alone is not proof of a complete combo or proof that its pending riders were persisted.

## Verification / retained scope

20 new focused tests cover one-budget damage, target hit/miss, Guard, Substitution, area clones, Wet, stacked absorption, shared Earth/Water wall depletion, fully absorbed hits, Pain Suppression, illegal targets, KO, reload replay, malformed commitments, refusing premature finalization, parent rollback and participant output penalties. Full selected-suite results are in the current handoff/package report.

No local full build or fresh live campaign test; no bypass of Create new assignment rejection. Existing three selected baseline failures, four older v89/v10 failures, Actions startup failures and adult intro-age bug remain.

NEXT: Pull with deterministic movement-hazard RNG, source-defined BurnII tier behavior, one-turn fire zone and legal60% failure components. Compose all phases with atomic receipts; then wire timeline/casting/spending/interruption, persisted randomness, earned learning/drill, queue UI and AI risk handling. All earlier creator/environmental/canonical work remains; verify five-step desktop/mobile creator only after content, then present multiple UI concepts for approval before redesign.
