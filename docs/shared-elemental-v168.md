# Shared elemental defenses — v168

Parent adaa2b94f45fe528a6a2b30d2571ce3f5976c895. PR #38 DRAFT/UNMERGED; never merge/force-push. This release is a tested live defense migration, NOT completion of the requested four-combo milestone.

## Implemented
Firestorm Vortex fusion and its reduced Vacuum fallback now use the same direct packet implementation as Ground Shift. Barriers intercept the unmitigated packet before personal defense. Guard is ×0.70, not the legacy ×0.50. Armor input and eligible Defense Up multiply; ordinary Defense Up I is physical-only ×0.90. Explicit projectile/contact wards retain existing eligibility. Wet and Dampening remain personal layers; Pain Suppression/Trauma Guard now participate before the final HP rounding and the20% spillover floor.
Shared band-wall integrity remains fractional until final HP rounding in the migrated path. Precision is opt-in: unrelated old wall/medical callers retain their existing rounding behavior.
Full absorption causes zero HP loss and preserves Guard, Substitution, Wet and medical mitigation charges. Partial interception happens before Substitution; a successful substitution preserves the subsequent personal defense charges. Saved terrain geometry rejects invalid band/side/direction before Ground Shift mutation.
Existing transaction receipts, replayable outcomes, paid actions, reduced failure effects, learning/drills and queue controls for CJ-001 remain in use. No new move/recipe grants.

## Source and numerical evidence
Uses the recorded workbook source in docs/elemental-source-v167.json, especially calibration rows21/23/24/25/29/33/34. This turn did not re-read or edit the workbook.
40 incoming −25 barrier leaves15; armor20% and Guard ×.70 produce8.4, displayed/applied as8 HP. Without barrier, armor20% + physical Defense Up I ×.90 + Guard ×.70 produces20.16, applied as20 HP.
Two40.32 packets against50 shared integrity now leave30.64 spillover on the second packet, applied as31 HP, rather than prematurely rounding each packet to40 and producing30.
v164 tests were intentionally updated for these source-driven Guard and precision changes (28 instead of20 Guard damage; fractional remaining integrity). They were not removed.
WORKING retained choices: Firestorm80% area efficiency, existing output/hit/variance policy, source-to-runtime condition bridges, hazard durations, integer final HP display. Explicit contact/projectile ward and special Guard-source calibration remains a broader audit item. This is not a complete canonical accuracy/equipment/critical/Resolve conversion.

## Verification
18 new checks pass; all138 combined shared-defense/terrain/Firestorm checks pass. Selected regression1355 tests/1352 pass/3 unchanged failures: enemy-support invalid snapshot, Low Feint longer penalty, Kunai Feint longer debuff.
v167 exact-commit Vercel succeeded. v168 deployment must be checked against its actual commit. No local full JSX build or fresh live campaign. Earlier Create new assignment save-overwrite rejection remains binding. Preserve four older v89/v10 failures, unrelated Actions startup failures and adult intro-age bug.

## Still unfinished / next implementation
The requested coordinated milestone is NOT complete. CJ-002 Thunder Current, CJ-003 Shrapnel Cyclone, CJ-004 Mudslide Shift and CJ-005 Scalding Veil are all still unfinished; no placeholder recipes were exposed.
Next migrate ordinary participating Chain Arc, Cutting Gale, Flame Arc and Kunai Fan hit/preview paths to the shared canonical packet contract while retaining their accuracy, selection, ammunition, critical and rider behavior. Ground Shift, Firestorm and reduced Vacuum are migrated; unrelated ordinary packets and ongoing zones are not.
Then implement complete follow-up/queued fusion contracts for the four recipes, not just recipe names: real paid component/terrain provenance, source geometry, synchronization/failures, fixed random outcomes, interruption/resource holds, once-only receipts, earned pair learning/drills, queue controls, ally-risk handling and full integration tests.
Follow-ups must use an existing paid Slick Ground field without charging its owner twice. Queued fusions must suppress full component double damage. Thunder uses retained chain power/Slow/Delay; Shrapnel one shared projectile budget/actual ammo/Defense Down; Mudslide transforms wet ground and preserves untouched failure terrain; Scalding provides timed steam, precision loss, meaningful-exposure Burn and concealment/counterplay.
Retain alternative basic Water/Mud Bind prerequisites, cover reconstruction, all prior environmental/canonical/specialty/summon/gear/Genin scope. No global completion count increase. Core30/30 and summons20/20 are not all creator content.

Finish full content, then safe desktop/mobile five-step creator verification, then multiple UI concept images for approval BEFORE redesign. Preserve14TP/max7,D1/C2/B3/A5,no startingS,numeric signs,scrolling,no Leadership,adultGenin18+,approved art/LFS and six disputed weapons UNCONFIRMED.

