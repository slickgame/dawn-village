# Summon actor integration v75

This batch extends the green v74 persistence/autobattle foundation into the production combat state without inventing mechanics the current engine cannot yet represent.

## Implemented
- Called named summons become real allied combatants with authored HP, Chakra, raw stats, contract/rank/size metadata, independent targetability and their own timeline entry.
- Size tempo participates in the live gauge through \`summonTempoMult\`: Small ×0.85, Medium ×0.70, Large ×0.55, Giant ×0.40.
- \`playerCallSummon\` spends the summoner's real Chakra and main action and respects mission availability, once-per-mission, space and same-turn rules.
- \`playerDismissSummon\` is free on the summoner's turn, removes the actor from the live timeline and stores exact HP/Chakra/cooldowns/statuses/flags for later paid re-call.
- Live summon actor state is synchronized into combat telemetry before mission settlement.
- Enemy targeting sees summons as ordinary living opposing actors.
- Legacy/non-summoning battles retain their previous shape.

## Temporary action
The production Front/Mid/Back formation substrate is not shipped yet, while many approved summon moves require Reach, Pull/Push, band barriers or formation shifts. v75 therefore does not fake named move kits.

A called summon temporarily receives **Hold Position**, a self-Guard action with no Chakra restoration. It exists only so actor turns can resolve while call/dismiss/persistence plumbing is tested.

## Access boundary
No creator/campaign unlock is added. Choosing Summoning still establishes a contract only. Actor APIs require explicit \`knownSummonIds\`, exactly as v74 did.

## Validation
\`scripts/test-summoning-actors.mjs\` covers real actor creation/cost, enemy targetability, live tempo, non-restorative Hold Position, free dismiss, same-turn recall block, later paid exact restoration, telemetry synchronization, 0-HP mission lockout and unchanged legacy battles.

The existing P-01–P-16 suite remains in CI.

## Next
After green v75 CI, implement the approved formation substrate before migrating named summon move kits. Then add moves in rank/family batches and execute the locked SUM-SIM suite.

PR #38 remains **draft and unmerged**.
