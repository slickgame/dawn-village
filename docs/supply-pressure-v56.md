# Supply pressure and policy comparison — v56

PR #38 remains draft and unmerged. Gameplay balance remains provisional.

[Drive handoff](https://drive.google.com/file/d/1rVS_yCDTj-D7n4tD7Z3tV4ab9RFpKe2b/view).

## Implemented verification

The five-mission driver now supports practice/rest-focused routes, chakra-conserving attacks, and a naturally generated mutant-cat encounter. `node scripts/playtest-supply-pressure.mjs` runs all eight combinations of two selected seeds, two route policies and two combat policies. Each scenario starts with default stock and zero ryō, then carries one save through five full twelve-stage missions. The original v55 history and final save are compared with the committed reference.

The new CI step runs before the existing five-mission driver regenerates its output. It retains the comparison as an artifact. Per-command assertions check exact item spending; combat settlement checks the remaining inventory before collecting new loot. The stress case also verifies the spent aid kit at mission settlement and stock continuity into mission five. Existing ledger, save/reload, once-only rewards/growth and known-technique assertions remain active.

Reproduce individual stress scenario:

```sh
node scripts/playtest-five-missions.mjs --practice-route --conserve-chakra --containment --output=/tmp/dawn-stress.json
```

Detailed retained results: [comparison.json](balance-review-v56/comparison.json).

## Results

| Seed / route / combat | Combat commands across five missions | Aid kits spent | Aid kits left | Chests opened / locked | Final ryō |
| --- | ---: | ---: | ---: | --- | ---: |
| Ordinary / loot / damage | 9 | 0 | 5 | 2 / 7 | 414 |
| Ordinary / loot / conserve | 11 | 0 | 5 | 2 / 7 | 414 |
| Ordinary / practice / damage | 9 | 0 | 6 | 3 / 4 | 414 |
| Ordinary / practice / conserve | 11 | 0 | 6 | 3 / 4 | 414 |
| Containment / loot / damage | 28 | 1 | 4 | 2 / 7 | 576 |
| Containment / loot / conserve | 30 | 1 | 4 | 2 / 7 | 576 |
| Containment / practice / damage | 28 | 1 | 3 | 1 / 2 | 576 |
| Containment / practice / conserve | 30 | 1 | 3 | 1 / 2 | 576 |

No desired packing shortages occurred. Every scenario paid 40 ryō for four daily lessons and 15 for one pouch, learned Herbal Irritant and consumed that pouch once. Quest silverleaf stays separate. No Chakra Ration was needed. The practice/conserve containment fight lasted twenty player commands, spent one First Aid Kit, and was followed by a ten-command Nao victory. No artificial waiting, enemy-stat inflation or injected inventory was used.

The ordinary seed is `five-missions-v55-4`; containment uses `five-missions-v55-7693`, selected for a natural mutation on mission four plus the same peaceful-then-combat Nao coverage. Both are selected scenarios, not a random population sample. The policy always attacks, heals below 65% HP and uses a ration below 35% chakra; it does not model an expert player exploiting every telegraph or a beginner making every mistake. The conservative policy prioritizes available zero-chakra attacks without projectile costs. Genin behavior and enemy actions still resolve through production combat.

Route choices change which generated nodes are visited. A practice policy can sometimes leave more aid kits than a loot policy; this does not establish that ignoring loot is generally better. Likewise, extra containment pay makes these successful stress runs richer, not evidence of universally affordable progression. Rare losses, repeated difficult encounters and chakra exhaustion remain outside this sample.

## Decision and validation

Keep current rates, matching-key rules, carry limits, learning costs and pouch costs. This adds real recovery-use coverage to v55 but supplies were still comfortable on these paths. Eight paired playthroughs passed locally; workflow YAML and reference-before-regeneration ordering were checked. Gameplay/UI source is unchanged from the fully passing v55 source `be0e9c13402b77c5380cd1047420c631ee45d248` ([full workflow 35854802798](https://github.com/slickgame/dawn-village/actions/runs/35854802798), 183 tests, build and all browser stages). This harness/documentation continuation does not claim a new full UI run; its comparison is now included in subsequent visual-review runs.

The [v55 actual-game captures](phone-combat-and-five-missions-v55.md) remain the current visual evidence. Approved shared-art references remain linked there. No new screen is introduced by this pass.

## Next implementation (superseded by v57)

Heel Pivot is now implemented with a user-approved immediate follow-up action. The original full-action cure was redundant with ordinary one-turn Off-Balance expiry. See [v57](heel-pivot-v57.md) for the revised rule, learning route and current verification. The proposal below records the earlier plan.

Implement the catalogue's **Heel Pivot** through existing sparring/source-use learning: zero chakra, one action, two-own-turn cooldown; remove physical Off-Balance from self without damage. It must leave illusion-sourced Off-Balance and other conditions intact. Four qualifying learning milestones, existing eligibility and save-preserving rules; no extra training menu. Add resolver/learning checks and actual-game desktop/phone review before calling it complete. Exact thresholds remain provisional.

Keep inventory, growth caps, existing learned techniques and retired encounter outcomes intact. See [rookie catalogue](rookie-technique-reference-catalogue.md) for the proposal; Heel Pivot is not implemented by v56.
