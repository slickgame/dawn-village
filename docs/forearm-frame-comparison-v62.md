# Forearm Frame comparison v62

v62: Forearm Frame proposal screen completed. The full v61 workflow 36006965836 passed, including broader visual regressions. Twenty-five analytical scenarios compare the proposed 15% contact reduction with production Guard mitigation. At 20 damage per contact, Frame wins at four hits but loses at one to three; unequal hit order can change that result. Guard also restores up to 3 chakra and covers ranged attacks. Defer Frame pending evidence that its pressure window occurs often enough; no gameplay changes or new unlocks. Next: assess Pursuing Step as a refinement of Driving Strike before adding another command. PR #38 stays draft and unmerged.

## Reproduce

Run `node scripts/compare-forearm-frame.mjs`. [Machine-readable results](balance-review-v62/forearm-frame.json) contain all 25 cases. The harness uses the production Guard mitigation helper and Defense Up factor; Frame itself remains an analytical proposal. It models positive-hit Guard consumption and integer rounding from the resolver. It is not a battle simulation or encounter-frequency estimate.

## Findings

| Incoming landed damage in one proposed window | Guard damage taken | Proposed Frame damage taken |
| --- | ---: | ---: |
| One contact, 20 | 10 | 17 |
| Three contacts, 20 each | 50 | 51 |
| Four contacts, 20 each | 70 | 68 |
| Contacts 4, 40, 40 | 82 | 71 |
| Contacts 40, 4, 4 | 28 | 40 |
| Three ranged hits, 20 each | 50 | 60 |

Before rounding, Frame saves 15% of all contact damage in its window; ordinary Guard saves 50% of the first eligible landed hit. Frame wins that HP comparison when contact damage exceeds 3⅓ times the first hit. Integer rounding shifts the threshold for small hits. Misses do not consume Guard. Trained Guard and relationship cover can strengthen Guard further; the harness includes a trained-Guard example, not all possible combinations.

The comparison deliberately assumes Frame lasts through the entire listed window. A playable version would need explicit start-of-next-own-turn expiry, contact classification, stacking and Guard Break rules. Its proposed cooldown and learning effort are not simulated. Guard's up-to-3 chakra recovery is an additional advantage absent from this HP-only table. Ordinary Guard has no matching short expiry. None of these constructed sequences establishes their frequency in actual missions.

## Decision and next work

Keep Forearm Frame deferred at the documented 15%; do not silently increase it to 25% to create a niche. A repeated-hit defense is not strictly dominated, but its practical value is unproven. Guard Break already exists and should not gain a duplicate command. Next assess the catalogue's Pursuing Step as a learned Driving Strike refinement: compare the existing Off-Balance damage benefit with the proposed accuracy benefit before choosing a change. Preserve the simple training hub and gradual acquisition.

## Validation

All 25 arithmetic scenarios and 18 existing Academy-defense/physical-teaching tests pass locally. The complete v61 workflow [36006965836](https://github.com/slickgame/dawn-village/actions/runs/36006965836) passed on source `30c908ee8a297cc54d75101f6cd7224ddc21888d`, including 196 tests, production build, original-art integrity and all broader visual stages. This pass changes only verification and documentation; no new browser run is claimed.
