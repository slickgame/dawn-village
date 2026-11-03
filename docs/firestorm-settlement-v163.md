# Firestorm settlement safety — v163

Status: STAGED, NOT playable. Parent635f2d493d8a9c53a53ea7781ea711db2cb655ba. No live combat menu, timeline or creator changes. CJ-001/COM-001 remains OPEN and runtimeReady:false. No new learned moves/recipes or completion-count increases.

## Implemented

The new firestormSettlement.js applies a committed outcome through one synchronous effect adapter on a detached draft. Effects and a durable receipt return together; saving that returned state atomically prevents replay after reload. The receipt fingerprints the original settlement. Reapplication returns the same state without invoking effects; editing a previously applied settlement is rejected.

The consumer requires exactly one closed reservation and matching settlement, correct success/failure routing, committed geometry, paid participant component identities, no duplicate components, no full component damage alongside fusion, and no fusion BurnII fallback. Cancellation now retains committed target IDs/band/boundary; v162 cancellation descriptors lacked these fields.

Missing adapters leave effects pending. Resolver exceptions, exhausted/invalid random tapes, unsuccessful or asynchronous results, invalid HP, transaction record changes or extra Chakra/cooldown changes roll back to the original input. A supplied finite [0,1) random tape makes retries reproducible; adapters must use its roll callback. The draft and settlement are detached from caller state.

## Important limits / integration contract

This is a transaction boundary, not the damage implementation. Tests use explicit fake effect adapters; no production fusion damage, Pull, BurnII, hazard or reduced component resolver is provided. Do NOT present the mock test damage as gameplay values. The callback is trusted application code, not a sandbox. It must be synchronous, avoid external side effects and global randomness, and mutate only the supplied draft. JavaScript cannot roll back external writes; asynchronous consumers are unsupported.

Persist ONLY the successful returned state (effects plus receipt), never intermediate callback state. The caller must persist the random tape before attempting an outcome if crash/retry randomness must remain identical. This batch does not add a save-storage transaction or generate/persist tapes. Pre-effect reload with a different supplied tape can otherwise reroll. Receipt fingerprints use JSON serialization of supported save state, not cryptographic authentication.

Current resource guard preserves all combatant Chakra/cooldowns and combatant ordering. A future resolver that legitimately removes combatants, drains Chakra or changes cooldowns requires an explicitly audited extension; it must not bypass the guard. All target legality, defense/area efficiency, status resistance, KO ordering, movement hazards and effect receipts inside child systems still belong to the actual effect adapters.

Older v162 cancellation payloads without geometry are deliberately rejected, not assigned new targets. A migration may recover geometry from a verified matching reservation, but no automatic migration is included here.

Rules remain those in firestorm-source-v162.json and firestorm-reservation-v162.md; this batch introduces no source balance changes. Transaction policies are WORKING implementation decisions, not new locked rules. No planning workbook values were edited.

## Verification

15 new consumer tests plus2 actual reservation-to-consumer integration tests cover atomic commit/replay, failed/cancelled routing, missing adapter, rollback, deterministic tape retries, duplicate/mismatched records, altered receipts, geometry, unpaid components and protected resources. Together with20 prior reservation tests:37 focused checks. The complete selected-suite results are recorded in the current handoff and package report.

No local full build or fresh live campaign claim. Prior Create new assignment save-overwrite rejection remains binding. Three selected baseline failures, four older v89/v10 failures, Actions startup failures and adult intro-age bug remain tracked.

NEXT: implement real fusion and reduced-component effect adapters with canonical damage/defenses/area efficiency, Pull/BurnII/hazard, then integrate ordinary spending/turn/casting/interruption and persisted random tapes. Add earned pair learning/drill, queue controls and AI risk handling. Keep runtime disabled until those are tested. Retain ALL previous creator/environmental/canonical integrations, then safe five-step creator verification and multiple UI concepts for approval before redesign.
