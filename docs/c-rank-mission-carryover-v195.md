# C-rank missions and supply carryover

The Mission Board shows its available generated C-rank contracts in All and under C Rank. The existing D-rank contracts are still accessible through D Rank. Contracts come from the saved board for the current day, and the C Rank view shows an empty state when no C-rank contract is posted. The three rank controls fit across a 320 CSS pixel touch viewport.

Generic missions record the shared inventory at departure and carry the current inventory across encounters. Filing applies the net change to the current village stock. A used item stays spent, a recovered item is credited once, and a quest reward claimed in the village during the route stays credited. Older active missions with saved item counts use those counts for the items they recorded.

## Replay

The Tsukino Market rescue starts with a reproducible generated Mission Board, a standard Genin squad, and a Fire Jōnin who chose Ember Shot in the creator. It enters through the C Rank filter and follows two contacts of three opponents each. The replay checks HP, Chakra, projectile counts, and shared items from the first encounter into the second. After a combat checkpoint reload and two victories, it verifies one 1,950 ryō payout, +3 reputation, and +0.5 Strength for each Genin. It reopens the filed report after another reload and checks the wallet, reputation, and inventory again.

With `playwright-core` and `@sparticuz/chromium` installed, run `DAWN_SPARTICUZ_CHROMIUM=1 DAWN_HOSTED_BUILD_TRANSPORT=1 node scripts/visual-review/mobile-c-rank.mjs`. Set `DAWN_PLAYTEST_URL` to use a local build. Use `DAWN_MOBILE_WIDTH` and `DAWN_MOBILE_HEIGHT` to set the viewport.

The campaign tests run with `node --test $(cat v190-test-manifest.txt) scripts/test-generic-mission-inventory-v195.mjs`. Physical phone checks remain pending.
