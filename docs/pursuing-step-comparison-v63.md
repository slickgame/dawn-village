# Pursuing Step / Driving Strike comparison v63

v63: Pursuing Step comparison complete. In 24 controlled matchups, four action variants and 9,600 isolated production-resolver commands, preview hit chances match observed hit counts. Recommend a gradually learned accuracy refinement of existing Driving Strike, not a separate Pursuing Step command. On a matched Off-Balance target the prototype raises Driving Strike from 90% to 99% accuracy at unchanged damage; against an evasive Slowed target it raises 72% to 82%. This remains fixture-only, not a shipped upgrade or balance validation. All 196 canonical tests pass locally. Next: implement gradual acquisition and readable preview feedback for the refinement, with no free unlocks or extra training menu. PR #38 remains draft and unmerged.

## What was compared

Run `node scripts/compare-pursuing-step.mjs`. [Full machine-readable evidence](balance-review-v63/pursuing-step.json).

The harness compares current Straight Punch, current Driving Strike, a standalone Pursuing Step proposal and an accuracy refinement of Driving Strike. The standalone candidate inherits Straight Punch's power and 96 base accuracy, adds 10 percentage points against Slow or Off-Balance before the existing accuracy cap, and has the catalogue's two-turn cooldown. The refinement preserves Driving Strike's power, one-turn cooldown and existing Off-Balance bonus, adding the same conditional accuracy. Both conditions together add the bonus once.

The candidates exist only in isolated fixture action lists. No production technique, save, learning rule, animation, inventory, asset or UI is modified. The candidate names are review labels, not playable unlocks.

## Selected results

Strength and Taijutsu are 50. Matched means Perception 50 versus Agility 50. Evasive means Perception 20 versus Agility 90 plus five evasion points. Damage rolls are fixed at their midpoint; the average below includes misses but is not an integration over the damage distribution.

| Target / action | Hit chance | Damage on hit at midpoint | Mean including misses |
| --- | ---: | ---: | ---: |
| Matched Off-Balance: Straight Punch | 96% | 28 | 26.88 |
| Matched Off-Balance: Driving Strike | 90% | 35 | 31.50 |
| Matched Off-Balance: standalone proposal | 99% | 28 | 27.72 |
| Matched Off-Balance: Driving Strike refinement | 99% | 35 | 34.65 |
| Evasive Slow: Straight Punch | 78% | 24 | 18.72 |
| Evasive Slow: Driving Strike | 72% | 29 | 20.88 |
| Evasive Slow: standalone proposal | 88% | 24 | 21.12 |
| Evasive Slow: Driving Strike refinement | 82% | 29 | 23.78 |

A standalone move is not strictly dominated: it can be a more reliable finisher, and narrowly exceeds Driving Strike's midpoint average in the evasive Slow case. However, it offers only three accuracy points over Straight Punch in the matched case while adding a cooldown and another command. The existing move already covers heavier Off-Balance follow-ups: it receives a 20% opening multiplier versus the ordinary physical 15%, with the existing non-stacking Defense Down rule. Slow affects the timeline, not the Agility stat in the accuracy formula.

## Decision

Prefer Pursuing Step as a learned refinement of Driving Strike. It gives the existing command an additional use against Slowed opponents and improves reliability when exploiting Off-Balance. Do not grant this to every current character: the prototype is a straight conditional improvement, with no extra cost. Keep it out of production until acquisition, persistence and player-facing feedback are implemented together. No further boost to power or reduction in cooldown is justified by this comparison.

Next implementation should use gradual recorded Driving Strike practice and four progress milestones, a separate capped refinement record, and the current technique's preview rather than a duplicate command or new training screen. Define and test the exact milestone spacing before shipping; it is not established by these isolated attacks. Existing known techniques must remain usable, and loading an old save must not silently award refinement progress. Preview and resolver should use the same eligibility and cap rule; Slow plus Off-Balance must not double the bonus. Validate earned acquisition, ineligible actions, duplicate settlement, checkpoint reload and original-art desktop/tablet/phone feedback.

## Method and limits

Three matchups (favorable, matched, evasive), four target states (clear, Slow, Off-Balance, both), and two attacker states (clear, physical Accuracy Down) create 24 cases. Each of four variants receives 100 exact midpoint accuracy samples through `combatBase.playerAct`, for 9,600 commands. Damage RNG stays at 0.5; the sampled roll controls accuracy only. Every result matches the production preview's integer hit percentage; landed damage lies within its preview range. Chakra and inventory remain unchanged. The unconditioned refinement matches the current move. Fixtures serialize before each attack and leave the source run untouched.

These are controlled isolated actions, not full battle/mission policy comparisons, naturally earned status windows or human playtests. Statuses, knowledge and combat stats are explicitly seeded. The harness does not simulate the target's next turn, cooldown opportunity cost, refinement learning effort, opponent reactions or kill thresholds. A full expected-damage distribution and practical window frequency remain unmeasured. Do not describe the proposed refinement as balance-validated or implemented.

## Validation

All 9,600 commands and 196 canonical gameplay tests pass locally. The three reviewed definition/resolver files match source head `e8567f707a8a3f8e581046e34faeffc832bd286f`. Gameplay and UI remain the fully validated v61 source `30c908ee8a297cc54d75101f6cd7224ddc21888d`; its [complete workflow 36006965836](https://github.com/slickgame/dawn-village/actions/runs/36006965836) passed. This verification/documentation commit skips CI and claims no new browser run. Forearm Frame remains deferred under [v62](forearm-frame-comparison-v62.md).
