# Terrain follow-up combat contract — v170

Parent380f4ab51bcd91c44c82a6e3bbbcad454b0865db. Branch feature/mission-routes-v33; PR #38 DRAFT/UNMERGED. No merge/force-push.

## Scope: staged, NOT playable
src/terrainFollowups.js implements real Thunder Current CJ-002 and Mudslide Shift CJ-004 success effects plus a paid, saved, once-only transaction contract. It is deliberately NOT imported by live combat. Both recipe records have runtimeReady:false. No creator completion count increase, no automatic grants, no placeholder live commands.
Shrapnel Cyclone CJ-003 and Scalding Veil CJ-005 are still unfinished. All four remain unfinished as end-to-end features.

## Implemented
- Exact-pair learned recipe/Chemistry/Drill eligibility, distinct ready Water teammate, learned component, cooldown/Chakra/sealing gates and real active Slick Ground field ownership.
- Thunder ordered up-to-four visible enemy targets, adjacent chain links and wet-zone intersection. Mudslide connected ground, grounded targets, wet-band overlap and legal direction.
- Only the follow-up user's component cost/cooldown is paid. Existing Water terrain is not charged again. Current-action receipt prevents duplicate payment.
- Committed geometry, output/coordination,256 random samples and fingerprint survive JSON. Pending casts cannot settle. Changed commitments are rejected.
- Thunder uses Power26 with100/85/70/55% retention, hit checks, clone/Substitution chain breaks, shared packet defenses and positive-HP SlowI/Delay15 with existing Delay cap. Slick Ground remains.
- Grounded allies in the conductive band receive an explicit risk packet on success OR failure, not only successful combos.
- Mudslide uses Power10 incidental impact, resisted1–2-step displacement through existing movement hazards, SlowII and strong-margin Bind. Anchors, immunity, blocked boundaries and Substitution are respected. Only the committed one-band Slick Ground field is transformed; unrelated fields remain.
- Expiry, lost overlap, changed field provenance or unavailable ground at settlement requires ordinary fallback rather than enhanced effects.
- Atomic effect receipt and status are committed together. Replay skips effects. Missing/throwing/invalid fallback rolls back settlement while retaining the already-paid pending transaction. Fallback cannot repay resources, change roster order/cooldowns or rewrite protected transaction/knowledge records.

## Important adapter boundary
settleTerrainFollowup requires an explicit synchronous ordinaryFallback on failed synchronization/eligibility. There is NO production fallback adapter yet. The test no-op adapters test transaction routing/rollback only; they are NOT ordinary Chain Arc/Ground Shift gameplay.
The host must wire normal cast duration, interruption/deadline/cancellation, turn advancement, exactly-once payment and full component suppression. Do not call the staged function as an instant live command or mark runtimeReady true merely because successful effects pass tests.
Thunder ordinary Chain Arc failure must retain its ordinary three-target/retention/status rules and legal remaining targets, not the enhanced fourth bounce. Mudslide ordinary Ground Shift failure must consume only touched wet terrain. Both need live geometry and preview review.
Current success effect resolver still needs full ordinary reaction/output/critical/visibility parity review before live use. Mudslide friendly displacement/cover changes and Thunder conductive-path UI are unfinished.

## Working values versus source
Uses recorded Combination Jutsu rows in docs/elemental-source-v167.json; workbook was not re-read or edited this turn. Chemistry25/Drill15/Difficulty34 for Thunder;30/20/37 for Mudslide. Their source status is Working.
WORKING bridges: synchronization75+TTS−difficulty clamped10–95; hit80+.15 execution−.15 Agility clamped5–95;26/10 base output and source coordination; Thunder variance.88–1.12 and Slow10% for1 turn;20% incidental conductive packet per grounded allied occupant, including participants; Mudslide60-base control contest, margin30 for two steps/Bind, Slow20% for1 turn; whole one-band field transformation. These are not new locked global rules.
Existing barriers/Guard/Substitution and hazard helpers are reused; no global canonical audit completion is claimed.

## Verification
24 new checks pass. Full selected suite1410 tests/1407 pass/3 unchanged failures: enemy-support invalid snapshot, Low Feint longer penalty, Kunai Feint longer debuff.
v169 exact-commit Vercel succeeded; check v170 separately. No local full JSX build or fresh live campaign. Prior Create new assignment save-overwrite rejection remains binding. Four older v89/v10 failures, unrelated Actions startup failures and adult intro-age bug remain tracked.

## Next
1. Finish production ordinary failure adapters and full reaction/output parity for these two follow-ups; connect paid casting/timing/cancellation and saved settlement, then earned battlefield/drill learning and explicit queue/terrain/risk controls. Test actual player/AI calls, not only isolated helpers.
2. Implement Shrapnel Cyclone and Scalding Veil queued fusions with real ammunition/water/overlap, source success and margin-specific failures, saved receipts, learning/drills and queue controls.
Do not repeat v169 component packet/preview migration as unstarted. Do not drop any recipe or earlier integration to reach UI.
Retain alternate basic Water/Mud Bind routes, cover reconstruction, all environmental/canonical/mentor/specialty/summon/gear/economy/Genin scope. Core30/30 and summons20/20 are NOT all content. Finish content, safely verify five-step creator desktop/mobile, then multiple UI concepts for approval BEFORE redesign.
Preserve14TP/max7,D1/C2/B3/A5,no startingS,numeric signs,scrolling,no Leadership,adultGenin18+,approved art/LFS and six disputed weapons UNCONFIRMED.

