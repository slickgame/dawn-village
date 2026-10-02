# Summon persistence foundation v74

This batch implements the approved contracted-animal **SUMMON-UNIT persistence/autobattle domain** from the Drive Jutsu & Moves Database. It intentionally does **not** add targetable summon actors, call buttons, production summon move commands, or free creation unlocks yet.

## Scope

- Adds the 26 approved named summons as authored resource/stat records.
- Adds per-named mission HP/Chakra/availability, once-per-mission state, same-encounter suspended state, call gating, dismiss/re-call, mission reset helpers, summoner-KO final-action state, and Balanced auto-call/auto-dismiss decisions.
- Keeps summon HP/Chakra authored rather than deriving those pools from the current player/NPC Vitality/Chakra formulas.
- Extends mission resource hydration/settlement **only when explicit named summon IDs are known**.
- Extends combat telemetry conditionally so an existing non-summoning battle/report retains its previous shape.
- Relies on the existing combat-checkpoint serializer for active/dismissed state parity.

## Compatibility boundary

Choosing the Summoning specialty or an established contract still grants **no named summon technique for free**. The current creator stores the contract species, but production access to named summon techniques is not exposed yet. This batch recognizes explicit IDs only from:

- `jonin.summoning.knownSummonIds`
- `jonin.knownSummonIds`
- `jonin.summonContract.knownSummonIds`

If none exist, mission resources and combat state remain unchanged.

## P-series executable coverage

`scripts/test-summoning-persistence.mjs` maps the locked Drive specification into executable checks:

- P-01 auto-call default off
- P-02 cleanup gate
- P-03 normal 35% owner-Chakra floor
- P-04 emergency override
- P-05 healthy lower-rank specialist vs depleted higher-rank summon
- P-06 exact dismiss/re-call state + full re-call cost + same-turn block
- P-07 off-field timer/status/flag freeze
- P-08 encounter-end cleanup with mission HP/Chakra persistence
- P-09 no generic off-field recovery
- P-10 0-HP mission lockout
- P-11 normal mission-end reset
- P-12 active summon checkpoint parity
- P-13 dismissed summon checkpoint parity
- P-14 Daigoro once-per-mission persistence
- P-15 summoner-KO final action/return state
- P-16 player/NPC parity

The file also checks the 26-entry catalogue and low-HP auto-dismiss guard.

## Validation status

Standalone module/tests passed **18/18** under Node, and full workflow **37039467125** passed all five jobs on commit `88babbacac91042a6ac8af8124d921affdebe111`, including focused gameplay checks, original-art integrity, production build, combat regressions, field/supply regressions, overlook hub and Jōnin creator validation. The Drive P-01–P-16 result is therefore PASS for the v74 domain layer. These tests still predate targetable summon actors, so v75 re-runs persistence coverage against the actor bridge.

## Next after green persistence tests

1. Add actual targetable summon combatants/call actions and authored move lists.
2. Re-run P-01–P-16 against the real battle actor implementation.
3. Execute the locked `SUM-SIM-001`–`SUM-SIM-022` cross-contract simulations.
4. Use the Drive evaluation rubric: fix HARD FAIL/AI issues before numeric balance tuning.
5. Keep Sage paths deferred until persistence and cross-contract balance evidence are stable.

PR #38 stays **draft and unmerged**.
