# Paired fusion expiry and interruption

When a paired fusion ends before release, the combat dock shows the reason, the setup cost already paid, and the release resources still available. A late partner produces an expiry notice. An impact produces an interruption notice. The Battle Log records the specific reason. The latest allied outcome and its dismissal come from the battle checkpoint.

## Campaign verification

The C-rank Bandit Suppression replays use learned Shrapnel Cyclone pairs and the normal Mission Board and combat controls. The late handoff survives reload while primed and then expires when the primer acts first. The other handoff is interrupted by an enemy attack. Both preserve the primer’s paid Chakra and leave the partner’s Chakra and Kunai available. The battles and filed reports award zero Drill for these ended attempts.

With `playwright-core` and `@sparticuz/chromium` installed, run `DAWN_SPARTICUZ_CHROMIUM=1 DAWN_HOSTED_BUILD_TRANSPORT=1 node scripts/visual-review/mobile-fusion-cancellation.mjs` for the late handoff. Set `DAWN_FUSION_SCENARIO=hostile` for the interrupted handoff or `DAWN_PLAYTEST_URL` for a local build.

The regression suite runs with `node --test $(cat v190-test-manifest.txt) scripts/test-generic-mission-inventory-v195.mjs scripts/test-combination-timeline-v196.mjs scripts/test-queued-fusion-outcomes-v197.mjs`.

Next, protect ordinary combat growth and encounter counts from stale completion reports. Then verify the costs, feedback, and Drill for a combination that actually releases reduced effects. Physical phone checks remain pending.
