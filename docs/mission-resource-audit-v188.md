# Chakra, Vitality, and mission resources

Vitality determines the HP ceiling. Chakra determines the Chakra ceiling. The game recalculates both from raw attributes when it creates a combatant, including on a new assignment after a growth award. Rounding happens when the pool is built. A fractional attribute gain can accumulate before the displayed maximum changes.

| Combatant | Maximum HP | Maximum Chakra |
| --- | --- | --- |
| Genin or promoted squad member | `round(70 + 1.7 × Vitality)` | `round(25 + 1.1 × Chakra)` |
| Jōnin creator profile | `round(80 + 1.8 × Vitality)` | `round(35 + 1.2 × Chakra)` |

The standard playtest multiplies the Jōnin's rounded maxima by 1.12 and 1.15 respectively, then rounds again. The special Jōnin-lead encounter applies 1.18 and 1.22 to the standard profile. For a student at 50 Vitality and 50 Chakra, the pools are 155 HP and 80 Chakra. At 50.5 in both, the pools are 156 HP and 81 Chakra. A D-rank gain from 55 to 55.25 Chakra still displays 86 until later gains cross the next rounding point.

## What carries across a mission

The engine now loads the saved HP and Chakra amounts, bounded by the new encounter maximums. For example, a student with 74 Chakra remaining keeps 74 when the maximum rises from 80 to 91. If the maximum drops to 70, the student carries 70. The rule preserves zero and covers students before their first encounter and the Jōnin after a completed encounter. Current values and percentages in mission reports can use old saves that stored only ratios or only amounts.

Fresh generic assignments now initialize their field pools from the same standard Jōnin profile used in combat. A five-point Chakra spend in the field costs five points entering a standard first fight. The Jōnin's first-encounter preparation can still scale the opening pool proportionally, including on a legacy save. A prepared or spent Chakra Reserve keeps its saved capacity and release state for the assignment. In-progress combat checkpoints restore the exact battle snapshot when the mission and encounter match.

A new assignment initializes a new resource pool. Campaign injuries can reduce starting HP to 85%, 65%, or 40% for moderate, severe, or critical wounds. Shiori treatment uses the campaign injury and recovery system.

## Next Chakra growth rule

Record one Chakra mark for a deployed squad member who completes a genuinely paid jutsu that deals positive HP damage to an enemy or restores missing HP to an ally. Count the actual instant payment or the matching reservation on a completed delayed cast. Carry one mark per ninja through the existing mission report. The base filing award is up to 0.5 raw Chakra, using existing rank ceilings and D-rank scaling. After implementation, test misses, absorbed hits, full-health heals, cancelled or broken casts, and duplicate filing alongside successful releases.

## Verification

The seven focused regressions reproduce changes in maxima during a two-contact Patrol, legacy save forms, Jōnin opening preparation and field spend, Chakra Reserve, and an in-progress checkpoint. Run them with the selected regression suite using `node --test $(cat v188-test-manifest.txt)`.
