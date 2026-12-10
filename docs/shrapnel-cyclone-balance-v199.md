# Shrapnel Cyclone damage budget

The synchronized release divides its damage budget among the committed enemy slots and the allies exposed in the shared band at release. Each exposed ally is allocated a quarter share. A synchronized hit that damages a surviving enemy applies 15% Defense Down for one turn, subject to immunity.

When synchronization fails, the released Cutting Gale and Kunai Fan components divide a ceiling of **65% of the synchronized share per enemy slot** before defenses. Each move also retains its existing reduced output. A miss or a target leaving the band wastes the allotted portion. The prepaid attacks still resolve through their own accuracy, elements, walls, Guard, and Substitution. Fusion splash and Defense Down come from synchronization.

## Same-state comparison

The table uses the same C-rank Tsukino Market Bandit Suppression state and effect rolls in both branches. Only the saved synchronization draw changes within each row. Values are HP per selected enemy.

| Enemies | Exposed allies | Synchronized | v198 fallback | v199 fallback |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 0 | 66 | 69 | 40 |
| 2 | 0 | 33 | 60 | 21 |
| 3 | 0 | 22 | 56 | 13 |
| 1 | 2 | 44 | 69 | 28 |
| 2 | 2 | 26 | 60 | 16 |
| 3 | 2 | 19 | 56 | 12 |

With two exposed allies, the synchronized burst deals 11, 7, or 5 HP to each ally as the enemy selection grows from one to three. The reduced release spends no budget on allied hits. Enemy defenses and redirected hits can affect final HP, so the ceiling applies to the damage packet before defense resolution.

With all selected enemies Guarding and two allies exposed, the synchronized hits deal 31, 18, or 13 HP per enemy as the enemy count increases. The corresponding reduced hits deal 24, 14, or 10 HP.

## Verification

The campaign replay checks both releases through a saved prime and mission filing. Both attempts spend 13 Chakra and three Kunai and file 1,050 ryō once. The synchronized pair earns two Drill. The reduced release earns zero Drill.

The regression suite runs with `node --test $(cat v190-test-manifest.txt) scripts/test-generic-mission-inventory-v195.mjs scripts/test-combination-timeline-v196.mjs scripts/test-queued-fusion-outcomes-v197.mjs scripts/test-queued-fusion-reduced-v198.mjs scripts/test-stale-combat-settlement-v198.mjs`. Hardware phone checks remain pending.
