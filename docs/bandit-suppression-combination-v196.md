# C-rank Bandit Suppression and combination timing

When the pair, lane, and targets are ready, the Paired Fusion queue shows whether the partner is projected to act before the primer's next turn. Enemy actions and interruptions can still change the outcome. After priming, Now/Next displays the completion or expiry cue when that turn is in view. Full Order marks the first eligible partner turn and the primer's first expiry turn.

## Campaign replay

The seeded Tsukino Market Bandit Suppression campaign uses Mika's Cutting Gale and Liora Senn's Kunai Fan. The pair starts with Shrapnel Cyclone learned through the existing training flow. The replay starts at the Mission Board and goes through the Bandit Leader encounter. The completed fusion hits three enemies. The pair goes from 25 to 27 Drill at encounter settlement, and the filed victory pays 1,050 ryō once. Both receipts survive a reload.

With `playwright-core` and `@sparticuz/chromium` installed, run `DAWN_SPARTICUZ_CHROMIUM=1 DAWN_HOSTED_BUILD_TRANSPORT=1 node scripts/visual-review/mobile-bandit-suppression.mjs`. Set `DAWN_PLAYTEST_URL` for a local build or `DAWN_MOBILE_WIDTH` and `DAWN_MOBILE_HEIGHT` for a specific viewport.

The regression suite runs with `node --test $(cat v190-test-manifest.txt) scripts/test-generic-mission-inventory-v195.mjs scripts/test-combination-timeline-v196.mjs`.

Next, reproduce a late or interrupted handoff in the campaign and verify the notification, held resources, and Drill settlement. Tests on physical iPhone and Android hardware remain pending.
