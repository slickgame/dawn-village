# C-rank live command integration — v80 (staged)

This batch connects four fully specified Gamae/Seki moves to the production combat API. It is not a completed C-rank roster or a balance PASS.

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

## Validation

`test-summon-c-runtime.mjs` covers public timeline previews and execution, actual actor calls, invalid-recipient rejection before commitment, Back/Mid advance distinction, exactly-once own-turn and gauge counters, shared cooldowns, paid miss, Clone/Guard, Poison, legacy placeholders and paid dismiss/re-call persistence. The dedicated workflow runs this alongside all retained v74–v79 summon/formation/control checks and retains TAP in logs/summary without requiring Actions artifact quota or PR-comment permissions.

Execution results must be recorded after the workflow completes. The code has syntax checks locally; no full local repository test or new screenshot review is claimed at authoring time.

## Unchanged and next

Keep PR #38 draft and unmerged. Do not alter summon resources, call costs, raw attributes, ordinary damage formulas, creation access, saves, original art or growth rules. SUM-SIM-001 remains BLOCKED by the historical/canonical-versus-production fixture mismatch; do not tune numbers to force agreement.

Next: author/confirm the missing final forced-movement/Bind contest and strength profile, integrate hostile delivery safely, and complete actual-game target/confirmation/animation and checkpoint visual validation. Only then retire the staged Hold fallback. Named-summon AI and other C-rank kits remain separate work.
