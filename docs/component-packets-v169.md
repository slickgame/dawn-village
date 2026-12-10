# Component damage and preview migration — v169

Parent9ae8d4264d04d3dc6fe3d954c0b58c4562b48d55. Branch feature/mission-routes-v33. PR #38 DRAFT/UNMERGED; no merge/force-push.
This completes the bounded shared-defense migration for the four ordinary attacking combo components, NOT the four combo recipes or a global canonical combat rewrite.

## Implemented together
Chain Arc, Cutting Gale, Flame Arc and Kunai Fan now use resolveElementalPacket for live direct-hit defense and read-only damage previews. The ordinary resolver still owns hit/critical checks, clones/deflection, target order, cooldown/payment/ammunition, HP mutation, reveal/interruption and on-hit riders.
The shared helper has applyHP:false for that caller: it consumes defenses on the detached combat draft, but leaves HP and direct-hit condition cleanup to the ordinary resolver. This avoids double HP loss, double Wet consumption and duplicate hit riders. Existing Firestorm/Ground Shift callers retain the default complete packet behavior.
Migrated paths use barrier-first interception, Guard ×.70, physical-only Defense Up I, fractional barrier wear, medical mitigation and final HP rounding. Critical/outgoing bonuses are part of the incoming budget, not multiplied again after defense. Existing Puppet shelter routing remains downstream and receives one post-defense amount.
Flame Arc now uses authored rain/wind/standing-water intensity in both preview and live resolution. Existing Wet snapshots still prevent Burn after Fire consumes Wet. Kunai Fan retains one divided Power16 budget and one three-Kunai payment, not a fresh full budget per target.
Non-migrated attacks continue through their existing resolver branch. No new techniques or recipes are granted to saved characters.

## Verification
31 new checks pass: all four component preview/live comparisons;30% Guard; full personal/shared barrier behavior; Substitution; one resource payment; JSON serialization and preview immutability; medical charges; critical ×1.5 once; physical-only Defense Up; weather and Wet/Burn; bounded three-target Kunai budget.
Existing49 Lightning/Wind/Fire/terrain checks pass, including target eligibility, chain interruption, paid delayed casts and save/reload. Full selected suite:1386 tests/1383 pass/3 unchanged failures (enemy-support invalid snapshot, Low Feint longer penalty, Kunai Feint longer debuff).
v168 exact-commit Vercel succeeded. Check v169 separately. No new local full JSX build or live campaign. Prior Create new assignment save-overwrite rejection remains binding. Four older v89/v10 failures, Actions startup failures and adult intro-age bug remain.

## Locked rules versus retained working implementation
The v167 recorded source calibration supplies barrier-first, Guard .70, physical Defense Up I and spillover-floor rules; workbook was not re-read or changed this turn.
Existing ordinary component base output, accuracy, critical eligibility, elemental matchup, target limits and special defense/ward bridges remain their authored runtime values. This release does not claim a global canonical output/accuracy/gear/Resolve audit is finished.
Previews are noncritical landing ranges; they do not promise a hit. Existing deflection uncertainty remains visible. Read-only previews clone defense state and do not spend actual pools or medical charges.

## What is after
The specific Chain Arc/Cutting Gale/Flame Arc/Kunai Fan damage-and-preview migration requested after v168 is implemented. Do not repeat it as an unstarted prerequisite.
ALL FOUR RECIPES ARE STILL UNFINISHED: CJ-002 Thunder Current, CJ-003 Shrapnel Cyclone, CJ-004 Mudslide Shift, CJ-005 Scalding Veil. No placeholder recipe or completion count was added.
Implement them as the coordinated milestone requested by the user, with full source effects and legal failures, paid component timing/holds, terrain provenance and transformation, fixed saved random outcomes, interruption/deadlines, atomic once-only receipts, earned learning/drills, queue controls and AI/ally risk tests.
- Thunder: existing paid Slick Ground + Chain Arc; intersection and friendly conductive risk; Power26 retention100/85/70/55, Slow/Delay; ordinary Chain Arc failure; do not charge Water setup twice.
- Shrapnel: Kunai Fan + Cutting Gale; actual ammo, shared Power34 fusion budget, Defense Down; legal65% component failure and no full component double damage.
- Mudslide: existing wet ground + Ground Shift; transform rather than duplicate, incidental Power10,1–2 steps, SlowII/strong-margin Bind; ordinary Ground Shift failure with untouched terrain retained.
- Scalding: Flame Arc + Water Wall; sufficient water/overlap,2-turn steam, Power8 exposure, precision loss, first meaningful Burn, both-side concealment and sensor/proximity/AoE counterplay; margin-specific partial steam/reduced dominant failure.
These numerical recipe rows are still WORKING source content; preserve their scope, document any implementation choices, and test the whole lifecycle before marking playable.

All older retained integrations remain, including alternate Water/Mud Bind routes, cover reconstruction, broader weather/terrain/collateral, canonical profiles, mentor/battlefield learning, specialty/summon/gear/economy/Genin work. Core30/30 and summons20/20 do not mean all content.
Finish content, safely verify five-step creator on desktop/mobile, then provide multiple UI concept images for approval BEFORE redesign. Preserve14TP/max7,D1/C2/B3/A5,no startingS,numeric signs,scrolling,no Leadership,adultGenin18+,approved art/LFS and six disputed weapons UNCONFIRMED.

