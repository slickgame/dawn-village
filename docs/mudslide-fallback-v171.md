# Mudslide ordinary failure adapter — v171

Parent dd307ce3ca2cb1460eea9a9c44ef6d91f00f2694. Branch feature/mission-routes-v33; PR #38 remains DRAFT and UNMERGED. No merge or force-push.

## Implemented

Failed staged Mudslide Shift now defaults to a real ordinary Ground Shift adapter. It reuses shiftGround rather than approximating its damage or moving targets directly: ordinary Power8 output, one-step movement, separate resistance, Substitution, anchors, blocked boundaries and movement hazards. It uses the paid transaction's saved random tape. There is no second chakra/cooldown payment and no turn advancement inside settlement.

Only the matching active wet field in the committed band is consumed. Other fields, changed ownership/geometry and expired fields are preserved. One whole band is the existing working field granularity, not a newly locked global terrain rule. Invalid ground, airborne/incapacitated caster or a missing/locked learned component fizzles the already-paid component without transforming terrain. Loss of the Water teammate alone does not prevent ordinary Ground Shift.

This is still STAGED, NOT PLAYABLE. runtimeReady remains false; no live command or automatic recipe grant was added. Thunder Current still requires its production ordinary Chain Arc adapter. Explicit injected test adapters remain transaction-boundary tests, not evidence of live gameplay.

## Verification

Ten new tests cover actual ordinary effect parity, one payment, no enhanced Slow/Bind, touched-field preservation, unavailable caster/ground, Substitution, blocked movement, hazards and deterministic JSON replay. The existing24 staged follow-up tests also pass.

Full selected suite:1420 tests,1417 pass,3 unchanged failures (enemy-support invalid snapshot, Low Feint longer penalty, Kunai Feint longer debuff). v170 exact-commit Vercel succeeded; check v171 separately. No local full JSX build or fresh live campaign was performed. The earlier Create new assignment save-overwrite rejection remains binding. Four older v89/v10 failures, unrelated Actions startup failures and adult intro-age bug remain tracked.

Recorded source: docs/elemental-source-v167.json. Workbook was not re-read or modified in this batch. Existing ordinary working output/resistance values are reused; no global canonical audit completion is claimed.

## What comes next

1. Production ordinary Chain Arc fallback with saved RNG and full reaction/resource semantics; finish success reaction/output parity for both terrain follow-ups.
2. Connect paid casting, interruption/cancellation, saved settlement and turn timing; earned battlefield/drill learning; explicit terrain/ally-risk/queue controls and actual player/AI tests.
3. Complete Shrapnel Cyclone and Scalding Veil, including real ammunition/water overlap, full source effects and failures, saved state, learning/drills and queue controls.

All four recipes remain unfinished end-to-end. No scope or completion count was dropped. Preserve every prior checklist integration: alternative prerequisite/mentor/battlefield routes, cover/environment/weather/collateral, canonical profiles, Medical/Puppetry/Sensory/Sealing, summons, gear/economy and Genin work. Core30/30 and summons20/20 are not all creator content.

After full content completion: safely verify the five-step creator on desktop/mobile, then present multiple UI concept images for approval BEFORE redesign. Preserve approved art/LFS,14TP/max7 paid,D1/C2/B3/A5,no startingS,numeric signs,scrolling,no Leadership,adultGenin18+; the six disputed weapon families remain UNCONFIRMED.
