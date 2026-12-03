# Repeated D-rank economy and growth audit

Continuation of draft PR #38. Gameplay source remains the verified version-45 pass. No odds, caps, inventory rules or screens changed in this audit.

Post-audit update: [Wayside Cache equipment](wayside-cache-equipment.md) is available on version-46 routes. The original audit remains a version-45 consumable baseline.

## Method and limits

Run `node scripts/audit-d-rank-campaign.mjs`. It executes 100 independent 20-mission campaigns for each of 12 policies, using identical route seeds across policies. Unlike the earlier 5,000-mission uninterrupted key-bank model, each campaign begins with zero keys. It uses the production route/drop generator and carrying, collection, consumption-reconciliation, return and attribute helpers. Assertions check pack limits, pooled-versus-carrier quantities, saved pending decisions, rejection of duplicate collection and total item conservation.

This is a sensitivity model, **not an end-to-end combat or human playtest**. Every mission assumes three midpoint searches and successful completion. Four conscious carriers, no optional fights, quests, purchases or swaps. Starting village stock is 40 each of first-aid kits, chakra rations and smoke bombs. Light packing takes two units per member; full packing uses all 26 slots if stock permits. Packing takes stock in insertion order, not an optimized medical loadout. Demands of zero, two or four units are imposed at stages 3 and 8, consuming carried aid/ration/smoke stock when present. These assumptions do not model actual damage, healing efficiency or player preferences.

The chest policy opens every matching chest before assessing capacity, then leaves contents when no carrier fits the whole bundle. This deliberately exposes the cost of opening with full packs; a cautious player can preserve the key by declining to open. Report rewards enter village stock after return. Technique insights contribute zero item units; no-eligible-learner conversion is outside this model. Net units do not imply equivalent item usefulness or sale value.

## Results

Average net item units per mission (collected plus report rewards minus actual spending):

| Route policy | Packing | Demand 0 | Demand 2 | Demand 4 |
| --- | --- | ---: | ---: | ---: |
| random | light | 3.002 | 1.002 | -0.59 |
| random | full | 1.113 | 0.153 | -1.377 |
| loot-seeking | light | 4.052 | 2.052 | 0.378 |
| loot-seeking | full | 1.113 | 0.484 | -0.787 |

With two units demanded, full packs leave approximately 0.85 field-item units per random mission and 1.57 per loot-seeking mission. Light packs accept every offered bundle in this sample. At four demanded units, light packs sometimes lack the requested consumable type despite remaining total stock: 0.41 unmet units per random mission and 0.33 per loot-seeking mission. This is partly a consequence of the deliberately simple packing policy.

After 20 missions, random routes average 7.33 unused keys (5.35 Bronze, 1.67 Silver, 0.31 Gold); loot-seeking routes average 11.99 (8.75 Bronze, 2.72 Silver, 0.52 Gold). Approximately 29% of encountered random-route chests and 15% of loot-seeking chests lack a matching key. These campaign-start shortages were obscured by the previous long uninterrupted key-bank simulation.

**Decision:** leave the provisional rates unchanged. Test a player-selected loadout and actual combat spending before reducing rewards or key availability. Keys can accumulate overall while an individual chest still lacks its matching tier. Do not infer that all keys should be rarer from the surplus alone.

## Repeated raw development

Assume one base Control point per eligible D-rank practice opportunity, with no special cap milestone. These counts are opportunities, not missions.

| Character | Initial Control | Ceiling | After 20 opportunities | After 50 |
| --- | ---: | ---: | ---: | ---: |
| ordinary (Genin) | 40 | 58 | 57.5 | 58 |
| high-potential (Genin) | 40 | 63 | 57.5 | 63 |
| legacy-above-cap (Genin) | 80 | 58 | 80 | 80 |
| promoted (Chunin) | 58 | 75 | 66.5 | 74 |

Diminishing gains delay reaching a ceiling; they do not prevent eventual saturation. Existing Genin at 80 remain at 80 and gain no further raw Control. Technique proficiency remains separate. Promotion raises available headroom but this audit does not add or trigger a promotion system.

## What comes next

1. Human playtest: five consecutive new missions, using a sensible self-chosen loadout. Record starting/ending stock by type, units spent, full-pack decisions, unopened chest tier and keys. Include one withdrawal and a reload after a saved outcome.
2. Basic technique curriculum review: inspect existing Taijutsu, Ninjutsu and Genjutsu definitions and prerequisites before adding moves. Prioritize meaningful uses and learning opportunities for existing techniques. Retain the simple training hub.
3. Implement one small supported learning/event addition at a time, with actual-game desktop/mobile concept comparisons for changed screens. The illustrated treasure and basic throwing/control/medical families are already implemented.
4. Define equipment and scroll use before adding those loot categories. Career promotions remain tied to responsibility and the planned progression milestones, not raw stat thresholds.

Planning reference consulted again: [mission-node plan](https://drive.google.com/file/d/1lHsQ8Td8vk3H_e7hSN8sxMMtHEFkn-bz/view). Latest rendered game evidence remains in [the balance review](d-rank-balance-review.md); this audit adds no UI and makes no new screenshot-validation claim. [Machine-readable results](d-rank-campaign-audit.json).
