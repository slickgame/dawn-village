# Encounter settlement and reduced releases

Before applying growth, resources, or campaign results, combat checks the mission, encounter, and encounter kind against the active encounter in the saved campaign. A stale battle also needs a matching active encounter to write a checkpoint. The completed battle clears its own checkpoint when the result is accepted.

The combat dock and Battle Log describe why a synchronized release failed and which reduced effects resolved. The dock shows actual Chakra and Kunai spending, including unspent release resources when a component drops out. The notice and its dismissal use the saved battle. A partial steam zone reports its lane.

## Verification

The two-tab Lantern Road Patrol replay starts from a near-victory checkpoint with separate report IDs. After the first tab wins, the test stages the next contact from the saved campaign. The stale tab's Guard and victory leave the campaign and the next checkpoint intact. Growth and encounter count stay at one.

The C-rank Bandit Suppression replay forces a reproducible synchronization miss at Tsukino Market, then reloads before and after release. Cutting Gale and Kunai Fan release at reduced strength. The receipt records 13 Chakra and three Kunai spent, and the reduced combination leaves the pair’s Drill at 25 through mission filing.

The same primed battle also exposes a balance gap. With identical effect rolls and a successful synchronization roll, Shrapnel Cyclone dealt 19 HP to each of three enemies and 5 HP to each of two exposed allies. With the failed synchronization roll, the two separate reduced attacks dealt 56 HP to each enemy, with no ally damage. Next, compare and tune the damage budget across one to three enemies and account for Defense Down and ally exposure.

With `playwright-core` and `@sparticuz/chromium` installed, run `DAWN_SPARTICUZ_CHROMIUM=1 DAWN_HOSTED_BUILD_TRANSPORT=1 node scripts/visual-review/mobile-fusion-reduced.mjs`. Set `DAWN_PLAYTEST_URL` for a local build.

For the two-tab replay, run `DAWN_SPARTICUZ_CHROMIUM=1 DAWN_HOSTED_BUILD_TRANSPORT=1 node scripts/visual-review/stale-tabs-proof.mjs`. Set `DAWN_STALE_URL` for a local build. Physical phone checks remain pending.

The regression suite runs with `node --test $(cat v190-test-manifest.txt) scripts/test-generic-mission-inventory-v195.mjs scripts/test-combination-timeline-v196.mjs scripts/test-queued-fusion-outcomes-v197.mjs scripts/test-queued-fusion-reduced-v198.mjs scripts/test-stale-combat-settlement-v198.mjs`.
