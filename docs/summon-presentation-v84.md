# Gamae / Seki battle presentation v84

This batch follows the approved v83 runtime. It changes presentation and adds bounded presentation receipts; it does not change the approved control contest, hit/damage formulas, summon stats, costs, unlocks or artwork.

## Changes

- Summon actions appear together in a visible Fight → Summon tab, including the retained Hold Position fallback.
- The active-unit panel identifies the summon correctly. A named contract marker is used where no dedicated summon sprite exists; it is not final creature art.
- Previews and details show numerical hand-sign counts, Chakra, range, cooldown, damage/effects, and Coiling Advance's conditional strike damage separately.
- Physical controls show application after delivery and overall application separately. Clone-adjusted overall chance is not labeled HP hit chance.
- Target selection uses production legality, with a readable reason for an invalid recipient. Protect redirection identifies the actual recipient before confirmation.
- Formation bands are visible on cards. The fifth allied actor has an explicit desktop/tablet slot clear of the timeline rail, and summon View Details stays beside the command title. Resolved control cues identify movement, Delay without a shift, movement-only Bind, stronger Bind retention, resistance, blocked delivery and Clone diversion on the actual recipient.
- Resolved control cues update visible Chakra, formation bands and consumed Clone/Protect/Anchored state at impact, without applying HP damage twice.
- Serializable, bounded presentation receipts survive checkpoints and preserve multiple controls. Reload does not replay old effects. Control cues contain no HP damage or hit popup.

## Scope and release boundary

Hold Position stays available with no Chakra recovery. Dedicated summon sprites and fully authored creature motion are still missing, so this is not complete visual sign-off. The named marker deliberately avoids borrowing a Genin portrait for a frog or snake. No new artwork was generated.

Named tactical AI and Yura/Roku/Rinbo kits are separate work. SUM-SIM-001 remains BLOCKED by the canonical/reference versus production mismatch; no cross-contract balance claim or retuning belongs to this presentation batch.

## Evidence

Final source, CI results and screenshot links are recorded in `summon-validation-v84.json` after review. The first browser attempt on cdd2a793508aa802162afa6fe57bf7c303842606 passed original artwork, build, 187 retained runtime checks and 33 presentation/animation checks, but timed out in Playwright screenshot capture after Rescue Tongue's outcome. Its artifact upload also failed because GitHub storage quota was full. It is not a passing browser run.

The second attempt on bab7050356567a17fc16f78d290ec4b325f7201f captured Rescue Tongue preview/details/outcome and passed its payment, turn and state comparisons, but timed out reopening the title screen. It is not a passing browser run. A subsequent dev-server run on e6d4bbab888c8173e8d03598fe8b5a8fe036a2ad completed seven Gamae scenarios and provided inspectable original-art screenshots, then hit its eight-minute watchdog. Those screenshots exposed the fifth actor behind the timeline; that layout was corrected. This partial run is not a complete browser PASS.

The final harness uses the production build, splits Gamae/Seki into bounded jobs, and reopens the same saved checkpoint in a fresh tab with reduced motion; full-motion sign-off remains explicitly pending.

The follow-up uses the project's established CDP capture path. A compact, explicitly named JPEG set and the result JSON are preserved in job logs because artifact storage is unavailable. The final record distinguishes automated UI checks, inspected images and remaining artwork limitations.

## v83 completion addendum

The previously pending broader v83 run 37166400983 finished successfully. The completed jobs were summon_balance_foundation, jonin_creator, overlook_hub, field_supplies, review, combat_regression and summon_balance_baseline. Mitsu/Kobu/Mito/Nagi/Maro balance jobs and the final summon_balance job were skipped. This resolves the historical workflow-status uncertainty; it does not unblock SUM-SIM-001 or establish cross-contract balance evidence.

## Completed production UI baseline

Source `1961c393ff520b91afc0210425d5787387fecb44`, run `37180139182`: both Gamae and Seki jobs passed. All seven commands were covered by fourteen scenarios (thirteen paid/confirmed outcomes and one blocked target); nineteen preview/details viewport checks and thirteen checkpoint reopen checks passed without page or HTTP errors. Pull, Snare and Coil were checked at 1440×1000, 768×1024 and 390×844.

Manual inspection of those original-art screenshots confirmed the corrected summon slot and visible View Details control. It also caught pre-action Chakra, band and consumed defense indicators lingering during the outcome cue. The final source fixes that display lag; current-source rerun evidence is recorded separately in the validation JSON. Preview and details screenshots retain their actual baseline source, while outcome screenshots are replaced with the corrected current-source captures.

## Final verification and planning

Current source `c4a8b540b6da16ee876de02d2e8b9b2433d1e1a6`: production UI run37180630267 passed all three jobs and fourteen scenarios, with zero page/HTTP errors. Runtime run37180630223 passed187; presentation/animation passed34 (221 distinct tests). Foundation run37180630227 passed. Original-art gates and builds passed. All sixteen saved screenshots were inspected; corrected outcome captures show paid Chakra, final bands and consumed Protect. Capture can occur after the brief reduced-motion cue; the harness asserts the live cue before capture. Full-motion review remains pending.

Battle Simulations A169:N169 and Summoning Rebuild A690:F695 were updated and read back exactly with wrapped formatting and no unexpected validation/chips. Historical approved rows were preserved. No Google-rendered screenshot check claimed. Current broader run37180630212 was still running at evidence recording and is not included in the scoped PASS.
