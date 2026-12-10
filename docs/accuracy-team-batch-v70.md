# Accuracy and teamwork batch v70

PR #38 remains draft and unmerged. Original character artwork and the existing training hub are preserved. Numerical balance remains provisional.

## Recovery of v69 validation

Run 36084743692 remains **cancelled**, not a full pass. It began around 02:05 UTC and stopped at 02:40:33 during Shared field practice comparisons, matching the 35-minute job budget. Supply screens, mission packing and carried-loot browser checks were skipped. The workflow ran an expanding serial suite; the log did not report a gameplay assertion failure at cancellation.

Workflow-only commit `26a24c4259bb994f6d2a593cd91f88a3508e59b6` splits every original validation command into three jobs with independent 25-minute limits: recent gameplay/batches, earlier combat regressions, and field/supply regressions. All jobs hydrate and verify original LFS artwork. No test stage was removed or relaxed. Recovery run: https://github.com/slickgame/dawn-village/actions/runs/36122666965 . Completed successfully: all three jobs passed, including the four previously incomplete field/supply stages. Job durations were 14.52, 12.50 and 14.38 minutes, below their independent limits. See [recovery step record](visual-review-v70/v69-recovery.json).

## Implemented rules

- **Clearing Gust:** 4 chakra, cooldown 2, one action. Clears a conscious ally's explicitly smoke- or dust-tagged Accuracy Down, including self. Soot Wisp supplies the smoke tag; its existing physical/chakra/illusion source category stays unchanged. Does not cure illusions, injury, herbal irritation, lightning disruption or unknown-source penalties. Saved Soot Wisp action metadata can emit the authored tag on future applications; already-active untagged conditions are preserved. Delayed casting rechecks the committed target and condition; normal paid-cast failure/refund rules apply.
- **Quiet Footfall:** 4 chakra, cooldown 2, one enemy observer. Its next direct attack against the caster loses 10 accuracy points within two observer turns. Attacks on others and area attacks bypass it. The caster's offensive commitment breaks the preparation, including misses, failed execution and delayed casting; support actions preserve it. Uses the existing targeted-accuracy condition with a footwork source. Stronger Minor Veil and stronger accuracy penalties remain effective without stacking. This batch implements the combat option, not a new mission stealth system.
- **Call the Opening:** zero chakra, cooldown 3, one action. The caller must personally Analyze that enemy in the current battle. A prior Bingo Book record or another character's analysis is insufficient. The next damaging technique by another ally against the marked enemy gains 10 accuracy points before the 99% cap, within two target turns. Misses, clone diversion and Substitution spend it. No damage boost, extra attack or stacking with Accuracy Up. Caller attacks, non-damaging techniques and items do not spend it. It uses the existing learned physical/teamwork list beside Rallying Signal, and the existing Tactics → Analyze action.

## Learning and preservation

Four new source-use milestones of four recorded uses each grant +25 learning, with unlock at 100. Clearing Gust follows Focused Gust after Fan the Embers and Crosswind Nudge, requiring Wind affinity. Quiet Footfall follows Quick Footwork after Shoulder Check. Call the Opening follows Rallying Signal. Existing qualified instruction remains available. No automatic unlock, retroactive use award or additional training menu.

Conditions and current-battle analysis persist through checkpoints. Existing saves, known techniques, resources, pending casts, active cooldown counters, turn order, inventory, innate/rank growth caps and retired outcomes remain intact. No art files are changed. Repository edits build on the full current remote tree and preserve concurrent approved-art records.

## Validation and limitations

All 261 canonical gameplay checks pass locally and in CI, including thirteen grouped tests for this batch. All eight paired five-mission supply comparisons pass; only exact study-description additions are normalized in the historical comparison, with resources, outcomes and inventory strictly compared.

The first original-art browser pass caught Clearing Gust pushing View Details below the inspector. The support labels and source restriction were shortened, and the fact-row margins were reduced slightly so the entire details control stays visible; full exclusions remain in View Details. The capture fixtures retain ordinary initiative after placing the reviewer first. Source `5f57fe256854d04f6750471a34cff6475331f566` passed the complete three-job [workflow 36125057665](https://github.com/slickgame/dawn-village/actions/runs/36125057665), including all field and supply stages. All nine original-art desktop/tablet/phone captures were inspected. All three confirmations and exact combatant reload checks passed, as did the live Analyze prerequisite. Artifact `10858977137` supplies the committed captures and checks. See [full workflow step record](visual-review-v70/workflow.json).

The focused fixtures seed technique knowledge and controlled combat conditions. They validate behavior and presentation, not natural acquisition frequency, encounter population balance, final costs, or a real-time animation film review.


## Next

Compare a compatible next batch: Offset Throw as a refinement of existing Kunai Feint, Static Clasp as a refinement of existing Static Touch, and Swaying Floor. Check current command overlap and counters before implementation; do not add duplicate renamed commands. Forearm Frame remains deferred. Keep batches of 3–5, gradual acquisition, the simple training hub, original art and PR #38 draft/unmerged.

## Reviewed captures

| Move | Desktop | Tablet | Phone |
| --- | --- | --- | --- |
| Clearing Gust | [1440](visual-review-v70/clearing-gust-1440.webp) | [768](visual-review-v70/clearing-gust-768.webp) | [390](visual-review-v70/clearing-gust-390.webp) |
| Quiet Footfall | [1440](visual-review-v70/quiet-footfall-1440.webp) | [768](visual-review-v70/quiet-footfall-768.webp) | [390](visual-review-v70/quiet-footfall-390.webp) |
| Call the Opening | [1440](visual-review-v70/call-the-opening-1440.webp) | [768](visual-review-v70/call-the-opening-768.webp) | [390](visual-review-v70/call-the-opening-390.webp) |

[Automated confirmation/reload checks](visual-review-v70/checks.json) · [Inspection record](visual-review-v70/inspection.json) · [Recovered v69 validation](visual-review-v70/v69-recovery.json).

Screenshots focus on the existing command inspector; tablet and phone images are scrolled viewport captures, not full-page exports. The original-art v69 command review is the comparison reference. The shared navy/gold/cream styling and original characters are retained, with slightly tighter fact spacing. No image regeneration or character replacement.
