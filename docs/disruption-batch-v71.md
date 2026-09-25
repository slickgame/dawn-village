# Disruption batch v71

PR #38 remains draft and unmerged. Original artwork, the complete repository tree and the existing training hub are preserved. Costs and encounter balance remain provisional.

## Batch decision and comparison

Implement the catalogue's Offset Throw and Static Clasp roles as revisions of **Kunai Feint** and **Static Touch**. Keep their names, IDs, existing knowledge and acquisition paths; do not add competing renamed commands. Add **Swaying Floor** as the new zero-damage visual illusion.

The former Kunai Feint used full weapon scaling and 42% base Off-Balance. The revision halves its complete attack value and trades that casting/footing disruption for 35% physical Defense Down. Static Touch previously used full ninjutsu scaling, 7 base chakra and 35% base Paralysis with no cooldown. Its revision uses one-quarter attack value, 6 base chakra, 30% base Paralysis and a three-turn cooldown. Swaying Floor provides the illusion-sourced casting-disruption option without damage.

Controlled production-resolver comparisons, with all relevant stats matched and random fixed at 0.1:

| Matched stat value | Kunai Feint, previous → revised damage | Static Touch, previous → revised damage |
| --- | --- | --- |
| 35 | 18 → 9 | 22 → 6 |
| 50 | 22 → 11 | 29 → 7 |
| 80 | 30 → 15 | 42 → 11 |

These are six controlled examples, not encounter-frequency or overall balance evidence. Damage rounding, proficiency, nature knowledge, defenses and actual resistance still apply. [Comparison record](balance-review-v71/comparison.json).

## Implemented rules

- **Kunai Feint / catalogue Offset Throw:** zero chakra, cooldown 2, one action and one equipped/carried kunai. Half of the complete attack value, including stat scaling; 35% base Defense Down chance on a successful hit, −15% defense for one target turn. No new Off-Balance or stacked opening bonus. Guard Recovery cures the physical penalty; longer existing Defense Down is preserved. The kunai is spent on a miss, clone diversion or Substitution. Empty stock or missing compatible equipment rejects before spending.
- **Static Touch / catalogue Static Clasp:** 6 base chakra, cooldown 3, contact reach required. One-quarter complete attack value and a resisted 30% base chance of chakra-sourced Paralysis lasting four target turns. Each eligible action has the existing 25% skip roll; shared protection prevents consecutive skips and repeated active-lock refreshes. Wet raises damage by 20%, not status chance. Nerve Release cures the condition. Misses, clone diversion and Substitution spend the action/cost but do not apply the effect. Existing proficiency can modify cost and accuracy. Lightning contact uses contact animation delivery rather than a traveling projectile.
- **Swaying Floor:** 5 base chakra, cooldown 3, one enemy who can see the illusion. Zero direct damage; resisted 35% base chance of illusion-sourced Off-Balance for one target turn. A fresh application can interrupt a pending cast through the existing separate resistance check; it is not a guaranteed interruption or lost turn. Repeated exposure reduces application chance by 10 points each, capped at 30. Genjutsu Release removes the illusion. Physical balance recovery and Footing do not remove/block it. It changes perception, not actual terrain; no grounded-target requirement or new movement system.

## Learning, saves and preservation

Swaying Floor follows Minor Veil through the existing source-use curriculum, after Genjutsu Release. Four milestones of four recorded uses grant 25 learning each; unlock at 100, with proficiency separate. Existing qualified instruction remains available. No automatic unlock, retroactive use award or new training screen.

Already-learned Kunai Feint and Static Touch remain learned, with their prior acquisition/equipment/affinity rules. Checkpoint hydration updates only their command metadata. Resources, active cooldown counters, conditions, order, pending casts, inventory and known-action lists remain intact. A paid cast retains its original rolled-action snapshot; an old cast without a snapshot receives its pre-update action details without changing paid cost or timing. Original artwork, growth caps, retired outcomes and approved-art records are unchanged.

## Validation and limits

All 272 canonical gameplay tests, original-art integrity checks, the production build, all eight paired five-mission supply comparisons, nine inspected desktop/tablet/phone previews, and all three confirmation/reload checks passed. The complete three-job [workflow 36132922072](https://github.com/slickgame/dawn-village/actions/runs/36132922072) passed on source `71d8fc0e68d68d312069e46364e12d768cdc46fb`, including every broader combat and field/supply stage. Artifact `10862247315` supplies the committed screenshots and checks. Both earlier v69 recovery and the complete v70 workflow remain green in the retained history.

The suite covers delivery/costs, ammunition, contact/sight rejection, miss/diversion, duration, cures, shared control protection, zero-damage cast interruption and resistance, exposure, gradual learning, animation classification, and checkpoint metadata preservation. The paired supply comparison normalizes only the exact added Minor Veil study sentence; all other state, outcomes and inventory remain strictly compared.

The first browser fixture incorrectly equipped a senbon kit for Kunai Feint; the game correctly rejected the command. The fixture was corrected to the existing kunai pouch. Visual inspection then caught clipped Static Touch cooldown text on phones. Fact rows now retain each complete value when wrapping, and the browser harness checks for clipped fact text as well as guidance/details visibility.

The new browser fixtures seed knowledge and controlled conditions. They check desktop/tablet/phone command previews, visible guidance/details, confirmation, resources, effects and exact combatant reloads. They are not natural acquisition-frequency, final balance or real-time animation-film validation.

## Reviewed captures

| Move | Desktop | Tablet | Phone |
| --- | --- | --- | --- |
| Kunai Feint | [1440](visual-review-v71/kunai-feint-1440.webp) | [768](visual-review-v71/kunai-feint-768.webp) | [390](visual-review-v71/kunai-feint-390.webp) |
| Static Touch | [1440](visual-review-v71/static-touch-1440.webp) | [768](visual-review-v71/static-touch-768.webp) | [390](visual-review-v71/static-touch-390.webp) |
| Swaying Floor | [1440](visual-review-v71/swaying-floor-1440.webp) | [768](visual-review-v71/swaying-floor-768.webp) | [390](visual-review-v71/swaying-floor-390.webp) |

[Confirmation/reload checks](visual-review-v71/checks.json) · [Inspection record](visual-review-v71/inspection.json) · [Complete workflow steps](visual-review-v71/workflow.json).

## Next

Compare and implement a compatible material-supported batch: Dust Marker, Paper Skitter and Bitterleaf Flick, with authored consumables, existing learning hooks and carried-stock persistence. Compare Dust Marker with Call the Opening and existing aim support before adding overlap; accuracy benefits must not stack. Paper and bitterleaf must be real paid/carried supplies, with gradual Nao/herb learning for the latter. Do not create a new training hub menu. Thread Snag remains blocked on an authored wire/escape interaction; Forearm Frame remains deferred. Keep batches of 3–5 and PR #38 draft/unmerged.
