# C-rank live command integration — v80 (staged)

## Verified result

Gameplay source `0510c2655b806ace0a891bd67d37c0fc09a9a428`; expanded tested source `e7391982cc7b8e154574ad1d16bc82fbe2ad799c`. GitHub Actions workflow **37148600252**, job **111277550881**, completed with **125 pass / 0 fail / 0 skipped / 0 cancelled**. Full observed TAP evidence and scope are summarized in [summon-validation-v80.json](summon-validation-v80.json). The initial 118-test run 37148320528 also passed before the seven checkpoint/defense/enemy-path tests were added.

This is a PASS for four staged production combat commands and their tested boundaries, not complete C-rank kits, a balance PASS or visual approval.

## Live moves

Gamae has Rescue Tongue (one willing conscious other ally, one band toward Back, zero Chakra/recovery, shared one-turn Tongue Pull cooldown) and Tongue Lash (Power 7 / Accuracy 82, ranged, no rider).

Seki has Venom Fang (Power 8 / Accuracy 86, Contact, zero Chakra, one-turn cooldown, 55% base Poison I for three recipient turns) and Coiling Advance (two Chakra once, at most one forward band, zero formation recovery, then Power 6 / Accuracy 84 against the first legal frontmost enemy if Front is reached). Its preview identifies the follow-up target. Back to Mid is movement only. The continuation uses normal attack/Clone/Guard/Substitution handling, not a second command or turn.

Hold Position is intentionally retained as a no-Chakra-recovery fallback while the kits are incomplete. Yura/Roku/Rinbo and higher ranks remain unchanged.

## Explicit gates — no invented combat math

Tongue Pull, Tongue Snare and Constricting Coil appear disabled. The approved planning specifies their base application values and effects, but the v79 foundation intentionally requires an external final delivery/resistance result and independent Bind strength. A locked final forced-movement/Bind profile was not supplied by the reviewed Summoning Rebuild/Scaling Rules sources. This batch does not substitute an invented coefficient, reuse application chance as Bind strength, or pretend that a base chance is already the resolved contest.

These three controls cannot be forced through the public command API. Their previously tested v79 transitions remain available to a future properly authored adapter. No global resistance or canonical formula decision is made here.

## Integration boundary

The previous `combatBase.js`, `combatTimeline.js` and `summoning.js` source blobs are preserved byte-for-byte as `combatBaseCore.js`, `combatTimelineCore.js` and `summoningCore.js`. The original public paths now provide small C-command adapters, delegating all unrelated behavior and all turn/cast/gauge finalization to those cores. `summonCCommands.js` owns staged metadata, target projections and placeholder-kit upgrades.

No new actor is unlocked. Existing placeholder metadata can upgrade on use without resetting HP, Chakra, conditions, cooldowns, gauge, summon flags or formation. Paid dismissal/re-call still uses the unchanged summon domain.

## Validation scope

The suite includes 25 public runtime tests, seven added checkpoint/defense/enemy-path tests, 43 retained control-state tests, six production compatibility tests and 44 retained summon/formation tests. It verifies real actor calls, previews and execution; invalid-recipient rejection before commitment; Back/Mid advance distinction; exactly-once condition and gauge counters; shared cooldowns; paid misses; Clone, Guard and Substitution; Poison; legacy placeholders; and paid dismissal/re-call persistence.

The real `saveCombatCheckpoint` / `loadCombatCheckpoint` APIs round-trip after all four commands with memory-backed storage and preserve the serialized battle, telemetry, resources, cooldowns, gauge and next actor. Cross-campaign identity protection is checked. Actual enemy timeline fixtures validate Rescue Tongue on its own ally and Coiling Advance's one payment/finish. These fixtures verify execution parity, not named-summon AI quality.

The dedicated workflow retains TAP in logs/summary without Actions artifact quota or PR-comment dependencies. Local validation was syntax-only; full local repository execution is not claimed. New browser targeting, animation and screenshot review are **not yet completed**, and no full visual-workflow success is claimed here.

## Unchanged and next

Keep PR #38 draft and unmerged. Summon resources, call costs, raw attributes, ordinary damage formulas, creation access, original art and growth rules remain unchanged. SUM-SIM-001 remains BLOCKED by the historical/canonical-versus-production fixture mismatch; do not tune numbers to force agreement.

Next: author/confirm the missing final forced-movement/Bind contest and strength profile, integrate hostile delivery safely, and complete actual-game target/confirmation/animation and reload visual validation. Only then retire the staged Hold fallback. Named-summon AI and other C-rank kits remain separate work.
